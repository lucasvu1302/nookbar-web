# syntax=docker/dockerfile:1.7
# Multi-stage container for nookbar-web: Astro's static output served by an unprivileged nginx.
# The runner stage holds only nginx and the pre-rendered dist/: no Node.js, no src/, no node_modules. The build stages
# run on the build machine's own platform, once, whatever platforms the image is for (r1-web-infra-tests-10).

FROM --platform=$BUILDPLATFORM node:24-alpine AS deps
WORKDIR /app
ENV CI=true
RUN npm install -g pnpm@12.14.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM --platform=$BUILDPLATFORM node:24-alpine AS builder
WORKDIR /app
ARG PUBLIC_SITE_URL=https://nookbar.lucasvu.io.vn
# No version of its own: the release script passes package.json's, and a build without it reports that same version
# from package.json (fx-6).
ARG APP_VERSION=
ENV PUBLIC_SITE_URL=${PUBLIC_SITE_URL}
ENV APP_VERSION=${APP_VERSION}
ENV ASTRO_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@12.14.0
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The image is built only from pages that pass the claim and CSP check, as make check runs it (fx-4).
RUN pnpm build && pnpm check:claims

FROM nginx:1.27-alpine-slim AS runner
ARG APP_VERSION=
ARG VCS_REF=unknown
ARG BUILD_DATE=unknown

LABEL org.opencontainers.image.title="nookbar-web" \
      org.opencontainers.image.description="Bilingual Astro 7.4 + React 19.3 Islands + Remotion 4.0.547 landing page for NookBar on macOS 26+" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${VCS_REF}" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.source="https://github.com/Lucasvu-Labs/nookbar-web"

# nginx runs as the unprivileged nginx user (UID 101): the user directive, which only a root master uses, goes; the
# pid file and temp folders move to /tmp; the site stays owned by root, read-only to nginx (r1-web-infra-tests-8).
RUN sed -i '/^user /d; s,/var/run/nginx.pid,/tmp/nginx.pid,g; s,/run/nginx.pid,/tmp/nginx.pid,g' /etc/nginx/nginx.conf && \
    sed -i '/http {/a \    client_body_temp_path /tmp/client_temp;\n    proxy_temp_path /tmp/proxy_temp;\n    fastcgi_temp_path /tmp/fastcgi_temp;\n    uwsgi_temp_path /tmp/uwsgi_temp;\n    scgi_temp_path /tmp/scgi_temp;' /etc/nginx/nginx.conf && \
    rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf && \
    mkdir -p /etc/nginx/snippets

COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
# nginx checks its own configuration while the image is built, so a config it rejects never ships (review F2). The
# check runs as root and leaves its pid file and temp folders in /tmp; they go in the same step, or nginx, running as
# the nginx user without a tmpfs over /tmp, could not open them again (review F4).
RUN nginx -t && rm -rf /tmp/nginx.pid /tmp/client_temp /tmp/proxy_temp /tmp/fastcgi_temp /tmp/uwsgi_temp /tmp/scgi_temp
COPY --from=builder /app/dist /usr/share/nginx/html
RUN chmod -R a+rX /usr/share/nginx/html

USER nginx
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD ["wget", "-qO-", "http://127.0.0.1:8080/api/health"]

CMD ["nginx", "-g", "daemon off;"]

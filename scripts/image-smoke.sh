#!/usr/bin/env bash
# The image smoke check (R3, R7 of SPEC-WEB-2026-11-28-001): builds the image, runs it, and checks what nginx answers
# behind a proxy: relative redirects, one URL per page, the security headers on every response, no nginx version, and
# HTML revalidated after a deploy. CI's image job runs this same script.
#   ./scripts/image-smoke.sh [image-tag]
set -euo pipefail

cd "$(dirname "$0")/.."
tag="${1:-nookbar-web:smoke}"
name="nookbar-web-smoke-$$"
failures=0

command -v docker >/dev/null || { echo "image-smoke: docker is not installed" >&2; exit 2; }
docker info >/dev/null 2>&1 || { echo "image-smoke: the Docker daemon is not running" >&2; exit 2; }

docker build --quiet --tag "$tag" . >/dev/null
container="$(docker run --detach --rm --read-only --tmpfs /tmp --publish 127.0.0.1::8080 --name "$name" "$tag")"
trap 'docker rm --force "$container" >/dev/null 2>&1 || true' EXIT
port="$(docker port "$container" 8080/tcp | head -n 1 | sed 's/.*://')"
base="http://127.0.0.1:${port}"

for _ in $(seq 1 50); do
  curl --silent --fail "$base/api/health" >/dev/null 2>&1 && break
  sleep 0.2
done

fail() {
  echo "image-smoke: FAIL: $*" >&2
  failures=$((failures + 1))
}

# headers <path> [extra curl args...]: the response's status line and headers, as a proxy on 443 would send them.
headers() {
  local path="$1"
  shift
  curl --silent --output /dev/null --dump-header - --header "Host: nookbar.example:443" \
    --header "X-Forwarded-Proto: https" "$@" "$base$path" | tr -d '\r'
}

expect_redirect() {
  local path="$1" status="$2" location="$3" got
  got="$(headers "$path")"
  grep -q "^HTTP/[0-9.]* $status" <<<"$got" || fail "$path: expected $status, got $(head -n 1 <<<"$got")"
  grep -qi "^location: $location\$" <<<"$got" || fail "$path: expected Location $location, got $(grep -i '^location:' <<<"$got")"
}

# R3.a: relative redirects, whatever host and port the proxy uses.
expect_redirect "/" 302 "/vi"
expect_redirect "/privacy" 302 "/vi/privacy"
# R3.b: one URL per page.
expect_redirect "/vi/" 301 "/vi"
expect_redirect "/vi/index.html" 301 "/vi"
expect_redirect "/en/features/" 301 "/en/features"

# expect_404 <path>: sent as written (no client-side normalization), it answers 404 with no Location.
expect_404() {
  local path="$1" got
  got="$(headers "$path" --path-as-is)"
  grep -q "^HTTP/[0-9.]* 404" <<<"$got" || fail "$path: expected 404, got $(head -n 1 <<<"$got")"
  if grep -qi '^location:' <<<"$got"; then fail "$path: answers with a Location"; fi
}
# fx-1: a path that decodes to a backslash never becomes a Location a browser reads as another site.
expect_404 "/%5Cevil.example/"
expect_404 "/%5Cevil.example/index.html"
# fx-2: `<page>/index` is no second URL of a page.
for path in /vi/index /en/features/index /privacy/index /index; do expect_404 "$path"; done

# R3.c: the security headers on a page, an asset and the health file, with no nginx version.
asset="$(curl --silent "$base/vi" | grep -o '/_astro/[^"]*\.js' | head -n 1 || true)"
[ -n "$asset" ] || fail "/vi names no /_astro/ script"
for path in "/vi" "${asset:-/_astro/missing.js}" "/api/health"; do
  got="$(headers "$path")"
  for header in "x-content-type-options: nosniff" "x-frame-options: deny" "referrer-policy:" "permissions-policy:"; do
    grep -qi "^$header" <<<"$got" || fail "$path: no $header"
  done
  if grep -qi '^server: nginx/' <<<"$got"; then fail "$path: shows the nginx version"; fi
done

# HTML is revalidated; hashed assets are cached for a year; each page carries its Content-Security-Policy.
grep -qi '^cache-control: no-cache' <<<"$(headers /vi)" || fail "/vi: HTML is not no-cache"
[ -z "$asset" ] || grep -qi '^cache-control: public, max-age=31536000, immutable' <<<"$(headers "$asset")" \
  || fail "$asset: not cached for a year"
curl --silent "$base/en" | grep -qi '<meta http-equiv="content-security-policy"' || fail "/en: no Content-Security-Policy"
# The not-found page answers 404 at its own path too.
grep -q '^HTTP/[0-9.]* 404' <<<"$(headers /404)" || fail "/404 does not answer 404"

# Review F4: the image also starts as `docker run` starts it, with the image's own /tmp and no read-only root. No --rm,
# so a copy that dies at once keeps its log for the failure below; the trap removes it on any exit.
plain="$(docker run --detach --publish 127.0.0.1::8080 --name "$name-plain" "$tag")"
trap 'docker rm --force "$container" "$plain" >/dev/null 2>&1 || true' EXIT
plain_ok=0
for _ in $(seq 1 50); do
  plain_port="$(docker port "$plain" 8080/tcp 2>/dev/null | head -n 1 | sed 's/.*://' || true)"
  if [ -n "$plain_port" ] && curl --silent --fail "http://127.0.0.1:${plain_port}/api/health" >/dev/null 2>&1; then
    plain_ok=1
    break
  fi
  sleep 0.2
done
[ "$plain_ok" -eq 1 ] || fail "the image started without a tmpfs over /tmp is not healthy: $(docker logs "$plain" 2>&1 | tail -n 3)"
docker rm --force "$plain" >/dev/null 2>&1 || true

if [ "$failures" -gt 0 ]; then
  echo "image-smoke: $failures failure(s)" >&2
  exit 1
fi
echo "image-smoke: $tag passed"

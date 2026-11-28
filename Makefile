# The version comes from package.json, so the image, the tags and the site never disagree (R13).
VERSION ?= $(shell node -p "require('./package.json').version")
GHCR_REPO ?= ghcr.io/lucasvu-labs/nookbar-web
SITE_URL ?= https://nookbar.lucasvu.io.vn

.PHONY: dev build lint typecheck test claims studio-bundle check image-smoke studio docker-plan docker-build ghcr-push

dev:
	pnpm dev

build:
	pnpm build

lint:
	pnpm lint

typecheck:
	pnpm typecheck

test:
	pnpm test

# The claim check reads the built pages (R1 of SPEC-WEB-2026-11-28-001), so it runs after build.
claims: build
	pnpm check:claims

# Remotion Studio and render bundle the compositions with their own bundler, which reads no tsconfig alias (R12).
studio-bundle:
	pnpm check:studio

check: lint typecheck test build claims studio-bundle

# Builds and runs the image, then checks redirects, headers and health behind a proxy (R3, R7); needs Docker.
image-smoke:
	./scripts/image-smoke.sh

studio:
	pnpm remotion:studio

docker-plan:
	./scripts/release-ghcr.sh "$(VERSION)" --repo "$(GHCR_REPO)" --site-url "$(SITE_URL)" --push --dry-run $(if $(LATEST),--latest,)

docker-build:
	./scripts/release-ghcr.sh "$(VERSION)" --repo "$(GHCR_REPO)" --site-url "$(SITE_URL)"

# `make ghcr-push LATEST=1` also moves :latest; without it, :latest stays where it is (R13).
ghcr-push:
	./scripts/release-ghcr.sh "$(VERSION)" --repo "$(GHCR_REPO)" --site-url "$(SITE_URL)" --push $(if $(LATEST),--latest,)

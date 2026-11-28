#!/usr/bin/env bash
# Build, and with --push publish, the nginx image of nookbar-web to GHCR (R13 of SPEC-WEB-2026-11-28-001).
# Usage:
#   ./scripts/release-ghcr.sh [<version>] [--latest] [--push] [--dry-run] [--repo R] [--platform P] [--site-url URL]
set -euo pipefail

cd "$(dirname "$0")/.."

usage() {
  cat <<'EOF'
Usage: ./scripts/release-ghcr.sh [<version>] [options]

Arguments:
  <version>                 Semantic version (e.g. 0.1.0, v0.1.0, v0.2.0-rc.1); defaults to package.json's version

Options:
  --latest                  Also tag :latest (only for the newest release; never implied)
  --repo <ghcr-repo>        Container repository (default: ghcr.io/lucasvu-labs/nookbar-web)
  --platform <platforms>    Platforms for --push through docker buildx (default: linux/amd64,linux/arm64)
  --site-url <url>          Canonical PUBLIC_SITE_URL baked at build time (default: https://nookbar.lucasvu.io.vn)
  --push                    Build every platform with docker buildx and push to GHCR; without it, build this
                            machine's platform only, locally
  --dry-run                 Print the tags and the exact docker command without running Docker
  -h, --help                Show this help
EOF
}

RAW_VERSION=""
REPO="${GHCR_REPO:-ghcr.io/lucasvu-labs/nookbar-web}"
PLATFORMS="${PLATFORMS:-linux/amd64,linux/arm64}"
SITE_URL="${PUBLIC_SITE_URL:-https://nookbar.lucasvu.io.vn}"
PUSH=0
DRY_RUN=0
LATEST=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --repo)
      REPO="${2:?missing value for --repo}"
      shift 2
      ;;
    --platform)
      PLATFORMS="${2:?missing value for --platform}"
      shift 2
      ;;
    --site-url)
      SITE_URL="${2:?missing value for --site-url}"
      shift 2
      ;;
    --push)
      PUSH=1
      shift
      ;;
    --latest)
      LATEST=1
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -*)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [[ -n "$RAW_VERSION" ]]; then
        echo "Unexpected extra argument: $1" >&2
        exit 1
      fi
      RAW_VERSION="$1"
      shift
      ;;
  esac
done

if [[ -z "$RAW_VERSION" ]]; then
  RAW_VERSION="$(node -p "require('./package.json').version")"
fi

CLEAN_VERSION="${RAW_VERSION#v}"
if [[ ! "$CLEAN_VERSION" =~ ^([0-9]+)\.([0-9]+)\.([0-9]+)(-([0-9A-Za-z.-]+))?$ ]]; then
  echo "Invalid SemVer version '${RAW_VERSION}'. Expected X.Y.Z or vX.Y.Z (e.g. 0.1.0, v0.1.0)." >&2
  exit 1
fi

MAJOR="${BASH_REMATCH[1]}"
MINOR="${BASH_REMATCH[2]}"
PRERELEASE="${BASH_REMATCH[5]:-}"
if [[ "$LATEST" -eq 1 && -n "$PRERELEASE" ]]; then
  echo "--latest is for a release, not the prerelease ${CLEAN_VERSION}." >&2
  exit 1
fi
GIT_SHA="$(git rev-parse --short=7 HEAD 2>/dev/null || echo "local")"
BUILD_DATE="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"

TAGS=(
  "${REPO}:${CLEAN_VERSION}"
  "${REPO}:v${CLEAN_VERSION}"
)

# MAJOR.MINOR follows the newest patch of that line; :latest moves only when asked, so an older line's patch never
# takes it over (prior-10).
if [[ -z "$PRERELEASE" ]]; then
  TAGS+=("${REPO}:${MAJOR}.${MINOR}")
fi
if [[ "$LATEST" -eq 1 ]]; then
  TAGS+=("${REPO}:latest")
fi

if [[ "$GIT_SHA" != "local" ]]; then
  TAGS+=("${REPO}:sha-${GIT_SHA}")
fi

TAG_ARGS=()
for tag in "${TAGS[@]}"; do
  TAG_ARGS+=("-t" "$tag")
done

echo "Service:      nookbar-web (Astro static site served by nginx)"
echo "Version:      ${CLEAN_VERSION}"
echo "Repository:   ${REPO}"
echo "Site URL:     ${SITE_URL}"
# Only the buildx path builds the platforms list; a local build is this machine's platform (r1-web-infra-tests-11).
if [[ "$PUSH" -eq 1 ]]; then
  echo "Platforms:    ${PLATFORMS} (docker buildx, pushed)"
else
  echo "Platforms:    this machine's platform only (docker build, not pushed)"
fi
echo "Revision:     ${GIT_SHA}"
echo "Tags:"
for tag in "${TAGS[@]}"; do
  echo "  - ${tag}"
done

if [[ "$PUSH" -eq 1 ]]; then
  CMD=(
    docker buildx build
    --platform "$PLATFORMS"
    --build-arg "APP_VERSION=${CLEAN_VERSION}"
    --build-arg "PUBLIC_SITE_URL=${SITE_URL}"
    --build-arg "VCS_REF=${GIT_SHA}"
    --build-arg "BUILD_DATE=${BUILD_DATE}"
    "${TAG_ARGS[@]}"
    --push
    .
  )
else
  CMD=(
    docker build
    --build-arg "APP_VERSION=${CLEAN_VERSION}"
    --build-arg "PUBLIC_SITE_URL=${SITE_URL}"
    --build-arg "VCS_REF=${GIT_SHA}"
    --build-arg "BUILD_DATE=${BUILD_DATE}"
    "${TAG_ARGS[@]}"
    .
  )
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "Dry-run command:"
  printf ' %q' "${CMD[@]}"
  echo
  exit 0
fi

exec "${CMD[@]}"

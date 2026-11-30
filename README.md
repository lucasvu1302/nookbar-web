# NookBar Web (`nookbar-web`)

The bilingual (`vi` / `en`) landing site for **NookBar**, a native menu bar manager for macOS 26 and later, and for the
**LucasVu Labs** apps around it. NookBar's builds are on GitHub Releases: the home page's download section links the
latest release, names the disk image for each chip, and says how to open a build that is signed ad hoc and not
notarized.

Every product claim and figure on the site comes from a truth list with its source in the app
(`src/data/facts.ts`), and the build is checked against it (see "Checks").

## Stack

- **Astro 7.4**, static output: 47 HTML pages (two languages, 16 feature pages each, three policy pages each, redirects)
  and a 42-URL `sitemap.xml`. Pages carry a Content-Security-Policy from Astro's `security.csp`; scripts are only the
  islands below.
- **React 19.3 islands**: `HeroNotchBeforeAfter` (before/after bar with a pause button), `GsapScrollStoryStage`,
  `InteractiveHeroStage` (17 scene tabs), `InteractivePlaygroundIsland`, `FeaturesBentoIsland` (search, filters and the
  Quick Preview dialog) and `RemotionPreviewCard`. Each island gets its own language's data from the page.
- **GSAP 3.15.1 `ScrollTrigger`**: the four-beat story stage pins on screens at least 1024 px wide and 700 px tall when
  the whole stage fits under the header, and scrolls as a normal section otherwise or for reduced motion.
- **Remotion 4.0.547**: two compositions, the 240-frame hero reel and one 180-frame showcase whose `sceneKind` prop
  picks one of the 16 feature scenes. The site draws a scaled still frame first and fetches `@remotion/player` only
  when the scene plays, so a visitor who asked for reduced motion downloads it only on Play. Looks: macOS Look, Split
  Bar and Frosted Pills, with Black Out Notch as a toggle.
- **Tailwind CSS 4.3** with the Apple Clean Light tokens; text colours have their own tokens so they meet WCAG AA.
- **Vitest 4.1.12** with V8 coverage gates (98 % lines, statements and functions, 90 % branches).
- **nginx 1.27 (alpine-slim)** in an unprivileged container on port 8080, with relative redirects, security headers on
  every response and no access log.

## Commands

```bash
pnpm dev              # Astro dev server on http://localhost:4321
make check            # lint (.astro and React hooks included), astro check + tsc, tests with coverage, build,
                      # the claim and CSP check on the built pages, and the Remotion Studio bundle
make image-smoke      # build and run the image, then check redirects, headers and health (needs Docker)
pnpm remotion:studio  # Remotion Studio
./scripts/release-ghcr.sh --dry-run            # tags and docker command for package.json's version
./scripts/release-ghcr.sh 0.2.0 --push --latest # build every platform with buildx, push, move :latest
```

## Checks

- `scripts/check-claims.ts` reads every built page: no "Developer ID", no claim of notarization (a negated "not
  notarized" is true), no "read-only" scanner, and no link into NookBar's repository other than its latest release;
  each home page links that release from its download section (`data-download`) and shows each chip's disk image and
  the quarantine command; no Vietnamese on English pages; every figure is in the truth list; every page has a CSP whose
  script hashes match.
- `src/data/validate.ts` checks the copy at build time: both languages say the same thing with the same figures,
  NookBar's copy never says it is coming soon or not yet released, the release facts (`NOOKBAR_RELEASE` in
  `src/data/facts.ts`) link the repository's latest release, and the sibling apps' cards match their own facts.
- `scripts/image-smoke.sh` is the image check CI runs after `make check`.

## Contributing

Bug reports, ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to report a problem,
set up the site and send a change, and everyone who takes part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
Dependabot proposes updates to the npm packages, the Docker base images and the workflows' actions every week
([`.github/dependabot.yml`](.github/dependabot.yml)); what changed in each release is in the [changelog](CHANGELOG.md).

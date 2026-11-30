# Contributing to NookBar Web

Thanks for helping make NookBar's website better. Bug reports, ideas and pull requests are all welcome.

This repository holds the bilingual (Vietnamese and English) landing site. Problems with the NookBar app itself belong
in [its own repository](https://github.com/lucasvu1302/nookbar).

## Report a bug or suggest a change

- [Open an issue](https://github.com/lucasvu1302/nookbar-web/issues/new): say which page, which language and what you
  expected. Search the open issues first.
- Found a security problem? Report it privately with **Report a vulnerability** on the repository's Security tab, never
  in a public issue.

## Make a change

1. For anything bigger than a small fix, open an issue first so we can agree on the approach.
2. Fork the repository and branch from `develop`. `main` holds only releases.
3. Install Node.js 24 and pnpm 12 (`npm install -g pnpm@12.14.0`, the version CI uses), then run
   `pnpm install --frozen-lockfile` and `pnpm dev` for the site on http://localhost:4321.
4. Run `make check`: lint, type checks, tests with coverage, the build, the claim and CSP check on the built pages and
   the Remotion Studio bundle. If you changed the `Dockerfile`, `nginx/` or `compose.yaml`, also run `make image-smoke`
   (it needs Docker). CI runs the same checks on your pull request.
5. Open the pull request against `develop` and fill in its checklist.

## House rules

- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `build:`,
  `ci:`, `chore:` …
- **Both languages.** Every page exists in Vietnamese and English and says the same thing with the same figures;
  `src/data/validate.ts` checks this at build time.
- **Only true claims.** Every claim and figure about NookBar comes from the truth list in
  [`src/data/facts.ts`](src/data/facts.ts), with its source in the app; `scripts/check-claims.ts` checks every built
  page.
- **No tracking, no third-party scripts.** Pages load only the site's own scripts, which their Content-Security-Policy
  enforces, and content pages ship no JavaScript outside their React islands.
- **Accessible to everyone.** Keyboard and screen reader use keep working, text meets WCAG AA contrast, and motion
  respects the reduced-motion setting.
- **Changes visitors can see** get a line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
- **No new dependency**, whether a package or a tool, before we agree on it in an issue. Dependabot proposes version
  updates every week.

Everyone who takes part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

# Changelog

All notable changes to `nookbar-web`. Format: [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.2.0] - 2026-11-30

A download section for NookBar's GitHub releases on the home page, in Vietnamese and English, and the site's image
next to its own repository.

### Added

- A download section on the home page, in Vietnamese and English: a link to NookBar's latest GitHub release
  (`lucasvu1302/nookbar`), the disk image for each chip (Apple silicon, Intel, universal), macOS 26 or later, how to
  open a build that is signed ad hoc and not notarized (Privacy & Security › Open Anyway, or `xattr`), and that
  NookBar has been tried only on Apple silicon Macs with macOS 27. The truth list holds the link, the file names and
  the command with their sources in the app. (`SPEC-NOOKBAR-2026-11-30-001`)

### Changed

- The header, the hero and the calls to action lead to the download section instead of saying "Coming soon"; the line
  under the hero, the Terms and the Security page say how builds are published and signed. (`SPEC-NOOKBAR-2026-11-30-001`)
- The claim checks allow a download label and a negated "not notarized", still refuse "Developer ID" and any claim of
  notarization, refuse "coming soon" and "not yet released" in NookBar's copy, and let only the latest release link
  into NookBar's repository. (`SPEC-NOOKBAR-2026-11-30-001`)
- The image is published as `ghcr.io/lucasvu1302/nookbar-web`, next to its repository `lucasvu1302/nookbar-web`, and
  its source label points there; the release script, the Makefile and `compose.yaml` default to that name.
  (`SPEC-NOOKBAR-2026-11-30-003`)

## [0.1.0] - 2026-11-28

The first release of the site: NookBar's home page, a features hub with 16 feature pages and the three policy pages, in Vietnamese and English, saying only what the app does.

### Added

- Bilingual (`vi` / `en`) Astro 7.4 landing site for NookBar on macOS 26 and later: home page with the before/after
  menu bar hero, the 17-scene interactive stage, the four-beat GSAP story stage, the menu bar playground, comparison,
  FAQ and the LucasVu Labs apps; a features hub with search, category filters and Quick Preview; 16 feature pages;
  privacy, terms and security pages; 47 static pages and a 42-URL sitemap with `hreflang` alternates.
  (`SPEC-FURL-2026-11-25-002`, `SPEC-NOOKBAR-2026-11-25-001`, `SPEC-NOOKBAR-2026-11-27-001`,
  `SPEC-NOOKBAR-2026-11-27-002`, `SPEC-NOOKBAR-2026-11-27-003`)
- Remotion 4.0.547 motion: a 240-frame hero reel and 16 feature scenes in one showcase composition, with play, pause,
  speed, scrubbing and a jump button per chapter. (`SPEC-NOOKBAR-2026-11-25-001`)
- Unprivileged nginx Docker image, a GHCR release script, and CI that runs `make check` and the image smoke check.
- A truth list of every product claim and figure with its source in the app, checked on the data at build time and on
  every built page. (`SPEC-WEB-2026-11-28-001`)

### Fixed

- Product copy now says only what the app does: no Developer ID or notarization, no download (the app is not
  released), NookBarScanner is not called read-only, the 48 pt notch clearance is an option, unmeasured figures are
  gone, and the sibling apps' cards match their own facts. (`SPEC-WEB-2026-11-28-001` R1)
- The policy pages name the real contact plan, the error log, and what stays after uninstalling NookBar.
  (`SPEC-WEB-2026-11-28-001` R2)
- Behind a proxy, redirects keep the visitor's host and port; `/vi/` and `/vi/index.html` move to `/vi`; HTML is
  revalidated after each deploy while hashed assets are cached for a year. (`SPEC-WEB-2026-11-28-001` R3)
- Keyboard and screen reader use: the Quick Preview dialog keeps focus inside and returns it, the result count is
  announced, the scene tabs take arrow keys, "/" works only inside the feature search, the hero loop has a pause button
  and stops when used, decorative loops stop, breadcrumbs are lists, and focus is never hidden under the header.
  (`SPEC-WEB-2026-11-28-001` R4)
- English pages show no Vietnamese, including the motion scenes and the playground; reduced-motion visitors no longer
  get a hydration mismatch. (`SPEC-WEB-2026-11-28-001` R5)
- Muted and accent text meet WCAG AA. (`SPEC-WEB-2026-11-28-001` R6)
- Structured data no longer declares videos that do not exist; canonical URLs and each language's `WebSite` id are
  correct. (`SPEC-WEB-2026-11-28-001` R9)
- The story stage pins only where it fits; the hero reel plays every chapter to its end; Remotion Studio builds.
  (`SPEC-WEB-2026-11-28-001` R11, R12)
- The release script tags `:latest` only with `--latest` and reports the platforms it really builds.
  (`SPEC-WEB-2026-11-28-001` R13)

### Security

- Every page carries a Content-Security-Policy that allows only the site's own scripts and the hashes of its inline
  ones; every nginx response carries `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and
  `Permissions-Policy`, and nginx hides its version. CI runs with read-only repository permissions.
  (`SPEC-WEB-2026-11-28-001` R3, R13)

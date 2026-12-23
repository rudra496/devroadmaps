# DevRoadmaps Audit — 2026-12-23

## Scope & Execution

- Branch: `junie/hardening-20261223` (base `9d26de7`), finalized and merged into `master` after empirical verification.
- Protected files untouched: `google26b5db389fba7eee.html`, `googlef18be80e3bd0e58b.html`, `LICENSE`, `CITATION.cff`, `.github/workflows/*`.
- Scope: 22 modified files (`+504 -277`) plus `icons/icon.svg` and `tests/devroadmaps-audit.test.mjs` (zero npm dependencies installed).

## Verified Fixes

### High — Security & Data Integrity
1. **Prototype-pollution & import-allowlist guards (`js/data-export.js`).** Added `IMPORT_ROADMAP_SLUGS`, `sanitizeImportData()`, `1 MB` per-value length cap, and `__proto__`/`constructor`/`prototype` filtering on backup import.
2. **Stored-XSS escaping & URL validation (`js/community-forum.js`, `js/community.js`, `js/daily-challenge.js`, `js/notes.js`, `js/certifications.js`, `js/learning-paths.js`, `js/share-card.js`, `js/skill-radar.js`, `js/timer.js`, `js/main.js`).** Escaped untrusted rendered titles/contents/categories/authors/avatars, neutralized unsafe URLs via `safeUrl()`, added category allowlisting in `js/community-forum.js`, and normalized malformed/corrupted `localStorage` JSON shapes before mutation (verified by regression tests against hostile posts, avatar URLs, and note shapes).
3. **Hardcoded secret scan:** `0` matches across application sources (excluding `tests/`).

### Medium — Offline PWA, Schema & Broken Data
1. **Service Worker hardening (`sw.js`, bumped `devroadmaps-v6` → `devroadmaps-v7`).** Precaches `./manifest.json`, `./achievements.json`, `./en.json`, `./bn.json`, `./icons/icon.svg`, `./js/community-forum.js`, `./js/certifications.js`, all remaining active JS/HTML/CSS assets, and every roadmap JSON using `new Request(new URL(asset, self.registration.scope))`. Rejects non-OK and opaque responses during install/fetch, scopes fetch handling strictly to `self.registration.scope`, cleans stale `devroadmaps-*` caches on activate, and falls back gracefully to `./index.html` / `./roadmap.html` (or `503 Offline`) when offline.
2. **Manifest & icon parity (`manifest.json`, `icons/icon.svg`, `index.html`).** Added `"scope": "./"`, replaced inline `data:image/svg+xml` icon with real `./icons/icon.svg`, and linked `manifest.json` + `theme-color`.
3. **Roadmap JSON integrity (`roadmaps/*.json`, `docs/DATA_FORMAT.md`).**
   - `roadmaps/cybersecurity.json:299`: fixed malformed URL `https://www WirelessDefence.org/Contents/WirelessHacking.htm` → `https://www.wirelessdefence.org/Contents/WirelessHacking.htm`.
   - `roadmaps/backend.json:1078`: fixed broken child reference `be-intl` → `be-internationalization`.
   - `roadmaps/product-manager.json:741`: fixed mismatched node ID `pm-competitive` → `pm-competitive-intelligence`.
   - `roadmaps/index.json`: reconciled node/resource counts (`platform-engineer` 30/76 → 31/71, `sre` 25/70 → 25/55, `ar-vr` 22/68 → 22/52).
   - `docs/DATA_FORMAT.md`: aligned documented `resources`, `free`, and `tutorial` resource type with shipped roadmap data.

### Medium — Accessibility & Mobile Layout
1. **Command palette & interactive controls (`js/command-palette.js`, `js/learning-paths.js`, `index.html`, `roadmap.html`).** Added `aria-expanded` synchronization and accessibility attributes verified by audit tests.
2. **Responsive overflow fixes (`css/style.css`).** Changed `.project-ideas-grid` to `minmax(min(100%, 300px), 1fr)`, `.skill-radar-chart svg` to `max-width: 100%; height: auto`, and added `.roadmap-card[hidden] { display: none !important; }`.

## Open / Browser-Only Follow-ups
- Real browser verification of service worker installation/offline navigation on GitHub Pages subpath (`https://rudra496.github.io/devroadmaps/`), command-palette keyboard trap/focus return, and 360–768px mobile overflow.
- External resource URL liveness across all 21 roadmaps is handled asynchronously by CI (`lychee-action` in `.github/workflows/ci.yml`), not offline unit tests.
- Inline `onclick` handlers in `js/community-forum.js` (`filterForum('${cat}', '${containerId}')`) rely on trusted constant category names (`FORUM_CATEGORIES`); migrating to delegated event listeners would harden against future dynamic categories.

## Verification Evidence
- `node --check` on all 15 `js/*.js` + `sw.js`: **16 checked, 0 failed**.
- `node --test tests/devroadmaps-audit.test.mjs`: **14 tests, 14 passed, 0 failed, 0 skipped**.
- `git diff --check`: **exit `0`** (no whitespace errors).
- Secret scan (`git grep`, excluding `tests/`): **0 hits**.

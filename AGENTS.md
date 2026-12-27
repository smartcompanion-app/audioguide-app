# AGENTS.md

## Project Overview

SmartCompanion Audioguide App — a free, open-source PWA for interactive audioguide experiences in museums and cultural institutions. It runs in any modern mobile browser without installation and is fully offline-capable.

This repo is the **shell/wrapper application**. The bulk of functionality lives in workspace packages (`@smartcompanion/ui`, `@smartcompanion/services`, `@smartcompanion/data`, `@smartcompanion/native-audio-player`).

## Tech Stack

- **Stencil.js** v4 — Web Components framework (JSX with `h` factory, Preact-style)
- **Ionic Framework** v9 — UI components and routing (`ion-router` rendering into `ion-router-outlet`)
- **TypeScript** — Target ES2022, strict unused locals/params enabled
- **SCSS/SASS** — Styling with CSS custom properties
- **Workbox** v7 — Service worker and offline caching (conditional)
- **Capacitor** v9 — `@capacitor/core` and `@capacitor/share`; also a peer of `@smartcompanion/native-audio-player`
- **engraft** — applies a customization (values file) to the repo
- **WebdriverIO** v10 with Mocha — e2e tests in Chrome
- **changesets** — versioning and changelog
- **npm** — Package manager

## Common Commands

```bash
npm start              # Dev server with hot reload at http://localhost:3333
npm run build          # Production build → www/
npm run build:offline  # Production build with the service worker (OFFLINE_SUPPORT=true)
npm test               # Build, then run the e2e specs once
npm run test:dev       # Run the specs against a running `npm start`, no build
npm run test:offline   # Offline build, then the offline specs
npm run test:fonts     # Font variant build, then the font specs
npm run test:map       # Leon variant build, then the map specs
npm run lint           # ESLint over src and test
npm run format         # Prettier --write over src and test (format:check to only check)
npx changeset          # Add a changeset for a user-visible change
```

Before a pull request: `npm run lint && npm run format:check && npm test && npm run test:offline && npm run test:fonts && npm run test:map`

## Project Structure

```
src/
├── components/app-root/    # Single Stencil component (app shell)
│   ├── app-root.tsx        # Main component: routing, menu, navigation
│   └── app-root.css
├── global/
│   ├── app.ts              # Global initialization — applies dark mode via prefers-color-scheme
│   ├── app.scss            # Global styles & CSS custom property (color) variables (light + dark)
│   ├── _color-helpers.scss # Derives the rest of the palette from primary and background colors
│   └── _fonts.scss         # @font-face rules or a font @import (replaced by engraft font_stylesheet)
├── services/
│   └── index.ts            # ServiceFacade initialization & export
├── assets/
│   ├── logo.png            # Menu logo (light) — everything under assets/ is published
│   └── logo-dark.png       # Menu logo (dark)
├── icon.png                # Source image the whole PWA icon set is generated from
├── index.ts                # Entry point — imports Ionic & @smartcompanion/ui
├── index.html              # HTML shell
├── sw.js                   # Service worker (Workbox)
└── manifest.json           # PWA manifest
scripts/
├── generate-icons.mjs      # Derives the icon set into .pwa-assets/ (gitignored, prebuild hook)
├── build-variant.mjs       # Builds a customization into .variants/<name>/ (gitignored) for tests
└── changelog-section.mjs   # Prints one version's CHANGELOG.md section as release notes
customization/leon/         # The Leon example: engraft values, logo, icon, fonts and local data with a map
test/
├── specs/                  # e2e specs; offline/, fonts/ and map/ run only in their own mode
├── pageobjects/            # Page objects the specs drive
└── fixtures/fonts/         # engraft values for the font variant
engraft.template.yml        # Every customization variable and what it rewrites
stencil.config.ts           # Build config & runtime environment variables
wdio.conf.ts                # WebdriverIO config; TEST_OFFLINE / TEST_FONTS / TEST_MAP select the mode
.changeset/                 # Pending changesets
www/                        # Build output (gitignored)
```

## Architecture

### Component Architecture
- **Single Stencil component** (`app-root`) defined in this repo; all other UI components come from `@smartcompanion/ui`
- Stencil decorators: `@Component`, `@State` (no `@Prop` on app-root)
- Lifecycle: `componentDidLoad()` for initialization; `render()` returns JSX

### Routing
- Ionic Router with hash-based routes
- Routes: `/` (loading), `/language`, `/selection`, `/stations/:stationId`, `/map`, `/pin`, `/error`
- The map menu item shows only when the data has a `map` (data format v1.2); `requireMap` asks `getMapService().getMap()` on every route change
- Route guards via `serviceFacade.canLoadRoute()` in `beforeEnter`
- Route change listener on `/stations/default` to update reactive state

### Service Pattern
- **ServiceFacade** — single facade coordinates all services
- Imported from `src/services/index.ts` as `serviceFacade`
- Key methods: `__()` (i18n), `getRoutingService()`, `getMenuService()`, `canLoadRoute()`, `registerCollectibleAudioPlayerService()`, `registerOfflineLoadService()`, `registerOnlineLoadService()`
- Domain services, routing and menu are available directly from the facade — there is no registration step. `registerDefaultServices()` was removed in library 0.10.0; registering an audio player and a load service is still required.

### State Management
- Stencil `@State()` for reactive component state
- Translation strings held as `@State` properties, updated on route changes

### Data Loading
- **Online mode**: `registerOnlineLoadService()` — fetches from `Env.DATA_URL`
- **Offline mode**: `registerOfflineLoadService()` — fetch with service worker caching
- Toggle via the `OFFLINE_SUPPORT=true` environment variable at build time (`npm run build:offline`), which sets `Env.OFFLINE_SUPPORT` to `"enabled"`
- The map's PMTiles archive is read with range requests. The offline download caches it whole, and the `RangeRequestsPlugin` on the `assets-cache` route in `src/sw.js` answers each range from it. Without the plugin the library falls back to reading the whole file, which is slow for a large map
- The map's web worker (`maplibre-gl-worker.mjs`, a component asset of `sc-page-map`) and the `map` icon are listed in the precache globs of `stencil.config.ts`; the worker's `.mjs` matches no other glob

### Dark Mode
- Uses Ionic's class-based dark palette (`@ionic/core/css/palettes/dark.class.css`)
- `src/global/app.ts` listens to `prefers-color-scheme: dark` and toggles `.ion-palette-dark` on `<html>`
- Color tokens defined twice in `src/global/app.scss`: light values on `:root`, dark overrides on `:root.ion-palette-dark`
- Menu logo: two `<img>` elements (`#main-menu-image-light`, `#main-menu-image-dark`); CSS toggles visibility — do not use `content: url(...)` on `<img>` (unreliable cross-browser)
- Embedders can force a palette via the `UPDATE_DARK_MODE` postMessage and swap logos via `UPDATE_MENU_IMAGE` with `{ light?, dark? }`

### Tests

- `npm test` — the e2e specs against the default build and the sample data, mocked where a spec needs other data
- `npm run test:offline` — the offline build
- `npm run test:fonts` — a variant built from `test/fixtures/fonts`
- `npm run test:map` — a variant built from `customization/leon`, whose data has a vector map: drawn online and offline, the archive read in ranges from the service worker's cache
- Each mode has its own static server port: 4567 default, 4568 offline, 4569 fonts, 4570 map
- CI (`.github/workflows/ci.yml`) and the release workflow run all four modes
- Variants are built into `.variants/<name>/` by `scripts/build-variant.mjs`, with offline support
- A headless Chrome draws WebGL only in software, so `wdio.conf.ts` passes `--enable-unsafe-swiftshader`; without it the map page has no canvas

## Configuration & Customization

Runtime configuration lives in the constants at the top of **`stencil.config.ts`** (rebuild required to apply changes):

| Constant | Default | Description |
|---|---|---|
| `TITLE` | `"Animals"` | App title (`Env.TITLE`) |
| `DATA_URL` | Animals sample data on GitHub Pages | Absolute URL of the data, or a repo-relative path to a `data.json` that is bundled into the build as `data/` |
| `OFFLINE_SUPPORT` | `false` | `true` when built with `OFFLINE_SUPPORT=true`; generates the service worker (`Env.OFFLINE_SUPPORT`) |
| `MESSAGING_SUPPORT` | `true` | Listens for embedder `postMessage`s (`Env.MESSAGING_SUPPORT`) |
| `FONT_DIR` | `""` | Repo-relative folder copied into the build as `assets/fonts/` |

**Customization goes through engraft.** `engraft.template.yml` declares every variable and what it rewrites (`stencil.config.ts`, `src/index.html`, `src/manifest.json`, `src/global/app.scss`, logos, `_fonts.scss`, the icon script); a values file fills them in:

```bash
npx engraft apply --template engraft.template.yml --values customization/leon/engraft.variables.yml
```

engraft rewrites `src/index.html` through an HTML parser, so markup added there must survive an engraft pass. The release builds and deploys two variants, the default *animals* app and *leon*; a change has to work for both.

**Customization points:**
1. **Colors**: SCSS variables in `src/global/app.scss` (CSS custom properties with `--sc-` prefix); each color has a light and a `*-dark` counterpart, most derived when unset
2. **Title**: `index.html`, `manifest.json`, and `stencil.config.ts`
3. **Data URL**: `stencil.config.ts` → `DATA_URL`
4. **Offline**: `offline_support` in engraft, or `OFFLINE_SUPPORT=true` at build time
5. **Icons**: Replace `src/icon.png` — the whole set (manifest icons, a separately padded maskable icon, the Apple touch icon, `favicon.ico`) is generated from it by the `prebuild` hook and is never committed
6. **Logo**: Replace `src/assets/logo.png` (light) and `src/assets/logo-dark.png` (dark)
7. **Font**: `font_stylesheet` replaces `src/global/_fonts.scss` (`@font-face` rules or a font `@import`), `font_dir` is copied into the build as `assets/fonts/`, and `font_family` sets `--ion-font-family` via `$font-family` in `app.scss`

## Code Conventions

- **Component tags**: kebab-case (`app-root`, `sc-page-*`)
- **Classes**: PascalCase
- **Functions/variables**: camelCase
- **CSS variables**: `--sc-` prefix, kebab-case
- **Imports**: Async/await throughout; no callbacks
- **JSX**: Stencil's `h` factory (not React's `createElement`)
- **Formatting**: Prettier with 180-char print width, single quotes, 2-space indent, LF line endings
- Navigation: always call `serviceFacade.getMenuService().close()` before navigating
- Hash navigation: check current hash before navigating to prevent duplicate routes

## SmartCompanion Dependencies

npm packages from other repos — change them there, not in `node_modules`:
- `@smartcompanion/ui`, `@smartcompanion/services`, `@smartcompanion/data` — UI components, core services (routing, menu, i18n, data loading, map) and data types, from the [smartcompanion-library](https://github.com/smartcompanion-app/smartcompanion-library) monorepo; released in lockstep with one version, so raise all three together
- `@smartcompanion/native-audio-player` — audio playback, a Capacitor plugin from [native-audio-player](https://github.com/smartcompanion-app/native-audio-player)
- `@smartcompanion/engraft` — the customization tool (dev dependency), from [engraft](https://github.com/smartcompanion-app/engraft)

Held back on purpose: TypeScript 7 (typescript-eslint accepts only `<6.1.0`), Stencil majors (see `.github/dependabot.yml`), and `puppeteer-core` stays on the major WebdriverIO uses.

## Documentation

- The user documentation at https://docs.smartcompanion.app is a Docusaurus site in the [smartcompanion-library](https://github.com/smartcompanion-app/smartcompanion-library) repo, under `packages/docs/docs/` — not in this repo, and not in the `smartcompanion-docs` repo
- It documents this app as well: the data format, features, customization, deployment, and in `reference/scripts.md` this repo's npm scripts and test modes
- A change here to behaviour, scripts, configuration or customization needs a matching docs change in a pull request on smartcompanion-library

## Build Output

- Output: `www/` (gitignored)
- Generates ES module bundles (no ES5 build)
- Service worker generated conditionally based on `OFFLINE_SUPPORT`
- Static assets only — no backend required
- Deployable to GitHub Pages, Netlify, or any static host

## Releasing

- Versions are CalVer (`YYYY.MINOR.MICRO`), managed with changesets; the package is private and not published to npm
- A user-visible change needs a changeset (`npx changeset`) committed in `.changeset/`; CI, docs and tooling changes do not
- The first release of a new year needs a `major` changeset; the release workflow refuses a tag whose year is not the current one
- Merging to `main` opens or updates a `chore: release` pull request; merging that tags the release, and `release.yml` runs all test modes, builds the animals and leon variants and deploys them to GitHub Pages
- Details: `CONTRIBUTING.md`

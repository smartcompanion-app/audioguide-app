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
- **npm** — Package manager

## Common Commands

```bash
npm start          # Dev server with hot reload (--dev --watch --serve)
npm run build      # Production build → www/
npm test           # Run spec & e2e tests once
npm run test.watch # Continuous test watching
npm run generate   # Generate new Stencil component boilerplate
```

## Project Structure

```
src/
├── components/app-root/    # Single Stencil component (app shell)
│   ├── app-root.tsx        # Main component: routing, menu, navigation
│   └── app-root.css
├── global/
│   ├── app.ts              # Global initialization — applies dark mode via prefers-color-scheme
│   └── app.scss            # Global styles & CSS custom property (color) variables (light + dark)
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
scripts/generate-icons.mjs  # Derives the icon set into .pwa-assets/ (gitignored, prebuild hook)
stencil.config.ts           # Build config & runtime environment variables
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
- Toggle via `OFFLINE_SUPPORT` in `stencil.config.ts`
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
- Variants are built into `.variants/<name>/` by `scripts/build-variant.mjs`, with offline support
- A headless Chrome draws WebGL only in software, so `wdio.conf.ts` passes `--enable-unsafe-swiftshader`; without it the map page has no canvas

## Configuration & Customization

All runtime configuration lives in **`stencil.config.ts`** (rebuild required to apply changes):

| Variable | Default | Description |
|---|---|---|
| `Env.TITLE` | `"Animals"` | App title |
| `Env.DATA_URL` | GitHub sample JSON | External data source URL |
| `Env.OFFLINE_SUPPORT` | `"disabled"` | Enable service worker (`"enabled"`) |

**Customization points:**
1. **Colors**: SCSS variables in `src/global/app.scss` (CSS custom properties with `--sc-` prefix); each color has a light and a `*-dark` counterpart
2. **Title**: `index.html`, `manifest.json`, and `stencil.config.ts`
3. **Data URL**: `stencil.config.ts` → `DATA_URL`
4. **Offline**: `stencil.config.ts` → `OFFLINE_SUPPORT: "enabled"`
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

## Workspace Dependencies

Internal packages from the SmartCompanion monorepo — do not modify these directly from this repo:
- `@smartcompanion/ui` — UI components
- `@smartcompanion/services` — core services (routing, menu, i18n, data loading)
- `@smartcompanion/data` — data types and structures
- `@smartcompanion/native-audio-player` — audio playback

## Documentation

- The user documentation at https://docs.smartcompanion.app is a Docusaurus site in the [smartcompanion-library](https://github.com/smartcompanion-app/smartcompanion-library) repo, under `packages/docs/docs/` — not in this repo, and not in the `smartcompanion-docs` repo
- It documents this app as well: the data format, features, customization, deployment, and in `reference/scripts.md` this repo's npm scripts and test modes
- A change here to behaviour, scripts, configuration or customization needs a matching docs change in a pull request on smartcompanion-library

## Build Output

- Output: `www/` (gitignored)
- Generates ESM bundles + legacy JS
- Service worker generated conditionally based on `OFFLINE_SUPPORT`
- Static assets only — no backend required
- Deployable to GitHub Pages, Netlify, or any static host

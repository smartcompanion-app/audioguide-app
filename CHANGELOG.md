# smartcompanion-audioguide-app

## 2026.4.0

### Minor Changes

- [#93](https://github.com/smartcompanion-app/audioguide-app/pull/93) [`2bc0419`](https://github.com/smartcompanion-app/audioguide-app/commit/2bc041992331f52ac34d78ea2c763b260957e71b) Thanks [@stefanhuber](https://github.com/stefanhuber)! - The map of the data: when the data has a `map` (data format v1.2), the menu has a map item, which opens the map with the stations on it. Raster and vector maps both work offline, the service worker answering the map's range requests from the files the offline download cached. The Leon customization has a vector map of Bruck an der Großglocknerstraße.

## 2026.3.1

### Patch Changes

- [#89](https://github.com/smartcompanion-app/audioguide-app/pull/89) [`f3d26be`](https://github.com/smartcompanion-app/audioguide-app/commit/f3d26be6b9c9a51fd929eb4ffcfef67f1eacd86f) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Update the SmartCompanion library to 2.4.0, Ionic to 9.1, Capacitor to 9 and the native audio player to 3, and all other dependencies. Nothing changes for the web app. A native app built from this one needs Capacitor 9, iOS 16 and Android 8 or newer.

## 2026.3.0

### Minor Changes

- [#85](https://github.com/smartcompanion-app/audioguide-app/pull/85) [`42759ca`](https://github.com/smartcompanion-app/audioguide-app/commit/42759ca6fbf5db2711ac51bbbc97be94ec059522) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Audioguides on the same origin, e.g. under different paths, no longer overwrite each other's content, language and PIN state. Visitors who used the app before choose their language and enter the PIN again once, and their listening progress starts over.

### Patch Changes

- [#85](https://github.com/smartcompanion-app/audioguide-app/pull/85) [`42759ca`](https://github.com/smartcompanion-app/audioguide-app/commit/42759ca6fbf5db2711ac51bbbc97be94ec059522) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Update the SmartCompanion library to 2.2.0 and the other dependencies. When the chosen language is removed from the data, the app asks for the language again, or selects the only one left, instead of showing no stations. Building the app requires Node 22 or newer.

- [#82](https://github.com/smartcompanion-app/audioguide-app/pull/82) [`2806f37`](https://github.com/smartcompanion-app/audioguide-app/commit/2806f374439dc7ea970f52a4ed44e7c6c52c2575) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Keep the language and share menu items after a reload.

## 2026.2.1

### Patch Changes

- [#80](https://github.com/smartcompanion-app/audioguide-app/pull/80) [`5941a24`](https://github.com/smartcompanion-app/audioguide-app/commit/5941a24aefe385c68c73695a2c343e14e3d88970) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Update the SmartCompanion library to 2.1.1. Stations deleted on the server disappear from the app after the next data update, also when a language lost all of its stations, instead of staying in the list and requesting their missing audio.

## 2026.2.0

### Minor Changes

- [#77](https://github.com/smartcompanion-app/audioguide-app/pull/77) [`2b3f814`](https://github.com/smartcompanion-app/audioguide-app/commit/2b3f8149d8557a0a713475cb4d31b6114b406912) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Update the SmartCompanion library to 2.1.0 and the native audio player to 2. The audio slider follows the player's progress instead of polling it, a completed audio stays rewound instead of starting over, and listening time no longer carries over from a stopped audio. Stations with a single image, without images or audio, or with several audios show up correctly, and a failing data update no longer escapes loading as an unhandled rejection.

### Patch Changes

- [#69](https://github.com/smartcompanion-app/audioguide-app/pull/69) [`9c25ee9`](https://github.com/smartcompanion-app/audioguide-app/commit/9c25ee9342ea8f648d48c667dd9b0a61114b8bbf) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Give the Leon variant its own font: Alegreya Sans, self-hosted from `customization/leon/fonts/` in the weights 400, 500 and 700, under the SIL Open Font License.

- [#71](https://github.com/smartcompanion-app/audioguide-app/pull/71) [`be160c7`](https://github.com/smartcompanion-app/audioguide-app/commit/be160c7b788c898ba77ba08493da059fa879d4f3) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Precache the share icon of the menu's share item, which was missing in offline builds.

## 2026.1.0

### Minor Changes

- [#59](https://github.com/smartcompanion-app/audioguide-app/pull/59) [`7c86682`](https://github.com/smartcompanion-app/audioguide-app/commit/7c8668290de4ca70915b78b7593cffe4dd697311) Thanks [@stefanhuber](https://github.com/stefanhuber)! - The engraft template no longer repeats the sample "Animals" app as defaults. `title_short`, `title`, `description`, `lang`, `data_url`, `background_color`, `primary_color`, `logo`, `logo_dark` and `icon_source` are now optional: leaving one out of a values file leaves its target untouched, so the app keeps the value already in the repo — the same result the old defaults produced. See [`customization/leon/engraft.variables.yml`](customization/leon/engraft.variables.yml) for a values file that names them all.

  **Breaking:** `messaging_support` now defaults to `"false"`. The postMessage listener is only needed when the app is embedded in an iframe, so a values file that relies on it has to set `messaging_support: "true"` explicitly.

- [#68](https://github.com/smartcompanion-app/audioguide-app/pull/68) [`175a6b3`](https://github.com/smartcompanion-app/audioguide-app/commit/175a6b3e20d309a5fcb5836366629f733f88d4db) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Make the app's font customizable through engraft. `font_family` sets the font, `font_stylesheet` names a `.scss` file with its `@font-face` rules or an `@import` of a font service such as Google Fonts, and `font_dir` names a folder of font files that the build copies to `assets/fonts/`. With offline support, self-hosted fonts are precached and Google Fonts are cached once loaded. Left unset, the app keeps Ionic's default font.

- [#64](https://github.com/smartcompanion-app/audioguide-app/pull/64) [`e9d91c5`](https://github.com/smartcompanion-app/audioguide-app/commit/e9d91c5a796a07eb0ee332555cc538a06769e22c) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Update the SmartCompanion library to 2.0.0 and Ionic to 9. Pages now render into `ion-router-outlet` instead of `ion-nav`, as Ionic 9 no longer lets `ion-router` drive an `ion-nav`. The menu replaces the current history entry when choosing an entry, as before.

- [#58](https://github.com/smartcompanion-app/audioguide-app/pull/58) [`d39b0b5`](https://github.com/smartcompanion-app/audioguide-app/commit/d39b0b5330ff09f5421de49cafd70441976edc6a) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Generate the whole PWA icon set from a single source image.

  An app named three icon files — `favicon`, `icon_192` and `icon_512` — and had to keep them in step by hand. It now names one, and [`scripts/generate-icons.mjs`](scripts/generate-icons.mjs) derives the set at build time into a gitignored folder the build copies in as `assets/icon/`. Nothing derived is committed:

  ```yaml
  icon_source: customization/leon/assets/app-icon-512.png
  ```

  **Breaking:** `favicon`, `icon_192` and `icon_512` are gone — replace all three with `icon_source`. Its path is repo-relative, like `data_url`, rather than relative to the values file the way the old file paths were.

  This fixes a defect the template handed to every app. The manifest declared the same two PNGs twice, once as `purpose: "any"` and once as `purpose: "maskable"`, and no single image is correct for both: a maskable icon is cropped to the platform's shape within a safe zone, so one that fills its canvas loses its edges, while one padded to survive that floats when drawn whole. There is now a real `maskable-icon-512x512.png`, alongside the 64px icon and the 180px Apple touch icon the set was missing. The Apple icon is opaque, because iOS composites transparency onto black.

  `icon_background_color` fills the margin around the padded maskable and Apple icons. Left unset it is sampled from the source image's own corners, which is why neither example app had to name it: `animals` resolves to `#8dbeba` and `leon` to `#ebebeb`, each the ground its own artwork already sits on. A source whose corners disagree — a photograph, a gradient — or are transparent falls back to `background_color`, and the build logs which rule applied.

  An SVG source is preferred and is rasterized at full density for every size, but any format works. Generation adds two build-time dependencies, `sharp` and `png-to-ico`.

- [`a51aafa`](https://github.com/smartcompanion-app/audioguide-app/commit/a51aafa2e7cca9121f56ef09f19445fdc66856ad) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Let an app bundle its audioguide data instead of fetching it from another host.

  `data_url` has always been an absolute URL to data hosted elsewhere — for the sample apps, the [data-format](https://github.com/smartcompanion-app/data-format) repo's GitHub Pages site. That makes a fork depend on a second deployment it does not control. Point `data_url` at a path inside this repo now and the folder holding that `data.json` is copied into the build as its top-level `data/` folder and addressed as `data/data.json`, so the app is self-contained and a fork only has to host this repo:

  ```yaml
  data_url: customization/leon/data/data.json
  ```

  Assets in such a `data.json` are addressed by the served path rather than the repo path — `data/assets/i11.png` — and being relative to the page, they survive being served from a subpath the way GitHub Pages project sites are.

  The `leon` example now works this way, with its data committed under `customization/leon/data/`. `animals` still points at data-format, so both arrangements stay exercised.

- [#43](https://github.com/smartcompanion-app/audioguide-app/pull/43) [`303d190`](https://github.com/smartcompanion-app/audioguide-app/commit/303d19015a7a20182bf2f17f6ee4eae2d617ae52) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Release through changesets, with CalVer versions that keep the year.

  Versions are `YYYY.MINOR.MICRO` — the [CalVer scheme](https://calver.org/) PyCharm and Unity use, and valid semver, which is what lets changesets drive it without any custom scripting. The year is the only calendar claim; the trailing two components are plain sequences, so nothing can drift out of step with the date the way a month component would.

  `major` now means "new year" rather than "breaking", so breaking changes are described in the changelog prose instead of being signalled by a number. That is the more useful half of the signal anyway: a forker cannot act on an incremented integer, but can act on "the engraft variable `x` was renamed to `y`".

  Each build now carries the version in a `version` meta tag, so a running app can say which build it is:

  ```js
  document.querySelector('meta[name="version"]').content; // "2026.1.0"
  ```

  The release workflow also takes a `workflow_dispatch` ref, so a bad release can be rolled back by redeploying a known-good tag rather than only by cutting a new one.

- [#51](https://github.com/smartcompanion-app/audioguide-app/pull/51) [`c6781e4`](https://github.com/smartcompanion-app/audioguide-app/commit/c6781e429807b3e5a55055f6c503df23e38884fe) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Derive the whole palette from two base colours.

  A customization now names `primary_color` and `background_color` and gets the rest of the theme for free. `src/global/_color-helpers.scss` computes it: surfaces step off the background — darker in light mode, lighter in dark mode — the dark palette is the light background at low lightness, and the station icon's progress ring is the primary colour pushed far enough away from the background to stay legible on it.

  **Nine engraft variables lost their defaults and are now optional.** Naming one in a values file still wins; leaving it out derives it. A fork that sets all of them keeps exactly the colours it has today:

  - `background_color_dark`
  - `card_background_color`, `card_background_color_dark`
  - `menu_border_color`, `menu_border_color_dark`
  - `station_icon_progress_color`, `station_icon_progress_color_dark`
  - `light_color`, `light_color_dark`

  `primary_color_contrast` stays an explicit choice: Ionic's rule resolves the default primary to black text, so which text colour sits on a brand colour is a design decision rather than a calculation.

  The derived values are close enough to the hand-picked ones they replace to be indistinguishable — a 1–4 point RGB shift per channel across both shipped variants — except the station icon's progress ring, which now follows the primary colour instead of being an unrelated hand-picked colour (`#698e7c` → `#589c97` in the Animals app, `[#333333](https://github.com/smartcompanion-app/audioguide-app/issues/333333)` → `[#454545](https://github.com/smartcompanion-app/audioguide-app/issues/454545)` in Leon).

  Because the dark background is now computed by Sass, the `theme-color` meta tags can no longer be filled in at build time. `src/global/app.ts` keeps both of them on the active background colour instead, which also fixes `theme-color` under a palette forced with `UPDATE_DARK_MODE` — it never followed that before.

- [#51](https://github.com/smartcompanion-app/audioguide-app/pull/51) [`c6781e4`](https://github.com/smartcompanion-app/audioguide-app/commit/c6781e429807b3e5a55055f6c503df23e38884fe) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Derive shades and tints from their base colour instead of asking for them.

  Ionic expects every themeable colour to come with a shade and a tint, and until now a customization had to supply all three: pick `primary_color`, then paste `primary_color_shade` and `primary_color_tint` in by hand from the Ionic Color Creator. But a shade and a tint are not choices — they are pure functions of the base colour, so that was busywork that also let the three values drift apart with nothing to catch it.

  `src/global/_color-helpers.scss` now reproduces Ionic's own calculation in Sass: `shade()` mixes 12% black, `tint()` mixes 10% white, both rounding channels the way the generator does. The output is identical to the generator's, not merely close — every shade and tint this repo previously hardcoded, across both the default and Leon variants, comes out byte-for-byte the same.

  **Six engraft variables are removed.** Delete them from your values file; leaving them in is harmless but they no longer do anything:

  - `primary_color_shade`, `primary_color_tint`
  - `light_color_shade`, `light_color_tint`
  - `light_color_shade_dark`, `light_color_tint_dark`

  `primary_color`, `light_color` and `light_color_dark` are unchanged and now drive their own derived values. No colour in a built app changes.

### Patch Changes

- [#68](https://github.com/smartcompanion-app/audioguide-app/pull/68) [`175a6b3`](https://github.com/smartcompanion-app/audioguide-app/commit/175a6b3e20d309a5fcb5836366629f733f88d4db) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Fix the offline app starting without its styles. `index.html` linked `build/app.css`, which the service worker does not precache, so a start without a connection only had styles if the browser's HTTP cache still held the file. It now links `/build/app.css`, which the build points at the precached, content-hashed stylesheet.

- [#64](https://github.com/smartcompanion-app/audioguide-app/pull/64) [`e9d91c5`](https://github.com/smartcompanion-app/audioguide-app/commit/e9d91c5a796a07eb0ee332555cc538a06769e22c) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Fix a guide with a PIN never reaching the PIN page. The `/pin` route was guarded by `canLoadRoute()`, which only passes once a valid PIN has been entered, so it redirected to the loading page, which forwarded to `/pin` again. The PIN page now only requires a selected language.

- [#59](https://github.com/smartcompanion-app/audioguide-app/pull/59) [`7c86682`](https://github.com/smartcompanion-app/audioguide-app/commit/7c8668290de4ca70915b78b7593cffe4dd697311) Thanks [@stefanhuber](https://github.com/stefanhuber)! - Fix the menu showing a language item in a single-language app. The menu only refreshed on navigation to `/stations/default`, so reloading on any other route — which the loading page forwards to directly — kept the initial state, including a language item that should be hidden. The menu now refreshes on every route change.

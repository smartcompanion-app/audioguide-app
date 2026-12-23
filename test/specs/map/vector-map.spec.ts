import mapPage from '../../pageobjects/map.page.js';
import menu from '../../pageobjects/menu.component.js';
import playerPage from '../../pageobjects/player.page.js';
import sw from '../../pageobjects/serviceworker.component.js';

// The Leon customization, built with offline support: a vector map whose style, fonts
// and icons are assets of the data, like the map archive itself.
const MAP_FILES = [/\/map\.pmtiles$/, /\/style\.json$/, /\/fonts\/Noto Sans [A-Za-z]+\/0-255\.pbf$/, /\/sprites\/light(@2x)?\.png$/];

async function openMap() {
  await playerPage.waitForPage();
  await mapPage.markOpening();
  await menu.clickMap();
  await mapPage.waitForPage();
}

describe('Vector map of the data', () => {
  before(async () => {
    await browser.url('/');
    await openMap();
  });

  afterEach(async () => {
    await sw.goOnline();
  });

  it('opens from the menu, with every station', async () => {
    expect(await mapPage.getTitle()).toBe('Karte');
    await mapPage.waitForMarkers(10);
    expect(await mapPage.getMarkerNumbers()).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  });

  it('draws the map with the style, fonts and icons of the data, all read from the app', async () => {
    await mapPage.waitForFiles(MAP_FILES);
    const files = await mapPage.getRequestedFiles();
    expect(files.filter(file => !file.url.startsWith(`${browser.options.baseUrl}/data/assets/map-1/`))).toEqual([]);
    expect(files.filter(file => file.url.endsWith('map.pmtiles')).every(file => file.status === 206)).toBe(true);
  });

  describe('Offline', () => {
    before(async () => {
      await sw.waitForServiceWorkerActive(30000);
      await browser.waitUntil(async () => (await sw.isCached('map.pmtiles', 'assets-cache')) && (await sw.isCached('Noto%20Sans%20Regular/0-255.pbf')), {
        timeout: 60000,
        timeoutMsg: 'The map files were not cached within 60s',
      });
    });

    it('precaches the map worker', async () => {
      expect(await sw.isCached('maplibre-gl-worker.mjs', 'precache')).toBe(true);
    });

    it('draws the map offline, the archive read in ranges from the cache', async () => {
      await sw.goOffline();
      await sw.freshReload();
      await openMap();
      await mapPage.waitForMarkers(10);
      await mapPage.waitForFiles(MAP_FILES);
      const files = await mapPage.getRequestedFiles();
      expect(files.filter(file => file.url.endsWith('map.pmtiles')).every(file => file.status === 206)).toBe(true);
      expect(files.filter(file => !file.url.endsWith('map.pmtiles')).every(file => file.status === 200)).toBe(true);
    });
  });
});

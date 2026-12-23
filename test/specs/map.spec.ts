import languagePage from '../pageobjects/language.page.js';
import mapPage from '../pageobjects/map.page.js';
import menu from '../pageobjects/menu.component.js';
import playerPage from '../pageobjects/player.page.js';

const DATA_URL = 'https://smartcompanion-app.github.io/data-format/animals/data.json';

// The sample data, with or without a map. The map's archive is not served: the page then
// shows the stations on a blank map, which is all the menu and the route need. Drawing
// the map, online and offline, is covered by test/specs/map/ against the Leon build.
async function sampleData(withMap: boolean) {
  const data = await (await fetch(DATA_URL)).json();
  data.checksum = withMap ? 'with-map' : 'without-map';
  delete data.map;
  data.assets = data.assets.filter((asset: { id: string }) => asset.id !== 'map');
  data.texts = data.texts.filter((text: { key: string }) => text.key !== 'menu-map');
  if (withMap) {
    data.assets.push({ id: 'map', filename: 'map.pmtiles', externalUrl: 'https://map.invalid/map.pmtiles' });
    data.texts.push({ language: 'en', key: 'menu-map', value: 'Map' });
    data.stations.forEach((station: { latitude?: number; longitude?: number }, i: number) => {
      station.latitude = 1.2;
      station.longitude = 1.8 + i * 0.001;
    });
    data.map = { asset: 'map', bounds: { north: 1.203, south: 1.197, east: 1.804, west: 1.796 } };
  }
  return data;
}

// One mock for the whole spec, answering with whichever data a case serves: a second mock
// of the same URL, set up right after the first one was restored, did not always answer.
let servedData: object;
async function serveData(withMap: boolean) {
  servedData = await sampleData(withMap);
}

async function startInEnglish() {
  await browser.url('/');
  await browser.execute(() => localStorage.clear());
  await browser.url('about:blank');
  await browser.url('/');
  await languagePage.waitForPage();
  await languagePage.selectLanguageByText('ENGLISH');
  await playerPage.waitForPage();
  await menu.waitForMenuVisible();
}

describe('Map', () => {
  before(async () => {
    const mock = await browser.mock(DATA_URL);
    mock.respond(() => servedData, { headers: { 'content-type': 'application/json' } });
  });

  describe('data with a map', () => {
    before(async () => {
      await serveData(true);
      await startInEnglish();
    });

    it('shows the map item in the menu, after the selection', async () => {
      expect(await menu.getLabelOfItemWithIcon('map')).toBe('Map');
      expect((await menu.getLabels()).slice(0, 3)).toEqual(['Overview', 'Selection', 'Map']);
    });

    it('opens the map with the stations', async () => {
      await menu.clickMap();
      await mapPage.waitForPage();
      await mapPage.waitForMarkers(3);
      expect(await mapPage.getTitle()).toBe('Map');
      expect(await mapPage.getMarkerNumbers()).toEqual(['1', '2', '3']);
    });

    it('opens the map from its URL after a reload', async () => {
      await browser.refresh();
      await mapPage.waitForPage();
      await mapPage.waitForMarkers(3);
    });
  });

  describe('data without a map', () => {
    before(async () => {
      await serveData(false);
      await startInEnglish();
    });

    it('hides the map item in the menu', async () => {
      await browser.waitUntil(async () => (await menu.getLabels()).includes('Change language'), { timeout: 15000 });
      const labels = await menu.getLabels();
      expect(labels).not.toContain('Map');
      expect(labels.slice(0, 3)).toEqual(['Overview', 'Selection', 'Change language']);
    });
  });
});

import languagePage from '../pageobjects/language.page.js';
import playerPage from '../pageobjects/player.page.js';
import selectionPage from '../pageobjects/selection.page.js';
import menu from '../pageobjects/menu.component.js';
import shareStub from '../pageobjects/share.component.js';

const DATA_URL = 'https://smartcompanion-app.github.io/data-format/animals/data.json';

describe('Menu after a reload', () => {
  let ENGLISH_MENU: string[];

  before(async () => {
    // the map item shows only when the data has a map, which the sample data has from v1.2 on
    const data = await (await fetch(DATA_URL)).json();
    ENGLISH_MENU = ['Overview', 'Selection', ...(data.map ? ['Map'] : []), 'Change language', 'Recommend Audioguide'];

    await shareStub.installStub();
    await browser.url('/');
    await shareStub.assertInstalled();
    await languagePage.waitForPage();
    await languagePage.selectLanguageByText('ENGLISH');
    await playerPage.waitForPage();
    await menu.expectLabels(ENGLISH_MENU);
  });

  it('keeps all items when reloading on the stations page', async () => {
    await browser.refresh();
    await playerPage.waitForPage();
    await menu.expectLabels(ENGLISH_MENU);
  });

  it('keeps all items when reloading on the selection page', async () => {
    await browser.url('/#/selection');
    await browser.refresh();
    await selectionPage.waitForPage();
    await menu.expectLabels(ENGLISH_MENU);
  });

  it('keeps all items when starting at the root again', async () => {
    await browser.url('about:blank');
    await browser.url('/');
    await playerPage.waitForPage();
    await menu.expectLabels(ENGLISH_MENU);
  });
});

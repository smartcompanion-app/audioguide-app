import languagePage from '../../pageobjects/language.page.js';
import playerPage from '../../pageobjects/player.page.js';

const stallDownloads = (count: number) =>
  browser.addInitScript((stalls: number) => {
    const originalFetch = window.fetch;
    let remaining = stalls;

    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      if (!String(input).endsWith('.png') || remaining === 0) return originalFetch(input, init);
      remaining--;

      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(10));
          init?.signal?.addEventListener('abort', () => controller.error(init.signal?.reason));
        },
      });
      return Promise.resolve(new Response(body));
    };
  }, count);

describe('Stalled download', () => {
  let script: Awaited<ReturnType<typeof stallDownloads>>;

  const chooseLanguage = async () => {
    await browser.url('/');
    await browser.execute(() => localStorage.clear());
    await browser.url('/?reload');
    await languagePage.waitForPage();
    await languagePage.selectLanguageByIndex(0);
  };

  afterEach(async () => {
    await script.remove();
  });

  it('is requested again', async () => {
    script = await stallDownloads(1);
    await chooseLanguage();
    await playerPage.waitForPage();
  });

  it('ends on the error page when it keeps stalling', async () => {
    script = await stallDownloads(100);
    await chooseLanguage();
    await $('sc-page-error').waitForExist({ timeout: 55000 });
  });
});

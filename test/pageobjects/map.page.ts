class MapPage {
  get page() {
    return $('sc-page-map');
  }

  async waitForPage() {
    await this.page.waitForExist({ timeout: 15000 });
    await $('sc-page-map .maplibregl-canvas').waitForExist({ timeout: 15000 });
  }

  async getTitle(): Promise<string> {
    return (await $('sc-page-map ion-title').getText()).trim();
  }

  async getMarkerNumbers(): Promise<string[]> {
    return browser.execute(() => Array.from(document.querySelectorAll('sc-page-map .station-map-marker')).map(el => (el.textContent || '').trim()));
  }

  async waitForMarkers(count: number) {
    await browser.waitUntil(async () => (await this.getMarkerNumbers()).length === count, { timeout: 15000, timeoutMsg: `The map did not show ${count} stations` });
  }

  // Marks when the map is opened: the offline download requests the same files before,
  // each one whole.
  async markOpening() {
    await browser.execute(() => performance.mark('map-opening'));
  }

  // The map's files requested since the map was opened, with the status each was answered
  // with, whether by the network or by the service worker.
  async getRequestedFiles(): Promise<{ url: string; status: number }[]> {
    return browser.execute(() =>
      (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
        .filter(entry => entry.startTime >= (performance.getEntriesByName('map-opening').at(-1)?.startTime ?? 0))
        .filter(entry => /\.(pmtiles|pbf)$|style\.json$|sprites\//.test(decodeURIComponent(entry.name)))
        .map(entry => ({ url: decodeURIComponent(entry.name), status: entry.responseStatus })),
    );
  }

  async waitForFiles(patterns: RegExp[]) {
    await browser.waitUntil(
      async () => {
        const files = await this.getRequestedFiles();
        return patterns.every(pattern => files.some(file => pattern.test(file.url)));
      },
      { timeout: 20000, timeoutMsg: `The map did not request all of ${patterns.join(', ')}` },
    );
  }
}

export default new MapPage();

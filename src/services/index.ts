import { Env } from '@stencil/core';
import { BrowserStorage } from '@smartcompanion/data';
import { ServiceFacade } from '@smartcompanion/services';

const isServiceWorkerReady = () =>
  new Promise<void>(resolve => {
    if (!('serviceWorker' in navigator)) {
      resolve();
      return;
    }

    navigator.serviceWorker
      .getRegistration()
      .then(registration => {
        if (!registration) {
          console.warn('No service worker registration found.');
          resolve();
          return;
        }

        if (navigator.serviceWorker.controller) {
          resolve();
          return;
        }

        // Fallback timeout to avoid hanging indefinitely
        const timerId = setTimeout(() => {
          console.warn('Service worker controller timed out, proceeding anyway.');
          resolve();
        }, 10000);

        // Wait for the SW to take control (fires after activate + clients.claim())
        navigator.serviceWorker.addEventListener(
          'controllerchange',
          () => {
            clearTimeout(timerId);
            resolve();
          },
          { once: true },
        );
      })
      .catch(() => {
        console.warn('Service worker registration check failed, proceeding anyway.');
        resolve();
      });
  });

const STALL_TIMEOUTS = [10000, 15000, 15000];

const fetchComplete = async (url: string, cache: RequestCache, stallTimeout: number): Promise<Blob> => {
  const controller = new AbortController();
  const abort = () => controller.abort(new Error(`Download stalled: ${url}`));
  let timerId = setTimeout(abort, stallTimeout);

  try {
    const response = await fetch(url, { cache, signal: controller.signal });
    if (!response.ok) throw new Error(`Download failed: ${response.status} ${url}`);

    const chunks: BlobPart[] = [];
    const reader = response.body.getReader();

    for (let result = await reader.read(); !result.done; result = await reader.read()) {
      clearTimeout(timerId);
      timerId = setTimeout(abort, stallTimeout);
      chunks.push(result.value);
    }

    return new Blob(chunks);
  } catch (error) {
    throw controller.signal.aborted ? controller.signal.reason : error;
  } finally {
    clearTimeout(timerId);
  }
};

const download = async (url: string): Promise<string> => {
  for (let attempt = 0; ; attempt++) {
    try {
      const blob = await fetchComplete(url, attempt === 0 ? 'default' : 'reload', STALL_TIMEOUTS[attempt]);
      return await blob.text();
    } catch (error) {
      if (attempt === STALL_TIMEOUTS.length - 1 || !navigator.onLine) throw error;
      console.warn('Retrying download:', error);
    }
  }
};

const serviceFacade = new ServiceFacade(new BrowserStorage({ namespace: new URL(Env.DATA_URL, document.baseURI).href }));

serviceFacade.registerCollectibleAudioPlayerService(Env.TITLE);

if (Env.MESSAGING_SUPPORT === 'enabled') {
  globalThis.addEventListener('message', event => {
    if (event?.data?.type === 'UPDATE_CSS_VARIABLES' && typeof event?.data?.payload === 'object') {
      const payload = event.data.payload;

      for (const [variable, value] of Object.entries(payload)) {
        if (typeof value === 'string') {
          document.documentElement.style.setProperty(variable, value);
        }
      }
    } else if (event?.data?.type === 'UPDATE_MENU_IMAGE' && typeof event?.data?.payload === 'object') {
      const { light, dark } = event.data.payload;
      if (typeof light === 'string') {
        const lightImage = document.querySelector('#main-menu-image-light') as HTMLImageElement;
        lightImage.src = light;
      }
      if (typeof dark === 'string') {
        const darkImage = document.querySelector('#main-menu-image-dark') as HTMLImageElement;
        darkImage.src = dark;
      }
    } else if (event?.data?.type === 'UPDATE_DARK_MODE' && typeof event?.data?.payload === 'string') {
      const prefersDarkMode = event.data.payload === 'dark';
      if (prefersDarkMode) {
        document.documentElement.classList.add('ion-palette-dark');
      } else {
        document.documentElement.classList.remove('ion-palette-dark');
      }
    }
  });
}

if (Env.OFFLINE_SUPPORT === 'enabled') {
  serviceFacade.registerOfflineLoadService(
    () => download(Env.DATA_URL).then(data => JSON.parse(data)),
    (url: string) => isServiceWorkerReady().then(() => download(url)),
    (_: string) => Promise.resolve(),
    (_1: string, _2: string) => Promise.resolve(),
    () => Promise.resolve([]),
  );
} else {
  serviceFacade.registerOnlineLoadService(() =>
    fetch(Env.DATA_URL, {
      cache: 'no-store',
    }).then(response => response.json()),
  );
}

export { serviceFacade };

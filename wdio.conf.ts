import { join } from 'node:path';

const isOffline = process.env.TEST_OFFLINE === 'true';
const isFonts = process.env.TEST_FONTS === 'true';
const isMap = process.env.TEST_MAP === 'true';
const port = isOffline ? 4568 : isFonts ? 4569 : isMap ? 4570 : 4567;
// the variants built by scripts/build-variant.mjs
const variant = isFonts ? 'fonts' : isMap ? 'leon' : null;

const baseChromeArgs = process.env.CI
  ? ['--headless', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1280,800']
  : ['--auto-open-devtools-for-tabs', '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1280,800'];

// The map draws with WebGL, which a headless Chrome without a GPU offers only in software:
// Chrome no longer falls back to SwiftShader on its own.
const webglArgs = ['--enable-unsafe-swiftshader'];

const chromeArgs = isOffline || variant
  ? [...baseChromeArgs, ...webglArgs]
  : [...baseChromeArgs, ...webglArgs, '--disable-web-security'];

export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: isOffline
    ? ['./test/specs/offline/**/*.spec.ts']
    : isFonts
      ? ['./test/specs/fonts/**/*.spec.ts']
      : isMap
        ? ['./test/specs/map/**/*.spec.ts']
        : ['./test/specs/**/*.spec.ts'],
  exclude: isOffline || variant ? [] : ['./test/specs/offline/**', './test/specs/fonts/**', './test/specs/map/**'],
  tsConfigPath: './test/tsconfig.json',

  maxInstances: 1,
  capabilities: [{
    browserName: 'chrome',
    'goog:chromeOptions': {
      args: chromeArgs,
    },
  }],

  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 60000 },

  reporters: ['spec'],
  logLevel: 'error',

  services: [[
    'static-server',
    {
      folders: [{ mount: '/', path: variant ? join(__dirname, '.variants', variant, 'www') : join(__dirname, 'www') }],
      port,
    },
  ]],

  baseUrl: `http://localhost:${port}`,
  waitforTimeout: 30000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
};

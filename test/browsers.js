// The browsers the guess is tested on: the name each gives, whether it has a touch screen, whether it has an install
// prompt, its iOS version where it is one, and the set it should see. Names as reported in the makers' docs and bug reports.
const K = 'AppleWebKit/605.1.15 (KHTML, like Gecko)', C = 'AppleWebKit/537.36 (KHTML, like Gecko)', M = 'Mozilla/5.0 ';
const iphone = (rest, os = '18_7') => `${M}(iPhone; CPU iPhone OS ${os} like Mac OS X) ${K} ${rest}`;
const safari = (version) => iphone(`${version} Mobile/15E148 Safari/604.1`);
const ANDROID = `${M}(Linux; Android 10; K) ${C}`, MAC = '(Macintosh; Intel Mac OS X 10_15_7)', WIN = '(Windows NT 10.0; Win64; x64)';
export const BROWSERS = [
  { name: 'iPhone, Safari 27', ua: safari('Version/27.2'), touch: 5, ios: 27, set: 'ios27' },
  { name: 'iPhone, Safari 26', ua: safari('Version/26.6'), touch: 5, ios: 26, set: 'ios26' },
  { name: 'iPhone, Safari 18', ua: safari('Version/18.7'), touch: 5, ios: 18, set: 'share' },
  { name: 'iPhone, Chrome', ua: safari('CriOS/157.0.0.0'), touch: 5, ios: 27, set: 'share' },
  { name: 'iPhone, Edge', ua: safari('Version/27.0 EdgiOS/150.0.0.0'), touch: 5, ios: 27, set: 'share' },
  { name: 'iPhone, Firefox', ua: safari('FxiOS/152.0'), touch: 5, ios: 27, set: 'share' },
  { name: 'iPhone, DuckDuckGo', ua: safari('Version/27.2') + ' Ddg/27.2', touch: 5, ios: 27, set: 'share' },
  { name: 'iPad, Safari', ua: `${M}${MAC} ${K} Version/27.2 Safari/605.1.15`, touch: 5, ios: 27, set: 'share' },
  { name: 'iPhone, an app’s own view', ua: iphone('Mobile/23C55'), touch: 5, ios: 27, set: 'in-app' },
  { name: 'iPhone, Instagram', ua: iphone('Mobile/23C55 Instagram 455.0.0.0'), touch: 5, ios: 27, set: 'in-app' },
  { name: 'iPhone, Line', ua: iphone('Mobile/23C55 Safari Line/15.0'), touch: 5, ios: 27, set: 'in-app' },
  { name: 'iPhone, Google app', ua: safari('GSA/390.0'), touch: 5, ios: 27, set: 'in-app' },
  { name: 'Android, Chrome', ua: `${ANDROID} Chrome/157.0.0.0 Mobile Safari/537.36`, touch: 5, prompt: true, brands: ['Google Chrome', 'Chromium'], set: 'android' },
  { name: 'Android, Edge', ua: `${ANDROID} Chrome/157.0.0.0 Mobile Safari/537.36 EdgA/157.0.0.0`, touch: 5, prompt: true, set: 'any-menu' },
  { name: 'Android, Opera', ua: `${ANDROID} Chrome/157.0.0.0 Mobile Safari/537.36 OPR/95.0.0.0`, touch: 5, prompt: true, set: 'any-menu' },
  { name: 'Android, DuckDuckGo', ua: `${ANDROID} Version/4.0 Chrome/157.0.0.0 Mobile DuckDuckGo/5 Safari/537.36`, touch: 5, set: 'any-menu' },
  { name: 'Android, DuckDuckGo, its newer name', ua: `${ANDROID} Chrome/157.0.0.0 Mobile Safari/537.36 Ddg/16.4`, touch: 5, set: 'any-menu' },
  { name: 'Android, the Xiaomi browser', ua: `${ANDROID} Version/4.0 Chrome/136.0.0.0 Mobile Safari/537.36 XiaoMi/MiuiBrowser/14.30.0`, touch: 5, set: 'any-menu' },
  { name: 'Android, Brave', ua: `${ANDROID} Chrome/157.0.0.0 Mobile Safari/537.36`, touch: 5, prompt: true, brands: ['Chromium', 'Brave'], set: 'any-menu' },
  { name: 'Android tablet asking for computer sites, Chrome', ua: `${M}(X11; Linux x86_64) ${C} Chrome/157.0.0.0 Safari/537.36`, touch: 5, prompt: true, set: 'any-menu' },
  { name: 'Android asking for computer sites, Samsung Internet', ua: `${M}(X11; Linux x86_64) ${C} SamsungBrowser/29.0 Chrome/136.0.0.0 Safari/537.36`, touch: 5, prompt: true, set: 'any-menu' },
  { name: 'Android asking for computer sites, Firefox', ua: `${M}(X11; Linux x86_64; rv:152.0) Gecko/20100101 Firefox/152.0`, touch: 5, set: 'any-menu' },
  { name: 'Android, Samsung Internet', ua: `${ANDROID} SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36`, touch: 5, prompt: true, set: 'android-menu' },
  { name: 'Android, Firefox', ua: `${M}(Android 16; Mobile; rv:152.0) Gecko/152.0 Firefox/152.0`, touch: 5, set: 'android-menu' },
  { name: 'Android, an app’s own view', ua: `${M}(Linux; Android 16; Pixel 9; wv) ${C} Version/4.0 Chrome/157.0.0.0 Mobile Safari/537.36`, touch: 5, set: 'in-app' },
  { name: 'Windows, Chrome', ua: `${M}${WIN} ${C} Chrome/157.0.0.0 Safari/537.36`, touch: 0, prompt: true, set: 'chromium' },
  { name: 'Windows, Edge', ua: `${M}${WIN} ${C} Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0`, touch: 0, prompt: true, set: 'chromium' },
  { name: 'Windows with a touch screen, Chrome', ua: `${M}${WIN} ${C} Chrome/157.0.0.0 Safari/537.36`, touch: 10, prompt: true, set: 'chromium' },
  { name: 'Mac, Chrome', ua: `${M}${MAC} ${C} Chrome/157.0.0.0 Safari/537.36`, touch: 0, prompt: true, set: 'chromium' },
  { name: 'ChromeOS', ua: `${M}(X11; CrOS x86_64 14541.0.0) ${C} Chrome/157.0.0.0 Safari/537.36`, touch: 0, prompt: true, set: 'chromium' },
  { name: 'Linux, Chrome', ua: `${M}(X11; Linux x86_64) ${C} Chrome/157.0.0.0 Safari/537.36`, touch: 0, prompt: true, set: 'chromium' },
  { name: 'Mac, Safari', ua: `${M}${MAC} ${K} Version/27.2 Safari/605.1.15`, touch: 0, set: 'mac-safari' },
  { name: 'Mac, DuckDuckGo', ua: `${M}${MAC} ${K} Version/27.2 Safari/605.1.15 Ddg/27.2`, touch: 0, set: 'none' },
  { name: 'Windows, Firefox', ua: `${M}(Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0`, touch: 0, set: 'firefox-windows' },
  { name: 'Mac, Firefox', ua: `${M}(Macintosh; Intel Mac OS X 10.15; rv:152.0) Gecko/20100101 Firefox/152.0`, touch: 0, set: 'none' },
  { name: 'Linux, Firefox', ua: `${M}(X11; Linux x86_64; rv:152.0) Gecko/20100101 Firefox/152.0`, touch: 0, set: 'none' },
];
export const browser = (name) => BROWSERS.find((b) => b.name === name);

/** A page that says it is `b`: its name, its touch screen, and only the install features that browser has. */
export async function open(chromium, b, address, { width = 390, height = 844, dark = false, install = 'none' } = {}) {
  const context = await chromium.newContext({ viewport: { width, height }, deviceScaleFactor: 2, userAgent: b.ua, hasTouch: b.touch > 0, colorScheme: dark ? 'dark' : 'light' });
  await context.addInitScript(
    ({ touch, prompt, ios, brands = [], install }) => {
      const drop = (from, key) => {
        while (from && !Object.hasOwn(from, key)) from = Object.getPrototypeOf(from);
        if (from) Reflect.deleteProperty(from, key);
      };
      Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => touch });
      Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => ({ brands: brands.map((brand) => ({ brand })) }) });
      if (!prompt) drop(window, 'onbeforeinstallprompt');
      drop(window, 'HTMLInstallElement');
      drop(navigator, 'install');
      if (install === 'element') window.HTMLInstallElement = class {};
      if (install !== 'none' && install !== 'element') Navigator.prototype.install = () => (install === 'yes' ? Promise.resolve({}) : Promise.reject(new DOMException('', install)));
      if (ios) {
        const real = CSS.supports.bind(CSS);
        CSS.supports = (...a) => (a[1] === 'pretty' ? ios >= 26 : a[1] === 'revert-rule' ? ios >= 27 : real(...a));
      }
    },
    { ...b, install },
  );
  const page = await context.newPage();
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && page.problems.push(m.text()));
  page.on('request', (r) => new URL(r.url()).origin !== new URL(address).origin && page.problems.push(`asked for ${r.url()}`));
  await page.goto(address);
  return page;
}

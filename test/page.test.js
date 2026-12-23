import { AxeBuilder } from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { pageFiles } from '../page/build.js';
import { serve } from '../serve.mjs';
import { stepsHtml } from '../src/index.js';
import { BROWSERS, browser, open } from './browsers.js';

let site, tab;
before(async () => {
  site = await serve();
  tab = await chromium.launch();
});
after(async () => {
  await tab.close();
  site.server.close();
});
const visit = (name, path = '', options) => open(tab, browser(name), site.address + path, options);
const APP = '?url=https%3A%2F%2Fgroceries.example.com%2F';
const clean = async (page) => {
  assert.deepEqual(page.problems, []);
  assert.deepEqual((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'too wide');
  await page.context().close();
};

for (const b of BROWSERS)
  test(`the page shows ${b.name} one set, ${b.set}`, async () => {
    const page = await visit(b.name, APP);
    assert.deepEqual(await page.locator('[data-set]:visible').evaluateAll((all) => all.map((e) => e.dataset.set)), [b.set]);
    assert.equal(await page.locator('#phone').isVisible(), ['chromium', 'mac-safari', 'firefox-windows', 'none'].includes(b.set));
    await page.context().close();
  });

for (const dark of [false, true])
  for (const [width, name] of [[390, 'iPhone, Safari 27'], [320, 'Android, Chrome'], [1280, 'Mac, Safari']])
    test(`axe, width and policy at ${width}, ${dark ? 'dark' : 'light'}`, async () => {
      await clean(await visit(name, '', { width, dark }));
      await clean(await visit(name, APP, { width, dark }));
      const page = await visit(name, '', { width, dark });
      await page.getByLabel('The web app’s address').fill('groceries.example.com');
      await page.getByRole('button', { name: 'Make the link' }).click();
      await page.locator('#more summary').click();
      await clean(page);
    });

test('a link is made, opens the same app, and ?url= fills the field in', async () => {
  const page = await visit('Mac, Chrome', '?url=example.com');
  assert.equal(await page.getByLabel('The web app’s address').inputValue(), 'example.com');
  await page.getByLabel('The web app’s address').fill('https://groceries.example.com/list?for=home');
  await page.getByRole('button', { name: 'Make the link' }).click();
  const link = await page.getByLabel('Send this to anyone').inputValue();
  assert.equal(link, `${site.address}#url=https%3A%2F%2Fgroceries.example.com%2Flist%3Ffor%3Dhome`);
  assert.equal(await page.locator('#made-title').evaluate((e) => e === document.activeElement), true);
  await page.getByRole('link', { name: 'See what they see' }).click();
  await page.getByRole('heading', { name: 'Install groceries.example.com' }).waitFor();
  const to = page.getByRole('link', { name: 'Open groceries.example.com' });
  assert.equal(await to.getAttribute('href'), 'https://groceries.example.com/list?for=home');
  assert.equal(await page.locator('#open-address').textContent(), 'https://groceries.example.com/list?for=home');
  assert.equal(await to.getAttribute('rel'), 'noopener noreferrer');
  await clean(page);
});

for (const bad of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', '"><img src=x onerror=alert(1)>', 'http://example.com', 'https://bank.example@evil.example', `https://example.com/${'a'.repeat(3000)}`])
  test(`a bad address is text and goes nowhere: ${bad.slice(0, 60)}`, async () => {
    const page = await visit('Mac, Chrome', `?url=${encodeURIComponent(bad)}`);
    assert.equal(await page.locator('#url').inputValue(), bad);
    assert.match(await page.locator('#error').textContent(), /not a web app’s address/);
    assert.equal(await page.locator('#url').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('#app').isVisible(), false);
    assert.equal(await page.locator('img').count(), 0);
    assert.equal(await page.locator('#open').getAttribute('href'), null);
    await clean(page);
  });

test('a phone is told about its home screen, and a long or look-alike host shows whole', async () => {
  for (const [typed, host] of [['https://аpple.com', 'xn--pple-43d.com'], [`https://bank.example.${'a'.repeat(60)}.${'b'.repeat(60)}.evil.example`, `bank.example.${'a'.repeat(60)}.${'b'.repeat(60)}.evil.example`]]) {
    const page = await visit('iPhone, Safari 27', `?url=${encodeURIComponent(typed)}`);
    assert.equal(await page.locator('#title').innerText().then((t) => t.replace(/\s+/g, ' ')), `Add ${host} to your home screen`);
    assert.equal(await page.locator('#title .host').evaluate((e) => getComputedStyle(e).textOverflow !== 'ellipsis' && e.scrollWidth <= e.clientWidth), true);
    await clean(page);
  }
});

test('under the button that opens the app, the page says nobody checked it', async () => {
  for (const name of ['iPhone, Safari 27', 'Mac, Chrome']) {
    const page = await visit(name, APP);
    assert.match(await page.locator('p:has(> #open) + p').innerText(), /^Anyone can make a link like this/);
    await clean(page);
  }
});

test('on what may be a phone or a computer, the page takes no side', async () => {
  const page = await visit('Android tablet asking for computer sites, Chrome', APP);
  assert.equal(await page.locator('.add-to-home').getAttribute('data-on'), 'either');
  assert.equal(await page.title(), 'Install groceries.example.com');
  await clean(page);
});

test('with text at 200% on a phone, the pictures keep every button whole and apart', async () => {
  for (const { name } of BROWSERS.filter((b) => b.touch)) {
    const page = await visit(name, APP);
    await page.evaluate(() => (document.documentElement.style.fontSize = '34px'));
    const bad = await page.locator('.pic:visible').evaluateAll((pics) =>
      pics.flatMap((pic) => {
        const boxes = [...pic.querySelectorAll('.glyph, .address > i')].map((e) => e.getBoundingClientRect());
        const edge = pic.getBoundingClientRect();
        const out = pic.scrollWidth > pic.clientWidth || boxes.some((b) => b.right > edge.right || b.left < edge.left);
        const meet = boxes.some((a, i) => boxes.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
        return out || meet ? [`${pic.className} ${out ? 'cut' : 'overlap'}, ${pic.scrollWidth} in ${pic.clientWidth}: ${pic.textContent}`] : [];
      }),
    );
    assert.deepEqual(bad, [], name);
    await page.context().close();
  }
});

test('served somewhere else, the page asks for its files there', async () => {
  const { 'index.html': html } = await pageFiles({ at: '/add-to-home/', home: '/' });
  assert.match(html, /Made by <a href="\/">Handroll/);
  for (const file of ['icon.svg', 'page.css', 'page.js']) assert.match(html, new RegExp(`="/add-to-home/${file}"`));
  assert.doesNotMatch(html, /="(icon|page)\./);
});

test('what the server is sent: the address of a ?url= link, and nothing of a # link', async () => {
  const sent = [];
  site.server.on('request', (request) => sent.push(request.url));
  const get = async (path) => {
    sent.length = 0;
    const page = await visit('Mac, Chrome', path);
    await page.getByRole('heading', { name: 'Install groceries.example.com' }).waitFor();
    await page.context().close();
    return sent.some((url) => url.includes('groceries'));
  };
  assert.equal(await get(APP), true);
  assert.equal(await get(APP.replace('?', '#')), false);
});

test('the page stores nothing, and never leaves by itself', async () => {
  const page = await visit('iPhone, Safari 27', APP);
  await page.waitForTimeout(1500);
  assert.equal(page.url(), site.address + APP);
  assert.equal(await page.evaluate(async () => localStorage.length + sessionStorage.length + document.cookie.length + (await indexedDB.databases()).length), 0);
  await clean(page);
});

test('an app of another site: the browser’s own install element, only with a manifest on the app’s host', async () => {
  const MINE = `${APP}&manifest=${encodeURIComponent('https://groceries.example.com/manifest.webmanifest')}`;
  const page = await visit('Mac, Chrome', MINE, { install: 'element' });
  assert.equal(await page.locator('install').getAttribute('manifest'), 'https://groceries.example.com/manifest.webmanifest');
  for (const [result, text] of [['success', /^Installed/], ['aborted', /^Not installed/], ['invalid-data', /could not be installed/]]) {
    await page.evaluate((result) => document.querySelector('install').dispatchEvent(Object.assign(new Event('installresult'), { result })), result);
    assert.match(await page.locator('#install-status').textContent(), text);
  }
  // The browser refuses a button it cannot read: the page stops promising it.
  const says = page.locator('#install-offer');
  await says.filter({ hasText: /^This browser can install/ }).waitFor();
  await page.evaluate(() => (document.querySelector('install').style.fontSize = '1px'));
  await says.filter({ hasText: /^This browser will not install/ }).waitFor();
  await page.evaluate(() => (document.querySelector('install').style.fontSize = ''));
  await says.filter({ hasText: /^This browser can install/ }).waitFor();
  await clean(page);
  for (const [path, install] of [[MINE, 'none'], [APP, 'element'], [`${APP}&manifest=${encodeURIComponent('https://evil.example/m.json')}`, 'element']]) {
    const other = await visit('Mac, Chrome', path, { install });
    assert.equal(await other.locator('install').count(), 0);
    assert.equal(await other.locator('#install-here').isVisible(), false);
    await other.context().close();
  }
});

// The install button of a page that is an app itself, as Handroll's /install is. `setup` runs first in the page.
const app = async (setup, arg) => {
  const page = await tab.newPage();
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  await page.addInitScript(setup, arg);
  await page.route('https://app.example/**', async (route) => {
    if (route.request().url().endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('../src/browser.js', import.meta.url)) });
    return route.fulfill({ contentType: 'text/html', body: `<!doctype html><title>t</title>${stepsHtml({ button: 'Install Groceries' })}<script type="module" src="/browser.js"></script>` });
  });
  await page.goto('https://app.example/');
  return { page, button: page.getByRole('button', { name: 'Install Groceries' }), steps: page.locator('.by-hand'), status: page.locator('.status') };
};
const says = (status, text) => status.filter({ hasText: text }).waitFor({ timeout: 3000 });

for (const [install, text, stepsAfter] of [['yes', /^Installed/, false], ['AbortError', /^Not installed/, true], ['DataError', /could not install it/, true]])
  test(`an app’s own button when navigator.install() answers ${install}`, async () => {
    const { page, button, steps, status } = await app((install) => {
      Navigator.prototype.install = () => (install === 'yes' ? Promise.resolve({}) : Promise.reject(new DOMException('', install)));
      Navigator.prototype.getInstalledRelatedApps = async () => [];
    }, install);
    await button.waitFor();
    assert.equal(await steps.isVisible(), false);
    await button.click();
    await says(status, text);
    assert.equal(await steps.isVisible(), stepsAfter);
    assert.equal(await button.isVisible(), install === 'AbortError');
    if (install !== 'AbortError') assert.equal(await page.evaluate(() => document.activeElement.className), 'status');
    assert.deepEqual(page.problems, []);
    await page.close();
  });

for (const outcome of ['accepted', 'dismissed'])
  test(`an app’s own button with only the older prompt, ${outcome}, clicked twice`, async () => {
    const { page, button, steps, status } = await app(() => {
      delete Navigator.prototype.install;
      Navigator.prototype.getInstalledRelatedApps = async () => [];
      window.asked = 0;
    });
    await steps.waitFor();
    assert.equal(await button.isVisible(), false);
    await page.evaluate((outcome) => {
      const event = new Event('beforeinstallprompt', { cancelable: true });
      event.prompt = async () => void window.asked++;
      event.userChoice = new Promise((resolve) => setTimeout(() => resolve({ outcome }), 300));
      dispatchEvent(event);
    }, outcome);
    await button.waitFor();
    assert.equal(await steps.isVisible(), false);
    await button.dblclick();
    await says(status, outcome === 'accepted' ? /^Installing/ : /^Not installed/);
    assert.equal(await steps.isVisible(), outcome === 'dismissed');
    assert.equal(await page.evaluate(() => window.asked), 1);
    await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
    await says(status, /^Installed/);
    assert.equal(await steps.isVisible(), false);
    assert.deepEqual(page.problems, []);
    await page.close();
  });

test('an app that is installed already says so', async () => {
  const known = await app(() => (Navigator.prototype.getInstalledRelatedApps = async () => [{ platform: 'webapp' }]));
  await says(known.status, /^Already installed/);
  assert.equal(await known.button.isVisible(), false);
  await known.page.close();
  const inside = await app(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (query) => (query.includes('standalone') ? { matches: true } : real(query));
  });
  await says(inside.status, /^Already installed/);
  await inside.page.close();
});

test('going back to the bare page, and an address too long for a code', async () => {
  const page = await visit('Mac, Chrome', '');
  await page.getByLabel('The web app’s address').fill('example.com');
  await page.getByRole('button', { name: 'Make the link' }).click();
  await page.getByRole('link', { name: 'See what they see' }).click();
  await page.locator('#app').waitFor();
  await page.goBack();
  await page.locator('#none').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Add an app to your home screen');
  assert.match(await page.title(), /^Add to Home Screen/);
  await page.getByLabel('The web app’s address').fill(`example.com/${'/'.repeat(1900)}`);
  await page.getByRole('button', { name: 'Make the link' }).click();
  assert.equal(await page.locator('#made').isVisible(), true);
  assert.equal(await page.locator('#made-code').isVisible(), false);
  await clean(page);
});

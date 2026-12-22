import { AxeBuilder } from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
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
  assert.equal(await to.getAttribute('rel'), 'noopener noreferrer');
  await clean(page);
});

for (const bad of ['javascript:alert(1)', '"><img src=x onerror=alert(1)>', 'http://example.com', 'https://bank.example@evil.example'])
  test(`a bad address is text and goes nowhere: ${bad}`, async () => {
    const page = await visit('Mac, Chrome', `?url=${encodeURIComponent(bad)}`);
    page.on('dialog', () => assert.fail('a script ran'));
    assert.equal(await page.locator('#url').inputValue(), bad);
    assert.match(await page.locator('#error').textContent(), /not a web app’s address/);
    assert.equal(await page.locator('#app').isVisible(), false);
    assert.equal(await page.locator('img').count(), 0);
    assert.equal(await page.locator('#open').getAttribute('href'), null);
    await clean(page);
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
  await clean(page);
  for (const [path, install] of [[MINE, 'none'], [APP, 'element'], [`${APP}&manifest=${encodeURIComponent('https://evil.example/m.json')}`, 'element']]) {
    const other = await visit('Mac, Chrome', path, { install });
    assert.equal(await other.locator('install').count(), 0);
    assert.equal(await other.locator('#install-here').isVisible(), false);
    await other.context().close();
  }
});

// The install button of a page that is an app itself, as Handroll's /install is.
for (const [install, status, stepsAfter] of [['yes', /^Installed/, false], ['AbortError', /^Not installed/, true], ['DataError', /could not install it/, true]])
  test(`an app’s own button when the browser answers ${install}`, async () => {
    const page = await tab.newPage();
    await page.addInitScript((install) => {
      Navigator.prototype.install = () => (install === 'yes' ? Promise.resolve({}) : Promise.reject(new DOMException('', install)));
      Navigator.prototype.getInstalledRelatedApps = async () => [];
    }, install);
    await page.route('https://app.example/**', async (route) => {
      const { readFile } = await import('node:fs/promises');
      if (route.request().url().endsWith('.js')) return route.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('../src/browser.js', import.meta.url)) });
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><title>t</title>${stepsHtml({ button: 'Install Groceries' })}<script type="module" src="/browser.js"></script>` });
    });
    await page.goto('https://app.example/');
    const button = page.getByRole('button', { name: 'Install Groceries' });
    await button.waitFor();
    assert.equal(await page.locator('.by-hand').isVisible(), false);
    await button.click();
    await page.waitForFunction(() => document.querySelector('.status').textContent);
    assert.match(await page.locator('.status').textContent(), status);
    assert.equal(await page.locator('.by-hand').isVisible(), stepsAfter);
    assert.equal(await button.isVisible(), install === 'AbortError');
    if (install !== 'AbortError') assert.equal(await page.evaluate(() => document.activeElement.className), 'status');
    await page.close();
  });

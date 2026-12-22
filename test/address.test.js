import assert from 'node:assert/strict';
import { test } from 'node:test';
import { appAddress, asked, linkFor, manifestAddress } from '../page/address.js';

test('an https address is taken, and a bare one means https', () => {
  assert.equal(appAddress('https://example.com/app?a=1').href, 'https://example.com/app?a=1');
  assert.equal(appAddress('  example.com ').href, 'https://example.com/');
  assert.equal(appAddress('example.com/?next=https://x.example').host, 'example.com');
  assert.equal(appAddress('example.com:8443/x').href, 'https://example.com:8443/x');
});

for (const text of [
  '', null, 'http://example.com', 'HTTP://example.com', 'ftp://example.com', 'javascript:alert(1)', 'javascript://example.com/%0aalert(1)',
  'data:text/html,<script>alert(1)</script>', 'blob:https://example.com/x', 'file:///etc/passwd', 'mailto:a@example.com', 'https://bank.example@evil.example',
  'https://user:pass@example.com', 'https://exa mple.com', 'https://example.com/\nx', 'https:\\\\example.com', 'https://example.com/\u202Emoc', 'https://\u200Bexample.com',
  'localhost', 'https://localhost', 'https://.', 'https://example.', '/path', 'not an address', `https://example.com/${'a'.repeat(2000)}`,
]) test(`refused: ${JSON.stringify(text)?.slice(0, 60)}`, () => assert.equal(appAddress(text), null));

test('a look-alike name is shown as the letters it really is', () => assert.equal(appAddress('https://аpple.com').host, 'xn--pple-43d.com'));

test('a manifest must be on the app’s own host', () => {
  const app = appAddress('https://example.com/app');
  assert.equal(manifestAddress('https://example.com/m.json', app).href, 'https://example.com/m.json');
  for (const other of ['https://evil.example/m.json', 'https://a.example.com/m.json', 'https://example.com:8443/m.json', 'http://example.com/m.json', '']) assert.equal(manifestAddress(other, app), null);
});

test('a link carries the app after the #, and both forms are read', () => {
  const app = appAddress('https://example.com/?a=1&b=2#c');
  const link = new URL(linkFor('https://install.example/?url=old#x', app, manifestAddress('https://example.com/m', app)));
  assert.equal(link.search, '');
  assert.deepEqual(asked(link), { url: app.href, manifest: 'https://example.com/m' });
  assert.deepEqual(asked(new URL('https://install.example/?url=https%3A%2F%2Fexample.com')), { url: 'https://example.com', manifest: '' });
  assert.deepEqual(asked(new URL('https://install.example/')), { url: '', manifest: '' });
});

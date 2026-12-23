import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guess } from '../src/browser.js';
import { SETS } from '../src/index.js';
import { BROWSERS } from './browsers.js';

const supports = (ios) => (_, value) => (value === 'pretty' ? ios >= 26 : value === 'revert-rule' ? ios >= 27 : false);

for (const b of BROWSERS) test(`${b.name} sees ${b.set}`, () => assert.equal(guess({ ua: b.ua, touch: b.touch, prompt: !!b.prompt, supports: supports(b.ios) }), b.set));

test('a step the maker does not have is named, and has another way', () => {
  for (const set of SETS.filter((s) => s.html.includes('Tap <strong>View More'))) assert.match(set.html, /No <strong>View More<\/strong>\? Scroll down/, set.id);
  for (const id of ['ios26', 'ios27']) assert.match(SETS.find((s) => s.id === id).unconfirmed, /^View More/);
});

test('every set is guessed for some browser, and says where it is from and when it was checked', () => {
  assert.deepEqual(new Set(BROWSERS.map((b) => b.set)), new Set(SETS.map((s) => s.id)));
  for (const set of SETS) {
    assert.match(set.checked, /^\d{4}-\d\d-\d\d$/);
    assert.ok(set.sources.length && set.sources.every((s) => s.startsWith('https://')), set.id);
    assert.ok(['maker', 'reported'].includes(set.confirmedBy));
  }
});

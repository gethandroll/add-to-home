import { encode } from 'uqr';
import '../src/browser.js';
import { appAddress, asked, linkFor, manifestAddress } from './address.js';

const $ = (id) => document.getElementById(id);
const steps = document.querySelector('.add-to-home');
const TITLE = document.title;
const phone = steps.dataset.on === 'phone';
if (phone) {
  $('verb').textContent = 'Add';
  $('where').textContent = 'to your home screen';
}
// Everything from the address goes in as text or as a parsed https URL, never as HTML.
const BAD_URL = 'That is not a web app’s address. It should look like https://example.com.';
const BAD_MANIFEST = 'The manifest’s address must be on the same host as the app.';

// A code of a longer link is too fine for a phone's camera to read.
const CODE_LIMIT = 800;

function drawCode(svg, text) {
  svg.toggleAttribute('hidden', text.length > CODE_LIMIT);
  if (text.length > CODE_LIMIT) return;
  const { data, size } = encode(text, { border: 2 });
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  const path = data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ''))).join('');
  svg.querySelector('path').setAttribute('d', path);
}

/** Chrome and Edge 158 and later, on a computer, can install an app of another site from here, given its manifest. */
function offerInstall(manifest) {
  $('install-here').hidden = true;
  $('install-status').textContent = '';
  if (!manifest || !('HTMLInstallElement' in window)) return;
  const button = document.createElement('install');
  button.setAttribute('manifest', manifest.href);
  button.addEventListener('installresult', ({ result }) => {
    $('install-status').textContent = {
      success: 'Installed. Open it like your other apps.',
      aborted: 'Not installed. You can still install it by hand, below.',
    }[result] ?? 'It could not be installed from here. Install it by hand, below.';
  });
  // The browser refuses its button for a time while it is new or out of sight. For any other reason, it stays refused.
  const offer = () => {
    const refused = !button.isValid && !/^$|^intersection|^recently/.test(button.invalidReason);
    $('install-offer').textContent = refused ? 'This browser will not install it from here. Install it by hand, below.' : 'This browser can install it from here. Check the address first: anyone can make a link like this.';
  };
  button.addEventListener('validationstatuschange', offer);
  offer();
  $('install-button').replaceChildren(button);
  $('install-here').hidden = false;
}

const mark = (field, bad) => (bad ? field.setAttribute('aria-invalid', 'true') : field.removeAttribute('aria-invalid'));

function read() {
  const { url, manifest } = asked(location);
  const app = appAddress(url);
  const wrong = url && !app;
  $('url').value = url;
  $('manifest').value = app && manifestAddress(manifest, app) ? manifest : '';
  $('error').textContent = wrong ? BAD_URL : '';
  mark($('url'), wrong);
  $('made').hidden = true;
  $('app').hidden = steps.hidden = !app;
  $('none').hidden = !!app;
  if (!app) {
    document.title = TITLE;
    return;
  }
  document.title = phone ? `Add ${app.host} to your home screen` : `Install ${app.host}`;
  for (const at of document.querySelectorAll('.host')) at.textContent = app.host;
  $('open').href = app.href;
  $('open-address').textContent = app.href;
  offerInstall(manifestAddress(manifest, app));
  const link = linkFor(location.href, app, manifestAddress(manifest, app));
  $('phone').hidden = steps.dataset.on !== 'computer' || link.length > CODE_LIMIT;
  drawCode($('phone-code'), link);
}

// Inside another app the steps say to leave it first, with this page: opening the app there is no use.
const pick = steps.querySelector('select');
const how = () => ($('how').hidden = pick.value === 'in-app');
pick.addEventListener('change', how);
how();

$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const app = appAddress($('url').value);
  const typed = $('manifest').value.trim();
  const manifest = app && typed ? manifestAddress(typed, app) : null;
  const bad = !app ? $('url') : typed && !manifest ? $('manifest') : null;
  for (const field of [$('url'), $('manifest')]) mark(field, field === bad);
  $('error').textContent = !bad ? '' : bad === $('url') ? BAD_URL : BAD_MANIFEST;
  $('made').hidden = !!bad;
  if (bad) {
    if (bad === $('manifest')) $('more').open = true;
    bad.focus();
    return;
  }
  const link = linkFor(location.href, app, manifest);
  $('made-host').textContent = app.host;
  $('link').value = link;
  $('see').href = link;
  $('copied').textContent = '';
  drawCode($('made-code'), link);
  $('made-title').focus();
});

$('copy').addEventListener('click', async () => {
  $('link').select();
  try {
    await navigator.clipboard.writeText($('link').value);
    $('copied').textContent = 'Copied.';
  } catch {
    $('copied').textContent = 'Copy the selected link.';
  }
});

addEventListener('hashchange', () => {
  read();
  scrollTo(0, 0);
  document.querySelector('main section:not([hidden]) h1').focus({ preventScroll: true });
});
read();

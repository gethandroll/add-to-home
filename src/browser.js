// Runs in the page: guesses the browser, shows its steps, and offers the browser's own install where there is one.
// It stores nothing and sends nothing. Self-contained, so a page may load it as a file or inline it as a module.

// Browsers on an iPhone that are not Safari but say "Safari/" too.
const OTHER_IOS = /CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo|Ddg|Brave|YaBrowser/;
// Apps that open links in a view of their own and name themselves. From inapp-spy, by way of pwa-install.
const APPS = /\bFB[\w_]+\/|Instagram|\bLine\/|MicroMessenger\/|Barcelona|musical_ly|Bytedance|Snapchat|LinkedInApp|\bGSA\/|\b(WAiOS|WA4A)\/|\bReddit\/|Twitter/i;

/**
 * The id of the set for this browser. Only its name tells most of this; whether it can install by itself is asked of it.
 * Safari has said "iPhone OS 18" since iOS 26 whatever it runs, so the system is told by a CSS feature that came with it:
 * `text-wrap: pretty` with 26, `revert-rule` with 27. The test is pwa-install's. An iPad says it is a Mac, with a touch screen.
 */
export function guess({ ua, touch, prompt, supports }) {
  const iphone = /iPhone|iPod/.test(ua);
  if (iphone || /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) {
    if (!/Safari\//.test(ua) || APPS.test(ua)) return 'in-app';
    if (!iphone || OTHER_IOS.test(ua)) return 'share';
    return supports('background', 'revert-rule') ? 'ios27' : supports('text-wrap', 'pretty') ? 'ios26' : 'share';
  }
  if (/Android/.test(ua)) return /; wv\)/.test(ua) || APPS.test(ua) ? 'in-app' : /SamsungBrowser|Firefox/.test(ua) ? 'android-menu' : 'android';
  if (prompt) return 'chromium';
  if (/Firefox/.test(ua)) return /Windows/.test(ua) ? 'firefox-windows' : 'none';
  return /Macintosh/.test(ua) && /Safari\//.test(ua) ? 'mac-safari' : 'none';
}

const NO = 'Not installed. You can still install it by hand:';
const COMPUTER = ['chromium', 'mac-safari', 'firefox-windows', 'none'];

function start(root) {
  const byHand = root.querySelector('.by-hand');
  const pick = root.querySelector('select');
  const here = guess({
    ua: navigator.userAgent,
    touch: navigator.maxTouchPoints,
    prompt: 'onbeforeinstallprompt' in window,
    supports: (property, value) => CSS.supports(property, value),
  });
  // For the page's own stylesheet and script: a page may show a code to scan with a phone, say, only on a computer.
  root.dataset.on = COMPUTER.includes(here) ? 'computer' : 'phone';
  const show = () => {
    for (const set of byHand.querySelectorAll('[data-set]')) set.hidden = set.dataset.set !== pick.value;
  };
  pick.value = here;
  pick.parentElement.hidden = false;
  pick.addEventListener('change', show);
  show();
  // Opens Safari from inside another app on an iPhone. The idea and the scheme are pwa-install's.
  if (here === 'in-app' && !/Android/.test(navigator.userAgent) && location.protocol === 'https:') {
    const link = root.querySelector('.to-safari');
    link.href = location.href.replace(/^https:/, 'x-safari-https:');
    link.hidden = false;
  }
  const button = root.querySelector('.install');
  if (button) offer(button, root.querySelector('.status'), byHand);
}

/**
 * The install button of the page's own app: `navigator.install()` where the browser has it, else the prompt the browser
 * hands over, else none, and the steps by hand. The steps also come back when the person says no or the browser fails.
 */
function offer(button, status, byHand) {
  let direct = typeof navigator.install === 'function';
  let prompt;
  let installed = matchMedia('(display-mode: standalone)').matches;
  let refused = false;
  let asking = false;
  const paint = () => {
    const can = !installed && (direct || !!prompt);
    // A button that goes away while it has the focus hands it to the message that replaces it.
    if (!can && document.activeElement === button) status.focus();
    button.hidden = !can;
    byHand.hidden = installed || (can && !refused);
  };
  const done = (text) => {
    installed = true;
    status.textContent = text;
    paint();
  };
  const no = (text) => {
    refused = true;
    status.textContent = text;
    paint();
  };
  if (installed) done('Already installed: this is the app.');
  else paint();
  // An app whose manifest names itself as its own related app can be asked whether it is installed already.
  navigator.getInstalledRelatedApps?.().then((apps) => apps.length && done('Already installed. Open it like your other apps.')).catch(() => {});
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    prompt = event;
    paint();
  });
  addEventListener('appinstalled', () => done('Installed. Open it like your other apps.'));
  const ask = async () => {
    if (direct) {
      await navigator.install();
      return done('Installed. Open it like your other apps.');
    }
    const used = prompt;
    prompt = undefined; // It works once.
    await used.prompt();
    if ((await used.userChoice).outcome !== 'accepted') return no(NO);
    // The browser says when it is done, and that may have come first.
    if (!installed) done('Installing. It will be with your other apps.');
  };
  button.addEventListener('click', async () => {
    if (asking) return;
    asking = true;
    try {
      await ask();
    } catch (error) {
      // AbortError is the person's no. Anything else is the browser's: this way will not do better the next time.
      if (error.name !== 'AbortError') direct = false;
      no(error.name === 'AbortError' ? NO : 'The browser could not install it. Install it by hand:');
    } finally {
      asking = false;
    }
  });
}

if (globalThis.document) for (const root of document.querySelectorAll('.install-steps')) start(root);

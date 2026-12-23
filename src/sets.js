// The steps: every word and picture a person sees. The pictures are drawn, not photographed, so they follow the light and
// dark schemes and the page's own accent. Each copies what the browser shows, with the one thing to tap marked `hit`.
const SHARE_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M6 11H5v9h14v-9h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ADD_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
// The round buttons of the iOS share sheet, above its list.
const COPY_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7V5a2 2 0 0 1 2-2h5l4 4v9a2 2 0 0 1-2 2h-2M6 7h5l4 4v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
const BOOKMARK_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v18l-5-4-5 4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
const READ_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.5" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 13h4M1.5 12H3M21 12h1.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const MORE_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// Safari's page menu on iOS 27: three lines, the last one short.
const PAGE_MENU_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const RELOAD_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 9A7 7 0 1 0 19 13M19 4v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const TABS_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h12v12H8zM16 8V4H4v12h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
const SCREEN_ICON = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5H3v12h18v-4M8 21h8M18 3v8M14.5 7.5 18 11l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const bar = (...parts) => `<div class="pic address-bar" aria-hidden="true">${parts.join('')}</div>`;
const address = (before = '', after = '') => `<span class="address">${before}<i>example.com</i>${after}</span>`;
const hit = (what) => `<b class="hit">${what}</b>`;
const side = (what) => `<span>${what}</span>`;
const menu = (rows, on, after = []) =>
  `<div class="pic menu" aria-hidden="true">${rows.map(side).join('')}<span class="hit">${on}</span>${after.map(side).join('')}</div>`;

// An iPhone set to Safari's Bottom or Top tab layout has Share on the screen, and no page can tell.
const SHARE_SHOWN = `<p class="hint muted">Is ${SHARE_ICON} <strong>Share</strong> already on the screen? Tap it and skip step 2. Has the bar shrunk? Tap the address first.</p>`;
const SHARE_IN_MENU = `<li><p>Tap <strong>Share</strong>, near the top of the menu.</p>${menu([], `${SHARE_ICON}Share`)}</li>`;
// The share sheet, the same from every browser and every iOS since 26.
const sheet = (older) => `<li><p>Tap <strong>View More</strong>, the last of the round buttons.</p>
<div class="pic round" aria-hidden="true"><span><i>${COPY_ICON}</i>Copy</span><span><i>${BOOKMARK_ICON}</i>Add to Bookmarks</span><span><i>${READ_ICON}</i>Add to Reading List</span><span class="hit"><i>${MORE_ICON}</i>View More</span></div>
<p class="hint muted">No <strong>View More</strong>? Scroll down the list instead.</p></li>
<li><p>Tap <strong>Add to Home Screen</strong>.</p>${menu(['Add to Favorites', 'Find on Page'], `${ADD_ICON}Add to Home Screen`)}
<p class="hint muted">Not in the list? Scroll to its end, tap <strong>Edit Actions</strong> and add it. Still missing? This page is inside another app: open it in Safari.</p></li>
<li><p>Leave <strong>Open as Web App</strong> on, and tap <strong>Add</strong>.</p>
<div class="pic menu" aria-hidden="true"><span class="end">${hit('Add')}</span><span>Open as Web App<b class="switch"></b></span></div>
${older ? `<p class="hint muted">An older iOS has no such switch: tap <strong>Add</strong>.</p>` : ''}</li>`;

/*
 * Each kind of browser whose taps differ, under the id `guess` in browser.js gives it. `checked` is the day someone last
 * compared the words with `sources`. `confirmedBy` is 'maker' when the browser's own maker says so on a page we read, and
 * 'reported' when we have only other people's word for it. `unconfirmed` names what the sources do not say, or how we read them.
 * `followed` says where and when someone did every tap; a set without it has only been read.
 */

/** @type {import("./index.js").StepSet[]} */
export const SETS = [
  {
    id: 'ios27',
    name: 'iPhone with iOS 27, Safari',
    checked: '2026-12-22',
    confirmedBy: 'maker',
    followed: 'Safari in Apple’s iOS 27.3 simulator, 2026-12-22, light and dark, in the Compact layout. In Bottom and Top, only that Share is on the screen.',
    sources: ['https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27'],
    html: `<ol class="steps">
<li><p>Tap <strong>the three lines</strong> at the left of the address.</p>${bar(side('‹'), address(hit(PAGE_MENU_ICON), RELOAD_ICON), side(TABS_ICON))}${SHARE_SHOWN}</li>
${SHARE_IN_MENU}${sheet(false)}</ol>`,
  },
  {
    id: 'ios26',
    name: 'iPhone with iOS 26, Safari',
    checked: '2026-12-22',
    confirmedBy: 'maker',
    unconfirmed: 'View More. Apple’s guide for iPhone says to scroll down the list; its guide for iPad has View More.',
    sources: ['https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/26/ios/26'],
    html: `<ol class="steps">
<li><p>Tap <strong>⋯</strong> at the right of the address.</p>${bar(side('‹'), address('', RELOAD_ICON), `<span class="hit">⋯</span>`)}${SHARE_SHOWN}</li>
${SHARE_IN_MENU}${sheet(false)}</ol>`,
  },
  {
    id: 'share',
    name: 'iPad, older iPhone, or Chrome on iPhone',
    checked: '2026-12-22',
    confirmedBy: 'maker',
    sources: ['https://support.apple.com/guide/ipad/open-as-web-app-ipad8f1f7a29/27/ipados/27', 'https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DiOS'],
    html: `<ol class="steps">
<li><p>Tap <strong>Share</strong>, beside the address or at the bottom of the screen.</p>${bar(address('', RELOAD_ICON), `<span class="hit">${SHARE_ICON}</span>`)}
<p class="hint muted">Not there? Open the menu beside the address, and tap <strong>Share</strong> in it.</p></li>
${sheet(true)}</ol>`,
  },
  {
    id: 'android',
    name: 'Android, Chrome',
    checked: '2026-12-22',
    confirmedBy: 'maker',
    sources: ['https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid'],
    html: `<ol class="steps">
<li><p>Tap <strong>⋮</strong> at the top right of the screen.</p>${bar(address(), `<span class="hit">⋮</span>`)}</li>
<li><p>Tap <strong>Install and create shortcut</strong>.</p>${menu(['Share…', 'Find in page'], 'Install and create shortcut', ['Translate…'])}
<p class="hint muted">An older Chrome calls it <strong>Install app</strong>. Neither is there? Open this page in Chrome. Inside another app, choose <strong>Open in browser</strong> from that app’s menu.</p></li>
<li><p>Tap <strong>Install</strong>.</p>${menu([], 'Install', ['Create shortcut'])}</li></ol>`,
  },
  {
    id: 'android-menu',
    name: 'Android, Samsung Internet or Firefox',
    checked: '2026-12-22',
    confirmedBy: 'reported',
    sources: ['https://www.tomsguide.com/phones/you-can-add-a-website-shortcut-to-your-android-home-screen-heres-how', 'https://support.mozilla.org/en-US/kb/use-web-apps-firefox-android'],
    html: `<ol class="steps">
<li><p>Open the browser’s menu, <strong>⋮</strong> or <strong>☰</strong>.</p>${bar(address(), `<span class="hit">☰</span>`)}</li>
<li><p>Tap <strong>Install</strong>. In Samsung Internet, tap <strong>Add page to</strong>, then <strong>Home screen</strong>.</p>${menu([], 'Install')}</li>
<li><p>Tap <strong>Add</strong> or <strong>Install</strong>.</p></li></ol>`,
  },
  {
    id: 'any-menu',
    name: 'Android or Linux, any browser',
    checked: '2026-12-22',
    confirmedBy: 'reported',
    unconfirmed: 'Which words DuckDuckGo, Opera and the Xiaomi browser use today: nothing current says. The words are those of Chrome, Edge, Brave and Samsung Internet.',
    sources: [
      'https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid',
      'https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DDesktop',
      'https://www.tomsguide.com/phones/you-can-add-a-website-shortcut-to-your-android-home-screen-heres-how',
      'https://mspoweruser.com/how-to-install-progressive-web-apps-in-microsoft-edge-for-android',
    ],
    html: `<p>Each browser has this in another place. The surest way: <strong>Open this page in Chrome</strong>, if you are not in it.</p>
<ol class="steps">
<li><p>Open the browser’s menu: <strong>⋮</strong>, <strong>☰</strong> or <strong>…</strong>, at the top or bottom of the screen.</p></li>
<li><p>Choose the one of these you find.</p>
<ul><li><strong>Install and create shortcut</strong>, or <strong>Install app</strong></li><li><strong>Add to Home screen</strong>, or <strong>Add to phone</strong></li><li><strong>Add page to</strong>, then <strong>Home screen</strong></li><li><strong>Cast, save, and share</strong>, then <strong>Install page as app</strong></li></ul>
<p class="hint muted">None of them? This browser may not be able to install apps. Use Chrome.</p></li>
<li><p>Choose <strong>Install</strong> or <strong>Add</strong>.</p></li></ol>`,
  },
  {
    id: 'chromium',
    name: 'Computer, Chrome or Edge',
    checked: '2026-12-22',
    confirmedBy: 'maker',
    sources: ['https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DDesktop', 'https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge'],
    html: `<ol class="steps">
<li><p>Click the <strong>install</strong> icon at the right end of the address bar.</p>${bar(address('', hit(SCREEN_ICON)), side('⋮'))}
<p class="hint muted">Not there? In Chrome, open <strong>⋮</strong>, then <strong>Cast, save, and share</strong>, then <strong>Install page as app</strong>. In Edge, open <strong>…</strong>, then <strong>More tools</strong>, <strong>Apps</strong>, <strong>Install this site as an app</strong>. Neither is there? Open this page in Chrome or Edge.</p></li>
<li><p>Click <strong>Install</strong>.</p></li></ol>`,
  },
  {
    id: 'mac-safari',
    name: 'Mac, Safari',
    checked: '2026-12-22',
    confirmedBy: 'maker',
    sources: ['https://support.apple.com/guide/safari/add-to-dock-ibrw9e991864/mac'],
    html: `<ol class="steps">
<li><p>Click <strong>Share</strong> in the toolbar.</p>${bar(address('', RELOAD_ICON), `<span class="hit">${SHARE_ICON}</span>`, side('+'), side(TABS_ICON))}</li>
<li><p>Click <strong>Add to Dock</strong>.</p>${menu([], 'Add to Dock')}
<p class="hint muted">Not there? It needs macOS Sonoma or later. Use Chrome instead.</p></li>
<li><p>Click <strong>Add</strong>.</p></li></ol>`,
  },
  {
    id: 'firefox-windows',
    name: 'Windows, Firefox',
    checked: '2026-12-22',
    confirmedBy: 'reported',
    unconfirmed: 'The words “Add to taskbar”. Mozilla’s help page refuses automated reading, so they come from search extracts of it. Its release notes for 143 and 150 and its developer documentation were read whole: they give the versions, the button in the address bar and the question about pinning.',
    sources: [
      'https://support.mozilla.org/en-US/kb/web-apps-firefox-windows',
      'https://source.firefox.dev/docs/browser/components/taskbartabs/docs/index.html',
      'https://www.firefox.com/en-US/firefox/143.0/releasenotes/',
      'https://www.firefox.com/en-US/firefox/150.0/releasenotes/',
    ],
    html: `<ol class="steps">
<li><p>Click the <strong>web app</strong> button at the right end of the address bar.</p>${bar(address('', hit(SCREEN_ICON)), side('☰'))}
<p class="hint muted">Not there? It needs Firefox 143, or 150 from the Microsoft Store. Update Firefox, or open this page in Chrome or Edge.</p></li>
<li><p>Click <strong>Add to taskbar</strong>.</p>${menu([], 'Add to taskbar')}
<p class="hint muted">Agree if you are asked to pin it.</p></li></ol>`,
  },
  {
    id: 'none',
    name: 'Another browser on a computer',
    checked: '2026-12-22',
    confirmedBy: 'reported',
    sources: ['https://support.mozilla.org/en-US/kb/web-apps-firefox-windows'],
    html: `<p>This browser cannot install apps. Open this page in <strong>Chrome</strong> or <strong>Edge</strong>, or on a Mac in <strong>Safari</strong>.</p>`,
  },
  {
    id: 'in-app',
    name: 'Inside another app',
    checked: '2026-12-22',
    confirmedBy: 'reported',
    sources: ['https://addtohome.com/blog/add-website-to-iphone-home-screen'],
    html: `<p>This page opened inside another app, which cannot install it. Open that app’s menu, <strong>⋯</strong> or <strong>⋮</strong>, and choose <strong>Open in browser</strong>.</p>
<p><a class="to-safari" hidden>Open this page in Safari</a></p>`,
  },
];


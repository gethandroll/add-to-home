# add-to-home

Where **Add to Home Screen** is in the browser in use, and how to put a web app in a computer's Dock or taskbar, step by step. Two things share one set of steps:

- **A package** for a web app's own install page, used from a tag of this repository, not from npm. No dependencies at run time.
- **A page** where anyone pastes a web app's address and gets a link and a QR code. Whoever opens it sees the steps for their device.

## The page

It works at any address. To host your own, `pnpm build` writes the files to `dist/`. The page relies on the headers in `dist/_headers`. Cloudflare and Netlify read that file; on any other host, set the same headers yourself. To try it here, run `pnpm install && pnpm start` and open the address it prints.

To build it into a site of yours, `pageFiles({ at: '/add-to-home/' })` from `add-to-home/page/build.js` gives the files, with `at` the path you serve them under, and `HEADERS` from `add-to-home/page/headers.js` gives the headers. That needs `esbuild` and `uqr` installed.

- `?url=https://example.com` on the page's address opens it for that app. The address then reaches the server the page is on, as part of asking for the page, and may be in its logs.
- `#url=https://example.com` does the same, and browsers do not send that part to the server. The links the page makes use it.
- `manifest=` adds the address of the app's manifest, on the same host. Chrome and Edge on a computer can then install the app from the page.
- Only https addresses are taken. The page shows the app's whole host, never opens it by itself, and stores nothing. Its script sends the address nowhere, and `dist/_headers` lets it load files from its own host only.
- One thing leaves the page: where the browser draws its own install button, pressing it makes the browser fetch the app's manifest from the app's host. That is why the policy has `manifest-src https:`.

## The package

Add it to your `package.json`, pinned to a tag:

```json
"dependencies": { "add-to-home": "github:gethandroll/add-to-home#v0.2.2" }
```

```js
import { stepsHtml } from 'add-to-home';

stepsHtml({ button: 'Install Groceries', wrong: 'mailto:help@example.com?subject=' });
```

Put the HTML in a page that also loads `add-to-home/steps.css` and `add-to-home/browser.js` (a module). The styles take `--fg`, `--bg`, `--surface`, `--line`, `--muted`, `--accent` and `--on-accent` from the page.

- `button`: the words of the install button. Leave it out on a page that is not the app itself.
- `wrong`: where "These steps are wrong" goes, as the start of a link: a `mailto:` ending in `?subject=`, or an issue form ending in `?title=`. The set's name and date are added to its end, encoded. Leave it out for no link.

The script sets `data-on` on `.add-to-home`: `computer`, `phone`, or `either` where the browser does not say which it is on.

### The install button

It tries, in order:

1. `navigator.install()`
2. the prompt from `beforeinstallprompt`
3. the steps by hand

The page needs a linked manifest with an `id`, and a content security policy that lets the browser fetch it (`manifest-src`).

## Which browser can install by itself

Read on 22 December 2026 from [Chrome's status page](https://chromestatus.com/feature/5183481574850560), [Chrome's guide](https://developer.chrome.com/docs/modern-web-guidance/guides/pwa/install-web-app), [Edge 158's notes](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/release-notes/158), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/install) and the [draft specification](https://wicg.github.io/install-element/).

| | Where | The app on this page | An app of another site |
|---|---|---|---|
| `navigator.install()` | Chrome and Edge 158 and later, on a computer. On by default | yes | yes, after a second question about this site |
| `<install>` | the same | yes | yes |
| `beforeinstallprompt` | Chromium browsers, also on Android | yes | no |
| none | Safari, Firefox | by hand | by hand, on the app's own page |

For another site's app the manifest must open without signing in and without a redirect, have a JSON content type, share its origin with `start_url`, and have an `id` (or the caller gives `manifestid`). The page does not ask for a `manifestid`, so an app without an `id` falls back to the steps.

## Keeping the steps right

Every set in `src/sets.js` has its `sources`, the day it was last `checked` against them, and `confirmedBy`: `maker` when the browser's own maker says so, `reported` when only others do. `unconfirmed` names a step the sources do not have, or a source we could not read whole. A browser gets exact steps only when its name leaves no doubt. Any other gets the general set, `any-menu` on Android and Linux, because wrong steps are worse than general ones. When you change a set, read its sources again and change the day.

`followed` says where someone did every tap. So far that is one set: iPhone with iOS 27, in Apple's simulator, where every step, label and icon matched. The other sets were only compared with written guides, and their pictures are drawn from those. No set has yet been followed on a real phone.

`pnpm test` runs the guess on 36 browser names, the address rules, the page in Chromium with its real headers, and axe. It needs Chromium once: `pnpm exec playwright install chromium`.

## Credit

Three things come from [pwa-install](https://github.com/khmyznikov/pwa-install) by Gleb Khmyznikov (MIT): the CSS features that tell iOS 26 and 27 apart, the link that opens Safari from inside another app, and calling `navigator.install()` first. The names of apps with a browser of their own come from [inapp-spy](https://github.com/shalanah/inapp-spy) (MIT), which it uses. No code is copied from either except those names. See [NOTICE](NOTICE).

The names of browsers, systems and stores belong to their owners, who have no part in this project.

MIT licence.

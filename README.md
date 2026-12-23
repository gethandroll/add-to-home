# install-steps

How to install a web app, step by step, for the browser in use. Two things share one set of steps:

- **A package** for a web app's own install page, used from a tag of this repository, not from npm. No dependencies at run time.
- **A page** where anyone pastes a web app's address and gets a link and a QR code. Whoever opens it sees the steps for their device.

## The page

The page has no public address yet: host it yourself. `pnpm build` writes the files to `dist/`. The page relies on the headers in `dist/_headers`. Cloudflare and Netlify read that file; on any other host, set the same headers yourself. To try it here, run `pnpm install && pnpm start` and open the address it prints.

- `?url=https://example.com` opens it for that app. The address then reaches the server the page is on, as part of asking for the page, and may be in its logs.
- `#url=https://example.com` does the same, and browsers do not send that part to the server. The links the page makes use it.
- `manifest=` adds the address of the app's manifest, on the same host. Chrome and Edge on a computer can then install the app from the page.
- Only https addresses are taken. The page shows the app's whole host, never opens it by itself, and stores nothing. Its script sends the address nowhere, and `dist/_headers` lets it load files from its own host only.
- One thing leaves the page: where the browser draws its own install button, pressing it makes the browser fetch the app's manifest from the app's host. That is why the policy has `manifest-src https:`.

## The package

Add it to your `package.json`, pinned to a tag:

```json
"dependencies": { "install-steps": "github:gethandroll/install-steps#v0.1.4" }
```

```js
import { stepsHtml } from 'install-steps';

stepsHtml({ button: 'Install Groceries', wrong: 'mailto:help@example.com?subject=' });
```

Put the HTML in a page that also loads `install-steps/steps.css` and `install-steps/browser.js` (a module). The styles take `--fg`, `--bg`, `--surface`, `--line`, `--muted`, `--accent` and `--on-accent` from the page. 
- `button`: the words of the install button. Leave it out on a page that is not the app itself.
- `wrong`: where "These steps are wrong" goes, as the start of a link: a `mailto:` ending in `?subject=`, or an issue form ending in `?title=`. The set's name and date are added to its end, encoded. Leave it out for no link.

The script sets `data-on="computer"` or `data-on="phone"` on `.install-steps`.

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

Every set in `src/sets.js` has its `sources`, the day it was last `checked` against them, and `confirmedBy`: `maker` when the browser's own maker says so, `reported` when only others do. `unconfirmed` names a step the sources do not have, or a source we could not read whole. When you change a set, read its sources again and change the day.

The sets were compared with written guides. No one has yet followed any of them on a real phone or computer, and the pictures are drawn from the guides.

`pnpm test` runs the guess on 26 browser names, the address rules, the page in Chromium with its real headers, and axe. It needs Chromium once: `pnpm exec playwright install chromium`.

## Credit

Three things come from [pwa-install](https://github.com/khmyznikov/pwa-install) by Gleb Khmyznikov (MIT): the CSS features that tell iOS 26 and 27 apart, the link that opens Safari from inside another app, and calling `navigator.install()` first. The names of apps with a browser of their own come from [inapp-spy](https://github.com/shalanah/inapp-spy) (MIT), which it uses. No code is copied from either except those names. See [NOTICE](NOTICE).

The names of browsers, systems and stores belong to their owners, who have no part in this project.

MIT licence.

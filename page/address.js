/**
 * The address a person pasted or a link carried, as a URL, or null when it is not a web app's https address. Text only: it
 * is parsed here and never fetched. A bare "example.com" means https. A name and password are refused, since
 * "https://bank.example@evil.example" reads as the first and goes to the second.
 */
export function appAddress(text) {
  const typed = (text ?? '').trim();
  if (!typed || typed.length > 2000 || /[\s\\\p{Cc}\p{Cf}]/u.test(typed)) return null;
  let url;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`);
  } catch {
    return null;
  }
  const named = /[^.]\.[^.]/.test(url.hostname);
  return url.protocol === 'https:' && !url.username && !url.password && named ? url : null;
}

/** The app's manifest: an address by the same rules, on the app's own host, so the name on the page is what installs. */
export function manifestAddress(text, app) {
  const url = appAddress(text);
  return url && url.origin === app.origin ? url : null;
}

/** What a link to this page asks for. `?url=` works, and `#url=` keeps the address out of what the browser sends. */
export function asked({ search, hash }) {
  const query = new URLSearchParams(search);
  const from = query.has('url') ? query : new URLSearchParams(hash.replace(/^#/, ''));
  return { url: from.get('url') ?? '', manifest: from.get('manifest') ?? '' };
}

/** A link to this page for an app. After the #, so no server sees which app it is. */
export function linkFor(page, app, manifest) {
  const link = new URL(page);
  link.search = '';
  link.hash = new URLSearchParams({ url: app.href, ...(manifest && { manifest: manifest.href }) }).toString();
  return link.href;
}

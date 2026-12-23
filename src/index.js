import { SETS } from './sets.js';

export { SETS };

const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const wrongLink = (wrong, set) =>
  `<p class="checked muted">Compared with ${set.confirmedBy === 'maker' ? 'the maker’s guide' : 'published guides'} on ${day(set.checked)}. <a href="${escape(wrong + encodeURIComponent(`Wrong install steps: ${set.name} (checked ${set.checked})`))}" rel="noreferrer">These steps are wrong</a></p>`;

/**
 * The steps as HTML, for a page that also loads steps.css and browser.js. Without the script every set shows under its name.
 * `button`: the words of an install button for the page's own app. Leave it out on a page that is not an app.
 * `wrong`: where "These steps are wrong" goes. The subject, encoded, is added to its end.
 */
export const stepsHtml = ({ button, wrong } = {}) => `<div class="install-steps">
${button ? `<button class="install primary" type="button" hidden>${escape(button)}</button>` : ''}
<p class="status" role="status" tabindex="-1"></p>
<div class="by-hand">
${SETS.map((set) => `<section data-set="${set.id}"><h2>${set.name}</h2>${set.html}${wrong ? wrongLink(wrong, set) : ''}</section>`).join('\n')}
<label class="other-device" hidden>Not your device?<select>${SETS.map((set) => `<option value="${set.id}">${set.name}</option>`).join('')}</select></label>
</div>
</div>`;

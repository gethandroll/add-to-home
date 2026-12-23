// The page as files, each under its path: { 'index.html', 'page.js', 'page.css', 'icon.svg', 'NOTICE.txt' }.
// The steps are written into the HTML, so they also show without the script. Needs esbuild and uqr installed.
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { stepsHtml } from '../src/index.js';

const WRONG = 'https://github.com/gethandroll/add-to-home/issues/new?title=';
const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

/**
 * `at`: the path the other files are served under, ending in a slash. Left out, they are beside the page.
 * `home`: where the footer's "Handroll" leads. A Handroll that serves the page itself gives its own `/`.
 */
export async function pageFiles({ at = '', home = 'https://handroll.app/' } = {}) {
  const script = await build({ entryPoints: [fileURLToPath(new URL('page.js', import.meta.url))], bundle: true, write: false, format: 'esm', minify: true, banner: { js: '/* Licences: NOTICE.txt */' }, target: 'es2022' });
  return {
    'index.html': (await read('index.html')).replace(/(href|src)="(icon\.svg|page\.css|page\.js)"/g, (_, name, file) => `${name}="${at}${file}"`).replace('https://handroll.app/', home).replace('<!--steps-->', () => stepsHtml({ wrong: WRONG })),
    'page.js': script.outputFiles[0].text,
    'page.css': (await read('page.css')) + (await read('../src/steps.css')),
    'icon.svg': await read('icon.svg'),
    'NOTICE.txt': await read('../NOTICE'),
  };
}

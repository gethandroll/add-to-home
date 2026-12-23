// The page as files to serve, in dist/. The steps are written into the HTML, so they also show without the script.
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { stepsHtml } from './src/index.js';

const WRONG = 'https://github.com/gethandroll/install-steps/issues/new?title=';
const at = (path) => new URL(path, import.meta.url);
await mkdir(at('dist/'), { recursive: true });
await build({ entryPoints: [fileURLToPath(at('page/page.js'))], bundle: true, format: 'esm', minify: true, banner: { js: '/* Licences: NOTICE.txt */' }, target: 'es2022', outfile: fileURLToPath(at('dist/page.js')) });
await writeFile(at('dist/index.html'), (await readFile(at('page/index.html'), 'utf8')).replace('<!--steps-->', () => stepsHtml({ wrong: WRONG })));
await writeFile(at('dist/page.css'), (await readFile(at('page/page.css'), 'utf8')) + (await readFile(at('src/steps.css'), 'utf8')));
await copyFile(at('NOTICE'), at('dist/NOTICE.txt'));
for (const file of ['icon.svg', '_headers']) await copyFile(at(`page/${file}`), at(`dist/${file}`));

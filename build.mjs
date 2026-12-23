// Writes the page to dist/, with its headers in the file Cloudflare and Netlify read.
import { mkdir, writeFile } from 'node:fs/promises';
import { pageFiles } from './page/build.js';
import { HEADERS } from './page/headers.js';

const dist = new URL('dist/', import.meta.url);
await mkdir(dist, { recursive: true });
const headers = `/*\n${Object.entries(HEADERS).map(([name, value]) => `  ${name}: ${value}\n`).join('')}`;
for (const [name, text] of Object.entries({ ...(await pageFiles()), _headers: headers })) await writeFile(new URL(name, dist), text);

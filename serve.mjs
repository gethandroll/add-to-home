// The built page on this computer, with the headers it is meant to have: node serve.mjs, then open the address it prints.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8' };
const FILES = ['index.html', 'page.js', 'page.css', 'icon.svg', 'NOTICE.txt'];
const file = (name) => readFileSync(new URL(`dist/${name}`, import.meta.url));
const headers = Object.fromEntries(String(file('_headers')).split('\n').slice(1).filter(Boolean).map((line) => line.trim().split(/: (.*)/s).slice(0, 2)));

export const serve = (port = 0) =>
  new Promise((resolve) => {
    const server = createServer((request, response) => {
      const name = new URL(request.url, 'http://localhost').pathname.slice(1) || 'index.html';
      if (!FILES.includes(name)) return response.writeHead(404).end();
      response.writeHead(200, { ...headers, 'content-type': TYPES[name.split('.').pop()] }).end(file(name));
    }).listen(port, '127.0.0.1', () => resolve({ server, address: `http://localhost:${server.address().port}/` }));
  });

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await serve(Number(process.env.PORT) || 4173)).address);

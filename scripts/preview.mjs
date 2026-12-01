import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = resolve(fileURLToPath(new URL('../out', import.meta.url)));
const port = Number(process.env.PORT ?? 3000);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.map': 'application/json; charset=utf-8',
};

function resolveFile(pathname) {
  const requested = decodeURIComponent(pathname.split('?')[0] ?? '/');
  const candidate = resolve(
    join(outDir, requested.endsWith('/') ? `${requested}index.html` : requested),
  );
  const safe = relative(outDir, candidate);
  if (safe.startsWith('..') || safe.startsWith(sep)) return null;
  if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  if (existsSync(join(outDir, requested, 'index.html')))
    return join(outDir, requested, 'index.html');
  const notFound = join(outDir, '404.html');
  return existsSync(notFound) ? notFound : null;
}

createServer((request, response) => {
  const file = resolveFile(request.url ?? '/');
  if (!file) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }
  response.writeHead(200, {
    'content-type': types[extname(file)] ?? 'application/octet-stream',
    'cache-control': 'no-cache',
  });
  createReadStream(file).pipe(response);
}).listen(port, () => {
  process.stdout.write(`Taskboard preview: http://localhost:${port}\n`);
});

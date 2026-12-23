import { execSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const RESULTS = join(ROOT, 'measure/results');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };

export function build(mode, env = {}) {
  execSync(`npx vite build --mode ${mode} --logLevel error`, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } });
}

/** Serves a build the way a normal host does: gzip for text and index.html for unknown paths. */
export async function serve(folder) {
  const base = join(ROOT, 'dist', folder);
  const zipped = new Map();
  const server = createServer((request, response) => {
    const path = join(base, new URL(request.url, 'http://x').pathname);
    const file = path.startsWith(base) && existsSync(path) && statSync(path).isFile() ? path : join(base, 'index.html');
    const type = TYPES[extname(file)] ?? 'application/octet-stream';
    response.setHeader('Content-Type', type);
    response.setHeader('Cache-Control', file.includes('assets') ? 'public, max-age=31536000, immutable' : 'no-cache');
    if (type === 'font/woff2') return createReadStream(file).pipe(response);
    if (!zipped.has(file)) zipped.set(file, gzipSync(readFileSync(file)));
    response.setHeader('Content-Encoding', 'gzip');
    response.end(zipped.get(file));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/** Uses the installed Google Chrome, or the browser that CHROME_PATH points to. */
export function launch(options = {}) {
  const executablePath = process.env.CHROME_PATH;
  return chromium.launch({ ...(executablePath ? { executablePath } : { channel: 'chrome' }), ...options });
}

export function median(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(middle)] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Serves the built app: its files, and `index.html` for any of its screens. */
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { basename, extname, join, normalize, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * The build names these with a hash of their content, so they never change. The hash mixes
 * upper and lower case, digits, `_` and `-` (`chunk-BG0apVG-.js`, `main-TMC2EH3Z.js`).
 */
const HASHED = /^(chunk|main|polyfills|styles)-[\w-]{8,}\.(js|css)$/;

/** How long the browser may keep `file`: a year if its name changes with it, else ask each time. */
export function cacheControl(file) {
  return HASHED.test(basename(file)) ? 'public, max-age=31536000, immutable' : 'no-cache';
}

/**
 * The file a path refers to inside `folder`, or `index.html` if it is one of the app's screens;
 * `undefined` if it is not there or points outside the folder.
 */
export async function findFile(folder, pathname) {
  const root = resolve(folder);
  let path;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return undefined;
  }
  if (path.includes('\0')) return undefined;
  const file = resolve(join(root, normalize(path)));
  if (file !== root && !file.startsWith(root + sep)) return undefined;
  if (await isFile(file)) return file;
  // A screen, such as /orders/123: the app shows it. A missing file, such as /x.js, is not.
  return extname(path) ? undefined : join(root, 'index.html');
}

/**
 * What a page may load: only from the service itself, besides the photos chosen before uploading
 * (`blob:`) and the styles' small drawings (`data:`). Its inline scripts run only if they are the
 * ones the build wrote, by their hash, so a script slipped into the page does not run. Styles may
 * be inline, as Angular adds each screen's styles to the page.
 */
export function contentSecurityPolicy(html) {
  const inline = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
    .filter(([tag, code]) => code.trim() !== '' && !/\ssrc=/.test(tag.slice(0, tag.indexOf('>'))))
    .map(([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  return [
    "default-src 'self'",
    ["script-src 'self'", ...inline].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export async function serveFile(folder, pathname, request, response) {
  const file = await findFile(folder, pathname);
  if (!file) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return response.end('Not found.');
  }
  const content = await readFile(file);
  if (extname(file) === '.html') {
    response.setHeader('Content-Security-Policy', contentSecurityPolicy(content.toString()));
  }
  response.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Content-Length': content.length,
    'Cache-Control': cacheControl(file),
  });
  response.end(request.method === 'HEAD' ? undefined : content);
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

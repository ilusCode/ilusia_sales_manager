import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { cacheControl, contentSecurityPolicy, findFile } from './static.mjs';

test('lets the browser keep only the files whose name changes with their content', () => {
  const keep = 'public, max-age=31536000, immutable';
  for (const file of [
    '/app/main-TMC2EH3Z.js',
    '/app/styles-GG2RCPNO.css',
    '/app/polyfills-AB12CD34.js',
    '/app/chunk-BG0apVG-.js',
    '/app/chunk-CD_05Mjp.js',
    '/app/chunk-ckns1N_A.js',
  ]) {
    assert.equal(cacheControl(file), keep, file);
  }
  for (const file of [
    '/app/index.html',
    '/app/logo.webp',
    '/app/favicon.ico',
    '/app/main.js',
    '/app/receipt-template.js',
    '/app/chunk-short.js',
    '/app/chunk-ABCDEFGH.js.map',
  ]) {
    assert.equal(cacheControl(file), 'no-cache', file);
  }
});

test('serves the app files and its screens, and nothing outside its folder', async () => {
  const parent = await mkdtemp(join(tmpdir(), 'static-'));
  const folder = join(parent, 'browser');
  await mkdir(join(folder, 'icons'), { recursive: true });
  await writeFile(join(folder, 'index.html'), '<html>');
  await writeFile(join(folder, 'main-ABCDEFGH.js'), '');
  await writeFile(join(folder, 'icons', 'icon.png'), '');
  await writeFile(join(parent, 'secret.env'), 'PASSWORD=x');
  const index = join(folder, 'index.html');

  assert.equal(await findFile(folder, '/main-ABCDEFGH.js'), join(folder, 'main-ABCDEFGH.js'));
  assert.equal(await findFile(folder, '/icons/icon.png'), join(folder, 'icons', 'icon.png'));
  for (const screen of ['/', '/orders', '/orders/123/edit']) {
    assert.equal(await findFile(folder, screen), index, screen);
  }
  for (const outside of [
    '/../secret.env',
    '/%2e%2e/secret.env',
    '/icons/../../secret.env',
    '/missing.js',
    '/%00',
    '/%E0%A4%A',
  ]) {
    assert.equal(await findFile(folder, outside), undefined, outside);
  }
});

test('lets a page run only the inline scripts it was built with', () => {
  const code = "document.title='x'";
  const hash = createHash('sha256').update(code).digest('base64');
  const policy = contentSecurityPolicy(
    `<style>a{}</style><script src="main.js" type="module"></script><script>${code}</script>`,
  );
  assert.match(policy, new RegExp(`script-src 'self' 'sha256-${hash.replace(/[+/]/g, '\\$&')}';`));
  assert.match(policy, /object-src 'none'/);
  assert.match(policy, /frame-ancestors 'none'/);
  assert.match(contentSecurityPolicy('<h1>Ilusia</h1>'), /script-src 'self';/);
});

import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { startServer } from './server.mjs';
import { freePort, memoryDatabase, signedIn } from './testing.mjs';

// On the server the app is under /ilusia/: a request that still has the prefix reaches the same
// file or route as one without it.

let folder;
let service;
let base;
let cookie;

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'ilusia-base-path-'));
  await writeFile(join(folder, 'index.html'), '<base href="/ilusia/" /><app-root></app-root>');
  await writeFile(join(folder, 'main-TEST.js'), 'console.log(1);');
  const database = memoryDatabase();
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  service = await startServer({
    port,
    database,
    staticFolder: folder,
    // This keeps the service from making backups.
    backupsApi: 'http://127.0.0.1:9',
    secureCookies: false,
  });
  cookie = await signedIn(database, 'admin');
});

after(async () => {
  await service.close();
  await rm(folder, { recursive: true, force: true });
});

test('serves the app and its files under /ilusia/, as at /', async () => {
  for (const path of ['/ilusia', '/ilusia/', '/ilusia/sales', '/', '/sales']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), /<app-root>/, path);
  }
  const script = await fetch(`${base}/ilusia/main-TEST.js`);
  assert.equal(script.status, 200);
  assert.equal(await script.text(), 'console.log(1);');
});

test('answers the service under /ilusia/api/, as under /api/', async () => {
  for (const path of ['/ilusia/api/session', '/api/session']) {
    assert.equal((await fetch(base + path)).status, 401, path);
    const response = await fetch(base + path, { headers: { cookie } });
    assert.equal(response.status, 200, path);
    assert.equal((await response.json()).user.username, 'admin', path);
  }
});

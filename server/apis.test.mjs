import assert from 'node:assert/strict';
import { test } from 'node:test';
import { announceApis, apiOptions } from './apis.mjs';

const ALL = {
  FILES_API_URL: 'http://127.0.0.1:4310',
  BACKUPS_API_URL: 'http://127.0.0.1:4320',
  AUTH_API_URL: 'http://127.0.0.1:4330',
  DATA_API_URL: 'http://127.0.0.1:4340',
  INTERNAL_API_KEY: 'key-of-the-test',
};

function announced(env) {
  const lines = [];
  const warnings = [];
  announceApis(
    env,
    (line) => lines.push(line),
    (line) => warnings.push(line),
  );
  return { lines, warnings };
}

test('gives startServer the APIs that are set, and the key', () => {
  assert.deepEqual(apiOptions(ALL), {
    filesApi: 'http://127.0.0.1:4310',
    backupsApi: 'http://127.0.0.1:4320',
    authApi: 'http://127.0.0.1:4330',
    dataApi: 'http://127.0.0.1:4340',
    internalApiKey: 'key-of-the-test',
  });
  const none = apiOptions({ FILES_API_URL: '', INTERNAL_API_KEY: '' });
  assert.ok(Object.values(none).every((value) => value === undefined));
});

test('says which APIs it uses, never the key', () => {
  const { lines, warnings } = announced(ALL);
  assert.equal(lines.length, 4);
  assert.match(lines[0], /API de fotos en http:\/\/127\.0\.0\.1:4310/);
  assert.match(lines[3], /API de datos en http:\/\/127\.0\.0\.1:4340/);
  assert.ok(!lines.join('\n').includes('key-of-the-test'));
  assert.deepEqual(warnings, []);
});

test('warns when the files or backups API is set without the key', () => {
  for (const name of ['FILES_API_URL', 'BACKUPS_API_URL']) {
    const { warnings } = announced({ [name]: ALL[name] });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /^Falta INTERNAL_API_KEY/);
  }
  assert.deepEqual(announced({ AUTH_API_URL: ALL.AUTH_API_URL }).warnings, []);
  assert.deepEqual(announced({}), { lines: [], warnings: [] });
});

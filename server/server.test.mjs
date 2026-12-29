import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allowedHost, withoutBasePath } from './server.mjs';

test('takes the /ilusia prefix away, and leaves other paths as they are', () => {
  assert.equal(withoutBasePath('/ilusia'), '/');
  assert.equal(withoutBasePath('/ilusia/'), '/');
  assert.equal(withoutBasePath('/ilusia/api/session'), '/api/session');
  assert.equal(withoutBasePath('/ilusia/main-ABC.js'), '/main-ABC.js');
  assert.equal(withoutBasePath('/api/session'), '/api/session');
  assert.equal(withoutBasePath('/'), '/');
  assert.equal(withoutBasePath('/ilusias/x'), '/ilusias/x');
  assert.equal(withoutBasePath('/inventory/ilusia'), '/inventory/ilusia');
});

test('serves this computer and addresses and Tailscale names, but not other domains', () => {
  for (const host of [
    'localhost',
    '127.0.0.1',
    '[::1]',
    '192.168.50.20',
    '100.64.0.1',
    '[fe80::1]',
    'tienda.example-tailnet.ts.net',
  ]) {
    assert.equal(allowedHost(host), true, host);
  }
  for (const host of [
    'evil.example',
    'localhost.evil.example',
    '192.168.1.1.nip.io',
    'ts.net.evil.example',
  ]) {
    assert.equal(allowedHost(host), false, host);
  }
});

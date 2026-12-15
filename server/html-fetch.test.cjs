const test = require('node:test');
const assert = require('node:assert/strict');
const { isPublicIPv4, readPage } = require('./html-fetch.cjs');

test('blocks private, loopback, metadata and reserved IPv4 addresses', () => {
  for (const address of ['127.0.0.1', '10.0.0.1', '172.16.2.3', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1']) {
    assert.equal(isPublicIPv4(address), false, address);
  }
  assert.equal(isPublicIPv4('8.8.8.8'), true);
});

test('rejects unsafe protocols, credentials, private addresses and custom ports', async () => {
  for (const url of [
    'file:///etc/passwd',
    'http://user:pass@example.com/',
    'http://127.0.0.1/',
    'http://169.254.169.254/',
    'https://example.com:8443/',
  ]) {
    await assert.rejects(readPage(url), undefined, url);
  }
});

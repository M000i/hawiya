// The share link's code (picker/js/core/share.js, phase 6 batch 2): what goes in comes back; anything else is null.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const share = require('../picker/js/core/share.js');

const VALUE = {
  v: 1,
  choices: {
    name: 'هوية «تجربة» ✓',
    selections: {
      colors: { template: 'colors-calm' },
      buttons: { template: 'button-soft', overrides: { radius: 12 } }
    },
    project: { type: 'website' }
  }
};

test('a value comes back as it went in, packed, and in a link-safe code', async () => {
  const code = await share.encode(VALUE);
  assert.match(code, /^1\.[A-Za-z0-9_-]+$/);
  assert.deepEqual(await share.decode(code), VALUE);
  assert.equal(share.KEY, 'share');
});

test('packing keeps a long choice short enough for a link', async () => {
  const selections = {};
  for (let i = 0; i < 60; i++) selections['element-' + i] = { template: 'template-name-' + (i % 7) };
  const value = { v: 1, choices: { name: 'x', selections } };
  const code = await share.encode(value);
  assert.ok(code.length < JSON.stringify(value).length / 2, `packed: ${code.length}`);
  assert.deepEqual(await share.decode(code), value);
});

test('the plain form (a browser without packing) reads too', async () => {
  const plain = '0.' + Buffer.from(JSON.stringify(VALUE)).toString('base64url');
  assert.deepEqual(await share.decode(plain), VALUE);
});

test('a code cut short, damaged, of another version or too big is null, never an error', async () => {
  const code = await share.encode(VALUE);
  for (const bad of [
    undefined,
    null,
    42,
    '',
    '1.',
    '2.' + code.slice(2),
    code.slice(0, -6),
    code.replace(/.$/, '!'),
    '0.' + Buffer.from('{not json').toString('base64url'),
    '0.' + Buffer.from([0xff, 0xfe, 0x00]).toString('base64url'),
    '1.' + Buffer.from('not deflate at all').toString('base64url')
  ]) {
    assert.equal(await share.decode(bad), null, String(bad));
  }
  // Over 64 KB once unpacked: refused, though the code itself is small.
  const big = await share.encode({ v: 1, pad: 'a'.repeat(70000) });
  assert.ok(big.length < 2000);
  assert.equal(await share.decode(big), null);
});

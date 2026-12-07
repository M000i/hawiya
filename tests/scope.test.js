'use strict';
// The pack for the chosen project type (catalog plan, phase 1): once the user chooses a type, the description and the
// six files keep only the parts that type uses. Builds from the full pack had to ignore a mobile app, a desktop app and
// a browser extension in a store's description.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const scope = require('../picker/js/core/scope.js');
const resolve = require('../picker/js/core/resolve.js');
const validate = require('../picker/js/core/validate.js');
const generate = require('../picker/js/core/generate.js');
const bundle = require('../picker/js/core/bundle.js');
const describe = require('../picker/js/core/describe.js');
const build = require('../tools/build.js');
const ar = require('../picker/i18n/ar.js');

const ROOT = path.join(__dirname, '..');
const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;

// A ready identity with every add-on chosen (its templates for each element), as the page resolves it.
function full(type) {
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolve.ELEMENTS) {
    const id = ready.templates[e] || (DATA.templates[e] || [])[0].id;
    selections[e] = { template: id };
  }
  return resolve.resolve({ name: 'X', project: { type }, selections }, DATA);
}

test('no type chosen: the identity is returned as it is', () => {
  const id = full('website');
  assert.equal(scope.forType(id, false), id);
  assert.equal(scope.forType(id, undefined), id);
});

test('every type keeps a valid identity, its own parts and the whole look', () => {
  for (const type of Object.keys(scope.USES)) {
    const id = full(type);
    const out = scope.forType(id, true);
    assert.deepEqual(validate.check('identity', out).errors, [], type + ': still a valid identity');
    assert.deepEqual(out.tokens, id.tokens, type + ': the look is never dropped');
    assert.deepEqual(out.project, id.project);
    assert.equal(out.extensions.icons.library, id.extensions.icons.library);
    for (const [group, g] of Object.entries(scope.GROUPS)) {
      const kept = scope.uses(type, group);
      for (const k of g.extensions) assert.equal(k in out.extensions, kept && k in id.extensions, `${type}: ${k}`);
      for (const e of g.elements) assert.equal(e in out.selections, kept, `${type}: selection ${e}`);
    }
    // The input is not changed.
    assert.ok('site' in id.extensions && 'app' in id.extensions);
    // The six files still build and check.
    const b = bundle.build(out);
    assert.deepEqual(bundle.verify(b), []);
  }
});

test('a store keeps the website parts and leaves out the app, desktop and extension parts', () => {
  const out = scope.forType(full('website'), true);
  const md = generate.designMd(out);
  assert.match(md, /## Website/);
  assert.match(md, /## Account screens/);
  for (const h of ['## Mobile app', '## Web app', '## Desktop app', '## Browser extension', '## Charts'])
    assert.ok(!md.includes(h), 'no ' + h);
  const s = describe.text(out, ar, () => null);
  for (const k of ['describe.app', 'describe.webApp', 'describe.desktopApp', 'describe.browserExt'])
    assert.ok(!s.includes(ar[k]), 'no ' + k);
  assert.ok(s.includes(ar['describe.site']));
});

test('a mobile app keeps its shell, icon and screens and leaves out the website header and footer', () => {
  const out = scope.forType(full('mobile-app'), true);
  assert.ok(out.extensions.app);
  assert.ok(!out.extensions.site);
  assert.ok(!('header' in out.extensions.components) && !('footer' in out.extensions.components));
  assert.ok(!('table' in out.extensions.components));
  assert.ok(out.extensions.components.kpi);
});

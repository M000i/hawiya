'use strict';
// Task 2.6: the preview gets exactly the CSS variables tokens.css holds, and the scene text exists in both languages.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const vm = require('vm');
const fs = require('fs');

const generate = require('../picker/js/core/generate.js');
const resolve = require('../picker/js/core/resolve.js');
const build = require('../tools/build.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;

function ready(id) {
  const r = DATA.identities.find((i) => i.id === id);
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
  return resolve.resolve({ name: r.name.ar, selections }, DATA);
}

test('cssVariables gives, for each mode, exactly the declarations tokens.css makes for that mode', () => {
  for (const name of ['calm-corporate', 'warm-friendly']) {
    const id = ready(name);
    const css = generate.valueFiles(id)['tokens.css'];
    const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
    const forced = css.slice(css.lastIndexOf('{', css.lastIndexOf('}')), css.lastIndexOf('}'));
    const declared = (block) => new Map([...block.matchAll(/^\s*(--[a-z0-9-]+): (.+);$/gm)].map((m) => [m[1], m[2]]));
    const light = new Map(generate.cssVariables(id, 'light'));
    const dark = new Map(generate.cssVariables(id, 'dark'));
    assert.deepEqual(light, declared(root), `${name} light`);
    // Dark: the forced-dark block overrides colors and shadows; everything else is inherited from :root.
    const darkExpected = new Map([...declared(root), ...declared(forced)]);
    assert.deepEqual(dark, darkExpected, `${name} dark`);
    assert.notEqual(light.get('--color-background'), dark.get('--color-background'));
  }
  assert.throws(() => generate.cssVariables(ready('calm-corporate'), 'dim'), /mode must be light or dark/);
});

// Every example in picker/scenes (devices.js holds the device frames; a file still being written registers nothing).
// A file may register more than one (account.js: the account screens on the web and in the iPhone): each example
// is named with its file.
const FILES = fs
  .readdirSync(path.join(__dirname, '..', 'picker/scenes'))
  .filter((f) => f.endsWith('.js') && f !== 'devices.js')
  .map((f) => f.slice(0, -3));
const SCENE_FILE = {};
for (const file of FILES) {
  const src = fs.readFileSync(path.join(__dirname, '..', `picker/scenes/${file}.js`), 'utf8');
  for (const m of src.matchAll(/H\.scenes(?:\.([a-z]+)|\['([a-z-]+)'\]) =/g)) SCENE_FILE[m[1] || m[2]] = file;
}
const SCENES = Object.keys(SCENE_FILE);

test('a scene file registers its own example, and the account file its two', () => {
  for (const file of FILES) assert.ok(SCENES.includes(file), `${file}.js registers H.scenes.${file}`);
  assert.equal(SCENE_FILE['account-mobile'], 'account');
  assert.ok(SCENES.length >= 34, `${SCENES.length} examples`);
});

test('every project type has five examples or more, each one a scene file', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker/js/ui/project-type.js'), 'utf8');
  const table = src.slice(src.indexOf('var SCENES = {'), src.indexOf('};', src.indexOf('var SCENES = {')));
  const lists = [...table.matchAll(/^\s*'?([a-z-]+)'?: \[([^\]]*)\]/gm)].map((m) => [
    m[1],
    m[2].match(/'([a-z-]+)'/g).map((x) => x.slice(1, -1))
  ]);
  assert.ok(lists.length >= 7);
  for (const [type, scenes] of lists) {
    assert.ok(scenes.length >= 5, `${type} has ${scenes.length}`);
    for (const s of scenes) assert.ok(SCENES.includes(s), `${type}: ${s} is a registered example`);
  }
  // The account screens (add-ons batch 3): a sixth example for websites and web apps, and in the iPhone for apps.
  const of = Object.fromEntries(lists);
  assert.deepEqual(of.website.slice(-1), ['account']);
  assert.deepEqual(of['web-app'].slice(-1), ['account']);
  assert.deepEqual(of['mobile-app'].slice(-1), ['account-mobile']);
  assert.deepEqual(
    lists.filter(([, scenes]) => scenes.length === 6).map(([t]) => t),
    ['website', 'web-app', 'mobile-app']
  );
});

test('the device frames: text in both languages with the same shape, text-only DOM, logical CSS', () => {
  const file = path.join(__dirname, '..', 'picker/scenes/devices.js');
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
  const D = ctx.self.Hawiya.devices;
  const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
  assert.equal(shape(D.text.en), shape(D.text.ar));
  assert.doesNotMatch(JSON.stringify(D.text.en), /[\u0600-\u06FF]/);
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
  assert.doesNotMatch(
    D.css,
    /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
  );
});

for (const name of SCENES) {
  test(`the ${name} scene has the same sample text structure in Arabic and English, text-only DOM, logical CSS`, () => {
    const file = path.join(__dirname, '..', `picker/scenes/${SCENE_FILE[name]}.js`);
    const ctx = { self: {} };
    vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
    const scene = ctx.self.Hawiya.scenes[name];
    const T = scene.text;
    const shape = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'number' ? 'n' : v));
    assert.equal(shape(T.en), shape(T.ar));
    assert.match(JSON.stringify(T.ar), /[\u0600-\u06FF]/);
    assert.doesNotMatch(JSON.stringify(T.en), /[\u0600-\u06FF]/);
    const src = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML|document\.write/);
    assert.doesNotMatch(
      scene.css,
      /(margin|padding|border|inset)-(left|right)|text-align:\s*(left|right)|(^|[\s;{])(left|right):|float:\s*(left|right)/
    );
    // Only the identity's variables (and the scene sizes the engine sets) are used.
    const known = new Set(
      generate
        .cssVariables(ready('calm-corporate'), 'light')
        .map((p) => p[0])
        .concat([
          '--sc-small',
          '--sc-body',
          '--sc-h3',
          '--sc-h2',
          '--sc-h1',
          '--sc-view',
          '--sc-view-n',
          '--dv-top',
          '--dv-bottom'
        ])
    );
    for (const m of scene.css.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(known.has(m[1]), `${name}: ${m[1]}`);
  });
}

// Load only what's needed (phase 6, batch 3): picker/js/ui/loader.js and the kits each example needs
// (picker/js/ui/scene-loader.js). The lists must match what the files call, or an example would draw without its kit.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PICKER = path.join(__dirname, '..', 'picker');
const read = (f) => fs.readFileSync(path.join(PICKER, f), 'utf8');
const HTML = read('index.html');

function run() {
  const listeners = {};
  const win = { Hawiya: {} };
  const ctx = {
    window: win,
    document: {
      createElement: () => ({}),
      head: { appendChild() {} },
      addEventListener: (k, f) => (listeners[k] = f)
    },
    Promise
  };
  vm.runInNewContext(read('js/ui/loader.js'), ctx);
  vm.runInNewContext(read('js/ui/scene-loader.js'), ctx);
  return win.Hawiya;
}
const H = run();

// What each kit gives an example (picker/js/ui/preview.js builds ctx with them).
const USES = {
  web: /ctx\.(header|footer|whatsapp|cookies|langSwitch|toTop|announce|stickyCta|hero|section|sectionNav|exitOffer|rating|payBadges|installments|productCard|invoice|qr|shareCard|emailPreview)\b|H\.web\b/,
  story: /ctx\.story\b|H\.web\.storyOf\b/,
  pages: /ctx\.pages\b/,
  devices: /ctx\.(phone|android|mac|macWindow|windows|winWindow|browser)\b|H\.devices\b|^\s{4}(device|kit):/m,
  app: /ctx\.app\b|H\.appKit\b|['" ]app-[a-z]/,
  webapp: /ctx\.(shell|table)\b|H\.webApp\b|['" ]wa-[a-z]/,
  desk: /ctx\.desk\b|H\.deskKit\b|['" ]dk-[a-z]/,
  ext: /ctx\.ext\b|H\.extKit\b|['" ]xt-[a-z]/,
  // (the computer examples' toolbars name their keys «tb-…»: only the kit itself counts here)
  tablet: /ctx\.tablet\b|H\.tabletKit\b/,
  pos: /ctx\.pos\b|H\.posKit\b/,
  email: /ctx\.email\b|H\.emailKit\b/
};
// A kit that brings another (loader.js): the app, desktop and extension kits are drawn in the device frames; the
// tablet kit is the app kit's blocks in a tablet.
const BRINGS = {
  app: ['devices'],
  desk: ['devices'],
  ext: ['devices'],
  tablet: ['devices', 'app'],
  pos: ['devices'],
  email: ['devices']
};

test('each example loads the kits it draws with, and no other', () => {
  const names = H.sceneLoader.names();
  assert.ok(names.length >= 38);
  for (const name of names) {
    if (name === 'account-mobile' || name === 'pattern-phone') continue; // the same file as account / pattern
    const src = read(`scenes/${name}.js`);
    const used = Object.keys(USES).filter((k) => USES[k].test(src));
    const given = H.sceneLoader.needs(name);
    const covered = new Set(given.flatMap((k) => [k].concat(BRINGS[k] || [])));
    for (const k of used) assert.ok(covered.has(k), `${name} uses the ${k} kit but does not load it`);
    for (const k of given) assert.ok(used.includes(k), `${name} loads the ${k} kit it does not use`);
    for (const k of given) assert.ok(H.load.GROUPS[k], `${k} is a group`);
  }
  assert.deepEqual([...H.sceneLoader.needs('account-mobile')], [...H.sceneLoader.needs('account')]);
  assert.deepEqual([...H.sceneLoader.needs('pattern-phone')], ['devices']);
});

test('the files that wait are real, and the page does not load them at the start', () => {
  const later = new Set(Object.values(H.load.GROUPS).flat());
  for (const list of Object.values(H.load.PARTS)) for (const f of list) if (!H.load.GROUPS[f]) later.add(f);
  for (const f of later) {
    assert.ok(fs.existsSync(path.join(PICKER, f)), f);
    assert.ok(!HTML.includes(`src="${f}"`), `index.html still loads ${f}`);
  }
  // The loader comes before what uses it.
  assert.ok(HTML.indexOf('src="js/ui/loader.js"') < HTML.indexOf('src="js/ui/scene-loader.js"'));
  assert.ok(HTML.indexOf('src="js/ui/loader.js"') < HTML.indexOf('src="js/ui/gallery.js"'));
  assert.ok(HTML.indexOf('src="js/ui/loader.js"') < HTML.indexOf('src="js/ui/dock.js"'));
});

test('each panel that waits is the one its file draws, with that file’s kits', () => {
  for (const [id, list] of Object.entries(H.load.PARTS)) {
    const file = list.find((f) => f.endsWith('.js'));
    const src = read(file);
    const quoted = id.includes('-') ? `'${id}'` : `.${id} =`;
    assert.ok(
      src.includes(`galleryParts[${quoted}]`) || src.includes(`galleryParts${quoted}`) || src.includes(`'${id}'`),
      `${file} draws ${id}`
    );
    const groups = list.filter((f) => H.load.GROUPS[f]);
    for (const [k, re] of Object.entries(USES)) {
      if (k === 'web' || k === 'devices') continue;
      if (re.test(src)) assert.ok(groups.includes(k), `${file} draws with the ${k} kit`);
    }
  }
});

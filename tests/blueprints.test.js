'use strict';
// Project blueprints (catalog plan, phases 1 and 2): a website, a web app or a mobile app can carry the screens and
// features of a domain (an online store, a company website, delivery…). The user keeps or drops screens and features;
// the identity holds the choice (extensions.blueprint) and the pack writes each kept screen out in DESIGN.md
// «Screens» and in short in the description. Each domain's content is a file of its own in picker/blueprints/.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const bp = require('../picker/js/core/blueprints.js');
const resolve = require('../picker/js/core/resolve.js');
const validate = require('../picker/js/core/validate.js');
const generate = require('../picker/js/core/generate.js');
const bundle = require('../picker/js/core/bundle.js');
const describe = require('../picker/js/core/describe.js');
const scope = require('../picker/js/core/scope.js');
const storage = require('../picker/js/ui/storage.js');
const build = require('../tools/build.js');
const ar = require('../picker/i18n/ar.js');
const en = require('../picker/i18n/en.js');
const SCHEMA = require('../schema/identity.schema.json');

const ROOT = path.join(__dirname, '..');
const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const EXT = SCHEMA.properties.extensions.properties;

function choices(type, blueprint) {
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] || DATA.templates[e][0].id };
  const c = { name: 'X', project: { type }, selections };
  if (blueprint !== undefined) c.blueprint = blueprint;
  return c;
}
const make = (type, blueprint) => resolve.resolve(choices(type, blueprint), DATA);

const DOMAINS = bp.list().map((d) => d.id);

test('the domains: offered by project type, one file each', () => {
  assert.deepEqual(
    bp.forType('website').map((b) => b.id),
    [
      'store',
      'company',
      'news',
      'courses',
      'events',
      'booking',
      'saas',
      'restaurant',
      'realestate',
      'government',
      'charity',
      'marketplace',
      'portfolio'
    ]
  );
  assert.deepEqual(
    bp.forType('mobile-app').map((b) => b.id),
    [
      'booking',
      'delivery',
      'travel',
      'fitness',
      'wallet',
      'assistant',
      'restaurant',
      'realestate',
      'government',
      'charity',
      'marketplace',
      'community'
    ]
  );
  assert.deepEqual(
    bp.forType('web-app').map((b) => b.id),
    ['courses', 'crm', 'projects', 'assistant', 'saas', 'hr', 'inventory', 'community']
  );
  assert.deepEqual(
    bp.forType('dashboard').map((b) => b.id),
    ['crm', 'hr', 'inventory']
  );
  for (const type of ['landing', 'html-page', 'desktop-app', 'browser-extension'])
    assert.deepEqual(bp.forType(type), [], type);
  // Every domain has its file, and every file is a domain (the browser loads blueprints/<id>.js).
  const files = fs
    .readdirSync(path.join(ROOT, 'picker/blueprints'))
    .filter((n) => n.endsWith('.js'))
    .map((n) => n.slice(0, -3))
    .sort();
  assert.deepEqual(files, DOMAINS.slice().sort());
  // The files load when chosen: the page does not list them.
  const html = fs.readFileSync(path.join(ROOT, 'picker/index.html'), 'utf8');
  assert.doesNotMatch(html, /src="blueprints\//);
  for (const id of DOMAINS) {
    const b = bp.get(id);
    assert.equal(b.id, id);
    assert.deepEqual(b.name, bp.info(id).name);
    assert.ok(bp.loaded(id));
  }
});

test('every domain is complete in both languages', () => {
  for (const id of DOMAINS) {
    const b = bp.get(id);
    assert.ok(b.screens.filter((s) => s.required).length >= 3, `${id}: core screens`);
    assert.equal(new Set(bp.screenIds(id)).size, b.screens.length, `${id}: screen ids once`);
    assert.equal(new Set(bp.featureIds(id)).size, b.features.length, `${id}: feature ids once`);
    for (const lang of ['ar', 'en']) {
      assert.ok(b.summary[lang] && b.name[lang], `${id} ${lang}`);
      for (const u of b.users) assert.ok(u[1][lang] && u[2][lang], `${id} ${u[0]} ${lang}`);
      for (const s of b.screens) {
        const at = `${id}.${s.id}`;
        assert.ok(s.name[lang] && s.purpose[lang], `${at} ${lang}`);
        assert.ok(s.sections[lang].length >= 2, `${at} sections`);
        assert.ok(s.states[lang].length >= 1, `${at} states`);
        assert.ok(s.acceptance[lang].length >= 1, `${at} acceptance`);
        // The two languages say the same things.
        assert.equal(s.sections.ar.length, s.sections.en.length, `${at} sections ar/en`);
        assert.equal(s.states.ar.length, s.states.en.length, `${at} states ar/en`);
        assert.equal(s.acceptance.ar.length, s.acceptance.en.length, `${at} acceptance ar/en`);
      }
      for (const f of b.features) assert.ok(f[2][lang] && f[3][lang], `${id} ${f[0]} ${lang}`);
      for (const d of b.data) assert.ok(d[2][lang] && d[3][lang], `${id} ${d[0]} ${lang}`);
      for (const c of b.copy) assert.ok(c[2][lang], `${id} ${c[0]} ${lang}`);
      assert.ok(b.nav[lang].length >= 2, `${id} nav`);
    }
    assert.equal(b.nav.ar.length, b.nav.en.length, `${id} nav ar/en`);
    // What a data entry or a text needs is one of the domain's features.
    const feats = bp.featureIds(id);
    for (const x of b.data.concat(b.copy)) assert.ok(x[1] === null || feats.includes(x[1]), `${id} ${x[0]}`);
    // Arabic texts are Arabic, English texts are not.
    for (const s of b.screens) {
      assert.match(s.purpose.ar, /[؀-ۿ]/, `${id}.${s.id}`);
      assert.doesNotMatch(s.purpose.en, /[؀-ۿ]/, `${id}.${s.id}`);
    }
  }
});

test('the schema knows every domain, screen and feature, and each form is a value the part accepts', () => {
  const props = EXT.blueprint.properties;
  assert.deepEqual(props.domain.enum, DOMAINS);
  assert.deepEqual(props.screens.items.enum, bp.allScreenIds());
  assert.deepEqual(props.features.items.enum, bp.allFeatureIds());
  const commerce = EXT.site.properties.commerce.properties;
  const account = EXT.account.properties;
  for (const id of DOMAINS)
    for (const s of bp.get(id).screens) {
      if (!s.variants) continue;
      const part = s.variants.element === 'commerce' ? commerce[s.variants.part] : account[s.variants.part];
      assert.ok(part, `${id}.${s.id}: ${s.variants.element}.${s.variants.part}`);
      for (const [value] of s.variants.values) assert.ok(part.enum.includes(value), `${id}.${s.id}: ${value}`);
      assert.ok(s.variants.values.length >= 2, `${id}.${s.id} has a choice`);
    }
});

test('each domain makes a valid identity, and its screens reach DESIGN.md and the description', () => {
  for (const id of DOMAINS) {
    const type = bp.info(id).types[0];
    const identity = make(type, bp.defaults(id));
    assert.deepEqual(validate.check('identity', identity).errors, [], id);
    const out = scope.forType(identity, true);
    assert.deepEqual(out.extensions.blueprint, bp.defaults(id), id);
    assert.deepEqual(bundle.verify(bundle.build(out)), [], id);
    const md = generate.designMd(out);
    assert.ok(md.includes('## Screens\n\n### ' + bp.info(id).name.en), id);
    for (const s of bp.get(id).screens)
      assert.ok(md.includes('### ' + s.name.en + ' (`' + s.id + '`)'), `${id}.${s.id}`);
    assert.ok(describe.text(out, ar, () => null, { lang: 'ar' }).includes('الشاشات والميزات — ' + bp.info(id).name.ar));
  }
});

test("a domain chosen for another type stays in the identity but out of that type's files", () => {
  const id = make('website', bp.defaults('delivery'));
  assert.ok(id.extensions.blueprint, 'kept in the identity');
  assert.ok(!scope.forType(id, true).extensions.blueprint, 'a website pack leaves out a mobile app domain');
  const app = make('mobile-app', bp.defaults('delivery'));
  assert.ok(scope.forType(app, true).extensions.blueprint, 'a mobile app keeps it');
});

test('defaults keep every screen; normalize keeps the core screens and known ids in order', () => {
  const d = bp.defaults('store');
  assert.deepEqual(d.screens, bp.screenIds('store'));
  assert.ok(!d.features.includes('newsletter'), 'the newsletter starts off');
  assert.equal(bp.defaults('nothing'), null);
  const n = bp.normalize({ domain: 'store', screens: ['admin', 'x', 'search'], features: ['vat', 'coupon', 'y'] });
  const core = bp
    .get('store')
    .screens.filter((s) => s.required)
    .map((s) => s.id);
  assert.deepEqual(
    n.screens,
    bp.screenIds('store').filter((id) => core.includes(id) || id === 'search' || id === 'admin')
  );
  assert.deepEqual(n.features, ['coupon', 'vat']);
  assert.equal(bp.normalize({ domain: 'blog' }), null);
  assert.equal(bp.normalize(null), null);
});

test('an identity made without screens has no screens section', () => {
  const id = make('website');
  assert.ok(!('blueprint' in id.extensions));
  const md = generate.designMd(id);
  assert.ok(!md.includes('## Screens'));
  assert.ok(!describe.text(id, ar, () => null).includes(ar['describe.blueprintMore']));
});

test('a store with its screens: a valid identity, DESIGN.md «Screens» and the description name what was kept', () => {
  const kept = bp.normalize({ domain: 'store', screens: ['search'], features: ['coupon', 'newsletter'] });
  const id = make('website', kept);
  assert.deepEqual(validate.check('identity', id).errors, []);
  assert.deepEqual(id.extensions.blueprint, kept);
  const out = scope.forType(id, true);
  assert.deepEqual(out.extensions.blueprint, kept, 'a website keeps its screens');
  const b = bundle.build(out);
  assert.deepEqual(bundle.verify(b), []);

  const md = generate.designMd(out);
  assert.match(md, /## Screens\n\n### Online store/);
  for (const s of bp.get('store').screens) {
    const has = md.includes('### ' + s.name.en + ' (`' + s.id + '`)');
    assert.equal(has, kept.screens.includes(s.id), s.id);
  }
  // The dropped screens are named as not wanted; the chosen forms are named on their screens.
  assert.match(md, /Screens not wanted \(do not build them\):\*\* Sign in and sign up, My orders and tracking/);
  const card = out.extensions.site.commerce.productCard;
  const cardName = bp
    .get('store')
    .screens.find((s) => s.id === 'category')
    .variants.values.find((v) => v[0] === card)[1].en;
  assert.ok(md.includes('- Chosen form: ' + cardName + '.'));
  // Only the kept features, and the data and texts that need them.
  assert.ok(md.includes('**Discount coupon**') && md.includes('**Newsletter**'));
  assert.ok(!md.includes('**Ratings and reviews**'));
  assert.ok(md.includes('**Coupons**:') && !md.includes('**Reviews**:'));
  assert.ok(md.includes('`badCoupon`') && !md.includes('`emptyWishlist`'));
  assert.ok(md.includes('| `emptyCart` | سلتك فارغة.'));

  for (const [dict, lang, title] of [
    [ar, 'ar', 'الشاشات والميزات — متجر إلكتروني:'],
    [en, 'en', 'Screens and features — Online store:']
  ]) {
    const s = describe.text(out, dict, () => null, { lang });
    assert.ok(s.includes(title), lang);
    assert.ok(s.includes(dict['describe.blueprintMore']), lang);
  }
});

test('the screens stay out of a type that does not use them, and come back from storage', () => {
  const id = make('landing', bp.defaults('store'));
  assert.ok(id.extensions.blueprint, 'the choice is kept in the identity');
  assert.ok(!scope.forType(id, true).extensions.blueprint, 'a landing page pack leaves it out');
  const web = make('website', bp.defaults('store'));
  assert.deepEqual(storage.choicesOf(web).blueprint, bp.defaults('store'));
});

test('the store example opens each screen it draws', () => {
  global.self = global;
  global.Hawiya = { scenes: {}, web: {} };
  require('../picker/scenes/store.js');
  const scene = global.Hawiya.scenes.store;
  const pages = {
    home: 'home',
    category: 'category',
    search: 'home',
    product: 'product',
    checkout: 'checkout',
    confirmation: 'done',
    orders: 'track',
    wishlist: 'wishlist'
  };
  for (const [screen, page] of Object.entries(pages)) {
    const s = scene.start();
    assert.equal(scene.visit(s, screen, { commerce: { cart: 'drawer' }, lang: 'ar' }), true);
    assert.equal(s.page, page, screen);
  }
  let s = scene.start();
  scene.visit(s, 'cart', { commerce: { cart: 'page' } });
  assert.equal(s.page, 'cart');
  assert.ok(s.items.length > 0);
  s = scene.start();
  scene.visit(s, 'cart', { commerce: { cart: 'drawer' } });
  assert.equal(s.cart, true);
  s = scene.start();
  scene.visit(s, 'search', {});
  assert.equal(s.suggest, true);
  assert.ok(s.q);
  assert.equal(scene.visit(scene.start(), 'admin', {}), false, 'the admin dashboard is not in the store example');
  delete global.Hawiya;
});

test('every screen with a preview opens in its example', () => {
  global.self = global;
  global.Hawiya = { scenes: {}, web: {}, app: {} };
  const FILES = { 'account-mobile': 'account' };
  for (const id of DOMAINS)
    for (const s of bp.get(id).screens) {
      if (!s.preview) continue;
      const file = require.resolve('../picker/scenes/' + (FILES[s.preview] || s.preview) + '.js');
      // Read again into this test's Hawiya (an earlier test may have read it into its own).
      if (!global.Hawiya.scenes[s.preview]) delete require.cache[file];
      require(file);
      const scene = global.Hawiya.scenes[s.preview];
      assert.ok(scene, `${id}.${s.id}: ${s.preview}`);
      // The account screens are drawn from the identity; the others move to the screen.
      if (s.preview === 'account' || s.preview === 'account-mobile') continue;
      assert.equal(scene.visit(scene.start(), s.id, { lang: 'ar', commerce: {} }), true, `${id}.${s.id}`);
      assert.equal(scene.visit(scene.start(), s.id, { lang: 'en', commerce: {} }), true, `${id}.${s.id} en`);
    }
  delete global.Hawiya;
});

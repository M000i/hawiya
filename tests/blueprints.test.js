'use strict';
// Project blueprints (catalog plan, phase 1): a website can carry the screens and features of an online store. The
// user keeps or drops screens and features; the identity holds the choice (extensions.blueprint) and the pack writes
// each kept screen out in DESIGN.md «Screens» and in short in the description.
const test = require('node:test');
const assert = require('node:assert/strict');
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

test('the store blueprint is complete in both languages', () => {
  const store = bp.get('store');
  assert.ok(store);
  assert.deepEqual(
    bp.forType('website').map((b) => b.id),
    ['store']
  );
  for (const type of ['landing', 'web-app', 'mobile-app', 'browser-extension']) assert.deepEqual(bp.forType(type), []);
  for (const lang of ['ar', 'en']) {
    for (const s of store.screens) {
      assert.ok(s.name[lang] && s.purpose[lang], `${s.id} ${lang}`);
      assert.ok(s.sections[lang].length >= 2, `${s.id} sections`);
      assert.ok(s.states[lang].length >= 1, `${s.id} states`);
      assert.ok(s.acceptance[lang].length >= 1, `${s.id} acceptance`);
      // The two languages say the same things.
      assert.equal(s.sections.ar.length, s.sections.en.length, `${s.id} sections ar/en`);
      assert.equal(s.states.ar.length, s.states.en.length, `${s.id} states ar/en`);
      assert.equal(s.acceptance.ar.length, s.acceptance.en.length, `${s.id} acceptance ar/en`);
    }
    for (const f of store.features) assert.ok(f[2][lang] && f[3][lang], `${f[0]} ${lang}`);
    for (const c of store.copy) assert.ok(c[2][lang], `${c[0]} ${lang}`);
  }
  // Arabic texts are Arabic, English texts are not.
  for (const s of store.screens) {
    assert.match(s.purpose.ar, /[؀-ۿ]/);
    assert.doesNotMatch(s.purpose.en, /[؀-ۿ]/);
  }
});

test('the schema knows every screen and feature, and each form is a value the part accepts', () => {
  const store = bp.get('store');
  const props = EXT.blueprint.properties;
  assert.deepEqual(props.domain.enum, ['store']);
  assert.deepEqual(props.screens.items.enum, bp.screenIds('store'));
  assert.deepEqual(props.features.items.enum, bp.featureIds('store'));
  const commerce = EXT.site.properties.commerce.properties;
  const account = EXT.account.properties;
  for (const s of store.screens) {
    if (!s.variants) continue;
    const part = s.variants.element === 'commerce' ? commerce[s.variants.part] : account[s.variants.part];
    assert.ok(part, `${s.id}: ${s.variants.element}.${s.variants.part}`);
    for (const [value] of s.variants.values) assert.ok(part.enum.includes(value), `${s.id}: ${value}`);
    assert.ok(s.variants.values.length >= 2, `${s.id} has a choice`);
  }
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

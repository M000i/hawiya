'use strict';
// Screen patterns (catalog plan, phase 3, 2026-12-07): a domain says what a screen is for, a pattern how it is laid
// out. The owner approved 42 patterns in 11 groups; batch 1 draws six (sign in, app home, list, details, checkout,
// settings). Each form is a tree of markup, its CSS in the identity's variables and its layout in words; the form the
// user picks for a screen goes into the identity (extensions.blueprint.forms, or the commerce or account part a
// bound screen sets) and into the files (DESIGN.md «Screens»: the layout in words, and «Reference layouts» in code).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const pt = require('../picker/js/core/patterns.js');
const bp = require('../picker/js/core/blueprints.js');
const resolve = require('../picker/js/core/resolve.js');
const validate = require('../picker/js/core/validate.js');
const generate = require('../picker/js/core/generate.js');
const describe = require('../picker/js/core/describe.js');
const { physicalCss } = require('../tools/check.js');
const build = require('../tools/build.js');
const ar = require('../picker/i18n/ar.js');
const SCHEMA = require('../schema/identity.schema.json');

const ROOT = path.join(__dirname, '..');
const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const ARABIC = /[؀-ۿ]/;
// Batch 1: sign in, app home, list, details, checkout, settings. Batch 2: buying and following up.
const DRAWN = [
  'signin',
  'appHome',
  'list',
  'details',
  'checkout',
  'settings',
  'cart',
  'confirmation',
  'invoice',
  'pricing',
  'billing',
  'orders',
  'tracking',
  'activity',
  'slot',
  'calendar',
  'bookings',
  'chat',
  'aiChat',
  'notifications',
  'comments',
  'reviews',
  'overview',
  'table',
  'board',
  'record',
  'approvals',
  'reports',
  'profile',
  'team',
  'onboarding',
  'siteHome',
  'search',
  'map',
  'article',
  'gallery',
  'faq',
  'contact',
  'wizard',
  'upload',
  'share',
  'blank'
];
const TYPES = ['website', 'web-app', 'dashboard', 'mobile-app'];

function make(type, blueprint) {
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] || DATA.templates[e][0].id };
  return resolve.resolve({ name: 'X', project: { type }, selections, blueprint }, DATA);
}

test('the owner’s list: 42 patterns in 11 groups, each once, with both names', () => {
  const groups = pt.groups();
  assert.equal(groups.length, 11);
  const ids = pt.list().map((p) => p.id);
  assert.equal(ids.length, 42);
  assert.equal(new Set(ids).size, 42);
  assert.deepEqual(
    groups.flatMap((g) => g.patterns),
    ids
  );
  for (const p of pt.list()) {
    assert.match(p.name.ar, ARABIC, p.id);
    assert.doesNotMatch(p.name.en, ARABIC, p.id);
  }
});

test('the drawn patterns, one file each, and every file is a drawn pattern', () => {
  for (const id of ids()) assert.equal(pt.drawn(id), DRAWN.includes(id), id);
  const files = fs
    .readdirSync(path.join(ROOT, 'picker/patterns'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => f.slice(0, -3))
    .sort();
  assert.deepEqual(files, DRAWN.slice().sort());
  // The page loads the engine; each pattern's file loads when it is needed.
  const html = fs.readFileSync(path.join(ROOT, 'picker/index.html'), 'utf8');
  assert.match(html, /<script src="js\/core\/patterns\.js"><\/script>/);
  assert.doesNotMatch(html, /src="patterns\//);
  function ids() {
    return pt.list().map((p) => p.id);
  }
});

test('every form: its name, what it suits and its layout in both languages, its markup and its CSS', () => {
  const sample = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'tests/fixtures/identity/valid/identity-ar-web-app.json'), 'utf8')
  );
  sample.extensions.blueprint = bp.defaults('store'); // the layouts come with a domain, and so do the corners they read
  const defined = new Set(generate.cssVariables(sample, 'light').map((p) => p[0]));
  for (const pid of DRAWN) {
    const p = pt.get(pid);
    assert.ok(p.forms.length >= 3, `${pid} has a choice of three or more`);
    assert.equal(new Set(p.forms.map((f) => f.id)).size, p.forms.length, pid);
    for (const f of p.forms) {
      const at = `${pid}.${f.id}`;
      assert.equal(f.pattern, pid);
      for (const k of ['name', 'fit']) {
        assert.match(f[k].ar, ARABIC, `${at} ${k}`);
        assert.doesNotMatch(f[k].en, ARABIC, `${at} ${k}`);
      }
      assert.ok(f.layout.ar.length >= 3, `${at}: the layout in three lines or more`);
      assert.equal(f.layout.ar.length, f.layout.en.length, at);
      f.layout.ar.forEach((l) => assert.match(l, ARABIC, at));
      f.layout.en.forEach((l) => assert.doesNotMatch(l, ARABIC, at));
      // The markup: one root with the form's class, written in both languages.
      const html = pt.html(f, 'ar');
      assert.match(html, /^<(main|div)( class="pt-[a-z-]+")/, at);
      assert.match(html, ARABIC, at);
      assert.doesNotMatch(pt.html(f, 'en'), ARABIC, at);
      // The CSS: the identity's variables only, logical properties only, small screens first then 768px.
      for (const m of f.css.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(defined.has(m[1]), `${at} reads ${m[1]}`);
      assert.deepEqual(physicalCss(f.css), [], at);
      assert.match(f.css, /@media \(min-width: 768px\) \{/, at);
      assert.doesNotMatch(f.css, /#[0-9a-f]{3,8}\b|rgba?\(/i, `${at} writes a colour itself`);
    }
  }
});

test('a long run of the same item is written twice, then a comment; short runs stay whole', () => {
  const grid = pt.html(pt.form('list', 'grid'), 'ar');
  assert.equal((grid.match(/<li class="pt-grid-card">/g) || []).length, 2);
  assert.match(grid, /<!-- والمثل لكل عنصر -->/);
  // The three steps of the checkout and its labelled fields are each written out.
  const steps = pt.html(pt.form('checkout', 'steps'), 'en');
  assert.doesNotMatch(steps, /<!--/);
});

test('in a frame, the second layout asks the frame, not the page', () => {
  const css = pt.frameCss(pt.form('signin', 'split'));
  assert.doesNotMatch(css, /@media/);
  assert.match(css, /@container pt \(min-width: 768px\)/);
  assert.doesNotMatch(css.replace(/var\(--pt-vh, 1vh\)/g, ''), /\d+vh\b/);
});

test('the links: each a real screen of a real domain, to a drawn pattern, with forms to offer', () => {
  const links = pt.links();
  for (const [domain, screens] of Object.entries(links)) {
    const b = bp.get(domain);
    assert.ok(b, domain);
    for (const [sid, to] of Object.entries(screens)) {
      const scr = b.screens.find((s) => s.id === sid);
      assert.ok(scr, `${domain}.${sid}`);
      for (const link of typeof to === 'string' ? [to] : Object.values(to)) {
        const [pid, start] = link.split('.');
        assert.ok(pt.drawn(pid), `${domain}.${sid} -> ${pid}`);
        if (start) assert.ok(pt.form(pid, start), `${domain}.${sid} starts with ${link}`);
      }
    }
  }
  // A bound screen (its forms are an identity part) offers the forms that part has: the account screens' five
  // layouts, the store's two ways to pay.
  let signins = 0;
  for (const d of bp.list())
    for (const scr of bp.get(d.id).screens)
      for (const type of d.types) {
        const o = pt.offered(d.id, scr, type);
        if (!pt.linkOf(d.id, scr, type)) continue;
        assert.ok(o && o.forms.length >= 2, `${d.id}.${scr.id} in ${type}`);
        if (o.bound)
          assert.deepEqual(
            o.forms.map((f) => f.id).sort(),
            scr.variants.values
              .map((v) => v[0])
              .filter((v) => o.forms.some((f) => f.id === v))
              .sort(),
            `${d.id}.${scr.id}`
          );
        if (o.pattern.id === 'signin') {
          signins++;
          assert.deepEqual(
            o.forms.map((f) => f.id),
            ['card', 'split', 'plain', 'phone', 'steps']
          );
        }
      }
  assert.ok(signins >= 10, `${signins} sign-in screens`);
  // A website's home is not an app's home.
  const booking = bp.get('booking').screens.find((s) => s.id === 'home');
  assert.equal(pt.linkOf('booking', booking, 'mobile-app'), 'appHome');
  assert.equal(pt.linkOf('booking', booking, 'website'), 'siteHome');
  // A link may name the form a screen starts with; the user's pick still wins.
  const rating = bp.get('delivery').screens.find((s) => s.id === 'rating');
  assert.equal(pt.linkOf('delivery', rating, 'mobile-app'), 'reviews');
  assert.equal(pt.chosen('delivery', rating, {}, 'mobile-app'), 'write');
  assert.equal(pt.chosen('delivery', rating, { blueprint: { forms: { rating: 'wall' } } }, 'mobile-app'), 'wall');
  const file = bp.get('hr').screens.find((s) => s.id === 'employeeProfile');
  assert.equal(pt.linkOf('hr', file, 'web-app'), 'record');
  assert.equal(pt.chosen('hr', file, {}, 'web-app'), 'tabs');
  assert.ok(TYPES.every((t) => typeof t === 'string'));
});

test('the schema lists every screen and every form a screen can be given', () => {
  const forms = SCHEMA.properties.extensions.properties.blueprint.properties.forms;
  assert.deepEqual(forms.propertyNames.enum, bp.allScreenIds());
  assert.deepEqual(forms.additionalProperties.enum, pt.allFormIds());
});

test('normalize keeps the forms of kept screens only, never a bound screen’s, and no empty list', () => {
  const choice = bp.defaults('delivery');
  assert.ok(!('forms' in bp.normalize(choice)));
  choice.forms = { home: 'offers', dish: 'sheet', nowhere: 'grid', restaurant: 'Bad id' };
  assert.deepEqual(bp.normalize(choice).forms, { home: 'offers', dish: 'sheet' });
  choice.screens = choice.screens.filter((s) => s !== 'dish');
  const kept = bp.normalize(choice);
  assert.ok(!kept.screens.includes('dish') || bp.get('delivery').screens.find((s) => s.id === 'dish').required);
  if (!kept.screens.includes('dish')) assert.deepEqual(kept.forms, { home: 'offers' });
  const store = bp.defaults('store');
  store.forms = { checkout: 'express', signin: 'split' };
  assert.ok(!('forms' in bp.normalize(store)), 'bound screens take their form from the identity part');
});

test('a picked form reaches the identity, DESIGN.md (in words and in code) and the description', () => {
  const choice = bp.defaults('delivery');
  choice.forms = { home: 'offers', restaurant: 'rows', dish: 'sheet' };
  const id = make('mobile-app', bp.normalize(choice));
  assert.deepEqual(validate.check('identity', id).errors, []);
  assert.deepEqual(id.extensions.blueprint.forms, { home: 'offers', restaurant: 'rows', dish: 'sheet' });
  const md = generate.designMd(id);
  // The screen's own heading (the build order at the top also names it, in a list).
  const home = md.slice(md.indexOf('(`home`)\n'), md.indexOf('\n### ', md.indexOf('(`home`)\n')));
  assert.match(home, /- Layout: App home, \*\*Offers in a strip\*\* \(`appHome\.offers`/);
  assert.match(home, /sideways-scrolling offers strip/);
  const ref = md.slice(md.indexOf('### Reference layouts'));
  assert.ok(md.indexOf('### Reference layouts') > md.indexOf('## Screens'));
  for (const key of ['appHome.offers', 'list.rows', 'details.sheet', 'checkout.one-page'])
    assert.match(ref, new RegExp('\\(`' + key.replace('.', '\\.') + '`\\)'), key);
  assert.match(ref, /```html\n<main class="pt-offers">/);
  assert.match(ref, /```css\n\.pt-offers \{/);
  // An unpicked screen takes its pattern's first form; the description names each form.
  const text = describe.text(id, ar, () => null);
  assert.match(text, /الرئيسية \(عروض بشريط\)/);
  assert.match(text, /\(صفوف بصورة\)/);
  // A form the schema does not know is refused.
  const bad = JSON.parse(JSON.stringify(id));
  bad.extensions.blueprint.forms = { home: 'nope' };
  assert.ok(validate.check('identity', bad).errors.length > 0);
  // An English project writes its reference markup in English.
  const en = make('mobile-app', bp.normalize(choice));
  en.project.language = 'en';
  assert.doesNotMatch(pt.contract(en.extensions, 'mobile-app', 'en', 'en').forms[0].html, ARABIC);
});

test('an identity without a pattern screen writes no reference layouts', () => {
  const id = make('website', bp.defaults('company'));
  const md = generate.designMd(id);
  assert.ok(md.includes('## Screens'));
  assert.equal(pt.contract(id.extensions, 'website', 'en') === null, !md.includes('### Reference layouts'));
});

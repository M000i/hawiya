'use strict';
// Task 2.5 (R-031): the browser storage layer. Nothing saved is lost; nothing read back is used unchecked.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const storage = require('../picker/js/ui/storage.js');
const validate = require('../picker/js/core/validate.js');
const resolve = require('../picker/js/core/resolve.js');
const build = require('../tools/build.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
const KEYS = storage.KEYS;

class FakeStore {
  constructor(entries = {}) {
    this.map = new Map(Object.entries(entries));
    this.fail = null; // (op, key) => Error | null
  }
  getItem(k) {
    const e = this.fail && this.fail('get', k);
    if (e) throw e;
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    const e = this.fail && this.fail('set', k);
    if (e) throw e;
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}
const quota = () => Object.assign(new Error('full'), { name: 'QuotaExceededError', code: 22 });
const security = () => Object.assign(new Error('denied'), { name: 'SecurityError', code: 18 });

function make(store, clock = { t: 1700000000000 }) {
  return storage.create(store, {
    check: (x) => validate.check('identity', x).valid,
    resolve: (c) => resolve.resolve(c, DATA),
    now: () => clock.t
  });
}
function choices(id = 'calm-corporate', name) {
  const ready = DATA.identities.find((i) => i.id === id);
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
  return { name: name || ready.name.ar, selections };
}
const identity = (c) => resolve.resolve(c, DATA);
// An identity rebuilt from old choices, without the parts every identity gained in the catalog plan: in phase 1
// extensions.sizes, and extensions.modes for a mode other than the default; in phase 5 extensions.recipes (the
// chosen parts' code). The rest must be as it was, byte for byte. Those parts are tested in resolve.test.js,
// generate.test.js and tabiq.test.js.
// The deliberate changes to an old identity's fonts since these copies were saved (2026-12-11): a numerals family of
// its own (not the body's Arabic or Latin family) moved from the Arabic place to the Latin place, first in the stack,
// so it draws the digits (B-120); and each role takes the generic fallbacks its fonts template lists for it, such as
// ui-monospace for a fixed-width numerals font (B-071). The old copy gets the same changes, so every other value is
// still compared byte for byte.
const GENERIC_FONTS = ['system-ui', 'sans-serif', 'serif', 'monospace', 'ui-sans-serif', 'ui-serif', 'ui-monospace'];
const b120 = (id) => {
  const f = id.tokens && id.tokens.font;
  if (!f) return id;
  const out = JSON.parse(JSON.stringify(id));
  const n = f.numerals;
  if (n.arabic && n.arabic !== f.body.arabic && n.arabic !== f.body.latin && n.latin === f.body.latin) {
    const moved = { arabic: f.body.arabic, latin: n.arabic, fallback: n.fallback };
    if ('easternArabicDigits' in n) moved.easternArabicDigits = n.easternArabicDigits;
    out.tokens.font.numerals = moved;
  }
  const name = id.selections && id.selections.fonts && id.selections.fonts.template;
  const tpl = DATA.templates.fonts.find((t) => t.id === name);
  if (tpl)
    for (const role of ['heading', 'numerals']) {
      const list = ((tpl.tokens.font[role] || {}).$value || []).filter(
        (x, i, all) => GENERIC_FONTS.includes(x) && all.indexOf(x) === i
      );
      if (list.length) out.tokens.font[role].fallback = list.slice(0, 3);
    }
  return out;
};
const asBefore = (id) => {
  const x = JSON.parse(JSON.stringify(id));
  delete x.extensions.sizes;
  delete x.extensions.modes;
  delete x.extensions.recipes;
  // Phase 8: the motion personality's spring, press and stagger, added to every motion template.
  if (x.extensions.motionSpec) for (const k of ['spring', 'press', 'stagger']) delete x.extensions.motionSpec[k];
  // Phase 9: the scroll story. An older identity has none, and says so once it is built again.
  const sections = x.extensions.site && x.extensions.site.sections;
  if (sections && sections.story === 'none') delete sections.story;
  return x;
};
const savedRaw = (store) => JSON.parse(store.map.get(KEYS.saved));
const backups = (store, key) => [...store.map.keys()].filter((k) => k.startsWith(key + '.unreadable-'));

test('the draft round trip gives back the same choices, and the same identity when rebuilt', () => {
  const store = new FakeStore();
  const s = make(store);
  assert.deepEqual(s.readDraft(), { status: 'none' });
  const c = choices();
  c.selections.colors.overrides = { primary: '#0f766e' };
  c.project = { type: 'dashboard', contrast: 'AAA' };
  c.selections.motion = { template: 'motion-none' };
  c.leaveToAI = ['illustrations'];
  const id = identity(c);
  assert.deepEqual(s.writeDraft(id, undefined, undefined, true), { ok: true }); // the type was chosen
  const back = s.readDraft();
  assert.equal(back.status, 'ok');
  assert.deepEqual(identity(back.choices), id);
});

test('the project type is kept only where the user chose it; what was stored before reads as not chosen', () => {
  const store = new FakeStore();
  const clock = { t: 5000 };
  const s = make(store, clock);
  const c = { ...choices(), project: { type: 'mobile-app', contrast: 'AAA' } };
  const id = identity(c);
  // Draft: with the mark, the type comes back; without it (as every draft before), only the contrast.
  s.writeDraft(id, undefined, undefined, true);
  assert.equal(JSON.parse(store.map.get(KEYS.draft)).typeChosen, true);
  assert.deepEqual(s.readDraft().choices.project, { type: 'mobile-app', contrast: 'AAA' });
  s.writeDraft(id);
  assert.equal('typeChosen' in JSON.parse(store.map.get(KEYS.draft)), false);
  assert.deepEqual(s.readDraft().choices.project, { contrast: 'AAA' });
  assert.equal(identity(s.readDraft().choices).project.type, 'web-app', 'not chosen: the default type');
  // Saved entries: the same.
  const chosen = s.save(id, null, undefined, true);
  clock.t = 6000;
  const plain = s.save(id, null);
  assert.equal(s.open(chosen.id).choices.project.type, 'mobile-app');
  assert.equal(s.open(plain.id).choices.project.type, undefined);
  const raw = savedRaw(store).items;
  assert.deepEqual(
    raw.map((e) => e.typeChosen),
    [true, undefined]
  );
  // A mark that is not exactly true counts as not chosen.
  const d = JSON.parse(store.map.get(KEYS.draft));
  d.typeChosen = 'yes';
  store.setItem(KEYS.draft, JSON.stringify(d));
  assert.equal(s.readDraft().choices.project.type, undefined);
});

test('stored values are never used directly: the identity is rebuilt from its choices', () => {
  const store = new FakeStore();
  const s = make(store);
  const id = identity(choices());
  const tampered = JSON.parse(JSON.stringify(id));
  tampered.tokens.color.light.primary = '#000000'; // still a valid identity, but not what the choices give
  store.setItem(KEYS.draft, JSON.stringify({ format: 1, savedAt: 1, identity: tampered }));
  const back = s.readDraft();
  assert.equal(back.status, 'ok');
  assert.equal(identity(back.choices).tokens.color.light.primary, '#2563eb');
});

test('an unreadable draft is kept aside before it is replaced', () => {
  const cases = {
    'not JSON': '{bad',
    'not the draft format': JSON.stringify({ identity: identity(choices()) }),
    'fails the identity check': JSON.stringify({ format: 1, identity: { ...identity(choices()), name: '<x>' } }),
    'template left the library': JSON.stringify({
      format: 1,
      identity: {
        ...identity(choices()),
        selections: { ...identity(choices()).selections, radius: { template: 'radius-gone' } }
      }
    }),
    '__proto__ inside': JSON.stringify({ format: 1, identity: identity(choices()) }).replace(
      '"selections":{',
      '"selections":{"__proto__":{"template":"x"},'
    )
  };
  for (const [label, raw] of Object.entries(cases)) {
    const store = new FakeStore({ [KEYS.draft]: raw });
    const s = make(store);
    assert.equal(s.readDraft().status, 'unreadable', label);
    assert.deepEqual(s.writeDraft(identity(choices())), { ok: true }, label);
    const kept = backups(store, KEYS.draft);
    assert.equal(kept.length, 1, label);
    assert.equal(store.map.get(kept[0]), raw, `${label}: kept byte for byte`);
    assert.equal(s.readDraft().status, 'ok', label);
    // Once the draft is readable again, later writes keep no more copies.
    s.writeDraft(identity(choices()));
    assert.equal(backups(store, KEYS.draft).length, 1, label);
  }
  assert.equal({}.template, undefined, 'no prototype pollution');
});

test('save, list, open, update, and save as a new copy', () => {
  const store = new FakeStore();
  const clock = { t: 1000 };
  const s = make(store, clock);
  assert.deepEqual(s.list(), []);
  const a = choices('calm-corporate', 'مشروعي');
  const r1 = s.save(identity(a));
  assert.deepEqual(r1, { ok: true, id: (1000).toString(36), created: true, updatedAt: 1000 });
  assert.deepEqual(s.list(), [{ id: r1.id, name: 'مشروعي', updatedAt: 1000, schemaVersion: 1, status: 'ok' }]);
  const opened = s.open(r1.id);
  assert.equal(opened.ok, true);
  assert.deepEqual(identity(opened.choices), identity(a));

  clock.t = 2000;
  const b = { ...a, selections: { ...a.selections, radius: { template: 'radius-round' } } };
  assert.equal(opened.updatedAt, 1000);
  const r2 = s.save(identity(b), r1.id, opened.updatedAt); // the version this page opened (task 3.0b)
  assert.deepEqual(r2, { ok: true, id: r1.id, created: false, updatedAt: 2000 });
  assert.equal(s.list().length, 1);
  assert.equal(s.list()[0].updatedAt, 2000);
  assert.equal(s.open(r1.id).choices.selections.radius.template, 'radius-round');

  const r3 = s.save(identity(b), null);
  assert.equal(r3.created, true);
  assert.notEqual(r3.id, r1.id, 'same clock tick still gives a new id');
  assert.equal(s.list().length, 2);
  assert.deepEqual(s.open('nope'), { ok: false, reason: 'gone' });
});

test('entries in another format version or damaged stay exactly as they were and cannot be opened', () => {
  const good = identity(choices());
  const older = { id: 'old1', name: 'قديمة', updatedAt: 5, identity: { ...good, schemaVersion: 0, legacyField: true } };
  const newer = { id: 'new1', name: 'Newer', updatedAt: 6, identity: { schemaVersion: 2, whatever: [1, 2] } };
  const damaged = [
    { id: 'bad1', name: '<img src=x onerror=alert(1)>', updatedAt: 7, identity: { ...good, name: '' } },
    { id: 'BAD ID', name: 'x', identity: good },
    'just text',
    null,
    {
      id: 'bad2',
      name: 'missing',
      identity: { ...good, selections: { ...good.selections, cards: { template: 'card-gone' } } }
    }
  ];
  const items = [older, newer, ...damaged];
  const raw = JSON.stringify({ format: 1, items });
  const store = new FakeStore({ [KEYS.saved]: raw });
  const s = make(store);
  const listed = s.list();
  assert.deepEqual(
    listed.map((x) => [x.id, x.status]),
    [
      ['old1', 'older'],
      ['new1', 'newer'],
      ['bad1', 'damaged'],
      [null, 'damaged'],
      [null, 'damaged'],
      [null, 'damaged'],
      ['bad2', 'ok']
    ]
  );
  assert.equal(listed[0].schemaVersion, 0);
  assert.deepEqual(s.open('old1'), { ok: false, reason: 'older' });
  assert.deepEqual(s.open('new1'), { ok: false, reason: 'newer' });
  assert.deepEqual(s.open('bad1'), { ok: false, reason: 'damaged' });
  // A current entry whose templates left the library is listed, but explains why it cannot open.
  assert.deepEqual(s.open('bad2'), { ok: false, reason: 'missing' });

  // Saving, even "updating" the older entry's id, never touches them.
  const r = s.save(good, 'old1');
  assert.equal(r.created, true);
  const after = savedRaw(store).items;
  assert.equal(after.length, items.length + 1);
  assert.deepEqual(after.slice(0, items.length), items, 'every earlier entry kept byte for byte, in order');
  s.save(good, 'bad1');
  assert.deepEqual(savedRaw(store).items.slice(0, items.length), items);
});

test('a saved list that cannot be read is kept aside before anything new is written', () => {
  for (const raw of ['[[[', JSON.stringify({ format: 2, items: [] }), JSON.stringify([1, 2]), '"text"']) {
    const store = new FakeStore({ [KEYS.saved]: raw });
    const s = make(store);
    assert.deepEqual(s.list(), []);
    assert.equal(store.map.get(KEYS.saved), raw, 'reading changes nothing');
    assert.equal(s.save(identity(choices())).ok, true);
    const kept = backups(store, KEYS.saved);
    assert.equal(kept.length, 1);
    assert.equal(store.map.get(kept[0]), raw);
    assert.equal(s.list().length, 1);
  }
  // If the copy cannot be made, nothing is replaced.
  const store = new FakeStore({ [KEYS.saved]: '[[[' });
  store.fail = (op, k) => (op === 'set' && k.includes('.unreadable-') ? quota() : null);
  const s = make(store);
  assert.deepEqual(s.save(identity(choices())), { ok: false, reason: 'full' });
  assert.equal(store.map.get(KEYS.saved), '[[[');
  // Two copies made in the same millisecond do not overwrite each other.
  const twice = new FakeStore({ [KEYS.draft]: 'one' });
  const t2 = make(twice, { t: 9 });
  t2.writeDraft(identity(choices()));
  twice.map.set(KEYS.draft, 'two');
  t2.writeDraft(identity(choices()));
  assert.deepEqual(
    backups(twice, KEYS.draft)
      .map((k) => twice.map.get(k))
      .sort(),
    ['one', 'two']
  );
});

test('full storage: the change is refused, and what was saved stays', () => {
  const store = new FakeStore();
  const s = make(store);
  s.writeDraft(identity(choices()));
  s.save(identity(choices()));
  const before = new Map(store.map);
  store.fail = (op) => (op === 'set' ? quota() : null);
  assert.deepEqual(s.writeDraft(identity(choices('warm-friendly'))), { ok: false, reason: 'full' });
  assert.deepEqual(s.save(identity(choices('warm-friendly'))), { ok: false, reason: 'full' });
  assert.equal(s.available(), false);
  assert.deepEqual(store.map, before);
  assert.equal(s.readDraft().status, 'ok');
});

test('no storage, or storage that throws on every call: nothing breaks', () => {
  for (const store of [null, Object.assign(new FakeStore(), { fail: () => security() })]) {
    const s = make(store);
    assert.equal(s.available(), false);
    assert.deepEqual(s.readDraft(), { status: 'none' });
    assert.deepEqual(s.writeDraft(identity(choices())), { ok: false, reason: 'unavailable' });
    assert.deepEqual(s.list(), []);
    assert.deepEqual(s.save(identity(choices())), { ok: false, reason: 'unavailable' });
    assert.deepEqual(s.open('x'), { ok: false, reason: 'gone' });
  }
});

test('choicesOf copies, so editing the choices never changes the identity they came from', () => {
  const c = choices();
  c.selections.colors.overrides = { primary: '#111111' };
  const id = identity(c);
  const back = storage.choicesOf(id);
  back.selections.colors.overrides.primary = '#222222';
  back.leaveToAI.push('x');
  assert.equal(id.selections.colors.overrides.primary, '#111111');
  assert.deepEqual(id.leaveToAI, []);
});

test('review fixes: failed reads never lead to overwrites; checked names; opened entry; unreadable list', () => {
  // A read that fails is not "nothing stored".
  const store = new FakeStore();
  const s = make(store);
  s.save(identity(choices('calm-corporate', 'one')));
  s.writeDraft(identity(choices()));
  const before = new Map(store.map);
  store.fail = (op) => (op === 'get' ? security() : null);
  assert.deepEqual(s.save(identity(choices('calm-corporate', 'two'))), { ok: false, reason: 'unavailable' });
  assert.deepEqual(s.writeDraft(identity(choices('warm-friendly'))), { ok: false, reason: 'unavailable' });
  assert.deepEqual(store.map, before);
  assert.equal(s.listUnreadable(), false, 'a failed read is not an unreadable list');
  store.fail = null;

  // The list shows the checked identity's name; a label beside it cannot change what is shown.
  const good = identity(choices('calm-corporate', 'Real'));
  const raw = JSON.stringify({
    format: 1,
    items: [
      { id: 'a1', name: 'Fake', identity: good },
      { id: 'b2', name: 'Bad‮eman‬' + 'x'.repeat(200), identity: { schemaVersion: 0 } }
    ]
  });
  const s2 = make(new FakeStore({ [KEYS.saved]: raw }));
  const listed = s2.list();
  assert.equal(listed[0].name, 'Real');
  assert.equal(listed[1].name, 'Bademan' + 'x'.repeat(73));

  // The draft remembers which saved entry it was opened from (a valid id only).
  const s3store = new FakeStore();
  const s3 = make(s3store);
  s3.writeDraft(identity(choices()), 'abc123');
  assert.equal(s3.readDraft().openedId, 'abc123');
  s3.writeDraft(identity(choices()), '<bad id>');
  assert.equal('openedId' in s3.readDraft(), false);

  // An unreadable list is reported until it has been kept aside.
  const s4store = new FakeStore({ [KEYS.saved]: JSON.stringify({ format: 2, items: [{ id: 'x' }] }) });
  const s4 = make(s4store);
  assert.equal(s4.listUnreadable(), true);
  s4.save(identity(choices()));
  assert.equal(s4.listUnreadable(), false);
});

/* ---------- task 3.0b (CHG-1, R-101): a draft per project from the save server; saved identities shared ---------- */

function makeFor(store, project) {
  return storage.create(store, {
    check: (x) => validate.check('identity', x).valid,
    resolve: (c) => resolve.resolve(c, DATA),
    now: () => 1700000000000,
    project
  });
}
const A = '0123456789abcdef';
const B = 'fedcba9876543210';

test('3.0b: each project keeps its own draft; the saved identities are one list for all', () => {
  const store = new FakeStore();
  const a = makeFor(store, A);
  const b = makeFor(store, B);
  assert.equal(a.writeDraft(identity(choices('warm-friendly'))).ok, true);
  assert.equal(b.readDraft().status, 'none', 'project B does not see project A’s draft');
  assert.equal(a.readDraft().choices.selections.buttons.template, 'button-soft');
  assert.deepEqual(a.draftSelections().buttons, { template: 'button-soft' });
  assert.deepEqual(b.draftSelections(), {});
  assert.ok(store.map.has(KEYS.draft + '.' + A));
  assert.equal(store.map.has(KEYS.draft), false, 'the general draft is not written');
  // Saved in project A, listed in project B.
  const saved = a.save(identity(choices('warm-friendly', 'Shared')));
  assert.equal(saved.ok, true);
  assert.deepEqual(
    b.list().map((i) => i.name),
    ['Shared']
  );
  assert.equal(b.open(saved.id).ok, true);
});

test('3.0b: the old general draft is never read, replaced or deleted from a project page', () => {
  const store = new FakeStore();
  const general = make(store);
  general.writeDraft(identity(choices('warm-friendly')));
  const before = store.map.get(KEYS.draft);
  const a = makeFor(store, A);
  assert.equal(a.readDraft().status, 'none', 'another project’s (or the file page’s) draft is not opened here');
  a.writeDraft(identity(choices()));
  assert.equal(store.map.get(KEYS.draft), before);
  assert.equal(general.readDraft().choices.selections.buttons.template, 'button-soft');
});

test('3.0b: an unreadable project draft is kept aside under its own name; other drafts are untouched', () => {
  const store = new FakeStore({ [KEYS.draft + '.' + A]: '{not json', [KEYS.draft + '.' + B]: 'b' });
  const a = makeFor(store, A);
  assert.equal(a.readDraft().status, 'unreadable');
  assert.equal(a.writeDraft(identity(choices())).ok, true);
  const kept = [...store.map.keys()].filter((k) => k.startsWith(KEYS.draft + '.' + A + '.unreadable-'));
  assert.equal(kept.length, 1);
  assert.equal(store.map.get(kept[0]), '{not json');
  assert.equal(store.map.get(KEYS.draft + '.' + B), 'b');
});

test('3.0b: a project id that is not 16 lowercase hex digits is not used as a key', () => {
  for (const bad of ['', 'ABCDEF0123456789', '0123', '../hawiya.saved', 'saved', null, 7]) {
    const store = new FakeStore();
    makeFor(store, bad).writeDraft(identity(choices()));
    assert.deepEqual([...store.map.keys()], [KEYS.draft], String(bad));
  }
});

test('3.0b review: an entry changed since this page opened it is never replaced; the new version is a copy', () => {
  const store = new FakeStore();
  const clock = { t: 1700000000000 };
  const mk = (project) =>
    storage.create(store, {
      check: (x) => validate.check('identity', x).valid,
      resolve: (c) => resolve.resolve(c, DATA),
      now: () => clock.t,
      project
    });
  const a = mk(A);
  const b = mk(B);
  // Project A saves "Brand" and its draft remembers it.
  const first = a.save(identity(choices('calm-corporate', 'Brand')));
  a.writeDraft(identity(choices('calm-corporate', 'Brand')), first.id, first.updatedAt);
  // Later, project B opens it, changes it and saves over it (it knows the right version).
  clock.t += 1000;
  const opened = b.open(first.id);
  assert.equal(opened.updatedAt, first.updatedAt);
  const fromB = b.save(identity(choices('warm-friendly', 'Brand')), first.id, opened.updatedAt);
  assert.deepEqual([fromB.created, fromB.conflict], [false, undefined]);
  // Back in project A: its draft still points at the old version; Save keeps B's and adds a copy.
  clock.t += 1000;
  const d = a.readDraft();
  assert.deepEqual([d.openedId, d.openedAt], [first.id, first.updatedAt]);
  const fromA = a.save(identity(choices('calm-corporate', 'Brand')), d.openedId, d.openedAt);
  assert.deepEqual([fromA.ok, fromA.created, fromA.conflict], [true, true, true]);
  assert.notEqual(fromA.id, first.id);
  const items = savedRaw(store).items;
  assert.equal(items.length, 2);
  assert.equal(items.find((i) => i.id === first.id).identity.selections.buttons.template, 'button-soft');
  // With the right version, Save updates in place, again and again.
  const again = a.save(identity(choices('calm-corporate', 'Brand 2')), fromA.id, fromA.updatedAt);
  assert.deepEqual([again.id, again.created, again.conflict], [fromA.id, false, undefined]);
  // An older draft that never recorded the version (before this change) gets a copy too.
  const legacy = a.save(identity(choices('calm-corporate', 'Brand 3')), fromA.id);
  assert.deepEqual([legacy.created, legacy.conflict], [true, true]);
});

test('3.0b review: from the save server without a valid project id, a draft of its own, never the general one', () => {
  const store = new FakeStore();
  makeFor(store, 'unknown').writeDraft(identity(choices()));
  assert.deepEqual([...store.map.keys()], [KEYS.draft + '.unknown']);
});

/* ---------- add-on elements (status colors): data saved before they existed ---------- */

// A draft and two saved identities written by the page before the status element was added (made with the code
// and library of commit 19a8b6a): no selections.status, nothing about status in autoFilled.
const BEFORE = require('./fixtures/storage/before-status.json');
// The add-on elements, in element order: what such old data is now filled with automatically.
const ADDONS = [
  'status',
  'motion',
  'inputs',
  'alerts',
  'locale',
  'account',
  'chart-colors',
  'charts',
  'kpi',
  'header',
  'footer',
  'site-extras',
  'hero',
  'sections',
  'commerce',
  'mobile-shell',
  'app-icon',
  'app-flows',
  'web-shell',
  'data-table',
  'desktop-shell',
  'ext-shell',
  'ext-pages'
];
// The charts elements (add-ons batch 4) and the defaults older data is built with (filled automatically, nothing in
// its files).
const CHARTS = ['chart-colors', 'charts', 'kpi'];
const CHART_DEFAULTS = {
  'chart-colors': { template: 'chart-brand' },
  charts: { template: 'charts-clean' },
  kpi: { template: 'kpi-plain' }
};
// The website elements (add-ons batch 5), the same way; and every element added after the account screens, in
// element order, with the defaults older data takes.
// (The first screen and the ready sections, part B, came after them: data from before part A has none of them either.)
const SITE = ['header', 'footer', 'site-extras', 'hero', 'sections', 'commerce'];
const SITE_DEFAULTS = {
  header: { template: 'header-classic' },
  footer: { template: 'footer-columns' },
  'site-extras': { template: 'extras-simple' },
  hero: { template: 'hero-split' },
  sections: { template: 'sections-simple' },
  commerce: { template: 'commerce-classic' }
};
// The mobile app elements (add-ons batch 6) came after them all: older data has none of them either (part B's app
// flows came after part A's shell and icon).
const APP = ['mobile-shell', 'app-icon', 'app-flows'];
const APP_DEFAULTS = {
  'mobile-shell': { template: 'shell-ios' },
  'app-icon': { template: 'icon-gradient' },
  'app-flows': { template: 'flows-standard' }
};
// The web app elements (add-ons batch 7) came after those: older data has none of them either.
const WEB = ['web-shell', 'data-table'];
const WEB_DEFAULTS = { 'web-shell': { template: 'webshell-calm' }, 'data-table': { template: 'table-lined' } };
// The desktop app shell (add-ons batch 7, part B1) came after those.
const DESK = ['desktop-shell'];
const DESK_DEFAULTS = { 'desktop-shell': { template: 'deskshell-mac' } };
// The browser extension's look and pages (add-ons batch 8) came after those.
const EXT = ['ext-shell', 'ext-pages'];
const EXT_DEFAULTS = { 'ext-shell': { template: 'extshell-standard' }, 'ext-pages': { template: 'extpages-medium' } };
const LATER = [...CHARTS, ...SITE, ...APP, ...WEB, ...DESK, ...EXT];
const LATER_DEFAULTS = {
  ...CHART_DEFAULTS,
  ...SITE_DEFAULTS,
  ...APP_DEFAULTS,
  ...WEB_DEFAULTS,
  ...DESK_DEFAULTS,
  ...EXT_DEFAULTS
};
// Extensions without the form fields and alerts styles (components.input and .alert), which only identities made
// after those elements carry.
function withoutAddonComponents(extensions) {
  const components = { ...extensions.components };
  delete components.input;
  delete components.alert;
  return { ...extensions, components };
}
const bundle = require('../picker/js/core/bundle.js');
const oldIdentities = () => [
  JSON.parse(BEFORE[KEYS.draft]).identity,
  ...JSON.parse(BEFORE[KEYS.saved]).items.map((i) => i.identity)
];

test('add-ons: the fixture really is from before the status element', () => {
  for (const id of oldIdentities()) {
    assert.equal(validate.check('identity', id).valid, true, id.name);
    assert.equal('status' in id.selections, false, id.name);
    assert.equal(id.autoFilled.includes('status'), false, id.name);
  }
});

test('add-ons: an old draft still opens, with the default status, named in the choices and filled automatically', () => {
  const store = new FakeStore(BEFORE);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const old = oldIdentities()[0];
  assert.deepEqual(d.choices.selections.status, { template: resolve.DEFAULTS.status });
  // Its motion level ("none") is now its motion template, and is no longer carried separately.
  assert.deepEqual(d.choices.selections.motion, { template: 'motion-none' });
  assert.equal('motion' in d.choices, false);
  // What it listed before, then the add-ons.
  assert.deepEqual(d.choices.autoFilled, [...old.autoFilled, ...ADDONS]);
  const rebuilt = asBefore(identity(d.choices));
  // The same colors, and every other value, byte for byte; only the new choices, the motion values and the form
  // fields and alerts styles (their defaults) are added.
  assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens));
  const { motionSpec, ...extensions } = rebuilt.extensions;
  assert.equal(JSON.stringify(withoutAddonComponents(extensions)), JSON.stringify(old.extensions));
  assert.deepEqual(
    [extensions.components.input, extensions.components.alert],
    [resolve.DEFAULTS.inputs, resolve.DEFAULTS.alerts]
  );
  assert.deepEqual(motionSpec.duration, { fast: 0, base: 0, slow: 0 });
  assert.equal(JSON.stringify(rebuilt.project), JSON.stringify(old.project));
  assert.deepEqual(rebuilt.selections, {
    ...old.selections,
    status: { template: 'status-classic' },
    motion: { template: 'motion-none' },
    inputs: { template: 'input-outline' },
    alerts: { template: 'alert-edge' },
    locale: { template: 'locale-sa-modern' },
    account: { template: 'account-card' },
    ...LATER_DEFAULTS
  });
  assert.deepEqual(rebuilt.autoFilled, [...old.autoFilled, ...ADDONS]);
  // Nothing in storage was changed by reading it.
  assert.equal(store.map.get(KEYS.draft), BEFORE[KEYS.draft]);
});

test('add-ons: old saved identities are listed and open; their rebuilt files keep the same colors and styles', () => {
  const store = new FakeStore(BEFORE);
  const s = make(store);
  assert.deepEqual(
    s.list().map((i) => [i.id, i.status]),
    [
      ['old1', 'ok'],
      ['old2', 'ok']
    ]
  );
  const saved = JSON.parse(BEFORE[KEYS.saved]).items;
  for (const item of saved) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    const rebuilt = asBefore(identity(r.choices));
    const old = item.identity;
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), item.id);
    // The CSS and the style guide come from the tokens and settings only: byte-identical to the old identity's,
    // apart from the motion variables its motion template now adds (the same level as before).
    assert.equal(rebuilt.extensions.motion, old.extensions.motion, item.id);
    const { motionSpec, ...extensions } = rebuilt.extensions;
    assert.ok(motionSpec, item.id);
    const now = bundle.build({ ...rebuilt, extensions: withoutAddonComponents(extensions) }).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html']) assert.equal(now[f], before[f], `${item.id} ${f}`);
    assert.match(bundle.build(rebuilt).files['tokens.css'], /--motion-duration-base: \d+ms;/);
    assert.ok(rebuilt.autoFilled.includes('status'), item.id);
    assert.ok(rebuilt.autoFilled.includes('motion'), item.id);
  }
  assert.equal(store.map.get(KEYS.saved), BEFORE[KEYS.saved]);
});

test('add-ons: saving an opened old identity writes the status choice; the next read keeps it as it is', () => {
  const store = new FakeStore(BEFORE);
  const s = make(store);
  const r = s.open('old2');
  const rebuilt = asBefore(identity(r.choices));
  const saved = s.save(rebuilt, 'old2', r.updatedAt);
  assert.equal(saved.ok, true);
  const back = s.open('old2');
  assert.deepEqual(back.choices.selections.status, { template: 'status-classic' });
  assert.equal(back.choices.autoFilled.filter((e) => e === 'status').length, 1, 'listed once');
  assert.deepEqual(asBefore(identity(back.choices)), rebuilt);
});

/* ---------- the motion element: data saved with a motion level only (choices.motion) ---------- */

// A draft and two saved identities written by the page of commit 6892f81 (before the motion element): the draft and
// the first saved entry have the level "strong", the second "medium"; no selections.motion.
const BEFORE_MOTION = require('./fixtures/storage/before-motion.json');
const motionItems = () => JSON.parse(BEFORE_MOTION[KEYS.saved]).items;

test('motion: the fixture really is from before the motion element', () => {
  const draft = JSON.parse(BEFORE_MOTION[KEYS.draft]).identity;
  const levels = [draft, ...motionItems().map((i) => i.identity)].map((id) => {
    assert.equal(validate.check('identity', id).valid, true, id.name);
    assert.equal('motion' in id.selections, false, id.name);
    assert.equal('motionSpec' in id.extensions, false, id.name);
    return id.extensions.motion;
  });
  assert.deepEqual(levels, ['strong', 'strong', 'medium']);
});

test('motion: a saved "strong" reopens as motion-strong (never the default), and so does the draft', () => {
  const store = new FakeStore(BEFORE_MOTION);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  assert.deepEqual(d.choices.selections.motion, { template: 'motion-strong' });
  assert.equal('motion' in d.choices, false, 'the level is carried once, by its template');
  assert.equal(identity(d.choices).extensions.motion, 'strong');
  for (const [item, level] of motionItems().map((i, n) => [i, ['strong', 'medium'][n]])) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    assert.deepEqual(r.choices.selections.motion, { template: `motion-${level}` });
    const rebuilt = asBefore(identity(r.choices));
    assert.equal(rebuilt.extensions.motion, level);
    // Everything else as it was: colors and the other settings.
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(item.identity.tokens));
    const { motionSpec, ...extensions } = rebuilt.extensions;
    assert.equal(JSON.stringify(withoutAddonComponents(extensions)), JSON.stringify(item.identity.extensions));
    assert.ok(motionSpec.duration.base > 0);
    // Saved again, it keeps its motion template, and the next read gives the same identity.
    assert.equal(s.save(rebuilt, item.id, r.updatedAt).ok, true);
    const back = s.open(item.id);
    assert.deepEqual(back.choices.selections.motion, { template: `motion-${level}` });
    assert.equal('motion' in back.choices, false);
    assert.deepEqual(asBefore(identity(back.choices)), rebuilt);
  }
  // Reading never changed the draft.
  assert.equal(store.map.get(KEYS.draft), BEFORE_MOTION[KEYS.draft]);
});

/* ---------- form fields and alerts: data saved before those elements ---------- */

// A draft and two saved identities written by the page of commit 8391d87 (before the inputs and alerts elements):
// no selections.inputs or .alerts, no components.input or .alert. The draft has its own primary color, AAA and
// motion-strong; the first saved entry an adjusted radius, the second its own status style and a project type.
const BEFORE_INPUTS = require('./fixtures/storage/before-inputs.json');
const inputsItems = () => JSON.parse(BEFORE_INPUTS[KEYS.saved]).items;
const inputsDraft = () => JSON.parse(BEFORE_INPUTS[KEYS.draft]).identity;

test('inputs and alerts: the fixture really is from before those elements', () => {
  for (const id of [inputsDraft(), ...inputsItems().map((i) => i.identity)]) {
    assert.equal(validate.check('identity', id).valid, true, id.name);
    for (const e of ['inputs', 'alerts']) {
      assert.equal(e in id.selections, false, `${id.name} ${e}`);
      assert.equal(id.autoFilled.includes(e), false, `${id.name} ${e}`);
    }
    assert.deepEqual(Object.keys(id.extensions.components), ['button', 'card'], id.name);
    assert.ok(id.extensions.motionSpec, `${id.name}: made after the motion element`);
  }
});

test('inputs and alerts: an old draft and old saved identities open with the defaults, filled automatically, and keep their files', () => {
  const store = new FakeStore(BEFORE_INPUTS);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(inputsDraft())]];
  for (const item of inputsItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    assert.deepEqual(choices.selections.inputs, { template: resolve.DEFAULTS.inputs }, old.name);
    assert.deepEqual(choices.selections.alerts, { template: resolve.DEFAULTS.alerts }, old.name);
    assert.deepEqual(
      choices.autoFilled,
      [...old.autoFilled, 'inputs', 'alerts', 'locale', 'account', ...LATER],
      old.name
    );
    const rebuilt = asBefore(identity(choices));
    // Every value as it was, byte for byte (its motion and status included); only the two styles are added.
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.project), JSON.stringify(old.project), old.name);
    assert.equal(JSON.stringify(withoutAddonComponents(rebuilt.extensions)), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(rebuilt.selections, {
      ...old.selections,
      inputs: { template: 'input-outline' },
      alerts: { template: 'alert-edge' },
      locale: { template: 'locale-sa-modern' },
      account: { template: 'account-card' },
      ...LATER_DEFAULTS
    });
    // The exported CSS and style guide are the same files; DESIGN.md only gains the line naming the two styles.
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const added = now['DESIGN.md'].split('\n').filter((l) => !before['DESIGN.md'].split('\n').includes(l));
    assert.deepEqual(
      added.filter((l) => /style: `/.test(l)),
      ['- Form field style: `input-outline`. Alert and toast style: `alert-edge`.']
    );
  }
  // Reading changed nothing in storage.
  assert.equal(store.map.get(KEYS.draft), BEFORE_INPUTS[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_INPUTS[KEYS.saved]);
});

test('inputs and alerts: an opened old identity saved again keeps the defaults once; the next read gives the same identity', () => {
  const store = new FakeStore(BEFORE_INPUTS);
  const s = make(store);
  for (const item of inputsItems()) {
    const r = s.open(item.id);
    const rebuilt = asBefore(identity(r.choices));
    // (The second entry's project type was chosen: it is saved as chosen again.)
    const typeChosen = Boolean(r.choices.project && r.choices.project.type);
    assert.equal(s.save(rebuilt, item.id, r.updatedAt, typeChosen).ok, true, item.id);
    const back = s.open(item.id);
    assert.deepEqual(back.choices.selections.inputs, { template: 'input-outline' });
    assert.equal(back.choices.autoFilled.filter((e) => e === 'alerts').length, 1, 'listed once');
    assert.deepEqual(asBefore(identity(back.choices)), rebuilt);
  }
});

/* ---------- numbers, dates and currency: data saved before the locale element ---------- */

// A draft and three saved identities written by the page of commit faf640f (before the locale element), whose
// numerals and calendar are adjustments of the direction: the draft and the first entry Eastern Arabic digits with
// the Hijri calendar (Umm al-Qura), the second Western digits with the Hijri calendar (no locale template holds that
// pair), the third Eastern Arabic digits with the Gregorian calendar. No selections.locale, no currency, phone or
// address.
const BEFORE_LOCALE = require('./fixtures/storage/before-locale.json');
const localeItems = () => JSON.parse(BEFORE_LOCALE[KEYS.saved]).items;
const localeDraft = () => JSON.parse(BEFORE_LOCALE[KEYS.draft]).identity;
// What each one is built with now: the locale template that holds its numerals and calendar (resolve.legacyLocale).
const LEGACY_LOCALE = {
  'arab islamic-umalqura': { template: 'locale-sa-classic' },
  'latn islamic-umalqura': { template: 'locale-sa-modern', overrides: { calendar: 'islamic-umalqura' } },
  'arab gregory': { template: 'locale-arab' }
};
const pairOf = (id) => `${id.extensions.numerals} ${id.extensions.calendar}`;

test('locale: the fixture really is from before the locale element', () => {
  const all = [localeDraft(), ...localeItems().map((i) => i.identity)];
  assert.deepEqual(all.map(pairOf), [
    'arab islamic-umalqura',
    'arab islamic-umalqura',
    'latn islamic-umalqura',
    'arab gregory'
  ]);
  for (const id of all) {
    assert.equal(validate.check('identity', id).valid, true, id.name);
    assert.equal('locale' in id.selections, false, id.name);
    assert.equal(id.autoFilled.includes('locale'), false, id.name);
    for (const k of ['currency', 'phone', 'address']) assert.equal(k in id.extensions, false, `${id.name} ${k}`);
    assert.ok(id.selections.direction.overrides, `${id.name}: its numbers are the direction's adjustments`);
    assert.deepEqual(Object.keys(id.extensions.components), ['button', 'card', 'input', 'alert'], id.name);
  }
});

test('locale: an old draft and old saved identities reopen with the same numerals and calendar, and the same files', () => {
  const store = new FakeStore(BEFORE_LOCALE);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(localeDraft())]];
  for (const item of localeItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    // The locale stays out of the choices; the direction keeps its adjustments.
    assert.equal('locale' in choices.selections, false, old.name);
    assert.deepEqual(choices.selections.direction, old.selections.direction, old.name);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, 'locale', 'account', ...LATER], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal(pairOf(rebuilt), pairOf(old), old.name);
    // Every value as it was, byte for byte: no currency, phone or address is added.
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.project), JSON.stringify(old.project), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    // Only the locale it is built with is named (filled automatically), as batch 1 named its add-ons.
    assert.deepEqual(
      rebuilt.selections,
      {
        ...old.selections,
        locale: LEGACY_LOCALE[pairOf(old)],
        account: { template: 'account-card' },
        ...LATER_DEFAULTS
      },
      old.name
    );
    assert.deepEqual(rebuilt.autoFilled, [...old.autoFilled, 'locale', 'account', ...LATER], old.name);
    // The exported files: the CSS and the style guide byte for byte; DESIGN.md differs only in the line that lists
    // what was filled automatically; identity.json and the copy of the identity in tokens.json only in the
    // selections and that list.
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const tokens = JSON.parse(now['tokens.json']);
    Object.assign(tokens.$extensions.hawiya, { selections: old.selections, autoFilled: old.autoFilled });
    assert.equal(JSON.stringify(tokens, null, 2) + '\n', before['tokens.json'], `${old.name} tokens.json`);
    // (An identity that listed nothing gains that line; one that did has the locale at its end.)
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    const gone = lines(before['DESIGN.md']).filter((l) => !lines(now['DESIGN.md']).includes(l));
    assert.deepEqual(
      added,
      [
        `- Filled in automatically (refine freely, keep the tokens): ${[...old.autoFilled, 'locale', 'account', ...LATER].map((e) => '`' + e + '`').join(', ')}.`
      ],
      old.name
    );
    assert.ok(
      gone.every((l) => l.startsWith('- Filled in automatically')),
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /## Locale|riyal/i, old.name);
    const json = JSON.parse(now['identity.json']);
    assert.deepEqual(
      { ...json, selections: old.selections, autoFilled: old.autoFilled },
      JSON.parse(before['identity.json'])
    );
  }
  // Reading changed nothing in storage.
  assert.equal(store.map.get(KEYS.draft), BEFORE_LOCALE[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_LOCALE[KEYS.saved]);
});

test('locale: an opened old identity saved again keeps its numbers and gains nothing; the next read is the same', () => {
  const store = new FakeStore(BEFORE_LOCALE);
  const s = make(store);
  for (const item of localeItems()) {
    const r = s.open(item.id);
    const rebuilt = asBefore(identity(r.choices));
    const typeChosen = Boolean(r.choices.project && r.choices.project.type);
    assert.equal(s.save(rebuilt, item.id, r.updatedAt, typeChosen).ok, true, item.id);
    const back = s.open(item.id);
    // Stored now with the locale named, but still without its new parts: it stays out of the choices.
    assert.equal('locale' in back.choices.selections, false, item.id);
    assert.equal(back.choices.autoFilled.filter((e) => e === 'locale').length, 1, 'listed once');
    assert.deepEqual(asBefore(identity(back.choices)), rebuilt);
  }
});

test('locale: once a locale is chosen it is kept, with its five parts, through save and open', () => {
  const store = new FakeStore(BEFORE_LOCALE);
  const s = make(store);
  const r = s.open('lc1');
  const c = r.choices;
  // What the page does when a locale is chosen: the direction's older numerals and calendar go with it.
  c.selections.locale = { template: 'locale-sa-official' };
  delete c.selections.direction.overrides;
  const chosen = identity(c);
  assert.deepEqual(
    ['numerals', 'calendar', 'currency', 'phone', 'address'].map((k) => chosen.extensions[k]),
    ['arab', 'both', 'symbol', 'local', 'full']
  );
  assert.equal(s.save(chosen, 'lc1', r.updatedAt).ok, true);
  const back = s.open('lc1');
  assert.deepEqual(back.choices.selections.locale, { template: 'locale-sa-official' });
  assert.deepEqual(identity(back.choices), chosen);
});

/* ---------- account screens: data saved before the account element ---------- */

// A draft and three saved identities written by the page of commit a198b95 (before the account screens element):
// the draft a mobile app with the Gulf locale, the first entry a website with the official Saudi locale and its type
// chosen, the second an English web app with an adjusted locale and two elements filled automatically, the third one
// whose numbers still follow its direction (no locale of its own). No selections.account, no extensions.account.
const BEFORE_ACCOUNT = require('./fixtures/storage/before-account.json');
const accountItems = () => JSON.parse(BEFORE_ACCOUNT[KEYS.saved]).items;
const accountDraft = () => JSON.parse(BEFORE_ACCOUNT[KEYS.draft]).identity;

test('account: the fixture really is from before the account screens element', () => {
  const all = [accountDraft(), ...accountItems().map((i) => i.identity)];
  assert.equal(all.length, 4);
  for (const id of all) {
    assert.equal(validate.check('identity', id).valid, true, id.name);
    assert.equal('account' in id.selections, false, id.name);
    assert.equal(id.autoFilled.includes('account'), false, id.name);
    assert.equal('account' in id.extensions, false, id.name);
  }
  // Three with a locale of their own, one whose numbers follow its direction.
  assert.deepEqual(
    all.map((id) => 'currency' in id.extensions),
    [true, true, true, false]
  );
});

test('account: an old draft and old saved identities reopen unchanged, with no account screens in their files', () => {
  const store = new FakeStore(BEFORE_ACCOUNT);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(accountDraft())]];
  for (const item of accountItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    // The account screens stay out of the choices: the rebuild takes the default, filled automatically.
    assert.equal('account' in choices.selections, false, old.name);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, 'account', ...LATER], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal('account' in rebuilt.extensions, false, old.name);
    // Every value as it was, byte for byte.
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.project), JSON.stringify(old.project), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(
      rebuilt.selections,
      { ...old.selections, account: { template: 'account-card' }, ...LATER_DEFAULTS },
      old.name
    );
    assert.deepEqual(rebuilt.autoFilled, [...old.autoFilled, 'account', ...LATER], old.name);
    // The exported files: the CSS and the style guide byte for byte; DESIGN.md only in the line that lists what was
    // filled automatically; identity.json and tokens.json only in the selections and that list.
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    const gone = lines(before['DESIGN.md']).filter((l) => !lines(now['DESIGN.md']).includes(l));
    assert.deepEqual(
      added,
      [
        `- Filled in automatically (refine freely, keep the tokens): ${[...old.autoFilled, 'account', ...LATER].map((e) => '`' + e + '`').join(', ')}.`
      ],
      old.name
    );
    assert.ok(
      gone.every((l) => l.startsWith('- Filled in automatically')),
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /Account screens/, old.name);
    const tokens = JSON.parse(now['tokens.json']);
    Object.assign(tokens.$extensions.hawiya, { selections: old.selections, autoFilled: old.autoFilled });
    assert.equal(JSON.stringify(tokens, null, 2) + '\n', before['tokens.json'], `${old.name} tokens.json`);
    const json = JSON.parse(now['identity.json']);
    assert.deepEqual(
      { ...json, selections: old.selections, autoFilled: old.autoFilled },
      JSON.parse(before['identity.json'])
    );
  }
  // Reading changed nothing in storage.
  assert.equal(store.map.get(KEYS.draft), BEFORE_ACCOUNT[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_ACCOUNT[KEYS.saved]);
});

test('account: an opened old identity saved again gains nothing; the next read is the same', () => {
  const store = new FakeStore(BEFORE_ACCOUNT);
  const s = make(store);
  for (const item of accountItems()) {
    const r = s.open(item.id);
    const rebuilt = asBefore(identity(r.choices));
    const typeChosen = Boolean(r.choices.project && r.choices.project.type);
    assert.equal(s.save(rebuilt, item.id, r.updatedAt, typeChosen).ok, true, item.id);
    const back = s.open(item.id);
    // Stored now with the default named, but without account screens of its own: it stays out of the choices.
    assert.equal('account' in back.choices.selections, false, item.id);
    assert.equal(back.choices.autoFilled.filter((e) => e === 'account').length, 1, 'listed once');
    assert.deepEqual(asBefore(identity(back.choices)), rebuilt);
    assert.equal('account' in identity(back.choices).extensions, false, item.id);
  }
});

test('account: once account screens are chosen they are kept, with their parts, through save and open', () => {
  const store = new FakeStore(BEFORE_ACCOUNT);
  const s = make(store);
  const r = s.open('ac1');
  const c = r.choices;
  c.selections.account = { template: 'account-phone', overrides: { providers: 'google,nafath', signup: 'full' } };
  const chosen = identity(c);
  assert.deepEqual(chosen.extensions.account, {
    layout: 'phone',
    method: 'otp',
    providers: ['google', 'nafath'],
    signup: 'full'
  });
  assert.equal(s.save(chosen, 'ac1', r.updatedAt, true).ok, true);
  const back = s.open('ac1');
  assert.deepEqual(back.choices.selections.account, c.selections.account);
  assert.deepEqual(identity(back.choices), chosen);
});

/* ---------- charts: data saved before the charts elements (add-ons batch 4) ---------- */

// A draft and three saved identities written by the page of commit ecdbf3a (before chart colors, the chart and number
// style and number cards): the draft a dashboard at AAA with account screens chosen, the first entry an English web app
// with an adjusted primary and two elements filled automatically, the second a dashboard whose numbers follow its
// direction and that has no account screens (locale and account filled automatically), the third an Arabic dashboard
// with the official locale and phone-first account screens. No chart-colors, charts or kpi anywhere.
const BEFORE_CHARTS = require('./fixtures/storage/before-charts.json');
const chartItems = () => JSON.parse(BEFORE_CHARTS[KEYS.saved]).items;
const chartDraft = () => JSON.parse(BEFORE_CHARTS[KEYS.draft]).identity;

test('charts: the fixture really is from before the charts elements', () => {
  const all = [chartDraft(), ...chartItems().map((i) => i.identity)];
  assert.equal(all.length, 4);
  for (const id of all) {
    assert.equal(validate.check('identity', id).valid, true, id.name);
    for (const e of CHARTS) {
      assert.equal(e in id.selections, false, `${id.name} ${e}`);
      assert.equal(id.autoFilled.includes(e), false, `${id.name} ${e}`);
    }
    assert.equal('chart' in id.extensions, false, id.name);
    assert.equal('kpi' in id.extensions.components, false, id.name);
  }
  assert.deepEqual(
    all.map((id) => [id.project.type, 'account' in id.extensions]),
    [
      ['dashboard', true],
      ['web-app', true],
      ['dashboard', false],
      ['dashboard', true]
    ]
  );
});

test('charts: an old draft and old saved identities reopen unchanged, with no charts in their files', () => {
  const store = new FakeStore(BEFORE_CHARTS);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(chartDraft())]];
  for (const item of chartItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    // The three stay out of the choices: the rebuild takes the defaults, filled automatically.
    for (const e of CHARTS) assert.equal(e in choices.selections, false, `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, ...LATER], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal('chart' in rebuilt.extensions, false, old.name);
    // Every value as it was, byte for byte.
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.project), JSON.stringify(old.project), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(rebuilt.selections, { ...old.selections, ...LATER_DEFAULTS }, old.name);
    assert.deepEqual(rebuilt.autoFilled, [...old.autoFilled, ...LATER], old.name);
    // The exported files: the CSS and the style guide byte for byte; DESIGN.md only in the line that lists what was
    // filled automatically; identity.json and tokens.json only in the selections and that list.
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    const gone = lines(before['DESIGN.md']).filter((l) => !lines(now['DESIGN.md']).includes(l));
    assert.deepEqual(
      added,
      [
        `- Filled in automatically (refine freely, keep the tokens): ${[...old.autoFilled, ...LATER].map((e) => '`' + e + '`').join(', ')}.`
      ],
      old.name
    );
    assert.ok(
      gone.every((l) => l.startsWith('- Filled in automatically')),
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /## Charts/, old.name);
    const tokens = JSON.parse(now['tokens.json']);
    Object.assign(tokens.$extensions.hawiya, { selections: old.selections, autoFilled: old.autoFilled });
    assert.equal(JSON.stringify(tokens, null, 2) + '\n', before['tokens.json'], `${old.name} tokens.json`);
    const json = JSON.parse(now['identity.json']);
    assert.deepEqual(
      { ...json, selections: old.selections, autoFilled: old.autoFilled },
      JSON.parse(before['identity.json'])
    );
  }
  // Reading changed nothing in storage.
  assert.equal(store.map.get(KEYS.draft), BEFORE_CHARTS[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_CHARTS[KEYS.saved]);
});

test('charts: an opened old identity saved again gains nothing; the next read is the same', () => {
  const store = new FakeStore(BEFORE_CHARTS);
  const s = make(store);
  for (const item of chartItems()) {
    const r = s.open(item.id);
    const rebuilt = asBefore(identity(r.choices));
    const typeChosen = Boolean(r.choices.project && r.choices.project.type);
    assert.equal(s.save(rebuilt, item.id, r.updatedAt, typeChosen).ok, true, item.id);
    const back = s.open(item.id);
    for (const e of CHARTS) {
      assert.equal(e in back.choices.selections, false, `${item.id} ${e}`);
      assert.equal(back.choices.autoFilled.filter((x) => x === e).length, 1, `${e} listed once`);
    }
    assert.deepEqual(asBefore(identity(back.choices)), rebuilt);
    assert.equal('chart' in identity(back.choices).extensions, false, item.id);
  }
});

test('charts: each one chosen is kept, with its parts, through save and open; the others stay out', () => {
  const store = new FakeStore(BEFORE_CHARTS);
  const s = make(store);
  const id = chartItems()[0].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections.charts = { template: 'charts-technical', overrides: { numbers: 'compact' } };
  c.selections.kpi = { template: 'kpi-split' };
  const chosen = identity(c);
  assert.deepEqual(Object.keys(chosen.extensions.chart), ['style']);
  assert.equal(chosen.extensions.chart.style.numbers, 'compact');
  assert.equal(chosen.extensions.components.kpi, 'kpi-split');
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  let back = s.open(id);
  assert.deepEqual(back.choices.selections.charts, c.selections.charts);
  assert.deepEqual(back.choices.selections.kpi, c.selections.kpi);
  assert.equal('chart-colors' in back.choices.selections, false);
  assert.deepEqual(identity(back.choices), chosen);
  // Then the colors too.
  back.choices.selections['chart-colors'] = { template: 'chart-desert' };
  const all = identity(back.choices);
  assert.deepEqual(Object.keys(all.extensions.chart), ['colors', 'style']);
  assert.equal(s.save(all, id, back.updatedAt, true).ok, true);
  back = s.open(id);
  assert.deepEqual(back.choices.selections['chart-colors'], { template: 'chart-desert' });
  assert.deepEqual(identity(back.choices), all);
});

/* ---------- websites, part A (add-ons batch 5): data saved before the header, footer and site extras ---------- */

// A draft and three saved identities written by the page with the code and library of commit 0133395 (before the
// website elements): a store, a landing page, a blog made before the charts too, and a company site with an adjusted
// account screen. No header, footer or site extras anywhere.
const BEFORE_SITE = require('./fixtures/storage/before-site.json');
const siteItems = () => JSON.parse(BEFORE_SITE[KEYS.saved]).items;
const siteDraft = () => JSON.parse(BEFORE_SITE[KEYS.draft]).identity;

test('websites: the fixture really is from before the website elements', () => {
  const all = [siteDraft(), ...siteItems().map((i) => i.identity)];
  assert.equal(all.length, 4);
  for (const id of all) {
    assert.equal(validate.check('identity', id).valid, true, id.name);
    for (const e of SITE) {
      assert.equal(e in id.selections, false, `${id.name} ${e}`);
      assert.equal(id.autoFilled.includes(e), false, `${id.name} ${e}`);
    }
    assert.equal('site' in id.extensions, false, id.name);
    assert.equal('header' in id.extensions.components, false, id.name);
    assert.equal('footer' in id.extensions.components, false, id.name);
  }
  assert.deepEqual(
    all.map((id) => [id.project.type, 'chart' in id.extensions]),
    [
      ['website', true],
      ['landing', true],
      ['website', false],
      ['website', true]
    ]
  );
});

test('websites: an old draft and old saved identities reopen unchanged, with nothing of the three in their files', () => {
  const store = new FakeStore(BEFORE_SITE);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(siteDraft())]];
  for (const item of siteItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    // The three stay out of the choices: the rebuild takes the defaults, filled automatically.
    for (const e of SITE) assert.equal(e in choices.selections, false, `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, ...SITE, ...APP, ...WEB, ...DESK, ...EXT], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal('site' in rebuilt.extensions, false, old.name);
    // Every value as it was, byte for byte.
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.project), JSON.stringify(old.project), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(
      rebuilt.selections,
      { ...old.selections, ...SITE_DEFAULTS, ...APP_DEFAULTS, ...WEB_DEFAULTS, ...DESK_DEFAULTS, ...EXT_DEFAULTS },
      old.name
    );
    assert.deepEqual(rebuilt.autoFilled, [...old.autoFilled, ...SITE, ...APP, ...WEB, ...DESK, ...EXT], old.name);
    // The exported files: the CSS and the style guide byte for byte; DESIGN.md only in the line that lists what was
    // filled automatically; identity.json and tokens.json only in the selections and that list.
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    const gone = lines(before['DESIGN.md']).filter((l) => !lines(now['DESIGN.md']).includes(l));
    assert.deepEqual(
      added,
      [
        `- Filled in automatically (refine freely, keep the tokens): ${[...old.autoFilled, ...SITE, ...APP, ...WEB, ...DESK, ...EXT].map((e) => '`' + e + '`').join(', ')}.`
      ],
      old.name
    );
    assert.ok(
      gone.every((l) => l.startsWith('- Filled in automatically')),
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /## Header|## Footer|## Site extras|hw-header|hw-footer/, old.name);
    const tokens = JSON.parse(now['tokens.json']);
    Object.assign(tokens.$extensions.hawiya, { selections: old.selections, autoFilled: old.autoFilled });
    assert.equal(JSON.stringify(tokens, null, 2) + '\n', before['tokens.json'], `${old.name} tokens.json`);
    const json = JSON.parse(now['identity.json']);
    assert.deepEqual(
      { ...json, selections: old.selections, autoFilled: old.autoFilled },
      JSON.parse(before['identity.json'])
    );
  }
  // Reading changed nothing in storage.
  assert.equal(store.map.get(KEYS.draft), BEFORE_SITE[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_SITE[KEYS.saved]);
});

test('websites: an opened old identity saved again gains nothing; the next read is the same', () => {
  const store = new FakeStore(BEFORE_SITE);
  const s = make(store);
  for (const item of siteItems()) {
    const r = s.open(item.id);
    const rebuilt = asBefore(identity(r.choices));
    const typeChosen = Boolean(r.choices.project && r.choices.project.type);
    assert.equal(s.save(rebuilt, item.id, r.updatedAt, typeChosen).ok, true, item.id);
    const back = s.open(item.id);
    for (const e of SITE) {
      assert.equal(e in back.choices.selections, false, `${item.id} ${e}`);
      assert.equal(back.choices.autoFilled.filter((x) => x === e).length, 1, `${e} listed once`);
    }
    assert.deepEqual(asBefore(identity(back.choices)), rebuilt);
    assert.equal('site' in identity(back.choices).extensions, false, item.id);
  }
});

test('websites: each one chosen is kept, with its parts, through save and open; the others stay out', () => {
  const store = new FakeStore(BEFORE_SITE);
  const s = make(store);
  const id = siteItems()[0].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections['site-extras'] = { template: 'extras-saudi-store', overrides: { 'to-top': 'none' } };
  c.selections.footer = { template: 'footer-trust' };
  const chosen = identity(c);
  assert.deepEqual(Object.keys(chosen.extensions.site), ['extras']);
  assert.equal(chosen.extensions.site.extras.toTop, 'none');
  assert.equal(chosen.extensions.components.footer, 'footer-trust');
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  let back = s.open(id);
  assert.deepEqual(back.choices.selections['site-extras'], c.selections['site-extras']);
  assert.deepEqual(back.choices.selections.footer, c.selections.footer);
  assert.equal('header' in back.choices.selections, false);
  assert.deepEqual(identity(back.choices), chosen);
  // Then the header too, with its behavior adjusted.
  back.choices.selections.header = { template: 'header-pill', overrides: { sticky: 'hide-on-scroll' } };
  const all = identity(back.choices);
  assert.deepEqual(Object.keys(all.extensions.site), ['header', 'extras']);
  assert.deepEqual(all.extensions.site.header, { sticky: 'hide-on-scroll', mobileMenu: 'sheet' });
  assert.equal(s.save(all, id, back.updatedAt, true).ok, true);
  back = s.open(id);
  assert.deepEqual(back.choices.selections.header, {
    template: 'header-pill',
    overrides: { sticky: 'hide-on-scroll' }
  });
  assert.deepEqual(identity(back.choices), all);
});

/* ---------- websites, part B (add-ons batch 5): the first screen and the ready sections ---------- */

// A draft and two saved identities written by the page after part A, before part B (made with the code and library
// of commit 1ea9cdb): they chose the header, the footer and the site extras, and have no hero nor sections.
const BEFORE_HERO = require('./fixtures/storage/before-hero.json');
const heroItems = () => JSON.parse(BEFORE_HERO[KEYS.saved]).items;
const heroDraft = () => JSON.parse(BEFORE_HERO[KEYS.draft]).identity;
const PART_B = ['hero', 'sections'];
const PART_B_DEFAULTS = { hero: { template: 'hero-split' }, sections: { template: 'sections-simple' } };
// (The store and payment, part C, came after them: data from before part B has none of it either.)
const PART_C_DEFAULTS = { commerce: { template: 'commerce-classic' } };

test('websites part B: the fixture really is from after part A and before part B', () => {
  const all = [heroDraft(), ...heroItems().map((i) => i.identity)];
  assert.equal(all.length, 3);
  for (const id of all) {
    for (const e of PART_B) {
      assert.equal(e in id.selections, false, `${id.name} ${e}`);
      assert.equal(id.autoFilled.includes(e), false, `${id.name} ${e}`);
    }
    // Part A is there: the header's parts and the extras.
    assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras'], id.name);
    assert.equal(typeof id.extensions.components.header, 'string', id.name);
  }
});

test('websites part B: an old draft and old saved identities reopen unchanged, with no hero nor sections', () => {
  const store = new FakeStore(BEFORE_HERO);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(heroDraft())]];
  for (const item of heroItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    for (const e of PART_B) assert.equal(e in choices.selections, false, `${old.name} ${e}`);
    // Part A's choices stay as they were.
    for (const e of ['header', 'footer', 'site-extras'])
      assert.deepEqual(choices.selections[e], old.selections[e], `${old.name} ${e}`);
    assert.deepEqual(
      choices.autoFilled,
      [...old.autoFilled, ...PART_B, 'commerce', ...APP, ...WEB, ...DESK, ...EXT],
      old.name
    );
    const rebuilt = asBefore(identity(choices));
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(Object.keys(rebuilt.extensions.site), ['header', 'extras'], old.name);
    assert.deepEqual(
      rebuilt.selections,
      {
        ...old.selections,
        ...PART_B_DEFAULTS,
        ...PART_C_DEFAULTS,
        ...APP_DEFAULTS,
        ...WEB_DEFAULTS,
        ...DESK_DEFAULTS,
        ...EXT_DEFAULTS
      },
      old.name
    );
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    assert.deepEqual(
      added.filter((l) => !l.startsWith('- Filled in automatically') && !l.startsWith('Motion personality:')),
      [],
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /First screen|Ready sections|hw-hero|hw-sec/, old.name);
  }
  assert.equal(store.map.get(KEYS.draft), BEFORE_HERO[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_HERO[KEYS.saved]);
});

test('websites part B: each one chosen is kept with its parts through save and open; the other stays out', () => {
  const store = new FakeStore(BEFORE_HERO);
  const s = make(store);
  const id = heroItems()[0].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections.hero = { template: 'hero-overlay', overrides: { cta: 'two' } };
  const chosen = identity(c);
  assert.deepEqual(Object.keys(chosen.extensions.site), ['header', 'extras', 'hero']);
  assert.deepEqual(chosen.extensions.site.hero, {
    layout: 'overlay',
    align: 'start',
    media: 'shapes',
    cta: 'two',
    trust: 'none'
  });
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  let back = s.open(id);
  assert.deepEqual(back.choices.selections.hero, c.selections.hero);
  assert.equal('sections' in back.choices.selections, false);
  assert.deepEqual(identity(back.choices), chosen);
  back.choices.selections.sections = { template: 'sections-bold', overrides: { 'exit-offer': 'none' } };
  const all = identity(back.choices);
  assert.deepEqual(Object.keys(all.extensions.site), ['header', 'extras', 'hero', 'sections']);
  assert.equal(all.extensions.site.sections.exitOffer, 'none');
  assert.equal(all.extensions.site.sections.compare, 'before-after');
  assert.equal(s.save(all, id, back.updatedAt, true).ok, true);
  back = s.open(id);
  assert.deepEqual(back.choices.selections.sections, {
    template: 'sections-bold',
    overrides: { 'exit-offer': 'none' }
  });
  assert.deepEqual(identity(back.choices), all);
});

/* ---------- websites, part C (add-ons batch 5): the store and payment ---------- */

// A draft and two saved identities written by the page after part B, before part C (made with the code and library
// of commit 881bfd9): they chose the header, the footer, the site extras, the first screen and the ready sections, and
// have no store and payment.
const BEFORE_COMMERCE = require('./fixtures/storage/before-commerce.json');
const commerceItems = () => JSON.parse(BEFORE_COMMERCE[KEYS.saved]).items;
const commerceDraft = () => JSON.parse(BEFORE_COMMERCE[KEYS.draft]).identity;

test('websites part C: the fixture really is from after part B and before part C', () => {
  const all = [commerceDraft(), ...commerceItems().map((i) => i.identity)];
  assert.equal(all.length, 3);
  for (const id of all) {
    assert.equal('commerce' in id.selections, false, id.name);
    assert.equal(id.autoFilled.includes('commerce'), false, id.name);
    // Parts A and B are there.
    assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras', 'hero', 'sections'], id.name);
  }
});

test('websites part C: an old draft and old saved identities reopen unchanged, with no store and payment', () => {
  const store = new FakeStore(BEFORE_COMMERCE);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(commerceDraft())]];
  for (const item of commerceItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    assert.equal('commerce' in choices.selections, false, old.name);
    for (const e of ['header', 'footer', 'site-extras', 'hero', 'sections'])
      assert.deepEqual(choices.selections[e], old.selections[e], `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, 'commerce', ...APP, ...WEB, ...DESK, ...EXT], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(
      rebuilt.selections,
      { ...old.selections, ...PART_C_DEFAULTS, ...APP_DEFAULTS, ...WEB_DEFAULTS, ...DESK_DEFAULTS, ...EXT_DEFAULTS },
      old.name
    );
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    assert.deepEqual(
      added.filter((l) => !l.startsWith('- Filled in automatically') && !l.startsWith('Motion personality:')),
      [],
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /Store and payment|hw-invoice|ZATCA/, old.name);
  }
  assert.equal(store.map.get(KEYS.draft), BEFORE_COMMERCE[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_COMMERCE[KEYS.saved]);
});

test('websites part C: the store and payment chosen is kept with its parts and its list through save and open', () => {
  const store = new FakeStore(BEFORE_COMMERCE);
  const s = make(store);
  const id = commerceItems()[0].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections.commerce = { template: 'commerce-boutique', overrides: { payments: 'mada,cod', checkout: 'one-page' } };
  const chosen = identity(c);
  assert.deepEqual(Object.keys(chosen.extensions.site), ['header', 'extras', 'hero', 'sections', 'commerce']);
  assert.deepEqual(chosen.extensions.site.commerce, {
    productCard: 'overlay',
    rating: 'stars',
    cart: 'drawer',
    checkout: 'one-page',
    payments: ['mada', 'cod'],
    installments: 'tamara',
    invoice: 'vat'
  });
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  const back = s.open(id);
  assert.deepEqual(back.choices.selections.commerce, c.selections.commerce);
  assert.deepEqual(identity(back.choices), chosen);
});

/* ---------- mobile apps (add-ons batch 6): the app shell and the app icon ---------- */

// A draft and two saved identities written by the page after the store and payment, before the mobile app elements
// (made with the code and library of commit 9b57d11): they chose every website element, and have no app shell nor
// app icon.
const BEFORE_APP = require('./fixtures/storage/before-app.json');
const appItems = () => JSON.parse(BEFORE_APP[KEYS.saved]).items;
const appDraft = () => JSON.parse(BEFORE_APP[KEYS.draft]).identity;

test('mobile apps: the fixture really is from after the store and payment and before the app elements', () => {
  const all = [appDraft(), ...appItems().map((i) => i.identity)];
  assert.equal(all.length, 3);
  for (const id of all) {
    for (const e of APP) {
      assert.equal(e in id.selections, false, `${id.name} ${e}`);
      assert.equal(id.autoFilled.includes(e), false, `${id.name} ${e}`);
    }
    assert.equal('app' in id.extensions, false, id.name);
    assert.deepEqual(Object.keys(id.extensions.site), ['header', 'extras', 'hero', 'sections', 'commerce'], id.name);
  }
  // The draft changed its store's cart: its adjustment must come back as it was.
  assert.deepEqual(appDraft().selections.commerce, { template: 'commerce-saudi', overrides: { cart: 'page' } });
});

test('mobile apps: an old draft and old saved identities reopen unchanged, with no app shell nor app icon', () => {
  const store = new FakeStore(BEFORE_APP);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(appDraft())]];
  for (const item of appItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    for (const e of APP) assert.equal(e in choices.selections, false, `${old.name} ${e}`);
    for (const e of SITE) assert.deepEqual(choices.selections[e], old.selections[e], `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, ...APP, ...WEB, ...DESK, ...EXT], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(
      rebuilt.selections,
      { ...old.selections, ...APP_DEFAULTS, ...WEB_DEFAULTS, ...DESK_DEFAULTS, ...EXT_DEFAULTS },
      old.name
    );
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    assert.deepEqual(
      added.filter((l) => !l.startsWith('- Filled in automatically') && !l.startsWith('Motion personality:')),
      [],
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /Mobile shell|App icon|\.md-|ctx\.app/, old.name);
  }
  assert.equal(store.map.get(KEYS.draft), BEFORE_APP[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_APP[KEYS.saved]);
});

test('mobile apps: the app shell and the app icon chosen are kept with their parts through save and open', () => {
  const store = new FakeStore(BEFORE_APP);
  const s = make(store);
  const id = appItems()[1].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections['mobile-shell'] = { template: 'shell-android', overrides: { nav: 'drawer', touch: '44' } };
  c.selections['app-icon'] = { template: 'icon-letter', overrides: { splash: 'shapes' } };
  const chosen = identity(c);
  assert.deepEqual(
    Object.keys(chosen.extensions)
      .filter((k) => k !== 'modes' && k !== 'recipes')
      .slice(-4),
    ['site', 'app', 'sizes', 'rtl']
  );
  assert.deepEqual(chosen.extensions.app, {
    shell: {
      platform: 'android',
      nav: 'drawer',
      header: 'inline',
      sheet: 'half',
      list: 'plain',
      swipe: 'on',
      refresh: 'on',
      haptics: 'rich',
      touch: '44'
    },
    icon: { icon: 'letter', splash: 'shapes', notification: 'rich', glyph: 'check' }
  });
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  const back = s.open(id);
  assert.deepEqual(back.choices.selections['mobile-shell'], c.selections['mobile-shell']);
  assert.deepEqual(back.choices.selections['app-icon'], c.selections['app-icon']);
  assert.deepEqual(identity(back.choices), chosen);
  // An identity that chose only the icon reopens with the shell still out of its choices.
  const one = s.open(appItems()[0].id).choices;
  one.selections['app-icon'] = { template: 'icon-outline' };
  const onlyIcon = identity(one);
  assert.equal(s.save(onlyIcon, appItems()[0].id, s.open(appItems()[0].id).updatedAt, true).ok, true);
  const again = s.open(appItems()[0].id).choices;
  assert.equal('mobile-shell' in again.selections, false);
  assert.deepEqual(again.selections['app-icon'], { template: 'icon-outline' });
});

/* ---------- mobile apps part B (add-ons batch 6): the app flows ---------- */

// A draft and two saved identities written by the page after part A (made with the code and library of commit
// cc0e084): mobile apps that chose the app shell or the app icon, and have no app flows.
const BEFORE_FLOWS = require('./fixtures/storage/before-flows.json');
const flowItems = () => JSON.parse(BEFORE_FLOWS[KEYS.saved]).items;
const flowDraft = () => JSON.parse(BEFORE_FLOWS[KEYS.draft]).identity;

test('mobile apps part B: the fixture really is from after the app shell and icon, before the app flows', () => {
  const all = [flowDraft(), ...flowItems().map((i) => i.identity)];
  assert.equal(all.length, 3);
  for (const id of all) {
    assert.equal('app-flows' in id.selections, false, id.name);
    assert.equal(id.autoFilled.includes('app-flows'), false, id.name);
    assert.deepEqual(Object.keys(id.extensions.app), ['shell', 'icon'], id.name);
    assert.equal(id.project.type, 'mobile-app', id.name);
  }
  // The draft adjusted its shell's navigation: it must come back as it was.
  assert.deepEqual(flowDraft().selections['mobile-shell'], { template: 'shell-android', overrides: { nav: 'drawer' } });
});

test('mobile apps part B: an old draft and old saved identities reopen unchanged, with no app flows', () => {
  const store = new FakeStore(BEFORE_FLOWS);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(flowDraft())]];
  for (const item of flowItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    assert.equal('app-flows' in choices.selections, false, old.name);
    for (const e of ['mobile-shell', 'app-icon'])
      assert.deepEqual(choices.selections[e], old.selections[e], `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, 'app-flows', ...WEB, ...DESK, ...EXT], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(
      rebuilt.selections,
      {
        ...old.selections,
        'app-flows': { template: 'flows-standard' },
        ...WEB_DEFAULTS,
        ...DESK_DEFAULTS,
        ...EXT_DEFAULTS
      },
      old.name
    );
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    assert.deepEqual(
      added.filter((l) => !l.startsWith('- Filled in automatically') && !l.startsWith('Motion personality:')),
      [],
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /App flows|paywall|Paywall/, old.name);
  }
  assert.equal(store.map.get(KEYS.draft), BEFORE_FLOWS[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_FLOWS[KEYS.saved]);
});

test('mobile apps part B: the app flows chosen are kept with their parts through save and open', () => {
  const store = new FakeStore(BEFORE_FLOWS);
  const s = make(store);
  const id = flowItems()[1].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections['app-flows'] = { template: 'flows-premium', overrides: { offline: 'screen', update: 'forced' } };
  const chosen = identity(c);
  assert.deepEqual(
    Object.keys(chosen.extensions)
      .filter((k) => k !== 'modes' && k !== 'recipes')
      .slice(-4),
    ['site', 'app', 'sizes', 'rtl']
  );
  assert.deepEqual(Object.keys(chosen.extensions.app), ['shell', 'icon', 'flows']);
  assert.deepEqual(chosen.extensions.app.flows, {
    welcome: 'video',
    permissions: 'pre-prompt',
    biometric: 'face',
    paywall: 'compare',
    rating: 'stars',
    offline: 'screen',
    update: 'forced'
  });
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  const back = s.open(id);
  assert.deepEqual(back.choices.selections['app-flows'], c.selections['app-flows']);
  assert.deepEqual(identity(back.choices), chosen);
});

/* ---------- web apps (add-ons batch 7, part A1): the web app shell and data tables ---------- */

// A draft and two saved identities written by the page after batch 6 (made with the code and library of commit
// da621cd): web apps, one mobile shell adjusted, one number cards and one app flows chosen; no web app shell, no data
// tables.
const BEFORE_WEB = require('./fixtures/storage/before-webapp.json');
const webItems = () => JSON.parse(BEFORE_WEB[KEYS.saved]).items;
const webDraft = () => JSON.parse(BEFORE_WEB[KEYS.draft]).identity;

test('web apps: the fixture really is from after the mobile apps, before the web app shell and data tables', () => {
  const all = [webDraft(), ...webItems().map((i) => i.identity)];
  assert.equal(all.length, 3);
  for (const id of all) {
    for (const e of WEB) {
      assert.equal(e in id.selections, false, `${id.name} ${e}`);
      assert.equal(id.autoFilled.includes(e), false, `${id.name} ${e}`);
    }
    assert.equal('webApp' in id.extensions, false, id.name);
    assert.equal('table' in id.extensions.components, false, id.name);
    assert.ok('app-flows' in id.selections, id.name);
    assert.equal(id.project.type, 'web-app', id.name);
  }
  // The draft adjusted its mobile shell's navigation: it must come back as it was.
  assert.deepEqual(webDraft().selections['mobile-shell'], { template: 'shell-android', overrides: { nav: 'drawer' } });
});

test('web apps: an old draft and old saved identities reopen unchanged, with no web app shell nor data tables', () => {
  const store = new FakeStore(BEFORE_WEB);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(webDraft())]];
  for (const item of webItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    for (const e of WEB) assert.equal(e in choices.selections, false, `${old.name} ${e}`);
    for (const e of ['mobile-shell', 'kpi', 'app-flows'])
      assert.deepEqual(choices.selections[e], old.selections[e], `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, ...WEB, ...DESK, ...EXT], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(
      rebuilt.selections,
      { ...old.selections, ...WEB_DEFAULTS, ...DESK_DEFAULTS, ...EXT_DEFAULTS },
      old.name
    );
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    assert.deepEqual(
      added.filter((l) => !l.startsWith('- Filled in automatically') && !l.startsWith('Motion personality:')),
      [],
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /## Web app|Command palette|Data tables/, old.name);
  }
  // Nothing is upgraded in storage until the user saves again.
  assert.equal(store.map.get(KEYS.draft), BEFORE_WEB[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_WEB[KEYS.saved]);
});

test('web apps: the web app shell and data tables chosen are kept with their parts through save and open', () => {
  const store = new FakeStore(BEFORE_WEB);
  const s = make(store);
  const id = webItems()[1].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections['web-shell'] = { template: 'webshell-pro', overrides: { sidebar: 'top', save: 'manual' } };
  c.selections['data-table'] = { template: 'table-zebra-soft' };
  const chosen = identity(c);
  assert.deepEqual(
    Object.keys(chosen.extensions)
      .filter((k) => k !== 'modes' && k !== 'recipes')
      .slice(-4),
    ['app', 'webApp', 'sizes', 'rtl']
  );
  assert.deepEqual(chosen.extensions.webApp.shell, {
    sidebar: 'top',
    topbar: 'search',
    density: 'compact',
    palette: 'on',
    shortcuts: 'on',
    notifications: 'panel',
    save: 'manual',
    undo: 'toast',
    offline: 'banner'
  });
  assert.equal(chosen.extensions.components.table, 'table-zebra-soft');
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  const back = s.open(id);
  assert.deepEqual(back.choices.selections['web-shell'], c.selections['web-shell']);
  assert.deepEqual(back.choices.selections['data-table'], c.selections['data-table']);
  assert.deepEqual(identity(back.choices), chosen);
  // Only one of the two chosen: the other stays out of the reopened choices.
  const only = JSON.parse(JSON.stringify(c));
  delete only.selections['web-shell'];
  const onlyTable = identity(only);
  assert.deepEqual(onlyTable.extensions.webApp, { table: { phone: 'cards', stickyFirst: false } });
  assert.equal(s.save(onlyTable, id, s.open(id).updatedAt, true).ok, true);
  const again = s.open(id);
  assert.equal('web-shell' in again.choices.selections, false);
  assert.deepEqual(again.choices.selections['data-table'], { template: 'table-zebra-soft' });
});

/* ---------- desktop apps (add-ons batch 7, part B1): the desktop app shell ---------- */

// A draft and two saved identities written by the page after part A of batch 7 (made with the code and library of
// commit b392dfa): a desktop app draft with its web app shell adjusted, one data tables template and one mobile shell
// adjusted; no desktop app shell.
const BEFORE_DESK = require('./fixtures/storage/before-desktop.json');
const deskItems = () => JSON.parse(BEFORE_DESK[KEYS.saved]).items;
const deskDraft = () => JSON.parse(BEFORE_DESK[KEYS.draft]).identity;

test('desktop apps: the fixture really is from after the web apps, before the desktop app shell', () => {
  const all = [deskDraft(), ...deskItems().map((i) => i.identity)];
  assert.equal(all.length, 3);
  for (const id of all) {
    assert.equal('desktop-shell' in id.selections, false, id.name);
    assert.equal(id.autoFilled.includes('desktop-shell'), false, id.name);
    assert.equal('desktopApp' in id.extensions, false, id.name);
    assert.ok('webApp' in id.extensions, id.name);
  }
  assert.equal(deskDraft().project.type, 'desktop-app');
  assert.deepEqual(deskDraft().selections['web-shell'], { template: 'webshell-pro', overrides: { sidebar: 'top' } });
});

test('desktop apps: an old draft and old saved identities reopen unchanged, with no desktop app shell', () => {
  const store = new FakeStore(BEFORE_DESK);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(deskDraft())]];
  for (const item of deskItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    assert.equal('desktop-shell' in choices.selections, false, old.name);
    for (const e of ['web-shell', 'data-table', 'mobile-shell'])
      assert.deepEqual(choices.selections[e], old.selections[e], `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, ...DESK, ...EXT], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(rebuilt.selections, { ...old.selections, ...DESK_DEFAULTS, ...EXT_DEFAULTS }, old.name);
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    assert.deepEqual(
      added.filter((l) => !l.startsWith('- Filled in automatically') && !l.startsWith('Motion personality:')),
      [],
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /## Desktop app/, old.name);
  }
  // Nothing is upgraded in storage until the user saves again.
  assert.equal(store.map.get(KEYS.draft), BEFORE_DESK[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_DESK[KEYS.saved]);
});

test('desktop apps: the desktop app shell chosen is kept with its parts through save and open', () => {
  const store = new FakeStore(BEFORE_DESK);
  const s = make(store);
  const id = deskItems()[0].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections['desktop-shell'] = { template: 'deskshell-windows', overrides: { tray: 'none', density: 'compact' } };
  const chosen = identity(c);
  assert.deepEqual(
    Object.keys(chosen.extensions)
      .filter((k) => k !== 'modes' && k !== 'recipes')
      .slice(-4),
    ['webApp', 'desktopApp', 'sizes', 'rtl']
  );
  assert.deepEqual(chosen.extensions.desktopApp.shell, {
    platform: 'windows',
    window: 'unified',
    sidebar: 'translucent',
    toolbar: 'labels',
    statusbar: 'on',
    tabs: 'on',
    density: 'compact',
    tray: 'none',
    badge: 'on',
    notify: 'banner'
  });
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  const back = s.open(id);
  assert.deepEqual(back.choices.selections['desktop-shell'], c.selections['desktop-shell']);
  assert.deepEqual(identity(back.choices), chosen);
  assert.match(bundle.build(chosen).files['DESIGN.md'], /## Desktop app/);
});

/* ---------- browser extensions (add-ons batch 8): the extension's look and pages ---------- */

// A draft and two saved identities written by the page after batch 7 (made with the code and library of commit
// 336ffb2): a browser extension draft with its desktop app shell adjusted, one web app shell and one data tables
// template chosen; no look nor pages for an extension.
const BEFORE_EXT = require('./fixtures/storage/before-extension.json');
const extItems = () => JSON.parse(BEFORE_EXT[KEYS.saved]).items;
const extDraft = () => JSON.parse(BEFORE_EXT[KEYS.draft]).identity;

test('browser extensions: the fixture really is from after the desktop apps, before the extension elements', () => {
  const all = [extDraft(), ...extItems().map((i) => i.identity)];
  assert.equal(all.length, 3);
  for (const id of all) {
    for (const e of EXT) {
      assert.equal(e in id.selections, false, `${id.name} ${e}`);
      assert.equal(id.autoFilled.includes(e), false, `${id.name} ${e}`);
    }
    assert.equal('browserExt' in id.extensions, false, id.name);
    assert.ok('desktopApp' in id.extensions, id.name);
  }
  assert.equal(extDraft().project.type, 'browser-extension');
  assert.deepEqual(extDraft().selections['desktop-shell'], {
    template: 'deskshell-windows',
    overrides: { tray: 'none' }
  });
});

test('browser extensions: an old draft and old saved identities reopen unchanged, with no extension look nor pages', () => {
  const store = new FakeStore(BEFORE_EXT);
  const s = make(store);
  const d = s.readDraft();
  assert.equal(d.status, 'ok');
  const entries = [[d.choices, b120(extDraft())]];
  for (const item of extItems()) {
    const r = s.open(item.id);
    assert.equal(r.ok, true, item.id);
    entries.push([r.choices, b120(item.identity)]);
  }
  for (const [choices, old] of entries) {
    for (const e of EXT) assert.equal(e in choices.selections, false, `${old.name} ${e}`);
    for (const e of ['desktop-shell', 'web-shell', 'data-table'])
      assert.deepEqual(choices.selections[e], old.selections[e], `${old.name} ${e}`);
    assert.deepEqual(choices.autoFilled, [...old.autoFilled, ...EXT], old.name);
    const rebuilt = asBefore(identity(choices));
    assert.equal(JSON.stringify(rebuilt.tokens), JSON.stringify(old.tokens), old.name);
    assert.equal(JSON.stringify(rebuilt.extensions), JSON.stringify(old.extensions), old.name);
    assert.deepEqual(rebuilt.selections, { ...old.selections, ...EXT_DEFAULTS }, old.name);
    const now = bundle.build(rebuilt).files;
    const before = bundle.build(old).files;
    for (const f of ['tokens.css', 'theme.css', 'style-guide.html'])
      assert.equal(now[f], before[f], `${old.name} ${f}`);
    const lines = (t) => t.split('\n');
    const added = lines(now['DESIGN.md']).filter((l) => !lines(before['DESIGN.md']).includes(l));
    assert.deepEqual(
      added.filter((l) => !l.startsWith('- Filled in automatically') && !l.startsWith('Motion personality:')),
      [],
      old.name
    );
    assert.doesNotMatch(now['DESIGN.md'], /## Browser extension/, old.name);
  }
  // Nothing is upgraded in storage until the user saves again.
  assert.equal(store.map.get(KEYS.draft), BEFORE_EXT[KEYS.draft]);
  assert.equal(store.map.get(KEYS.saved), BEFORE_EXT[KEYS.saved]);
});

test('browser extensions: the look and pages chosen are kept with their parts through save and open', () => {
  const store = new FakeStore(BEFORE_EXT);
  const s = make(store);
  const id = extItems()[0].id;
  const r = s.open(id);
  const c = r.choices;
  c.selections['ext-shell'] = {
    template: 'extshell-compact',
    overrides: { 'badge-color': 'danger', browser: 'safari' }
  };
  const chosen = identity(c);
  assert.deepEqual(
    Object.keys(chosen.extensions)
      .filter((k) => k !== 'modes' && k !== 'recipes')
      .slice(-4),
    ['desktopApp', 'browserExt', 'sizes', 'rtl']
  );
  // Only the look was chosen: the pages stay out.
  assert.deepEqual(chosen.extensions.browserExt, {
    shell: {
      popup: 'compact',
      layout: 'single',
      icon: 'glyph-on-color',
      badge: 'dot',
      badgeColor: 'danger',
      settings: 'options',
      inpage: 'inline',
      browser: 'safari'
    }
  });
  assert.equal(s.save(chosen, id, r.updatedAt, true).ok, true);
  const back = s.open(id);
  assert.deepEqual(back.choices.selections['ext-shell'], c.selections['ext-shell']);
  assert.equal('ext-pages' in back.choices.selections, false);
  assert.deepEqual(identity(back.choices), chosen);
  assert.match(bundle.build(chosen).files['DESIGN.md'], /### Extension look/);
  assert.doesNotMatch(bundle.build(chosen).files['DESIGN.md'], /### Extension pages/);
  // Then the pages too.
  const c2 = back.choices;
  c2.selections['ext-pages'] = { template: 'extpages-light' };
  const both = identity(c2);
  assert.deepEqual(Object.keys(both.extensions.browserExt), ['shell', 'pages']);
  assert.equal(s.save(both, id, s.open(id).updatedAt, true).ok, true);
  assert.deepEqual(identity(s.open(id).choices), both);
});

/* ---------- phase 6, batch 2: deleting one of this browser's projects removes its draft only ---------- */

test('removeDraft deletes that project’s draft only; the general draft is never removed this way', () => {
  const store = new FakeStore();
  const general = make(store);
  const a = makeFor(store, A);
  const b = makeFor(store, B);
  general.writeDraft(identity(choices()));
  a.writeDraft(identity(choices('warm-friendly')));
  b.writeDraft(identity(choices('warm-friendly')));
  a.save(identity(choices('warm-friendly', 'Kept')));
  assert.equal(a.removeDraft(), true);
  assert.equal(a.readDraft().status, 'none');
  assert.equal(b.readDraft().status, 'ok');
  assert.equal(general.readDraft().status, 'ok');
  assert.deepEqual(
    general.list().map((i) => i.name),
    ['Kept']
  );
  assert.equal(general.removeDraft(), false);
  assert.equal(general.readDraft().status, 'ok');
  assert.equal(make(null).removeDraft(), false);
});

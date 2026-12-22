'use strict';
/*
 * Moments and states (phase 8, batch 4; picker/js/core/moments.js): the numbers of each motion personality, every
 * domain's own moments tied to screens and features that exist, DESIGN.md's part, the moments under each screen, and
 * the HawiyaMoments block of the app theme files.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const moments = require('../picker/js/core/moments.js');
const generate = require('../picker/js/core/generate.js');
const native = require('../picker/js/core/native.js');
const blueprints = require('../picker/js/core/blueprints.js');
const resolve = require('../picker/js/core/resolve.js');
const build = require('../tools/build.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
const MOTIONS = DATA.templates.motion;
const spec = (id) => identity('mobile-app', id).extensions.motionSpec;
const ready = DATA.identities.find((i) => i.id === 'calm-corporate');

// An identity of a type with a motion, and the screens of a domain (all of them, or the given ones).
function identity(type, motion, domain, keep = {}) {
  const selections = {};
  for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
  selections.motion = { template: motion };
  const id = resolve.resolve({ name: 'x', project: { type }, selections }, DATA);
  if (domain) {
    const all = { domain, screens: blueprints.screenIds(domain), features: blueprints.featureIds(domain) };
    id.extensions.blueprint = Object.assign(all, keep);
  }
  return id;
}

// The iPhone's shell, as the library writes it.
function identityShell() {
  const selections = { motion: { template: 'motion-soft' }, 'mobile-shell': { template: 'shell-ios' } };
  for (const e of resolve.ELEMENTS) {
    if (ready.templates[e] && !selections[e]) selections[e] = { template: ready.templates[e] };
  }
  return resolve.resolve({ name: 'x', project: { type: 'mobile-app' }, selections }, DATA).extensions.app.shell;
}

test('the numbers follow the motion personality; none moves nothing', () => {
  const ids = MOTIONS.map((m) => m.id);
  assert.ok(ids.length >= 5);
  for (const id of ids) {
    const m = spec(id);
    const n = moments.numbers(m);
    if (id === 'motion-none') {
      assert.equal(n.still, true);
      for (const k of ['count', 'draw', 'shake', 'shakeTime', 'skeletonPulse', 'emptyDrift', 'emptyCycle']) {
        assert.equal(n[k], 0, k);
      }
      assert.equal(n.bump, 1);
    } else {
      assert.ok(n.count >= 400 && n.count <= 800, id + ' count ' + n.count);
      assert.ok(n.draw > n.count, id);
      assert.ok(n.shake >= 4 && n.shake <= 8, id);
      assert.ok(n.shakeTime >= 300 && n.shakeTime <= 400, id);
      assert.equal(n.bump, m.spring.damping < 1 ? 1.3 : 1.18);
      // Two floats of an empty state's picture end within 5 seconds (WCAG 2.2.2: nothing to pause).
      assert.ok(n.emptyCycle * 2 <= 5000);
    }
    // A skeleton waits and stays the same with every motion.
    assert.equal(n.skeletonAfter, 300);
    assert.equal(n.skeletonStay, 500);
  }
  // Identities made before phase 8 have no spring.
  assert.equal(moments.numbers(null), null);
  assert.equal(moments.numbers({ duration: { slow: 200 }, distance: 4 }), null);
});

test('every domain has its moments, on screens and features that exist, in known kinds, in English', () => {
  const kinds = moments.KINDS.map((k) => k.id);
  const seen = new Set();
  const domains = blueprints.list();
  assert.equal(domains.length, 23);
  for (const d of domains) {
    const list = moments.of(d.id);
    assert.ok(list.length >= 5, d.id + ': ' + list.length);
    const screens = blueprints.screenIds(d.id);
    const features = blueprints.featureIds(d.id);
    for (const m of list) {
      assert.ok(screens.includes(m.screen), d.id + ' has no screen ' + m.screen);
      assert.ok(!m.need || features.includes(m.need), d.id + ' has no feature ' + m.need);
      assert.ok(kinds.includes(m.kind), d.id + ' ' + m.kind);
      assert.match(m.text, /^[A-Z«][^\u0600-\u06ff]+[.!?]$/, d.id + ': ' + m.text);
      seen.add(m.kind);
    }
  }
  assert.deepEqual([...seen].sort(), [...kinds].sort());
  assert.deepEqual(moments.of('no-such-domain'), []);
  assert.deepEqual(moments.of('constructor'), []);
});

test('a screen or a feature that is left out takes its moments with it', () => {
  const all = identity('mobile-app', 'motion-soft', 'wallet').extensions;
  const cards = moments.forScreen(all, 'cards');
  assert.ok(cards.some((m) => m.kind === 'now' && /frost/.test(m.text)));
  const less = identity('mobile-app', 'motion-soft', 'wallet', {
    features: all.blueprint.features.filter((f) => f !== 'cardControls')
  }).extensions;
  assert.ok(!moments.forScreen(less, 'cards').some((m) => /frost/.test(m.text)));
  const gone = identity('mobile-app', 'motion-soft', 'wallet', {
    screens: all.blueprint.screens.filter((s) => s !== 'home')
  }).extensions;
  assert.deepEqual(moments.forScreen(gone, 'home'), []);
  assert.deepEqual(moments.forScreen({}, 'home'), []);
});

test('DESIGN.md: the states, the numbers of the personality, and the moments under each screen', () => {
  const md = generate.designMd(identity('mobile-app', 'motion-soft', 'wallet'));
  const n = moments.numbers(spec('motion-soft'));
  assert.match(md, /^Moments and states, in the app theme file as `HawiyaMoments`:$/m);
  assert.ok(md.includes('`HawiyaMoments.count` (' + n.count + 'ms)'));
  assert.match(md, /^- \*\*Loading, the first time:\*\* a skeleton in the shape of what is coming/m);
  assert.match(md, /\*\*Never at once:\*\* money/);
  assert.match(md, /^\| A number that changes \| `Text\(total/m);
  // The table of the motion says the same number, not another one.
  assert.ok(md.includes('It counts from the old value to the new one within ' + n.count + 'ms;'));
  // Under its own screen, between its states and its checks.
  const at = md.indexOf('(`home`)\n');
  const home = md.slice(at, md.indexOf('\n### ', at));
  assert.match(home, /\n- Moments:\n {2}- \*\*counts\*\* \u2014 After money moves, the balance counts/);
  assert.ok(home.indexOf('- Moments:') < home.indexOf('- [ ]'));
  assert.match(md, /and the moments listed under each screen, by the numbers in "Motion"/);
  // Only the kinds in use are explained.
  const site = generate.designMd(identity('website', 'motion-medium', 'company'));
  assert.match(site, /^Moments and states, with their numbers in `tokens\.css`:$/m);
  assert.match(site, /within `--motion-count` \(500ms\)/);
  assert.doesNotMatch(site, /HawiyaMoments/);
  assert.doesNotMatch(site, /^- \*\*Next stage:\*\*/m);
  // The same bytes every time.
  assert.equal(generate.designMd(identity('mobile-app', 'motion-soft', 'wallet')), md);
});

test('without motion nothing counts, pops or shakes, and the states stay', () => {
  const md = generate.designMd(identity('mobile-app', 'motion-none', 'store'));
  assert.match(md, /It is still, and the content takes its place at once/);
  assert.match(md, /a badge and a chart are at their new value at once/);
  assert.doesNotMatch(md, /HawiyaMoments\.(count|bump|shake|draw)\b/);
  assert.doesNotMatch(md, /^- Moments:$/m);
  assert.doesNotMatch(md, /each moment plays/);
});

test('the app theme files carry the numbers (HawiyaMoments); none before phase 8', () => {
  const id = identity('mobile-app', 'motion-soft');
  const n = moments.numbers(spec('motion-soft'));
  const f = native.files(id);
  assert.ok(f['HawiyaTheme.swift'].includes('public static let count: Double = ' + n.count / 1000));
  assert.ok(f['hawiya_theme.dart'].includes('static const Duration count = Duration(milliseconds: ' + n.count + ');'));
  assert.ok(f['HawiyaTheme.kt'].includes('const val count: Int = ' + n.count));
  assert.ok(f['hawiya-theme.ts'].includes('export const hawiyaMoments = {'));
  assert.ok(f['hawiya-theme.ts'].includes('moments: hawiyaMoments'));
  for (const name of native.NAMES) {
    for (const v of moments.values(n)) assert.match(f[name], new RegExp('\\b' + v[0] + '\\b'), name + ' ' + v[0]);
  }
  const old = structuredClone(id);
  for (const k of ['spring', 'press', 'stagger']) delete old.extensions.motionSpec[k];
  assert.doesNotMatch(native.files(old)['HawiyaTheme.swift'], /HawiyaMoments/);
  assert.doesNotMatch(generate.designMd(old), /Moments and states/);
});

test('what the measurement found (2026-12-22, four builds with the pack) stays fixed', () => {
  const id = identity('mobile-app', 'motion-soft', 'wallet');
  id.extensions.app = Object.assign({}, id.extensions.app, { shell: identityShell() });
  const md = generate.designMd(id);
  // A Flutter sheet whose smallest size is its half stop closes on its way back to it.
  assert.match(md, /snapSizes: HawiyaScreens\.sheetStops, .*minChildSize: 0,/);
  assert.doesNotMatch(md, /minChildSize: HawiyaScreens/);
  // A hidden tab goes on moving; SwiftUI mirrors a check mark in Arabic; `.redacted` keeps each text's own color.
  assert.match(md, /`TickerMode\(enabled: isChosen\)`/);
  assert.match(md, /`\.environment\(\\\.layoutDirection, \.leftToRight\)` on it/);
  assert.match(md, /fill\(muted\.opacity\(0\.18\)\)/);
  assert.match(md, /What changed while its screen was covered .* waits until that screen is in view again/);
  assert.match(native.files(id)['hawiya_theme.dart'], /AnimatedSize takes no zero duration/);
  // Flutter's push does not hear the iPhone's Reduce Motion.
  assert.match(md, /in Flutter the push still slides on an iPhone, so give the app a `MaterialPageRoute` of its own/);
});

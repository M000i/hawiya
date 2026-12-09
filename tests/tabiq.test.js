'use strict';
/*
 * Catalog plan, phase 5: «طابق» (tools/tabiq.js), the check that a build matches its pack. The parts that judge a
 * value run here without a browser; one whole site is measured in Chrome when it can start (skipped otherwise).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tabiq = require('../tools/tabiq.js');
const bundle = require('../picker/js/core/bundle.js');
const native = require('../picker/js/core/native.js');

const FIXTURE = path.join(__dirname, 'fixtures', 'identity', 'valid', 'identity-ar-web-app.json');
const PALETTE = {
  tokens: [
    [37, 99, 235],
    [255, 255, 255],
    [17, 24, 39]
  ],
  bases: [
    [255, 255, 255],
    [0, 0, 0],
    [248, 250, 252]
  ]
};

function packIn(dir, identity) {
  const b = bundle.build(identity);
  fs.mkdirSync(path.join(dir, 'design'), { recursive: true });
  for (const n of bundle.namesOf(b)) fs.writeFileSync(path.join(dir, 'design', n), b.files[n]);
  return path.join(dir, 'design');
}
function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tabiq-'));
}

test('colors: read in the forms a browser and a file give them', () => {
  assert.deepEqual(tabiq.parseColor('rgb(37, 99, 235)'), [37, 99, 235, 1]);
  assert.deepEqual(tabiq.parseColor('rgba(37, 99, 235, 0.5)'), [37, 99, 235, 0.5]);
  assert.deepEqual(tabiq.parseColor('#25e'), [34, 85, 238, 1]);
  assert.deepEqual(tabiq.parseColor('#2563eb80').slice(0, 3), [37, 99, 235]);
  assert.deepEqual(
    tabiq.parseColor('color(srgb 1 0 0 / 0.25)').map((v) => Math.round(v * 100) / 100),
    [255, 0, 0, 0.25]
  );
  assert.equal(tabiq.parseColor('not a color'), null);
});

test('colors: the pack’s own, its own with transparency, a mix with a base, and anything else', () => {
  assert.equal(tabiq.classifyColor('rgb(37, 99, 235)', PALETTE), 'token');
  assert.equal(tabiq.classifyColor('rgb(38, 100, 233)', PALETTE), 'token', 'within 3 of 255');
  assert.equal(tabiq.classifyColor('rgba(37, 99, 235, 0.1)', PALETTE), 'token');
  // color-mix(in srgb, #2563eb 10%, white) = rgb(233, 239, 253)
  assert.equal(tabiq.classifyColor('rgb(233, 239, 253)', PALETTE), 'tint');
  assert.equal(tabiq.classifyColor('rgb(200, 30, 90)', PALETTE), 'off');
});

test('contrast and scales', () => {
  assert.equal(Math.round(tabiq.contrast([0, 0, 0, 1], [255, 255, 255, 1])), 21);
  assert.ok(tabiq.onScale(16.2, [12, 16, 24], 0.5));
  assert.ok(!tabiq.onScale(14, [12, 16, 24], 0.5));
});

test('ready texts are found with or without their {placeholders}', () => {
  const hay = 'سلتك فارغة. تصفّح الأقسام وأضف ما يعجبك. لا نتائج لـ «قهوة». جرّب كلمة أقصر';
  const plainHay = hay.replace(/[ً-ْ]/g, '').toLowerCase();
  assert.ok(tabiq.textFound(plainHay, 'سلتك فارغة. تصفّح الأقسام وأضف ما يعجبك.'));
  assert.ok(tabiq.textFound(plainHay, 'لا نتائج لـ «{q}». جرّب كلمة أقصر'));
  assert.ok(!tabiq.textFound(plainHay, 'اختر المقاس أولًا.'));
});

test('a view names a screen by its mark, its address or its name', () => {
  const s = { id: 'myTasks', ar: 'مهامي', en: 'My tasks' };
  const v = (o) => Object.assign({ url: 'http://x/site/index.html', marks: [], title: '', heads: [], current: '' }, o);
  assert.equal(tabiq.viewNames(v({ marks: ['myTasks'] }), s), 'mark');
  assert.equal(tabiq.viewNames(v({ url: 'http://x/site/my-tasks.html' }), s), 'address');
  assert.equal(tabiq.viewNames(v({ url: 'http://x/site/index.html#mytasks' }), s), 'address');
  assert.equal(tabiq.viewNames(v({ heads: ['مهامي اليوم'] }), s), 'name');
  assert.equal(tabiq.viewNames(v({ heads: ['الإعدادات'] }), s), null);
});

test('only the site’s own pages and views are followed', () => {
  const got = tabiq.siteLinks(
    ['b.html', '#cart', 'https://example.com/x.html', 'mailto:a@b.c', 'style.css', 'c.html?x=1', '#', 'sub/'],
    'http://127.0.0.1:9/site/index.html',
    'http://127.0.0.1:9'
  );
  assert.deepEqual(got, [
    'http://127.0.0.1:9/site/b.html',
    'http://127.0.0.1:9/site/index.html#cart',
    'http://127.0.0.1:9/site/c.html',
    'http://127.0.0.1:9/site/index.html',
    'http://127.0.0.1:9/site/sub/'
  ]);
});

test('app source: literal and named values of each language are read', () => {
  const dart = tabiq.scanSource(
    'dart',
    'const double cardPadding = 20;\nText("x", style: TextStyle(fontSize: 15));\nColor(0xFF2563EB);\n' +
      'Padding(padding: EdgeInsets.symmetric(horizontal: 16, vertical: 10));\nBorderRadius.circular(8);\n// fontSize: 99'
  );
  assert.deepEqual(dart.colors, ['#2563eb']);
  assert.deepEqual(dart.sizes, [15]);
  assert.deepEqual(dart.radii, [8]);
  assert.deepEqual(
    dart.spaces.sort((a, b) => a - b),
    [10, 16, 20]
  );
  const swift = tabiq.scanSource(
    'swift',
    'static let primary = Color(hex: 0x6c7e9a)\nstatic let gap: CGFloat = 12\n.padding(.horizontal, 16)\n.font(.system(size: 13))\nRoundedRectangle(cornerRadius: 6)'
  );
  assert.deepEqual(swift.colors, ['#6c7e9a']);
  assert.deepEqual(swift.sizes, [13]);
  assert.deepEqual(swift.radii, [6]);
  assert.deepEqual(
    swift.spaces.sort((a, b) => a - b),
    [12, 16]
  );
});

test('an app: the pack’s theme file unchanged counts as the pack’s; a changed one is measured as the build’s', () => {
  const dir = tmp();
  const id = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  id.project.type = 'mobile-app';
  const design = packIn(dir, id);
  const app = path.join(dir, 'app');
  fs.mkdirSync(app);
  const theme = native.files(id)['HawiyaTheme.swift'];
  fs.writeFileSync(path.join(app, 'HawiyaTheme.swift'), theme);
  fs.writeFileSync(
    path.join(app, 'Home.swift'),
    'let x = HawiyaColor.primary\nlet off = Color(hex: 0x123456)\n.font(.system(size: 15))\n'
  );
  let r = tabiq.measureApp(tabiq.readPack(design), app);
  assert.deepEqual(r.themeFile, ['HawiyaTheme.swift']);
  assert.deepEqual(r.themeUsedIn, ['Home.swift']);
  assert.equal(r.scores.colors.all, 1);
  assert.equal(r.off.colors[0].value, '#123456');
  assert.equal(r.off.sizes[0].value, '15');
  fs.writeFileSync(path.join(app, 'HawiyaTheme.swift'), theme.replace(/\n$/, '\n// changed\n'));
  r = tabiq.measureApp(tabiq.readPack(design), app);
  assert.deepEqual(r.themeFile, []);
  assert.deepEqual(r.themeChanged, ['HawiyaTheme.swift']);
  assert.ok(r.scores.colors.all > 1, 'the changed file is read too');
  assert.match(tabiq.report(r, 'x/app'), /changed or written by hand: HawiyaTheme\.swift/);
});

test('the command refuses a wrong call', () => {
  assert.throws(() => tabiq.args(['--site', 'x']), /--design/);
  assert.throws(() => tabiq.args(['--design', 'd', '--site', 's', '--app', 'a']), /one of/);
  assert.throws(() => tabiq.args(['--design', 'd', '--colour', 'x']), /unknown option/);
  assert.deepEqual(tabiq.args(['--design', 'd', '--app', 'a']), { design: 'd', app: 'a' });
});

test('a whole site in Chrome: off colors, low contrast, sideways scroll, the dark switch and the views', async (t) => {
  let ok = true;
  try {
    const { chromium } = require('@playwright/test');
    const channel = process.env.HAWIYA_PW_CHANNEL || 'chrome';
    const b = await chromium.launch({ channel: channel === 'chromium' ? undefined : channel, headless: true });
    await b.close();
  } catch {
    ok = false;
  }
  if (!ok) {
    t.skip('Chrome cannot start here');
    return;
  }
  const dir = tmp();
  const id = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const design = packIn(dir, id);
  const site = path.join(dir, 'site');
  fs.mkdirSync(site);
  const head =
    '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
    '<link rel="stylesheet" href="../design/tokens.css"><style>body{margin:0;background:var(--color-background);color:var(--color-on-surface);' +
    'font-family:var(--font-body);font-size:var(--font-size-base)}main{padding:var(--space-4)}</style></head><body><main>';
  fs.writeFileSync(
    path.join(site, 'index.html'),
    head +
      '<h1 style="font-size:var(--font-size-2xl)">الرئيسية</h1><p>نص عادي</p>' +
      '<p style="color:#123456">لون من خارج الحزمة</p><p style="color:#eeeeee">نص باهت</p>' +
      '<a href="b.html">صفحة ثانية</a></main></body></html>'
  );
  fs.writeFileSync(
    path.join(site, 'b.html'),
    head + '<h1>الثانية</h1><div style="width:900px;padding:13px">عريض</div></main></body></html>'
  );
  const r = await tabiq.measureSite(tabiq.readPack(design), site, path.join(dir, 'out'), { maxViews: 5 });
  assert.equal(r.views.length, 2);
  assert.ok(
    r.off.colors.some((o) => o.value.startsWith('#123456')),
    JSON.stringify(r.off.colors)
  );
  assert.ok(r.lowContrast.count >= 1);
  assert.ok(r.lowContrast.examples.some((e) => e.text === 'نص باهت'));
  assert.deepEqual(r.sideways, ['/site/b.html']);
  assert.ok(r.off.spacing.some((o) => o.value === '13px padding'));
  assert.equal(r.scores.fonts.pct, 100);
  if (!r.modes.only) assert.equal(r.modes.darkReached, '2 of 2');
  assert.ok(fs.existsSync(path.join(dir, 'out', 'shots', '01-light.png')));
});

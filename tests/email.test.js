'use strict';
/*
 * Catalog plan, phase 7, batch 3: the ready email files (picker/js/core/email.js) and their place in the export.
 * Each file must be an email that works where email is read: tables with role="presentation", styles on the elements,
 * a 600px column, the key drawn for Outlook for Windows too, the preview text, the direction on every table, dark
 * mode for the mail apps that have it (and Outlook.com's own), pictures with words, and the footer the kind of email
 * needs. Made from the identity: its colors in both modes, its fonts and its chosen button.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const email = require('../picker/js/core/email.js');
const bundle = require('../picker/js/core/bundle.js');
const zip = require('../picker/js/core/zip.js');
const exportFormat = require('../picker/js/core/export-format.js');
const scope = require('../picker/js/core/scope.js');
const resolve = require('../picker/js/core/resolve.js');
const build = require('../tools/build.js');

const FIXTURES = path.join(__dirname, 'fixtures', 'identity', 'valid');
const base = (f) => JSON.parse(fs.readFileSync(path.join(FIXTURES, f + '.json'), 'utf8'));
const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
function ready(name, type = 'email') {
  const r = DATA.identities.find((i) => i.id === name);
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: r.templates[e] };
  const id = resolve.resolve({ name: r.name.ar, selections }, DATA);
  id.project.type = type;
  return id;
}
function mail(f = 'identity-ar-web-app', change) {
  const id = base(f);
  id.project.type = 'email';
  if (change) change(id);
  return id;
}
const MARKETING = ['email-welcome.html', 'email-newsletter.html'];

test('five files, in a fixed order, the same bytes every time', () => {
  assert.deepEqual(email.NAMES, [
    'email-welcome.html',
    'email-order.html',
    'email-invoice.html',
    'email-reset.html',
    'email-newsletter.html'
  ]);
  const a = email.files(mail());
  assert.deepEqual(Object.keys(a), email.NAMES);
  assert.deepEqual(email.files(mail()), a);
  assert.equal(email.forType('email'), true);
  for (const t of ['website', 'web-app', 'mobile-app', 'pos-kiosk', 'desktop-app'])
    assert.equal(email.forType(t), false, t);
});

test('each file is an email: tables, a 600px column, inline styles, Outlook parts, preview text, under 100KB', () => {
  for (const [n, html] of Object.entries(email.files(mail()))) {
    assert.ok(html.startsWith('<!DOCTYPE html>\n<html lang="ar" dir="rtl"'), n);
    assert.ok(html.endsWith('</html>\n'), n);
    assert.ok(Buffer.byteLength(html) < 100 * 1024, n); // Gmail cuts longer emails
    assert.match(html, /<meta name="color-scheme" content="light dark">/, n);
    assert.match(html, /<meta name="x-apple-disable-message-reformatting">/, n);
    assert.match(html, /<table role="presentation" dir="rtl" width="600" [^>]*class="hw-container" align="center"/, n);
    assert.match(html, /<!--\[if mso\]><table role="presentation" dir="rtl" width="600"/, n);
    // Every table is for layout only and carries the direction.
    const tables = html.match(/<table[^>]*>/g);
    assert.ok(tables.length > 5, n);
    for (const t of tables) {
      assert.match(t, /role="presentation"/, n + ' ' + t);
      assert.match(t, /dir="rtl"/, n + ' ' + t);
    }
    // No layout CSS that mail apps drop, no script, no form.
    assert.doesNotMatch(html, /display:\s*(flex|grid)|position:\s*(absolute|fixed)|float:|<script|<form|<input/i, n);
    // The key, drawn for Outlook for Windows (VML) and for every other app (a link).
    assert.match(html, /<v:roundrect [^>]*href="\{\{[a-z_]+\}\}"/, n);
    assert.match(html, /<a href="\{\{[a-z_]+\}\}" class="hw-btn" target="_blank"/, n);
    // The preview text, hidden, right after the body opens.
    assert.match(html, /<div style="display:none;font-size:1px;[^"]*mso-hide:all;">[^<]{20,}/, n);
    // One main heading; the wrapper is an article named by the subject.
    if (n !== 'email-newsletter.html') assert.equal((html.match(/<h1 /g) || []).length, 1, n);
    assert.match(html, /<div role="article" aria-roledescription="email" aria-label="[^"]+" lang="ar" dir="rtl"/, n);
    // Every picture has its size and words.
    for (const img of html.match(/<img [^>]*>/g) || []) {
      assert.match(img, / width="\d+" height="\d+" alt="[^"]{3,}"/, n + ' ' + img);
      assert.match(img, /display:block/, n);
    }
  }
});

test("the identity: its colors in both modes, its fonts, the phone rule and Outlook.com's dark mode", () => {
  const id = mail();
  const f = email.files(id);
  const light = id.tokens.color.light;
  for (const [n, html] of Object.entries(f)) {
    assert.ok(html.includes('background:' + light.background), n);
    assert.ok(html.includes(light.primary), n);
    assert.ok(html.includes("font-family:'IBM Plex Sans Arabic', Tahoma, 'Segoe UI', Arial, sans-serif"), n);
    assert.match(
      html,
      /<!--\[if !mso\]><!--><link href="https:\/\/fonts\.googleapis\.com\/css2\?family=IBM\+Plex\+Sans\+Arabic:wght@400;700&amp;display=swap" rel="stylesheet"><!--<!\[endif\]-->/,
      n
    );
    assert.match(html, /@media \(max-width:620px\)\{\n\.hw-container\{width:100% !important;\}/, n);
    assert.match(html, /@media \(prefers-color-scheme:dark\)\{\n\.hw-bg\{background:#[0-9a-f]{6} !important;\}/, n);
    assert.match(html, /\[data-ogsc\] \.hw-text,\[data-ogsc\] \.hw-text a\{color:#[0-9a-f]{6} !important;\}/, n);
    assert.match(html, /\[data-ogsb\] \.hw-bg\{background:#[0-9a-f]{6} !important;\}/, n);
    assert.doesNotMatch(html, /\[data-og[sbc]+\] [^{]*\{\}/, n); // no empty rule
  }
  // A dark-only identity: one mode, said so, and no dark rules.
  const dark = email.files(
    mail('identity-ar-web-app', (i) => (i.extensions.modes = { default: 'dark', switch: 'none' }))
  );
  for (const [n, html] of Object.entries(dark)) {
    assert.match(html, /<meta name="color-scheme" content="dark only">/, n);
    assert.doesNotMatch(html, /prefers-color-scheme|data-ogsc/, n);
  }
});

test('English: left to right, no Arabic in the words, its own fonts', () => {
  const f = email.files(mail('identity-en-dashboard'));
  for (const [n, html] of Object.entries(f)) {
    assert.ok(html.startsWith('<!DOCTYPE html>\n<html lang="en" dir="ltr"'), n);
    const words = html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(words, /[؀-ۿ]/, n);
    assert.match(html, /-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif/, n);
    if (/order|invoice|newsletter/.test(n)) assert.match(html, /SAR \d/, n);
  }
});

test('the footer: marketing emails can be left in one step; service emails say why they still come', () => {
  for (const lang of ['identity-ar-web-app', 'identity-en-dashboard']) {
    const f = email.files(mail(lang));
    for (const [n, html] of Object.entries(f)) {
      const market = MARKETING.includes(n);
      assert.equal(html.includes('href="{{unsubscribe_url}}"'), market, n);
      assert.equal(html.includes('href="{{preferences_url}}"'), market, n);
      assert.ok(html.includes('{{company_address}}'), n);
      assert.ok(html.includes('href="{{privacy_url}}"'), n);
    }
  }
});

test('each email says what it is for: totals with the VAT inside, the code, the expiry, the QR picture', () => {
  const f = email.files(mail());
  // 149 + 2 × 45 = 239, VAT inside = 239 × 15 / 115 = 31.17
  assert.match(f['email-order.html'], /239 ر\.س/);
  assert.match(f['email-order.html'], /31\.17 ر\.س/);
  assert.match(f['email-invoice.html'], /207\.83 ر\.س/);
  assert.match(f['email-invoice.html'], /\{\{vat_number\}\}/);
  assert.match(f['email-invoice.html'], /src="\{\{zatca_qr_image_url\}\}"/);
  assert.match(f['email-reset.html'], /dir="ltr">\{\{reset_code\}\}<\/p>/);
  assert.match(f['email-reset.html'], /30 دقيقة/);
  assert.match(f['email-welcome.html'], /WELCOME10/);
  assert.match(f['email-newsletter.html'], /src="\{\{hero_image_url\}\}" width="552" height="300"/);
  // Eastern Arabic digits when the identity writes them.
  const arab = email.files(mail('identity-ar-web-app', (i) => (i.extensions.numerals = 'arab')));
  assert.match(arab['email-order.html'], /٢٣٩ ر\.س/);
  assert.match(arab['email-reset.html'], /٣٠ دقيقة/);
  assert.match(arab['email-reset.html'], /\{\{reset_code\}\}/); // a merge tag keeps its own characters
});

test('the key follows the chosen button: filled, outlined, round; a text-only one gets a frame', () => {
  const solid = email.parts(ready('calm-corporate'));
  assert.ok(solid.button.fill);
  assert.equal(solid.button.fill, ready('calm-corporate').tokens.color.light.primary);
  const outline = email.parts(ready('luxury'));
  assert.equal(outline.button.fill, null);
  assert.ok(outline.button.border && outline.button.border.width >= 1);
  const outlineHtml = email.files(ready('luxury'))['email-welcome.html'];
  assert.match(outlineHtml, /<v:roundrect [^>]*strokecolor="#[0-9a-f]{6}" strokeweight="\d+px" filled="f">/);
  const link = email.parts(ready('editorial'));
  assert.deepEqual(link.button.border, { width: 2, style: 'solid', color: link.button.color });
  // Every ready identity gives plain colors to the key (no variables, no gradients).
  for (const r of DATA.identities) {
    const b = email.parts(ready(r.id)).button;
    assert.ok(b.fill === null || /^#[0-9a-f]{3,8}$/i.test(b.fill), r.id);
    assert.match(b.color, /^#[0-9a-f]{3,8}$/i, r.id);
    assert.ok(b.border || b.fill, r.id);
  }
});

test('the export: an email project carries the five emails after the six; other types do not', () => {
  const b = bundle.build(mail());
  assert.deepEqual(Object.keys(b.files), bundle.NAMES.concat(bundle.EMAIL_NAMES));
  assert.deepEqual(bundle.EMAIL_NAMES, email.NAMES);
  assert.deepEqual(bundle.verify(b), []);
  assert.deepEqual(bundle.namesOf(b), bundle.NAMES.concat(bundle.EMAIL_NAMES));
  assert.deepEqual(
    zip.list(zip.designZip(b)).map((e) => e.name),
    ['design/'].concat(bundle.NAMES.concat(bundle.EMAIL_NAMES).map((n) => 'design/' + n))
  );
  assert.ok(b.files['DESIGN.md'].includes('## Email'));
  assert.ok(b.files['DESIGN.md'].includes('`email-welcome.html` (welcome)'));
  for (const type of ['website', 'web-app', 'mobile-app', 'pos-kiosk']) {
    const other = bundle.build(mail('identity-ar-web-app', (i) => (i.project.type = type)));
    for (const n of bundle.EMAIL_NAMES) assert.ok(!(n in other.files), type + ' ' + n);
    assert.ok(!other.files['DESIGN.md'].includes('## Email'), type);
  }
});

test('verify: all five emails or none; a changed one is caught', () => {
  const b = bundle.build(mail());
  for (const n of bundle.EMAIL_NAMES) {
    const missing = structuredClone(b);
    delete missing.files[n];
    delete missing.sha256[n];
    assert.deepEqual(bundle.verify(missing), [n], n);
    const changed = structuredClone(b);
    changed.files[n] += '<!-- x -->\n';
    assert.deepEqual(bundle.verify(changed), [n], n);
  }
  const none = structuredClone(b);
  for (const n of bundle.EMAIL_NAMES) {
    delete none.files[n];
    delete none.sha256[n];
  }
  assert.deepEqual(bundle.verify(none), []);
});

test('copy for the agent: the emails are not pasted; the text says the download has them', () => {
  const text = exportFormat.agentText(bundle.build(mail()).files);
  for (const n of bundle.EMAIL_NAMES) assert.ok(!text.includes('===== HAWIYA FILE: design/' + n + ' ====='), n);
  assert.match(
    text,
    /The download also has the ready emails: email-welcome\.html, email-order\.html, email-invoice\.html, email-reset\.html, email-newsletter\.html\./
  );
  assert.doesNotMatch(exportFormat.agentText(bundle.build(base('identity-ar-web-app')).files), /ready emails/);
});

test('the pack of an email project keeps the look and leaves out the app, chart, account and domain parts', () => {
  for (const g of ['site', 'app', 'webApp', 'desktopApp', 'browserExt', 'chart', 'account', 'blueprint']) {
    assert.equal(scope.uses('email', g), false, g);
  }
});

// A blind build with the pack («طابق», batch 3) found these: the boxes are the chosen card, words in the accent color
// use the readable accent, the fonts come in the order of tokens.css, and no Gmail rule takes the line off real links.
test('the boxes follow the chosen card, links the readable accent, the fonts the order of tokens.css', () => {
  const id = ready('clean-store');
  const P = email.parts(id);
  assert.equal(P.card.bg, P.base.background); // clean-store's card: the page tone, a control-border line
  assert.equal(P.card.border.color, P.base.controlBorder);
  assert.equal(P.card.radius, P.spec.radius.md);
  const html = email.files(id)['email-reset.html'];
  assert.ok(html.includes('class="hw-box"'));
  assert.ok(html.includes('background:' + P.card.bg + ';border:1px solid ' + P.base.controlBorder));
  assert.ok(html.includes('a{color:' + P.base.accentText + ';}'));
  assert.ok(html.includes('.hw-brand,.hw-accent{color:' + P.dark.accentText + ' !important;}'));
  assert.ok(!html.includes('u + #body'));
  assert.ok(P.fonts.body.startsWith("'DM Sans', 'Almarai', Tahoma"), P.fonts.body);
  // and the key keeps the pack's inner space (8/16 for clean-store), at least 44px tall; small text is the pack's size.
  assert.deepEqual(P.button.pad, { block: 8, inline: 16 });
  assert.ok(html.includes('display:inline-block;padding:8px 16px;'));
  assert.ok(+/style="height:(\d+)px;v-text-anchor:middle;/.exec(html)[1] >= 44);
  assert.equal(P.sizes.small, 12.8);
});

'use strict';
/*
 * One description of each part of a website (2026-12-22). Two independent builders of the same company site named the
 * same contradictions in DESIGN.md: the chosen first screen and the ready layout's own, the last call, the padding of
 * the button, the line height of a heading, the box around an icon, and a key to a screen that was not wanted; and
 * three things it never said: what the main button and the focus outline take on a primary fill, what a filled field
 * takes on its own color, and how the chosen header and footer look. These tests hold each to one description, over
 * every ready identity, as a website and as a landing page.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const build = require('../tools/build.js');
const resolve = require('../picker/js/core/resolve.js');
const generate = require('../picker/js/core/generate.js');
const contrast = require('../picker/js/core/contrast.js');
const describe = require('../picker/js/core/describe.js');
const bp = require('../picker/js/core/blueprints.js');
const pt = require('../picker/js/core/patterns.js');
const brands = require('../picker/js/core/brands.js');
const en = require('../picker/i18n/en.js');
const chrome = require('./helpers/chrome.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
const DOMAINS = bp
  .list()
  .map((x) => bp.get(x.id))
  .filter((b) => b.types.includes('website'));

function made(ready, type, domain, screens, picks) {
  const templates = DATA.identities.find((i) => i.id === ready).templates;
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: templates[e] || DATA.templates[e][0].id };
  for (const e in picks || {}) selections[e] = { template: picks[e] };
  const c = { name: 'X', project: { type }, selections };
  if (domain) c.blueprint = bp.normalize({ ...bp.defaults(domain), ...(screens ? { screens } : {}) });
  return resolve.resolve(c, DATA);
}
const required = (b) => b.screens.filter((s) => s.required).map((s) => s.id);
const all = (b) => b.screens.map((s) => s.id);

/* Every ready identity three times: a company site as the builders had it, another domain with all its screens (the
   domains in turn), and a landing page. */
const PACKS = DATA.identities.flatMap(({ id }, i) => {
  const b = DOMAINS[i % DOMAINS.length];
  return [
    [`${id}, company`, made(id, 'website', 'company', ['home', 'services'])],
    [`${id}, ${b.id} with every screen`, made(id, 'website', b.id, all(b))],
    [`${id}, landing`, made(id, 'landing')]
  ].map(([label, identity]) => ({ label, id: identity, md: generate.designMd(identity) }));
});

const section = (md, title, level = '###') => {
  const at = md.indexOf(`\n${level} ${title}`);
  if (at === -1) return null;
  const end = md.slice(at + 1).search(level === '##' ? /\n## / : /\n###? /);
  return end === -1 ? md.slice(at) : md.slice(at, at + 1 + end);
};
const line = (text, start) => text.split('\n').find((l) => l.startsWith(start));
const forms = (md) =>
  [...md.matchAll(/\n#### [^\n]*\(`([\w-]+\.[\w-]+)`\)\n\n```html\n([\s\S]*?)\n```\n\n```css\n([\s\S]*?)\n```/g)].map(
    (m) => ({
      form: pt.form(...m[1].split('.')),
      name: m[1],
      html: m[2],
      css: m[3]
    })
  );
const declared = (css, sel) => {
  const out = {};
  for (const [, sels, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (sels.split(',').some((s) => s.trim() === sel))
      for (const d of body.split(';'))
        if (d.includes(':')) out[d.slice(0, d.indexOf(':')).trim()] = d.slice(d.indexOf(':') + 1).trim();
  return out;
};

test('the first screen, the last call and the other ready blocks: the chosen ones, never a shape of the layout', () => {
  const kept = {};
  for (const { label, id, md } of PACKS) {
    if (!id.extensions.blueprint) continue;
    const { hero, sections, commerce } = id.extensions.site;
    const chosen = {
      hero: [hero.layout, hero.align, hero.media, hero.cta, hero.trust].join(' '),
      product: commerce.productCard,
      header: id.extensions.components.header,
      footer: id.extensions.components.footer,
      ...sections
    };
    for (const f of forms(md)) {
      // The lines of this form, under the screen that takes it.
      const layout = md
        .slice(md.indexOf(`** (\`${f.name}\`, in code`))
        .split('\n- Sections:')[0]
        .split('\n');
      for (const piece of (f.form.site || []).filter((p) => p.part)) {
        const inCode = new RegExp(`class="[^"]*\\b${piece.at}[ "]`).test(f.html);
        const same = (piece.like || []).includes(chosen[piece.part]);
        assert.equal(inCode, same, `${label}: ${f.name} ${piece.at} (${chosen[piece.part]})`);
        const said = layout.filter((l) => l.startsWith(`  - ${piece.name}: the chosen one (`));
        assert.equal(said.length > 0, !same, `${label}: ${f.name} «${piece.name}»`);
        if (!same) {
          assert.ok(f.html.includes(`<!-- ${piece.name}: see `), `${label}: the place of ${piece.at}`);
          assert.ok(!new RegExp(`\\.${piece.at}(?![\\w-])`).test(f.css), `${label}: the CSS of ${piece.at}`);
          assert.ok(!layout.includes(`  - ${piece.text}`), `${label}: ${piece.at} in words`);
        }
        kept[same] = (kept[same] || 0) + 1;
      }
    }
    // One key in the first screen, one key in every line about it.
    const home = section(md, `${bp.get(id.extensions.blueprint.domain).screens[0].name.en} (`);
    if (hero.cta === 'one') assert.doesNotMatch(home, /\btwo keys\b/, label);
  }
  assert.ok(kept.true > 50 && kept.false > 500, JSON.stringify(kept)); // both cases are really met
});

test('a layout piece names an element of its form, a real part and real forms of it', () => {
  const PARTS = { header: 'header', footer: 'footer', hero: 'hero', product: 'commerce' };
  let pieces = 0;
  for (const { id: pid } of pt.list()) {
    const p = pt.get(pid);
    if (!p) continue;
    for (const f of p.forms) {
      const code = pt.html(f, 'en');
      for (const k of f.icons || []) {
        assert.match(code, new RegExp(`\\b${k}\\b`), `${pid}.${f.id}: ${k}`);
        assert.ok(declared(f.css, `.${k}`)['border-radius'], `${pid}.${f.id}: ${k} has a box`);
      }
      for (const piece of f.site || []) {
        const label = `${pid}.${f.id}: ${JSON.stringify(piece).slice(0, 80)}`;
        if (piece.at) assert.match(code, new RegExp(`class="[^"]*\\b${piece.at}[ "]`), label);
        if (piece.line !== undefined) assert.ok(f.layout.en[piece.line], label);
        if (!piece.part) continue;
        pieces++;
        assert.ok(piece.name && piece.at && !!piece.like === !!piece.text, label);
        const templates = DATA.templates[PARTS[piece.part] || 'sections'];
        for (const v of piece.like || [])
          assert.ok(
            templates.some((t) => {
              const x = t.tokens;
              return JSON.stringify(x).includes(`"${v}"`);
            }),
            `${label}: ${v}`
          );
      }
    }
  }
  assert.ok(pieces >= 20, String(pieces));
});

test('the padding of the button and the card: the text, the variables and the code of the part say one number', () => {
  for (const { label, id, md } of PACKS) {
    const px = (v) => (v === '0' ? 0 : id.tokens.spacing.scale[+/^var\(--space-(\d+)\)$/.exec(v)[1]]);
    const r = id.extensions.recipes;
    const btn = declared(r.button.css, '.hw-btn');
    const card = declared(r.card.css, '.hw-card').padding;
    const want = {
      'button-padding-block': px(btn['padding-block']),
      'button-padding-inline': px(btn['padding-inline']),
      'card-padding': px(card === '0' ? declared(r.card.css, '.hw-card-body').padding : card)
    };
    const files = generate.valueFiles(id);
    for (const [name, v] of Object.entries(want)) {
      for (const f of ['tokens.css', 'theme.css'])
        for (const [, got] of files[f].matchAll(new RegExp(`--${name}: ([^;]+);`, 'g')))
          assert.equal(got, `${v}px`, `${label} ${f} ${name}`);
      assert.ok(files['tokens.css'].includes(`--${name}: ${v}px;`), `${label} ${name}`);
    }
    const said = line(md, '- **Sizes:**');
    assert.ok(
      said.startsWith(
        `- **Sizes:** buttons ${want['button-padding-block']}px block and ${want['button-padding-inline']}px inline padding`
      ),
      said
    );
    assert.ok(said.includes(`cards ${want['card-padding']}px padding`), said);
  }
});

test('a heading has one line height: the front matter, the variables, the text and the layouts', () => {
  for (const { label, id, md } of PACKS) {
    const heads = [...md.slice(0, md.indexOf('\n---\n', 4)).matchAll(/^ {2}headline-[\w-]+:\n((?: {4}[^\n]*\n?)+)/gm)];
    assert.ok(heads.length >= 2, label);
    for (const [, body] of heads) assert.match(body, /lineHeight: "?1\.3"?\n/, label);
    const files = generate.valueFiles(id);
    assert.ok(
      files['tokens.css'].includes('--line-height-heading: 1.3;') &&
        files['theme.css'].includes('--leading-heading: 1.3;'),
      label
    );
    assert.match(files['tokens.json'], /"heading": \{\s*"\$value": 1\.3,/, label);
    assert.match(md, /\*\*Every heading\*\*[^\n]*\*\*1\.3\*\* in both languages/, label);
    for (const f of forms(md))
      for (const [, sel, body] of f.css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const own = /line-height: (1\.[2-5]\d*)\s*(;|$)/.exec(body);
        if (own && /\bh[1-6]\b|-(title|name)\b/.test(sel) && !/quote/.test(sel))
          assert.fail(`${label}: ${f.name}${sel} ${own[0]}`);
      }
  }
});

test('the box around an icon: the chosen container in the layouts too, in words and in code', () => {
  const RADIUS = { circle: 'var(--radius-full)', square: '0', rounded: 'var(--radius-md)' };
  const seen = new Set();
  for (const { label, id, md } of PACKS) {
    const { container } = id.extensions.icons;
    const icons = section(md, 'Iconography', '##');
    assert.match(
      icons,
      container === 'none' ? /has no box, no circle and no tint behind it/ : /That container goes around an icon/,
      label
    );
    for (const f of forms(md))
      for (const k of f.form.icons || []) {
        if (!f.html.includes(k)) continue; // its block is a chosen part here
        const box = declared(f.css, `.${k}`);
        assert.equal(box['border-radius'], RADIUS[container], `${label}: ${f.name} ${k}`);
        if (container === 'none') assert.ok(!box.background && !box['inline-size'], `${label}: ${f.name} ${k}`);
        seen.add(container);
      }
  }
  // Every container the ready identities have was met.
  assert.deepEqual([...seen].sort(), [...new Set(PACKS.map((p) => p.id.extensions.icons.container))].sort());
  // The words, in either language: a form that names a box says the chosen container instead (`boxed`), and no other
  // form names one. Its own words stay for an identity made before the parts' code, whose layouts keep their box.
  const SHAPE = {
    en: /\b(icon|symbol)\b[^,;.:(]* in a (small )?(rounded )?(square|circle)\b|(square|circle) (with|holding) (the|an?) [^,;.]*\b(icon|symbol|arrow)\b/i,
    ar: /رمز(?: [^\s،؛.]+)? في (مربع|دائرة)|مربع (مدوّر )?(فيه رمز|برمز|بأيقونة)/
  };
  const said = (f, lang) => f.layout[lang].map((l) => (f.boxed ? l.split(f.boxed[lang][0]).join(f.boxed[lang][1]) : l));
  for (const { id: pid } of pt.list())
    for (const f of (pt.get(pid) || { forms: [] }).forms)
      for (const lang of ['ar', 'en']) {
        const label = `${pid}.${f.id} ${lang}`;
        if (f.boxed) {
          assert.ok(f.icons, label);
          // Once: the phrase can only be the icon's.
          assert.equal(f.layout[lang].join('\n').split(f.boxed[lang][0]).length, 2, `${label}: ${f.boxed[lang][0]}`);
          assert.match(f.boxed[lang][1], lang === 'en' ? /its container/ : /حاويت(ه|ها)/, label);
        }
        for (const l of said(f, lang)) assert.doesNotMatch(l, SHAPE[lang], label);
        for (const piece of f.site || [])
          if (lang === 'en' && piece.text) assert.doesNotMatch(piece.text, SHAPE.en, label);
      }
});

test('a screen that is not wanted: no header, link, key or check of the plan asks for it', () => {
  const where = (b, at) => {
    const [a, n] = at.split(' ');
    if (a === 'summary') return b.summary.en;
    if (a === 'copy') return b.copy.find((c) => c[0] === n)?.[2].en;
    if (a === 'nav') return b.nav.en[+n];
    if (a === 'user') return b.users[+n]?.[2].en;
    const s = b.screens.find((x) => x.id === a);
    const list = s && { s: s.sections, t: s.states, a: s.acceptance }[n[0]].en;
    return n[0] === 't' ? list?.[+n.slice(1)]?.[1] : list?.[+n.slice(1)];
  };
  for (const b of DOMAINS) {
    assert.ok(b.fit && b.fit.left, b.id);
    const rows = [
      ...['always', 'oneKey'].flatMap((k) => (b.fit[k] || []).map((r) => [k, r])),
      ...Object.entries(b.fit.left).flatMap(([k, v]) => v.map((r) => [k, r]))
    ];
    for (const [key, row] of rows) {
      // The words a row changes are really there, so a later edit of the blueprint cannot leave a dead row.
      const text = where(b, row[0]);
      assert.ok(text, `${b.id} ${key}: ${row[0]}`);
      if (row.length > 1) assert.ok(text.includes(row[1]), `${b.id} ${key}: «${row[1]}» in «${text}»`);
      if (key !== 'oneKey' && key !== 'always')
        for (const s of key.split('+'))
          assert.equal(b.screens.find((x) => x.id === s)?.required, false, `${b.id}: ${s}`);
    }
    // With only the screens that cannot be left out, none of those words is left where it stood.
    const id = made('calm-corporate', 'website', b.id, required(b));
    const plan = bp.contract(id.extensions, 'en', { oneKey: true });
    const now = (at) => {
      const [a, n] = at.split(' ');
      if (a === 'copy') return plan.copy.some((c) => c.key === n);
      const text = where(b, at);
      if (a === 'summary') return plan.summary === text;
      const lines =
        a === 'nav'
          ? plan.nav
          : a === 'user'
            ? plan.users.map((u) => u.rule)
            : plan.screens.find((s) => s.id === a) || { sections: [], states: [], acceptance: [] };
      return (
        Array.isArray(lines) ? lines : [...lines.sections, ...lines.states.map((s) => s.rule), ...lines.acceptance]
      ).includes(text);
    };
    for (const [key, row] of rows) assert.equal(now(row[0]), false, `${b.id} ${key}: ${row[0]} is as it was`);
    const md = generate.designMd(id);
    assert.match(
      md,
      /\*\*Screens not wanted[^\n]*Nothing leads to them: a link, a key, a check or a ready text that still names one is left out with it\./,
      b.id
    );
    // The Arabic and the English copy stay side by side.
    const ar = bp.contract(id.extensions, 'ar', { oneKey: true });
    assert.deepEqual(
      ar.copy.map((c) => c.key),
      plan.copy.map((c) => c.key)
    );
    // With every screen the plan is the blueprint's own.
    const whole = { blueprint: { ...id.extensions.blueprint, screens: all(b) } };
    if (!b.fit.always) assert.deepEqual(bp.contract(whole, 'en', { oneKey: false }), bp.contract(whole, 'en'));
  }
  // The reported case.
  for (const { label, id, md } of PACKS) {
    if (!label.endsWith(', company')) continue;
    // The word is left in the list of what not to build and in the data (one record holds messages and quotes).
    const asks = md.split('\n').filter((l) => /request a quote|quote request|asks? for a quote/i.test(l));
    assert.deepEqual(
      asks.map((l) => l.slice(0, 34)),
      ['**Screens not wanted (do not build', '- **Messages and quote requests**:'],
      label
    );
    assert.match(section(md, 'Home ('), /Header: logo, pages, search, language, and a «Contact us» key/, label);
    assert.ok(id.extensions.blueprint.screens.includes('contact'), label);
  }
});

test('on a primary fill: every website pack says what the button, the focus outline and the field take, and it reads', () => {
  const css = (role) => role.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  let dark = 0;
  for (const { label, id, md } of PACKS) {
    const blocks = [['On a primary background', 'primary', '.on-primary']];
    if (id.extensions.components.footer === 'footer-dark') blocks.push(['On the footer', 'on-surface', '.hw-footer']);
    else assert.equal(section(md, 'On the footer\n'), null, label);
    for (const [title, fill, cls] of blocks) {
      const text = section(md, title);
      assert.ok(text, `${label}: ${title}`);
      const on = /:\*\* `([a-z-]+)`/.exec(line(text, '- **Text, icons, links, lines:**'))[1];
      for (const m of ['light', 'dark']) {
        const c = id.tokens.color[m];
        assert.ok(contrast.ratio(c[css(on)], c[css(fill)]) >= 4.5, `${label} ${m}: ${on} on ${fill}`);
      }
      const code = /```css\n([\s\S]*?)\n```/.exec(text)[1];
      for (const what of [
        'Text, icons, links, lines',
        'Keyboard focus',
        'Main button',
        'Secondary button',
        'Form field'
      ])
        assert.ok(line(text, `- **${what}`), `${label}: ${what}`);
      assert.ok(
        code.includes(
          `${cls} :is(a,button,input,select,textarea,summary):focus-visible{outline:2px solid var(--color-${on})`
        ),
        label
      );
      assert.ok(!text.includes('**Warning:**'), label);
      if (fill === 'on-surface') dark++;
    }
    // The blocks it names are the ones the identity fills with primary.
    const { site, components } = id.extensions;
    const said = section(md, 'On a primary background');
    assert.equal(said.includes('the first screen'), site.hero.layout === 'overlay', label);
    assert.equal(said.includes('the last call'), site.sections.cta === 'band', label);
    assert.equal(said.includes('the footer'), components.footer === 'footer-brand', label);
    assert.equal(said.includes('the announcement bar'), site.extras.announce !== 'none', label);
    assert.match(line(md, '- **Focus:**'), /"On a primary background" below/, label);
  }
  assert.ok(dark > 0);
  // An app has no such bands: nothing is added to it.
  assert.equal(section(generate.designMd(made('warm-giving', 'mobile-app')), 'On a primary background'), null);
});

test('on a primary fill: in a real browser the button and the focus outline stand out, with every kind of button', async (t) => {
  const c = await chrome.launch();
  if (!c) return t.skip('Chrome not found (set CHROME_PATH to run this check)');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-fill-'));
  try {
    await c.focused();
    for (const button of [
      'button-large-solid',
      'button-outline',
      'button-secondary-solid',
      'button-link',
      'button-brutalist'
    ]) {
      const id = made('warm-giving', 'website', 'company', ['home', 'services'], {
        buttons: button,
        footer: 'footer-dark'
      });
      const md = generate.designMd(id);
      const r = id.extensions.recipes;
      const rules = ['On a primary background', 'On the footer'].map(
        (x) => /```css\n([\s\S]*?)\n```/.exec(section(md, x))[1]
      );
      const file = path.join(dir, `${button}.html`);
      fs.writeFileSync(
        file,
        `<!doctype html><meta charset="utf-8"><style>${generate.valueFiles(id)['tokens.css'].replace(/@import[^\n]*\n/g, '')}\n${r.button.css}\n${r.input.css}\n${rules.join('\n')}\n*{transition:none!important}</style>
        ${['on-primary', 'hw-footer'].map((k) => `<section class="${k}">${r.button.html}<button class="hw-btn is-secondary">x</button><a href="#">y</a>${r.input.html}</section>`).join('')}`
      );
      await c.open('file://' + file);
      const got = await c.eval(`['on-primary', 'hw-footer'].map((k) => {
        const box = document.querySelector('.' + k);
        const cs = (e) => getComputedStyle(e);
        const btn = box.querySelector('.hw-btn');
        const second = box.querySelector('.is-secondary');
        const look = (e) => ({ fill: cs(e).backgroundColor, text: cs(e).color, ring: cs(e).boxShadow });
        const out = { fill: cs(box).backgroundColor, btn: look(btn), second: look(second), line: cs(second).borderTopColor, focus: [] };
        for (const e of box.querySelectorAll('a,button,input')) { e.focus(); if (e.matches(':focus-visible')) out.focus.push(cs(e).outlineColor); }
        return out;
      })`);
      const rgb = (s) =>
        /^rgba?\(([^)]+)\)$/
          .exec(s)[1]
          .split(/[ ,/]+/)
          .map(Number);
      const hex = (s) =>
        '#' +
        rgb(s)
          .slice(0, 3)
          .map((n) => n.toString(16).padStart(2, '0'))
          .join('');
      const clear = (s) => rgb(s)[3] === 0;
      for (const g of got) {
        const label = `${button} ${JSON.stringify(g)}`;
        const under = hex(g.fill);
        // The main button: its fill stands out (3:1), or a ring that does is around it, or it has no fill; and its text
        // reads on what is under it.
        const ring = /(rgb\([^)]+\)) 0px 0px 0px 2px/.exec(g.btn.ring);
        const out =
          clear(g.btn.fill) ||
          contrast.ratio(hex(g.btn.fill), under) >= 3 ||
          (ring && contrast.ratio(hex(ring[1]), under) >= 3);
        assert.ok(out, label);
        assert.ok(contrast.ratio(hex(g.btn.text), clear(g.btn.fill) ? under : hex(g.btn.fill)) >= 4.5, label);
        assert.ok(clear(g.second.fill) && contrast.ratio(hex(g.second.text), under) >= 4.5, label);
        assert.ok(g.focus.length >= 3, label);
        for (const f of g.focus) assert.ok(contrast.ratio(hex(f), under) >= 3, label);
      }
    }
  } finally {
    await c.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('a filled field on its own color takes the other fill, in every identity whose field needs it and in no other', () => {
  const roleOf = (v) => /^var\(--color-([a-z-]+)\)$/.exec(v || '')?.[1];
  let needed = 0;
  for (const { label, id, md } of PACKS) {
    const field = declared(id.extensions.recipes.input.css, '.hw-input');
    const fill = roleOf(field.background);
    const card = roleOf(declared(id.extensions.recipes.card.css, '.hw-card').background);
    const said = line(md, '- **A field on its own color:**');
    if (fill === 'surface') {
      needed++;
      assert.ok(
        said &&
          said.includes('take a `background` fill') &&
          said.includes(':is(.hw-input,.hw-select){background:var(--color-background)}'),
        label
      );
      assert.equal(said.includes('inside the card'), card === 'surface', label);
    } else if (fill !== 'background' || card !== 'background') assert.equal(said, undefined, label);
  }
  assert.ok(needed > 30, String(needed));
  // The reported case.
  assert.match(
    line(PACKS.find((p) => p.label === 'warm-giving, company').md, '- **A field on its own color:**'),
    /inside the card, a panel or a dialog, which are `surface` too/
  );
});

test('every header and footer template is described, as its own code draws it', () => {
  const role = (v) => /var\(--color-([a-z-]+)\)/.exec(v || '')?.[1];
  for (const element of ['header', 'footer'])
    for (const tpl of DATA.templates[element]) {
      const md = generate.designMd(made('calm-corporate', 'website', null, null, { [element]: tpl.id }));
      const text = section(md, `${element === 'header' ? 'Header and menu' : 'Footer'} (\`${tpl.id}\`)`);
      const look = line(text, '- **Look:** ');
      assert.ok(look, tpl.id);
      const css = tpl.recipe.css.replace(/@media[\s\S]*$/, '');
      const bar = declared(css, `.hw-${element}`);
      // Its fill, its line and its shadow.
      const fill = role(bar.background);
      const first = look.split(' **Links:**')[0];
      if (fill) assert.ok(first.includes('`' + fill + '`'), `${tpl.id}: ${fill}`);
      else assert.match(first, /no fill and no line/, tpl.id);
      const edge = bar.border || bar['border-block-end'] || bar['border-block-start'];
      if (edge && !/transparent/.test(edge)) {
        const [, width, color] = /^(\d+)px solid var\(--color-([a-z-]+)\)$/.exec(edge);
        assert.ok(first.includes(`${width}px \`${color}\` line`), `${tpl.id}: ${edge}`);
      } else if (element === 'header') assert.match(first, /no line/, tpl.id);
      const shadow = /--shadow-(\w+)/.exec(bar['box-shadow'] || '');
      if (shadow) assert.ok(first.includes('`' + shadow[1] + '` shadow'), tpl.id);
      if (element === 'footer') {
        if (fill !== 'background' && fill !== 'surface')
          assert.ok(first.includes('everything on it in `' + role(bar.color) + '`'), tpl.id);
        continue;
      }
      // Its links, and the current one.
      const links = look.split(' **Links:** ')[1].split(' **The open menu:** ');
      assert.ok(links[1], tpl.id);
      if (tpl.id === 'header-minimal') {
        assert.match(links[0], /^none in the bar/);
        assert.match(text, /- \*\*The menu:\*\* at every width the links are in the menu key/);
        assert.doesNotMatch(text, /below about 44rem/);
        continue;
      }
      assert.match(text, /- \*\*On a phone:\*\* below about 44rem the links fold/, tpl.id);
      const now = declared(css, '.hw-nav-link[aria-current]');
      for (const r of [role(declared(css, '.hw-nav-link').color), role(now.color), role(now.background)])
        if (r) assert.ok(links[0].includes('`' + r + '`'), `${tpl.id}: ${r}`);
    }
});

test('an identity made before the parts’ code keeps its files, and the page’s own text is as it was', () => {
  const now = made('warm-giving', 'website', 'company', ['home', 'services']);
  const old = structuredClone(now);
  delete old.extensions.recipes;
  const md = generate.designMd(old);
  for (const s of [
    'On a primary background',
    'A field on its own color',
    '- **Look:**',
    'Every heading',
    'That container goes around',
    'Nothing leads to them',
    'the chosen one (',
    'see "First screen"'
  ])
    assert.ok(!md.includes(s), s);
  assert.ok(md.includes('«Request a quote»') && md.includes('class="pt-shhero-first"'));
  assert.ok(!generate.valueFiles(old)['tokens.css'].includes('--line-height-heading'));
  // Every line and every rule of every form as the library has it, and none of the changed words.
  for (const b of DOMAINS) {
    const id = made('warm-giving', 'website', b.id, all(b));
    delete id.extensions.recipes;
    const whole = generate.designMd(id);
    assert.ok(!whole.includes('its container'), b.id);
    for (const s of pt.contract(id.extensions, 'website', 'en', 'ar').screens)
      for (const l of s.layout) assert.ok(whole.includes(`  - ${l}`), `${b.id}: ${l}`);
    for (const f of forms(whole)) assert.equal(f.css, f.form.css.trim(), `${b.id}: ${f.name}`);
  }
  // The description on the page and the plan it shows read the blueprint and the forms whole.
  assert.ok(
    describe.text(now, en, () => null).includes('Request a quote') ||
      bp.contract(now.extensions, 'en').nav[0].includes('Request a quote')
  );
  assert.deepEqual(
    pt.contract(now.extensions, 'website', 'en', 'ar').screens[0].layout,
    pt.form('siteHome', 'hero').layout.en
  );
});

/* The scroll story (phase 9, batch 2) came after the layouts, which say "the same order of parts" and do not draw it. */
test('the scroll story has its place beside the ready layouts, and only where there are layouts', () => {
  const story = (type, domain, kind) => {
    const id = made('clean-store', type, domain);
    id.extensions.site.sections.story = kind;
    return generate.designMd(id);
  };
  const place = /The layouts of the screens \("Reference layouts"\) do not draw it: put it there/;
  for (const b of DOMAINS)
    for (const kind of ['grow', 'turn', 'steps']) {
      const md = story('website', b.id, kind);
      assert.match(md, place, `${b.id} ${kind}`);
      assert.match(md, /^### Reference layouts$/m, b.id);
    }
  assert.doesNotMatch(story('website', DOMAINS[0].id, 'none'), place);
  assert.doesNotMatch(story('landing', null, 'grow'), place);
});

/* Four contradictions the builders of the same shop named (2026-12-22). */
test('the corners of a key and a field: the variables say the chosen part, and every layout takes them', () => {
  const corner = (v) => (!v || v === '0' ? '0' : v);
  for (const { label, id } of PACKS) {
    const r = id.extensions.recipes;
    const files = generate.valueFiles(id);
    for (const [name, css, sel] of [
      ['button-radius', r.button.css, '.hw-btn'],
      ['input-radius', r.input.css, '.hw-input']
    ])
      for (const f of ['tokens.css', 'theme.css'])
        assert.ok(
          files[f].includes(`--${name}: ${corner(declared(css, sel)['border-radius'])};`),
          `${label} ${f} ${name}`
        );
  }
  let keys = 0;
  let fields = 0;
  for (const p of pt.list())
    for (const f of (pt.get(p.id) || { forms: [] }).forms)
      for (const [, sels, body] of f.css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const at = `${p.id}.${f.id} ${sels.trim()}`;
        const radius = (/border-radius: ([^;]+);/.exec(body) || [])[1];
        const high = +(/min-block-size: (\d+)px/.exec(body) || [])[1];
        if (!radius) continue;
        if (/background: var\(--color-primary\);/.test(body) && high >= 40 && high <= 56) {
          assert.equal(radius, 'var(--button-radius)', at);
          keys++;
        }
        const field = (x) => /(^| )(input|select|textarea)(:not\([^)]*\))*$/.test(x.trim()) && !/switch/.test(x);
        if (sels.split(/,(?![^(]*\))/).every(field)) {
          assert.equal(radius, 'var(--input-radius)', at);
          fields++;
        }
      }
  assert.ok(keys >= 60, String(keys));
  assert.ok(fields >= 40, String(fields));
});

test('a discount mark has one color in every layout, and the text says it', () => {
  const marks = [];
  for (const [form, cls] of [
    ['siteHome.shop', '.pt-shshop-off'],
    ['search.results', '.pt-srresults-badge'],
    ['search.form', '.pt-srform-off']
  ])
    marks.push(declared(pt.form(...form.split('.')).css, cls));
  for (const m of marks) {
    assert.equal(m.background, 'var(--color-danger)');
    assert.equal(m.color, 'var(--color-surface)');
  }
  for (const { label, id, md } of PACKS)
    if (id.extensions.blueprint || id.extensions.site.commerce)
      assert.equal(md.match(/A discount mark[^:]*: `danger` fill, `surface` text/g).length, 1, label);
});

test('the example of paying in four is in the digits of the identity', () => {
  const id = made('clean-store', 'website', 'store', null, { commerce: 'commerce-boutique' });
  id.extensions.site.commerce.installments = 'both';
  const example = (numerals) =>
    /«أو قسّمها على (.) دفعات/.exec(generate.designMd({ ...id, extensions: { ...id.extensions, numerals } }))[1];
  assert.equal(example('latn'), '4');
  assert.equal(example('arab'), '٤');
});

test('the marks of Visa and Mastercard: named as the preview draws them, and in the text where the icon set has none', () => {
  const id = made('clean-store', 'website', 'store');
  for (const [library, fill] of [
    ['lucide', 'outline'],
    ['phosphor', 'filled'],
    ['tabler', 'outline'],
    ['mingcute', 'outline'],
    ['mingcute', 'filled']
  ]) {
    const icons = { ...id.extensions.icons, library, fill };
    const commerce = { ...id.extensions.site.commerce, payments: ['mada', 'visa', 'mastercard'] };
    const own = library === 'tabler' || library === 'mingcute';
    const md = generate.designMd({
      ...id,
      extensions: { ...id.extensions, icons, site: { ...id.extensions.site, commerce } }
    });
    assert.doesNotMatch(md, /marks? of the icon set/);
    for (const name of ['visa', 'mastercard']) {
      assert.ok(line(md, '- **Card marks:**').includes('`' + brands.iconName(name, icons) + '`'), `${library} ${name}`);
      const svg = md.split('\n').find((l) => l.endsWith(`</svg><!-- ${name} -->`));
      assert.equal(!!svg, !own, `${library} ${name}`);
      if (own) continue;
      // The same drawing as the preview's, path by path.
      const drawn = JSON.stringify(brands.shapes(name, icons));
      const paths = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
      assert.ok(paths.length);
      for (const d of paths) assert.ok(drawn.includes(d), `${name}: ${d}`);
      assert.equal(paths.length, drawn.match(/"d":/g).length, name);
    }
  }
});

test('fields under a finger: every pack for a browser says how to keep an iPhone from zooming, and no other pack', () => {
  const says = (type) =>
    /- \*\*Fields under a finger:\*\* .*`@media \(pointer: coarse\)\{\.hw-input,\.hw-select\{font-size:max\(16px,1em\)\}\}`/.test(
      generate.designMd(made('fintech-modern', type))
    );
  for (const type of ['website', 'landing', 'web-app', 'dashboard', 'html-page', 'pos-kiosk'])
    assert.ok(says(type), type);
  for (const type of ['mobile-app', 'tablet-app', 'desktop-app', 'browser-extension', 'email'])
    assert.ok(!says(type), type);
});

'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const generate = require('../picker/js/core/generate.js');

const LINT_BIN = path.join(__dirname, '..', 'node_modules', '@google', 'design.md', 'dist', 'index.js');

function lint(markdown) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-lint-'));
  const file = path.join(dir, 'DESIGN.md');
  fs.writeFileSync(file, markdown);
  try {
    const out = execFileSync(process.execPath, [LINT_BIN, 'lint', '--format', 'json', file], { encoding: 'utf8' });
    return JSON.parse(out);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/* =====================================================================================================
 * Task 1.8: value files generated from a full identity (identity.json, tokens.json, tokens.css, theme.css).
 * ===================================================================================================== */

const validateMod = require('../picker/js/core/validate.js');
const modes = require('../picker/js/core/modes.js');
const scaleMod = require('../picker/js/core/scale.js');
const chrome = require('./helpers/chrome.js');

const ID_DIR = path.join(__dirname, 'fixtures', 'identity');
const IDENTITIES = fs
  .readdirSync(path.join(ID_DIR, 'valid'))
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => [f, JSON.parse(fs.readFileSync(path.join(ID_DIR, 'valid', f), 'utf8'))]);
const VALUE_FILES = ['identity.json', 'tokens.json', 'tokens.css', 'theme.css'];
const ROLES = modes.KEYS;
const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const RAMP_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

// More identities: every sample re-colored from primary colors across the hue circle (modes.derive, task 1.5),
// with type scales from scale.generate (task 1.6). They must all pass the same checks.
function derivedIdentities() {
  const out = [];
  const colors = ['#000000', '#ffffff', '#ff0000', '#facc15', '#0f766e', '#7c3aed', '#3b82f6', '#808080', '#f97316', '#0ea5e9', '#22c55e', '#ec4899'];
  colors.forEach((hex, i) => {
    const [f, base] = IDENTITIES[i % IDENTITIES.length];
    const doc = structuredClone(base);
    const m = modes.derive(hex);
    doc.tokens.color = { light: m.light, dark: m.dark, ramps: m.ramps };
    const ts = [
      { base: 16, ratio: 1.25, steps: 6, below: 1 },
      { base: 14, ratio: 1.2, steps: 8, below: 2 },
      { base: 18, ratio: 1.333, steps: 5, below: 0 },
      { base: 16, ratio: 1.067, steps: 12, below: 3 }
    ][i % 4];
    doc.tokens.typeScale = { base: ts.base, ratio: ts.ratio, steps: scaleMod.generate(ts) };
    out.push([`${f} recolored ${hex}`, doc]);
  });
  return out;
}
const ALL_IDENTITIES = IDENTITIES.concat(derivedIdentities());

/* ---------- small parsers used by the checks (independent of the generator) ---------- */

function hexToComponents(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

// "selector { --a: 1; --b: 2; }" blocks → [{ selector, vars: Map }], nested @media/@layer flattened with context;
// top-level statements such as @import are skipped.
function cssBlocks(css) {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];
  const stack = [];
  let buf = '';
  for (const ch of noComments) {
    if (ch === '{') {
      stack.push({ head: buf.trim(), body: '' });
      buf = '';
    } else if (ch === '}') {
      const b = stack.pop();
      assert.ok(b, 'unbalanced }');
      const decls = (b.body + buf).trim();
      buf = '';
      const vars = new Map();
      for (const d of decls.split(';').map((x) => x.trim()).filter(Boolean)) {
        const m = /^(--[a-z0-9-]+|color-scheme)\s*:\s*([\s\S]+)$/.exec(d);
        if (m) vars.set(m[1], m[2].trim());
      }
      blocks.push({ head: b.head, context: stack.map((s) => s.head), vars });
    } else if (stack.length) {
      if (ch === ';' || /\S|\s/.test(ch)) buf += ch;
    } else if (ch === ';') {
      buf = ''; // a statement at-rule at the top level (@import, CHG-5) ends here and heads no block
    } else {
      buf += ch;
    }
    if (stack.length && ch === ';') {
      stack[stack.length - 1].body += buf;
      buf = '';
    }
  }
  assert.equal(stack.length, 0, 'unbalanced {');
  return blocks;
}

/* ---------- DTCG 2025.10 structural check (written from the specification, independent of the generator) ---------- */

const TOKEN_PROPS = new Set(['$value', '$type', '$description', '$extensions', '$deprecated']);
const GROUP_PROPS = new Set(['$type', '$description', '$extensions', '$extends', '$deprecated']);
const NUM = (x) => typeof x === 'number' && Number.isFinite(x);

function checkColor(v, where) {
  assert.ok(v && typeof v === 'object' && !Array.isArray(v), `${where}: color value must be an object`);
  for (const k of Object.keys(v)) assert.ok(['colorSpace', 'components', 'alpha', 'hex'].includes(k), `${where}: unknown color field ${k}`);
  assert.equal(v.colorSpace, 'srgb', where);
  assert.ok(Array.isArray(v.components) && v.components.length === 3, `${where}: 3 components`);
  for (const c of v.components) assert.ok(NUM(c) && c >= 0 && c <= 1, `${where}: component ${c} outside 0..1`);
  if ('alpha' in v) assert.ok(NUM(v.alpha) && v.alpha >= 0 && v.alpha <= 1, `${where}: alpha`);
  if ('hex' in v) {
    assert.match(v.hex, /^#[0-9a-f]{6}$/, `${where}: hex must be 6-digit CSS hex`);
    hexToComponents(v.hex).forEach((c, i) => assert.ok(Math.abs(c - v.components[i]) <= 0.5 / 255, `${where}: hex and components disagree`));
  }
}

function checkDimension(v, where) {
  assert.ok(v && typeof v === 'object' && NUM(v.value) && ['px', 'rem'].includes(v.unit) && Object.keys(v).length === 2, `${where}: dimension ${JSON.stringify(v)}`);
}

function checkShadowLayer(v, where) {
  assert.ok(v && typeof v === 'object' && !Array.isArray(v), `${where}: shadow layer must be an object`);
  for (const k of Object.keys(v)) assert.ok(['color', 'offsetX', 'offsetY', 'blur', 'spread', 'inset'].includes(k), `${where}: unknown shadow field ${k}`);
  checkColor(v.color, `${where}.color`);
  for (const k of ['offsetX', 'offsetY', 'blur', 'spread']) checkDimension(v[k], `${where}.${k}`);
  if ('inset' in v) assert.equal(typeof v.inset, 'boolean', `${where}: inset`);
}

const CHECK_VALUE = {
  color: checkColor,
  dimension: checkDimension,
  number: (v, w) => assert.ok(NUM(v), `${w}: number`),
  fontFamily: (v, w) => assert.ok(typeof v === 'string' || (Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === 'string' && s)), `${w}: fontFamily`),
  shadow: (v, w) => (Array.isArray(v) ? (assert.ok(v.length > 0, `${w}: empty shadow list`), v.forEach((l, i) => checkShadowLayer(l, `${w}[${i}]`))) : checkShadowLayer(v, w))
};

// Returns Map("a.b.c" → { type, value }) of all tokens.
function checkDtcg(doc) {
  const tokens = new Map();
  const walk = (node, pathParts, inheritedType) => {
    const where = pathParts.join('.') || '(root)';
    assert.ok(node && typeof node === 'object' && !Array.isArray(node), `${where}: must be an object`);
    if (pathParts.length) {
      const name = pathParts[pathParts.length - 1];
      assert.ok(!name.startsWith('$') && !/[{}.]/.test(name), `${where}: invalid name`);
    }
    if ('$value' in node) {
      for (const k of Object.keys(node)) assert.ok(TOKEN_PROPS.has(k), `${where}: token has ${k}`);
      const type = node.$type || inheritedType;
      assert.ok(type && CHECK_VALUE[type], `${where}: no known $type`);
      CHECK_VALUE[type](node.$value, where);
      if ('$description' in node) assert.equal(typeof node.$description, 'string');
      if ('$extensions' in node) assert.ok(node.$extensions && typeof node.$extensions === 'object');
      tokens.set(where, { type, value: node.$value });
      return;
    }
    const type = node.$type || inheritedType;
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) {
        assert.ok(GROUP_PROPS.has(k), `${where}: group has ${k}`);
        continue;
      }
      walk(v, pathParts.concat(k), type);
    }
  };
  walk(doc, [], undefined);
  return tokens;
}

/* ---------- the tests ---------- */

test('[1.8] produces exactly the four value files, each ending with a newline', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const files = generate.valueFiles(id);
    assert.deepEqual(Object.keys(files).sort(), [...VALUE_FILES].sort(), f);
    for (const name of VALUE_FILES) {
      assert.equal(typeof files[name], 'string', `${f} ${name}`);
      assert.ok(files[name].endsWith('\n') && !files[name].endsWith('\n\n'), `${f} ${name} must end with one newline`);
    }
  }
});

test('[1.8] identity.json: same identity, passes the checker, keys in schema order whatever the input order', () => {
  const shuffle = (v, flip) => {
    if (Array.isArray(v)) return v.map((x) => shuffle(x, flip));
    if (v && typeof v === 'object') {
      const keys = Object.keys(v);
      if (flip) keys.reverse();
      else keys.sort();
      return Object.fromEntries(keys.map((k) => [k, shuffle(v[k], flip)]));
    }
    return v;
  };
  for (const [f, id] of ALL_IDENTITIES) {
    const text = generate.valueFiles(id)['identity.json'];
    const back = JSON.parse(text);
    assert.deepEqual(back, id, f);
    assert.equal(validateMod.checkText('identity', text).valid, true, f);
    assert.deepEqual(Object.keys(back), Object.keys(require('../schema/identity.schema.json').properties), `${f}: top-level order`);
    assert.equal(generate.valueFiles(shuffle(id, true))['identity.json'], text, `${f}: reversed keys`);
    assert.equal(generate.valueFiles(shuffle(id, false))['identity.json'], text, `${f}: sorted keys`);
  }
  // selections follow the element order of the schema, overrides are sorted
  const id = structuredClone(IDENTITIES[0][1]);
  // schema element order is colors, modes, fonts, ..., radius — not alphabetical (fonts < modes)
  id.selections = { radius: { template: 'radius-soft', overrides: { md: 8, lg: 12, 'a-b': 1 } }, fonts: { template: 'pair-x' }, modes: { template: 'modes-auto' }, colors: { template: 'palette-blue' } };
  const out = JSON.parse(generate.valueFiles(id)['identity.json']);
  assert.deepEqual(Object.keys(out.selections), ['colors', 'modes', 'fonts', 'radius']);
  assert.deepEqual(Object.keys(out.selections.radius.overrides), ['a-b', 'lg', 'md']);
});

test('[1.8] refuses an identity the checker rejects, and says why', () => {
  const { cases } = JSON.parse(fs.readFileSync(path.join(ID_DIR, 'invalid.json'), 'utf8'));
  const { applyCase } = require('./fixtures/mutate.js');
  const bases = Object.fromEntries(IDENTITIES);
  for (const c of cases) {
    const doc = applyCase(bases[c.base], c);
    assert.throws(() => generate.valueFiles(doc), (e) => /Hawiya\.generate: identity is not valid/.test(e.message) && Array.isArray(e.errors) && e.errors.length > 0, c.reason);
  }
  for (const bad of [null, 42, 'x', [], { ...IDENTITIES[0][1], schemaVersion: '0.1-prototype' }]) {
    assert.throws(() => generate.valueFiles(bad), /Hawiya\.generate/);
  }
});

test('[1.8] tokens.json follows DTCG 2025.10 and carries every value of the identity', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const doc = JSON.parse(generate.valueFiles(id)['tokens.json']);
    const t = checkDtcg(doc);
    const val = (p) => {
      assert.ok(t.has(p), `${f}: missing token ${p}`);
      return t.get(p).value;
    };
    for (const mode of ['light', 'dark']) {
      for (const role of ROLES) {
        const v = val(`color.${mode}.${kebab(role)}`);
        assert.equal(t.get(`color.${mode}.${kebab(role)}`).type, 'color');
        assert.equal(v.hex, id.tokens.color[mode][role], `${f} ${mode} ${role}`);
      }
      for (const size of ['sm', 'md', 'lg']) {
        const layers = id.tokens.shadow[mode][size];
        const v = val(`shadow.${mode}.${size}`);
        assert.equal(t.get(`shadow.${mode}.${size}`).type, 'shadow');
        const list = Array.isArray(v) ? v : [v];
        if (layers.length === 0) {
          assert.ok(list.every((l) => l.color.alpha === 0), `${f}: no shadow must be fully transparent`);
        } else {
          assert.equal(list.length, layers.length);
          list.forEach((l, i) => {
            assert.equal(l.color.hex, layers[i].color);
            assert.equal(l.color.alpha ?? 1, layers[i].alpha);
            assert.deepEqual([l.offsetX.value, l.offsetY.value, l.blur.value, l.spread.value], [layers[i].x, layers[i].y, layers[i].blur, layers[i].spread]);
            assert.equal(l.inset === true, layers[i].inset === true);
          });
        }
      }
    }
    for (const ramp of ['primary', 'secondary', 'neutral']) {
      RAMP_STEPS.forEach((s, i) => assert.equal(val(`color.ramp.${ramp}.${s}`).hex, id.tokens.color.ramps[ramp][i], `${f} ramp ${ramp} ${s}`));
    }
    for (const role of ['heading', 'body', 'numerals']) {
      const fam = val(`font.family.${role}`);
      const ref = id.tokens.font[role];
      assert.deepEqual(fam.slice(-ref.fallback.length), ref.fallback, `${f} ${role} fallback`);
      for (const n of [ref.latin, ref.arabic].filter(Boolean)) assert.ok(fam.includes(n), `${f} ${role} has ${n}`);
    }
    assert.equal(val('font.line-height.ar'), id.tokens.font.lineHeight.ar);
    assert.equal(val('font.line-height.en'), id.tokens.font.lineHeight.en);
    const sizes = [...t.entries()].filter(([p]) => p.startsWith('font.size.')).map(([, x]) => x.value);
    assert.deepEqual(sizes.map((s) => (s.unit === 'rem' ? s.value * 16 : s.value)), id.tokens.typeScale.steps, `${f} type scale`);
    assert.deepEqual(val('font.size.base'), { value: id.tokens.typeScale.base / 16, unit: 'rem' });
    for (const r of ['sm', 'md', 'lg', 'full']) assert.deepEqual(val(`radius.${r}`), { value: id.tokens.radius[r], unit: 'px' });
    assert.deepEqual(val('space.unit'), { value: id.tokens.spacing.unit, unit: 'px' });
    id.tokens.spacing.scale.forEach((s, i) => assert.deepEqual(val(`space.scale.${i}`), { value: s, unit: 'px' }));
    // what DTCG has no type for travels in $extensions
    const ext = doc.$extensions && doc.$extensions.hawiya;
    assert.ok(ext, `${f}: $extensions.hawiya`);
    assert.deepEqual(ext.project, id.project);
    assert.deepEqual(ext.extensions, id.extensions);
    assert.deepEqual(ext.leaveToAI, id.leaveToAI);
    assert.equal(typeof doc.$description, 'string');
  }
});

test('[1.8] tokens.css: light values by default, the same names with dark values for the dark mode', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const blocks = cssBlocks(generate.valueFiles(id)['tokens.css']);
    const root = blocks.find((b) => b.head === ':root' && b.context.length === 0);
    const media = blocks.find((b) => b.head === ':root:not([data-theme="light"])' && b.context[0] === '@media (prefers-color-scheme: dark)');
    const forced = blocks.find((b) => b.head === ':root[data-theme="dark"]' && b.context.length === 0);
    assert.ok(root && media && forced, `${f}: blocks ${blocks.map((b) => b.head)}`);
    assert.equal(root.vars.get('color-scheme'), 'light');
    for (const b of [media, forced]) assert.equal(b.vars.get('color-scheme'), 'dark');
    for (const role of ROLES) {
      const name = `--color-${kebab(role)}`;
      assert.equal(root.vars.get(name), id.tokens.color.light[role], `${f} ${name}`);
      assert.equal(media.vars.get(name), id.tokens.color.dark[role], `${f} dark ${name}`);
      assert.equal(forced.vars.get(name), id.tokens.color.dark[role], `${f} forced dark ${name}`);
    }
    assert.deepEqual([...media.vars], [...forced.vars], 'both dark blocks are identical');
    for (const k of media.vars.keys()) assert.ok(root.vars.has(k), `${f}: dark sets ${k} that light does not`);
    for (const ramp of ['primary', 'secondary', 'neutral']) RAMP_STEPS.forEach((s, i) => assert.equal(root.vars.get(`--color-${ramp}-${s}`), id.tokens.color.ramps[ramp][i]));
    for (const r of ['sm', 'md', 'lg', 'full']) assert.equal(root.vars.get(`--radius-${r}`), `${id.tokens.radius[r]}px`);
    for (const role of ['heading', 'body', 'numerals']) {
      const stack = root.vars.get(`--font-${role}`);
      const ref = id.tokens.font[role];
      for (const n of [ref.latin, ref.arabic].filter(Boolean)) assert.ok(stack.includes(`"${n}"`), `${f}: font names are quoted: ${stack}`);
      assert.ok(stack.endsWith(ref.fallback.join(', ')), `${f}: generic fallbacks last and unquoted: ${stack}`);
    }
    assert.equal(root.vars.get('--line-height-ar'), String(id.tokens.font.lineHeight.ar));
    assert.equal(root.vars.get('--line-height-en'), String(id.tokens.font.lineHeight.en));
    assert.equal(root.vars.get('--font-size-base'), `${id.tokens.typeScale.base / 16}rem`);
    id.tokens.spacing.scale.forEach((s, i) => assert.equal(root.vars.get(`--space-${i}`), `${s}px`));
    for (const size of ['sm', 'md', 'lg']) {
      assert.ok(root.vars.has(`--shadow-${size}`) && media.vars.has(`--shadow-${size}`), `${f}: shadow ${size} in both modes`);
      if (id.tokens.shadow.light[size].length === 0) assert.equal(root.vars.get(`--shadow-${size}`), '0 0 #0000');
    }
  }
});

test('[1.8] shadows are written exactly (offsets, blur, spread, color with alpha, inset)', () => {
  const id = structuredClone(IDENTITIES[0][1]);
  id.tokens.shadow.light.md = [
    { x: 0, y: 4, blur: 12, spread: -2, color: '#1f2937', alpha: 0.08 },
    { x: 0, y: 1, blur: 0, spread: 1, color: '#000000', alpha: 1, inset: true }
  ];
  id.tokens.shadow.light.sm = [];
  const root = cssBlocks(generate.valueFiles(id)['tokens.css']).find((b) => b.head === ':root');
  assert.equal(root.vars.get('--shadow-md'), '0px 4px 12px -2px rgb(31 41 55 / 0.08), inset 0px 1px 0px 1px rgb(0 0 0 / 1)');
  assert.equal(root.vars.get('--shadow-sm'), '0 0 #0000', 'not "none": a shadow list containing none is invalid and would drop focus rings');
  const tok = JSON.parse(generate.valueFiles(id)['tokens.json']).shadow.light;
  assert.deepEqual(tok.md.$value, [
    { color: { colorSpace: 'srgb', components: [0.1216, 0.1608, 0.2157], alpha: 0.08, hex: '#1f2937' }, offsetX: { value: 0, unit: 'px' }, offsetY: { value: 4, unit: 'px' }, blur: { value: 12, unit: 'px' }, spread: { value: -2, unit: 'px' } },
    { color: { colorSpace: 'srgb', components: [0, 0, 0], hex: '#000000' }, offsetX: { value: 0, unit: 'px' }, offsetY: { value: 1, unit: 'px' }, blur: { value: 0, unit: 'px' }, spread: { value: 1, unit: 'px' }, inset: true }
  ]);
  assert.equal(tok.sm.$value.color.alpha, 0, 'no shadow = fully transparent layer');
});

test('[1.8] theme.css is a Tailwind v4 theme: @theme with the documented namespaces, dark values switched by variables', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const css = generate.valueFiles(id)['theme.css'];
    assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /@import/, `${f}: a shared theme file does not import tailwindcss itself`);
    const blocks = cssBlocks(css);
    const theme = blocks.find((b) => b.head === '@theme' && b.context.length === 0);
    assert.ok(theme, `${f}: @theme block`);
    for (const role of ROLES) assert.equal(theme.vars.get(`--color-${kebab(role)}`), id.tokens.color.light[role]);
    for (const ramp of ['primary', 'secondary', 'neutral']) RAMP_STEPS.forEach((s, i) => assert.equal(theme.vars.get(`--color-${ramp}-${s}`), id.tokens.color.ramps[ramp][i]));
    for (const role of ['heading', 'body', 'numerals']) assert.ok(theme.vars.has(`--font-${role}`));
    assert.equal(theme.vars.get('--font-sans'), theme.vars.get('--font-body'));
    const textSizes = [...theme.vars.keys()].filter((k) => /^--text-[a-z0-9]+$/.test(k));
    assert.equal(textSizes.length, id.tokens.typeScale.steps.length, `${f}: one --text-* per step`);
    for (const k of textSizes) assert.ok(theme.vars.has(`${k}--line-height`), `${f}: ${k}--line-height`);
    assert.equal(theme.vars.get('--text-base'), `${id.tokens.typeScale.base / 16}rem`);
    assert.equal(theme.vars.get('--leading-ar'), String(id.tokens.font.lineHeight.ar));
    assert.equal(theme.vars.get('--leading-en'), String(id.tokens.font.lineHeight.en));
    for (const r of ['sm', 'md', 'lg', 'full']) assert.equal(theme.vars.get(`--radius-${r}`), `${id.tokens.radius[r]}px`);
    // Tailwind copies @theme shadow values into utilities at build time: they must point at runtime variables
    for (const s of ['sm', 'md', 'lg']) assert.equal(theme.vars.get(`--shadow-${s}`), `var(--hawiya-shadow-${s})`);
    assert.equal(theme.vars.get('--spacing'), `${id.tokens.spacing.unit}px`);
    const light = blocks.find((b) => b.head === ':root' && b.context.join('|') === '@layer theme');
    const media = blocks.find((b) => b.head === ':root:not([data-theme="light"])' && b.context.join('|') === '@layer theme|@media (prefers-color-scheme: dark)');
    const forced = blocks.find((b) => b.head === ':root[data-theme="dark"]' && b.context.join('|') === '@layer theme');
    assert.ok(light && media && forced, `${f}: mode values inside @layer theme`);
    assert.equal(light.vars.get('color-scheme'), 'light');
    for (const b of [media, forced]) assert.equal(b.vars.get('color-scheme'), 'dark');
    const tokensRoot = cssBlocks(generate.valueFiles(id)['tokens.css']).find((b) => b.head === ':root');
    const tokensDark = cssBlocks(generate.valueFiles(id)['tokens.css']).find((b) => b.head === ':root[data-theme="dark"]');
    for (const s of ['sm', 'md', 'lg']) {
      assert.equal(light.vars.get(`--hawiya-shadow-${s}`), tokensRoot.vars.get(`--shadow-${s}`), `${f}: light shadow ${s}`);
      assert.equal(media.vars.get(`--hawiya-shadow-${s}`), tokensDark.vars.get(`--shadow-${s}`), `${f}: dark shadow ${s}`);
      assert.equal(forced.vars.get(`--hawiya-shadow-${s}`), tokensDark.vars.get(`--shadow-${s}`), `${f}: forced dark shadow ${s}`);
    }
    for (const role of ROLES) {
      assert.equal(media.vars.get(`--color-${kebab(role)}`), id.tokens.color.dark[role]);
      assert.equal(forced.vars.get(`--color-${kebab(role)}`), id.tokens.color.dark[role]);
    }
    // the dark: variant follows the same rule as the variables
    const variant = blocks.filter((b) => b.context[0] === '@custom-variant dark').map((b) => b.head);
    assert.deepEqual(variant, [
      '&:where(:root:not([data-theme="light"]), :root:not([data-theme="light"]) *)',
      '@media (prefers-color-scheme: dark)',
      // on <html> only, where the dark values are (B-026): not on an inner section marked dark
      '&:where(:root[data-theme="dark"], :root[data-theme="dark"] *)'
    ], `${f}: @custom-variant dark`);
  }
});

test('[1.8] no left / right anywhere in the generated CSS or token names (logical properties only, R-092)', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const files = generate.valueFiles(id);
    for (const name of ['tokens.css', 'theme.css']) assert.doesNotMatch(files[name], /\b(left|right)\b/i, `${f} ${name}`);
    const keys = [];
    JSON.parse(files['tokens.json'], (k, v) => (keys.push(k), v));
    assert.ok(!keys.some((k) => /\b(left|right)\b/i.test(k)), `${f}: tokens.json key`);
  }
});

test('[1.8] the identity name never reaches the CSS, and is escaped in JSON', () => {
  const id = structuredClone(IDENTITIES[0][1]);
  id.name = 'X */ body { display: none } /* "quoted" \\ back';
  assert.equal(validateMod.check('identity', id).valid, true);
  const files = generate.valueFiles(id);
  for (const name of ['tokens.css', 'theme.css']) assert.ok(!files[name].includes('display: none') && !files[name].includes(id.name), name);
  assert.ok(JSON.parse(files['tokens.json']).$description.includes(id.name));
  assert.equal(JSON.parse(files['identity.json']).name, id.name);
});

test('[1.8] same identity, same bytes (no dates, no randomness)', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const a = generate.valueFiles(id);
    const b = generate.valueFiles(structuredClone(id));
    for (const name of VALUE_FILES) assert.equal(a[name], b[name], `${f} ${name}`);
    assert.doesNotMatch(Object.values(a).join('\n'), /20\d\d-\d\d-\d\d|T\d\d:\d\d/, `${f}: no dates`);
  }
});

test('[1.8] a test page colored only by tokens.css shows the light and dark values in a real browser', async (t) => {
  const c = await chrome.launch();
  if (!c) return t.skip('Chrome not found (set CHROME_PATH to run this check)');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-tokens-'));
  try {
    const id = IDENTITIES.find(([f]) => f === 'identity-bilingual-landing.json')[1];
    fs.writeFileSync(path.join(dir, 'tokens.css'), generate.valueFiles(id)['tokens.css']);
    fs.writeFileSync(
      path.join(dir, 'page.html'),
      `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="tokens.css"><style>
        body { background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height-ar); margin: 0; }
        .btn { background: var(--color-primary); color: var(--color-on-primary); border-radius: var(--radius-md); padding-inline: var(--space-4); font-size: var(--font-size-lg); box-shadow: var(--shadow-md); }
        .card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
      </style></head><body><div class="card"><button class="btn">زر</button></div></body></html>`
    );
    await c.open('file://' + path.join(dir, 'page.html'));
    const read = () =>
      c.eval(`(() => { const s = (q) => getComputedStyle(document.querySelector(q)); const toHex = (rgb) => '#' + rgb.match(/\\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
        return { bg: toHex(s('body').backgroundColor), text: toHex(s('body').color), btn: toHex(s('.btn').backgroundColor), btnText: toHex(s('.btn').color),
          card: toHex(s('.card').backgroundColor), border: toHex(s('.card').borderTopColor), radius: s('.btn').borderTopLeftRadius, pad: s('.btn').paddingInlineStart,
          size: s('.btn').fontSize, font: s('body').fontFamily, scheme: s('html').colorScheme }; })()`);
    const expect = (mode) => ({
      bg: id.tokens.color[mode].background,
      text: id.tokens.color[mode].onSurface,
      btn: id.tokens.color[mode].primary,
      btnText: id.tokens.color[mode].onPrimary,
      card: id.tokens.color[mode].surface,
      border: id.tokens.color[mode].border
    });
    const pick = (r) => ({ bg: r.bg, text: r.text, btn: r.btn, btnText: r.btnText, card: r.card, border: r.border });
    const setTheme = (v) => c.eval(v ? `document.documentElement.setAttribute('data-theme', '${v}')` : `document.documentElement.removeAttribute('data-theme')`);

    await c.media([{ name: 'prefers-color-scheme', value: 'light' }]);
    let r = await read();
    assert.deepEqual(pick(r), expect('light'), 'system light');
    assert.equal(r.radius, `${id.tokens.radius.md}px`);
    assert.equal(r.pad, `${id.tokens.spacing.scale[4]}px`);
    assert.equal(r.size, `${id.tokens.typeScale.steps[id.tokens.typeScale.steps.indexOf(id.tokens.typeScale.base) + 1]}px`);
    // CHG-4 (task 6.2): the fixture's pair has a Latin size adjustment (0.96), so the stack starts with the adjusted family.
    assert.match(r.font, /^"IBM Plex Sans Hawiya 96", "IBM Plex Sans", "IBM Plex Sans Arabic", system-ui, sans-serif$/);
    assert.equal(r.scheme, 'light');

    await c.media([{ name: 'prefers-color-scheme', value: 'dark' }]);
    r = await read();
    assert.deepEqual(pick(r), expect('dark'), 'system dark');
    assert.equal(r.scheme, 'dark');

    await setTheme('light');
    assert.deepEqual(pick(await read()), expect('light'), 'system dark, page forces light');
    await c.media([{ name: 'prefers-color-scheme', value: 'light' }]);
    await setTheme('dark');
    assert.deepEqual(pick(await read()), expect('dark'), 'system light, page forces dark');
    await setTheme(null);
    assert.deepEqual(pick(await read()), expect('light'), 'back to system light');
  } finally {
    c.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('[1.8] generate.js source is plain ASCII, so the generated bytes never depend on the page charset', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'picker', 'js', 'core', 'generate.js'), 'utf8');
  const bad = [...src].map((ch, i) => [ch, i]).filter(([ch]) => ch.charCodeAt(0) > 0x7e);
  assert.deepEqual(bad.slice(0, 5), []);
});

/* =====================================================================================================
 * Task 1.9: the full DESIGN.md from a full identity.
 * ===================================================================================================== */

const contrastMod = require('../picker/js/core/contrast.js');

function exportDtcg(markdown) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-export-'));
  const file = path.join(dir, 'DESIGN.md');
  fs.writeFileSync(file, markdown);
  try {
    return JSON.parse(execFileSync(process.execPath, [LINT_BIN, 'export', '--format', 'dtcg', file], { encoding: 'utf8' }));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// 'Build order' (catalog plan, phase 4) comes right after the overview.
const SECTIONS_1_9 = [
  'Overview', 'Build order', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Components', "Do's and Don'ts",
  'Iconography', 'Motion', 'Numbers & Calendar', 'Arabic & Direction (العربي والاتجاه)'
];

function sectionText(md, title) {
  const body = md.split('\n---\n').slice(1).join('\n---\n');
  const start = body.indexOf(`\n## ${title}\n`);
  assert.ok(start !== -1, `missing section ${title}`);
  const next = body.indexOf('\n## ', start + 4);
  return body.slice(start, next === -1 ? undefined : next);
}

const mainFont = (id, role) => {
  const ref = id.tokens.font[role];
  return id.project.language === 'en' ? ref.latin || ref.arabic : ref.arabic || ref.latin;
};

test('[1.9] DESIGN.md passes the official lint with 0 errors and 0 warnings for every identity', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const report = lint(generate.designMd(id));
    const problems = report.findings.filter((x) => x.severity !== 'info');
    assert.deepEqual(problems, [], `${f}: ${JSON.stringify(problems, null, 2)}`);
    assert.equal(report.summary.errors, 0);
    assert.equal(report.summary.warnings, 0);
  }
});

test('[1.9] sections: the standard ones in order, then icons, motion, numbers & calendar, Arabic & direction', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const md = generate.designMd(id);
    const headings = md.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3));
    assert.deepEqual(headings, SECTIONS_1_9, f);
    assert.match(md, /^---\nversion: alpha\nname: /, f);
    assert.ok(md.endsWith('\n') && !md.endsWith('\n\n'), `${f}: ends with one newline`);
  }
});

test('[1.9] front matter (read back by the official tool) carries the identity values', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const md = generate.designMd(id);
    const out = exportDtcg(md);
    const hex = (name) => {
      assert.ok(out.color && out.color[name], `${f}: color ${name} missing`);
      return out.color[name].$value.hex;
    };
    for (const role of ROLES) {
      assert.equal(hex(kebab(role)), id.tokens.color.light[role], `${f} light ${role}`);
      assert.equal(hex(`dark-${kebab(role)}`), id.tokens.color.dark[role], `${f} dark ${role}`);
    }
    const ui = generate.uiColors;
    for (const [mode, prefix] of [['light', ''], ['dark', 'dark-']]) {
      const c = ui(id.tokens.color[mode]);
      assert.equal(hex(`${prefix}focus-ring`), c.focusRing, `${f} ${mode} focus ring`);
      assert.equal(hex(`${prefix}control-border`), c.controlBorder, `${f} ${mode} control border`);
    }
    const fm = md.split('\n---\n')[0];
    for (const r of ['sm', 'md', 'lg', 'full']) assert.match(fm, new RegExp(`\\n  ${r}: "${id.tokens.radius[r]}px"\\n`), `${f} rounded ${r}`);
    assert.match(fm, new RegExp(`\\n  body-md:\\n    fontFamily: "${mainFont(id, 'body')}"\\n    fontSize: "${id.tokens.typeScale.base}px"\\n`), `${f}: body-md`);
    const numFont = id.extensions.numerals === 'arab' ? id.tokens.font.numerals.arabic || id.tokens.font.numerals.latin : id.tokens.font.numerals.latin || id.tokens.font.numerals.arabic;
    assert.match(fm, new RegExp(`\\n  numeric-md:\\n    fontFamily: "${numFont}"\\n`), `${f}: numeric-md uses the family that draws the digits`);
    const lh = id.project.language === 'en' ? id.tokens.font.lineHeight.en : id.tokens.font.lineHeight.ar;
    assert.equal(out.typography['body-md'].$value.lineHeight, lh, `${f}: line height survives the official read-back`);
    assert.equal(out.typography['body-md'].$value.fontSize.value, id.tokens.typeScale.base);
    assert.match(fm, /\n {4}fontFeature: "\\"tnum\\" 1"\n/, `${f}: tabular numbers`);
    id.tokens.spacing.scale.forEach((s, i) => assert.match(fm, new RegExp(`\\n  space-${i}: "${s}px"\\n`), `${f} space-${i}`));
    assert.match(fm, new RegExp(`\\n  unit: "${id.tokens.spacing.unit}px"\\n`));
    for (const size of id.tokens.typeScale.steps) assert.ok(fm.includes(`fontSize: "${size}px"`), `${f}: size ${size}`);
  }
});

test('[1.9] focus ring and control borders reach 3:1 against background and surface in both modes (closes B-001 for DESIGN.md)', () => {
  const check = (set, label) => {
    const c = generate.uiColors(set);
    for (const k of ['focusRing', 'controlBorder']) {
      for (const bg of [set.background, set.surface]) {
        assert.ok(contrastMod.ratio(c[k], bg) >= 3, `${label}: ${k} ${c[k]} on ${bg} = ${contrastMod.ratio(c[k], bg)}`);
      }
    }
    return c;
  };
  for (const [f, id] of ALL_IDENTITIES) for (const mode of ['light', 'dark']) check(id.tokens.color[mode], `${f} ${mode}`);
  // every primary on a 17-level grid of sRGB (4,913 colors), through the real mode derivation
  let usedPrimary = 0;
  let replaced = 0;
  for (let r = 0; r <= 255; r += 16) {
    for (let g = 0; g <= 255; g += 16) {
      for (let b = 0; b <= 255; b += 16) {
        const hex = '#' + [r, g, b].map((x) => Math.min(x, 255).toString(16).padStart(2, '0')).join('');
        const m = modes.derive(hex);
        for (const mode of ['light', 'dark']) {
          const c = check(m[mode], `${hex} ${mode}`);
          if (c.focusRing === m[mode].primary) usedPrimary++;
          else replaced++;
        }
      }
    }
  }
  assert.ok(usedPrimary > 0 && replaced > 0, `${usedPrimary} kept primary, ${replaced} replaced`);
  // the B-001 example: a light primary is not used for the ring on white
  const yellow = modes.derive('#ffff00').light;
  assert.notEqual(generate.uiColors(yellow).focusRing, yellow.primary);
});

test('[1.9] icons, motion, numbers, calendar, Arabic rules, mirroring and the Latin size adjustment are written out', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const md = generate.designMd(id);
    const ext = id.extensions;
    const icons = sectionText(md, 'Iconography');
    for (const v of [ext.icons.library, ext.icons.weight, ext.icons.fill, ext.icons.container]) assert.ok(icons.includes(v), `${f}: icons ${v}`);
    const motion = sectionText(md, 'Motion');
    assert.ok(motion.includes('(`' + ext.motion + '`)'), `${f}: motion level`);
    assert.ok(motion.includes('prefers-reduced-motion'), `${f}: reduced motion`);
    const nums = sectionText(md, 'Numbers & Calendar');
    assert.ok(nums.includes(ext.numerals === 'arab' ? 'nu-arab' : 'nu-latn'), `${f}: numbering system`);
    assert.ok(nums.includes(`ca-${ext.calendar}`), `${f}: calendar`);
    assert.ok(nums.includes('tabular-nums'), `${f}: tabular numbers`);
    const ar = sectionText(md, SECTIONS_1_9[SECTIONS_1_9.length - 1]);
    for (const m of ext.rtl.mirror) assert.ok(ar.includes(`\`${m}\``), `${f}: mirror ${m}`);
    for (const m of ext.rtl.neverMirror) assert.ok(ar.includes(`\`${m}\``), `${f}: never mirror ${m}`);
    assert.ok(ar.indexOf('Mirror in right-to-left') < ar.indexOf('Never mirror'), f);
    assert.ok(ar.includes('margin-inline-start') && ar.includes('inset-inline-start'), `${f}: logical properties`);
    assert.ok(ar.includes(String(id.tokens.font.lineHeight.ar)), `${f}: Arabic line height`);
    for (const role of ['heading', 'body', 'numerals']) {
      const ref = id.tokens.font[role];
      if (ref.latinSizeAdjust !== undefined && ref.arabic && ref.latin) {
        assert.ok(sectionText(md, 'Typography').includes(`Latin size adjustment: **${ref.latinSizeAdjust}**`), `${f}: latin size adjust for ${role}`);
        assert.ok(sectionText(md, 'Typography').includes('size-adjust'), `${f}: how to apply it`);
      }
    }
    const lang = { ar: 'lang="ar" dir="rtl"', en: 'lang="en" dir="ltr"', 'ar+en': 'lang="ar" dir="rtl"' }[id.project.language];
    assert.ok(ar.includes(lang), `${f}: html lang/dir`);
    if (id.project.language === 'ar+en') assert.ok(ar.includes('lang="en" dir="ltr"'), `${f}: English pages`);
    // light and dark colors, and the shadows of both modes, are in the prose too
    const colors = sectionText(md, 'Colors');
    for (const role of ROLES) for (const mode of ['light', 'dark']) assert.ok(colors.includes(id.tokens.color[mode][role]), `${f} prose ${mode} ${role}`);
    const elev = sectionText(md, 'Elevation & Depth');
    assert.ok(elev.includes('data-theme'), `${f}: modes explained`);
    for (const l of id.leaveToAI) assert.ok(sectionText(md, 'Overview').includes(l), `${f}: left to AI ${l}`);
  }
});

test('[1.9] contrast figures in the prose are the measured ones, never rounded up to a threshold', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const md = generate.designMd(id);
    for (const mode of ['light', 'dark']) {
      const s = id.tokens.color[mode];
      const shown = contrastMod.display(contrastMod.ratio(s.onPrimary, s.primary));
      assert.ok(sectionText(md, 'Colors').includes(`${s.onPrimary} on ${s.primary}: ${shown}:1`), `${f} ${mode}: ${shown}`);
    }
  }
});

test('[1.9] the identity name cannot break the front matter or the markdown', () => {
  const id = structuredClone(IDENTITIES[0][1]);
  for (const name of ['## Colors', '"quoted" \\ name: x', '---', '*bold* _x_ [link](http://x) `code` | pipe', 'Right # name', 'هوية \u{1F3A8}']) {
    id.name = name;
    assert.equal(validateMod.check('identity', id).valid, true, name);
    const md = generate.designMd(id);
    const report = lint(md);
    assert.deepEqual(report.findings.filter((x) => x.severity !== 'info'), [], name);
    assert.deepEqual(md.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3)), SECTIONS_1_9, name);
    assert.equal(md.split('\n').filter((l) => l === '---').length, 2, `${name}: exactly two front matter fences`);
    assert.ok(md.includes('\nname: ' + JSON.stringify(name) + '\n'), name);
  }
});

test('[1.9] same identity, same bytes; an invalid identity is refused', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    assert.equal(generate.designMd(id), generate.designMd(structuredClone(id)), f);
    assert.doesNotMatch(generate.designMd(id), /20\d\d-\d\d-\d\d/, `${f}: no dates`);
  }
  assert.throws(() => generate.designMd({ ...IDENTITIES[0][1], schemaVersion: 2 }), /identity is not valid/);
});

test('[1.9] a ratio just under 4.5 is shown as 4.49, never 4.50; the heading carries no markdown from the name', () => {
  const id = structuredClone(IDENTITIES[0][1]);
  id.tokens.color.light.primary = '#6363f8'; // white on it: 4.4961:1
  id.tokens.color.light.onPrimary = '#ffffff';
  const md = generate.designMd(id);
  assert.ok(md.includes('#ffffff on #6363f8: 4.49:1'), 'measured value, not rounded up');
  assert.ok(!md.includes('#ffffff on #6363f8: 4.5:1'));
  id.name = '[click](javascript:alert(1)) *x* `y` #z';
  const heading = generate.designMd(id).split('\n---\n')[1].split('\n').find((l) => l.startsWith('# '));
  assert.doesNotMatch(heading.slice(2), /[[\]`*#<>|\\_]/, heading);
});

test('[1.9] focus ring and control border are real variables in tokens.css, theme.css and tokens.json, per mode', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const files = generate.valueFiles(id);
    const css = cssBlocks(files['tokens.css']);
    const theme = cssBlocks(files['theme.css']);
    const tok = JSON.parse(files['tokens.json']);
    for (const mode of ['light', 'dark']) {
      const ui = generate.uiColors(id.tokens.color[mode]);
      const cssBlock = css.find((b) => b.head === (mode === 'light' ? ':root' : ':root[data-theme="dark"]'));
      const themeBlock = theme.find((b) => b.head === (mode === 'light' ? '@theme' : ':root[data-theme="dark"]'));
      for (const [name, v] of [['focus-ring', ui.focusRing], ['control-border', ui.controlBorder]]) {
        assert.equal(cssBlock.vars.get(`--color-${name}`), v, `${f} tokens.css ${mode} ${name}`);
        assert.equal(themeBlock.vars.get(`--color-${name}`), v, `${f} theme.css ${mode} ${name}`);
        assert.equal(tok.color[mode][name].$value.hex, v, `${f} tokens.json ${mode} ${name}`);
      }
    }
    const md = generate.designMd(id);
    assert.ok(md.includes('--color-focus-ring') && md.includes('outline-focus-ring') && md.includes('--color-control-border'), `${f}: DESIGN.md names the variables`);
  }
});

test('[1.9] the text contrast target follows the project level (AAA = 7:1) and pairs below it are marked', () => {
  const id = structuredClone(IDENTITIES.find(([f]) => f === 'identity-bilingual-landing.json')[1]);
  assert.equal(id.project.contrast, 'AAA');
  let md = generate.designMd(id);
  const colors = sectionText(md, 'Colors');
  assert.ok(colors.includes('The AAA target is 7:1 for body text'), 'AAA target stated');
  assert.ok(colors.includes('#ffffff on #2563eb: 5.17:1` (below the 7:1 target: large text only)'), 'pair below 7:1 marked');
  assert.ok(!/: [0-6]\.\d+:1` \(text allowed\)/.test(colors), 'no status color under 7:1 is allowed as text');
  assert.ok(sectionText(md, "Do's and Don'ts").includes('7:1 or more (WCAG AAA)'));
  id.project.contrast = 'AA';
  md = generate.designMd(id);
  assert.ok(sectionText(md, 'Colors').includes('The AA target is 4.5:1 for body text'));
  assert.ok(!sectionText(md, 'Colors').includes('#ffffff on #2563eb: 5.17:1` (below'), '5.17 meets AA');
});

test('[1.9] bilingual projects get per-language number and date formats; mirroring uses :dir(); spacing maps to Tailwind', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const md = generate.designMd(id);
    const nums = sectionText(md, 'Numbers & Calendar');
    const nu = id.extensions.numerals === 'arab' ? 'arab' : 'latn';
    assert.ok(nums.includes(`"ar-u-ca-${id.extensions.calendar}-nu-${nu}"`), `${f}: Arabic dates`);
    assert.ok(nums.includes(`"en-u-ca-${id.extensions.calendar}-nu-latn"`), `${f}: English dates always use Western digits`);
    assert.ok(nums.includes(`"ar-u-nu-${nu}"`) && nums.includes('"en-u-nu-latn"'), `${f}: number formats`);
    for (const loc of nums.match(/"(?:ar|en)-u-[a-z0-9-]+"/g)) {
      const tag = JSON.parse(loc);
      assert.deepEqual(Intl.getCanonicalLocales(tag), [tag], `${f}: ${tag} is a canonical BCP 47 tag`);
    }
    assert.ok(sectionText(md, SECTIONS_1_9[SECTIONS_1_9.length - 1]).includes(':dir(rtl) { scale: -1 1; }'), `${f}: mirroring example`);
    const layout = sectionText(md, 'Layout');
    id.tokens.spacing.scale.forEach((sp, k) => {
      const mult = sp / id.tokens.spacing.unit;
      assert.ok(layout.includes(`${sp}px (\`--space-${k}\`${Number.isInteger(mult) ? `, \`p-${mult}\`` : ''})`), `${f}: step ${k}`);
    });
  }
});

test('[1.9] the Latin size adjustment is applied to the font (@font-face size-adjust), never by element selectors', () => {
  const id = IDENTITIES.find(([f]) => f === 'identity-bilingual-landing.json')[1];
  const md = generate.designMd(id);
  const pctOf = (x) => `${Math.round(x * 10000) / 100}%`;
  assert.ok(md.includes(`size-adjust: ${pctOf(id.tokens.font.body.latinSizeAdjust)};`), 'percent form of the value');
  assert.doesNotMatch(md, /\[lang="en"\][^`]*font-size/, 'no element font-size rule (it shrinks whole English headings)');
});

test('[1.9] with Western digits and two families, the numbers font is the Latin one (it comes first in the stack)', () => {
  const id = structuredClone(IDENTITIES.find(([f]) => f === 'identity-bilingual-landing.json')[1]);
  id.extensions.numerals = 'latn';
  const fm = generate.designMd(id).split('\n---\n')[0];
  assert.match(fm, new RegExp(`\\n  numeric-md:\\n    fontFamily: "${id.tokens.font.numerals.latin}"\\n`));
  id.extensions.numerals = 'arab';
  assert.match(generate.designMd(id).split('\n---\n')[0], new RegExp(`\\n  numeric-md:\\n    fontFamily: "${id.tokens.font.numerals.arabic}"\\n`));
});

test('[1.9] an AAA project whose colors only reach AA gets an explicit warning; marks below 3:1 say do not use', () => {
  const id = structuredClone(IDENTITIES.find(([f]) => f === 'identity-bilingual-landing.json')[1]);
  const m = modes.derive('#2563eb');
  id.tokens.color = { light: m.light, dark: m.dark, ramps: m.ramps };
  const colors = sectionText(generate.designMd(id), 'Colors');
  assert.match(colors, /\*\*Warning:\*\* this identity does not meet the AAA target \(7:1\) for: light text on primary/);
  id.project.contrast = 'AA';
  assert.doesNotMatch(sectionText(generate.designMd(id), 'Colors'), /does not meet the AA target/);
  const low = structuredClone(IDENTITIES[0][1]);
  low.tokens.color.light.onPrimary = low.tokens.color.light.primary === '#ffffff' ? '#eeeeee' : low.tokens.color.light.primary;
  assert.ok(sectionText(generate.designMd(low), 'Colors').includes('(below 3:1: do not use)'));
});

/* =====================================================================================================
 * Task 1.10: style-guide.html, a standalone page showing the identity in both modes.
 * ===================================================================================================== */

const SG_SECTIONS = ['colors', 'fonts', 'scale', 'radius', 'shadows', 'buttons', 'cards'];

test('[1.10] a standalone page: no scripts at all, a policy that forbids them, logical properties only', () => {
  for (const [f, id] of ALL_IDENTITIES) {
    const html = generate.styleGuide(id);
    assert.match(html, /^<!doctype html>\n<html lang="(ar|en)" dir="(rtl|ltr)">\n/, f);
    const lang = id.project.language === 'en' ? 'en" dir="ltr' : 'ar" dir="rtl';
    assert.ok(html.includes(`<html lang="${lang}">`), `${f}: lang/dir`);
    assert.ok(html.includes('<meta charset="utf-8">'), f);
    const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(html);
    assert.ok(csp, `${f}: CSP meta`);
    assert.match(csp[1], /default-src 'none'/);
    assert.doesNotMatch(csp[1], /script-src/, 'no script source is allowed at all');
    assert.doesNotMatch(html, /<script|javascript:|\son[a-z]+\s*=/i, `${f}: no script, no event handler`);
    const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
    assert.ok(css, `${f}: inline style`);
    assert.doesNotMatch(css, /\b(left|right)\b/i, `${f}: logical properties only`);
    for (const mode of ['light', 'dark']) {
      const panel = html.split(`<section class="mode" data-mode="${mode}"`)[1];
      assert.ok(panel, `${f}: ${mode} panel`);
      for (const s of SG_SECTIONS) assert.ok(panel.includes(`data-section="${s}"`), `${f}: ${mode} ${s}`);
    }
    for (const role of ['heading', 'body', 'numerals']) {
      for (const fam of [id.tokens.font[role].arabic, id.tokens.font[role].latin].filter(Boolean)) {
        assert.ok(html.includes(`https://fonts.googleapis.com/css2?family=${fam.replace(/ /g, '+')}&amp;display=swap`), `${f}: font link ${fam}`);
      }
    }
    assert.ok(html.endsWith('</html>\n'), f);
    assert.ok(html.includes('<h1 dir="auto">'), `${f}: the name keeps its own direction`);
    assert.doesNotMatch(css, /opacity/, `${f}: text color comes from identity roles, not transparency`);
    assert.ok(!/<span class="en">/.test(html) && html.includes('<span class="en" lang="en">'), `${f}: English labels marked lang="en"`);
    assert.ok(html.includes(`<code dir="ltr">${id.tokens.color.light.primary}</code>`), `${f}: hex codes keep left-to-right order in RTL pages`);
    assert.equal(html, generate.styleGuide(structuredClone(id)), `${f}: same bytes`);
    assert.doesNotMatch(html, /20\d\d-\d\d-\d\d/, `${f}: no dates`);
  }
});

test('[1.10] text from the identity is escaped; a name with a script tag never reaches the page', () => {
  assert.equal(generate.escapeHtml(`<script>alert("x")</script> & 'q'`), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;q&#39;');
  const id = structuredClone(IDENTITIES[0][1]);
  id.name = '<script>alert(1)</script>';
  assert.throws(() => generate.styleGuide(id), /identity is not valid/, 'the identity checker refuses angle brackets in the name');
  id.name = '&lt;script&gt;alert(1)&lt;/script&gt; "x" \'y\'';
  const html = generate.styleGuide(id);
  assert.ok(html.includes('&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt; &quot;x&quot; &#39;y&#39;'), 'entities stay literal text');
  assert.doesNotMatch(html, /<script/i);
});

test('[1.10] in a real browser: no errors, the name shows as plain text, both modes show the identity values', async (t) => {
  const c = await chrome.launch();
  if (!c) return t.skip('Chrome not found (set CHROME_PATH to run this check)');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-sg-'));
  try {
    for (const [f, base] of IDENTITIES) {
      const id = structuredClone(base);
      id.name = '&lt;script&gt;alert(1)&lt;/script&gt; "x" \'y\' & ' + base.name;
      const file = path.join(dir, f.replace('.json', '.html'));
      fs.writeFileSync(file, generate.styleGuide(id));
      await c.open('file://' + file);
      const r = await c.eval(`(() => {
        const toHex = (rgb) => { const m = rgb.match(/[\\d.]+/g); return m ? '#' + m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('') : rgb; };
        const cs = (el) => getComputedStyle(el);
        const panel = (mode) => document.querySelector('section.mode[data-mode="' + mode + '"]');
        const out = { title: document.title, h1: document.querySelector('h1').textContent, scripts: document.scripts.length, modes: {} };
        for (const mode of ['light', 'dark']) {
          const p = panel(mode);
          const sw = {};
          p.querySelectorAll('[data-role]').forEach((el) => { sw[el.dataset.role] = toHex(cs(el.querySelector('.chip')).backgroundColor); });
          const btn = p.querySelector('.btn-primary');
          const sec = p.querySelector('.btn-secondary');
          const card = p.querySelector('.card');
          const sizes = [...p.querySelectorAll('[data-size]')].map((el) => [el.dataset.size, cs(el).fontSize]);
          out.modes[mode] = { sw, bg: toHex(cs(p).backgroundColor), text: toHex(cs(p).color),
            btn: [toHex(cs(btn).backgroundColor), toHex(cs(btn).color), cs(btn).borderTopLeftRadius],
            sec: [toHex(cs(sec).backgroundColor), toHex(cs(sec).color), toHex(cs(sec).borderTopColor)],
            card: [toHex(cs(card).backgroundColor), cs(card).borderTopLeftRadius, cs(card).boxShadow], sizes };
        }
        out.overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
        return out; })()`);
      const shownName = id.name;
      assert.equal(r.h1, shownName, `${f}: name shown as text`);
      assert.ok(r.title.includes(shownName), `${f}: title`);
      assert.equal(r.scripts, 0);
      assert.equal(r.overflow, false, `${f}: no horizontal scroll`);
      for (const mode of ['light', 'dark']) {
        const set = id.tokens.color[mode];
        const ui = generate.uiColors(set);
        const m = r.modes[mode];
        for (const role of ROLES) assert.equal(m.sw[kebab(role)], set[role], `${f} ${mode} swatch ${role}`);
        assert.equal(m.sw['focus-ring'], ui.focusRing);
        assert.equal(m.sw['control-border'], ui.controlBorder);
        assert.deepEqual([m.bg, m.text], [set.background, set.onSurface], `${f} ${mode} panel`);
        assert.deepEqual(m.btn, [set.primary, set.onPrimary, `${id.tokens.radius.md}px`], `${f} ${mode} primary button`);
        assert.deepEqual(m.sec, [set.surface, set.accentText, ui.controlBorder], `${f} ${mode} secondary button`);
        assert.equal(m.card[0], set.surface);
        assert.equal(m.card[1], `${id.tokens.radius.lg}px`);
        const noShadow = m.card[2] === 'none' || /^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px$/.test(m.card[2]);
        assert.equal(noShadow, id.tokens.shadow[mode].md.length === 0, `${f} ${mode} card shadow: ${m.card[2]}`);
        assert.deepEqual(m.sizes.map(([, px]) => parseFloat(px)).reverse(), id.tokens.typeScale.steps, `${f} ${mode} type scale (shown largest first)`);
      }
    }
    const errs = c.errors().filter((e) => !/fonts\.(googleapis|gstatic)\.com/.test(e.url + e.text) && !/ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED/.test(e.text));
    assert.deepEqual(errs, [], 'no page errors (font downloads excepted)');
  } finally {
    c.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// Task 6.2 (CHG-4, R-103): the Latin size adjustment as @font-face rules in tokens.css, theme.css and style-guide.html.
function libraryIdentity(fontsTemplate, overrides) {
  const resolve = require('../picker/js/core/resolve.js');
  const build = require('../tools/build.js');
  const data = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
  const calm = data.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const [element, template] of Object.entries(calm.templates)) selections[element] = { template };
  selections.fonts = { template: fontsTemplate };
  if (overrides) selections.fonts.overrides = overrides;
  return resolve.resolve({ name: 'T', selections }, data);
}

test('[6.2] two families with the value 1: no rule and the stacks as before; an adjusted pair: the rules of every recorded face', () => {
  const plainPair = generate.valueFiles(libraryIdentity('pair-zain-figtree'));
  // Task 7.2: the families under their own names (R-107), but no size-adjusted rule.
  for (const f of ['tokens.css', 'theme.css'])
    assert.ok(!/(^|[\s;{])size-adjust:/m.test(plainPair[f]) && !/"[^"]+ Hawiya \d/.test(plainPair[f]), f);
  assert.match(plainPair['tokens.css'], /--font-body: "Figtree", "Zain", /);
  assert.ok(!generate.styleGuide(libraryIdentity('pair-zain-figtree')).includes('@font-face'));

  const id = libraryIdentity('pair-amiri-eb-garamond');
  const css = generate.valueFiles(id)['tokens.css'];
  const record = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'library', 'font-faces.json'), 'utf8')).families['EB Garamond'];
  const blocks = [...css.matchAll(/@font-face \{([^}]*)\}/g)].map((m) => m[1]).filter((b) => b.includes('"EB Garamond Hawiya 135"'));
  assert.equal(blocks.length, record.faces.length, 'one adjusted rule per recorded face (3 weights × latin-ext, latin)');
  record.faces.forEach((f, i) => {
    assert.ok(blocks[i].includes(`src: url(${f.url}) format("woff2");`), `face ${i}: file`);
    assert.ok(blocks[i].includes(`unicode-range: ${f.unicodeRange};`), `face ${i}: range`);
    assert.ok(blocks[i].includes(`font-weight: ${f.weight};`), `face ${i}: weight`);
    assert.ok(blocks[i].includes('font-style: normal;') && blocks[i].includes('font-display: swap;'), `face ${i}`);
  });
  assert.ok(css.indexOf('@font-face') < css.indexOf(':root {'), 'the rules come before the variables');
  assert.ok(generate.valueFiles(id)['theme.css'].indexOf('@font-face') < generate.valueFiles(id)['theme.css'].indexOf('@theme {'));
  // The Tailwind default text font follows too.
  assert.match(generate.valueFiles(id)['theme.css'], /--font-sans: "EB Garamond Hawiya 135", "EB Garamond", "Amiri", /);
  // tokens.json and identity.json are unchanged by the adjustment: the names and value stay as they were.
  assert.ok(!generate.valueFiles(id)['tokens.json'].includes('Hawiya 135'));
});

test('[6.2] DESIGN.md says the rules are ready and not to add size-adjust again; the old instruction stays without rules', () => {
  const md = generate.designMd(libraryIdentity('pair-amiri-eb-garamond'));
  assert.match(md, /The Latin size adjustment is already applied in tokens\.css and theme\.css: their `@font-face` rules declare \*\*EB Garamond\*\* again as `"EB Garamond Hawiya 135"` with `size-adjust: 135%;`/);
  assert.match(md, /do not add `size-adjust` yourself and do not change font sizes for Latin text/);
  assert.ok(!md.includes('when self-hosting the font'), 'the old instruction is gone');
  const report = lint(md);
  assert.deepEqual([report.summary.errors, report.summary.warnings], [0, 0]);
  // A pair with the value 1: no adjustment text that asks for anything new.
  assert.ok(!generate.designMd(libraryIdentity('pair-zain-figtree')).includes('already applied'));
});

test('[6.2] without recorded rules nothing changes; unsound recorded rules are refused, never written into CSS', () => {
  const dir = path.join(__dirname, '..', 'picker', 'js', 'core');
  const id = libraryIdentity('pair-amiri-eb-garamond');
  const run = (fontFaces) => {
    const sandbox = { self: { Hawiya: { data: { fontFaces } } } };
    for (const f of ['schemas.js', 'validate.js', 'contrast.js', 'recipe.js', 'generate.js']) vm().runInNewContext(fs.readFileSync(path.join(dir, f), 'utf8'), sandbox);
    sandbox.text = JSON.stringify(id);
    return vm().runInNewContext('self.Hawiya.generate.valueFiles(JSON.parse(text))["tokens.css"]', sandbox);
  };
  const none = run({});
  assert.ok(!none.includes('@font-face') && none.includes('--font-body: "EB Garamond", "Amiri", '), 'no record: the stack as before');
  // Task 7.2: no record, so both families keep their @import lines (CHG-5) at the top.
  assert.equal((none.match(/^@import url\("https:\/\/fonts\.googleapis\.com\/css2\?family=(Amiri|EB\+Garamond)[:&]/gm) || []).length, 4);
  const good = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'library', 'font-faces.json'), 'utf8')).families;
  assert.equal(run(good), generate.valueFiles(id)['tokens.css'], 'the page data gives the same file as Node');
  for (const [what, change] of [
    ['a file elsewhere', (f) => (f.url = 'https://example.com/s/x/v1/a.woff2')],
    ['a range that leaves the rule', (f) => (f.unicodeRange = 'U+0000-00FF; } * { color: red')],
    ['another weight', (f) => (f.weight = '400; color: red')]
  ]) {
    const bad = JSON.parse(JSON.stringify(good));
    change(bad['EB Garamond'].faces[0]);
    assert.throws(() => run(bad), /recorded @font-face rules of "EB Garamond" are not sound/, what);
  }
});
const vm = () => require('node:vm');

// Review of 6.2: a value that rounds to 100% is the value 1; a role whose family the record lacks keeps the old
// instruction next to the ready one; the reference variables say the value is already applied.
test('[6.2] a value rounding to 100% writes no rule; a role without recorded rules keeps its instruction; no double adjustment', () => {
  const near = generate.valueFiles(libraryIdentity('pair-amiri-eb-garamond', { 'latin-size-adjust': 1.00001 }))['tokens.css'];
  assert.ok(!/(^|[\s;{])size-adjust:/m.test(near) && !/Hawiya \d/.test(near) && near.includes('--font-body: "EB Garamond", "Amiri", '), '1.00001 is 100%');

  const id = libraryIdentity('pair-amiri-eb-garamond');
  const css = generate.valueFiles(id)['tokens.css'];
  assert.match(css, /\/\* Latin size adjustment: already applied by the @font-face rules above; for reference only, never multiply sizes by it \*\/\n {2}--font-heading-latin-size-adjust: 1\.35;/);
  assert.ok(!generate.valueFiles(libraryIdentity('pair-zain-figtree'))['tokens.css'].includes('already applied'), 'value 1: no comment');

  // A hand-edited identity: the heading pairs a Latin family the record lacks, with its own value.
  const mixed = JSON.parse(JSON.stringify(id));
  mixed.tokens.font.heading = { arabic: 'Amiri', latin: 'Roboto', fallback: ['ui-serif', 'serif'], latinSizeAdjust: 1.1 };
  const md = generate.designMd(mixed);
  assert.match(md, /declare \*\*EB Garamond\*\* again as `"EB Garamond Hawiya 135"`/);
  assert.match(md, /Apply a Latin size adjustment to the font itself, not to elements: add the `size-adjust` descriptor to the `@font-face` rules of the Latin family \(for example `size-adjust: 110%;`/);
  assert.match(generate.valueFiles(mixed)['tokens.css'], /--font-heading: "Roboto", "Amiri", /);
  // Task 7.2: the family the record lacks keeps its @import lines, and DESIGN.md names it; the others have rules.
  const mixedCss = generate.valueFiles(mixed)['tokens.css'];
  assert.deepEqual(mixedCss.match(/^@import .*$/gm), [
    '@import url("https://fonts.googleapis.com/css2?family=Roboto&display=swap");',
    '@import url("https://fonts.googleapis.com/css2?family=Roboto:wght@700&display=swap");'
  ]);
  assert.ok(mixedCss.includes('  font-family: "Amiri";') && mixedCss.includes('  font-family: "EB Garamond";'));
  assert.match(md, /Except \*\*Roboto\*\*: tokens\.css loads it with `@import`, which a browser ignores unless tokens\.css comes before any other CSS/);
});

// Task 7.2 (CHG-6, R-107; replaces the @import lines of 6.8): tokens.css and theme.css declare every font of the
// identity under its own name, every recorded face, and carry no @import, for every published font template.
test('[7.2] tokens.css and theme.css have the rules of every family of the identity and no @import, for every published font template', () => {
  const build = require('../tools/build.js');
  const lib = build.load(path.join(__dirname, '..', 'library'));
  const data = build.select(lib).data;
  assert.ok(data.templates.fonts.length > 40, 'the published font templates');
  for (const tpl of data.templates.fonts) {
    const id = libraryIdentity(tpl.id);
    const files = generate.valueFiles(id);
    const families = [];
    for (const role of ['heading', 'body', 'numerals'])
      for (const fam of [id.tokens.font[role].arabic, id.tokens.font[role].latin]) if (fam && !families.includes(fam)) families.push(fam);
    for (const f of ['tokens.css', 'theme.css']) {
      const css = files[f];
      assert.ok(!/^@import /m.test(css), `${tpl.id} ${f}: no @import`);
      const blocks = [...css.matchAll(/@font-face \{([^}]*)\}/g)].map((m) => m[1]);
      for (const fam of families) {
        const own = blocks.filter((b) => b.includes(`  font-family: "${fam}";`));
        const faces = lib.fontFaces.families[fam].faces;
        assert.equal(own.length, faces.length, `${tpl.id} ${f}: every recorded face of ${fam}`);
        faces.forEach((face, i) => {
          assert.ok(own[i].includes(`src: url(${face.url}) format("woff2");`), `${tpl.id} ${f} ${fam} ${i}: file`);
          assert.ok(own[i].includes(`unicode-range: ${face.unicodeRange};`), `${tpl.id} ${f} ${fam} ${i}: range`);
          assert.ok(own[i].includes(`font-weight: ${face.weight};`) && !own[i].includes('size-adjust'), `${tpl.id} ${f} ${fam} ${i}`);
        });
      }
      // Only the identity's families, and the adjusted ones (CHG-4) from latin and latin-ext faces only.
      for (const b of blocks) {
        const fam = /font-family: "([^"]+)";/.exec(b)[1];
        if (families.includes(fam)) continue;
        const m = / Hawiya [0-9.]+$/.exec(fam);
        assert.ok(m && families.includes(fam.slice(0, m.index)), `${tpl.id} ${f}: unexpected family ${fam}`);
        const latin = fam.slice(0, m.index);
        assert.ok(
          lib.fontFaces.families[latin].faces.some((x) => b.includes(`src: url(${x.url})`) && x.subset !== 'arabic'),
          `${tpl.id} ${f}: the adjusted ${fam} uses Latin faces only`
        );
      }
      assert.ok(css.indexOf('@font-face') < css.search(/:root \{|@theme \{/), `${tpl.id} ${f}: the rules come first`);
    }
  }
  // One family for both languages: its rules, no @import.
  const cairo = generate.valueFiles(libraryIdentity('pair-cairo'))['tokens.css'];
  assert.ok(!/^@import /m.test(cairo) && cairo.includes('  font-family: "Cairo";'));
});

// Review of 7.2: the theme.css header and DESIGN.md say what loads a family the record lacks, also when none is recorded.
test('[7.2] a family without recorded rules is named in theme.css and DESIGN.md; with none recorded, DESIGN.md says so', () => {
  const id = libraryIdentity('pair-amiri-eb-garamond');
  const mixed = JSON.parse(JSON.stringify(id));
  mixed.tokens.font.heading = { ...mixed.tokens.font.heading, latin: 'Roboto' };
  const theme = generate.valueFiles(mixed)['theme.css'];
  assert.ok(theme.includes(' * The @font-face rules below load the identity fonts from the Google Fonts files, except Roboto:\n * this file does not load it; add the Google Fonts links of DESIGN.md.'));
  assert.ok(!theme.includes('  font-family: "Roboto";') && !/^@import /m.test(theme));
  assert.match(generate.designMd(mixed), /Except \*\*Roboto\*\*: tokens\.css loads it with `@import`, which a browser ignores unless tokens\.css comes before any other CSS, and theme\.css does not load it, so add its links below to every page\./);
  assert.ok(generate.valueFiles(id)['theme.css'].includes(' * The @font-face rules below load every font of the identity from the Google Fonts files.\n'));

  const none = JSON.parse(JSON.stringify(id));
  for (const role of ['heading', 'body', 'numerals']) none.tokens.font[role] = { ...none.tokens.font[role], arabic: 'Foo Arabic', latin: 'Roboto' };
  const files = generate.valueFiles(none);
  assert.ok(files['theme.css'].includes(' * This file loads no font: add the Google Fonts links of DESIGN.md.') && !files['theme.css'].includes('@font-face {'));
  assert.ok(files['tokens.css'].includes(' * The @import lines load Foo Arabic, Roboto from Google Fonts; a browser takes them only while this file\n * comes before any other CSS.\n */'));
  const md = generate.designMd(none);
  assert.ok(md.includes('Fonts load from Google Fonts. tokens.css loads them with `@import` lines, which a browser ignores unless tokens.css comes before any other CSS, and theme.css does not load them, so add these links to the `<head>` of every page:'));
  assert.ok(!md.includes('Except **') && !md.includes('load every font of the identity themselves'));
});

// Task 8.1 (CHG-7, R-109): a device font (system-ui) keeps its place in the font stacks, but gets no Google Fonts link,
// no @import, no @font-face rule and is never named as a font without a record; with device fonts only, nothing loads.
test('[8.1] a device font as the Latin family: in the stacks, with no link, @import or rule, and not named as unrecorded', () => {
  const id = libraryIdentity('pair-amiri-eb-garamond');
  for (const role of ['heading', 'body', 'numerals']) id.tokens.font[role] = { ...id.tokens.font[role], latin: 'system-ui' };
  const files = generate.valueFiles(id);
  const md = generate.designMd(id);
  const guide = generate.styleGuide(id);
  for (const [f, text] of [['tokens.css', files['tokens.css']], ['theme.css', files['theme.css']], ['DESIGN.md', md], ['style-guide.html', guide]]) {
    assert.ok(!/@import url\(/.test(text), `${f}: no @import line`);
    assert.ok(!/family=system-ui/.test(text), `${f}: no Google Fonts address for system-ui`);
    assert.ok(!text.includes('font-family: "system-ui";') && !text.includes('system-ui Hawiya'), `${f}: no @font-face rule for system-ui`);
  }
  // The headers and DESIGN.md: every loaded font is recorded, so none is named as missing.
  assert.ok(files['tokens.css'].includes(' * The @font-face rules below load every font of the identity from the Google Fonts files, so linking or\n'));
  assert.ok(files['theme.css'].includes(' * The @font-face rules below load every font of the identity from the Google Fonts files.\n'));
  assert.ok(!md.includes('Except **') && !md.includes('tokens.css loads them with `@import`'), 'DESIGN.md names no unrecorded font');
  assert.match(md, /- \*\*Body:\*\* Arabic \*\*Amiri\*\*, Latin \*\*system-ui\*\*, then /, 'the role still lists it');
  assert.deepEqual(/```html\n([\s\S]*?)\n```/.exec(md)[1].split('\n'), [
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri&amp;display=swap">',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&amp;display=swap">'
  ]);
  assert.ok(files['tokens.css'].includes('  font-family: "Amiri";'), 'the Arabic family keeps its rules');
  // The stack keeps the order: the Latin family first, then the Arabic one, then the fallbacks. Task 9.1 (B-123): a
  // device font is written as CSS reads it, unquoted (a quoted "system-ui" names a font that does not exist).
  assert.match(files['tokens.css'], /--font-body: system-ui, "Amiri", /);
  assert.equal(generate.deviceFont(' System-UI '), true);
  assert.equal(generate.deviceFont('-apple-system'), true);
  assert.equal(generate.deviceFont('BlinkMacSystemFont'), true);
  assert.equal(generate.deviceFont('Inter'), false);

  // Device fonts only: nothing to load, and the files say so instead of pointing to links or @import lines.
  for (const role of ['heading', 'body', 'numerals']) id.tokens.font[role] = { ...id.tokens.font[role], arabic: 'system-ui' };
  const only = generate.valueFiles(id);
  const onlyMd = generate.designMd(id);
  assert.ok(!only['tokens.css'].includes('@font-face') && !/^@import /m.test(only['tokens.css']));
  assert.ok(only['theme.css'].includes(' * Every font of the identity is one the device already has: there is no font file to load.\n'));
  assert.ok(onlyMd.includes('Every font of the identity is one the device already has (a system font or a generic family): there is no font file to load and no link to add.'));
  // (The chosen parts' code, phase 5, has html blocks of its own: only a font link block counts here.)
  assert.ok(!onlyMd.includes('```html\n<link') && !onlyMd.includes('@import` lines, which'), 'no links and no @import story');
  assert.ok(!generate.styleGuide(id).includes('fonts.googleapis.com/css2?'), 'the style guide links no font');
});

// Task 9.1 (CHG-8, R-109, B-123, B-124): a device font is unquoted in every font stack, so the browser takes it as the
// device's own font even when the fallbacks do not name it (serif pairs); only known names or a "-" name without
// spaces are system fonts.
test('[9.1] a device font is unquoted in the font stacks of tokens.css and theme.css; systemFont reads names only', () => {
  const id = libraryIdentity('pair-amiri-eb-garamond');
  assert.ok(!id.tokens.font.numerals.fallback.includes('system-ui'), 'a serif pair: its fallbacks do not repeat system-ui');
  id.tokens.font.numerals = { ...id.tokens.font.numerals, latin: 'system-ui' };
  id.tokens.font.heading = { ...id.tokens.font.heading, latin: 'BlinkMacSystemFont' };
  const files = generate.valueFiles(id);
  assert.match(files['tokens.css'], /--font-numerals: system-ui, "Amiri", ui-serif, serif;/);
  assert.match(files['tokens.css'], /--font-heading: BlinkMacSystemFont, "Amiri", ui-serif, serif;/);
  assert.match(files['theme.css'], /--font-numerals: system-ui, "Amiri", ui-serif, serif;/);
  for (const f of ['tokens.css', 'theme.css']) assert.ok(!/"system-ui"|"BlinkMacSystemFont"/.test(files[f]), f);
  // tokens.json keeps the plain names (DTCG fontFamily strings).
  assert.ok(JSON.parse(files['tokens.json']).font.family.numerals.$value.includes('system-ui'));
  assert.equal(generate.systemFont('-apple-system'), true);
  assert.equal(generate.systemFont(' -apple-system '), true);
  assert.equal(generate.systemFont('Apple Color Emoji'), true);
  assert.equal(generate.systemFont('  -SF Pro by Apple'), false);
  assert.equal(generate.systemFont('-'), false);
  assert.equal(generate.deviceFont('-foo bar'), false);
});

// Task 7.2: a hand-edited identity that uses a recorded Arabic family as its Latin one, with its own value: the
// adjusted family takes that family's Latin faces only, so Arabic letters are never scaled.
test('[7.2] the adjusted family never takes arabic faces', () => {
  const id = libraryIdentity('pair-amiri-eb-garamond');
  id.tokens.font.body = { ...id.tokens.font.body, latin: 'Cairo', latinSizeAdjust: 1.1 };
  const css = generate.valueFiles(id)['tokens.css'];
  const adjusted = [...css.matchAll(/@font-face \{([^}]*)\}/g)].map((m) => m[1]).filter((b) => b.includes('"Cairo Hawiya 110"'));
  const cairo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'library', 'font-faces.json'), 'utf8')).families.Cairo.faces;
  assert.equal(adjusted.length, cairo.filter((f) => f.subset !== 'arabic').length);
  for (const f of cairo.filter((x) => x.subset === 'arabic')) assert.ok(!adjusted.some((b) => b.includes(f.url)), 'no arabic file');
});

test('[6.8, 7.2] DESIGN.md says tokens.css and theme.css load the fonts and gives the same links as the style guide', () => {
  const id = libraryIdentity('pair-amiri-eb-garamond');
  const md = generate.designMd(id);
  assert.ok(
    md.includes(
      'Fonts load from the Google Fonts files. tokens.css and theme.css load every font of the identity themselves with `@font-face` rules, so linking or importing either one is enough, wherever it comes among your stylesheets; add no Google Fonts links or `@import` lines for them. Only for the font stacks without either file, add these links to the `<head>` of every page:'
    )
  );
  assert.ok(!md.includes('Except **'), 'every family is recorded');
  const block = /```html\n([\s\S]*?)\n```/.exec(md);
  assert.ok(block, 'an html code block with the links');
  assert.deepEqual(block[1].split('\n'), [
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri&amp;display=swap">',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&amp;display=swap">',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond&amp;display=swap">',
    // the semibold where the family has it (EB Garamond does, Amiri does not), as tokens.css has it (B-119)
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@600&amp;display=swap">',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@700&amp;display=swap">'
  ]);
  const guide = generate.styleGuide(id);
  for (const l of block[1].split('\n')) assert.ok(guide.includes(l), `the style guide has ${l}`);
  assert.ok(!md.includes('Load the fonts from Google Fonts.'), 'the old vague sentence is gone');
});

// Owner's request, 2026-11-30: the project types for apps built outside the browser.
test('DESIGN.md names the new project types; computer and mobile apps are told how to carry the web values', () => {
  const resolveMod = require('../picker/js/core/resolve.js');
  const bundleMod = require('../picker/js/core/bundle.js');
  const buildMod = require('../tools/build.js');
  const data = buildMod.select(buildMod.load(require('path').join(__dirname, '..', 'library'))).data;
  const ready = data.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolveMod.ELEMENTS) selections[e] = { template: ready.templates[e] };
  const md = (type) =>
    bundleMod.build(resolveMod.resolve({ name: 'T', selections, project: { type } }, data)).files['DESIGN.md'];
  for (const [type, label, native] of [
    ['mobile-app', 'mobile app', true],
    ['desktop-app', 'desktop app', true],
    ['browser-extension', 'browser extension', false],
    ['web-app', 'web application', false]
  ]) {
    const text = md(type);
    assert.ok(text.includes(`Design identity for a ${label} (`), type);
    assert.equal(text.includes(`- Built as a ${label}: the values here are written for the web`), native, type);
    assert.equal(text.includes('- Platform: web. Contrast target'), !native, type);
    assert.doesNotMatch(text, /undefined/, type);
  }
});

// DESIGN.md without its build order (catalog plan, phase 4): the build order names the sections the file has, so the
// tests that check "a section is added and the rest stays the same" compare the rest without it (its own test is
// tests/native.test.js).
function designMdNoOrder(id) {
  const md = generate.designMd(id);
  const at = md.indexOf('## Build order\n');
  if (at === -1) return md;
  return md.slice(0, at) + md.slice(md.indexOf('\n## ', at + 3) + 1);
}

/* ---------- motion values (add-ons batch 1): written only for an identity with extensions.motionSpec ---------- */

const SPEC = {
  duration: { fast: 120, base: 150, slow: 180 },
  easing: { standard: [0, 0, 0.58, 1], enter: [0, 0, 0.58, 1], exit: [0.42, 0, 1, 1] },
  distance: 4
};

test('motion: without motionSpec nothing about it is written; with it, --motion-* variables and DESIGN.md prose', () => {
  for (const [f, base] of IDENTITIES) {
    assert.equal('motionSpec' in base.extensions, false, `${f}: the fixtures are from before motionSpec`);
    const before = generate.valueFiles(base);
    for (const name of ['tokens.css', 'theme.css']) assert.doesNotMatch(before[name], /--motion-/, `${f} ${name}`);
    assert.doesNotMatch(generate.designMd(base), /--motion-/, f);
    assert.equal(generate.cssVariables(base, 'light').some((p) => p[0].startsWith('--motion-')), false, f);

    const id = structuredClone(base);
    id.extensions.motionSpec = structuredClone(SPEC);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const files = generate.valueFiles(id);
    const css = files['tokens.css'];
    for (const [k, v] of [
      ['--motion-duration-fast', '120ms'],
      ['--motion-duration-base', '150ms'],
      ['--motion-duration-slow', '180ms'],
      ['--motion-ease-standard', 'cubic-bezier(0, 0, 0.58, 1)'],
      ['--motion-ease-exit', 'cubic-bezier(0.42, 0, 1, 1)'],
      ['--motion-distance', '4px']
    ]) {
      assert.ok(css.includes(`  ${k}: ${v};`), `${f}: tokens.css ${k}`);
      assert.ok(files['theme.css'].includes(`${k}: ${v};`), `${f}: theme.css ${k}`);
    }
    // Under reduced motion every duration and the movement become 0, in both files.
    for (const name of ['tokens.css', 'theme.css']) {
      const at = files[name].indexOf('@media (prefers-reduced-motion: reduce)');
      assert.ok(at > 0, `${f} ${name}`);
      const block = files[name].slice(at, files[name].indexOf('}', at));
      for (const k of ['fast', 'base', 'slow']) assert.ok(block.includes(`--motion-duration-${k}: 0ms;`), `${f} ${name} ${k}`);
      assert.ok(block.includes('--motion-distance: 0px;'), `${f} ${name}`);
    }
    // Every other line is as before: the motion lines are only added.
    const added = css.split('\n').filter((l) => !before['tokens.css'].split('\n').includes(l));
    for (const l of added) assert.match(l, /motion|^\s*:root \{$|^\s*\}$|^$/, `${f}: ${l}`);
    // The preview gets the same values.
    assert.equal(new Map(generate.cssVariables(id, 'dark')).get('--motion-duration-base'), '150ms');
    // DESIGN.md: prose in the Motion section (the front matter is unchanged), and the official check still passes.
    const md = generate.designMd(id);
    const motion = sectionText(md, 'Motion');
    assert.ok(motion.includes('`--motion-duration-base` (150ms)') && motion.includes('`--motion-distance` (4px)'), f);
    const front = (s) => s.slice(0, s.indexOf('\n---', 4));
    assert.equal(front(md), front(generate.designMd(base)), `${f}: front matter`);
    const r = lint(md);
    assert.equal(r.summary.errors + r.summary.warnings, 0, `${f}: ${JSON.stringify(r.findings)}`);
  }
  // No motion: the prose says nothing animates.
  const still = structuredClone(IDENTITIES[0][1]);
  still.extensions.motion = 'none';
  still.extensions.motionSpec = { ...structuredClone(SPEC), duration: { fast: 0, base: 0, slow: 0 }, distance: 0 };
  assert.match(sectionText(generate.designMd(still), 'Motion'), /every `--motion-duration-\*` is 0ms/);
});

/* ---------- form fields and alerts (add-ons batch 1): named only for an identity that has them ---------- */

test('inputs and alerts: DESIGN.md names the two styles only for an identity that has them; nothing else changes', () => {
  for (const [f, base] of IDENTITIES) {
    assert.deepEqual(Object.keys(base.extensions.components), ['button', 'card'], `${f}: from before the elements`);
    const before = generate.designMd(base);
    assert.doesNotMatch(before, /Form field style|Alert and toast style/, f);
    const id = structuredClone(base);
    id.extensions.components.input = 'input-pill';
    id.extensions.components.alert = 'alert-banner';
    const after = generate.designMd(id);
    const line = '- Form field style: `input-pill`. Alert and toast style: `alert-banner`.';
    assert.equal(after.replace(line + '\n', ''), before, `${f}: only the new line`);
    assert.ok(after.includes('`. Card style: `' + base.extensions.components.card + '`.\n' + line + '\n'), f);
    // The CSS files do not depend on them.
    const a = generate.valueFiles(base);
    const b = generate.valueFiles(id);
    for (const name of ['tokens.css', 'theme.css']) assert.equal(b[name], a[name], `${f} ${name}`);
  }
});

/* ---------- numbers, dates and currency (add-ons batch 2) ---------- */

const localeMod = require('../picker/js/core/locale.js');
const withLocale = (base, parts, template = 'locale-sa-modern') => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  Object.assign(id.extensions, parts, { rtl });
  id.selections.locale = { template };
  return id;
};

test('locale: DESIGN.md gains a Locale section only for an identity that chose one; the CSS stays as it was', () => {
  for (const [f, base] of IDENTITIES) {
    for (const k of ['currency', 'phone', 'address']) assert.equal(k in base.extensions, false, `${f}: from before`);
    const before = generate.designMd(base);
    assert.doesNotMatch(before, /## Locale|riyal|<svg/i, f);
    const id = withLocale(base, { currency: 'symbol', phone: 'intl', address: 'short' });
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = generate.designMd(id);
    // Everything before the new section is the same, and the section sits right after Numbers & Calendar.
    const at = after.indexOf('## Locale\n');
    assert.ok(at > after.indexOf('## Numbers & Calendar') && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    const a = generate.valueFiles(base);
    const b = generate.valueFiles(id);
    for (const name of ['tokens.css', 'theme.css']) assert.equal(b[name], a[name], `${f} ${name}`);
    assert.equal(generate.styleGuide(id), generate.styleGuide(base), `${f}: style guide`);
    // The official DESIGN.md check still passes.
    const r = lint(after);
    assert.equal(r.summary.errors, 0, `${f}: ${JSON.stringify(r.findings)}`);
  }
});

test('locale: the riyal sign travels in DESIGN.md as SAMA’s SVG, with its rules; other currencies are words', () => {
  const [, base] = IDENTITIES[0];
  const md = generate.designMd(withLocale(base, { currency: 'symbol', phone: 'local', address: 'full' }));
  const svg = /```svg\n(<svg[^\n]+<\/svg>)\n```/.exec(md);
  assert.ok(svg, 'an svg block');
  assert.equal(svg[1], localeMod.riyalSvgText());
  for (const d of localeMod.RIYAL.paths) assert.ok(svg[1].includes(`d="${d}"`));
  assert.match(md, /left of the number with a space/);
  assert.match(md, /one third of its height/);
  assert.match(md, /U\+20C1/);
  assert.match(md, /never replace it with the old ligature U\+FDFC/);
  assert.match(md, /aria-label="ريال سعودي"/);
  assert.match(md, /https:\/\/www\.sama\.gov\.sa\/en-US\/Currency\/SRS\/Pages\/Guideline\.aspx/);
  assert.match(md, /`050 123 4567`/);
  assert.match(md, /`2929 King Fahd Road, Al Olaya, Riyadh 12214 - 7788`/);
  assert.match(md, /\*\*Mixed text:\*\*/);
  for (const [cur, ar, en] of [
    ['abbr', '1,250 ر.س', 'SAR 1,250'],
    ['code', '1,250 SAR', 'SAR 1,250'],
    ['word', '1,250 ريال', 'SAR 1,250']
  ]) {
    const m = generate.designMd(withLocale(base, { currency: cur, phone: 'intl', address: 'short' }));
    assert.doesNotMatch(m, /```svg/, cur);
    assert.ok(m.includes('`' + ar + '`') && m.includes('`' + en + '`'), cur);
    assert.match(m, /`\+966 50 123 4567`/, cur);
    assert.match(m, /`RRRD2929`/, cur);
  }
});

test('locale: the calendar «both» is written as Hijri then Gregorian, with both Intl formats', () => {
  const [, base] = IDENTITIES[0];
  const id = withLocale(base, { currency: 'abbr', phone: 'local', address: 'full' }, 'locale-sa-official');
  id.extensions.calendar = 'both';
  id.extensions.numerals = 'latn';
  const md = generate.designMd(id);
  assert.match(md, /Calendar: \*\*Hijri \(Umm al-Qura\) and Gregorian\*\*/);
  assert.ok(md.includes('`' + localeMod.sampleDate('ar', 'latn', 'both') + '`'));
  assert.ok(md.includes('ar-u-ca-islamic-umalqura-nu-latn') && md.includes('ar-u-ca-gregory-nu-latn'));
  assert.doesNotMatch(md, /-u-ca-both/);
});

/* ---------- account screens (add-ons batch 3) ---------- */

const withAccount = (base, account, template = 'account-card') => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  Object.assign(id.extensions, { account }, { rtl });
  id.selections.account = { template };
  return id;
};
const CARD = { layout: 'card', method: 'password', providers: ['google', 'apple'], signup: 'short' };

test('account: DESIGN.md gains an Account screens section only for an identity that chose them; the rest stays', () => {
  for (const [f, base] of IDENTITIES) {
    assert.equal('account' in base.extensions, false, `${f}: from before`);
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /Account screens|one-time-code/, f);
    const id = withAccount(base, CARD);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    // Everything before the new section is the same, and it sits before the Arabic section.
    const at = after.indexOf('## Account screens\n');
    assert.ok(at > after.indexOf('## Numbers & Calendar') && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    assert.equal(
      after.slice(after.indexOf('## Arabic & Direction')),
      before.slice(before.indexOf('## Arabic & Direction'))
    );
    const a = generate.valueFiles(base);
    const b = generate.valueFiles(id);
    for (const name of ['tokens.css', 'theme.css']) assert.equal(b[name], a[name], `${f} ${name}`);
    assert.equal(generate.styleGuide(id), generate.styleGuide(base), `${f}: style guide`);
    const r = lint(after);
    assert.equal(r.summary.errors, 0, `${f}: ${JSON.stringify(r.findings)}`);
    assert.equal(r.summary.warnings, 0, `${f}: ${JSON.stringify(r.findings)}`);
  }
});

test('account: the section names the screens, the chosen parts, the provider guidelines, security and accessibility', () => {
  const [, base] = IDENTITIES[0];
  const md = generate.designMd(withAccount(base, CARD));
  const section = md.slice(md.indexOf('## Account screens'), md.indexOf('## Arabic & Direction'));
  assert.match(section, /\(account `account-card`\)/);
  for (const screen of [
    'sign in',
    'sign up',
    'forgot password',
    'verification code (OTP)',
    'profile',
    'subscription and invoices',
    'delete account'
  ])
    assert.ok(section.includes(screen), screen);
  assert.match(section, /\*\*Layout:\*\* a \*\*centered card\*\*/);
  assert.match(section, /\*\*Sign-in method:\*\* \*\*email and password\*\*/);
  assert.match(section, /\*\*Sign-up form:\*\* \*\*short\*\*/);
  assert.match(section, /\*\*Outside sign-in:\*\* Continue with Google, Continue with Apple,/);
  assert.match(section, /official button guidelines/);
  assert.match(section, /Sign in with Apple/);
  assert.match(section, /Google Identity/);
  assert.match(section, /Nafath integration guide/);
  // Security basics.
  assert.match(section, /never say whether an email or phone has an account/);
  assert.match(section, /rate-limit sign-in attempts, code requests and code checks/);
  assert.match(section, /again before deleting the account/);
  // Accessibility basics: the autocomplete values and errors next to their fields.
  for (const ac of ['`one-time-code`', '`email`', '`tel`', '`current-password`', '`new-password`'])
    assert.ok(section.includes(ac), ac);
  assert.match(section, /each error next to its field/);
  // The other parts, and no provider at all.
  const other = generate.designMd(
    withAccount(base, { layout: 'steps', method: 'otp', providers: ['nafath'], signup: 'full' }, 'account-steps')
  );
  assert.match(other, /\*\*one question per step\*\*/);
  assert.match(other, /\*\*phone number and a 6-digit code\*\*/);
  assert.match(other, /\*\*full\*\*: the name/);
  assert.match(other, /Sign in with Nafath \(`الدخول عبر نفاذ`\)/);
  const none = generate.designMd(
    withAccount(base, { layout: 'plain', method: 'link', providers: [], signup: 'short' }, 'account-plain')
  );
  assert.match(none, /\*\*Outside sign-in:\*\* none; the sign-in method only\./);
  assert.doesNotMatch(none, /official button guidelines/);
  assert.match(none, /\*\*email link\*\*/);
  assert.match(none, /\*\*plain page\*\*/);
});

test('account: a ready identity built through resolve carries the section, and one built without it does not', () => {
  const resolveMod = require('../picker/js/core/resolve.js');
  const build = require('../tools/build.js');
  const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
  const ready = DATA.identities.find((i) => i.id === 'government');
  const selections = {};
  for (const e of resolveMod.ELEMENTS) selections[e] = { template: ready.templates[e] };
  const md = generate.designMd(resolveMod.resolve({ name: ready.name.ar, selections }, DATA));
  assert.match(md, /\(account `account-phone`\)/);
  assert.match(md, /\*\*phone first\*\*/);
  delete selections.account;
  assert.doesNotMatch(generate.designMd(resolveMod.resolve({ name: ready.name.ar, selections }, DATA)), /## Account/);
});

/* ---------- charts (add-ons batch 4) ---------- */

const resolveCharts = require('../picker/js/core/resolve.js');
const modesCharts = require('../picker/js/core/modes.js');
const buildCharts = require('../tools/build.js');
const DATA_CHARTS = buildCharts.select(buildCharts.load(path.join(__dirname, '..', 'library'))).data;
const STYLE_CLEAN = {
  bars: 'rounded',
  lines: 'straight',
  weight: 'thin',
  area: 'none',
  grid: 'light',
  labels: 'axis',
  numbers: 'full',
  delta: 'arrow-color',
  live: 'dot'
};
// A golden identity with the charts chosen: the colors a template gives its own palette, a style, number cards.
const withCharts = (base, { colors = 'chart-okabe-ito', style = STYLE_CLEAN, kpi = 'kpi-plain' } = {}) => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  const chart = {};
  if (colors) {
    const tpl = DATA_CHARTS.templates['chart-colors'].find((t) => t.id === colors);
    chart.colors = modesCharts.chart(resolveCharts.chartSpec(tpl).spec, id.tokens.color);
    id.selections['chart-colors'] = { template: colors };
  }
  if (style) {
    chart.style = style;
    id.selections.charts = { template: 'charts-clean' };
  }
  if (Object.keys(chart).length) id.extensions.chart = chart;
  id.extensions.rtl = rtl;
  if (kpi) {
    id.extensions.components = { ...id.extensions.components, kpi };
    id.selections.kpi = { template: kpi };
  }
  return id;
};

test('charts: DESIGN.md gains a Charts section only for an identity that chose them; the rest stays', () => {
  for (const [f, base] of IDENTITIES) {
    assert.equal('chart' in base.extensions, false, `${f}: from before`);
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /## Charts|--color-chart|hw-kpi/, f);
    const id = withCharts(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Charts\n');
    assert.ok(at > after.indexOf('## Numbers & Calendar') && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    assert.equal(
      after.slice(after.indexOf('## Arabic & Direction')),
      before.slice(before.indexOf('## Arabic & Direction'))
    );
    assert.equal(generate.styleGuide(id), generate.styleGuide(base), `${f}: style guide`);
    const r = lint(after);
    assert.equal(r.summary.errors, 0, `${f}: ${JSON.stringify(r.findings)}`);
    assert.equal(r.summary.warnings, 0, `${f}: ${JSON.stringify(r.findings)}`);
  }
});

test('charts: tokens.css, theme.css and tokens.json carry the chart colors of each mode, only when chosen', () => {
  for (const [f, base] of IDENTITIES) {
    const a = generate.valueFiles(base);
    for (const name of ['tokens.css', 'theme.css', 'tokens.json'])
      assert.doesNotMatch(a[name], /chart/, `${f} ${name}`);
    // Only a style or number cards: no colors in the files.
    const noColors = generate.valueFiles(withCharts(base, { colors: null }));
    for (const name of ['tokens.css', 'theme.css']) assert.equal(noColors[name], a[name], `${f} ${name}`);
    const id = withCharts(base);
    const b = generate.valueFiles(id);
    const c = id.extensions.chart.colors;
    const css = b['tokens.css'];
    const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
    const forced = css.slice(css.lastIndexOf('{', css.lastIndexOf('}')), css.lastIndexOf('}'));
    for (const [block, mode] of [
      [root, 'light'],
      [forced, 'dark']
    ]) {
      c[mode].categorical.forEach((hex, i) =>
        assert.ok(block.includes(`--color-chart-${i + 1}: ${hex};`), `${f} ${mode}`)
      );
      c[mode].sequential.forEach((hex, i) => assert.ok(block.includes(`--color-chart-seq-${i + 1}: ${hex};`)));
      assert.ok(block.includes(`--color-chart-div-mid: ${c[mode].diverging[1]};`), `${f} ${mode}`);
    }
    // Every line of the earlier file is still there, in its order.
    const lines = css.split('\n');
    let k = 0;
    for (const l of a['tokens.css'].split('\n')) {
      while (k < lines.length && lines[k] !== l) k++;
      assert.ok(k < lines.length, `${f}: kept "${l}"`);
    }
    // Tailwind: in @theme (bg-chart-1 ...) and in the dark block.
    const theme = b['theme.css'];
    assert.ok(
      theme
        .slice(theme.indexOf('@theme {'), theme.indexOf('}', theme.indexOf('@theme {')))
        .includes(`--color-chart-1: ${c.light.categorical[0]};`)
    );
    assert.ok(theme.includes(`--color-chart-1: ${c.dark.categorical[0]};`), f);
    // tokens.json: a chart group under color, both modes with the same names.
    const json = JSON.parse(b['tokens.json']);
    assert.deepEqual(Object.keys(json.color.chart.light), Object.keys(json.color.chart.dark));
    assert.equal(json.color.chart.light['series-1'].$value.hex, c.light.categorical[0]);
    assert.equal(json.color.chart.dark['diverging-high'].$value.hex, c.dark.diverging[2]);
    assert.equal(json.color.$type, 'color');
    // The preview's variables are exactly those of tokens.css (preview.test.js checks the rest).
    const vars = new Map(generate.cssVariables(id, 'dark'));
    assert.equal(vars.get('--color-chart-8'), c.dark.categorical[7]);
  }
});

test('charts: the section gives the colors by role, the style, numbers, changes, cards, tooltips and accessibility', () => {
  const [, base] = IDENTITIES[0];
  const id = withCharts(base);
  const md = generate.designMd(id);
  const section = md.slice(md.indexOf('## Charts'), md.indexOf('## Arabic & Direction'));
  assert.match(section, /### Chart colors \(`chart-okabe-ito`\)/);
  id.extensions.chart.colors.light.categorical.forEach((hex, i) =>
    assert.ok(section.includes(`| Series ${i + 1} | ${hex} | ${id.extensions.chart.colors.dark.categorical[i]} |`))
  );
  assert.match(section, /\| Diverging mid \(the baseline\) \|/);
  assert.match(section, /never cycle/);
  assert.match(section, /use the first three only/);
  assert.match(section, /Status colors keep their meaning/);
  assert.match(section, /### Chart and number style \(`charts-clean`\)/);
  assert.match(section, /value ends rounded/);
  assert.match(section, /never two scales on one chart/);
  assert.match(section, /\*\*Numbers:\*\* in full everywhere \(`1,250,000`/);
  assert.match(section, /`▲ 12\.4%` in the success color, `▼ 3\.1%` in the danger color/);
  assert.match(section, /A fall that is good news/);
  assert.match(section, /### Number cards \(`kpi-plain`\)/);
  for (const c of ['.hw-kpi', '.hw-kpi-label', '.hw-kpi-value', '.hw-kpi-delta', '.hw-kpi-spark', '.hw-kpi-target'])
    assert.ok(section.includes('`' + c + '`'), c);
  assert.match(section, /\*\*Tooltips:\*\* on hover and on keyboard focus/);
  assert.match(section, /\*\*Legends:\*\* for two series or more/);
  assert.match(section, /never color alone/);
  assert.match(section, /a table of its data/);
  // The other parts.
  const other = generate.designMd(
    withCharts(base, {
      colors: null,
      kpi: null,
      style: {
        bars: 'square',
        lines: 'smooth',
        weight: 'bold',
        area: 'soft',
        grid: 'full',
        labels: 'direct',
        numbers: 'compact',
        delta: 'text',
        live: 'badge'
      }
    })
  );
  const o = other.slice(other.indexOf('## Charts'), other.indexOf('## Arabic & Direction'));
  assert.doesNotMatch(o, /### Chart colors|### Number cards/);
  assert.match(o, /square value ends/);
  assert.match(o, /a smooth curve/);
  assert.match(o, /3px lines/);
  assert.match(o, /a soft fill under lines/);
  assert.match(o, /hairlines in both directions/);
  assert.match(o, /values written on the chart, selectively/);
  assert.match(o, /\*\*Numbers:\*\* compact in charts and cards \(`1\.25M`/);
  assert.match(o, /notation: "compact"/);
  assert.match(o, /a sign only, in the text color: `\+12\.4%`, `-3\.1%`/);
  assert.match(o, /a rounded badge/);
  const r = lint(other);
  assert.equal(r.summary.errors + r.summary.warnings, 0, JSON.stringify(r.findings));
});

test('charts: every ready identity built through resolve carries the section; one built without them does not', () => {
  for (const ready of ['calm-corporate', 'government', 'dark-tech']) {
    const r = DATA_CHARTS.identities.find((i) => i.id === ready);
    const selections = {};
    for (const e of resolveCharts.ELEMENTS) selections[e] = { template: r.templates[e] };
    const id = resolveCharts.resolve({ name: r.name.ar, selections }, DATA_CHARTS);
    assert.match(generate.designMd(id), /## Charts\n/, ready);
    for (const e of ['chart-colors', 'charts', 'kpi']) delete selections[e];
    const old = resolveCharts.resolve({ name: r.name.ar, selections }, DATA_CHARTS);
    assert.doesNotMatch(generate.designMd(old), /## Charts/, ready);
    assert.doesNotMatch(generate.valueFiles(old)['tokens.css'], /chart/, ready);
  }
});

/* ---------- websites, part A (add-ons batch 5): header and menu, footer, site extras ---------- */

// A golden identity with the website elements chosen: a header with its behavior, a footer and site extras.
const withSite = (
  base,
  {
    header = 'header-pill',
    sticky = 'hide-on-scroll',
    menu = 'sheet',
    footer = 'footer-trust',
    extras = {
      whatsapp: 'pill',
      announce: 'rotating',
      cookies: 'card',
      language: 'text',
      toTop: 'button',
      stickyCta: 'mobile'
    }
  } = {}
) => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  const site = {};
  if (header) {
    site.header = { sticky, mobileMenu: menu };
    id.extensions.components = { ...id.extensions.components, header };
    id.selections.header = { template: header };
  }
  if (footer) {
    id.extensions.components = { ...id.extensions.components, footer };
    id.selections.footer = { template: footer };
  }
  if (extras) {
    site.extras = extras;
    id.selections['site-extras'] = { template: 'extras-saudi-store' };
  }
  if (Object.keys(site).length) id.extensions.site = site;
  id.extensions.rtl = rtl;
  return id;
};

test('websites: DESIGN.md gains a Website section only for an identity that chose them; the rest stays', () => {
  for (const [f, base] of IDENTITIES) {
    assert.equal('site' in base.extensions, false, `${f}: from before`);
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /## Website|hw-header|hw-footer/, f);
    const id = withSite(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Website\n');
    assert.ok(at > 0 && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    assert.equal(
      after.slice(after.indexOf('## Arabic & Direction')),
      before.slice(before.indexOf('## Arabic & Direction'))
    );
    const section = after.slice(at, after.indexOf('## Arabic & Direction'));
    assert.match(section, /### Header and menu \(`header-pill`\)/);
    for (const c of [
      '.hw-header',
      '.hw-brand',
      '.hw-nav',
      '.hw-nav-link',
      '.hw-header-actions',
      '.hw-menu-btn',
      '.hw-drawer'
    ])
      assert.ok(section.includes('`' + c + '`'), c);
    assert.match(section, /hides while the visitor scrolls down and comes back on the way up/);
    assert.match(section, /a \*\*sheet\*\* that rises from the bottom/);
    assert.match(section, /### Footer \(`footer-trust`\)/);
    for (const c of ['.hw-footer', '.hw-footer-cols', '.hw-footer-col', '.hw-footer-bottom', '.hw-footer-links'])
      assert.ok(section.includes('`' + c + '`'), c);
    assert.match(section, /commercial registration number and the VAT number/);
    assert.match(section, /official assets and guidelines/);
    assert.match(section, /### Site extras \(`extras-saudi-store`\)/);
    assert.match(section, /end side of the reading direction \(the left in Arabic, the right in English\)/);
    assert.match(section, /WhatsApp's official brand assets and guidelines/);
    assert.match(section, /messages in turn/);
    assert.match(section, /a \*\*small card\*\*/);
    assert.match(section, /`العربية` on an English page/);
    assert.match(section, /below about 40rem, a bar fixed at the bottom/);
  }
});

test('websites: each element alone writes only its part; the parts set to none say so', () => {
  const [, base] = IDENTITIES[0];
  const footerOnly = generate.designMd(withSite(base, { header: null, extras: null, footer: 'footer-line' }));
  assert.match(footerOnly, /### Footer \(`footer-line`\)/);
  assert.doesNotMatch(footerOnly, /### Header and menu|### Site extras/);
  const quiet = generate.designMd(
    withSite(base, {
      header: null,
      footer: null,
      extras: {
        whatsapp: 'none',
        announce: 'none',
        cookies: 'none',
        language: 'short',
        toTop: 'none',
        stickyCta: 'none'
      }
    })
  );
  assert.doesNotMatch(quiet, /### Header and menu|### Footer/);
  for (const part of ['WhatsApp key', 'Announcement bar', 'Cookie notice', 'Action bar on phones'])
    assert.ok(quiet.includes(`- **${part}:** none.`), part);
  assert.match(quiet, /\*\*Language key:\*\* short: `EN` on an Arabic page, `AR` on an English page/);
  assert.match(quiet, /\*\*Back to top:\*\* none/);
});

test('websites: the DESIGN.md with every part passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const r = lint(generate.designMd(withSite(base)));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- websites, part B: the first screen and the ready sections ---------- */

const HERO_PARTS = { layout: 'overlay', align: 'center', media: 'shapes', cta: 'one', trust: 'logos' };
const SECTION_PARTS = {
  features: 'alternating',
  testimonials: 'video',
  faq: 'two-column',
  pricing: 'toggle',
  stats: 'counters',
  logos: 'marquee',
  cta: 'band',
  team: 'list',
  gallery: 'masonry',
  contact: 'split',
  compare: 'before-after',
  guarantee: 'banner',
  reveal: 'rise',
  exitOffer: 'once'
};
// An identity from before part B with the first screen and / or the ready sections chosen (written where resolve
// writes them: after the site extras).
const withPartB = (base, { hero = HERO_PARTS, sections = SECTION_PARTS } = {}) => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  const site = id.extensions.site || {};
  if (hero) {
    site.hero = hero;
    id.selections.hero = { template: 'hero-overlay' };
  }
  if (sections) {
    site.sections = sections;
    id.selections.sections = { template: 'sections-bold' };
  }
  id.extensions.site = site;
  id.extensions.rtl = rtl;
  return id;
};

test('websites part B: the Website section gains the first screen and the ready sections only when chosen', () => {
  for (const [f, base] of IDENTITIES) {
    const before = designMdNoOrder(base);
    const id = withPartB(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Website\n');
    assert.ok(at > 0 && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    const section = after.slice(at, after.indexOf('## Arabic & Direction'));
    // Only part B chosen: no header, footer or extras parts.
    assert.doesNotMatch(section, /### Header and menu|### Footer|### Site extras/);
    assert.match(section, /### First screen \(`hero-overlay`\)/);
    assert.match(section, /\*\*the picture behind the text\*\*/);
    assert.match(section, /keeps the identity's contrast level/);
    assert.match(section, /aligned to the \*\*center\*\*/);
    assert.match(section, /\*\*one\*\* main action/);
    assert.match(section, /a strip of customers' names/);
    assert.match(section, /### Ready sections \(`sections-bold`\)/);
    assert.match(section, /- \*\*Testimonials \(`video`\):\*\* video reviews/);
    assert.match(section, /- \*\*Compare \(`before-after`\):\*\* .*range input the arrow keys move/);
    assert.match(section, /- \*\*Pricing \(`toggle`\):\*\* .*`aria-pressed`/);
    assert.match(section, /fades in and rises/);
    assert.match(section, /never under reduced motion/);
    assert.match(section, /shown \*\*once\*\* per visit/);
    for (const c of ['.hw-hero', '.hw-hero-text', '.hw-hero-media', '.hw-secnav'])
      assert.ok(section.includes('`' + c), c);
  }
  // Each alone, and the quiet values.
  const [, base] = IDENTITIES[0];
  const heroOnly = designMdNoOrder(withPartB(base, { sections: null }));
  assert.match(heroOnly, /### First screen/);
  assert.doesNotMatch(heroOnly, /### Ready sections/);
  const quiet = designMdNoOrder(
    withPartB(base, { hero: null, sections: { ...SECTION_PARTS, reveal: 'none', exitOffer: 'none' } })
  );
  assert.doesNotMatch(quiet, /### First screen/);
  assert.match(quiet, /\*\*Coming into view:\*\* sections are simply there/);
  assert.match(quiet, /\*\*Exit offer:\*\* none\./);
});

test('websites part B: the DESIGN.md with every part passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const r = lint(generate.designMd(withPartB(withSite(base))));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- websites, part C: the store and payment ---------- */

const COMMERCE_PARTS = {
  productCard: 'overlay',
  rating: 'number',
  cart: 'page',
  checkout: 'one-page',
  payments: ['mada', 'applepay', 'visa', 'cod'],
  installments: 'both',
  invoice: 'vat'
};
// An identity from before part C with the store and payment chosen (written where resolve writes it: last in site).
const withPartC = (base, commerce = COMMERCE_PARTS) => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  const site = id.extensions.site || {};
  site.commerce = commerce;
  id.selections.commerce = { template: 'commerce-boutique' };
  id.extensions.site = site;
  id.extensions.rtl = rtl;
  return id;
};

test('websites part C: the Website section gains the store and payment only when chosen, with the ZATCA note', () => {
  for (const [f, base] of IDENTITIES) {
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /### Store and payment|ZATCA/, f);
    const id = withPartC(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Website\n');
    assert.ok(at > 0 && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    const section = after.slice(at, after.indexOf('## Arabic & Direction'));
    assert.doesNotMatch(section, /### Header and menu|### Footer|### Site extras|### First screen/);
    assert.match(section, /### Store and payment \(`commerce-boutique`\)/);
    assert.match(section, /\*\*the name over the picture\*\*/);
    assert.match(section, /`★ 4\.6 \(128\)`/);
    assert.match(section, /its \*\*own page\*\*/);
    assert.match(section, /\*\*on one page\*\*/);
    assert.match(section, /mada \(its name in a neutral badge\), Apple Pay \(its name in a neutral badge\), Visa \(the mark of the icon set\), cash on delivery/);
    assert.match(section, /Never redraw or imitate the logos of mada, Apple Pay, STC Pay, tabby or tamara/);
    assert.match(section, /with tabby or tamara/);
    assert.match(section, /\*\*simplified tax invoice\*\*/);
    assert.match(section, /A real e-invoice must follow the ZATCA \(Fatoora\) rules and be produced by a certified e-invoicing solution/);
    assert.match(section, /never draws a QR code of its own that claims to scan/);
    for (const c of ['.hw-product', '.hw-rating', '.hw-pays', '.hw-install', '.hw-invoice']) assert.ok(section.includes('`' + c), c);
  }
  // The quiet values.
  const [, base] = IDENTITIES[0];
  const quiet = designMdNoOrder(
    withPartC(base, { ...COMMERCE_PARTS, payments: [], installments: 'none', invoice: 'simple', checkout: 'steps' })
  );
  assert.match(quiet, /\*\*Payment methods:\*\* none listed/);
  assert.match(quiet, /\*\*Pay later:\*\* none\./);
  assert.match(quiet, /a \*\*simple receipt\*\*/);
  assert.match(quiet, /\*\*in steps\*\*/);
  assert.match(quiet, /ZATCA \(Fatoora\)/);
});

test('websites part C: the DESIGN.md with every part passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const r = lint(generate.designMd(withPartC(withPartB(withSite(base)))));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- mobile apps (add-ons batch 6): the app shell and the app icon ---------- */

const SHELL_PARTS = {
  platform: 'android',
  nav: 'drawer',
  header: 'large',
  sheet: 'card',
  list: 'cards',
  swipe: 'on',
  refresh: 'on',
  haptics: 'rich',
  touch: '48'
};
const ICON_PARTS = { icon: 'glyph-on-color', splash: 'shapes', notification: 'rich', glyph: 'bell' };
// An identity from before the elements with them chosen (written where resolve writes them: after site, before rtl).
const withApp = (base, app = { shell: SHELL_PARTS, icon: ICON_PARTS }) => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  id.extensions.app = app;
  if (app.shell) id.selections['mobile-shell'] = { template: 'shell-android' };
  if (app.icon) id.selections['app-icon'] = { template: 'icon-glyph' };
  id.extensions.rtl = rtl;
  return id;
};

test('mobile apps: DESIGN.md gains the Mobile app section only when chosen, before Arabic & Direction', () => {
  for (const [f, base] of IDENTITIES) {
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /## Mobile app|### Mobile shell|### App icon/, f);
    const id = withApp(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Mobile app\n');
    assert.ok(at > 0 && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    assert.equal(after.slice(after.indexOf('## Arabic & Direction')), before.slice(before.indexOf('## Arabic & Direction')), f);
    const section = after.slice(at, after.indexOf('## Arabic & Direction'));
    assert.match(section, /### Mobile shell \(`shell-android`\)/);
    assert.match(section, /follow Material Design 3 \(m3\.material\.io\)/);
    assert.match(section, /a \*\*navigation drawer\*\*/);
    assert.match(section, /a \*\*large title\*\*/);
    assert.match(section, /a \*\*floating card\*\*/);
    assert.match(section, /\*\*a card per row\*\*/);
    assert.match(section, /accessibilityCustomActions/);
    assert.match(section, /\*\*rich\*\*: also a light impact/);
    assert.match(section, /at least \*\*48dp\*\* square/);
    assert.match(section, /### App icon \(`icon-glyph`\)/);
    assert.match(section, /deep tone of the primary on a soft tone/);
    assert.match(section, new RegExp('the \\*\\*bell\\*\\* icon of the \\*\\*' + base.extensions.icons.library));
    assert.ok(section.includes('`' + base.tokens.color.light.primary + '`'), f);
    // The sizes per platform, and that they come from the real design tool.
    assert.match(section, /\*\*1024 × 1024 px\*\*/);
    assert.match(section, /\*\*108 × 108 dp\*\*/);
    assert.match(section, /inner \*\*72 × 72 dp\*\* \(the safe zone\)/);
    assert.match(section, /\*\*Export them from the real design tool\*\*/);
    assert.match(section, /SplashScreen API/);
    assert.match(section, /BigPictureStyle/);
  }
  // The other values, and each one alone.
  const [, base] = IDENTITIES[0];
  const ios = designMdNoOrder(
    withApp(base, {
      shell: { ...SHELL_PARTS, platform: 'ios', nav: 'tabbar', swipe: 'off', refresh: 'off', haptics: 'none', touch: '44' }
    })
  );
  assert.match(ios, /follow Apple's Human Interface Guidelines/);
  assert.match(ios, /\*\*Swipe actions:\*\* off/);
  assert.match(ios, /\*\*Pull to refresh:\*\* off/);
  assert.match(ios, /\*\*Haptics:\*\* \*\*none\*\*\./);
  assert.match(ios, /at least \*\*44 points\*\*/);
  assert.doesNotMatch(ios, /### App icon/);
  const unified = designMdNoOrder(withApp(base, { shell: { ...SHELL_PARTS, platform: 'unified' } }));
  assert.match(unified, /neither Apple's nor Google's/);
  const letter = designMdNoOrder(withApp(base, { icon: { ...ICON_PARTS, icon: 'letter', notification: 'standard' } }));
  assert.doesNotMatch(letter, /### Mobile shell/);
  assert.match(letter, /first letter/);
  assert.doesNotMatch(letter, /icon of the \*\*/);
  assert.match(letter, /\*\*standard\*\*/);
});

test('mobile apps: the DESIGN.md with every part passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const r = lint(generate.designMd(withApp(withPartC(withPartB(withSite(base))))));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- mobile apps part B (add-ons batch 6): the app flows ---------- */

const FLOWS_PARTS = {
  welcome: 'video',
  permissions: 'pre-prompt',
  biometric: 'both',
  paywall: 'compare',
  rating: 'thumbs',
  offline: 'screen',
  update: 'forced'
};
const withFlows = (base, flows = FLOWS_PARTS) => {
  const id = withApp(base, { flows });
  id.selections['app-flows'] = { template: 'flows-premium' };
  return id;
};

test('mobile apps part B: DESIGN.md gains App flows only when chosen, with the platform rules', () => {
  for (const [f, base] of IDENTITIES) {
    const before = generate.designMd(withApp(base));
    assert.doesNotMatch(before, /### App flows/, f);
    const id = withFlows(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const md = generate.designMd(id);
    const at = md.indexOf('### App flows');
    assert.ok(at > md.indexOf('## Mobile app') && at < md.indexOf('## Arabic & Direction'), f);
    const section = md.slice(at, md.indexOf('## Arabic & Direction'));
    assert.match(section, /### App flows \(`flows-premium`\)/);
    assert.match(section, /\*\*a short video\*\* behind a poster/);
    // The four rules: permissions only when needed, explained first; a biometric fallback; the paywall's price,
    // period, cancelling and restore; the rating after a good moment, rarely, through the platform's own prompt.
    assert.match(section, /\*\*Ask for a permission only when it is needed, and explain why first\*\*/);
    assert.match(section, /\*\*explained first\*\*/);
    assert.match(section, /\*\*It always has a fallback\*\*: the passcode or the password/);
    assert.match(section, /\*\*face or fingerprint\*\*, as the device offers/);
    assert.match(section, /\*\*It states the price and the period\*\*/);
    assert.match(section, /\*\*how to cancel\*\* \(in the App Store or Google Play subscription settings\)/);
    assert.match(section, /\*\*Restore purchases\*\*/);
    assert.match(section, /\*\*free against paid\*\*/);
    assert.match(section, /\*\*only after a good moment\*\*/);
    assert.match(section, /\*\*rarely\*\*/);
    assert.match(section, /\*\*the platform's own prompt\*\*/);
    assert.match(section, /never a store logo/);
    assert.match(section, /\*\*Thumbs up or down\*\*/);
    assert.match(section, /\*\*a full screen\*\*/);
    assert.match(section, /\*\*forced\*\*: a screen that blocks the app/);
  }
  // The other values, and the flows alone (without the shell or the icon).
  const [, base] = IDENTITIES[0];
  const other = generate.designMd(
    withFlows(base, { welcome: 'swipe', permissions: 'inline', biometric: 'face', paywall: 'plans', rating: 'stars', offline: 'banner', update: 'soft' })
  );
  assert.match(other, /\*\*three pages to swipe\*\*/);
  assert.match(other, /\*\*asked in context\*\*/);
  assert.match(other, /Biometric sign-in:\*\* \*\*face\*\*,/);
  assert.match(other, /\*\*plans to choose\*\*/);
  assert.match(other, /\*\*Stars\*\* \(one to five\)/);
  assert.match(other, /\*\*a banner\*\* under the top bar/);
  assert.match(other, /\*\*soft\*\*: a prompt that can wait/);
  assert.doesNotMatch(other, /### Mobile shell|### App icon/);
  assert.match(other, /## Mobile app/);
});

test('mobile apps part B: the DESIGN.md with the app flows passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const id = withFlows(withApp(withPartC(withPartB(withSite(base)))));
    id.extensions.app = { shell: SHELL_PARTS, icon: ICON_PARTS, flows: FLOWS_PARTS };
    id.selections['mobile-shell'] = { template: 'shell-android' };
    id.selections['app-icon'] = { template: 'icon-glyph' };
    const r = lint(generate.designMd(id));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- web apps (add-ons batch 7, part A1): the web app shell and data tables ---------- */

const WEB_SHELL = {
  sidebar: 'rail',
  topbar: 'breadcrumbs',
  density: 'compact',
  palette: 'on',
  shortcuts: 'on',
  notifications: 'panel',
  save: 'manual',
  undo: 'none',
  offline: 'banner'
};
// An identity from before the elements with them chosen (written where resolve writes them: the shell and the table's
// layout after app, before rtl; the table's id after the footer in components).
const withWeb = (base, web = { shell: WEB_SHELL, table: { phone: 'cards', stickyFirst: true } }, tableId = 'table-sticky') => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  id.extensions.webApp = web;
  id.extensions.rtl = rtl;
  if (web.shell) id.selections['web-shell'] = { template: 'webshell-pro' };
  if (web.table) {
    id.extensions.components.table = tableId;
    id.selections['data-table'] = { template: tableId };
  }
  return id;
};

test('web apps: DESIGN.md gains the Web app section only when chosen, before Arabic & Direction', () => {
  for (const [f, base] of IDENTITIES) {
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /## Web app|### Web app shell|### Data tables/, f);
    const id = withWeb(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Web app\n');
    assert.ok(at > 0 && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    assert.equal(after.slice(after.indexOf('## Arabic & Direction')), before.slice(before.indexOf('## Arabic & Direction')), f);
    const section = after.slice(at, after.indexOf('## Arabic & Direction'));
    assert.match(section, /### Web app shell \(`webshell-pro`\)/);
    assert.match(section, /a \*\*rail\*\*: a narrow side column of icons only/);
    assert.match(section, /a \*\*drawer\*\* from the start side/);
    assert.match(section, /\*\*breadcrumbs\*\*: a `<nav aria-label>`/);
    assert.match(section, /\*\*compact\*\*: smaller paddings/);
    assert.match(section, /a \*\*panel\*\* that opens under the bell key/);
    assert.match(section, /\*\*a Save key\*\*: changes wait until it is pressed/);
    assert.match(section, /\*\*a confirmation first\*\*/);
    assert.match(section, /\*\*a banner\*\* at the top of the page/);
    // The keyboard rules and the tour.
    assert.match(section, /### Keyboard/);
    assert.match(section, /\*\*Ctrl\+K\*\* \(and \*\*⌘K\*\* on a Mac\)/);
    assert.match(section, /`role="combobox"`/);
    assert.match(section, /\*\*\?\*\* \(when not typing in a field\) opens a dialog/);
    assert.match(section, /\*\*Esc\*\* closes what is open, the newest first/);
    assert.match(section, /### Onboarding and the tour/);
    assert.match(section, /starts only from its key/);
    // The data tables.
    assert.match(section, /### Data tables \(`table-sticky`\)/);
    assert.match(section, /`\.hw-tr` \(rows; a selected row carries `aria-selected="true"`\)/);
    assert.match(section, /carries `aria-sort`/);
    assert.match(section, /\*\*each row becomes a card\*\*/);
    assert.match(section, /The \*\*first column stays\*\*/);
  }
  // The other values, and each one alone.
  const [, base] = IDENTITIES[0];
  const other = designMdNoOrder(
    withWeb(base, {
      shell: { ...WEB_SHELL, sidebar: 'top', topbar: 'minimal', density: 'comfortable', palette: 'off', shortcuts: 'off', notifications: 'page', save: 'auto', undo: 'toast', offline: 'none' }
    })
  );
  assert.match(other, /\*\*no side column\*\*/);
  assert.match(other, /the \*\*page title\*\* only/);
  assert.match(other, /\*\*comfortable\*\*/);
  assert.match(other, /\*\*Command palette:\*\* none/);
  assert.match(other, /\*\*Shortcuts:\*\* no dialog of shortcuts/);
  assert.match(other, /a \*\*page of their own\*\*/);
  assert.match(other, /\*\*automatic\*\*: every change is saved/);
  assert.match(other, /an \*\*"Undo" key\*\*/);
  assert.match(other, /the save state says "Waiting for a connection"/);
  assert.doesNotMatch(other, /### Data tables/);
  const table = designMdNoOrder(withWeb(base, { table: { phone: 'scroll', stickyFirst: false } }, 'table-lined'));
  assert.doesNotMatch(table, /### Web app shell|### Keyboard|### Onboarding/);
  assert.match(table, /### Data tables \(`table-lined`\)/);
  assert.match(table, /\*\*scrolls sideways in its own box\*\*/);
  assert.doesNotMatch(table, /first column stays/);
});

test('web apps: the DESIGN.md with every part passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const r = lint(generate.designMd(withWeb(withApp(withPartC(withPartB(withSite(base)))))));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- desktop apps (add-ons batch 7, part B1): the desktop app shell ---------- */

const DESK_SHELL = {
  platform: 'windows',
  window: 'titled',
  sidebar: 'solid',
  toolbar: 'labels',
  statusbar: 'on',
  tabs: 'on',
  density: 'compact',
  tray: 'menubar',
  badge: 'on',
  notify: 'banner'
};
// An identity from before the element with it chosen (written where resolve writes it: after the web app, before rtl).
const withDesk = (base, shell = DESK_SHELL, tpl = 'deskshell-windows') => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  id.extensions.desktopApp = { shell };
  id.extensions.rtl = rtl;
  id.selections['desktop-shell'] = { template: tpl };
  return id;
};

test('desktop apps: DESIGN.md gains the Desktop app section only when chosen, before Arabic & Direction', () => {
  for (const [f, base] of IDENTITIES) {
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /## Desktop app|### Desktop app shell/, f);
    const id = withDesk(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Desktop app\n');
    assert.ok(at > 0 && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    assert.equal(after.slice(after.indexOf('## Arabic & Direction')), before.slice(before.indexOf('## Arabic & Direction')), f);
    const section = after.slice(at, after.indexOf('## Arabic & Direction'));
    assert.match(section, /### Desktop app shell \(`deskshell-windows`\)/);
    assert.match(section, /\*\*Windows 11\*\*: the menus are inside the window/);
    assert.match(section, /\*\*inside the window\*\*: a menu bar under the title bar/);
    assert.match(section, /\*\*titled\*\*: a title bar/);
    assert.match(section, /at the \*\*end\*\* of the title bar; close turns red on hover; in right-to-left the title bar mirrors/);
    assert.match(section, /\*\*solid\*\*: an opaque surface/);
    assert.match(section, /\*\*labels\*\*: each key an icon with its name/);
    assert.match(section, /a bar along the bottom of the window/);
    assert.match(section, /`role="tablist"`, in the title bar/);
    assert.match(section, /\*\*compact\*\*: a lower title bar/);
    assert.match(section, /a \*\*tray window\*\*/);
    assert.match(section, /a count on the app's icon in the taskbar/);
    assert.match(section, /a toast at the bottom end above the taskbar/);
    assert.match(section, /Shift\+F10 or the Menu key/);
    assert.match(section, /### Keyboard/);
    assert.match(section, /with \*\*Ctrl\*\*: new Ctrl\+N/);
    assert.match(section, /exit Alt\+F4/);
    assert.match(section, /### About, settings and updates/);
    assert.match(section, /"Update available"/);
    assert.match(section, /`role="progressbar"`/);
  }
  // The Mac's words and the other values.
  const [, base] = IDENTITIES[0];
  const mac = designMdNoOrder(
    withDesk(
      base,
      { ...DESK_SHELL, platform: 'macos', window: 'unified', sidebar: 'translucent', toolbar: 'icons', statusbar: 'off', tabs: 'off', density: 'comfortable', tray: 'none', badge: 'off', notify: 'none' },
      'deskshell-mac'
    )
  );
  assert.match(mac, /### Desktop app shell \(`deskshell-mac`\)/);
  assert.match(mac, /\*\*macOS\*\*: the menu bar at the top of the screen/);
  assert.match(mac, /at the \*\*start\*\* of the title bar/);
  assert.match(mac, /\*\*unified\*\*: the toolbar sits in the title bar/);
  assert.match(mac, /\*\*translucent\*\*: the platform's material/);
  assert.match(mac, /\*\*icons\*\*: each key an icon with a name/);
  assert.match(mac, /\*\*Status bar:\*\* none/);
  assert.match(mac, /\*\*Tabs:\*\* none/);
  assert.match(mac, /\*\*comfortable\*\*: the platform's usual sizes/);
  assert.match(mac, /\*\*Tray:\*\* no tray window/);
  assert.match(mac, /\*\*Badge:\*\* none/);
  assert.match(mac, /\*\*Notifications:\*\* \*\*none\*\*/);
  assert.match(mac, /with \*\*⌘\*\* \(Command\): new ⌘N/);
  assert.match(mac, /Settings… \(⌘,\) in the app menu/);
  const neutral = designMdNoOrder(withDesk(base, { ...DESK_SHELL, platform: 'neutral', window: 'frameless' }, 'deskshell-neutral'));
  assert.match(neutral, /\*\*neutral\*\*: the identity's own look for the window/);
  assert.match(neutral, /\*\*frameless\*\*: no title bar/);
  assert.match(neutral, /the identity's icon keys at the \*\*end\*\* of the title bar/);
});

test('desktop apps: the DESIGN.md with every part passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const r = lint(generate.designMd(withDesk(withWeb(withApp(withPartC(withPartB(withSite(base))))))));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- browser extensions (add-ons batch 8): the extension's look and pages ---------- */

const EXT_SHELL = {
  popup: 'wide',
  layout: 'list',
  icon: 'glyph-on-color',
  badge: 'count',
  badgeColor: 'danger',
  settings: 'side-panel',
  inpage: 'card',
  browser: 'safari'
};
const EXT_PAGES = {
  welcome: 'steps',
  permissions: 'explain',
  contextMenu: 'submenu',
  omnibox: 'on',
  newtab: 'dashboard',
  siteToggle: 'both',
  whatsNew: 'page',
  uninstall: 'survey'
};
// An identity from before the elements with them chosen (written where resolve writes them: after the desktop app,
// before rtl).
const withExt = (base, bx = { shell: EXT_SHELL, pages: EXT_PAGES }) => {
  const id = structuredClone(base);
  const rtl = id.extensions.rtl;
  delete id.extensions.rtl;
  id.extensions.browserExt = bx;
  id.extensions.rtl = rtl;
  if (bx.shell) id.selections['ext-shell'] = { template: 'extshell-sidepanel' };
  if (bx.pages) id.selections['ext-pages'] = { template: 'extpages-full' };
  return id;
};

test('browser extensions: DESIGN.md gains the Browser extension section only when chosen, before Arabic & Direction', () => {
  for (const [f, base] of IDENTITIES) {
    const before = designMdNoOrder(base);
    assert.doesNotMatch(before, /## Browser extension|### Extension look|### Extension pages/, f);
    const id = withExt(base);
    assert.equal(validateMod.check('identity', id).valid, true, f);
    const after = designMdNoOrder(id);
    const at = after.indexOf('## Browser extension\n');
    assert.ok(at > 0 && at < after.indexOf('## Arabic & Direction'), f);
    assert.equal(after.slice(0, at), before.slice(0, at), f);
    assert.equal(
      after.slice(after.indexOf('## Arabic & Direction')),
      before.slice(before.indexOf('## Arabic & Direction')),
      f
    );
    const section = after.slice(at, after.indexOf('## Arabic & Direction'));
    assert.match(section, /never with a browser maker's logo/);
    assert.match(section, /### Extension look \(`extshell-sidepanel`\)/);
    assert.match(section, /\*\*wide\*\*: about 420px wide/);
    assert.match(section, /The popup is small and fast: .*no long forms \(those belong in the side panel\)/);
    assert.match(section, /Esc or a click outside closes it and gives the focus back to the icon/);
    assert.match(section, /\*\*a list of places\*\*/);
    assert.match(section, /\*\*a glyph on a colored tile\*\*/);
    assert.match(section, /It must read at 16px/);
    assert.match(section, /at most 4 characters \(`999\+` beyond\)/);
    assert.match(section, /`danger` with the background's color for its digits/);
    assert.match(section, /\*\*the side panel\*\*/);
    assert.match(section, /\*\*a card\*\* at the page's end corner/);
    assert.match(section, /\*\*one compact bar\*\*/);
    assert.match(section, /### Extension pages \(`extpages-full`\)/);
    assert.match(section, /ask only for the permissions the extension needs, .* and say why in plain words/);
    assert.match(section, /\*\*explained first\*\*/);
    assert.match(section, /\*\*three steps\*\*: pin the icon/);
    assert.match(section, /\*\*a submenu\*\* under the extension's name/);
    assert.match(section, /a keyword \(the extension's short name\) then a space/);
    assert.match(section, /Never change the new tab page without saying so/);
    assert.match(section, /The site switch is always one click away/);
    assert.match(section, /The uninstall page is optional and short/);
  }
  const [, base] = IDENTITIES[0];
  // The other values, and each of the two alone.
  const plain = designMdNoOrder(
    withExt(base, {
      shell: { ...EXT_SHELL, popup: 'standard', layout: 'tabs', icon: 'glyph', badge: 'none', settings: 'options', inpage: 'none', browser: 'chromium' }
    })
  );
  assert.match(plain, /### Extension look/);
  assert.doesNotMatch(plain, /### Extension pages/);
  assert.match(plain, /\(those belong in the options page\)/);
  assert.match(plain, /\*\*Badge:\*\* \*\*none\*\*\./);
  assert.match(plain, /\*\*nothing\*\*: the extension works from its popup only\.\n/);
  assert.match(plain, /\*\*tabs above a toolbar\*\* \(Chromium browsers\)/);
  const light = designMdNoOrder(
    withExt(base, {
      pages: { welcome: 'none', permissions: 'dialog-only', contextMenu: 'single', omnibox: 'off', newtab: 'none', siteToggle: 'popup', whatsNew: 'none', uninstall: 'none' }
    })
  );
  assert.doesNotMatch(light, /### Extension look/);
  assert.match(light, /\*\*the browser's dialog only\*\*/);
  assert.match(light, /no keyword; the address bar stays the browser's/);
  assert.match(light, /\*\*the browser's own\*\*: the extension leaves the new tab page alone\.\n/);
  assert.match(light, /\*\*none\*\*: nothing opens\.\n/);
});

test('browser extensions: the DESIGN.md with every part passes the official check', () => {
  for (const [f, base] of IDENTITIES.slice(0, 2)) {
    const r = lint(generate.designMd(withExt(withDesk(withWeb(withApp(withPartC(withPartB(withSite(base)))))))));
    assert.deepEqual(
      r.findings.filter((x) => x.severity === 'error' || x.severity === 'warning'),
      [],
      f
    );
  }
});

/* ---------- old backlog items fixed on 2026-12-11 ---------- */

const files = (id) => require('../picker/js/core/bundle.js').build(id).files;
function readyIdentity(name, change) {
  const resolve = require('../picker/js/core/resolve.js');
  const build = require('../tools/build.js');
  const data = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
  const r = data.identities.find((i) => i.id === name);
  const selections = {};
  for (const [element, template] of Object.entries(r.templates)) selections[element] = { template };
  if (change) change(selections);
  return resolve.resolve({ name: 'T', selections }, data);
}

test('B-120, B-071: a fixed-width numerals font comes first in its stack, with a monospace fallback', () => {
  const id = readyIdentity('sober-finance');
  assert.deepEqual(id.tokens.font.numerals, {
    arabic: 'Readex Pro',
    latin: 'IBM Plex Mono',
    fallback: ['ui-monospace', 'monospace'],
    easternArabicDigits: false
  });
  assert.match(files(id)['tokens.css'], /--font-numerals: "IBM Plex Mono", "Readex Pro", ui-monospace, monospace;/);
  // a serif heading falls back to serif
  const serif = libraryIdentity('pair-en-fraunces-eb-garamond');
  assert.deepEqual(serif.tokens.font.heading.fallback, ['ui-serif', 'serif']);
});

test('B-067: a CC BY 4.0 icon set gives the credit line to put in the app; an MIT set gives none', () => {
  const cc = readyIdentity('calm-corporate', (s) => (s.icons = { template: 'icons-solar-regular' }));
  assert.ok(generate.designMd(cc).includes('"Solar Icons Set by 480 Design, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)"'));
  assert.ok(!generate.designMd(readyIdentity('calm-corporate')).includes('CC BY 4.0'));
});

test('B-019: a bilingual project gives English pages the Latin line height in tokens.css and theme.css', () => {
  const id = readyIdentity('calm-corporate');
  id.project.language = 'ar+en';
  const en = String(id.tokens.font.lineHeight.en);
  assert.ok(files(id)['tokens.css'].includes(':root:lang(en) {\n  --line-height: ' + en + ';\n}'));
  const theme = files(id)['theme.css'];
  assert.match(theme, /--text-base--line-height: var\(--line-height\);/);
  assert.ok(theme.includes(':root:lang(en) {\n    --line-height: ' + en + ';'));
  // one language: the numbers as before
  id.project.language = 'ar';
  assert.ok(!files(id)['tokens.css'].includes(':lang(en)'));
});

test('B-017: a hard offset shadow mirrors under <html dir="rtl">; a centered shadow is written as before', () => {
  const files = require('../picker/js/core/bundle.js').build(readyIdentity('brutalist')).files;
  assert.match(files['tokens.css'], /--shadow-md: calc\(4px \* var\(--shadow-x, 1\)\) 4px/);
  assert.ok(files['tokens.css'].includes(':root[dir="rtl"] {\n  --shadow-x: -1;\n}'));
  assert.ok(files['theme.css'].includes(':root[dir="rtl"] {\n    --shadow-x: -1;\n  }'));
  assert.ok(files['DESIGN.md'].includes('`--shadow-x`'));
  const calm = require('../picker/js/core/bundle.js').build(readyIdentity('calm-corporate')).files;
  assert.ok(!calm['tokens.css'].includes('--shadow-x'));
});

test('B-112: a size adjustment of 1 asks for nothing', () => {
  const id = libraryIdentity('pair-readex-pro-ibm-plex-sans', { 'latin-size-adjust': 1 });
  assert.ok(!generate.designMd(id).includes('size-adjust: 100%'));
});

/* ---------- phase 8: the motion personality in DESIGN.md ---------- */

test('phase 8: the motion-by-moment table, and a vibration map that follows the mobile shell', () => {
  const resolve = require('../picker/js/core/resolve.js');
  const build = require('../tools/build.js');
  const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const make = (type, motion, shell) => {
    const selections = {};
    for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
    selections.motion = { template: motion };
    if (shell) selections['mobile-shell'] = { template: shell };
    return generate.designMd(resolve.resolve({ name: 'x', project: { type }, selections }, DATA));
  };
  const playful = make('mobile-app', 'motion-strong');
  assert.match(playful, /Motion personality: \*\*Playful\*\* \(`strong`\)/);
  assert.match(playful, /\| A control is pressed \| It shrinks to `--motion-press-scale` \(0\.94\)/);
  assert.match(playful, /a light bounce \(damping 0\.68\)/);
  assert.match(playful, /`--motion-stagger` \(45ms\)/);
  assert.match(playful, /HawiyaMotion\.spring/);
  // The vibration map follows the mobile shell's haptics (the default shell's is light): light, selection and
  // success only; rich, an error too; none, no map.
  const errorRow = /\| A warning or an error \| `\.sensoryFeedback\(\.error/;
  assert.match(playful, /the mobile shell's haptics: \*\*light\*\*/);
  assert.doesNotMatch(playful, errorRow);
  const light = make('mobile-app', 'motion-strong', 'shell-ios');
  assert.match(light, /the mobile shell's haptics: \*\*light\*\*/);
  assert.match(light, /\| Success \| `\.sensoryFeedback\(\.success/);
  assert.doesNotMatch(light, errorRow);
  assert.match(make('mobile-app', 'motion-strong', 'shell-android'), errorRow);
  assert.doesNotMatch(make('mobile-app', 'motion-strong', 'shell-simple'), /^Vibration \(haptics\)/m);
  // Only phones get the map; a website gets the moments without the app file names.
  const site = make('website', 'motion-medium');
  assert.doesNotMatch(site, /^Vibration \(haptics\)/m);
  assert.doesNotMatch(site, /HawiyaMotion/);
  assert.match(site, /no bounce/);
  // No motion: one line, and nothing moves.
  assert.match(make('mobile-app', 'motion-none'), /^Motion by moment: none\./m);
});

test('phase 8, batch 2: moving between screens follows the mobile shell and the motion personality', () => {
  const resolve = require('../picker/js/core/resolve.js');
  const build = require('../tools/build.js');
  const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const identity = (type, motion, shell) => {
    const selections = {};
    for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
    selections.motion = { template: motion };
    if (shell) selections['mobile-shell'] = { template: shell };
    return resolve.resolve({ name: 'x', project: { type }, selections }, DATA);
  };
  const make = (type, motion, shell) => generate.designMd(identity(type, motion, shell));
  const ios = make('mobile-app', 'motion-medium', 'shell-ios');
  assert.match(ios, /^Moving between screens \(the mobile shell: \*\*ios\*\*\), in the app theme file as `HawiyaScreens`:/m);
  // The direction rule: from the left in Arabic, leading and trailing in code.
  assert.match(ios, /a new screen comes in from the \*\*left\*\*, the back swipe starts at the \*\*right\*\* edge/);
  assert.match(ios, /the system's own push \(`NavigationStack`\)/);
  assert.match(ios, /it opens at \*\*half the screen\*\*/);
  assert.match(ios, /the large title at the top of a tab's page shrinks into the bar/);
  assert.match(ios, /\| A card opens into its screen \| `\.matchedTransitionSource/);
  assert.match(ios, /\| The large title \| `\.navigationTitle/);
  assert.match(ios, /`HawiyaScreens\.tabFade` \(180ms\)/);
  // In an app the moments table leaves the push to the platform; reduced motion keeps the back swipe.
  assert.match(ios, /\| A new screen comes in \| The platform's own push/);
  assert.match(ios, /The back swipe and the back key still work\./);
  assert.match(make('website', 'motion-medium'), /\| Another page opens \| As the browser opens it/);
  // Android: Material's shared axis and predictive back; the shell's inline title and full sheet.
  const droid = make('mobile-app', 'motion-soft', 'shell-android');
  assert.match(droid, /the mobile shell: \*\*android\*\*/);
  assert.match(droid, /\*\*predictive back\*\*/);
  assert.match(droid, /\| The title in the bar \|/);
  assert.match(make('mobile-app', 'motion-soft', 'shell-simple'), /it opens at the \*\*full height\*\*/);
  // The identity's own look takes the spring where the framework lets it.
  assert.match(make('mobile-app', 'motion-strong', 'shell-unified'), /the identity's own: the new screen slides in from the trailing edge with the spring/);
  // No motion: the system's push stays, the identity adds nothing.
  const none = make('mobile-app', 'motion-none', 'shell-ios');
  assert.match(none, /\*\*Motion none:\*\* the system's own push and sheet stay/);
  assert.doesNotMatch(none, /\| A card opens into its screen \|/);
  // A tablet app gets it too; a website and a desktop app do not.
  assert.match(make('tablet-app', 'motion-medium', 'shell-ios'), /^Moving between screens/m);
  assert.doesNotMatch(make('website', 'motion-medium'), /^Moving between screens/m);
  assert.doesNotMatch(make('desktop-app', 'motion-medium'), /^Moving between screens/m);
  // The app theme files carry the same values (HawiyaScreens).
  const native = require('../picker/js/core/native.js');
  const f = native.files(identity('mobile-app', 'motion-medium', 'shell-ios'));
  assert.match(f['HawiyaTheme.swift'], /public static let sheetDetents: Set<PresentationDetent> = \[\.medium, \.large\]/);
  assert.match(f['HawiyaTheme.swift'], /public static let tabFade: Double = 0\.18/);
  assert.match(f['hawiya_theme.dart'], /static const List<double> sheetStops = <double>\[0\.5, 1\.0\];/);
  assert.match(f['hawiya_theme.dart'], /pageTransitionsTheme: HawiyaScreens\.pageTransitions,/);
  assert.match(f['hawiya_theme.dart'], /TargetPlatform\.android: CupertinoPageTransitionsBuilder\(\)/);
  assert.match(f['HawiyaTheme.kt'], /const val sheetFullOnly: Boolean = false/);
  assert.match(f['hawiya-theme.ts'], /sheetStops: \[0\.5, 1\],/);
  // The spring's settle time and the reduced-motion fade, for APIs that want a duration.
  const ms = generate.springCurve(280, 1).ms;
  assert.match(f['hawiya_theme.dart'], new RegExp('static const Duration springDuration = Duration\\(milliseconds: ' + ms + '\\);'));
  assert.match(f['hawiya_theme.dart'], /static const Duration reducedFade = Duration\(milliseconds: 90\);/);
  assert.match(f['HawiyaTheme.kt'], new RegExp('const val springDuration: Int = ' + ms));
  assert.match(f['hawiya-theme.ts'], /reducedFade: 90,/);
  const g = native.files(identity('mobile-app', 'motion-soft', 'shell-android'));
  assert.match(g['hawiya_theme.dart'], /TargetPlatform\.android: PredictiveBackPageTransitionsBuilder\(\)/);
  const still = native.files(identity('mobile-app', 'motion-none', 'shell-ios'));
  assert.match(still['HawiyaTheme.swift'], /public static let zoom: Bool = false/);
  assert.match(still['hawiya-theme.ts'], /parallax: 0,/);
  assert.match(still['hawiya-theme.ts'], /reducedFade: 0,/);
  assert.doesNotMatch(still['hawiya-theme.ts'], /springDuration/);
  assert.doesNotMatch(native.files(identity('desktop-app', 'motion-medium'))['HawiyaTheme.swift'], /HawiyaScreens/);
});

test('phase 8, batch 3: gestures and small feedback follow the mobile shell and the motion personality', () => {
  const resolve = require('../picker/js/core/resolve.js');
  const native = require('../picker/js/core/native.js');
  const build = require('../tools/build.js');
  const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const identity = (type, motion, shell) => {
    const selections = {};
    for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
    selections.motion = { template: motion };
    if (shell) selections['mobile-shell'] = { template: shell };
    return resolve.resolve({ name: 'x', project: { type }, selections }, DATA);
  };
  const make = (type, motion, shell) => generate.designMd(identity(type, motion, shell));
  const ios = make('mobile-app', 'motion-medium', 'shell-ios');
  assert.match(ios, /^Gestures and small feedback, in the app theme file as `HawiyaGestures`:/m);
  assert.match(ios, /takes it on \*\*from where it is, at the speed it had\*\*/);
  assert.match(ios, /Let go past `HawiyaGestures\.swipeOpen` \(0\.4\) of their width/);
  assert.match(ios, /\*\*Move up\*\* and \*\*Move down\*\* for those who do not drag/);
  assert.match(ios, /refreshes when let go past `HawiyaGestures\.refreshAt` \(64 points\)/);
  assert.match(ios, /past `HawiyaGestures\.sheetDismiss` \(0\.5\) of its height/);
  assert.match(ios, /within `HawiyaGestures\.tick` \(220ms\), never mirrored in Arabic/);
  assert.match(ios, /\*\*Nothing by gesture alone:\*\*/);
  assert.match(ios, /\| A row's actions \| `\.swipeActions\(edge: \.trailing, allowsFullSwipe: false\)`/);
  // The simple shell has no swipe and no pull to refresh, and its full sheet closes sooner.
  const simple = make('mobile-app', 'motion-medium', 'shell-simple');
  assert.match(simple, /^Gestures and small feedback/m);
  assert.doesNotMatch(simple, /HawiyaGestures\.(swipeOpen|refreshAt)/);
  assert.match(simple, /`HawiyaGestures\.sheetDismiss` \(0\.33\)/);
  // A tablet app gets it too; a website and a desktop app do not.
  assert.match(make('tablet-app', 'motion-medium', 'shell-ios'), /^Gestures and small feedback/m);
  assert.doesNotMatch(make('website', 'motion-medium'), /Gestures and small feedback/);
  assert.doesNotMatch(make('desktop-app', 'motion-medium'), /Gestures and small feedback/);
  // The rich haptics (Android's shell) answer the gestures as well; the light ones do not.
  assert.match(
    make('mobile-app', 'motion-soft', 'shell-android'),
    /\| A row's actions open, a row lifts for reordering/
  );
  assert.doesNotMatch(ios, /\| A row's actions open, a row lifts for reordering/);

  // The app theme files carry the same numbers and the rubber (HawiyaGestures).
  const f = native.files(identity('mobile-app', 'motion-medium', 'shell-ios'));
  assert.match(f['HawiyaTheme.swift'], /public static let swipeOpen: CGFloat = 0\.4/);
  // SwiftUI's .spring() takes no starting speed (2026-12-22, found by building with the pack): a spring that does.
  assert.match(f['HawiyaTheme.swift'], /public static func release\(_ velocity: CGFloat, over distance: CGFloat\) -> Animation/);
  assert.match(ios, /`withAnimation\(HawiyaMotion\.release\(value\.velocity\.height, over: target - now\)\)`/);
  assert.match(ios, /\| A switch, a check box or a picker value changes \|/);
  assert.match(ios, /Success is for what the user came to do, once it is done/);
  assert.match(f['HawiyaTheme.swift'], /public static func rubberBand\(_ past: CGFloat, size: CGFloat\) -> CGFloat/);
  assert.match(f['hawiya_theme.dart'], /static const Duration hold = Duration\(milliseconds: 450\);/);
  assert.match(f['hawiya_theme.dart'], /static double rubberBand\(double past, double size\)/);
  assert.match(f['HawiyaTheme.kt'], /const val lift: Float = 1\.03f/);
  // Found by building with the pack (2026-12-22): Flutter's MediaQuery does not hear the iPhone's Reduce Motion, and
  // showMenu pushes a route, which ends the touch that would lift the row.
  assert.match(f['hawiya_theme.dart'], /static bool reduced\(BuildContext context\) =>\s+MediaQuery\.disableAnimationsOf\(context\) \|\|\s+View\.of\(context\)\.platformDispatcher\.accessibilityFeatures\.reduceMotion;/);
  assert.match(f['hawiya_theme.dart'], /static Duration of\(BuildContext context, Duration d\) => reduced\(context\) \? Duration\.zero : d;/);
  assert.match(ios, /`showMenu` pushes a route, which ends the finger's touch/);
  assert.match(f['hawiya-theme.ts'], /tabPulse: 1\.1,/);
  assert.match(f['hawiya-theme.ts'], /export function hawiyaRubberBand\(past: number, size: number\): number/);
  const off = native.files(identity('mobile-app', 'motion-medium', 'shell-simple'));
  for (const name of Object.keys(off).filter((n) => /theme/i.test(n))) {
    assert.doesNotMatch(off[name], /swipeOpen|refreshAt/, name);
  }
  assert.doesNotMatch(native.files(identity('desktop-app', 'motion-medium'))['HawiyaTheme.swift'], /HawiyaGestures/);
  // The numbers: a livelier spring pulses more; no motion lifts, pulses and draws nothing of its own.
  const numbers = (motion, shell) => {
    const e = identity('mobile-app', motion, shell).extensions;
    return generate.gestureNumbers(e.motionSpec, e.app.shell);
  };
  assert.equal(numbers('motion-strong', 'shell-ios').tabPulse, 1.18);
  assert.equal(numbers('motion-medium', 'shell-ios').tabPulse, 1.1);
  const still = numbers('motion-none', 'shell-ios');
  assert.deepEqual([still.still, still.lift, still.tabPulse, still.tick], [true, 1, 1, 0]);
  assert.doesNotMatch(native.files(identity('mobile-app', 'motion-none', 'shell-ios'))['HawiyaTheme.swift'], /func release/);
});

/* =====================================================================================================
 * One description of each chosen part, and what sits on a colored card (2026-12-22). Four independent builders found
 * the tokens at the top of DESIGN.md (and Flutter's theme) drawing a generic surface card and primary button while
 * "The chosen parts in code" drew the chosen ones, and controls vanishing on a card filled with a color.
 * ===================================================================================================== */

const partsData = (() => {
  const build = require('../tools/build.js');
  return build.select(build.load(path.join(__dirname, '..', 'library'))).data;
})();

// A ready identity as the page exports it, for one project type; `picks` replaces some of its templates.
function madeReady(readyId, type, picks) {
  const resolve = require('../picker/js/core/resolve.js');
  const ready = partsData.identities.find((i) => i.id === readyId);
  const selections = {};
  for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
  for (const [e, template] of Object.entries(picks || {})) selections[e] = { template };
  return resolve.resolve({ name: readyId, project: { type }, selections }, partsData);
}

// What a recipe's own CSS says, read here without the generator: the plain declarations of one selector.
function declared(css, selector) {
  const out = {};
  for (const [, sels, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!sels.split(',').some((s) => s.trim() === selector)) continue;
    for (const d of body.split(';')) if (d.includes(':')) out[d.slice(0, d.indexOf(':')).trim()] = d.slice(d.indexOf(':') + 1).trim();
  }
  return out;
}
const colorIn = (v) => (/var\(--color-([a-z-]+)\)/.exec(v || '') || [])[1] || null;
const radiusIn = (v) => (/^var\(--radius-(\w+)\)/.exec(v || '') || [])[1] || 'none';
function codeOf(id) {
  const r = id.extensions.recipes;
  const card = declared(r.card.css, '.hw-card');
  const head = declared(r.card.css, '.hw-card-head');
  const button = declared(r.button.css, '.hw-btn');
  const input = declared(r.input.css, '.hw-input');
  const lineOf = (d) => [d.border, d['border-block-end']].map((v) => (/^[\d.]+px /.test(v || '') ? colorIn(v) : null)).filter(Boolean)[0] || null;
  const cardText = head.background ? '.hw-card-body' : '.hw-card-title';
  const part = (d, text) => ({ fill: colorIn(d.background), text: text || colorIn(d.color), radius: radiusIn(d['border-radius']), line: lineOf(d) });
  const main = part(button);
  return {
    card: part(card, colorIn(card.color) || colorIn(declared(r.card.css, cardText).color)),
    head: head.background ? part(head) : null,
    button: main,
    secondary: { fill: main.fill && 'surface', text: 'accent-text', radius: main.radius, line: main.line && 'control-border' },
    input: part(input)
  };
}
// The components of the front matter: { name: { property: value } }.
function frontComponents(md) {
  const out = {};
  let at = null;
  for (const l of md.split('\n---\n')[0].split('\ncomponents:\n')[1].split('\n')) {
    let m;
    if ((m = /^ {2}([\w-]+):$/.exec(l))) at = out[m[1]] = {};
    else if ((m = /^ {4}(\w+): "(.*)"$/.exec(l))) at[m[1]] = m[2];
    else assert.match(l, /^ +# /, `a comment or a value: ${l}`);
  }
  return out;
}

function assertOneDescription(id, label) {
  const native = require('../picker/js/core/native.js');
  const code = codeOf(id);
  const md = generate.designMd(id);

  // 1. The tokens at the top, both modes.
  const front = frontComponents(md);
  for (const [suffix, prefix] of [['', ''], ['-dark', 'dark-']]) {
    for (const [name, part] of [['card', code.card], ['card-head', code.head], ['button-primary', code.button], ['button-secondary', code.secondary], ['input-field', code.input]]) {
      const c = front[name + suffix];
      if (!part) {
        assert.equal(c, undefined, `${label}: no ${name}`);
        continue;
      }
      assert.equal(c.backgroundColor, part.fill ? `{colors.${prefix}${part.fill}}` : undefined, `${label}: ${name}${suffix} fill`);
      assert.equal(c.textColor, `{colors.${prefix}${part.text}}`, `${label}: ${name}${suffix} text`);
      if (name !== 'card-head') assert.equal(c.rounded, part.radius === 'none' ? '0px' : `{rounded.${part.radius}}`, `${label}: ${name}${suffix} corners`);
    }
  }

  // 2. The color table: a role is said to fill a part exactly when the part's code fills it with that role.
  const row = (role) => new RegExp('\\n\\| `' + role + '` \\|[^|]*\\|[^|]*\\| ([^|]*) \\|').exec(md)[1];
  const WORD = { card: /\bcards\b/i, button: /\bmain buttons\b|Main action fill/i, secondary: /\bsecondary buttons\b/i, input: /\bform fields\b/i, head: /the card's head/i };
  for (const role of ['primary', 'secondary', 'background', 'surface'])
    for (const [k, word] of Object.entries(WORD)) assert.equal(word.test(row(role)), !!code[k] && code[k].fill === role, `${label}: ${role} and ${k}: ${row(role)}`);
  for (const k of ['secondary', 'input', 'card']) assert.equal(WORD[k].test(row('control-border')), code[k].line === 'control-border', `${label}: control-border and ${k}: ${row('control-border')}`);

  // 3. The corners in Shapes.
  const shapes = sectionText(md, 'Shapes');
  const bucket = { none: /none for ([^(]*) \(square/, sm: /sm [\d.]+px \((.*?)\), md/, md: /md [\d.]+px \((.*?)\), lg/, lg: /lg [\d.]+px \((.*?)\), full/, full: /full for (.*?)\. The/ };
  for (const [k, word] of [['card', 'cards'], ['button', 'buttons'], ['input', 'form fields']])
    for (const [r, re] of Object.entries(bucket)) {
      const said = new RegExp('\\b' + word + '\\b').test((re.exec(shapes) || [])[1] || '');
      assert.equal(said, code[k].radius === r, `${label}: ${word} at ${r}: ${shapes}`);
    }

  // 4. The main action and the words of each part.
  assert.equal(sectionText(md, "Do's and Don'ts").includes('Do use the primary color for the single main action'), code.button.fill === 'primary', label);
  const line = (start) => md.split('\n').find((l) => l.startsWith(start));
  for (const [start, part] of [['- **Card:**', code.card], ['- **Primary button:**', code.button], ['- **Secondary button:**', code.secondary], ['- **Input field:**', code.input]])
    assert.ok(line(start).includes((part.fill ? '`' + part.fill + '` fill' : 'no fill') + ', `' + part.text + '` text'), `${label}: ${line(start)}`);

  // 5. The app theme files.
  const files = native.files(id);
  const role = (r) => (r ? 'c.' + r.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase()) : 'Colors.transparent');
  const corner = (r) => (r === 'none' ? 'BorderRadius.zero' : `BorderRadius.circular(HawiyaRadius.${r})`);
  const dart = files['hawiya_theme.dart'];
  const slot = (name) => dart.split(`    ${name}: `)[1].split('\n    ),')[0];
  assert.ok(slot('cardTheme').includes(`\n      color: ${role(code.card.fill)},`), `${label}: Flutter card`);
  assert.ok(slot('cardTheme').includes(`borderRadius: ${corner(code.card.radius)}`), `${label}: Flutter card corners`);
  for (const [name, part] of [['filledButtonTheme', code.button], ['elevatedButtonTheme', code.button], ['outlinedButtonTheme', code.secondary]])
    assert.ok(slot(name).includes(`backgroundColor: ${role(part.fill)}, foregroundColor: ${role(part.text)}, side: ${part.line ? `BorderSide(color: ${role(part.line)}` : 'BorderSide.none'}`), `${label}: ${slot(name)}`);
  assert.ok(dart.includes(`final shape = RoundedRectangleBorder(borderRadius: ${corner(code.button.radius)});`), `${label}: Flutter button corners`);
  assert.ok(slot('inputDecorationTheme').includes(code.input.fill ? `fillColor: ${role(code.input.fill)},` : 'filled: false,'), `${label}: Flutter field`);
  for (const n of native.NAMES) {
    const says = (r) => (r ? r.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase()) + ' fill, ' : 'no fill, ');
    assert.ok(files[n].includes(`- Card (${id.extensions.components.card}): ${says(code.card.fill)}`), `${label}: ${n} card`);
    assert.ok(files[n].includes(`- Main button (${id.extensions.components.button}): ${says(code.button.fill)}`), `${label}: ${n} button`);
    assert.doesNotMatch(files[n], /[Cc]ards, inputs, panels and secondary buttons/, `${label}: ${n}: no generic note`);
  }
}

test('one description of the chosen parts: DESIGN.md and the app themes agree with their code, for every ready identity', () => {
  assert.ok(partsData.identities.length >= 85, 'all the ready identities');
  for (const { id } of partsData.identities) assertOneDescription(madeReady(id, 'mobile-app'), id);
  // The example the builders reported.
  const front = frontComponents(generate.designMd(madeReady('candy-land', 'mobile-app')));
  assert.deepEqual(front.card, { backgroundColor: '{colors.secondary}', textColor: '{colors.on-secondary}', rounded: '{rounded.md}' });
  assert.equal(front['button-primary'].backgroundColor, '{colors.surface}');
  assert.equal(front['button-primary'].textColor, '{colors.accent-text}');
});

test('one description of the chosen parts: every card, button and form field template, not only those a ready identity picks', () => {
  for (const element of ['cards', 'buttons', 'inputs'])
    for (const t of partsData.templates[element]) assertOneDescription(madeReady('calm-corporate', 'mobile-app', { [element]: t.id }), t.id);
});

test("the chosen button's label: its own size and line height, the same in DESIGN.md and the app themes", () => {
  const native = require('../picker/js/core/native.js');
  for (const [button, step] of [['button-elevated', 0], ['button-large-solid', 1], ['button-compact-solid', -1]]) {
    const id = madeReady('calm-corporate', 'mobile-app', { buttons: button });
    const { steps, base } = id.tokens.typeScale;
    const size = steps[steps.indexOf(base) + step];
    const md = generate.designMd(id);
    assert.match(md, new RegExp(`\\n  button-label:\\n    fontFamily: .*\\n    fontSize: "${size}px"\\n    fontWeight: 400\\n    lineHeight: "1.2"\\n`), button);
    assert.equal(frontComponents(md)['button-primary'].typography, '{typography.button-label}');
    assert.match(native.files(id)['hawiya_theme.dart'], new RegExp(`buttonLabel = TextStyle\\([^)]*fontSize: ${Math.round(size * 100) / 100}, fontWeight: FontWeight.w400, height: 1.2\\)`), button);
  }
});

test('the ready identities with a colored card, and one of each kind of part, pass the official check', () => {
  const picks = [['candy-land'], ['government'], ['fast-food'], ['calm-corporate', { cards: 'card-dashed', buttons: 'button-link', inputs: 'input-filled' }]];
  for (const [ready, over] of picks) {
    const report = lint(generate.designMd(madeReady(ready, 'website', over)));
    assert.deepEqual(report.findings.filter((x) => x.severity !== 'info'), [], ready);
  }
});

/* ---------- on a colored card ---------- */

const uiRoles = (set) => {
  const ui = generate.uiColors(set);
  const out = { 'focus-ring': ui.focusRing, 'control-border': ui.controlBorder };
  for (const r of ROLES) out[kebab(r)] = set[r];
  return out;
};
const onSection = (md) => {
  const at = md.indexOf('\n### On a colored card\n');
  return at === -1 ? null : md.slice(at, md.indexOf('\n## ', at));
};

function assertOnCard(id, label) {
  const md = generate.designMd(id);
  const text = onSection(md);
  const code = codeOf(id);
  const isColor = (p) => p && ['primary', 'secondary'].includes(p.fill);
  const colored = isColor(code.card) ? code.card : isColor(code.head) ? code.head : null;
  if (!colored) {
    assert.equal(text, null, `${label}: a plain card needs no such rule`);
    return false;
  }
  const sets = ['light', 'dark'].map((m) => uiRoles(id.tokens.color[m]));
  const least = (role) => Math.min(...sets.map((s) => contrastMod.ratio(s[role], s[colored.fill])));
  // The numbers in the table are the measured ones.
  const rows = [...text.matchAll(/\n\| `([a-z-]+)`( \(use this one\))? \| ([\d.]+):1 \| ([\d.]+):1 \|/g)];
  assert.ok(rows.length >= 5, label);
  for (const [, role, , light, dark] of rows)
    assert.deepEqual([light, dark], sets.map((s) => String(contrastMod.display(contrastMod.ratio(s[role], s[colored.fill])))), `${label}: ${role}`);
  // The color to use reaches 3:1 there in both modes; it is what the ring, the focus outline and the field take.
  const use = rows.filter((r) => r[2]).map((r) => r[1]);
  assert.equal(use.length, 1, label);
  assert.ok(least(use[0]) >= 3, `${label}: ${use[0]} on ${colored.fill} = ${least(use[0])}`);
  for (const what of ['Switch, check box and radio', 'Keyboard focus', 'Form field', 'Links, icons, captions, dividers'])
    assert.ok(text.split('\n').find((l) => l.startsWith(`- **${what}:**`)).includes('`' + use[0] + '`'), `${label}: ${what}`);
  // Nothing is left as it is unless its own fill reaches 3:1 there; the rest gets the ring, the line or the swap.
  const alert = id.extensions.recipes.alert.css;
  const fills = { 'Main button': code.button.fill, 'Secondary button': code.secondary.fill, Toast: colorIn(declared(alert, '.hw-toast').background) };
  if (colored === code.card) fills.Alert = colorIn(declared(alert, '.hw-alert').background) || 'surface';
  for (const [what, fill] of Object.entries(fills)) {
    const l = text.split('\n').find((x) => x.startsWith(`- **${what}:**`));
    assert.ok(l, `${label}: ${what}`);
    assert.equal(l.includes('`' + use[0] + '`'), !fill || least(fill) < 3, `${label}: ${l}`);
  }
  return true;
}

test('on a colored card: every ready identity that has one gets a rule whose colors reach 3:1 on it, in both modes', () => {
  const found = [];
  for (const type of ['mobile-app', 'website'])
    for (const { id } of partsData.identities) if (assertOnCard(madeReady(id, type), `${id} ${type}`) && type === 'website') found.push(id);
  assert.ok(found.length >= 10 && found.includes('candy-land') && found.includes('government'), found.join(', '));
});

test('on a colored card: the same for every ready identity with each colored card template put on it', () => {
  const colored = partsData.templates.cards.filter((t) => /\.hw-card(-head)?\{[^}]*background:var\(--color-(primary|secondary)\)/.test(t.recipe.css)).map((t) => t.id);
  assert.ok(colored.length >= 9, colored.join(', '));
  // One template of each kind of fill for all of them; every template on one identity.
  for (const { id } of partsData.identities) for (const card of ['card-primary', 'card-secondary', 'card-header', 'card-header-secondary']) assert.ok(assertOnCard(madeReady(id, 'website', { cards: card }), `${id} ${card}`));
  for (const card of colored) assert.ok(assertOnCard(madeReady('calm-corporate', 'website', { cards: card }), card));
});

test('on a colored card: the web pack carries the CSS, an app the name of the color; candy-land, the reported case', () => {
  const web = onSection(generate.designMd(madeReady('candy-land', 'website')));
  for (const s of ['| `primary` | 1.35:1 | 1.37:1 |', '| `control-border` | 1.53:1 | 1.08:1 |', '| `focus-ring` | 1.35:1 | 1.37:1 |', '| `on-secondary` (use this one) | 4.7:1 | 6.61:1 |'])
    assert.ok(web.includes(s), s);
  assert.ok(web.includes('.hw-card :is(.hw-check,.hw-radio,.hw-switch)>input{box-shadow:0 0 0 2px var(--color-on-secondary)}'));
  assert.ok(web.includes('- **Toast:** it has the same fill as the card') && web.includes('.hw-toast{outline:2px solid var(--color-on-secondary)}'));
  const app = onSection(generate.designMd(madeReady('candy-land', 'mobile-app')));
  assert.ok(app.includes('In the app theme files this color is `onSecondary`.') && !app.includes('```css'));
  const files = require('../picker/js/core/native.js').files(madeReady('candy-land', 'mobile-app'));
  for (const [n, text] of Object.entries(files)) assert.match(text, /- On this card \(secondary\) focusRing and controlBorder are too weak: a 2(pt|dp) ring in onSecondary/, n);
});

test("on a colored card: when the card's own text color is too weak another role is taken; when none works it says so", () => {
  const id = madeReady('candy-land', 'website');
  for (const m of ['light', 'dark']) id.tokens.color[m].onSecondary = id.tokens.color[m].secondary;
  id.tokens.color.dark.onSurface = '#ffffff';
  id.tokens.color.dark.secondary = id.tokens.color.dark.onSecondary = '#4d41e4';
  assert.ok(onSection(generate.designMd(id)).includes('| `on-surface` (use this one) |'));
  assert.ok(!onSection(generate.designMd(id)).includes('**Warning:**'));
  for (const r of ['onSurface', 'background', 'surface']) id.tokens.color.light[r] = id.tokens.color.light.secondary;
  assert.match(onSection(generate.designMd(id)), /\*\*Warning:\*\* no color of this identity reaches 3:1 on `secondary`/);
});

test('on a colored card: in a real browser the CSS of the pack puts the ring, the focus outline and the line on the controls', async (t) => {
  const c = await chrome.launch();
  if (!c) return t.skip('Chrome not found (set CHROME_PATH to run this check)');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-card-'));
  try {
    await c.focused();
    for (const [ready, input] of [['candy-land'], ['fashion-cutouts'], ['fast-food', 'input-bold']]) {
      const id = madeReady(ready, 'website', input && { inputs: input });
      const r = id.extensions.recipes;
      const css = /```css\n([\s\S]*?)\n```/.exec(onSection(generate.designMd(id)))[1];
      const page = `<!doctype html><meta charset="utf-8"><style>${generate.valueFiles(id)['tokens.css']}\n${[r.button, r.card, r.input, r.alert].map((p) => p.css).join('\n')}\n${css}</style>
        <article class="hw-card">${r.input.html}${r.button.html}${r.alert.html}</article>`;
      const file = path.join(dir, ready + '.html');
      fs.writeFileSync(file, page);
      await c.open('file://' + file);
      const got = await c.eval(`(() => {
        document.documentElement.style.setProperty('--motion-duration-fast', '0s');
        const cs = (s) => getComputedStyle(document.querySelector('.hw-card ' + s));
        const out = { fill: getComputedStyle(document.querySelector('.hw-card')).backgroundColor };
        for (const k of ['check', 'radio', 'switch']) { out[k] = cs('.hw-' + k + '>input').boxShadow; out[k + 'Text'] = cs('.hw-' + k).color; }
        document.querySelector('.hw-card .hw-switch>input').focus({ focusVisible: true });
        out.focus = [cs('.hw-switch>input').outlineColor, cs('.hw-switch>input').outlineOffset];
        document.querySelector('.hw-card .hw-input').focus();
        out.field = [cs('.hw-input').outlineColor, cs('.hw-input').outlineStyle, cs('.hw-input').borderBlockEndColor];
        return out; })()`);
      const fillRole = codeOf(id).card.fill;
      const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
      const on = rgb(id.tokens.color.light[fillRole === 'primary' ? 'onPrimary' : 'onSecondary']);
      assert.equal(got.fill, rgb(id.tokens.color.light[fillRole]), ready);
      for (const k of ['check', 'radio', 'switch']) {
        assert.equal(got[k], `${on} 0px 0px 0px 2px`, `${ready} ${k}`);
        assert.equal(got[k + 'Text'], on, `${ready} ${k} words`);
      }
      assert.deepEqual(got.focus, [on, '4px'], ready);
      assert.deepEqual(got.field, [on, 'solid', on], ready);
    }
  } finally {
    c.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

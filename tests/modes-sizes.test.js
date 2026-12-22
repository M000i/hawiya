'use strict';
// Catalog plan, phase 1 (B-032, B-072, B-036): the light and dark choice and the sizes of the buttons, cards and
// icons reach the six files. Before, a «light only» app still turned dark on a dark device, and a builder guessed the
// padding and icon sizes.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const resolve = require('../picker/js/core/resolve.js');
const generate = require('../picker/js/core/generate.js');
const validate = require('../picker/js/core/validate.js');
const describe = require('../picker/js/core/describe.js');
const build = require('../tools/build.js');
const ar = require('../picker/i18n/ar.js');
const en = require('../picker/i18n/en.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;

function make(change) {
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
  change(selections);
  return resolve.resolve({ name: 'X', selections }, DATA);
}
const withModes = (id) => make((s) => (s.modes = { template: id }));
const rootBlock = (css) => css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));

test('the default mode (follow the device, switch offered) adds nothing: both dark rules stay', () => {
  const id = withModes('modes-system');
  assert.equal('modes' in id.extensions, false);
  const css = generate.valueFiles(id)['tokens.css'];
  assert.match(css, /@media \(prefers-color-scheme: dark\)/);
  assert.match(css, /:root\[data-theme="dark"\]/);
  assert.doesNotMatch(generate.designMd(id), /\*\*Modes:\*\*/);
});

test('light only: no dark rule in the CSS files, and DESIGN.md says to build no dark mode and no switch', () => {
  const id = withModes('modes-light-only');
  assert.deepEqual(id.extensions.modes, { default: 'light', switch: 'none' });
  assert.equal(validate.check('identity', id).valid, true);
  const f = generate.valueFiles(id);
  for (const name of ['tokens.css', 'theme.css']) {
    assert.doesNotMatch(f[name], /prefers-color-scheme: dark/, name);
    assert.doesNotMatch(f[name], /:root\[data-theme="dark"\] \{/, name);
    assert.doesNotMatch(f[name], /color-scheme: dark/, name);
  }
  assert.match(generate.designMd(id), /\*\*light only\.\*\* Build no dark mode and no light\/dark switch/);
});

test('dark only: the dark colors are the only ones, with no light block and no switch', () => {
  const id = withModes('modes-dark-only');
  const css = generate.valueFiles(id)['tokens.css'];
  const root = rootBlock(css);
  assert.match(root, /color-scheme: dark;/);
  assert.ok(root.includes('--color-primary: ' + id.tokens.color.dark.primary + ';'));
  assert.doesNotMatch(css, /prefers-color-scheme/);
  assert.equal(css.match(/color-scheme:/g).length, 1);
  assert.match(generate.valueFiles(id)['theme.css'], /--color-primary: /);
  assert.match(generate.designMd(id), /\*\*dark only\.\*\*/);
});

test('light first and dark first: no rule follows the device; the switch (data-theme) does', () => {
  for (const [tpl, open] of [
    ['modes-light-first', 'light'],
    ['modes-dark-first', 'dark']
  ]) {
    const id = withModes(tpl);
    assert.deepEqual(id.extensions.modes, { default: open, switch: 'offered' });
    const f = generate.valueFiles(id);
    for (const name of ['tokens.css', 'theme.css']) {
      assert.doesNotMatch(f[name], /prefers-color-scheme: dark/, tpl + ' ' + name);
      assert.match(f[name], /\[data-theme="dark"\]/, tpl + ' ' + name);
    }
    assert.match(generate.designMd(id), new RegExp('opens in \\*\\*' + open + '\\*\\*'));
  }
});

// Four blind builds (phase 9, batch 3) met «opens in light, whatever the device prefers» beside «dark when the system
// prefers dark» under the shadows.
test('DESIGN.md: the words about the shadows follow the light and dark choice', () => {
  const dark = (template) =>
    /Shadows per mode[^\n]*tokens\.css\)\. ([^\n]*)/.exec(generate.designMd(withModes(template)))[1];
  assert.match(dark('modes-system'), /^Dark values apply when the system prefers dark unless/);
  assert.equal(dark('modes-light-first'), 'Dark values apply only with `<html data-theme="dark">`.');
  assert.equal(dark('modes-dark-first'), 'Dark values apply only with `<html data-theme="dark">`.');
  assert.equal(dark('modes-light-only'), 'The app is light only: the dark values are for reference.');
  assert.equal(dark('modes-dark-only'), 'The app is dark only: the light values are for reference.');
});

test('every buttons, cards and icons template gives its sizes to the identity, the CSS, DESIGN.md and the text', () => {
  const pairs = [
    ['buttons', 'button'],
    ['cards', 'card'],
    ['icons', 'icon']
  ];
  // The files give what the part's own code draws with the identity's spacing (2026-12-22); the identity keeps the
  // template's number.
  const drawn = (id, part, sel, prop) => {
    const rule = new RegExp('\\' + sel + '\\{(?:[^}]*;)?' + prop + ':([^;}]+)');
    const v = rule.exec(id.extensions.recipes[part].css)[1];
    return v === '0' ? 0 : id.tokens.spacing.scale[/^var\(--space-(\d+)\)$/.exec(v)[1]];
  };
  for (const [element, key] of pairs) {
    for (const tpl of DATA.templates[element]) {
      const id = make((s) => (s[element] = { template: tpl.id }));
      const z = id.extensions.sizes;
      const tok = tpl.tokens[key];
      const files = generate.valueFiles(id);
      const md = generate.designMd(id);
      if (key === 'button') {
        assert.equal(z.button.paddingBlock, tok.paddingBlock.$value.value, tpl.id);
        assert.equal(z.button.paddingInline, tok.paddingInline.$value.value, tpl.id);
        const block = drawn(id, 'button', '.hw-btn', 'padding-block');
        const inline = drawn(id, 'button', '.hw-btn', 'padding-inline');
        assert.ok(files['tokens.css'].includes('--button-padding-block: ' + block + 'px;'), tpl.id);
        assert.ok(files['tokens.css'].includes('--button-padding-inline: ' + inline + 'px;'), tpl.id);
        assert.ok(md.includes('buttons ' + block + 'px block and ' + inline + 'px inline'), tpl.id);
        // The description on the page says the same (2026-12-22): what is drawn, not the template's number.
        const says = describe.text(id, en, () => null);
        assert.ok(
          says.includes('Button padding ' + block + 'px top and bottom and ' + inline + 'px at the sides'),
          tpl.id
        );
      } else if (key === 'card') {
        assert.equal(z.card.padding, tok.padding.$value.value, tpl.id);
        const pad = drawn(id, 'card', '.hw-card', 'padding') || drawn(id, 'card', '.hw-card-body', 'padding');
        assert.ok(files['tokens.css'].includes('--card-padding: ' + pad + 'px;'), tpl.id);
        assert.ok(files['theme.css'].includes('--card-padding: ' + pad + 'px;'), tpl.id);
        assert.ok(describe.text(id, en, () => null).includes('card padding ' + pad + 'px'), tpl.id);
      } else {
        assert.equal(z.icon.size, tok.size.$value.value, tpl.id);
        assert.equal(z.icon.strokeWidth, tok.strokeWidth ? tok.strokeWidth.$value : undefined, tpl.id);
        assert.ok(md.includes('Draw icons at **' + z.icon.size + 'px**'), tpl.id);
        assert.doesNotMatch(md, /1em to 1\.25em/, tpl.id);
      }
      assert.equal(validate.check('identity', id).valid, true, tpl.id);
    }
  }
  const id = make(() => {});
  for (const [dict, words] of [
    [ar, 'حشوة الزر 8px'],
    [en, 'Button padding 8px']
  ])
    assert.ok(describe.text(id, dict, () => null).includes(words));
});

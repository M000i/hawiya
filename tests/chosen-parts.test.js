'use strict';
/*
 * Catalog plan, phase 5: the chosen button, card, form field and alert styles reach the pack as code. Builds from the
 * pack drew a generic filled button and a boxed field whatever the user chose, since only the styles' ids were in the
 * files; «طابق» (tools/tabiq.js) measured it. The identity now carries the styles' recipes (extensions.recipes),
 * DESIGN.md prints them under "The chosen parts in code", and the style guide draws them.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const build = require('../tools/build.js');
const resolve = require('../picker/js/core/resolve.js');
const generate = require('../picker/js/core/generate.js');
const validate = require('../picker/js/core/validate.js');
const bp = require('../picker/js/core/blueprints.js');

const DATA = build.select(build.load(path.join(__dirname, '..', 'library'))).data;
const find = (element, id) => DATA.templates[element].find((t) => t.id === id);

function made(type, picks, domain) {
  const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
  const selections = {};
  for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] || DATA.templates[e][0].id };
  Object.assign(selections, picks || {});
  const c = { name: 'X', project: { type }, selections };
  if (domain) c.blueprint = bp.normalize(bp.defaults(domain));
  return resolve.resolve(c, DATA);
}
const PICKS = {
  buttons: { template: 'button-link' },
  cards: { template: 'card-bottom-accent' },
  inputs: { template: 'input-underline' },
  alerts: { template: 'alert-line' }
};

test('the identity carries the code of the four chosen styles, as the library has it', () => {
  const id = made('website', PICKS);
  assert.equal(validate.check('identity', id).valid, true);
  const r = id.extensions.recipes;
  assert.deepEqual(Object.keys(r), ['button', 'card', 'input', 'alert']);
  for (const [k, element] of [
    ['button', 'buttons'],
    ['card', 'cards'],
    ['input', 'inputs'],
    ['alert', 'alerts']
  ]) {
    const t = find(element, id.extensions.components[k]);
    assert.equal(r[k].html, t.recipe.html, k);
    assert.equal(r[k].css, t.recipe.css, k);
    assert.deepEqual(r[k].name, t.name, k);
    if (t.a11y.reducedMotion) assert.equal(r[k].reducedMotion, t.a11y.reducedMotion, k);
    else assert.equal(r[k].reducedMotion, undefined, k);
  }
  // The schema's order: just before the right-to-left notes.
  assert.deepEqual(Object.keys(id.extensions).slice(-2), ['recipes', 'rtl']);
});

test('DESIGN.md names the chosen styles and prints their code; the build order points to it', () => {
  const id = made('website', PICKS, 'store');
  const md = generate.designMd(id);
  assert.match(
    md,
    /- \*\*Primary button:\*\* the chosen style `button-link` \(Text link button\), drawn with its code/
  );
  assert.match(md, /- \*\*Card:\*\* the chosen style `card-bottom-accent` /);
  assert.match(md, /- \*\*Input field:\*\* the chosen style `input-underline` /);
  assert.match(md, /- \*\*Alerts and toasts:\*\* the chosen style `alert-line` /);
  assert.ok(!md.includes('- **Primary button:** primary fill'), 'no generic look for a chosen style');
  // The secondary keeps the chosen look (a filled secondary broke an outline style in a build); only colors change.
  assert.match(
    md,
    /- \*\*Secondary button:\*\* the same code as the primary, so the same look: a fill only if the primary has one/
  );
  const at = md.indexOf('\n### The chosen parts in code\n');
  assert.ok(at > md.indexOf('\n## Components\n') && at < md.indexOf("\n## Do's and Don'ts\n"));
  assert.ok(
    md.includes(
      '#### Button: Text link button (`button-link`)\n\n```html\n<button class="hw-btn" type="button">{label}</button>\n```'
    )
  );
  // One rule a line, and the reduced-motion rules inside their media query.
  assert.ok(md.includes('\n.hw-btn:hover{text-decoration-thickness:2px}\n'));
  assert.ok(md.includes('@media (prefers-reduced-motion: reduce) {\n.hw-btn{transition:none}\n'));
  assert.match(md, /2\. \*\*The parts\.\*\* .*status, drawn with "The chosen parts in code"\)/);
  // Every screen gets an address of its own on the web.
  assert.match(
    md,
    /Give every screen an address of its own, named by its id \(a page such as `home\.html` or a link such as `#home`\)/
  );
});

test('an app gets the same code, read as the look to draw with its own views, and no web address step', () => {
  const md = generate.designMd(made('mobile-app', {}, 'delivery'));
  assert.ok(
    md.includes('in the app, draw the same fill, border, corners, padding, underline and states with its own views.')
  );
  assert.ok(!md.includes('Give every screen an address'));
});

test('an identity without the code (made before it) keeps its old Components lines', () => {
  const id = made('website', PICKS);
  delete id.extensions.recipes;
  const md = generate.designMd(id);
  assert.ok(md.includes('- **Primary button:** primary fill, on-primary text, label-md, rounded md. One per screen.'));
  assert.ok(!md.includes('The chosen parts in code'));
  assert.ok(!generate.styleGuide(id).includes('hw-btn'));
});

test('code the recipe checker refuses is left out of the files (an identity can come from a file)', () => {
  const id = made('website', PICKS);
  id.extensions.recipes.button.css = '.hw-btn{background:url(https://example.com/x.png)}';
  id.extensions.recipes.card.html = '<article class="hw-card" onclick="x()">{title}</article>';
  const md = generate.designMd(id);
  assert.ok(!md.includes('example.com') && !md.includes('onclick'));
  assert.ok(md.includes('- **Primary button:** primary fill'), 'the refused one falls back to the generic line');
  assert.ok(md.includes('#### Form fields: '), 'the others stay');
  const sg = generate.styleGuide(id);
  assert.ok(!sg.includes('example.com') && !sg.includes('onclick'));
});

test('the style guide draws the chosen parts with their code and sample words, in both modes', () => {
  const sg = generate.styleGuide(made('website', PICKS));
  assert.ok(sg.includes('text-decoration:underline'), 'the button’s own code');
  assert.equal((sg.match(/<button class="hw-btn" type="button">/g) || []).length, 2, 'one per mode');
  assert.equal((sg.match(/<button class="hw-btn btn-focus" type="button">/g) || []).length, 2);
  assert.equal((sg.match(/data-section="inputs"/g) || []).length, 2);
  assert.equal((sg.match(/data-section="alerts"/g) || []).length, 2);
  assert.ok(!/\{[A-Za-z]+\}/.test(sg), 'no placeholder left');
  assert.ok(sg.includes('name="hw-sample-light"') && sg.includes('name="hw-sample-dark"'), 'one radio group per mode');
});

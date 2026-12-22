// The ready sections (add-ons batch 5, part B, «الأقسام الجاهزة»): five presets, each card drawing three of its blocks;
// a row per part (a variant for each of twelve blocks, reveal on scroll, the exit offer), each an adjustment of the
// preset; the live sample draws every block in each of its variants, small, the identity's own marked; the exit offer
// is drawn open when the identity has it.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const build = require('../../tools/build.js');
const resolve = require('../../picker/js/core/resolve.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const SECTIONS = DATA.templates.sections;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::/.test(m.text())) errors.push(m.text());
  });
  return errors;
}
const identity = (page) => page.evaluate(() => window.Hawiya.state.identity());
const choices = (page) => page.evaluate(() => window.Hawiya.state.choices());
const panel = (page) => page.locator('#g-panel-sections');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-sections-${part}="${value}"]`);

async function openSections(page) {
  await page.locator('[data-element="sections"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(SECTIONS.length);
}

// The live sample: for each block, its variants drawn and the one marked as the identity's.
function sample(page) {
  return panel(page)
    .locator('[data-sections-sample]')
    .evaluate((host) => {
      const out = {};
      host.shadowRoot.querySelectorAll('[data-sections-kind]').forEach((k) => {
        const drawn = [...k.querySelectorAll('[data-variant-sample]')].map((v) => {
          const sec = v.querySelector('.hw-sec');
          return [
            v.getAttribute('data-variant-sample'),
            // The scroll story's drawings are not a block: no variant of one (their own test: story.spec.js).
            sec ? sec.getAttribute('data-variant') : null,
            v.hasAttribute('data-chosen')
          ];
        });
        out[k.getAttribute('data-sections-kind')] = drawn;
      });
      out.exit = !!host.shadowRoot.querySelector('[data-exit-sample] [role="dialog"]');
      return out;
    });
}

test('the gallery: five presets, each card drawing three of its blocks', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="sections"] .g-toggle-label')).toHaveText(ar['element.sections']);
  await openSections(page);
  expect(SECTIONS.map((t) => [t.id, t.name.ar])).toEqual([
    ['sections-simple', 'بسيط'],
    ['sections-elegant', 'أنيق'],
    ['sections-bold', 'جريء'],
    ['sections-technical', 'تقني'],
    ['sections-warm', 'دافئ']
  ]);
  for (const t of SECTIONS) {
    const drawn = await card(page, t.id)
      .locator('[data-site-template]')
      .evaluate((host) =>
        [...host.shadowRoot.querySelectorAll('.hw-sec')].map((s) => [s.dataset.block, s.dataset.variant])
      );
    expect(drawn).toEqual(['features', 'testimonials', 'pricing'].map((b) => [b, t.tokens.sections[b].$value]));
  }
  await expect(card(page, 'sections-simple')).toHaveAttribute('aria-checked', 'true');
  expect(Object.keys((await identity(page)).extensions.site.sections)).toEqual(resolve.SECTION_PARTS);
  expect(errors).toEqual([]);
});

test('every block in each variant, the chosen one marked; a row adjusts the preset', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openSections(page);
  for (const p of resolve.SECTION_PARTS) await expect(panel(page).locator(`[data-site-part="${p}"]`)).toBeVisible();
  let s = await sample(page);
  const simple = SECTIONS[0].tokens.sections;
  for (const kind of resolve.SECTION_PARTS.slice(0, 12)) {
    expect(
      s[kind].map((v) => v[0]),
      kind
    ).toEqual(resolve.SECTIONS[kind]);
    // Each drawing is the variant it is captioned with.
    for (const v of s[kind]) expect(v[1], kind).toBe(v[0]);
    expect(
      s[kind].filter((v) => v[2]).map((v) => v[0]),
      kind
    ).toEqual([simple[kind].$value]);
  }
  expect(s.story).toEqual(resolve.SECTIONS.story.map((v) => [v, null, v === 'none']));
  expect(s.exit).toBe(false);
  await key(page, 'pricing', 'table').click();
  await key(page, 'exitOffer', 'once').click();
  expect((await choices(page)).selections.sections).toEqual({
    template: 'sections-simple',
    overrides: { pricing: 'table', 'exit-offer': 'once' }
  });
  s = await sample(page);
  expect(s.pricing.filter((v) => v[2]).map((v) => v[0])).toEqual(['table']);
  expect(s.exit).toBe(true);
  // A preset sets every part (its adjustments cleared).
  await card(page, 'sections-technical').click();
  expect((await choices(page)).selections.sections).toEqual({ template: 'sections-technical' });
  await expect(key(page, 'reveal', 'none')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

// Motion (add-ons batch 1): the motion element's gallery shows the four levels, each with a small live demo at its
// own speed; choosing one sets the identity's motion level and values, and the preview reads them; a ready identity
// brings its own motion and the guided question still works after it; a draft and saved identities from before the
// element (a level only) reopen with that level, never the default; with «reduce motion» the demo does not move.
// Phase 9: a website and a landing page have two more scenes in the lab.
// Phase 8: five personalities, and the motion lab plays the one hovered or chosen with its own spring and press.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const build = require('../../tools/build.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const MOTION = DATA.templates.motion;
const LEVELS = ['none', 'subtle', 'medium', 'soft', 'strong'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-motion.json'), 'utf8'));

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
const panel = (page) => page.locator('#g-panel-motion');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const sceneVar = (page, name) =>
  page.evaluate(
    (n) => document.getElementById('preview').shadowRoot.querySelector('.scene').style.getPropertyValue(n),
    name
  );
const dotOffset = (page, id) =>
  card(page, id)
    .locator('.mo-dot')
    .evaluate((n) => parseFloat(getComputedStyle(n).marginInlineStart) || 0);
// The values line as the page writes it (its dictionary sets each number apart from the text).
const values = (page, id) =>
  page.evaluate(
    (m) =>
      window.Hawiya.i18n.t('gallery.motion.values', {
        fast: m.duration.fast,
        slow: m.duration.slow,
        distance: m.distance
      }),
    id.extensions.motionSpec
  );

async function openMotion(page) {
  await page.locator('[data-element="motion"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(MOTION.length);
}

test('the gallery shows the five personalities, each with a demo at its own speed, and the values the identity uses', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="motion"] .g-toggle-label')).toHaveText(ar['element.motion']);
  await openMotion(page);
  expect(MOTION.map((t) => t.extras.level)).toEqual(LEVELS);
  for (const t of MOTION) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    const dot = c.locator('.mo-dot');
    await expect(dot).toHaveAttribute('data-duration', String(t.tokens.motion.duration.slow.$value.value));
    expect(await dot.evaluate((n) => getComputedStyle(n).transitionProperty)).toBe('margin-inline-start');
  }
  // The starting identity moves calmly; its toggle names it.
  await expect(card(page, 'motion-subtle')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-element="motion"] .g-toggle-current')).toHaveText(
    MOTION.find((t) => t.id === 'motion-subtle').name.ar
  );
  const id = await identity(page);
  expect(id.extensions.motion).toBe('subtle');
  await expect(panel(page).locator('[data-motion-values]')).toHaveText(await values(page, id));
  await expect(panel(page).locator('.note')).toHaveText(ar['gallery.motion.note']);

  // «Try the motion» sends every dot across its track, along the reading direction; pressed again, back.
  expect(await dotOffset(page, 'motion-strong')).toBe(0);
  await panel(page).locator('[data-motion-play]').click();
  await expect(panel(page).locator('.g-cards')).toHaveAttribute('data-mo-play', 'end');
  for (const t of MOTION) await expect.poll(() => dotOffset(page, t.id)).toBeGreaterThan(20);
  await panel(page).locator('[data-motion-play]').click();
  for (const t of MOTION) await expect.poll(() => dotOffset(page, t.id)).toBe(0);
  expect(errors).toEqual([]);
});

test('choosing a level sets the motion and its values; the preview reads them', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openMotion(page);
  for (const level of ['strong', 'none', 'medium']) {
    const t = MOTION.find((x) => x.id === `motion-${level}`);
    await card(page, t.id).click();
    await expect(card(page, t.id)).toHaveAttribute('aria-checked', 'true');
    expect((await choices(page)).selections.motion).toEqual({ template: t.id });
    const id = await identity(page);
    expect(id.extensions.motion).toBe(level);
    expect(id.extensions.motionSpec.duration.base).toBe(t.tokens.motion.duration.base.$value.value);
    expect(id.autoFilled).not.toContain('motion');
    await expect(panel(page).locator('[data-motion-values]')).toHaveText(await values(page, id));
    expect(await sceneVar(page, '--motion-duration-base')).toBe(`${id.extensions.motionSpec.duration.base}ms`);
    expect(await sceneVar(page, '--motion-distance')).toBe(`${id.extensions.motionSpec.distance}px`);
    // The exported files say the same.
    const files = await page.evaluate(() => window.Hawiya.generate.valueFiles(window.Hawiya.state.identity()));
    expect(files['tokens.css']).toContain(`--motion-duration-base: ${id.extensions.motionSpec.duration.base}ms;`);
  }
  expect(errors).toEqual([]);
});

test('a ready identity brings its own motion; the guided question still sets it afterwards', async ({ page }) => {
  const errors = watchErrors(page);
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  const ready = DATA.identities.find((i) => i.id === 'candy-land');
  expect(ready.templates.motion).toBe('motion-strong');
  await page.locator('[data-identity="candy-land"]').click();
  expect((await choices(page)).selections.motion).toEqual({ template: 'motion-strong' });
  expect((await identity(page)).extensions.motion).toBe('strong');

  // The guided motion question: everything before it is skipped.
  await page.locator('#guided-start').click();
  while ((await page.locator('#guided-question').getAttribute('data-guided-step')) !== 'motion')
    await page.locator('#guided-next').click();
  await expect(page.locator('#guided-options [data-guided-motion="strong"]')).toHaveAttribute('aria-checked', 'true');
  await page.locator('#guided-options [data-guided-motion="none"]').click();
  await expect(page.locator('#guided-options [data-guided-motion="none"]')).toHaveAttribute('aria-checked', 'true');
  const c = await choices(page);
  expect(c.selections.motion).toEqual({ template: 'motion-none' });
  expect('motion' in c).toBe(false);
  const id = await identity(page);
  expect(id.extensions.motion).toBe('none');
  expect(await page.evaluate(() => window.Hawiya.state.chosen())).toContain('motion');

  // Picking a ready identity again sets its whole look, its motion included.
  expect(DATA.identities.find((i) => i.id === 'bold-agency').templates.motion).toBe('motion-medium');
  await page.locator('[data-identity="bold-agency"]').click();
  expect((await choices(page)).selections.motion).toEqual({ template: 'motion-medium' });
  expect((await identity(page)).extensions.motion).toBe('medium');
  expect(errors).toEqual([]);
});

test('a draft and saved identities with only a level reopen with that level, never the default', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  expect(old.extensions.motion).toBe('strong');
  expect((await choices(page)).selections.motion).toEqual({ template: 'motion-strong' });
  const id = await identity(page);
  expect(id.extensions.motion).toBe('strong');
  expect(id.tokens).toEqual(old.tokens);
  await openMotion(page);
  await expect(card(page, 'motion-strong')).toHaveAttribute('aria-checked', 'true');

  const items = JSON.parse(BEFORE['hawiya.saved']).items;
  await expect(page.locator('.saved-item')).toHaveCount(items.length);
  const medium = items.find((i) => i.identity.extensions.motion === 'medium');
  await page.locator(`.saved-item button[data-open="${medium.id}"]`).click();
  await expect(page.locator('#identity-name')).toHaveValue(medium.identity.name);
  expect((await identity(page)).extensions.motion).toBe('medium');
  await expect(card(page, 'motion-medium')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

// The lab's sheet: its lowest offset (a bounce goes past its place, below 0) and the button's smallest scale.
async function watchLab(page) {
  return page.evaluate(async () => {
    const sheet = document.querySelector('[data-lab="sheet"]');
    const btn = document.querySelector('[data-lab="press"]');
    let lowest = Infinity;
    let smallest = Infinity;
    const end = performance.now() + 1200;
    while (performance.now() < end) {
      await new Promise((r) => window.requestAnimationFrame(r));
      lowest = Math.min(lowest, new window.DOMMatrix(getComputedStyle(sheet).transform).m42);
      smallest = Math.min(smallest, new window.DOMMatrix(getComputedStyle(btn).transform).a);
    }
    return { lowest, smallest };
  });
}

test('the motion lab plays the personality hovered, and the chosen one when it changes', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openMotion(page);
  const lab = panel(page).locator('[data-motion-lab]');
  await expect(lab.locator('.c-title')).toHaveText(ar['gallery.motion.lab']);
  const APP = ['press', 'sheet', 'list'].map((k) => ar['gallery.motion.lab.' + k]);
  await expect(lab.locator('.mo-caption').filter({ visible: true })).toHaveText(APP);
  await expect(lab.locator('[data-lab="row"]')).toHaveCount(4);
  // Playful: the sheet bounces past its place and the button shrinks to its pressed scale.
  await card(page, 'motion-strong').hover();
  const playful = await watchLab(page);
  expect(playful.lowest).toBeLessThan(-0.5);
  expect(playful.smallest).toBeCloseTo(0.94, 2);
  // Crisp: no bounce.
  await card(page, 'motion-medium').hover();
  const crisp = await watchLab(page);
  expect(crisp.lowest).toBeGreaterThanOrEqual(-0.01);
  expect(crisp.smallest).toBeCloseTo(0.97, 2);
  // No motion: nothing moves at all.
  await card(page, 'motion-none').hover();
  await page.waitForTimeout(50);
  expect(await page.evaluate(() => document.querySelectorAll('[data-lab]').length)).toBe(9);
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll('[data-lab]')].reduce((n, e) => n + e.getAnimations().length, 0)
    )
  ).toBe(0);
  // Choosing a card plays it once; so does «try the motion».
  await page.mouse.move(0, 0);
  await card(page, 'motion-strong').click();
  expect((await watchLab(page)).smallest).toBeCloseTo(0.94, 2);
  await panel(page).locator('[data-motion-play]').click();
  expect((await watchLab(page)).lowest).toBeLessThan(-0.5);
  expect(errors).toEqual([]);
});

test('a website and a landing page have two more scenes in the lab: the pointer on a card, a section coming in', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openMotion(page);
  const lab = panel(page).locator('[data-motion-lab]');
  const site = lab.locator('[data-lab-site]');
  await expect(site).toHaveCount(2);
  await expect(site.first()).toBeHidden();
  const type = (t) =>
    page.evaluate(
      (v) =>
        window.Hawiya.state.change((c) => {
          c.project = Object.assign({}, c.project, { type: v });
        }),
      t
    );
  const moved = () =>
    page.evaluate(async () => {
      const of = (k) => document.querySelector('[data-lab="' + k + '"]');
      let up = 0;
      let down = 0;
      let faint = 1;
      const end = performance.now() + 700;
      while (performance.now() < end) {
        await new Promise((r) => window.requestAnimationFrame(r));
        up = Math.min(up, new window.DOMMatrix(getComputedStyle(of('card')).transform).m42);
        down = Math.max(down, new window.DOMMatrix(getComputedStyle(of('section')).transform).m42);
        faint = Math.min(faint, Number(getComputedStyle(of('section')).opacity));
      }
      return { up, down, faint };
    });
  for (const t of ['website', 'landing']) {
    await type(t);
    await expect(site.first()).toBeVisible();
    await expect(site.locator('.mo-caption')).toHaveText([
      ar['gallery.motion.lab.pointer'],
      ar['gallery.motion.lab.section']
    ]);
  }
  // Playful: the card rises and the section comes from below, by the numbers the files get.
  await card(page, 'motion-strong').hover();
  const n = await page.evaluate(() => {
    const t = window.Hawiya.library.view().templates.motion.find((x) => x.id === 'motion-strong');
    return window.Hawiya.generate.siteNumbers(window.Hawiya.resolve.motionSpec(t).spec);
  });
  const playful = await moved();
  expect(playful.up).toBeCloseTo(-n.lift, 0);
  expect(playful.down).toBeGreaterThan(n.sectionDistance * 0.7);
  expect(playful.faint).toBeLessThan(0.3);
  await card(page, 'motion-none').hover();
  expect(await moved()).toEqual({ up: 0, down: 0, faint: 1 });
  await type('mobile-app');
  await expect(site.first()).toBeHidden();
  expect(errors).toEqual([]);
});

test('with «reduce motion» the demo does not move', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(PAGE);
  await openMotion(page);
  for (const t of MOTION) {
    const d = await card(page, t.id)
      .locator('.mo-dot')
      .evaluate((n) => getComputedStyle(n).transitionDuration);
    expect([t.id, d]).toEqual([t.id, '0s']);
  }
  // Nor does the lab, hovered or played.
  await card(page, 'motion-strong').hover();
  await panel(page).locator('[data-motion-play]').click();
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll('[data-lab]')].reduce((n, e) => n + e.getAnimations().length, 0)
    )
  ).toBe(0);
  await context.close();
});

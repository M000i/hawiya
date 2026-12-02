// The landing page example works like a real page (owner's request, 2026-11-30: «as if it were a real
// experience»; picker/scenes/landing.js): the header's links scroll the window to their sections, the price switch
// changes the prices, questions open and close, the quotes slide, the sign-up and video dialogs work, the closing
// email field checks the address, the cookie bar rises after a little scroll and takes an answer, and a drawer
// holds the links on a phone. What
// the user did stays through a new identity and the preview's language; the opened states fit a phone.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/landing.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.landing.text;
const ar = T.ar;
const en = T.en;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text())) {
      errors.push(m.text());
    }
  });
  return errors;
}
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('[data-preview-scene="landing"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
// The visitor scrolls the example's window a little (the cookie bar waits for it).
const scrollALittle = (page) => page.locator('#stage-window').evaluate((w) => (w.scrollTop = 160));
const inScene = (page, fn) =>
  page.locator('#preview').evaluate((host, f) => new Function('root', f)(host.shadowRoot), fn);
// Nothing of the example (dialogs and drawers included) stands out of its box, nor makes anything scroll sideways.
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let outside = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width) outside = Math.max(outside, box.left - r.left, r.right - box.right);
    });
    const d = document.documentElement;
    return Math.round(Math.max(outside, wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth));
  });

test('the header links scroll the window to their sections and mark the one chosen; the bar closes', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-1').click();
  await expect(k(page, 'nav-1')).toHaveAttribute('aria-current', 'true');
  const where = await inScene(
    page,
    "const w = root.host.closest('.stage-window'); const s = root.querySelector('[data-section=\"pricing\"]').getBoundingClientRect(); return { scrolled: w.scrollTop, offset: Math.round(s.top - w.getBoundingClientRect().top) };"
  );
  expect(where.scrolled).toBeGreaterThan(300);
  expect(where.offset).toBeGreaterThanOrEqual(0);
  expect(where.offset).toBeLessThan(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // The announcement goes away for good.
  await k(page, 'announce-x').click();
  await expect(page.locator('#preview .sc-announce')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the price switch changes the prices; questions open and close; the quotes slide', async ({ page }) => {
  await open(page);
  const advanced = page.locator('#preview .hw-plan[data-plan="1"]');
  await expect(advanced.locator('.hw-price strong .hw-money-n')).toHaveText('39');
  // The price is in the identity's currency: the riyal sign stands with it, and the old price too.
  await expect(advanced.locator('.hw-price strong .hw-money svg.hw-riyal')).toHaveCount(1);
  await expect(advanced.locator('.hw-price .hw-price-old .hw-money-n')).toHaveText('49');
  await expect(advanced).toContainText(ar.pricing.yearly);
  await k(page, 'period-0').click();
  await expect(k(page, 'period-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(advanced.locator('.hw-price strong .hw-money-n')).toHaveText('49');
  await expect(advanced).toContainText(ar.pricing.monthly);

  await expect(k(page, 'faq-0')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'faq-1').click();
  await expect(k(page, 'faq-1')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#preview #hw-faq-1')).toHaveText(ar.faq[1][1]);
  await k(page, 'faq-0').click();
  await expect(k(page, 'faq-0')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#preview #hw-faq-0')).toBeHidden();

  const quote = page.locator('#preview .hw-quote blockquote');
  await expect(quote).toHaveText(ar.quotes[0][0]);
  await k(page, 'quote-next').click();
  await expect(quote).toHaveText(ar.quotes[1][0]);
  await k(page, 'quote-2').click();
  await expect(quote).toHaveText(ar.quotes[2][0]);
  await expect(k(page, 'quote-2')).toHaveAttribute('aria-current', 'true');
  await k(page, 'quote-next').click(); // wraps
  await expect(quote).toHaveText(ar.quotes[0][0]);
  await k(page, 'quote-prev').click();
  await expect(quote).toHaveText(ar.quotes[2][0]);
});

test('a plan key opens the sign-up with that plan: it checks the fields, creates, welcomes, and gives the focus back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'plan-1').click();
  const dialog = page.locator('#preview [role="dialog"]');
  await expect(dialog).toHaveAccessibleName(ar.signup.title);
  await expect(k(page, 'su-name')).toBeFocused();
  await expect(k(page, 'su-plan-1')).toHaveAttribute('aria-pressed', 'true');
  // Empty: three messages, the focus on the first field.
  await k(page, 'su-send').click();
  await expect(dialog.locator('.sc-msg')).toHaveCount(3);
  await expect(k(page, 'su-name')).toBeFocused();
  await expect(k(page, 'su-email')).toHaveAttribute('aria-invalid', 'true');
  // Filled in: «creating», then the welcome with the name and the plan.
  await k(page, 'su-name').fill('سارة');
  await k(page, 'su-email').fill('sara@example.com');
  await k(page, 'su-password').fill('salam-2026');
  await k(page, 'su-plan-2').click();
  await k(page, 'su-send').click();
  await expect(dialog).toContainText(ar.signup.sending);
  await expect(dialog.locator('.sc-done h3')).toHaveText('أهلًا بك يا سارة!');
  await expect(dialog).toContainText(ar.pricing.plans[2][0]);
  await expect(dialog).toContainText('sara@example.com');
  await k(page, 'su-done').click();
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'plan-1')).toBeFocused();
  // Esc closes it too.
  await k(page, 'hero').click();
  await expect(k(page, 'su-plan-0')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'hero')).toBeFocused();
  expect(errors).toEqual([]);
});

test('«See how it works» plays a video in a dialog: play moves the progress, pause stops it, Esc closes', async ({
  page
}) => {
  await open(page);
  await k(page, 'watch').click();
  const dialog = page.locator('#preview [role="dialog"]');
  await expect(dialog).toHaveAccessibleName(ar.video.title);
  await expect(k(page, 'video-big')).toBeFocused();
  const now = () => page.locator('#preview [role="progressbar"]').getAttribute('aria-valuenow');
  expect(await now()).toBe('0');
  await k(page, 'video-play').click();
  await expect(k(page, 'video-play')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => Number(await now()), { timeout: 5000 }).toBeGreaterThan(2);
  await k(page, 'video-play').click();
  const stopped = Number(await now());
  await page.waitForTimeout(1000);
  expect(Number(await now())).toBe(stopped);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'watch')).toBeFocused();
});

test('the closing email field says what is wrong, then that it worked', async ({ page }) => {
  await open(page);
  const msg = page.locator('#preview #sc-sub-msg');
  await k(page, 'sub-send').click();
  await expect(msg).toHaveText(ar.final.empty);
  await k(page, 'sub-email').fill('sara@');
  await k(page, 'sub-email').press('Enter');
  await expect(msg).toHaveText(ar.final.invalid);
  await expect(k(page, 'sub-email')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'sub-email').fill('sara@example.com');
  await k(page, 'sub-send').click();
  await expect(msg).toHaveText(ar.final.done);
});

test('the cookie bar waits for a little scroll, then asks once: choosing opens switches, saving keeps the choice', async ({
  page
}) => {
  await open(page);
  const bar = page.locator('#preview .hw-cookie');
  // The example opens with nothing over it; a new identity does not bring the bar either.
  await expect(page.locator('#preview .sc-landing')).toBeVisible();
  await expect(bar).toHaveCount(0);
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(bar).toHaveCount(0);
  await scrollALittle(page);
  await expect(bar).toBeVisible();
  await k(page, 'cookie-custom').click();
  await expect(k(page, 'kind-0')).toBeDisabled();
  await expect(k(page, 'kind-1')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'kind-1').click();
  await expect(k(page, 'kind-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'cookie-save').click();
  await expect(bar).toHaveCount(0);
  await expect(page.locator('#preview .sc-toast')).toHaveText(ar.cookie.saved);
  // Gone for good, through a new identity too.
  await page.locator('[data-identity="calm-corporate"]').click();
  await expect(bar).toHaveCount(0);
});

test('what the user did stays through a new identity and the English preview, which has no Arabic left', async ({
  page
}) => {
  await open(page);
  await k(page, 'period-0').click();
  await k(page, 'faq-2').click();
  await k(page, 'quote-next').click();
  // (An identity with the same price switch, quotes and questions: their looks follow the identity's sections.)
  await page.locator('[data-identity="saas-startup"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'period-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'faq-2')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#preview .hw-quote blockquote')).toHaveText(en.quotes[1][0]);
  await expect(page.locator('#preview .hw-plan[data-plan="1"]')).toContainText(en.pricing.monthly);
  const name = await page.evaluate(() => window.Hawiya.state.identity().name);
  // (The language key names Arabic in Arabic, as a language key does: its words are left out.)
  const text = (
    await inScene(
      page,
      "const k = root.querySelector('.hw-lang'); const t = root.querySelector('.scene').innerText; return k ? t.split(k.innerText).join('') : t;"
    )
  )
    .split(name)
    .join('');
  expect(text).not.toMatch(/[؀-ۿ]/);
});

test('a phone: the links fold into a drawer; the drawer and the dialogs fit, in both languages', async ({ page }) => {
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    // Nothing covers the small window when the example opens; the cookie bar rises after a little scroll.
    await expect(page.locator('#preview .hw-cookie')).toHaveCount(0);
    await scrollALittle(page);
    await k(page, 'cookie-custom').click();
    expect([lang, 'cookie', await fits(page)]).toEqual([lang, 'cookie', 0]);
    await k(page, 'cookie-save').click();
    await expect(k(page, 'nav-0')).toBeHidden();
    await k(page, 'menu').click();
    await expect(page.locator('#preview .hw-drawer')).toBeVisible();
    await expect(k(page, 'drawer-0')).toBeFocused();
    expect([lang, 'drawer', await fits(page)]).toEqual([lang, 'drawer', 0]);
    await k(page, 'drawer-3').click();
    await expect(page.locator('#preview .hw-drawer')).toHaveCount(0);
    await expect(k(page, 'menu')).toBeFocused();
    await k(page, 'plan-0').click();
    await k(page, 'su-send').click();
    expect([lang, 'signup', await fits(page)]).toEqual([lang, 'signup', 0]);
    await page.keyboard.press('Escape');
    await k(page, 'watch').click();
    expect([lang, 'video', await fits(page)]).toEqual([lang, 'video', 0]);
    await page.keyboard.press('Escape');
    // Back at the top before starting again (a scroll left over would ask for the cookies at once).
    await page.locator('#stage-window').evaluate((w) => (w.scrollTop = 0));
    await page.evaluate(() => window.Hawiya.preview.reset('landing'));
  }
});

/* ---------- add-ons batch 5, part B: the first screen and the ready sections follow the identity ---------- */

// Sets one element's choice as the gallery does (the identity is rebuilt and the example drawn again).
const choose = (page, element, selection) =>
  page.evaluate(([e, s]) => window.Hawiya.state.change((c) => (c.selections[e] = s), [e]), [element, selection]);
const hero = (page) =>
  inScene(
    page,
    "const h = root.querySelector('.hw-hero'); return ['layout', 'align', 'media', 'cta', 'trust'].map((a) => h.getAttribute('data-' + a)).concat([h.querySelectorAll('.hw-hero-actions > *').length]);"
  );

test('the first screen takes every layout of the identity, keeps the page’s words and fits a phone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  expect(await hero(page)).toEqual(['split', 'start', 'shot', 'two', 'rating', 2]);
  await expect(page.locator('#preview .hw-hero .sc-mock')).toBeVisible();
  await expect(page.locator('#preview .hw-hero h1')).toHaveText(ar.title);
  for (const t of ['hero-centered', 'hero-overlay', 'hero-product', 'hero-form', 'hero-type', 'hero-video']) {
    await choose(page, 'hero', { template: t });
    const parts = await hero(page);
    expect(parts[0]).toBe(t.replace('hero-', ''));
    expect(parts[5]).toBe(parts[3] === 'one' ? 1 : 2);
  }
  // The overlay keeps its text readable over the picture: the veil the check found and the ratio it reached.
  await choose(page, 'hero', { template: 'hero-overlay' });
  const veil = await inScene(
    page,
    "const h = root.querySelector('.hw-hero'); return Number(h.getAttribute('data-contrast'));"
  );
  expect(veil).toBeGreaterThanOrEqual(4.5);
  // The video layout: a poster frame whose play key opens the page's own player.
  await choose(page, 'hero', { template: 'hero-video' });
  await k(page, 'hero-play').click();
  await expect(page.locator('#preview [role="dialog"]')).toHaveAccessibleName(ar.video.title);
  await page.keyboard.press('Escape');
  await expect(k(page, 'hero-play')).toBeFocused();
  // The form layout: its field checks the address.
  await choose(page, 'hero', { template: 'hero-form' });
  await k(page, 'hero-email').fill('sara@');
  await k(page, 'hero-send').click();
  await expect(k(page, 'hero-email')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'hero-email').fill('sara@example.com');
  await k(page, 'hero-send').click();
  await expect(page.locator('#preview .hw-hero-form .hw-form-msg')).toHaveAttribute('data-tone', 'success');
  // Each layout fits a phone, in both languages.
  await page.setViewportSize({ width: 375, height: 800 });
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    for (const t of ['hero-split', 'hero-overlay', 'hero-product', 'hero-form', 'hero-type', 'hero-video']) {
      await choose(page, 'hero', { template: t });
      expect([lang, t, await fits(page)]).toEqual([lang, t, 0]);
    }
  }
  expect(errors).toEqual([]);
});

test('the nav under the header scrolls to a section and marks the one being read', async ({ page }) => {
  await open(page);
  await k(page, 'secnav-pricing').click();
  await expect(k(page, 'secnav-pricing')).toHaveAttribute('aria-current', 'true');
  // It stays at the top of the window, under the header, while the page scrolls.
  const at = () =>
    inScene(
      page,
      "const w = root.host.closest('.stage-window'); const n = root.querySelector('.hw-secnav').getBoundingClientRect(); const h = root.querySelector('.hw-header').getBoundingClientRect(); return { scrolled: w.scrollTop, gap: Math.round(n.top - h.bottom) };"
    );
  await expect.poll(async () => (await at()).scrolled).toBeGreaterThan(300);
  await expect.poll(async () => Math.abs((await at()).gap)).toBeLessThanOrEqual(2);
  // Scrolling by hand moves the mark.
  await inScene(
    page,
    "const w = root.host.closest('.stage-window'); const s = root.querySelector('[data-section=\"faq\"]'); w.scrollTop += s.getBoundingClientRect().top - w.getBoundingClientRect().top - 60; return 0;"
  );
  await expect(k(page, 'secnav-faq')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'secnav-pricing')).not.toHaveAttribute('aria-current', 'true');
});

test('the sections take the identity’s variants: video reviews open the player, the prices as a table', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'sections', {
    template: 'sections-simple',
    overrides: { testimonials: 'video', pricing: 'table', faq: 'two-column', features: 'list', logos: 'marquee' }
  });
  const variants = await inScene(
    page,
    "return [...root.querySelectorAll('.hw-sec')].map((s) => s.dataset.block + ':' + s.dataset.variant);"
  );
  expect(variants).toEqual([
    'logos:marquee',
    'features:list',
    'stats:counters',
    'testimonials:video',
    'pricing:table',
    'faq:two-column',
    'cta:card'
  ]);
  // A review's play key opens the page's player.
  await k(page, 'quote-play-1').click();
  await expect(page.locator('#preview [role="dialog"]')).toHaveAccessibleName(ar.video.title);
  await page.keyboard.press('Escape');
  await expect(k(page, 'quote-play-1')).toBeFocused();
  // The prices side by side: a plan key still opens the sign-up with its plan.
  await expect(page.locator('#preview .hw-sec--pricing table')).toBeVisible();
  await k(page, 'plan-2').click();
  await expect(k(page, 'su-plan-2')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  // Every answer shown in two columns.
  await expect(page.locator('#preview .hw-faq-cols dd')).toHaveCount(ar.faq.length);
  // A phone: everything fits.
  await page.setViewportSize({ width: 375, height: 800 });
  expect(await fits(page)).toBe(0);
  expect(errors).toEqual([]);
});

test('the exit offer: only when the identity asks for it, once, as the pointer leaves through the top', async ({
  page
}) => {
  await open(page);
  const offer = page.locator('#preview .hw-exit [role="dialog"]');
  const leave = async () => {
    const box = await page.locator('#stage-window').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + 200);
    await page.mouse.move(box.x + box.width / 2, box.y - 30, { steps: 4 });
  };
  await leave();
  await expect(offer).toHaveCount(0);
  await choose(page, 'sections', { template: 'sections-bold' });
  await leave();
  await expect(offer).toBeVisible();
  await expect(k(page, 'exit-accept')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(offer).toHaveCount(0);
  // Never again on this visit.
  await leave();
  await page.waitForTimeout(300);
  await expect(offer).toHaveCount(0);
});

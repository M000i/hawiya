// The mobile app's landing page works like a real one (owner's request, 2026-11-30: five examples per project type,
// landing pages «with animation and the things they usually have»; picker/scenes/promo.js): the header turns solid
// once the window scrolls and its links scroll to their sections and mark the one being read; the headline's last
// words rotate; numbers count up and sections rise as they come into view; the press strip moves and pauses; the
// feature tabs change the phone's screen; the screens carousel moves by keys, dots and arrows; the price switch, the
// questions, the «send me the link» field, the download dialog and the footer's language menu work; a drawer holds
// the links on a phone, and every state opened there fits, in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/promo.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.promo.text;
const ar = T.ar;
const en = T.en;
// Phone numbers as the scene writes them (ctx.tel, core/locale.js).
const LOCALE = require('../../picker/js/core/locale.js');
const tel = (sample, numerals = 'latn', kind = 'intl') => LOCALE.phone(sample, 'ar', numerals, kind);
const toLocale = (page, template) =>
  page.evaluate((t) => {
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: t };
    });
  }, template);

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
// Opened like a user: the project type first (its examples' keys show), then the example's key.
async function open(page, { width = 1440, height = 900, motion = 'reduce' } = {}) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: motion });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('landing');
  await page.locator('[data-preview-scene="promo"]').click();
  await expect(page.locator('#preview .pm')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page) => page.locator('#preview .scene');
const inScene = (page, fn) =>
  page.locator('#preview').evaluate((host, f) => new Function('root', f)(host.shadowRoot), fn);
// Scrolls the example's window (never the page) so that this element of the example is near its top.
const scrollTo = (page, selector, gap = 60) =>
  inScene(
    page,
    `const w = root.host.closest('.stage-window'); const n = root.querySelector('${selector}');` +
      ` w.scrollTop += n.getBoundingClientRect().top - w.getBoundingClientRect().top - ${gap}; return w.scrollTop;`
  );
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

test('the header knows the window scrolled; its links scroll to their sections and mark the one read', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The identity's header (ctx.header): it is marked once the window scrolls (a transparent header turns solid).
  const header = page.locator('#preview .hw-header');
  await expect(header).not.toHaveAttribute('data-scrolled');
  await k(page, 'nav-2').click();
  await expect(k(page, 'nav-2')).toHaveAttribute('aria-current', 'true');
  await expect(header).toHaveAttribute('data-scrolled', '');
  const where = await inScene(
    page,
    "const w = root.host.closest('.stage-window'); const s = root.querySelector('[data-section=\"pricing\"]').getBoundingClientRect(); return { scrolled: w.scrollTop, offset: Math.round(s.top - w.getBoundingClientRect().top) };"
  );
  expect(where.scrolled).toBeGreaterThan(1000);
  expect(where.offset).toBeGreaterThanOrEqual(0);
  expect(where.offset).toBeLessThan(160);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Scrolling by hand marks the section being read.
  await scrollTo(page, '[data-section="faq"]');
  await expect(k(page, 'nav-3')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'nav-2')).not.toHaveAttribute('aria-current', 'true');
  await scrollTo(page, '[data-section="features"]');
  await expect(k(page, 'nav-0')).toHaveAttribute('aria-current', 'true');
  // The name goes back to the top, where nothing is marked and the header is clear again.
  await k(page, 'brand').click();
  await expect(header).not.toHaveAttribute('data-scrolled');
  await expect(page.locator('#preview .hw-header [aria-current="true"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the headline holds the first words for visitors who ask for less motion, and rotates them for the others', async ({
  page
}) => {
  await open(page);
  const word = page.locator('#preview .pm-word');
  await expect(word).toHaveText(ar.words[0]);
  await expect(page.locator('#preview .pm-hero h1')).toContainText(ar.title);
  await expect(page.locator('#preview .pm-hero h1 .pm-hide')).toHaveText(' ' + ar.words[0]);
  // The press strip stands still too, and has no pause key.
  await expect(k(page, 'press-pause')).toHaveCount(0);

  await open(page, { motion: 'no-preference' });
  await expect(word).toHaveText(ar.words[0]);
  // The words are taken back letter by letter, and the next ones typed.
  await expect.poll(async () => (await word.textContent()) !== ar.words[0], { timeout: 6000 }).toBe(true);
  await expect.poll(async () => word.textContent(), { timeout: 8000 }).toBe(ar.words[1]);
});

test('with motion: numbers count up and sections rise when they come into view; the press strip moves and pauses', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { motion: 'no-preference' });
  const id = await page.evaluate(() => window.Hawiya.state.identity().extensions.numerals);
  const percent = new Intl.NumberFormat('ar-u-nu-' + id, { style: 'percent' }).format(0.32);
  const last = page.locator('#preview .pm-stats strong').nth(3);
  await expect(last).not.toHaveText(percent);
  // The prices are the identity's ready section: they come into view as its reveal says (fade, by default).
  const pricing = page.locator('#preview .hw-sec[data-section="pricing"]');
  await expect(pricing).toHaveAttribute('data-reveal', 'fade');
  await expect(pricing).not.toHaveAttribute('data-in', '');
  await scrollTo(page, '.pm-stats');
  await expect(last).toHaveText(percent, { timeout: 4000 });
  await scrollTo(page, '.hw-sec[data-section="pricing"]');
  await expect(pricing).toHaveAttribute('data-in', '');
  // Shown once: a new drawing (the price switch) keeps it shown and the numbers counted.
  await k(page, 'period-0').click();
  await expect(pricing).toHaveCSS('opacity', '1');
  await expect(last).toHaveText(percent);

  const playing = () =>
    inScene(
      page,
      "const a = root.querySelector('.pm-strip').getAnimations(); return a.length ? a[0].playState : 'none';"
    );
  expect(await playing()).toBe('running');
  await k(page, 'press-pause').click();
  await expect(k(page, 'press-pause')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'press-pause')).toHaveAccessibleName(ar.press.play);
  expect(await playing()).toBe('paused');
  await k(page, 'press-pause').click();
  expect(await playing()).toBe('running');
  expect(errors).toEqual([]);
});

test('the feature tabs change the phone’s screen, by click and by arrow keys', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const panel = page.locator('#preview .pm-panel');
  const shownScreen = () => panel.locator('.pa-stack > .ios-screen').last().getAttribute('data-screen');
  await expect(k(page, 'feat-0')).toHaveAttribute('aria-selected', 'true');
  expect(await shownScreen()).toBe('1');
  await k(page, 'feat-2').click();
  await expect(k(page, 'feat-2')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'feat-0')).toHaveAttribute('aria-selected', 'false');
  await expect(panel).toHaveAttribute('aria-labelledby', 'pm-tab-2');
  expect(await shownScreen()).toBe('3');
  // The lock screen's day is in the identity's calendar (ctx.date): Gregorian, then Hijri with the classic locale.
  const lockDay = (numerals, calendar) =>
    page.evaluate(
      ([nu, ca]) =>
        window.Hawiya.locale.date(new Date(2025, 10, 30), 'ar', nu, ca, {
          weekday: 'long',
          day: 'numeric',
          month: 'long'
        }),
      [numerals, calendar]
    );
  const day = panel.locator('.pa-clock > span').last();
  await expect(day).toHaveText(await lockDay('latn', 'gregory'));
  expect(await lockDay('latn', 'gregory')).toBe('الأحد، 30 نوفمبر');
  await toLocale(page, 'locale-sa-classic');
  await expect(day).toHaveText(await lockDay('arab', 'islamic-umalqura'));
  await toLocale(page, 'locale-sa-modern');
  await expect(panel.locator('.dv-phone')).toHaveAttribute('role', 'img');
  await expect(panel.locator('.dv-phone')).toHaveAccessibleName('شاشة ' + ar.features.tabs[2][0] + ' في التطبيق');
  // Only the chosen tab is in the Tab order; arrows move the choice and the focus.
  await expect(k(page, 'feat-2')).toHaveAttribute('tabindex', '0');
  await expect(k(page, 'feat-1')).toHaveAttribute('tabindex', '-1');
  await k(page, 'feat-2').focus();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'feat-3')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'feat-3')).toBeFocused();
  expect(await shownScreen()).toBe('4');
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'feat-0')).toBeFocused();
  await page.keyboard.press('End');
  await expect(k(page, 'feat-3')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('the screens carousel moves by its keys, its dots and the arrow keys, and wraps around', async ({ page }) => {
  await open(page);
  const caption = page.locator('#preview .pm-caption strong');
  const main = () => page.locator('#preview .pm-slide--main .ios-screen').getAttribute('data-screen');
  await expect(caption).toHaveText(ar.shots.items[0][0]);
  await k(page, 'shot-next').click();
  await expect(caption).toHaveText(ar.shots.items[1][0]);
  expect(await main()).toBe('1');
  await k(page, 'shot-4').click();
  await expect(caption).toHaveText(ar.shots.items[4][0]);
  await expect(k(page, 'shot-4')).toHaveAttribute('aria-current', 'true');
  await k(page, 'shot-next').click(); // wraps
  await expect(caption).toHaveText(ar.shots.items[0][0]);
  await k(page, 'shot-prev').click();
  await expect(caption).toHaveText(ar.shots.items[4][0]);
  // Right to left: the left arrow goes on, the right one back; the focus stays on the carousel.
  await k(page, 'reel').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(caption).toHaveText(ar.shots.items[0][0]);
  await page.keyboard.press('ArrowRight');
  await expect(caption).toHaveText(ar.shots.items[4][0]);
  await expect(k(page, 'reel')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(caption).toHaveText(ar.shots.items[0][0]);
  // A click on the phone beside the middle one brings it to the middle.
  await page.locator('#preview .pm-slide--side').last().click();
  await expect(caption).toHaveText(ar.shots.items[1][0]);
});

test('the price switch changes the prices; questions open and close', async ({ page }) => {
  await open(page);
  const plus = page.locator('#preview .hw-plan[data-plan="1"]');
  await expect(plus.locator('.hw-price strong')).toHaveText('15');
  // The prices in the identity's currency: the riyal sign beside the amount.
  await expect(plus).toContainText('المجموع السنوي 180');
  await expect(plus.locator('.hw-price strong svg.hw-riyal')).toHaveAttribute('aria-label', 'ريال سعودي');
  await expect(plus.locator('.hw-billed svg.hw-riyal')).toHaveCount(1);
  await k(page, 'period-0').click();
  await expect(k(page, 'period-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(plus.locator('.hw-price strong')).toHaveText('20');
  await expect(plus).toContainText(ar.pricing.monthly);
  await expect(plus.locator('.hw-price-old')).toHaveCount(0);
  await expect(page.locator('#preview .hw-plan[data-plan="0"]')).toContainText(ar.pricing.free);

  await expect(k(page, 'faq-0')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'faq-1').click();
  await expect(k(page, 'faq-1')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#preview #hw-faq-1')).toHaveText(ar.faq.items[1][1]);
  await k(page, 'faq-0').click();
  await expect(k(page, 'faq-0')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#preview #hw-faq-0')).toBeHidden();
});

test('«send me the link» says what is wrong, sends to a mobile number (Arabic digits too) or an email', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const msg = page.locator('#preview #pm-link-msg');
  await k(page, 'link-send').click();
  await expect(msg).toHaveText(ar.final.empty);
  await expect(k(page, 'link')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'link').fill('0512');
  await k(page, 'link').press('Enter');
  await expect(msg).toHaveText(ar.final.invalid.replace('{tel}', tel('0512345678')));
  await k(page, 'link').fill('٠٥٥ ١٢٣ ٤٥٦٧');
  await k(page, 'link-send').click();
  await expect(page.locator('#preview .pm-sending')).toHaveText(ar.final.sending);
  await expect(k(page, 'link')).toBeDisabled();
  await expect(msg).toHaveText(`أرسلنا الرابط في رسالة نصية إلى ${tel('0551234567')}.`);
  await expect(msg.locator('bdi')).toHaveText('+966 55 123 4567');
  // The number follows the identity's locale: the classic one writes it locally, in Eastern Arabic digits.
  await toLocale(page, 'locale-sa-classic');
  await expect(msg.locator('bdi')).toHaveText('٠٥٥ ١٢٣ ٤٥٦٧');
  await toLocale(page, 'locale-sa-modern');
  await k(page, 'link-again').click();
  await expect(k(page, 'link')).toBeFocused();
  await expect(k(page, 'link')).toHaveValue('');
  await k(page, 'link').fill('sara@example.com');
  await k(page, 'link').press('Enter');
  await expect(msg).toHaveText('أرسلنا الرابط إلى بريدك sara@example.com.');
  expect(errors).toEqual([]);
});

test('«Get the app» opens the download dialog: the code and the stores; Esc closes it and gives the focus back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('#preview .pm-qr .pm-code')).toBeVisible();
  await k(page, 'get').click();
  const dialog = page.locator('#preview [role="dialog"]');
  const name = await page.evaluate(() => window.Hawiya.state.identity().name);
  await expect(dialog).toHaveAccessibleName('حمّل ' + name);
  await expect(dialog.locator('.pm-code')).toBeVisible();
  await expect(dialog.locator('p:visible')).toHaveText(ar.dialog.lead[0]);
  await expect(k(page, 'dlg-store-0')).toBeFocused();
  // Tab stays inside the dialog.
  await page.keyboard.press('Shift+Tab');
  await expect(k(page, 'close-get')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(k(page, 'dlg-store-1')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'get')).toBeFocused();
  // A plan key opens it too; a store key says it opens the store.
  await k(page, 'plan-1').click();
  await expect(dialog).toBeVisible();
  await k(page, 'close-get').click();
  await expect(k(page, 'plan-1')).toBeFocused();
  await k(page, 'store-1').click();
  await expect(page.locator('#preview .pm-toast')).toHaveText(ar.toasts[0]);
  expect(errors).toEqual([]);
});

test('the footer’s language menu switches the example to English, which keeps what was done and has no Arabic', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'period-0').click();
  await k(page, 'feat-1').click();
  await k(page, 'shot-next').click();
  await k(page, 'lang').click();
  await expect(k(page, 'lang')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'lang-ar')).toHaveAttribute('aria-pressed', 'true');
  // Esc closes the menu, and the focus stays on its key.
  await k(page, 'lang-ar').focus();
  await page.keyboard.press('Escape');
  await expect(k(page, 'lang-en')).toHaveCount(0);
  await expect(k(page, 'lang')).toBeFocused();
  await k(page, 'lang').click();
  await k(page, 'lang-en').click();
  await expect(scene(page)).toHaveAttribute('dir', 'ltr');
  await expect(k(page, 'lang')).toBeFocused();
  await expect(k(page, 'lang')).toHaveAttribute('aria-expanded', 'false');
  // The tool's own language keys follow.
  await expect(page.locator('[data-preview-lang="en"]')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'period-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'feat-1')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#preview .pm-caption strong')).toHaveText(en.shots.items[1][0]);
  await expect(page.locator('#preview .pm-word')).toHaveText(en.words[0]);
  const name = await page.evaluate(() => window.Hawiya.state.identity().name);
  const text = (await inScene(page, "return root.querySelector('.scene').innerText;")).split(name).join('');
  expect(text).not.toMatch(/[؀-ۿ]/);
  // In English the right arrow goes on.
  await k(page, 'reel').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#preview .pm-caption strong')).toHaveText(en.shots.items[2][0]);
  expect(errors).toEqual([]);
});

test('a phone: the links fold into a drawer; the drawer, the dialog and every state opened fit, in both languages', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { width: 375, height: 800 });
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    expect([lang, 'first', await fits(page)]).toEqual([lang, 'first', 0]);
    // The phones keep their frame on a phone's narrow window.
    await expect(page.locator('#preview .pm-art .dv-island')).toBeVisible();
    await expect(page.locator('#preview .pm-qr')).toBeHidden();
    await expect(k(page, 'nav-0')).toBeHidden();
    await expect(k(page, 'get')).toBeHidden();
    await k(page, 'menu').click();
    await expect(page.locator('#preview .hw-drawer')).toBeVisible();
    await expect(k(page, 'drawer-0')).toBeFocused();
    expect([lang, 'drawer', await fits(page)]).toEqual([lang, 'drawer', 0]);
    await page.keyboard.press('Escape');
    await expect(page.locator('#preview .hw-drawer')).toHaveCount(0);
    await expect(k(page, 'menu')).toBeFocused();
    await k(page, 'menu').click();
    await k(page, 'drawer-2').click();
    await expect(page.locator('#preview .hw-drawer')).toHaveCount(0);
    await expect(k(page, 'menu')).toBeFocused();
    await expect(k(page, 'menu')).toHaveAttribute('aria-expanded', 'false');
    await k(page, 'menu').click();
    await k(page, 'drawer-get').click();
    await expect(page.locator('#preview [role="dialog"] .pm-stores')).toBeVisible();
    await expect(page.locator('#preview [role="dialog"] .pm-code')).toBeHidden();
    // No code to scan on a phone, and the words say so.
    await expect(page.locator('#preview [role="dialog"] p:visible')).toHaveText(T[lang].dialog.lead[1]);
    expect([lang, 'dialog', await fits(page)]).toEqual([lang, 'dialog', 0]);
    await page.keyboard.press('Escape');
    // The states the visitor opens.
    await k(page, 'feat-3').click();
    await k(page, 'shot-3').click();
    for (const i of [1, 2, 3, 4]) await k(page, `faq-${i}`).click();
    await k(page, 'link').fill('name@example.com');
    await k(page, 'link-send').click();
    await expect(page.locator('#preview #pm-link-msg')).toHaveAttribute('role', 'status');
    await k(page, 'store-0').click();
    await k(page, 'lang').click();
    await expect(k(page, 'lang-en')).toBeVisible();
    expect([lang, 'opened', await fits(page)]).toEqual([lang, 'opened', 0]);
    await k(page, 'lang').click();
    await page.evaluate(() => window.Hawiya.preview.reset('promo'));
  }
  expect(errors).toEqual([]);
});

// Sets one element's choice as the gallery does (the identity is rebuilt and the example drawn again).
const choose = (page, element, selection) =>
  page.evaluate(([e, s]) => window.Hawiya.state.change((c) => (c.selections[e] = s), [e]), [element, selection]);

test('the first screen follows the identity’s layout with the page’s own headline, stores and phone; it fits a phone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const t of [
    'hero-split',
    'hero-centered',
    'hero-overlay',
    'hero-product',
    'hero-type',
    'hero-video',
    'hero-form'
  ]) {
    await choose(page, 'hero', { template: t });
    await expect(page.locator('#preview .pm-hero')).toHaveAttribute('data-layout', t.replace('hero-', ''));
    await expect(page.locator('#preview .pm-hero h1')).toContainText(ar.title);
    await expect(k(page, 'store-0')).toBeVisible();
  }
  // The prices and questions take the identity's variants, with the page's own billing line.
  await choose(page, 'sections', { template: 'sections-elegant' });
  await expect(page.locator('#preview .hw-sec[data-section="pricing"]')).toHaveAttribute('data-variant', 'cards');
  await expect(page.locator('#preview .hw-plan[data-plan="0"]')).toContainText(ar.pricing.free);
  await expect(page.locator('#preview .hw-faq-cols dt')).toHaveCount(ar.faq.items.length);
  await page.setViewportSize({ width: 375, height: 800 });
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    for (const t of ['hero-split', 'hero-overlay', 'hero-video', 'hero-form']) {
      await choose(page, 'hero', { template: t });
      expect([lang, t, await fits(page)]).toEqual([lang, t, 0]);
    }
  }
  expect(errors).toEqual([]);
});

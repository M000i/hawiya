// The online-course landing page works like a real one (owner's request, 2026-11-30: five examples per project type,
// landing pages «with animation and the things they usually have»; picker/scenes/course.js): the launch offer's
// countdown ticks in place and stops at zero, the header's links scroll the window and mark the section in view, the
// trailer and the free previews play in a player, the curriculum opens and closes (one module, or all), its totals
// add up, the reviews filter by stars and load more, the team's seat stepper recalculates the price, the enrollment
// checks each step and welcomes, the «Enroll» bar slides in once the hero has gone, the projects open in a viewer, and
// a drawer holds the links on a phone. What the user did stays through a new identity and the English preview; the
// opened states fit a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/course.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.course.text;
const ar = T.ar;
const en = T.en;
// The launch offer ends this long after the example is first opened (course.js, SPAN).
const SPAN = ((2 * 24 + 14) * 3600 + 32 * 60 + 10) * 1000;
// Amounts are written by the identity's locale (core/locale.js); the starting identity's is modern Saudi: Western
// digits and the riyal sign (as text, «ر.س»).
const locale = require('../../picker/js/core/locale.js');
const moneyText = (n) => locale.money(n, 'ar', 'latn', 'symbol').text;
const fill = (text, values) => text.replace(/\{([a-z]+)\}/g, (all, k) => (k in values ? values[k] : all));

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
  // The example's key shows once its project type is chosen, as a user would.
  await page.locator('#project-type').selectOption('landing');
  await page.locator('[data-preview-scene="course"]').click();
  await expect(page.locator('#preview .cr')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const dialog = (page) => page.locator('#preview [role="dialog"]');
const scrollTo = (page, y) => page.locator('#stage-window').evaluate((w, top) => (w.scrollTop = top), y);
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
// Minutes in a duration written by the page («1 h 50 min», «8 min», «2 h»).
const minutes = (text) => {
  const h = /(\d+) h/.exec(text);
  const m = /(\d+) min/.exec(text);
  return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
};

test('the countdown ticks in place every second; the header links scroll to their sections and mark the one in view', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const timer = scene(page, '.cr-promo [role="timer"]');
  await expect(timer).toHaveAccessibleName(ar.bar.timer);
  await expect(timer).toContainText(ar.bar.units[0]);
  const first = await timer.innerText();
  // The seconds change, and the page is not drawn again for it (the same nodes stay).
  await inScene(page, "root.querySelector('.cr-hero').dataset.mark = 'same'; return true;");
  await expect.poll(() => timer.innerText(), { timeout: 4000 }).not.toBe(first);
  expect(await inScene(page, "return root.querySelector('.cr-hero').dataset.mark || '';")).toBe('same');

  await k(page, 'nav-1').click();
  await expect(k(page, 'nav-1')).toHaveAttribute('aria-current', 'true');
  const where = await inScene(
    page,
    "const w = root.host.closest('.stage-window'); const s = root.querySelector('[data-section=\"curriculum\"]').getBoundingClientRect(); return { scrolled: w.scrollTop, offset: Math.round(s.top - w.getBoundingClientRect().top) };"
  );
  expect(where.scrolled).toBeGreaterThan(300);
  expect(where.offset).toBeGreaterThanOrEqual(0);
  expect(where.offset).toBeLessThan(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await k(page, 'nav-4').click();
  await expect(k(page, 'nav-4')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'nav-1')).not.toHaveAttribute('aria-current', 'true');
  // Back at the top, no section is marked.
  await scrollTo(page, 0);
  await expect(page.locator('#preview .hw-nav [aria-current="true"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('at zero the countdown stops, the offer ends, and the price goes back to full', async ({ page }) => {
  await page.clock.install();
  await open(page);
  const one = scene(page, '.cr-plan[data-plan="one"] .cr-price strong .hw-money-n');
  await expect(one).toHaveText('479');
  // The price is in the identity's currency: the riyal sign stands with it.
  await expect(scene(page, '.cr-plan[data-plan="one"] .cr-price strong svg.hw-riyal')).toHaveCount(1);
  await expect(scene(page, '[role="timer"]')).toHaveCount(3);
  await page.clock.fastForward(SPAN + 5000);
  await expect(scene(page, '.cr-promo')).toHaveText(ar.bar.ended);
  await expect(scene(page, '[role="timer"]')).toHaveCount(0);
  await expect(one).toHaveText('799');
  await expect(scene(page, '.cr-hcard .cr-old')).toHaveCount(0);
});

test('«Watch the trailer» plays in a player: play, pause, mute, speed, chapters; a free preview opens its lesson', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'trailer').click();
  await expect(dialog(page)).toHaveAccessibleName(ar.video.trailer);
  await expect(k(page, 'v-big')).toBeFocused();
  const time = scene(page, '.cr-time');
  await expect(time).toHaveText('0:00 / 2:15');
  await k(page, 'v-play').click();
  await expect(k(page, 'v-play')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => time.innerText(), { timeout: 4000 }).not.toBe('0:00 / 2:15');
  await k(page, 'v-play').click();
  await expect(k(page, 'v-play')).toHaveAttribute('aria-pressed', 'false');
  const stopped = await time.innerText();
  await page.waitForTimeout(800);
  expect(await time.innerText()).toBe(stopped);
  await k(page, 'v-mute').click();
  await expect(k(page, 'v-mute')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'v-rate').click();
  await expect(k(page, 'v-rate')).toHaveText('1.25×');
  await k(page, 'v-ch-1').click();
  await expect(time).toHaveText('0:40 / 2:15');
  await expect(k(page, 'v-ch-1')).toHaveAttribute('aria-current', 'true');
  await expect(scene(page, '.cr-screen-cap strong')).toHaveText(ar.video.chapters[1]);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(k(page, 'trailer')).toBeFocused();

  // A free preview in the curriculum: its own title and length, and an offer to enroll.
  await k(page, 'les-0-1').click();
  await expect(dialog(page)).toHaveAccessibleName(ar.curriculum.modules[0][1][1]);
  await expect(time).toHaveText('0:00 / 10:00');
  await expect(dialog(page)).toContainText(ar.video.upsell);
  await k(page, 'v-next').click();
  await expect(dialog(page)).toHaveAccessibleName(ar.curriculum.modules[1][1][1]);
  await page.keyboard.press('Escape');
  await expect(k(page, 'les-0-1')).toBeFocused();
  expect(errors).toEqual([]);
});

test('the curriculum opens one module or all of them, and its totals add up from the lessons', async ({ page }) => {
  await open(page);
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'mod-0')).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '#cr-mod-1')).toBeHidden();
  await k(page, 'mod-1').click();
  await expect(k(page, 'mod-1')).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '#cr-mod-1 .cr-lesson')).toHaveCount(4);
  await expect(scene(page, '#cr-mod-1')).toContainText(en.curriculum.modules[1][1][3]);
  await k(page, 'mod-1').click();
  await expect(scene(page, '#cr-mod-1')).toBeHidden();

  await expect(k(page, 'expand')).toHaveText(en.curriculum.expand);
  await k(page, 'expand').click();
  await expect(k(page, 'expand')).toHaveText(en.curriculum.collapse);
  for (let m = 0; m < 6; m++) await expect(k(page, `mod-${m}`)).toHaveAttribute('aria-expanded', 'true');
  const lessons = scene(page, '.cr-lesson');
  await expect(lessons).toHaveCount(25);
  await expect(scene(page, '.cr-total')).toHaveText('6 modules · 25 lessons · 8 h 26 min');
  const total = (await scene(page, '.cr-ldur').allInnerTexts()).reduce((a, t) => a + minutes(t), 0);
  expect(total).toBe(8 * 60 + 26);
  // Each module's own line adds up too.
  for (let m = 0; m < 6; m++) {
    const own = (await scene(page, `#cr-mod-${m} .cr-ldur`).allInnerTexts()).reduce((a, t) => a + minutes(t), 0);
    await expect(k(page, `mod-${m}`)).toContainText(
      fill(en.curriculum.meta, {
        n: String(await scene(page, `#cr-mod-${m} .cr-lesson`).count()),
        time: own % 60 ? (own >= 60 ? `${Math.floor(own / 60)} h ${own % 60} min` : `${own} min`) : `${own / 60} h`
      })
    );
  }
  await expect(scene(page, '.cr-preview')).toHaveCount(4);
  await k(page, 'expand').click();
  for (let m = 0; m < 6; m++) await expect(k(page, `mod-${m}`)).toHaveAttribute('aria-expanded', 'false');
});

test('the reviews filter by stars from the five bars, load more with a short wait, and take a «helpful»', async ({
  page
}) => {
  await open(page);
  const cards = scene(page, '.cr-review');
  await expect(cards).toHaveCount(3);
  await k(page, 'rb-5').click();
  await expect(k(page, 'rb-5')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'rf-all')).toHaveAttribute('aria-pressed', 'false');
  await expect(cards).toHaveCount(3);
  for (const s of await cards.evaluateAll((list) => list.map((n) => n.getAttribute('data-stars')))) expect(s).toBe('5');
  await k(page, 'more').click();
  await expect(scene(page, '.cr-skel')).toHaveCount(1);
  await expect(cards).toHaveCount(4);
  await expect(k(page, 'more')).toHaveCount(0);
  await expect(k(page, 'reviews-list')).toBeFocused();
  await k(page, 'rb-1').click();
  await expect(cards).toHaveCount(0);
  await expect(scene(page, '.cr-empty')).toHaveText(ar.reviews.empty);
  await k(page, 'rf-all').click();
  await expect(cards).toHaveCount(3);
  await k(page, 'more').click();
  await expect(cards).toHaveCount(6);
  await k(page, 'more').click();
  await expect(cards).toHaveCount(8);
  await expect(k(page, 'more')).toHaveCount(0);
  await k(page, 'help-0').click();
  await expect(k(page, 'help-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'help-0')).toHaveText(fill(ar.reviews.helpful, { n: '49' }));
});

test('the team price: the seat stepper and the field recalculate the total, within the limits', async ({ page }) => {
  await open(page);
  const total = scene(page, '.cr-team-total .hw-money-n');
  await expect(total).toHaveText('1,995');
  for (let i = 0; i < 5; i++) await k(page, 'seat-more').click();
  await expect(k(page, 'seat-input')).toHaveValue('10');
  await expect(total).toHaveText('3,490');
  await expect(scene(page, '.cr-sum [data-bulk="true"]')).toHaveText(fill(ar.pricing.team.bulkOn, { n: '10' }));
  await k(page, 'seat-less').click();
  await expect(total).toHaveText('3,591');
  // Typing a number recalculates at once; Enter keeps it inside the limits.
  await k(page, 'seat-input').fill('3');
  await expect(total).toHaveText('1,197');
  await k(page, 'seat-input').fill('1');
  await k(page, 'seat-input').press('Enter');
  await expect(k(page, 'seat-input')).toHaveValue('2');
  await expect(total).toHaveText('798');
  await expect(k(page, 'seat-less')).toBeDisabled();
  await k(page, 'seat-input').fill('80');
  await k(page, 'seat-input').press('Enter');
  await expect(k(page, 'seat-input')).toHaveValue('50');
  await expect(total).toHaveText('17,450');
  await expect(k(page, 'seat-more')).toBeDisabled();
});

test('enrolling checks the details, then the card, pays, welcomes, and starts the first lesson', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const E = ar.enrollDialog;
  await k(page, 'hero-enroll').click();
  await expect(dialog(page)).toHaveAccessibleName(E.title);
  await expect(k(page, 'en-name')).toBeFocused();
  await expect(scene(page, '.cr-steps [aria-current="step"]')).toContainText(E.steps[0]);
  // Empty: the name, the email and the terms are asked for; the focus goes to the first.
  await k(page, 'en-next').click();
  await expect(dialog(page).locator('.cr-msg')).toHaveCount(3);
  await expect(k(page, 'en-name')).toBeFocused();
  await expect(k(page, 'en-email')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'en-name').fill('سارة');
  await k(page, 'en-email').fill('sara@');
  await k(page, 'en-terms').check();
  await k(page, 'en-next').click();
  await expect(dialog(page).locator('.cr-msg')).toHaveText([E.errors[1]]);
  await expect(k(page, 'en-email')).toBeFocused();
  await k(page, 'en-email').fill('sara@example.com');
  await k(page, 'en-email').press('Enter');
  // Payment: the card (a sample form) is checked for its shape.
  await expect(scene(page, '.cr-steps [aria-current="step"]')).toContainText(E.steps[1]);
  await expect(k(page, 'en-m-0')).toBeFocused();
  await expect(dialog(page).locator('.cr-order .hw-money-n')).toHaveText('479');
  await k(page, 'en-pay').click();
  await expect(dialog(page).locator('.cr-msg')).toHaveCount(3);
  await expect(k(page, 'en-card')).toBeFocused();
  await k(page, 'en-card').fill('1234567890123456');
  await expect(k(page, 'en-card')).toHaveValue('1234 5678 9012 3456');
  await k(page, 'en-exp').fill('0120');
  await expect(k(page, 'en-exp')).toHaveValue('01/20');
  await k(page, 'en-cvc').fill('12a3');
  await expect(k(page, 'en-cvc')).toHaveValue('123');
  await k(page, 'en-pay').click();
  await expect(dialog(page).locator('.cr-msg')).toHaveText([E.errors[5]]);
  await expect(k(page, 'en-exp')).toBeFocused();
  await k(page, 'en-exp').fill('1230');
  await k(page, 'en-pay').click();
  await expect(dialog(page)).toContainText(E.paying[0]);
  await expect(scene(page, '.cr-done h3')).toHaveText('أهلًا بك في الدورة يا سارة!');
  await expect(dialog(page)).toContainText('sara@example.com');
  await expect(k(page, 'en-start')).toBeFocused();
  // «Start the first lesson» plays it; the page now knows the visitor is enrolled.
  await k(page, 'en-start').click();
  await expect(dialog(page)).toHaveAccessibleName(ar.curriculum.modules[0][1][0]);
  await expect(k(page, 'v-play')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(k(page, 'hero-enroll')).toBeFocused();
  await expect(k(page, 'hero-enroll')).toHaveText(ar.resume);
  await expect(scene(page, '.cr-cert-name')).toHaveText('سارة');
  await expect(k(page, 'les-2-0')).toHaveCount(1); // every video lesson opens now
  expect(errors).toEqual([]);
});

test('the team plan asks for the company; the wallet and the bank transfer change the payment step', async ({
  page
}) => {
  await open(page);
  const E = ar.enrollDialog;
  await k(page, 'plan-team').click();
  await k(page, 'en-name').fill('فهد');
  await k(page, 'en-email').fill('fahad@example.com');
  await k(page, 'en-terms').check();
  await k(page, 'en-next').click();
  await expect(dialog(page).locator('.cr-msg')).toHaveText([E.errors[2]]);
  await expect(k(page, 'en-company')).toBeFocused();
  await k(page, 'en-company').fill('مسار');
  await k(page, 'en-next').click();
  await expect(dialog(page)).toContainText(fill(E.planTeam, { n: '5' }));
  await k(page, 'en-m-1').check();
  await expect(dialog(page)).toContainText(E.wallet);
  await expect(k(page, 'en-pay')).toHaveText(fill(E.pay, { amount: moneyText(1995) }));
  await k(page, 'en-m-2').check();
  await expect(dialog(page)).toContainText(E.bank[2][1]);
  await expect(k(page, 'en-pay')).toHaveText(E.confirm);
  await k(page, 'en-back').click();
  await expect(k(page, 'en-company')).toHaveValue('مسار');
  await k(page, 'en-next').click();
  await k(page, 'en-pay').click();
  await expect(scene(page, '.cr-done')).toContainText('fahad@example.com');
  await expect(scene(page, '.cr-done')).toContainText(fill(E.planTeam, { n: '5' }));
});

test('the «Enroll» bar slides in once the hero has gone, and opens the enrollment; the wishlist answers', async ({
  page
}) => {
  await open(page);
  const bar = scene(page, '.cr-sticky');
  await expect(bar).toHaveAttribute('data-show', 'false');
  await expect(bar).toBeHidden();
  await scrollTo(page, 1600);
  await expect(bar).toHaveAttribute('data-show', 'true');
  await expect(bar).toBeVisible();
  await k(page, 'sticky-go').click();
  await expect(dialog(page)).toHaveAccessibleName(ar.enrollDialog.title);
  await expect(bar).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(k(page, 'sticky-go')).toBeFocused();
  await scrollTo(page, 0);
  await expect(bar).toHaveAttribute('data-show', 'false');
  await k(page, 'wish').click();
  await expect(k(page, 'wish')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.cr-toast')).toHaveText(ar.card.wished[0]);
});

test('the students’ projects filter by kind and open in a viewer that pages through them', async ({ page }) => {
  await open(page);
  const W = ar.works;
  await expect(scene(page, '.cr-tile')).toHaveCount(6);
  await k(page, 'pf-2').click();
  await expect(k(page, 'pf-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.cr-tile')).toHaveCount(2);
  await k(page, 'proj-1').click();
  await expect(dialog(page)).toHaveAccessibleName(W.items[1][0]);
  await expect(k(page, 'pj-next')).toBeFocused();
  await k(page, 'pj-next').click();
  await expect(dialog(page)).toHaveAccessibleName(W.items[4][0]);
  await expect(dialog(page)).toContainText(fill(W.of, { n: '2', total: '2' }));
  await k(page, 'pj-next').click();
  await expect(dialog(page)).toHaveAccessibleName(W.items[1][0]);
  await page.keyboard.press('Escape');
  await expect(k(page, 'proj-1')).toBeFocused();
  // The certificate takes the visitor's name as it is typed.
  await k(page, 'cert-name').fill('Sara');
  await expect(scene(page, '.cr-cert-name')).toHaveText('Sara');
});

test('what the user did stays through a new identity and the English preview, which has no Arabic left', async ({
  page
}) => {
  await open(page);
  await k(page, 'mod-2').click();
  await k(page, 'rb-4').click();
  await k(page, 'faq-3').click();
  await k(page, 'seat-more').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'mod-2')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'rb-4')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'faq-3')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'seat-input')).toHaveValue('6');
  await expect(scene(page, '.cr-team-total .hw-money-n')).toHaveText('2,394');
  // The countdown goes on in English too.
  const timer = scene(page, '.cr-promo [role="timer"]');
  await expect(timer).toContainText(en.bar.units[0]);
  const now = await timer.innerText();
  await expect.poll(() => timer.innerText(), { timeout: 4000 }).not.toBe(now);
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

test('a phone: the links fold into a drawer; the drawer, the dialogs and the bar fit, in both languages', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    const L = T[lang];
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await scrollTo(page, 0);
    await expect(k(page, 'nav-0')).toBeHidden();
    expect([lang, 'page', await fits(page)]).toEqual([lang, 'page', 0]);
    await k(page, 'menu').click();
    await expect(scene(page, '.hw-drawer')).toBeVisible();
    await expect(k(page, 'drawer-0')).toBeFocused();
    expect([lang, 'drawer', await fits(page)]).toEqual([lang, 'drawer', 0]);
    await k(page, 'drawer-2').click();
    await expect(scene(page, '.hw-drawer')).toHaveCount(0);
    await expect(k(page, 'menu')).toBeFocused();
    await k(page, 'expand').click();
    await k(page, 'more').click();
    await expect(k(page, 'more')).toHaveText(L.reviews.more);
    expect([lang, 'open lists', await fits(page)]).toEqual([lang, 'open lists', 0]);
    await scrollTo(page, 1600);
    await expect(scene(page, '.cr-sticky')).toBeVisible();
    expect([lang, 'bar', await fits(page)]).toEqual([lang, 'bar', 0]);

    await k(page, 'trailer').click();
    await k(page, 'v-play').click();
    expect([lang, 'video', await fits(page)]).toEqual([lang, 'video', 0]);
    await page.keyboard.press('Escape');
    await k(page, 'proj-0').click();
    expect([lang, 'project', await fits(page)]).toEqual([lang, 'project', 0]);
    await page.keyboard.press('Escape');

    await k(page, 'plan-team').click();
    await k(page, 'en-next').click();
    expect([lang, 'details', await fits(page)]).toEqual([lang, 'details', 0]);
    await k(page, 'en-name').fill('Sara');
    await k(page, 'en-email').fill('sara@example.com');
    await k(page, 'en-company').fill('Masar');
    await k(page, 'en-terms').check();
    await k(page, 'en-next').click();
    await k(page, 'en-pay').click();
    expect([lang, 'card', await fits(page)]).toEqual([lang, 'card', 0]);
    await k(page, 'en-m-2').check();
    expect([lang, 'bank', await fits(page)]).toEqual([lang, 'bank', 0]);
    await k(page, 'en-pay').click();
    await expect(scene(page, '.cr-done')).toBeVisible();
    expect([lang, 'done', await fits(page)]).toEqual([lang, 'done', 0]);
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.Hawiya.preview.reset('course'));
  }
  expect(errors).toEqual([]);
});

// Sets one element's choice as the gallery does (the identity is rebuilt and the example drawn again).
const choose = (page, element, selection) =>
  page.evaluate(([e, s]) => window.Hawiya.state.change((c) => (c.selections[e] = s), [e]), [element, selection]);

test('the first screen follows the identity; the video layout plays the trailer; the guarantee is a seal or a banner', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const t of ['hero-split', 'hero-centered', 'hero-overlay', 'hero-product', 'hero-form', 'hero-type']) {
    await choose(page, 'hero', { template: t });
    await expect(scene(page, '.cr-hero')).toHaveAttribute('data-layout', t.replace('hero-', ''));
    await expect(scene(page, '.cr-hero h1')).toHaveText(ar.course);
    await expect(k(page, 'hero-enroll')).toBeVisible();
  }
  await choose(page, 'hero', { template: 'hero-video' });
  await k(page, 'hero-play').click();
  await expect(page.locator('#preview [role="dialog"]').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'hero-play')).toBeFocused();
  // The money-back guarantee under the prices: the identity's seal, then its banner.
  const g = scene(page, '.hw-sec--guarantee');
  await expect(g).toHaveAttribute('data-variant', 'badge');
  await expect(g.locator('.hw-seal strong')).toHaveText('30');
  await choose(page, 'sections', { template: 'sections-elegant' });
  await expect(g).toHaveAttribute('data-variant', 'banner');
  await expect(g).toContainText(ar.pricing.guarantee[0].replace('{d}', '30'));
  // A phone, both languages: every layout and the guarantee fit.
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

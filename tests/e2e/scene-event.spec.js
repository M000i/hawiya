// The conference example works like a real event page (owner's request, 2026-11-30: five examples per project type,
// landing pages «with animation and the things they usually have»; picker/scenes/event.js): the countdown ticks by
// itself, «Add to calendar» opens a menu whose choices confirm, the header links scroll the window to their sections
// and mark the one on screen, the speakers filter and open a profile, the agenda has day tabs, track chips, sessions
// that open and stars that build «My agenda», the tickets have steppers, a sold-out tier and an early-bird price, and
// the checkout checks each ticket's details, takes one promo code and shows the tickets with their entry codes. With
// motion the partners pass by, the numbers count up and the sections rise in. What the user did stays through a new
// identity and the preview's language; a phone gets a drawer, and every state opened there fits.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/event.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.event.text;
const ar = T.ar;
const en = T.en;
// Amounts and dates are written by the identity's locale (core/locale.js).
const locale = require('../../picker/js/core/locale.js');
const fill = (text, values) => text.replace(/\{([a-z0-9]+)\}/g, (all, key) => (key in values ? values[key] : all));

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
// Opens the example the way a user does: the project type first, then its key.
async function open(page, width = 1440, height = 900, motion = 'reduce') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: motion });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('landing');
  await page.locator('[data-preview-scene="event"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const toast = (page) => page.locator('#preview .ev-toast');
const inScene = (page, fn) =>
  page.locator('#preview').evaluate((host, f) => new Function('root', f)(host.shadowRoot), fn);
// Scrolls the example's window so that the element's top is `gap` pixels under the window's top.
const scrollTo = (page, css, gap = 40) =>
  inScene(
    page,
    `const w = root.host.closest('.stage-window'); const n = root.querySelector('${css}'); w.scrollTop += n.getBoundingClientRect().top - w.getBoundingClientRect().top - ${gap}; return w.scrollTop;`
  );
// Nothing of the example (dialogs, menus and drawers included) stands out of its box, nor makes anything scroll sideways.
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

test('the countdown ticks by itself; «Add to calendar» confirms a choice; the header links scroll and mark', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // Four numbers under a label; the seconds change in the same text node, without a redraw.
  await expect(scene(page, '.ev-unit')).toHaveCount(4);
  await expect(scene(page, '[role="timer"]')).toHaveAccessibleName(ar.countdown.label);
  expect(Number(await scene(page, '.ev-unit[data-unit="0"] strong').textContent())).toBeGreaterThanOrEqual(0);
  await inScene(
    page,
    'root.__sec = root.querySelector(\'.ev-unit[data-unit="3"] strong\'); root.__was = root.__sec.textContent; return true;'
  );
  await expect
    .poll(() => inScene(page, 'return root.__sec.isConnected && root.__sec.textContent !== root.__was;'), {
      timeout: 4000
    })
    .toBe(true);

  // The calendar menu: arrows move in it, Esc closes it and gives the focus back, a choice confirms with a toast.
  await k(page, 'cal').click();
  await expect(k(page, 'cal')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'cal-0')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'cal-1')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.ev-menu')).toHaveCount(0);
  await expect(k(page, 'cal')).toBeFocused();
  await k(page, 'cal').click();
  await k(page, 'cal-1').click();
  await expect(scene(page, '.ev-menu')).toHaveCount(0);
  await expect(toast(page)).toHaveText(fill(ar.calendar.done, { cal: ar.calendar.options[1] }));
  await expect(k(page, 'cal')).toBeFocused();
  // A click anywhere else closes it too.
  await k(page, 'cal').click();
  await scene(page, '.ev-hero .hw-hero-lead').click();
  await expect(scene(page, '.ev-menu')).toHaveCount(0);

  // A header link scrolls the window (never the page) to its section and marks it.
  await k(page, 'nav-1').click();
  await expect(k(page, 'nav-1')).toHaveAttribute('aria-current', 'true');
  const where = await inScene(
    page,
    "const w = root.host.closest('.stage-window'); const s = root.querySelector('[data-section=\"agenda\"]').getBoundingClientRect(); return { scrolled: w.scrollTop, offset: Math.round(s.top - w.getBoundingClientRect().top) };"
  );
  expect(where.scrolled).toBeGreaterThan(300);
  expect(where.offset).toBeGreaterThanOrEqual(0);
  expect(where.offset).toBeLessThan(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Scrolling by hand moves the mark to the section on screen.
  await scrollTo(page, '[data-section="venue"]');
  await expect(k(page, 'nav-3')).toHaveAttribute('aria-current', 'true', { timeout: 5000 });
  await expect(k(page, 'nav-1')).not.toHaveAttribute('aria-current', 'true');
  // «Get tickets» goes to the tickets.
  await k(page, 'cta').click();
  await expect(k(page, 'nav-2')).toHaveAttribute('aria-current', 'true');
  expect(errors).toEqual([]);
});

test('the speakers filter by track; a speaker opens a profile with the bio and talks; Esc closes and the focus returns', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const cards = scene(page, '.ev-spk');
  await expect(cards).toHaveCount(8);
  await k(page, 'spf-1').click();
  await expect(k(page, 'spf-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'spf-all')).toHaveAttribute('aria-pressed', 'false');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText(ar.speakers.list[2][0]);
  await k(page, 'spf-2').click();
  await expect(cards).toHaveCount(3);

  await k(page, 'sp-3').click();
  const dialog = page.locator('#preview [role="dialog"]');
  await expect(dialog).toHaveAccessibleName(ar.speakers.list[3][0]);
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(k(page, 'close-speaker')).toBeFocused();
  await expect(dialog).toContainText(ar.speakers.list[3][2]);
  await expect(dialog.locator('.ev-talk')).toHaveCount(2);
  await expect(dialog).toContainText(ar.agenda.sessions[0][4][0]);
  // A talk can be starred from the profile; a social key confirms.
  await k(page, 'sp-star-0-4').click();
  await expect(k(page, 'sp-star-0-4')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'social-1').click();
  await expect(toast(page)).toHaveText(
    fill(ar.profile.opening, { name: ar.speakers.list[3][0], net: ar.profile.networks[1] })
  );
  // The pager goes to the next speaker.
  await k(page, 'sp-next').click();
  await expect(dialog).toHaveAccessibleName(ar.speakers.list[4][0]);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'sp-3')).toBeFocused();
  await expect(scene(page, '[data-count="mine"]')).toHaveText('1');
  // A speaker's name in the agenda opens the same profile.
  await k(page, 'who-0-1').click();
  await expect(dialog).toHaveAccessibleName(ar.speakers.list[0][0]);
  await k(page, 'close-speaker').click();
  await expect(k(page, 'who-0-1')).toBeFocused();
  expect(errors).toEqual([]);
});

test('the agenda: day tabs, track chips, sessions that open, and stars that build «My agenda» with a count', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const slots = scene(page, '#ev-day .ev-slot');
  await expect(slots).toHaveCount(10);
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-selected', 'true');
  // A session opens for its abstract.
  const abstract = scene(page, '#ev-abs-0-2');
  await expect(abstract).toBeHidden();
  await k(page, 'sess-0-2').click();
  await expect(k(page, 'sess-0-2')).toHaveAttribute('aria-expanded', 'true');
  await expect(abstract).toHaveText(ar.agenda.sessions[0][2][1]);
  // A track keeps its sessions and the ones for everyone (breaks, keynote, panel).
  await k(page, 'agf-1').click();
  await expect(k(page, 'agf-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(slots).toHaveCount(6);
  await k(page, 'agf-all').click();
  await expect(slots).toHaveCount(10);

  // Two sessions at the same time on the first day, one on the second.
  await expect(scene(page, '[data-count="mine"]')).toHaveText('0');
  await k(page, 'star-0-2').click();
  await expect(k(page, 'star-0-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(toast(page)).toHaveText(ar.agenda.added);
  await k(page, 'star-0-3').click();
  await expect(scene(page, '[data-count="mine"]')).toHaveText('2');
  await k(page, 'tab-1').click();
  await expect(k(page, 'tab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(slots.first()).toContainText(ar.agenda.sessions[1][0][0]);
  await k(page, 'star-1-6').click();
  await expect(scene(page, '[data-count="mine"]')).toHaveText('3');
  // The arrow keys move between the tabs (in Arabic the next one is on the left).
  await k(page, 'tab-1').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'tab-2')).toBeFocused();
  await expect(k(page, 'tab-2')).toHaveAttribute('aria-selected', 'true');
  // «My agenda»: by day and time, the overlap flagged.
  await expect(slots).toHaveCount(3);
  await expect(scene(page, '#ev-day .ev-day-head')).toHaveCount(2);
  await expect(slots.nth(2)).toContainText(ar.agenda.sessions[1][6][0]);
  await expect(scene(page, '#ev-day .ev-clash')).toHaveCount(2);
  // Taking one out: the list and the count follow, the focus goes to the tab.
  await k(page, 'star-0-3').click();
  await expect(slots).toHaveCount(2);
  await expect(k(page, 'tab-2')).toBeFocused();
  await expect(scene(page, '[data-count="mine"]')).toHaveText('2');
  await expect(scene(page, '#ev-day .ev-clash')).toHaveCount(0);
  // Empty, it says how to fill it.
  await k(page, 'star-0-2').click();
  await k(page, 'star-1-6').click();
  await expect(scene(page, '.ev-empty')).toContainText(ar.agenda.empty[0]);
  await k(page, 'mine-browse').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('tickets: steppers, a sold-out tier, an early-bird price; the checkout checks, takes one promo code, shows the tickets', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'checkout')).toBeDisabled();
  await expect(k(page, 'less-1')).toBeDisabled();
  // Sold out: no stepper, a waiting list instead.
  await expect(scene(page, '.ev-tier[data-tier="0"] .ev-stepper')).toHaveCount(0);
  await expect(scene(page, '.ev-tier[data-tier="0"]')).toContainText(ar.ticketsSection.sold);
  await k(page, 'wait').click();
  await expect(k(page, 'wait')).toHaveAttribute('aria-pressed', 'true');
  await expect(toast(page)).toHaveText(ar.ticketsSection.waitDone);
  await expect(scene(page, '.ev-tier[data-tier="1"]')).toContainText(ar.ticketsSection.early);
  await expect(scene(page, '.ev-tier[data-tier="1"] s .hw-money-n')).toHaveText('1,200');
  // Two full passes and one VIP ticket.
  await k(page, 'more-1').click();
  await k(page, 'more-1').click();
  await k(page, 'more-2').click();
  await k(page, 'more-2').click();
  await k(page, 'less-2').click();
  await expect(scene(page, '[data-qty="1"]')).toHaveText('2');
  await expect(scene(page, '[data-qty="2"]')).toHaveText('1');
  await expect(scene(page, '[data-sum="order"] .hw-money-n')).toHaveText('4,680');

  await k(page, 'checkout').click();
  const dialog = page.locator('#preview [role="dialog"]');
  await expect(dialog).toHaveAccessibleName(ar.checkout.title);
  await expect(k(page, 'co-name-0')).toBeFocused();
  await expect(dialog.locator('fieldset')).toHaveCount(3);
  await expect(dialog.locator('fieldset legend').nth(2)).toHaveText(
    fill(ar.checkout.ticket, { n: '3', tier: ar.ticketsSection.tiers[2][0] })
  );
  // Nothing typed: a message under every field, the focus on the first.
  await k(page, 'co-pay').click();
  await expect(dialog.locator('.ev-person .ev-msg')).toHaveCount(6);
  await expect(k(page, 'co-name-0')).toBeFocused();
  await expect(k(page, 'co-email-0')).toHaveAttribute('aria-invalid', 'true');
  // Typing in a field takes its message away.
  await k(page, 'co-name-0').fill('سارة');
  await expect(dialog.locator('.ev-person .ev-msg')).toHaveCount(5);
  await expect(k(page, 'co-name-0')).not.toHaveAttribute('aria-invalid', 'true');
  // A wrong code, then the one that works: the total follows.
  const promoMsg = scene(page, '#ev-co-promo-msg');
  await k(page, 'co-promo').fill('SALE50');
  await k(page, 'co-apply').click();
  await expect(promoMsg).toHaveText(ar.checkout.promoBad);
  await expect(scene(page, '[data-sum="checkout"] .hw-money-n')).toHaveText('4,680');
  await k(page, 'co-promo').fill('riyadh20');
  await k(page, 'co-promo').press('Enter');
  await expect(promoMsg).toContainText('RIYADH20');
  await expect(scene(page, '[data-sum="checkout"] .hw-money-n')).toHaveText('3,744');
  await expect(k(page, 'co-pay')).toContainText('3,744');
  await k(page, 'co-remove').click();
  await expect(scene(page, '[data-sum="checkout"] .hw-money-n')).toHaveText('4,680');
  await expect(k(page, 'co-promo')).toBeFocused();
  await k(page, 'co-promo').fill('RIYADH20');
  await k(page, 'co-apply').click();
  await expect(scene(page, '[data-sum="checkout"] .hw-money-n')).toHaveText('3,744');

  const people = [
    ['سارة القحطاني', 'sara@example.com'],
    ['فهد العنزي', 'fahad@'],
    ['نوف السبيعي', 'nouf@example.com']
  ];
  for (const [i, p] of people.entries()) {
    await k(page, `co-name-${i}`).fill(p[0]);
    await k(page, `co-email-${i}`).fill(p[1]);
  }
  await k(page, 'co-method-1').click();
  await expect(k(page, 'co-method-1')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'co-pay').click();
  await expect(k(page, 'co-email-1')).toBeFocused();
  await expect(dialog.locator('.ev-person .ev-msg')).toHaveCount(1);
  await k(page, 'co-email-1').fill('fahad@example.com');
  await k(page, 'co-pay').click();
  await expect(dialog).toContainText(ar.checkout.paying);
  // The tickets: one at a time, each with the holder's name and an entry code drawn with squares.
  await expect(dialog.locator('.ev-done h3')).toHaveText(ar.checkout.doneTitle);
  await expect(k(page, 'co-done')).toBeFocused();
  await expect(k(page, 'co-done')).toBeInViewport();
  await expect(dialog).toContainText('sara@example.com');
  await expect(dialog.locator('.ev-pass-name')).toHaveText(people[0][0]);
  await expect(dialog.locator('.ev-pass')).toContainText(ar.ticketsSection.tiers[1][0]);
  const squares = await dialog.locator('.ev-qr path').getAttribute('d');
  expect(squares.match(/M/g).length).toBeGreaterThan(150);
  await expect(dialog.locator('.ev-qr svg')).toHaveAccessibleName(fill(ar.checkout.qr, { n: '1' }));
  await k(page, 'co-next').click();
  await k(page, 'co-next').click();
  await expect(dialog.locator('.ev-pass-name')).toHaveText(people[2][0]);
  await expect(dialog.locator('.ev-pass')).toContainText(ar.ticketsSection.tiers[2][0]);
  await k(page, 'co-wallet').click();
  await expect(toast(page)).toHaveText(ar.checkout.walletDone);
  // Done: the order is empty again, the focus on the tickets just bought.
  await k(page, 'co-finish').click();
  await expect(dialog).toHaveCount(0);
  await expect(scene(page, '[data-qty="1"]')).toHaveText('0');
  await expect(k(page, 'checkout')).toBeDisabled();
  await expect(k(page, 'more-1')).toBeFocused();
  expect(errors).toEqual([]);
});

// The conference's dates and the prices follow the identity's locale: the modern one (the starting identity) writes
// the Gregorian calendar and the riyal sign; the classic one the Hijri calendar, Eastern Arabic digits and «ر.س».
test('the dates and the prices follow the identity locale', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  // The conference's year: the next 17–18 February (event.js, eventYear).
  const now = Date.now();
  const y0 = new Date(now).getUTCFullYear();
  const year = now >= Date.UTC(y0, 1, 18, 13, 0) ? y0 + 1 : y0;
  const when = (numerals, calendar) => {
    const d = (day, opts) => locale.date(new Date(year, 1, day), 'ar', numerals, calendar, opts);
    const m1 = d(17, { month: 'long' });
    const m2 = d(18, { month: 'long' });
    const v = { d1: d(17, { day: 'numeric' }), d2: d(18, { day: 'numeric' }), month: m1, m1, m2 };
    v.year = d(18, { year: 'numeric' });
    return fill(m1 === m2 ? ar.when : ar.whenSplit, v);
  };
  const fact = scene(page, '.ev-facts li').first();
  await expect(fact).toHaveText(when('latn', 'gregory'));
  const price = scene(page, '.ev-tier[data-tier="1"] .ev-price strong .hw-money');
  await expect(price.locator('svg.hw-riyal')).toHaveCount(1);
  await expect(price.locator('.hw-money-n')).toHaveText('890');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(fact).toHaveText(when('arab', 'islamic-umalqura'));
  await expect(fact).toContainText('هـ');
  await expect(price).toHaveText('٨٩٠ ر.س');
  expect(errors).toEqual([]);
});

test('with motion: the partners pass by, the numbers count up when seen, sections rise in, the pause key stops the line', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'no-preference');
  const track = scene(page, '.ev-track');
  await expect(track).toHaveCount(1);
  await expect(scene(page, '.ev-logos')).toHaveCount(0);
  const indent = () => track.evaluate((n) => parseFloat(getComputedStyle(n).textIndent));
  const before = await indent();
  await expect.poll(indent, { timeout: 3000 }).not.toBe(before);
  // The numbers start from nothing and count up once they are in view.
  await scrollTo(page, '.ev-stats', 120);
  await expect(scene(page, '.ev-stats strong').first()).toHaveText('42', { timeout: 4000 });
  await expect(scene(page, '.ev-stats strong').nth(2)).toHaveText('+3,000');
  // A section further down waits, and rises in when the window reaches it.
  await expect(scene(page, '[data-section="faq"]')).toHaveAttribute('data-in', 'false');
  await k(page, 'nav-4').click();
  await expect(scene(page, '[data-section="faq"]')).toHaveAttribute('data-in', 'true', { timeout: 4000 });
  // The line can be stopped (moving content needs a pause key).
  await k(page, 'mq').click();
  await expect(k(page, 'mq')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'mq')).toHaveAccessibleName(ar.sponsors.play);
  await page.waitForTimeout(150);
  const stopped = await indent();
  await page.waitForTimeout(400);
  expect(await indent()).toBe(stopped);
  await k(page, 'mq').click();
  await expect.poll(indent, { timeout: 3000 }).not.toBe(stopped);
  expect(errors).toEqual([]);
});

test('what the user did stays through a new identity and the English preview, which has no Arabic left', async ({
  page
}) => {
  await open(page);
  await k(page, 'spf-0').click();
  await k(page, 'tab-1').click();
  await k(page, 'star-1-2').click();
  await k(page, 'more-2').click();
  await k(page, 'way-2').click();
  await k(page, 'faq-3').click();
  await k(page, 'cal').click();
  await k(page, 'cal-2').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'spf-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.ev-spk')).toHaveCount(3);
  await expect(k(page, 'tab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'star-1-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '[data-qty="2"]')).toHaveText('1');
  await expect(scene(page, '[data-sum="order"] .hw-money-n')).toHaveText('2,900');
  await expect(k(page, 'way-2')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '#ev-way-pane')).toContainText(en.venue.panes[2][0]);
  await expect(k(page, 'faq-3')).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '.ev-unit[data-unit="3"] span')).toHaveText(en.countdown.units[3]);
  // The toast is kept as what it says, so it reads in English too.
  await expect(toast(page)).toHaveText(fill(en.calendar.done, { cal: en.calendar.options[2] }));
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

test('a phone: the links fold into a drawer; the opened states fit, in both languages', async ({ page }) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    expect([lang, 'page', await fits(page)]).toEqual([lang, 'page', 0]);
    await expect(k(page, 'nav-0')).toBeHidden();
    await k(page, 'menu').click();
    await expect(scene(page, '.hw-drawer')).toBeVisible();
    await expect(k(page, 'drawer-0')).toBeFocused();
    expect([lang, 'drawer', await fits(page)]).toEqual([lang, 'drawer', 0]);
    await k(page, 'drawer-1').click();
    await expect(scene(page, '.hw-drawer')).toHaveCount(0);
    await expect(k(page, 'menu')).toBeFocused();
    await expect(k(page, 'nav-1')).toHaveAttribute('aria-current', 'true');

    await k(page, 'cal').click();
    await expect(scene(page, '.ev-menu')).toBeVisible();
    expect([lang, 'calendar', await fits(page)]).toEqual([lang, 'calendar', 0]);
    await page.keyboard.press('Escape');

    await k(page, 'sp-7').click();
    expect([lang, 'speaker', await fits(page)]).toEqual([lang, 'speaker', 0]);
    await page.keyboard.press('Escape');

    await k(page, 'sess-0-4').click();
    await k(page, 'star-0-2').click();
    await k(page, 'star-0-3').click();
    await k(page, 'tab-2').click();
    await expect(scene(page, '#ev-day .ev-clash')).toHaveCount(2);
    expect([lang, 'my agenda', await fits(page)]).toEqual([lang, 'my agenda', 0]);

    await k(page, 'way-1').click();
    await k(page, 'more-1').click();
    await k(page, 'more-2').click();
    expect([lang, 'tickets', await fits(page)]).toEqual([lang, 'tickets', 0]);
    await k(page, 'checkout').click();
    await k(page, 'co-pay').click();
    // The first field to fix is brought into view inside the dialog.
    await expect(k(page, 'co-name-0')).toBeFocused();
    await expect(k(page, 'co-name-0')).toBeInViewport();
    await k(page, 'co-promo').fill('nope');
    await k(page, 'co-apply').click();
    expect([lang, 'checkout', await fits(page)]).toEqual([lang, 'checkout', 0]);
    await k(page, 'co-name-0').fill('Sara Alqahtani');
    await k(page, 'co-email-0').fill('sara@example.com');
    await k(page, 'co-name-1').fill('Fahad Alenezi');
    await k(page, 'co-email-1').fill('fahad@example.com');
    await k(page, 'co-pay').click();
    await expect(scene(page, '.ev-pass')).toBeVisible();
    expect([lang, 'ticket', await fits(page)]).toEqual([lang, 'ticket', 0]);
    await page.keyboard.press('Escape');
    await expect(scene(page, '[role="dialog"]')).toHaveCount(0);
    await page.evaluate(() => window.Hawiya.preview.reset('event'));
  }
  expect(errors).toEqual([]);
});

// Sets one element's choice as the gallery does (the identity is rebuilt and the example drawn again).
const choose = (page, element, selection) =>
  page.evaluate(([e, s]) => window.Hawiya.state.change((c) => (c.selections[e] = s), [e]), [element, selection]);

test('the first screen takes the identity’s layout on the dark stage, and every layout fits a phone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const t of [
    'hero-split',
    'hero-centered',
    'hero-overlay',
    'hero-product',
    'hero-form',
    'hero-type',
    'hero-video'
  ]) {
    await choose(page, 'hero', { template: t });
    await expect(scene(page, '.ev-hero')).toHaveAttribute('data-layout', t.replace('hero-', ''));
    await expect(scene(page, '.ev-hero [role="timer"]')).toBeVisible();
    await expect(k(page, 'hero-tickets')).toBeVisible();
  }
  // The questions take the identity's look: every answer shown in two columns.
  await choose(page, 'sections', { template: 'sections-technical' });
  await expect(scene(page, '.hw-faq-cols dd')).toHaveCount(ar.faq.length);
  await page.setViewportSize({ width: 375, height: 800 });
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    for (const t of ['hero-split', 'hero-overlay', 'hero-form', 'hero-video']) {
      await choose(page, 'hero', { template: t });
      expect([lang, t, await fits(page)]).toEqual([lang, t, 0]);
    }
  }
  expect(errors).toEqual([]);
});

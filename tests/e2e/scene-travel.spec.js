// The travel example is a booking app in an iPhone (owner's requests, 2026-11-30: five examples per project type,
// «the phone close to an iPhone in shape … an experience close to 100%»; picker/scenes/travel.js on the device kit,
// picker/scenes/devices.js): the frame on a wide preview and none on a phone; the search card (a swap key, a calendar
// sheet that picks a range, a sheet of steppers, a city picker), flight results that sort and filter, the details,
// a seat map whose taken seats are disabled, the travellers' form that is checked, payment, the boarding pass and the
// new trip in Trips; hotels with a heart, a photo pager and rooms; a trip's countdown, check-in and cancelling after an
// alert; price alerts with a drop banner, the currency, signing out. What the user did survives a new identity and a
// language switch, and the open states fit a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const travel = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/travel.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.travel;
})();
const AR = travel.text.ar;
const EN = travel.text.en;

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
// Opened like a user: the project type first, then its example (the transitions are quick without motion).
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('mobile-app');
  await page.locator('[data-preview-scene="travel"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
// A day as the scene writes it (ctx.date: core/locale.js in the page, so the browser's own calendars).
const dayIn = (page, day, numerals, calendar) =>
  page.evaluate(
    ([d, nu, ca]) =>
      window.Hawiya.locale.date(new Date(2026, 11, d), 'ar', nu, ca, {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      }),
    [day, numerals, calendar]
  );
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
// The page on screen (for half a second after a push or a pop, the page that leaves is still drawn under it).
const cur = (page, css) => page.locator(`#preview .tv-page:not(.tv-leave) ${css}`);
// A sheet: iOS's, or Material's bottom sheet (the app shell's platform).
const sheetOf = (page) => scene(page, ':is(.ios-sheet, .md-sheet)[role="dialog"]');
// The identity's app shell (add-ons batch 6): a preset of «شكل تطبيق الجوال» (its templates load on demand).
async function useShell(page, shell) {
  const ok = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('mobile-shell');
    return window.Hawiya.state.change((c) => (c.selections['mobile-shell'] = { template: s }), ['mobile-shell']);
  }, shell);
  expect(ok).toBe(true);
}
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let worst = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      worst = Math.max(worst, box.left - r.left, r.right - box.right);
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth)
    };
  });
const box = (page, css) =>
  page.evaluate((sel) => {
    const n = document.getElementById('preview').shadowRoot.querySelector(sel);
    const r = n.getBoundingClientRect();
    const cs = getComputedStyle(n);
    return { width: r.width, height: r.height, display: cs.display, radius: cs.borderTopLeftRadius };
  }, css);
const fill = (s, v) => s.replace(/\{([a-z]+)\}/g, (all, key) => (key in v ? String(v[key]) : ''));
const route = (T, a, b) => fill(T.arrow, { a: T.cities[a][0], b: T.cities[b][0] });
// Results arrive after a short skeleton.
async function results(page) {
  await expect(cur(page, '.tv-flight').first()).toBeVisible();
}

test('the first state: Explore in one iPhone, with what other tests read', async ({ page }) => {
  // The start state's contract (the scene's header comment).
  const s = travel.start();
  expect([s.tab, s.stack.length, s.sheet, s.alert, s.mode, s.from, s.to]).toEqual([0, 0, null, null, 0, 0, 3]);
  expect(travel.device).toBe('phone');
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.dv-phone')).toHaveCount(1);
  await expect(scene(page, '.dv-phone .ios-screen')).toHaveCount(1);
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.ios-tabbar.sc-tabs .hw-icon[data-meaning="search"]')).toHaveCount(1);
  await expect(cur(page, '.ios-large')).toHaveText(AR.explore.title);
  // The search key is the identity's button, with the button's own colors inside the phone.
  await expect(scene(page, '.tv-search button.hw-btn')).toHaveText(AR.explore.search[0]);
  const colors = await page.evaluate(() => {
    const b = document.getElementById('preview').shadowRoot.querySelector('.hw-btn');
    return [getComputedStyle(b).backgroundColor, getComputedStyle(b.firstElementChild).color];
  });
  expect(colors[0]).not.toBe(colors[1]);
  // Popular destinations: two cards and a peek of the next; the keys move the carousel.
  await expect(cur(page, '.tv-dest')).toHaveCount(2);
  await expect(k(page, 'dest-prev')).toBeDisabled();
  const before = await cur(page, '.tv-dest strong').allTextContents();
  await k(page, 'dest-next').click();
  await expect(k(page, 'dest-prev')).toBeEnabled();
  expect(await cur(page, '.tv-dest strong').allTextContents()).not.toEqual(before);
  expect(errors).toEqual([]);
});

test('the frame: an iPhone on a wide preview, larger in full screen; on a phone the screen fills the window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const part of ['.dv-phone', '.dv-island', '.dv-status', '.dv-home'])
    await expect(scene(page, part)).toBeVisible();
  await expect(scene(page, '.dv-key')).toHaveCount(4);
  const small = await box(page, '.dv-phone');
  expect(parseFloat(small.radius)).toBeGreaterThan(20);
  // Since the preview got wider and taller (0ef5dcc, «Expand the desktop preview»), the phone is already large in the
  // page, so full screen no longer makes it 1.4× taller. The promise stays: full screen gives the stage more height,
  // and the phone, sized by that height, grows with it.
  const room = () => page.locator('#stage-window').evaluate((w) => w.clientHeight);
  const before = await room();
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).toHaveClass(/is-full/);
  await expect.poll(room).toBeGreaterThan(before);
  const grown = (await room()) - before;
  await expect.poll(async () => (await box(page, '.dv-phone')).height).toBeGreaterThan(small.height + grown * 0.9);
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).not.toHaveClass(/is-full/);
  // A phone's own browser: no frame, no island, no side keys; the screen is as wide as the window.
  await page.setViewportSize({ width: 375, height: 800 });
  await expect.poll(async () => (await box(page, '.dv-island')).display).toBe('none');
  await expect(scene(page, '.dv-key').first()).toBeHidden();
  expect((await box(page, '.dv-phone')).radius).toBe('0px');
  const glass = await box(page, '.dv-glass');
  const win = await page.locator('#stage-window').evaluate((w) => ({ width: w.clientWidth, height: w.clientHeight }));
  expect(Math.abs(glass.width - win.width)).toBeLessThanOrEqual(1);
  expect(glass.height).toBeGreaterThanOrEqual(win.height - 1);
  await expect(scene(page, '.ios-tabbar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the search card: the swap key, a date range in the calendar sheet, the travellers stepper, a city picker', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // Swap: the two cities change places.
  await expect(k(page, 'field-from')).toContainText(AR.cities[0][0]);
  await expect(k(page, 'field-to')).toContainText(AR.cities[3][0]);
  await k(page, 'swap').click();
  await expect(k(page, 'field-from')).toContainText(AR.cities[3][0]);
  await expect(k(page, 'field-to')).toContainText(AR.cities[0][0]);
  expect(await focused(page)).toBe('swap');
  await k(page, 'swap').click();
  await expect(k(page, 'field-from')).toContainText(AR.cities[0][0]);

  // The calendar sheet: a dialog with a grabber, the focus on the chosen day, prices under the days.
  await k(page, 'field-dep').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet).toHaveAttribute('aria-modal', 'true');
  await expect(sheet.locator('.ios-grabber')).toBeVisible();
  await expect(sheet.locator('h3')).toHaveText(AR.dates.title);
  expect(await focused(page)).toBe('day-17');
  await expect(k(page, 'day-24').locator('small')).toHaveText(/\d/);
  // The arrows move between the days (in Arabic the left arrow goes on).
  await page.keyboard.press('ArrowLeft');
  expect(await focused(page)).toBe('day-18');
  // A range: the first press starts it, the second ends it; the days between are marked.
  await k(page, 'day-24').click();
  await expect(k(page, 'day-24')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'dates-apply')).toBeDisabled();
  await k(page, 'day-27').click();
  await expect(k(page, 'day-26')).toHaveAttribute('data-in', 'true');
  await expect(k(page, 'dates-apply')).toHaveText(fill(AR.dates.applyN, { nights: '3 ليالٍ' }));
  await k(page, 'dates-apply').click();
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('field-dep');
  await expect(k(page, 'field-dep')).toContainText(await dayIn(page, 25, 'latn', 'gregory'));
  await expect(k(page, 'field-ret')).toContainText(await dayIn(page, 28, 'latn', 'gregory'));
  expect(await dayIn(page, 25, 'latn', 'gregory')).toContain('25 ديسمبر');
  // The days follow the identity's calendar: the classic locale writes them in the Hijri one, in Eastern digits.
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(k(page, 'field-dep')).toContainText(await dayIn(page, 25, 'arab', 'islamic-umalqura'));
  await expect(k(page, 'field-dep')).not.toContainText('ديسمبر');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-modern' };
    })
  );
  await expect(k(page, 'field-dep')).toContainText(await dayIn(page, 25, 'latn', 'gregory'));
  // One way: the return goes; Esc closes the sheet and gives the focus back.
  await k(page, 'field-ret').click();
  await k(page, 'trip-type-1').click();
  await k(page, 'day-30').click();
  await k(page, 'dates-apply').click();
  await expect(k(page, 'field-ret')).toContainText(AR.explore.oneWay);
  await k(page, 'field-ret').click();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('field-ret');
  await k(page, 'field-ret').click();
  await k(page, 'trip-type-0').click();
  await k(page, 'day-24').click();
  await k(page, 'day-27').click();
  await k(page, 'dates-apply').click();

  // The travellers: steppers within their limits, the class, the summary on the card.
  await k(page, 'field-pax').click();
  await expect(sheet.locator('h3')).toHaveText(AR.pax.title[0]);
  await expect(k(page, 'adults-minus')).toBeDisabled();
  await expect(k(page, 'kids-minus')).toBeDisabled();
  await k(page, 'adults-plus').click();
  await expect(k(page, 'adults-plus').locator('xpath=..').locator('output')).toHaveText('2');
  await k(page, 'kids-plus').click();
  await k(page, 'cabin-1').click();
  await expect(k(page, 'cabin-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'pax-done').click();
  await expect(k(page, 'field-pax')).toContainText(`3 مسافرين${AR.sep}${AR.pax.cabins[1]}`);

  // A city from the picker: the search filters the list.
  await k(page, 'field-to').click();
  await expect(sheet.locator('h3')).toHaveText(AR.place.titles[1]);
  expect(await focused(page)).toBe('place-q');
  await k(page, 'place-q').fill('دبي');
  await expect(scene(page, '.ios-sheet .ios-list [data-k^="place-"]')).toHaveCount(1);
  await k(page, 'place-4').click();
  await expect(k(page, 'field-to')).toContainText(AR.cities[4][0]);
  // The same city on both ends swaps them.
  await k(page, 'field-to').click();
  await k(page, 'place-0').click();
  await expect(k(page, 'field-from')).toContainText(AR.cities[4][0]);
  await expect(k(page, 'field-to')).toContainText(AR.cities[0][0]);
  expect(errors).toEqual([]);
});

test('flights: sort and filter, the details, a seat (taken ones disabled), the checked form, payment, the boarding pass, the trip in Trips', async ({
  page
}) => {
  test.setTimeout(60000);
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'search-go').click();
  await expect(cur(page, '.ios-nav-title')).toContainText(route(AR, 0, 3));
  expect(await focused(page)).toBe('back');
  await results(page);
  await expect(cur(page, '.tv-flight')).toHaveCount(6);
  // Sort: the cheapest first, then the fastest first.
  await k(page, 'sort-1').click();
  await expect(k(page, 'sort-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.tv-flight').first()).toContainText(AR.results.tags[1]);
  await k(page, 'sort-2').click();
  await expect(cur(page, '.tv-flight').first()).toContainText(AR.results.tags[2]);
  // Filters: a sheet that counts what it would show; direct flights only.
  await k(page, 'filters').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet.locator('h3')).toHaveText(AR.filters.title);
  await expect(k(page, 'filters-apply')).toHaveText(fill(AR.filters.show, { flights: '6 رحلات' }));
  await k(page, 'stop-1').click();
  await expect(k(page, 'stop-1')).toHaveAttribute('aria-checked', 'false');
  await expect(k(page, 'filters-apply')).toHaveText(fill(AR.filters.show, { flights: '4 رحلات' }));
  await k(page, 'time-0').click();
  await expect(k(page, 'time-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'filters-apply')).toBeDisabled();
  await k(page, 'time-0').click();
  await k(page, 'filters-apply').click();
  await expect(sheet).toHaveCount(0);
  await expect(cur(page, '.tv-flight')).toHaveCount(4);
  await expect(k(page, 'filters').locator('.tv-chip-count')).toHaveText('1');
  for (const text of await cur(page, '.tv-path > span:last-child').allTextContents())
    expect(text).toBe(AR.results.direct);

  // The details: the legs, baggage, fares to choose (a radio group).
  const first = await cur(page, '.tv-flight').first().getAttribute('data-k');
  await k(page, first).click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.detail.title);
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  await expect(cur(page, '.tv-leg')).toHaveCount(2);
  await k(page, 'fare-2').click();
  await expect(k(page, 'fare-2')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'fare-0')).toHaveAttribute('aria-checked', 'false');
  await expect(cur(page, '.ios-scroll')).toContainText(fill(AR.detail.bags[1][3], { c: 2, n: 23 }));
  await k(page, 'to-seats').click();

  // The seat map: taken seats are disabled; a legroom seat costs more; a second press takes it back.
  await expect(cur(page, '.ios-nav-title')).toContainText(AR.seats.title);
  const taken = cur(page, '.tv-seat:disabled');
  expect(await taken.count()).toBeGreaterThan(20);
  await expect(taken.first()).toHaveAttribute('aria-label', new RegExp(AR.seats.taken));
  await taken.first().click({ force: true });
  await expect(cur(page, '.tv-seat[aria-pressed="true"]')).toHaveCount(0);
  const extra = await cur(page, '.tv-seat[data-extra]:not(:disabled)').first().getAttribute('data-k');
  await k(page, extra).click();
  await expect(k(page, extra)).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.tv-bar strong')).toContainText('95');
  await k(page, extra).click();
  await expect(k(page, extra)).toHaveAttribute('aria-pressed', 'false');
  await expect(k(page, 'to-pax')).toHaveText(AR.seats.cta[1]);
  const plain = await cur(page, '.tv-seat:not([data-extra]):not(:disabled)').first().getAttribute('data-k');
  await k(page, plain).click();
  const seat = plain.slice(5);
  await expect(cur(page, '.tv-who')).toContainText(seat);
  await k(page, 'to-pax').click();

  // The travellers' form: empty fields are refused, the focus goes to the first; then a wrong email.
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.passenger.title);
  await k(page, 'pax-next').click();
  await expect(scene(page, '#tv-err-p0-first')).toHaveText(AR.passenger.errors[0]);
  await expect(k(page, 'p0-first')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'p0-first')).toHaveAttribute('aria-describedby', 'tv-err-p0-first');
  await expect(scene(page, '#tv-err-email')).toHaveText(AR.passenger.errors[1]);
  expect(await focused(page)).toBe('p0-first');
  await k(page, 'p0-first').fill('سارة');
  await k(page, 'p0-last').fill('العتيبي');
  await expect(scene(page, '#tv-err-p0-first')).toHaveCount(0);
  await k(page, 'email').fill('sara@');
  await k(page, 'phone').fill('512345678');
  await k(page, 'pax-next').click();
  expect(await focused(page)).toBe('email');
  await k(page, 'email').fill('sara@example.com');
  await k(page, 'pax-next').click();

  // Payment: a sheet with the methods (the points are not enough) and the price summary.
  await expect(sheet.locator('h3')).toHaveText(AR.pay.title);
  expect(await focused(page)).toBe('pay-go');
  await expect(k(page, 'pay-3')).toHaveAttribute('aria-disabled', 'true');
  await k(page, 'pay-1').click();
  await expect(k(page, 'pay-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'pay-go').click();
  await expect(k(page, 'pay-go')).toContainText(AR.pay.paying);

  // Confirmed: the boarding pass with the seat and the name, its code drawn in squares; «Add to wallet».
  await expect(cur(page, '.tv-done h2')).toHaveText(AR.done.title);
  expect(await focused(page)).toBe('done-close');
  const pass = cur(page, '.tv-pass');
  await expect(pass).toContainText('سارة العتيبي');
  await expect(pass).toContainText(seat);
  await expect(pass).toContainText(AR.cities[3][1]);
  expect(await pass.locator('.tv-qr rect').count()).toBeGreaterThan(150);
  await k(page, 'wallet').click();
  await expect(k(page, 'wallet')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'wallet')).toContainText(AR.done.wallet[1]);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.wallet);
  await expect(scene(page, '.ios-banner')).toHaveAttribute('role', 'status');
  // The trip is in Trips, upcoming.
  await k(page, 'done-trips').click();
  await expect(k(page, 'tab-1')).toHaveAttribute('aria-current', 'page');
  await expect(cur(page, '.tv-trip')).toHaveCount(3);
  await expect(cur(page, '.tv-trip').filter({ hasText: route(AR, 0, 3) })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('hotels: results with a rating and a heart, the photo pager, rooms to select, the favourite in Saved', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'mode-1').click();
  await expect(k(page, 'mode-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'field-city')).toContainText(AR.cities[2][0]);
  await expect(scene(page, '.tv-search button.hw-btn')).toHaveText(AR.explore.search[1]);
  await k(page, 'search-go').click();
  await expect(cur(page, '.ios-nav-title')).toContainText(fill(AR.hotels.title, { city: AR.cities[2][0] }));
  await expect(cur(page, '.tv-hcard')).toHaveCount(3);
  await expect(cur(page, '.tv-score b').first()).toHaveText(/\d\.\d/);
  // The heart saves a hotel (and says so); its name changes with it.
  const name = AR.hotelNames[7][0];
  await expect(k(page, 'fav-8')).toHaveAttribute('aria-pressed', 'false');
  await expect(k(page, 'fav-8')).toHaveAccessibleName(fill(AR.hotels.fav[0], { name }));
  await k(page, 'fav-8').click();
  await expect(k(page, 'fav-8')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'fav-8')).toHaveAccessibleName(fill(AR.hotels.fav[1], { name }));
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.fav);
  // Sorting by price puts the lowest first.
  await k(page, 'hsort-1').click();
  await expect(cur(page, '.tv-hname').first()).toHaveText(AR.hotelNames[7][0]);
  // The hotel's page: the photos turn, a room is selected, the total shows, reserving pays in the sheet.
  await k(page, 'hotel-8').click();
  await expect(cur(page, '.tv-head h2')).toHaveText(name);
  await expect(k(page, 'hotel-fav')).toHaveAttribute('aria-pressed', 'true');
  const photo = cur(page, '.tv-pager [role="img"]');
  await expect(photo).toHaveAttribute('aria-label', fill(AR.hotel.photo, { n: 1, t: 3 }));
  await k(page, 'photo-next').click();
  await expect(photo).toHaveAttribute('aria-label', fill(AR.hotel.photo, { n: 2, t: 3 }));
  await expect(k(page, 'photo-dot-1')).toHaveAttribute('aria-current', 'true');
  await k(page, 'photo-dot-0').click();
  await expect(photo).toHaveAttribute('aria-label', fill(AR.hotel.photo, { n: 1, t: 3 }));
  await expect(cur(page, '.tv-amen > span')).toHaveCount(3);
  await expect(k(page, 'reserve')).toBeDisabled();
  await k(page, 'room-1').click();
  await expect(k(page, 'room-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'reserve')).toBeEnabled();
  await expect(cur(page, '.tv-bar')).toContainText(fill(AR.hotel.totalFor, { nights: '4 ليالٍ' }));
  await k(page, 'reserve').click();
  await expect(scene(page, '.ios-sheet h3')).toHaveText(AR.pay.title);
  await page.keyboard.press('Escape');
  expect(await focused(page)).toBe('reserve');
  // The hotel's page has its booking bar instead of the tab bar: back to the results first.
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  await k(page, 'back').click();
  expect(await focused(page)).toBe('hotel-8');
  // Saved holds both hearts (the one saved before and this one); a heart there takes it away.
  await k(page, 'tab-2').click();
  await expect(cur(page, '.ios-large')).toHaveText(AR.saved.title);
  await expect(cur(page, '.tv-saved')).toHaveCount(2);
  await k(page, 'unfav-8').click();
  await expect(cur(page, '.tv-saved')).toHaveCount(1);
  await expect(cur(page, '.tv-saved')).toContainText(AR.hotelNames[6][0]);
  expect(errors).toEqual([]);
});

test('trips: a live countdown, check-in in two steps, the boarding pass; cancelling after an alert', async ({
  page
}) => {
  test.setTimeout(60000);
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  await expect(cur(page, '.ios-large')).toHaveText(AR.trips.title);
  await expect(k(page, 'trip-1')).toContainText(AR.trips.status[1]);
  await k(page, 'trip-1').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.trip.title);
  // The countdown: days, hours, minutes, seconds, and the seconds tick.
  const units = cur(page, '.tv-units b');
  await expect(units).toHaveCount(4);
  await expect(units.nth(0)).toHaveText('00');
  await expect(units.nth(1)).toHaveText('22');
  const sec = await units.nth(3).textContent();
  await expect.poll(() => units.nth(3).textContent(), { timeout: 4000 }).not.toBe(sec);
  // Check-in: nobody chosen is refused; then the rules and the switch that must be on.
  await k(page, 'trip-checkin').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet.locator('h3')).toHaveText(AR.checkin.title);
  expect(await focused(page)).toBe('ci-who-0');
  await k(page, 'ci-who-0').click();
  await k(page, 'ci-who-1').click();
  await expect(k(page, 'ci-who-1')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'ci-next').click();
  await expect(sheet.locator('.tv-error')).toHaveText(AR.checkin.pick);
  await k(page, 'ci-who-0').click();
  await k(page, 'ci-next').click();
  expect(await focused(page)).toBe('ci-agree');
  await expect(k(page, 'ci-go')).toBeDisabled();
  await k(page, 'ci-agree').click();
  await expect(k(page, 'ci-agree')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'ci-go').click();
  await expect(sheet).toHaveCount(0);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.checkin);
  await expect(cur(page, '.tv-pass')).toContainText(AR.trip.gate);
  await expect(cur(page, '.tv-hero .tv-tag')).toHaveText(AR.trips.status[2]);
  // Cancel: an iOS alert first (Keep it gives the focus back), then the trip is in Past, cancelled.
  await k(page, 'trip-cancel').click();
  const alert = scene(page, '.ios-alert');
  await expect(alert).toHaveAttribute('role', 'alertdialog');
  await expect(alert.locator('h3')).toHaveText(AR.cancel[0]);
  expect(await focused(page)).toBe('cancel-no');
  await k(page, 'cancel-no').click();
  await expect(alert).toHaveCount(0);
  expect(await focused(page)).toBe('trip-cancel');
  await k(page, 'trip-cancel').click();
  await k(page, 'cancel-yes').click();
  await expect(alert).toHaveCount(0);
  await expect(cur(page, '.ios-large')).toHaveText(AR.trips.title);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.cancel);
  await expect(k(page, 'trip-1')).toHaveCount(0);
  await k(page, 'tseg-1').click();
  await expect(k(page, 'trip-1')).toContainText(AR.trips.status[4]);
  expect(errors).toEqual([]);
});

test('price alerts bring a drop banner; the currency follows; switches; signing out after an alert', async ({
  page
}) => {
  test.setTimeout(60000);
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'search-go').click();
  await results(page);
  const low = async () =>
    Math.min(
      ...(await cur(page, '.tv-flight .tv-price').allTextContents()).map((t) => Number(t.replace(/[^\d]/g, '')))
    );
  const was = await low();
  await k(page, 'watch').click();
  await expect(k(page, 'watch')).toHaveAttribute('aria-pressed', 'true');
  const banner = scene(page, '.ios-banner');
  await expect(banner).toContainText(fill(AR.banner.watch, { route: route(AR, 0, 3) }));
  await expect(banner).toContainText(AR.banner.drop.split(':')[0], { timeout: 6000 });
  expect(await low()).toBe(was - 60);
  await k(page, 'banner-view').click();
  await expect(k(page, 'sort-1')).toHaveAttribute('aria-pressed', 'true');
  // Saved: the alerts, with switches.
  await k(page, 'tab-2').click();
  await k(page, 'sseg-1').click();
  await expect(cur(page, '.ios-switch')).toHaveCount(2);
  await expect(k(page, 'watch-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'watch-1').click();
  await expect(k(page, 'watch-1')).toHaveAttribute('aria-checked', 'false');
  // Account: the currency (a pushed list), the prices follow it; a switch switches.
  await k(page, 'tab-3').click();
  await expect(cur(page, '.ios-large')).toHaveText(AR.account.title);
  await k(page, 'pref-cur').click();
  await k(page, 'cur-1').click();
  await expect(k(page, 'cur-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'back').click();
  await expect(k(page, 'pref-cur')).toContainText('AED');
  expect(await focused(page)).toBe('pref-cur');
  await k(page, 'pref-offers').click();
  await expect(k(page, 'pref-offers')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'pref-offers')).toHaveAccessibleName(AR.account.rows[4]);
  await k(page, 'tab-0').click();
  await expect(cur(page, '.tv-dest .tv-from').first()).toContainText('د.إ');
  // Signing out: an alert first; then a sign-in card, and Trips asks to sign in.
  await k(page, 'tab-3').click();
  await k(page, 'sign-out').click();
  const alert = scene(page, '.ios-alert');
  await expect(alert.locator('h3')).toHaveText(AR.account.outAlert[0]);
  expect(await focused(page)).toBe('out-cancel');
  await k(page, 'out-cancel').click();
  expect(await focused(page)).toBe('sign-out');
  await k(page, 'sign-out').click();
  await k(page, 'out-confirm').click();
  await expect(k(page, 'sign-in')).toBeVisible();
  await expect(banner).toContainText(AR.banner.out);
  await k(page, 'tab-1').click();
  await k(page, 'trips-signin').click();
  await expect(k(page, 'tseg-0')).toBeVisible();
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and a language switch; English reads its own text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'swap').click();
  await k(page, 'search-go').click();
  await results(page);
  await k(page, 'sort-1').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'sort-1')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(cur(page, '.ios-nav-title')).toContainText(route(EN, 3, 0));
  await expect(k(page, 'sort-1')).toHaveText(EN.results.sorts[1]);
  // Riyals in the identity's currency: the riyal sign, named for a screen reader.
  await expect(cur(page, '.tv-flight .tv-price').first().locator('svg.hw-riyal')).toHaveAttribute(
    'aria-label',
    'Saudi riyal'
  );
  await k(page, 'back').click();
  await expect(cur(page, '.ios-large')).toHaveText(EN.explore.title);
  await expect(k(page, 'field-pax')).toContainText(`1 traveller${EN.sep}${EN.pax.cabins[0]}`);
  await expect(k(page, 'tab-1')).toHaveAccessibleName(new RegExp(EN.tabs[1]));
  const text = await page.evaluate(
    () => document.getElementById('preview').shadowRoot.querySelector('.scene').innerText
  );
  expect(text).not.toMatch(/[؀-ۿ]/);
  expect(errors).toEqual([]);
});

for (const shell of [null, 'shell-android', 'shell-unified'])
  test(`at phone width the open states fit, in both languages${shell ? ': ' + shell : ''}`, async ({ page }) => {
    test.setTimeout(150000);
    await open(page, 375, 800);
    if (shell) await useShell(page, shell);
    const seen = [];
    const note = async (lang, what) => seen.push([lang, what, await fits(page)]);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('travel'));
      await note(lang, 'explore');
      await k(page, 'field-dep').click();
      await note(lang, 'dates');
      await page.keyboard.press('Escape');
      await k(page, 'field-pax').click();
      await note(lang, 'travellers');
      await page.keyboard.press('Escape');
      await k(page, 'field-to').click();
      await note(lang, 'place');
      await page.keyboard.press('Escape');
      await k(page, 'swap').click();
      await note(lang, 'swapped');
      await k(page, 'search-go').click();
      await results(page);
      await note(lang, 'results');
      await k(page, 'filters').click();
      await note(lang, 'filters');
      await page.keyboard.press('Escape');
      await cur(page, '.tv-flight').first().click();
      await note(lang, 'details');
      await k(page, 'to-seats').click();
      await note(lang, 'seats');
      await k(page, 'to-pax').click();
      await k(page, 'pax-next').click();
      await note(lang, 'form errors');
      await k(page, 'p0-first').fill('Sara');
      await k(page, 'p0-last').fill('Alotaibi');
      await k(page, 'email').fill('sara@example.com');
      await k(page, 'phone').fill('512345678');
      await k(page, 'pax-next').click();
      await note(lang, 'payment');
      await k(page, 'pay-go').click();
      await expect(cur(page, '.tv-pass')).toBeVisible();
      await note(lang, 'boarding pass');
      await k(page, 'done-trips').click();
      await note(lang, 'trips');
      await k(page, 'trip-1').click();
      await note(lang, 'trip');
      await k(page, 'trip-checkin').click();
      await note(lang, 'check-in');
      await page.keyboard.press('Escape');
      await k(page, 'trip-cancel').click();
      await note(lang, 'cancel alert');
      await page.keyboard.press('Escape');
      await k(page, 'tab-0').click();
      await k(page, 'mode-1').click();
      await k(page, 'search-go').click();
      await expect(cur(page, '.tv-hcard').first()).toBeVisible();
      await note(lang, 'hotels');
      await cur(page, '.tv-hopen').first().click();
      await k(page, 'room-2').click();
      await note(lang, 'hotel');
      await k(page, 'back').click();
      await k(page, 'tab-2').click();
      await note(lang, 'saved');
      await k(page, 'sseg-1').click();
      await note(lang, 'price alerts');
      await k(page, 'tab-3').click();
      await note(lang, 'account');
      await k(page, 'sign-out').click();
      await note(lang, 'sign-out alert');
    }
    expect(seen.filter((s) => s[2].outside > 0 || s[2].sideways > 1)).toEqual([]);
  });

// Add-ons batch 6, part C: the example follows the identity's app shell («شكل تطبيق الجوال»).
test('on Android: a Material 3 travel app, its top app bar, navigation bar, floating search, sheets, a dialog', async ({
  page
}) => {
  test.setTimeout(60000);
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-android');
  await expect(scene(page, '.dv-phone.dv-droid .md-screen.tv-screen')).toHaveCount(1);
  await expect(scene(page, '.ios-screen, .ios-tabbar, .ios-nav, .ios-sheet')).toHaveCount(0);
  await expect(scene(page, '.md-navbar .md-nav-item')).toHaveCount(4);
  await expect(scene(page, '.md-navbar [aria-current="page"]')).toHaveAttribute('data-k', 'tab-0');
  // The shell's header is inline: Explore's title in the top app bar, the greeting under it.
  await expect(cur(page, '.md-topbar h1')).toHaveText(AR.explore.title);
  await expect(cur(page, '.tv-kicker')).toHaveText(AR.explore.hello.replace('{name}', AR.me.first));
  // The sheets: the travellers in a half bottom sheet with its handle; a city in a full one.
  await k(page, 'field-pax').click();
  await expect(sheetOf(page)).toHaveAttribute('data-kind', 'half');
  await expect(sheetOf(page).locator('.md-handle')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(sheetOf(page)).toHaveCount(0);
  expect(await focused(page)).toBe('field-pax');
  await k(page, 'field-to').click();
  await expect(sheetOf(page)).toHaveAttribute('data-kind', 'full');
  await page.keyboard.press('Escape');
  // The floating key searches: the results with a Material back key and their filters, whose key sits in the sheet.
  await expect(k(page, 'fab-search')).toHaveClass(/md-fab/);
  await expect(k(page, 'fab-search')).toHaveAccessibleName(AR.explore.search[0]);
  await k(page, 'fab-search').click();
  await results(page);
  await expect(cur(page, '.md-topbar h1')).toContainText(route(AR, 0, 3));
  await expect(k(page, 'back')).toHaveClass(/md-icon-btn/);
  await expect(k(page, 'fab-search')).toHaveCount(0);
  await k(page, 'filters').click();
  await expect(sheetOf(page).locator('[data-k="filters-apply"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await k(page, 'back').click();
  // Cancelling a trip asks in a Material dialog; it says so in a snackbar.
  await k(page, 'tab-1').click();
  await k(page, 'trip-2').click();
  await k(page, 'trip-cancel').click();
  const dialog = scene(page, '.md-dialog');
  await expect(dialog).toHaveAttribute('role', 'alertdialog');
  await expect(dialog.locator('.md-text-btn')).toHaveCount(2);
  expect(await focused(page)).toBe('cancel-no');
  await k(page, 'cancel-yes').click();
  await expect(dialog).toHaveCount(0);
  await expect(scene(page, '.md-snackbar')).toContainText(AR.banner.cancel);
  // Account's switches are Material's.
  await k(page, 'tab-3').click();
  await expect(scene(page, '.md-switch .md-switch-thumb').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the unified look: the identity’s own shapes in the iPhone, a centered header, card sheets', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-unified');
  await expect(scene(page, '.dv-phone:not(.dv-droid) .md-screen.un-screen')).toHaveCount(1);
  await k(page, 'tab-1').click();
  await expect(cur(page, '.md-topbar[data-size="center"] h1')).toHaveText(AR.trips.title);
  await k(page, 'tab-0').click();
  await k(page, 'field-pax').click();
  await expect(sheetOf(page)).toHaveAttribute('data-kind', 'card');
  expect(errors).toEqual([]);
});

test('swipe and refresh follow the app shell: a trip’s actions by swipe or «⋯»; a pull or its key brings Trips up to date', async ({
  page
}) => {
  test.setTimeout(60000);
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  // «⋯» on a flight whose check-in is open: check in, cancel.
  await k(page, 'trip-1-more').click();
  await expect(k(page, 'trip-1-more')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('trip-1-act-0');
  await expect(k(page, 'trip-1-act-0')).toHaveText(AR.trips.swipe[0]);
  await expect(k(page, 'trip-1-act-1')).toHaveText(AR.trips.swipe[1]);
  // Check in opens its sheet; Esc gives the focus back to the row's «⋯».
  await k(page, 'trip-1-act-0').click();
  await expect(sheetOf(page).locator('h3')).toHaveText(AR.checkin.title);
  expect(await focused(page)).toBe('ci-who-0');
  await page.keyboard.press('Escape');
  await expect(sheetOf(page)).toHaveCount(0);
  expect(await focused(page)).toBe('trip-1-more');
  // A hotel stay has no check-in: cancel only. A swipe toward the start shows it too; it asks first, Trips stays.
  const row = k(page, 'trip-2');
  const b = await row.boundingBox();
  const y = b.y + b.height / 2;
  await page.mouse.move(b.x + 40, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + 40 + i * 25, y);
  await page.mouse.up();
  await expect(k(page, 'trip-2-more')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'trip-2-act-0')).toHaveText(AR.trips.swipe[1]);
  await expect(k(page, 'trip-2-act-1')).toHaveCount(0);
  await k(page, 'trip-2-act-0').click();
  await expect(scene(page, '.ios-alert h3')).toHaveText(AR.cancel[0]);
  await k(page, 'cancel-yes').click();
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.cancel);
  await expect(cur(page, '.ios-large')).toHaveText(AR.trips.title);
  await expect(k(page, 'trip-2')).toHaveCount(0);
  // A past trip: book it again, Explore's search filled with it.
  await k(page, 'tseg-1').click();
  await k(page, 'trip-3-more').click();
  await expect(k(page, 'trip-3-act-0')).toHaveText(AR.trips.swipe[2]);
  await k(page, 'trip-3-act-0').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  // Pulling Trips down (or its «Refresh» key) brings it up to date.
  await k(page, 'tab-1').click();
  await k(page, 'tseg-0').click();
  await k(page, 'trips-refresh').focus();
  await page.keyboard.press('Enter');
  await expect(cur(page, '[data-scroll="trips"]')).toHaveAttribute('data-pull', 'busy');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.synced);
  await expect(cur(page, '[data-scroll="trips"]')).toHaveAttribute('data-pull', 'idle');
  // «بسيط»: no swipe and no refresh; the trip still opens.
  await useShell(page, 'shell-simple');
  await expect(k(page, 'trip-1-more')).toHaveCount(0);
  await expect(k(page, 'trips-refresh')).toHaveCount(0);
  await k(page, 'trip-1').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.trip.title);
  expect(errors).toEqual([]);
});

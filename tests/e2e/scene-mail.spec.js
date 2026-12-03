// The mail example is an email web app that works (owner's request, 2026-11-30: five examples per project type,
// «as if it were a real experience»; picker/scenes/mail.js): reading lowers the unread count, conversations fold
// but for their last message, attachments preview; rows archive, delete, snooze and star with undo; ticks act in
// bulk; search filters as typed and with chips; the invitation, the flight and the newsletter answer; replies and
// new messages are written with address chips, checks, formatting and files, sent with an undo, and kept as drafts;
// the keyboard shortcuts work; labels and settings are checked. What the user did survives a new identity and a
// language switch, and every opened state fits a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/mail.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.mail.text;
const AR = TEXT.ar;
const EN = TEXT.en;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
// Opened like a user: the project type first, then its example (the transitions are quick without motion).
async function open(page, lang = 'ar', width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('web-app');
  await page.locator('[data-preview-scene="mail"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const inbox = (page) => k(page, 'f-inbox').locator('small');
const rows = (page) => scene(page, '.ml-row');
const toast = (page) => scene(page, '.ml-toast');
const reading = (page) => scene(page, '.ml-read');
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
// Nothing stands out of the scene's box, nor makes the scene or the page scroll sideways (what a box inside the
// example clips, a row that scrolls sideways, is measured where it can be seen, as tests/e2e/scenes.spec.js does).
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const outer = wrap.getBoundingClientRect();
    const spans = new Map([[wrap, [-Infinity, Infinity]]]);
    const span = (n) => {
      if (spans.has(n)) return spans.get(n);
      const up = n.parentElement || (n.parentNode && n.parentNode.host) || wrap;
      let [l, r] = up === n ? [-Infinity, Infinity] : span(up);
      if (up !== wrap && up !== n && getComputedStyle(up).overflowX !== 'visible') {
        const b = up.getBoundingClientRect();
        l = Math.max(l, b.left);
        r = Math.min(r, b.right);
      }
      spans.set(n, [l, r]);
      return [l, r];
    };
    let worst = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const [l, rt] = span(n);
      const L = Math.max(r.left, l);
      const R = Math.min(r.right, rt);
      if (R <= L) return;
      worst = Math.max(worst, outer.left - L, R - outer.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(worst), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });

test('reading: a message opens in the pane and the unread count drops; the conversation folds; details, star, preview', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(inbox(page)).toHaveText('7');
  await expect(k(page, 'cat-primary').locator('.ml-tab-n')).toHaveText('3');
  await expect(rows(page)).toHaveCount(7);
  await k(page, 'open-1').click();
  await expect(reading(page).locator('h2')).toHaveText(AR.threads[0].s);
  await expect(inbox(page)).toHaveText('6');
  await expect(k(page, 'cat-primary').locator('.ml-tab-n')).toHaveText('2');
  await expect(k(page, 'r-back')).toBeFocused();
  // Four messages, the last one open.
  await expect(reading(page).locator('.ml-msg')).toHaveCount(4);
  await expect(reading(page).locator('.ml-mcol')).toHaveCount(3);
  await k(page, 'm-0').click();
  await expect(reading(page).locator('.ml-mcol')).toHaveCount(2);
  await expect(reading(page).locator('.ml-mbody').first()).toContainText(AR.threads[0].m[0][1]);
  await k(page, 'r-expand').click();
  await expect(reading(page).locator('.ml-mcol')).toHaveCount(0);
  await k(page, 'm-3-details').click();
  await expect(k(page, 'm-3-details')).toHaveAttribute('aria-expanded', 'true');
  await expect(reading(page).locator('.ml-details')).toContainText('faisal@rawasi.sa');
  // The attachment opens a preview with its pages.
  await k(page, 'att-3-0').click();
  const pv = scene(page, '.ml-pv');
  await expect(pv).toBeVisible();
  await expect(k(page, 'pv-close')).toBeFocused();
  await expect(pv).toContainText('Q1-launch-plan.pdf');
  await expect(pv.locator('.ml-pv-foot')).toContainText('الصفحة 1 من');
  await k(page, 'pv-nextpage').click();
  await expect(pv.locator('.ml-pv-foot')).toContainText('الصفحة 2 من');
  await page.keyboard.press('Escape');
  await expect(pv).toHaveCount(0);
  await expect(k(page, 'att-3-0')).toBeFocused();
  // An image previews as a picture; the arrows go to the next one.
  await k(page, 'open-3').click();
  await k(page, 'att-0-0').click();
  await expect(pv.locator('.ml-pv-img .ml-art[data-art="ui"]')).toHaveCount(1);
  await k(page, 'pv-next').click();
  await expect(pv).toContainText('onboarding-v2.png');
  await page.keyboard.press('Escape');
  // Star and importance from the row; the Starred folder.
  await k(page, 'star-3').click();
  await expect(k(page, 'star-3')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'imp-3').click();
  await expect(k(page, 'imp-3')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'f-starred').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(reading(page)).toContainText(AR.ui.readEmpty[0]);
  expect(errors).toEqual([]);
});

test('rows: archive with undo, delete, snooze into Snoozed; bulk ticks mark read with undo, and label', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await rows(page).nth(1).hover();
  await k(page, 'ra-arch-2').click();
  await expect(k(page, 'open-2')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.archived[0]);
  await k(page, 'toast-undo').click();
  await expect(k(page, 'open-2')).toHaveCount(1);
  await expect(inbox(page)).toHaveText('7');
  // Snooze until tomorrow: it leaves the Inbox and waits in Snoozed.
  await rows(page).nth(2).hover();
  await k(page, 'ra-snz-3').click();
  await expect(scene(page, '.ml-menu[data-pop-box="snz:3"]')).toBeVisible();
  await k(page, 'snz-1').click();
  await expect(k(page, 'open-3')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.ui.tomorrow);
  await k(page, 'f-snoozed').click();
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first().locator('.ml-time')).toContainText(AR.ui.tomorrow);
  await rows(page).first().hover();
  await k(page, 'ra-unsnooze-3').click();
  await expect(scene(page, '.ml-list-pane .ml-empty')).toContainText(AR.empty.snoozed[0]);
  await k(page, 'f-inbox').click();
  // Delete into Trash.
  await rows(page).nth(5).hover();
  await k(page, 'ra-del-13').click();
  await expect(toast(page)).toContainText(AR.toasts.deleted[0]);
  await k(page, 'f-trash').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(scene(page, '.ml-banner')).toContainText(AR.ui.emptyTrash);
  await k(page, 'f-inbox').click();
  // Two ticks, then «mark as read» for both, then undo.
  await k(page, 'pick-1').click();
  await k(page, 'pick-2').click();
  await expect(k(page, 'sel-all')).toHaveAttribute('aria-checked', 'mixed');
  await expect(scene(page, '.ml-tbar strong')).toContainText('2');
  await k(page, 'bulk-read').click();
  await expect(inbox(page)).toHaveText('5');
  await expect(toast(page)).toContainText(AR.toasts.read[1].replace('{n}', '2'));
  await k(page, 'toast-undo').click();
  await expect(inbox(page)).toHaveText('7');
  // Select all, then a label for all of them.
  await k(page, 'sel-all').click();
  await expect(k(page, 'sel-all')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'bulk-label').click();
  await expect(k(page, 'lm-work')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'lm-travel')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(k(page, 'lm-travel')).toHaveAttribute('aria-checked', 'true');
  await expect(toast(page)).toContainText(AR.labels.travel);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.ml-menu')).toHaveCount(0);
  await expect(rows(page).locator('.ml-lchip', { hasText: AR.labels.travel })).toHaveCount(6);
  await k(page, 'sel-menu').click();
  await k(page, 'sel-1').click();
  await expect(k(page, 'sel-all')).toHaveAttribute('aria-checked', 'false');
  expect(errors).toEqual([]);
});

test('search: words filter as typed, chips for attachments, unread and a sender, operators, an empty result', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'search').click();
  await expect(scene(page, '.ml-schips')).toBeVisible();
  await page.keyboard.type('ريم');
  await expect(scene(page, '.ml-shead')).toContainText('ريم');
  await expect(k(page, 'open-1')).toHaveCount(1);
  await expect(k(page, 'open-3')).toHaveCount(1);
  await expect(k(page, 'open-5')).toHaveCount(0);
  await expect(rows(page).locator('mark').first()).toHaveText('ريم');
  await k(page, 'search-clear').click();
  await k(page, 'chip-att').click();
  await expect(k(page, 'chip-att')).toHaveAttribute('aria-pressed', 'true');
  await expect(rows(page)).toHaveCount(7);
  await expect(rows(page).filter({ hasNot: page.locator('.ml-fchip') })).toHaveCount(0);
  await k(page, 'chip-unread').click();
  await expect(rows(page)).toHaveCount(4);
  await k(page, 'chip-from').click();
  await k(page, 'from-2').click();
  await expect(k(page, 'chip-from')).toContainText(AR.people[2][2]);
  await expect(rows(page)).toHaveCount(2);
  await k(page, 'chip-clear').click();
  await k(page, 'search').fill('has:attachment is:unread');
  await expect(rows(page)).toHaveCount(4);
  await k(page, 'search').fill('كلمة لا توجد');
  await expect(scene(page, '.ml-list-pane .ml-empty')).toContainText(AR.empty.search[0]);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.ml-schips')).toHaveCount(0);
  await expect(rows(page)).toHaveCount(7);
  expect(errors).toEqual([]);
});

test('kinds of mail: the invitation answers, the flight checks in, the newsletter unsubscribes after asking, the receipt', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'open-2').click();
  const rsvp = reading(page).locator('.ml-rsvp');
  await expect(rsvp).toBeVisible();
  await expect(reading(page).locator('.ml-inv-people')).toContainText('2 نعم، 2 بانتظار الرد');
  await k(page, 'rsvp-yes').click();
  await expect(k(page, 'rsvp-yes')).toHaveAttribute('aria-pressed', 'true');
  await expect(rsvp).toContainText(AR.invite.answered.yes);
  await expect(reading(page).locator('.ml-inv-people')).toContainText('3 نعم، 1 بانتظار الرد');
  await k(page, 'rsvp-maybe').click();
  await expect(k(page, 'rsvp-yes')).toHaveAttribute('aria-pressed', 'false');
  await expect(rsvp).toContainText(AR.invite.answered.maybe);
  await expect(toast(page)).toContainText(AR.invite.answers.maybe);
  // The flight: check in, then the boarding pass.
  await k(page, 'cat-updates').click();
  await k(page, 'open-4').click();
  await k(page, 'fl-checkin').click();
  await expect(reading(page).locator('.ml-fl-foot')).toContainText(AR.flight.checked);
  await k(page, 'fl-pass').click();
  await expect(scene(page, '.ml-modal .ml-qr')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.ml-modal')).toHaveCount(0);
  // The newsletter asks before it unsubscribes.
  await k(page, 'open-7').click();
  await k(page, 'unsub').click();
  await expect(scene(page, '[role="alertdialog"]')).toBeVisible();
  await k(page, 'dlg-cancel').click();
  await expect(k(page, 'unsub')).toHaveCount(1);
  await k(page, 'unsub').click();
  await k(page, 'dlg-ok').click();
  await expect(reading(page).locator('.ml-warn')).toContainText(AR.ui.unsubbed);
  await expect(k(page, 'unsub')).toHaveCount(0);
  // The receipt adds up.
  await k(page, 'open-8').click();
  await expect(reading(page).locator('tfoot tr[data-total]')).toContainText('218.00');
  expect(errors).toEqual([]);
});

test('reply: a suggested reply fills the composer, send adds the message, undo brings the reply back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'open-1').click();
  await k(page, 'smart-1').click();
  await expect(k(page, 'rp-body')).toHaveText(AR.threads[0].smart[1]);
  await expect(k(page, 'rp-body')).toBeFocused();
  await expect(scene(page, '.ml-reply .ml-achip')).toContainText(AR.people[1][0]);
  await page.keyboard.type(' وأرد عليك بعدها.');
  await expect(k(page, 'rp-body')).toContainText('وأرد عليك بعدها.');
  await k(page, 'rp-send').click();
  await expect(reading(page).locator('.ml-msg')).toHaveCount(5);
  await expect(reading(page).locator('.ml-msg').last()).toContainText('وأرد عليك بعدها.');
  await expect(toast(page)).toContainText(AR.toasts.sent);
  await expect(scene(page, '.ml-toast-bar')).toHaveCount(1);
  await k(page, 'toast-undo').click();
  await expect(reading(page).locator('.ml-msg')).toHaveCount(4);
  await expect(k(page, 'rp-body')).toContainText('وأرد عليك بعدها.');
  // Reply all puts the others in Cc; forward carries the files and asks for an address.
  await k(page, 'rp-mode').selectOption('1');
  await expect(scene(page, '.ml-reply .ml-frow').nth(1).locator('.ml-achip')).toContainText(AR.people[2][0]);
  await k(page, 'rp-mode').selectOption('2');
  await expect(scene(page, '.ml-reply .ml-achip')).toHaveCount(0);
  await expect(scene(page, '.ml-reply .ml-upl')).toContainText('Q1-launch-plan.pdf');
  await k(page, 'rp-send').click();
  await expect(scene(page, '.ml-reply .ml-err')).toContainText(AR.ui.needTo);
  await k(page, 'rp-mode').selectOption('0');
  await k(page, 'rp-send').click();
  await expect(reading(page).locator('.ml-msg')).toHaveCount(5);
  await k(page, 'f-sent').click();
  await expect(k(page, 'open-1')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('compose: chips from the contacts, a bad address, formatting and a file, send with undo, Sent, a kept draft', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'compose').click();
  const win = scene(page, '.ml-compose');
  await expect(win).toBeVisible();
  await expect(k(page, 'cp-to')).toBeFocused();
  await page.keyboard.type('reem');
  await expect(win.locator('.ml-sug [role="option"]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(win.locator('.ml-achip').first()).toContainText(AR.people[2][0]);
  await page.keyboard.type('not-an-address');
  await page.keyboard.press('Enter');
  await expect(win.locator('.ml-achip[data-bad="true"]')).toHaveCount(1);
  await k(page, 'cp-subject').fill('ملخص الأسبوع');
  await expect(win.locator('.ml-chead')).toContainText('ملخص الأسبوع');
  await k(page, 'cp-body').click();
  await page.keyboard.type('مرحبًا ريم، ');
  await k(page, 'cp-fmt-0').click();
  await expect(k(page, 'cp-fmt-0')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.type('مهم');
  await expect(win.locator('.ml-ed b')).toHaveText('مهم');
  await k(page, 'cp-send').click();
  await expect(win.locator('.ml-err')).toContainText('not-an-address');
  await k(page, 'cp-to-x-1').click();
  await expect(win.locator('.ml-achip[data-bad="true"]')).toHaveCount(0);
  // A recent file, with its upload progress.
  await k(page, 'cp-attach').click();
  await k(page, 'cp-att-0').click();
  await expect(win.locator('.ml-upl')).toContainText('budget-2027.xlsx');
  await expect(win.locator('.ml-upl .ml-meter')).toHaveCount(1);
  await expect(win.locator('.ml-upl .ml-meter')).toHaveCount(0, { timeout: 5000 });
  // Send, then undo inside the five seconds: the window comes back as it was.
  await k(page, 'cp-send').click();
  await expect(win).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.sent);
  await k(page, 'toast-undo').click();
  await expect(win).toBeVisible();
  await expect(k(page, 'cp-subject')).toHaveValue('ملخص الأسبوع');
  await expect(win.locator('.ml-ed b')).toHaveText('مهم');
  await k(page, 'cp-send').click();
  await expect(win).toHaveCount(0);
  await k(page, 'toast-view').click();
  await expect(k(page, 'f-sent')).toHaveAttribute('aria-current', 'page');
  await expect(rows(page).first()).toContainText('ملخص الأسبوع');
  await expect(reading(page).locator('h2')).toHaveText('ملخص الأسبوع');
  await expect(reading(page).locator('.ml-mbody b')).toHaveText('مهم');
  await expect(reading(page).locator('.ml-att')).toContainText('budget-2027.xlsx');
  // An empty window closes at once; one with text asks to keep a draft.
  await page.keyboard.press('c');
  await expect(win).toBeVisible();
  await k(page, 'cp-close').click();
  await expect(win).toHaveCount(0);
  await k(page, 'compose').click();
  await k(page, 'cp-subject').fill('مسودة تجريبية');
  await k(page, 'cp-min').click();
  await expect(win).toHaveAttribute('data-min', 'true');
  await k(page, 'cp-head').click();
  await expect(k(page, 'cp-subject')).toHaveValue('مسودة تجريبية');
  await k(page, 'cp-close').click();
  await expect(scene(page, '[role="alertdialog"]')).toBeVisible();
  await k(page, 'dlg-save').click();
  await expect(toast(page)).toContainText(AR.toasts.draft);
  await expect(k(page, 'f-drafts').locator('small')).toHaveText('2');
  await k(page, 'f-drafts').click();
  await expect(rows(page).first()).toContainText('مسودة تجريبية');
  await rows(page).first().locator('.ml-open').click();
  await expect(win).toBeVisible();
  await expect(k(page, 'cp-subject')).toHaveValue('مسودة تجريبية');
  expect(errors).toEqual([]);
});

test('keyboard: j and k move, e archives, # deletes, o and u open and close, / searches, ? and c', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'cat-primary').click();
  await page.keyboard.press('j');
  expect(await focused(page)).toBe('open-1');
  await page.keyboard.press('j');
  expect(await focused(page)).toBe('open-2');
  await page.keyboard.press('j');
  await page.keyboard.press('k');
  expect(await focused(page)).toBe('open-2');
  await expect(scene(page, '.ml-row[data-cursor="true"]')).toContainText(AR.people[1][2]);
  await page.keyboard.press('e');
  await expect(k(page, 'open-2')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.archived[0]);
  expect(await focused(page)).toBe('open-3');
  await page.keyboard.press('#');
  await expect(k(page, 'open-3')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.deleted[0]);
  await page.keyboard.press('o');
  await expect(reading(page).locator('h2')).toHaveText(AR.threads[4].s);
  await page.keyboard.press('j');
  await expect(reading(page).locator('h2')).toHaveText(AR.threads[5].s);
  await page.keyboard.press('k');
  await expect(reading(page).locator('h2')).toHaveText(AR.threads[4].s);
  await page.keyboard.press('r');
  await expect(k(page, 'rp-body')).toBeFocused();
  await page.locator('#preview [data-k="r-back"]').focus();
  await page.keyboard.press('u');
  await expect(reading(page)).toContainText(AR.ui.readEmpty[0]);
  await page.keyboard.press('/');
  await expect(k(page, 'search')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.keyboard.press('?');
  await expect(scene(page, '.ml-modal .ml-keys')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.ml-modal')).toHaveCount(0);
  await page.keyboard.press('c');
  await expect(scene(page, '.ml-compose')).toBeVisible();
  expect(errors).toEqual([]);
});

test('labels and settings: a new label is checked, the vacation responder with its dates, a refresh brings mail', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'lab-new').click();
  await expect(k(page, 'lb-name')).toBeFocused();
  await k(page, 'lb-create').click();
  await expect(k(page, 'lb-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '.ml-modal .ml-error')).toHaveText(AR.ui.labelRequired);
  await k(page, 'lb-name').fill(AR.labels.work);
  await k(page, 'lb-create').click();
  await expect(scene(page, '.ml-modal .ml-error')).toHaveText(AR.ui.labelTaken);
  await k(page, 'lb-name').fill('مشروع نماء');
  await k(page, 'lb-color-3').click();
  await k(page, 'lb-create').click();
  await expect(k(page, 'lab-l1')).toContainText('مشروع نماء');
  await expect(k(page, 'lab-l1')).toBeFocused();
  await k(page, 'lab-l1').click();
  await expect(scene(page, '.ml-list-pane .ml-empty')).toContainText(AR.empty.label[0]);
  await k(page, 'f-inbox').click();
  // The vacation responder: its dates are checked, then a banner shows while it is on.
  await k(page, 'settings').click();
  await k(page, 'set-vac').click();
  await expect(k(page, 'set-vac')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'set-to').selectOption('10');
  await k(page, 'set-save').click();
  await expect(scene(page, '.ml-modal')).toContainText(AR.ui.dateOrder);
  await k(page, 'set-to').selectOption('33');
  await k(page, 'set-save').click();
  await expect(scene(page, '.ml-modal')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.settings);
  await expect(scene(page, '.ml-banner')).toContainText('الرد التلقائي مفعّل');
  await k(page, 'vac-end').click();
  await expect(scene(page, '.ml-banner')).toHaveCount(0);
  // Refresh: a moment of loading, then a new message on top.
  await k(page, 'refresh').click();
  await expect(scene(page, '.ml-skel')).toHaveCount(3);
  await expect(k(page, 'open-19')).toHaveCount(1);
  await expect(rows(page).first()).toContainText(AR.threads[18].s);
  await expect(inbox(page)).toHaveText('8');
  expect(errors).toEqual([]);
});

test('narrow: the message is pushed over the list and back returns; the drawer; compose takes the window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  await expect(scene(page, '.ml-side')).toBeHidden();
  await k(page, 'open-1').click();
  await expect(reading(page)).toBeVisible();
  await expect(scene(page, '.ml-list-pane')).toBeHidden();
  await k(page, 'r-back').click();
  await expect(scene(page, '.ml-list-pane')).toBeVisible();
  await expect(reading(page)).toBeHidden();
  await expect(k(page, 'open-1')).toBeFocused();
  await k(page, 'fold').click();
  await expect(scene(page, '.ml-drawer')).toBeVisible();
  await k(page, 'd-f-sent').click();
  await expect(scene(page, '.ml-drawer')).toHaveCount(0);
  await expect(k(page, 'fold')).toBeFocused();
  await expect(rows(page).first()).toContainText(AR.threads[0].s);
  await k(page, 'fab').click();
  const win = scene(page, '.ml-compose');
  await expect(win).toBeVisible();
  const [w, scene0] = await page.evaluate(() => {
    const root = document.getElementById('preview').shadowRoot;
    return [root.querySelector('.ml-compose').getBoundingClientRect().width, root.querySelector('.scene').clientWidth];
  });
  expect(Math.abs(w - scene0)).toBeLessThan(2);
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and English, and the English text is English', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'star-2').click();
  await k(page, 'open-1').click();
  await k(page, 'cat-updates').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'star-2')).toHaveCount(0);
  await expect(k(page, 'cat-updates')).toHaveAttribute('aria-selected', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'cat-updates')).toContainText(EN.cats.updates);
  await expect(reading(page).locator('h2')).toHaveText(EN.threads[0].s);
  await expect(k(page, 'f-inbox')).toContainText(EN.folders.inbox);
  await expect(inbox(page)).toHaveText('6');
  await k(page, 'cat-primary').click();
  await expect(k(page, 'star-2')).toHaveAttribute('aria-pressed', 'true');
  const text = await page.evaluate(
    () => document.getElementById('preview').shadowRoot.querySelector('.scene').innerText
  );
  expect(text).not.toMatch(/[؀-ۿ]/);
  expect(errors).toEqual([]);
});

test('at 375 px every opened state fits, in both languages, without errors', async ({ page }) => {
  test.setTimeout(150000);
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('mail'));
    await check(lang + ' list');
    await k(page, 'fold').click();
    await check(lang + ' drawer');
    await page.keyboard.press('Escape');
    await k(page, 'acct').click();
    await check(lang + ' account');
    await page.keyboard.press('Escape');
    await k(page, 'view').click();
    await check(lang + ' view options');
    await page.keyboard.press('Escape');
    await k(page, 'search').click();
    await k(page, 'chip-from').click();
    await check(lang + ' search chips');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'pick-1').click();
    await k(page, 'bulk-label').click();
    await check(lang + ' bulk label');
    await page.keyboard.press('Escape');
    await k(page, 'bulk-snooze').click();
    await check(lang + ' bulk snooze');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'open-1').click();
    await k(page, 'r-expand').click();
    await k(page, 'm-3-details').click();
    await check(lang + ' conversation');
    await k(page, 'r-more').click();
    await check(lang + ' reading menu');
    await page.keyboard.press('Escape');
    await k(page, 'att-3-0').click();
    await check(lang + ' pdf preview');
    await page.keyboard.press('Escape');
    await k(page, 'r-reply').click();
    await k(page, 'rp-mode').selectOption('1');
    await check(lang + ' reply all');
    await k(page, 'rp-fmt-5').click();
    await check(lang + ' link');
    await page.keyboard.press('Escape');
    await k(page, 'r-back').click();
    await k(page, 'open-2').click();
    await k(page, 'rsvp-yes').click();
    await check(lang + ' invitation');
    await k(page, 'r-back').click();
    await k(page, 'open-3').click();
    await k(page, 'att-0-0').click();
    await check(lang + ' image preview');
    await page.keyboard.press('Escape');
    await k(page, 'r-back').click();
    await k(page, 'cat-updates').click();
    await check(lang + ' updates');
    await k(page, 'open-4').click();
    await k(page, 'fl-checkin').click();
    await check(lang + ' flight');
    await k(page, 'fl-pass').click();
    await check(lang + ' boarding pass');
    await page.keyboard.press('Escape');
    await k(page, 'r-back').click();
    await k(page, 'open-7').click();
    await check(lang + ' newsletter');
    await k(page, 'unsub').click();
    await check(lang + ' unsubscribe');
    await page.keyboard.press('Escape');
    await k(page, 'r-back').click();
    await k(page, 'open-8').click();
    await check(lang + ' receipt');
    await k(page, 'r-back').click();
    await k(page, 'cat-promos').click();
    await k(page, 'open-11').click();
    await check(lang + ' promotion');
    await k(page, 'r-back').click();
    await k(page, 'fab').click();
    await page.keyboard.type('a');
    await check(lang + ' compose with suggestions');
    await page.keyboard.type('bc@');
    await page.keyboard.press('Enter');
    await k(page, 'cp-showcc').click();
    await k(page, 'cp-send').click();
    await check(lang + ' compose with an error');
    await k(page, 'cp-attach').click();
    await check(lang + ' attach menu');
    await k(page, 'cp-att-1').click();
    await k(page, 'cp-sched').click();
    await check(lang + ' schedule menu');
    await k(page, 'cp-sched-pick').click();
    await check(lang + ' pick a time');
    await page.keyboard.press('Escape');
    await k(page, 'cp-close').click();
    await check(lang + ' keep a draft');
    await k(page, 'dlg-discard').click();
    await k(page, 'fold').click();
    await k(page, 'd-lab-new').click();
    await k(page, 'lb-create').click();
    await check(lang + ' new label with an error');
    await page.keyboard.press('Escape');
    await k(page, 'fold').click();
    await k(page, 'd-settings').click();
    await k(page, 'set-vac').click();
    await check(lang + ' settings');
    await page.keyboard.press('Escape');
    await k(page, 'acct').click();
    await k(page, 'acct-keys').click();
    await check(lang + ' shortcuts');
    await page.keyboard.press('Escape');
    for (const f of ['snoozed', 'spam', 'trash', 'drafts']) {
      await k(page, 'fold').click();
      await k(page, 'd-f-' + f).click();
      await check(lang + ' ' + f);
    }
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

test("the locale: the dates on the messages follow the identity's calendar, amounts carry its currency", async ({
  page
}) => {
  const L = require('../../picker/js/core/locale.js');
  const errors = watchErrors(page);
  await open(page);
  // The rows' days (older than today), for the days of the last two months, as the identity writes them.
  const days = (numerals, calendar) =>
    Array.from({ length: 60 }, (x, i) =>
      L.date(new Date(2026, 11, 1 - (i + 1)), 'ar', numerals, calendar, { day: 'numeric', month: 'short' })
    );
  const times = () => scene(page, '.ml-row .ml-time').allTextContents();
  const modern = days('latn', 'gregory');
  expect((await times()).some((t) => modern.includes(t.trim()))).toBe(true);
  // The receipt and the invoice (in Updates): the amounts with the riyal sign.
  await k(page, 'cat-updates').click();
  await k(page, 'open-8').click();
  await expect(reading(page).locator('tfoot tr[data-total] .hw-money svg.hw-riyal')).toHaveCount(1);
  await expect(reading(page).locator('tfoot tr[data-total] .hw-money-n')).toHaveText('218.00');
  const invoice = AR.threads.findIndex((t) => /\{\$1250\.00\}/.test(t.m[0][0]));
  await page.locator('#preview [data-k^="open-"]', { hasText: AR.threads[invoice].s }).first().click();
  await expect(reading(page).locator('.ml-mbody .hw-money')).toHaveText(
    L.money(1250, 'ar', 'latn', 'symbol', { minimumFractionDigits: 2 }).number + ' '
  );
  await expect(reading(page).locator('.ml-mbody .hw-money svg.hw-riyal')).toHaveCount(1);
  // Classic Saudi: the Hijri calendar in Eastern Arabic digits, «ر.س».
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  const classic = days('arab', 'islamic-umalqura');
  await expect.poll(async () => (await times()).some((t) => classic.includes(t.trim()))).toBe(true);
  await expect(reading(page).locator('.ml-mbody .hw-money')).toHaveText(
    L.money(1250, 'ar', 'arab', 'abbr', { minimumFractionDigits: 2 }).text
  );
  expect(errors).toEqual([]);
});

// Add-ons batch 7, part A2: the example keeps its own frame and follows the identity's web app shell (ctx.shell) for
// the side column, the top bar, density, the palette, the shortcuts, undo and offline; the receipt is the identity's
// data table (ctx.table).
async function choose(page, element, template, overrides) {
  const ok = await page.evaluate(
    async ([e, t, o]) => {
      await window.Hawiya.library.load(e);
      return window.Hawiya.state.change(
        (c) => {
          c.selections[e] = o ? { template: t, overrides: o } : { template: t };
        },
        [e]
      );
    },
    [element, template, overrides || null]
  );
  expect(ok).toBe(true);
}
const app = (page) => scene(page, '.ml-app');

test('the calm office shell: Ctrl+K opens the palette (a folder, or a search), «?» lists its key, the side column folds', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(app(page)).toHaveAttribute('data-sidebar', 'collapsible');
  await k(page, 'open-1').focus();
  await page.keyboard.press('Control+k');
  await expect(k(page, 'wa-pal-q')).toBeFocused();
  await page.keyboard.type(AR.folders.sent);
  await scene(page, '[data-command="go-sent"]').click();
  await expect(k(page, 'f-sent')).toHaveAttribute('aria-current', 'page');
  await k(page, 'f-inbox').click();
  await page.keyboard.press('Control+k');
  await page.keyboard.type('الإطلاق');
  await expect(scene(page, '.wa-option').first()).toContainText(AR.ui.searchMailFor.replace('{q}', 'الإطلاق'));
  await page.keyboard.press('Enter');
  await expect(k(page, 'search')).toHaveValue('الإطلاق');
  await expect(rows(page).first()).toContainText('الإطلاق');
  await k(page, 'search-clear').click();
  // «?»: the example's own list, the palette's key first.
  await k(page, 'open-1').focus();
  await page.keyboard.press('?');
  await expect(scene(page, '.ml-keys li').first()).toContainText('K');
  await expect(scene(page, '[data-k="wa-keys"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await k(page, 'fold').click();
  await expect(app(page)).toHaveAttribute('data-folded', 'true');
  expect(errors).toEqual([]);
});

test('compact for pros: a rail without a fold key, compact rows, and a reply written offline waits', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'web-shell', 'webshell-pro');
  await expect(app(page)).toHaveAttribute('data-sidebar', 'rail');
  await expect(app(page)).toHaveAttribute('data-folded', 'true');
  await expect(k(page, 'fold')).toBeHidden();
  await expect(scene(page, '[data-dense="true"]')).toHaveCount(1);
  await k(page, 'acct').click();
  await k(page, 'acct-offline').click();
  await expect(scene(page, '.wa-offline')).toBeVisible();
  await k(page, 'open-1').click();
  await k(page, 'smart-1').click();
  await k(page, 'rp-send').click();
  await expect(toast(page)).toContainText(AR.toasts.queued);
  await expect(scene(page, '.wa-offline')).toContainText('1');
  await k(page, 'acct').click();
  await expect(k(page, 'acct-offline')).toHaveText(AR.ui.online);
  await k(page, 'acct-offline').click();
  await expect(scene(page, '.wa-offline')).toHaveCount(0);
  await expect(scene(page, '.wa-toast')).toContainText('1');
  expect(errors).toEqual([]);
});

test('simple: a search key in place of the field, no palette or shortcuts; without undo, nothing to take back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await choose(page, 'web-shell', 'webshell-simple');
  await expect(app(page)).toHaveAttribute('data-topbar', 'minimal');
  await expect(k(page, 'search')).toBeHidden();
  await expect(k(page, 'help')).toHaveCount(0);
  await k(page, 'search-open').click();
  await expect(k(page, 'search')).toBeFocused();
  await page.keyboard.press('Escape');
  await k(page, 'open-1').focus();
  await page.keyboard.press('Control+k');
  await page.keyboard.press('?');
  await page.keyboard.press('e');
  await expect(scene(page, '.wa-palette, .ml-keys')).toHaveCount(0);
  await expect(k(page, 'open-1')).toHaveCount(1);
  await k(page, 'settings').click();
  await expect(k(page, 'set-keys')).toHaveCount(0);
  await expect(k(page, 'set-smart')).toHaveCount(1);
  await page.keyboard.press('Escape');
  // Undo none: archiving says so, with nothing to take back, and the settings drop the undo send period.
  await choose(page, 'web-shell', 'webshell-simple', { undo: 'none' });
  await k(page, 'open-1').click();
  await k(page, 'r-archive').click();
  await expect(toast(page)).toContainText(EN.toasts.archived[0]);
  await expect(k(page, 'toast-undo')).toHaveCount(0);
  await k(page, 'settings').click();
  await expect(k(page, 'set-undo')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('collaborative: breadcrumbs say the folder and the open conversation; the full side column has no fold key', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'web-shell', 'webshell-team');
  await expect(app(page)).toHaveAttribute('data-sidebar', 'full');
  await expect(app(page)).not.toHaveAttribute('data-folded', 'true');
  await expect(k(page, 'fold')).toBeHidden();
  const crumbs = scene(page, '.ml-top .wa-crumbs');
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(AR.folders.inbox);
  await k(page, 'open-1').click();
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(AR.threads[0].s);
  await k(page, 'wa-crumb-0').click();
  await expect(reading(page).locator('.ml-msg')).toHaveCount(0);
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(AR.folders.inbox);
  expect(errors).toEqual([]);
});

test('the receipt is a data table with its totals in rows under it', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'cat-updates').click();
  await k(page, 'open-8').click();
  const t = reading(page).locator('.hw-table');
  await expect(t.locator('tbody tr')).toHaveCount(3);
  await expect(t.locator('thead th')).toHaveCount(3);
  await expect(t.locator('tfoot tr')).toHaveCount(4);
  await expect(t.locator('tfoot tr[data-total="true"] th')).toHaveText(AR.receipt.total);
  expect(errors).toEqual([]);
});

test('at phone width every shell puts the folders in the drawer, and nothing sticks out sideways', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  const seen = [];
  for (const shell of ['webshell-calm', 'webshell-pro', 'webshell-simple', 'webshell-team']) {
    await choose(page, 'web-shell', shell);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('mail'));
      await expect(scene(page, '.ml-side')).toBeHidden();
      seen.push([shell, lang, 'list', await sideways(page)]);
      await k(page, 'fold').click();
      await expect(scene(page, '.ml-drawer')).toBeVisible();
      seen.push([shell, lang, 'drawer', await sideways(page)]);
      await k(page, 'd-f-starred').click();
      await expect(scene(page, '.ml-drawer')).toHaveCount(0);
      await k(page, 'fold').click();
      await k(page, 'd-f-inbox').click();
      await k(page, 'open-1').click();
      await expect(reading(page)).toBeVisible();
      seen.push([shell, lang, 'reading', await sideways(page)]);
      await k(page, 'r-back').click();
      await k(page, 'acct').click();
      if (await k(page, 'acct-offline').count()) {
        await k(page, 'acct-offline').click();
        await expect(scene(page, '.wa-offline')).toBeVisible();
        seen.push([shell, lang, 'offline', await sideways(page)]);
      } else await page.keyboard.press('Escape');
    }
  }
  expect(seen.filter((s) => s[3] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

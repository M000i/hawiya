// The team chat example works like a real chat web app (owner's request, 2026-11-30: five examples per project type,
// «an experience close to 100%»; picker/scenes/chat.js): Enter sends and Shift+Enter breaks the line, someone types and
// answers, @ and / open their lists (arrows and Enter pick), /poll makes a poll whose votes count, reactions toggle,
// a thread takes a reply, ArrowUp edits the last message, delete asks first, the assistant answers, opening a channel
// clears its unread count, a new channel's name is checked, the channel browser joins, search jumps to a message,
// the huddle bar runs a clock, a file uploads; on a phone the side column comes first and a conversation pushes over
// it; both languages; every state opened fits a phone's preview, without console errors.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/chat.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.chat.text;
const AR = TEXT.ar;
const EN = TEXT.en;
const U = AR.ui;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
// The example is opened like a user would: the project type first, then its key.
async function open(page, lang, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
  await page.locator('#project-type').selectOption('web-app');
  await page.locator('[data-preview-scene="chat"]').click();
  await expect(scene(page).locator('.ch-app')).toBeVisible();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const row = (page, id) => scene(page).locator(`.ch-msgs [data-msg="${id}"]`);
const lastMsg = (page) => scene(page).locator('.ch-msgs .ch-msg').last();
const toast = (page) => scene(page).locator('.wa-toast');
const options = (page) => scene(page).locator('.ch-ac [role="option"]');
const panel = (page) => scene(page).locator('.ch-panel');
// The plural forms the example uses, with Latin digits (the default identity's).
const plural = (forms, n, lang = 'ar') => {
  const r = new Intl.PluralRules(lang).select(n);
  return (forms[r] || forms.other).replace('{n}', String(n));
};
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const r0 = wrap.getBoundingClientRect();
    let out = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (!r.width) return;
      // Content inside a box that clips it (a pane with its own scroll) is measured where it can be seen.
      let l = r.left;
      let rt = r.right;
      for (let up = n.parentElement; up && up !== wrap; up = up.parentElement) {
        if (getComputedStyle(up).overflowX !== 'visible') {
          const b = up.getBoundingClientRect();
          l = Math.max(l, b.left);
          rt = Math.min(rt, b.right);
        }
      }
      if (rt <= l) return;
      out = Math.max(out, r0.left - l, rt - r0.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(out), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });

test('Enter sends, Shift+Enter breaks the line, then someone types and answers', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'conv-launch')).toHaveAttribute('aria-current', 'page');
  await k(page, 'composer').click();
  await page.keyboard.type('صباح الخير');
  await page.keyboard.press('Shift+Enter');
  await page.keyboard.type('سطر ثان');
  await expect(k(page, 'composer')).toHaveValue('صباح الخير\nسطر ثان');
  await page.keyboard.press('Enter');
  await expect(k(page, 'composer')).toHaveValue('');
  await expect(k(page, 'composer')).toBeFocused();
  await expect
    .poll(() =>
      lastMsg(page)
        .locator('.ch-text p')
        .evaluate((n) => n.textContent)
    )
    .toBe('صباح الخير\nسطر ثان');
  await expect(lastMsg(page)).toContainText(AR.people[0][0]);
  // Faisal types, then answers.
  await expect(scene(page).locator('.ch-typing')).toContainText(AR.people[1][4], { timeout: 5000 });
  await expect(lastMsg(page)).toContainText(AR.replies[0], { timeout: 7000 });
  await expect(lastMsg(page)).toContainText(AR.people[1][0]);
  await expect(scene(page).locator('.ch-typing')).toHaveText('');
  expect(errors).toEqual([]);
});

test('@ lists people and / lists commands: arrows and Enter pick; /poll makes a poll whose votes count', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'composer').click();
  await page.keyboard.type('@');
  await expect(options(page)).toHaveCount(7);
  await page.keyboard.type('ف');
  await expect(options(page)).toHaveCount(2);
  await expect(options(page).first()).toHaveAttribute('aria-selected', 'true');
  await expect(options(page).first()).toContainText(AR.people[1][0]);
  await page.keyboard.press('ArrowDown');
  await expect(options(page).nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'composer')).toHaveAttribute('aria-activedescendant', 'ch-ac-1');
  await page.keyboard.press('ArrowUp');
  await expect(options(page).first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(options(page)).toHaveCount(0);
  await expect(k(page, 'composer')).toHaveValue('@فيصل ');
  await page.keyboard.type('هل راجعت الإصلاح؟');
  await page.keyboard.press('Enter');
  await expect(lastMsg(page).locator('.ch-mention')).toHaveText('@فيصل');
  // A command, then the poll dialog checks its fields.
  await page.keyboard.type('/po');
  await expect(options(page)).toHaveCount(1);
  await expect(options(page).first()).toContainText('/poll');
  await page.keyboard.press('Enter');
  await expect(k(page, 'composer')).toHaveValue('/poll ');
  await page.keyboard.type('أين نتغدى؟');
  await page.keyboard.press('Enter');
  await expect(scene(page).locator('.ch-modal[role="dialog"]')).toBeVisible();
  await expect(k(page, 'pq')).toHaveValue('أين نتغدى؟');
  await expect(k(page, 'po-0')).toBeFocused();
  await k(page, 'p-create').click();
  await expect(scene(page).locator('.ch-modal')).toContainText(U.pollErrors.o);
  await k(page, 'po-0').fill('في المكتب');
  await k(page, 'po-1').fill('في المطعم');
  await k(page, 'po-add').click();
  await expect(k(page, 'po-2')).toBeFocused();
  await k(page, 'po-2').fill('لاحقًا');
  await k(page, 'p-create').click();
  await expect(scene(page).locator('.ch-modal')).toHaveCount(0);
  const poll = scene(page).locator('.ch-poll').filter({ hasText: 'أين نتغدى؟' });
  await expect(poll.locator('.ch-vote')).toHaveCount(3);
  await expect(poll.locator('.ch-poll-foot')).toHaveText(plural(AR.plural.votes, 0));
  await poll.locator('.ch-vote').nth(1).click();
  await expect(poll.locator('.ch-vote').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(poll.locator('.ch-vote').nth(1).locator('.ch-vote-n')).toHaveText('1');
  await expect(poll.locator('.ch-poll-foot')).toHaveText(plural(AR.plural.votes, 1) + ' · ' + U.yourVote);
  await poll.locator('.ch-vote').nth(0).click();
  await expect(poll.locator('.ch-vote').nth(0).locator('.ch-vote-n')).toHaveText('1');
  await expect(poll.locator('.ch-vote').nth(1).locator('.ch-vote-n')).toHaveText('0');
  await expect(poll.locator('.ch-vote').nth(1)).toHaveAttribute('aria-pressed', 'false');
  await poll.locator('.ch-vote').nth(0).click();
  await expect(poll.locator('.ch-poll-foot')).toHaveText(plural(AR.plural.votes, 0));
  // The team's own poll counts a fourth vote.
  await k(page, 'vote-7-2').click();
  await expect(k(page, 'vote-7-2').locator('.ch-vote-n')).toHaveText('1');
  await expect(row(page, 7).locator('.ch-poll-foot')).toContainText(plural(AR.plural.votes, 4));
  expect(errors).toEqual([]);
});

test('reactions toggle, a thread takes a reply, ArrowUp edits the last message, delete asks first', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'rx-2-up')).toHaveText('3');
  await k(page, 'rx-2-up').click();
  await expect(k(page, 'rx-2-up')).toHaveText('4');
  await expect(k(page, 'rx-2-up')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'rx-2-up').click();
  await expect(k(page, 'rx-2-up')).toHaveText('3');
  await expect(k(page, 'rx-2-up')).toHaveAttribute('aria-pressed', 'false');
  await row(page, 2).hover();
  await k(page, 'react-2').click();
  await expect(k(page, 'pick-2-up')).toBeFocused();
  await k(page, 'pick-2-star').click();
  await expect(k(page, 'rx-2-star')).toHaveText('1');
  await expect(k(page, 'rx-2-star')).toHaveAttribute('aria-pressed', 'true');
  // A thread.
  await expect(k(page, 'thread-2').locator('strong')).toHaveText(plural(AR.plural.replies, 2));
  await k(page, 'thread-2').click();
  await expect(panel(page)).toBeVisible();
  await expect(k(page, 'thread-input')).toBeFocused();
  await page.keyboard.type('موافق، نضيفه.');
  await page.keyboard.press('Enter');
  await expect(panel(page).locator('.ch-sepline')).toHaveText(plural(AR.plural.replies, 3));
  await expect(panel(page)).toContainText('موافق، نضيفه.');
  await expect(k(page, 'thread-2').locator('strong')).toHaveText(plural(AR.plural.replies, 3));
  await page.keyboard.press('Escape');
  await expect(panel(page)).toHaveCount(0);
  // Edit the last message with ArrowUp.
  await k(page, 'composer').click();
  await page.keyboard.type('رسالة للتعديل');
  await page.keyboard.press('Enter');
  await expect(k(page, 'composer')).toHaveValue('');
  await page.keyboard.press('ArrowUp');
  await expect(k(page, 'edit-input')).toBeFocused();
  await expect(k(page, 'edit-input')).toHaveValue('رسالة للتعديل');
  await k(page, 'edit-input').fill('رسالة بعد التعديل');
  await page.keyboard.press('Enter');
  const mine = scene(page).locator('.ch-msgs .ch-msg').filter({ hasText: 'رسالة بعد التعديل' });
  await expect(mine).toContainText(U.edited);
  await expect(k(page, 'edit-input')).toHaveCount(0);
  // Delete: a confirmation first.
  const id = await mine.getAttribute('data-msg');
  await mine.hover();
  await k(page, 'more-' + id).click();
  await k(page, 'mm-del-' + id).click();
  await expect(scene(page).locator('[role="alertdialog"]')).toBeVisible();
  await expect(k(page, 'dlg-cancel')).toBeFocused();
  await k(page, 'dlg-cancel').click();
  await expect(mine).toHaveCount(1);
  await mine.hover();
  await k(page, 'more-' + id).click();
  await k(page, 'mm-del-' + id).click();
  await k(page, 'del-yes').click();
  await expect(mine).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.deleted);
  expect(errors).toEqual([]);
});

test('the assistant answers /remind (only you see it) and in its own chat', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'composer').click();
  await page.keyboard.type('/remind مراجعة الشاشات');
  await page.keyboard.press('Enter');
  const eph = scene(page).locator('.ch-msg[data-eph="true"]');
  await expect(eph).toContainText('مراجعة الشاشات', { timeout: 4000 });
  await expect(eph).toContainText(U.onlyYou);
  await expect(eph).toContainText(AR.people[6][0]);
  await k(page, 'conv-dm6').click();
  await expect(scene(page).locator('.ch-head h2')).toContainText(AR.people[6][0]);
  await k(page, 'composer').fill('مرحبًا');
  await k(page, 'composer').press('Enter');
  await expect(scene(page).locator('.ch-typing')).toContainText(AR.people[6][4], { timeout: 5000 });
  await expect(lastMsg(page)).toContainText(AR.bot.hello.slice(0, 20), { timeout: 7000 });
  expect(errors).toEqual([]);
});

test('opening a channel clears its unread count; notifications; a new channel checks its name; the browser joins', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'conv-design').locator('.ch-badge')).toHaveText('3');
  await expect(k(page, 'conv-design')).toHaveAttribute('data-unread', 'true');
  await expect(k(page, 'nav-mentions').locator('.ch-badge')).toHaveText('1');
  await k(page, 'conv-design').click();
  await expect(k(page, 'conv-design')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'conv-design').locator('.ch-badge')).toHaveCount(0);
  await expect(k(page, 'conv-design')).not.toHaveAttribute('data-unread', 'true');
  await expect(k(page, 'nav-mentions').locator('.ch-badge')).toHaveCount(0);
  await expect(scene(page).locator('.ch-newline')).toHaveText(U.newMessages);
  await expect(scene(page).locator('.ch-msg[data-mention="true"]')).toContainText('@' + AR.people[0][1]);
  // Notifications for this channel.
  await k(page, 'h-notif').click();
  await expect(k(page, 'notif-all')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'notif-none').click();
  await expect(k(page, 'conv-design')).toHaveAttribute('data-muted', 'true');
  await expect(toast(page)).toContainText(U.notifOpts[2][0]);
  // A new channel: the name is checked.
  await k(page, 'add-ch').click();
  await k(page, 'add-create').click();
  await expect(scene(page).locator('.ch-modal[role="dialog"]')).toBeVisible();
  await expect(k(page, 'cname')).toBeFocused();
  await k(page, 'c-create').click();
  const hint = scene(page).locator('#ch-cname-hint');
  await expect(hint).toHaveText(U.errors.empty);
  await expect(k(page, 'cname')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'cname').fill('خطة الإطلاق');
  await expect(hint).toHaveText(U.errors.space);
  await k(page, 'cname').fill('التصميم');
  await expect(hint).toHaveText(U.errors.taken);
  await k(page, 'cname').fill('خطة-الإطلاق');
  await expect(hint).toHaveText(U.nameHint);
  await expect(k(page, 'cname')).not.toHaveAttribute('aria-invalid', 'true');
  await k(page, 'cpriv').click();
  await expect(k(page, 'cpriv')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'c-create').click();
  await expect(scene(page).locator('.ch-modal')).toHaveCount(0);
  await expect(k(page, 'conv-new1')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page).locator('.ch-head h2')).toContainText('خطة-الإطلاق');
  await expect(scene(page).locator('.ch-intro h3')).toHaveText(U.beginning.replace('{name}', '#خطة-الإطلاق'));
  await expect(toast(page)).toContainText('#خطة-الإطلاق');
  // The channel browser: search, join, open.
  await k(page, 'more-channels').click();
  await k(page, 'bq').fill('العملاء');
  await expect(scene(page).locator('.ch-brow')).toHaveCount(1);
  await k(page, 'bjoin-clients').click();
  await expect(k(page, 'bopen-clients')).toBeFocused();
  await k(page, 'bopen-clients').click();
  await expect(k(page, 'conv-clients')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page).locator('.ch-sys').last()).toContainText(U.sys.joined);
  expect(errors).toEqual([]);
});

test('search with filters: a result opens its conversation and lights the message up', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  // The search key opens the palette (the identity's web app shell has one): what is typed, then Enter, searches
  // the messages.
  await k(page, 'find').click();
  await expect(k(page, 'wa-pal-q')).toBeFocused();
  await page.keyboard.type('الكبسة');
  await expect(scene(page).locator('.wa-option').first()).toContainText(U.searchFor.replace('{q}', 'الكبسة'));
  await page.keyboard.press('Enter');
  await expect(k(page, 'sq')).toHaveValue('الكبسة');
  await expect(scene(page).locator('.ch-res')).toHaveCount(1);
  await expect(scene(page).locator('.ch-res-count')).toHaveText(plural(AR.plural.results, 1));
  await expect(k(page, 'res-14').locator('mark')).toHaveText('الكبسة');
  await k(page, 'res-14').click();
  await expect(k(page, 'conv-general')).toHaveAttribute('aria-current', 'page');
  await expect(row(page, 14)).toHaveAttribute('data-flash', 'true');
  const pane = await scene(page).locator('.ch-msgs').boundingBox();
  const msg = await row(page, 14).boundingBox();
  expect(msg.y).toBeGreaterThanOrEqual(pane.y - 1);
  expect(msg.y).toBeLessThan(pane.y + pane.height);
  // Filters: has a file, from Reem, in #design.
  await k(page, 'find').click();
  await page.keyboard.press('Enter');
  await expect(k(page, 'sq')).toBeFocused();
  await k(page, 'sf-has').selectOption('1');
  await expect(scene(page).locator('.ch-res')).toHaveCount(3);
  await k(page, 'sf-from').selectOption('2');
  await expect(scene(page).locator('.ch-res')).toHaveCount(3);
  await k(page, 'sf-in').selectOption('design');
  await expect(scene(page).locator('.ch-res')).toHaveCount(1);
  await expect(k(page, 'res-9')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'sq')).toHaveCount(0);
  await expect(k(page, 'composer')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a huddle starts a bar with a running clock; a file uploads with its progress and is sent', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'h-huddle').click();
  const bar = scene(page).locator('.ch-huddle');
  await expect(bar).toBeVisible();
  await expect(k(page, 'h-huddle')).toHaveAttribute('aria-pressed', 'true');
  await expect(bar.locator('.ch-clock')).toHaveText('0:01', { timeout: 3000 });
  await expect(bar).toContainText(AR.people[1][1], { timeout: 5000 });
  await k(page, 'hd-mic').click();
  await expect(k(page, 'hd-mic')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'hd-leave').click();
  await expect(bar).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.huddleEnd.split('{')[0].trim());
  // Upload a file.
  await k(page, 'attach').click();
  await k(page, 'up-0').click();
  await expect(scene(page).locator('.ch-up [role="progressbar"]')).toHaveAttribute('aria-valuenow', '100', {
    timeout: 5000
  });
  await expect(scene(page).locator('.ch-up')).toContainText(U.uploaded);
  await expect(k(page, 'send')).toBeEnabled();
  await k(page, 'send').click();
  await expect(scene(page).locator('.ch-up')).toHaveCount(0);
  await expect(lastMsg(page).locator('.ch-file')).toContainText('masar-brief.pdf');
  expect(errors).toEqual([]);
});

test('on a phone the side column comes first, and a conversation pushes over it with a back key', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  await expect(scene(page).locator('.ch-side')).toBeVisible();
  await expect(scene(page).locator('.ch-main')).toBeHidden();
  await k(page, 'conv-design').click();
  await expect(scene(page).locator('.ch-main')).toBeVisible();
  await expect(scene(page).locator('.ch-side')).toBeHidden();
  await expect(k(page, 'back')).toBeVisible();
  await k(page, 'back').click();
  await expect(scene(page).locator('.ch-side')).toBeVisible();
  await expect(scene(page).locator('.ch-main')).toBeHidden();
  await expect(k(page, 'conv-design')).toBeFocused();
  // A thread covers the screen and closes back to the conversation.
  await k(page, 'conv-random').click();
  await k(page, 'thread-20').click();
  await expect(panel(page)).toBeVisible();
  const p = await panel(page).boundingBox();
  const s = await scene(page).locator('.ch-app').boundingBox();
  expect(Math.round(p.width)).toBe(Math.round(s.width));
  await k(page, 'panel-close').click();
  await expect(panel(page)).toHaveCount(0);
  await expect(scene(page).locator('.ch-main')).toBeVisible();
  expect(errors).toEqual([]);
});

test('English, and what the user did survives a language switch', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await expect(k(page, 'conv-launch')).toContainText(EN.channels.launch[0]);
  await expect(k(page, 'thread-2').locator('strong')).toHaveText(plural(EN.plural.replies, 2, 'en'));
  await expect(k(page, 'composer')).toHaveAttribute('placeholder', 'Message #masar-launch');
  await expect(scene(page).locator('.ch-head .ch-topic')).toHaveText(EN.channels.launch[1]);
  await k(page, 'rx-2-up').click();
  await k(page, 'composer').fill('Hello team');
  await k(page, 'composer').press('Enter');
  await expect(lastMsg(page)).toContainText(EN.replies[0], { timeout: 7000 });
  await page.locator('[data-preview-lang="ar"]').click();
  await expect(k(page, 'rx-2-up')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'conv-launch')).toContainText(AR.channels.launch[0]);
  await expect(lastMsg(page)).toContainText(AR.replies[0]);
  await expect(scene(page).locator('.ch-msgs')).toContainText('Hello team');
  expect(errors).toEqual([]);
});

test('at 375 px every state opened fits, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('chat'));
    await check(lang + ' list');
    await k(page, 'ws').click();
    await check(lang + ' workspace menu');
    await page.keyboard.press('Escape');
    await k(page, 'me').click();
    await check(lang + ' account menu');
    await page.keyboard.press('Escape');
    await k(page, 'add-ch').click();
    await check(lang + ' add menu');
    await k(page, 'add-create').click();
    await k(page, 'c-create').click();
    await check(lang + ' create with an error');
    await page.keyboard.press('Escape');
    await k(page, 'more-channels').click();
    await check(lang + ' browser');
    await page.keyboard.press('Escape');
    await k(page, 'conv-launch').click();
    await check(lang + ' conversation');
    await k(page, 'h-notif').click();
    await check(lang + ' notifications');
    await page.keyboard.press('Escape');
    await k(page, 'h-members').click();
    await check(lang + ' members');
    await page.keyboard.press('Escape');
    await k(page, 'h-pins').click();
    await check(lang + ' pins');
    await page.keyboard.press('Escape');
    await k(page, 'thread-2').click();
    await check(lang + ' thread');
    await page.keyboard.press('Escape');
    await row(page, 8).hover();
    await k(page, 'more-8').click();
    await check(lang + ' message menu');
    await page.keyboard.press('Escape');
    await row(page, 8).hover();
    await k(page, 'react-8').click();
    await check(lang + ' reaction picker');
    await page.keyboard.press('Escape');
    await k(page, 'rxadd-2').click();
    await check(lang + ' reaction picker in the row');
    await page.keyboard.press('Escape');
    await k(page, 'composer').click();
    await page.keyboard.type('@');
    await check(lang + ' people list');
    await page.keyboard.press('Escape');
    await k(page, 'composer').fill('');
    await page.keyboard.type('/');
    await check(lang + ' commands list');
    await page.keyboard.press('Escape');
    await k(page, 'composer').fill('');
    await k(page, 'attach').click();
    await check(lang + ' attach menu');
    await k(page, 'up-2').click();
    await check(lang + ' upload');
    await k(page, 'up-remove').click();
    await k(page, 'h-huddle').click();
    await check(lang + ' huddle');
    await k(page, 'hd-leave').click();
    await k(page, 'composer').fill('Test');
    await k(page, 'composer').press('Enter');
    await k(page, 'composer').press('ArrowUp');
    await check(lang + ' editing');
    await page.keyboard.press('Escape');
    const mine = scene(page).locator('.ch-msgs .ch-msg').filter({ hasText: 'Test' }).last();
    const id = await mine.getAttribute('data-msg');
    await mine.hover();
    await k(page, 'more-' + id).click();
    await k(page, 'mm-del-' + id).click();
    await check(lang + ' delete');
    await page.keyboard.press('Escape');
    await k(page, 'composer').fill('/poll');
    await k(page, 'composer').press('Enter');
    await expect(k(page, 'composer')).toHaveValue('/poll ');
    await k(page, 'composer').press('Enter');
    await k(page, 'p-create').click();
    await check(lang + ' poll with errors');
    await page.keyboard.press('Escape');
    await k(page, 'back').click();
    await k(page, 'find').click();
    await page.keyboard.type(lang === 'ar' ? 'مسار' : 'Masar');
    await check(lang + ' palette');
    await page.keyboard.press('Enter');
    await check(lang + ' search');
    await page.keyboard.press('Escape');
    await expect(scene(page).locator('.ch-side')).toBeVisible();
    await k(page, 'nav-mentions').click();
    await check(lang + ' mentions');
    await k(page, 'back').click();
    await k(page, 'nav-threads').click();
    await check(lang + ' threads');
    await k(page, 'back').click();
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

// Add-ons batch 7, part A2: the example keeps its own frame and follows the identity's web app shell (ctx.shell) for
// the palette, the shortcuts, the messages, offline, the side column's rail and the density.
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
const app = (page) => scene(page).locator('.ch-app');

test('the calm office shell: Ctrl+K opens the palette to jump to a conversation, «?» and the workspace menu list the keys', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(app(page)).toHaveAttribute('data-sidebar', 'collapsible');
  await k(page, 'composer').click();
  await page.keyboard.press('Control+k');
  await expect(k(page, 'wa-pal-q')).toBeFocused();
  await expect(scene(page).locator('[data-command="go-design"]')).toBeVisible();
  await page.keyboard.type(AR.channels.design[0]);
  await scene(page).locator('[data-command="go-design"]').click();
  await expect(k(page, 'conv-design')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page).locator('.wa-palette')).toHaveCount(0);
  // «?» away from a field: the example's keys, the palette's, not the old search line.
  await k(page, 'conv-general').focus();
  await page.keyboard.press('?');
  const keys = scene(page).locator('[data-k="wa-keys"]');
  await expect(keys).toBeVisible();
  await expect(keys).toContainText(U.keyList[1][1]);
  await expect(keys).not.toContainText(U.keyList[0][1]);
  await page.keyboard.press('Escape');
  await expect(keys).toHaveCount(0);
  await expect(k(page, 'conv-general')).toBeFocused();
  await k(page, 'ws').click();
  await k(page, 'ws-keys').click();
  await expect(keys).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'ws')).toBeFocused();
  // Typing «?» in the composer stays text.
  await k(page, 'composer').fill('');
  await k(page, 'composer').press('?');
  await expect(keys).toHaveCount(0);
  await expect(k(page, 'composer')).toHaveValue('?');
  expect(errors).toEqual([]);
});

test('compact for pros: a rail of marks, tighter rows, and messages written offline wait until back online', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'web-shell', 'webshell-pro');
  await expect(app(page)).toHaveAttribute('data-sidebar', 'rail');
  await expect(app(page)).toHaveAttribute('data-density', 'compact');
  const side = await scene(page).locator('.ch-side').boundingBox();
  expect(side.width).toBeLessThan(80);
  await expect(k(page, 'conv-general').locator('.ch-item-name')).toBeHidden();
  await expect(k(page, 'conv-general')).toHaveAttribute('title', AR.channels.general[0]);
  await k(page, 'conv-general').click();
  await expect(k(page, 'conv-general')).toHaveAttribute('aria-current', 'page');
  // Offline: the banner, a message waits (no one answers), then goes.
  await k(page, 'me').click();
  await k(page, 'me-offline').click();
  await expect(scene(page).locator('.wa-offline')).toBeVisible();
  await k(page, 'composer').fill('مرحبا');
  await k(page, 'composer').press('Enter');
  await expect(lastMsg(page).locator('[data-wait="true"]')).toHaveText(new RegExp(U.waitSend));
  await expect(scene(page).locator('.wa-offline')).toContainText('1');
  await k(page, 'me').click();
  await expect(k(page, 'me-offline')).toHaveText(U.online);
  await k(page, 'me-offline').click();
  await expect(scene(page).locator('.wa-offline')).toHaveCount(0);
  await expect(scene(page).locator('[data-wait="true"]')).toHaveCount(0);
  await expect(toast(page)).toContainText('1');
  expect(errors).toEqual([]);
});

test('simple: no palette (the search key and Ctrl+K open the search), no shortcuts, no offline item', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await choose(page, 'web-shell', 'webshell-simple');
  await expect(app(page)).toHaveAttribute('data-topbar', 'minimal');
  // Minimal: the search is a key with its icon alone.
  expect((await k(page, 'find').boundingBox()).width).toBeLessThan(48);
  await k(page, 'find').click();
  await expect(k(page, 'sq')).toBeFocused();
  await expect(scene(page).locator('.wa-palette')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await k(page, 'composer').click();
  await page.keyboard.press('Control+k');
  await expect(k(page, 'sq')).toBeFocused();
  await page.keyboard.press('Escape');
  await k(page, 'conv-general').focus();
  await page.keyboard.press('?');
  await expect(scene(page).locator('[data-k="wa-keys"]')).toHaveCount(0);
  await k(page, 'ws').click();
  await expect(k(page, 'ws-keys')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await k(page, 'me').click();
  await expect(k(page, 'me-offline')).toHaveCount(0);
  await expect(k(page, 'st-away')).toBeVisible();
  expect(errors).toEqual([]);
});

test('collaborative: breadcrumbs say where the user is, and the full side column stays', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'web-shell', 'webshell-team');
  const crumbs = scene(page).locator('.ch-top .wa-crumbs');
  await expect(crumbs).toContainText(AR.ws[0]);
  await expect(crumbs.locator('[aria-current="page"]')).toContainText(AR.channels.launch[0]);
  await k(page, 'conv-general').click();
  await expect(crumbs.locator('[aria-current="page"]')).toContainText(AR.channels.general[0]);
  await k(page, 'nav-mentions').click();
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(U.mentions);
  await expect(k(page, 'conv-general').locator('.ch-item-name')).toBeVisible();
  await k(page, 'find').click();
  await expect(scene(page).locator('.wa-palette')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'find')).toBeFocused();
  expect(errors).toEqual([]);
});

test('at phone width every shell keeps the list and conversation screens, and nothing sticks out sideways', async ({
  page
}) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  const seen = [];
  for (const shell of ['webshell-calm', 'webshell-pro', 'webshell-simple', 'webshell-team']) {
    await choose(page, 'web-shell', shell);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('chat'));
      await expect(scene(page).locator('.ch-side')).toBeVisible();
      await expect(k(page, 'conv-general').locator('.ch-item-name')).toBeVisible();
      seen.push([shell, lang, 'list', await sideways(page)]);
      await k(page, 'find').click();
      seen.push([shell, lang, 'find', await sideways(page)]);
      await page.keyboard.press('Escape');
      if (shell !== 'webshell-simple') {
        await k(page, 'me').click();
        if (await k(page, 'me-offline').count()) {
          await k(page, 'me-offline').click();
          await expect(scene(page).locator('.wa-offline')).toBeVisible();
          seen.push([shell, lang, 'offline', await sideways(page)]);
        } else await page.keyboard.press('Escape');
      }
      await k(page, 'conv-general').click();
      await expect(scene(page).locator('.ch-main')).toBeVisible();
      await expect(scene(page).locator('.ch-side')).toBeHidden();
      seen.push([shell, lang, 'conversation', await sideways(page)]);
      await k(page, 'back').click();
      await expect(scene(page).locator('.ch-side')).toBeVisible();
    }
  }
  expect(seen.filter((s) => s[3] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

// Emails (catalog plan, phase 7, batch 3): a project type of its own with five examples drawn by the email kit
// (picker/scenes/email-kit.js) in a mail app that belongs to no company: the inbox, then the opened email, on a
// computer or in an iPhone, with the pictures shown or blocked, and a note on why the email works in Gmail, Outlook and
// dark mode. Each is drawn in both languages and both modes with no error and nothing scrolling sideways, at full
// width and in a phone-wide window; the kit's keys and each example's own keys are checked below.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const EXAMPLES = ['email-welcome', 'email-order', 'email-invoice', 'email-reset', 'email-newsletter'];

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
async function open(page, name = 'email-welcome', lang = 'ar', width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('email');
  await page.locator(`[data-preview-scene="${name}"]`).click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
  await expect(scene(page, '.em-scene')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`).first();
const scene = (page, css) => page.locator(`#preview .scene ${css}`).first();
const sideways = (page) =>
  page.evaluate(() => {
    const s = document.getElementById('preview').shadowRoot.querySelector('.scene');
    return s.scrollWidth - s.clientWidth;
  });

for (const name of EXAMPLES) {
  test(`${name}: drawn in the mail app in both languages and modes, on a computer and a phone, with no error and nothing sideways`, async ({
    page
  }) => {
    const errors = watchErrors(page);
    await open(page, name);
    await expect(scene(page, '.em-letter .em-brand')).toBeVisible();
    await expect(scene(page, '.em-letter .hw-btn')).toHaveCount(1);
    expect(await sideways(page)).toBeLessThanOrEqual(1);
    await page.locator('[data-preview-mode="dark"]').click();
    await expect(scene(page, '.em-letter')).toBeVisible();
    await k(page, 'width-phone').click();
    await expect(page.locator('#preview .dv-phone .em-letter')).toHaveCount(1);
    await k(page, 'images').click();
    await expect(scene(page, '.em-scene')).toHaveAttribute('data-images', 'off');
    await page.locator('[data-preview-lang="en"]').click();
    await expect(scene(page, '.em-letter')).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(1);
    await k(page, 'width-desk').click();
    await page.setViewportSize({ width: 375, height: 800 });
    await expect(scene(page, '.em-letter')).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

// The kit: the inbox (the example's email unread, three others), the view keys, «Works in» and the narrow window.
test('the mail app: the inbox opens another email and back; the views; «Works in» names the ready file', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'email-welcome', 'en');
  await expect(page.locator('#preview .em-list .em-row')).toHaveCount(4);
  await expect(k(page, 'row-mail')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'row-mail')).toContainText('Welcome to Nakhla, Sara');
  await expect(k(page, 'row-mail')).toContainText('Your account is ready');
  await expect(k(page, 'row-mail').locator('.em-unread')).toHaveCount(1);
  await k(page, 'row-o2').click();
  await expect(scene(page, '.em-subject')).toHaveText('Trip photos');
  await expect(scene(page, '.em-letter--plain')).toBeVisible();
  await k(page, 'row-mail').click();
  await expect(scene(page, '.em-subject')).toHaveText('Welcome to Nakhla, Sara');
  // The view keys: a radio group (the arrows move), the pictures switch, «Works in» opens and Esc closes it.
  await expect(k(page, 'width-desk')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'width-desk').focus();
  await page.keyboard.press('ArrowRight');
  await expect(k(page, 'width-phone')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'width-phone')).toBeFocused();
  await expect(page.locator('#preview .dv-phone')).toHaveCount(1);
  await k(page, 'back').click();
  await expect(page.locator('#preview .dv-phone .em-phone-title')).toHaveText('Inbox');
  await k(page, 'row-mail').click();
  await expect(page.locator('#preview .dv-phone .em-letter')).toHaveCount(1);
  await k(page, 'width-desk').click();
  await expect(k(page, 'images')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'images').click();
  await expect(k(page, 'images')).toHaveAttribute('aria-checked', 'false');
  await expect(k(page, 'images')).toContainText('Pictures blocked');
  await k(page, 'works').click();
  await expect(k(page, 'works')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#preview .em-works .em-check')).toHaveCount(6);
  await expect(scene(page, '.em-works')).toContainText('Outlook for Windows');
  await expect(scene(page, '.em-works-file')).toContainText('design/email-welcome.html');
  await k(page, 'works-close').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#preview .em-works')).toHaveCount(0);
  // A narrow window: the email alone, with a key back to the inbox.
  await page.setViewportSize({ width: 375, height: 800 });
  await expect(k(page, 'back')).toBeVisible();
  await k(page, 'back').click();
  await expect(page.locator('#preview .em-list')).toBeVisible();
  await expect(scene(page, '.em-reader')).toBeHidden();
  expect(errors).toEqual([]);
});

// The welcome email: the code copies, the main key says where it goes, and unsubscribing takes one step and can be
// undone.
test('email-welcome: the code, the key, and one-step unsubscribe with undo', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'email-welcome', 'ar');
  await expect(scene(page, '.em-h1')).toHaveText('أهلًا بك، سارة');
  await expect(scene(page, '.em-code')).toHaveText('WELCOME10');
  await expect(page.locator('#preview .em-perk')).toHaveCount(3);
  await k(page, 'copy').click();
  await expect(k(page, 'copy')).toContainText('نُسخ الرمز');
  await k(page, 'shop').click();
  await expect(scene(page, '.em-toast')).toContainText('يُفتح المتجر');
  await expect(scene(page, '.em-foot')).toContainText('إلغاء الاشتراك');
  await k(page, 'unsubscribe').click();
  await expect(scene(page, '.em-toast')).toContainText('ألغينا اشتراكك');
  await k(page, 'undo').click();
  await expect(scene(page, '.em-toast')).toContainText('عاد اشتراكك');
  expect(errors).toEqual([]);
});

// The order: one template for every stage (confirmed, on its way, delivered); the delivered one asks for stars.
test('email-order: three stages from one template, the totals with the VAT, and the stars', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'email-order', 'en');
  await expect(page.locator('#preview .em-list .em-row')).toHaveCount(6);
  await expect(scene(page, '.em-subject')).toContainText('NK-48213');
  await expect(page.locator('#preview .em-step--done')).toHaveCount(1);
  await expect(scene(page, '.em-pairs')).toContainText('31.17');
  await k(page, 'track').click();
  await expect(scene(page, '.em-toast')).toBeVisible();
  await k(page, 'row-shipped').click();
  await expect(page.locator('#preview .em-step--done')).toHaveCount(2);
  await k(page, 'row-delivered').click();
  await expect(page.locator('#preview .em-step--done')).toHaveCount(3);
  await k(page, 'star-4').click();
  await expect(scene(page, '.em-letter')).toContainText('You rated your order 4 of 5.');
  expect(errors).toEqual([]);
});

// The invoice: the PDF attached, the VAT worked out of the total, the QR picture; keys say what happens.
test('email-invoice: the attachment, the tax lines and the QR picture', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'email-invoice', 'en');
  await expect(k(page, 'attachment')).toContainText('INV-2026-00482.pdf');
  await expect(scene(page, '.em-letter')).toContainText('300123456700003');
  await expect(scene(page, '.em-letter')).toContainText('207.83');
  await expect(scene(page, '.em-letter')).toContainText('31.17');
  await expect(scene(page, '.em-pic--qr')).toBeVisible();
  await k(page, 'attachment').click();
  await expect(scene(page, '.em-toast')).toContainText('PDF');
  await k(page, 'download').click();
  await expect(scene(page, '.em-toast')).toContainText('downloads');
  expect(errors).toEqual([]);
});

// The newsletter: pictures that say what they show when blocked, two picks to add, and one-step unsubscribe.
test('email-newsletter: blocked pictures keep their words; add to cart; unsubscribe and undo', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'email-newsletter', 'ar');
  await expect(page.locator('#preview .em-letter .em-pic')).toHaveCount(3);
  await k(page, 'images').click();
  await expect(page.locator('#preview .em-letter .em-pic-off').first()).toBeVisible();
  await expect(page.locator('#preview .em-letter .em-pic-off').first()).toContainText('مجلس');
  await k(page, 'add-1').click();
  await expect(scene(page, '.em-toast')).toContainText('أُضيف إلى سلتك');
  await expect(k(page, 'add-1')).toContainText('في السلة');
  await k(page, 'unsubscribe').click();
  await expect(scene(page, '.em-toast')).toContainText('ألغينا اشتراكك');
  await k(page, 'undo').click();
  await expect(scene(page, '.em-toast')).toContainText('عاد اشتراكك');
  expect(errors).toEqual([]);
});

// The password reset: the code copies; «it wasn't me» cancels it in a modal panel that Esc closes, focus going back.
test('email-reset: copy the code; «not me» cancels it in a modal panel', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'email-reset', 'ar');
  await expect(scene(page, '.em-code')).toHaveText('482913');
  await k(page, 'copy').click();
  await expect(k(page, 'copy')).toContainText('نُسخ');
  await k(page, 'not-me').click();
  const dialog = page.locator('#preview [role="dialog"]');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog).toContainText('ألغينا الرمز');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'not-me')).toBeFocused();
  expect(errors).toEqual([]);
});

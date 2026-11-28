// The tool's states (design system "Hawiya Design System", section States; Migration step 7d): a chosen card shows
// a check and an ink edge without moving, an open gallery row turns its chevron, a disabled button says so with a
// quiet fill instead of opacity, and in forced colours a pressed item keeps the system's highlight. Notices, alerts
// and badges (step 7e) say their tone with a fill, an edge and an icon, never a coloured side stripe.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

async function start(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}

const check = (page, selector) =>
  page.locator(selector).evaluate((el) => {
    const disc = getComputedStyle(el, '::before');
    const mark = getComputedStyle(el, '::after');
    const box = el.getBoundingClientRect();
    return {
      disc: disc.content !== 'none' && disc.backgroundColor,
      mark: mark.content !== 'none' && /^url\("data:image\/svg\+xml/.test(mark.maskImage),
      edge: getComputedStyle(el).borderTopColor,
      size: [Math.round(box.width), Math.round(box.height)]
    };
  });

test('a chosen identity card and gallery card show the check and the ink edge, and nothing moves', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await start(page);
  const card = '.identity-card >> nth=1';
  const before = await check(page, card);
  expect(before.disc).toBe(false);
  expect(before.edge).toBe('rgb(226, 226, 226)');
  await page.locator(card).click();
  await page.mouse.move(0, 0);
  const after = await check(page, card);
  expect(after).toEqual({ disc: 'rgb(20, 20, 20)', mark: true, edge: 'rgb(20, 20, 20)', size: before.size });

  await page.locator('[data-element="colors"] > .g-toggle').click();
  await expect(page.locator('#g-panel-colors .g-card[aria-checked="true"]')).toHaveCount(1);
  const g = await check(page, '#g-panel-colors .g-card[aria-checked="true"]');
  expect(g.disc).toBe('rgb(20, 20, 20)');
  expect(g.mark).toBe(true);
});

test('a gallery row turns its chevron over when open, and only its chevron says so', async ({ page }) => {
  await start(page);
  const toggle = page.locator('[data-element="radius"] > .g-toggle');
  const read = () =>
    toggle.evaluate((el) => ({
      rotate: getComputedStyle(el, '::after').rotate,
      mask: /^url\("data:image\/svg\+xml/.test(getComputedStyle(el, '::after').maskImage),
      edge: getComputedStyle(el).borderTopColor
    }));
  const closed = await read();
  expect(closed.mask).toBe(true);
  expect(closed.rotate).toBe('none');
  await toggle.click();
  await page.mouse.move(0, 0);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const open = await read();
  expect(open.rotate).toBe('180deg');
  expect(open.edge).toBe(closed.edge);
});

test('a disabled button keeps readable text on a quiet fill, never opacity', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await start(page);
  await page.locator('#guided-start').click();
  const back = page.locator('#guided-back');
  await expect(back).toBeDisabled();
  expect(
    await back.evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.opacity, cs.color, cs.backgroundColor, cs.borderTopColor, cs.cursor];
    })
  ).toEqual(['1', 'rgb(82, 82, 82)', 'rgb(239, 239, 239)', 'rgb(198, 198, 198)', 'not-allowed']);
  expect(await page.evaluate(() => getComputedStyle(document.body).accentColor)).toBe('rgb(20, 20, 20)');
});

test('notices and alerts carry their tone in a fill, an edge and an icon, never a side stripe (step 7e)', async ({
  page
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await start(page);
  await page.evaluate(() => {
    window.Hawiya.i18n.say(document.getElementById('storage-warning'), 'storage.unavailable');
  });
  await page.locator('[data-element="colors"] > .g-toggle').click();
  await page.locator('[data-contrast-level="AAA"]').click();
  await expect(page.locator('#rules [data-rules-block]')).toBeVisible();
  await page.locator('#export-btn').click();
  await expect(page.locator('#export-status')).toHaveAttribute('data-tone', /.+/);
  const seen = await page.evaluate(() => {
    const look = (el, icon) => {
      const cs = getComputedStyle(el);
      const mark = getComputedStyle(el, icon);
      return {
        edges: new Set([cs.borderTopWidth, cs.borderInlineStartWidth, cs.borderInlineEndWidth]).size,
        fill: cs.backgroundColor,
        icon: /^url\("data:image\/svg\+xml/.test(mark.maskImage)
      };
    };
    return {
      note: look(document.getElementById('fonts-notice'), '::before'),
      warn: look(document.getElementById('storage-warning'), '::before'),
      status: look(document.getElementById('export-status'), '::before'),
      block: {
        ...look(document.querySelector('#rules .r-block'), '::before'),
        icon: /^url/.test(getComputedStyle(document.querySelector('#rules .r-title'), '::before').maskImage)
      }
    };
  });
  for (const [name, v] of Object.entries(seen)) {
    expect(v.edges, name).toBe(1);
    expect(v.icon, name).toBe(true);
  }
  expect(seen.note.fill).toBe('rgb(255, 255, 255)'); // a neutral fact keeps the surface
  expect(seen.warn.fill).toBe('rgb(254, 243, 199)'); // warning-soft
  expect(seen.block.fill).toBe('rgb(254, 226, 226)'); // danger-soft
});

test('«best fit» is a success badge, never the ink that means «chosen»', async ({ page }) => {
  await start(page);
  const fill = await page.evaluate(() => {
    const b = document.createElement('span');
    b.className = 'identity-best';
    document.body.appendChild(b);
    return [
      getComputedStyle(b).backgroundColor,
      getComputedStyle(document.querySelector('.export-btn')).backgroundColor
    ];
  });
  expect(fill[0]).not.toBe(fill[1]);
  expect(fill[0]).toBe('rgb(220, 252, 231)'); // success-soft
});

test('in forced colours a pressed segment and a chosen card keep the system highlight', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await start(page);
  await page.locator('.identity-card >> nth=0').click();
  const seen = await page.evaluate(() => {
    const pressed = document.querySelector('.seg button[aria-checked="true"]');
    const other = document.querySelector('.seg button[aria-checked="false"]');
    const card = document.querySelector('.identity-card[aria-checked="true"]');
    return {
      pressed: getComputedStyle(pressed).backgroundColor,
      other: getComputedStyle(other).backgroundColor,
      disc: getComputedStyle(card, '::before').backgroundColor,
      highlight: (() => {
        const probe = document.createElement('span');
        probe.style.backgroundColor = 'Highlight';
        probe.style.forcedColorAdjust = 'none';
        document.body.appendChild(probe);
        const c = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return c;
      })()
    };
  });
  expect(seen.pressed).toBe(seen.highlight);
  expect(seen.disc).toBe(seen.highlight);
  expect(seen.other).not.toBe(seen.highlight);
});

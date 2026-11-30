// The Stage design (2026-11-30) shows one panel of choices at a time, picked from the dock, and keeps the
// description and the export in a sheet (picker/js/ui/dock.js). A user reaches a control by pressing its tab first.
// These tests are about the controls themselves, so every locator action and assertion made through this module
// first opens the panel (or the sheet) that holds its element, the way that press would; an element outside an
// open sheet closes it, as it would cover the page. The dock and the sheet themselves are tested in dock.spec.js,
// which uses the plain test runner.
'use strict';
const base = require('@playwright/test');

const ACTIONS = [
  'click',
  'dblclick',
  'fill',
  'clear',
  'check',
  'uncheck',
  'setChecked',
  'press',
  'pressSequentially',
  'type',
  'selectOption',
  'focus',
  'hover',
  'tap',
  'boundingBox',
  'scrollIntoViewIfNeeded',
  'selectText',
  'screenshot',
  'isVisible',
  'isHidden',
  '_expect'
];
let patched = false;

function patch(proto) {
  const { evaluate, count, first } = proto;
  async function reveal(locator) {
    try {
      if ((await count.call(locator)) === 0) return;
      await evaluate.call(first.call(locator), (el) => {
        const H = window.Hawiya;
        if (!H || !H.dock) return;
        const sheet = document.getElementById('sheet');
        const inSheet = !!(sheet && sheet.contains(el));
        // (The page itself, or anything else that holds the sheet, leaves it as it is.)
        if (sheet && !el.contains(sheet) && inSheet === sheet.hidden) H.dock.sheet(inSheet, true);
        const panel = el.closest('.tray-panel');
        if (panel && panel.hidden) H.dock.show(panel.getAttribute('data-panel'));
      });
    } catch (e) {
      /* the page is navigating or closed: the action itself reports it */
    }
  }
  for (const name of ACTIONS) {
    const original = proto[name];
    if (typeof original !== 'function') continue;
    proto[name] = async function (...args) {
      await reveal(this);
      return original.apply(this, args);
    };
  }
}

// Once per worker, before any test (also those that open their own contexts from the browser).
const test = base.test.extend({
  stageAdapter: [
    async ({ browser }, use) => {
      if (!patched) {
        const context = await browser.newContext();
        const page = await context.newPage();
        patch(Object.getPrototypeOf(page.locator('html')));
        patched = true;
        await context.close();
      }
      await use();
    },
    { scope: 'worker', auto: true }
  ]
});

module.exports = { test, expect: base.expect };

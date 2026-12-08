// The welcome question (welcome.js, 2026-11-30) asks the project type on the first visit, in a modal dialog over the
// page. These tests are about the page behind it, so every page opened in a worker that loads this module starts as
// a returning visitor's: the welcome is marked as answered before the page's scripts start (see answered()). A page whose address asks
// for it (…/index.html?welcome) is left alone: welcome.spec.js tests the question itself that way.
//
// The Stage design (2026-11-30) shows one panel of choices at a time, picked from the dock, and keeps the
// description and the export in a sheet (picker/js/ui/dock.js). Guided and saved views open from Identity.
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

// The mark is set when the HTML has been read (DOMContentLoaded), not at once: an init script runs as the document is
// created, and on a page opened as a file (file://) Chrome under heavy load can then hand it a local storage of its
// own, empty and apart from the page's real one. The page, and its scripts after it, would then start without the
// draft it saved before a reload (2026-12-08: about 1 in 20 reloads with 10 workers; none over http, none when the
// storage is first touched at DOMContentLoaded). This listener is added before any of the page's own, so the mark is
// in place before state.js and welcome.js start, which both wait for DOMContentLoaded.
function answered() {
  document.addEventListener('DOMContentLoaded', () => {
    try {
      if (!/[?&]welcome(?:[=&]|$)/.test(location.search) && !localStorage.getItem('hawiya.welcome'))
        localStorage.setItem('hawiya.welcome', 'answered');
    } catch (e) {
      /* a page without storage (about:blank) */
    }
  });
}

// Every page a context opens (the test's own page, browser.newPage(), persistent contexts) gets the mark.
function patchContexts(proto) {
  const { newPage, addInitScript } = proto;
  const marked = new WeakSet();
  proto.newPage = async function (...args) {
    if (!marked.has(this)) {
      marked.add(this);
      await addInitScript.call(this, answered);
    }
    return newPage.apply(this, args);
  };
}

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
        const identityView = el.closest('[data-identity-view]');
        const catalogView = el.closest('#system-catalog-view');
        if (identityView && (identityView.hidden || panel.hidden)) {
          const view = identityView.getAttribute('data-identity-view');
          H.dock.show(view === 'presets' ? 'identities' : view);
        } else if (panel && (panel.hidden || (catalogView && catalogView.hidden))) {
          H.dock.show(panel.getAttribute('data-panel'));
        }
        const entry = el.closest('#element-list [data-element]');
        if (entry && entry.hidden && H.catalog) H.catalog.showElement(entry.dataset.element);
      });
    } catch (e) {
      /* the page is navigating or closed: the action itself reports it */
    }
  }
  // The examples load when they are first shown (scene-loader.js): after a press, wait until the preview is no longer
  // busy loading one, so a test reads the example it asked for, as a person would see it once it is there.
  async function settle(locator) {
    try {
      await locator.page().evaluate(
        () =>
          new Promise((done) => {
            const p = document.getElementById('preview');
            if (!p || !p.hasAttribute('aria-busy')) return done();
            const watch = new MutationObserver(() => {
              if (!p.hasAttribute('aria-busy')) {
                watch.disconnect();
                done();
              }
            });
            watch.observe(p, { attributes: true, attributeFilter: ['aria-busy'] });
            setTimeout(done, 10000);
          })
      );
    } catch (e) {
      /* the page is navigating or closed: the next step reports it */
    }
  }
  const PRESSES = new Set(['click', 'dblclick', 'press', 'selectOption', 'tap', 'check', 'uncheck', 'setChecked']);
  for (const name of ACTIONS) {
    const original = proto[name];
    if (typeof original !== 'function') continue;
    proto[name] = async function (...args) {
      await reveal(this);
      const result = await original.apply(this, args);
      if (PRESSES.has(name)) await settle(this);
      return result;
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
        patchContexts(Object.getPrototypeOf(context));
        patched = true;
        await context.close();
      }
      await use();
    },
    { scope: 'worker', auto: true }
  ]
});

// Gallery controls are rendered only after opening the entry and loading its templates.
async function mediumRadius(page) {
  await page.evaluate(async () => {
    const H = window.Hawiya;
    H.dock.show('advanced');
    await H.gallery.open('radius');
  });
  return page.locator('#g-radius-md');
}

module.exports = { test, expect: base.expect, mediumRadius };

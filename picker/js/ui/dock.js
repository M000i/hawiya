/*
 * The Stage design (owner's choice, 2026-11-30): the dock, its panels, the stage's light and the description sheet.
 * Browser: window.Hawiya.dock. Loads after state.js, app.js and project-type.js.
 *
 * The dock picks one panel at a time: ready identities, color, font, corners, every part, guided questions,
 * or saved identities. On a wide screen it sits above the tools; on a narrow screen it floats at the bottom.
 * The first four tabs carry the current value under their name.
 *   - keyboard: one Tab stop; the arrows move between tabs and open them (ArrowLeft is next on a right-to-left
 *     page), Home and End go to the first and the last;
 *   - the stage's floor light takes the identity's primary color, and the caption its name;
 *   - «Describe your choices» in the bar opens the sheet with the description and the export; the close key or
 *     Esc closes it and the focus goes back to the key that opened it.
 *
 *   dock.show(name)   opens that panel (other modules call it before moving the focus into a panel)
 *   dock.current()    the open panel's name
 *   dock.sheet(on [, quiet])   opens or closes the description sheet; quiet leaves the focus where it is
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var tabs = [];
  var els = {};
  var open = 'identities';

  function panelOf(name) {
    return document.getElementById('panel-' + name);
  }

  function setToolsVisible(visible) {
    els.nav.hidden = !visible;
    els.panels.hidden = !visible;
    els.toolsToggle.setAttribute('aria-expanded', visible ? 'true' : 'false');
    H.i18n.say(els.toolsToggle, visible ? 'dock.hide' : 'dock.show');
  }

  function show(name, focus) {
    if (!panelOf(name)) return;
    if (els.nav.hidden) setToolsVisible(true);
    var changed = open !== name;
    open = name;
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-tab') === name;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.setAttribute('tabindex', on ? '0' : '-1');
      panelOf(tab.getAttribute('data-tab')).hidden = !on;
      if (on && focus) tab.focus();
      // The dock scrolls sideways on a narrow screen: the open tab is brought into it.
      if (on && els.dock.scrollWidth > els.dock.clientWidth && tab.scrollIntoView)
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    if (changed) els.panels.scrollTop = 0;
    syncPad();
    document.dispatchEvent(new CustomEvent('hawiya:dock', { detail: { panel: name } }));
  }

  function onKey(e) {
    var at = tabs.indexOf(e.target.closest ? e.target.closest('[role="tab"]') : null);
    if (at === -1 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var rtl = getComputedStyle(els.dock).direction === 'rtl';
    var to = null;
    if (e.key === 'ArrowRight') to = at + (rtl ? -1 : 1);
    else if (e.key === 'ArrowLeft') to = at + (rtl ? 1 : -1);
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = tabs.length - 1;
    if (to === null) return;
    e.preventDefault();
    show(tabs[(to + tabs.length) % tabs.length].getAttribute('data-tab'), true);
  }

  /* What the first four tabs say under their name, the stage's light and its caption. */
  function sync() {
    var id = H.state.identity();
    var font = id.tokens.font.body;
    var values = {
      identities: id.name,
      color: id.tokens.color.light.primary,
      font: font.arabic || font.latin || '',
      radius: H.i18n.t('radius.value', { value: id.tokens.radius.md })
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-dock-value]'), function (el) {
      var text = values[el.getAttribute('data-dock-value')] || '';
      if (el.textContent !== text) el.textContent = text;
    });
    var text = id.name;
    if (els.name.textContent !== text) els.name.textContent = text;
    els.glow.style.backgroundColor = id.tokens.color.light.primary;
  }

  /* The pinned stage's height, for the page's scroll padding (picker.css): 0 where the stage is not pinned. */
  function syncPad() {
    var pinned = getComputedStyle(els.wrap).position === 'sticky';
    document.documentElement.style.setProperty('--pk-size-stage-pad', (pinned ? els.wrap.offsetHeight : 0) + 'px');
  }

  /* ---------- the description sheet ---------- */

  function sheetOpen() {
    return !els.sheet.hidden;
  }

  /* quiet: the focus stays where it is (a script opens or closes the sheet, not the user's own key). */
  function setSheet(on, quiet) {
    if (on === sheetOpen()) return;
    els.sheet.hidden = !on;
    els.sheetOpen.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (quiet) return;
    if (on) els.sheetClose.focus();
    else els.sheetOpen.focus({ preventScroll: true });
  }

  function init() {
    els.dock = document.getElementById('dock');
    els.nav = document.getElementById('editing-dock');
    els.panels = document.getElementById('editing-panels');
    els.toolsToggle = document.getElementById('editing-toggle');
    els.name = document.getElementById('stage-name');
    els.glow = document.getElementById('stage-glow');
    els.wrap = document.getElementById('preview-wrap');
    els.sheet = document.getElementById('sheet');
    els.sheetOpen = document.getElementById('sheet-open');
    els.sheetClose = document.getElementById('sheet-close');
    if (!els.dock || !els.sheet) return;
    tabs = Array.prototype.slice.call(els.dock.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.getAttribute('data-tab');
        show(name);
        if (name === 'advanced' && getComputedStyle(els.wrap).position === 'static') {
          document.getElementById('advanced-title').scrollIntoView({ block: 'start' });
        }
      });
    });
    els.dock.addEventListener('keydown', onKey);
    els.toolsToggle.addEventListener('click', function () {
      setToolsVisible(els.nav.hidden);
    });
    els.sheetOpen.addEventListener('click', function () {
      setSheet(!sheetOpen());
    });
    els.sheetClose.addEventListener('click', function () {
      setSheet(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheetOpen()) {
        e.preventDefault();
        setSheet(false);
      }
    });
    document.addEventListener('hawiya:state', sync);
    document.addEventListener('hawiya:lang', sync);
    window.addEventListener('resize', syncPad);
    if (window.ResizeObserver) new window.ResizeObserver(syncPad).observe(els.wrap);
    show(open);
    sync();
    syncPad();
  }

  H.dock = {
    show: function (name) {
      show(name);
    },
    current: function () {
      return open;
    },
    sheet: setSheet
  };

  function boot() {
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

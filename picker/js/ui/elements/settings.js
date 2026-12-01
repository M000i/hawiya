/*
 * Light and dark mode, and direction and language: two simple settings (task 2.13, R-042/R-051).
 * Browser: window.Hawiya.galleryParts.modes and window.Hawiya.galleryParts.direction.
 *
 * Modes: one card per template (follow the device / light first / dark first). Each card shows the identity's
 *   two modes side by side, the default one marked; every identity carries both modes in its files.
 * Direction: one card per template (Arabic RTL / English LTR / bilingual): the text direction only. The numerals and
 *   the calendar moved to the locale element («Numbers, dates and currency», elements/locale.js, add-ons batch 2); a
 *   note says so. Older choices that still adjust them here keep those adjustments when the direction changes.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  function vars(identity, mode) {
    var out = {};
    H.generate.cssVariables(identity, mode).forEach(function (p) {
      out[p[0]] = p[1];
    });
    return out;
  }

  /* ---------- modes ---------- */

  function defaultOf(tpl) {
    var d = tpl && tpl.tokens && tpl.tokens.mode && tpl.tokens.mode.default;
    return d ? d.$value : 'system';
  }

  H.galleryParts.modes = {
    sample: function (tpl, ctx) {
      var box = ctx.el('span', 'g-sample m-sample');
      box.setAttribute('aria-hidden', 'true');
      var first = defaultOf(tpl) === 'dark' ? ['dark', 'light'] : ['light', 'dark'];
      // Without the light/dark switch (task 3.9) the app has one mode only: one swatch.
      var sw0 = tpl && tpl.tokens && tpl.tokens.mode && tpl.tokens.mode.switch;
      if (sw0 && sw0.$value === 'none') {
        first = [defaultOf(tpl) === 'dark' ? 'dark' : 'light'];
        box.setAttribute('data-switch', 'none');
      }
      first.forEach(function (m) {
        var sw = ctx.el('span', 'm-swatch');
        sw.setAttribute('data-swatch', m);
        if (defaultOf(tpl) === m) sw.setAttribute('data-default', 'true');
        sw.appendChild(ctx.el('span', 'm-dot'));
        box.appendChild(sw);
      });
      return box;
    },
    after: function (ctx) {
      var note = ctx.el('p', 'note');
      note.setAttribute('data-i18n', 'modes.note');
      note.textContent = ctx.t('modes.note');
      return note;
    },
    update: function (panel, ctx) {
      var light = vars(ctx.identity, 'light');
      var dark = vars(ctx.identity, 'dark');
      Array.prototype.forEach.call(panel.querySelectorAll('[data-swatch]'), function (sw) {
        var v = sw.getAttribute('data-swatch') === 'dark' ? dark : light;
        sw.style.background = v['--color-background'];
        sw.style.borderColor = v['--color-border'];
        sw.firstChild.style.background = v['--color-primary'];
      });
    }
  };

  /* ---------- direction ---------- */

  // Older choices may still adjust the numerals and calendar here (made before the locale element, which now holds
  // them: elements/locale.js); a new direction keeps those adjustments, so such an identity's numbers stay as they were.
  var KEPT = ['numerals', 'calendar'];

  H.galleryParts.direction = {
    pick: function (c, tpl) {
      var old = c.selections.direction && c.selections.direction.overrides;
      var keep = {};
      KEPT.forEach(function (k) {
        if (old && Object.prototype.hasOwnProperty.call(old, k) && old[k] !== tpl.extras[k]) keep[k] = old[k];
      });
      c.selections.direction = { template: tpl.id };
      if (Object.keys(keep).length) c.selections.direction.overrides = keep;
    },
    // The numerals and the calendar moved to «Numbers, dates and currency»: say where they are now.
    after: function (ctx) {
      var note = ctx.el('p', 'note');
      note.setAttribute('data-direction-moved', '');
      note.setAttribute('data-i18n', 'direction.moved');
      note.textContent = ctx.t('direction.moved');
      return note;
    }
  };
})();

/*
 * Status colors gallery (add-ons batch 1). Browser: window.Hawiya.galleryParts.status.
 *
 * - Cards: the library's status styles, each pictured by its four seeds (success, warning, danger, info).
 * - Result: the four colors the identity uses, in light and in dark mode, read from the built identity (so what is
 *   shown is what is exported). modes.js picks, from each seed's ramp, the step that reads as text on the page in
 *   that mode, at the project's contrast level; the colors gallery's own status row shows the same light colors.
 * Colors come only from checked #rrggbb values and are set as style properties; nothing is written as HTML.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var HEX = /^#[0-9a-fA-F]{6}$/;
  var STATUS = [
    { id: 'success', key: 'gallery.colors.success' },
    { id: 'warning', key: 'gallery.colors.warning' },
    { id: 'danger', key: 'gallery.colors.danger' },
    { id: 'info', key: 'gallery.colors.info' }
  ];
  var MODES = [
    { id: 'light', key: 'gallery.status.light' },
    { id: 'dark', key: 'gallery.status.dark' }
  ];

  function seed(tpl, id) {
    var tok = tpl && tpl.tokens && tpl.tokens.color && tpl.tokens.color[id];
    var hex = tok && tok.$value && tok.$value.hex;
    return typeof hex === 'string' && HEX.test(hex) ? hex.toLowerCase() : null;
  }

  function swatch(ctx, color, label) {
    var sw = ctx.el('span', 'c-swatch');
    sw.style.backgroundColor = color;
    sw.setAttribute('data-hex', color);
    sw.setAttribute('title', label + ' ' + color);
    return sw;
  }

  H.galleryParts.status = {
    sample: function (tpl, ctx) {
      var wrap = ctx.el('span', 'g-sample c-dots');
      STATUS.forEach(function (s) {
        var c = seed(tpl, s.id);
        if (c) {
          var sw = swatch(ctx, c, ctx.t(s.key));
          sw.setAttribute('data-status', s.id);
          wrap.appendChild(sw);
        }
      });
      return wrap;
    },

    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      var result = ctx.el('div', 'c-result');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', 'gallery.status.result');
      title.textContent = ctx.t('gallery.status.result');
      result.appendChild(title);
      MODES.forEach(function (m) {
        var row = ctx.el('div', 'c-ramp');
        row.setAttribute('data-status-mode', m.id);
        var name = ctx.el('span', 'c-ramp-name');
        name.setAttribute('data-i18n', m.key);
        name.textContent = ctx.t(m.key);
        row.appendChild(name);
        row.appendChild(ctx.el('span', 'c-steps'));
        result.appendChild(row);
      });
      box.appendChild(result);
      var note = ctx.el('p', 'note');
      note.setAttribute('data-i18n', 'gallery.status.note');
      note.textContent = ctx.t('gallery.status.note');
      box.appendChild(note);
      return box;
    },

    // Every change (another palette, contrast level or status style): the colors the identity really uses.
    update: function (panel, ctx) {
      var colors = ctx.identity.tokens.color;
      MODES.forEach(function (m) {
        var steps = panel.querySelector('[data-status-mode="' + m.id + '"] .c-steps');
        if (!steps) return;
        steps.textContent = '';
        STATUS.forEach(function (s) {
          var sw = swatch(ctx, colors[m.id][s.id], ctx.t(s.key));
          sw.setAttribute('data-status', s.id);
          steps.appendChild(sw);
        });
      });
    }
  };
})();

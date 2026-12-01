/*
 * Motion gallery (add-ons batch 1). Browser: window.Hawiya.galleryParts.motion.
 *
 * - Cards: the library's four motion levels (none, calm, quick, lively). Each card holds a small live demo: a dot
 *   that crosses its track with the template's own slow duration and standard easing when the card is hovered or
 *   focused, or when «try the motion» is pressed (pressed again, the dots come back). "No motion" jumps at once.
 *   The demo moves along the reading direction (a logical margin), and the page's reduce-motion rule stops it.
 * - Result: the durations and the largest movement the identity uses, read from the built identity (what is
 *   exported as the --motion-* variables).
 * Values come only from checked numbers and are set as style properties; nothing is written as HTML.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  function num(x) {
    return typeof x === 'number' && isFinite(x);
  }

  // The template's slow duration in ms and its standard easing, or null when they cannot be read.
  function demo(tpl) {
    var m = tpl && tpl.tokens && tpl.tokens.motion;
    var d = m && m.duration && m.duration.slow && m.duration.slow.$value;
    var e = m && m.easing && m.easing.standard && m.easing.standard.$value;
    if (!d || !num(d.value) || (d.unit !== 'ms' && d.unit !== 's')) return null;
    if (!Array.isArray(e) || e.length !== 4 || !e.every(num)) return null;
    return { ms: d.unit === 's' ? d.value * 1000 : d.value, ease: 'cubic-bezier(' + e.join(', ') + ')' };
  }

  H.galleryParts.motion = {
    sample: function (tpl, ctx) {
      var wrap = ctx.el('span', 'g-sample mo-sample');
      wrap.setAttribute('aria-hidden', 'true');
      var track = ctx.el('span', 'mo-track');
      var dot = ctx.el('span', 'mo-dot');
      var v = demo(tpl);
      if (v) {
        dot.style.transitionDuration = v.ms + 'ms';
        dot.style.transitionTimingFunction = v.ease;
        dot.setAttribute('data-duration', String(v.ms));
      }
      track.appendChild(dot);
      wrap.appendChild(track);
      return wrap;
    },

    // A level picked from its card replaces the old separate level a draft may still carry (resolve.js, Motion).
    pick: function (c, tpl) {
      c.selections.motion = { template: tpl.id };
      delete c.motion;
    },

    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      var play = ctx.el('button', 'secondary-btn mo-play');
      play.type = 'button';
      play.setAttribute('data-motion-play', '');
      play.setAttribute('data-i18n', 'gallery.motion.play');
      play.textContent = ctx.t('gallery.motion.play');
      play.addEventListener('click', function () {
        var panel = play.closest('.g-panel');
        var cards = panel && panel.querySelector('.g-cards');
        if (!cards) return;
        cards.setAttribute('data-mo-play', cards.getAttribute('data-mo-play') === 'end' ? 'start' : 'end');
      });
      box.appendChild(play);
      var result = ctx.el('div', 'c-result');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', 'gallery.motion.result');
      title.textContent = ctx.t('gallery.motion.result');
      result.appendChild(title);
      var values = ctx.el('p', 'mo-values');
      values.setAttribute('data-motion-values', '');
      result.appendChild(values);
      box.appendChild(result);
      var note = ctx.el('p', 'note');
      note.setAttribute('data-i18n', 'gallery.motion.note');
      note.textContent = ctx.t('gallery.motion.note');
      box.appendChild(note);
      return box;
    },

    // Every change: the values the identity really exports.
    update: function (panel, ctx) {
      var out = panel.querySelector('[data-motion-values]');
      if (!out) return;
      var m = ctx.identity.extensions.motionSpec;
      out.hidden = !m;
      if (!m) return;
      out.textContent = ctx.t('gallery.motion.values', {
        fast: m.duration.fast,
        slow: m.duration.slow,
        distance: m.distance
      });
    }
  };
})();

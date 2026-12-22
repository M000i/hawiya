/*
 * Motion gallery (add-ons batch 1). Browser: window.Hawiya.galleryParts.motion.
 *
 * - Cards: the library's four motion levels (none, calm, quick, lively). Each card holds a small live demo: a dot
 *   that crosses its track with the template's own slow duration and standard easing when the card is hovered or
 *   focused, or when «try the motion» is pressed (pressed again, the dots come back). "No motion" jumps at once.
 *   The demo moves along the reading direction (a logical margin), and the page's reduce-motion rule stops it.
 * - Result: the durations and the largest movement the identity uses, read from the built identity (what is
 *   exported as the --motion-* variables).
 * - Motion lab (phase 8): three small scenes, a button pressed, a sheet that rises and a list that comes in, played
 *   with a personality's own values (its spring, pressed scale, stagger, durations and movement). Hovering or
 *   focusing a card plays that card's personality; «try the motion» and every change of the choice play the
 *   identity's. The spring is the curve the exported CSS gets (generate.springCurve). Nothing plays under reduced
 *   motion: the scenes simply show their end.
 * - A website or a landing page has two more (phase 9): the pointer comes onto a card, and a section comes in while
 *   scrolling, with the same personality's site numbers (generate.siteNumbers). Shown for those two types only.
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

  function still() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  var LINEAR_OK = !!(window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)'));

  // A personality's values from its template, through the same reading as the identity's (resolve.motionSpec).
  function specOf(tpl) {
    var r = H.resolve && H.resolve.motionSpec ? H.resolve.motionSpec(tpl) : null;
    return r && !r.problems.length ? r.spec : null;
  }

  // Plays the three scenes with one personality's values. Any run still going is cancelled first, so a quick move
  // from card to card always shows the last one, from its start.
  function playLab(lab, m) {
    if (!lab || !m || typeof lab.animate !== 'function') return;
    var parts = lab.querySelectorAll('[data-lab]');
    Array.prototype.forEach.call(parts, function (p) {
      (p.getAnimations ? p.getAnimations() : []).forEach(function (a) {
        a.cancel();
      });
    });
    if (still()) return;
    var sp =
      m.spring && H.generate && H.generate.springCurve
        ? H.generate.springCurve(m.spring.response, m.spring.damping)
        : null;
    var enter = 'cubic-bezier(' + m.easing.enter.join(', ') + ')';
    var springMs = sp ? sp.ms : m.duration.slow;
    var springEase = sp && LINEAR_OK ? sp.easing : enter;
    var press = typeof m.press === 'number' ? m.press : 1;
    var stagger = typeof m.stagger === 'number' ? m.stagger : 0;
    var btn = lab.querySelector('[data-lab="press"]');
    // Pressed in 100ms, held 160ms, then released with the spring.
    if (btn && press < 1 && springMs) {
      var total = 260 + springMs;
      btn.animate(
        [
          { transform: 'scale(1)', easing: 'ease-out' },
          { transform: 'scale(' + press + ')', offset: 100 / total, easing: 'linear' },
          { transform: 'scale(' + press + ')', offset: 260 / total, easing: springEase },
          { transform: 'scale(1)' }
        ],
        { duration: total }
      );
    }
    var sheet = lab.querySelector('[data-lab="sheet"]');
    if (sheet && springMs)
      sheet.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], {
        duration: springMs,
        easing: springEase,
        fill: 'backwards'
      });
    Array.prototype.forEach.call(lab.querySelectorAll('[data-lab="row"]'), function (row, i) {
      if (!m.duration.slow) return;
      row.animate(
        [
          { opacity: 0, transform: 'translateY(' + Math.max(m.distance, 4) + 'px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ],
        { duration: m.duration.slow, easing: enter, delay: 120 + i * stagger, fill: 'backwards' }
      );
    });
    if (!lab.querySelector('[data-lab-site]:not([hidden])')) return;
    playSite(lab, m);
  }

  // The two scenes of a website: what the exported CSS does with --motion-lift, --motion-section-distance and
  // --motion-section-duration.
  function playSite(lab, m) {
    var n = H.generate && H.generate.siteNumbers ? H.generate.siteNumbers(m) : null;
    if (!n || n.still) return;
    var std = 'cubic-bezier(' + m.easing.standard.join(', ') + ')';
    var enter = 'cubic-bezier(' + m.easing.enter.join(', ') + ')';
    // The pointer comes onto the card, stays a moment and leaves.
    var up = 'translateY(' + -n.lift + 'px)';
    var total = m.duration.fast * 2 + 900;
    var card = lab.querySelector('[data-lab="card"]');
    var shade = lab.querySelector('[data-lab="shade"]');
    [
      [card, { transform: 'translateY(0)' }, { transform: up }],
      [shade, { opacity: 0 }, { opacity: 1 }]
    ].forEach(function (one) {
      if (!one[0]) return;
      var from = one[1];
      var to = one[2];
      one[0].animate(
        [
          Object.assign({ easing: std }, from),
          Object.assign({ offset: m.duration.fast / total, easing: 'linear' }, to),
          Object.assign({ offset: 1 - m.duration.fast / total, easing: std }, to),
          Object.assign({}, from)
        ],
        { duration: total, delay: 200 }
      );
    });
    var sec = lab.querySelector('[data-lab="section"]');
    if (sec)
      sec.animate(
        [
          { opacity: 0, transform: 'translateY(' + n.sectionDistance + 'px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ],
        { duration: n.sectionDuration, easing: enter, delay: 200, fill: 'backwards' }
      );
  }

  function lab(ctx) {
    var box = ctx.el('div', 'mo-lab');
    box.setAttribute('data-motion-lab', '');
    var title = ctx.el('p', 'c-title');
    title.setAttribute('data-i18n', 'gallery.motion.lab');
    title.textContent = ctx.t('gallery.motion.lab');
    box.appendChild(title);
    var stages = ctx.el('div', 'mo-stages');
    function stage(key, fill, site) {
      var fig = ctx.el('figure', 'mo-stage');
      if (site) {
        fig.setAttribute('data-lab-site', '');
        fig.hidden = true; // update() shows it for a website or a landing page
      }
      var screen = ctx.el('div', 'mo-screen');
      screen.setAttribute('aria-hidden', 'true');
      fill(screen);
      fig.appendChild(screen);
      var cap = ctx.el('figcaption', 'mo-caption');
      cap.setAttribute('data-i18n', key);
      cap.textContent = ctx.t(key);
      fig.appendChild(cap);
      stages.appendChild(fig);
    }
    [
      {
        key: 'gallery.motion.lab.press',
        fill: function (s) {
          var b = ctx.el('span', 'mo-btn');
          b.setAttribute('data-lab', 'press');
          s.appendChild(b);
        }
      },
      {
        key: 'gallery.motion.lab.sheet',
        fill: function (s) {
          var sh = ctx.el('span', 'mo-sheet');
          sh.setAttribute('data-lab', 'sheet');
          sh.appendChild(ctx.el('span', 'mo-grip'));
          sh.appendChild(ctx.el('span', 'mo-line'));
          sh.appendChild(ctx.el('span', 'mo-line mo-line-short'));
          s.appendChild(sh);
        }
      },
      {
        key: 'gallery.motion.lab.list',
        fill: function (s) {
          for (var i = 0; i < 4; i++) {
            var row = ctx.el('span', 'mo-row');
            row.setAttribute('data-lab', 'row');
            row.appendChild(ctx.el('span', 'mo-avatar'));
            row.appendChild(ctx.el('span', 'mo-line'));
            s.appendChild(row);
          }
        }
      },
      {
        key: 'gallery.motion.lab.pointer',
        site: true,
        fill: function (s) {
          var card = ctx.el('span', 'mo-card');
          card.setAttribute('data-lab', 'card');
          var shade = ctx.el('span', 'mo-shade');
          shade.setAttribute('data-lab', 'shade');
          card.appendChild(shade);
          card.appendChild(ctx.el('span', 'mo-pic'));
          card.appendChild(ctx.el('span', 'mo-line'));
          card.appendChild(ctx.el('span', 'mo-line mo-line-short'));
          s.appendChild(card);
        }
      },
      {
        key: 'gallery.motion.lab.section',
        site: true,
        fill: function (s) {
          s.appendChild(ctx.el('span', 'mo-line mo-head'));
          var sec = ctx.el('span', 'mo-section');
          sec.setAttribute('data-lab', 'section');
          for (var i = 0; i < 3; i++) sec.appendChild(ctx.el('span', 'mo-pic'));
          s.appendChild(sec);
        }
      }
    ].forEach(function (one) {
      stage(one.key, one.fill, one.site);
    });
    box.appendChild(stages);
    return box;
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
      var theLab = lab(ctx);
      box.appendChild(theLab);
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
        playLab(theLab, H.state.identity().extensions.motionSpec);
      });
      // A card hovered or focused plays its own personality in the lab.
      var shown = null;
      function preview(e) {
        var card = e.target && e.target.closest ? e.target.closest('.g-card[data-template]') : null;
        var id = card && card.getAttribute('data-template');
        if (!id || id === shown) return;
        shown = id;
        var list = (H.library && H.library.view().templates.motion) || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return playLab(theLab, specOf(list[i]));
      }
      setTimeout(function () {
        var panel = box.closest('.g-panel');
        if (!panel) return;
        panel.addEventListener('pointerover', preview);
        panel.addEventListener('focusin', preview);
        panel.addEventListener('pointerleave', function () {
          shown = null;
        });
      }, 0);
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
      var type = ctx.identity.project && ctx.identity.project.type;
      Array.prototype.forEach.call(panel.querySelectorAll('[data-lab-site]'), function (fig) {
        fig.hidden = type !== 'website' && type !== 'landing';
      });
      // A new personality chosen: the lab plays it once.
      var key = m ? JSON.stringify(m) : '';
      if (panel.getAttribute('data-mo-shown') !== key) {
        if (panel.hasAttribute('data-mo-shown')) playLab(panel.querySelector('[data-motion-lab]'), m);
        panel.setAttribute('data-mo-shown', key);
      }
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

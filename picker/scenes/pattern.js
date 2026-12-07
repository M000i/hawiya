/*
 * Preview scenes «pattern» and «pattern-phone» (catalog plan, phase 3, batch 1, 2026-12-07): one form of a screen
 * pattern (picker/js/core/patterns.js), drawn big in the identity, the way the files describe it: in an iPhone for a
 * phone app, as a page for the rest. The «Screens» panel opens it when a form is picked (its thumbnail), with
 * H.preview.visit(name, 'pattern.form'); the pattern's file is loaded first (H.patterns.ensure).
 * The form's own markup and CSS are the files' (patterns.build and patterns.frameCss): its second layout follows the
 * frame's width, not the page's. Links and sending a form do nothing here (a drawing of a layout, not an app).
 * Browser: window.Hawiya.scenes.pattern (a page) and window.Hawiya.scenes['pattern-phone'].
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: { empty: 'اختر شكلًا من «الشاشات» ليظهر هنا.', label: 'شكل الشاشة' },
    en: { empty: 'Pick a form in «Screens» to see it here.', label: "The screen's form" }
  };

  var CSS = [
    '.pt-stage { container: pt / inline-size; position: relative; box-sizing: border-box; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }',
    '.pt-stage-web { min-block-size: var(--sc-view); --pt-vh: calc(var(--sc-view) / 100); display: grid; }',
    '.pt-stage-phone { flex: 1; min-block-size: 0; overflow-y: auto; scrollbar-width: none; padding-block: var(--dv-top) var(--dv-bottom); --pt-vh: 7.4px; display: grid; }',
    '.pt-stage-phone::-webkit-scrollbar { display: none; }',
    '.pt-stage :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.pt-stage-empty { margin: 0; padding: var(--space-6); text-align: center; color: var(--color-muted-text); }'
  ].join('\n');

  function start() {
    return { pattern: '', form: '' };
  }

  // screen: 'pattern.form' (the pattern's id never has a dot; a form's id can have a dash).
  function visit(state, screen) {
    var at = String(screen || '').indexOf('.');
    if (at < 1) return;
    state.pattern = screen.slice(0, at);
    state.form = screen.slice(at + 1);
  }

  function page(ctx, phone) {
    var T = TEXT[ctx.lang];
    var P = H.patterns;
    var s = ctx.state;
    var f = P && s.pattern && P.loaded(s.pattern) ? P.form(s.pattern, s.form) : null;
    var stage = ctx.el('div', 'pt-stage ' + (phone ? 'pt-stage-phone' : 'pt-stage-web'));
    stage.setAttribute('data-pattern', f ? s.pattern + '.' + s.form : '');
    if (!f) {
      stage.appendChild(ctx.el('p', 'pt-stage-empty', T.empty));
      return stage;
    }
    var style = ctx.el('style');
    style.textContent = P.frameCss(f);
    stage.appendChild(style);
    stage.appendChild(P.build(document, f, ctx.lang));
    // A drawing of a layout: its links and its forms go nowhere.
    stage.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a) e.preventDefault();
    });
    stage.addEventListener('submit', function (e) {
      e.preventDefault();
    });
    return stage;
  }

  H.scenes['pattern-phone'] = {
    css: CSS,
    render: function (ctx) {
      var screen = ctx.el('div', 'ios-screen');
      screen.appendChild(page(ctx, true));
      return ctx.phone({ screen: screen, label: TEXT[ctx.lang].label });
    },
    text: TEXT,
    start: start,
    visit: visit,
    device: 'phone'
  };
  H.scenes.pattern = {
    css: CSS,
    render: function (ctx) {
      return page(ctx, false);
    },
    text: TEXT,
    start: start,
    visit: visit
  };
})(typeof self !== 'undefined' ? self : this);

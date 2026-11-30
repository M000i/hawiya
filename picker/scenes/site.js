/*
 * Preview scene: placeholder, filled in by the next commit. Browser: window.Hawiya.scenes.site.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: { title: 'قريبًا', action: 'ابدأ' },
    en: { title: 'Soon', action: 'Start' }
  };

  var CSS = ['.sc-soon { display: grid; gap: var(--space-3); padding: var(--space-5); }'].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var box = ctx.el('div', 'sc-soon');
    box.appendChild(ctx.el('h2', null, T.title));
    box.appendChild(ctx.button(T.action));
    box.appendChild(ctx.card(T.title, T.action));
    return box;
  }

  H.scenes.site = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);

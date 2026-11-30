/*
 * Preview scene: a browser extension (owner's request, 2026-11-30: examples per project type).
 * Browser: window.Hawiya.scenes.extension. A reading-list extension: the browser's toolbar with the address and
 * the extension's button, and its popup open over the page. An approximate layout, not a browser simulation.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      url: 'example.com/design/basics',
      name: 'قائمة القراءة',
      page: ['هذه الصفحة', 'أساسيات التصميم للواجهات العربية'],
      save: 'احفظها للقراءة لاحقًا',
      recentTitle: 'المحفوظة مؤخرًا',
      recent: [
        ['دليل الألوان والتباين', 'قبل ساعة'],
        ['كتابة نصوص الأزرار', 'أمس'],
        ['الخطوط العربية على الويب', 'الأحد']
      ],
      count: ['في القائمة', 24],
      all: 'افتح القائمة كاملة'
    },
    en: {
      url: 'example.com/design/basics',
      name: 'Reading list',
      page: ['This page', 'Design basics for Arabic interfaces'],
      save: 'Save it for later',
      recentTitle: 'Saved recently',
      recent: [
        ['A guide to color and contrast', 'An hour ago'],
        ['Writing button labels', 'Yesterday'],
        ['Arabic fonts on the web', 'Sunday']
      ],
      count: ['In the list', 24],
      all: 'Open the whole list'
    }
  };

  var CSS = [
    '.sc-ext-stage { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; min-block-size: 32rem; background: var(--color-background); }',
    '.sc-browser { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }',
    '.sc-address { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-ext-buttons { display: flex; gap: var(--space-2); color: var(--color-muted-text); }',
    '.sc-ext-buttons span { display: grid; place-items: center; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-md); }',
    '.sc-ext-buttons span[aria-current] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.sc-viewport { display: grid; grid-template-columns: minmax(0, 1fr); padding: var(--space-3); }',
    '.sc-viewport > * { grid-area: 1 / 1; }',
    '.sc-lines { display: grid; align-content: start; gap: var(--space-3); padding: var(--space-5); }',
    '.sc-lines span { block-size: 0.75rem; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-lines span:nth-child(1) { inline-size: 60%; block-size: 1.5rem; }',
    '.sc-lines span:nth-child(3n) { inline-size: 80%; }',
    '.sc-popup { justify-self: end; align-self: start; display: grid; gap: var(--space-3); inline-size: min(22rem, 100%); padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sc-pop-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-pop-head strong { display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-pop-head strong svg { color: var(--color-accent-text); }',
    '.sc-pop-page { display: grid; gap: var(--space-1); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-pop-page small, .sc-recent small, .sc-pop-foot { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-popup .hw-btn { inline-size: 100%; }',
    '.sc-popup h3 { margin: 0; font-size: var(--sc-body); }',
    '.sc-recent { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sc-recent li { display: flex; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-recent small { white-space: nowrap; }',
    '.sc-pop-foot { display: flex; justify-content: space-between; gap: var(--space-2); }',
    '.sc-pop-foot span:last-child { color: var(--color-accent-text); text-decoration: underline; }'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var stage = el('div', 'sc-ext-stage');

    var bar = el('div', 'sc-browser');
    bar.appendChild(ctx.icon('home'));
    var address = el('div', 'sc-address', T.url);
    address.setAttribute('dir', 'ltr');
    bar.appendChild(address);
    var buttons = el('div', 'sc-ext-buttons');
    ['bell', 'check'].forEach(function (meaning, n) {
      var b = el('span');
      b.appendChild(ctx.icon(meaning));
      if (n === 1) b.setAttribute('aria-current', 'true');
      buttons.appendChild(b);
    });
    bar.appendChild(buttons);
    stage.appendChild(bar);

    var view = el('div', 'sc-viewport');
    var lines = el('div', 'sc-lines');
    for (var i = 0; i < 7; i++) lines.appendChild(el('span'));
    view.appendChild(lines);

    var pop = el('div', 'sc-popup');
    var head = el('div', 'sc-pop-head');
    var name = el('strong');
    name.appendChild(ctx.icon('check'));
    name.appendChild(el('span', null, T.name));
    head.appendChild(name);
    head.appendChild(ctx.icon('settings'));
    pop.appendChild(head);

    var page = el('div', 'sc-pop-page');
    page.appendChild(el('small', null, T.page[0]));
    page.appendChild(el('span', null, T.page[1]));
    pop.appendChild(page);
    pop.appendChild(ctx.button(T.save));

    pop.appendChild(el('h3', null, T.recentTitle));
    var list = el('ul', 'sc-recent');
    T.recent.forEach(function (r) {
      var li = el('li');
      li.appendChild(el('span', null, r[0]));
      li.appendChild(el('small', null, r[1]));
      list.appendChild(li);
    });
    pop.appendChild(list);

    var foot = el('div', 'sc-pop-foot');
    foot.appendChild(el('span', null, T.count[0] + ': ' + ctx.num(T.count[1])));
    foot.appendChild(el('span', null, T.all));
    pop.appendChild(foot);

    view.appendChild(pop);
    stage.appendChild(view);
    return stage;
  }

  H.scenes.extension = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);

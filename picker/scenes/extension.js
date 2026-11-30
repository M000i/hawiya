/*
 * Preview scene: a browser extension (owner's request, 2026-11-30: examples per project type; made complete the same
 * day: «the example of each project type shows as much as possible of what the user may use»).
 * Browser: window.Hawiya.scenes.extension.
 *
 * A reading-list extension in the browser: the tab strip and the toolbar with the address and the extension's key
 * (with its count); the page with a highlighted sentence and the small toolbar the extension puts over it; the
 * extension's popup open over the page (its tabs, the page being saved, a title field, tags, a folder list, a
 * reminder switch, the main key, the recent saves and its footer); and the toast after saving.
 * An approximate layout, not a browser simulation. Sample content in both preview languages, text-only DOM,
 * logical properties, only the identity's CSS variables. On a narrow preview the popup stands above the page.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      tabs: ['أساسيات التصميم', 'بريدك الوارد'],
      url: 'example.com/design/basics',
      count: 3,
      article: {
        kicker: 'تصميم',
        title: 'أساسيات التصميم للواجهات العربية',
        meta: 'قراءة في 6 دقائق',
        before: 'تبدأ الواجهة الجيدة من النص: خط واضح، ومسافات مريحة، واتجاه صحيح من اليمين لليسار.',
        mark: 'التباين الكافي بين النص والخلفية يجعل القراءة أسهل للجميع.',
        after: 'ثم تأتي الألوان والأزرار والبطاقات، وكلها تتبع هوية واحدة.'
      },
      float: [
        ['check', 'احفظ'],
        ['plus', 'أبرز'],
        ['user', 'شارك']
      ],
      name: 'قائمة القراءة',
      ptabs: ['احفظ', 'القائمة', 'الإعدادات'],
      page: ['هذه الصفحة', 'example.com'],
      title: ['العنوان', 'أساسيات التصميم للواجهات العربية'],
      tags: [
        'الوسوم',
        [
          ['تصميم', true],
          ['عربي', true],
          ['لاحقًا', false]
        ],
        'وسم جديد'
      ],
      folder: ['المجلد', 'للعمل'],
      remind: ['ذكّرني بها غدًا', true],
      save: 'احفظها للقراءة لاحقًا',
      recentTitle: 'المحفوظة مؤخرًا',
      recent: [
        ['دليل الألوان والتباين', 'قبل ساعة'],
        ['كتابة نصوص الأزرار', 'أمس'],
        ['الخطوط العربية على الويب', 'الأحد']
      ],
      total: ['في القائمة', 24],
      all: 'افتح القائمة كاملة',
      toast: ['حُفظت في قائمة القراءة', 'تراجع']
    },
    en: {
      tabs: ['Design basics', 'Your inbox'],
      url: 'example.com/design/basics',
      count: 3,
      article: {
        kicker: 'Design',
        title: 'Design basics for Arabic interfaces',
        meta: '6 minute read',
        before: 'A good interface starts with the text: a clear font, comfortable spacing, and the right direction.',
        mark: 'Enough contrast between text and background makes reading easier for everyone.',
        after: 'Then come the colors, the buttons and the cards, all following one identity.'
      },
      float: [
        ['check', 'Save'],
        ['plus', 'Highlight'],
        ['user', 'Share']
      ],
      name: 'Reading list',
      ptabs: ['Save', 'List', 'Settings'],
      page: ['This page', 'example.com'],
      title: ['Title', 'Design basics for Arabic interfaces'],
      tags: [
        'Tags',
        [
          ['Design', true],
          ['Arabic', true],
          ['Later', false]
        ],
        'New tag'
      ],
      folder: ['Folder', 'Work'],
      remind: ['Remind me tomorrow', true],
      save: 'Save it for later',
      recentTitle: 'Saved recently',
      recent: [
        ['A guide to color and contrast', 'An hour ago'],
        ['Writing button labels', 'Yesterday'],
        ['Arabic fonts on the web', 'Sunday']
      ],
      total: ['In the list', 24],
      all: 'Open the whole list',
      toast: ['Saved to your reading list', 'Undo']
    }
  };

  var CSS = [
    '.sc-ext-stage { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto 1fr; min-block-size: 36rem; background: var(--color-background); }',
    // The browser.
    '.sc-tabstrip { display: flex; align-items: end; gap: 2px; padding-block-start: var(--space-2); padding-inline: var(--space-3); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--sc-small); }',
    '.sc-btab { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; max-inline-size: 14rem; padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); border-start-start-radius: var(--radius-md); border-start-end-radius: var(--radius-md); }',
    '.sc-btab[data-on="true"] { color: var(--color-on-surface); background: var(--color-surface); }',
    '.sc-btab > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.sc-fav { flex: none; inline-size: 0.9rem; block-size: 0.9rem; border-radius: 3px; background: var(--color-secondary); }',
    '.sc-btab + .sc-btab .sc-fav { background: var(--color-danger); }',
    '.sc-newtab { display: grid; place-items: center; padding: var(--space-1); color: var(--color-muted-text); }',
    '.sc-browser { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); color: var(--color-muted-text); }',
    '.sc-nav-keys { display: flex; gap: var(--space-1); }',
    '.sc-nav-keys .hw-icon:first-child { transform: rotate(180deg); }',
    '.sc-address { display: flex; align-items: center; gap: var(--space-2); flex: 1; min-inline-size: 0; padding-block: var(--space-1); padding-inline: var(--space-3); font-size: var(--sc-small); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-address > span:last-child { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-on-surface); }',
    '.sc-ext-buttons { display: flex; gap: var(--space-1); }',
    '.sc-ext-buttons > span { position: relative; display: grid; place-items: center; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-md); }',
    '.sc-ext-buttons > span[aria-current] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.sc-badge { position: absolute; inset-block-start: -4px; inset-inline-end: -4px; min-inline-size: 1.2rem; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-danger); border: 2px solid var(--color-surface); font-size: 0.7rem; font-weight: 700; line-height: 1.3; text-align: center; font-variant-numeric: tabular-nums; }',
    // The page and the extension over it.
    '.sc-viewport { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-3); }',
    '.sc-viewport > * { grid-area: 1 / 1; }',
    '.sc-article { display: grid; align-content: start; gap: var(--space-3); max-inline-size: 38rem; padding: var(--space-5); padding-inline-end: calc(min(22rem, 100%) + var(--space-5)); box-sizing: content-box; }',
    '.sc-article small { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-article h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-article .sc-meta { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-article p { margin: 0; }',
    '.sc-marked { position: relative; display: grid; gap: var(--space-2); padding-block-start: 3rem; }',
    '.sc-marked mark { color: inherit; background: color-mix(in srgb, var(--color-warning) 28%, transparent); border-radius: 2px; box-decoration-break: clone; padding-inline: 2px; }',
    '.sc-float { position: absolute; inset-block-start: 0; inset-inline-start: 0; display: flex; flex-wrap: wrap; max-inline-size: 100%; gap: 2px; padding: 3px; color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sc-float > span { white-space: nowrap; display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); }',
    '.sc-float > span:first-child { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.sc-lines { display: grid; gap: var(--space-2); }',
    '.sc-lines span { block-size: 0.7rem; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-lines span:nth-child(2n) { inline-size: 85%; }',
    // The popup.
    '.sc-popup { justify-self: end; align-self: start; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); inline-size: min(22rem, 100%); padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sc-pop-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-pop-head strong { display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-pop-head strong .hw-icon { color: var(--color-accent-text); }',
    '.sc-pop-head > .hw-icon { color: var(--color-muted-text); }',
    '.sc-ptabs { display: flex; gap: 2px; padding: 3px; background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-ptabs span { flex: 1; padding-block: var(--space-1); border-radius: var(--radius-sm); text-align: center; color: var(--color-muted-text); }',
    '.sc-ptabs span[data-on="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-pop-page { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-pop-page .sc-fav { inline-size: 1.6rem; block-size: 1.6rem; border-radius: var(--radius-sm); }',
    '.sc-pop-page > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-pop-page small, .sc-recent small, .sc-pop-foot { color: var(--color-muted-text); }',
    '.sc-field { display: grid; gap: var(--space-1); }',
    '.sc-field > span:first-child { font-weight: 700; }',
    '.sc-input { padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); overflow-wrap: anywhere; }',
    '.sc-select { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-select .hw-icon { color: var(--color-muted-text); transform: rotate(90deg); }',
    '.scene[dir="rtl"] .sc-select .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-chips > span { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-chips > span[data-on="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); border-color: var(--color-accent-text); font-weight: 700; }',
    '.sc-chips > span:last-child { color: var(--color-muted-text); border-style: dashed; }',
    '.sc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.4em; block-size: 1.4em; border-radius: var(--radius-full); background: var(--color-control-border); }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1em; block-size: 1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.sc-switch[data-on="true"] { background: var(--color-primary); }',
    '.sc-switch[data-on="true"]::after { inset-inline-start: calc(100% - 1.2em); }',
    '.sc-popup .hw-btn { inline-size: 100%; }',
    '.sc-popup h3 { margin: 0; font-size: var(--sc-body); }',
    '.sc-recent { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.sc-recent li { display: flex; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-recent small { white-space: nowrap; }',
    '.sc-pop-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); }',
    '.sc-pop-foot span:last-child { color: var(--color-accent-text); text-decoration: underline; }',
    '.sc-toast { align-self: end; justify-self: start; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.sc-toast u { font-weight: 700; text-underline-offset: 3px; }',
    // A narrow preview: the popup above the page, the toast under it.
    '@container (max-width: 44rem) {',
    '  .sc-viewport { grid-template-rows: auto auto auto; }',
    '  .sc-popup { grid-area: 1 / 1; justify-self: stretch; inline-size: auto; }',
    '  .sc-article { grid-area: 2 / 1; max-inline-size: none; box-sizing: border-box; padding: var(--space-3); }',
    '  .sc-toast { grid-area: 3 / 1; }',
    '  .sc-btab + .sc-btab { display: none; }',
    '}'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var stage = el('div', 'sc-ext-stage');

    function toggle(on) {
      var s = el('span', 'sc-switch');
      s.setAttribute('data-on', String(on));
      return s;
    }
    function field(label, node) {
      var f = el('div', 'sc-field');
      f.appendChild(el('span', null, label));
      f.appendChild(node);
      return f;
    }

    // The tab strip and the toolbar.
    var strip = el('div', 'sc-tabstrip');
    T.tabs.forEach(function (t, n) {
      var tab = el('span', 'sc-btab');
      if (n === 0) tab.setAttribute('data-on', 'true');
      tab.appendChild(el('span', 'sc-fav'));
      tab.appendChild(el('span', null, t));
      tab.appendChild(ctx.icon('close'));
      strip.appendChild(tab);
    });
    var plus = el('span', 'sc-newtab');
    plus.appendChild(ctx.icon('plus'));
    strip.appendChild(plus);
    stage.appendChild(strip);

    var bar = el('div', 'sc-browser');
    var keys = el('span', 'sc-nav-keys');
    keys.appendChild(ctx.icon('arrow'));
    keys.appendChild(ctx.icon('arrow'));
    keys.appendChild(ctx.icon('undo'));
    bar.appendChild(keys);
    var address = el('div', 'sc-address');
    address.setAttribute('dir', 'ltr');
    address.appendChild(ctx.icon('search'));
    address.appendChild(el('span', null, T.url));
    bar.appendChild(address);
    var buttons = el('div', 'sc-ext-buttons');
    ['bell', 'check'].forEach(function (meaning, n) {
      var b = el('span');
      b.appendChild(ctx.icon(meaning));
      if (n === 1) {
        b.setAttribute('aria-current', 'true');
        b.appendChild(el('span', 'sc-badge', ctx.num(T.count)));
      }
      buttons.appendChild(b);
    });
    var menu = el('span');
    menu.appendChild(ctx.icon('menu'));
    buttons.appendChild(menu);
    bar.appendChild(buttons);
    stage.appendChild(bar);

    // The page, with the extension's toolbar over the highlighted sentence.
    var A = T.article;
    var view = el('div', 'sc-viewport');
    var article = el('article', 'sc-article');
    article.appendChild(el('small', null, A.kicker));
    article.appendChild(el('h2', null, A.title));
    article.appendChild(el('span', 'sc-meta', A.meta));
    article.appendChild(el('p', null, A.before));
    var marked = el('div', 'sc-marked');
    var float = el('div', 'sc-float');
    T.float.forEach(function (f) {
      var s = el('span');
      s.appendChild(ctx.icon(f[0]));
      s.appendChild(el('span', null, f[1]));
      float.appendChild(s);
    });
    marked.appendChild(float);
    var p = el('p');
    p.appendChild(el('mark', null, A.mark));
    p.appendChild(document.createTextNode(' ' + A.after));
    marked.appendChild(p);
    article.appendChild(marked);
    var lines = el('div', 'sc-lines');
    for (var i = 0; i < 5; i++) lines.appendChild(el('span'));
    article.appendChild(lines);
    view.appendChild(article);

    // The popup.
    var pop = el('div', 'sc-popup');
    var head = el('div', 'sc-pop-head');
    var name = el('strong');
    name.appendChild(ctx.icon('check'));
    name.appendChild(el('span', null, T.name));
    head.appendChild(name);
    head.appendChild(ctx.icon('settings'));
    pop.appendChild(head);
    var ptabs = el('div', 'sc-ptabs');
    T.ptabs.forEach(function (t, n) {
      var s = el('span', null, t);
      if (n === 0) s.setAttribute('data-on', 'true');
      ptabs.appendChild(s);
    });
    pop.appendChild(ptabs);
    var page = el('div', 'sc-pop-page');
    page.appendChild(el('span', 'sc-fav'));
    var pt = el('span');
    pt.appendChild(el('small', null, T.page[0]));
    var domain = el('span');
    domain.appendChild(el('bdi', null, T.page[1])); // an address keeps its own direction
    pt.appendChild(domain);
    page.appendChild(pt);
    pop.appendChild(page);
    pop.appendChild(field(T.title[0], el('span', 'sc-input', T.title[1])));
    var chips = el('div', 'sc-chips');
    T.tags[1].forEach(function (t) {
      var c = el('span');
      if (t[1]) {
        c.setAttribute('data-on', 'true');
        c.appendChild(ctx.icon('check'));
      }
      c.appendChild(el('span', null, t[0]));
      chips.appendChild(c);
    });
    var add = el('span');
    add.appendChild(ctx.icon('plus'));
    add.appendChild(el('span', null, T.tags[2]));
    chips.appendChild(add);
    pop.appendChild(field(T.tags[0], chips));
    var select = el('span', 'sc-input sc-select');
    select.appendChild(el('span', null, T.folder[1]));
    select.appendChild(ctx.icon('chevron'));
    pop.appendChild(field(T.folder[0], select));
    var remind = el('div', 'sc-switch-row');
    var rl = el('span');
    rl.appendChild(ctx.icon('clock'));
    rl.appendChild(document.createTextNode(' ' + T.remind[0]));
    remind.appendChild(rl);
    remind.appendChild(toggle(T.remind[1]));
    pop.appendChild(remind);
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
    foot.appendChild(el('span', null, T.total[0] + ': ' + ctx.num(T.total[1])));
    foot.appendChild(el('span', null, T.all));
    pop.appendChild(foot);
    view.appendChild(pop);

    var toast = el('div', 'sc-toast');
    toast.appendChild(ctx.icon('check'));
    toast.appendChild(el('span', null, T.toast[0]));
    toast.appendChild(el('u', null, T.toast[1]));
    view.appendChild(toast);

    stage.appendChild(view);
    return stage;
  }

  H.scenes.extension = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);

/*
 * Preview scene: a desktop app window (owner's request, 2026-11-30: examples per project type).
 * Browser: window.Hawiya.scenes.desktop. A notes app in a window frame: title bar with window buttons and menus,
 * a folders column, a notes list and the open note, then a status bar. An approximate layout, not a desktop
 * simulation. Sample content in both preview languages, text-only DOM, logical properties, only the identity's
 * CSS variables. The columns give way on a narrow preview (container queries on .scene).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'ملاحظات',
      menus: ['ملف', 'تحرير', 'عرض'],
      action: 'ملاحظة جديدة',
      folders: [
        ['home', 'كل الملاحظات', 12],
        ['user', 'شخصية', 4],
        ['settings', 'العمل', 6],
        ['clock', 'الأرشيف', 2]
      ],
      search: 'ابحث في الملاحظات',
      notes: [
        ['خطة الإطلاق', 'أمس'],
        ['أفكار للتصميم', 'الاثنين'],
        ['قائمة المشتريات', 'الأحد']
      ],
      open: {
        title: 'خطة الإطلاق',
        meta: 'العمل · عُدّلت أمس',
        body: 'نراجع النسخة الأخيرة يوم الأحد، ثم نرسلها إلى العملاء قبل نهاية الشهر.',
        card: ['تذكير', 'اجتماع المراجعة الساعة 10 صباحًا.']
      },
      status: ['حُفظت قبل دقيقة', 'العربية']
    },
    en: {
      app: 'Notes',
      menus: ['File', 'Edit', 'View'],
      action: 'New note',
      folders: [
        ['home', 'All notes', 12],
        ['user', 'Personal', 4],
        ['settings', 'Work', 6],
        ['clock', 'Archive', 2]
      ],
      search: 'Search notes',
      notes: [
        ['Launch plan', 'Yesterday'],
        ['Design ideas', 'Monday'],
        ['Shopping list', 'Sunday']
      ],
      open: {
        title: 'Launch plan',
        meta: 'Work · edited yesterday',
        body: 'We review the last version on Sunday, then send it to customers before the end of the month.',
        card: ['Reminder', 'Review meeting at 10 am.']
      },
      status: ['Saved a minute ago', 'English']
    }
  };

  var CSS = [
    '.sc-desk-stage { padding: var(--space-5) var(--space-4); background: var(--color-surface); }',
    '.sc-win { display: grid; grid-template-rows: auto 1fr auto; min-block-size: 30rem; overflow: hidden; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sc-titlebar { display: flex; align-items: center; gap: var(--space-4); padding-block: var(--space-2); padding-inline: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-dots { display: flex; gap: var(--space-2); }',
    '.sc-dots span { inline-size: 0.75rem; block-size: 0.75rem; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-dots span:nth-child(1) { background: var(--color-danger); }',
    '.sc-dots span:nth-child(2) { background: var(--color-warning); }',
    '.sc-dots span:nth-child(3) { background: var(--color-success); }',
    '.sc-menus { display: flex; gap: var(--space-3); color: var(--color-muted-text); }',
    '.sc-wintitle { flex: 1; text-align: center; font-weight: 700; }',
    '.sc-desk { display: grid; grid-template-columns: minmax(12rem, 15rem) minmax(13rem, 16rem) minmax(0, 1fr); min-block-size: 0; }',
    '.sc-side { display: grid; align-content: start; gap: var(--space-1); padding: var(--space-3); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }',
    '.sc-side .hw-btn { inline-size: 100%; margin-block-end: var(--space-3); }',
    '.sc-folder { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-md); }',
    '.sc-folder > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-side, .sc-notes, .sc-editor { min-inline-size: 0; }',
    '.sc-folder[aria-current] { background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-weight: 700; }',
    '.sc-count { margin-inline-start: auto; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; font-weight: 400; }',
    '.sc-notes { display: grid; align-content: start; border-inline-end: 1px solid var(--color-border); }',
    '.sc-find { display: flex; align-items: center; gap: var(--space-2); margin: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-note { display: grid; gap: var(--space-1); padding-block: var(--space-3); padding-inline: var(--space-3); border-block-end: 1px solid var(--color-border); border-inline-start: 3px solid transparent; }',
    '.sc-note[aria-current] { background: var(--color-surface); border-inline-start-color: var(--color-primary); }',
    '.sc-note small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-editor { display: grid; align-content: start; gap: var(--space-3); padding: var(--space-5); }',
    '.sc-editor h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.sc-editor .sc-meta { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-editor p { margin: 0; }',
    '.sc-statusbar { display: flex; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-1); padding-inline: var(--space-3); background: var(--color-surface); border-block-start: 1px solid var(--color-border); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '@container (max-width: 52rem) { .sc-desk { grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr); } .sc-editor { display: none; } }',
    '@container (max-width: 34rem) { .sc-desk { grid-template-columns: minmax(0, 1fr); } .sc-side, .sc-menus { display: none; } }'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var stage = el('div', 'sc-desk-stage');
    var win = el('div', 'sc-win');

    var bar = el('div', 'sc-titlebar');
    var dots = el('div', 'sc-dots');
    for (var i = 0; i < 3; i++) dots.appendChild(el('span'));
    bar.appendChild(dots);
    var menus = el('div', 'sc-menus');
    T.menus.forEach(function (m) {
      menus.appendChild(el('span', null, m));
    });
    bar.appendChild(menus);
    bar.appendChild(el('div', 'sc-wintitle', T.app));
    win.appendChild(bar);

    var desk = el('div', 'sc-desk');
    var side = el('div', 'sc-side');
    side.appendChild(ctx.button(T.action));
    T.folders.forEach(function (f, n) {
      var row = el('div', 'sc-folder');
      row.appendChild(ctx.icon(f[0]));
      row.appendChild(el('span', null, f[1]));
      row.appendChild(el('span', 'sc-count', ctx.num(f[2])));
      if (n === 0) row.setAttribute('aria-current', 'true');
      side.appendChild(row);
    });
    desk.appendChild(side);

    var notes = el('div', 'sc-notes');
    var find = el('div', 'sc-find');
    find.appendChild(ctx.icon('search'));
    find.appendChild(el('span', null, T.search));
    notes.appendChild(find);
    T.notes.forEach(function (note, n) {
      var item = el('div', 'sc-note');
      item.appendChild(el('strong', null, note[0]));
      item.appendChild(el('small', null, note[1]));
      if (n === 0) item.setAttribute('aria-current', 'true');
      notes.appendChild(item);
    });
    desk.appendChild(notes);

    var editor = el('div', 'sc-editor');
    editor.appendChild(el('h2', null, T.open.title));
    editor.appendChild(el('div', 'sc-meta', T.open.meta));
    editor.appendChild(el('p', null, T.open.body));
    editor.appendChild(ctx.card(T.open.card[0], T.open.card[1]));
    desk.appendChild(editor);
    win.appendChild(desk);

    var status = el('div', 'sc-statusbar');
    status.appendChild(el('span', null, T.status[0]));
    status.appendChild(el('span', null, T.status[1]));
    win.appendChild(status);

    stage.appendChild(win);
    return stage;
  }

  H.scenes.desktop = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);

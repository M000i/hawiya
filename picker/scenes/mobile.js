/*
 * Preview scene: phone screens (task 2.7, R-028/R-034; made complete on the owner's request, 2026-11-30: «the
 * example of each project type shows as much as possible of what the user may use»).
 * Browser: window.Hawiya.scenes.mobile.
 *
 * Three screens of one app, side by side where they fit and one under the other on a narrow preview:
 *   1. home: the greeting with the account and alerts, search, filter chips, a progress card, today's tasks with
 *      ticks and labels, the floating add key and the tab bar with a count;
 *   2. a new task: back and save in the bar, a field, a priority switch, rows that open a choice, switches, the
 *      people on it, a note, and the main key with a quieter one in a bar at the bottom;
 *   3. settings: the profile, grouped rows with values and a switch, the sign-out row, and a confirmation
 *      sheet risen from the bottom over a veil.
 * An approximate layout in fixed-width frames (plan.md: not a device simulation); the tool shows the "approximate"
 * label next to the scene keys. Sample content in both preview languages, text-only DOM, logical properties,
 * only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      time: '9:41',
      hello: ['صباح الخير', 'سارة', 'س'],
      search: 'ابحث في مهامك',
      chips: ['الكل', 'اليوم', 'العمل', 'لاحقًا'],
      card: ['أنجزت 3 من 5', 'استمر، بقي القليل.'],
      progress: 0.6,
      title: 'مهام اليوم',
      all: 'عرض الكل',
      tasks: [
        ['مراجعة التصميم', 'قبل الظهر', 'عاجل', 'danger', true],
        ['اجتماع الفريق', 'الساعة 2', 'عمل', 'info', false],
        ['إرسال الفاتورة', 'اليوم', 'مالية', 'success', false]
      ],
      tabs: [
        ['home', 'الرئيسية', 0],
        ['check', 'المهام', 0],
        ['bell', 'التنبيهات', 2],
        ['user', 'الحساب', 0]
      ],
      add: {
        title: 'مهمة جديدة',
        save: 'حفظ',
        name: ['اسم المهمة', 'تجهيز عرض العميل'],
        priority: ['الأولوية', ['منخفضة', 'متوسطة', 'عالية']],
        rows: [
          ['clock', 'الموعد', 'غدًا، 10 صباحًا'],
          ['user', 'المسؤول', 'خالد'],
          ['bell', 'التذكير', 'قبل ساعة']
        ],
        switches: [
          ['تكرار كل أسبوع', true],
          ['مشاركة مع الفريق', false]
        ],
        people: ['المشاركون', ['خ', 'م', 'ن'], 2],
        note: ['ملاحظة', 'أضف رابط الملف قبل الاجتماع.'],
        action: 'أضف مهمة',
        later: 'احفظ كمسودة'
      },
      settings: {
        title: 'الإعدادات',
        profile: ['سارة أحمد', 'sara@example.com', 'س'],
        groups: [
          [
            'الحساب',
            [
              ['user', 'الملف الشخصي', ''],
              ['bell', 'الإشعارات', 'مفعّلة'],
              ['settings', 'اللغة', 'العربية']
            ]
          ],
          ['المظهر', [['clock', 'الوضع الليلي', 'switch']]]
        ],
        out: 'تسجيل الخروج',
        sheet: ['حذف المهمة؟', 'لا يمكن التراجع عن هذا، وستُحذف معها كل تعليقاتها.', 'احذف', 'إلغاء']
      }
    },
    en: {
      time: '9:41',
      hello: ['Good morning', 'Sara', 'S'],
      search: 'Search your tasks',
      chips: ['All', 'Today', 'Work', 'Later'],
      card: ['3 of 5 done', 'Keep going, almost there.'],
      progress: 0.6,
      title: "Today's tasks",
      all: 'See all',
      tasks: [
        ['Review the design', 'Before noon', 'Urgent', 'danger', true],
        ['Team meeting', 'At 2', 'Work', 'info', false],
        ['Send the invoice', 'Today', 'Finance', 'success', false]
      ],
      tabs: [
        ['home', 'Home', 0],
        ['check', 'Tasks', 0],
        ['bell', 'Alerts', 2],
        ['user', 'Account', 0]
      ],
      add: {
        title: 'New task',
        save: 'Save',
        name: ['Task name', 'Prepare the client deck'],
        priority: ['Priority', ['Low', 'Medium', 'High']],
        rows: [
          ['clock', 'Due', 'Tomorrow, 10 am'],
          ['user', 'Owner', 'Khalid'],
          ['bell', 'Reminder', 'An hour before']
        ],
        switches: [
          ['Repeat every week', true],
          ['Share with the team', false]
        ],
        people: ['People', ['K', 'M', 'N'], 2],
        note: ['Note', 'Add the file link before the meeting.'],
        action: 'Add task',
        later: 'Save as draft'
      },
      settings: {
        title: 'Settings',
        profile: ['Sara Ahmed', 'sara@example.com', 'S'],
        groups: [
          [
            'Account',
            [
              ['user', 'Profile', ''],
              ['bell', 'Notifications', 'On'],
              ['settings', 'Language', 'English']
            ]
          ],
          ['Look', [['clock', 'Dark mode', 'switch']]]
        ],
        out: 'Sign out',
        sheet: ['Delete the task?', 'This cannot be undone, and all its comments go with it.', 'Delete', 'Cancel']
      }
    }
  };

  var CSS = [
    '.sc-phone-stage { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(16.5rem, 100%), 1fr)); justify-items: center; padding: var(--space-5) var(--space-3); background: var(--color-surface); }',
    '.sc-phone { position: relative; display: grid; grid-template-rows: auto auto minmax(0, 1fr) auto; inline-size: min(20rem, 100%); block-size: 36rem; overflow: hidden; background: var(--color-background); border: 7px solid var(--color-on-surface); border-radius: 2rem; }',
    '.sc-status { display: flex; align-items: center; justify-content: space-between; padding-block: var(--space-1); padding-inline: var(--space-5); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.sc-signal { display: flex; align-items: end; gap: 2px; block-size: 0.7em; }',
    '.sc-signal span { inline-size: 3px; border-radius: 1px; background: currentColor; }',
    '.sc-signal span:nth-child(1) { block-size: 40%; } .sc-signal span:nth-child(2) { block-size: 70%; } .sc-signal span:nth-child(3) { block-size: 100%; }',
    '.sc-signal b { inline-size: 1.4em; block-size: 0.7em; margin-inline-start: var(--space-1); border: 1.5px solid currentColor; border-radius: 3px; background: linear-gradient(90deg, currentColor 70%, transparent 70%); background-clip: content-box; padding: 1px; }',
    '.sc-appbar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); }',
    '.sc-appbar h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-hello { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sc-hello > span:last-child { display: grid; line-height: 1.3; }',
    '.sc-hello small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-hello strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.sc-people { display: flex; }',
    '.sc-people .sc-avatar { border: 2px solid var(--color-background); }',
    '.sc-people .sc-avatar + .sc-avatar { margin-inline-start: -0.55em; }',
    '.sc-iconbtn { position: relative; display: grid; place-items: center; flex: none; inline-size: 2.3rem; block-size: 2.3rem; border-radius: var(--radius-full); background: var(--color-surface); }',
    '.sc-dot { position: absolute; inset-block-start: 4px; inset-inline-end: 4px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--color-danger); border: 2px solid var(--color-surface); }',
    '.sc-body { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; align-content: start; gap: var(--space-3); padding-block: var(--space-1) var(--space-4); padding-inline: var(--space-4); overflow: hidden; }',
    '.sc-search { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-surface); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.sc-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-chips span { padding-block: 2px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.sc-chips span[data-on="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.sc-progress { display: block; block-size: 0.45em; margin-block-start: calc(-1 * var(--space-1)); overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-progress span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-success); }',
    '.sc-section { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); }',
    '.sc-section strong { font-family: var(--font-heading); }',
    '.sc-section span { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-list { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sc-list li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-list li[data-done="true"] .sc-task strong { color: var(--color-muted-text); text-decoration: line-through; }',
    '.sc-task { display: grid; flex: 1; gap: 2px; min-inline-size: 0; }',
    '.sc-task small { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.25em; block-size: 1.25em; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-box[data-on="true"] { color: var(--color-on-primary); background: var(--color-success); border-color: var(--color-success); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-tag { padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-tag[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="info"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sc-fab { position: absolute; inset-block-end: 4.6rem; inset-inline-end: var(--space-4); display: grid; place-items: center; inline-size: 3.2rem; block-size: 3.2rem; color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sc-tabs { display: flex; justify-content: space-around; padding-block: var(--space-2) var(--space-3); background: var(--color-background); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.sc-tabs > span { position: relative; display: grid; justify-items: center; gap: 2px; }',
    '.sc-tabs > span[aria-current] { color: var(--color-accent-text); font-weight: 700; }',
    '.sc-tabs b { position: absolute; inset-block-start: -4px; inset-inline-start: 55%; min-inline-size: 1.3em; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-danger); font-size: 0.75em; line-height: 1.4; text-align: center; font-variant-numeric: tabular-nums; }',
    // The new task.
    '.sc-back { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sc-back .hw-icon { transform: rotate(180deg); }',
    '.sc-appbar u { color: var(--color-accent-text); font-weight: 700; text-decoration: none; }',
    '.sc-field { display: grid; gap: var(--space-1); font-size: var(--sc-small); }',
    '.sc-field > span:first-child { font-weight: 700; }',
    '.sc-input { padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); }',
    '.sc-input[data-focus="true"] { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 22%, transparent); }',
    '.sc-seg { display: flex; gap: 2px; padding: 3px; background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-seg span { flex: 1; padding-block: var(--space-1); border-radius: var(--radius-sm); text-align: center; color: var(--color-muted-text); }',
    '.sc-seg span[data-on="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-rows { display: grid; overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-rows > div { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); }',
    '.sc-rows > div + div { border-block-start: 1px solid var(--color-border); }',
    '.sc-rows > div > span:nth-child(2) { flex: 1; min-inline-size: 0; }',
    '.sc-rows small { color: var(--color-muted-text); text-align: end; }',
    '.sc-rows .hw-icon { color: var(--color-muted-text); }',
    '.sc-rows > div > .hw-icon:first-child { color: var(--color-accent-text); }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.sc-switch[data-on="true"] { background: var(--color-primary); }',
    '.sc-switch[data-on="true"]::after { inset-inline-start: calc(100% - 1.3em); }',
    '.sc-more { display: inline-grid; place-items: center; min-inline-size: 2.2em; block-size: 2.2em; margin-inline-start: -0.55em; border-radius: var(--radius-full); border: 2px solid var(--color-background); background: var(--color-surface); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-actionbar { display: grid; gap: var(--space-1); padding-block: var(--space-3); padding-inline: var(--space-4); background: var(--color-background); border-block-start: 1px solid var(--color-border); }',
    '.sc-actionbar .hw-btn { inline-size: 100%; }',
    '.sc-quiet { justify-self: center; color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; }',
    // Settings and the confirmation sheet.
    '.sc-profile { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-profile .sc-avatar { inline-size: 3em; block-size: 3em; font-size: var(--sc-body); }',
    '.sc-profile > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-profile small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-group-title { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-out { color: var(--color-danger); font-weight: 700; font-size: var(--sc-small); text-align: center; }',
    '.sc-veil { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-on-surface) 40%, transparent); }',
    '.sc-sheet { position: absolute; inset-inline: 0; inset-block-end: 0; display: grid; gap: var(--space-3); padding: var(--space-3) var(--space-4) var(--space-5); background: var(--color-background); border-start-start-radius: 1.25rem; border-start-end-radius: 1.25rem; box-shadow: var(--shadow-lg); text-align: center; }',
    '.sc-handle { justify-self: center; inline-size: 2.5rem; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-sheet h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-sheet p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-danger, .sc-cancel { padding-block: var(--space-2); border-radius: var(--radius-md); font-weight: 700; }',
    '.sc-danger { color: var(--color-background); background: var(--color-danger); }',
    '.sc-cancel { color: var(--color-on-surface); border: 1px solid var(--color-control-border); }'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var stage = el('div', 'sc-phone-stage');

    function quiet(node) {
      if (node.tagName === 'BUTTON') node.tabIndex = -1;
      return node;
    }
    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    function phone(label) {
      var p = el('div', 'sc-phone');
      p.setAttribute('role', 'group');
      p.setAttribute('aria-label', label);
      var status = el('div', 'sc-status');
      status.setAttribute('dir', 'ltr');
      status.appendChild(el('span', null, T.time));
      var signal = el('span', 'sc-signal');
      signal.appendChild(el('span'));
      signal.appendChild(el('span'));
      signal.appendChild(el('span'));
      signal.appendChild(el('b'));
      status.appendChild(signal);
      p.appendChild(status);
      return p;
    }
    function iconButton(meaning, dot) {
      var b = el('span', 'sc-iconbtn');
      b.appendChild(ctx.icon(meaning));
      if (dot) b.appendChild(el('span', 'sc-dot'));
      return b;
    }
    function toggle(on) {
      var s = el('span', 'sc-switch');
      s.setAttribute('data-on', String(on));
      return s;
    }

    // 1. Home.
    var home = phone(T.title);
    var bar = el('header', 'sc-appbar');
    var hello = el('div', 'sc-hello');
    hello.appendChild(avatar(T.hello[2]));
    var greet = el('span');
    greet.appendChild(el('small', null, T.hello[0]));
    greet.appendChild(el('strong', null, T.hello[1]));
    hello.appendChild(greet);
    bar.appendChild(hello);
    bar.appendChild(iconButton('bell', true));
    home.appendChild(bar);
    var body = el('div', 'sc-body');
    var search = el('div', 'sc-search');
    search.appendChild(ctx.icon('search'));
    search.appendChild(el('span', null, T.search));
    body.appendChild(search);
    var chips = el('div', 'sc-chips');
    T.chips.forEach(function (c, i) {
      var s = el('span', null, c);
      if (i === 1) s.setAttribute('data-on', 'true');
      chips.appendChild(s);
    });
    body.appendChild(chips);
    body.appendChild(ctx.card(T.card[0], T.card[1]));
    var progress = el('span', 'sc-progress');
    var fill = el('span');
    fill.style.inlineSize = Math.round(T.progress * 100) + '%';
    progress.appendChild(fill);
    body.appendChild(progress);
    var section = el('div', 'sc-section');
    section.appendChild(el('strong', null, T.title));
    section.appendChild(el('span', null, T.all));
    body.appendChild(section);
    var list = el('ul', 'sc-list');
    T.tasks.forEach(function (task) {
      var li = el('li');
      if (task[4]) li.setAttribute('data-done', 'true');
      var tick = el('span', 'sc-box');
      if (task[4]) {
        tick.setAttribute('data-on', 'true');
        tick.appendChild(ctx.icon('check'));
      }
      li.appendChild(tick);
      var tx = el('span', 'sc-task');
      tx.appendChild(el('strong', null, task[0]));
      var meta = el('small');
      meta.appendChild(el('span', null, task[1]));
      var tag = el('span', 'sc-tag', task[2]);
      tag.setAttribute('data-tone', task[3]);
      meta.appendChild(tag);
      tx.appendChild(meta);
      li.appendChild(tx);
      list.appendChild(li);
    });
    body.appendChild(list);
    home.appendChild(body);
    var tabs = el('nav', 'sc-tabs');
    T.tabs.forEach(function (tab, i) {
      var t = el('span');
      t.appendChild(ctx.icon(tab[0]));
      t.appendChild(el('span', null, tab[1]));
      if (tab[2]) t.appendChild(el('b', null, ctx.num(tab[2])));
      if (i === 0) t.setAttribute('aria-current', 'page');
      tabs.appendChild(t);
    });
    home.appendChild(tabs);
    var fab = el('span', 'sc-fab');
    fab.appendChild(ctx.icon('plus'));
    home.appendChild(fab);
    stage.appendChild(home);

    // 2. A new task.
    var A = T.add;
    var add = phone(A.title);
    var bar2 = el('header', 'sc-appbar');
    var back = el('span', 'sc-back');
    back.appendChild(ctx.icon('arrow'));
    back.appendChild(el('h2', null, A.title));
    bar2.appendChild(back);
    bar2.appendChild(el('u', null, A.save));
    add.appendChild(bar2);
    var body2 = el('div', 'sc-body');
    var name = el('div', 'sc-field');
    name.appendChild(el('span', null, A.name[0]));
    var input = el('span', 'sc-input', A.name[1]);
    input.setAttribute('data-focus', 'true');
    name.appendChild(input);
    body2.appendChild(name);
    var pr = el('div', 'sc-field');
    pr.appendChild(el('span', null, A.priority[0]));
    var seg = el('div', 'sc-seg');
    A.priority[1].forEach(function (p, i) {
      var s = el('span', null, p);
      if (i === 2) s.setAttribute('data-on', 'true');
      seg.appendChild(s);
    });
    pr.appendChild(seg);
    body2.appendChild(pr);
    var rows = el('div', 'sc-rows');
    A.rows.forEach(function (r) {
      var row = el('div');
      row.appendChild(ctx.icon(r[0]));
      row.appendChild(el('span', null, r[1]));
      row.appendChild(el('small', null, r[2]));
      row.appendChild(ctx.icon('chevron'));
      rows.appendChild(row);
    });
    body2.appendChild(rows);
    var switches = el('div', 'sc-rows');
    A.switches.forEach(function (s) {
      var row = el('div');
      row.appendChild(ctx.icon(s[1] ? 'undo' : 'user'));
      row.appendChild(el('span', null, s[0]));
      row.appendChild(toggle(s[1]));
      switches.appendChild(row);
    });
    body2.appendChild(switches);
    var people = el('div', 'sc-field');
    people.appendChild(el('span', null, A.people[0]));
    var faces = el('div', 'sc-people');
    A.people[1].forEach(function (p) {
      faces.appendChild(avatar(p));
    });
    faces.appendChild(el('span', 'sc-more', '+' + ctx.num(A.people[2])));
    people.appendChild(faces);
    body2.appendChild(people);
    var note = el('div', 'sc-field');
    note.appendChild(el('span', null, A.note[0]));
    note.appendChild(el('span', 'sc-input', A.note[1]));
    body2.appendChild(note);
    add.appendChild(body2);
    // The main key stays at the bottom of the screen, over what scrolls.
    var actionbar = el('div', 'sc-actionbar');
    actionbar.appendChild(quiet(ctx.button(A.action)));
    actionbar.appendChild(el('span', 'sc-quiet', A.later));
    add.appendChild(actionbar);
    stage.appendChild(add);

    // 3. Settings, with a confirmation sheet open.
    var S = T.settings;
    var set = phone(S.title);
    var bar3 = el('header', 'sc-appbar');
    bar3.appendChild(el('h2', null, S.title));
    bar3.appendChild(iconButton('search', false));
    set.appendChild(bar3);
    var body3 = el('div', 'sc-body');
    var profile = el('div', 'sc-profile');
    profile.appendChild(avatar(S.profile[2]));
    var pt = el('span');
    pt.appendChild(el('strong', null, S.profile[0]));
    var mail = el('small');
    mail.appendChild(el('bdi', null, S.profile[1])); // an address keeps its own direction
    pt.appendChild(mail);
    profile.appendChild(pt);
    body3.appendChild(profile);
    S.groups.forEach(function (g) {
      body3.appendChild(el('span', 'sc-group-title', g[0]));
      var gr = el('div', 'sc-rows');
      g[1].forEach(function (r) {
        var row = el('div');
        row.appendChild(ctx.icon(r[0]));
        row.appendChild(el('span', null, r[1]));
        if (r[2] === 'switch') row.appendChild(toggle(true));
        else {
          if (r[2]) row.appendChild(el('small', null, r[2]));
          row.appendChild(ctx.icon('chevron'));
        }
        gr.appendChild(row);
      });
      body3.appendChild(gr);
    });
    body3.appendChild(el('span', 'sc-out', S.out));
    set.appendChild(body3);
    set.appendChild(el('span', 'sc-veil'));
    var sheet = el('div', 'sc-sheet');
    sheet.appendChild(el('span', 'sc-handle'));
    sheet.appendChild(el('h3', null, S.sheet[0]));
    sheet.appendChild(el('p', null, S.sheet[1]));
    sheet.appendChild(el('span', 'sc-danger', S.sheet[2]));
    sheet.appendChild(el('span', 'sc-cancel', S.sheet[3]));
    set.appendChild(sheet);
    stage.appendChild(set);

    return stage;
  }

  H.scenes.mobile = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);

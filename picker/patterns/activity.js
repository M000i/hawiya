/*
 * Pattern «Activity log» (catalog plan, phase 3, batch 2, 2026-12-08): a record of what happened that nobody edits:
 * who did what, to which item, and when: a project's activity, a shared space's history, an admin's audit trail.
 * Three forms: a timeline by day, a feed with filters, an audit table. Each form is its markup (a tree that
 * js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
 * screens first; the second layout starts at 768px.
 * Browser: registers on window.Hawiya.patterns; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/patterns.js'));
  else root.Hawiya.patterns.register(factory(root.Hawiya.patterns));
})(typeof self !== 'undefined' ? self : this, function (pt) {
  'use strict';

  var both = pt.both;
  var h = pt.tag;
  var TITLE = both('سجل النشاط', 'Activity log');
  // The people: name, initial, the tint of their round mark.
  var P = {
    sara: [both('سارة القحطاني', 'Sara Alqahtani'), both('س', 'S'), 'a'],
    fahad: [both('فهد العتيبي', 'Fahad Alotaibi'), both('ف', 'F'), 'b'],
    noura: [both('نورة الشهري', 'Noura Alshehri'), both('ن', 'N'), 'c'],
    abdullah: [both('عبدالله الحربي', 'Abdullah Alharbi'), both('ع', 'A'), 'b'],
    reem: [both('ريم الدوسري', 'Reem Aldosari'), both('ر', 'R'), 'a']
  };
  // An entry: who, what they did, the item (a link), what follows, the time, its kind, its day.
  var ENTRIES = [
    [
      'sara',
      both(' نقلت ', ' moved '),
      both('«تصميم الشعار»', '“Logo design”'),
      both(' إلى «قيد المراجعة»', ' to “In review”'),
      both('10:42 ص', '10:42 AM'),
      'status',
      0
    ],
    [
      'fahad',
      both(' علّق على ', ' commented on '),
      both('«صفحة الأسعار»', '“Pricing page”'),
      null,
      both('9:15 ص', '9:15 AM'),
      'comment',
      0
    ],
    [
      'noura',
      both(' رفعت الملف ', ' uploaded '),
      both('«دليل الهوية.pdf»', '“Brand guide.pdf”'),
      null,
      both('8:03 ص', '8:03 AM'),
      'file',
      0
    ],
    [
      'abdullah',
      both(' أضاف ', ' added '),
      both('ريم الدوسري', 'Reem Aldosari'),
      both(' إلى المشروع', ' to the project'),
      both('4:30 م', '4:30 PM'),
      'member',
      1
    ],
    [
      'reem',
      both(' أنشأت المهمة ', ' created the task '),
      both('«تصوير المنتجات»', '“Product photos”'),
      null,
      both('2:10 م', '2:10 PM'),
      'status',
      1
    ],
    [
      'sara',
      both(' أغلقت المهمة ', ' closed the task '),
      both('«مراجعة الألوان»', '“Colour review”'),
      null,
      both('11:20 ص', '11:20 AM'),
      'status',
      2
    ]
  ];
  var DAYS = [both('اليوم', 'Today'), both('أمس', 'Yesterday'), both('6 ديسمبر 2026', '6 Dec 2026')];
  var KINDS = {
    comment: ['❞', both('تعليق', 'Comment')],
    status: ['⇄', both('تغيير حالة', 'Status change')],
    file: ['↑', both('ملف', 'File')],
    member: ['+', both('عضو', 'Member')]
  };
  // The sentence: the actor bold, the item a link that opens it.
  function sentence(c, e) {
    return h('p.' + c + '-say', h('b', P[e[0]][0]), e[1], h('a', { href: '#' }, e[2]), e[3]);
  }
  function sayCss(c) {
    return (
      '.' +
      c +
      '-say { margin: 0; }\n' +
      '.' +
      c +
      '-say b { font-weight: 700; }\n' +
      '.' +
      c +
      '-say a { color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n'
    );
  }
  function time(c, e) {
    return h('time.' + c + '-time', e[4]);
  }
  function timeCss(c) {
    return (
      '.' +
      c +
      '-time { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n'
    );
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  return {
    id: 'activity',
    forms: [
      {
        id: 'timeline',
        name: both('خط زمني', 'Timeline'),
        fit: both('لسجل يُقرأ بالتسلسل يومًا بيوم', 'For a log read in order, day by day'),
        layout: both(
          [
            'في الأعلى: العنوان وسطر باهت يقول إن السجل لا يُعدَّل.',
            'ثم أيام متتالية، لكل يوم عنوان صغير باهت («اليوم»، «أمس»، ثم التاريخ) يبقى ظاهرًا أعلى الشاشة عند التمرير.',
            'تحت كل يوم الأحداث على خط عمودي رفيع في جهة البداية: لكل حدث دائرة صغيرة بالحرف الأول من اسم الفاعل على لون فاتح، ثم الجملة: الفاعل بخط عريض، والعنصر رابطًا يفتحه، ثم الوقت بأرقام باهتة تحت الجملة.',
            'في النهاية زر هادئ «عرض نشاط أقدم».',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 720px، والوقت في عمود خاص به في نهاية كل سطر.'
          ],
          [
            'At the top: the title and a muted line saying the log cannot be edited.',
            'Then the days in turn, each with a small muted heading («Today», «Yesterday», then the date) that stays at the top of the screen while scrolling.',
            "Under each day the events on a thin vertical line at the start: each event has a small circle with the first letter of the actor's name on a light tint, then the sentence: the actor in bold, the item as a link that opens it, then the time in muted numerals under the sentence.",
            'At the end a quiet «Show older activity» key.',
            'From 768px: one centered column at most 720px wide, with the time in a column of its own at the end of each line.'
          ]
        ),
        tree: h(
          'main.pt-tl',
          h(
            'header.pt-tl-head',
            h('h1', TITLE),
            h(
              'p',
              both(
                'من فعل ماذا ومتى في «هوية مقهى بُن»؛ لا يُعدَّل',
                'Who did what and when in “Bun Café identity”; it cannot be edited'
              )
            )
          ),
          DAYS.map(function (day, d) {
            return h(
              'section.pt-tl-day',
              h('h2', day),
              h(
                'ol.pt-tl-list',
                ENTRIES.filter(function (e) {
                  return e[6] === d;
                }).map(function (e) {
                  var who = P[e[0]];
                  return h(
                    'li',
                    h('span.pt-tl-av.pt-tl-' + who[2], { 'aria-hidden': 'true' }, who[1]),
                    sentence('pt-tl', e),
                    time('pt-tl', e)
                  );
                })
              )
            );
          }),
          h('button.pt-tl-more', { type: 'button' }, both('عرض نشاط أقدم', 'Show older activity'))
        ),
        css:
          '.pt-tl' +
          BASE +
          '.pt-tl-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-tl-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-tl-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tl-day { display: grid; gap: var(--space-2); }\n' +
          '.pt-tl-day h2 { position: sticky; inset-block-start: 0; z-index: 2; margin: 0; padding-block: var(--space-2); background: var(--color-background); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-tl-list { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-tl-list li:not(:last-child)::before { content: ""; position: absolute; inset-block-start: calc(var(--space-2) + 40px); inset-block-end: calc(4px - var(--space-2)); inset-inline-start: 17px; inline-size: 2px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-tl-list li { position: relative; display: grid; grid-template-columns: 36px minmax(0, 1fr); column-gap: var(--space-3); row-gap: var(--space-1); padding-block: var(--space-2); }\n' +
          '.pt-tl-av { position: relative; z-index: 1; grid-row: span 2; inline-size: 36px; block-size: 36px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-tl-b { background: color-mix(in srgb, var(--color-secondary) 22%, var(--color-surface)); }\n' +
          '.pt-tl-c { background: color-mix(in srgb, var(--color-success) 20%, var(--color-surface)); }\n' +
          '.pt-tl-say { padding-block-start: var(--space-1); }\n' +
          sayCss('pt-tl') +
          timeCss('pt-tl') +
          '.pt-tl-more { justify-self: center; min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-tl { grid-template-columns: minmax(0, 720px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-tl-head h1 { font-size: var(--font-size-2xl); }\n  .pt-tl-list li { grid-template-columns: 36px minmax(0, 1fr) auto; align-items: start; }\n  .pt-tl-av { grid-row: auto; }\n  .pt-tl-time { padding-block-start: var(--space-1); }\n}'
      },
      {
        id: 'feed',
        name: both('موجز بتصفية', 'Filtered feed'),
        fit: both('حين يبحث الناس عن نوع واحد من النشاط', 'When people look for one kind of activity'),
        layout: both(
          [
            'في الأعلى: العنوان، ثم حقل بحث بعرض الشاشة.',
            'ثم شرائح التصفية بأنواع النشاط (الكل، التعليقات، تغيير الحالة، الملفات، الأعضاء) وعددها بجانب كل منها، تلتف على أكثر من سطر ولا تتمرر جانبيًا، والمختارة بلون الأساسي.',
            'ثم الأحداث صفوفًا في بطاقة واحدة يفصل بينها خط رفيع: مربع صغير مدوّر في البداية فيه رمز النوع على لون فاتح من لونه (التعليق بلون المعلومات، الحالة بالأساسي، الملف بالتحذير، العضو بالنجاح)، ثم الجملة والفاعل فيها عريض والعنصر رابط، والوقت تحتها باهتًا.',
            'في النهاية زر ثانوي «تحميل المزيد» في الوسط.',
            'من 768px: الشرائح عمود جانبي ثابت في جهة البداية بعرض 220px (كل نوع سطر وعدده في نهايته)، والأحداث بجانبه، وحقل البحث في نهاية سطر العنوان.'
          ],
          [
            'At the top: the title, then a full-width search field.',
            'Then the filter chips by kind of activity (all, comments, status changes, files, members) with a count beside each, wrapping onto more lines instead of scrolling sideways, the chosen one in the primary color.',
            "Then the events as rows in one card, split by thin lines: a small rounded square at the start with the kind's symbol on a light tint of its color (comments in the info color, status in the primary, files in the warning, members in the success), then the sentence with the actor in bold and the item as a link, and the time muted under it.",
            'At the end a centered secondary «Load more» key.',
            'From 768px: the chips become a side column at the start, 220px wide, that stays in view (each kind a line with its count at the end), the events beside it, and the search field at the end of the title line.'
          ]
        ),
        boxed: {
          ar: ['مربع صغير مدوّر في البداية فيه رمز النوع', 'في البداية رمز النوع في حاويته'],
          en: [
            "a small rounded square at the start with the kind's symbol",
            "at the start the kind's symbol in its container (Iconography)"
          ]
        },
        icons: ['pt-feed-tile'],
        tree: h(
          'main.pt-feed',
          h(
            'header.pt-feed-head',
            h('h1', both('النشاط', 'Activity')),
            h(
              'label.pt-feed-search',
              h('span.pt-feed-sr', both('ابحث في النشاط', 'Search the activity')),
              h('input', { type: 'search', placeholder: both('ابحث باسم أو عنصر', 'Search by name or item') })
            )
          ),
          h(
            'div.pt-feed-filters',
            { role: 'group', 'aria-label': both('نوع النشاط', 'Kind of activity') },
            [
              [both('الكل', 'All'), '128'],
              [both('التعليقات', 'Comments'), '34'],
              [both('تغيير الحالة', 'Status changes'), '61'],
              [both('الملفات', 'Files'), '22'],
              [both('الأعضاء', 'Members'), '11']
            ].map(function (f, i) {
              return h(
                'button.pt-feed-filter',
                { type: 'button', 'aria-pressed': i ? 'false' : 'true' },
                h('span', f[0]),
                h('span.pt-feed-count', f[1])
              );
            })
          ),
          h(
            'div.pt-feed-main',
            h(
              'ul.pt-feed-list',
              ENTRIES.map(function (e) {
                var k = KINDS[e[5]];
                return h(
                  'li',
                  h('span.pt-feed-tile.pt-feed-' + e[5], { role: 'img', 'aria-label': k[1] }, k[0]),
                  h('div', sentence('pt-feed', e), h('time.pt-feed-time', DAYS[e[6]], both('، ', ', '), e[4]))
                );
              })
            ),
            h('button.pt-feed-more', { type: 'button' }, both('تحميل المزيد', 'Load more'))
          )
        ),
        css:
          '.pt-feed' +
          BASE +
          '.pt-feed-head { display: grid; gap: var(--space-3); }\n' +
          '.pt-feed-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          srCss('pt-feed') +
          '.pt-feed-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-feed-filters { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-feed-filter { flex: none; display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-feed-filter[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }\n' +
          '.pt-feed-count { font-family: var(--font-numerals); opacity: 0.75; }\n' +
          '.pt-feed-main { display: grid; gap: var(--space-4); align-content: start; }\n' +
          '.pt-feed-list { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-feed-list li { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-feed-list li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-feed-list li > div { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-feed-tile { flex: none; inline-size: 40px; block-size: 40px; display: grid; place-items: center; border-radius: var(--radius-md); font-size: var(--font-size-lg); font-weight: 700; background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: color-mix(in srgb, var(--color-primary) 70%, var(--color-on-surface)); }\n' +
          '.pt-feed-comment { background: color-mix(in srgb, var(--color-info) 16%, transparent); color: color-mix(in srgb, var(--color-info) 70%, var(--color-on-surface)); }\n' +
          '.pt-feed-file { background: color-mix(in srgb, var(--color-warning) 20%, transparent); color: color-mix(in srgb, var(--color-warning) 60%, var(--color-on-surface)); }\n' +
          '.pt-feed-member { background: color-mix(in srgb, var(--color-success) 16%, transparent); color: color-mix(in srgb, var(--color-success) 70%, var(--color-on-surface)); }\n' +
          sayCss('pt-feed') +
          timeCss('pt-feed') +
          '.pt-feed-more { justify-self: center; min-block-size: 44px; padding-inline: var(--space-6); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-feed { grid-template-columns: 220px minmax(0, 1fr); column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-feed-head { grid-column: 1 / -1; grid-template-columns: minmax(0, 1fr) minmax(0, 320px); align-items: center; }\n  .pt-feed-head h1 { font-size: var(--font-size-2xl); }\n  .pt-feed-filters { position: sticky; inset-block-start: var(--space-6); align-self: start; flex-direction: column; flex-wrap: nowrap; gap: var(--space-1); }\n  .pt-feed-filter { justify-content: space-between; min-block-size: 44px; border-color: transparent; border-radius: var(--radius-md); background: none; }\n  .pt-feed-filter[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 12%, transparent); border-color: transparent; color: var(--color-accent-text); }\n}'
      },
      {
        id: 'table',
        name: both('جدول تدقيق', 'Audit table'),
        fit: both('لمدير يراجع الصلاحيات والتغييرات', 'For an admin checking access and changes'),
        layout: both(
          [
            'في الأعلى: العنوان وسطر باهت في البداية، وزر ثانوي «تصدير CSV» في النهاية.',
            'ثم شريط تصفية بحقول لها عناوين: الشخص، النوع (قائمتان منسدلتان)، ثم «من» و«إلى» للتاريخ؛ خانتان في كل سطر على الجوال، وأربع في سطر واحد من 768px.',
            'ثم السجل جدولًا حقيقيًا بأعمدة: الوقت، الشخص، الإجراء، العنصر رابطًا، «من ← إلى» (القيمة القديمة باهتة والجديدة عريضة)، وعنوان IP والجهاز بخط صغير باهت.',
            'على الجوال يصير كل صف بطاقة دون تمرير جانبي: الشخص عريضًا والوقت في النهاية، ثم الإجراء والعنصر، ثم التغيير، ثم IP والجهاز؛ والخانة الفارغة لا تظهر.',
            'من 768px: الجدول كاملًا داخل إطار يتمرر عموديًا، وصف العناوين ثابت أعلاه عند التمرير.'
          ],
          [
            'At the top: the title and a muted line at the start, and a secondary «Export CSV» key at the end.',
            'Then a filter bar of labelled fields: person, kind (two drop-downs), then «From» and «To» for the date; two to a line on a phone, all four on one line from 768px.',
            'Then the log as a real table with columns: time, person, action, the item as a link, «from → to» (the old value muted, the new one bold), and the IP address and device in small muted text.',
            'On a phone each row becomes a card with no sideways scrolling: the person in bold and the time at the end, then the action and the item, then the change, then the IP and device; an empty cell does not show.',
            'From 768px: the full table inside a frame that scrolls up and down, with the header row fixed at its top while scrolling.'
          ]
        ),
        tree: h(
          'main.pt-audit',
          h(
            'header.pt-audit-head',
            h(
              'div',
              h('h1', both('سجل التدقيق', 'Audit log')),
              h(
                'p',
                both(
                  'كل إجراء في مساحة العمل، لا يُعدَّل ولا يُحذف',
                  'Every action in the workspace; it cannot be edited or deleted'
                )
              )
            ),
            h('button.pt-audit-export', { type: 'button' }, both('تصدير CSV', 'Export CSV'))
          ),
          h(
            'div.pt-audit-filters',
            { role: 'search', 'aria-label': both('تصفية السجل', 'Filter the log') },
            h(
              'label',
              h('span', both('الشخص', 'Person')),
              h('select', h('option', both('كل الأشخاص', 'Everyone')), h('option', P.sara[0]), h('option', P.fahad[0]))
            ),
            h(
              'label',
              h('span', both('النوع', 'Kind')),
              h(
                'select',
                h('option', both('كل الأنواع', 'All kinds')),
                h('option', both('الصلاحيات', 'Access')),
                h('option', both('الملفات', 'Files'))
              )
            ),
            h('label', h('span', both('من', 'From')), h('input', { type: 'date', value: '2026-12-01' })),
            h('label', h('span', both('إلى', 'To')), h('input', { type: 'date', value: '2026-12-08' }))
          ),
          h(
            'div.pt-audit-wrap',
            h(
              'table.pt-audit-table',
              h('caption.pt-audit-sr', both('سجل التدقيق، الأحدث أولًا', 'Audit log, newest first')),
              h(
                'thead.pt-audit-thead',
                h(
                  'tr',
                  h('th', { scope: 'col' }, both('الوقت', 'Time')),
                  h('th', { scope: 'col' }, both('الشخص', 'Person')),
                  h('th', { scope: 'col' }, both('الإجراء', 'Action')),
                  h('th', { scope: 'col' }, both('العنصر', 'Item')),
                  h('th', { scope: 'col' }, both('من ← إلى', 'From → to')),
                  h('th', { scope: 'col' }, both('IP والجهاز', 'IP and device'))
                )
              ),
              h(
                'tbody',
                [
                  [
                    both('8 ديسمبر، 10:42 ص', '8 Dec, 10:42 AM'),
                    'sara',
                    both('غيّرت الحالة', 'Changed status'),
                    both('«تصميم الشعار»', '“Logo design”'),
                    [both('قيد التنفيذ', 'In progress'), both('قيد المراجعة', 'In review')],
                    '185.24.67.10',
                    both('Safari على macOS', 'Safari on macOS')
                  ],
                  [
                    both('8 ديسمبر، 9:58 ص', '8 Dec, 9:58 AM'),
                    'fahad',
                    both('غيّر الصلاحية', 'Changed role'),
                    both('نورة الشهري', 'Noura Alshehri'),
                    [both('عضو', 'Member'), both('مشرف', 'Admin')],
                    '37.106.12.44',
                    both('Chrome على Windows', 'Chrome on Windows')
                  ],
                  [
                    both('8 ديسمبر، 9:31 ص', '8 Dec, 9:31 AM'),
                    'noura',
                    both('سجّلت الدخول', 'Signed in'),
                    null,
                    null,
                    '94.97.201.8',
                    both('تطبيق iOS', 'iOS app')
                  ],
                  [
                    both('7 ديسمبر، 4:30 م', '7 Dec, 4:30 PM'),
                    'abdullah',
                    both('حذف ملفًا', 'Deleted a file'),
                    both('«مسودة العقد.docx»', '“Contract draft.docx”'),
                    null,
                    '51.36.140.2',
                    both('Edge على Windows', 'Edge on Windows')
                  ],
                  [
                    both('7 ديسمبر، 2:12 م', '7 Dec, 2:12 PM'),
                    'reem',
                    both('غيّرت موعد التسليم', 'Changed the due date'),
                    both('«صفحة الأسعار»', '“Pricing page”'),
                    [both('10 ديسمبر', '10 Dec'), both('14 ديسمبر', '14 Dec')],
                    '2a02:cb80:4031:7e2::1a',
                    both('Firefox على macOS', 'Firefox on macOS')
                  ],
                  [
                    both('7 ديسمبر، 11:05 ص', '7 Dec, 11:05 AM'),
                    'sara',
                    both('صدّرت السجل', 'Exported the log'),
                    both('«سجل ديسمبر.csv»', '“December log.csv”'),
                    null,
                    '185.24.67.10',
                    both('Safari على macOS', 'Safari on macOS')
                  ]
                ].map(function (r) {
                  var none = both('—', '—');
                  return h(
                    'tr',
                    h('td.pt-audit-time', h('time', r[0])),
                    h('th.pt-audit-who', { scope: 'row' }, P[r[1]][0]),
                    h('td.pt-audit-act', r[2]),
                    r[3] ? h('td.pt-audit-obj', h('a', { href: '#' }, r[3])) : h('td.pt-audit-obj.pt-audit-none', none),
                    r[4]
                      ? h(
                          'td.pt-audit-chg',
                          h('span.pt-audit-old', r[4][0]),
                          h('span.pt-audit-arrow', { role: 'img', 'aria-label': both('إلى', 'to') }, both('←', '→')),
                          h('b', r[4][1])
                        )
                      : h('td.pt-audit-chg.pt-audit-none', none),
                    h('td.pt-audit-ip', h('span', h('bdi', r[5])), h('span', r[6]))
                  );
                })
              )
            )
          )
        ),
        css:
          '.pt-audit' +
          BASE +
          '.pt-audit-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-audit-head div { display: grid; gap: var(--space-1); min-inline-size: 0; flex: 1 1 200px; }\n' +
          '.pt-audit-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-audit-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-audit-export { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '.pt-audit-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-audit-filters label { min-inline-size: 0; display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-audit-filters select, .pt-audit-filters input { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; font-weight: 400; }\n' +
          '.pt-audit-filters input { font-family: var(--font-numerals); }\n' +
          srCss('pt-audit') +
          '.pt-audit-thead { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }\n' +
          '.pt-audit-table { display: block; border-collapse: separate; border-spacing: 0; }\n' +
          '.pt-audit-table tbody { display: grid; gap: var(--space-2); }\n' +
          '.pt-audit-table tbody tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-audit-table th, .pt-audit-table td { display: block; padding: 0; text-align: start; font-weight: 400; }\n' +
          '.pt-audit-table .pt-audit-who { grid-row: 1; grid-column: 1; font-weight: 700; }\n' +
          '.pt-audit-time { grid-row: 1; grid-column: 2; font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-audit-act, .pt-audit-obj, .pt-audit-chg, .pt-audit-ip { grid-column: 1 / -1; }\n' +
          '.pt-audit-obj a { color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-audit-chg { font-family: var(--font-numerals); }\n' +
          '.pt-audit-old { color: var(--color-muted-text); }\n' +
          '.pt-audit-arrow { margin-inline: var(--space-2); color: var(--color-muted-text); }\n' +
          '.pt-audit-ip { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-audit-ip span { display: block; }\n' +
          '.pt-audit-ip bdi { font-family: var(--font-numerals); }\n' +
          '.pt-audit-table .pt-audit-none { display: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-audit { padding: var(--space-6); gap: var(--space-5); }\n  .pt-audit-head h1 { font-size: var(--font-size-2xl); }\n  .pt-audit-filters { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n  .pt-audit-wrap { max-block-size: 70vh; overflow-y: auto; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n  .pt-audit-table { display: table; inline-size: 100%; font-size: var(--font-size-sm); }\n  .pt-audit-thead { position: static; inline-size: auto; block-size: auto; overflow: visible; clip-path: none; display: table-header-group; }\n  .pt-audit-table tbody { display: table-row-group; }\n  .pt-audit-table tr, .pt-audit-table tbody tr { display: table-row; }\n  .pt-audit-table th, .pt-audit-table td { display: table-cell; vertical-align: top; padding: var(--space-3); }\n  .pt-audit-table .pt-audit-none { display: table-cell; color: var(--color-muted-text); }\n  .pt-audit-thead th { position: sticky; inset-block-start: 0; z-index: 1; background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); border-block-end: 1px solid var(--color-border); font-weight: 600; color: var(--color-muted-text); white-space: nowrap; }\n  .pt-audit-table tbody tr + tr th, .pt-audit-table tbody tr + tr td { border-block-start: 1px solid var(--color-border); }\n  .pt-audit-table .pt-audit-who { font-weight: 600; }\n  .pt-audit-time { white-space: normal; }\n}'
      }
    ]
  };
});

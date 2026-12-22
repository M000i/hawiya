/*
 * Pattern «Settings» (catalog plan, phase 3, batch 1, 2026-12-07): the settings of an app or a work tool: the
 * account, the notifications, the language and the appearance, privacy, signing out. Three forms: a grouped list, the
 * profile at the top, a side menu. Each form is its markup, its CSS in the identity's variables and its layout in
 * words. Small screens first; the second layout starts at 768px.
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
  var GROUPS = [
    [
      both('الحساب', 'Account'),
      [both('المعلومات الشخصية', 'Personal details'), both('كلمة المرور والأمان', 'Password and security')]
    ],
    [
      both('التفضيلات', 'Preferences'),
      [both('الإشعارات', 'Notifications'), both('اللغة', 'Language'), both('المظهر', 'Appearance')]
    ],
    [both('الدعم', 'Support'), [both('المساعدة', 'Help'), both('الخصوصية', 'Privacy')]]
  ];
  var VALUE = { 2: both('العربية', 'Arabic'), 3: both('تلقائي', 'Automatic') };
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  // A setting's row: its name, its value or a switch, and the arrow that opens it.
  function row(c, name, n) {
    if (n === 1)
      return h(
        'li',
        h('span', name),
        h('button.' + c + '-switch', { type: 'button', role: 'switch', 'aria-checked': 'true', 'aria-label': name })
      );
    return h(
      'li',
      h(
        'a',
        { href: '#' },
        h('span', name),
        VALUE[n] ? h('span.' + c + '-value', VALUE[n]) : null,
        h('span.' + c + '-go', { 'aria-hidden': 'true' }, '›')
      )
    );
  }
  function groups(c) {
    var n = 0;
    return GROUPS.map(function (g) {
      return h(
        'section.' + c + '-group',
        h('h2', g[0]),
        h(
          'ul',
          g[1].map(function (name) {
            n++;
            return row(c, name, n);
          })
        )
      );
    });
  }
  function out(c) {
    return h('button.' + c + '-out', { type: 'button' }, both('تسجيل الخروج', 'Sign out'));
  }
  function listCss(c) {
    return (
      '.' +
      c +
      '-group { display: grid; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-group h2 { margin: 0; padding-inline: var(--space-2); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-group ul { list-style: none; margin: 0; padding: 0; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }\n' +
      '.' +
      c +
      '-group li { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 52px; padding-inline: var(--space-4); }\n' +
      '.' +
      c +
      '-group li + li { border-block-start: 1px solid var(--color-border); }\n' +
      '.' +
      c +
      '-group a { flex: 1; display: flex; align-items: center; gap: var(--space-2); align-self: stretch; color: inherit; text-decoration: none; }\n' +
      '.' +
      c +
      '-group a > span:first-child { flex: 1; }\n' +
      '.' +
      c +
      '-value, .' +
      c +
      '-go { color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-switch { inline-size: 48px; block-size: 28px; border: 0; border-radius: var(--radius-full); background: var(--color-border); position: relative; }\n' +
      '.' +
      c +
      '-switch::after { content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: 22px; block-size: 22px; border-radius: var(--radius-full); background: var(--color-surface); }\n' +
      '.' +
      c +
      '-switch[aria-checked="true"] { background: var(--color-primary); }\n' +
      '.' +
      c +
      '-switch[aria-checked="true"]::after { inset-inline-start: auto; inset-inline-end: 3px; }\n' +
      '.' +
      c +
      '-out { min-block-size: 48px; border: 1px solid var(--color-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-danger); font: inherit; font-weight: 600; }\n'
    );
  }

  return {
    id: 'settings',
    forms: [
      {
        id: 'grouped',
        name: both('قائمة مجمّعة', 'A grouped list'),
        fit: both('الأوضح في تطبيق الجوال', 'The clearest in a phone app'),
        layout: both(
          [
            'في الأعلى: العنوان «الإعدادات».',
            'ثم مجموعات، لكل مجموعة عنوان صغير باهت فوقها، وتحته صفوف في بطاقة واحدة مفصولة بخطوط رفيعة: الحساب، التفضيلات، الدعم.',
            'كل صف: اسم الإعداد في البداية، وقيمته الحالية باهتة ثم سهم في النهاية؛ الإعداد الذي يُشغَّل ويُطفأ له مفتاح بدل السهم.',
            'في الأسفل: زر «تسجيل الخروج» بعرض الشاشة.',
            'من 768px: العمود كله أقصاه 640px في منتصف الصفحة.'
          ],
          [
            'At the top: the title «Settings».',
            'Then groups, each with a small muted title above it and rows under it in one card, split by thin lines: account, preferences, support.',
            "Each row: the setting's name at the start, its current value muted then an arrow at the end; a setting that turns on and off has a switch instead of the arrow.",
            'At the bottom: a «Sign out» key across the screen.',
            'From 768px: the whole column at most 640px wide in the middle of the page.'
          ]
        ),
        tree: h('main.pt-set', h('h1.pt-set-title', both('الإعدادات', 'Settings')), groups('pt-set'), out('pt-set')),
        css:
          '.pt-set' +
          BASE +
          '.pt-set-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          listCss('pt-set') +
          '@media (min-width: 768px) {\n  .pt-set { justify-content: center; grid-template-columns: min(640px, 100%); padding: var(--space-8) var(--space-6); }\n}'
      },
      {
        id: 'profile',
        name: both('الملف في الأعلى', 'Profile at the top'),
        fit: both('حين يكون الحساب محور التطبيق', 'When the account is at the heart of the app'),
        layout: both(
          [
            'في الأعلى: بطاقة الملف بلون فاتح من الأساسي: صورة دائرية كبيرة في المنتصف، ثم الاسم بخط العناوين، ثم البريد أو الجوال باهتًا، ثم زر «تعديل الملف».',
            'تحتها صف من ثلاث خانات سريعة (مثلًا: الطلبات، المحفوظات، العناوين) بعدد كبير فوق كل اسم.',
            'ثم المجموعات نفسها كالقائمة المجمّعة: عنوان صغير وصفوف في بطاقة، ثم «تسجيل الخروج».',
            'من 768px: بطاقة الملف عمود جانبي في جهة البداية بعرض 280px، والمجموعات في الجهة الأخرى.'
          ],
          [
            'At the top: the profile card in a light tint of the primary color: a big round picture in the middle, then the name in the heading font, then the email or phone muted, then an «Edit profile» key.',
            'Under it a row of three quick cells (for example: orders, saved, addresses), with a big number above each name.',
            'Then the same groups as the grouped list: a small title and rows in a card, then «Sign out».',
            'From 768px: the profile card is a side column at the start, 280px wide, and the groups are on the other side.'
          ]
        ),
        tree: h(
          'main.pt-prof',
          h(
            'section.pt-prof-card',
            h('span.pt-prof-avatar', { role: 'img', 'aria-label': both('صورة الحساب', 'Account picture') }),
            h('h1', both('سارة العتيبي', 'Sara Alotaibi')),
            h('p', { dir: 'ltr' }, '0501234567'),
            h('a.pt-prof-edit', { href: '#' }, both('تعديل الملف', 'Edit profile')),
            h(
              'ul.pt-prof-stats',
              [
                [12, both('الطلبات', 'Orders')],
                [5, both('المحفوظات', 'Saved')],
                [2, both('العناوين', 'Addresses')]
              ].map(function (s) {
                return h('li', h('b', String(s[0])), h('span', s[1]));
              })
            )
          ),
          h('div.pt-prof-groups', groups('pt-prof'), out('pt-prof'))
        ),
        css:
          '.pt-prof' +
          BASE +
          '.pt-prof-card { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-6) var(--space-4); border-radius: var(--radius-lg); background: var(--color-primary-50); text-align: center; }\n' +
          '.pt-prof-avatar { inline-size: 88px; block-size: 88px; border-radius: var(--radius-full); background: var(--color-primary-200); border: 3px solid var(--color-surface); }\n' +
          '.pt-prof-card h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-prof-card p { margin: 0; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-prof-edit { min-block-size: 40px; display: inline-flex; align-items: center; padding-inline: var(--space-4); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; text-decoration: none; }\n' +
          '.pt-prof-stats { list-style: none; margin: var(--space-3) 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); inline-size: 100%; }\n' +
          '.pt-prof-stats li { display: grid; font-size: var(--font-size-sm); }\n' +
          '.pt-prof-stats b { font-family: var(--font-numerals); font-size: var(--font-size-xl); }\n' +
          '.pt-prof-groups { display: grid; gap: var(--space-5); }\n' +
          listCss('pt-prof') +
          '@media (min-width: 768px) {\n  .pt-prof { grid-template-columns: 280px minmax(0, 1fr); align-items: start; padding: var(--space-6); }\n  .pt-prof-card { position: sticky; inset-block-start: var(--space-6); }\n}'
      },
      {
        id: 'sidebar',
        name: both('قائمة جانبية', 'A side menu'),
        fit: both('لأداة عمل أو لوحة على الحاسوب', 'For a work tool or a dashboard on a computer'),
        layout: both(
          [
            'على الجوال: قائمة الأقسام صفوف (الحساب، الإشعارات، الفريق، الفوترة، الأمان)، يفتح كل صف صفحته.',
            'من 768px: عمود جانبي في جهة البداية بعرض 240px فيه الأقسام، والقسم المختار مميّز بخلفية فاتحة من الأساسي وحافة في البداية؛ والقسم مفتوح في الجهة الأخرى.',
            'القسم المفتوح: عنوانه وسطر شرح، ثم حقول بعناوينها فوقها في عمود أقصاه 560px، ثم مفاتيح التشغيل، ثم صف في نهايته زر «حفظ» بلون الأساسي.'
          ],
          [
            'On a phone: the sections as rows (account, notifications, team, billing, security), each row opens its page.',
            'From 768px: a side column at the start, 240px wide, with the sections, the chosen one marked with a light tint of the primary color and an edge at its start; the section is open on the other side.',
            'The open section: its title and a line of help, then fields with their labels above in a column at most 560px wide, then the switches, then a row with a primary «Save» key at its end.'
          ]
        ),
        tree: h(
          'main.pt-side',
          h(
            'nav.pt-side-nav',
            { 'aria-label': both('أقسام الإعدادات', 'Settings sections') },
            h(
              'ul',
              [
                both('الحساب', 'Account'),
                both('الإشعارات', 'Notifications'),
                both('الفريق', 'Team'),
                both('الفوترة', 'Billing'),
                both('الأمان', 'Security')
              ].map(function (s, i) {
                return h('li', h('a', i === 0 ? { href: '#', 'aria-current': 'page' } : { href: '#' }, s));
              })
            )
          ),
          h(
            'section.pt-side-pane',
            h('h1', both('الحساب', 'Account')),
            h('p.pt-side-lead', both('اسمك وطريقة التواصل معك', 'Your name and how to reach you')),
            h(
              'label.pt-side-field',
              h('span', both('الاسم', 'Name')),
              h('input', { type: 'text', autocomplete: 'name' })
            ),
            h(
              'label.pt-side-field',
              h('span', both('البريد الإلكتروني', 'Email')),
              h('input', { type: 'email', autocomplete: 'email' })
            ),
            h(
              'div.pt-side-row',
              h('span', both('رسائل التحديثات', 'Update emails')),
              h('button.pt-side-switch', {
                type: 'button',
                role: 'switch',
                'aria-checked': 'true',
                'aria-label': both('رسائل التحديثات', 'Update emails')
              })
            ),
            h('div.pt-side-actions', h('button', { type: 'button' }, both('حفظ', 'Save')))
          )
        ),
        css:
          '.pt-side' +
          BASE +
          '.pt-side-nav ul { list-style: none; margin: 0; padding: 0; display: grid; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }\n' +
          '.pt-side-nav li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-side-nav a { display: flex; align-items: center; min-block-size: 48px; padding-inline: var(--space-4); color: inherit; text-decoration: none; }\n' +
          '.pt-side-nav a[aria-current="page"] { font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-side-pane { display: grid; gap: var(--space-4); align-content: start; }\n' +
          '.pt-side-pane h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-side-lead { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-side-field { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-side-field input { min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 400; }\n' +
          '.pt-side-row { display: flex; align-items: center; justify-content: space-between; min-block-size: 48px; }\n' +
          '.pt-side-switch { inline-size: 48px; block-size: 28px; border: 0; border-radius: var(--radius-full); background: var(--color-border); position: relative; }\n' +
          '.pt-side-switch::after { content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: 22px; block-size: 22px; border-radius: var(--radius-full); background: var(--color-surface); }\n' +
          '.pt-side-switch[aria-checked="true"] { background: var(--color-primary); }\n' +
          '.pt-side-switch[aria-checked="true"]::after { inset-inline-start: auto; inset-inline-end: 3px; }\n' +
          '.pt-side-actions { display: flex; justify-content: flex-end; padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-side-actions button { min-block-size: 44px; padding-inline: var(--space-6); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-side { grid-template-columns: 240px minmax(0, 560px); gap: var(--space-8); padding: var(--space-6); }\n  .pt-side-nav ul { border: 0; background: none; gap: var(--space-1); }\n  .pt-side-nav li + li { border: 0; }\n  .pt-side-nav a { min-block-size: 40px; border-radius: var(--radius-md); }\n  .pt-side-nav a[aria-current="page"] { background: var(--color-primary-50); border-inline-start: 3px solid var(--color-primary); }\n}'
      }
    ]
  };
});

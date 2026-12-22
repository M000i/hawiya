/*
 * Pattern «Record with a side panel» (catalog plan, phase 3, batch 4, 2026-12-08): one record opened in full in a
 * work tool: a deal with its stage and its activity, a company or a person, an employee's file, a task. Three forms:
 * a record with a side column (the header, the stage bar, the work in the main column, the properties at the side),
 * a file with tabs (a header card and tabbed sections of label and value), a document (one centred column read top
 * to bottom). Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the
 * identity's variables and its layout in words. Small screens first; the second layout starts at 768px.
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

  /* ---------- the deal (side) ---------- */
  // The header's facts: label, value, numerals or not.
  var FACTS = [
    [both('القيمة', 'Value'), both('184,000 ﷼', 'SAR 184,000'), true],
    [both('المسؤولة', 'Owner'), both('سارة القحطاني', 'Sara Alqahtani'), false],
    [both('الإغلاق المتوقع', 'Expected close'), both('28 ديسمبر 2026', '28 Dec 2026'), true],
    [both('الاحتمال', 'Likelihood'), both('60٪', '60%'), true]
  ];
  // The stages: name, 'done' / 'now' / null.
  var STAGES = [
    [both('جديدة', 'New'), 'done'],
    [both('مؤهّلة', 'Qualified'), 'done'],
    [both('عرض سعر', 'Quote'), 'now'],
    [both('تفاوض', 'Talks'), null],
    [both('إغلاق', 'Closing'), null]
  ];
  var PROPS = [
    [both('القطاع', 'Industry'), both('تجزئة المواد الغذائية', 'Food retail')],
    [both('المدينة', 'City'), both('الرياض', 'Riyadh')],
    [both('عدد الفروع', 'Branches'), both('12 فرعًا', '12 branches')],
    [both('المصدر', 'Source'), both('معرض ليب 2026', 'LEAP 2026 show')],
    [both('السجل التجاري', 'CR number'), '1010587342'],
    [both('أُنشئت', 'Created'), both('18 نوفمبر 2026', '18 Nov 2026')]
  ];
  var CONTACTS = [
    [
      both('خالد الزهراني', 'Khalid Alzahrani'),
      both('خ', 'K'),
      both('مدير المشتريات', 'Purchasing manager'),
      '+966552184417',
      'khalid@nakhla.sa'
    ],
    [
      both('ريم العمري', 'Reem Alomari'),
      both('ر', 'R'),
      both('مديرة تقنية المعلومات', 'IT manager'),
      '+966503812290',
      'reem@nakhla.sa'
    ]
  ];
  // The quotes: number, date, amount, status word, its kind.
  var QUOTES = [
    [
      'Q-2026-0187',
      both('أُرسل 8 ديسمبر', 'Sent 8 Dec'),
      both('184,000 ﷼', 'SAR 184,000'),
      both('بانتظار الرد', 'Awaiting reply'),
      'wait'
    ],
    [
      'Q-2026-0164',
      both('أُرسل 30 نوفمبر', 'Sent 30 Nov'),
      both('197,500 ﷼', 'SAR 197,500'),
      both('استُبدل', 'Replaced'),
      'old'
    ]
  ];
  var KINDS = {
    stage: ['⇄', both('تغيير مرحلة', 'Stage change')],
    email: ['✉', both('بريد', 'Email')],
    meeting: ['◷', both('اجتماع', 'Meeting')],
    call: ['☎', both('مكالمة', 'Call')],
    note: ['✎', both('ملاحظة', 'Note')]
  };
  // An entry: kind, who, what, an optional quote, when.
  var LOG = [
    [
      'stage',
      both('سارة القحطاني', 'Sara Alqahtani'),
      both(' نقلت الصفقة من «مؤهّلة» إلى «عرض سعر»', ' moved the deal from “Qualified” to “Quote”'),
      null,
      both('اليوم، 9:40 ص', 'Today, 9:40 AM')
    ],
    [
      'email',
      both('سارة القحطاني', 'Sara Alqahtani'),
      [
        both(' أرسلت عرض السعر ', ' sent quote '),
        h('bdi', 'Q-2026-0187'),
        both(' إلى خالد الزهراني', ' to Khalid Alzahrani')
      ],
      null,
      both('اليوم، 9:35 ص', 'Today, 9:35 AM')
    ],
    [
      'meeting',
      both('سارة القحطاني', 'Sara Alqahtani'),
      both(' اجتمعت مع خالد وريم في مقر الشركة بحي الملقا', ' met Khalid and Reem at their office in Al Malqa'),
      both(
        'يريدون تركيب الأجهزة في كل الفروع قبل رمضان، والدفع على ثلاث دفعات.',
        'They want the devices in every branch before Ramadan, paid in three instalments.'
      ),
      both('أمس، 2:00 م', 'Yesterday, 2:00 PM')
    ],
    [
      'call',
      both('فهد العتيبي', 'Fahad Alotaibi'),
      both(' اتصل بخالد الزهراني، 12 دقيقة', ' called Khalid Alzahrani, 12 minutes'),
      null,
      both('6 ديسمبر، 11:15 ص', '6 Dec, 11:15 AM')
    ],
    [
      'note',
      both('فهد العتيبي', 'Fahad Alotaibi'),
      both(' كتب ملاحظة', ' wrote a note'),
      both('الميزانية معتمدة من الإدارة المالية حتى 200 ألف.', 'The budget is approved by finance up to 200 thousand.'),
      both('3 ديسمبر، 4:20 م', '3 Dec, 4:20 PM')
    ]
  ];

  /* ---------- the employee's file (tabs) ---------- */
  var TABS = [
    ['pt-rctabs-t1', both('التفاصيل', 'Details')],
    ['pt-rctabs-t2', both('الإجازات والأرصدة', 'Leave and balances')],
    ['pt-rctabs-t3', both('الحضور', 'Attendance')],
    ['pt-rctabs-t4', both('المستندات', 'Documents')],
    ['pt-rctabs-t5', both('سجل التغييرات', 'History')]
  ];
  // A label and its value; wide: takes the whole line.
  function pair(c, label, value, wide) {
    return h('div' + (wide ? '.' + c + '-wide' : ''), h('dt', label), h('dd', value));
  }
  function masked(c, text, what) {
    return [
      h('bdi.' + c + '-mask', { dir: 'ltr' }, text),
      ' ',
      h('button.' + c + '-show', { type: 'button', 'aria-label': what }, both('إظهار', 'Show'))
    ];
  }

  /* ---------- the task (doc) ---------- */
  var CHECKS = [
    [both('مقاسات الشاشات: 360 و390 و430', 'Screen sizes: 360, 390 and 430'), true],
    [both('حالة «لا توجد طلبات»', 'The “no orders yet” state'), true],
    [both('ألوان الوضع الداكن', 'Dark mode colours'), true],
    [both('مراجعة النصوص مع فريق المحتوى', 'Copy review with the content team'), false],
    [both('تسليم الملف للمطوّرين', 'Hand the file to the developers'), false]
  ];
  var FILES = [
    ['FIG', both('شاشة الطلبات، النسخة 3', 'Orders screen, version 3'), both('8.2 م.ب', '8.2 MB')],
    ['PDF', both('ملاحظات اختبار المستخدمين', 'User test notes'), both('1.4 م.ب', '1.4 MB')]
  ];

  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  function avCss(c, size) {
    return (
      '.' +
      c +
      '-av { flex: none; inline-size: ' +
      size +
      'px; block-size: ' +
      size +
      'px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }\n' +
      '.' +
      c +
      '-b { background: color-mix(in srgb, var(--color-secondary) 24%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-c { background: color-mix(in srgb, var(--color-success) 20%, var(--color-surface)); }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';
  var CARD =
    ' { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n';
  var QUIET =
    ' { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n';
  var MAIN =
    ' { min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-primary); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 600; }\n';

  return {
    id: 'record',
    forms: [
      {
        id: 'side',
        name: both('سجلّ بعمود جانبي', 'Record with a side column'),
        fit: both(
          'لصفقة أو شركة أو شخص في نظام علاقات العملاء: العمل في الوسط والخصائص على الجانب',
          'For a deal, a company or a person in a CRM: the work in the middle, the properties at the side'
        ),
        layout: both(
          [
            'في الأعلى بطاقة الرأس: اسم الشركة رابطًا صغيرًا، ثم اسم الصفقة عنوانًا، ثم أربع خانات (القيمة، المسؤول، الإغلاق المتوقع، الاحتمال) كل منها تسمية باهتة وقيمة عريضة بجانبها قلم صغير لأنها تُعدَّل في مكانها، ثم زرا «تم الفوز» (بلون النجاح وعلامة ✓) و«خسارة» (هادئ، يطلب السبب)، ويصيران «إعادة فتح الصفقة» بعدهما.',
            'ثم شريط المراحل: خمس خانات بخط علوي سميك، السابقة بعلامة ✓ والحالية بإطار الأساسي وكلمة «المرحلة الحالية» تحت اسمها، والضغط على مرحلة ينقل الصفقة إليها؛ يلتف على سطرين في الجوال ولا يتمرر جانبيًا.',
            'ثم العمود الرئيسي: بطاقة «الخطوة التالية» بخط بلون الأساسي في بدايتها (ما الخطوة، موعدها، وزرا «تم» و«تغيير»)، وإن لم توجد خطوة ظهر مكانها تنبيه بلون التحذير وعلامة ⚠ «لا توجد خطوة تالية»؛ ثم حقل «ملاحظة جديدة» وزر الحفظ؛ ثم «النشاط» بشرائح تصفية حسب النوع تلتف (الكل، مكالمات، بريد، اجتماعات، ملاحظات، مراحل) والأحداث صفوفًا الأحدث أولًا: مربع برمز النوع، الجملة والفاعل عريض، اقتباس الملاحظة إن وُجد، ثم الوقت باهتًا.',
            'العمود الجانبي (بعرض 320px في نهاية الصفحة من 768px): بطاقة «الخصائص» أزواج تسمية وقيمة في سطر واحد تبدو قابلة للتعديل، ثم «جهات الاتصال» لكل شخص دائرة بحرفه واسمه ومسماه وزرا «اتصال» و«بريد» (يفتحان الهاتف أو البريد ويُسجَّلان نشاطًا)، ثم «عروض الأسعار» المرتبطة برقمها ومبلغها وحالتها بكلمة، وزر «عرض سعر جديد».',
            'في الجوال: الرأس، ثم شريط المراحل، ثم زر بعرض الشاشة «تفاصيل الصفقة» يطوي الخصائص وجهات الاتصال وعروض الأسعار (مطويًا في البداية)، ثم الخطوة التالية والملاحظة والنشاط.',
            'من 768px: عمودان تحت الرأس وشريط المراحل اللذين يأخذان العرض كله: الرئيسي أولًا، والجانبي بعرض 320px في جهة النهاية يبقى ظاهرًا عند التمرير، وزر الطيّ يختفي والتفاصيل ظاهرة دائمًا؛ وخانات الرأس الأربع في سطر واحد والزران في نهاية سطر العنوان.',
            'ملف شركة أو شخص يأخذ الشكل نفسه: الرأس بالاسم والمسمى، والعمود الجانبي فيه بيانات الشركة (القطاع، المدينة، السجل التجاري، الرقم الضريبي، العنوان الوطني) والأشخاص فيها، والرئيسي فيه الصفقات المفتوحة والمغلقة ثم النشاط، وبيانات الموافقة مع «تصدير» و«حذف بياناته» للمدير في آخر العمود الجانبي.'
          ],
          [
            'At the top a header card: the company name as a small link, then the deal name as the title, then four fields (value, owner, expected close, likelihood), each a muted label and a bold value with a small pencil beside it since it is edited in place, then «Mark as won» (in the success colour with a ✓) and «Mark as lost» (quiet, it asks for the reason) keys, which become «Reopen the deal» after either.',
            'Then the stage bar: five cells with a thick line along their top, the past ones with a ✓ and the current one with a primary border and the words «Current stage» under its name; pressing a stage moves the deal to it; on a phone it wraps onto two lines instead of scrolling sideways.',
            'Then the main column: a «Next step» card with a primary line at its start (what the step is, its date, and «Done» and «Change» keys); when there is none, a warning in the warning colour with a ⚠ mark, «No next step», takes its place; then a «New note» field and its save key; then «Activity» with filter chips by kind that wrap (all, calls, emails, meetings, notes, stages) and the events as rows, newest first: a square with the kind’s symbol, the sentence with the actor in bold, the note quoted when there is one, then the time muted.',
            'The side column (320px wide at the end of the page from 768px): a «Properties» card of label and value pairs, one per line, that look editable, then «Contacts», each person with a round mark with their initial, name and title and «Call» and «Email» keys (they open the phone or the mail and log an activity), then the linked «Quotes» with their number, amount and status in a word, and a «New quote» key.',
            'On a phone: the header, then the stage bar, then a full-width «Deal details» key that folds the properties, contacts and quotes (folded at first), then the next step, the note and the activity.',
            'From 768px: two columns under the header and the stage bar, which take the full width: the main one first, and the side one 320px wide at the end that stays in view while scrolling; the fold key goes and the details always show; the header’s four fields sit on one line and the two keys at the end of the title line.',
            'A company or person profile takes the same shape: the header with the name and title, the side column with the company’s details (industry, city, CR number, VAT number, national address) and its people, the main column with the open and closed deals then the activity, and the consent details with «Export» and «Delete their data» for the admin at the end of the side column.'
          ]
        ),
        boxed: {
          ar: ['مربع برمز النوع', 'رمز النوع في حاويته'],
          en: ['a square with the kind’s symbol', 'the kind’s symbol in its container (Iconography)']
        },
        icons: ['pt-rcside-tile'],
        tree: h(
          'main.pt-rcside',
          h(
            'header.pt-rcside-head',
            h(
              'div.pt-rcside-id',
              h('p.pt-rcside-co', h('a', { href: '#' }, both('شركة نخلة للتجارة', 'Nakhla Trading Co.'))),
              h('h1', both('توريد أنظمة نقاط البيع لـ 12 فرعًا', 'Point-of-sale systems for 12 branches')),
              h(
                'dl.pt-rcside-facts',
                FACTS.map(function (f) {
                  return h(
                    'div',
                    h('dt', f[0]),
                    h('dd', h('button.pt-rcside-edit' + (f[2] ? '.pt-rcside-num' : ''), { type: 'button' }, f[1]))
                  );
                })
              )
            ),
            h(
              'div.pt-rcside-acts',
              h('button.pt-rcside-won', { type: 'button' }, both('✓ تم الفوز', '✓ Mark as won')),
              h('button.pt-rcside-lost', { type: 'button' }, both('خسارة', 'Mark as lost'))
            )
          ),
          h(
            'ol.pt-rcside-stages',
            { 'aria-label': both('مراحل الصفقة', 'Deal stages') },
            STAGES.map(function (s) {
              return h(
                'li',
                h(
                  'button.pt-rcside-stage' + (s[1] === 'done' ? '.pt-rcside-done' : ''),
                  s[1] === 'now' ? { type: 'button', 'aria-current': 'step' } : { type: 'button' },
                  h('span', s[1] === 'done' ? both('✓ ', '✓ ') : null, s[0]),
                  s[1] === 'now' ? h('small', both('المرحلة الحالية', 'Current stage')) : null
                )
              );
            })
          ),
          h(
            'aside.pt-rcside-side',
            { 'aria-label': both('تفاصيل الصفقة', 'Deal details') },
            h(
              'button.pt-rcside-toggle',
              { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'pt-rcside-more' },
              h(
                'span',
                h('b', both('تفاصيل الصفقة', 'Deal details')),
                h('small', both('الخصائص، جهتا اتصال، عرضا سعر', 'Properties, 2 contacts, 2 quotes'))
              ),
              h('span.pt-rcside-chev', { 'aria-hidden': 'true' }, '▾')
            ),
            h(
              'div.pt-rcside-more',
              { id: 'pt-rcside-more' },
              h(
                'section.pt-rcside-card',
                h('h2', both('الخصائص', 'Properties')),
                h(
                  'dl.pt-rcside-props',
                  PROPS.map(function (p) {
                    return h('div', h('dt', p[0]), h('dd', h('button.pt-rcside-edit', { type: 'button' }, p[1])));
                  })
                )
              ),
              h(
                'section.pt-rcside-card',
                h('h2', both('جهات الاتصال', 'Contacts')),
                h(
                  'ul.pt-rcside-people',
                  CONTACTS.map(function (c, i) {
                    return h(
                      'li',
                      h('span.pt-rcside-av' + (i ? '.pt-rcside-b' : ''), { 'aria-hidden': 'true' }, c[1]),
                      h('div', h('a.pt-rcside-name', { href: '#' }, c[0]), h('span', c[2])),
                      h(
                        'div.pt-rcside-reach',
                        h('a', { href: 'tel:' + c[3] }, both('☎ اتصال', '☎ Call')),
                        h('a', { href: 'mailto:' + c[4] }, both('✉ بريد', '✉ Email'))
                      )
                    );
                  })
                )
              ),
              h(
                'section.pt-rcside-card',
                h('h2', both('عروض الأسعار', 'Quotes')),
                h(
                  'ul.pt-rcside-quotes',
                  QUOTES.map(function (q) {
                    return h(
                      'li',
                      h('div', h('a', { href: '#' }, h('bdi', q[0])), h('span', q[1])),
                      h(
                        'div.pt-rcside-qend',
                        h('b.pt-rcside-num', q[2]),
                        h('span.pt-rcside-chip.pt-rcside-' + q[4], q[3])
                      )
                    );
                  })
                ),
                h('button.pt-rcside-add', { type: 'button' }, both('+ عرض سعر جديد', '+ New quote'))
              )
            )
          ),
          h(
            'div.pt-rcside-main',
            h(
              'section.pt-rcside-next',
              h('h2', both('الخطوة التالية', 'Next step')),
              h(
                'p.pt-rcside-step',
                both('عرض تجريبي للأجهزة في فرع العليا', 'A live demo of the devices at the Olaya branch')
              ),
              h(
                'p.pt-rcside-when',
                h('time', both('الأحد 13 ديسمبر، 10:00 ص', 'Sun 13 Dec, 10:00 AM')),
                h('span', both('بعد 5 أيام', 'In 5 days'))
              ),
              h(
                'div.pt-rcside-stepacts',
                h('button.pt-rcside-done-key', { type: 'button' }, both('تم', 'Done')),
                h('button.pt-rcside-change', { type: 'button' }, both('تغيير', 'Change'))
              )
            ),
            h(
              'form.pt-rcside-note',
              h('label', { for: 'pt-rcside-text' }, both('ملاحظة جديدة', 'New note')),
              h('textarea', {
                id: 'pt-rcside-text',
                rows: '3',
                placeholder: both('اكتب ما دار مع العميل…', 'Write what was said with the client…')
              }),
              h('button.pt-rcside-save', { type: 'submit' }, both('حفظ الملاحظة', 'Save note'))
            ),
            h(
              'section.pt-rcside-log',
              h('h2', both('النشاط', 'Activity')),
              h(
                'div.pt-rcside-filters',
                { role: 'group', 'aria-label': both('نوع النشاط', 'Kind of activity') },
                [
                  both('الكل', 'All'),
                  both('مكالمات', 'Calls'),
                  both('بريد', 'Emails'),
                  both('اجتماعات', 'Meetings'),
                  both('ملاحظات', 'Notes'),
                  both('مراحل', 'Stages')
                ].map(function (f, i) {
                  return h('button.pt-rcside-filter', { type: 'button', 'aria-pressed': i ? 'false' : 'true' }, f);
                })
              ),
              h(
                'ol.pt-rcside-events',
                LOG.map(function (e) {
                  var k = KINDS[e[0]];
                  return h(
                    'li',
                    h('span.pt-rcside-tile.pt-rcside-k-' + e[0], { role: 'img', 'aria-label': k[1] }, k[0]),
                    h('div', h('p', h('b', e[1]), e[2]), e[3] ? h('blockquote', e[3]) : null, h('time', e[4]))
                  );
                })
              )
            )
          )
        ),
        css:
          '.pt-rcside' +
          BASE +
          '.pt-rcside-head' +
          CARD.replace('gap: var(--space-3)', 'gap: var(--space-4)') +
          '.pt-rcside-id { min-inline-size: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-rcside-co { margin: 0; font-size: var(--font-size-sm); }\n' +
          '.pt-rcside-co a { color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-rcside-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-rcside-facts { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-4); }\n' +
          '.pt-rcside-facts div { min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-rcside-facts dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcside-facts dd, .pt-rcside-props dd { margin: 0; min-inline-size: 0; }\n' +
          '.pt-rcside-edit { box-sizing: border-box; max-inline-size: 100%; display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 36px; padding-inline: var(--space-2); border: 1px dashed transparent; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); color: inherit; font: inherit; font-weight: 600; text-align: start; }\n' +
          '.pt-rcside-edit::after { content: "✎" / ""; font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-rcside-edit:hover { border-color: var(--color-control-border); }\n' +
          '.pt-rcside-num { font-family: var(--font-numerals); }\n' +
          '.pt-rcside-acts { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-rcside-won, .pt-rcside-lost { flex: 1 1 140px; min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 600; }\n' +
          '.pt-rcside-won { border: 1px solid var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, var(--color-surface)); color: color-mix(in srgb, var(--color-success) 60%, var(--color-on-surface)); }\n' +
          '.pt-rcside-lost { border: 1px solid var(--color-control-border); background: var(--color-surface); color: inherit; }\n' +
          '.pt-rcside-stages { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: var(--space-2); }\n' +
          '.pt-rcside-stages li { display: grid; }\n' +
          '.pt-rcside-stage { box-sizing: border-box; min-block-size: 56px; display: grid; align-content: start; gap: var(--space-1); padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-block-start: 4px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); text-align: start; }\n' +
          '.pt-rcside-done { border-block-start-color: color-mix(in srgb, var(--color-primary) 50%, var(--color-surface)); color: var(--color-on-surface); }\n' +
          '.pt-rcside-stage[aria-current="step"] { border-color: var(--color-primary); border-block-start-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-rcside-stage small { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-rcside-side { min-inline-size: 0; display: grid; gap: var(--space-3); align-content: start; }\n' +
          '.pt-rcside-toggle { box-sizing: border-box; inline-size: 100%; display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 56px; padding: var(--space-2) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: inherit; font: inherit; text-align: start; }\n' +
          '.pt-rcside-toggle > span:first-child { display: grid; }\n' +
          '.pt-rcside-toggle small { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcside-chev { font-size: var(--font-size-lg); color: var(--color-muted-text); }\n' +
          '.pt-rcside-more { display: grid; gap: var(--space-3); }\n' +
          '.pt-rcside-toggle[aria-expanded="false"] + .pt-rcside-more { display: none; }\n' +
          '.pt-rcside-card' +
          CARD +
          '.pt-rcside-card h2, .pt-rcside-log h2 { margin: 0; font-size: var(--font-size-base); font-weight: 700; }\n' +
          '.pt-rcside-props { margin: 0; display: grid; }\n' +
          '.pt-rcside-props div { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); align-items: center; gap: var(--space-2); padding-block: var(--space-1); }\n' +
          '.pt-rcside-props div + div { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rcside-props dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcside-props .pt-rcside-edit { font-weight: 500; background: none; }\n' +
          '.pt-rcside-people, .pt-rcside-quotes { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-rcside-people li { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: var(--space-2) var(--space-3); align-items: center; }\n' +
          '.pt-rcside-people li + li, .pt-rcside-quotes li + li { padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          avCss('pt-rcside', 40) +
          '.pt-rcside-people li > div:not(.pt-rcside-reach) { min-inline-size: 0; display: grid; }\n' +
          '.pt-rcside-name { color: inherit; font-weight: 700; text-decoration: none; }\n' +
          '.pt-rcside-people span:not(.pt-rcside-av) { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcside-reach { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-2); }\n' +
          '.pt-rcside-reach a { display: grid; place-items: center; min-block-size: 40px; border: 1px solid var(--color-control-border); border-radius: var(--button-radius); color: inherit; font-size: var(--font-size-sm); font-weight: 600; text-decoration: none; }\n' +
          '.pt-rcside-quotes li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-rcside-quotes li > div:first-child { display: grid; }\n' +
          '.pt-rcside-quotes a { color: var(--color-accent-text); font-family: var(--font-numerals); font-weight: 700; text-decoration: none; }\n' +
          '.pt-rcside-quotes span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcside-qend { display: grid; justify-items: end; gap: var(--space-1); }\n' +
          '.pt-rcside-quotes .pt-rcside-chip { padding: 0 var(--space-2); border-radius: var(--radius-full); font-weight: 600; }\n' +
          '.pt-rcside-quotes .pt-rcside-wait { background: color-mix(in srgb, var(--color-warning) 20%, transparent); color: color-mix(in srgb, var(--color-warning) 55%, var(--color-on-surface)); }\n' +
          '.pt-rcside-quotes .pt-rcside-old { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); text-decoration: line-through; }\n' +
          '.pt-rcside-add' +
          QUIET.replace('border: 1px solid', 'border: 1px dashed') +
          '.pt-rcside-main { min-inline-size: 0; display: grid; gap: var(--space-4); align-content: start; }\n' +
          '.pt-rcside-next { display: grid; gap: var(--space-2); padding: var(--space-4); padding-inline-start: var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-inline-start: 4px solid var(--color-primary); border-radius: var(--radius-lg); }\n' +
          '.pt-rcside-next h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-rcside-step { margin: 0; font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-rcside-when { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-family: var(--font-numerals); }\n' +
          '.pt-rcside-when span { padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rcside-stepacts { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-rcside-done-key' +
          MAIN +
          '.pt-rcside-change' +
          QUIET +
          '.pt-rcside-note' +
          CARD +
          '.pt-rcside-note label { font-weight: 700; }\n' +
          '.pt-rcside-note textarea { box-sizing: border-box; inline-size: 100%; min-block-size: 88px; padding: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; resize: vertical; }\n' +
          '.pt-rcside-save' +
          MAIN.replace(' {', ' { justify-self: end;') +
          '.pt-rcside-log' +
          CARD +
          '.pt-rcside-filters { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-rcside-filter { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-rcside-filter[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }\n' +
          '.pt-rcside-events { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-rcside-events li { display: flex; align-items: flex-start; gap: var(--space-3); padding-block: var(--space-3); }\n' +
          '.pt-rcside-events li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rcside-events li > div { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-rcside-events p { margin: 0; }\n' +
          '.pt-rcside-events b { font-weight: 700; }\n' +
          '.pt-rcside-events blockquote { margin: 0; padding: var(--space-2) var(--space-3); border-inline-start: 3px solid var(--color-border); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); font-size: var(--font-size-sm); }\n' +
          '.pt-rcside-events time { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcside-tile { flex: none; inline-size: 36px; block-size: 36px; display: grid; place-items: center; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: color-mix(in srgb, var(--color-primary) 70%, var(--color-on-surface)); font-weight: 700; }\n' +
          '.pt-rcside-k-email { background: color-mix(in srgb, var(--color-info) 16%, transparent); color: color-mix(in srgb, var(--color-info) 70%, var(--color-on-surface)); }\n' +
          '.pt-rcside-k-call { background: color-mix(in srgb, var(--color-success) 16%, transparent); color: color-mix(in srgb, var(--color-success) 70%, var(--color-on-surface)); }\n' +
          '.pt-rcside-k-note { background: color-mix(in srgb, var(--color-warning) 20%, transparent); color: color-mix(in srgb, var(--color-warning) 60%, var(--color-on-surface)); }\n' +
          '.pt-rcside-k-meeting { background: color-mix(in srgb, var(--color-secondary) 22%, transparent); color: color-mix(in srgb, var(--color-secondary) 60%, var(--color-on-surface)); }\n' +
          '@media (min-width: 768px) {\n  .pt-rcside { grid-template-columns: minmax(0, 1fr) 320px; column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-rcside-head, .pt-rcside-stages { grid-column: 1 / -1; }\n  .pt-rcside-head { grid-template-columns: minmax(0, 1fr) auto; align-items: start; padding: var(--space-5); }\n  .pt-rcside-head h1 { font-size: var(--font-size-2xl); }\n  .pt-rcside-facts { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n  .pt-rcside-won, .pt-rcside-lost { flex: none; }\n  .pt-rcside-main { grid-column: 1; grid-row: 3; }\n  .pt-rcside-side { grid-column: 2; grid-row: 3; position: sticky; inset-block-start: var(--space-6); align-self: start; }\n  .pt-rcside-toggle { display: none; }\n  .pt-rcside-toggle[aria-expanded="false"] + .pt-rcside-more { display: grid; }\n}'
      },
      {
        id: 'tabs',
        name: both('ملف بتبويبات', 'File with tabs'),
        fit: both(
          'لملف موظف أو عميل فيه بيانات كثيرة موزعة على أقسام',
          'For an employee’s or a client’s file with a lot of data split into sections'
        ),
        layout: both(
          [
            'في الأعلى بطاقة رأس: صورة مدوّرة (أو الحرف الأول)، ثم الاسم بالعربية عنوانًا وتحته بالإنجليزية باهتًا، وشارة الحالة بنقطة وكلمة («على رأس العمل»)، ثم خانات صغيرة: رقم الموظف، المسمى، الإدارة، المدير رابطًا، مدة الخدمة.',
            'زر «الإجراءات ▾» يفتح قائمة: تعديل البيانات، تغيير المسمى أو الراتب من تاريخ سريان، إنهاء الخدمة مع حساب مكافأة نهاية الخدمة؛ في الجوال تحت الخانات، ومن 768px في نهاية سطر الاسم.',
            'ثم التبويبات (التفاصيل، الإجازات والأرصدة، الحضور، المستندات، سجل التغييرات) بأدوار tablist وtab وtabpanel: في الجوال أزرار مدوّرة تلتف على سطرين والمختار بلون الأساسي، ومن 768px سطر واحد بخط تحت المختار.',
            'التبويب الظاهر أقسام في بطاقات، لكل قسم عنوان ثم أزواج تسمية باهتة فوق قيمتها، اثنان في كل سطر في الجوال: «البيانات الشخصية» (رقم الهوية مخفيًا جزئيًا وزر «إظهار»، الجنسية، الميلاد، الجوال، العنوان الوطني بعرض السطر، جهة اتصال للطوارئ)، و«الوظيفة والعقد» (المباشرة، نوع العقد ونهايته، نهاية التجربة بشارة «انتهت ✓»، مقر العمل).',
            '«الراتب» قسم بعرض السطر بسطر باهت عمّن يراه: مبالغ الأساسي والبدلات صفوفًا (التسمية في البداية والمبلغ بالأرقام في النهاية) ثم الإجمالي عريضًا تحت خط فاصل، وبجانبها الآيبان «SA•• •••• 4821» ورقم التأمينات مخفيين جزئيًا.',
            'من 768px: الصورة أكبر والخانات في سطر واحد، و«البيانات الشخصية» و«الوظيفة والعقد» في عمودين متساويين، و«الراتب» تحتهما بعرضهما: المبالغ في نصف والبنك والتأمينات في النصف الآخر.'
          ],
          [
            'At the top a header card: a round photo (or the first letter), then the name in Arabic as the title with the English name muted under it, a status badge with a dot and a word («Active»), then small fields: employee number, title, department, the manager as a link, length of service.',
            'An «Actions ▾» key opens a menu: edit the details, change the title or salary from an effective date, end the service with the end-of-service award worked out; on a phone under the fields, from 768px at the end of the name line.',
            'Then the tabs (details, leave and balances, attendance, documents, history) with the tablist, tab and tabpanel roles: on a phone rounded keys that wrap onto two lines with the chosen one in the primary colour, from 768px one line with a line under the chosen one.',
            'The shown tab is sections in cards, each a heading then pairs of a muted label over its value, two to a line on a phone: «Personal details» (the national ID partly hidden with a «Show» key, nationality, date of birth, mobile, the national address across the line, an emergency contact) and «Job and contract» (start date, contract type and its end, the end of probation with an «Ended ✓» badge, place of work).',
            '«Pay» is a full-width section with a muted line saying who can see it: the basic pay and the allowances as rows (the label at the start, the amount in numerals at the end), then the total in bold under a dividing line, and beside them the IBAN «SA•• •••• 4821» and the GOSI number, partly hidden.',
            'From 768px: a larger photo and the fields on one line, «Personal details» and «Job and contract» in two equal columns, and «Pay» under them across both: the amounts in one half, the bank and GOSI in the other.'
          ]
        ),
        tree: h(
          'main.pt-rctabs',
          h(
            'header.pt-rctabs-card',
            h(
              'span.pt-rctabs-photo',
              { role: 'img', 'aria-label': both('صورة فيصل الدوسري', 'Photo of Faisal Aldosari') },
              both('ف', 'F')
            ),
            h(
              'div.pt-rctabs-who',
              h('h1', both('فيصل ناصر الدوسري', 'Faisal Nasser Aldosari')),
              h(
                'p.pt-rctabs-latin',
                { lang: both('en', 'en'), dir: 'ltr' },
                both('Faisal Nasser Aldosari', 'As on the ID: Faisal Nasser S. Aldosari')
              ),
              h('span.pt-rctabs-status', both('على رأس العمل', 'Active'))
            ),
            h(
              'dl.pt-rctabs-meta',
              pair('pt-rctabs', both('رقم الموظف', 'Employee no.'), h('bdi.pt-rctabs-num', '10482')),
              pair('pt-rctabs', both('المسمى', 'Title'), both('محاسب أول', 'Senior accountant')),
              pair('pt-rctabs', both('الإدارة', 'Department'), both('الإدارة المالية', 'Finance')),
              pair(
                'pt-rctabs',
                both('المدير', 'Manager'),
                h('a', { href: '#' }, both('عبدالرحمن المطيري', 'Abdulrahman Almutairi'))
              ),
              pair('pt-rctabs', both('مدة الخدمة', 'Service'), both('3 سنوات و4 أشهر', '3 years, 4 months'))
            ),
            h(
              'div.pt-rctabs-actions',
              h(
                'button.pt-rctabs-menu',
                { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false' },
                both('الإجراءات ▾', 'Actions ▾')
              ),
              h(
                'ul.pt-rctabs-list',
                { role: 'menu', hidden: '' },
                h('li', { role: 'menuitem' }, both('تعديل البيانات', 'Edit details')),
                h('li', { role: 'menuitem' }, both('تغيير المسمى أو الراتب', 'Change title or salary')),
                h('li', { role: 'menuitem' }, both('إنهاء الخدمة', 'End the service'))
              )
            )
          ),
          h(
            'div.pt-rctabs-tabs',
            { role: 'tablist', 'aria-label': both('ملف الموظف', 'Employee file') },
            TABS.map(function (t, i) {
              return h(
                'button.pt-rctabs-tab',
                i
                  ? { type: 'button', role: 'tab', id: t[0], 'aria-selected': 'false', tabindex: '-1' }
                  : { type: 'button', role: 'tab', id: t[0], 'aria-selected': 'true', 'aria-controls': 'pt-rctabs-p1' },
                t[1]
              );
            })
          ),
          h(
            'div.pt-rctabs-panel',
            { id: 'pt-rctabs-p1', role: 'tabpanel', 'aria-labelledby': 'pt-rctabs-t1' },
            h(
              'section.pt-rctabs-sec',
              h('h2', both('البيانات الشخصية', 'Personal details')),
              h(
                'dl.pt-rctabs-dl',
                pair(
                  'pt-rctabs',
                  both('رقم الهوية الوطنية', 'National ID'),
                  masked('pt-rctabs', '1•••••••37', both('إظهار رقم الهوية', 'Show the national ID'))
                ),
                pair('pt-rctabs', both('الجنسية', 'Nationality'), both('سعودي', 'Saudi')),
                pair('pt-rctabs', both('تاريخ الميلاد', 'Date of birth'), both('14 مارس 1992', '14 Mar 1992')),
                pair('pt-rctabs', both('الجوال', 'Mobile'), h('bdi.pt-rctabs-num', { dir: 'ltr' }, '+966 55 214 4417')),
                pair(
                  'pt-rctabs',
                  both('العنوان الوطني', 'National address'),
                  [
                    both(
                      '8228 طريق أنس بن مالك، حي الملقا، الرياض 13524، العنوان المختصر ',
                      '8228 Anas Ibn Malik Rd, Al Malqa, Riyadh 13524, short address '
                    ),
                    h('bdi.pt-rctabs-num', 'RRRD2929')
                  ],
                  true
                ),
                pair(
                  'pt-rctabs',
                  both('جهة اتصال للطوارئ', 'Emergency contact'),
                  [
                    both('سعد الدوسري (أخ) ', 'Saad Aldosari (brother) '),
                    h('bdi.pt-rctabs-num', { dir: 'ltr' }, '+966 50 381 2290')
                  ],
                  true
                )
              )
            ),
            h(
              'section.pt-rctabs-sec',
              h('h2', both('الوظيفة والعقد', 'Job and contract')),
              h(
                'dl.pt-rctabs-dl',
                pair('pt-rctabs', both('تاريخ المباشرة', 'Start date'), both('1 أغسطس 2023', '1 Aug 2023')),
                pair('pt-rctabs', both('نوع العقد', 'Contract'), both('محدد المدة', 'Fixed term')),
                pair('pt-rctabs', both('نهاية العقد', 'Contract ends'), both('31 يوليو 2027', '31 Jul 2027')),
                pair('pt-rctabs', both('نهاية التجربة', 'Probation ends'), [
                  both('29 أكتوبر 2023 ', '29 Oct 2023 '),
                  h('span.pt-rctabs-ok', both('انتهت ✓', 'Ended ✓'))
                ]),
                pair(
                  'pt-rctabs',
                  both('مقر العمل', 'Place of work'),
                  both('المقر الرئيسي، الرياض', 'Head office, Riyadh'),
                  true
                )
              )
            ),
            h(
              'section.pt-rctabs-sec.pt-rctabs-pay',
              h('h2', both('الراتب', 'Pay')),
              h(
                'p.pt-rctabs-who-sees',
                both('يراه فريق الموارد البشرية والرواتب وفيصل نفسه', 'Seen by HR, payroll and Faisal himself')
              ),
              h(
                'ul.pt-rctabs-amounts',
                [
                  [both('الأساسي', 'Basic'), both('14,000 ﷼', 'SAR 14,000')],
                  [both('بدل السكن', 'Housing'), both('3,500 ﷼', 'SAR 3,500')],
                  [both('بدل النقل', 'Transport'), both('1,000 ﷼', 'SAR 1,000')],
                  [both('بدلات أخرى', 'Other allowances'), both('500 ﷼', 'SAR 500')]
                ]
                  .map(function (r) {
                    return h('li', h('span', r[0]), h('b', r[1]));
                  })
                  .concat([
                    h(
                      'li.pt-rctabs-total',
                      h('span', both('الإجمالي الشهري', 'Monthly total')),
                      h('b', both('19,000 ﷼', 'SAR 19,000'))
                    )
                  ])
              ),
              h(
                'dl.pt-rctabs-dl.pt-rctabs-bank',
                pair(
                  'pt-rctabs',
                  both('الآيبان (مصرف الراجحي)', 'IBAN (Al Rajhi Bank)'),
                  masked('pt-rctabs', 'SA•• •••• 4821', both('إظهار الآيبان', 'Show the IBAN')),
                  true
                ),
                pair(
                  'pt-rctabs',
                  both('رقم التسجيل في التأمينات', 'GOSI number'),
                  masked('pt-rctabs', '•••••3092', both('إظهار رقم التأمينات', 'Show the GOSI number')),
                  true
                )
              )
            )
          )
        ),
        css:
          '.pt-rctabs' +
          BASE +
          '.pt-rctabs-card { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: var(--space-3) var(--space-4); align-items: center; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-rctabs-photo { inline-size: 64px; block-size: 64px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 20%, var(--color-surface)); color: var(--color-accent-text); font-family: var(--font-heading); font-size: var(--font-size-xl); font-weight: 700; }\n' +
          '.pt-rctabs-who { min-inline-size: 0; display: grid; justify-items: start; gap: var(--space-1); }\n' +
          '.pt-rctabs-who h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-rctabs-latin { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rctabs-status { display: inline-flex; align-items: center; gap: var(--space-1); padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 16%, transparent); color: color-mix(in srgb, var(--color-success) 60%, var(--color-on-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rctabs-status::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-success); }\n' +
          '.pt-rctabs-meta { grid-column: 1 / -1; margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-4); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rctabs-meta div, .pt-rctabs-dl div { min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-rctabs dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rctabs dd { margin: 0; font-weight: 500; }\n' +
          '.pt-rctabs-meta a { color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-rctabs-num, .pt-rctabs-mask { font-family: var(--font-numerals); }\n' +
          '.pt-rctabs-actions { grid-column: 1 / -1; }\n' +
          '.pt-rctabs-menu { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '.pt-rctabs-list[hidden] { display: none; }\n' +
          '.pt-rctabs-tabs { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-rctabs-tab { min-block-size: 40px; padding-inline: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rctabs-tab[aria-selected="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-rctabs-panel { display: grid; gap: var(--space-4); }\n' +
          '.pt-rctabs-sec' +
          CARD.replace(' {', ' { align-content: start;') +
          '.pt-rctabs-sec h2 { margin: 0; font-size: var(--font-size-base); font-weight: 700; }\n' +
          '.pt-rctabs-dl { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-4); }\n' +
          '.pt-rctabs-wide { grid-column: 1 / -1; }\n' +
          '.pt-rctabs-show { min-block-size: 32px; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-sm); background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rctabs-ok { white-space: nowrap; padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font-size: var(--font-size-sm); }\n' +
          '.pt-rctabs-who-sees { margin: 0; margin-block-start: calc(-1 * var(--space-2)); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rctabs-amounts { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-rctabs-amounts li { display: flex; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); }\n' +
          '.pt-rctabs-amounts li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rctabs-amounts span { color: var(--color-muted-text); }\n' +
          '.pt-rctabs-amounts b { font-family: var(--font-numerals); font-weight: 600; white-space: nowrap; }\n' +
          '.pt-rctabs-amounts .pt-rctabs-total { border-block-start: 2px solid var(--color-on-surface); }\n' +
          '.pt-rctabs-total span { color: inherit; font-weight: 700; }\n' +
          '.pt-rctabs-total b { font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-rctabs-bank { padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '@media (min-width: 768px) {\n  .pt-rctabs { padding: var(--space-6); gap: var(--space-5); }\n  .pt-rctabs-card { grid-template-columns: 88px minmax(0, 1fr) auto; padding: var(--space-5); }\n  .pt-rctabs-photo { inline-size: 88px; block-size: 88px; font-size: var(--font-size-2xl); }\n  .pt-rctabs-who h1 { font-size: var(--font-size-2xl); }\n  .pt-rctabs-actions { grid-column: 3; grid-row: 1; align-self: start; }\n  .pt-rctabs-meta { grid-template-columns: repeat(5, minmax(0, 1fr)); }\n  .pt-rctabs-tabs { flex-wrap: nowrap; gap: var(--space-1); border-block-end: 1px solid var(--color-border); }\n  .pt-rctabs-tab { min-block-size: 48px; border: 0; border-block-end: 3px solid transparent; border-radius: 0; background: none; font-size: var(--font-size-base); }\n  .pt-rctabs-tab[aria-selected="true"] { background: none; border-block-end-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n  .pt-rctabs-panel { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); }\n  .pt-rctabs-pay { grid-column: 1 / -1; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--space-6); }\n  .pt-rctabs-pay h2, .pt-rctabs-who-sees { grid-column: 1 / -1; }\n  .pt-rctabs-bank { align-content: start; padding-block-start: 0; border-block-start: 0; }\n}'
      },
      {
        id: 'doc',
        name: both('صفحة مستند', 'Document page'),
        fit: both(
          'لمهمة أو بطاقة تُفتح صفحة كاملة تُقرأ من أعلى إلى أسفل',
          'For a task or a card opened as a full page read top to bottom'
        ),
        layout: both(
          [
            'عمود واحد في الوسط بعرض أقصاه 760px. في الأعلى سطر رفيع: مسار المشروع والقسم ورقم المهمة في البداية، وزرا «نسخ الرابط» و«حذف» (بلون الخطر، يطلب تأكيدًا) في النهاية.',
            'ثم العنوان كبيرًا يُعدَّل في مكانه (إطار متقطع خفيف عند المرور أو التركيز)، وتحته سطر باهت بمن أنشأها ومتى.',
            'ثم شبكة الخصائص صفوفًا: تسمية باهتة في البداية وقيمة تُضغط لتغييرها: الحالة بنقطة وكلمة، المسؤولون بدوائر الحروف وأسمائهم، موعد التسليم مع «بعد 7 أيام»، الأولوية بسهم وكلمة، التصنيفات شرائح.',
            'ثم أقسام يفصل بينها خط رفيع، لكل منها عنوان صغير: «الوصف» نصًا؛ «قائمة التحقق» بعدد المنجز («3 من 5») وشريط تقدّم، ثم العناصر بمربعات اختيار والمنجز مشطوب باهت، وزر «+ إضافة عنصر»؛ «المرفقات» (حين تكون الميزة مفعّلة) بمربع للنوع والاسم والحجم وزر «إرفاق ملف».',
            'ثم «التعليقات» بعددها: لكل تعليق دائرة الحرف والاسم عريضًا والوقت باهتًا ثم النص، والإشارة @ إلى زميل رابطًا بلون فاتح؛ ثم حقل التعليق مع تلميح «اكتب @ لذكر زميل» وزر «تعليق».',
            'في النهاية «النشاط» بخط أصغر وباهت: من غيّر ماذا ومتى، الأحدث أولًا.',
            'من 768px: العمود في الوسط بهوامش واسعة، والعنوان أكبر، وشبكة الخصائص عمودان من الصفوف، والمرفقات عمودان.'
          ],
          [
            'One centred column at most 760px wide. At the top a thin line: the project, the section and the task number as a path at the start, and «Copy link» and «Delete» (in the danger colour, it asks to confirm) keys at the end.',
            'Then the title, large and edited in place (a light dashed frame on hover or focus), with a muted line under it saying who created it and when.',
            'Then the properties grid as rows: a muted label at the start and a value pressed to change it: the status with a dot and a word, the assignees with their initials in circles and their names, the due date with «In 7 days», the priority with an arrow and a word, the labels as chips.',
            'Then sections split by thin lines, each with a small heading: «Description» as text; «Checklist» with the count done («3 of 5») and a progress bar, then the items with tick boxes, the done ones struck through and muted, and a «+ Add item» key; «Attachments» (when the feature is on) with a square for the type, the name and the size, and an «Attach a file» key.',
            'Then «Comments» with their count: each a circle with the initial, the name in bold and the time muted, then the text, with an @ mention of a colleague as a link on a light tint; then the comment field with the hint «Type @ to mention a colleague» and a «Comment» key.',
            'At the end «Activity» in smaller muted text: who changed what and when, newest first.',
            'From 768px: the column centred with wide margins, a larger title, the properties grid in two columns of rows, and the attachments in two columns.'
          ]
        ),
        tree: h(
          'main.pt-rcdoc',
          h(
            'div.pt-rcdoc-bar',
            h(
              'nav.pt-rcdoc-path',
              { 'aria-label': both('المسار', 'Path') },
              h(
                'ol',
                h('li', h('a', { href: '#' }, both('تطبيق مسار للتوصيل', 'Masar delivery app'))),
                h('li', h('a', { href: '#' }, both('التصميم', 'Design'))),
                h('li', { 'aria-current': 'page' }, h('bdi', 'MSR-142'))
              )
            ),
            h(
              'div.pt-rcdoc-tools',
              h('button.pt-rcdoc-copy', { type: 'button' }, both('نسخ الرابط', 'Copy link')),
              h('button.pt-rcdoc-del', { type: 'button' }, both('حذف', 'Delete'))
            )
          ),
          h(
            'header.pt-rcdoc-head',
            h(
              'h1.pt-rcdoc-title',
              { contenteditable: 'true', spellcheck: 'false' },
              both('تصميم شاشة «طلباتي» في التطبيق', 'Design the “My orders” screen in the app')
            ),
            h('p', both('أنشأتها ريم الدوسري في 1 ديسمبر 2026', 'Created by Reem Aldosari on 1 Dec 2026'))
          ),
          h(
            'dl.pt-rcdoc-props',
            h(
              'div',
              h('dt', both('الحالة', 'Status')),
              h(
                'dd',
                h(
                  'button.pt-rcdoc-pick',
                  { type: 'button' },
                  h('span.pt-rcdoc-status', both('قيد التنفيذ', 'In progress'))
                )
              )
            ),
            h(
              'div',
              h('dt', both('المسؤولون', 'Assignees')),
              h(
                'dd',
                h(
                  'button.pt-rcdoc-pick.pt-rcdoc-who',
                  { type: 'button' },
                  h('span.pt-rcdoc-av', { 'aria-hidden': 'true' }, both('ر', 'R')),
                  h('span.pt-rcdoc-av.pt-rcdoc-b', { 'aria-hidden': 'true' }, both('ف', 'F')),
                  h('span.pt-rcdoc-names', both('ريم الدوسري، فهد العتيبي', 'Reem Aldosari, Fahad Alotaibi'))
                )
              )
            ),
            h(
              'div',
              h('dt', both('موعد التسليم', 'Due date')),
              h(
                'dd',
                h(
                  'button.pt-rcdoc-pick',
                  { type: 'button' },
                  h('time.pt-rcdoc-num', both('15 ديسمبر 2026', '15 Dec 2026')),
                  h('small', both('بعد 7 أيام', 'In 7 days'))
                )
              )
            ),
            h(
              'div',
              h('dt', both('الأولوية', 'Priority')),
              h('dd', h('button.pt-rcdoc-pick', { type: 'button' }, h('span.pt-rcdoc-high', both('↑ عالية', '↑ High'))))
            ),
            h(
              'div',
              h('dt', both('التصنيف', 'Labels')),
              h(
                'dd',
                h(
                  'button.pt-rcdoc-pick',
                  { type: 'button' },
                  h('span.pt-rcdoc-tag', both('تصميم', 'Design')),
                  h('span.pt-rcdoc-tag', both('تطبيق الجوال', 'Mobile app'))
                )
              )
            )
          ),
          h(
            'section.pt-rcdoc-sec',
            h('h2', both('الوصف', 'Description')),
            h(
              'p',
              both(
                'نحتاج شاشة واحدة يرى فيها العميل طلباته الحالية والسابقة، مع حالة كل طلب ووقت وصوله المتوقع. تبدأ بالطلب الجاري في الأعلى، ثم السابقة مرتبة بالتاريخ مع زر «اطلب مرة أخرى».',
                'We need one screen where customers see their current and past orders, with each order’s status and expected arrival. It starts with the live order at the top, then the past ones by date with an «Order again» key.'
              )
            ),
            h(
              'p',
              both(
                'المرجع: ملاحظات اختبار المستخدمين في الرياض وجدة (مرفقة).',
                'Reference: the user test notes from Riyadh and Jeddah (attached).'
              )
            )
          ),
          h(
            'section.pt-rcdoc-sec',
            h(
              'div.pt-rcdoc-sechead',
              h('h2', both('قائمة التحقق', 'Checklist')),
              h('span.pt-rcdoc-num', both('3 من 5', '3 of 5'))
            ),
            h(
              'div.pt-rcdoc-progress',
              {
                role: 'progressbar',
                'aria-valuenow': '60',
                'aria-valuemin': '0',
                'aria-valuemax': '100',
                'aria-label': both('تقدّم قائمة التحقق', 'Checklist progress')
              },
              h('span')
            ),
            h(
              'ul.pt-rcdoc-checks',
              CHECKS.map(function (c) {
                return h(
                  'li' + (c[1] ? '.pt-rcdoc-done' : ''),
                  h(
                    'label',
                    h('input', c[1] ? { type: 'checkbox', checked: '' } : { type: 'checkbox' }),
                    h('span', c[0])
                  )
                );
              })
            ),
            h('button.pt-rcdoc-add', { type: 'button' }, both('+ إضافة عنصر', '+ Add item'))
          ),
          h(
            'section.pt-rcdoc-sec',
            h(
              'div.pt-rcdoc-sechead',
              h('h2', both('المرفقات', 'Attachments')),
              h('button.pt-rcdoc-attach', { type: 'button' }, both('إرفاق ملف', 'Attach a file'))
            ),
            h(
              'ul.pt-rcdoc-files',
              FILES.map(function (f) {
                return h(
                  'li',
                  h('span.pt-rcdoc-ext', { 'aria-hidden': 'true' }, f[0]),
                  h('div', h('a', { href: '#' }, f[1]), h('span.pt-rcdoc-num', f[2]))
                );
              })
            )
          ),
          h(
            'section.pt-rcdoc-sec',
            h('div.pt-rcdoc-sechead', h('h2', both('التعليقات', 'Comments')), h('span.pt-rcdoc-num', '2')),
            h(
              'ol.pt-rcdoc-comments',
              h(
                'li',
                h('span.pt-rcdoc-av.pt-rcdoc-b', { 'aria-hidden': 'true' }, both('ف', 'F')),
                h(
                  'div',
                  h(
                    'p.pt-rcdoc-by',
                    h('b', both('فهد العتيبي', 'Fahad Alotaibi')),
                    h('time', both('أمس، 3:20 م', 'Yesterday, 3:20 PM'))
                  ),
                  h(
                    'p',
                    h('a.pt-rcdoc-at', { href: '#' }, both('@ريم', '@Reem')),
                    both(
                      ' الطلب الجاري يحتاج زر «تواصل مع المندوب» واضحًا، الناس في الاختبار بحثوا عنه.',
                      ' the live order needs a clear «Contact the driver» key; people looked for it in the test.'
                    )
                  )
                )
              ),
              h(
                'li',
                h('span.pt-rcdoc-av', { 'aria-hidden': 'true' }, both('ر', 'R')),
                h(
                  'div',
                  h(
                    'p.pt-rcdoc-by',
                    h('b', both('ريم الدوسري', 'Reem Aldosari')),
                    h('time', both('اليوم، 9:05 ص', 'Today, 9:05 AM'))
                  ),
                  h(
                    'p',
                    both('أضفته في النسخة 3. ', 'Added it in version 3. '),
                    h('a.pt-rcdoc-at', { href: '#' }, both('@نورة', '@Noura')),
                    both(' هل تراجعين النصوص قبل الخميس؟', ' could you review the copy before Thursday?')
                  )
                )
              )
            ),
            h(
              'form.pt-rcdoc-compose',
              h('label.pt-rcdoc-sr', { for: 'pt-rcdoc-text' }, both('اكتب تعليقًا', 'Write a comment')),
              h('textarea', {
                id: 'pt-rcdoc-text',
                rows: '2',
                placeholder: both('اكتب تعليقًا…', 'Write a comment…'),
                'aria-describedby': 'pt-rcdoc-hint'
              }),
              h(
                'div.pt-rcdoc-send',
                h('span', { id: 'pt-rcdoc-hint' }, both('اكتب @ لذكر زميل', 'Type @ to mention a colleague')),
                h('button.pt-rcdoc-post', { type: 'submit' }, both('تعليق', 'Comment'))
              )
            )
          ),
          h(
            'section.pt-rcdoc-sec.pt-rcdoc-activity',
            h('h2', both('النشاط', 'Activity')),
            h(
              'ul',
              [
                [
                  both('ريم الدوسري أنهت «ألوان الوضع الداكن»', 'Reem Aldosari ticked “Dark mode colours”'),
                  both('اليوم، 9:02 ص', 'Today, 9:02 AM')
                ],
                [
                  both('فهد العتيبي غيّر الحالة إلى «قيد التنفيذ»', 'Fahad Alotaibi set the status to “In progress”'),
                  both('أمس، 11:40 ص', 'Yesterday, 11:40 AM')
                ],
                [
                  both('ريم الدوسري رفعت الأولوية إلى «عالية»', 'Reem Aldosari raised the priority to “High”'),
                  both('3 ديسمبر، 2:15 م', '3 Dec, 2:15 PM')
                ],
                [
                  both('ريم الدوسري أنشأت المهمة', 'Reem Aldosari created the task'),
                  both('1 ديسمبر، 10:30 ص', '1 Dec, 10:30 AM')
                ]
              ].map(function (a) {
                return h('li', h('span', a[0]), h('time', a[1]));
              })
            )
          )
        ),
        css:
          '.pt-rcdoc' +
          BASE +
          '.pt-rcdoc-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); padding-block-end: var(--space-3); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-rcdoc-path ol { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-path li + li::before { content: "/" / ""; margin-inline-end: var(--space-1); opacity: 0.6; }\n' +
          '.pt-rcdoc-path a { color: inherit; text-decoration: none; }\n' +
          '.pt-rcdoc-path [aria-current] { font-family: var(--font-numerals); font-weight: 600; color: var(--color-on-surface); }\n' +
          '.pt-rcdoc-tools { display: flex; gap: var(--space-2); }\n' +
          '.pt-rcdoc-copy, .pt-rcdoc-del { min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rcdoc-del { border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-surface)); color: color-mix(in srgb, var(--color-danger) 75%, var(--color-on-surface)); }\n' +
          '.pt-rcdoc-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-rcdoc-title { margin: 0; margin-inline: calc(-1 * var(--space-2)); padding: var(--space-1) var(--space-2); border: 1px dashed transparent; border-radius: var(--radius-md); font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-rcdoc-title:hover, .pt-rcdoc-title:focus { border-color: var(--color-control-border); outline: none; }\n' +
          '.pt-rcdoc-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-props { margin: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-rcdoc-props div { display: grid; grid-template-columns: 96px minmax(0, 1fr); align-items: center; gap: var(--space-2); }\n' +
          '.pt-rcdoc-who { flex-wrap: nowrap; }\n' +
          '.pt-rcdoc-names { min-inline-size: 0; }\n' +
          '.pt-rcdoc-props dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-props dd { margin: 0; min-inline-size: 0; }\n' +
          '.pt-rcdoc-pick { box-sizing: border-box; max-inline-size: 100%; display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); min-block-size: 40px; padding: var(--space-1) var(--space-2); border: 0; border-radius: var(--radius-md); background: none; color: inherit; font: inherit; text-align: start; }\n' +
          '.pt-rcdoc-pick:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }\n' +
          '.pt-rcdoc-pick small { font-size: var(--font-size-sm); color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-rcdoc-status { display: inline-flex; align-items: center; gap: var(--space-2); padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-info) 16%, transparent); font-weight: 600; }\n' +
          '.pt-rcdoc-status::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-info); }\n' +
          avCss('pt-rcdoc', 28).replace(
            '-av { flex: none;',
            '-av { flex: none; margin-inline-end: calc(-1 * var(--space-2)); border: 2px solid var(--color-background);'
          ) +
          '.pt-rcdoc-pick .pt-rcdoc-av + .pt-rcdoc-av { margin-inline-end: 0; }\n' +
          '.pt-rcdoc-num { font-family: var(--font-numerals); }\n' +
          '.pt-rcdoc-high { font-weight: 700; color: color-mix(in srgb, var(--color-warning) 60%, var(--color-on-surface)); }\n' +
          '.pt-rcdoc-tag { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-secondary) 20%, transparent); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rcdoc-sec { display: grid; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rcdoc-sec h2 { margin: 0; font-size: var(--font-size-base); font-weight: 700; }\n' +
          '.pt-rcdoc-sec p { margin: 0; }\n' +
          '.pt-rcdoc-sechead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-rcdoc-sechead > span { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-progress { block-size: 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); overflow: hidden; }\n' +
          '.pt-rcdoc-progress span { display: block; inline-size: 60%; block-size: 100%; border-radius: var(--radius-full); background: var(--color-success); }\n' +
          '.pt-rcdoc-checks { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-rcdoc-checks label { display: flex; align-items: flex-start; gap: var(--space-3); padding-block: var(--space-2); }\n' +
          '.pt-rcdoc-checks input { flex: none; inline-size: 20px; block-size: 20px; margin: 0; margin-block-start: 2px; accent-color: var(--color-primary); }\n' +
          '.pt-rcdoc-done span { color: var(--color-muted-text); text-decoration: line-through; }\n' +
          '.pt-rcdoc-add { justify-self: start; min-block-size: 40px; padding-inline: var(--space-2); border: 0; border-radius: var(--button-radius); background: none; color: var(--color-accent-text); font: inherit; font-weight: 600; }\n' +
          '.pt-rcdoc-attach { min-block-size: 40px; padding-inline: var(--space-3); border: 1px dashed var(--color-control-border); border-radius: var(--button-radius); background: none; color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-rcdoc-files { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-rcdoc-files li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }\n' +
          '.pt-rcdoc-files li > div { min-inline-size: 0; display: grid; }\n' +
          '.pt-rcdoc-files a { color: inherit; font-weight: 600; text-decoration: none; }\n' +
          '.pt-rcdoc-files .pt-rcdoc-num { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-ext { flex: none; inline-size: 44px; block-size: 44px; display: grid; place-items: center; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-rcdoc-comments { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-4); }\n' +
          '.pt-rcdoc-comments li { display: flex; align-items: flex-start; gap: var(--space-3); }\n' +
          '.pt-rcdoc-comments li > div { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-rcdoc-comments .pt-rcdoc-av { inline-size: 36px; block-size: 36px; margin-inline-end: 0; border: 0; }\n' +
          '.pt-rcdoc-by { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); }\n' +
          '.pt-rcdoc-by time { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-at { padding: 0 var(--space-1); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          srCss('pt-rcdoc') +
          '.pt-rcdoc-compose { display: grid; gap: var(--space-2); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-control-border); border-radius: var(--radius-lg); }\n' +
          '.pt-rcdoc-compose textarea { box-sizing: border-box; inline-size: 100%; min-block-size: 64px; padding: var(--space-1); border: 0; background: none; color: inherit; font: inherit; resize: vertical; }\n' +
          '.pt-rcdoc-compose textarea:focus { outline: none; }\n' +
          '.pt-rcdoc-send { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-rcdoc-send span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-post' +
          MAIN +
          '.pt-rcdoc-activity ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rcdoc-activity li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); }\n' +
          '.pt-rcdoc-activity time { font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '@media (min-width: 768px) {\n  .pt-rcdoc { grid-template-columns: minmax(0, 760px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-rcdoc-title { font-size: var(--font-size-3xl); }\n  .pt-rcdoc-props { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--space-6); }\n  .pt-rcdoc-files { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .pt-rcdoc-sec { padding-block-start: var(--space-5); }\n}'
      }
    ]
  };
});

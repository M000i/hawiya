/*
 * Pattern «Table» (catalog plan, phase 3, batch 4, 2026-12-08): many records of one kind, searched, filtered, sorted,
 * picked several at a time and changed together: a CRM's contacts, a store's products and stock, the employees, a
 * project's tasks, a shop's receipts. Three forms: a grid with a toolbar and a selection bar (stacked cards on a phone),
 * rows grouped under collapsible headings, a wide table in its own sideways scroller. Each form is its markup (a tree
 * that js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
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
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  // What every form shares: hidden words for screen readers, keys, fields, ticks, round pictures and the chips.
  function kitCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n' +
      '.' +
      c +
      '-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-sub { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
      '.' +
      c +
      '-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; }\n' +
      '.' +
      c +
      '-add { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-sm); font-weight: 700; white-space: nowrap; }\n' +
      '.' +
      c +
      '-field input, .' +
      c +
      '-field select { box-sizing: border-box; inline-size: 100%; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-tick { inline-size: 18px; block-size: 18px; margin: 0; accent-color: var(--color-primary); }\n' +
      '.' +
      c +
      '-av { flex: none; display: inline-grid; place-items: center; inline-size: 32px; block-size: 32px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; }\n' +
      '.' +
      c +
      '-av-2 { background: color-mix(in srgb, var(--color-secondary) 20%, var(--color-surface)); color: var(--color-on-surface); }\n' +
      '.' +
      c +
      '-av-3 { background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)); color: var(--color-on-surface); }\n'
    );
  }
  // A status is a word and a colour, never the colour alone: the dot carries the colour, the word stays readable.
  function chipCss(c, kinds) {
    var out =
      '.' +
      c +
      '-chip { display: inline-flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-2); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 600; line-height: 1.2; white-space: nowrap; }\n' +
      '.' +
      c +
      '-chip::before { content: ""; flex: none; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: currentColor; }\n';
    Object.keys(kinds).forEach(function (k) {
      var v = kinds[k] === 'muted' ? 'var(--color-muted-text)' : 'var(--color-' + kinds[k] + ')';
      out +=
        '.' +
        c +
        '-is-' +
        k +
        ' { background: color-mix(in srgb, ' +
        v +
        ' 14%, var(--color-surface)); color: var(--color-on-surface); }\n' +
        '.' +
        c +
        '-is-' +
        k +
        '::before { background: ' +
        v +
        '; }\n';
    });
    return out;
  }
  function chip(c, kind, word) {
    return h('span.' + c + '-chip.' + c + '-is-' + kind, word);
  }
  function tick(c, label, on) {
    var a = { type: 'checkbox', 'aria-label': label };
    if (on) a.checked = '';
    return h('input.' + c + '-tick', a);
  }
  function av(c, letter, n) {
    return h('span.' + c + '-av' + (n > 1 ? '.' + c + '-av-' + n : ''), { 'aria-hidden': 'true' }, letter);
  }
  // A sortable column head: the sort is said by aria-sort and shown by a mark (an arrow, or a double arrow when unsorted).
  function sortTh(c, label, sort, cls) {
    var a = { scope: 'col', 'aria-sort': sort || 'none' };
    return h(
      'th' + (cls ? '.' + cls : ''),
      a,
      h(
        'button.' + c + '-sort',
        { type: 'button' },
        label,
        h(
          'span.' + c + '-mark',
          { 'aria-hidden': 'true' },
          sort === 'ascending' ? '↑' : sort === 'descending' ? '↓' : '↕'
        )
      )
    );
  }
  function sortCss(c) {
    return (
      '.' +
      c +
      '-sort { display: inline-flex; align-items: center; gap: var(--space-1); padding: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: inherit; cursor: pointer; }\n' +
      '.' +
      c +
      '-mark { color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
      '[aria-sort="ascending"] .' +
      c +
      '-mark, [aria-sort="descending"] .' +
      c +
      '-mark { color: var(--color-accent-text); font-weight: 700; }\n'
    );
  }
  function pages(c, last) {
    return h(
      'nav.' + c + '-pages',
      { 'aria-label': both('الصفحات', 'Pages') },
      h(
        'button.' + c + '-page',
        { type: 'button', disabled: '', 'aria-label': both('الصفحة السابقة', 'Previous page') },
        both('›', '‹')
      ),
      h('button.' + c + '-page', { type: 'button', 'aria-current': 'page' }, '1'),
      h('button.' + c + '-page', { type: 'button' }, '2'),
      h('button.' + c + '-page', { type: 'button' }, '3'),
      h('span.' + c + '-gap', { 'aria-hidden': 'true' }, '…'),
      h('button.' + c + '-page', { type: 'button' }, last),
      h('button.' + c + '-page', { type: 'button', 'aria-label': both('الصفحة التالية', 'Next page') }, both('‹', '›'))
    );
  }
  function pagesCss(c) {
    return (
      '.' +
      c +
      '-pages { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); }\n' +
      '.' +
      c +
      '-page { min-inline-size: 36px; min-block-size: 36px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
      '.' +
      c +
      '-page[aria-current="page"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
      '.' +
      c +
      '-page:disabled { opacity: 0.45; }\n' +
      '.' +
      c +
      '-gap { padding-inline: var(--space-1); color: var(--color-muted-text); }\n'
    );
  }

  // The grid: a CRM's people, three of them picked.
  var PEOPLE = [
    {
      n: both('نورة القحطاني', 'Noura Al-Qahtani'),
      i: both('ن', 'N'),
      e: 'noura@rawasi.sa',
      co: both('رواسي للتقنية', 'Rawasi Tech'),
      m: '0551234870',
      own: both('فهد العتيبي', 'Fahad Al-Otaibi'),
      last: both('اليوم، 10:20 ص', 'Today, 10:20 AM'),
      st: 'client',
      on: true
    },
    {
      n: both('عبدالله الحربي', 'Abdullah Al-Harbi'),
      i: both('ع', 'A'),
      e: 'a.harbi@almajd.com.sa',
      co: both('مجموعة المجد', 'Al-Majd Group'),
      m: '0503318842',
      own: both('فهد العتيبي', 'Fahad Al-Otaibi'),
      last: both('أمس', 'Yesterday'),
      st: 'lead',
      on: true
    },
    {
      n: both('ريم الدوسري', 'Reem Al-Dosari'),
      i: both('ر', 'R'),
      e: 'reem@nakhla.sa',
      co: both('نخلة للأغذية', 'Nakhla Foods'),
      m: '0567720195',
      own: both('سارة الشهري', 'Sara Al-Shehri'),
      last: both('3 ديسمبر', '3 Dec'),
      st: 'client',
      on: true
    },
    {
      n: both('تركي المطيري', 'Turki Al-Mutairi'),
      i: both('ت', 'T'),
      e: 'turki@sahm.sa',
      co: both('سهم للاستثمار', 'Sahm Investment'),
      m: '0534456021',
      own: both('سارة الشهري', 'Sara Al-Shehri'),
      last: both('28 نوفمبر', '28 Nov'),
      st: 'lead',
      on: false
    },
    {
      n: both('هيا العنزي', 'Haya Al-Anazi'),
      i: both('ه', 'H'),
      e: 'haya@bunyan.sa',
      co: both('بنيان العقارية', 'Bunyan Real Estate'),
      m: '0598812306',
      own: both('فهد العتيبي', 'Fahad Al-Otaibi'),
      last: both('14 أكتوبر', '14 Oct'),
      st: 'idle',
      on: false
    }
  ];
  var PEOPLE_ST = {
    client: both('عميل', 'Customer'),
    lead: both('عميل محتمل', 'Lead'),
    idle: both('غير نشط', 'Inactive')
  };
  var COL = {
    co: both('الشركة', 'Company'),
    m: both('الجوال', 'Mobile'),
    own: both('المسؤول', 'Owner'),
    last: both('آخر تواصل', 'Last contact'),
    st: both('الحالة', 'Status')
  };

  // The grouped rows: a project's tasks by status; «Done» is folded.
  var GROUPS = [
    {
      k: 'todo',
      name: both('للتنفيذ', 'To do'),
      n: 3,
      open: true,
      rows: [
        [
          both('كتابة نصوص صفحة الدفع', 'Write the checkout page copy'),
          [[both('ل', 'L'), both('لمى الزهراني', 'Lama Al-Zahrani')]],
          both('14 ديسمبر', '14 Dec'),
          'mid',
          both('محتوى', 'Content'),
          false,
          false
        ],
        [
          both('اختبار الدفع بمدى وApple Pay', 'Test paying with mada and Apple Pay'),
          [
            [both('ي', 'Y'), both('ياسر الشمري', 'Yasser Al-Shammari')],
            [both('ن', 'N'), both('نورة القحطاني', 'Noura Al-Qahtani')]
          ],
          both('5 ديسمبر', '5 Dec'),
          'urgent',
          both('اختبار', 'Testing'),
          true,
          true
        ],
        [
          both('رسم شاشة تتبّع الطلب', 'Draw the order tracking screen'),
          [[both('ر', 'R'), both('ريم الدوسري', 'Reem Al-Dosari')]],
          both('18 ديسمبر', '18 Dec'),
          'low',
          both('تصميم', 'Design'),
          false,
          false
        ]
      ]
    },
    {
      k: 'doing',
      name: both('قيد التنفيذ', 'In progress'),
      n: 3,
      open: true,
      rows: [
        [
          both('ربط بوابة الدفع', 'Connect the payment gateway'),
          [[both('ف', 'F'), both('فهد العتيبي', 'Fahad Al-Otaibi')]],
          both('10 ديسمبر', '10 Dec'),
          'high',
          both('تطوير', 'Development'),
          false,
          true
        ],
        [
          both('صفحة المنتج بالصور والمقاسات', 'Product page with photos and sizes'),
          [
            [both('ر', 'R'), both('ريم الدوسري', 'Reem Al-Dosari')],
            [both('ف', 'F'), both('فهد العتيبي', 'Fahad Al-Otaibi')]
          ],
          both('12 ديسمبر', '12 Dec'),
          'mid',
          both('تصميم', 'Design'),
          false,
          false
        ],
        [
          both('إشعارات حالة الطلب', 'Order status notifications'),
          [[both('ي', 'Y'), both('ياسر الشمري', 'Yasser Al-Shammari')]],
          both('16 ديسمبر', '16 Dec'),
          'high',
          both('تطوير', 'Development'),
          false,
          false
        ]
      ]
    },
    { k: 'done', name: both('تمت', 'Done'), n: 12, open: false, rows: [] }
  ];
  var PRIORITY = {
    urgent: [both('عاجلة', 'Urgent'), 'danger'],
    high: [both('عالية', 'High'), 'warning'],
    mid: [both('متوسطة', 'Medium'), 'info'],
    low: [both('منخفضة', 'Low'), 'muted']
  };
  var GROUP_DOT = { todo: 'muted', doing: 'info', done: 'success' };

  // The wide table: a shop's receipts.
  var RECEIPTS = [
    [
      'R-20481',
      both('9:42 م', '9:42 PM'),
      both('العليا', 'Olaya'),
      '2',
      both('ريم الدوسري', 'Reem Al-Dosari'),
      both('مدى', 'mada'),
      '245.75',
      'paid'
    ],
    [
      'R-20480',
      both('9:31 م', '9:31 PM'),
      both('العليا', 'Olaya'),
      '1',
      both('ياسر المطيري', 'Yasser Al-Mutairi'),
      'Apple Pay',
      '89.00',
      'paid'
    ],
    [
      'R-20479',
      both('9:18 م', '9:18 PM'),
      both('النرجس', 'Al-Narjis'),
      '1',
      both('هيا العنزي', 'Haya Al-Anazi'),
      both('نقدًا', 'Cash'),
      '312.40',
      'part'
    ],
    [
      'R-20478',
      both('8:57 م', '8:57 PM'),
      both('العليا', 'Olaya'),
      '2',
      both('ريم الدوسري', 'Reem Al-Dosari'),
      both('فيزا', 'Visa'),
      '1,180.00',
      'paid'
    ],
    [
      'R-20477',
      both('8:40 م', '8:40 PM'),
      both('النرجس', 'Al-Narjis'),
      '2',
      both('تركي الحربي', 'Turki Al-Harbi'),
      both('مدى', 'mada'),
      '64.50',
      'refund'
    ],
    [
      'R-20476',
      both('8:22 م', '8:22 PM'),
      both('الملقا', 'Al-Malqa'),
      '1',
      both('منيرة الزهراني', 'Munira Al-Zahrani'),
      'STC Pay',
      '158.25',
      'paid'
    ],
    [
      'R-20475',
      both('8:05 م', '8:05 PM'),
      both('الملقا', 'Al-Malqa'),
      '1',
      both('منيرة الزهراني', 'Munira Al-Zahrani'),
      both('مدى', 'mada'),
      '42.00',
      'paid'
    ]
  ];
  var RECEIPT_ST = {
    paid: [both('مدفوع', 'Paid'), 'success'],
    part: [both('مسترد جزئيًا', 'Partly refunded'), 'warning'],
    refund: [both('مسترد', 'Refunded'), 'danger']
  };

  return {
    id: 'table',
    forms: [
      {
        id: 'grid',
        name: both('جدول بشريط أدوات', 'Table with a toolbar'),
        fit: both(
          'لسجلات كثيرة تُبحث وتُصفّى وتُختار معًا: جهات الاتصال، المنتجات والمخزون، الموظفون',
          'For many records searched, filtered and picked together: contacts, products and stock, employees'
        ),
        layout: both(
          [
            'في الأعلى العنوان والعدد الكامل في البداية، وفي النهاية زر «استيراد» بإطار والزر الأساسي «إضافة» بلون الأساسي؛ تحتهما تبويبان حين للشاشة جدولان (الأشخاص، الشركات) وعلى كلٍّ عدده.',
            'ثم شريط أدوات: حقل بحث، وقائمة «العرض» للعروض المحفوظة، وشرائح التصفية المفعّلة (كل شريحة كلمتها وعلامة × لإزالتها) وبعدها «+ تصفية»، وفي نهاية الشريط زرّا «الأعمدة» و«تصدير».',
            'حين تُختار صفوف يظهر فوق الجدول شريط التحديد بخلفية خفيفة من لون الأساسي: «3 صفوف مختارة» ثم الإجراءات الجماعية التي للشاشة (مثل تغيير المسؤول أو المدير، إضافة وسم، تصدير، و«حذف» بلون الخطر) و«إلغاء التحديد» في النهاية؛ بعد تغيير جماعي يظهر «تراجع».',
            'الجدول في بطاقة: عمود مربعات تحديد في البداية، ثم الاسم بصورة مستديرة صغيرة (صورة المنتج أو الموظف، أو الحرف الأول) والبريد تحته، ثم بقية الأعمدة، والحالة آخرها شارة بنقطة وكلمة؛ الصف المختار بخلفية خفيفة.',
            'عناوين الأعمدة القابلة للترتيب أزرار، والمرتّب منها عليه سهم بلون الأساسي يبيّن الاتجاه، وغير المرتّب سهم مزدوج باهت.',
            'أسفل البطاقة: «1–50 من 1,284» في البداية وأزرار الصفحات في النهاية (السابقة، الأرقام والحالية بلون الأساسي، التالية).',
            'على الجوال: يصير كل صف بطاقة مكدّسة: مربع التحديد والاسم والحالة في سطرها الأول، ثم سطر لكل قيمة اسمه في البداية وقيمته في النهاية، ولا تمرير جانبي؛ فوق البطاقات «تحديد الصفحة» وقائمة «الترتيب». من 768px: الجدول الحقيقي بعناوينه.'
          ],
          [
            'At the top the title and the full count at the start, and at the end an outlined «Import» key and the primary «Add» key in the primary colour; under them two tabs when the screen has two tables (people, companies), each with its count.',
            'Then a toolbar: a search field, a «View» list for the saved views, the active filter chips (each chip its words and a × to remove it) followed by «+ Filter», and at the end of the bar the «Columns» and «Export» keys.',
            'When rows are picked, the selection bar shows above the table on a light tint of the primary colour: «3 rows selected», then the screen’s own bulk actions (such as change the owner or manager, add a tag, export, and «Delete» in the danger colour) and «Clear selection» at the end; after a bulk change an «Undo» shows.',
            'The table sits in a card: a column of tick boxes at the start, then the name with a small round picture (the product’s or the employee’s photo, or the first letter) and the email under it, then the other columns, the status last as a chip with a dot and a word; a picked row has a light tint.',
            'The sortable column heads are keys; the sorted one carries an arrow in the primary colour that shows the direction, the unsorted ones a faint double arrow.',
            'Under the card: «1–50 of 1,284» at the start and the page keys at the end (previous, the numbers with the current one in the primary colour, next).',
            'On a phone: each row becomes a stacked card: the tick box, the name and the status on its first line, then one line per value with its label at the start and the value at the end, and no sideways scrolling; above the cards a «Select page» box and a «Sort» list. From 768px: the real table with its heads.'
          ]
        ),
        tree: h(
          'main.pt-tgrid',
          h(
            'header.pt-tgrid-head',
            h(
              'div.pt-tgrid-heading',
              h('h1.pt-tgrid-title', both('جهات الاتصال', 'Contacts')),
              h('p.pt-tgrid-sub', both('1,284 شخصًا في 312 شركة', '1,284 people in 312 companies'))
            ),
            h(
              'div.pt-tgrid-acts',
              h('button.pt-tgrid-btn', { type: 'button' }, both('استيراد', 'Import')),
              h('button.pt-tgrid-add', { type: 'button' }, both('+ إضافة جهة', '+ Add contact'))
            )
          ),
          h(
            'div.pt-tgrid-tabs',
            { role: 'tablist', 'aria-label': both('الجداول', 'Tables') },
            h(
              'button.pt-tgrid-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'true' },
              both('الأشخاص', 'People'),
              h('span.pt-tgrid-tabn', '1,284')
            ),
            h(
              'button.pt-tgrid-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'false' },
              both('الشركات', 'Companies'),
              h('span.pt-tgrid-tabn', '312')
            )
          ),
          h(
            'div.pt-tgrid-tools',
            h(
              'label.pt-tgrid-field.pt-tgrid-search',
              h('span.pt-tgrid-sr', both('ابحث', 'Search')),
              h('input', {
                type: 'search',
                placeholder: both('ابحث بالاسم أو الشركة أو البريد أو الجوال', 'Search name, company, email or mobile')
              })
            ),
            h(
              'label.pt-tgrid-field.pt-tgrid-view',
              h('span.pt-tgrid-sr', both('العرض المحفوظ', 'Saved view')),
              h(
                'select',
                h('option', { selected: '' }, both('العرض: جهاتي', 'View: My contacts')),
                h('option', both('كل الجهات', 'All contacts')),
                h('option', both('لم نتواصل منذ 30 يومًا', 'No contact for 30 days'))
              )
            ),
            h(
              'div.pt-tgrid-chips',
              { role: 'group', 'aria-label': both('التصفية المفعّلة', 'Active filters') },
              h(
                'button.pt-tgrid-chipf',
                {
                  type: 'button',
                  'aria-label': both('إزالة التصفية: المسؤول فهد العتيبي', 'Remove filter: owner Fahad Al-Otaibi')
                },
                both('المسؤول: فهد', 'Owner: Fahad'),
                h('span.pt-tgrid-x', { 'aria-hidden': 'true' }, '×')
              ),
              h(
                'button.pt-tgrid-chipf',
                { type: 'button', 'aria-label': both('إزالة التصفية: المدينة الرياض', 'Remove filter: city Riyadh') },
                both('المدينة: الرياض', 'City: Riyadh'),
                h('span.pt-tgrid-x', { 'aria-hidden': 'true' }, '×')
              ),
              h('button.pt-tgrid-more', { type: 'button' }, both('+ تصفية', '+ Filter'))
            ),
            h(
              'div.pt-tgrid-ends',
              h('button.pt-tgrid-btn', { type: 'button' }, both('الأعمدة', 'Columns')),
              h('button.pt-tgrid-btn', { type: 'button' }, both('تصدير', 'Export'))
            )
          ),
          h(
            'div.pt-tgrid-sel',
            { role: 'region', 'aria-label': both('الصفوف المختارة', 'Selected rows') },
            h('p.pt-tgrid-seln', { 'aria-live': 'polite' }, both('3 صفوف مختارة', '3 rows selected')),
            h(
              'div.pt-tgrid-selacts',
              h('button.pt-tgrid-btn', { type: 'button' }, both('تغيير المسؤول', 'Change owner')),
              h('button.pt-tgrid-btn', { type: 'button' }, both('إضافة وسم', 'Add a tag')),
              h('button.pt-tgrid-btn', { type: 'button' }, both('تصدير', 'Export')),
              h('button.pt-tgrid-btn.pt-tgrid-danger', { type: 'button' }, both('حذف', 'Delete'))
            ),
            h('button.pt-tgrid-clear', { type: 'button' }, both('إلغاء التحديد', 'Clear selection'))
          ),
          h(
            'div.pt-tgrid-phone',
            h(
              'label.pt-tgrid-all',
              tick('pt-tgrid', both('تحديد كل صفوف الصفحة', 'Select every row on the page')),
              both('تحديد الصفحة', 'Select page')
            ),
            h(
              'label.pt-tgrid-field.pt-tgrid-order',
              h('span.pt-tgrid-sr', both('الترتيب', 'Sort')),
              h(
                'select',
                h('option', { selected: '' }, both('الترتيب: الاسم أ–ي', 'Sort: name A–Z')),
                h('option', both('آخر تواصل، الأحدث', 'Last contact, newest')),
                h('option', both('الشركة', 'Company'))
              )
            )
          ),
          h(
            'div.pt-tgrid-card',
            h(
              'table.pt-tgrid-table',
              h('caption.pt-tgrid-sr', both('الأشخاص، مرتّبون بالاسم', 'People, sorted by name')),
              h(
                'thead',
                h(
                  'tr',
                  h(
                    'td.pt-tgrid-tickc',
                    tick('pt-tgrid', both('تحديد كل صفوف الصفحة', 'Select every row on the page'))
                  ),
                  sortTh('pt-tgrid', both('الاسم', 'Name'), 'ascending'),
                  sortTh('pt-tgrid', COL.co),
                  h('th', { scope: 'col' }, COL.m),
                  h('th', { scope: 'col' }, COL.own),
                  sortTh('pt-tgrid', COL.last),
                  h('th', { scope: 'col' }, COL.st)
                )
              ),
              h(
                'tbody',
                PEOPLE.map(function (p, i) {
                  return h(
                    p.on ? 'tr.pt-tgrid-on' : 'tr',
                    h('td.pt-tgrid-tickc', tick('pt-tgrid', both('تحديد ' + p.n.ar, 'Select ' + p.n.en), p.on)),
                    h(
                      'th.pt-tgrid-who',
                      { scope: 'row' },
                      av('pt-tgrid', p.i, (i % 3) + 1),
                      h('span.pt-tgrid-id', h('a.pt-tgrid-name', { href: '#' }, p.n), h('span.pt-tgrid-mail', p.e))
                    ),
                    h('td.pt-tgrid-val', { 'data-label': COL.co }, p.co),
                    h('td.pt-tgrid-val', { 'data-label': COL.m }, h('span.pt-tgrid-num', { dir: 'ltr' }, p.m)),
                    h('td.pt-tgrid-val', { 'data-label': COL.own }, p.own),
                    h('td.pt-tgrid-val', { 'data-label': COL.last }, p.last),
                    h('td.pt-tgrid-state', chip('pt-tgrid', p.st, PEOPLE_ST[p.st]))
                  );
                })
              )
            ),
            h(
              'footer.pt-tgrid-foot',
              h('p.pt-tgrid-sub', both('1–50 من 1,284', '1–50 of 1,284')),
              pages('pt-tgrid', '26')
            )
          )
        ),
        css:
          '.pt-tgrid' +
          BASE +
          kitCss('pt-tgrid') +
          chipCss('pt-tgrid', { client: 'success', lead: 'info', idle: 'muted' }) +
          sortCss('pt-tgrid') +
          pagesCss('pt-tgrid') +
          '.pt-tgrid-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-tgrid-heading { display: grid; gap: var(--space-1); }\n' +
          '.pt-tgrid-acts { display: flex; gap: var(--space-2); }\n' +
          '.pt-tgrid-tabs { display: flex; gap: var(--space-4); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-tgrid-tab { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding: 0; border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; }\n' +
          '.pt-tgrid-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-tgrid-tabn { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--font-size-sm); font-family: var(--font-numerals); font-weight: 600; }\n' +
          '.pt-tgrid-tools { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-2); }\n' +
          '.pt-tgrid-search { grid-column: 1 / -1; }\n' +
          '.pt-tgrid-search input { border-radius: var(--radius-full); }\n' +
          '.pt-tgrid-view { grid-column: 1; grid-row: 2; }\n' +
          '.pt-tgrid-chips { grid-column: 1 / -1; grid-row: 3; display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-tgrid-chipf, .pt-tgrid-more { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 32px; padding-inline: var(--space-3); border-radius: var(--radius-full); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-tgrid-chipf { border: 1px solid color-mix(in srgb, var(--color-primary) 40%, var(--color-border)); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-tgrid-x { color: var(--color-muted-text); font-size: var(--font-size-base); line-height: 1; }\n' +
          '.pt-tgrid-more { border: 1px dashed var(--color-control-border); background: none; color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-tgrid-ends { grid-column: 2; grid-row: 2; display: flex; gap: var(--space-2); }\n' +
          '.pt-tgrid-sel { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); border: 1px solid color-mix(in srgb, var(--color-primary) 35%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-tgrid-seln { margin: 0; font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-tgrid-selacts { display: flex; flex-wrap: wrap; gap: var(--space-2); order: 3; flex-basis: 100%; }\n' +
          '.pt-tgrid-selacts .pt-tgrid-btn { min-block-size: 36px; }\n' +
          '.pt-tgrid-danger { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-border)); }\n' +
          '.pt-tgrid-clear { margin-inline-start: auto; min-block-size: 36px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; text-decoration: underline; }\n' +
          '.pt-tgrid-phone { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-tgrid-all { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 40px; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tgrid-order { flex: 0 1 200px; min-inline-size: 0; }\n' +
          '.pt-tgrid-card { display: grid; gap: var(--space-3); }\n' +
          '.pt-tgrid-table { display: block; border-collapse: collapse; }\n' +
          '.pt-tgrid-table caption { position: absolute; }\n' +
          '.pt-tgrid-table thead { display: none; }\n' +
          '.pt-tgrid-table tbody { display: grid; gap: var(--space-3); }\n' +
          '.pt-tgrid-table tbody tr { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-3); row-gap: var(--space-2); padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tgrid-table tbody tr.pt-tgrid-on { border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }\n' +
          '.pt-tgrid-table th, .pt-tgrid-table td { padding: 0; text-align: start; font-weight: 400; }\n' +
          '.pt-tgrid-tickc { grid-column: 1; grid-row: 1; display: flex; align-items: center; }\n' +
          '.pt-tgrid-who { grid-column: 2; grid-row: 1; display: flex; align-items: center; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-tgrid-id { display: grid; min-inline-size: 0; }\n' +
          '.pt-tgrid-name { color: inherit; font-weight: 700; text-decoration: none; }\n' +
          '.pt-tgrid-mail { overflow: hidden; text-overflow: ellipsis; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tgrid-state { grid-column: 3; grid-row: 1; justify-self: end; }\n' +
          '.pt-tgrid-table .pt-tgrid-val { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: var(--space-3); padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); text-align: end; }\n' +
          '.pt-tgrid-val::before { content: attr(data-label); flex: none; color: var(--color-muted-text); text-align: start; }\n' +
          '.pt-tgrid-val + .pt-tgrid-val { padding-block-start: 0; border-block-start: 0; }\n' +
          '.pt-tgrid-num { font-family: var(--font-numerals); }\n' +
          '.pt-tgrid-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-tgrid { padding: var(--space-6); gap: var(--space-4); }\n' +
          '  .pt-tgrid-tools { display: flex; flex-wrap: wrap; align-items: center; }\n' +
          '  .pt-tgrid-search { flex: 0 1 320px; }\n' +
          '  .pt-tgrid-view { flex: 0 0 200px; }\n' +
          '  .pt-tgrid-chips { order: 5; flex: 1 1 100%; }\n' +
          '  .pt-tgrid-ends { margin-inline-start: auto; }\n' +
          '  .pt-tgrid-selacts { order: 0; flex-basis: auto; }\n' +
          '  .pt-tgrid-phone { display: none; }\n' +
          '  .pt-tgrid-card { gap: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: clip; }\n' +
          '  .pt-tgrid-table { display: table; inline-size: 100%; }\n' +
          '  .pt-tgrid-table thead { display: table-header-group; }\n' +
          '  .pt-tgrid-table tbody { display: table-row-group; }\n' +
          '  .pt-tgrid-table tbody tr, .pt-tgrid-table thead tr { display: table-row; padding: 0; border: 0; border-radius: 0; }\n' +
          '  .pt-tgrid-table th, .pt-tgrid-table td { padding: var(--space-3); border-block-end: 1px solid var(--color-border); vertical-align: middle; }\n' +
          '  .pt-tgrid-table thead th, .pt-tgrid-table thead td { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); white-space: nowrap; }\n' +
          '  .pt-tgrid-tickc { display: table-cell; inline-size: 1%; padding-inline-start: var(--space-4); }\n' +
          '  .pt-tgrid-who { display: table-cell; }\n' +
          '  .pt-tgrid-who > * { vertical-align: middle; }\n' +
          '  .pt-tgrid-who .pt-tgrid-av { margin-inline-end: var(--space-3); }\n' +
          '  .pt-tgrid-id { display: inline-grid; }\n' +
          '  .pt-tgrid-table .pt-tgrid-val { display: table-cell; padding-block-start: var(--space-3); border-block-start: 0; font-size: var(--font-size-base); text-align: start; }\n' +
          '  .pt-tgrid-val::before { content: none; }\n' +
          '  .pt-tgrid-table tbody tr.pt-tgrid-on { background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }\n' +
          '  .pt-tgrid-foot { padding: var(--space-3) var(--space-4); }\n' +
          '}'
      },
      {
        id: 'grouped',
        name: both('صفوف في مجموعات', 'Rows in groups'),
        fit: both(
          'لمهام أو سجلات تُقرأ بحسب حالتها وتُغيَّر معًا: قائمة مهام المشروع',
          'For tasks or records read by their status and changed together: a project’s task list'
        ),
        layout: both(
          [
            'في الأعلى اسم المشروع وعدد المهام، وفي النهاية مبدّل «اللوحة | القائمة» والقائمة مختارة؛ ثم صف أدوات: بحث داخل المشروع، «التجميع: الحالة»، «تصدير»، والزر الأساسي «+ مهمة».',
            'شريط التحديد فوق الجدول حين تُختار صفوف: «مهمتان مختارتان»، ثم تغيير الحالة، الإسناد، تغيير الموعد، و«حذف» بلون الخطر، و«إلغاء التحديد».',
            'الجدول: مربع تحديد للصفحة في رأسه ومربع لكل صف، وأعمدة المهمة والمسندين (صور مستديرة صغيرة) وموعد الاستحقاق والأولوية (شارة بنقطة وكلمة) والوسم؛ العناوين القابلة للترتيب أزرار عليها سهم الاتجاه.',
            'الصفوف تحت صفوف عناوين المجموعات (للتنفيذ، قيد التنفيذ، تمت): كل عنوان زر يطوي مجموعته ويفتحها، عليه علامة ▾ أو ◂، ونقطة بلون الحالة واسمها وعددها، وفي نهايته «+ إضافة مهمة»؛ المجموعة المطوية يظهر عنوانها وحده.',
            'الموعد المتأخر بلون الخطر وكلمة «متأخرة» قبله؛ أسفل الجدول «عرض 6 من 64 مهمة» وزر «تحميل المزيد».',
            'على الجوال: تبقى المجموعات بعناوينها، ويصير كل صف صفًّا مضغوطًا من سطرين: مربع التحديد والمهمة والأولوية في الأول، ثم المسندون والموعد والوسم في الثاني؛ «تحديد الصفحة» فوق الجدول. من 768px: الجدول بأعمدته وعناوينه.'
          ],
          [
            'At the top the project name and the task count, and at the end a «Board | List» switch with the list chosen; then a row of tools: search in the project, «Group: status», «Export», and the primary «+ Task» key.',
            'The selection bar above the table when rows are picked: «2 tasks selected», then change status, assign, change due date, «Delete» in the danger colour, and «Clear selection».',
            'The table: a tick box for the page in its head and one per row, and the columns task, assignees (small round pictures), due date, priority (a chip with a dot and a word) and label; the sortable heads are keys with a direction arrow.',
            'The rows sit under group-heading rows (To do, In progress, Done): each heading is a key that folds and opens its group, with a ▾ or ▸ mark, a dot in the status colour, its name and its count, and «+ Add task» at its end; a folded group shows its heading alone.',
            'A late due date is in the danger colour with the word «Late» before it; under the table «Showing 6 of 64 tasks» and a «Load more» key.',
            'On a phone: the groups keep their headings, and each row becomes a compact two-line row: the tick box, the task and the priority on the first, then the assignees, the due date and the label on the second; «Select page» above the table. From 768px: the table with its columns and heads.'
          ]
        ),
        tree: h(
          'main.pt-tgroup',
          h(
            'header.pt-tgroup-head',
            h(
              'div.pt-tgroup-heading',
              h('h1.pt-tgroup-title', both('إطلاق تطبيق المتجر', 'Store app launch')),
              h('p.pt-tgroup-sub', both('64 مهمة · 9 أعضاء', '64 tasks · 9 members'))
            ),
            h(
              'div.pt-tgroup-views',
              { role: 'group', 'aria-label': both('طريقة العرض', 'View') },
              h('a.pt-tgroup-viewk', { href: '#' }, both('اللوحة', 'Board')),
              h('a.pt-tgroup-viewk', { href: '#', 'aria-current': 'page' }, both('القائمة', 'List'))
            )
          ),
          h(
            'div.pt-tgroup-tools',
            h(
              'label.pt-tgroup-field.pt-tgroup-search',
              h('span.pt-tgroup-sr', both('ابحث في المشروع', 'Search the project')),
              h('input', { type: 'search', placeholder: both('ابحث في المشروع', 'Search the project') })
            ),
            h('button.pt-tgroup-btn', { type: 'button' }, both('التجميع: الحالة', 'Group: status')),
            h('button.pt-tgroup-btn', { type: 'button' }, both('تصدير', 'Export')),
            h('button.pt-tgroup-add', { type: 'button' }, both('+ مهمة', '+ Task'))
          ),
          h(
            'div.pt-tgroup-sel',
            { role: 'region', 'aria-label': both('المهام المختارة', 'Selected tasks') },
            h('p.pt-tgroup-seln', { 'aria-live': 'polite' }, both('مهمتان مختارتان', '2 tasks selected')),
            h(
              'div.pt-tgroup-selacts',
              h('button.pt-tgroup-btn', { type: 'button' }, both('تغيير الحالة', 'Change status')),
              h('button.pt-tgroup-btn', { type: 'button' }, both('إسناد', 'Assign')),
              h('button.pt-tgroup-btn', { type: 'button' }, both('تغيير الموعد', 'Change due date')),
              h('button.pt-tgroup-btn.pt-tgroup-danger', { type: 'button' }, both('حذف', 'Delete'))
            ),
            h('button.pt-tgroup-clear', { type: 'button' }, both('إلغاء التحديد', 'Clear selection'))
          ),
          h(
            'label.pt-tgroup-all',
            tick('pt-tgroup', both('تحديد كل مهام الصفحة', 'Select every task on the page')),
            both('تحديد الصفحة', 'Select page')
          ),
          h(
            'table.pt-tgroup-table',
            h('caption.pt-tgroup-sr', both('مهام المشروع مجمّعة بالحالة', 'The project’s tasks grouped by status')),
            h(
              'thead',
              h(
                'tr',
                h(
                  'td.pt-tgroup-tickc',
                  tick('pt-tgroup', both('تحديد كل مهام الصفحة', 'Select every task on the page'))
                ),
                sortTh('pt-tgroup', both('المهمة', 'Task')),
                h('th', { scope: 'col' }, both('المسندون', 'Assignees')),
                sortTh('pt-tgroup', both('الاستحقاق', 'Due'), 'ascending'),
                sortTh('pt-tgroup', both('الأولوية', 'Priority')),
                h('th', { scope: 'col' }, both('الوسم', 'Label'))
              )
            ),
            GROUPS.map(function (g) {
              return h(
                'tbody.pt-tgroup-group',
                h(
                  'tr.pt-tgroup-gh',
                  h(
                    'th',
                    { colspan: '6', scope: 'colgroup' },
                    h(
                      'div.pt-tgroup-ghin',
                      h(
                        'button.pt-tgroup-toggle',
                        { type: 'button', 'aria-expanded': g.open ? 'true' : 'false' },
                        h('span.pt-tgroup-chev', { 'aria-hidden': 'true' }, g.open ? '▾' : both('◂', '▸')),
                        h('span.pt-tgroup-dot.pt-tgroup-is-' + GROUP_DOT[g.k], { 'aria-hidden': 'true' }),
                        h('span.pt-tgroup-gname', g.name),
                        h('span.pt-tgroup-gn', String(g.n))
                      ),
                      h('button.pt-tgroup-addrow', { type: 'button' }, both('+ إضافة مهمة', '+ Add task'))
                    )
                  )
                ),
                g.rows.map(function (r, i) {
                  var late = r[5];
                  return h(
                    r[6] ? 'tr.pt-tgroup-row.pt-tgroup-on' : 'tr.pt-tgroup-row',
                    h('td.pt-tgroup-tickc', tick('pt-tgroup', both('تحديد ' + r[0].ar, 'Select ' + r[0].en), r[6])),
                    h('th.pt-tgroup-task', { scope: 'row' }, h('a', { href: '#' }, r[0])),
                    h(
                      'td.pt-tgroup-who',
                      h(
                        'span.pt-tgroup-avs',
                        {
                          role: 'img',
                          'aria-label': both(
                            r[1]
                              .map(function (p) {
                                return p[1].ar;
                              })
                              .join('، '),
                            r[1]
                              .map(function (p) {
                                return p[1].en;
                              })
                              .join(', ')
                          )
                        },
                        r[1].map(function (p, j) {
                          return av('pt-tgroup', p[0], j + 1);
                        })
                      )
                    ),
                    h(
                      late ? 'td.pt-tgroup-due.pt-tgroup-late' : 'td.pt-tgroup-due',
                      late ? h('span.pt-tgroup-lateword', both('متأخرة · ', 'Late · ')) : null,
                      r[2]
                    ),
                    h('td.pt-tgroup-prio', chip('pt-tgroup', PRIORITY[r[3]][1], PRIORITY[r[3]][0])),
                    h('td.pt-tgroup-label', h('span.pt-tgroup-tag', r[4]))
                  );
                })
              );
            })
          ),
          h(
            'footer.pt-tgroup-foot',
            h('p.pt-tgroup-sub', both('عرض 6 من 64 مهمة', 'Showing 6 of 64 tasks')),
            h('button.pt-tgroup-btn', { type: 'button' }, both('تحميل المزيد', 'Load more'))
          )
        ),
        css:
          '.pt-tgroup' +
          BASE +
          kitCss('pt-tgroup') +
          chipCss('pt-tgroup', {
            danger: 'danger',
            warning: 'warning',
            info: 'info',
            muted: 'muted',
            success: 'success'
          }) +
          sortCss('pt-tgroup') +
          '.pt-tgroup-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-tgroup-heading { display: grid; gap: var(--space-1); }\n' +
          '.pt-tgroup-views { display: inline-flex; padding: 3px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); }\n' +
          '.pt-tgroup-viewk { display: inline-flex; align-items: center; min-block-size: 34px; padding-inline: var(--space-4); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--font-size-sm); font-weight: 600; text-decoration: none; }\n' +
          '.pt-tgroup-viewk[aria-current="page"] { background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--shadow-sm); }\n' +
          '.pt-tgroup-tools { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-tgroup-search { flex: 1 1 100%; }\n' +
          '.pt-tgroup-search input { border-radius: var(--radius-full); }\n' +
          '.pt-tgroup-add { margin-inline-start: auto; }\n' +
          '.pt-tgroup-sel { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); border: 1px solid color-mix(in srgb, var(--color-primary) 35%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-tgroup-seln { margin: 0; font-weight: 700; }\n' +
          '.pt-tgroup-selacts { display: flex; flex-wrap: wrap; gap: var(--space-2); order: 3; flex-basis: 100%; }\n' +
          '.pt-tgroup-selacts .pt-tgroup-btn { min-block-size: 36px; }\n' +
          '.pt-tgroup-danger { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-border)); }\n' +
          '.pt-tgroup-clear { margin-inline-start: auto; min-block-size: 36px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; text-decoration: underline; }\n' +
          '.pt-tgroup-all { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 36px; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tgroup-table { display: block; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: clip; }\n' +
          '.pt-tgroup-table caption { position: absolute; }\n' +
          '.pt-tgroup-table thead { display: none; }\n' +
          '.pt-tgroup-table tbody, .pt-tgroup-table th { display: block; }\n' +
          '.pt-tgroup-table th, .pt-tgroup-table td { padding: 0; text-align: start; font-weight: 400; }\n' +
          '.pt-tgroup-group + .pt-tgroup-group { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-tgroup-gh { display: block; background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n' +
          '.pt-tgroup-ghin { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-3); }\n' +
          '.pt-tgroup-toggle { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 700; }\n' +
          '.pt-tgroup-chev { inline-size: 1em; color: var(--color-muted-text); }\n' +
          '.pt-tgroup-dot { inline-size: 10px; block-size: 10px; border-radius: var(--radius-full); }\n' +
          '.pt-tgroup-dot.pt-tgroup-is-muted { background: var(--color-muted-text); }\n' +
          '.pt-tgroup-dot.pt-tgroup-is-info { background: var(--color-info); }\n' +
          '.pt-tgroup-dot.pt-tgroup-is-success { background: var(--color-success); }\n' +
          '.pt-tgroup-gn { padding-inline: var(--space-2); border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border); font-size: var(--font-size-sm); font-family: var(--font-numerals); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-tgroup-addrow { min-block-size: 36px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tgroup-row { display: grid; grid-template-columns: auto auto auto minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-3); row-gap: var(--space-2); padding: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-tgroup-row.pt-tgroup-on { background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-tgroup-row .pt-tgroup-tickc { grid-column: 1; grid-row: 1; display: flex; }\n' +
          '.pt-tgroup-task { grid-column: 2 / 5; grid-row: 1; min-inline-size: 0; }\n' +
          '.pt-tgroup-task a { color: inherit; font-weight: 600; text-decoration: none; }\n' +
          '.pt-tgroup-prio { grid-column: 5; grid-row: 1; justify-self: end; }\n' +
          '.pt-tgroup-who { grid-column: 2; grid-row: 2; display: flex; }\n' +
          '.pt-tgroup-due { grid-column: 3; grid-row: 2; }\n' +
          '.pt-tgroup-label { grid-column: 4 / 6; grid-row: 2; }\n' +
          '.pt-tgroup-avs { display: inline-flex; }\n' +
          '.pt-tgroup-avs .pt-tgroup-av { inline-size: 26px; block-size: 26px; font-size: var(--font-size-sm); border: 2px solid var(--color-surface); }\n' +
          '.pt-tgroup-avs .pt-tgroup-av + .pt-tgroup-av { margin-inline-start: -8px; }\n' +
          '.pt-tgroup-due { font-size: var(--font-size-sm); font-family: var(--font-numerals); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-tgroup-late { color: var(--color-danger); font-weight: 700; }\n' +
          '.pt-tgroup-lateword { font-family: var(--font-body); }\n' +
          '.pt-tgroup-tag { display: inline-flex; padding: 2px var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-surface)); font-size: var(--font-size-sm); white-space: nowrap; }\n' +
          '.pt-tgroup-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-tgroup { padding: var(--space-6); }\n' +
          '  .pt-tgroup-search { flex: 0 1 320px; }\n' +
          '  .pt-tgroup-selacts { order: 0; flex-basis: auto; }\n' +
          '  .pt-tgroup-all { display: none; }\n' +
          '  .pt-tgroup-table { display: table; inline-size: 100%; border-collapse: separate; border-spacing: 0; }\n' +
          '  .pt-tgroup-table thead { display: table-header-group; }\n' +
          '  .pt-tgroup-table tbody { display: table-row-group; }\n' +
          '  .pt-tgroup-table th { display: table-cell; }\n' +
          '  .pt-tgroup-gh, .pt-tgroup-row { display: table-row; padding: 0; }\n' +
          '  .pt-tgroup-table thead th, .pt-tgroup-table thead td { padding: var(--space-3); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); border-block-end: 1px solid var(--color-border); white-space: nowrap; }\n' +
          '  .pt-tgroup-table .pt-tgroup-row > * { padding: var(--space-3); border-block-start: 1px solid var(--color-border); vertical-align: middle; }\n' +
          '  .pt-tgroup-gh > th { background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); border-block-start: 1px solid var(--color-border); }\n' +
          '  .pt-tgroup-group:first-of-type .pt-tgroup-gh > th { border-block-start: 0; }\n' +
          '  .pt-tgroup-group + .pt-tgroup-group { border-block-start: 0; }\n' +
          '  .pt-tgroup-row .pt-tgroup-tickc, .pt-tgroup-table thead .pt-tgroup-tickc { display: table-cell; inline-size: 1%; padding-inline-start: var(--space-4); }\n' +
          '  .pt-tgroup-who { display: table-cell; }\n' +
          '  .pt-tgroup-due { font-size: var(--font-size-base); }\n' +
          '}'
      },
      {
        id: 'scroll',
        name: both('جدول عريض يتمرر', 'Wide scrolling table'),
        fit: both(
          'لأعمدة كثيرة تُقرأ معًا على كل شاشة: الفواتير والإيصالات، الحركات',
          'For many columns read together on every screen: receipts and invoices, movements'
        ),
        layout: both(
          [
            'في الأعلى العنوان والمجموع (عدد الإيصالات ومبلغها) في البداية، وفي النهاية «تصدير CSV» و«Excel»؛ ثم حقل بحث برقم الإيصال وبجانبه زر «امسح الرمز».',
            'ثم التصفية فوق الجدول: التاريخ، الفرع، الكاشير، طريقة الدفع، الحالة؛ قوائم في شبكة من عمودين على الجوال وفي صف واحد من 768px.',
            'فوق الجدول سطر تنبيه بسهم: «مرّر الجدول جانبًا لبقية الأعمدة».',
            'الجدول يبقى جدولًا على كل المقاسات داخل صندوق تمرير خاص به (يتمرر جانبيًا ورأسيًا ويأخذ التركيز من لوحة المفاتيح)، والصفحة نفسها لا تتمرر جانبيًا أبدًا.',
            'صف العناوين ثابت في أعلى الصندوق، والعمود الأول (رقم الإيصال، وهو الرابط) ثابت في البداية بخلفية البطاقة وخط فاصل؛ المبالغ محاذاة إلى النهاية بأرقام الهوية، والحالة شارة بنقطة وكلمة (مدفوع، مسترد، مسترد جزئيًا).',
            'تحت الجدول: «1–50 من 128» وأزرار الصفحات؛ من 768px يتسع الصندوق مع الصفحة وتبقى الأعمدة بعرضها.'
          ],
          [
            'At the top the title and the total (the number of receipts and their amount) at the start, and at the end «Export CSV» and «Excel»; then a search-by-receipt-number field with a «Scan the code» key beside it.',
            'Then the filters above the table: date, branch, cashier, payment way, status; lists in a two-column grid on a phone and in one row from 768px.',
            'Above the table a hint line with an arrow: «Scroll the table sideways for the other columns».',
            'The table stays a table on every size inside its own scroll box (it scrolls sideways and down and takes keyboard focus), and the page itself never scrolls sideways.',
            'The head row stays fixed at the top of the box, and the first column (the receipt number, which is the link) stays fixed at the start on the card’s background with a dividing line; amounts are aligned to the end in the identity’s numerals, and the status is a chip with a dot and a word (paid, refunded, partly refunded).',
            'Under the table: «1–50 of 128» and the page keys; from 768px the box widens with the page and the columns keep their widths.'
          ]
        ),
        tree: h(
          'main.pt-tscroll',
          h(
            'header.pt-tscroll-head',
            h(
              'div.pt-tscroll-heading',
              h('h1.pt-tscroll-title', both('المبيعات والإيصالات', 'Sales and receipts')),
              h('p.pt-tscroll-sub', both('اليوم · 128 إيصالًا · 18,420.50 ر.س', 'Today · 128 receipts · SAR 18,420.50'))
            ),
            h(
              'div.pt-tscroll-acts',
              h('button.pt-tscroll-btn', { type: 'button' }, both('تصدير CSV', 'Export CSV')),
              h('button.pt-tscroll-btn', { type: 'button' }, 'Excel')
            )
          ),
          h(
            'div.pt-tscroll-find',
            h(
              'label.pt-tscroll-field.pt-tscroll-search',
              h('span.pt-tscroll-sr', both('ابحث برقم الإيصال', 'Search by receipt number')),
              h('input', {
                type: 'search',
                placeholder: both('رقم الإيصال، مثل R-20481', 'Receipt number, e.g. R-20481')
              })
            ),
            h('button.pt-tscroll-btn', { type: 'button' }, both('امسح الرمز', 'Scan the code'))
          ),
          h(
            'div.pt-tscroll-filters',
            { role: 'group', 'aria-label': both('التصفية', 'Filters') },
            [
              [both('التاريخ', 'Date'), both('اليوم، 8 ديسمبر', 'Today, 8 Dec')],
              [both('الفرع', 'Branch'), both('كل الفروع', 'All branches')],
              [both('الكاشير', 'Cashier'), both('الكل', 'All')],
              [both('طريقة الدفع', 'Payment way'), both('الكل', 'All')],
              [both('الحالة', 'Status'), both('الكل', 'All')]
            ].map(function (f) {
              return h('label.pt-tscroll-field', h('span.pt-tscroll-flabel', f[0]), h('select', h('option', f[1])));
            })
          ),
          h(
            'p.pt-tscroll-hint',
            h('span', { 'aria-hidden': 'true' }, both('←', '→')),
            both('مرّر الجدول جانبًا لبقية الأعمدة', 'Scroll the table sideways for the other columns')
          ),
          h(
            'div.pt-tscroll-box',
            { role: 'region', tabindex: '0', 'aria-labelledby': 'pt-tscroll-cap' },
            h(
              'table.pt-tscroll-table',
              h(
                'caption.pt-tscroll-sr',
                { id: 'pt-tscroll-cap' },
                both('إيصالات اليوم، الأحدث أولًا', 'Today’s receipts, newest first')
              ),
              h(
                'thead',
                h(
                  'tr',
                  h('th.pt-tscroll-first', { scope: 'col' }, both('الإيصال', 'Receipt')),
                  h(
                    'th',
                    { scope: 'col', 'aria-sort': 'descending' },
                    both('الوقت', 'Time'),
                    h('span.pt-tscroll-mark', { 'aria-hidden': 'true' }, ' ↓')
                  ),
                  h('th', { scope: 'col' }, both('الفرع', 'Branch')),
                  h('th', { scope: 'col' }, both('الصندوق', 'Register')),
                  h('th', { scope: 'col' }, both('الكاشير', 'Cashier')),
                  h('th', { scope: 'col' }, both('الدفع', 'Payment')),
                  h('th.pt-tscroll-num', { scope: 'col' }, both('المبلغ', 'Amount')),
                  h('th', { scope: 'col' }, both('الحالة', 'Status'))
                )
              ),
              h(
                'tbody',
                RECEIPTS.map(function (r) {
                  return h(
                    'tr',
                    h('th.pt-tscroll-first', { scope: 'row' }, h('a', { href: '#', dir: 'ltr' }, r[0])),
                    h('td.pt-tscroll-time', r[1]),
                    h('td', r[2]),
                    h('td.pt-tscroll-time', both('صندوق ' + r[3], 'Register ' + r[3])),
                    h('td', r[4]),
                    h('td', r[5]),
                    h('td.pt-tscroll-num', h('span', both(r[6] + ' ر.س', 'SAR ' + r[6]))),
                    h('td', chip('pt-tscroll', RECEIPT_ST[r[7]][1], RECEIPT_ST[r[7]][0]))
                  );
                })
              )
            )
          ),
          h(
            'footer.pt-tscroll-foot',
            h('p.pt-tscroll-sub', both('1–50 من 128', '1–50 of 128')),
            pages('pt-tscroll', '3')
          )
        ),
        css:
          '.pt-tscroll' +
          BASE.replace('display: grid;', 'display: grid; grid-template-columns: minmax(0, 1fr);') +
          kitCss('pt-tscroll') +
          chipCss('pt-tscroll', { success: 'success', warning: 'warning', danger: 'danger' }) +
          pagesCss('pt-tscroll') +
          '.pt-tscroll-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-tscroll-heading { display: grid; gap: var(--space-1); }\n' +
          '.pt-tscroll-acts { display: flex; gap: var(--space-2); }\n' +
          '.pt-tscroll-find { display: flex; gap: var(--space-2); }\n' +
          '.pt-tscroll-search { flex: 1; min-inline-size: 0; }\n' +
          '.pt-tscroll-search input { font-family: var(--font-numerals); }\n' +
          '.pt-tscroll-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2) var(--space-3); }\n' +
          '.pt-tscroll-filters .pt-tscroll-field { display: grid; gap: var(--space-1); }\n' +
          '.pt-tscroll-filters .pt-tscroll-field:first-child { grid-column: 1 / -1; }\n' +
          '.pt-tscroll-flabel { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-tscroll-hint { display: flex; align-items: center; gap: var(--space-2); margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tscroll-hint span { color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-tscroll-box { min-block-size: 300px; max-block-size: 420px; overflow: auto; overscroll-behavior-inline: contain; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tscroll-box:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }\n' +
          '.pt-tscroll-table { inline-size: 100%; min-inline-size: 860px; border-collapse: separate; border-spacing: 0; }\n' +
          '.pt-tscroll-table th, .pt-tscroll-table td { padding: var(--space-3); border-block-end: 1px solid var(--color-border); text-align: start; white-space: nowrap; vertical-align: middle; background: var(--color-surface); }\n' +
          '.pt-tscroll-table thead th { position: sticky; inset-block-start: 0; z-index: 1; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n' +
          '.pt-tscroll-table .pt-tscroll-first { position: sticky; inset-inline-start: 0; z-index: 1; border-inline-end: 1px solid var(--color-border); }\n' +
          '.pt-tscroll-table thead .pt-tscroll-first { z-index: 2; }\n' +
          '.pt-tscroll-first a { color: var(--color-accent-text); font-weight: 700; font-family: var(--font-numerals); text-decoration: none; }\n' +
          '.pt-tscroll-mark { color: var(--color-accent-text); }\n' +
          '.pt-tscroll-time { font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-tscroll-table .pt-tscroll-num { text-align: end; }\n' +
          '.pt-tscroll-num span { font-family: var(--font-numerals); font-weight: 700; }\n' +
          '.pt-tscroll-table tbody tr:last-child > * { border-block-end: 0; }\n' +
          '.pt-tscroll-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-tscroll { padding: var(--space-6); }\n' +
          '  .pt-tscroll-find { max-inline-size: 480px; }\n' +
          '  .pt-tscroll-filters { grid-template-columns: repeat(5, minmax(0, 1fr)); }\n' +
          '  .pt-tscroll-filters .pt-tscroll-field:first-child { grid-column: auto; }\n' +
          '  .pt-tscroll-box { max-block-size: 520px; }\n' +
          '  .pt-tscroll-table { min-inline-size: 980px; }\n' +
          '}'
      }
    ]
  };
});

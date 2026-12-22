/*
 * Pattern «Long form in steps» (catalog plan, phase 3, batch 5, 2026-12-08): a long form split so it can be filled
 * a part at a time: signing up and starting a trial, a government application, listing a property, becoming a seller
 * with verification. Three forms: a step bar on top, a sections list at the side, and the last step (the review, the
 * declaration and what comes after sending). Every field has its label with «Required» or «Optional» in words, a hint
 * where one helps, and one field is drawn wrong with its message at the field. Each form is its markup (a tree that
 * js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
 * screens first; the second layout starts at 768px. Browser: registers on window.Hawiya.patterns; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/patterns.js'));
  else root.Hawiya.patterns.register(factory(root.Hawiya.patterns));
})(typeof self !== 'undefined' ? self : this, function (pt) {
  'use strict';

  var both = pt.both;
  var h = pt.tag;

  // CSS lines with «&» standing for the form's class prefix.
  function rules(c, lines) {
    return (
      lines
        .map(function (l) {
          return l.split('&').join('.' + c);
        })
        .join('\n') + '\n'
    );
  }
  function media(c, lines) {
    return (
      '@media (min-width: 768px) {\n' +
      lines
        .map(function (l) {
          return '  ' + l.split('&').join('.' + c);
        })
        .join('\n') +
      '\n}'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }';
  var REQ = both('مطلوب', 'Required');

  /* A field: its label with «Required» or «Optional» in words, a hint under the label, the control, and when the
     value is wrong a message at the field (the control marked aria-invalid, the message tied to it). */
  function field(c, o) {
    var id = c + '-' + o.id;
    var a = { id: id, name: o.id };
    Object.keys(o.attrs || {}).forEach(function (k) {
      a[k] = o.attrs[k];
    });
    var said = [];
    if (o.hint) said.push(id + '-hint');
    if (o.error) said.push(id + '-error');
    if (o.req) a.required = '';
    if (said.length) a['aria-describedby'] = said.join(' ');
    if (o.error) a['aria-invalid'] = 'true';
    var control = o.options
      ? h(
          'select',
          a,
          o.options.map(function (x, i) {
            var at = { value: i === 0 && o.empty ? '' : String(i) };
            if (i === o.picked) at.selected = '';
            return h('option', at, x);
          })
        )
      : h('input', o.value ? Object.assign(a, { value: o.value }) : a);
    return h(
      'div.' + c + '-field' + (o.error ? '.' + c + '-bad' : ''),
      h(
        'label.' + c + '-label',
        { for: id },
        h('span', o.label),
        o.req ? h('span.' + c + '-req', REQ) : h('span.' + c + '-opt', both('اختياري', 'Optional'))
      ),
      o.hint ? h('p.' + c + '-hint', { id: id + '-hint' }, o.hint) : null,
      o.unit ? h('div.' + c + '-unit', control, h('span', { 'aria-hidden': 'true' }, o.unit)) : control,
      o.error ? h('p.' + c + '-error', { id: id + '-error' }, o.error) : null,
      o.after || null
    );
  }
  function fieldCss(c) {
    return rules(c, [
      '&-field { display: grid; gap: var(--space-1); min-inline-size: 0; }',
      '&-label { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); font-weight: 600; }',
      '&-req, &-opt { font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }',
      '&-req { color: var(--color-accent-text); }',
      '&-hint { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
      '&-field input, &-field select { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: 44px; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; }',
      '&-field [dir="ltr"] { text-align: start; font-family: var(--font-numerals); }',
      '&-field input:focus-visible, &-field select:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
      '&-field [aria-invalid="true"] { border: 2px solid var(--color-danger); }',
      '&-bad { padding-inline-start: var(--space-3); border-inline-start: 3px solid var(--color-danger); }',
      '&-error { margin: 0; display: flex; align-items: flex-start; gap: var(--space-2); font-size: var(--font-size-sm); font-weight: 600; color: color-mix(in srgb, var(--color-danger) 70%, var(--color-on-surface)); }',
      '&-error::before { content: "!"; flex: none; margin-block-start: 0.2em; display: grid; place-items: center; inline-size: 18px; block-size: 18px; border: 2px solid currentColor; border-radius: var(--radius-full); font-size: 0.75em; line-height: 1; }',
      '&-unit { display: flex; align-items: center; gap: var(--space-2); }',
      '&-unit > span { flex: none; color: var(--color-muted-text); }'
    ]);
  }
  function srCss(c) {
    return rules(c, [
      '&-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }'
    ]);
  }
  // The keys at the foot of a step: back, save as draft, and the primary key.
  function foot(c, next, saved) {
    return h(
      'div.' + c + '-foot',
      h(
        'button.' + c + '-back',
        { type: 'button' },
        h('span', { 'aria-hidden': 'true' }, both('→ ', '← ')),
        both('رجوع', 'Back')
      ),
      h('p.' + c + '-saved', saved),
      h('button.' + c + '-draft', { type: 'button' }, both('حفظ كمسودة', 'Save as draft')),
      h('button.' + c + '-next', { type: 'submit' }, next)
    );
  }
  function footCss(c) {
    return rules(c, [
      '&-foot { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }',
      '&-next { grid-column: 1 / -1; grid-row: 1; min-block-size: 48px; padding-inline: var(--space-5); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; cursor: pointer; }',
      '&-back { grid-column: 1; grid-row: 2; }',
      '&-draft { grid-column: 2; grid-row: 2; }',
      '&-back, &-draft { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 600; cursor: pointer; }',
      '&-draft { border-color: transparent; background: none; color: var(--color-accent-text); text-decoration: underline; }',
      '&-saved { grid-column: 1 / -1; grid-row: 3; margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
      '&-foot button:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }'
    ]);
  }
  var FOOT_WIDE = [
    '&-foot { grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: var(--space-3); }',
    '&-back { grid-column: 1; grid-row: 1; }',
    '&-saved { grid-column: 2; grid-row: 1; text-align: end; }',
    '&-draft { grid-column: 3; grid-row: 1; }',
    '&-next { grid-column: 4; grid-row: 1; }'
  ];

  /* ---------- 1. A step bar on top: a government application, step 2 of 4 ---------- */
  var S = 'pt-wzsteps';
  var STEPS = [
    both('بيانات المستفيد', 'Applicant'),
    both('تفاصيل الطلب', 'Request details'),
    both('المستندات', 'Documents'),
    both('المراجعة والإقرار', 'Review and declaration')
  ];
  var NOW = 1;
  function step(s, i) {
    if (i < NOW)
      return h(
        'li.' + S + '-done',
        h(
          'a',
          { href: '#' },
          h('span.' + S + '-mark', { 'aria-hidden': 'true' }, '✓'),
          h('span.' + S + '-name', s),
          h('span.' + S + '-sr', both('، مكتملة، ارجع إليها', ', done, go back to it'))
        )
      );
    if (i === NOW)
      return h(
        'li.' + S + '-now',
        { 'aria-current': 'step' },
        h('span.' + S + '-mark', { 'aria-hidden': 'true' }, String(i + 1)),
        h('span.' + S + '-name', s),
        h('span.' + S + '-sr', both('، الخطوة الحالية', ', current step'))
      );
    return h(
      'li.' + S + '-todo',
      h('span.' + S + '-mark', { 'aria-hidden': 'true' }, String(i + 1)),
      h('span.' + S + '-name', s),
      h('span.' + S + '-sr', both('، لم تبدأ', ', not started'))
    );
  }

  /* ---------- 2. Sections at the side: listing a property ---------- */
  var D = 'pt-wzside';
  var SECTIONS = [
    [both('المعلن والهوية', 'Lister and identity'), 'need', both('يحتاج إجراء', 'Needs action')],
    [both('الغرض والنوع', 'Purpose and type'), 'done', both('مكتمل', 'Done')],
    [both('الموقع', 'Location'), 'done', both('مكتمل', 'Done')],
    [both('التفاصيل والمزايا', 'Details and features'), 'done', both('مكتمل', 'Done')],
    [both('الصور', 'Photos'), 'now', both('قيد التعبئة', 'In progress')],
    [both('السعر والترخيص', 'Price and licence'), 'todo', both('لم يبدأ', 'Not started')],
    [both('المعاينة والنشر', 'Preview and publish'), 'todo', both('لم يبدأ', 'Not started')]
  ];
  var MARKS = { need: '!', done: '✓', now: '5', todo: '' };
  var PHOTOS = [
    [both('الواجهة', 'Front'), 'primary'],
    [both('الصالة', 'Living room'), 'secondary'],
    [both('المطبخ', 'Kitchen'), 'neutral']
  ];

  /* ---------- 3. The last step: review and declaration ---------- */
  var V = 'pt-wzreview';
  function part(title, from, rows) {
    var id = V + '-' + title.en.toLowerCase().replace(/[^a-z]+/g, '-');
    return h(
      'section.' + V + '-part',
      { 'aria-labelledby': id },
      h(
        'div.' + V + '-parthead',
        h('h2', { id: id }, title),
        from ? h('span.' + V + '-from', from) : null,
        h(
          'a.' + V + '-edit',
          { href: '#' },
          both('تعديل', 'Edit'),
          h('span.' + V + '-sr', { ar: ' ' + title.ar, en: ' ' + title.en })
        )
      ),
      rows
    );
  }
  function dl(rows) {
    return h(
      'dl.' + V + '-dl',
      rows.map(function (r) {
        return h('div', h('dt', r[0]), h('dd', r[2] ? h('span', { dir: 'ltr' }, r[1]) : r[1]));
      })
    );
  }
  var DOCS = [
    [both('عقد-الإيجار.pdf', 'lease-contract.pdf'), both('1.8 ميجابايت', '1.8 MB')],
    [both('صورة-الواجهة.jpg', 'shopfront.jpg'), both('2.1 ميجابايت', '2.1 MB')],
    [both('مخطط-المحل.pdf', 'shop-plan.pdf'), both('640 كيلوبايت', '640 KB')]
  ];

  return {
    id: 'wizard',
    forms: [
      {
        id: 'steps',
        name: both('شريط خطوات في الأعلى', 'A step bar on top'),
        fit: both(
          'للتسجيل وبدء التجربة، ولطلب خدمة حكومية من خطوات قليلة',
          'For signing up and starting a trial, and a government application of a few steps'
        ),
        layout: both(
          [
            'في الأعلى اسم الخدمة والعنوان، ثم شريط الخطوات: على الجوال سطر «الخطوة 2 من 4: تفاصيل الطلب» وتحته شريط تقدّم رفيع بلون الأساسي.',
            'من 768px يصير الشريط خطوات مرقّمة في صف تصل بينها خطوط: المكتملة دائرة بلون الأساسي وعلامة ✓ ويُضغط عليها للرجوع، الحالية بإطار الأساسي واسمها بخط عريض (aria-current="step")، والقادمة باهتة لا تُضغط؛ وكل خطوة تقول حالتها بالكلمات لقارئ الشاشة.',
            'تحت الشريط بطاقة الخطوة الحالية؛ في أعلاها عند الأخطاء ملخص بإطار بلون الخطر: «يوجد خطآن يحتاجان تصحيحًا» وسطر لكل خطأ رابطٌ ينقل إلى حقله.',
            'ثم عنوان الخطوة وسطر عنها، ثم حقولها في عمود واحد: كل حقل بعنوانه و«مطلوب» أو «اختياري» وسطر مساعدة؛ الحقل الخاطئ بإطار أعرض بلون الخطر وخط عند بدايته ورسالته تحته بعلامة «!»؛ والتاريخ يُكتب ميلاديًا ويظهر تحته ما يوافقه بالهجري.',
            'في أسفل البطاقة: على الجوال «التالي: المستندات» بعرض البطاقة، ثم «رجوع» و«حفظ كمسودة» جنبًا إلى جنب، ثم وقت آخر حفظ؛ من 768px صف واحد: «رجوع» في البداية، ووقت الحفظ ثم «حفظ كمسودة» ثم «التالي» في النهاية.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 720px.'
          ],
          [
            'At the top the service name and the title, then the step bar: on a phone a line «Step 2 of 4: Request details» with a thin progress bar in the primary colour under it.',
            'From 768px the bar becomes numbered steps in a row joined by lines: done steps are a primary circle with a ✓ and can be tapped to go back, the current one has a primary border and its name in bold (aria-current="step"), upcoming ones are faint and not tappable; each step says its state in words to a screen reader.',
            "Under the bar the current step's card; when there are errors its top holds a summary with a danger border: «There are 2 problems to fix» and a line for each error, a link that moves to its field.",
            "Then the step's title and a line about it, then its fields in one column: each with its label, «Required» or «Optional» and a hint line; a wrong field has a thicker border in the danger colour, a bar at its start and its message under it marked «!»; a date is written in the Gregorian calendar and its Hijri match shows under it.",
            'At the foot of the card: on a phone «Next: Documents» across the card, then «Back» and «Save as draft» side by side, then the time of the last save; from 768px one row: «Back» at the start, and the save time, «Save as draft» and «Next» at the end.',
            'From 768px: one centred column at most 720px wide.'
          ]
        ),
        tree: h(
          'main.' + S,
          h(
            'header.' + S + '-head',
            h('p.' + S + '-service', both('خدمة إصدار رخصة محل تجاري', 'Shop licence service')),
            h('h1.' + S + '-title', both('طلب رخصة محل جديد', 'Apply for a new shop licence'))
          ),
          h(
            'nav.' + S + '-bar',
            { 'aria-label': both('خطوات الطلب', 'Application steps') },
            h('p.' + S + '-count', both('الخطوة 2 من 4: ', 'Step 2 of 4: '), h('strong', STEPS[NOW])),
            h(
              'div.' + S + '-meter',
              {
                role: 'progressbar',
                'aria-label': both('التقدّم في الطلب', 'Progress'),
                'aria-valuemin': '0',
                'aria-valuemax': '4',
                'aria-valuenow': '2',
                'aria-valuetext': both('الخطوة 2 من 4', 'Step 2 of 4')
              },
              h('span')
            ),
            h('ol.' + S + '-list', STEPS.map(step))
          ),
          h(
            'form.' + S + '-card',
            { novalidate: '', 'aria-labelledby': S + '-step-title' },
            h(
              'div.' + S + '-summary',
              { role: 'alert', tabindex: '-1', 'aria-labelledby': S + '-summary-title' },
              h('h2', { id: S + '-summary-title' }, both('يوجد خطآن يحتاجان تصحيحًا', 'There are 2 problems to fix')),
              h(
                'ul',
                h(
                  'li',
                  h('a', { href: '#' + S + '-activity' }, both('اختر نوع النشاط', 'Choose the kind of business'))
                ),
                h(
                  'li',
                  h(
                    'a',
                    { href: '#' + S + '-area' },
                    both('اكتب مساحة المحل بالأرقام فقط', 'Write the shop area in numbers only')
                  )
                )
              )
            ),
            h(
              'div.' + S + '-intro',
              h('h2.' + S + '-step', { id: S + '-step-title' }, STEPS[NOW]),
              h(
                'p',
                both(
                  'بيانات المحل الذي تطلب له الرخصة. الحقول المطلوبة مكتوب بجانبها «مطلوب».',
                  'About the shop the licence is for. Fields to fill say «Required».'
                )
              )
            ),
            field(S, {
              id: 'shop',
              label: both('الاسم التجاري للمحل', 'Trade name of the shop'),
              req: true,
              hint: both('كما سيُكتب على اللوحة', 'As it will be written on the sign'),
              value: both('مقهى ركن الورد', 'Rose Corner Café'),
              attrs: { type: 'text' }
            }),
            field(S, {
              id: 'activity',
              label: both('نوع النشاط', 'Kind of business'),
              req: true,
              empty: true,
              picked: 0,
              error: both('اختر نوع النشاط من القائمة', 'Choose the kind of business from the list'),
              options: [
                both('اختر النشاط', 'Choose one'),
                both('مقهى ومشروبات', 'Café and drinks'),
                both('مطعم', 'Restaurant'),
                both('بقالة', 'Grocery'),
                both('صالون حلاقة', 'Barber shop')
              ]
            }),
            field(S, {
              id: 'area',
              label: both('مساحة المحل', 'Shop area'),
              req: true,
              unit: both('م²', 'm²'),
              value: both('مئة وعشرون', 'one hundred twenty'),
              error: both('اكتب المساحة بالأرقام فقط، مثل 120', 'Write the area in numbers only, like 120'),
              attrs: { type: 'text', inputmode: 'numeric' }
            }),
            field(S, {
              id: 'start',
              label: both('تاريخ بدء النشاط', 'Opening date'),
              req: true,
              hint: both(
                'بالتاريخ الميلادي، ونعرض ما يوافقه بالهجري',
                'In the Gregorian calendar; we show the Hijri date it matches'
              ),
              value: '2027-01-03',
              attrs: { type: 'date' },
              after: h('p.' + S + '-hijri', both('يوافق: 25 رجب 1448 هـ', 'Matches: 25 Rajab 1448 AH'))
            }),
            field(S, {
              id: 'address',
              label: both('العنوان الوطني المختصر للمحل', 'Short national address of the shop'),
              req: true,
              hint: both('4 أحرف ثم 4 أرقام، مثل RRRD2929', '4 letters then 4 digits, like RRRD2929'),
              value: 'RHMA4417',
              attrs: { type: 'text', dir: 'ltr', autocomplete: 'off' }
            }),
            foot(S, both('التالي: المستندات', 'Next: Documents'), both('حُفظت المسودة 10:42 ص', 'Draft saved 10:42 AM'))
          )
        ),
        css:
          rules(S, [
            '&' + BASE,
            '&-head { display: grid; gap: var(--space-1); }',
            '&-service { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }',
            '&-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }',
            '&-bar { display: grid; gap: var(--space-2); }',
            '&-count { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-count strong { color: var(--color-on-surface); }',
            '&-meter { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }',
            '&-meter span { display: block; inline-size: 50%; block-size: 100%; border-radius: var(--radius-full); background: var(--color-primary); }',
            '&-list { display: none; list-style: none; margin: 0; padding: 0; }',
            '&-card { display: grid; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-summary { display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-4); border: 2px solid var(--color-danger); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-danger) 8%, var(--color-surface)); }',
            '&-summary h2 { margin: 0; font-size: var(--font-size-base); }',
            '&-summary ul { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-1); }',
            '&-summary a { color: color-mix(in srgb, var(--color-danger) 70%, var(--color-on-surface)); font-weight: 600; }',
            '&-intro { display: grid; gap: var(--space-1); }',
            '&-intro p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-step { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }',
            '&-hijri { margin: 0; font-size: var(--font-size-sm); font-weight: 600; }'
          ]) +
          fieldCss(S) +
          srCss(S) +
          footCss(S) +
          media(
            S,
            [
              '& { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-7) var(--space-6); gap: var(--space-6); }',
              '&-title { font-size: var(--font-size-2xl); }',
              '&-count, &-meter { display: none; }',
              '&-list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }',
              '&-list li { position: relative; display: grid; justify-items: center; gap: var(--space-2); text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
              '&-list li + li::before { content: ""; position: absolute; inset-block-start: 17px; inset-inline-end: calc(50% + 24px); inline-size: calc(100% - 48px); block-size: 2px; background: var(--color-border); }',
              '&-list &-done + li::before { background: var(--color-primary); }',
              '&-list a { display: grid; justify-items: center; gap: var(--space-2); color: inherit; text-decoration: none; }',
              '&-list a:hover &-name { text-decoration: underline; }',
              '&-mark { display: grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: var(--radius-full); border: 2px solid var(--color-border); background: var(--color-background); font-weight: 700; font-family: var(--font-numerals); }',
              '&-done { color: var(--color-on-surface); }',
              '&-done &-mark { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
              '&-now { color: var(--color-on-surface); font-weight: 700; }',
              '&-now &-mark { border-color: var(--color-primary); color: var(--color-accent-text); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 18%, transparent); }',
              '&-card { padding: var(--space-6); gap: var(--space-5); }',
              '&-step { font-size: var(--font-size-xl); }'
            ].concat(FOOT_WIDE)
          )
      },
      {
        id: 'side',
        name: both('أقسام في عمود جانبي', 'Sections at the side'),
        fit: both(
          'لنموذج طويل يُملأ على مراحل: إضافة عقار، أو التسجيل بائعًا مع التحقق',
          'For a long form filled over time: listing a property, or becoming a seller with verification'
        ),
        layout: both(
          [
            'في الأعلى العنوان ووقت آخر حفظ تلقائي، ثم قائمة الأقسام؛ لكل قسم رقمه واسمه وحالته بكلمة وعلامة: «مكتمل ✓»، «قيد التعبئة» (aria-current="step")، «يحتاج إجراء !» بلون التحذير، «لم يبدأ»، وفوقها «3 من 7 أقسام مكتملة» وشريط تقدّم.',
            'على الجوال تنطوي القائمة في زر بعرض الشاشة «القسم 5 من 7: الصور» يفتحها ويطويها (aria-expanded)؛ من 768px تظهر القائمة كلها في عمود جانبي عند البداية بعرض 280px يبقى ظاهرًا (لاصق) أثناء التمرير، والقسم الحالي بخلفية خفيفة من لون الأساسي.',
            'في العمود الرئيسي أولًا صف التحقق من الهوية: رمز ونص «تحقّق من هويتك عبر نفاذ» وحالته «لم يتم التحقق» وزر «التحقق عبر نفاذ»؛ يبقى ظاهرًا حتى يتم التحقق.',
            'ثم بطاقة القسم الحالي: عنوانه، ثم مجموعة الصور بعنوانها و«مطلوب» وسطر حدودها (من 5 إلى 30)، ورسالة الخطأ عندها بعلامة «!» حين تنقص الصور، ثم مساحة إفلات بإطار متقطّع، ثم شبكة الصور: لكل صورة «الغلاف» (اختيار واحد، والمختارة بشارة) وزر «نقل» للترتيب بالسحب وزر «حذف»، وصورة قيد الرفع بنسبتها.',
            'ثم الحقول الاختيارية (رابط الفيديو، المخطط) بعناوينها و«اختياري»، وفي أسفل البطاقة «رجوع» و«حفظ كمسودة» و«حفظ والمتابعة».',
            'الشبكة صورتان في الصف على الجوال وأربع من 768px؛ أقسام الشاشة الأخرى (المتجر والسجل التجاري والآيبان والعمولة عند البائع) تأخذ مكانها في القائمة بالحالات نفسها.'
          ],
          [
            'At the top the title and the time of the last auto-save, then the sections list; each section has its number, its name and its state in a word and a mark: «Done ✓», «In progress» (aria-current="step"), «Needs action !» in the warning colour, «Not started», with «3 of 7 sections done» and a progress bar above it.',
            'On a phone the list folds into a full-width key «Section 5 of 7: Photos» that opens and closes it (aria-expanded); from 768px the whole list shows in a 280px side column at the start that stays in view (sticky) while scrolling, with the current section on a light tint of the primary colour.',
            'The main column opens with the identity check row: a symbol, «Verify your identity with Nafath», its state «Not verified» and a «Verify with Nafath» key; it stays until the check is done.',
            "Then the current section's card: its title, then the photos group with its label, «Required» and a line with its limits (5 to 30), and the error message there marked «!» when photos are short, then a drop area with a dashed border, then the photo grid: each photo has «Cover» (one choice, the picked one with a chip), a «Move» key to reorder by dragging and a «Delete» key, and a photo being uploaded shows its percentage.",
            'Then the optional fields (video link, floor plan) with their labels and «Optional», and at the foot of the card «Back», «Save as draft» and «Save and continue».',
            "The grid is two photos a row on a phone and four from 768px; the screen's other parts (the shop, the commercial registration, the IBAN and the commission for a seller) take their place in the list with the same states."
          ]
        ),
        icons: ['pt-wzside-dropicon'],
        tree: h(
          'main.' + D,
          h(
            'header.' + D + '-head',
            h('h1.' + D + '-title', both('أضف عقارك', 'List your property')),
            h('p.' + D + '-autosave', both('حُفظ تلقائيًا قبل دقيقة', 'Saved automatically a minute ago'))
          ),
          h(
            'nav.' + D + '-nav',
            { 'aria-label': both('أقسام الإعلان', 'Listing sections') },
            h(
              'button.' + D + '-toggle',
              { type: 'button', 'aria-expanded': 'false', 'aria-controls': D + '-list' },
              h('span', both('القسم 5 من 7: ', 'Section 5 of 7: '), h('strong', both('الصور', 'Photos'))),
              h('span', { 'aria-hidden': 'true' }, '▾')
            ),
            h(
              'div.' + D + '-progress',
              h('p', both('3 من 7 أقسام مكتملة', '3 of 7 sections done')),
              h('div.' + D + '-meter', { 'aria-hidden': 'true' }, h('span'))
            ),
            h(
              'ol.' + D + '-list',
              { id: D + '-list' },
              SECTIONS.map(function (s, i) {
                var a = { href: '#' };
                if (s[1] === 'now') a['aria-current'] = 'step';
                return h(
                  'li.' + D + '-' + s[1],
                  h(
                    'a',
                    a,
                    h('span.' + D + '-mark', { 'aria-hidden': 'true' }, MARKS[s[1]] || String(i + 1)),
                    h('span.' + D + '-sname', s[0]),
                    h('span.' + D + '-state', s[2])
                  )
                );
              })
            )
          ),
          h(
            'div.' + D + '-main',
            h(
              'section.' + D + '-verify',
              { 'aria-labelledby': D + '-verify-title' },
              h('span.' + D + '-vicon', { 'aria-hidden': 'true' }, '!'),
              h(
                'div.' + D + '-vtext',
                h(
                  'h2',
                  { id: D + '-verify-title' },
                  both('تحقّق من هويتك عبر نفاذ', 'Verify your identity with Nafath')
                ),
                h(
                  'p',
                  h('span.' + D + '-vstate', both('لم يتم التحقق', 'Not verified')),
                  both(' مطلوب مرة واحدة قبل نشر أول إعلان.', ' Needed once before your first listing goes live.')
                )
              ),
              h('button.' + D + '-nafath', { type: 'button' }, both('التحقق عبر نفاذ', 'Verify with Nafath'))
            ),
            h(
              'form.' + D + '-card',
              { novalidate: '', 'aria-labelledby': D + '-section-title' },
              h(
                'div.' + D + '-intro',
                h('p', both('القسم 5 من 7', 'Section 5 of 7')),
                h('h2', { id: D + '-section-title' }, both('الصور', 'Photos'))
              ),
              h(
                'fieldset.' + D + '-photos.' + D + '-bad',
                { 'aria-describedby': D + '-photos-hint ' + D + '-photos-error' },
                h(
                  'legend.' + D + '-label',
                  h('span', both('صور العقار', 'Property photos')),
                  h('span.' + D + '-req', REQ)
                ),
                h(
                  'p.' + D + '-hint',
                  { id: D + '-photos-hint' },
                  both(
                    'من 5 إلى 30 صورة، JPG أو PNG حتى 8 ميجابايت. رتّبها بالسحب، والغلاف يظهر في نتائج البحث.',
                    '5 to 30 photos, JPG or PNG up to 8 MB. Drag to order them; the cover shows in search results.'
                  )
                ),
                h(
                  'p.' + D + '-error',
                  { id: D + '-photos-error' },
                  both(
                    'أضف صورتين على الأقل: لديك 3 صور، والحد الأدنى 5.',
                    'Add at least 2 more: you have 3 photos and need 5.'
                  )
                ),
                h(
                  'div.' + D + '-drop',
                  h('span.' + D + '-dropicon', { 'aria-hidden': 'true' }, '+'),
                  h(
                    'p',
                    both('اسحب الصور إلى هنا، أو ', 'Drag photos here, or '),
                    h('label.' + D + '-pick', { for: D + '-files' }, both('اختر من جهازك', 'choose from your device'))
                  ),
                  h('input.' + D + '-sr', {
                    id: D + '-files',
                    type: 'file',
                    multiple: '',
                    accept: 'image/jpeg,image/png',
                    'aria-invalid': 'true',
                    'aria-describedby': D + '-photos-hint ' + D + '-photos-error'
                  })
                ),
                h(
                  'ul.' + D + '-grid',
                  { 'aria-label': both('الصور المرفوعة، بترتيب العرض', 'Uploaded photos, in display order') },
                  PHOTOS.map(function (p, i) {
                    var n = String(i + 1);
                    var cover = { type: 'radio', name: 'cover' };
                    if (!i) cover.checked = '';
                    return h(
                      'li.' + D + '-photo',
                      h('div.' + D + '-pic.' + D + '-pic-' + p[1], {
                        role: 'img',
                        'aria-label': both('الصورة ' + n + ': ' + p[0].ar, 'Photo ' + n + ': ' + p[0].en)
                      }),
                      h('label.' + D + '-cover', h('input', cover), h('span', both('الغلاف', 'Cover'))),
                      h(
                        'div.' + D + '-tools',
                        h(
                          'button.' + D + '-move',
                          { type: 'button', 'aria-label': both('نقل الصورة ' + n, 'Move photo ' + n) },
                          '⠿'
                        ),
                        h(
                          'button.' + D + '-del',
                          { type: 'button', 'aria-label': both('حذف الصورة ' + n, 'Delete photo ' + n) },
                          '×'
                        )
                      )
                    );
                  }),
                  h(
                    'li.' + D + '-photo.' + D + '-loading',
                    h('div.' + D + '-pic', h('span', both('جارٍ الرفع 68%', 'Uploading 68%'))),
                    h(
                      'div.' + D + '-meter',
                      {
                        role: 'progressbar',
                        'aria-label': both('رفع صورة غرفة النوم', 'Uploading the bedroom photo'),
                        'aria-valuemin': '0',
                        'aria-valuemax': '100',
                        'aria-valuenow': '68'
                      },
                      h('span')
                    ),
                    h('button.' + D + '-cancel', { type: 'button' }, both('إلغاء', 'Cancel'))
                  )
                )
              ),
              h(
                'div.' + D + '-pair',
                field(D, {
                  id: 'video',
                  label: both('رابط فيديو جولة', 'Video tour link'),
                  hint: both('من يوتيوب أو تيك توك', 'From YouTube or TikTok'),
                  attrs: { type: 'url', dir: 'ltr', placeholder: 'https://' }
                }),
                h(
                  'div.' + D + '-field',
                  h(
                    'p.' + D + '-label',
                    h('span', both('مخطط الشقة', 'Floor plan')),
                    h('span.' + D + '-opt', both('اختياري', 'Optional'))
                  ),
                  h('p.' + D + '-hint', both('صورة أو PDF، يزيد المشاهدات', 'An image or a PDF; it gets more views')),
                  h('button.' + D + '-add', { type: 'button' }, both('+ أضف المخطط', '+ Add the plan'))
                )
              ),
              foot(
                D,
                both('حفظ والمتابعة', 'Save and continue'),
                both('التالي: السعر والترخيص', 'Next: Price and licence')
              )
            )
          )
        ),
        css:
          rules(D, [
            '&' + BASE,
            '&-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1) var(--space-3); }',
            '&-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }',
            '&-autosave { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-nav { display: grid; gap: var(--space-3); min-inline-size: 0; }',
            '&-toggle { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); min-block-size: 48px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; text-align: start; cursor: pointer; }',
            '&-toggle:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
            '&-toggle[aria-expanded="false"] ~ &-list { display: none; }',
            '&-progress { display: grid; gap: var(--space-1); }',
            '&-progress p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-meter { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }',
            '&-meter span { display: block; block-size: 100%; border-radius: var(--radius-full); background: var(--color-primary); }',
            '&-progress &-meter span { inline-size: 43%; }',
            '&-list { list-style: none; margin: 0; padding: var(--space-1); display: grid; gap: 2px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-list a { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "mark name" "mark state"; align-items: center; column-gap: var(--space-3); min-block-size: 52px; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); color: inherit; text-decoration: none; }',
            '&-list a:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: -2px; }',
            '&-mark { grid-area: mark; display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: var(--radius-full); border: 2px solid var(--color-border); font-size: var(--font-size-sm); font-weight: 700; font-family: var(--font-numerals); }',
            '&-sname { grid-area: name; font-weight: 600; }',
            '&-state { grid-area: state; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-done &-mark { border-color: var(--color-success); background: var(--color-success); color: var(--color-background); }',
            '&-need &-mark { border-color: var(--color-warning); background: var(--color-warning); color: var(--color-background); }',
            '&-need &-state { color: var(--color-on-surface); font-weight: 600; }',
            '&-now a { background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); }',
            '&-now &-mark { border-color: var(--color-primary); color: var(--color-accent-text); }',
            '&-now &-state { color: var(--color-accent-text); font-weight: 600; }',
            '&-todo { color: var(--color-muted-text); }',
            '&-main { display: grid; gap: var(--space-4); align-content: start; min-inline-size: 0; }',
            '&-verify { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: var(--space-3); padding: var(--space-4); border: 1px solid color-mix(in srgb, var(--color-warning) 45%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-surface)); }',
            '&-vicon { display: grid; place-items: center; inline-size: 32px; block-size: 32px; border-radius: var(--radius-full); background: var(--color-warning); color: var(--color-background); font-weight: 700; }',
            '&-vtext h2 { margin: 0; font-size: var(--font-size-base); }',
            '&-vtext p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-vstate { font-weight: 700; color: var(--color-on-surface); }',
            '&-nafath { grid-column: 1 / -1; min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-on-surface); color: var(--color-background); font: inherit; font-weight: 700; cursor: pointer; }',
            '&-card { display: grid; gap: var(--space-5); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-intro p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-intro h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }',
            '&-photos { display: grid; gap: var(--space-2); min-inline-size: 0; margin: 0; padding-block: 0; padding-inline-end: 0; border-block: 0; border-inline-end: 0; }',
            '&-photos > legend { float: inline-start; inline-size: 100%; padding: 0; }',
            '&-drop { display: grid; justify-items: center; gap: var(--space-1); padding: var(--space-4); border: 2px dashed var(--color-control-border); border-radius: var(--radius-lg); background: var(--color-background); text-align: center; }',
            '&-drop p { margin: 0; }',
            '&-dropicon { display: grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-lg); font-weight: 700; }',
            '&-pick { color: var(--color-accent-text); font-weight: 700; text-decoration: underline; cursor: pointer; }',
            '&-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }',
            '&-photo { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
            '&-photo:has(input:checked) { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); }',
            '&-pic { aspect-ratio: 4 / 3; display: grid; place-items: center; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface)); font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-pic-primary { background: linear-gradient(170deg, color-mix(in srgb, var(--color-primary) 28%, var(--color-surface)) 0 55%, color-mix(in srgb, var(--color-neutral-500) 30%, var(--color-surface)) 55%); }',
            '&-pic-secondary { background: linear-gradient(170deg, color-mix(in srgb, var(--color-secondary) 24%, var(--color-surface)) 0 60%, color-mix(in srgb, var(--color-warning) 22%, var(--color-surface)) 60%); }',
            '&-pic-neutral { background: linear-gradient(170deg, color-mix(in srgb, var(--color-neutral-300) 60%, var(--color-surface)) 0 50%, color-mix(in srgb, var(--color-neutral-500) 40%, var(--color-surface)) 50%); }',
            '&-cover { position: relative; display: inline-flex; align-items: center; gap: var(--space-1); justify-self: start; min-block-size: 32px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--font-size-sm); cursor: pointer; }',
            '&-cover input { margin: 0; accent-color: var(--color-primary); }',
            '&-cover:has(input:checked) { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }',
            '&-tools { display: flex; justify-content: space-between; }',
            '&-move, &-del { inline-size: 40px; block-size: 40px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-lg); line-height: 1; cursor: grab; }',
            '&-del { cursor: pointer; }',
            '&-move:focus-visible, &-del:focus-visible, &-cancel:focus-visible, &-add:focus-visible, &-nafath:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
            '&-loading &-pic { border: 1px dashed var(--color-control-border); }',
            '&-loading &-meter span { inline-size: 68%; }',
            '&-cancel { min-block-size: 40px; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; text-decoration: underline; cursor: pointer; }',
            '&-pair { display: grid; gap: var(--space-4); }',
            '&-add { justify-self: start; min-block-size: 44px; padding-inline: var(--space-4); border: 1px dashed var(--color-control-border); border-radius: var(--button-radius); background: var(--color-background); color: var(--color-accent-text); font: inherit; font-weight: 600; cursor: pointer; }',
            '&-field > p&-label { margin: 0; }'
          ]) +
          fieldCss(D) +
          srCss(D) +
          footCss(D) +
          media(
            D,
            [
              '& { grid-template-columns: 280px minmax(0, 1fr); column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }',
              '&-head { grid-column: 1 / -1; }',
              '&-title { font-size: var(--font-size-2xl); }',
              '&-nav { position: sticky; inset-block-start: var(--space-5); align-self: start; }',
              '&-toggle { display: none; }',
              '&-toggle[aria-expanded="false"] ~ &-list { display: grid; }',
              '&-verify { grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; }',
              '&-nafath { grid-column: auto; }',
              '&-card { padding: var(--space-6); }',
              '&-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
              '&-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }'
            ].concat(FOOT_WIDE)
          )
      },
      {
        id: 'review',
        name: both('المراجعة والإقرار', 'Review and declaration'),
        fit: both(
          'للخطوة الأخيرة في أي نموذج طويل، قبل الإرسال أو النشر',
          'For the last step of any long form, before sending or publishing'
        ),
        layout: both(
          [
            'في الأعلى «الخطوة 4 من 4» وشريط تقدّم ممتلئ، ثم العنوان «راجع طلبك قبل الإرسال» وسطر يطمئن أن التعديل لا يُضيع ما كُتب.',
            'ثم بطاقة لكل جزء من النموذج بالترتيب: في رأسها اسم الجزء، ومصدره عند الحاجة («من نفاذ»)، ورابط «تعديل» في النهاية يعود إلى خطوته؛ وفيها ما أُدخل سطورًا من عنوان وقيمة (التواريخ بالهجري والميلادي، والأرقام الحساسة مخفيّ وسطها)، والمستندات صفوفًا بأسمائها وأحجامها وعلامة ✓.',
            'بعد البطاقات بطاقة الرسوم إن وُجدت، ثم مربع الإقرار: مربع اختيار وجملة الإقرار وكلمة «مطلوب»؛ إن أُرسل دون علامة صار بإطار بلون الخطر وخط عند بدايته ورسالته تحته بعلامة «!».',
            'في الأسفل «إرسال الطلب» زرًا أساسيًا بعرض الشاشة على الجوال، ثم «رجوع» و«حفظ كمسودة»؛ من 768px صف واحد و«إرسال الطلب» في النهاية.',
            'بعد الإرسال تحلّ محل الصفحة حالة النجاح: علامة ✓ كبيرة و«تم إرسال طلبك»، ورقم الطلب بخط عريض وبجانبه زر «نسخ» يقول «تم النسخ» بعد الضغط، ثم الخطوة التالية (دفع الرسوم خلال 48 ساعة بزر «ادفع الرسوم»، أو الانتظار) ورابط «طلباتي».',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 720px، وسطور البطاقات عمودان: العنوان بعرض 180px والقيمة بجانبه.'
          ],
          [
            'At the top «Step 4 of 4» and a full progress bar, then the title «Review your application before sending» and a line saying that editing loses nothing already written.',
            "Then a card for each part of the form in order: its head holds the part's name, its source when it matters («From Nafath») and an «Edit» link at the end that goes back to its step; inside, what was entered as label and value rows (dates in Hijri and Gregorian, sensitive numbers with their middle hidden), and the documents as rows with their names, sizes and a ✓.",
            'After the cards a fees card when there is one, then the declaration box: a checkbox, the declaration sentence and the word «Required»; sent without the tick it takes a danger border and a bar at its start with its message under it marked «!».',
            'At the foot «Send the application» as a primary key across the screen on a phone, then «Back» and «Save as draft»; from 768px one row with «Send the application» at the end.',
            "After sending the success state takes the page's place: a large ✓ and «Your application was sent», the request number in bold with a «Copy» key beside it that says «Copied» once pressed, then the next step (pay the fee within 48 hours with a «Pay the fee» key, or wait) and a «My requests» link.",
            'From 768px: one centred column at most 720px wide, and the card rows in two columns: the label 180px wide and the value beside it.'
          ]
        ),
        tree: h(
          'main.' + V,
          h(
            'header.' + V + '-head',
            h('p.' + V + '-count', both('الخطوة 4 من 4: المراجعة والإقرار', 'Step 4 of 4: Review and declaration')),
            h(
              'div.' + V + '-meter',
              {
                role: 'progressbar',
                'aria-label': both('التقدّم في الطلب', 'Progress'),
                'aria-valuemin': '0',
                'aria-valuemax': '4',
                'aria-valuenow': '4',
                'aria-valuetext': both('الخطوة 4 من 4', 'Step 4 of 4')
              },
              h('span')
            ),
            h('h1.' + V + '-title', both('راجع طلبك قبل الإرسال', 'Review your application before sending')),
            h(
              'p.' + V + '-lead',
              both(
                'تأكد من كل جزء؛ يمكنك تعديل أي جزء دون أن تفقد ما كتبته.',
                'Check each part; you can edit any of them without losing what you wrote.'
              )
            )
          ),
          h(
            'form.' + V + '-form',
            { novalidate: '', 'aria-label': both('مراجعة الطلب', 'Review the application') },
            part(
              both('بيانات المستفيد', 'Applicant'),
              both('من نفاذ', 'From Nafath'),
              dl([
                [both('الاسم', 'Name'), both('محمد عبدالله القحطاني', 'Mohammed Abdullah Al-Qahtani')],
                [both('رقم الهوية', 'ID number'), '1•••••4821', true],
                [
                  both('تاريخ الميلاد', 'Date of birth'),
                  both('10 شعبان 1410 هـ (8 مارس 1990)', '10 Shaban 1410 AH (8 Mar 1990)')
                ],
                [both('الجوال', 'Mobile'), '055 123 4567', true]
              ])
            ),
            part(
              both('تفاصيل الطلب', 'Request details'),
              null,
              dl([
                [both('الاسم التجاري', 'Trade name'), both('مقهى ركن الورد', 'Rose Corner Café')],
                [both('النشاط', 'Business'), both('مقهى ومشروبات', 'Café and drinks')],
                [both('المساحة', 'Area'), both('120 م²', '120 m²')],
                [both('بدء النشاط', 'Opening'), both('25 رجب 1448 هـ (3 يناير 2027)', '25 Rajab 1448 AH (3 Jan 2027)')],
                [both('العنوان المختصر', 'Short address'), 'RHMA4417', true]
              ])
            ),
            part(
              both('المستندات', 'Documents'),
              both('3 ملفات', '3 files'),
              h(
                'ul.' + V + '-docs',
                DOCS.map(function (d) {
                  return h(
                    'li',
                    h('span.' + V + '-ok', { 'aria-hidden': 'true' }, '✓'),
                    h('span.' + V + '-doc', d[0]),
                    h('span.' + V + '-size', d[1])
                  );
                })
              )
            ),
            h(
              'section.' + V + '-fee',
              { 'aria-label': both('الرسوم', 'Fees') },
              h(
                'p',
                h('strong', both('رسوم الخدمة', 'Service fee')),
                h('span', both('تُدفع بعد الإرسال، خلال 48 ساعة', 'Paid after sending, within 48 hours'))
              ),
              h('strong.' + V + '-amount', both('300 ﷼', 'SAR 300'))
            ),
            h(
              'div.' + V + '-declare.' + V + '-bad',
              h(
                'label',
                h('input', {
                  id: V + '-agree',
                  type: 'checkbox',
                  name: 'agree',
                  required: '',
                  'aria-invalid': 'true',
                  'aria-describedby': V + '-agree-error'
                }),
                h(
                  'span',
                  both(
                    'أقرّ بأن جميع البيانات والمستندات المرفقة صحيحة، وأتحمّل المسؤولية النظامية إن ثبت خلاف ذلك. ',
                    'I declare that all the details and attached documents are true, and I bear the legal responsibility if they prove otherwise. '
                  ),
                  h('span.' + V + '-req', REQ)
                )
              ),
              h(
                'p.' + V + '-error',
                { id: V + '-agree-error' },
                both('ضع علامة على الإقرار لتتمكّن من إرسال الطلب', 'Tick the declaration to send the application')
              )
            ),
            foot(V, both('إرسال الطلب', 'Send the application'), both('حُفظت المسودة 10:58 ص', 'Draft saved 10:58 AM'))
          ),
          h(
            'section.' + V + '-success',
            { hidden: '', role: 'status', 'aria-labelledby': V + '-success-title' },
            h('span.' + V + '-big', { 'aria-hidden': 'true' }, '✓'),
            h('h2', { id: V + '-success-title' }, both('تم إرسال طلبك', 'Your application was sent')),
            h(
              'div.' + V + '-ref',
              h('span', both('رقم الطلب', 'Request number')),
              h('strong', { dir: 'ltr' }, 'BL-1448-209315'),
              h(
                'button.' + V + '-copy',
                { type: 'button', 'aria-label': both('نسخ رقم الطلب', 'Copy the request number') },
                both('نسخ', 'Copy')
              )
            ),
            h(
              'p',
              h('strong', both('الخطوة التالية: ', 'Next step: ')),
              both(
                'ادفع رسوم الخدمة 300 ﷼ خلال 48 ساعة، وإلا أُلغي الطلب.',
                'pay the SAR 300 service fee within 48 hours, or the request is cancelled.'
              )
            ),
            h('button.' + V + '-pay', { type: 'button' }, both('ادفع الرسوم', 'Pay the fee')),
            h('a', { href: '#' }, both('طلباتي', 'My requests'))
          )
        ),
        css:
          rules(V, [
            '&' + BASE,
            '&-head { display: grid; gap: var(--space-2); }',
            '&-count { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }',
            '&-meter { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }',
            '&-meter span { display: block; inline-size: 100%; block-size: 100%; background: var(--color-primary); }',
            '&-title { margin: 0; margin-block-start: var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }',
            '&-lead { margin: 0; color: var(--color-muted-text); }',
            '&-form { display: grid; gap: var(--space-3); min-inline-size: 0; }',
            '&-part { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-parthead { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding-block-end: var(--space-2); border-block-end: 1px solid var(--color-border); }',
            '&-parthead h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-base); }',
            '&-from { padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 14%, var(--color-surface)); font-size: var(--font-size-sm); }',
            '&-edit { margin-inline-start: auto; display: inline-flex; align-items: center; min-block-size: 40px; color: var(--color-accent-text); font-weight: 600; }',
            '&-dl { margin: 0; display: grid; gap: var(--space-2); }',
            '&-dl div { display: grid; gap: 0; }',
            '&-dl dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-dl dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }',
            '&-dl dd [dir="ltr"] { font-family: var(--font-numerals); }',
            '&-docs { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }',
            '&-docs li { display: flex; align-items: center; gap: var(--space-2); }',
            '&-ok { flex: none; display: grid; place-items: center; inline-size: 22px; block-size: 22px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 18%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }',
            '&-doc { flex: 1; min-inline-size: 0; font-weight: 600; overflow-wrap: anywhere; }',
            '&-size { flex: none; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-fee { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-fee p { margin: 0; display: grid; }',
            '&-fee p span { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-amount { font-size: var(--font-size-lg); font-family: var(--font-numerals); white-space: nowrap; }',
            '&-declare { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-declare label { display: flex; align-items: flex-start; gap: var(--space-3); cursor: pointer; }',
            '&-declare input { flex: none; inline-size: 22px; block-size: 22px; margin: 0; margin-block-start: 0.2em; accent-color: var(--color-primary); }',
            '&-declare input[aria-invalid="true"] { outline: 2px solid var(--color-danger); outline-offset: 2px; }',
            '&-declare input:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
            '&-req { font-size: var(--font-size-sm); color: var(--color-accent-text); }',
            '&-bad { border-color: var(--color-danger); border-inline-start: 4px solid var(--color-danger); }',
            '&-error { margin: 0; display: flex; align-items: flex-start; gap: var(--space-2); padding-inline-start: calc(22px + var(--space-3)); font-size: var(--font-size-sm); font-weight: 600; color: color-mix(in srgb, var(--color-danger) 70%, var(--color-on-surface)); }',
            '&-error::before { content: "!"; flex: none; margin-block-start: 0.2em; display: grid; place-items: center; inline-size: 18px; block-size: 18px; border: 2px solid currentColor; border-radius: var(--radius-full); font-size: 0.75em; line-height: 1; }',
            '&-success { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-6) var(--space-4); text-align: center; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-success[hidden] { display: none; }',
            '&-success h2, &-success p { margin: 0; }',
            '&-big { display: grid; place-items: center; inline-size: 64px; block-size: 64px; border-radius: var(--radius-full); background: var(--color-success); color: var(--color-background); font-size: var(--font-size-2xl); }',
            '&-ref { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2) var(--space-3); padding: var(--space-3) var(--space-4); border: 1px dashed var(--color-control-border); border-radius: var(--radius-md); }',
            '&-ref strong { font-size: var(--font-size-lg); font-family: var(--font-numerals); }',
            '&-copy, &-pay { min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; cursor: pointer; }',
            '&-copy { border: 1px solid var(--color-control-border); background: var(--color-background); color: inherit; }',
            '&-pay { border: 0; background: var(--color-primary); color: var(--color-on-primary); }',
            '&-success a { color: var(--color-accent-text); font-weight: 600; }'
          ]) +
          srCss(V) +
          footCss(V) +
          media(
            V,
            [
              '& { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-7) var(--space-6); }',
              '&-title { font-size: var(--font-size-2xl); }',
              '&-part { padding: var(--space-5); }',
              '&-dl div { grid-template-columns: 180px minmax(0, 1fr); align-items: baseline; gap: var(--space-3); }',
              '&-dl dt { font-size: var(--font-size-base); }',
              '&-foot { margin-block-start: var(--space-3); }'
            ].concat(FOOT_WIDE)
          )
      }
    ]
  };
});

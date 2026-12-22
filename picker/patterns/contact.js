/*
 * Pattern «Contact and request form» (catalog plan, phase 3, batch 5, 2026-12-08): where a visitor writes to the
 * people behind a site, asks for a quote or a project, or reaches the advertiser of a property: a company's and a
 * news site's contact page, a quote request, a designer's «start a project», contacting an advertiser or booking a
 * viewing. Three forms: the form beside the details, a long request in titled groups, a choice between two paths.
 * Every field has its label with «Required» or «Optional» in words, a hint where one helps, and one field is drawn
 * wrong with its message at the field. Each form is its markup (a tree that js/core/patterns.js draws and writes
 * out), its CSS in the identity's variables and its layout in words. Small screens first; the second layout starts
 * at 768px. Browser: registers on window.Hawiya.patterns; Node: require.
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
      : o.area
        ? h('textarea', a, o.value || '')
        : h('input', o.value ? Object.assign(a, { value: o.value }) : a);
    return h(
      'div.' + c + '-field' + (o.error ? '.' + c + '-bad' : '') + (o.cls ? '.' + c + '-' + o.cls : ''),
      h(
        'label.' + c + '-label',
        { for: id },
        h('span', o.label),
        o.req
          ? h('span.' + c + '-req', both('مطلوب', 'Required'))
          : h('span.' + c + '-opt', both('اختياري', 'Optional'))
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
      '&-field input:not([type="radio"]):not([type="checkbox"]), &-field select, &-field textarea { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: 44px; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; }',
      '&-field textarea { min-block-size: 128px; resize: vertical; }',
      '&-field [dir="ltr"] { text-align: start; font-family: var(--font-numerals); }',
      '&-field input:focus-visible, &-field select:focus-visible, &-field textarea:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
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

  /* ---------- 1. The form beside the details ---------- */
  var S = 'pt-ctsplit';
  var WAYS = [
    ['☎', both('الهاتف الموحّد', 'Unified number'), '920 004 512', 'tel:920004512'],
    [both('و', 'W'), both('واتساب', 'WhatsApp'), '+966 55 012 3456', 'https://wa.me/966550123456'],
    ['@', both('البريد الإلكتروني', 'Email'), 'hello@masar.sa', 'mailto:hello@masar.sa']
  ];
  var BRANCHES = [
    [
      both('الرياض', 'Riyadh'),
      both('المقر الرئيسي · حي العليا، طريق الملك فهد', 'Head office · Al Olaya, King Fahd Rd')
    ],
    [both('جدة', 'Jeddah'), both('حي الروضة، شارع الأمير سلطان', 'Al Rawdah, Prince Sultan St')],
    [both('الدمام', 'Dammam'), both('حي الشاطئ، طريق الخليج', 'Al Shati, Gulf Rd')]
  ];
  var QUESTIONS = [
    [
      both('متى تردّون على الرسائل؟', 'When do you reply to messages?'),
      both(
        'خلال يوم عمل واحد، من الأحد إلى الخميس. الرسائل التي تصل يوم الجمعة أو السبت نردّ عليها صباح الأحد.',
        'Within one working day, Sunday to Thursday. Messages sent on Friday or Saturday are answered on Sunday morning.'
      )
    ],
    [
      both('هل تقدّمون خدماتكم خارج الرياض وجدة والدمام؟', 'Do you work outside Riyadh, Jeddah and Dammam?'),
      both(
        'نعم، نخدم مدن المملكة كلها، ويزورك فريق من أقرب فرع لك.',
        'Yes, we serve every city in the Kingdom; a team from the nearest branch visits you.'
      )
    ],
    [
      both('كيف أتابع طلبًا أرسلته من قبل؟', 'How do I follow up on a request I sent?'),
      both(
        'اكتب رقم الطلب في موضوع الرسالة، أو تواصل معنا عبر واتساب بالرقم نفسه.',
        'Put the request number in the subject, or message us on WhatsApp with that number.'
      )
    ]
  ];

  /* ---------- 2. A request in titled groups ---------- */
  var R = 'pt-ctrequest';
  var SERVICES = [
    [
      both('تصميم داخلي', 'Interior design'),
      both('مخططات ولوحات مزاجية وجداول كميات', 'Plans, mood boards and bills of quantities')
    ],
    [both('تشطيب وتنفيذ', 'Fit-out and finishing'), both('من الهيكل حتى التسليم', 'From the shell to the handover')],
    [both('إشراف هندسي', 'Site supervision'), both('زيارات دورية وتقارير', 'Regular visits and reports')]
  ];
  var BUDGETS = [
    both('أقل من 50 ألف ﷼', 'Under SAR 50k'),
    both('50 – 150 ألف ﷼', 'SAR 50k – 150k'),
    both('150 – 400 ألف ﷼', 'SAR 150k – 400k'),
    both('أكثر من 400 ألف ﷼', 'Over SAR 400k')
  ];
  var REACH = [both('اتصال', 'A call'), both('واتساب', 'WhatsApp'), both('بريد إلكتروني', 'Email')];
  var NEXT = [
    both(
      'نراجع طلبك خلال يوم عمل ونرسل لك رقمه.',
      'We review your request within a working day and send you its number.'
    ),
    both(
      'يتواصل معك مهندس المشروع بالطريقة التي اخترتها لتحديد زيارة.',
      'The project engineer reaches you the way you chose to set a visit.'
    ),
    both(
      'تستلم عرض السعر المفصّل خلال يومي عمل من الزيارة.',
      'You receive the detailed quote within two working days of the visit.'
    )
  ];

  /* ---------- 3. A choice between two paths ---------- */
  var C = 'pt-ctchoice';
  var DAYS = [
    [both('أحد', 'Sun'), '13', 'open'],
    [both('اثنين', 'Mon'), '14', 'open'],
    [both('ثلاثاء', 'Tue'), '15', 'picked'],
    [both('أربعاء', 'Wed'), '16', 'full'],
    [both('خميس', 'Thu'), '17', 'open'],
    [both('جمعة', 'Fri'), '18', 'off'],
    [both('سبت', 'Sat'), '19', 'open']
  ];
  var TIMES = [
    [both('10:00 ص', '10:00 AM'), 'open'],
    [both('11:30 ص', '11:30 AM'), 'full'],
    [both('4:00 م', '4:00 PM'), 'picked'],
    [both('5:30 م', '5:30 PM'), 'open'],
    [both('7:00 م', '7:00 PM'), 'open'],
    [both('8:30 م', '8:30 PM'), 'open']
  ];
  function dayLabel(d) {
    var tail =
      d[2] === 'full'
        ? both('، محجوز بالكامل', ', fully booked')
        : d[2] === 'off'
          ? both('، لا معاينات', ', no viewings')
          : d[2] === 'picked'
            ? both('، مختار', ', picked')
            : '';
    var t = { ar: d[0].ar + ' ' + d[1] + ' ديسمبر', en: d[0].en + ' ' + d[1] + ' Dec' };
    return tail ? both(t.ar + tail.ar, t.en + tail.en) : both(t.ar, t.en);
  }

  return {
    id: 'contact',
    forms: [
      {
        id: 'split',
        name: both('النموذج بجانب بيانات التواصل', 'Form beside the details'),
        fit: both(
          'لصفحة «تواصل معنا» في موقع شركة أو موقع أخبار',
          'For the «Contact us» page of a company or a news site'
        ),
        layout: both(
          [
            'في الأعلى العنوان وسطر يقول متى نردّ؛ ما للشاشة من أقسام أخرى (مثل «من نحن» في موقع الأخبار) يبقى له مكان بعرض الصفحة بين العنوان والنموذج.',
            'على الجوال تأتي بيانات التواصل أولًا صفوفًا يُضغط عليها: الهاتف الموحّد والواتساب والبريد (كل صف رمز في مربع، ثم الاسم والقيمة، ثم سهم)، ثم ساعات العمل «الأحد – الخميس» وشارة «مفتوح الآن» بكلمتها، ثم العنوان الوطني وتحته خريطة صغيرة مرسومة فيها دبوس ورابط «افتح في الخرائط»، ثم الفروع.',
            'ثم النموذج في بطاقة: الاسم، البريد، الجوال 05xxxxxxxx (اختياري)، الموضوع (قائمة مواضيع الشاشة نفسها)، الرسالة مع عدّاد الأحرف؛ كل حقل بعنوانه فوقه وكلمة «مطلوب» أو «اختياري» بجانبه وسطر مساعدة تحته عند الحاجة.',
            'الحقل الخاطئ بإطار أعرض بلون الخطر وخط عند بدايته، ورسالته تحته مباشرة بعلامة «!» وكلمات تقول كيف يُصحَّح؛ لا يُعرف الخطأ باللون وحده.',
            'آخر النموذج زر «إرسال الرسالة» وجملة الخصوصية، ثم «أسئلة شائعة قبل أن تكتب» أسئلة تنفتح بالضغط.',
            'من 768px: عمودان بعرض أقصاه 1120px في الوسط؛ النموذج في العمود الرئيسي وبيانات التواصل في عمود بعرض 340px عند النهاية، والأسئلة الشائعة تحتهما عند البداية بعرض أقصاه 760px.'
          ],
          [
            'At the top the title and a line saying when replies come; any other part the screen has (such as «About» on a news site) keeps a place across the page between the title and the form.',
            'On a phone the contact details come first as tappable rows: the unified number, WhatsApp and email (each row a symbol in a square, then the name and the value, then a chevron), then the working hours «Sunday – Thursday» with an «Open now» chip in words, then the national address with a small drawn map with a pin and an «Open in Maps» link under it, then the branches.',
            "Then the form in a card: name, email, mobile 05xxxxxxxx (optional), subject (the screen's own list of subjects), message with a character counter; each field has its label above it with the word «Required» or «Optional» beside it and a hint line under it where one helps.",
            'A wrong field has a thicker border in the danger colour and a bar at its start, with its message right under it, marked «!» and saying in words how to fix it; an error is never shown by colour alone.',
            'The foot of the form holds the «Send the message» key and the privacy line, then «Common questions before you write» as questions that open on a tap.',
            'From 768px: two columns at most 1120px wide, centred; the form in the main column and the contact details in a 340px column at the end, with the common questions under them at the start, at most 760px wide.'
          ]
        ),
        // Beside the ready section «Questions» the user chose (js/core/patterns.js, fitted).
        site: [
          { line: 0 },
          { line: 1 },
          { line: 2 },
          { line: 3 },
          { text: 'The foot of the form holds the «Send the message» key and the privacy line.' },
          {
            part: 'faq',
            name: 'Then «Common questions before you write»',
            at: 'pt-ctsplit-faq',
            like: ['accordion'],
            text: 'Then «Common questions before you write» as questions that open on a tap.'
          },
          { line: 5 }
        ],
        boxed: {
          ar: ['رمز في مربع', 'رمز في حاويته'],
          en: ['a symbol in a square', 'a symbol in its container (Iconography)']
        },
        icons: ['pt-ctsplit-icon'],
        tree: h(
          'main.' + S,
          h(
            'header.' + S + '-head',
            h('h1.' + S + '-title', both('تواصل معنا', 'Contact us')),
            h(
              'p.' + S + '-lead',
              both(
                'نسعد بأسئلتك واقتراحاتك، ونردّ على كل رسالة خلال يوم عمل واحد.',
                'We are glad to hear from you, and we answer every message within one working day.'
              )
            )
          ),
          h(
            'div.' + S + '-body',
            h(
              'aside.' + S + '-info',
              { 'aria-labelledby': S + '-ways-title' },
              h('h2.' + S + '-sub', { id: S + '-ways-title' }, both('طرق التواصل', 'Ways to reach us')),
              h(
                'ul.' + S + '-ways',
                WAYS.map(function (w) {
                  return h(
                    'li',
                    h(
                      'a.' + S + '-way',
                      { href: w[3] },
                      h('span.' + S + '-icon', { 'aria-hidden': 'true' }, w[0]),
                      h(
                        'span.' + S + '-what',
                        h('span.' + S + '-name', w[1]),
                        h('span.' + S + '-value', { dir: 'ltr' }, w[2])
                      ),
                      h('span.' + S + '-arrow', { 'aria-hidden': 'true' }, '›')
                    )
                  );
                })
              ),
              h(
                'div.' + S + '-hours',
                h('span.' + S + '-icon', { 'aria-hidden': 'true' }, '◷'),
                h(
                  'p.' + S + '-what',
                  h('span.' + S + '-name', both('ساعات العمل', 'Working hours')),
                  h(
                    'span.' + S + '-value',
                    both('الأحد – الخميس، 8:00 ص – 5:00 م', 'Sunday – Thursday, 8:00 AM – 5:00 PM')
                  ),
                  h('span.' + S + '-open', both('مفتوح الآن', 'Open now'))
                )
              ),
              h(
                'section.' + S + '-place',
                { 'aria-labelledby': S + '-address' },
                h('h3.' + S + '-small', { id: S + '-address' }, both('العنوان الوطني', 'National address')),
                h(
                  'address.' + S + '-address',
                  both(
                    'مبنى 7421، طريق الملك فهد، حي العليا، الرياض 12241 · الرقم الإضافي 3312',
                    'Building 7421, King Fahd Rd, Al Olaya, Riyadh 12241 · Additional no. 3312'
                  ),
                  h('span.' + S + '-short', both('العنوان المختصر: RAOA7421', 'Short address: RAOA7421'))
                ),
                h('div.' + S + '-map', {
                  role: 'img',
                  'aria-label': both('خريطة: موقع المقر في حي العليا', 'Map: the head office in Al Olaya')
                }),
                h('a.' + S + '-maplink', { href: '#' }, both('افتح في الخرائط', 'Open in Maps'))
              ),
              h(
                'section.' + S + '-branches',
                { 'aria-labelledby': S + '-branches-title' },
                h('h3.' + S + '-small', { id: S + '-branches-title' }, both('فروعنا', 'Our branches')),
                h(
                  'ul',
                  BRANCHES.map(function (b) {
                    return h('li', h('strong', b[0]), h('span', b[1]));
                  })
                )
              )
            ),
            h(
              'section.' + S + '-card',
              { 'aria-labelledby': S + '-form-title' },
              h('h2.' + S + '-sub', { id: S + '-form-title' }, both('أرسل لنا رسالة', 'Send us a message')),
              h(
                'p.' + S + '-note',
                both('الحقول المطلوبة مكتوب بجانبها «مطلوب».', 'Fields that must be filled say «Required».')
              ),
              h(
                'form.' + S + '-form',
                { novalidate: '' },
                h(
                  'div.' + S + '-pair',
                  field(S, {
                    id: 'name',
                    label: both('الاسم الكامل', 'Full name'),
                    req: true,
                    value: both('سارة العتيبي', 'Sarah Al-Otaibi'),
                    attrs: { type: 'text', autocomplete: 'name' }
                  }),
                  field(S, {
                    id: 'email',
                    label: both('البريد الإلكتروني', 'Email'),
                    req: true,
                    value: 'sara.otaibi@',
                    error: both(
                      'اكتب البريد كاملًا، مثل name@example.com',
                      'Write the whole email, like name@example.com'
                    ),
                    attrs: { type: 'email', dir: 'ltr', autocomplete: 'email' }
                  })
                ),
                h(
                  'div.' + S + '-pair',
                  field(S, {
                    id: 'mobile',
                    label: both('رقم الجوال', 'Mobile number'),
                    hint: both(
                      '10 أرقام تبدأ بـ 05، لنتصل بك إن احتجنا',
                      '10 digits starting with 05, in case we need to call'
                    ),
                    attrs: {
                      type: 'tel',
                      dir: 'ltr',
                      inputmode: 'numeric',
                      autocomplete: 'tel',
                      placeholder: '05xxxxxxxx'
                    }
                  }),
                  field(S, {
                    id: 'subject',
                    label: both('الموضوع', 'Subject'),
                    req: true,
                    empty: true,
                    picked: 1,
                    options: [
                      both('اختر الموضوع', 'Choose a subject'),
                      both('استفسار عام', 'General question'),
                      both('طلب عرض سعر', 'Asking for a quote'),
                      both('دعم بعد التسليم', 'Help after handover'),
                      both('شراكات وتوظيف', 'Partnerships and jobs')
                    ]
                  })
                ),
                field(S, {
                  id: 'message',
                  label: both('رسالتك', 'Your message'),
                  req: true,
                  area: true,
                  hint: both(
                    'اكتب ما تحتاجه باختصار؛ 1000 حرف على الأكثر.',
                    'Say briefly what you need; 1,000 characters at most.'
                  ),
                  value: both(
                    'نرغب في تصميم مكتب إداري بمساحة 220 م² في حي الملقا، ونودّ معرفة المدة التقريبية للتنفيذ.',
                    'We would like an office of 220 m² designed in Al Malqa, and want to know roughly how long it takes.'
                  ),
                  after: h(
                    'p.' + S + '-count',
                    { 'aria-live': 'polite' },
                    both('86 من 1000 حرف', '96 of 1,000 characters')
                  )
                }),
                h(
                  'div.' + S + '-send',
                  h('button.' + S + '-go', { type: 'submit' }, both('إرسال الرسالة', 'Send the message')),
                  h(
                    'p.' + S + '-privacy',
                    both('نستخدم بياناتك للرد عليك فقط. ', 'We use your details only to answer you. '),
                    h('a', { href: '#' }, both('سياسة الخصوصية', 'Privacy policy'))
                  )
                )
              )
            )
          ),
          h(
            'section.' + S + '-faq',
            { 'aria-labelledby': S + '-faq-title' },
            h(
              'h2.' + S + '-sub',
              { id: S + '-faq-title' },
              both('أسئلة شائعة قبل أن تكتب', 'Common questions before you write')
            ),
            QUESTIONS.map(function (q, i) {
              return h('details.' + S + '-q', i ? {} : { open: '' }, h('summary', q[0]), h('p', q[1]));
            })
          )
        ),
        css:
          rules(S, [
            '&' + BASE,
            '&-head { display: grid; gap: var(--space-1); }',
            '&-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }',
            '&-lead { margin: 0; color: var(--color-muted-text); }',
            '&-body { display: grid; gap: var(--space-5); min-inline-size: 0; }',
            '&-sub { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }',
            '&-small { margin: 0; font-size: var(--font-size-base); }',
            '&-info { display: grid; gap: var(--space-3); align-content: start; min-inline-size: 0; }',
            '&-ways { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-ways li + li { border-block-start: 1px solid var(--color-border); }',
            '&-way, &-hours { display: flex; align-items: center; gap: var(--space-3); min-block-size: 60px; padding: var(--space-2) var(--space-4); color: inherit; text-decoration: none; }',
            '&-way:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: -2px; border-radius: var(--radius-lg); }',
            '&-icon { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }',
            '&-what { flex: 1; min-inline-size: 0; margin: 0; display: grid; }',
            '&-name { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-value { justify-self: start; font-weight: 600; overflow-wrap: anywhere; }',
            '&-arrow { flex: none; color: var(--color-muted-text); font-size: var(--font-size-lg); }',
            '&-hours { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); flex-wrap: wrap; }',
            '&-open { justify-self: start; margin-block-start: var(--space-1); display: inline-flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 14%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }',
            '&-open::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-success); }',
            '&-place, &-branches { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-address { display: grid; gap: var(--space-1); font-style: normal; }',
            '&-short { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }',
            '&-map { display: grid; place-items: center; block-size: 136px; border-radius: var(--radius-md); border: 1px solid var(--color-border); background-color: color-mix(in srgb, var(--color-primary) 5%, var(--color-background)); background-image: linear-gradient(90deg, transparent 58%, color-mix(in srgb, var(--color-on-surface) 14%, transparent) 58% 62%, transparent 62%), linear-gradient(0deg, transparent 38%, color-mix(in srgb, var(--color-on-surface) 14%, transparent) 38% 43%, transparent 43%), repeating-linear-gradient(90deg, transparent 0 27px, color-mix(in srgb, var(--color-on-surface) 6%, transparent) 27px 28px), repeating-linear-gradient(0deg, transparent 0 27px, color-mix(in srgb, var(--color-on-surface) 6%, transparent) 27px 28px); }',
            '&-map::before { content: ""; inline-size: 22px; block-size: 22px; border-radius: var(--radius-full) var(--radius-full) var(--radius-full) 0; transform: rotate(-45deg); background: var(--color-primary); box-shadow: 0 0 0 6px color-mix(in srgb, var(--color-primary) 22%, transparent); }',
            '&-maplink { justify-self: start; display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 600; }',
            '&-branches ul { list-style: none; margin: 0; padding: 0; display: grid; }',
            '&-branches li { display: grid; padding-block: var(--space-2); }',
            '&-branches li + li { border-block-start: 1px solid var(--color-border); }',
            '&-branches li span { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-card { display: grid; gap: var(--space-3); align-content: start; min-inline-size: 0; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-note { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-form { display: grid; gap: var(--space-4); }',
            '&-pair { display: grid; align-items: start; gap: var(--space-4); }',
            '&-count { margin: 0; justify-self: end; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }',
            '&-send { display: grid; gap: var(--space-2); padding-block-start: var(--space-2); }',
            '&-go { min-block-size: 48px; padding-inline: var(--space-6); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }',
            '&-privacy { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-privacy a { color: var(--color-accent-text); }',
            '&-faq { display: grid; gap: var(--space-2); }',
            '&-q { padding-inline: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-q summary { min-block-size: 52px; display: flex; align-items: center; font-weight: 600; cursor: pointer; }',
            '&-q p { margin: 0; padding-block-end: var(--space-4); color: var(--color-muted-text); }'
          ]) +
          fieldCss(S) +
          media(S, [
            '& { padding: var(--space-7) var(--space-6); grid-template-columns: minmax(0, 1120px); justify-content: center; gap: var(--space-6); }',
            '&-title { font-size: var(--font-size-3xl); }',
            '&-body { grid-template-columns: minmax(0, 1fr) 340px; align-items: start; gap: var(--space-6); }',
            '&-card { grid-column: 1; grid-row: 1; padding: var(--space-6); gap: var(--space-4); }',
            '&-info { grid-column: 2; grid-row: 1; }',
            '&-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
            '&-send { grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--space-4); }',
            '&-faq { grid-template-columns: minmax(0, 760px); }'
          ])
      },
      {
        id: 'request',
        name: both('طلب مفصّل في مجموعات', 'A request in titled groups'),
        fit: both(
          'لطلب عرض سعر أو بدء مشروع يحتاج تفاصيل كثيرة',
          'For a quote request or a new project that needs many details'
        ),
        layout: both(
          [
            'في الأعلى العنوان وسطر يقول ما الذي سيصلك ومتى، ثم «نحو 4 دقائق» وأن الحقول المطلوبة مكتوب بجانبها «مطلوب».',
            'الطلب في صفحة واحدة مجموعاتٍ مرقّمة، كل مجموعة بطاقة بعنوان: ١ الخدمة (بطاقات اختيار، المختارة مسبقًا حين يأتي الزائر من صفحة خدمة بإطار الأساسي وعلامة ✓)، ٢ تفاصيل المشروع (النوع، المدينة، المساحة بوحدة م²، وصف قصير)، ٣ الميزانية بالريال نطاقاتٍ في بطاقات اختيار من عمودين وتاريخ البدء.',
            '٤ بيانات التواصل (الاسم، الجوال 05xxxxxxxx، البريد) وطريقة التواصل المفضّلة أزرارًا متجاورة (اتصال، واتساب، بريد)؛ ٥ المرفقات: مساحة إفلات بإطار متقطّع وحدودها مكتوبة (PDF أو صورة، حتى 10 ميجابايت، 5 ملفات)، وصف لكل ملف مرفوع بحجمه و«تم الرفع» وزر «إزالة»، وحقل رابط للملفات (اختياري)؛ ثم الموافقة على سياسة الخصوصية بمربع اختيار.',
            'الحقل الخاطئ (هنا الجوال) بإطار أعرض بلون الخطر وخط عند بدايته، ورسالته تحته بعلامة «!» وكلمات؛ كل حقل بعنوانه و«مطلوب» أو «اختياري» وسطر مساعدة عند الحاجة.',
            'بعد المجموعات بطاقة «ملخص طلبك»: ما اختير حتى الآن، ثم زر «إرسال الطلب» بعرض البطاقة و«مجاني ودون التزام»، ثم «ماذا يحدث بعد الإرسال» ثلاث خطوات مرقّمة، ثم رابط «تفضّل الحديث؟ احجز مكالمة».',
            'من 768px: عمودان بعرض أقصاه 1120px في الوسط؛ المجموعات في العمود الرئيسي، والملخص في عمود بعرض 320px عند النهاية يبقى ظاهرًا (لاصق) أثناء التمرير؛ مجموعات الحقول القصيرة في عمودين.'
          ],
          [
            'At the top the title and a line saying what you will get and when, then «About 4 minutes» and that fields to fill say «Required».',
            'The request on one page in numbered groups, each a card with a title: 1 The service (choice cards; the one already picked when the visitor came from a service page has a primary border and a ✓), 2 Project details (type, city, area with an m² unit, a short description), 3 A budget in SAR as ranges on choice cards in two columns, and the start date.',
            '4 Contact details (name, mobile 05xxxxxxxx, email) and the preferred way to be reached as keys side by side (call, WhatsApp, email); 5 Attachments: a drop area with a dashed border and its limits in words (PDF or an image, up to 10 MB, 5 files), a row for each uploaded file with its size, «Uploaded» and a «Remove» key, and a link-to-files field (optional); then agreeing to the privacy policy with a checkbox.',
            'A wrong field (here the mobile) has a thicker border in the danger colour and a bar at its start, with its message under it marked «!» in words; every field has its label, «Required» or «Optional», and a hint line where one helps.',
            'After the groups a «Your request» card: what has been chosen so far, then a «Send the request» key across the card and «Free, with no commitment», then «What happens after you send» in three numbered steps, then a «Prefer to talk? Book a call» link.',
            'From 768px: two columns at most 1120px wide, centred; the groups in the main column and the summary in a 320px column at the end that stays in view (sticky) while scrolling; short fields side by side in two columns.'
          ]
        ),
        icons: ['pt-ctrequest-dropicon'],
        tree: h(
          'main.' + R,
          h(
            'header.' + R + '-head',
            h('h1.' + R + '-title', both('اطلب عرض سعر', 'Ask for a quote')),
            h(
              'p.' + R + '-lead',
              both(
                'أخبرنا عن مشروعك، ونرسل لك عرضًا مفصّلًا بالتكلفة والمدة خلال يومي عمل.',
                'Tell us about your project, and we send you a detailed quote with the cost and the timeline within two working days.'
              )
            ),
            h(
              'p.' + R + '-meta',
              both(
                'نحو 4 دقائق · الحقول المطلوبة مكتوب بجانبها «مطلوب»',
                'About 4 minutes · fields to fill say «Required»'
              )
            )
          ),
          h(
            'div.' + R + '-body',
            h(
              'form.' + R + '-form',
              { id: R + '-form', novalidate: '' },
              h(
                'fieldset.' + R + '-group.' + R + '-service',
                h('legend', h('span.' + R + '-n', '1'), both('الخدمة', 'The service')),
                h(
                  'div.' + R + '-services',
                  SERVICES.map(function (s, i) {
                    return h(
                      'label.' + R + '-option',
                      h(
                        'input',
                        i ? { type: 'radio', name: 'service' } : { type: 'radio', name: 'service', checked: '' }
                      ),
                      h('span.' + R + '-optext', h('strong', s[0]), h('span', s[1]))
                    );
                  })
                ),
                h(
                  'p.' + R + '-hint',
                  both(
                    'اخترتها من صفحة «التصميم الداخلي»، ويمكنك تغييرها.',
                    'Picked from the «Interior design» page; you can change it.'
                  )
                )
              ),
              h(
                'fieldset.' + R + '-group.' + R + '-project',
                h('legend', h('span.' + R + '-n', '2'), both('تفاصيل المشروع', 'Project details')),
                h(
                  'div.' + R + '-pair',
                  field(R, {
                    id: 'kind',
                    label: both('نوع المشروع', 'Project type'),
                    req: true,
                    picked: 1,
                    options: [
                      both('شقة سكنية', 'Apartment'),
                      both('فيلا سكنية', 'Villa'),
                      both('مكتب إداري', 'Office'),
                      both('محل تجاري', 'Shop'),
                      both('مطعم أو مقهى', 'Restaurant or café')
                    ]
                  }),
                  field(R, {
                    id: 'city',
                    label: both('المدينة', 'City'),
                    req: true,
                    picked: 0,
                    options: [
                      both('الرياض', 'Riyadh'),
                      both('جدة', 'Jeddah'),
                      both('الدمام', 'Dammam'),
                      both('الخبر', 'Khobar'),
                      both('مدينة أخرى', 'Another city')
                    ]
                  })
                ),
                field(R, {
                  id: 'area',
                  label: both('المساحة التقريبية', 'Rough area'),
                  req: true,
                  unit: both('م²', 'm²'),
                  value: '350',
                  hint: both('مساحة البناء، بالأرقام', 'The built area, in numbers'),
                  attrs: { type: 'text', inputmode: 'numeric', dir: 'ltr' }
                }),
                field(R, {
                  id: 'about',
                  label: both('وصف قصير', 'A short description'),
                  area: true,
                  hint: both(
                    'الأدوار، والطراز الذي تحبه، وما يهمك أكثر.',
                    'The floors, the style you like, and what matters most to you.'
                  ),
                  value: both(
                    'فيلا من دورين وملحق في حي الياسمين، نريد طرازًا معاصرًا دافئًا مع مجلس رجال منفصل.',
                    'A two-floor villa with an annex in Al Yasmin; we want a warm contemporary style with a separate majlis.'
                  )
                })
              ),
              h(
                'fieldset.' + R + '-group.' + R + '-budget',
                h('legend', h('span.' + R + '-n', '3'), both('الميزانية والموعد', 'Budget and timing')),
                h(
                  'fieldset.' + R + '-inner',
                  h(
                    'legend.' + R + '-label',
                    h('span', both('الميزانية التقريبية', 'Rough budget')),
                    h('span.' + R + '-req', both('مطلوب', 'Required'))
                  ),
                  h(
                    'p.' + R + '-hint',
                    both(
                      'تساعدنا على اقتراح ما يناسب، ولا تُلزمك بشيء.',
                      'It helps us suggest what fits, and binds you to nothing.'
                    )
                  ),
                  h(
                    'div.' + R + '-budgets',
                    BUDGETS.map(function (b, i) {
                      return h(
                        'label.' + R + '-option',
                        h(
                          'input',
                          i === 2 ? { type: 'radio', name: 'budget', checked: '' } : { type: 'radio', name: 'budget' }
                        ),
                        h('span.' + R + '-optext', h('strong', b))
                      );
                    })
                  )
                ),
                field(R, {
                  id: 'start',
                  label: both('تاريخ البدء المطلوب', 'Wanted start date'),
                  value: '2027-02-01',
                  hint: both('ما زلت غير متأكد؟ اتركه فارغًا.', 'Not sure yet? Leave it empty.'),
                  attrs: { type: 'date' }
                })
              ),
              h(
                'fieldset.' + R + '-group.' + R + '-contact',
                h('legend', h('span.' + R + '-n', '4'), both('بيانات التواصل', 'Your contact details')),
                field(R, {
                  id: 'name',
                  label: both('الاسم الكامل', 'Full name'),
                  req: true,
                  value: both('عبدالرحمن الشهري', 'Abdulrahman Al-Shehri'),
                  attrs: { type: 'text', autocomplete: 'name' }
                }),
                h(
                  'div.' + R + '-pair',
                  field(R, {
                    id: 'mobile',
                    label: both('رقم الجوال', 'Mobile number'),
                    req: true,
                    value: '055123',
                    hint: both('10 أرقام تبدأ بـ 05', '10 digits starting with 05'),
                    error: both(
                      'الرقم ناقص: اكتب 10 أرقام تبدأ بـ 05',
                      'The number is short: write 10 digits starting with 05'
                    ),
                    attrs: {
                      type: 'tel',
                      dir: 'ltr',
                      inputmode: 'numeric',
                      autocomplete: 'tel',
                      placeholder: '05xxxxxxxx'
                    }
                  }),
                  field(R, {
                    id: 'email',
                    label: both('البريد الإلكتروني', 'Email'),
                    req: true,
                    value: 'a.alshehri@gmail.com',
                    attrs: { type: 'email', dir: 'ltr', autocomplete: 'email' }
                  })
                ),
                h(
                  'fieldset.' + R + '-inner',
                  h(
                    'legend.' + R + '-label',
                    h('span', both('كيف تفضّل أن نتواصل معك؟', 'How would you like us to reach you?'))
                  ),
                  h(
                    'div.' + R + '-reach',
                    REACH.map(function (r, i) {
                      return h(
                        'label.' + R + '-seg',
                        h(
                          'input',
                          i === 1 ? { type: 'radio', name: 'reach', checked: '' } : { type: 'radio', name: 'reach' }
                        ),
                        h('span', r)
                      );
                    })
                  )
                )
              ),
              h(
                'fieldset.' + R + '-group.' + R + '-attach',
                h('legend', h('span.' + R + '-n', '5'), both('المرفقات', 'Attachments')),
                h(
                  'div.' + R + '-drop',
                  h('span.' + R + '-dropicon', { 'aria-hidden': 'true' }, '↑'),
                  h(
                    'p',
                    both('اسحب المخططات أو الصور إلى هنا، أو ', 'Drag drawings or pictures here, or '),
                    h('label.' + R + '-pick', { for: R + '-files' }, both('اختر ملفات', 'choose files')),
                    h('input.' + R + '-sr', {
                      id: R + '-files',
                      type: 'file',
                      multiple: '',
                      accept: '.pdf,image/*',
                      'aria-describedby': R + '-limits'
                    })
                  ),
                  h(
                    'p.' + R + '-hint',
                    { id: R + '-limits' },
                    both(
                      'PDF أو صورة، حتى 10 ميجابايت للملف، 5 ملفات على الأكثر · اختياري',
                      'PDF or an image, up to 10 MB each, 5 files at most · optional'
                    )
                  )
                ),
                h(
                  'ul.' + R + '-files',
                  h(
                    'li',
                    h('span.' + R + '-type', { 'aria-hidden': 'true' }, 'PDF'),
                    h(
                      'span.' + R + '-file',
                      h('span', both('مخطط-الدور-الأرضي.pdf', 'ground-floor-plan.pdf')),
                      h('span', both('2.4 ميجابايت · تم الرفع ✓', '2.4 MB · Uploaded ✓'))
                    ),
                    h(
                      'button.' + R + '-remove',
                      {
                        type: 'button',
                        'aria-label': both('إزالة مخطط-الدور-الأرضي.pdf', 'Remove ground-floor-plan.pdf')
                      },
                      both('إزالة', 'Remove')
                    )
                  ),
                  h(
                    'li',
                    h('span.' + R + '-type', { 'aria-hidden': 'true' }, 'JPG'),
                    h(
                      'span.' + R + '-file',
                      h('span', both('صورة-المجلس.jpg', 'majlis-photo.jpg')),
                      h('span', both('1.1 ميجابايت · تم الرفع ✓', '1.1 MB · Uploaded ✓'))
                    ),
                    h(
                      'button.' + R + '-remove',
                      { type: 'button', 'aria-label': both('إزالة صورة-المجلس.jpg', 'Remove majlis-photo.jpg') },
                      both('إزالة', 'Remove')
                    )
                  )
                ),
                field(R, {
                  id: 'link',
                  label: both('أو رابط للملفات', 'Or a link to the files'),
                  hint: both('من Google Drive أو Dropbox أو غيرهما', 'From Google Drive, Dropbox or the like'),
                  attrs: { type: 'url', dir: 'ltr', placeholder: 'https://' }
                })
              ),
              h(
                'div.' + R + '-consent',
                h(
                  'label',
                  h('input', { type: 'checkbox', name: 'consent', required: '', checked: '' }),
                  h(
                    'span',
                    both('أوافق على ', 'I agree to the '),
                    h('a', { href: '#' }, both('سياسة الخصوصية', 'privacy policy')),
                    both(
                      ' واستخدام بياناتي للتواصل بخصوص هذا الطلب. ',
                      ' and to my details being used to reach me about this request. '
                    ),
                    h('span.' + R + '-req', both('مطلوب', 'Required'))
                  )
                )
              )
            ),
            h(
              'aside.' + R + '-side',
              { 'aria-labelledby': R + '-sum-title' },
              h(
                'div.' + R + '-sum',
                h('h2.' + R + '-sub', { id: R + '-sum-title' }, both('ملخص طلبك', 'Your request')),
                h(
                  'dl',
                  h('div', h('dt', both('الخدمة', 'Service')), h('dd', both('تصميم داخلي', 'Interior design'))),
                  h(
                    'div',
                    h('dt', both('المشروع', 'Project')),
                    h('dd', both('فيلا · الرياض · 350 م²', 'Villa · Riyadh · 350 m²'))
                  ),
                  h('div', h('dt', both('الميزانية', 'Budget')), h('dd', both('150 – 400 ألف ﷼', 'SAR 150k – 400k'))),
                  h('div', h('dt', both('البدء', 'Start')), h('dd', both('1 فبراير 2027', '1 Feb 2027'))),
                  h('div', h('dt', both('المرفقات', 'Files')), h('dd', both('ملفان', '2 files')))
                ),
                h(
                  'button.' + R + '-go',
                  { type: 'submit', form: R + '-form' },
                  both('إرسال الطلب', 'Send the request')
                ),
                h('p.' + R + '-free', both('مجاني ودون أي التزام', 'Free, with no commitment'))
              ),
              h(
                'section.' + R + '-next',
                { 'aria-labelledby': R + '-next-title' },
                h('h3', { id: R + '-next-title' }, both('ماذا يحدث بعد الإرسال؟', 'What happens after you send?')),
                h(
                  'ol',
                  NEXT.map(function (n) {
                    return h('li', n);
                  })
                ),
                h(
                  'p.' + R + '-talk',
                  both('تفضّل الحديث؟ ', 'Prefer to talk? '),
                  h('a', { href: '#' }, both('احجز مكالمة 15 دقيقة', 'Book a 15-minute call'))
                )
              )
            )
          )
        ),
        css:
          rules(R, [
            '&' + BASE,
            '&-head { display: grid; gap: var(--space-2); }',
            '&-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }',
            '&-lead { margin: 0; color: var(--color-muted-text); }',
            '&-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-body { display: grid; gap: var(--space-5); min-inline-size: 0; }',
            '&-form { display: grid; gap: var(--space-4); min-inline-size: 0; }',
            '&-group { display: grid; gap: var(--space-4); min-inline-size: 0; margin: 0; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-group > legend { float: inline-start; inline-size: 100%; display: flex; align-items: center; gap: var(--space-2); padding: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 700; }',
            '&-group > legend + * { clear: both; }',
            '&-n { display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-family: var(--font-numerals); }',
            '&-inner { display: grid; gap: var(--space-2); min-inline-size: 0; margin: 0; padding: 0; border: 0; }',
            '&-inner > legend { padding: 0; margin-block-end: var(--space-1); }',
            '&-services, &-budgets { display: grid; gap: var(--space-2); }',
            '&-option { display: flex; align-items: flex-start; gap: var(--space-3); min-block-size: 48px; padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); cursor: pointer; }',
            '&-option input { flex: none; margin: 0; margin-block-start: 0.3em; accent-color: var(--color-primary); }',
            '&-option:has(input:checked) { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
            '&-optext { display: grid; min-inline-size: 0; }',
            '&-optext span { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-pair { display: grid; align-items: start; gap: var(--space-4); min-inline-size: 0; }',
            '&-unit input { font-family: var(--font-numerals); }',
            '&-reach { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); overflow: hidden; }',
            '&-seg { position: relative; display: grid; place-items: center; min-block-size: 44px; padding-inline: var(--space-1); text-align: center; font-size: var(--font-size-sm); font-weight: 600; cursor: pointer; }',
            '&-seg + &-seg { border-inline-start: 1px solid var(--color-control-border); }',
            '&-seg input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }',
            '&-seg:has(input:checked) { background: var(--color-primary); color: var(--color-on-primary); }',
            '&-seg:has(input:checked) span::before { content: "✓ "; }',
            '&-seg:has(input:focus-visible) { outline: 2px solid var(--color-focus-ring); outline-offset: -4px; }',
            '&-drop { display: grid; justify-items: center; gap: var(--space-1); padding: var(--space-5) var(--space-4); border: 2px dashed var(--color-control-border); border-radius: var(--radius-lg); background: var(--color-background); text-align: center; }',
            '&-drop p { margin: 0; }',
            '&-dropicon { display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }',
            '&-pick { color: var(--color-accent-text); font-weight: 700; text-decoration: underline; cursor: pointer; }',
            '&-files { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }',
            '&-files li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
            '&-type { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-secondary) 14%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }',
            '&-file { flex: 1; min-inline-size: 0; display: grid; }',
            '&-file span:first-child { font-weight: 600; overflow-wrap: anywhere; }',
            '&-file span + span { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-remove { flex: none; min-block-size: 44px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; text-decoration: underline; cursor: pointer; }',
            '&-consent { padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }',
            '&-consent label { display: flex; align-items: flex-start; gap: var(--space-3); }',
            '&-consent input { flex: none; inline-size: 20px; block-size: 20px; margin: 0; margin-block-start: 0.2em; accent-color: var(--color-primary); }',
            '&-consent a { color: var(--color-accent-text); }',
            '&-side { display: grid; gap: var(--space-4); align-content: start; min-inline-size: 0; }',
            '&-sum { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }',
            '&-sub { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }',
            '&-sum dl { margin: 0; display: grid; gap: var(--space-2); }',
            '&-sum dl div { display: flex; justify-content: space-between; gap: var(--space-3); }',
            '&-sum dt { color: var(--color-muted-text); }',
            '&-sum dd { margin: 0; font-weight: 600; text-align: end; font-family: var(--font-numerals); }',
            '&-go { min-block-size: 48px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }',
            '&-free { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-next { display: grid; gap: var(--space-2); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-next h3 { margin: 0; font-size: var(--font-size-base); }',
            '&-next ol { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-2); font-size: var(--font-size-sm); }',
            '&-talk { margin: 0; padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); }',
            '&-talk a { color: var(--color-accent-text); font-weight: 600; }'
          ]) +
          fieldCss(R) +
          srCss(R) +
          media(R, [
            '& { padding: var(--space-7) var(--space-6); grid-template-columns: minmax(0, 1120px); justify-content: center; gap: var(--space-6); }',
            '&-title { font-size: var(--font-size-3xl); }',
            '&-body { grid-template-columns: minmax(0, 1fr) 320px; align-items: start; gap: var(--space-6); }',
            '&-group { padding: var(--space-5); }',
            '&-pair, &-budgets { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
            '&-services { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
            '&-option { flex-direction: column; gap: var(--space-2); }',
            '&-budgets &-option { flex-direction: row; align-items: center; }',
            '&-side { position: sticky; inset-block-start: var(--space-5); }'
          ])
      },
      {
        id: 'choice',
        name: both('طريقان: رسالة أو معاينة', 'Two paths: a message or a viewing'),
        fit: both('للتواصل مع معلن عقار أو حجز معاينة له', 'For reaching a property advertiser or booking a viewing'),
        layout: both(
          [
            'في الأعلى رابط «العودة إلى الإعلان» والعنوان، ثم ملخص صغير للعقار في بطاقة: صورة مربعة في البداية، ثم النوع والسعر بخط عريض والحي ورقم الإعلان، والمعلن بشارة «موثّق ✓».',
            'ثم «ماذا تريد؟» اختيار بين طريقين في بطاقتين متجاورتين (زرا اختيار): «إرسال رسالة» و«حجز معاينة»، المختارة بإطار الأساسي وعلامة ✓؛ وتحته حقول الطريق المختار فقط.',
            'الرسالة: نص جاهز يمكن تعديله («هل العقار ما زال متاحًا؟») وطريقة التواصل المفضّلة (اتصال أو واتساب). المعاينة: «في الموقع» أو «مكالمة فيديو»، ثم أيام أسبوع في شبكة من 7 خانات مع «الأسبوع القادم» (المحجوز بكلمة «محجوز» والمتاح فقط يُضغط)، ثم الأوقات رقائق في صفوف تلتفّ.',
            'ثم «بياناتك»: الاسم والجوال 05xxxxxxxx، والحقل الخاطئ بإطار أعرض بلون الخطر ورسالته تحته بعلامة «!» وكلمات؛ كل حقل بعنوانه و«مطلوب» أو «اختياري».',
            'ثم مربع تحذير بخلفية خفيفة من لون التحذير وكلمة «تنبيه:» في أوله: «لا تحوّل أي مبلغ قبل معاينة العقار وتوقيع العقد».',
            'في الأسفل زر الإرسال بعرض العمود، وتحته وقت الرد المتوقع («يرد المعلن عادةً خلال ساعتين») وما يحدث بعده.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 640px، والصورة في الملخص أكبر.'
          ],
          [
            'At the top a «Back to the listing» link and the title, then a small summary of the property in a card: a square photo at the start, then the type and the price in bold, the district and the ad number, and the advertiser with a «Verified ✓» chip.',
            "Then «What would you like to do?»: a choice between two paths on two side-by-side cards (radio buttons): «Send a message» and «Book a viewing», the chosen one with a primary border and a ✓; under it only the chosen path's fields.",
            'The message: a ready text that can be edited («Is the property still available?») and the preferred way to be reached (call or WhatsApp). The viewing: «In person» or «Video call», then the days of a week in a 7-cell grid with «Next week» (booked days say «Booked», only open ones can be tapped), then the times as chips in rows that wrap.',
            'Then «Your details»: name and mobile 05xxxxxxxx; a wrong field has a thicker border in the danger colour and its message under it marked «!» in words; every field has its label and «Required» or «Optional».',
            'Then a warning box on a light tint of the warning colour starting with the word «Warning:»: «Do not transfer any money before viewing the property and signing the contract».',
            'At the foot the send key across the column, with the expected reply time under it («The advertiser usually replies within 2 hours») and what happens next.',
            'From 768px: one centred column at most 640px wide, and a larger photo in the summary.'
          ]
        ),
        tree: h(
          'main.' + C,
          h(
            'a.' + C + '-back',
            { href: '#' },
            h('span', { 'aria-hidden': 'true' }, '‹'),
            both('العودة إلى الإعلان', 'Back to the listing')
          ),
          h('h1.' + C + '-title', both('تواصل مع المعلن', 'Contact the advertiser')),
          h(
            'article.' + C + '-ad',
            h('div.' + C + '-photo', {
              role: 'img',
              'aria-label': both('صورة الصالة في الشقة', 'Photo of the living room')
            }),
            h(
              'div.' + C + '-facts',
              h('h2.' + C + '-kind', both('شقة للإيجار · 3 غرف', 'Apartment for rent · 3 rooms')),
              h('p.' + C + '-price', both('65,000 ﷼ ', 'SAR 65,000 '), h('span', both('سنويًا', 'a year'))),
              h('p.' + C + '-where', both('حي النرجس، الرياض', 'Al Narjis, Riyadh')),
              h('p.' + C + '-adno', both('رقم الإعلان 48213', 'Ad no. 48213')),
              h(
                'p.' + C + '-who',
                both('مكتب دار الإتقان العقاري ', 'Dar Al Itqan Real Estate '),
                h('span.' + C + '-verified', both('موثّق ✓', 'Verified ✓'))
              )
            )
          ),
          h(
            'form.' + C + '-form',
            { novalidate: '' },
            h(
              'fieldset.' + C + '-paths',
              h('legend.' + C + '-q', both('ماذا تريد؟', 'What would you like to do?')),
              h(
                'label.' + C + '-path',
                h('input', { type: 'radio', name: 'path', value: 'message', 'aria-controls': C + '-message' }),
                h('strong', both('إرسال رسالة', 'Send a message')),
                h('span', both('اسأل عن العقار وتفاصيله', 'Ask about the property'))
              ),
              h(
                'label.' + C + '-path',
                h('input', {
                  type: 'radio',
                  name: 'path',
                  value: 'viewing',
                  checked: '',
                  'aria-controls': C + '-viewing'
                }),
                h('strong', both('حجز معاينة', 'Book a viewing')),
                h('span', both('اختر يومًا ووقتًا يناسبك', 'Pick a day and a time'))
              )
            ),
            h(
              'section.' + C + '-panel',
              { id: C + '-message', hidden: '', 'aria-label': both('الرسالة', 'The message') },
              field(C, {
                id: 'text',
                label: both('نص الرسالة', 'Your message'),
                req: true,
                area: true,
                hint: both('نص جاهز، عدّله كما تريد', 'A ready text; change it as you like'),
                value: both(
                  'السلام عليكم، هل الشقة في حي النرجس (إعلان 48213) ما زالت متاحة؟',
                  'Hello, is the apartment in Al Narjis (ad 48213) still available?'
                )
              }),
              h(
                'fieldset.' + C + '-inner',
                h('legend.' + C + '-label', h('span', both('طريقة التواصل المفضّلة', 'Preferred way to be reached'))),
                h(
                  'div.' + C + '-chips',
                  h(
                    'label.' + C + '-chip',
                    h('input', { type: 'radio', name: 'reach' }),
                    h('span', both('اتصال', 'A call'))
                  ),
                  h(
                    'label.' + C + '-chip',
                    h('input', { type: 'radio', name: 'reach', checked: '' }),
                    h('span', both('واتساب', 'WhatsApp'))
                  )
                )
              )
            ),
            h(
              'section.' + C + '-panel',
              { id: C + '-viewing', 'aria-label': both('المعاينة', 'The viewing') },
              h(
                'fieldset.' + C + '-inner',
                h(
                  'legend.' + C + '-label',
                  h('span', both('نوع المعاينة', 'Kind of viewing')),
                  h('span.' + C + '-req', both('مطلوب', 'Required'))
                ),
                h(
                  'div.' + C + '-chips',
                  h(
                    'label.' + C + '-chip',
                    h('input', { type: 'radio', name: 'how', checked: '' }),
                    h('span', both('في الموقع', 'In person'))
                  ),
                  h(
                    'label.' + C + '-chip',
                    h('input', { type: 'radio', name: 'how' }),
                    h('span', both('مكالمة فيديو', 'Video call'))
                  )
                )
              ),
              h(
                'fieldset.' + C + '-inner',
                h(
                  'legend.' + C + '-label',
                  h('span', both('اليوم', 'Day')),
                  h('span.' + C + '-req', both('مطلوب', 'Required'))
                ),
                h(
                  'div.' + C + '-weekhead',
                  h(
                    'p.' + C + '-hint',
                    both(
                      'يتيح المعلن مواعيد لأسبوعين؛ هذا الأسبوع 13 – 19 ديسمبر',
                      'The advertiser offers two weeks; this week is 13 – 19 Dec'
                    )
                  ),
                  h(
                    'button.' + C + '-week',
                    { type: 'button' },
                    both('الأسبوع القادم', 'Next week'),
                    h('span', { 'aria-hidden': 'true' }, ' ›')
                  )
                ),
                h(
                  'div.' + C + '-days',
                  DAYS.map(function (d) {
                    var shut = d[2] === 'full' || d[2] === 'off';
                    var a = { type: 'button', 'aria-label': dayLabel(d) };
                    if (shut) a.disabled = '';
                    else a['aria-pressed'] = d[2] === 'picked' ? 'true' : 'false';
                    return h(
                      'button.' + C + '-day' + (shut ? '.' + C + '-shut' : ''),
                      a,
                      h('span', d[0]),
                      h('strong', d[1]),
                      shut ? h('small', d[2] === 'full' ? both('محجوز', 'Booked') : both('مغلق', 'Closed')) : null
                    );
                  })
                )
              ),
              h(
                'fieldset.' + C + '-inner',
                h(
                  'legend.' + C + '-label',
                  h('span', both('الوقت يوم الثلاثاء 15 ديسمبر', 'Time on Tuesday 15 Dec')),
                  h('span.' + C + '-req', both('مطلوب', 'Required'))
                ),
                h(
                  'div.' + C + '-times',
                  TIMES.map(function (t) {
                    var a = { type: 'button' };
                    if (t[1] === 'full') {
                      a.disabled = '';
                      a['aria-label'] = both(t[0].ar + '، محجوز', t[0].en + ', booked');
                    } else a['aria-pressed'] = t[1] === 'picked' ? 'true' : 'false';
                    return h('button.' + C + '-time' + (t[1] === 'full' ? '.' + C + '-shut' : ''), a, t[0]);
                  })
                )
              )
            ),
            h(
              'fieldset.' + C + '-you',
              h('legend.' + C + '-q', both('بياناتك', 'Your details')),
              field(C, {
                id: 'name',
                label: both('الاسم', 'Name'),
                req: true,
                value: both('فيصل الدوسري', 'Faisal Al-Dosari'),
                attrs: { type: 'text', autocomplete: 'name' }
              }),
              field(C, {
                id: 'mobile',
                label: both('رقم الجوال', 'Mobile number'),
                req: true,
                value: '5501234567',
                hint: both('يصلك عليه تأكيد الموعد برسالة نصية', 'The booking is confirmed to it by text'),
                error: both('ابدأ الرقم بـ 05، مثل 0550123456', 'Start the number with 05, like 0550123456'),
                attrs: { type: 'tel', dir: 'ltr', inputmode: 'numeric', autocomplete: 'tel', placeholder: '05xxxxxxxx' }
              })
            ),
            h(
              'div.' + C + '-warn',
              { role: 'note' },
              h('span.' + C + '-warnicon', { 'aria-hidden': 'true' }, '!'),
              h(
                'p',
                h('strong', both('تنبيه: ', 'Warning: ')),
                both(
                  'لا تحوّل أي مبلغ قبل معاينة العقار وتوقيع العقد عبر منصة إيجار.',
                  'Do not transfer any money before viewing the property and signing the contract through Ejar.'
                )
              )
            ),
            h(
              'div.' + C + '-send',
              h('button.' + C + '-go', { type: 'submit' }, both('إرسال طلب المعاينة', 'Send the viewing request')),
              h(
                'p.' + C + '-reply',
                h('strong', both('يرد المعلن عادةً خلال ساعتين.', 'The advertiser usually replies within 2 hours.')),
                both(
                  ' يصلك التأكيد برسالة نصية، وتجد الطلب في «طلباتي».',
                  ' You get the confirmation by text, and the request is in «My requests».'
                )
              )
            )
          )
        ),
        css:
          rules(C, [
            '&' + BASE,
            '&-back { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; color: var(--color-accent-text); font-weight: 600; text-decoration: none; }',
            '&-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }',
            '&-ad { display: flex; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-photo { flex: none; inline-size: 96px; block-size: 96px; border-radius: var(--radius-md); background: linear-gradient(160deg, color-mix(in srgb, var(--color-primary) 30%, var(--color-surface)) 0 45%, color-mix(in srgb, var(--color-secondary) 22%, var(--color-surface)) 45% 70%, color-mix(in srgb, var(--color-neutral-500) 30%, var(--color-surface)) 70%); }',
            '&-facts { display: grid; align-content: start; gap: 2px; min-inline-size: 0; }',
            '&-facts p { margin: 0; }',
            '&-kind { margin: 0; font-size: var(--font-size-base); }',
            '&-price { font-size: var(--font-size-lg); font-weight: 700; font-family: var(--font-numerals); }',
            '&-price span { font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }',
            '&-where, &-adno { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-adno { font-family: var(--font-numerals); }',
            '&-who { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); font-weight: 600; }',
            '&-verified { padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 14%, var(--color-surface)); font-size: var(--font-size-sm); }',
            '&-form { display: grid; gap: var(--space-5); min-inline-size: 0; }',
            '&-paths, &-you, &-inner { display: grid; gap: var(--space-3); min-inline-size: 0; margin: 0; padding: 0; border: 0; }',
            '&-paths { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
            '&-paths > legend { grid-column: 1 / -1; }',
            '&-q { padding: 0; margin-block-end: var(--space-3); font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 700; }',
            '&-path { position: relative; display: grid; align-content: start; gap: var(--space-1); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); cursor: pointer; }',
            '&-path input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }',
            '&-path span { font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-path:has(input:checked) { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }',
            '&-path:has(input:checked) strong::after { content: " ✓"; color: var(--color-accent-text); }',
            '&-path:has(input:focus-visible) { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
            '&-panel { display: grid; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
            '&-panel[hidden] { display: none; }',
            '&-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
            '&-chip { position: relative; display: inline-flex; align-items: center; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-background); font-weight: 600; cursor: pointer; }',
            '&-chip input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }',
            '&-chip:has(input:checked) { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
            '&-chip:has(input:checked) span::before { content: "✓ "; }',
            '&-chip:has(input:focus-visible) { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
            '&-weekhead { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
            '&-inner > legend { padding: 0; margin-block-end: var(--space-2); }',
            '&-week { flex: none; white-space: nowrap; min-block-size: 44px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; cursor: pointer; }',
            '&-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--space-1); }',
            '&-day { display: grid; justify-items: center; align-content: center; gap: 0; min-block-size: 64px; padding: var(--space-1) 0; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: inherit; font: inherit; font-size: var(--font-size-sm); cursor: pointer; }',
            '&-day strong { font-size: var(--font-size-base); font-family: var(--font-numerals); }',
            '&-day small { font-size: 0.7rem; }',
            '&-day[aria-pressed="true"], &-time[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }',
            '&-shut { border-style: dashed; border-color: var(--color-border); color: var(--color-muted-text); background: transparent; cursor: not-allowed; }',
            '&-time.&-shut { text-decoration: line-through; }',
            '&-times { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }',
            '&-time { min-block-size: 44px; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: inherit; font: inherit; font-family: var(--font-numerals); cursor: pointer; }',
            '&-day:focus-visible, &-time:focus-visible, &-week:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
            '&-warn { display: flex; gap: var(--space-3); padding: var(--space-3) var(--space-4); border: 1px solid color-mix(in srgb, var(--color-warning) 45%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-surface)); }',
            '&-warn p { margin: 0; }',
            '&-warnicon { flex: none; display: grid; place-items: center; inline-size: 24px; block-size: 24px; border-radius: var(--radius-full); background: var(--color-warning); color: var(--color-on-primary); font-weight: 700; }',
            '&-send { display: grid; gap: var(--space-2); }',
            '&-go { min-block-size: 52px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }',
            '&-reply { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }',
            '&-reply strong { color: var(--color-on-surface); }'
          ]) +
          fieldCss(C) +
          media(C, [
            '& { grid-template-columns: minmax(0, 640px); justify-content: center; padding: var(--space-7) var(--space-6); }',
            '&-title { font-size: var(--font-size-2xl); }',
            '&-ad { padding: var(--space-4); gap: var(--space-4); }',
            '&-photo { inline-size: 160px; block-size: 120px; }',
            '&-panel { padding: var(--space-5); }',
            '&-day { min-block-size: 72px; }',
            '&-times { grid-template-columns: repeat(6, minmax(0, 1fr)); }'
          ])
      }
    ]
  };
});

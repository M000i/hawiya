/*
 * Pattern «Questions and answers» (catalog plan, phase 3, batch 5, 2026-12-08): the questions people ask before they
 * write to you: a help page of its own, and the «common questions» section inside a contact page, a service page, a
 * course's or an event's page. Three forms: grouped disclosures with a search, topics with the answers shown in full,
 * a compact block for inside another page. Each form is its markup (a tree that js/core/patterns.js draws and writes
 * out), its CSS in the identity's variables and its layout in words. Small screens first; the second layout starts at
 * 768px.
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
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // A disclosure row: the question is the key, a plus that turns to a minus says whether it is open (and the browser
  // says it too: <details> is open or closed for a screen reader).
  function item(c, q, a, open) {
    return h(
      'details.' + c + '-item',
      open ? { open: '' } : {},
      h('summary', h('span', q), h('span.' + c + '-sign', { 'aria-hidden': 'true' })),
      h('div.' + c + '-answer', a)
    );
  }
  function itemCss(c) {
    return (
      '.' +
      c +
      '-item summary { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 56px; padding-block: var(--space-3); list-style: none; cursor: pointer; font-weight: 600; }\n' +
      '.' +
      c +
      '-item summary::-webkit-details-marker { display: none; }\n' +
      '.' +
      c +
      '-sign { position: relative; flex: none; inline-size: 28px; block-size: 28px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); color: var(--color-accent-text); }\n' +
      '.' +
      c +
      '-sign::before, .' +
      c +
      '-sign::after { content: ""; position: absolute; inset: 0; margin: auto; inline-size: 12px; block-size: 2px; border-radius: var(--radius-full); background: currentColor; }\n' +
      '.' +
      c +
      '-sign::after { inline-size: 2px; block-size: 12px; }\n' +
      '.' +
      c +
      '-item[open] .' +
      c +
      '-sign { background: var(--color-primary); color: var(--color-on-primary); }\n' +
      '.' +
      c +
      '-item[open] .' +
      c +
      '-sign::after { display: none; }\n' +
      '.' +
      c +
      '-answer { padding-block-end: var(--space-4); color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-answer p { margin: 0; }\n' +
      '.' +
      c +
      '-answer p + p { margin-block-start: var(--space-2); }\n'
    );
  }

  /* ---------- accordion: a store's help page ---------- */
  var CHIPS = [
    both('الكل', 'All'),
    both('الطلبات والشحن', 'Orders and shipping'),
    both('الدفع', 'Payment'),
    both('الإرجاع', 'Returns'),
    both('الحساب', 'Account')
  ];
  var GROUPS = [
    [
      both('الطلبات والشحن', 'Orders and shipping'),
      [
        [
          both('متى يصل طلبي؟', 'When will my order arrive?'),
          [
            both(
              'داخل الرياض وجدة والدمام خلال يوم إلى يومي عمل، وفي بقية مدن المملكة خلال 3 إلى 5 أيام عمل.',
              'Within Riyadh, Jeddah and Dammam in one to two working days, and in the rest of the Kingdom in 3 to 5 working days.'
            ),
            both(
              'تصلك رسالة نصية برابط التتبّع فور خروج الطلب من المستودع.',
              'A text message with the tracking link reaches you as soon as the order leaves the warehouse.'
            )
          ]
        ],
        [
          both('كم تكلفة الشحن؟', 'How much is shipping?'),
          [
            both(
              'الشحن مجاني للطلبات فوق 200 ر.س، وأقل من ذلك 25 ر.س للطلب.',
              'Shipping is free on orders over SAR 200; below that it is SAR 25 an order.'
            )
          ]
        ],
        [
          both('هل يمكنني تغيير العنوان بعد الطلب؟', 'Can I change the address after ordering?'),
          [
            both(
              'نعم، ما دام الطلب «قيد التجهيز»: افتح «طلباتي» ثم «تعديل العنوان».',
              'Yes, while the order is “Being prepared”: open “My orders”, then “Change address”.'
            )
          ]
        ]
      ]
    ],
    [
      both('الدفع', 'Payment'),
      [
        [
          both('ما طرق الدفع المتاحة؟', 'Which ways to pay do you take?'),
          [
            both(
              'مدى، فيزا، ماستركارد، Apple Pay، والتقسيط على 4 دفعات بلا فوائد مع تابي أو تمارا.',
              'mada, Visa, Mastercard, Apple Pay, and four interest-free payments with Tabby or Tamara.'
            )
          ]
        ],
        [
          both('هل الأسعار تشمل ضريبة القيمة المضافة؟', 'Do the prices include VAT?'),
          [
            both(
              'نعم، تشمل جميع الأسعار ضريبة القيمة المضافة 15%، وتصلك فاتورة ضريبية إلكترونية مع كل طلب.',
              'Yes, every price includes 15% VAT, and an electronic tax invoice comes with every order.'
            )
          ]
        ]
      ]
    ],
    [
      both('الإرجاع والاستبدال', 'Returns and exchanges'),
      [
        [
          both('كيف أُرجع منتجًا؟', 'How do I return an item?'),
          [
            both(
              'خلال 14 يومًا من الاستلام: اختر الطلب من «طلباتي» ثم «إرجاع منتج»، ويأتي المندوب لاستلامه مجانًا.',
              'Within 14 days of delivery: pick the order in “My orders”, then “Return an item”, and a courier collects it free.'
            )
          ]
        ]
      ]
    ]
  ];

  /* ---------- topics: an accounting app's help centre ---------- */
  var TOPICS = [
    [both('البدء', 'Getting started'), 6],
    [both('الفواتير الإلكترونية', 'E-invoicing'), 8],
    [both('الدفع والاشتراك', 'Payment and plan'), 5],
    [both('الفريق والصلاحيات', 'Team and roles'), 4],
    [both('الربط مع الأنظمة', 'Connecting other systems'), 7],
    [both('الأمان والخصوصية', 'Security and privacy'), 3]
  ];
  var ANSWERS = [
    {
      q: both(
        'هل فواتير دفتر متوافقة مع المرحلة الثانية من «فاتورة»؟',
        'Are Daftar invoices compliant with phase two of “Fatoora”?'
      ),
      a: [
        both(
          'نعم. يرتبط دفتر بمنصة فاتورة في هيئة الزكاة والضريبة والجمارك مباشرة، فتُرسل كل فاتورة ضريبية لحظة إصدارها ويُضاف إليها رمز QR والختم المشفّر تلقائيًا.',
          'Yes. Daftar connects straight to the ZATCA Fatoora platform, so each tax invoice is sent the moment it is issued, with its QR code and cryptographic stamp added for you.'
        )
      ],
      vote: 'yes'
    },
    {
      q: both('كيف أُصدر إشعارًا دائنًا لفاتورة صادرة؟', 'How do I issue a credit note for an invoice already sent?'),
      a: [
        both('افتح الفاتورة من قائمة «الفواتير».', 'Open the invoice from the “Invoices” list.'),
        both('اختر «إشعار دائن» من قائمة «المزيد».', 'Choose “Credit note” from the “More” menu.'),
        both('حدّد البنود والمبلغ ثم اضغط «إصدار».', 'Pick the lines and the amount, then press “Issue”.')
      ],
      steps: true
    },
    {
      q: both(
        'هل أستطيع إصدار فاتورة بالعربية والإنجليزية معًا؟',
        'Can I issue an invoice in Arabic and English together?'
      ),
      a: [
        both(
          'نعم. من «الإعدادات» ثم «قالب الفاتورة» اختر «ثنائية اللغة»، فتظهر البنود والإجماليات باللغتين في الصفحة نفسها.',
          'Yes. In “Settings”, then “Invoice template”, choose “Bilingual”: the lines and totals show in both languages on the same page.'
        )
      ]
    },
    {
      q: both('ماذا يحدث إن رفضت المنصة فاتورة؟', 'What happens if the platform rejects an invoice?'),
      a: [
        both(
          'تظهر الفاتورة بعلامة «مرفوضة» مع سبب الرفض بالكلمات، ويمكنك تصحيحها وإعادة إرسالها دون رقم جديد.',
          'The invoice is marked “Rejected” with the reason in words; you can correct it and send it again under the same number.'
        )
      ]
    }
  ];
  function vote(c, state) {
    if (state === 'yes')
      return h(
        'div.' + c + '-vote',
        h('p', { role: 'status' }, both('شكرًا، سُجّل رأيك.', 'Thank you, your answer is noted.')),
        h(
          'button',
          { type: 'button', 'aria-pressed': 'true' },
          h('span', { 'aria-hidden': 'true' }, '✓ '),
          both('نعم', 'Yes')
        ),
        h('button', { type: 'button', 'aria-pressed': 'false' }, both('لا', 'No'))
      );
    return h(
      'div.' + c + '-vote',
      h('p', both('هل أفادتك الإجابة؟', 'Was this helpful?')),
      h('button', { type: 'button', 'aria-pressed': 'false' }, both('نعم', 'Yes')),
      h('button', { type: 'button', 'aria-pressed': 'false' }, both('لا', 'No'))
    );
  }

  /* ---------- block: inside an event's page ---------- */
  var BLOCK = [
    [
      both('هل يمكنني استرداد قيمة التذكرة؟', 'Can I get my ticket refunded?'),
      both(
        'نعم، حتى 7 أيام قبل الملتقى يُعاد المبلغ كاملًا إلى وسيلة الدفع نفسها، وبعدها يمكنك نقل التذكرة لشخص آخر من «تذاكري».',
        'Yes: up to 7 days before the forum the full amount goes back to the same card; after that you can pass the ticket to someone else from “My tickets”.'
      )
    ],
    [
      both('أين يُقام الملتقى وهل تتوفر مواقف؟', 'Where is the forum, and is there parking?'),
      both(
        'في مركز الرياض الدولي للمؤتمرات والمعارض على طريق الملك عبدالله. المواقف مجانية، ومحطة المترو على بُعد 5 دقائق مشيًا.',
        'At the Riyadh International Convention and Exhibition Center on King Abdullah Road. Parking is free, and the metro station is a 5-minute walk.'
      )
    ],
    [
      both('ما مواعيد الدخول؟', 'What time do the doors open?'),
      both(
        'تُفتح الأبواب 8:30 ص وتبدأ الجلسة الأولى 9:30 ص، يومَي الأربعاء والخميس 13 و14 يناير.',
        'Doors open at 8:30 AM and the first session starts at 9:30 AM, on Wednesday and Thursday, 13 and 14 January.'
      )
    ],
    [
      both('هل الجلسات باللغة العربية؟', 'Are the sessions in Arabic?'),
      both(
        'أغلب الجلسات بالعربية، والجلسات الإنجليزية مترجمة فوريًا عبر سماعات تُستلم عند المدخل.',
        'Most sessions are in Arabic; English ones have live interpretation through headsets handed out at the door.'
      )
    ],
    [
      both('هل أحصل على شهادة حضور؟', 'Do I get a certificate of attendance?'),
      both(
        'نعم، تصل إلى بريدك بعد الملتقى بيومين، ومعتمدة بـ12 ساعة تطوير مهني.',
        'Yes, it reaches your email two days after the forum and counts for 12 hours of professional development.'
      )
    ],
    [
      both('هل يناسب الملتقى غير المتخصصين؟', 'Is the forum for people outside tech?'),
      both(
        'نعم، فيه مسار «التقنية للجميع» بجلسات قصيرة بلا مصطلحات صعبة.',
        'Yes, the “Tech for everyone” track has short sessions with no hard jargon.'
      )
    ]
  ];

  return {
    id: 'faq',
    forms: [
      {
        id: 'accordion',
        name: both('أسئلة تنطوي', 'Folding questions'),
        fit: both(
          'لصفحة مساعدة كاملة فيها أسئلة كثيرة في مجموعات، يبحث فيها الزائر قبل أن يتواصل',
          'For a full help page with many questions in groups, searched before someone gets in touch'
        ),
        layout: both(
          [
            'في الأعلى العنوان وسطر قصير، ثم حقل بحث عريض بزوايا دائرية، ثم أزرار التصنيفات («الكل»، «الطلبات والشحن»، «الدفع»…) تلتف في أسطر، والمختار بلون الأساسي.',
            'ثم الأسئلة في مجموعات، فوق كل مجموعة عنوان صغير بلون باهت؛ أسئلة المجموعة في بطاقة واحدة يفصلها خط رفيع.',
            'كل سؤال صف ينطوي (details وsummary): السؤال بخط عريض في البداية، وفي النهاية دائرة فيها «+» تصير «−» بخلفية الأساسي حين يُفتح؛ الجواب تحته بلون أهدأ. أول سؤال مفتوح.',
            'في الأسفل شريط «لم تجد إجابتك؟» بخلفية خفيفة من لون الأساسي: سطر بساعات خدمة العملاء، ثم أزرار التواصل («تحدّث معنا» أساسي، «واتساب» و«اتصل» بإطار) تلتف على الجوال.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 760px، والعنوان والبحث في الوسط.'
          ],
          [
            'At the top the title and a short line, then a wide rounded search field, then the category keys («All», «Orders and shipping», «Payment»…) wrapping onto lines, the chosen one in the primary colour.',
            'Then the questions in groups, each under a small muted heading; a group’s questions sit in one card split by thin lines.',
            'Each question is a folding row (details and summary): the question in bold at the start, and at the end a circle with «+» that turns to «−» on the primary colour when open; the answer under it in a quieter colour. The first question is open.',
            'At the bottom a «Didn’t find your answer?» band on a light tint of the primary colour: a line with customer care hours, then the contact keys (a primary «Chat with us», outlined «WhatsApp» and «Call») that wrap on a phone.',
            'From 768px: one centred column at most 760px wide, with the title and the search centred.'
          ]
        ),
        tree: h(
          'main.pt-fqacc',
          h(
            'header.pt-fqacc-head',
            h('h1', both('الأسئلة الشائعة', 'Frequently asked questions')),
            h('p', both('إجابات سريعة عن الطلبات والدفع والإرجاع.', 'Quick answers on orders, payment and returns.')),
            h(
              'form.pt-fqacc-search',
              { role: 'search' },
              h('label.pt-fqacc-sr', { for: 'pt-fqacc-q' }, both('ابحث في الأسئلة', 'Search the questions')),
              h('input', {
                id: 'pt-fqacc-q',
                type: 'search',
                placeholder: both(
                  'ابحث في الأسئلة، مثل: الشحن أو الإرجاع',
                  'Search the questions, e.g. shipping or returns'
                )
              })
            )
          ),
          h(
            'div.pt-fqacc-chips',
            { role: 'group', 'aria-label': both('التصنيفات', 'Categories') },
            CHIPS.map(function (c, i) {
              return h('button.pt-fqacc-chip', { type: 'button', 'aria-pressed': i ? 'false' : 'true' }, c);
            })
          ),
          GROUPS.map(function (g, gi) {
            return h(
              'section.pt-fqacc-group',
              { 'aria-labelledby': 'pt-fqacc-g' + gi },
              h('h2', { id: 'pt-fqacc-g' + gi }, g[0]),
              h(
                'div.pt-fqacc-card',
                g[1].map(function (q, qi) {
                  return item(
                    'pt-fqacc',
                    q[0],
                    q[1].map(function (p) {
                      return h('p', p);
                    }),
                    gi === 0 && qi === 0
                  );
                })
              )
            );
          }),
          h(
            'section.pt-fqacc-help',
            { 'aria-labelledby': 'pt-fqacc-help' },
            h('h2', { id: 'pt-fqacc-help' }, both('لم تجد إجابتك؟', 'Didn’t find your answer?')),
            h(
              'p',
              both(
                'فريق خدمة العملاء متاح كل يوم من 9\u00a0ص إلى 11\u00a0م، ونردّ عادة خلال دقائق.',
                'Customer care is open every day from 9\u00a0AM to 11\u00a0PM, and usually answers within minutes.'
              )
            ),
            h(
              'div.pt-fqacc-keys',
              h('a.pt-fqacc-primary', { href: '#' }, both('تحدّث معنا', 'Chat with us')),
              h('a.pt-fqacc-ghost', { href: '#' }, both('واتساب', 'WhatsApp')),
              h(
                'a.pt-fqacc-ghost',
                { href: '#' },
                h('span', both('اتصل', 'Call')),
                h('span', { dir: 'ltr' }, '920012345')
              )
            )
          )
        ),
        css:
          '.pt-fqacc' +
          BASE +
          srCss('pt-fqacc') +
          itemCss('pt-fqacc') +
          '.pt-fqacc-head { display: grid; gap: var(--space-2); }\n' +
          '.pt-fqacc-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-fqacc-head p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-fqacc-search { margin-block-start: var(--space-2); }\n' +
          '.pt-fqacc-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 52px; padding-inline: var(--space-5); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; box-shadow: var(--shadow-sm); }\n' +
          '.pt-fqacc-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-fqacc-chip { min-block-size: 36px; padding-inline: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-fqacc-chip[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-fqacc-group { display: grid; gap: var(--space-2); }\n' +
          '.pt-fqacc-group h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-muted-text); }\n' +
          '.pt-fqacc-card { padding-inline: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-fqacc-item + .pt-fqacc-item { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-fqacc-help { display: grid; gap: var(--space-2); margin-block-start: var(--space-3); padding: var(--space-5); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-fqacc-help h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-fqacc-help p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-fqacc-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-block-start: var(--space-2); }\n' +
          '.pt-fqacc-primary, .pt-fqacc-ghost { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--radius-full); font-weight: 700; text-decoration: none; }\n' +
          '.pt-fqacc-primary { background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-fqacc-ghost { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-fqacc-ghost span[dir] { font-family: var(--font-numerals); }\n' +
          '@media (min-width: 768px) {\n  .pt-fqacc { grid-template-columns: minmax(0, 760px); justify-content: center; padding: var(--space-8) var(--space-6); gap: var(--space-6); }\n  .pt-fqacc-head { justify-items: center; text-align: center; }\n  .pt-fqacc-head h1 { font-size: var(--font-size-3xl); }\n  .pt-fqacc-search { inline-size: 100%; max-inline-size: 560px; }\n  .pt-fqacc-chips { justify-content: center; }\n  .pt-fqacc-card { padding-inline: var(--space-5); }\n  .pt-fqacc-help { grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-5); padding: var(--space-6); }\n  .pt-fqacc-help h2, .pt-fqacc-help p { grid-column: 1; }\n  .pt-fqacc-keys { grid-column: 2; grid-row: 1 / span 2; margin: 0; }\n}'
      },
      {
        id: 'topics',
        name: both('مواضيع وإجابات كاملة', 'Topics with full answers'),
        fit: both(
          'لمركز مساعدة منتج أو خدمة: مواضيع كثيرة، وإجابات تُقرأ كاملة دون فتح وإغلاق',
          'For a product’s or a service’s help centre: many topics, and answers read in full without opening and closing'
        ),
        layout: both(
          [
            'في الأعلى العنوان وحقل بحث بعرض الصفحة.',
            'عمود المواضيع في البداية: كل موضوع رابط باسمه وعدد أسئلته، والمختار بخلفية خفيفة من الأساسي وخط في بدايته وعلامة aria-current؛ على الجوال تصير المواضيع أزرارًا تلتف في أسطر فوق الإجابات.',
            'العمود الرئيسي: مسار صغير (مركز المساعدة / الموضوع)، ثم اسم الموضوع وسطر عنه، ثم كل سؤال بعنوان عريض وتحته جوابه كاملًا ظاهرًا (فقرة، أو خطوات مرقّمة)، يفصل الأسئلة خط رفيع.',
            'تحت كل جواب سطر «هل أفادتك الإجابة؟» بزرين «نعم» و«لا» بإطار؛ بعد الضغط يصير السطر «شكرًا، سُجّل رأيك.» والزر المختار بلون الأساسي وعلامة ✓.',
            'في آخر العمود الرئيسي بطاقة «ما زلت تحتاج مساعدة؟» بزر «راسل الدعم».',
            'من 768px: عمودان في الوسط بعرض أقصاه 1040px، المواضيع بعرض 240px ثابتة أعلى الصفحة عند التمرير، والإجابات بعرض أقصاه 720px.'
          ],
          [
            'At the top the title and a search field across the page.',
            'The topics column at the start: each topic a link with its name and its number of questions, the chosen one on a light tint of the primary colour with a line at its start and aria-current; on a phone the topics become keys that wrap onto lines above the answers.',
            'The main column: a small trail (Help centre / the topic), then the topic’s name and a line about it, then each question as a bold heading with its full answer shown under it (a paragraph, or numbered steps), the questions split by thin lines.',
            'Under each answer a «Was this helpful?» line with outlined «Yes» and «No» keys; once pressed the line reads «Thank you, your answer is noted.» and the chosen key turns the primary colour with a ✓.',
            'At the end of the main column a «Still need help?» card with a «Write to support» key.',
            'From 768px: two columns centred in at most 1040px, the topics 240px wide and sticky at the top while scrolling, the answers at most 720px wide.'
          ]
        ),
        tree: h(
          'main.pt-fqtopics',
          h(
            'header.pt-fqtopics-head',
            h('h1', both('مركز المساعدة', 'Help centre')),
            h(
              'form.pt-fqtopics-search',
              { role: 'search' },
              h('label.pt-fqtopics-sr', { for: 'pt-fqtopics-q' }, both('ابحث في المساعدة', 'Search help')),
              h('input', {
                id: 'pt-fqtopics-q',
                type: 'search',
                placeholder: both('ابحث عن سؤال، مثل: إشعار دائن', 'Search for a question, e.g. credit note')
              })
            )
          ),
          h(
            'div.pt-fqtopics-body',
            h(
              'nav.pt-fqtopics-nav',
              { 'aria-label': both('المواضيع', 'Topics') },
              h('h2', both('المواضيع', 'Topics')),
              h(
                'ul',
                TOPICS.map(function (t, i) {
                  return h(
                    'li',
                    h(
                      'a',
                      i === 1 ? { href: '#', 'aria-current': 'page' } : { href: '#' },
                      h('span', t[0]),
                      h('span.pt-fqtopics-count', String(t[1]))
                    )
                  );
                })
              )
            ),
            h(
              'section.pt-fqtopics-main',
              { 'aria-labelledby': 'pt-fqtopics-topic' },
              h(
                'p.pt-fqtopics-trail',
                h('a', { href: '#' }, both('مركز المساعدة', 'Help centre')),
                h('span', { 'aria-hidden': 'true' }, '/'),
                h('span', both('الفواتير الإلكترونية', 'E-invoicing'))
              ),
              h('h2', { id: 'pt-fqtopics-topic' }, both('الفواتير الإلكترونية', 'E-invoicing')),
              h(
                'p.pt-fqtopics-about',
                both(
                  'إصدار الفواتير المتوافقة مع متطلبات هيئة الزكاة والضريبة والجمارك وتعديلها.',
                  'Issuing and correcting invoices that meet ZATCA’s requirements.'
                )
              ),
              ANSWERS.map(function (x) {
                return h(
                  'article.pt-fqtopics-qa',
                  h('h3', x.q),
                  x.steps
                    ? h(
                        'ol.pt-fqtopics-steps',
                        x.a.map(function (s) {
                          return h('li', s);
                        })
                      )
                    : x.a.map(function (p) {
                        return h('p', p);
                      }),
                  vote('pt-fqtopics', x.vote)
                );
              }),
              h(
                'aside.pt-fqtopics-more',
                h(
                  'p',
                  h('strong', both('ما زلت تحتاج مساعدة؟', 'Still need help?')),
                  h('span', both('نردّ خلال ساعتين في أيام العمل.', 'We answer within two hours on working days.'))
                ),
                h('a', { href: '#' }, both('راسل الدعم', 'Write to support'))
              )
            )
          )
        ),
        css:
          '.pt-fqtopics' +
          BASE +
          srCss('pt-fqtopics') +
          '.pt-fqtopics-head { display: grid; gap: var(--space-3); }\n' +
          '.pt-fqtopics-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-fqtopics-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 48px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-fqtopics-body { display: grid; gap: var(--space-5); min-inline-size: 0; }\n' +
          '.pt-fqtopics-nav h2 { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n' +
          '.pt-fqtopics-nav ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-fqtopics-nav a { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); text-decoration: none; font-size: var(--font-size-sm); }\n' +
          '.pt-fqtopics-nav a[aria-current="page"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-fqtopics-count { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-fqtopics-main { display: grid; align-content: start; gap: var(--space-2); min-inline-size: 0; }\n' +
          '.pt-fqtopics-trail { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-fqtopics-trail a { color: var(--color-accent-text); }\n' +
          '.pt-fqtopics-main > h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-fqtopics-about { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-fqtopics-qa { display: grid; gap: var(--space-2); padding-block: var(--space-5); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-fqtopics-qa h3 { margin: 0; font-size: var(--font-size-lg); line-height: 1.5; }\n' +
          '.pt-fqtopics-qa > p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-fqtopics-steps { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-1); color: var(--color-muted-text); }\n' +
          '.pt-fqtopics-steps li::marker { color: var(--color-accent-text); font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-fqtopics-vote { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin-block-start: var(--space-2); }\n' +
          '.pt-fqtopics-vote p { margin: 0; margin-inline-end: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-fqtopics-vote button { min-block-size: 36px; min-inline-size: 56px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-fqtopics-vote button[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-fqtopics-more { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); margin-block-start: var(--space-4); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }\n' +
          '.pt-fqtopics-more p { margin: 0; display: grid; }\n' +
          '.pt-fqtopics-more p span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-fqtopics-more a { display: inline-flex; align-items: center; min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-fqtopics { grid-template-columns: minmax(0, 1040px); justify-content: center; padding: var(--space-7) var(--space-6); gap: var(--space-6); }\n  .pt-fqtopics-head { grid-template-columns: minmax(0, 1fr) minmax(0, 420px); align-items: center; }\n  .pt-fqtopics-body { grid-template-columns: 240px minmax(0, 720px); gap: var(--space-7); align-items: start; }\n  .pt-fqtopics-nav { position: sticky; inset-block-start: var(--space-4); }\n  .pt-fqtopics-nav h2 { position: static; inline-size: auto; block-size: auto; overflow: visible; clip-path: none; margin: 0; margin-block-end: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n  .pt-fqtopics-nav ul { display: grid; gap: var(--space-1); }\n  .pt-fqtopics-nav a { display: flex; justify-content: space-between; min-block-size: 44px; border: 0; border-inline-start: 3px solid transparent; border-radius: var(--radius-md); background: none; font-size: var(--font-size-base); }\n  .pt-fqtopics-nav a[aria-current="page"] { border-inline-start-color: var(--color-primary); }\n  .pt-fqtopics-main > h2 { font-size: var(--font-size-2xl); }\n}'
      },
      {
        id: 'block',
        name: both('قسم أسئلة داخل صفحة', 'A questions section inside a page'),
        fit: both(
          'لقسم «أسئلة شائعة» داخل صفحة خدمة أو دورة أو فعالية أو صفحة التواصل',
          'For a “common questions” section inside a service, course, event or contact page'
        ),
        layout: both(
          [
            'قسم مضغوط يجلس بين أقسام صفحة أخرى، بلا ترويسة ولا تذييل خاصّين به: عنوان القسم وسطر تحته، ورابط «عرض كل الأسئلة» بعدد الأسئلة في نهاية صف العنوان من 768px وتحت الأسئلة على الجوال.',
            'ثم 4 إلى 6 أسئلة كصفوف تنطوي (details وsummary)، كل صف بطاقة مستقلة بإطار رفيع: السؤال بخط عريض في البداية وسهم صغير في النهاية يدور حين يُفتح، والجواب تحته؛ المفتوح بإطار بلون الأساسي.',
            'على الجوال الأسئلة في عمود واحد، ولا شيء مفتوح إلا أول سؤال.',
            'من 768px: عمودان من الأسئلة (ثلاثة في كل عمود) يفتح كل سؤال في عموده دون أن يحرّك العمود الآخر.'
          ],
          [
            'A compact section that sits between the sections of another page, with no header or footer of its own: the section heading and a line under it, and a «See all questions» link with the number of questions at the end of the heading row from 768px, under the questions on a phone.',
            'Then 4 to 6 questions as folding rows (details and summary), each its own card with a thin border: the question in bold at the start and a small chevron at the end that turns when open, the answer under it; the open one has a border in the primary colour.',
            'On a phone the questions in one column, with only the first one open.',
            'From 768px: two columns of questions (three in each) where each question opens inside its own column without moving the other.'
          ]
        ),
        tree: h(
          'div.pt-fqblock',
          h(
            'div.pt-fqblock-head',
            h(
              'div',
              h('h2', { id: 'pt-fqblock-title' }, both('أسئلة شائعة عن الملتقى', 'Common questions about the forum')),
              h('p', both('ملتقى الرياض للتقنية 2027 · 13 و14 يناير', 'Riyadh Tech Forum 2027 · 13 and 14 January'))
            ),
            h('a.pt-fqblock-all', { href: '#' }, both('عرض كل الأسئلة (24)', 'See all questions (24)'))
          ),
          h(
            'div.pt-fqblock-cols',
            [BLOCK.slice(0, 3), BLOCK.slice(3)].map(function (col, ci) {
              return h(
                'div.pt-fqblock-col',
                col.map(function (q, qi) {
                  return h(
                    'details.pt-fqblock-item',
                    ci === 0 && qi === 0 ? { open: '' } : {},
                    h('summary', h('span', q[0]), h('span.pt-fqblock-arrow', { 'aria-hidden': 'true' })),
                    h('p', q[1])
                  );
                })
              );
            })
          ),
          h('a.pt-fqblock-all.pt-fqblock-foot', { href: '#' }, both('عرض كل الأسئلة (24)', 'See all questions (24)'))
        ),
        css:
          '.pt-fqblock { box-sizing: border-box; display: grid; gap: var(--space-4); padding: var(--space-6) var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n' +
          '.pt-fqblock-head { display: flex; align-items: end; justify-content: space-between; gap: var(--space-4); }\n' +
          '.pt-fqblock-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-fqblock-head p { margin: 0; margin-block-start: var(--space-1); color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '.pt-fqblock-all { display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 700; white-space: nowrap; }\n' +
          '.pt-fqblock-head .pt-fqblock-all { display: none; }\n' +
          '.pt-fqblock-foot { justify-self: start; }\n' +
          '.pt-fqblock-cols, .pt-fqblock-col { display: grid; align-content: start; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-fqblock-item { padding-inline: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }\n' +
          '.pt-fqblock-item[open] { border-color: var(--color-primary); box-shadow: var(--shadow-sm); }\n' +
          '.pt-fqblock-item summary { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 52px; padding-block: var(--space-2); list-style: none; cursor: pointer; font-weight: 600; }\n' +
          '.pt-fqblock-item summary::-webkit-details-marker { display: none; }\n' +
          '.pt-fqblock-arrow { flex: none; inline-size: 8px; block-size: 8px; margin-inline-end: var(--space-1); border-block-end: 2px solid var(--color-muted-text); border-inline-end: 2px solid var(--color-muted-text); transform: rotate(45deg); }\n' +
          '.pt-fqblock-item[open] .pt-fqblock-arrow { transform: rotate(-135deg); border-color: var(--color-accent-text); }\n' +
          '.pt-fqblock-arrow:dir(rtl) { transform: rotate(-45deg); }\n' +
          '.pt-fqblock-item[open] .pt-fqblock-arrow:dir(rtl) { transform: rotate(135deg); }\n' +
          '.pt-fqblock-item p { margin: 0; padding-block-end: var(--space-4); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-fqblock { padding: var(--space-7) var(--space-6); gap: var(--space-5); }\n  .pt-fqblock-head .pt-fqblock-all { display: inline-flex; }\n  .pt-fqblock-foot { display: none; }\n  .pt-fqblock-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-4); }\n}'
      }
    ]
  };
});

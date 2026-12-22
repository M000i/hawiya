/*
 * Pattern «Gallery» (catalog plan, phase 3, batch 5, 2026-12-08): work shown by its pictures: a designer's or a
 * studio's work, a firm's projects. Three forms: an even grid of covers with filters, a mosaic with a featured project
 * and tiles of two sizes, and the full-screen viewer a picture opens in. Each form is its markup (a tree that
 * js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
 * screens first; the second layout starts at 768px. Pictures are tinted blocks in the identity's colours that stand
 * for the photographs, each with what it shows as its name.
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
  // Six tints (gradients of the identity's colours) stand for the photographs.
  var GROUND =
    'linear-gradient(170deg, transparent 64%, color-mix(in srgb, var(--color-neutral-950) 18%, transparent) 64%)';
  var TINTS = [
    GROUND + ', linear-gradient(150deg, var(--color-primary-200), var(--color-primary-600))',
    'linear-gradient(160deg, var(--color-secondary-100), var(--color-secondary-500))',
    GROUND + ', linear-gradient(135deg, var(--color-neutral-200), var(--color-neutral-500))',
    'linear-gradient(200deg, var(--color-primary-100), var(--color-secondary-300))',
    GROUND + ', linear-gradient(140deg, var(--color-secondary-500), var(--color-primary-900))',
    'linear-gradient(120deg, var(--color-neutral-500), var(--color-neutral-900))'
  ];
  function tintCss(c) {
    return TINTS.map(function (bg, i) {
      return '.' + c + '-t' + (i + 1) + ' { background: ' + bg + '; }\n';
    }).join('');
  }
  function chipCss(c) {
    return (
      '.' +
      c +
      '-chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-chips-label { inline-size: 100%; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-chip { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-chip[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }\n'
    );
  }
  function chips(c, label, list) {
    return h(
      'div.' + c + '-chips',
      { role: 'group', 'aria-label': label },
      h('span.' + c + '-chips-label', { 'aria-hidden': 'true' }, label),
      list.map(function (x, i) {
        return h('button.' + c + '-chip', { type: 'button', 'aria-pressed': i ? 'false' : 'true' }, x);
      })
    );
  }

  /* ---------- the grid: a design studio's work ---------- */
  // A project: tint, its second picture's tint, name, client, kind, year, the short line, what the cover shows.
  var WORK = [
    [
      5,
      1,
      both('هوية «مقهى صخرة»', 'Sakhra Café identity'),
      both('مقهى صخرة، العلا', 'Sakhra Café, AlUla'),
      both('هوية بصرية', 'Brand identity'),
      '2025',
      both(
        'هوية من ألوان الحجر الرملي ولافتة تُقرأ من الطريق.',
        'An identity in sandstone colours and a sign readable from the road.'
      ),
      both('لافتة المقهى بين صخور العلا', 'The café sign among the AlUla rocks')
    ],
    [
      2,
      4,
      both('تطبيق «سدرة» للحجوزات', 'Sidra booking app'),
      both('سدرة', 'Sidra'),
      both('واجهات وتجربة مستخدم', 'UI and UX'),
      '2025',
      both('حجز موعد في ثلاث خطوات بدل سبع.', 'Booking in three steps instead of seven.'),
      both('شاشات التطبيق على جوالين', 'The app screens on two phones')
    ],
    [
      4,
      3,
      both('تغليف «تمور الواحة»', 'Al Waha Dates packaging'),
      both('مزارع الواحة، الأحساء', 'Al Waha Farms, Al Ahsa'),
      both('تغليف', 'Packaging'),
      '2024',
      both('علبة هدايا تُفتح كدرج وتبقى بعد التمر.', 'A gift box that opens like a drawer and outlives the dates.'),
      both('علب التمر مفتوحة على طاولة', 'Date boxes open on a table')
    ],
    [
      6,
      5,
      both('افتتاحية «مهرجان البلد»', 'Al Balad Festival opener'),
      both('مهرجان البلد، جدة', 'Al Balad Festival, Jeddah'),
      both('موشن', 'Motion'),
      '2024',
      both('45 ثانية تعرّف بالمهرجان على الشاشات.', 'Forty-five seconds that introduce the festival on screens.'),
      both('لقطة من الفيلم على بيوت جدة التاريخية', 'A frame of the film over the old houses of Jeddah')
    ],
    [
      1,
      2,
      both('موقع «عقار بلس»', 'Aqar Plus website'),
      both('عقار بلس', 'Aqar Plus'),
      both('واجهات وتجربة مستخدم', 'UI and UX'),
      '2024',
      both('بحث بالخريطة يعرض الأحياء قبل الأسعار.', 'A map search that shows districts before prices.'),
      both('صفحة البحث بالخريطة على شاشة حاسوب', 'The map search page on a laptop')
    ],
    [
      3,
      6,
      both('هوية «مخبز الحارة»', 'Al Hara Bakery identity'),
      both('مخبز الحارة، الرياض', 'Al Hara Bakery, Riyadh'),
      both('هوية بصرية', 'Brand identity'),
      '2024',
      both('شعار مرسوم باليد وأكياس من ورق معاد.', 'A hand-drawn mark and bags of recycled paper.'),
      both('أكياس الخبز بالشعار الجديد', 'Bread bags with the new mark')
    ],
    [
      2,
      1,
      both('لوحة «نبض» للمبيعات', 'Nabd sales dashboard'),
      both('نبض للتقنية', 'Nabd Tech'),
      both('واجهات وتجربة مستخدم', 'UI and UX'),
      '2023',
      both('لوحة يومية لمديري الفروع على الجوال.', 'A daily dashboard for branch managers on the phone.'),
      both('لوحة المبيعات على جهاز لوحي', 'The sales dashboard on a tablet')
    ],
    [
      4,
      5,
      both('تغليف «عطور سدير»', 'Sudair Perfumes packaging'),
      both('عطور سدير', 'Sudair Perfumes'),
      both('تغليف', 'Packaging'),
      '2023',
      both('قارورة وعلبة بنقوش السدو.', 'A bottle and a box in Sadu patterns.'),
      both('قارورة عطر وعلبتها بنقوش السدو', 'A perfume bottle and its box in Sadu patterns')
    ],
    [
      5,
      3,
      both('هوية «جمعية إرث»', 'Irth Society identity'),
      both('جمعية إرث للحِرف، نجران', 'Irth Crafts Society, Najran'),
      both('هوية بصرية', 'Brand identity'),
      '2023',
      both('هوية لجمعية تحفظ الحِرف اليدوية في نجران.', 'An identity for a society that keeps Najran’s crafts alive.'),
      both('مطبوعات الجمعية فوق سجادة يدوية', 'The society’s prints on a handwoven rug')
    ],
    [
      6,
      4,
      both('عرض «أسبوع التصميم»', 'Design Week titles'),
      both('أسبوع الرياض للتصميم', 'Riyadh Design Week'),
      both('موشن', 'Motion'),
      '2023',
      both('عناوين متحركة لعشرين جلسة.', 'Moving titles for twenty sessions.'),
      both('عنوان متحرك على شاشة المسرح', 'A moving title on the stage screen')
    ],
    [
      1,
      6,
      both('تطبيق «رحلة» للعمرة', 'Rihla Umrah app'),
      both('رحلة', 'Rihla'),
      both('واجهات وتجربة مستخدم', 'UI and UX'),
      '2022',
      both('مناسك العمرة خطوة بخطوة بثلاث لغات.', 'Umrah step by step, in three languages.'),
      both('خطوات العمرة على شاشة التطبيق', 'The Umrah steps on the app screen')
    ],
    [
      3,
      2,
      both('تغليف «قهوة خولان»', 'Khawlan Coffee packaging'),
      both('محمصة خولان، جازان', 'Khawlan Roastery, Jazan'),
      both('تغليف', 'Packaging'),
      '2022',
      both('أكياس بألوان مدرجات جبال جازان.', 'Bags in the colours of the Jazan mountain terraces.'),
      both('أكياس البن على رف المحمصة', 'Coffee bags on the roastery shelf')
    ]
  ];
  function tile(w) {
    return h(
      'li.pt-glgrid-card',
      h(
        'div.pt-glgrid-cover.pt-glgrid-t' + w[0],
        { role: 'img', 'aria-label': w[7] },
        h('span.pt-glgrid-alt.pt-glgrid-t' + w[1])
      ),
      h(
        'div.pt-glgrid-text',
        h('h2.pt-glgrid-name', h('a', { href: '#' }, w[2])),
        h('p.pt-glgrid-client', w[3]),
        h('p.pt-glgrid-line', w[6]),
        h('p.pt-glgrid-meta', h('span', w[4]), h('span', { 'aria-hidden': 'true' }, ' · '), h('span', w[5]))
      )
    );
  }

  /* ---------- the mosaic: a design and build firm's projects ---------- */
  // A project: tint, wide or not, name, type, city, year, what the picture shows.
  var PROJECTS = [
    [
      1,
      true,
      both('فيلا الملقا', 'Al Malqa villa'),
      both('سكني', 'Homes'),
      both('الرياض', 'Riyadh'),
      '2025',
      both('فيلا بواجهة حجرية وفناء مظلل في حي الملقا', 'A stone-fronted villa with a shaded courtyard in Al Malqa')
    ],
    [
      4,
      false,
      both('مقهى «حَبّة» على الكورنيش', 'Habba Café on the Corniche'),
      both('ضيافة', 'Hospitality'),
      both('جدة', 'Jeddah'),
      '2025',
      both('جلسات خارجية للمقهى مطلّة على البحر', 'The café’s outdoor seating facing the sea')
    ],
    [
      3,
      false,
      both('مكاتب «نبض للتقنية»', 'Nabd Tech offices'),
      both('مكاتب', 'Offices'),
      both('الرياض', 'Riyadh'),
      '2024',
      both('مكتب مفتوح بسقف خشبي ونباتات', 'An open office with a timber ceiling and plants')
    ],
    [
      6,
      true,
      both('مجمع «الروضة» التجاري', 'Al Rawdah retail centre'),
      both('تجاري', 'Retail'),
      both('الدمام', 'Dammam'),
      '2024',
      both('ممر المجمع المسقوف بإضاءة طبيعية', 'The centre’s covered walkway in daylight')
    ],
    [
      2,
      false,
      both('بيت ضيافة في البلد', 'A guest house in Al Balad'),
      both('ضيافة', 'Hospitality'),
      both('جدة', 'Jeddah'),
      '2024',
      both('رواشين خشبية مرمّمة في بيت قديم', 'Restored wooden rawasheen on an old house')
    ],
    [
      5,
      false,
      both('شقق «الياسمين»', 'Al Yasmin apartments'),
      both('سكني', 'Homes'),
      both('الرياض', 'Riyadh'),
      '2023',
      both('مبنى شقق بشرفات مزروعة', 'An apartment block with planted balconies')
    ],
    [
      4,
      false,
      both('مطعم «سَمرة»', 'Samra restaurant'),
      both('ضيافة', 'Hospitality'),
      both('أبها', 'Abha'),
      '2023',
      both('صالة المطعم بجدران ملوّنة على طراز عسير', 'The dining room with Asiri painted walls')
    ],
    [
      1,
      true,
      both('مقر «جمعية إرث»', 'Irth Society headquarters'),
      both('مكاتب', 'Offices'),
      both('نجران', 'Najran'),
      '2023',
      both('مبنى من الطين المطوّر بنوافذ ضيقة', 'A building of improved mud brick with narrow windows')
    ],
    [
      3,
      false,
      both('متجر «عطور سدير»', 'Sudair Perfumes store'),
      both('تجاري', 'Retail'),
      both('الخبر', 'Al Khobar'),
      '2023',
      both('رفوف حجرية تعرض قوارير العطر', 'Stone shelves showing the perfume bottles')
    ]
  ];

  /* ---------- the viewer ---------- */
  var THUMBS = [5, 1, 3, 2, 6, 4, 1, 5, 2, 3, 6, 4];

  return {
    id: 'gallery',
    forms: [
      {
        id: 'grid',
        name: both('شبكة متساوية', 'Even grid'),
        fit: both(
          'لمعرض أعمال مصمم أو استوديو: أعمال كثيرة متشابهة الحجم تُصفّى بنوعها',
          'For a designer’s or a studio’s work: many projects of a like size, filtered by kind'
        ),
        layout: both(
          [
            'في الأعلى العنوان وبجانبه عدد المشاريع، وسطر تعريف قصير؛ ثم شارات التصفية بأنواع الشاشة نفسها («الكل» أولًا، مثل: هوية بصرية، تغليف؛ أو: سكني، تجاري، ضيافة) وتحتها شارات المجموعة الثانية إن وُجدت (القطاع أو الخدمة)، كل مجموعة بعنوانها، تلتف على أكثر من سطر، والمختارة ممتلئة بلون الأساسي ومعلَّمة بـaria-pressed.',
            'ثم شبكة متساوية من الأغلفة بنسبة 3:2: عمود واحد على الجوال وثلاثة أعمدة من 768px؛ تحت كل غلاف اسم المشروع (هو الرابط، والبطاقة كلها تفتحه) ثم العميل، ثم سطر قصير عن المشروع، ثم نوع العمل والسنة.',
            'السطر القصير ظاهر دائمًا تحت الاسم فلا يخسر الجوال شيئًا؛ المرور بالفأرة أو التركيز بلوحة المفاتيح يبدّل الغلاف بصورة ثانية من المشروع ويسطّر الاسم، ويظهر إطار التركيز حول البطاقة.',
            'بعد 12 مشروعًا يتوقف العرض: سطر «تُعرض 12 من 48» وزر «عرض المزيد» في الوسط يضيف 12 أخرى في المكان نفسه دون الانتقال لصفحة.',
            'في الآخر صندوق دعوة بخلفية خفيفة: «لم تجد عملًا يشبه مشروعك؟» وسطر، وزر أساسي «حدّثني عن مشروعك».',
            'الصفحة بعرض أقصاه 1200px في الوسط.'
          ],
          [
            'At the top the title with the number of projects beside it, and a short intro line; then filter chips by the screen’s own kinds («All» first; such as brand identity, packaging; or homes, commercial, hospitality) and under them the second group when there is one (sector or service), each group with its label, wrapping onto more lines, the chosen one filled in the primary colour and marked with aria-pressed.',
            'Then an even grid of 3:2 covers: one column on a phone and three from 768px; under each cover the project name (the link; the whole card opens it), then the client, then a short line about the project, then the kind of work and the year.',
            'The short line is always shown under the name, so a phone loses nothing; hovering with a mouse or focusing with the keyboard swaps the cover for a second picture of the project and underlines the name, with a focus ring around the card.',
            'After 12 projects the grid stops: a «Showing 12 of 48» line and a centred «Show more» key that adds 12 more in place, without going to another page.',
            'At the end a call box on a light tint: «Didn’t find work like your project?», a line, and a primary «Tell me about your project» key.',
            'The page is at most 1200px wide, centred.'
          ]
        ),
        // Beside the ready section «Last call» the user chose (js/core/patterns.js, fitted).
        site: [
          { line: 0 },
          { line: 1 },
          { line: 2 },
          { line: 3 },
          {
            part: 'cta',
            name: 'At the end the last call',
            at: 'pt-glgrid-call',
            like: ['card'],
            text: 'At the end the last call, a centred box: «Didn’t find work like your project?», a line, and a primary «Tell me about your project» key.',
            holds: '«Didn’t find work like your project?», a line, and a «Tell me about your project» key.'
          },
          { line: 5 }
        ],
        tree: h(
          'main.pt-glgrid',
          h(
            'header.pt-glgrid-head',
            h(
              'h1.pt-glgrid-title',
              both('الأعمال', 'Work'),
              h('span.pt-glgrid-count', both('48 مشروعًا', '48 projects'))
            ),
            h(
              'p.pt-glgrid-lead',
              both(
                'هويات وتطبيقات وتغليف لعملاء في الرياض وجدة والعلا، من 2019 حتى اليوم.',
                'Identities, apps and packaging for clients in Riyadh, Jeddah and AlUla, from 2019 to today.'
              )
            )
          ),
          h(
            'div.pt-glgrid-filters',
            chips('pt-glgrid', both('نوع العمل', 'Kind of work'), [
              both('الكل', 'All'),
              both('هوية بصرية', 'Brand identity'),
              both('واجهات وتجربة مستخدم', 'UI and UX'),
              both('تغليف', 'Packaging'),
              both('موشن', 'Motion')
            ]),
            chips('pt-glgrid', both('القطاع', 'Sector'), [
              both('الكل', 'All'),
              both('مطاعم ومقاهٍ', 'Food and cafés'),
              both('تقنية', 'Tech'),
              both('ثقافة وفنون', 'Culture'),
              both('تجزئة', 'Retail')
            ])
          ),
          h('ul.pt-glgrid-list', WORK.map(tile)),
          h(
            'div.pt-glgrid-more',
            h('p', both('تُعرض 12 من 48', 'Showing 12 of 48')),
            h('button.pt-glgrid-load', { type: 'button' }, both('عرض المزيد', 'Show more'))
          ),
          h(
            'section.pt-glgrid-call',
            h('h2', both('لم تجد عملًا يشبه مشروعك؟', 'Didn’t find work like your project?')),
            h('p', both('أخبرني عنه، وأرد خلال يومي عمل.', 'Tell me about it, and I reply within two working days.')),
            h('a.pt-glgrid-go', { href: '#' }, both('حدّثني عن مشروعك', 'Tell me about your project'))
          )
        ),
        css:
          '.pt-glgrid' +
          BASE +
          tintCss('pt-glgrid') +
          chipCss('pt-glgrid') +
          '.pt-glgrid-head { display: grid; gap: var(--space-2); }\n' +
          '.pt-glgrid-title { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2) var(--space-3); font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-glgrid-count { font-family: var(--font-numerals); font-size: var(--font-size-base); font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-glgrid-lead { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-glgrid-filters { display: grid; gap: var(--space-3); }\n' +
          '.pt-glgrid-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-6) var(--space-5); }\n' +
          '.pt-glgrid-card { position: relative; display: grid; gap: var(--space-3); border-radius: var(--radius-md); }\n' +
          '.pt-glgrid-card:focus-within { outline: 2px solid var(--color-focus-ring); outline-offset: 4px; }\n' +
          '.pt-glgrid-cover { position: relative; aspect-ratio: 3 / 2; overflow: hidden; border-radius: var(--radius-md); }\n' +
          '.pt-glgrid-alt { position: absolute; inset: 0; opacity: 0; }\n' +
          '.pt-glgrid-card:hover .pt-glgrid-alt, .pt-glgrid-card:focus-within .pt-glgrid-alt { opacity: 1; }\n' +
          '.pt-glgrid-text { display: grid; gap: var(--space-1); }\n' +
          '.pt-glgrid-text p { margin: 0; }\n' +
          '.pt-glgrid-name { margin: 0; font-size: var(--font-size-lg); line-height: 1.35; }\n' +
          '.pt-glgrid-name a { color: inherit; text-decoration: none; outline: none; }\n' +
          '.pt-glgrid-name a::after { content: ""; position: absolute; inset: 0; }\n' +
          '.pt-glgrid-card:hover .pt-glgrid-name a, .pt-glgrid-card:focus-within .pt-glgrid-name a { text-decoration: underline; }\n' +
          '.pt-glgrid-client { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-glgrid-line { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-glgrid-meta { font-size: var(--font-size-sm); color: var(--color-accent-text); font-family: var(--font-numerals); }\n' +
          '.pt-glgrid-more { display: grid; justify-items: center; gap: var(--space-2); }\n' +
          '.pt-glgrid-more p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-glgrid-load { min-block-size: 44px; padding-inline: var(--space-6); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 600; }\n' +
          '.pt-glgrid-call { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-6) var(--space-4); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); text-align: center; }\n' +
          '.pt-glgrid-call h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-glgrid-call p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-glgrid-go { display: inline-flex; align-items: center; min-block-size: 48px; margin-block-start: var(--space-2); padding-inline: var(--space-6); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-glgrid { grid-template-columns: minmax(0, 1200px); justify-content: center; padding: var(--space-6); gap: var(--space-6); }\n  .pt-glgrid-title { font-size: var(--font-size-3xl); }\n  .pt-glgrid-chips-label { inline-size: auto; min-inline-size: 96px; }\n  .pt-glgrid-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n  .pt-glgrid-call { padding: var(--space-7); }\n}'
      },
      {
        id: 'mosaic',
        name: both('فسيفساء بمشروع مميز', 'Mosaic with a featured project'),
        fit: both(
          'لمشاريع شركة تصميم أو مقاولات: مشاريع تختلف أحجامها وصورها، تُصفّى بالنوع والخدمة',
          'For a design or building firm’s projects: projects of different sizes and pictures, filtered by type and service'
        ),
        layout: both(
          [
            'في الأعلى العنوان وسطر «36 مشروعًا في 9 مدن»، ثم مجموعتا شارات تلتفان: النوع (سكني، تجاري، ضيافة، مكاتب) والخدمة (تصميم معماري، تصميم داخلي، تنفيذ وإشراف)، كل مجموعة بعنوانها، والمختارة ممتلئة بلون الأساسي.',
            'ثم مشروع مميز بعرض الصفحة: صورة كبيرة بنسبة 16:9 وتحتها على الجوال كلمة «مميز» والاسم الكبير والنوع والمدينة والسنة وسطران عنه ورابط «اقرأ دراسة الحالة»؛ من 768px الصورة في البداية بثلثي العرض والنص بجانبها.',
            'ثم شبكة متنوعة: عمود واحد على الجوال؛ من 768px ثلاثة أعمدة بارتفاع صورة واحد، وبعض المشاريع بعرض عمودين، والشبكة تملأ الفراغات دون ثقوب.',
            'كل مربع: الصورة، ثم الاسم بخط عريض، ثم النوع والمدينة والسنة في سطر صغير؛ المربع كله رابط إلى صفحة المشروع (معرض صوره، التحدي والحل والنتيجة بالأرقام، الخدمات، كلمة العميل، «اطلب مشروعًا مشابهًا»).',
            'في الآخر سطر «تُعرض 9 من 36» وزر «عرض المزيد»، ثم شريط «عندك مشروع؟» بزر أساسي «اطلب مشروعًا مشابهًا» يفتح نموذج الطلب.',
            'الصفحة بعرض أقصاه 1200px في الوسط.'
          ],
          [
            'At the top the title and a «36 projects in 9 cities» line, then two wrapping chip groups: type (homes, retail, hospitality, offices) and service (architecture, interiors, build and supervision), each with its label, the chosen one filled in the primary colour.',
            'Then one featured project across the page: a large 16:9 picture with, on a phone, the word «Featured», the large name, the type, city and year, two lines about it and a «Read the case study» link under it; from 768px the picture takes two thirds of the width at the start, with the text beside it.',
            'Then a varied grid: one column on a phone; from 768px three columns with one picture height, some projects two columns wide, and the grid fills the gaps without holes.',
            'Each tile: the picture, then the name in bold, then the type, city and year on a small line; the whole tile links to the project page (its picture gallery, the challenge, the solution and the result in numbers, the services, the client’s words, «Ask for a similar project»).',
            'At the end a «Showing 9 of 36» line and a «Show more» key, then a «Have a project?» band with a primary «Ask for a similar project» key that opens the request form.',
            'The page is at most 1200px wide, centred.'
          ]
        ),
        site: [
          { line: 0 },
          { line: 1 },
          { line: 2 },
          { line: 3 },
          { text: 'At the end a «Showing 9 of 36» line and a «Show more» key.' },
          {
            part: 'cta',
            name: 'Then the last call',
            at: 'pt-glmosaic-band',
            holds:
              '«Have a project?», a line, and an «Ask for a similar project» key that opens the form to get in touch.'
          },
          { line: 5 }
        ],
        tree: h(
          'main.pt-glmosaic',
          h(
            'header.pt-glmosaic-head',
            h('h1.pt-glmosaic-title', both('أعمالنا', 'Our work')),
            h('p.pt-glmosaic-lead', both('36 مشروعًا في 9 مدن', '36 projects in 9 cities'))
          ),
          h(
            'div.pt-glmosaic-filters',
            chips('pt-glmosaic', both('النوع', 'Type'), [
              both('الكل', 'All'),
              both('سكني', 'Homes'),
              both('تجاري', 'Retail'),
              both('ضيافة', 'Hospitality'),
              both('مكاتب', 'Offices')
            ]),
            chips('pt-glmosaic', both('الخدمة', 'Service'), [
              both('الكل', 'All'),
              both('تصميم معماري', 'Architecture'),
              both('تصميم داخلي', 'Interiors'),
              both('تنفيذ وإشراف', 'Build and supervision')
            ])
          ),
          h(
            'article.pt-glmosaic-hero',
            h('div.pt-glmosaic-pic.pt-glmosaic-t5', {
              role: 'img',
              'aria-label': both(
                'فلل حجرية بين جبال وادي عشار في العلا عند الغروب',
                'Stone villas among the mountains of Wadi Ashar in AlUla at sunset'
              )
            }),
            h(
              'div.pt-glmosaic-intro',
              h('span.pt-glmosaic-flag', both('مميز', 'Featured')),
              h('h2.pt-glmosaic-big', both('منتجع «وادي عشار»', 'Wadi Ashar resort')),
              h(
                'p.pt-glmosaic-meta',
                h('span', both('ضيافة', 'Hospitality')),
                h('span', both('العلا', 'AlUla')),
                h('span', '2025')
              ),
              h(
                'p.pt-glmosaic-sum',
                both(
                  '42 فيلا من الحجر المحلي تختفي في الوادي، صُمّمت لتبقى باردة دون تكييف معظم أيام السنة.',
                  'Forty-two villas of local stone that disappear into the valley, designed to stay cool without air conditioning most of the year.'
                )
              ),
              h('a.pt-glmosaic-read', { href: '#' }, both('اقرأ دراسة الحالة', 'Read the case study'))
            )
          ),
          h(
            'ul.pt-glmosaic-grid',
            PROJECTS.map(function (p) {
              return h(
                p[1] ? 'li.pt-glmosaic-tile.pt-glmosaic-wide' : 'li.pt-glmosaic-tile',
                h(
                  'a',
                  { href: '#' },
                  h('div.pt-glmosaic-pic.pt-glmosaic-t' + p[0], { role: 'img', 'aria-label': p[6] }),
                  h('h3.pt-glmosaic-name', p[2]),
                  h('p.pt-glmosaic-meta', h('span', p[3]), h('span', p[4]), h('span', p[5]))
                )
              );
            })
          ),
          h(
            'div.pt-glmosaic-more',
            h('p', both('تُعرض 9 من 36', 'Showing 9 of 36')),
            h('button.pt-glmosaic-load', { type: 'button' }, both('عرض المزيد', 'Show more'))
          ),
          h(
            'section.pt-glmosaic-band',
            h(
              'div',
              h('h2', both('عندك مشروع؟', 'Have a project?')),
              h(
                'p',
                both(
                  'نزور الموقع ونرد بعرض أولي خلال أسبوع.',
                  'We visit the site and reply with a first offer within a week.'
                )
              )
            ),
            h('a.pt-glmosaic-ask', { href: '#' }, both('اطلب مشروعًا مشابهًا', 'Ask for a similar project'))
          )
        ),
        css:
          '.pt-glmosaic' +
          BASE +
          tintCss('pt-glmosaic') +
          chipCss('pt-glmosaic') +
          '.pt-glmosaic-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-glmosaic-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-glmosaic-lead { margin: 0; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-glmosaic-filters { display: grid; gap: var(--space-3); }\n' +
          '.pt-glmosaic-pic { aspect-ratio: 4 / 3; border-radius: var(--radius-md); }\n' +
          '.pt-glmosaic-hero { position: relative; display: grid; gap: var(--space-4); }\n' +
          '.pt-glmosaic-hero .pt-glmosaic-pic { aspect-ratio: 16 / 9; border-radius: var(--radius-lg); }\n' +
          '.pt-glmosaic-intro { display: grid; justify-items: start; gap: var(--space-2); }\n' +
          '.pt-glmosaic-flag { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-glmosaic-big { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-glmosaic-meta { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-glmosaic-meta span + span::before { content: "·"; margin-inline-end: var(--space-2); }\n' +
          '.pt-glmosaic-sum { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-glmosaic-read { display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-glmosaic-grid { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-5) var(--space-4); }\n' +
          '.pt-glmosaic-tile a { display: grid; gap: var(--space-2); color: inherit; text-decoration: none; border-radius: var(--radius-md); }\n' +
          '.pt-glmosaic-tile a:hover .pt-glmosaic-name, .pt-glmosaic-tile a:focus-visible .pt-glmosaic-name { text-decoration: underline; }\n' +
          '.pt-glmosaic-tile a:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 4px; }\n' +
          '.pt-glmosaic-name { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-glmosaic-more { display: grid; justify-items: center; gap: var(--space-2); }\n' +
          '.pt-glmosaic-more p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-glmosaic-load { min-block-size: 44px; padding-inline: var(--space-6); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 600; }\n' +
          '.pt-glmosaic-band { display: grid; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }\n' +
          '.pt-glmosaic-band h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-glmosaic-band p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-glmosaic-ask { display: inline-flex; align-items: center; justify-content: center; min-block-size: 48px; padding-inline: var(--space-6); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-glmosaic { grid-template-columns: minmax(0, 1200px); justify-content: center; padding: var(--space-6); gap: var(--space-6); }\n  .pt-glmosaic-title { font-size: var(--font-size-3xl); }\n  .pt-glmosaic-chips-label { inline-size: auto; min-inline-size: 72px; }\n  .pt-glmosaic-hero { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); align-items: center; gap: var(--space-6); }\n  .pt-glmosaic-big { font-size: var(--font-size-2xl); }\n  .pt-glmosaic-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-flow: dense; }\n  .pt-glmosaic-wide { grid-column: span 2; }\n  .pt-glmosaic-grid .pt-glmosaic-pic { aspect-ratio: auto; block-size: 240px; }\n  .pt-glmosaic-band { grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding: var(--space-6); }\n}'
      },
      {
        id: 'viewer',
        name: both('عارض بملء الشاشة', 'Full-screen viewer'),
        fit: both(
          'حين تُفتح صورة من معرض مشروع أو دراسة حالة لتُرى كبيرة وتُقلَّب',
          'When a picture from a project’s gallery or a case study opens large, to be paged through'
        ),
        layout: both(
          [
            'يفتح فوق الصفحة بملء الشاشة على خلفية داكنة ثابتة (لا تتغير بين الفاتح والداكن) ليبدو اللون الحقيقي للصور؛ حوار modal يحبس التركيز، والتركيز يعود عند الإغلاق إلى الصورة التي فتحته.',
            'في الشريط العلوي: اسم المشروع في البداية، ثم العدّاد «3 / 12» بخط الأرقام، وزر إغلاق دائري (×) في النهاية باسم «إغلاق».',
            'في الوسط الصورة كبيرة بنسبة 4:3 على الجوال و16:9 من 768px، وتحتها شرحها ومصدر الصورة؛ زرا «السابقة» و«التالية» دائريان: على الجوال في صف تحت الصورة، ومن 768px على جانبي الصورة في منتصف ارتفاعها، والسابقة في جهة البداية دائمًا (يمين العربية ويسار الإنجليزية) وسهماها معكوسان في العربية.',
            'تحت ذلك شريط الصور المصغّرة الاثنتي عشرة، يلتف على سطرين في الجوال ولا يخرج عن الشاشة؛ المصغّرة الحالية بإطار سميك فاتح وحجم كامل والبقية باهتة، وكل مصغّرة زر يقفز إلى صورتها.',
            'لوحة المفاتيح: السهمان يقلّبان الصور (في العربية السهم الأيسر للتالية والأيمن للسابقة)، وEsc يغلق، وHome وEnd لأول صورة وآخرها؛ وعلى الجوال السحب جانبًا يقلّب والسحب للأسفل يغلق. سطر صغير يذكّر بالمفاتيح يظهر من 768px.'
          ],
          [
            'It opens over the page, full screen, on a fixed dark backdrop (the same in light and dark) so the pictures show their true colours; a modal dialog that traps focus, and on closing the focus returns to the picture that opened it.',
            'In the top bar: the project name at the start, then the «3 / 12» counter in the numerals font, and a round close key (×) named «Close» at the end.',
            'In the middle the picture, large, 4:3 on a phone and 16:9 from 768px, with its caption and credit under it; round «Previous» and «Next» keys: on a phone in a row under the picture, and from 768px on the two sides of the picture at mid-height, with Previous always on the start side (the right in Arabic, the left in English) and the arrows mirrored in Arabic.',
            'Under that the strip of the twelve thumbnails, wrapping onto two lines on a phone and never wider than the screen; the current thumbnail has a thick light frame and full strength, the others are dimmed, and each thumbnail is a key that jumps to its picture.',
            'Keyboard: the arrow keys page through the pictures (in Arabic the left arrow goes to the next and the right arrow to the previous), Esc closes, Home and End go to the first and the last; on a phone a sideways swipe pages and a downward swipe closes. A small line reminding of the keys shows from 768px.'
          ]
        ),
        tree: h(
          'div.pt-glviewer',
          { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pt-glviewer-title' },
          h(
            'div.pt-glviewer-top',
            h(
              'h2.pt-glviewer-title',
              { id: 'pt-glviewer-title' },
              both('منتجع «وادي عشار»، العلا', 'Wadi Ashar resort, AlUla')
            ),
            h(
              'p.pt-glviewer-count',
              { 'aria-live': 'polite' },
              h('span.pt-glviewer-sr', both('الصورة ', 'Picture ')),
              h('span', { dir: 'ltr' }, '3 / 12')
            ),
            h('button.pt-glviewer-close', { type: 'button', 'aria-label': both('إغلاق', 'Close') }, '×')
          ),
          h(
            'div.pt-glviewer-stage',
            h(
              'button.pt-glviewer-key.pt-glviewer-prev',
              { type: 'button', 'aria-label': both('الصورة السابقة', 'Previous picture') },
              both('→', '←')
            ),
            h(
              'figure.pt-glviewer-fig',
              h('div.pt-glviewer-pic.pt-glviewer-t1', {
                role: 'img',
                'aria-label': both(
                  'الفناء الداخلي للفيلا 12 عند الغروب، بجدران من الحجر الرملي المحلي وبركة ضحلة',
                  'The inner courtyard of villa 12 at sunset, with walls of local sandstone and a shallow pool'
                )
              }),
              h(
                'figcaption',
                both(
                  'الفناء الداخلي للفيلا 12 عند الغروب: جدران من الحجر الرملي المحلي تحفظ البرودة حتى المساء.',
                  'The inner courtyard of villa 12 at sunset: walls of local sandstone keep it cool into the evening.'
                ),
                h('span', both('تصوير: استوديو ظل', 'Photo: Thil Studio'))
              )
            ),
            h(
              'button.pt-glviewer-key.pt-glviewer-next',
              { type: 'button', 'aria-label': both('الصورة التالية', 'Next picture') },
              both('←', '→')
            )
          ),
          h(
            'ul.pt-glviewer-thumbs',
            { 'aria-label': both('كل صور المشروع', 'All the project’s pictures') },
            THUMBS.map(function (t, i) {
              return h(
                'li',
                h(
                  'button.pt-glviewer-thumb.pt-glviewer-t' + t,
                  i === 2
                    ? {
                        type: 'button',
                        'aria-current': 'true',
                        'aria-label': both('الصورة 3 (المعروضة)', 'Picture 3 (shown)')
                      }
                    : {
                        type: 'button',
                        'aria-label': { ar: 'الصورة ' + (i + 1), en: 'Picture ' + (i + 1) }
                      }
                )
              );
            })
          ),
          h(
            'p.pt-glviewer-keys',
            both('للتنقل: ', 'To move: '),
            h('kbd', '←'),
            ' ',
            h('kbd', '→'),
            both(' · للإغلاق: ', ' · to close: '),
            h('kbd', 'Esc')
          )
        ),
        css:
          '.pt-glviewer { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-rows: auto 1fr auto auto; align-content: start; gap: var(--space-4); padding: var(--space-3) var(--space-4) var(--space-5); background: var(--color-neutral-950); color: var(--color-neutral-50); font-family: var(--font-body); line-height: var(--line-height); }\n' +
          srCss('pt-glviewer') +
          tintCss('pt-glviewer') +
          '.pt-glviewer-top { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: var(--space-3); }\n' +
          '.pt-glviewer-title { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--font-size-base); font-weight: 600; }\n' +
          '.pt-glviewer-count { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-sm); color: color-mix(in srgb, var(--color-neutral-50) 75%, transparent); }\n' +
          '.pt-glviewer-close, .pt-glviewer-key { display: grid; place-items: center; inline-size: 44px; block-size: 44px; padding: 0; border: 1px solid color-mix(in srgb, var(--color-neutral-50) 30%, transparent); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-neutral-50) 12%, transparent); color: var(--color-neutral-50); font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
          '.pt-glviewer-close:focus-visible, .pt-glviewer-key:focus-visible, .pt-glviewer-thumb:focus-visible { outline: 2px solid var(--color-neutral-50); outline-offset: 2px; }\n' +
          '.pt-glviewer-stage { display: grid; grid-template-columns: 1fr 1fr; grid-template-areas: "fig fig" "prev next"; align-content: center; gap: var(--space-3); }\n' +
          '.pt-glviewer-fig { grid-area: fig; margin: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-glviewer-prev { grid-area: prev; justify-self: start; }\n' +
          '.pt-glviewer-next { grid-area: next; justify-self: end; }\n' +
          '.pt-glviewer-pic { aspect-ratio: 4 / 3; border-radius: var(--radius-sm); }\n' +
          '.pt-glviewer-fig figcaption { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); }\n' +
          '.pt-glviewer-fig figcaption span { color: color-mix(in srgb, var(--color-neutral-50) 65%, transparent); }\n' +
          '.pt-glviewer-thumbs { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); }\n' +
          '.pt-glviewer-thumb { display: block; inline-size: 44px; block-size: 44px; padding: 0; border: 2px solid transparent; border-radius: var(--radius-sm); opacity: 0.5; }\n' +
          '.pt-glviewer-thumb[aria-current] { border: 3px solid var(--color-neutral-50); opacity: 1; }\n' +
          '.pt-glviewer-keys { display: none; margin: 0; justify-self: center; font-size: var(--font-size-sm); color: color-mix(in srgb, var(--color-neutral-50) 65%, transparent); }\n' +
          '.pt-glviewer-keys kbd { padding: 0 var(--space-1); border: 1px solid color-mix(in srgb, var(--color-neutral-50) 35%, transparent); border-radius: var(--radius-sm); font-family: var(--font-numerals); }\n' +
          '@media (min-width: 768px) {\n  .pt-glviewer { padding: var(--space-4) var(--space-6) var(--space-5); gap: var(--space-5); }\n  .pt-glviewer-title { font-size: var(--font-size-lg); }\n  .pt-glviewer-stage { grid-template-columns: auto minmax(0, 960px) auto; grid-template-areas: "prev fig next"; justify-content: center; align-items: center; gap: var(--space-5); }\n  .pt-glviewer-prev, .pt-glviewer-next { justify-self: center; inline-size: 52px; block-size: 52px; }\n  .pt-glviewer-pic { aspect-ratio: 16 / 9; }\n  .pt-glviewer-fig figcaption { grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; font-size: var(--font-size-base); }\n  .pt-glviewer-thumb { inline-size: 64px; block-size: 48px; }\n  .pt-glviewer-keys { display: block; }\n}'
      }
    ]
  };
});

/*
 * Pattern «Website home» (catalog plan, phase 3, batch 5, 2026-12-08): the first page of a website, the one people
 * land on: a company's, a product's, a portfolio's, a clinic's or salon's, a real-estate site's, a government agency's,
 * a charity's; a store's, a restaurant's, a marketplace's; a news site's front page. A phone shows the same site
 * narrow. Three forms: a first screen with an offer, a storefront, a news front page. Each form is its markup (a tree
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
  function money(n) {
    return both(n + ' ر.س', 'SAR ' + n);
  }
  // A picture is a tinted block with its words for a screen reader; the tints come from the identity.
  function pic(c, tint, label) {
    return h('span.' + c + '-pic.' + c + '-tint-' + tint, { role: 'img', 'aria-label': label });
  }
  function tintCss(c) {
    return (
      '.' +
      c +
      '-tint-a { background: linear-gradient(135deg, var(--color-primary-100), var(--color-primary-300)); }\n' +
      '.' +
      c +
      '-tint-b { background: linear-gradient(135deg, var(--color-secondary-100), var(--color-secondary-300)); }\n' +
      '.' +
      c +
      '-tint-c { background: linear-gradient(135deg, var(--color-neutral-100), var(--color-neutral-300)); }\n' +
      '.' +
      c +
      '-tint-d { background: linear-gradient(135deg, var(--color-secondary-100), var(--color-primary-200)); }\n'
    );
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // Every band of the page runs edge to edge; its content stays in a centred column at most 1120px wide.
  function pageCss(c) {
    return (
      '.' +
      c +
      ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n' +
      '.' +
      c +
      ' > * { box-sizing: border-box; min-inline-size: 0; padding-inline: max(var(--space-4), calc((100% - 1120px) / 2)); }\n'
    );
  }
  function menuKey(c, label) {
    return h(
      'button.' + c + '-menu',
      { type: 'button', 'aria-expanded': 'false', 'aria-label': label },
      h('span'),
      h('span'),
      h('span')
    );
  }
  function menuCss(c) {
    return (
      '.' +
      c +
      '-menu { display: grid; place-content: center; gap: 4px; inline-size: 44px; block-size: 44px; flex: none; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-on-surface); }\n' +
      '.' +
      c +
      '-menu span { display: block; inline-size: 18px; block-size: 2px; border-radius: var(--radius-full); background: currentColor; }\n'
    );
  }
  function headCss(c) {
    return (
      '.' +
      c +
      '-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-head a { color: var(--color-accent-text); font-weight: 600; font-size: var(--font-size-sm); white-space: nowrap; }\n'
    );
  }

  /* ---------- hero: a company's first screen ---------- */
  var HERO_NAV = [
    both('الخدمات', 'Services'),
    both('أعمالنا', 'Our work'),
    both('عن الشركة', 'About'),
    both('الأخبار', 'News'),
    both('تواصل معنا', 'Contact')
  ];
  var STATS = [
    ['+15', both('سنة خبرة', 'years of practice')],
    ['320', both('مشروعًا مُسلَّمًا', 'projects delivered')],
    ['9', both('مدن في المملكة', 'cities in the Kingdom')]
  ];
  var CLIENTS = [
    both('نخيل للتطوير', 'Nakheel Development'),
    both('سدير القابضة', 'Sudair Holding'),
    both('أفق العقارية', 'Ufuq Real Estate'),
    both('بنيان', 'Bunyan'),
    both('مرافق', 'Marafiq')
  ];
  var SERVICES = [
    [
      '⌂',
      both('التصميم المعماري', 'Architectural design'),
      both(
        'مخططات سكنية وتجارية تراعي المناخ وكود البناء السعودي.',
        'Homes and offices drawn for the climate and the Saudi Building Code.'
      )
    ],
    [
      '◎',
      both('الإشراف على التنفيذ', 'Site supervision'),
      both(
        'مهندس مقيم وتقرير أسبوعي بالصور حتى التسليم.',
        'A resident engineer and a weekly photo report until handover.'
      )
    ],
    [
      '▦',
      both('التصميم الإنشائي', 'Structural design'),
      both(
        'حسابات إنشائية معتمدة للفلل والأبراج والمستودعات.',
        'Certified structural calculations for villas, towers and warehouses.'
      )
    ],
    [
      '◷',
      both('إدارة المشاريع', 'Project management'),
      both(
        'جدول زمني وميزانية واضحة، ولوحة متابعة للمالك.',
        'A clear schedule and budget, with a tracking board for the owner.'
      )
    ]
  ];
  var WORK = [
    [
      'a',
      both('برج الملقا السكني', 'Al Malqa Residential Tower'),
      both('سكني · الرياض · 2025', 'Residential · Riyadh · 2025')
    ],
    [
      'b',
      both('مجمع واحة الأعمال', 'Business Oasis Complex'),
      both('تجاري · جدة · 2024', 'Commercial · Jeddah · 2024')
    ],
    [
      'd',
      both('مدرسة الريان النموذجية', 'Al Rayyan Model School'),
      both('حكومي · الدمام · 2023', 'Public · Dammam · 2023')
    ]
  ];
  var KINDS = [both('الكل', 'All'), both('سكني', 'Residential'), both('تجاري', 'Commercial'), both('حكومي', 'Public')];
  var FOOT_COLS = [
    [
      both('الشركة', 'Company'),
      [both('عن رواسي', 'About Rawasi'), both('فريقنا', 'Our team'), both('الوظائف', 'Careers')]
    ],
    [
      both('الخدمات', 'Services'),
      [both('التصميم المعماري', 'Architecture'), both('الإشراف', 'Supervision'), both('إدارة المشاريع', 'Management')]
    ],
    [
      both('تواصل', 'Contact'),
      [both('920011482', '920011482'), both('info@rawasi.sa', 'info@rawasi.sa'), both('لينكدإن', 'LinkedIn')]
    ]
  ];

  /* ---------- shop: a storefront ---------- */
  var DEPTS = [
    both('القهوة والشاي', 'Coffee and tea'),
    both('البخور والعطور', 'Incense and scents'),
    both('المطبخ', 'Kitchen'),
    both('المفارش', 'Bedding'),
    both('الديكور', 'Decor'),
    both('الهدايا', 'Gifts')
  ];
  var DEPT_TINTS = ['a', 'b', 'c', 'd', 'b', 'a'];
  var PRODUCTS = [
    {
      name: both('دلّة قهوة نحاسية 1 لتر', 'Copper coffee pot, 1 L'),
      price: 189,
      was: 239,
      rate: '4.8',
      n: 212,
      t: 'a',
      off: 20
    },
    { name: both('طقم فناجين بورسلين 6 قطع', 'Porcelain cup set, 6 pieces'), price: 95, rate: '4.6', n: 148, t: 'b' },
    { name: both('مبخرة خشب الجوز', 'Walnut wood incense burner'), price: 140, rate: '4.9', n: 87, t: 'c', fav: true },
    { name: both('ترمس قهوة حافظ للحرارة', 'Thermal coffee flask'), price: 75, rate: '4.5', n: 301, t: 'd', out: true }
  ];
  var PAYS = [
    both('مدى', 'mada'),
    both('فيزا', 'Visa'),
    both('ماستركارد', 'Mastercard'),
    'Apple Pay',
    'STC Pay',
    both('تابي', 'Tabby'),
    both('تمارا', 'Tamara')
  ];
  var REVIEWS = [
    [
      '5',
      both(
        'الدلّة وصلت خلال يومين ومغلّفة بعناية، والنحاس ثقيل وفخم. أنصح بها.',
        'The pot came in two days, carefully wrapped, and the copper is heavy and fine. Recommended.'
      ),
      both('نورة الشهري', 'Noura Alshehri'),
      both('دلّة قهوة نحاسية', 'Copper coffee pot')
    ],
    [
      '4',
      both(
        'الفناجين جميلة جدًا، فقط تمنيت لو كان الصحن أعمق قليلًا.',
        'The cups are lovely; I only wished the saucers were a little deeper.'
      ),
      both('عبدالله الدوسري', 'Abdullah Aldosari'),
      both('طقم فناجين بورسلين', 'Porcelain cup set')
    ],
    [
      '5',
      both(
        'قسّمت المبلغ مع تمارا بسهولة، والاستبدال كان سريعًا.',
        'Splitting the price with Tamara was easy, and the exchange was quick.'
      ),
      both('ريم الحربي', 'Reem Alharbi'),
      both('مبخرة خشب الجوز', 'Walnut incense burner')
    ]
  ];

  /* ---------- front: a news front page ---------- */
  var SECTIONS = [
    both('الرئيسية', 'Home'),
    both('محليات', 'Local'),
    both('اقتصاد', 'Economy'),
    both('رياضة', 'Sport'),
    both('تقنية', 'Tech'),
    both('ثقافة', 'Culture'),
    both('رأي', 'Opinion')
  ];
  var SECOND = [
    [
      'b',
      both('رياضة', 'Sport'),
      both(
        'الهلال إلى نصف نهائي كأس الملك بعد فوز صعب على الاتفاق',
        'Al Hilal reach the King’s Cup semi-final after a hard win over Al Ettifaq'
      ),
      both('منذ ساعة', '1 hour ago')
    ],
    [
      'c',
      both('تقنية', 'Tech'),
      both(
        'منصة وطنية لتعليم البرمجة لطلاب المرحلة المتوسطة',
        'A national platform teaches coding to middle-school pupils'
      ),
      both('منذ 3 ساعات', '3 hours ago')
    ],
    [
      'd',
      both('ثقافة', 'Culture'),
      both('موسم الدرعية يعود بـ12 فعالية خلال ديسمبر', 'Diriyah Season returns with 12 events in December'),
      both('منذ 4 ساعات', '4 hours ago')
    ],
    [
      'a',
      both('محليات', 'Local'),
      both('أمطار رعدية متوقعة على منطقة عسير حتى الجمعة', 'Thunderstorms expected over Asir until Friday'),
      both('منذ 5 ساعات', '5 hours ago')
    ]
  ];
  var LATEST = [
    [
      'c',
      both('اقتصاد', 'Economy'),
      both('8 ديسمبر', '8 Dec'),
      both('4 دقائق', '4 min'),
      both('مؤشر السوق يغلق مرتفعًا بدعم من أسهم البنوك', 'The market index closes higher on bank shares')
    ],
    [
      'b',
      both('محليات', 'Local'),
      both('8 ديسمبر', '8 Dec'),
      both('3 دقائق', '3 min'),
      both('فتح التسجيل في برنامج الإسكان للدفعة الجديدة', 'Registration opens for the new housing programme round')
    ],
    [
      'd',
      both('تقنية', 'Tech'),
      both('7 ديسمبر', '7 Dec'),
      both('6 دقائق', '6 min'),
      both('شركات ناشئة سعودية تجمع 450 مليون ريال في شهر', 'Saudi start-ups raise SAR 450 million in a month')
    ],
    [
      'a',
      both('ثقافة', 'Culture'),
      both('7 ديسمبر', '7 Dec'),
      both('5 دقائق', '5 min'),
      both('معرض جدة للكتاب يستقبل 900 دار نشر', 'Jeddah Book Fair hosts 900 publishers')
    ]
  ];
  var MOST = [
    [
      both(
        'كيف تحسب مكافأة نهاية الخدمة بعد التعديلات الجديدة؟',
        'How to work out end-of-service pay after the new rules'
      ),
      both('اقتصاد', 'Economy')
    ],
    [
      both('مواعيد قطار الرياض في إجازة منتصف العام', 'Riyadh Metro times over the mid-year break'),
      both('محليات', 'Local')
    ],
    [both('10 مقاهٍ جديدة في الخبر تستحق الزيارة', '10 new cafés in Khobar worth a visit'), both('ثقافة', 'Culture')],
    [both('النصر يعلن تجديد عقد مدربه حتى 2028', 'Al Nassr renew their coach until 2028'), both('رياضة', 'Sport')],
    [both('ما الذي يتغير في نظام العمل عن بُعد؟', 'What changes in the remote-work rules?'), both('رأي', 'Opinion')]
  ];
  var TILES = [
    [both('محليات', 'Local'), both('#الرياض · #الطقس', '#Riyadh · #Weather')],
    [both('اقتصاد', 'Economy'), both('#الميزانية · #الأسهم', '#Budget · #Stocks')],
    [both('رياضة', 'Sport'), both('#دوري_روشن · #كأس_الملك', '#RoshnLeague · #KingsCup')],
    [both('تقنية', 'Tech'), both('#الذكاء_الاصطناعي · #الشركات_الناشئة', '#AI · #Startups')],
    [both('ثقافة', 'Culture'), both('#معرض_الكتاب · #السينما', '#BookFair · #Cinema')],
    [both('رأي', 'Opinion'), both('#كتّاب_الأفق', '#UfuqWriters')]
  ];

  return {
    id: 'siteHome',
    forms: [
      {
        id: 'hero',
        name: both('شاشة أولى وعرض', 'A first screen with an offer'),
        fit: both(
          'لرئيسية شركة أو منتج أو معرض أعمال أو عيادة أو جهة حكومية أو جمعية: ما تقدّمه ولمن، ثم الإجراء الأول',
          'For the home of a company, a product, a portfolio, a clinic, an agency or a charity: what it offers and to whom, then the first action'
        ),
        layout: both(
          [
            'الترويسة ثابتة أعلى الصفحة: الشعار في البداية، ثم روابط الصفحات، ثم اللغة وزر بإطار بلون الأساسي («اطلب عرض سعر») في النهاية، لأن الزر الأساسي الوحيد في الصفحة هو زر الشاشة الأولى؛ على الجوال تُطوى الروابط واللغة في زر قائمة في النهاية بجانب ذلك الزر.',
            'الشاشة الأولى: سطر صغير بخلفية خفيفة، ثم جملة واحدة بأكبر حجم تقول ما يُقدَّم ولمن، ثم سطر قصير، ثم الإجراء الرئيسي للصفحة: زران (أساسي «اطلب استشارة» وآخر بإطار «شاهد أعمالنا»)، أو مربع بحث عريض مكانهما حين يكون البحث هو الإجراء (عقار، خدمات جهة حكومية)، أو مبالغ تبرع سريعة (50، 100، 500 ر.س) لجمعية؛ تحته سطر طمأنة صغير.',
            'على الجوال الصورة تحت النص؛ من 768px النص في البداية والصورة أو لقطة المنتج بجانبه، وعلى الصورة بطاقة صغيرة باسم المشروع وسنته.',
            'ثم شريط بخلفية السطح: أرقام قصيرة (الرقم كبير والكلمة تحته، ثلاثة في صف) ثم شعارات العملاء كأسماء رمادية تلتف.',
            'ثم شريط بطاقات الخدمات أو المزايا: رمز في مربع، عنوان، سطر، و«اعرف المزيد»، كل بطاقة تفتح صفحتها؛ عمود واحد على الجوال وأربعة من 768px. بقية ما تذكره الشاشة يأخذ الشكل نفسه (عنوان و«عرض الكل» في نهايته ثم صف بطاقات): آخر الأخبار، «كيف يعمل» بثلاث خطوات، الفروع بساعات اليوم و«مفتوح الآن»، المشاريع العاجلة بشريط تقدّم.',
            'ثم مختارات من الأعمال: عنوان، أزرار تصفية بالنوع (المختار بلون الأساسي)، ثم بطاقات بصورة كبيرة والاسم والنوع والمدينة والسنة؛ عمود واحد على الجوال وثلاثة من 768px.',
            'ثم اقتباس عميل في الوسط باسمه ودوره وأحرف اسمه، ثم شريط دعوة أخير بلون الأساسي بزرين، ثم التذييل: أعمدة روابط وتواصل، وسطر أخير فيه حقوق النشر ورقم السجل التجاري والرقم الضريبي.'
          ],
          [
            'The header stays at the top of the page: the logo at the start, then the page links, then the language and a key outlined in the primary colour («Request a quote») at the end, because the page’s one primary key is the first screen’s; on a phone the links and the language fold into a menu key at the end, next to that key.',
            'The first screen: a small line on a light tint, then one sentence in the largest size saying what is offered and to whom, then a short line, then the page’s main action: two keys (a primary «Ask for a consultation» and an outlined «See our work»), or a wide search box in their place where searching is the action (property, an agency’s services), or quick giving amounts (SAR 50, 100, 500) for a charity; under it a small reassuring line.',
            'On a phone the picture sits under the text; from 768px the text is at the start and the picture or product shot beside it, with a small card on the picture naming the project and its year.',
            'Then a band on the surface colour: short numbers (the number large, its word under it, three in a row), then client logos as grey wordmarks that wrap.',
            'Then a band of service or feature cards: an icon in a square, a title, one line and «Learn more», each card opening its page; one column on a phone, four from 768px. The other sections the screen lists take the same shape (a heading with «See all» at its end, then a row of cards): latest news, «how it works» in three steps, branches with today’s hours and «Open now», urgent projects with a progress bar.',
            'Then a selection of work: a heading, filter keys by kind (the chosen one in the primary colour), then cards with a large picture, the name, the kind, the city and the year; one column on a phone, three from 768px.',
            'Then a centred client quote with the name, role and initials, then a last call band in the primary colour with two keys, then the footer: link and contact columns, and a last line with the copyright, the commercial registration and the VAT number.'
          ]
        ),
        // The same layout beside the website parts the user chose (js/core/patterns.js, fitted).
        site: [
          {
            part: 'header',
            name: 'The header',
            at: 'pt-shhero-bar',
            holds:
              'It holds what "Navigation" below lists. Its key is a secondary button, because the one primary button of the page is the first screen’s; on a phone the key stays beside the menu key.'
          },
          {
            part: 'hero',
            name: 'The first screen',
            at: 'pt-shhero-first',
            holds:
              'It says: a small line, then one sentence in the largest size on what is offered and to whom, then a short line, then the page’s main action; where searching or giving is the action, a wide search box (property, an agency’s services) or quick giving amounts (SAR 50, 100, 500) take the place of the keys. A picture of a real project says its name and its year.'
          },
          {
            part: 'stats',
            name: 'Then the short numbers',
            at: 'pt-shhero-stats',
            like: ['counters'],
            text: 'Then a band on the surface colour with the short numbers: the number large, its word under it, three in a row.'
          },
          {
            part: 'logos',
            name: 'Then the client logos',
            at: 'pt-shhero-logos',
            like: ['strip'],
            text: 'In the same band, after the numbers, the client logos as grey wordmarks that wrap.'
          },
          {
            part: 'features',
            name: 'Then the services or features, under a heading with «See all» at its end',
            at: 'pt-shhero-services',
            like: ['grid'],
            text: 'Then a band of service or feature cards: an icon in its container (Iconography), a title, one line and «Learn more», each card opening its page; one column on a phone, four from 768px.',
            holds: 'Each one opens its page.'
          },
          {
            text: 'The other sections the screen lists take a heading with «See all» at its end, then a row of cards: latest news, «how it works» in three steps, branches with today’s hours and «Open now», urgent projects with a progress bar.'
          },
          {
            part: 'gallery',
            name: 'Then a selection of work, under a heading and filter keys by kind (the chosen one in the primary colour)',
            at: 'pt-shhero-work',
            like: ['grid'],
            text: 'Then a selection of work: a heading, filter keys by kind (the chosen one in the primary colour), then cards with a large picture, the name, the kind, the city and the year; one column on a phone, three from 768px.',
            holds: 'Under each picture: the name, the kind, the city and the year.'
          },
          {
            part: 'testimonials',
            name: 'Then the client’s words',
            at: 'pt-shhero-quote',
            holds: 'With the name, the role and the initials.'
          },
          {
            part: 'cta',
            name: 'Then the last call',
            at: 'pt-shhero-call',
            like: ['band'],
            text: 'Then a last call band in the primary colour, with a title, a line and its keys.',
            holds: 'A title, a line and its keys.'
          },
          {
            part: 'footer',
            name: 'Then the footer',
            at: 'pt-shhero-foot',
            holds:
              'It holds the link and contact columns, and a last line with the copyright, the commercial registration and the VAT number.'
          }
        ],
        boxed: {
          ar: ['رمز في مربع', 'رمز في حاويته'],
          en: ['an icon in a square', 'an icon in its container (Iconography)']
        },
        icons: ['pt-shhero-icon'],
        tree: h(
          'main.pt-shhero',
          h(
            'header.pt-shhero-bar',
            h(
              'a.pt-shhero-logo',
              { href: '#' },
              h('span.pt-shhero-mark', { 'aria-hidden': 'true' }, both('ر', 'R')),
              both('رواسي', 'Rawasi')
            ),
            h(
              'nav.pt-shhero-nav',
              { 'aria-label': both('الصفحات', 'Pages') },
              h(
                'ul',
                HERO_NAV.map(function (n) {
                  return h('li', h('a', { href: '#' }, n));
                })
              )
            ),
            h(
              'div.pt-shhero-tools',
              h(
                'a.pt-shhero-lang',
                { href: '#', hreflang: both('en', 'ar'), 'aria-label': both('English', 'Arabic') },
                both('English', 'AR')
              ),
              h('a.pt-shhero-cta', { href: '#' }, both('اطلب عرض سعر', 'Request a quote')),
              menuKey('pt-shhero', both('القائمة', 'Menu'))
            )
          ),
          h(
            'section.pt-shhero-first',
            { 'aria-labelledby': 'pt-shhero-title' },
            h(
              'div.pt-shhero-text',
              h('p.pt-shhero-eyebrow', both('مكتب هندسي سعودي منذ 2009', 'A Saudi engineering office since 2009')),
              h(
                'h1.pt-shhero-title',
                { id: 'pt-shhero-title' },
                both(
                  'نصمّم مشاريع البناء ونُشرف عليها، من الفكرة حتى تسليم المفتاح',
                  'We design building projects and see them through, from the first sketch to the keys'
                )
              ),
              h(
                'p.pt-shhero-lead',
                both(
                  'للمطوّرين والجهات الحكومية والأسر في الرياض وجدة والدمام، بفريق من 60 مهندسًا معتمدًا.',
                  'For developers, public bodies and families in Riyadh, Jeddah and Dammam, with a team of 60 licensed engineers.'
                )
              ),
              h(
                'div.pt-shhero-keys',
                h('a.pt-shhero-primary', { href: '#' }, both('اطلب استشارة', 'Ask for a consultation')),
                h('a.pt-shhero-ghost', { href: '#' }, both('شاهد أعمالنا', 'See our work'))
              ),
              h(
                'p.pt-shhero-note',
                both(
                  'الاستشارة الأولى مجانية، ونردّ خلال يوم عمل.',
                  'The first consultation is free; we answer within a working day.'
                )
              )
            ),
            h(
              'figure.pt-shhero-shot',
              h('span.pt-shhero-photo', {
                role: 'img',
                'aria-label': both(
                  'صورة برج الملقا السكني في الرياض',
                  'A picture of Al Malqa Residential Tower in Riyadh'
                )
              }),
              h(
                'figcaption.pt-shhero-cap',
                h('strong', both('برج الملقا السكني', 'Al Malqa Tower')),
                h('span', both('الرياض · سُلّم 2025', 'Riyadh · handed over 2025'))
              )
            )
          ),
          h(
            'section.pt-shhero-trust',
            { 'aria-label': both('بالأرقام', 'In numbers') },
            h(
              'dl.pt-shhero-stats',
              STATS.map(function (s) {
                return h('div', h('dt', s[1]), h('dd', { dir: 'ltr' }, s[0]));
              })
            ),
            h(
              'div.pt-shhero-logos',
              h('p', both('يثق بنا', 'Trusted by')),
              h(
                'ul',
                CLIENTS.map(function (n) {
                  return h('li', n);
                })
              )
            )
          ),
          h(
            'section.pt-shhero-band',
            { 'aria-labelledby': 'pt-shhero-services' },
            h(
              'div.pt-shhero-head',
              h('h2', { id: 'pt-shhero-services' }, both('خدماتنا', 'Our services')),
              h('a', { href: '#' }, both('كل الخدمات', 'All services'))
            ),
            h(
              'ul.pt-shhero-services',
              SERVICES.map(function (s) {
                return h(
                  'li',
                  h(
                    'a.pt-shhero-service',
                    { href: '#' },
                    h('span.pt-shhero-icon', { 'aria-hidden': 'true' }, s[0]),
                    h('h3', s[1]),
                    h('p', s[2]),
                    h('span.pt-shhero-more', both('اعرف المزيد', 'Learn more'))
                  )
                );
              })
            )
          ),
          h(
            'section.pt-shhero-band',
            { 'aria-labelledby': 'pt-shhero-work' },
            h(
              'div.pt-shhero-head',
              h('h2', { id: 'pt-shhero-work' }, both('مختارات من أعمالنا', 'Selected work')),
              h('a', { href: '#' }, both('كل الأعمال', 'All work'))
            ),
            h(
              'div.pt-shhero-chips',
              { role: 'group', 'aria-label': both('نوع المشروع', 'Kind of project') },
              KINDS.map(function (k, i) {
                return h('button.pt-shhero-chip', { type: 'button', 'aria-pressed': i ? 'false' : 'true' }, k);
              })
            ),
            h(
              'ul.pt-shhero-work',
              WORK.map(function (w) {
                return h(
                  'li',
                  h(
                    'a.pt-shhero-project',
                    { href: '#' },
                    pic('pt-shhero', w[0], w[1]),
                    h('h3', w[1]),
                    h('p.pt-shhero-kind', w[2])
                  )
                );
              })
            )
          ),
          h(
            'figure.pt-shhero-quote',
            h(
              'blockquote',
              h(
                'p',
                both(
                  '«التزموا بالجدول وسلّمونا المشروع قبل موعده بأسبوعين، والتقرير الأسبوعي جعلنا مطمئنين طوال الوقت.»',
                  '“They kept to the schedule and handed the project over two weeks early; the weekly report kept us at ease all along.”'
                )
              )
            ),
            h(
              'figcaption.pt-shhero-who',
              h('span.pt-shhero-face', { 'aria-hidden': 'true' }, both('خع', 'KO')),
              h(
                'span',
                h('strong', both('م. خالد العتيبي', 'Eng. Khalid Alotaibi')),
                h('span', both('مدير المشاريع، نخيل للتطوير', 'Projects director, Nakheel Development'))
              )
            )
          ),
          h(
            'section.pt-shhero-call',
            { 'aria-labelledby': 'pt-shhero-call' },
            h(
              'h2',
              { id: 'pt-shhero-call' },
              both('عندك مشروع؟ لنبدأ من الفكرة', 'Have a project? Let’s start from the idea')
            ),
            h(
              'p',
              both(
                'جلسة أولى مجانية مدتها 30 دقيقة، حضوريًا أو عن بُعد.',
                'A free first session of 30 minutes, in person or online.'
              )
            ),
            h(
              'div.pt-shhero-keys',
              h('a.pt-shhero-invert', { href: '#' }, both('احجز الاستشارة', 'Book the consultation')),
              h('a.pt-shhero-line', { href: '#' }, both('واتساب', 'WhatsApp'))
            )
          ),
          h(
            'footer.pt-shhero-foot',
            h(
              'div.pt-shhero-cols',
              h(
                'div.pt-shhero-about',
                h(
                  'a.pt-shhero-logo',
                  { href: '#' },
                  h('span.pt-shhero-mark', { 'aria-hidden': 'true' }, both('ر', 'R')),
                  both('رواسي', 'Rawasi')
                ),
                h(
                  'p',
                  both(
                    'طريق الملك فهد، حي العليا، الرياض. من الأحد إلى الخميس، 8 ص – 5 م.',
                    'King Fahd Road, Al Olaya, Riyadh. Sunday to Thursday, 8 AM – 5 PM.'
                  )
                )
              ),
              FOOT_COLS.map(function (col) {
                return h(
                  'nav.pt-shhero-col',
                  { 'aria-label': col[0] },
                  h('h2', col[0]),
                  h(
                    'ul',
                    col[1].map(function (l) {
                      return h('li', h('a', { href: '#' }, l));
                    })
                  )
                );
              })
            ),
            h(
              'div.pt-shhero-legal',
              h('p', both('© 2026 رواسي للاستشارات الهندسية', '© 2026 Rawasi Engineering Consultants')),
              h('p', both('السجل التجاري 1010458721', 'CR 1010458721')),
              h('p', both('الرقم الضريبي 310245678900003', 'VAT 310245678900003')),
              h('a', { href: '#' }, both('الخصوصية والشروط', 'Privacy and terms'))
            )
          )
        ),
        css:
          pageCss('pt-shhero') +
          menuCss('pt-shhero') +
          headCss('pt-shhero') +
          tintCss('pt-shhero') +
          '.pt-shhero-bar { position: sticky; inset-block-start: 0; z-index: 2; display: flex; align-items: center; gap: var(--space-4); min-block-size: 64px; background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-shhero-logo { display: inline-flex; align-items: center; gap: var(--space-2); color: inherit; text-decoration: none; font-family: var(--font-heading); font-weight: 700; font-size: var(--font-size-lg); }\n' +
          '.pt-shhero-mark { display: grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-base); }\n' +
          '.pt-shhero-nav { display: none; }\n' +
          '.pt-shhero-nav ul { list-style: none; margin: 0; padding: 0; display: flex; gap: var(--space-5); }\n' +
          '.pt-shhero-nav a { color: var(--color-on-surface); text-decoration: none; font-weight: 500; }\n' +
          '.pt-shhero-tools { margin-inline-start: auto; display: flex; align-items: center; gap: var(--space-2); }\n' +
          '.pt-shhero-lang { display: none; color: var(--color-on-surface); font-size: var(--font-size-sm); font-weight: 600; text-decoration: none; }\n' +
          '.pt-shhero-cta { display: inline-flex; align-items: center; min-block-size: 40px; padding-inline: var(--space-4); border-radius: var(--button-radius); border: 1.5px solid var(--color-primary); background: transparent; color: var(--color-accent-text); font-weight: 700; font-size: var(--font-size-sm); text-decoration: none; white-space: nowrap; }\n' +
          '.pt-shhero-first { display: grid; gap: var(--space-6); padding-block: var(--space-7); background: linear-gradient(180deg, color-mix(in srgb, var(--color-primary) 7%, var(--color-background)), var(--color-background)); }\n' +
          '.pt-shhero-text { display: grid; gap: var(--space-4); align-content: center; justify-items: start; }\n' +
          '.pt-shhero-eyebrow { margin: 0; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-shhero-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.35; text-wrap: balance; }\n' +
          '.pt-shhero-lead { margin: 0; max-inline-size: 36em; color: var(--color-muted-text); }\n' +
          '.pt-shhero-keys { display: flex; flex-wrap: wrap; gap: var(--space-3); }\n' +
          '.pt-shhero-primary, .pt-shhero-ghost, .pt-shhero-invert, .pt-shhero-line { display: inline-flex; align-items: center; justify-content: center; min-block-size: 48px; padding-inline: var(--space-5); border-radius: var(--button-radius); font-weight: 700; text-decoration: none; }\n' +
          '.pt-shhero-primary { background: var(--color-primary); color: var(--color-on-primary); box-shadow: var(--shadow-sm); }\n' +
          '.pt-shhero-ghost { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-shhero-note { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shhero-shot { position: relative; margin: 0; }\n' +
          '.pt-shhero-photo { display: block; aspect-ratio: 4 / 3; border-radius: var(--radius-lg); background: linear-gradient(0deg, color-mix(in srgb, var(--color-primary-900) 30%, transparent), transparent 60%), linear-gradient(135deg, var(--color-primary-200), var(--color-secondary-300)); box-shadow: var(--shadow-md); }\n' +
          '.pt-shhero-cap { position: absolute; inset-inline-start: var(--space-3); inset-block-end: var(--space-3); display: grid; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); box-shadow: var(--shadow-sm); font-size: var(--font-size-sm); }\n' +
          '.pt-shhero-cap span { color: var(--color-muted-text); }\n' +
          '.pt-shhero-trust { display: grid; gap: var(--space-5); padding-block: var(--space-6); background: var(--color-surface); border-block: 1px solid var(--color-border); }\n' +
          '.pt-shhero-stats { margin: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); text-align: center; }\n' +
          '.pt-shhero-stats div { display: flex; flex-direction: column-reverse; gap: var(--space-1); }\n' +
          '.pt-shhero-stats dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shhero-stats dd { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-2xl); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-shhero-logos { display: grid; gap: var(--space-3); }\n' +
          '.pt-shhero-logos p { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shhero-logos ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-5); }\n' +
          '.pt-shhero-logos li { font-family: var(--font-heading); font-weight: 700; color: var(--color-muted-text); letter-spacing: 0.02em; }\n' +
          '.pt-shhero-band { display: grid; gap: var(--space-4); padding-block: var(--space-7); }\n' +
          '.pt-shhero-band + .pt-shhero-band { padding-block-start: 0; }\n' +
          '.pt-shhero-services, .pt-shhero-work { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-shhero-service { box-sizing: border-box; block-size: 100%; display: grid; grid-template-columns: auto minmax(0, 1fr); align-content: start; gap: var(--space-1) var(--space-4); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: inherit; text-decoration: none; }\n' +
          '.pt-shhero-service > :not(.pt-shhero-icon) { grid-column: 2; }\n' +
          '.pt-shhero-icon { grid-row: 1 / span 3; display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-lg); }\n' +
          '.pt-shhero-service h3, .pt-shhero-project h3 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-shhero-service p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shhero-more { color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-shhero-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-shhero-chip { min-block-size: 36px; padding-inline: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-shhero-chip[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-shhero-work { gap: var(--space-5); }\n' +
          '.pt-shhero-project { display: grid; gap: var(--space-2); color: inherit; text-decoration: none; }\n' +
          '.pt-shhero-pic { display: block; aspect-ratio: 16 / 10; border-radius: var(--radius-lg); }\n' +
          '.pt-shhero-kind { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shhero-quote { display: grid; justify-items: center; gap: var(--space-4); margin: 0; padding-block: var(--space-7); text-align: center; background: var(--color-surface); border-block: 1px solid var(--color-border); }\n' +
          '.pt-shhero-quote blockquote { margin: 0; max-inline-size: 36em; font-family: var(--font-heading); font-size: var(--font-size-lg); line-height: 1.7; }\n' +
          '.pt-shhero-quote blockquote p { margin: 0; }\n' +
          '.pt-shhero-who { display: flex; align-items: center; gap: var(--space-3); text-align: start; font-size: var(--font-size-sm); }\n' +
          '.pt-shhero-who > span:last-child { display: grid; }\n' +
          '.pt-shhero-who > span:last-child span { color: var(--color-muted-text); }\n' +
          '.pt-shhero-face { display: grid; place-items: center; inline-size: 48px; block-size: 48px; border-radius: var(--radius-full); background: var(--color-secondary-100); color: var(--color-neutral-900); font-weight: 700; }\n' +
          '.pt-shhero-call { display: grid; justify-items: start; gap: var(--space-3); padding-block: var(--space-7); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-shhero-call h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-shhero-call p { margin: 0; }\n' +
          '.pt-shhero-invert { background: var(--color-on-primary); color: var(--color-primary); }\n' +
          '.pt-shhero-line { border: 1px solid currentColor; color: var(--color-on-primary); }\n' +
          '.pt-shhero-foot { display: grid; gap: var(--space-6); padding-block: var(--space-7) var(--space-5); background: var(--color-surface); font-size: var(--font-size-sm); }\n' +
          '.pt-shhero-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); }\n' +
          '.pt-shhero-about { grid-column: 1 / -1; display: grid; justify-items: start; gap: var(--space-3); }\n' +
          '.pt-shhero-about p { margin: 0; max-inline-size: 30em; color: var(--color-muted-text); }\n' +
          '.pt-shhero-col h2 { margin: 0; margin-block-end: var(--space-2); font-size: var(--font-size-base); }\n' +
          '.pt-shhero-col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-shhero-col a { color: var(--color-muted-text); text-decoration: none; overflow-wrap: anywhere; }\n' +
          '.pt-shhero-legal { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); color: var(--color-muted-text); }\n' +
          '.pt-shhero-legal p { margin: 0; font-family: var(--font-numerals); }\n' +
          '.pt-shhero-legal a { color: var(--color-accent-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-shhero-nav { display: block; }\n  .pt-shhero-lang { display: inline; }\n  .pt-shhero-menu { display: none; }\n  .pt-shhero-first { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: center; gap: var(--space-8); padding-block: var(--space-8); }\n  .pt-shhero-title { font-size: var(--font-size-3xl); }\n  .pt-shhero-lead { font-size: var(--font-size-lg); }\n  .pt-shhero-trust { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); align-items: center; gap: var(--space-7); }\n  .pt-shhero-logos p { text-align: start; }\n  .pt-shhero-logos ul { justify-content: start; }\n  .pt-shhero-band { padding-block: var(--space-8); gap: var(--space-5); }\n  .pt-shhero-band + .pt-shhero-band { padding-block-start: 0; }\n  .pt-shhero-services { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-4); }\n  .pt-shhero-service { grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding: var(--space-5); }\n  .pt-shhero-service > :not(.pt-shhero-icon) { grid-column: auto; }\n  .pt-shhero-icon { grid-row: auto; margin-block-end: var(--space-2); }\n  .pt-shhero-pic { aspect-ratio: 4 / 3; }\n  .pt-shhero-work { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n  .pt-shhero-call { grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-6); }\n  .pt-shhero-call h2, .pt-shhero-call p { grid-column: 1; }\n  .pt-shhero-call .pt-shhero-keys { grid-column: 2; grid-row: 1 / span 2; }\n  .pt-shhero-cols { grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr)); }\n  .pt-shhero-about { grid-column: auto; }\n  .pt-shhero-legal a { margin-inline-start: auto; }\n}'
      },
      {
        id: 'shop',
        name: both('واجهة متجر', 'A storefront'),
        fit: both(
          'لرئيسية متجر أو مطعم يبيع أونلاين أو سوق يجمع البائعين',
          'For the home of a store, a restaurant that sells online, or a marketplace of sellers'
        ),
        layout: both(
          [
            'الترويسة ثابتة أعلى الصفحة: الشعار في البداية، وحقل البحث أعرض ما فيها، ثم الحساب والمفضلة والسلة بعدد ما فيها في النهاية، وتحتها صف الأقسام من 768px؛ على الجوال زر الأقسام في البداية والبحث في صف كامل تحتها. تحت الترويسة سطر رفيع «التوصيل إلى» بالمدينة والحي و«تغيير»: المطعم يضع هنا الفرع المختار (مفتوح أو مغلق) وطرق الطلب، والسوق عمليات البحث الأخيرة.',
            'بانر عرض واحد في كل مرة (سطر صغير، عنوان، مدة العرض، زر، صورة) لا يتقلّب وحده؛ تحته نقاط حين تكون العروض عدة، والحالية أعرض ومعلَّمة. على الجوال النص وحده على بطاقة بخلفية ملوّنة، ومن 768px الصورة بجانبه.',
            'شريط الوعود: الشحن المجاني من مبلغ معيّن، الإرجاع خلال 14 يومًا، وطرق الدفع (مدى، Apple Pay، تابي، تمارا)؛ مكدّسة على الجوال وثلاثة في صف من 768px (والسوق يضع هنا حماية المشتري).',
            'مربعات الأقسام: صورة واسم، شبكة تلتف بثلاثة في الصف على الجوال وستة في صف من 768px.',
            '«الأكثر مبيعًا» بعنوان و«عرض الكل»، ثم بطاقات منتجات: منتجان في الصف على الجوال وأربعة من 768px؛ في البطاقة صورة عليها شارة الخصم وزر المفضلة، الاسم، التقييم وعدده، السعر بالريال والسعر القديم مشطوبًا، وزر «أضف» سريع؛ النافد يقول «نفدت الكمية» وزره معطّل. السوق يضيف اسم البائع وتقييمه، و«شوهد مؤخرًا» يكرّر هذا الصف.',
            'عرض محدود: صورة، عنوان، سعر، عدّاد بالساعات والدقائق والثواني (كل رقم بكلمته)، وما بيع من الكمية بشريط، وزر؛ جنبًا إلى جنب من 768px. ثم آراء العملاء: المتوسط والعدد، ثم ثلاث بطاقات (النجوم ورقمها، النص، الاسم و«مشترٍ موثّق») في عمود على الجوال وثلاثة في صف من 768px.',
            'التذييل: أعمدة روابط، وشارات طرق الدفع بأسمائها، واللغة والعملة، وسطر أخير بحقوق النشر ورقم السجل التجاري والرقم الضريبي.'
          ],
          [
            'The header stays at the top of the page: the logo at the start, the search field the widest thing in it, then account, wishlist and the cart with its count at the end, and the departments in a row under it from 768px; on a phone a departments key at the start and the search on a full row of its own. Under the header a thin «Delivering to» line with the city, the district and «Change»: a restaurant puts the chosen branch (open or closed) and the ways to order here, a marketplace its recent searches.',
            'An offers banner with one offer at a time (a small line, a title, how long it runs, a key, a picture) that never turns by itself; dots under it when there are several, the current one wider and marked. On a phone the text alone on a tinted card; from 768px the picture beside it.',
            'A promises strip: free shipping over an amount, returns within 14 days, and the ways to pay (mada, Apple Pay, Tabby, Tamara); stacked on a phone, three in a row from 768px (a marketplace puts buyer protection here).',
            'Department tiles: a picture and a name, a wrapping grid of three per row on a phone and six in a row from 768px.',
            '«Best sellers» with a heading and «See all», then product cards: two per row on a phone and four from 768px; each card has a picture with a discount mark and a wishlist key, the name, the rating and its count, the price in SAR with the old price struck through, and a quick «Add» key; a sold-out one says «Sold out» with its key disabled. A marketplace adds the seller’s name and rating, and «Viewed lately» repeats this row.',
            'A limited offer: a picture, a title, a price, a countdown in hours, minutes and seconds (each number with its word), how much is sold on a bar, and a key; side by side from 768px. Then customer reviews: the average and the count, then three cards (the stars and their number, the text, the name and «Verified buyer»), one column on a phone, three in a row from 768px.',
            'The footer: link columns, the payment marks by name, the language and currency, and a last line with the copyright, the commercial registration and the VAT number.'
          ]
        ),
        site: [
          {
            part: 'header',
            name: 'The header',
            at: 'pt-shshop-bar',
            holds:
              'It holds what "Navigation" below lists, the search field the widest thing in it, and the count on the cart. Under it a thin «Delivering to» line with the city, the district and «Change»: a restaurant puts the chosen branch (open or closed) and the ways to order here, a marketplace its recent searches.'
          },
          {
            part: 'hero',
            name: 'The first screen',
            at: 'pt-shshop-offer',
            holds:
              'It is the running offer: a small line, a title, how long it runs, its key and its picture; one offer at a time, which never turns by itself, with dots under it when there are several, the current one wider and marked.'
          },
          { line: 2 },
          { line: 3 },
          {
            part: 'product',
            name: 'Then «Best sellers» with a heading and «See all», its product cards',
            at: 'pt-shshop-products',
            like: ['classic'],
            text: '«Best sellers» with a heading and «See all», then product cards: two per row on a phone and four from 768px; each card has a picture with a discount mark and a wishlist key, the name, the rating and its count, the price in SAR with the old price struck through, and a quick «Add» key; a sold-out one says «Sold out» with its key disabled. A marketplace adds the seller’s name and rating, and «Viewed lately» repeats this row.',
            holds:
              'A discount mark on the picture, the old price struck through, «Sold out» in words with its key disabled; a marketplace adds the seller’s name and rating, and «Viewed lately» repeats this row.'
          },
          {
            text: 'A limited offer: a picture, a title, a price, a countdown in hours, minutes and seconds (each number with its word), how much is sold on a bar, and a key; side by side from 768px.'
          },
          {
            part: 'testimonials',
            name: 'Then the customer reviews, under the average and the count',
            at: 'pt-shshop-reviews',
            like: ['cards'],
            text: 'Then customer reviews: the average and the count, then three cards (the stars and their number, the text, the name and «Verified buyer»), one column on a phone, three in a row from 768px.',
            holds: 'Each with the stars and their number, the text, the name and «Verified buyer».'
          },
          {
            part: 'footer',
            name: 'Then the footer',
            at: 'pt-shshop-foot',
            holds:
              'It holds the link columns, the payment marks by name, the language and currency, and a last line with the copyright, the commercial registration and the VAT number.'
          }
        ],
        icons: ['pt-shshop-pmark'],
        tree: h(
          'main.pt-shshop',
          h(
            'header.pt-shshop-bar',
            h(
              'div.pt-shshop-row',
              menuKey('pt-shshop', both('الأقسام', 'Departments')),
              h(
                'a.pt-shshop-logo',
                { href: '#' },
                h('span.pt-shshop-mark', { 'aria-hidden': 'true' }, both('ر', 'R')),
                both('رُكن', 'Rukn')
              ),
              h(
                'form.pt-shshop-search',
                { role: 'search' },
                h('label.pt-shshop-sr', { for: 'pt-shshop-q' }, both('ابحث في المتجر', 'Search the store')),
                h('input', {
                  id: 'pt-shshop-q',
                  type: 'search',
                  placeholder: both('ابحث عن دلّة، مبخرة، هدية…', 'Search for a coffee pot, a burner, a gift…')
                }),
                h('button', { type: 'submit' }, both('بحث', 'Search'))
              ),
              h(
                'nav.pt-shshop-icons',
                { 'aria-label': both('حسابك', 'Your account') },
                h(
                  'a.pt-shshop-icon',
                  { href: '#' },
                  h('span.pt-shshop-i-user', { 'aria-hidden': 'true' }),
                  h('span.pt-shshop-word', both('حسابي', 'Account'))
                ),
                h(
                  'a.pt-shshop-icon',
                  { href: '#' },
                  h('span.pt-shshop-i-heart', { 'aria-hidden': 'true' }, '♡'),
                  h('span.pt-shshop-word', both('المفضلة', 'Wishlist'))
                ),
                h(
                  'a.pt-shshop-icon',
                  { href: '#', 'aria-label': both('السلة، 3 منتجات', 'Cart, 3 items') },
                  h('span.pt-shshop-i-bag', { 'aria-hidden': 'true' }),
                  h('span.pt-shshop-word', { 'aria-hidden': 'true' }, both('السلة', 'Cart')),
                  h('span.pt-shshop-count', { 'aria-hidden': 'true' }, '3')
                )
              )
            ),
            h(
              'nav.pt-shshop-depts',
              { 'aria-label': both('الأقسام', 'Departments') },
              h(
                'ul',
                DEPTS.map(function (d) {
                  return h('li', h('a', { href: '#' }, d));
                }),
                h('li', h('a.pt-shshop-sale', { href: '#' }, both('التخفيضات', 'Sale')))
              )
            )
          ),
          h(
            'p.pt-shshop-deliver',
            h('span', both('التوصيل إلى', 'Delivering to')),
            h('strong', both('الرياض، حي الملقا', 'Riyadh, Al Malqa')),
            h('button', { type: 'button' }, both('تغيير', 'Change'))
          ),
          h(
            'section.pt-shshop-offer',
            { 'aria-roledescription': both('عرض', 'offer'), 'aria-label': both('العرض 1 من 3', 'Offer 1 of 3') },
            h(
              'div.pt-shshop-offertext',
              h('p.pt-shshop-eyebrow', both('عروض الشتاء', 'Winter offers')),
              h('h2', both('خصم 25% على أطقم القهوة والشاي', '25% off coffee and tea sets')),
              h('p', both('حتى 31 ديسمبر أو نفاد الكمية', 'Until 31 December or while stocks last')),
              h('a.pt-shshop-primary', { href: '#' }, both('تسوّق العرض', 'Shop the offer'))
            ),
            pic('pt-shshop', 'a', both('طقم قهوة عربية مع دلّة وفناجين', 'An Arabic coffee set with a pot and cups')),
            h(
              'div.pt-shshop-dots',
              [1, 2, 3].map(function (i) {
                return h(
                  'button',
                  i === 1
                    ? {
                        type: 'button',
                        'aria-current': 'true',
                        'aria-label': both('العرض 1، الحالي', 'Offer 1, current')
                      }
                    : { type: 'button', 'aria-label': both('العرض ' + i, 'Offer ' + i) }
                );
              })
            )
          ),
          h(
            'ul.pt-shshop-promises',
            h(
              'li',
              h('span.pt-shshop-pmark', { 'aria-hidden': 'true' }, '⇢'),
              h(
                'span',
                h('strong', both('شحن مجاني', 'Free shipping')),
                h('span', both('للطلبات فوق 200 ر.س', 'On orders over SAR 200'))
              )
            ),
            h(
              'li',
              h('span.pt-shshop-pmark', { 'aria-hidden': 'true' }, '↺'),
              h(
                'span',
                h('strong', both('إرجاع سهل', 'Easy returns')),
                h('span', both('خلال 14 يومًا من الاستلام', 'Within 14 days of delivery'))
              )
            ),
            h(
              'li',
              h('span.pt-shshop-pmark', { 'aria-hidden': 'true' }, '▭'),
              h(
                'span',
                h('strong', both('ادفع كما تحب', 'Pay your way')),
                h(
                  'span',
                  both('مدى، Apple Pay، أو قسّمها مع تابي وتمارا', 'mada, Apple Pay, or split it with Tabby and Tamara')
                )
              )
            )
          ),
          h(
            'section.pt-shshop-band',
            { 'aria-labelledby': 'pt-shshop-cats' },
            h('div.pt-shshop-head', h('h2', { id: 'pt-shshop-cats' }, both('تسوّق حسب القسم', 'Shop by department'))),
            h(
              'ul.pt-shshop-cats',
              DEPTS.map(function (d, i) {
                return h(
                  'li',
                  h(
                    'a',
                    { href: '#' },
                    h('span.pt-shshop-pic.pt-shshop-tint-' + DEPT_TINTS[i], { 'aria-hidden': 'true' }),
                    d
                  )
                );
              })
            )
          ),
          h(
            'section.pt-shshop-band',
            { 'aria-labelledby': 'pt-shshop-best' },
            h(
              'div.pt-shshop-head',
              h('h2', { id: 'pt-shshop-best' }, both('الأكثر مبيعًا', 'Best sellers')),
              h('a', { href: '#' }, both('عرض الكل', 'See all'))
            ),
            h(
              'ul.pt-shshop-products',
              PRODUCTS.map(function (p) {
                return h(
                  'li.pt-shshop-product',
                  h(
                    'div.pt-shshop-media',
                    pic('pt-shshop', p.t, p.name),
                    p.off ? h('span.pt-shshop-off', both('خصم ' + p.off + '%', p.off + '% off')) : null,
                    p.out ? h('span.pt-shshop-gone', both('نفدت الكمية', 'Sold out')) : null,
                    h(
                      'button.pt-shshop-fav',
                      {
                        type: 'button',
                        'aria-pressed': p.fav ? 'true' : 'false',
                        'aria-label': both('في المفضلة', 'In the wishlist')
                      },
                      p.fav ? '♥' : '♡'
                    )
                  ),
                  h('h3', h('a', { href: '#' }, p.name)),
                  h(
                    'p.pt-shshop-rate',
                    h('span', { 'aria-hidden': 'true' }, '★'),
                    h('span', both(p.rate + ' من 5', p.rate + ' of 5')),
                    h('span', '(' + p.n + ')')
                  ),
                  h(
                    'p.pt-shshop-price',
                    h('strong', money(p.price)),
                    p.was ? h('s', h('span.pt-shshop-sr', both('بدلًا من ', 'was ')), money(p.was)) : null
                  ),
                  p.out
                    ? h('button.pt-shshop-add', { type: 'button', disabled: '' }, both('نفدت الكمية', 'Sold out'))
                    : h(
                        'button.pt-shshop-add',
                        { type: 'button' },
                        h('span', { 'aria-hidden': 'true' }, '+'),
                        both('أضف إلى السلة', 'Add to cart')
                      )
                );
              })
            )
          ),
          h(
            'section.pt-shshop-deal',
            { 'aria-labelledby': 'pt-shshop-deal' },
            pic('pt-shshop', 'b', both('مبخرة كهربائية سوداء', 'A black electric incense burner')),
            h(
              'div.pt-shshop-dealtext',
              h('p.pt-shshop-eyebrow', both('عرض اليوم فقط', 'Today only')),
              h(
                'h2',
                { id: 'pt-shshop-deal' },
                both('مبخرة كهربائية بشحن لاسلكي', 'Rechargeable electric incense burner')
              ),
              h(
                'p.pt-shshop-price',
                h('strong', money(119)),
                h('s', h('span.pt-shshop-sr', both('بدلًا من ', 'was ')), money(199))
              ),
              h(
                'div.pt-shshop-timer',
                {
                  role: 'timer',
                  'aria-label': both('ينتهي العرض خلال 5 ساعات و42 دقيقة', 'The offer ends in 5 hours 42 minutes')
                },
                [
                  ['05', both('ساعة', 'hours')],
                  ['42', both('دقيقة', 'minutes')],
                  ['18', both('ثانية', 'seconds')]
                ].map(function (t) {
                  return h('span', { 'aria-hidden': 'true' }, h('strong', t[0]), t[1]);
                })
              ),
              h(
                'div.pt-shshop-sold',
                h('span', both('بيع 68% من الكمية', '68% sold')),
                h('span.pt-shshop-meter', { 'aria-hidden': 'true' }, h('span'))
              ),
              h('a.pt-shshop-primary', { href: '#' }, both('أضف إلى السلة', 'Add to cart'))
            )
          ),
          h(
            'section.pt-shshop-band',
            { 'aria-labelledby': 'pt-shshop-reviews' },
            h(
              'div.pt-shshop-head',
              h('h2', { id: 'pt-shshop-reviews' }, both('آراء عملائنا', 'What our customers say')),
              h('p.pt-shshop-avg', h('strong', '4.7'), both(' من 5 · 3,200 تقييم', ' of 5 · 3,200 reviews'))
            ),
            h(
              'ul.pt-shshop-reviews',
              REVIEWS.map(function (r) {
                return h(
                  'li',
                  h(
                    'p.pt-shshop-stars',
                    h('span', { 'aria-hidden': 'true' }, r[0] === '5' ? '★★★★★' : '★★★★☆'),
                    h('span', both(r[0] + ' من 5', r[0] + ' of 5'))
                  ),
                  h('blockquote', r[1]),
                  h(
                    'p.pt-shshop-buyer',
                    h('strong', r[2]),
                    h('span', both('مشترٍ موثّق · ', 'Verified buyer · ')),
                    h('span', r[3])
                  )
                );
              })
            )
          ),
          h(
            'footer.pt-shshop-foot',
            h(
              'div.pt-shshop-cols',
              [
                [
                  both('المساعدة', 'Help'),
                  [
                    both('تتبّع طلبك', 'Track your order'),
                    both('الشحن والتوصيل', 'Shipping'),
                    both('الإرجاع والاستبدال', 'Returns')
                  ]
                ],
                [
                  both('رُكن', 'Rukn'),
                  [both('من نحن', 'About us'), both('فروعنا', 'Our shops'), both('الجملة والشركات', 'Wholesale')]
                ],
                [
                  both('تواصل', 'Contact'),
                  [both('واتساب 0551204880', 'WhatsApp 0551204880'), both('care@rukn.sa', 'care@rukn.sa')]
                ]
              ].map(function (col) {
                return h(
                  'nav.pt-shshop-col',
                  { 'aria-label': col[0] },
                  h('h2', col[0]),
                  h(
                    'ul',
                    col[1].map(function (l) {
                      return h('li', h('a', { href: '#' }, l));
                    })
                  )
                );
              })
            ),
            h(
              'div.pt-shshop-pays',
              h('p', both('طرق الدفع', 'Ways to pay')),
              h(
                'ul',
                PAYS.map(function (p) {
                  return h('li', p);
                })
              ),
              h('a.pt-shshop-lang', { href: '#' }, both('English · ر.س', 'Arabic · SAR'))
            ),
            h(
              'p.pt-shshop-legal',
              h('span', both('© 2026 متجر رُكن', '© 2026 Rukn Store')),
              h('span', both('السجل التجاري 1010773190', 'CR 1010773190')),
              h('span', both('الرقم الضريبي 311876540200003', 'VAT 311876540200003'))
            )
          )
        ),
        css:
          pageCss('pt-shshop') +
          menuCss('pt-shshop') +
          headCss('pt-shshop') +
          tintCss('pt-shshop') +
          srCss('pt-shshop') +
          '.pt-shshop-bar { position: sticky; inset-block-start: 0; z-index: 2; display: grid; gap: var(--space-3); padding-block: var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-shshop-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: "menu logo icons" "search search search"; align-items: center; gap: var(--space-3); }\n' +
          '.pt-shshop-menu { grid-area: menu; }\n' +
          '.pt-shshop-logo { grid-area: logo; display: inline-flex; align-items: center; gap: var(--space-2); color: inherit; text-decoration: none; font-family: var(--font-heading); font-weight: 700; font-size: var(--font-size-xl); }\n' +
          '.pt-shshop-mark { display: grid; place-items: center; inline-size: 34px; block-size: 34px; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-base); }\n' +
          '.pt-shshop-search { grid-area: search; display: flex; gap: var(--space-2); }\n' +
          '.pt-shshop-search input { flex: 1; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; }\n' +
          '.pt-shshop-search button { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-shshop-icons { grid-area: icons; display: flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-shshop-icon { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-inline-size: 40px; min-block-size: 44px; color: var(--color-on-surface); text-decoration: none; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-shshop-word { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n' +
          '.pt-shshop-i-user { position: relative; inline-size: 20px; block-size: 20px; }\n' +
          '.pt-shshop-i-user::before { content: ""; position: absolute; inset-block-start: 0; inset-inline-start: 5px; inline-size: 10px; block-size: 10px; box-sizing: border-box; border: 2px solid currentColor; border-radius: var(--radius-full); }\n' +
          '.pt-shshop-i-user::after { content: ""; position: absolute; inset-block-end: 0; inset-inline-start: 1px; inline-size: 18px; block-size: 8px; box-sizing: border-box; border: 2px solid currentColor; border-block-end: 0; border-start-start-radius: 10px; border-start-end-radius: 10px; }\n' +
          '.pt-shshop-i-heart { font-size: var(--font-size-xl); line-height: 1; }\n' +
          '.pt-shshop-i-bag { position: relative; inline-size: 18px; block-size: 16px; margin-block-start: 4px; box-sizing: border-box; border: 2px solid currentColor; border-radius: 3px; }\n' +
          '.pt-shshop-i-bag::before { content: ""; position: absolute; inset-block-start: -7px; inset-inline-start: 3px; inline-size: 8px; block-size: 6px; border: 2px solid currentColor; border-block-end: 0; border-start-start-radius: 6px; border-start-end-radius: 6px; }\n' +
          '.pt-shshop-count { position: absolute; inset-block-start: 2px; inset-inline-end: -2px; display: grid; place-items: center; min-inline-size: 18px; block-size: 18px; padding-inline: 4px; box-sizing: border-box; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: 11px; font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-shshop-depts { display: none; }\n' +
          '.pt-shshop-depts ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-5); }\n' +
          '.pt-shshop-depts a { color: var(--color-on-surface); text-decoration: none; font-size: var(--font-size-sm); font-weight: 500; }\n' +
          '.pt-shshop-depts .pt-shshop-sale { color: var(--color-danger); font-weight: 700; }\n' +
          '.pt-shshop-deliver { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding-block: var(--space-2); font-size: var(--font-size-sm); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }\n' +
          '.pt-shshop-deliver span { color: var(--color-muted-text); }\n' +
          '.pt-shshop-deliver button { min-block-size: 32px; padding: 0; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-weight: 700; text-decoration: underline; }\n' +
          '.pt-shshop-offer { position: relative; display: grid; gap: var(--space-4); margin-block-start: var(--space-4); }\n' +
          '.pt-shshop-offertext { display: grid; justify-items: start; gap: var(--space-2); padding: var(--space-5); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-secondary) 12%, var(--color-surface)); }\n' +
          '.pt-shshop-offertext h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-shshop-offertext p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-shshop-offertext .pt-shshop-eyebrow, .pt-shshop-eyebrow { margin: 0; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-shshop-offer > .pt-shshop-pic { display: none; }\n' +
          '.pt-shshop-primary { display: inline-flex; align-items: center; justify-content: center; min-block-size: 48px; padding-inline: var(--space-5); margin-block-start: var(--space-2); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; text-decoration: none; }\n' +
          '.pt-shshop-dots { display: flex; justify-content: center; gap: var(--space-2); }\n' +
          '.pt-shshop-dots button { inline-size: 10px; block-size: 10px; padding: 0; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); }\n' +
          '.pt-shshop-dots button[aria-current="true"] { inline-size: 28px; border-color: var(--color-primary); background: var(--color-primary); }\n' +
          '.pt-shshop-promises { list-style: none; margin: 0; margin-block-start: var(--space-5); padding-block: var(--space-2); display: grid; }\n' +
          '.pt-shshop-promises li { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-3); font-size: var(--font-size-sm); }\n' +
          '.pt-shshop-promises li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-shshop-promises li > span:last-child { display: grid; }\n' +
          '.pt-shshop-promises li > span:last-child span { color: var(--color-muted-text); }\n' +
          '.pt-shshop-pmark { display: grid; place-items: center; flex: none; inline-size: 40px; block-size: 40px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-lg); }\n' +
          '.pt-shshop-band { display: grid; gap: var(--space-4); padding-block: var(--space-6); }\n' +
          '.pt-shshop-cats { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4) var(--space-3); }\n' +
          '.pt-shshop-cats a { display: grid; justify-items: center; gap: var(--space-2); color: inherit; text-decoration: none; text-align: center; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-shshop-cats .pt-shshop-pic { inline-size: 100%; max-inline-size: 112px; aspect-ratio: 1; border-radius: var(--radius-full); }\n' +
          '.pt-shshop-pic { display: block; }\n' +
          '.pt-shshop-products { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4) var(--space-3); }\n' +
          '.pt-shshop-product { display: grid; align-content: start; gap: var(--space-1); }\n' +
          '.pt-shshop-media { position: relative; margin-block-end: var(--space-2); }\n' +
          '.pt-shshop-media .pt-shshop-pic { aspect-ratio: 1; border-radius: var(--radius-lg); }\n' +
          '.pt-shshop-off, .pt-shshop-gone { position: absolute; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); padding: 2px var(--space-2); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-shshop-off { background: var(--color-danger); color: var(--color-surface); }\n' +
          '.pt-shshop-gone { background: var(--color-surface); color: var(--color-on-surface); border: 1px solid var(--color-border); }\n' +
          '.pt-shshop-fav { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); display: grid; place-items: center; inline-size: 36px; block-size: 36px; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font-size: var(--font-size-lg); box-shadow: var(--shadow-sm); }\n' +
          '.pt-shshop-fav[aria-pressed="true"] { color: var(--color-danger); }\n' +
          '.pt-shshop-product h3 { margin: 0; font-size: var(--font-size-base); font-weight: 600; line-height: 1.4; }\n' +
          '.pt-shshop-product h3 a { color: inherit; text-decoration: none; }\n' +
          '.pt-shshop-rate { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-shshop-rate span:first-child { color: var(--color-warning); }\n' +
          '.pt-shshop-price { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); font-family: var(--font-numerals); }\n' +
          '.pt-shshop-price strong { font-size: var(--font-size-lg); }\n' +
          '.pt-shshop-price s { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shshop-add { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-block-size: 40px; margin-block-start: var(--space-2); padding-inline: var(--space-3); border: 1px solid var(--color-primary); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-shshop-add:disabled { border-color: var(--color-border); color: var(--color-muted-text); background: var(--color-background); }\n' +
          '.pt-shshop-deal { display: grid; gap: var(--space-4); margin-block: var(--space-4); padding-block: var(--space-5); background: var(--color-surface); border-block: 1px solid var(--color-border); }\n' +
          '.pt-shshop-deal > .pt-shshop-pic { aspect-ratio: 16 / 9; border-radius: var(--radius-lg); }\n' +
          '.pt-shshop-dealtext { display: grid; justify-items: start; gap: var(--space-3); }\n' +
          '.pt-shshop-dealtext h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-shshop-timer { display: flex; gap: var(--space-2); }\n' +
          '.pt-shshop-timer > span { display: grid; justify-items: center; min-inline-size: 60px; padding: var(--space-2); border-radius: var(--radius-md); background: var(--color-on-surface); color: var(--color-background); font-size: var(--font-size-sm); }\n' +
          '.pt-shshop-timer strong { font-family: var(--font-numerals); font-size: var(--font-size-xl); line-height: 1.2; }\n' +
          '.pt-shshop-sold { display: grid; gap: var(--space-1); inline-size: 100%; max-inline-size: 320px; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shshop-meter { display: block; block-size: 8px; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }\n' +
          '.pt-shshop-meter span { display: block; inline-size: 68%; block-size: 100%; border-radius: var(--radius-full); background: var(--color-danger); }\n' +
          '.pt-shshop-avg { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-shshop-avg strong { font-size: var(--font-size-lg); color: var(--color-on-surface); }\n' +
          '.pt-shshop-reviews { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-shshop-reviews li { display: grid; align-content: start; gap: var(--space-2); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }\n' +
          '.pt-shshop-stars { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-shshop-stars span:first-child { color: var(--color-warning); letter-spacing: 2px; }\n' +
          '.pt-shshop-stars span:last-child { color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-shshop-reviews blockquote { margin: 0; }\n' +
          '.pt-shshop-buyer { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-shshop-buyer span { color: var(--color-muted-text); }\n' +
          '.pt-shshop-buyer span:nth-child(2) { color: var(--color-success); font-weight: 600; }\n' +
          '.pt-shshop-buyer span:nth-child(2)::before { content: "✓ "; }\n' +
          '.pt-shshop-foot { display: grid; gap: var(--space-5); margin-block-start: var(--space-5); padding-block: var(--space-7) var(--space-5); background: var(--color-surface); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); }\n' +
          '.pt-shshop-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); }\n' +
          '.pt-shshop-col h2 { margin: 0; margin-block-end: var(--space-2); font-size: var(--font-size-base); }\n' +
          '.pt-shshop-col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-shshop-col a { color: var(--color-muted-text); text-decoration: none; overflow-wrap: anywhere; }\n' +
          '.pt-shshop-pays { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-shshop-pays p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-shshop-pays ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-shshop-pays li { padding: 2px var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-background); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-shshop-lang { color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-shshop-legal { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '@media (min-width: 768px) {\n  .pt-shshop-row { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: "logo search icons"; gap: var(--space-6); }\n  .pt-shshop-menu { display: none; }\n  .pt-shshop-icons { gap: var(--space-4); }\n  .pt-shshop-word { position: static; inline-size: auto; block-size: auto; overflow: visible; clip-path: none; }\n  .pt-shshop-count { position: static; }\n  .pt-shshop-depts { display: block; }\n  .pt-shshop-offer { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: stretch; margin-block-start: var(--space-5); }\n  .pt-shshop-offertext { align-content: center; padding: var(--space-7); }\n  .pt-shshop-offer > .pt-shshop-pic { display: block; min-block-size: 260px; border-radius: var(--radius-lg); }\n  .pt-shshop-dots { grid-column: 1 / -1; }\n  .pt-shshop-promises { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }\n  .pt-shshop-promises li + li { border-block-start: 0; }\n  .pt-shshop-band { padding-block: var(--space-7); gap: var(--space-5); }\n  .pt-shshop-cats { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-4); }\n  .pt-shshop-products { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-5) var(--space-4); }\n  .pt-shshop-deal { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: var(--space-7); padding-block: var(--space-7); }\n  .pt-shshop-deal > .pt-shshop-pic { aspect-ratio: 4 / 3; }\n  .pt-shshop-reviews { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }\n  .pt-shshop-cols { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n}'
      },
      {
        id: 'front',
        name: both('صفحة أولى إخبارية', 'A news front page'),
        fit: both(
          'لرئيسية صحيفة أو مجلة أو مدوّنة كبيرة تنشر كل يوم',
          'For the home of a newspaper, a magazine or a large blog that publishes every day'
        ),
        layout: both(
          [
            'الترويسة: التاريخ بالهجري والميلادي في البداية من 768px، واسم الصحيفة في الوسط، ثم البحث وقائمة القراءة وزر «اشترك» في النهاية؛ تحتها شريط الأقسام في سطر يلتف على الجوال، والقسم الحالي تحته خط بلون الأساسي.',
            'الأعلى: قصة الأسبوع كبيرة (صورة عريضة، القسم بلون الأساسي، عنوان كبير، مقدمة، الكاتب ووقت القراءة)؛ على الجوال تحتها 3 إلى 4 قصص ثانوية كصفوف بصورة مربعة صغيرة؛ من 768px تقف الثانوية بجانبها في عمود في النهاية (القصة الرئيسية ثلثا العرض).',
            'ثم «آخر الأخبار»: بطاقات بصورة، والقسم والتاريخ ووقت القراءة في سطر، ثم العنوان؛ عمود على الجوال وعمودان من 768px. «اختيارات المحرر» تأخذ الشكل نفسه تحتها.',
            '«الأكثر قراءة هذا الأسبوع»: قائمة مرقّمة بأرقام ترتيب كبيرة بلون الأساسي، بجانب كل رقم العنوان والقسم؛ تأتي تحت «آخر الأخبار» على الجوال، وفي عمود جانبي في النهاية من 768px.',
            'ثم مربعات الأقسام: اسم القسم بخط عريض وتحته الوسوم الرائجة، اثنان في الصف على الجوال وثلاثة من 768px.',
            'ثم صندوق النشرة البريدية بخلفية خفيفة: عنوان، سطر عن موعدها، حقل البريد وزر «اشترك» في صف واحد يتكدس على الشاشات الضيقة جدًا.',
            'التذييل: روابط الأقسام، ومن نحن واتصل بنا وسياسة النشر، وحسابات التواصل، وسطر أخير بحقوق النشر ورقم الترخيص.'
          ],
          [
            'The header: the Hijri and Gregorian date at the start from 768px, the paper’s name in the middle, then search, the reading list and a «Subscribe» key at the end; under it the sections strip on one line that wraps on a phone, the current section underlined in the primary colour.',
            'The top: the story of the week, large (a wide picture, its section in the primary colour, a big title, an intro, the writer and the reading time); on a phone 3 to 4 secondary stories follow as rows with a small square picture; from 768px the secondary stories stand beside it in a column at the end (the lead takes two thirds).',
            'Then «Latest»: cards with a picture, the section, date and reading time on one line, then the title; one column on a phone, two from 768px. «Editor’s picks» takes the same shape under it.',
            '«Most read this week»: a numbered list with big rank numbers in the primary colour, each with its title and section; under «Latest» on a phone, a side column at the end from 768px.',
            'Then the section tiles: the section name in bold with its popular tags under it, two per row on a phone and three from 768px.',
            'Then the newsletter box on a light tint: a title, a line on when it arrives, the email field and a «Subscribe» key in one row that stacks on very narrow screens.',
            'The footer: section links, about, contact and the publishing policy, the social accounts, and a last line with the copyright and the licence number.'
          ]
        ),
        site: [
          {
            part: 'header',
            name: 'The header',
            at: 'pt-shfront-bar',
            holds:
              'It holds what "Navigation" below lists, with the paper’s name as the logo; the Hijri and Gregorian date on a small line above it from 768px.'
          },
          {
            text: 'The top is the news itself, so this page has no "First screen" of the website’s parts: the story of the week, large (a wide picture, its section in the primary colour, a big title that is the page’s one <h1>, an intro, the writer and the reading time); on a phone 3 to 4 secondary stories follow as rows with a small square picture; from 768px the secondary stories stand beside it in a column at the end (the lead takes two thirds).'
          },
          { line: 2 },
          { line: 3 },
          { line: 4 },
          { line: 5, screen: 'newsletter', at: 'pt-shfront-letter' },
          {
            part: 'footer',
            name: 'Then the footer',
            at: 'pt-shfront-foot',
            holds:
              'It holds what the screen’s footer line lists and the publishing policy, and a last line with the copyright and the licence number.'
          }
        ],
        tree: h(
          'main.pt-shfront',
          h(
            'header.pt-shfront-bar',
            h(
              'div.pt-shfront-top',
              h(
                'p.pt-shfront-date',
                both(
                  'الثلاثاء 28 جمادى الآخرة 1448 هـ · 8 ديسمبر 2026',
                  'Tuesday 8 December 2026 · 28 Jumada II 1448 AH'
                )
              ),
              h('a.pt-shfront-logo', { href: '#' }, both('الأفق', 'Al Ufuq')),
              h(
                'div.pt-shfront-tools',
                h(
                  'a.pt-shfront-tool',
                  { href: '#', 'aria-label': both('ابحث', 'Search') },
                  h('span.pt-shfront-i-search', { 'aria-hidden': 'true' })
                ),
                h(
                  'a.pt-shfront-tool',
                  { href: '#', 'aria-label': both('قائمة القراءة، 2', 'Reading list, 2') },
                  h('span.pt-shfront-i-save', { 'aria-hidden': 'true' })
                ),
                h('a.pt-shfront-sub', { href: '#' }, both('اشترك', 'Subscribe'))
              )
            ),
            h(
              'nav.pt-shfront-nav',
              { 'aria-label': both('الأقسام', 'Sections') },
              h(
                'ul',
                SECTIONS.map(function (s, i) {
                  return h('li', h('a', i ? { href: '#' } : { href: '#', 'aria-current': 'page' }, s));
                })
              )
            )
          ),
          h(
            'section.pt-shfront-lead',
            { 'aria-label': both('أبرز الأخبار', 'Top stories') },
            h(
              'article.pt-shfront-story',
              pic(
                'pt-shfront',
                'a',
                both('قطار الرياض على المسار الأزرق عند الغروب', 'A Riyadh Metro train on the Blue Line at sunset')
              ),
              h('p.pt-shfront-sec', both('اقتصاد', 'Economy')),
              h(
                'h2',
                h(
                  'a',
                  { href: '#' },
                  both(
                    'قطار الرياض يضيف ثلاث محطات ويمدّ ساعات العمل حتى 1 بعد منتصف الليل',
                    'Riyadh Metro adds three stations and runs until 1 AM'
                  )
                )
              ),
              h(
                'p.pt-shfront-intro',
                both(
                  'تبدأ المحطات الجديدة على المسار الأزرق استقبال الركاب مطلع يناير، مع تذكرة يومية بـ10 ريالات للطلاب.',
                  'The new Blue Line stations open to riders in early January, with a SAR 10 day ticket for students.'
                )
              ),
              h(
                'p.pt-shfront-by',
                h('span', both('بقلم سارة القحطاني', 'By Sarah Alqahtani')),
                h('span', both('قراءة 6 دقائق', '6 min read'))
              )
            ),
            h(
              'ul.pt-shfront-second',
              SECOND.map(function (s) {
                return h(
                  'li',
                  h(
                    'article',
                    pic('pt-shfront', s[0], s[2]),
                    h(
                      'div',
                      h('p.pt-shfront-sec', s[1]),
                      h('h3', h('a', { href: '#' }, s[2])),
                      h('p.pt-shfront-when', s[3])
                    )
                  )
                );
              })
            )
          ),
          h(
            'div.pt-shfront-mid',
            h(
              'section.pt-shfront-latest',
              { 'aria-labelledby': 'pt-shfront-latest' },
              h(
                'div.pt-shfront-head',
                h('h2', { id: 'pt-shfront-latest' }, both('آخر الأخبار', 'Latest')),
                h('a', { href: '#' }, both('المزيد', 'More'))
              ),
              h(
                'ul.pt-shfront-cards',
                LATEST.map(function (s) {
                  return h(
                    'li',
                    h(
                      'article',
                      pic('pt-shfront', s[0], s[4]),
                      h('p.pt-shfront-meta', h('span.pt-shfront-sec', s[1]), h('span', s[2]), h('span', s[3])),
                      h('h3', h('a', { href: '#' }, s[4]))
                    )
                  );
                })
              )
            ),
            h(
              'aside.pt-shfront-most',
              { 'aria-labelledby': 'pt-shfront-most' },
              h('h2', { id: 'pt-shfront-most' }, both('الأكثر قراءة هذا الأسبوع', 'Most read this week')),
              h(
                'ol',
                MOST.map(function (m, i) {
                  return h(
                    'li',
                    h('span.pt-shfront-rank', { 'aria-hidden': 'true' }, String(i + 1)),
                    h('div', h('h3', h('a', { href: '#' }, m[0])), h('p', m[1]))
                  );
                })
              )
            )
          ),
          h(
            'section.pt-shfront-band',
            { 'aria-labelledby': 'pt-shfront-tiles' },
            h('div.pt-shfront-head', h('h2', { id: 'pt-shfront-tiles' }, both('الأقسام', 'Sections'))),
            h(
              'ul.pt-shfront-tiles',
              TILES.map(function (t) {
                return h('li', h('a', { href: '#' }, h('strong', t[0]), h('span', t[1])));
              })
            )
          ),
          h(
            'section.pt-shfront-letter',
            { 'aria-labelledby': 'pt-shfront-letter' },
            h(
              'div',
              h('h2', { id: 'pt-shfront-letter' }, both('نشرة الأفق الصباحية', 'Al Ufuq Morning Brief')),
              h(
                'p',
                both(
                  'أهم 5 أخبار في بريدك كل صباح عند 7 ص، مجانًا.',
                  'The five stories that matter, in your inbox at 7 AM, free.'
                )
              )
            ),
            h(
              'form.pt-shfront-form',
              h('label.pt-shfront-sr', { for: 'pt-shfront-mail' }, both('بريدك الإلكتروني', 'Your email')),
              h('input', {
                id: 'pt-shfront-mail',
                type: 'email',
                autocomplete: 'email',
                placeholder: 'name@example.com'
              }),
              h('button', { type: 'submit' }, both('اشترك', 'Subscribe'))
            )
          ),
          h(
            'footer.pt-shfront-foot',
            h(
              'div.pt-shfront-cols',
              h('a.pt-shfront-logo', { href: '#' }, both('الأفق', 'Al Ufuq')),
              h(
                'nav',
                { 'aria-label': both('الأقسام', 'Sections') },
                h(
                  'ul',
                  SECTIONS.slice(1).map(function (s) {
                    return h('li', h('a', { href: '#' }, s));
                  })
                )
              ),
              h(
                'nav',
                { 'aria-label': both('عن الصحيفة', 'About the paper') },
                h(
                  'ul',
                  [
                    both('من نحن', 'About us'),
                    both('اتصل بنا', 'Contact'),
                    both('سياسة النشر', 'Publishing policy'),
                    both('أعلن معنا', 'Advertise'),
                    both('إكس', 'X'),
                    both('يوتيوب', 'YouTube')
                  ].map(function (s) {
                    return h('li', h('a', { href: '#' }, s));
                  })
                )
              )
            ),
            h(
              'p.pt-shfront-legal',
              h('span', both('© 2026 صحيفة الأفق', '© 2026 Al Ufuq')),
              h('span', both('ترخيص وزارة الإعلام 4417', 'Ministry of Media licence 4417'))
            )
          )
        ),
        css:
          pageCss('pt-shfront') +
          headCss('pt-shfront') +
          tintCss('pt-shfront') +
          srCss('pt-shfront') +
          '.pt-shfront-bar { display: grid; background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-shfront-top { display: flex; align-items: center; gap: var(--space-3); min-block-size: 64px; }\n' +
          '.pt-shfront-date { display: none; margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shfront-logo { color: inherit; text-decoration: none; font-family: var(--font-heading); font-size: var(--font-size-2xl); font-weight: 800; letter-spacing: -0.01em; }\n' +
          '.pt-shfront-tools { margin-inline-start: auto; display: flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-shfront-tool { display: grid; place-items: center; inline-size: 40px; block-size: 44px; color: var(--color-on-surface); }\n' +
          '.pt-shfront-i-search { position: relative; inline-size: 18px; block-size: 18px; }\n' +
          '.pt-shfront-i-search::before { content: ""; position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 13px; block-size: 13px; box-sizing: border-box; border: 2px solid currentColor; border-radius: var(--radius-full); }\n' +
          '.pt-shfront-i-search::after { content: ""; position: absolute; inset-block-end: 1px; inset-inline-end: 0; inline-size: 7px; block-size: 2px; background: currentColor; transform: rotate(45deg); }\n' +
          '.pt-shfront-i-search:dir(rtl)::after { transform: rotate(-45deg); }\n' +
          '.pt-shfront-i-save { inline-size: 14px; block-size: 18px; background: currentColor; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%); }\n' +
          '.pt-shfront-sub { display: inline-flex; align-items: center; min-block-size: 40px; padding-inline: var(--space-4); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; font-size: var(--font-size-sm); text-decoration: none; }\n' +
          '.pt-shfront-nav { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-shfront-nav ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; column-gap: var(--space-4); }\n' +
          '.pt-shfront-nav a { display: inline-flex; align-items: center; min-block-size: 40px; border-block-end: 3px solid transparent; color: var(--color-on-surface); text-decoration: none; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-shfront-nav a[aria-current="page"] { border-block-end-color: var(--color-primary); color: var(--color-accent-text); }\n' +
          '.pt-shfront-pic { display: block; border-radius: var(--radius-md); }\n' +
          '.pt-shfront-sec { margin: 0; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-shfront h3 { margin: 0; font-size: var(--font-size-base); line-height: 1.5; }\n' +
          '.pt-shfront h3 a, .pt-shfront-story h2 a { color: inherit; text-decoration: none; }\n' +
          '.pt-shfront-lead { display: grid; gap: var(--space-5); padding-block: var(--space-5); }\n' +
          '.pt-shfront-story { display: grid; gap: var(--space-2); }\n' +
          '.pt-shfront-story .pt-shfront-pic { aspect-ratio: 16 / 9; margin-block-end: var(--space-2); border-radius: var(--radius-lg); }\n' +
          '.pt-shfront-story h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.35; }\n' +
          '.pt-shfront-intro { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-shfront-by { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); }\n' +
          '.pt-shfront-by span + span { color: var(--color-muted-text); }\n' +
          '.pt-shfront-by span + span::before { content: "· "; }\n' +
          '.pt-shfront-second { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-shfront-second li { padding-block: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-shfront-second article { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: var(--space-3); align-items: start; }\n' +
          '.pt-shfront-second .pt-shfront-pic { aspect-ratio: 1; }\n' +
          '.pt-shfront-second article > div { display: grid; gap: var(--space-1); }\n' +
          '.pt-shfront-when { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shfront-mid { display: grid; gap: var(--space-6); padding-block: var(--space-6); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-shfront-latest { display: grid; gap: var(--space-4); align-content: start; }\n' +
          '.pt-shfront-cards { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-5); }\n' +
          '.pt-shfront-cards article { display: grid; gap: var(--space-2); }\n' +
          '.pt-shfront-cards .pt-shfront-pic { aspect-ratio: 2 / 1; }\n' +
          '.pt-shfront-meta { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shfront-meta span + span::before { content: "· "; }\n' +
          '.pt-shfront-cards h3 { font-size: var(--font-size-lg); }\n' +
          '.pt-shfront-most { display: grid; align-content: start; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }\n' +
          '.pt-shfront-most h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-shfront-most ol { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-shfront-most li { display: flex; gap: var(--space-3); padding-block: var(--space-3); }\n' +
          '.pt-shfront-most li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-shfront-rank { flex: none; inline-size: 2ch; font-family: var(--font-numerals); font-size: var(--font-size-3xl); font-weight: 800; line-height: 1; color: var(--color-primary); }\n' +
          '.pt-shfront-most li > div { display: grid; gap: var(--space-1); }\n' +
          '.pt-shfront-most p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-shfront-band { display: grid; gap: var(--space-4); padding-block: var(--space-6); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-shfront-tiles { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-shfront-tiles a { box-sizing: border-box; block-size: 100%; display: grid; align-content: start; gap: var(--space-1); padding: var(--space-4); border: 1px solid var(--color-border); border-block-start: 4px solid var(--color-primary); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; text-decoration: none; }\n' +
          '.pt-shfront-tiles strong { font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-shfront-tiles span { font-size: var(--font-size-sm); color: var(--color-muted-text); overflow-wrap: anywhere; }\n' +
          '.pt-shfront-letter { display: grid; gap: var(--space-4); padding-block: var(--space-6); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }\n' +
          '.pt-shfront-letter h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-shfront-letter p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-shfront-form { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-shfront-form input { flex: 1 1 200px; min-inline-size: 0; min-block-size: 48px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-shfront-form button { flex: none; min-block-size: 48px; padding-inline: var(--space-5); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-shfront-foot { display: grid; gap: var(--space-5); padding-block: var(--space-7) var(--space-5); background: var(--color-surface); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); }\n' +
          '.pt-shfront-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); }\n' +
          '.pt-shfront-cols > .pt-shfront-logo { grid-column: 1 / -1; }\n' +
          '.pt-shfront-cols ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-shfront-cols nav a { color: var(--color-muted-text); text-decoration: none; }\n' +
          '.pt-shfront-legal { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-shfront-top { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); min-block-size: 80px; }\n  .pt-shfront-date { display: block; }\n  .pt-shfront-logo { font-size: var(--font-size-3xl); }\n  .pt-shfront-top > .pt-shfront-logo { justify-self: center; }\n  .pt-shfront-tools { justify-self: end; gap: var(--space-2); }\n  .pt-shfront-nav ul { justify-content: center; column-gap: var(--space-6); }\n  .pt-shfront-lead { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: var(--space-6); padding-block: var(--space-6); }\n  .pt-shfront-story h2 { font-size: var(--font-size-3xl); }\n  .pt-shfront-second li:first-child { padding-block-start: 0; border-block-start: 0; }\n  .pt-shfront-mid { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: var(--space-6); }\n  .pt-shfront-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5) var(--space-4); }\n  .pt-shfront-cards .pt-shfront-pic { aspect-ratio: 16 / 9; }\n  .pt-shfront-tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }\n  .pt-shfront-letter { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: var(--space-6); padding-block: var(--space-7); }\n  .pt-shfront-cols { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr); }\n  .pt-shfront-cols > .pt-shfront-logo { grid-column: auto; }\n}'
      }
    ]
  };
});

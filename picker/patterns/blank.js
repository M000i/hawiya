/*
 * Pattern «Empty, error and maintenance pages» (catalog plan, phase 3, batch 5, 2026-12-08): the pages people land on
 * when there is nothing to show: a link that leads nowhere, a list with nothing in it yet, a service that is down or
 * being updated. Three forms: a not-found page, an empty state inside a product, an error or maintenance page. Each
 * form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the identity's variables and
 * its layout in words. Small screens first; the second layout starts at 768px.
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

  // The most visited pages of the company's site: the name and a line on what is there.
  var POPULAR = [
    [
      both('خدماتنا', 'Our services'),
      both('التصميم الإنشائي والإشراف وإدارة المشاريع', 'Structural design, supervision and project management')
    ],
    [
      both('مشاريعنا', 'Our projects'),
      both('أكثر من 120 مشروعًا في الرياض وجدة والدمام', 'Over 120 projects in Riyadh, Jeddah and Dammam')
    ],
    [both('الوظائف', 'Careers'), both('6 وظائف شاغرة في الرياض', '6 open roles in Riyadh')],
    [both('تواصل معنا', 'Contact us'), both('طريق الملك فهد، حي العليا، الرياض', 'King Fahd Road, Al Olaya, Riyadh')]
  ];
  // What the employees screen will hold once it has people in it.
  var TIPS = [
    [
      '▤',
      both('ملف لكل موظف', 'A file for each employee'),
      both('العقد والهوية والمؤهلات في مكان واحد', 'The contract, ID and qualifications in one place')
    ],
    [
      '✓',
      both('الإجازات والموافقات', 'Leave and approvals'),
      both('طلبات تصل إلى المدير ويعتمدها بضغطة', 'Requests reach the manager, who approves them in one tap')
    ],
    [
      '◷',
      both('مسير الرواتب', 'Payroll'),
      both('يُحسب كل شهر من الحضور والبدلات', 'Worked out each month from attendance and allowances')
    ]
  ];

  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // The secondary key and the primary one.
  function keysCss(c) {
    return (
      '.' +
      c +
      '-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; text-decoration: none; }\n' +
      '.' +
      c +
      '-cta { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-primary); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 600; text-decoration: none; }\n'
    );
  }
  // The site's slim bar: its mark and name.
  function brand(c, letter, name) {
    return h('a.' + c + '-brand', { href: '#' }, h('span.' + c + '-logo', { 'aria-hidden': 'true' }, letter), name);
  }
  function brandCss(c) {
    return (
      '.' +
      c +
      '-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-2) var(--space-4); border-block-end: 1px solid var(--color-border); background: var(--color-surface); }\n' +
      '.' +
      c +
      '-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 44px; color: inherit; text-decoration: none; font-family: var(--font-heading); font-weight: 700; }\n' +
      '.' +
      c +
      '-logo { inline-size: 32px; block-size: 32px; display: grid; place-items: center; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); }\n'
    );
  }
  var ROOT =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  return {
    id: 'blank',
    forms: [
      {
        id: 'not-found',
        name: both('الصفحة غير موجودة', 'Page not found'),
        fit: both(
          'لصفحة 404 في موقع شركة أو معرض أعمال أو متجر',
          'For the 404 page of a company site, a portfolio or a store'
        ),
        layout: both(
          [
            'شريط الموقع المعتاد في الأعلى (الشعار والاسم، ورابط «تواصل معنا» في النهاية)، وتذييله في الأسفل؛ لا قائمة جانبية ولا إعلانات.',
            'في الوسط عمود واحد في منتصف الصفحة: «404» بأرقام كبيرة جدًا بلون فاتح هادئ من الأساسي (للزينة، لا يقرؤه قارئ الشاشة)، ثم العنوان «لم نجد هذه الصفحة»، ثم سطر بسيط باهت: ربما تغيّر رابطها أو نُقلت.',
            'ثم حقل بحث في الموقع بعنوان مخفي، بزوايا كاملة الاستدارة، وزر «ابحث» بجانبه في السطر نفسه.',
            'ثم «العودة إلى الرئيسية» زرًا أساسيًا (في معرض الأعمال يسبقه «شاهد كل الأعمال» ثانويًا).',
            'ثم قسم على خلفية أغمق قليلًا: عنوان صغير «الأكثر زيارة» وبطاقات روابط، لكل بطاقة اسم الصفحة عريضًا وسطر عنها باهت وسهم في النهاية؛ في معرض الأعمال تصير ثلاثة أعمال مختارة بصورة صغيرة واسم وسنة.',
            'على الجوال البطاقات بعضها تحت بعض؛ من 768px: «404» أكبر، والبطاقات أربعًا في سطر واحد (أو ثلاثًا للأعمال) في عمود بعرض أقصاه 960px.'
          ],
          [
            'The site’s usual bar at the top (the logo and name, and a «Contact us» link at the end), and its footer at the bottom; no side menu and no ads.',
            'In the middle, one column in the center of the page: «404» in very large numerals in a light, quiet tint of the primary (decoration, not read by screen readers), then the heading «We could not find this page», then a plain muted line: its link may have changed or it has moved.',
            'Then a site search field with a hidden label and fully rounded corners, with a «Search» key beside it on the same line.',
            'Then «Back to home» as the primary key (on a portfolio, «See all the work» comes first as a secondary key).',
            'Then a section on a slightly darker background: a small heading «Most visited» and link cards, each with the page name in bold, a muted line about it and an arrow at the end; on a portfolio they become three selected projects with a small picture, a name and a year.',
            'On a phone the cards stack; from 768px: a larger «404» and the cards four to a line (or three for projects) in a column at most 960px wide.'
          ]
        ),
        // Beside the website parts the user chose (js/core/patterns.js, fitted).
        site: [
          {
            part: 'header',
            name: 'The site’s usual header at the top',
            at: 'pt-bknf-bar',
            holds: 'No side menu and no ads.'
          },
          { line: 1 },
          { line: 2 },
          { line: 3 },
          { line: 4 },
          { part: 'footer', name: 'The site’s usual footer at the bottom', at: 'pt-bknf-foot' },
          { line: 5 }
        ],
        tree: h(
          'div.pt-bknf',
          h(
            'header.pt-bknf-bar',
            brand('pt-bknf', both('م', 'M'), both('مدار للاستشارات الهندسية', 'Madar Engineering')),
            h('a.pt-bknf-contact', { href: '#' }, both('تواصل معنا', 'Contact us'))
          ),
          h(
            'main.pt-bknf-main',
            h('p.pt-bknf-code', { 'aria-hidden': 'true' }, '404'),
            h('h1', both('لم نجد هذه الصفحة', 'We could not find this page')),
            h(
              'p.pt-bknf-say',
              both(
                'ربما تغيّر رابطها أو نُقلت إلى مكان آخر. ابحث عمّا تريد، أو ارجع إلى الرئيسية.',
                'Its link may have changed or it may have moved. Search for what you need, or go back home.'
              )
            ),
            h(
              'form.pt-bknf-search',
              { role: 'search' },
              h(
                'label',
                h('span.pt-bknf-sr', both('ابحث في الموقع', 'Search the site')),
                h('input', {
                  type: 'search',
                  placeholder: both('ابحث عن خدمة أو مشروع', 'Search for a service or a project')
                })
              ),
              h('button.pt-bknf-btn', { type: 'submit' }, both('ابحث', 'Search'))
            ),
            h('a.pt-bknf-cta', { href: '#' }, both('العودة إلى الرئيسية', 'Back to home'))
          ),
          h(
            'section.pt-bknf-pop',
            { 'aria-labelledby': 'pt-bknf-pop' },
            h('h2', { id: 'pt-bknf-pop' }, both('الأكثر زيارة', 'Most visited')),
            h(
              'ul',
              POPULAR.map(function (p) {
                return h(
                  'li',
                  h(
                    'a.pt-bknf-card',
                    { href: '#' },
                    h('b', p[0]),
                    h('span.pt-bknf-line', p[1]),
                    h('span.pt-bknf-go', { 'aria-hidden': 'true' }, both('←', '→'))
                  )
                );
              })
            )
          ),
          h(
            'footer.pt-bknf-foot',
            both('© 2026 مدار للاستشارات الهندسية · الرياض', '© 2026 Madar Engineering Consultants · Riyadh')
          )
        ),
        css:
          '.pt-bknf' +
          ROOT +
          '.pt-bknf { grid-template-rows: auto 1fr auto auto; }\n' +
          brandCss('pt-bknf') +
          srCss('pt-bknf') +
          keysCss('pt-bknf') +
          '.pt-bknf-contact { display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-bknf-main { display: grid; justify-items: center; align-content: center; gap: var(--space-3); padding: var(--space-8) var(--space-4) var(--space-7); text-align: center; }\n' +
          '.pt-bknf-code { margin: 0; font-family: var(--font-numerals); font-size: calc(var(--font-size-3xl) * 2.4); font-weight: 700; line-height: 1; letter-spacing: -0.02em; color: color-mix(in srgb, var(--color-primary) 24%, var(--color-background)); }\n' +
          '.pt-bknf-main h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-bknf-say { margin: 0; max-inline-size: 40ch; color: var(--color-muted-text); }\n' +
          '.pt-bknf-search { display: flex; gap: var(--space-2); inline-size: 100%; max-inline-size: 480px; margin-block: var(--space-2); }\n' +
          '.pt-bknf-search label { flex: 1; min-inline-size: 0; }\n' +
          '.pt-bknf-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 48px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-bknf-search .pt-bknf-btn { flex: none; min-block-size: 48px; }\n' +
          '.pt-bknf-pop { display: grid; gap: var(--space-3); padding: var(--space-6) var(--space-4); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-bknf-pop h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-bknf-pop ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-bknf-card { block-size: 100%; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-content: start; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); color: inherit; text-decoration: none; }\n' +
          '.pt-bknf-card b { color: var(--color-accent-text); }\n' +
          '.pt-bknf-line { grid-column: 1; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bknf-go { grid-column: 2; grid-row: 1 / span 2; align-self: center; color: var(--color-muted-text); }\n' +
          '.pt-bknf-foot { padding: var(--space-4); text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); border-block-start: 1px solid var(--color-border); }\n' +
          '@media (min-width: 768px) {\n  .pt-bknf-bar { padding-inline: var(--space-6); }\n  .pt-bknf-main { padding-block: var(--space-7); gap: var(--space-4); }\n  .pt-bknf-code { font-size: calc(var(--font-size-3xl) * 3); }\n  .pt-bknf-main h1 { font-size: var(--font-size-3xl); }\n  .pt-bknf-pop { grid-template-columns: minmax(0, 960px); justify-content: center; padding: var(--space-7) var(--space-6); }\n  .pt-bknf-pop ul { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-3); }\n}'
      },
      {
        id: 'empty',
        name: both('حالة فارغة', 'Empty state'),
        fit: both(
          'لشاشة في تطبيق أو لوحة ليس فيها شيء بعد، أو بحث بلا نتائج',
          'For a screen in an app or dashboard with nothing in it yet, or a search with no results'
        ),
        layout: both(
          [
            'إطار التطبيق باقٍ كما هو (القائمة والشريط العلوي)، وعنوان الصفحة في مكانه: سطر باهت بالقسم فوق العنوان «الموظفون» وبجانبه العدد «0» في شارة.',
            'ثم صندوق واحد على لون السطح بإطار رفيع، محتواه في الوسط: رسم بسيط من أشكال (بطاقة فيها دائرة وخطّان فوق بطاقة مائلة خلفها، ودائرة «+» بلون الأساسي في ركنها) لا يقرؤه قارئ الشاشة.',
            'تحت الرسم العنوان «لا يوجد موظفون بعد»، ثم سطر يقول ما الذي سيظهر هنا وكيف يبدأ، ثم زر أساسي «+ إضافة موظف» وزر ثانوي «استيراد من ملف» في سطر واحد يلتف على الجوال، ثم رابط صغير «كيف أبدأ؟ دليل في 3 دقائق».',
            'تحت الصندوق ثلاث بطاقات صغيرة بما سيجده هنا، لكل واحدة رمز على لون فاتح وعنوان قصير وسطر.',
            'حين يكون الفراغ نتيجة بحث أو تصفية: يبقى البحث والتصفية والجدول برؤوسه فوقه، ويصغر الصندوق: بلا رسم ولا بطاقات، عنوان «لا نتائج لـ"سارة"»، وسطر يسمّي التصفيات المفعّلة، وزر واحد «مسح التصفية».',
            'من 768px: الصندوق أوسع بمسافات أكبر، والبطاقات الثلاث في سطر واحد، والكل في عمود بعرض أقصاه 960px.'
          ],
          [
            'The app’s frame stays as it is (the menu and the top bar), and the page title in its place: a muted line with the section above the heading «Employees», with the count «0» in a badge beside it.',
            'Then one box on the surface color with a thin border, its content centered: a simple drawing made of shapes (a card holding a circle and two lines over a tilted card behind it, and a «+» circle in the primary color at its corner), not read by screen readers.',
            'Under the drawing the heading «No employees yet», then a line saying what will show here and how to begin, then a primary «+ Add employee» key and a secondary «Import from a file» key on one line that wraps on a phone, then a small «How do I start? A 3-minute guide» link.',
            'Under the box, three small cards with what will be found here, each with a symbol on a light tint, a short heading and a line.',
            'When the emptiness comes from a search or filter: the search, the filters and the table with its headers stay above it, and the box shrinks: no drawing and no cards, the heading «No results for “Sara”», a line naming the filters in force, and a single «Clear filters» key.',
            'From 768px: a wider box with more space, the three cards on one line, all in a column at most 960px wide.'
          ]
        ),
        boxed: {
          ar: ['رمز على لون فاتح', 'رمز في حاويته'],
          en: ['a symbol on a light tint', 'a symbol in its container (Iconography)']
        },
        icons: ['pt-bkempty-icon'],
        tree: h(
          'main.pt-bkempty',
          h(
            'header.pt-bkempty-head',
            h('p', both('الموارد البشرية · شركة رواسي للتجارة', 'Human resources · Rawasi Trading')),
            h('h1', both('الموظفون', 'Employees'), h('span.pt-bkempty-count', '0'))
          ),
          h(
            'section.pt-bkempty-box',
            { 'aria-labelledby': 'pt-bkempty-title' },
            h(
              'div.pt-bkempty-art',
              { 'aria-hidden': 'true' },
              h('span.pt-bkempty-sheet.pt-bkempty-back'),
              h(
                'span.pt-bkempty-sheet.pt-bkempty-front',
                h('span.pt-bkempty-face'),
                h('span.pt-bkempty-line'),
                h('span.pt-bkempty-line.pt-bkempty-short')
              ),
              h('span.pt-bkempty-plus', '+')
            ),
            h('h2', { id: 'pt-bkempty-title' }, both('لا يوجد موظفون بعد', 'No employees yet')),
            h(
              'p',
              both(
                'أضف أول موظف ليظهر هنا مع ملفه وعقده وإجازاته، أو استورد قائمتك كاملة من ملف Excel.',
                'Add your first employee to see them here with their file, contract and leave, or import your whole list from an Excel file.'
              )
            ),
            h(
              'div.pt-bkempty-keys',
              h('button.pt-bkempty-cta', { type: 'button' }, both('+ إضافة موظف', '+ Add employee')),
              h('button.pt-bkempty-btn', { type: 'button' }, both('استيراد من ملف', 'Import from a file'))
            ),
            h('a.pt-bkempty-help', { href: '#' }, both('كيف أبدأ؟ دليل في 3 دقائق', 'How do I start? A 3-minute guide'))
          ),
          h(
            'section.pt-bkempty-tips',
            { 'aria-labelledby': 'pt-bkempty-tips' },
            h('h2.pt-bkempty-sr', { id: 'pt-bkempty-tips' }, both('ما الذي ستجده هنا', 'What you will find here')),
            h(
              'ul',
              TIPS.map(function (t) {
                return h(
                  'li',
                  h('span.pt-bkempty-icon', { 'aria-hidden': 'true' }, t[0]),
                  h('div', h('b', t[1]), h('span', t[2]))
                );
              })
            )
          )
        ),
        css:
          '.pt-bkempty' +
          ROOT +
          '.pt-bkempty { align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          srCss('pt-bkempty') +
          keysCss('pt-bkempty') +
          '.pt-bkempty-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-bkempty-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bkempty-head h1 { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-bkempty-count { min-inline-size: 28px; padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-muted-text); font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 600; text-align: center; }\n' +
          '.pt-bkempty-box { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-6) var(--space-4); text-align: center; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-bkempty-box h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-bkempty-box p { margin: 0; max-inline-size: 44ch; color: var(--color-muted-text); }\n' +
          '.pt-bkempty-art { position: relative; inline-size: 172px; block-size: 124px; margin-block-end: var(--space-2); }\n' +
          '.pt-bkempty-sheet { position: absolute; box-sizing: border-box; inline-size: 128px; block-size: 82px; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface); box-shadow: var(--shadow-sm); }\n' +
          '.pt-bkempty-back { inset-block-start: 4px; inset-inline-start: 34px; transform: rotate(7deg); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); }\n' +
          '.pt-bkempty-front { inset-block-start: 30px; inset-inline-start: 6px; display: grid; grid-template-columns: 34px minmax(0, 1fr); align-content: center; align-items: center; gap: 8px 10px; padding: 12px; box-shadow: var(--shadow-md); }\n' +
          '.pt-bkempty-face { grid-row: span 2; inline-size: 34px; block-size: 34px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 30%, var(--color-surface)); }\n' +
          '.pt-bkempty-line { block-size: 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }\n' +
          '.pt-bkempty-short { inline-size: 60%; }\n' +
          '.pt-bkempty-plus { position: absolute; inset-block-end: 0; inset-inline-end: 12px; inline-size: 40px; block-size: 40px; display: grid; place-items: center; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-xl); font-weight: 700; line-height: 1; box-shadow: var(--shadow-md); }\n' +
          '.pt-bkempty-keys { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); margin-block-start: var(--space-2); }\n' +
          '.pt-bkempty-help { display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-bkempty-tips ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-bkempty-tips li { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-bkempty-tips div { display: grid; gap: 2px; min-inline-size: 0; }\n' +
          '.pt-bkempty-tips span:not(.pt-bkempty-icon) { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bkempty-icon { flex: none; inline-size: 36px; block-size: 36px; display: grid; place-items: center; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-lg); font-weight: 700; line-height: 1; }\n' +
          '@media (min-width: 768px) {\n  .pt-bkempty { grid-template-columns: minmax(0, 960px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-bkempty-head h1 { font-size: var(--font-size-2xl); }\n  .pt-bkempty-box { padding: var(--space-8) var(--space-6); }\n  .pt-bkempty-tips ul { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); }\n}'
      },
      {
        id: 'down',
        name: both('خطأ أو صيانة', 'Error or maintenance'),
        fit: both(
          'لخدمة متوقفة: صيانة مجدولة، خطأ في الخادم (500)، أو انقطاع الاتصال',
          'For a service that is down: planned maintenance, a server error (500), or no connection'
        ),
        layout: both(
          [
            'في الأعلى شريط رفيع بشعار الخدمة واسمها فقط؛ بلا قائمة ولا روابط تقود إلى صفحات متوقفة.',
            'في الوسط بطاقة واحدة: شارة الحالة برمز وكلمة على لون فاتح من لونها («⚙ صيانة مجدولة» بالتحذير)، ثم عنوان واضح «نحدّث المنصة الآن»، ثم ما حدث بكلمات بسيطة وما بقي آمنًا.',
            'ثم صندوق موعد العودة على لون فاتح من الأساسي: «نتوقع العودة» والوقت كبيرًا «4:00 ص بتوقيت الرياض»، والتاريخ، والمدة الباقية تقريبًا.',
            'ثم زر أساسي «أعد المحاولة» وزر ثانوي «صفحة حالة الخدمة»، ثم «آخر التحديثات» قائمة قصيرة: الوقت بأرقام باهتة ثم السطر، الأحدث أولًا؛ ثم سطر الدعم باهتًا برقم هاتف وبريد رابطين.',
            'خطأ 500: الشارة «! خطأ 500» بلون الخطر، والعنوان «حدث خطأ من جهتنا»، بلا موعد عودة؛ يظهر رمز مرجعي (مثل 7F3K-92) يُعطى للدعم، ومع «أعد المحاولة» «العودة إلى الرئيسية».',
            'بلا اتصال: الشارة «⌁ لا يوجد اتصال» باهتة، و«تحقّق من الواي فاي أو بيانات الجوال»، وما يعمل دون اتصال؛ «أعد المحاولة» يتحقق تلقائيًا، ولا رابط لصفحة الحالة.',
            'من 768px: البطاقة في وسط الصفحة بعرض أقصاه 560px، وفي صندوق الموعد التاريخ والمدة الباقية متجاوران تحت الوقت.'
          ],
          [
            'At the top a slim bar with the service’s logo and name only; no menu and no links that lead to pages that are down.',
            'In the middle one card: the status badge with a symbol and a word on a light tint of its color («⚙ Planned maintenance» in the warning color), then a clear heading «We are updating the platform», then what happened in plain words and what stays safe.',
            'Then the back-by box on a light tint of the primary: «Expected back» with the time large, «4:00 AM Riyadh time», the date, and roughly how long is left.',
            'Then a primary «Try again» key and a secondary «Service status page» key, then «Latest updates» as a short list: the time in muted numerals then the line, newest first; then a muted support line with a phone number and an email as links.',
            'Error 500: the badge «! Error 500» in the danger color and the heading «Something went wrong on our side», with no back-by time; a reference code (such as 7F3K-92) to give to support shows, and «Back to home» comes with «Try again».',
            'Offline: the badge «⌁ No connection» muted, «Check your Wi-Fi or mobile data», and what still works offline; «Try again» checks again by itself, and there is no status page link.',
            'From 768px: the card in the middle of the page at most 560px wide, and in the back-by box the date and the time left side by side under the time.'
          ]
        ),
        tree: h(
          'div.pt-bkdown',
          h('header.pt-bkdown-bar', brand('pt-bkdown', both('ن', 'N'), both('نَسَق للمدفوعات', 'Nasaq Payments'))),
          h(
            'main.pt-bkdown-card',
            h(
              'p.pt-bkdown-state',
              h('span', { 'aria-hidden': 'true' }, '⚙\uFE0E'),
              both('صيانة مجدولة', 'Planned maintenance')
            ),
            h('h1', both('نحدّث المنصة الآن', 'We are updating the platform')),
            h(
              'p.pt-bkdown-what',
              both(
                'نُجري صيانة مجدولة لتسريع صفحات الدفع. بياناتك وطلباتك المحفوظة في أمان، ولن يضيع منها شيء.',
                'We are doing planned maintenance to speed up the payment pages. Your data and saved orders are safe, and nothing will be lost.'
              )
            ),
            h(
              'dl.pt-bkdown-when',
              h(
                'div.pt-bkdown-big',
                h('dt', both('نتوقع العودة', 'Expected back')),
                h('dd', h('b', both('4:00 ص', '4:00 AM')), both(' بتوقيت الرياض', ' Riyadh time'))
              ),
              h('div', h('dt', both('التاريخ', 'Date')), h('dd', both('الثلاثاء 8 ديسمبر 2026', 'Tuesday 8 Dec 2026'))),
              h('div', h('dt', both('الباقي', 'Time left')), h('dd', both('45 دقيقة تقريبًا', 'About 45 minutes')))
            ),
            h(
              'div.pt-bkdown-keys',
              h('button.pt-bkdown-cta', { type: 'button' }, both('أعد المحاولة', 'Try again')),
              h('a.pt-bkdown-btn', { href: '#' }, both('صفحة حالة الخدمة', 'Service status page'))
            ),
            h(
              'section.pt-bkdown-log',
              { 'aria-labelledby': 'pt-bkdown-log' },
              h('h2', { id: 'pt-bkdown-log' }, both('آخر التحديثات', 'Latest updates')),
              h(
                'ol',
                h(
                  'li',
                  h('time', both('3:10 ص', '3:10 AM')),
                  h(
                    'span',
                    both(
                      'اكتمل نقل البيانات، ونختبر صفحات الدفع الآن.',
                      'Data transfer is done; we are testing the payment pages now.'
                    )
                  )
                ),
                h(
                  'li',
                  h('time', both('2:00 ص', '2:00 AM')),
                  h('span', both('بدأت الصيانة كما أعلنّا يوم الأحد.', 'Maintenance started, as announced on Sunday.'))
                )
              )
            ),
            h(
              'p.pt-bkdown-help',
              both('تحتاج مساعدة عاجلة؟ اتصل على ', 'Need urgent help? Call '),
              h('a', { href: 'tel:8001240055' }, h('bdi', '800 124 0055')),
              both(' أو اكتب إلى ', ' or write to '),
              h('a', { href: 'mailto:help@nasaq.sa' }, h('bdi', 'help@nasaq.sa'))
            )
          )
        ),
        css:
          '.pt-bkdown' +
          ROOT +
          '.pt-bkdown { grid-template-rows: auto 1fr; background: color-mix(in srgb, var(--color-on-surface) 3%, var(--color-background)); }\n' +
          brandCss('pt-bkdown') +
          keysCss('pt-bkdown') +
          '.pt-bkdown-card { align-self: center; display: grid; gap: var(--space-4); margin: var(--space-4); padding: var(--space-5) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }\n' +
          '.pt-bkdown-state { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-2); margin: 0; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 22%, var(--color-surface)); color: color-mix(in srgb, var(--color-warning) 45%, var(--color-on-surface)); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-bkdown-state span { font-size: var(--font-size-base); line-height: 1; }\n' +
          '.pt-bkdown-card h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }\n' +
          '.pt-bkdown-what { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-bkdown-when { display: grid; gap: var(--space-3); margin: 0; padding: var(--space-4); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-bkdown-when div { display: grid; gap: 2px; min-inline-size: 0; }\n' +
          '.pt-bkdown-when dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bkdown-when dd { margin: 0; font-family: var(--font-numerals); font-weight: 600; }\n' +
          '.pt-bkdown-big b { font-size: var(--font-size-2xl); color: var(--color-accent-text); }\n' +
          '.pt-bkdown-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-bkdown-log { display: grid; gap: var(--space-2); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-bkdown-log h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-bkdown-log ol { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-bkdown-log li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-3); font-size: var(--font-size-sm); }\n' +
          '.pt-bkdown-log time { min-inline-size: 64px; font-family: var(--font-numerals); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-bkdown-help { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bkdown-help a { color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-bkdown-help bdi { font-family: var(--font-numerals); }\n' +
          '@media (min-width: 768px) {\n  .pt-bkdown-bar { padding-inline: var(--space-6); }\n  .pt-bkdown-card { justify-self: center; inline-size: 100%; max-inline-size: 560px; box-sizing: border-box; margin: var(--space-8) var(--space-6); padding: var(--space-7) var(--space-6); gap: var(--space-5); }\n  .pt-bkdown-card h1 { font-size: var(--font-size-3xl); }\n  .pt-bkdown-when { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .pt-bkdown-big { grid-column: 1 / -1; }\n}'
      }
    ]
  };
});

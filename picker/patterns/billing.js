/*
 * Pattern «Subscription and billing» (catalog plan, phase 3, batch 2, 2026-12-08): where the owner of an account sees
 * the plan, what it has used, the payment method and the invoices, and changes or cancels: a SaaS's billing page, an
 * assistant's plan and usage, a member's subscription in a phone app. Three forms: the plan first, usage first, the
 * invoices first. Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the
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
  var PLAN = both('الأعمال', 'Business');
  var RENEW = both('يتجدد في 1 يناير 2027', 'Renews on 1 Jan 2027');
  var STATUS = {
    ok: both('مدفوعة', 'Paid'),
    due: both('مستحقة', 'Due'),
    fail: both('فشل الدفع', 'Failed')
  };
  // The invoices: number, date, amount (with 15% VAT), status. The first four are the latest.
  var INVOICES = [
    ['INV-2026-0118', both('5 ديسمبر 2026', '5 Dec 2026'), '68.77', 'due'],
    ['INV-2026-0112', both('1 ديسمبر 2026', '1 Dec 2026'), '343.85', 'ok'],
    ['INV-2026-0098', both('1 نوفمبر 2026', '1 Nov 2026'), '343.85', 'ok'],
    ['INV-2026-0085', both('1 أكتوبر 2026', '1 Oct 2026'), '343.85', 'ok'],
    ['INV-2026-0071', both('1 سبتمبر 2026', '1 Sep 2026'), '343.85', 'ok'],
    ['INV-2026-0060', both('3 أغسطس 2026', '3 Aug 2026'), '343.85', 'ok'],
    ['INV-2026-0057', both('1 أغسطس 2026', '1 Aug 2026'), '343.85', 'fail']
  ];
  function sar(n) {
    return both(n + ' ر.س', 'SAR ' + n);
  }
  function chip(c, kind) {
    return h('span.' + c + '-chip.' + c + '-' + kind, STATUS[kind]);
  }
  // A status chip: a word on a light tint with a dot in the status colour (never the colour alone).
  function chipCss(c) {
    return (
      '.' +
      c +
      '-chip { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 24px; padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-on-surface); font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; }\n' +
      '.' +
      c +
      '-chip::before { content: ""; inline-size: 6px; block-size: 6px; border-radius: var(--radius-full); background: var(--color-success); }\n' +
      '.' +
      c +
      '-due { background: color-mix(in srgb, var(--color-warning) 18%, transparent); }\n' +
      '.' +
      c +
      '-due::before { background: var(--color-warning); }\n' +
      '.' +
      c +
      '-fail { background: color-mix(in srgb, var(--color-danger) 14%, transparent); }\n' +
      '.' +
      c +
      '-fail::before { background: var(--color-danger); }\n'
    );
  }
  function download(c, inv) {
    return h(
      'button.' + c + '-dl',
      {
        type: 'button',
        'aria-label': both('تنزيل الفاتورة ' + inv[0] + ' PDF', 'Download invoice ' + inv[0] + ' PDF')
      },
      h('span', { 'aria-hidden': 'true' }, '↓')
    );
  }
  function downloadCss(c) {
    return (
      '.' +
      c +
      '-dl { flex: none; inline-size: 44px; block-size: 44px; display: inline-grid; place-items: center; padding: 0; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-lg); }\n'
    );
  }
  // A card with a title and, at its end, a link (Update, Edit, All invoices).
  function cardHead(c, title, link) {
    return h('div.' + c + '-cardhead', h('h2', title), link ? h('a.' + c + '-link', { href: '#' }, link) : null);
  }
  function cardCss(c) {
    return (
      '.' +
      c +
      '-card { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
      '.' +
      c +
      '-cardhead { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-cardhead h2 { margin: 0; font-size: var(--font-size-base); }\n' +
      '.' +
      c +
      '-link { min-block-size: 44px; display: inline-flex; align-items: center; color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n'
    );
  }
  // The saved card: its brand on a small dark tile, the last four digits, the expiry.
  function method(c, brand, name) {
    return h(
      'div.' + c + '-pm',
      h('span.' + c + '-brand', { 'aria-hidden': 'true' }, brand),
      h(
        'div',
        h('b', name, ' ', h('span', { dir: 'ltr' }, '•••• 4821')),
        h('span', both('تنتهي في 08/2028', 'Expires 08/2028'))
      )
    );
  }
  function methodCss(c) {
    return (
      '.' +
      c +
      '-pm { display: flex; align-items: center; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-brand { flex: none; inline-size: 52px; block-size: 34px; display: grid; place-items: center; border-radius: var(--radius-sm); background: var(--color-on-surface); color: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; }\n' +
      '.' +
      c +
      '-pm div { min-inline-size: 0; display: grid; }\n' +
      '.' +
      c +
      '-pm b span { font-family: var(--font-numerals); }\n' +
      '.' +
      c +
      '-pm div > span { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n'
    );
  }
  function head(c, title, lead) {
    return h('header.' + c + '-head', h('h1', title), h('p', lead));
  }
  function headCss(c) {
    return (
      '.' +
      c +
      '-head { display: grid; gap: var(--space-1); }\n' +
      '.' +
      c +
      '-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-head p { margin: 0; color: var(--color-muted-text); font-size: var(--font-size-sm); }\n'
    );
  }
  function primary(c) {
    return (
      '.' +
      c +
      '-go { min-block-size: 48px; padding-inline: var(--space-5); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n'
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
    id: 'billing',
    forms: [
      {
        id: 'summary',
        name: both('الباقة أولًا', 'Plan first'),
        fit: both('لصفحة فوترة يزورها المالك نادرًا', 'For a billing page the owner visits now and then'),
        layout: both(
          [
            'في الأعلى: العنوان وسطر باهت، ثم بطاقة الباقة الحالية بلون فاتح من الأساسي: «باقتك الحالية» وشارة «نشط» بكلمة ونقطة خضراء، ثم اسم الباقة كبيرًا، ثم السعر شهريًا بالأرقام، ثم «يتجدد في…»، ثم صف فيه زر «تغيير الباقة» الأساسي ورابط «إلغاء الاشتراك» هادئ بلون الخطر.',
            'تحتها بطاقة «طريقة الدفع»: شعار البطاقة على مربع داكن صغير، ثم «Visa •••• 4821» و«تنتهي في…» باهتة، ورابط «تحديث» في نهاية عنوان البطاقة.',
            'ثم بطاقة «بيانات الفوترة»: اسم المنشأة والرقم الضريبي سطرين (العنوان في البداية والقيمة في النهاية) ورابط «تعديل».',
            'ثم بطاقة «آخر الفواتير»: أربعة صفوف، في كل صف التاريخ ورقم الفاتورة تحته باهتًا، ثم المبلغ وشارة حالته (مدفوعة، مستحقة، فشل الدفع) في النهاية، ثم زر تنزيل دائري بسهم له اسم مقروء؛ ورابط «كل الفواتير» في رأس البطاقة.',
            'من 768px: عمودان متساويان تحت العنوان: الباقة وطريقة الدفع وبيانات الفوترة في العمود الأول، وآخر الفواتير في الثاني.'
          ],
          [
            'At the top: the title and a muted line, then the current plan card in a light tint of the primary color: «Your plan» and an «Active» badge with a word and a green dot, then the plan name large, then the monthly price in numerals, then «Renews on…», then a row with the primary «Change plan» key and a quiet «Cancel subscription» link in the danger color.',
            'Under it a «Payment method» card: the card brand on a small dark tile, then «Visa •••• 4821» and a muted «Expires…», with an «Update» link at the end of the card title.',
            'Then a «Billing details» card: the business name and the VAT number as two lines (the label at the start, the value at the end) and an «Edit» link.',
            'Then a «Latest invoices» card: four rows, each with the date and the invoice number muted under it, then the amount and its status badge (paid, due, failed) at the end, then a round download key with an arrow and a readable name; an «All invoices» link in the card head.',
            'From 768px: two equal columns under the title: the plan, the payment method and the billing details in the first, the latest invoices in the second.'
          ]
        ),
        tree: h(
          'main.pt-billsum',
          head(
            'pt-billsum',
            both('الاشتراك والفوترة', 'Subscription and billing'),
            both('باقتك وطريقة الدفع وفواتيرك في مكان واحد', 'Your plan, payment method and invoices in one place')
          ),
          h(
            'div.pt-billsum-col',
            h(
              'section.pt-billsum-plan',
              h(
                'div.pt-billsum-top',
                h('span', both('باقتك الحالية', 'Your plan')),
                h('span.pt-billsum-chip.pt-billsum-ok', both('نشط', 'Active'))
              ),
              h('h2', PLAN),
              h('p.pt-billsum-price', h('b', sar('299')), h('span', both('شهريًا، قبل الضريبة', 'a month, before VAT'))),
              h('p.pt-billsum-renew', RENEW, both(' · 10 مقاعد', ' · 10 seats')),
              h(
                'div.pt-billsum-actions',
                h('button.pt-billsum-go', { type: 'button' }, both('تغيير الباقة', 'Change plan')),
                h('a.pt-billsum-cancel', { href: '#' }, both('إلغاء الاشتراك', 'Cancel subscription'))
              )
            ),
            h(
              'section.pt-billsum-card',
              cardHead('pt-billsum', both('طريقة الدفع', 'Payment method'), both('تحديث', 'Update')),
              method('pt-billsum', 'VISA', both('فيزا', 'Visa'))
            ),
            h(
              'section.pt-billsum-card',
              cardHead('pt-billsum', both('بيانات الفوترة', 'Billing details'), both('تعديل', 'Edit')),
              h(
                'dl.pt-billsum-facts',
                h(
                  'div',
                  h('dt', both('المنشأة', 'Business')),
                  h('dd', both('شركة نخلة للتقنية', 'Nakhla Technology Co.'))
                ),
                h('div', h('dt', both('الرقم الضريبي', 'VAT number')), h('dd.pt-billsum-num', '310123456700003'))
              )
            )
          ),
          h(
            'section.pt-billsum-card',
            cardHead('pt-billsum', both('آخر الفواتير', 'Latest invoices'), both('كل الفواتير', 'All invoices')),
            h(
              'ul.pt-billsum-inv',
              INVOICES.slice(0, 4).map(function (inv) {
                return h(
                  'li',
                  h('div.pt-billsum-when', h('b', inv[1]), h('span', inv[0])),
                  h('div.pt-billsum-amt', h('b', sar(inv[2])), chip('pt-billsum', inv[3])),
                  download('pt-billsum', inv)
                );
              })
            )
          )
        ),
        css:
          '.pt-billsum' +
          BASE +
          headCss('pt-billsum') +
          '.pt-billsum-col { display: grid; gap: var(--space-3); align-content: start; }\n' +
          '.pt-billsum-plan { display: grid; gap: var(--space-2); padding: var(--space-5) var(--space-4); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-billsum-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-billsum-plan h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.2; }\n' +
          '.pt-billsum-price { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-billsum-price b { font-family: var(--font-numerals); font-size: var(--font-size-xl); color: var(--color-on-surface); }\n' +
          '.pt-billsum-renew { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-billsum-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-5); margin-block-start: var(--space-2); }\n' +
          primary('pt-billsum') +
          '.pt-billsum-cancel { min-block-size: 44px; display: inline-flex; align-items: center; color: var(--color-danger); font-size: var(--font-size-sm); font-weight: 600; text-decoration: none; }\n' +
          cardCss('pt-billsum') +
          methodCss('pt-billsum') +
          '.pt-billsum-facts { margin: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-billsum-facts div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); }\n' +
          '.pt-billsum-facts dt { color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '.pt-billsum-facts dd { margin: 0; font-weight: 600; }\n' +
          '.pt-billsum-num { font-family: var(--font-numerals); }\n' +
          '.pt-billsum-inv { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-billsum-inv li { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: var(--space-3); padding-block: var(--space-3); }\n' +
          '.pt-billsum-inv li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-billsum-inv li:last-child { padding-block-end: 0; }\n' +
          '.pt-billsum-when, .pt-billsum-amt { display: grid; gap: var(--space-1); }\n' +
          '.pt-billsum-when b { font-family: var(--font-numerals); font-weight: 600; }\n' +
          '.pt-billsum-when span { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-billsum-amt { justify-items: end; }\n' +
          '.pt-billsum-amt b { font-family: var(--font-numerals); white-space: nowrap; }\n' +
          chipCss('pt-billsum') +
          downloadCss('pt-billsum') +
          '@media (min-width: 768px) {\n  .pt-billsum { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: var(--space-5); padding: var(--space-6); }\n  .pt-billsum-head { grid-column: 1 / -1; }\n  .pt-billsum-head h1 { font-size: var(--font-size-2xl); }\n}'
      },
      {
        id: 'usage',
        name: both('الاستخدام أولًا', 'Usage first'),
        fit: both('حين يُدفع بحسب الاستخدام أو له حدّ', 'When the plan has limits that run out'),
        layout: both(
          [
            'في الأعلى: العنوان، وسطر باهت بموعد تجدد الاستخدام بالتوقيت المحلي.',
            'ثم عدّادات الاستخدام بطاقاتٍ (الرسائل، المقاعد، التخزين): في كل بطاقة الاسم والنسبة في رأسها، ثم «المستخدم من الحد» بالأرقام والمستخدم أكبر، ثم شريط تقدّم مقروء، ثم سطر باهت بما بقي أو بموعد إعادة العدّ.',
            'فوق 80% يصير الشريط بلون التحذير وتظهر شارة «قارب الحد» بكلمة ونقطة، لا باللون وحده.',
            'تحتها شريط الباقة بلون فاتح من الأساسي: اسم الباقة وسعرها، وسطر بما تضيفه الباقة الأعلى، وزر «ترقية الباقة» الأساسي؛ ثم بطاقة «طريقة الدفع» برابط «تحديث».',
            'من 768px: العمود كله أقصاه 960px في الوسط، والعدّادات صف من ثلاث بطاقات، وزر الترقية في نهاية شريط الباقة.'
          ],
          [
            'At the top: the title, and a muted line with when usage resets, in local time.',
            'Then the usage meters as cards (messages, seats, storage): each card has its name and percentage in its head, then «used of limit» in numerals with the used part larger, then a readable progress bar, then a muted line with what is left or when the count resets.',
            'Above 80% the bar takes the warning color and a «Near the limit» badge shows, with a word and a dot, never the color alone.',
            'Under them the plan strip in a light tint of the primary color: the plan name and price, a line on what the next plan adds, and the primary «Upgrade plan» key; then a «Payment method» card with an «Update» link.',
            'From 768px: the whole column at most 960px wide in the middle, the meters as a row of three cards, and the upgrade key at the end of the plan strip.'
          ]
        ),
        tree: h(
          'main.pt-usage',
          head(
            'pt-usage',
            both('الباقة والاستخدام', 'Plan and usage'),
            both(
              'يُعاد عدّ الاستخدام في 1 يناير 2027، 12:00 ص بتوقيت الرياض',
              'Usage resets on 1 Jan 2027, 12:00 AM Riyadh time'
            )
          ),
          h(
            'ul.pt-usage-meters',
            [
              [
                both('الرسائل', 'Messages'),
                84,
                '8,420',
                both('من 10,000 رسالة', 'of 10,000 messages'),
                both('بقي 1,580 حتى 1 يناير', '1,580 left until 1 Jan')
              ],
              [
                both('المقاعد', 'Seats'),
                70,
                '7',
                both('من 10 مقاعد', 'of 10 seats'),
                both('3 مقاعد متاحة', '3 seats free')
              ],
              [
                both('التخزين', 'Storage'),
                25,
                '12.4',
                both('من 50 جيجابايت', 'of 50 GB'),
                both('37.6 جيجابايت متاحة', '37.6 GB free')
              ]
            ].map(function (m) {
              var high = m[1] > 80;
              return h(
                high ? 'li.pt-usage-meter.pt-usage-high' : 'li.pt-usage-meter',
                h('div.pt-usage-top', h('h2', m[0]), h('span.pt-usage-pct', m[1] + '%')),
                h('p.pt-usage-num', h('b', m[2]), ' ', h('span', m[3])),
                h(
                  'div.pt-usage-bar',
                  {
                    role: 'progressbar',
                    'aria-valuemin': '0',
                    'aria-valuemax': '100',
                    'aria-valuenow': String(m[1]),
                    'aria-label': m[0]
                  },
                  h('span', { style: 'inline-size: ' + m[1] + '%' })
                ),
                h(
                  'p.pt-usage-foot',
                  high ? h('span.pt-usage-warn', both('قارب الحد', 'Near the limit')) : null,
                  h('span', m[4])
                )
              );
            })
          ),
          h(
            'section.pt-usage-plan',
            h(
              'div',
              h('span.pt-usage-eyebrow', both('باقتك الحالية', 'Your plan')),
              h('h2', PLAN, ' · ', h('span', sar('299')), both(' شهريًا', ' a month')),
              h(
                'p',
                both(
                  'باقة «المؤسسات» تضيف 50,000 رسالة و25 مقعدًا و200 جيجابايت.',
                  'The “Enterprise” plan adds 50,000 messages, 25 seats and 200 GB.'
                )
              )
            ),
            h('button.pt-usage-go', { type: 'button' }, both('ترقية الباقة', 'Upgrade plan'))
          ),
          h(
            'section.pt-usage-card',
            cardHead('pt-usage', both('طريقة الدفع', 'Payment method'), both('تحديث', 'Update')),
            method('pt-usage', 'mada', both('مدى', 'Mada'))
          )
        ),
        css:
          '.pt-usage' +
          BASE +
          headCss('pt-usage') +
          '.pt-usage-meters { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-usage-meter { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-usage-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-usage-top h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-usage-pct { font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-usage-num { margin: 0; font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-usage-num b { font-size: var(--font-size-2xl); color: var(--color-on-surface); }\n' +
          '.pt-usage-bar { block-size: 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); overflow: hidden; }\n' +
          '.pt-usage-bar span { display: block; block-size: 100%; border-radius: var(--radius-full); background: var(--color-primary); }\n' +
          '.pt-usage-high .pt-usage-bar span { background: var(--color-warning); }\n' +
          '.pt-usage-foot { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-usage-warn { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 24px; padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 18%, transparent); color: var(--color-on-surface); font-family: var(--font-body); font-weight: 600; }\n' +
          '.pt-usage-warn::before { content: ""; inline-size: 6px; block-size: 6px; border-radius: var(--radius-full); background: var(--color-warning); }\n' +
          '.pt-usage-plan { display: grid; gap: var(--space-4); padding: var(--space-4); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-usage-plan div { display: grid; gap: var(--space-1); }\n' +
          '.pt-usage-eyebrow { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-usage-plan h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-usage-plan h2 span { font-family: var(--font-numerals); }\n' +
          '.pt-usage-plan p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          primary('pt-usage') +
          cardCss('pt-usage') +
          methodCss('pt-usage') +
          '@media (min-width: 768px) {\n  .pt-usage { grid-template-columns: minmax(0, 960px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-usage-head h1 { font-size: var(--font-size-2xl); }\n  .pt-usage-meters { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }\n  .pt-usage-plan { grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding: var(--space-5); }\n}'
      },
      {
        id: 'history',
        name: both('الفواتير أولًا', 'Invoices first'),
        fit: both('لمحاسب أو منشأة تراجع فواتيرها', 'For an accountant or a business going over its invoices'),
        layout: both(
          [
            'في الأعلى: العنوان «الفواتير»، ثم سطر صغير في إطار رفيع: اسم الباقة وسعرها وموعد تجددها، ورابط «إدارة الباقة» في نهايته.',
            'ثم صف التصفية: قائمة منسدلة للسنة بعنوانها، ثم شرائح الحالة (الكل، مدفوعة، مستحقة، فشل الدفع) والمختارة بلون الأساسي.',
            'ثم جدول الفواتير جدولًا حقيقيًا: رقم الفاتورة، التاريخ، المبلغ، الحالة بشارة فيها كلمة، وزر تنزيل دائري له اسم مقروء.',
            'على الجوال يصير كل صف من الجدول بطاقة بسطرين دون تمرير جانبي: الرقم والمبلغ وزر التنزيل في الأول، والتاريخ والحالة في الثاني؛ وعناوين الأعمدة مخفية عن العين ومقروءة لقارئ الشاشة.',
            'من 768px: الجدول كاملًا بعناوين أعمدته، والمبالغ محاذاة إلى النهاية، والتصفية في سطر واحد.'
          ],
          [
            'At the top: the title «Invoices», then a small line in a thin frame: the plan name, its price and renewal date, with a «Manage plan» link at its end.',
            'Then the filter row: a year drop-down with its label, then status chips (all, paid, due, failed) with the chosen one in the primary color.',
            'Then the invoices as a real table: invoice number, date, amount, the status as a badge with a word, and a round download key with a readable name.',
            'On a phone each table row becomes a two-line card with no sideways scrolling: the number, the amount and the download key on the first line, the date and the status on the second; the column titles are hidden from the eye and read by a screen reader.',
            'From 768px: the full table with its column titles, the amounts aligned to the end, and the filters on one line.'
          ]
        ),
        tree: h(
          'main.pt-billhist',
          h('h1.pt-billhist-title', both('الفواتير', 'Invoices')),
          h(
            'p.pt-billhist-plan',
            h('span', both('باقة الأعمال · 299 ر.س شهريًا · ', 'Business plan · SAR 299 a month · '), RENEW),
            h('a', { href: '#' }, both('إدارة الباقة', 'Manage plan'))
          ),
          h(
            'div.pt-billhist-filters',
            h(
              'label.pt-billhist-year',
              h('span', both('السنة', 'Year')),
              h('select', h('option', '2026'), h('option', '2025'), h('option', '2024'))
            ),
            h(
              'div.pt-billhist-pills',
              { role: 'group', 'aria-label': both('الحالة', 'Status') },
              h('button.pt-billhist-pill', { type: 'button', 'aria-pressed': 'true' }, both('الكل', 'All')),
              h('button.pt-billhist-pill', { type: 'button', 'aria-pressed': 'false' }, both('مدفوعة', 'Paid')),
              h('button.pt-billhist-pill', { type: 'button', 'aria-pressed': 'false' }, both('مستحقة', 'Due')),
              h('button.pt-billhist-pill', { type: 'button', 'aria-pressed': 'false' }, both('فشل الدفع', 'Failed'))
            )
          ),
          h(
            'table.pt-billhist-table',
            h('caption.pt-billhist-sr', both('فواتير 2026', 'Invoices for 2026')),
            h(
              'thead.pt-billhist-thead',
              h(
                'tr',
                h('th', { scope: 'col' }, both('رقم الفاتورة', 'Invoice')),
                h('th', { scope: 'col' }, both('التاريخ', 'Date')),
                h('th.pt-billhist-end', { scope: 'col' }, both('المبلغ', 'Amount')),
                h('th', { scope: 'col' }, both('الحالة', 'Status')),
                h('th', { scope: 'col' }, h('span.pt-billhist-sr', both('تنزيل', 'Download')))
              )
            ),
            h(
              'tbody',
              INVOICES.map(function (inv) {
                return h(
                  'tr',
                  h('th.pt-billhist-no', { scope: 'row' }, inv[0]),
                  h('td.pt-billhist-date', inv[1]),
                  h('td.pt-billhist-amt', sar(inv[2])),
                  h('td.pt-billhist-st', chip('pt-billhist', inv[3])),
                  h('td.pt-billhist-get', download('pt-billhist', inv))
                );
              })
            )
          )
        ),
        css:
          '.pt-billhist' +
          BASE +
          '.pt-billhist-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-billhist-plan { margin: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-block: var(--space-1); padding-inline: var(--space-4) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-billhist-plan a { min-block-size: 44px; display: inline-flex; align-items: center; color: var(--color-accent-text); font-family: var(--font-body); font-weight: 600; text-decoration: none; }\n' +
          '.pt-billhist-filters { display: grid; gap: var(--space-3); }\n' +
          '.pt-billhist-year { display: flex; align-items: center; gap: var(--space-3); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-billhist-year select { flex: 1; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font-family: var(--font-numerals); font-size: var(--font-size-base); }\n' +
          '.pt-billhist-pills { display: flex; gap: var(--space-2); overflow-x: auto; }\n' +
          '.pt-billhist-pill { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-billhist-pill[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }\n' +
          srCss('pt-billhist') +
          '.pt-billhist-thead { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }\n' +
          '.pt-billhist-table { display: block; border-collapse: separate; border-spacing: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-billhist-table tbody { display: block; }\n' +
          '.pt-billhist-table tbody tr { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; grid-template-areas: "no amt get" "date st get"; align-items: center; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-billhist-table tbody tr + tr { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-billhist-table th, .pt-billhist-table td { display: block; padding: 0; text-align: start; }\n' +
          '.pt-billhist-no { grid-area: no; font-family: var(--font-numerals); font-weight: 600; }\n' +
          '.pt-billhist-date { grid-area: date; font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-billhist-table .pt-billhist-amt { grid-area: amt; font-family: var(--font-numerals); font-weight: 600; white-space: nowrap; text-align: end; }\n' +
          '.pt-billhist-table .pt-billhist-st { grid-area: st; text-align: end; }\n' +
          '.pt-billhist-get { grid-area: get; }\n' +
          chipCss('pt-billhist') +
          downloadCss('pt-billhist') +
          '@media (min-width: 768px) {\n  .pt-billhist { padding: var(--space-6); gap: var(--space-5); }\n  .pt-billhist-title { font-size: var(--font-size-2xl); }\n  .pt-billhist-filters { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }\n  .pt-billhist-year select { flex: none; min-inline-size: 140px; }\n  .pt-billhist-table { display: table; inline-size: 100%; overflow: hidden; }\n  .pt-billhist-thead { position: static; inline-size: auto; block-size: auto; overflow: visible; clip-path: none; display: table-header-group; }\n  .pt-billhist-table tbody { display: table-row-group; }\n  .pt-billhist-table tr, .pt-billhist-table tbody tr { display: table-row; }\n  .pt-billhist-table th, .pt-billhist-table td { display: table-cell; vertical-align: middle; padding: var(--space-3) var(--space-4); }\n  .pt-billhist-thead th { padding-block: var(--space-3); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); border-block-end: 1px solid var(--color-border); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n  .pt-billhist-table tbody tr + tr th, .pt-billhist-table tbody tr + tr td { border-block-start: 1px solid var(--color-border); }\n  .pt-billhist-table .pt-billhist-end { text-align: end; }\n  .pt-billhist-table .pt-billhist-st { text-align: start; }\n  .pt-billhist-get { inline-size: 44px; }\n}'
      }
    ]
  };
});

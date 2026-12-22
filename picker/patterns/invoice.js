/*
 * Pattern «Invoice and receipt» (catalog plan, phase 3, batch 2, 2026-12-08): the paper a payment leaves behind, for
 * the customer to keep, share or hand to an accountant: a store's receipt, a SaaS charge's tax invoice, the details of
 * a wallet move. Three forms: a simple receipt, a simplified tax invoice with its QR mark, a transaction's details.
 * The store's confirmation takes its form from the identity's store pieces (extensions.site.commerce.invoice:
 * «simple» or «vat»), so the preview's store and the files agree. Each form is its markup (a tree that
 * js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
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
  function sar(n) {
    return both(n + ' ر.س', 'SAR ' + n);
  }
  // Label and value rows (a definition list): the meta of a receipt, the totals, the rows of a move.
  function rows(c, list) {
    return list.map(function (r) {
      return h('div' + (r[2] ? '.' + c + '-' + r[2] : ''), h('dt', r[0]), h('dd', r[1]));
    });
  }
  // The two keys under the paper: a primary one and a secondary one.
  function keys(c, a, b) {
    return h(
      'div.' + c + '-keys',
      h('button.' + c + '-go', { type: 'button' }, a),
      h('button.' + c + '-alt', { type: 'button' }, b)
    );
  }
  function keysCss(c) {
    return (
      '.' +
      c +
      '-keys { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n' +
      '.' +
      c +
      '-go, .' +
      c +
      '-alt { min-block-size: 48px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; }\n' +
      '.' +
      c +
      '-go { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
      '.' +
      c +
      '-alt { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n'
    );
  }
  // A totals block: label at the start, amount at the end, the last line bold under a line.
  function totalsCss(c) {
    return (
      '.' +
      c +
      '-sum { margin: 0; display: grid; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-sum div { display: flex; justify-content: space-between; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-sum dt { color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-sum dd { margin: 0; font-family: var(--font-numerals); text-align: end; }\n' +
      '.' +
      c +
      '-total { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-lg); font-weight: 700; }\n' +
      '.' +
      c +
      '-sum .' +
      c +
      '-total dt { color: inherit; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  var LINES = [
    [both('2 ×', '2 ×'), both('حبوب قهوة إثيوبية 250 غ', 'Ethiopian coffee beans 250 g'), sar('120.00')],
    [both('1 ×', '1 ×'), both('كوب سيراميك', 'Ceramic mug'), sar('45.00')],
    [both('1 ×', '1 ×'), both('ورق ترشيح V60', 'V60 filter papers'), sar('35.00')]
  ];
  var ITEMS = [
    [
      both('باقة الأعمال — ديسمبر 2026 (لكل مستخدم)', 'Business plan — December 2026 (per user)'),
      '5',
      '99.00',
      '74.25',
      '569.25'
    ],
    [both('مساحة إضافية 100 جيجابايت', 'Extra storage 100 GB'), '1', '50.00', '7.50', '57.50']
  ];
  var COLS = [
    both('الكمية', 'Qty'),
    both('سعر الوحدة', 'Unit price'),
    both('الضريبة 15%', 'VAT 15%'),
    both('الإجمالي شامل الضريبة', 'Total incl. VAT')
  ];

  return {
    id: 'invoice',
    forms: [
      {
        id: 'simple',
        name: both('إيصال بسيط', 'Simple receipt'),
        fit: both(
          'لمتجر يبيع للأفراد ويكفيه إيصال واضح',
          'For a shop selling to people, where a clear receipt is enough'
        ),
        layout: both(
          [
            'ورقة واحدة بلون السطح: في أعلاها في الوسط حرف المتجر في دائرة، ثم اسمه، ثم «إيصال الطلب» ورقمه وتاريخه، وتحتها خط متقطع.',
            'ثم البنود سطرًا لكل منها: الكمية «2 ×» في البداية، ثم الاسم، ثم المبلغ في النهاية بخط الأرقام.',
            'تحتها خط متقطع، ثم المجموع الفرعي، ثم ضريبة القيمة المضافة 15%، ثم الإجمالي بخط عريض أكبر تحت خط، ثم طريقة الدفع، ثم سطر شكر صغير في الوسط.',
            'تحت الورقة صف زرين: «تنزيل PDF» أساسي و«مشاركة» ثانوي، بعرضين متساويين.',
            'من 768px: الورقة في وسط الشاشة بعرض أقصاه 560px بظل خفيف كأنها ورقة، والزران تحتها بالعرض نفسه.'
          ],
          [
            "One sheet in the surface color: at its top, centered, the shop's initial in a circle, then its name, then «Order receipt» with its number and date, and a dashed line under them.",
            'Then the items, a line each: the quantity «2 ×» at the start, then the name, then the amount at the end in the numerals font.',
            'Under them a dashed line, then the subtotal, then VAT 15%, then the total, bold and larger under a line, then the payment method, then a small centered thank-you line.',
            'Under the sheet a row of two keys of equal width: a primary «Download PDF» and a secondary «Share».',
            'From 768px: the sheet in the middle of the screen, at most 560px wide with a soft shadow like paper, the two keys under it at the same width.'
          ]
        ),
        tree: h(
          'main.pt-receipt',
          h(
            'article.pt-receipt-paper',
            h(
              'header.pt-receipt-head',
              h('span.pt-receipt-mark', { 'aria-hidden': 'true' }, both('ن', 'N')),
              h('p.pt-receipt-shop', both('متجر النخلة للقهوة', 'Nakhla Coffee Store')),
              h('h1.pt-receipt-title', both('إيصال الطلب', 'Order receipt')),
              h(
                'dl.pt-receipt-meta',
                rows('pt-receipt', [
                  [both('رقم', 'No.'), '10482'],
                  [both('التاريخ', 'Date'), both('8 ديسمبر 2026، 4:20 م', '8 Dec 2026, 4:20 pm')]
                ])
              )
            ),
            h(
              'ul.pt-receipt-lines',
              { 'aria-label': both('البنود', 'Items') },
              LINES.map(function (l) {
                return h(
                  'li.pt-receipt-line',
                  h('span.pt-receipt-qty', l[0]),
                  h('span.pt-receipt-name', l[1]),
                  h('span.pt-receipt-amount', l[2])
                );
              })
            ),
            h(
              'dl.pt-receipt-sum',
              rows('pt-receipt', [
                [both('المجموع الفرعي', 'Subtotal'), sar('200.00')],
                [both('ضريبة القيمة المضافة 15%', 'VAT 15%'), sar('30.00')],
                [both('الإجمالي', 'Total'), sar('230.00'), 'total'],
                [both('طريقة الدفع', 'Paid with'), both('مدى •••• 4821', 'Mada •••• 4821'), 'paid']
              ])
            ),
            h('p.pt-receipt-thanks', both('شكرًا لتسوّقك معنا', 'Thank you for shopping with us'))
          ),
          keys('pt-receipt', both('تنزيل PDF', 'Download PDF'), both('مشاركة', 'Share'))
        ),
        css:
          '.pt-receipt' +
          BASE +
          '.pt-receipt-paper { display: grid; gap: var(--space-4); padding: var(--space-5) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-receipt-head { display: grid; justify-items: center; gap: var(--space-1); padding-block-end: var(--space-4); border-block-end: 1px dashed var(--color-control-border); text-align: center; }\n' +
          '.pt-receipt-mark { display: grid; place-items: center; inline-size: 48px; block-size: 48px; margin-block-end: var(--space-1); border-radius: var(--radius-full); background: var(--color-primary-100); color: var(--color-primary-800); font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-receipt-shop { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-receipt-title { margin: 0; font-size: var(--font-size-base); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-receipt-meta { margin: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-1) var(--space-4); font-size: var(--font-size-sm); }\n' +
          '.pt-receipt-meta div { display: flex; gap: var(--space-1); }\n' +
          '.pt-receipt-meta dt { color: var(--color-muted-text); }\n' +
          '.pt-receipt-meta dd { margin: 0; font-family: var(--font-numerals); }\n' +
          '.pt-receipt-lines { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-receipt-line { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: baseline; gap: var(--space-3); }\n' +
          '.pt-receipt-qty { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-receipt-name { overflow-wrap: anywhere; }\n' +
          '.pt-receipt-amount { font-family: var(--font-numerals); text-align: end; }\n' +
          totalsCss('pt-receipt') +
          '.pt-receipt-sum { padding-block-start: var(--space-4); border-block-start: 1px dashed var(--color-control-border); }\n' +
          '.pt-receipt-sum .pt-receipt-paid { padding-block-start: var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-receipt-thanks { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          keysCss('pt-receipt') +
          '@media (min-width: 768px) {\n  .pt-receipt { grid-template-columns: minmax(0, 560px); justify-content: center; padding: var(--space-8) var(--space-6); }\n  .pt-receipt-paper { padding: var(--space-6); box-shadow: var(--shadow-md); }\n}'
      },
      {
        id: 'vat',
        name: both('فاتورة ضريبية مبسطة', 'Simplified tax invoice'),
        fit: both('حين يلزم الفوترة الإلكترونية (فاتورة)', 'When e-invoicing (FATOORA) applies'),
        layout: both(
          [
            'ورقة بلون السطح: في أعلاها العنوان «فاتورة ضريبية مبسطة»، ثم اسم البائع وعنوانه، ثم رقمه الضريبي من 15 خانة بخط الأرقام.',
            'ثم مربع بخلفية خفيفة فيه رقم الفاتورة وتاريخ الإصدار ووقته، جنبًا إلى جنب.',
            'ثم جدول البنود (الوصف، الكمية، سعر الوحدة، الضريبة، الإجمالي شامل الضريبة)؛ على الجوال يصير كل بند كتلة: الوصف بخط عريض ثم سطر لكل قيمة وعنوانها في البداية، بلا تمرير جانبي.',
            'ثم كتلة المجاميع: الإجمالي غير شامل الضريبة، ضريبة القيمة المضافة 15%، ثم الإجمالي شامل الضريبة بخط عريض؛ ثم رمز QR مربع في الوسط، وتحت الورقة زرا «تنزيل PDF» و«طباعة».',
            'من 768px: الورقة في الوسط بعرض أقصاه 720px كصفحة A4، رأسها صف: بيانات البائع في البداية ورمز QR في النهاية؛ الجدول بأعمدته والأرقام محاذاة للنهاية، والمجاميع في النهاية بعرض نحو 320px.'
          ],
          [
            "A sheet in the surface color: at its top the title «Simplified tax invoice», then the seller's name and address, then its 15-digit VAT number in the numerals font.",
            'Then a lightly tinted box with the invoice number and the issue date and time, side by side.',
            'Then the items table (description, quantity, unit price, VAT, total incl. VAT); on a phone each item becomes a block: the description in bold, then a line per value with its label at the start, with no sideways scrolling.',
            'Then the totals: total excl. VAT, VAT 15%, then the total incl. VAT in bold; then a square QR mark centered, and under the sheet the «Download PDF» and «Print» keys.',
            "From 768px: the sheet centered, at most 720px wide like an A4 page, its head a row: the seller's details at the start and the QR mark at the end; the table in columns with the numbers aligned to the end, and the totals at the end about 320px wide."
          ]
        ),
        tree: h(
          'main.pt-vat',
          h(
            'article.pt-vat-sheet',
            h(
              'header.pt-vat-head',
              h('h1.pt-vat-title', both('فاتورة ضريبية مبسطة', 'Simplified tax invoice')),
              h('p.pt-vat-seller', both('شركة سحابة الأعمال للتقنية', 'Business Cloud Technology Co.')),
              h(
                'p.pt-vat-address',
                both('طريق الملك فهد، حي العليا، الرياض 12214', 'King Fahd Road, Al Olaya, Riyadh 12214')
              ),
              h('dl.pt-vat-id', rows('pt-vat', [[both('الرقم الضريبي', 'VAT number'), '310245678900003']]))
            ),
            h(
              'dl.pt-vat-meta',
              rows('pt-vat', [
                [both('رقم الفاتورة', 'Invoice no.'), 'INV-2026-00418'],
                [both('التاريخ والوقت', 'Date and time'), h('span', { dir: 'ltr' }, '2026-12-08 14:32')]
              ])
            ),
            h(
              'table.pt-vat-table',
              h('caption', both('البنود (المبالغ بالريال السعودي)', 'Items (amounts in SAR)')),
              h(
                'thead',
                h(
                  'tr',
                  h('th', { scope: 'col' }, both('الوصف', 'Description')),
                  COLS.map(function (c) {
                    return h('th', { scope: 'col' }, c);
                  })
                )
              ),
              h(
                'tbody',
                ITEMS.map(function (it) {
                  return h(
                    'tr',
                    h('th', { scope: 'row' }, it[0]),
                    COLS.map(function (c, i) {
                      return h('td', { 'data-label': c }, it[i + 1]);
                    })
                  );
                })
              )
            ),
            h(
              'dl.pt-vat-sum',
              rows('pt-vat', [
                [both('الإجمالي غير شامل الضريبة', 'Total excl. VAT'), sar('545.00')],
                [both('ضريبة القيمة المضافة 15%', 'VAT 15%'), sar('81.75')],
                [both('الإجمالي شامل الضريبة', 'Total incl. VAT'), sar('626.75'), 'total']
              ])
            ),
            h(
              'div.pt-vat-qr',
              { role: 'img', 'aria-label': both('رمز QR للتحقق من الفاتورة', 'QR mark to verify the invoice') },
              h('span.pt-vat-eye'),
              h('span.pt-vat-eye'),
              h('span.pt-vat-eye')
            )
          ),
          keys('pt-vat', both('تنزيل PDF', 'Download PDF'), both('طباعة', 'Print'))
        ),
        css:
          '.pt-vat' +
          BASE +
          '.pt-vat-sheet { display: grid; gap: var(--space-5); padding: var(--space-5) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-vat-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-vat-title { margin: 0 0 var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-vat-seller { margin: 0; font-weight: 700; }\n' +
          '.pt-vat-address { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-vat-id { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-vat-id div { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-vat-id dt { color: var(--color-muted-text); }\n' +
          '.pt-vat-id dd { margin: 0; font-family: var(--font-numerals); font-weight: 600; letter-spacing: 0.04em; }\n' +
          '.pt-vat-meta { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }\n' +
          '.pt-vat-meta dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-vat-meta dd { margin: 0; font-family: var(--font-numerals); font-weight: 600; overflow-wrap: anywhere; }\n' +
          '.pt-vat-table, .pt-vat-table caption, .pt-vat-table tbody { display: block; }\n' +
          '.pt-vat-table { inline-size: 100%; border-collapse: collapse; }\n' +
          '.pt-vat-table caption { margin-block-end: var(--space-2); text-align: start; font-weight: 700; }\n' +
          '.pt-vat-table thead { display: none; }\n' +
          '.pt-vat-table tbody tr { display: grid; gap: var(--space-1); padding-block: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-vat-table th[scope="row"] { display: block; margin-block-end: var(--space-1); text-align: start; font-weight: 700; overflow-wrap: anywhere; }\n' +
          '.pt-vat-table td { display: flex; justify-content: space-between; gap: var(--space-3); font-family: var(--font-numerals); font-size: var(--font-size-sm); }\n' +
          '.pt-vat-table td::before { content: attr(data-label); font-family: var(--font-body); color: var(--color-muted-text); }\n' +
          '.pt-vat-table td:last-child { font-weight: 700; font-size: var(--font-size-base); }\n' +
          totalsCss('pt-vat') +
          '.pt-vat-sum { padding-block-start: var(--space-3); border-block-start: 2px solid var(--color-on-surface); }\n' +
          '.pt-vat-qr { position: relative; justify-self: center; box-sizing: border-box; inline-size: 132px; aspect-ratio: 1; border: 8px solid var(--color-neutral-50); border-radius: var(--radius-sm); outline: 1px solid var(--color-border); background-color: var(--color-neutral-50); background-image: repeating-conic-gradient(var(--color-neutral-950) 0 25%, transparent 0 50%), repeating-conic-gradient(var(--color-neutral-950) 0 25%, transparent 0 50%); background-size: 12px 12px, 20px 20px; background-position: 0 0, 4px 8px; }\n' +
          '.pt-vat-eye { position: absolute; inset-block-start: 0; inset-inline-start: 0; box-sizing: border-box; inline-size: 34px; block-size: 34px; padding: 5px; border: 5px solid var(--color-neutral-950); background: linear-gradient(var(--color-neutral-950) 0 0) content-box, var(--color-neutral-50); box-shadow: 0 0 0 3px var(--color-neutral-50); }\n' +
          '.pt-vat-eye:nth-child(2) { inset-inline-start: auto; inset-inline-end: 0; }\n' +
          '.pt-vat-eye:nth-child(3) { inset-block-start: auto; inset-block-end: 0; }\n' +
          keysCss('pt-vat') +
          '@media (min-width: 768px) {\n' +
          '  .pt-vat { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-8) var(--space-6); }\n' +
          '  .pt-vat-sheet { grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--space-6); padding: var(--space-8); border-radius: var(--radius-md); box-shadow: var(--shadow-md); }\n' +
          '  .pt-vat-sheet > * { grid-column: 1 / -1; }\n' +
          '  .pt-vat-sheet > .pt-vat-head { grid-column: 1; grid-row: 1; }\n' +
          '  .pt-vat-sheet > .pt-vat-qr { grid-column: 2; grid-row: 1; align-self: start; }\n' +
          '  .pt-vat-table { display: table; }\n' +
          '  .pt-vat-table caption { display: table-caption; }\n' +
          '  .pt-vat-table thead { display: table-header-group; }\n' +
          '  .pt-vat-table tbody { display: table-row-group; }\n' +
          '  .pt-vat-table tbody tr { display: table-row; }\n' +
          '  .pt-vat-table th, .pt-vat-table td { display: table-cell; padding: var(--space-2) var(--space-3); border-block-end: 1px solid var(--color-border); vertical-align: top; }\n' +
          '  .pt-vat-table th:first-child { padding-inline-start: 0; }\n' +
          '  .pt-vat-table th:last-child, .pt-vat-table td:last-child { padding-inline-end: 0; }\n' +
          '  .pt-vat-table thead th { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); text-align: end; border-block-end-color: var(--color-control-border); }\n' +
          '  .pt-vat-table thead th:first-child { inline-size: 36%; text-align: start; }\n' +
          '  .pt-vat-table th[scope="row"] { display: table-cell; margin: 0; font-weight: 600; }\n' +
          '  .pt-vat-table td { text-align: end; font-size: var(--font-size-base); }\n' +
          '  .pt-vat-table td::before { content: none; }\n' +
          '  .pt-vat-sum { justify-self: end; inline-size: min(100%, 320px); }\n' +
          '  .pt-vat-keys { grid-template-columns: auto auto; justify-content: end; }\n' +
          '}'
      },
      {
        id: 'detail',
        name: both('تفاصيل العملية', 'Transaction details'),
        fit: both('لحركة في محفظة أو دفعة واحدة', 'For one wallet move or payment'),
        layout: both(
          [
            'بطاقة بلون السطح: في أعلاها في الوسط نوع العملية بخط صغير، ثم المبلغ كبيرًا جدًا بخط الأرقام بإشارته (− للخارج، + للداخل)، ثم شارة الحالة بكلمة ونقطة ملونة («مكتملة» بلون النجاح، «معلّقة» بلون التنبيه، «مستردة» بلون المعلومة).',
            'تحته صف الطرف الآخر بخلفية خفيفة: دائرة بأول حرف من اسمه في البداية، ثم اسمه وتحته سطر صغير (المكان أو نوع الدفع).',
            'ثم قائمة صفوف بخط فاصل بينها، العنوان في البداية والقيمة في النهاية: التاريخ والوقت، رقم المرجع وبجانبه زر «نسخ»، طريقة الدفع، الرسوم، الملاحظة.',
            'تحت البطاقة: زر ثانوي «مشاركة الإيصال» بعرض كامل، وتحته زر نصي «الإبلاغ عن مشكلة» بلون الخطر.',
            'من 768px: البطاقة والأزرار في عمود في وسط الشاشة بعرض أقصاه 520px.'
          ],
          [
            'A card in the surface color: at its top, centered, the kind of move in small type, then the amount very large in the numerals font with its sign (− out, + in), then a status badge with a word and a colored dot («Completed» in the success color, «Pending» in warning, «Refunded» in info).',
            "Below it the other party's row on a light tint: a circle with the first letter of their name at the start, then the name with a small line under it (the place or the way it was paid).",
            'Then a list of rows divided by lines, the label at the start and the value at the end: date and time, the reference number with a «Copy» key beside it, the payment method, the fee, the note.',
            'Under the card: a full-width secondary «Share receipt» key, and under it a text key «Report a problem» in the danger color.',
            'From 768px: the card and keys in a column in the middle of the screen at most 520px wide.'
          ]
        ),
        tree: h(
          'main.pt-txn',
          h(
            'article.pt-txn-card',
            h(
              'header.pt-txn-head',
              h('p.pt-txn-kind', both('دفع في متجر', 'In-store payment')),
              h('h1.pt-txn-amount', { dir: 'ltr' }, both('−248.50 ر.س', '−SAR 248.50')),
              h('p.pt-txn-status', h('span.pt-txn-dot', { 'aria-hidden': 'true' }), both('مكتملة', 'Completed'))
            ),
            h(
              'div.pt-txn-party',
              h('span.pt-txn-avatar', { 'aria-hidden': 'true' }, both('د', 'D')),
              h(
                'div',
                h('p.pt-txn-name', both('محمصة دانة', 'Dana Roastery')),
                h('p.pt-txn-place', both('حي الملقا، الرياض', 'Al Malqa, Riyadh'))
              )
            ),
            h(
              'dl.pt-txn-rows',
              h(
                'div',
                h('dt', both('التاريخ والوقت', 'Date and time')),
                h('dd', both('8 ديسمبر 2026، 9:41 ص', '8 Dec 2026, 9:41 am'))
              ),
              h(
                'div',
                h('dt', both('رقم المرجع', 'Reference')),
                h(
                  'dd.pt-txn-ref',
                  h('span', 'TXN-7F3K92QA1185'),
                  h(
                    'button.pt-txn-copy',
                    { type: 'button', 'aria-label': both('نسخ رقم المرجع', 'Copy the reference') },
                    both('نسخ', 'Copy')
                  )
                )
              ),
              h(
                'div',
                h('dt', both('طريقة الدفع', 'Method')),
                h('dd', both('Apple Pay — مدى •••• 4821', 'Apple Pay — Mada •••• 4821'))
              ),
              h('div', h('dt', both('الرسوم', 'Fee')), h('dd', sar('0.00'))),
              h(
                'div',
                h('dt', both('ملاحظة', 'Note')),
                h('dd', both('قهوة اجتماع الفريق', 'Coffee for the team meeting'))
              )
            )
          ),
          h(
            'div.pt-txn-keys',
            h('button.pt-txn-share', { type: 'button' }, both('مشاركة الإيصال', 'Share receipt')),
            h('button.pt-txn-report', { type: 'button' }, both('الإبلاغ عن مشكلة', 'Report a problem'))
          )
        ),
        css:
          '.pt-txn' +
          BASE +
          '.pt-txn-card { display: grid; gap: var(--space-5); padding: var(--space-6) var(--space-4) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-txn-head { display: grid; justify-items: center; gap: var(--space-2); text-align: center; }\n' +
          '.pt-txn-kind { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-txn-amount { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-3xl); font-weight: 700; line-height: 1.15; overflow-wrap: anywhere; }\n' +
          '.pt-txn-status { margin: 0; display: inline-flex; align-items: center; gap: var(--space-2); padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 14%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-txn-dot { inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-success); }\n' +
          '.pt-txn-party { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-background); }\n' +
          '.pt-txn-avatar { flex: none; display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: var(--radius-full); background: var(--color-primary-100); color: var(--color-primary-800); font-weight: 700; }\n' +
          '.pt-txn-name { margin: 0; font-weight: 700; }\n' +
          '.pt-txn-place { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-txn-rows { margin: 0; display: grid; }\n' +
          '.pt-txn-rows div { display: flex; justify-content: space-between; align-items: center; gap: var(--space-4); min-block-size: 48px; padding-block: var(--space-2); }\n' +
          '.pt-txn-rows div + div { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-txn-rows dt { flex: none; color: var(--color-muted-text); }\n' +
          '.pt-txn-rows dd { margin: 0; min-inline-size: 0; text-align: end; font-family: var(--font-numerals); overflow-wrap: anywhere; }\n' +
          '.pt-txn-ref { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-txn-copy { min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-txn-keys { display: grid; gap: var(--space-2); }\n' +
          '.pt-txn-share, .pt-txn-report { min-block-size: 48px; border-radius: var(--button-radius); font: inherit; font-weight: 700; }\n' +
          '.pt-txn-share { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-txn-report { border: 0; background: none; color: var(--color-danger); }\n' +
          '@media (min-width: 768px) {\n  .pt-txn { grid-template-columns: minmax(0, 520px); justify-content: center; padding: var(--space-8) var(--space-6); }\n  .pt-txn-card { padding: var(--space-8) var(--space-6) var(--space-5); box-shadow: var(--shadow-sm); }\n}'
      }
    ]
  };
});

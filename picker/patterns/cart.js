/*
 * Pattern «Cart» (catalog plan, phase 3, batch 2, 2026-12-08): where the customer looks over what they picked,
 * changes the quantities and goes on to pay: a store's cart, a marketplace's cart split by seller. Three forms: a side
 * drawer over the page, a cart page of its own, a cart split by seller. The store's and the marketplace's cart take
 * their form from the identity's store pieces (extensions.site.commerce.cart: «drawer» or «page»), so the preview's
 * store and the files agree.
 * Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the identity's variables
 * and its layout in words. Small screens first; the second layout starts at 768px.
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
  var ITEMS = [
    {
      name: both('قميص قطني بأكمام قصيرة', 'Short-sleeve cotton shirt'),
      opt: both('كحلي · مقاس M', 'Navy · size M'),
      price: '149',
      qty: '1'
    },
    {
      name: both('حذاء جري خفيف', 'Light running shoes'),
      opt: both('رمادي · مقاس 42', 'Grey · size 42'),
      price: '329',
      qty: '1'
    },
    {
      name: both('قارورة ماء حرارية', 'Insulated water bottle'),
      opt: both('أخضر · 750 مل', 'Green · 750 ml'),
      price: '178',
      qty: '2'
    }
  ];
  var CHECKOUT = both('إتمام الطلب', 'Checkout');
  var FREE = both('أضف 44 ر.س لتحصل على توصيل مجاني', 'Add SAR 44 more for free delivery');

  // A quantity stepper: one fewer, the count, one more; each key named for a screen reader.
  function qty(c, n) {
    return h(
      'div.' + c + '-qty',
      { role: 'group', 'aria-label': both('الكمية', 'Quantity') },
      h('button', { type: 'button', 'aria-label': both('أنقص واحدًا', 'One fewer') }, '−'),
      h('output', { 'aria-live': 'polite' }, n),
      h('button', { type: 'button', 'aria-label': both('زد واحدًا', 'One more') }, '+')
    );
  }
  // An item row: a small picture, then the name, the option, and a line with the price and the stepper. more: the
  // «Remove» and «Save for later» links of the larger forms; with them the price moves up beside the name and the links
  // sit beside the stepper.
  function item(c, it, level, more) {
    var info = more
      ? [
          h('div.' + c + '-top', h(level + '.' + c + '-name', it.name), h('p.' + c + '-price', sar(it.price))),
          h('p.' + c + '-opt', it.opt),
          h('div.' + c + '-line', qty(c, it.qty), more)
        ]
      : [
          h(level + '.' + c + '-name', it.name),
          h('p.' + c + '-opt', it.opt),
          h('div.' + c + '-line', h('p.' + c + '-price', sar(it.price)), qty(c, it.qty))
        ];
    return h(
      'li.' + c + '-item',
      h('div.' + c + '-pic', { role: 'img', 'aria-label': it.name }),
      h('div.' + c + '-info', info)
    );
  }
  function links(c, save) {
    return h(
      'div.' + c + '-links',
      h('button', { type: 'button' }, both('إزالة', 'Remove')),
      save ? h('button', { type: 'button' }, both('احفظه لاحقًا', 'Save for later')) : null
    );
  }
  function itemCss(c, pic) {
    var s = '.' + c;
    return (
      s +
      '-items { list-style: none; margin: 0; padding: 0; }\n' +
      s +
      '-item { display: grid; grid-template-columns: ' +
      pic +
      ' minmax(0, 1fr); gap: var(--space-3); padding-block: var(--space-3); }\n' +
      s +
      '-item + ' +
      s +
      '-item { border-block-start: 1px solid var(--color-border); }\n' +
      s +
      '-pic { aspect-ratio: 1; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); }\n' +
      s +
      '-item:nth-child(2) ' +
      s +
      '-pic { background: color-mix(in srgb, var(--color-secondary) 18%, var(--color-surface)); }\n' +
      s +
      '-item:nth-child(3) ' +
      s +
      '-pic { background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)); }\n' +
      s +
      '-info { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
      s +
      '-name { margin: 0; font-size: var(--font-size-base); font-weight: 600; }\n' +
      s +
      '-opt { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
      s +
      '-line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
      s +
      '-price { margin: 0; font-family: var(--font-numerals); font-weight: 700; }\n' +
      s +
      '-qty { display: inline-flex; align-items: center; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); }\n' +
      s +
      '-qty button { inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-size: var(--font-size-lg); }\n' +
      s +
      '-qty output { min-inline-size: 2ch; text-align: center; font-family: var(--font-numerals); font-weight: 700; }\n' +
      s +
      '-top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
      s +
      '-top ' +
      s +
      '-price { flex: none; }\n' +
      s +
      '-links { display: flex; flex-wrap: wrap; gap: var(--space-4); }\n' +
      s +
      '-links button { min-block-size: 44px; padding: 0; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n'
    );
  }
  // The free-delivery note: what is left, and a bar of how near the order is.
  function free(c, text, now, max) {
    return h(
      'div.' + c + '-free',
      h('p', text),
      h(
        'div.' + c + '-meter',
        {
          role: 'progressbar',
          'aria-label': both('الطريق إلى التوصيل المجاني', 'On the way to free delivery'),
          'aria-valuemin': '0',
          'aria-valuemax': max,
          'aria-valuenow': now
        },
        h('span')
      )
    );
  }
  function freeCss(c, pct) {
    var s = '.' + c;
    return (
      s +
      '-free { display: grid; gap: var(--space-2); font-size: var(--font-size-sm); }\n' +
      s +
      '-free p { margin: 0; }\n' +
      s +
      '-meter { block-size: 6px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 18%, transparent); overflow: hidden; }\n' +
      s +
      '-meter span { display: block; inline-size: ' +
      pct +
      '; block-size: 100%; border-radius: inherit; background: var(--color-primary); }\n'
    );
  }
  // The totals: rows of a name and an amount, the last one the total in bold under a line.
  function sum(c, rows, total) {
    return h(
      'dl.' + c + '-sum',
      rows.map(function (r) {
        return h('div', h('dt', r[0]), h('dd', r[1]));
      }),
      h('div.' + c + '-total', h('dt', total[0]), h('dd', total[1]))
    );
  }
  function sumCss(c) {
    var s = '.' + c;
    return (
      s +
      '-sum { margin: 0; display: grid; gap: var(--space-2); }\n' +
      s +
      '-sum div { display: flex; justify-content: space-between; gap: var(--space-3); }\n' +
      s +
      '-sum dt { color: var(--color-muted-text); }\n' +
      s +
      '-sum dd { margin: 0; font-family: var(--font-numerals); }\n' +
      s +
      '-total { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-weight: 700; font-size: var(--font-size-lg); }\n' +
      s +
      '-total dt { color: inherit; }\n'
    );
  }
  function keysCss(c) {
    var s = '.' + c;
    return (
      s +
      '-go { min-block-size: 48px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';
  var SUB = both('المجموع الفرعي', 'Subtotal');
  var VAT = both('شامل ضريبة القيمة المضافة 15%', 'Including 15% VAT');

  return {
    id: 'cart',
    forms: [
      {
        id: 'drawer',
        name: both('درج جانبي', 'Side drawer'),
        fit: both(
          'لمتجر يتسوّق فيه الزائر ولا يريد مغادرة الصفحة',
          'For a store where people keep shopping without leaving the page'
        ),
        layout: both(
          [
            'لا تفتح صفحة جديدة: الصفحة تبقى خلف ستار داكن شفاف، والدرج ثابت فوقها؛ على الجوال يصعد من أسفل الشاشة ويغطي حتى 92% منها بزوايا علوية مستديرة.',
            'أعلى الدرج: العنوان «سلتك» وعدد القطع، وزر إغلاق دائري في النهاية؛ تحته سطر «أضف 44 ر.س لتحصل على توصيل مجاني» وشريط تقدّم رفيع.',
            'ثم القطع صفوفًا تتمرر وحدها: صورة صغيرة مربعة في البداية، والاسم والخيار (اللون والمقاس)، ثم سطر فيه السعر في البداية وعدّاد الكمية (− 1 +) في النهاية.',
            'أسفل الدرج ثابت: المجموع الفرعي وسطر «الضريبة مشمولة، والتوصيل عند الدفع»، ثم الزر الأساسي «إتمام الطلب» بعرض الدرج، ثم رابط ثانوي «عرض السلة».',
            'من 768px: لوحة ملتصقة بطرف الشاشة في النهاية بعرض 400px وارتفاع الشاشة كله، زاويتاها في جهة البداية مستديرتان؛ Esc أو الستار يغلقها والتركيز يعود إلى زر السلة.'
          ],
          [
            'It does not open a new page: the page stays behind a see-through dark veil and the drawer is fixed over it; on a phone it rises from the bottom of the screen, covering up to 92% of it, with rounded top corners.',
            "At the drawer's top: the title «Your cart» with the item count, and a round close key at the end; under it the line «Add SAR 44 more for free delivery» and a thin progress bar.",
            'Then the items as rows that scroll on their own: a small square picture at the start, the name and the option (colour and size), then a line with the price at the start and the quantity stepper (− 1 +) at the end.',
            "Fixed at the drawer's foot: the subtotal and the line «VAT included; delivery at checkout», then the primary «Checkout» key across the drawer, then a secondary «View cart» link.",
            "From 768px: a panel against the screen's end edge, 400px wide and the full height of the screen, its two corners on the start side rounded; Esc or the veil closes it and the focus returns to the cart key."
          ]
        ),
        tree: h(
          'div.pt-drawer',
          h(
            'div.pt-drawer-page',
            { 'aria-hidden': 'true' },
            h('div.pt-drawer-bar', h('span.pt-drawer-logo'), h('span.pt-drawer-bag', '4')),
            h(
              'ul.pt-drawer-cards',
              [0, 1, 2, 3, 4, 5, 6, 7].map(function () {
                return h('li', h('span.pt-drawer-shot'), h('span.pt-drawer-bit'), h('span.pt-drawer-bit'));
              })
            )
          ),
          h('div.pt-drawer-veil'),
          h(
            'aside.pt-drawer-panel',
            { role: 'dialog', 'aria-modal': 'true', 'aria-label': both('سلتك', 'Your cart') },
            h(
              'header.pt-drawer-head',
              h('h2', both('سلتك ', 'Your cart '), h('span', both('(4 قطع)', '(4 items)'))),
              h('button.pt-drawer-close', { type: 'button', 'aria-label': both('إغلاق السلة', 'Close the cart') }, '×')
            ),
            free('pt-drawer', FREE, '656', '700'),
            h(
              'ul.pt-drawer-items',
              ITEMS.map(function (it) {
                return item('pt-drawer', it, 'h3');
              })
            ),
            h(
              'footer.pt-drawer-foot',
              h('p.pt-drawer-sub', h('span', SUB), h('strong', sar('656'))),
              h(
                'p.pt-drawer-note',
                both('الضريبة مشمولة، والتوصيل يُحسب عند الدفع', 'VAT included; delivery is worked out at checkout')
              ),
              h('button.pt-drawer-go', { type: 'button' }, CHECKOUT),
              h('a.pt-drawer-view', { href: '#' }, both('عرض السلة', 'View cart'))
            )
          )
        ),
        css:
          '.pt-drawer' +
          BASE +
          '.pt-drawer { position: relative; overflow: hidden; }\n' +
          '.pt-drawer-page { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          '.pt-drawer-bar { display: flex; align-items: center; justify-content: space-between; }\n' +
          '.pt-drawer-logo { inline-size: 96px; block-size: 20px; border-radius: var(--radius-sm); background: var(--color-border); }\n' +
          '.pt-drawer-bag { display: grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: var(--font-size-sm); }\n' +
          '.pt-drawer-cards { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4) var(--space-3); }\n' +
          '.pt-drawer-cards li { display: grid; gap: var(--space-2); }\n' +
          '.pt-drawer-cards li:nth-child(n + 5) { display: none; }\n' +
          '.pt-drawer-shot { aspect-ratio: 4 / 5; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); }\n' +
          '.pt-drawer-bit { block-size: 10px; border-radius: var(--radius-sm); background: var(--color-border); }\n' +
          '.pt-drawer-bit + .pt-drawer-bit { inline-size: 55%; }\n' +
          '.pt-drawer-veil { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 50%, transparent); }\n' +
          '.pt-drawer-panel { position: absolute; inset-inline: 0; inset-block-end: 0; max-block-size: 92%; display: grid; grid-template-rows: auto auto minmax(0, 1fr) auto; background: var(--color-surface); border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }\n' +
          '.pt-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-drawer-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-drawer-head h2 span { font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-drawer-close { flex: none; inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: inherit; font: inherit; font-size: var(--font-size-xl); line-height: 1; }\n' +
          '.pt-drawer-free { padding: var(--space-3) var(--space-4) var(--space-1); }\n' +
          freeCss('pt-drawer', '94%') +
          itemCss('pt-drawer', '64px') +
          '.pt-drawer-items { overflow-y: auto; padding-inline: var(--space-4); }\n' +
          '.pt-drawer-foot { display: grid; gap: var(--space-2); padding: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-drawer-sub { margin: 0; display: flex; justify-content: space-between; gap: var(--space-3); font-weight: 700; }\n' +
          '.pt-drawer-sub strong { font-family: var(--font-numerals); }\n' +
          '.pt-drawer-note { margin: 0 0 var(--space-1); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          keysCss('pt-drawer') +
          '.pt-drawer-view { display: grid; place-items: center; min-block-size: 44px; border: 1px solid var(--color-control-border); border-radius: var(--button-radius); color: inherit; font-weight: 600; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-drawer { block-size: 100vh; min-block-size: 0; }\n  .pt-drawer-page { padding: var(--space-6); gap: var(--space-6); }\n  .pt-drawer-cards { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-5); }\n  .pt-drawer-cards li:nth-child(n + 5) { display: grid; }\n  .pt-drawer-panel { inset-block: 0; inset-inline-start: auto; inline-size: min(400px, 100%); max-block-size: none; border-start-end-radius: 0; border-end-start-radius: var(--radius-lg); }\n  .pt-drawer-head { padding: var(--space-4) var(--space-5); }\n  .pt-drawer-free { padding-inline: var(--space-5); }\n  .pt-drawer-items { padding-inline: var(--space-5); }\n  .pt-drawer-foot { padding: var(--space-5); }\n}'
      },
      {
        id: 'page',
        name: both('صفحة السلة', 'Cart page'),
        fit: both('لطلبات فيها قطع كثيرة أو كود خصم', 'For orders with many items or a discount code'),
        layout: both(
          [
            'في الأعلى: العنوان «السلة» وعدد القطع بجانبه، ثم سطر التوصيل المجاني وشريط تقدّم رفيع.',
            'ثم القطع صفوفًا في بطاقة يفصل بينها خط: صورة مربعة في البداية، ثم الاسم وسعره في نهاية سطره، ثم الخيار، ثم سطر فيه عدّاد الكمية (− 1 +) في البداية ورابط «إزالة» في النهاية.',
            'تحتها بطاقة الملخص: حقل «كود الخصم» وزر «تطبيق» بجانبه، ثم المجموع الفرعي والتوصيل، ثم الإجمالي بخط عريض تحت خط فاصل مع سطر «شامل ضريبة القيمة المضافة 15%»، ثم طرق الدفع المقبولة نصًا (مدى، Apple Pay، فيزا).',
            'على الجوال: الزر الأساسي «إتمام الطلب» ثابت أسفل الشاشة ويحمل الإجمالي.',
            'من 768px: عمودان، القطع في الأول (أعرض) وبطاقة الملخص في الثاني تبقى ظاهرة عند التمرير والزر داخلها.'
          ],
          [
            'At the top: the title «Cart» with the item count beside it, then the free-delivery line and a thin progress bar.',
            'Then the items as rows in a card, split by a line: a square picture at the start, then the name with its price at the end of its line, then the option, then a line with the quantity stepper (− 1 +) at the start and a «Remove» link at the end.',
            'Below them the summary card: a «Discount code» field with an «Apply» key beside it, then the subtotal and delivery, then the total in bold under a dividing line with the words «Including 15% VAT», then the accepted ways to pay as text (mada, Apple Pay, Visa).',
            'On a phone: the primary «Checkout» key is fixed at the bottom of the screen and carries the total.',
            'From 768px: two columns, the items in the first (wider) and the summary card in the second, staying in view while scrolling, with the key inside it.'
          ]
        ),
        tree: h(
          'main.pt-cartpage',
          h('header.pt-cartpage-head', h('h1', both('السلة', 'Cart')), h('p', both('4 قطع', '4 items'))),
          h(
            'section.pt-cartpage-main',
            { 'aria-label': both('القطع', 'Items') },
            free('pt-cartpage', FREE, '656', '700'),
            h(
              'ul.pt-cartpage-items',
              ITEMS.map(function (it) {
                return item('pt-cartpage', it, 'h2', links('pt-cartpage', false));
              })
            )
          ),
          h(
            'aside.pt-cartpage-side',
            h('h2', both('ملخص الطلب', 'Order summary')),
            h(
              'div.pt-cartpage-code',
              h(
                'label',
                h('span', both('كود الخصم', 'Discount code')),
                h('input', { type: 'text', autocomplete: 'off', placeholder: both('مثل RAMADAN10', 'e.g. RAMADAN10') })
              ),
              h('button', { type: 'button' }, both('تطبيق', 'Apply'))
            ),
            sum(
              'pt-cartpage',
              [
                [SUB, sar('656')],
                [both('التوصيل', 'Delivery'), sar('25')]
              ],
              [both('الإجمالي', 'Total'), sar('681')]
            ),
            h('p.pt-cartpage-vat', VAT),
            h('button.pt-cartpage-go', { type: 'button' }, both('إتمام الطلب — 681 ر.س', 'Checkout — SAR 681')),
            h('p.pt-cartpage-ways', both('ادفع بأمان: مدى · Apple Pay · فيزا', 'Pay safely: mada · Apple Pay · Visa'))
          )
        ),
        css:
          '.pt-cartpage' +
          BASE +
          '.pt-cartpage { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          '.pt-cartpage-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); }\n' +
          '.pt-cartpage-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-cartpage-head p { margin: 0; font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-cartpage-main { display: grid; gap: var(--space-3); }\n' +
          freeCss('pt-cartpage', '94%') +
          '.pt-cartpage-free { padding: var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          itemCss('pt-cartpage', '80px') +
          '.pt-cartpage-items { padding-inline: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-cartpage-item { padding-block: var(--space-4); }\n' +
          '.pt-cartpage-side { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-cartpage-side h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-cartpage-code { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: var(--space-2); padding-block-end: var(--space-3); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-cartpage-code label { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cartpage-code input { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; font-weight: 400; }\n' +
          '.pt-cartpage-code button { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          sumCss('pt-cartpage') +
          '.pt-cartpage-vat, .pt-cartpage-ways { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cartpage-vat { margin-block-start: calc(-1 * var(--space-2)); text-align: end; }\n' +
          keysCss('pt-cartpage') +
          '.pt-cartpage-go { position: sticky; inset-block-end: var(--space-3); box-shadow: var(--shadow-md); }\n' +
          '.pt-cartpage-ways { text-align: center; }\n' +
          '@media (min-width: 768px) {\n  .pt-cartpage { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); align-items: start; gap: var(--space-5) var(--space-6); padding: var(--space-6); }\n  .pt-cartpage-head { grid-column: 1 / -1; }\n  .pt-cartpage-items { padding-inline: var(--space-5); }\n  .pt-cartpage-side { position: sticky; inset-block-start: var(--space-6); padding: var(--space-5); }\n  .pt-cartpage-go { position: static; box-shadow: none; }\n}'
      },
      {
        id: 'by-seller',
        name: both('مقسّمة بالبائع', 'Split by seller'),
        fit: both('لسوق فيه بائعون كثر يشحن كلٌّ منهم وحده', 'For a marketplace where each seller ships on their own'),
        layout: both(
          [
            'في الأعلى: العنوان «السلة» وسطر «4 قطع من بائعَين».',
            'ثم مجموعة لكل بائع في بطاقة: رأسها اسم البائع وشارة «موثّق» بالكلمة، وسطر موعد الوصول ورسوم توصيله، وسطر «أضف … من هذا البائع ليصير التوصيل مجانيًا» حين يكون للبائع حد.',
            'داخل كل مجموعة قطعها صفوفًا: صورة صغيرة، والاسم وسعره في نهاية سطره، والخيار، ثم سطر فيه عدّاد الكمية ورابطا «إزالة» و«احفظه لاحقًا»؛ وفي ذيلها مجموع ذلك البائع.',
            'بعد المجموعات ملخص واحد: القطع، وتوصيل كل بائع سطرًا، ثم الإجمالي شامل الضريبة، وسطر حماية المشتري، ثم زر أساسي واحد «إتمام الطلب» ثابت أسفل الشاشة على الجوال.',
            'من 768px: عمودان، المجموعات في الأول والملخص في بطاقة بالعمود الثاني تبقى ظاهرة عند التمرير والزر داخلها.'
          ],
          [
            'At the top: the title «Cart» and the line «4 items from 2 sellers».',
            "Then a group per seller in a card: its head is the seller's name and a «Verified» badge in words, a line with the arrival date and its delivery fee, and a line «Add … more from this seller for free delivery» when the seller has a threshold.",
            "Inside each group its items as rows: a small picture, the name with its price at the end of its line, the option, then a line with the quantity stepper and «Remove» and «Save for later» links; at the group's foot that seller's subtotal.",
            "After the groups one summary: the items, each seller's delivery on its own line, then the total with VAT, a buyer-protection line, then one primary «Checkout» key, fixed at the bottom of the screen on a phone.",
            'From 768px: two columns, the groups in the first and the summary in a card in the second that stays in view while scrolling, with the key inside it.'
          ]
        ),
        tree: h(
          'main.pt-seller',
          h(
            'header.pt-seller-head',
            h('h1', both('السلة', 'Cart')),
            h('p', both('4 قطع من بائعَين', '4 items from 2 sellers'))
          ),
          h(
            'div.pt-seller-groups',
            h(
              'section.pt-seller-group',
              h(
                'header.pt-seller-who',
                h('h2', both('دار العود', 'Dar Al Oud'), h('span.pt-seller-badge', both('موثّق', 'Verified'))),
                h('p', both('يصل الثلاثاء 15 ديسمبر · توصيل مجاني', 'Arrives Tue 15 Dec · Free delivery'))
              ),
              h(
                'ul.pt-seller-items',
                item(
                  'pt-seller',
                  {
                    name: both('دهن عود كمبودي', 'Cambodian oud oil'),
                    opt: both('12 مل', '12 ml'),
                    price: '450',
                    qty: '1'
                  },
                  'h3',
                  links('pt-seller', true)
                ),
                item(
                  'pt-seller',
                  {
                    name: both('مبخرة نحاسية صغيرة', 'Small brass incense burner'),
                    opt: both('ذهبي', 'Gold'),
                    price: '240',
                    qty: '2'
                  },
                  'h3',
                  links('pt-seller', true)
                )
              ),
              h(
                'p.pt-seller-subtotal',
                h('span', both('مجموع دار العود', 'Dar Al Oud subtotal')),
                h('strong', sar('690'))
              )
            ),
            h(
              'section.pt-seller-group',
              h(
                'header.pt-seller-who',
                h('h2', both('ركن التقنية', 'Tech Corner')),
                h('p', both('يصل خلال 3–5 أيام · التوصيل 19 ر.س', 'Arrives in 3–5 days · Delivery SAR 19'))
              ),
              free(
                'pt-seller',
                both(
                  'أضف 51 ر.س من هذا البائع ليصير التوصيل مجانيًا',
                  'Add SAR 51 more from this seller for free delivery'
                ),
                '249',
                '300'
              ),
              h(
                'ul.pt-seller-items',
                item(
                  'pt-seller',
                  {
                    name: both('سماعة أذن لاسلكية', 'Wireless earbuds'),
                    opt: both('أبيض', 'White'),
                    price: '249',
                    qty: '1'
                  },
                  'h3',
                  links('pt-seller', true)
                )
              ),
              h(
                'p.pt-seller-subtotal',
                h('span', both('مجموع ركن التقنية', 'Tech Corner subtotal')),
                h('strong', sar('268'))
              )
            )
          ),
          h(
            'aside.pt-seller-side',
            h('h2', both('ملخص الطلب', 'Order summary')),
            sum(
              'pt-seller',
              [
                [both('القطع (4)', 'Items (4)'), sar('939')],
                [both('توصيل دار العود', 'Dar Al Oud delivery'), both('مجاني', 'Free')],
                [both('توصيل ركن التقنية', 'Tech Corner delivery'), sar('19')]
              ],
              [both('الإجمالي', 'Total'), sar('958')]
            ),
            h('p.pt-seller-vat', VAT),
            h(
              'p.pt-seller-safe',
              both(
                'حماية المشتري: نردّ لك المبلغ كاملًا إن لم يصلك الطلب كما وُصف.',
                'Buyer protection: a full refund if the order does not arrive as described.'
              )
            ),
            h('button.pt-seller-go', { type: 'button' }, both('إتمام الطلب — 958 ر.س', 'Checkout — SAR 958'))
          )
        ),
        css:
          '.pt-seller' +
          BASE +
          '.pt-seller { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          '.pt-seller-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-seller-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-seller-head p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-seller-groups { display: grid; gap: var(--space-4); }\n' +
          '.pt-seller-group { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-seller-who { display: grid; gap: var(--space-1); padding-block-end: var(--space-3); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-seller-who h2 { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-seller-who p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-seller-badge { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-on-surface); font-family: var(--font-body); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-seller-badge::before { content: "✓ "; color: var(--color-success); }\n' +
          freeCss('pt-seller', '83%') +
          itemCss('pt-seller', '64px') +
          '.pt-seller-subtotal { margin: 0; display: flex; justify-content: space-between; gap: var(--space-3); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-seller-subtotal span { color: var(--color-muted-text); }\n' +
          '.pt-seller-subtotal strong { font-family: var(--font-numerals); }\n' +
          '.pt-seller-side { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-seller-side h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          sumCss('pt-seller') +
          '.pt-seller-vat { margin: calc(-1 * var(--space-2)) 0 0; text-align: end; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-seller-safe { margin: 0; padding: var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-success) 10%, transparent); font-size: var(--font-size-sm); }\n' +
          keysCss('pt-seller') +
          '.pt-seller-go { position: sticky; inset-block-end: var(--space-3); box-shadow: var(--shadow-md); }\n' +
          '@media (min-width: 768px) {\n  .pt-seller { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); align-items: start; gap: var(--space-5) var(--space-6); padding: var(--space-6); }\n  .pt-seller-head { grid-column: 1 / -1; }\n  .pt-seller-group { padding: var(--space-5); }\n  .pt-seller-side { position: sticky; inset-block-start: var(--space-6); padding: var(--space-5); }\n  .pt-seller-go { position: static; box-shadow: none; }\n}'
      }
    ]
  };
});

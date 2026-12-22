/*
 * Pattern «Checkout» (catalog plan, phase 3, batch 1, 2026-12-07): where the user says how they receive and how they
 * pay, then pays: a store's checkout, a delivery cart, a course's enrolment, a ticket, a fee, a donation. Three forms:
 * one page, steps, quick pay. The store's and the marketplace's checkout take their form from the identity's store
 * pieces (extensions.site.commerce.checkout: «one-page» or «steps»), so the preview's store and the files agree.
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
  var TITLE = both('إتمام الطلب', 'Checkout');
  var PAY = [
    both('بطاقة مدى', 'Mada card'),
    both('Apple Pay', 'Apple Pay'),
    both('الدفع عند الاستلام', 'Pay on delivery')
  ];
  function sum(c) {
    return h(
      'dl.' + c + '-sum',
      h('div', h('dt', both('المجموع الفرعي', 'Subtotal')), h('dd', both('90 ر.س', 'SAR 90'))),
      h('div', h('dt', both('التوصيل', 'Delivery')), h('dd', both('10 ر.س', 'SAR 10'))),
      h(
        'div.' + c + '-total',
        h('dt', both('الإجمالي شامل الضريبة', 'Total with VAT')),
        h('dd', both('100 ر.س', 'SAR 100'))
      )
    );
  }
  function sumCss(c) {
    return (
      '.' +
      c +
      '-sum { margin: 0; display: grid; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-sum div { display: flex; justify-content: space-between; }\n' +
      '.' +
      c +
      '-sum dt { color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-sum dd { margin: 0; font-family: var(--font-numerals); }\n' +
      '.' +
      c +
      '-total { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-weight: 700; }\n' +
      '.' +
      c +
      '-total dt { color: inherit; }\n'
    );
  }
  function pay(c) {
    return h(
      'fieldset.' + c + '-pay',
      h('legend', both('طريقة الدفع', 'Payment')),
      PAY.map(function (p, i) {
        return h(
          'label.' + c + '-method',
          h('input', i ? { type: 'radio', name: c + '-pay' } : { type: 'radio', name: c + '-pay', checked: '' }),
          h('span', p)
        );
      })
    );
  }
  function payCss(c) {
    return (
      '.' +
      c +
      '-pay { margin: 0; padding: 0; border: 0; display: grid; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-pay legend { padding: 0; margin-block-end: var(--space-2); font-weight: 700; }\n' +
      '.' +
      c +
      '-method { display: flex; align-items: center; gap: var(--space-3); min-block-size: 48px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }\n' +
      '.' +
      c +
      '-method input { accent-color: var(--color-primary); }\n'
    );
  }
  function field(c, label) {
    return h('label.' + c + '-field', h('span', label), h('input', { type: 'text' }));
  }
  function fieldCss(c) {
    return (
      '.' +
      c +
      '-field { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
      '.' +
      c +
      '-field input { min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 400; }\n'
    );
  }
  function primary(c) {
    return (
      '.' +
      c +
      '-go { min-block-size: 48px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  return {
    id: 'checkout',
    forms: [
      {
        id: 'one-page',
        name: both('صفحة واحدة', 'One page'),
        fit: both('لطلب قصير بلا مفاجآت', 'For a short order with no surprises'),
        layout: both(
          [
            'كل شيء في صفحة واحدة تُقرأ من الأعلى إلى الأسفل: بطاقة «التوصيل إلى» (العنوان ورابط «تغيير»)، ثم بطاقة الوقت، ثم طرق الدفع صفوفًا يُختار منها واحد، ثم الملخص.',
            'الملخص: المجموع الفرعي، التوصيل، ثم الإجمالي شامل الضريبة بخط عريض تحت خط فاصل.',
            'الزر الأساسي «تأكيد الطلب» ثابت أسفل الشاشة على الجوال ويحمل الإجمالي.',
            'من 768px: عمودان، البطاقات في الأول والملخص في بطاقة بالعمود الثاني تبقى ظاهرة عند التمرير والزر داخلها.'
          ],
          [
            'Everything on one page read top to bottom: a «Deliver to» card (the address and a «Change» link), then a time card, then the payment methods as rows to pick one, then the summary.',
            'The summary: subtotal, delivery, then the total with VAT in bold under a dividing line.',
            'The primary «Place order» key is fixed at the bottom of the screen on a phone and carries the total.',
            'From 768px: two columns, the cards in the first and the summary in a card in the second that stays in view while scrolling, with the key inside it.'
          ]
        ),
        tree: h(
          'main.pt-one',
          h('h1.pt-one-title', TITLE),
          h(
            'div.pt-one-main',
            h(
              'section.pt-one-card',
              h('h2', both('التوصيل إلى', 'Deliver to')),
              h('p', both('المنزل — حي النرجس، الرياض', 'Home — Al Narjis, Riyadh')),
              h('a', { href: '#' }, both('تغيير', 'Change'))
            ),
            h(
              'section.pt-one-card',
              h('h2', both('الوقت', 'Time')),
              h('p', both('في أقرب وقت (30–40 دقيقة)', 'As soon as possible (30–40 min)'))
            ),
            h('section.pt-one-card', pay('pt-one'))
          ),
          h(
            'aside.pt-one-side',
            h('h2', both('الملخص', 'Summary')),
            sum('pt-one'),
            h('button.pt-one-go', { type: 'button' }, both('تأكيد الطلب — 100 ر.س', 'Place order — SAR 100'))
          )
        ),
        css:
          '.pt-one' +
          BASE +
          '.pt-one-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-one-main { display: grid; gap: var(--space-3); }\n' +
          '.pt-one-card, .pt-one-side { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-one-card h2, .pt-one-side h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-one-card p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-one-card a { color: var(--color-accent-text); font-weight: 600; }\n' +
          payCss('pt-one') +
          sumCss('pt-one') +
          primary('pt-one') +
          '.pt-one-go { position: sticky; inset-block-end: var(--space-3); }\n' +
          '@media (min-width: 768px) {\n  .pt-one { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); padding: var(--space-6); gap: var(--space-5); }\n  .pt-one-title { grid-column: 1 / -1; }\n  .pt-one-side { position: sticky; inset-block-start: var(--space-6); align-self: start; }\n  .pt-one-go { position: static; }\n}'
      },
      {
        id: 'steps',
        name: both('خطوات', 'Steps'),
        fit: both('حين تكثر الحقول', 'When there are many fields'),
        layout: both(
          [
            'في الأعلى: العنوان، ثم شريط تقدّم بثلاث خطوات («العنوان»، «الدفع»، «المراجعة») والمكتملة منها بلون الأساسي، ونص «الخطوة 1 من 3».',
            'تحته حقول الخطوة الحالية وحدها، كل حقل بعنوانه فوقه؛ الحقلان القصيران (المدينة والرمز البريدي) جنبًا إلى جنب.',
            'أسفل الشاشة صف: زر «رجوع» ثانوي في البداية وزر «التالي» أساسي أعرض في النهاية؛ الخطوة الأخيرة زرها «ادفع 100 ر.س».',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 560px.'
          ],
          [
            'At the top: the title, then a three-step progress bar («Address», «Payment», «Review») with the done steps in the primary color, and the words «Step 1 of 3».',
            "Below it only the current step's fields, each with its label above it; two short fields (city and postcode) side by side.",
            "At the bottom a row: a secondary «Back» key at the start and a wider primary «Next» key at the end; the last step's key is «Pay SAR 100».",
            'From 768px: one centered column at most 560px wide.'
          ]
        ),
        tree: h(
          'main.pt-steps',
          h('h1.pt-steps-title', TITLE),
          h(
            'ol.pt-steps-bar',
            { 'aria-label': both('الخطوة 1 من 3', 'Step 1 of 3') },
            h('li.pt-steps-on', { 'aria-current': 'step' }, both('العنوان', 'Address')),
            h('li', both('الدفع', 'Payment')),
            h('li', both('المراجعة', 'Review'))
          ),
          h('p.pt-steps-of', both('الخطوة 1 من 3', 'Step 1 of 3')),
          h(
            'form.pt-steps-form',
            field('pt-steps', both('الاسم الكامل', 'Full name')),
            field('pt-steps', both('الشارع ورقم المبنى', 'Street and building')),
            h(
              'div.pt-steps-pair',
              field('pt-steps', both('المدينة', 'City')),
              field('pt-steps', both('الرمز البريدي', 'Postcode'))
            )
          ),
          h(
            'div.pt-steps-nav',
            h('button.pt-steps-back', { type: 'button' }, both('رجوع', 'Back')),
            h('button.pt-steps-go', { type: 'button' }, both('التالي', 'Next'))
          )
        ),
        css:
          '.pt-steps' +
          BASE +
          '.pt-steps-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-steps-bar { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-steps-bar li { padding-block-start: var(--space-2); border-block-start: 4px solid var(--color-border); }\n' +
          '.pt-steps-bar .pt-steps-on { border-block-start-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-steps-of { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-steps-form { display: grid; gap: var(--space-3); }\n' +
          '.pt-steps-pair { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }\n' +
          fieldCss('pt-steps') +
          primary('pt-steps') +
          '.pt-steps-nav { position: sticky; inset-block-end: 0; display: grid; grid-template-columns: 1fr 2fr; gap: var(--space-2); padding-block: var(--space-3); background: var(--color-background); }\n' +
          '.pt-steps-back { min-block-size: 48px; border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '@media (min-width: 768px) {\n  .pt-steps { grid-template-columns: minmax(0, 560px); justify-content: center; padding: var(--space-6); }\n}'
      },
      {
        id: 'express',
        name: both('دفع سريع', 'Quick pay'),
        fit: both('لمن يعود ويطلب كل مرة', 'For someone who comes back often'),
        layout: both(
          [
            'في الأعلى ملخص الطلب: العناصر سطرًا لكل منها، ثم الإجمالي شامل الضريبة.',
            'ثم المحفوظ صفوفًا: العنوان المحفوظ والبطاقة المحفوظة، في كل صف رابط «تغيير» في النهاية؛ لا حقول تُكتب.',
            'أسفلها زر محفظة كبير داكن بعرض الشاشة («ادفع بالمحفظة»)، ثم فاصل «أو»، ثم الزر الأساسي «ادفع بالبطاقة المحفوظة».',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 480px.'
          ],
          [
            'At the top the order summary: a line per item, then the total with VAT.',
            'Then what is saved, as rows: the saved address and the saved card, each row with a «Change» link at the end; no fields to type.',
            'Below them a big dark wallet key across the screen («Pay with the wallet»), then an «or» divider, then the primary «Pay with the saved card» key.',
            'From 768px: one centered column at most 480px wide.'
          ]
        ),
        tree: h(
          'main.pt-quick',
          h('h1.pt-quick-title', TITLE),
          h('section.pt-quick-card', sum('pt-quick')),
          h(
            'ul.pt-quick-saved',
            h(
              'li',
              h('span', both('المنزل — حي النرجس', 'Home — Al Narjis')),
              h('a', { href: '#' }, both('تغيير', 'Change'))
            ),
            h('li', h('span', both('مدى •••• 4821', 'Mada •••• 4821')), h('a', { href: '#' }, both('تغيير', 'Change')))
          ),
          h('button.pt-quick-wallet', { type: 'button' }, both('ادفع بالمحفظة', 'Pay with the wallet')),
          h('p.pt-quick-or', both('أو', 'or')),
          h('button.pt-quick-go', { type: 'button' }, both('ادفع بالبطاقة المحفوظة', 'Pay with the saved card'))
        ),
        css:
          '.pt-quick' +
          BASE +
          '.pt-quick-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-quick-card { padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          sumCss('pt-quick') +
          '.pt-quick-saved { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-quick-saved li { display: flex; justify-content: space-between; align-items: center; min-block-size: 52px; padding-inline: var(--space-4); }\n' +
          '.pt-quick-saved li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-quick-saved a { color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-quick-wallet { min-block-size: 52px; border: 0; border-radius: var(--button-radius); background: var(--color-neutral-950); color: var(--color-neutral-50); font: inherit; font-weight: 700; }\n' +
          '.pt-quick-or { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          primary('pt-quick') +
          '@media (min-width: 768px) {\n  .pt-quick { grid-template-columns: minmax(0, 480px); justify-content: center; padding: var(--space-6); }\n}'
      }
    ]
  };
});

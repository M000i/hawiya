/*
 * Pattern «Order confirmation» (catalog plan, phase 3, batch 2, 2026-12-08): the screen after paying, which reassures
 * the user it went through and gives what they need next: an appointment confirmed, a booked trip and its ticket, an
 * event's tickets, a donation's thanks. Three forms: a thank-you with a summary, a pass (a ticket with an entry code),
 * what happens next as a timeline.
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
  var REF = 'HW-20481';
  var WHERE = both('المنزل — حي النرجس، الرياض', 'Home — Al Narjis, Riyadh');
  var DONE = both('تم بنجاح', 'Done');

  // A success mark: a circle in the success colour with a check drawn in CSS (written left to right in both languages,
  // a check is not mirrored).
  function mark(c) {
    return h('div.' + c + '-mark', { role: 'img', 'aria-label': DONE });
  }
  function markCss(c, size, line) {
    var s = '.' + c;
    return (
      s +
      '-mark { direction: ltr; flex: none; display: grid; place-items: center; inline-size: ' +
      size +
      '; block-size: ' +
      size +
      '; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 14%, transparent); border: ' +
      line +
      ' solid var(--color-success); box-sizing: border-box; }\n' +
      s +
      '-mark::after { content: ""; inline-size: 28%; block-size: 52%; margin-block-end: 10%; border: solid var(--color-success); border-width: 0 ' +
      line +
      ' ' +
      line +
      ' 0; transform: rotate(45deg); }\n'
    );
  }
  // The rows of a summary: a name and its value.
  function rows(c, list) {
    return h(
      'dl.' + c + '-rows',
      list.map(function (r) {
        return h('div', h('dt', r[0]), h('dd', r[1]));
      })
    );
  }
  function keysCss(c) {
    var s = '.' + c;
    return (
      s +
      '-go, ' +
      s +
      '-alt { display: grid; place-items: center; min-block-size: 48px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; text-decoration: none; }\n' +
      s +
      '-go { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
      s +
      '-alt { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  return {
    id: 'confirmation',
    forms: [
      {
        id: 'thanks',
        name: both('شكر وملخص', 'Thanks and summary'),
        fit: both('لطلب أو حجز أو تبرع يكفيه ملخص واضح', 'For an order, booking or gift a clear summary covers'),
        layout: both(
          [
            'كل شيء في الوسط: علامة نجاح كبيرة (دائرة بلون النجاح وداخلها علامة صح مرسومة)، ثم العنوان «شكرًا لك، تم تأكيد طلبك»، ثم سطر يقول أين أُرسلت التفاصيل.',
            'ثم رقم الطلب بخط الأرقام في إطار متقطع وبجانبه زر «نسخ».',
            'ثم بطاقة ملخص قصيرة صفوفًا: ماذا (الطلب)، متى، أين، طريقة الدفع، ثم الإجمالي شامل الضريبة بخط عريض تحت خط فاصل.',
            'في الأسفل زران فوق بعضهما على الجوال: الأساسي «تتبّع الطلب» ثم الثانوي «العودة إلى الرئيسية».',
            'من 768px: عمود واحد في وسط الشاشة بعرض أقصاه 560px، والزران جنبًا إلى جنب.'
          ],
          [
            'Everything centred: a big success mark (a circle in the success colour with a drawn check inside), then the heading «Thank you, your order is confirmed», then a line saying where the details went.',
            'Then the order number in the numerals font inside a dashed frame, with a «Copy» key beside it.',
            'Then a short summary card in rows: what (the order), when, where, the payment, then the total with VAT in bold under a dividing line.',
            'At the bottom two keys stacked on a phone: the primary «Track the order», then the secondary «Back to home».',
            'From 768px: one column in the middle of the screen at most 560px wide, the two keys side by side.'
          ]
        ),
        tree: h(
          'main.pt-thanks',
          h(
            'header.pt-thanks-head',
            mark('pt-thanks'),
            h('h1', both('شكرًا لك، تم تأكيد طلبك', 'Thank you, your order is confirmed')),
            h(
              'p',
              both(
                'أرسلنا التفاصيل إلى بريدك، ورسالة نصية إلى جوالك.',
                'We sent the details to your email and a text to your phone.'
              )
            )
          ),
          h(
            'div.pt-thanks-ref',
            h('p', h('span', both('رقم الطلب', 'Order number')), h('strong', REF)),
            h(
              'button',
              { type: 'button', 'aria-label': both('نسخ رقم الطلب', 'Copy the order number') },
              both('نسخ', 'Copy')
            )
          ),
          h(
            'section.pt-thanks-card',
            { 'aria-label': both('ملخص الطلب', 'Order summary') },
            rows('pt-thanks', [
              [both('الطلب', 'Order'), both('4 قطع من متجر الأناقة', '4 items from Elegance Store')],
              [both('الوصول', 'Arrives'), both('الثلاثاء 15 ديسمبر، 4–8 م', 'Tue 15 Dec, 4–8 pm')],
              [both('التوصيل إلى', 'Deliver to'), WHERE],
              [both('الدفع', 'Payment'), both('مدى •••• 4821', 'mada •••• 4821')]
            ]),
            h(
              'p.pt-thanks-total',
              h('span', both('الإجمالي شامل الضريبة', 'Total with VAT')),
              h('strong', both('681 ر.س', 'SAR 681'))
            )
          ),
          h(
            'div.pt-thanks-keys',
            h('a.pt-thanks-go', { href: '#' }, both('تتبّع الطلب', 'Track the order')),
            h('a.pt-thanks-alt', { href: '#' }, both('العودة إلى الرئيسية', 'Back to home'))
          )
        ),
        css:
          '.pt-thanks' +
          BASE +
          '.pt-thanks { padding-block-start: var(--space-7); }\n' +
          '.pt-thanks-head { display: grid; justify-items: center; gap: var(--space-2); text-align: center; }\n' +
          markCss('pt-thanks', '88px', '4px') +
          '.pt-thanks-mark { margin-block-end: var(--space-2); }\n' +
          '.pt-thanks-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-thanks-head p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-thanks-ref { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-4) var(--space-2); border: 2px dashed var(--color-border); border-radius: var(--radius-md); }\n' +
          '.pt-thanks-ref p { margin: 0; display: grid; }\n' +
          '.pt-thanks-ref span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-thanks-ref strong { font-family: var(--font-numerals); font-size: var(--font-size-xl); letter-spacing: 0.02em; }\n' +
          '.pt-thanks-ref button { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '.pt-thanks-card { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-thanks-rows { margin: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-thanks-rows div { display: grid; grid-template-columns: minmax(0, 7.5em) minmax(0, 1fr); gap: var(--space-3); }\n' +
          '.pt-thanks-rows dt { color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '.pt-thanks-rows dd { margin: 0; font-weight: 600; }\n' +
          '.pt-thanks-total { margin: 0; display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-weight: 700; }\n' +
          '.pt-thanks-total strong { font-family: var(--font-numerals); font-size: var(--font-size-xl); }\n' +
          '.pt-thanks-keys { display: grid; gap: var(--space-2); }\n' +
          keysCss('pt-thanks') +
          '@media (min-width: 768px) {\n  .pt-thanks { grid-template-columns: minmax(0, 560px); justify-content: center; gap: var(--space-5); padding: var(--space-8) var(--space-6); }\n  .pt-thanks-card { padding: var(--space-5); }\n  .pt-thanks-keys { grid-template-columns: 1fr 1fr; }\n}'
      },
      {
        id: 'pass',
        name: both('بطاقة دخول', 'Pass'),
        fit: both(
          'لتذكرة أو بطاقة صعود أو موعد يُبرز عند الوصول',
          'For a ticket, boarding pass or appointment shown on arrival'
        ),
        layout: both(
          [
            'في الأعلى سطر نجاح قصير بعلامة صح: «تم الحجز! أرسلنا التذكرة إلى بريدك».',
            'ثم البطاقة: شريط علوي بلون الأساسي فيه نوع التذكرة والعنوان، ثم التفاصيل في شبكة من عمودين (التاريخ، الوقت، المكان، البوابة، المقعد، حامل التذكرة) كل قيمة بعنوانها الصغير فوقها.',
            'ثم خط قطع متقطع بنصفي دائرة على طرفيه، ثم الجزء السفلي: رمز دخول QR مربع في الوسط وتحته رقم التذكرة بخط الأرقام وسطر «التذكرة 1 من 2».',
            'تحت البطاقة زران: «أضف إلى المحفظة» داكن بعرض الشاشة، ثم «مشاركة» ثانوي، ثم رابط «الفاتورة الضريبية».',
            'من 768px: البطاقة أفقية بعرض أقصاه 760px في الوسط: الشريط في أعلاها كلها، التفاصيل في البداية، والرمز في كعب في النهاية يفصله خط قطع عمودي؛ والزران جنبًا إلى جنب تحتها.'
          ],
          [
            'At the top a short success line with a check: «You are booked! We sent the ticket to your email».',
            'Then the pass: a top band in the primary colour with the kind of ticket and the title, then the details in a two-column grid (date, time, place, gate, seat, holder), each value with its small label above it.',
            'Then a dashed tear line with a half circle at each end, then the lower part: a square QR entry code in the middle, with the ticket number in the numerals font under it and the line «Ticket 1 of 2».',
            'Under the pass two keys: a dark «Add to wallet» across the screen, then a secondary «Share», then a «Tax invoice» link.',
            'From 768px: the pass lies sideways, at most 760px wide and centred: the band across its whole top, the details at the start, and the code in a stub at the end behind an upright tear line; the two keys side by side under it.'
          ]
        ),
        tree: h(
          'main.pt-pass',
          h(
            'p.pt-pass-ok',
            h('span.pt-pass-tick', { 'aria-hidden': 'true' }),
            both('تم الحجز! أرسلنا التذكرة إلى بريدك.', 'You are booked! We sent the ticket to your email.')
          ),
          h(
            'article.pt-pass-card',
            { 'aria-label': both('تذكرة دخول', 'Entry ticket') },
            h(
              'header.pt-pass-band',
              h('p', both('تذكرة دخول · فئة ذهبية', 'Entry ticket · Gold tier')),
              h('h1', both('أمسية العود الشرقي', 'An Evening of Oud'))
            ),
            h(
              'dl.pt-pass-info',
              h('div', h('dt', both('التاريخ', 'Date')), h('dd', both('الخميس 17 ديسمبر', 'Thu 17 Dec'))),
              h('div', h('dt', both('الوقت', 'Time')), h('dd', both('8:00 م', '8:00 pm'))),
              h(
                'div.pt-pass-wide',
                h('dt', both('المكان', 'Place')),
                h('dd', both('مسرح حي جاكس، الدرعية', 'JAX District theatre, Diriyah'))
              ),
              h('div', h('dt', both('البوابة', 'Gate')), h('dd', 'B')),
              h('div', h('dt', both('المقعد', 'Seat')), h('dd', 'C-14')),
              h(
                'div.pt-pass-wide',
                h('dt', both('حامل التذكرة', 'Holder')),
                h('dd', both('سارة العتيبي', 'Sara Alotaibi'))
              )
            ),
            h('div.pt-pass-tear', { 'aria-hidden': 'true' }),
            h(
              'div.pt-pass-stub',
              h(
                'div.pt-pass-qr',
                { role: 'img', 'aria-label': both('رمز الدخول QR', 'QR entry code') },
                h('span.pt-pass-eye'),
                h('span.pt-pass-eye'),
                h('span.pt-pass-eye')
              ),
              h('p.pt-pass-no', 'TK-4821-07'),
              h('p.pt-pass-count', both('التذكرة 1 من 2', 'Ticket 1 of 2'))
            )
          ),
          h(
            'div.pt-pass-keys',
            h('button.pt-pass-wallet', { type: 'button' }, both('أضف إلى المحفظة', 'Add to wallet')),
            h('button.pt-pass-share', { type: 'button' }, both('مشاركة', 'Share'))
          ),
          h('a.pt-pass-invoice', { href: '#' }, both('الفاتورة الضريبية المبسّطة', 'Simplified tax invoice'))
        ),
        css:
          '.pt-pass' +
          BASE +
          '.pt-pass-ok { margin: 0; display: flex; align-items: center; gap: var(--space-2); font-weight: 600; }\n' +
          '.pt-pass-tick { direction: ltr; flex: none; display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: var(--radius-full); background: var(--color-success); }\n' +
          '.pt-pass-tick::after { content: ""; inline-size: 6px; block-size: 12px; margin-block-end: 3px; border: solid var(--color-surface); border-width: 0 2px 2px 0; transform: rotate(45deg); }\n' +
          '.pt-pass-card { display: grid; grid-template-areas: "band" "info" "tear" "stub"; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }\n' +
          '.pt-pass-band { grid-area: band; display: grid; gap: var(--space-1); padding: var(--space-4); border-start-start-radius: calc(var(--radius-lg) - 1px); border-start-end-radius: calc(var(--radius-lg) - 1px); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-pass-band p { margin: 0; font-size: var(--font-size-sm); opacity: 0.85; }\n' +
          '.pt-pass-band h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-pass-info { grid-area: info; margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-4); padding: var(--space-4); }\n' +
          '.pt-pass-info div { display: grid; gap: var(--space-1); }\n' +
          '.pt-pass-info .pt-pass-wide { grid-column: 1 / -1; }\n' +
          '.pt-pass-info dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pass-info dd { margin: 0; font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-pass-tear { grid-area: tear; position: relative; block-size: 24px; }\n' +
          '.pt-pass-tear::before { content: ""; position: absolute; inset-inline: var(--space-4); inset-block-start: 50%; border-block-start: 2px dashed var(--color-border); }\n' +
          '.pt-pass-tear::after { content: ""; position: absolute; inset-inline: -13px; inset-block: 0; background: radial-gradient(circle at 12px 50%, var(--color-background) 11px, transparent 12px), radial-gradient(circle at calc(100% - 12px) 50%, var(--color-background) 11px, transparent 12px); }\n' +
          '.pt-pass-stub { grid-area: stub; display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-4) var(--space-5); }\n' +
          '.pt-pass-qr { position: relative; inline-size: 168px; aspect-ratio: 1; box-sizing: border-box; border: 10px solid var(--color-neutral-50); border-radius: var(--radius-sm); background: repeating-linear-gradient(90deg, transparent 0 29px, var(--color-neutral-50) 29px 37px), repeating-linear-gradient(0deg, transparent 0 41px, var(--color-neutral-50) 41px 47px), repeating-conic-gradient(var(--color-neutral-950) 0 25%, var(--color-neutral-50) 0 50%) 0 0 / 14px 14px; box-shadow: 0 0 0 1px var(--color-border); }\n' +
          '.pt-pass-eye { position: absolute; inline-size: 40px; block-size: 40px; box-sizing: border-box; border: 6px solid var(--color-neutral-950); background: var(--color-neutral-950); box-shadow: inset 0 0 0 5px var(--color-neutral-50), 0 0 0 4px var(--color-neutral-50); }\n' +
          '.pt-pass-eye:nth-child(1) { inset-block-start: 0; inset-inline-start: 0; }\n' +
          '.pt-pass-eye:nth-child(2) { inset-block-start: 0; inset-inline-end: 0; }\n' +
          '.pt-pass-eye:nth-child(3) { inset-block-end: 0; inset-inline-start: 0; }\n' +
          '.pt-pass-no { margin: 0; font-family: var(--font-numerals); font-weight: 700; letter-spacing: 0.08em; }\n' +
          '.pt-pass-count { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pass-keys { display: grid; gap: var(--space-2); }\n' +
          '.pt-pass-wallet, .pt-pass-share { min-block-size: 48px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; }\n' +
          '.pt-pass-wallet { border: 0; background: var(--color-neutral-950); color: var(--color-neutral-50); }\n' +
          '.pt-pass-share { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-pass-invoice { justify-self: center; display: grid; place-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-pass { grid-template-columns: minmax(0, 760px); justify-content: center; gap: var(--space-5); padding: var(--space-8) var(--space-6); }\n  .pt-pass-card { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "band band" "info stub"; }\n  .pt-pass-band { padding: var(--space-4) var(--space-6); }\n  .pt-pass-info { grid-template-columns: repeat(3, minmax(0, 1fr)); align-content: center; gap: var(--space-4) var(--space-5); padding: var(--space-6); }\n  .pt-pass-tear { display: none; }\n  .pt-pass-stub { align-content: center; padding: var(--space-5) var(--space-6); border-inline-start: 2px dashed var(--color-border); }\n  .pt-pass-keys { grid-template-columns: 1fr 1fr; }\n}'
      },
      {
        id: 'next',
        name: both('ماذا بعد', 'What happens next'),
        fit: both('حين يمرّ الطلب بمراحل يترقّبها المستخدم', 'When the order goes through steps the user waits on'),
        layout: both(
          [
            'في الأعلى صف نجاح قصير: علامة صح صغيرة في دائرة بلون النجاح في البداية، وبجانبها العنوان «تم استلام طلبك» وتحته رقم الطلب بخط الأرقام.',
            'ثم «ماذا يحدث الآن؟» وتحته خط زمني عمودي من أربع خطوات يصلها خط: «استلمنا طلبك» (تمت، بعلامة صح وكلمة «تم»)، «يُجهَّز طلبك» (الحالية، دائرة بلون الأساسي وكلمة «الآن»)، «في الطريق إليك»، «تم التسليم»؛ لكل خطوة سطر يشرحها ووقتها.',
            'ثم بطاقة ملخص الطلب (الطلب، التوصيل إلى، الدفع، الإجمالي)، ثم صف المساعدة: زر «تواصل معنا» ورابط «تعديل الطلب أو إلغاؤه» وسطر يقول حتى متى يُلغى.',
            'من 768px: عمودان، الخط الزمني وصف المساعدة في الأول، وبطاقة الملخص في الثاني تبقى ظاهرة عند التمرير.'
          ],
          [
            'At the top a short success row: a small check in a circle in the success colour at the start, beside it the heading «We have your order» and under it the order number in the numerals font.',
            'Then «What happens next?» and under it an upright timeline of four steps joined by a line: «Order received» (done, with a check and the word «Done»), «Being prepared» (current, a circle in the primary colour and the word «Now»), «On its way», «Delivered»; each step with a line that explains it and its time.',
            'Then the order summary card (the order, deliver to, payment, total), then the help row: a «Contact us» key, a «Change or cancel the order» link, and a line saying until when it can be cancelled.',
            'From 768px: two columns, the timeline and the help row in the first, the summary card in the second, staying in view while scrolling.'
          ]
        ),
        tree: h(
          'main.pt-next',
          h(
            'header.pt-next-head',
            mark('pt-next'),
            h(
              'div',
              h('h1', both('تم استلام طلبك', 'We have your order')),
              h('p', both('رقم الطلب ', 'Order number '), h('strong', REF))
            )
          ),
          h(
            'section.pt-next-flow',
            h('h2', both('ماذا يحدث الآن؟', 'What happens next?')),
            h(
              'ol.pt-next-steps',
              h(
                'li.pt-next-done',
                h('h3', both('استلمنا طلبك', 'Order received'), h('span.pt-next-tag', both('تم', 'Done'))),
                h('p', both('اليوم 4:12 م · دفعت بمدى', 'Today 4:12 pm · Paid with mada'))
              ),
              h(
                'li.pt-next-now',
                { 'aria-current': 'step' },
                h('h3', both('يُجهَّز طلبك', 'Being prepared'), h('span.pt-next-tag', both('الآن', 'Now'))),
                h('p', both('نرسل لك رسالة حين يخرج للتوصيل.', 'We will text you when it leaves for delivery.'))
              ),
              h(
                'li',
                h('h3', both('في الطريق إليك', 'On its way')),
                h('p', both('متوقع الثلاثاء 15 ديسمبر، 4–8 م', 'Expected Tue 15 Dec, 4–8 pm'))
              ),
              h(
                'li',
                h('h3', both('تم التسليم', 'Delivered')),
                h('p', both('أكّد الاستلام وقيّم تجربتك.', 'Confirm you got it and rate the order.'))
              )
            )
          ),
          h(
            'aside.pt-next-card',
            h('h2', both('ملخص الطلب', 'Order summary')),
            rows('pt-next', [
              [both('الطلب', 'Order'), both('4 قطع', '4 items')],
              [both('التوصيل إلى', 'Deliver to'), WHERE],
              [both('الدفع', 'Payment'), both('مدى •••• 4821', 'mada •••• 4821')],
              [both('الإجمالي', 'Total'), both('681 ر.س شامل الضريبة', 'SAR 681 with VAT')]
            ])
          ),
          h(
            'section.pt-next-help',
            h('h2', both('تحتاج مساعدة؟', 'Need help?')),
            h(
              'div.pt-next-links',
              h('a.pt-next-alt', { href: '#' }, both('تواصل معنا', 'Contact us')),
              h('a.pt-next-change', { href: '#' }, both('تعديل الطلب أو إلغاؤه', 'Change or cancel the order'))
            ),
            h('p', both('يمكنك الإلغاء حتى يخرج الطلب للتوصيل.', 'You can cancel until the order leaves for delivery.'))
          )
        ),
        css:
          '.pt-next' +
          BASE +
          '.pt-next-head { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-success) 10%, var(--color-surface)); }\n' +
          markCss('pt-next', '48px', '3px') +
          '.pt-next-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-next-head p { margin: 0; color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '.pt-next-head strong { font-family: var(--font-numerals); color: var(--color-on-surface); }\n' +
          '.pt-next-flow, .pt-next-card, .pt-next-help { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-next h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-next-steps { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-next-steps li { position: relative; display: grid; gap: var(--space-1); padding-inline-start: calc(28px + var(--space-3)); padding-block-end: var(--space-4); }\n' +
          '.pt-next-steps li:last-child { padding-block-end: 0; }\n' +
          '.pt-next-steps li::before { content: ""; position: absolute; inset-inline-start: 0; inset-block-start: 0; box-sizing: border-box; inline-size: 28px; block-size: 28px; border-radius: var(--radius-full); border: 2px solid var(--color-control-border); background: var(--color-surface); z-index: 1; }\n' +
          '.pt-next-steps li::after { content: ""; position: absolute; inset-inline-start: 13px; inset-block: 28px 0; border-inline-start: 2px solid var(--color-border); }\n' +
          '.pt-next-steps li:last-child::after { display: none; }\n' +
          '.pt-next-steps .pt-next-done::before { content: "✓"; display: grid; place-items: center; border-color: var(--color-success); background: var(--color-success); color: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; line-height: 1; }\n' +
          '.pt-next-steps .pt-next-done::after { border-inline-start-color: var(--color-success); }\n' +
          '.pt-next-steps .pt-next-now::before { border: 7px solid var(--color-primary); background: var(--color-surface); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 20%, transparent); }\n' +
          '.pt-next-steps h3 { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--font-size-base); min-block-size: 28px; }\n' +
          '.pt-next-steps li:not(.pt-next-done):not(.pt-next-now) h3 { color: var(--color-muted-text); font-weight: 600; }\n' +
          '.pt-next-steps p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-next-tag { padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-next-done .pt-next-tag { background: color-mix(in srgb, var(--color-success) 14%, transparent); }\n' +
          '.pt-next-now .pt-next-tag { background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-next-rows { margin: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-next-rows div { display: grid; gap: var(--space-1); }\n' +
          '.pt-next-rows div + div { padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-next-rows dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-next-rows dd { margin: 0; font-weight: 600; }\n' +
          '.pt-next-rows div:last-child dd { font-family: var(--font-numerals); font-weight: 700; font-size: var(--font-size-lg); }\n' +
          '.pt-next-links { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); }\n' +
          '.pt-next-alt { display: grid; place-items: center; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); color: inherit; font-weight: 600; text-decoration: none; }\n' +
          '.pt-next-change { display: grid; place-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-next-help p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-next { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); align-items: start; gap: var(--space-5); padding: var(--space-6); }\n  .pt-next-head { grid-column: 1 / -1; }\n  .pt-next-flow { padding: var(--space-5); }\n  .pt-next-card { grid-column: 2; grid-row: 2 / span 2; position: sticky; inset-block-start: var(--space-6); padding: var(--space-5); }\n  .pt-next-help { grid-column: 1; }\n}'
      }
    ]
  };
});

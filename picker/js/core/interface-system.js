/* Screen map, states and acceptance criteria shared by the live example and the handoff. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Hawiya.interfaceSystem = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var copy = {
    ar: {
      title: 'حفظ عنوان الشحن',
      summary: 'ينتقل المتسوّق من السلة إلى عنوان الشحن، ويحفظه قبل تأكيد الطلب.',
      labels: { screens: 'خريطة الشاشات', states: 'حالات الشاشة', acceptance: 'معايير القبول' },
      screens: [
        ['cart', 'السلة', 'يفتح المتسوّق عنوان الشحن من السلة.'],
        ['shipping', 'عنوان الشحن', 'يعدّل المتسوّق المدينة والشارع ورقم المبنى في حقلين مطلوبين.'],
        ['review', 'مراجعة الطلب', 'تعرض المراجعة آخر عنوان حُفظ بنجاح. إذا ما حُفظ عنوان، اطلب من المتسوّق إكماله.']
      ],
      states: [
        ['ready', 'جاهز للتعديل', 'يعرض الحقلان القيم المتاحة ويقبلان التعديل.'],
        ['invalid', 'حقول ناقصة', 'أظهر خطأ عند كل حقل ناقص وانقل التركيز إلى أول حقل ناقص.'],
        ['saving', 'جارٍ الحفظ', 'أعلن أن الحفظ جارٍ وامنع إرسال الطلب نفسه مرة ثانية أثناء الانتظار.'],
        ['offline', 'الاتصال منقطع', 'أبقِ المدخلات في الحقلين واعرض إعادة المحاولة. يظل آخر عنوان حُفظ كما هو.']
      ],
      after: {
        'shipping-review': 'أعلن نجاح الحفظ واعرض العنوان المحفوظ في مراجعة الطلب.',
        'shipping-stay': 'أعلن نجاح الحفظ وأبقِ المتسوّق في شاشة عنوان الشحن مع القيم المحفوظة.'
      },
      saved: 'تم الحفظ',
      afterAcceptance: {
        'shipping-review': 'احفظ عنوانًا صالحًا وأنت متصل. تظهر مراجعة الطلب ومعها العنوان المحفوظ.',
        'shipping-stay': 'احفظ عنوانًا صالحًا وأنت متصل. تبقى شاشة عنوان الشحن مفتوحة وتظهر رسالة النجاح.'
      },
      acceptance: [
        'من السلة، افتح عنوان الشحن. أفرغ المدينة واضغط حفظ. يظهر خطأ عند المدينة وينتقل التركيز إليها.',
        'أدخل عنوانًا صالحًا واضغط حفظ مرتين بسرعة. تُرسل محاولة حفظ واحدة ويظهر أن الحفظ جارٍ.',
        'جرّب الحفظ مع انقطاع الاتصال. يبقى النص الذي أدخلته. أعد الاتصال واضغط إعادة المحاولة بالقيم نفسها.'
      ]
    },
    en: {
      title: 'Save a shipping address',
      summary: 'The shopper goes from the cart to the shipping address and saves it before confirming the order.',
      labels: { screens: 'Screen map', states: 'Screen states', acceptance: 'Acceptance criteria' },
      screens: [
        ['cart', 'Cart', 'The shopper opens the shipping address screen from the cart.'],
        [
          'shipping',
          'Shipping address',
          'The shopper edits the city and the street and building number in two required fields.'
        ],
        [
          'review',
          'Order review',
          'Show the most recently saved address. If none has been saved, ask the shopper to complete it.'
        ]
      ],
      states: [
        ['ready', 'Ready to edit', 'Show the available values in both fields and allow the shopper to edit them.'],
        ['invalid', 'Missing fields', 'Show an error at each missing field and focus the first missing field.'],
        [
          'saving',
          'Saving',
          'Announce that the address is saving and prevent a duplicate submission while it is pending.'
        ],
        ['offline', 'Offline', 'Keep both field values and offer a retry. Keep the most recently saved address intact.']
      ],
      after: {
        'shipping-review': 'Announce the successful save and show the saved address in order review.',
        'shipping-stay': 'Announce the successful save and stay on the shipping address screen with the saved values.'
      },
      saved: 'Saved',
      afterAcceptance: {
        'shipping-review': 'Save a valid address while online. Order review opens and displays the saved address.',
        'shipping-stay':
          'Save a valid address while online. The shipping address screen stays open and shows a success message.'
      },
      acceptance: [
        'From the cart, open the shipping address screen. Clear the city and save. The city field shows an error and receives focus.',
        'Enter a valid address and press Save twice quickly. Only one save is submitted and the saving status is visible.',
        'Try saving while offline. Both entered values are retained. Reconnect and retry with the same values.'
      ]
    }
  };

  function entry(item) {
    return { id: item[0], name: item[1], rule: item[2] };
  }

  function contract(choice, lang) {
    if (choice !== 'shipping-review' && choice !== 'shipping-stay') return null;
    var words = lang === 'ar' ? copy.ar : copy.en;
    var success = words.after[choice];
    return {
      title: words.title,
      summary: words.summary,
      labels: words.labels,
      screens: words.screens.map(entry),
      states: words.states.map(entry).concat([entry(['saved', words.saved, success])]),
      acceptance: words.acceptance.concat([words.afterAcceptance[choice]])
    };
  }

  return { contract: contract };
});

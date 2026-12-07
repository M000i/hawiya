/*
 * Order delivery (catalog plan, phase 2, 2026-12-07): a phone app that brings food and groceries from restaurants and
 * shops to the customer's door. Its users, screens, features, data, navigation and ready texts; js/core/blueprints.js
 * holds its name and project types and loads this file when it is chosen. The screens it previews are drawn by the
 * «delivery» example (an iPhone app), the «operations» dashboard and the phone account screens.
 * Browser: registers on window.Hawiya.blueprints; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/blueprints.js'));
  else root.Hawiya.blueprints.register(factory(root.Hawiya.blueprints));
})(typeof self !== 'undefined' ? self : this, function (bp) {
  'use strict';

  var both = bp.both;
  var screen = bp.screen;
  var ACCOUNT = bp.parts.ACCOUNT;

  return {
    id: 'delivery',
    summary: both(
      'تطبيق جوال يطلب منه العميل الأكل والبقالة من المطاعم والمتاجر القريبة، ويتتبّع المندوب حتى الباب، ويدير فريق العمليات الطلبات من لوحة خاصة.',
      'A phone app where the customer orders food and groceries from nearby restaurants and shops and follows the courier to the door; the operations team runs the orders from a dashboard of its own.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both('يتصفّح المطاعم ويملأ السلة دون حساب.', 'Browses restaurants and fills the cart without an account.')
      ],
      [
        'customer',
        both('عميل', 'Customer'),
        both(
          'يطلب ويدفع ويتتبّع طلبه ويقيّمه، ويحفظ عناوينه.',
          'Orders, pays, tracks and rates, and keeps their addresses.'
        )
      ],
      [
        'courier',
        both('مندوب', 'Courier'),
        both(
          'يستلم الطلب من المطعم ويوصله؛ تطبيقه منفصل، ويظهر هنا باسمه ومركبته وموقعه.',
          'Picks the order up and delivers it; the courier’s app is separate, and here they show by name, vehicle and position.'
        )
      ],
      [
        'partner',
        both('مطعم أو متجر', 'Restaurant or shop'),
        both(
          'يقبل الطلبات ويجهّزها، ويحدّث قائمته وما نفد منها.',
          'Accepts and prepares orders, and keeps its menu and sold-out items up to date.'
        )
      ],
      [
        'operator',
        both('فريق العمليات', 'Operations team'),
        both(
          'يراقب الطلبات والتأخير، ويدير المطاعم والمناديب ورموز الخصم من لوحة خاصة.',
          'Watches orders and delays, and runs restaurants, couriers and promo codes from a dashboard of its own.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'delivery',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'يختار منها العميل مطعمًا أو متجرًا يوصل إلى عنوانه، بأقل نقرات.',
          'Where the customer picks a restaurant or shop that delivers to their address, in the fewest taps.'
        ),
        sections: both(
          [
            'عنوان التوصيل في الأعلى، يفتح العناوين المحفوظة',
            'حقل البحث',
            'شرائح الأصناف تمرّ أفقيًا وتصفّي القائمة',
            'العروض تتقلّب وحدها، مع نقاط وسحب',
            'آخر طلب مع «أعد الطلب»',
            'صفّا «قريب منك» و«الأسرع توصيلًا»',
            'كل المطاعم: التقييم، مدة التوصيل، رسومه، الحد الأدنى، مع ترتيب وقلب للمفضلة',
            'شريط السلة العائم وشريط الطلب الجاري فوق شريط التبويبات'
          ],
          [
            'The delivery address at the top; it opens the saved addresses',
            'The search field',
            'Category tiles that scroll sideways and filter the list',
            'Offers that turn by themselves, with dots and a swipe',
            'The last order with «Reorder»',
            '«Near you» and «Fastest» rows',
            'Every restaurant: rating, delivery time, delivery fee, minimum order, with a sort and a favourite heart',
            'The floating cart bar and the live order bar above the tab bar'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، والعنوان ظاهر من أول لحظة.'],
            ['خارج التغطية', 'رسالة «لا نوصل إلى هذا العنوان بعد» مع «غيّر العنوان».'],
            ['مغلق', 'المطعم المغلق باهت في آخر القائمة مع موعد فتحه.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the address shows from the first moment.'],
            ['Out of area', 'A «We do not deliver here yet» message with «Change address».'],
            ['Closed', 'A closed restaurant is faded at the end of the list, with its opening time.']
          ]
        ),
        acceptance: both(
          [
            'تغيير العنوان يحدّث المطاعم ومدد التوصيل ورسومه فورًا.',
            'من الرئيسية يصل العميل إلى قائمة مطعم بنقرة، وإلى طلبه الجاري بنقرة.'
          ],
          [
            'Changing the address updates the restaurants, delivery times and fees at once.',
            'From home the customer reaches a restaurant’s menu in one tap, and the live order in one tap.'
          ]
        )
      }),
      screen('search', {
        preview: 'delivery',
        name: both('البحث', 'Search'),
        purpose: both(
          'يجد العميل مطعمًا أو طبقًا باسمه أثناء الكتابة.',
          'The customer finds a restaurant or a dish by its name while typing.'
        ),
        sections: both(
          [
            'حقل البحث مع زر المسح',
            'النتائج أثناء الكتابة: المطاعم ثم الأطباق',
            'الطبق يفتح خياراته فوق قائمة مطعمه',
            'آخر ما بُحث عنه قبل الكتابة'
          ],
          [
            'The search field with a clear key',
            'Results while typing: restaurants, then dishes',
            'A dish opens its options over its restaurant’s menu',
            'Recent searches before typing'
          ]
        ),
        states: both(
          [['لا نتائج', 'رسالة «لا نتائج لـ…» تقترح اسمًا آخر.']],
          [['No results', 'A «No results for…» message that suggests another name.']]
        ),
        acceptance: both(
          [
            'البحث لا يفرّق بين الهمزات (أ، إ، ا) ولا بين التاء المربوطة والهاء.',
            'زر المسح أو Esc يفرغ الحقل ويعيد الرئيسية كما كانت.'
          ],
          [
            'Search ignores the hamza forms (أ، إ، ا) and taa marbuta versus haa.',
            'The clear key or Esc empties the field and brings home back as it was.'
          ]
        )
      }),
      screen('restaurant', {
        required: true,
        preview: 'delivery',
        name: both('المطعم وقائمته', 'Restaurant and menu'),
        purpose: both(
          'يعرض قائمة المطعم بأقسامها ويجعل إضافة طبق سريعة.',
          'Shows the restaurant’s menu by section and makes adding a dish quick.'
        ),
        sections: both(
          [
            'الغلاف والاسم ونوع الأكل و«مفتوح الآن»',
            'الحقائق: التقييم، مدة التوصيل، رسومه، الحد الأدنى',
            'صف أقسام القائمة ثابت في الأعلى، ينتقل إلى القسم ويتبع القراءة',
            'الأطباق: الاسم، الوصف، السعر، الصورة، وزر «+»',
            'عدد ما في السلة من كل طبق',
            'شريط السلة العائم'
          ],
          [
            'Cover, name, kind of food and «Open now»',
            'Facts: rating, delivery time, delivery fee, minimum order',
            'A sticky row of the menu’s sections that jumps to each and follows the reading',
            'Dishes: name, description, price, picture and a «+» key',
            'How many of each dish are in the cart',
            'The floating cart bar'
          ]
        ),
        states: both(
          [
            ['تحميل القائمة', 'هياكل الأطباق في أول فتح، والغلاف والاسم ظاهران.'],
            ['نفد الطبق', 'الطبق باهت بكلمة «نفد» ولا يُضاف.'],
            ['مغلق', 'القائمة تُتصفّح، والإضافة معطّلة مع موعد الفتح.']
          ],
          [
            ['Menu loading', 'Dish skeletons on the first open; the cover and name already show.'],
            ['Dish sold out', 'The dish is faded with «Sold out» and cannot be added.'],
            ['Closed', 'The menu can be browsed; adding is off, with the opening time.']
          ]
        ),
        acceptance: both(
          [
            'نقر قسم في الصف ينقل إلى أول أطباقه، والتمرير يحدّث القسم المظلّل.',
            'طبق من مطعم آخر يسأل قبل أن يفرغ السلة، ولا يفرغها دون موافقة.'
          ],
          [
            'Tapping a section moves to its first dish, and scrolling updates the highlighted section.',
            'A dish from another restaurant asks before emptying the cart, and never empties it without a yes.'
          ]
        )
      }),
      screen('dish', {
        required: true,
        preview: 'delivery',
        name: both('خيارات الطبق', 'Dish options'),
        purpose: both(
          'يختار العميل الحجم والإضافات والكمية ويرى السعر قبل الإضافة.',
          'The customer picks the size, extras and quantity and sees the price before adding.'
        ),
        sections: both(
          [
            'ورقة ترتفع من الأسفل بمقبض، فيها صورة الطبق ووصفه',
            'الحجم: اختيار واحد مطلوب',
            'الإضافات: اختيارات متعددة بسعر كل منها',
            'الكمية بزرّي + و−',
            'ملاحظة للمطعم',
            '«أضف إلى السلة» بالمجموع الحي'
          ],
          [
            'A sheet that rises with a grabber, with the dish’s picture and description',
            'Size: one choice, required',
            'Extras: several choices, each with its price',
            'Quantity with + and − keys',
            'A note for the restaurant',
            '«Add to cart» showing the live total'
          ]
        ),
        states: both(
          [
            ['خيار مطلوب', 'إن لم يُختر الحجم يذكّر الزر به وينقل التركيز إليه.'],
            ['أضيف', 'تُغلق الورقة، ويتحدّث شريط السلة، وتظهر رسالة قصيرة.']
          ],
          [
            ['Required choice', 'With no size chosen, the key points to the size and moves the focus there.'],
            ['Added', 'The sheet closes, the cart bar updates and a short message shows.']
          ]
        ),
        acceptance: both(
          [
            'المجموع على الزر = (السعر + الحجم + الإضافات) × الكمية، ويتحدّث مع كل اختيار.',
            'الطبق نفسه بالخيارات نفسها يزيد الكمية في السلة بدل سطر جديد.'
          ],
          [
            'The total on the key = (price + size + extras) × quantity, updated with every choice.',
            'The same dish with the same choices adds to its quantity in the cart instead of a new line.'
          ]
        )
      }),
      screen('cart', {
        required: true,
        preview: 'delivery',
        name: both('السلة وإتمام الطلب', 'Cart and checkout'),
        purpose: both(
          'يراجع العميل طلبه ويختار العنوان والدفع ويرسله بنقرة.',
          'The customer reviews the order, picks the address and payment, and sends it with one tap.'
        ),
        sections: both(
          [
            'الأطباق: الخيارات والملاحظة والكمية والسعر',
            'التوصيل إلى: العنوان المختار والوقت المتوقع',
            'رمز الخصم',
            'إكرامية المندوب: لا شيء، 5، 10، 15 ريالًا',
            'طريقة الدفع في ورقة: مدى أو بطاقة، Apple Pay أو STC Pay، رصيد التطبيق، الدفع عند الاستلام',
            'الملخص: المجموع، رسوم التوصيل، رسوم الخدمة، الخصم، الإكرامية، الإجمالي، والضريبة 15% مشمولة',
            '«أرسل الطلب»'
          ],
          [
            'The dishes: choices, note, quantity and price',
            'Deliver to: the chosen address and the expected time',
            'The promo code',
            'The courier’s tip: none, 5, 10, 15 SAR',
            'The payment method in a sheet: mada or a card, Apple Pay or STC Pay, app credit, pay on delivery',
            'Summary: subtotal, delivery fee, service fee, discount, tip, total, with the 15% VAT included',
            '«Place order»'
          ]
        ),
        states: both(
          [
            ['فارغة', 'رسالة الفراغ مع «تصفّح المطاعم».'],
            ['أقل من الحد الأدنى', 'سطر «أضف … للوصول إلى الحد الأدنى» والزر معطّل.'],
            ['جارٍ الإرسال', 'الزر مشغول، ولا يُرسل الطلب مرتين.']
          ],
          [
            ['Empty', 'The empty message with «Browse restaurants».'],
            ['Below the minimum', 'An «Add … more to reach the minimum» line, and the key is off.'],
            ['Sending', 'The key is busy, and the order is never sent twice.']
          ]
        ),
        acceptance: both(
          [
            'تغيير الكمية أو الإكرامية أو الرمز يحدّث الإجمالي والضريبة فورًا.',
            'الضغط مرتين على «أرسل الطلب» يرسل طلبًا واحدًا.'
          ],
          [
            'Changing a quantity, the tip or the code updates the total and the VAT at once.',
            'Pressing «Place order» twice sends one order.'
          ]
        )
      }),
      screen('tracking', {
        required: true,
        preview: 'delivery',
        name: both('تتبّع الطلب', 'Order tracking'),
        purpose: both(
          'يعرف العميل أين طلبه ومتى يصل دون أن يتصل بأحد.',
          'The customer knows where the order is and when it arrives without calling anyone.'
        ),
        sections: both(
          [
            'الخريطة: المطعم، المندوب على الطريق، باب العميل',
            'الدقائق الباقية تعدّ تنازليًا',
            'المراحل: استُلم، يُحضَّر، في الطريق، وصل',
            'المندوب: الاسم والمركبة، اتصال برقم مخفي، ومحادثة',
            'تفاصيل الطلب وطريقة الدفع والفاتورة',
            'التقييم بعد الوصول'
          ],
          [
            'The map: the restaurant, the courier on the route, the customer’s door',
            'The minutes left, counting down',
            'Steps: received, being prepared, on the way, delivered',
            'The courier: name and vehicle, a call through a hidden number, and a chat',
            'Order details, the payment method and the invoice',
            'The rating after delivery'
          ]
        ),
        states: both(
          [
            ['بانتظار المطعم', 'لا مندوب على الخريطة بعد، والنص يقول إن المطعم يراجع الطلب.'],
            ['تأخّر', 'إن تجاوز الوقت المتوقع: سطر اعتذار بالوقت الجديد وزر الدعم.'],
            ['انقطع الاتصال', 'آخر موقع معروف باهت مع «يتحدّث حين يعود الاتصال».']
          ],
          [
            [
              'Waiting for the restaurant',
              'No courier on the map yet; the text says the restaurant is checking the order.'
            ],
            ['Late', 'Past the expected time: an apology line with the new time and a support key.'],
            ['Offline', 'The last known position, faded, with «Updates when you are back online».']
          ]
        ),
        acceptance: both(
          [
            'كل تغيير في المرحلة يظهر هنا وفي إشعار، والمرحلة مكتوبة بنص لا بلون وحده.',
            'رقم العميل لا يظهر للمندوب، ولا رقم المندوب للعميل.'
          ],
          [
            'Every step change shows here and in a notification, each step in words, never color alone.',
            'The customer’s number is never shown to the courier, nor the courier’s to the customer.'
          ]
        )
      }),
      screen('orders', {
        preview: 'delivery',
        name: both('طلباتي', 'My orders'),
        purpose: both(
          'يجد العميل طلبه الجاري وطلباته السابقة ويعيد أحدها بنقرة.',
          'The customer finds the live order and past orders, and repeats one with one tap.'
        ),
        sections: both(
          [
            'الطلب الجاري أعلى القائمة مع «تتبّع الطلب»',
            'الطلبات السابقة: المطعم، اليوم، الأطباق، المبلغ، الحالة',
            '«أعد الطلب» و«قيّم» على كل طلب، وبالسحب أيضًا',
            'الفاتورة الضريبية المبسطة برمز QR لكل طلب',
            'السحب للأسفل للتحديث'
          ],
          [
            'The live order at the top with «Track the order»',
            'Past orders: restaurant, day, dishes, amount, status',
            '«Reorder» and «Rate» on each order, and by a swipe too',
            'The simplified tax invoice with a QR code for each order',
            'Pull down to refresh'
          ]
        ),
        states: both(
          [
            ['لا طلبات', 'رسالة الفراغ مع «اطلب الآن».'],
            ['طبق لم يعد متوفرًا', 'إعادة الطلب تضيف المتوفر وتقول ما نقص.']
          ],
          [
            ['No orders', 'The empty message with «Order now».'],
            ['A dish is gone', 'Reorder adds what is available and says what is missing.']
          ]
        ),
        acceptance: both(
          [
            '«أعد الطلب» يضع الأطباق بخياراتها في السلة ويفتحها، مع «تراجع».',
            'الفاتورة تذكر الرقم الضريبي للمطعم وضريبة 15% ورمز QR.'
          ],
          [
            '«Reorder» puts the dishes with their choices in the cart and opens it, with «Undo».',
            'The invoice names the restaurant’s VAT number, the 15% VAT and a QR code.'
          ]
        )
      }),
      screen('rating', {
        preview: 'delivery',
        name: both('تقييم الطلب', 'Rate the order'),
        purpose: both(
          'يقول العميل رأيه في الأكل والتوصيل بأقل جهد.',
          'The customer says what they thought of the food and the delivery, with the least effort.'
        ),
        sections: both(
          [
            'ورقة تظهر بعد الوصول، أو من «قيّم» في طلباتي',
            'النجوم من 1 إلى 5 مع كلمة لكل عدد',
            'وسوم سريعة: أكل لذيذ، وصل ساخنًا، تغليف مرتب، مندوب لطيف، في الوقت',
            'ملاحظة اختيارية',
            '«أرسل التقييم» و«لاحقًا»'
          ],
          [
            'A sheet after delivery, or from «Rate» in My orders',
            'Stars 1 to 5, with a word for each',
            'Quick tags: tasty food, arrived hot, neat packing, kind courier, on time',
            'An optional note',
            '«Send rating» and «Later»'
          ]
        ),
        states: both(
          [
            ['بلا نجوم', 'زر الإرسال معطّل حتى تُختار النجوم.'],
            ['أُرسل', 'رسالة شكر، والطلب يعرض «قيّمته … من 5».']
          ],
          [
            ['No stars', 'The send key is off until stars are chosen.'],
            ['Sent', 'A thank-you message; the order shows «You rated it … of 5».']
          ]
        ),
        acceptance: both(
          [
            'النجوم تعمل بالأسهم، ويقرؤها قارئ الشاشة «4 من 5».',
            'يُقيَّم الطلب مرة واحدة، و«لاحقًا» يُبقي زر «قيّم» في طلباتي.'
          ],
          [
            'The stars work with the arrow keys, and a screen reader reads them as «4 of 5».',
            'An order is rated once; «Later» keeps the «Rate» key in My orders.'
          ]
        )
      }),
      screen('addresses', {
        preview: 'delivery',
        name: both('عناوين التوصيل', 'Delivery addresses'),
        purpose: both(
          'يختار العميل أين يصل الطلب، أو يضيف عنوانًا دقيقًا يكفي المندوب.',
          'The customer picks where the order goes, or adds an address precise enough for the courier.'
        ),
        sections: both(
          [
            'العناوين المحفوظة: البيت، العمل، غيرهما، والمختار معلَّم',
            '«أضف عنوانًا»: دبوس على الخريطة',
            'النوع، الحي، الشارع، رقم المبنى، الدور أو الشقة، ملاحظة للمندوب',
            'العنوان الوطني المختصر إن كان مفعّلًا',
            '«احفظ» يتحقق من الحقول قبل الحفظ'
          ],
          [
            'Saved addresses: home, work, other, with the chosen one marked',
            '«Add an address»: a pin on the map',
            'Kind, district, street, building number, floor or flat, a note for the courier',
            'The short national address, when on',
            '«Save» checks the fields before saving'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل، وينتقل التركيز إلى أولها.'],
            ['خارج التغطية', 'الدبوس خارج منطقة التوصيل: رسالة واضحة ولا يُحفظ.']
          ],
          [
            ['Missing fields', 'An error at each field; the focus moves to the first.'],
            ['Out of area', 'A pin outside the delivery area: a clear message, and it is not saved.']
          ]
        ),
        acceptance: both(
          [
            'اختيار عنوان يغلق الورقة ويحدّث الرئيسية والسلة.',
            'العنوان الوطني يقبل 4 أحرف و4 أرقام (مثل RRRD2929) ويملأ الحي والشارع.'
          ],
          [
            'Picking an address closes the sheet and updates home and the cart.',
            'The national address takes 4 letters and 4 digits (such as RRRD2929) and fills the district and street.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account-mobile',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل العميل حين يرسل أول طلب، دون أن يضيع ما في سلته.',
          'The customer signs in when sending a first order, without losing the cart.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية؛ الجوال ورمز التحقق أنسبها للتوصيل',
            'رقم الجوال بصيغة 05xxxxxxxx',
            'رمز التحقق: ستة مربعات، وإعادة الإرسال بعد عدّاد',
            'الاسم عند أول دخول',
            'الدخول بـ Apple أو Google إن اختيرت'
          ],
          [
            'Sign in the identity’s way; a mobile number and a code fits delivery best',
            'The mobile number as 05xxxxxxxx',
            'The code: six boxes, and resend after a countdown',
            'The name on the first sign-in',
            'Apple or Google sign-in, if chosen'
          ]
        ),
        states: both(
          [
            ['رمز خاطئ', 'رسالة عند المربعات، والرقم باقٍ.'],
            ['انتظار', '«أعد الإرسال» معطّل حتى ينتهي العدّاد.']
          ],
          [
            ['Wrong code', 'A message at the boxes; the number stays.'],
            ['Waiting', '«Resend» is off until the countdown ends.']
          ]
        ),
        acceptance: both(
          [
            'التصفح وملء السلة لا يحتاجان دخولًا؛ يُطلب الدخول عند «أرسل الطلب» فقط.',
            'بعد الدخول يعود العميل إلى السلة كما هي.'
          ],
          [
            'Browsing and filling the cart need no sign-in; it is asked only at «Place order».',
            'After signing in the customer returns to the cart as it was.'
          ]
        )
      }),
      screen('operations', {
        preview: 'operations',
        name: both('لوحة العمليات', 'Operations dashboard'),
        purpose: both(
          'يراقب فريق العمليات الطلبات والتأخير والمناطق، ويدير المطاعم والمناديب من مكان واحد.',
          'The operations team watches orders, delays and areas, and runs restaurants and couriers from one place.'
        ),
        sections: both(
          [
            'التصفية: الفترة، المنطقة، الخدمة',
            'أرقام: الطلبات، نسبة الوصول في الوقت، متوسط مدة التوصيل، البلاغات المفتوحة',
            'الطلبات حسب اليوم والساعة',
            'المناطق على خريطة وفي جدول يُرتَّب',
            'حدّ تنبيه لمدة التوصيل، وتنبيه حين يُتجاوز',
            'الطلبات الجارية والمتأخرة، والمناديب المتاحون',
            'المطاعم: إيقاف مؤقت، ساعات العمل، الأطباق النافدة',
            'تصدير PDF أو Excel'
          ],
          [
            'Filters: period, area, service',
            'Numbers: orders, share on time, average delivery time, open tickets',
            'Orders by day and hour',
            'Areas on a map and in a sortable table',
            'An alert limit for the delivery time, and a warning when it is crossed',
            'Live and late orders, and the couriers available',
            'Restaurants: pause, opening hours, sold-out dishes',
            'Export to PDF or Excel'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس من فريق العمليات لا يرى اللوحة ولا رابطها.'],
            ['لا بيانات', 'فترة بلا طلبات: رسالة بدل رسوم فارغة.']
          ],
          [
            ['No access', 'Anyone outside the operations team sees neither the dashboard nor its link.'],
            ['No data', 'A period without orders: a message instead of empty charts.']
          ]
        ),
        acceptance: both(
          [
            'إيقاف مطعم مؤقتًا يوقف الإضافة من قائمته عند العملاء خلال دقيقة.',
            'الأرقام والرسوم والجدول تتبع التصفية نفسها دائمًا.'
          ],
          [
            'Pausing a restaurant stops adding from its menu for customers within a minute.',
            'The numbers, charts and table always follow the same filters.'
          ]
        )
      })
    ],
    features: [
      [
        'liveTracking',
        true,
        both('التتبّع المباشر', 'Live tracking'),
        both(
          'المندوب على الخريطة والدقائق الباقية، ويتحدّثان كل بضع ثوانٍ.',
          'The courier on the map and the minutes left, updated every few seconds.'
        )
      ],
      [
        'courierContact',
        true,
        both('التواصل مع المندوب', 'Contact the courier'),
        both(
          'اتصال برقم مخفي ومحادثة بردود جاهزة، ما دام الطلب جاريًا فقط.',
          'A call through a hidden number and a chat with ready replies, only while the order is live.'
        )
      ],
      [
        'tip',
        true,
        both('إكرامية المندوب', 'Courier tip'),
        both(
          'مبالغ جاهزة في السلة، تذهب كاملة للمندوب، ولا ضريبة عليها.',
          'Set amounts in the cart; all of it goes to the courier, with no VAT on it.'
        )
      ],
      [
        'promo',
        true,
        both('رموز الخصم', 'Promo codes'),
        both(
          'رمز واحد في الطلب، بنسبة وحدّ أعلى، وخطأ واضح للرمز المنتهي أو الخاطئ.',
          'One code per order, a percent with a cap, and a clear error for an expired or wrong code.'
        )
      ],
      [
        'reorder',
        true,
        both('إعادة الطلب', 'Reorder'),
        both(
          'طلب سابق إلى السلة بنقرة، بخياراته وملاحظاته.',
          'A past order back into the cart in one tap, with its choices and notes.'
        )
      ],
      [
        'ratings',
        true,
        both('التقييم', 'Ratings'),
        both(
          'نجوم ووسوم وملاحظة بعد الوصول، يراها المطعم وتُحسب في تقييمه.',
          'Stars, tags and a note after delivery; the restaurant sees them and they count in its rating.'
        )
      ],
      [
        'favourites',
        true,
        both('المفضلة', 'Favourites'),
        both('قلب على كل مطعم، وتبويب للمطاعم المحفوظة.', 'A heart on each restaurant, and a tab of the saved ones.')
      ],
      [
        'nationalAddress',
        true,
        both('العنوان الوطني', 'National address'),
        both(
          'حقل اختياري للعنوان الوطني المختصر (4 أحرف و4 أرقام) يملأ بقية العنوان.',
          'An optional short national address field (4 letters and 4 digits) that fills the rest of the address.'
        )
      ],
      [
        'scheduled',
        false,
        both('الطلب لوقت لاحق', 'Order for later'),
        both(
          'يختار العميل يومًا ونصف ساعة ضمن ساعات المطعم، ويصل الطلب إلى المطعم قبل الموعد.',
          'The customer picks a day and a half-hour slot within the restaurant’s hours; the order reaches the restaurant ahead of time.'
        )
      ],
      [
        'substitutes',
        false,
        both('بدائل البقالة', 'Grocery substitutes'),
        both(
          'لكل صنف بقالة: بديل مشابه، أو اتصال، أو حذفه واسترداد ثمنه؛ ويرى العميل البديل وسعره فيقبله أو يرفضه.',
          'For each grocery item: a similar one, a call, or remove it and refund; the customer sees the substitute and its price and accepts or refuses it.'
        )
      ]
    ],
    data: [
      [
        'restaurants',
        null,
        both('المطاعم والمتاجر', 'Restaurants and shops'),
        both(
          'الاسم بالعربية والإنجليزية، النوع، الشعار والغلاف، الموقع، منطقة التوصيل، ساعات العمل، مدة التوصيل، رسومه، الحد الأدنى، الرقم الضريبي، التقييم، مفتوح أو موقوف',
          'Name in Arabic and English, kind, logo and cover, location, delivery area, opening hours, delivery time, delivery fee, minimum order, VAT number, rating, open or paused'
        )
      ],
      [
        'dishes',
        null,
        both('الأطباق والأصناف', 'Dishes and items'),
        both(
          'المطعم، القسم، الاسم والوصف باللغتين، السعر، الصورة، الأحجام وما تضيفه للسعر، الإضافات وأسعارها، متوفر أو نافد',
          'Restaurant, section, name and description in both languages, price, picture, sizes and what they add, extras and their prices, available or sold out'
        )
      ],
      [
        'customers',
        null,
        both('العملاء', 'Customers'),
        both(
          'الاسم، الجوال، العناوين (النوع، الحي، الشارع، المبنى، النقطة على الخريطة، العنوان الوطني، ملاحظة)، طرق الدفع المحفوظة (آخر 4 أرقام فقط)، الرصيد',
          'Name, mobile, addresses (kind, district, street, building, map point, national address, note), saved payment methods (last 4 digits only), credit'
        )
      ],
      [
        'orders',
        null,
        both('الطلبات', 'Orders'),
        both(
          'الرقم، العميل، المطعم، العنوان، الأطباق (الطبق، الحجم، الإضافات، الكمية، الملاحظة، السعر)، المجموع، رسوم التوصيل، رسوم الخدمة، الخصم، الإكرامية، الضريبة، الإجمالي، طريقة الدفع، المندوب، الحالة (استُلم، يُحضَّر، في الطريق، وصل، ملغى) ووقت كل حالة',
          'Number, customer, restaurant, address, dishes (dish, size, extras, quantity, note, price), subtotal, delivery fee, service fee, discount, tip, VAT, total, payment method, courier, status (received, preparing, on the way, delivered, cancelled) and the time of each'
        )
      ],
      [
        'couriers',
        null,
        both('المناديب', 'Couriers'),
        both(
          'الاسم، الجوال (لا يظهر للعميل)، المركبة، متاح أو مشغول، آخر موقع ووقته، التقييم',
          'Name, mobile (never shown to the customer), vehicle, free or busy, last position and its time, rating'
        )
      ],
      [
        'promos',
        'promo',
        both('رموز الخصم', 'Promo codes'),
        both(
          'الرمز، النسبة، الحدّ الأعلى للخصم، الحد الأدنى للطلب، تاريخ الانتهاء، مرات الاستخدام لكل عميل',
          'Code, percent, highest discount, minimum order, end date, uses per customer'
        )
      ],
      [
        'ratings',
        'ratings',
        both('التقييمات', 'Ratings'),
        both(
          'الطلب، المطعم، المندوب، النجوم، الوسوم، الملاحظة، التاريخ',
          'Order, restaurant, courier, stars, tags, note, date'
        )
      ]
    ],
    nav: both(
      [
        'شريط التبويبات في أسفل الشاشة: الرئيسية، طلباتي، المفضلة، الحساب؛ ويختفي في الشاشات المدفوعة فوقه.',
        'المسار الرئيسي: الرئيسية ← المطعم ← خيارات الطبق (ورقة) ← السلة ← التتبّع ← التقييم.',
        'شريط السلة العائم فوق التبويبات حين يكون فيها شيء، وشريط الطلب الجاري يعيد إلى التتبّع.',
        'لكل شاشة مدفوعة زر رجوع، والسحب من الحافة يرجع، والأوراق تُغلق بالسحب للأسفل.',
        'الدخول يُطلب عند «أرسل الطلب» فقط، ولوحة العمليات صفحة ويب منفصلة لفريق العمليات.'
      ],
      [
        'The tab bar at the bottom: Home, My orders, Favourites, Account; it hides on the screens pushed over it.',
        'The main path: home → restaurant → dish options (a sheet) → cart → tracking → rating.',
        'The floating cart bar sits above the tabs when the cart has something, and the live order bar goes back to tracking.',
        'Every pushed screen has a back key and the edge swipe goes back; sheets close with a swipe down.',
        'Sign-in is asked only at «Place order», and the operations dashboard is a separate web page for the operations team.'
      ]
    ),
    copy: [
      [
        'emptyCart',
        null,
        both('سلتك فارغة. اختر مطعمًا وأضف ما تشتهي.', 'Your cart is empty. Pick a restaurant and add what you fancy.')
      ],
      [
        'emptySearch',
        null,
        both(
          'لا نتائج لـ «{q}». جرّب اسم طبق أو مطعم آخر.',
          'No results for «{q}». Try another dish or restaurant name.'
        )
      ],
      [
        'outOfArea',
        null,
        both('لا نوصل إلى هذا العنوان بعد. جرّب عنوانًا آخر.', 'We do not deliver to this address yet. Try another one.')
      ],
      ['closed', null, both('المطعم مغلق الآن، ويفتح {time}.', 'The restaurant is closed now; it opens at {time}.')],
      ['soldOut', null, both('نفد اليوم.', 'Sold out today.')],
      ['minOrder', null, both('أضف {n} للوصول إلى الحد الأدنى للطلب.', 'Add {n} more to reach the minimum order.')],
      [
        'newCart',
        null,
        both(
          'في سلتك طلب من {name}. أتبدأ سلة جديدة من {other}؟',
          'Your cart holds an order from {name}. Start a new cart from {other}?'
        )
      ],
      ['added', null, both('أُضيف إلى السلة.', 'Added to the cart.')],
      ['removed', null, both('حُذف {name} من السلة.', '{name} removed from the cart.')],
      ['undo', null, both('تراجع', 'Undo')],
      ['placed', null, both('وصل طلبك رقم {n} إلى {name}.', 'Your order {n} has reached {name}.')],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع. جرّب طريقة أخرى؛ طلبك لم يُرسل بعد.',
          'The payment did not go through. Try another way; your order has not been sent yet.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. سلتك محفوظة، أعد المحاولة.', 'You are offline. Your cart is kept; try again.')
      ],
      [
        'emptyOrders',
        null,
        both(
          'لا طلبات بعد. تظهر طلباتك هنا بعد أول طلب.',
          'No orders yet. Your orders will show here after the first one.'
        )
      ],
      [
        'courierNear',
        'liveTracking',
        both('اقترب المندوب، يصل خلال {n} دقيقة.', 'Your courier is close: arriving in {n} min.')
      ],
      ['badPromo', 'promo', both('هذا الرمز غير صالح أو انتهى.', 'This code is not valid or has ended.')],
      ['promoOn', 'promo', both('طُبّق الرمز: خصم {p}.', 'Code applied: {p} off.')]
    ]
  };
});

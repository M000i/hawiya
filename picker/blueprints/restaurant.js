/*
 * Restaurant and menu (catalog plan, phase 2, batch 3, 2026-12-07): one restaurant or café brand with its branches,
 * as a website and a phone app. The guest reads the menu with its calories and allergens, orders for pickup,
 * delivery or at the table, books a table and follows the order until it is ready or at the door; the branch works
 * the orders from a board of its own. Its users, screens, features, data, navigation and ready texts;
 * js/core/blueprints.js holds its name and project types and loads this file when it is chosen. The screens it
 * previews are drawn by the «app-flows» example (a café's app: home, menu, the order sheet, the order under way,
 * rewards), the «delivery» example (the cart and past orders) and the account screens.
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
    id: 'restaurant',
    summary: both(
      'موقع وتطبيق لمطعم أو مقهى واحد بفروعه: قائمة بالسعرات ومسببات الحساسية، وطلب للاستلام أو التوصيل أو على الطاولة، وحجز طاولة، وتتبّع الطلب حتى يجهز أو يصل، ولوحة طلبات للفرع.',
      'A website and app for one restaurant or café brand and its branches: a menu with calories and allergens, ordering for pickup, delivery or at the table, table booking, following the order until it is ready or at the door, and an orders board for the branch.'
    ),
    users: [
      [
        'guest',
        both('زائر', 'Guest'),
        both(
          'يتصفّح القائمة والفروع ويملأ السلة دون حساب.',
          'Browses the menu and the branches and fills the cart without an account.'
        )
      ],
      [
        'customer',
        both('عميل', 'Customer'),
        both(
          'يطلب ويدفع ويحجز طاولة ويتتبّع طلبه، ويجمع النقاط إن وُجد برنامج الولاء.',
          'Orders, pays, books a table and follows the order, and collects points when there is a loyalty programme.'
        )
      ],
      [
        'staff',
        both('موظف الفرع', 'Branch staff'),
        both(
          'يقبل الطلبات ويجهّزها ويعلن جاهزيتها، ويوقف الصنف النافد، ويستقبل الحجوزات.',
          'Accepts, prepares and marks orders ready, turns off sold-out items and receives the bookings.'
        )
      ],
      [
        'manager',
        both('مدير المطعم', 'Restaurant manager'),
        both(
          'يدير القائمة وأسعارها وسعراتها، والفروع وساعاتها، والعروض، من لوحة خاصة.',
          'Runs the menu, its prices and calories, the branches and their hours, and the offers, from a dashboard of their own.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'app-flows',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'يبدأ منها الضيف طلبه بنقرة: يختار طريقة الاستلام والفرع، أو يعود إلى طلبه الجاري.',
          'Where the guest starts an order in one tap: picks how to receive it and the branch, or goes back to the live order.'
        ),
        sections: both(
          [
            'طريقة الطلب: استلام من الفرع، توصيل، على الطاولة',
            'الفرع المختار أو أقرب فرع، مفتوح أو مغلق، مع «غيّر الفرع»',
            'الطلب الجاري ومرحلته، يفتح التتبّع',
            'العروض وأطباق مختارة تفتح الطبق مباشرة',
            '«اطلب الآن» و«احجز طاولة»',
            'في الموقع: ساعات العمل، الهاتف، السجل التجاري والرقم الضريبي في التذييل'
          ],
          [
            'How to order: pickup from a branch, delivery, at the table',
            'The chosen or the nearest branch, open or closed, with «Change branch»',
            'The live order and its step; it opens the tracking',
            'Offers and picked dishes that open the dish directly',
            '«Order now» and «Book a table»',
            'On the website: opening hours, phone, the commercial registration and VAT number in the footer'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، وطريقة الطلب ظاهرة من أول لحظة.'],
            ['الفرع مغلق', 'سطر «مغلق الآن، يفتح …» مع «اطلب لوقت لاحق» أو فرع آخر مفتوح.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the order choice shows from the first moment.'],
            ['Branch closed', 'A «Closed now, opens at …» line with «Order for later» or another open branch.']
          ]
        ),
        acceptance: both(
          [
            'تغيير الفرع أو طريقة الطلب يحدّث القائمة والأسعار والمتوفر فورًا، ويبقى محفوظًا في الزيارة التالية.',
            'من الرئيسية يصل الضيف إلى القائمة بنقرة، وإلى طلبه الجاري بنقرة.'
          ],
          [
            'Changing the branch or the way to order updates the menu, prices and what is available at once, and is kept for the next visit.',
            'From home the guest reaches the menu in one tap, and the live order in one tap.'
          ]
        )
      }),
      screen('menu', {
        required: true,
        preview: 'app-flows',
        name: both('القائمة', 'Menu'),
        purpose: both(
          'يقرأ الضيف القائمة بأقسامها ويعرف سعر كل طبق وسعراته وما فيه قبل أن يختار.',
          'The guest reads the menu by section and knows each dish’s price, calories and contents before choosing.'
        ),
        sections: both(
          [
            'صف الأقسام ثابت في الأعلى: الفطور، الأطباق الرئيسية، المشروبات، الحلى',
            'الطبق: الصورة، الاسم، وصف قصير، السعر بالريال، والسعرات الحرارية بجانبه',
            'رموز مسببات الحساسية على الطبق: قمح، حليب، بيض، مكسرات، سمسم، أسماك',
            'تصفية: نباتي، بلا جلوتين، أقل من 500 سعرة، ويُخفي ما فيه حساسية مختارة',
            'البحث في القائمة',
            'زر «+» يضيف الطبق البسيط، ويفتح الخيارات لما له خيارات',
            'شريط السلة العائم: العدد والمجموع'
          ],
          [
            'A sticky row of sections: breakfast, mains, drinks, desserts',
            'A dish: picture, name, a short description, the price in SAR, and its calories beside it',
            'Allergen marks on the dish: wheat, milk, egg, nuts, sesame, fish',
            'Filters: vegetarian, gluten-free, under 500 kcal, and hiding what holds a chosen allergen',
            'Search in the menu',
            'A «+» key adds a plain dish and opens the options of a dish that has them',
            'The floating cart bar: count and total'
          ]
        ),
        states: both(
          [
            ['نفد', 'الطبق باهت بكلمة «نفد اليوم» ولا يُضاف، ويبقى في مكانه.'],
            ['لا نتائج', 'تصفية أو بحث بلا أطباق: رسالة مع «امسح التصفية».'],
            ['القائمة فقط', 'فرع لا يستقبل طلبات الآن: القائمة تُقرأ، و«+» مخفي، مع السبب.']
          ],
          [
            ['Sold out', 'The dish is faded with «Sold out today», cannot be added, and keeps its place.'],
            ['No results', 'A filter or search with no dishes: a message with «Clear filters».'],
            ['Menu only', 'A branch not taking orders now: the menu can be read, «+» is hidden, with the reason.']
          ]
        ),
        acceptance: both(
          [
            'كل طبق وكل مشروب يعرض سعراته الحرارية بالرقم بجانب السعر، وكل حجم يعرض سعراته.',
            'رموز الحساسية لها نص يقرؤه قارئ الشاشة ودليل يشرحها، ولا تعتمد على اللون وحده.'
          ],
          [
            'Every dish and drink shows its calories as a number beside the price, and every size shows its own.',
            'The allergen marks have text a screen reader reads and a key that explains them; they never rely on color alone.'
          ]
        )
      }),
      screen('item', {
        required: true,
        preview: 'app-flows',
        name: both('الطبق وخياراته', 'Dish and options'),
        purpose: both(
          'يختار الضيف الحجم والإضافات والكمية، ويرى السعر والسعرات قبل الإضافة.',
          'The guest picks the size, extras and quantity, and sees the price and calories before adding.'
        ),
        sections: both(
          [
            'ورقة ترتفع من الأسفل (أو نافذة في الموقع): الصورة والوصف والمكوّنات',
            'السعرات ومسببات الحساسية بالكلمات',
            'الحجم: اختيار واحد مطلوب، بسعره وسعراته',
            'الإضافات والإزالة: «بدون بصل»، «صوص إضافي +3 ريال»',
            'الكمية بزرّي + و−، وملاحظة للمطبخ',
            '«أضف إلى الطلب» بالمجموع الحي'
          ],
          [
            'A sheet that rises from below (a dialog on the website): the picture, description and ingredients',
            'The calories and allergens, in words',
            'Size: one choice, required, with its price and calories',
            'Extras and removals: «No onion», «Extra sauce +3 SAR»',
            'Quantity with + and − keys, and a note for the kitchen',
            '«Add to order» showing the live total'
          ]
        ),
        states: both(
          [
            ['خيار مطلوب', 'إن لم يُختر الحجم يذكّر الزر به وينقل التركيز إليه.'],
            ['أضيف', 'تُغلق الورقة، ويتحدّث شريط السلة، وتظهر رسالة قصيرة مع «تراجع».']
          ],
          [
            ['Required choice', 'With no size chosen, the key points to the size and moves the focus there.'],
            ['Added', 'The sheet closes, the cart bar updates and a short message shows with «Undo».']
          ]
        ),
        acceptance: both(
          [
            'المجموع على الزر = (السعر + الحجم + الإضافات) × الكمية، ويتحدّث مع كل اختيار، وكذلك السعرات.',
            'الطبق نفسه بالخيارات نفسها يزيد الكمية في السلة بدل سطر جديد.'
          ],
          [
            'The total on the key = (price + size + extras) × quantity, updated with every choice, and the calories with it.',
            'The same dish with the same choices adds to its quantity in the cart instead of a new line.'
          ]
        )
      }),
      screen('cart', {
        required: true,
        preview: 'delivery',
        name: both('السلة وإتمام الطلب', 'Cart and checkout'),
        purpose: both(
          'يراجع الضيف طلبه ويختار متى وأين يستلمه وكيف يدفع، ويرسله بنقرة.',
          'The guest reviews the order, picks when and where to receive it and how to pay, and sends it with one tap.'
        ),
        sections: both(
          [
            'الأطباق: الخيارات والملاحظة والكمية والسعر، مع الحذف و«تراجع»',
            'طريقة الاستلام: من الفرع (داخله أو بالسيارة: لونها ولوحتها)، توصيل إلى عنوان، أو رقم الطاولة',
            'الوقت: «في أقرب وقت» مع المدة المتوقعة، أو موعد لاحق',
            'طريقة الدفع: مدى أو بطاقة، Apple Pay، STC Pay، أو عند الاستلام',
            'الملخص: المجموع، رسوم التوصيل إن وُجدت، الخصم، الإجمالي، والضريبة 15% مشمولة',
            '«أرسل الطلب»'
          ],
          [
            'The dishes: choices, note, quantity and price, with removing and «Undo»',
            'How to receive it: from the branch (inside, or at the car: its color and plate), delivery to an address, or the table number',
            'The time: «As soon as possible» with the expected wait, or a later slot',
            'Payment: mada or a card, Apple Pay, STC Pay, or on receipt',
            'Summary: subtotal, delivery fee if any, discount, total, with the 15% VAT included',
            '«Place order»'
          ]
        ),
        states: both(
          [
            ['فارغة', 'رسالة الفراغ مع «تصفّح القائمة».'],
            ['خارج التغطية', 'عنوان خارج منطقة التوصيل: «التوصيل غير متاح هنا» مع «استلم من الفرع».'],
            ['جارٍ الإرسال', 'الزر مشغول، ولا يُرسل الطلب مرتين.']
          ],
          [
            ['Empty', 'The empty message with «Browse the menu».'],
            [
              'Out of area',
              'An address outside the delivery area: «Delivery is not available here» with «Pick up instead».'
            ],
            ['Sending', 'The key is busy, and the order is never sent twice.']
          ]
        ),
        acceptance: both(
          [
            'تغيير طريقة الاستلام يغيّر الحقول المطلوبة والرسوم والإجمالي فورًا، والضريبة ظاهرة في الملخص.',
            'الضغط مرتين على «أرسل الطلب» يرسل طلبًا واحدًا.'
          ],
          [
            'Changing how to receive it changes the fields asked, the fees and the total at once, and the VAT shows in the summary.',
            'Pressing «Place order» twice sends one order.'
          ]
        )
      }),
      screen('tracking', {
        required: true,
        preview: 'app-flows',
        name: both('تتبّع الطلب', 'Order tracking'),
        purpose: both(
          'يعرف الضيف مرحلة طلبه ومتى يجهز أو يصل، دون أن يتصل بالفرع.',
          'The guest knows the order’s step and when it will be ready or arrive, without calling the branch.'
        ),
        sections: both(
          [
            'رقم الطلب كبيرًا (يُقال عند الاستلام)',
            'المراحل: استلمه الفرع، يُحضَّر، جاهز للاستلام أو في الطريق، تم',
            'الدقائق الباقية تعدّ تنازليًا',
            'الفرع: الاسم والموقع و«الاتجاهات»، أو المندوب حين يكون توصيلًا',
            '«وصلت» للاستلام بالسيارة، فيُخرج الموظف الطلب',
            'الفاتورة الضريبية المبسطة برمز QR'
          ],
          [
            'The order number, large (said at pickup)',
            'Steps: received by the branch, being prepared, ready for pickup or on the way, done',
            'The minutes left, counting down',
            'The branch: name, place and «Directions», or the courier when it is a delivery',
            '«I’ve arrived» for car pickup, so the staff bring the order out',
            'The simplified tax invoice with a QR code'
          ]
        ),
        states: both(
          [
            ['بانتظار القبول', 'النص يقول إن الفرع يراجع الطلب، ويُلغى ويُسترد المبلغ إن لم يُقبل خلال 5 دقائق.'],
            ['رفضه الفرع', 'السبب (صنف نفد، الفرع مزدحم) واسترداد المبلغ، مع «اطلب من فرع آخر».'],
            ['انقطع الاتصال', 'آخر مرحلة معروفة باهتة مع «يتحدّث حين يعود الاتصال».']
          ],
          [
            [
              'Waiting for the branch',
              'The text says the branch is checking the order; it is cancelled and refunded if not accepted within 5 minutes.'
            ],
            [
              'Refused',
              'The reason (an item sold out, the branch is busy) and the refund, with «Order from another branch».'
            ],
            ['Offline', 'The last known step, faded, with «Updates when you are back online».']
          ]
        ),
        acceptance: both(
          [
            'كل تغيير في المرحلة يظهر هنا وفي إشعار، والمرحلة مكتوبة بنص لا بلون وحده.',
            'الفاتورة تذكر اسم المطعم ورقمه الضريبي وضريبة 15% ورمز QR.'
          ],
          [
            'Every step change shows here and in a notification, each step in words, never color alone.',
            'The invoice names the restaurant, its VAT number, the 15% VAT and a QR code.'
          ]
        )
      }),
      screen('orders', {
        preview: 'delivery',
        name: both('طلباتي', 'My orders'),
        purpose: both(
          'يجد الضيف طلبه الجاري وطلباته السابقة وفواتيرها، ويعيد أحدها بنقرة.',
          'The guest finds the live order, past orders and their invoices, and repeats one with one tap.'
        ),
        sections: both(
          [
            'الطلب الجاري أعلى القائمة مع «تتبّع الطلب»',
            'الطلبات السابقة: اليوم، الفرع، طريقة الاستلام، الأطباق، المبلغ، الحالة',
            '«أعد الطلب» و«قيّم» على كل طلب',
            'الفاتورة الضريبية المبسطة لكل طلب، تُفتح وتُحفظ PDF'
          ],
          [
            'The live order at the top with «Track the order»',
            'Past orders: day, branch, how it was received, dishes, amount, status',
            '«Reorder» and «Rate» on each order',
            'The simplified tax invoice for each order, to open and save as PDF'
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
            '«أعد الطلب» يضع الأطباق بخياراتها في السلة بأسعار اليوم ويفتحها.',
            'الطلب الملغى يعرض سبب الإلغاء وحالة الاسترداد.'
          ],
          [
            '«Reorder» puts the dishes with their choices in the cart at today’s prices and opens it.',
            'A cancelled order shows why it was cancelled and the state of the refund.'
          ]
        )
      }),
      screen('reservation', {
        name: both('حجز طاولة', 'Table booking'),
        purpose: both(
          'يحجز الضيف طاولة في فرع ويعرف أن حجزه ثابت، دون اتصال.',
          'The guest books a table at a branch and knows the booking holds, without a call.'
        ),
        sections: both(
          [
            'الفرع',
            'عدد الأشخاص من 1 إلى 12، وأكثر من ذلك يفتح «تواصل معنا»',
            'اليوم ثم الأوقات المتاحة بنصف ساعة',
            'الجلسة: داخلية، خارجية، قسم العائلات، إن وُجدت في الفرع',
            'المناسبة والملاحظة (كرسي أطفال، كرسي متحرك)',
            'الاسم والجوال بصيغة 05xxxxxxxx',
            '«أكّد الحجز» ثم صفحة التأكيد: رقم الحجز، «أضف إلى التقويم»، «عدّل» و«ألغِ»'
          ],
          [
            'The branch',
            'Party size from 1 to 12; more opens «Contact us»',
            'The day, then the free times in half hours',
            'Seating: indoor, outdoor, family section, where the branch has them',
            'The occasion and a note (high chair, wheelchair)',
            'Name and mobile as 05xxxxxxxx',
            '«Confirm booking», then the confirmation: booking number, «Add to calendar», «Change» and «Cancel»'
          ]
        ),
        states: both(
          [
            ['لا أوقات', 'يوم ممتلئ: «لا طاولات متاحة» مع أقرب يوم فيه أوقات.'],
            ['أُخذ الوقت', 'إن حُجز الوقت قبل التأكيد: رسالة وأوقات قريبة، والبيانات باقية.']
          ],
          [
            ['No times', 'A full day: «No tables free» with the nearest day that has times.'],
            ['Time taken', 'If the time was booked before confirming: a message and nearby times; the details stay.']
          ]
        ),
        acceptance: both(
          [
            'لا يظهر وقت لا تتسع فيه طاولة لعدد الأشخاص المختار.',
            'التذكير يصل قبل الموعد بساعتين، والإلغاء متاح حتى ساعة قبله بنقرتين.'
          ],
          [
            'No time shows where no table fits the chosen party size.',
            'The reminder arrives two hours before, and cancelling stays open until an hour before, in two taps.'
          ]
        )
      }),
      screen('branches', {
        name: both('الفروع', 'Branches'),
        purpose: both(
          'يجد الضيف أقرب فرع مفتوح وما يقدّمه، ويصل إليه.',
          'The guest finds the nearest open branch and what it offers, and gets there.'
        ),
        sections: both(
          [
            'قائمة وخريطة، مرتّبة بالأقرب إن سُمح بالموقع، وبالحي إن لم يُسمح',
            'الفرع: الاسم، الحي، مفتوح أو مغلق، ساعات اليوم',
            'الخدمات: جلسات، عائلات، استلام بالسيارة، توصيل',
            '«الاتجاهات» تفتح الخرائط، و«اتصل»',
            '«اطلب من هنا» و«احجز هنا»'
          ],
          [
            'A list and a map, nearest first when location is allowed, by district when not',
            'A branch: name, district, open or closed, today’s hours',
            'Services: seating, family section, car pickup, delivery',
            '«Directions» opens the maps app, and «Call»',
            '«Order from here» and «Book here»'
          ]
        ),
        states: both(
          [
            ['بلا موقع', 'رُفض الموقع: القائمة بالأحياء، وحقل للبحث عن حي.'],
            ['مغلق', 'الفرع المغلق باهت في آخر القائمة مع موعد فتحه.']
          ],
          [
            ['No location', 'Location refused: the list by district, with a field to search a district.'],
            ['Closed', 'A closed branch is faded at the end of the list, with its opening time.']
          ]
        ),
        acceptance: both(
          [
            '«مفتوح الآن» يُحسب بتوقيت الرياض وساعات الفرع لذلك اليوم، بما فيها رمضان والأعياد.',
            'اختيار فرع يجعله فرع الطلب في الرئيسية والقائمة.'
          ],
          [
            '«Open now» is worked out in Riyadh time from the branch’s hours that day, Ramadan and the Eids included.',
            'Picking a branch makes it the ordering branch on home and the menu.'
          ]
        )
      }),
      screen('rewards', {
        preview: 'app-flows',
        name: both('المكافآت', 'Rewards'),
        purpose: both(
          'يرى العميل ما جمعه وما يقترب منه، ويستبدله في طلبه.',
          'The customer sees what they have collected and what is close, and redeems it in an order.'
        ),
        sections: both(
          [
            'بطاقة الأختام أو النقاط: كم جمع وكم بقي للمكافأة',
            'المكافآت المتاحة مع «استبدل في الطلب التالي»',
            'سجل: ما كُسب وما استُبدل وما ينتهي قريبًا',
            'كيف تُكسب: كل طلب، وهدية يوم الميلاد'
          ],
          [
            'The stamps or points card: how many, and how many left to a reward',
            'Rewards ready, with «Redeem on my next order»',
            'History: earned, redeemed, and what ends soon',
            'How to earn: every order, and a birthday gift'
          ]
        ),
        states: both(
          [
            ['البداية', 'لا أختام بعد: البطاقة فارغة مع «أول طلب يعطيك ختمًا».'],
            ['مكافأة جاهزة', 'البطاقة تقول «مكافأتك جاهزة» والسلة تعرض الاستبدال.']
          ],
          [
            ['Starting', 'No stamps yet: an empty card with «Your first order earns a stamp».'],
            ['Reward ready', 'The card says «Your reward is ready», and the cart offers to redeem it.']
          ]
        ),
        acceptance: both(
          [
            'الختم يُضاف حين يُستلم الطلب، لا حين يُرسل، ويُسحب إن أُلغي الطلب.',
            'المكافأة تُستبدل مرة واحدة، وتظهر في الفاتورة بسطر خصم.'
          ],
          [
            'A stamp is added when the order is picked up or delivered, not when it is sent, and taken back if the order is cancelled.',
            'A reward is redeemed once, and shows on the invoice as a discount line.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل الضيف حين يرسل أول طلب أو حجز، دون أن يضيع ما في سلته.',
          'The guest signs in when sending a first order or booking, without losing the cart.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية؛ الجوال ورمز التحقق أنسبها',
            'رقم الجوال بصيغة 05xxxxxxxx',
            'رمز التحقق: ستة مربعات، وإعادة الإرسال بعد عدّاد',
            'الاسم، ويوم الميلاد اختياريًا للهدية'
          ],
          [
            'Sign in the identity’s way; a mobile number and a code fits best',
            'The mobile number as 05xxxxxxxx',
            'The code: six boxes, and resend after a countdown',
            'The name, and the birthday (optional) for the gift'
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
            'تصفّح القائمة وملء السلة لا يحتاجان دخولًا؛ يُطلب الدخول عند «أرسل الطلب» أو «أكّد الحجز» فقط.',
            'بعد الدخول يعود الضيف إلى السلة أو الحجز كما كان.'
          ],
          [
            'Browsing the menu and filling the cart need no sign-in; it is asked only at «Place order» or «Confirm booking».',
            'After signing in the guest returns to the cart or the booking as it was.'
          ]
        )
      }),
      screen('kitchen', {
        name: both('لوحة طلبات الفرع', 'Branch orders board'),
        purpose: both(
          'يستقبل موظف الفرع الطلبات ويجهّزها بالترتيب ويعلن جاهزيتها، ويوقف ما نفد.',
          'The branch staff receive orders, prepare them in turn and mark them ready, and turn off what has sold out.'
        ),
        sections: both(
          [
            'أعمدة: جديد، يُحضَّر، جاهز، مع عدد كل عمود',
            'بطاقة الطلب: الرقم، طريقة الاستلام (طاولة، سيارة، توصيل)، الوقت المطلوب، الأطباق وملاحظاتها',
            '«اقبل» بوقت تحضير، أو «ارفض» بسبب',
            '«جاهز» يرسل إشعارًا للضيف',
            'صوت وتنبيه للطلب الجديد حتى يُقبل',
            'الأصناف: مفتاح «متوفر / نفد» لكل صنف في هذا الفرع',
            '«أوقف الطلبات مؤقتًا» بمدة'
          ],
          [
            'Columns: new, being prepared, ready, with a count on each',
            'An order card: number, how it is received (table, car, delivery), the time wanted, the dishes and their notes',
            '«Accept» with a preparation time, or «Refuse» with a reason',
            '«Ready» sends the guest a notification',
            'A sound and an alert for a new order until it is accepted',
            'Items: an «Available / Sold out» switch for each item at this branch',
            '«Pause orders» for a set time'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس من موظفي الفرع لا يرى اللوحة ولا رابطها.'],
            ['هادئ', 'لا طلبات جديدة: رسالة بدل أعمدة فارغة.'],
            ['انقطع الاتصال', 'شريط أحمر ظاهر: «الطلبات الجديدة لا تصل»، والصوت ينبّه.']
          ],
          [
            ['No access', 'Anyone outside the branch staff sees neither the board nor its link.'],
            ['Quiet', 'No new orders: a message instead of empty columns.'],
            ['Offline', 'A visible red bar: «New orders are not arriving», with a sound.']
          ]
        ),
        acceptance: both(
          [
            'إيقاف صنف أو الطلبات في الفرع يظهر عند الضيوف خلال دقيقة.',
            'الطلب الجديد يبقى ينبّه حتى يُقبل أو يُرفض، ولا يضيع إن أُعيد تحميل الصفحة.'
          ],
          [
            'Turning off an item or pausing orders at the branch shows for guests within a minute.',
            'A new order keeps alerting until it is accepted or refused, and is not lost if the page reloads.'
          ]
        )
      })
    ],
    features: [
      [
        'pickup',
        true,
        both('الاستلام من الفرع', 'Pickup'),
        both(
          'يطلب الضيف مسبقًا ويستلم من داخل الفرع أو بالسيارة بعد أن يضغط «وصلت».',
          'The guest orders ahead and picks up inside the branch or at the car after pressing «I’ve arrived».'
        )
      ],
      [
        'delivery',
        true,
        both('التوصيل', 'Delivery'),
        both(
          'إلى عنوان داخل منطقة الفرع، برسوم وحد أدنى ظاهرين قبل الدفع، مع العنوان الوطني اختياريًا.',
          'To an address inside the branch’s area, with a fee and a minimum shown before paying, and the national address as an option.'
        )
      ],
      [
        'dineIn',
        true,
        both('الطلب على الطاولة', 'Order at the table'),
        both(
          'رمز QR على الطاولة يفتح القائمة برقمها، فيصل الطلب إلى المطبخ ويُدفع من الجوال أو عند الكاشير.',
          'A QR code on the table opens the menu with its number; the order goes to the kitchen and is paid on the phone or at the counter.'
        )
      ],
      [
        'reservations',
        true,
        both('حجز الطاولات', 'Table booking'),
        both(
          'حجز بالفرع والعدد والوقت، مع تذكير قبل الموعد وإلغاء حتى ساعة قبله.',
          'Booking by branch, party size and time, with a reminder before and cancelling until an hour before.'
        )
      ],
      [
        'allergenFilter',
        true,
        both('تصفية الحساسية', 'Allergen filter'),
        both(
          'يختار الضيف ما يتحسّس منه فتُخفى الأطباق التي فيه، ويبقى اختياره محفوظًا.',
          'The guest picks what they are allergic to and the dishes holding it are hidden; the choice is kept.'
        )
      ],
      [
        'loyalty',
        true,
        both('الأختام والمكافآت', 'Stamps and rewards'),
        both(
          'ختم أو نقاط على كل طلب مستلم، ومكافأة تُستبدل في الطلب التالي.',
          'A stamp or points on every order received, and a reward redeemed on the next order.'
        )
      ],
      [
        'reorder',
        true,
        both('إعادة الطلب', 'Reorder'),
        both(
          'طلب سابق إلى السلة بنقرة، بخياراته وملاحظاته وبأسعار اليوم.',
          'A past order back into the cart in one tap, with its choices and notes, at today’s prices.'
        )
      ],
      [
        'scheduled',
        false,
        both('الطلب لوقت لاحق', 'Order for later'),
        both(
          'يختار الضيف يومًا ونصف ساعة ضمن ساعات الفرع، ويصل الطلب إلى المطبخ قبل الموعد بمدة التحضير.',
          'The guest picks a day and a half-hour slot within the branch’s hours; the order reaches the kitchen ahead by its preparation time.'
        )
      ],
      [
        'prayerPause',
        false,
        both('التوقف وقت الصلاة', 'Prayer-time pause'),
        both(
          'للفرع الذي يتوقف وقت الصلاة: يوقف الطلبات تلقائيًا بمواقيت مدينته، ويعرض موعد العودة، ويقبل الطلب لما بعدها.',
          'For a branch that pauses at prayer times: orders stop by its city’s prayer times, the return time shows, and orders for after it are taken.'
        )
      ]
    ],
    data: [
      [
        'branches',
        null,
        both('الفروع', 'Branches'),
        both(
          'الاسم بالعربية والإنجليزية، المدينة والحي، النقطة على الخريطة، الهاتف، ساعات كل يوم وساعات رمضان، الخدمات (جلسات، عائلات، سيارة، توصيل)، منطقة التوصيل ورسومه، مفتوح أو موقوف',
          'Name in Arabic and English, city and district, map point, phone, hours for each day and for Ramadan, services (seating, family section, car, delivery), delivery area and fee, open or paused'
        )
      ],
      [
        'menuItems',
        null,
        both('أصناف القائمة', 'Menu items'),
        both(
          'القسم، الاسم والوصف باللغتين، الصورة، السعر، السعرات الحرارية لكل حجم، مسببات الحساسية، نباتي أو لا، الأحجام والإضافات بأسعارها وسعراتها، متوفر أو نافد في كل فرع',
          'Section, name and description in both languages, picture, price, calories for each size, allergens, vegetarian or not, sizes and extras with their prices and calories, available or sold out at each branch'
        )
      ],
      [
        'customers',
        null,
        both('العملاء', 'Customers'),
        both(
          'الاسم، الجوال، يوم الميلاد (اختياري)، العناوين، الفرع المفضل، الحساسية المختارة، طرق الدفع المحفوظة (آخر 4 أرقام فقط)',
          'Name, mobile, birthday (optional), addresses, favourite branch, chosen allergens, saved payment methods (last 4 digits only)'
        )
      ],
      [
        'orders',
        null,
        both('الطلبات', 'Orders'),
        both(
          'الرقم، العميل، الفرع، طريقة الاستلام (فرع، سيارة ولونها ولوحتها، توصيل وعنوانه، طاولة ورقمها)، الوقت المطلوب، الأطباق (الصنف، الحجم، الإضافات، الكمية، الملاحظة، السعر)، المجموع، الرسوم، الخصم، الضريبة، الإجمالي، طريقة الدفع، الحالة (استُلم، يُحضَّر، جاهز، في الطريق، تم، ملغى) ووقت كل حالة، سبب الرفض',
          'Number, customer, branch, how it is received (branch, car with its color and plate, delivery with its address, table with its number), time wanted, dishes (item, size, extras, quantity, note, price), subtotal, fees, discount, VAT, total, payment method, status (received, preparing, ready, on the way, done, cancelled) and the time of each, refusal reason'
        )
      ],
      [
        'reservations',
        'reservations',
        both('الحجوزات', 'Bookings'),
        both(
          'الرقم، الفرع، الاسم، الجوال، عدد الأشخاص، اليوم والوقت، الجلسة، المناسبة، الملاحظة، الحالة (مؤكد، حضر، لم يحضر، ملغى)',
          'Number, branch, name, mobile, party size, day and time, seating, occasion, note, status (confirmed, arrived, no-show, cancelled)'
        )
      ],
      [
        'loyalty',
        'loyalty',
        both('الأختام والمكافآت', 'Stamps and rewards'),
        both(
          'العميل، الرصيد، كل حركة (كسب أو استبدال أو سحب، الطلب، التاريخ)، المكافآت الجاهزة وتاريخ انتهائها',
          'Customer, balance, every movement (earned, redeemed or taken back, the order, the date), rewards ready and when they end'
        )
      ]
    ],
    nav: both(
      [
        'في التطبيق: شريط تبويبات في الأسفل: الرئيسية، القائمة، طلباتي، حسابي؛ وفي الموقع: شريط علوي فيه القائمة، الفروع، احجز طاولة، والسلة.',
        'المسار الرئيسي: الرئيسية ← القائمة ← الطبق (ورقة) ← السلة ← التتبّع.',
        'شريط السلة العائم فوق التبويبات حين يكون فيها شيء، وشريط الطلب الجاري يعيد إلى التتبّع.',
        'رمز QR على الطاولة يفتح القائمة مباشرة برقم الطاولة، دون الرئيسية ودون دخول.',
        'الدخول يُطلب عند «أرسل الطلب» أو «أكّد الحجز» فقط، ولوحة طلبات الفرع صفحة ويب منفصلة لموظفيه.'
      ],
      [
        'In the app: a tab bar at the bottom: Home, Menu, My orders, Account; on the website: a top bar with Menu, Branches, Book a table and the cart.',
        'The main path: home → menu → dish (a sheet) → cart → tracking.',
        'The floating cart bar sits above the tabs when the cart has something, and the live order bar goes back to tracking.',
        'A table’s QR code opens the menu directly with the table number, skipping home and sign-in.',
        'Sign-in is asked only at «Place order» or «Confirm booking», and the branch orders board is a separate web page for its staff.'
      ]
    ),
    copy: [
      [
        'emptyCart',
        null,
        both('سلتك فارغة. اختر من القائمة ما تشتهي.', 'Your cart is empty. Pick what you fancy from the menu.')
      ],
      [
        'emptyFilter',
        null,
        both(
          'لا أطباق تطابق هذه التصفية. امسحها لترى القائمة كاملة.',
          'No dishes match these filters. Clear them to see the whole menu.'
        )
      ],
      ['calories', null, both('{n} سعرة حرارية', '{n} kcal')],
      ['contains', null, both('يحتوي على: {list}', 'Contains: {list}')],
      ['soldOut', null, both('نفد اليوم.', 'Sold out today.')],
      ['closed', null, both('الفرع مغلق الآن، ويفتح {time}.', 'This branch is closed now; it opens at {time}.')],
      ['added', null, both('أُضيف إلى طلبك.', 'Added to your order.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'placed',
        null,
        both(
          'وصل طلبك رقم {n} إلى فرع {branch}. نخبرك حين يجهز.',
          'Your order {n} has reached the {branch} branch. We will tell you when it is ready.'
        )
      ],
      ['ready', null, both('طلبك رقم {n} جاهز للاستلام.', 'Your order {n} is ready for pickup.')],
      [
        'refused',
        null,
        both(
          'لم يقبل الفرع طلبك: {reason}. استُرد المبلغ كاملًا.',
          'The branch could not take your order: {reason}. The full amount has been refunded.'
        )
      ],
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
        'arrived',
        'pickup',
        both('أخبرنا الفرع أنك وصلت. سيُحضرون طلبك.', 'We told the branch you are here. They will bring your order out.')
      ],
      [
        'booked',
        'reservations',
        both(
          'حجزك مؤكد: {people} أشخاص في فرع {branch}، {day} الساعة {time}.',
          'Your table is booked: {people} people at the {branch} branch, {day} at {time}.'
        )
      ],
      [
        'prayer',
        'prayerPause',
        both(
          'الفرع متوقف لوقت الصلاة، ويعود {time}. يمكنك الطلب لما بعدها.',
          'The branch is paused for prayer and back at {time}. You can order for after it.'
        )
      ],
      [
        'reward',
        'loyalty',
        both('مكافأتك جاهزة. استبدلها في طلبك هذا؟', 'Your reward is ready. Redeem it on this order?')
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'signin+kitchen': [['nav 4']],
        'signin+orders': [['nav 0', ', Account', '']],
        signin: [
          ['nav 4', 'Sign-in is asked only at «Place order» or «Confirm booking», and the branch', 'The branch']
        ],
        kitchen: [['nav 4', ', and the branch orders board is a separate web page for its staff', '']],
        orders: [['nav 0', ', My orders', '']],
        reservation: [
          ['nav 0', ', Book a table', ''],
          ['home s4', ' and «Book a table»', ''],
          ['nav 4', ' or «Confirm booking»', ''],
          ['branches s4', ' and «Book here»', ''],
          ['signin a0', ' or «Confirm booking»', ''],
          ['signin a1', ' or the booking', ''],
          ['copy booked']
        ],
        branches: [['nav 0', ', Branches', '']],
        rewards: [['copy reward']]
      }
    }
  };
});

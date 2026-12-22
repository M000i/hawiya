/*
 * Marketplace of buyers and sellers (catalog plan, phase 2, 2026-12-07): a website or phone app where many verified
 * sellers list goods, buyers search across all of them and pay once for a cart split by seller, and the platform
 * holds the money until the buyer receives. Its users, screens, features, data, navigation and ready texts;
 * js/core/blueprints.js holds its name and project types and loads this file when it is chosen. No example was made
 * for it: the buyer's screens that do a store's job are drawn by the «store» example, the seller centre's overview by
 * the «dashboard» back office, and the sign-in by the account screens; the others have no preview.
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
  var CARD = bp.parts.CARD;
  var CART = bp.parts.CART;
  var CHECKOUT = bp.parts.CHECKOUT;
  var ACCOUNT = bp.parts.ACCOUNT;

  return {
    id: 'marketplace',
    summary: both(
      'سوق يجمع بائعين كثيرين: يبحث المشتري في عروضهم ويشتري من أكثر من بائع بدفعة واحدة، ويبيع البائع الموثّق ويستلم مستحقاته، وتحفظ المنصة المال حتى يستلم المشتري.',
      'A market of many sellers: buyers search their listings and buy from several sellers in one payment, verified sellers sell and get paid, and the platform holds the money until the buyer receives.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يتصفّح ويبحث ويرى صفحات البائعين ويضيف إلى السلة دون حساب.',
          'Browses, searches, views sellers’ shops and adds to the cart without an account.'
        )
      ],
      [
        'buyer',
        both('مشترٍ', 'Buyer'),
        both(
          'يشتري ويراسل البائعين ويتابع طلباته ويقيّم البائع ويفتح نزاعًا عند المشكلة.',
          'Buys, messages sellers, follows orders, rates sellers and opens a dispute when something goes wrong.'
        )
      ],
      [
        'seller',
        both('بائع', 'Seller'),
        both(
          'منشأة بسجل تجاري أو فرد بوثيقة عمل حر، موثّق: يعرض ويشحن ويرد على الرسائل ويستلم مستحقاته. الحساب نفسه يشتري أيضًا.',
          'A verified business (commercial registration) or individual (freelance document): lists, ships, answers messages and gets paid. The same account can also buy.'
        )
      ],
      [
        'moderator',
        both('فريق المنصة', 'Platform team'),
        both(
          'يراجع البائعين والعروض المبلَّغ عنها، ويفصل في النزاعات، ويصرف المستحقات.',
          'Reviews sellers and reported listings, decides disputes and releases payouts.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'store',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'توصل المشتري إلى ما يبحث عنه بين عروض بائعين كثيرين، وتُظهر أن البائعين موثوقون.',
          'Gets the buyer to what they want among many sellers’ listings, and shows that the sellers can be trusted.'
        ),
        sections: both(
          [
            'الرأس: الشعار، البحث، الأقسام، الرسائل، الحساب، السلة (في التطبيق: شريط سفلي)',
            'حقل بحث بارز مع آخر عمليات البحث',
            'الأقسام بأيقوناتها',
            'عروض مختارة، وعلى كل بطاقة اسم البائع وتقييمه',
            'بائعون مميّزون بشارة «موثّق»',
            'شريط «حماية المشتري»: لا يصل المال إلى البائع حتى تستلم',
            '«شاهدتَ مؤخرًا»',
            '«ابدأ البيع» للانضمام بائعًا'
          ],
          [
            'Header: logo, search, categories, messages, account, cart (in the app: a bottom tab bar)',
            'A prominent search field with recent searches',
            'Categories with their icons',
            'Picked listings, each card with the seller’s name and rating',
            'Featured sellers with a «Verified» badge',
            'A «Buyer protection» strip: the seller is paid only after you receive',
            '«Viewed lately»',
            '«Start selling» to join as a seller'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['دون اتصال', 'في التطبيق: آخر ما حُمّل يبقى ظاهرًا مع شريط «أنت غير متصل».']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            ['Offline', 'In the app: what was last loaded stays, with a «You are offline» bar.']
          ]
        ),
        acceptance: both(
          ['من الرئيسية يصل المشتري إلى صفحة عرض في نقرتين.', 'كل بطاقة عرض تذكر اسم بائعها؛ لا بطاقة دون بائع.'],
          [
            'From home a buyer reaches a listing page in two taps.',
            'Every listing card names its seller; no card is shown without one.'
          ]
        )
      }),
      screen('category', {
        required: true,
        preview: 'store',
        variants: { element: 'commerce', part: 'productCard', values: CARD },
        name: both(
          'العروض: نتائج البحث والقسم ومتجر البائع',
          'Listings: search results, a category or a seller’s shop'
        ),
        purpose: both(
          'قائمة واحدة للعروض يُوصل إليها بالبحث أو بالقسم أو من صفحة بائع، ويضيّقها المشتري بالتصفية.',
          'One list of listings, reached by search, by category or from a seller, which the buyer narrows with filters.'
        ),
        sections: both(
          [
            'رأس القائمة: كلمة البحث أو اسم القسم، وعدد العروض',
            'رأس متجر البائع حين تكون القائمة لبائع: الاسم، شارة التوثيق، التقييم وعدد المراجعات، المدينة، مدة الرد، تبويب «المراجعات»',
            'التصفية: السعر، الحالة (جديد أو مستعمل)، المدينة، تقييم البائع، البائعون الموثّقون فقط، الشحن المجاني',
            'شرائح التصفية المفعّلة مع «مسح الكل»',
            'الترتيب: الأنسب، الأحدث، الأقل سعرًا، الأعلى تقييمًا للبائع',
            'البطاقات: الصورة، العنوان، السعر، اسم البائع ومدينته وتقييمه',
            '«عرض المزيد» بدل ترقيم الصفحات'
          ],
          [
            'List header: the search word or the category’s name, and the count',
            'The seller’s header when the list is a seller’s: name, verified badge, rating and review count, city, response time, a «Reviews» tab',
            'Filters: price, condition (new or used), city, seller rating, verified sellers only, free shipping',
            'Active filter chips with «Clear all»',
            'Sort: best match, newest, lowest price, top-rated seller',
            'Cards: picture, title, price, the seller’s name, city and rating',
            '«Load more» instead of page numbers'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل بمقاس البطاقة.'],
            ['لا نتائج', 'رسالة الفراغ بكلمة البحث مع زر «مسح التصفية».'],
            ['البائع في إجازة', 'رأس المتجر يقول «في إجازة حتى …»، والعروض تظهر لكن لا تُضاف إلى السلة.']
          ],
          [
            ['Loading', 'Skeletons the size of the card.'],
            ['No results', 'The empty message with the search word, and a «Clear filters» key.'],
            [
              'Seller on holiday',
              'The shop header says «On holiday until …»; the listings show but cannot be added to the cart.'
            ]
          ]
        ),
        acceptance: both(
          [
            'تغيير أي تصفية يحدّث القائمة والعدد فورًا دون إعادة تحميل الصفحة.',
            'العرض المدفوع لتقديمه تحمل بطاقته كلمة «إعلان»؛ لا يتقدّم بائع في الترتيب دون هذه الكلمة.'
          ],
          [
            'Changing any filter updates the list and the count at once, without reloading the page.',
            'A listing paid to be placed higher says «Sponsored» on its card; no seller is ranked higher without that word.'
          ]
        )
      }),
      screen('product', {
        required: true,
        preview: 'store',
        name: both('صفحة العرض والبائع', 'Listing page and its seller'),
        purpose: both(
          'تعرض السلعة ومن يبيعها، ليقرر المشتري أن يشتري أو يسأل البائع.',
          'Shows the item and who sells it, so the buyer decides to buy or to ask the seller.'
        ),
        sections: both(
          [
            'معرض الصور بمصغّرات وتكبير',
            'العنوان والسعر والحالة (جديد أو مستعمل) والكمية المتاحة',
            'الخيارات إن وُجدت (اللون، المقاس)',
            '«أضف إلى السلة» و«اشترِ الآن» و«اسأل البائع»',
            'بطاقة البائع: الاسم، شارة التوثيق، التقييم، عدد المبيعات، مدة الرد، «زيارة المتجر»',
            'الشحن من مدينة البائع، وموعد الوصول، وسياسة الإرجاع لهذا البائع',
            'الوصف والمواصفات، ومراجعات البائع',
            '«الإبلاغ عن العرض»'
          ],
          [
            'A picture gallery with thumbnails and zoom',
            'Title, price, condition (new or used) and quantity left',
            'Options when there are any (colour, size)',
            '«Add to cart», «Buy now» and «Ask the seller»',
            'Seller card: name, verified badge, rating, sales count, response time, «Visit shop»',
            'Shipping from the seller’s city, the delivery date, and this seller’s return policy',
            'Description and specifications, and the seller’s reviews',
            '«Report listing»'
          ]
        ),
        states: both(
          [
            ['نفد', 'زر الإضافة معطّل، ويظهر «المزيد من هذا البائع».'],
            ['عرضك أنت', 'يرى البائع «تعديل العرض» بدل أزرار الشراء والمراسلة.'],
            ['أُزيل العرض', 'رسالة «لم يعد هذا العرض متاحًا» مع عروض مشابهة.']
          ],
          [
            ['Sold out', 'The add key is disabled, and «More from this seller» shows.'],
            ['Your own listing', 'The seller sees «Edit listing» instead of the buy and message keys.'],
            ['Removed', 'A «This listing is no longer available» message with similar listings.']
          ]
        ),
        acceptance: both(
          ['بطاقة البائع تظهر في كل صفحة عرض وتفتح متجره.', 'لا يستطيع البائع شراء عرضه ولا مراسلة نفسه.'],
          [
            'The seller card shows on every listing page and opens the seller’s shop.',
            'A seller can neither buy their own listing nor message themselves.'
          ]
        )
      }),
      screen('cart', {
        required: true,
        preview: 'store',
        variants: { element: 'commerce', part: 'cart', values: CART },
        name: both('السلة مقسّمة حسب البائع', 'Cart split by seller'),
        purpose: both(
          'يرى المشتري ما سيصله من كل بائع وشحنه، قبل دفعة واحدة للجميع.',
          'Shows the buyer what each seller will send and its shipping, before one payment for all.'
        ),
        sections: both(
          [
            'مجموعة لكل بائع: اسمه، قطعه، شحنه وموعد وصوله',
            'القطعة: الصورة، العنوان، الخيار، الكمية، السعر، حذف، «احفظ لاحقًا»',
            '«باقي لك … للشحن المجاني من هذا البائع» إن كان له حدّ',
            'المجموع: قطع كل البائعين، شحن كل بائع، الإجمالي',
            'سطر حماية المشتري',
            '«إتمام الطلب»'
          ],
          [
            'A group per seller: their name, their pieces, their shipping and delivery date',
            'A piece: picture, title, option, quantity, price, remove, «Save for later»',
            '«… more for free shipping from this seller» when the seller has a threshold',
            'Totals: all sellers’ pieces, each seller’s shipping, the total',
            'The buyer protection line',
            '«Checkout»'
          ]
        ),
        states: both(
          [
            ['فارغة', 'رسالة الفراغ مع «تصفّح العروض».'],
            ['تغيّر شيء', 'تغيّر سعر قطعة أو نقصت كميتها: يُعلَّم سطرها ويتحدّث المجموع مع رسالة.'],
            ['حذف', 'رسالة «حُذفت القطعة» مع «تراجع» لبضع ثوانٍ.']
          ],
          [
            ['Empty', 'The empty message with «Browse listings».'],
            [
              'Something changed',
              'A piece’s price changed or its quantity ran short: its line is marked and the totals update, with a message.'
            ],
            ['Removed', 'A «Piece removed» message with «Undo» for a few seconds.']
          ]
        ),
        acceptance: both(
          [
            'تغيير الكمية يحدّث مجموعة البائع والإجمالي فورًا.',
            'شحن البائع يُحسب مرة واحدة لكل قطعه في الطلب، لا لكل قطعة.'
          ],
          [
            'Changing a quantity updates that seller’s group and the total at once.',
            'A seller’s shipping is counted once for all their pieces in the order, not once per piece.'
          ]
        )
      }),
      screen('checkout', {
        required: true,
        preview: 'store',
        variants: { element: 'commerce', part: 'checkout', values: CHECKOUT },
        name: both('إتمام الطلب والدفع', 'Checkout and payment'),
        purpose: both(
          'دفعة واحدة لكل البائعين، ثم رقم طلب لكل بائع.',
          'One payment for all the sellers, then an order number per seller.'
        ),
        sections: both(
          [
            'العنوان: الاسم، الجوال، المدينة، الحي، الشارع، العنوان الوطني المختصر',
            'الشحن لكل بائع مع يوم الوصول',
            'الدفع: مدى، فيزا، ماستركارد، Apple Pay، STC Pay، والتقسيط (تابي أو تمارا) حسب الهوية',
            'الملخص مقسّمًا حسب البائع',
            'سطر «يُحفظ المبلغ لدى المنصة حتى تستلم»',
            '«ادفع»'
          ],
          [
            'Address: name, mobile, city, district, street, short national address',
            'Shipping per seller, with the arrival day',
            'Payment: mada, Visa, Mastercard, Apple Pay, STC Pay, and instalments (Tabby or Tamara) as the identity says',
            'The summary split by seller',
            'A «The platform holds the money until you receive» line',
            '«Pay»'
          ]
        ),
        states: both(
          [
            ['جارٍ الدفع', 'الزر مشغول، ولا يُخصم المبلغ مرتين.'],
            ['رُفض الدفع', 'رسالة واضحة، والبيانات باقية لإعادة المحاولة.'],
            ['تم', 'شاشة شكر واحدة فيها رقم طلب لكل بائع و«تتبّع الطلبات».']
          ],
          [
            ['Paying', 'The key is busy, and the amount is never charged twice.'],
            ['Payment declined', 'A clear message; what was typed stays for another try.'],
            ['Placed', 'One thank-you screen with an order number per seller and «Track orders».']
          ]
        ),
        acceptance: both(
          [
            'الضغط مرتين على «ادفع» يخصم مرة واحدة وينشئ طلبًا واحدًا لكل بائع.',
            'بعد الدفع يرى كل بائع طلبه هو فقط: لا قطع البائعين الآخرين ولا بيانات دفع المشتري.'
          ],
          [
            'Pressing «Pay» twice charges once and makes one order per seller.',
            'After paying, each seller sees only their own order: not the other sellers’ pieces, nor the buyer’s payment details.'
          ]
        )
      }),
      screen('orders', {
        required: true,
        preview: 'store',
        name: both('طلباتي من كل بائع', 'My orders, per seller'),
        purpose: both(
          'يتابع المشتري طلب كل بائع على حدة، ويؤكد الاستلام أو يبلغ عن مشكلة.',
          'The buyer follows each seller’s order on its own, and confirms receipt or reports a problem.'
        ),
        sections: both(
          [
            'قائمة الطلبات: الرقم، التاريخ، البائع، المبلغ، الحالة',
            'مراحل الطلب: دُفع، قبله البائع، شُحن برقم تتبّع، وصل، اكتمل',
            '«استلمت الطلب» يحوّل المبلغ إلى البائع',
            '«مراسلة البائع» و«الإبلاغ عن مشكلة» (يفتح نزاعًا)',
            'تقييم البائع بعد الاستلام',
            'فاتورة البائع: ضريبية مبسطة برمز QR إن كان مسجّلًا في الضريبة، وإلا إيصال'
          ],
          [
            'The orders list: number, date, seller, amount, status',
            'Order steps: paid, accepted by the seller, shipped with a tracking number, delivered, completed',
            '«I received it» sends the money to the seller',
            '«Message seller» and «Report a problem» (opens a dispute)',
            'Rating the seller after receipt',
            'The seller’s invoice: a simplified tax invoice with a QR mark if VAT-registered, else a receipt'
          ]
        ),
        states: both(
          [
            ['لا طلبات', 'رسالة الفراغ مع «تصفّح العروض».'],
            ['تأخّر الشحن', 'لم يشحن البائع في مهلته: زر «إلغاء واسترداد المبلغ».'],
            ['اكتمل تلقائيًا', 'نص «اكتمل في … لعدم الإبلاغ عن مشكلة».']
          ],
          [
            ['No orders', 'The empty message with «Browse listings».'],
            ['Late shipping', 'The seller did not ship in time: a «Cancel and refund» key.'],
            ['Completed automatically', 'A «Completed on … since no problem was reported» line.']
          ]
        ),
        acceptance: both(
          [
            'كل حالة لها لون حالة من الهوية ونص، لا لون وحده.',
            'الشاشة تذكر متى تنتهي مهلة الإبلاغ، ويختفي «الإبلاغ عن مشكلة» بعدها.'
          ],
          [
            'Each status has a status colour from the identity and a word, never colour alone.',
            'The screen says when the time to report ends, and «Report a problem» is gone after it.'
          ]
        )
      }),
      screen('dispute', {
        name: both('النزاع وحماية المشتري', 'Dispute and buyer protection'),
        purpose: both(
          'تحلّ مشكلة طلب بين المشتري والبائع، وتفصل المنصة إن لم يتفقا.',
          'Settles a problem with an order between buyer and seller, and the platform decides if they do not agree.'
        ),
        sections: both(
          [
            'السبب: لم يصل، مختلف عن الوصف، تالف، ناقص',
            'الوصف والصور (حتى 6 صور)',
            'المطلوب: إرجاع واسترداد، استرداد جزئي، استبدال',
            'الخط الزمني: فُتح، ردّ البائع، تدخّلت المنصة، صدر القرار',
            'مهلة رد البائع بعدّاد (3 أيام مثلًا)',
            'رسائل النزاع بين الطرفين والمنصة',
            'القرار ومبلغ الاسترداد وموعده'
          ],
          [
            'Reason: not arrived, not as described, damaged, pieces missing',
            'Description and pictures (up to 6)',
            'Wanted: return and refund, partial refund, replacement',
            'Timeline: opened, the seller answered, the platform stepped in, decided',
            'The seller’s answer deadline with a countdown (3 days, for example)',
            'The dispute’s messages between the two sides and the platform',
            'The decision, the refund amount and its date'
          ]
        ),
        states: both(
          [
            ['بانتظار البائع', 'العدّاد ظاهر، ويمكن للمشتري إضافة صور أو إغلاق النزاع.'],
            ['عند المنصة', 'لم يتفق الطرفان أو انتهت المهلة: «يراجع فريق المنصة طلبك» مع موعد القرار.'],
            ['أُغلق', 'القرار ظاهر، والاسترداد يذكر طريقة الدفع التي يعود إليها المبلغ.']
          ],
          [
            ['Waiting for the seller', 'The countdown shows; the buyer can add pictures or close the dispute.'],
            [
              'With the platform',
              'The sides did not agree or the time ran out: «The platform team is reviewing it», with the decision date.'
            ],
            ['Closed', 'The decision shows; a refund names the payment method the money goes back to.']
          ]
        ),
        acceptance: both(
          [
            'ما دام النزاع مفتوحًا لا يُحوَّل مبلغ الطلب إلى البائع.',
            'نزاع واحد لكل طلب بائع؛ «الإبلاغ عن مشكلة» يفتح النزاع القائم بدل نزاع جديد.'
          ],
          [
            'While a dispute is open, the order’s money is not paid to the seller.',
            'One dispute per seller’s order; «Report a problem» opens the existing dispute instead of a new one.'
          ]
        )
      }),
      screen('messages', {
        name: both('الرسائل', 'Messages'),
        purpose: both(
          'يسأل المشتري البائع قبل الشراء وبعده داخل المنصة، فتبقى المحادثة دليلًا عند النزاع.',
          'The buyer asks the seller before and after buying inside the platform, so the conversation stays as evidence in a dispute.'
        ),
        sections: both(
          [
            'قائمة المحادثات: الطرف الآخر، العرض أو الطلب، آخر رسالة، غير المقروء',
            'رأس المحادثة: صورة العرض وسعره، أو رقم الطلب',
            'الرسائل والصور',
            'ردود سريعة للبائع («نعم، متوفر»، «يُشحن غدًا»)',
            'تنبيه أمان عند كتابة رقم جوال أو رابط دفع خارجي',
            '«حظر» و«إبلاغ»'
          ],
          [
            'The conversations list: the other side, the listing or order, last message, unread',
            'The conversation header: the listing’s picture and price, or the order number',
            'Messages and pictures',
            'Quick replies for the seller («Yes, available», «Ships tomorrow»)',
            'A safety notice when a mobile number or an outside payment link is typed',
            '«Block» and «Report»'
          ]
        ),
        states: both(
          [
            ['فارغة', 'رسالة الفراغ تشرح «اسأل البائع» في صفحة العرض.'],
            ['لم تُرسل', 'دون اتصال: الرسالة تبقى بعلامة «لم تُرسل، اضغط لإعادة المحاولة».'],
            ['محظور', 'حقل الكتابة مقفل مع «ألغِ الحظر».']
          ],
          [
            ['Empty', 'The empty message explains «Ask the seller» on a listing page.'],
            ['Not sent', 'Offline: the message stays, marked «Not sent, tap to retry».'],
            ['Blocked', 'The typing field is locked, with «Unblock».']
          ]
        ),
        acceptance: both(
          [
            'رسالة فيها رابط دفع خارجي تُظهر تنبيهًا بأن حماية المشتري لا تشمله.',
            'عدد غير المقروء في التنقّل يساوي عدد المحادثات غير المقروءة في القائمة.'
          ],
          [
            'A message with an outside payment link shows a warning that buyer protection does not cover it.',
            'The unread count in the navigation equals the unread conversations in the list.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل المشتري أو البائع أو ينشئ حسابًا دون أن يضيع ما في سلته.',
          'The buyer or seller signs in or signs up without losing their cart.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط)',
            'إنشاء حساب بالاسم والجوال',
            'نسيت كلمة المرور',
            'الدخول بنفاذ أو Google أو Apple إن اختيرت'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or a link)',
            'Sign up with a name and a mobile number',
            'Forgot password',
            'Nafath, Google or Apple if chosen'
          ]
        ),
        states: both(
          [
            ['خطأ', 'رسالة واحدة لا تكشف أيهما الخطأ: الحساب أم كلمة المرور.'],
            ['رمز التحقق', 'ستة مربعات، ولصق الرمز يملؤها، وإعادة الإرسال بعد عدّاد.']
          ],
          [
            ['Error', 'One message that does not say which was wrong: the account or the password.'],
            ['Code', 'Six boxes; pasting fills them; resend after a countdown.']
          ]
        ),
        acceptance: both(
          [
            'بعد الدخول يعود المستخدم إلى الصفحة التي كان فيها، وسلته كما هي.',
            'الحساب الجديد يشتري فورًا، ولا ينشر عرضًا قبل أن يُوثَّق بائعًا.'
          ],
          [
            'After signing in the user returns to the page they were on, with the cart as it was.',
            'A new account can buy at once, but cannot publish a listing before it is verified as a seller.'
          ]
        )
      }),
      screen('sellerOnboarding', {
        name: both('الانضمام بائعًا والتوثيق', 'Becoming a seller and verification'),
        purpose: both(
          'يفتح البائع متجره بعد التحقق منه، ليثق به المشتري.',
          'The seller opens their shop after being verified, so buyers can trust them.'
        ),
        sections: both(
          [
            'المتجر: الاسم بالعربية والإنجليزية، الشعار، المدينة، الأقسام',
            'نوع البائع: منشأة بسجل تجاري أو فرد بوثيقة العمل الحر، ورقمها',
            'التحقق من هوية صاحب المتجر بنفاذ',
            'الآيبان باسم صاحب السجل أو الوثيقة نفسه',
            'الرقم الضريبي إن كان مسجّلًا في الضريبة',
            'العنوان الوطني لمكان الشحن',
            'العمولة والشروط بكلام واضح، وقبولها',
            'حالة الطلب: قيد المراجعة، مقبول، ناقص (مع ما ينقص)'
          ],
          [
            'The shop: name in Arabic and English, logo, city, categories',
            'Seller type: a business with a commercial registration or an individual with a freelance document, and its number',
            'Verifying the shop owner’s identity with Nafath',
            'The IBAN, in the same name as the registration or the document',
            'The VAT number if VAT-registered',
            'The national address to ship from',
            'The commission and the terms in plain words, and accepting them',
            'The application’s status: under review, approved, incomplete (with what is missing)'
          ]
        ),
        states: both(
          [
            ['قيد المراجعة', 'نص «نراجع طلبك خلال يومي عمل»، ويمكن تجهيز العروض مسودات.'],
            ['ناقص', 'يُذكر ما ينقص بالضبط عند خطوته، وما أُدخل يبقى.'],
            ['محفوظ', 'الخروج في منتصف الخطوات يحفظ التقدّم ويعود إليه.']
          ],
          [
            [
              'Under review',
              'A «We review your application within two working days» line; listings can be prepared as drafts.'
            ],
            ['Incomplete', 'Exactly what is missing is named at its step, and what was entered stays.'],
            ['Saved', 'Leaving halfway keeps the progress and comes back to it.']
          ]
        ),
        acceptance: both(
          [
            'الآيبان يُقبل بصيغة SA ثم 22 رقمًا فقط، ويُرفض إن خالف اسمه اسم السجل أو الوثيقة.',
            'لا يُنشر أي عرض للبائع قبل قبول توثيقه.'
          ],
          [
            'The IBAN is accepted only as SA and 22 digits, and refused if its name differs from the registration’s or the document’s.',
            'None of the seller’s listings is published before the verification is approved.'
          ]
        )
      }),
      screen('overview', {
        required: true,
        preview: 'dashboard',
        name: both('مركز البائع: الطلبات والعروض والمستحقات', 'Seller centre: orders, listings and payouts'),
        purpose: both(
          'يدير البائع متجره من مكان واحد: ما يشحنه اليوم، وما يعرضه، وما سيستلمه.',
          'The seller runs their shop from one place: what to ship today, what is listed, and what they will be paid.'
        ),
        sections: both(
          [
            'أرقام الفترة: المبيعات، الطلبات المنتظرة الشحن، التقييم، الرصيد القادم',
            'طلبات للشحن: قبول، إدخال رقم التتبّع، مهلة الشحن',
            'العروض: إضافة وتعديل وإيقاف مؤقت، والحالة (مسودة، قيد المراجعة، منشور، مرفوض مع السبب)',
            'نموذج العرض: الصور، العنوان، القسم، الحالة، السعر، الكمية، الشحن، ومعاينة «ستستلم» بعد العمولة',
            'المستحقات: الرصيد المحفوظ والمتاح، العمولة، ضريبة 15% على العمولة، موعد التحويل إلى الآيبان، كشف الحساب',
            'الرسائل والنزاعات المنتظرة الرد مع مهلها',
            '«وضع الإجازة» يوقف البيع مؤقتًا'
          ],
          [
            'The period’s numbers: sales, orders waiting to ship, rating, coming balance',
            'Orders to ship: accept, enter the tracking number, the shipping deadline',
            'Listings: add, edit, pause; status (draft, under review, live, rejected with the reason)',
            'The listing form: pictures, title, category, condition, price, quantity, shipping, and a «You receive» preview after commission',
            'Payouts: held and available balance, commission, 15% VAT on the commission, the transfer date to the IBAN, the statement',
            'Messages and disputes waiting for an answer, with their deadlines',
            '«Holiday mode» pauses selling'
          ]
        ),
        states: both(
          [
            ['غير موثّق', 'المركز يعرض خطوات الانضمام الناقصة فقط.'],
            ['لا مبيعات بعد', 'رسالة الفراغ مع «أضف أول عرض».'],
            ['مهلة تقترب', 'طلب لم يُشحن وبقي على مهلته أقل من يوم: يُعلَّم بلون التحذير ونص.']
          ],
          [
            ['Not verified', 'The centre shows only the onboarding steps still missing.'],
            ['No sales yet', 'The empty message with «Add your first listing».'],
            [
              'Deadline near',
              'An order not shipped with under a day left is marked with the warning colour and a word.'
            ]
          ]
        ),
        acceptance: both(
          [
            '«ستستلم» = السعر − العمولة − ضريبة العمولة، ويطابق ما في كشف الحساب.',
            'الطلب المشحون لا يُقبل دون رقم تتبّع أو تأكيد تسليم باليد.'
          ],
          [
            '«You receive» = price − commission − VAT on the commission, and matches the statement.',
            'An order is not marked shipped without a tracking number or a hand-delivery confirmation.'
          ]
        )
      })
    ],
    features: [
      [
        'buyerProtection',
        true,
        both('حماية المشتري', 'Buyer protection'),
        both(
          'تحفظ المنصة المبلغ وتحوّله للبائع بعد تأكيد الاستلام أو بعد 7 أيام من الوصول دون بلاغ، وفي هذه المدة يفتح المشتري نزاعًا.',
          'The platform holds the money and pays the seller after receipt is confirmed, or 7 days after delivery with no report; within that time the buyer can open a dispute.'
        )
      ],
      [
        'sellerVerification',
        true,
        both('توثيق البائعين', 'Seller verification'),
        both(
          'سجل تجاري أو وثيقة عمل حر، وهوية صاحب المتجر بنفاذ، وآيبان بالاسم نفسه؛ وشارة «موثّق» بعد القبول.',
          'A commercial registration or a freelance document, the owner’s identity through Nafath, and an IBAN in the same name; a «Verified» badge once approved.'
        )
      ],
      [
        'messaging',
        true,
        both('المراسلة بين المشتري والبائع', 'Buyer–seller messaging'),
        both(
          'محادثة مربوطة بعرض أو طلب، مع الصور، والحظر والإبلاغ، وتنبيه عند رقم جوال أو رابط دفع خارجي.',
          'A conversation tied to a listing or an order, with pictures, blocking and reporting, and a warning on a mobile number or an outside payment link.'
        )
      ],
      [
        'sellerReviews',
        true,
        both('تقييم البائعين', 'Seller reviews'),
        both(
          'نجوم من 1 إلى 5 ونص، مرة لكل طلب بعد الاستلام، وللبائع رد واحد ظاهر؛ لا يُحذف تقييم إلا بقرار المنصة.',
          'Stars 1 to 5 and a text, once per order after receipt, with one visible reply from the seller; a review is removed only by the platform’s decision.'
        )
      ],
      [
        'commission',
        true,
        both('عمولة المنصة', 'Platform commission'),
        both(
          'نسبة لكل قسم تُخصم من سعر البيع وعليها ضريبة 15%، ويرى البائع صافي ما يستلمه قبل النشر، وتصدر المنصة له فاتورة العمولة.',
          'A percentage per category taken from the sale price, with 15% VAT on it; the seller sees the net amount before publishing, and the platform issues the commission’s tax invoice.'
        )
      ],
      [
        'payouts',
        true,
        both('تحويل المستحقات', 'Payouts'),
        both(
          'تحويل أسبوعي إلى آيبان البائع للمبالغ التي انتهت مدة حمايتها، مع كشف لكل تحويل.',
          'A weekly transfer to the seller’s IBAN of the amounts whose protection time has ended, with a statement for each transfer.'
        )
      ],
      [
        'sellerShipping',
        true,
        both('شحن كل بائع', 'Shipping per seller'),
        both(
          'كل بائع يحدد طرق شحنه ومدة تجهيزه وحدّ الشحن المجاني، ويُحسب الشحن مرة لكل بائع في الطلب.',
          'Each seller sets their shipping methods, handling time and free-shipping threshold; shipping is counted once per seller in an order.'
        )
      ],
      [
        'follow',
        false,
        both('متابعة البائعين وحفظ العروض', 'Following sellers and saving listings'),
        both(
          'زر «تابع» على متجر البائع وقلب على العرض، ويُبلَّغ المتابع بعروض البائع الجديدة.',
          'A «Follow» key on the seller’s shop and a heart on a listing; followers hear about the seller’s new listings.'
        )
      ],
      [
        'offers',
        false,
        both('عرض سعر', 'Make an offer'),
        both(
          'يقترح المشتري سعرًا أقل، فيقبله البائع أو يرفضه أو يرد بسعر آخر خلال 48 ساعة، والعرض المقبول يُضاف إلى السلة بسعره.',
          'The buyer proposes a lower price; the seller accepts, declines or counters within 48 hours, and an accepted offer goes to the cart at its price.'
        )
      ]
    ],
    data: [
      [
        'sellers',
        null,
        both('البائعون', 'Sellers'),
        both(
          'اسم المتجر بالعربية والإنجليزية، الشعار، النوع (منشأة أو فرد)، رقم السجل التجاري أو وثيقة العمل الحر، نتيجة التحقق بنفاذ، الآيبان (يُعرض آخر 4 أرقام فقط)، الرقم الضريبي، المدينة، العنوان الوطني، حالة التوثيق، التقييم، مدة الرد، وضع الإجازة',
          'Shop name in Arabic and English, logo, type (business or individual), commercial registration or freelance document number, the Nafath check result, IBAN (only its last 4 digits shown), VAT number, city, national address, verification status, rating, response time, holiday mode'
        )
      ],
      [
        'listings',
        null,
        both('العروض', 'Listings'),
        both(
          'البائع، العنوان بالعربية والإنجليزية، الوصف، القسم، الحالة (جديد أو مستعمل)، السعر، الكمية، الخيارات، الصور، طرق الشحن، الحالة (مسودة، قيد المراجعة، منشور، موقوف، مرفوض مع السبب)، إعلان مدفوع أم لا',
          'Seller, title in Arabic and English, description, category, condition (new or used), price, quantity, options, pictures, shipping methods, status (draft, under review, live, paused, rejected with the reason), sponsored or not'
        )
      ],
      [
        'orders',
        null,
        both('الطلبات', 'Orders'),
        both(
          'دفعة المشتري (المبلغ، الطريقة، الحالة) وتحتها طلب لكل بائع: الرقم، المشتري، البائع، القطع، الشحن ورقم التتبّع، المجموع، الضريبة، العمولة، الحالة (دُفع، مقبول، شُحن، وصل، اكتمل، ملغى، في نزاع)، موعد تحويل المبلغ للبائع، التواريخ',
          'The buyer’s payment (amount, method, status) with an order per seller under it: number, buyer, seller, pieces, shipping and tracking number, subtotal, VAT, commission, status (paid, accepted, shipped, delivered, completed, cancelled, in dispute), the date the money goes to the seller, dates'
        )
      ],
      [
        'messages',
        'messaging',
        both('المحادثات', 'Conversations'),
        both(
          'المشتري، البائع، العرض أو الطلب، الرسائل (المرسل، النص، الصور، الوقت، مقروءة)، محظورة، مبلَّغ عنها',
          'Buyer, seller, the listing or order, messages (sender, text, pictures, time, read), blocked, reported'
        )
      ],
      [
        'reviews',
        'sellerReviews',
        both('تقييمات البائعين', 'Seller reviews'),
        both(
          'الطلب، البائع، المشتري، النجوم، النص، رد البائع، التاريخ، مخفي بقرار المنصة',
          'Order, seller, buyer, stars, text, the seller’s reply, date, hidden by the platform'
        )
      ],
      [
        'disputes',
        'buyerProtection',
        both('النزاعات', 'Disputes'),
        both(
          'طلب البائع، السبب، الوصف، الصور، المطلوب، رد البائع، المهلة، القرار، مبلغ الاسترداد، الحالة (بانتظار البائع، عند المنصة، مغلق)، التواريخ',
          'The seller’s order, reason, description, pictures, what is wanted, the seller’s answer, deadline, decision, refund amount, status (waiting for the seller, with the platform, closed), dates'
        )
      ],
      [
        'payouts',
        'payouts',
        both('التحويلات', 'Payouts'),
        both(
          'البائع، الفترة، المبيعات، العمولة، ضريبة العمولة، المستردّات، الصافي، آخر 4 أرقام من الآيبان، الحالة (مجدول، حُوّل، فشل)، التاريخ',
          'Seller, period, sales, commission, VAT on the commission, refunds, net, last 4 digits of the IBAN, status (scheduled, sent, failed), date'
        )
      ]
    ],
    nav: both(
      [
        'في الموقع: الرأس في كل صفحات المشتري (الشعار، البحث، الأقسام، الرسائل، الحساب، السلة). في التطبيق: شريط سفلي (الرئيسية، البحث، الرسائل، طلباتي، الحساب) والسلة في الأعلى.',
        'المسار الرئيسي: الرئيسية ← العروض ← صفحة العرض ← السلة ← إتمام الطلب ← طلباتي.',
        'الرسائل من «اسأل البائع» في صفحة العرض و«مراسلة البائع» في الطلب، والنزاع من «الإبلاغ عن مشكلة» في الطلب.',
        'مركز البائع من قائمة الحساب «متجري»؛ قبل التوثيق يفتح خطوات الانضمام. الحساب نفسه يشتري ويبيع.'
      ],
      [
        'On the website: the header on every buyer page (logo, search, categories, messages, account, cart). In the app: a bottom bar (home, search, messages, my orders, account) with the cart at the top.',
        'The main path: home → listings → listing page → cart → checkout → my orders.',
        'Messages from «Ask the seller» on a listing and «Message seller» on an order; a dispute from «Report a problem» on an order.',
        'The seller centre from the account menu’s «My shop»; before verification it opens the onboarding steps. The same account buys and sells.'
      ]
    ),
    copy: [
      [
        'emptyCart',
        null,
        both(
          'سلتك فارغة. ابحث عمّا تريد بين عروض البائعين.',
          'Your cart is empty. Search the sellers’ listings for what you want.'
        )
      ],
      [
        'emptySearch',
        null,
        both(
          'لا عروض لـ «{q}». جرّب كلمة أقصر أو امسح التصفية.',
          'No listings for «{q}». Try a shorter word or clear the filters.'
        )
      ],
      ['emptyOrders', null, both('لا طلبات بعد.', 'No orders yet.')],
      ['added', null, both('أُضيف إلى السلة مع طلب {seller}.', 'Added to the cart with {seller}’s order.')],
      ['removed', null, both('حُذفت القطعة من السلة.', 'Piece removed from the cart.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'priceChanged',
        null,
        both(
          'تغيّر سعر قطعة أو كميتها المتاحة. راجع السلة قبل الدفع.',
          'A piece’s price or available quantity changed. Check the cart before paying.'
        )
      ],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع. تأكد من بيانات البطاقة أو جرّب طريقة أخرى.',
          'The payment did not go through. Check the card details or try another way.'
        )
      ],
      [
        'placed',
        null,
        both(
          'شكرًا يا {name}، تم الدفع. لكل بائع رقم طلب تجده في «طلباتي».',
          'Thank you, {name}, payment done. Each seller’s order has its number in «My orders».'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ],
      [
        'received',
        'buyerProtection',
        both('أكّدتَ الاستلام، وسيُحوَّل المبلغ إلى البائع.', 'You confirmed receipt; the money will go to the seller.')
      ],
      [
        'disputeOpened',
        'buyerProtection',
        both(
          'فُتح النزاع رقم {n}. للبائع مهلة حتى {date} للرد، والمبلغ محفوظ حتى القرار.',
          'Dispute {n} is open. The seller has until {date} to answer, and the money is held until the decision.'
        )
      ],
      [
        'emptyMessages',
        'messaging',
        both('لا رسائل بعد. اضغط «اسأل البائع» في أي عرض.', 'No messages yet. Tap «Ask the seller» on any listing.')
      ],
      [
        'outsidePay',
        'messaging',
        both(
          'لا تدفع خارج المنصة. الدفع الخارجي لا تشمله حماية المشتري.',
          'Do not pay outside the platform. Outside payments are not covered by buyer protection.'
        )
      ],
      [
        'underReview',
        'sellerVerification',
        both(
          'طلبك قيد المراجعة، ونبلغك خلال يومي عمل.',
          'Your application is under review; we will tell you within two working days.'
        )
      ],
      [
        'badIban',
        'payouts',
        both(
          'اكتب الآيبان بصيغة SA ثم 22 رقمًا، وباسم صاحب المتجر.',
          'Enter the IBAN as SA followed by 22 digits, in the shop owner’s name.'
        )
      ],
      [
        'youReceive',
        'commission',
        both('ستستلم {amount} بعد العمولة وضريبتها.', 'You receive {amount} after the commission and its VAT.')
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'messages+dispute': [['nav 2'], ['orders s3']],
        messages: [
          ['nav 0', ', messages', ''],
          ['home s0', ', messages', ''],
          [
            'nav 2',
            'Messages from «Ask the seller» on a listing and «Message seller» on an order; a dispute',
            'A dispute opens'
          ],
          ['product s3', ', «Buy now» and «Ask the seller»', ' and «Buy now»'],
          ['orders s3', '«Message seller» and ', ''],
          ['copy emptyMessages'],
          ['copy outsidePay']
        ],
        dispute: [
          ['nav 2', '; a dispute from «Report a problem» on an order', ''],
          ['orders s3', ' and «Report a problem» (opens a dispute)', ''],
          ['orders a1'],
          ['copy disputeOpened']
        ],
        sellerOnboarding: [['nav 3', '; before verification it opens the onboarding steps', ''], ['home s7']]
      }
    }
  };
});

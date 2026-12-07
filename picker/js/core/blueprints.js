/*
 * Project blueprints (catalog plan, phase 1, 2026-12-07): what a kind of project is made of, beyond its look. Builds
 * from the look-only pack carried the colors and fonts exactly, then invented the screens, the features and the
 * data. A blueprint names them: the users, the screens (each with its purpose, sections, states and acceptance
 * criteria), the features, what is stored, the navigation and ready texts in Arabic and English. The user keeps or
 * drops screens and features in the «Screens» panel; a screen's alternatives are parts of the identity that the
 * preview already draws (the store and payment, the account screens), so the files and the preview agree.
 * Browser: window.Hawiya.blueprints; Node: require.
 *
 *   list()                      -> the blueprints, in order
 *   get(id)                     -> a blueprint or null
 *   forType(type)               -> the blueprints offered for a project type (an empty list for the others)
 *   defaults(id)                -> { domain, screens, features }: every screen and the features that start on
 *   normalize(choice)           -> the choice with known ids only, in the blueprint's order, required screens kept;
 *                                  null when it names no known blueprint
 *   variantOf(screen, ext)      -> the value of the identity part a screen's alternatives set, or null
 *   contract(ext, lang)         -> the chosen screens and features written out for the pack (describe.js and
 *                                  generate.js), or null when the identity has no blueprint
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) module.exports = factory();
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.blueprints = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  function both(ar, en) {
    return { ar: ar, en: en };
  }

  // The commerce and account values the alternatives set, with their names (the gallery's words for them).
  var CARD = [
    ['classic', both('بطاقة كلاسيكية: الصورة ثم الاسم والسعر', 'Classic card: picture, then name and price')],
    ['minimal', both('بلا إطار: الصورة والنص فقط', 'Frameless: picture and text only')],
    ['overlay', both('الاسم والسعر فوق الصورة', 'Name and price over the picture')],
    ['list', both('صفوف: صورة صغيرة وتفاصيل بجانبها', 'Rows: a small picture with details beside it')]
  ];
  var CART = [
    ['drawer', both('درج جانبي فوق الصفحة', 'A side drawer over the page')],
    ['page', both('صفحة خاصة بالسلة', 'A cart page of its own')]
  ];
  var CHECKOUT = [
    ['steps', both('بالخطوات: العنوان، الشحن، الدفع، المراجعة', 'In steps: address, shipping, payment, review')],
    ['one-page', both('صفحة واحدة بزر واحد', 'One page with one key')]
  ];
  var INVOICE = [
    ['simple', both('إيصال بسيط', 'A simple receipt')],
    ['vat', both('فاتورة ضريبية مبسطة برمز QR', 'A simplified tax invoice with a QR mark')]
  ];
  var ACCOUNT = [
    ['card', both('بطاقة في المنتصف', 'A centered card')],
    ['split', both('نصفان: هوية ونموذج', 'Split: brand and form')],
    ['plain', both('صفحة بسيطة', 'A plain page')],
    ['phone', both('بالجوال ورمز التحقق', 'Phone number and a code')],
    ['steps', both('خطوة بخطوة', 'Step by step')]
  ];

  function screen(id, opts) {
    return {
      id: id,
      required: !!opts.required,
      preview: opts.preview || null,
      variants: opts.variants || null,
      name: opts.name,
      purpose: opts.purpose,
      sections: opts.sections,
      states: opts.states,
      acceptance: opts.acceptance
    };
  }

  var STORE = {
    id: 'store',
    types: ['website'],
    name: both('متجر إلكتروني', 'Online store'),
    summary: both(
      'متجر يبيع منتجات بأقسام، يتصفّحه الزائر ويشتري منه العميل، ويديره المدير من لوحة خاصة.',
      'A store that sells products in departments: visitors browse, customers buy, and the admin runs it from a dashboard of its own.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both('يتصفّح ويبحث ويضيف إلى السلة دون حساب.', 'Browses, searches and adds to the cart without an account.')
      ],
      [
        'customer',
        both('عميل', 'Customer'),
        both('يشتري، ويتابع طلباته وعناوينه ومفضلته.', 'Buys, and follows their orders, addresses and wishlist.')
      ],
      [
        'admin',
        both('مدير', 'Admin'),
        both('يدير المنتجات والطلبات والعملاء والكوبونات.', 'Manages products, orders, customers and coupons.')
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'store',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'تعرّف بالمتجر وتوصل الزائر إلى قسم أو منتج في نقرتين.',
          'Introduces the store and gets the visitor to a department or a product in two taps.'
        ),
        sections: both(
          [
            'الرأس: الشعار، الأقسام، البحث، الحساب، المفضلة، السلة',
            'شريط عروض متحرك يتوقف تحت المؤشر',
            'مزايا المتجر (الشحن، الإرجاع، الدفع)',
            'بطاقات الأقسام',
            'الأكثر مبيعًا مع إضافة سريعة',
            'عرض بوقت محدود بعدّاد',
            'آراء العملاء',
            'التذييل: الروابط وطرق الدفع واللغة والعملة'
          ],
          [
            'Header: logo, departments, search, account, wishlist, cart',
            'An offers slider that stops under the pointer',
            'The store’s promises (shipping, returns, payment)',
            'Department tiles',
            'Best sellers with quick add',
            'A limited-time offer with a countdown',
            'Customer reviews',
            'Footer: links, ways to pay, language and currency'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['بلا عروض', 'يختفي شريط العروض ويبدأ بالأقسام.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            ['No offers', 'The slider is left out and the page starts with the departments.']
          ]
        ),
        acceptance: both(
          [
            'من الرئيسية يصل الزائر إلى صفحة منتج في نقرتين.',
            'على جوال بعرض 375 لا تمرير أفقي، وقائمة الأقسام في درج.'
          ],
          [
            'From home a visitor reaches a product page in two taps.',
            'On a 375 px phone nothing scrolls sideways, and the departments sit in a drawer.'
          ]
        )
      }),
      screen('category', {
        required: true,
        preview: 'store',
        variants: { element: 'commerce', part: 'productCard', values: CARD },
        name: both('القسم وقائمة المنتجات', 'Department and product list'),
        purpose: both(
          'يجد فيه الزائر المنتج المناسب بالتصفية والترتيب.',
          'Where the visitor finds the right product by filtering and sorting.'
        ),
        sections: both(
          [
            'عنوان القسم وعدد المنتجات',
            'التصفية: السعر بمقبضين، اللون، المقاس، التقييم، المتوفر فقط',
            'شرائح التصفية المفعّلة مع «مسح الكل»',
            'الترتيب: الأحدث، الأقل سعرًا، الأعلى سعرًا، الأعلى تقييمًا',
            'شبكة المنتجات أو قائمة',
            '«عرض المزيد» بدل ترقيم الصفحات'
          ],
          [
            'Department title and product count',
            'Filters: price with two handles, colour, size, rating, in stock only',
            'Active filter chips with «Clear all»',
            'Sort: newest, lowest price, highest price, top rated',
            'Product grid or list',
            '«Load more» instead of page numbers'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل بمقاس البطاقة.'],
            ['لا نتائج', 'رسالة الفراغ مع زر «مسح التصفية».'],
            ['تحميل المزيد', 'هياكل أسفل القائمة والمنتجات الحالية باقية.']
          ],
          [
            ['Loading', 'Skeletons the size of the card.'],
            ['No results', 'The empty message with a «Clear filters» key.'],
            ['Loading more', 'Skeletons under the list; the products shown stay.']
          ]
        ),
        acceptance: both(
          [
            'تغيير أي تصفية يحدّث القائمة والعدد فورًا دون إعادة تحميل الصفحة.',
            'على الجوال تفتح التصفية في درج، ويعرض زرها عدد التصفيات المفعّلة.'
          ],
          [
            'Changing any filter updates the list and the count at once, without reloading the page.',
            'On a phone the filters open in a drawer, and their key shows how many are active.'
          ]
        )
      }),
      screen('search', {
        preview: 'store',
        name: both('البحث ونتائجه', 'Search and results'),
        purpose: both(
          'يصل الزائر إلى ما يريد بالكتابة، بالعربية أو الإنجليزية.',
          'Gets the visitor to what they want by typing, in Arabic or English.'
        ),
        sections: both(
          [
            'حقل البحث في الرأس',
            'اقتراحات أثناء الكتابة: أقسام ومنتجات، تعمل بالأسهم وEnter',
            'صفحة النتائج بتصفية القسم نفسها'
          ],
          [
            'The search field in the header',
            'Suggestions while typing: departments and products, with the arrow keys and Enter',
            'A results page with the department’s filters'
          ]
        ),
        states: both(
          [
            ['لا اقتراحات', 'سطر «لا نتائج لـ…» تحت الحقل.'],
            ['لا نتائج', 'رسالة الفراغ مع الأقسام الأكثر زيارة.']
          ],
          [
            ['No suggestions', 'A «No results for…» line under the field.'],
            ['No results', 'The empty message with the most visited departments.']
          ]
        ),
        acceptance: both(
          [
            'البحث لا يفرّق بين الهمزات (أ، إ، ا) ولا بين التاء المربوطة والهاء.',
            'Esc يغلق الاقتراحات ويعيد التركيز إلى الحقل.'
          ],
          [
            'Search ignores the hamza forms (أ، إ، ا) and taa marbuta versus haa.',
            'Esc closes the suggestions and keeps the focus in the field.'
          ]
        )
      }),
      screen('product', {
        required: true,
        preview: 'store',
        name: both('صفحة المنتج', 'Product page'),
        purpose: both(
          'تقنع بالشراء وتجعل الإضافة إلى السلة واضحة وآمنة.',
          'Makes the case to buy and makes adding to the cart clear and safe.'
        ),
        sections: both(
          [
            'معرض صور بمصغّرات وتكبير',
            'الاسم والسعر والسعر قبل الخصم والتقييم',
            'اللون والمقاس (المقاس النافد معطّل)',
            'الكمية و«أضف إلى السلة» و«المفضلة»',
            'موعد التوصيل حسب المدينة',
            'تبويبات: الوصف، المواصفات، المراجعات',
            '«يُشترى معًا» و«شاهدتَ مؤخرًا»'
          ],
          [
            'A picture gallery with thumbnails and zoom',
            'Name, price, price before the discount and rating',
            'Colour and size (a sold-out size is disabled)',
            'Quantity, «Add to cart» and «Wishlist»',
            'Delivery date by city',
            'Tabs: description, specifications, reviews',
            '«Bought together» and «Viewed lately»'
          ]
        ),
        states: both(
          [
            ['لم يُختر مقاس', '«أضف إلى السلة» يُظهر خطأ عند المقاس وينقل التركيز إليه.'],
            ['نفد المخزون', 'الزر معطّل ونص «نفد، نبلغك عند توفره».'],
            ['أضيف', 'رسالة قصيرة مع «عرض السلة» ويتحدّث عدد السلة.']
          ],
          [
            ['No size chosen', '«Add to cart» shows an error at the size and moves the focus to it.'],
            ['Out of stock', 'The key is disabled, with «Sold out, we will tell you when it is back».'],
            ['Added', 'A short message with «View cart», and the cart count updates.']
          ]
        ),
        acceptance: both(
          ['لا يُضاف منتج له مقاسات قبل اختيار المقاس.', 'السعر يظهر بالعملة المختارة وبالأرقام المختارة في الهوية.'],
          [
            'A product with sizes is never added before a size is chosen.',
            'The price shows in the chosen currency and the identity’s digits.'
          ]
        )
      }),
      screen('cart', {
        required: true,
        preview: 'store',
        variants: { element: 'commerce', part: 'cart', values: CART },
        name: both('السلة', 'Cart'),
        purpose: both(
          'يراجع فيها العميل ما اختاره ويعدّله قبل الدفع.',
          'Where the customer reviews and changes what they picked before paying.'
        ),
        sections: both(
          [
            'القطع: الصورة، الاسم، اللون والمقاس، الكمية، السعر، حذف',
            'شريط «باقي لك … للشحن المجاني»',
            'حقل الكوبون',
            'المجموع: قبل الخصم، الخصم، الشحن، الضريبة 15% مشمولة، الإجمالي',
            '«إتمام الطلب»'
          ],
          [
            'The pieces: picture, name, colour and size, quantity, price, remove',
            'A «… more for free shipping» bar',
            'The coupon field',
            'Totals: subtotal, discount, shipping, 15% VAT included, total',
            '«Checkout»'
          ]
        ),
        states: both(
          [
            ['فارغة', 'رسالة الفراغ مع «تسوّق الآن».'],
            ['حذف', 'رسالة «حُذفت القطعة» مع «تراجع» لبضع ثوانٍ.']
          ],
          [
            ['Empty', 'The empty message with «Shop now».'],
            ['Removed', 'A «Piece removed» message with «Undo» for a few seconds.']
          ]
        ),
        acceptance: both(
          ['تغيير الكمية يحدّث المجموع والضريبة فورًا.', 'الحذف يمكن التراجع عنه، والسلة تبقى بعد إعادة تحميل الصفحة.'],
          [
            'Changing a quantity updates the totals and the VAT at once.',
            'A removal can be undone, and the cart survives a page reload.'
          ]
        )
      }),
      screen('checkout', {
        required: true,
        preview: 'store',
        variants: { element: 'commerce', part: 'checkout', values: CHECKOUT },
        name: both('إتمام الطلب والدفع', 'Checkout and payment'),
        purpose: both(
          'يأخذ العنوان والشحن والدفع بأقل حقول وأوضح أخطاء.',
          'Takes the address, shipping and payment with the fewest fields and the clearest errors.'
        ),
        sections: both(
          [
            'العنوان: الاسم، الجوال، المدينة، الحي، الشارع',
            'طريقة الشحن مع يوم الوصول لكل طريقة',
            'الدفع: البطاقة (مدى، فيزا، ماستركارد)، المحافظ، الدفع عند الاستلام، التقسيط حسب الهوية',
            'ملخص الطلب ثابت بجانب النموذج (تحته على الجوال)',
            '«تأكيد الطلب»'
          ],
          [
            'Address: name, mobile, city, district, street',
            'Shipping method, with the arrival day of each',
            'Payment: card (mada, Visa, Mastercard), wallets, cash on delivery, instalments as the identity says',
            'The order summary beside the form (under it on a phone)',
            '«Place order»'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل وينتقل التركيز إلى أول خطأ.'],
            ['جارٍ الدفع', 'الزر مشغول ولا يُرسل الطلب مرتين.'],
            ['رُفض الدفع', 'رسالة واضحة والبيانات باقية لإعادة المحاولة.']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            ['Paying', 'The key is busy and the order is never sent twice.'],
            ['Payment declined', 'A clear message; what was typed stays for another try.']
          ]
        ),
        acceptance: both(
          ['رقم الجوال يُقبل بصيغة 05xxxxxxxx أو +9665xxxxxxxx.', 'الضغط مرتين على «تأكيد الطلب» يرسل طلبًا واحدًا.'],
          [
            'The mobile number is accepted as 05xxxxxxxx or +9665xxxxxxxx.',
            'Pressing «Place order» twice sends one order.'
          ]
        )
      }),
      screen('confirmation', {
        required: true,
        preview: 'store',
        variants: { element: 'commerce', part: 'invoice', values: INVOICE },
        name: both('تأكيد الطلب والفاتورة', 'Order confirmation and invoice'),
        purpose: both(
          'يطمئن العميل أن طلبه وصل، ويعطيه رقمه وفاتورته.',
          'Reassures the customer that the order went through, with its number and invoice.'
        ),
        sections: both(
          [
            'شكر باسم العميل ورقم الطلب',
            'المبلغ وموعد الوصول المتوقع',
            'الفاتورة: القطع، الشحن، الضريبة، الإجمالي',
            '«تتبّع الطلب» و«متابعة التسوّق»'
          ],
          [
            'Thanks by the customer’s name, and the order number',
            'The amount and the expected delivery',
            'The invoice: pieces, shipping, VAT, total',
            '«Track order» and «Keep shopping»'
          ]
        ),
        states: both(
          [['الفاتورة', 'تُفتح وتُطبع، وتبقى في «طلباتي».']],
          [['Invoice', 'Opens and prints, and stays in «My orders».']]
        ),
        acceptance: both(
          ['رقم الطلب يظهر ويُنسخ بنقرة.', 'الفاتورة الضريبية تذكر الرقم الضريبي للمتجر وضريبة 15%.'],
          [
            'The order number shows and copies with one tap.',
            'The tax invoice names the store’s VAT number and the 15% VAT.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل العميل أو ينشئ حسابًا دون أن يضيع ما في سلته.',
          'The customer signs in or signs up without losing their cart.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط)',
            'إنشاء حساب',
            'نسيت كلمة المرور',
            'الدخول بنفاذ أو Google أو Apple إن اختيرت'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or a link)',
            'Sign up',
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
          ['بعد الدخول يعود العميل إلى الصفحة التي كان فيها، وسلته كما هي.'],
          ['After signing in the customer returns to the page they were on, with the cart as it was.']
        )
      }),
      screen('orders', {
        preview: 'store',
        name: both('طلباتي وتتبّع الطلب', 'My orders and tracking'),
        purpose: both(
          'يعرف العميل أين طلبه دون أن يتصل بالمتجر.',
          'The customer knows where the order is without calling the store.'
        ),
        sections: both(
          [
            'قائمة الطلبات: الرقم، التاريخ، المبلغ، الحالة',
            'تتبّع برقم الطلب دون دخول',
            'مراحل الطلب: استُلم، يُجهَّز، شُحن، وصل',
            'الفاتورة وإعادة الطلب'
          ],
          [
            'The orders list: number, date, amount, status',
            'Tracking by order number without signing in',
            'Order steps: received, preparing, shipped, delivered',
            'The invoice and «Order again»'
          ]
        ),
        states: both(
          [
            ['لا طلبات', 'رسالة الفراغ مع «تسوّق الآن».'],
            ['رقم غير موجود', 'خطأ عند الحقل دون مسح ما كُتب.']
          ],
          [
            ['No orders', 'The empty message with «Shop now».'],
            ['Unknown number', 'An error at the field, keeping what was typed.']
          ]
        ),
        acceptance: both(
          ['كل حالة لها لون حالة من الهوية ونص، لا لون وحده.'],
          ['Each status has a status color from the identity and a word, never color alone.']
        )
      }),
      screen('wishlist', {
        preview: 'store',
        name: both('المفضلة', 'Wishlist'),
        purpose: both('يحفظ فيها العميل ما يريد شراءه لاحقًا.', 'Where the customer keeps what they want to buy later.'),
        sections: both(
          ['بطاقات المنتجات المحفوظة', '«أضف إلى السلة» و«إزالة» لكل بطاقة'],
          ['Cards of the saved products', '«Add to cart» and «Remove» on each card']
        ),
        states: both(
          [['فارغة', 'رسالة الفراغ مع شرح زر القلب.']],
          [['Empty', 'The empty message, explaining the heart key.']]
        ),
        acceptance: both(
          ['الحفظ يعمل للزائر أيضًا، وينتقل إلى حسابه حين يدخل.'],
          ['Saving works for visitors too, and moves to their account when they sign in.']
        )
      }),
      screen('admin', {
        name: both('لوحة المدير', 'Admin dashboard'),
        purpose: both(
          'يدير المدير المتجر من مكان واحد، بعيدًا عن واجهة العميل.',
          'The admin runs the store from one place, apart from the customer’s pages.'
        ),
        sections: both(
          [
            'أرقام اليوم: المبيعات، الطلبات الجديدة، المنتجات القليلة في المخزون',
            'جدول الطلبات بتصفية الحالة وتغييرها',
            'المنتجات: إضافة وتعديل وإخفاء، الصور والأسعار والمخزون',
            'العملاء وطلباتهم',
            'الكوبونات إن كانت مفعّلة'
          ],
          [
            'Today’s numbers: sales, new orders, products low in stock',
            'The orders table, with a status filter and status changes',
            'Products: add, edit, hide; pictures, prices and stock',
            'Customers and their orders',
            'Coupons, when the feature is on'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس مديرًا لا يرى اللوحة ولا رابطها.'],
            ['حفظ', 'رسالة نجاح قصيرة، وخطأ عند الحقل إن فشل.']
          ],
          [
            ['No access', 'Anyone who is not an admin sees neither the dashboard nor its link.'],
            ['Saving', 'A short success message, or an error at the field.']
          ]
        ),
        acceptance: both(
          ['تغيير حالة طلب يظهر للعميل في «طلباتي».'],
          ['Changing an order’s status shows to the customer in «My orders».']
        )
      })
    ],
    features: [
      [
        'coupon',
        true,
        both('كوبون خصم', 'Discount coupon'),
        both(
          'حقل كوبون في السلة، كوبون واحد في كل طلب، وخطأ واضح للكوبون المنتهي أو الخاطئ.',
          'A coupon field in the cart, one coupon per order, and a clear error for an expired or wrong code.'
        )
      ],
      [
        'reviews',
        true,
        both('التقييمات والمراجعات', 'Ratings and reviews'),
        both(
          'نجوم من 1 إلى 5 ونص، يكتبها من اشترى فقط، وتُنشر بعد موافقة المدير.',
          'Stars 1 to 5 and a text, written by buyers only, published after the admin approves.'
        )
      ],
      [
        'wishlist',
        true,
        both('المفضلة', 'Wishlist'),
        both('زر قلب على البطاقة وصفحة المنتج.', 'A heart key on the card and the product page.')
      ],
      [
        'tracking',
        true,
        both('تتبّع الطلب', 'Order tracking'),
        both(
          'مراحل الطلب في «طلباتي» وبرقم الطلب دون دخول.',
          'Order steps in «My orders», and by order number without signing in.'
        )
      ],
      [
        'guest',
        true,
        both('الشراء دون حساب', 'Guest checkout'),
        both(
          'يشتري الزائر بالجوال فقط، ويُعرض عليه إنشاء حساب بعد الطلب.',
          'A visitor buys with a mobile number only, and is offered an account after the order.'
        )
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
        'vat',
        true,
        both('ضريبة القيمة المضافة 15%', '15% VAT'),
        both(
          'الأسعار شاملة الضريبة، وسطر الضريبة في السلة والفاتورة.',
          'Prices include VAT, with a VAT line in the cart and the invoice.'
        )
      ],
      [
        'freeShipping',
        true,
        both('الشحن المجاني', 'Free shipping'),
        both('حدّ للشحن المجاني وشريط يقول كم بقي.', 'A free-shipping threshold, and a bar that says how much is left.')
      ],
      [
        'languages',
        true,
        both('العربية والإنجليزية والعملة', 'Arabic, English and currency'),
        both(
          'تبديل اللغة والعملة من التذييل، والأسعار تتغيّر في كل مكان.',
          'Language and currency switch from the footer; prices change everywhere.'
        )
      ],
      [
        'newsletter',
        false,
        both('النشرة البريدية', 'Newsletter'),
        both(
          'حقل بريد في الرئيسية والتذييل يكشف كود خصم بعد الاشتراك.',
          'An email field on home and in the footer that reveals a discount code once subscribed.'
        )
      ]
    ],
    data: [
      [
        'products',
        null,
        both('المنتجات', 'Products'),
        both(
          'الاسم بالعربية والإنجليزية، الوصف، السعر، السعر قبل الخصم، الصور، القسم، الألوان، المقاسات، المخزون لكل لون ومقاس، التقييم، ظاهر أو مخفي',
          'Name in Arabic and English, description, price, price before discount, pictures, department, colours, sizes, stock per colour and size, rating, shown or hidden'
        )
      ],
      [
        'departments',
        null,
        both('الأقسام', 'Departments'),
        both('الاسم بالعربية والإنجليزية، الصورة، الترتيب', 'Name in Arabic and English, picture, order')
      ],
      [
        'customers',
        null,
        both('العملاء', 'Customers'),
        both(
          'الاسم، الجوال، البريد (اختياري)، العناوين (المدينة، الحي، الشارع، العنوان الوطني)',
          'Name, mobile, email (optional), addresses (city, district, street, national address)'
        )
      ],
      [
        'orders',
        null,
        both('الطلبات', 'Orders'),
        both(
          'الرقم، العميل، القطع (المنتج، اللون، المقاس، الكمية، السعر)، الشحن، الدفع، قبل الخصم، الخصم، الشحن، الضريبة، الإجمالي، الحالة (جديد، يُجهَّز، شُحن، وصل، ملغى)، التواريخ',
          'Number, customer, pieces (product, colour, size, quantity, price), shipping, payment, subtotal, discount, shipping fee, VAT, total, status (new, preparing, shipped, delivered, cancelled), dates'
        )
      ],
      [
        'coupons',
        'coupon',
        both('الكوبونات', 'Coupons'),
        both(
          'الكود، نسبة أو مبلغ، تاريخ الانتهاء، عدد مرات الاستخدام',
          'Code, percent or amount, end date, number of uses'
        )
      ],
      [
        'reviews',
        'reviews',
        both('المراجعات', 'Reviews'),
        both('المنتج، العميل، النجوم، النص، التاريخ، موافَق عليها', 'Product, customer, stars, text, date, approved')
      ]
    ],
    nav: both(
      [
        'الرأس في كل صفحات العميل: الشعار (إلى الرئيسية)، الأقسام، البحث، الحساب، المفضلة، السلة.',
        'المسار الرئيسي: الرئيسية ← القسم ← المنتج ← السلة ← إتمام الطلب ← التأكيد ← طلباتي.',
        'الدخول من مفتاح الحساب، ويُطلب عند الدفع إلا إن كان الشراء دون حساب مفعّلًا.',
        'لوحة المدير منفصلة عن صفحات العميل، ولا تظهر إلا لمن دوره مدير.'
      ],
      [
        'The header on every customer page: logo (to home), departments, search, account, wishlist, cart.',
        'The main path: home → department → product → cart → checkout → confirmation → my orders.',
        'Sign in from the account key; it is asked at checkout unless guest checkout is on.',
        'The admin dashboard is apart from the customer pages and shows only to admins.'
      ]
    ),
    copy: [
      [
        'emptyCart',
        null,
        both(
          'سلتك فارغة. تصفّح الأقسام وأضف ما يعجبك.',
          'Your cart is empty. Browse the departments and add what you like.'
        )
      ],
      [
        'emptySearch',
        null,
        both(
          'لا نتائج لـ «{q}». جرّب كلمة أقصر أو تصفّح الأقسام.',
          'No results for «{q}». Try a shorter word or browse the departments.'
        )
      ],
      [
        'emptyFilter',
        null,
        both(
          'لا منتجات بهذه التصفية. امسح التصفية لترى الكل.',
          'No products match these filters. Clear them to see everything.'
        )
      ],
      ['added', null, both('أُضيف إلى السلة.', 'Added to the cart.')],
      ['removed', null, both('حُذفت القطعة من السلة.', 'Piece removed from the cart.')],
      ['undo', null, both('تراجع', 'Undo')],
      ['chooseSize', null, both('اختر المقاس أولًا.', 'Choose a size first.')],
      ['soldOut', null, both('نفد. نبلغك حين يتوفر.', 'Sold out. We will tell you when it is back.')],
      ['required', null, both('هذا الحقل مطلوب.', 'This field is required.')],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع. تأكد من بيانات البطاقة أو جرّب طريقة أخرى.',
          'The payment did not go through. Check the card details or try another way.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ],
      ['placed', null, both('شكرًا يا {name}، تأكد طلبك رقم {n}.', 'Thank you, {name}, your order {n} is placed.')],
      ['emptyOrders', 'tracking', both('لا طلبات بعد.', 'No orders yet.')],
      ['badCoupon', 'coupon', both('هذا الكوبون غير صالح أو انتهى.', 'This coupon is not valid or has ended.')],
      ['couponOn', 'coupon', both('طُبّق الكوبون: خصم {p}.', 'Coupon applied: {p} off.')],
      [
        'emptyWishlist',
        'wishlist',
        both(
          'لا شيء في المفضلة. اضغط القلب على أي منتج لحفظه.',
          'Nothing in the wishlist. Tap the heart on any product to keep it.'
        )
      ]
    ]
  };

  var LIST = [STORE];

  var LABELS = {
    ar: {
      title: 'الشاشات والميزات',
      users: 'المستخدمون',
      screens: 'الشاشات',
      variant: 'الشكل المختار',
      purpose: 'الغرض',
      sections: 'الأقسام',
      states: 'الحالات',
      acceptance: 'معايير القبول',
      features: 'الميزات',
      data: 'ما يُحفظ',
      nav: 'التنقّل',
      copy: 'نصوص جاهزة',
      left: 'شاشات غير مطلوبة (لا تبنها)'
    },
    en: {
      title: 'Screens and features',
      users: 'Users',
      screens: 'Screens',
      variant: 'Chosen form',
      purpose: 'Purpose',
      sections: 'Sections',
      states: 'States',
      acceptance: 'Acceptance criteria',
      features: 'Features',
      data: 'What is stored',
      nav: 'Navigation',
      copy: 'Ready texts',
      left: 'Screens not wanted (do not build them)'
    }
  };

  function get(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return null;
  }
  function forType(type) {
    return LIST.filter(function (b) {
      return b.types.indexOf(type) !== -1;
    });
  }
  function screenIds(b) {
    return b.screens.map(function (s) {
      return s.id;
    });
  }
  function featureIds(b) {
    return b.features.map(function (f) {
      return f[0];
    });
  }
  function defaults(id) {
    var b = get(id);
    if (!b) return null;
    return {
      domain: b.id,
      screens: screenIds(b),
      features: b.features
        .filter(function (f) {
          return f[1];
        })
        .map(function (f) {
          return f[0];
        })
    };
  }
  function normalize(choice) {
    var b = choice && typeof choice === 'object' ? get(choice.domain) : null;
    if (!b) return null;
    var screens = Array.isArray(choice.screens) ? choice.screens : [];
    var features = Array.isArray(choice.features) ? choice.features : [];
    return {
      domain: b.id,
      screens: b.screens
        .filter(function (s) {
          return s.required || screens.indexOf(s.id) !== -1;
        })
        .map(function (s) {
          return s.id;
        }),
      features: featureIds(b).filter(function (f) {
        return features.indexOf(f) !== -1;
      })
    };
  }

  // The value of the identity part a screen's alternatives set (extensions.site.commerce or extensions.account).
  function variantOf(scr, ext) {
    var v = scr && scr.variants;
    if (!v || !ext) return null;
    var group = v.element === 'commerce' ? ext.site && ext.site.commerce : v.element === 'account' ? ext.account : null;
    return group && hasOwn(group, v.part) ? group[v.part] : null;
  }

  function contract(ext, lang) {
    var choice = ext && ext.blueprint;
    var b = choice ? get(choice.domain) : null;
    if (!b) return null;
    var L = lang === 'en' ? 'en' : 'ar';
    var feats = choice.features || [];
    var on = function (need) {
      return !need || feats.indexOf(need) !== -1;
    };
    return {
      title: b.name[L],
      summary: b.summary[L],
      labels: LABELS[L],
      users: b.users.map(function (u) {
        return { name: u[1][L], rule: u[2][L] };
      }),
      screens: b.screens
        .filter(function (s) {
          return choice.screens.indexOf(s.id) !== -1;
        })
        .map(function (s) {
          var value = variantOf(s, ext);
          var named = null;
          if (value !== null && s.variants)
            s.variants.values.forEach(function (x) {
              if (x[0] === value) named = x[1][L];
            });
          return {
            id: s.id,
            name: s.name[L],
            variant: named,
            purpose: s.purpose[L],
            sections: s.sections[L].slice(),
            states: s.states[L].map(function (x) {
              return { name: x[0], rule: x[1] };
            }),
            acceptance: s.acceptance[L].slice()
          };
        }),
      left: b.screens
        .filter(function (s) {
          return choice.screens.indexOf(s.id) === -1;
        })
        .map(function (s) {
          return s.name[L];
        }),
      features: b.features
        .filter(function (f) {
          return feats.indexOf(f[0]) !== -1;
        })
        .map(function (f) {
          return { name: f[2][L], rule: f[3][L] };
        }),
      data: b.data
        .filter(function (d) {
          return on(d[1]);
        })
        .map(function (d) {
          return { name: d[2][L], fields: d[3][L] };
        }),
      nav: b.nav[L].slice(),
      copy: b.copy
        .filter(function (c) {
          return on(c[1]);
        })
        .map(function (c) {
          return { key: c[0], text: c[2][L] };
        })
    };
  }

  return {
    LABELS: LABELS,
    list: function () {
      return LIST.slice();
    },
    get: get,
    forType: forType,
    defaults: defaults,
    normalize: normalize,
    screenIds: function (id) {
      var b = get(id);
      return b ? screenIds(b) : [];
    },
    featureIds: function (id) {
      var b = get(id);
      return b ? featureIds(b) : [];
    },
    variantOf: variantOf,
    contract: contract
  };
});

/*
 * Inventory and point of sale (catalog plan, phase 2 batch 2, 2026-12-07): a shop's stock, its cashiers' sell screen
 * and its back office, for one branch or many. Its users, screens, features, data, navigation and ready texts;
 * js/core/blueprints.js holds its name and project types (dashboard, web app) and loads this file when it is chosen.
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
    id: 'inventory',
    summary: both(
      'نظام لمحل أو سلسلة فروع: يبيع فيه الكاشير بالباركود ولو انقطع الإنترنت، ويتابع فيه المدير المخزون والموردين والورديات والتقارير، وكل بيع فاتورة ضريبية مبسطة.',
      'A system for a shop or a chain of branches: the cashier sells by barcode even when the internet drops, the manager follows stock, suppliers, shifts and reports, and every sale is a simplified tax invoice.'
    ),
    users: [
      [
        'owner',
        both('المالك', 'Owner'),
        both(
          'يرى كل الفروع والأرباح والتكلفة، ويضع الأدوار والصلاحيات.',
          'Sees every branch, the profit and the costs, and sets the roles and permissions.'
        )
      ],
      [
        'manager',
        both('مدير الفرع', 'Branch manager'),
        both(
          'يدير فرعه: المنتجات والأسعار والجرد والتحويلات، ويوافق على الاسترجاع وفروق الصندوق.',
          'Runs a branch: products, prices, counts and transfers, and approves refunds and drawer differences.'
        )
      ],
      [
        'cashier',
        both('الكاشير', 'Cashier'),
        both(
          'يفتح ورديته ويبيع ويطبع الإيصال ويغلق الصندوق، ولا يرى التكلفة ولا الأرباح.',
          'Opens a shift, sells, prints receipts and closes the drawer; never sees costs or profit.'
        )
      ],
      [
        'stockKeeper',
        both('أمين المخزن', 'Stock keeper'),
        both(
          'يستلم البضاعة من الموردين ويجرد ويرسل التحويلات بين الفروع.',
          'Receives goods from suppliers, counts stock and sends transfers between branches.'
        )
      ]
    ],
    screens: [
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول وتبديل الكاشير', 'Sign in and cashier switch'),
        purpose: both(
          'يدخل المالك والمدير بحسابهم، ويتبدّل الكاشيرون على جهاز البيع برمز سري قصير.',
          'Owners and managers sign in with their account; cashiers take turns on the register with a short PIN.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط)',
            'تبديل الكاشير على جهاز البيع: اسم الكاشير ثم رمز سري من 4 إلى 6 أرقام',
            'اختيار الفرع وجهاز البيع بعد الدخول، ويتذكّره الجهاز',
            'تسجيل جهاز بيع جديد مرة واحدة بموافقة المدير'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or a link)',
            'Cashier switch on the register: the cashier’s name, then a 4 to 6 digit PIN',
            'Choosing the branch and register after signing in; the device remembers it',
            'Registering a new register device once, with a manager’s approval'
          ]
        ),
        states: both(
          [
            ['رمز خاطئ', 'رسالة بعدد المحاولات الباقية، وبعد 5 محاولات يُقفل الكاشير 5 دقائق أو يفتحه المدير.'],
            ['بلا اتصال', 'الكاشير الذي دخل على هذا الجهاز من قبل يدخل برمزه، والدخول الأول يحتاج اتصالًا.']
          ],
          [
            [
              'Wrong PIN',
              'A message with the tries left; after 5 tries the cashier is locked for 5 minutes or until a manager unlocks.'
            ],
            [
              'Offline',
              'A cashier who signed in on this device before enters with the PIN; a first sign-in needs a connection.'
            ]
          ]
        ),
        acceptance: both(
          [
            'الرمز السري لا يظهر على الشاشة أبدًا، ولا يُحفظ إلا مشفّرًا.',
            'كل بيع وكل فتح للصندوق يُسجَّل باسم الكاشير الداخل وقتها.'
          ],
          [
            'The PIN never shows on screen and is stored only hashed.',
            'Every sale and every drawer opening is recorded under the cashier signed in at that moment.'
          ]
        )
      }),
      screen('overview', {
        required: true,
        preview: 'dashboard',
        name: both('نظرة عامة', 'Overview'),
        purpose: both(
          'يعرف المدير في نظرة كيف يسير البيع اليوم، وما الذي ينقص في المخزون، وما الذي ينتظره.',
          'Tells the manager at a glance how today’s selling goes, what is running low and what is waiting on them.'
        ),
        sections: both(
          [
            'مبدّل الفرع: فرع واحد أو كل الفروع',
            'أرقام اليوم: المبيعات، عدد الإيصالات، متوسط السلة، المسترجع',
            'المبيعات بالساعة مقارنة بنفس اليوم من الأسبوع الماضي',
            'المنتجات القليلة في المخزون مع زر «اطلب من المورد»',
            'الورديات المفتوحة: الكاشير والجهاز ووقت الفتح',
            'ما ينتظر: تحويلات للاستلام، أوامر شراء متأخرة، جرد بانتظار الموافقة'
          ],
          [
            'Branch switcher: one branch or all branches',
            'Today’s numbers: sales, receipts, average basket, refunds',
            'Sales by hour, against the same day last week',
            'Products low in stock, with an «Order from supplier» key',
            'Open shifts: cashier, register and opening time',
            'Waiting: transfers to receive, late purchase orders, counts awaiting approval'
          ]
        ),
        states: both(
          [
            ['أول تشغيل', 'ثلاث خطوات بدل الأرقام: أضف المنتجات أو استوردها، جهّز الفرع وجهاز البيع، أول بيع.'],
            ['جهاز غير متصل', 'تنبيه يذكر جهاز البيع وعدد المبيعات التي لم تُرسل منه بعد.'],
            ['تحميل', 'هياكل رمادية بمقاس البطاقات والرسم.']
          ],
          [
            [
              'First run',
              'Three steps instead of numbers: add or import products, set up the branch and register, first sale.'
            ],
            ['Register offline', 'A warning naming the register and how many of its sales are not sent yet.'],
            ['Loading', 'Grey skeletons the size of the cards and the chart.']
          ]
        ),
        acceptance: both(
          [
            'أرقام اليوم تساوي تقرير المبيعات لنفس اليوم والفرع.',
            'الضغط على منتج قليل يفتحه في صفحة المنتجات بمخزون كل فرع.'
          ],
          [
            'Today’s numbers equal the sales report for the same day and branch.',
            'Clicking a low product opens it on the products page with the stock of every branch.'
          ]
        )
      }),
      screen('products', {
        required: true,
        name: both('المنتجات والمخزون', 'Products and stock'),
        purpose: both(
          'يضيف المدير المنتجات وأسعارها وباركوداتها، ويرى كم بقي من كل منتج في كل فرع ولماذا تغيّر.',
          'Where the manager adds products, prices and barcodes, and sees how much of each is left in each branch and why it changed.'
        ),
        sections: both(
          [
            'جدول: الصورة، الاسم، الرمز (SKU)، الباركود، القسم، السعر شامل الضريبة، المخزون هنا وفي كل الفروع',
            'تصفية وعروض محفوظة: قليل، نافد، القسم، المورد، الفرع؛ والبحث بالاسم أو الرمز أو مسح الباركود',
            'نموذج المنتج: الاسم بالعربية والإنجليزية، باركود أو أكثر بالمسح، السعر شامل الضريبة ويظهر قبلها، التكلفة، فئة الضريبة (15% أو صفرية أو معفاة)، الوحدة (حبة، كيلو)',
            'الأنواع (المقاس، اللون) ولكل نوع باركوده ومخزونه',
            'حد الطلب وكمية الطلب لكل فرع',
            'سجل حركة المنتج: بيع، استرجاع، استلام، تحويل، جرد، تسوية؛ مع من ومتى',
            'إجراءات جماعية: تغيير السعر بنسبة أو مبلغ، تغيير القسم، الأرشفة؛ مع تراجع',
            'استيراد وتصدير CSV وExcel، وطباعة ملصقات الباركود والأسعار'
          ],
          [
            'Table: picture, name, SKU, barcode, category, price with VAT, stock here and in all branches',
            'Filters and saved views: low, out of stock, category, supplier, branch; search by name, SKU or a scanned barcode',
            'Product form: name in Arabic and English, one or more barcodes by scanning, price with VAT (the price before VAT shows), cost, VAT category (15%, zero-rated or exempt), unit (piece, kg)',
            'Variants (size, colour), each with its own barcode and stock',
            'Reorder point and reorder quantity per branch',
            'The product’s history: sale, refund, receipt, transfer, count, adjustment; with who and when',
            'Bulk actions: change the price by a percent or an amount, change the category, archive; with undo',
            'CSV and Excel import and export, and printing barcode and price labels'
          ]
        ),
        states: both(
          [
            ['فارغة', 'رسالة الفراغ مع «أضف منتجًا» و«استورد ملفًا» ونموذج ملف جاهز.'],
            ['صفوف كثيرة', '50 صفًا في الصفحة، رأس الجدول ثابت، والبحث من الخادم لا من الصفحة وحدها.'],
            ['أخطاء الاستيراد', 'قائمة الصفوف الخاطئة برقم السطر وسببها، ولا يُحفظ شيء حتى تُصلح أو تُتخطى.']
          ],
          [
            ['Empty', 'The empty message with «Add a product», «Import a file» and a ready template file.'],
            [
              'Many rows',
              '50 rows a page, the table header stays, and search runs on the server, not on the page alone.'
            ],
            [
              'Import errors',
              'A list of the wrong rows with their line number and reason; nothing is saved until they are fixed or skipped.'
            ]
          ]
        ),
        acceptance: both(
          ['لا يُحفظ باركود مستخدم لمنتج آخر.', 'المخزون لا يُكتب يدويًا: كل تغيير تسوية بسبب، وتظهر في سجل المنتج.'],
          [
            'A barcode already used by another product is never saved.',
            'Stock is never typed over: every change is an adjustment with a reason, shown in the product’s history.'
          ]
        )
      }),
      screen('sell', {
        required: true,
        name: both('شاشة البيع (الكاشير)', 'Sell screen (cashier)'),
        purpose: both(
          'يبيع فيها الكاشير بسرعة بالباركود أو اللمس، ويأخذ الدفع بأي طريقة، دون أن يخطئ في الحساب.',
          'Where the cashier sells fast by barcode or touch and takes payment any way, without getting the sums wrong.'
        ),
        sections: both(
          [
            'حقل المسح جاهز دائمًا: قارئ الباركود أو كاميرا الجوال، ومسح المنتج مرة أخرى يزيد كميته',
            'البحث بالاسم وأزرار سريعة للمنتجات الأكثر بيعًا، والمنتجات بالوزن',
            'السلة: السطور، الكمية، خصم السطر في حدود صلاحية الكاشير، الحذف',
            'العميل (اختياري): بالجوال 05xxxxxxxx، أو الرقم الضريبي لمنشأة تريد فاتورة ضريبية',
            'المجموع: قبل الضريبة، الضريبة 15%، الإجمالي',
            'الدفع: نقدًا (المبلغ المستلم وأزرار 50 و100 و200 و500 والباقي)، مدى والبطاقات عبر الجهاز، Apple Pay، STC Pay، أو التقسيم بين طريقتين',
            'تعليق البيع واستئنافه لاحقًا',
            'بعد الدفع: طباعة الإيصال أو إرساله برسالة، و«بيع جديد»'
          ],
          [
            'The scan field is always ready: a barcode reader or the phone camera; scanning an item again raises its quantity',
            'Search by name, quick keys for the best sellers, and items sold by weight',
            'The cart: lines, quantity, a line discount within the cashier’s limit, remove',
            'Customer (optional): by mobile 05xxxxxxxx, or the VAT number of a business that wants a tax invoice',
            'Totals: before VAT, VAT 15%, total',
            'Payment: cash (amount given, 50, 100, 200 and 500 keys, change), mada and cards on the terminal, Apple Pay, STC Pay, or split between two ways',
            'Hold a sale and resume it later',
            'After paying: print the receipt or send it by message, and «New sale»'
          ]
        ),
        states: both(
          [
            [
              'بلا اتصال',
              'شريط «بلا اتصال: المبيعات تُحفظ على هذا الجهاز (n بالانتظار)»، والنقد يستمر، والبطاقة حسب جهاز الدفع.'
            ],
            ['باركود غير معروف', 'صوت تنبيه ورسالة بالرقم، و«أضف المنتج» للمدير فقط.'],
            ['رُفض الدفع', 'البيع يبقى مفتوحًا كما هو، ورسالة واضحة، ولا خصم مرتين.']
          ],
          [
            [
              'Offline',
              'A bar «Offline: sales are saved on this device (n waiting)»; cash goes on, cards follow the payment terminal.'
            ],
            ['Unknown barcode', 'A warning sound and a message with the code; «Add the product» for managers only.'],
            ['Payment declined', 'The sale stays open as it was, with a clear message, and nothing is charged twice.']
          ]
        ),
        acceptance: both(
          [
            'بيع كامل يتم بلوحة المفاتيح وحدها: المسح، ثم Enter للدفع، ثم Enter للتأكيد.',
            'الضغط مرتين على «ادفع» أو عودة الاتصال أثناء الدفع لا يصنع بيعين ولا يخصم مرتين.'
          ],
          [
            'A whole sale is done with the keyboard alone: scan, then Enter to pay, then Enter to confirm.',
            'Pressing «Pay» twice, or the connection coming back during payment, never makes two sales or charges twice.'
          ]
        )
      }),
      screen('sales', {
        required: true,
        name: both('المبيعات والإيصالات', 'Sales and receipts'),
        purpose: both(
          'يجد فيها المدير أو الكاشير أي بيع، ويعيد طباعة إيصاله، ويسترجع أو يستبدل منه.',
          'Where a manager or cashier finds any sale, reprints its receipt, and refunds or exchanges from it.'
        ),
        sections: both(
          [
            'القائمة: رقم الإيصال، الوقت، الفرع، الجهاز، الكاشير، المبلغ، طريقة الدفع، الحالة (مدفوع، مسترجع، مسترجع جزئيًا)',
            'التصفية: التاريخ، الفرع، الكاشير، طريقة الدفع، الحالة؛ والبحث برقم الإيصال أو مسح رمز الإيصال',
            'الإيصال: السطور، قبل الضريبة، الضريبة 15%، الإجمالي، الدفع، اسم البائع ورقمه الضريبي، رمز QR',
            'الاسترجاع أو الاستبدال: اختيار السطور والكمية، السبب، يعود إلى المخزون أو تالف، ويُرد المال بنفس طريقة الدفع',
            'إشعار دائن برقم خاص مربوط بالإيصال الأصلي',
            'إعادة الطباعة، والإرسال برسالة أو بريد، والتصدير CSV وExcel'
          ],
          [
            'The list: receipt number, time, branch, register, cashier, amount, payment way, status (paid, refunded, partly refunded)',
            'Filters: date, branch, cashier, payment way, status; search by receipt number or by scanning the receipt’s code',
            'The receipt: lines, before VAT, VAT 15%, total, payment, seller name and VAT number, a QR mark',
            'Refund or exchange: choose the lines and quantities, the reason, back to stock or damaged; the money goes back the way it was paid',
            'A credit note with its own number, linked to the original receipt',
            'Reprint, send by message or email, and export to CSV and Excel'
          ]
        ),
        states: both(
          [
            ['لا مبيعات', 'رسالة الفراغ للفترة المختارة مع زر لتغييرها.'],
            ['بانتظار الإرسال', 'إيصالات صُنعت بلا اتصال تحمل وسم «بانتظار الإرسال» حتى تصل إلى الخادم وتُبلَّغ.'],
            ['يحتاج موافقة', 'استرجاع فوق حد الكاشير يطلب رمز المدير قبل رد المال.']
          ],
          [
            ['No sales', 'The empty message for the chosen period, with a key to change it.'],
            [
              'Waiting to send',
              'Receipts made offline carry a «Waiting to send» tag until they reach the server and are reported.'
            ],
            ['Needs approval', 'A refund over the cashier’s limit asks for a manager’s PIN before any money goes back.']
          ]
        ),
        acceptance: both(
          [
            'لا يُسترجع أكثر مما بيع ناقص ما استُرجع من قبل.',
            'كل استرجاع يصنع إشعارًا دائنًا مربوطًا بالإيصال، والإيصال الأصلي لا يُعدّل ولا يُحذف.'
          ],
          [
            'Nothing is refunded beyond what was sold minus what was refunded before.',
            'Every refund makes a credit note linked to the receipt; the original receipt is never edited or deleted.'
          ]
        )
      }),
      screen('shift', {
        required: true,
        name: both('الوردية والصندوق', 'Shift and cash drawer'),
        purpose: both(
          'يبدأ الكاشير ورديته بعدّ الصندوق وينهيها بعدّه، ويعرف المدير أي فرق ولماذا.',
          'The cashier starts and ends a shift by counting the drawer, and the manager knows of any difference and why.'
        ),
        sections: both(
          [
            'فتح الوردية: عدّ مبلغ البداية بالفئات',
            'أثناء الوردية: إدخال نقد وإخراجه بسبب (دفع لمورد، فكّة)، وكل فتح للصندوق بلا بيع يُسجَّل',
            'تقرير منتصف الوردية (X) دون إغلاق',
            'الإغلاق: عدّ النقد بالفئات 500، 200، 100، 50، 20، 10، 5، 1 والهللات',
            'المتوقع والمعدود والفرق وسببه، وموافقة المدير على الفرق فوق الحد',
            'مجموع مدى والبطاقات مقابل تسوية جهاز الدفع، وتقرير الإغلاق (Z) للطباعة'
          ],
          [
            'Opening the shift: count the opening float by notes and coins',
            'During the shift: cash in and cash out with a reason (paying a supplier, change), and every no-sale drawer opening is logged',
            'A mid-shift report (X) without closing',
            'Closing: count the cash by 500, 200, 100, 50, 20, 10, 5 and 1 riyal notes, and halalas',
            'Expected, counted, the difference and its reason; a manager approves a difference over the limit',
            'mada and card totals against the terminal’s settlement, and the closing report (Z) to print'
          ]
        ),
        states: both(
          [
            ['لا وردية مفتوحة', 'شاشة البيع تطلب فتح وردية وعدّ الصندوق قبل أول بيع.'],
            ['فرق', 'الفرق بالمبلغ وكلمة «زيادة» أو «عجز»، لا لون وحده؛ وفوق الحد يحتاج موافقة.'],
            ['إغلاق بلا اتصال', 'مسموح، ويُرسل التقرير حين يعود الاتصال.']
          ],
          [
            ['No open shift', 'The sell screen asks to open a shift and count the drawer before the first sale.'],
            [
              'Difference',
              'The difference as an amount and the word «over» or «short», never color alone; over the limit it needs approval.'
            ],
            ['Closing offline', 'Allowed; the report is sent when the connection returns.']
          ]
        ),
        acceptance: both(
          [
            'الكاشير يعدّ قبل أن يرى المبلغ المتوقع (عدّ أعمى).',
            'الوردية المغلقة لا تُعدّل، والتصحيح قيد جديد باسم المدير.'
          ],
          [
            'The cashier counts before seeing the expected amount (a blind count).',
            'A closed shift is never edited; a correction is a new entry under the manager’s name.'
          ]
        )
      }),
      screen('stockCount', {
        name: both('الجرد والتسويات', 'Stock counts and adjustments'),
        purpose: both(
          'يطابق ما في الرفوف مع ما في النظام، ويسجّل التالف والمفقود بسبب واضح.',
          'Matches what is on the shelves with what the system says, and records damaged and missing stock with a clear reason.'
        ),
        sections: both(
          [
            'جرد جديد: الفرع كله أو قسم أو رف أو مورد',
            'ورقة الجرد: المسح أو كتابة العدد، وأكثر من شخص يجرد معًا من جوالاتهم',
            'الكمية المتوقعة مخفية أثناء العد',
            'مراجعة الفروق: المنتج، المتوقع، المعدود، الفرق بالوحدات وبالتكلفة',
            'الموافقة: تسوية لكل سطر بسببه',
            'تسوية منفردة خارج الجرد: تالف، منتهي، مفقود، عيّنة؛ والسبب مطلوب'
          ],
          [
            'New count: the whole branch, a category, a shelf or a supplier',
            'The count sheet: scan or type the count; several people count at once from their phones',
            'The expected quantity is hidden while counting',
            'Variance review: product, expected, counted, the difference in units and in cost',
            'Approval: one adjustment per line, with its reason',
            'A single adjustment outside a count: damaged, expired, missing, sample; the reason is required'
          ]
        ),
        states: both(
          [
            ['جارٍ', 'العد يُحفظ أولًا بأول، ويُكمل من جهاز آخر، والمبيعات بعد بدء العد تُحسب.'],
            ['فرق كبير', 'السطور التي يزيد فرقها على النسبة المحددة مميّزة، ويُقترح إعادة عدّها.']
          ],
          [
            [
              'In progress',
              'The count saves as it goes and can be finished on another device; sales after the count began are taken into account.'
            ],
            ['Big variance', 'Lines whose difference is over the set percent are marked, with a recount suggested.']
          ]
        ),
        acceptance: both(
          ['الموافقة على الجرد تغيّر المخزون مرة واحدة، مع سطر في سجل كل منتج يذكر الجرد.', 'الجرد المعتمد لا يُعدّل.'],
          [
            'Approving a count changes the stock once, with a line in each product’s history naming the count.',
            'An approved count is never edited.'
          ]
        )
      }),
      screen('purchasing', {
        name: both('الموردون وأوامر الشراء', 'Suppliers and purchase orders'),
        purpose: both(
          'يطلب المدير من الموردين ما ينقص، ويستلم البضاعة فتدخل المخزون بتكلفتها.',
          'The manager orders what is running low from suppliers, and receiving the goods puts them into stock at their cost.'
        ),
        sections: both(
          [
            'الموردون: الاسم، الرقم الضريبي، الجوال 05xxxxxxxx، شروط الدفع، المنتجات التي يوردها',
            'أمر شراء جديد: المورد، الفرع، السطور (مقترحة من المنتجات القليلة بكمية الطلب)، التكلفة، الضريبة، الموعد المتوقع',
            'الحالات: مسودة، أُرسل، استُلم جزئيًا، استُلم، ملغى',
            'الاستلام: مسح الواصل، استلام جزئي والباقي يبقى مفتوحًا',
            'رقم فاتورة المورد الضريبية ومرفقها، وتحديث متوسط التكلفة',
            'إرسال الأمر PDF بالبريد أو برسالة'
          ],
          [
            'Suppliers: name, VAT number, mobile 05xxxxxxxx, payment terms, the products they supply',
            'New purchase order: supplier, branch, lines (suggested from low products at their reorder quantity), cost, VAT, expected date',
            'Statuses: draft, sent, partly received, received, cancelled',
            'Receiving: scan what arrived; a partial receipt leaves the rest open',
            'The supplier’s tax invoice number and file, and the average cost updated',
            'Sending the order as a PDF by email or message'
          ]
        ),
        states: both(
          [
            ['لا موردين', 'رسالة الفراغ مع «أضف موردًا».'],
            ['سعر مختلف', 'تنبيه حين تختلف تكلفة الفاتورة عن الأمر، والمدير يقرّر.']
          ],
          [
            ['No suppliers', 'The empty message with «Add a supplier».'],
            ['Different price', 'A warning when the invoice cost differs from the order; the manager decides.']
          ]
        ),
        acceptance: both(
          ['الاستلام يضيف إلى مخزون الفرع ما استُلم فعلًا، مرة واحدة.', 'الأمر يُستلم على دفعات ويظهر ما بقي منه.'],
          [
            'Receiving adds to the branch’s stock exactly what arrived, once.',
            'An order can be received in parts and shows what is still to come.'
          ]
        )
      }),
      screen('transfers', {
        name: both('الفروع والتحويلات', 'Branches and transfers'),
        purpose: both(
          'ينقل المخزون بين الفروع دون أن يضيع شيء في الطريق.',
          'Moves stock between branches without anything getting lost on the way.'
        ),
        sections: both(
          [
            'الفروع: الاسم، المدينة، العنوان الوطني، أجهزة البيع، المدير',
            'مخزون المنتج في كل فرع جنبًا إلى جنب',
            'طلب تحويل: من، إلى، السطور بالمسح',
            'الحالات: مطلوب، أُرسل (في الطريق)، استُلم',
            'الفرع المستلم يؤكد الكميات، والفرق ملاحظة وتسوية يعتمدها المدير'
          ],
          [
            'Branches: name, city, national address, registers, manager',
            'A product’s stock in every branch side by side',
            'Transfer request: from, to, lines by scanning',
            'Statuses: requested, sent (on the way), received',
            'The receiving branch confirms the quantities; a difference becomes a note and an adjustment the manager approves'
          ]
        ),
        states: both(
          [
            ['فرع واحد', 'شرح قصير مع «أضف فرعًا»، والتحويلات مخفية حتى يوجد فرعان.'],
            ['فرق في الاستلام', 'السطر الناقص مميّز بالكمية والكلمة، والتحويل يبقى مفتوحًا حتى يعتمد المدير.']
          ],
          [
            [
              'One branch',
              'A short explanation with «Add a branch»; transfers stay hidden until there are two branches.'
            ],
            [
              'Receiving difference',
              'The short line is marked with the quantity and a word; the transfer stays open until the manager approves.'
            ]
          ]
        ),
        acceptance: both(
          [
            'الإرسال ينقص مخزون المرسل، والاستلام يزيد مخزون المستلم، والمجموع لا يتغيّر إلا بفرق مسجّل.',
            'ما في الطريق لا يُباع من أي فرع، لكنه داخل في قيمة المخزون.'
          ],
          [
            'Sending lowers the sender’s stock and receiving raises the receiver’s; the total changes only by a recorded difference.',
            'Stock on the way cannot be sold from either branch, but counts in the stock value.'
          ]
        )
      }),
      screen('reports', {
        preview: 'dashboard',
        name: both('التقارير', 'Reports'),
        purpose: both(
          'يعرف المالك ما يبيع وما يربح وما يركد، ويجهّز إقرار الضريبة.',
          'Tells the owner what sells, what earns and what sits still, and prepares the VAT return.'
        ),
        sections: both(
          [
            'الفترة: اليوم، الأسبوع، الشهر، أو مخصصة؛ مع الفرع والكاشير',
            'المبيعات: الإجمالي، المسترجع، الصافي، الضريبة، باليوم والساعة ومقارنة بالفترة السابقة',
            'الأكثر مبيعًا والراكد (لم يُبع منذ 30 يومًا)',
            'الربح: المبيعات ناقص التكلفة، والهامش لكل منتج وقسم (للمالك ومن يملك الصلاحية)',
            'قيمة المخزون بالتكلفة لكل فرع',
            'تقرير الضريبة: ضريبة المبيعات، ضريبة المشتريات، الصافي، جاهز لإقرار هيئة الزكاة والضريبة والجمارك',
            'طرق الدفع: نقد، مدى، Apple Pay، STC Pay',
            'التصدير Excel وPDF'
          ],
          [
            'Period: today, week, month or custom; with branch and cashier',
            'Sales: gross, refunds, net, VAT, by day and hour, against the period before',
            'Best sellers and slow movers (not sold in 30 days)',
            'Profit: sales minus cost, and the margin per product and category (for the owner and those allowed)',
            'Stock value at cost per branch',
            'VAT report: output VAT, input VAT, the net, ready for the ZATCA return',
            'Payment ways: cash, mada, Apple Pay, STC Pay',
            'Export to Excel and PDF'
          ]
        ),
        states: both(
          [
            ['لا بيانات', 'رسالة الفراغ للفترة مع اقتراح فترة أطول.'],
            ['تصدير كبير', 'يعمل في الخلفية، ورسالة حين يجهز الملف.']
          ],
          [
            ['No data', 'The empty message for the period, suggesting a longer one.'],
            ['Big export', 'Runs in the background, with a message when the file is ready.']
          ]
        ),
        acceptance: both(
          [
            'مجموع التقرير يساوي مجموع الإيصالات ناقص الإشعارات الدائنة لنفس الفترة والفرع.',
            'الأيام تُحسب بتوقيت المتجر (الرياض) لا بتوقيت جهاز من يفتح التقرير.'
          ],
          [
            'The report’s total equals the receipts minus the credit notes for the same period and branch.',
            'Days follow the store’s time zone (Riyadh), not the time zone of the device opening the report.'
          ]
        )
      }),
      screen('staff', {
        preview: 'dashboard',
        name: both('الموظفون والصلاحيات', 'Staff and permissions'),
        purpose: both(
          'يحدّد المالك من يعمل في أي فرع وما يستطيع فعله، ويعرف من فعل ماذا.',
          'The owner sets who works in which branch and what they may do, and knows who did what.'
        ),
        sections: both(
          [
            'القائمة: الاسم، الجوال، الدور، الفروع، الحالة، آخر نشاط',
            'الأدوار: مالك، مدير فرع، كاشير، أمين مخزن؛ وجدول صلاحيات (الاسترجاع، الخصم فوق الحد، إلغاء سطر، فتح الصندوق بلا بيع، تعديل الأسعار، رؤية التكلفة والربح، اعتماد الجرد)',
            'الدعوة بالجوال أو البريد، وتعيين الرمز السري للكاشير أو إعادة ضبطه',
            'الإيقاف بدل الحذف: يبقى الاسم في السجل',
            'سجل التدقيق: من فعل ماذا ومتى ومن أي جهاز، بتصفية وتصدير'
          ],
          [
            'The list: name, mobile, role, branches, status, last active',
            'Roles: owner, branch manager, cashier, stock keeper; and a permissions table (refunds, discount over the limit, voiding a line, opening the drawer without a sale, editing prices, seeing cost and profit, approving counts)',
            'Invite by mobile or email, and set or reset a cashier’s PIN',
            'Deactivate instead of delete: the name stays in the records',
            'Audit log: who did what, when and from which register, with filters and export'
          ]
        ),
        states: both(
          [
            ['دعوة معلّقة', 'وسم «بانتظار القبول» مع «أعد الإرسال» و«ألغِ الدعوة».'],
            ['لا صلاحية', 'من يفتح صفحة ليست له يرى رسالة لا الصفحة، ولا يرى رابطها في القائمة.']
          ],
          [
            ['Invite pending', 'A «Waiting to accept» tag with «Resend» and «Cancel the invite».'],
            [
              'No access',
              'Anyone opening a page that is not theirs sees a message, not the page, and no link to it in the menu.'
            ]
          ]
        ),
        acceptance: both(
          [
            'كل استرجاع وإلغاء وخصم فوق الحد وتسوية مخزون يظهر في سجل التدقيق بالاسم والجهاز والوقت.',
            'سجل التدقيق لا يُعدّل ولا يُحذف، ولا حتى من المالك.'
          ],
          [
            'Every refund, void, discount over the limit and stock adjustment shows in the audit log with the person, register and time.',
            'The audit log cannot be edited or deleted by anyone, the owner included.'
          ]
        )
      })
    ],
    features: [
      [
        'barcode',
        true,
        both('الباركود', 'Barcodes'),
        both(
          'قارئ باركود يعمل كلوحة مفاتيح، وكاميرا الجوال، وطباعة ملصقات الرفوف والأسعار.',
          'A barcode reader that types like a keyboard, the phone camera, and printing shelf and price labels.'
        )
      ],
      [
        'offline',
        true,
        both('البيع بلا اتصال', 'Selling offline'),
        both(
          'المنتجات والأسعار محفوظة على جهاز البيع، والمبيعات تُرسل بترتيبها حين يعود الاتصال، كل بيع مرة واحدة برقم يصنعه الجهاز.',
          'Products and prices are kept on the register; sales are sent in order when the connection returns, each once, by an id the device makes.'
        )
      ],
      [
        'zatca',
        true,
        both('الفوترة الإلكترونية (فاتورة)', 'ZATCA e-invoicing'),
        both(
          'كل بيع فاتورة ضريبية مبسطة فيها اسم البائع ورقمه الضريبي والوقت والإجمالي والضريبة 15% في رمز QR، تُبلَّغ للهيئة خلال 24 ساعة؛ وللمنشآت فاتورة ضريبية برقمها الضريبي؛ والاسترجاع إشعار دائن؛ والأرقام متسلسلة لكل جهاز بلا فجوات.',
          'Every sale is a simplified tax invoice with the seller’s name and VAT number, the time, the total and the 15% VAT in a QR mark, reported to ZATCA within 24 hours; businesses get a tax invoice with their VAT number; a refund is a credit note; numbers run in sequence per register with no gaps.'
        )
      ],
      [
        'lowStock',
        true,
        both('تنبيه نقص المخزون', 'Low-stock alerts'),
        both(
          'حد طلب لكل منتج في كل فرع، وتنبيه في النظرة العامة وإشعار مرة في اليوم، وأمر شراء مقترح.',
          'A reorder point per product per branch, an alert on the overview and a notice once a day, and a suggested purchase order.'
        )
      ],
      [
        'shifts',
        true,
        both('الورديات والصندوق', 'Shifts and cash drawer'),
        both(
          'فتح الوردية وإغلاقها بعدّ أعمى، وتقريرا X وZ، وموافقة المدير على الفرق فوق الحد.',
          'Opening and closing shifts with a blind count, X and Z reports, and a manager’s approval for a difference over the limit.'
        )
      ],
      [
        'refunds',
        true,
        both('الاسترجاع والاستبدال', 'Refunds and exchanges'),
        both(
          'من الإيصال خلال مدة يحدّدها المالك، بنفس طريقة الدفع، ورمز المدير فوق حد الكاشير.',
          'From the receipt, within a period the owner sets, back the way it was paid, with a manager’s PIN over the cashier’s limit.'
        )
      ],
      [
        'purchasing',
        true,
        both('الموردون وأوامر الشراء', 'Suppliers and purchase orders'),
        both(
          'أوامر شراء من الموردين، واستلام كامل أو جزئي يدخل المخزون ويحدّث التكلفة.',
          'Purchase orders to suppliers, and full or partial receiving that adds to stock and updates the cost.'
        )
      ],
      [
        'branches',
        true,
        both('الفروع والتحويلات', 'Branches and transfers'),
        both(
          'مخزون لكل فرع، وتحويلات بين الفروع بحالة «في الطريق»، ومبدّل الفرع في الرأس.',
          'Stock per branch, transfers between branches with an «on the way» status, and a branch switcher in the header.'
        )
      ],
      [
        'loyalty',
        false,
        both('العملاء والنقاط', 'Customers and points'),
        both(
          'العميل بجواله 05xxxxxxxx بموافقته، نقاط لكل ريال تُستبدل عند الدفع، والجوال مخفي جزئيًا أمام الكاشير، ويحق للعميل طلب حذف بياناته (نظام حماية البيانات الشخصية).',
          'Customers by mobile 05xxxxxxxx with their consent, points per riyal spent at checkout, the mobile partly hidden from the cashier, and the customer may ask for their data to be deleted (PDPL).'
        )
      ],
      [
        'expiry',
        false,
        both('الدفعات وتواريخ الانتهاء', 'Batches and expiry dates'),
        both(
          'للأغذية والصيدليات: الدفعة وتاريخ الانتهاء عند الاستلام، والبيع من الأقرب انتهاءً أولًا، وتنبيه قبل الانتهاء بـ30 يومًا.',
          'For food and pharmacies: batch and expiry date on receiving, selling the soonest to expire first, and an alert 30 days before expiry.'
        )
      ]
    ],
    data: [
      [
        'products',
        null,
        both('المنتجات', 'Products'),
        both(
          'الاسم بالعربية والإنجليزية، الرمز، الباركودات، القسم، الوحدة، السعر شامل الضريبة، متوسط التكلفة، فئة الضريبة، الأنواع، المخزون لكل فرع، حد الطلب وكميته، المورد، الصورة، نشط أو مؤرشف',
          'Name in Arabic and English, SKU, barcodes, category, unit, price with VAT, average cost, VAT category, variants, stock per branch, reorder point and quantity, supplier, picture, active or archived'
        )
      ],
      [
        'sales',
        null,
        both('المبيعات والإيصالات', 'Sales and receipts'),
        both(
          'رقم الإيصال المتسلسل لكل جهاز، رقم يصنعه الجهاز، الفرع، الجهاز، الكاشير، الوردية، العميل (اختياري)، السطور (المنتج، الكمية، السعر، الخصم، الضريبة)، المجاميع، الدفعات (الطريقة، المبلغ، مرجع جهاز الدفع)، الحالة، الإشعارات الدائنة، رمز QR وحالة التبليغ، الوقت',
          'Receipt number in sequence per register, an id the device makes, branch, register, cashier, shift, customer (optional), lines (product, quantity, price, discount, VAT), totals, payments (way, amount, terminal reference), status, credit notes, QR mark and reporting status, time'
        )
      ],
      [
        'stockMoves',
        null,
        both('حركات المخزون', 'Stock movements'),
        both(
          'المنتج، الفرع، التغيير بالموجب أو السالب، النوع (بيع، استرجاع، استلام، تحويل خارج أو داخل، جرد، تسوية)، السبب، المرجع، من، متى؛ والمخزون مجموع الحركات',
          'Product, branch, change up or down, kind (sale, refund, receipt, transfer out or in, count, adjustment), reason, reference, who, when; the stock is the sum of the movements'
        )
      ],
      [
        'shifts',
        'shifts',
        both('الورديات', 'Shifts'),
        both(
          'الجهاز، الكاشير، وقت الفتح والإغلاق، مبلغ البداية، النقد الداخل والخارج بأسبابه، المتوقع، المعدود بالفئات، الفرق وسببه، من اعتمده، مجاميع البطاقات',
          'Register, cashier, opened and closed at, opening float, cash in and out with reasons, expected, counted by denomination, difference and its reason, approved by, card totals'
        )
      ],
      [
        'suppliers',
        'purchasing',
        both('الموردون وأوامر الشراء', 'Suppliers and purchase orders'),
        both(
          'المورد (الاسم، الرقم الضريبي، الجوال، البريد، شروط الدفع)؛ الأمر (الرقم، المورد، الفرع، السطور: المطلوب والمستلم والتكلفة، الحالة، الموعد، رقم فاتورة المورد)',
          'Supplier (name, VAT number, mobile, email, payment terms); order (number, supplier, branch, lines: ordered, received and cost, status, expected date, supplier invoice number)'
        )
      ],
      [
        'branches',
        null,
        both('الفروع والتحويلات', 'Branches and transfers'),
        both(
          'الفرع (الاسم، المدينة، العنوان الوطني، المدير، أجهزة البيع وتسلسل إيصالاتها)؛ التحويل (من، إلى، السطور: المرسل والمستلم، الحالة، التواريخ، من)',
          'Branch (name, city, national address, manager, registers and their receipt sequence); transfer (from, to, lines: sent and received, status, dates, who)'
        )
      ],
      [
        'staff',
        null,
        both('الموظفون وسجل التدقيق', 'Staff and audit log'),
        both(
          'الاسم، الجوال، البريد، الدور، الفروع، الرمز السري مشفّرًا، نشط أو موقوف، آخر نشاط؛ والسجل (من، ماذا، قبل وبعد، الجهاز، الوقت) لا يُعدّل',
          'Name, mobile, email, role, branches, PIN stored hashed, active or deactivated, last active; and the log (who, what, before and after, register, time), never edited'
        )
      ]
    ],
    nav: both(
      [
        'القائمة الجانبية: نظرة عامة، البيع، المبيعات، المنتجات، الجرد والتحويلات، الموردون، التقارير، الموظفون، الإعدادات؛ ومبدّل الفرع في الأعلى.',
        'شاشة البيع تملأ شاشة جهاز البيع دون القائمة، وفيها فقط: تعليق البيع، مبيعات ورديتي، إغلاق الوردية، تبديل الكاشير.',
        'المسار الرئيسي: فتح الوردية ← البيع ← الإيصال ← الاسترجاع عند الحاجة ← إغلاق الوردية؛ ومسار المخزون: تنبيه نقص ← أمر شراء ← استلام.',
        'ما لا يسمح به الدور لا يظهر في قائمته: الكاشير يرى البيع ومبيعات ورديته والصندوق فقط.',
        'لكل إجراء في شاشة البيع مفتاح مكتوب على زره، وCtrl K يفتح البحث في كل الصفحات.'
      ],
      [
        'The side menu: overview, sell, sales, products, counts and transfers, suppliers, reports, staff, settings; with the branch switcher at the top.',
        'The sell screen fills the register’s screen without the menu, and holds only: hold sale, my shift’s sales, close shift, switch cashier.',
        'The main path: open shift → sell → receipt → refund when needed → close shift; the stock path: low-stock alert → purchase order → receiving.',
        'What a role may not do does not show in its menu: a cashier sees selling, their shift’s sales and the drawer only.',
        'Every action on the sell screen has a key written on its button, and Ctrl K opens search on every page.'
      ]
    ),
    copy: [
      [
        'emptyProducts',
        null,
        both(
          'لا منتجات بعد. أضف أول منتج أو استورد ملف Excel.',
          'No products yet. Add your first product or import an Excel file.'
        )
      ],
      ['unknownBarcode', 'barcode', both('لا يوجد منتج بالباركود {code}.', 'No product has the barcode {code}.')],
      [
        'offlineSelling',
        'offline',
        both(
          'بلا اتصال. المبيعات تُحفظ على هذا الجهاز ({n} بالانتظار) وتُرسل حين يعود الاتصال.',
          'Offline. Sales are saved on this device ({n} waiting) and sent when the connection returns.'
        )
      ],
      ['synced', 'offline', both('عاد الاتصال. أُرسلت {n} عملية بيع.', 'Back online. {n} sales sent.')],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع. البيع ما زال مفتوحًا: أعد المحاولة أو اختر طريقة أخرى.',
          'The payment did not go through. The sale is still open: try again or choose another way.'
        )
      ],
      ['change', null, both('الباقي للعميل: {amount}', 'Change due: {amount}')],
      [
        'openShift',
        'shifts',
        both('افتح الوردية وعدّ الصندوق قبل أول بيع.', 'Open a shift and count the drawer before the first sale.')
      ],
      [
        'shiftDiff',
        'shifts',
        both(
          'المعدود يختلف عن المتوقع بـ {amount}. اكتب السبب.',
          'The counted cash differs from the expected by {amount}. Write the reason.'
        )
      ],
      ['refundManager', 'refunds', both('هذا الاسترجاع يحتاج رمز المدير.', 'This refund needs a manager’s PIN.')],
      [
        'refundDone',
        'refunds',
        both('رُدّ {amount}. صدر الإشعار الدائن رقم {n}.', 'Refunded {amount}. Credit note {n} issued.')
      ],
      [
        'lowStock',
        'lowStock',
        both('{name} أوشك على النفاد: بقي {n} في {branch}.', '{name} is running low: {n} left in {branch}.')
      ],
      ['archived', null, both('أُرشف {n} منتج.', '{n} products archived.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'received',
        'purchasing',
        both(
          'استُلم {n} قطعة في {branch}. الباقي يبقى في الأمر.',
          'Received {n} pieces into {branch}. The rest stays on the order.'
        )
      ],
      [
        'transferSent',
        'branches',
        both('أُرسل التحويل {n}. يؤكد {branch} ما يصله.', 'Transfer {n} sent. {branch} confirms what arrives.')
      ],
      [
        'noAccess',
        null,
        both('ليست لديك صلاحية لهذا. اطلبها من المدير.', 'You do not have permission for this. Ask a manager.')
      ],
      ['wrongPin', null, both('الرمز غير صحيح. بقي {n} محاولات.', 'Wrong PIN. {n} tries left.')]
    ]
  };
});

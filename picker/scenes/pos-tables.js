/*
 * Preview scene: the server and host station of a sit-down restaurant, «مطعم بيت الجدة» / "Grandma's House"
 * (catalog plan, phase 7, batch 2). Browser: window.Hawiya.scenes['pos-tables'].
 *
 * The counter's screen on its stand with the card reader (ctx.pos, scenes/pos-kit.js; pk.frame kind 'counter').
 *   Floor plan  twelve tables in two areas (the indoor hall and the terrace, as tabs), round, square or long, with
 *               their chairs; each says its state by color, glyph and word (free, seated, ordered, waiting for the
 *               bill), its guests and how long they have sat; a table with dishes not yet sent carries a count.
 *               The tables are keys (the arrows move between them as they stand on the plan). Beside it: the service
 *               now (guests, tables in use, open checks), the legend of the states with their counts, the tables
 *               that need the server, and «Seat guests».
 *   Seating     a free table (or «Seat guests») asks how many guests and which free table, and seats them.
 *   A table     opens over the plan with a back key (or Esc): the menu (categories and tiles) and the order beside
 *               it by course (starters, mains, desserts, drinks) with the guests' count. New dishes are marked «Not
 *               sent»; each takes a note for the kitchen (quick chips or typed); «Send to kitchen» sends them with
 *               the time. A dish already sent is voided only with a reason, and stays on the check struck through.
 *   The bill    print the pre-bill (the table then waits for the bill); one bill, split evenly between n guests, or
 *               by item (each dish to guest 1, 2, 3…); each part is paid in cash (quick amounts, the number pad, the
 *               change) or by card (the counter's reader says «Present card», then «Approved»). Once every part is
 *               paid the receipt shows and the table is free again.
 *
 * The state, start(): the floor plan of the hall at 7:40 PM, with a mix of states. Table 4 has sat for 26 minutes
 * with its starters and drinks sent and two mains not yet sent; table 7 is waiting for the bill.
 *   clock  minutes since midnight (each action moves it on a minute); area  0 hall | 1 terrace; cur  the table the
 *   arrows start from; open  the open table's id (null: the plan); view  'order' | 'bill'; cat  the menu's category;
 *   tables  [{ id, state, guests, at (seated), printed, lines: [{ id, item, qty, sent, chips, text, void }],
 *   bill: { mode: 'one' | 'even' | 'items', n, assign: { lineId: guest }, paid: [{ part, method, amount, given,
 *   at }] } }]; modal  null | seat | note | void | pay | receipt; reader  'idle' | 'wait' | 'ok'; toast; receipt
 *   the last paid check; focus  the key to focus once drawn.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      store: 'مطعم بيت الجدة',
      device: 'محطة النادل في مطعم بيت الجدة',
      shift: 'وردية العشاء',
      waiter: 'فهد العتيبي',
      waiterRole: 'النادل',
      am: 'ص',
      pm: 'م',
      sep: '، ',
      areas: ['الصالة الداخلية', 'الجلسات الخارجية'],
      areasLabel: 'أقسام المطعم',
      decor: [
        ['المطبخ', 'المدخل'],
        ['باب الصالة', 'الحديقة']
      ],
      planLabel: 'مخطط الطاولات: {area}',
      freeOf: '{n} متاحة من {t}',
      table: 'طاولة {n}',
      state: { free: 'متاحة', seated: 'جالسون', ordered: 'طلبوا', bill: 'بانتظار الحساب' },
      stateHint: {
        free: 'جاهزة لاستقبال ضيوف',
        seated: 'جلسوا ولم يطلبوا بعد',
        ordered: 'الطلب عند المطبخ',
        bill: 'طُبعت لهم الفاتورة الأولية'
      },
      guests: {
        zero: 'لا ضيوف',
        one: 'ضيف واحد',
        two: 'ضيفان',
        few: '{n} ضيوف',
        many: '{n} ضيفًا',
        other: '{n} ضيف'
      },
      seats: {
        zero: 'بلا مقاعد',
        one: 'مقعد واحد',
        two: 'مقعدان',
        few: '{n} مقاعد',
        many: '{n} مقعدًا',
        other: '{n} مقعد'
      },
      items: {
        zero: 'لا أصناف',
        one: 'صنف واحد',
        two: 'صنفان',
        few: '{n} أصناف',
        many: '{n} صنفًا',
        other: '{n} صنف'
      },
      since: {
        zero: 'الآن',
        one: 'منذ دقيقة',
        two: 'منذ دقيقتين',
        few: 'منذ {n} دقائق',
        many: 'منذ {n} دقيقة',
        other: 'منذ {n} دقيقة'
      },
      minShort: '{n} د',
      unsentFlag: 'لم يُرسل للمطبخ: {items}',
      now: 'الخدمة الآن',
      kpiGuests: 'الضيوف الآن',
      kpiBusy: 'طاولات مشغولة',
      kpiOf: '{n} من {t}',
      kpiOpen: 'حسابات مفتوحة',
      legend: 'دليل الحالات',
      attention: 'تحتاج انتباهك',
      attnBill: 'طلبوا الحساب {since}',
      attnWait: 'جالسون ولم يطلبوا {since}',
      attnNone: 'لا شيء ينتظرك الآن، والخدمة ماشية تمام.',
      seatCta: 'أجلِس ضيوفًا',
      back: 'العودة إلى مخطط الطاولات',
      viewLabel: 'عرض الطاولة',
      viewOrder: 'الطلب',
      viewBill: 'الحساب',
      menuLabel: 'قائمة الطعام',
      courses: ['المقبلات', 'الأطباق الرئيسية', 'الحلويات', 'المشروبات'],
      orderOf: 'طلب طاولة {n}',
      guestsLabel: 'الضيوف',
      guestsStep: 'عدد الضيوف',
      unsent: 'لم يُرسل',
      sentAt: 'أُرسل {t}',
      voided: 'ملغى: {r}',
      noteKey: 'ملاحظة على {item}',
      voidKey: 'إلغاء {item}',
      emptyOrder: 'لم يُطلب شيء بعد',
      emptyHint: 'اختر الأصناف من القائمة، وتُرسل للمطبخ دفعة واحدة.',
      send: 'أرسل للمطبخ',
      sendN: 'أرسل للمطبخ ({n})',
      sentToast: 'أُرسل للمطبخ {items} · {t}',
      locked: 'بدأ الدفع، فلا يُعدَّل الطلب.',
      noteTitle: 'ملاحظة على {item}',
      noteQuick: 'ملاحظات سريعة',
      chips: [
        'بدون بصل',
        'حار',
        'بدون ملح',
        'الصوص على جنب',
        'استواء كامل',
        'حساسية من المكسرات',
        'صحن إضافي',
        'سكر خفيف'
      ],
      noteOther: 'ملاحظة أخرى للمطبخ',
      notePlaceholder: 'مثلًا: يُقدَّم مع المقبلات',
      saveNote: 'احفظ الملاحظة',
      cancel: 'إلغاء',
      voidTitle: 'إلغاء صنف وصل للمطبخ',
      voidBody: '«{item}» وصل للمطبخ {t}. اختر سبب الإلغاء ليُسجَّل في تقرير الوردية.',
      reasonsLabel: 'سبب الإلغاء',
      reasons: ['العميل ألغاه', 'أُدخل بالخطأ', 'تأخر كثيرًا', 'ملاحظة على جودة الطبق'],
      voidGo: 'ألغِ الصنف',
      voidToast: 'أُلغي «{item}»: {r}',
      seatTitle: 'إجلاس ضيوف',
      seatHow: 'كم عدد الضيوف؟',
      seatPick: 'الطاولة',
      seatSmall: 'أصغر من العدد',
      seatNone: 'لا توجد طاولة متاحة تكفي هذا العدد الآن.',
      seatGo: 'أجلِسهم',
      seatToast: 'جلس {guests} على طاولة {n}',
      prebill: 'الفاتورة الأولية',
      prebillNot: 'لم تُطبع بعد. اطبعها حين يطلب الضيوف الحساب.',
      prebillAt: 'طُبعت {t}، والطاولة بانتظار الحساب.',
      print: 'اطبع الفاتورة الأولية',
      reprint: 'أعد الطباعة',
      printedToast: 'طُبعت الفاتورة الأولية لطاولة {n}',
      split: 'تقسيم الحساب',
      splitLabel: 'طريقة التقسيم',
      modes: { one: 'حساب واحد', even: 'بالتساوي', items: 'حسب الأصناف' },
      modeSub: { one: 'يدفعه شخص واحد', even: 'أجزاء متساوية', items: 'كل صنف لصاحبه' },
      people: 'عدد الأشخاص',
      assign: 'من يدفع كل صنف؟',
      person: 'الشخص {n}',
      whole: 'الحساب كاملًا',
      lockedSplit: 'بدأ الدفع، فثُبِّت التقسيم.',
      parts: 'الدفعات',
      due: 'المطلوب',
      paidSoFar: 'المدفوع',
      left: 'المتبقي',
      cash: 'نقدًا',
      card: 'بطاقة',
      cardSub: 'مدى · فيزا · ماستركارد',
      payCash: 'ادفع {who} نقدًا',
      payCard: 'ادفع {who} بالبطاقة',
      paidBy: { cash: 'دُفع نقدًا {t}', card: 'دُفع بالبطاقة {t}' },
      noItems: 'لم يُحدَّد له صنف بعد',
      payTitle: 'دفع: {who}',
      given: 'المبلغ المستلم',
      givenNone: 'اختر مبلغًا أو اكتبه',
      change: 'الباقي للعميل',
      short: 'ينقص',
      confirm: 'أكّد الدفع',
      cardHint: 'اضغط «أرسل المبلغ للجهاز» ثم اطلب من العميل تقديم بطاقته أو جواله على الجهاز.',
      cardGo: 'أرسل المبلغ للجهاز',
      cardWait: 'بانتظار البطاقة على الجهاز…',
      cardOk: 'تمت الموافقة على الدفع',
      reader: { idle: 'جاهز', wait: 'قدّم البطاقة', ok: 'مقبولة' },
      paidToast: 'دُفع {who}: {amount}',
      doneTitle: 'دُفع الحساب كاملًا',
      doneSub: 'طاولة {n} صارت متاحة لضيوف جدد.',
      done: 'تم',
      receiptFoot: 'شكرًا لزيارتكم، بالعافية',
      methodBoth: 'نقدًا وبطاقة',
      freedToast: 'طاولة {n} متاحة الآن',
      menu: [
        ['حمص بالطحينة', 'زيت زيتون وصنوبر'],
        ['متبل', 'باذنجان مشوي على الفحم'],
        ['سمبوسة لحم', 'ست حبات مقرمشة'],
        ['شوربة عدس', 'مع ليمون وخبز محمّص'],
        ['سلطة فتوش', 'بدبس الرمان'],
        ['ورق عنب', 'بزيت الزيتون'],
        ['كبسة لحم', 'لحم غنم مع أرز بسمتي'],
        ['مندي دجاج', 'نصف دجاجة على الحطب'],
        ['مضغوط دجاج', 'أرز بالطماطم والبهارات'],
        ['جريش', 'قمح مجروش باللبن'],
        ['مرقوق', 'خضار ولحم وعجين رقيق'],
        ['سليق', 'أرز بالحليب مع دجاج'],
        ['مشاوي مشكلة', 'كباب وأوصال وشيش'],
        ['قرصان', 'بمرق اللحم والخضار'],
        ['كنافة', 'بالقشطة والفستق'],
        ['أم علي', 'بالمكسرات والحليب'],
        ['لقيمات', 'بدبس التمر والسمسم'],
        ['معصوب', 'موز وقشطة وعسل'],
        ['شاي بالنعناع', 'براد صغير'],
        ['قهوة عربية', 'دلة مع تمر'],
        ['لبن', 'بارد'],
        ['عصير برتقال', 'طازج'],
        ['مياه معدنية', 'قارورة صغيرة'],
        ['شاي كرك', 'بالهيل والزعفران']
      ]
    },
    en: {
      store: "Grandma's House",
      device: "Grandma's House server station",
      shift: 'Dinner shift',
      waiter: 'Fahad Alotaibi',
      waiterRole: 'Server',
      am: 'AM',
      pm: 'PM',
      sep: ', ',
      areas: ['Indoor hall', 'Terrace'],
      areasLabel: 'Dining areas',
      decor: [
        ['Kitchen', 'Entrance'],
        ['To the hall', 'Garden']
      ],
      planLabel: 'Floor plan: {area}',
      freeOf: '{n} of {t} free',
      table: 'Table {n}',
      state: { free: 'Free', seated: 'Seated', ordered: 'Ordered', bill: 'Waiting for bill' },
      stateHint: {
        free: 'Ready for guests',
        seated: 'Seated, nothing ordered yet',
        ordered: 'The order is with the kitchen',
        bill: 'Pre-bill printed for them'
      },
      guests: {
        zero: 'No guests',
        one: '{n} guest',
        two: '{n} guests',
        few: '{n} guests',
        many: '{n} guests',
        other: '{n} guests'
      },
      seats: {
        zero: 'No seats',
        one: '{n} seat',
        two: '{n} seats',
        few: '{n} seats',
        many: '{n} seats',
        other: '{n} seats'
      },
      items: {
        zero: 'no items',
        one: '{n} item',
        two: '{n} items',
        few: '{n} items',
        many: '{n} items',
        other: '{n} items'
      },
      since: {
        zero: 'just now',
        one: '{n} minute ago',
        two: '{n} minutes ago',
        few: '{n} minutes ago',
        many: '{n} minutes ago',
        other: '{n} minutes ago'
      },
      minShort: '{n} min',
      unsentFlag: 'Not sent to the kitchen: {items}',
      now: 'Service now',
      kpiGuests: 'Guests now',
      kpiBusy: 'Tables in use',
      kpiOf: '{n} of {t}',
      kpiOpen: 'Open checks',
      legend: 'Table states',
      attention: 'Needs you',
      attnBill: 'Asked for the bill {since}',
      attnWait: 'Seated, not ordered {since}',
      attnNone: 'Nothing is waiting on you. Service is running smoothly.',
      seatCta: 'Seat guests',
      back: 'Back to the floor plan',
      viewLabel: 'Table view',
      viewOrder: 'Order',
      viewBill: 'Bill',
      menuLabel: 'Menu',
      courses: ['Starters', 'Mains', 'Desserts', 'Drinks'],
      orderOf: 'Table {n} order',
      guestsLabel: 'Guests',
      guestsStep: 'guests',
      unsent: 'Not sent',
      sentAt: 'Sent {t}',
      voided: 'Voided: {r}',
      noteKey: 'Note for {item}',
      voidKey: 'Void {item}',
      emptyOrder: 'Nothing ordered yet',
      emptyHint: 'Pick dishes from the menu; they go to the kitchen together.',
      send: 'Send to kitchen',
      sendN: 'Send to kitchen ({n})',
      sentToast: '{items} sent to the kitchen · {t}',
      locked: 'Payment has started, so the order is locked.',
      noteTitle: 'Note for {item}',
      noteQuick: 'Quick notes',
      chips: [
        'No onion',
        'Spicy',
        'No salt',
        'Sauce on the side',
        'Well done',
        'Nut allergy',
        'Extra plate',
        'Less sugar'
      ],
      noteOther: 'Another note for the kitchen',
      notePlaceholder: 'e.g. serve with the starters',
      saveNote: 'Save note',
      cancel: 'Cancel',
      voidTitle: 'Void a dish the kitchen has',
      voidBody: '"{item}" reached the kitchen at {t}. Choose a reason; it goes into the shift report.',
      reasonsLabel: 'Reason',
      reasons: ['The guest cancelled it', 'Entered by mistake', 'Took too long', 'A problem with the dish'],
      voidGo: 'Void dish',
      voidToast: '"{item}" voided: {r}',
      seatTitle: 'Seat guests',
      seatHow: 'How many guests?',
      seatPick: 'Table',
      seatSmall: 'Too small',
      seatNone: 'No free table fits this many right now.',
      seatGo: 'Seat them',
      seatToast: '{guests} seated at table {n}',
      prebill: 'Pre-bill',
      prebillNot: 'Not printed yet. Print it when the guests ask for the bill.',
      prebillAt: 'Printed {t}; the table is waiting for the bill.',
      print: 'Print pre-bill',
      reprint: 'Print again',
      printedToast: 'Pre-bill printed for table {n}',
      split: 'Split the bill',
      splitLabel: 'How to split',
      modes: { one: 'One bill', even: 'Evenly', items: 'By item' },
      modeSub: { one: 'One person pays', even: 'Equal parts', items: 'Each pays for theirs' },
      people: 'People',
      assign: 'Who pays for each dish?',
      person: 'Guest {n}',
      whole: 'Whole bill',
      lockedSplit: 'Payment has started, so the split is fixed.',
      parts: 'Payments',
      due: 'Due',
      paidSoFar: 'Paid',
      left: 'Left to pay',
      cash: 'Cash',
      card: 'Card',
      cardSub: 'mada · Visa · Mastercard',
      payCash: 'Pay {who} in cash',
      payCard: 'Pay {who} by card',
      paidBy: { cash: 'Paid in cash {t}', card: 'Paid by card {t}' },
      noItems: 'No dishes yet',
      payTitle: 'Payment: {who}',
      given: 'Cash received',
      givenNone: 'Pick or type an amount',
      change: 'Change to give',
      short: 'Still short',
      confirm: 'Confirm payment',
      cardHint: 'Press "Send to reader", then ask the guest to present their card or phone on the reader.',
      cardGo: 'Send to reader',
      cardWait: 'Waiting for the card on the reader…',
      cardOk: 'Payment approved',
      reader: { idle: 'Ready', wait: 'Present card', ok: 'Approved' },
      paidToast: '{who} paid: {amount}',
      doneTitle: 'Bill paid in full',
      doneSub: 'Table {n} is free for new guests.',
      done: 'Done',
      receiptFoot: 'Thank you for dining with us',
      methodBoth: 'Cash and card',
      freedToast: 'Table {n} is free now',
      menu: [
        ['Hummus with tahini', 'Olive oil and pine nuts'],
        ['Mutabbal', 'Charcoal-grilled eggplant'],
        ['Meat sambousek', 'Six crispy pieces'],
        ['Lentil soup', 'With lemon and croutons'],
        ['Fattoush salad', 'Pomegranate molasses'],
        ['Vine leaves', 'In olive oil'],
        ['Lamb kabsa', 'Lamb with basmati rice'],
        ['Chicken mandi', 'Half a chicken, wood-fired'],
        ['Chicken madghout', 'Spiced tomato rice'],
        ['Jareesh', 'Cracked wheat with laban'],
        ['Margoog', 'Vegetables, lamb and thin dough'],
        ['Saleeg', 'Creamy rice with chicken'],
        ['Mixed grill', 'Kebab, lamb cubes, shish'],
        ['Gursan', 'In lamb and vegetable broth'],
        ['Kunafa', 'With cream and pistachio'],
        ['Umm Ali', 'With nuts and milk'],
        ['Luqaimat', 'Date syrup and sesame'],
        ['Masoub', 'Banana, cream and honey'],
        ['Mint tea', 'Small pot'],
        ['Arabic coffee', 'Dallah with dates'],
        ['Laban', 'Chilled'],
        ['Orange juice', 'Fresh'],
        ['Mineral water', 'Small bottle'],
        ['Karak tea', 'Cardamom and saffron']
      ]
    }
  };

  // The menu, in TEXT.menu's order: its id, course (0 starters, 1 mains, 2 desserts, 3 drinks), price with VAT, tone.
  var MENU = [
    { id: 'hummus', c: 0, p: 18, t: 3 },
    { id: 'mutabbal', c: 0, p: 19, t: 5 },
    { id: 'sambousek', c: 0, p: 22, t: 2 },
    { id: 'lentil', c: 0, p: 16, t: 4 },
    { id: 'fattoush', c: 0, p: 21, t: 1 },
    { id: 'vine', c: 0, p: 24, t: 6 },
    { id: 'kabsa', c: 1, p: 68, t: 2 },
    { id: 'mandi', c: 1, p: 52, t: 4 },
    { id: 'madghout', c: 1, p: 48, t: 5 },
    { id: 'jareesh', c: 1, p: 34, t: 3 },
    { id: 'margoog', c: 1, p: 42, t: 6 },
    { id: 'saleeg', c: 1, p: 46, t: 7 },
    { id: 'grill', c: 1, p: 79, t: 1 },
    { id: 'gursan', c: 1, p: 38, t: 8 },
    { id: 'kunafa', c: 2, p: 28, t: 2 },
    { id: 'ummali', c: 2, p: 24, t: 5 },
    { id: 'luqaimat', c: 2, p: 19, t: 4 },
    { id: 'masoub', c: 2, p: 26, t: 3 },
    { id: 'tea', c: 3, p: 8, t: 1 },
    { id: 'coffee', c: 3, p: 25, t: 2 },
    { id: 'laban', c: 3, p: 7, t: 3 },
    { id: 'juice', c: 3, p: 16, t: 4 },
    { id: 'water', c: 3, p: 3, t: 5 },
    { id: 'karak', c: 3, p: 9, t: 6 }
  ];

  // The tables as they stand: area, shape, seats, and their place on a 12-column, 5-row plan (column, row, span).
  var TABLES = [
    { id: 1, area: 0, shape: 'round', seats: 2, c: 1, r: 1, w: 3, h: 2 },
    { id: 2, area: 0, shape: 'square', seats: 4, c: 4, r: 1, w: 3, h: 2 },
    { id: 3, area: 0, shape: 'square', seats: 4, c: 7, r: 1, w: 3, h: 2 },
    { id: 4, area: 0, shape: 'round', seats: 4, c: 10, r: 1, w: 3, h: 2 },
    { id: 5, area: 0, shape: 'long', seats: 6, c: 1, r: 4, w: 4, h: 2 },
    { id: 6, area: 0, shape: 'square', seats: 4, c: 5, r: 4, w: 3, h: 2 },
    { id: 7, area: 0, shape: 'round', seats: 4, c: 8, r: 4, w: 3, h: 2 },
    { id: 8, area: 0, shape: 'round', seats: 2, c: 11, r: 4, w: 2, h: 2 },
    { id: 9, area: 1, shape: 'round', seats: 2, c: 1, r: 1, w: 3, h: 2 },
    { id: 10, area: 1, shape: 'square', seats: 4, c: 5, r: 1, w: 3, h: 2 },
    { id: 11, area: 1, shape: 'round', seats: 4, c: 9, r: 1, w: 4, h: 2 },
    { id: 12, area: 1, shape: 'long', seats: 8, c: 3, r: 4, w: 8, h: 2 }
  ];

  var CLOCK = 19 * 60 + 40; // 7:40 PM
  // Who sits where at the start: state, guests, minutes seated, lines [item, qty, minutes since sent (null: not
  // sent), note chips], minutes since the pre-bill.
  var START = {
    2: { state: 'seated', guests: 2, ago: 4 },
    3: {
      state: 'ordered',
      guests: 3,
      ago: 38,
      lines: [
        ['mandi', 1, 31],
        ['madghout', 1, 31, [1]],
        ['saleeg', 1, 31],
        ['laban', 3, 31]
      ]
    },
    4: {
      state: 'ordered',
      guests: 4,
      ago: 26,
      lines: [
        ['hummus', 1, 19],
        ['fattoush', 1, 19],
        ['laban', 2, 19],
        ['tea', 2, 19],
        ['kabsa', 1, null, [0]],
        ['mandi', 1, null]
      ]
    },
    6: {
      state: 'ordered',
      guests: 2,
      ago: 15,
      lines: [
        ['lentil', 2, 9],
        ['grill', 1, 9, [4]],
        ['tea', 1, 9]
      ]
    },
    7: {
      state: 'bill',
      guests: 2,
      ago: 64,
      printed: 3,
      lines: [
        ['mutabbal', 1, 58],
        ['sambousek', 1, 58],
        ['grill', 1, 51],
        ['jareesh', 1, 51],
        ['ummali', 1, 20],
        ['tea', 1, 20]
      ]
    },
    9: {
      state: 'ordered',
      guests: 2,
      ago: 22,
      lines: [
        ['karak', 2, 18],
        ['luqaimat', 1, 18]
      ]
    },
    11: { state: 'seated', guests: 3, ago: 2 },
    12: {
      state: 'ordered',
      guests: 7,
      ago: 51,
      lines: [
        ['fattoush', 2, 44],
        ['kabsa', 3, 40],
        ['grill', 2, 40, [4]],
        ['coffee', 1, 44]
      ]
    }
  };

  function freshBill(guests) {
    return { mode: 'one', n: Math.max(2, Math.min(guests || 2, 8)), assign: {}, paid: [] };
  }

  function start() {
    var seq = 0;
    return {
      clock: CLOCK,
      area: 0,
      cur: 4,
      open: null,
      view: 'order',
      cat: 0,
      tables: TABLES.map(function (t) {
        var s = START[t.id] || {};
        return {
          id: t.id,
          state: s.state || 'free',
          guests: s.guests || 0,
          at: s.ago == null ? null : CLOCK - s.ago,
          printed: s.printed == null ? null : CLOCK - s.printed,
          lines: (s.lines || []).map(function (l) {
            seq += 1;
            return {
              id: seq,
              item: l[0],
              qty: l[1],
              sent: l[2] == null ? null : CLOCK - l[2],
              chips: (l[3] || []).slice(),
              text: '',
              void: null
            };
          }),
          bill: freshBill(s.guests)
        };
      }),
      seq: seq,
      modal: null,
      reader: 'idle',
      toast: null,
      receipt: null,
      invoice: 4816,
      focus: null
    };
  }

  function fill(s, v) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
      return Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
    });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function cents(n) {
    return Math.round(n * 100) / 100;
  }
  function itemOf(id) {
    for (var i = 0; i < MENU.length; i++) if (MENU[i].id === id) return { m: MENU[i], i: i };
    return { m: MENU[0], i: 0 };
  }
  function placeOf(id) {
    return TABLES[id - 1];
  }
  function tableOf(st, id) {
    return st.tables[id - 1];
  }
  // The dishes on the check (a voided one stays on the order, struck through, but is not charged).
  function charged(t) {
    return t.lines.filter(function (l) {
      return !l.void;
    });
  }
  function unsentOf(t) {
    return t.lines.filter(function (l) {
      return !l.void && l.sent == null;
    });
  }
  function qtyOf(lines) {
    return lines.reduce(function (a, l) {
      return a + l.qty;
    }, 0);
  }
  function guestOf(t, l, i) {
    var g = t.bill.assign[l.id];
    return Math.min(t.bill.n, g || (i % t.bill.n) + 1);
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var pk = ctx.pos;
    if (!pk) return el('div');
    var rules =
      typeof Intl !== 'undefined' && Intl.PluralRules ? new Intl.PluralRules(ctx.lang === 'en' ? 'en' : 'ar') : null;

    function plural(forms, n) {
      var k = rules ? rules.select(n) : n === 1 ? 'one' : 'other';
      return fill(forms[k] || forms.other, { n: ctx.num(n) });
    }
    function time(min) {
      var h = Math.floor(min / 60) % 24;
      return (
        ctx.num(h % 12 || 12) + ':' + ctx.num(min % 60, { minimumIntegerDigits: 2 }) + ' ' + (h < 12 ? T.am : T.pm)
      );
    }
    function tableName(id) {
      return fill(T.table, { n: ctx.num(id) });
    }
    function itemName(id) {
      return T.menu[itemOf(id).i][0];
    }
    function noteText(l) {
      var parts = l.chips.map(function (c) {
        return T.chips[c];
      });
      if (l.text && l.text.trim()) parts.push(l.text.trim());
      return parts.join(T.sep);
    }
    function sumOf(lines) {
      return pk.sum(
        lines.map(function (l) {
          return { qty: l.qty, price: itemOf(l.item).m.p };
        })
      );
    }
    function lineAmount(l) {
      return cents(l.qty * itemOf(l.item).m.p);
    }
    function btn(cls, k, text) {
      var b = el('button', cls, text);
      b.type = 'button';
      if (k) b.setAttribute('data-k', k);
      return b;
    }
    function main(label, k) {
      var b = ctx.button(label);
      b.setAttribute('data-k', k);
      if (b.tagName === 'BUTTON') b.type = 'button';
      return b;
    }
    function toast(text, glyph) {
      var stamp = Date.now() + Math.random();
      S.toast = { text: text, glyph: glyph || 'check', at: stamp };
      ctx.later(3200, function (st) {
        if (st.toast && st.toast.at === stamp) st.toast = null;
      });
    }
    // A radio group's arrows: move and choose.
    function radioKeys(box, sel) {
      box.addEventListener('keydown', function (e) {
        var fwd = ctx.lang === 'en' ? 'ArrowRight' : 'ArrowLeft';
        var bwd = ctx.lang === 'en' ? 'ArrowLeft' : 'ArrowRight';
        var step = e.key === 'ArrowDown' || e.key === fwd ? 1 : e.key === 'ArrowUp' || e.key === bwd ? -1 : 0;
        if (!step) return;
        var list = Array.prototype.filter.call(box.querySelectorAll(sel), function (n) {
          return !n.disabled;
        });
        var at = list.indexOf(box.getRootNode().activeElement);
        if (at === -1) return;
        e.preventDefault();
        var n = list[(at + step + list.length) % list.length];
        n.focus();
        n.click();
      });
    }

    var open = S.open ? tableOf(S, S.open) : null;
    var screen;

    /* ------------------------------------------------------------------ the floor plan */

    function openTable(id) {
      var t = tableOf(S, id);
      S.focus = 'pt-back';
      ctx.set(function (st) {
        st.open = id;
        st.cur = id;
        st.cat = 0;
        st.view = t.state === 'bill' ? 'bill' : 'order';
      });
    }
    function bestFit(guests, want) {
      var free = S.tables.filter(function (t) {
        return t.state === 'free' && placeOf(t.id).seats >= guests;
      });
      if (
        want &&
        free.some(function (t) {
          return t.id === want;
        })
      )
        return want;
      free.sort(function (a, b) {
        return placeOf(a.id).seats - placeOf(b.id).seats || a.id - b.id;
      });
      return free.length ? free[0].id : null;
    }
    function seatOpen(id) {
      var g = id ? Math.min(2, placeOf(id).seats) : 2;
      ctx.set({
        modal: { kind: 'seat', guests: g, table: id ? id : bestFit(g), from: id ? 'pt-t-' + id : 'pt-seat-cta' }
      });
    }

    function tableKey(t) {
      var p = placeOf(t.id);
      var spot = el('div', 'pt-spot pt-spot--' + p.shape + ' pt-s-' + t.state);
      spot.style.setProperty('--pt-col', p.c + ' / span ' + p.w);
      spot.style.setProperty('--pt-row', p.r + 1 + ' / span ' + p.h);
      var box = el('div', 'pt-box');
      // Drawn to scale: a two-seat table is smaller than a four-seat one; a long table grows with its seats.
      box.style.setProperty('--pt-k', p.seats <= 2 ? '0.74' : p.shape === 'round' ? '1' : '0.86');
      box.style.setProperty('--pt-len', p.seats * 46 + 'px');
      // The chairs: filled for the guests sitting.
      var chairs = el('span', 'pt-chairs');
      chairs.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < p.seats; i++) {
        var x;
        var y;
        if (p.shape === 'round') {
          var a = (2 * Math.PI * i) / p.seats + Math.PI / p.seats - Math.PI / 2;
          x = 50 + 43 * Math.cos(a);
          y = 50 + 43 * Math.sin(a);
        } else if (p.shape === 'square') {
          var sq =
            p.seats === 2
              ? [
                  [7, 50],
                  [93, 50]
                ]
              : [
                  [50, 7],
                  [93, 50],
                  [50, 93],
                  [7, 50]
                ];
          x = sq[i][0];
          y = sq[i][1];
        } else {
          var half = p.seats / 2;
          x = (100 * ((i % half) + 1)) / (half + 1);
          y = i < half ? 7 : 93;
        }
        var ch = el('span', 'pt-chair' + (i < t.guests ? ' pt-chair--on' : ''));
        ch.style.setProperty('--pt-x', Math.round(x * 10) / 10 + '%');
        ch.style.setProperty('--pt-y', Math.round(y * 10) / 10 + '%');
        chairs.appendChild(ch);
      }
      box.appendChild(chairs);

      var b = btn('pt-table', 'pt-t-' + t.id);
      b.tabIndex = t.id === S.cur ? 0 : -1;
      b.appendChild(el('span', 'pt-table-n', ctx.num(t.id)));
      var meta = el('span', 'pt-table-meta');
      var mins = t.at == null ? 0 : S.clock - t.at;
      if (t.state === 'free') meta.appendChild(el('span', null, plural(T.seats, p.seats)));
      else {
        meta.appendChild(el('span', null, plural(T.guests, t.guests)));
        var m = el('span', 'pt-table-min');
        m.appendChild(pk.glyph('clock'));
        m.appendChild(el('span', null, fill(T.minShort, { n: ctx.num(mins) })));
        meta.appendChild(m);
      }
      b.appendChild(meta);
      var pill = el('span', 'pt-pill');
      pill.appendChild(pk.glyph(GLYPH[t.state]));
      pill.appendChild(el('span', null, T.state[t.state]));
      b.appendChild(pill);
      var unsent = qtyOf(unsentOf(t));
      if (unsent) {
        var flag = el('span', 'pt-flag');
        flag.setAttribute('aria-hidden', 'true');
        flag.appendChild(pk.glyph('send'));
        flag.appendChild(el('span', null, ctx.num(unsent)));
        b.appendChild(flag);
      }
      var said = [tableName(t.id), T.state[t.state]];
      if (t.state === 'free') said.push(plural(T.seats, p.seats));
      else said.push(plural(T.guests, t.guests), plural(T.since, mins));
      if (unsent) said.push(fill(T.unsentFlag, { items: plural(T.items, unsent) }));
      b.setAttribute('aria-label', said.join(T.sep));
      b.addEventListener('focus', function () {
        ctx.keep({ cur: t.id });
        Array.prototype.forEach.call(b.closest('.pt-plan').querySelectorAll('.pt-table'), function (n) {
          n.tabIndex = n === b ? 0 : -1;
        });
      });
      b.addEventListener('click', function () {
        if (t.state === 'free') seatOpen(t.id);
        else openTable(t.id);
      });
      box.appendChild(b);
      spot.appendChild(box);
      return spot;
    }

    function floor() {
      var wrap = el('section', 'pt-floor');
      var head = el('div', 'pt-floor-head');
      head.appendChild(
        pk.cats(
          T.areas.map(function (a, i) {
            return { id: i, label: a };
          }),
          S.area,
          function (id) {
            S.focus = 'pt-area-' + id;
            var first = S.tables.filter(function (t) {
              return placeOf(t.id).area === id;
            })[0];
            ctx.set({ area: id, cur: first.id });
          },
          { k: 'pt-area', label: T.areasLabel }
        )
      );
      var inArea = S.tables.filter(function (t) {
        return placeOf(t.id).area === S.area;
      });
      var free = el(
        'span',
        'pt-floor-free',
        fill(T.freeOf, {
          n: ctx.num(
            inArea.filter(function (t) {
              return t.state === 'free';
            }).length
          ),
          t: ctx.num(inArea.length)
        })
      );
      free.setAttribute('role', 'status');
      head.appendChild(free);
      wrap.appendChild(head);

      var plan = el('div', 'pt-plan');
      plan.setAttribute('role', 'group');
      plan.setAttribute('aria-label', fill(T.planLabel, { area: T.areas[S.area] }));
      var top = el('span', 'pt-decor pt-decor--top', T.decor[S.area][0]);
      top.setAttribute('aria-hidden', 'true');
      plan.appendChild(top);
      if (
        !inArea.some(function (t) {
          return t.id === S.cur;
        })
      )
        S.cur = inArea[0].id;
      inArea.forEach(function (t) {
        plan.appendChild(tableKey(t));
      });
      var bottom = el('span', 'pt-decor pt-decor--bottom', T.decor[S.area][1]);
      bottom.setAttribute('aria-hidden', 'true');
      plan.appendChild(bottom);
      // The arrows go to the nearest table in their direction, as the tables stand on the plan.
      plan.addEventListener('keydown', function (e) {
        var dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (!dirs[e.key] && e.key !== 'Home' && e.key !== 'End') return;
        var list = Array.prototype.slice.call(plan.querySelectorAll('.pt-table'));
        var at = list.indexOf(plan.getRootNode().activeElement);
        if (at === -1) return;
        e.preventDefault();
        var to = null;
        if (e.key === 'Home') to = list[0];
        else if (e.key === 'End') to = list[list.length - 1];
        else {
          var d = dirs[e.key];
          var c = function (n) {
            var r = n.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
          };
          var from = c(list[at]);
          var best = Infinity;
          list.forEach(function (n, i) {
            if (i === at) return;
            var p = c(n);
            var dx = p[0] - from[0];
            var dy = p[1] - from[1];
            var along = dx * d[0] + dy * d[1];
            if (along <= 4) return;
            var score = along + 2.5 * Math.abs(d[0] ? dy : dx);
            if (score < best) {
              best = score;
              to = n;
            }
          });
        }
        if (to) to.focus();
      });
      wrap.appendChild(plan);
      return wrap;
    }

    function floorSide() {
      var busy = S.tables.filter(function (t) {
        return t.state !== 'free';
      });
      var panel = el('div', 'pt-panel');
      panel.setAttribute('data-scroll', 'pt-panel');
      var h = el('div', 'pt-panel-head');
      h.appendChild(el('h2', null, T.now));
      h.appendChild(el('span', 'pt-muted', time(S.clock)));
      panel.appendChild(h);

      var kpis = el('dl', 'pt-kpis');
      function kpi(label, value) {
        var d = el('div', 'pt-kpi');
        d.appendChild(el('dt', 'pt-kpi-label', label));
        var v = el('dd', 'pt-kpi-value');
        v.appendChild(typeof value === 'string' ? document.createTextNode(value) : value);
        d.appendChild(v);
        kpis.appendChild(d);
      }
      kpi(
        T.kpiGuests,
        ctx.num(
          busy.reduce(function (a, t) {
            return a + t.guests;
          }, 0)
        )
      );
      kpi(T.kpiBusy, fill(T.kpiOf, { n: ctx.num(busy.length), t: ctx.num(S.tables.length) }));
      kpi(
        T.kpiOpen,
        pk.money(
          cents(
            busy.reduce(function (a, t) {
              return a + sumOf(charged(t)).due;
            }, 0)
          )
        )
      );
      kpis.setAttribute('aria-live', 'polite');
      panel.appendChild(kpis);

      var leg = el('section', 'pt-legend');
      leg.appendChild(el('h3', 'pt-sub', T.legend));
      var dl = el('ul', 'pt-leg-list');
      ['free', 'seated', 'ordered', 'bill'].forEach(function (s) {
        var li = el('li', 'pt-leg pt-s-' + s);
        var mark = el('span', 'pt-leg-mark');
        mark.setAttribute('aria-hidden', 'true');
        mark.appendChild(pk.glyph(GLYPH[s]));
        li.appendChild(mark);
        var w = el('span', 'pt-leg-words');
        w.appendChild(el('strong', null, T.state[s]));
        w.appendChild(el('span', null, T.stateHint[s]));
        li.appendChild(w);
        li.appendChild(
          el(
            'span',
            'pt-leg-n',
            ctx.num(
              S.tables.filter(function (t) {
                return t.state === s;
              }).length
            )
          )
        );
        dl.appendChild(li);
      });
      leg.appendChild(dl);
      panel.appendChild(leg);

      var att = el('section', 'pt-attn');
      att.appendChild(el('h3', 'pt-sub', T.attention));
      var items = [];
      S.tables.forEach(function (t) {
        if (t.state === 'bill')
          items.push({ t: t, rank: 0, text: fill(T.attnBill, { since: plural(T.since, S.clock - t.printed) }) });
        var un = qtyOf(unsentOf(t));
        if (un) items.push({ t: t, rank: 1, text: fill(T.unsentFlag, { items: plural(T.items, un) }) });
        if (t.state === 'seated' && !t.lines.length && S.clock - t.at >= 3)
          items.push({ t: t, rank: 2, text: fill(T.attnWait, { since: plural(T.since, S.clock - t.at) }) });
      });
      items.sort(function (a, b) {
        return a.rank - b.rank || a.t.id - b.t.id;
      });
      if (!items.length) att.appendChild(el('p', 'pt-muted', T.attnNone));
      else {
        var ul = el('ul', 'pt-attn-list');
        items.forEach(function (it, i) {
          var li = el('li');
          var b = btn('pt-attn-key pt-s-' + it.t.state, 'pt-attn-' + it.t.id + '-' + it.rank);
          var mark = el('span', 'pt-leg-mark');
          mark.setAttribute('aria-hidden', 'true');
          mark.appendChild(el('span', 'pt-leg-num', ctx.num(it.t.id)));
          b.appendChild(mark);
          var w = el('span', 'pt-leg-words');
          w.appendChild(el('strong', null, tableName(it.t.id)));
          w.appendChild(el('span', null, it.text));
          b.appendChild(w);
          b.appendChild(pk.glyph('back'));
          b.lastChild.classList.add('pt-chev');
          b.lastChild.removeAttribute('data-mirror');
          b.addEventListener('click', function () {
            openTable(it.t.id);
          });
          li.appendChild(b);
          ul.appendChild(li);
          if (i > 4) li.hidden = true;
        });
        att.appendChild(ul);
      }
      panel.appendChild(att);

      var foot = el('div', 'pt-side-foot');
      var seat = main(T.seatCta, 'pt-seat-cta');
      seat.addEventListener('click', function () {
        seatOpen(null);
      });
      seat.disabled = !bestFit(1);
      foot.appendChild(seat);
      return [panel, foot];
    }

    /* ------------------------------------------------------------------ an open table: the menu and the order */

    function locked(t) {
      return t.bill.paid.length > 0;
    }
    function addItem(id) {
      ctx.set(function (st) {
        var t = tableOf(st, st.open);
        var same = t.lines.filter(function (l) {
          return l.item === id && l.sent == null && !l.void && !l.chips.length && !l.text;
        })[0];
        if (same) same.qty += 1;
        else {
          st.seq += 1;
          t.lines.push({ id: st.seq, item: id, qty: 1, sent: null, chips: [], text: '', void: null });
        }
      });
    }
    function sendAll() {
      var t = open;
      var n = qtyOf(unsentOf(t));
      if (!n) return;
      var at = S.clock;
      toast(fill(T.sentToast, { items: plural(T.items, n), t: time(at) }), 'kitchen');
      S.focus = 'pt-send';
      ctx.set(function (st) {
        var tt = tableOf(st, st.open);
        unsentOf(tt).forEach(function (l) {
          l.sent = at;
        });
        // New dishes after the pre-bill: the table is back to ordering.
        if (tt.state === 'bill') tt.printed = null;
        tt.state = 'ordered';
        st.clock += 1;
      });
    }

    function menu(t) {
      var wrap = el('section', 'pt-menu');
      wrap.setAttribute('aria-label', T.menuLabel);
      wrap.appendChild(
        pk.cats(
          T.courses.map(function (c, i) {
            return { id: i, label: c };
          }),
          S.cat,
          function (id) {
            S.focus = 'pt-cat-' + id;
            ctx.set({ cat: id });
          },
          { k: 'pt-cat', label: T.menuLabel }
        )
      );
      var lock = locked(t);
      if (lock) wrap.appendChild(ctx.alert('info', '', T.locked));
      var items = [];
      MENU.forEach(function (m, i) {
        if (m.c !== S.cat) return;
        var count = qtyOf(
          charged(t).filter(function (l) {
            return l.item === m.id;
          })
        );
        items.push({ id: m.id, label: T.menu[i][0], sub: T.menu[i][1], price: m.p, tone: m.t, count: count });
      });
      var grid = pk.tiles(items, { onPick: addItem, k: 'pt-tile', label: T.courses[S.cat], cols: 4 });
      // Once payment has started the order is locked: the tiles add nothing.
      if (lock)
        Array.prototype.forEach.call(grid.querySelectorAll('.ps-tile'), function (n) {
          n.disabled = true;
        });
      wrap.appendChild(grid);
      return wrap;
    }

    function chip(cls, glyph, text) {
      var c = el('span', 'pt-chip ' + cls);
      if (glyph) c.appendChild(pk.glyph(glyph));
      c.appendChild(el('span', null, text));
      return c;
    }

    function lineRow(t, l, lock) {
      var name = itemName(l.item);
      var li = el('li', 'pt-line' + (l.void ? ' pt-line--void' : l.sent == null ? ' pt-line--new' : ''));
      var top = el('div', 'pt-line-top');
      var nm = el('span', 'pt-line-name');
      if (l.sent != null || lock) nm.appendChild(el('span', 'pt-line-x', ctx.num(l.qty) + '×'));
      nm.appendChild(el('span', null, name));
      top.appendChild(nm);
      var amt = el('span', 'pt-line-amt');
      amt.appendChild(pk.money(lineAmount(l)));
      top.appendChild(amt);
      li.appendChild(top);
      var note = noteText(l);
      if (note) {
        var n = el('span', 'pt-line-note');
        n.appendChild(pk.glyph('note'));
        n.appendChild(el('span', null, note));
        li.appendChild(n);
      }
      var foot = el('div', 'pt-line-foot');
      if (l.void) foot.appendChild(chip('pt-chip--void', 'close', fill(T.voided, { r: T.reasons[l.void - 1] })));
      else if (l.sent == null) foot.appendChild(chip('pt-chip--new', 'clock', T.unsent));
      else foot.appendChild(chip('pt-chip--sent', 'kitchen', fill(T.sentAt, { t: time(l.sent) })));
      var keys = el('div', 'pt-line-keys');
      if (!l.void && !lock) {
        if (l.sent == null) {
          keys.appendChild(
            pk.iconKey(
              'note',
              fill(T.noteKey, { item: name }),
              function () {
                ctx.set({
                  modal: { kind: 'note', line: l.id, chips: l.chips.slice(), text: l.text, from: 'pt-note-' + l.id }
                });
              },
              'pt-note-' + l.id
            )
          );
          keys.appendChild(
            pk.stepper(l.qty, {
              k: 'pt-q-' + l.id,
              label: name,
              onChange: function (q) {
                if (q <= 0) S.focus = 'pt-send';
                ctx.set(function (st) {
                  var tt = tableOf(st, st.open);
                  if (q <= 0)
                    tt.lines = tt.lines.filter(function (x) {
                      return x.id !== l.id;
                    });
                  else
                    tt.lines.forEach(function (x) {
                      if (x.id === l.id) x.qty = q;
                    });
                });
              }
            })
          );
        } else
          keys.appendChild(
            pk.iconKey(
              'trash',
              fill(T.voidKey, { item: name }),
              function () {
                ctx.set({ modal: { kind: 'void', line: l.id, reason: 0, from: 'pt-void-' + l.id } });
              },
              'pt-void-' + l.id
            )
          );
      }
      foot.appendChild(keys);
      li.appendChild(foot);
      return li;
    }

    function orderSide(t) {
      var lock = locked(t);
      var head = el('div', 'pt-oh');
      var title = el('div', 'pt-oh-title');
      title.appendChild(el('h2', null, fill(T.orderOf, { n: ctx.num(t.id) })));
      title.appendChild(el('span', 'pt-muted', T.waiter));
      head.appendChild(title);
      var g = el('div', 'pt-oh-guests');
      var gl = el('span', 'pt-oh-label');
      gl.appendChild(pk.glyph('person'));
      gl.appendChild(el('span', null, T.guestsLabel));
      g.appendChild(gl);
      g.appendChild(
        pk.stepper(t.guests, {
          k: 'pt-guests',
          label: T.guestsStep,
          min: 1,
          max: 12,
          onChange: function (q) {
            ctx.set(function (st) {
              tableOf(st, st.open).guests = q;
            });
          }
        })
      );
      head.appendChild(g);

      var list = el('div', 'pt-order');
      list.setAttribute('data-scroll', 'pt-order');
      list.setAttribute('aria-label', fill(T.orderOf, { n: ctx.num(t.id) }));
      list.setAttribute('role', 'region');
      if (!t.lines.length) {
        var none = el('div', 'ps-empty');
        none.appendChild(pk.glyph('note'));
        none.appendChild(el('strong', null, T.emptyOrder));
        none.appendChild(el('span', null, T.emptyHint));
        list.appendChild(none);
      }
      T.courses.forEach(function (c, ci) {
        var lines = t.lines.filter(function (l) {
          return itemOf(l.item).m.c === ci;
        });
        if (!lines.length) return;
        var h = el('h3', 'pt-course');
        h.appendChild(el('span', null, c));
        h.appendChild(
          el(
            'span',
            'pt-course-n',
            plural(
              T.items,
              qtyOf(
                lines.filter(function (l) {
                  return !l.void;
                })
              )
            )
          )
        );
        list.appendChild(h);
        var ul = el('ul', 'pt-lines');
        lines.forEach(function (l) {
          ul.appendChild(lineRow(t, l, lock));
        });
        list.appendChild(ul);
      });

      var foot = el('div', 'pt-side-foot');
      var sum = sumOf(charged(t));
      foot.appendChild(pk.totals(sum));
      var n = qtyOf(unsentOf(t));
      var send = main(n ? fill(T.sendN, { n: ctx.num(n) }) : T.send, 'pt-send');
      send.disabled = !n;
      send.addEventListener('click', sendAll);
      foot.appendChild(send);
      return [head, list, foot];
    }

    /* ------------------------------------------------------------------ the bill */

    function partsOf(t) {
      var b = t.bill;
      var lines = charged(t);
      var due = sumOf(lines).due;
      if (b.mode === 'one') return [{ i: 1, who: T.whole, amount: due, lines: lines }];
      var out = [];
      if (b.mode === 'even') {
        var each = Math.floor((due * 100) / b.n) / 100;
        for (var i = 1; i <= b.n; i++)
          out.push({
            i: i,
            who: fill(T.person, { n: ctx.num(i) }),
            amount: i === b.n ? cents(due - each * (b.n - 1)) : each,
            lines: []
          });
        return out;
      }
      for (var g = 1; g <= b.n; g++) out.push({ i: g, who: fill(T.person, { n: ctx.num(g) }), amount: 0, lines: [] });
      lines.forEach(function (l, li) {
        var p = out[guestOf(t, l, li) - 1];
        p.lines.push(l);
        p.amount = cents(p.amount + lineAmount(l));
      });
      return out;
    }
    function paidOf(t, i) {
      return t.bill.paid.filter(function (p) {
        return p.part === i;
      })[0];
    }

    // Records a part's payment; once every part is paid the receipt shows and the table is free.
    function record(st, tid, part, method, amount, given) {
      var t = tableOf(st, tid);
      t.bill.paid.push({ part: part.i, method: method, amount: amount, given: given, at: st.clock });
      st.clock += 1;
      st.modal = null;
      st.reader = 'idle';
      var parts = partsOf(t);
      var all = parts.every(function (p) {
        return p.amount <= 0 || paidOf(t, p.i);
      });
      if (!all) {
        st.focus = 'pt-part-' + part.i + '-paid';
        toast(fill(T.paidToast, { who: part.who, amount: ctx.moneyText(amount) }));
        return;
      }
      st.invoice += 1;
      st.receipt = {
        table: t.id,
        guests: t.guests,
        lines: charged(t).map(function (l) {
          return { item: l.item, qty: l.qty, chips: l.chips.slice(), text: l.text };
        }),
        paid: t.bill.paid.slice(),
        number: st.invoice,
        at: st.clock
      };
      t.state = 'free';
      t.guests = 0;
      t.at = null;
      t.printed = null;
      t.lines = [];
      t.bill = freshBill(2);
      st.open = null;
      st.area = placeOf(t.id).area;
      st.cur = t.id;
      st.modal = { kind: 'receipt', from: 'pt-t-' + t.id };
      toast(fill(T.freedToast, { n: ctx.num(t.id) }));
    }

    function bill(t) {
      var b = t.bill;
      var lock = locked(t);
      var lines = charged(t);
      var sum = sumOf(lines);
      var parts = partsOf(t);
      var wrap = el('section', 'pt-bill');
      wrap.setAttribute('aria-label', T.viewBill);

      var col1 = el('div', 'pt-col');
      var pre = el('section', 'pt-card');
      var ph = el('h2', null);
      ph.appendChild(pk.glyph('receipt'));
      ph.appendChild(el('span', null, T.prebill));
      pre.appendChild(ph);
      var row = el('div', 'pt-card-row');
      row.appendChild(
        el('p', 'pt-muted', t.printed == null ? T.prebillNot : fill(T.prebillAt, { t: time(t.printed) }))
      );
      row.appendChild(
        pk.key(t.printed == null ? T.print : T.reprint, {
          glyph: 'print',
          k: 'pt-print',
          disabled: !lines.length,
          run: function () {
            toast(fill(T.printedToast, { n: ctx.num(t.id) }), 'print');
            ctx.set(function (st) {
              var tt = tableOf(st, st.open);
              tt.printed = st.clock;
              tt.state = 'bill';
              st.clock += 1;
            });
          }
        })
      );
      pre.appendChild(row);
      col1.appendChild(pre);

      var sp = el('section', 'pt-card');
      var sh = el('h2', null);
      sh.appendChild(pk.glyph('split'));
      sh.appendChild(el('span', null, T.split));
      sp.appendChild(sh);
      var modes = pk.methods(
        ['one', 'even', 'items'].map(function (m) {
          return {
            id: m,
            label: T.modes[m],
            sub: T.modeSub[m],
            glyph: m === 'one' ? 'receipt' : m === 'even' ? 'split' : 'tag'
          };
        }),
        b.mode,
        function (m) {
          if (lock) return;
          ctx.set(function (st) {
            tableOf(st, st.open).bill.mode = m;
          });
        },
        { k: 'pt-split', label: T.splitLabel }
      );
      if (lock)
        Array.prototype.forEach.call(modes.querySelectorAll('.ps-method'), function (n) {
          n.disabled = n.getAttribute('aria-checked') !== 'true';
        });
      sp.appendChild(modes);
      if (b.mode !== 'one') {
        var pr = el('div', 'pt-card-row');
        var pl = el('span', 'pt-oh-label');
        pl.appendChild(pk.glyph('person'));
        pl.appendChild(el('span', null, T.people));
        pr.appendChild(pl);
        pr.appendChild(
          pk.stepper(b.n, {
            k: 'pt-people',
            label: T.people,
            min: lock ? b.n : 2,
            max: lock ? b.n : 8,
            onChange: function (q) {
              ctx.set(function (st) {
                tableOf(st, st.open).bill.n = q;
              });
            }
          })
        );
        sp.appendChild(pr);
      }
      if (lock) sp.appendChild(el('p', 'pt-muted', T.lockedSplit));
      if (b.mode === 'items') {
        sp.appendChild(el('h3', 'pt-sub', T.assign));
        var ul = el('ul', 'pt-assign');
        lines.forEach(function (l, li) {
          var row2 = el('li', 'pt-assign-row');
          var w = el('div', 'pt-line-top');
          var nm = el('span', 'pt-line-name');
          nm.appendChild(el('span', 'pt-line-x', ctx.num(l.qty) + '×'));
          nm.appendChild(el('span', null, itemName(l.item)));
          w.appendChild(nm);
          var am = el('span', 'pt-line-amt');
          am.appendChild(pk.money(lineAmount(l)));
          w.appendChild(am);
          row2.appendChild(w);
          var seg = el('div', 'pt-seg');
          seg.setAttribute('role', 'radiogroup');
          seg.setAttribute('aria-label', itemName(l.item));
          var g = guestOf(t, l, li);
          for (var i = 1; i <= b.n; i++)
            (function (i) {
              var k = btn('pt-seg-key', 'pt-as-' + l.id + '-' + i, ctx.num(i));
              k.setAttribute('role', 'radio');
              k.setAttribute('aria-checked', String(i === g));
              k.setAttribute('aria-label', fill(T.person, { n: ctx.num(i) }));
              k.tabIndex = i === g ? 0 : -1;
              k.disabled = lock;
              k.addEventListener('click', function () {
                ctx.set(function (st) {
                  tableOf(st, st.open).bill.assign[l.id] = i;
                });
              });
              seg.appendChild(k);
            })(i);
          radioKeys(seg, '.pt-seg-key');
          row2.appendChild(seg);
          ul.appendChild(row2);
        });
        sp.appendChild(ul);
      }
      col1.appendChild(sp);
      wrap.appendChild(col1);

      var col2 = el('section', 'pt-card pt-pays');
      var payh = el('h2', null);
      payh.appendChild(pk.glyph('cash'));
      payh.appendChild(el('span', null, T.parts));
      col2.appendChild(payh);
      var paid = cents(
        b.paid.reduce(function (a, p) {
          return a + p.amount;
        }, 0)
      );
      var sums = el('dl', 'pt-sums');
      sums.setAttribute('aria-live', 'polite');
      [
        [T.due, sum.due, ''],
        [T.paidSoFar, paid, ''],
        [T.left, cents(sum.due - paid), ' pt-sum--left']
      ].forEach(function (r) {
        var d = el('div', 'pt-sum' + r[2]);
        d.appendChild(el('dt', null, r[0]));
        var v = el('dd');
        v.appendChild(pk.money(r[1]));
        d.appendChild(v);
        sums.appendChild(d);
      });
      col2.appendChild(sums);
      col2.appendChild(
        el('p', 'pt-muted pt-vat', fill(pk.text.vat, { r: ctx.num(pk.vat) }) + ': ' + ctx.moneyText(sum.vat))
      );
      var list = el('div', 'pt-parts');
      parts.forEach(function (p) {
        var done = paidOf(t, p.i);
        var card = el('div', 'pt-part' + (done ? ' pt-part--paid' : ''));
        var ph2 = el('div', 'pt-part-head');
        ph2.appendChild(el('strong', null, p.who));
        var am = el('span', 'pt-part-amt');
        am.appendChild(pk.money(p.amount));
        ph2.appendChild(am);
        card.appendChild(ph2);
        if (b.mode === 'items')
          card.appendChild(
            el(
              'span',
              'pt-part-items',
              p.lines.length
                ? p.lines
                    .map(function (l) {
                      return (l.qty > 1 ? ctx.num(l.qty) + '× ' : '') + itemName(l.item);
                    })
                    .join(T.sep)
                : T.noItems
            )
          );
        if (done) {
          var ok = el('div', 'pt-part-paid');
          ok.setAttribute('data-k', 'pt-part-' + p.i + '-paid');
          ok.tabIndex = -1;
          ok.appendChild(pk.glyph('check'));
          ok.appendChild(el('span', null, fill(T.paidBy[done.method], { t: time(done.at) })));
          card.appendChild(ok);
        } else {
          var keys = el('div', 'pt-part-keys');
          ['cash', 'card'].forEach(function (m) {
            keys.appendChild(
              pk.key(T[m], {
                glyph: m,
                k: 'pt-part-' + p.i + '-' + m,
                label: fill(m === 'cash' ? T.payCash : T.payCard, { who: p.who }),
                disabled: p.amount <= 0,
                run: function () {
                  ctx.set({
                    modal: {
                      kind: 'pay',
                      part: p.i,
                      method: m,
                      given: '',
                      step: null,
                      from: 'pt-part-' + p.i + '-' + m
                    }
                  });
                }
              })
            );
          });
          card.appendChild(keys);
        }
        list.appendChild(card);
      });
      col2.appendChild(list);
      wrap.appendChild(col2);
      return wrap;
    }

    /* ------------------------------------------------------------------ the dialogs */

    function closeModal() {
      var from = S.modal && S.modal.from;
      if (from) S.focus = from;
      ctx.set({ modal: null, reader: 'idle' });
    }

    function seatModal(m) {
      var body = el('div', 'pt-form');
      var r = el('div', 'pt-card-row');
      r.appendChild(el('strong', null, T.seatHow));
      r.appendChild(
        pk.stepper(m.guests, {
          k: 'pt-seat-g',
          label: T.guestsStep,
          min: 1,
          max: 12,
          onChange: function (q) {
            ctx.set(function (st) {
              st.modal.guests = q;
              var cur = st.modal.table ? placeOf(st.modal.table).seats : 0;
              if (cur < q) st.modal.table = bestFit(q);
            });
          }
        })
      );
      body.appendChild(r);
      body.appendChild(el('h4', 'pt-sub', T.seatPick));
      var free = S.tables.filter(function (t) {
        return t.state === 'free';
      });
      var list = el('div', 'pt-opts');
      list.setAttribute('role', 'radiogroup');
      list.setAttribute('aria-label', T.seatPick);
      free.forEach(function (t) {
        var p = placeOf(t.id);
        var on = m.table === t.id;
        var b = btn('pt-opt', 'pt-seat-t-' + t.id);
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on || (!m.table && t === free[0]) ? 0 : -1;
        b.disabled = p.seats < m.guests;
        b.appendChild(el('span', 'pt-dot'));
        var w = el('span', 'pt-opt-words');
        w.appendChild(el('strong', null, tableName(t.id)));
        w.appendChild(
          el('span', null, (b.disabled ? T.seatSmall : plural(T.seats, p.seats)) + T.sep + T.areas[p.area])
        );
        b.appendChild(w);
        b.addEventListener('click', function () {
          ctx.set(function (st) {
            st.modal.table = t.id;
          });
        });
        list.appendChild(b);
      });
      radioKeys(list, '.pt-opt');
      body.appendChild(list);
      if (!bestFit(m.guests)) body.appendChild(ctx.alert('warning', '', T.seatNone));
      var cancel = pk.key(T.cancel, { tone: 'ghost', k: 'pt-seat-cancel', run: closeModal });
      var go = main(T.seatGo, 'pt-seat-go');
      go.disabled = !m.table || placeOf(m.table).seats < m.guests;
      go.addEventListener('click', function () {
        var id = m.table;
        toast(fill(T.seatToast, { guests: plural(T.guests, m.guests), n: ctx.num(id) }), 'person');
        S.focus = 'pt-t-' + id;
        ctx.set(function (st) {
          var t = tableOf(st, id);
          t.state = 'seated';
          t.guests = m.guests;
          t.at = st.clock;
          t.bill = freshBill(m.guests);
          st.area = placeOf(id).area;
          st.cur = id;
          st.modal = null;
        });
      });
      return pk.modal(body, { title: T.seatTitle, k: 'pt-seat', onClose: closeModal, actions: [cancel, go] });
    }

    function noteModal(m) {
      var t = open;
      var l = t.lines.filter(function (x) {
        return x.id === m.line;
      })[0];
      if (!l) return null;
      var body = el('div', 'pt-form');
      body.appendChild(el('h4', 'pt-sub', T.noteQuick));
      var chips = el('div', 'pt-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', T.noteQuick);
      T.chips.forEach(function (c, i) {
        var on = m.chips.indexOf(i) !== -1;
        var b = btn('pt-qchip', 'pt-chip-' + i);
        b.setAttribute('aria-pressed', String(on));
        if (on) b.appendChild(pk.glyph('check'));
        b.appendChild(el('span', null, c));
        b.addEventListener('click', function () {
          ctx.set(function (st) {
            var list = st.modal.chips;
            var at = list.indexOf(i);
            if (at === -1) list.push(i);
            else list.splice(at, 1);
            list.sort(function (a, b2) {
              return a - b2;
            });
          });
        });
        chips.appendChild(b);
      });
      body.appendChild(chips);
      var field = ctx.input('text', { label: T.noteOther, value: m.text, placeholder: T.notePlaceholder });
      var input = field.querySelector('input') || field;
      input.setAttribute('data-k', 'pt-note-text');
      input.addEventListener('input', function () {
        var v = input.value;
        ctx.keep(function (st) {
          if (st.modal) st.modal.text = v;
        });
      });
      body.appendChild(field);
      var cancel = pk.key(T.cancel, { tone: 'ghost', k: 'pt-note-cancel', run: closeModal });
      var save = main(T.saveNote, 'pt-note-save');
      save.addEventListener('click', function () {
        S.focus = m.from;
        ctx.set(function (st) {
          tableOf(st, st.open).lines.forEach(function (x) {
            if (x.id === m.line) {
              x.chips = st.modal.chips.slice();
              x.text = st.modal.text || '';
            }
          });
          st.modal = null;
        });
      });
      return pk.modal(body, {
        title: fill(T.noteTitle, { item: itemName(l.item) }),
        k: 'pt-note',
        onClose: closeModal,
        actions: [cancel, save]
      });
    }

    function voidModal(m) {
      var t = open;
      var l = t.lines.filter(function (x) {
        return x.id === m.line;
      })[0];
      if (!l) return null;
      var body = el('div', 'pt-form');
      body.appendChild(el('p', 'pt-lead', fill(T.voidBody, { item: itemName(l.item), t: time(l.sent) })));
      body.appendChild(el('h4', 'pt-sub', T.reasonsLabel));
      var list = el('div', 'pt-opts pt-opts--one');
      list.setAttribute('role', 'radiogroup');
      list.setAttribute('aria-label', T.reasonsLabel);
      T.reasons.forEach(function (r, i) {
        var on = m.reason === i + 1;
        var b = btn('pt-opt', 'pt-reason-' + (i + 1));
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on || (!m.reason && i === 0) ? 0 : -1;
        b.appendChild(el('span', 'pt-dot'));
        b.appendChild(el('span', 'pt-opt-words', r));
        b.addEventListener('click', function () {
          ctx.set(function (st) {
            st.modal.reason = i + 1;
          });
        });
        list.appendChild(b);
      });
      radioKeys(list, '.pt-opt');
      body.appendChild(list);
      var cancel = pk.key(T.cancel, { tone: 'ghost', k: 'pt-void-cancel', run: closeModal });
      var go = main(T.voidGo, 'pt-void-go');
      go.disabled = !m.reason;
      go.addEventListener('click', function () {
        toast(fill(T.voidToast, { item: itemName(l.item), r: T.reasons[m.reason - 1] }), 'trash');
        S.focus = 'pt-send';
        ctx.set(function (st) {
          tableOf(st, st.open).lines.forEach(function (x) {
            if (x.id === m.line) x.void = m.reason;
          });
          st.modal = null;
        });
      });
      return pk.modal(body, { title: T.voidTitle, k: 'pt-void', onClose: closeModal, actions: [cancel, go] });
    }

    function payModal(m) {
      var t = open;
      var part = partsOf(t).filter(function (p) {
        return p.i === m.part;
      })[0];
      if (!part) return null;
      var busy = m.step === 'wait' || m.step === 'ok';
      var body = el('div', 'pt-pay');
      var due = el('div', 'pt-pay-due');
      due.appendChild(el('span', null, T.due));
      var dv = el('strong', null);
      dv.appendChild(pk.money(part.amount));
      due.appendChild(dv);
      body.appendChild(due);
      var methods = pk.methods(
        [
          { id: 'cash', label: T.cash, glyph: 'cash' },
          { id: 'card', label: T.card, glyph: 'card', sub: T.cardSub }
        ],
        m.method,
        function (id) {
          if (busy) return;
          ctx.set(function (st) {
            st.modal.method = id;
          });
        },
        { k: 'pt-pm' }
      );
      if (busy)
        Array.prototype.forEach.call(methods.querySelectorAll('.ps-method'), function (n) {
          n.disabled = n.getAttribute('aria-checked') !== 'true';
        });
      body.appendChild(methods);
      var go;
      if (m.method === 'cash') {
        var given = m.given === '' ? null : Number(m.given);
        var cash = el('div', 'pt-pay-cash');
        var left = el('div', 'pt-pay-left');
        var gv = el('div', 'pt-pay-given');
        gv.appendChild(el('span', 'pt-muted', T.given));
        var out = el('output', 'pt-pay-amount');
        out.setAttribute('aria-live', 'polite');
        if (given == null) out.appendChild(el('span', 'pt-muted', T.givenNone));
        else out.appendChild(pk.money(given));
        gv.appendChild(out);
        left.appendChild(gv);
        left.appendChild(
          pk.quick(
            part.amount,
            function (a) {
              ctx.set(function (st) {
                st.modal.given = String(a);
              });
            },
            { k: 'pt-quick' }
          )
        );
        if (given != null) {
          var diff = cents(given - part.amount);
          var ch = el('div', 'pt-pay-change ' + (diff >= 0 ? 'pt-pay-change--ok' : 'pt-pay-change--short'));
          ch.setAttribute('role', 'status');
          ch.appendChild(el('span', null, diff >= 0 ? T.change : T.short));
          var cv = el('strong', null);
          cv.appendChild(pk.money(Math.abs(diff)));
          ch.appendChild(cv);
          left.appendChild(ch);
        }
        cash.appendChild(left);
        cash.appendChild(
          pk.numpad({
            k: 'pt-pad',
            onKey: function (key) {
              ctx.set(function (st) {
                var g = st.modal.given;
                if (key === 'back') g = g.slice(0, -1);
                else if (key === 'clear') g = '';
                else if (g.length < 6) g = g === '0' ? key.replace(/^0+/, '') : g + key;
                st.modal.given = g;
              });
            }
          })
        );
        body.appendChild(cash);
        go = main(T.confirm, 'pt-pay-go');
        go.disabled = given == null || given < part.amount;
        go.addEventListener('click', function () {
          ctx.set(function (st) {
            record(st, t.id, part, 'cash', part.amount, given);
          });
        });
      } else {
        var cardBox = el('div', 'pt-pay-card' + (m.step === 'ok' ? ' pt-pay-card--ok' : ''));
        cardBox.appendChild(pk.glyph(m.step === 'ok' ? 'check' : 'tap'));
        var say = el('p', 'pt-pay-say', m.step === 'wait' ? T.cardWait : m.step === 'ok' ? T.cardOk : T.cardHint);
        say.setAttribute('role', 'status');
        cardBox.appendChild(say);
        body.appendChild(cardBox);
        go = main(T.cardGo, 'pt-pay-go');
        go.disabled = busy;
        go.addEventListener('click', function () {
          var token = Date.now() + Math.random();
          ctx.set(function (st) {
            st.modal.step = 'wait';
            st.modal.token = token;
            st.reader = 'wait';
          });
          ctx.later(1500, function (st) {
            if (!st.modal || st.modal.token !== token) return;
            st.modal.step = 'ok';
            st.reader = 'ok';
          });
          ctx.later(2600, function (st) {
            if (!st.modal || st.modal.token !== token) return;
            record(st, t.id, part, 'card', part.amount, part.amount);
          });
        });
      }
      var cancel = pk.key(T.cancel, { tone: 'ghost', k: 'pt-pay-cancel', disabled: busy, run: closeModal });
      return pk.modal(body, {
        title: fill(T.payTitle, { who: part.who }),
        k: 'pt-pay',
        wide: m.method === 'cash',
        onClose: function () {
          if (!busy) closeModal();
        },
        actions: [cancel, go]
      });
    }

    function receiptModal() {
      var r = S.receipt;
      if (!r) return null;
      var lines = r.lines.map(function (l) {
        return { qty: l.qty, label: itemName(l.item), note: noteText(l), price: itemOf(l.item).m.p };
      });
      var sum = sumOf(r.lines);
      var methods = {};
      var given = 0;
      var change = 0;
      r.paid.forEach(function (p) {
        methods[p.method] = true;
        given += p.given;
        if (p.method === 'cash') change += p.given - p.amount;
      });
      var body = el('div', 'pt-done');
      var ok = el('p', 'pt-done-sub');
      ok.appendChild(pk.glyph('check'));
      ok.appendChild(el('span', null, fill(T.doneSub, { n: ctx.num(r.table) })));
      body.appendChild(ok);
      body.appendChild(
        pk.receipt({
          store: T.store,
          number: 'INV-2026-' + String(r.number).padStart(6, '0'),
          when: ctx.date(new Date(2026, 11, 9)) + ' · ' + time(r.at),
          by: T.waiter,
          lines: lines,
          sum: sum,
          paid: cents(given),
          change: cents(change),
          method: methods.cash && methods.card ? T.methodBoth : methods.cash ? T.cash : T.card,
          foot: T.receiptFoot
        })
      );
      var done = main(T.done, 'pt-done');
      done.setAttribute('data-autofocus', '');
      function close() {
        S.focus = 'pt-t-' + r.table;
        ctx.set({ modal: null, receipt: null });
      }
      done.addEventListener('click', close);
      return pk.modal(body, { title: T.doneTitle, k: 'pt-receipt', onClose: close, actions: [done] });
    }

    /* ------------------------------------------------------------------ the screen */

    var status = pk.status(true, 0);
    var who = el('span', 'pt-who');
    who.appendChild(pk.glyph('person'));
    var ww = el('span', 'pt-who-words');
    ww.appendChild(el('strong', null, T.waiter));
    ww.appendChild(el('span', null, T.waiterRole));
    who.appendChild(ww);

    if (!open) {
      screen = pk.screen({
        className: 'pt-screen',
        label: T.store,
        bar: pk.bar({
          title: T.store,
          sub: ctx.date(new Date(2026, 11, 9), { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + T.shift,
          start: [brandMark()],
          end: [who, status]
        }),
        main: floor(),
        side: floorSide()
      });
    } else {
      var p = placeOf(open.id);
      var back = pk.iconKey(
        'back',
        T.back,
        function () {
          S.focus = 'pt-t-' + open.id;
          ctx.set({ open: null, cur: open.id, area: p.area });
        },
        'pt-back'
      );
      var view = pk.cats(
        [
          { id: 'order', label: T.viewOrder, glyph: 'note' },
          { id: 'bill', label: T.viewBill, glyph: 'receipt' }
        ],
        S.view,
        function (id) {
          S.focus = 'pt-view-' + id;
          ctx.set({ view: id });
        },
        { k: 'pt-view', label: T.viewLabel }
      );
      var mins = open.at == null ? 0 : S.clock - open.at;
      var pillState = el('span', 'pt-pill pt-pill--bar pt-s-' + open.state);
      pillState.appendChild(pk.glyph(GLYPH[open.state]));
      pillState.appendChild(el('span', null, T.state[open.state]));
      screen = pk.screen({
        className: 'pt-screen',
        label: tableName(open.id),
        bar: pk.bar({
          title: tableName(open.id),
          sub: [T.areas[p.area], plural(T.guests, open.guests), plural(T.since, mins)].join(' · '),
          start: [back],
          end: [pillState, view]
        }),
        main: S.view === 'bill' ? bill(open) : menu(open),
        side: orderSide(open)
      });
      pk.onKeys(screen, {
        escape: function () {
          if (S.modal) return;
          S.focus = 'pt-t-' + open.id;
          ctx.set({ open: null, cur: open.id, area: p.area });
        }
      });
    }

    function brandMark() {
      var m = el('span', 'pt-brand');
      m.setAttribute('aria-hidden', 'true');
      m.appendChild(pk.glyph('home'));
      return m;
    }

    var md = S.modal;
    var overlay = null;
    if (md && md.kind === 'seat') overlay = seatModal(md);
    else if (md && open && md.kind === 'note') overlay = noteModal(md);
    else if (md && open && md.kind === 'void') overlay = voidModal(md);
    else if (md && open && md.kind === 'pay') overlay = payModal(md);
    else if (md && md.kind === 'receipt') overlay = receiptModal();
    if (overlay)
      overlay.forEach(function (n) {
        screen.appendChild(n);
      });
    if (S.toast) screen.appendChild(pk.toast(S.toast.text, { glyph: S.toast.glyph, k: 'pt-toast' }));

    // The card reader on the counter says what the payment waits for.
    var amount = null;
    if (md && md.kind === 'pay' && open) {
      var pp = partsOf(open).filter(function (x) {
        return x.i === md.part;
      })[0];
      if (pp) amount = pp.amount;
    }
    var reader =
      S.reader === 'wait'
        ? { state: 'wait', text: T.reader.wait + (amount != null ? ' · ' + ctx.moneyText(amount) : '') }
        : S.reader === 'ok'
          ? { state: 'ok', text: T.reader.ok }
          : { state: 'idle', text: T.reader.idle };

    if (S.focus) {
      pk.focus(S.focus);
      S.focus = null;
    }
    return pk.frame({ kind: 'counter', screen: screen, reader: reader, label: T.device });
  }

  var GLYPH = { free: 'check', seated: 'person', ordered: 'kitchen', bill: 'receipt' };

  var CSS = [
    // the bar
    '.pt-brand { display: grid; place-items: center; inline-size: 44px; block-size: 44px; flex: none; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); }',
    '.pt-who { display: inline-flex; align-items: center; gap: 8px; padding-inline: 6px 4px; color: var(--color-on-surface); }',
    '.pt-who > .ps-glyph { inline-size: 34px; block-size: 34px; padding: 6px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); color: var(--color-accent-text); }',
    '.pt-who-words { display: grid; line-height: 1.25; }',
    '.pt-who-words strong { font-size: 14px; }',
    '.pt-who-words span { font-size: 12.5px; color: var(--color-muted-text); }',
    '.pt-muted { margin: 0; color: var(--color-muted-text); font-size: 14px; }',
    '.pt-sub { margin: 0; font: 700 13px/1.4 var(--font-body); color: var(--color-muted-text); letter-spacing: 0.01em; }',
    // the states: a color, a glyph and a word
    '.pt-s-free { --pt-c: color-mix(in srgb, var(--color-success) 65%, var(--color-border)); --pt-bg: var(--color-surface); --pt-pill: color-mix(in srgb, var(--color-success) 16%, var(--color-surface)); --pt-pill-text: var(--color-on-surface); }',
    '.pt-s-seated { --pt-c: var(--color-info); --pt-bg: color-mix(in srgb, var(--color-info) 12%, var(--color-surface)); --pt-pill: color-mix(in srgb, var(--color-info) 22%, var(--color-surface)); --pt-pill-text: var(--color-on-surface); }',
    '.pt-s-ordered { --pt-c: var(--color-primary); --pt-bg: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); --pt-pill: var(--color-primary); --pt-pill-text: var(--color-on-primary); }',
    '.pt-s-bill { --pt-c: var(--color-warning); --pt-bg: color-mix(in srgb, var(--color-warning) 20%, var(--color-surface)); --pt-pill: color-mix(in srgb, var(--color-warning) 34%, var(--color-surface)); --pt-pill-text: var(--color-on-surface); }',
    // the floor plan
    '.pt-floor { flex: 1; min-block-size: 0; display: flex; flex-direction: column; gap: 12px; }',
    '.pt-floor-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }',
    '.pt-floor-head .ps-cats { min-inline-size: 0; }',
    '.pt-floor-free { font-size: 15px; font-weight: 600; color: var(--color-muted-text); }',
    '.pt-plan { flex: 1; min-block-size: 440px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: auto repeat(5, minmax(0, 1fr)) auto; gap: 10px; padding: 12px 18px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background-color: color-mix(in srgb, var(--color-on-surface) 2.5%, var(--color-background)); background-image: linear-gradient(color-mix(in srgb, var(--color-on-surface) 5%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 5%, transparent) 1px, transparent 1px); background-size: 28px 28px; }',
    '.pt-decor { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; font-size: 12.5px; font-weight: 600; color: var(--color-muted-text); letter-spacing: 0.04em; }',
    '.pt-decor::before, .pt-decor::after { content: ""; flex: 1; border-block-start: 2px dashed color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',
    '.pt-decor--top { grid-row: 1; }',
    '.pt-decor--bottom { grid-row: 7; }',
    '.pt-spot { grid-column: var(--pt-col); grid-row: var(--pt-row); container-type: size; display: grid; place-items: center; min-inline-size: 0; min-block-size: 0; }',
    '.pt-box { --pt-side: min(100cqi, 100cqb, 190px); position: relative; inline-size: calc(var(--pt-side) * var(--pt-k)); block-size: calc(var(--pt-side) * var(--pt-k)); }',
    '.pt-spot--long .pt-box { inline-size: min(100cqi, var(--pt-len)); block-size: min(100cqb, 150px); }',
    '.pt-spot--square .pt-pill, .pt-spot--long .pt-pill { position: static; margin: 4px 0 0; box-shadow: none; }',
    '.pt-spot--square .pt-table, .pt-spot--long .pt-table { padding-block-end: 6px; }',
    '.pt-chairs { position: absolute; inset: 0; }',
    '.pt-chair { position: absolute; inset-inline-start: calc(var(--pt-x) - 9px); inset-block-start: calc(var(--pt-y) - 9px); inline-size: 18px; block-size: 18px; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--color-on-surface) 22%, transparent); background: var(--color-surface); }',
    '.pt-chair--on { border-color: var(--pt-c); background: color-mix(in srgb, var(--pt-c) 55%, var(--color-surface)); }',
    '.pt-table { position: absolute; inset: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; padding: 6px 6px 14px; border: 2px solid var(--pt-c); border-radius: var(--radius-md); background: var(--pt-bg); color: var(--color-on-surface); text-align: center; box-shadow: var(--shadow-sm); transition: transform var(--motion-duration-fast) var(--motion-ease-standard), box-shadow var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.pt-spot--round .pt-table { inset: 16px; border-radius: 50%; }',
    '.pt-s-free .pt-table { border-style: dashed; box-shadow: none; }',
    '.pt-s-bill .pt-table { border-width: 3px; }',
    '.pt-table:active { transform: scale(0.97); }',
    '.pt-screen .pt-table:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 4px; }',
    '.pt-table-n { font: 800 26px/1.1 var(--font-numerals); }',
    '.pt-table-meta { display: grid; justify-items: center; font-size: 13px; line-height: 1.35; color: var(--color-muted-text); }',
    '.pt-table-min { display: inline-flex; align-items: center; gap: 3px; font-family: var(--font-numerals); }',
    '.pt-table-min .ps-glyph { inline-size: 13px; block-size: 13px; }',
    '.pt-pill { position: absolute; inset-block-end: -13px; inset-inline: 0; margin-inline: auto; inline-size: max-content; max-inline-size: calc(100% + 30px); display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 3px 10px; border-radius: var(--radius-full); background: var(--pt-pill); color: var(--pt-pill-text); font-size: 12.5px; font-weight: 700; line-height: 1.3; box-shadow: 0 0 0 2px var(--color-background); }',
    '.pt-pill .ps-glyph { inline-size: 15px; block-size: 15px; }',
    '.pt-pill--bar { position: static; margin: 0; box-shadow: none; font-size: 13.5px; padding: 6px 12px; }',
    '.pt-flag { position: absolute; inset-block-start: -8px; inset-inline-end: -8px; display: inline-flex; align-items: center; gap: 2px; min-inline-size: 28px; block-size: 26px; padding-inline: 6px; border-radius: var(--radius-full); background: var(--color-on-surface); color: var(--color-background); font: 700 13px var(--font-numerals); box-shadow: 0 0 0 2px var(--color-background); }',
    '.pt-spot--round .pt-flag { inset-block-start: 4%; inset-inline-end: 4%; }',
    '.pt-flag .ps-glyph { inline-size: 13px; block-size: 13px; }',
    // the side panel by the plan
    '.pt-panel { flex: 1; min-block-size: 0; overflow: auto; display: flex; flex-direction: column; gap: 18px; padding: 16px; }',
    '.pt-panel-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.pt-panel-head h2, .pt-oh h2 { margin: 0; font: 700 19px/1.3 var(--font-heading); }',
    '.pt-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 0; }',
    '.pt-kpi { display: grid; align-content: start; gap: 4px; padding: 10px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); min-inline-size: 0; }',
    '.pt-kpi-label { font-size: 12.5px; color: var(--color-muted-text); line-height: 1.3; }',
    '.pt-kpi-value { margin: 0; font: 700 17px/1.3 var(--font-numerals); overflow-wrap: anywhere; }',
    '.pt-legend, .pt-attn { display: grid; gap: 8px; }',
    '.pt-leg-list, .pt-attn-list { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }',
    '.pt-leg { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px; }',
    '.pt-leg-mark { display: grid; place-items: center; inline-size: 34px; block-size: 34px; flex: none; border: 2px solid var(--pt-c); border-radius: 10px; background: var(--pt-bg); color: var(--color-on-surface); }',
    '.pt-s-free .pt-leg-mark { border-style: dashed; }',
    '.pt-leg-mark .ps-glyph { inline-size: 18px; block-size: 18px; }',
    '.pt-leg-num { font: 800 15px var(--font-numerals); }',
    '.pt-leg-words { display: grid; min-inline-size: 0; line-height: 1.35; }',
    '.pt-leg-words strong { font-size: 15px; }',
    '.pt-leg-words span { font-size: 13px; color: var(--color-muted-text); }',
    '.pt-leg-n { min-inline-size: 30px; padding: 2px 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); font: 700 15px var(--font-numerals); text-align: center; }',
    '.pt-attn-key { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px; inline-size: 100%; min-block-size: 58px; padding: 8px 10px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); text-align: start; }',
    '.pt-attn-key .pt-chev { inline-size: 18px; block-size: 18px; color: var(--color-muted-text); transform: scaleX(-1); }',
    '.scene[dir="rtl"] .pt-attn-key .pt-chev { transform: none; }',
    '.pt-side-foot { display: grid; gap: 10px; padding: 12px 16px 16px; border-block-start: 1px solid var(--color-border); }',
    '.pt-side-foot .ps-totals { padding: 0 0 4px; border: 0; }',
    '.pt-side-foot .hw-btn { inline-size: 100%; min-block-size: 56px; justify-content: center; font-size: 17px; }',
    // the menu and the order
    '.pt-menu { display: flex; flex-direction: column; gap: 12px; }',
    '.pt-oh { display: grid; gap: 10px; padding: 14px 16px 12px; border-block-end: 1px solid var(--color-border); }',
    '.pt-oh-title { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }',
    '.pt-oh-guests, .pt-card-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }',
    '.pt-oh-label { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }',
    '.pt-oh-label .ps-glyph { color: var(--color-muted-text); }',
    '.pt-order { flex: 1; min-block-size: 0; overflow: auto; padding-block-end: 8px; }',
    '.pt-course { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0; padding: 12px 16px 6px; font: 700 14px/1.3 var(--font-heading); }',
    '.pt-course-n { font: 400 13px var(--font-body); color: var(--color-muted-text); }',
    '.pt-lines, .pt-assign { margin: 0; padding: 0; list-style: none; }',
    '.pt-line { display: grid; gap: 6px; padding-block: 10px; padding-inline: 12px 16px; border-block-end: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); border-inline-start: 4px solid transparent; }',
    '.pt-line--new { border-inline-start-color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 7%, transparent); }',
    '.pt-line-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }',
    '.pt-line-name { min-inline-size: 0; font-weight: 700; overflow-wrap: anywhere; }',
    '.pt-line-x { margin-inline-end: 6px; font-family: var(--font-numerals); font-weight: 600; color: var(--color-muted-text); }',
    '.pt-line-amt { flex: none; font: 600 15px var(--font-numerals); white-space: nowrap; }',
    '.pt-line-note { display: flex; align-items: flex-start; gap: 6px; font-size: 14px; font-weight: 600; color: var(--color-accent-text); }',
    '.pt-line-note .ps-glyph { inline-size: 16px; block-size: 16px; margin-block-start: 2px; }',
    '.pt-line-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }',
    '.pt-line-keys { display: flex; align-items: center; gap: 4px; }',
    '.pt-line-keys .ps-icon-key { inline-size: 44px; block-size: 44px; color: var(--color-muted-text); }',
    '.pt-line--void .pt-line-name > span:last-child, .pt-line--void .pt-line-amt { text-decoration: line-through; color: var(--color-muted-text); }',
    '.pt-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: var(--radius-full); font-size: 13px; font-weight: 600; color: var(--color-on-surface); }',
    '.pt-chip .ps-glyph { inline-size: 15px; block-size: 15px; }',
    '.pt-chip--new { border: 1px dashed color-mix(in srgb, var(--color-warning) 80%, var(--color-on-surface)); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-surface)); }',
    '.pt-chip--sent { background: color-mix(in srgb, var(--color-success) 13%, var(--color-surface)); }',
    '.pt-chip--sent .ps-glyph { color: var(--color-success); }',
    '.pt-chip--void { background: color-mix(in srgb, var(--color-danger) 12%, var(--color-surface)); }',
    // the bill
    '.pt-bill { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 16px; align-items: start; }',
    '.pt-col { display: grid; gap: 16px; min-inline-size: 0; }',
    '.pt-card { display: grid; gap: 14px; min-inline-size: 0; padding: 16px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-sm); }',
    '.pt-card h2 { display: flex; align-items: center; gap: 8px; margin: 0; font: 700 17px/1.3 var(--font-heading); }',
    '.pt-card h2 .ps-glyph { color: var(--color-accent-text); }',
    '.pt-card-row .pt-muted { flex: 1 1 200px; }',
    '.pt-card .ps-methods { grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); }',
    '.pt-assign { display: grid; gap: 4px; }',
    '.pt-assign-row { display: grid; gap: 6px; padding-block: 8px; border-block-end: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); }',
    '.pt-seg { display: flex; flex-wrap: wrap; gap: 4px; padding: 3px; justify-self: start; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.ps-screen.pt-screen .pt-seg-key { min-inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: transparent; font: 700 15px var(--font-numerals); }',
    '.ps-screen.pt-screen .pt-seg-key[aria-checked="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.pt-sums { display: grid; gap: 6px; margin: 0; padding: 12px 14px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }',
    '.pt-sum { display: flex; justify-content: space-between; gap: 10px; color: var(--color-muted-text); }',
    '.pt-sum dt, .pt-sum dd { margin: 0; }',
    '.pt-sum dd { font-family: var(--font-numerals); font-weight: 600; color: var(--color-on-surface); }',
    '.pt-sum--left { padding-block-start: 6px; border-block-start: 1px solid var(--color-border); color: var(--color-on-surface); font: 800 21px/1.3 var(--font-heading); }',
    '.pt-sum--left dd { font-weight: 800; }',
    '.pt-vat { font-size: 13px; }',
    '.pt-parts { display: grid; gap: 10px; }',
    '.pt-part { display: grid; gap: 10px; padding: 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.pt-part--paid { border-color: color-mix(in srgb, var(--color-success) 55%, var(--color-border)); background: color-mix(in srgb, var(--color-success) 8%, var(--color-surface)); }',
    '.pt-part-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }',
    '.pt-part-head strong { font-size: 16px; }',
    '.pt-part-amt { font: 800 22px var(--font-numerals); }',
    '.pt-part-items { font-size: 13.5px; color: var(--color-muted-text); }',
    '.pt-part-keys { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }',
    '.pt-part-paid { display: flex; align-items: center; gap: 8px; font-weight: 600; }',
    '.pt-part-paid .ps-glyph { color: var(--color-success); }',
    // the dialogs
    '.pt-form { display: grid; gap: 12px; }',
    '.pt-lead { margin: 0; line-height: 1.55; }',
    '.pt-chips { display: flex; flex-wrap: wrap; gap: 8px; }',
    '.pt-qchip { display: inline-flex; align-items: center; gap: 6px; min-block-size: 48px; padding-inline: 16px; border: 1.5px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); }',
    '.ps-screen.pt-screen .pt-qchip { font-weight: 600; }',
    '.pt-qchip .ps-glyph { inline-size: 18px; block-size: 18px; }',
    '.pt-qchip[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); box-shadow: inset 0 0 0 1px var(--color-primary); }',
    '.pt-opts { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 8px; }',
    '.pt-opts--one { grid-template-columns: minmax(0, 1fr); }',
    '.pt-opt { display: flex; align-items: center; gap: 12px; min-block-size: 56px; padding: 8px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); text-align: start; }',
    '.pt-opt[aria-checked="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 9%, var(--color-surface)); }',
    '.pt-opt:disabled { opacity: 0.5; }',
    '.pt-opt-words { display: grid; min-inline-size: 0; line-height: 1.35; }',
    '.pt-opt-words span { font-size: 13px; color: var(--color-muted-text); }',
    '.pt-dot { flex: none; display: grid; place-items: center; inline-size: 20px; block-size: 20px; border: 2px solid var(--color-control-border); border-radius: 50%; }',
    '.pt-opt[aria-checked="true"] .pt-dot { border-color: var(--color-primary); }',
    '.pt-opt[aria-checked="true"] .pt-dot::after { content: ""; inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--color-primary); }',
    '.pt-pay { display: grid; gap: 14px; }',
    '.pt-pay-due { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 12px 16px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 9%, var(--color-surface)); font-weight: 600; }',
    '.pt-pay-due strong { font: 800 28px var(--font-numerals); }',
    '.pt-pay-cash { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 280px); gap: 16px; align-items: start; }',
    '.pt-pay-left { display: grid; gap: 12px; min-inline-size: 0; }',
    '.pt-pay-given { display: grid; gap: 4px; padding: 10px 14px; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.pt-pay-amount { min-block-size: 34px; font: 700 24px/1.4 var(--font-numerals); }',
    '.pt-pay-amount .pt-muted { font: 400 15px/2.2 var(--font-body); }',
    '.pt-pay-change { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 10px 14px; border-radius: var(--radius-md); font-weight: 600; }',
    '.pt-pay-change strong { font: 800 22px var(--font-numerals); }',
    '.pt-pay-change--ok { background: color-mix(in srgb, var(--color-success) 13%, var(--color-surface)); }',
    '.pt-pay-change--short { background: color-mix(in srgb, var(--color-danger) 11%, var(--color-surface)); }',
    '.pt-pay-card { display: grid; justify-items: center; gap: 8px; padding: 22px 16px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); text-align: center; }',
    '.pt-pay-card .ps-glyph { inline-size: 54px; block-size: 54px; color: var(--color-accent-text); }',
    '.pt-pay-card--ok .ps-glyph { color: var(--color-success); }',
    '.pt-pay-say { margin: 0; max-inline-size: 40ch; font-weight: 600; line-height: 1.5; }',
    '.pt-done { display: grid; gap: 14px; }',
    '.pt-done-sub { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 0; font-weight: 600; }',
    '.pt-done-sub .ps-glyph { color: var(--color-success); }',
    // a narrow screen: the tables as cards, one column for the bill and the cash payment
    '@container dv-screen (max-width: 760px) { .pt-plan { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: none; grid-auto-rows: auto; min-block-size: 0; padding: 10px; background-image: none; } .pt-decor { display: none; } .pt-spot { grid-column: auto; grid-row: auto; container-type: normal; display: block; } .pt-box, .pt-spot--long .pt-box { inline-size: auto; block-size: auto; } .pt-chairs { display: none; } .pt-table, .pt-spot--round .pt-table { position: relative; inset: auto; inline-size: 100%; min-block-size: 112px; padding-block-end: 40px; border-radius: var(--radius-md); } .pt-pill { inset-block-end: 8px; max-inline-size: calc(100% - 12px); box-shadow: none; } .pt-spot--round .pt-flag { inset-block-start: -8px; inset-inline-end: -8px; } .pt-bill, .pt-pay-cash { grid-template-columns: minmax(0, 1fr); } .pt-who { display: none; } .pt-floor, .pt-plan { flex: none; } .pt-brand { display: none; } .pt-screen .ps-bar-end .ps-cat { min-block-size: 44px; padding-inline: 12px; } .pt-screen .ps-bar-end .ps-cat .ps-glyph { display: none; } .pt-screen .ps-bar { gap: 8px; padding-inline: 8px 12px; } .pt-screen .ps-bar-end { flex: none; } .pt-screen .ps-bar-start { flex: 1 1 0; } .pt-kpi { padding: 8px; } .pt-pill--bar { display: none; } }'
  ].join('\n');

  H.scenes['pos-tables'] = {
    css: CSS, // the point of sale kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'pos'
  };
})(typeof self !== 'undefined' ? self : this);

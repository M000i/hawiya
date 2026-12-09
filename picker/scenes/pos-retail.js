/*
 * Preview scene: the checkout counter of a neighbourhood shop that sells dates, sweets, coffee and gifts (catalog
 * plan, phase 7, batch 2). Browser: window.Hawiya.scenes['pos-retail'].
 *
 * The cashier's screen on the counter's stand, with its card reader (ctx.pos, scenes/pos-kit.js):
 *   Top bar     the store, the cashier, the shift and the register; the held orders (a count badge) and the
 *               connection, a key that simulates going offline: sales made offline are kept on the register and the
 *               bar says how many; back online they are sent, and a toast says so.
 *   Code entry  a code field (a barcode or an item code), the number pad and its Add key, a scanner hint with sample
 *               codes and a key that simulates a scan; Enter adds the typed code; an unknown code shows an error.
 *   Products    a search that filters the tiles by name, the categories (dates by weight, boxes, coffee, gifts) and
 *               the tiles; one item is sold out.
 *   Weighing    a date sold by the kilogram opens the scale: its reading settles after a moment, then the line is
 *               added at the price per kilogram («0.750 kg»).
 *   The order   its lines (select one to discount it alone), the customer (a loyalty member found by phone number,
 *               with their points), the totals with the VAT, Discount, Hold and Pay.
 *   Hold        parks the order under a short label and starts a new one; the held orders list brings it back.
 *   Pay         cash (quick amounts and the pad, the change due), card / mada (the reader says «Present card», then
 *               «Approved», with the amount on it) or split (part cash, part card); then the receipt, a simplified
 *               tax invoice, with Print and New sale (and the points earned when a member is on the order).
 *   Discount    on the order or on the selected line, as a percent or an amount.
 *   Keys        Enter adds the typed code, F2 goes to the search, F9 opens Pay.
 * On a narrow window the order goes under the products and the code entry under the tiles.
 *
 * The state, start(): an order already holding three lines, online, one order held, no dialog open.
 *   lines  [{ id, pid, qty, kg }] (kg: a weighed line); orderNo  the order's number; customer  a member's index or
 *   null; pts  the members' points; discount  null | { scope: 'order' | a line id, kind: 'pct' | 'amt', value };
 *   sel  the selected line; cat, q  the category and the search; code, codeErr, added  the code field, its error
 *   and the last item added; online, queue  the connection and the sales waiting to send; held  the held orders;
 *   modal  null | 'weigh' | 'customer' | 'pay' | 'receipt' | 'discount' | 'hold' | 'held' and its own state
 *   (weigh, cust, pay, disc, holdLabel); receipt  the last sale; toast  null | { key, n, label, at }.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  // The products, in the order of TEXT.products: category, price with the VAT (per kilogram when weighed), the code
  // on its barcode (or the item code a cashier types for what is sold by weight).
  var PRODUCTS = [
    { id: 'sukkari', cat: 'dates', price: 48, code: '101', weighed: true },
    { id: 'ajwa', cat: 'dates', price: 95, code: '102', weighed: true },
    { id: 'khalas', cat: 'dates', price: 38, code: '103', weighed: true },
    { id: 'stuffed', cat: 'boxes', price: 65, code: '6281000010014' },
    { id: 'maamoul', cat: 'boxes', price: 42, code: '6281000010069' },
    { id: 'kleicha', cat: 'boxes', price: 28, code: '6281000010038' },
    { id: 'paste', cat: 'boxes', price: 22, code: '6281000010076' },
    { id: 'coffee', cat: 'coffee', price: 45, code: '6281000010021' },
    { id: 'saffron', cat: 'coffee', price: 58, code: '6281000010083' },
    { id: 'cardamom', cat: 'coffee', price: 32, code: '6281000010090' },
    { id: 'tray', cat: 'gifts', price: 185, code: '6281000010045' },
    { id: 'leather', cat: 'gifts', price: 240, code: '6281000010052', soldOut: true },
    { id: 'set', cat: 'gifts', price: 150, code: '6281000010106' }
  ];
  // The categories, in the order of TEXT.cats; each has a chart color for its tiles.
  var CATS = [
    { id: 'all', tone: 0 },
    { id: 'dates', tone: 1 },
    { id: 'boxes', tone: 2 },
    { id: 'coffee', tone: 3 },
    { id: 'gifts', tone: 4 }
  ];
  // The sample codes: the hint shows two to type (a barcode, and the item code of dates sold by weight); the simulated
  // scanner reads the others in turn.
  var SAMPLES = ['6281000010021', '101'];
  var SCANS = ['6281000010021', '6281000010038', '6281000010045', '6281000010014'];
  // The loyalty members (their names in TEXT.members) and the weights the scale reads in turn.
  var MEMBERS = [
    { phone: '0551234567', points: 1240 },
    { phone: '0509876543', points: 380 }
  ];
  var WEIGHTS = [1.25, 0.5, 0.86, 0.64];
  var KEYS = { enter: 'Enter', search: 'F2', pay: 'F9' };
  var MAX_PCT = 50;

  var TEXT = {
    ar: {
      store: 'تمور وحلويات الواحة',
      mark: 'و',
      sub: 'الكاشير: {name} · {shift} · نقطة البيع {reg}',
      cashier: 'سارة الحربي',
      shift: 'الوردية المسائية من {t}',
      am: '{t} ص',
      pm: '{t} م',
      net: 'الاتصال بالشبكة (محاكاة)',
      held: 'المعلّقة',
      heldLabel: 'الطلبات المعلّقة: {n}',
      code: 'رمز الصنف',
      codeLabel: 'رمز الصنف أو الباركود',
      codePh: 'امسح أو اكتب الرمز',
      scan: 'محاكاة مسح باركود',
      scanHint: 'وجّه الماسح إلى الباركود، أو اكتب الرمز بلوحة الأرقام ثم أضف.',
      try: 'جرّب:',
      add: 'أضف',
      addLabel: 'أضف الصنف بالرمز المكتوب',
      unknown: 'لا يوجد صنف بالرمز {code}. تأكد منه وجرّب مرة ثانية.',
      soldOutErr: '«{item}» نفد من المخزون.',
      emptyCode: 'اكتب رمز الصنف أولًا.',
      added: 'أُضيف: {item}',
      search: 'ابحث عن صنف',
      clearSearch: 'امسح البحث',
      found: {
        zero: 'لا نتائج لـ«{q}»',
        one: 'نتيجة واحدة لـ«{q}»',
        two: 'نتيجتان لـ«{q}»',
        few: '{n} نتائج لـ«{q}»',
        many: '{n} نتيجة لـ«{q}»',
        other: '{n} نتيجة لـ«{q}»'
      },
      noMatchHint: 'جرّب اسمًا آخر، أو امسح الباركود.',
      cats: ['الكل', 'تمور بالوزن', 'علب جاهزة', 'قهوة وبهارات', 'هدايا'],
      byWeight: 'بالوزن',
      perKg: 'للكيلو',
      products: [
        ['سكري القصيم', 'رطب مفتّل'],
        ['عجوة المدينة', 'حبة كبيرة'],
        ['خلاص الأحساء', 'تمر فاخر'],
        ['تمر محشي بالمكسرات', 'علبة ٥٠٠ غ'],
        ['معمول التمر', '١٢ حبة'],
        ['كليجا القصيم', 'كيس ٤٠٠ غ'],
        ['عجينة تمر', '١ كغ'],
        ['قهوة سعودية بالهيل', 'شقراء · ٢٥٠ غ'],
        ['قهوة بالزعفران', '٢٥٠ غ'],
        ['هيل حب', '١٠٠ غ'],
        ['صينية ضيافة', 'تمور وحلويات مشكّلة'],
        ['علبة هدية جلد', '٢٤ حبة محشية'],
        ['طقم قهوة وتمر', 'دلّة وفناجين وتمر']
      ],
      order: 'طلب {no}',
      items: {
        zero: 'لا أصناف',
        one: 'صنف واحد',
        two: 'صنفان',
        few: '{n} أصناف',
        many: '{n} صنفًا',
        other: '{n} صنف'
      },
      emptyOrder: 'لا أصناف في الطلب',
      emptyHint: 'امسح باركود أو المس منتجًا لإضافته.',
      weighNote: '{kg} × {price} للكيلو',
      kg: '{n} كغ',
      addCustomer: 'أضف عميلًا',
      points: '{n} نقطة',
      removeCustomer: 'أزل العميل من الطلب',
      discount: 'خصم',
      discountLine: 'خصم على الصنف',
      discPct: 'خصم {v}٪',
      discAmt: 'خصم مبلغ',
      onItem: '{d} على «{item}»',
      hold: 'علّق الطلب',
      pay: 'ادفع {amt}',
      keysLabel: 'اختصارات لوحة المفاتيح',
      keyAdd: 'أضف الرمز',
      keySearch: 'البحث',
      keyPay: 'الدفع',
      weighTitle: 'وزن {item}',
      weighHint: 'ضع الكيس على الميزان وانتظر حتى يثبت الوزن.',
      settling: 'ينتظر ثبات الوزن…',
      stable: 'الوزن ثابت',
      scale: 'قراءة الميزان',
      priceKg: 'سعر الكيلو',
      linePrice: 'سعر الصنف',
      reweigh: 'أعد الوزن',
      addToOrder: 'أضف للطلب',
      cancel: 'إلغاء',
      custTitle: 'أضف عميلًا لبرنامج الولاء',
      phone: 'جوال العميل',
      phoneHint: 'رقم الجوال {n} أرقام ويبدأ بـ{p}.',
      find: 'ابحث',
      custTry: 'جرّب {tel} أو {alt}',
      notFound: 'لا يوجد عضو بهذا الرقم. تأكد من الرقم، أو أكمل البيع دون عميل.',
      members: [
        ['عبدالرحمن القحطاني', 'العضوية الذهبية'],
        ['حصة الدوسري', 'العضوية الفضية']
      ],
      balance: 'رصيد النقاط',
      earnRule: 'يكسب نقطة عن كل ريال.',
      attach: 'أضفه للطلب',
      holdTitle: 'علّق الطلب',
      holdName: 'اسم يميّز الطلب',
      holdPh: 'مثلًا: أبو فهد، يرجع بعد قليل',
      holdDefault: 'عميل يكمل التسوق',
      holdHelp: 'يُحفظ الطلب كما هو، ويبدأ طلب جديد للعميل التالي.',
      holdGo: 'علّقه وابدأ طلبًا جديدًا',
      heldTitle: 'الطلبات المعلّقة',
      heldNone: 'لا طلبات معلّقة',
      heldNoneHint: 'علّق طلبًا لتخدم عميلًا آخر، ثم استرجعه من هنا.',
      startHeld: 'أم فهد، تختار علبة الهدية',
      orderLabel: 'طلب {no}',
      resume: 'استرجع',
      swapNote: 'الطلب الحالي سيُعلَّق باسم «{label}».',
      payTitle: 'الدفع',
      due: 'المطلوب',
      cash: 'نقدًا',
      card: 'بطاقة',
      cardSub: 'مدى، فيزا، ماستركارد',
      split: 'نقدًا وبطاقة',
      splitSub: 'جزء بكل طريقة',
      given: 'المبلغ المستلم',
      change: 'الباقي للعميل',
      remaining: 'باقي على العميل',
      complete: 'أكمل البيع',
      cardSend: 'أرسل {amt} إلى جهاز البطاقة',
      cardHint: 'يظهر المبلغ على جهاز البطاقة، ويمرّر العميل بطاقته أو يقرّبها.',
      stepSent: 'أُرسل المبلغ إلى الجهاز',
      stepPresent: 'قدّم البطاقة',
      stepApproved: 'تمت الموافقة',
      waiting: 'بانتظار البطاقة…',
      cashPart: 'الجزء النقدي',
      cardPart: 'على البطاقة',
      splitGo: 'استلم النقد واشحن {amt} على البطاقة',
      splitBad: 'اكتب مبلغًا نقديًا أقل من المطلوب.',
      readerIdle: 'أهلًا بك',
      cashName: 'نقدًا',
      cardName: 'مدى',
      splitName: 'نقدًا {cash} + مدى {card}',
      doneTitle: 'تمّ البيع',
      print: 'اطبع',
      newSale: 'بيع جديد',
      earned: 'نقاط هذه الفاتورة: {n} · الرصيد: {b}',
      thanks: 'شكرًا لزيارتكم، بالعافية',
      offlineNote: 'حُفظت الفاتورة على الجهاز، وتُرسل حين يعود الاتصال.',
      discTitle: 'خصم',
      scope: 'على ماذا؟',
      scopeOrder: 'الطلب كله',
      scopeLine: 'الصنف المحدد',
      scopeHint: 'حدّد صنفًا في الطلب لتخصم عليه وحده.',
      kind: 'نوع الخصم',
      pct: 'نسبة ٪',
      amt: 'مبلغ',
      value: 'قيمة الخصم',
      tooMuchPct: 'الخصم فوق {n}٪ يحتاج موافقة المشرف.',
      tooMuchAmt: 'الخصم أكبر من المبلغ.',
      preview: 'الخصم {off} · الإجمالي بعده {due}',
      apply: 'طبّق الخصم',
      removeDisc: 'ألغِ الخصم',
      toast: {
        wentOffline: 'انقطع الاتصال. البيع مستمر، والعمليات تُحفظ على الجهاز.',
        backOnline: 'عاد الاتصال.',
        savedOffline: 'حُفظت العملية على الجهاز، وتُرسل حين يعود الاتصال.',
        held: 'عُلّق «{label}»، وبدأ طلب جديد.',
        resumed: 'استُرجع «{label}».',
        printed: 'أُرسلت الفاتورة إلى الطابعة.',
        custAdded: 'أُضيف {label} للطلب.',
        discApplied: 'طُبّق الخصم.',
        discRemoved: 'أُلغي الخصم.'
      },
      sent: {
        zero: 'عاد الاتصال.',
        one: 'عاد الاتصال، وأُرسلت عملية بيع واحدة.',
        two: 'عاد الاتصال، وأُرسلت عمليتا بيع.',
        few: 'عاد الاتصال، وأُرسلت {n} عمليات بيع.',
        many: 'عاد الاتصال، وأُرسلت {n} عملية بيع.',
        other: 'عاد الاتصال، وأُرسلت {n} عملية بيع.'
      }
    },
    en: {
      store: 'Al Waha Dates & Sweets',
      mark: 'W',
      sub: 'Cashier: {name} · {shift} · Register {reg}',
      cashier: 'Sara Al-Harbi',
      shift: 'Evening shift from {t}',
      am: '{t} AM',
      pm: '{t} PM',
      net: 'Network connection (simulated)',
      held: 'Held',
      heldLabel: 'Held orders: {n}',
      code: 'Item code',
      codeLabel: 'Item code or barcode',
      codePh: 'Scan or type a code',
      scan: 'Simulate a barcode scan',
      scanHint: 'Point the scanner at the barcode, or type the code on the pad, then Add.',
      try: 'Try:',
      add: 'Add',
      addLabel: 'Add the item with the typed code',
      unknown: 'No item has the code {code}. Check it and try again.',
      soldOutErr: '“{item}” is sold out.',
      emptyCode: 'Type an item code first.',
      added: 'Added: {item}',
      search: 'Search items',
      clearSearch: 'Clear the search',
      found: {
        zero: 'No results for “{q}”',
        one: 'One result for “{q}”',
        two: '{n} results for “{q}”',
        few: '{n} results for “{q}”',
        many: '{n} results for “{q}”',
        other: '{n} results for “{q}”'
      },
      noMatchHint: 'Try another name, or scan the barcode.',
      cats: ['All', 'Dates by weight', 'Boxes', 'Coffee & spices', 'Gifts'],
      byWeight: 'By weight',
      perKg: 'per kg',
      products: [
        ['Sukkari, Qassim', 'Soft and fresh'],
        ['Ajwa, Madinah', 'Large dates'],
        ['Khalas, Al-Ahsa', 'Premium dates'],
        ['Dates stuffed with nuts', '500 g box'],
        ['Date ma’amoul', '12 pieces'],
        ['Qassim kleicha', '400 g bag'],
        ['Date paste', '1 kg'],
        ['Saudi coffee with cardamom', 'Light roast · 250 g'],
        ['Saffron coffee', '250 g'],
        ['Whole cardamom', '100 g'],
        ['Hospitality tray', 'Mixed dates and sweets'],
        ['Leather gift box', '24 stuffed dates'],
        ['Coffee and dates set', 'Dallah, cups and dates']
      ],
      order: 'Order {no}',
      items: {
        zero: 'No items',
        one: 'One item',
        two: '{n} items',
        few: '{n} items',
        many: '{n} items',
        other: '{n} items'
      },
      emptyOrder: 'No items in the order',
      emptyHint: 'Scan a barcode or touch a product to add it.',
      weighNote: '{kg} × {price} per kg',
      kg: '{n} kg',
      addCustomer: 'Add customer',
      points: '{n} points',
      removeCustomer: 'Remove the customer from the order',
      discount: 'Discount',
      discountLine: 'Discount item',
      discPct: '{v}% off',
      discAmt: 'Amount off',
      onItem: '{d} on “{item}”',
      hold: 'Hold',
      pay: 'Pay {amt}',
      keysLabel: 'Keyboard shortcuts',
      keyAdd: 'add the code',
      keySearch: 'search',
      keyPay: 'pay',
      weighTitle: 'Weigh {item}',
      weighHint: 'Put the bag on the scale and wait for the weight to settle.',
      settling: 'Settling…',
      stable: 'Stable',
      scale: 'Scale reading',
      priceKg: 'Price per kg',
      linePrice: 'Item price',
      reweigh: 'Weigh again',
      addToOrder: 'Add to order',
      cancel: 'Cancel',
      custTitle: 'Add a loyalty customer',
      phone: 'Customer’s mobile',
      phoneHint: 'A mobile number has {n} digits and starts with {p}.',
      find: 'Find',
      custTry: 'Try {tel} or {alt}',
      notFound: 'No member has this number. Check it, or finish the sale without a customer.',
      members: [
        ['Abdulrahman Al-Qahtani', 'Gold member'],
        ['Hessa Al-Dosari', 'Silver member']
      ],
      balance: 'Points balance',
      earnRule: 'Earns one point for every riyal.',
      attach: 'Add to order',
      holdTitle: 'Hold the order',
      holdName: 'A short label',
      holdPh: 'For example: Abu Fahad, back in a minute',
      holdDefault: 'Customer still shopping',
      holdHelp: 'The order is kept as it is, and a new one starts for the next customer.',
      holdGo: 'Hold and start a new order',
      heldTitle: 'Held orders',
      heldNone: 'No held orders',
      heldNoneHint: 'Hold an order to serve someone else, then bring it back from here.',
      startHeld: 'Umm Fahad, choosing a gift box',
      orderLabel: 'Order {no}',
      resume: 'Resume',
      swapNote: 'The current order will be held as “{label}”.',
      payTitle: 'Payment',
      due: 'Due',
      cash: 'Cash',
      card: 'Card',
      cardSub: 'mada, Visa, Mastercard',
      split: 'Cash and card',
      splitSub: 'Part each way',
      given: 'Cash received',
      change: 'Change due',
      remaining: 'Still to pay',
      complete: 'Complete sale',
      cardSend: 'Send {amt} to the card reader',
      cardHint: 'The amount shows on the card reader; the customer inserts or taps their card.',
      stepSent: 'Amount sent to the reader',
      stepPresent: 'Present card',
      stepApproved: 'Approved',
      waiting: 'Waiting for the card…',
      cashPart: 'Cash part',
      cardPart: 'On the card',
      splitGo: 'Take the cash, charge {amt} by card',
      splitBad: 'Type a cash amount below the total due.',
      readerIdle: 'Welcome',
      cashName: 'Cash',
      cardName: 'mada',
      splitName: 'Cash {cash} + mada {card}',
      doneTitle: 'Sale complete',
      print: 'Print',
      newSale: 'New sale',
      earned: 'Points on this invoice: {n} · Balance: {b}',
      thanks: 'Thank you for your visit',
      offlineNote: 'The invoice is kept on this register and will be sent when the connection is back.',
      discTitle: 'Discount',
      scope: 'Applies to',
      scopeOrder: 'The whole order',
      scopeLine: 'The selected item',
      scopeHint: 'Select an item in the order to discount it alone.',
      kind: 'Type',
      pct: 'Percent %',
      amt: 'Amount',
      value: 'Discount value',
      tooMuchPct: 'Discounts over {n}% need a supervisor’s approval.',
      tooMuchAmt: 'The discount is more than the amount.',
      preview: 'Discount {off} · New total {due}',
      apply: 'Apply discount',
      removeDisc: 'Remove discount',
      toast: {
        wentOffline: 'Offline. Keep selling: sales are kept on this register.',
        backOnline: 'Back online.',
        savedOffline: 'Sale kept on this register. It will be sent when the connection is back.',
        held: '“{label}” is held. A new order has started.',
        resumed: '“{label}” is back.',
        printed: 'The invoice was sent to the printer.',
        custAdded: '{label} was added to the order.',
        discApplied: 'Discount applied.',
        discRemoved: 'Discount removed.'
      },
      sent: {
        zero: 'Back online.',
        one: 'Back online. One sale was sent.',
        two: 'Back online. {n} sales were sent.',
        few: 'Back online. {n} sales were sent.',
        many: 'Back online. {n} sales were sent.',
        other: 'Back online. {n} sales were sent.'
      }
    }
  };

  function start() {
    return {
      lines: [
        { id: 'l1', pid: 'stuffed', qty: 2 },
        { id: 'l2', pid: 'sukkari', qty: 1, kg: 0.75 },
        { id: 'l3', pid: 'coffee', qty: 1 }
      ],
      seq: 4,
      orderNo: 154,
      nextNo: 155,
      invoice: 10482,
      sold: 0,
      customer: null,
      pts: MEMBERS.map(function (m) {
        return m.points;
      }),
      discount: null,
      sel: null,
      cat: 'all',
      q: '',
      code: '',
      codeErr: null,
      added: null,
      scanAt: 0,
      weighAt: 0,
      online: true,
      queue: 0,
      held: [
        {
          id: 'h1',
          lab: 'sample',
          label: '',
          no: 153,
          lines: [
            { id: 'h1a', pid: 'tray', qty: 1 },
            { id: 'h1b', pid: 'maamoul', qty: 2 }
          ],
          customer: null,
          discount: null
        }
      ],
      modal: null,
      weigh: null,
      cust: null,
      pay: null,
      disc: null,
      holdLabel: '',
      receipt: null,
      toast: null
    };
  }

  function fill(s, v) {
    return String(s).replace(/\{([a-z0-9]+)\}/g, function (all, x) {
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
  function product(pid) {
    return PRODUCTS.filter(function (p) {
      return p.id === pid;
    })[0];
  }
  function linePrice(l) {
    var p = product(l.pid);
    return l.kg ? cents(l.kg * p.price) : p.price;
  }
  // The discount's amount on these lines (0 when its line has gone).
  function discountOf(lines, d) {
    if (!d) return 0;
    var base = 0;
    lines.forEach(function (l) {
      if (d.scope === 'order' || d.scope === l.id) base += l.qty * linePrice(l);
    });
    base = cents(base);
    var off = d.kind === 'pct' ? (base * d.value) / 100 : Math.min(d.value, base);
    return cents(off);
  }
  // Digits typed on a pad or a keyboard, Arabic-Indic ones included, as plain digits (and one point).
  function plain(s) {
    return String(s || '')
      .replace(/[٠-٩]/g, function (d) {
        return String(d.charCodeAt(0) - 0x660);
      })
      .replace(/[۰-۹]/g, function (d) {
        return String(d.charCodeAt(0) - 0x6f0);
      })
      .replace(/[٫,]/g, '.')
      .replace(/[^\d.]/g, '');
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var pk = ctx.pos;
    if (!pk) return el('div');
    var rules = typeof Intl !== 'undefined' && Intl.PluralRules ? new Intl.PluralRules(ctx.lang) : null;

    // Digits in the identity's numerals: the Arabic sample words are written with Arabic-Indic digits, codes and
    // phone numbers with plain ones.
    function digits(x) {
      return String(x)
        .replace(/[٠-٩]/g, function (d) {
          return ctx.num(d.charCodeAt(0) - 0x660);
        })
        .replace(/[0-9]/g, function (d) {
          return ctx.num(+d);
        });
    }
    function plural(forms, n, v) {
      var form = n === 0 ? 'zero' : rules ? rules.select(n) : n === 1 ? 'one' : 'other';
      return fill(forms[form] || forms.other, Object.assign({ n: ctx.num(n) }, v || {}));
    }
    function name(pid) {
      return T.products[PRODUCTS.indexOf(product(pid))][0];
    }
    function sub(pid) {
      return digits(T.products[PRODUCTS.indexOf(product(pid))][1]);
    }
    function kgText(kg) {
      return fill(T.kg, { n: ctx.num(kg, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) });
    }
    function orderNo(no) {
      return '#' + ctx.num(no, { minimumIntegerDigits: 4, useGrouping: false });
    }
    function clock(min) {
      var h = Math.floor(min / 60) % 24;
      var t = ctx.num(h % 12 || 12) + ':' + ctx.num(min % 60, { minimumIntegerDigits: 2 });
      return fill(h < 12 ? T.am : T.pm, { t: t });
    }
    function heldLabel(h) {
      if (h.lab === 'sample') return T.startHeld;
      if (h.lab === 'auto') return fill(T.orderLabel, { no: orderNo(h.no) });
      return h.label;
    }
    function member(i) {
      return T.members[i][0];
    }
    function key(n, k) {
      n.setAttribute('data-k', k);
      return n;
    }
    function glyphText(cls, glyph, text) {
      var n = el('p', cls);
      n.appendChild(pk.glyph(glyph));
      n.appendChild(el('span', null, text));
      return n;
    }

    /* ---- the order's numbers ---- */
    function kitLines(lines, d) {
      return lines.map(function (l) {
        var note = l.kg ? fill(T.weighNote, { kg: kgText(l.kg), price: ctx.moneyText(product(l.pid).price) }) : '';
        if (d && d.scope === l.id) note = (note ? note + ' · ' : '') + discountName(d, true);
        return { id: l.id, label: name(l.pid), note: note, qty: l.qty, price: linePrice(l) };
      });
    }
    function discountName(d, short) {
      var base = d.kind === 'pct' ? fill(T.discPct, { v: ctx.num(d.value) }) : T.discAmt;
      if (short || d.scope === 'order') return base;
      var line = S.lines.filter(function (l) {
        return l.id === d.scope;
      })[0];
      return line ? fill(T.onItem, { d: base, item: name(line.pid) }) : base;
    }
    var lines = kitLines(S.lines, S.discount);
    var sum = pk.sum(lines, discountOf(S.lines, S.discount));

    /* ---- what the keys do ---- */
    function toast(k, v) {
      var stamp = Date.now() + Math.random();
      ctx.set(function (st) {
        st.toast = Object.assign({ key: k, at: stamp }, v || {});
      });
      ctx.later(3600, function (st) {
        if (st.toast && st.toast.at === stamp) st.toast = null;
      });
    }
    function close(back) {
      ctx.set({ modal: null, weigh: null, cust: null, pay: null, disc: null });
      if (back) pk.focus(back);
    }
    function nextId(st) {
      return 'l' + st.seq++;
    }
    function addPacked(st, pid) {
      var at = st.lines.filter(function (l) {
        return l.pid === pid && !l.kg;
      })[0];
      if (at) at.qty += 1;
      else st.lines.push({ id: nextId(st), pid: pid, qty: 1 });
      st.added = { pid: pid };
      st.codeErr = null;
    }
    // The scale's reading wobbles, then settles on the weight (a timer per reading; an old one is ignored).
    function weigh(pid) {
      var stamp = Date.now() + Math.random();
      var kg = WEIGHTS[S.weighAt % WEIGHTS.length];
      var seq = [0.58, 1.13, 0.96, 1].map(function (f) {
        return Math.round(kg * f * 1000) / 1000;
      });
      ctx.set(function (st) {
        st.modal = 'weigh';
        st.weighAt += 1;
        st.code = '';
        st.codeErr = null;
        st.weigh = { pid: pid, kg: kg, read: seq[0], settled: false, at: stamp };
      });
      [1, 2, 3].forEach(function (i) {
        ctx.later(380 * i, function (st) {
          if (!st.weigh || st.weigh.at !== stamp) return;
          st.weigh.read = seq[i];
          if (i === 3) st.weigh.settled = true;
        });
      });
    }
    function pick(pid) {
      var p = product(pid);
      if (p.soldOut) return;
      if (p.weighed) return weigh(pid);
      ctx.set(function (st) {
        addPacked(st, pid);
      });
    }
    function addCode(raw) {
      var code = plain(raw == null ? S.code : raw);
      if (!code) {
        ctx.set({ codeErr: { key: 'emptyCode' }, added: null });
        pk.focus('pr-code');
        return;
      }
      var p = PRODUCTS.filter(function (x) {
        return x.code === code;
      })[0];
      if (!p) {
        ctx.set({ code: code, codeErr: { key: 'unknown', code: code }, added: null });
        pk.focus('pr-code');
        return;
      }
      if (p.soldOut) {
        ctx.set({ code: code, codeErr: { key: 'soldOutErr', pid: p.id }, added: null });
        pk.focus('pr-code');
        return;
      }
      if (p.weighed) return weigh(p.id);
      ctx.set(function (st) {
        addPacked(st, p.id);
        st.code = '';
      });
    }
    function scan() {
      var code = SCANS[S.scanAt % SCANS.length];
      ctx.keep({ scanAt: S.scanAt + 1 });
      addCode(code);
    }
    function padTo(field, kk, max) {
      var v = field || '';
      if (kk === 'back') return v.slice(0, -1);
      if (kk === 'clear') return '';
      return (v + kk).slice(0, max);
    }
    function newOrder(st) {
      st.lines = [];
      st.customer = null;
      st.discount = null;
      st.sel = null;
      st.orderNo = st.nextNo;
      st.nextNo += 1;
    }
    function holdNow() {
      var label = (S.holdLabel || '').trim() || T.holdDefault;
      ctx.set(function (st) {
        st.held.push({
          id: 'h' + st.seq++,
          lab: null,
          label: label,
          no: st.orderNo,
          lines: st.lines,
          customer: st.customer,
          discount: st.discount
        });
        newOrder(st);
        st.modal = null;
        st.holdLabel = '';
      });
      toast('held', { label: label });
      pk.focus('pr-code');
    }
    function resume(id) {
      var h = S.held.filter(function (x) {
        return x.id === id;
      })[0];
      if (!h) return;
      var label = heldLabel(h);
      ctx.set(function (st) {
        st.held = st.held.filter(function (x) {
          return x.id !== id;
        });
        if (st.lines.length)
          st.held.push({
            id: 'h' + st.seq++,
            lab: 'auto',
            label: '',
            no: st.orderNo,
            lines: st.lines,
            customer: st.customer,
            discount: st.discount
          });
        else if (st.orderNo === st.nextNo - 1) st.nextNo = st.orderNo;
        st.lines = h.lines;
        st.customer = h.customer;
        st.discount = h.discount;
        st.orderNo = h.no;
        st.sel = null;
        st.modal = null;
      });
      toast('resumed', { label: label });
      pk.focus('pr-held');
    }
    // A finished sale: the receipt keeps what was sold; the order starts again; offline, the sale waits to be sent.
    function finish(st, how) {
      var ls = st.lines.map(function (l) {
        return { pid: l.pid, qty: l.qty, kg: l.kg, id: l.id };
      });
      var off = discountOf(st.lines, st.discount);
      var s = pk.sum(
        ls.map(function (l) {
          return { qty: l.qty, price: linePrice(l) };
        }),
        off
      );
      var earned = st.customer != null ? Math.floor(s.due) : 0;
      if (st.customer != null) st.pts[st.customer] += earned;
      st.receipt = {
        lines: ls,
        discount: st.discount,
        off: off,
        method: how.method,
        paid: how.paid,
        change: how.change || 0,
        cash: how.cash || 0,
        card: how.card || 0,
        customer: st.customer,
        earned: earned,
        balance: st.customer != null ? st.pts[st.customer] : 0,
        no: st.invoice,
        time: 16 * 60 + 18 + st.sold * 4,
        offline: !st.online
      };
      st.invoice += 1;
      st.sold += 1;
      if (!st.online) st.queue += 1;
      newOrder(st);
      st.pay = null;
      st.toast = null;
      st.modal = 'receipt';
    }
    function cardCharge(amount, how) {
      var stamp = Date.now() + Math.random();
      ctx.set(function (st) {
        st.pay.step = 'wait';
        st.pay.at = stamp;
        st.pay.amount = amount;
      });
      ctx.later(1800, function (st) {
        if (!st.pay || st.pay.at !== stamp || st.pay.step !== 'wait') return;
        st.pay.step = 'ok';
        ctx.later(1000, function (s2) {
          if (!s2.pay || s2.pay.at !== stamp || s2.pay.step !== 'ok') return;
          finish(s2, how);
        });
      });
    }
    function toggleNet() {
      var n = S.queue;
      var going = !S.online;
      ctx.set({ online: going, queue: going ? 0 : S.queue });
      if (!going) toast('wentOffline');
      else toast(n ? 'sent' : 'backOnline', { n: n });
    }
    function openPay() {
      if (!S.lines.length || S.modal) return;
      ctx.set({
        modal: 'pay',
        pay: { method: 'cash', given: '', fresh: true, cashPart: '', step: 'enter', at: 0, amount: 0 }
      });
    }

    /* ---- the top bar ---- */
    var mark = el('span', 'pr-mark', T.mark);
    mark.setAttribute('aria-hidden', 'true');
    var heldKey = pk.key(T.held, {
      glyph: 'hold',
      k: 'pr-held',
      label: fill(T.heldLabel, { n: ctx.num(S.held.length) }),
      run: function () {
        ctx.set({ modal: 'held' });
      }
    });
    heldKey.classList.add('pr-held');
    if (S.held.length) {
      var badge = el('span', 'pr-badge', ctx.num(S.held.length));
      badge.setAttribute('aria-hidden', 'true');
      heldKey.appendChild(badge);
    }
    var net = pk.status(S.online, S.queue, { run: toggleNet, k: 'pr-net' });
    net.setAttribute('aria-label', T.net + ': ' + net.getAttribute('title'));
    var when = el('span', 'pr-clock', String(ctx.date(new Date(2026, 11, 9))));
    var bar = pk.bar({
      title: T.store,
      sub: fill(T.sub, { name: T.cashier, shift: fill(T.shift, { t: clock(14 * 60) }), reg: ctx.num(2) }),
      start: mark,
      end: [when, heldKey, net]
    });

    /* ---- the products ---- */
    var q = S.q.trim().toLowerCase();
    var shown = PRODUCTS.filter(function (p) {
      if (q) {
        var words = (name(p.id) + ' ' + sub(p.id) + ' ' + p.code).toLowerCase();
        return words.indexOf(q) !== -1;
      }
      return S.cat === 'all' || p.cat === S.cat;
    });
    var counts = {};
    S.lines.forEach(function (l) {
      counts[l.pid] = (counts[l.pid] || 0) + l.qty;
    });
    var find = el('div', 'pr-find');
    find.appendChild(pk.glyph('search'));
    var search = key(ctx.input('text', { bare: true, value: S.q, placeholder: T.search }), 'pr-search');
    search.type = 'search';
    search.setAttribute('aria-label', T.search);
    search.setAttribute('aria-keyshortcuts', KEYS.search);
    search.addEventListener('input', function () {
      ctx.set({ q: search.value, cat: search.value ? 'all' : S.cat });
    });
    find.appendChild(search);
    if (S.q)
      find.appendChild(
        pk.iconKey(
          'close',
          T.clearSearch,
          function () {
            ctx.set({ q: '' });
            pk.focus('pr-search');
          },
          'pr-search-clear'
        )
      );
    var cats = pk.cats(
      CATS.map(function (c, i) {
        return {
          id: c.id,
          label: T.cats[i]
        };
      }),
      S.cat,
      function (id) {
        ctx.set({ cat: id, q: '' });
      },
      { k: 'pr-cat' }
    );
    var browse = el('div', 'pr-browse');
    browse.appendChild(find);
    browse.appendChild(cats);
    var results = el('p', 'pr-results');
    results.setAttribute('role', 'status');
    if (q) results.textContent = plural(T.found, shown.length, { q: S.q.trim() });
    browse.appendChild(results);
    var tilesBox = el('div', 'pr-tiles');
    tilesBox.setAttribute('data-scroll', 'pr-tiles');
    if (shown.length) {
      var tones = {};
      var tileGrid = pk.tiles(
        shown.map(function (p) {
          tones[p.id] = CATS.filter(function (c) {
            return c.id === p.cat;
          })[0].tone;
          var glyph = p.weighed ? pk.glyph('scale') : null;
          if (glyph) glyph.setAttribute('title', T.byWeight);
          return {
            id: p.id,
            label: name(p.id),
            sub: p.weighed ? sub(p.id) + ' · ' + T.perKg : sub(p.id),
            price: p.price,
            tone: tones[p.id],
            mark: glyph,
            soldOut: p.soldOut,
            count: counts[p.id] || 0
          };
        }),
        { onPick: pick, k: 'pr-tile', cols: 3 }
      );
      tilesBox.appendChild(tileGrid);
    } else {
      var none = el('div', 'pr-none');
      none.appendChild(pk.glyph('search'));
      none.appendChild(el('strong', null, plural(T.found, 0, { q: S.q.trim() })));
      none.appendChild(el('span', null, T.noMatchHint));
      tilesBox.appendChild(none);
    }
    browse.appendChild(tilesBox);

    /* ---- the code entry ---- */
    var entry = el('section', 'pr-entry');
    entry.setAttribute('aria-labelledby', 'pr-entry-title');
    var et = el('h2', 'pr-entry-title');
    et.id = 'pr-entry-title';
    et.appendChild(pk.glyph('barcode'));
    et.appendChild(el('span', null, T.code));
    entry.appendChild(et);
    var row = el('div', 'pr-code-row');
    var code = key(ctx.input('text', { bare: true, value: digits(S.code), placeholder: T.codePh }), 'pr-code');
    code.classList.add('pr-code');
    code.setAttribute('dir', 'ltr');
    code.setAttribute('inputmode', 'numeric');
    code.setAttribute('autocomplete', 'off');
    code.setAttribute('aria-label', T.codeLabel);
    code.setAttribute('aria-keyshortcuts', KEYS.enter);
    if (S.codeErr) {
      code.setAttribute('aria-invalid', 'true');
      code.setAttribute('aria-describedby', 'pr-code-err');
    }
    code.addEventListener('input', function () {
      var v = plain(code.value);
      if (S.codeErr || S.added) ctx.set({ code: v, codeErr: null, added: null });
      else ctx.keep({ code: v });
    });
    pk.onKeys(code, {
      enter: function () {
        addCode(code.value);
      }
    });
    row.appendChild(code);
    var scanKey = pk.iconKey('barcode', T.scan, scan, 'pr-scan');
    scanKey.classList.add('pr-scan');
    row.appendChild(scanKey);
    entry.appendChild(row);
    var said = el('div', 'pr-said');
    said.setAttribute('role', 'status');
    if (S.codeErr) {
      var err = glyphText(
        'pr-err',
        'close',
        fill(T[S.codeErr.key], {
          code: digits(S.codeErr.code || ''),
          item: S.codeErr.pid ? name(S.codeErr.pid) : ''
        })
      );
      err.id = 'pr-code-err';
      key(err, 'pr-code-err');
      said.appendChild(err);
    } else if (S.added) said.appendChild(glyphText('pr-ok', 'check', fill(T.added, { item: name(S.added.pid) })));
    else said.appendChild(el('p', 'pr-hint', T.scanHint));
    entry.appendChild(said);
    var tries = el('p', 'pr-try');
    tries.appendChild(el('span', null, T.try));
    SAMPLES.forEach(function (c) {
      var b = el('bdi', null, digits(c));
      b.setAttribute('dir', 'ltr');
      tries.appendChild(b);
    });
    entry.appendChild(tries);
    entry.appendChild(
      pk.numpad({
        k: 'pr-pad',
        label: T.codeLabel,
        keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'],
        onKey: function (kk) {
          ctx.set({ code: padTo(S.code, kk, 14), codeErr: null, added: null });
        }
      })
    );
    var addKey = pk.key(T.add, {
      tone: 'primary',
      glyph: 'plus',
      k: 'pr-add',
      label: T.addLabel,
      run: function () {
        addCode();
      }
    });
    addKey.classList.add('pr-add');
    entry.appendChild(addKey);
    var keys = el('p', 'pr-keys');
    keys.setAttribute('aria-label', T.keysLabel);
    [
      [KEYS.enter, T.keyAdd],
      [KEYS.search, T.keySearch],
      [KEYS.pay, T.keyPay]
    ].forEach(function (pair) {
      var s = el('span');
      s.appendChild(el('kbd', null, pair[0]));
      s.appendChild(document.createTextNode(pair[1]));
      keys.appendChild(s);
    });
    entry.appendChild(keys);

    var work = el('div', 'pr-work');
    work.appendChild(browse);
    work.appendChild(entry);

    /* ---- the order ---- */
    var head = el('div', 'pr-head');
    var top = el('div', 'pr-head-top');
    top.appendChild(el('h2', 'pr-title', fill(T.order, { no: orderNo(S.orderNo) })));
    var count = el('span', 'pr-count', plural(T.items, sum.count));
    count.setAttribute('aria-live', 'polite');
    top.appendChild(count);
    head.appendChild(top);
    if (S.customer != null) {
      var chip = el('div', 'pr-cust');
      chip.appendChild(pk.glyph('person'));
      var cw = el('div', 'pr-cust-words');
      cw.appendChild(el('strong', null, member(S.customer)));
      var pts = el('span', 'pr-cust-pts');
      pts.appendChild(pk.glyph('star'));
      pts.appendChild(el('span', null, fill(T.points, { n: ctx.num(S.pts[S.customer]) })));
      cw.appendChild(pts);
      chip.appendChild(cw);
      chip.appendChild(
        pk.iconKey(
          'close',
          T.removeCustomer,
          function () {
            ctx.set({ customer: null });
            pk.focus('pr-cust');
          },
          'pr-cust-x'
        )
      );
      head.appendChild(chip);
    } else {
      var custKey = pk.key(T.addCustomer, {
        glyph: 'person',
        k: 'pr-cust',
        run: function () {
          ctx.set({ modal: 'customer', cust: { phone: '', found: null, tried: false } });
        }
      });
      custKey.classList.add('pr-cust-key');
      head.appendChild(custKey);
    }
    var list = pk.lines(lines, {
      k: 'pr-line',
      selected: S.sel,
      empty: T.emptyOrder,
      emptyHint: T.emptyHint,
      onSelect: function (id) {
        ctx.set({ sel: S.sel === id ? null : id });
      },
      onQty: function (id, qty) {
        ctx.set(function (st) {
          st.lines.forEach(function (l) {
            if (l.id === id) l.qty = qty;
          });
        });
      },
      onRemove: function (id) {
        ctx.set(function (st) {
          st.lines = st.lines.filter(function (l) {
            return l.id !== id;
          });
          if (st.sel === id) st.sel = null;
          if (st.discount && st.discount.scope === id) st.discount = null;
        });
        pk.focus('pr-code');
      }
    });
    var totals = pk.totals(sum, { discountLabel: S.discount ? discountName(S.discount) : T.discount });
    var foot = el('div', 'pr-foot');
    var actions = el('div', 'pr-actions');
    actions.appendChild(
      pk.key(S.sel ? T.discountLine : T.discount, {
        glyph: 'tag',
        k: 'pr-disc',
        disabled: !S.lines.length,
        run: function () {
          var d = S.discount;
          ctx.set({
            modal: 'discount',
            disc: {
              scope: S.sel || (d ? d.scope : 'order'),
              kind: d ? d.kind : 'pct',
              value: d ? String(d.value) : ''
            }
          });
        }
      })
    );
    actions.appendChild(
      pk.key(T.hold, {
        glyph: 'hold',
        k: 'pr-hold',
        disabled: !S.lines.length,
        run: function () {
          ctx.set({ modal: 'hold', holdLabel: '' });
        }
      })
    );
    foot.appendChild(actions);
    var payKey = key(ctx.button(fill(T.pay, { amt: ctx.moneyText(sum.due) })), 'pr-pay');
    payKey.classList.add('pr-pay');
    payKey.setAttribute('aria-keyshortcuts', KEYS.pay);
    payKey.disabled = !S.lines.length;
    var kbd = el('kbd', 'pr-kbd', KEYS.pay);
    kbd.setAttribute('aria-hidden', 'true');
    payKey.appendChild(kbd);
    payKey.addEventListener('click', openPay);
    foot.appendChild(payKey);

    var screen = pk.screen({
      bar: bar,
      main: work,
      side: [head, list, totals, foot],
      className: 'pr-screen',
      label: T.store
    });
    pk.onKeys(screen, {
      f2: function () {
        if (S.modal) return;
        pk.focus('pr-search');
      },
      f9: openPay
    });

    /* ---- the dialogs ---- */
    function ghost(label, k, run) {
      return pk.key(label, { k: k, run: run });
    }
    function rowOf(dl, label, value, cls) {
      var r = el('div', cls || null);
      r.appendChild(el('dt', null, label));
      var d = el('dd');
      d.appendChild(value);
      r.appendChild(d);
      dl.appendChild(r);
    }
    function overlay(nodes) {
      nodes.forEach(function (n) {
        screen.appendChild(n);
      });
    }
    function seg(label, items, active, onPick, k) {
      var g = el('div', 'pr-seg');
      g.setAttribute('role', 'radiogroup');
      g.setAttribute('aria-label', label);
      items.forEach(function (it) {
        var b = key(el('button', 'pr-seg-key', it.label), k + '-' + it.id);
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(it.id === active));
        b.disabled = !!it.disabled;
        b.addEventListener('click', function () {
          onPick(it.id);
        });
        g.appendChild(b);
      });
      return g;
    }

    var reader = { state: 'idle', text: T.readerIdle };

    if (S.modal === 'weigh' && S.weigh) {
      var w = S.weigh;
      var wp = product(w.pid);
      var price = cents(w.kg * wp.price);
      var box = el('div', 'pr-weigh');
      var lcd = el('div', 'pr-scale' + (w.settled ? ' pr-scale--ok' : ''));
      lcd.setAttribute('role', 'group');
      lcd.setAttribute('aria-label', T.scale);
      var read = el('output', 'pr-scale-read', kgText(w.read));
      lcd.appendChild(read);
      var st = el('span', 'pr-scale-state');
      st.setAttribute('aria-live', 'polite');
      st.appendChild(el('span', 'pr-dot'));
      st.appendChild(el('span', null, w.settled ? T.stable : T.settling));
      lcd.appendChild(st);
      box.appendChild(lcd);
      var wdl = el('dl', 'pr-rows');
      rowOf(wdl, T.priceKg, ctx.money(wp.price));
      var lp = w.settled ? ctx.money(price) : el('span', 'pr-muted', '—');
      rowOf(wdl, T.linePrice, lp, 'pr-rows-big');
      box.appendChild(wdl);
      box.appendChild(el('p', 'pr-hint', T.weighHint));
      var addW = key(ctx.button(T.addToOrder), 'pr-weigh-add');
      addW.disabled = !w.settled;
      if (w.settled) addW.setAttribute('data-autofocus', '');
      addW.addEventListener('click', function () {
        ctx.set(function (s) {
          s.lines.push({ id: nextId(s), pid: w.pid, qty: 1, kg: w.kg });
          s.added = { pid: w.pid };
          s.modal = null;
          s.weigh = null;
        });
        pk.focus('pr-code');
      });
      overlay(
        pk.modal(box, {
          title: fill(T.weighTitle, { item: name(w.pid) }),
          k: 'pr-weigh',
          onClose: function () {
            close('pr-code');
          },
          actions: [
            ghost(T.cancel, 'pr-weigh-cancel', function () {
              close('pr-code');
            }),
            pk.key(T.reweigh, {
              glyph: 'scale',
              k: 'pr-reweigh',
              disabled: !w.settled,
              run: function () {
                weigh(w.pid);
              }
            }),
            addW
          ]
        })
      );
    }

    if (S.modal === 'customer' && S.cust) {
      var cu = S.cust;
      var lookup = function (phone) {
        var at = -1;
        MEMBERS.forEach(function (m, i) {
          if (m.phone === phone) at = i;
        });
        return at;
      };
      var findIt = function () {
        ctx.set(function (s) {
          s.cust.tried = true;
          var i = lookup(s.cust.phone);
          s.cust.found = i === -1 ? null : i;
        });
      };
      var cbox = el('div', 'pr-custbox');
      var field = el('label', 'pr-field');
      field.appendChild(el('span', 'pr-label', T.phone));
      var tel = key(ctx.input('text', { bare: true, value: digits(cu.phone), placeholder: '05' }), 'pr-phone');
      tel.classList.add('pr-big-input');
      tel.setAttribute('dir', 'ltr');
      tel.setAttribute('inputmode', 'tel');
      tel.setAttribute('autocomplete', 'off');
      tel.setAttribute('data-autofocus', '');
      tel.addEventListener('input', function () {
        var v = plain(tel.value).slice(0, 10);
        ctx.set(function (s) {
          s.cust.phone = v;
          s.cust.tried = false;
          s.cust.found = null;
          if (v.length === 10) {
            s.cust.tried = true;
            var i = lookup(v);
            s.cust.found = i === -1 ? null : i;
          }
        });
      });
      pk.onKeys(tel, { enter: findIt });
      field.appendChild(tel);
      cbox.appendChild(field);
      var tip = el('p', 'pr-hint');
      tip.appendChild(
        ctx.rich
          ? ctx.rich(T.custTry, { tel: ctx.tel(MEMBERS[0].phone), alt: ctx.tel(MEMBERS[1].phone) })
          : document.createTextNode(
              fill(T.custTry, { tel: ctx.telText(MEMBERS[0].phone), alt: ctx.telText(MEMBERS[1].phone) })
            )
      );
      cbox.appendChild(tip);
      var res = el('div', 'pr-custres');
      res.setAttribute('role', 'status');
      if (cu.found != null) {
        var card = el('div', 'pr-member');
        var av = el('span', 'pr-avatar', member(cu.found).charAt(0));
        av.setAttribute('aria-hidden', 'true');
        card.appendChild(av);
        var mw = el('div', 'pr-member-words');
        mw.appendChild(el('strong', null, member(cu.found)));
        mw.appendChild(el('span', 'pr-muted', T.members[cu.found][1] + ' · ' + T.earnRule));
        card.appendChild(mw);
        var mp = el('div', 'pr-member-pts');
        mp.appendChild(el('strong', null, ctx.num(S.pts[cu.found])));
        mp.appendChild(el('span', 'pr-muted', T.balance));
        card.appendChild(mp);
        res.appendChild(card);
      } else if (cu.tried) {
        res.appendChild(
          glyphText(
            'pr-err',
            'close',
            cu.phone.length === 10 ? T.notFound : fill(T.phoneHint, { n: ctx.num(10), p: digits('05') })
          )
        );
      }
      cbox.appendChild(res);
      cbox.appendChild(
        pk.numpad({
          k: 'pr-telpad',
          label: T.phone,
          keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'],
          onKey: function (kk) {
            ctx.set(function (s) {
              var v = padTo(s.cust.phone, kk, 10);
              s.cust.phone = v;
              s.cust.tried = false;
              s.cust.found = null;
              if (v.length === 10) {
                s.cust.tried = true;
                var i = lookup(v);
                s.cust.found = i === -1 ? null : i;
              }
            });
          }
        })
      );
      var attach = key(ctx.button(cu.found != null ? T.attach : T.find), 'pr-cust-go');
      attach.addEventListener('click', function () {
        if (S.cust.found == null) return findIt();
        var who = member(S.cust.found);
        ctx.set(function (s) {
          s.customer = s.cust.found;
          s.modal = null;
          s.cust = null;
        });
        toast('custAdded', { label: who });
        pk.focus('pr-cust-x');
      });
      overlay(
        pk.modal(cbox, {
          title: T.custTitle,
          k: 'pr-custm',
          onClose: function () {
            close('pr-cust');
          },
          actions: [
            ghost(T.cancel, 'pr-cust-cancel', function () {
              close('pr-cust');
            }),
            attach
          ]
        })
      );
    }

    if (S.modal === 'hold') {
      var hbox = el('div', 'pr-holdbox');
      var hf = ctx.input('text', { label: T.holdName, value: S.holdLabel, placeholder: T.holdPh });
      var hi = hf.querySelector('input');
      key(hi, 'pr-hold-label');
      hi.setAttribute('data-autofocus', '');
      hi.setAttribute('maxlength', '40');
      hi.addEventListener('input', function () {
        ctx.keep({ holdLabel: hi.value });
      });
      pk.onKeys(hi, { enter: holdNow });
      hbox.appendChild(hf);
      hbox.appendChild(el('p', 'pr-hint', T.holdHelp));
      var hsum = el('p', 'pr-holdsum');
      hsum.appendChild(el('strong', null, fill(T.order, { no: orderNo(S.orderNo) })));
      hsum.appendChild(el('span', null, plural(T.items, sum.count)));
      hsum.appendChild(ctx.money(sum.due));
      hbox.appendChild(hsum);
      var go = key(ctx.button(T.holdGo), 'pr-hold-go');
      go.addEventListener('click', holdNow);
      overlay(
        pk.modal(hbox, {
          title: T.holdTitle,
          k: 'pr-holdm',
          onClose: function () {
            close('pr-hold');
          },
          actions: [
            ghost(T.cancel, 'pr-hold-cancel', function () {
              close('pr-hold');
            }),
            go
          ]
        })
      );
    }

    if (S.modal === 'held') {
      var hl = el('div', 'pr-heldbox');
      if (!S.held.length) {
        var empty = el('div', 'pr-none');
        empty.appendChild(pk.glyph('hold'));
        empty.appendChild(el('strong', null, T.heldNone));
        empty.appendChild(el('span', null, T.heldNoneHint));
        hl.appendChild(empty);
      } else {
        if (S.lines.length)
          hl.appendChild(
            el('p', 'pr-hint', fill(T.swapNote, { label: fill(T.orderLabel, { no: orderNo(S.orderNo) }) }))
          );
        var ul = el('ul', 'pr-held-list');
        S.held.forEach(function (h) {
          var hs = pk.sum(kitLines(h.lines, h.discount), discountOf(h.lines, h.discount));
          var li = el('li', 'pr-held-row');
          var words = el('div', 'pr-held-words');
          words.appendChild(el('strong', null, heldLabel(h)));
          var meta = el('span', 'pr-muted');
          meta.appendChild(document.createTextNode(orderNo(h.no) + ' · ' + plural(T.items, hs.count) + ' · '));
          meta.appendChild(ctx.money(hs.due));
          words.appendChild(meta);
          li.appendChild(words);
          li.appendChild(
            pk.key(T.resume, {
              glyph: 'undo',
              k: 'pr-resume-' + h.id,
              run: function () {
                resume(h.id);
              }
            })
          );
          ul.appendChild(li);
        });
        hl.appendChild(ul);
      }
      overlay(
        pk.modal(hl, {
          title: T.heldTitle,
          k: 'pr-heldm',
          onClose: function () {
            close('pr-held');
          }
        })
      );
    }

    if (S.modal === 'discount' && S.disc) {
      var dc = S.disc;
      var selLine = S.lines.filter(function (l) {
        return l.id === S.sel;
      })[0];
      var scope = dc.scope !== 'order' && selLine && selLine.id === dc.scope ? dc.scope : 'order';
      var val = parseFloat(plain(dc.value)) || 0;
      var draft = { scope: scope, kind: dc.kind, value: val };
      var base = discountOf(S.lines, { scope: scope, kind: 'pct', value: 100 });
      var bad =
        dc.kind === 'pct' && val > MAX_PCT
          ? fill(T.tooMuchPct, { n: ctx.num(MAX_PCT) })
          : dc.kind === 'amt' && val > base
            ? T.tooMuchAmt
            : '';
      var dbox = el('div', 'pr-discbox');
      var setDisc = function (patch) {
        ctx.set(function (s) {
          Object.assign(s.disc, patch);
        });
      };
      dbox.appendChild(el('span', 'pr-label', T.scope));
      dbox.appendChild(
        seg(
          T.scope,
          [
            { id: 'order', label: T.scopeOrder },
            { id: selLine ? selLine.id : 'line', label: selLine ? name(selLine.pid) : T.scopeLine, disabled: !selLine }
          ],
          scope,
          function (id) {
            setDisc({ scope: id });
          },
          'pr-scope'
        )
      );
      if (!selLine) dbox.appendChild(el('p', 'pr-hint', T.scopeHint));
      dbox.appendChild(el('span', 'pr-label', T.kind));
      dbox.appendChild(
        seg(
          T.kind,
          [
            { id: 'pct', label: T.pct },
            { id: 'amt', label: T.amt }
          ],
          dc.kind,
          function (id) {
            setDisc({ kind: id, value: '' });
          },
          'pr-kind'
        )
      );
      var vf = el('label', 'pr-field');
      vf.appendChild(el('span', 'pr-label', T.value));
      var vi = key(ctx.input('text', { bare: true, value: digits(dc.value) }), 'pr-disc-val');
      vi.classList.add('pr-big-input');
      vi.setAttribute('inputmode', 'decimal');
      vi.setAttribute('dir', 'ltr');
      vi.setAttribute('autocomplete', 'off');
      vi.setAttribute('data-autofocus', '');
      if (bad) vi.setAttribute('aria-invalid', 'true');
      vi.addEventListener('input', function () {
        setDisc({ value: plain(vi.value).slice(0, 7) });
      });
      vf.appendChild(vi);
      dbox.appendChild(vf);
      var chips = el('div', 'pr-chips');
      (dc.kind === 'pct' ? [5, 10, 15, 20] : [5, 10, 20, 50]).forEach(function (v) {
        var c = key(el('button', 'pr-chip'), 'pr-disc-' + v);
        c.type = 'button';
        if (dc.kind === 'pct') c.textContent = ctx.num(v) + (ctx.lang === 'en' ? '%' : '\u066A');
        else c.appendChild(ctx.money(v));
        c.setAttribute('aria-pressed', String(val === v));
        c.addEventListener('click', function () {
          setDisc({ value: String(v) });
        });
        chips.appendChild(c);
      });
      dbox.appendChild(chips);
      var dsay = el('p', bad ? 'pr-err' : 'pr-preview');
      dsay.setAttribute('role', 'status');
      if (bad) dsay.textContent = bad;
      else if (val) {
        var off = discountOf(S.lines, draft);
        dsay.appendChild(
          ctx.rich
            ? ctx.rich(T.preview, { off: ctx.money(off), due: ctx.money(cents(sum.total - off)) })
            : document.createTextNode(
                fill(T.preview, { off: ctx.moneyText(off), due: ctx.moneyText(cents(sum.total - off)) })
              )
        );
      }
      dbox.appendChild(dsay);
      var applyKey = key(ctx.button(T.apply), 'pr-disc-go');
      applyKey.disabled = !val || !!bad;
      applyKey.addEventListener('click', function () {
        ctx.set({ discount: draft, modal: null, disc: null });
        toast('discApplied');
        pk.focus('pr-disc');
      });
      var dActions = [
        ghost(T.cancel, 'pr-disc-cancel', function () {
          close('pr-disc');
        })
      ];
      if (S.discount)
        dActions.unshift(
          pk.key(T.removeDisc, {
            tone: 'danger',
            k: 'pr-disc-remove',
            run: function () {
              ctx.set({ discount: null, modal: null, disc: null });
              toast('discRemoved');
              pk.focus('pr-disc');
            }
          })
        );
      dActions.push(applyKey);
      overlay(
        pk.modal(dbox, {
          title: T.discTitle,
          k: 'pr-discm',
          onClose: function () {
            close('pr-disc');
          },
          actions: dActions
        })
      );
    }

    if (S.modal === 'pay' && S.pay) {
      var P = S.pay;
      var due = sum.due;
      var busy = P.step !== 'enter';
      var pbox = el('div', 'pr-paybox');
      var dueRow = el('div', 'pr-due');
      dueRow.appendChild(el('span', null, T.due));
      var dueAmt = el('strong', 'pr-due-amt');
      dueAmt.appendChild(ctx.money(due));
      dueRow.appendChild(dueAmt);
      if (S.customer != null) {
        var who = el('span', 'pr-due-who');
        who.appendChild(pk.glyph('person'));
        who.appendChild(el('span', null, member(S.customer)));
        dueRow.appendChild(who);
      }
      pbox.appendChild(dueRow);
      var methods = pk.methods(
        [
          { id: 'cash', label: T.cash, glyph: 'cash' },
          { id: 'card', label: T.card, glyph: 'card', sub: T.cardSub },
          { id: 'split', label: T.split, glyph: 'split', sub: T.splitSub }
        ],
        P.method,
        function (id) {
          if (busy) return;
          ctx.set(function (s) {
            s.pay.method = id;
            s.pay.given = '';
            s.pay.fresh = true;
            s.pay.cashPart = '';
          });
        },
        { k: 'pr-method' }
      );
      if (busy)
        Array.prototype.forEach.call(methods.querySelectorAll('button'), function (b) {
          b.disabled = true;
        });
      pbox.appendChild(methods);
      var grid = el('div', 'pr-paygrid');
      var payGo;
      var amountBox = function (label, value, k, onInput) {
        var f = el('label', 'pr-field');
        f.appendChild(el('span', 'pr-label', label));
        var i = key(ctx.input('text', { bare: true, value: digits(value) }), k);
        i.classList.add('pr-big-input');
        i.setAttribute('inputmode', 'decimal');
        i.setAttribute('dir', 'ltr');
        i.setAttribute('autocomplete', 'off');
        i.setAttribute('placeholder', ctx.num(0));
        i.addEventListener('input', function () {
          onInput(plain(i.value).slice(0, 8));
        });
        f.appendChild(i);
        return f;
      };
      var padFor = function (k, onKey) {
        return pk.numpad({ k: k, onKey: onKey });
      };
      if (P.method === 'cash') {
        var given = parseFloat(P.given) || 0;
        var colA = el('div', 'pr-paycol');
        colA.appendChild(
          amountBox(T.given, P.given, 'pr-given', function (v) {
            ctx.set(function (s) {
              s.pay.given = v;
              s.pay.fresh = false;
            });
          })
        );
        colA.appendChild(
          pk.quick(
            due,
            function (a) {
              ctx.set(function (s) {
                s.pay.given = String(a);
                s.pay.fresh = true;
              });
            },
            { k: 'pr-quick' }
          )
        );
        var ch = el('dl', 'pr-change' + (given >= due ? ' pr-change--ok' : ''));
        ch.setAttribute('aria-live', 'polite');
        if (given >= due) rowOf(ch, T.change, ctx.money(cents(given - due)));
        else rowOf(ch, T.remaining, ctx.money(cents(due - given)));
        key(ch, 'pr-change');
        colA.appendChild(ch);
        grid.appendChild(colA);
        grid.appendChild(
          padFor('pr-cash', function (kk) {
            ctx.set(function (s) {
              var base = s.pay.fresh && kk !== 'back' ? '' : s.pay.given;
              s.pay.given = padTo(base, kk, 7);
              s.pay.fresh = false;
            });
          })
        );
        payGo = key(ctx.button(T.complete), 'pr-done');
        payGo.disabled = given < due;
        payGo.addEventListener('click', function () {
          var g = parseFloat(S.pay.given) || 0;
          if (g < due) return;
          ctx.set(function (s) {
            finish(s, { method: 'cash', paid: g, change: cents(g - due), cash: g });
          });
          pk.focus('pr-new');
        });
      } else {
        var cashPart = P.method === 'split' ? parseFloat(P.cashPart) || 0 : 0;
        var cardAmt = P.step === 'enter' ? cents(due - cashPart) : P.amount;
        var splitBad = P.method === 'split' && (cashPart <= 0 || cashPart >= due);
        if (P.method === 'split') {
          var colS = el('div', 'pr-paycol');
          colS.appendChild(
            amountBox(T.cashPart, P.cashPart, 'pr-cashpart', function (v) {
              if (busy) return;
              ctx.set(function (s) {
                s.pay.cashPart = v;
              });
            })
          );
          var sdl = el('dl', 'pr-change');
          rowOf(sdl, T.cardPart, ctx.money(Math.max(0, cardAmt)));
          sdl.setAttribute('aria-live', 'polite');
          colS.appendChild(sdl);
          if (P.cashPart && splitBad) colS.appendChild(glyphText('pr-err', 'close', T.splitBad));
          colS.appendChild(cardSteps(P, cardAmt));
          grid.appendChild(colS);
          grid.appendChild(
            padFor('pr-split', function (kk) {
              if (busy) return;
              ctx.set(function (s) {
                s.pay.cashPart = padTo(s.pay.cashPart, kk, 7);
              });
            })
          );
        } else {
          grid.classList.add('pr-paygrid--one');
          grid.appendChild(cardSteps(P, cardAmt));
        }
        var goLabel =
          P.step !== 'enter'
            ? T.waiting
            : P.method === 'split'
              ? fill(T.splitGo, { amt: ctx.moneyText(Math.max(0, cardAmt)) })
              : fill(T.cardSend, { amt: ctx.moneyText(due) });
        payGo = key(ctx.button(goLabel), 'pr-charge');
        payGo.disabled = busy || splitBad;
        payGo.addEventListener('click', function () {
          if (P.method === 'split')
            cardCharge(cardAmt, {
              method: 'split',
              paid: due,
              cash: cashPart,
              card: cardAmt
            });
          else cardCharge(due, { method: 'card', paid: due, card: due });
        });
        if (P.step === 'wait') reader = { state: 'wait', text: ctx.moneyText(P.amount) + ' · ' + T.stepPresent };
        else if (P.step === 'ok') reader = { state: 'ok', text: T.stepApproved };
        else reader = { state: 'idle', text: ctx.moneyText(cardAmt) };
      }
      pbox.appendChild(grid);
      var cancelPay = ghost(T.cancel, 'pr-pay-cancel', function () {
        close('pr-pay');
      });
      overlay(
        pk.modal(pbox, {
          title: T.payTitle,
          k: 'pr-paym',
          wide: true,
          onClose: function () {
            close('pr-pay');
          },
          actions: [cancelPay, payGo]
        })
      );
    }
    // The card's steps, said on the screen too (the reader is not drawn in a narrow window).
    function cardSteps(P, amount) {
      var box = el('div', 'pr-steps');
      var head = el('p', 'pr-hint', T.cardHint);
      box.appendChild(head);
      var ol = el('ol', 'pr-steps-list');
      ol.setAttribute('aria-live', 'polite');
      var at = P.step === 'enter' ? -1 : P.step === 'wait' ? 1 : 2;
      [T.stepSent, T.stepPresent, T.stepApproved].forEach(function (t, i) {
        var li = el('li', 'pr-step' + (i < at || at === 2 ? ' pr-step--done' : i === at ? ' pr-step--now' : ''));
        li.appendChild(pk.glyph(i < at || at === 2 ? 'check' : i === 1 ? 'tap' : 'card'));
        var w = el('span', null, t);
        li.appendChild(w);
        if (i === 0) {
          var m = el('span', 'pr-step-amt');
          m.appendChild(ctx.money(Math.max(0, amount)));
          li.appendChild(m);
        }
        ol.appendChild(li);
      });
      box.appendChild(ol);
      return box;
    }

    if (S.modal === 'receipt' && S.receipt) {
      var R = S.receipt;
      var rbox = el('div', 'pr-rcptbox');
      if (R.offline) rbox.appendChild(glyphText('pr-note', 'offline', T.offlineNote));
      var rls = kitLines(R.lines, R.discount);
      var rsum = pk.sum(rls, R.off);
      var method =
        R.method === 'cash'
          ? T.cashName
          : R.method === 'card'
            ? T.cardName
            : fill(T.splitName, { cash: ctx.moneyText(R.cash), card: ctx.moneyText(R.card) });
      var footText =
        (R.customer != null ? fill(T.earned, { n: ctx.num(R.earned), b: ctx.num(R.balance) }) + ' — ' : '') + T.thanks;
      rbox.appendChild(
        pk.receipt({
          store: T.store,
          number: ctx.num(R.no, { useGrouping: false }),
          when: String(ctx.date(new Date(2026, 11, 9))) + ' · ' + clock(R.time),
          by: T.cashier,
          lines: rls,
          sum: rsum,
          paid: R.paid,
          change: R.change,
          method: method,
          foot: footText
        })
      );
      var newKey = key(ctx.button(T.newSale), 'pr-new');
      newKey.setAttribute('data-autofocus', '');
      var startNew = function () {
        var wasOffline = S.receipt && S.receipt.offline;
        ctx.set({ modal: null, receipt: null, code: '', codeErr: null, added: null });
        if (wasOffline) toast('savedOffline');
        pk.focus('pr-code');
      };
      newKey.addEventListener('click', startNew);
      if (R.method !== 'cash') reader = { state: 'ok', text: T.stepApproved };
      overlay(
        pk.modal(rbox, {
          title: T.doneTitle,
          k: 'pr-rcpt',
          onClose: startNew,
          actions: [
            pk.key(T.print, {
              glyph: 'print',
              k: 'pr-print',
              run: function () {
                toast('printed');
              }
            }),
            newKey
          ]
        })
      );
    }

    if (S.toast) {
      var tt = S.toast;
      var text = tt.key === 'sent' ? plural(T.sent, tt.n || 0) : fill(T.toast[tt.key] || '', { label: tt.label || '' });
      screen.appendChild(pk.toast(text, { k: 'pr-toast', glyph: tt.key === 'wentOffline' ? 'offline' : 'check' }));
    }

    return pk.frame({ kind: 'counter', screen: screen, reader: reader, label: T.store });
  }

  var CSS = [
    // the top bar
    '.pr-screen .ps-bar-sub { overflow: hidden; text-overflow: ellipsis; }',
    '.pr-mark { flex: none; display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); font: 800 22px/1 var(--font-heading); }',
    '.pr-clock { font-size: 14px; color: var(--color-muted-text); white-space: nowrap; }',
    '.pr-screen .ps-bar .ps-key { min-block-size: 44px; padding-inline: 14px; }',
    '.pr-badge { min-inline-size: 24px; block-size: 24px; padding-inline: 7px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: 700 13px/24px var(--font-numerals); text-align: center; }',
    // the products and the code entry, side by side
    '.pr-work { flex: 1; min-block-size: 0; display: grid; grid-template-columns: minmax(0, 1fr) 284px; gap: 18px; }',
    '.pr-browse { min-inline-size: 0; min-block-size: 0; display: flex; flex-direction: column; gap: 12px; }',
    '.pr-find { position: relative; display: flex; align-items: center; flex: none; }',
    '.pr-find > .ps-glyph { position: absolute; inset-inline-start: 16px; color: var(--color-muted-text); pointer-events: none; }',
    '.pr-find .hw-input { inline-size: 100%; min-block-size: 52px; padding-inline-start: 48px; padding-inline-end: 56px; font-size: 16px; }',
    '.pr-find .ps-icon-key { position: absolute; inset-inline-end: 2px; }',
    '.pr-results { margin: 0; min-block-size: 0; font-size: 14px; color: var(--color-muted-text); }',
    '.pr-results:empty { display: none; }',
    '.pr-tiles { flex: 1; min-block-size: 0; overflow: auto; margin: -10px; padding: 10px; }',
    '.pr-screen .ps-tile { min-block-size: 150px; }',
    '.pr-screen .ps-tile-name { overflow-wrap: anywhere; }',
    '.pr-none { display: grid; justify-items: center; gap: 6px; padding: 40px 16px; text-align: center; color: var(--color-muted-text); }',
    '.pr-none .ps-glyph { inline-size: 36px; block-size: 36px; opacity: 0.6; }',
    '.pr-none strong { color: var(--color-on-surface); font-size: 17px; }',
    '.pr-entry { min-block-size: 0; overflow: auto; display: flex; flex-direction: column; gap: 10px; padding: 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-sm); }',
    '.pr-entry-title { display: flex; align-items: center; gap: 8px; margin: 0; font: 700 16px/1.3 var(--font-heading); }',
    '.pr-entry-title .ps-glyph { color: var(--color-accent-text); }',
    '.pr-code-row { display: flex; gap: 8px; }',
    '.pr-code { flex: 1; min-inline-size: 0; min-block-size: 56px; font: 600 19px var(--font-numerals); letter-spacing: 0.03em; }',
    '.pr-code::placeholder { font: 400 15px var(--font-body); letter-spacing: 0; }',
    '.pr-code[aria-invalid="true"], .pr-big-input[aria-invalid="true"] { border-color: var(--color-danger); box-shadow: 0 0 0 1px var(--color-danger); }',
    '.pr-scan { flex: none; inline-size: 56px; block-size: 56px; border: 1px solid var(--color-border); background: var(--color-background); }',
    '.pr-said { min-block-size: 40px; }',
    '.pr-hint { margin: 0; font-size: 13px; line-height: 1.5; color: var(--color-muted-text); }',
    '.pr-err, .pr-ok, .pr-note { display: flex; align-items: flex-start; gap: 6px; margin: 0; font-size: 14px; font-weight: 600; line-height: 1.45; }',
    '.pr-err { color: var(--color-danger); }',
    '.pr-err .ps-glyph, .pr-ok .ps-glyph, .pr-note .ps-glyph { inline-size: 18px; block-size: 18px; margin-block-start: 1px; }',
    '.pr-ok .ps-glyph { color: var(--color-success); }',
    '.pr-note { padding: 10px 12px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-surface)); }',
    '.pr-note .ps-glyph { color: var(--color-warning); }',
    '.pr-try { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin: 0; font-size: 12px; color: var(--color-muted-text); }',
    '.pr-try bdi { padding: 1px 6px; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: var(--color-on-surface); font-family: var(--font-numerals); }',
    '.pr-entry .ps-pad-key { min-block-size: 52px; }',
    '.pr-add { inline-size: 100%; flex: none; }',
    '.pr-keys { display: flex; flex-wrap: wrap; gap: 4px 12px; margin: 0; font-size: 12px; color: var(--color-muted-text); }',
    '.pr-keys kbd, .pr-kbd { display: inline-block; margin-inline-end: 4px; padding: 0 6px; border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); background: var(--color-background); color: var(--color-on-surface); font: 600 12px/18px var(--font-numerals); }',
    // the order
    '.pr-head { flex: none; display: grid; gap: 10px; padding: 14px 16px 12px; border-block-end: 1px solid var(--color-border); }',
    '.pr-head-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }',
    '.pr-title { margin: 0; font: 700 19px/1.3 var(--font-heading); }',
    '.pr-count { font-size: 14px; color: var(--color-muted-text); white-space: nowrap; }',
    '.pr-cust-key { inline-size: 100%; min-block-size: 48px; justify-content: flex-start; border-style: dashed; }',
    '.pr-cust { display: flex; align-items: center; gap: 10px; padding-block: 4px; padding-inline: 12px 4px; border: 1px solid color-mix(in srgb, var(--color-primary) 35%, transparent); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }',
    '.pr-cust > .ps-glyph { color: var(--color-accent-text); }',
    '.pr-cust-words { flex: 1; min-inline-size: 0; display: grid; }',
    '.pr-cust-words strong { overflow-wrap: anywhere; }',
    '.pr-cust-pts { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: var(--color-muted-text); }',
    '.pr-cust-pts .ps-glyph { inline-size: 15px; block-size: 15px; color: var(--color-warning); }',
    '.pr-screen .ps-side > * { flex: none; }',
    '.pr-screen .ps-side > .ps-lines, .pr-screen .ps-side > .ps-empty { flex: 1; min-block-size: 0; }',
    '.pr-screen .ps-line-name { overflow-wrap: anywhere; }',
    '.pr-foot { display: grid; gap: 10px; padding: 0 16px 16px; }',
    '.pr-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }',
    '.pr-actions .ps-key { min-block-size: 48px; padding-inline: 10px; }',
    '.pr-pay { inline-size: 100%; min-block-size: 60px; display: inline-flex; align-items: center; justify-content: center; gap: 10px; font-size: 18px; font-weight: 700; }',
    '.pr-pay .pr-kbd { margin: 0; background: transparent; color: inherit; border-color: currentColor; opacity: 0.75; }',
    // the dialogs
    '.pr-muted { color: var(--color-muted-text); font-size: 14px; }',
    '.pr-label { font-size: 14px; font-weight: 600; color: var(--color-muted-text); }',
    '.pr-field { display: grid; gap: 6px; }',
    '.pr-big-input { inline-size: 100%; min-block-size: 56px; font: 700 22px var(--font-numerals); letter-spacing: 0.02em; }',
    '.pr-rows, .pr-change { display: grid; gap: 6px; margin: 0; }',
    '.pr-rows > div, .pr-change > div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }',
    '.pr-rows dt, .pr-rows dd, .pr-change dt, .pr-change dd { margin: 0; }',
    '.pr-rows dd, .pr-change dd { font-family: var(--font-numerals); font-weight: 600; }',
    '.pr-rows-big { font-size: 20px; font-weight: 700; }',
    '.pr-scale { display: grid; justify-items: center; gap: 8px; padding: 22px 16px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 90%, var(--color-background)); color: var(--color-background); }',
    '.pr-scale-read { font: 800 52px/1.1 var(--font-numerals); letter-spacing: 0.02em; }',
    '.pr-scale-state { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; }',
    '.pr-dot { inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--color-warning); animation: pr-pulse 0.8s ease-in-out infinite; }',
    '.pr-scale--ok .pr-dot { background: var(--color-success); animation: none; }',
    '@keyframes pr-pulse { 50% { opacity: 0.3; } }',
    '.pr-weigh, .pr-custbox, .pr-holdbox, .pr-heldbox, .pr-discbox, .pr-rcptbox { display: grid; gap: 14px; }',
    '.pr-custres:empty { display: none; }',
    '.pr-member { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid color-mix(in srgb, var(--color-primary) 35%, transparent); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }',
    '.pr-avatar { flex: none; display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); font: 700 18px var(--font-heading); }',
    '.pr-member-words { flex: 1; min-inline-size: 0; display: grid; gap: 2px; }',
    '.pr-member-pts { display: grid; justify-items: end; text-align: end; }',
    '.pr-member-pts strong { font: 800 24px/1.1 var(--font-numerals); color: var(--color-accent-text); }',
    '.pr-custbox .ps-pad-key { min-block-size: 50px; }',
    '.pr-holdsum { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 12px; margin: 0; padding: 12px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.pr-holdsum span { flex: 1; color: var(--color-muted-text); }',
    '.pr-held-list { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }',
    '.pr-held-row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.pr-held-words { flex: 1; min-inline-size: 0; display: grid; gap: 2px; }',
    '.pr-held-words strong { overflow-wrap: anywhere; }',
    '.pr-seg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.pr-seg-key { min-block-size: 48px; padding-inline: 10px; border: 0; border-radius: var(--radius-sm); background: transparent; font-weight: 600; overflow-wrap: anywhere; }',
    '.pr-seg-key[aria-checked="true"] { background: var(--color-surface); box-shadow: var(--shadow-sm); color: var(--color-accent-text); }',
    '.pr-seg-key:disabled { opacity: 0.45; }',
    '.pr-chips { display: flex; flex-wrap: wrap; gap: 8px; }',
    '.pr-chip { min-block-size: 44px; min-inline-size: 64px; padding-inline: 14px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); font: 600 15px var(--font-numerals); }',
    '.pr-chip[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); color: var(--color-accent-text); }',
    '.pr-preview { margin: 0; font-weight: 600; }',
    '.pr-preview:empty { display: none; }',
    '.pr-paybox { display: grid; gap: 14px; }',
    '.pr-due { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 14px; padding: 12px 16px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }',
    '.pr-due > span:first-child { color: var(--color-muted-text); font-weight: 600; }',
    '.pr-due-amt { font: 800 30px/1.1 var(--font-numerals); }',
    '.pr-due-who { display: inline-flex; align-items: center; gap: 6px; margin-inline-start: auto; font-size: 14px; color: var(--color-muted-text); }',
    '.pr-paygrid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 300px); gap: 18px; align-items: start; }',
    '.pr-paygrid--one { grid-template-columns: minmax(0, 1fr); }',
    '.pr-paycol { display: grid; gap: 12px; min-inline-size: 0; }',
    '.pr-change { padding: 12px 14px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-surface)); font-size: 17px; font-weight: 700; }',
    '.pr-change--ok { background: color-mix(in srgb, var(--color-success) 14%, var(--color-surface)); }',
    '.pr-change dd { font-size: 24px; font-weight: 800; }',
    '.pr-steps { display: grid; gap: 10px; }',
    '.pr-steps-list { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }',
    '.pr-step { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-muted-text); }',
    '.pr-step--now { border-color: var(--color-warning); color: var(--color-on-surface); font-weight: 700; background: color-mix(in srgb, var(--color-warning) 10%, var(--color-surface)); }',
    '.pr-step--done { color: var(--color-on-surface); }',
    '.pr-step--done .ps-glyph { color: var(--color-success); }',
    '.pr-step-amt { margin-inline-start: auto; font-family: var(--font-numerals); font-weight: 700; color: var(--color-on-surface); }',
    '.pr-rcptbox { justify-items: stretch; }',
    '.pr-paycol .pr-steps .pr-hint { display: none; }',
    '@media (prefers-reduced-motion: reduce) { .pr-dot { animation: none; } }',
    // a narrow window: one column, the code entry under the tiles
    '@container dv-screen (max-width: 760px) { .ps-screen.pr-screen:not(.ps-screen--kiosk) { grid-template-rows: auto minmax(0, 1fr) minmax(0, 46%); } .pr-screen .ps-side { max-block-size: none; overflow: auto; } .pr-screen .ps-side > .ps-lines { flex: none; overflow: visible; } .pr-foot { position: sticky; inset-block-end: 0; padding-block-start: 10px; background: var(--color-surface); } .pr-work { flex: none; grid-template-columns: minmax(0, 1fr); } .pr-tiles { flex: none; overflow: visible; margin: 0; padding: 8px 0 0; } .pr-entry { overflow: visible; } .pr-clock { display: none; } .pr-screen .ps-bar { flex-wrap: wrap; row-gap: 8px; } .pr-screen .ps-bar-end { flex-wrap: wrap; } .pr-paygrid { grid-template-columns: minmax(0, 1fr); } .pr-scale-read { font-size: 40px; } .pr-screen .ps-tile { min-block-size: 132px; } }'
  ].join('\n');

  H.scenes['pos-retail'] = {
    css: CSS, // the point of sale kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'pos'
  };
})(typeof self !== 'undefined' ? self : this);

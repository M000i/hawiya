/*
 * Preview scene «wallet»: a digital wallet and bank in an iPhone (owner's request, 2026-11-30: «every project type at
 * least five examples», «the phone close to an iPhone in shape», «an experience close to 100%»).
 * Browser: window.Hawiya.scenes.wallet.
 *
 * One iPhone (ctx.app.frame, scenes/devices.js) holding «Waha», a Saudi wallet app drawn as an iOS 26 app: large titles
 * under glass round keys, the floating glass tab bar, inset grouped lists, sheets that rise with a grabber (a pull
 * down on it closes them), iOS alerts, notification banners, a face scan that confirms (a short scan, then a check),
 * and screens that push and pop with a back key. Every overlay lives in the phone's own screen.
 *   Home      the greeting, the balance (the eye hides it), the cards: a deck that moves with a swipe, the arrow keys
 *             or its dots, and a card turns over to show its number (hidden until «Show») and dates; send, request,
 *             top up and bills; the latest moves grouped by day; the month's spending in a ring (the identity's card
 *             and button).
 *   Send      a contact (a search, the recent ones) → the amount on the app's own number pad (it formats as it is
 *             typed; the balance, the transfer limit, the minimum and two decimals are checked) → a note and the
 *             purpose → the review → the face scan → «Sent», the receipt sheet and its share sheet. The balance counts
 *             down, the move tops the list and a banner says so.
 *   Cards     the card in large, freeze (a switch and a key: frost covers the card), online, tap to pay and abroad
 *             switches, two daily limits on sliders, the PIN after an alert and a face scan (it hides by itself), and
 *             adding the card to the phone's wallet (three steps in a sheet).
 *   Activity  a search, chips (income, spending, transfers), the month's totals, the moves by day; a move pushes its
 *             details: the place on a map drawn in CSS, the card, the reference, the receipt of a transfer, splitting
 *             it with friends and reporting a problem (sheets).
 *   Profile   switches (notifications, face scan, hiding the balance, sign-in alerts), the language and the look
 *             (pushed lists that switch the example's language and mode), signing out after an alert: a locked screen
 *             whose face scan opens Home again.
 *
 * It follows the identity's app shell (add-ons batch 6, part C: ctx.app, scenes/app-kit.js): the iPhone as above by
 * default («آيفون أصلي», today's look), a Material 3 app on Android (the top app bar, the navigation bar and the
 * floating «Send», bottom sheets, dialogs, snackbars, Material's switches and segments), or the identity's own look in
 * the iPhone (unified); its navigation, header, sheets (half, full, card), lists, swipe (Activity's moves: their
 * receipt, split and report, by a swipe or «⋯»), refresh (Home and Activity sync when pulled down, or from their
 * «Refresh» key) and haptics.
 *
 * The state, start(): Home, nothing pushed or open, the first card at the front.
 *   tab     0 Home, 1 Cards, 2 Activity, 3 Profile
 *   stack   screens pushed over the tab, the last on top: { to: 'notifs' | 'contacts' | 'amount' | 'note' | 'review' |
 *           'done' | 'tx' | 'lang' | 'look', id }, each with `from`, the data-k of the key that pushed it
 *   sheet   null | { kind: 'receipt' | 'share' | 'request' | 'topup' | 'bills' | 'wallet' | 'split' | 'report', id }
 *   alert   null | { kind: 'pin' | 'signout' };  auth  null | { kind, phase: 'scan' | 'ok' | 'busy' };  out  signed out
 *   card    the card in front (0–2), flip (its back shows), showNum (its number shows)
 *   balance, txs (the moves, newest first), send (the transfer being made: to, raw, note, purpose), cardSet (per card:
 *           frozen, online, tap, abroad, limits), and the rest of what the user did; fx: what the next drawing
 *           animates once (a push, a sheet rising, the deck moving…), so a redraw for a key press or a new identity does
 *           not play it again.
 * The tool shows the "approximate" label next to the scene keys (device: 'phone'). Sample content in both preview
 * languages, text-only DOM, logical properties, only the identity's CSS variables (the card chip and the frost mix
 * them; the white switch knob is the kit's hardware).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';
  var scrolls = {}; // data-scroll → where the user left it, for a screen that comes back
  var dragAt = 0; // when a swipe ended: the click that follows it is not a tap
  var counting = 0; // the balance counter's frame

  var TEXT = {
    ar: {
      app: 'واحة',
      tabs: ['الرئيسية', 'البطاقات', 'العمليات', 'حسابي'],
      tabsLabel: 'أقسام التطبيق',
      back: 'رجوع',
      close: 'إغلاق',
      now: 'الآن',
      comma: '، ',
      hello: ['صباح الخير، {name}', 'نورة', 'ن', 'نورة القحطاني'],
      me: 'حسابي',
      bell: 'الإشعارات',
      balance: ['الرصيد المتاح', 'الحساب الجاري •••• {n}', 'إخفاء الرصيد', 'الرصيد مخفي'],
      cards: {
        label: 'بطاقاتك',
        kind: 'عرض متتابع',
        slideKind: 'بطاقة',
        slide: 'البطاقة {n} من {total}',
        items: [
          ['بطاقة الحساب', 'الحساب', 'خصم مباشر'],
          ['البطاقة البلاتينية', 'البلاتينية', 'ائتمانية'],
          ['بطاقة التسوق', 'التسوق', 'افتراضية']
        ],
        holder: 'NOURA ALQAHTANI',
        front: '{name}، تنتهي بـ {n}. اضغط لترى تفاصيلها',
        turn: 'اقلب البطاقة إلى وجهها',
        number: 'رقم البطاقة',
        show: 'أظهر الرقم',
        expiry: 'تنتهي في',
        cvv: 'رمز التحقق',
        frozen: 'مجمّدة'
      },
      actions: ['تحويل', 'طلب مبلغ', 'شحن', 'الفواتير'],
      recent: 'آخر العمليات',
      all: 'عرض الكل',
      spend: {
        title: 'مصروف نوفمبر',
        of: 'من ميزانية {money}',
        see: 'اعرض مصروفاتك',
        others: 'أخرى'
      },
      cats: ['بقالة', 'مطاعم ومقاهي', 'مواصلات', 'فواتير', 'تسوق', 'تحويلات', 'دخل', 'شحن'],
      days: ['اليوم', 'أمس'],
      time: ['{h}:{m} ص', '{h}:{m} م'],
      sub: '{cat} · {time}',
      to: 'تحويل إلى {name}',
      from: 'تحويل من {name}',
      txs: [
        ['قهوة المساء', 'حي الملقا، الرياض'],
        ['محطة وقود الشمال', 'طريق أبي بكر الصديق، الرياض'],
        ['أسواق الياسمين', 'حي الياسمين، الرياض'],
        ['', ''],
        ['فاتورة الكهرباء', 'سداد إلكتروني'],
        ['راتب نوفمبر', 'شركة الأفق للتقنية'],
        ['مطعم ورق عنب', 'حي السليمانية، الرياض'],
        ['متجر الإلكترونيات', 'شراء عبر الإنترنت'],
        ['', ''],
        ['تطبيق التوصيل', 'طلب عشاء'],
        ['فاتورة الجوال', 'سداد إلكتروني']
      ],
      contacts: [
        ['فيصل الحربي', 'ف', 'واحة'],
        ['ريم الشمري', 'ر', 'بنك المدينة'],
        ['عبدالله السبيعي', 'ع', 'واحة'],
        ['لمى الزهراني', 'ل', 'مصرف الوادي'],
        ['خالد المطيري', 'خ', 'بنك المدينة'],
        ['سلمان العنزي', 'س', 'واحة']
      ],
      send: {
        title: 'تحويل',
        search: 'ابحث بالاسم',
        clear: 'امسح البحث',
        recent: 'حوّلت لهم مؤخرًا',
        all: 'جهات الاتصال',
        none: ['لا أحد بهذا الاسم', 'تأكّد من الاسم أو جرّب اسمًا آخر.'],
        sub: '{bank} · ينتهي بـ {n}',
        amount: 'المبلغ',
        to: 'إلى {name}',
        available: 'المتاح {money}',
        keys: ['امسح آخر رقم', 'فاصلة عشرية'],
        pad: 'لوحة الأرقام',
        errors: [
          'المبلغ أكبر من رصيدك المتاح.',
          'الحد الأعلى للتحويل الواحد {money}.',
          'أقل مبلغ للتحويل {money}.',
          'خانتان فقط بعد الفاصلة.',
          'المبلغ أطول من المسموح.'
        ],
        next: 'التالي',
        note: 'ملاحظة',
        noteLabel: 'ملاحظة للمستلم (اختيارية)',
        notePh: 'مثل: حصتي من العشاء',
        noteChips: ['عشاء', 'إيجار', 'هدية', 'سداد دين'],
        count: '{n} من {max}',
        purpose: 'الغرض من التحويل',
        purposes: ['مصاريف شخصية', 'دعم عائلي', 'سداد دين', 'هدية'],
        review: 'مراجعة التحويل',
        rows: ['من', 'إلى', 'الغرض', 'الملاحظة', 'الرسوم', 'يصل'],
        account: 'الحساب الجاري •••• {n}',
        noNote: 'بلا ملاحظة',
        free: 'مجانًا',
        instant: 'فورًا',
        confirm: ['أكّد بالتعرّف على الوجه', 'أكّد التحويل'],
        done: 'تم التحويل',
        doneText: 'وصل المبلغ إلى {name}.',
        receipt: 'عرض الإيصال',
        finish: 'تم'
      },
      auth: ['التعرّف على الوجه', 'تم التحقق', 'انظر إلى الشاشة…', 'لحظة…'],
      receipt: {
        title: 'إيصال التحويل',
        status: 'مكتمل',
        rows: ['رقم العملية', 'التاريخ', 'من', 'إلى', 'الغرض', 'الملاحظة', 'الرسوم'],
        date: '{day}، {time}',
        share: 'شارك الإيصال',
        shareTitle: 'مشاركة الإيصال',
        ways: ['الرسائل', 'البريد', 'نسخ النص', 'حفظ في الملفات'],
        cancel: 'إلغاء'
      },
      request: {
        title: 'طلب مبلغ',
        who: 'ممّن تطلب؟',
        amount: 'المبلغ بالريال',
        ph: 'مثل: {n}',
        note: 'يصله إشعار بطلبك، ويدفع بضغطة واحدة.',
        send: 'أرسل الطلب',
        errors: ['اختر الشخص أولًا.', 'اكتب مبلغًا من {a} إلى {b}.']
      },
      topup: {
        title: 'شحن المحفظة',
        amount: 'المبلغ',
        from: 'من',
        sources: [
          ['بطاقة بنكية', 'تنتهي بـ {n}'],
          ['تحويل من بنك آخر', 'برقم الآيبان، خلال دقائق']
        ],
        go: 'اشحن {money}',
        name: 'شحن المحفظة',
        note: 'بلا رسوم شحن.'
      },
      bills: {
        title: 'الفواتير',
        pick: 'اختر ما تريد دفعه',
        due: 'تستحق في {date}',
        paid: 'مدفوعة',
        items: ['فاتورة المياه', 'الإنترنت المنزلي', 'مخالفة مرورية'],
        pay: 'ادفع {money}',
        none: 'اختر فاتورة',
        allPaid: ['لا فواتير مستحقة', 'دفعت كل فواتيرك، وسننبّهك حين تصدر فاتورة جديدة.']
      },
      notifs: {
        title: 'الإشعارات',
        items: [
          ['وصل راتبك', 'أُضيف {money} إلى حسابك الجاري.', 'الخميس'],
          ['دفعت بالبطاقة البلاتينية', '{money} في أسواق الياسمين.', 'أمس'],
          ['فاتورة المياه', 'تستحق في {date}. ادفعها من الفواتير.', 'أمس'],
          ['كشف حسابك جاهز', 'يصل كشف نوفمبر إلى بريدك اليوم.', 'الأربعاء']
        ]
      },
      cardsTab: {
        title: 'البطاقات',
        pick: 'اختر البطاقة',
        credit: 'المتاح {a} من {b}',
        quick: ['تجميد', 'الرقم السري', 'إلى المحفظة'],
        controls: 'التحكم بالبطاقة',
        freeze: ['تجميد البطاقة', 'يوقف كل المدفوعات حتى تلغيه'],
        online: ['المشتريات عبر الإنترنت', 'المتاجر والتطبيقات'],
        tap: ['الدفع بالتقريب', 'في المتاجر والصرافات'],
        abroad: ['الاستخدام خارج المملكة', 'المشتريات والسحب'],
        frozenFoot: 'البطاقة مجمّدة: لن تمر أي عملية حتى تلغي التجميد.',
        openFoot: 'تسري التغييرات على هذه البطاقة فورًا.',
        limits: 'الحدود اليومية',
        limitRows: ['المشتريات', 'السحب من الصراف'],
        limitFoot: 'حرّك المؤشر لتغيير الحد.',
        more: 'المزيد',
        pin: 'أظهر الرقم السري',
        pinLabel: 'الرقم السري',
        pinHides: 'يختفي بعد {n} ث',
        pinAlert: ['إظهار الرقم السري؟', 'تأكّد أن أحدًا لا يرى شاشتك. يختفي الرقم بعد {n} ثوانٍ.', 'أظهره', 'إلغاء'],
        wallet: ['أضف إلى محفظة الجوال', 'في محفظة الجوال']
      },
      wallet: {
        title: 'محفظة الجوال',
        steps: [
          ['ادفع بجوالك', 'أضف {card} إلى محفظة جوالك، وادفع بلمسة في كل متجر يقبل الدفع بالتقريب.', 'متابعة'],
          ['نضيف البطاقة…', 'نتحقق منها مع البنك، لحظات فقط.', 'انتظر'],
          ['البطاقة جاهزة', 'أصبحت {card} في محفظة جوالك. قرّب جوالك من الجهاز لتدفع.', 'تم']
        ]
      },
      activity: {
        title: 'العمليات',
        search: 'ابحث في العمليات',
        clear: 'امسح البحث',
        filter: 'تصفية العمليات',
        chips: ['الكل', 'الوارد', 'المصروفات', 'التحويلات'],
        in: 'الوارد في نوفمبر',
        out: 'الصادر في نوفمبر',
        empty: ['لا توجد عمليات', 'غيّر البحث أو التصفية.']
      },
      tx: {
        title: 'تفاصيل العملية',
        status: 'مكتملة',
        rows: ['الفئة', 'البطاقة', 'الحساب', 'طريقة الدفع', 'رقم العملية', 'الملاحظة'],
        methods: ['دفع بالتقريب', 'شراء عبر الإنترنت', 'تحويل فوري', 'إيداع'],
        map: 'خريطة موقع {name}',
        actions: 'إجراءات',
        receipt: 'عرض الإيصال',
        split: 'قسّم المبلغ مع أصدقائك',
        splitDone: 'قُسّم المبلغ: {money} على كل شخص',
        report: 'أبلغ عن مشكلة',
        reported: 'بلاغ مفتوح رقم {n}',
        swipe: ['الإيصال', 'تقسيم', 'إبلاغ']
      },
      split: {
        title: 'تقسيم المبلغ',
        total: 'المبلغ {money}',
        with: 'مع من تقسمه؟',
        each: 'نصيب كل شخص {money}، ونصيبك مثلهم.',
        pickFirst: 'اختر شخصًا واحدًا على الأقل.',
        send: 'أرسل الطلبات'
      },
      report: {
        title: 'الإبلاغ عن مشكلة',
        ask: 'ما المشكلة؟',
        reasons: ['لا أعرف هذه العملية', 'خُصم المبلغ مرتين', 'المبلغ غير صحيح', 'لم أستلم ما دفعت ثمنه'],
        more: 'تفاصيل إضافية (اختيارية)',
        ph: 'اكتب ما حدث باختصار',
        send: 'أرسل البلاغ',
        sending: 'جارٍ الإرسال…',
        need: 'اختر سبب المشكلة.'
      },
      profile: {
        title: 'حسابي',
        verified: 'حساب موثّق',
        groups: ['الإشعارات', 'التفضيلات', 'الأمان'],
        notif: [
          ['الإشعارات الفورية', 'عند كل عملية على حسابك'],
          ['تنبيهات المصروف', 'حين تقترب من ميزانيتك'],
          ['العروض والأخبار', 'مرة في الشهر على الأكثر']
        ],
        lang: 'اللغة',
        langs: ['العربية', 'English'],
        look: 'المظهر',
        looks: ['تلقائي', 'فاتح', 'داكن'],
        lookFoot: 'التلقائي يتبع إعداد جوالك.',
        security: [
          ['الدخول بالتعرّف على الوجه', 'ويؤكّد التحويلات والمدفوعات'],
          ['إخفاء الرصيد في الرئيسية', 'يظهر بضغطة على العين'],
          ['تنبيه عند كل دخول', 'إذا دخل أحد حسابك من جهاز آخر']
        ],
        signOut: 'تسجيل الخروج',
        outAlert: ['تسجيل الخروج؟', 'ستحتاج إلى التعرّف على الوجه لتعود إلى حسابك.', 'سجّل الخروج', 'إلغاء'],
        version: '{app} · الإصدار {n}'
      },
      out: {
        hello: 'أهلًا بعودتك يا {name}',
        text: 'سجّلت خروجك، وحسابك في أمان.',
        signIn: ['ادخل بالتعرّف على الوجه', 'ادخل إلى حسابك']
      },
      banner: {
        sent: 'حوّلت {money} إلى {name}.',
        requested: 'أرسلت طلب {money} إلى {name}.',
        topup: 'أُضيف {money} إلى رصيدك.',
        paid: 'دفعت {money} من فواتيرك.',
        frozen: 'جمّدت {card}، فلن تمر أي عملية بها.',
        unfrozen: 'ألغيت تجميد {card}.',
        wallet: 'أصبحت {card} في محفظة جوالك.',
        limits: 'حُفظت الحدود اليومية: {card}.',
        shared: ['أُرسل الإيصال في الرسائل.', 'أُرسل الإيصال بالبريد.', 'نُسخ نص الإيصال.', 'حُفظ الإيصال في الملفات.'],
        split: 'أرسلت طلب {money} إلى كل شخص.',
        report: 'استلمنا بلاغك رقم {n}، وسنرد خلال يوم عمل.',
        welcome: 'أهلًا بعودتك يا {name}.',
        out: 'سجّلت خروجك بأمان.',
        synced: 'رصيدك وعملياتك محدّثة.'
      }
    },
    en: {
      app: 'Waha',
      tabs: ['Home', 'Cards', 'Activity', 'Profile'],
      tabsLabel: 'App sections',
      back: 'Back',
      close: 'Close',
      now: 'now',
      comma: ', ',
      hello: ['Good morning, {name}', 'Noura', 'N', 'Noura Alqahtani'],
      me: 'Profile',
      bell: 'Notifications',
      balance: ['Available balance', 'Current account •••• {n}', 'Hide balance', 'Balance hidden'],
      cards: {
        label: 'Your cards',
        kind: 'carousel',
        slideKind: 'card',
        slide: 'Card {n} of {total}',
        items: [
          ['Account card', 'Account', 'Debit'],
          ['Platinum card', 'Platinum', 'Credit'],
          ['Shopping card', 'Shopping', 'Virtual']
        ],
        holder: 'NOURA ALQAHTANI',
        front: '{name}, ending {n}. Press to see its details',
        turn: 'Turn the card to its front',
        number: 'Card number',
        show: 'Show number',
        expiry: 'Expires',
        cvv: 'Security code',
        frozen: 'Frozen'
      },
      actions: ['Send', 'Request', 'Top up', 'Bills'],
      recent: 'Recent activity',
      all: 'See all',
      spend: {
        title: 'November spending',
        of: 'of a {money} budget',
        see: 'See your spending',
        others: 'Other'
      },
      cats: ['Groceries', 'Dining', 'Transport', 'Bills', 'Shopping', 'Transfers', 'Income', 'Top-up'],
      days: ['Today', 'Yesterday'],
      time: ['{h}:{m} AM', '{h}:{m} PM'],
      sub: '{cat} · {time}',
      to: 'To {name}',
      from: 'From {name}',
      txs: [
        ['Evening Coffee', 'Al Malqa, Riyadh'],
        ['North Fuel Station', 'Abu Bakr Road, Riyadh'],
        ['Yasmin Market', 'Al Yasmin, Riyadh'],
        ['', ''],
        ['Electricity bill', 'Online payment'],
        ['November salary', 'Horizon Tech Co.'],
        ['Waraq Enab Restaurant', 'As Sulimaniyah, Riyadh'],
        ['Electronics Store', 'Online purchase'],
        ['', ''],
        ['Delivery app', 'Dinner order'],
        ['Mobile bill', 'Online payment']
      ],
      contacts: [
        ['Faisal Alharbi', 'F', 'Waha'],
        ['Reem Alshammari', 'R', 'City Bank'],
        ['Abdullah Alsubaie', 'A', 'Waha'],
        ['Lama Alzahrani', 'L', 'Wadi Bank'],
        ['Khalid Almutairi', 'K', 'City Bank'],
        ['Salman Alanazi', 'S', 'Waha']
      ],
      send: {
        title: 'Send money',
        search: 'Search by name',
        clear: 'Clear the search',
        recent: 'Sent to recently',
        all: 'Contacts',
        none: ['Nobody by that name', 'Check the name or try another.'],
        sub: '{bank} · ending {n}',
        amount: 'Amount',
        to: 'To {name}',
        available: '{money} available',
        keys: ['Delete the last digit', 'Decimal point'],
        pad: 'Number pad',
        errors: [
          'That is more than your available balance.',
          'The most you can send at once is {money}.',
          'The least you can send is {money}.',
          'Only two digits after the point.',
          'That amount is too long.'
        ],
        next: 'Next',
        note: 'Note',
        noteLabel: 'A note for the recipient (optional)',
        notePh: 'e.g. My share of dinner',
        noteChips: ['Dinner', 'Rent', 'Gift', 'Paying back'],
        count: '{n} of {max}',
        purpose: 'Purpose of the transfer',
        purposes: ['Personal expenses', 'Family support', 'Paying a debt', 'Gift'],
        review: 'Review',
        rows: ['From', 'To', 'Purpose', 'Note', 'Fee', 'Arrives'],
        account: 'Current account •••• {n}',
        noNote: 'No note',
        free: 'Free',
        instant: 'Instantly',
        confirm: ['Confirm with face scan', 'Confirm transfer'],
        done: 'Sent',
        doneText: 'The money reached {name}.',
        receipt: 'View receipt',
        finish: 'Done'
      },
      auth: ['Face scan', 'Verified', 'Look at the screen…', 'One moment…'],
      receipt: {
        title: 'Transfer receipt',
        status: 'Completed',
        rows: ['Reference', 'Date', 'From', 'To', 'Purpose', 'Note', 'Fee'],
        date: '{day}, {time}',
        share: 'Share receipt',
        shareTitle: 'Share the receipt',
        ways: ['Messages', 'Mail', 'Copy text', 'Save to Files'],
        cancel: 'Cancel'
      },
      request: {
        title: 'Request money',
        who: 'Who are you asking?',
        amount: 'Amount in SAR',
        ph: 'e.g. {n}',
        note: 'They get a notification and pay with one tap.',
        send: 'Send request',
        errors: ['Choose someone first.', 'Enter an amount from {a} to {b}.']
      },
      topup: {
        title: 'Top up',
        amount: 'Amount',
        from: 'From',
        sources: [
          ['Bank card', 'ending {n}'],
          ['Transfer from another bank', 'By IBAN, within minutes']
        ],
        go: 'Top up {money}',
        name: 'Wallet top-up',
        note: 'No top-up fees.'
      },
      bills: {
        title: 'Bills',
        pick: 'Choose what to pay',
        due: 'Due {date}',
        paid: 'Paid',
        items: ['Water bill', 'Home internet', 'Traffic fine'],
        pay: 'Pay {money}',
        none: 'Choose a bill',
        allPaid: ['No bills due', 'You paid every bill. We will tell you when a new one arrives.']
      },
      notifs: {
        title: 'Notifications',
        items: [
          ['Your salary arrived', '{money} was added to your current account.', 'Thursday'],
          ['Paid with your Platinum card', '{money} at Yasmin Market.', 'Yesterday'],
          ['Water bill', 'Due {date}. Pay it from Bills.', 'Yesterday'],
          ['Your statement is ready', 'November’s statement reaches your email today.', 'Wednesday']
        ]
      },
      cardsTab: {
        title: 'Cards',
        pick: 'Choose a card',
        credit: '{a} of {b} available',
        quick: ['Freeze', 'PIN', 'To wallet'],
        controls: 'Card controls',
        freeze: ['Freeze card', 'Stops every payment until you unfreeze it'],
        online: ['Online purchases', 'Stores and apps'],
        tap: ['Tap to pay', 'In stores and at ATMs'],
        abroad: ['Use outside Saudi Arabia', 'Purchases and withdrawals'],
        frozenFoot: 'The card is frozen: nothing goes through until you unfreeze it.',
        openFoot: 'Changes apply to this card at once.',
        limits: 'Daily limits',
        limitRows: ['Purchases', 'ATM withdrawals'],
        limitFoot: 'Slide to change a limit.',
        more: 'More',
        pin: 'Show PIN',
        pinLabel: 'PIN',
        pinHides: 'Hides in {n}s',
        pinAlert: [
          'Show your PIN?',
          'Make sure nobody can see your screen. It hides again after {n} seconds.',
          'Show',
          'Cancel'
        ],
        wallet: ['Add to phone wallet', 'In phone wallet']
      },
      wallet: {
        title: 'Phone wallet',
        steps: [
          [
            'Pay with your phone',
            'Add {card} to your phone’s wallet and pay with a touch wherever tap to pay works.',
            'Continue'
          ],
          ['Adding the card…', 'Checking it with the bank. A moment.', 'Please wait'],
          ['Your card is ready', '{card} is in your phone’s wallet. Hold your phone near the reader to pay.', 'Done']
        ]
      },
      activity: {
        title: 'Activity',
        search: 'Search activity',
        clear: 'Clear the search',
        filter: 'Filter activity',
        chips: ['All', 'Income', 'Spending', 'Transfers'],
        in: 'In, November',
        out: 'Out, November',
        empty: ['No activity here', 'Change the search or the filter.']
      },
      tx: {
        title: 'Transaction',
        status: 'Completed',
        rows: ['Category', 'Card', 'Account', 'Method', 'Reference', 'Note'],
        methods: ['Tap to pay', 'Online purchase', 'Instant transfer', 'Deposit'],
        map: 'Map of {name}',
        actions: 'Actions',
        receipt: 'View receipt',
        split: 'Split with friends',
        splitDone: 'Split: {money} each',
        report: 'Report a problem',
        reported: 'Open report no. {n}',
        swipe: ['Receipt', 'Split', 'Report']
      },
      split: {
        title: 'Split the bill',
        total: 'Total {money}',
        with: 'Split it with',
        each: 'Each person pays {money}, and so do you.',
        pickFirst: 'Choose at least one person.',
        send: 'Send requests'
      },
      report: {
        title: 'Report a problem',
        ask: 'What went wrong?',
        reasons: ['I don’t recognize it', 'I was charged twice', 'The amount is wrong', 'I didn’t get what I paid for'],
        more: 'More details (optional)',
        ph: 'Tell us briefly what happened',
        send: 'Send report',
        sending: 'Sending…',
        need: 'Choose what went wrong.'
      },
      profile: {
        title: 'Profile',
        verified: 'Verified account',
        groups: ['Notifications', 'Preferences', 'Security'],
        notif: [
          ['Push notifications', 'For every move on your account'],
          ['Spending alerts', 'When you near your budget'],
          ['Offers and news', 'At most once a month']
        ],
        lang: 'Language',
        langs: ['Arabic', 'English'],
        look: 'Appearance',
        looks: ['Automatic', 'Light', 'Dark'],
        lookFoot: 'Automatic follows your phone’s setting.',
        security: [
          ['Sign in with face scan', 'Also confirms transfers and payments'],
          ['Hide balance on Home', 'Tap the eye to see it'],
          ['Alert on every sign-in', 'If someone signs in from another device']
        ],
        signOut: 'Sign out',
        outAlert: ['Sign out?', 'You will need a face scan to get back in.', 'Sign out', 'Cancel'],
        version: '{app} · version {n}'
      },
      out: {
        hello: 'Welcome back, {name}',
        text: 'You are signed out, and your account is safe.',
        signIn: ['Sign in with face scan', 'Sign in']
      },
      banner: {
        sent: 'You sent {money} to {name}.',
        requested: 'You asked {name} for {money}.',
        topup: '{money} was added to your balance.',
        paid: 'You paid {money} in bills.',
        frozen: '{card} is frozen: nothing will go through.',
        unfrozen: '{card} is unfrozen.',
        wallet: '{card} is in your phone’s wallet.',
        limits: 'Daily limits saved: {card}.',
        shared: [
          'Receipt sent in Messages.',
          'Receipt sent by mail.',
          'Receipt text copied.',
          'Receipt saved to Files.'
        ],
        split: 'You asked each person for {money}.',
        report: 'We got report no. {n} and will reply within a working day.',
        welcome: 'Welcome back, {name}.',
        out: 'You signed out safely.',
        synced: 'Your balance and moves are up to date.'
      }
    }
  };

  /* ---------------------------------------------------------------- the numbers (no language in them) */

  var BALANCE = 18450.75;
  var ACCOUNT = 4821; // the current account's last digits
  var LIMIT = 10000; // the most one transfer sends
  var BUDGET = 7000;
  var QUICK = [50, 100, 250, 500];
  var TOPUP = [100, 250, 500, 1000];
  var NOTE_MAX = 60;
  var PIN_SECONDS = 10;
  var PHONE = '0550004417'; // the user's mobile, shown with its middle digits hidden (only 55 and 4417 are real)
  // The sample's calendar: today is Saturday 29 November 2025 (the weekdays the moves were written with). Days 0 and
  // 1 are «today» and «yesterday» (T.days); the older ones are dates in November.
  var YEAR = 2025;
  var DAY_DATES = [29, 28, 27, 26];
  var VERSION = 4.2;
  var TOPUP_CARD = 1188;
  var REQUEST_PH = 150;
  // The cards: number groups, expiry (month, year), security code, PIN, face, credit (limit, used).
  var CARDS = [
    { num: [4580, 1123, 9076, 4821], exp: [9, 29], cvv: 318, pin: [4, 0, 7, 2], face: 'primary', credit: null },
    { num: [5312, 7704, 2289, 7730], exp: [3, 30], cvv: 642, pin: [9, 1, 5, 8], face: 'night', credit: [15000, 3240] },
    { num: [4190, 6625, 3018, 1906], exp: [11, 27], cvv: 905, pin: [2, 6, 3, 1], face: 'secondary', credit: null }
  ];
  var LIMITS = [
    [20000, 500],
    [5000, 100]
  ]; // purchases, ATM: the most and the step
  var CONTACT_N = [1234, 5521, 8890, 3307, 6612, 4409];
  var TONES = ['primary', 'secondary', 'info', 'success', 'warning', 'danger'];
  // Categories: the glyph and the tone.
  var CAT = [
    ['cart', 'success'],
    ['coffee', 'warning'],
    ['car', 'info'],
    ['bolt', 'secondary'],
    ['bag', 'danger'],
    ['swap', 'primary'],
    ['bank', 'success'],
    ['topup', 'info']
  ];
  // The moves at the start (newest first): category, amount, day (0 today), time, map, method, card, contact.
  var TX = [
    { cat: 1, amount: -24, day: 0, t: [8, 40], map: 0, method: 0, card: 0 },
    { cat: 2, amount: -95, day: 0, t: [7, 55], map: 1, method: 0, card: 0 },
    { cat: 0, amount: -186.5, day: 1, t: [20, 12], map: 2, method: 0, card: 1 },
    { cat: 5, amount: -300, day: 1, t: [18, 30], method: 2, contact: 0 },
    { cat: 3, amount: -285, day: 1, t: [10, 5], method: 1, card: 0 },
    { cat: 6, amount: 14500, day: 2, t: [6, 0], method: 3 },
    { cat: 1, amount: -142, day: 2, t: [21, 20], map: 3, method: 0, card: 1 },
    { cat: 4, amount: -1299, day: 2, t: [13, 45], method: 1, card: 2 },
    { cat: 5, amount: 200, day: 3, t: [17, 10], method: 2, contact: 1 },
    { cat: 1, amount: -58, day: 3, t: [22, 5], method: 1, card: 2 },
    { cat: 3, amount: -115, day: 3, t: [9, 30], method: 1, card: 0 }
  ];
  var BILLS = [
    [96.4, 3, 'drop', 'info'],
    [230, 5, 'wifi', 'secondary'],
    [150, 12, 'ticket', 'warning']
  ];
  var NOTIFS = [
    [14500, 'bank', 'success'],
    [186.5, 'card', 'primary'],
    [3, 'drop', 'info'],
    [0, 'doc', 'secondary']
  ];
  var EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
  var PEEK = 26; // how far a card behind the front one shows

  // The identity's own icons where they have the meaning; line drawings of the scene for the rest (24 grid).
  var MEANINGS = { home: 1, search: 1, user: 1, bell: 1, plus: 1, close: 1, check: 1, chevron: 1 };
  var GLYPHS = {
    card: [
      'M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17V7A1.5 1.5 0 0 1 5 5.5z',
      'M3.5 9.5h17',
      'M7 15h4'
    ],
    list: ['M9 6.5h11', 'M9 12h11', 'M9 17.5h11', 'M4.5 6.5h.01', 'M4.5 12h.01', 'M4.5 17.5h.01'],
    send: ['M6.5 17.5l11-11', 'M9 6.5h8.5V15'],
    request: ['M17.5 6.5l-11 11', 'M15 17.5H6.5V9'],
    topup: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 8v8', 'M8 12h8'],
    bills: ['M6.5 3.5h11v17l-2.5-1.5-3 1.5-3-1.5-2.5 1.5z', 'M9.5 8.5h5', 'M9.5 12h5', 'M9.5 15.5h3'],
    eye: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z'],
    eyeOff: [
      'M4 4l16 16',
      'M10 5.7a9.6 9.6 0 0 1 2-.2c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.6',
      'M6.6 6.7C4 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.5 4.5-1.2',
      'M9.9 9.9a3 3 0 0 0 4.2 4.2'
    ],
    snow: [
      'M12 3v18',
      'M4.2 7.5l15.6 9',
      'M4.2 16.5l15.6-9',
      'M9.5 4.5L12 7l2.5-2.5',
      'M9.5 19.5L12 17l2.5 2.5',
      'M4.6 10.9l3.3-.9-.9-3.4',
      'M19.4 13.1l-3.3.9.9 3.4'
    ],
    lock: ['M6.5 11h11v9h-11z', 'M9 11V8.5a3 3 0 0 1 6 0V11'],
    face: [
      'M4 8.5V6a2 2 0 0 1 2-2h2.5',
      'M15.5 4H18a2 2 0 0 1 2 2v2.5',
      'M20 15.5V18a2 2 0 0 1-2 2h-2.5',
      'M8.5 20H6a2 2 0 0 1-2-2v-2.5',
      'M9 9v1.5',
      'M15 9v1.5',
      'M12 9v4h-1',
      'M9.5 15.5a3.5 3.5 0 0 0 5 0'
    ],
    done: ['M6 12.5l4 4 8-9'],
    share: ['M12 3.5v11', 'M8 7l4-3.5L16 7', 'M7 10.5H5.5v10h13v-10H17'],
    pin: ['M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z', 'M12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'],
    coffee: [
      'M5 9.5h11V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z',
      'M16 11h1.5a2.5 2.5 0 0 1 0 5H16',
      'M8.5 3.5V6',
      'M12 3.5V6'
    ],
    cart: ['M3.5 4.5h2.2l2 10.5h9.8l2-7.5H6.6', 'M9.5 19.5h.01', 'M16.5 19.5h.01'],
    car: [
      'M4.5 16v-3.5L6.6 8a2 2 0 0 1 1.8-1.2h7.2a2 2 0 0 1 1.8 1.2l2.1 4.5V16z',
      'M4.5 12.5h15',
      'M7 16v2.5',
      'M17 16v2.5'
    ],
    bolt: ['M13 3L5.5 13.5H12L11 21l7.5-10.5H12z'],
    bank: ['M4 9.5L12 5l8 4.5', 'M6 10.5v6', 'M10 10.5v6', 'M14 10.5v6', 'M18 10.5v6', 'M4 19.5h16'],
    swap: ['M7 7.5h11', 'M15 4.5l3 3-3 3', 'M17 16.5H6', 'M9 13.5l-3 3 3 3'],
    bag: ['M5.5 8h13l-1 12.5h-11z', 'M9 8V6.5a3 3 0 0 1 6 0V8'],
    wallet: [
      'M4 7a2 2 0 0 1 2-2h10.5',
      'M4 7v11a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 18V9.5A1.5 1.5 0 0 0 18.5 8H5a1 1 0 0 1-1-1z',
      'M16 13.8h.01'
    ],
    wave: ['M8 8.5a5 5 0 0 1 0 7', 'M11.5 6a8.5 8.5 0 0 1 0 12', 'M15 3.5a12 12 0 0 1 0 17'],
    split: ['M12 20.5v-7', 'M12 13.5L6.5 7', 'M12 13.5L17.5 7', 'M6 11V6.5h4.5', 'M18 11V6.5h-4.5'],
    flag: ['M5.5 21V4', 'M5.5 4.5h11l-2 4 2 4h-11'],
    globe: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M3.5 12h17',
      'M12 3.5c2.3 2.5 3.5 5.3 3.5 8.5s-1.2 6-3.5 8.5c-2.3-2.5-3.5-5.3-3.5-8.5s1.2-6 3.5-8.5z'
    ],
    moon: ['M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z'],
    shield: ['M12 3.5l7 2.6v5.4c0 4.4-2.9 7.6-7 9-4.1-1.4-7-4.6-7-9V6.1z', 'M9 12l2 2 4-4'],
    out: ['M13.5 4.5H6.5v15h7', 'M10 12h10', 'M17 8.5l3.5 3.5-3.5 3.5'],
    del: ['M9 5.5h11v13H9L3.5 12z', 'M12.5 9.5l5 5', 'M17.5 9.5l-5 5'],
    turn: ['M4.5 12a7.5 7.5 0 0 1 13.2-4.9', 'M18.5 3.5v4h-4', 'M19.5 12a7.5 7.5 0 0 1-13.2 4.9', 'M5.5 20.5v-4h4'],
    cash: ['M3.5 7h17v10h-17z', 'M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z', 'M6.5 12h.01', 'M17.5 12h.01'],
    chat: [
      'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-9l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z'
    ],
    mail: ['M4 6.5h16v11H4z', 'M4.5 7l7.5 6 7.5-6'],
    copy: ['M9 9h10.5v10.5H9z', 'M15 9V4.5H4.5V15H9'],
    file: ['M7 3.5h7l4 4v13H7z', 'M14 3.5v4h4'],
    doc: ['M7 3.5h7l4 4v13H7z', 'M14 3.5v4h4', 'M9.5 12h6', 'M9.5 15.5h6'],
    drop: ['M12 3.5s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
    wifi: [
      'M2.8 9.2a13 13 0 0 1 18.4 0',
      'M5.8 12.6a8.7 8.7 0 0 1 12.4 0',
      'M8.9 15.9a4.4 4.4 0 0 1 6.2 0',
      'M12 19.2h.01'
    ],
    ticket: ['M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z', 'M14 7v10'],
    bellLine: ['M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2h-14z', 'M10 20.5h4'],
    chart: ['M4 20h16', 'M7 16.5v-5', 'M12 16.5v-9', 'M17 16.5v-6.5']
  };
  var MIRROR = { del: true, out: true };

  function glyph(name) {
    var span = document.createElement('span');
    span.className = 'wl-g';
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    (GLYPHS[name] || GLYPHS.card).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '1.8');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    });
    span.appendChild(svg);
    return span;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function blankSend() {
    return { to: null, q: '', raw: '', msg: -1, note: '', purpose: 0, last: 0 };
  }

  function start() {
    return {
      tab: 0,
      stack: [],
      sheet: null,
      alert: null,
      auth: null,
      authId: 0,
      out: false,
      card: 0,
      flip: false,
      showNum: false,
      hideBal: false,
      balance: BALANCE,
      txs: TX.map(function (t, i) {
        var c = { id: i + 1, ref: i };
        Object.keys(t).forEach(function (k) {
          c[k] = t[k];
        });
        return c;
      }),
      seq: TX.length + 1,
      fresh: 0,
      countFrom: null,
      send: blankSend(),
      req: { who: -1, raw: '', tried: false },
      top: { amt: 1, src: 0 },
      bills: { pick: [true, false, false], paid: [false, false, false] },
      cardSet: CARDS.map(function (c, i) {
        return {
          frozen: false,
          online: true,
          tap: i !== 2,
          abroad: i === 1,
          limits: [[8000, 15000, 3000][i], [3000, 5000, 0][i]]
        };
      }),
      inWallet: [false, false, false],
      pin: null,
      pinId: 0,
      wallet: 0,
      walletId: 0,
      aq: '',
      chip: 0,
      split: [false, false, false, false, false, false],
      splitTried: false,
      report: { reason: -1, text: '', tried: false, sending: false },
      prefs: { push: true, spend: true, offers: false, look: 0, face: true, login: true },
      seen: false,
      banner: 0,
      bannerSeq: 0,
      bannerKind: '',
      bannerArgs: null,
      bannerOut: false,
      ret: null,
      fx: null
    };
  }

  var CSS = [
    // The kit's reset (.ios-screen button: font and color inherited) outranks one-class rules: the rules for keys
    // here name the screen too, and the kit's own keys get their weight back.
    '.wl-screen .ios-btn, .wl-screen .ios-pill, .wl-screen .ios-tab { font-weight: 600; }',
    '.wl-screen .ios-btn { font-size: 17px; }',
    '.wl-screen .ios-btn--plain { min-block-size: 44px; }',
    '.wl-screen .ios-btn .wl-g, .wl-screen .ios-btn .hw-icon { inline-size: 22px; block-size: 22px; }',
    '.wl-screen .ios-alert-actions > * { padding-inline: 10px; font-size: 16px; }',
    '.wl-screen .ios-round { position: relative; }',
    '.wl-screen .ios-round .wl-g { inline-size: 22px; block-size: 22px; }',
    '.wl-screen .ios-list :focus-visible, .wl-screen .ios-seg :focus-visible { outline-offset: -3px; }',
    // The recipe's own face (its color and font) on a key inside the phone: see recipe().
    '.hw-btn > .wl-rface { display: contents; }',
    '.wl-screen .hw-icon, .wl-screen .wl-g { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.wl-g { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.25em; block-size: 1.25em; }',
    '.wl-g svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .wl-g[data-mirror="true"] svg { transform: scaleX(-1); }',
    '.wl-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.wl-tone[data-tone="primary"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.wl-tone[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.wl-tone[data-tone="success"] { background: var(--color-success); color: var(--color-background); }',
    '.wl-tone[data-tone="warning"] { background: var(--color-warning); color: var(--color-background); }',
    '.wl-tone[data-tone="danger"] { background: var(--color-danger); color: var(--color-background); }',
    '.wl-tone[data-tone="info"] { background: var(--color-info); color: var(--color-background); }',
    '.ios-cell-icon.wl-tone .wl-g, .ios-cell-icon.wl-tone .hw-icon { inline-size: 18px; block-size: 18px; }',
    '.wl-num { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',

    // Pages. A pushed one slides in over the one it leaves; a popped one slides away from its parent. Each
    // entrance plays once (state.fx), and the page that leaves is gone after it.
    '.wl-page { position: absolute; z-index: 0; inset: 0; display: flex; flex-direction: column; background: inherit; }',
    '.wl-page[data-enter="push"], .wl-leave[data-leave="pop"] { box-shadow: 0 0 36px -6px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }',
    '.wl-page[data-enter="push"] { animation: wl-in 0.45s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.wl-leave[data-leave="push"] { animation: wl-under-out 0.45s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.wl-page[data-enter="pop"] { animation: wl-under-in 0.4s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.wl-leave[data-leave="pop"] { animation: wl-out 0.4s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.scene[dir="rtl"] .wl-page[data-enter="push"] { animation-name: wl-in-rtl; }',
    '.scene[dir="rtl"] .wl-leave[data-leave="push"] { animation-name: wl-under-out-rtl; }',
    '.scene[dir="rtl"] .wl-page[data-enter="pop"] { animation-name: wl-under-in-rtl; }',
    '.scene[dir="rtl"] .wl-leave[data-leave="pop"] { animation-name: wl-out-rtl; }',
    '.wl-page[data-enter="tab"], .wl-page[data-enter="fade"] { animation: wl-fade 0.25s ease-out; }',
    '.wl-leave { pointer-events: none; }',
    '@media (prefers-reduced-motion: reduce) { .wl-leave { display: none; } }',
    '@keyframes wl-in { from { transform: translateX(100%); } }',
    '@keyframes wl-in-rtl { from { transform: translateX(-100%); } }',
    '@keyframes wl-out { to { transform: translateX(100%); } }',
    '@keyframes wl-out-rtl { to { transform: translateX(-100%); } }',
    '@keyframes wl-under-out { to { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes wl-under-out-rtl { to { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes wl-under-in { from { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes wl-under-in-rtl { from { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes wl-fade { from { opacity: 0; } }',
    '@keyframes wl-rise { from { opacity: 0; transform: translateY(12px); } }',
    '@keyframes wl-pop { from { transform: scale(0.6); opacity: 0; } }',
    '@keyframes wl-up { from { transform: translateY(110%); } }',
    '@keyframes wl-draw { from { stroke-dashoffset: 24; } }',
    '@keyframes wl-turn { to { transform: rotate(1turn); } }',
    // The kit's overlays play their entrance whenever they are drawn: here only when they open.
    '.wl-screen > .ios-dim:not([data-enter]), .wl-screen > .ios-sheet:not([data-enter]), .wl-screen > .ios-alert:not([data-enter]), .wl-screen > .ios-banner:not([data-enter]) { animation: none; }',
    '.wl-screen > .ios-banner[data-leave] { animation: wl-banner-out 0.4s ease-in forwards; }',
    '.wl-screen > .app-overlay > :not([data-enter]), .wl-screen > .md-snackbar:not([data-enter]) { animation: none; }',
    '.wl-screen > .md-snackbar[data-leave] { animation: wl-snack-out 0.4s ease-in forwards; }',
    '@keyframes wl-snack-out { to { transform: translateY(24px); opacity: 0; } }',
    '@keyframes wl-banner-out { to { transform: translateY(-150%); opacity: 0; } }',

    // The nav bar: the large title moves into it once the page scrolls under it.
    '.wl-screen .wl-me-key { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font-size: 17px; font-weight: 700; }',
    '.wl-ping { position: absolute; inset-block-start: 9px; inset-inline-end: 10px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--color-danger); box-shadow: 0 0 0 2px var(--color-background); }',
    '.wl-backkey .hw-icon { transform: rotate(180deg); }',
    '.wl-screen .ios-nav-title[data-large] { opacity: 0; transition: opacity 0.2s; }',
    '.ios-nav[data-scrolled] .ios-nav-title[data-large] { opacity: 1; }',
    '.wl-screen .ios-large { margin-block-end: 10px; }',

    // Home: the balance
    '.wl-bal { display: grid; gap: 2px; margin: 0 20px 18px; }',
    '.wl-bal-label { display: flex; align-items: center; gap: 4px; font-size: 15px; color: var(--color-muted-text); }',
    '.wl-screen .wl-eye { display: inline-grid; place-items: center; flex: none; inline-size: 36px; block-size: 36px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-accent-text); }',
    '.wl-eye .wl-g { inline-size: 20px; block-size: 20px; }',
    '.wl-big { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 6px; font-family: var(--font-numerals); font-size: min(40px, 11cqi); font-weight: 700; line-height: 1.15; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }',
    '.wl-big small { font-family: var(--font-body); font-size: 17px; font-weight: 600; letter-spacing: 0; color: var(--color-muted-text); }',
    '.wl-big[data-hidden="true"] > span { letter-spacing: 0.08em; }',
    '.wl-bal-sub { font-size: 14px; color: var(--color-muted-text); }',

    // The cards: a deck (the front card, the ones behind it peeking out), its dots
    '.wl-cards { margin-block-end: 22px; }',
    '.wl-deck { position: relative; margin: 0 16px; user-select: none; -webkit-user-select: none; }',
    '.wl-deck-space { aspect-ratio: 1.586; margin-inline: 16px; }',
    '.wl-slot { position: absolute; z-index: 1; inset-block-start: 0; inset-inline: 16px; aspect-ratio: 1.586; container-type: inline-size; perspective: 1200px; touch-action: pan-y; }',
    '.wl-slot[data-at="cur"] { z-index: 3; }',
    '.wl-slot[data-at="next"], .wl-slot[data-at="far"][data-side="next"] { transform: translateX(26px) scale(0.9); }',
    '.wl-slot[data-at="prev"], .wl-slot[data-at="far"][data-side="prev"] { transform: translateX(-26px) scale(0.9); }',
    '.scene[dir="rtl"] .wl-slot[data-at="next"], .scene[dir="rtl"] .wl-slot[data-at="far"][data-side="next"] { transform: translateX(-26px) scale(0.9); }',
    '.scene[dir="rtl"] .wl-slot[data-at="prev"], .scene[dir="rtl"] .wl-slot[data-at="far"][data-side="prev"] { transform: translateX(26px) scale(0.9); }',
    '.wl-slot[data-at="prev"], .wl-slot[data-at="next"] { cursor: pointer; filter: saturate(0.85) brightness(0.94); }',
    '.wl-slot[data-at="far"] { z-index: 0; opacity: 0; pointer-events: none; }',
    '.wl-card { position: relative; block-size: 100%; transform-style: preserve-3d; }',
    '.wl-card[data-flip="true"] { transform: rotateY(180deg); }',
    '.wl-screen .wl-face { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; margin: 0; padding: 7% 7.5%; border: 0; border-radius: 18px; overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; text-align: start; font-size: min(14px, 4.6cqi); line-height: 1.3; color: var(--color-primary-50); background: radial-gradient(110% 80% at 100% 0%, color-mix(in srgb, var(--color-primary-300) 55%, transparent), transparent 60%), linear-gradient(135deg, var(--color-primary-500), var(--color-primary-800)); box-shadow: 0 18px 30px -18px color-mix(in srgb, var(--color-primary-900) 80%, transparent), inset 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-50) 28%, transparent); }',
    '.wl-screen .wl-face[data-face="night"] { color: var(--color-neutral-50); background: radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--color-secondary-400) 40%, transparent), transparent 55%), linear-gradient(140deg, var(--color-neutral-700), var(--color-neutral-950)); box-shadow: 0 18px 30px -18px color-mix(in srgb, var(--color-neutral-950) 80%, transparent), inset 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-50) 22%, transparent); }',
    '.wl-screen .wl-face[data-face="secondary"] { color: var(--color-secondary-50); background: radial-gradient(110% 80% at 0% 100%, color-mix(in srgb, var(--color-secondary-300) 50%, transparent), transparent 60%), linear-gradient(135deg, var(--color-secondary-500), var(--color-secondary-800)); box-shadow: 0 18px 30px -18px color-mix(in srgb, var(--color-secondary-900) 80%, transparent), inset 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-50) 28%, transparent); }',
    '.wl-face::after { content: ""; position: absolute; inset-block-start: -45%; inset-inline-end: -25%; inline-size: 75%; aspect-ratio: 1; border-radius: 50%; border: 1.5px solid color-mix(in srgb, currentColor 14%, transparent); box-shadow: 0 0 0 26px color-mix(in srgb, currentColor 5%, transparent); pointer-events: none; }',
    '.wl-face > * { position: relative; z-index: 1; }',
    '.wl-back { transform: rotateY(180deg); }',
    '.wl-face-top, .wl-face-foot, .wl-back-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-inline-size: 0; }',
    '.wl-brand { display: inline-flex; align-items: center; gap: 6px; min-inline-size: 0; font-family: var(--font-heading); font-size: min(18px, 6cqi); font-weight: 700; }',
    '.wl-brand .wl-g { inline-size: 1.2em; block-size: 1.2em; }',
    '.wl-kind { font-size: min(12px, 4cqi); font-weight: 600; letter-spacing: 0.04em; opacity: 0.85; white-space: nowrap; }',
    '.wl-chip-row { display: flex; align-items: center; gap: 10px; }',
    '.wl-chip { inline-size: 13%; aspect-ratio: 1.3; border-radius: 5px; background: linear-gradient(135deg, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)), color-mix(in srgb, var(--color-warning) 75%, var(--color-neutral-700))); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-neutral-950) 18%, transparent); }',
    '.wl-chip-row .wl-g { inline-size: min(24px, 8cqi); block-size: min(24px, 8cqi); opacity: 0.85; }',
    '.wl-pan { font-family: var(--font-numerals); font-size: min(20px, 6.4cqi); font-weight: 600; letter-spacing: 0.1em; white-space: nowrap; }',
    '.wl-holder { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: min(13px, 4.2cqi); font-weight: 600; letter-spacing: 0.06em; }',
    '.wl-exp { flex: none; font-family: var(--font-numerals); font-size: min(13px, 4.2cqi); font-weight: 600; }',
    '.wl-stripe { margin-inline: -8.8%; block-size: 17%; background: color-mix(in srgb, var(--color-neutral-950) 72%, transparent); }',
    '.wl-back .wl-pan { font-size: min(17px, 5.4cqi); letter-spacing: 0.05em; }',
    '.wl-field { display: grid; gap: 1px; min-inline-size: 0; }',
    '.wl-field small { font-size: min(11px, 3.6cqi); opacity: 0.82; }',
    '.wl-field strong { font-family: var(--font-numerals); font-size: min(15px, 4.8cqi); font-weight: 600; }',
    '.wl-screen .wl-mini { display: inline-flex; align-items: center; gap: 6px; flex: none; min-block-size: 32px; padding: 4px 12px; border: 0; border-radius: 999px; background: color-mix(in srgb, currentColor 18%, transparent); color: inherit; font-size: min(13px, 4.2cqi); font-weight: 600; }',
    '.wl-screen .wl-mini[aria-pressed="true"] { background: color-mix(in srgb, currentColor 30%, transparent); }',
    '.wl-mini .wl-g { inline-size: 16px; block-size: 16px; }',
    '.wl-screen .wl-turn { display: inline-grid; place-items: center; flex: none; inline-size: 34px; block-size: 34px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, currentColor 18%, transparent); color: inherit; }',
    '.wl-turn .wl-g { inline-size: 18px; block-size: 18px; }',
    '.wl-screen .wl-face:focus-visible, .wl-screen .wl-mini:focus-visible, .wl-screen .wl-turn:focus-visible { outline-color: var(--color-neutral-50); outline-offset: -4px; }',
    // A frozen card: frost over it, a snowflake, the word
    '.wl-frost { position: absolute; z-index: 2; inset: 0; display: grid; place-content: center; justify-items: center; gap: 4px; border-radius: 18px; color: var(--color-neutral-900); font-size: 15px; font-weight: 700; background: radial-gradient(circle at 18% 22%, color-mix(in srgb, var(--color-neutral-50) 70%, transparent) 0 2px, transparent 3px), radial-gradient(circle at 78% 70%, color-mix(in srgb, var(--color-neutral-50) 70%, transparent) 0 2px, transparent 3px), radial-gradient(circle at 60% 18%, color-mix(in srgb, var(--color-neutral-50) 60%, transparent) 0 1.5px, transparent 2.5px), linear-gradient(160deg, color-mix(in srgb, var(--color-neutral-50) 58%, transparent), color-mix(in srgb, var(--color-info) 22%, color-mix(in srgb, var(--color-neutral-50) 34%, transparent))); -webkit-backdrop-filter: blur(6px) saturate(0.5); backdrop-filter: blur(6px) saturate(0.5); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-neutral-50) 60%, transparent), inset 0 0 26px color-mix(in srgb, var(--color-neutral-50) 75%, transparent); pointer-events: none; }',
    '.wl-frost .wl-g { inline-size: 32px; block-size: 32px; }',
    '.wl-frost[data-enter] { animation: wl-frost 0.5s ease-out; }',
    '@keyframes wl-frost { from { opacity: 0; transform: scale(1.04); } }',
    '.wl-dots { display: flex; justify-content: center; gap: 8px; margin-block-start: 12px; }',
    '.wl-screen .wl-dots > button { position: relative; inline-size: 8px; block-size: 8px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); transition: inline-size 0.25s, background-color 0.25s; }',
    '.wl-dots > button::before { content: ""; position: absolute; inset: -12px -5px; }',
    '.wl-screen .wl-dots > button[aria-current="true"] { inline-size: 22px; background: var(--color-primary); }',

    // Quick actions
    '.wl-acts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; margin: 0 10px 24px; }',
    '.wl-screen .wl-act { display: grid; justify-items: center; align-content: start; gap: 6px; min-inline-size: 0; padding: 2px; border: 0; background: none; font-size: 13px; font-weight: 500; line-height: 1.25; text-align: center; overflow-wrap: anywhere; }',
    '.wl-act-icon { display: grid; place-items: center; inline-size: 56px; block-size: 56px; border-radius: 50%; background: var(--color-background); color: var(--color-accent-text); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-on-surface) 10%, transparent); transition: transform 0.15s; }',
    '.scene[data-mode="dark"] .wl-act-icon { background: var(--color-surface); }',
    '.wl-act:active .wl-act-icon { transform: scale(0.92); }',
    '.wl-act[data-main] .wl-act-icon { background: var(--color-primary); color: var(--color-on-primary); }',
    '.wl-act[aria-pressed="true"] .wl-act-icon { background: color-mix(in srgb, var(--color-info) 22%, var(--color-background)); color: var(--color-info); }',
    '.wl-act-icon .wl-g, .wl-act-icon .hw-icon { inline-size: 24px; block-size: 24px; }',

    // Sections and moves
    '.wl-section { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 20px 8px; }',
    '.wl-section h3 { margin: 0; font-family: var(--font-heading); font-size: 20px; font-weight: 700; }',
    '.wl-screen .wl-link { padding: 4px 0; border: 0; background: none; color: var(--color-accent-text); font-size: 15px; }',
    '.wl-screen .wl-tx { min-block-size: 62px; }',
    '.wl-tx .ios-cell-main > span:first-child { font-size: 16px; font-weight: 500; }',
    '.wl-amt { flex: none; font-family: var(--font-numerals); font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.wl-amt[data-in="true"] { color: var(--color-success); }',
    '.wl-list > li[data-new] { animation: wl-flash 1.6s ease-out; }',
    '@keyframes wl-flash { from { background: color-mix(in srgb, var(--color-primary) 18%, transparent); } }',
    '.wl-av { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; border-radius: 50%; font-size: 14px; font-weight: 700; line-height: 1; }',
    '.wl-av--m { inline-size: 40px; block-size: 40px; font-size: 16px; }',
    '.wl-av--l { inline-size: 58px; block-size: 58px; font-size: 22px; }',
    '.wl-av--xl { inline-size: 76px; block-size: 76px; font-size: 30px; }',
    '.wl-empty { display: grid; justify-items: center; gap: 4px; margin: 0 16px 22px; padding: 28px 16px; border-radius: 22px; background: var(--color-background); text-align: center; font-size: 15px; color: var(--color-muted-text); animation: wl-fade 0.3s ease-out; }',
    '.scene[data-mode="dark"] .wl-empty { background: var(--color-surface); }',
    '.wl-empty strong { font-size: 17px; color: var(--color-on-surface); }',

    // The month's spending: the identity's card with a ring and its legend
    '.wl-spend { margin: 0 16px 24px; }',
    '.wl-spend .hw-btn { inline-size: 100%; margin-block-start: 14px; }',
    '.wl-ring-row { display: flex; align-items: center; gap: 16px; margin-block-start: 12px; }',
    '.wl-ring { position: relative; display: grid; place-items: center; flex: none; inline-size: 108px; block-size: 108px; border-radius: 50%; }',
    '.wl-ring::before { content: ""; position: absolute; inset: 13px; border-radius: 50%; background: var(--color-background); }',
    '.scene[data-mode="dark"] .wl-ring::before { background: var(--color-surface); }',
    '.wl-ring > span { position: relative; display: grid; justify-items: center; line-height: 1.15; text-align: center; }',
    '.wl-ring strong { font-family: var(--font-numerals); font-size: 17px; }',
    '.wl-ring small { font-size: 12px; color: var(--color-muted-text); }',
    '.wl-ring[data-enter] { animation: wl-pop 0.55s cubic-bezier(0.3, 0.8, 0.4, 1.15); }',
    '.wl-legend { display: grid; flex: 1; gap: 7px; min-inline-size: 0; margin: 0; padding: 0; list-style: none; font-size: 14px; }',
    '.wl-legend > li { display: flex; align-items: center; gap: 8px; min-inline-size: 0; }',
    '.wl-legend > li > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.wl-legend b { flex: none; font-family: var(--font-numerals); font-weight: 600; }',
    '.wl-dot { flex: none; inline-size: 10px; block-size: 10px; border-radius: 50%; }',
    '.wl-dot[data-tone="none"] { background: color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',

    // Search and chips
    '.wl-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.wl-screen .wl-search input:focus-visible { outline: none; }',
    '.wl-search input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }',
    '.wl-screen .wl-clear { display: grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; margin-inline-end: -6px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); color: var(--color-muted-text); }',
    '.wl-clear .hw-icon { inline-size: 13px; block-size: 13px; }',
    '.wl-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 16px 16px; }',
    '.wl-screen .wl-chipk { min-block-size: 34px; padding: 4px 14px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 999px; background: var(--color-background); font-size: 15px; font-weight: 500; transition: background-color 0.2s, color 0.2s, transform 0.15s; }',
    '.scene[data-mode="dark"] .wl-screen .wl-chipk:not([aria-pressed="true"]):not([aria-checked="true"]) { background: var(--color-surface); }',
    '.wl-screen .wl-chipk[aria-pressed="true"], .wl-screen .wl-chipk[aria-checked="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }',
    '.wl-screen .wl-chipk:active { transform: scale(0.95); }',
    '.wl-totals { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 0 16px 20px; }',
    '.wl-total { display: grid; gap: 2px; padding: 12px 14px; border-radius: 18px; background: var(--color-background); font-size: 13px; color: var(--color-muted-text); }',
    '.scene[data-mode="dark"] .wl-total { background: var(--color-surface); }',
    '.wl-total strong { font-family: var(--font-numerals); font-size: 18px; color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.wl-total[data-in] strong { color: var(--color-success); }',

    // Send: contacts
    '.wl-people { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin: 0 12px 20px; }',
    '.wl-screen .wl-person { display: grid; justify-items: center; gap: 6px; min-inline-size: 0; padding: 4px 2px; border: 0; border-radius: 16px; background: none; font-size: 13px; text-align: center; }',
    '.wl-person > span:last-child { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.wl-person .wl-av { transition: box-shadow 0.2s, transform 0.15s; }',
    '.wl-person:active .wl-av { transform: scale(0.94); }',
    '.wl-person[aria-pressed="true"] .wl-av, .wl-person[aria-checked="true"] .wl-av { box-shadow: 0 0 0 3px var(--color-background), 0 0 0 5px var(--color-primary); }',
    '.wl-tick { position: absolute; inset-block-end: -2px; inset-inline-end: -2px; display: grid; place-items: center; inline-size: 20px; block-size: 20px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); box-shadow: 0 0 0 2px var(--color-background); }',
    '.wl-tick .hw-icon, .wl-tick .wl-g { inline-size: 12px; block-size: 12px; }',
    '.wl-av-wrap { position: relative; display: inline-grid; }',

    // Send: the amount and the number pad
    '.wl-pad-page .ios-scroll { display: flex; flex-direction: column; }',
    '.wl-to { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 0 16px; font-size: 15px; color: var(--color-muted-text); text-align: center; }',
    '.wl-amount { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0 8px; margin: 14px 12px 2px; min-block-size: 64px; font-family: var(--font-numerals); font-size: min(56px, 14cqi); font-weight: 700; line-height: 1.12; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }',
    '.wl-amount[data-len="m"] { font-size: min(46px, 11.5cqi); }',
    '.wl-amount[data-len="l"] { font-size: min(38px, 9.5cqi); }',
    '.wl-amount small { font-family: var(--font-body); font-size: 20px; font-weight: 600; letter-spacing: 0; color: var(--color-muted-text); }',
    '.wl-amount[data-empty="true"] > span { color: var(--color-muted-text); }',
    '.wl-amount[data-bad="true"] > span { color: var(--color-danger); }',
    '.wl-amount[data-shake] { animation: wl-shake 0.36s ease-out; }',
    '@keyframes wl-shake { 20%, 60% { transform: translateX(-8px); } 40%, 80% { transform: translateX(8px); } }',
    '.wl-avail { margin: 0 16px; text-align: center; font-size: 15px; color: var(--color-muted-text); }',
    '.wl-err { margin: 6px 16px 0; min-block-size: 20px; text-align: center; font-size: 14px; color: var(--color-danger); }',
    '.wl-quick { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 12px 16px 0; }',
    '.wl-quick .wl-chipk { font-family: var(--font-numerals); }',
    '.wl-pad { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px 14px; margin: auto 22px 12px; padding-block-start: 16px; }',
    '.wl-screen .wl-key { display: grid; place-items: center; min-block-size: 56px; padding: 0; border: 0; border-radius: 999px; background: none; font-family: var(--font-numerals); font-size: 28px; font-weight: 500; transition: background-color 0.12s; }',
    '.wl-screen .wl-key:active { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.wl-key .wl-g { inline-size: 26px; block-size: 26px; }',

    // Send: note, review, done
    '.wl-screen .wl-input { flex: 1; min-inline-size: 0; padding: 0; border: 0; background: none; outline: none; font-size: 17px; }',
    '.wl-input::placeholder { color: var(--color-muted-text); opacity: 0.8; }',
    '.wl-field-cell:focus-within { box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',
    '.wl-field-cell[data-bad="true"] { box-shadow: inset 0 0 0 2px var(--color-danger); }',
    '.wl-screen textarea.wl-input { min-block-size: 76px; padding-block: 4px; resize: none; line-height: 1.4; }',
    '.wl-check { display: inline-grid; place-items: center; flex: none; inline-size: 22px; color: var(--color-accent-text); }',
    '.wl-check .hw-icon, .wl-check .wl-g { inline-size: 20px; block-size: 20px; }',
    '.wl-gap { margin-block-start: 6px; }',
    '.wl-hero { display: grid; justify-items: center; gap: 6px; margin: 4px 16px 20px; text-align: center; }',
    '.wl-hero strong { font-size: 17px; overflow-wrap: anywhere; }',
    '.wl-hero small { font-size: 14px; color: var(--color-muted-text); }',
    '.wl-hero-amt { font-family: var(--font-numerals); font-size: min(40px, 10.5cqi); font-weight: 700; line-height: 1.15; letter-spacing: -0.01em; overflow-wrap: anywhere; }',
    '.wl-hero-amt[data-in="true"] { color: var(--color-success); }',
    '.wl-hero .ios-cell-icon { inline-size: 58px; block-size: 58px; border-radius: 18px; }',
    '.wl-hero .ios-cell-icon .wl-g, .wl-hero .ios-cell-icon .hw-icon { inline-size: 30px; block-size: 30px; }',
    '.wl-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 13%, transparent); }',
    '.wl-pill .hw-icon { inline-size: 14px; block-size: 14px; }',
    '.wl-kv .ios-cell-main { flex: none; color: var(--color-muted-text); }',
    '.wl-kv .wl-v { display: grid; justify-items: end; flex: 1; min-inline-size: 0; text-align: end; overflow-wrap: anywhere; }',
    '.wl-check:empty { inline-size: 22px; block-size: 22px; border: 1.5px solid var(--color-control-border); border-radius: 50%; }',
    '.wl-foot-btn { padding: 4px 0 8px; }',
    '.wl-done { display: flex; flex-direction: column; align-items: center; justify-content: safe center; gap: 8px; flex: 1; min-block-size: 0; overflow-y: auto; scrollbar-width: none; padding: calc(var(--dv-top) + 16px) 24px calc(var(--dv-bottom) + 16px); text-align: center; }',
    '.wl-done > * { flex: none; }',
    '.wl-mark { display: grid; place-items: center; inline-size: 100px; block-size: 100px; margin-block-end: 8px; border-radius: 50%; background: var(--color-success); color: var(--color-background); box-shadow: 0 16px 34px -14px var(--color-success); animation: wl-pop 0.5s cubic-bezier(0.3, 0.8, 0.4, 1.3); }',
    '.wl-mark .wl-g { inline-size: 54px; block-size: 54px; }',
    '.wl-mark path, .wl-auth[data-phase="ok"] path { stroke-width: 2.4; stroke-dasharray: 24; animation: wl-draw 0.45s 0.12s ease-out backwards; }',
    '.wl-done h2 { margin: 0; font-family: var(--font-heading); font-size: 28px; font-weight: 700; }',
    '.wl-done p { margin: 0 0 12px; font-size: 17px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.wl-done .ios-btn { inline-size: 100%; }',
    '.wl-done-keys { display: grid; gap: 10px; inline-size: 100%; max-inline-size: 330px; }',

    // The face scan
    '.wl-screen > .wl-veil { z-index: 69; background: color-mix(in srgb, var(--color-neutral-950) 22%, transparent); }',
    '.wl-auth { position: absolute; z-index: 70; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; inline-size: 170px; block-size: 170px; margin: auto; border-radius: 36px; background: color-mix(in srgb, var(--color-background) 84%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.6); backdrop-filter: blur(30px) saturate(1.6); box-shadow: 0 20px 50px -10px color-mix(in srgb, var(--color-neutral-950) 45%, transparent); font-size: 15px; font-weight: 600; text-align: center; animation: wl-pop 0.3s cubic-bezier(0.3, 0.8, 0.4, 1.15); }',
    '.wl-auth:not([data-enter]) { animation: none; }',
    '.wl-auth .wl-g { inline-size: 70px; block-size: 70px; color: var(--color-primary); }',
    '.wl-auth[data-phase="scan"] .wl-g { animation: wl-scan 0.9s ease-in-out infinite; }',
    '@keyframes wl-scan { 50% { transform: scale(0.88); opacity: 0.55; } }',
    '.wl-auth[data-phase="ok"] .wl-g { color: var(--color-success); }',
    '.wl-spin { display: inline-block; flex: none; inline-size: 18px; block-size: 18px; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: wl-turn 0.7s linear infinite; }',
    '.wl-auth .wl-spin { inline-size: 44px; block-size: 44px; border-width: 4px; color: var(--color-primary); }',

    // The map of a place, drawn with gradients: streets, a main road, a park, the pin
    '.wl-map { position: relative; block-size: 150px; margin: 0 16px 22px; overflow: hidden; border-radius: 22px; background-color: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-background)); background-image: radial-gradient(circle at 80% 26%, color-mix(in srgb, var(--color-success) 32%, transparent) 0 17%, transparent 18%), linear-gradient(112deg, transparent 0 44%, color-mix(in srgb, var(--color-warning) 38%, var(--color-background)) 44% 50%, transparent 50%), repeating-linear-gradient(0deg, transparent 0 32px, var(--color-background) 32px 38px), repeating-linear-gradient(90deg, transparent 0 44px, var(--color-background) 44px 50px); }',
    '.scene[data-mode="dark"] .wl-map { background-color: var(--color-surface); }',
    '.wl-pin { position: absolute; inset: 0; display: grid; place-items: center; inline-size: 44px; block-size: 44px; margin: auto; translate: 0 -30%; color: var(--color-danger); }',
    '.wl-pin .wl-g { inline-size: 40px; block-size: 40px; filter: drop-shadow(0 4px 4px color-mix(in srgb, var(--color-neutral-950) 30%, transparent)); }',
    '.wl-pin .wl-g path:first-child { fill: currentColor; }',
    '.wl-pin .wl-g path:last-child { stroke: var(--color-background); }',
    '.wl-pin::after { content: ""; position: absolute; inset-block-end: -6px; inline-size: 14px; block-size: 6px; border-radius: 50%; background: color-mix(in srgb, var(--color-danger) 40%, transparent); animation: wl-ping 1.6s ease-out infinite; }',
    '@keyframes wl-ping { 70%, 100% { transform: scale(3); opacity: 0; } }',
    '.wl-map-label { position: absolute; inset-inline: 10px; inset-block-end: 10px; display: flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; background: color-mix(in srgb, var(--color-background) 82%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); font-size: 13px; font-weight: 600; overflow: hidden; }',
    '.wl-map-label > span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.wl-map-label .wl-g { inline-size: 16px; block-size: 16px; color: var(--color-danger); }',

    // Cards tab
    '.wl-big-card { position: relative; aspect-ratio: 1.586; margin: 0 28px 16px; container-type: inline-size; perspective: 1200px; }',
    '.wl-credit { display: grid; gap: 6px; margin: 0 32px 18px; font-size: 14px; color: var(--color-muted-text); }',
    '.wl-meter { display: block; block-size: 6px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.wl-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.wl-acts--three { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-inline: 24px; }',
    '.wl-range { display: grid; gap: 6px; padding: 12px 16px 10px; }',
    '.wl-range-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 8px; font-size: 17px; }',
    '.wl-range-head output { font-family: var(--font-numerals); color: var(--color-muted-text); }',
    // The slider: an iOS track (its fill drawn by the scene, from the start side) and a round knob.
    '.wl-screen .wl-range input { -webkit-appearance: none; appearance: none; inline-size: 100%; block-size: 28px; margin: 0; padding: 0; border: 0; border-radius: 999px; background-color: transparent; background-repeat: no-repeat; background-position: center; background-size: 100% 4px; cursor: pointer; }',
    '.wl-range input::-webkit-slider-runnable-track { block-size: 28px; background: transparent; }',
    '.wl-range input::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; inline-size: 28px; block-size: 28px; border-radius: 50%; background: var(--color-neutral-50); box-shadow: 0 0.5px 4px color-mix(in srgb, var(--color-neutral-950) 28%, transparent), 0 3px 8px color-mix(in srgb, var(--color-neutral-950) 16%, transparent); }',
    '.wl-range input::-moz-range-track { block-size: 4px; background: transparent; }',
    '.wl-range input::-moz-range-thumb { inline-size: 28px; block-size: 28px; border: 0; border-radius: 50%; background: var(--color-neutral-50); box-shadow: 0 0.5px 4px color-mix(in srgb, var(--color-neutral-950) 28%, transparent), 0 3px 8px color-mix(in srgb, var(--color-neutral-950) 16%, transparent); }',
    '.wl-screen .wl-range input:focus-visible { outline-offset: 3px; }',
    '.wl-pin-code { display: flex; gap: 10px; font-family: var(--font-numerals); font-size: 24px; font-weight: 700; letter-spacing: 0.06em; }',
    '.wl-pin-code[data-enter] { animation: wl-rise 0.35s ease-out; }',
    '.wl-screen .ios-cell[disabled] { cursor: default; }',

    // Profile
    '.wl-me { display: flex; align-items: center; gap: 14px; padding: 14px 16px; }',
    '.wl-me .ios-cell-main { gap: 2px; }',
    '.wl-me strong { font-size: 20px; font-weight: 600; }',
    '.wl-me bdi { justify-self: start; }',
    '.wl-verified { display: inline-flex; align-items: center; gap: 4px; justify-self: start; margin-block-start: 2px; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 13%, transparent); }',
    '.wl-verified .hw-icon { inline-size: 13px; block-size: 13px; }',
    '.wl-screen .wl-danger { justify-content: center; color: var(--color-danger); font-weight: 500; }',
    '.wl-version { margin: -8px 32px 24px; text-align: center; font-size: 13px; color: var(--color-muted-text); }',

    // Signed out
    '.wl-out { display: flex; flex-direction: column; align-items: center; justify-content: safe center; gap: 10px; flex: 1; min-block-size: 0; overflow-y: auto; scrollbar-width: none; padding: calc(var(--dv-top) + 20px) 28px calc(var(--dv-bottom) + 20px); text-align: center; }',
    '.wl-out > * { flex: none; }',
    '.wl-logo { display: grid; place-items: center; inline-size: 88px; block-size: 88px; margin-block-end: 10px; border-radius: 24px; background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); color: var(--color-on-primary); box-shadow: var(--shadow-lg); }',
    '.wl-logo .wl-g { inline-size: 46px; block-size: 46px; }',
    '.wl-out h2 { margin: 0; font-family: var(--font-heading); font-size: 26px; font-weight: 700; overflow-wrap: anywhere; }',
    '.wl-out p { margin: 0 0 14px; font-size: 16px; color: var(--color-muted-text); }',
    '.wl-out .ios-btn { inline-size: 100%; max-inline-size: 320px; }',

    // Sheets, the share sheet, the banner
    '.wl-screen .ios-sheet-head .ios-round { inline-size: 40px; block-size: 40px; }',
    '.wl-screen .ios-sheet-head { touch-action: none; cursor: grab; }',
    '.wl-screen > .ios-sheet { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .wl-screen > .ios-sheet .ios-list { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.wl-head-gap { flex: none; inline-size: 40px; }',
    '.wl-sheet-foot { padding: 4px 0 6px; }',
    '.wl-art { display: grid; place-items: center; margin: 4px 16px 16px; padding: 18px 0; border-radius: 26px; background: radial-gradient(circle at 30% 20%, color-mix(in srgb, var(--color-secondary) 30%, var(--color-background)), color-mix(in srgb, var(--color-primary) 18%, var(--color-background))); }',
    '.wl-art .wl-big-card { inline-size: 62%; margin: 0; }',
    '.wl-art[data-enter] .wl-big-card { animation: wl-rise 0.4s ease-out; }',
    '.wl-art .wl-mark { margin: 0; }',
    '.wl-sheet-text { display: grid; gap: 6px; margin: 0 24px 18px; text-align: center; }',
    '.wl-sheet-text h4 { margin: 0; font-family: var(--font-heading); font-size: 22px; font-weight: 700; }',
    '.wl-sheet-text p { margin: 0; font-size: 15px; color: var(--color-muted-text); }',
    '.wl-actions { position: absolute; z-index: 61; inset-inline: 10px; inset-block-end: calc(var(--dv-bottom) + 2px); display: grid; gap: 8px; }',
    '.wl-actions[data-enter] { animation: wl-up 0.38s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.wl-actions-group { display: grid; overflow: hidden; border-radius: 28px; background: color-mix(in srgb, var(--color-background) 92%, transparent); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8); box-shadow: var(--shadow-lg); }',
    '.scene[data-mode="dark"] .wl-actions-group { background: color-mix(in srgb, var(--color-surface) 94%, transparent); }',
    '.wl-actions-title { margin: 0; padding: 14px 18px 12px; text-align: center; font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.wl-screen .wl-action { display: flex; align-items: center; justify-content: center; gap: 10px; min-block-size: 54px; padding: 8px 16px; border: 0; border-block-start: 0.5px solid var(--color-border); background: none; color: var(--color-accent-text); font-size: 17px; }',
    '.wl-screen .wl-action:active { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.wl-action .wl-g { inline-size: 20px; block-size: 20px; }',
    '.wl-screen .wl-action--cancel { border: 0; font-weight: 600; }',
    '.wl-screen .wl-gray { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface) !important; }',
    '.wl-screen .wl-blue { background: var(--color-primary); color: var(--color-on-primary) !important; }',
    '.wl-banner-icon { display: grid; place-items: center; flex: none; inline-size: 38px; block-size: 38px; border-radius: 10px; background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); color: var(--color-on-primary); }',
    '.wl-banner-icon .wl-g { inline-size: 22px; block-size: 22px; }',
    '.wl-banner-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; overflow-wrap: anywhere; }',
    '.wl-banner-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.wl-banner-head > span { flex: none; font-size: 13px; color: var(--color-muted-text); }',
    '.wl-screen .app-tab-icon .wl-g { inline-size: 26px; block-size: 26px; }',
    '.wl-screen .app-body--notabs { padding-block-end: calc(var(--dv-bottom) + 24px); }',
    // On Android and in the unified look (Material's blocks): the glyphs' sizes, the tab's title once the page scrolls
    '.wl-screen :is(.md-nav-pill, .md-icon-btn, .md-fab, .md-item-lead, .md-btn) .wl-g { inline-size: 24px; block-size: 24px; }',
    '.wl-screen .md-item-lead .wl-g { inline-size: 22px; block-size: 22px; }',
    '.wl-screen .md-topbar-title[data-large] { opacity: 0; transition: opacity 0.2s; }',
    '.md-topbar[data-scrolled] .md-topbar-title[data-large] { opacity: 1; }',

    // A narrow screen (a small phone)
    '@container dv-screen (max-width: 360px) { .wl-screen .wl-act-icon { inline-size: 50px; block-size: 50px; } .wl-ring { inline-size: 96px; block-size: 96px; } .wl-ring::before { inset: 11px; } .wl-ring-row { gap: 12px; } .wl-screen .wl-key { min-block-size: 50px; } .wl-pad { margin-inline: 14px; } .wl-big-card { margin-inline: 20px; } }'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    // What this drawing animates; a later redraw (a key press, a new identity) does not play it again.
    var fx = S.fx || {};
    S.fx = null;
    var quiet = false; // true while the page that leaves is drawn: it keeps no memory of its own
    var after = []; // work for when the drawing is on screen
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var moving = ctx.live && !reduce;
    var SEP = ctx.num(1.5).replace(/[0-9٠-٩۰-۹؜‎‏]/g, '') || '.';
    var screen = null;
    // The app kit (scenes/app-kit.js): the identity's app shell decides the platform (iOS, Android, the unified
    // look), the navigation, the header, the sheets, the lists, swipe, refresh and haptics; CL names the blocks' classes.
    var kit = ctx.app;
    var CL = kit.cls;
    var md = kit.md;
    var shell = kit.shell;

    /* ---------- helpers ---------- */

    function key(node, k) {
      if (k) node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      return key(b, k);
    }
    function icon(name) {
      return MEANINGS[name] ? ctx.icon(name) : glyph(name);
    }
    // The identity's button. The kit gives the phone's keys the text's color and font (.ios-screen button), which
    // outranks the recipe's own rule; a label inside that carries the recipe's class and draws no box of its own
    // brings the recipe's color and font back.
    function recipe(label, k) {
      var b = key(ctx.button(label), k);
      if (b.classList && b.classList.contains('hw-btn')) {
        var face = el('span', 'hw-btn wl-rface');
        while (b.firstChild) face.appendChild(b.firstChild);
        b.appendChild(face);
      }
      if (b.tagName === 'BUTTON') b.type = 'button';
      return b;
    }
    function round(node, label, k, onClick) {
      return kit.round(label, node, onClick, { k: k });
    }
    // The back key: iOS's chevron, Material's arrow.
    function backIcon() {
      return md && H.devices ? H.devices.glyph('back') : ctx.icon('chevron');
    }
    function fill(s, values) {
      return s.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
      });
    }
    function num(n, o) {
      return ctx.num(n, o);
    }
    var TWO = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    function money(n) {
      return ctx.num(n, TWO);
    }
    // Amounts with their unit, as the identity writes them (ctx.money: the riyal sign, ر.س, SAR or ريال, its digits):
    // cash(n) with two decimals, as the app shows money; said(n) in a sentence, whole riyals without decimals;
    // saidText(n) the same as text (where a node cannot go).
    function cash(n, o) {
      return ctx.money(n, o || TWO);
    }
    function said(n) {
      return ctx.money(n, n % 1 ? TWO : undefined);
    }
    function saidText(n) {
      return ctx.moneyText(n, n % 1 ? TWO : undefined);
    }
    // The unit alone, next to a number that stands apart from it (the balance that counts, the number pad).
    function unit() {
      var u = ctx.money(0).querySelector('.hw-riyal, .hw-money-u');
      return u || document.createTextNode('');
    }
    // An element holding text and nodes (a sentence from ctx.rich, an amount).
    function mix(tag, cls, parts) {
      var n = el(tag, cls);
      parts.forEach(function (x) {
        n.appendChild(typeof x === 'string' ? document.createTextNode(x) : x);
      });
      return n;
    }
    function signed(n) {
      return ctx.num(n, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
    }
    function digits(n, len) {
      return ctx.num(n, { useGrouping: false, minimumIntegerDigits: len || 1 });
    }
    // A list in the shell's style; the lists that are plain on iOS (ios-list--plain) are plain on Material too.
    function list(cls) {
      var plain = /ios-list--plain/.test(cls || '');
      return kit.ul({ className: md && plain ? null : cls, style: md && plain ? 'plain' : null });
    }
    function item(ul, node) {
      var li = el('li');
      li.appendChild(node);
      ul.appendChild(li);
      return li;
    }
    function tile(name, tone) {
      var t = el('span', CL.lead + ' wl-tone');
      t.setAttribute('data-tone', tone || 'primary');
      t.setAttribute('aria-hidden', 'true');
      t.appendChild(icon(name));
      return t;
    }
    // iOS's chevron at the end of a row that opens something (Material's rows have none).
    function chev() {
      if (!CL.chev) return document.createTextNode('');
      var c = el('span', CL.chev);
      c.setAttribute('aria-hidden', 'true');
      c.appendChild(ctx.icon('chevron'));
      return c;
    }
    function cellMain(text, sub, id) {
      var m = el('span', CL.main);
      var l = mix('span', md ? CL.title : null, [text]);
      if (id) l.id = id;
      m.appendChild(l);
      if (sub) m.appendChild(mix('span', CL.sub, [sub]));
      return m;
    }
    function caption(text, id) {
      var c = el('p', CL.caption, text);
      if (id) c.id = id;
      return c;
    }
    function avatar(c, size) {
      var a = el('span', 'wl-av wl-tone' + (size ? ' wl-av--' + size : ''), T.contacts[c][1]);
      a.setAttribute('data-tone', TONES[c % TONES.length]);
      a.setAttribute('aria-hidden', 'true');
      return a;
    }
    function switchCell(on, label, sub, k, name, tone, onFlip) {
      var c = el('div', CL.cell);
      if (name) c.appendChild(tile(name, tone));
      c.appendChild(cellMain(label, sub, 'wl-l-' + k));
      c.appendChild(kit.switch(on, { labelledby: 'wl-l-' + k, k: k, onChange: onFlip }));
      return c;
    }
    function kv(label, value, sub) {
      var c = el('div', CL.cell + ' wl-kv');
      c.appendChild(cellMain(label));
      var v = el('span', 'wl-v');
      v.appendChild(el('span', null, value));
      if (sub) v.appendChild(el('span', CL.sub, sub));
      c.appendChild(v);
      return c;
    }
    function empty(words) {
      var e = el('div', 'wl-empty');
      e.setAttribute('role', 'status');
      e.appendChild(el('strong', null, words[0]));
      e.appendChild(el('span', null, words[1]));
      return e;
    }
    function busy(b, text) {
      b.disabled = true;
      b.setAttribute('aria-busy', 'true');
      b.textContent = '';
      var s = el('span', 'wl-spin');
      s.setAttribute('aria-hidden', 'true');
      b.appendChild(s);
      b.appendChild(el('span', null, text));
    }
    // Keys in a radio group: one tab stop, the arrows move the choice.
    function radios(keys, current, onPick, vertical) {
      keys.forEach(function (b, i) {
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(current === i));
        b.tabIndex = current === i || (current < 0 && i === 0) ? 0 : -1;
        b.addEventListener('keydown', function (e) {
          var by = vertical
            ? { ArrowDown: 1, ArrowUp: -1 }[e.key]
            : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          onPick((Math.max(0, current) + by + keys.length) % keys.length, true);
        });
      });
    }
    function check() {
      var c = el('span', 'wl-check');
      c.setAttribute('aria-hidden', 'true');
      c.appendChild(ctx.icon('check'));
      return c;
    }
    function searchField(value, label, clearLabel, k, onType, onClear) {
      var box = el('label', CL.search + ' wl-search');
      box.appendChild(ctx.icon('search'));
      var q = key(el('input'), k);
      q.type = 'search';
      q.value = value;
      q.placeholder = label;
      q.autocomplete = 'off';
      q.setAttribute('aria-label', label);
      q.setAttribute('enterkeyhint', 'search');
      q.addEventListener('input', function () {
        onType(q.value);
      });
      box.appendChild(q);
      if (value) {
        var clear = round(ctx.icon('close'), clearLabel, k + '-clear', function (e) {
          e.preventDefault();
          onClear();
        });
        clear.className = 'wl-clear';
        box.appendChild(clear);
      }
      return box;
    }
    // Typed numbers in either digits, with either separator.
    function readAmount(v) {
      var s = String(v || '')
        .replace(/[٠-٩]/g, function (d) {
          return String(d.charCodeAt(0) - 0x0660);
        })
        .replace(/[۰-۹]/g, function (d) {
          return String(d.charCodeAt(0) - 0x06f0);
        })
        .replace(/[٫]/g, '.')
        .replace(/[\s,٬]/g, '');
      return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : NaN;
    }

    /* ---------- the data ---------- */

    function txById(id) {
      for (var i = 0; i < S.txs.length; i++) if (S.txs[i].id === id) return S.txs[i];
      return null;
    }
    function contactName(c) {
      return T.contacts[c][0];
    }
    function cardName(i) {
      return T.cards.items[i][0];
    }
    function nameOf(t) {
      if (t.contact !== undefined && t.contact !== null)
        return fill(t.amount < 0 ? T.to : T.from, { name: contactName(t.contact) });
      if (t.kind === 'topup') return T.topup.name;
      if (t.kind === 'bill') return T.bills.items[t.bill];
      return (T.txs[t.ref] || ['', ''])[0];
    }
    function placeOf(t) {
      return t.ref >= 0 && T.txs[t.ref] ? T.txs[t.ref][1] : '';
    }
    function timeOf(t) {
      var h = t.t[0];
      return fill(T.time[h < 12 ? 0 : 1], { h: num(h % 12 || 12), m: digits(t.t[1], 2) });
    }
    function dayOf(d) {
      if (T.days[d]) return T.days[d];
      return ctx.date(new Date(YEAR, 10, DAY_DATES[d] || DAY_DATES[0]), {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      });
    }
    // A day in December (a bill's due date).
    function dueOf(d) {
      return ctx.date(new Date(YEAR, 11, d), { day: 'numeric', month: 'long' });
    }
    function subOf(t) {
      return fill(T.sub, { cat: T.cats[t.cat], time: timeOf(t) });
    }
    // What the month spent, by category (largest first).
    function spending() {
      var by = {};
      S.txs.forEach(function (t) {
        if (t.amount < 0) by[t.cat] = round2((by[t.cat] || 0) - t.amount);
      });
      return Object.keys(by)
        .map(function (c) {
          return [Number(c), by[c]];
        })
        .sort(function (a, b) {
          return b[1] - a[1];
        });
    }
    function sendAmount() {
      return Number(S.send.raw || 0);
    }
    // The amount's problem as it is typed: 0 more than the balance, 1 more than the limit, -1 none.
    function amountError() {
      var a = sendAmount();
      if (a > S.balance) return 0;
      if (a > LIMIT) return 1;
      return -1;
    }

    /* ---------- the state ---------- */

    // The page on screen: the locked screen, the screen on top of the stack, or the tab.
    function here() {
      if (S.out) return { out: true };
      if (S.stack.length) return S.stack[S.stack.length - 1];
      return { tab: S.tab };
    }
    // One change and its effects in one drawing: { page: 'push' | 'pop' | 'tab' | 'fade', sheet, alert, deck, flip,
    // frost, shake, focus: the data-k that gets the focus }.
    function go(change, effects) {
      var before = here();
      ctx.set(function (s) {
        if (typeof change === 'function') change(s);
        else if (change)
          Object.keys(change).forEach(function (k) {
            s[k] = change[k];
          });
        var f = (s.fx = s.fx || {});
        Object.keys(effects || {}).forEach(function (k) {
          f[k] = effects[k];
        });
        if (f.page === 'push' || f.page === 'pop') f.from = before;
      });
    }
    function banner(s, kind, args) {
      s.bannerSeq = (s.bannerSeq || 0) + 1;
      var n = s.bannerSeq;
      s.banner = n;
      s.bannerKind = kind;
      s.bannerArgs = args || null;
      s.bannerOut = false;
      s.fx = s.fx || {};
      s.fx.banner = true;
      ctx.later(3600, function (st) {
        if (st.banner === n) st.bannerOut = true;
      });
      ctx.later(4000, function (st) {
        if (st.banner === n) {
          st.banner = 0;
          st.bannerOut = false;
        }
      });
    }
    function push(route, from) {
      route.from = from;
      go(
        function (s) {
          s.stack.push(route);
          s.sheet = null;
        },
        { page: 'push', focus: 'back' }
      );
    }
    function pop() {
      var top = S.stack[S.stack.length - 1];
      go(
        function (s) {
          s.stack.pop();
        },
        { page: 'pop', focus: top && top.from }
      );
    }
    function switchTab(i, focus, change) {
      if (i === S.tab && !change) {
        if (S.stack.length)
          go(
            function (s) {
              s.stack = [];
            },
            { page: 'pop', focus: focus }
          );
        return;
      }
      go(
        function (s) {
          s.tab = i;
          s.stack = [];
          s.sheet = null;
          s.appSwipe = null;
          if (change) change(s);
        },
        { page: 'tab', focus: focus }
      );
    }
    function opener(e) {
      return e && e.currentTarget && e.currentTarget.getAttribute ? e.currentTarget.getAttribute('data-k') : null;
    }
    function openSheet(sheet, from, focus, change) {
      go(
        function (s) {
          s.sheet = sheet;
          s.alert = null;
          s.ret = from;
          if (change) change(s);
        },
        { sheet: true, focus: focus }
      );
    }
    // From the share sheet back to the receipt it came from.
    function backToReceipt() {
      go(
        function (s) {
          s.sheet = { kind: 'receipt', id: s.sheet.id };
        },
        { sheet: true, swap: true, focus: 'receipt-share' }
      );
    }
    function closeSheet() {
      go({ sheet: null }, { focus: S.ret });
    }
    function openAlert(alert, from, focus) {
      go(
        function (s) {
          s.alert = alert;
          s.sheet = null;
          if (from) s.ret = from;
        },
        { alert: true, focus: focus }
      );
    }
    function closeAlert() {
      go({ alert: null }, { focus: S.ret });
    }

    // A face scan (a short scan, then a check), or a moment's wait when the scan is off; then the action.
    function authorize(kind) {
      if (S.auth) return;
      var face = !!S.prefs.face;
      var id = (S.authId || 0) + 1;
      go(
        function (s) {
          s.auth = { kind: kind, phase: face ? 'scan' : 'busy' };
          s.authId = id;
        },
        { auth: true }
      );
      ctx.later(face ? 900 : 700, function (s) {
        if (!s.auth || s.authId !== id) return;
        if (face) s.auth.phase = 'ok';
        else {
          s.auth = null;
          finish(s, kind);
        }
      });
      if (face)
        ctx.later(1500, function (s) {
          if (!s.auth || s.authId !== id) return;
          s.auth = null;
          finish(s, kind);
        });
    }
    function finish(s, kind) {
      if (kind === 'send') completeSend(s);
      else if (kind === 'topup') completeTopup(s);
      else if (kind === 'bills') completeBills(s);
      else if (kind === 'pin') showPin(s);
      else if (kind === 'signin') {
        s.out = false;
        s.tab = 0;
        s.stack = [];
        s.fx = { page: 'fade', focus: 'tab-0' };
        banner(s, 'welcome');
      }
    }
    function addTx(s, t) {
      t.id = s.seq++;
      t.ref = -1;
      t.day = 0;
      t.t = [9, 41];
      s.txs.unshift(t);
      s.fresh = t.id;
      return t.id;
    }
    function completeSend(s) {
      var d = s.send;
      var amt = Number(d.raw);
      s.countFrom = s.balance;
      s.balance = round2(s.balance - amt);
      var id = addTx(s, {
        cat: 5,
        amount: -amt,
        contact: d.to,
        method: 2,
        note: d.note.trim(),
        purpose: d.purpose,
        receipt: true
      });
      d.last = id;
      s.stack = [{ to: 'done', id: id }];
      s.fx = { page: 'push', from: { to: 'review' }, focus: 'receipt' };
      banner(s, 'sent', { n: amt, c: d.to });
    }
    function completeTopup(s) {
      var amt = TOPUP[s.top.amt];
      s.countFrom = s.balance;
      s.balance = round2(s.balance + amt);
      addTx(s, { cat: 7, amount: amt, kind: 'topup', method: 3 });
      s.sheet = null;
      s.fx = { focus: s.ret };
      banner(s, 'topup', { n: amt });
    }
    function completeBills(s) {
      var total = 0;
      BILLS.forEach(function (b, i) {
        if (!s.bills.pick[i] || s.bills.paid[i]) return;
        total = round2(total + b[0]);
        addTx(s, { cat: 3, amount: -b[0], kind: 'bill', bill: i, method: 1, card: 0 });
        s.bills.paid[i] = true;
        s.bills.pick[i] = false;
      });
      s.countFrom = s.balance;
      s.balance = round2(s.balance - total);
      s.sheet = null;
      s.fx = { focus: s.ret };
      banner(s, 'paid', { n: total });
    }
    function showPin(s) {
      var id = (s.pinId || 0) + 1;
      s.pinId = id;
      s.pin = { card: s.card, secs: PIN_SECONDS };
      s.fx = { pin: true, focus: 'pin' };
      (function tick() {
        ctx.later(1000, function (st) {
          if (st.pinId !== id || !st.pin) return;
          st.pin.secs--;
          if (st.pin.secs <= 0) st.pin = null;
          else tick();
        });
      })();
    }

    // The deck: the card in front moves, the one behind comes forward.
    function moveCard(to, dx, focus) {
      if (to < 0 || to >= CARDS.length || to === S.card) return;
      var from = S.card;
      var effects = { deck: { from: from, dx: dx || 0 } };
      if (focus || S.flip) effects.focus = focus || 'card-face';
      go(function (s) {
        s.card = to;
        s.flip = false;
        s.showNum = false;
      }, effects);
    }
    function flipCard(to) {
      go(
        function (s) {
          s.flip = to;
          if (!to) s.showNum = false;
        },
        { flip: true, focus: to ? 'card-turn' : 'card-face' }
      );
    }
    function toggleFreeze() {
      var i = S.card;
      var on = !S.cardSet[i].frozen;
      go(
        function (s) {
          s.cardSet[i].frozen = on;
          banner(s, on ? 'frozen' : 'unfrozen', { card: i });
        },
        { frost: on ? i + 1 : 0 }
      );
    }

    /* ---------- the pages ---------- */

    // A page: the shell's header (iOS's glass round keys over the content, Material's top app bar) and its scrolling
    // content (app.body: pull to refresh where o.onRefresh is given). A tab's page (o.large) has a large title in the
    // page when the shell's header is large, and the bar shows it once the page scrolls; else the bar holds it. A
    // pushed page (o.back) has its title in the bar.
    function page(name, o) {
      o = o || {};
      var p = el('div', 'wl-page' + (o.cls ? ' ' + o.cls : ''));
      var big = !!o.large && shell.header === 'large';
      var bar = kit.header(o.title || o.large || '', {
        lead: o.lead,
        trail: o.trail,
        back: o.back,
        backK: 'back',
        backIcon: o.back ? backIcon() : null,
        backLabel: T.back,
        size: o.large ? shell.header : shell.header === 'large' ? 'inline' : shell.header
      });
      var backK = o.back && bar.querySelector('[data-k="back"]');
      if (backK && !md) backK.classList.add('wl-backkey');
      if (big) {
        var title = bar.querySelector('h1');
        title.textContent = o.large;
        title.setAttribute('data-large', 'true');
      }
      p.appendChild(bar);
      var sc = kit.body(null, { k: name, onRefresh: o.onRefresh, notabs: o.notabs });
      if (big) sc.appendChild(el('h2', CL.large, o.large));
      if (!quiet && ctx.live) {
        var mark = function () {
          if (sc.scrollTop > 36) bar.setAttribute('data-scrolled', 'true');
          else bar.removeAttribute('data-scrolled');
        };
        sc.addEventListener(
          'scroll',
          function () {
            scrolls[name] = sc.scrollTop;
            mark();
          },
          { passive: true }
        );
        after.push(mark);
      }
      p.appendChild(sc);
      return { node: p, scroll: sc, bar: bar };
    }

    function section(title, link) {
      var s = el('div', 'wl-section');
      s.appendChild(el('h3', null, title));
      if (link) s.appendChild(link);
      return s;
    }

    function txRow(t) {
      var b = button(CL.cell + ' wl-tx', null, 'tx-' + t.id);
      if (t.contact !== undefined && t.contact !== null) b.appendChild(avatar(t.contact));
      else b.appendChild(tile(CAT[t.cat][0], CAT[t.cat][1]));
      b.appendChild(cellMain(nameOf(t), subOf(t)));
      var a = el('span', 'wl-amt', signed(t.amount));
      if (t.amount > 0) a.setAttribute('data-in', 'true');
      b.appendChild(a);
      b.addEventListener('click', function () {
        push({ to: 'tx', id: t.id }, 'tx-' + t.id);
      });
      return b;
    }
    // A move's row actions (Activity, swipe on in the app shell; the keys row-<id>-more and row-<id>-act-N): its
    // receipt, splitting it, reporting it, as on its details page.
    function txActions(t) {
      var X = T.tx;
      var rk = 'row-' + t.id + '-more';
      var acts = [];
      if (t.receipt || (t.contact !== undefined && t.contact !== null && t.amount < 0))
        acts.push({
          label: X.swipe[0],
          icon: glyph('doc'),
          tone: 'primary',
          run: function () {
            openSheet({ kind: 'receipt', id: t.id }, rk, 'receipt-close');
          }
        });
      if (t.amount < 0 && t.cat !== 5 && !t.split)
        acts.push({
          label: X.swipe[1],
          icon: glyph('split'),
          run: function () {
            openSheet({ kind: 'split', id: t.id }, rk, 'split-0', function (s) {
              s.split = [false, false, false, false, false, false];
              s.splitTried = false;
            });
          }
        });
      if (!t.report)
        acts.push({
          label: X.swipe[2],
          icon: glyph('flag'),
          tone: 'danger',
          run: function () {
            openSheet({ kind: 'report', id: t.id }, rk, 'reason-0', function (s) {
              s.report = { reason: -1, text: '', tried: false, sending: false };
            });
          }
        });
      return acts;
    }
    // Pulling Home or Activity down (or its «Refresh» key) brings the balance and the moves up to date.
    function synced(s) {
      banner(s, 'synced');
    }
    // The moves by day, in order: a caption and a list for each day (with swipe: each row's actions).
    function txGroups(into, txs, swipes) {
      var days = [];
      var by = {};
      txs.forEach(function (t) {
        if (!by[t.day]) {
          by[t.day] = [];
          days.push(t.day);
        }
        by[t.day].push(t);
      });
      days.sort(function (a, b) {
        return a - b;
      });
      days.forEach(function (d) {
        into.appendChild(caption(dayOf(d)));
        var ul = list('wl-list');
        by[d].forEach(function (t) {
          var li;
          if (swipes) {
            li = kit.swipeRow(txRow(t), { k: 'row-' + t.id, title: nameOf(t), actions: txActions(t) });
            ul.appendChild(li);
          } else li = item(ul, txRow(t));
          if (!quiet && S.fresh === t.id) li.setAttribute('data-new', 'true');
        });
        into.appendChild(ul);
      });
    }

    function cardNode(i, live) {
      var c = CARDS[i];
      var set = S.cardSet[i];
      var flipped = live && S.flip;
      var wrap = el('div', 'wl-card');
      wrap.setAttribute('data-flip', String(flipped));
      var front = live ? button('wl-face wl-front', null, 'card-face') : el('div', 'wl-face wl-front');
      front.setAttribute('data-face', c.face);
      if (live) {
        front.setAttribute(
          'aria-label',
          fill(T.cards.front, { name: cardName(i), n: digits(c.num[3], 4) }) +
            (set.frozen ? T.comma + T.cards.frozen : '')
        );
        front.addEventListener('click', function () {
          if (Date.now() - dragAt < 400) return;
          flipCard(true);
        });
        if (flipped) front.setAttribute('inert', '');
      }
      var top = el('span', 'wl-face-top');
      var brand = el('span', 'wl-brand');
      brand.appendChild(glyph('wallet'));
      brand.appendChild(el('span', null, T.app));
      top.appendChild(brand);
      top.appendChild(el('span', 'wl-kind', T.cards.items[i][2]));
      front.appendChild(top);
      var chipRow = el('span', 'wl-chip-row');
      chipRow.setAttribute('aria-hidden', 'true');
      chipRow.appendChild(el('span', 'wl-chip'));
      chipRow.appendChild(glyph('wave'));
      front.appendChild(chipRow);
      var pan = el('span', 'wl-pan', '•••• ' + digits(c.num[3], 4));
      pan.setAttribute('dir', 'ltr');
      pan.setAttribute('aria-hidden', 'true');
      front.appendChild(pan);
      var foot = el('span', 'wl-face-foot');
      foot.setAttribute('aria-hidden', 'true');
      var holder = el('span', 'wl-holder', T.cards.holder);
      holder.setAttribute('dir', 'ltr');
      foot.appendChild(holder);
      var exp = el('span', 'wl-exp', digits(c.exp[0], 2) + '/' + digits(c.exp[1], 2));
      exp.setAttribute('dir', 'ltr');
      foot.appendChild(exp);
      front.appendChild(foot);
      if (set.frozen) {
        var frost = el('span', 'wl-frost');
        frost.setAttribute('aria-hidden', 'true');
        if (fx.frost === i + 1) frost.setAttribute('data-enter', 'true');
        frost.appendChild(glyph('snow'));
        frost.appendChild(el('span', null, T.cards.frozen));
        front.appendChild(frost);
      }
      wrap.appendChild(front);
      if (!live) return wrap;

      var back = el('div', 'wl-face wl-back');
      back.setAttribute('data-face', c.face);
      if (!flipped) {
        back.setAttribute('inert', '');
        back.setAttribute('aria-hidden', 'true');
      }
      back.appendChild(el('span', 'wl-stripe'));
      var nf = el('span', 'wl-field');
      nf.appendChild(el('small', null, T.cards.number));
      var full = S.showNum
        ? c.num
            .map(function (g) {
              return digits(g, 4);
            })
            .join(' ')
        : '•••• •••• •••• ' + digits(c.num[3], 4);
      var fn = el('strong', 'wl-pan', full);
      fn.setAttribute('dir', 'ltr');
      nf.appendChild(fn);
      back.appendChild(nf);
      var row = el('span', 'wl-back-row');
      var ef = el('span', 'wl-field');
      ef.appendChild(el('small', null, T.cards.expiry));
      var ev = el('strong', null, digits(c.exp[0], 2) + '/' + digits(c.exp[1], 2));
      ev.setAttribute('dir', 'ltr');
      ef.appendChild(ev);
      row.appendChild(ef);
      var cf = el('span', 'wl-field');
      cf.appendChild(el('small', null, T.cards.cvv));
      cf.appendChild(el('strong', null, S.showNum ? digits(c.cvv, 3) : '•••'));
      row.appendChild(cf);
      var keys = el('span', 'wl-back-row');
      var show = button('wl-mini', null, 'card-num');
      show.setAttribute('aria-pressed', String(!!S.showNum));
      show.appendChild(glyph(S.showNum ? 'eyeOff' : 'eye'));
      show.appendChild(el('span', null, T.cards.show));
      show.addEventListener('click', function () {
        go(function (s) {
          s.showNum = !s.showNum;
        });
      });
      keys.appendChild(show);
      var turn = button('wl-turn', null, 'card-turn');
      turn.setAttribute('aria-label', T.cards.turn);
      turn.appendChild(glyph('turn'));
      turn.addEventListener('click', function () {
        flipCard(false);
      });
      keys.appendChild(turn);
      back.appendChild(row);
      back.appendChild(keys);
      wrap.appendChild(back);
      return wrap;
    }

    // The card in front follows the pointer; a swipe far enough brings the next one (or the one before).
    function drag(slot) {
      if (!ctx.live) return;
      var x0 = null;
      var dx = 0;
      var id = null;
      var scale = 1;
      slot.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest && e.target.closest('.wl-back button')) return;
        x0 = e.clientX;
        dx = 0;
        id = e.pointerId;
        var r = slot.getBoundingClientRect();
        scale = slot.offsetWidth ? r.width / slot.offsetWidth || 1 : 1;
      });
      slot.addEventListener('pointermove', function (e) {
        if (x0 === null || e.pointerId !== id) return;
        dx = e.clientX - x0;
        if (Math.abs(dx) > 6) {
          try {
            if (!slot.hasPointerCapture(id)) slot.setPointerCapture(id);
          } catch (er) {}
          slot.style.transform = 'translateX(' + dx / scale + 'px) rotate(' + dx / scale / 60 + 'deg)';
        }
      });
      function end() {
        if (x0 === null) return;
        var moved = dx / scale;
        x0 = null;
        dx = 0;
        if (Math.abs(moved) <= 6) {
          slot.style.transform = '';
          return;
        }
        dragAt = Date.now();
        var to = S.card + (moved < 0 ? 1 : -1) * (rtl ? -1 : 1);
        if (Math.abs(moved) > 50 && to >= 0 && to < CARDS.length) moveCard(to, moved);
        else {
          var was = slot.style.transform;
          slot.style.transform = '';
          if (moving && slot.animate)
            slot.animate([{ transform: was }, { transform: 'none' }], { duration: 320, easing: EASE });
        }
      }
      slot.addEventListener('pointerup', end);
      slot.addEventListener('pointercancel', end);
    }

    function deck() {
      var region = el('section', 'wl-cards');
      region.setAttribute('aria-roledescription', T.cards.kind);
      region.setAttribute('aria-label', T.cards.label);
      var box = el('div', 'wl-deck');
      var space = el('div', 'wl-deck-space');
      space.setAttribute('aria-hidden', 'true');
      box.appendChild(space);
      CARDS.forEach(function (c, i) {
        var at = i === S.card ? 'cur' : i === S.card + 1 ? 'next' : i === S.card - 1 ? 'prev' : 'far';
        var slot = el('div', 'wl-slot');
        slot.setAttribute('data-at', at);
        slot.setAttribute('data-i', String(i));
        if (at === 'far') slot.setAttribute('data-side', i > S.card ? 'next' : 'prev');
        if (at === 'cur') {
          slot.setAttribute('role', 'group');
          slot.setAttribute('aria-roledescription', T.cards.slideKind);
          slot.setAttribute('aria-label', fill(T.cards.slide, { n: num(i + 1), total: num(CARDS.length) }));
          slot.appendChild(cardNode(i, true));
          drag(slot);
        } else {
          slot.setAttribute('aria-hidden', 'true');
          slot.appendChild(cardNode(i, false));
          slot.addEventListener('click', function () {
            if (Date.now() - dragAt > 400) moveCard(i);
          });
        }
        box.appendChild(slot);
      });
      region.appendChild(box);
      var dots = el('div', 'wl-dots');
      CARDS.forEach(function (c, i) {
        var d = button(null, null, 'dot-' + i);
        d.setAttribute('aria-label', fill(T.cards.slide, { n: num(i + 1), total: num(CARDS.length) }));
        if (i === S.card) d.setAttribute('aria-current', 'true');
        d.addEventListener('click', function () {
          moveCard(i);
        });
        dots.appendChild(d);
      });
      region.appendChild(dots);
      region.addEventListener('keydown', function (e) {
        var by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        var to = S.card + by;
        if (to < 0 || to >= CARDS.length) return;
        var onDot = e.target.closest && e.target.closest('.wl-dots');
        moveCard(to, 0, onDot ? 'dot-' + to : null);
      });
      return region;
    }

    function ring() {
      var parts = spending();
      var total = 0;
      parts.forEach(function (p) {
        total += p[1];
      });
      var scaleTo = Math.max(BUDGET, total);
      var at = 0;
      var stops = parts.map(function (p) {
        var a = at;
        at += (p[1] / scaleTo) * 100;
        return 'var(--color-' + CAT[p[0]][1] + ') ' + a.toFixed(2) + '% ' + at.toFixed(2) + '%';
      });
      var r = el('span', 'wl-ring');
      r.setAttribute('aria-hidden', 'true');
      r.style.background =
        'conic-gradient(' +
        stops
          .concat(['color-mix(in srgb, var(--color-on-surface) 10%, transparent) ' + at.toFixed(2) + '% 100%'])
          .join(', ') +
        ')';
      if (moving && !S.ringShown) {
        r.setAttribute('data-enter', 'true');
        S.ringShown = true;
      }
      var mid = el('span');
      mid.appendChild(el('strong', null, num(Math.round(total))));
      mid.appendChild(mix('small', null, [unit()]));
      r.appendChild(mid);
      var legend = el('ul', 'wl-legend');
      var shown = parts.slice(0, 4);
      var rest = 0;
      parts.slice(4).forEach(function (p) {
        rest += p[1];
      });
      shown.forEach(function (p) {
        var li = el('li');
        var d = el('span', 'wl-dot wl-tone');
        d.setAttribute('data-tone', CAT[p[0]][1]);
        li.appendChild(d);
        li.appendChild(el('span', null, T.cats[p[0]]));
        li.appendChild(el('b', null, num(Math.round(p[1]))));
        legend.appendChild(li);
      });
      if (rest) {
        var li = el('li');
        var d = el('span', 'wl-dot');
        d.setAttribute('data-tone', 'none');
        li.appendChild(d);
        li.appendChild(el('span', null, T.spend.others));
        li.appendChild(el('b', null, num(Math.round(rest))));
        legend.appendChild(li);
      }
      var row = el('div', 'wl-ring-row');
      row.appendChild(r);
      row.appendChild(legend);
      return row;
    }

    // Sending money starts on the contacts (from the Send key on Home, or the shell's floating key).
    function startSend(e) {
      var from = (e && e.currentTarget && e.currentTarget.getAttribute('data-k')) || 'act-send';
      go(
        function (s) {
          s.send = blankSend();
          s.stack.push({ to: 'contacts', from: from });
          s.appSwipe = null;
        },
        { page: 'push', focus: 'c-q' }
      );
    }

    function homePage() {
      var me = round(el('span', null, T.hello[2]), T.me, 'me', function () {
        switchTab(3, 'tab-3');
      });
      me.classList.add('wl-me-key');
      var bell = round(ctx.icon('bell'), T.bell, 'bell', function () {
        push({ to: 'notifs' }, 'bell');
      });
      if (!S.seen) {
        var ping = el('span', 'wl-ping');
        ping.setAttribute('aria-hidden', 'true');
        bell.appendChild(ping);
      }
      var p = page('home', {
        lead: [me],
        trail: [bell],
        large: fill(T.hello[0], { name: T.hello[1] }),
        onRefresh: synced
      });
      var sc = p.scroll;

      var bal = el('section', 'wl-bal');
      bal.setAttribute('aria-labelledby', 'wl-bal-label');
      var lab = el('div', 'wl-bal-label');
      var lt = el('span', null, T.balance[0]);
      lt.id = 'wl-bal-label';
      lab.appendChild(lt);
      var eye = button('wl-eye', null, 'eye');
      eye.setAttribute('aria-label', T.balance[2]);
      eye.setAttribute('aria-pressed', String(!!S.hideBal));
      eye.appendChild(glyph(S.hideBal ? 'eyeOff' : 'eye'));
      eye.addEventListener('click', function () {
        go(function (s) {
          s.hideBal = !s.hideBal;
        });
      });
      lab.appendChild(eye);
      bal.appendChild(lab);
      var big = el('div', 'wl-big');
      big.setAttribute('data-hidden', String(!!S.hideBal));
      var figure = el('span', 'wl-balance', S.hideBal ? '••••••' : money(S.balance));
      if (S.hideBal) {
        figure.setAttribute('aria-hidden', 'true');
        big.appendChild(el('span', 'wl-sr', T.balance[3]));
      }
      // The unit on the left of the number: after it in Arabic, before it in English.
      var unitBal = mix('small', null, [unit()]);
      if (!rtl) big.appendChild(unitBal);
      big.appendChild(figure);
      if (rtl) big.appendChild(unitBal);
      bal.appendChild(big);
      bal.appendChild(el('span', 'wl-bal-sub', fill(T.balance[1], { n: digits(ACCOUNT, 4) })));
      sc.appendChild(bal);
      // The balance counts to its new value once, when Home shows after a payment.
      if (!quiet && S.countFrom !== null && S.countFrom !== undefined) {
        var from = S.countFrom;
        var to = S.balance;
        S.countFrom = null;
        if (moving && !S.hideBal && root.requestAnimationFrame)
          after.push(function () {
            var t0 = Date.now();
            if (counting && root.cancelAnimationFrame) root.cancelAnimationFrame(counting);
            (function step() {
              var k = Math.min(1, (Date.now() - t0) / 700);
              var e = 1 - Math.pow(1 - k, 3);
              if (figure.isConnected) figure.textContent = money(round2(from + (to - from) * e));
              if (k < 1 && figure.isConnected) counting = root.requestAnimationFrame(step);
            })();
          });
      }

      sc.appendChild(deck());

      var acts = el('div', 'wl-acts');
      [
        ['send', 'act-send'],
        ['request', 'act-request'],
        ['topup', 'act-topup'],
        ['bills', 'act-bills']
      ].forEach(function (a, i) {
        var b = button('wl-act', null, a[1]);
        if (i === 0) b.setAttribute('data-main', 'true');
        else b.setAttribute('aria-haspopup', 'dialog');
        var ic = el('span', 'wl-act-icon');
        ic.setAttribute('aria-hidden', 'true');
        ic.appendChild(glyph(a[0]));
        b.appendChild(ic);
        b.appendChild(el('span', null, T.actions[i]));
        b.addEventListener('click', function (e) {
          if (i === 0) startSend(e);
          else if (i === 1)
            openSheet({ kind: 'request' }, opener(e), 'rq-0', function (s) {
              s.req = { who: -1, raw: '', tried: false };
            });
          else if (i === 2) openSheet({ kind: 'topup' }, opener(e), 'tp-go');
          else openSheet({ kind: 'bills' }, opener(e), 'bl-close');
        });
        acts.appendChild(b);
      });
      sc.appendChild(acts);

      var seeAll = button('wl-link', T.all, 'see-all');
      seeAll.addEventListener('click', function () {
        switchTab(2, 'tab-2', function (s) {
          s.chip = 0;
          s.aq = '';
        });
      });
      sc.appendChild(section(T.recent, seeAll));
      txGroups(sc, S.txs.slice(0, 5));

      var card = ctx.card(T.spend.title, fill(T.spend.of, { money: saidText(BUDGET) }));
      card.classList.add('wl-spend');
      card.appendChild(ring());
      var see = recipe(T.spend.see, 'see-spending');
      see.addEventListener('click', function () {
        switchTab(2, 'tab-2', function (s) {
          s.chip = 2;
          s.aq = '';
        });
      });
      card.appendChild(see);
      sc.appendChild(card);
      if (!quiet) S.fresh = 0;
      return p.node;
    }

    function notifsPage() {
      var p = page('notifs', { back: pop, title: T.notifs.title });
      if (!quiet && !S.seen) S.seen = true;
      var ul = list();
      T.notifs.items.forEach(function (n, i) {
        var c = el('div', CL.cell);
        c.appendChild(tile(NOTIFS[i][1], NOTIFS[i][2]));
        var m = el('span', CL.main);
        var head = el('span', 'wl-banner-head');
        head.appendChild(el('strong', null, n[0]));
        head.appendChild(el('span', null, n[2]));
        m.appendChild(head);
        var v = NOTIFS[i][0];
        m.appendChild(mix('span', CL.sub, [ctx.rich(n[1], i === 2 ? { date: dueOf(v) } : { money: said(v) })]));
        c.appendChild(m);
        item(ul, c);
      });
      p.scroll.appendChild(ul);
      return p.node;
    }

    function cardsPage() {
      var C = T.cardsTab;
      var i = S.card;
      var set = S.cardSet[i];
      var p = page('cards', { large: C.title });
      var sc = p.scroll;
      var seg = el('div', CL.seg);
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', C.pick);
      CARDS.forEach(function (c, j) {
        var b = button(null, T.cards.items[j][1], 'pick-' + j);
        b.setAttribute('aria-pressed', String(j === i));
        b.addEventListener('click', function () {
          if (j !== S.card)
            go(function (s) {
              s.card = j;
              s.flip = false;
              s.showNum = false;
            });
        });
        seg.appendChild(b);
      });
      sc.appendChild(seg);
      var holder = el('div', 'wl-big-card');
      holder.appendChild(cardNode(i, true));
      sc.appendChild(holder);
      if (CARDS[i].credit) {
        var cr = CARDS[i].credit;
        var box = el('div', 'wl-credit');
        box.appendChild(mix('span', null, [ctx.rich(C.credit, { a: said(cr[0] - cr[1]), b: said(cr[0]) })]));
        var m = el('span', 'wl-meter');
        m.setAttribute('aria-hidden', 'true');
        var f = el('span');
        f.style.inlineSize = Math.round(((cr[0] - cr[1]) / cr[0]) * 100) + '%';
        m.appendChild(f);
        box.appendChild(m);
        sc.appendChild(box);
      }

      var acts = el('div', 'wl-acts wl-acts--three');
      [
        ['snow', 'q-freeze'],
        ['lock', 'q-pin'],
        ['wallet', 'q-wallet']
      ].forEach(function (a, j) {
        var b = button('wl-act', null, a[1]);
        var ic = el('span', 'wl-act-icon');
        ic.setAttribute('aria-hidden', 'true');
        ic.appendChild(glyph(a[0]));
        b.appendChild(ic);
        b.appendChild(el('span', null, C.quick[j]));
        if (j === 0) {
          b.setAttribute('aria-pressed', String(set.frozen));
          b.addEventListener('click', toggleFreeze);
        } else if (j === 1) {
          b.setAttribute('aria-haspopup', 'dialog');
          b.addEventListener('click', function (e) {
            openAlert({ kind: 'pin' }, opener(e), 'pin-cancel');
          });
        } else {
          if (S.inWallet[i]) b.disabled = true;
          else b.setAttribute('aria-haspopup', 'dialog');
          b.addEventListener('click', function (e) {
            openSheet({ kind: 'wallet' }, opener(e), 'w-next', function (s) {
              s.wallet = 0;
            });
          });
        }
        acts.appendChild(b);
      });
      sc.appendChild(acts);

      sc.appendChild(caption(C.controls));
      var ctl = list();
      item(ctl, switchCell(set.frozen, C.freeze[0], C.freeze[1], 'sw-freeze', 'snow', 'info', toggleFreeze));
      [
        ['online', 'globe', 'secondary'],
        ['tap', 'wave', 'success'],
        ['abroad', 'pin', 'warning']
      ].forEach(function (r) {
        item(
          ctl,
          switchCell(set[r[0]], C[r[0]][0], C[r[0]][1], 'sw-' + r[0], r[1], r[2], function () {
            go(function (s) {
              s.cardSet[i][r[0]] = !s.cardSet[i][r[0]];
            });
          })
        );
      });
      sc.appendChild(ctl);
      sc.appendChild(el('p', CL.foot, set.frozen ? C.frozenFoot : C.openFoot));

      sc.appendChild(caption(C.limits, 'wl-limits'));
      var lim = list('ios-list--plain');
      lim.setAttribute('aria-labelledby', 'wl-limits');
      LIMITS.forEach(function (L, j) {
        if (j === 1 && i === 2) return; // a virtual card draws no cash
        var box = el('div', 'wl-range');
        var head = el('div', 'wl-range-head');
        var lab = el('label', null, C.limitRows[j]);
        lab.setAttribute('for', 'wl-limit-' + j);
        head.appendChild(lab);
        var out = mix('output', null, [said(set.limits[j])]);
        out.setAttribute('for', 'wl-limit-' + j);
        head.appendChild(out);
        box.appendChild(head);
        var r = key(el('input'), 'limit-' + j);
        r.type = 'range';
        r.id = 'wl-limit-' + j;
        r.min = '0';
        r.max = String(L[0]);
        r.step = String(L[1]);
        r.value = String(set.limits[j]);
        r.setAttribute('aria-valuetext', saidText(set.limits[j]));
        track(r, set.limits[j], L[0]);
        r.addEventListener('input', function () {
          var v = Number(r.value);
          track(r, v, L[0]);
          out.textContent = '';
          out.appendChild(said(v));
          r.setAttribute('aria-valuetext', saidText(v));
          ctx.keep(function (s) {
            s.cardSet[i].limits[j] = v;
          });
        });
        r.addEventListener('change', function () {
          go(function (s) {
            banner(s, 'limits', { card: i });
          });
        });
        box.appendChild(r);
        item(lim, box);
      });
      sc.appendChild(lim);
      sc.appendChild(el('p', CL.foot, C.limitFoot));

      sc.appendChild(caption(C.more));
      var more = list();
      var showing = S.pin && S.pin.card === i;
      if (showing) {
        var pc = el('div', CL.cell);
        pc.setAttribute('role', 'status');
        pc.appendChild(tile('lock', 'danger'));
        var m2 = el('span', CL.main);
        m2.appendChild(el('span', CL.sub, C.pinLabel));
        var code = el('span', 'wl-pin-code');
        code.setAttribute('dir', 'ltr');
        if (fx.pin) code.setAttribute('data-enter', 'true');
        CARDS[i].pin.forEach(function (d) {
          code.appendChild(el('span', null, num(d)));
        });
        m2.appendChild(code);
        c2sub(m2, fill(C.pinHides, { n: num(S.pin.secs) }));
        pc.appendChild(m2);
        key(pc, 'pin');
        pc.tabIndex = -1;
        item(more, pc);
      } else {
        var pb = button(CL.cell, null, 'pin');
        pb.setAttribute('aria-haspopup', 'dialog');
        pb.appendChild(tile('lock', 'danger'));
        pb.appendChild(cellMain(C.pin));
        pb.appendChild(chev());
        pb.addEventListener('click', function (e) {
          openAlert({ kind: 'pin' }, opener(e), 'pin-cancel');
        });
        item(more, pb);
      }
      if (S.inWallet[i]) {
        var wc = el('div', CL.cell);
        wc.appendChild(tile('wallet', 'primary'));
        wc.appendChild(cellMain(C.wallet[1]));
        wc.appendChild(check());
        key(wc, 'wallet');
        wc.tabIndex = -1;
        item(more, wc);
      } else {
        var wb = button(CL.cell, null, 'wallet');
        wb.setAttribute('aria-haspopup', 'dialog');
        wb.appendChild(tile('wallet', 'primary'));
        wb.appendChild(cellMain(C.wallet[0]));
        wb.appendChild(chev());
        wb.addEventListener('click', function (e) {
          openSheet({ kind: 'wallet' }, opener(e), 'w-next', function (s) {
            s.wallet = 0;
          });
        });
        item(more, wb);
      }
      sc.appendChild(more);
      return p.node;
    }
    // The slider's fill, from the start side to the knob's middle.
    function track(r, v, max) {
      var at = 'calc(14px + (100% - 28px) * ' + (max ? v / max : 0).toFixed(4) + ')';
      r.style.backgroundImage =
        'linear-gradient(' +
        (rtl ? 270 : 90) +
        'deg, var(--color-primary) 0 ' +
        at +
        ', color-mix(in srgb, var(--color-on-surface) 16%, transparent) ' +
        at +
        ' 100%)';
    }
    function c2sub(m, text) {
      m.appendChild(el('span', CL.sub, text));
    }

    function activityPage() {
      var A = T.activity;
      var p = page('activity', { large: A.title, onRefresh: synced });
      var sc = p.scroll;
      sc.appendChild(
        searchField(
          S.aq,
          A.search,
          A.clear,
          'a-q',
          function (v) {
            go({ aq: v });
          },
          function () {
            go({ aq: '' }, { focus: 'a-q' });
          }
        )
      );
      var chips = el('div', 'wl-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', A.filter);
      A.chips.forEach(function (c, i) {
        var b = button('wl-chipk', c, 'chip-' + i);
        b.setAttribute('aria-pressed', String(S.chip === i));
        b.addEventListener('click', function () {
          go({ chip: i });
        });
        chips.appendChild(b);
      });
      sc.appendChild(chips);
      var inSum = 0;
      var outSum = 0;
      S.txs.forEach(function (t) {
        if (t.amount > 0) inSum += t.amount;
        else outSum -= t.amount;
      });
      var totals = el('div', 'wl-totals');
      [
        [A.in, inSum, true],
        [A.out, outSum, false]
      ].forEach(function (x) {
        var b = el('div', 'wl-total');
        if (x[2]) b.setAttribute('data-in', 'true');
        b.appendChild(el('span', null, x[0]));
        b.appendChild(el('strong', null, money(round2(x[1]))));
        totals.appendChild(b);
      });
      sc.appendChild(totals);
      var q = S.aq.trim().toLowerCase();
      var shown = S.txs.filter(function (t) {
        if (S.chip === 1 && !(t.amount > 0)) return false;
        if (S.chip === 2 && !(t.amount < 0 && t.cat !== 5)) return false;
        if (S.chip === 3 && t.cat !== 5) return false;
        if (q && (nameOf(t) + ' ' + T.cats[t.cat] + ' ' + placeOf(t)).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      var results = el('div', 'wl-results');
      results.setAttribute('aria-live', 'polite');
      if (shown.length) txGroups(results, shown, true);
      else results.appendChild(empty(A.empty));
      sc.appendChild(results);
      if (!quiet) S.fresh = 0;
      return p.node;
    }

    function txPage(t) {
      var X = T.tx;
      var p = page('tx-' + t.id, { back: pop, title: X.title });
      var sc = p.scroll;
      var hero = el('div', 'wl-hero');
      var hasContact = t.contact !== undefined && t.contact !== null;
      hero.appendChild(hasContact ? avatar(t.contact, 'l') : tile(CAT[t.cat][0], CAT[t.cat][1]));
      hero.appendChild(el('strong', 'wl-tx-name', nameOf(t)));
      var amt = mix('span', 'wl-hero-amt', [
        cash(t.amount, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' })
      ]);
      if (t.amount > 0) amt.setAttribute('data-in', 'true');
      hero.appendChild(amt);
      hero.appendChild(el('small', null, fill(T.receipt.date, { day: dayOf(t.day), time: timeOf(t) })));
      var pill = el('span', 'wl-pill');
      pill.appendChild(ctx.icon('check'));
      pill.appendChild(el('span', null, X.status));
      hero.appendChild(pill);
      sc.appendChild(hero);
      if (t.map !== undefined && t.map !== null) {
        var map = el('div', 'wl-map');
        map.setAttribute('role', 'img');
        map.setAttribute('aria-label', fill(X.map, { name: nameOf(t) }));
        map.style.backgroundPosition = '0 0, 0 0, 0 ' + t.map * 13 + 'px, ' + t.map * 19 + 'px 0';
        var pin = el('span', 'wl-pin');
        pin.setAttribute('aria-hidden', 'true');
        pin.appendChild(glyph('pin'));
        map.appendChild(pin);
        var lab = el('span', 'wl-map-label');
        lab.setAttribute('aria-hidden', 'true');
        lab.appendChild(glyph('pin'));
        lab.appendChild(el('span', null, placeOf(t)));
        map.appendChild(lab);
        sc.appendChild(map);
      }
      var rows = list('ios-list--plain');
      item(rows, kv(X.rows[0], T.cats[t.cat]));
      if (t.card !== undefined && t.card !== null)
        item(rows, kv(X.rows[1], cardName(t.card), '•••• ' + digits(CARDS[t.card].num[3], 4)));
      else item(rows, kv(X.rows[2], fill(T.send.account, { n: digits(ACCOUNT, 4) })));
      item(rows, kv(X.rows[3], X.methods[t.method]));
      item(rows, kv(X.rows[4], digits(2611300000 + t.id * 7919)));
      if (t.note) item(rows, kv(X.rows[5], t.note));
      sc.appendChild(rows);

      sc.appendChild(caption(X.actions));
      var acts = list();
      if (t.receipt || (hasContact && t.amount < 0)) {
        var rb = button(CL.cell, null, 'tx-receipt');
        rb.setAttribute('aria-haspopup', 'dialog');
        rb.appendChild(tile('doc', 'primary'));
        rb.appendChild(cellMain(X.receipt));
        rb.appendChild(chev());
        rb.addEventListener('click', function (e) {
          openSheet({ kind: 'receipt', id: t.id }, opener(e), 'receipt-close');
        });
        item(acts, rb);
      }
      if (t.amount < 0 && t.cat !== 5) {
        if (t.split) {
          var sd = el('div', CL.cell);
          sd.appendChild(tile('split', 'secondary'));
          sd.appendChild(cellMain(ctx.rich(X.splitDone, { money: cash(t.split) })));
          sd.appendChild(check());
          key(sd, 'split');
          sd.tabIndex = -1;
          item(acts, sd);
        } else {
          var sb = button(CL.cell, null, 'split');
          sb.setAttribute('aria-haspopup', 'dialog');
          sb.appendChild(tile('split', 'secondary'));
          sb.appendChild(cellMain(X.split));
          sb.appendChild(chev());
          sb.addEventListener('click', function (e) {
            openSheet({ kind: 'split', id: t.id }, opener(e), 'split-0', function (s) {
              s.split = [false, false, false, false, false, false];
              s.splitTried = false;
            });
          });
          item(acts, sb);
        }
      }
      if (t.report) {
        var rd = el('div', CL.cell);
        rd.appendChild(tile('flag', 'danger'));
        rd.appendChild(cellMain(fill(X.reported, { n: digits(t.report) })));
        key(rd, 'report');
        rd.tabIndex = -1;
        item(acts, rd);
      } else {
        var fb = button(CL.cell, null, 'report');
        fb.setAttribute('aria-haspopup', 'dialog');
        fb.appendChild(tile('flag', 'danger'));
        fb.appendChild(cellMain(X.report));
        fb.appendChild(chev());
        fb.addEventListener('click', function (e) {
          openSheet({ kind: 'report', id: t.id }, opener(e), 'reason-0', function (s) {
            s.report = { reason: -1, text: '', tried: false, sending: false };
          });
        });
        item(acts, fb);
      }
      sc.appendChild(acts);
      return p.node;
    }

    function contactsPage() {
      var D = T.send;
      var p = page('contacts', { back: pop, title: D.title, notabs: true });
      var sc = p.scroll;
      sc.appendChild(
        searchField(
          S.send.q,
          D.search,
          D.clear,
          'c-q',
          function (v) {
            go(function (s) {
              s.send.q = v;
            });
          },
          function () {
            go(
              function (s) {
                s.send.q = '';
              },
              { focus: 'c-q' }
            );
          }
        )
      );
      function pick(i, k) {
        go(
          function (s) {
            s.send.to = i;
            s.send.raw = '';
            s.send.msg = -1;
            s.stack.push({ to: 'amount', from: k });
          },
          { page: 'push', focus: 'back' }
        );
      }
      var q = S.send.q.trim().toLowerCase();
      if (!q) {
        sc.appendChild(caption(D.recent));
        var people = el('div', 'wl-people');
        [0, 1, 2, 3].forEach(function (i) {
          var b = button('wl-person', null, 'recent-' + i);
          b.appendChild(avatar(i, 'l'));
          b.appendChild(el('span', null, contactName(i).split(' ')[0]));
          b.setAttribute('aria-label', contactName(i));
          b.addEventListener('click', function () {
            pick(i, 'recent-' + i);
          });
          people.appendChild(b);
        });
        sc.appendChild(people);
      }
      sc.appendChild(caption(D.all));
      var shown = T.contacts
        .map(function (c, i) {
          return i;
        })
        .filter(function (i) {
          return !q || contactName(i).toLowerCase().indexOf(q) !== -1;
        });
      var results = el('div');
      results.setAttribute('aria-live', 'polite');
      if (shown.length) {
        var ul = list();
        shown.forEach(function (i) {
          var b = button(CL.cell, null, 'contact-' + i);
          b.appendChild(avatar(i, 'm'));
          b.appendChild(cellMain(contactName(i), fill(D.sub, { bank: T.contacts[i][2], n: digits(CONTACT_N[i], 4) })));
          b.appendChild(chev());
          b.addEventListener('click', function () {
            pick(i, 'contact-' + i);
          });
          item(ul, b);
        });
        results.appendChild(ul);
      } else results.appendChild(empty(D.none));
      sc.appendChild(results);
      return p.node;
    }

    function amountPage() {
      var D = T.send;
      var p = page('amount', { back: pop, title: D.amount, notabs: true, cls: 'wl-pad-page' });
      var sc = p.scroll;
      var to = S.send.to || 0;
      var who = el('div', 'wl-to');
      who.appendChild(avatar(to));
      who.appendChild(el('span', null, fill(D.to, { name: contactName(to) })));
      sc.appendChild(who);
      var raw = S.send.raw;
      var parts = raw.split('.');
      var shown = num(Number(parts[0] || 0));
      if (raw.indexOf('.') !== -1)
        shown +=
          SEP +
          (parts[1] || '')
            .split('')
            .map(function (d) {
              return num(Number(d));
            })
            .join('');
      var err = amountError();
      var box = el('div', 'wl-amount');
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      box.setAttribute('data-len', shown.length > 9 ? 'l' : shown.length > 6 ? 'm' : 's');
      if (!raw) box.setAttribute('data-empty', 'true');
      if (err !== -1) box.setAttribute('data-bad', 'true');
      if (fx.shake) box.setAttribute('data-shake', 'true');
      var unitPad = mix('small', null, [unit()]);
      if (!rtl) box.appendChild(unitPad);
      box.appendChild(el('span', null, shown));
      if (rtl) box.appendChild(unitPad);
      sc.appendChild(box);
      sc.appendChild(mix('p', 'wl-avail', [ctx.rich(D.available, { money: cash(S.balance) })]));
      var msg = err !== -1 ? err : S.send.msg;
      var e = mix('p', 'wl-err', [msg === -1 ? '' : ctx.rich(D.errors[msg], { money: said(msg === 2 ? 1 : LIMIT) })]);
      e.id = 'wl-amount-err';
      e.setAttribute('role', 'alert');
      sc.appendChild(e);
      var quick = el('div', 'wl-quick');
      QUICK.forEach(function (v, i) {
        var b = button('wl-chipk', num(v), 'quick-' + i);
        b.addEventListener('click', function () {
          go(function (s) {
            s.send.raw = String(v);
            s.send.msg = -1;
          });
        });
        quick.appendChild(b);
      });
      sc.appendChild(quick);

      function shake(m) {
        go(
          function (s) {
            s.send.msg = m === undefined ? -1 : m;
          },
          { shake: true }
        );
      }
      function press(k) {
        var r = S.send.raw;
        var next;
        if (k === 'del') next = r.slice(0, -1);
        else if (k === '.') {
          if (r.indexOf('.') !== -1) return shake();
          next = (r || '0') + '.';
        } else {
          var bits = r.split('.');
          if (bits.length > 1 && bits[1].length >= 2) return shake(3);
          if (bits.length === 1 && bits[0].length >= 6) return shake(4);
          next = r === '0' ? k : r + k;
        }
        go(function (s) {
          s.send.raw = next;
          s.send.msg = -1;
        });
      }
      function nextStep() {
        var a = sendAmount();
        if (!a || amountError() !== -1) return;
        if (a < 1) return shake(2);
        go(
          function (s) {
            s.stack.push({ to: 'note', from: 'amount-next' });
          },
          { page: 'push', focus: 'back' }
        );
      }
      var pad = el('div', 'wl-pad');
      pad.setAttribute('role', 'group');
      pad.setAttribute('aria-label', D.pad);
      pad.setAttribute('dir', 'ltr');
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'].forEach(function (k) {
        var b = button('wl-key', null, k === '.' ? 'key-dot' : 'key-' + k);
        if (k === 'del') {
          b.setAttribute('aria-label', D.keys[0]);
          b.appendChild(glyph('del'));
        } else if (k === '.') {
          b.textContent = SEP;
          b.setAttribute('aria-label', D.keys[1]);
        } else b.textContent = num(Number(k));
        b.addEventListener('click', function () {
          press(k);
        });
        pad.appendChild(b);
      });
      sc.appendChild(pad);
      var nb = button(CL.btn + ' ' + CL.wide, D.next, 'amount-next');
      var a = sendAmount();
      nb.disabled = !a || err !== -1;
      if (err !== -1 || S.send.msg !== -1) nb.setAttribute('aria-describedby', 'wl-amount-err');
      nb.addEventListener('click', nextStep);
      var footBox = el('div', 'wl-foot-btn');
      footBox.appendChild(nb);
      sc.appendChild(footBox);
      // The phone's own keyboard types too.
      p.node.addEventListener('keydown', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
        var d = ev.key;
        if (/^[٠-٩]$/.test(d)) d = String(d.charCodeAt(0) - 0x0660);
        else if (/^[۰-۹]$/.test(d)) d = String(d.charCodeAt(0) - 0x06f0);
        if (/^[0-9]$/.test(d)) press(d);
        else if (d === '.' || d === ',' || d === '٫') press('.');
        else if (d === 'Backspace') press('del');
        else if (d === 'Enter' && !(ev.target.tagName === 'BUTTON')) nextStep();
        else return;
        ev.preventDefault();
      });
      return p.node;
    }

    function notePage() {
      var D = T.send;
      var p = page('note', { back: pop, title: D.note, notabs: true });
      var sc = p.scroll;
      var lab = el('label', CL.caption, D.noteLabel);
      lab.setAttribute('for', 'wl-note');
      sc.appendChild(lab);
      var nl = list('ios-list--plain');
      var cell = el('div', CL.cell + ' wl-field-cell');
      var input = key(el('input', 'wl-input'), 'note');
      input.id = 'wl-note';
      input.type = 'text';
      input.maxLength = NOTE_MAX;
      input.value = S.send.note;
      input.placeholder = D.notePh;
      input.autocomplete = 'off';
      input.setAttribute('aria-describedby', 'wl-note-count');
      input.setAttribute('enterkeyhint', 'next');
      cell.appendChild(input);
      item(nl, cell);
      sc.appendChild(nl);
      var count = el('p', CL.foot, fill(D.count, { n: num(S.send.note.length), max: num(NOTE_MAX) }));
      count.id = 'wl-note-count';
      sc.appendChild(count);
      input.addEventListener('input', function () {
        var v = input.value;
        count.textContent = fill(D.count, { n: num(v.length), max: num(NOTE_MAX) });
        ctx.keep(function (s) {
          s.send.note = v;
        });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          toReview();
        }
      });
      var chips = el('div', 'wl-chips');
      D.noteChips.forEach(function (c, i) {
        var b = button('wl-chipk', c, 'note-chip-' + i);
        b.setAttribute('aria-pressed', String(S.send.note === c));
        b.addEventListener('click', function () {
          go(function (s) {
            s.send.note = s.send.note === c ? '' : c;
          });
        });
        chips.appendChild(b);
      });
      sc.appendChild(chips);
      sc.appendChild(caption(D.purpose, 'wl-purpose'));
      var pl = list('ios-list--plain');
      pl.setAttribute('role', 'radiogroup');
      pl.setAttribute('aria-labelledby', 'wl-purpose');
      var keys = D.purposes.map(function (label, i) {
        var b = button(CL.cell, null, 'purpose-' + i);
        b.appendChild(cellMain(label));
        if (S.send.purpose === i) b.appendChild(check());
        b.addEventListener('click', function () {
          pickPurpose(i);
        });
        var li = el('li');
        li.setAttribute('role', 'presentation');
        li.appendChild(b);
        pl.appendChild(li);
        return b;
      });
      function pickPurpose(i, moved) {
        go(
          function (s) {
            s.send.purpose = i;
          },
          moved ? { focus: 'purpose-' + i } : {}
        );
      }
      radios(keys, S.send.purpose, pickPurpose, true);
      sc.appendChild(pl);
      function toReview() {
        go(
          function (s) {
            s.stack.push({ to: 'review', from: 'note-next' });
          },
          { page: 'push', focus: 'back' }
        );
      }
      var nb = button(CL.btn + ' ' + CL.wide, D.next, 'note-next');
      nb.addEventListener('click', toReview);
      var fb = el('div', 'wl-foot-btn');
      fb.appendChild(nb);
      sc.appendChild(fb);
      return p.node;
    }

    function reviewPage() {
      var D = T.send;
      var d = S.send;
      var to = d.to || 0;
      var p = page('review', { back: pop, title: D.review, notabs: true });
      var sc = p.scroll;
      var hero = el('div', 'wl-hero');
      hero.appendChild(avatar(to, 'xl'));
      hero.appendChild(el('strong', null, fill(D.to, { name: contactName(to) })));
      hero.appendChild(mix('span', 'wl-hero-amt', [cash(Number(d.raw || 0))]));
      sc.appendChild(hero);
      var rows = list('ios-list--plain');
      item(rows, kv(D.rows[0], fill(D.account, { n: digits(ACCOUNT, 4) })));
      item(rows, kv(D.rows[1], contactName(to), fill(D.sub, { bank: T.contacts[to][2], n: digits(CONTACT_N[to], 4) })));
      item(rows, kv(D.rows[2], D.purposes[d.purpose]));
      item(rows, kv(D.rows[3], d.note.trim() || D.noNote));
      item(rows, kv(D.rows[4], D.free));
      item(rows, kv(D.rows[5], D.instant));
      sc.appendChild(rows);
      var ok = button(CL.btn + ' ' + CL.wide, null, 'confirm');
      if (S.prefs.face) ok.appendChild(glyph('face'));
      ok.appendChild(el('span', null, D.confirm[S.prefs.face ? 0 : 1]));
      ok.addEventListener('click', function () {
        authorize('send');
      });
      var fb = el('div', 'wl-foot-btn');
      fb.appendChild(ok);
      sc.appendChild(fb);
      return p.node;
    }

    function donePage(id) {
      var t = txById(id);
      var D = T.send;
      var p = el('div', 'wl-page');
      var box = el('div', 'wl-done');
      box.setAttribute('data-scroll', 'done');
      var mark = el('span', 'wl-mark');
      mark.setAttribute('aria-hidden', 'true');
      mark.appendChild(glyph('done'));
      box.appendChild(mark);
      var h = el('h2', null, D.done);
      box.appendChild(h);
      box.appendChild(mix('span', 'wl-hero-amt', [cash(t ? -t.amount : 0)]));
      box.appendChild(el('p', null, fill(D.doneText, { name: t ? contactName(t.contact) : '' })));
      var keys = el('div', 'wl-done-keys');
      var rb = button(CL.btn + ' ' + CL.tonal, null, 'receipt');
      rb.setAttribute('aria-haspopup', 'dialog');
      rb.appendChild(glyph('doc'));
      rb.appendChild(el('span', null, D.receipt));
      rb.addEventListener('click', function (e) {
        openSheet({ kind: 'receipt', id: id }, opener(e), 'receipt-close');
      });
      keys.appendChild(rb);
      var fin = button(CL.btn, D.finish, 'finish');
      fin.addEventListener('click', function () {
        go(
          function (s) {
            s.stack = [];
            s.tab = 0;
            s.send = blankSend();
            s.sheet = null;
          },
          { page: 'pop', focus: 'act-send' }
        );
      });
      keys.appendChild(fin);
      box.appendChild(keys);
      p.appendChild(box);
      return p;
    }

    function choicePage(name, title, labels, current, prefix, onPick, footText) {
      var p = page(name, { back: pop, title: title });
      var ul = list('ios-list--plain');
      ul.setAttribute('role', 'radiogroup');
      ul.setAttribute('aria-label', title);
      var keys = labels.map(function (l, i) {
        var b = button(CL.cell, null, prefix + '-' + i);
        b.appendChild(cellMain(l));
        if (current === i) b.appendChild(check());
        b.addEventListener('click', function () {
          onPick(i);
        });
        var li = el('li');
        li.setAttribute('role', 'presentation');
        li.appendChild(b);
        ul.appendChild(li);
        return b;
      });
      radios(keys, current, onPick, true);
      p.scroll.appendChild(ul);
      if (footText) p.scroll.appendChild(el('p', CL.foot, footText));
      return p.node;
    }
    function langPage() {
      var P = T.profile;
      return choicePage('lang', P.lang, P.langs, rtl ? 0 : 1, 'lang', function (i) {
        var code = i === 0 ? 'ar' : 'en';
        ctx.keep({ fx: { focus: 'lang-' + i } });
        if (code !== ctx.lang && ctx.live && H.preview && typeof H.preview.setLang === 'function')
          H.preview.setLang(code);
        else go(null, { focus: 'lang-' + i });
      });
    }
    function lookPage() {
      var P = T.profile;
      return choicePage(
        'look',
        P.look,
        P.looks,
        S.prefs.look,
        'look',
        function (i) {
          var mode = i === 1 ? 'light' : i === 2 ? 'dark' : null;
          ctx.keep(function (s) {
            s.prefs.look = i;
            s.fx = { focus: 'look-' + i };
          });
          if (mode && mode !== ctx.mode && ctx.live && H.preview && typeof H.preview.setMode === 'function')
            H.preview.setMode(mode);
          else go(null, { focus: 'look-' + i });
        },
        P.lookFoot
      );
    }

    function profilePage() {
      var P = T.profile;
      var p = page('profile', { large: P.title });
      var sc = p.scroll;
      var head = list();
      var me = el('div', 'wl-me');
      var av = el('span', 'wl-av wl-av--l wl-tone', T.hello[2]);
      av.setAttribute('data-tone', 'primary');
      av.setAttribute('aria-hidden', 'true');
      me.appendChild(av);
      var m = el('span', CL.main);
      m.appendChild(el('strong', null, T.hello[3]));
      // As the identity writes numbers (+966 55 ••• 4417 or 055 ••• 4417), the middle group hidden.
      var phone = ctx.tel(PHONE);
      phone.textContent = phone.textContent.replace(/\S+(\s\S+)$/, '•••$1');
      phone.classList.add(CL.sub);
      m.appendChild(phone);
      var ver = el('span', 'wl-verified');
      ver.appendChild(ctx.icon('check'));
      ver.appendChild(el('span', null, P.verified));
      m.appendChild(ver);
      me.appendChild(m);
      item(head, me);
      sc.appendChild(head);

      function flip(name) {
        return function () {
          go(function (s) {
            s.prefs[name] = !s.prefs[name];
          });
        };
      }
      sc.appendChild(caption(P.groups[0]));
      var nl = list();
      item(nl, switchCell(S.prefs.push, P.notif[0][0], P.notif[0][1], 'pref-push', 'bellLine', 'danger', flip('push')));
      item(
        nl,
        switchCell(S.prefs.spend, P.notif[1][0], P.notif[1][1], 'pref-spend', 'chart', 'warning', flip('spend'))
      );
      item(nl, switchCell(S.prefs.offers, P.notif[2][0], P.notif[2][1], 'pref-offers', 'mail', 'info', flip('offers')));
      sc.appendChild(nl);

      sc.appendChild(caption(P.groups[1]));
      var gl = list();
      var lang = button(CL.cell, null, 'pref-lang');
      lang.appendChild(tile('globe', 'info'));
      lang.appendChild(cellMain(P.lang));
      lang.appendChild(el('span', CL.value, P.langs[rtl ? 0 : 1]));
      lang.appendChild(chev());
      lang.addEventListener('click', function () {
        push({ to: 'lang' }, 'pref-lang');
      });
      item(gl, lang);
      var look = button(CL.cell, null, 'pref-look');
      look.appendChild(tile('moon', 'secondary'));
      look.appendChild(cellMain(P.look));
      look.appendChild(el('span', CL.value, P.looks[S.prefs.look]));
      look.appendChild(chev());
      look.addEventListener('click', function () {
        push({ to: 'look' }, 'pref-look');
      });
      item(gl, look);
      sc.appendChild(gl);

      sc.appendChild(caption(P.groups[2]));
      var sl = list();
      item(
        sl,
        switchCell(S.prefs.face, P.security[0][0], P.security[0][1], 'pref-face', 'face', 'success', flip('face'))
      );
      item(
        sl,
        switchCell(S.hideBal, P.security[1][0], P.security[1][1], 'pref-hide', 'eyeOff', 'primary', function () {
          go(function (s) {
            s.hideBal = !s.hideBal;
          });
        })
      );
      item(
        sl,
        switchCell(S.prefs.login, P.security[2][0], P.security[2][1], 'pref-login', 'shield', 'warning', flip('login'))
      );
      sc.appendChild(sl);

      var ol = list();
      var out = button(CL.cell + ' wl-danger', null, 'sign-out');
      out.setAttribute('aria-haspopup', 'dialog');
      out.appendChild(glyph('out'));
      out.appendChild(el('span', null, P.signOut));
      out.addEventListener('click', function (e) {
        openAlert({ kind: 'signout' }, opener(e), 'out-cancel');
      });
      item(ol, out);
      sc.appendChild(ol);
      sc.appendChild(el('p', 'wl-version', fill(P.version, { app: T.app, n: num(VERSION) })));
      return p.node;
    }

    function outPage() {
      var O = T.out;
      var p = el('div', 'wl-page');
      var box = el('div', 'wl-out');
      box.setAttribute('data-scroll', 'out');
      var logo = el('span', 'wl-logo');
      logo.setAttribute('aria-hidden', 'true');
      logo.appendChild(glyph('wallet'));
      box.appendChild(logo);
      box.appendChild(el('h2', null, fill(O.hello, { name: T.hello[1] })));
      box.appendChild(el('p', null, O.text));
      var b = button(CL.btn, null, 'sign-in');
      if (S.prefs.face) b.appendChild(glyph('face'));
      b.appendChild(el('span', null, O.signIn[S.prefs.face ? 0 : 1]));
      b.addEventListener('click', function () {
        authorize('signin');
      });
      box.appendChild(b);
      p.appendChild(box);
      return p;
    }

    /* ---------- the overlays ---------- */

    // A sheet: on iOS this example's own (its grabber and head pulled down to close), in the shell's kind (half, full,
    // card); on Material the kit's bottom sheet (its handle, its scrim). → { box: what goes on the screen, body }
    function sheetShell(title, closeK, trail) {
      if (md) {
        var fields = el('div', 'wl-sheet-fields');
        var overlay = kit.sheet(fields, {
          title: title,
          k: 'wl-sheet',
          closeK: closeK,
          closeLabel: T.close,
          trail: trail,
          onClose: function () {
            if (S.auth) return;
            if (S.sheet && S.sheet.kind === 'share') backToReceipt();
            else closeSheet();
          }
        });
        if (fx.sheet && !fx.swap)
          Array.prototype.forEach.call(overlay.children, function (n) {
            n.setAttribute('data-enter', 'true');
          });
        return { box: overlay, body: fields };
      }
      var box = el(
        'div',
        'ios-sheet' + (shell.sheet === 'full' ? ' ios-sheet--full' : shell.sheet === 'card' ? ' app-sheet--card' : '')
      );
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'wl-sheet-title');
      if (fx.sheet) box.setAttribute('data-enter', 'true');
      var top = el('div', 'ios-sheet-head-wrap');
      var grab = el('div', 'ios-grabber');
      grab.setAttribute('aria-hidden', 'true');
      top.appendChild(grab);
      var head = el('div', 'ios-sheet-head');
      head.appendChild(round(ctx.icon('close'), T.close, closeK, closeSheet));
      var h = el('h3', null, title);
      h.id = 'wl-sheet-title';
      head.appendChild(h);
      head.appendChild(trail || el('span', 'wl-head-gap'));
      top.appendChild(head);
      box.appendChild(top);
      // A pull down on the grabber or the title closes the sheet, as on the phone.
      if (ctx.live) {
        var y0 = null;
        var dy = 0;
        top.addEventListener('pointerdown', function (e) {
          if (e.target.closest && e.target.closest('button')) return;
          y0 = e.clientY;
          dy = 0;
          try {
            top.setPointerCapture(e.pointerId);
          } catch (er) {}
        });
        top.addEventListener('pointermove', function (e) {
          if (y0 === null) return;
          dy = Math.max(0, e.clientY - y0);
          box.style.transform = 'translateY(' + dy + 'px)';
        });
        var end = function () {
          if (y0 === null) return;
          y0 = null;
          if (dy > 70) closeSheet();
          else box.style.transform = '';
        };
        top.addEventListener('pointerup', end);
        top.addEventListener('pointercancel', end);
      }
      var body = el('div', 'ios-sheet-body');
      body.setAttribute('data-scroll', 'sheet');
      box.appendChild(body);
      return { box: box, body: body };
    }

    function receiptSheet() {
      var R = T.receipt;
      var t = txById(S.sheet.id);
      if (!t) return null;
      var share = round(glyph('share'), R.share, 'receipt-share', function () {
        go(
          function (s) {
            s.sheet = { kind: 'share', id: t.id };
          },
          { sheet: true, swap: true, focus: 'share-0' }
        );
      });
      share.setAttribute('aria-haspopup', 'dialog');
      var sh = sheetShell(R.title, 'receipt-close', share);
      var body = sh.body;
      var hero = el('div', 'wl-hero');
      hero.appendChild(avatar(t.contact, 'l'));
      hero.appendChild(mix('span', 'wl-hero-amt', [cash(-t.amount)]));
      var pill = el('span', 'wl-pill');
      pill.appendChild(ctx.icon('check'));
      pill.appendChild(el('span', null, R.status));
      hero.appendChild(pill);
      body.appendChild(hero);
      var rows = list('ios-list--plain');
      item(rows, kv(R.rows[0], digits(2611300000 + t.id * 7919)));
      item(rows, kv(R.rows[1], fill(R.date, { day: dayOf(t.day), time: timeOf(t) })));
      item(rows, kv(R.rows[2], fill(T.send.account, { n: digits(ACCOUNT, 4) })));
      item(
        rows,
        kv(
          R.rows[3],
          contactName(t.contact),
          fill(T.send.sub, { bank: T.contacts[t.contact][2], n: digits(CONTACT_N[t.contact], 4) })
        )
      );
      if (t.purpose !== undefined && t.purpose !== null) item(rows, kv(R.rows[4], T.send.purposes[t.purpose]));
      if (t.receipt) item(rows, kv(R.rows[5], t.note || T.send.noNote));
      item(rows, kv(R.rows[6], T.send.free));
      body.appendChild(rows);
      var b = button(CL.btn + ' ' + CL.wide + ' ' + CL.tonal, null, 'receipt-share-wide');
      b.setAttribute('aria-haspopup', 'dialog');
      b.appendChild(glyph('share'));
      b.appendChild(el('span', null, R.share));
      b.addEventListener('click', function () {
        go(
          function (s) {
            s.sheet = { kind: 'share', id: t.id };
          },
          { sheet: true, swap: true, focus: 'share-0' }
        );
      });
      var fb = el('div', 'wl-sheet-foot');
      fb.appendChild(b);
      body.appendChild(fb);
      return sh.box;
    }

    function shareSheet() {
      var R = T.receipt;
      function share(i) {
        go(
          function (s) {
            s.sheet = null;
            banner(s, 'shared', { i: i });
          },
          { focus: S.ret }
        );
      }
      // Material: a bottom sheet with a list of the ways to share.
      if (md)
        return kit.sheet(
          kit.list(
            ['chat', 'mail', 'copy', 'file'].map(function (name, i) {
              return {
                title: R.ways[i],
                icon: glyph(name),
                k: 'share-' + i,
                run: function () {
                  share(i);
                }
              };
            }),
            { style: 'plain', k: 'share' }
          ),
          { title: R.shareTitle, k: 'wl-share', closeK: 'share-cancel', closeLabel: R.cancel, onClose: backToReceipt }
        );
      var box = el('div', 'wl-actions');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'wl-share-title');
      if (fx.sheet) box.setAttribute('data-enter', 'true');
      var g = el('div', 'wl-actions-group');
      var head = el('p', 'wl-actions-title', R.shareTitle);
      head.id = 'wl-share-title';
      g.appendChild(head);
      ['chat', 'mail', 'copy', 'file'].forEach(function (name, i) {
        var b = button('wl-action', null, 'share-' + i);
        b.appendChild(glyph(name));
        b.appendChild(el('span', null, R.ways[i]));
        b.addEventListener('click', function () {
          share(i);
        });
        g.appendChild(b);
      });
      box.appendChild(g);
      var cg = el('div', 'wl-actions-group');
      var cancel = button('wl-action wl-action--cancel', R.cancel, 'share-cancel');
      cancel.addEventListener('click', backToReceipt);
      cg.appendChild(cancel);
      box.appendChild(cg);
      return box;
    }

    function requestSheet() {
      var R = T.request;
      var q = S.req;
      var sh = sheetShell(R.title, 'rq-close');
      var body = sh.body;
      body.appendChild(caption(R.who, 'wl-rq-who'));
      var people = el('div', 'wl-people');
      people.setAttribute('role', 'radiogroup');
      people.setAttribute('aria-labelledby', 'wl-rq-who');
      var keys = [0, 1, 2, 3].map(function (i) {
        var b = button('wl-person', null, 'rq-' + i);
        b.setAttribute('aria-label', contactName(i));
        var w = el('span', 'wl-av-wrap');
        w.appendChild(avatar(i, 'l'));
        if (q.who === i) {
          var tk = el('span', 'wl-tick');
          tk.appendChild(ctx.icon('check'));
          w.appendChild(tk);
        }
        b.appendChild(w);
        b.appendChild(el('span', null, contactName(i).split(' ')[0]));
        b.addEventListener('click', function () {
          pick(i);
        });
        people.appendChild(b);
        return b;
      });
      function pick(i, moved) {
        go(
          function (s) {
            s.req.who = i;
          },
          moved ? { focus: 'rq-' + i } : {}
        );
      }
      radios(keys, q.who, pick, false);
      body.appendChild(people);
      var lab = el('label', CL.caption, R.amount);
      lab.setAttribute('for', 'wl-rq-amount');
      body.appendChild(lab);
      var amt = readAmount(q.raw);
      var badWho = q.tried && q.who < 0;
      var badAmt = q.tried && !(amt >= 1 && amt <= LIMIT);
      var ul = list('ios-list--plain');
      var cell = el('div', CL.cell + ' wl-field-cell');
      if (badAmt) cell.setAttribute('data-bad', 'true');
      var input = key(el('input', 'wl-input wl-num'), 'rq-amount');
      input.id = 'wl-rq-amount';
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.value = q.raw;
      input.placeholder = fill(R.ph, { n: num(REQUEST_PH) });
      if (badAmt) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'wl-rq-err');
      }
      input.addEventListener('input', function () {
        var v = input.value;
        if (badAmt)
          go(function (s) {
            s.req.raw = v;
          });
        else
          ctx.keep(function (s) {
            s.req.raw = v;
          });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendIt();
        }
      });
      cell.appendChild(input);
      cell.appendChild(mix('span', CL.value, [unit()]));
      item(ul, cell);
      body.appendChild(ul);
      var err = el('p', CL.foot, '');
      err.id = 'wl-rq-err';
      if (badWho || badAmt) {
        err.className = CL.foot + ' wl-err';
        err.setAttribute('role', 'alert');
        err.appendChild(
          badWho ? document.createTextNode(R.errors[0]) : ctx.rich(R.errors[1], { a: said(1), b: said(LIMIT) })
        );
      } else err.textContent = R.note;
      body.appendChild(err);
      function sendIt() {
        var v = readAmount(S.req.raw);
        if (S.req.who < 0 || !(v >= 1 && v <= LIMIT)) {
          go(
            function (s) {
              s.req.tried = true;
            },
            { focus: S.req.who < 0 ? 'rq-0' : 'rq-amount' }
          );
          return;
        }
        var who = S.req.who;
        go(
          function (s) {
            s.sheet = null;
            banner(s, 'requested', { n: v, c: who });
          },
          { focus: S.ret }
        );
      }
      var b = button(CL.btn + ' ' + CL.wide, R.send, 'rq-send');
      b.addEventListener('click', sendIt);
      var fb = el('div', 'wl-sheet-foot');
      fb.appendChild(b);
      body.appendChild(fb);
      return sh.box;
    }

    function topupSheet() {
      var P = T.topup;
      var sh = sheetShell(P.title, 'tp-close');
      var body = sh.body;
      body.appendChild(caption(P.amount, 'wl-tp-amount'));
      var chips = el('div', 'wl-chips');
      chips.setAttribute('role', 'radiogroup');
      chips.setAttribute('aria-labelledby', 'wl-tp-amount');
      var keys = TOPUP.map(function (v, i) {
        var b = button('wl-chipk wl-num', num(v), 'tp-amt-' + i);
        b.addEventListener('click', function () {
          pick(i);
        });
        chips.appendChild(b);
        return b;
      });
      function pick(i, moved) {
        go(
          function (s) {
            s.top.amt = i;
          },
          moved ? { focus: 'tp-amt-' + i } : {}
        );
      }
      radios(keys, S.top.amt, pick, false);
      body.appendChild(chips);
      body.appendChild(caption(P.from, 'wl-tp-from'));
      var ul = list();
      ul.setAttribute('role', 'radiogroup');
      ul.setAttribute('aria-labelledby', 'wl-tp-from');
      var src = P.sources.map(function (x, i) {
        var b = button(CL.cell, null, 'tp-src-' + i);
        b.appendChild(tile(i === 0 ? 'card' : 'bank', i === 0 ? 'primary' : 'secondary'));
        b.appendChild(cellMain(x[0], fill(x[1], { n: digits(TOPUP_CARD, 4) })));
        if (S.top.src === i) b.appendChild(check());
        b.addEventListener('click', function () {
          pickSrc(i);
        });
        var li = el('li');
        li.setAttribute('role', 'presentation');
        li.appendChild(b);
        ul.appendChild(li);
        return b;
      });
      function pickSrc(i, moved) {
        go(
          function (s) {
            s.top.src = i;
          },
          moved ? { focus: 'tp-src-' + i } : {}
        );
      }
      radios(src, S.top.src, pickSrc, true);
      body.appendChild(ul);
      body.appendChild(el('p', CL.foot, P.note));
      var b = button(CL.btn + ' ' + CL.wide, null, 'tp-go');
      if (S.prefs.face) b.appendChild(glyph('face'));
      b.appendChild(mix('span', null, [ctx.rich(P.go, { money: said(TOPUP[S.top.amt]) })]));
      b.addEventListener('click', function () {
        authorize('topup');
      });
      var fb = el('div', 'wl-sheet-foot');
      fb.appendChild(b);
      body.appendChild(fb);
      return sh.box;
    }

    function billsSheet() {
      var B = T.bills;
      var sh = sheetShell(B.title, 'bl-close');
      var body = sh.body;
      var due = BILLS.filter(function (b, i) {
        return !S.bills.paid[i];
      });
      if (!due.length) {
        body.appendChild(empty(B.allPaid));
        return sh.box;
      }
      body.appendChild(caption(B.pick));
      var ul = list();
      var total = 0;
      BILLS.forEach(function (b, i) {
        var paid = S.bills.paid[i];
        var on = !paid && S.bills.pick[i];
        if (on) total = round2(total + b[0]);
        var c = button(CL.cell, null, 'bill-' + i);
        c.setAttribute('role', 'checkbox');
        c.setAttribute('aria-checked', String(on));
        if (paid) c.disabled = true;
        c.appendChild(tile(b[2], b[3]));
        c.appendChild(cellMain(B.items[i], paid ? B.paid : fill(B.due, { date: dueOf(b[1]) })));
        c.appendChild(el('span', CL.value + ' wl-num', money(b[0])));
        if (on || paid) c.appendChild(check());
        else {
          var ring0 = el('span', 'wl-check');
          ring0.setAttribute('aria-hidden', 'true');
          c.appendChild(ring0);
        }
        c.addEventListener('click', function () {
          go(function (s) {
            s.bills.pick[i] = !s.bills.pick[i];
          });
        });
        item(ul, c);
      });
      body.appendChild(ul);
      var pay = button(CL.btn + ' ' + CL.wide, null, 'bl-pay');
      if (S.prefs.face && total) pay.appendChild(glyph('face'));
      pay.appendChild(mix('span', null, [total ? ctx.rich(B.pay, { money: cash(total) }) : B.none]));
      pay.disabled = !total;
      pay.addEventListener('click', function () {
        authorize('bills');
      });
      var fb = el('div', 'wl-sheet-foot');
      fb.appendChild(pay);
      body.appendChild(fb);
      return sh.box;
    }

    function walletSheet() {
      var W = T.wallet;
      var step = S.wallet;
      var words = W.steps[step];
      var sh = sheetShell(W.title, 'w-close');
      var body = sh.body;
      var art = el('div', 'wl-art');
      if (fx.sheet || fx.step) art.setAttribute('data-enter', 'true');
      if (step === 2) {
        var mark = el('span', 'wl-mark');
        mark.setAttribute('aria-hidden', 'true');
        mark.appendChild(glyph('done'));
        art.appendChild(mark);
      } else {
        var pic = el('div', 'wl-big-card');
        pic.setAttribute('aria-hidden', 'true');
        pic.appendChild(cardNode(S.card, false));
        art.appendChild(pic);
      }
      body.appendChild(art);
      var text = el('div', 'wl-sheet-text');
      text.setAttribute('role', 'status');
      text.appendChild(el('h4', null, words[0]));
      text.appendChild(el('p', null, fill(words[1], { card: cardName(S.card) })));
      body.appendChild(text);
      var b = button(CL.btn + ' ' + CL.wide, words[2], step === 2 ? 'w-done' : 'w-next');
      if (step === 1) busy(b, words[2]);
      else if (step === 0)
        b.addEventListener('click', function () {
          var id = (S.walletId || 0) + 1;
          go(
            function (s) {
              s.wallet = 1;
              s.walletId = id;
            },
            { step: true }
          );
          ctx.later(1200, function (s) {
            if (s.walletId !== id || !s.sheet || s.sheet.kind !== 'wallet') return;
            s.wallet = 2;
            s.fx = { step: true, focus: 'w-done' };
          });
        });
      else
        b.addEventListener('click', function () {
          var i = S.card;
          go(
            function (s) {
              s.inWallet[i] = true;
              s.sheet = null;
              s.wallet = 0;
              banner(s, 'wallet', { card: i });
            },
            { focus: S.ret === 'q-wallet' ? 'wallet' : S.ret }
          );
        });
      var fb = el('div', 'wl-sheet-foot');
      fb.appendChild(b);
      body.appendChild(fb);
      return sh.box;
    }

    function splitSheet() {
      var P = T.split;
      var t = txById(S.sheet.id);
      if (!t) return null;
      var sh = sheetShell(P.title, 'split-close');
      var body = sh.body;
      var total = -t.amount;
      var hero = el('div', 'wl-hero');
      hero.appendChild(el('strong', null, nameOf(t)));
      hero.appendChild(mix('span', 'wl-hero-amt', [cash(total)]));
      body.appendChild(hero);
      body.appendChild(caption(P.with, 'wl-split-with'));
      var people = el('div', 'wl-people');
      people.setAttribute('role', 'group');
      people.setAttribute('aria-labelledby', 'wl-split-with');
      var n = 0;
      T.contacts.forEach(function (c, i) {
        var on = !!S.split[i];
        if (on) n++;
        var b = button('wl-person', null, 'split-' + i);
        b.setAttribute('aria-pressed', String(on));
        b.setAttribute('aria-label', contactName(i));
        var w = el('span', 'wl-av-wrap');
        w.appendChild(avatar(i, 'l'));
        if (on) {
          var tk = el('span', 'wl-tick');
          tk.appendChild(ctx.icon('check'));
          w.appendChild(tk);
        }
        b.appendChild(w);
        b.appendChild(el('span', null, c[0].split(' ')[0]));
        b.addEventListener('click', function () {
          go(function (s) {
            s.split[i] = !s.split[i];
            s.splitTried = false;
          });
        });
        people.appendChild(b);
      });
      body.appendChild(people);
      var each = round2(total / (n + 1));
      var say = mix('p', CL.foot + ' wl-split-each', [n ? ctx.rich(P.each, { money: cash(each) }) : P.pickFirst]);
      say.id = 'wl-split-say';
      say.setAttribute('aria-live', 'polite');
      if (S.splitTried && !n) say.classList.add('wl-err');
      body.appendChild(say);
      var b = button(CL.btn + ' ' + CL.wide, P.send, 'split-send');
      b.setAttribute('aria-describedby', 'wl-split-say');
      b.addEventListener('click', function () {
        if (!n) {
          go({ splitTried: true }, { focus: 'split-0' });
          return;
        }
        var id = t.id;
        go(
          function (s) {
            var x = txById(id);
            if (x) x.split = each;
            s.sheet = null;
            banner(s, 'split', { n: each });
          },
          { focus: 'split' }
        );
      });
      var fb = el('div', 'wl-sheet-foot');
      fb.appendChild(b);
      body.appendChild(fb);
      return sh.box;
    }

    function reportSheet() {
      var P = T.report;
      var r = S.report;
      var t = txById(S.sheet.id);
      if (!t) return null;
      var sh = sheetShell(P.title, 'report-close');
      var body = sh.body;
      body.appendChild(caption(P.ask, 'wl-report-ask'));
      var ul = list('ios-list--plain');
      ul.setAttribute('role', 'radiogroup');
      ul.setAttribute('aria-labelledby', 'wl-report-ask');
      if (r.tried && r.reason < 0) {
        ul.setAttribute('aria-invalid', 'true');
        ul.setAttribute('aria-describedby', 'wl-report-err');
      }
      var keys = P.reasons.map(function (label, i) {
        var b = button(CL.cell, null, 'reason-' + i);
        b.appendChild(cellMain(label));
        if (r.reason === i) b.appendChild(check());
        b.addEventListener('click', function () {
          pick(i);
        });
        var li = el('li');
        li.setAttribute('role', 'presentation');
        li.appendChild(b);
        ul.appendChild(li);
        return b;
      });
      function pick(i, moved) {
        go(
          function (s) {
            s.report.reason = i;
          },
          moved ? { focus: 'reason-' + i } : {}
        );
      }
      radios(keys, r.reason, pick, true);
      body.appendChild(ul);
      if (r.tried && r.reason < 0) {
        var err = el('p', CL.foot + ' wl-err', P.need);
        err.id = 'wl-report-err';
        err.setAttribute('role', 'alert');
        body.appendChild(err);
      }
      var lab = el('label', CL.caption, P.more);
      lab.setAttribute('for', 'wl-report-text');
      body.appendChild(lab);
      var tl = list('ios-list--plain');
      var cell = el('div', CL.cell + ' wl-field-cell');
      var area = key(el('textarea', 'wl-input'), 'report-text');
      area.id = 'wl-report-text';
      area.rows = 3;
      area.maxLength = 300;
      area.value = r.text;
      area.placeholder = P.ph;
      area.addEventListener('input', function () {
        var v = area.value;
        ctx.keep(function (s) {
          s.report.text = v;
        });
      });
      cell.appendChild(area);
      item(tl, cell);
      body.appendChild(tl);
      var b = button(CL.btn + ' ' + CL.wide, P.send, 'report-send');
      if (r.sending) busy(b, P.sending);
      else
        b.addEventListener('click', function () {
          if (S.report.reason < 0) {
            go(
              function (s) {
                s.report.tried = true;
              },
              { focus: 'reason-0' }
            );
            return;
          }
          var id = t.id;
          go(function (s) {
            s.report.sending = true;
          });
          ctx.later(800, function (s) {
            if (!s.report.sending) return;
            s.report.sending = false;
            var x = txById(id);
            var no = 48213 + id;
            if (x) x.report = no;
            s.sheet = null;
            s.fx = { focus: 'back' };
            banner(s, 'report', { n: no });
          });
        });
      var fb = el('div', 'wl-sheet-foot');
      fb.appendChild(b);
      body.appendChild(fb);
      return sh.box;
    }

    function alertBox() {
      var a = S.alert;
      var pin = a.kind === 'pin';
      var C = T.cardsTab;
      var words = pin ? C.pinAlert : T.profile.outAlert;
      function yesRun() {
        if (pin) {
          ctx.keep({ alert: null });
          authorize('pin');
        } else
          go(
            function (s) {
              s.alert = null;
              s.sheet = null;
              s.stack = [];
              s.out = true;
              banner(s, 'out');
            },
            { page: 'fade', focus: 'sign-in' }
          );
      }
      // Material: the kit's dialog (its scrim included).
      if (md) {
        var dialog = kit.alert(
          words[0],
          fill(words[1], { n: num(PIN_SECONDS) }),
          [
            { label: words[3], tone: 'cancel', k: pin ? 'pin-cancel' : 'out-cancel', run: closeAlert },
            { label: words[2], tone: pin ? 'default' : 'danger', k: pin ? 'pin-show' : 'out-confirm', run: yesRun }
          ],
          { k: 'wl-alert', onClose: closeAlert }
        );
        if (fx.alert)
          Array.prototype.forEach.call(dialog.children, function (n) {
            n.setAttribute('data-enter', 'true');
          });
        return dialog;
      }
      var box = el('div', 'ios-alert');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'wl-alert-title');
      box.setAttribute('aria-describedby', 'wl-alert-text');
      if (fx.alert) box.setAttribute('data-enter', 'true');
      var h = el('h3', null, words[0]);
      h.id = 'wl-alert-title';
      box.appendChild(h);
      var p = el('p', null, fill(words[1], { n: num(PIN_SECONDS) }));
      p.id = 'wl-alert-text';
      box.appendChild(p);
      var keys = el('div', 'ios-alert-actions');
      var cancel = button('ios-btn wl-gray', words[3], pin ? 'pin-cancel' : 'out-cancel');
      cancel.addEventListener('click', closeAlert);
      keys.appendChild(cancel);
      var yes = button(pin ? 'ios-btn wl-blue' : 'ios-btn ios-btn--danger', words[2], pin ? 'pin-show' : 'out-confirm');
      yes.addEventListener('click', yesRun);
      keys.appendChild(yes);
      box.appendChild(keys);
      return box;
    }

    function authHud() {
      var a = S.auth;
      var hud = el('div', 'wl-auth');
      hud.setAttribute('role', 'status');
      hud.setAttribute('aria-live', 'assertive');
      hud.setAttribute('data-phase', a.phase);
      if (fx.auth) hud.setAttribute('data-enter', 'true');
      if (a.phase === 'busy') {
        var sp = el('span', 'wl-spin');
        sp.setAttribute('aria-hidden', 'true');
        hud.appendChild(sp);
      } else hud.appendChild(glyph(a.phase === 'ok' ? 'done' : 'face'));
      hud.appendChild(el('span', null, a.phase === 'ok' ? T.auth[1] : a.phase === 'scan' ? T.auth[2] : T.auth[3]));
      return hud;
    }

    function bannerText() {
      var a = S.bannerArgs || {};
      var B = T.banner;
      var k = S.bannerKind;
      if (k === 'sent' || k === 'requested') return ctx.rich(B[k], { money: said(a.n), name: contactName(a.c || 0) });
      if (k === 'topup' || k === 'paid' || k === 'split') return ctx.rich(B[k], { money: said(a.n) });
      if (k === 'frozen' || k === 'unfrozen' || k === 'wallet' || k === 'limits')
        return fill(B[k], { card: cardName(a.card || 0) });
      if (k === 'shared') return B.shared[a.i || 0];
      if (k === 'report') return fill(B.report, { n: digits(a.n) });
      if (k === 'welcome') return fill(B.welcome, { name: T.hello[1] });
      return B[k] || '';
    }

    // What was done, said once: iOS's banner at the top, Material's snackbar.
    function bannerNode() {
      if (md) {
        var snack = kit.toast('', {});
        snack.firstChild.appendChild(mix('span', null, [bannerText()]));
        if (fx.banner) snack.setAttribute('data-enter', 'true');
        else if (S.bannerOut) snack.setAttribute('data-leave', 'true');
        return snack;
      }
      var b = el('div', 'ios-banner');
      b.setAttribute('role', 'status');
      if (fx.banner) b.setAttribute('data-enter', 'true');
      else if (S.bannerOut) b.setAttribute('data-leave', 'true');
      var ic = el('span', 'wl-banner-icon');
      ic.setAttribute('aria-hidden', 'true');
      ic.appendChild(glyph('wallet'));
      b.appendChild(ic);
      var words = el('span', 'wl-banner-text');
      var head = el('span', 'wl-banner-head');
      head.appendChild(el('strong', null, T.app));
      head.appendChild(el('span', null, T.now));
      words.appendChild(head);
      words.appendChild(mix('span', 'wl-banner-say', [bannerText()]));
      b.appendChild(words);
      return b;
    }

    // The shell's navigation: iOS's floating tab bar, Material's navigation bar (with the floating «Send»), a drawer
    // opened from the header, or tabs under it.
    function tabBar() {
      return kit.nav(
        ['home', 'card', 'list', 'user'].map(function (name, i) {
          return { label: T.tabs[i], icon: icon(name), k: 'tab-' + i };
        }),
        S.tab,
        function (i) {
          switchTab(i);
        },
        {
          label: T.tabsLabel,
          title: T.app,
          fab: { label: T.actions[0], icon: glyph('send'), k: 'fab-send', run: startSend }
        }
      );
    }

    /* ---------- the screen ---------- */

    var FLOW = { contacts: 1, amount: 1, note: 1, review: 1, done: 1 };
    function build(d) {
      if (d.out) return outPage();
      if (d.to === 'notifs') return notifsPage();
      if (d.to === 'contacts') return contactsPage();
      if (d.to === 'amount') return amountPage();
      if (d.to === 'note') return notePage();
      if (d.to === 'review') return reviewPage();
      if (d.to === 'done') return txById(d.id) ? donePage(d.id) : null;
      if (d.to === 'tx') {
        var t = txById(d.id);
        return t ? txPage(t) : null;
      }
      if (d.to === 'lang') return langPage();
      if (d.to === 'look') return lookPage();
      return [homePage, cardsPage, activityPage, profilePage][d.tab || 0]();
    }
    // The page that leaves keeps nothing that names it: no keys, ids or scroll names of its own.
    function silence(node) {
      [node].concat(Array.prototype.slice.call(node.querySelectorAll('*'))).forEach(function (n) {
        ['data-k', 'id', 'for', 'aria-labelledby', 'aria-describedby', 'data-scroll', 'data-enter'].forEach(
          function (a) {
            n.removeAttribute(a);
          }
        );
      });
    }

    screen = kit.screen({ grouped: true, className: 'wl-screen' });
    var now = here();
    var cur = build(now);
    if (!cur) {
      S.stack = [];
      now = here();
      cur = build(now);
    }
    if (fx.page) cur.setAttribute('data-enter', fx.page);
    var curScroll = cur.querySelector('[data-scroll]');
    var curName = curScroll && curScroll.getAttribute('data-scroll');
    if (fx.page === 'push' && curName) scrolls[curName] = 0;
    var leave = null;
    var leaveScroll = null;
    if (ctx.live && fx.from && (fx.page === 'push' || fx.page === 'pop')) {
      quiet = true;
      leave = build(fx.from);
      quiet = false;
      if (leave) {
        var ls = leave.querySelector('[data-scroll]');
        if (ls) leaveScroll = [ls, ls.getAttribute('data-scroll')];
        silence(leave);
        leave.classList.add('wl-leave');
        leave.setAttribute('data-leave', fx.page);
        leave.setAttribute('aria-hidden', 'true');
        leave.setAttribute('inert', '');
        ctx.later(480, function () {});
      }
    }
    if (leave && fx.page === 'push') screen.appendChild(leave);
    screen.appendChild(cur);
    if (leave && fx.page === 'pop') screen.appendChild(leave);
    if (!S.out && !FLOW[now.to]) screen.appendChild(tabBar());

    if (S.sheet && !S.out) {
      var k = S.sheet.kind;
      var sheet =
        k === 'receipt'
          ? receiptSheet()
          : k === 'share'
            ? shareSheet()
            : k === 'request'
              ? requestSheet()
              : k === 'topup'
                ? topupSheet()
                : k === 'bills'
                  ? billsSheet()
                  : k === 'wallet'
                    ? walletSheet()
                    : k === 'split'
                      ? splitSheet()
                      : k === 'report'
                        ? reportSheet()
                        : null;
      if (sheet && sheet.classList.contains('app-overlay')) screen.appendChild(sheet);
      else if (sheet) {
        var dim = el('div', 'ios-dim');
        dim.setAttribute('aria-hidden', 'true');
        if (fx.sheet && !fx.swap) dim.setAttribute('data-enter', 'true');
        dim.addEventListener('click', function () {
          if (S.auth) return;
          closeSheet();
        });
        screen.appendChild(dim);
        screen.appendChild(sheet);
      }
    }
    if (S.alert && md) screen.appendChild(alertBox());
    else if (S.alert) {
      var veil = el('div', 'ios-dim');
      veil.setAttribute('aria-hidden', 'true');
      if (fx.alert) veil.setAttribute('data-enter', 'true');
      screen.appendChild(veil);
      screen.appendChild(alertBox());
    }
    if (S.auth) {
      var av = el('div', 'ios-dim wl-veil');
      av.setAttribute('aria-hidden', 'true');
      if (fx.auth) av.setAttribute('data-enter', 'true');
      screen.appendChild(av);
      screen.appendChild(authHud());
    }
    // Material's snackbar waits while a sheet or a dialog covers the screen (iOS's banner shows over them).
    if (S.banner && !(md && (S.sheet || S.alert))) screen.appendChild(bannerNode());

    // Esc closes the top overlay (the alert, the share sheet back to the receipt, a sheet); the engine keeps it
    // otherwise. A face scan in progress takes no key.
    screen.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (S.auth) {
        e.preventDefault();
        return;
      }
      if (S.alert) closeAlert();
      else if (S.sheet && S.sheet.kind === 'share') backToReceipt();
      else if (S.sheet) closeSheet();
      else return;
      e.preventDefault();
    });

    var out = kit.frame({ screen: screen, label: T.app });

    // Once the drawing is on screen: a page that comes back shows where it was left, the focus moves, the deck and
    // the card move, the balance counts.
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!out.isConnected) return;
        if ((fx.page === 'pop' || fx.page === 'tab') && curScroll && scrolls[curName])
          curScroll.scrollTop = scrolls[curName];
        if (leaveScroll) leaveScroll[0].scrollTop = scrolls[leaveScroll[1]] || 0;
        if (fx.focus) {
          var n = out.getRootNode().querySelector('[data-k="' + fx.focus + '"]');
          if (n) n.focus({ preventScroll: true });
        }
        if (moving && fx.deck) {
          var dir = S.card > fx.deck.from ? 1 : -1;
          var nx = rtl ? -PEEK : PEEK;
          var side = function (sgn) {
            return 'translateX(' + sgn * nx + 'px) scale(0.9)';
          };
          var curSlot = screen.querySelector('.wl-slot[data-at="cur"]');
          var oldSlot = screen.querySelector('.wl-slot[data-i="' + fx.deck.from + '"]');
          if (curSlot && curSlot.animate)
            curSlot.animate([{ transform: side(dir) }, { transform: 'none' }], { duration: 420, easing: EASE });
          if (oldSlot && oldSlot.animate)
            oldSlot.animate(
              [
                { transform: 'translateX(' + fx.deck.dx + 'px)', opacity: 1 },
                { transform: side(-dir), opacity: Math.abs(S.card - fx.deck.from) > 1 ? 0 : 1 }
              ],
              { duration: 420, easing: EASE }
            );
        }
        if (moving && fx.flip) {
          var w = screen.querySelector(
            '.wl-slot[data-at="cur"] .wl-card, .wl-page:not(.wl-leave) .wl-big-card .wl-card'
          );
          if (w && w.animate)
            w.animate(
              [
                { transform: S.flip ? 'rotateY(0deg)' : 'rotateY(180deg)' },
                { transform: S.flip ? 'rotateY(180deg)' : 'rotateY(0deg)' }
              ],
              { duration: 520, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' }
            );
        }
        after.forEach(function (f) {
          f();
        });
      });
    return out;
  }

  // The «Screens» panel (catalog plan, phase 2): the example moved to a screen of the wallet's blueprint
  // (blueprints/wallet.js). What was open (a sheet, an alert, a face scan, the PIN, a banner, a turned card) closes; a
  // scan or a PIN that was counting stops (its id moves on). Returns false for a screen the example does not draw.
  var SCREENS = ['unlock', 'home', 'transfer', 'cards', 'activity', 'txDetail', 'bills', 'topUp', 'profile'];
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    var lang = opts && opts.lang === 'en' ? 'en' : 'ar';
    s.sheet = null;
    s.alert = null;
    s.auth = null;
    s.authId = (s.authId || 0) + 1;
    s.pin = null;
    s.pinId = (s.pinId || 0) + 1;
    s.banner = 0;
    s.bannerOut = false;
    s.flip = false;
    s.showNum = false;
    s.appSwipe = null;
    s.out = false;
    s.stack = [];
    s.ret = null;
    s.fx = null;
    if (screen === 'unlock') {
      // Signed out: the locked screen, whose face scan opens Home.
      s.tab = 0;
      s.out = true;
    } else if (screen === 'home') s.tab = 0;
    else if (screen === 'transfer') {
      // The review before the face scan: 250 to the first contact, with a note and the purpose.
      s.tab = 0;
      s.send = blankSend();
      s.send.to = 0;
      s.send.raw = '250';
      s.send.note = TEXT[lang].send.noteChips[0];
      s.stack = [
        { to: 'contacts', from: 'act-send' },
        { to: 'amount', from: 'recent-0' },
        { to: 'note', from: 'amount-next' },
        { to: 'review', from: 'note-next' }
      ];
    } else if (screen === 'cards') {
      s.tab = 1;
      s.card = 0;
    } else if (screen === 'activity') {
      s.tab = 2;
      s.chip = 0;
      s.aq = '';
    } else if (screen === 'txDetail') {
      // A card payment with its place on the map (the groceries of yesterday when it is still there).
      s.tab = 2;
      var t = null;
      s.txs.forEach(function (x) {
        if (!t && x.ref === 2) t = x;
      });
      t = t || s.txs[0];
      if (t) s.stack = [{ to: 'tx', id: t.id, from: 'tx-' + t.id }];
    } else if (screen === 'bills') {
      s.tab = 0;
      s.sheet = { kind: 'bills' };
      s.ret = 'act-bills';
    } else if (screen === 'topUp') {
      s.tab = 0;
      s.sheet = { kind: 'topup' };
      s.ret = 'act-topup';
    } else if (screen === 'profile') s.tab = 3;
    return true;
  }

  H.scenes.wallet = { css: CSS, render: render, text: TEXT, start: start, visit: visit, device: 'phone' };
})(typeof self !== 'undefined' ? self : this);

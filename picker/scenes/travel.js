/*
 * Preview scene: a travel booking app in an iPhone (owner's request, 2026-11-30: five examples per project type,
 * «the phone close to an iPhone in shape … an experience close to 100%»). Browser: window.Hawiya.scenes.travel.
 *
 * «Rahhal» books flights and hotels, drawn as an iOS 26 app on the device kit (scenes/devices.js, ctx.app.frame):
 * large titles under glass round keys, the floating glass tab bar, inset grouped lists, sheets that rise with a
 * grabber, iOS alerts, notification banners, and screens that push and pop with a back key. Every overlay lives in
 * the phone's own screen. Destination and hotel pictures are drawn with the identity's colors (gradients and shapes).
 *   Explore   the search card: flights or hotels; from / to with a swap key; the dates (a calendar sheet that picks
 *             a range, with the lowest fare under each day); travellers and class (a sheet of steppers); popular
 *             destinations (a carousel: its keys, a swipe); today's deals.
 *   Flights   (pushed) sort chips, the filters sheet (stops, airlines, take-off times), result cards; a card pushes
 *             the details (the legs on a timeline, baggage, fares to choose), then the seat map (taken seats are
 *             disabled, extra legroom costs more), the travellers' form (checked), the payment sheet, and the
 *             booking confirmed: a boarding pass with its code drawn in squares and «Add to wallet».
 *   Hotels    (pushed) sort chips, cards with a rating and a heart; a hotel pushes its page: a photo pager, the
 *             amenities, rooms to select, the map; booking pays in the same sheet.
 *   Trips     upcoming / past; a trip pushes its details: a live countdown, check-in (a sheet in two steps), the
 *             boarding pass once checked in, cancelling after an alert.
 *   Saved     the hearted hotels and the price alerts (switches); watching a route's price on the results brings a
 *             price-drop banner a moment later, and the fares drop.
 *   Account   currency (the prices follow it), the app's language, notification switches, signing out after an alert.
 *
 * It follows the identity's app shell (add-ons batch 6, part C: ctx.app, scenes/app-kit.js): the iPhone as above by
 * default («آيفون أصلي», today's look), a Material 3 app on Android (the top app bar, the navigation bar and a
 * floating search key on Explore, tonal cards, bottom sheets, dialogs, snackbars, Material's switches and segments),
 * or the identity's own look in the iPhone (unified); its navigation, header, sheets (half, full, card), lists, swipe
 * (a trip's actions: check in, cancel, book again, by a swipe or «⋯»), refresh (Explore and Trips are brought up to
 * date when pulled down, or from their «Refresh» key) and haptics.
 *
 * The state, start(): Explore with nothing pushed or open.
 *   tab    0 Explore, 1 Trips, 2 Saved, 3 Account
 *   stack  screens pushed over the tab, the last on top: { to: 'flights' | 'flight' | 'seats' | 'passenger' |
 *          'done' | 'hotels' | 'hotel' | 'trip' | 'currency' | 'lang', id }, each with `from`, the data-k of the
 *          key that pushed it (the focus goes back there)
 *   sheet  null | { kind: 'place', field } | { kind: 'dates' } | { kind: 'pax' } | { kind: 'filters' } |
 *          { kind: 'pay' } | { kind: 'checkin', id };  alert  null | { kind: 'cancel', id } | { kind: 'signout' }
 *   mode   0 flights, 1 hotels; from, to, city (indexes into TEXT.cities); dep, ret (days from 1 December);
 *          round, adults, kids, rooms, cabin; draft: the open sheet's own copy
 *   the rest is what the user did (sort, filters, the chosen flight, fare, seats, the travellers' fields, the
 *   payment, favourites, trips, price alerts, preferences, the banner), and fx: what the next drawing animates once.
 * The tool shows the "approximate" label next to the scene keys (device: 'phone'). Sample content in both preview
 * languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';
  var scrolls = {}; // data-scroll → where the user left it, for a screen that comes back
  var dragAt = 0; // when a swipe ended: the click that follows it is not a tap
  var t0 = 0; // when the countdowns started (the phone's clock reads 9:41 on Monday 30 November then)

  var TEXT = {
    ar: {
      app: 'رحّال',
      sep: '، ',
      arrow: '{a} ← {b}',
      range: '{a} – {b}',
      money: ['{n} د.إ', '{n} دولار'],
      dur: '{h} س {m} د',
      wk: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
      monthNames: ['ديسمبر', 'يناير'],
      monthYear: '{m} {y}',
      forms: {
        trav: ['مسافر واحد', 'مسافران', '{n} مسافرين', '{n} مسافرًا', '{n} مسافر'],
        guests: ['ضيف واحد', 'ضيفان', '{n} ضيوف', '{n} ضيفًا', '{n} ضيف'],
        rooms: ['غرفة واحدة', 'غرفتان', '{n} غرف', '{n} غرفة', '{n} غرفة'],
        nights: ['ليلة واحدة', 'ليلتان', '{n} ليالٍ', '{n} ليلة', '{n} ليلة'],
        flights: ['رحلة واحدة', 'رحلتان', '{n} رحلات', '{n} رحلة', '{n} رحلة'],
        hotels: ['فندق واحد', 'فندقان', '{n} فنادق', '{n} فندقًا', '{n} فندق'],
        reviews: ['تقييم واحد', 'تقييمان', '{n} تقييمات', '{n} تقييمًا', '{n} تقييم'],
        points: ['نقطة واحدة', 'نقطتان', '{n} نقاط', '{n} نقطة', '{n} نقطة'],
        // After a preposition or as an object (the dual changes in Arabic).
        travOf: ['مسافر واحد', 'مسافرَين', '{n} مسافرين', '{n} مسافرًا', '{n} مسافر'],
        nightsOf: ['ليلة واحدة', 'ليلتين', '{n} ليالٍ', '{n} ليلة', '{n} ليلة'],
        flightsOf: ['رحلة واحدة', 'رحلتين', '{n} رحلات', '{n} رحلة', '{n} رحلة']
      },
      tabs: ['استكشف', 'رحلاتي', 'المحفوظة', 'حسابي'],
      back: 'رجوع',
      close: 'إغلاق',
      me: { first: 'سارة', last: 'العتيبي', email: 'sara@example.com' },
      people: ['نورة العتيبي'],
      cities: [
        ['الرياض', 'RUH', 'السعودية', 'مطار الملك خالد الدولي'],
        ['جدة', 'JED', 'السعودية', 'مطار الملك عبدالعزيز الدولي'],
        ['أبها', 'AHB', 'السعودية', 'مطار أبها الدولي'],
        ['العُلا', 'ULH', 'السعودية', 'مطار العُلا الدولي'],
        ['دبي', 'DXB', 'الإمارات', 'مطار دبي الدولي'],
        ['إسطنبول', 'IST', 'تركيا', 'مطار إسطنبول']
      ],
      tags: [
        'عاصمة لا تهدأ',
        'البحر والبلد القديم',
        'جبال وضباب وهواء عليل',
        'صخور وتاريخ ونجوم',
        'مدينة لا تنام',
        'جسر بين قارتين'
      ],
      airlines: [
        ['طيران نسيم', 'NS'],
        ['الصقر للطيران', 'SQ'],
        ['طيران الواحة', 'WH'],
        ['سحاب', 'SB']
      ],
      explore: {
        hello: 'صباح الخير، {name}',
        title: 'إلى أين وجهتك؟',
        me: 'حسابك',
        bell: 'تنبيهات الأسعار',
        modes: ['طيران', 'فنادق'],
        modesLabel: 'نوع البحث',
        from: 'من',
        to: 'إلى',
        where: 'الوجهة',
        swap: 'بدّل مدينتي المغادرة والوصول',
        dates: [
          ['الذهاب', 'العودة'],
          ['الدخول', 'الخروج']
        ],
        oneWay: 'أضف العودة',
        who: ['المسافرون', 'الضيوف'],
        search: ['ابحث عن رحلات', 'ابحث عن فنادق'],
        popular: 'وجهات رائجة',
        prev: 'الوجهات السابقة',
        next: 'الوجهات التالية',
        fromPrice: ['ذهاب من {p}', 'الليلة من {p}'],
        deals: 'عروض اليوم',
        dealList: [
          ['خصم {n}٪ على فنادق أبها', 'للإقامة في ديسمبر، والإفطار مشمول'],
          ['جدة ذهابًا وعودة من {p}', 'من الرياض، حتى نهاية الشهر'],
          ['شتاء إسطنبول', 'رحلات يومية مباشرة من الرياض']
        ],
        badges: ['−{n}٪', 'عرض', 'جديد']
      },
      place: {
        titles: ['من أين تسافر؟', 'إلى أين تسافر؟', 'أين تريد الإقامة؟'],
        search: 'ابحث عن مدينة أو مطار',
        none: ['لا نتائج', 'جرّب اسم مدينة أخرى.']
      },
      dates: {
        title: 'اختر التواريخ',
        types: ['ذهاب وعودة', 'ذهاب فقط'],
        typesLabel: 'نوع الرحلة',
        empty: 'اختر يومًا',
        hint: 'تحت كل يوم أقل سعر للمسافر ذهابًا.',
        cheap: 'الأقل سعرًا',
        apply: 'اعتمد',
        applyN: 'اعتمد · {nights}',
        reset: 'مسح'
      },
      pax: {
        title: ['المسافرون والدرجة', 'الضيوف والغرف'],
        rows: ['البالغون', 'الأطفال', 'الغرف'],
        subs: ['{n} سنة فأكثر', 'من {a} إلى {b} سنة', 'حتى {n} ضيوف في الغرفة'],
        names: ['البالغين', 'الأطفال', 'الغرف'],
        less: 'أنقص عدد {x}',
        more: 'زد عدد {x}',
        cabin: 'الدرجة',
        cabins: ['اقتصادية', 'الأعمال', 'الأولى'],
        max: 'حتى {n} مسافرين في الحجز الواحد.',
        apply: 'تم'
      },
      results: {
        sub: '{dates} · {who}',
        sortLabel: 'ترتيب النتائج',
        sorts: ['الأفضل', 'الأرخص', 'الأسرع'],
        filter: 'الفلاتر',
        count: ['{flights} · السعر للمسافر ذهابًا وعودة', '{flights} · السعر للمسافر ذهابًا'],
        watch: ['راقب سعر هذا المسار', 'أوقف مراقبة السعر'],
        direct: 'مباشرة',
        stop: 'توقف في {city}',
        per: 'للمسافر',
        left: 'بقي {n} مقاعد بهذا السعر',
        bag: 'حقيبة يد مشمولة',
        tags: ['الأفضل', 'الأرخص', 'الأسرع'],
        empty: ['لا رحلات تطابق الفلاتر', 'خفّف الفلاتر لترى رحلات أكثر.', 'امسح الفلاتر'],
        loading: 'نبحث عن أفضل الأسعار…',
        nextDay: 'في اليوم التالي'
      },
      filters: {
        title: 'الفلاتر',
        reset: 'إعادة الضبط',
        stops: 'التوقفات',
        stopOpts: ['مباشرة', 'توقف واحد'],
        airlines: 'شركات الطيران',
        times: 'وقت الإقلاع',
        timeOpts: ['فجرًا', 'صباحًا', 'ظهرًا', 'مساءً'],
        from: 'من {p}',
        show: 'اعرض {flights}',
        none: 'لا رحلات بهذه الفلاتر'
      },
      detail: {
        title: 'تفاصيل الرحلة',
        legs: ['الذهاب', 'العودة'],
        layover: 'توقف {d} في {city}',
        baggage: 'الأمتعة',
        bags: [
          ['حقيبة يد', '{n} كجم مشمولة'],
          ['أمتعة مشحونة', 'غير مشمولة', '{n} كجم', '{c} × {n} كجم']
        ],
        fares: 'اختر السعر',
        fareList: [
          ['أساسي', 'حقيبة يد فقط، ولا يُسترد'],
          ['مرن', 'حقيبة {n} كجم، والتغيير مجاني'],
          ['بلس', 'حقيبتان {n} كجم، واسترداد كامل']
        ],
        included: 'مشمول',
        add: '+{p}',
        total: 'المجموع لـ{who}',
        cta: 'اختر المقعد'
      },
      seats: {
        title: 'اختر مقعدك',
        legend: ['متاح', 'محجوز', 'اختيارك', 'مساحة أوسع'],
        front: 'مقدمة الطائرة',
        exit: 'مخرج الطوارئ',
        seat: 'المقعد {s}',
        taken: 'محجوز',
        free: 'متاح',
        extra: 'مساحة أوسع للأرجل {p}',
        who: 'المسافر {n}',
        none: 'لم يُختر',
        cta: ['تابع', 'تابع دون مقعد'],
        foot: 'إن لم تختر، نخصص لك مقعدًا مجانًا عند تسجيل الوصول.',
        cost: 'المقاعد',
        gratis: 'مجانًا',
        map: 'خريطة المقاعد'
      },
      passenger: {
        title: 'بيانات المسافرين',
        fill: 'املأ ببياناتي',
        kinds: ['بالغ', 'طفل'],
        head: 'المسافر {n} · {kind}',
        titleLabel: 'اللقب',
        titles: ['السيد', 'السيدة'],
        first: 'الاسم الأول',
        last: 'اسم العائلة',
        hint: 'كما في جواز السفر',
        contact: 'التواصل',
        email: 'البريد',
        phone: 'الجوال',
        errors: [
          'اكتب الاسم كما في جواز السفر.',
          'اكتب بريدًا إلكترونيًا صحيحًا.',
          'اكتب رقم جوال من {n} أرقام يبدأ بـ{d}.'
        ],
        foot: 'نرسل التذكرة إلى بريدك، ونخبرك بأي تغيير برسالة نصية.',
        cta: 'تابع إلى الدفع'
      },
      pay: {
        title: 'الدفع',
        method: 'طريقة الدفع',
        methods: [
          ['البطاقة المحفوظة', 'تنتهي بـ{n}'],
          ['محفظة الجوال', 'ادفع بلمسة واحدة'],
          ['قسّمها على {n} دفعات', '{p} كل شهر، بلا فوائد'],
          ['نقاط رحّال', 'رصيدك {pts}، ولا يكفي لهذا الحجز']
        ],
        summary: 'ملخص السعر',
        rows: ['السعر × {who}', 'المقاعد', 'الضرائب والرسوم', 'المجموع'],
        hotelRows: ['{room} × {nights}', 'الضرائب والرسوم', 'المجموع'],
        incl: 'مشمولة',
        go: 'ادفع {p}',
        paying: 'جارٍ الدفع…',
        secure: 'دفع آمن ومشفّر، ولا نحفظ بيانات بطاقتك.'
      },
      done: {
        title: 'تم تأكيد حجزك!',
        sent: 'أرسلنا التفاصيل إلى',
        ref: 'رقم الحجز',
        pass: 'بطاقة الصعود',
        voucher: 'قسيمة الإقامة',
        rows: ['المسافر', 'التاريخ', 'الصعود', 'البوابة', 'المقعد', 'الدرجة'],
        hotelRows: ['الضيف', 'الدخول', 'الخروج', 'الغرفة'],
        later: 'تُعلن لاحقًا',
        qr: ['اعرض الرمز عند البوابة', 'اعرض الرمز عند الاستقبال'],
        qrLabel: 'رمز الحجز',
        wallet: ['أضف إلى المحفظة', 'في محفظتك'],
        trips: 'اعرض رحلاتي',
        close: 'تم'
      },
      hotels: {
        title: 'فنادق {city}',
        sub: '{dates} · {guests}',
        sorts: ['الأنسب', 'الأقل سعرًا', 'الأعلى تقييمًا'],
        count: '{hotels} · السعر لليلة شامل الضريبة',
        night: '/ الليلة',
        total: 'المجموع {p} لـ{nights}',
        fav: ['احفظ {name}', 'أزل {name} من المحفوظة'],
        stars: '{n} نجوم',
        scores: ['ممتاز', 'رائع', 'جيد جدًا'],
        km: '{n} كم من المركز',
        was: 'كان {p}'
      },
      hotelNames: [
        ['فندق نخيل الرياض', 'حي العليا'],
        ['دار الدرعية', 'الدرعية'],
        ['نُزل الملقا', 'حي الملقا'],
        ['فندق كورنيش البحر', 'الكورنيش الشمالي'],
        ['دار البلد', 'جدة التاريخية'],
        ['منتجع أبحر', 'أبحر الشمالية'],
        ['فندق قمة السحاب', 'السودة'],
        ['نُزل الضباب', 'وسط أبها'],
        ['منتجع الحبلة', 'قرية الحبلة'],
        ['منتجع وادي الصخور', 'وادي عشار'],
        ['نُزل الواحة', 'البلدة القديمة'],
        ['مخيم النجوم', 'محمية شرعان'],
        ['برج المرسى', 'دبي مارينا'],
        ['فندق الخور', 'ديرة'],
        ['منتجع النخلة', 'نخلة جميرا'],
        ['فندق البوسفور', 'بشكتاش'],
        ['دار السلطان أحمد', 'السلطان أحمد'],
        ['نُزل غلطة', 'غلطة']
      ],
      hotel: {
        photos: 'صور الفندق',
        photo: 'الصورة {n} من {t}',
        prev: 'الصورة السابقة',
        next: 'الصورة التالية',
        about: 'عن الفندق',
        blurb: 'غرف واسعة وخدمة على مدار الساعة، وعلى بعد دقائق من أشهر معالم المدينة.',
        amen: 'المرافق',
        amenities: ['واي فاي مجاني', 'مسبح', 'إفطار', 'موقف سيارات', 'نادٍ رياضي', 'منتجع صحي'],
        rooms: 'الغرف',
        roomList: [
          ['غرفة قياسية', 'سرير مزدوج · {n} م²'],
          ['غرفة بإطلالة', 'سرير كبير · {n} م²'],
          ['جناح', 'غرفة نوم وصالة · {n} م²']
        ],
        perks: ['الإفطار مشمول', 'إلغاء مجاني', 'لا يُسترد'],
        select: 'اختر',
        chosen: 'مختارة',
        pickRoom: 'اختر {room}',
        map: 'الموقع',
        copy: 'انسخ العنوان',
        pick: 'اختر غرفة لترى المجموع',
        reserve: 'احجز',
        totalFor: 'المجموع لـ{nights}'
      },
      trips: {
        title: 'رحلاتي',
        segs: ['القادمة', 'السابقة'],
        status: ['مؤكدة', 'تسجيل الوصول متاح', 'جاهز للصعود', 'مكتملة', 'ملغاة'],
        empty: [
          ['لا رحلات قادمة', 'ابحث عن وجهتك القادمة واحجزها في دقائق.'],
          ['لا رحلات سابقة', 'تظهر هنا رحلاتك بعد عودتك.']
        ],
        explore: 'استكشف الوجهات',
        out: ['سجّل الدخول لترى رحلاتك', 'حجوزاتك محفوظة في حسابك.'],
        swipe: ['سجّل وصولك', 'ألغِ', 'احجز ثانية']
      },
      trip: {
        title: 'تفاصيل الحجز',
        left: ['الإقلاع بعد', 'وصولك بعد'],
        units: ['يوم', 'ساعة', 'دقيقة', 'ثانية'],
        open: 'تسجيل الوصول مفتوح حتى ساعة قبل الإقلاع.',
        later: 'يفتح تسجيل الوصول قبل الإقلاع بـ{n} ساعة.',
        checkin: 'سجّل وصولك',
        rows: ['الرحلة', 'التاريخ', 'الإقلاع', 'المقاعد', 'الدرجة', 'المسافرون', 'المدفوع'],
        hotelRows: ['الفندق', 'الدخول', 'الخروج', 'الغرفة', 'الضيوف', 'المدفوع'],
        cancel: 'إلغاء الحجز',
        again: 'احجز مرة أخرى',
        cancelled: 'أُلغي هذا الحجز، ويُعاد المبلغ إلى بطاقتك.',
        none: 'عند تسجيل الوصول',
        gate: 'B12'
      },
      cancel: ['إلغاء الحجز؟', 'نعيد {p} إلى بطاقتك خلال {a} إلى {b} أيام عمل.', 'ألغِ الحجز', 'تراجع'],
      checkin: {
        title: 'تسجيل الوصول',
        step: 'الخطوة {n} من {t}',
        who: 'من سيسافر؟',
        pick: 'اختر مسافرًا واحدًا على الأقل.',
        rules: 'قبل أن تكمل',
        rulesText:
          'لا تضع البطاريات الاحتياطية في الأمتعة المشحونة، ولا تحمل في حقيبة اليد سوائل يزيد كل منها على {n} مل.',
        agree: 'أقرّ بأن أمتعتي خالية من المواد المحظورة',
        next: 'التالي',
        go: 'سجّل الوصول',
        busy: 'جارٍ تسجيل الوصول…'
      },
      saved: {
        title: 'المحفوظة',
        segs: ['الفنادق', 'تنبيهات الأسعار'],
        empty: [
          ['لا فنادق محفوظة', 'اضغط القلب على أي فندق ليظهر هنا.'],
          ['لا تنبيهات أسعار', 'اضغط الجرس في نتائج الرحلات لنراقب لك السعر.']
        ],
        now: 'أقل سعر الآن {p}',
        dropped: 'انخفض {p}',
        watch: 'راقب سعر {route}'
      },
      account: {
        title: 'حسابي',
        member: 'عضوية ذهبية · {pts}',
        groups: ['التفضيلات', 'الإشعارات'],
        rows: ['العملة', 'اللغة', 'انخفاض الأسعار', 'تحديثات الرحلات', 'العروض'],
        subs: ['حين ينخفض سعر مسار تراقبه', 'تغيير البوابة أو موعد الإقلاع', 'خصومات على وجهاتك المفضلة'],
        out: 'تسجيل الخروج',
        outAlert: ['تسجيل الخروج؟', 'تبقى حجوزاتك ومحفوظاتك في حسابك.', 'سجّل خروجي', 'إلغاء'],
        curTitle: 'العملة',
        currencies: ['ريال سعودي', 'درهم إماراتي', 'دولار أمريكي'],
        curFoot: 'تظهر الأسعار بهذه العملة، ويتم الدفع بالريال السعودي.',
        langTitle: 'لغة التطبيق',
        langs: ['العربية', 'الإنجليزية'],
        langFoot: 'تتغير لغة هذا التطبيق وحده، وتبقى لغة جوالك كما هي.',
        version: 'الإصدار {n}',
        signIn: ['سجّل الدخول', 'احفظ رحلاتك وتابع أسعار وجهاتك.', 'سجّل الدخول']
      },
      banner: {
        now: 'الآن',
        drop: 'انخفض السعر: {route} الآن من {p}',
        view: 'اعرض',
        watch: 'نراقب سعر {route}، ونخبرك حين ينخفض.',
        wallet: 'أُضيفت بطاقة الصعود إلى محفظتك.',
        checkin: 'تم تسجيل وصولك، وبطاقة الصعود جاهزة.',
        cancel: 'أُلغي الحجز، وسيعود المبلغ إلى بطاقتك.',
        fav: 'حُفظ الفندق في «المحفوظة».',
        unfav: 'أُزيل الفندق من «المحفوظة».',
        out: 'سجّلت خروجك. نراك قريبًا!',
        in: 'أهلًا بعودتك يا {name}.',
        copied: 'نسخنا عنوان الفندق.',
        synced: 'رحلاتك والأسعار محدّثة.'
      }
    },
    en: {
      app: 'Rahhal',
      sep: ', ',
      arrow: '{a} → {b}',
      range: '{a} – {b}',
      money: ['AED {n}', 'USD {n}'],
      dur: '{h}h {m}m',
      wk: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      monthNames: ['December', 'January'],
      monthYear: '{m} {y}',
      forms: {
        trav: ['{n} traveller', '{n} travellers', '{n} travellers', '{n} travellers', '{n} travellers'],
        guests: ['{n} guest', '{n} guests', '{n} guests', '{n} guests', '{n} guests'],
        rooms: ['{n} room', '{n} rooms', '{n} rooms', '{n} rooms', '{n} rooms'],
        nights: ['{n} night', '{n} nights', '{n} nights', '{n} nights', '{n} nights'],
        flights: ['{n} flight', '{n} flights', '{n} flights', '{n} flights', '{n} flights'],
        hotels: ['{n} hotel', '{n} hotels', '{n} hotels', '{n} hotels', '{n} hotels'],
        reviews: ['{n} review', '{n} reviews', '{n} reviews', '{n} reviews', '{n} reviews'],
        points: ['{n} point', '{n} points', '{n} points', '{n} points', '{n} points'],
        travOf: ['{n} traveller', '{n} travellers', '{n} travellers', '{n} travellers', '{n} travellers'],
        nightsOf: ['{n} night', '{n} nights', '{n} nights', '{n} nights', '{n} nights'],
        flightsOf: ['{n} flight', '{n} flights', '{n} flights', '{n} flights', '{n} flights']
      },
      tabs: ['Explore', 'Trips', 'Saved', 'Account'],
      back: 'Back',
      close: 'Close',
      me: { first: 'Sara', last: 'Alotaibi', email: 'sara@example.com' },
      people: ['Noura Alotaibi'],
      cities: [
        ['Riyadh', 'RUH', 'Saudi Arabia', 'King Khalid International'],
        ['Jeddah', 'JED', 'Saudi Arabia', 'King Abdulaziz International'],
        ['Abha', 'AHB', 'Saudi Arabia', 'Abha International'],
        ['AlUla', 'ULH', 'Saudi Arabia', 'AlUla International'],
        ['Dubai', 'DXB', 'UAE', 'Dubai International'],
        ['Istanbul', 'IST', 'Türkiye', 'Istanbul Airport']
      ],
      tags: [
        'A capital that never rests',
        'The sea and the old town',
        'Mountains, mist and cool air',
        'Rocks, history and stars',
        'A city that never sleeps',
        'A bridge between continents'
      ],
      airlines: [
        ['Naseem Air', 'NS'],
        ['Saqr Airways', 'SQ'],
        ['Wahah Air', 'WH'],
        ['Sahab', 'SB']
      ],
      explore: {
        hello: 'Good morning, {name}',
        title: 'Where to next?',
        me: 'Your account',
        bell: 'Price alerts',
        modes: ['Flights', 'Hotels'],
        modesLabel: 'What to search',
        from: 'From',
        to: 'To',
        where: 'Destination',
        swap: 'Swap the departure and arrival cities',
        dates: [
          ['Depart', 'Return'],
          ['Check-in', 'Check-out']
        ],
        oneWay: 'Add a return',
        who: ['Travellers', 'Guests'],
        search: ['Search flights', 'Search hotels'],
        popular: 'Popular destinations',
        prev: 'Previous destinations',
        next: 'Next destinations',
        fromPrice: ['One way from {p}', 'A night from {p}'],
        deals: "Today's deals",
        dealList: [
          ['{n}% off hotels in Abha', 'For stays in December, breakfast included'],
          ['Jeddah return from {p}', 'From Riyadh, until the end of the month'],
          ['Istanbul in winter', 'Direct flights from Riyadh every day']
        ],
        badges: ['−{n}%', 'Deal', 'New']
      },
      place: {
        titles: ['Where from?', 'Where to?', 'Where will you stay?'],
        search: 'Search a city or an airport',
        none: ['No results', 'Try another city name.']
      },
      dates: {
        title: 'Pick the dates',
        types: ['Return', 'One way'],
        typesLabel: 'Trip type',
        empty: 'Pick a day',
        hint: 'Under each day, the lowest one-way fare per traveller.',
        cheap: 'Lowest fare',
        apply: 'Apply',
        applyN: 'Apply · {nights}',
        reset: 'Clear'
      },
      pax: {
        title: ['Travellers and class', 'Guests and rooms'],
        rows: ['Adults', 'Children', 'Rooms'],
        subs: ['{n} years or older', '{a} to {b} years', 'Up to {n} guests a room'],
        names: ['adults', 'children', 'rooms'],
        less: 'Fewer {x}',
        more: 'More {x}',
        cabin: 'Class',
        cabins: ['Economy', 'Business', 'First'],
        max: 'Up to {n} travellers in one booking.',
        apply: 'Done'
      },
      results: {
        sub: '{dates} · {who}',
        sortLabel: 'Sort the results',
        sorts: ['Best', 'Cheapest', 'Fastest'],
        filter: 'Filters',
        count: ['{flights} · Return price per traveller', '{flights} · One-way price per traveller'],
        watch: ['Watch the price of this route', 'Stop watching the price'],
        direct: 'Direct',
        stop: 'Stop in {city}',
        per: 'per traveller',
        left: '{n} seats left at this price',
        bag: 'Cabin bag included',
        tags: ['Best', 'Cheapest', 'Fastest'],
        empty: ['No flights match the filters', 'Loosen the filters to see more flights.', 'Clear the filters'],
        loading: 'Finding the best fares…',
        nextDay: 'The next day'
      },
      filters: {
        title: 'Filters',
        reset: 'Reset',
        stops: 'Stops',
        stopOpts: ['Direct', 'One stop'],
        airlines: 'Airlines',
        times: 'Take-off time',
        timeOpts: ['Night', 'Morning', 'Afternoon', 'Evening'],
        from: 'from {p}',
        show: 'Show {flights}',
        none: 'No flights with these filters'
      },
      detail: {
        title: 'Flight details',
        legs: ['Outbound', 'Return'],
        layover: '{d} stop in {city}',
        baggage: 'Baggage',
        bags: [
          ['Cabin bag', '{n} kg included'],
          ['Checked bags', 'Not included', '{n} kg', '{c} × {n} kg']
        ],
        fares: 'Choose a fare',
        fareList: [
          ['Basic', 'Cabin bag only, no refund'],
          ['Flex', '{n} kg bag, free changes'],
          ['Plus', 'Two {n} kg bags, full refund']
        ],
        included: 'Included',
        add: '+{p}',
        total: 'Total for {who}',
        cta: 'Choose seats'
      },
      seats: {
        title: 'Choose your seat',
        legend: ['Free', 'Taken', 'Yours', 'Extra legroom'],
        front: 'Front of the plane',
        exit: 'Emergency exit',
        seat: 'Seat {s}',
        taken: 'taken',
        free: 'free',
        extra: 'extra legroom {p}',
        who: 'Traveller {n}',
        none: 'Not chosen',
        cta: ['Continue', 'Continue without a seat'],
        foot: 'If you do not choose, we give you a free seat at check-in.',
        cost: 'Seats',
        gratis: 'Free',
        map: 'Seat map'
      },
      passenger: {
        title: 'Traveller details',
        fill: 'Fill in with my details',
        kinds: ['Adult', 'Child'],
        head: 'Traveller {n} · {kind}',
        titleLabel: 'Title',
        titles: ['Mr', 'Ms'],
        first: 'First name',
        last: 'Last name',
        hint: 'As in the passport',
        contact: 'Contact',
        email: 'Email',
        phone: 'Mobile',
        errors: [
          'Type the name as in the passport.',
          'Type a valid email.',
          'Type a mobile number of {n} digits starting with {d}.'
        ],
        foot: 'We send the ticket to your email and tell you of any change by text message.',
        cta: 'Continue to payment'
      },
      pay: {
        title: 'Payment',
        method: 'Payment method',
        methods: [
          ['Saved card', 'Ending in {n}'],
          ['Phone wallet', 'Pay with one touch'],
          ['Split in {n} payments', '{p} a month, no interest'],
          ['Rahhal points', 'Your balance is {pts}, not enough for this booking']
        ],
        summary: 'Price summary',
        rows: ['Fare × {who}', 'Seats', 'Taxes and fees', 'Total'],
        hotelRows: ['{room} × {nights}', 'Taxes and fees', 'Total'],
        incl: 'Included',
        go: 'Pay {p}',
        paying: 'Paying…',
        secure: 'Secure, encrypted payment; we do not keep your card details.'
      },
      done: {
        title: 'Your booking is confirmed!',
        sent: 'We sent the details to',
        ref: 'Booking reference',
        pass: 'Boarding pass',
        voucher: 'Stay voucher',
        rows: ['Traveller', 'Date', 'Boarding', 'Gate', 'Seat', 'Class'],
        hotelRows: ['Guest', 'Check-in', 'Check-out', 'Room'],
        later: 'Shown later',
        qr: ['Show the code at the gate', 'Show the code at the front desk'],
        qrLabel: 'Booking code',
        wallet: ['Add to wallet', 'In your wallet'],
        trips: 'See my trips',
        close: 'Done'
      },
      hotels: {
        title: 'Hotels in {city}',
        sub: '{dates} · {guests}',
        sorts: ['Best match', 'Lowest price', 'Top rated'],
        count: '{hotels} · Price a night, taxes included',
        night: '/ night',
        total: 'Total {p} for {nights}',
        fav: ['Save {name}', 'Remove {name} from saved'],
        stars: '{n} stars',
        scores: ['Exceptional', 'Superb', 'Very good'],
        km: '{n} km from the centre',
        was: 'Was {p}'
      },
      hotelNames: [
        ['Riyadh Palms Hotel', 'Olaya'],
        ['Diriyah House', 'Diriyah'],
        ['Malqa Inn', 'Al Malqa'],
        ['Corniche Sea Hotel', 'North Corniche'],
        ['Al Balad House', 'Historic Jeddah'],
        ['Obhur Resort', 'North Obhur'],
        ['Cloud Peak Hotel', 'Al Soudah'],
        ['Mist Lodge', 'Central Abha'],
        ['Habala Resort', 'Habala Village'],
        ['Rock Valley Resort', 'Ashar Valley'],
        ['Oasis Lodge', 'Old Town'],
        ['Starlight Camp', 'Sharaan Reserve'],
        ['Marina Tower Hotel', 'Dubai Marina'],
        ['Creek Hotel', 'Deira'],
        ['Palm Resort', 'Palm Jumeirah'],
        ['Bosphorus Hotel', 'Besiktas'],
        ['Sultanahmet House', 'Sultanahmet'],
        ['Galata Inn', 'Galata']
      ],
      hotel: {
        photos: 'Hotel photos',
        photo: 'Photo {n} of {t}',
        prev: 'Previous photo',
        next: 'Next photo',
        about: 'About the hotel',
        blurb: 'Spacious rooms and service around the clock, minutes from the best-known sights of the city.',
        amen: 'Amenities',
        amenities: ['Free Wi-Fi', 'Pool', 'Breakfast', 'Parking', 'Gym', 'Spa'],
        rooms: 'Rooms',
        roomList: [
          ['Standard room', 'Double bed · {n} m²'],
          ['Room with a view', 'King bed · {n} m²'],
          ['Suite', 'Bedroom and lounge · {n} m²']
        ],
        perks: ['Breakfast included', 'Free cancellation', 'No refund'],
        select: 'Select',
        chosen: 'Selected',
        pickRoom: 'Select {room}',
        map: 'Location',
        copy: 'Copy the address',
        pick: 'Select a room to see the total',
        reserve: 'Reserve',
        totalFor: 'Total for {nights}'
      },
      trips: {
        title: 'Trips',
        segs: ['Upcoming', 'Past'],
        status: ['Confirmed', 'Check-in open', 'Ready to board', 'Completed', 'Cancelled'],
        empty: [
          ['No upcoming trips', 'Find your next destination and book it in minutes.'],
          ['No past trips', 'Your trips show here after you come back.']
        ],
        explore: 'Explore destinations',
        out: ['Sign in to see your trips', 'Your bookings are kept in your account.'],
        swipe: ['Check in', 'Cancel', 'Book again']
      },
      trip: {
        title: 'Booking details',
        left: ['Take-off in', 'Check-in in'],
        units: ['days', 'hours', 'min', 'sec'],
        open: 'Check-in is open until an hour before take-off.',
        later: 'Check-in opens {n} hours before take-off.',
        checkin: 'Check in',
        rows: ['Flight', 'Date', 'Take-off', 'Seats', 'Class', 'Travellers', 'Paid'],
        hotelRows: ['Hotel', 'Check-in', 'Check-out', 'Room', 'Guests', 'Paid'],
        cancel: 'Cancel the booking',
        again: 'Book again',
        cancelled: 'This booking is cancelled; the money goes back to your card.',
        none: 'At check-in',
        gate: 'B12'
      },
      cancel: [
        'Cancel the booking?',
        'We return {p} to your card within {a} to {b} working days.',
        'Cancel it',
        'Keep it'
      ],
      checkin: {
        title: 'Check-in',
        step: 'Step {n} of {t}',
        who: 'Who is flying?',
        pick: 'Choose at least one traveller.',
        rules: 'Before you go on',
        rulesText: 'Keep spare batteries out of checked bags, and carry no liquid over {n} ml in the cabin bag.',
        agree: 'I confirm my bags hold nothing that is not allowed',
        next: 'Next',
        go: 'Check in',
        busy: 'Checking in…'
      },
      saved: {
        title: 'Saved',
        segs: ['Hotels', 'Price alerts'],
        empty: [
          ['No saved hotels', 'Press the heart on any hotel to find it here.'],
          ['No price alerts', 'Press the bell on flight results and we watch the price for you.']
        ],
        now: 'Lowest now {p}',
        dropped: 'Down {p}',
        watch: 'Watch the price of {route}'
      },
      account: {
        title: 'Account',
        member: 'Gold member · {pts}',
        groups: ['Preferences', 'Notifications'],
        rows: ['Currency', 'Language', 'Price drops', 'Trip updates', 'Offers'],
        subs: [
          'When a route you watch gets cheaper',
          'A gate change or a new take-off time',
          'Discounts on your favourite places'
        ],
        out: 'Sign out',
        outAlert: ['Sign out?', 'Your bookings and saved places stay in your account.', 'Sign me out', 'Cancel'],
        curTitle: 'Currency',
        currencies: ['Saudi riyal', 'UAE dirham', 'US dollar'],
        curFoot: 'Prices show in this currency; you pay in Saudi riyals.',
        langTitle: 'App language',
        langs: ['Arabic', 'English'],
        langFoot: 'Only this app changes its language; your phone keeps its own.',
        version: 'Version {n}',
        signIn: ['Sign in', 'Keep your trips and follow the prices of your places.', 'Sign in']
      },
      banner: {
        now: 'now',
        drop: 'Price drop: {route} now from {p}',
        view: 'View',
        watch: 'Watching {route}; we tell you when it gets cheaper.',
        wallet: 'The boarding pass is in your wallet.',
        checkin: 'You are checked in; the boarding pass is ready.',
        cancel: 'The booking is cancelled; the money goes back to your card.',
        fav: 'The hotel is in Saved.',
        unfav: 'The hotel left Saved.',
        out: 'You signed out. See you soon!',
        in: 'Welcome back, {name}.',
        copied: 'The hotel address is copied.',
        synced: 'Your trips and fares are up to date.'
      }
    }
  };

  /* ---------------------------------------------------------------- data (no language text) */

  // The cities of TEXT.cities: where they are (for the flight times and fares) and their pictures.
  var COORDS = [
    [24.71, 46.68],
    [21.49, 39.19],
    [18.22, 42.51],
    [26.61, 37.92],
    [25.25, 55.36],
    [41.01, 28.98]
  ];
  var CITY_ART = ['ruh', 'jed', 'abha', 'ula', 'dxb', 'ist'];
  var POPULAR = [3, 2, 1, 4, 5, 0];
  var RATES = [1, 0.98, 0.2667];
  var CUR = ['SAR', 'AED', 'USD'];
  var PLANES = ['A320neo', 'A321neo', '737-8'];
  var AIR_TONES = ['primary', 'secondary', 'success', 'warning'];
  // A day's flights: airline, take-off (minutes after midnight), the stop's time on the ground, the fare's factor.
  var DAY = [
    { al: 0, dep: 370, stop: 0, pf: 1.0 },
    { al: 1, dep: 525, stop: 0, pf: 1.16 },
    { al: 2, dep: 690, stop: 75, pf: 0.79 },
    { al: 0, dep: 845, stop: 0, pf: 1.07 },
    { al: 3, dep: 1070, stop: 120, pf: 0.86 },
    { al: 1, dep: 1280, stop: 0, pf: 0.93 }
  ];
  var CABIN = [1, 2.6, 4.1];
  var FARE_ADD = [0, 140, 320];
  var DROP = 60; // what a watched route's lowest fare drops by
  // The hotels of TEXT.hotelNames: city, stars, rating, reviews, price a night (riyals), km from the centre, amenities.
  var HOTELS = [
    [0, 5, 4.6, 1890, 880, 7, [0, 1, 2, 3, 4, 5]],
    [0, 5, 4.8, 940, 1240, 18, [0, 1, 2, 3, 5]],
    [0, 4, 4.2, 640, 390, 9, [0, 2, 3]],
    [1, 5, 4.7, 2310, 920, 4, [0, 1, 2, 3, 4, 5]],
    [1, 4, 4.5, 975, 540, 1, [0, 2]],
    [1, 5, 4.6, 1320, 1060, 22, [0, 1, 2, 3, 4]],
    [2, 5, 4.8, 1240, 690, 12, [0, 1, 2, 3, 4, 5]],
    [2, 4, 4.4, 530, 420, 2, [0, 2, 3]],
    [2, 4, 4.6, 310, 560, 25, [0, 2, 3, 5]],
    [3, 5, 4.9, 860, 1450, 14, [0, 1, 2, 3, 5]],
    [3, 4, 4.5, 412, 780, 2, [0, 2, 3]],
    [3, 4, 4.7, 268, 940, 30, [0, 2, 3]],
    [4, 5, 4.8, 3120, 1180, 25, [0, 1, 2, 3, 4, 5]],
    [4, 4, 4.3, 1460, 610, 6, [0, 1, 2, 4]],
    [4, 5, 4.7, 2780, 1690, 28, [0, 1, 2, 3, 4, 5]],
    [5, 5, 4.7, 2050, 1050, 5, [0, 1, 2, 4, 5]],
    [5, 4, 4.6, 1720, 560, 1, [0, 2]],
    [5, 4, 4.4, 890, 470, 3, [0, 2, 4]]
  ].map(function (h, i) {
    return { id: i + 1, city: h[0], stars: h[1], rate: h[2], reviews: h[3], price: h[4], km: h[5], amen: h[6] };
  });
  var ROOM_FACTOR = [1, 1.35, 2.1];
  var ROOM_SIZE = [28, 36, 64];
  var ROOM_PERKS = [[2], [0, 1], [0, 1]];
  var AMEN_ICONS = ['wifi', 'pool', 'coffee', 'park', 'gym', 'spa'];
  var DEALS = [
    { art: 'abha', mode: 1, city: 2, badge: 0 },
    { art: 'jed', mode: 0, from: 0, to: 1, badge: 1 },
    { art: 'ist', mode: 0, from: 0, to: 5, badge: 2 }
  ];
  var DISCOUNT = { 2: 0.8 }; // the Abha deal: 20% off its hotels
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var ROWS = 16;
  var EXIT_ROW = 10;
  var NOW = 581; // 9:41, the phone's clock, on the day before 1 December
  var PAST_MONTHS = [7, 4]; // the months of the past trips (trip.past): August and May 2026

  function km(a, b) {
    var r = Math.PI / 180;
    var p = COORDS[a];
    var q = COORDS[b];
    var dl = (q[0] - p[0]) * r;
    var dg = (q[1] - p[1]) * r;
    var x =
      Math.sin(dl / 2) * Math.sin(dl / 2) +
      Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin(dg / 2) * Math.sin(dg / 2);
    return 12742 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function five(x) {
    return Math.round(x / 5) * 5;
  }
  function airTime(a, b) {
    return five(40 + km(a, b) / 13);
  }
  function weekday(d) {
    return (2 + d) % 7; // 1 December 2026 is a Tuesday
  }
  function dayFactor(d) {
    var w = weekday(d);
    return 1 + 0.16 * Math.sin(d * 0.9 + 1) + (w === 4 || w === 5 ? 0.12 : 0) + (d >= 19 && d <= 33 ? 0.1 : 0);
  }
  function hub(a, b) {
    return [1, 0, 4].filter(function (c) {
      return c !== a && c !== b;
    })[0];
  }
  // The flights of a day between two cities: { id, al, no, dep, dur, stops, via, legs, price (per traveller) }.
  function flightsFor(o) {
    var base = (180 + km(o.from, o.to) * 0.35) * dayFactor(o.day) * CABIN[o.cabin || 0] * (o.round ? 1.85 : 1);
    var list = DAY.map(function (t, i) {
      var via = t.stop ? hub(o.from, o.to) : -1;
      var legs = t.stop ? [airTime(o.from, via), airTime(via, o.to)] : [airTime(o.from, o.to) + (i % 2) * 5];
      return {
        id: i + 1,
        al: t.al,
        no: 100 + ((o.from * 37 + o.to * 11 + i * 53) % 800),
        dep: t.dep,
        dur:
          legs.reduce(function (a, b) {
            return a + b;
          }, 0) + t.stop,
        stops: t.stop ? 1 : 0,
        via: via,
        stop: t.stop,
        legs: legs,
        plane: PLANES[(i + o.to) % PLANES.length],
        price: five(base * t.pf)
      };
    });
    if (o.drop) {
      var low = list.reduce(function (a, f) {
        return f.price < a.price ? f : a;
      }, list[0]);
      low.price -= o.drop;
    }
    return list;
  }
  function lowest(list) {
    return list.reduce(function (a, f) {
      return Math.min(a, f.price);
    }, Infinity);
  }
  function seatOf(row, c) {
    var taken = ((Math.imul(row * 31 + c * 7 + 11, 2654435761) >>> 0) >>> 11) % 100 < 38;
    return {
      id: row + LETTERS[c],
      taken: taken,
      extra: row <= 2 ? 95 : row === EXIT_ROW ? 75 : 0
    };
  }
  function refOf(id) {
    var s = ((id * 7919 + 104729) % 1679616).toString(36).toUpperCase();
    while (s.length < 4) s = 'X' + s;
    return 'RH' + s.slice(-4);
  }
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) h = ((h ^ s.charCodeAt(i)) * 16777619) >>> 0;
    return h || 1;
  }

  function start() {
    return {
      tab: 0,
      stack: [],
      sheet: null,
      alert: null,
      mode: 0,
      round: true,
      from: 0,
      to: 3,
      city: 2,
      dep: 17,
      ret: 21,
      adults: 1,
      kids: 0,
      rooms: 1,
      cabin: 0,
      draft: null,
      q: '',
      page: 0,
      sort: 0,
      filters: { stops: [true, true], air: [true, true, true, true], times: [false, false, false, false] },
      loading: 0,
      loadSeq: 0,
      flight: 0,
      fare: 0,
      seats: [],
      pax: [],
      email: '',
      phone: '',
      tried: false,
      pay: 0,
      payFor: 'flight',
      paying: false,
      hsort: 0,
      fav: { 7: true },
      hotel: 0,
      photo: 0,
      room: -1,
      trips: [
        {
          id: 1,
          kind: 'flight',
          status: 'up',
          from: 0,
          to: 2,
          day: 0,
          back: null,
          dep: 510,
          al: 0,
          no: 132,
          dur: 95,
          stops: 0,
          via: -1,
          fare: 1,
          cabin: 0,
          seats: ['14C', '14D'],
          names: null,
          n: 2,
          price: 1280,
          checked: false
        },
        {
          id: 2,
          kind: 'hotel',
          status: 'up',
          hotel: 4,
          day: 17,
          back: 21,
          room: 1,
          guests: 2,
          rooms: 1,
          price: 4970
        },
        {
          id: 3,
          kind: 'flight',
          status: 'done',
          from: 1,
          to: 5,
          past: 0,
          pastDay: 12,
          dep: 135,
          al: 1,
          no: 407,
          dur: 250,
          stops: 0,
          via: -1,
          fare: 0,
          cabin: 0,
          seats: ['22A'],
          names: null,
          n: 1,
          price: 1890,
          checked: true
        },
        {
          id: 4,
          kind: 'hotel',
          status: 'done',
          hotel: 13,
          past: 1,
          pastDay: 3,
          nights: 3,
          room: 0,
          guests: 2,
          rooms: 1,
          price: 3540
        }
      ],
      seq: 5,
      tseg: 0,
      sseg: 0,
      watch: [{ from: 0, to: 4, on: true }],
      drop: { '0-4': 85 },
      wallet: {},
      checkin: null,
      prefs: { cur: 0, lang: 0, drops: true, updates: true, offers: false },
      out: false,
      banner: 0,
      bannerSeq: 0,
      bannerKind: '',
      bannerData: null,
      bannerOut: false,
      fx: null
    };
  }

  // Line drawings on a 24 grid for what the identity's icons have no meaning for; `fill` ones are solid.
  var GLYPHS = {
    plane: {
      fill: true,
      d: [
        'M20.5 10.8c.9 0 1.5.5 1.5 1.2s-.6 1.2-1.5 1.2H14l-4.5 7.3H7.6l2.4-7.3H6.2l-1.8 2.6H3l.9-3.8L3 8.2h1.4l1.8 2.6H10L7.6 3.5h1.9l4.5 7.3z'
      ]
    },
    pin: {
      d: ['M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z', 'M12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z']
    },
    heart: { d: ['M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z'] },
    heartOn: {
      fill: true,
      d: ['M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z']
    },
    swap: { d: ['M8 4v16', 'M4.5 7.5L8 4l3.5 3.5', 'M16 20V4', 'M12.5 16.5L16 20l3.5-3.5'] },
    bed: {
      d: [
        'M3 18V6',
        'M3 14h18v4',
        'M21 14v-2.5A2.5 2.5 0 0 0 18.5 9H11v5',
        'M7 9.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z'
      ]
    },
    users: {
      d: [
        'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
        'M2.5 20a6.5 6.5 0 0 1 13 0',
        'M16 4.3a3.5 3.5 0 0 1 0 6.4',
        'M18 14a6.5 6.5 0 0 1 3.5 6'
      ]
    },
    bag: {
      d: [
        'M7 7.5h10a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 7 7.5z',
        'M9.5 7.5V5h5v2.5',
        'M9 11v6',
        'M15 11v6'
      ]
    },
    suitcase: {
      d: ['M5 8h14v11H5z', 'M9 8V5.5h6V8', 'M5 12.5h14']
    },
    seat: { d: ['M7 4v9a2 2 0 0 0 2 2h7', 'M7 13h9a2 2 0 0 1 2 2v2', 'M9.5 15l-1.5 5', 'M15.5 15l1.5 5'] },
    wifi: {
      d: [
        'M2.8 9.2a13 13 0 0 1 18.4 0',
        'M5.8 12.6a8.7 8.7 0 0 1 12.4 0',
        'M8.9 15.9a4.4 4.4 0 0 1 6.2 0',
        'M12 19.2h.01'
      ]
    },
    pool: {
      d: [
        'M3 18c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1',
        'M8 15V6a2 2 0 0 1 3.5-1.3',
        'M14 15V6a2 2 0 0 1 3.5-1.3',
        'M8 9h6',
        'M8 12.5h6'
      ]
    },
    coffee: {
      d: [
        'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z',
        'M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16',
        'M8.5 3.5c0 1 1 1.5 1 2.5',
        'M12.5 3.5c0 1 1 1.5 1 2.5'
      ]
    },
    park: {
      d: [
        'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
        'M10 16.5v-9h3a2.6 2.6 0 0 1 0 5.2h-3'
      ]
    },
    gym: { d: ['M6.5 8v8', 'M17.5 8v8', 'M4 10v4', 'M20 10v4', 'M6.5 12h11'] },
    spa: {
      d: [
        'M12 20c-4.5 0-7.5-3-7.5-7.5 3.5 0 6 1.5 7.5 4 1.5-2.5 4-4 7.5-4 0 4.5-3 7.5-7.5 7.5z',
        'M12 16.5c-1.5-2.3-1.5-6.5 0-10.5 1.5 4 1.5 8.2 0 10.5z'
      ]
    },
    star: { fill: true, d: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z'] },
    sliders: { d: ['M4 7h9', 'M17 7h3', 'M4 17h3', 'M11 17h9', 'M15 5v4', 'M9 15v4'] },
    wallet: {
      d: ['M4 7.5A2.5 2.5 0 0 1 6.5 5H17v3', 'M4 7.5V17a2 2 0 0 0 2 2h14V8H6.5A2.5 2.5 0 0 1 4 7.5z', 'M16.5 13.5h.01']
    },
    ticket: { d: ['M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z', 'M14 7.5v1.5', 'M14 11.3v1.4', 'M14 15v1.5'] },
    globe: {
      d: [
        'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
        'M3.5 12h17',
        'M12 3.5c2.3 2.5 3.5 5.3 3.5 8.5s-1.2 6-3.5 8.5c-2.3-2.5-3.5-5.3-3.5-8.5s1.2-6 3.5-8.5z'
      ]
    },
    coins: {
      d: [
        'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
        'M14.5 9.5c-.4-1-1.3-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.3 0-2.2-.6-2.6-1.6',
        'M12 6.5V8',
        'M12 16v1.5'
      ]
    },
    tag: { d: ['M3.5 12.5V4.5h8l9 9-8 8z', 'M8 8.5h.01'] },
    out: { d: ['M14 4.5H6.5v15H14', 'M10 12h10', 'M17 8.5l3.5 3.5-3.5 3.5'] },
    map: { d: ['M9 4.5l-5 2v13l5-2 6 2 5-2v-13l-5 2z', 'M9 4.5v13', 'M15 6.5v13'] },
    copy: { d: ['M9 9h10v10H9z', 'M5 15V5h10'] },
    shield: { d: ['M12 3.5l7 3v5c0 4.4-3 8-7 9-4-1-7-4.6-7-9v-5z', 'M9 12l2 2 4-4'] }
  };
  var MIRROR = { plane: true, out: true };

  var CSS = [
    // The kit's reset (.ios-screen button: font and color inherited) outranks one-class rules: the rules for keys
    // here name the screen too, and the kit's own keys get their weight back.
    '.tv-screen .ios-btn, .tv-screen .ios-pill, .tv-screen .ios-tab { font-weight: 600; }',
    '.tv-screen .ios-btn { font-size: 17px; }',
    '.tv-screen .ios-alert-actions > * { padding-inline: 10px; font-size: 16px; }',
    '.tv-screen .ios-pill { color: var(--color-accent-text); }',
    '.tv-screen .ios-btn--plain { min-block-size: 44px; }',
    '.tv-screen .ios-round { position: relative; }',
    '.hw-btn > .tv-face { display: contents; }',
    '.tv-screen .ios-list :focus-visible, .tv-screen .ios-seg :focus-visible { outline-offset: -3px; }',
    '.tv-screen .ios-seg > button[aria-checked="true"] { background: var(--color-background); box-shadow: 0 2px 8px -1px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.scene[data-mode="dark"] .tv-screen .ios-seg > button[aria-checked="true"] { background: color-mix(in srgb, var(--color-on-surface) 22%, var(--color-background)); }',
    '.tv-glyph { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.25em; block-size: 1.25em; }',
    '.tv-glyph svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .tv-glyph[data-mirror="true"] svg { transform: scaleX(-1); }',
    '.ios-cell-icon[data-tone] { color: var(--color-background); }',
    '.ios-cell-icon[data-tone="danger"] { background: var(--color-danger); }',
    '.ios-cell-icon[data-tone="info"] { background: var(--color-info); }',
    '.ios-cell-icon[data-tone="success"] { background: var(--color-success); }',
    '.ios-cell-icon[data-tone="warning"] { background: var(--color-warning); }',
    '.ios-cell-icon[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.ios-cell-icon[data-tone="neutral"] { background: var(--color-neutral-500); }',
    '.ios-cell-icon .tv-glyph { inline-size: 18px; block-size: 18px; }',
    '.ios-tab .tv-glyph { inline-size: 26px; block-size: 26px; }',
    '.tv-screen .tv-cell-key { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: 12px; padding: 0; border: 0; background: none; text-align: start; }',

    // Pages: a pushed one slides in over the one it leaves; a popped one slides away from its parent.
    '.tv-page { position: absolute; z-index: 0; inset: 0; display: flex; flex-direction: column; background: inherit; }',
    '.tv-page[data-enter="push"], .tv-leave[data-leave="pop"] { box-shadow: 0 0 36px -6px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }',
    '.tv-page[data-enter="push"] { animation: tv-in 0.45s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.tv-leave[data-leave="push"] { animation: tv-under-out 0.45s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.tv-page[data-enter="pop"] { animation: tv-under-in 0.4s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.tv-leave[data-leave="pop"] { animation: tv-out 0.4s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.scene[dir="rtl"] .tv-page[data-enter="push"] { animation-name: tv-in-rtl; }',
    '.scene[dir="rtl"] .tv-leave[data-leave="push"] { animation-name: tv-under-out-rtl; }',
    '.scene[dir="rtl"] .tv-page[data-enter="pop"] { animation-name: tv-under-in-rtl; }',
    '.scene[dir="rtl"] .tv-leave[data-leave="pop"] { animation-name: tv-out-rtl; }',
    '.tv-page[data-enter="tab"], .tv-page[data-enter="fade"] { animation: tv-fade 0.25s ease-out; }',
    '.tv-leave { pointer-events: none; }',
    '@media (prefers-reduced-motion: reduce) { .tv-leave { display: none; } }',
    '@keyframes tv-in { from { transform: translateX(100%); } }',
    '@keyframes tv-in-rtl { from { transform: translateX(-100%); } }',
    '@keyframes tv-out { to { transform: translateX(100%); } }',
    '@keyframes tv-out-rtl { to { transform: translateX(-100%); } }',
    '@keyframes tv-under-out { to { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes tv-under-out-rtl { to { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes tv-under-in { from { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes tv-under-in-rtl { from { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes tv-fade { from { opacity: 0; } }',
    '@keyframes tv-rise { from { opacity: 0; transform: translateY(14px); } }',
    '@keyframes tv-pop { from { transform: scale(0.6); opacity: 0; } }',
    '@keyframes tv-beat { 40% { transform: scale(1.3); } }',
    '@keyframes tv-turn { to { transform: rotate(1turn); } }',
    '@keyframes tv-spin { from { transform: rotate(-180deg); } }',
    '@keyframes tv-from-below { from { transform: translateY(70%); opacity: 0; } }',
    '@keyframes tv-from-above { from { transform: translateY(-70%); opacity: 0; } }',
    '@keyframes tv-next { from { transform: translateX(calc(100% + 10px)); opacity: 0.4; } }',
    '@keyframes tv-prev { from { transform: translateX(calc(-100% - 10px)); opacity: 0.4; } }',
    '@keyframes tv-shine { from { background-position: 100% 0; } to { background-position: -100% 0; } }',
    '@keyframes tv-ring { from { transform: scale(0.6); opacity: 0.7; } to { transform: scale(1.8); opacity: 0; } }',
    // The kit's overlays play their entrance whenever they are drawn: here only when they open.
    '.tv-screen > .ios-dim:not([data-enter]), .tv-screen > .ios-sheet:not([data-enter]), .tv-screen > .ios-alert:not([data-enter]), .tv-screen > .ios-banner:not([data-enter]) { animation: none; }',
    '.tv-screen > .ios-banner[data-leave] { animation: tv-banner-out 0.4s ease-in forwards; }',
    '@keyframes tv-banner-out { to { transform: translateY(-150%); opacity: 0; } }',
    '.tv-screen > .app-overlay > :not([data-enter]), .tv-screen > .md-snackbar:not([data-enter]) { animation: none; }',
    '.tv-screen > .md-snackbar[data-leave] { animation: tv-snack-out 0.4s ease-in forwards; }',
    '@keyframes tv-snack-out { to { transform: translateY(24px); opacity: 0; } }',
    '.tv-screen .app-body--notabs { padding-block-end: calc(var(--dv-bottom) + 24px); }',
    // On Android and in the unified look (Material's blocks): the glyphs' sizes, the cards as tonal surfaces (the
    // identity's own in the unified look), the sheets' fields
    '.tv-screen :is(.md-nav-pill, .md-icon-btn, .md-fab) :is(.tv-glyph, .hw-icon) { inline-size: 24px; block-size: 24px; }',
    '.scene .tv-screen.md-screen :is(.tv-search, .tv-deal, .tv-flight, .tv-skel, .tv-empty, .tv-hcard, .tv-about, .tv-amen, .tv-trip, .tv-clock, .tv-signin, .tv-trips .app-row-main) { border-radius: 16px; background: var(--md-s1); box-shadow: none; }',
    '.scene .tv-screen.un-screen :is(.tv-search, .tv-deal, .tv-flight, .tv-skel, .tv-empty, .tv-hcard, .tv-about, .tv-amen, .tv-trip, .tv-clock, .tv-signin, .tv-trips .app-row-main) { border-radius: var(--radius-lg); background: var(--color-background); box-shadow: inset 0 0 0 1px var(--color-border); }',
    '.scene .tv-screen.md-screen .tv-trips > .app-row { border-radius: 16px; box-shadow: none; }',
    '.scene .tv-screen.un-screen .tv-trips > .app-row { border-radius: var(--radius-lg); box-shadow: none; }',
    '.scene .tv-screen:is(.md-screen, .un-screen) .tv-trips .app-row .tv-trip { background: none; box-shadow: none; }',
    '.tv-sheet-fields { display: grid; grid-template-columns: minmax(0, 1fr); }',

    // The nav bar
    '.tv-screen .tv-me { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font-size: 17px; font-weight: 600; }',
    '.tv-ping { position: absolute; inset-block-start: 9px; inset-inline-end: 10px; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--color-danger); box-shadow: 0 0 0 2px var(--color-background); }',
    '.tv-back .hw-icon { transform: rotate(180deg); }',
    '.tv-screen .ios-round[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 18%, var(--color-background)); color: var(--color-accent-text); }',
    '.tv-title2 { display: grid; margin: 0; line-height: 1.25; }',
    '.tv-title2 > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tv-title2 > span + span { font-size: 13px; font-weight: 400; color: var(--color-muted-text); }',
    '.tv-scroll-bar { padding-block-end: calc(var(--dv-bottom) + 112px); }',

    // Explore: the search card
    '.tv-kicker { margin: 0 16px; font-size: 13px; font-weight: 600; letter-spacing: 0.02em; color: var(--color-muted-text); }',
    '.tv-search { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin: 0 16px 26px; padding: 6px 12px 14px; border-radius: 28px; background: var(--color-background); box-shadow: var(--shadow-md); }',
    '.scene[data-mode="dark"] .tv-search { background: var(--color-surface); }',
    '.tv-search > .ios-seg { margin: 6px 0 2px; }',
    '.tv-od { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); border-radius: 20px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tv-od-line { block-size: 0; margin-inline: 56px 64px; border-block-start: 0.5px solid var(--color-border); }',
    '.tv-screen .tv-field { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 64px; padding-block: 8px; padding-inline: 12px 64px; border: 0; border-radius: 20px; background: none; text-align: start; }',
    '.tv-field .ios-cell-icon { background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); }',
    '.tv-field-main { display: grid; min-inline-size: 0; flex: 1; line-height: 1.25; }',
    '.tv-field-main > span:first-child { font-size: 13px; color: var(--color-muted-text); }',
    '.tv-field-main > strong { font-size: 19px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tv-field-main bdi, .tv-code { font-size: 14px; font-weight: 500; color: var(--color-muted-text); }',
    '.tv-field[data-swap="down"] .tv-field-main { animation: tv-from-below 0.35s cubic-bezier(0.3, 0.7, 0.3, 1); }',
    '.tv-field[data-swap="up"] .tv-field-main { animation: tv-from-above 0.35s cubic-bezier(0.3, 0.7, 0.3, 1); }',
    '.tv-screen .tv-swap { position: absolute; z-index: 1; inset-block-start: 50%; inset-inline-end: 12px; margin-block-start: -22px; background: var(--color-background); color: var(--color-accent-text); }',
    '.scene[data-mode="dark"] .tv-screen .tv-swap { background: var(--color-surface); }',
    '.tv-swap .tv-glyph { inline-size: 22px; block-size: 22px; }',
    '.tv-swap[data-spin] .tv-glyph { animation: tv-spin 0.4s cubic-bezier(0.3, 0.7, 0.3, 1); }',
    '.tv-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; }',
    '.tv-screen .tv-pick { display: grid; align-content: center; gap: 1px; min-inline-size: 0; min-block-size: 58px; padding: 8px 12px; border: 0; border-radius: 18px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); text-align: start; line-height: 1.25; }',
    '.tv-pick--wide { grid-column: 1 / -1; }',
    '.tv-pick > span:first-child { font-size: 13px; color: var(--color-muted-text); }',
    '.tv-pick > strong { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tv-pick > strong[data-muted] { color: var(--color-accent-text); font-weight: 500; }',
    '.tv-search > .hw-btn { inline-size: 100%; margin-block-start: 2px; }',

    // Explore: sections, the destinations carousel, the deals
    '.tv-section { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 16px 10px; padding-inline-start: 4px; }',
    '.tv-section h3 { margin: 0; font-family: var(--font-heading); font-size: 21px; font-weight: 700; }',
    '.tv-arrows { display: flex; gap: 8px; }',
    '.tv-screen .tv-arrows > .ios-round { inline-size: 34px; block-size: 34px; }',
    '.tv-arrows .hw-icon { inline-size: 16px; block-size: 16px; }',
    '.tv-arrows > button:first-child .hw-icon { transform: rotate(180deg); }',
    '.tv-screen .tv-arrows > button:disabled { opacity: 0.35; cursor: default; }',
    '.tv-carousel { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 18px; gap: 10px; margin: 0 16px 26px; touch-action: pan-y; user-select: none; }',
    '.tv-carousel--end { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
    '.tv-carousel[data-go="next"] > .tv-dest { animation: tv-next 0.38s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '.tv-carousel[data-go="prev"] > .tv-dest { animation: tv-prev 0.38s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '.scene[dir="rtl"] .tv-carousel[data-go="next"] > .tv-dest { animation-name: tv-prev; }',
    '.scene[dir="rtl"] .tv-carousel[data-go="prev"] > .tv-dest { animation-name: tv-next; }',
    '.tv-screen .tv-dest { position: relative; isolation: isolate; display: grid; align-content: end; gap: 2px; min-inline-size: 0; min-block-size: 214px; padding: 12px; overflow: hidden; border: 0; border-radius: 24px; color: var(--color-neutral-50); text-align: start; line-height: 1.3; box-shadow: var(--shadow-md); transition: transform 0.2s; }',
    '.tv-dest:active { transform: scale(0.97); }',
    '.tv-dest > .tv-art { position: absolute; z-index: -2; inset: 0; }',
    '.tv-dest::after { content: ""; position: absolute; z-index: -1; inset: 40% 0 0; background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--color-neutral-950) 72%, transparent)); }',
    '.tv-dest strong { font-size: 19px; font-weight: 700; overflow-wrap: anywhere; }',
    '.tv-dest > span:not(.tv-art) { font-size: 13px; overflow-wrap: anywhere; opacity: 0.92; }',
    '.tv-dest .tv-from { display: inline-block; justify-self: start; margin-block-start: 6px; padding: 2px 9px; border-radius: 999px; background: color-mix(in srgb, var(--color-neutral-50) 24%, transparent); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); font-size: 12px; font-weight: 600; opacity: 1 !important; }',
    '.tv-peek { position: relative; overflow: hidden; border-start-start-radius: 18px; border-end-start-radius: 18px; opacity: 0.85; cursor: pointer; }',
    '.tv-peek > .tv-art { position: absolute; inset: 0; }',
    '.tv-deals { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin: 0 16px 24px; }',
    '.tv-screen .tv-deal { display: flex; align-items: center; gap: 12px; min-inline-size: 0; padding: 10px; padding-inline-end: 14px; border: 0; border-radius: 24px; background: var(--color-background); text-align: start; box-shadow: var(--shadow-sm); transition: transform 0.2s; }',
    '.scene[data-mode="dark"] .tv-deal { background: var(--color-surface); }',
    '.tv-deal:active { transform: scale(0.98); }',
    '.tv-deal > .tv-art { flex: none; inline-size: 84px; block-size: 84px; border-radius: 18px; }',
    '.tv-deal-text { display: grid; flex: 1; gap: 3px; min-inline-size: 0; line-height: 1.3; }',
    '.tv-deal-text strong { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tv-deal-text > span { font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tv-badge { justify-self: start; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--color-on-primary); background: var(--color-primary); }',
    '.tv-badge[data-tone="danger"] { color: var(--color-background); background: var(--color-danger); }',
    '.tv-badge[data-tone="success"] { color: var(--color-background); background: var(--color-success); }',

    // Pictures drawn with the identity's colors
    '.tv-art { position: relative; display: block; overflow: hidden; }',
    '.tv-art > i { position: absolute; display: block; }',
    '.tv-art[data-art="ula"] { background: radial-gradient(circle at 72% 40%, color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-50)) 0 9%, transparent 9.5%), linear-gradient(180deg, color-mix(in srgb, var(--color-danger) 50%, var(--color-warning)) 0%, color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-50)) 78%); }',
    '.tv-art[data-art="ula"] > i:nth-child(1) { inset-block-end: 16%; inset-inline-start: 6%; inline-size: 52%; block-size: 50%; border-radius: 45% 55% 10% 12% / 70% 65% 8% 8%; background: linear-gradient(180deg, color-mix(in srgb, var(--color-danger) 55%, var(--color-neutral-700)), color-mix(in srgb, var(--color-danger) 35%, var(--color-neutral-900))); }',
    '.tv-art[data-art="ula"] > i:nth-child(2) { inset-block-end: 16%; inset-inline-end: 8%; inline-size: 30%; block-size: 30%; border-radius: 50% 40% 8% 8% / 80% 70% 8% 8%; background: linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-700)), color-mix(in srgb, var(--color-danger) 30%, var(--color-neutral-900))); }',
    '.tv-art[data-art="ula"] > i:nth-child(3) { inset-inline: 0; inset-block-end: 0; block-size: 20%; background: color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-800)); }',
    '.tv-art[data-art="abha"] { background: linear-gradient(180deg, color-mix(in srgb, var(--color-info) 45%, var(--color-neutral-50)) 0%, color-mix(in srgb, var(--color-info) 12%, var(--color-neutral-50)) 70%); }',
    '.tv-art[data-art="abha"] > i:nth-child(1) { inset-inline: 0; inset-block-end: 22%; block-size: 50%; clip-path: polygon(0 100%, 0 55%, 18% 30%, 34% 52%, 52% 18%, 70% 46%, 86% 28%, 100% 44%, 100% 100%); background: color-mix(in srgb, var(--color-success) 35%, var(--color-neutral-500)); }',
    '.tv-art[data-art="abha"] > i:nth-child(2) { inset-inline: 0; inset-block-end: 0; block-size: 52%; clip-path: polygon(0 100%, 0 40%, 22% 62%, 44% 30%, 64% 58%, 84% 36%, 100% 52%, 100% 100%); background: linear-gradient(180deg, color-mix(in srgb, var(--color-success) 65%, var(--color-neutral-700)), color-mix(in srgb, var(--color-success) 45%, var(--color-neutral-900))); }',
    '.tv-art[data-art="abha"] > i:nth-child(3) { inset-inline: 0; inset-block-end: 36%; block-size: 22%; background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--color-neutral-50) 70%, transparent), transparent); }',
    '.tv-art[data-art="jed"] { background: radial-gradient(circle at 30% 57%, color-mix(in srgb, var(--color-warning) 35%, var(--color-neutral-50)) 0 10%, transparent 10.5%), linear-gradient(180deg, color-mix(in srgb, var(--color-secondary) 40%, var(--color-warning)) 0%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)) 58%); }',
    '.tv-art[data-art="jed"] > i:nth-child(1) { inset-inline: 0; inset-block-end: 0; block-size: 42%; background: linear-gradient(180deg, color-mix(in srgb, var(--color-info) 60%, var(--color-neutral-700)), color-mix(in srgb, var(--color-primary) 45%, var(--color-neutral-900))); }',
    '.tv-art[data-art="jed"] > i:nth-child(2) { inset-block-end: 6%; inset-inline-start: 23%; inline-size: 15%; block-size: 34%; background: repeating-linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 55%, transparent) 0 2px, transparent 2px 7px); }',
    '.tv-art[data-art="jed"] > i:nth-child(3) { inset-block-end: 40%; inset-inline-end: 24%; inline-size: 3%; block-size: 44%; border-radius: 50% 50% 0 0; background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--color-neutral-50) 88%, transparent)); }',
    '.tv-art[data-art="dxb"] { background: radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--color-neutral-50) 85%, transparent) 0 3%, transparent 3.5%), linear-gradient(180deg, color-mix(in srgb, var(--color-secondary) 55%, var(--color-neutral-900)) 0%, color-mix(in srgb, var(--color-primary) 40%, var(--color-warning)) 100%); }',
    '.tv-art[data-art="dxb"] > i:nth-child(1) { inset-block-end: 0; inset-inline-start: 44%; inline-size: 11%; block-size: 86%; clip-path: polygon(46% 0, 54% 0, 64% 30%, 76% 55%, 100% 100%, 0 100%, 24% 55%, 36% 30%); background: color-mix(in srgb, var(--color-neutral-900) 85%, var(--color-primary)); }',
    '.tv-art[data-art="dxb"] > i:nth-child(2) { inset-block-end: 0; inset-inline-start: 6%; inline-size: 34%; block-size: 46%; clip-path: polygon(0 30%, 30% 30%, 30% 0, 62% 0, 62% 45%, 100% 45%, 100% 100%, 0 100%); background: color-mix(in srgb, var(--color-neutral-900) 80%, var(--color-secondary)); }',
    '.tv-art[data-art="dxb"] > i:nth-child(3) { inset-block-end: 0; inset-inline-end: 6%; inline-size: 34%; block-size: 58%; clip-path: polygon(0 40%, 40% 40%, 40% 0, 72% 0, 72% 25%, 100% 25%, 100% 100%, 0 100%); background: color-mix(in srgb, var(--color-neutral-800) 85%, var(--color-primary)); }',
    '.tv-art[data-art="dxb"] > i:nth-child(4) { inset-inline: 0; inset-block-end: 0; block-size: 8%; background: color-mix(in srgb, var(--color-neutral-950) 85%, transparent); }',
    '.tv-art[data-art="ist"] { background: radial-gradient(circle at 78% 30%, color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-50)) 0 7%, transparent 7.5%), linear-gradient(180deg, color-mix(in srgb, var(--color-danger) 35%, var(--color-secondary)) 0%, color-mix(in srgb, var(--color-warning) 60%, var(--color-neutral-50)) 80%); }',
    '.tv-art[data-art="ist"] > i:nth-child(1) { inset-block-end: 18%; inset-inline-start: 26%; inline-size: 44%; block-size: 34%; border-radius: 50% 50% 0 0 / 70% 70% 0 0; background: color-mix(in srgb, var(--color-neutral-900) 85%, var(--color-secondary)); }',
    '.tv-art[data-art="ist"] > i:nth-child(2) { inset-block-end: 18%; inset-inline-start: 17%; inline-size: 3.5%; block-size: 60%; clip-path: polygon(50% 0, 100% 14%, 100% 100%, 0 100%, 0 14%); background: color-mix(in srgb, var(--color-neutral-900) 85%, var(--color-secondary)); }',
    '.tv-art[data-art="ist"] > i:nth-child(3) { inset-block-end: 18%; inset-inline-start: 76%; inline-size: 3.5%; block-size: 60%; clip-path: polygon(50% 0, 100% 14%, 100% 100%, 0 100%, 0 14%); background: color-mix(in srgb, var(--color-neutral-900) 85%, var(--color-secondary)); }',
    '.tv-art[data-art="ist"] > i:nth-child(4) { inset-inline: 0; inset-block-end: 0; block-size: 18%; background: linear-gradient(180deg, color-mix(in srgb, var(--color-info) 45%, var(--color-neutral-800)), color-mix(in srgb, var(--color-primary) 35%, var(--color-neutral-900))); }',
    '.tv-art[data-art="ruh"] { background: radial-gradient(circle at 80% 18%, color-mix(in srgb, var(--color-neutral-50) 85%, transparent) 0 3%, transparent 3.5%), linear-gradient(180deg, color-mix(in srgb, var(--color-primary) 50%, var(--color-neutral-950)) 0%, color-mix(in srgb, var(--color-secondary) 35%, var(--color-warning)) 100%); }',
    '.tv-art[data-art="ruh"] > i:nth-child(1) { inset-block-end: 0; inset-inline-start: 40%; inline-size: 17%; block-size: 78%; clip-path: polygon(0 100%, 12% 18%, 50% 0, 88% 18%, 100% 100%); background: radial-gradient(ellipse 30% 8% at 50% 15%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-50)) 0 90%, transparent 100%), color-mix(in srgb, var(--color-neutral-900) 85%, var(--color-primary)); }',
    '.tv-art[data-art="ruh"] > i:nth-child(2) { inset-inline: 0; inset-block-end: 0; block-size: 26%; clip-path: polygon(0 100%, 0 40%, 12% 40%, 12% 15%, 22% 15%, 22% 50%, 64% 50%, 64% 20%, 74% 20%, 74% 45%, 100% 45%, 100% 100%); background: color-mix(in srgb, var(--color-neutral-900) 80%, var(--color-primary)); }',
    '.tv-art[data-art="ruh"] > i:nth-child(3) { inset-block-end: 0; inset-inline-end: 14%; inline-size: 9%; block-size: 56%; clip-path: polygon(0 100%, 0 12%, 50% 0, 100% 12%, 100% 100%); background: color-mix(in srgb, var(--color-neutral-800) 85%, var(--color-secondary)); }',
    '.tv-art[data-art="room"] { background: linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 18%, var(--color-neutral-50)) 0 62%, color-mix(in srgb, var(--color-warning) 30%, var(--color-neutral-600)) 62%); }',
    '.tv-art[data-art="room"] > i:nth-child(1) { inset-block-start: 12%; inset-inline-end: 10%; inline-size: 26%; block-size: 40%; border-radius: 6px; background: linear-gradient(180deg, color-mix(in srgb, var(--color-info) 45%, var(--color-neutral-50)), color-mix(in srgb, var(--color-info) 15%, var(--color-neutral-50))); box-shadow: inset 0 0 0 4px color-mix(in srgb, var(--color-neutral-50) 80%, var(--color-neutral-400)); }',
    '.tv-art[data-art="room"] > i:nth-child(2) { inset-block-end: 30%; inset-inline-start: 10%; inline-size: 48%; block-size: 26%; border-radius: 10px 10px 0 0; background: color-mix(in srgb, var(--color-warning) 35%, var(--color-neutral-700)); }',
    '.tv-art[data-art="room"] > i:nth-child(3) { inset-block-end: 14%; inset-inline-start: 6%; inline-size: 56%; block-size: 22%; border-radius: 8px; background: linear-gradient(180deg, var(--color-neutral-50) 0 45%, color-mix(in srgb, var(--color-primary) 30%, var(--color-neutral-50)) 45%); }',
    '.tv-art[data-art="room"] > i:nth-child(4) { inset-block-start: 22%; inset-inline-start: 62%; inline-size: 12%; block-size: 22%; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-50)) 0 35%, transparent 70%); }',
    '.tv-art[data-art="pool"] { background: linear-gradient(180deg, color-mix(in srgb, var(--color-info) 30%, var(--color-neutral-50)) 0 40%, color-mix(in srgb, var(--color-warning) 15%, var(--color-neutral-50)) 40% 52%, color-mix(in srgb, var(--color-info) 65%, var(--color-primary)) 52%); }',
    '.tv-art[data-art="pool"] > i:nth-child(1) { inset-inline: 0; inset-block-end: 0; block-size: 48%; background: repeating-linear-gradient(170deg, transparent 0 14px, color-mix(in srgb, var(--color-neutral-50) 30%, transparent) 14px 16px); }',
    '.tv-art[data-art="pool"] > i:nth-child(2) { inset-block-end: 50%; inset-inline-start: 15%; inline-size: 3%; block-size: 36%; border-radius: 2px; background: color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-700)); transform: rotate(-6deg); }',
    '.tv-art[data-art="pool"] > i:nth-child(3) { inset-block-start: 6%; inset-inline-start: 4%; inline-size: 26%; block-size: 22%; border-radius: 50%; background: radial-gradient(ellipse at 50% 70%, color-mix(in srgb, var(--color-success) 65%, var(--color-neutral-700)) 0 60%, transparent 62%); }',
    '.tv-art[data-art="pool"] > i:nth-child(4) { inset-block-end: 49%; inset-inline-end: 12%; inline-size: 30%; block-size: 6%; border-radius: 4px; background: var(--color-neutral-50); }',
    '.tv-art[data-art="lounge"] { background: linear-gradient(180deg, color-mix(in srgb, var(--color-secondary) 14%, var(--color-neutral-50)) 0 64%, color-mix(in srgb, var(--color-neutral-500) 40%, var(--color-warning)) 64%); }',
    '.tv-art[data-art="lounge"] > i:nth-child(1) { inset-block-end: 28%; inset-inline-start: 14%; inline-size: 60%; block-size: 22%; border-radius: 12px 12px 4px 4px; background: color-mix(in srgb, var(--color-secondary) 45%, var(--color-neutral-600)); }',
    '.tv-art[data-art="lounge"] > i:nth-child(2) { inset-block-end: 18%; inset-inline-start: 10%; inline-size: 68%; block-size: 14%; border-radius: 8px; background: color-mix(in srgb, var(--color-secondary) 35%, var(--color-neutral-500)); }',
    '.tv-art[data-art="lounge"] > i:nth-child(3) { inset-block-start: 12%; inset-inline-start: 34%; inline-size: 22%; block-size: 22%; border-radius: 4px; background: linear-gradient(135deg, color-mix(in srgb, var(--color-warning) 50%, var(--color-neutral-50)), color-mix(in srgb, var(--color-primary) 35%, var(--color-neutral-50))); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-700)); }',
    '.tv-art[data-art="lounge"] > i:nth-child(4) { inset-block-end: 18%; inset-inline-end: 8%; inline-size: 12%; block-size: 34%; border-radius: 50% 50% 20% 20%; background: color-mix(in srgb, var(--color-success) 55%, var(--color-neutral-700)); }',

    // Chips (sort, filters), counts, cards of the results
    '.tv-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 16px 12px; }',
    '.tv-screen .tv-chip { display: inline-flex; align-items: center; gap: 6px; min-block-size: 36px; padding: 4px 14px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 999px; background: var(--color-background); font-size: 15px; font-weight: 500; transition: background-color 0.2s, color 0.2s, transform 0.15s; }',
    '.scene[data-mode="dark"] .tv-screen .tv-chip:not([aria-pressed="true"]) { background: var(--color-surface); }',
    '.tv-screen .tv-chip[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }',
    '.tv-screen .tv-chip:active { transform: scale(0.95); }',
    '.tv-chip .tv-glyph { inline-size: 18px; block-size: 18px; }',
    '.tv-chip-count { display: inline-grid; place-items: center; min-inline-size: 20px; block-size: 20px; padding-inline: 5px; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: 12px; font-weight: 700; }',
    '.tv-count { margin: 0 20px 10px; font-size: 13px; color: var(--color-muted-text); }',
    '.tv-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; margin: 0 16px 20px; }',
    '.tv-cards > * { animation: tv-rise 0.35s ease-out backwards; }',
    '.tv-cards > :nth-child(2) { animation-delay: 0.04s; } .tv-cards > :nth-child(3) { animation-delay: 0.08s; } .tv-cards > :nth-child(4) { animation-delay: 0.12s; } .tv-cards > :nth-child(n + 5) { animation-delay: 0.16s; }',
    '.tv-screen .tv-flight { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; min-inline-size: 0; padding: 14px 16px; border: 0; border-radius: 24px; background: var(--color-background); text-align: start; box-shadow: var(--shadow-sm); transition: transform 0.2s, box-shadow 0.2s; }',
    '.scene[data-mode="dark"] .tv-flight, .scene[data-mode="dark"] .tv-hcard, .scene[data-mode="dark"] .tv-trip, .scene[data-mode="dark"] .tv-skel { background: var(--color-surface); }',
    '.tv-flight:active { transform: scale(0.98); }',
    '.tv-fl-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; font-size: 14px; color: var(--color-muted-text); }',
    '.tv-logo { display: inline-grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; border-radius: 9px; background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: 11px; font-weight: 700; letter-spacing: 0.02em; }',
    '.tv-logo[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.tv-logo[data-tone="success"] { background: var(--color-success); color: var(--color-background); }',
    '.tv-logo[data-tone="warning"] { background: var(--color-warning); color: var(--color-background); }',
    '.tv-fl-name { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tv-tag { padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 13%, transparent); }',
    '.tv-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 13%, transparent); }',
    '.tv-tag[data-tone="warning"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 13%, transparent); }',
    '.tv-tag[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 13%, transparent); }',
    '.tv-tag[data-tone="neutral"] { color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.tv-times { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px; }',
    '.tv-time { display: grid; line-height: 1.15; }',
    '.tv-time:last-child { justify-items: end; text-align: end; }',
    '.tv-time strong { font-family: var(--font-numerals); font-size: 22px; font-weight: 700; letter-spacing: -0.01em; }',
    '.tv-time sup { font-size: 11px; color: var(--color-danger); font-weight: 600; }',
    '.tv-time > span { font-size: 13px; color: var(--color-muted-text); }',
    '.tv-path { display: grid; justify-items: center; gap: 2px; min-inline-size: 0; font-size: 12px; color: var(--color-muted-text); text-align: center; }',
    '.tv-line { position: relative; display: block; inline-size: 100%; block-size: 14px; }',
    '.tv-line::before { content: ""; position: absolute; inset-inline: 4px; inset-block-start: 50%; border-block-start: 1.5px solid color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.tv-line > .tv-glyph { position: absolute; inset-inline: 0; margin-inline: auto; inset-block-start: 0; inline-size: 14px; block-size: 14px; padding-inline: 2px; box-sizing: content-box; color: var(--color-accent-text); background: var(--color-background); }',
    '.scene[data-mode="dark"] .tv-line > .tv-glyph { background: var(--color-surface); }',
    '.tv-line > i { position: absolute; inset-block-start: 50%; inline-size: 6px; block-size: 6px; margin-block-start: -2.25px; border-radius: 50%; background: var(--color-danger); }',
    '.tv-path > span { overflow-wrap: anywhere; }',
    '.tv-fl-foot { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 10px; padding-block-start: 10px; border-block-start: 0.5px dashed var(--color-border); }',
    '.tv-fl-foot > span { font-size: 13px; color: var(--color-muted-text); }',
    '.tv-fl-foot > span[data-tone="warning"] { color: var(--color-warning); font-weight: 600; }',
    '.tv-price { font-family: var(--font-numerals); font-size: 19px; font-weight: 700; color: var(--color-accent-text); }',
    '.tv-price small { font-family: var(--font-body); font-size: 12px; font-weight: 500; color: var(--color-muted-text); margin-inline-start: 4px; }',
    '.tv-skel { display: grid; gap: 12px; padding: 16px; border-radius: 24px; background: var(--color-background); }',
    '.tv-bone { display: block; block-size: 14px; border-radius: 7px; background: linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 7%, transparent) 30%, color-mix(in srgb, var(--color-on-surface) 14%, transparent) 50%, color-mix(in srgb, var(--color-on-surface) 7%, transparent) 70%); background-size: 200% 100%; animation: tv-shine 1.2s linear infinite; }',
    '.tv-bone--big { block-size: 26px; inline-size: 70%; }',
    '.tv-bone--short { inline-size: 40%; }',
    '.tv-empty { display: grid; justify-items: center; gap: 6px; margin: 0 16px 22px; padding: 28px 16px; border-radius: 24px; background: var(--color-background); text-align: center; font-size: 15px; color: var(--color-muted-text); animation: tv-fade 0.3s ease-out; }',
    '.scene[data-mode="dark"] .tv-empty { background: var(--color-surface); }',
    '.tv-empty strong { font-size: 17px; color: var(--color-on-surface); }',
    '.tv-empty .ios-btn { margin-block-start: 8px; min-block-size: 44px; }',

    // Details: the route, the legs on a timeline, the fares, the bar at the bottom
    '.tv-head { display: grid; gap: 4px; margin: 0 20px 18px; }',
    '.tv-head h2 { margin: 0; font-family: var(--font-heading); font-size: 28px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.tv-head > span { font-size: 15px; color: var(--color-muted-text); }',
    '.tv-leg { display: grid; grid-template-columns: 52px 16px minmax(0, 1fr); column-gap: 10px; padding: 14px 16px; }',
    '.tv-leg > b { font-family: var(--font-numerals); font-size: 17px; font-weight: 700; }',
    '.tv-leg > i { position: relative; display: block; }',
    '.tv-leg > i::before { content: ""; position: absolute; inset-inline-start: 4px; inset-block-start: 6px; inline-size: 8px; block-size: 8px; border-radius: 50%; border: 2px solid var(--color-primary); background: var(--color-background); }',
    '.tv-leg > i[data-line]::before { inset-block: -2px; inline-size: 0; block-size: auto; border-radius: 0; border: 0; border-inline-start: 2px dashed color-mix(in srgb, var(--color-primary) 50%, transparent); inset-inline-start: 7px; background: none; }',
    '.tv-leg > span { display: grid; min-inline-size: 0; padding-block-end: 12px; line-height: 1.35; }',
    '.tv-leg > span > strong { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tv-leg > span > span { font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tv-leg bdi { white-space: nowrap; }',
    '.tv-leg > span[data-mid] { padding-block: 0 14px; font-size: 13px; color: var(--color-muted-text); }',
    '.tv-layover { display: flex; align-items: center; gap: 8px; margin: 0 16px; padding: 10px 14px; border-radius: 14px; background: color-mix(in srgb, var(--color-warning) 12%, transparent); color: var(--color-warning); font-size: 14px; font-weight: 600; }',
    '.tv-layover .hw-icon { inline-size: 18px; block-size: 18px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.tv-screen .tv-radio-cell { align-items: flex-start; gap: 12px; padding-block: 12px; }',
    '.tv-radio { display: inline-grid; place-items: center; flex: none; inline-size: 24px; block-size: 24px; margin-block-start: 2px; border: 1.5px solid var(--color-control-border); border-radius: 50%; transition: border-color 0.2s; }',
    '.tv-radio::after { content: ""; inline-size: 12px; block-size: 12px; border-radius: 50%; background: var(--color-primary); transform: scale(0); transition: transform 0.2s cubic-bezier(0.3, 0.8, 0.4, 1.4); }',
    '[aria-checked="true"] > .tv-radio { border-color: var(--color-primary); }',
    '[aria-checked="true"] > .tv-radio::after { transform: scale(1); }',
    '.tv-screen [role="radio"][aria-disabled="true"] { opacity: 0.5; cursor: default; }',
    '.tv-radio-cell .ios-cell-value { font-family: var(--font-numerals); font-weight: 600; color: var(--color-on-surface); }',
    '.tv-bar { position: absolute; z-index: 45; inset-inline: 0; inset-block-end: 0; display: flex; align-items: center; gap: 12px; padding: 12px 16px calc(var(--dv-bottom) + 6px); background: color-mix(in srgb, var(--color-background) 82%, transparent); -webkit-backdrop-filter: blur(20px) saturate(1.8); backdrop-filter: blur(20px) saturate(1.8); border-block-start: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.scene[data-mode="dark"] .tv-bar { background: color-mix(in srgb, var(--color-surface) 86%, transparent); }',
    '.tv-bar-sum { display: grid; flex: 1; min-inline-size: 0; line-height: 1.25; }',
    '.tv-bar-sum > span { font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tv-bar-sum > strong { font-family: var(--font-numerals); font-size: 20px; font-weight: 700; overflow-wrap: anywhere; }',
    '.tv-screen .tv-bar .ios-btn { flex: none; max-inline-size: 60%; min-block-size: 50px; padding-inline: 18px; font-size: 16px; }',

    // The seat map
    '.tv-who { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 16px 12px; }',
    '.tv-who > span { padding: 5px 12px; border-radius: 999px; font-size: 14px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.tv-who > span[aria-current] { background: color-mix(in srgb, var(--color-primary) 16%, transparent); color: var(--color-accent-text); font-weight: 600; }',
    '.tv-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 14px; margin: 0 16px 14px; font-size: 13px; color: var(--color-muted-text); }',
    '.tv-legend > span { display: inline-flex; align-items: center; gap: 6px; }',
    '.tv-legend i { display: inline-block; inline-size: 16px; block-size: 16px; border-radius: 5px; }',
    '.tv-cabin { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; inline-size: min(100% - 32px, 330px); margin: 0 auto 16px; padding: 46px 14px 22px; border-radius: 150px 150px 30px 30px / 110px 110px 30px 30px; background: color-mix(in srgb, var(--color-on-surface) 3%, var(--color-background)); border: 0.5px solid var(--color-border); box-shadow: var(--shadow-sm); }',
    '.scene[data-mode="dark"] .tv-cabin { background: var(--color-surface); }',
    '.tv-front { margin-block-end: 4px; text-align: center; font-size: 12px; color: var(--color-muted-text); }',
    '.tv-seatrow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) 26px repeat(3, minmax(0, 1fr)); gap: 6px; align-items: center; }',
    '.tv-seatrow > b { text-align: center; font-family: var(--font-numerals); font-size: 12px; font-weight: 600; color: var(--color-muted-text); }',
    '.tv-seatrow--head > span { text-align: center; font-size: 12px; font-weight: 600; color: var(--color-muted-text); }',
    '.tv-exit { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-block: 4px 2px; font-size: 11px; font-weight: 600; color: var(--color-success); }',
    '.tv-exit::before, .tv-exit::after { content: ""; flex: 1; border-block-start: 1px dashed color-mix(in srgb, var(--color-success) 50%, transparent); }',
    '.tv-screen .tv-seat { min-inline-size: 0; block-size: 36px; padding: 0; border: 1.5px solid color-mix(in srgb, var(--color-primary) 45%, transparent); border-radius: 10px 10px 6px 6px; background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); font-family: var(--font-numerals); font-size: 11px; font-weight: 600; color: var(--color-accent-text); transition: background-color 0.15s, transform 0.15s; }',
    '.tv-screen .tv-seat[data-extra] { border-color: color-mix(in srgb, var(--color-success) 60%, transparent); background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); color: var(--color-success); }',
    '.tv-screen .tv-seat:disabled { border-color: transparent; background: repeating-linear-gradient(45deg, color-mix(in srgb, var(--color-on-surface) 9%, transparent) 0 4px, color-mix(in srgb, var(--color-on-surface) 16%, transparent) 4px 8px); color: transparent; cursor: not-allowed; }',
    '.tv-screen .tv-seat[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
    '.tv-seat[data-pop] { animation: tv-beat 0.3s cubic-bezier(0.3, 0.8, 0.4, 1.4); }',
    '.tv-legend i[data-swatch="free"] { border: 1.5px solid color-mix(in srgb, var(--color-primary) 45%, transparent); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.tv-legend i[data-swatch="taken"] { background: repeating-linear-gradient(45deg, color-mix(in srgb, var(--color-on-surface) 9%, transparent) 0 3px, color-mix(in srgb, var(--color-on-surface) 18%, transparent) 3px 6px); }',
    '.tv-legend i[data-swatch="mine"] { background: var(--color-primary); }',
    '.tv-legend i[data-swatch="extra"] { border: 1.5px solid color-mix(in srgb, var(--color-success) 60%, transparent); background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); }',

    // Forms
    '.tv-input-cell { cursor: text; }',
    '.tv-input-cell > .tv-label { flex: none; inline-size: 108px; font-size: 16px; }',
    '.tv-screen .tv-input { flex: 1; min-inline-size: 0; padding: 0; border: 0; background: none; outline: none; font-size: 17px; }',
    '.tv-input::placeholder { color: var(--color-muted-text); opacity: 0.8; }',
    '.tv-input-cell:focus-within { box-shadow: inset 0 0 0 2px var(--color-focus-ring); }',
    '.tv-input-cell[data-bad="true"] { box-shadow: inset 0 0 0 2px var(--color-danger); }',
    '.tv-error { color: var(--color-danger) !important; }',
    '.tv-screen .tv-seg { margin-block-end: 10px; }',
    '.tv-fill { display: flex; justify-content: flex-start; margin: 0 16px 14px; }',
    '.tv-screen .tv-fill > .ios-btn { min-block-size: 40px; padding-inline: 14px; font-size: 15px; }',
    '.tv-fill .hw-icon, .tv-fill .tv-glyph { inline-size: 18px; block-size: 18px; padding: 0; background: none; border: 0; border-radius: 0; }',

    // The confirmation and the boarding pass
    '.tv-done { display: grid; justify-items: center; gap: 6px; margin: 4px 20px 20px; text-align: center; }',
    '.tv-mark { display: grid; place-items: center; inline-size: 84px; block-size: 84px; margin-block-end: 6px; border-radius: 50%; background: color-mix(in srgb, var(--color-success) 15%, var(--color-background)); color: var(--color-success); animation: tv-pop 0.45s cubic-bezier(0.3, 0.8, 0.4, 1.25); }',
    '.tv-mark .hw-icon { inline-size: 44px; block-size: 44px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.tv-done h2 { margin: 0; font-family: var(--font-heading); font-size: 26px; font-weight: 700; line-height: 1.2; }',
    '.tv-done > span { font-size: 15px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tv-ref { display: inline-flex; align-items: baseline; gap: 8px; margin-block-start: 6px; padding: 6px 14px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); font-size: 14px; }',
    '.tv-ref bdi { font-family: var(--font-numerals); font-weight: 700; letter-spacing: 0.08em; }',
    '.tv-pass { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0 16px 16px; overflow: hidden; border-radius: 26px; background: var(--color-background); box-shadow: var(--shadow-lg); animation: tv-rise 0.45s cubic-bezier(0.3, 0.7, 0.2, 1) 0.1s backwards; }',
    '.scene[data-mode="dark"] .tv-pass { background: var(--color-surface); }',
    '.tv-pass-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; padding: 12px 18px; background: linear-gradient(135deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, var(--color-secondary))); color: var(--color-on-primary); font-size: 14px; font-weight: 600; }',
    '.tv-pass-top > span:first-child { display: inline-flex; align-items: center; gap: 8px; }',
    '.tv-pass-top .tv-glyph { inline-size: 20px; block-size: 20px; }',
    '.tv-pass-route { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 16px 18px 6px; }',
    '.tv-pass-route > span { display: grid; line-height: 1.15; min-inline-size: 0; }',
    '.tv-pass-route > span:last-child { justify-items: end; text-align: end; }',
    '.tv-pass-route b { font-family: var(--font-numerals); font-size: 34px; font-weight: 800; letter-spacing: 0.02em; }',
    '.tv-pass-route small { font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tv-pass-name { padding: 0 18px; font-size: 20px; font-weight: 700; overflow-wrap: anywhere; }',
    '.tv-pass-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 10px; padding: 14px 18px 18px; }',
    '.tv-pass-grid > span { display: grid; min-inline-size: 0; line-height: 1.3; }',
    '.tv-pass-grid small { font-size: 12px; color: var(--color-muted-text); }',
    '.tv-pass-grid b { font-family: var(--font-numerals); font-size: 16px; font-weight: 700; overflow-wrap: anywhere; }',
    '.tv-cut { position: relative; block-size: 0; margin-inline: 18px; border-block-start: 2px dashed var(--color-border); }',
    '.tv-cut::before, .tv-cut::after { content: ""; position: absolute; inset-block-start: -12px; inline-size: 22px; block-size: 22px; border-radius: 50%; background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .tv-cut::before, .scene[data-mode="dark"] .tv-cut::after { background: var(--color-background); }',
    '.tv-cut::before { inset-inline-start: -30px; }',
    '.tv-cut::after { inset-inline-end: -30px; }',
    '.tv-qr { display: grid; justify-items: center; gap: 8px; padding: 18px 18px 20px; font-size: 13px; color: var(--color-muted-text); text-align: center; }',
    '.tv-qr svg { display: block; inline-size: 136px; block-size: 136px; padding: 8px; border-radius: 14px; background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 0 0 1px var(--color-border); }',
    '.tv-screen .tv-wallet { background: var(--color-on-surface); color: var(--color-background) !important; }',
    '.tv-screen .tv-wallet[aria-pressed="true"] { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success) !important; }',
    '.tv-wallet .tv-glyph, .tv-wallet .hw-icon { inline-size: 22px; block-size: 22px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.tv-gap { margin-block-end: 12px; }',
    '.tv-voucher-art { block-size: 120px; }',

    // Hotels
    '.tv-hcard { position: relative; overflow: hidden; border-radius: 26px; background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.tv-screen .tv-hopen { display: grid; grid-template-columns: minmax(0, 1fr); inline-size: 100%; padding: 0; border: 0; background: none; text-align: start; }',
    '.tv-hopen > .tv-art { block-size: 156px; }',
    '.tv-hbody { display: grid; gap: 4px; padding: 12px 16px 14px; line-height: 1.3; }',
    '.tv-hname { font-size: 18px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tv-hmeta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-size: 14px; color: var(--color-muted-text); }',
    '.tv-stars { display: inline-flex; color: var(--color-warning); }',
    '.tv-stars .tv-glyph { inline-size: 14px; block-size: 14px; }',
    '.tv-score { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--color-muted-text); }',
    '.tv-score b { padding: 1px 7px; border-radius: 8px 8px 8px 3px; background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: 13px; }',
    '.tv-score strong { color: var(--color-on-surface); font-weight: 600; }',
    '.tv-hprice { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 10px; margin-block-start: 6px; }',
    '.tv-hprice > span { font-size: 13px; color: var(--color-muted-text); }',
    '.tv-hprice s { margin-inline-end: 6px; font-size: 13px; color: var(--color-muted-text); }',
    '.tv-screen .tv-heart { position: absolute; z-index: 2; inset-block-start: 10px; inset-inline-end: 10px; inline-size: 40px; block-size: 40px; color: var(--color-on-surface); }',
    '.tv-screen .tv-heart[aria-pressed="true"] { color: var(--color-danger); }',
    '.tv-heart .tv-glyph { inline-size: 22px; block-size: 22px; }',
    '.tv-heart[data-pop] .tv-glyph { animation: tv-beat 0.35s cubic-bezier(0.3, 0.8, 0.4, 1.4); }',
    '.tv-screen .ios-nav .tv-heart { position: relative; inset: auto; inline-size: 44px; block-size: 44px; }',
    '.tv-pager { position: relative; margin: 0 16px 16px; block-size: 236px; overflow: hidden; border-radius: 28px; touch-action: pan-y; user-select: none; }',
    '.tv-pager > .tv-art { position: absolute; inset: 0; }',
    '.tv-pager > .tv-art[data-go] { animation: tv-fade 0.35s ease-out; }',
    '.tv-screen .tv-pager > .ios-round { position: absolute; z-index: 1; inset-block-start: 50%; margin-block-start: -18px; inline-size: 36px; block-size: 36px; }',
    '.tv-pager > .ios-round:nth-of-type(1) { inset-inline-start: 10px; }',
    '.tv-pager > .ios-round:nth-of-type(1) .hw-icon { transform: rotate(180deg); }',
    '.tv-pager > .ios-round:nth-of-type(2) { inset-inline-end: 10px; }',
    '.tv-pager .hw-icon { inline-size: 16px; block-size: 16px; }',
    '.tv-dots { position: absolute; z-index: 1; inset-inline: 0; inset-block-end: 12px; display: flex; justify-content: center; gap: 7px; }',
    '.tv-screen .tv-dots > button { position: relative; inline-size: 8px; block-size: 8px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-neutral-50) 55%, transparent); transition: inline-size 0.25s; }',
    '.tv-dots > button::before { content: ""; position: absolute; inset: -10px -5px; }',
    '.tv-screen .tv-dots > button[aria-current="true"] { inline-size: 22px; background: var(--color-neutral-50); }',
    '.tv-counter { position: absolute; z-index: 1; inset-block-start: 12px; inset-inline-end: 12px; padding: 2px 10px; border-radius: 999px; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); color: var(--color-neutral-50); font-family: var(--font-numerals); font-size: 13px; font-weight: 600; }',
    '.tv-about { margin: 0 16px 22px; padding: 14px 16px; border-radius: 22px; background: var(--color-background); font-size: 16px; line-height: 1.5; }',
    '.scene[data-mode="dark"] .tv-about, .scene[data-mode="dark"] .tv-amen { background: var(--color-surface); }',
    '.tv-amen { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 10px; margin: 0 16px 22px; padding: 14px 16px; border-radius: 22px; background: var(--color-background); }',
    '.tv-amen > span { display: flex; align-items: center; gap: 8px; min-inline-size: 0; font-size: 15px; overflow-wrap: anywhere; }',
    '.tv-amen .tv-glyph { inline-size: 22px; block-size: 22px; color: var(--color-accent-text); }',
    '.tv-screen .tv-room { align-items: flex-start; flex-wrap: wrap; gap: 6px 12px; padding-block: 12px; }',
    '.tv-room .ios-cell-main { flex: 1 1 160px; }',
    '.tv-perk { font-size: 13px; color: var(--color-success); }',
    '.tv-perk[data-tone="neutral"] { color: var(--color-muted-text); }',
    '.tv-room-side { display: grid; justify-items: end; gap: 6px; margin-inline-start: auto; }',
    '.tv-room-side .tv-price { font-size: 17px; }',
    '.tv-screen .tv-room-side .ios-btn { min-block-size: 36px; padding-inline: 16px; font-size: 15px; }',
    '.tv-screen .tv-room-side .ios-btn[aria-pressed="true"] { background: var(--color-primary); color: var(--color-on-primary) !important; }',
    '.tv-room-side .hw-icon { inline-size: 16px; block-size: 16px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.tv-map { position: relative; display: grid; place-items: center; block-size: 160px; margin: 0 16px 10px; overflow: hidden; border-radius: 24px; background: linear-gradient(115deg, transparent 0 58%, color-mix(in srgb, var(--color-info) 30%, var(--color-background)) 58% 70%, transparent 70%), repeating-linear-gradient(0deg, transparent 0 26px, color-mix(in srgb, var(--color-on-surface) 9%, transparent) 26px 30px), repeating-linear-gradient(90deg, transparent 0 34px, color-mix(in srgb, var(--color-on-surface) 9%, transparent) 34px 38px), color-mix(in srgb, var(--color-surface) 60%, var(--color-background)); }',
    '.tv-map > i { position: absolute; inset-block-start: 12%; inset-inline-start: 8%; inline-size: 28%; block-size: 34%; border-radius: 16px; background: color-mix(in srgb, var(--color-success) 24%, transparent); }',
    '.tv-pin { position: relative; display: grid; place-items: center; inline-size: 46px; block-size: 46px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); box-shadow: 0 6px 16px -4px color-mix(in srgb, var(--color-primary) 60%, transparent); }',
    '.tv-pin::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--color-primary); animation: tv-ring 1.8s ease-out infinite; z-index: -1; }',
    '.tv-pin .tv-glyph { inline-size: 24px; block-size: 24px; }',
    '.tv-map-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; margin: 0 20px 24px; font-size: 14px; color: var(--color-muted-text); }',
    '.tv-screen .tv-map-row .ios-btn { min-block-size: 38px; padding-inline: 14px; font-size: 15px; }',
    '.tv-map-row .tv-glyph { inline-size: 18px; block-size: 18px; }',

    // Trips
    '.tv-screen .tv-trip { display: flex; align-items: center; gap: 12px; min-inline-size: 0; padding: 10px; padding-inline-end: 14px; border: 0; border-radius: 24px; background: var(--color-background); text-align: start; box-shadow: var(--shadow-sm); transition: transform 0.2s; }',
    '.tv-trip:active { transform: scale(0.98); }',
    '.tv-trip > .tv-art { flex: none; inline-size: 72px; block-size: 72px; border-radius: 18px; }',
    '.tv-trip-text { display: grid; flex: 1; gap: 3px; min-inline-size: 0; line-height: 1.3; }',
    '.tv-trip-text strong { font-size: 17px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tv-trip-text > span { font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tv-trip-text .tv-tag { justify-self: start; }',
    '.tv-trip[data-new] { animation: tv-rise 0.45s ease-out; box-shadow: 0 0 0 2px var(--color-primary), var(--shadow-md); }',
    // The trips: each a row that a swipe (or its «⋯» key) slides to show its actions; the card's face is the row's
    '.tv-trips { padding: 0; list-style: none; }',
    '.tv-trips > .app-row { border-radius: 24px; box-shadow: var(--shadow-sm); }',
    '.tv-trips > .app-row:has(.tv-trip[data-new]) { box-shadow: 0 0 0 2px var(--color-primary), var(--shadow-md); }',
    '.tv-trips .app-row-main { background: var(--color-background); }',
    '.scene[data-mode="dark"] .tv-trips .app-row-main { background: var(--color-surface); }',
    '.tv-screen .tv-trips .app-row .tv-trip { background: none; box-shadow: none; }',
    '.tv-hero { position: relative; isolation: isolate; display: grid; align-content: end; gap: 6px; min-block-size: 168px; margin: 0 16px 16px; padding: 16px; overflow: hidden; border-radius: 28px; color: var(--color-neutral-50); }',
    '.tv-hero > .tv-art { position: absolute; z-index: -2; inset: 0; }',
    '.tv-hero::after { content: ""; position: absolute; z-index: -1; inset: 30% 0 0; background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--color-neutral-950) 75%, transparent)); }',
    '.tv-hero h2 { margin: 0; font-family: var(--font-heading); font-size: 26px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.tv-hero .tv-tag { justify-self: start; background: color-mix(in srgb, var(--color-neutral-50) 85%, transparent); }',
    '.tv-hero > span:not(.tv-art):not(.tv-tag) { font-size: 14px; opacity: 0.9; }',
    '.tv-clock { display: grid; gap: 12px; margin: 0 16px 22px; padding: 16px; border-radius: 24px; background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.scene[data-mode="dark"] .tv-clock { background: var(--color-surface); }',
    '.tv-clock > p { margin: 0; font-size: 14px; color: var(--color-muted-text); }',
    '.tv-clock > p:first-child { font-size: 15px; font-weight: 600; color: var(--color-on-surface); }',
    '.tv-units { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }',
    '.tv-units > span { display: grid; justify-items: center; gap: 2px; padding: 10px 4px; border-radius: 16px; background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.tv-units b { font-family: var(--font-numerals); font-size: 26px; font-weight: 700; line-height: 1.1; color: var(--color-accent-text); font-variant-numeric: tabular-nums; }',
    '.tv-units small { font-size: 12px; color: var(--color-muted-text); }',
    '.tv-clock .ios-btn { inline-size: 100%; }',
    '.tv-steps { display: flex; gap: 6px; margin: 0 16px 14px; }',
    '.tv-steps > i { flex: 1; block-size: 4px; border-radius: 2px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); transition: background-color 0.3s; }',
    '.tv-steps > i[data-on] { background: var(--color-primary); }',
    '.tv-rules { margin: 0 16px 16px; padding: 14px 16px; border-radius: 20px; background: color-mix(in srgb, var(--color-warning) 12%, transparent); font-size: 15px; line-height: 1.5; }',
    '.tv-rules strong { display: block; margin-block-end: 4px; color: var(--color-warning); }',
    '.tv-screen .ios-cell > .tv-box { margin-inline: 3px; }',
    '.tv-box { display: inline-grid; place-items: center; flex: none; inline-size: 24px; block-size: 24px; border: 1.5px solid var(--color-control-border); border-radius: 7px; transition: background-color 0.2s, border-color 0.2s; }',
    '[aria-checked="true"] > .tv-box { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
    '.tv-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.tv-sheet-foot { display: grid; gap: 8px; padding: 6px 16px 0; }',
    '.tv-screen .tv-danger { justify-content: center; color: var(--color-danger); }',
    '.tv-note { margin: 0 16px 20px; padding: 12px 16px; border-radius: 18px; background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); font-size: 15px; }',

    // Saved and Account
    '.tv-thumb { flex: none; inline-size: 56px; block-size: 56px; border-radius: 14px; }',
    '.tv-screen .tv-saved { gap: 12px; padding-block: 10px; }',
    '.tv-saved .ios-cell-main { line-height: 1.3; }',
    '.tv-screen .tv-saved .tv-heart { position: static; inline-size: 40px; block-size: 40px; color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, transparent); border: 0; box-shadow: none; }',
    '.tv-drop { justify-self: start; }',
    '.tv-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 58px; block-size: 58px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); font-size: 24px; font-weight: 600; }',
    '.tv-profile { gap: 14px; min-block-size: 82px; }',
    '.tv-profile strong { font-size: 20px; font-weight: 600; }',
    '.tv-profile .tv-tag { justify-self: start; margin-block-start: 2px; color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, transparent); }',
    '.tv-version { margin: -8px 32px 24px; text-align: center; font-size: 13px; color: var(--color-muted-text); }',
    '.tv-check { display: inline-grid; place-items: center; flex: none; color: var(--color-accent-text); }',
    '.tv-check .hw-icon { inline-size: 20px; block-size: 20px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.tv-signin { display: grid; justify-items: center; gap: 8px; margin: 0 16px 22px; padding: 24px 18px; border-radius: 24px; background: var(--color-background); text-align: center; }',
    '.scene[data-mode="dark"] .tv-signin { background: var(--color-surface); }',
    '.tv-signin strong { font-size: 19px; }',
    '.tv-signin span { font-size: 15px; color: var(--color-muted-text); }',
    '.tv-signin .ios-btn { margin-block-start: 8px; }',
    '.tv-gap-top { margin-block-start: 12px; }',

    // Sheets: the place picker, the calendar, the steppers, the filters, payment
    '.tv-screen > .ios-sheet { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .tv-screen > .ios-sheet .ios-list { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.tv-screen .ios-sheet-head .ios-round { inline-size: 40px; block-size: 40px; }',
    '.tv-screen .ios-sheet-head .ios-btn--plain { min-block-size: 40px; padding-inline: 8px; font-size: 16px; }',
    '.tv-screen .tv-confirm { background: var(--color-primary); border-color: transparent; color: var(--color-on-primary); }',
    '.tv-sheet-search { margin-block-end: 12px; }',
    '.tv-sheet-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.tv-screen .tv-sheet-search input:focus-visible { outline: none; }',
    '.tv-ends { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; margin: 0 16px 12px; }',
    '.tv-ends > span { display: grid; gap: 1px; min-inline-size: 0; padding: 8px 12px; border-radius: 16px; background: var(--color-background); border: 1.5px solid transparent; line-height: 1.25; }',
    '.scene[data-mode="dark"] .tv-ends > span { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.tv-ends > span[data-on] { border-color: var(--color-primary); }',
    '.tv-ends small { font-size: 12px; color: var(--color-muted-text); }',
    '.tv-ends b { font-size: 15px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tv-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); margin: 0 12px 4px; padding-block: 4px; font-size: 12px; font-weight: 600; text-align: center; color: var(--color-muted-text); border-block-end: 0.5px solid var(--color-border); }',
    '.tv-month { margin: 14px 20px 6px; font-size: 17px; font-weight: 700; }',
    '.tv-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 4px; margin: 0 12px; }',
    '.tv-screen .tv-day { position: relative; display: grid; justify-items: center; align-content: center; gap: 0; min-inline-size: 0; block-size: 50px; padding: 0; border: 0; background: none; font-family: var(--font-numerals); line-height: 1.1; }',
    '.tv-day > b { display: grid; place-items: center; inline-size: 34px; block-size: 34px; border-radius: 50%; font-size: 16px; font-weight: 500; transition: background-color 0.15s; }',
    '.tv-day > small { font-size: 10px; color: var(--color-muted-text); margin-block-start: -2px; }',
    '.tv-day[data-cheap] > small { color: var(--color-success); font-weight: 700; }',
    '.tv-day[data-in]::before { content: ""; position: absolute; z-index: -1; inset-inline: 0; inset-block-start: 1px; block-size: 34px; background: color-mix(in srgb, var(--color-primary) 13%, transparent); }',
    '.tv-day[data-edge="a"]::before { inset-inline-start: 50%; }',
    '.tv-day[data-edge="b"]::before { inset-inline-end: 50%; }',
    '.tv-grid { isolation: isolate; }',
    '.tv-day[aria-pressed="true"] > b { background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }',
    '.tv-day[data-new] > b { animation: tv-beat 0.3s ease-out; }',
    '.tv-hint { margin: 10px 20px 6px; font-size: 13px; color: var(--color-muted-text); }',
    '.tv-step { display: flex; align-items: center; gap: 10px; }',
    '.tv-screen .tv-step > button { display: grid; place-items: center; inline-size: 36px; block-size: 36px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 13%, transparent); color: var(--color-accent-text); font-size: 22px; font-weight: 600; line-height: 1; }',
    '.tv-screen .tv-step > button:disabled { opacity: 0.35; cursor: default; }',
    '.tv-step > output { min-inline-size: 22px; text-align: center; font-family: var(--font-numerals); font-size: 18px; font-weight: 600; }',
    '.tv-step > output[data-new] { animation: tv-beat 0.25s ease-out; }',
    '.tv-time-chips { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 0 16px 22px; }',
    '.tv-screen .tv-time-chips > button { display: grid; gap: 1px; min-inline-size: 0; padding: 8px 12px; border: 1.5px solid transparent; border-radius: 16px; background: var(--color-background); text-align: start; line-height: 1.25; }',
    '.scene[data-mode="dark"] .tv-screen .tv-time-chips > button { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.tv-screen .tv-time-chips > button[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); color: var(--color-accent-text); }',
    '.tv-time-chips small { font-family: var(--font-numerals); font-size: 12px; color: var(--color-muted-text); }',
    '.tv-time-chips b { font-size: 15px; font-weight: 600; }',
    '.tv-total-row .ios-cell-main, .tv-total-row .ios-cell-value { font-weight: 700; color: var(--color-on-surface); }',
    '.tv-secure { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 4px 16px 0; font-size: 13px; color: var(--color-muted-text); text-align: center; }',
    '.tv-secure .tv-glyph { inline-size: 16px; block-size: 16px; color: var(--color-success); }',
    '.tv-spin { display: inline-block; flex: none; inline-size: 18px; block-size: 18px; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: tv-turn 0.7s linear infinite; }',

    // Alerts and the banner (inside the phone)
    '.tv-screen .tv-gray { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface) !important; }',
    '.tv-banner-icon { display: grid; place-items: center; flex: none; inline-size: 38px; block-size: 38px; border-radius: 10px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.tv-banner-icon .tv-glyph { inline-size: 22px; block-size: 22px; }',
    '.tv-banner-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; overflow-wrap: anywhere; }',
    '.tv-banner-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.tv-banner-head > span { flex: none; font-size: 13px; color: var(--color-muted-text); }',
    '.tv-screen .tv-banner-key { flex: none; min-block-size: 34px; padding: 4px 14px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); font-size: 15px; font-weight: 600; }',

    // A narrow screen (a phone that is not a Pro Max): the cards keep their room.
    '@container dv-screen (max-width: 360px) { .tv-carousel { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 12px; gap: 8px; } .tv-dest { min-block-size: 196px; } .tv-input-cell > .tv-label { inline-size: 92px; } .tv-pass-route b { font-size: 28px; } .tv-units b { font-size: 22px; } }'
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
    if (ctx.live && !t0) t0 = Date.now();
    // The app kit (scenes/app-kit.js): the identity's app shell decides the platform (iOS, Android, the unified
    // look), the navigation, the header, the sheets, the lists, swipe, refresh and haptics; CL names the blocks' classes.
    var kit = ctx.app;
    var CL = kit.cls;
    var md = kit.md;
    var shell = kit.shell;

    /* ---------- helpers ---------- */

    function key(node, k) {
      if (k && !quiet) node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      return key(b, k);
    }
    // The identity's button, its own color and font kept inside the phone (see mobile.js).
    function recipe(label, k) {
      var b = key(ctx.button(label), k);
      if (b.classList && b.classList.contains('hw-btn')) {
        var face = el('span', 'hw-btn tv-face');
        while (b.firstChild) face.appendChild(b.firstChild);
        b.appendChild(face);
      }
      if (b.tagName === 'BUTTON') b.type = 'button';
      return b;
    }
    function glyph(name) {
      var g = GLYPHS[name] || GLYPHS.pin;
      var span = el('span', 'tv-glyph');
      span.setAttribute('aria-hidden', 'true');
      if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      g.d.forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        if (g.fill) p.setAttribute('fill', 'currentColor');
        else {
          p.setAttribute('fill', 'none');
          p.setAttribute('stroke', 'currentColor');
          p.setAttribute('stroke-width', '1.8');
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
        }
        svg.appendChild(p);
      });
      span.appendChild(svg);
      return span;
    }
    function round(icon, label, k, onClick) {
      return kit.round(label, icon, onClick, { k: quiet ? null : k });
    }
    // The back key: iOS's chevron, Material's arrow.
    function backKey(onClick, k) {
      var b = round(md && H.devices ? H.devices.glyph('back') : ctx.icon('chevron'), T.back, k || 'back', onClick);
      if (!md) b.classList.add('tv-back');
      return b;
    }
    function fill(s, values) {
      return s.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
      });
    }
    function say(s, n) {
      return fill(s, { n: ctx.num(n) });
    }
    // Arabic counts: one, two, 3–10, 11–99, and the rest (English has the same five slots).
    function count(forms, n) {
      var m = n % 100;
      var i = n === 1 ? 0 : n === 2 ? 1 : m >= 3 && m <= 10 ? 2 : m >= 11 && m <= 99 ? 3 : 4;
      return say(forms[i], n);
    }
    // An amount in the chosen currency: riyals as the identity writes them (ctx.money, a node), dirhams and dollars
    // in the scene's own words (text). moneyText: always text, for an aria-label.
    function money(sar) {
      var c = S.prefs.cur;
      var v = Math.round(sar * RATES[c]);
      return c ? fill(T.money[c - 1], { n: ctx.num(v) }) : ctx.money(v);
    }
    function moneyText(sar) {
      var c = S.prefs.cur;
      var v = Math.round(sar * RATES[c]);
      return c ? fill(T.money[c - 1], { n: ctx.num(v) }) : ctx.moneyText(v);
    }
    // An element holding text or a node (an amount, a sentence with one: ctx.rich).
    function holds(tag, cls, content) {
      var n = el(tag, cls);
      if (content != null) n.append(content);
      return n;
    }
    function two(n) {
      return ctx.num(n, { minimumIntegerDigits: 2 });
    }
    function clock(min) {
      var m = ((min % 1440) + 1440) % 1440;
      return two(Math.floor(m / 60)) + ':' + two(m % 60);
    }
    function dur(min) {
      return fill(T.dur, { h: ctx.num(Math.floor(min / 60)), m: ctx.num(min % 60) });
    }
    // A day d days after 1 December 2026, in the identity's calendar and digits (ctx.date).
    function dayOf(d) {
      return new Date(2026, 11, 1 + d);
    }
    // Arabic names the day and month in full, English in short (Tue, Dec 1).
    function dayText(d) {
      var w = rtl ? 'long' : 'short';
      return ctx.date(dayOf(d), { weekday: w, day: 'numeric', month: w });
    }
    function shortDay(d) {
      return shortDate(dayOf(d));
    }
    function shortDate(date) {
      return ctx.date(date, { day: 'numeric', month: rtl ? 'long' : 'short' });
    }
    // A past trip's day: in August or May 2026.
    function pastDay(t) {
      return shortDate(new Date(2026, PAST_MONTHS[t.past], t.pastDay));
    }
    function city(i) {
      return T.cities[i][0];
    }
    function route(a, b) {
      return fill(T.arrow, { a: city(a), b: city(b) });
    }
    function bdi(text) {
      return el('bdi', null, text);
    }
    // A list in the shell's style; the lists that are plain on iOS (ios-list--plain) are plain on Material too.
    function list(cls) {
      var plain = /ios-list--plain/.test(cls || '');
      return kit.ul({
        className: md && plain ? cls.replace('ios-list--plain', '').trim() || null : cls,
        style: md && plain ? 'plain' : null
      });
    }
    function item(ul, node) {
      var li = el('li');
      li.appendChild(node);
      ul.appendChild(li);
      return li;
    }
    function tile(icon, tone) {
      var t = el('span', CL.lead);
      if (tone) t.setAttribute('data-tone', tone);
      t.setAttribute('aria-hidden', 'true');
      t.appendChild(icon);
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
      var l = el('span', md ? CL.title : null, text);
      if (id && !quiet) l.id = id;
      m.appendChild(l);
      if (sub) m.appendChild(holds('span', CL.sub, sub));
      return m;
    }
    function caption(text, id) {
      var c = el('p', CL.caption, text);
      if (id && !quiet) c.id = id;
      return c;
    }
    function art(name, cls) {
      var a = el('span', 'tv-art' + (cls ? ' ' + cls : ''));
      a.setAttribute('data-art', name);
      a.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 4; i++) a.appendChild(el('i'));
      return a;
    }
    function empty(words, action) {
      var e = el('div', 'tv-empty');
      e.setAttribute('role', 'status');
      e.appendChild(el('strong', null, words[0]));
      e.appendChild(el('span', null, words[1]));
      if (action) e.appendChild(action);
      return e;
    }
    function busy(b, text) {
      b.disabled = true;
      b.setAttribute('aria-busy', 'true');
      b.textContent = '';
      var s = el('span', 'tv-spin');
      s.setAttribute('aria-hidden', 'true');
      b.appendChild(s);
      b.appendChild(el('span', null, text));
    }
    function switchCell(on, label, sub, k, icon, tone, onFlip) {
      var c = el('div', CL.cell);
      if (icon) c.appendChild(tile(icon, tone));
      c.appendChild(cellMain(label, sub, 'tv-l-' + k));
      c.appendChild(
        kit.switch(on, {
          labelledby: quiet ? null : 'tv-l-' + k,
          label: label,
          k: quiet ? null : k,
          onChange: function () {
            onFlip();
          }
        })
      );
      return c;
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
          var to = i;
          for (var n = 0; n < keys.length; n++) {
            to = (to + by + keys.length) % keys.length;
            if (keys[to].getAttribute('aria-disabled') !== 'true') break;
          }
          onPick(to, true);
        });
      });
    }
    function segmented(labels, current, prefix, label, onPick, asRadio) {
      var seg = el('div', CL.seg);
      seg.setAttribute('role', asRadio ? 'radiogroup' : 'group');
      seg.setAttribute('aria-label', label);
      var keys = labels.map(function (l, i) {
        var b = button(null, l, prefix + '-' + i);
        if (!asRadio) b.setAttribute('aria-pressed', String(current === i));
        b.addEventListener('click', function () {
          onPick(i, false);
        });
        seg.appendChild(b);
        return b;
      });
      if (asRadio) radios(keys, current, onPick, false);
      return seg;
    }

    /* ---------- the data on screen ---------- */

    function travellers() {
      return S.adults + S.kids;
    }
    function who() {
      var n = travellers();
      return S.mode === 1
        ? count(T.forms.guests, n) + T.sep + count(T.forms.rooms, S.rooms)
        : count(T.forms.trav, n) + T.sep + T.pax.cabins[S.cabin];
    }
    function nights() {
      return Math.max(1, S.ret - S.dep);
    }
    function datesText() {
      if (S.mode === 0 && !S.round) return shortDay(S.dep);
      return fill(T.range, { a: shortDay(S.dep), b: shortDay(S.ret) });
    }
    function routeKey(a, b) {
      return a + '-' + b;
    }
    function flights() {
      return flightsFor({
        from: S.from,
        to: S.to,
        day: S.dep,
        cabin: S.cabin,
        round: S.round,
        drop: S.drop[routeKey(S.from, S.to)] || 0
      });
    }
    function cheapest(from, to, day) {
      return lowest(
        flightsFor({ from: from, to: to, day: day, cabin: 0, round: false, drop: S.drop[routeKey(from, to)] || 0 })
      );
    }
    function shown(list, F) {
      F = F || S.filters;
      return list.filter(function (f) {
        return (
          F.stops[f.stops] &&
          F.air[f.al] &&
          (F.times.every(function (t) {
            return !t;
          }) ||
            F.times[Math.floor(f.dep / 360)])
        );
      });
    }
    function sorted(list) {
      var all = list.slice();
      if (!all.length) return all;
      var minP = lowest(all);
      var minD = all.reduce(function (a, f) {
        return Math.min(a, f.dur);
      }, Infinity);
      var score = function (f) {
        return S.sort === 1 ? f.price : S.sort === 2 ? f.dur * 10000 + f.price : f.price / minP + f.dur / minD;
      };
      return all.sort(function (a, b) {
        return score(a) - score(b);
      });
    }
    function bestOf(all) {
      var minP = lowest(all);
      var minD = all.reduce(function (a, f) {
        return Math.min(a, f.dur);
      }, Infinity);
      return all.reduce(function (a, f) {
        return f.price / minP + f.dur / minD < a.price / minP + a.dur / minD ? f : a;
      }, all[0]);
    }
    function activeFilters(F) {
      return (
        F.stops.filter(function (s) {
          return !s;
        }).length +
        F.air.filter(function (a) {
          return !a;
        }).length +
        F.times.filter(Boolean).length
      );
    }
    function flight() {
      return (
        flights().filter(function (f) {
          return f.id === S.flight;
        })[0] || null
      );
    }
    function seatCost() {
      return S.seats.reduce(function (sum, id) {
        var row = parseInt(id, 10);
        return sum + seatOf(row, LETTERS.indexOf(id.slice(-1))).extra;
      }, 0);
    }
    function flightTotal(f) {
      return (f.price + FARE_ADD[S.fare]) * travellers() + seatCost();
    }
    function hotelOf(id) {
      return HOTELS[id - 1];
    }
    function hotelName(h) {
      return T.hotelNames[h.id - 1][0];
    }
    function nightly(h) {
      return DISCOUNT[h.city] ? five(h.price * DISCOUNT[h.city]) : h.price;
    }
    function hotelTotal(h, room) {
      return five(nightly(h) * ROOM_FACTOR[room] * nights() * S.rooms);
    }
    // A hotel's photos, the one its card shows first (the hotels of a city do not all open on the same view).
    function photos(h) {
      var all = [CITY_ART[h.city], h.amen.indexOf(1) !== -1 ? 'pool' : 'lounge', 'room'];
      var first = (h.id - 1) % 3;
      return all.slice(first).concat(all.slice(0, first));
    }
    function scoreWord(r) {
      return T.hotels.scores[r >= 4.7 ? 0 : r >= 4.4 ? 1 : 2];
    }
    function trip(id) {
      for (var i = 0; i < S.trips.length; i++) if (S.trips[i].id === id) return S.trips[i];
      return null;
    }
    function namesOf(t) {
      if (t.names) return t.names;
      return [T.me.first + ' ' + T.me.last].concat(T.people).slice(0, t.n || 1);
    }
    function minutesLeft(t) {
      if (t.kind === 'flight') return (t.day + 1) * 1440 + t.dep - NOW;
      return (t.day + 1) * 1440 + 900 - NOW;
    }
    function secondsLeft(t) {
      var elapsed = t0 ? Math.floor((Date.now() - t0) / 1000) : 0;
      return Math.max(0, minutesLeft(t) * 60 - elapsed);
    }
    function soon(t) {
      return t.kind === 'flight' && t.status === 'up' && minutesLeft(t) < 24 * 60;
    }
    function statusOf(t) {
      if (t.status === 'cancel') return 4;
      if (t.status === 'done') return 3;
      if (t.kind === 'flight' && t.checked) return 2;
      return soon(t) ? 1 : 0;
    }
    var STATUS_TONES = ['info', 'success', 'success', 'neutral', 'danger'];
    function tripTitle(t) {
      return t.kind === 'flight' ? route(t.from, t.to) : hotelName(hotelOf(t.hotel));
    }
    function tripWhen(t) {
      if (t.past !== undefined) {
        var d = pastDay(t);
        return t.kind === 'hotel' ? d + ' · ' + count(T.forms.nights, t.nights) : d;
      }
      if (t.kind === 'hotel')
        return (
          fill(T.range, { a: shortDay(t.day), b: shortDay(t.back) }) + ' · ' + count(T.forms.nights, t.back - t.day)
        );
      var w = dayText(t.day) + ' · ' + clock(t.dep);
      return t.back !== null && t.back !== undefined
        ? fill(T.range, { a: shortDay(t.day), b: shortDay(t.back) }) + ' · ' + clock(t.dep)
        : w;
    }
    function tripArt(t) {
      return t.kind === 'flight' ? CITY_ART[t.to] : CITY_ART[hotelOf(t.hotel).city];
    }
    function watchOf(a, b) {
      for (var i = 0; i < S.watch.length; i++) if (S.watch[i].from === a && S.watch[i].to === b) return S.watch[i];
      return null;
    }
    function myInitial() {
      return T.me.first.charAt(0);
    }

    /* ---------- moving around ---------- */

    function here() {
      if (S.stack.length) return S.stack[S.stack.length - 1];
      return { tab: S.tab };
    }
    // One change and its effects in one drawing: { page: 'push' | 'pop' | 'tab' | 'fade', sheet, alert, focus… }.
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
    function banner(s, kind, data) {
      s.bannerSeq = (s.bannerSeq || 0) + 1;
      var n = s.bannerSeq;
      s.banner = n;
      s.bannerKind = kind;
      s.bannerData = data || null;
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
    function loadingFor(s) {
      if (!ctx.live) return;
      s.loadSeq = (s.loadSeq || 0) + 1;
      var id = s.loadSeq;
      s.loading = id;
      ctx.later(650, function (st) {
        if (st.loading === id) st.loading = 0;
      });
    }
    function push(r, from, change) {
      r.from = from;
      go(
        function (s) {
          if (change) change(s);
          s.stack.push(r);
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
          if (change) change(s);
        },
        { page: 'tab', focus: focus }
      );
    }
    function openSheet(sheet, from, focus, change) {
      go(
        function (s) {
          s.sheet = sheet;
          s.alert = null;
          s.ret0 = from;
          if (change) change(s);
        },
        { sheet: true, focus: focus }
      );
    }
    function closeSheet() {
      go({ sheet: null, draft: null }, { focus: S.ret0 });
    }
    function openAlert(alert, from, focus) {
      go(
        function (s) {
          s.alert = alert;
          s.sheet = null;
          if (from) s.ret0 = from;
        },
        { alert: true, focus: focus }
      );
    }
    function closeAlert() {
      go({ alert: null }, { focus: S.ret0 });
    }
    function from(e) {
      return e && e.currentTarget ? e.currentTarget.getAttribute('data-k') : null;
    }
    function searchFlights(k, change) {
      push({ to: 'flights' }, k, function (s) {
        if (change) change(s);
        s.mode = 0;
        loadingFor(s);
      });
    }
    function searchHotels(k, change) {
      push({ to: 'hotels' }, k, function (s) {
        if (change) change(s);
        s.mode = 1;
        loadingFor(s);
      });
    }
    function toggleWatch(a, b) {
      var w = watchOf(a, b);
      var on = !(w && w.on);
      var keyName = routeKey(a, b);
      go(function (s) {
        var x = null;
        s.watch.forEach(function (it) {
          if (it.from === a && it.to === b) x = it;
        });
        if (x) x.on = on;
        else s.watch.push({ from: a, to: b, on: true });
        if (on) banner(s, 'watch', { from: a, to: b });
      });
      if (on && !S.drop[keyName])
        ctx.later(2600, function (st) {
          var x = null;
          st.watch.forEach(function (it) {
            if (it.from === a && it.to === b) x = it;
          });
          if (!x || !x.on || st.drop[keyName]) return;
          st.drop[keyName] = DROP;
          banner(st, 'drop', { from: a, to: b });
        });
    }
    function toggleFav(id, k) {
      var on = !S.fav[id];
      go(
        function (s) {
          if (on) s.fav[id] = true;
          else delete s.fav[id];
          banner(s, on ? 'fav' : 'unfav');
        },
        { heart: id, focus: k }
      );
    }

    /* ---------- the pages ---------- */

    // A page: the nav bar (glass round keys over the content) and its scrolling content.
    // A page: the shell's header (iOS's glass round keys over the content, Material's top app bar) and its scrolling
    // content (app.body: pull to refresh where o.onRefresh is given). A tab's page (o.large) has its large title in the
    // page when the shell's header is large (o.kicker above it), else the bar holds the title; a pushed page has its
    // title in the bar (o.sub: a second line under it).
    function page(name, o) {
      o = o || {};
      var p = el('div', 'tv-page');
      var big = !!o.large && shell.header === 'large';
      var bar = kit.header(o.sub ? '' : o.title || o.large || '', {
        lead: o.lead,
        trail: o.trail,
        size: o.large ? shell.header : shell.header === 'large' ? 'inline' : shell.header
      });
      var title = bar.querySelector('h1');
      if (o.sub) {
        title.classList.add('tv-title2');
        title.appendChild(el('span', null, o.title));
        title.appendChild(el('span', null, o.sub));
      }
      if (o.titleId && !quiet) title.id = o.titleId;
      p.appendChild(bar);
      var sc = kit.body(null, { k: name, notabs: !o.bar && o.notabs, onRefresh: quiet ? null : o.onRefresh });
      if (o.bar) sc.classList.add('tv-scroll-bar');
      else if (o.notabs) sc.classList.add('ios-scroll--notabs');
      if (quiet) sc.removeAttribute('data-scroll');
      if (o.kicker) sc.appendChild(el('p', 'tv-kicker', o.kicker));
      if (big) sc.appendChild(el('h2', CL.large, o.large));
      if (!quiet && ctx.live)
        sc.addEventListener(
          'scroll',
          function () {
            scrolls[name] = sc.scrollTop;
          },
          { passive: true }
        );
      p.appendChild(sc);
      p.setAttribute('data-name', name);
      return { node: p, scroll: sc };
    }
    function bottomBar(label, value, cta, k, onClick, disabled) {
      var bar = el('div', 'tv-bar');
      var sum = el('div', 'tv-bar-sum');
      sum.appendChild(el('span', null, label));
      if (value) sum.appendChild(holds('strong', null, value));
      bar.appendChild(sum);
      var b = button(CL.btn, cta, k);
      if (disabled) b.disabled = true;
      b.addEventListener('click', onClick);
      bar.appendChild(b);
      return bar;
    }

    function explorePage() {
      var E = T.explore;
      var me = button(CL.round + ' tv-me', myInitial(), 'me');
      me.setAttribute('aria-label', E.me);
      me.addEventListener('click', function () {
        switchTab(3, 'tab-3');
      });
      var bell = round(ctx.icon('bell'), E.bell, 'bell', function () {
        switchTab(2, 'tab-2', function (s) {
          s.sseg = 1;
        });
      });
      var dropped = S.watch.some(function (w) {
        return w.on && S.drop[routeKey(w.from, w.to)];
      });
      if (dropped && S.prefs.drops) bell.appendChild(el('span', 'tv-ping'));
      var p = page('explore', {
        lead: [me],
        trail: [bell],
        large: E.title,
        kicker: fill(E.hello, { name: T.me.first }),
        onRefresh: synced
      });
      var sc = p.scroll;
      sc.appendChild(searchCard());
      sc.appendChild(carousel());
      var head = el('div', 'tv-section');
      head.appendChild(el('h3', null, E.deals));
      sc.appendChild(head);
      sc.appendChild(deals());
      return p.node;
    }

    function placeField(field, label, c, swap) {
      var b = button('tv-field', null, 'field-' + field);
      b.setAttribute('aria-haspopup', 'dialog');
      if (swap) b.setAttribute('data-swap', swap);
      b.appendChild(tile(glyph(field === 'from' ? 'plane' : 'pin')));
      var m = el('span', 'tv-field-main');
      m.appendChild(el('span', null, label));
      var v = el('strong', null, city(c) + ' ');
      v.appendChild(bdi(T.cities[c][1]));
      m.appendChild(v);
      b.appendChild(m);
      b.addEventListener('click', function () {
        openSheet({ kind: 'place', field: field }, 'field-' + field, 'place-q', function (s) {
          s.q = '';
        });
      });
      return b;
    }
    function pickKey(k, label, value, muted, onClick, wide) {
      var b = button('tv-pick' + (wide ? ' tv-pick--wide' : ''), null, k);
      b.setAttribute('aria-haspopup', 'dialog');
      b.appendChild(el('span', null, label));
      var v = el('strong', null, value);
      if (muted) v.setAttribute('data-muted', 'true');
      b.appendChild(v);
      b.addEventListener('click', onClick);
      return b;
    }
    function openDates(e) {
      var k = from(e);
      openSheet({ kind: 'dates' }, k, 'day-' + S.dep, function (s) {
        s.draft = {
          a: s.dep,
          b: s.mode === 1 || s.round ? s.ret : null,
          round: s.mode === 1 ? true : s.round,
          f: s.dep
        };
      });
    }
    function openPax(e) {
      var k = from(e);
      openSheet({ kind: 'pax' }, k, 'pax-done', function (s) {
        s.draft = { adults: s.adults, kids: s.kids, rooms: s.rooms, cabin: s.cabin };
      });
    }
    function searchCard() {
      var E = T.explore;
      var card = el('div', 'tv-search');
      card.appendChild(
        segmented(E.modes, S.mode, 'mode', E.modesLabel, function (i) {
          ctx.set({ mode: i });
        })
      );
      var od = el('div', 'tv-od');
      if (S.mode === 0) {
        od.appendChild(placeField('from', E.from, S.from, fx.swap ? 'down' : null));
        var line = el('span', 'tv-od-line');
        line.setAttribute('aria-hidden', 'true');
        od.appendChild(line);
        od.appendChild(placeField('to', E.to, S.to, fx.swap ? 'up' : null));
        var sw = round(glyph('swap'), E.swap, 'swap', function () {
          go(
            function (s) {
              var a = s.from;
              s.from = s.to;
              s.to = a;
              s.page = 0;
            },
            { swap: true }
          );
        });
        sw.classList.add('tv-swap');
        if (fx.swap) sw.setAttribute('data-spin', 'true');
        od.appendChild(sw);
      } else od.appendChild(placeField('city', E.where, S.city));
      card.appendChild(od);
      var row = el('div', 'tv-two');
      var D = E.dates[S.mode];
      row.appendChild(pickKey('field-dep', D[0], dayText(S.dep), false, openDates));
      var back = S.mode === 1 || S.round;
      row.appendChild(pickKey('field-ret', D[1], back ? dayText(S.ret) : E.oneWay, !back, openDates));
      row.appendChild(pickKey('field-pax', E.who[S.mode], who(), false, openPax, true));
      card.appendChild(row);
      var goKey = recipe(E.search[S.mode], 'search-go');
      goKey.addEventListener('click', function () {
        if (S.mode === 0) searchFlights('search-go');
        else searchHotels('search-go');
      });
      card.appendChild(goKey);
      return card;
    }

    function carousel() {
      var E = T.explore;
      var places = POPULAR.filter(function (c) {
        return S.mode === 1 || c !== S.from;
      });
      var last = places.length - 2;
      var at = Math.max(0, Math.min(S.page || 0, last));
      var wrap = el('div');
      var head = el('div', 'tv-section');
      head.appendChild(el('h3', null, E.popular));
      var arrows = el('div', 'tv-arrows');
      function move(by) {
        var to = Math.max(0, Math.min(at + by, last));
        if (to !== at) go({ page: to }, { slide: by > 0 ? 'next' : 'prev' });
      }
      var prev = round(ctx.icon('chevron'), E.prev, 'dest-prev', function () {
        move(-1);
      });
      prev.disabled = at === 0;
      var next = round(ctx.icon('chevron'), E.next, 'dest-next', function () {
        move(1);
      });
      next.disabled = at === last;
      arrows.appendChild(prev);
      arrows.appendChild(next);
      head.appendChild(arrows);
      wrap.appendChild(head);
      var row = el('div', 'tv-carousel' + (at + 2 < places.length ? '' : ' tv-carousel--end'));
      if (fx.slide) row.setAttribute('data-go', fx.slide);
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', E.popular);
      [places[at], places[at + 1]].forEach(function (c) {
        var b = button('tv-dest', null, 'dest-' + c);
        b.appendChild(art(CITY_ART[c]));
        b.appendChild(el('strong', null, city(c)));
        b.appendChild(el('span', null, T.tags[c]));
        var price =
          S.mode === 1
            ? HOTELS.filter(function (h) {
                return h.city === c;
              }).reduce(function (m, h) {
                return Math.min(m, nightly(h));
              }, Infinity)
            : cheapest(S.from, c, S.dep);
        b.appendChild(holds('span', 'tv-from', ctx.rich(E.fromPrice[S.mode], { p: money(price) })));
        b.addEventListener('click', function () {
          if (Date.now() - dragAt < 400) return;
          if (S.mode === 1)
            searchHotels('dest-' + c, function (s) {
              s.city = c;
            });
          else
            searchFlights('dest-' + c, function (s) {
              s.to = c;
            });
        });
        row.appendChild(b);
      });
      if (at + 2 < places.length) {
        var peek = el('span', 'tv-peek');
        peek.setAttribute('aria-hidden', 'true');
        peek.appendChild(art(CITY_ART[places[at + 2]]));
        peek.addEventListener('click', function () {
          move(1);
        });
        row.appendChild(peek);
      }
      var x0 = null;
      row.addEventListener('pointerdown', function (e) {
        x0 = e.clientX;
      });
      row.addEventListener('pointerup', function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) < 30) return;
        dragAt = Date.now();
        move((rtl ? dx > 0 : dx < 0) ? 1 : -1);
      });
      wrap.appendChild(row);
      return wrap;
    }

    function deals() {
      var E = T.explore;
      var box = el('div', 'tv-deals');
      DEALS.forEach(function (d, i) {
        var b = button('tv-deal', null, 'deal-' + i);
        b.appendChild(art(d.art));
        var t = el('span', 'tv-deal-text');
        var price =
          d.mode === 0 ? lowest(flightsFor({ from: d.from, to: d.to, day: S.dep, cabin: 0, round: true })) : 0;
        var badge = el('span', 'tv-badge', say(E.badges[d.badge], 20));
        if (d.badge === 0) badge.setAttribute('dir', 'ltr');
        if (d.badge === 0) badge.setAttribute('data-tone', 'danger');
        if (d.badge === 2) badge.setAttribute('data-tone', 'success');
        t.appendChild(badge);
        t.appendChild(holds('strong', null, ctx.rich(E.dealList[i][0], { n: ctx.num(20), p: money(price) })));
        t.appendChild(el('span', null, E.dealList[i][1]));
        b.appendChild(t);
        b.appendChild(chev());
        b.addEventListener('click', function () {
          if (d.mode === 1)
            searchHotels('deal-' + i, function (s) {
              s.city = d.city;
            });
          else
            searchFlights('deal-' + i, function (s) {
              s.from = d.from;
              s.to = d.to;
              s.round = true;
            });
        });
        box.appendChild(b);
      });
      return box;
    }

    function skeleton() {
      var box = el('div', 'tv-cards');
      box.setAttribute('role', 'status');
      box.setAttribute('aria-busy', 'true');
      box.setAttribute('aria-label', T.results.loading);
      for (var i = 0; i < 3; i++) {
        var s = el('div', 'tv-skel');
        s.setAttribute('aria-hidden', 'true');
        s.appendChild(el('span', 'tv-bone tv-bone--short'));
        s.appendChild(el('span', 'tv-bone tv-bone--big'));
        s.appendChild(el('span', 'tv-bone'));
        box.appendChild(s);
      }
      return box;
    }

    function flightsPage() {
      var R = T.results;
      var w = watchOf(S.from, S.to);
      var watching = !!(w && w.on);
      var bell = round(ctx.icon('bell'), R.watch[0], 'watch', function () {
        toggleWatch(S.from, S.to);
      });
      bell.setAttribute('aria-pressed', String(watching));
      var p = page('flights', {
        lead: [backKey(pop)],
        title: route(S.from, S.to),
        sub: fill(R.sub, { dates: datesText(), who: who() }),
        trail: [bell]
      });
      var sc = p.scroll;
      var chips = el('div', 'tv-chips');
      var n = activeFilters(S.filters);
      var fk = button('tv-chip', null, 'filters');
      fk.setAttribute('aria-haspopup', 'dialog');
      fk.appendChild(glyph('sliders'));
      fk.appendChild(el('span', null, R.filter));
      if (n) fk.appendChild(el('span', 'tv-chip-count', ctx.num(n)));
      fk.addEventListener('click', function () {
        openSheet({ kind: 'filters' }, 'filters', 'filters-close', function (s) {
          s.draft = JSON.parse(JSON.stringify(s.filters));
        });
      });
      chips.appendChild(fk);
      var sorts = el('div', 'tv-chips');
      sorts.style.margin = '0';
      sorts.setAttribute('role', 'group');
      sorts.setAttribute('aria-label', R.sortLabel);
      R.sorts.forEach(function (label, i) {
        var c = button('tv-chip', label, 'sort-' + i);
        c.setAttribute('aria-pressed', String(S.sort === i));
        c.addEventListener('click', function () {
          ctx.set({ sort: i });
        });
        sorts.appendChild(c);
      });
      chips.appendChild(sorts);
      sc.appendChild(chips);
      if (S.loading) {
        sc.appendChild(el('p', 'tv-count', R.loading));
        sc.appendChild(skeleton());
        return p.node;
      }
      var all = flights();
      var list = sorted(shown(all));
      sc.appendChild(
        el('p', 'tv-count', fill(R.count[S.round ? 0 : 1], { flights: count(T.forms.flights, list.length) }))
      );
      if (!list.length) {
        var clear = button(CL.btn + ' ' + CL.tonal, R.empty[2], 'filters-clear');
        clear.addEventListener('click', function () {
          go({ filters: start().filters }, { focus: 'filters' });
        });
        sc.appendChild(empty(R.empty, clear));
        return p.node;
      }
      var minP = lowest(all);
      var minD = all.reduce(function (a, f) {
        return Math.min(a, f.dur);
      }, Infinity);
      var best = bestOf(all);
      var box = el('div', 'tv-cards');
      list.forEach(function (f) {
        box.appendChild(flightCard(f, f.price === minP, f.dur === minD, f.id === best.id));
      });
      sc.appendChild(box);
      return p.node;
    }

    function flightCard(f, cheap, fast, best) {
      var R = T.results;
      var b = button('tv-flight', null, 'flight-' + f.id);
      var head = el('span', 'tv-fl-head');
      var logo = el('span', 'tv-logo', T.airlines[f.al][1]);
      logo.setAttribute('aria-hidden', 'true');
      logo.setAttribute('data-tone', AIR_TONES[f.al]);
      head.appendChild(logo);
      head.appendChild(el('span', 'tv-fl-name', T.airlines[f.al][0]));
      if (best) head.appendChild(el('span', 'tv-tag', R.tags[0]));
      if (cheap) {
        var c = el('span', 'tv-tag', R.tags[1]);
        c.setAttribute('data-tone', 'success');
        head.appendChild(c);
      }
      if (fast) {
        var q = el('span', 'tv-tag', R.tags[2]);
        q.setAttribute('data-tone', 'warning');
        head.appendChild(q);
      }
      b.appendChild(head);
      b.appendChild(timesRow(f, S.from, S.to));
      var foot = el('span', 'tv-fl-foot');
      var note = el('span', null, cheap ? say(R.left, 3) : R.bag);
      if (cheap) note.setAttribute('data-tone', 'warning');
      foot.appendChild(note);
      var price = holds('span', 'tv-price', money(f.price));
      price.appendChild(el('small', null, R.per));
      foot.appendChild(price);
      b.appendChild(foot);
      b.addEventListener('click', function () {
        push({ to: 'flight', id: f.id }, 'flight-' + f.id, function (s) {
          s.flight = f.id;
          s.fare = 0;
          s.seats = [];
        });
      });
      return b;
    }

    function timesRow(f, a, b) {
      var row = el('span', 'tv-times');
      var dep = el('span', 'tv-time');
      dep.appendChild(el('strong', null, clock(f.dep)));
      dep.appendChild(el('span', null, T.cities[a][1]));
      row.appendChild(dep);
      var path = el('span', 'tv-path');
      path.appendChild(el('span', null, dur(f.dur)));
      var line = el('span', 'tv-line');
      line.setAttribute('aria-hidden', 'true');
      line.appendChild(glyph('plane'));
      if (f.stops) {
        var dot = el('i');
        dot.style.insetInlineStart = '28%';
        line.appendChild(dot);
      }
      path.appendChild(line);
      path.appendChild(el('span', null, f.stops ? T.cities[f.via][1] : T.results.direct));
      row.appendChild(path);
      var arr = el('span', 'tv-time');
      var at = el('strong', null, clock(f.dep + f.dur));
      if (f.dep + f.dur >= 1440) {
        var sup = el('sup', null, '+' + ctx.num(1));
        sup.setAttribute('aria-label', T.results.nextDay);
        at.appendChild(sup);
      }
      arr.appendChild(at);
      arr.appendChild(el('span', null, T.cities[b][1]));
      row.appendChild(arr);
      return row;
    }

    function legBlock(title, f, a, b, day) {
      var D = T.detail;
      var box = el('div');
      box.appendChild(caption(title + ' · ' + dayText(day)));
      var ul = list();
      var stops = f.stops ? [a, f.via, b] : [a, b];
      var t = f.dep;
      for (var i = 0; i < stops.length - 1; i++) {
        var leg = el('div', 'tv-leg');
        leg.appendChild(el('b', null, clock(t)));
        leg.appendChild(el('i'));
        var s1 = el('span');
        s1.appendChild(el('strong', null, T.cities[stops[i]][3]));
        var c1 = el('span', null, city(stops[i]) + ' ');
        c1.appendChild(bdi(T.cities[stops[i]][1]));
        s1.appendChild(c1);
        leg.appendChild(s1);
        leg.appendChild(el('span'));
        var ln = el('i');
        ln.setAttribute('data-line', 'true');
        leg.appendChild(ln);
        var mid = el('span');
        mid.setAttribute('data-mid', 'true');
        var no = el('span', null, T.airlines[f.al][0] + ' · ' + dur(f.legs[i]) + ' · ');
        no.appendChild(bdi(T.airlines[f.al][1] + ' ' + (f.no + i)));
        no.appendChild(document.createTextNode(' · '));
        no.appendChild(bdi(f.plane));
        mid.appendChild(no);
        leg.appendChild(mid);
        t += f.legs[i];
        leg.appendChild(el('b', null, clock(t)));
        leg.appendChild(el('i'));
        var s2 = el('span');
        s2.style.paddingBlockEnd = '0';
        s2.appendChild(el('strong', null, T.cities[stops[i + 1]][3]));
        var c2 = el('span', null, city(stops[i + 1]) + ' ');
        c2.appendChild(bdi(T.cities[stops[i + 1]][1]));
        s2.appendChild(c2);
        leg.appendChild(s2);
        item(ul, leg);
        if (i === 0 && f.stops) {
          var lay = el('div', 'tv-layover');
          lay.appendChild(ctx.icon('clock'));
          lay.appendChild(el('span', null, fill(D.layover, { d: dur(f.stop), city: city(f.via) })));
          var li = item(ul, lay);
          li.style.paddingBlock = '4px 10px';
          t += f.stop;
        }
      }
      box.appendChild(ul);
      return box;
    }

    function flightPage(f) {
      var D = T.detail;
      var p = page('flight', { lead: [backKey(pop)], title: D.title, bar: true });
      var sc = p.scroll;
      var head = el('div', 'tv-head');
      head.appendChild(el('h2', null, route(S.from, S.to)));
      head.appendChild(el('span', null, fill(T.results.sub, { dates: datesText(), who: who() })));
      sc.appendChild(head);
      sc.appendChild(legBlock(D.legs[0], f, S.from, S.to, S.dep));
      if (S.round) {
        var back = {
          al: f.al,
          no: f.no + 1,
          dep: (f.dep + 600) % 1440 < 300 ? (f.dep + 960) % 1440 : (f.dep + 600) % 1440,
          dur: f.dur,
          stops: f.stops,
          via: f.via,
          stop: f.stop,
          legs: f.legs.slice().reverse(),
          plane: f.plane
        };
        sc.appendChild(legBlock(D.legs[1], back, S.to, S.from, S.ret));
      }
      sc.appendChild(caption(D.baggage));
      var bl = list();
      var cabinBag = el('div', CL.cell);
      cabinBag.appendChild(tile(glyph('bag'), 'info'));
      cabinBag.appendChild(cellMain(D.bags[0][0]));
      cabinBag.appendChild(el('span', CL.value, say(D.bags[0][1], 7)));
      item(bl, cabinBag);
      var checked = el('div', CL.cell);
      checked.appendChild(tile(glyph('suitcase'), S.fare ? 'success' : 'neutral'));
      checked.appendChild(cellMain(D.bags[1][0]));
      var bagText =
        S.fare === 0
          ? D.bags[1][1]
          : S.fare === 1
            ? say(D.bags[1][2], 23)
            : fill(D.bags[1][3], { c: ctx.num(2), n: ctx.num(23) });
      checked.appendChild(el('span', CL.value, bagText));
      item(bl, checked);
      sc.appendChild(bl);
      var cap = caption(D.fares, 'tv-fares-label');
      sc.appendChild(cap);
      var fl = list();
      var group = el('div');
      group.setAttribute('role', 'radiogroup');
      if (!quiet) group.setAttribute('aria-labelledby', 'tv-fares-label');
      var keys = D.fareList.map(function (fr, i) {
        var c = button(CL.cell + ' tv-radio-cell', null, 'fare-' + i);
        var dot = el('span', 'tv-radio');
        dot.setAttribute('aria-hidden', 'true');
        c.appendChild(dot);
        c.appendChild(cellMain(fr[0], say(fr[1], 23)));
        c.appendChild(holds('span', CL.value, i ? ctx.rich(D.add, { p: money(FARE_ADD[i]) }) : D.included));
        c.addEventListener('click', function () {
          pick(i);
        });
        item(fl, c);
        return c;
      });
      function pick(i, moved) {
        go({ fare: i }, moved ? { focus: 'fare-' + i } : {});
      }
      radios(keys, S.fare, pick, true);
      group.appendChild(fl);
      sc.appendChild(group);
      p.node.appendChild(
        bottomBar(
          fill(D.total, { who: count(T.forms.travOf, travellers()) }),
          money((f.price + FARE_ADD[S.fare]) * travellers()),
          D.cta,
          'to-seats',
          function () {
            push({ to: 'seats' }, 'to-seats');
          }
        )
      );
      return p.node;
    }

    function seatsPage(f) {
      var X = T.seats;
      var p = page('seats', {
        lead: [backKey(pop)],
        title: X.title,
        sub: T.airlines[f.al][1] + ' ' + f.no + ' · ' + route(S.from, S.to),
        bar: true
      });
      var sc = p.scroll;
      var N = travellers();
      var whoRow = el('div', 'tv-who');
      for (var i = 0; i < N; i++) {
        var chip = el('span', null, fill(X.who, { n: ctx.num(i + 1) }) + ' · ');
        if (S.seats[i]) chip.appendChild(bdi(S.seats[i]));
        else chip.appendChild(document.createTextNode(X.none));
        if (i === Math.min(S.seats.length, N - 1)) chip.setAttribute('aria-current', 'true');
        whoRow.appendChild(chip);
      }
      sc.appendChild(whoRow);
      var legend = el('div', 'tv-legend');
      legend.setAttribute('aria-hidden', 'true');
      ['free', 'taken', 'mine', 'extra'].forEach(function (k, i) {
        var s = el('span');
        var sw = el('i');
        sw.setAttribute('data-swatch', k);
        s.appendChild(sw);
        s.appendChild(document.createTextNode(X.legend[i]));
        legend.appendChild(s);
      });
      sc.appendChild(legend);
      var cabin = el('div', 'tv-cabin');
      cabin.setAttribute('role', 'group');
      cabin.setAttribute('aria-label', X.map);
      cabin.setAttribute('dir', 'ltr');
      cabin.appendChild(el('div', 'tv-front', X.front));
      var headRow = el('div', 'tv-seatrow tv-seatrow--head');
      headRow.setAttribute('aria-hidden', 'true');
      LETTERS.forEach(function (l, c) {
        if (c === 3) headRow.appendChild(el('span'));
        headRow.appendChild(el('span', null, l));
      });
      cabin.appendChild(headRow);
      for (var r = 1; r <= ROWS; r++) {
        if (r === EXIT_ROW) {
          var ex = el('div', 'tv-exit', X.exit);
          ex.setAttribute('dir', rtl ? 'rtl' : 'ltr');
          cabin.appendChild(ex);
        }
        var row = el('div', 'tv-seatrow');
        for (var c = 0; c < 6; c++) {
          if (c === 3) {
            var num = el('b', null, ctx.num(r));
            num.setAttribute('aria-hidden', 'true');
            row.appendChild(num);
          }
          row.appendChild(seatKey(seatOf(r, c)));
        }
        cabin.appendChild(row);
      }
      sc.appendChild(cabin);
      sc.appendChild(el('p', CL.foot, X.foot));
      var cost = seatCost();
      p.node.appendChild(
        bottomBar(
          X.cost,
          S.seats.length ? (cost ? money(cost) : X.gratis) : X.none,
          X.cta[S.seats.length ? 0 : 1],
          'to-pax',
          function () {
            push({ to: 'passenger' }, 'to-pax', function (s) {
              var n = s.adults + s.kids;
              while (s.pax.length < n) s.pax.push({ t: 0, first: '', last: '' });
              s.pax.length = n;
              s.tried = false;
            });
          }
        )
      );
      return p.node;
    }

    function seatKey(seat) {
      var X = T.seats;
      var mine = S.seats.indexOf(seat.id) !== -1;
      var b = button('tv-seat', null, 'seat-' + seat.id);
      b.textContent = mine ? seat.id : seat.id.slice(-1);
      var label =
        fill(X.seat, { s: seat.id }) +
        T.sep +
        (seat.taken ? X.taken : seat.extra ? fill(X.extra, { p: '+' + moneyText(seat.extra) }) : X.free);
      b.setAttribute('aria-label', label);
      if (seat.extra) b.setAttribute('data-extra', 'true');
      if (seat.taken) b.disabled = true;
      else b.setAttribute('aria-pressed', String(mine));
      if (fx.seat === seat.id) b.setAttribute('data-pop', 'true');
      b.addEventListener('click', function () {
        go(
          function (s) {
            var at = s.seats.indexOf(seat.id);
            var n = s.adults + s.kids;
            if (at !== -1) s.seats.splice(at, 1);
            else if (s.seats.length < n) s.seats.push(seat.id);
            else s.seats[n - 1] = seat.id;
          },
          { seat: seat.id }
        );
      });
      return b;
    }

    function problems() {
      var bad = [];
      S.pax.forEach(function (p, i) {
        if ((p.first || '').trim().length < 2) bad.push('p' + i + '-first');
        if ((p.last || '').trim().length < 2) bad.push('p' + i + '-last');
      });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((S.email || '').trim())) bad.push('email');
      if (!/^5\d{8}$/.test((S.phone || '').replace(/\s/g, ''))) bad.push('phone');
      return bad;
    }
    function inputCell(label, k, value, o) {
      var cell = el('label', CL.cell + ' tv-input-cell');
      cell.appendChild(el('span', 'tv-label', label));
      var input = key(el('input', 'tv-input'), k);
      input.type = o.type || 'text';
      input.value = value;
      if (o.placeholder) input.placeholder = o.placeholder;
      if (o.auto) input.autocomplete = o.auto;
      if (o.mode) input.setAttribute('inputmode', o.mode);
      if (o.dir) input.setAttribute('dir', o.dir);
      if (o.bad) {
        input.setAttribute('aria-invalid', 'true');
        if (!quiet) input.setAttribute('aria-describedby', 'tv-err-' + k);
        cell.setAttribute('data-bad', 'true');
      }
      input.addEventListener('input', function () {
        var v = input.value;
        if (S.tried) ctx.set(o.write(v));
        else ctx.keep(o.write(v));
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          o.enter();
        }
      });
      cell.appendChild(input);
      return cell;
    }
    function errorLine(text, k) {
      var e = el('p', CL.foot + ' tv-error', text);
      if (!quiet) e.id = 'tv-err-' + k;
      return e;
    }

    function passengerPage() {
      var P = T.passenger;
      var f = flight();
      var p = page('passenger', { lead: [backKey(pop)], title: P.title, bar: true });
      var sc = p.scroll;
      var bad = S.tried ? problems() : [];
      var fillRow = el('div', 'tv-fill');
      var fillKey = button(CL.btn + ' ' + CL.tonal, null, 'fill-me');
      fillKey.appendChild(ctx.icon('user'));
      fillKey.appendChild(el('span', null, P.fill));
      fillKey.addEventListener('click', function () {
        go(
          function (s) {
            s.pax[0].first = T.me.first;
            s.pax[0].last = T.me.last;
            s.email = T.me.email;
            s.phone = '512345678';
          },
          { focus: 'fill-me' }
        );
      });
      fillRow.appendChild(fillKey);
      sc.appendChild(fillRow);
      function next() {
        var list0 = problems();
        if (list0.length) go({ tried: true }, { focus: list0[0] });
        else openPay('flight', 'pax-next');
      }
      S.pax.forEach(function (px, i) {
        sc.appendChild(caption(fill(P.head, { n: ctx.num(i + 1), kind: P.kinds[i < S.adults ? 0 : 1] })));
        var seg = segmented(
          P.titles,
          px.t,
          'p' + i + '-t',
          P.titleLabel,
          function (j, moved) {
            go(
              function (s) {
                s.pax[i].t = j;
              },
              moved ? { focus: 'p' + i + '-t-' + j } : {}
            );
          },
          true
        );
        seg.classList.add('tv-seg');
        sc.appendChild(seg);
        var ul = list('ios-list--plain');
        [
          ['first', P.first, 'given-name'],
          ['last', P.last, 'family-name']
        ].forEach(function (fd) {
          var k = 'p' + i + '-' + fd[0];
          item(
            ul,
            inputCell(fd[1], k, px[fd[0]], {
              placeholder: P.hint,
              auto: i === 0 ? fd[2] : 'off',
              bad: bad.indexOf(k) !== -1,
              write: function (v) {
                return function (s) {
                  s.pax[i][fd[0]] = v;
                };
              },
              enter: next
            })
          );
        });
        sc.appendChild(ul);
        var badHere = bad.filter(function (k) {
          return k.indexOf('p' + i + '-') === 0;
        });
        if (badHere.length) {
          var err = errorLine(P.errors[0], badHere[0]);
          sc.appendChild(err);
          if (badHere.length > 1 && !quiet) {
            // Both fields point at the one line.
            after.push(function () {
              var other = p.node.querySelector('[data-k="' + badHere[1] + '"]');
              if (other) other.setAttribute('aria-describedby', 'tv-err-' + badHere[0]);
            });
          }
        }
      });
      sc.appendChild(caption(P.contact));
      var cl = list('ios-list--plain');
      item(
        cl,
        inputCell(P.email, 'email', S.email, {
          type: 'email',
          placeholder: 'name@example.com',
          auto: 'email',
          dir: 'ltr',
          bad: bad.indexOf('email') !== -1,
          write: function (v) {
            return function (s) {
              s.email = v;
            };
          },
          enter: next
        })
      );
      item(
        cl,
        inputCell(P.phone, 'phone', S.phone, {
          type: 'tel',
          placeholder: '5x xxx xxxx',
          auto: 'tel-national',
          mode: 'numeric',
          dir: 'ltr',
          bad: bad.indexOf('phone') !== -1,
          write: function (v) {
            return function (s) {
              s.phone = v;
            };
          },
          enter: next
        })
      );
      sc.appendChild(cl);
      if (bad.indexOf('email') !== -1) sc.appendChild(errorLine(P.errors[1], 'email'));
      if (bad.indexOf('phone') !== -1)
        sc.appendChild(errorLine(fill(P.errors[2], { n: ctx.num(9), d: ctx.num(5) }), 'phone'));
      sc.appendChild(el('p', CL.foot, P.foot));
      p.node.appendChild(
        bottomBar(
          fill(T.detail.total, { who: count(T.forms.travOf, travellers()) }),
          f ? money(flightTotal(f)) : '',
          P.cta,
          'pax-next',
          next
        )
      );
      return p.node;
    }
    function openPay(kind, k) {
      openSheet({ kind: 'pay' }, k, 'pay-go', function (s) {
        s.payFor = kind;
        s.paying = false;
        if (s.pay === 3) s.pay = 0;
      });
    }

    function qr(seed) {
      var N = 25;
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + N + ' ' + N);
      svg.setAttribute('shape-rendering', 'crispEdges');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', T.done.qrLabel);
      var h = hash(seed);
      function rnd() {
        h = (Math.imul(h, 1103515245) + 12345) >>> 0;
        return (h >>> 16) / 65536;
      }
      function finder(x, y) {
        var spots = [
          [0, 0],
          [N - 7, 0],
          [0, N - 7]
        ];
        for (var i = 0; i < 3; i++) {
          var dx = x - spots[i][0];
          var dy = y - spots[i][1];
          if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
            if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return 0;
            var ring = dx === 0 || dy === 0 || dx === 6 || dy === 6;
            var core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
            return ring || core ? 1 : 0;
          }
        }
        return -1;
      }
      for (var y = 0; y < N; y++)
        for (var x = 0; x < N; x++) {
          var f = finder(x, y);
          var dark = f === -1 ? (y === 6 || x === 6 ? (x + y) % 2 === 0 : rnd() < 0.48) : f === 1;
          if (!dark) continue;
          var r = document.createElementNS(NS, 'rect');
          r.setAttribute('x', String(x));
          r.setAttribute('y', String(y));
          r.setAttribute('width', '1');
          r.setAttribute('height', '1');
          r.setAttribute('fill', 'currentColor');
          svg.appendChild(r);
        }
      return svg;
    }
    function passRow(label, value, isLtr) {
      var s = el('span');
      s.appendChild(el('small', null, label));
      var b = el('b');
      if (isLtr) b.appendChild(bdi(value));
      else b.textContent = value;
      s.appendChild(b);
      return s;
    }
    function boardingPass(t, gate) {
      var O = T.done;
      var pass = el('section', 'tv-pass');
      if (!quiet) pass.setAttribute('aria-label', O.pass);
      var top = el('div', 'tv-pass-top');
      var al = el('span');
      al.appendChild(glyph('plane'));
      al.appendChild(el('span', null, T.airlines[t.al][0]));
      top.appendChild(al);
      var no = el('span');
      no.appendChild(bdi(T.airlines[t.al][1] + ' ' + t.no));
      top.appendChild(no);
      pass.appendChild(top);
      var r = el('div', 'tv-pass-route');
      var a = el('span');
      a.appendChild(el('b', null, T.cities[t.from][1]));
      a.appendChild(el('small', null, city(t.from)));
      r.appendChild(a);
      var mid = el('span', 'tv-path');
      mid.appendChild(el('span', null, dur(t.dur)));
      var line = el('span', 'tv-line');
      line.appendChild(glyph('plane'));
      mid.appendChild(line);
      r.appendChild(mid);
      var b = el('span');
      b.appendChild(el('b', null, T.cities[t.to][1]));
      b.appendChild(el('small', null, city(t.to)));
      r.appendChild(b);
      pass.appendChild(r);
      pass.appendChild(el('div', 'tv-pass-name', namesOf(t)[0]));
      var grid = el('div', 'tv-pass-grid');
      grid.appendChild(passRow(O.rows[1], shortDay(t.day)));
      grid.appendChild(passRow(O.rows[2], clock(t.dep - 40)));
      grid.appendChild(passRow(O.rows[3], gate || O.later, !!gate));
      grid.appendChild(passRow(O.rows[4], t.seats.length ? t.seats.join(T.sep) : T.trip.none, !!t.seats.length));
      grid.appendChild(passRow(O.rows[5], T.pax.cabins[t.cabin || 0]));
      grid.appendChild(passRow(O.ref, refOf(t.id), true));
      pass.appendChild(grid);
      pass.appendChild(el('div', 'tv-cut'));
      var code = el('div', 'tv-qr');
      code.appendChild(qr(refOf(t.id)));
      code.appendChild(el('span', null, O.qr[0]));
      pass.appendChild(code);
      return pass;
    }
    function walletKey(t) {
      var O = T.done;
      var inWallet = !!S.wallet[t.id];
      var w = button(CL.btn + ' ' + CL.wide + ' tv-wallet tv-gap', null, 'wallet');
      w.setAttribute('aria-pressed', String(inWallet));
      w.appendChild(inWallet ? ctx.icon('check') : glyph('wallet'));
      w.appendChild(el('span', null, O.wallet[inWallet ? 1 : 0]));
      w.addEventListener('click', function () {
        if (S.wallet[t.id]) return;
        go(
          function (s) {
            s.wallet[t.id] = true;
            banner(s, 'wallet');
          },
          { focus: 'wallet' }
        );
      });
      return w;
    }
    function voucher(t) {
      var O = T.done;
      var h = hotelOf(t.hotel);
      var pass = el('section', 'tv-pass');
      if (!quiet) pass.setAttribute('aria-label', O.voucher);
      var top = el('div', 'tv-pass-top');
      var al = el('span');
      al.appendChild(glyph('bed'));
      al.appendChild(el('span', null, O.voucher));
      top.appendChild(al);
      top.appendChild(el('span', null, count(T.forms.nights, t.back - t.day)));
      pass.appendChild(top);
      pass.appendChild(art(CITY_ART[h.city], 'tv-voucher-art'));
      pass.appendChild(el('div', 'tv-pass-name', hotelName(h)));
      var grid = el('div', 'tv-pass-grid');
      grid.appendChild(passRow(O.hotelRows[1], shortDay(t.day)));
      grid.appendChild(passRow(O.hotelRows[2], shortDay(t.back)));
      grid.appendChild(passRow(O.hotelRows[3], T.hotel.roomList[t.room][0]));
      grid.appendChild(passRow(O.hotelRows[0], T.me.first + ' ' + T.me.last));
      grid.appendChild(passRow(T.explore.who[1], count(T.forms.guests, t.guests)));
      grid.appendChild(passRow(O.ref, refOf(t.id), true));
      pass.appendChild(grid);
      pass.appendChild(el('div', 'tv-cut'));
      var code = el('div', 'tv-qr');
      code.appendChild(qr(refOf(t.id)));
      code.appendChild(el('span', null, O.qr[1]));
      pass.appendChild(code);
      return pass;
    }

    function donePage(t) {
      var O = T.done;
      var close = button(CL.pill, O.close, 'done-close');
      close.addEventListener('click', function () {
        go({ stack: [] }, { page: 'fade', focus: 'search-go' });
      });
      var p = page('done', { trail: [close], notabs: true });
      var sc = p.scroll;
      var head = el('div', 'tv-done');
      var mark = el('span', 'tv-mark');
      mark.setAttribute('aria-hidden', 'true');
      mark.appendChild(ctx.icon('check'));
      head.appendChild(mark);
      head.appendChild(el('h2', null, O.title));
      var sent = el('span', null, O.sent + ' ');
      sent.appendChild(bdi((S.email || '').trim() || T.me.email));
      head.appendChild(sent);
      var ref = el('span', 'tv-ref', O.ref);
      ref.appendChild(bdi(refOf(t.id)));
      head.appendChild(ref);
      sc.appendChild(head);
      if (t.kind === 'flight') {
        sc.appendChild(boardingPass(t));
        sc.appendChild(walletKey(t));
      } else sc.appendChild(voucher(t));
      var trips = button(CL.btn + ' ' + CL.wide + ' ' + CL.tonal, O.trips, 'done-trips');
      trips.addEventListener('click', function () {
        switchTab(1, 'trip-' + t.id, function (s) {
          s.tseg = 0;
          s.fresh = t.id;
        });
      });
      sc.appendChild(trips);
      return p.node;
    }

    function hotelsPage() {
      var X = T.hotels;
      var p = page('hotels', {
        lead: [backKey(pop)],
        title: fill(X.title, { city: city(S.city) }),
        sub: fill(X.sub, {
          dates: fill(T.range, { a: shortDay(S.dep), b: shortDay(S.ret) }),
          guests: count(T.forms.guests, travellers())
        })
      });
      var sc = p.scroll;
      var chips = el('div', 'tv-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', T.results.sortLabel);
      X.sorts.forEach(function (label, i) {
        var c = button('tv-chip', label, 'hsort-' + i);
        c.setAttribute('aria-pressed', String(S.hsort === i));
        c.addEventListener('click', function () {
          ctx.set({ hsort: i });
        });
        chips.appendChild(c);
      });
      sc.appendChild(chips);
      if (S.loading) {
        sc.appendChild(el('p', 'tv-count', T.results.loading));
        sc.appendChild(skeleton());
        return p.node;
      }
      var hs = HOTELS.filter(function (h) {
        return h.city === S.city;
      });
      hs.sort(function (a, b) {
        if (S.hsort === 1) return nightly(a) - nightly(b);
        if (S.hsort === 2) return b.rate - a.rate;
        return b.rate * 1000 - nightly(b) / 10 - (a.rate * 1000 - nightly(a) / 10);
      });
      sc.appendChild(el('p', 'tv-count', fill(X.count, { hotels: count(T.forms.hotels, hs.length) })));
      var box = el('div', 'tv-cards');
      hs.forEach(function (h) {
        box.appendChild(hotelCard(h));
      });
      sc.appendChild(box);
      return p.node;
    }
    function stars(n) {
      var s = el('span', 'tv-stars');
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', say(T.hotels.stars, n));
      for (var i = 0; i < n; i++) s.appendChild(glyph('star'));
      return s;
    }
    function score(h) {
      var s = el('span', 'tv-score');
      s.appendChild(el('b', null, ctx.num(h.rate, { minimumFractionDigits: 1 })));
      s.appendChild(el('strong', null, scoreWord(h.rate)));
      s.appendChild(el('span', null, count(T.forms.reviews, h.reviews)));
      return s;
    }
    function heartKey(h, k) {
      var on = !!S.fav[h.id];
      var b = round(
        glyph(on ? 'heartOn' : 'heart'),
        fill(T.hotels.fav[on ? 1 : 0], { name: hotelName(h) }),
        k,
        function () {
          toggleFav(h.id, k);
        }
      );
      b.classList.add('tv-heart');
      b.setAttribute('aria-pressed', String(on));
      if (fx.heart === h.id) b.setAttribute('data-pop', 'true');
      return b;
    }
    function hotelCard(h) {
      var X = T.hotels;
      var card = el('div', 'tv-hcard');
      var open = button('tv-hopen', null, 'hotel-' + h.id);
      open.appendChild(art(photos(h)[0]));
      var body = el('span', 'tv-hbody');
      body.appendChild(el('span', 'tv-hname', hotelName(h)));
      var meta = el('span', 'tv-hmeta');
      meta.appendChild(stars(h.stars));
      meta.appendChild(el('span', null, T.hotelNames[h.id - 1][1] + ' · ' + say(X.km, h.km)));
      body.appendChild(meta);
      body.appendChild(score(h));
      var price = el('span', 'tv-hprice');
      var pv = el('span', 'tv-price');
      if (DISCOUNT[h.city]) {
        var was = holds('s', null, money(h.price));
        was.setAttribute('aria-label', fill(X.was, { p: moneyText(h.price) }));
        pv.appendChild(was);
      }
      pv.append(money(nightly(h)));
      pv.appendChild(el('small', null, X.night));
      price.appendChild(pv);
      price.appendChild(
        holds(
          'span',
          null,
          ctx.rich(X.total, { p: money(hotelTotal(h, 0)), nights: count(T.forms.nightsOf, nights()) })
        )
      );
      body.appendChild(price);
      open.appendChild(body);
      open.addEventListener('click', function () {
        push({ to: 'hotel', id: h.id }, 'hotel-' + h.id, function (s) {
          s.hotel = h.id;
          s.photo = 0;
          s.room = -1;
        });
      });
      card.appendChild(open);
      card.appendChild(heartKey(h, 'fav-' + h.id));
      return card;
    }

    function hotelPage(h) {
      var X = T.hotel;
      var fav = heartKey(h, 'hotel-fav');
      var p = page('hotel', { lead: [backKey(pop)], title: hotelName(h), trail: [fav], bar: true });
      var sc = p.scroll;
      var pics = photos(h);
      var at = Math.max(0, Math.min(S.photo, pics.length - 1));
      var pager = el('div', 'tv-pager');
      pager.setAttribute('role', 'group');
      pager.setAttribute('aria-roledescription', 'carousel');
      pager.setAttribute('aria-label', X.photos);
      var pic = art(pics[at]);
      pic.removeAttribute('aria-hidden');
      pic.setAttribute('role', 'img');
      pic.setAttribute('aria-label', fill(X.photo, { n: ctx.num(at + 1), t: ctx.num(pics.length) }));
      if (fx.photo) pic.setAttribute('data-go', 'true');
      pager.appendChild(pic);
      function show(i) {
        var to = (i + pics.length) % pics.length;
        go({ photo: to }, { photo: true });
      }
      pager.appendChild(
        round(ctx.icon('chevron'), X.prev, 'photo-prev', function () {
          show(at - 1);
        })
      );
      pager.appendChild(
        round(ctx.icon('chevron'), X.next, 'photo-next', function () {
          show(at + 1);
        })
      );
      var counter = el('span', 'tv-counter', ctx.num(at + 1) + ' / ' + ctx.num(pics.length));
      counter.setAttribute('dir', 'ltr');
      counter.setAttribute('aria-hidden', 'true');
      pager.appendChild(counter);
      var dots = el('div', 'tv-dots');
      pics.forEach(function (x, i) {
        var d = button(null, null, 'photo-dot-' + i);
        d.setAttribute('aria-label', fill(X.photo, { n: ctx.num(i + 1), t: ctx.num(pics.length) }));
        d.setAttribute('aria-current', String(i === at));
        d.addEventListener('click', function () {
          if (i !== at) show(i);
        });
        dots.appendChild(d);
      });
      pager.appendChild(dots);
      var x0 = null;
      pager.addEventListener('pointerdown', function (e) {
        x0 = e.clientX;
      });
      pager.addEventListener('pointerup', function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) < 30) return;
        dragAt = Date.now();
        show(at + ((rtl ? dx > 0 : dx < 0) ? 1 : -1));
      });
      sc.appendChild(pager);
      var head = el('div', 'tv-head');
      head.appendChild(el('h2', null, hotelName(h)));
      var meta = el('span', 'tv-hmeta');
      meta.appendChild(stars(h.stars));
      meta.appendChild(el('span', null, T.hotelNames[h.id - 1][1] + T.sep + city(h.city)));
      head.appendChild(meta);
      head.appendChild(score(h));
      sc.appendChild(head);
      sc.appendChild(caption(X.about));
      sc.appendChild(el('p', 'tv-about', X.blurb));
      sc.appendChild(caption(X.amen));
      var am = el('div', 'tv-amen');
      h.amen.forEach(function (a) {
        var s = el('span');
        s.appendChild(glyph(AMEN_ICONS[a]));
        s.appendChild(el('span', null, X.amenities[a]));
        am.appendChild(s);
      });
      sc.appendChild(am);
      sc.appendChild(caption(X.rooms));
      var rl = list();
      X.roomList.forEach(function (r, i) {
        var c = el('div', CL.cell + ' tv-room');
        var m = cellMain(r[0], say(r[1], ROOM_SIZE[i]));
        ROOM_PERKS[i].forEach(function (k) {
          var perk = el('span', 'tv-perk', X.perks[k]);
          if (k === 2) perk.setAttribute('data-tone', 'neutral');
          m.appendChild(perk);
        });
        c.appendChild(m);
        var side = el('span', 'tv-room-side');
        var pr = holds('span', 'tv-price', money(five(nightly(h) * ROOM_FACTOR[i])));
        pr.appendChild(el('small', null, T.hotels.night));
        side.appendChild(pr);
        var on = S.room === i;
        var sel = button(CL.btn + ' ' + CL.tonal, null, 'room-' + i);
        sel.setAttribute('aria-pressed', String(on));
        sel.setAttribute('aria-label', fill(X.pickRoom, { room: r[0] }));
        if (on) sel.appendChild(ctx.icon('check'));
        sel.appendChild(el('span', null, on ? X.chosen : X.select));
        sel.addEventListener('click', function () {
          go({ room: on ? -1 : i }, { focus: 'room-' + i });
        });
        side.appendChild(sel);
        c.appendChild(side);
        item(rl, c);
      });
      sc.appendChild(rl);
      sc.appendChild(caption(X.map));
      var map = el('div', 'tv-map');
      map.setAttribute('aria-hidden', 'true');
      map.appendChild(el('i'));
      var pin = el('span', 'tv-pin');
      pin.appendChild(glyph('bed'));
      map.appendChild(pin);
      sc.appendChild(map);
      var mr = el('div', 'tv-map-row');
      mr.appendChild(el('span', null, T.hotelNames[h.id - 1][1] + T.sep + city(h.city) + T.sep + T.cities[h.city][2]));
      var copy = button(CL.btn + ' ' + CL.tonal, null, 'map-copy');
      copy.appendChild(glyph('copy'));
      copy.appendChild(el('span', null, X.copy));
      copy.addEventListener('click', function () {
        go(
          function (s) {
            banner(s, 'copied');
          },
          { focus: 'map-copy' }
        );
      });
      mr.appendChild(copy);
      sc.appendChild(mr);
      var chosen = S.room >= 0;
      p.node.appendChild(
        bottomBar(
          chosen ? fill(X.totalFor, { nights: count(T.forms.nightsOf, nights()) }) : X.pick,
          chosen ? money(hotelTotal(h, S.room)) : '',
          X.reserve,
          'reserve',
          function () {
            openPay('hotel', 'reserve');
          },
          !chosen
        )
      );
      return p.node;
    }

    // A trip's row actions (swipe on in the app shell; the keys trip-<id>-more and trip-<id>-act-N): an upcoming
    // trip checks in (when it is open) or is cancelled after an alert; a past one is booked again.
    function tripActions(t) {
      var X = T.trips;
      var rk = 'trip-' + t.id + '-more';
      if (t.status !== 'up')
        return [
          {
            label: X.swipe[2],
            icon: glyph('plane'),
            tone: 'primary',
            run: function () {
              bookAgain(t);
            }
          }
        ];
      var acts = [];
      if (t.kind === 'flight' && !t.checked && soon(t))
        acts.push({
          label: X.swipe[0],
          icon: glyph('plane'),
          tone: 'primary',
          run: function () {
            openCheckin(t, rk);
          }
        });
      acts.push({
        label: X.swipe[1],
        icon: ctx.icon('close'),
        tone: 'danger',
        run: function () {
          openAlert({ kind: 'cancel', id: t.id }, rk, 'cancel-no');
        }
      });
      return acts;
    }
    // Check-in, in two steps (a sheet): from the trip's page or its row.
    function openCheckin(t, k) {
      openSheet({ kind: 'checkin', id: t.id }, k, 'ci-who-0', function (s) {
        s.checkin = {
          step: 0,
          who: namesOf(t).map(function () {
            return true;
          }),
          agree: false,
          busy: false,
          tried: false
        };
      });
    }
    // The same trip again: Explore's search filled with it.
    function bookAgain(t) {
      switchTab(0, 'search-go', function (s) {
        if (t.kind === 'flight') {
          s.mode = 0;
          s.from = t.from;
          s.to = t.to;
        } else {
          s.mode = 1;
          s.city = hotelOf(t.hotel).city;
        }
      });
    }
    // Pulling Explore or Trips down (or its «Refresh» key) brings the trips and the fares up to date.
    function synced(s) {
      banner(s, 'synced');
    }

    function tripsPage() {
      var X = T.trips;
      var p = page('trips', { large: X.title, onRefresh: S.out ? null : synced });
      var sc = p.scroll;
      if (S.out) {
        var inKey = button(CL.btn, T.account.signIn[2], 'trips-signin');
        inKey.addEventListener('click', signIn);
        sc.appendChild(empty(X.out, inKey));
        return p.node;
      }
      var seg = segmented(X.segs, S.tseg, 'tseg', X.title, function (i) {
        ctx.set({ tseg: i });
      });
      sc.appendChild(seg);
      var shownTrips = S.trips.filter(function (t) {
        return S.tseg === 0 ? t.status === 'up' : t.status !== 'up';
      });
      if (S.tseg === 0)
        shownTrips.sort(function (a, b) {
          return a.day - b.day;
        });
      if (!shownTrips.length) {
        var exploreKey = null;
        if (S.tseg === 0) {
          exploreKey = button(CL.btn + ' ' + CL.tonal, X.explore, 'trips-explore');
          exploreKey.addEventListener('click', function () {
            switchTab(0, 'tab-0');
          });
        }
        sc.appendChild(empty(X.empty[S.tseg], exploreKey));
        return p.node;
      }
      var box = el('ul', 'tv-cards tv-trips');
      box.setAttribute('aria-label', X.segs[S.tseg]);
      shownTrips.forEach(function (t) {
        var b = button('tv-trip', null, 'trip-' + t.id);
        if (S.fresh === t.id && fx.page === 'tab') b.setAttribute('data-new', 'true');
        b.appendChild(art(tripArt(t)));
        var m = el('span', 'tv-trip-text');
        m.appendChild(el('strong', null, tripTitle(t)));
        m.appendChild(el('span', null, tripWhen(t)));
        var st = statusOf(t);
        var tag = el('span', 'tv-tag', X.status[st]);
        tag.setAttribute('data-tone', STATUS_TONES[st]);
        m.appendChild(tag);
        b.appendChild(m);
        b.appendChild(chev());
        b.addEventListener('click', function () {
          push({ to: 'trip', id: t.id }, 'trip-' + t.id);
        });
        box.appendChild(kit.swipeRow(b, { k: 'trip-' + t.id, title: tripTitle(t), actions: tripActions(t) }));
      });
      sc.appendChild(box);
      return p.node;
    }

    function countdown(t) {
      var X = T.trip;
      var box = el('div', 'tv-clock');
      box.appendChild(el('p', null, X.left[t.kind === 'flight' ? 0 : 1]));
      var units = el('div', 'tv-units');
      units.setAttribute('role', 'timer');
      var nodes = [];
      function parts(sec) {
        return [Math.floor(sec / 86400), Math.floor(sec / 3600) % 24, Math.floor(sec / 60) % 60, sec % 60];
      }
      var now = parts(secondsLeft(t));
      X.units.forEach(function (u, i) {
        var s = el('span');
        var b = el('b', null, two(now[i]));
        nodes.push(b);
        s.appendChild(b);
        s.appendChild(el('small', null, u));
        units.appendChild(s);
      });
      units.setAttribute('aria-label', X.left[t.kind === 'flight' ? 0 : 1] + ' ' + now.map(two).join(':'));
      box.appendChild(units);
      if (ctx.live && !quiet)
        after.push(function () {
          var timer = root.setInterval(function () {
            if (!units.isConnected) {
              root.clearInterval(timer);
              return;
            }
            var v = parts(secondsLeft(t));
            nodes.forEach(function (n, i) {
              n.textContent = two(v[i]);
            });
          }, 1000);
        });
      if (t.kind === 'flight') {
        if (t.checked) return box;
        var open = soon(t);
        box.appendChild(el('p', null, open ? X.open : say(X.later, 24)));
        var ck = button(CL.btn, X.checkin, 'trip-checkin');
        ck.disabled = !open;
        ck.setAttribute('aria-haspopup', 'dialog');
        ck.addEventListener('click', function () {
          openCheckin(t, 'trip-checkin');
        });
        box.appendChild(ck);
      }
      return box;
    }

    function tripPage(t) {
      var X = T.trip;
      var p = page('trip-' + t.id, { lead: [backKey(pop)], title: X.title });
      var sc = p.scroll;
      var hero = el('div', 'tv-hero');
      hero.appendChild(art(tripArt(t)));
      var st = statusOf(t);
      var tag = el('span', 'tv-tag', T.trips.status[st]);
      tag.setAttribute('data-tone', STATUS_TONES[st]);
      hero.appendChild(tag);
      hero.appendChild(el('h2', null, tripTitle(t)));
      hero.appendChild(el('span', null, tripWhen(t)));
      sc.appendChild(hero);
      if (t.status === 'up') sc.appendChild(countdown(t));
      if (t.status === 'cancel') sc.appendChild(el('p', 'tv-note', X.cancelled));
      if (t.kind === 'flight' && t.checked && t.status === 'up') {
        sc.appendChild(boardingPass(t, X.gate));
        sc.appendChild(walletKey(t));
      }
      var info = list();
      function row(label, value, isLtr) {
        var c = el('div', CL.cell);
        c.appendChild(cellMain(label));
        var v = el('span', CL.value);
        if (isLtr) v.appendChild(bdi(value));
        else v.append(value);
        c.appendChild(v);
        item(info, c);
      }
      if (t.kind === 'flight') {
        row(X.rows[0], T.airlines[t.al][1] + ' ' + t.no, true);
        row(X.rows[1], t.past !== undefined ? pastDay(t) : dayText(t.day));
        row(X.rows[2], clock(t.dep));
        row(X.rows[3], t.seats.length ? t.seats.join(T.sep) : X.none, !!t.seats.length);
        row(X.rows[4], T.pax.cabins[t.cabin || 0]);
        row(X.rows[5], namesOf(t).join(T.sep));
      } else {
        var h = hotelOf(t.hotel);
        row(X.hotelRows[0], hotelName(h));
        if (t.past === undefined) {
          row(X.hotelRows[1], dayText(t.day));
          row(X.hotelRows[2], dayText(t.back));
        }
        row(X.hotelRows[3], T.hotel.roomList[t.room][0]);
        row(X.hotelRows[4], count(T.forms.guests, t.guests));
      }
      row(X.rows[6], money(t.price));
      row(T.done.ref, refOf(t.id), true);
      sc.appendChild(info);
      if (t.status === 'up') {
        var cl = list();
        var cancel = button(CL.cell + ' tv-danger', X.cancel, 'trip-cancel');
        cancel.setAttribute('aria-haspopup', 'dialog');
        cancel.addEventListener('click', function () {
          openAlert({ kind: 'cancel', id: t.id }, 'trip-cancel', 'cancel-no');
        });
        item(cl, cancel);
        sc.appendChild(cl);
      } else {
        var again = button(CL.btn + ' ' + CL.wide + ' ' + CL.tonal, X.again, 'trip-again');
        again.addEventListener('click', function () {
          bookAgain(t);
        });
        sc.appendChild(again);
      }
      return p.node;
    }

    function savedPage() {
      var X = T.saved;
      var p = page('saved', { large: X.title });
      var sc = p.scroll;
      sc.appendChild(
        segmented(X.segs, S.sseg, 'sseg', X.title, function (i) {
          ctx.set({ sseg: i });
        })
      );
      if (S.sseg === 0) {
        var favs = HOTELS.filter(function (h) {
          return S.fav[h.id];
        });
        if (!favs.length) {
          sc.appendChild(empty(X.empty[0]));
          return p.node;
        }
        var ul = list();
        favs.forEach(function (h) {
          var c = el('div', CL.cell + ' tv-saved');
          var open = button('tv-cell-key', null, 'saved-' + h.id);
          open.appendChild(art(photos(h)[0], 'tv-thumb'));
          var m = el('span', CL.main);
          m.appendChild(el('span', null, hotelName(h)));
          m.appendChild(
            el(
              'span',
              CL.sub,
              city(h.city) + ' · ' + ctx.num(h.rate, { minimumFractionDigits: 1 }) + ' ' + scoreWord(h.rate)
            )
          );
          var sub = holds('span', CL.sub, money(nightly(h)));
          sub.append(' ' + T.hotels.night);
          m.appendChild(sub);
          open.appendChild(m);
          open.addEventListener('click', function () {
            push({ to: 'hotel', id: h.id }, 'saved-' + h.id, function (s) {
              s.hotel = h.id;
              s.photo = 0;
              s.room = -1;
              s.city = h.city;
            });
          });
          c.appendChild(open);
          c.appendChild(heartKey(h, 'unfav-' + h.id));
          item(ul, c);
        });
        sc.appendChild(ul);
        return p.node;
      }
      if (!S.watch.length) {
        sc.appendChild(empty(X.empty[1]));
        return p.node;
      }
      var wl = list();
      S.watch.forEach(function (w, i) {
        var low = cheapest(w.from, w.to, S.dep);
        var drop = S.drop[routeKey(w.from, w.to)];
        var c = switchCell(
          w.on,
          route(w.from, w.to),
          ctx.rich(X.now, { p: money(low) }),
          'watch-' + i,
          glyph('plane'),
          'info',
          function () {
            toggleWatch(w.from, w.to);
          }
        );
        if (drop) {
          var tag = holds('span', 'tv-tag tv-drop', ctx.rich(X.dropped, { p: money(drop) }));
          tag.setAttribute('data-tone', 'success');
          c.querySelector('.' + CL.main).appendChild(tag);
        }
        c.querySelector('.app-switch').setAttribute('aria-label', fill(X.watch, { route: route(w.from, w.to) }));
        c.querySelector('.app-switch').removeAttribute('aria-labelledby');
        item(wl, c);
      });
      sc.appendChild(wl);
      return p.node;
    }

    function signIn() {
      go(
        function (s) {
          s.out = false;
          banner(s, 'in');
        },
        { focus: S.tab === 1 ? 'tseg-0' : 'pref-cur' }
      );
    }

    function accountPage() {
      var A = T.account;
      var P = S.prefs;
      var p = page('account', { large: A.title });
      var sc = p.scroll;
      if (S.out) {
        var box = el('div', 'tv-signin');
        box.appendChild(el('strong', null, A.signIn[0]));
        box.appendChild(el('span', null, A.signIn[1]));
        var inKey = button(CL.btn, A.signIn[2], 'sign-in');
        inKey.addEventListener('click', signIn);
        box.appendChild(inKey);
        sc.appendChild(box);
      } else {
        var pl = list();
        var prof = el('div', CL.cell + ' tv-profile');
        var av = el('span', 'tv-avatar', myInitial());
        av.setAttribute('aria-hidden', 'true');
        prof.appendChild(av);
        var pm = el('span', CL.main);
        pm.appendChild(el('strong', null, T.me.first + ' ' + T.me.last));
        var mail = el('span', CL.sub);
        mail.appendChild(bdi(T.me.email));
        pm.appendChild(mail);
        pm.appendChild(el('span', 'tv-tag', fill(A.member, { pts: count(T.forms.points, 12400) })));
        prof.appendChild(pm);
        item(pl, prof);
        sc.appendChild(pl);
      }
      sc.appendChild(caption(A.groups[0]));
      var gl = list();
      var cur = button(CL.cell, null, 'pref-cur');
      cur.appendChild(tile(glyph('coins'), 'success'));
      cur.appendChild(cellMain(A.rows[0]));
      var cv = el('span', CL.value);
      cv.appendChild(bdi(CUR[P.cur]));
      cur.appendChild(cv);
      cur.appendChild(chev());
      cur.addEventListener('click', function () {
        push({ to: 'currency' }, 'pref-cur');
      });
      item(gl, cur);
      var lang = button(CL.cell, null, 'pref-lang');
      lang.appendChild(tile(glyph('globe'), 'info'));
      lang.appendChild(cellMain(A.rows[1]));
      lang.appendChild(el('span', CL.value, A.langs[P.lang]));
      lang.appendChild(chev());
      lang.addEventListener('click', function () {
        push({ to: 'lang' }, 'pref-lang');
      });
      item(gl, lang);
      sc.appendChild(gl);
      sc.appendChild(caption(A.groups[1]));
      var nl = list();
      function flip(name) {
        return function () {
          go(function (st) {
            st.prefs[name] = !st.prefs[name];
          });
        };
      }
      item(nl, switchCell(P.drops, A.rows[2], A.subs[0], 'pref-drops', glyph('tag'), 'danger', flip('drops')));
      item(nl, switchCell(P.updates, A.rows[3], A.subs[1], 'pref-updates', glyph('plane'), 'info', flip('updates')));
      item(nl, switchCell(P.offers, A.rows[4], A.subs[2], 'pref-offers', ctx.icon('bell'), 'warning', flip('offers')));
      sc.appendChild(nl);
      if (!S.out) {
        var ol = list();
        var out = button(CL.cell + ' tv-danger', A.out, 'sign-out');
        out.setAttribute('aria-haspopup', 'dialog');
        out.addEventListener('click', function () {
          openAlert({ kind: 'signout' }, 'sign-out', 'out-cancel');
        });
        item(ol, out);
        sc.appendChild(ol);
      }
      sc.appendChild(el('p', 'tv-version', say(A.version, 3.2)));
      return p.node;
    }

    function choicePage(name, title, labels, current, prefix, foot, onPick, codes) {
      var p = page(name, { lead: [backKey(pop)], title: title, titleId: 'tv-' + name + '-title' });
      var sc = p.scroll;
      var group = el('div', 'tv-gap-top');
      group.setAttribute('role', 'radiogroup');
      if (!quiet) group.setAttribute('aria-labelledby', 'tv-' + name + '-title');
      var ul = list('ios-list--plain');
      var keys = labels.map(function (l, i) {
        var c = button(CL.cell, null, prefix + '-' + i);
        c.appendChild(cellMain(l, codes ? codes[i] : null));
        if (current === i) {
          var tick = el('span', 'tv-check');
          tick.setAttribute('aria-hidden', 'true');
          tick.appendChild(ctx.icon('check'));
          c.appendChild(tick);
        }
        c.addEventListener('click', function () {
          pick(i);
        });
        item(ul, c);
        return c;
      });
      function pick(i, moved) {
        go(
          function (st) {
            onPick(st, i);
          },
          moved ? { focus: prefix + '-' + i } : {}
        );
      }
      radios(keys, current, pick, true);
      group.appendChild(ul);
      sc.appendChild(group);
      sc.appendChild(el('p', CL.foot, foot));
      return p.node;
    }

    /* ---------- the sheets ---------- */

    // A sheet: on iOS this example's own (full where the sheet asks for it or the shell's sheets are full, a card), on
    // Material the kit's bottom sheet (its handle, its scrim; o.trail in its head). → { box: what goes on the screen,
    // sheet: the sheet itself (a foot goes at its end), body }
    function sheetBox(title, o) {
      o = o || {};
      var full = !!o.full || shell.sheet === 'full';
      var scrollName = 'sheet-' + (S.sheet && S.sheet.kind);
      if (md) {
        var fields = el('div', 'tv-sheet-fields');
        var overlay = kit.sheet(fields, {
          title: title,
          k: 'tv-sheet',
          kind: full ? 'full' : shell.sheet,
          closeK: o.closeKey || 'sheet-close',
          closeLabel: T.close,
          trail: o.trail ? [o.trail] : null,
          onClose: closeSheet
        });
        overlay.querySelector('.md-sheet-body').setAttribute('data-scroll', scrollName);
        if (fx.sheet)
          Array.prototype.forEach.call(overlay.children, function (n) {
            n.setAttribute('data-enter', 'true');
          });
        return { box: overlay, sheet: overlay.querySelector('.md-sheet'), body: fields };
      }
      var box = el('div', 'ios-sheet' + (full ? ' ios-sheet--full' : shell.sheet === 'card' ? ' app-sheet--card' : ''));
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'tv-sheet-title');
      if (fx.sheet) box.setAttribute('data-enter', 'true');
      var grab = el('div', 'ios-grabber');
      grab.setAttribute('aria-hidden', 'true');
      box.appendChild(grab);
      var head = el('div', 'ios-sheet-head');
      head.appendChild(round(ctx.icon('close'), T.close, o.closeKey || 'sheet-close', closeSheet));
      var h = el('h3', null, title);
      h.id = 'tv-sheet-title';
      head.appendChild(h);
      if (o.trail) head.appendChild(o.trail);
      else {
        var spacer = el('span');
        spacer.style.inlineSize = '40px';
        spacer.style.flex = 'none';
        head.appendChild(spacer);
      }
      box.appendChild(head);
      var body = el('div', 'ios-sheet-body');
      body.setAttribute('data-scroll', scrollName);
      box.appendChild(body);
      return { box: box, sheet: box, body: body };
    }

    function placeSheet() {
      var X = T.place;
      var field = S.sheet.field;
      var sh = sheetBox(X.titles[field === 'from' ? 0 : field === 'to' ? 1 : 2], { full: true });
      var search = el('label', CL.search + ' tv-sheet-search');
      search.appendChild(ctx.icon('search'));
      var q = key(el('input'), 'place-q');
      q.type = 'search';
      q.value = S.q;
      q.placeholder = X.search;
      q.setAttribute('aria-label', X.search);
      q.addEventListener('input', function () {
        var v = q.value;
        ctx.set({ q: v });
      });
      search.appendChild(q);
      sh.body.appendChild(search);
      var term = S.q.trim().toLowerCase();
      var current = field === 'from' ? S.from : field === 'to' ? S.to : S.city;
      var found = T.cities
        .map(function (c, i) {
          return i;
        })
        .filter(function (i) {
          var c = T.cities[i];
          return !term || (c[0] + ' ' + c[1] + ' ' + c[2] + ' ' + c[3]).toLowerCase().indexOf(term) !== -1;
        });
      if (!found.length) {
        sh.body.appendChild(empty(X.none));
        return sh.box;
      }
      var ul = list('ios-list--plain');
      found.forEach(function (i) {
        var c = button(CL.cell, null, 'place-' + i);
        c.appendChild(tile(glyph(field === 'city' ? 'bed' : 'plane'), i === current ? null : 'neutral'));
        var m = cellMain(T.cities[i][0], T.cities[i][3] + T.sep + T.cities[i][2]);
        c.appendChild(m);
        var code = el('span', CL.value);
        code.appendChild(bdi(T.cities[i][1]));
        c.appendChild(code);
        if (i === current) c.setAttribute('aria-current', 'true');
        c.addEventListener('click', function () {
          go(
            function (s) {
              // The same city on both ends: the two swap.
              if (field === 'city') s.city = i;
              else if (field === 'from') {
                if (i === s.to) s.to = s.from;
                s.from = i;
              } else {
                if (i === s.from) s.from = s.to;
                s.to = i;
              }
              s.page = 0;
              s.sheet = null;
            },
            { focus: 'field-' + field, swap: false }
          );
        });
        item(ul, c);
      });
      sh.body.appendChild(ul);
      return sh.box;
    }

    function datesSheet() {
      var X = T.dates;
      var D = S.draft;
      var hotel = S.mode === 1;
      var labels = T.explore.dates[S.mode];
      var trail = button(CL.btn + ' ' + CL.text, X.reset, 'dates-reset');
      trail.addEventListener('click', function () {
        go(
          function (s) {
            s.draft.a = null;
            s.draft.b = null;
          },
          { focus: 'dates-reset' }
        );
      });
      var sh = sheetBox(X.title, { full: true, trail: trail });
      var body = sh.body;
      if (!hotel)
        body.appendChild(
          segmented(
            X.types,
            D.round ? 0 : 1,
            'trip-type',
            X.typesLabel,
            function (i, moved) {
              go(
                function (s) {
                  s.draft.round = i === 0;
                  if (!s.draft.round) s.draft.b = null;
                },
                moved ? { focus: 'trip-type-' + i } : {}
              );
            },
            true
          )
        );
      var ends = el('div', 'tv-ends');
      ends.setAttribute('aria-live', 'polite');
      var picking = D.a === null || (D.round && D.b === null) ? (D.a === null ? 0 : 1) : -1;
      [0, 1].forEach(function (i) {
        if (i === 1 && !D.round) return;
        var s = el('span');
        if (picking === i) s.setAttribute('data-on', 'true');
        s.appendChild(el('small', null, labels[i]));
        var v = i === 0 ? D.a : D.b;
        s.appendChild(el('b', null, v === null ? X.empty : dayText(v)));
        ends.appendChild(s);
      });
      if (!D.round) ends.style.gridTemplateColumns = 'minmax(0, 1fr)';
      body.appendChild(ends);
      var week = el('div', 'tv-week');
      week.setAttribute('aria-hidden', 'true');
      T.wk.forEach(function (w) {
        week.appendChild(el('span', null, w));
      });
      body.appendChild(week);
      // Prices under the days (flights only): the lowest of each month is marked.
      var prices = [];
      for (var d = 0; d < 62; d++) prices.push(hotel ? 0 : cheapest(S.from, S.to, d) * CABIN[S.cabin]);
      var focusDay = D.f;
      [0, 1].forEach(function (m) {
        var first = m ? 31 : 0;
        var len = 31;
        body.appendChild(
          el(
            'div',
            'tv-month',
            fill(T.monthYear, { m: T.monthNames[m], y: ctx.num(m ? 2027 : 2026, { useGrouping: false }) })
          )
        );
        var grid = el('div', 'tv-grid');
        var monthLow = Infinity;
        for (var i = 0; i < len; i++) monthLow = Math.min(monthLow, prices[first + i]);
        for (var g = 0; g < weekday(first); g++) grid.appendChild(el('span'));
        for (var j = 0; j < len; j++) {
          grid.appendChild(
            dayKey(first + j, j + 1, m, prices[first + j], prices[first + j] === monthLow && !hotel, focusDay)
          );
        }
        body.appendChild(grid);
      });
      if (!hotel) body.appendChild(el('p', 'tv-hint', X.hint));
      var ready = D.a !== null && (!D.round || D.b !== null);
      var foot = el('div', 'tv-sheet-foot');
      var apply = button(
        CL.btn + ' ' + CL.wide,
        ready && D.round ? fill(X.applyN, { nights: count(T.forms.nights, D.b - D.a) }) : X.apply,
        'dates-apply'
      );
      apply.style.marginInline = '0';
      apply.style.inlineSize = '100%';
      apply.disabled = !ready;
      apply.addEventListener('click', function () {
        go(
          function (s) {
            s.dep = s.draft.a;
            if (s.draft.b !== null) s.ret = s.draft.b;
            else if (s.ret <= s.dep) s.ret = Math.min(61, s.dep + 3);
            if (!hotel) s.round = s.draft.round;
            if (s.ret <= s.dep) s.ret = Math.min(61, s.dep + 1);
            s.sheet = null;
            s.draft = null;
          },
          { focus: S.ret0 }
        );
      });
      foot.appendChild(apply);
      sh.sheet.appendChild(foot);
      foot.style.paddingBlockEnd = 'calc(var(--dv-bottom) + 6px)';
      body.style.paddingBlockEnd = '8px';
      return sh.box;
    }
    function dayKey(d, n, m, price, cheap, focusDay) {
      var D = S.draft;
      var b = button('tv-day', null, 'day-' + d);
      var start = D.a === d;
      var end = D.b === d;
      var inside = D.a !== null && D.b !== null && d >= D.a && d <= D.b && D.b !== D.a;
      b.appendChild(el('b', null, ctx.num(n)));
      if (price) b.appendChild(el('small', null, ctx.num(five(price))));
      if (cheap) b.setAttribute('data-cheap', 'true');
      if (inside) {
        b.setAttribute('data-in', 'true');
        if (start) b.setAttribute('data-edge', 'a');
        if (end) b.setAttribute('data-edge', 'b');
      }
      b.setAttribute('aria-pressed', String(start || end));
      if (fx.day === d) b.setAttribute('data-new', 'true');
      var label = dayText(d) + (price ? T.sep + moneyText(five(price)) : '') + (cheap ? T.sep + T.dates.cheap : '');
      b.setAttribute('aria-label', label);
      b.tabIndex = d === focusDay ? 0 : -1;
      b.addEventListener('click', function () {
        go(
          function (s) {
            var x = s.draft;
            if (!x.round) {
              x.a = d;
              x.b = null;
            } else if (x.a === null || x.b !== null || d <= x.a) {
              x.a = d;
              x.b = null;
            } else x.b = d;
            x.f = d;
          },
          { day: d }
        );
      });
      b.addEventListener('keydown', function (e) {
        var by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
        if (!by) return;
        e.preventDefault();
        var to = Math.max(0, Math.min(61, d + by));
        go(
          function (s) {
            s.draft.f = to;
          },
          { focus: 'day-' + to }
        );
      });
      return b;
    }

    function paxSheet() {
      var X = T.pax;
      var D = S.draft;
      var hotel = S.mode === 1;
      var sh = sheetBox(X.title[S.mode]);
      var ul = list();
      var total = D.adults + D.kids;
      var rows = hotel ? ['adults', 'kids', 'rooms'] : ['adults', 'kids'];
      rows.forEach(function (name, i) {
        var c = el('div', CL.cell);
        var sub =
          i === 0
            ? say(X.subs[0], 12)
            : i === 1
              ? fill(X.subs[1], { a: ctx.num(2), b: ctx.num(11) })
              : say(X.subs[2], 4);
        c.appendChild(cellMain(X.rows[i], sub, 'tv-pax-' + name));
        var step = el('div', 'tv-step');
        step.setAttribute('role', 'group');
        if (!quiet) step.setAttribute('aria-labelledby', 'tv-pax-' + name);
        var v = D[name];
        var min = name === 'kids' ? 0 : 1;
        var max = name === 'rooms' ? Math.max(1, D.adults) : 9;
        var minus = button(null, '−', name + '-minus');
        minus.setAttribute('aria-label', fill(X.less, { x: X.names[i] }));
        minus.disabled = v <= min;
        var out = el('output', null, ctx.num(v));
        out.setAttribute('aria-live', 'polite');
        if (fx.step === name) out.setAttribute('data-new', 'true');
        var plus = button(null, '+', name + '-plus');
        plus.setAttribute('aria-label', fill(X.more, { x: X.names[i] }));
        plus.disabled = v >= max || (name !== 'rooms' && total >= 9);
        function bump(by) {
          return function () {
            go(
              function (s) {
                s.draft[name] = Math.max(min, Math.min(max, s.draft[name] + by));
                if (s.draft.rooms > s.draft.adults) s.draft.rooms = s.draft.adults;
              },
              {
                step: name,
                focus:
                  by < 0 && v - 1 <= min
                    ? name + '-plus'
                    : by > 0 && (v + 1 >= max || (name !== 'rooms' && total + 1 >= 9))
                      ? name + '-minus'
                      : name + (by < 0 ? '-minus' : '-plus')
              }
            );
          };
        }
        minus.addEventListener('click', bump(-1));
        plus.addEventListener('click', bump(1));
        step.appendChild(minus);
        step.appendChild(out);
        step.appendChild(plus);
        c.appendChild(step);
        item(ul, c);
      });
      sh.body.appendChild(ul);
      if (!hotel) {
        sh.body.appendChild(caption(X.cabin, 'tv-cabin-label'));
        sh.body.appendChild(
          segmented(
            X.cabins,
            D.cabin,
            'cabin',
            X.cabin,
            function (i, moved) {
              go(
                function (s) {
                  s.draft.cabin = i;
                },
                moved ? { focus: 'cabin-' + i } : {}
              );
            },
            true
          )
        );
      }
      sh.body.appendChild(el('p', CL.foot, say(X.max, 9)));
      var done = button(CL.btn + ' ' + CL.wide, X.apply, 'pax-done');
      done.addEventListener('click', function () {
        go(
          function (s) {
            s.adults = s.draft.adults;
            s.kids = s.draft.kids;
            s.rooms = s.draft.rooms;
            s.cabin = s.draft.cabin;
            s.sheet = null;
            s.draft = null;
          },
          { focus: S.ret0 }
        );
      });
      done.style.marginBlockStart = '18px';
      sh.body.appendChild(done);
      return sh.box;
    }

    function filtersSheet() {
      var X = T.filters;
      var D = S.draft;
      var reset = button(CL.btn + ' ' + CL.text, X.reset, 'filters-reset');
      reset.addEventListener('click', function () {
        go(
          function (s) {
            s.draft = start().filters;
          },
          { focus: 'filters-reset' }
        );
      });
      var sh = sheetBox(X.title, { full: true, trail: reset, closeKey: 'filters-close' });
      var body = sh.body;
      var all = flights();
      function checkCell(label, sub, on, k, onFlip, icon) {
        var c = button(CL.cell, null, k);
        c.setAttribute('role', 'checkbox');
        c.setAttribute('aria-checked', String(on));
        if (icon) c.appendChild(icon);
        c.appendChild(cellMain(label, sub));
        var box = el('span', 'tv-box');
        if (on) box.appendChild(ctx.icon('check'));
        c.appendChild(box);
        c.addEventListener('click', onFlip);
        return c;
      }
      body.appendChild(caption(X.stops));
      var sl = list('ios-list--plain');
      X.stopOpts.forEach(function (label, i) {
        var low = lowest(
          all.filter(function (f) {
            return f.stops === i;
          })
        );
        item(
          sl,
          checkCell(
            label,
            isFinite(low) ? ctx.rich(X.from, { p: money(low) }) : null,
            D.stops[i],
            'stop-' + i,
            function () {
              go(function (s) {
                s.draft.stops[i] = !s.draft.stops[i];
              });
            }
          )
        );
      });
      body.appendChild(sl);
      body.appendChild(caption(X.airlines));
      var al = list();
      T.airlines.forEach(function (a, i) {
        var low = lowest(
          all.filter(function (f) {
            return f.al === i;
          })
        );
        var logo = el('span', 'tv-logo', a[1]);
        logo.setAttribute('aria-hidden', 'true');
        logo.setAttribute('data-tone', AIR_TONES[i]);
        item(
          al,
          checkCell(
            a[0],
            ctx.rich(X.from, { p: money(low) }),
            D.air[i],
            'air-' + i,
            function () {
              go(function (s) {
                s.draft.air[i] = !s.draft.air[i];
              });
            },
            logo
          )
        );
      });
      body.appendChild(al);
      body.appendChild(caption(X.times, 'tv-times-label'));
      var chips = el('div', 'tv-time-chips');
      chips.setAttribute('role', 'group');
      if (!quiet) chips.setAttribute('aria-labelledby', 'tv-times-label');
      X.timeOpts.forEach(function (label, i) {
        var b = button(null, null, 'time-' + i);
        b.setAttribute('aria-pressed', String(D.times[i]));
        b.appendChild(el('b', null, label));
        var r = el(
          'small',
          null,
          two(i * 6) + ':' + two(0) + ' – ' + two(i * 6 + 6 === 24 ? 0 : i * 6 + 6) + ':' + two(0)
        );
        r.setAttribute('dir', 'ltr');
        b.appendChild(r);
        b.addEventListener('click', function () {
          go(function (s) {
            s.draft.times[i] = !s.draft.times[i];
          });
        });
        chips.appendChild(b);
      });
      body.appendChild(chips);
      var n = shown(all, D).length;
      var foot = el('div', 'tv-sheet-foot');
      var apply = button(
        CL.btn + ' ' + CL.wide,
        n ? fill(X.show, { flights: count(T.forms.flightsOf, n) }) : X.none,
        'filters-apply'
      );
      apply.style.marginInline = '0';
      apply.style.inlineSize = '100%';
      apply.disabled = !n;
      apply.addEventListener('click', function () {
        go(
          function (s) {
            s.filters = s.draft;
            s.draft = null;
            s.sheet = null;
          },
          { focus: 'filters' }
        );
      });
      foot.appendChild(apply);
      foot.style.paddingBlockEnd = 'calc(var(--dv-bottom) + 6px)';
      body.style.paddingBlockEnd = '8px';
      sh.sheet.appendChild(foot);
      return sh.box;
    }

    function paySheet() {
      var X = T.pay;
      var hotelPay = S.payFor === 'hotel';
      var f = hotelPay ? null : flight();
      var h = hotelPay ? hotelOf(S.hotel) : null;
      if (!hotelPay && !f) return null;
      var total = hotelPay ? hotelTotal(h, Math.max(0, S.room)) : flightTotal(f);
      var sh = sheetBox(X.title);
      var body = sh.body;
      body.appendChild(caption(X.method, 'tv-pay-label'));
      var group = el('div');
      group.setAttribute('role', 'radiogroup');
      if (!quiet) group.setAttribute('aria-labelledby', 'tv-pay-label');
      var ul = list();
      var icons = [glyph('ticket'), glyph('wallet'), glyph('coins'), glyph('star')];
      var tones = ['primary', null, 'secondary', 'warning'];
      var keys = X.methods.map(function (m, i) {
        var c = button(CL.cell + ' tv-radio-cell', null, 'pay-' + i);
        var dot = el('span', 'tv-radio');
        dot.setAttribute('aria-hidden', 'true');
        c.appendChild(dot);
        var t = tile(icons[i], tones[i]);
        if (i === 1) t.setAttribute('data-tone', 'neutral');
        c.appendChild(t);
        var name = i === 2 ? say(m[0], 4) : m[0];
        var sub =
          i === 0
            ? fill(m[1], { n: ctx.num(4242, { useGrouping: false }) })
            : i === 2
              ? ctx.rich(m[1], { p: money(five(total / 4)) })
              : i === 3
                ? fill(m[1], { pts: count(T.forms.points, 12400) })
                : m[1];
        c.appendChild(cellMain(name, sub));
        if (i === 3) c.setAttribute('aria-disabled', 'true');
        c.addEventListener('click', function () {
          if (i !== 3) pick(i);
        });
        item(ul, c);
        return c;
      });
      function pick(i, moved) {
        go({ pay: i }, moved ? { focus: 'pay-' + i } : {});
      }
      radios(keys, S.pay, pick, true);
      group.appendChild(ul);
      body.appendChild(group);
      body.appendChild(caption(X.summary));
      var sl = list();
      function row(label, value, strong) {
        var c = el('div', CL.cell + (strong ? ' tv-total-row' : ''));
        c.appendChild(cellMain(label));
        c.appendChild(holds('span', CL.value, value));
        item(sl, c);
      }
      if (hotelPay) {
        row(
          fill(X.hotelRows[0], {
            room: T.hotel.roomList[Math.max(0, S.room)][0],
            nights: count(T.forms.nights, nights())
          }),
          money(total)
        );
        row(X.hotelRows[1], X.incl);
        row(X.hotelRows[2], money(total), true);
      } else {
        row(
          fill(X.rows[0], { who: count(T.forms.trav, travellers()) }),
          money((f.price + FARE_ADD[S.fare]) * travellers())
        );
        row(X.rows[1], seatCost() ? money(seatCost()) : T.seats.gratis);
        row(X.rows[2], X.incl);
        row(X.rows[3], money(total), true);
      }
      body.appendChild(sl);
      var payKey = button(CL.btn + ' ' + CL.wide, null, 'pay-go');
      payKey.append(ctx.rich(X.go, { p: money(total) }));
      if (S.paying) busy(payKey, X.paying);
      payKey.addEventListener('click', function () {
        if (S.paying) return;
        go({ paying: true });
        ctx.later(900, function (s) {
          if (!s.paying || !s.sheet || s.sheet.kind !== 'pay') return;
          s.paying = false;
          var id = s.seq++;
          var fresh;
          if (s.payFor === 'hotel') {
            fresh = {
              id: id,
              kind: 'hotel',
              status: 'up',
              hotel: s.hotel,
              day: s.dep,
              back: s.ret,
              room: Math.max(0, s.room),
              guests: s.adults + s.kids,
              rooms: s.rooms,
              price: total
            };
          } else {
            fresh = {
              id: id,
              kind: 'flight',
              status: 'up',
              from: s.from,
              to: s.to,
              day: s.dep,
              back: s.round ? s.ret : null,
              dep: f.dep,
              al: f.al,
              no: f.no,
              dur: f.dur,
              stops: f.stops,
              via: f.via,
              fare: s.fare,
              cabin: s.cabin,
              seats: s.seats.slice(),
              names: s.pax.map(function (p) {
                return (p.first.trim() + ' ' + p.last.trim()).trim();
              }),
              n: s.pax.length,
              price: total,
              checked: false
            };
          }
          s.trips.push(fresh);
          var before = s.stack[s.stack.length - 1];
          s.stack = [{ to: 'done', id: id, from: 'search-go' }];
          s.sheet = null;
          s.fx = { page: 'push', from: before, focus: 'done-close' };
        });
      });
      payKey.style.marginBlockStart = '4px';
      body.appendChild(payKey);
      var secure = el('p', 'tv-secure');
      secure.appendChild(glyph('shield'));
      secure.appendChild(el('span', null, X.secure));
      body.appendChild(secure);
      return sh.box;
    }

    function checkinSheet() {
      var X = T.checkin;
      var t = trip(S.sheet.id);
      var C = S.checkin;
      if (!t || !C) return null;
      var sh = sheetBox(X.title);
      var body = sh.body;
      var steps = el('div', 'tv-steps');
      steps.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 2; i++) {
        var bar = el('i');
        if (i <= C.step) bar.setAttribute('data-on', 'true');
        steps.appendChild(bar);
      }
      body.appendChild(steps);
      body.appendChild(caption(fill(X.step, { n: ctx.num(C.step + 1), t: ctx.num(2) })));
      if (C.step === 0) {
        body.appendChild(caption(X.who));
        var ul = list();
        namesOf(t).forEach(function (name, j) {
          var c = button(CL.cell, null, 'ci-who-' + j);
          c.setAttribute('role', 'checkbox');
          c.setAttribute('aria-checked', String(!!C.who[j]));
          var box = el('span', 'tv-box');
          if (C.who[j]) box.appendChild(ctx.icon('check'));
          c.appendChild(box);
          c.appendChild(cellMain(name, t.seats[j] ? fill(T.seats.seat, { s: t.seats[j] }) : null));
          c.addEventListener('click', function () {
            go(function (s) {
              s.checkin.who[j] = !s.checkin.who[j];
              s.checkin.tried = false;
            });
          });
          item(ul, c);
        });
        body.appendChild(ul);
        var none = !C.who.some(Boolean);
        if (none && C.tried) {
          var err = el('p', CL.foot + ' tv-error', X.pick);
          err.setAttribute('role', 'alert');
          body.appendChild(err);
        }
        var nextKey = button(CL.btn + ' ' + CL.wide, X.next, 'ci-next');
        nextKey.addEventListener('click', function () {
          if (!S.checkin.who.some(Boolean)) {
            go(function (s) {
              s.checkin.tried = true;
            });
            return;
          }
          go(
            function (s) {
              s.checkin.step = 1;
            },
            { focus: 'ci-agree' }
          );
        });
        body.appendChild(nextKey);
      } else {
        var rules = el('div', 'tv-rules');
        rules.appendChild(el('strong', null, X.rules));
        rules.appendChild(el('span', null, say(X.rulesText, 100)));
        body.appendChild(rules);
        var al = list();
        item(
          al,
          switchCell(C.agree, X.agree, null, 'ci-agree', glyph('shield'), 'success', function () {
            go(function (s) {
              s.checkin.agree = !s.checkin.agree;
            });
          })
        );
        body.appendChild(al);
        var goKey = button(CL.btn + ' ' + CL.wide, X.go, 'ci-go');
        goKey.disabled = !C.agree;
        if (C.busy) busy(goKey, X.busy);
        goKey.addEventListener('click', function () {
          if (S.checkin.busy || !S.checkin.agree) return;
          go(function (s) {
            s.checkin.busy = true;
          });
          ctx.later(900, function (s) {
            if (!s.checkin || !s.checkin.busy) return;
            var x = null;
            s.trips.forEach(function (it) {
              if (it.id === t.id) x = it;
            });
            if (x) {
              x.checked = true;
              if (!x.seats.length) x.seats = ['18A'];
            }
            s.checkin = null;
            s.sheet = null;
            s.fx = { focus: 'wallet' };
            banner(s, 'checkin');
          });
        });
        body.appendChild(goKey);
      }
      return sh.box;
    }

    /* ---------- alerts, the banner, the tab bar ---------- */

    function alertBox() {
      var a = S.alert;
      var t = a.kind === 'cancel' ? trip(a.id) : null;
      if (a.kind === 'cancel' && !t) return null;
      var words = a.kind === 'signout' ? T.account.outAlert : T.cancel;
      var out = a.kind === 'signout';
      var text = t ? ctx.rich(words[1], { p: money(t.price), a: ctx.num(5), b: ctx.num(7) }) : words[1];
      // Material: the kit's dialog (its scrim included).
      if (md) {
        var dialog = kit.alert(
          words[0],
          ' ',
          [
            { label: words[3], tone: 'cancel', k: out ? 'out-cancel' : 'cancel-no', run: closeAlert },
            { label: words[2], tone: 'danger', k: out ? 'out-confirm' : 'cancel-yes', run: yes }
          ],
          { k: 'tv-alert', onClose: closeAlert }
        );
        var said = dialog.querySelector('#tv-alert-text');
        said.textContent = '';
        said.appendChild(holds('span', null, text));
        if (fx.alert)
          Array.prototype.forEach.call(dialog.children, function (n) {
            n.setAttribute('data-enter', 'true');
          });
        return dialog;
      }
      var box = el('div', 'ios-alert');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'tv-alert-title');
      box.setAttribute('aria-describedby', 'tv-alert-text');
      if (fx.alert) box.setAttribute('data-enter', 'true');
      var h = el('h3', null, words[0]);
      h.id = 'tv-alert-title';
      box.appendChild(h);
      var p = holds('p', null, text);
      p.id = 'tv-alert-text';
      box.appendChild(p);
      var keys = el('div', 'ios-alert-actions');
      var no = button('ios-btn tv-gray', words[3], out ? 'out-cancel' : 'cancel-no');
      no.addEventListener('click', closeAlert);
      keys.appendChild(no);
      var ok = button('ios-btn ios-btn--danger', words[2], out ? 'out-confirm' : 'cancel-yes');
      ok.addEventListener('click', yes);
      keys.appendChild(ok);
      box.appendChild(keys);
      return box;
      function yes() {
        if (out)
          go(
            function (s) {
              s.alert = null;
              s.out = true;
              banner(s, 'out');
            },
            { focus: 'sign-in' }
          );
        else
          go(
            function (s) {
              s.alert = null;
              s.trips.forEach(function (it) {
                if (it.id === a.id) it.status = 'cancel';
              });
              s.stack = s.stack.filter(function (r) {
                return !(r.to === 'trip' && r.id === a.id);
              });
              banner(s, 'cancel');
            },
            // From the trip's page: back to Trips; from a trip's row in Trips: Trips stays.
            S.stack.length ? { page: 'pop', focus: 'tseg-1' } : { focus: 'tseg-1' }
          );
      }
    }

    // What was done, said once: iOS's notification banner at the top (a price drop with its «View» key), Material's
    // snackbar (its action).
    function bannerNode() {
      var B = T.banner;
      var b = el('div', md ? 'md-snackbar app-toast' : 'ios-banner');
      b.setAttribute('role', 'status');
      if (fx.banner) b.setAttribute('data-enter', 'true');
      else if (S.bannerOut) b.setAttribute('data-leave', 'true');
      var icon = el('span', 'tv-banner-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(glyph(S.bannerKind === 'drop' || S.bannerKind === 'watch' ? 'tag' : 'plane'));
      if (!md) b.appendChild(icon);
      var words = el('span', md ? 'md-snackbar-text' : 'tv-banner-text');
      var head = el('span', 'tv-banner-head');
      head.appendChild(el('strong', null, T.app));
      head.appendChild(el('span', null, B.now));
      if (!md) words.appendChild(head);
      var d = S.bannerData;
      var text = B[S.bannerKind] || '';
      if (d && (S.bannerKind === 'drop' || S.bannerKind === 'watch'))
        text = ctx.rich(text, {
          route: route(d.from, d.to),
          p: money(
            lowest(
              flightsFor({
                from: d.from,
                to: d.to,
                day: S.dep,
                cabin: S.cabin,
                round: S.round,
                drop: S.drop[routeKey(d.from, d.to)] || 0
              })
            )
          )
        });
      if (S.bannerKind === 'in') text = fill(text, { name: T.me.first });
      words.appendChild(holds('span', null, text));
      b.appendChild(words);
      // A tap on the notification puts it away (its own key does what it says).
      b.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-k="banner-view"]')) return;
        go({ banner: 0 });
      });
      if (S.bannerKind === 'drop' && d) {
        var view = button(md ? 'md-snackbar-action' : 'tv-banner-key', B.view, 'banner-view');
        view.addEventListener('click', function () {
          var onResults = S.tab === 0 && here().to === 'flights' && S.from === d.from && S.to === d.to;
          if (onResults) {
            go({ banner: 0, sort: 1 }, { focus: 'sort-1' });
            return;
          }
          go(
            function (s) {
              s.banner = 0;
              s.tab = 0;
              s.mode = 0;
              s.from = d.from;
              s.to = d.to;
              s.sort = 1;
              s.sheet = null;
              s.stack = [{ to: 'flights', from: 'search-go' }];
            },
            { page: 'fade', focus: 'back' }
          );
        });
        b.appendChild(view);
      }
      return b;
    }

    var FLOW = { flight: true, seats: true, passenger: true, done: true, hotel: true };
    var TAB_ICONS = [
      ctx.icon.bind(null, 'search'),
      glyph.bind(null, 'plane'),
      glyph.bind(null, 'heart'),
      ctx.icon.bind(null, 'user')
    ];
    // The shell's navigation: iOS's floating tab bar, Material's navigation bar (with a floating key that searches
    // flights, on Explore), a drawer opened from the header, or tabs under it.
    function tabBar() {
      var nav = kit.nav(
        T.tabs.map(function (label, i) {
          return { label: label, icon: TAB_ICONS[i](), k: 'tab-' + i };
        }),
        S.tab,
        function (i) {
          switchTab(i);
        },
        {
          label: T.app,
          title: T.app,
          fab:
            S.tab === 0 && !S.stack.length
              ? {
                  label: T.explore.search[S.mode],
                  icon: ctx.icon('search'),
                  k: 'fab-search',
                  run: function () {
                    if (S.mode) searchHotels('fab-search');
                    else searchFlights('fab-search');
                  }
                }
              : null
        }
      );
      // iOS's tab bar keeps this example's look: the icons stand alone in the key.
      Array.prototype.forEach.call(nav.querySelectorAll('.ios-tab > .app-tab-icon'), function (ic) {
        while (ic.firstChild) ic.parentNode.insertBefore(ic.firstChild, ic);
        ic.parentNode.removeChild(ic);
      });
      return nav;
    }

    /* ---------- the screen ---------- */

    function build(d) {
      if (!d) return null;
      if (d.to === 'flights') return flightsPage();
      if (d.to === 'flight' || d.to === 'seats' || d.to === 'passenger') {
        var f = flight();
        if (!f) return null;
        return d.to === 'flight' ? flightPage(f) : d.to === 'seats' ? seatsPage(f) : passengerPage();
      }
      if (d.to === 'done') {
        var t = trip(d.id);
        return t ? donePage(t) : null;
      }
      if (d.to === 'hotels') return hotelsPage();
      if (d.to === 'hotel') return hotelOf(d.id) ? hotelPage(hotelOf(d.id)) : null;
      if (d.to === 'trip') return trip(d.id) ? tripPage(trip(d.id)) : null;
      if (d.to === 'currency')
        return choicePage(
          'currency',
          T.account.curTitle,
          T.account.currencies,
          S.prefs.cur,
          'cur',
          T.account.curFoot,
          function (st, i) {
            st.prefs.cur = i;
          },
          CUR
        );
      if (d.to === 'lang')
        return choicePage(
          'lang',
          T.account.langTitle,
          T.account.langs,
          S.prefs.lang,
          'lang',
          T.account.langFoot,
          function (st, i) {
            st.prefs.lang = i;
          }
        );
      return [explorePage, tripsPage, savedPage, accountPage][d.tab || 0]();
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

    var screen = kit.screen({ grouped: true, className: 'tv-screen' });
    var cur = build(here());
    if (!cur) {
      S.stack = [];
      cur = build(here());
    }
    if (fx.page) cur.setAttribute('data-enter', fx.page);
    var curScroll = cur.querySelector('[data-scroll]');
    var curName = curScroll && curScroll.getAttribute('data-scroll');
    if (fx.page === 'push' && curName) scrolls[curName] = 0;
    var leave = null;
    var leaveScroll = null;
    if (ctx.live && fx.from && (fx.page === 'push' || fx.page === 'pop')) {
      quiet = true;
      var keepAfter = after.length;
      leave = build(fx.from.to || fx.from.tab !== undefined ? fx.from : null);
      after.length = keepAfter;
      quiet = false;
      if (leave) {
        var ls = leave.getAttribute('data-name');
        if (ls) leaveScroll = [leave.querySelector('.app-body'), ls];
        silence(leave);
        leave.classList.add('tv-leave');
        leave.setAttribute('data-leave', fx.page);
        leave.setAttribute('aria-hidden', 'true');
        leave.setAttribute('inert', '');
        ctx.later(480, function () {});
      }
    }
    if (leave && fx.page === 'push') screen.appendChild(leave);
    screen.appendChild(cur);
    if (leave && fx.page === 'pop') screen.appendChild(leave);
    var top = here();
    if (!FLOW[top.to]) screen.appendChild(tabBar());

    if (S.sheet) {
      var kind = S.sheet.kind;
      var sheet =
        kind === 'place'
          ? placeSheet()
          : kind === 'dates' && S.draft
            ? datesSheet()
            : kind === 'pax' && S.draft
              ? paxSheet()
              : kind === 'filters' && S.draft
                ? filtersSheet()
                : kind === 'pay'
                  ? paySheet()
                  : kind === 'checkin'
                    ? checkinSheet()
                    : null;
      if (sheet && sheet.classList.contains('app-overlay')) screen.appendChild(sheet);
      else if (sheet) {
        var dim = el('div', 'ios-dim');
        dim.setAttribute('aria-hidden', 'true');
        if (fx.sheet) dim.setAttribute('data-enter', 'true');
        dim.addEventListener('click', closeSheet);
        screen.appendChild(dim);
        screen.appendChild(sheet);
      } else S.sheet = null;
    }
    if (S.alert && md) {
      var dialog = alertBox();
      if (dialog) screen.appendChild(dialog);
    } else if (S.alert) {
      var box = alertBox();
      if (box) {
        var veil = el('div', 'ios-dim');
        veil.setAttribute('aria-hidden', 'true');
        if (fx.alert) veil.setAttribute('data-enter', 'true');
        screen.appendChild(veil);
        screen.appendChild(box);
      }
    }
    // Material's snackbar waits while a sheet or a dialog covers the screen (iOS's banner shows over them).
    if (S.banner && !(md && (S.sheet || S.alert))) screen.appendChild(bannerNode());

    // Esc closes the top overlay (the alert, then the sheet); the engine keeps it otherwise. The kit's sheets and
    // dialogs close themselves.
    screen.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (S.alert) closeAlert();
      else if (S.sheet) closeSheet();
      else return;
      e.preventDefault();
    });

    var out = kit.frame({ screen: screen, label: T.app });

    // Once the drawing is on screen: a page that comes back shows where it was left, the focus moves.
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!out.isConnected) return;
        if ((fx.page === 'pop' || fx.page === 'tab') && curScroll && scrolls[curName])
          curScroll.scrollTop = scrolls[curName];
        if (leaveScroll && leaveScroll[0]) leaveScroll[0].scrollTop = scrolls[leaveScroll[1]] || 0;
        if (fx.focus) {
          var n = out.getRootNode().querySelector('[data-k="' + fx.focus + '"]');
          if (n) n.focus({ preventScroll: true });
        }
        after.forEach(function (f) {
          f();
        });
      });
    return out;
  }

  // Opens the app on one screen of the travel blueprint (catalog plan, phase 2: the «Screens» panel). A pushed screen
  // gets the stack the app would have built on the way (the results under a flight, the seats under the travellers);
  // the seat map, the payment and the confirmation get a sample choice so they are not empty, and a hotel's page a
  // chosen room so its total shows. opts: { lang: 'ar' | 'en' }.
  var SCREENS = [
    'search',
    'results',
    'flightDetail',
    'seats',
    'hotelDetail',
    'travellers',
    'payment',
    'confirmation',
    'myTrips',
    'saved'
  ];
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    var me = TEXT[opts && opts.lang === 'en' ? 'en' : 'ar'].me;
    s.sheet = null;
    s.alert = null;
    s.draft = null;
    s.checkin = null;
    s.loading = 0;
    s.paying = false;
    s.banner = 0;
    s.bannerOut = false;
    s.fx = null;
    s.out = false;
    s.tab = 0;
    s.stack = [];
    var n = s.adults + s.kids;
    var list = flightsFor({
      from: s.from,
      to: s.to,
      day: s.dep,
      cabin: s.cabin,
      round: s.round,
      drop: s.drop[s.from + '-' + s.to] || 0
    });
    var f =
      list.filter(function (x) {
        return x.id === s.flight;
      })[0] || null;
    function toFlight() {
      // The results, then the chosen flight (the first of the day when none is chosen yet).
      s.mode = 0;
      if (!f) {
        f = list[0];
        s.flight = f.id;
        s.fare = 0;
        s.seats = [];
      }
      s.stack = [
        { to: 'flights', from: 'search-go' },
        { to: 'flight', id: f.id, from: 'flight-' + f.id }
      ];
    }
    function toPassenger() {
      toFlight();
      s.stack.push({ to: 'seats', from: 'to-seats' }, { to: 'passenger', from: 'to-pax' });
      while (s.pax.length < n) s.pax.push({ t: 0, first: '', last: '' });
      s.pax.length = n;
      s.tried = false;
    }
    function sampleSeats() {
      // Free seats side by side in the cabin's middle, one for each traveller.
      if (s.seats.length) return;
      for (var row = 6; row <= ROWS && s.seats.length < n; row++) {
        var got = [];
        for (var c = 0; c < LETTERS.length && got.length < n; c++) {
          var seat = seatOf(row, c);
          if (!seat.taken && !seat.extra) got.push(seat.id);
        }
        if (got.length === n) s.seats = got;
      }
    }
    if (screen === 'search') s.tab = 0;
    else if (screen === 'results') {
      s.mode = 0;
      s.stack = [{ to: 'flights', from: 'search-go' }];
    } else if (screen === 'flightDetail') toFlight();
    else if (screen === 'seats') {
      toFlight();
      sampleSeats();
      s.stack.push({ to: 'seats', from: 'to-seats' });
    } else if (screen === 'travellers') toPassenger();
    else if (screen === 'payment') {
      toPassenger();
      if (!s.pax[0].first && !s.pax[0].last) {
        s.pax[0].first = me.first;
        s.pax[0].last = me.last;
      }
      if (!s.email) s.email = me.email;
      if (!s.phone) s.phone = '512345678';
      s.payFor = 'flight';
      if (s.pay === 3) s.pay = 0;
      s.sheet = { kind: 'pay' };
      s.ret0 = 'pax-next';
    } else if (screen === 'confirmation') {
      // A new flight booking on the searched route, as paying makes it.
      toFlight();
      sampleSeats();
      var extra = s.seats.reduce(function (sum, id) {
        return sum + seatOf(parseInt(id, 10), LETTERS.indexOf(id.slice(-1))).extra;
      }, 0);
      var id = s.seq++;
      s.trips.push({
        id: id,
        kind: 'flight',
        status: 'up',
        from: s.from,
        to: s.to,
        day: s.dep,
        back: s.round ? s.ret : null,
        dep: f.dep,
        al: f.al,
        no: f.no,
        dur: f.dur,
        stops: f.stops,
        via: f.via,
        fare: s.fare,
        cabin: s.cabin,
        seats: s.seats.slice(),
        names: null,
        n: n,
        price: (f.price + FARE_ADD[s.fare]) * n + extra,
        checked: false
      });
      s.stack = [{ to: 'done', id: id, from: 'search-go' }];
    } else if (screen === 'hotelDetail') {
      var h = HOTELS[s.hotel - 1];
      if (!h || h.city !== s.city)
        h = HOTELS.filter(function (x) {
          return x.city === s.city;
        })[0];
      s.mode = 1;
      s.hotel = h.id;
      s.photo = 0;
      if (s.room < 0) s.room = 1;
      s.stack = [
        { to: 'hotels', from: 'search-go' },
        { to: 'hotel', id: h.id, from: 'hotel-' + h.id }
      ];
    } else if (screen === 'myTrips') {
      s.tab = 1;
      s.tseg = 0;
    } else if (screen === 'saved') {
      s.tab = 2;
      s.sseg = 0;
    }
    return true;
  }

  H.scenes.travel = { css: CSS, render: render, text: TEXT, start: start, visit: visit, device: 'phone' };
})(typeof self !== 'undefined' ? self : this);

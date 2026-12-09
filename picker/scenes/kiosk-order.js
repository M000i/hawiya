/*
 * Preview scene: a self-order kiosk in a fast-food restaurant, «برجر الحارة» (catalog plan, phase 7, batch 2).
 * Browser: window.Hawiya.scenes['kiosk-order'].
 *
 * An upright kiosk (ctx.kiosk, through the point of sale kit ctx.pos) with its card reader and receipt printer:
 *   Attract   «Touch to start», the Wednesday offer (any burger as a meal for less) and the two language keys (both
 *             start the order: the preview's language is set outside the example).
 *   Where     dine in or take away, as two big cards.
 *   Menu      the categories down the side (across the top on a narrow window), the items as tiles with their
 *             description, calories and price; the order bar at the bottom: the count, the total, «Review order».
 *   Item      a wide dialog: the size (radio cards), «Make it a meal» with the drink, the extras with their prices,
 *             the ingredients to leave out, the quantity, and «Add to order» with the line's total.
 *   Upsell    on the first «Review order» only: a dessert, «Add» or «No thanks».
 *   Review    the lines with steppers, «Edit» (the item dialog again) and remove; the totals with the VAT; «Pay».
 *   Pay       by card at the reader (it shows the amount, waits about 2 s, then «Approved») or at the counter; then
 *             the printer prints the order number and the screen says what to do next; after a while, or on «Done»,
 *             back to the attract screen.
 *   Idle      on any screen after the attract one, 30 s with no touch opens «Are you still there?» with a 20 s
 *             countdown (1 s steps); «Start over» clears the order. «Help» calls a staff member or makes the text
 *             larger.
 *
 * The state, start(): the attract screen.
 *   phase  'attract' | 'where' | 'menu' | 'review' | 'pay' | 'card' | 'approved' | 'done'; mode  'in' | 'out';
 *   cat  the open category; lines  [{ id, item, size, meal, drink, extras: [], without: [], qty }]; seq  the next
 *   line id; item  null | the dialog's draft ({ item, size, meal, drink, extras, without, qty, edit }); upsell  the
 *   upsell dialog shows; upsold  it was shown once; help  the help dialog shows; big  larger text; idle  null |
 *   { left, tok }; touched  when the screen was last touched (ms); armed  an idle check is waiting; toast  null |
 *   { text, at }; paid  'card' | 'counter'; tok  the payment's token; number  the order number (247, then 248...).
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var IDLE = 30000; // no touch for this long opens «Are you still there?»
  var COUNT = 20; // its countdown, in seconds
  var BACK = 12000; // the order number screen goes back to the start after this long
  var MEAL = 7; // the Wednesday offer: any burger or chicken sandwich as a meal
  var MEAL_WAS = 10;

  var TEXT = {
    ar: {
      brand: 'برجر الحارة',
      device: 'كشك الطلب الذاتي',
      screen: 'شاشة الطلب',
      attract: {
        title: 'جوعان؟ اطلب بلمسة',
        sub: 'عرض الأربعاء: حوّل أي برجر إلى وجبة بـ {a} بدل {b}',
        cta: 'المس الشاشة لتبدأ طلبك',
        lang: 'اختر لغة الطلب',
        langs: ['العربية', 'English'],
        deal: 'الوجبة بـ'
      },
      where: {
        title: 'طلبك محلي أو سفري؟',
        sub: 'اختر ونجهّز طلبك على هذا الأساس.',
        in: 'محلي',
        inSub: 'للأكل داخل المطعم',
        out: 'سفري',
        outSub: 'نغلّفه لك لتأخذه معك',
        back: 'رجوع'
      },
      cats: {
        burgers: 'البرجر',
        chicken: 'الدجاج',
        sides: 'الجانبية',
        drinks: 'المشروبات',
        desserts: 'الحلى'
      },
      menu: 'القائمة',
      kcal: '{n} سعرة',
      badge: { best: 'الأكثر طلبًا', spicy: 'حار', new: 'جديد' },
      items: {
        classic: ['الحارة الكلاسيك', 'لحم بقري مشوي على الفحم، شيدر، خس، طماطم وصوص الحارة'],
        double: ['الحارة الدبل', 'قطعتا لحم بقري، شيدر مضاعف، بصل مكرمل وصوص الحارة'],
        spicy: ['سبايسي هالبينو', 'لحم بقري، هالبينو، جبنة بيبر جاك وصوص حار'],
        mushroom: ['مشروم سويس', 'لحم بقري، فطر سوتيه، جبنة سويسرية وصوص الثوم'],
        truffle: ['برجر الترافل', 'لحم أنقس، صوص الترافل، جبنة جرويير وجرجير'],
        crispy: ['كرسبي دجاج', 'صدر دجاج مقرمش، خس، مخلل ومايونيز بالليمون'],
        grilled: ['دجاج مشوي', 'صدر دجاج متبّل ومشوي، خس، طماطم وصوص الزبادي'],
        strips: ['ستربس الدجاج', 'قطع صدر دجاج مقرمشة مع صوص العسل والخردل'],
        wings: ['أجنحة حارة', 'أجنحة دجاج بصوص الحارة الحار مع صوص الرانش'],
        fries: ['بطاطس الحارة', 'بطاطس مقرمشة بتتبيلة الحارة'],
        cheesefries: ['بطاطس بالجبن', 'بطاطس مع صوص الشيدر والهالبينو'],
        rings: ['حلقات البصل', 'حلقات بصل مقرمشة مع صوص الباربكيو'],
        slaw: ['كول سلو', 'ملفوف وجزر بصوص كريمي خفيف'],
        pepsi: ['بيبسي', 'مشروب غازي بارد'],
        lemon: ['ليمون بالنعناع', 'عصير ليمون طازج مع نعناع'],
        orange: ['عصير برتقال', 'برتقال طازج معصور عند الطلب'],
        water: ['مياه', 'مياه معدنية'],
        shake: ['ميلك شيك لوتس', 'آيس كريم فانيلا مع زبدة اللوتس وقطع البسكويت'],
        cone: ['آيس كريم كون', 'فانيلا ناعمة في بسكويتة مقرمشة'],
        brownie: ['براوني الشوكولاتة', 'براوني دافئ مع صوص الشوكولاتة']
      },
      sizes: {
        reg: 'عادي',
        lg: 'كبير',
        five: '٥ قطع',
        eight: '٨ قطع',
        twelve: '١٢ قطعة',
        sm: 'صغير',
        md: 'وسط'
      },
      drinks: ['بيبسي', 'بيبسي دايت', 'سفن أب', 'ميرندا', 'مياه'],
      extra: { cheese: 'شيدر إضافي', jalapeno: 'هالبينو', sauce: 'صوص الحارة إضافي' },
      without: { onion: 'بدون بصل', pickles: 'بدون مخلل', tomato: 'بدون طماطم', sauce: 'بدون صوص' },
      count: {
        zero: 'لا أصناف بعد',
        one: 'صنف واحد',
        two: 'صنفان',
        few: '{n} أصناف',
        many: '{n} صنفًا',
        other: '{n} صنف'
      },
      bar: {
        mine: 'طلبي',
        empty: 'اختر من القائمة لتبدأ طلبك',
        review: 'راجع الطلب',
        cancel: 'ألغِ الطلب'
      },
      added: 'أُضيف إلى طلبك: {item}',
      saved: 'حُفظ التعديل على {item}',
      dlg: {
        size: 'الحجم',
        meal: 'اجعلها وجبة',
        mealSec: 'الوجبة',
        mealSub: 'مع بطاطس وسط ومشروب وسط',
        mealDeal: 'عرض الأربعاء',
        drink: 'اختر المشروب',
        extras: 'إضافات',
        without: 'بدون',
        withoutNote: 'اختياري',
        qty: 'الكمية',
        add: 'أضف للطلب',
        save: 'احفظ التعديل',
        was: 'بدل {a}',
        plus: '+ {a}'
      },
      mealNote: 'وجبة مع {drink}',
      sep: '، ',
      upsell: {
        title: 'تحب تضيف حلى لطلبك؟',
        sub: 'اختيارات ضيوفنا المفضّلة بعد البرجر.',
        add: 'أضف',
        no: 'لا، شكرًا'
      },
      review: {
        title: 'راجع طلبك',
        mode: 'نوع الطلب: {m}',
        change: 'غيّر',
        edit: 'عدّل',
        editOf: 'عدّل {item}',
        more: 'أضف أصنافًا',
        pay: 'ادفع',
        empty: 'طلبك فارغ',
        emptyHint: 'ارجع للقائمة وأضف ما تحب.'
      },
      pay: {
        title: 'اختر طريقة الدفع',
        due: 'المبلغ المستحق',
        card: 'بالبطاقة هنا',
        cardSub: 'مدى، فيزا، ماستركارد وApple Pay على الجهاز أسفل الشاشة',
        counter: 'عند الكاشير',
        counterSub: 'نقدًا أو بالبطاقة، ويبدأ تجهيز طلبك بعد الدفع',
        back: 'رجوع'
      },
      card: {
        title: 'قرّب بطاقتك أو جوالك من جهاز الدفع',
        hint: 'الجهاز أسفل الشاشة مباشرة',
        wait: 'بانتظار البطاقة…',
        ok: 'تمت الموافقة على الدفع',
        cancel: 'ألغِ الدفع'
      },
      reader: { idle: 'أهلًا بك', present: 'قرّب البطاقة', ok: 'تمت الموافقة' },
      done: {
        paid: 'تم الدفع، شكرًا لك',
        counter: 'طلبك بانتظار الدفع',
        number: 'رقم طلبك',
        watch: 'تابع شاشة الطلبات، وننادي رقمك أول ما يجهز.',
        dineIn: 'للأكل هنا: خذ رقم طاولة من الحامل بجانب الكاشير وضعه على طاولتك، ونوصل طلبك إليك.',
        takeAway: 'للسفري: استلم طلبك من شباك الاستلام عند ظهور رقمك.',
        payNow: 'خذ إيصالك من الطابعة وادفع عند الكاشير، ثم يبدأ تجهيز طلبك.',
        take: 'اسحب إيصالك من الطابعة أسفل الشاشة',
        ok: 'تم',
        soon: 'تعود الشاشة للبداية تلقائيًا بعد لحظات.'
      },
      ticket: { title: 'برجر الحارة · رقم الطلب', paid: 'مدفوع {a}', payAt: 'ادفع عند الكاشير {a}' },
      help: {
        key: 'مساعدة',
        title: 'كيف نقدر نساعدك؟',
        staff: 'نادِ موظفًا',
        staffSub: 'يجيك أحد من الفريق ليساعدك في طلبك',
        staffDone: 'أبلغنا الفريق، وسيصلك أحدهم خلال لحظات.',
        big: 'تكبير الخط',
        bigSub: 'نصوص وأزرار أكبر على الشاشة',
        done: 'تم'
      }
    },
    en: {
      brand: 'Al Hara Burger',
      device: 'Self-order kiosk',
      screen: 'Ordering screen',
      attract: {
        title: 'Hungry? Order with a touch',
        sub: 'Wednesday deal: make any burger a meal for {a} instead of {b}',
        cta: 'Touch the screen to start',
        lang: 'Choose your language',
        langs: ['Arabic', 'English'],
        deal: 'Meal for'
      },
      where: {
        title: 'Eating here or taking it away?',
        sub: 'Choose, and we will prepare your order to suit.',
        in: 'Dine in',
        inSub: 'Eat here in the restaurant',
        out: 'Take away',
        outSub: 'Packed for you to take along',
        back: 'Back'
      },
      cats: {
        burgers: 'Burgers',
        chicken: 'Chicken',
        sides: 'Sides',
        drinks: 'Drinks',
        desserts: 'Desserts'
      },
      menu: 'Menu',
      kcal: '{n} kcal',
      badge: { best: 'Best seller', spicy: 'Spicy', new: 'New' },
      items: {
        classic: ['Hara Classic', 'Flame-grilled beef, cheddar, lettuce, tomato and Hara sauce'],
        double: ['Hara Double', 'Two beef patties, double cheddar, caramelised onion and Hara sauce'],
        spicy: ['Spicy Jalapeño', 'Beef, jalapeños, pepper jack cheese and hot sauce'],
        mushroom: ['Mushroom Swiss', 'Beef, sautéed mushrooms, Swiss cheese and garlic sauce'],
        truffle: ['Truffle Burger', 'Angus beef, truffle sauce, Gruyère and rocket'],
        crispy: ['Crispy Chicken', 'Crispy chicken breast, lettuce, pickles and lemon mayo'],
        grilled: ['Grilled Chicken', 'Marinated grilled chicken breast, lettuce, tomato and yoghurt sauce'],
        strips: ['Chicken Strips', 'Crispy chicken breast strips with honey mustard'],
        wings: ['Hot Wings', 'Chicken wings in hot Hara sauce, with ranch'],
        fries: ['Hara Fries', 'Crispy fries in Hara seasoning'],
        cheesefries: ['Cheese Fries', 'Fries with cheddar sauce and jalapeños'],
        rings: ['Onion Rings', 'Crispy onion rings with barbecue sauce'],
        slaw: ['Coleslaw', 'Cabbage and carrot in a light creamy dressing'],
        pepsi: ['Pepsi', 'Ice-cold soft drink'],
        lemon: ['Lemon Mint', 'Fresh lemon juice with mint'],
        orange: ['Orange Juice', 'Fresh oranges, squeezed to order'],
        water: ['Water', 'Mineral water'],
        shake: ['Lotus Milkshake', 'Vanilla ice cream with Lotus spread and biscuit crumbs'],
        cone: ['Ice Cream Cone', 'Soft vanilla in a crisp cone'],
        brownie: ['Chocolate Brownie', 'Warm brownie with chocolate sauce']
      },
      sizes: {
        reg: 'Regular',
        lg: 'Large',
        five: '5 pieces',
        eight: '8 pieces',
        twelve: '12 pieces',
        sm: 'Small',
        md: 'Medium'
      },
      drinks: ['Pepsi', 'Diet Pepsi', '7UP', 'Mirinda', 'Water'],
      extra: { cheese: 'Extra cheddar', jalapeno: 'Jalapeños', sauce: 'Extra Hara sauce' },
      without: { onion: 'No onion', pickles: 'No pickles', tomato: 'No tomato', sauce: 'No sauce' },
      count: {
        zero: 'No items yet',
        one: '{n} item',
        two: '{n} items',
        few: '{n} items',
        many: '{n} items',
        other: '{n} items'
      },
      bar: {
        mine: 'My order',
        empty: 'Choose from the menu to start your order',
        review: 'Review order',
        cancel: 'Cancel order'
      },
      added: 'Added to your order: {item}',
      saved: 'Changes saved to {item}',
      dlg: {
        size: 'Size',
        meal: 'Make it a meal',
        mealSec: 'Meal',
        mealSub: 'With medium fries and a medium drink',
        mealDeal: 'Wednesday deal',
        drink: 'Choose your drink',
        extras: 'Extras',
        without: 'Leave out',
        withoutNote: 'Optional',
        qty: 'Quantity',
        add: 'Add to order',
        save: 'Save changes',
        was: 'was {a}',
        plus: '+ {a}'
      },
      mealNote: 'Meal with {drink}',
      sep: ', ',
      upsell: {
        title: 'Something sweet to finish?',
        sub: 'Our guests’ favourites after a burger.',
        add: 'Add',
        no: 'No, thanks'
      },
      review: {
        title: 'Review your order',
        mode: 'Order type: {m}',
        change: 'Change',
        edit: 'Edit',
        editOf: 'Edit {item}',
        more: 'Add more items',
        pay: 'Pay',
        empty: 'Your order is empty',
        emptyHint: 'Go back to the menu and add what you like.'
      },
      pay: {
        title: 'Choose how to pay',
        due: 'Amount due',
        card: 'By card here',
        cardSub: 'mada, Visa, Mastercard and Apple Pay at the reader below the screen',
        counter: 'At the counter',
        counterSub: 'Cash or card; we start preparing once you have paid',
        back: 'Back'
      },
      card: {
        title: 'Hold your card or phone to the reader',
        hint: 'The reader is right below the screen',
        wait: 'Waiting for your card…',
        ok: 'Payment approved',
        cancel: 'Cancel payment'
      },
      reader: { idle: 'Welcome', present: 'Present card', ok: 'Approved' },
      done: {
        paid: 'Paid, thank you',
        counter: 'Your order is waiting for payment',
        number: 'Your order number',
        watch: 'Watch the order screen; we will call your number as soon as it is ready.',
        dineIn:
          'Dining in: take a table number from the stand by the counter, put it on your table, and we will bring your order to you.',
        takeAway: 'Taking away: collect your order at the pick-up window when your number shows.',
        payNow: 'Take your receipt from the printer and pay at the counter; we start preparing your order then.',
        take: 'Take your receipt from the printer below the screen',
        ok: 'Done',
        soon: 'The screen goes back to the start in a moment.'
      },
      ticket: { title: 'Al Hara Burger · Order number', paid: 'Paid {a}', payAt: 'Pay at the counter {a}' },
      help: {
        key: 'Help',
        title: 'How can we help?',
        staff: 'Call a staff member',
        staffSub: 'Someone from the team will come and help with your order',
        staffDone: 'The team has been told; someone will be with you in a moment.',
        big: 'Larger text',
        bigSub: 'Bigger text and keys on the screen',
        done: 'Done'
      }
    }
  };

  // The language keys on the attract screen (their names in TEXT.attract.langs, in the same order). An English page
  // names Arabic in English: the example's text stays in the preview language.
  var LANGS = ['ar', 'en'];

  // The menu: the category, the base price (VAT included), the calories, the drawing, the sizes and what can be
  // chosen. Words by id in TEXT.items.
  var CATS = [
    ['burgers', 'burger', 1],
    ['chicken', 'chicken', 2],
    ['sides', 'fries', 3],
    ['drinks', 'drink', 4],
    ['desserts', 'dessert', 5]
  ];
  var SIZES = {
    burger: [
      ['reg', 0],
      ['lg', 6]
    ],
    chick: [
      ['reg', 0],
      ['lg', 5]
    ],
    strips: [
      ['five', 0],
      ['eight', 9]
    ],
    wings: [
      ['eight', 0],
      ['twelve', 10]
    ],
    cup: [
      ['sm', 0],
      ['md', 2],
      ['lg', 4]
    ],
    shake: [
      ['md', 0],
      ['lg', 4]
    ]
  };
  var EXTRAS = [
    ['cheese', 2],
    ['jalapeno', 1.5],
    ['sauce', 1]
  ];
  var BURGER_OUT = ['onion', 'pickles', 'tomato', 'sauce'];
  var CHICK_OUT = ['pickles', 'tomato', 'sauce'];
  var MENU = [
    {
      id: 'classic',
      cat: 'burgers',
      price: 22,
      kcal: 540,
      art: 'burger',
      sizes: 'burger',
      meal: true,
      extras: true,
      out: BURGER_OUT,
      badge: 'best'
    },
    {
      id: 'double',
      cat: 'burgers',
      price: 29,
      kcal: 820,
      art: 'burger',
      sizes: 'burger',
      meal: true,
      extras: true,
      out: BURGER_OUT
    },
    {
      id: 'spicy',
      cat: 'burgers',
      price: 24,
      kcal: 610,
      art: 'burger',
      sizes: 'burger',
      meal: true,
      extras: true,
      out: BURGER_OUT,
      badge: 'spicy'
    },
    {
      id: 'mushroom',
      cat: 'burgers',
      price: 26,
      kcal: 650,
      art: 'burger',
      sizes: 'burger',
      meal: true,
      extras: true,
      out: BURGER_OUT,
      badge: 'new'
    },
    {
      id: 'truffle',
      cat: 'burgers',
      price: 32,
      kcal: 700,
      art: 'burger',
      sizes: 'burger',
      meal: true,
      extras: true,
      out: BURGER_OUT,
      soldOut: true
    },
    {
      id: 'crispy',
      cat: 'chicken',
      price: 19,
      kcal: 560,
      art: 'burger',
      sizes: 'chick',
      meal: true,
      extras: true,
      out: CHICK_OUT,
      badge: 'best'
    },
    {
      id: 'grilled',
      cat: 'chicken',
      price: 18,
      kcal: 430,
      art: 'burger',
      sizes: 'chick',
      meal: true,
      extras: true,
      out: CHICK_OUT
    },
    { id: 'strips', cat: 'chicken', price: 21, kcal: 590, art: 'chicken', sizes: 'strips', meal: true },
    { id: 'wings', cat: 'chicken', price: 23, kcal: 640, art: 'chicken', sizes: 'wings', meal: true, badge: 'spicy' },
    { id: 'fries', cat: 'sides', price: 7, kcal: 320, art: 'fries', sizes: 'cup' },
    { id: 'cheesefries', cat: 'sides', price: 13, kcal: 450, art: 'fries' },
    { id: 'rings', cat: 'sides', price: 10, kcal: 380, art: 'rings' },
    { id: 'slaw', cat: 'sides', price: 6, kcal: 150, art: 'bowl' },
    { id: 'pepsi', cat: 'drinks', price: 5, kcal: 150, art: 'drink', sizes: 'cup' },
    { id: 'lemon', cat: 'drinks', price: 12, kcal: 180, art: 'juice', badge: 'new' },
    { id: 'orange', cat: 'drinks', price: 11, kcal: 160, art: 'orange' },
    { id: 'water', cat: 'drinks', price: 3, kcal: 0, art: 'water' },
    { id: 'shake', cat: 'desserts', price: 15, kcal: 620, art: 'shake', sizes: 'shake', badge: 'best' },
    { id: 'cone', cat: 'desserts', price: 5, kcal: 210, art: 'dessert' },
    { id: 'brownie', cat: 'desserts', price: 13, kcal: 430, art: 'brownie' }
  ];
  var UPSELL = ['shake', 'cone'];

  // The food drawings: flat shapes in a 64×64 box ([d, fill] or [d, null, stroke, width]); the colors are the food's
  // own, the same in both modes.
  var BUN = '#e5a13b';
  var ART = {
    burger: [
      ['M10 30c0-11 10-18 22-18s22 7 22 18z', BUN],
      ['M22 21h3M31 17h3M40 21h3M27 25h2M36 25h2', null, '#fbe6bd', 1.8],
      ['M8 31h48v2q-4 4-8 0t-8 0-8 0-8 0-8 0-8 0z', '#68b84a'],
      ['M10 35h44l-2 3-6 0-3 4-3-4H10z', '#f6c540'],
      ['M9 38h46a3 3 0 0 1 0 6H9a3 3 0 0 1 0-6z', '#7a4128'],
      ['M10 46h44v2a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z', BUN]
    ],
    chicken: [
      ['M22 40l-9 9', null, '#f3e9d8', 6],
      ['M10 47a3.5 3.5 0 1 0 5 5', null, '#f3e9d8', 5],
      ['M24 14c10-7 28-2 28 13 0 14-16 19-26 12-5-4-8-17-2-25z', '#d9822b'],
      ['M31 18c4-2 10-1 13 3M38 28c3 0 6-2 7-4', null, '#f0a85a', 2.5],
      ['M40 36c6 1 13-3 14-10', null, '#b9651d', 2]
    ],
    fries: [
      ['M21 12h5v24h-5zM28 8h5v28h-5zM35 11h5v25h-5zM42 15h4v21h-4zM16 16h4v20h-4z', '#f6c540'],
      ['M14 30h36l-4 26H18z', '#d94a2b'],
      ['M24 41a8 5 0 0 0 16 0', null, '#f6c540', 2.5]
    ],
    rings: [
      ['M24 38a12 9 0 1 0 0.01 0z', null, '#e5a13b', 6],
      ['M40 24a12 9 0 1 0 0.01 0z', null, '#d08a28', 6]
    ],
    bowl: [
      ['M10 30h44a22 22 0 0 1-44 0z', '#f4f1ea'],
      ['M14 30c4-8 10-8 14-2 4-7 10-7 14-1 3-4 8-3 10 3z', '#a8d88a'],
      ['M22 26l4 4M34 24l3 5M44 27l-3 3', null, '#f08a3c', 2.5],
      ['M10 30h44', null, '#d6d1c4', 2]
    ],
    drink: [
      ['M38 4l-3 12', null, '#d94a2b', 3],
      ['M18 14h28v5H18z', '#cfcac0'],
      ['M20 19h24l-3 37H23z', '#f4f1ea'],
      ['M21 29h22l-1 13H22z', '#1f4fa8'],
      ['M27 35a5 3 0 0 0 10 0', null, '#ffffff', 2]
    ],
    juice: [
      ['M36 4l-2 14', null, '#3f9a4a', 3],
      ['M19 16h26l-3 40H22z', '#f6c540'],
      ['M19 16h26l-1 8H20z', '#fbe6a0'],
      ['M40 10a6 6 0 1 0 0.01 0z', '#8bc34a']
    ],
    orange: [
      ['M36 4l-2 14', null, '#3f9a4a', 3],
      ['M19 16h26l-3 40H22z', '#f39a2c'],
      ['M19 16h26l-1 8H20z', '#fbc77a'],
      ['M40 10a6 6 0 1 0 0.01 0z', '#f7b046'],
      ['M40 10v12M34 16h12', null, '#fde3b0', 1.2]
    ],
    water: [
      ['M27 6h10v6H27z', '#3b82c4'],
      ['M26 12h12l4 8v34a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3V20z', '#cfe6f7'],
      ['M22 30h20v12H22z', '#3b82c4']
    ],
    shake: [
      ['M36 2l-3 14', null, '#d94a2b', 3],
      ['M18 18c0-6 6-9 14-9s14 3 14 9z', '#fff4e0'],
      ['M18 18h28v4H18z', '#cfcac0'],
      ['M20 22h24l-3 34H23z', '#c58b4e'],
      ['M21 28h22', null, '#8a5a2b', 2.5]
    ],
    dessert: [
      ['M22 32h20L32 60z', '#d99a4e'],
      ['M25 38l11 8M28 46l7-4', null, '#b97a32', 1.5],
      ['M19 33a13 13 0 0 1 26 0z', '#fdf3df'],
      ['M24 22a8 8 0 0 1 16 0c0 2-1 3-1 3H25s-1-1-1-3z', '#fdf3df'],
      ['M31 10c1 3 3 5 1 8', null, '#fdf3df', 4]
    ],
    brownie: [
      ['M10 30l22-10 22 10v16L32 56 10 46z', '#5b3420'],
      ['M10 30l22 10 22-10', null, '#3f2316', 2],
      ['M32 40v16', null, '#3f2316', 2],
      ['M16 28c4 3 8-1 12 2s8-1 12 1', null, '#2b170e', 3]
    ],
    tray: [
      ['M6 46h52l-4 8H10z', '#8c8f96'],
      ['M12 36c0-7 6-11 13-11s13 4 13 11z', BUN],
      ['M12 37h26v4H12z', '#7a4128'],
      ['M12 42h26v1a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z', BUN],
      ['M49 19l1-9', null, '#d94a2b', 2],
      ['M41 19h14v3H41z', '#cfcac0'],
      ['M42 22h12l-2 24h-8z', '#f4f1ea'],
      ['M42.7 30h10.6l-.6 8h-9.4z', '#1f4fa8']
    ],
    bag: [
      ['M24 22v-5a8 8 0 0 1 16 0v5', null, '#8a5a30', 3],
      ['M14 22h36l-3 34H17z', '#c8925a'],
      ['M14 22h36l-.5 6h-35z', '#b57f48'],
      ['M32 34a7 7 0 1 0 0.01 0z', '#f4f1ea'],
      ['M28.5 41c0-3 1.5-5 3.5-5s3.5 2 3.5 5z', BUN]
    ],
    meal: [
      ['M6 28h4v18H6zM11 24h4v22h-4zM16 27h4v19h-4z', '#f6c540'],
      ['M4 40h18l-2 16H6z', '#d94a2b'],
      ['M22 40c0-7 6-11 12-11s12 4 12 11z', BUN],
      ['M22 41h24v4H22z', '#7a4128'],
      ['M22 46h24v1a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3z', BUN],
      ['M55 14l1-8', null, '#d94a2b', 2],
      ['M47 14h14v3H47z', '#cfcac0'],
      ['M48 17h12l-2 31h-8z', '#f4f1ea'],
      ['M48.7 26h10.6l-.7 9h-9.2z', '#1f4fa8']
    ]
  };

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
  function keyed(n, k) {
    n.setAttribute('data-k', k);
    return n;
  }
  function art(name) {
    var NS = 'http://www.w3.org/2000/svg';
    var span = el('span', 'ko-art');
    span.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 64 64');
    (ART[name] || ART.burger).forEach(function (p) {
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', p[0]);
      path.setAttribute('fill', p[1] || 'none');
      if (p[2]) {
        path.setAttribute('stroke', p[2]);
        path.setAttribute('stroke-width', String(p[3] || 2));
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
      }
      svg.appendChild(path);
    });
    span.appendChild(svg);
    return span;
  }
  // A stroke arrow pointing down (to the card reader under the screen).
  function arrowDown() {
    var NS = 'http://www.w3.org/2000/svg';
    var span = el('span', 'ko-down');
    span.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M12 4v15M5 12l7 7 7-7');
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p);
    span.appendChild(svg);
    return span;
  }

  function find(id) {
    return MENU.filter(function (m) {
      return m.id === id;
    })[0];
  }
  function sizesOf(item) {
    return item.sizes ? SIZES[item.sizes] : null;
  }
  function extrasOf(item) {
    return item.extras ? EXTRAS : [];
  }
  function cents(n) {
    return Math.round(n * 100) / 100;
  }
  // One of a line (or the dialog's draft): the base price, the size, the meal and the extras.
  function unit(d) {
    var item = find(d.item);
    var p = item.price;
    var sizes = sizesOf(item);
    if (sizes)
      sizes.forEach(function (s) {
        if (s[0] === d.size) p += s[1];
      });
    if (d.meal && item.meal) p += MEAL;
    EXTRAS.forEach(function (x) {
      if (d.extras.indexOf(x[0]) !== -1) p += x[1];
    });
    return cents(p);
  }

  function start() {
    return {
      phase: 'attract',
      mode: 'in',
      cat: 'burgers',
      lines: [],
      seq: 1,
      item: null,
      upsell: false,
      upsold: false,
      help: false,
      big: false,
      idle: null,
      touched: 0,
      armed: false,
      toast: null,
      paid: null,
      tok: 0,
      number: 247
    };
  }
  // The next customer: the order, the dialogs and the larger text go; the order number goes on.
  function reset(st, next) {
    var number = st.number + (next ? 1 : 0);
    var armed = st.armed;
    var fresh = start();
    Object.keys(fresh).forEach(function (k) {
      st[k] = fresh[k];
    });
    st.number = number;
    st.armed = armed;
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var pk = ctx.pos;
    if (!pk) return el('div');

    // The sample words are written with Arabic-Indic digits: shown in the identity's digits.
    function digits(x) {
      if (ctx.lang === 'en') return x;
      return String(x).replace(/[٠-٩]/g, function (d) {
        return ctx.num(d.charCodeAt(0) - 0x660);
      });
    }
    function name(id) {
      return T.items[id][0];
    }
    function sizeName(id) {
      return digits(T.sizes[id]);
    }
    function countText(n) {
      var form = n === 0 ? 'zero' : new Intl.PluralRules(ctx.lang === 'en' ? 'en' : 'ar').select(n);
      return fill(T.count[form] || T.count.other, { n: ctx.num(n) });
    }
    function noteOf(d) {
      var item = find(d.item);
      var parts = [];
      if (sizesOf(item)) parts.push(sizeName(d.size));
      if (d.meal && item.meal) parts.push(fill(T.mealNote, { drink: T.drinks[d.drink] }));
      d.extras.forEach(function (x) {
        parts.push(T.extra[x]);
      });
      d.without.forEach(function (x) {
        parts.push(T.without[x]);
      });
      return parts.join(T.sep);
    }
    function lines() {
      return S.lines.map(function (l) {
        return { id: l.id, label: name(l.item), note: noteOf(l), qty: l.qty, price: unit(l) };
      });
    }
    var sum = pk.sum(lines());

    // The focus on the key named k once the next drawing is on screen.
    function focus(k) {
      pk.focus(k);
    }

    function toast(text) {
      var at = Date.now();
      ctx.set({ toast: { text: text, at: at } });
      ctx.later(2600, function (st) {
        if (st.toast && st.toast.at === at) st.toast = null;
      });
    }
    function primary(label, k, run) {
      var b = keyed(ctx.button(label), k);
      b.classList.add('ko-cta');
      if (b.tagName === 'BUTTON') b.type = 'button';
      if (typeof run === 'function') b.addEventListener('click', run);
      return b;
    }
    // A key that keeps its kiosk size and look (the kit's), with a drawing or glyph.
    function choice(k, pic, title, sub, run) {
      var b = keyed(el('button', 'ko-choice'), k);
      b.type = 'button';
      b.appendChild(pic);
      b.appendChild(el('strong', null, title));
      if (sub) b.appendChild(el('span', 'ko-choice-sub', sub));
      b.addEventListener('click', run);
      return b;
    }
    // Arrows move through a group of radios (and choose), the way a radio group does.
    function rove(box, sel) {
      box.addEventListener('keydown', function (e) {
        var prev = ctx.lang === 'en' ? 'ArrowLeft' : 'ArrowRight';
        var next = ctx.lang === 'en' ? 'ArrowRight' : 'ArrowLeft';
        var step = e.key === next || e.key === 'ArrowDown' ? 1 : e.key === prev || e.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        var list = Array.prototype.slice.call(box.querySelectorAll(sel));
        var at = list.indexOf(box.getRootNode().activeElement);
        if (at === -1) return;
        e.preventDefault();
        var to = list[(at + step + list.length) % list.length];
        to.focus();
        to.click();
      });
    }

    /* ---- moving through the order ---- */
    function begin() {
      ctx.set(function (st) {
        reset(st);
        st.phase = 'where';
        st.touched = Date.now();
      });
      focus('ko-where-in');
    }
    function startOver() {
      ctx.set(function (st) {
        reset(st);
      });
      focus('ko-lang-' + ctx.lang);
    }
    function openItem(id, line) {
      var item = find(id);
      var sizes = sizesOf(item);
      ctx.set({
        item: line
          ? {
              item: id,
              size: line.size,
              meal: line.meal,
              drink: line.drink,
              extras: line.extras.slice(),
              without: line.without.slice(),
              qty: line.qty,
              edit: line.id
            }
          : {
              item: id,
              size: sizes ? sizes[0][0] : null,
              meal: false,
              drink: 0,
              extras: [],
              without: [],
              qty: 1,
              edit: 0
            }
      });
    }
    function closeItem() {
      var d = S.item;
      ctx.set({ item: null });
      if (d) focus(d.edit ? 'ko-line-' + d.edit : 'ko-tile-' + d.item);
    }
    function draft(patch) {
      ctx.set(function (st) {
        if (!st.item) return;
        if (typeof patch === 'function') patch(st.item);
        else
          Object.keys(patch).forEach(function (k) {
            st.item[k] = patch[k];
          });
      });
    }
    function addItem() {
      var d = S.item;
      if (!d) return;
      var label = name(d.item);
      ctx.set(function (st) {
        var line = {
          id: d.edit || st.seq++,
          item: d.item,
          size: d.size,
          meal: d.meal,
          drink: d.drink,
          extras: d.extras.slice(),
          without: d.without.slice(),
          qty: d.qty
        };
        if (d.edit)
          st.lines = st.lines.map(function (l) {
            return l.id === d.edit ? line : l;
          });
        else st.lines.push(line);
        st.item = null;
      });
      toast(fill(d.edit ? T.saved : T.added, { item: label }));
      focus(d.edit ? 'ko-line-' + d.edit : 'ko-tile-' + d.item);
    }
    function addPlain(id) {
      var item = find(id);
      var sizes = sizesOf(item);
      S.lines.push({
        id: S.seq++,
        item: id,
        size: sizes ? sizes[0][0] : null,
        meal: false,
        drink: 0,
        extras: [],
        without: [],
        qty: 1
      });
    }
    function review() {
      if (!S.lines.length) return;
      if (!S.upsold) {
        ctx.set({ upsell: true, upsold: true });
        return;
      }
      ctx.set({ phase: 'review' });
      focus('ko-pay');
    }
    function payCard() {
      var tok = Date.now();
      ctx.set({ phase: 'card', paid: 'card', tok: tok });
      focus('ko-card-cancel');
      ctx.later(2200, function (st) {
        if (st.phase !== 'card' || st.tok !== tok) return;
        st.phase = 'approved';
        ctx.later(1400, function (s2) {
          if (s2.phase === 'approved' && s2.tok === tok) done(s2, tok);
        });
      });
    }
    function payCounter() {
      var tok = Date.now();
      ctx.set(function (st) {
        st.paid = 'counter';
        done(st, tok);
      });
      focus('ko-done');
    }
    function done(st, tok) {
      st.phase = 'done';
      st.tok = tok;
      st.idle = null;
      st.help = false;
      ctx.later(BACK, function (s2) {
        if (s2.phase === 'done' && s2.tok === tok) reset(s2, true);
      });
    }

    /* ---- the idle timer: 30 s with no touch, then 20 s to answer ---- */
    var waiting = ['where', 'menu', 'review', 'pay'].indexOf(S.phase) !== -1;
    function check(st) {
      st.armed = false;
      if (['where', 'menu', 'review', 'pay'].indexOf(st.phase) === -1 || st.idle) return;
      var gone = Date.now() - (st.touched || 0);
      if (gone >= IDLE - 50) {
        var tok = Date.now();
        st.idle = { left: COUNT, tok: tok };
        st.item = null;
        st.upsell = false;
        st.help = false;
        ctx.later(1000, function tick(s2) {
          if (!s2.idle || s2.idle.tok !== tok) return;
          s2.idle.left -= 1;
          if (s2.idle.left <= 0) reset(s2);
          else ctx.later(1000, tick);
        });
      } else {
        st.armed = true;
        ctx.later(IDLE - gone, check);
      }
    }
    if (waiting && !S.idle && !S.armed && ctx.live) {
      S.armed = true;
      if (!S.touched) S.touched = Date.now();
      ctx.later(Math.max(50, IDLE - (Date.now() - S.touched)), check);
    }

    /* ---- the top bar ---- */
    function bar() {
      var logo = el('span', 'ko-logo');
      logo.setAttribute('aria-hidden', 'true');
      logo.appendChild(art('burger'));
      var help = pk.key(T.help.key, {
        glyph: 'access',
        tone: 'ghost',
        k: 'ko-help',
        run: function () {
          ctx.set({ help: true });
        }
      });
      help.classList.add('ko-help');
      return pk.bar({
        title: T.brand,
        sub: S.phase === 'where' ? null : S.mode === 'in' ? T.where.in : T.where.out,
        start: logo,
        end: help
      });
    }

    /* ---- the screens ---- */
    var main = [];
    var side = null;
    var withBar = true;
    var reader = { state: 'idle', text: T.reader.idle };
    var ticket = null;

    if (S.phase === 'attract') {
      withBar = false;
      var hero = el('span', 'ko-hero');
      hero.appendChild(art('burger'));
      var deal = el('span', 'ko-deal');
      deal.appendChild(el('span', 'ko-deal-label', T.attract.deal));
      var dealNow = el('strong', 'ko-deal-now');
      dealNow.appendChild(pk.money(MEAL));
      deal.appendChild(dealNow);
      var dealWas = el('s', 'ko-deal-was');
      dealWas.appendChild(pk.money(MEAL_WAS));
      deal.appendChild(dealWas);
      hero.appendChild(deal);
      main.push(
        pk.attract({
          title: T.attract.title,
          sub: fill(T.attract.sub, { a: ctx.moneyText(MEAL), b: ctx.moneyText(MEAL_WAS) }),
          cta: T.attract.cta,
          art: hero,
          k: 'ko-attract',
          onStart: begin
        })
      );
      var langs = el('div', 'ko-langs');
      langs.setAttribute('role', 'group');
      langs.setAttribute('aria-label', T.attract.lang);
      langs.appendChild(el('span', 'ko-langs-label', T.attract.lang));
      var row = el('div', 'ko-langs-row');
      // The preview's language is the chosen one: the identity's main key; the other is a plain key. Both start.
      LANGS.forEach(function (l, i) {
        var on = l === ctx.lang;
        var label = T.attract.langs[i];
        var b = on ? primary(label, 'ko-lang-' + l, begin) : pk.key(label, { k: 'ko-lang-' + l, run: begin });
        if (/^[a-z]/i.test(label)) b.setAttribute('lang', 'en');
        b.classList.add('ko-lang');
        if (on) b.setAttribute('aria-current', 'true');
        row.appendChild(b);
      });
      langs.appendChild(row);
      main.push(langs);
    } else if (S.phase === 'where') {
      var whereBox = el('section', 'ko-step');
      whereBox.appendChild(el('h2', 'ko-h', T.where.title));
      whereBox.appendChild(el('p', 'ko-lead', T.where.sub));
      var two = el('div', 'ko-choices');
      [
        ['in', 'tray'],
        ['out', 'bag']
      ].forEach(function (c) {
        two.appendChild(
          choice('ko-where-' + c[0], art(c[1]), T.where[c[0]], T.where[c[0] + 'Sub'], function () {
            ctx.set({ mode: c[0], phase: 'menu' });
            focus('ko-cat-' + S.cat);
          })
        );
      });
      whereBox.appendChild(two);
      var back = pk.key(T.where.back, { glyph: 'back', tone: 'ghost', k: 'ko-where-back', run: startOver });
      back.classList.add('ko-back');
      whereBox.appendChild(back);
      main.push(whereBox);
    } else if (S.phase === 'menu') {
      var menu = el('div', 'ko-menu');
      var rail = el('nav', 'ko-rail');
      rail.setAttribute('aria-label', T.menu);
      var cats = pk.cats(
        CATS.map(function (c) {
          return { id: c[0], label: T.cats[c[0]], glyph: art(c[1]) };
        }),
        S.cat,
        function (id) {
          ctx.set({ cat: id });
          ctx.reveal(0);
        },
        { k: 'ko-cat', label: T.menu }
      );
      // Down the side, the arrows up and down move too.
      cats.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        var list = Array.prototype.slice.call(cats.querySelectorAll('.ps-cat'));
        var at = list.indexOf(cats.getRootNode().activeElement);
        if (at === -1) return;
        e.preventDefault();
        list[Math.max(0, Math.min(list.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
      });
      rail.appendChild(cats);
      menu.appendChild(rail);
      var list = el('section', 'ko-list');
      var catInfo = CATS.filter(function (c) {
        return c[0] === S.cat;
      })[0];
      list.appendChild(el('h2', 'ko-cat-h', T.cats[S.cat]));
      var shown = MENU.filter(function (m) {
        return m.cat === S.cat;
      });
      var inOrder = function (id) {
        return S.lines
          .filter(function (l) {
            return l.item === id;
          })
          .reduce(function (n, l) {
            return n + l.qty;
          }, 0);
      };
      var tiles = pk.tiles(
        shown.map(function (m) {
          return {
            id: m.id,
            label: name(m.id),
            sub: T.items[m.id][1],
            price: m.price,
            tone: catInfo[2],
            mark: art(m.art),
            badge: m.badge && !m.soldOut ? T.badge[m.badge] : null,
            soldOut: m.soldOut,
            count: inOrder(m.id)
          };
        }),
        {
          k: 'ko-tile',
          label: T.cats[S.cat],
          cols: 2,
          onPick: function (id) {
            openItem(id);
          }
        }
      );
      // The calories under each description (Saudi menus show them).
      Array.prototype.forEach.call(tiles.querySelectorAll('.ps-tile'), function (t, i) {
        var words = t.querySelector('.ps-tile-words');
        if (words) words.appendChild(el('span', 'ko-kcal', fill(T.kcal, { n: ctx.num(shown[i].kcal) })));
      });
      list.appendChild(tiles);
      menu.appendChild(list);
      main.push(menu);

      // The order bar.
      var obar = el('div', 'ko-obar');
      var info = el('div', 'ko-obar-sum');
      info.setAttribute('role', 'status');
      var cart = el('span', 'ko-cart');
      cart.setAttribute('aria-hidden', 'true');
      cart.appendChild(pk.glyph('cart'));
      if (sum.count) cart.appendChild(el('span', 'ko-cart-n', ctx.num(sum.count)));
      info.appendChild(cart);
      var words = el('div', 'ko-obar-words');
      if (sum.count) {
        words.appendChild(el('span', 'ko-obar-count', T.bar.mine + ' · ' + countText(sum.count)));
        var tot = el('strong', 'ko-obar-total');
        tot.appendChild(pk.money(sum.due));
        words.appendChild(tot);
      } else words.appendChild(el('span', 'ko-obar-empty', T.bar.empty));
      info.appendChild(words);
      obar.appendChild(info);
      if (sum.count) {
        var cancel = pk.key(T.bar.cancel, {
          glyph: 'trash',
          tone: 'ghost',
          label: T.bar.cancel,
          k: 'ko-cancel',
          run: startOver
        });
        cancel.classList.add('ko-cancel');
        obar.appendChild(cancel);
      }
      var go = primary(T.bar.review, 'ko-review', review);
      if (!sum.count) {
        go.disabled = true;
        go.setAttribute('aria-disabled', 'true');
      }
      obar.appendChild(go);
      side = obar;
    } else if (S.phase === 'review') {
      var rev = el('section', 'ko-rev');
      var head = el('div', 'ko-rev-head');
      head.appendChild(el('h2', 'ko-h ko-h--start', T.review.title));
      var modeKey = keyed(el('button', 'ko-mode'), 'ko-mode');
      modeKey.type = 'button';
      modeKey.appendChild(art(S.mode === 'in' ? 'tray' : 'bag'));
      modeKey.appendChild(el('span', null, fill(T.review.mode, { m: S.mode === 'in' ? T.where.in : T.where.out })));
      modeKey.appendChild(el('span', 'ko-mode-change', T.review.change));
      modeKey.addEventListener('click', function () {
        ctx.set({ mode: S.mode === 'in' ? 'out' : 'in' });
      });
      head.appendChild(modeKey);
      rev.appendChild(head);
      var box = el('div', 'ko-rev-list');
      var ls = pk.lines(lines(), {
        k: 'ko-line',
        empty: T.review.empty,
        emptyHint: T.review.emptyHint,
        onSelect: function (id) {
          var l = S.lines.filter(function (x) {
            return x.id === id;
          })[0];
          if (l) openItem(l.item, l);
        },
        onQty: function (id, q) {
          ctx.set(function (st) {
            st.lines.forEach(function (l) {
              if (l.id === id) l.qty = Math.min(9, q);
            });
          });
        },
        onRemove: function (id) {
          ctx.set(function (st) {
            st.lines = st.lines.filter(function (l) {
              return l.id !== id;
            });
          });
          focus('ko-more');
        }
      });
      // An «Edit» key on each line (its name opens the same dialog).
      Array.prototype.forEach.call(ls.querySelectorAll('.ps-line'), function (li, i) {
        var l = S.lines[i];
        var ed = keyed(el('button', 'ko-edit'), 'ko-edit-' + l.id);
        ed.type = 'button';
        ed.appendChild(pk.glyph('note'));
        ed.appendChild(el('span', null, T.review.edit));
        ed.setAttribute('aria-label', fill(T.review.editOf, { item: name(l.item) }));
        ed.addEventListener('click', function () {
          openItem(l.item, l);
        });
        li.appendChild(ed);
      });
      box.appendChild(ls);
      rev.appendChild(box);
      main.push(rev);

      var rs = el('div', 'ko-rev-side');
      var totals = pk.totals(sum);
      totals.setAttribute('aria-live', 'polite');
      rs.appendChild(totals);
      var acts = el('div', 'ko-row');
      var more = pk.key(T.review.more, {
        glyph: 'plus',
        k: 'ko-more',
        run: function () {
          ctx.set({ phase: 'menu' });
          focus('ko-cat-' + S.cat);
        }
      });
      acts.appendChild(more);
      var pay = primary(T.review.pay, 'ko-pay', function () {
        if (!S.lines.length) return;
        ctx.set({ phase: 'pay' });
        focus('ko-pay-card');
      });
      pay.appendChild(el('span', 'ko-cta-sep', '·'));
      pay.appendChild(pk.money(sum.due));
      if (!sum.count) {
        pay.disabled = true;
        pay.setAttribute('aria-disabled', 'true');
      }
      acts.appendChild(pay);
      rs.appendChild(acts);
      side = rs;
    } else if (S.phase === 'pay') {
      var payBox = el('section', 'ko-step');
      payBox.appendChild(el('h2', 'ko-h', T.pay.title));
      var due = el('div', 'ko-due');
      due.appendChild(el('span', null, T.pay.due));
      var dueN = el('strong', 'ko-due-n');
      dueN.appendChild(pk.money(sum.due));
      due.appendChild(dueN);
      payBox.appendChild(due);
      var ways = el('div', 'ko-choices');
      var cardPic = el('span', 'ko-glyph-pic');
      cardPic.appendChild(pk.glyph('card'));
      ways.appendChild(choice('ko-pay-card', cardPic, T.pay.card, T.pay.cardSub, payCard));
      var cashPic = el('span', 'ko-glyph-pic');
      cashPic.appendChild(pk.glyph('cash'));
      ways.appendChild(choice('ko-pay-counter', cashPic, T.pay.counter, T.pay.counterSub, payCounter));
      payBox.appendChild(ways);
      var payBack = pk.key(T.pay.back, {
        glyph: 'back',
        tone: 'ghost',
        k: 'ko-pay-back',
        run: function () {
          ctx.set({ phase: 'review' });
          focus('ko-pay');
        }
      });
      payBack.classList.add('ko-back');
      payBox.appendChild(payBack);
      main.push(payBox);
    } else if (S.phase === 'card' || S.phase === 'approved') {
      var ok = S.phase === 'approved';
      reader = ok
        ? { state: 'ok', text: T.reader.ok }
        : { state: 'wait', text: ctx.moneyText(sum.due) + ' · ' + T.reader.present };
      var wait = el('section', 'ko-wait');
      var tap = el('span', 'ko-tap' + (ok ? ' ko-tap--ok' : ''));
      tap.appendChild(pk.glyph(ok ? 'check' : 'tap'));
      wait.appendChild(tap);
      wait.appendChild(el('h2', 'ko-h', ok ? T.card.ok : T.card.title));
      var amt = el('strong', 'ko-due-n');
      amt.appendChild(pk.money(sum.due));
      wait.appendChild(amt);
      var stateTag = el('span', 'ko-state' + (ok ? ' ko-state--ok' : ''), ok ? T.reader.ok : T.card.wait);
      stateTag.setAttribute('role', 'status');
      wait.appendChild(stateTag);
      if (!ok) {
        var hint = el('p', 'ko-lead ko-hint');
        hint.appendChild(el('span', null, T.card.hint));
        hint.appendChild(arrowDown());
        wait.appendChild(hint);
        var stop = pk.key(T.card.cancel, {
          tone: 'ghost',
          k: 'ko-card-cancel',
          run: function () {
            ctx.set({ phase: 'pay', tok: 0 });
            focus('ko-pay-card');
          }
        });
        stop.classList.add('ko-back');
        wait.appendChild(stop);
      }
      main.push(wait);
    } else if (S.phase === 'done') {
      var paidCard = S.paid === 'card';
      if (paidCard) reader = { state: 'ok', text: T.reader.ok };
      var when = ctx.date(new Date(2026, 11, 9));
      ticket = pk.ticket({
        title: T.ticket.title,
        big: ctx.num(S.number),
        sub:
          (S.mode === 'in' ? T.where.in : T.where.out) +
          ' · ' +
          fill(paidCard ? T.ticket.paid : T.ticket.payAt, { a: ctx.moneyText(sum.due) })
      });
      ticket.appendChild(el('span', 'ps-ticket-sub', when));
      var fin = el('section', 'ko-done');
      fin.setAttribute('aria-live', 'polite');
      var mark = el('span', 'ko-okmark' + (paidCard ? '' : ' ko-okmark--wait'));
      mark.appendChild(pk.glyph(paidCard ? 'check' : 'receipt'));
      fin.appendChild(mark);
      fin.appendChild(el('h2', 'ko-h', paidCard ? T.done.paid : T.done.counter));
      var numCard = el('div', 'ko-num-card');
      numCard.appendChild(el('span', 'ko-num-label', T.done.number));
      numCard.appendChild(el('strong', 'ko-num', ctx.num(S.number)));
      fin.appendChild(numCard);
      var notes = el('ul', 'ko-notes');
      function note(g, text) {
        var li = el('li');
        li.appendChild(pk.glyph(g));
        li.appendChild(el('span', null, text));
        notes.appendChild(li);
      }
      if (!paidCard) note('cash', T.done.payNow);
      note('clock', T.done.watch);
      note(S.mode === 'in' ? 'table' : 'home', S.mode === 'in' ? T.done.dineIn : T.done.takeAway);
      note('print', T.done.take);
      fin.appendChild(notes);
      fin.appendChild(
        primary(T.done.ok, 'ko-done', function () {
          ctx.set(function (st) {
            reset(st, true);
          });
          focus('ko-lang-' + ctx.lang);
        })
      );
      fin.appendChild(el('p', 'ko-soon', T.done.soon));
      main.push(fin);
    }

    var screen = pk.screen({
      kiosk: true,
      className: 'ko-screen ko-screen--' + S.phase + (S.big ? ' ko-big' : ''),
      label: T.screen,
      bar: withBar ? bar() : null,
      main: main,
      side: side
    });

    /* ---- the dialogs over the screen ---- */
    var over = [];
    if (S.item) over = over.concat(itemDialog());
    else if (S.upsell) over = over.concat(upsellDialog());
    if (S.help && !S.idle) over = over.concat(helpDialog());
    if (S.idle)
      over = over.concat(
        pk.idle({
          left: S.idle.left,
          total: COUNT,
          k: 'ko-idle',
          onStay: function () {
            ctx.set({ idle: null, touched: Date.now() });
          },
          onEnd: startOver
        })
      );
    // The toast sits just above the order bar (or at the foot of the screen), clear of what it reports on.
    if (S.toast) {
      var sideBox = screen.querySelector('.ps-side');
      (sideBox || screen).appendChild(pk.toast(S.toast.text, { k: 'ko-toast' }));
    }
    over.forEach(function (n) {
      screen.appendChild(n);
    });

    // Any touch or key on the screen restarts the idle wait (without drawing again).
    function touch() {
      S.touched = Date.now();
    }
    screen.addEventListener('pointerdown', touch, true);
    screen.addEventListener('keydown', touch, true);

    return pk.frame({ kind: 'kiosk', brand: T.brand, screen: screen, reader: reader, ticket: ticket, label: T.device });

    /* ---- the item dialog ---- */
    function itemDialog() {
      var d = S.item;
      var item = find(d.item);
      var body = [];

      var intro = el('div', 'ko-intro');
      var pic = el('span', 'ko-intro-art');
      pic.appendChild(art(item.art));
      intro.appendChild(pic);
      var iw = el('div', 'ko-intro-words');
      iw.appendChild(el('p', 'ko-intro-desc', T.items[item.id][1]));
      var meta = el('p', 'ko-intro-meta');
      meta.appendChild(pk.money(item.price));
      meta.appendChild(el('span', 'ko-kcal', fill(T.kcal, { n: ctx.num(item.kcal) })));
      iw.appendChild(meta);
      intro.appendChild(iw);
      body.push(intro);

      function section(title, nodes, noteText) {
        var s = el('section', 'ko-sec');
        var h = el('h4', 'ko-sec-h');
        h.appendChild(el('span', null, title));
        if (noteText) h.appendChild(el('span', 'ko-sec-note', noteText));
        s.appendChild(h);
        (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) {
          s.appendChild(n);
        });
        return s;
      }
      function option(kind, k, on, title, price, run) {
        var b = keyed(el('button', 'ko-opt'), k);
        b.type = 'button';
        b.setAttribute('role', kind);
        b.setAttribute('aria-checked', String(on));
        var tick = el('span', 'ko-tick ko-tick--' + kind);
        tick.setAttribute('aria-hidden', 'true');
        if (on && kind === 'checkbox') tick.appendChild(pk.glyph('check'));
        b.appendChild(tick);
        var w = el('span', 'ko-opt-words');
        w.appendChild(el('span', 'ko-opt-name', title));
        if (price) w.appendChild(price);
        b.appendChild(w);
        b.addEventListener('click', run);
        return b;
      }
      function plus(n) {
        var p = el('span', 'ko-opt-price');
        p.appendChild(document.createTextNode('+ '));
        p.appendChild(pk.money(n));
        return p;
      }

      var sizes = sizesOf(item);
      if (sizes) {
        var sg = el('div', 'ko-opts');
        sg.style.setProperty('--ko-cols', String(sizes.length));
        sg.setAttribute('role', 'radiogroup');
        sg.setAttribute('aria-label', T.dlg.size);
        sizes.forEach(function (s) {
          var on = d.size === s[0];
          var price = el('span', 'ko-opt-price');
          price.appendChild(pk.money(item.price + s[1]));
          var b = option('radio', 'ko-size-' + s[0], on, sizeName(s[0]), price, function () {
            draft({ size: s[0] });
          });
          b.tabIndex = on ? 0 : -1;
          sg.appendChild(b);
        });
        rove(sg, '.ko-opt');
        body.push(section(T.dlg.size, sg));
      }

      if (item.meal) {
        var mealKey = keyed(el('button', 'ko-opt ko-meal'), 'ko-meal');
        mealKey.type = 'button';
        mealKey.setAttribute('role', 'checkbox');
        mealKey.setAttribute('aria-checked', String(!!d.meal));
        var mt = el('span', 'ko-tick ko-tick--checkbox');
        mt.setAttribute('aria-hidden', 'true');
        if (d.meal) mt.appendChild(pk.glyph('check'));
        mealKey.appendChild(mt);
        mealKey.appendChild(art('meal'));
        var mw = el('span', 'ko-opt-words');
        mw.appendChild(el('span', 'ko-opt-name', T.dlg.meal));
        mw.appendChild(el('span', 'ko-opt-sub', T.dlg.mealSub));
        mealKey.appendChild(mw);
        var mp = el('span', 'ko-meal-price');
        mp.appendChild(el('span', 'ko-meal-deal', T.dlg.mealDeal));
        mp.appendChild(plus(MEAL));
        var was = el('s', 'ko-was');
        was.appendChild(pk.money(MEAL_WAS));
        mp.appendChild(was);
        mealKey.appendChild(mp);
        mealKey.addEventListener('click', function () {
          draft({ meal: !d.meal });
        });
        var mealNodes = [mealKey];
        if (d.meal) {
          var dg = el('div', 'ko-chips');
          dg.setAttribute('role', 'radiogroup');
          dg.setAttribute('aria-label', T.dlg.drink);
          T.drinks.forEach(function (dn, i) {
            var on = d.drink === i;
            var c = keyed(el('button', 'ko-chip', dn), 'ko-drink-' + i);
            c.type = 'button';
            c.setAttribute('role', 'radio');
            c.setAttribute('aria-checked', String(on));
            c.tabIndex = on ? 0 : -1;
            c.addEventListener('click', function () {
              draft({ drink: i });
            });
            dg.appendChild(c);
          });
          rove(dg, '.ko-chip');
          var dl = el('p', 'ko-chips-label', T.dlg.drink);
          dl.setAttribute('aria-hidden', 'true');
          mealNodes.push(dl, dg);
        }
        body.push(section(T.dlg.mealSec, mealNodes));
      }

      var extras = extrasOf(item);
      if (extras.length) {
        var eg = el('div', 'ko-opts');
        eg.style.setProperty('--ko-cols', String(extras.length === 4 ? 2 : extras.length));
        eg.setAttribute('role', 'group');
        eg.setAttribute('aria-label', T.dlg.extras);
        extras.forEach(function (x) {
          var on = d.extras.indexOf(x[0]) !== -1;
          eg.appendChild(
            option('checkbox', 'ko-extra-' + x[0], on, T.extra[x[0]], plus(x[1]), function () {
              draft(function (it) {
                it.extras = on
                  ? it.extras.filter(function (y) {
                      return y !== x[0];
                    })
                  : it.extras.concat([x[0]]);
              });
            })
          );
        });
        body.push(section(T.dlg.extras, eg));
      }

      if (item.out) {
        var og = el('div', 'ko-opts');
        og.style.setProperty('--ko-cols', String(item.out.length === 4 ? 2 : item.out.length));
        og.setAttribute('role', 'group');
        og.setAttribute('aria-label', T.dlg.without);
        item.out.forEach(function (x) {
          var on = d.without.indexOf(x) !== -1;
          og.appendChild(
            option('checkbox', 'ko-out-' + x, on, T.without[x], null, function () {
              draft(function (it) {
                it.without = on
                  ? it.without.filter(function (y) {
                      return y !== x;
                    })
                  : it.without.concat([x]);
              });
            })
          );
        });
        body.push(section(T.dlg.without, og, T.dlg.withoutNote));
      }

      var qty = el('div', 'ko-qty');
      qty.appendChild(el('span', 'ko-qty-label', T.dlg.qty));
      qty.appendChild(
        pk.stepper(d.qty, {
          min: 1,
          max: 9,
          label: name(item.id),
          k: 'ko-qty',
          onChange: function (q) {
            draft({ qty: Math.max(1, Math.min(9, q)) });
          }
        })
      );
      var add = primary(d.edit ? T.dlg.save : T.dlg.add, 'ko-add', addItem);
      add.appendChild(el('span', 'ko-cta-sep', '·'));
      add.appendChild(pk.money(cents(unit(d) * d.qty)));
      var nodes = pk.modal(body, {
        title: name(item.id),
        wide: true,
        k: 'ko-item',
        onClose: closeItem,
        actions: [qty, add]
      });
      nodes[1].classList.add('ko-item');
      return nodes;
    }

    /* ---- the upsell, once ---- */
    function upsellDialog() {
      function toReview() {
        ctx.set({ upsell: false, phase: 'review' });
        focus('ko-pay');
      }
      var wrap = el('div', 'ko-ups-wrap');
      wrap.appendChild(el('p', 'ko-lead', T.upsell.sub));
      var grid = el('div', 'ko-ups');
      UPSELL.forEach(function (id) {
        var item = find(id);
        var card = el('div', 'ko-ups-card');
        card.appendChild(art(item.art));
        card.appendChild(el('strong', 'ko-ups-name', name(id)));
        var meta = el('span', 'ko-ups-meta');
        meta.appendChild(pk.money(item.price));
        meta.appendChild(el('span', 'ko-kcal', fill(T.kcal, { n: ctx.num(item.kcal) })));
        card.appendChild(meta);
        var addKey = pk.key(T.upsell.add, {
          glyph: 'plus',
          tone: 'primary',
          k: 'ko-ups-' + id,
          label: T.upsell.add + ' ' + name(id),
          run: function () {
            ctx.set(function (st) {
              addPlain(id);
              st.upsell = false;
              st.phase = 'review';
            });
            toast(fill(T.added, { item: name(id) }));
            focus('ko-pay');
          }
        });
        card.appendChild(addKey);
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
      var no = pk.key(T.upsell.no, { tone: 'ghost', k: 'ko-ups-no', run: toReview });
      no.setAttribute('data-autofocus', '');
      var nodes = pk.modal(wrap, { title: T.upsell.title, k: 'ko-upsell', onClose: toReview, actions: [no] });
      nodes[1].classList.add('ko-upsell');
      return nodes;
    }

    /* ---- help ---- */
    function helpDialog() {
      function close() {
        ctx.set({ help: false });
        focus('ko-help');
      }
      var wrap = el('div', 'ko-helps');
      var staff = keyed(el('button', 'ko-opt ko-help-row'), 'ko-staff');
      staff.type = 'button';
      var sg = el('span', 'ko-help-pic');
      sg.appendChild(pk.glyph('person'));
      staff.appendChild(sg);
      var sw = el('span', 'ko-opt-words');
      sw.appendChild(el('span', 'ko-opt-name', T.help.staff));
      sw.appendChild(el('span', 'ko-opt-sub', T.help.staffSub));
      staff.appendChild(sw);
      staff.addEventListener('click', function () {
        ctx.set({ help: false });
        toast(T.help.staffDone);
        focus('ko-help');
      });
      wrap.appendChild(staff);
      var big = keyed(el('button', 'ko-opt ko-help-row'), 'ko-big');
      big.type = 'button';
      big.setAttribute('role', 'switch');
      big.setAttribute('aria-checked', String(!!S.big));
      var bg = el('span', 'ko-help-pic');
      bg.appendChild(pk.glyph('access'));
      big.appendChild(bg);
      var bw = el('span', 'ko-opt-words');
      bw.appendChild(el('span', 'ko-opt-name', T.help.big));
      bw.appendChild(el('span', 'ko-opt-sub', T.help.bigSub));
      big.appendChild(bw);
      var track = el('span', 'ko-switch');
      track.setAttribute('aria-hidden', 'true');
      big.appendChild(track);
      big.addEventListener('click', function () {
        ctx.set({ big: !S.big });
      });
      wrap.appendChild(big);
      var ok = pk.key(T.help.done, { tone: 'primary', k: 'ko-help-done', run: close });
      ok.classList.add('ko-wide-key');
      return pk.modal(wrap, { title: T.help.title, k: 'ko-helpbox', onClose: close, actions: [ok] });
    }
  }

  var CSS = [
    // the kiosk's text: large
    '.ps-screen.ko-screen { font-size: 20px; line-height: 1.45; }',
    '.ko-screen .ps-main { padding: 22px 26px; gap: 20px; }',
    '.ko-screen .ps-bar { min-block-size: 92px; padding-inline: 24px; }',
    '.ko-screen .ps-bar-title { font-size: 25px; }',
    '.ko-screen .ps-bar-sub { font-size: 17px; }',
    '.ko-logo { display: grid; place-items: center; inline-size: 56px; block-size: 56px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); }',
    '.ko-logo .ko-art { inline-size: 40px; block-size: 40px; }',
    '.ko-help { padding-inline: 16px; font-size: 18px; font-weight: 600; color: var(--color-muted-text); }',
    '.ko-art { display: inline-grid; flex: none; inline-size: 64px; block-size: 64px; }',
    '.ko-art svg { inline-size: 100%; block-size: 100%; overflow: visible; }',
    '.ko-cta { min-block-size: 72px; padding-inline: 28px; font-size: 21px; font-weight: 700; gap: 10px; }',
    '.ko-cta-sep { opacity: 0.6; }',
    '.ko-h { margin: 0; font: 800 38px/1.25 var(--font-heading); text-align: center; overflow-wrap: anywhere; }',
    '.ko-h--start { text-align: start; }',
    '.ko-lead { margin: 0; font-size: 20px; color: var(--color-muted-text); text-align: center; }',
    '.ko-back { justify-self: center; color: var(--color-muted-text); }',
    '.ko-kcal { font: 500 15px var(--font-numerals); color: var(--color-muted-text); }',
    // the attract screen and its offer
    '.ko-screen .ps-attract { padding-block: 60px 230px; gap: 26px; }',
    '.ko-screen .ps-attract-art { inline-size: 340px; block-size: 340px; }',
    '.ko-screen .ps-attract-title { max-inline-size: 13ch; font-size: 62px; }',
    '.ko-screen .ps-attract-sub { max-inline-size: 24ch; font-size: 25px; }',
    '.ko-screen .ps-attract-cta { font-size: 25px; }',
    '.ko-hero { position: relative; display: grid; place-items: center; }',
    '.ko-hero .ko-art { inline-size: 210px; block-size: 210px; filter: drop-shadow(0 18px 18px rgb(0 0 0 / 0.22)); }',
    '.ko-deal { position: absolute; inset-block-start: -18px; inset-inline-end: -64px; display: grid; justify-items: center; align-content: center; inline-size: 128px; block-size: 128px; border-radius: 50%; background: var(--color-secondary); color: var(--color-on-secondary); box-shadow: var(--shadow-md); rotate: -10deg; line-height: 1.15; }',
    '.ko-deal-label { font-size: 15px; font-weight: 600; }',
    '.ko-deal-now { font: 800 24px var(--font-numerals); }',
    '.ko-deal-was { font: 500 14px var(--font-numerals); opacity: 0.8; }',
    '.ko-langs { position: absolute; z-index: 6; inset-inline: 0; inset-block-end: 60px; display: grid; justify-items: center; gap: 14px; padding-inline: 24px; pointer-events: none; }',
    '.ko-langs-label { font-size: 18px; color: var(--color-muted-text); }',
    '.ko-langs-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; pointer-events: auto; }',
    '.ko-lang { min-inline-size: 210px; min-block-size: 76px; font-size: 23px; }',
    // dine in or take away; how to pay
    '.ko-step { display: grid; align-content: start; gap: 26px; padding-block: 36px 12px; }',
    '.ko-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }',
    '.ko-choice { display: grid; justify-items: center; align-content: center; gap: 12px; min-block-size: 400px; padding: 28px 20px; border: 2px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-md); text-align: center; transition: transform var(--motion-duration-fast) var(--motion-ease-standard), border-color var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.ko-choice:active { transform: scale(0.98); border-color: var(--color-primary); }',
    '.ko-choice .ko-art { inline-size: 170px; block-size: 170px; }',
    '.ko-choice strong { font: 800 34px/1.2 var(--font-heading); }',
    '.ko-choice-sub { max-inline-size: 18ch; font-size: 18px; color: var(--color-muted-text); }',
    '.ko-glyph-pic { display: grid; place-items: center; inline-size: 150px; block-size: 150px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); }',
    '.ko-glyph-pic .ps-glyph { inline-size: 76px; block-size: 76px; }',
    '.ko-due { display: grid; justify-items: center; gap: 2px; color: var(--color-muted-text); }',
    '.ko-due-n { font: 800 46px/1.2 var(--font-numerals); color: var(--color-on-surface); }',
    // the menu: the categories down the side, the items as tiles
    '.ko-menu { display: grid; grid-template-columns: 158px minmax(0, 1fr); gap: 20px; align-items: start; }',
    '.ko-rail { position: sticky; inset-block-start: 0; }',
    '.ko-rail .ps-cats { flex-direction: column; overflow: visible; gap: 10px; }',
    '.ko-rail .ps-cat { flex-direction: column; justify-content: center; gap: 6px; min-block-size: 128px; padding: 12px 8px; border-radius: var(--radius-lg); font-size: 18px; line-height: 1.25; text-align: center; white-space: normal; overflow-wrap: anywhere; }',
    '.ko-rail .ps-cat .ko-art { inline-size: 58px; block-size: 58px; }',
    '.ko-rail .ps-cat[aria-selected="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); color: var(--color-on-surface); box-shadow: inset 0 0 0 1px var(--color-primary); }',
    '.ko-list { display: grid; gap: 14px; min-inline-size: 0; }',
    '.ko-cat-h { margin: 0; font: 800 30px/1.2 var(--font-heading); }',
    '.ko-screen .ps-tiles { gap: 16px; }',
    '.ko-screen .ps-tile { min-block-size: 0; gap: 10px; padding: 14px 14px 16px; }',
    '.ko-screen .ps-tile-mark { block-size: 128px; border-radius: var(--radius-md); }',
    '.ko-screen .ps-tile-mark .ko-art { inline-size: 104px; block-size: 104px; }',
    '.ko-screen .ps-tile-name { font-size: 21px; }',
    '.ko-screen .ps-tile-sub { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 15px; }',
    '.ko-screen .ps-tile-words { gap: 4px; }',
    '.ko-screen .ps-tile-price { font-size: 22px; font-weight: 700; }',
    '.ko-screen .ps-tile-badge { inset-block-start: 22px; inset-inline-end: 22px; padding: 3px 10px; font-size: 14px; }',
    '.ko-screen .ps-tile-out { inset-block-start: 22px; inset-inline-end: 22px; padding: 3px 10px; font-size: 14px; }',
    // the order bar
    '.ko-screen .ps-side { padding: 16px 24px; box-shadow: 0 -12px 28px -20px rgb(0 0 0 / 0.4); }',
    '.ko-obar { display: flex; align-items: center; gap: 14px; }',
    '.ko-obar-sum { flex: 1; display: flex; align-items: center; gap: 14px; min-inline-size: 0; }',
    '.ko-cart { position: relative; flex: none; display: grid; place-items: center; inline-size: 62px; block-size: 62px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); }',
    '.ko-cart .ps-glyph { inline-size: 30px; block-size: 30px; }',
    '.ko-cart-n { position: absolute; inset-block-start: -4px; inset-inline-end: -4px; display: grid; place-items: center; min-inline-size: 28px; block-size: 28px; padding-inline: 6px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: 700 15px var(--font-numerals); box-shadow: 0 0 0 3px var(--color-surface); }',
    '.ko-obar-words { display: grid; min-inline-size: 0; }',
    '.ko-obar-count { font-size: 16px; color: var(--color-muted-text); }',
    '.ko-obar-total { font: 800 28px/1.2 var(--font-numerals); }',
    '.ko-obar-empty { font-size: 17px; color: var(--color-muted-text); }',
    '.ko-cancel { padding-inline: 14px; font-size: 17px; color: var(--color-muted-text); }',
    // the item dialog
    '.ko-screen .ps-modal { font-size: 19px; }',
    '.ko-screen .ps-modal-title { font-size: 28px; }',
    '.ko-screen .ps-modal-body { gap: 22px; padding-block-end: 22px; }',
    '.ko-intro { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 18px; align-items: center; }',
    '.ko-intro-art { display: grid; place-items: center; inline-size: 120px; block-size: 104px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.ko-intro-art .ko-art { inline-size: 84px; block-size: 84px; }',
    '.ko-intro-words { display: grid; gap: 6px; min-inline-size: 0; }',
    '.ko-intro-desc { margin: 0; color: var(--color-muted-text); }',
    '.ko-intro-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 14px; margin: 0; font: 700 22px var(--font-numerals); }',
    '.ko-sec { display: grid; gap: 12px; }',
    '.ko-sec-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0; font: 700 21px var(--font-heading); }',
    '.ko-sec-note { font: 400 15px var(--font-body); color: var(--color-muted-text); }',
    '.ko-opts { --ko-cols: 3; display: grid; grid-template-columns: repeat(var(--ko-cols), minmax(0, 1fr)); gap: 12px; }',
    '.ko-opt { display: flex; align-items: center; gap: 14px; min-block-size: 76px; padding: 12px 16px; border: 2px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); text-align: start; transition: border-color var(--motion-duration-fast) var(--motion-ease-standard), background var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.ko-opt[aria-checked="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); }',
    '.ko-opt-words { flex: 1; display: grid; gap: 2px; min-inline-size: 0; }',
    '.ko-opt-name { font-weight: 700; line-height: 1.3; }',
    '.ko-opt-sub { font-size: 15px; color: var(--color-muted-text); }',
    '.ko-opt-price { font: 600 16px var(--font-numerals); color: var(--color-muted-text); }',
    '.ko-tick { flex: none; display: grid; place-items: center; inline-size: 30px; block-size: 30px; border: 2px solid var(--color-control-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-on-primary); }',
    '.ko-tick .ps-glyph { inline-size: 20px; block-size: 20px; }',
    '.ko-tick--radio { border-radius: 50%; }',
    '.ko-opt[aria-checked="true"] .ko-tick { border-color: var(--color-primary); background: var(--color-primary); }',
    '.ko-opt[aria-checked="true"] .ko-tick--radio { background: var(--color-surface); box-shadow: inset 0 0 0 6px var(--color-primary); }',
    '.ko-meal { inline-size: 100%; }',
    '.ko-meal .ko-art { inline-size: 64px; block-size: 64px; }',
    '.ko-meal-price { display: grid; justify-items: end; gap: 0; flex: none; text-align: end; }',
    '.ko-meal-deal { padding: 1px 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-secondary) 24%, var(--color-surface)); font-size: 13px; font-weight: 700; }',
    '.ko-meal-price .ko-opt-price { color: var(--color-on-surface); font-size: 18px; font-weight: 700; }',
    '.ko-was { font: 400 14px var(--font-numerals); color: var(--color-muted-text); }',
    '.ko-chips-label { margin: 4px 0 0; font-size: 17px; font-weight: 600; }',
    '.ko-chips { display: flex; flex-wrap: wrap; gap: 10px; }',
    '.ko-chip { min-block-size: 72px; padding-inline: 22px; border: 2px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); font-weight: 600; }',
    '.ko-chip[aria-checked="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
    '.ko-item .ps-modal-foot { justify-content: space-between; align-items: center; gap: 16px; }',
    '.ko-qty { display: flex; align-items: center; gap: 12px; font-weight: 600; }',
    '.ko-item .ko-cta { flex: 1 1 260px; max-inline-size: 400px; min-block-size: 76px; justify-content: center; }',
    // the upsell
    '.ko-ups-wrap { display: grid; gap: 16px; }',
    '.ko-ups-wrap .ko-lead { text-align: start; font-size: 18px; }',
    '.ko-ups { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }',
    '.ko-ups-card { display: grid; justify-items: center; gap: 8px; padding: 18px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); text-align: center; }',
    '.ko-ups-card .ko-art { inline-size: 96px; block-size: 96px; }',
    '.ko-ups-name { font-size: 20px; line-height: 1.3; }',
    '.ko-ups-meta { display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: 10px; font: 700 19px var(--font-numerals); }',
    '.ko-ups-card .ps-key { inline-size: 100%; margin-block-start: 4px; }',
    '.ko-upsell .ps-modal-foot { justify-content: center; }',
    // the review
    '.ko-rev { display: grid; gap: 18px; }',
    '.ko-rev-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; }',
    '.ko-mode { display: inline-flex; align-items: center; gap: 10px; min-block-size: 72px; padding-inline: 14px 20px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); font-size: 17px; font-weight: 600; }',
    '.ko-mode .ko-art { inline-size: 44px; block-size: 44px; }',
    '.ko-mode-change { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.ko-rev-list { border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); overflow: hidden; }',
    '.ko-rev-list .ps-lines { padding: 0; }',
    '.ko-rev-list .ps-line:last-child { border-block-end: 0; }',
    '.ko-rev-list .ps-empty { padding-block: 60px; font-size: 18px; }',
    '.ko-screen .ps-line { grid-template-areas: "w a" "s e"; gap: 12px 16px; padding: 18px 20px; }',
    '.ko-screen .ps-line-name { font-size: 21px; overflow-wrap: anywhere; }',
    '.ko-screen .ps-line-note { font-size: 16px; line-height: 1.45; }',
    '.ko-screen .ps-line-amt { font-size: 21px; font-weight: 700; }',
    '.ko-edit { grid-area: e; justify-self: end; align-self: center; display: inline-flex; align-items: center; gap: 8px; min-block-size: 72px; padding-inline: 18px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); font-size: 18px; font-weight: 600; }',
    '.ko-rev-side { display: grid; gap: 14px; }',
    '.ko-screen .ko-rev-side .ps-totals { padding: 0; border: 0; }',
    '.ko-screen .ps-tot { font-size: 18px; }',
    '.ko-screen .ps-tot--due { font-size: 30px; }',
    '.ko-row { display: flex; flex-wrap: wrap; gap: 14px; }',
    '.ko-row .ko-cta { flex: 1 1 240px; justify-content: center; }',
    // paying at the reader
    '.ko-wait, .ko-done { display: grid; justify-items: center; align-content: center; gap: 22px; min-block-size: 100%; padding-block: 24px; text-align: center; }',
    '.ko-tap { display: grid; place-items: center; inline-size: 210px; block-size: 210px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); box-shadow: 0 0 0 14px color-mix(in srgb, var(--color-primary) 6%, transparent); animation: ko-pulse 1.6s var(--motion-ease-standard) infinite; }',
    '.ko-tap .ps-glyph { inline-size: 104px; block-size: 104px; }',
    '.ko-tap--ok { background: var(--color-success); color: #fff; box-shadow: none; animation: none; }',
    '@keyframes ko-pulse { 50% { box-shadow: 0 0 0 26px color-mix(in srgb, var(--color-primary) 4%, transparent); } }',
    '.ko-state { display: inline-flex; align-items: center; gap: 10px; padding: 10px 20px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-surface)); font-weight: 700; }',
    '.ko-state--ok { background: color-mix(in srgb, var(--color-success) 18%, var(--color-surface)); }',
    '.ko-hint { display: grid; justify-items: center; gap: 8px; }',
    '.ko-down { display: grid; inline-size: 52px; block-size: 52px; color: var(--color-accent-text); animation: ko-nudge 1.4s ease-in-out infinite; }',
    '@keyframes ko-nudge { 50% { translate: 0 8px; } }',
    // the order number
    '.ko-okmark { display: grid; place-items: center; inline-size: 96px; block-size: 96px; border-radius: 50%; background: var(--color-success); color: #fff; }',
    '.ko-okmark--wait { background: var(--color-warning); color: var(--color-on-surface); }',
    '.ko-okmark .ps-glyph { inline-size: 54px; block-size: 54px; }',
    '.ko-num-card { display: grid; justify-items: center; gap: 4px; padding: 20px 56px 24px; border: 2px dashed var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.ko-num-label { font-size: 20px; color: var(--color-muted-text); }',
    '.ko-num { font: 900 116px/1 var(--font-numerals); letter-spacing: 0.02em; }',
    '.ko-notes { display: grid; gap: 12px; inline-size: min(100%, 560px); margin: 0; padding: 0; list-style: none; text-align: start; }',
    '.ko-notes li { display: flex; align-items: flex-start; gap: 14px; padding: 14px 16px; border-radius: var(--radius-md); background: var(--color-surface); font-size: 18px; line-height: 1.45; }',
    '.ko-notes .ps-glyph { inline-size: 28px; block-size: 28px; color: var(--color-accent-text); }',
    '.ko-done .ko-cta { min-inline-size: 260px; justify-content: center; }',
    '.ko-soon { margin: 0; font-size: 16px; color: var(--color-muted-text); }',
    // help
    '.ko-helps { display: grid; gap: 12px; }',
    '.ko-help-row { inline-size: 100%; min-block-size: 92px; }',
    '.ko-help-pic { display: grid; place-items: center; flex: none; inline-size: 56px; block-size: 56px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); }',
    '.ko-help-pic .ps-glyph { inline-size: 28px; block-size: 28px; }',
    '.ko-switch { position: relative; flex: none; inline-size: 60px; block-size: 34px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 22%, var(--color-surface)); transition: background var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.ko-switch::after { content: ""; position: absolute; inset-block-start: 4px; inset-inline-start: 4px; inline-size: 26px; block-size: 26px; border-radius: 50%; background: #fff; box-shadow: var(--shadow-sm); transition: inset-inline-start var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.ko-help-row[aria-checked="true"] .ko-switch { background: var(--color-primary); }',
    '.ko-help-row[aria-checked="true"] .ko-switch::after { inset-inline-start: 30px; }',
    '.ko-screen .ps-side { position: relative; }',
    '.ko-screen .ps-toast { inset-block-end: 26px; inline-size: max-content; max-inline-size: 88%; font-size: 18px; }',
    '.ko-screen .ps-side .ps-toast { inset-block-end: calc(100% + 18px); }',
    '.ko-wide-key { min-inline-size: 180px; }',
    // larger text, from Help
    '.ko-big .ps-main, .ko-big .ps-side, .ko-big .ps-modal-body, .ko-big .ps-modal-foot { zoom: 1.18; }',
    '@media (prefers-reduced-motion: reduce) { .ko-tap, .ko-down { animation: none; } }',
    // a phone-wide window: the kiosk's screen fills the preview
    '@container dv-screen (max-width: 560px) { ' +
      '.ps-screen.ko-screen { font-size: 16px; } ' +
      '.ko-screen .ps-main { padding: 14px; gap: 14px; } ' +
      '.ko-screen .ps-bar { min-block-size: 72px; padding-inline: 12px; } ' +
      '.ko-screen .ps-bar-title { font-size: 19px; } ' +
      '.ko-logo { inline-size: 44px; block-size: 44px; } .ko-logo .ko-art { inline-size: 32px; block-size: 32px; } ' +
      '.ko-screen .ps-attract { padding-block: 32px 190px; padding-inline: 20px; gap: 16px; } ' +
      '.ko-screen .ps-attract-art { inline-size: 200px; block-size: 200px; } ' +
      '.ko-hero .ko-art { inline-size: 130px; block-size: 130px; } ' +
      '.ko-deal { inline-size: 92px; block-size: 92px; inset-inline-end: -30px; } .ko-deal-now { font-size: 18px; } .ko-deal-label, .ko-deal-was { font-size: 12px; } ' +
      '.ko-screen .ps-attract-title { font-size: 36px; } .ko-screen .ps-attract-sub { font-size: 18px; } .ko-screen .ps-attract-cta { font-size: 18px; padding: 14px 24px; } ' +
      '.ko-langs { inset-block-end: 24px; padding-inline: 14px; } .ko-langs-row { flex-wrap: nowrap; gap: 10px; } .ko-lang { min-inline-size: 0; flex: 1 1 0; max-inline-size: 150px; font-size: 19px; } ' +
      '.ko-h { font-size: 27px; } .ko-lead { font-size: 17px; } ' +
      '.ko-step { gap: 18px; padding-block: 12px; } ' +
      '.ko-choices { gap: 12px; } .ko-choice { min-block-size: 230px; padding: 18px 10px; } .ko-choice .ko-art { inline-size: 96px; block-size: 96px; } .ko-choice strong { font-size: 24px; } .ko-choice-sub { font-size: 15px; } ' +
      '.ko-glyph-pic { inline-size: 96px; block-size: 96px; } .ko-glyph-pic .ps-glyph { inline-size: 48px; block-size: 48px; } ' +
      '.ko-due-n { font-size: 34px; } ' +
      '.ko-menu { grid-template-columns: minmax(0, 1fr); gap: 12px; } ' +
      '.ko-rail { position: static; min-inline-size: 0; } ' +
      '.ko-rail .ps-cats { flex-direction: row; overflow-x: auto; overflow-y: hidden; } ' +
      '.ko-rail .ps-cat { flex-direction: row; min-block-size: 72px; padding-inline: 14px 18px; white-space: nowrap; font-size: 16px; } ' +
      '.ko-rail .ps-cat .ko-art { inline-size: 36px; block-size: 36px; } ' +
      '.ko-cat-h { font-size: 24px; } ' +
      '.ko-screen .ps-tiles { gap: 10px; } .ko-screen .ps-tile { padding: 10px 10px 12px; } .ko-screen .ps-tile-mark { block-size: 92px; } .ko-screen .ps-tile-mark .ko-art { inline-size: 76px; block-size: 76px; } ' +
      '.ko-screen .ps-tile-name { font-size: 17px; } .ko-screen .ps-tile-sub { font-size: 13px; } .ko-screen .ps-tile-price { font-size: 18px; } ' +
      '.ko-screen .ps-tile-badge, .ko-screen .ps-tile-out { inset-block-start: 14px; inset-inline-end: 14px; font-size: 12px; } ' +
      '.ko-screen .ps-side { padding: 12px 14px; } ' +
      '.ko-obar { gap: 8px; } .ko-obar .ko-cta { padding-inline: 16px; font-size: 17px; } .ko-cart { inline-size: 48px; block-size: 48px; } .ko-obar-count { display: none; } .ko-obar-empty { font-size: 14px; } .ko-obar-total { font-size: 21px; } .ko-cancel { inline-size: 64px; padding-inline: 0; } .ko-cancel > span:not(.ps-glyph) { display: none; } ' +
      '.ko-screen .ps-modal-title { font-size: 22px; } .ko-screen .ps-modal { font-size: 16px; } ' +
      '.ko-intro { grid-template-columns: 84px minmax(0, 1fr); gap: 12px; } .ko-intro-art { inline-size: 84px; block-size: 76px; } .ko-intro-art .ko-art { inline-size: 60px; block-size: 60px; } ' +
      '.ko-opts { grid-template-columns: minmax(0, 1fr); } .ko-meal { flex-wrap: wrap; } .ko-meal .ko-art { display: none; } ' +
      '.ko-ups { grid-template-columns: minmax(0, 1fr); } .ko-ups-card .ko-art { inline-size: 64px; block-size: 64px; } ' +
      '.ko-screen .ps-line { grid-template-areas: "w a" "s s" "e e"; padding: 14px; } .ko-edit { justify-self: start; } ' +
      '.ko-screen .ps-tot--due { font-size: 24px; } ' +
      '.ko-tap { inline-size: 150px; block-size: 150px; } .ko-tap .ps-glyph { inline-size: 72px; block-size: 72px; } ' +
      '.ko-num { font-size: 84px; } .ko-num-card { padding: 16px 36px 18px; } .ko-notes li { font-size: 16px; } ' +
      '.ko-screen .ps-toast { font-size: 16px; } ' +
      '}'
  ].join('\n');

  H.scenes['kiosk-order'] = {
    css: CSS, // the point of sale kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'pos'
  };
})(typeof self !== 'undefined' ? self : this);

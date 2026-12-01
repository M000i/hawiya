/*
 * Preview scene «promo»: the landing page of a mobile app (owner's request, 2026-11-30: «every project type at least
 * five examples», landing pages «with animation and the things they usually have», «the phone close to an iPhone in
 * shape»). Browser: window.Hawiya.scenes.promo. A web page that draws iPhones in itself (kit: true: the engine gives
 * it the device frames' styles, and ctx.phone draws each phone; the frame stays on a narrow preview too).
 *
 * The page sells a budgeting and saving app named after the identity. Everything on it works:
 *   - a header that stays at the top and turns solid with a shadow once the window scrolls; its links scroll the
 *     window to their sections and mark the one being read (also while the visitor scrolls); a menu key opens them in
 *     a side drawer on a narrow preview; «Get the app» opens a download dialog (a code to scan and the two stores);
 *   - the hero: a headline whose last words are typed and rotate, the store keys (drawn here, no brand marks), the
 *     rating, the code to scan (on a wide preview), and an iPhone with the app's home screen that floats gently;
 *   - numbers that count up when they come into view, and the press names passing slowly (a key pauses them);
 *   - feature tabs: each one shows its own screen in a second iPhone, with a cross-fade (arrow keys move too);
 *   - three steps, a carousel of the app's screens (previous / next keys, dots, arrow keys, a click on a side phone),
 *     reviews, prices with a monthly / yearly switch, questions that open and close, a «send me the link» field that
 *     takes a mobile number or an email (checked, a short «sending», then where it went), the closing call, and a
 *     footer whose language menu switches the example's language;
 *   - sections fade and rise once as they come into view; cards lift under the pointer; Esc closes the drawer, the
 *     dialog and the language menu, and the focus goes back to the key that opened them.
 * Motion keeps its place when the example is drawn again (a clock shared by the drawings), and none of it runs for
 * visitors who ask for less motion, nor on the library review page (ctx.live false: the first state, no timers).
 *
 * The text below is sample content of the product being designed, in both preview languages. DOM by createElement
 * and textContent only; styles use only the identity's variables and logical properties (the phone's titanium edge
 * is hardware, as in devices.js). What the user did lives in ctx.state.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  var TEXT = {
    ar: {
      nav: ['المزايا', 'الشاشات', 'الأسعار', 'الأسئلة'],
      download: 'حمّل التطبيق',
      menu: ['القائمة', 'إغلاق القائمة'],
      badge: ['جديد', 'أهداف ادخار مشتركة مع العائلة'],
      title: 'ادّخر بذكاء من أجل',
      words: ['سفرتك القادمة', 'بيتك الأول', 'أيام الطوارئ', 'مستقبل أطفالك'],
      lead: 'تطبيق ميزانية يرتّب مصروفك تلقائيًا، وينبّهك قبل أن تتجاوز حدّك، ويجعل الادخار عادة لا تحتاج إلى تفكير.',
      stores: [
        ['حمّله من', 'متجر الآيفون'],
        ['احصل عليه من', 'متجر أندرويد']
      ],
      rating: { value: 4.8, count: 12400, max: 5, reviews: '{n} تقييم', label: 'التقييم {n} من {max}' },
      users: { count: 250000, text: 'مستخدم يدّخرون معنا' },
      qr: ['امسح للتحميل', 'وجّه كاميرا جوالك نحو الرمز', 'رمز لتحميل التطبيق'],
      howLink: 'كيف يعمل؟',
      chips: [
        [250, 'وفّرتها هذا الأسبوع'],
        [285, 'فاتورة الكهرباء غدًا']
      ],
      phones: ['الشاشة الرئيسية في التطبيق', 'شاشة {name} في التطبيق'],
      app: {
        hello: ['مساء الخير', 'سارة', 'س'],
        left: 'المتبقي من ميزانية نوفمبر',
        balance: [1200, 4200],
        of: 'من {n}',
        actions: ['مصروف', 'تحويل', 'الفواتير', 'التقارير'],
        recent: 'آخر العمليات',
        all: 'عرض الكل',
        moves: [
          ['مقهى الحيّ', 'مطاعم ومقاهي · اليوم', -18, 'coffee'],
          ['بقالة الوادي', 'بقالة · أمس', -142, 'cart'],
          ['الراتب', 'دخل · الخميس', 9500, 'bank'],
          ['محطة الوقود', 'مواصلات · الأربعاء', -95, 'car']
        ],
        tabs: ['الرئيسية', 'الميزانية', 'الأهداف', 'التقارير'],
        month: 'نوفمبر',
        seg: ['أسبوع', 'شهر', 'سنة'],
        spent: 'صرفت {a} من {b}',
        daysLeft: 'بقي {n} أيام في الشهر',
        days: 9,
        cats: [
          ['مطاعم ومقاهي', 720, 900, 'coffee'],
          ['بقالة', 1140, 1600, 'cart'],
          ['مواصلات', 380, 600, 'car'],
          ['فواتير', 610, 700, 'bolt'],
          ['ترفيه', 150, 400, 'video']
        ],
        near: 'قاربت الحد',
        goalsTitle: 'أهدافي',
        goals: [
          ['سفرة الصيف', 6200, 9000, 'plane', 4],
          ['صندوق الطوارئ', 12000, 15000, 'shield', 5],
          ['البيت الأول', 18500, 60000, 'home', 10]
        ],
        monthsLeft: 'باقي {n} أشهر',
        shared: 'مشترك مع العائلة',
        family: ['س', 'م'],
        newGoal: 'هدف جديد',
        notes: [
          ['الآن', 'قاربت حد المطاعم', 'صرفت {n} من ميزانية المطاعم والمقاهي هذا الشهر.', 0.8, 'percent'],
          ['قبل ساعة', 'فاتورة الكهرباء غدًا', 'المبلغ المستحق {n}. ادفعها اليوم لتتجنّب التأخير.', 285, 'count'],
          ['أمس', 'أحسنت!', 'أضفت {n} إلى هدف سفرة الصيف.', 250, 'count']
        ],
        total: 'مصروف أكتوبر',
        totalValue: 4150,
        change: 'أقل بـ {n} من سبتمبر',
        changeValue: 0.12,
        months: ['يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر'],
        values: [4200, 3900, 4600, 4700, 4150, 3000],
        top: 'أين ذهب مالك',
        shares: [
          ['بقالة', 0.31],
          ['مطاعم ومقاهي', 0.2],
          ['فواتير', 0.17]
        ]
      },
      stats: [
        [250000, 'users', 'مستخدم نشط'],
        [4.8, 'rating', 'متوسط التقييم في المتجرين'],
        [640, 'count', 'ريال يوفّرها المستخدم شهريًا'],
        [0.32, 'percent', 'أقل في المصاريف غير الضرورية']
      ],
      press: {
        title: 'كتبوا عنّا',
        names: ['مجلة رُوّاد', 'نشرة المال', 'تقنية اليوم', 'الاقتصاد الرقمي', 'منصة سَنَد', 'أخبار الشركات الناشئة'],
        pause: 'إيقاف الشريط',
        play: 'تشغيل الشريط'
      },
      features: {
        kicker: 'المزايا',
        title: 'كل ريال في مكانه الصحيح',
        lead: 'أربع أدوات تعمل معًا، لتعرف أين يذهب مالك وكيف توفّر منه.',
        label: 'مزايا التطبيق',
        tabs: [
          ['ميزانية تلقائية', 'اربط بطاقتك مرة واحدة، ونصنّف كل عملية شراء في فئتها فور حدوثها.'],
          ['أهداف ادخار', 'حدّد هدفك وموعده، ونقترح عليك مبلغًا أسبوعيًا يوصلك إليه في وقته.'],
          ['تنبيهات في وقتها', 'نذكّرك قبل موعد كل فاتورة، وننبّهك حين تقترب من حدّ أي فئة.'],
          ['تقارير واضحة', 'صورة شهرية لمصروفك: أين ذهب مالك، وأين تستطيع أن توفّر.']
        ]
      },
      steps: {
        kicker: 'طريقة العمل',
        title: 'ابدأ في ثلاث خطوات',
        items: [
          ['حمّل التطبيق', 'مجاني على المتجرين، والتسجيل يأخذ دقيقة واحدة.'],
          ['اربط حسابك بأمان', 'اتصال مشفّر للقراءة فقط، فلا أحد يستطيع تحريك مالك.'],
          ['ادّخر دون عناء', 'حدّد أهدافك، ودع التطبيق يقترح عليك ويذكّرك في الوقت المناسب.']
        ]
      },
      shots: {
        kicker: 'الشاشات',
        title: 'جولة داخل التطبيق',
        label: 'لقطات من التطبيق',
        kind: 'عرض متتابع',
        prev: 'اللقطة السابقة',
        next: 'اللقطة التالية',
        dot: 'اللقطة {n} من {total}',
        items: [
          ['الرئيسية', 'رصيدك وميزانيتك وآخر عملياتك في نظرة واحدة.'],
          ['الميزانية', 'كل فئة بحدّها، وشريط يخبرك كم بقي لك.'],
          ['الأهداف', 'تقدّم كل هدف، ومن يشاركك فيه من العائلة.'],
          ['التنبيهات', 'تذكير قبل الفاتورة، وتنبيه قبل تجاوز الحد.'],
          ['التقارير', 'مقارنة شهرية تكشف أين يمكنك أن توفّر.']
        ]
      },
      quotes: {
        kicker: 'آراء المستخدمين',
        title: 'يدّخرون معنا كل يوم',
        items: [
          ['«أول مرة أعرف أين يذهب راتبي. جمعت مبلغ سفرة الصيف قبل موعدها بشهر.»', 'نورة العتيبي', 'الرياض', 'ن', 5],
          ['«التذكير قبل الفاتورة أنقذني من غرامات التأخير أكثر من مرة.»', 'عبدالله الزهراني', 'جدة', 'ع', 5],
          ['«نستخدمه أنا وزوجتي لهدف البيت المشترك، والتقارير الشهرية واضحة جدًا.»', 'محمد الدوسري', 'الدمام', 'م', 4]
        ]
      },
      pricing: {
        kicker: 'الأسعار',
        title: 'ابدأ مجانًا، وترقَّ متى شئت',
        label: 'مدة الاشتراك',
        periods: ['شهري', 'سنوي'],
        save: 'وفّر {n}',
        saving: 0.25,
        unit: '/ شهريًا',
        free: 'مجانية دائمًا',
        monthly: 'تُدفع شهريًا، وتلغيها متى شئت',
        yearly: 'المجموع السنوي {n}',
        popular: 'الأكثر اختيارًا',
        trial: 7,
        plans: [
          [
            'المجانية',
            0,
            'لتنظيم مصروفك من اليوم الأول',
            ['ميزانية تلقائية لحساب واحد', 'هدفا ادخار', 'تذكير بالفواتير'],
            'حمّله مجانًا',
            false
          ],
          [
            'بلس',
            20,
            'للصورة الكاملة، ولكل العائلة',
            ['حسابات وبطاقات بلا حد', 'أهداف بلا حد، ومشتركة مع العائلة', 'تقارير متقدمة وتصدير', 'بلا إعلانات'],
            'جرّب {n} أيام مجانًا',
            true
          ]
        ]
      },
      faq: {
        title: 'أسئلة شائعة',
        items: [
          [
            'هل التطبيق مجاني؟',
            'نعم. الباقة المجانية تكفي لتنظيم مصروفك، وباقة بلس تضيف الأهداف المشتركة والتقارير المتقدمة.'
          ],
          [
            'هل بياناتي البنكية في أمان؟',
            'نتصل بالبنوك عبر قنوات مرخّصة للقراءة فقط، وبياناتك مشفّرة ولا نبيعها لأي جهة.'
          ],
          ['ما البنوك التي يدعمها؟', 'أغلب البنوك المحلية، ويمكنك إضافة أي حساب آخر يدويًا في ثوانٍ.'],
          ['هل يعمل على الآيفون والأندرويد؟', 'نعم، على الاثنين، وتتزامن بياناتك بين أجهزتك تلقائيًا.'],
          ['كيف ألغي اشتراك بلس؟', 'من إعدادات المتجر في جوالك بضغطتين، ويبقى حسابك المجاني كما هو.']
        ]
      },
      final: {
        title: 'ابدأ ادخارك اليوم',
        lead: 'حمّل التطبيق مجانًا، أو نرسل لك رابط التحميل على جوالك أو بريدك.',
        label: 'رقم جوالك أو بريدك الإلكتروني',
        placeholder: '05xxxxxxxx',
        send: 'أرسل الرابط',
        sending: 'جارٍ الإرسال…',
        note: 'رسالة واحدة فقط، ولا نشارك بياناتك مع أحد.',
        empty: 'اكتب رقم جوالك أو بريدك أولًا.',
        invalid: 'اكتبه مثل {tel} أو name@example.com',
        sms: 'أرسلنا الرابط في رسالة نصية إلى {to}.',
        mail: 'أرسلنا الرابط إلى بريدك {to}.',
        again: 'أرسله إلى رقم آخر'
      },
      footer: {
        about: 'تطبيق عربي للميزانية والادخار، صُنع في الرياض.',
        columns: [
          ['التطبيق', ['المزايا', 'الشاشات', 'الأسعار', 'حمّل التطبيق']],
          ['الشركة', ['من نحن', 'الوظائف', 'المركز الإعلامي', 'تواصل معنا']],
          ['المساعدة', ['مركز المساعدة', 'الأمان', 'الخصوصية', 'الشروط']]
        ],
        follow: 'تابعنا',
        social: ['مجتمعنا', 'قناة الفيديو', 'معرض الصور', 'النشرة البريدية'],
        rights: '© {y} {brand}. جميع الحقوق محفوظة.',
        year: 2026,
        language: 'اللغة',
        languages: ['العربية', 'English'],
        top: 'إلى الأعلى'
      },
      dialog: {
        title: 'حمّل {brand}',
        lead: ['امسح الرمز بكاميرا جوالك، أو اختر متجر هاتفك.', 'اختر متجر هاتفك، والتحميل مجاني.'],
        close: 'إغلاق'
      },
      toasts: ['نفتح صفحة التطبيق في المتجر…', 'نفتح {name} في صفحة جديدة…']
    },
    en: {
      nav: ['Features', 'Screens', 'Pricing', 'FAQ'],
      download: 'Get the app',
      menu: ['Menu', 'Close the menu'],
      badge: ['New', 'Saving goals shared with your family'],
      title: 'Save smarter for',
      words: ['your next trip', 'your first home', 'a rainy day', 'your kids’ future'],
      lead: 'A budgeting app that sorts your spending on its own, warns you before you go over, and makes saving a habit you never have to think about.',
      stores: [
        ['Download from the', 'iPhone store'],
        ['Get it from the', 'Android store']
      ],
      rating: { value: 4.8, count: 12400, max: 5, reviews: '{n} ratings', label: 'Rated {n} out of {max}' },
      users: { count: 250000, text: 'people save with us' },
      qr: ['Scan to download', 'Point your phone’s camera at the code', 'A code to download the app'],
      howLink: 'How it works',
      chips: [
        [250, 'saved this week'],
        [285, 'electricity bill tomorrow']
      ],
      phones: ['The app’s home screen', 'The {name} screen in the app'],
      app: {
        hello: ['Good evening', 'Sara', 'S'],
        left: 'Left of your November budget',
        balance: [1200, 4200],
        of: 'of {n}',
        actions: ['Expense', 'Transfer', 'Bills', 'Reports'],
        recent: 'Recent activity',
        all: 'See all',
        moves: [
          ['Corner Café', 'Dining · Today', -18, 'coffee'],
          ['Valley Grocer', 'Groceries · Yesterday', -142, 'cart'],
          ['Salary', 'Income · Thursday', 9500, 'bank'],
          ['Fuel station', 'Transport · Wednesday', -95, 'car']
        ],
        tabs: ['Home', 'Budget', 'Goals', 'Reports'],
        month: 'November',
        seg: ['Week', 'Month', 'Year'],
        spent: 'Spent {a} of {b}',
        daysLeft: '{n} days left this month',
        days: 9,
        cats: [
          ['Dining', 720, 900, 'coffee'],
          ['Groceries', 1140, 1600, 'cart'],
          ['Transport', 380, 600, 'car'],
          ['Bills', 610, 700, 'bolt'],
          ['Fun', 150, 400, 'video']
        ],
        near: 'Near the limit',
        goalsTitle: 'My goals',
        goals: [
          ['Summer trip', 6200, 9000, 'plane', 4],
          ['Emergency fund', 12000, 15000, 'shield', 5],
          ['First home', 18500, 60000, 'home', 10]
        ],
        monthsLeft: '{n} months left',
        shared: 'Shared with family',
        family: ['S', 'M'],
        newGoal: 'New goal',
        notes: [
          ['now', 'Close to your dining limit', 'You have spent {n} of your dining budget this month.', 0.8, 'percent'],
          ['1h ago', 'Electricity bill tomorrow', '{n} is due. Pay today to avoid a late fee.', 285, 'count'],
          ['Yesterday', 'Nice work!', 'You added {n} to your summer trip.', 250, 'count']
        ],
        total: 'October spending',
        totalValue: 4150,
        change: '{n} less than September',
        changeValue: 0.12,
        months: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
        values: [4200, 3900, 4600, 4700, 4150, 3000],
        top: 'Where it went',
        shares: [
          ['Groceries', 0.31],
          ['Dining', 0.2],
          ['Bills', 0.17]
        ]
      },
      stats: [
        [250000, 'users', 'Active users'],
        [4.8, 'rating', 'Average rating on both stores'],
        [640, 'count', 'SAR a user saves each month'],
        [0.32, 'percent', 'Less spent on things they did not need']
      ],
      press: {
        title: 'As featured in',
        names: ['Rowad Magazine', 'The Money Letter', 'Tech Today', 'Digital Economy', 'Sanad', 'Startup News'],
        pause: 'Pause the strip',
        play: 'Play the strip'
      },
      features: {
        kicker: 'Features',
        title: 'Every riyal where it belongs',
        lead: 'Four tools that work together, so you know where your money goes and how to keep more of it.',
        label: 'App features',
        tabs: [
          ['Automatic budget', 'Link your card once, and every purchase lands in its category the moment it happens.'],
          ['Saving goals', 'Set a goal and a date, and we suggest a weekly amount that gets you there on time.'],
          ['Timely alerts', 'A reminder before every bill is due, and a nudge when a category nears its limit.'],
          ['Clear reports', 'A monthly picture of your spending: where your money went, and where you can save.']
        ]
      },
      steps: {
        kicker: 'How it works',
        title: 'Start in three steps',
        items: [
          ['Get the app', 'Free on both stores, and signing up takes a minute.'],
          ['Link your bank safely', 'An encrypted, read-only connection: nobody can move your money.'],
          ['Save without trying', 'Set your goals, and let the app suggest and remind you at the right time.']
        ]
      },
      shots: {
        kicker: 'Screens',
        title: 'A tour of the app',
        label: 'Screenshots of the app',
        kind: 'carousel',
        prev: 'Previous screenshot',
        next: 'Next screenshot',
        dot: 'Screenshot {n} of {total}',
        items: [
          ['Home', 'Your balance, budget and latest activity at a glance.'],
          ['Budget', 'Each category with its limit, and a bar that shows what is left.'],
          ['Goals', 'How far each goal has come, and who in the family shares it.'],
          ['Alerts', 'A reminder before the bill, a warning before the limit.'],
          ['Reports', 'A monthly comparison that shows where you can save.']
        ]
      },
      quotes: {
        kicker: 'Reviews',
        title: 'Saving with us every day',
        items: [
          [
            '“For the first time I know where my salary goes. I had the summer trip saved a month early.”',
            'Noura Alotaibi',
            'Riyadh',
            'N',
            5
          ],
          [
            '“The reminder before each bill has saved me from late fees more than once.”',
            'Abdullah Alzahrani',
            'Jeddah',
            'A',
            5
          ],
          [
            '“My wife and I use it for our shared home goal, and the monthly reports are very clear.”',
            'Mohammed Aldossary',
            'Dammam',
            'M',
            4
          ]
        ]
      },
      pricing: {
        kicker: 'Pricing',
        title: 'Start free, upgrade when you like',
        label: 'Billing period',
        periods: ['Monthly', 'Yearly'],
        save: 'Save {n}',
        saving: 0.25,
        unit: '/ month',
        free: 'Free forever',
        monthly: 'Billed monthly, cancel any time',
        yearly: '{n} billed yearly',
        popular: 'Most chosen',
        trial: 7,
        plans: [
          [
            'Free',
            0,
            'To get your spending in order from day one',
            ['Automatic budget for one account', 'Two saving goals', 'Bill reminders'],
            'Get it free',
            false
          ],
          [
            'Plus',
            20,
            'The full picture, for the whole family',
            [
              'Unlimited accounts and cards',
              'Unlimited goals, shared with family',
              'Advanced reports and export',
              'No ads'
            ],
            'Try {n} days free',
            true
          ]
        ]
      },
      faq: {
        title: 'Common questions',
        items: [
          [
            'Is the app free?',
            'Yes. The free plan is enough to organize your spending, and Plus adds shared goals and advanced reports.'
          ],
          [
            'Is my bank data safe?',
            'We connect to banks through licensed, read-only channels; your data is encrypted and never sold.'
          ],
          ['Which banks does it support?', 'Most local banks, and you can add any other account by hand in seconds.'],
          ['Does it work on iPhone and Android?', 'Yes, on both, and your data syncs across your devices by itself.'],
          [
            'How do I cancel Plus?',
            'In two taps from the store settings on your phone; your free account stays as it is.'
          ]
        ]
      },
      final: {
        title: 'Start saving today',
        lead: 'Get the app free, or we send the download link to your phone or email.',
        label: 'Your mobile number or email',
        placeholder: '05xxxxxxxx',
        send: 'Send the link',
        sending: 'Sending…',
        note: 'One message only, and we never share your details.',
        empty: 'Type your mobile number or email first.',
        invalid: 'Write it like {tel} or name@example.com',
        sms: 'We texted the link to {to}.',
        mail: 'We sent the link to {to}.',
        again: 'Send it to another number'
      },
      footer: {
        about: 'A budgeting and saving app made for Arabic, built in Riyadh.',
        columns: [
          ['App', ['Features', 'Screens', 'Pricing', 'Get the app']],
          ['Company', ['About us', 'Careers', 'Press', 'Contact']],
          ['Help', ['Help center', 'Security', 'Privacy', 'Terms']]
        ],
        follow: 'Follow us',
        social: ['Community', 'Video channel', 'Photo gallery', 'Newsletter'],
        rights: '© {y} {brand}. All rights reserved.',
        year: 2026,
        language: 'Language',
        languages: ['Arabic', 'English'],
        top: 'Back to top'
      },
      dialog: {
        title: 'Get {brand}',
        lead: [
          'Scan the code with your phone’s camera, or pick your phone’s store.',
          'Pick your phone’s store; the download is free.'
        ],
        close: 'Close'
      },
      toasts: ['Opening the app’s page in the store…', 'Opening {name} in a new page…']
    }
  };

  var SECTIONS = ['features', 'screens', 'pricing', 'faq'];
  var FEATURE_SCREENS = [1, 2, 3, 4]; // budget, goals, alerts, reports
  var SHOTS = 5; // home, budget, goals, alerts, reports
  var LANGS = ['ar', 'en'];
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MOBILE = /^(?:\+966|00966|966|0)?(5\d{8})$/;
  // The day on the app's lock screen (a Sunday in November; the year is not shown), in the identity's calendar.
  var LOCK_DAY = new Date(2025, 10, 30);
  // The identity's own icons where they have the meaning; line drawings of the scene for the rest.
  var MEANINGS = { home: 1, bell: 1, user: 1, check: 1, plus: 1, play: 1, close: 1, menu: 1, arrow: 1, chevron: 1 };
  var GLYPHS = {
    wallet: [
      'M4 7a2 2 0 0 1 2-2h10.5',
      'M4 7v11a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 18V9.5A1.5 1.5 0 0 0 18.5 8H5a1 1 0 0 1-1-1z',
      'M16 13.8h.01'
    ],
    target: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z', 'M12 12h.01'],
    chart: ['M4 20h16', 'M7 16.5v-5', 'M12 16.5v-9', 'M17 16.5v-6.5'],
    phone: [
      'M8.5 3h7A1.5 1.5 0 0 1 17 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3z',
      'M11 17.5h2'
    ],
    download: ['M12 4v10.5', 'M7.5 10l4.5 4.5 4.5-4.5', 'M5 19.5h14'],
    shield: ['M12 3.5l7 2.6v5.4c0 4.4-2.9 7.6-7 9-4.1-1.4-7-4.6-7-9V6.1z', 'M9 12l2 2 4-4'],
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
    plane: ['M3.5 12.5l16.5-7-5.5 15-3-6z', 'M11.5 14.5l8.5-9'],
    swap: ['M7 7.5h11', 'M15 4.5l3 3-3 3', 'M17 16.5H6', 'M9 13.5l-3 3 3 3'],
    doc: ['M7 3.5h7l4 4v13H7z', 'M14 3.5v4h4', 'M9.5 12h6', 'M9.5 15.5h6'],
    video: ['M4 6.5h11v11H4z', 'M15 10.5l5-3v9l-5-3'],
    chat: [
      'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-9l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z'
    ],
    camera: ['M4 8h3.5L9 5.5h6L16.5 8H20v11H4z', 'M12 10.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z'],
    mail: ['M4 6.5h16v11H4z', 'M4.5 7l7.5 6 7.5-6'],
    globe: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M3.5 12h17',
      'M12 3.5c2.3 2.5 3.5 5.3 3.5 8.5s-1.2 6-3.5 8.5c-2.3-2.5-3.5-5.3-3.5-8.5s1.2-6 3.5-8.5z'
    ],
    up: ['M12 19V5', 'M6.5 10.5L12 5l5.5 5.5'],
    pause: ['M9 6v12', 'M15 6v12'],
    flash: ['M9 3.5h6l-1 5h3l-6 12 1-8H9z'],
    star: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z']
  };
  var FILLED = { star: true, flash: true };
  var TONES = {
    coffee: 'warning',
    cart: 'success',
    car: 'info',
    bolt: 'secondary',
    video: 'danger',
    bank: 'primary',
    plane: 'info',
    shield: 'success',
    home: 'secondary'
  };

  function start() {
    return {
      nav: -1,
      drawer: false,
      dialog: false,
      opener: null,
      langMenu: false,
      feature: 0,
      shot: 0,
      yearly: true,
      faq: [true, false, false, false, false],
      link: { value: '', status: null, kind: null, to: '' },
      pressPaused: false,
      shown: {},
      counted: false,
      entered: false,
      toast: null,
      toastId: 0
    };
  }

  /* ---------------------------------------------------------------- motion that lives across drawings */

  var T0 = Date.now(); // the floating phone's clock, so a new drawing keeps its place
  var clock = { base: Date.now(), at: null }; // the press strip's clock; «at» while it is held (paused or hovered)
  var run = { win: null, onScroll: null, raf: 0, solid: false, goal: null, goalTimer: 0, observers: [], strip: null };
  var once = { swap: null, from: null }; // what the next drawing animates (a feature's screen, the carousel's way)
  var typer = { i: 0, n: -1, del: false, node: null, words: null, timer: 0 };

  function reduced() {
    try {
      return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function hold(on) {
    var now = Date.now();
    if (on) {
      if (clock.at === null) clock.at = now;
    } else if (clock.at !== null) {
      clock.base += now - clock.at;
      clock.at = null;
    }
  }

  function unwire() {
    if (run.win && run.onScroll) run.win.removeEventListener('scroll', run.onScroll);
    run.win = null;
    run.onScroll = null;
    if (run.raf) root.cancelAnimationFrame(run.raf);
    run.raf = 0;
    run.observers.forEach(function (o) {
      o.disconnect();
    });
    run.observers = [];
    if (run.strip) run.strip.cancel();
    run.strip = null;
  }

  // The headline's last words are typed, held, taken back, and the next ones typed (only where motion is welcome).
  function typeStep() {
    typer.timer = 0;
    var node = typer.node;
    if (!node || !node.isConnected || !typer.words) return;
    var word = typer.words[typer.i % typer.words.length];
    var wait;
    if (!typer.del) {
      if (typer.n < word.length) {
        typer.n += 1;
        wait = 80;
      } else {
        typer.del = true;
        wait = 1900;
      }
    } else if (typer.n > 0) {
      typer.n -= 1;
      wait = 35;
    } else {
      typer.del = false;
      typer.i = (typer.i + 1) % typer.words.length;
      wait = 320;
    }
    node.textContent = typer.words[typer.i % typer.words.length].slice(0, typer.n);
    typer.timer = setTimeout(typeStep, wait);
  }

  /* ---------------------------------------------------------------- drawings */

  function glyph(name, cls) {
    var span = document.createElement('span');
    span.className = 'pm-glyph' + (cls ? ' ' + cls : '');
    span.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    (GLYPHS[name] || GLYPHS.doc).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (FILLED[name]) p.setAttribute('fill', 'currentColor');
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

  // A code to scan, drawn with small squares: the three corner marks, the timing lines, a small mark near the
  // fourth corner, and a fixed pattern for the rest (always the same picture).
  var qrPath = null;
  function qr() {
    if (qrPath) return qrPath;
    var n = 25;
    var cells = [];
    var x;
    var y;
    for (y = 0; y < n; y++) {
      cells.push([]);
      for (x = 0; x < n; x++) cells[y].push(null);
    }
    function corner(ox, oy) {
      for (var j = -1; j <= 7; j++)
        for (var i = -1; i <= 7; i++) {
          var X = ox + i;
          var Y = oy + j;
          if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
          var ring = Math.max(Math.abs(i - 3), Math.abs(j - 3));
          cells[Y][X] = ring === 4 ? false : ring === 3 || ring <= 1;
        }
    }
    corner(0, 0);
    corner(n - 7, 0);
    corner(0, n - 7);
    for (y = -2; y <= 2; y++)
      for (x = -2; x <= 2; x++) cells[18 + y][18 + x] = Math.max(Math.abs(x), Math.abs(y)) !== 1;
    for (var t = 8; t < n - 8; t++) {
      if (cells[6][t] === null) cells[6][t] = t % 2 === 0;
      if (cells[t][6] === null) cells[t][6] = t % 2 === 0;
    }
    var seed = 20261130;
    var d = '';
    for (y = 0; y < n; y++)
      for (x = 0; x < n; x++) {
        if (cells[y][x] === null) {
          seed = (seed * 16807) % 2147483647;
          cells[y][x] = seed / 2147483647 < 0.48;
        }
        if (cells[y][x]) d += 'M' + x + ' ' + y + 'h1v1h-1z';
      }
    qrPath = d;
    return d;
  }

  /* ---------------------------------------------------------------- styles */

  var CSS = [
    ':where(.pm-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    '@keyframes pm-fade { from { opacity: 0; } }',
    '@keyframes pm-rise { from { opacity: 0; transform: translateY(0.9rem); } }',
    '@keyframes pm-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }',
    '@keyframes pm-blink { 50% { opacity: 0; } }',
    '@keyframes pm-from-plus { from { opacity: 0.2; transform: translateX(3rem); } }',
    '@keyframes pm-from-minus { from { opacity: 0.2; transform: translateX(-3rem); } }',
    '@keyframes pm-in-ltr { from { transform: translateX(-100%); } }',
    '@keyframes pm-in-rtl { from { transform: translateX(100%); } }',
    '@keyframes pm-spin { to { transform: rotate(360deg); } }',
    '.pm { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); background: radial-gradient(75% 36rem at 50% 0%, color-mix(in srgb, var(--color-primary) 13%, transparent), transparent 72%), var(--color-background); }',
    '.pm-glyph { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.2em; block-size: 1.2em; }',
    '.pm-glyph svg { inline-size: 100%; block-size: 100%; }',
    '.pm-plain .hw-icon, .pa .hw-icon, .pm-tab-icon .hw-icon, .pm-round .hw-icon, .pm-chip .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.pm-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    // The header that stays at the top, clear over the hero and solid once the window scrolls.
    '.pm-top { position: sticky; inset-block-start: 0; z-index: 10; padding-block: var(--space-3); padding-inline: var(--space-5); border-block-end: 1px solid transparent; transition: background-color 0.25s ease-out, box-shadow 0.25s ease-out, border-color 0.25s ease-out; }',
    '.pm-top[data-solid="true"] { background: color-mix(in srgb, var(--color-background) 94%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: var(--shadow-md); border-block-end-color: var(--color-border); }',
    '.pm-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-5); }',
    '.pm-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); color: var(--color-on-surface); }',
    '.pm-brand > span:last-child { overflow-wrap: anywhere; }',
    '.pm-mark { position: relative; display: grid; place-items: center; flex: none; inline-size: 1.9rem; block-size: 1.9rem; border-radius: var(--radius-md); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); box-shadow: var(--shadow-sm); }',
    '.pm-mark .pm-glyph { inline-size: 1.1rem; block-size: 1.1rem; }',
    '.pm-links { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-2); }',
    '.pm-link-key { padding-block: var(--space-1); padding-inline: var(--space-3); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--sc-small); transition: color 0.15s, background-color 0.15s; }',
    '.pm-link-key:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.pm-link-key[aria-current="true"] { color: var(--color-accent-text); font-weight: 700; background: color-mix(in srgb, var(--color-primary) 11%, transparent); }',
    '.pm-end { display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.pm-menu { display: none; place-items: center; inline-size: 2.5rem; block-size: 2.5rem; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.pm-menu:hover { background: var(--color-surface); }',
    '.pm-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-8); padding-block: var(--space-3) var(--space-6); padding-inline: var(--space-5); }',
    '.pm-section { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    '.pm-anchor { position: absolute; inset-block-start: -5rem; }',
    '.pm-head { display: grid; gap: var(--space-2); justify-items: center; max-inline-size: 38rem; margin-inline: auto; text-align: center; }',
    '.pm-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.pm-head h2, .pm-final h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.pm-head p { margin: 0; color: var(--color-muted-text); }',
    // Sections fade and rise once as they come into view; the cards of a row follow one another.
    '.pm-reveal { transition: opacity 0.45s ease-out, transform 0.45s ease-out; }',
    '.pm-reveal:not([data-shown]) { opacity: 0; transform: translateY(1.5rem); }',
    '.pm-lift { transition: translate 0.2s ease-out, box-shadow 0.2s ease-out; }',
    '.pm-lift:hover { translate: 0 -4px; box-shadow: var(--shadow-lg); }',
    '.pm-stagger > * { transition: opacity 0.45s ease-out, transform 0.45s ease-out, translate 0.2s ease-out, box-shadow 0.2s ease-out; }',
    '.pm-reveal:not([data-shown]) .pm-stagger > * { opacity: 0; transform: translateY(1rem); }',
    '.pm-stagger > :nth-child(2) { transition-delay: 90ms, 90ms, 0s, 0s; }',
    '.pm-stagger > :nth-child(3) { transition-delay: 180ms, 180ms, 0s, 0s; }',
    '.pm-stagger > :nth-child(4) { transition-delay: 270ms, 270ms, 0s, 0s; }',
    '@media (prefers-reduced-motion: reduce) { .pm-reveal, .pm-reveal .pm-stagger > * { opacity: 1 !important; transform: none !important; } }',
    // The hero.
    '.pm-hero { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: var(--space-6); align-items: center; padding-block: var(--space-5) var(--space-6); }',
    '.pm-copy { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); justify-items: start; }',
    '.pm[data-enter] .pm-copy > * { animation: pm-rise 0.45s ease-out both; }',
    '.pm[data-enter] .pm-copy > :nth-child(2) { animation-delay: 60ms; }',
    '.pm[data-enter] .pm-copy > :nth-child(3) { animation-delay: 120ms; }',
    '.pm[data-enter] .pm-copy > :nth-child(4) { animation-delay: 180ms; }',
    '.pm[data-enter] .pm-copy > :nth-child(n + 5) { animation-delay: 240ms; }',
    '.pm[data-enter] .pm-art { animation: pm-fade 0.45s ease-out both 0.15s; }',
    '.pm-badge { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: 3px; padding-inline: 3px var(--space-3); font-size: var(--sc-small); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-background) 70%, transparent); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-border)); border-radius: var(--radius-full); }',
    '.pm-badge b { padding-inline: var(--space-2); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-full); }',
    '.pm-hero h1 { display: grid; margin: 0; font-family: var(--font-heading); font-size: calc(var(--sc-h1) * 1.3); line-height: 1.22; color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.pm-typed { display: block; min-block-size: 1.22em; }',
    '.pm-word { background: linear-gradient(90deg, var(--color-accent-text), color-mix(in srgb, var(--color-accent-text) 45%, var(--color-secondary))); -webkit-background-clip: text; background-clip: text; color: transparent; }',
    '.pm-caret { display: inline-block; inline-size: 3px; block-size: 0.85em; margin-inline-start: 4px; vertical-align: -0.08em; border-radius: 2px; background: var(--color-accent-text); animation: pm-blink 1s steps(1) infinite; }',
    '@media (prefers-reduced-motion: reduce) { .pm-caret { display: none; } }',
    '.pm-lead { margin: 0; max-inline-size: 34rem; font-size: var(--sc-body); color: var(--color-muted-text); }',
    '.pm-get { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); }',
    '.pm-stores { display: flex; flex-wrap: wrap; gap: var(--space-3); }',
    // The store keys: dark, like the badges of the real stores, but without their marks.
    '.pm-store { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 3.2rem; padding-block: var(--space-2); padding-inline: var(--space-3) var(--space-4); border-radius: var(--radius-md); color: var(--color-neutral-50); background: var(--color-neutral-950); border: 1px solid color-mix(in srgb, var(--color-neutral-50) 22%, transparent); text-align: start; }',
    '.pm-store .pm-glyph { inline-size: 1.6rem; block-size: 1.6rem; }',
    '.pm-store > span:last-child { display: grid; line-height: 1.2; }',
    '.pm-store small { font-size: 0.72rem; opacity: 0.85; }',
    '.pm-store strong { font-size: 1.02rem; font-weight: 700; white-space: nowrap; }',
    '.pm-code { display: inline-grid; flex: none; padding: 5px; border-radius: var(--radius-sm); background: var(--color-neutral-50); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-neutral-950) 10%, transparent); }',
    '.pm-code svg { display: block; inline-size: 100%; block-size: 100%; fill: var(--color-neutral-950); }',
    '.pm-qr { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2); padding-inline-end: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); box-shadow: var(--shadow-sm); font-size: var(--sc-small); }',
    '.pm-qr .pm-code { inline-size: 4.4rem; block-size: 4.4rem; }',
    '.pm-qr > span:last-child { display: grid; max-inline-size: 10rem; }',
    '.pm-qr small { color: var(--color-muted-text); }',
    '.pm-proof { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-5); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.pm-proof > span { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.pm-proof strong { color: var(--color-on-surface); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.pm-stars { position: relative; display: inline-flex; flex: none; color: color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',
    '.pm-stars-row { display: inline-flex; gap: 1px; }',
    '.pm-stars .pm-glyph { inline-size: 1.05em; block-size: 1.05em; }',
    '.pm-stars-fill { position: absolute; inset-block-start: 0; inset-inline-start: 0; display: flex; overflow: hidden; color: var(--color-warning); }',
    '.pm-stars-fill > span { flex: none; }',
    '.pm-link { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.pm-link:hover { text-decoration-thickness: 2px; }',
    '.pm-art { position: relative; display: grid; place-items: center; padding-block: var(--space-3); }',
    '.pm-art::before { content: ""; position: absolute; inset: 6% 12%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--color-primary) 32%, transparent), color-mix(in srgb, var(--color-secondary) 12%, transparent) 60%, transparent); }',
    '.pm-float { position: relative; animation: pm-float 6s ease-in-out infinite; }',
    '.pm-chip { position: absolute; z-index: 2; display: flex; align-items: center; gap: var(--space-2); max-inline-size: min(12rem, 48%); padding-block: var(--space-2); padding-inline: var(--space-2) var(--space-3); border-radius: var(--radius-lg); color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 90%, transparent); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); font-size: var(--sc-small); line-height: 1.3; animation: pm-float 7s ease-in-out infinite; }',
    '.pm-chip > span:last-child { display: grid; min-inline-size: 0; }',
    '.pm-chip strong { font-family: var(--font-numerals); }',
    '.pm-chip small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.pm-chip-icon { display: grid; place-items: center; flex: none; inline-size: 2rem; block-size: 2rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-success); }',
    '.pm-chip--b .pm-chip-icon { background: var(--color-warning); }',
    // Beside the phone, a little over its edge (never outside the column).
    '.pm-chip--a { inset-block-start: 14%; inset-inline-start: max(0px, calc(50% - 15rem)); }',
    '.pm-chip--b { inset-block-end: 12%; inset-inline-end: max(0px, calc(50% - 15rem)); }',
    // A phone drawn by the kit, at the size the page wants: the frame stays, also on a narrow preview.
    '.pm-device .dv-phone-stage { min-block-size: 0; padding: 0; background: none; }',
    '.pm-device .dv-phone { inline-size: 417px; block-size: 876px; min-block-size: 0; padding: 12px; border-radius: 68px; background: linear-gradient(145deg, #4a4a4f, #1d1d20 35%, #2e2e32 70%, #4a4a4f); box-shadow: inset 0 0 0 1.5px #6a6a70, inset 0 0 0 4px #0b0b0d, 0 0 0 1px #111114, 0 40px 70px -30px rgb(0 0 0 / 0.5), 0 18px 30px -18px rgb(0 0 0 / 0.35); }',
    '.pm-device .dv-key, .pm-device .dv-island { display: block; }',
    '.pm-device .dv-glass { border-radius: 56px; --dv-top: 54px; --dv-bottom: 34px; }',
    '.pm-art .dv-phone { zoom: 0.56; }',
    '.pm-panel .dv-phone { zoom: 0.54; }',
    '.pm-slide--main .dv-phone { zoom: 0.52; }',
    '.pm-slide--side .dv-phone { zoom: 0.4; }',
    // Numbers and the press strip.
    '.pm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(11rem, 100%), 1fr)); gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); text-align: center; }',
    '.pm-stats > div { display: grid; gap: var(--space-1); align-content: start; }',
    '.pm-stats strong { font-family: var(--font-numerals); font-size: var(--sc-h1); font-weight: 700; line-height: 1.2; color: var(--color-accent-text); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.pm-stats span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.pm-press { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); justify-items: center; text-align: center; }',
    '.pm-press-head { display: flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The strip moves its text (no box inside it moves), so nothing ever stands outside the example.
    '.pm-strip { inline-size: 100%; overflow: hidden; white-space: nowrap; text-align: start; padding-block: var(--space-2); color: color-mix(in srgb, var(--color-on-surface) 62%, var(--color-background)); font-size: var(--sc-h3); -webkit-mask-image: linear-gradient(90deg, transparent, currentColor 10%, currentColor 90%, transparent); mask-image: linear-gradient(90deg, transparent, currentColor 10%, currentColor 90%, transparent); }',
    '.pm-strip > span, .pm-strip > span > span { display: contents; }',
    '.pm-strip [data-look="0"] { font-family: var(--font-heading); font-weight: 800; }',
    '.pm-strip [data-look="1"] { font-family: var(--font-body); font-style: italic; font-weight: 600; }',
    '.pm-strip [data-look="2"] { font-family: var(--font-numerals); font-weight: 700; letter-spacing: 0.06em; }',
    '.pm-strip [data-look="3"] { font-family: var(--font-heading); font-weight: 500; }',
    '.pm-strip [data-look="4"] { font-family: var(--font-body); font-weight: 800; letter-spacing: -0.01em; }',
    '.pm-strip [data-look="5"] { font-family: var(--font-heading); font-weight: 600; font-style: italic; }',
    '.scene[lang="en"] .pm-strip [data-look="2"] { text-transform: uppercase; }',
    '.pm-strip [data-sep] { color: color-mix(in srgb, var(--color-on-surface) 25%, var(--color-background)); font-style: normal; }',
    '.pm-round { display: grid; place-items: center; flex: none; inline-size: 2.5rem; block-size: 2.5rem; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); color: var(--color-on-surface); background: var(--color-background); transition: background-color 0.15s, translate 0.15s; }',
    '.pm-round:hover { background: var(--color-surface); }',
    '.pm-round--small { inline-size: 1.9rem; block-size: 1.9rem; border-color: var(--color-border); }',
    '.pm-round .pm-glyph, .pm-round .hw-icon { inline-size: 1.15rem; block-size: 1.15rem; }',
    '.pm-back .hw-icon { transform: rotate(180deg); }',
    // Feature tabs and the phone they change.
    '.pm-feat { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: var(--space-6); align-items: center; }',
    '.pm-tabs { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); }',
    '.pm-tab { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2px var(--space-3); align-items: center; inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-3) var(--space-4); border-radius: var(--radius-lg); border: 1px solid transparent; text-align: start; transition: background-color 0.2s, border-color 0.2s, box-shadow 0.2s; }',
    '.pm-tab:hover { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.pm-tab[aria-selected="true"] { background: var(--color-background); border-color: var(--color-border); box-shadow: var(--shadow-md); }',
    '.pm-tab-icon { grid-row: span 2; display: grid; place-items: center; inline-size: 2.6rem; block-size: 2.6rem; border-radius: var(--radius-md); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); transition: background-color 0.2s, color 0.2s; }',
    '.pm-tab-icon .pm-glyph, .pm-tab-icon .hw-icon { inline-size: 1.3rem; block-size: 1.3rem; }',
    '.pm-tab[aria-selected="true"] .pm-tab-icon { color: var(--color-on-primary); background: var(--color-primary); }',
    '.pm-tab strong { font-family: var(--font-heading); overflow-wrap: anywhere; }',
    '.pm-tab-text { color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.pm-panel { position: relative; display: grid; place-items: center; padding-block: var(--space-4); border-radius: var(--radius-lg); background: radial-gradient(closest-side, color-mix(in srgb, var(--color-secondary) 16%, transparent), transparent); }',
    '.pa-stack { position: absolute; inset: 0; }',
    '.pa-old { z-index: 0; }',
    '.pa-in { z-index: 1; animation: pm-fade 0.4s ease-out; }',
    // The three steps.
    '.pm-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); margin: 0; padding: 0; list-style: none; }',
    '.pm-steps > li { display: grid; gap: var(--space-2); justify-items: center; align-content: start; padding-block: var(--space-5); padding-inline: var(--space-4); text-align: center; border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.pm-steps strong { font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.pm-steps p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.pm-step-icon { position: relative; display: grid; place-items: center; inline-size: 3.2rem; block-size: 3.2rem; margin-block-end: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.pm-step-icon .pm-glyph { inline-size: 1.5rem; block-size: 1.5rem; }',
    '.pm-step-icon b { position: absolute; inset-block-start: -0.3rem; inset-inline-end: -0.3rem; display: grid; place-items: center; min-inline-size: 1.4rem; block-size: 1.4rem; padding-inline: 2px; border-radius: var(--radius-full); font-family: var(--font-numerals); font-size: 0.75rem; color: var(--color-accent-text); background: var(--color-background); border: 2px solid var(--color-primary); }',
    // The screens carousel.
    '.pm-reel { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; justify-items: center; gap: var(--space-4); inline-size: 100%; padding-block: var(--space-3); border-radius: var(--radius-lg); }',
    '.pm-slide { display: grid; justify-items: center; }',
    '.pm-slide--side { opacity: 0.55; cursor: pointer; transition: opacity 0.2s; }',
    '.pm-slide--side:hover { opacity: 0.85; }',
    '.pm-reel[data-from="plus"] .pm-slide { animation: pm-from-plus 0.35s ease-out; }',
    '.pm-reel[data-from="minus"] .pm-slide { animation: pm-from-minus 0.35s ease-out; }',
    '.pm-caption { display: grid; gap: var(--space-1); justify-items: center; max-inline-size: 30rem; margin-inline: auto; text-align: center; }',
    '.pm-caption strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.pm-caption span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.pm-carousel { display: flex; align-items: center; justify-content: center; gap: var(--space-3); }',
    '.pm-dots { display: flex; gap: var(--space-2); }',
    '.pm-dot { inline-size: 0.6rem; block-size: 0.6rem; border-radius: var(--radius-full); background: var(--color-border); transition: inline-size 0.2s ease-out, background-color 0.2s; }',
    '.pm-dot[aria-current="true"] { inline-size: 1.6rem; background: var(--color-primary); }',
    // Reviews.
    '.pm-quotes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); gap: var(--space-4); }',
    '.pm-quote { display: grid; gap: var(--space-3); align-content: start; margin: 0; padding: var(--space-5); border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); }',
    '.pm-quote blockquote { margin: 0; line-height: 1.7; overflow-wrap: anywhere; }',
    '.pm-person { display: flex; align-items: center; gap: var(--space-3); font-size: var(--sc-small); }',
    '.pm-person > span:last-child { display: grid; }',
    '.pm-person small { color: var(--color-muted-text); }',
    '.pm-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.4em; block-size: 2.4em; border-radius: var(--radius-full); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    // Prices.
    '.pm-period { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.pm-seg { display: inline-flex; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-full); }',
    '.pm-seg > button { padding-block: var(--space-1); padding-inline: var(--space-4); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.pm-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.pm-tag { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.pm-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.pm-tag[data-tone="accent"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.pm-plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: var(--space-4); inline-size: 100%; max-inline-size: 48rem; margin-inline: auto; align-items: stretch; }',
    '.pm-plan { position: relative; display: grid; grid-template-rows: auto auto auto auto 1fr auto; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); }',
    '.pm-plan[data-featured="true"] { border: 2px solid var(--color-primary); box-shadow: var(--shadow-md); background: linear-gradient(180deg, color-mix(in srgb, var(--color-primary) 6%, var(--color-background)), var(--color-background) 45%); }',
    '.pm-plan-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.pm-plan h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.pm-plan p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.pm-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); }',
    '.pm-price strong { font-family: var(--font-numerals); font-size: calc(var(--sc-h1) * 1.15); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.pm-price > span, .pm-billed { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.pm-price .pm-old { text-decoration: line-through; font-variant-numeric: tabular-nums; }',
    '.pm-plan ul { display: grid; gap: var(--space-2); align-content: start; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.pm-plan li { display: flex; align-items: center; gap: var(--space-2); }',
    '.pm-plan li .hw-icon { color: var(--color-success); inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.pm-plan .hw-btn, .pm-plan .pm-alt { inline-size: 100%; }',
    '.pm-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; text-align: center; transition: background-color 0.15s; }',
    '.pm-alt:hover { background: var(--color-surface); }',
    // Questions.
    '.pm-faq { display: grid; gap: var(--space-2); inline-size: 100%; max-inline-size: 44rem; margin-inline: auto; }',
    '.pm-q { display: grid; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color 0.2s, box-shadow 0.2s; }',
    '.pm-q[data-open="true"] { background: var(--color-surface); box-shadow: var(--shadow-sm); }',
    '.pm-q h3 { margin: 0; font-size: inherit; }',
    '.pm-q-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-4); font-weight: 700; text-align: start; border-radius: inherit; }',
    '.pm-q-head:hover { color: var(--color-accent-text); }',
    '.pm-q-head .hw-icon { color: var(--color-accent-text); padding: 0; background: none; border: 0; border-radius: 0; transition: transform 0.2s ease-out; }',
    '.pm-q[data-open="true"] .pm-q-head .hw-icon { transform: rotate(45deg); }',
    '.pm-q p { margin: 0; padding-inline: var(--space-4); padding-block-end: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); animation: pm-rise 0.25s ease-out; }',
    // The closing call and the «send me the link» field.
    '.pm-final { position: relative; overflow: hidden; display: grid; gap: var(--space-4); justify-items: center; padding-block: var(--space-7); padding-inline: var(--space-5); text-align: center; color: var(--color-on-primary); border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.pm-final::before, .pm-final::after { content: ""; position: absolute; border-radius: 50%; background: color-mix(in srgb, var(--color-on-primary) 10%, transparent); pointer-events: none; }',
    '.pm-final::before { inline-size: 18rem; block-size: 18rem; inset-block-start: -9rem; inset-inline-end: -6rem; }',
    '.pm-final::after { inline-size: 12rem; block-size: 12rem; inset-block-end: -6rem; inset-inline-start: -4rem; }',
    '.pm-final > * { position: relative; }',
    '.pm-final > p { margin: 0; max-inline-size: 34rem; color: color-mix(in srgb, var(--color-on-primary) 88%, transparent); }',
    '.pm-final .pm-stores { justify-content: center; }',
    '.pm-final .pm-store { border-color: color-mix(in srgb, var(--color-on-primary) 35%, transparent); }',
    '.pm-send { display: grid; gap: var(--space-2); inline-size: min(32rem, 100%); padding: var(--space-4); border-radius: var(--radius-lg); color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-lg); text-align: start; }',
    '.pm-send label { font-weight: 700; font-size: var(--sc-small); }',
    '.pm-send-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.pm-send-row .pm-input { flex: 1 1 12rem; }',
    '.pm-send small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.pm-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.pm-input::placeholder { color: var(--color-muted-text); }',
    '.pm-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.pm-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.pm-input:disabled { opacity: 0.6; }',
    '.pm-msg { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; overflow-wrap: anywhere; }',
    '.pm-msg .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.pm-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.pm-msg[data-tone="success"] { color: var(--color-success); }',
    '.pm-sending { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-weight: 700; font-size: var(--sc-small); }',
    '.pm-spinner { inline-size: 1em; block-size: 1em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: pm-spin 0.8s linear infinite; }',
    '.pm-done { display: grid; gap: var(--space-2); justify-items: start; animation: pm-rise 0.3s ease-out; }',
    // The footer.
    '.pm-foot { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(0, 1fr)); padding-block-start: var(--space-6); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.pm-foot p { margin: 0; color: var(--color-muted-text); }',
    '.pm-foot ul { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; color: var(--color-muted-text); }',
    '.pm-foot ul button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.pm-foot strong { display: block; margin-block-end: var(--space-2); }',
    '.pm-about { display: grid; gap: var(--space-3); align-content: start; }',
    '.pm-socials { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.pm-footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.pm-tools { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.pm-pill { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 3px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); }',
    '.pm-pill:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.pm-pill .pm-glyph { inline-size: 1.05em; block-size: 1.05em; }',
    '.pm-langmenu { position: absolute; z-index: 5; inset-block-end: calc(100% + 6px); inset-inline-start: 0; display: grid; min-inline-size: 10rem; padding: var(--space-1); border-radius: var(--radius-md); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); animation: pm-rise 0.18s ease-out; }',
    '.pm-langmenu > button { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-on-surface); text-align: start; }',
    '.pm-langmenu > button:hover { background: var(--color-surface); }',
    '.pm-langmenu > button[aria-pressed="true"] { font-weight: 700; color: var(--color-accent-text); }',
    '.pm-langmenu .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    // The layer: the drawer, the download dialog, the toast.
    '.pm-overlay { display: grid; place-items: center; padding: var(--space-4); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); animation: pm-fade 0.2s ease-out; }',
    '.pm-dialog { display: grid; grid-template-rows: auto minmax(0, 1fr); inline-size: min(30rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: pm-rise 0.25s ease-out; }',
    '.pm-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.pm-dialog-head h2 { margin: 0; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.pm-close { display: grid; place-items: center; flex: none; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-muted-text); }',
    '.pm-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.pm-close .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.pm-dialog-body { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.pm-dialog-body > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.pm-narrow { display: none; }',
    '.pm-get-box { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-4); align-items: center; }',
    '.pm-get-box .pm-code { inline-size: 8rem; block-size: 8rem; }',
    '.pm-get-box .pm-stores { display: grid; }',
    '.pm-overlay[data-kind="drawer"] { place-items: stretch start; padding: 0; }',
    '.pm-drawer { display: grid; grid-auto-rows: max-content; align-content: start; gap: var(--space-1); inline-size: min(18rem, 86%); block-size: 100%; padding: var(--space-3); overflow-y: auto; background: var(--color-background); box-shadow: var(--shadow-lg); animation: pm-in-ltr 0.25s ease-out; }',
    '.scene[dir="rtl"] .pm-drawer { animation-name: pm-in-rtl; }',
    '.pm-drawer .pm-dialog-head { padding-inline: var(--space-1); margin-block-end: var(--space-2); border: 0; }',
    '.pm-drawer > button:not(.hw-btn) { padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); font-weight: 700; text-align: start; }',
    '.pm-drawer > button:not(.hw-btn):hover, .pm-drawer > button[aria-current="true"] { background: var(--color-surface); }',
    '.pm-drawer > button[aria-current="true"] { color: var(--color-accent-text); }',
    '.pm-drawer .hw-btn { margin-block-start: var(--space-3); }',
    '.pm-bottom { display: grid; align-content: end; justify-items: center; padding: var(--space-3); pointer-events: none; }',
    '.pm-toast { display: flex; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); pointer-events: auto; animation: pm-rise 0.25s ease-out; }',
    '.pm-toast .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',

    // --- The app's screens inside the phones (iOS sizes in px; the kit's .ios-* blocks plus these).
    '.pa { font-size: 17px; line-height: 1.3; }',
    '.pa .ios-scroll { overflow: hidden; }',
    '.pa-body { flex: 1; min-block-size: 0; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 14px; padding-block: calc(var(--dv-top) + 8px) 0; padding-inline: 16px; overflow: hidden; }',
    '.pa-body--nav { padding-block-start: calc(var(--dv-top) + 54px); }',
    '.pa .ios-list { margin: 0; }',
    '.pa .ios-cell { min-block-size: 58px; }',
    '.pa .ios-cell-main > strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.pa .ios-cell-icon .pm-glyph, .pa .ios-cell-icon .hw-icon { inline-size: 18px; block-size: 18px; }',
    '.pa [data-tone] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.pa [data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.pa [data-tone="success"] { background: var(--color-success); }',
    '.pa [data-tone="warning"] { background: var(--color-warning); }',
    '.pa [data-tone="danger"] { background: var(--color-danger); }',
    '.pa [data-tone="info"] { background: var(--color-info); }',
    '.pa .ios-tab .pm-glyph { inline-size: 26px; block-size: 26px; }',
    '.pa .ios-tab.pa-on { color: var(--color-primary); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.pa .ios-round .pm-glyph { inline-size: 22px; block-size: 22px; }',
    '.pa-card { display: grid; gap: 8px; padding: 16px; border-radius: 22px; background: var(--color-background); }',
    '.scene[data-mode="dark"] .pa-card { background: var(--color-surface); }',
    '.pa-hello { display: flex; align-items: center; gap: 10px; }',
    '.pa-avatar { display: grid; place-items: center; flex: none; inline-size: 42px; block-size: 42px; border-radius: 50%; font-weight: 700; color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.pa-hello-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.25; }',
    '.pa-hello-text small { font-size: 13px; color: var(--color-muted-text); }',
    '.pa-hello-text strong { font-size: 20px; }',
    '.pa-balance { display: grid; gap: 8px; padding: 18px; border-radius: 26px; color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); box-shadow: 0 14px 30px -16px var(--color-primary); }',
    '.pa-balance > span:first-child { font-size: 14px; opacity: 0.9; }',
    '.pa-big { font-family: var(--font-numerals); font-size: 38px; font-weight: 700; line-height: 1.1; letter-spacing: -0.01em; }',
    // The unit of a big amount (ctx.money) stays small beside the number.
    '.pa-big .hw-riyal, .pa-big .hw-money-u { font-size: 16px; font-weight: 600; }',
    '.pa-meter { display: block; block-size: 8px; border-radius: 999px; overflow: hidden; background: color-mix(in srgb, currentColor 20%, transparent); }',
    '.pa-meter > span { display: block; block-size: 100%; border-radius: inherit; background: currentColor; }',
    '.pa-row { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; }',
    '.pa-actions { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; text-align: center; font-size: 12px; font-weight: 600; }',
    '.pa-actions > span { display: grid; justify-items: center; gap: 6px; }',
    '.pa-action-icon { display: grid; place-items: center; inline-size: 52px; block-size: 52px; border-radius: 50%; color: var(--color-accent-text); background: var(--color-background); }',
    '.scene[data-mode="dark"] .pa-action-icon { background: var(--color-surface); }',
    '.pa-action-icon .pm-glyph { inline-size: 22px; block-size: 22px; }',
    '.pa-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-block-start: 4px; }',
    '.pa-head strong { font-size: 20px; }',
    '.pa-head span { font-size: 15px; color: var(--color-accent-text); }',
    '.pa-money { flex: none; font-family: var(--font-numerals); font-weight: 600; font-size: 16px; font-variant-numeric: tabular-nums; color: var(--color-on-surface); }',
    '.pa-money[data-sign="plus"] { color: var(--color-success); }',
    '.pa-title { font-family: var(--font-heading); font-size: 34px; font-weight: 700; line-height: 1.15; }',
    '.pa-title-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }',
    '.pa-seg { display: flex; padding: 3px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font-size: 14px; font-weight: 600; }',
    '.pa-seg > span { flex: 1; padding-block: 6px; border-radius: 999px; text-align: center; }',
    '.pa-seg > .pa-on { background: var(--color-background); box-shadow: 0 2px 8px -1px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.pa-sum { display: flex; align-items: center; gap: 14px; }',
    '.pa-sum > span:last-child { display: grid; gap: 2px; min-inline-size: 0; }',
    '.pa-sum small { font-size: 13px; color: var(--color-muted-text); }',
    '.pa-ring { position: relative; display: grid; place-items: center; flex: none; inline-size: 64px; block-size: 64px; border-radius: 50%; font-family: var(--font-numerals); font-size: 14px; font-weight: 700; }',
    '.pa-ring::before { content: ""; position: absolute; inset: 7px; border-radius: 50%; background: var(--color-background); }',
    '.scene[data-mode="dark"] .pa-ring::before { background: var(--color-surface); }',
    '.pa-ring > span { position: relative; }',
    '.pa-cat .ios-cell-main { gap: 4px; }',
    '.pa-cat .pa-meter { block-size: 6px; color: var(--color-primary); }',
    '.pa-cat[data-near="true"] .pa-meter { color: var(--color-warning); }',
    '.pa-cat .ios-cell-value { font-family: var(--font-numerals); font-size: 15px; }',
    '.pa-tag { justify-self: start; display: inline-flex; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, transparent); }',
    '.pa-goal { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 22px; background: var(--color-background); }',
    '.scene[data-mode="dark"] .pa-goal { background: var(--color-surface); }',
    '.pa-goal .pa-ring { inline-size: 60px; block-size: 60px; font-size: 13px; }',
    '.pa-goal > span:last-child { display: grid; gap: 2px; min-inline-size: 0; }',
    '.pa-goal strong { font-size: 17px; }',
    '.pa-goal small { font-size: 13px; color: var(--color-muted-text); }',
    '.pa-amounts { font-family: var(--font-numerals); font-size: 14px; }',
    '.pa-shared { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--color-accent-text); }',
    '.pa-shared > span:first-child { display: flex; }',
    '.pa-shared i { display: grid; place-items: center; inline-size: 20px; block-size: 20px; border-radius: 50%; font-style: normal; font-size: 10px; color: var(--color-on-secondary); background: var(--color-secondary); border: 1.5px solid var(--color-background); }',
    '.pa-shared i + i { margin-inline-start: -6px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.pa .ios-btn { inline-size: 100%; margin: 0; }',
    '.pa .ios-btn .pm-glyph, .pa .ios-btn .hw-icon { inline-size: 20px; block-size: 20px; }',
    '.pa-lock { color: var(--color-primary-50); background: radial-gradient(90% 60% at 80% 10%, var(--color-secondary-600), transparent 70%), linear-gradient(170deg, var(--color-primary-700), var(--color-secondary-900)); }',
    '.pa-clock { display: grid; justify-items: center; gap: 2px; padding-block: calc(var(--dv-top) + 20px) 26px; line-height: 1; }',
    '.pa-clock span { font-size: 18px; font-weight: 600; opacity: 0.9; }',
    '.pa-clock strong { font-family: var(--font-numerals); font-size: 92px; font-weight: 700; letter-spacing: -0.02em; }',
    '.pa-notes { display: grid; gap: 8px; padding-inline: 10px; }',
    '.pa-note { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: 24px; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 80%, transparent); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); font-size: 15px; line-height: 1.3; }',
    '.pa-note-icon { display: grid; place-items: center; flex: none; inline-size: 38px; block-size: 38px; border-radius: 10px; color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.pa-note-icon .pm-glyph { inline-size: 22px; block-size: 22px; }',
    '.pa-note-main { display: grid; flex: 1; min-inline-size: 0; gap: 1px; }',
    '.pa-note-head { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: var(--color-muted-text); }',
    '.pa-note-main strong { font-size: 15px; }',
    '.pa-lock-foot { display: flex; justify-content: space-between; margin-block-start: auto; padding-block: 0 calc(var(--dv-bottom) + 18px); padding-inline: 44px; }',
    '.pa-lock-foot > span { display: grid; place-items: center; inline-size: 50px; block-size: 50px; border-radius: 50%; background: color-mix(in srgb, var(--color-neutral-950) 35%, transparent); }',
    '.pa-lock-foot .pm-glyph { inline-size: 22px; block-size: 22px; }',
    '.pa-chip { justify-self: start; display: inline-flex; padding: 2px 10px; border-radius: 999px; font-size: 13px; font-weight: 700; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, transparent); }',
    '.pa-chart { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); align-items: end; gap: 10px; block-size: 150px; padding-block-start: 6px; }',
    '.pa-col { display: grid; grid-template-rows: minmax(0, 1fr) auto; justify-items: center; gap: 6px; block-size: 100%; font-size: 12px; color: var(--color-muted-text); }',
    '.pa-col > span:first-child { align-self: end; inline-size: 100%; border-radius: 8px 8px 4px 4px; background: color-mix(in srgb, var(--color-primary) 26%, transparent); }',
    '.pa-col[data-on="true"] { color: var(--color-on-surface); font-weight: 700; }',
    '.pa-col[data-on="true"] > span:first-child { background: var(--color-primary); }',
    '.pa-col[data-partial="true"] > span:first-child { background: color-mix(in srgb, var(--color-primary) 12%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--color-primary) 40%, transparent); }',
    '.pa-share { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; align-items: center; font-size: 15px; }',
    '.pa-share .pa-meter { grid-column: 1 / -1; block-size: 6px; color: var(--color-primary); }',
    '.pa-share > span:nth-child(2) { font-family: var(--font-numerals); color: var(--color-muted-text); }',

    // Wide previews first; then what changes as the window narrows.
    '@container (max-width: 52rem) { .pm-links { display: none; } .pm-menu { display: inline-grid; } .pm-foot { grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); } .pm-about { grid-column: 1 / -1; } }',
    '@container (max-width: 44rem) { .pm-hero, .pm-feat { grid-template-columns: minmax(0, 1fr); } .pm-hero { padding-block-start: var(--space-3); } .pm-qr { display: none; } .pm-steps { grid-template-columns: minmax(0, 1fr); } .pm-reel { grid-template-columns: minmax(0, 1fr); } .pm-slide--side { display: none; } .pm-tab:not([aria-selected="true"]) .pm-tab-text { display: none; } .pm-get-box { grid-template-columns: minmax(0, 1fr); } .pm-get-box .pm-code, .pm-wide { display: none; } .pm-narrow { display: block; } .pm-main { gap: var(--space-7); } }',
    '@container (max-width: 34rem) { .pm-top { padding-inline: var(--space-3); } .pm-end .hw-btn { display: none; } .pm-main { padding-inline: var(--space-3); gap: var(--space-6); } .pm-hero h1 { font-size: var(--sc-h1); } .pm-art .dv-phone { zoom: 0.5; } .pm-panel .dv-phone, .pm-slide--main .dv-phone { zoom: 0.48; } .pm-stats, .pm-plan, .pm-quote, .pm-final { padding-inline: var(--space-3); } .pm-stats strong, .pm-price strong { font-size: var(--sc-h2); } .pm-chip { max-inline-size: 44%; padding-inline: var(--space-1) var(--space-2); font-size: 0.75rem; } .pm-chip--a { inset-block-start: 3%; } .pm-chip--b { inset-block-end: 5%; } .pm-chip-icon { inline-size: 1.5rem; block-size: 1.5rem; } .pm-overlay { padding: var(--space-2); } .pm-dialog-body { padding: var(--space-3); } .pm-send { padding: var(--space-3); } }'
  ].join('\n');

  /* ---------------------------------------------------------------- the page */

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var A = T.app;
    var el = ctx.el;
    var live = ctx.live;
    var still = !live || reduced();
    var rtl = ctx.lang === 'ar';
    if (!S.shown) S.shown = {};
    if (live) unwire();
    var swap = live ? once.swap : null;
    var from = live ? once.from : null;
    once.swap = null;
    once.from = null;

    var page = el('div', 'pm');
    if (live && !S.entered && !still) page.setAttribute('data-enter', 'true');
    if (live) ctx.keep({ entered: true });

    function fill(text, values) {
      return text.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : all;
      });
    }
    function key(node, k) {
      node.setAttribute('data-k', k);
      return node;
    }
    function b(cls, label, k, onClick) {
      var n = el('button', 'pm-b' + (cls ? ' ' + cls : ''), label);
      n.type = 'button';
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function iconKey(cls, node, label, k, onClick) {
      var n = b(cls, null, k, onClick);
      n.setAttribute('aria-label', label);
      n.appendChild(node);
      return n;
    }
    function recipe(label, k, onClick) {
      var n = ctx.button(label);
      key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function icon(name) {
      return MEANINGS[name] ? ctx.icon(name) : glyph(name);
    }
    function money(n, opts) {
      return ctx.num(n, opts);
    }
    function pct(n) {
      return ctx.num(n, { style: 'percent' });
    }
    function rootOf(ev) {
      return ev && ev.currentTarget && ev.currentTarget.getRootNode ? ev.currentTarget.getRootNode() : null;
    }
    function focusKey(shadow, k) {
      var n = k && shadow && shadow.querySelector ? shadow.querySelector('[data-k="' + k + '"]') : null;
      if (n) n.focus({ preventScroll: true });
    }
    function toast(kind, i) {
      ctx.set(function (s) {
        s.toast = { kind: kind, i: i || 0 };
        s.toastId += 1;
      });
      var id = S.toastId;
      ctx.later(2600, function (s) {
        if (s.toastId === id) s.toast = null;
      });
    }
    // The drawer and the dialog: the focus goes in, and back to the key that opened them.
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      ctx.set(function (s) {
        patch(s);
        s.opener = opener;
        s.langMenu = false;
      });
      var first = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
      if (first) first.focus({ preventScroll: true });
    }
    function closing(shadow) {
      var opener = S.opener;
      ctx.set({ dialog: false, drawer: false });
      focusKey(shadow, opener);
    }
    function getApp(ev) {
      opening(ev, function (s) {
        s.dialog = true;
        s.drawer = false;
      });
    }
    function goTo(i, ev) {
      var shadow = rootOf(ev);
      var fromDrawer = S.drawer;
      run.goal = i;
      clearTimeout(run.goalTimer);
      run.goalTimer = setTimeout(function () {
        run.goal = null;
      }, 1500);
      ctx.set({ nav: i, drawer: false });
      ctx.reveal('[data-anchor="' + SECTIONS[i] + '"]');
      if (fromDrawer) focusKey(shadow, 'menu');
    }
    function toTop() {
      ctx.set({ nav: -1 });
      ctx.reveal(0);
    }
    function meter(share) {
      var n = el('span', 'pa-meter');
      var f = el('span');
      f.style.inlineSize = Math.round(Math.min(1, share) * 100) + '%';
      n.appendChild(f);
      return n;
    }
    function ring(share) {
      var r = el('span', 'pa-ring');
      var p = Math.round(share * 100);
      r.style.background =
        'conic-gradient(var(--color-primary) ' +
        p +
        '%, color-mix(in srgb, var(--color-on-surface) 10%, transparent) 0)';
      r.appendChild(el('span', null, pct(share)));
      return r;
    }
    function stars(value, label) {
      var box = el('span', 'pm-stars');
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', label);
      var base = el('span', 'pm-stars-row');
      var over = el('span', 'pm-stars-fill');
      var row = el('span', 'pm-stars-row');
      for (var i = 0; i < 5; i++) {
        base.appendChild(glyph('star'));
        row.appendChild(glyph('star'));
      }
      over.style.inlineSize = (value / 5) * 100 + '%';
      over.appendChild(row);
      box.appendChild(base);
      box.appendChild(over);
      return box;
    }
    function code() {
      var box = el('span', 'pm-code');
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', T.qr[2]);
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '-1 -1 27 27');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('shape-rendering', 'crispEdges');
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', qr());
      svg.appendChild(p);
      box.appendChild(svg);
      return box;
    }
    function stores(prefix, first) {
      var row = el('div', 'pm-stores');
      T.stores.forEach(function (s, i) {
        var k = b('pm-store pm-lift', null, prefix + '-' + i, function () {
          toast(0);
        });
        if (first && i === 0) k.setAttribute('data-first', 'true');
        k.appendChild(glyph(i === 0 ? 'phone' : 'download'));
        var t = el('span');
        t.appendChild(el('small', null, s[0]));
        t.appendChild(el('strong', null, s[1]));
        k.appendChild(t);
        row.appendChild(k);
      });
      return row;
    }
    function head(kicker, title, lead) {
      var h = el('div', 'pm-head');
      if (kicker) h.appendChild(el('span', 'pm-kicker', kicker));
      h.appendChild(el('h2', null, title));
      if (lead) h.appendChild(el('p', null, lead));
      return h;
    }
    function reveal(node, name) {
      node.classList.add('pm-reveal');
      node.setAttribute('data-reveal', name);
      if (still || S.shown[name]) node.setAttribute('data-shown', 'true');
      return node;
    }
    function section(name, nav) {
      var s = el('section', 'pm-section');
      if (nav) s.setAttribute('data-section', name);
      var a = el('span', 'pm-anchor');
      a.setAttribute('data-anchor', name);
      s.appendChild(a);
      return reveal(s, name);
    }
    function brand(k) {
      var n = b('pm-brand', null, k, toTop);
      var m = el('span', 'pm-mark');
      m.appendChild(glyph('wallet'));
      n.appendChild(m);
      n.appendChild(el('span', null, ctx.brand));
      return n;
    }
    // Time-based delays keep the floating parts where they were when the example is drawn again.
    function steady(node, period, shift) {
      node.style.animationDelay = -((Date.now() - T0 + (shift || 0)) % period) + 'ms';
      return node;
    }

    /* ------------------------------------------------------------ the app's screens */

    function shell(cls, n) {
      var s = el('div', 'ios-screen pa' + (cls ? ' ' + cls : ''));
      s.setAttribute('data-screen', String(n));
      return s;
    }
    function round(name) {
      var r = el('span', 'ios-round');
      r.appendChild(icon(name));
      return r;
    }
    function nav(title) {
      var n = el('div', 'ios-nav');
      n.appendChild(el('span', 'ios-nav-side'));
      n.appendChild(el('span', 'ios-nav-title', title));
      var side = el('span', 'ios-nav-side');
      side.appendChild(round('plus'));
      n.appendChild(side);
      return n;
    }
    function tabbar(on) {
      var bar = el('div', 'ios-tabbar');
      ['home', 'wallet', 'target', 'chart'].forEach(function (g, i) {
        var tab = el('span', 'ios-tab' + (i === on ? ' pa-on' : ''));
        tab.appendChild(icon(g));
        tab.appendChild(el('span', null, A.tabs[i]));
        bar.appendChild(tab);
      });
      return bar;
    }
    function cellIcon(g) {
      var c = el('span', 'ios-cell-icon');
      c.setAttribute('data-tone', TONES[g] || 'primary');
      c.appendChild(icon(g));
      return c;
    }
    // A big amount in the identity's currency (ctx.money): the unit small beside the number.
    function amount(n) {
      var a = el('strong', 'pa-big');
      a.appendChild(ctx.money(n));
      return a;
    }

    function homeScreen() {
      var s = shell('ios-grouped', 0);
      var body = el('div', 'pa-body');
      var hello = el('div', 'pa-hello');
      hello.appendChild(el('span', 'pa-avatar', A.hello[2]));
      var ht = el('span', 'pa-hello-text');
      ht.appendChild(el('small', null, A.hello[0]));
      ht.appendChild(el('strong', null, A.hello[1]));
      hello.appendChild(ht);
      hello.appendChild(round('bell'));
      body.appendChild(hello);
      var bal = el('div', 'pa-balance');
      var share = A.balance[0] / A.balance[1];
      bal.appendChild(el('span', null, A.left));
      bal.appendChild(amount(A.balance[0]));
      bal.appendChild(meter(share));
      var row = el('div', 'pa-row');
      row.appendChild(el('span', null, fill(A.of, { n: money(A.balance[1]) })));
      row.appendChild(el('span', null, pct(share)));
      bal.appendChild(row);
      body.appendChild(bal);
      var acts = el('div', 'pa-actions');
      ['plus', 'swap', 'doc', 'chart'].forEach(function (g, i) {
        var a = el('span');
        var ic = el('span', 'pa-action-icon');
        ic.appendChild(icon(g));
        a.appendChild(ic);
        a.appendChild(el('span', null, A.actions[i]));
        acts.appendChild(a);
      });
      body.appendChild(acts);
      var hd = el('div', 'pa-head');
      hd.appendChild(el('strong', null, A.recent));
      hd.appendChild(el('span', null, A.all));
      body.appendChild(hd);
      var list = el('ul', 'ios-list');
      A.moves.forEach(function (m) {
        var li = el('li');
        var c = el('div', 'ios-cell');
        c.appendChild(cellIcon(m[3]));
        var main = el('span', 'ios-cell-main');
        main.appendChild(el('strong', null, m[0]));
        main.appendChild(el('span', 'ios-cell-sub', m[1]));
        c.appendChild(main);
        var v = el('span', 'pa-money', money(m[2], { signDisplay: 'exceptZero' }));
        if (m[2] > 0) v.setAttribute('data-sign', 'plus');
        c.appendChild(v);
        li.appendChild(c);
        list.appendChild(li);
      });
      body.appendChild(list);
      s.appendChild(body);
      s.appendChild(tabbar(0));
      return s;
    }

    function budgetScreen() {
      var s = shell('ios-grouped', 1);
      s.appendChild(nav(A.tabs[1]));
      var body = el('div', 'pa-body pa-body--nav');
      body.appendChild(el('div', 'pa-title', A.month));
      var seg = el('div', 'pa-seg');
      A.seg.forEach(function (x, i) {
        seg.appendChild(el('span', i === 1 ? 'pa-on' : null, x));
      });
      body.appendChild(seg);
      var spent = 0;
      var limit = 0;
      A.cats.forEach(function (c) {
        spent += c[1];
        limit += c[2];
      });
      var sum = el('div', 'pa-card pa-sum');
      sum.appendChild(ring(spent / limit));
      var st = el('span');
      st.appendChild(el('strong', null, fill(A.spent, { a: money(spent), b: money(limit) })));
      st.appendChild(el('small', null, fill(A.daysLeft, { n: money(A.days) })));
      sum.appendChild(st);
      body.appendChild(sum);
      var list = el('ul', 'ios-list');
      A.cats.forEach(function (c) {
        var share = c[1] / c[2];
        var li = el('li');
        var cell = el('div', 'ios-cell pa-cat');
        if (share >= 0.8) cell.setAttribute('data-near', 'true');
        cell.appendChild(cellIcon(c[3]));
        var main = el('span', 'ios-cell-main');
        main.appendChild(el('strong', null, c[0]));
        main.appendChild(meter(share));
        main.appendChild(el('span', 'ios-cell-sub', money(c[1]) + ' ' + fill(A.of, { n: money(c[2]) })));
        if (share >= 0.8) main.appendChild(el('span', 'pa-tag', A.near));
        cell.appendChild(main);
        cell.appendChild(el('span', 'ios-cell-value', pct(share)));
        li.appendChild(cell);
        list.appendChild(li);
      });
      body.appendChild(list);
      s.appendChild(body);
      s.appendChild(tabbar(1));
      return s;
    }

    function goalsScreen() {
      var s = shell('ios-grouped', 2);
      var body = el('div', 'pa-body');
      var tr = el('div', 'pa-title-row');
      tr.appendChild(el('div', 'pa-title', A.goalsTitle));
      tr.appendChild(round('plus'));
      body.appendChild(tr);
      A.goals.forEach(function (g, i) {
        var card = el('div', 'pa-goal');
        card.appendChild(ring(g[1] / g[2]));
        var main = el('span');
        main.appendChild(el('strong', null, g[0]));
        var am = el('span', 'pa-amounts', money(g[1]) + ' / ');
        am.appendChild(ctx.money(g[2]));
        main.appendChild(am);
        main.appendChild(el('small', null, fill(A.monthsLeft, { n: money(g[4]) })));
        if (i === 2) {
          var sh = el('span', 'pa-shared');
          var who = el('span');
          A.family.forEach(function (f) {
            who.appendChild(el('i', null, f));
          });
          sh.appendChild(who);
          sh.appendChild(el('span', null, A.shared));
          main.appendChild(sh);
        }
        card.appendChild(main);
        body.appendChild(card);
      });
      var add = el('span', 'ios-btn ios-btn--tinted');
      add.appendChild(icon('plus'));
      add.appendChild(el('span', null, A.newGoal));
      body.appendChild(add);
      s.appendChild(body);
      s.appendChild(tabbar(2));
      return s;
    }

    function alertsScreen() {
      var s = shell('pa-lock', 3);
      var clock = el('div', 'pa-clock');
      clock.appendChild(el('span', null, ctx.date(LOCK_DAY, { weekday: 'long', day: 'numeric', month: 'long' })));
      clock.appendChild(el('strong', null, money(9) + ':' + money(41)));
      s.appendChild(clock);
      var notes = el('div', 'pa-notes');
      A.notes.forEach(function (n) {
        var note = el('div', 'pa-note');
        var ic = el('span', 'pa-note-icon');
        ic.appendChild(glyph('wallet'));
        note.appendChild(ic);
        var main = el('span', 'pa-note-main');
        var top = el('span', 'pa-note-head');
        top.appendChild(el('span', null, ctx.brand));
        top.appendChild(el('span', null, n[0]));
        main.appendChild(top);
        main.appendChild(el('strong', null, n[1]));
        var line = el('span');
        line.appendChild(ctx.rich(n[2], { n: n[4] === 'percent' ? pct(n[3]) : ctx.money(n[3]) }));
        main.appendChild(line);
        note.appendChild(main);
        notes.appendChild(note);
      });
      s.appendChild(notes);
      var foot = el('div', 'pa-lock-foot');
      ['flash', 'camera'].forEach(function (g) {
        var r = el('span');
        r.appendChild(glyph(g));
        foot.appendChild(r);
      });
      s.appendChild(foot);
      return s;
    }

    function reportsScreen() {
      var s = shell('ios-grouped', 4);
      var body = el('div', 'pa-body');
      var tr = el('div', 'pa-title-row');
      tr.appendChild(el('div', 'pa-title', A.tabs[3]));
      tr.appendChild(round('bell'));
      body.appendChild(tr);
      var card = el('div', 'pa-card');
      card.appendChild(el('small', 'ios-cell-sub', A.total));
      card.appendChild(amount(A.totalValue));
      card.appendChild(el('span', 'pa-chip', fill(A.change, { n: pct(A.changeValue) })));
      var chart = el('div', 'pa-chart');
      var max = Math.max.apply(null, A.values);
      A.values.forEach(function (v, i) {
        var col = el('span', 'pa-col');
        if (i === 4) col.setAttribute('data-on', 'true');
        if (i === A.values.length - 1) col.setAttribute('data-partial', 'true');
        var bar = el('span');
        bar.style.blockSize = Math.round((v / max) * 100) + '%';
        col.appendChild(bar);
        col.appendChild(el('span', null, A.months[i]));
        chart.appendChild(col);
      });
      card.appendChild(chart);
      body.appendChild(card);
      var top = el('div', 'pa-card');
      top.appendChild(el('strong', null, A.top));
      A.shares.forEach(function (x) {
        var row = el('div', 'pa-share');
        row.appendChild(el('span', null, x[0]));
        row.appendChild(el('span', null, pct(x[1])));
        row.appendChild(meter(x[1] / A.shares[0][1]));
        top.appendChild(row);
      });
      body.appendChild(top);
      s.appendChild(body);
      s.appendChild(tabbar(3));
      return s;
    }

    function screen(i) {
      return [homeScreen, budgetScreen, goalsScreen, alertsScreen, reportsScreen][i]();
    }
    // A phone as a picture of the app: its screens hold nothing to press.
    function phone(node, label, n, cls) {
      var ph = ctx.phone({ screen: node, label: label, bar: n === 3 ? 'light' : undefined });
      var dev = ph.querySelector('.dv-phone');
      if (dev) dev.setAttribute('role', 'img');
      var wrap = el('div', 'pm-device' + (cls ? ' ' + cls : ''));
      wrap.appendChild(ph);
      return wrap;
    }

    /* ------------------------------------------------------------ the header */

    var top = el('header', 'pm-top');
    top.setAttribute('data-solid', String(live && run.solid));
    var bar = el('div', 'pm-bar');
    bar.appendChild(brand('brand'));
    var links = el('nav', 'pm-links');
    links.setAttribute('aria-label', T.menu[0]);
    T.nav.forEach(function (label, i) {
      var a = b('pm-link-key', label, 'nav-' + i, function (ev) {
        goTo(i, ev);
      });
      a.setAttribute('data-nav', String(i));
      if (S.nav === i) a.setAttribute('aria-current', 'true');
      links.appendChild(a);
    });
    bar.appendChild(links);
    var end = el('div', 'pm-end');
    end.appendChild(recipe(T.download, 'get', getApp));
    var menu = iconKey('pm-menu pm-plain', ctx.icon('menu'), T.menu[0], 'menu', function (ev) {
      opening(ev, function (s) {
        s.drawer = true;
      });
    });
    menu.setAttribute('aria-expanded', String(!!S.drawer));
    end.appendChild(menu);
    bar.appendChild(end);
    top.appendChild(bar);
    page.appendChild(top);

    var main = el('div', 'pm-main');

    /* ------------------------------------------------------------ the hero */

    var hero = el('section', 'pm-hero');
    var copy = el('div', 'pm-copy');
    var badge = el('span', 'pm-badge');
    badge.appendChild(el('b', null, T.badge[0]));
    badge.appendChild(el('span', null, T.badge[1]));
    copy.appendChild(badge);
    var h1 = el('h1');
    h1.appendChild(el('span', null, T.title));
    var typed = el('span', 'pm-typed');
    typed.setAttribute('aria-hidden', 'true');
    var word = el('span', 'pm-word');
    if (live && !still) {
      if (typer.n < 0) typer.n = T.words[0].length;
      typer.n = Math.min(typer.n, T.words[typer.i % T.words.length].length);
      word.textContent = T.words[typer.i % T.words.length].slice(0, typer.n);
    } else word.textContent = T.words[0];
    typed.appendChild(word);
    typed.appendChild(el('span', 'pm-caret'));
    h1.appendChild(typed);
    h1.appendChild(el('span', 'pm-hide', ' ' + T.words[0]));
    copy.appendChild(h1);
    if (live) {
      typer.node = word;
      typer.words = T.words;
      if (still) {
        clearTimeout(typer.timer);
        typer.timer = 0;
      } else if (!typer.timer) typer.timer = setTimeout(typeStep, 700);
    }
    copy.appendChild(el('p', 'pm-lead', T.lead));
    var get = el('div', 'pm-get');
    get.appendChild(stores('store'));
    var qrBox = el('div', 'pm-qr');
    qrBox.appendChild(code());
    var qt = el('span');
    qt.appendChild(el('strong', null, T.qr[0]));
    qt.appendChild(el('small', null, T.qr[1]));
    qrBox.appendChild(qt);
    get.appendChild(qrBox);
    copy.appendChild(get);
    var proof = el('div', 'pm-proof');
    var rate = el('span');
    rate.appendChild(
      stars(
        T.rating.value,
        fill(T.rating.label, { n: ctx.num(T.rating.value, { minimumFractionDigits: 1 }), max: ctx.num(T.rating.max) })
      )
    );
    rate.appendChild(el('strong', null, ctx.num(T.rating.value, { minimumFractionDigits: 1 })));
    rate.appendChild(el('span', null, fill(T.rating.reviews, { n: ctx.num(T.rating.count) })));
    proof.appendChild(rate);
    var users = el('span');
    users.appendChild(el('strong', null, '+' + ctx.num(T.users.count, { notation: 'compact' })));
    users.appendChild(el('span', null, T.users.text));
    proof.appendChild(users);
    var how = b('pm-link', null, 'how', function () {
      ctx.reveal('[data-anchor="how"]');
    });
    how.appendChild(el('span', null, T.howLink));
    proof.appendChild(how);
    copy.appendChild(proof);
    hero.appendChild(copy);

    var art = el('div', 'pm-art');
    var float = steady(el('div', 'pm-float'), 6000);
    float.appendChild(phone(homeScreen(), T.phones[0], 0));
    art.appendChild(float);
    T.chips.forEach(function (c, i) {
      var chip = steady(el('div', 'pm-chip pm-chip--' + (i ? 'b' : 'a')), 7000, i * 2500);
      chip.setAttribute('aria-hidden', 'true');
      var ci = el('span', 'pm-chip-icon');
      ci.appendChild(i ? ctx.icon('bell') : glyph('up'));
      chip.appendChild(ci);
      var ct = el('span');
      var sum = el('strong');
      sum.appendChild(ctx.money(c[0], i ? undefined : { signDisplay: 'exceptZero' }));
      ct.appendChild(sum);
      ct.appendChild(el('small', null, c[1]));
      chip.appendChild(ct);
      art.appendChild(chip);
    });
    hero.appendChild(art);
    main.appendChild(hero);

    /* ------------------------------------------------------------ numbers and the press strip */

    var counters = [];
    function figure(kind, v) {
      if (kind === 'users') return '+' + ctx.num(Math.round(v), { notation: 'compact', maximumFractionDigits: 0 });
      if (kind === 'rating') return ctx.num(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      if (kind === 'percent') return ctx.num(v, { style: 'percent' });
      return ctx.num(Math.round(v));
    }
    var stats = reveal(el('div', 'pm-stats'), 'stats');
    var counting = live && !still && !S.counted;
    T.stats.forEach(function (s) {
      var box = el('div');
      var n = el('strong', null, figure(s[1], counting ? 0 : s[0]));
      if (counting) counters.push({ node: n, value: s[0], kind: s[1] });
      box.appendChild(n);
      box.appendChild(el('span', null, s[2]));
      stats.appendChild(box);
    });
    main.appendChild(stats);

    var press = reveal(el('div', 'pm-press'), 'press');
    var ph = el('div', 'pm-press-head');
    ph.appendChild(el('span', null, T.press.title));
    var moving = live && !still;
    if (moving) {
      var pause = iconKey(
        'pm-round pm-round--small',
        S.pressPaused ? ctx.icon('play') : glyph('pause'),
        S.pressPaused ? T.press.play : T.press.pause,
        'press-pause',
        function () {
          hold(!S.pressPaused);
          ctx.set({ pressPaused: !S.pressPaused });
        }
      );
      pause.setAttribute('aria-pressed', String(!!S.pressPaused));
      ph.appendChild(pause);
    }
    press.appendChild(ph);
    var strip = el('div', 'pm-strip');
    for (var c = 0; c < 3; c++) {
      var copyBox = el('span');
      if (c) copyBox.setAttribute('aria-hidden', 'true');
      T.press.names.forEach(function (name, i) {
        var nm = el('span', null, name);
        nm.setAttribute('data-look', String(i % 6));
        copyBox.appendChild(nm);
        var sep = el('span', null, ' • ');
        sep.setAttribute('data-sep', '');
        sep.setAttribute('aria-hidden', 'true');
        copyBox.appendChild(sep);
      });
      strip.appendChild(copyBox);
    }
    press.appendChild(strip);
    main.appendChild(press);

    /* ------------------------------------------------------------ features */

    var F = T.features;
    var features = section('features', true);
    features.appendChild(head(F.kicker, F.title, F.lead));
    var feat = el('div', 'pm-feat');
    var tabs = el('div', 'pm-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', F.label);
    tabs.setAttribute('aria-orientation', 'vertical');
    function pickFeature(j) {
      if (j === S.feature) return;
      once.swap = { from: S.feature, to: j };
      ctx.set({ feature: j });
    }
    F.tabs.forEach(function (t, i) {
      var on = S.feature === i;
      var tab = b('pm-tab', null, 'feat-' + i, function () {
        pickFeature(i);
      });
      tab.id = 'pm-tab-' + i;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(on));
      tab.setAttribute('aria-controls', 'pm-feat-panel');
      tab.tabIndex = on ? 0 : -1;
      var ic = el('span', 'pm-tab-icon');
      ic.appendChild(icon(['wallet', 'target', 'bell', 'chart'][i]));
      tab.appendChild(ic);
      tab.appendChild(el('strong', null, t[0]));
      tab.appendChild(el('span', 'pm-tab-text', t[1]));
      tabs.appendChild(tab);
    });
    tabs.addEventListener('keydown', function (e) {
      var n = F.tabs.length;
      var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
      var back = rtl ? 'ArrowRight' : 'ArrowLeft';
      var j = null;
      if (e.key === 'ArrowDown' || e.key === fwd) j = (S.feature + 1) % n;
      else if (e.key === 'ArrowUp' || e.key === back) j = (S.feature + n - 1) % n;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = n - 1;
      if (j === null) return;
      e.preventDefault();
      var shadow = e.currentTarget.getRootNode();
      pickFeature(j);
      focusKey(shadow, 'feat-' + j);
    });
    feat.appendChild(tabs);
    var panel = key(el('div', 'pm-panel'), 'feat-panel');
    panel.id = 'pm-feat-panel';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'pm-tab-' + S.feature);
    panel.tabIndex = 0;
    var shown = FEATURE_SCREENS[S.feature];
    var stack = el('div', 'pa-stack');
    if (swap && swap.to === S.feature && !still) {
      var old = screen(FEATURE_SCREENS[swap.from]);
      old.classList.add('pa-old');
      stack.appendChild(old);
    }
    var now = screen(shown);
    if (swap && !still) now.classList.add('pa-in');
    stack.appendChild(now);
    panel.appendChild(phone(stack, fill(T.phones[1], { name: F.tabs[S.feature][0] }), shown));
    feat.appendChild(panel);
    features.appendChild(feat);
    main.appendChild(features);

    /* ------------------------------------------------------------ how it works */

    var St = T.steps;
    var steps = section('how');
    steps.appendChild(head(St.kicker, St.title));
    var ol = el('ol', 'pm-steps pm-stagger');
    St.items.forEach(function (s, i) {
      var li = el('li', 'pm-lift');
      var ic = el('span', 'pm-step-icon');
      ic.appendChild(glyph(['download', 'shield', 'target'][i]));
      ic.appendChild(el('b', null, ctx.num(i + 1)));
      li.appendChild(ic);
      li.appendChild(el('strong', null, s[0]));
      li.appendChild(el('p', null, s[1]));
      ol.appendChild(li);
    });
    steps.appendChild(ol);
    main.appendChild(steps);

    /* ------------------------------------------------------------ the screens carousel */

    var Sh = T.shots;
    var shots = section('screens', true);
    shots.appendChild(head(Sh.kicker, Sh.title));
    function move(d) {
      // The next screen comes in from the end side of the reading direction.
      once.from = d > 0 !== rtl ? 'plus' : 'minus';
      ctx.set(function (s) {
        s.shot = (s.shot + d + SHOTS) % SHOTS;
      });
    }
    function goShot(i) {
      if (i === S.shot) return;
      once.from = i > S.shot !== rtl ? 'plus' : 'minus';
      ctx.set({ shot: i });
    }
    var reel = key(el('div', 'pm-reel'), 'reel');
    reel.setAttribute('role', 'region');
    reel.setAttribute('aria-roledescription', Sh.kind);
    reel.setAttribute('aria-label', Sh.label);
    reel.tabIndex = 0;
    if (from && !still) reel.setAttribute('data-from', from);
    [-1, 0, 1].forEach(function (d) {
      var i = (S.shot + d + SHOTS) % SHOTS;
      var label = fill(T.phones[1], { name: Sh.items[i][0] });
      var slide = el('div', 'pm-slide ' + (d ? 'pm-slide--side' : 'pm-slide--main'));
      if (d) {
        slide.setAttribute('aria-hidden', 'true');
        slide.addEventListener('click', function () {
          move(d);
        });
      }
      slide.appendChild(phone(screen(i), label, i));
      reel.appendChild(slide);
    });
    reel.addEventListener('keydown', function (e) {
      var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
      var back = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === fwd) move(1);
      else if (e.key === back) move(-1);
      else if (e.key === 'Home') goShot(0);
      else if (e.key === 'End') goShot(SHOTS - 1);
      else return;
      e.preventDefault();
    });
    shots.appendChild(reel);
    var cap = el('div', 'pm-caption');
    cap.setAttribute('aria-live', 'polite');
    cap.appendChild(el('strong', null, Sh.items[S.shot][0]));
    cap.appendChild(el('span', null, Sh.items[S.shot][1]));
    shots.appendChild(cap);
    var keys = el('div', 'pm-carousel');
    keys.appendChild(
      iconKey('pm-round pm-back', ctx.icon('chevron'), Sh.prev, 'shot-prev', function () {
        move(-1);
      })
    );
    var dots = el('div', 'pm-dots');
    for (var di = 0; di < SHOTS; di++)
      (function (i) {
        var d = b('pm-dot', null, 'shot-' + i, function () {
          goShot(i);
        });
        d.setAttribute('aria-label', fill(Sh.dot, { n: ctx.num(i + 1), total: ctx.num(SHOTS) }));
        if (i === S.shot) d.setAttribute('aria-current', 'true');
        dots.appendChild(d);
      })(di);
    keys.appendChild(dots);
    keys.appendChild(
      iconKey('pm-round', ctx.icon('chevron'), Sh.next, 'shot-next', function () {
        move(1);
      })
    );
    shots.appendChild(keys);
    main.appendChild(shots);

    /* ------------------------------------------------------------ reviews */

    var Q = T.quotes;
    var quotes = section('quotes');
    quotes.appendChild(head(Q.kicker, Q.title));
    var qs = el('div', 'pm-quotes pm-stagger');
    Q.items.forEach(function (q) {
      var fig = el('figure', 'pm-quote pm-lift');
      fig.appendChild(stars(q[4], fill(T.rating.label, { n: ctx.num(q[4]), max: ctx.num(T.rating.max) })));
      fig.appendChild(el('blockquote', null, q[0]));
      var who = el('figcaption', 'pm-person');
      who.appendChild(el('span', 'pm-avatar', q[3]));
      var wt = el('span');
      wt.appendChild(el('strong', null, q[1]));
      wt.appendChild(el('small', null, q[2]));
      who.appendChild(wt);
      fig.appendChild(who);
      qs.appendChild(fig);
    });
    quotes.appendChild(qs);
    main.appendChild(quotes);

    /* ------------------------------------------------------------ prices */

    var P = T.pricing;
    var pricing = section('pricing', true);
    pricing.appendChild(head(P.kicker, P.title));
    var period = el('div', 'pm-period');
    var seg = el('div', 'pm-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', P.label);
    P.periods.forEach(function (p, i) {
      var s = b(null, p, 'period-' + i, function () {
        ctx.set({ yearly: i === 1 });
      });
      s.setAttribute('aria-pressed', String(S.yearly === (i === 1)));
      seg.appendChild(s);
    });
    period.appendChild(seg);
    var save = el('span', 'pm-tag', fill(P.save, { n: pct(P.saving) }));
    save.setAttribute('data-tone', 'success');
    period.appendChild(save);
    pricing.appendChild(period);
    var plans = el('div', 'pm-plans pm-stagger');
    P.plans.forEach(function (p, n) {
      var plan = el('div', 'pm-plan pm-lift');
      plan.setAttribute('data-plan', String(n));
      if (p[5]) plan.setAttribute('data-featured', 'true');
      var ph = el('div', 'pm-plan-head');
      ph.appendChild(el('h3', null, p[0]));
      if (p[5]) {
        var pop = el('span', 'pm-tag', P.popular);
        pop.setAttribute('data-tone', 'accent');
        ph.appendChild(pop);
      }
      plan.appendChild(ph);
      plan.appendChild(el('p', null, p[2]));
      var pr = el('div', 'pm-price');
      var monthly = S.yearly ? Math.round(p[1] * (1 - P.saving)) : p[1];
      var now = el('strong');
      now.appendChild(ctx.money(monthly));
      pr.appendChild(now);
      if (S.yearly && p[1]) pr.appendChild(el('span', 'pm-old', ctx.num(p[1])));
      pr.appendChild(el('span', null, P.unit));
      plan.appendChild(pr);
      var billed = el('span', 'pm-billed');
      billed.append(!p[1] ? P.free : S.yearly ? ctx.rich(P.yearly, { n: ctx.money(monthly * 12) }) : P.monthly);
      plan.appendChild(billed);
      var ul = el('ul');
      p[3].forEach(function (f) {
        var li = el('li');
        li.appendChild(ctx.icon('check'));
        li.appendChild(el('span', null, f));
        ul.appendChild(li);
      });
      plan.appendChild(ul);
      var label = fill(p[4], { n: ctx.num(P.trial) });
      plan.appendChild(p[5] ? recipe(label, 'plan-' + n, getApp) : b('pm-alt', label, 'plan-' + n, getApp));
      plans.appendChild(plan);
    });
    pricing.appendChild(plans);
    main.appendChild(pricing);

    /* ------------------------------------------------------------ questions */

    var faq = section('faq', true);
    faq.appendChild(head('', T.faq.title));
    var list = el('div', 'pm-faq');
    T.faq.items.forEach(function (item, i) {
      var open = !!S.faq[i];
      var box = el('div', 'pm-q');
      box.setAttribute('data-open', String(open));
      var h = el('h3');
      var k = b('pm-q-head', null, 'faq-' + i, function () {
        ctx.set(function (s) {
          s.faq = s.faq.slice();
          s.faq[i] = !s.faq[i];
        });
      });
      k.setAttribute('aria-expanded', String(open));
      k.setAttribute('aria-controls', 'pm-faq-' + i);
      k.appendChild(el('span', null, item[0]));
      k.appendChild(ctx.icon('plus'));
      h.appendChild(k);
      box.appendChild(h);
      var a = el('p', null, item[1]);
      a.id = 'pm-faq-' + i;
      a.hidden = !open;
      box.appendChild(a);
      list.appendChild(box);
    });
    faq.appendChild(list);
    main.appendChild(faq);

    /* ------------------------------------------------------------ the closing call */

    var Fi = T.final;
    var L = S.link;
    var final = reveal(el('section', 'pm-final'), 'final');
    final.appendChild(el('h2', null, Fi.title));
    final.appendChild(el('p', null, Fi.lead));
    final.appendChild(stores('final-store'));
    var send = el('div', 'pm-send');
    function checkLink(v) {
      var t = v
        .trim()
        .replace(/[٠-٩]/g, function (d) {
          return String(d.charCodeAt(0) - 0x660);
        })
        .replace(/[۰-۹]/g, function (d) {
          return String(d.charCodeAt(0) - 0x6f0);
        });
      if (!t) return { status: 'empty' };
      if (EMAIL.test(t)) return { status: 'sending', kind: 'mail', to: t };
      var m = MOBILE.exec(t.replace(/[\s\-().]/g, ''));
      if (m)
        return {
          status: 'sending',
          kind: 'sms',
          to: '0' + m[1]
        };
      return { status: 'invalid' };
    }
    function submitLink(ev) {
      var field = rootOf(ev) && rootOf(ev).querySelector('[data-k="link"]');
      var v = field ? field.value : L.value;
      var r = checkLink(v);
      ctx.set(function (s) {
        s.link = { value: v, status: r.status, kind: r.kind || null, to: r.to || '' };
      });
      if (r.status === 'sending')
        ctx.later(800, function (s) {
          if (s.link.status === 'sending') s.link.status = 'done';
        });
    }
    if (L.status === 'done') {
      var done = el('div', 'pm-done');
      var msg = el('span', 'pm-msg');
      msg.setAttribute('role', 'status');
      msg.setAttribute('data-tone', 'success');
      msg.id = 'pm-link-msg';
      msg.appendChild(ctx.icon('check'));
      var parts = (L.kind === 'mail' ? Fi.mail : Fi.sms).split('{to}');
      var mt = el('span');
      mt.appendChild(document.createTextNode(parts[0]));
      // A mobile number as the identity writes it (ctx.tel, left to right); an email as typed.
      var to = L.kind === 'sms' ? ctx.tel(L.to) : el('bdi', null, L.to);
      to.setAttribute('dir', 'ltr');
      mt.appendChild(to);
      mt.appendChild(document.createTextNode(parts[1] || ''));
      msg.appendChild(mt);
      done.appendChild(msg);
      done.appendChild(
        b('pm-link', Fi.again, 'link-again', function (ev) {
          var shadow = rootOf(ev);
          ctx.set({ link: { value: '', status: null, kind: null, to: '' } });
          focusKey(shadow, 'link');
        })
      );
      send.appendChild(done);
    } else {
      var busy = L.status === 'sending';
      var lab = el('label', null, Fi.label);
      lab.setAttribute('for', 'pm-link');
      send.appendChild(lab);
      var row = el('div', 'pm-send-row');
      var input = key(el('input', 'pm-input'), 'link');
      input.id = 'pm-link';
      input.type = 'text';
      input.dir = 'ltr';
      input.placeholder = Fi.placeholder;
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('spellcheck', 'false');
      input.value = L.value;
      input.disabled = busy;
      if (L.status === 'empty' || L.status === 'invalid') {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'pm-link-msg');
      }
      input.addEventListener('input', function () {
        ctx.keep(function (s) {
          s.link.value = input.value;
        });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitLink(e);
        }
      });
      row.appendChild(input);
      if (busy) {
        var wait = el('span', 'pm-sending');
        wait.setAttribute('role', 'status');
        wait.appendChild(el('span', 'pm-spinner'));
        wait.appendChild(el('span', null, Fi.sending));
        row.appendChild(wait);
      } else row.appendChild(recipe(Fi.send, 'link-send', submitLink));
      send.appendChild(row);
      if (L.status === 'empty' || L.status === 'invalid') {
        var err = el('span', 'pm-msg');
        err.id = 'pm-link-msg';
        err.setAttribute('role', 'alert');
        err.setAttribute('data-tone', 'danger');
        err.appendChild(ctx.icon('close'));
        var why = el('span');
        why.appendChild(ctx.rich(Fi[L.status], { tel: ctx.tel('0512345678') }));
        err.appendChild(why);
        send.appendChild(err);
      }
      send.appendChild(el('small', null, Fi.note));
    }
    final.appendChild(send);
    main.appendChild(final);

    /* ------------------------------------------------------------ the footer */

    var Fo = T.footer;
    var foot = el('div', 'pm-foot');
    var about = el('div', 'pm-about');
    about.appendChild(brand('foot-brand'));
    about.appendChild(el('p', null, Fo.about));
    var socials = el('div', 'pm-socials');
    socials.setAttribute('role', 'group');
    socials.setAttribute('aria-label', Fo.follow);
    ['chat', 'video', 'camera', 'mail'].forEach(function (g, i) {
      socials.appendChild(
        iconKey('pm-round pm-round--small', glyph(g), Fo.social[i], 'social-' + i, function () {
          toast(1, i);
        })
      );
    });
    about.appendChild(socials);
    foot.appendChild(about);
    Fo.columns.forEach(function (col, ci) {
      var box = el('div');
      box.appendChild(el('strong', null, col[0]));
      var ul = el('ul');
      col[1].forEach(function (x, xi) {
        var li = el('li');
        li.appendChild(
          b(null, x, 'foot-' + ci + '-' + xi, function (ev) {
            if (ci !== 0) return;
            if (xi < 3) goTo(xi, ev);
            else getApp(ev);
          })
        );
        ul.appendChild(li);
      });
      box.appendChild(ul);
      foot.appendChild(box);
    });
    main.appendChild(foot);

    var footer = el('footer', 'pm-footer');
    var tools = el('div', 'pm-tools');
    var langKey = b('pm-pill', null, 'lang', function () {
      ctx.set({ langMenu: !S.langMenu });
    });
    langKey.setAttribute('aria-expanded', String(!!S.langMenu));
    langKey.setAttribute('aria-controls', 'pm-langmenu');
    langKey.setAttribute('aria-label', Fo.language + ': ' + Fo.languages[LANGS.indexOf(ctx.lang)]);
    langKey.appendChild(glyph('globe'));
    langKey.appendChild(el('span', null, Fo.languages[LANGS.indexOf(ctx.lang)]));
    tools.appendChild(langKey);
    if (S.langMenu && live) {
      var lm = el('div', 'pm-langmenu');
      lm.id = 'pm-langmenu';
      lm.setAttribute('role', 'group');
      lm.setAttribute('aria-label', Fo.language);
      LANGS.forEach(function (code, i) {
        var o = b(null, null, 'lang-' + code, function (ev) {
          var shadow = rootOf(ev);
          var P2 = H.preview;
          ctx.keep({ langMenu: false });
          if (code !== ctx.lang && P2 && typeof P2.setLang === 'function') P2.setLang(code);
          else ctx.set({ langMenu: false });
          focusKey(shadow, 'lang');
        });
        o.setAttribute('aria-pressed', String(code === ctx.lang));
        o.setAttribute('lang', code);
        o.appendChild(el('span', null, Fo.languages[i]));
        if (code === ctx.lang) o.appendChild(ctx.icon('check'));
        lm.appendChild(o);
      });
      lm.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        var shadow = e.currentTarget.getRootNode();
        ctx.set({ langMenu: false });
        focusKey(shadow, 'lang');
      });
      tools.appendChild(lm);
      if (live)
        Promise.resolve().then(function () {
          var firstLang = lm.isConnected && lm.querySelector('[aria-pressed="true"]');
          var active = lm.isConnected && lm.getRootNode().activeElement;
          if (firstLang && active && active.getAttribute('data-k') === 'lang') firstLang.focus();
        });
    }
    var up = b('pm-pill', null, 'up', toTop);
    up.appendChild(glyph('up'));
    up.appendChild(el('span', null, Fo.top));
    tools.appendChild(up);
    footer.appendChild(tools);
    footer.appendChild(
      el('span', null, fill(Fo.rights, { y: ctx.num(Fo.year, { useGrouping: false }), brand: ctx.brand }))
    );
    main.appendChild(footer);
    page.appendChild(main);
    // A click outside the language menu closes it, and so does Esc on its key.
    if (S.langMenu) {
      page.addEventListener('click', function (e) {
        if (!tools.contains(e.target) && S.langMenu) ctx.set({ langMenu: false });
      });
      langKey.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        ctx.set({ langMenu: false });
      });
    }

    /* ------------------------------------------------------------ the layer: drawer, dialog, toast */

    function overlay(kind) {
      var o = el('div', 'pm-overlay');
      o.setAttribute('data-kind', kind);
      o.addEventListener('click', function (e) {
        if (e.target === o) closing(o.getRootNode());
      });
      return o;
    }
    function dialogBox(cls, title, name, closeLabel) {
      var d = el('div', cls);
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'pm-dlg-' + name);
      var hd = el('div', 'pm-dialog-head');
      var h = el('h2', null, title);
      h.id = 'pm-dlg-' + name;
      hd.appendChild(h);
      hd.appendChild(
        iconKey('pm-close', ctx.icon('close'), closeLabel, 'close-' + name, function (ev) {
          closing(rootOf(ev));
        })
      );
      d.appendChild(hd);
      return d;
    }

    if (S.drawer && live) {
      var dw = overlay('drawer');
      var drawer = dialogBox('pm-drawer', ctx.brand, 'drawer', T.menu[1]);
      T.nav.forEach(function (label, i) {
        var k = b(null, label, 'drawer-' + i, function (ev) {
          goTo(i, ev);
        });
        k.setAttribute('data-nav', String(i));
        if (i === 0) k.setAttribute('data-first', 'true');
        if (S.nav === i) k.setAttribute('aria-current', 'true');
        drawer.appendChild(k);
      });
      drawer.appendChild(recipe(T.download, 'drawer-get', getApp));
      dw.appendChild(drawer);
      ctx.layer.appendChild(dw);
    }

    if (S.dialog && live) {
      var D = T.dialog;
      var dov = overlay('dialog');
      var dlg = dialogBox('pm-dialog', fill(D.title, { brand: ctx.brand }), 'get', D.close);
      var body = el('div', 'pm-dialog-body');
      body.setAttribute('data-scroll', 'get');
      // The code is for a visitor on a computer; on a phone's narrow window there is only the store to pick.
      body.appendChild(el('p', 'pm-wide', D.lead[0]));
      body.appendChild(el('p', 'pm-narrow', D.lead[1]));
      var gb = el('div', 'pm-get-box');
      gb.appendChild(code());
      var gc = el('div');
      gc.appendChild(stores('dlg-store', true));
      gb.appendChild(gc);
      body.appendChild(gb);
      var dr = el('div', 'pm-proof');
      var dr1 = el('span');
      dr1.appendChild(
        stars(
          T.rating.value,
          fill(T.rating.label, { n: ctx.num(T.rating.value, { minimumFractionDigits: 1 }), max: ctx.num(T.rating.max) })
        )
      );
      dr1.appendChild(el('strong', null, ctx.num(T.rating.value, { minimumFractionDigits: 1 })));
      dr1.appendChild(el('span', null, fill(T.rating.reviews, { n: ctx.num(T.rating.count) })));
      dr.appendChild(dr1);
      body.appendChild(dr);
      dlg.appendChild(body);
      dov.appendChild(dlg);
      ctx.layer.appendChild(dov);
    }

    if (S.toast && live) {
      var bottom = el('div', 'pm-bottom');
      var tt = el('div', 'pm-toast');
      tt.setAttribute('role', 'status');
      tt.appendChild(ctx.icon('check'));
      tt.appendChild(
        el('span', null, S.toast.kind === 1 ? fill(T.toasts[1], { name: Fo.social[S.toast.i] || '' }) : T.toasts[0])
      );
      bottom.appendChild(tt);
      ctx.layer.appendChild(bottom);
    }

    // Esc closes what is open on top; Tab stays inside an open dialog.
    ctx.layer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && (S.drawer || S.dialog)) {
        e.preventDefault();
        closing(e.currentTarget.getRootNode());
        return;
      }
      if (e.key !== 'Tab') return;
      var boxes = e.currentTarget.querySelectorAll('[role="dialog"]');
      var box = boxes[boxes.length - 1];
      if (!box) return;
      var items = Array.prototype.filter.call(box.querySelectorAll('button, input'), function (n) {
        return !n.disabled;
      });
      if (!items.length) return;
      var active = e.currentTarget.getRootNode().activeElement;
      if (e.shiftKey && active === items[0]) {
        e.preventDefault();
        items[items.length - 1].focus();
      } else if (!e.shiftKey && active === items[items.length - 1]) {
        e.preventDefault();
        items[0].focus();
      }
    });

    /* ------------------------------------------------------------ once on screen: scroll, views, motion */

    function markNav(cur) {
      var shadow = page.getRootNode();
      Array.prototype.forEach.call(shadow.querySelectorAll('[data-nav]'), function (n) {
        if (n.getAttribute('data-nav') === String(cur)) n.setAttribute('aria-current', 'true');
        else n.removeAttribute('aria-current');
      });
    }
    function spy() {
      var w = run.win;
      if (!w || !page.isConnected) return;
      var solid = w.scrollTop > 4;
      run.solid = solid;
      top.setAttribute('data-solid', String(solid));
      var edge = w.getBoundingClientRect().top + 140;
      var cur = -1;
      SECTIONS.forEach(function (name, i) {
        var s = page.querySelector('[data-section="' + name + '"]');
        if (s && s.getBoundingClientRect().top <= edge) cur = i;
      });
      if (run.goal !== null) {
        if (cur !== run.goal) return;
        run.goal = null;
      }
      if (cur !== S.nav) {
        ctx.keep({ nav: cur });
        markNav(cur);
      }
    }
    function countUp(list) {
      var t0 = 0;
      function frame(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 1400);
        var e = 1 - Math.pow(1 - p, 3);
        var alive = false;
        list.forEach(function (c) {
          if (!c.node.isConnected) return;
          alive = true;
          c.node.textContent = figure(c.kind, c.value * e);
        });
        if (alive && p < 1) root.requestAnimationFrame(frame);
      }
      root.requestAnimationFrame(frame);
    }
    function runStrip() {
      if (!moving || typeof strip.animate !== 'function' || !strip.firstChild) return;
      var r = document.createRange();
      r.selectNodeContents(strip.firstChild);
      var w = r.getBoundingClientRect().width;
      if (!(w > 0)) return;
      var dur = Math.round(w * 32);
      var anim = strip.animate([{ textIndent: '0px' }, { textIndent: -w + 'px' }], {
        duration: dur,
        iterations: Infinity,
        easing: 'linear'
      });
      anim.currentTime = ((clock.at === null ? Date.now() : clock.at) - clock.base) % dur;
      if (S.pressPaused || clock.at !== null) anim.pause();
      run.strip = anim;
      // The pointer over the strip holds it, so a name can be read.
      strip.addEventListener('pointerenter', function () {
        if (S.pressPaused) return;
        hold(true);
        anim.pause();
      });
      strip.addEventListener('pointerleave', function () {
        if (S.pressPaused) return;
        hold(false);
        anim.play();
      });
    }
    function wire() {
      if (!page.isConnected) return;
      var host = page.getRootNode().host;
      var win = host && host.closest ? host.closest('.stage-window') : null;
      if (win) {
        run.win = win;
        run.onScroll = function () {
          if (!run.raf)
            run.raf = root.requestAnimationFrame(function () {
              run.raf = 0;
              spy();
            });
        };
        win.addEventListener('scroll', run.onScroll, { passive: true });
        spy();
      }
      var pending = page.querySelectorAll('[data-reveal]:not([data-shown])');
      if (typeof IntersectionObserver !== 'function') {
        Array.prototype.forEach.call(pending, function (n) {
          n.setAttribute('data-shown', 'true');
        });
        counters.forEach(function (c) {
          c.node.textContent = figure(c.kind, c.value);
        });
      } else {
        if (pending.length) {
          var seen = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                var n = en.target;
                seen.unobserve(n);
                n.setAttribute('data-shown', 'true');
                var name = n.getAttribute('data-reveal');
                ctx.keep(function (s) {
                  s.shown[name] = true;
                });
              });
            },
            { threshold: 0.05 }
          );
          Array.prototype.forEach.call(pending, function (n) {
            seen.observe(n);
          });
          run.observers.push(seen);
        }
        if (counters.length) {
          var watch = new IntersectionObserver(
            function (entries) {
              if (
                !entries.some(function (en) {
                  return en.isIntersecting;
                })
              )
                return;
              watch.disconnect();
              ctx.keep({ counted: true });
              countUp(counters);
            },
            { threshold: 0.4 }
          );
          watch.observe(stats);
          run.observers.push(watch);
        }
      }
      runStrip();
    }
    if (live) Promise.resolve().then(wire);

    return page;
  }

  H.scenes.promo = { css: CSS, render: render, text: TEXT, start: start, kit: true };
})(typeof self !== 'undefined' ? self : this);

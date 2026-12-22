/*
 * Preview scene: a conference's landing page (owner's request, 2026-11-30: five examples per project type, landing
 * pages «with animation and the things they usually have»). Browser: window.Hawiya.scenes.event.
 *
 * A two-day design and technology conference in Riyadh, on one long page that works: a header that stays at the top,
 * whose links scroll the window to their sections and mark the one on screen (a menu key opens them in a side drawer
 * on a narrow preview); the hero over a slowly moving background of colored light and a grid, with a live countdown
 * (its numbers are text nodes updated every second while the page is on screen, not a redraw), «Get tickets» and
 * «Add to calendar» (a small menu of calendars, each confirmed by a toast); numbers that count up when they come into
 * view; the partners' names passing by; speakers that filter by track and open a profile dialog; the agenda with day
 * tabs, track chips, sessions on a timeline that open for their abstract, and stars that build «My agenda» (with a
 * count and a warning when two chosen sessions overlap); three ticket tiers (one sold out with a waiting list, one at
 * an early-bird price) with quantity steppers and an order bar; a checkout dialog (details for each ticket, checked;
 * one promo code that works; the total updates; then the tickets, each with an entry code drawn with squares); the
 * venue on a drawn map with ways to get there; questions that open and close; the newsletter; the footer.
 *
 * The text below is sample content of the product being designed, in both preview languages; it is not the tool's
 * own interface text (that lives in picker/i18n/). The scene builds its DOM with createElement and textContent only;
 * the main keys come from the chosen button recipe through ctx.button. What the user did lives in ctx.state (kept
 * through new identities, languages and modes). The conference's date is the next 17–18 February, so the countdown
 * always counts down. Styles use only the identity's CSS variables and logical properties. Under «reduce motion»
 * (and on the library review page) nothing moves: no drifting light, no count-up, the partners stand in a list, and
 * nothing waits to be revealed.
 * Add-ons batch 5, part B: the first screen is the identity's (ctx.hero), on the conference's dark stage with its
 * moving light (the stage's colors stand in for the page's, so every layout reads on it); the questions are the
 * identity's ready section inside the page's own section.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      nav: ['المتحدثون', 'البرنامج', 'التذاكر', 'المكان', 'الأسئلة'],
      tickets: 'احجز تذكرتك',
      menu: ['القائمة', 'إغلاق القائمة'],
      // The announcement bar above the header (one message, or both in turn, as the identity's bar is).
      announce: ['تذاكر الحجز المبكر تنتهي قريبًا', 'نُشر جدول اليومين كاملًا'],
      edition: 'النسخة الثالثة',
      city: 'الرياض',
      title: ['يومان من التصميم والتقنية', 'في قلب الرياض'],
      lead: 'أكثر من أربعين متحدثًا من فرق المنتجات الرائدة يشاركونك ما تعلّموه في بناء تجارب رقمية عربية يستخدمها الملايين كل يوم.',
      when: '{d1}–{d2} {month} {year}',
      whenSplit: '{d1} {m1} – {d2} {m2} {year}',
      dayDate: '{weekday} {date}',
      place: 'قاعة المدار للمؤتمرات',
      countdown: {
        label: 'يبدأ المؤتمر بعد',
        units: ['أيام', 'ساعات', 'دقائق', 'ثوانٍ'],
        live: 'المؤتمر جارٍ الآن، والبث مفتوح من القاعة الكبرى'
      },
      calendar: {
        key: 'أضف إلى التقويم',
        options: ['تقويم Google', 'تقويم Apple', 'Outlook'],
        done: 'أضفنا المؤتمر إلى {cal}.'
      },
      stats: ['متحدثًا', 'جلسة وورشة', 'مشارك', 'مسارات'],
      sponsors: {
        label: 'شركاء النسخة الثالثة',
        pause: 'إيقاف حركة الشعارات',
        play: 'تشغيل حركة الشعارات',
        names: ['نخلة', 'مدار', 'سحاب', 'رواق', 'أفق', 'واحة', 'سنام', 'ثريا']
      },
      tracks: ['التصميم', 'الهندسة', 'الذكاء الاصطناعي'],
      speakers: {
        kicker: 'المتحدثون',
        title: 'تعلّم ممن بنوا المنتجات التي تستخدمها',
        lead: 'خبراء في التصميم والهندسة والذكاء الاصطناعي من الرياض وجدة ودبي والقاهرة وعمّان.',
        filter: 'المسار',
        all: 'الكل',
        list: [
          [
            'ريم العتيبي',
            'رئيسة المنتج في سحاب',
            'قادت ريم بناء مساعد سحاب الذكي الذي يستخدمه أكثر من مليوني شخص، وتكتب عن تصميم المنتجات العربية في عصر الذكاء الاصطناعي.',
            'ر',
            'reem_builds'
          ],
          [
            'عمر الحربي',
            'مصمم خطوط في استوديو خط',
            'صمّم عمر عائلات خطوط عربية ولاتينية متناسقة لعلامات تجارية في الخليج، ويدرّس تصميم الحروف في ورش منتظمة.',
            'ع',
            'omar_type'
          ],
          [
            'لينا حداد',
            'مهندسة أولى في نخلة للمدفوعات',
            'تعمل لينا على أداء تطبيقات الدفع في الشبكات الضعيفة، وتهتم بأن تعمل الصفحات بسرعة على أبسط الأجهزة.',
            'ل',
            'linahaddad'
          ],
          [
            'فيصل القحطاني',
            'قائد فريق تعلّم الآلة في رواق',
            'يبني فيصل أنظمة بحث ومساعدات تفهم العربية بلهجاتها، وشارك في إعداد مجموعات بيانات عربية مفتوحة.',
            'ف',
            'faisal_ml'
          ],
          [
            'نورة الشهري',
            'قائدة نظام التصميم في مدار',
            'تدير نورة نظام التصميم الذي توحّد عليه أكثر من ثلاثين فريقًا، من رموز التصميم إلى المكوّنات الجاهزة في الكود.',
            'ن',
            'noura_ds'
          ],
          [
            'خالد منصور',
            'باحث في مختبرات أفق',
            'يبحث خالد في تقييم نماذج اللغة الكبيرة، وكيف نقيس جودة إجاباتها بالعربية قبل أن تصل إلى المستخدم.',
            'خ',
            'khaledmansour'
          ],
          [
            'سارة الدوسري',
            'قائدة الواجهات في واحة',
            'قادت سارة إعادة بناء واجهات تطبيق واحة الشامل، وتجمع أخطاء الاتجاه من اليمين لليسار وحلولها منذ سنوات.',
            'س',
            'sara_rtl'
          ],
          [
            'عبدالله الزهراني',
            'مؤسس استوديو ثريا للتصميم',
            'أسس عبدالله استوديو يعمل مع جهات حكومية وشركات ناشئة، ويرى أن سهولة الوصول قرار منتج قبل أن تكون معيارًا تقنيًا.',
            'ع',
            'abdullah_thuraya'
          ]
        ]
      },
      profile: {
        talks: 'في البرنامج',
        social: 'حسابات التواصل',
        networks: ['X', 'LinkedIn', 'الموقع'],
        opening: 'يُفتح حساب {name} على {net} في تبويب جديد.',
        prev: 'المتحدث السابق',
        next: 'المتحدث التالي',
        of: '{n} من {total}',
        close: 'إغلاق'
      },
      agenda: {
        kicker: 'البرنامج',
        title: 'برنامج اليومين',
        lead: 'ثلاثة مسارات تجري في وقت واحد. اضغط النجمة بجانب الجلسات التي تهمك لتجدها في جدولك.',
        tabs: 'أيام المؤتمر',
        days: ['اليوم الأول', 'اليوم الثاني'],
        mine: 'جدولي',
        mineSub: 'الجلسات التي اخترتها',
        filter: 'المسار',
        all: 'كل المسارات',
        kinds: ['استراحة', 'كلمة رئيسية', 'محاضرة', 'ورشة عمل', 'حوار'],
        rooms: ['القاعة الكبرى', 'قاعة النخيل', 'قاعة الورش', 'البهو'],
        minutes: '{n} دقيقة',
        star: ['أضف «{title}» إلى جدولي', 'أزل «{title}» من جدولي'],
        added: 'أُضيفت الجلسة إلى جدولك.',
        removed: 'أُزيلت الجلسة من جدولك.',
        empty: ['جدولك فارغ', 'اضغط النجمة بجانب أي جلسة لتضيفها هنا، وستجدها مرتبة حسب الوقت.', 'تصفّح اليوم الأول'],
        clash: 'تتعارض مع جلسة أخرى في جدولك',
        sessions: [
          [
            ['التسجيل والقهوة', 'استلم بطاقتك من البهو، وتعرّف على الحضور قبل الافتتاح.'],
            [
              'الواجهات العربية في عقد الذكاء الاصطناعي',
              'كيف تتغيّر توقعات المستخدم العربي حين يتحدث إلى المنتج بدل أن يضغط عليه، وما الذي يبقى من أساسيات التصميم.'
            ],
            [
              'أنظمة الخطوط للعربية واللاتينية معًا',
              'كيف تختار خطين يعيشان في صفحة واحدة: الأحجام، وارتفاع السطر، والأرقام، وأخطاء شائعة في الدمج.'
            ],
            [
              'صفحات سريعة على شبكات بطيئة',
              'قياسات حقيقية من تطبيق دفع يخدم ملايين المستخدمين، وما الذي خفّض زمن التحميل إلى النصف.'
            ],
            [
              'ورشة: ابنِ مساعد دعم يفهم العربية',
              'ورشة عملية من جمع الأسئلة الشائعة إلى مساعد يجيب بدقة ويعرف متى يحيل السؤال إلى إنسان. أحضر حاسوبك.'
            ],
            ['الغداء والتعارف', 'غداء في البهو، وطاولات حوار لكل مسار.'],
            [
              'رموز التصميم من فيغما إلى الكود',
              'كيف تبقى الألوان والمسافات والزوايا واحدة بين ملف التصميم والتطبيق، مع أمثلة من نظام مدار.'
            ],
            [
              'تقييم إجابات النماذج باللهجات العربية',
              'طرق عملية لقياس جودة الإجابات بالفصحى واللهجات، ولماذا لا تكفي الاختبارات المترجمة.'
            ],
            [
              'من اليمين لليسار منذ البداية',
              'أخطاء اتجاه حقيقية وصلت إلى المستخدمين، وكيف تكتشفها قبل الإطلاق بفحوص بسيطة.'
            ],
            [
              'حوار: بناء فرق المنتجات في الرياض',
              'مؤسسون وقادة فرق يتحدثون عن التوظيف، وثقافة العمل، والتعاون مع الجهات الحكومية.'
            ]
          ],
          [
            ['القهوة الصباحية', 'قهوة عربية وتمر في البهو قبل الجلسة الأولى.'],
            [
              'سهولة الوصول قرار منتج',
              'لماذا تبدأ سهولة الوصول من خطة المنتج لا من قائمة الفحص، وكيف تقنع فريقك بذلك.'
            ],
            ['حركة تشرح ولا تزيّن', 'متى تساعد الحركة المستخدم على الفهم ومتى تبطئه، مع قواعد بسيطة للمدة والإيقاع.'],
            ['نظام تصميم لتطبيق شامل', 'كيف تخدم مكوّنات واحدة عشرات الخدمات داخل تطبيق واحد دون أن تتعطل مع كل إصدار.'],
            [
              'ورشة: اختبار قابلية الاستخدام في ظهيرة واحدة',
              'خطّط لاختبار مع خمسة مستخدمين وأدِره، واخرج بقائمة تحسينات واضحة قبل نهاية اليوم.'
            ],
            ['الغداء', 'غداء في البهو، ومعرض لمشاريع الطلاب.'],
            ['بحث يفهم صرف العربية', 'كيف تجد «كتاب» حين يكتب المستخدم «مكتبات»: الجذور، والتطبيع، والبحث بالمعنى.'],
            [
              'مدفوعات لا تفشل مرتين',
              'تصميم عمليات الدفع لتتحمّل انقطاع الشبكة وإعادة المحاولة دون أن يُخصم المبلغ مرتين.'
            ],
            [
              'الوكلاء الأذكياء في الإنتاج: ما الذي تعطّل',
              'دروس من تشغيل وكلاء ينفّذون مهامًا حقيقية، وأين احتجنا إلى إنسان في الحلقة.'
            ],
            ['الختام وجوائز المجتمع', 'نعلن الفائزين بجوائز المشاريع العربية المفتوحة، ونودّعكم حتى النسخة القادمة.']
          ]
        ]
      },
      ticketsSection: {
        kicker: 'التذاكر',
        title: 'اختر تذكرتك',
        lead: 'الأسعار بالريال السعودي وتشمل ضريبة القيمة المضافة.',
        early: 'سعر الحجز المبكر',
        popular: 'الأكثر طلبًا',
        sold: 'نفدت التذاكر',
        waitlist: 'انضم إلى قائمة الانتظار',
        waiting: 'أنت في قائمة الانتظار',
        waitDone: 'سجّلناك في قائمة الانتظار، وسنراسلك إن توفّرت تذاكر.',
        less: 'أنقص تذاكر {tier}',
        more: 'زِد تذاكر {tier}',
        count: 'عدد تذاكر {tier}',
        max: 'الحد الأعلى {n} تذاكر لكل فئة.',
        tiers: [
          ['الطلاب', 'لطلاب الجامعات بهوية سارية.', ['جلسات اليومين', 'الغداء والقهوة', 'شهادة حضور']],
          [
            'الحضور الكامل',
            'للمصممين والمهندسين وفرق المنتج.',
            ['جلسات اليومين', 'الورش العملية', 'الغداء والقهوة', 'تسجيلات الجلسات']
          ],
          [
            'كبار الزوار',
            'لمن يريد التجربة كاملة.',
            ['كل ما في الحضور الكامل', 'مقاعد أمامية محجوزة', 'صالة كبار الزوار', 'عشاء مع المتحدثين']
          ]
        ],
        order: 'طلبك',
        none: 'لم تختر تذاكر بعد.',
        items: '{n} × {tier}',
        total: 'الإجمالي',
        checkout: 'أكمل الحجز'
      },
      checkout: {
        title: 'إتمام الحجز',
        close: 'إغلاق',
        summary: 'ملخص الطلب',
        ticket: 'التذكرة {n}: {tier}',
        name: 'الاسم الكامل',
        email: 'البريد الإلكتروني',
        errors: ['اكتب اسم حامل التذكرة.', 'اكتب بريدًا صحيحًا، مثل name@example.com'],
        promo: 'رمز الخصم',
        hint: 'للتجربة: RIYADH20',
        apply: 'طبّق',
        remove: 'إزالة الرمز',
        promoOk: 'طُبّق خصم {pct} بالرمز {code}.',
        promoBad: 'هذا الرمز غير صالح.',
        promoEmpty: 'اكتب الرمز أولًا.',
        method: 'طريقة الدفع',
        methods: ['مدى', 'Apple Pay', 'بطاقة ائتمانية'],
        subtotal: 'المجموع',
        discount: 'الخصم',
        total: 'الإجمالي',
        pay: 'ادفع {total}',
        paying: 'جارٍ تأكيد الدفع…',
        secure: 'دفع آمن، ويصلك الإيصال بالبريد فور الحجز.',
        doneTitle: 'تم حجزك!',
        doneText: 'أرسلنا التذاكر إلى {email}. أظهر رمز الدخول عند البوابة.',
        holder: 'حامل التذكرة',
        tier: 'الفئة',
        date: 'الموعد',
        gate: 'المدخل',
        gateName: 'البوابة {n}',
        orderNo: 'رقم التذكرة',
        qr: 'رمز دخول التذكرة {n}',
        prev: 'التذكرة السابقة',
        next: 'التذكرة التالية',
        of: 'التذكرة {n} من {total}',
        wallet: 'أضف إلى المحفظة',
        walletDone: 'أضفنا التذكرة إلى محفظتك.',
        finish: 'تم'
      },
      venue: {
        kicker: 'المكان',
        title: 'قاعة المدار للمؤتمرات',
        address: ['طريق الملك فهد، حي الملقا', 'الرياض، المملكة العربية السعودية'],
        doors: 'تُفتح الأبواب الساعة {time} صباحًا في اليومين.',
        map: {
          label: 'خريطة موقع القاعة',
          roads: ['طريق الملك فهد', 'طريق الملك سلمان'],
          metro: 'محطة الملقا',
          park: 'حديقة الملقا',
          parking: 'الموقف',
          here: 'قاعة المدار'
        },
        open: 'افتح في الخرائط',
        opening: 'يُفتح الموقع في تطبيق الخرائط.',
        ways: 'كيف تصل',
        tabs: ['المترو', 'السيارة', 'من المطار'],
        panes: [
          [
            'المسار الأزرق، محطة الملقا',
            'انزل في محطة الملقا على المسار الأزرق، والقاعة قريبة عبر ممشى مظلّل.',
            '{n} دقائق سيرًا',
            5
          ],
          [
            'من طريق الملك فهد',
            'خذ مخرج حي الملقا، ثم اتبع اللوحات إلى الموقف الشرقي. صفّ السيارات متاح عند المدخل.',
            'موقف مجاني يتسع لـ {n} سيارة',
            800
          ],
          [
            'من مطار الملك خالد الدولي',
            'اتجه جنوبًا على طريق الملك خالد ثم طريق الملك فهد. رمز الخصم يصلك مع التذكرة لتطبيقات النقل.',
            '{n} دقيقة بالسيارة',
            35
          ]
        ]
      },
      faqTitle: 'أسئلة شائعة',
      faq: [
        [
          'هل تشمل التذكرة الورش العملية؟',
          'تذكرة الحضور الكامل وتذكرة كبار الزوار تشملان الورش، ومقاعدها محدودة وتُحجز من التطبيق بعد شراء التذكرة.'
        ],
        [
          'هل يمكنني استرداد التذكرة؟',
          'نعم، تستعيد المبلغ كاملًا حتى شهر قبل المؤتمر، ويمكنك نقل التذكرة إلى زميل في أي وقت.'
        ],
        [
          'هل الجلسات باللغة العربية؟',
          'أغلب الجلسات بالعربية، وبعضها بالإنجليزية مع ترجمة فورية إلى العربية عبر سماعات تستلمها عند التسجيل.'
        ],
        ['هل توجد مواقف للسيارات؟', 'نعم، موقف مجاني بجوار القاعة، وصفّ السيارات متاح لحاملي تذاكر كبار الزوار.'],
        [
          'هل يوجد خصم للمجموعات؟',
          'للمجموعات من خمسة أشخاص فأكثر خصم خاص. راسلنا من صفحة التواصل وسنرسل إليك رمز الخصم.'
        ]
      ],
      news: {
        title: 'لا تفوّت أي إعلان',
        lead: 'أخبار المتحدثين الجدد ومواعيد فتح الورش، مرة في الشهر.',
        label: 'بريدك الإلكتروني',
        placeholder: 'name@example.com',
        button: 'اشترك',
        empty: 'اكتب بريدك أولًا.',
        invalid: 'هذا البريد غير صحيح، اكتبه مثل name@example.com',
        done: 'تم! ستصلك رسالة تأكيد خلال دقائق.'
      },
      about: 'مؤتمر سنوي يجمع مجتمع التصميم والتقنية في المنطقة.',
      columns: [
        ['المؤتمر', ['المتحدثون', 'البرنامج', 'التذاكر']],
        ['شارك معنا', ['كن متحدثًا', 'كن راعيًا', 'تطوّع معنا']],
        ['المساعدة', ['تواصل معنا', 'الخصوصية', 'الشروط']]
      ],
      linkOpening: 'تُفتح صفحة «{name}» في تبويب جديد.',
      rights: 'جميع الحقوق محفوظة',
      top: 'إلى الأعلى'
    },
    en: {
      nav: ['Speakers', 'Agenda', 'Tickets', 'Venue', 'FAQ'],
      tickets: 'Get tickets',
      menu: ['Menu', 'Close the menu'],
      announce: ['Early-bird tickets end soon', 'The full two-day schedule is out'],
      edition: 'Third edition',
      city: 'Riyadh',
      title: ['Two days of design and technology', 'in the heart of Riyadh'],
      lead: 'More than forty speakers from leading product teams share what they learned building Arabic digital products that millions use every day.',
      when: '{month} {d1}–{d2}, {year}',
      whenSplit: '{m1} {d1} – {m2} {d2}, {year}',
      dayDate: '{weekday}, {date}',
      place: 'Al Madar Conference Hall',
      countdown: {
        label: 'The conference starts in',
        units: ['Days', 'Hours', 'Minutes', 'Seconds'],
        live: 'The conference is on now, streaming from the main hall'
      },
      calendar: {
        key: 'Add to calendar',
        options: ['Google Calendar', 'Apple Calendar', 'Outlook'],
        done: 'The conference is in your {cal}.'
      },
      stats: ['Speakers', 'Sessions and workshops', 'Attendees', 'Tracks'],
      sponsors: {
        label: 'Partners of the third edition',
        pause: 'Pause the moving logos',
        play: 'Play the moving logos',
        names: ['Nakhla', 'Madar', 'Sahab', 'Rewaq', 'Ofoq', 'Waha', 'Sanam', 'Thuraya']
      },
      tracks: ['Design', 'Engineering', 'AI'],
      speakers: {
        kicker: 'Speakers',
        title: 'Learn from the people who built the products you use',
        lead: 'Experts in design, engineering and AI from Riyadh, Jeddah, Dubai, Cairo and Amman.',
        filter: 'Track',
        all: 'All',
        list: [
          [
            'Reem Alotaibi',
            'Head of product, Sahab',
            'Reem led the building of the Sahab assistant, used by more than two million people, and writes about designing Arabic products in the age of AI.',
            'R',
            'reem_builds'
          ],
          [
            'Omar Alharbi',
            'Type designer, Khatt studio',
            'Omar designs matching Arabic and Latin type families for brands across the Gulf, and teaches lettering in regular workshops.',
            'O',
            'omar_type'
          ],
          [
            'Lina Haddad',
            'Staff engineer, Nakhla Pay',
            'Lina works on the speed of payment apps on weak networks, and makes sure pages stay fast on the simplest phones.',
            'L',
            'linahaddad'
          ],
          [
            'Faisal Alqahtani',
            'Machine learning lead, Rewaq',
            'Faisal builds search and assistants that understand Arabic and its dialects, and helped prepare open Arabic datasets.',
            'F',
            'faisal_ml'
          ],
          [
            'Noura Alshehri',
            'Design systems lead, Madar',
            'Noura runs the design system more than thirty teams share, from design tokens to ready components in code.',
            'N',
            'noura_ds'
          ],
          [
            'Khaled Mansour',
            'Research scientist, Ofoq Labs',
            'Khaled studies how to evaluate large language models, and how to measure the quality of their Arabic answers before users see them.',
            'K',
            'khaledmansour'
          ],
          [
            'Sara Aldosari',
            'Frontend lead, Waha',
            'Sara led the rebuild of the Waha super app, and has collected right-to-left bugs and their fixes for years.',
            'S',
            'sara_rtl'
          ],
          [
            'Abdullah Alzahrani',
            'Founder, Thuraya design studio',
            'Abdullah founded a studio that works with public bodies and startups, and holds that accessibility is a product decision before it is a technical standard.',
            'A',
            'abdullah_thuraya'
          ]
        ]
      },
      profile: {
        talks: 'On the agenda',
        social: 'Find them online',
        networks: ['X', 'LinkedIn', 'Website'],
        opening: 'Opening {name} on {net} in a new tab.',
        prev: 'Previous speaker',
        next: 'Next speaker',
        of: '{n} of {total}',
        close: 'Close'
      },
      agenda: {
        kicker: 'Agenda',
        title: 'Two days, three tracks',
        lead: 'Three tracks run side by side. Star the sessions you care about to find them in your agenda.',
        tabs: 'Conference days',
        days: ['Day one', 'Day two'],
        mine: 'My agenda',
        mineSub: 'The sessions you starred',
        filter: 'Track',
        all: 'All tracks',
        kinds: ['Break', 'Keynote', 'Talk', 'Workshop', 'Panel'],
        rooms: ['Main hall', 'Palm hall', 'Workshop room', 'Foyer'],
        minutes: '{n} min',
        star: ['Add “{title}” to my agenda', 'Remove “{title}” from my agenda'],
        added: 'The session is in your agenda.',
        removed: 'The session left your agenda.',
        empty: [
          'Your agenda is empty',
          'Press the star beside any session to add it here, sorted by time.',
          'Browse day one'
        ],
        clash: 'Overlaps another session in your agenda',
        sessions: [
          [
            ['Registration and coffee', 'Pick up your badge in the foyer and meet people before the opening.'],
            [
              'Arabic interfaces in the decade of AI',
              'How Arabic users’ expectations change when they talk to a product instead of tapping it, and which design basics stay.'
            ],
            [
              'Type systems for Arabic and Latin together',
              'How to choose two typefaces that share a page: sizes, line height, numerals, and common mistakes when pairing.'
            ],
            [
              'Fast pages on slow networks',
              'Real measurements from a payment app that serves millions, and what cut its loading time in half.'
            ],
            [
              'Workshop: build a support assistant that understands Arabic',
              'A hands-on workshop, from gathering common questions to an assistant that answers well and knows when to hand over to a person. Bring a laptop.'
            ],
            ['Lunch and networking', 'Lunch in the foyer, with a discussion table for each track.'],
            [
              'Design tokens from Figma to code',
              'How colors, spacing and corners stay the same between the design file and the app, with examples from the Madar system.'
            ],
            [
              'Evaluating model answers in Arabic dialects',
              'Practical ways to measure answers in standard Arabic and dialects, and why translated tests are not enough.'
            ],
            [
              'Right to left, from the start',
              'Real direction bugs that reached users, and how to catch them before launch with simple checks.'
            ],
            [
              'Panel: building product teams in Riyadh',
              'Founders and team leads on hiring, work culture, and working with public bodies.'
            ]
          ],
          [
            ['Morning coffee', 'Arabic coffee and dates in the foyer before the first session.'],
            [
              'Accessibility is a product decision',
              'Why accessibility starts in the product plan, not in a checklist, and how to bring your team along.'
            ],
            [
              'Motion that explains, not decorates',
              'When motion helps people understand and when it slows them down, with simple rules for timing and rhythm.'
            ],
            [
              'A design system for a super app',
              'How one set of components serves dozens of services inside one app without breaking at every release.'
            ],
            [
              'Workshop: usability testing in one afternoon',
              'Plan a test with five users, run it, and leave with a clear list of fixes before the day ends.'
            ],
            ['Lunch', 'Lunch in the foyer, and a show of student projects.'],
            [
              'Search that understands Arabic morphology',
              'How to find “book” when someone types “libraries”: roots, normalization and search by meaning.'
            ],
            [
              'Payments that never fail twice',
              'Designing payment flows that survive dropped networks and retries without charging twice.'
            ],
            [
              'AI agents in production: what broke',
              'Lessons from running agents that do real work, and where we needed a person in the loop.'
            ],
            [
              'Closing and community awards',
              'We announce the winners of the open Arabic project awards, and say goodbye until the next edition.'
            ]
          ]
        ]
      },
      ticketsSection: {
        kicker: 'Tickets',
        title: 'Choose your ticket',
        lead: 'Prices are in Saudi riyals and include VAT.',
        early: 'Early-bird price',
        popular: 'Most popular',
        sold: 'Sold out',
        waitlist: 'Join the waiting list',
        waiting: 'You are on the waiting list',
        waitDone: 'You are on the waiting list; we will write if tickets come back.',
        less: 'Fewer {tier} tickets',
        more: 'More {tier} tickets',
        count: 'Number of {tier} tickets',
        max: 'At most {n} tickets of each kind.',
        tiers: [
          [
            'Student',
            'For university students with a valid ID.',
            ['Both days of talks', 'Lunch and coffee', 'Certificate']
          ],
          [
            'Full pass',
            'For designers, engineers and product teams.',
            ['Both days of talks', 'Hands-on workshops', 'Lunch and coffee', 'Session recordings']
          ],
          [
            'VIP',
            'For the whole experience.',
            ['Everything in the full pass', 'Reserved front seats', 'VIP lounge', 'Dinner with the speakers']
          ]
        ],
        order: 'Your order',
        none: 'No tickets chosen yet.',
        items: '{n} × {tier}',
        total: 'Total',
        checkout: 'Check out'
      },
      checkout: {
        title: 'Checkout',
        close: 'Close',
        summary: 'Order summary',
        ticket: 'Ticket {n}: {tier}',
        name: 'Full name',
        email: 'Email',
        errors: ['Type the ticket holder’s name.', 'Type a valid email, like name@example.com'],
        promo: 'Promo code',
        hint: 'To try it: RIYADH20',
        apply: 'Apply',
        remove: 'Remove the code',
        promoOk: '{pct} off with {code}.',
        promoBad: 'This code is not valid.',
        promoEmpty: 'Type the code first.',
        method: 'Payment method',
        methods: ['mada', 'Apple Pay', 'Credit card'],
        subtotal: 'Subtotal',
        discount: 'Discount',
        total: 'Total',
        pay: 'Pay {total}',
        paying: 'Confirming the payment…',
        secure: 'Secure payment. The receipt reaches your inbox as soon as you book.',
        doneTitle: 'You are booked!',
        doneText: 'We sent the tickets to {email}. Show the entry code at the gate.',
        holder: 'Ticket holder',
        tier: 'Ticket',
        date: 'When',
        gate: 'Entrance',
        gateName: 'Gate {n}',
        orderNo: 'Ticket number',
        qr: 'Entry code of ticket {n}',
        prev: 'Previous ticket',
        next: 'Next ticket',
        of: 'Ticket {n} of {total}',
        wallet: 'Add to wallet',
        walletDone: 'The ticket is in your wallet.',
        finish: 'Done'
      },
      venue: {
        kicker: 'Venue',
        title: 'Al Madar Conference Hall',
        address: ['King Fahd Road, Al Malqa', 'Riyadh, Saudi Arabia'],
        doors: 'Doors open at {time} a.m. on both days.',
        map: {
          label: 'Map of the hall’s location',
          roads: ['King Fahd Road', 'King Salman Road'],
          metro: 'Al Malqa station',
          park: 'Al Malqa park',
          parking: 'Parking',
          here: 'Al Madar Hall'
        },
        open: 'Open in maps',
        opening: 'Opening the location in your maps app.',
        ways: 'Getting there',
        tabs: ['Metro', 'Car', 'From the airport'],
        panes: [
          [
            'Blue line, Al Malqa station',
            'Get off at Al Malqa station on the blue line; the hall is close by along a shaded walkway.',
            '{n} minutes on foot',
            5
          ],
          [
            'From King Fahd Road',
            'Take the Al Malqa exit, then follow the signs to the east car park. Valet parking waits at the entrance.',
            'Free parking for {n} cars',
            800
          ],
          [
            'From King Khalid International Airport',
            'Head south on King Khalid Road, then King Fahd Road. A ride-app discount code comes with your ticket.',
            '{n} minutes by car',
            35
          ]
        ]
      },
      faqTitle: 'Common questions',
      faq: [
        [
          'Do tickets include the workshops?',
          'The full pass and the VIP ticket include the workshops. Seats are limited and are booked in the app after you buy your ticket.'
        ],
        [
          'Can I get a refund?',
          'Yes, a full refund up to a month before the conference, and you can pass your ticket to a colleague at any time.'
        ],
        [
          'Are the sessions in Arabic?',
          'Most sessions are in Arabic; some are in English with live Arabic interpretation through headsets you collect at registration.'
        ],
        ['Is there parking?', 'Yes, free parking next to the hall, and valet parking for VIP ticket holders.'],
        [
          'Is there a group discount?',
          'Groups of five or more get a special discount. Write to us from the contact page and we will send you a code.'
        ]
      ],
      news: {
        title: 'Never miss an announcement',
        lead: 'New speakers and workshop openings, once a month.',
        label: 'Your email',
        placeholder: 'name@example.com',
        button: 'Subscribe',
        empty: 'Type your email first.',
        invalid: 'This email does not look right; write it like name@example.com',
        done: 'Done! A confirmation email is on its way.'
      },
      about: 'A yearly conference that brings the region’s design and technology community together.',
      columns: [
        ['Conference', ['Speakers', 'Agenda', 'Tickets']],
        ['Take part', ['Become a speaker', 'Become a sponsor', 'Volunteer']],
        ['Help', ['Contact us', 'Privacy', 'Terms']]
      ],
      linkOpening: 'Opening “{name}” in a new tab.',
      rights: 'All rights reserved',
      top: 'Back to top'
    }
  };

  // The sections the header links to (and the scroll marks), in order.
  var NAV = ['speakers', 'agenda', 'tickets', 'venue', 'faq'];
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PROMO = 'RIYADH20';
  var PROMO_OFF = 0.2;
  var MAX = 10;
  // The numbers strip: the value, and whether it reads «more than».
  var STATS = [
    [42, false],
    [64, false],
    [3000, true],
    [3, false]
  ];
  // The ticket tiers: price, the price before the early-bird offer, sold out, early bird, most popular.
  var TIERS = [
    { price: 250, was: 0, sold: true, early: false, popular: false },
    { price: 890, was: 1200, sold: false, early: true, popular: true },
    { price: 2900, was: 0, sold: false, early: false, popular: false }
  ];
  // Each speaker's track (0 design, 1 engineering, 2 AI).
  var SPEAKERS = [2, 0, 1, 2, 0, 2, 1, 0];
  // The agenda of each day: [start (minutes after midnight), length (minutes), speaker (-1: none), track (-1: everyone),
  // room, kind (0 break, 1 keynote, 2 talk, 3 workshop, 4 panel)].
  var AGENDA = [
    [
      [480, 60, -1, -1, 3, 0],
      [540, 45, 0, -1, 0, 1],
      [600, 40, 1, 0, 0, 2],
      [600, 40, 2, 1, 1, 2],
      [660, 90, 3, 2, 2, 3],
      [750, 60, -1, -1, 3, 0],
      [810, 40, 4, 0, 0, 2],
      [810, 40, 5, 2, 1, 2],
      [870, 45, 6, 1, 0, 2],
      [930, 45, 7, -1, 0, 4]
    ],
    [
      [510, 30, -1, -1, 3, 0],
      [540, 45, 7, -1, 0, 1],
      [600, 40, 1, 0, 0, 2],
      [600, 40, 6, 1, 1, 2],
      [660, 90, 4, 0, 2, 3],
      [750, 60, -1, -1, 3, 0],
      [810, 40, 3, 2, 0, 2],
      [810, 40, 2, 1, 1, 2],
      [870, 45, 5, 2, 0, 2],
      [930, 30, 0, -1, 0, 1]
    ]
  ];
  // The partners' marks in the moving line.
  var MARKS = ['◆', '●', '▲', '■'];

  // Line icons the identity's icon set does not have (drawn with the text color, 24-unit grid).
  var NS = 'http://www.w3.org/2000/svg';
  var GLYPHS = {
    calendar: 'M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5',
    pin: 'M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11zM12 12.3a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    star: 'M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z',
    train:
      'M7.5 3.5h9a2.5 2.5 0 0 1 2.5 2.5v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a2.5 2.5 0 0 1 2.5-2.5zM5 10.5h14M8.5 20.5l1.5-3.5M15.5 20.5L14 17M8.5 14h.01M15.5 14h.01',
    car: 'M5 15.5v-4l2-5h10l2 5v4M3.5 15.5h17v3h-17zM6.5 18.5v2M17.5 18.5v2M5 11.5h14',
    plane:
      'M12 2.5c.9 0 1.4 1 1.4 2.4v4.7l7.1 4.1v2l-7.1-2.1v4.2l2 1.5v1.6L12 20l-3.4.9v-1.6l2-1.5v-4.2l-7.1 2.1v-2l7.1-4.1V4.9c0-1.4.5-2.4 1.4-2.4z',
    ticket: 'M3.5 8V6.5h17V8a2 2 0 0 0 0 4v.5a2 2 0 0 0 0 4v1h-17v-1a2 2 0 0 0 0-4V12a2 2 0 0 0 0-4zM14 6.5v11',
    wallet: 'M4 7.5h15.5v11.5H5a1 1 0 0 1-1-1zM4 7.5V6a2 2 0 0 1 2-2h11v3.5M16 13.2h.01',
    pause: 'M9 5.5v13M15 5.5v13',
    link: 'M14 4.5h5.5V10M19.5 4.5l-8.5 8.5M17.5 14v5.5h-13v-13H10',
    alert: 'M12 4l9 15.5H3zM12 10v4.5M12 17h.01'
  };

  function freshCheckout() {
    return {
      people: [],
      errors: [],
      promo: '',
      code: null,
      promoMsg: null, // 'ok' | 'bad' | 'empty'
      method: 0,
      phase: 'form', // 'form' | 'paying' | 'done'
      order: 0,
      at: 0
    };
  }

  function start() {
    return {
      nav: -1,
      drawer: false,
      menu: false, // the «Add to calendar» menu
      dialog: null, // 'speaker' | 'checkout'
      opener: null,
      speaker: 0,
      track: -1, // the speakers' filter (-1: all)
      day: 0, // 0, 1, or 2 for «My agenda»
      agTrack: -1, // the agenda's track filter (-1: all)
      open: '', // the session whose abstract is open
      mine: [], // starred sessions ('day-index')
      qty: [0, 0, 0],
      wait: false,
      co: freshCheckout(),
      way: 0,
      faq: [true, false, false, false, false],
      news: { email: '', status: null },
      paused: false,
      seen: {}, // sections already revealed
      counted: false,
      toast: null,
      toastId: 0,
      go: null // a section to scroll to on the next drawing ('top' or a section's name: the «Screens» panel)
    };
  }

  var CSS = [
    ':where(.ev-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.ev-b):disabled { cursor: default; }',
    '@keyframes ev-fade { from { opacity: 0; } }',
    '@keyframes ev-rise { from { opacity: 0; transform: translateY(var(--motion-distance, 0.75rem)) scale(0.98); } }',
    '@keyframes ev-in-rtl { from { transform: translateX(100%); } }',
    '@keyframes ev-in-ltr { from { transform: translateX(-100%); } }',
    '@keyframes ev-spin { to { transform: rotate(360deg); } }',
    '@keyframes ev-drift-a { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(-25%, 18%) scale(1.15); } 100% { transform: translate(12%, 30%) scale(0.92); } }',
    '@keyframes ev-drift-b { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(30%, -20%) scale(1.2); } 100% { transform: translate(-15%, -8%) scale(1); } }',
    '@keyframes ev-drift-c { 0% { transform: translate(0, 0) scale(0.9); } 100% { transform: translate(-40%, 25%) scale(1.2); } }',
    '@keyframes ev-grid-move { to { background-position: 0 2.5rem, 2.5rem 0; } }',
    '@keyframes ev-pulse { 0% { transform: scale(0.6); opacity: 0.6; } 100% { transform: scale(2.4); opacity: 0; } }',
    '@keyframes ev-blink { 50% { opacity: 0.35; } }',
    '.ev-event { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.ev-start { justify-self: start; }',
    '.ev-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.ev-inverse { display: contents; --color-background: var(--color-neutral-950); --color-surface: color-mix(in srgb, var(--color-neutral-50) 14%, var(--color-neutral-950)); --color-on-surface: var(--color-neutral-50); --color-accent-text: color-mix(in srgb, var(--color-primary) 35%, var(--color-neutral-50)); --color-muted-text: color-mix(in srgb, var(--color-neutral-50) 78%, var(--color-neutral-950)); --color-border: color-mix(in srgb, var(--color-neutral-50) 30%, var(--color-neutral-950)); --color-control-border: color-mix(in srgb, var(--color-neutral-50) 60%, var(--color-neutral-950)); }',
    '.ev-ico { display: inline-flex; flex: none; inline-size: 1.15em; block-size: 1.15em; vertical-align: -0.2em; }',
    '.ev-ico > svg { inline-size: 100%; block-size: 100%; }',
    // Icons from the identity inside small keys and ticks: the identity's frame would not fit there.
    '.ev-close .hw-icon, .ev-round .hw-icon, .ev-menu-key .hw-icon, .ev-chev .hw-icon, .ev-ticks .hw-icon, .ev-ghost .hw-icon, .ev-msg .hw-icon, .ev-toast .hw-icon, .ev-q-head .hw-icon, .ev-up .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    // Reveal on scroll (only where motion is allowed: the scene sets data-in then).
    '.ev-reveal { transition: opacity var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out), transform var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out); }',
    '.ev-reveal[data-in="false"] { opacity: 0; transform: translateY(var(--hw-rise, 1.25rem)); }',
    // The header.
    '.ev-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.ev-logo { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.ev-mark { flex: none; display: grid; place-items: center; inline-size: 1.7rem; block-size: 1.7rem; border-radius: var(--radius-sm); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-family: var(--font-numerals); font-size: 0.72rem; font-weight: 700; }',
    '.ev-pill { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The hero over its moving light and grid.
    // The first screen is the identity's (ctx.hero) on the conference's dark stage: the stage's own colors stand in for
    // the page's, so every layout reads on it (an overlay keeps the primary color).
    '.ev-hero { position: relative; z-index: 2; padding-inline: var(--space-5); --color-background: color-mix(in srgb, var(--color-primary) 22%, var(--color-neutral-950)); --color-surface: color-mix(in srgb, var(--color-neutral-50) 12%, var(--color-neutral-950)); --color-on-surface: var(--color-neutral-50); --color-accent-text: color-mix(in srgb, var(--color-primary) 35%, var(--color-neutral-50)); --color-muted-text: color-mix(in srgb, var(--color-neutral-50) 78%, var(--color-neutral-950)); --color-border: color-mix(in srgb, var(--color-neutral-50) 30%, var(--color-neutral-950)); --color-control-border: color-mix(in srgb, var(--color-neutral-50) 60%, var(--color-neutral-950)); color: var(--color-on-surface); background: var(--color-background); }',
    '.ev-hero .hw-hero-in { max-inline-size: 72rem; margin-inline: auto; }',
    '.ev-hero[data-layout="overlay"] .ev-bg { display: none; }',
    '.ev-bg { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }',
    '.ev-bg::before, .ev-bg::after, .ev-orbs::before { content: ""; position: absolute; aspect-ratio: 1; border-radius: 50%; filter: blur(56px); opacity: 0.55; }',
    '.ev-bg::before { inline-size: 55%; inset-block-start: -30%; inset-inline-end: -12%; background: radial-gradient(circle, var(--color-primary), transparent 68%); animation: ev-drift-a 18s ease-in-out var(--hw-loops, infinite) alternate; }',
    '.ev-bg::after { inline-size: 48%; inset-block-end: -40%; inset-inline-start: 18%; background: radial-gradient(circle, var(--color-secondary), transparent 68%); animation: ev-drift-b 22s ease-in-out var(--hw-loops, infinite) alternate; }',
    '.ev-orbs { position: absolute; inset: 0; }',
    '.ev-orbs::before { inline-size: 34%; inset-block-start: 10%; inset-inline-start: -8%; opacity: 0.4; background: radial-gradient(circle, color-mix(in srgb, var(--color-primary) 60%, var(--color-neutral-50)), transparent 66%); animation: ev-drift-c 26s ease-in-out var(--hw-loops, infinite) alternate; }',
    '.ev-grid { position: absolute; inset: 0; background-image: linear-gradient(color-mix(in srgb, var(--color-neutral-50) 9%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-50) 9%, transparent) 1px, transparent 1px); background-size: 2.5rem 2.5rem; mask-image: radial-gradient(ellipse at 50% 35%, var(--color-neutral-950) 15%, transparent 72%); animation: ev-grid-move 12s linear var(--hw-loops, infinite); }',
    '.ev-edition { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.ev-section > .hw-sec { padding-block: 0; }',
    '.ev-edition > b { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); }',
    '.ev-hero h1 { max-inline-size: 18em; }',
    '.ev-title > span { display: block; color: color-mix(in srgb, var(--color-primary) 45%, var(--color-neutral-50)); }',
    '.ev-facts { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); margin: 0; padding: 0; list-style: none; font-weight: 700; }',
    '.ev-facts > li { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; overflow-wrap: anywhere; }',
    '.ev-count-box { display: grid; gap: var(--space-2); margin-block-start: var(--space-2); }',
    '.ev-count-box > span { font-size: var(--sc-small); color: color-mix(in srgb, var(--color-neutral-50) 75%, transparent); }',
    '.ev-count { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-2); max-inline-size: 30rem; }',
    '.ev-unit { display: grid; justify-items: center; gap: 2px; padding-block: var(--space-3); padding-inline: var(--space-1); min-inline-size: 0; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-neutral-50) 9%, transparent); border: 1px solid color-mix(in srgb, var(--color-neutral-50) 16%, transparent); backdrop-filter: blur(8px); }',
    '.ev-unit > strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.15; font-variant-numeric: tabular-nums; }',
    '.ev-unit > span { font-size: var(--sc-small); color: color-mix(in srgb, var(--color-neutral-50) 72%, transparent); overflow-wrap: anywhere; text-align: center; }',
    '.ev-live { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); font-weight: 700; background: color-mix(in srgb, var(--color-danger) 30%, transparent); }',
    '.ev-live::before { content: ""; inline-size: 0.6rem; block-size: 0.6rem; border-radius: 50%; background: var(--color-neutral-50); animation: ev-blink 1.2s ease-in-out var(--hw-loops, infinite); }',
    '.ev-actions { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-block-start: var(--space-2); }',
    '.ev-cal { position: relative; }',
    '.ev-ghost { display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-neutral-50); border: 1px solid color-mix(in srgb, var(--color-neutral-50) 40%, transparent); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-ghost:hover, .ev-ghost[aria-expanded="true"] { background: color-mix(in srgb, var(--color-neutral-50) 12%, transparent); border-color: color-mix(in srgb, var(--color-neutral-50) 65%, transparent); }',
    '.ev-chev .hw-icon { transform: rotate(90deg); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.scene[dir="rtl"] .ev-chev .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '[aria-expanded="true"] > .ev-chev .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] [aria-expanded="true"] > .ev-chev .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.ev-chev { display: inline-flex; }',
    '.ev-menu { position: absolute; z-index: 5; inset-block-start: calc(100% + var(--space-2)); inset-inline-start: 0; display: grid; inline-size: max-content; min-inline-size: 14rem; max-inline-size: min(18rem, 86vw); padding: var(--space-1); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); }',
    '.ev-menu[data-enter="true"] { animation: ev-rise var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.ev-menu > button { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-sm); text-align: start; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-menu > button:hover, .ev-menu > button:focus-visible { background: var(--color-surface); }',
    '.ev-menu .ev-ico { color: var(--color-accent-text); }',
    // The numbers strip and the partners.
    '.ev-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-4); padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; background: var(--color-surface); border-block-end: 1px solid var(--color-border); }',
    '.ev-stats > div { display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.ev-stats strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.15; color: var(--color-accent-text); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.ev-stats span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-sponsors { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding-block: var(--space-5); padding-inline: var(--space-5); border-block-end: 1px solid var(--color-border); }',
    '.ev-sponsors-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-round { display: grid; place-items: center; flex: none; inline-size: 2.2rem; block-size: 2.2rem; color: var(--color-on-surface); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-background); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-round:hover { background: var(--color-surface); }',
    '.ev-round:disabled { opacity: 0.4; }',
    '.ev-back .hw-icon { transform: rotate(180deg); }',
    '.ev-marquee { overflow: hidden; mask-image: linear-gradient(90deg, transparent, var(--color-on-surface) 10%, var(--color-on-surface) 90%, transparent); }',
    '.ev-track { white-space: nowrap; font-family: var(--font-heading); font-size: var(--sc-h3); font-weight: 700; line-height: 2; color: var(--color-muted-text); }',
    '.ev-copy, .ev-sp, .ev-sp-mark { display: contents; }',
    '.ev-sp-mark { color: color-mix(in srgb, var(--color-primary) 70%, var(--color-muted-text)); }',
    '.ev-sp[data-v="1"] { font-family: var(--font-body); font-weight: 800; }',
    '.scene[lang="en"] .ev-sp[data-v="1"] { letter-spacing: 0.06em; text-transform: uppercase; }',
    '.ev-sp[data-v="2"] { font-weight: 400; }',
    '.ev-logos { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-6); margin: 0; padding: 0; list-style: none; font-family: var(--font-heading); font-size: var(--sc-h3); font-weight: 700; color: var(--color-muted-text); }',
    '.ev-logos > li { display: inline-flex; align-items: center; gap: var(--space-2); }',
    '.ev-logos > li > span:first-child { color: color-mix(in srgb, var(--color-primary) 70%, var(--color-muted-text)); }',
    // Sections.
    '.ev-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-8); inline-size: 100%; max-inline-size: 72rem; margin-inline: auto; padding-block: var(--space-7) var(--space-5); padding-inline: var(--space-5); }',
    '.ev-section { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    '.ev-anchor { position: absolute; inset-block-start: -5rem; }',
    '.ev-head { display: grid; gap: var(--space-2); max-inline-size: 44rem; }',
    '.ev-kicker { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.ev-kicker::before { content: ""; inline-size: 1.5rem; block-size: 2px; border-radius: 2px; background: currentColor; }',
    '.ev-head h2, .ev-news h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.ev-head p { margin: 0; color: var(--color-muted-text); }',
    '.ev-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.ev-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.ev-chips > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-chips > button:hover { background: var(--color-surface); }',
    '.ev-chips > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.ev-dot { inline-size: 0.55rem; block-size: 0.55rem; border-radius: 50%; background: var(--color-primary); }',
    '[data-track="1"] > .ev-dot, .ev-dot[data-track="1"] { background: var(--color-secondary); }',
    '[data-track="2"] > .ev-dot, .ev-dot[data-track="2"] { background: var(--color-success); }',
    '.ev-chips > button[aria-pressed="true"] > .ev-dot { background: var(--color-on-primary); }',
    '.ev-tag { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ev-tag[data-tone="accent"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.ev-tag[data-tone="warning"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.ev-tag[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, var(--color-background)); }',
    '.ev-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.ev-tag .ev-ico { inline-size: 1em; block-size: 1em; }',
    '[data-enter="true"] { animation: ev-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out) backwards; }',
    // Speakers.
    '.ev-speakers { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fill, minmax(min(12rem, 100%), 1fr)); }',
    '.ev-spk { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-1); align-content: start; padding: var(--space-3); text-align: start; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); transition: transform var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out), box-shadow var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out), border-color var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease); }',
    '.ev-spk:hover { transform: translateY(calc(var(--motion-lift, 4px) * -1)); box-shadow: var(--shadow-md); border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); }',
    '.ev-spk > strong { margin-block-start: var(--space-2); font-family: var(--font-heading); overflow-wrap: anywhere; }',
    '.ev-spk > span:not(.ev-photo):not(.ev-tag) { color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.ev-spk > .ev-tag { justify-self: start; margin-block-start: var(--space-1); }',
    '.ev-photo { position: relative; display: grid; place-items: center; aspect-ratio: 1; overflow: hidden; border-radius: var(--radius-md); font-family: var(--font-heading); font-size: calc(var(--sc-h1) * 1.5); font-weight: 700; line-height: 1; color: var(--color-neutral-50); background: linear-gradient(145deg, var(--color-primary), var(--color-secondary)); }',
    '.ev-photo::before { content: ""; position: absolute; inset-block-start: -20%; inset-inline-end: -20%; inline-size: 70%; aspect-ratio: 1; border-radius: 50%; background: color-mix(in srgb, var(--color-neutral-50) 18%, transparent); }',
    '.ev-photo::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 45%, color-mix(in srgb, var(--color-neutral-950) 45%, transparent)); }',
    '.ev-photo > span { position: relative; z-index: 1; }',
    '.ev-photo[data-tone="1"] { background: linear-gradient(145deg, var(--color-secondary), color-mix(in srgb, var(--color-primary) 60%, var(--color-neutral-950))); }',
    '.ev-photo[data-tone="2"] { background: linear-gradient(145deg, color-mix(in srgb, var(--color-primary) 55%, var(--color-neutral-50)), var(--color-primary)); }',
    '.ev-photo[data-tone="3"] { background: linear-gradient(145deg, var(--color-neutral-800), var(--color-primary)); }',
    '.ev-spk .ev-photo { transition: transform var(--motion-duration-slow, 0.3s) var(--motion-ease-standard, ease-out); }',
    '.ev-mini { inline-size: 2.2rem; block-size: 2.2rem; flex: none; border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.ev-mini::before { display: none; }',
    // The agenda.
    '.ev-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1); padding: var(--space-1); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.ev-tabs > button { flex: 1 1 9rem; display: grid; gap: 2px; justify-items: start; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); text-align: start; color: var(--color-muted-text); transition: background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.ev-tabs > button:hover { color: var(--color-on-surface); }',
    '.ev-tabs > button[aria-selected="true"] { color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.ev-tabs > button > strong { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.ev-tabs > button > small { font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.ev-badge { display: inline-grid; place-items: center; min-inline-size: 1.6em; block-size: 1.6em; padding-inline: 0.4em; border-radius: var(--radius-full); font-family: var(--font-numerals); font-size: var(--sc-small); font-weight: 700; color: var(--color-on-primary); background: var(--color-primary); font-variant-numeric: tabular-nums; }',
    '.ev-badge[data-zero="true"] { color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.ev-badge[data-enter="true"] { animation: ev-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.ev-timeline { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.ev-timeline::before { content: ""; position: absolute; inset-block: var(--space-4); inset-inline-start: calc(6rem + var(--space-4) / 2 - 1px); inline-size: 2px; background: var(--color-border); }',
    '.ev-slot { display: grid; grid-template-columns: 6rem minmax(0, 1fr); gap: var(--space-4); }',
    '.ev-time { display: grid; align-content: start; justify-items: end; gap: 2px; padding-block-start: var(--space-3); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.ev-time > strong { font-size: var(--sc-h3); line-height: 1.2; }',
    '.ev-time > small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-session { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding: var(--space-4); padding-inline-end: calc(var(--space-4) + 2.6rem); background: var(--color-background); border: 1px solid var(--color-border); border-inline-start: 4px solid var(--color-primary); border-radius: var(--radius-lg); transition: box-shadow var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out), transform var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out); }',
    '.ev-session::before { content: ""; position: absolute; inset-block-start: calc(var(--space-4) + 0.5em); inset-inline-start: calc(-1 * var(--space-4) / 2 - 4px - 5px); inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--color-primary); box-shadow: 0 0 0 4px var(--color-background); }',
    '.ev-session[data-track="1"] { border-inline-start-color: var(--color-secondary); }',
    '.ev-session[data-track="1"]::before { background: var(--color-secondary); }',
    '.ev-session[data-track="2"] { border-inline-start-color: var(--color-success); }',
    '.ev-session[data-track="2"]::before { background: var(--color-success); }',
    '.ev-session[data-track="-1"] { border-inline-start-color: var(--color-on-surface); }',
    '.ev-session[data-track="-1"]::before { background: var(--color-on-surface); }',
    '.ev-session[data-kind="0"] { padding-inline-end: var(--space-4); background: var(--color-surface); border-style: dashed; border-inline-start-style: solid; border-inline-start-color: var(--color-border); }',
    '.ev-session[data-kind="0"]::before { background: var(--color-border); }',
    '.ev-session:not([data-kind="0"]):hover { box-shadow: var(--shadow-md); transform: translateY(calc(var(--motion-lift, 2px) * -1)); }',
    '.ev-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-meta > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.ev-session h3 { margin: 0; font-size: inherit; }',
    '.ev-title-key { display: flex; align-items: start; justify-content: start; gap: var(--space-2); inline-size: 100%; font-family: var(--font-heading); font-size: var(--sc-h3); font-weight: 700; line-height: 1.4; text-align: start; border-radius: var(--radius-sm); }',
    '.ev-title-key > span:first-child { overflow-wrap: anywhere; }',
    '.ev-title-key:hover { color: var(--color-accent-text); }',
    '.ev-title-key .ev-chev { margin-block-start: 0.2em; color: var(--color-accent-text); }',
    '.ev-break { margin: 0; font-weight: 700; }',
    '.ev-abstract { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-who { display: inline-flex; align-items: center; gap: var(--space-2); justify-self: start; max-inline-size: 100%; padding: 2px; padding-inline-end: var(--space-2); text-align: start; border-radius: var(--radius-full); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-who:hover { background: var(--color-surface); }',
    '.ev-who > span:last-child { display: grid; min-inline-size: 0; font-size: var(--sc-small); }',
    '.ev-who small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ev-star { position: absolute; inset-block-start: var(--space-3); inset-inline-end: var(--space-3); display: grid; place-items: center; inline-size: 2.3rem; block-size: 2.3rem; color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-star:hover { color: var(--color-warning); background: var(--color-surface); }',
    '.ev-star:active { transform: scale(0.88); }',
    '.ev-star[aria-pressed="true"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); border-color: color-mix(in srgb, var(--color-warning) 45%, var(--color-border)); }',
    '.ev-star[aria-pressed="true"] path { fill: currentColor; }',
    '.ev-star .ev-ico { inline-size: 1.2rem; block-size: 1.2rem; }',
    '.ev-day-head { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.ev-day-head > small { color: var(--color-muted-text); font-family: var(--font-body); font-size: var(--sc-small); font-weight: 400; }',
    '.ev-empty { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-6); padding-inline: var(--space-4); text-align: center; border: 1px dashed var(--color-control-border); border-radius: var(--radius-lg); }',
    '.ev-empty > .ev-ico { inline-size: 2.5rem; block-size: 2.5rem; color: var(--color-warning); }',
    '.ev-empty > strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.ev-empty > p { margin: 0; max-inline-size: 28rem; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Tickets.
    '.ev-tiers { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); align-items: stretch; }',
    '.ev-tier { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto auto auto 1fr auto; gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); transition: transform var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out), box-shadow var(--motion-duration-base, 0.25s) var(--motion-ease-standard, ease-out), border-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.ev-tier:hover { transform: translateY(calc(var(--motion-lift, 4px) * -1)); box-shadow: var(--shadow-md); }',
    '.ev-tier[data-popular="true"] { border: 2px solid var(--color-primary); box-shadow: var(--shadow-md); }',
    '.ev-tier[data-chosen="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 5%, var(--color-background)); }',
    '.ev-tier[data-sold="true"] { background: var(--color-surface); }',
    '.ev-tier[data-sold="true"] .ev-price > strong { color: var(--color-muted-text); text-decoration: line-through; text-decoration-thickness: 2px; }',
    '.ev-tier-tags { display: flex; flex-wrap: wrap; gap: var(--space-1); min-block-size: 1.7em; }',
    '.ev-tier h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.ev-tier > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); }',
    '.ev-price > strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.ev-price > s { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.ev-ticks { display: grid; gap: var(--space-2); align-content: start; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.ev-ticks > li { display: flex; align-items: start; gap: var(--space-2); }',
    '.ev-ticks .hw-icon { margin-block-start: 0.2em; color: var(--color-success); }',
    '.ev-stepper { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-1); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.ev-stepper > button { display: grid; place-items: center; inline-size: 2.5rem; block-size: 2.5rem; border-radius: var(--radius-sm); font-size: var(--sc-h3); font-weight: 700; line-height: 1; color: var(--color-accent-text); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), transform var(--motion-duration-fast, 0.1s) var(--motion-ease-standard, ease); }',
    '.ev-stepper > button:hover:not(:disabled) { background: var(--color-surface); }',
    '.ev-stepper > button:active:not(:disabled) { transform: scale(0.9); }',
    '.ev-stepper > button:disabled { color: var(--color-muted-text); opacity: 0.45; }',
    '.ev-stepper > output { min-inline-size: 2ch; font-family: var(--font-numerals); font-size: var(--sc-h3); font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }',
    '.ev-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; text-align: center; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-alt:hover { background: var(--color-surface); }',
    '.ev-alt[aria-pressed="true"] { color: var(--color-success); border-color: var(--color-success); }',
    '.ev-tier .ev-alt { inline-size: 100%; }',
    '.ev-note { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-order { position: relative; z-index: 4; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3) var(--space-5); padding-block: var(--space-3); padding-inline: var(--space-4); background: color-mix(in srgb, var(--color-background) 92%, transparent); backdrop-filter: blur(10px); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.ev-order[data-sticky="true"] { position: sticky; inset-block-end: var(--space-3); }',
    '.ev-order-info { display: grid; gap: 2px; min-inline-size: 0; font-size: var(--sc-small); }',
    '.ev-order-info > span { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ev-order-end { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4); }',
    '.ev-order-total { display: grid; font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.ev-order-total > strong { color: var(--color-on-surface); font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; }',
    '.ev-order .hw-btn:disabled, .ev-dialog .hw-btn:disabled { opacity: 0.5; cursor: not-allowed; }',
    // The venue.
    '.ev-venue { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    '.ev-map { position: relative; overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.ev-map > svg { display: block; inline-size: 100%; block-size: auto; aspect-ratio: 5 / 3; }',
    '.ev-m-land { fill: var(--color-surface); }',
    '.ev-m-block { fill: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); }',
    '.ev-m-here { fill: color-mix(in srgb, var(--color-primary) 22%, var(--color-surface)); stroke: var(--color-primary); stroke-width: 1.5; }',
    '.ev-m-park { fill: color-mix(in srgb, var(--color-success) 22%, var(--color-surface)); }',
    '.ev-m-lot { fill: color-mix(in srgb, var(--color-info) 16%, var(--color-surface)); }',
    '.ev-m-edge { fill: none; stroke: var(--color-border); stroke-width: 14; stroke-linecap: square; }',
    '.ev-m-road { fill: none; stroke: var(--color-background); stroke-width: 11; stroke-linecap: square; }',
    '.ev-m-street { fill: none; stroke: var(--color-background); stroke-width: 5; }',
    '.ev-m-metro { fill: none; stroke: var(--color-info); stroke-width: 3; stroke-dasharray: 8 5; }',
    '.ev-m-station { fill: var(--color-background); stroke: var(--color-info); stroke-width: 3; }',
    '.ev-m-text { font-family: var(--font-body); font-size: 9px; fill: var(--color-muted-text); }',
    '.ev-m-name { font-family: var(--font-heading); font-size: 12px; font-weight: 700; fill: var(--color-on-surface); paint-order: stroke; stroke: var(--color-background); stroke-width: 3px; stroke-linejoin: round; }',
    '.ev-m-p { font-family: var(--font-body); font-size: 12px; font-weight: 700; fill: var(--color-info); }',
    '.ev-m-pin { fill: var(--color-primary); }',
    '.ev-m-hole { fill: var(--color-on-primary); }',
    '.ev-m-pulse { fill: var(--color-primary); opacity: 0.25; transform-box: fill-box; transform-origin: center; animation: ev-pulse 2.2s ease-out var(--hw-loops, infinite); }',
    '.ev-place { display: grid; gap: var(--space-4); align-content: start; }',
    '.ev-address { display: flex; gap: var(--space-3); align-items: start; }',
    '.ev-address > .ev-ico { inline-size: 1.6rem; block-size: 1.6rem; color: var(--color-accent-text); }',
    '.ev-address > div { display: grid; gap: 2px; }',
    '.ev-address strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.ev-address span { color: var(--color-muted-text); }',
    '.ev-ways { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border-radius: var(--radius-lg); }',
    '.ev-ways > strong { font-family: var(--font-heading); }',
    '.ev-seg { display: flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.ev-seg > button { flex: 1 1 auto; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-seg > button[aria-selected="true"] { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.ev-pane { display: grid; gap: var(--space-1); }',
    '.ev-pane > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-pane > .ev-tag { justify-self: start; }',
    // Questions.
    // The newsletter.
    '.ev-news { position: relative; isolation: isolate; overflow: hidden; display: grid; gap: var(--space-3); justify-items: center; padding-block: var(--space-7); padding-inline: var(--space-5); text-align: center; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-primary) 30%, var(--color-neutral-950)); border-radius: var(--radius-lg); }',
    '.ev-news > p { margin: 0; color: color-mix(in srgb, var(--color-neutral-50) 80%, transparent); }',
    '.ev-subscribe { display: flex; flex-wrap: wrap; justify-content: center; align-items: start; gap: var(--space-2); inline-size: 100%; max-inline-size: 30rem; }',
    '.ev-subscribe .ev-input { flex: 1 1 12rem; }',
    '.ev-news .ev-msg[data-tone="danger"] { color: color-mix(in srgb, var(--color-danger) 35%, var(--color-neutral-50)); }',
    '.ev-news .ev-msg[data-tone="success"] { color: color-mix(in srgb, var(--color-success) 35%, var(--color-neutral-50)); }',
    // Fields.
    '.ev-field { display: grid; gap: var(--space-1); text-align: start; min-inline-size: 0; }',
    '.ev-field > label, .ev-label { font-weight: 700; font-size: var(--sc-small); }',
    '.ev-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-input::placeholder { color: var(--color-muted-text); }',
    '.ev-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.ev-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.ev-input:disabled { opacity: 0.6; }',
    '.ev-msg { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; overflow-wrap: anywhere; }',
    '.ev-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.ev-msg[data-tone="success"] { color: var(--color-success); }',
    '.ev-hint { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-hide { position: absolute; inline-size: 1px; block-size: 1px; margin: 0; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    // The footer.
    // The layer: dialogs, the drawer and the toast stay in the window.
    '.ev-overlay { display: grid; place-items: center; padding: var(--space-4); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); }',
    '.ev-overlay[data-enter="true"] { animation: ev-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.ev-dialog { display: grid; grid-template-rows: auto minmax(0, 1fr); inline-size: min(30rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.ev-dialog[data-enter="true"] { animation: ev-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.ev-dialog[data-size="wide"] { inline-size: min(40rem, 100%); }',
    '.ev-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.ev-dialog-head h2 { margin: 0; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.ev-close { display: grid; place-items: center; flex: none; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-muted-text); }',
    '.ev-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.ev-dialog-body { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.ev-dialog-body h3 { margin: 0; font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.ev-profile { display: grid; grid-template-columns: 6rem minmax(0, 1fr); gap: var(--space-4); align-items: center; }',
    '.ev-profile .ev-photo { font-size: var(--sc-h1); }',
    '.ev-profile > div { display: grid; gap: var(--space-1); justify-items: start; min-inline-size: 0; }',
    '.ev-profile > div > span { color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.ev-bio { margin: 0; }',
    '.ev-talks { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.ev-talk { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-3); align-items: center; padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.ev-talk > div { display: grid; gap: 2px; min-inline-size: 0; }',
    '.ev-talk > div > strong { overflow-wrap: anywhere; }',
    '.ev-talk > div > span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-talk .ev-star { position: static; }',
    '.ev-socials { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.ev-socials > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-socials > button:hover { background: var(--color-surface); }',
    '.ev-pager { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The checkout.
    '.ev-lines { display: grid; gap: var(--space-2); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.ev-line { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); }',
    '.ev-line > span:last-child { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.ev-line[data-tone="success"] { color: var(--color-success); font-weight: 700; }',
    '.ev-line[data-total="true"] { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--sc-body); font-weight: 700; }',
    '.ev-person { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); min-inline-size: 0; margin: 0; padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.ev-person > legend { padding-inline: var(--space-1); font-weight: 700; font-size: var(--sc-small); }',
    '.ev-promo { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.ev-promo > .ev-input { flex: 1 1 9rem; text-transform: uppercase; }',
    '.ev-methods { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.ev-methods > button { padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.ev-methods > button:hover { background: var(--color-surface); }',
    '.ev-methods > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.ev-dialog-body .hw-btn { inline-size: 100%; }',
    '.ev-dialog-body > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ev-sending { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); color: var(--color-muted-text); font-weight: 700; border-radius: var(--radius-md); }',
    '.ev-spinner { inline-size: 1.1em; block-size: 1.1em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: ev-spin 0.8s linear infinite; }',
    '.ev-done { display: grid; justify-items: center; gap: var(--space-2); text-align: center; }',
    '.ev-done > .hw-icon { inline-size: 3rem; block-size: 3rem; padding: 0.6rem; color: var(--color-on-primary); background: var(--color-success); border: 0; border-radius: var(--radius-full); }',
    '.ev-done > h3 { margin: 0; color: var(--color-on-surface); font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.ev-done > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.ev-pass { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-4); padding: var(--space-4); color: var(--color-neutral-50); background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 80%, var(--color-neutral-950)), color-mix(in srgb, var(--color-secondary) 55%, var(--color-neutral-950))); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.ev-pass[data-enter="true"] { animation: ev-rise var(--motion-duration-slow, 0.35s) var(--motion-ease-enter, ease-out); }',
    '.ev-pass-info { display: grid; gap: var(--space-2); align-content: start; min-inline-size: 0; }',
    '.ev-pass-brand { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--sc-small); color: color-mix(in srgb, var(--color-neutral-50) 80%, transparent); }',
    '.ev-pass-brand > strong { color: var(--color-neutral-50); font-family: var(--font-heading); }',
    '.ev-pass-name { font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; overflow-wrap: anywhere; }',
    '.ev-pass dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2) var(--space-3); margin: 0; }',
    '.ev-pass dl > div { min-inline-size: 0; }',
    '.ev-pass dt { font-size: var(--sc-small); color: color-mix(in srgb, var(--color-neutral-50) 72%, transparent); }',
    '.ev-pass dd { margin: 0; font-weight: 700; font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.ev-qr { display: grid; place-items: center; align-self: center; padding: var(--space-2); background: var(--color-neutral-50); border-radius: var(--radius-md); }',
    '.ev-qr > svg { display: block; inline-size: 7.5rem; block-size: 7.5rem; color: var(--color-neutral-950); }',
    '.ev-done-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.ev-done-keys > * { flex: 1 1 10rem; }',
    // The drawer.
    '.hw-drawer .ev-when { margin: 0; margin-block-start: var(--space-3); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The toast.
    '.ev-bottom { display: grid; align-content: end; justify-items: center; padding: var(--space-3); pointer-events: none; }',
    '.ev-toast { display: flex; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); pointer-events: auto; animation: ev-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '@container (min-width: 52rem) {',
    '  .ev-venue { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); align-items: start; }',
    '}',
    '@container (max-width: 64rem) {',
    '  .ev-pill { display: none; }',
    '}',
    '@container (max-width: 44rem) {',
    '  .ev-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    '}',
    '@container (max-width: 34rem) {',
    '  .hw-header-actions .hw-btn { display: none; }',
    '  .ev-hero { padding-block: var(--space-7) var(--space-6); padding-inline: var(--space-4); }',
    '  .ev-hero h1 { font-size: var(--sc-h1); }',
    '  .ev-unit > strong { font-size: var(--sc-h2); }',
    '  .ev-cal { position: static; }',
    '  .ev-menu { min-inline-size: 0; inline-size: min(16rem, 100%); max-inline-size: 100%; }',
    '  .ev-stats, .ev-sponsors { padding-inline: var(--space-4); }',
    '  .ev-stats strong, .ev-price > strong { font-size: var(--sc-h2); }',
    '  .ev-page { padding-inline: var(--space-4); gap: var(--space-7); }',
    '  .ev-timeline::before, .ev-session::before { display: none; }',
    '  .ev-slot { grid-template-columns: minmax(0, 1fr); gap: var(--space-1); }',
    '  .ev-time { display: flex; flex-wrap: wrap; align-items: baseline; justify-items: start; gap: var(--space-2); padding-block-start: 0; }',
    '  .ev-time > strong { font-size: var(--sc-body); }',
    '  .ev-session { padding: var(--space-3); padding-inline-end: calc(var(--space-3) + 2.6rem); }',
    '  .ev-session[data-kind="0"] { padding-inline-end: var(--space-3); }',
    '  .ev-title-key { font-size: var(--sc-body); }',
    '  .ev-tier { padding: var(--space-4); }',
    '  .ev-order { padding-inline: var(--space-3); }',
    '  .ev-order { gap: var(--space-2) var(--space-3); padding-block: var(--space-2); }',
    '  .ev-order-info > span { display: none; }',
    '  .ev-news { padding-inline: var(--space-4); }',
    '  .ev-overlay { padding: var(--space-2); }',
    '  .ev-dialog-body { padding: var(--space-3); }',
    '  .ev-profile { grid-template-columns: 4.5rem minmax(0, 1fr); gap: var(--space-3); }',
    '  .ev-pass { grid-template-columns: minmax(0, 1fr); }',
    '  .ev-qr { justify-self: center; }',
    '}'
  ].join('\n');

  // Timers and watchers of the drawing on screen (each drawing replaces them).
  var ticker = null;
  var watchers = [];
  var last = null; // what the previous drawing showed, so only what changed animates
  var hold = 0; // a header link was pressed: the scroll mark waits for the scroll to end
  var mq = { t0: 0, at: 0 }; // where the partners' line is, so a redraw does not restart it

  function eventYear(now) {
    var y = new Date(now).getUTCFullYear();
    return now >= Date.UTC(y, 1, 18, 13, 0) ? y + 1 : y; // after 16:00 in Riyadh on the second day: next year's
  }
  function parts(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
  }
  function ticketList(qty) {
    var list = [];
    qty.forEach(function (n, t) {
      for (var i = 0; i < n; i++) list.push(t);
    });
    return list;
  }
  // An entry code drawn with squares: the three corner marks and timing lines of a real code, the rest from the seed.
  function qrPath(seed) {
    var N = 21;
    var h = 2166136261;
    for (var c = 0; c < seed.length; c++) {
      h ^= seed.charCodeAt(c);
      h = Math.imul(h, 16777619);
    }
    function rnd() {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      return (h >>> 0) / 4294967296;
    }
    var d = '';
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var fx = x < 7 ? 0 : x > 13 ? 14 : -1;
        var fy = y < 7 ? 0 : y > 13 ? 14 : -1;
        var dark;
        if (fx !== -1 && fy !== -1 && !(fx === 14 && fy === 14)) {
          var ring = Math.max(Math.abs(x - fx - 3), Math.abs(y - fy - 3));
          dark = ring !== 2;
        } else if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) dark = false;
        else if (y === 6) dark = x % 2 === 0;
        else if (x === 6) dark = y % 2 === 0;
        else dark = rnd() < 0.5;
        if (dark) d += 'M' + (x + 2) + ' ' + (y + 2) + 'h1v1h-1z';
      }
    }
    return d;
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var A = T.agenda;
    var K = T.ticketsSection;
    var C = T.checkout;
    var V = T.venue;
    var page = el('div', 'ev-event');
    var reduce = H.web.still(ctx);
    var watch = ctx.live && typeof IntersectionObserver === 'function';
    var motion = watch && !reduce;
    var prev = ctx.live ? last : null;
    function changed(k) {
      return !!prev && JSON.stringify(prev[k]) !== JSON.stringify(S[k]);
    }
    if (ctx.live) {
      watchers.forEach(function (w) {
        w.disconnect();
      });
      watchers = [];
    }

    // ---------- Helpers ----------
    function fill(text, values) {
      return text.replace(/\{([a-z0-9]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : all;
      });
    }
    function key(node, k) {
      node.setAttribute('data-k', k);
      return node;
    }
    function b(cls, label, k, onClick) {
      var n = el('button', 'ev-b' + (cls ? ' ' + cls : ''), label);
      n.type = 'button';
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function iconKey(cls, meaning, label, k, onClick) {
      var n = b(cls, null, k, onClick);
      n.setAttribute('aria-label', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function recipe(label, k, onClick) {
      var n = ctx.button(label);
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    // A key from the identity's recipe on a dark band: the band's own colors stand in for the page's.
    function inverse(node) {
      var w = el('span', 'ev-inverse');
      w.appendChild(node);
      return w;
    }
    function glyph(name) {
      var span = el('span', 'ev-ico');
      span.setAttribute('aria-hidden', 'true');
      var s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', '0 0 24 24');
      s.setAttribute('fill', 'none');
      s.setAttribute('stroke', 'currentColor');
      s.setAttribute('stroke-width', '1.8');
      s.setAttribute('stroke-linecap', 'round');
      s.setAttribute('stroke-linejoin', 'round');
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', GLYPHS[name]);
      s.appendChild(p);
      span.appendChild(s);
      return span;
    }
    function svg(tag, attrs, cls) {
      var n = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) {
        n.setAttribute(k, attrs[k]);
      });
      if (cls) n.setAttribute('class', cls);
      return n;
    }
    function chev() {
      var c = el('span', 'ev-chev');
      c.setAttribute('aria-hidden', 'true');
      c.appendChild(ctx.icon('chevron'));
      return c;
    }
    function tag(text, tone, cls) {
      var t = el('span', 'ev-tag' + (cls ? ' ' + cls : ''), text);
      if (tone) t.setAttribute('data-tone', tone);
      return t;
    }
    function trackTag(t) {
      var g = el('span', 'ev-tag');
      g.setAttribute('data-track', String(t));
      g.appendChild(el('span', 'ev-dot'));
      g.appendChild(document.createTextNode(T.tracks[t]));
      return g;
    }
    function photo(i, cls) {
      var p = el('span', 'ev-photo' + (cls ? ' ' + cls : ''));
      p.setAttribute('data-tone', String(i % 4));
      p.setAttribute('aria-hidden', 'true');
      p.appendChild(el('span', null, T.speakers.list[i][3]));
      return p;
    }
    function rootOf(ev) {
      return ev && ev.currentTarget && ev.currentTarget.getRootNode ? ev.currentTarget.getRootNode() : null;
    }
    function focusKey(shadow, k, show) {
      var n = k && shadow && shadow.querySelector ? shadow.querySelector('[data-k="' + k + '"]') : null;
      if (!n) return;
      n.focus({ preventScroll: true });
      // In a dialog, its own scroll brings the field into view (never the stage's window or the page).
      var box = show && n.closest ? n.closest('[data-scroll]') : null;
      if (!box) return;
      var r = n.getBoundingClientRect();
      var w = box.getBoundingClientRect();
      if (r.top < w.top || r.bottom > w.bottom) box.scrollTop += r.top - w.top - 48;
    }
    // A toast is kept as what it says (a name and indexes), so it reads in the preview's language.
    function toast(what, args, patch) {
      ctx.set(function (s) {
        if (patch) patch(s);
        s.toast = [what, args || {}];
        s.toastId += 1;
      });
      var id = S.toastId;
      ctx.later(2800, function (s) {
        if (s.toastId === id) s.toast = null;
      });
    }
    var num = ctx.num;
    var comma = ctx.lang === 'ar' ? '، ' : ', ';
    function two(v) {
      return num(v, { minimumIntegerDigits: 2, useGrouping: false });
    }
    function clock(mins) {
      return two(Math.floor(mins / 60)) + ':' + two(mins % 60);
    }
    // An amount in the identity's currency (ctx.money: the riyal sign...), in a box of the given tag.
    function money(v, tag) {
      var box = el(tag || 'span');
      box.appendChild(ctx.money(v));
      return box;
    }
    function head(kicker, title, lead) {
      var h = el('div', 'ev-head');
      h.appendChild(el('span', 'ev-kicker', kicker));
      h.appendChild(el('h2', null, title));
      if (lead) h.appendChild(el('p', null, lead));
      return h;
    }
    var toReveal = [];
    function reveal(node, name) {
      node.classList.add('ev-reveal');
      if (motion && H.web.reveals(ctx) && !S.seen[name]) {
        node.setAttribute('data-in', 'false');
        node.setAttribute('data-reveal', name);
        toReveal.push(node);
      }
      return node;
    }
    var spied = [];
    function section(i, name) {
      var s = el('section', 'ev-section');
      s.setAttribute('data-section', name);
      s.setAttribute('aria-labelledby', 'ev-h-' + name);
      var a = el('span', 'ev-anchor');
      a.setAttribute('data-anchor', name);
      s.appendChild(a);
      if (i >= 0) {
        s.setAttribute('data-spy', String(i));
        spied.push(s);
      }
      return reveal(s, name);
    }
    function titled(h, name) {
      h.querySelector('h2').id = 'ev-h-' + name;
      return h;
    }

    // The conference's days: the next 17–18 February, opening at 09:00 in Riyadh (UTC+3).
    var now = Date.now();
    var year = eventYear(now);
    var startAt = Date.UTC(year, 1, 17, 6, 0);
    var endAt = Date.UTC(year, 1, 18, 13, 0);
    // Their dates in the identity's calendar and digits (ctx.date). The calendar «both» writes a date twice (Hijri,
    // then Gregorian): the range is then written once in each calendar, joined the same way.
    function inCalendars(d, opts) {
      return ctx.dates(d, opts);
    }
    var whenText = (function () {
      var one = new Date(year, 1, 17);
      var two = new Date(year, 1, 18);
      var d2 = inCalendars(two, { day: 'numeric' });
      var m1 = inCalendars(one, { month: 'long' });
      var m2 = inCalendars(two, { month: 'long' });
      var y = inCalendars(two, { year: 'numeric' });
      return inCalendars(one, { day: 'numeric' })
        .map(function (d1, i) {
          var v = { d1: d1, d2: d2[i], month: m1[i], m1: m1[i], m2: m2[i], year: y[i] };
          return fill(m1[i] === m2[i] ? T.when : T.whenSplit, v);
        })
        .join(ctx.dateSeparator);
    })();
    function dayDate(d) {
      var day = new Date(year, 1, 17 + d);
      var weekday = inCalendars(day, { weekday: 'long' })[0];
      return fill(T.dayDate, { weekday: weekday, date: ctx.date(day, { day: 'numeric', month: 'long' }) });
    }

    // Opening and closing the dialogs, the drawer and the menu: the focus goes in, and back to the key that opened them.
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      ctx.set(function (s) {
        patch(s);
        s.opener = opener;
        s.menu = false;
      });
      var first = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
      if (first) first.focus({ preventScroll: true });
    }
    function closing(shadow, patch) {
      var opener = S.opener;
      // After a booking the order is empty and its key off: the focus goes to the tickets just bought.
      if (S.dialog === 'checkout' && S.co.phase === 'done') opener = 'more-' + (S.qty[1] ? 1 : 2);
      ctx.set(function (s) {
        if (s.dialog === 'checkout' && s.co.phase === 'done') {
          s.qty = [0, 0, 0];
          s.co = freshCheckout();
        }
        s.dialog = null;
        s.drawer = false;
        if (patch) patch(s);
      });
      focusKey(shadow, opener);
    }
    function goTo(i, ev) {
      var shadow = rootOf(ev);
      var fromDrawer = S.drawer;
      hold = Date.now() + 1200;
      ctx.set({ nav: i, drawer: false, menu: false });
      ctx.reveal('[data-anchor="' + NAV[i] + '"]');
      if (fromDrawer) focusKey(shadow, 'menu');
    }
    function openSpeaker(i) {
      return function (ev) {
        opening(ev, function (s) {
          s.dialog = 'speaker';
          s.speaker = i;
        });
      };
    }
    function starred(id) {
      return S.mine.indexOf(id) !== -1;
    }
    function toggleStar(id, ev) {
      var shadow = rootOf(ev);
      var on = !starred(id);
      var inMine = S.day === 2 && !S.dialog;
      toast(on ? 'added' : 'removed', null, function (s) {
        s.mine = on
          ? s.mine.concat([id])
          : s.mine.filter(function (x) {
              return x !== id;
            });
      });
      // A session taken out of «My agenda» leaves the list: the focus goes to the tab.
      if (inMine && !on) focusKey(shadow, 'tab-2');
    }
    function setQty(t, d) {
      ctx.set(function (s) {
        s.qty = s.qty.slice();
        s.qty[t] = Math.max(0, Math.min(MAX, s.qty[t] + d));
      });
    }
    function totals() {
      var sub = 0;
      S.qty.forEach(function (q, t) {
        sub += q * TIERS[t].price;
      });
      var off = S.co.code ? Math.round(sub * PROMO_OFF) : 0;
      return { sub: sub, off: off, total: sub - off };
    }

    // ---------- The announcement bar and the header ----------
    function brand() {
      var n = el('span', 'ev-brand');
      var mark = el('span', 'ev-mark', two(year % 100));
      mark.setAttribute('aria-hidden', 'true');
      n.appendChild(mark);
      n.appendChild(el('span', 'ev-logo', ctx.brand));
      return n;
    }
    var announceBar = ctx.announce(
      T.announce.map(function (text) {
        return {
          text: text,
          link: {
            label: T.tickets,
            k: 'announce-tickets',
            onClick: function (ev) {
              goTo(2, ev);
            }
          }
        };
      })
    );
    if (announceBar) page.appendChild(announceBar);
    // The identity's header and menu (ctx.header): the links scroll to their sections and follow the one being read;
    // the date and «Get tickets» are its keys; on a narrow window the links fold into the identity's phone menu.
    var pill = el('span', 'ev-pill');
    pill.appendChild(glyph('calendar'));
    pill.appendChild(el('span', null, whenText));
    var top = ctx.header({
      brand: brand(),
      onBrand: function () {
        hold = Date.now() + 1200;
        ctx.set({ nav: -1 });
        ctx.reveal(0);
      },
      label: T.menu[0],
      links: T.nav.map(function (label, i) {
        return {
          id: i,
          label: label,
          current: S.nav === i ? 'true' : false,
          onClick: function (ev) {
            goTo(i, ev);
          }
        };
      }),
      actions: [
        pill,
        recipe(T.tickets, 'cta', function (ev) {
          goTo(2, ev);
        })
      ],
      menu: {
        open: S.drawer,
        label: T.menu,
        onOpen: function (ev) {
          opening(ev, function (s) {
            s.drawer = true;
          });
        },
        onClose: function (ev) {
          closing(rootOf(ev));
        },
        extra: S.drawer
          ? [
              recipe(T.tickets, 'drawer-cta', function (ev) {
                goTo(2, ev);
              }),
              el('p', 'ev-when', whenText + ' · ' + T.city)
            ]
          : []
      }
    });
    // The links that follow the section being read (the header's and the open menu's).
    [top].concat(Array.prototype.slice.call(ctx.layer.querySelectorAll('.hw-drawer'))).forEach(function (box) {
      Array.prototype.forEach.call(box.querySelectorAll('.hw-nav-link'), function (n, i) {
        n.setAttribute('data-nav', String(i));
      });
    });
    page.appendChild(top);

    // ---------- The hero ----------
    // The first screen in the identity's layout (ctx.hero), on the conference's dark stage with its moving light: the
    // page's own edition, title, facts, countdown and keys.
    var bg = el('div', 'ev-bg');
    bg.setAttribute('aria-hidden', 'true');
    bg.appendChild(el('span', 'ev-orbs'));
    bg.appendChild(el('span', 'ev-grid'));
    var edition = el('span', 'ev-edition');
    edition.appendChild(el('b', null, T.edition));
    edition.appendChild(el('span', null, T.city));
    var h1 = el('span', 'ev-title', T.title[0] + ' ');
    h1.appendChild(el('span', null, T.title[1]));
    var facts = el('ul', 'ev-facts');
    [
      ['calendar', whenText],
      ['pin', T.place + comma + T.city]
    ].forEach(function (f) {
      var li = el('li');
      li.appendChild(glyph(f[0]));
      li.appendChild(el('span', null, f[1]));
      facts.appendChild(li);
    });

    // The countdown: its numbers are text nodes that a timer updates every second while they are on screen.
    var cdNodes = [];
    var cdBox = el('div', 'ev-count-box');
    function cdText(i, v) {
      return i === 0 ? num(v) : two(v);
    }
    if (now >= startAt && now < endAt) {
      cdBox.appendChild(el('span', 'ev-live', T.countdown.live));
    } else {
      cdBox.appendChild(el('span', null, T.countdown.label));
      var cd = el('div', 'ev-count');
      cd.setAttribute('role', 'timer');
      cd.setAttribute('aria-label', T.countdown.label);
      var p0 = parts(startAt - now);
      T.countdown.units.forEach(function (u, i) {
        var box = el('div', 'ev-unit');
        box.setAttribute('data-unit', String(i));
        var strong = el('strong', null, cdText(i, p0[i]));
        box.appendChild(strong);
        box.appendChild(el('span', null, u));
        cd.appendChild(box);
        cdNodes.push(strong.firstChild);
      });
      cdBox.appendChild(cd);
    }
    if (ctx.live) {
      if (ticker) window.clearInterval(ticker);
      ticker = null;
      if (cdNodes.length) {
        var tick = window.setInterval(function () {
          if (!cdBox.isConnected) {
            window.clearInterval(tick);
            return;
          }
          var q = parts(startAt - Date.now());
          cdNodes.forEach(function (t, i) {
            var v = cdText(i, q[i]);
            if (t.nodeValue !== v) t.nodeValue = v;
          });
        }, 1000);
        ticker = tick;
      }
    }

    var ticketsKey = recipe(T.tickets, 'hero-tickets', function (ev) {
      goTo(2, ev);
    });
    var cal = el('div', 'ev-cal');
    var calKey = b('ev-ghost', null, 'cal', function (ev) {
      var shadow = rootOf(ev);
      var open = !S.menu;
      ctx.set({ menu: open });
      if (open) focusKey(shadow, 'cal-0');
    });
    calKey.setAttribute('aria-expanded', String(S.menu));
    calKey.setAttribute('aria-controls', 'ev-cal-menu');
    calKey.appendChild(glyph('calendar'));
    calKey.appendChild(el('span', null, T.calendar.key));
    calKey.appendChild(chev());
    cal.appendChild(calKey);
    if (S.menu) {
      var list = el('div', 'ev-menu');
      list.id = 'ev-cal-menu';
      if (changed('menu')) list.setAttribute('data-enter', 'true');
      T.calendar.options.forEach(function (o, i) {
        var it = b(null, null, 'cal-' + i, function (ev) {
          var shadow = rootOf(ev);
          toast('cal', { i: i }, function (s) {
            s.menu = false;
          });
          focusKey(shadow, 'cal');
        });
        it.appendChild(glyph('calendar'));
        it.appendChild(el('span', null, o));
        list.appendChild(it);
      });
      list.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(list.querySelectorAll('button'));
        var at = items.indexOf(e.target);
        var to =
          e.key === 'ArrowDown'
            ? at + 1
            : e.key === 'ArrowUp'
              ? at - 1
              : e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? items.length - 1
                  : null;
        if (to === null || at === -1) return;
        e.preventDefault();
        items[(to + items.length) % items.length].focus();
      });
      cal.appendChild(list);
    }
    var hero = ctx.hero({
      cls: 'ev-hero',
      kicker: edition,
      title: h1,
      lead: T.lead,
      actions: [ticketsKey, cal],
      extra: [facts, cdBox],
      form: { button: T.tickets },
      video: { label: T.title[1] }
    });
    hero.insertBefore(bg, hero.firstChild);
    hero.querySelector('h1').id = 'ev-h-hero';
    hero.setAttribute('aria-labelledby', 'ev-h-hero');
    hero.setAttribute('data-spy', '-1');
    spied.push(hero);
    page.appendChild(hero);

    // ---------- The numbers and the partners ----------
    var stats = el('div', 'ev-stats');
    var counters = [];
    function statText(v, plus) {
      return (plus ? '+' : '') + num(v);
    }
    STATS.forEach(function (s, i) {
      var box = el('div');
      var strong = el('strong', null, statText(motion && !S.counted ? 0 : s[0], s[1]));
      box.appendChild(strong);
      box.appendChild(el('span', null, T.stats[i]));
      stats.appendChild(box);
      counters.push([strong, s[0], s[1]]);
    });
    page.appendChild(stats);

    var sponsors = el('section', 'ev-sponsors');
    sponsors.setAttribute('aria-label', T.sponsors.label);
    var sh = el('div', 'ev-sponsors-head');
    sh.appendChild(el('span', null, T.sponsors.label));
    sponsors.appendChild(sh);
    var moving = motion && typeof page.animate === 'function';
    var track = null;
    var copy1 = null;
    if (moving) {
      var pz = b('ev-round', null, 'mq', function () {
        var a = track && track.ev;
        if (a && !S.paused) mq.at = a.currentTime || 0;
        if (S.paused) mq.t0 = performance.now() - mq.at;
        ctx.set({ paused: !S.paused });
      });
      pz.setAttribute('aria-label', S.paused ? T.sponsors.play : T.sponsors.pause);
      pz.setAttribute('aria-pressed', String(S.paused));
      pz.appendChild(S.paused ? ctx.icon('play') : glyph('pause'));
      sh.appendChild(pz);
      var hiddenList = el('ul', 'ev-hide');
      T.sponsors.names.forEach(function (nm) {
        hiddenList.appendChild(el('li', null, nm));
      });
      sponsors.appendChild(hiddenList);
      var mqBox = el('div', 'ev-marquee');
      track = el('div', 'ev-track');
      track.setAttribute('aria-hidden', 'true');
      // The names are text inside boxless spans (display: contents): only the line itself has a box, and it moves its
      // text by its indent, so nothing ever stands outside it.
      // Three copies: two fill a wide window while the first one leaves it.
      [0, 1, 2].forEach(function (c) {
        var copy = el('span', 'ev-copy');
        T.sponsors.names.forEach(function (nm, i) {
          var sp = el('span', 'ev-sp');
          sp.setAttribute('data-v', String(i % 3));
          sp.appendChild(el('span', 'ev-sp-mark', MARKS[i % MARKS.length]));
          sp.appendChild(document.createTextNode(' ' + nm + '   '));
          copy.appendChild(sp);
        });
        if (c === 0) copy1 = copy;
        track.appendChild(copy);
      });
      mqBox.appendChild(track);
      sponsors.appendChild(mqBox);
    } else {
      var logos = el('ul', 'ev-logos');
      T.sponsors.names.forEach(function (nm, i) {
        var li = el('li');
        var mk = el('span', null, MARKS[i % MARKS.length]);
        mk.setAttribute('aria-hidden', 'true');
        li.appendChild(mk);
        li.appendChild(el('span', null, nm));
        logos.appendChild(li);
      });
      sponsors.appendChild(logos);
    }
    page.appendChild(sponsors);

    var main = el('div', 'ev-page');

    // ---------- Speakers ----------
    var spSec = section(0, 'speakers');
    spSec.appendChild(titled(head(T.speakers.kicker, T.speakers.title, T.speakers.lead), 'speakers'));
    function chipRow(prefix, current, allLabel, label, onPick) {
      var row = el('div', 'ev-chips');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', label);
      [-1, 0, 1, 2].forEach(function (t) {
        var c = b(null, null, prefix + (t < 0 ? 'all' : t), function () {
          onPick(t);
        });
        if (t >= 0) {
          c.setAttribute('data-track', String(t));
          c.appendChild(el('span', 'ev-dot'));
        }
        c.appendChild(document.createTextNode(t < 0 ? allLabel : T.tracks[t]));
        c.setAttribute('aria-pressed', String(current === t));
        row.appendChild(c);
      });
      return row;
    }
    spSec.appendChild(
      chipRow('spf-', S.track, T.speakers.all, T.speakers.filter, function (t) {
        ctx.set({ track: t });
      })
    );
    var shown = SPEAKERS.map(function (t, i) {
      return i;
    }).filter(function (i) {
      return S.track < 0 || SPEAKERS[i] === S.track;
    });
    var grid = el('div', 'ev-speakers');
    var newFilter = changed('track');
    shown.forEach(function (i, at) {
      var sp = T.speakers.list[i];
      var card = b('ev-spk', null, 'sp-' + i, openSpeaker(i));
      card.setAttribute('data-speaker', String(i));
      if (newFilter) {
        card.setAttribute('data-enter', 'true');
        card.style.animationDelay = H.web.step(ctx, 40) * Math.min(at, 8) + 'ms';
      }
      card.appendChild(photo(i));
      card.appendChild(el('strong', null, sp[0]));
      card.appendChild(el('span', null, sp[1]));
      card.appendChild(trackTag(SPEAKERS[i]));
      grid.appendChild(card);
    });
    spSec.appendChild(grid);
    main.appendChild(spSec);

    // ---------- The agenda ----------
    var agSec = section(1, 'agenda');
    agSec.appendChild(titled(head(A.kicker, A.title, A.lead), 'agenda'));
    var tabs = el('div', 'ev-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', A.tabs);
    function rove(e, count, current, go) {
      var rtl = ctx.lang === 'ar';
      var step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      var to =
        e.key === 'Home' ? 0 : e.key === 'End' ? count - 1 : step != null ? (current + step + count) % count : null;
      if (to === null) return;
      e.preventDefault();
      go(to, rootOf(e));
    }
    [0, 1, 2].forEach(function (d) {
      var t = b(null, null, 'tab-' + d, function () {
        ctx.set({ day: d });
      });
      t.setAttribute('role', 'tab');
      t.id = 'ev-tab-' + d;
      t.setAttribute('aria-selected', String(S.day === d));
      t.setAttribute('aria-controls', 'ev-day');
      t.tabIndex = S.day === d ? 0 : -1;
      var strong = el('strong', null, d < 2 ? A.days[d] : A.mine);
      if (d === 2) {
        var badge = el('span', 'ev-badge', num(S.mine.length));
        badge.setAttribute('data-count', 'mine');
        if (!S.mine.length) badge.setAttribute('data-zero', 'true');
        if (changed('mine')) badge.setAttribute('data-enter', 'true');
        strong.appendChild(badge);
      }
      t.appendChild(strong);
      t.appendChild(el('small', null, d < 2 ? dayDate(d) : A.mineSub));
      t.addEventListener('keydown', function (e) {
        rove(e, 3, d, function (to, shadow) {
          ctx.set({ day: to });
          focusKey(shadow, 'tab-' + to);
        });
      });
      tabs.appendChild(t);
    });
    agSec.appendChild(tabs);
    var panel = el('div');
    panel.id = 'ev-day';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'ev-tab-' + S.day);
    panel.className = 'ev-panel';
    function overlaps(id) {
      var p = id.split('-').map(Number);
      var a = AGENDA[p[0]][p[1]];
      return S.mine.some(function (o) {
        if (o === id) return false;
        var q = o.split('-').map(Number);
        if (q[0] !== p[0]) return false;
        var bb = AGENDA[q[0]][q[1]];
        return a[0] < bb[0] + bb[1] && bb[0] < a[0] + a[1];
      });
    }
    function slot(d, i, inMine) {
      var a = AGENDA[d][i];
      var tx = A.sessions[d][i];
      var id = d + '-' + i;
      var li = el('li', 'ev-slot');
      li.setAttribute('data-session', id);
      var time = el('div', 'ev-time');
      var st = el('strong', null, clock(a[0]));
      st.dir = 'ltr';
      time.appendChild(st);
      time.appendChild(el('small', null, fill(A.minutes, { n: num(a[1]) })));
      li.appendChild(time);
      var card = el('div', 'ev-session');
      card.setAttribute('data-kind', String(a[5]));
      card.setAttribute('data-track', String(a[3]));
      var meta = el('div', 'ev-meta');
      meta.appendChild(tag(A.kinds[a[5]], a[5] === 1 || a[5] === 4 ? 'accent' : a[5] === 3 ? 'warning' : null));
      if (a[3] >= 0) meta.appendChild(trackTag(a[3]));
      var room = el('span');
      room.appendChild(glyph('pin'));
      room.appendChild(el('span', null, A.rooms[a[4]]));
      meta.appendChild(room);
      card.appendChild(meta);
      if (a[5] === 0) {
        card.appendChild(el('h3', 'ev-break', tx[0]));
        card.appendChild(el('p', 'ev-abstract', tx[1]));
      } else {
        var open = S.open === id;
        var h3 = el('h3');
        var tk = b('ev-title-key', null, 'sess-' + id, function () {
          ctx.set({ open: S.open === id ? '' : id });
        });
        tk.setAttribute('aria-expanded', String(open));
        tk.setAttribute('aria-controls', 'ev-abs-' + id);
        tk.appendChild(el('span', null, tx[0]));
        tk.appendChild(chev());
        h3.appendChild(tk);
        card.appendChild(h3);
        var spk = T.speakers.list[a[2]];
        var who = b('ev-who', null, 'who-' + id, openSpeaker(a[2]));
        who.appendChild(photo(a[2], 'ev-mini'));
        var wt = el('span');
        wt.appendChild(el('strong', null, spk[0]));
        wt.appendChild(el('small', null, spk[1]));
        who.appendChild(wt);
        card.appendChild(who);
        var abs = el('p', 'ev-abstract', tx[1]);
        abs.id = 'ev-abs-' + id;
        abs.hidden = !open;
        if (open && changed('open')) abs.setAttribute('data-enter', 'true');
        card.appendChild(abs);
        if (inMine && overlaps(id)) {
          var warn = tag(null, 'warning', 'ev-clash');
          warn.appendChild(glyph('alert'));
          warn.appendChild(document.createTextNode(A.clash));
          warn.classList.add('ev-start');
          card.appendChild(warn);
        }
        var on = starred(id);
        var star = b('ev-star', null, 'star-' + id, function (ev) {
          toggleStar(id, ev);
        });
        star.setAttribute('aria-pressed', String(on));
        star.setAttribute('aria-label', fill(A.star[on ? 1 : 0], { title: tx[0] }));
        star.appendChild(glyph('star'));
        card.appendChild(star);
      }
      li.appendChild(card);
      return li;
    }
    var newView = changed('day') || changed('agTrack');
    if (S.day < 2) {
      panel.appendChild(
        chipRow('agf-', S.agTrack, A.all, A.filter, function (t) {
          ctx.set({ agTrack: t });
        })
      );
      var line = el('ol', 'ev-timeline');
      AGENDA[S.day].forEach(function (a, i) {
        if (S.agTrack >= 0 && a[3] >= 0 && a[3] !== S.agTrack) return;
        var li = slot(S.day, i, false);
        if (newView) {
          li.setAttribute('data-enter', 'true');
          li.style.animationDelay = H.web.step(ctx, 35) * Math.min(line.children.length, 8) + 'ms';
        }
        line.appendChild(li);
      });
      panel.appendChild(line);
    } else if (!S.mine.length) {
      var empty = el('div', 'ev-empty');
      empty.appendChild(glyph('star'));
      empty.appendChild(el('strong', null, A.empty[0]));
      empty.appendChild(el('p', null, A.empty[1]));
      empty.appendChild(
        b('ev-alt', A.empty[2], 'mine-browse', function (ev) {
          var shadow = rootOf(ev);
          ctx.set({ day: 0 });
          focusKey(shadow, 'tab-0');
        })
      );
      panel.appendChild(empty);
    } else {
      var mine = S.mine.slice().sort(function (x, y) {
        var p = x.split('-').map(Number);
        var q = y.split('-').map(Number);
        return p[0] - q[0] || AGENDA[p[0]][p[1]][0] - AGENDA[q[0]][q[1]][0] || p[1] - q[1];
      });
      [0, 1].forEach(function (d) {
        var ofDay = mine.filter(function (id) {
          return id.charAt(0) === String(d);
        });
        if (!ofDay.length) return;
        var dh = el('h3', 'ev-day-head', A.days[d]);
        dh.appendChild(el('small', null, dayDate(d)));
        panel.appendChild(dh);
        var ml = el('ol', 'ev-timeline');
        ofDay.forEach(function (id) {
          ml.appendChild(slot(d, Number(id.split('-')[1]), true));
        });
        panel.appendChild(ml);
      });
    }
    agSec.appendChild(panel);
    main.appendChild(agSec);

    // ---------- Tickets ----------
    var tkSec = section(2, 'tickets');
    tkSec.appendChild(titled(head(K.kicker, K.title, K.lead), 'tickets'));
    var tiers = el('div', 'ev-tiers');
    var atMax = false;
    TIERS.forEach(function (t, i) {
      var tx = K.tiers[i];
      var q = S.qty[i];
      var card = el('div', 'ev-tier');
      card.setAttribute('data-tier', String(i));
      if (t.popular) card.setAttribute('data-popular', 'true');
      if (t.sold) card.setAttribute('data-sold', 'true');
      if (q) card.setAttribute('data-chosen', 'true');
      var tags = el('div', 'ev-tier-tags');
      if (t.early) tags.appendChild(tag(K.early, 'warning'));
      if (t.popular) tags.appendChild(tag(K.popular, 'accent'));
      if (t.sold) tags.appendChild(tag(K.sold, 'danger'));
      card.appendChild(tags);
      card.appendChild(el('h3', null, tx[0]));
      card.appendChild(el('p', null, tx[1]));
      var pr = el('div', 'ev-price');
      pr.appendChild(money(t.price, 'strong'));
      if (t.was) pr.appendChild(money(t.was, 's'));
      card.appendChild(pr);
      var ul = el('ul', 'ev-ticks');
      tx[2].forEach(function (f) {
        var li = el('li');
        li.appendChild(ctx.icon('check'));
        li.appendChild(el('span', null, f));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      if (t.sold) {
        var wl = b('ev-alt', null, 'wait', function () {
          if (S.wait) ctx.set({ wait: false });
          else
            toast('wait', null, function (s) {
              s.wait = true;
            });
        });
        wl.setAttribute('aria-pressed', String(S.wait));
        if (S.wait) wl.appendChild(ctx.icon('check'));
        wl.appendChild(el('span', null, S.wait ? K.waiting : K.waitlist));
        card.appendChild(wl);
      } else {
        if (q >= MAX) atMax = true;
        var stp = el('div', 'ev-stepper');
        stp.setAttribute('role', 'group');
        stp.setAttribute('aria-label', fill(K.count, { tier: tx[0] }));
        var less = b(null, '−', 'less-' + i, function () {
          setQty(i, -1);
        });
        less.setAttribute('aria-label', fill(K.less, { tier: tx[0] }));
        less.disabled = q <= 0;
        stp.appendChild(less);
        var out = el('output', null, num(q));
        out.setAttribute('aria-live', 'polite');
        out.setAttribute('data-qty', String(i));
        stp.appendChild(out);
        var more = b(null, '+', 'more-' + i, function () {
          setQty(i, 1);
        });
        more.setAttribute('aria-label', fill(K.more, { tier: tx[0] }));
        more.disabled = q >= MAX;
        stp.appendChild(more);
        card.appendChild(stp);
      }
      tiers.appendChild(card);
    });
    tkSec.appendChild(tiers);
    if (atMax) tkSec.appendChild(el('p', 'ev-note', fill(K.max, { n: num(MAX) })));
    var count = S.qty.reduce(function (x, y) {
      return x + y;
    }, 0);
    var order = el('div', 'ev-order');
    // Once tickets are chosen the order stays at the bottom of the window (when the window has room for it).
    order.setAttribute('data-sticky', String(count > 0 && ctx.view >= 480));
    var info = el('div', 'ev-order-info');
    info.appendChild(el('strong', null, K.order));
    if (!count) info.appendChild(el('span', null, K.none));
    else
      info.appendChild(
        el(
          'span',
          null,
          S.qty
            .map(function (q, i) {
              return q ? fill(K.items, { n: num(q), tier: K.tiers[i][0] }) : '';
            })
            .filter(Boolean)
            .join(comma)
        )
      );
    order.appendChild(info);
    var oend = el('div', 'ev-order-end');
    var otot = el('div', 'ev-order-total');
    otot.appendChild(el('span', null, K.total));
    var sumNode = money(totals().sub, 'strong');
    sumNode.setAttribute('data-sum', 'order');
    otot.appendChild(sumNode);
    oend.appendChild(otot);
    var go = recipe(K.checkout, 'checkout', function (ev) {
      if (!count) return;
      opening(ev, function (s) {
        var list = ticketList(s.qty);
        if (s.co.phase === 'done') s.co = freshCheckout();
        var people = s.co.people.slice(0, list.length);
        while (people.length < list.length) people.push({ name: '', email: '' });
        s.co.people = people;
        s.co.errors = list.map(function () {
          return [false, false];
        });
        s.co.phase = 'form';
        s.dialog = 'checkout';
      });
    });
    go.disabled = !count;
    oend.appendChild(go);
    order.appendChild(oend);
    tkSec.appendChild(order);
    main.appendChild(tkSec);

    // ---------- The venue ----------
    var vnSec = section(3, 'venue');
    vnSec.appendChild(titled(head(V.kicker, V.title), 'venue'));
    var venue = el('div', 'ev-venue');
    var map = el('div', 'ev-map');
    var M = V.map;
    var sv = svg('svg', { viewBox: '0 0 400 240', role: 'img', 'aria-label': M.label });
    sv.appendChild(svg('rect', { x: 0, y: 0, width: 400, height: 240 }, 'ev-m-land'));
    sv.appendChild(svg('path', { d: 'M0 172C52 160 96 196 146 186V240H0Z' }, 'ev-m-park'));
    [
      [12, 12, 62, 58],
      [84, 12, 60, 58],
      [12, 100, 132, 54],
      [176, 12, 96, 58],
      [288, 12, 100, 58],
      [300, 100, 88, 46],
      [176, 176, 96, 52]
    ].forEach(function (r) {
      sv.appendChild(svg('rect', { x: r[0], y: r[1], width: r[2], height: r[3], rx: 3 }, 'ev-m-block'));
    });
    sv.appendChild(svg('rect', { x: 300, y: 176, width: 88, height: 52, rx: 3 }, 'ev-m-lot'));
    var pText = svg('text', { x: 344, y: 207, 'text-anchor': 'middle' }, 'ev-m-p');
    pText.textContent = 'P';
    sv.appendChild(pText);
    var lotText = svg('text', { x: 344, y: 222, 'text-anchor': 'middle' }, 'ev-m-text');
    lotText.textContent = M.parking;
    sv.appendChild(lotText);
    sv.appendChild(svg('rect', { x: 176, y: 100, width: 96, height: 46, rx: 4 }, 'ev-m-here'));
    var roads = 'M160 0V240M0 85H400';
    var streets = 'M286 85V240M160 161H400M78 85V0';
    sv.appendChild(svg('path', { d: roads }, 'ev-m-edge'));
    sv.appendChild(svg('path', { d: roads }, 'ev-m-road'));
    sv.appendChild(svg('path', { d: streets }, 'ev-m-street'));
    sv.appendChild(svg('path', { d: 'M148 0V240' }, 'ev-m-metro'));
    sv.appendChild(svg('circle', { cx: 148, cy: 128, r: 6 }, 'ev-m-station'));
    var stText = svg('text', { x: 104, y: 131, 'text-anchor': 'middle' }, 'ev-m-text');
    stText.textContent = M.metro;
    sv.appendChild(stText);
    var parkText = svg('text', { x: 58, y: 214, 'text-anchor': 'middle' }, 'ev-m-text');
    parkText.textContent = M.park;
    sv.appendChild(parkText);
    var r1 = svg('text', { x: 163, y: 200, 'text-anchor': 'middle', transform: 'rotate(-90 163 200)' }, 'ev-m-text');
    r1.textContent = M.roads[0];
    sv.appendChild(r1);
    var r2 = svg('text', { x: 340, y: 88, 'text-anchor': 'middle' }, 'ev-m-text');
    r2.textContent = M.roads[1];
    sv.appendChild(r2);
    sv.appendChild(svg('circle', { cx: 224, cy: 128, r: 9 }, 'ev-m-pulse'));
    sv.appendChild(
      svg('path', { d: 'M224 128C216 118 212 111 212 105A12 12 0 0 1 236 105C236 111 232 118 224 128Z' }, 'ev-m-pin')
    );
    sv.appendChild(svg('circle', { cx: 224, cy: 105, r: 4 }, 'ev-m-hole'));
    var here = svg('text', { x: 224, y: 143, 'text-anchor': 'middle' }, 'ev-m-name');
    here.textContent = M.here;
    sv.appendChild(here);
    map.appendChild(sv);
    venue.appendChild(map);

    var place = el('div', 'ev-place');
    var addr = el('div', 'ev-address');
    addr.appendChild(glyph('pin'));
    var at = el('div');
    at.appendChild(el('strong', null, V.title));
    V.address.forEach(function (l) {
      at.appendChild(el('span', null, l));
    });
    at.appendChild(el('span', null, fill(V.doors, { time: num(8) + ':' + two(0) })));
    addr.appendChild(at);
    place.appendChild(addr);
    var openMap = b('ev-alt', null, 'maps', function () {
      toast('maps');
    });
    openMap.appendChild(glyph('link'));
    openMap.appendChild(el('span', null, V.open));
    openMap.classList.add('ev-start');
    place.appendChild(openMap);
    var ways = el('div', 'ev-ways');
    var wh = el('strong', null, V.ways);
    wh.id = 'ev-ways';
    ways.appendChild(wh);
    var seg = el('div', 'ev-seg');
    seg.setAttribute('role', 'tablist');
    seg.setAttribute('aria-labelledby', 'ev-ways');
    ['train', 'car', 'plane'].forEach(function (g, i) {
      var w = b(null, null, 'way-' + i, function () {
        ctx.set({ way: i });
      });
      w.setAttribute('role', 'tab');
      w.id = 'ev-way-' + i;
      w.setAttribute('aria-selected', String(S.way === i));
      w.setAttribute('aria-controls', 'ev-way-pane');
      w.tabIndex = S.way === i ? 0 : -1;
      w.appendChild(glyph(g));
      w.appendChild(el('span', null, V.tabs[i]));
      w.addEventListener('keydown', function (e) {
        rove(e, 3, i, function (to, shadow) {
          ctx.set({ way: to });
          focusKey(shadow, 'way-' + to);
        });
      });
      seg.appendChild(w);
    });
    ways.appendChild(seg);
    var pane = el('div', 'ev-pane');
    pane.id = 'ev-way-pane';
    pane.setAttribute('role', 'tabpanel');
    pane.setAttribute('aria-labelledby', 'ev-way-' + S.way);
    var P = V.panes[S.way];
    if (changed('way')) pane.setAttribute('data-enter', 'true');
    pane.appendChild(el('strong', null, P[0]));
    pane.appendChild(el('p', null, P[1]));
    var wt2 = tag(null, 'accent');
    wt2.appendChild(ctx.icon('clock'));
    wt2.appendChild(document.createTextNode(fill(P[2], { n: num(P[3]) })));
    pane.appendChild(wt2);
    ways.appendChild(pane);
    place.appendChild(ways);
    venue.appendChild(place);
    vnSec.appendChild(venue);
    main.appendChild(vnSec);

    // ---------- Questions ----------
    var fqSec = section(4, 'faq');
    var fh = el('div', 'ev-head');
    var fh2 = el('h2', null, T.faqTitle);
    fh2.id = 'ev-h-faq';
    fh.appendChild(fh2);
    fqSec.appendChild(fh);
    // The questions are the identity's ready section, inside the page's own section (its anchor and reveal).
    var qs = ctx.section('faq', {
      id: 'faq-list',
      reveal: 'none',
      items: T.faq,
      open: S.faq,
      onToggle: function (i) {
        ctx.set(function (s) {
          s.faq = s.faq.slice();
          s.faq[i] = !s.faq[i];
        });
      }
    });
    fqSec.appendChild(qs);
    main.appendChild(fqSec);

    // ---------- The newsletter ----------
    var N = T.news;
    var news = reveal(el('section', 'ev-news'), 'news');
    news.setAttribute('aria-labelledby', 'ev-h-news');
    var nbg = el('div', 'ev-bg');
    nbg.setAttribute('aria-hidden', 'true');
    nbg.appendChild(el('span', 'ev-grid'));
    news.appendChild(nbg);
    var nh = el('h2', null, N.title);
    nh.id = 'ev-h-news';
    news.appendChild(nh);
    news.appendChild(el('p', null, N.lead));
    var sub = el('div', 'ev-subscribe');
    var nl = el('label', 'ev-hide', N.label);
    nl.setAttribute('for', 'ev-news-email');
    sub.appendChild(nl);
    var email = el('input', 'ev-input');
    email.id = 'ev-news-email';
    email.type = 'email';
    email.dir = 'ltr';
    email.placeholder = N.placeholder;
    email.setAttribute('autocomplete', 'email');
    email.value = S.news.email;
    key(email, 'news-email');
    if (S.news.status === 'empty' || S.news.status === 'invalid') {
      email.setAttribute('aria-invalid', 'true');
      email.setAttribute('aria-describedby', 'ev-news-msg');
    }
    function subscribe() {
      var v = email.value.trim();
      ctx.set(function (s) {
        s.news = { email: v, status: !v ? 'empty' : EMAIL.test(v) ? 'done' : 'invalid' };
      });
    }
    email.addEventListener('input', function () {
      ctx.keep(function (s) {
        s.news.email = email.value;
      });
    });
    email.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') subscribe();
    });
    sub.appendChild(email);
    sub.appendChild(inverse(recipe(N.button, 'news-send', subscribe)));
    news.appendChild(sub);
    if (S.news.status) {
      var msg = el('span', 'ev-msg');
      msg.id = 'ev-news-msg';
      msg.setAttribute('role', S.news.status === 'done' ? 'status' : 'alert');
      msg.setAttribute('data-tone', S.news.status === 'done' ? 'success' : 'danger');
      msg.appendChild(ctx.icon(S.news.status === 'done' ? 'check' : 'close'));
      msg.appendChild(el('span', null, N[S.news.status]));
      news.appendChild(msg);
    }
    main.appendChild(news);

    // ---------- The footer ----------
    // The identity's footer: the event's links go to their sections; the others are sample links.
    main.appendChild(
      ctx.footer({
        brand: brand(),
        about: T.about,
        columns: T.columns.map(function (c, ci) {
          return {
            title: c[0],
            links: c[1].map(function (x, xi) {
              return {
                id: xi,
                label: x,
                onClick: function (ev) {
                  if (ci === 0) goTo(xi, ev);
                  else toast('link', { c: ci, x: xi });
                }
              };
            })
          };
        }),
        rights: ctx.brand + ' · ' + T.rights,
        legal: [],
        bottom: [ctx.langSwitch()],
        toTop: {
          label: T.top,
          k: 'up',
          onClick: function () {
            hold = Date.now() + 1200;
            ctx.set({ nav: -1 });
            ctx.reveal(0);
          }
        }
      })
    );
    page.appendChild(main);

    // ---------- The layer: the drawer, the dialogs, the toast ----------
    var entering = changed('dialog') || changed('drawer');
    function overlay(kind) {
      var o = el('div', 'ev-overlay');
      o.setAttribute('data-kind', kind);
      if (entering) o.setAttribute('data-enter', 'true');
      o.addEventListener('click', function (e) {
        if (e.target === o && !(S.dialog === 'checkout' && S.co.phase === 'paying')) closing(o.getRootNode());
      });
      return o;
    }
    function dialogBox(cls, title, name, closeLabel) {
      var d = el('div', cls);
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'ev-dlg-' + name);
      if (entering) d.setAttribute('data-enter', 'true');
      var hd = el('div', 'ev-dialog-head');
      var h = el('h2', null, title);
      h.id = 'ev-dlg-' + name;
      hd.appendChild(h);
      var x = iconKey('ev-close', 'close', closeLabel, 'close-' + name, function (ev) {
        closing(rootOf(ev));
      });
      hd.appendChild(x);
      d.appendChild(hd);
      return d;
    }

    if (S.dialog === 'speaker') {
      var Pf = T.profile;
      var si = S.speaker;
      var sp = T.speakers.list[si];
      var so = overlay('dialog');
      var sd = dialogBox('ev-dialog', sp[0], 'speaker', Pf.close);
      sd.setAttribute('data-size', 'wide');
      sd.querySelector('.ev-close').setAttribute('data-first', 'true');
      var sb = el('div', 'ev-dialog-body');
      sb.setAttribute('data-scroll', 'speaker');
      var prof = el('div', 'ev-profile');
      prof.appendChild(photo(si));
      var pinfo = el('div');
      pinfo.appendChild(el('strong', null, sp[1]));
      var handle = el('span');
      handle.appendChild(el('bdi', null, '@' + sp[4]));
      pinfo.appendChild(handle);
      pinfo.appendChild(trackTag(SPEAKERS[si]));
      prof.appendChild(pinfo);
      sb.appendChild(prof);
      sb.appendChild(el('p', 'ev-bio', sp[2]));
      sb.appendChild(el('h3', null, Pf.talks));
      var talks = el('ul', 'ev-talks');
      [0, 1].forEach(function (d) {
        AGENDA[d].forEach(function (a, i) {
          if (a[2] !== si) return;
          var id = d + '-' + i;
          var li = el('li', 'ev-talk');
          var tinfo = el('div');
          tinfo.appendChild(el('strong', null, A.sessions[d][i][0]));
          var when = el('span', null, A.days[d] + ' · ');
          var tm = el('bdi', null, clock(a[0]));
          when.appendChild(tm);
          when.appendChild(document.createTextNode(' · ' + A.rooms[a[4]]));
          tinfo.appendChild(when);
          li.appendChild(tinfo);
          var on = starred(id);
          var star = b('ev-star', null, 'sp-star-' + id, function (ev) {
            toggleStar(id, ev);
          });
          star.setAttribute('aria-pressed', String(on));
          star.setAttribute('aria-label', fill(A.star[on ? 1 : 0], { title: A.sessions[d][i][0] }));
          star.appendChild(glyph('star'));
          li.appendChild(star);
          talks.appendChild(li);
        });
      });
      sb.appendChild(talks);
      sb.appendChild(el('h3', null, Pf.social));
      var socials = el('div', 'ev-socials');
      Pf.networks.forEach(function (net, i) {
        var s = b(null, null, 'social-' + i, function () {
          toast('social', { s: si, n: i });
        });
        s.appendChild(glyph('link'));
        s.appendChild(el('span', null, net));
        socials.appendChild(s);
      });
      sb.appendChild(socials);
      var pager = el('div', 'ev-pager');
      var list8 = SPEAKERS.length;
      function moveSpeaker(dd) {
        ctx.set(function (s) {
          s.speaker = (s.speaker + dd + list8) % list8;
        });
      }
      pager.appendChild(
        iconKey('ev-round ev-back', 'arrow', Pf.prev, 'sp-prev', function () {
          moveSpeaker(-1);
        })
      );
      pager.appendChild(el('span', null, fill(Pf.of, { n: num(si + 1), total: num(list8) })));
      pager.appendChild(
        iconKey('ev-round', 'arrow', Pf.next, 'sp-next', function () {
          moveSpeaker(1);
        })
      );
      sb.appendChild(pager);
      sd.appendChild(sb);
      so.appendChild(sd);
      ctx.layer.appendChild(so);
    }

    if (S.dialog === 'checkout') {
      var co = S.co;
      var tl = ticketList(S.qty);
      var tot = totals();
      var cov = overlay('dialog');
      var cd2 = dialogBox('ev-dialog', C.title, 'checkout', C.close);
      cd2.setAttribute('data-size', 'wide');
      var cb = el('div', 'ev-dialog-body');
      // The tickets start at the top, not where the form was scrolled to.
      cb.setAttribute('data-scroll', co.phase === 'done' ? 'tickets' : 'checkout');
      if (co.phase === 'done') {
        var at2 = Math.min(co.at, tl.length - 1);
        var person = co.people[at2] || { name: '', email: '' };
        var done = el('div', 'ev-done');
        done.setAttribute('role', 'status');
        done.appendChild(ctx.icon('check'));
        var dh3 = el('h3', null, C.doneTitle);
        dh3.tabIndex = -1;
        key(dh3, 'co-done');
        dh3.setAttribute('data-first', 'true');
        done.appendChild(dh3);
        var dp = el('p');
        var parts2 = C.doneText.split('{email}');
        dp.appendChild(document.createTextNode(parts2[0]));
        dp.appendChild(el('bdi', null, (co.people[0] || person).email.trim()));
        dp.appendChild(document.createTextNode(parts2[1] || ''));
        done.appendChild(dp);
        cb.appendChild(done);
        var pass = el('div', 'ev-pass');
        pass.setAttribute('data-ticket', String(at2));
        if (prev && prev.co !== co.phase) pass.setAttribute('data-enter', 'true');
        var pinfo2 = el('div', 'ev-pass-info');
        var pbrand = el('div', 'ev-pass-brand');
        pbrand.appendChild(el('strong', null, ctx.brand));
        pbrand.appendChild(el('span', null, T.edition + ' · ' + T.city));
        pinfo2.appendChild(pbrand);
        pinfo2.appendChild(el('div', 'ev-pass-name', person.name.trim()));
        var dl = el('dl');
        var code = 'EV-' + String(year % 100) + '-' + co.order + '-' + (at2 + 1);
        [
          [C.tier, K.tiers[tl[at2]][0]],
          [C.date, whenText],
          [C.gate, fill(C.gateName, { n: num(tl[at2] + 1) })],
          [C.orderNo, code]
        ].forEach(function (row, ri) {
          var dv = el('div');
          dv.appendChild(el('dt', null, row[0]));
          var dd = el('dd', null, row[1]);
          if (ri === 3) dd.dir = 'ltr';
          dv.appendChild(dd);
          dl.appendChild(dv);
        });
        pinfo2.appendChild(dl);
        pass.appendChild(pinfo2);
        var qr = el('div', 'ev-qr');
        var qs2 = svg('svg', {
          viewBox: '0 0 25 25',
          role: 'img',
          'aria-label': fill(C.qr, { n: num(at2 + 1) }),
          'shape-rendering': 'crispEdges'
        });
        qs2.appendChild(svg('path', { d: qrPath(code + person.name), fill: 'currentColor' }));
        qr.appendChild(qs2);
        pass.appendChild(qr);
        cb.appendChild(pass);
        if (tl.length > 1) {
          var tp = el('div', 'ev-pager');
          tp.appendChild(
            iconKey('ev-round ev-back', 'arrow', C.prev, 'co-prev', function () {
              ctx.set(function (s) {
                s.co.at = (s.co.at - 1 + tl.length) % tl.length;
              });
            })
          );
          var ofT = el('span', null, fill(C.of, { n: num(at2 + 1), total: num(tl.length) }));
          ofT.setAttribute('aria-live', 'polite');
          tp.appendChild(ofT);
          tp.appendChild(
            iconKey('ev-round', 'arrow', C.next, 'co-next', function () {
              ctx.set(function (s) {
                s.co.at = (s.co.at + 1) % tl.length;
              });
            })
          );
          cb.appendChild(tp);
        }
        var dk = el('div', 'ev-done-keys');
        var wal = b('ev-alt', null, 'co-wallet', function () {
          toast('wallet');
        });
        wal.appendChild(glyph('wallet'));
        wal.appendChild(el('span', null, C.wallet));
        dk.appendChild(wal);
        dk.appendChild(
          recipe(C.finish, 'co-finish', function (ev) {
            closing(rootOf(ev));
          })
        );
        cb.appendChild(dk);
      } else {
        var busy = co.phase === 'paying';
        // The order and its total.
        var lines = el('div', 'ev-lines');
        lines.setAttribute('aria-label', C.summary);
        lines.setAttribute('role', 'group');
        S.qty.forEach(function (q, i) {
          if (!q) return;
          var ln = el('div', 'ev-line');
          ln.appendChild(el('span', null, fill(K.items, { n: num(q), tier: K.tiers[i][0] })));
          ln.appendChild(money(q * TIERS[i].price));
          lines.appendChild(ln);
        });
        var subl = el('div', 'ev-line');
        subl.appendChild(el('span', null, C.subtotal));
        subl.appendChild(money(tot.sub));
        lines.appendChild(subl);
        if (tot.off) {
          var offl = el('div', 'ev-line');
          offl.setAttribute('data-tone', 'success');
          offl.appendChild(el('span', null, C.discount + ' (' + co.code + ')'));
          offl.appendChild(money(-tot.off));
          lines.appendChild(offl);
        }
        var totl = el('div', 'ev-line');
        totl.setAttribute('data-total', 'true');
        totl.appendChild(el('span', null, C.total));
        var totv = money(tot.total);
        totv.setAttribute('data-sum', 'checkout');
        totv.setAttribute('aria-live', 'polite');
        totl.appendChild(totv);
        lines.appendChild(totl);
        cb.appendChild(lines);
        // Who comes: a name and an email for each ticket.
        tl.forEach(function (t, i) {
          var fs = el('fieldset', 'ev-person');
          fs.appendChild(el('legend', null, fill(C.ticket, { n: num(i + 1), tier: K.tiers[t][0] })));
          [
            ['name', C.name, 'text', 'name'],
            ['email', C.email, 'email', 'email']
          ].forEach(function (f, fi) {
            var box = el('div', 'ev-field');
            var fid = 'ev-co-' + f[0] + '-' + i;
            var l = el('label', null, f[1]);
            l.setAttribute('for', fid);
            box.appendChild(l);
            var inp = el('input', 'ev-input');
            inp.id = fid;
            inp.type = f[2];
            inp.setAttribute('autocomplete', f[3]);
            if (f[0] === 'email') inp.dir = 'ltr';
            inp.value = (co.people[i] && co.people[i][f[0]]) || '';
            inp.disabled = busy;
            key(inp, 'co-' + f[0] + '-' + i);
            if (i === 0 && fi === 0) inp.setAttribute('data-first', 'true');
            inp.addEventListener('input', function () {
              ctx.keep(function (s) {
                s.co.people[i][f[0]] = inp.value;
                // Typing takes the field's message away (without a redraw, so the caret stays).
                if (s.co.errors[i] && s.co.errors[i][fi]) {
                  s.co.errors[i][fi] = false;
                  inp.removeAttribute('aria-invalid');
                  inp.removeAttribute('aria-describedby');
                  var m = inp.parentNode && inp.parentNode.querySelector('.ev-msg');
                  if (m) m.remove();
                }
              });
            });
            inp.addEventListener('keydown', function (e) {
              if (e.key === 'Enter') pay(e);
            });
            box.appendChild(inp);
            if (co.errors[i] && co.errors[i][fi]) {
              inp.setAttribute('aria-invalid', 'true');
              inp.setAttribute('aria-describedby', fid + '-err');
              var err = el('span', 'ev-msg', C.errors[fi]);
              err.id = fid + '-err';
              err.setAttribute('data-tone', 'danger');
              box.appendChild(err);
            }
            fs.appendChild(box);
          });
          cb.appendChild(fs);
        });
        // The promo code.
        var pf = el('div', 'ev-field');
        var pl = el('label', null, C.promo);
        pl.setAttribute('for', 'ev-co-promo');
        pf.appendChild(pl);
        var prow = el('div', 'ev-promo');
        var pin = el('input', 'ev-input');
        pin.id = 'ev-co-promo';
        pin.dir = 'ltr';
        pin.setAttribute('autocomplete', 'off');
        pin.value = co.promo;
        pin.disabled = busy || !!co.code;
        key(pin, 'co-promo');
        pin.setAttribute('aria-describedby', 'ev-co-promo-msg');
        if (co.promoMsg === 'bad' || co.promoMsg === 'empty') pin.setAttribute('aria-invalid', 'true');
        function applyPromo() {
          var v = (pin.value || '').trim().toUpperCase();
          ctx.set(function (s) {
            s.co.promo = v;
            if (!v) {
              s.co.code = null;
              s.co.promoMsg = 'empty';
            } else if (v === PROMO) {
              s.co.code = PROMO;
              s.co.promoMsg = 'ok';
            } else {
              s.co.code = null;
              s.co.promoMsg = 'bad';
            }
          });
        }
        pin.addEventListener('input', function () {
          ctx.keep(function (s) {
            s.co.promo = pin.value;
          });
        });
        pin.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') applyPromo();
        });
        prow.appendChild(pin);
        if (co.code)
          prow.appendChild(
            b('ev-alt', C.remove, 'co-remove', function (ev) {
              var shadow = rootOf(ev);
              ctx.set(function (s) {
                s.co.code = null;
                s.co.promo = '';
                s.co.promoMsg = null;
              });
              focusKey(shadow, 'co-promo');
            })
          );
        else {
          var ap = b('ev-alt', C.apply, 'co-apply', applyPromo);
          ap.disabled = busy;
          prow.appendChild(ap);
        }
        pf.appendChild(prow);
        var pm = el('span', co.promoMsg ? 'ev-msg' : 'ev-hint');
        pm.id = 'ev-co-promo-msg';
        if (co.promoMsg === 'ok') {
          pm.setAttribute('data-tone', 'success');
          pm.setAttribute('role', 'status');
          pm.appendChild(ctx.icon('check'));
          pm.appendChild(
            el('span', null, fill(C.promoOk, { pct: num(PROMO_OFF, { style: 'percent' }), code: co.code }))
          );
        } else if (co.promoMsg) {
          pm.setAttribute('data-tone', 'danger');
          pm.setAttribute('role', 'alert');
          pm.appendChild(el('span', null, co.promoMsg === 'bad' ? C.promoBad : C.promoEmpty));
        } else pm.textContent = C.hint;
        pf.appendChild(pm);
        cb.appendChild(pf);
        // How to pay.
        var mf = el('div', 'ev-field');
        var ml2 = el('span', 'ev-label', C.method);
        ml2.id = 'ev-co-method';
        mf.appendChild(ml2);
        var methods = el('div', 'ev-methods');
        methods.setAttribute('role', 'group');
        methods.setAttribute('aria-labelledby', 'ev-co-method');
        C.methods.forEach(function (m, i) {
          var mb = b(null, m, 'co-method-' + i, function () {
            ctx.set(function (s) {
              s.co.method = i;
            });
          });
          mb.setAttribute('aria-pressed', String(co.method === i));
          mb.disabled = busy;
          methods.appendChild(mb);
        });
        mf.appendChild(methods);
        cb.appendChild(mf);
        if (busy) {
          var wait = el('div', 'ev-sending');
          wait.setAttribute('role', 'status');
          wait.tabIndex = -1;
          key(wait, 'co-pay');
          wait.appendChild(el('span', 'ev-spinner'));
          wait.appendChild(el('span', null, C.paying));
          cb.appendChild(wait);
        } else {
          cb.appendChild(recipe(fill(C.pay, { total: ctx.moneyText(tot.total) }), 'co-pay', pay));
        }
        cb.appendChild(el('p', null, C.secure));
      }
      cd2.appendChild(cb);
      cov.appendChild(cd2);
      ctx.layer.appendChild(cov);
    }
    function pay(ev) {
      var shadow = rootOf(ev);
      var errs = S.co.people.map(function (p) {
        return [!p.name.trim(), !EMAIL.test(p.email.trim())];
      });
      var firstBad = null;
      errs.some(function (e, i) {
        if (e[0]) firstBad = 'co-name-' + i;
        else if (e[1]) firstBad = 'co-email-' + i;
        return !!firstBad;
      });
      if (firstBad) {
        ctx.set(function (s) {
          s.co.errors = errs;
        });
        focusKey(shadow, firstBad, true);
        return;
      }
      ctx.set(function (s) {
        s.co.errors = errs;
        s.co.phase = 'paying';
        s.co.order = 10000 + (Date.now() % 90000);
        s.co.at = 0;
      });
      focusKey(shadow, 'co-pay');
      ctx.later(1100, function (s) {
        if (s.co.phase === 'paying') s.co.phase = 'done';
      });
      // When the tickets show, the focus goes to their heading.
      setTimeout(function () {
        focusKey(shadow, 'co-done');
      }, 1120);
    }

    function toastText(t) {
      var a = t[1] || {};
      if (t[0] === 'cal') return fill(T.calendar.done, { cal: T.calendar.options[a.i] });
      if (t[0] === 'social')
        return fill(T.profile.opening, { name: T.speakers.list[a.s][0], net: T.profile.networks[a.n] });
      if (t[0] === 'link') return fill(T.linkOpening, { name: T.columns[a.c][1][a.x] });
      return (
        { added: A.added, removed: A.removed, wait: K.waitDone, maps: V.opening, wallet: C.walletDone }[t[0]] || ''
      );
    }
    var bottom = el('div', 'ev-bottom');
    // The site extras the identity chooses: the WhatsApp key, back to the top, and «Get tickets» in a bar on a phone.
    ctx.whatsapp();
    ctx.toTop({
      onClick: function () {
        hold = Date.now() + 1200;
        ctx.set({ nav: -1 });
        ctx.reveal(0);
      }
    });
    ctx.stickyCta(T.tickets, {
      onClick: function (ev) {
        goTo(2, ev);
      }
    });
    if (S.toast) {
      var tt = el('div', 'ev-toast');
      tt.setAttribute('role', 'status');
      tt.appendChild(ctx.icon('check'));
      tt.appendChild(el('span', null, toastText(S.toast)));
      bottom.appendChild(tt);
    }
    if (bottom.firstChild) ctx.layer.appendChild(bottom);

    // Esc closes what is open on top (and tells the engine it was used); Tab stays inside an open dialog.
    function keys(e) {
      if (e.key === 'Escape' && (S.drawer || S.dialog)) {
        e.preventDefault();
        if (S.dialog === 'checkout' && S.co.phase === 'paying') return;
        closing(e.currentTarget.getRootNode());
        return;
      }
      if (e.key !== 'Tab') return;
      var boxes = e.currentTarget.querySelectorAll('[role="dialog"]');
      var box = boxes[boxes.length - 1];
      if (!box) return;
      var all = Array.prototype.filter.call(
        box.querySelectorAll('button, input, select, textarea, [tabindex="0"]'),
        function (n) {
          return !n.disabled;
        }
      );
      if (!all.length) return;
      var active = e.currentTarget.getRootNode().activeElement;
      if (e.shiftKey && active === all[0]) {
        e.preventDefault();
        all[all.length - 1].focus();
      } else if (!e.shiftKey && active === all[all.length - 1]) {
        e.preventDefault();
        all[0].focus();
      }
    }
    ctx.layer.addEventListener('keydown', keys);
    // The calendar menu: Esc closes it, and so does a click anywhere else.
    page.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && S.menu) {
        e.preventDefault();
        var shadow = e.currentTarget.getRootNode();
        ctx.set({ menu: false });
        focusKey(shadow, 'cal');
      }
    });
    page.addEventListener('click', function (e) {
      if (S.menu && !(e.target.closest && e.target.closest('.ev-cal'))) ctx.set({ menu: false });
    });

    // ---------- What moves: only where the example can be used and motion is welcome ----------
    if (ctx.live) {
      if (watch) {
        // The header marks the section that fills most of the window.
        var heights = {};
        var waiting = null;
        var markBest = function () {
          waiting = null;
          if (!page.isConnected) return;
          // Just after a header link: the window is still scrolling there; look again when it has arrived.
          if (Date.now() < hold) {
            waiting = setTimeout(markBest, hold - Date.now() + 30);
            return;
          }
          var best = -1;
          var most = 0;
          Object.keys(heights).forEach(function (k) {
            if (heights[k] > most) {
              most = heights[k];
              best = Number(k);
            }
          });
          if (best === S.nav) return;
          ctx.keep({ nav: best });
          Array.prototype.forEach.call(page.querySelectorAll('[data-nav]'), function (n) {
            if (Number(n.getAttribute('data-nav')) === best) n.setAttribute('aria-current', 'true');
            else n.removeAttribute('aria-current');
          });
        };
        var spy = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (en) {
              heights[en.target.getAttribute('data-spy')] = en.isIntersecting ? en.intersectionRect.height : 0;
            });
            if (!waiting) markBest();
          },
          { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] }
        );
        spied.forEach(function (n) {
          spy.observe(n);
        });
        watchers.push(spy);
      }
      if (motion && toReveal.length) {
        var seer = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (en) {
              if (!en.isIntersecting) return;
              var name = en.target.getAttribute('data-reveal');
              en.target.setAttribute('data-in', 'true');
              seer.unobserve(en.target);
              ctx.keep(function (s) {
                s.seen[name] = true;
              });
            });
          },
          { rootMargin: '0px 0px -8% 0px' }
        );
        toReveal.forEach(function (n) {
          seer.observe(n);
        });
        watchers.push(seer);
      }
      if (motion && !S.counted) {
        // The numbers count up the first time they come into view.
        var counter = new IntersectionObserver(function (entries) {
          if (
            !entries.some(function (en) {
              return en.isIntersecting;
            })
          )
            return;
          counter.disconnect();
          ctx.keep({ counted: true });
          var t0 = performance.now();
          var frame = function (t) {
            var p = Math.min(1, (t - t0) / H.web.countTime(ctx, 1400));
            var e = 1 - Math.pow(1 - p, 3);
            if (!stats.isConnected) return;
            counters.forEach(function (c) {
              c[0].textContent = statText(Math.round(c[1] * e), c[2]);
            });
            if (p < 1) window.requestAnimationFrame(frame);
          };
          window.requestAnimationFrame(frame);
        });
        counter.observe(stats);
        watchers.push(counter);
      }
      if (track && copy1) {
        // The partners' line moves by its own width, then starts again where it began (seamless).
        var tr = track;
        var first = copy1;
        window.requestAnimationFrame(function () {
          if (!tr.isConnected) return;
          var r = document.createRange();
          r.selectNodeContents(first);
          var w = r.getBoundingClientRect().width;
          if (!w) return;
          var dur = w * 30;
          var a = tr.animate([{ textIndent: '0px' }, { textIndent: -w + 'px' }], {
            duration: dur,
            iterations: Infinity
          });
          if (!mq.t0) mq.t0 = performance.now();
          if (S.paused) {
            a.currentTime = mq.at % dur;
            a.pause();
          } else a.currentTime = (performance.now() - mq.t0) % dur;
          tr.ev = a;
          tr.addEventListener('mouseenter', function () {
            if (!S.paused) a.pause();
          });
          tr.addEventListener('mouseleave', function () {
            if (S.paused) return;
            mq.t0 = performance.now() - (a.currentTime || 0);
            a.play();
          });
        });
      }
      // Opened on one screen by visit(): once this drawing is on screen, the window scrolls to that screen's section.
      if (S.go) {
        var wanted = S.go;
        S.go = null;
        hold = Date.now() + 1200;
        Promise.resolve().then(function () {
          if (page.isConnected) ctx.reveal(wanted === 'top' ? 0 : '[data-anchor="' + wanted + '"]');
        });
      }
      last = JSON.parse(
        JSON.stringify({
          track: S.track,
          day: S.day,
          agTrack: S.agTrack,
          open: S.open,
          mine: S.mine,
          menu: S.menu,
          dialog: S.dialog,
          drawer: S.drawer,
          way: S.way,
          faq: S.faq,
          co: S.co.phase
        })
      );
    }

    return page;
  }

  // Opens the conference on one screen of the events blueprint (catalog plan, phase 2: the «Screens» panel). What is
  // open on top closes; the agenda gets two starred sessions and an open abstract, the tickets two chosen tickets, the
  // booking its form, and the tickets once booked two sample holders; the window then scrolls to the screen's section.
  // opts: { lang: 'ar' | 'en' }.
  var SCREENS = ['eventPage', 'agenda', 'speakers', 'tickets', 'checkout', 'ticket'];
  var HOLDERS = {
    ar: [
      ['سارة القحطاني', 'sara@example.com'],
      ['محمد العتيبي', 'mohammed@example.com']
    ],
    en: [
      ['Sara Alqahtani', 'sara@example.com'],
      ['Mohammed Alotaibi', 'mohammed@example.com']
    ]
  };
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    var lang = opts && opts.lang === 'en' ? 'en' : 'ar';
    function sample() {
      if (!ticketList(s.qty).length) s.qty = [0, 2, 0];
    }
    function booking(filled) {
      var list = ticketList(s.qty);
      s.co = freshCheckout();
      s.co.people = list.map(function (t, i) {
        var h = HOLDERS[lang][i % 2];
        return filled ? { name: h[0], email: h[1] } : { name: '', email: '' };
      });
      s.co.errors = list.map(function () {
        return [false, false];
      });
      s.dialog = 'checkout';
    }
    s.drawer = false;
    s.menu = false;
    s.dialog = null;
    s.opener = null;
    s.toast = null;
    // A booking that was paid (or being paid) is over, as when its dialog closes: the order starts empty again.
    if (s.co.phase !== 'form') {
      s.qty = [0, 0, 0];
      s.co = freshCheckout();
    }
    if (screen === 'eventPage') {
      s.nav = -1;
      s.go = 'top';
    } else if (screen === 'agenda') {
      s.nav = 1;
      s.go = 'agenda';
      s.day = 0;
      s.agTrack = -1;
      if (!s.mine.length) s.mine = ['0-1', '0-2'];
      s.open = '0-2';
    } else if (screen === 'speakers') {
      s.nav = 0;
      s.go = 'speakers';
      s.track = -1;
      s.speaker = 0;
      s.dialog = 'speaker';
    } else {
      s.nav = 2;
      s.go = 'tickets';
      sample();
      if (screen === 'checkout') booking(false);
      else {
        booking(true);
        s.co.phase = 'done';
        s.co.order = 48213;
        s.co.at = 0;
      }
    }
    return true;
  }

  H.scenes.event = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);

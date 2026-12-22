/*
 * Preview scene: a company website with several pages (owner's request, 2026-11-30: «as if it were a real
 * experience, with most of what a website has»). Browser: window.Hawiya.scenes.site.
 *
 * An engineering and architecture office. The header switches real pages (each shown from its top): Home (hero,
 * services, a projects gallery whose chips filter it, latest news, partners, a call to action), About (story,
 * mission, vision and values, numbers, the team, a timeline), Services (tabs with each service's details, the way of
 * working, «request a quote» opening Contact with that service chosen), Blog (live search, category chips, posts
 * with date, author and reading time, pages, an empty state) and an Article (path back, body with headings, a quote
 * and a list, tags, share keys, the author, related posts, comments you can add), Contact (a checked form with a
 * success view, the office's details, a drawn map, questions). A search key opens a search over pages and posts; a
 * language key switches the preview's language; a menu key opens a drawer on a narrow preview; the footer has a
 * newsletter field, links that switch pages, social keys and «back to top».
 *
 * The extra pages (add-ons batch 5, part C), reached from the footer's «Information» column, the search and the
 * newsletter: a missing page (404: what happened, the search, the pages people visit most), the search results (Enter
 * or «see all» in the search; a count, the pages and the posts, or what to try), the privacy policy (its date, the
 * contents that jump to each part and back), the newsletter's email (the kit's ctx.emailPreview: the envelope and the
 * message in the identity's colors), and in an article the link preview (ctx.shareCard: how the link looks in a chat).
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties, only
 * the identity's CSS variables; the recipes draw the main keys and the service cards. What the user did lives in
 * ctx.state (preview.js keeps it through new identities, languages and modes).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var turns = {}; // from page to page (ctx.pages): what the last drawing showed
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      nav: [
        ['home', 'الرئيسية'],
        ['about', 'من نحن'],
        ['services', 'خدماتنا'],
        ['blog', 'المدونة'],
        ['contact', 'تواصل معنا']
      ],
      menu: ['القائمة', 'إغلاق القائمة'],
      search: {
        open: 'بحث في الموقع',
        label: 'ابحث في الموقع',
        placeholder: 'ابحث عن صفحة أو مقال',
        pages: 'الصفحات',
        posts: 'المقالات',
        none: 'لا نتائج لـ «{q}». جرّب كلمة أخرى.',
        close: 'إغلاق البحث'
      },
      home: {
        kicker: 'استشارات هندسية ومعمارية منذ 2012',
        title: 'نصمم أماكن تعيش طويلًا',
        lead: 'مكتب هندسي سعودي يصمم المباني السكنية والتجارية ويدير تنفيذها، من الفكرة حتى التسليم.',
        primary: 'اطلب استشارة',
        secondary: 'شاهد أعمالنا',
        facts: [
          [14, 'سنة خبرة'],
          [180, 'مشروعًا منجزًا'],
          [9, 'مدن']
        ],
        servicesTitle: 'ماذا نقدّم',
        servicesMore: 'كل الخدمات',
        worksTitle: 'من أعمالنا',
        filters: ['الكل', 'سكني', 'تجاري', 'ضيافة'],
        works: [
          ['فلل حي الياسمين', 1, 'الرياض', 2024],
          ['برج المكاتب', 2, 'جدة', 2023],
          ['منتجع الشاطئ', 3, 'أملج', 2025],
          ['مجمع الروضة السكني', 1, 'الدمام', 2022],
          ['مركز الواحة التجاري', 2, 'الخبر', 2024],
          ['فندق المدينة', 3, 'المدينة المنورة', 2021]
        ],
        noWorks: 'لا مشاريع في هذا التصنيف بعد.',
        newsTitle: 'آخر الأخبار',
        newsMore: 'كل المقالات',
        partnersTitle: 'شركاء نجاحنا',
        partners: ['أمانة الرياض', 'روشن', 'سدير', 'نخلة', 'أفق'],
        cta: ['لديك مشروع؟', 'حدّثنا عنه، ونرد عليك خلال يوم عمل.', 'تواصل معنا']
      },
      about: {
        kicker: 'من نحن',
        title: 'مكتب صغير بأفكار كبيرة',
        story: [
          'بدأنا في الرياض عام 2012 بأربعة مهندسين وحلم واحد: مبانٍ تناسب أهلها ومناخها، وتبقى جميلة بعد عشرين عامًا.',
          'اليوم نعمل في تسع مدن، ونرافق كل مشروع بفريق واحد من أول رسم حتى تسليم المفتاح.'
        ],
        values: [
          ['رسالتنا', 'تصميم مبانٍ عملية وجميلة تحترم الإنسان والمكان.'],
          ['رؤيتنا', 'أن نكون المكتب الأول في العمارة المستدامة بالمنطقة.'],
          ['قيمنا', 'الوضوح في التكلفة، والدقة في الموعد، والصدق مع العميل.']
        ],
        numbersTitle: 'بالأرقام',
        numbers: [
          [14, 'سنة خبرة'],
          [180, 'مشروعًا'],
          [45, 'مهندسًا ومهندسة'],
          [9, 'مدن']
        ],
        teamTitle: 'فريق القيادة',
        team: [
          ['م. سلمان العتيبي', 'المؤسس والمدير التنفيذي', 'س'],
          ['م. نوف الزهراني', 'مديرة التصميم', 'ن'],
          ['م. عبدالله الغامدي', 'مدير المشاريع', 'ع'],
          ['م. لمى الحربي', 'رئيسة الاستدامة', 'ل']
        ],
        timelineTitle: 'رحلتنا',
        timeline: [
          [2012, 'التأسيس في الرياض بفريق من أربعة مهندسين.'],
          [2016, 'أول مشروع تجاري كبير: برج المكاتب في جدة.'],
          [2020, 'إتمام المشروع المئة، وافتتاح قسم التصميم الداخلي.'],
          [2025, 'مكتب جديد في جدة، وشهادة المباني الخضراء.']
        ]
      },
      services: {
        kicker: 'خدماتنا',
        title: 'من الفكرة حتى التسليم',
        lead: 'اختر خدمة لترى ما تشمله.',
        list: [
          [
            'التصميم المعماري',
            'مخططات واضحة ومجسمات قبل أي حجر.',
            'نبدأ بفهم احتياجك وميزانيتك، ثم نقدم ثلاثة مقترحات أولية تختار منها، ونطوّر المختار حتى المخططات التنفيذية.',
            ['دراسة الموقع والأنظمة', 'مجسمات ثلاثية الأبعاد', 'مخططات تنفيذية ورخص البناء']
          ],
          [
            'التصميم الداخلي',
            'مساحات مريحة تعكس ذوقك.',
            'نصمم الأثاث والإضاءة والمواد معًا، ونعرضها عليك بصور واقعية قبل الشراء، ثم نشرف على التنفيذ.',
            ['لوحات المواد والألوان', 'صور واقعية للغرف', 'قوائم شراء بالأسعار']
          ],
          [
            'إدارة المشاريع',
            'ميزانية واضحة وموعد محترم.',
            'نختار المقاولين معك، ونتابع الموقع أسبوعيًا، ونرسل لك تقريرًا مصورًا بالتقدم والتكلفة.',
            ['تقارير أسبوعية مصورة', 'مراقبة الجودة في الموقع', 'جدول زمني محدّث']
          ],
          [
            'الاستدامة',
            'مبانٍ أبرد، وفواتير أقل.',
            'ندرس الشمس والرياح والعزل، ونقترح حلولًا تخفض استهلاك الطاقة حتى 40%، ونرافقك في شهادات المباني الخضراء.',
            ['محاكاة الطاقة', 'اختيار مواد العزل', 'ملف شهادة المبنى الأخضر']
          ]
        ],
        includes: 'تشمل الخدمة',
        processTitle: 'كيف نعمل',
        process: [
          ['نسمع', 'جلسة أولى مجانية نفهم فيها فكرتك.'],
          ['نصمم', 'مقترحات تختار منها، وتعديلات حتى ترضى.'],
          ['ننفذ', 'متابعة أسبوعية وتقارير بالصور.'],
          ['نسلّم', 'تسليم المفتاح، وضمان سنة كاملة.']
        ],
        quote: 'اطلب عرض سعر'
      },
      blog: {
        kicker: 'المدونة',
        title: 'أفكار من مكتبنا',
        search: 'ابحث في المقالات',
        cats: ['الكل', 'تصميم', 'استدامة', 'أخبار المكتب'],
        read: '{n} دقائق قراءة',
        none: 'لا توجد مقالات تطابق بحثك.',
        reset: 'امسح البحث',
        prev: 'الصفحة السابقة',
        next: 'الصفحة التالية',
        pageOf: 'صفحة {n} من {total}',
        posts: [
          [
            'الفناء الداخلي: فكرة قديمة لبيت حديث',
            'كيف يبرّد الفناء البيت ويجمع العائلة، وكيف نصممه اليوم.',
            1,
            24,
            'نوفمبر',
            1,
            6
          ],
          [
            'خمسة أخطاء تكلّفك في العزل الحراري',
            'أخطاء شائعة في العزل ترفع فاتورة الكهرباء صيفًا.',
            2,
            18,
            'نوفمبر',
            3,
            5
          ],
          ['افتتاح مكتبنا الجديد في جدة', 'فريق جديد قريب من عملائنا في المنطقة الغربية.', 3, 10, 'نوفمبر', 0, 3],
          ['الضوء الطبيعي في المكاتب', 'نوافذ أذكى وإنتاجية أعلى بلا وهج مزعج.', 1, 2, 'نوفمبر', 1, 4],
          ['المباني الخضراء: من أين تبدأ؟', 'دليل قصير لأول خطوات شهادة المبنى الأخضر.', 2, 27, 'أكتوبر', 3, 7],
          ['فريقنا يفوز بجائزة التصميم السكني', 'فلل حي الياسمين تفوز بجائزة الرياض للتصميم.', 3, 15, 'أكتوبر', 0, 2]
        ]
      },
      article: {
        crumbs: ['الرئيسية', 'المدونة'],
        by: 'بقلم',
        intro:
          'كثير من البيوت الحديثة فقدت شيئًا كانت تملكه بيوت أجدادنا: مكانًا في وسط البيت يجمع الضوء والهواء والعائلة.',
        h1: 'لماذا نعود إلى هذه الفكرة؟',
        p1: 'الفناء يسحب الهواء الحار إلى الأعلى ويُدخل الضوء إلى عمق البيت، فتقل الحاجة إلى التكييف والإنارة نهارًا.',
        quote: '«البيت الجيد يتنفس، والفناء رئته.»',
        h2: 'ثلاث نصائح قبل أن تبدأ',
        list: [
          'اجعل الفناء في الجهة الأقل تعرضًا للشمس.',
          'أضف نباتات ونافورة صغيرة لترطيب الهواء.',
          'افصل الفناء عن الشارع لتبقى الخصوصية.'
        ],
        p2: 'في مكتبنا نصمم الفناء من أول يوم، لأن إضافته لاحقًا أصعب وأغلى.',
        tags: ['عمارة', 'تصميم عربي', 'بيوت'],
        share: ['شارك المقال', 'نسخ الرابط', 'إكس', 'لينكدإن'],
        copied: 'نُسخ رابط المقال',
        related: 'مقالات ذات صلة',
        comments: {
          title: 'التعليقات',
          items: [
            ['أحمد', 'مقال جميل! هل يناسب الفناء البيوت الصغيرة أيضًا؟', 'قبل يومين'],
            ['سارة', 'جربناه في بيتنا والفرق واضح في الصيف.', 'أمس']
          ],
          name: 'اسمك',
          text: 'تعليقك',
          send: 'أضف تعليقًا',
          error: 'اكتب اسمك وتعليقك أولًا.',
          now: 'الآن',
          added: 'أُضيف تعليقك'
        }
      },
      contact: {
        kicker: 'تواصل معنا',
        title: 'يسعدنا أن نسمع منك',
        lead: 'املأ النموذج ونرد عليك خلال يوم عمل، أو زُرنا في المكتب.',
        name: 'الاسم الكامل',
        email: 'البريد الإلكتروني',
        phone: 'رقم الجوال',
        subject: 'الموضوع',
        general: 'استفسار عام',
        message: 'رسالتك',
        optional: 'اختياري',
        send: 'أرسل الرسالة',
        sending: 'جارٍ الإرسال…',
        errors: ['اكتب اسمك.', 'اكتب بريدًا صحيحًا، مثل name@example.com', 'اكتب رسالتك في عشرة أحرف على الأقل.'],
        doneTitle: 'وصلتنا رسالتك يا {name}',
        doneText: 'نرد عليك خلال يوم عمل على {email}.',
        again: 'أرسل رسالة أخرى',
        info: [
          ['home', 'العنوان', '{address}'],
          ['bell', 'الهاتف', '{phone}'],
          ['user', 'البريد', 'hello@example.com'],
          ['clock', 'ساعات العمل', 'الأحد إلى الخميس، 8 ص إلى 5 م']
        ],
        map: 'موقع المكتب على الخريطة',
        pin: 'مكتبنا',
        faqTitle: 'قبل أن تراسلنا',
        faq: [
          ['هل الاستشارة الأولى مجانية؟', 'نعم، الجلسة الأولى مجانية، في المكتب أو عبر مكالمة فيديو.'],
          ['كم تستغرق مرحلة التصميم؟', 'من ستة إلى عشرة أسابيع عادة، بحسب حجم المشروع.'],
          ['هل تعملون خارج الرياض؟', 'نعم، نعمل في تسع مدن، ولدينا مكتب في جدة.']
        ]
      },
      // The extra pages (add-ons batch 5, part C): a missing page, the search results, the privacy policy with its
      // contents, the share card of an article and the newsletter's email.
      extra: {
        column: [
          'معلومات',
          [
            ['privacy', 'سياسة الخصوصية'],
            ['letter', 'النشرة البريدية'],
            ['missing', 'الوظائف']
          ]
        ],
        missing: {
          code: '404',
          title: 'لم نجد هذه الصفحة',
          lead: 'ربما نُقلت أو تغيّر رابطها. ابحث عمّا تريد، أو ابدأ من إحدى هذه الصفحات.',
          search: 'ابحث في الموقع',
          home: 'العودة إلى الرئيسية',
          links: 'صفحات يزورها الناس كثيرًا'
        },
        results: {
          kicker: 'البحث',
          title: 'نتائج البحث عن «{q}»',
          titleEmpty: 'ابحث في الموقع',
          count: {
            zero: 'لا نتائج',
            one: 'نتيجة واحدة',
            two: 'نتيجتان',
            few: '{n} نتائج',
            many: '{n} نتيجة',
            other: '{n} نتيجة'
          },
          none: 'لا نتائج لـ «{q}». جرّب كلمة أخرى، أو تصفّح الصفحات.',
          button: 'بحث',
          all: 'عرض كل النتائج',
          page: 'صفحة'
        },
        privacy: {
          kicker: 'سياسات',
          title: 'سياسة الخصوصية',
          updated: 'آخر تحديث: {date}',
          toc: 'في هذه الصفحة',
          top: 'العودة إلى المحتويات',
          sections: [
            [
              'collect',
              'البيانات التي نجمعها',
              'نجمع ما تكتبه في نموذج التواصل والنشرة البريدية فقط: اسمك وبريدك ورسالتك.'
            ],
            [
              'use',
              'كيف نستخدمها',
              'نرد على رسالتك ونرسل النشرة إن اشتركت فيها، ولا نبيع بياناتك ولا نشاركها للإعلان.'
            ],
            [
              'cookies',
              'ملفات تعريف الارتباط',
              'نستخدم ملفات ضرورية لعمل الموقع، وأخرى لقياس الزيارات إن وافقت عليها.'
            ],
            ['rights', 'حقوقك', 'لك أن تطلب نسخة من بياناتك أو تصحيحها أو حذفها في أي وقت.'],
            ['contact', 'تواصل معنا', 'لأي سؤال عن الخصوصية راسلنا على privacy@example.com.']
          ]
        },
        share: {
          key: 'معاينة الرابط',
          hide: 'إخفاء المعاينة',
          message: 'مقال يستحق القراءة:',
          domain: 'example.com'
        },
        letter: {
          kicker: 'النشرة البريدية',
          title: 'هكذا تبدو نشرتنا',
          lead: 'رسالة واحدة أول كل شهر: أحدث مشاريعنا ومقالاتنا، بلا إزعاج.',
          from: 'news@example.com',
          to: 'you@example.com',
          subject: 'نشرة {brand}: مشاريع الشهر وأحدث المقالات',
          preheader: 'ثلاث دقائق تكفي لقراءتها',
          heading: 'أهلًا بك في نشرة هذا الشهر',
          text: [
            'افتتحنا هذا الشهر مكتبة الحي في الملقا، وأنهينا تصميم مدرسة جديدة في جدة.',
            'وهذه أحدث المقالات من مدونتنا، اخترناها لك.'
          ],
          action: 'احجز استشارة مجانية',
          why: 'وصلتك هذه الرسالة لأنك اشتركت في نشرة {brand}.',
          address: 'الرياض، حي العليا',
          view: 'شاهد رسالة النشرة'
        }
      },
      footer: {
        about: 'مكتب استشارات هندسية ومعمارية يصمم المباني ويدير تنفيذها.',
        newsTitle: 'النشرة الشهرية',
        newsLabel: 'بريدك للنشرة',
        newsPh: 'name@example.com',
        newsSend: 'اشترك',
        newsErr: 'اكتب بريدًا صحيحًا.',
        newsDone: 'شكرًا! تصلك النشرة أول كل شهر.',
        columns: [
          [
            'الشركة',
            [
              ['about', 'من نحن'],
              ['services', 'خدماتنا'],
              ['contact', 'تواصل معنا']
            ]
          ],
          [
            'المحتوى',
            [
              ['blog', 'المدونة'],
              ['home', 'أعمالنا']
            ]
          ]
        ],
        socialTitle: 'تابعنا',
        social: ['إكس', 'لينكدإن', 'إنستغرام'],
        rights: 'جميع الحقوق محفوظة 2026',
        top: 'إلى الأعلى'
      }
    },
    en: {
      nav: [
        ['home', 'Home'],
        ['about', 'About'],
        ['services', 'Services'],
        ['blog', 'Blog'],
        ['contact', 'Contact']
      ],
      menu: ['Menu', 'Close the menu'],
      search: {
        open: 'Search the site',
        label: 'Search the site',
        placeholder: 'Search for a page or a post',
        pages: 'Pages',
        posts: 'Posts',
        none: 'Nothing found for “{q}”. Try another word.',
        close: 'Close the search'
      },
      home: {
        kicker: 'Engineering and architecture since 2012',
        title: 'We design places that last',
        lead: 'A Saudi engineering office that designs homes and commercial buildings and manages their building, from the idea to the keys.',
        primary: 'Ask for a consultation',
        secondary: 'See our work',
        facts: [
          [14, 'years of practice'],
          [180, 'projects delivered'],
          [9, 'cities']
        ],
        servicesTitle: 'What we do',
        servicesMore: 'All services',
        worksTitle: 'Our work',
        filters: ['All', 'Homes', 'Commercial', 'Hospitality'],
        works: [
          ['Alyasmin villas', 1, 'Riyadh', 2024],
          ['The office tower', 2, 'Jeddah', 2023],
          ['The beach resort', 3, 'Umluj', 2025],
          ['Alrawdah housing', 1, 'Dammam', 2022],
          ['Alwaha mall', 2, 'Khobar', 2024],
          ['Madinah hotel', 3, 'Madinah', 2021]
        ],
        noWorks: 'No projects in this group yet.',
        newsTitle: 'Latest news',
        newsMore: 'All posts',
        partnersTitle: 'Our partners',
        partners: ['Riyadh Municipality', 'Roshn', 'Sudair', 'Nakhla', 'Ofoq'],
        cta: ['Have a project?', 'Tell us about it, and we reply within one working day.', 'Contact us']
      },
      about: {
        kicker: 'About',
        title: 'A small office with big ideas',
        story: [
          'We started in Riyadh in 2012 with four engineers and one dream: buildings that fit their people and their climate, and still look good twenty years on.',
          'Today we work in nine cities, and one team follows each project from the first sketch to the keys.'
        ],
        values: [
          ['Our mission', 'Practical, beautiful buildings that respect people and place.'],
          ['Our vision', 'To be the first office for sustainable architecture in the region.'],
          ['Our values', 'Clear costs, dates kept, and honesty with every client.']
        ],
        numbersTitle: 'In numbers',
        numbers: [
          [14, 'years of practice'],
          [180, 'projects'],
          [45, 'engineers'],
          [9, 'cities']
        ],
        teamTitle: 'Leadership',
        team: [
          ['Salman Alotaibi', 'Founder and CEO', 'S'],
          ['Nouf Alzahrani', 'Head of design', 'N'],
          ['Abdullah Alghamdi', 'Head of projects', 'A'],
          ['Lama Alharbi', 'Head of sustainability', 'L']
        ],
        timelineTitle: 'Our story',
        timeline: [
          [2012, 'Founded in Riyadh by four engineers.'],
          [2016, 'Our first large commercial project: the office tower in Jeddah.'],
          [2020, 'The hundredth project, and a new interior design studio.'],
          [2025, 'A new office in Jeddah, and the green building certificate.']
        ]
      },
      services: {
        kicker: 'Services',
        title: 'From the idea to the keys',
        lead: 'Pick a service to see what it includes.',
        list: [
          [
            'Architecture',
            'Clear plans and models before the first stone.',
            'We start from your needs and your budget, offer three first ideas to choose from, and develop the chosen one up to the building drawings.',
            ['Site and regulations study', '3D models', 'Building drawings and permits']
          ],
          [
            'Interior design',
            'Comfortable rooms that show your taste.',
            'We design furniture, light and materials together, show them to you as realistic pictures before you buy, then oversee the work.',
            ['Material and color boards', 'Realistic room pictures', 'Shopping lists with prices']
          ],
          [
            'Project management',
            'A clear budget and a kept date.',
            'We choose the contractors with you, visit the site every week, and send you a photo report of progress and cost.',
            ['Weekly photo reports', 'Quality checks on site', 'An up-to-date schedule']
          ],
          [
            'Sustainability',
            'Cooler buildings, smaller bills.',
            'We study sun, wind and insulation, suggest ways to cut energy use by up to 40%, and guide you through green building certificates.',
            ['Energy simulation', 'Choosing insulation', 'Green building file']
          ]
        ],
        includes: 'This service includes',
        processTitle: 'How we work',
        process: [
          ['We listen', 'A free first session to understand your idea.'],
          ['We design', 'Ideas to choose from, and changes until you are happy.'],
          ['We build', 'Weekly site visits and photo reports.'],
          ['We hand over', 'The keys, and a full year of warranty.']
        ],
        quote: 'Ask for a quote'
      },
      blog: {
        kicker: 'Blog',
        title: 'Notes from our office',
        search: 'Search the posts',
        cats: ['All', 'Design', 'Sustainability', 'Office news'],
        read: '{n} min read',
        none: 'No post matches your search.',
        reset: 'Clear the search',
        prev: 'Previous page',
        next: 'Next page',
        pageOf: 'Page {n} of {total}',
        posts: [
          [
            'The courtyard: an old idea for a new home',
            'How a courtyard cools a home and brings the family together, and how we design one today.',
            1,
            24,
            'November',
            1,
            6
          ],
          [
            'Five insulation mistakes that cost you',
            'Common mistakes that raise the electricity bill every summer.',
            2,
            18,
            'November',
            3,
            5
          ],
          [
            'Our new office in Jeddah',
            'A new team close to our clients in the west of the country.',
            3,
            10,
            'November',
            0,
            3
          ],
          ['Daylight in offices', 'Smarter windows and better work, without the glare.', 1, 2, 'November', 1, 4],
          [
            'Green buildings: where to start?',
            'A short guide to the first steps of a green building certificate.',
            2,
            27,
            'October',
            3,
            7
          ],
          [
            'Our team wins a housing design award',
            'The Alyasmin villas win the Riyadh design award.',
            3,
            15,
            'October',
            0,
            2
          ]
        ]
      },
      article: {
        crumbs: ['Home', 'Blog'],
        by: 'By',
        intro:
          'Many modern homes lost something our grandparents’ homes had: a place in the middle that gathers light, air and the family.',
        h1: 'Why come back to this idea?',
        p1: 'A courtyard draws hot air up and brings light deep into the home, so less cooling and lighting is needed by day.',
        quote: '“A good home breathes, and the courtyard is its lungs.”',
        h2: 'Three tips before you start',
        list: [
          'Put the courtyard on the side that gets the least sun.',
          'Add plants and a small fountain to freshen the air.',
          'Keep the courtyard apart from the street, for privacy.'
        ],
        p2: 'We plan the courtyard from day one, because adding it later is harder and costs more.',
        tags: ['Architecture', 'Arab design', 'Homes'],
        share: ['Share the post', 'Copy the link', 'X', 'LinkedIn'],
        copied: 'The link to the post was copied',
        related: 'Related posts',
        comments: {
          title: 'Comments',
          items: [
            ['Ahmed', 'Lovely post! Does a courtyard work for small homes too?', 'Two days ago'],
            ['Sara', 'We tried it at home and the summer is clearly cooler.', 'Yesterday']
          ],
          name: 'Your name',
          text: 'Your comment',
          send: 'Add a comment',
          error: 'Type your name and your comment first.',
          now: 'Just now',
          added: 'Your comment was added'
        }
      },
      contact: {
        kicker: 'Contact',
        title: 'We would love to hear from you',
        lead: 'Fill in the form and we reply within one working day, or visit us at the office.',
        name: 'Full name',
        email: 'Email',
        phone: 'Mobile number',
        subject: 'Subject',
        general: 'General question',
        message: 'Your message',
        optional: 'optional',
        send: 'Send the message',
        sending: 'Sending…',
        errors: ['Type your name.', 'Type a valid email, like name@example.com', 'Write at least ten characters.'],
        doneTitle: 'We got your message, {name}',
        doneText: 'We will reply within one working day at {email}.',
        again: 'Send another message',
        info: [
          ['home', 'Address', '{address}'],
          ['bell', 'Phone', '{phone}'],
          ['user', 'Email', 'hello@example.com'],
          ['clock', 'Opening hours', 'Sunday to Thursday, 8 am to 5 pm']
        ],
        map: 'The office on the map',
        pin: 'Our office',
        faqTitle: 'Before you write',
        faq: [
          ['Is the first consultation free?', 'Yes, the first session is free, at the office or on a video call.'],
          ['How long does the design take?', 'Six to ten weeks as a rule, depending on the size of the project.'],
          ['Do you work outside Riyadh?', 'Yes, in nine cities, and we have an office in Jeddah.']
        ]
      },
      // The extra pages (add-ons batch 5, part C): a missing page, the search results, the privacy policy with its
      // contents, the share card of an article and the newsletter's email.
      extra: {
        column: [
          'Information',
          [
            ['privacy', 'Privacy policy'],
            ['letter', 'Newsletter'],
            ['missing', 'Careers']
          ]
        ],
        missing: {
          code: '404',
          title: 'We could not find this page',
          lead: 'It may have moved, or its link changed. Search for what you need, or start from one of these pages.',
          search: 'Search the site',
          home: 'Back to the home page',
          links: 'Pages people visit most'
        },
        results: {
          kicker: 'Search',
          title: 'Results for “{q}”',
          titleEmpty: 'Search the site',
          count: {
            zero: 'No results',
            one: 'One result',
            two: 'Two results',
            few: '{n} results',
            many: '{n} results',
            other: '{n} results'
          },
          none: 'No results for “{q}”. Try another word, or browse the pages.',
          button: 'Search',
          all: 'See all the results',
          page: 'Page'
        },
        privacy: {
          kicker: 'Policies',
          title: 'Privacy policy',
          updated: 'Last updated: {date}',
          toc: 'On this page',
          top: 'Back to the contents',
          sections: [
            [
              'collect',
              'The data we collect',
              'Only what you type in the contact form and the newsletter: your name, your email and your message.'
            ],
            [
              'use',
              'How we use it',
              'We answer your message and send the newsletter if you subscribed; we never sell your data or share it for ads.'
            ],
            [
              'cookies',
              'Cookies',
              'We use the cookies the site needs to work, and others that measure visits if you agree to them.'
            ],
            [
              'rights',
              'Your rights',
              'You may ask for a copy of your data, or for it to be corrected or deleted, at any time.'
            ],
            ['contact', 'Contact us', 'For any question about privacy, write to privacy@example.com.']
          ]
        },
        share: {
          key: 'Preview the link',
          hide: 'Hide the preview',
          message: 'A post worth reading:',
          domain: 'example.com'
        },
        letter: {
          kicker: 'Newsletter',
          title: 'What our newsletter looks like',
          lead: 'One email at the start of every month: our latest projects and posts, nothing else.',
          from: 'news@example.com',
          to: 'you@example.com',
          subject: '{brand} newsletter: the projects of the month and the latest posts',
          preheader: 'Three minutes to read',
          heading: 'Welcome to this month’s newsletter',
          text: [
            'This month we opened the neighbourhood library in Al Malqa and finished the design of a new school in Jeddah.',
            'And here are the latest posts from our blog, picked for you.'
          ],
          action: 'Book a free consultation',
          why: 'You received this email because you subscribed to the {brand} newsletter.',
          address: 'Riyadh, Al Olaya',
          view: 'See the newsletter email'
        }
      },
      footer: {
        about: 'An engineering and architecture office that designs buildings and manages their building.',
        newsTitle: 'Monthly newsletter',
        newsLabel: 'Your email for the newsletter',
        newsPh: 'name@example.com',
        newsSend: 'Subscribe',
        newsErr: 'Type a valid email.',
        newsDone: 'Thank you! The newsletter arrives at the start of every month.',
        columns: [
          [
            'Company',
            [
              ['about', 'About'],
              ['services', 'Services'],
              ['contact', 'Contact']
            ]
          ],
          [
            'Content',
            [
              ['blog', 'Blog'],
              ['home', 'Our work']
            ]
          ]
        ],
        socialTitle: 'Follow us',
        social: ['X', 'LinkedIn', 'Instagram'],
        rights: 'All rights reserved 2026',
        top: 'Back to top'
      }
    }
  };

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // The office's phone and national address (the contact page), written as the identity's locale wants.
  var PHONE = '+966112345678';
  var ADDRESS = {
    short: 'RRRD2929',
    building: '2929',
    street: { ar: 'طريق الملك فهد', en: 'King Fahd Road' },
    district: { ar: 'حي العليا', en: 'Al Olaya' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    postal: '12214',
    extra: '7788'
  };
  var PER_PAGE = 3;

  function freshContact(subject) {
    return {
      name: '',
      email: '',
      phone: '',
      subject: subject || 0,
      message: '',
      errors: [false, false, false],
      phase: 'form'
    };
  }

  function start() {
    return {
      page: 'home',
      drawer: false,
      search: false,
      q: '',
      opener: null,
      work: 0,
      svc: 0,
      blog: { q: '', cat: 0, page: 0 },
      post: 0,
      comments: [],
      comment: { name: '', text: '', error: false },
      contact: freshContact(0),
      faq: [true, false, false],
      news: { email: '', status: null },
      toast: null,
      toastId: 0,
      rq: '', // the results page's search
      shareCard: false, // the article's share card shown
      jump: null // a block to scroll to once drawn (set by visit())
    };
  }

  var CSS = [
    ':where(.sc-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.sc-b):disabled { cursor: default; }',
    '@keyframes sc-fade { from { opacity: 0; } }',
    '@keyframes sc-rise { from { opacity: 0; transform: translateY(var(--motion-distance, 0.75rem)) scale(0.98); } }',
    '@keyframes sc-in-rtl { from { transform: translateX(100%); } }',
    '@keyframes sc-in-ltr { from { transform: translateX(-100%); } }',
    '@keyframes sc-spin { to { transform: rotate(360deg); } }',
    '.sc-site { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    // The first screen and the ready sections are the identity's (ctx.hero, ctx.section): the site styles only its
    // own content in them.
    '.sc-main > .hw-sec { padding-block: 0; }',
    '.sc-main > .hw-hero .hw-hero-in { padding-block: var(--space-2); }',
    // The header.
    '.sc-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sc-mark { flex: none; display: grid; grid-template-columns: 1fr 1fr; gap: 2px; inline-size: 1.3rem; block-size: 1.3rem; }',
    '.sc-mark > span { border-radius: 2px; background: var(--color-primary); }',
    '.sc-mark > span:nth-child(2), .sc-mark > span:nth-child(3) { background: var(--color-secondary); }',
    '.sc-icon-key { display: grid; place-items: center; inline-size: 2.3rem; block-size: 2.3rem; border: 1px solid var(--color-border); border-radius: var(--radius-full); color: var(--color-on-surface); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-icon-key:hover { background: var(--color-surface); }',
    // Pages.
    '.sc-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7); padding-block: var(--space-6); padding-inline: var(--space-5); }',
    // Another page of the example fades in; the first one, and the same one drawn again, is simply there.
    '.sc-main[data-come] { animation: sc-fade var(--motion-page-duration, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.sc-block { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.sc-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-2) var(--space-4); }',
    '.sc-head h2, .sc-block > h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-title { display: grid; gap: var(--space-2); max-inline-size: 42rem; }',
    '.sc-title h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; }',
    '.sc-title p { margin: 0; color: var(--color-muted-text); }',
    '.sc-more { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-more:hover { text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-alt:hover { background: var(--color-surface); }',
    // Home.
    '.sc-facts { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-6); margin: 0; padding: 0; list-style: none; }',
    '.sc-facts li { display: grid; }',
    '.sc-facts strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.2; color: var(--color-accent-text); font-variant-numeric: tabular-nums; }',
    '.sc-facts span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-picture { position: relative; min-block-size: 15rem; overflow: hidden; border-radius: var(--radius-lg); background: linear-gradient(160deg, color-mix(in srgb, var(--color-primary) 35%, var(--color-surface)), color-mix(in srgb, var(--color-secondary) 30%, var(--color-surface))); }',
    '.sc-picture > span { position: absolute; inset-block-end: 0; border-start-start-radius: 4px; border-start-end-radius: 4px; background: color-mix(in srgb, var(--color-background) 75%, transparent); }',
    '.sc-picture > span:nth-child(1) { inset-inline-start: 10%; inline-size: 22%; block-size: 55%; }',
    '.sc-picture > span:nth-child(2) { inset-inline-start: 36%; inline-size: 28%; block-size: 80%; background: color-mix(in srgb, var(--color-background) 88%, transparent); }',
    '.sc-picture > span:nth-child(3) { inset-inline-start: 68%; inline-size: 20%; block-size: 40%; }',
    '.sc-picture > b { position: absolute; inset-block-start: var(--space-3); inset-inline-end: var(--space-3); padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-full); background: var(--color-background); color: var(--color-on-surface); font-size: var(--sc-small); }',
    '.sc-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-chips > button { padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-chips > button:hover { background: var(--color-surface); }',
    '.sc-chips > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.sc-works { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fill, minmax(min(16rem, 100%), 1fr)); }',
    '.sc-work { display: grid; align-content: end; gap: var(--space-1); min-block-size: 9rem; padding: var(--space-3); border-radius: var(--radius-lg); color: var(--color-on-primary); background: linear-gradient(200deg, color-mix(in srgb, var(--color-primary) 55%, var(--color-neutral-950)), var(--color-primary)); box-shadow: var(--shadow-sm); animation: sc-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.sc-work[data-cat="2"] { background: linear-gradient(200deg, color-mix(in srgb, var(--color-secondary) 55%, var(--color-neutral-950)), var(--color-secondary)); }',
    '.sc-work[data-cat="3"] { background: linear-gradient(200deg, color-mix(in srgb, var(--color-primary) 40%, var(--color-secondary)), color-mix(in srgb, var(--color-neutral-950) 35%, var(--color-secondary))); }',
    '.sc-work:hover { transform: translateY(calc(var(--motion-lift, 3px) * -1)); box-shadow: var(--shadow-md); }',
    '.sc-work strong { font-family: var(--font-heading); }',
    '.sc-work small { opacity: 0.9; font-size: var(--sc-small); }',
    '.sc-empty { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-5); text-align: center; color: var(--color-muted-text); border: 1px dashed var(--color-control-border); border-radius: var(--radius-lg); }',
    '.sc-posts { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fill, minmax(min(14rem, 100%), 1fr)); }',
    '.sc-post { display: grid; align-content: start; gap: var(--space-2); overflow: hidden; text-align: start; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); transition: box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.sc-post:hover { box-shadow: var(--shadow-md); transform: translateY(calc(var(--motion-lift, 2px) * -1)); }',
    '.sc-cover { display: grid; align-content: end; block-size: 6rem; padding: var(--space-2) var(--space-3); background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 30%, var(--color-surface)), color-mix(in srgb, var(--color-secondary) 25%, var(--color-surface))); }',
    '.sc-cover[data-cat="2"], .sc-article-cover[data-cat="2"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-success) 30%, var(--color-surface)), color-mix(in srgb, var(--color-primary) 20%, var(--color-surface))); }',
    '.sc-cover[data-cat="3"], .sc-article-cover[data-cat="3"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-warning) 25%, var(--color-surface)), color-mix(in srgb, var(--color-secondary) 25%, var(--color-surface))); }',
    '.sc-cat { justify-self: start; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-surface); background: var(--color-background); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-post-body { display: grid; gap: var(--space-1); padding: var(--space-1) var(--space-3) var(--space-3); }',
    '.sc-post-body strong { font-family: var(--font-heading); line-height: 1.4; }',
    '.sc-excerpt { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-meta > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    // About.
    '.sc-story { display: grid; gap: var(--space-3); max-inline-size: 44rem; }',
    '.sc-story p { margin: 0; }',
    '.sc-values { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.sc-value { display: grid; gap: var(--space-1); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); border-block-start: 3px solid var(--color-primary); }',
    '.sc-value h3 { margin: 0; font-size: var(--sc-h3); }',
    '.sc-value p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.sc-person .sc-avatar { inline-size: 3.2em; block-size: 3.2em; font-size: var(--sc-h3); }',
    '.sc-timeline { display: grid; gap: var(--space-4); margin: 0; padding: 0; padding-inline-start: var(--space-5); list-style: none; border-inline-start: 2px solid var(--color-border); }',
    '.sc-timeline li { position: relative; display: grid; gap: 2px; }',
    '.sc-timeline li::before { content: ""; position: absolute; inset-inline-start: calc(-1 * var(--space-5) - 7px); inset-block-start: 0.35em; inline-size: 12px; block-size: 12px; border-radius: 50%; background: var(--color-primary); border: 2px solid var(--color-background); }',
    '.sc-timeline strong { font-family: var(--font-numerals); color: var(--color-accent-text); font-variant-numeric: tabular-nums; }',
    '.sc-timeline span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Services.
    '.sc-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1); border-block-end: 1px solid var(--color-border); }',
    '.sc-tabs > button { padding-block: var(--space-2); padding-inline: var(--space-3); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-tabs > button:hover { color: var(--color-on-surface); }',
    '.sc-tabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.sc-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); animation: sc-fade var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.sc-panel h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-panel p { margin: 0; }',
    '.sc-panel ul { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sc-panel li { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-panel li .hw-icon { color: var(--color-success); }',
    '.sc-panel .hw-btn { justify-self: start; }',
    '.sc-steps { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); margin: 0; padding: 0; list-style: none; }',
    '.sc-steps li { display: grid; gap: var(--space-1); align-content: start; }',
    '.sc-steps p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-num { display: grid; place-items: center; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; font-family: var(--font-numerals); }',
    // Blog.
    '.sc-blog-tools { display: grid; gap: var(--space-3); }',
    '.sc-field { display: grid; gap: var(--space-1); text-align: start; }',
    '.sc-field label, .sc-label { font-weight: 700; font-size: var(--sc-small); }',
    '.sc-field small { color: var(--color-muted-text); font-weight: 400; }',
    '.sc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-input::placeholder { color: var(--color-muted-text); }',
    '.sc-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.sc-input { min-block-size: 6em; resize: vertical; }',
    'select.sc-input { appearance: auto; }',
    '.sc-searchbox { display: flex; align-items: center; gap: var(--space-2); padding-inline-start: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-background); }',
    '.sc-searchbox:focus-within { border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.sc-searchbox .hw-icon { color: var(--color-muted-text); }',
    '.sc-searchbox input { flex: 1; min-inline-size: 0; padding-block: var(--space-2); padding-inline: 0 var(--space-3); font: inherit; color: var(--color-on-surface); background: none; border: 0; outline: none; }',
    '.sc-pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-pager > div { display: flex; gap: var(--space-2); }',
    '.sc-pager .sc-alt { padding-block: var(--space-1); }',
    '.sc-pager .sc-alt:disabled { opacity: 0.5; cursor: default; }',
    '.sc-back .hw-icon { transform: rotate(180deg); }',
    // Article.
    '.sc-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-crumbs > button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sc-crumbs > span:last-child { color: var(--color-on-surface); font-weight: 700; }',
    '.sc-article { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-inline-size: 44rem; }',
    '.sc-article h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; }',
    '.sc-article h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-article p { margin: 0; }',
    '.sc-article ul { display: grid; gap: var(--space-2); margin: 0; padding-inline-start: var(--space-5); }',
    '.sc-article-cover { display: grid; place-items: center; block-size: 12rem; border-radius: var(--radius-lg); background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 30%, var(--color-surface)), color-mix(in srgb, var(--color-secondary) 25%, var(--color-surface))); }',
    '.sc-article blockquote { margin: 0; padding-block: var(--space-2); padding-inline: var(--space-4); border-inline-start: 4px solid var(--color-primary); font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-tags { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sc-tags li { padding-inline: var(--space-2); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-share { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block: var(--space-3); border-block: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-share .sc-alt { padding-block: var(--space-1); padding-inline: var(--space-3); font-size: var(--sc-small); }',
    '.sc-author { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.sc-author > span:last-child { display: grid; }',
    '.sc-author small { color: var(--color-muted-text); }',
    '.sc-comments { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.sc-comments li { display: flex; align-items: start; gap: var(--space-3); }',
    '.sc-comments li > div { display: grid; gap: 2px; min-inline-size: 0; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); flex: 1; }',
    '.sc-comments li[data-new="true"] > div { animation: sc-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 30%, transparent); }',
    '.sc-comments small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-comment-form { display: grid; gap: var(--space-3); }',
    '.sc-comment-form .hw-btn { justify-self: start; }',
    // Contact.
    '.sc-contact { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }',
    '.sc-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }',
    '.sc-row { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.sc-msg { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.sc-msg[data-tone="success"] { color: var(--color-success); }',
    '.sc-sending { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-weight: 700; }',
    '.sc-spinner { inline-size: 1.1em; block-size: 1.1em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: sc-spin 0.8s linear infinite; }',
    '.sc-done { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-4); text-align: center; animation: sc-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.sc-done > .hw-icon { inline-size: 3rem; block-size: 3rem; padding: 0.6rem; color: var(--color-on-primary); background: var(--color-success); border-radius: var(--radius-full); }',
    '.sc-done h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sc-done p { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-info { display: grid; gap: var(--space-3); }',
    '.sc-info-card { display: flex; align-items: start; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-info-card > .hw-icon { color: var(--color-accent-text); }',
    '.sc-info-card > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-info-card small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-map { position: relative; block-size: 11rem; overflow: hidden; border-radius: var(--radius-lg); border: 1px solid var(--color-border); background: repeating-linear-gradient(0deg, var(--color-border) 0 1px, transparent 1px 2rem), repeating-linear-gradient(90deg, var(--color-border) 0 1px, transparent 1px 2rem), color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }',
    '.sc-road { position: absolute; background: var(--color-background); }',
    '.sc-road[data-way="a"] { inset-inline: 0; inset-block-start: 58%; block-size: 0.9rem; }',
    '.sc-road[data-way="b"] { inset-block: 0; inset-inline-start: 38%; inline-size: 0.7rem; }',
    '.sc-pin { position: absolute; inset-inline-start: 38%; inset-block-start: 58%; display: inline-flex; align-items: center; gap: var(--space-1); transform: translate(-0.6rem, -100%); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); box-shadow: var(--shadow-md); font-size: var(--sc-small); font-weight: 700; }',
    '.scene[dir="rtl"] .sc-pin { transform: translate(0.6rem, -100%); }',
    '.sc-faq { display: grid; gap: var(--space-2); }',
    '.sc-q { display: grid; border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-q[data-open="true"] { background: var(--color-surface); }',
    '.sc-q h3 { margin: 0; font-size: inherit; }',
    '.sc-q-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-4); font-weight: 700; text-align: start; }',
    '.sc-q-head:hover { color: var(--color-accent-text); }',
    '.sc-q-head .hw-icon { color: var(--color-accent-text); }',
    '.sc-q p { margin: 0; padding-inline: var(--space-4); padding-block-end: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Footer.
    '.sc-social > button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sc-news { display: grid; gap: var(--space-2); }',
    '.sc-news-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-news-row .sc-input { flex: 1 1 9rem; }',
    '.sc-social { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-3); }',
    '.sc-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }',
    // The extra pages (part C): a missing page, the search results, the privacy policy, the newsletter's email.
    '.sc-missing { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-6); text-align: center; }',
    '.sc-missing-code { margin: 0; font-family: var(--font-heading); font-size: calc(var(--sc-h1) * 2.4); font-weight: 800; line-height: 1; color: var(--color-accent-text); }',
    '.sc-missing h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; }',
    '.sc-missing h1:focus { outline: none; }',
    '.sc-missing p, .sc-missing h2 { margin: 0; max-inline-size: 36rem; }',
    '.sc-missing p { color: var(--color-muted-text); }',
    '.sc-missing h2 { font-size: var(--sc-h3); }',
    '.sc-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2); }',
    '.sc-links { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-4); margin: 0; padding: 0; list-style: none; }',
    '.sc-results-form { display: flex; flex-wrap: wrap; gap: var(--space-2); max-inline-size: 36rem; }',
    '.sc-results-form input { flex: 1 1 12rem; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-count { margin: 0; color: var(--color-muted-text); font-weight: 700; }',
    '.sc-hits { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.sc-hits .sc-b { display: grid; gap: 2px; inline-size: 100%; padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-hits .sc-b:hover { background: var(--color-surface); }',
    '.sc-hits small { color: var(--color-muted-text); }',
    '.sc-legal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }',
    '@container scene (min-width: 44rem) { .sc-legal { grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr); } .sc-toc { position: sticky; inset-block-start: var(--space-4); } }',
    '.sc-toc { display: grid; gap: var(--space-2); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.sc-toc h2 { margin: 0; font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.sc-toc ol { display: grid; gap: var(--space-1); margin: 0; padding-inline-start: var(--space-4); }',
    '.sc-toc .sc-b { text-align: start; color: var(--color-accent-text); font-weight: 600; }',
    '.sc-toc .sc-b:hover { text-decoration: underline; }',
    '.sc-legal-body { display: grid; gap: var(--space-5); max-inline-size: 42rem; }',
    '.sc-legal-body section { display: grid; gap: var(--space-2); }',
    '.sc-legal-body h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-legal-body h2:focus { outline: none; }',
    '.sc-legal-body p { margin: 0; }',
    '.sc-legal-body .sc-more { justify-self: start; }',
    '.sc-article .hw-share { margin-block-start: var(--space-3); }',
    // The layer: the search, the drawer, the toast.
    '.sc-overlay { display: grid; place-items: start center; padding: var(--space-4); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); animation: sc-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.sc-dialog { display: grid; grid-template-rows: auto auto minmax(0, 1fr); inline-size: min(34rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: sc-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.sc-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sc-dialog-head h2 { margin: 0; min-inline-size: 0; font-size: var(--sc-body); overflow-wrap: anywhere; }',
    '.sc-close { display: grid; place-items: center; flex: none; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-muted-text); }',
    '.sc-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.sc-dialog > .sc-searchbox { margin: var(--space-3) var(--space-4) 0; }',
    '.sc-results { display: grid; grid-auto-rows: max-content; gap: var(--space-1); padding: var(--space-3) var(--space-4) var(--space-4); overflow-y: auto; }',
    '.sc-results > small { margin-block-start: var(--space-2); color: var(--color-muted-text); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-results > button { display: flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); text-align: start; }',
    '.sc-results > button:hover { background: var(--color-surface); }',
    '.sc-results > button .hw-icon { color: var(--color-muted-text); }',
    '.sc-results > p { margin: 0; color: var(--color-muted-text); }',
    '.sc-toasts { display: grid; align-content: end; justify-items: center; padding: var(--space-3); pointer-events: none; }',
    '.sc-toast { display: flex; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); pointer-events: auto; animation: sc-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '@container (min-width: 48rem) {',
    '  .sc-contact { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }',
    '}',
    '@container (max-width: 34rem) {',
    '  .sc-main { padding-inline: var(--space-3); }',
    '  .sc-main { gap: var(--space-6); }',
    '  .sc-form, .sc-cta, .sc-panel { padding: var(--space-3); }',
    '  .sc-overlay { padding: var(--space-2); }',
    '}'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var root = el('div', 'sc-site');
    var rtl = ctx.lang === 'ar';
    var turn = ctx.pages(turns);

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
      var n = el('button', 'sc-b' + (cls ? ' ' + cls : ''), label);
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
    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    function rootOf(ev) {
      return ev && ev.currentTarget && ev.currentTarget.getRootNode ? ev.currentTarget.getRootNode() : null;
    }
    function focusKey(shadow, k) {
      var n = k && shadow && shadow.querySelector ? shadow.querySelector('[data-k="' + k + '"]') : null;
      if (n) n.focus({ preventScroll: true });
    }
    function toast(text) {
      ctx.set(function (s) {
        s.toast = text;
        s.toastId += 1;
      });
      var id = S.toastId;
      ctx.later(2600, function (s) {
        if (s.toastId === id) s.toast = null;
      });
    }
    function head(title, more, onMore, k) {
      var h = el('div', 'sc-head');
      h.appendChild(el('h2', null, title));
      if (more) {
        var m = b('sc-more', null, k, onMore);
        m.appendChild(el('span', null, more));
        m.appendChild(ctx.icon('arrow'));
        h.appendChild(m);
      }
      return h;
    }
    function pageTitle(kicker, title, lead) {
      var t = el('div', 'sc-title');
      t.appendChild(el('span', 'sc-kicker', kicker));
      t.appendChild(el('h1', null, title));
      if (lead) t.appendChild(el('p', null, lead));
      return t;
    }
    // A new page, shown from its top. The key that was pressed keeps the focus where it still exists. back: the page
    // before this one again, as it was left (a crumb to it).
    function go(page, patch, ev, back) {
      var shadow = rootOf(ev);
      var opener = ev && ev.currentTarget ? ev.currentTarget.getAttribute('data-k') : null;
      back = back && turn.from(page);
      turn.press(ev);
      ctx.set(function (s) {
        s.page = page;
        s.drawer = false;
        if (s.search) s.q = ''; // a result was opened: the next search starts empty
        s.search = false;
        if (patch) patch(s);
      });
      if (turn.settle(back)) return;
      // The key that was pressed keeps the focus if it is still there (the engine's redraw); otherwise the
      // header's key for the new page, or the menu key where the header folds.
      if (!shadow || !shadow.querySelector || shadow.querySelector('[data-k="' + opener + '"]')) return;
      var navKey = shadow.querySelector('[data-k="nav-' + (page === 'article' ? 'blog' : page) + '"]');
      if (navKey && navKey.offsetParent) navKey.focus({ preventScroll: true });
      else focusKey(shadow, 'menu');
    }
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      ctx.set(function (s) {
        patch(s);
        s.opener = opener;
      });
      var first = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
      if (first) first.focus({ preventScroll: true });
    }
    function closing(shadow) {
      var opener = S.opener;
      ctx.set({ drawer: false, search: false });
      focusKey(shadow, opener);
    }
    function post(i) {
      var p = T.blog.posts[i];
      return { title: p[0], excerpt: p[1], cat: p[2], day: p[3], month: p[4], author: p[5], minutes: p[6] };
    }
    function postCard(i, k) {
      var p = post(i);
      var card = b('sc-post', null, k, function (ev) {
        go(
          'article',
          function (s) {
            s.post = i;
          },
          ev
        );
      });
      card.setAttribute('data-cat', String(p.cat));
      card.setAttribute('data-move', 'post-' + i);
      var cover = el('span', 'sc-cover');
      cover.setAttribute('data-cat', String(p.cat));
      cover.setAttribute('data-opens', 'post-' + i);
      cover.appendChild(el('span', 'sc-cat', T.blog.cats[p.cat]));
      card.appendChild(cover);
      var body = el('span', 'sc-post-body');
      body.appendChild(el('strong', null, p.title));
      body.appendChild(el('span', 'sc-excerpt', p.excerpt));
      var meta = el('span', 'sc-meta');
      meta.appendChild(el('span', null, ctx.num(p.day) + ' ' + p.month));
      meta.appendChild(el('span', null, fill(T.blog.read, { n: ctx.num(p.minutes) })));
      body.appendChild(meta);
      card.appendChild(body);
      return card;
    }
    function faqList(items, prefix) {
      var list = el('div', 'sc-faq');
      items.forEach(function (item, i) {
        var open = !!S.faq[i];
        var box = el('div', 'sc-q');
        box.setAttribute('data-open', String(open));
        var h = el('h3');
        var k = b('sc-q-head', null, prefix + i, function () {
          ctx.set(function (s) {
            s.faq = s.faq.slice();
            s.faq[i] = !s.faq[i];
          });
        });
        k.setAttribute('aria-expanded', String(open));
        k.setAttribute('aria-controls', 'sc-' + prefix + i);
        k.appendChild(el('span', null, item[0]));
        k.appendChild(ctx.icon(open ? 'close' : 'plus'));
        h.appendChild(k);
        box.appendChild(h);
        var a = el('p', null, item[1]);
        a.id = 'sc-' + prefix + i;
        a.hidden = !open;
        box.appendChild(a);
        list.appendChild(box);
      });
      return list;
    }
    function input(id, type, value, k, onInput) {
      var n = el('input', 'sc-input');
      n.id = id;
      n.type = type;
      n.value = value;
      key(n, k);
      n.addEventListener('input', function () {
        onInput(n.value);
      });
      return n;
    }

    // ---------- The header ----------
    // The identity's header and menu (ctx.header): its links switch pages; the search key and the language key are
    // its keys (a header with a search field opens the same search); on a narrow window the links fold into the
    // identity's phone menu.
    var mark = el('span', 'sc-mark');
    for (var m = 0; m < 4; m++) mark.appendChild(el('span'));
    var brandBox = el('span', 'sc-brand');
    brandBox.appendChild(mark);
    brandBox.appendChild(el('span', null, ctx.brand));
    var openSearch = function (ev) {
      opening(ev, function (s) {
        s.search = true;
        s.drawer = false;
      });
    };
    var top = ctx.header({
      brand: brandBox,
      onBrand: function (ev) {
        go('home', null, ev);
      },
      label: T.menu[0],
      links: T.nav.map(function (n) {
        return {
          id: n[0],
          label: n[1],
          current: S.page === n[0] || (S.page === 'article' && n[0] === 'blog'),
          onClick: function (ev) {
            go(n[0], null, ev);
          }
        };
      }),
      search: { label: T.search.label, onOpen: openSearch },
      actions: [
        ctx.site.header.search ? null : iconKey('sc-icon-key', 'search', T.search.open, 'search', openSearch),
        ctx.langSwitch()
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
        }
      }
    });
    root.appendChild(top);

    var main = el('main', 'sc-main');
    main.setAttribute('data-page', S.page);
    if (
      turn.begin(
        S.page === 'article' ? 'article ' + S.post : S.page,
        [S.work, S.blog.cat, S.blog.q, S.blog.page].join(' ')
      )
    )
      main.setAttribute('data-come', '');

    // ---------- Home ----------
    if (S.page === 'home') {
      var Hm = T.home;
      // The first screen in the identity's layout (ctx.hero): the office's words, keys, numbers and drawn picture.
      var facts = el('ul', 'sc-facts');
      Hm.facts.forEach(function (f) {
        var li = el('li');
        li.appendChild(el('strong', null, '+' + ctx.num(f[0])));
        li.appendChild(el('span', null, f[1]));
        facts.appendChild(li);
      });
      var pic = el('div', 'sc-picture');
      pic.setAttribute('aria-hidden', 'true');
      pic.appendChild(el('span'));
      pic.appendChild(el('span'));
      pic.appendChild(el('span'));
      pic.appendChild(el('b', null, Hm.works[0][0]));
      main.appendChild(
        ctx.hero({
          cls: 'sc-hero',
          kicker: Hm.kicker,
          title: Hm.title,
          lead: Hm.lead,
          actions: [
            recipe(Hm.primary, 'hero-contact', function (ev) {
              go('contact', null, ev);
            }),
            b('sc-alt', Hm.secondary, 'hero-works', function () {
              ctx.reveal('[data-block="works"]');
            })
          ],
          media: pic,
          extra: [facts],
          trust: { logos: Hm.partners, logosTitle: Hm.partnersTitle },
          video: { label: Hm.secondary },
          form: { button: Hm.primary }
        })
      );

      // The services, the partners and the closing call are the identity's ready sections (ctx.section).
      main.appendChild(
        ctx.section('features', {
          id: 'services',
          cls: 'sc-block',
          head: head(
            Hm.servicesTitle,
            Hm.servicesMore,
            function (ev) {
              go('services', null, ev);
            },
            'home-services'
          ),
          items: T.services.list.map(function (s) {
            return { title: s[0], text: s[1] };
          })
        })
      );

      var works = el('section', 'sc-block');
      works.setAttribute('data-block', 'works');
      works.appendChild(head(Hm.worksTitle));
      var chips = el('div', 'sc-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', Hm.worksTitle);
      Hm.filters.forEach(function (f, i) {
        var c = b(null, f, 'work-' + i, function () {
          ctx.set({ work: i });
        });
        c.setAttribute('aria-pressed', String(S.work === i));
        chips.appendChild(c);
      });
      works.appendChild(chips);
      var grid = el('div', 'sc-works');
      grid.setAttribute('aria-live', 'polite');
      var shown = 0;
      Hm.works.forEach(function (w) {
        if (S.work && w[1] !== S.work) return;
        shown++;
        var tile = el('div', 'sc-work');
        tile.setAttribute('data-move', 'work-' + w[0]);
        tile.setAttribute('data-cat', String(w[1]));
        tile.appendChild(el('small', null, Hm.filters[w[1]] + ' · ' + ctx.num(w[3], { useGrouping: false })));
        tile.appendChild(el('strong', null, w[0]));
        tile.appendChild(el('small', null, w[2]));
        grid.appendChild(tile);
      });
      works.appendChild(shown ? grid : el('p', 'sc-empty', Hm.noWorks));
      main.appendChild(works);

      var news = el('section', 'sc-block');
      news.appendChild(
        head(
          Hm.newsTitle,
          Hm.newsMore,
          function (ev) {
            go('blog', null, ev);
          },
          'home-blog'
        )
      );
      var posts = el('div', 'sc-posts');
      [0, 1, 2].forEach(function (i) {
        posts.appendChild(postCard(i, 'home-post-' + i));
      });
      news.appendChild(posts);
      main.appendChild(news);

      // (The partners' names are left out here when the first screen already shows them under its keys.)
      if (!(ctx.site && ctx.site.hero && ctx.site.hero.trust === 'logos'))
        main.appendChild(
          ctx.section('logos', { id: 'partners', cls: 'sc-block', head: head(Hm.partnersTitle), items: Hm.partners })
        );

      main.appendChild(
        ctx.section('cta', {
          id: 'home-cta',
          title: Hm.cta[0],
          lead: Hm.cta[1],
          actions: [
            recipe(Hm.cta[2], 'home-cta', function (ev) {
              go('contact', null, ev);
            })
          ]
        })
      );
    }

    // ---------- About ----------
    if (S.page === 'about') {
      var A = T.about;
      main.appendChild(pageTitle(A.kicker, A.title));
      var story = el('div', 'sc-story');
      A.story.forEach(function (p) {
        story.appendChild(el('p', null, p));
      });
      main.appendChild(story);
      var values = el('div', 'sc-values');
      A.values.forEach(function (v) {
        var box = el('div', 'sc-value');
        box.appendChild(el('h3', null, v[0]));
        box.appendChild(el('p', null, v[1]));
        values.appendChild(box);
      });
      main.appendChild(values);
      // The numbers and the team are the identity's ready sections.
      main.appendChild(
        ctx.section('stats', {
          id: 'numbers',
          cls: 'sc-block',
          head: head(A.numbersTitle),
          items: A.numbers.map(function (n) {
            return {
              value: n[0],
              label: n[1],
              show: function (v) {
                return '+' + ctx.num(Math.round(v));
              }
            };
          })
        })
      );
      main.appendChild(
        ctx.section('team', {
          id: 'team',
          cls: 'sc-block',
          head: head(A.teamTitle),
          items: A.team.map(function (p) {
            return { name: p[0], role: p[1], initial: p[2] };
          })
        })
      );
      var lb = el('section', 'sc-block');
      lb.appendChild(head(A.timelineTitle));
      var line = el('ol', 'sc-timeline');
      A.timeline.forEach(function (t) {
        var li = el('li');
        li.appendChild(el('strong', null, ctx.num(t[0], { useGrouping: false })));
        li.appendChild(el('span', null, t[1]));
        line.appendChild(li);
      });
      lb.appendChild(line);
      main.appendChild(lb);
    }

    // ---------- Services ----------
    if (S.page === 'services') {
      var V = T.services;
      main.appendChild(pageTitle(V.kicker, V.title, V.lead));
      var tabsBlock = el('section', 'sc-block');
      var tabs = el('div', 'sc-tabs');
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', V.kicker);
      V.list.forEach(function (s, i) {
        var t = b(null, s[0], 'svc-' + i, function () {
          ctx.set({ svc: i });
        });
        t.setAttribute('role', 'tab');
        t.id = 'sc-svc-tab-' + i;
        t.setAttribute('aria-selected', String(S.svc === i));
        t.setAttribute('aria-controls', 'sc-svc-panel');
        t.tabIndex = S.svc === i ? 0 : -1;
        t.addEventListener('keydown', function (e) {
          var next = rtl ? 'ArrowLeft' : 'ArrowRight';
          var prev = rtl ? 'ArrowRight' : 'ArrowLeft';
          var to =
            e.key === next
              ? i + 1
              : e.key === prev
                ? i - 1
                : e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? V.list.length - 1
                    : null;
          if (to === null) return;
          e.preventDefault();
          to = (to + V.list.length) % V.list.length;
          var shadow = rootOf(e);
          ctx.set({ svc: to });
          focusKey(shadow, 'svc-' + to);
        });
        tabs.appendChild(t);
      });
      tabsBlock.appendChild(tabs);
      var s = V.list[S.svc];
      var panel = el('div', 'sc-panel');
      panel.id = 'sc-svc-panel';
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', 'sc-svc-tab-' + S.svc);
      panel.appendChild(el('h3', null, s[0]));
      panel.appendChild(el('p', null, s[2]));
      panel.appendChild(el('strong', null, V.includes));
      var ul = el('ul');
      s[3].forEach(function (x) {
        var li = el('li');
        li.appendChild(ctx.icon('check'));
        li.appendChild(el('span', null, x));
        ul.appendChild(li);
      });
      panel.appendChild(ul);
      panel.appendChild(
        recipe(V.quote, 'svc-quote', function (ev) {
          var subject = S.svc + 1;
          go(
            'contact',
            function (st) {
              if (st.contact.phase !== 'form') st.contact = freshContact(subject);
              st.contact.subject = subject;
            },
            ev
          );
        })
      );
      tabsBlock.appendChild(panel);
      main.appendChild(tabsBlock);
      var pb = el('section', 'sc-block');
      pb.appendChild(head(V.processTitle));
      var steps = el('ol', 'sc-steps');
      V.process.forEach(function (p, i) {
        var li = el('li');
        li.appendChild(el('span', 'sc-num', ctx.num(i + 1)));
        li.appendChild(el('strong', null, p[0]));
        li.appendChild(el('p', null, p[1]));
        steps.appendChild(li);
      });
      pb.appendChild(steps);
      main.appendChild(pb);
    }

    // ---------- Blog ----------
    if (S.page === 'blog') {
      var B = T.blog;
      main.appendChild(pageTitle(B.kicker, B.title));
      var bt = el('div', 'sc-blog-tools');
      var sbox = el('div', 'sc-searchbox');
      sbox.appendChild(ctx.icon('search'));
      var bl = el('label', 'sc-hide', B.search);
      bl.setAttribute('for', 'sc-blog-q');
      sbox.appendChild(bl);
      var bq = input('sc-blog-q', 'search', S.blog.q, 'blog-q', function (v) {
        ctx.set(function (st) {
          st.blog.q = v;
          st.blog.page = 0;
        });
      });
      bq.placeholder = B.search;
      sbox.appendChild(bq);
      bt.appendChild(sbox);
      var cats = el('div', 'sc-chips');
      cats.setAttribute('role', 'group');
      cats.setAttribute('aria-label', B.kicker);
      B.cats.forEach(function (c, i) {
        var k = b(null, c, 'cat-' + i, function () {
          ctx.set(function (st) {
            st.blog.cat = i;
            st.blog.page = 0;
          });
        });
        k.setAttribute('aria-pressed', String(S.blog.cat === i));
        cats.appendChild(k);
      });
      bt.appendChild(cats);
      main.appendChild(bt);
      var q = S.blog.q.trim().toLowerCase();
      var found = [];
      B.posts.forEach(function (p, i) {
        if (S.blog.cat && p[2] !== S.blog.cat) return;
        if (q && (p[0] + ' ' + p[1]).toLowerCase().indexOf(q) === -1) return;
        found.push(i);
      });
      var pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
      var at = Math.min(S.blog.page, pages - 1);
      var list = el('div', 'sc-posts');
      list.setAttribute('aria-live', 'polite');
      found.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE).forEach(function (i) {
        list.appendChild(postCard(i, 'post-' + i));
      });
      if (found.length) main.appendChild(list);
      else {
        var empty = el('div', 'sc-empty');
        empty.setAttribute('role', 'status');
        empty.appendChild(ctx.icon('search'));
        empty.appendChild(el('span', null, B.none));
        empty.appendChild(
          b('sc-alt', B.reset, 'blog-reset', function () {
            ctx.set({ blog: { q: '', cat: 0, page: 0 } });
          })
        );
        main.appendChild(empty);
      }
      if (found.length > PER_PAGE) {
        var pager = el('div', 'sc-pager');
        pager.appendChild(el('span', null, fill(B.pageOf, { n: ctx.num(at + 1), total: ctx.num(pages) })));
        var pk = el('div');
        var prev = b('sc-alt sc-back', null, 'blog-prev', function () {
          ctx.set(function (st) {
            st.blog.page = Math.max(0, at - 1);
          });
        });
        prev.setAttribute('aria-label', B.prev);
        prev.appendChild(ctx.icon('arrow'));
        prev.disabled = at === 0;
        pk.appendChild(prev);
        var next = b('sc-alt', null, 'blog-next', function () {
          ctx.set(function (st) {
            st.blog.page = Math.min(pages - 1, at + 1);
          });
        });
        next.setAttribute('aria-label', B.next);
        next.appendChild(ctx.icon('arrow'));
        next.disabled = at === pages - 1;
        pk.appendChild(next);
        pager.appendChild(pk);
        main.appendChild(pager);
      }
    }

    // ---------- Article ----------
    if (S.page === 'article') {
      var R = T.article;
      var P = post(S.post);
      var crumbs = el('nav', 'sc-crumbs');
      crumbs.appendChild(
        b(null, R.crumbs[0], 'crumb-home', function (ev) {
          go('home', null, ev, true);
        })
      );
      crumbs.appendChild(ctx.icon('chevron'));
      crumbs.appendChild(
        b(null, R.crumbs[1], 'crumb-blog', function (ev) {
          go('blog', null, ev, true);
        })
      );
      crumbs.appendChild(ctx.icon('chevron'));
      crumbs.appendChild(el('span', null, P.title));
      main.appendChild(crumbs);
      var art = el('article', 'sc-article');
      art.appendChild(el('span', 'sc-kicker', T.blog.cats[P.cat]));
      art.appendChild(el('h1', null, P.title));
      var who = T.about.team[P.author];
      var meta = el('div', 'sc-meta');
      var by = el('span');
      by.appendChild(avatar(who[2]));
      by.appendChild(el('span', null, R.by + ' ' + who[0]));
      meta.appendChild(by);
      meta.appendChild(el('span', null, ctx.num(P.day) + ' ' + P.month));
      meta.appendChild(el('span', null, fill(T.blog.read, { n: ctx.num(P.minutes) })));
      art.appendChild(meta);
      var cover = el('div', 'sc-article-cover');
      cover.setAttribute('data-cat', String(P.cat));
      cover.setAttribute('aria-hidden', 'true');
      cover.setAttribute('data-opened', 'post-' + S.post);
      art.appendChild(cover);
      art.appendChild(el('p', null, R.intro));
      art.appendChild(el('h2', null, R.h1));
      art.appendChild(el('p', null, R.p1));
      art.appendChild(el('blockquote', null, R.quote));
      art.appendChild(el('h2', null, R.h2));
      var ol = el('ul');
      R.list.forEach(function (x) {
        ol.appendChild(el('li', null, x));
      });
      art.appendChild(ol);
      art.appendChild(el('p', null, R.p2));
      var tags = el('ul', 'sc-tags');
      R.tags.forEach(function (t) {
        tags.appendChild(el('li', null, '#' + t));
      });
      art.appendChild(tags);
      var share = el('div', 'sc-share');
      share.appendChild(el('strong', null, R.share[0]));
      share.appendChild(
        b('sc-alt', R.share[1], 'share-copy', function () {
          toast(R.copied);
        })
      );
      share.appendChild(b('sc-alt', R.share[2], 'share-x', null));
      share.appendChild(b('sc-alt', R.share[3], 'share-in', null));
      // How the link looks when it is sent in a chat (part C).
      var Sx = T.extra.share;
      var pv = b('sc-more', S.shareCard ? Sx.hide : Sx.key, 'share-preview', function () {
        ctx.set({ shareCard: !S.shareCard });
      });
      pv.setAttribute('aria-expanded', String(!!S.shareCard));
      share.appendChild(pv);
      art.appendChild(share);
      if (S.shareCard) {
        var card2 = ctx.shareCard({
          message: Sx.message,
          url: 'https://' + Sx.domain + '/blog/' + (S.post + 1),
          domain: Sx.domain,
          title: P.title,
          text: P.excerpt
        });
        if (card2) art.appendChild(card2);
      }
      var author = el('div', 'sc-author');
      author.appendChild(avatar(who[2]));
      var aw = el('span');
      aw.appendChild(el('strong', null, who[0]));
      aw.appendChild(el('small', null, who[1]));
      author.appendChild(aw);
      art.appendChild(author);

      // Comments: the two of the sample, then the ones added here.
      var C = R.comments;
      var all = C.items
        .map(function (c) {
          return { name: c[0], text: c[1], when: c[2], fresh: false };
        })
        .concat(
          S.comments
            .filter(function (c) {
              return c.post === S.post;
            })
            .map(function (c) {
              return { name: c.name, text: c.text, when: C.now, fresh: true };
            })
        );
      var cb = el('section', 'sc-block');
      cb.appendChild(el('h2', null, C.title + ' (' + ctx.num(all.length) + ')'));
      var cl = el('ul', 'sc-comments');
      all.forEach(function (c) {
        var li = el('li');
        if (c.fresh) li.setAttribute('data-new', 'true');
        li.appendChild(avatar(c.name.trim().charAt(0)));
        var d = el('div');
        var top2 = el('span', 'sc-meta');
        top2.appendChild(el('strong', null, c.name));
        top2.appendChild(el('small', null, c.when));
        d.appendChild(top2);
        d.appendChild(el('span', null, c.text));
        li.appendChild(d);
        cl.appendChild(li);
      });
      cb.appendChild(cl);
      var cf = el('div', 'sc-comment-form');
      var nf = el('div', 'sc-field');
      var nl = el('label', null, C.name);
      nl.setAttribute('for', 'sc-c-name');
      nf.appendChild(nl);
      var cn = input('sc-c-name', 'text', S.comment.name, 'c-name', function (v) {
        ctx.keep(function (st) {
          st.comment.name = v;
        });
      });
      nf.appendChild(cn);
      cf.appendChild(nf);
      var tf = el('div', 'sc-field');
      var tl = el('label', null, C.text);
      tl.setAttribute('for', 'sc-c-text');
      tf.appendChild(tl);
      var ct = el('textarea', 'sc-input');
      ct.id = 'sc-c-text';
      ct.value = S.comment.text;
      key(ct, 'c-text');
      ct.addEventListener('input', function () {
        ctx.keep(function (st) {
          st.comment.text = ct.value;
        });
      });
      tf.appendChild(ct);
      cf.appendChild(tf);
      if (S.comment.error) {
        cn.setAttribute('aria-describedby', 'sc-c-err');
        var ce = el('span', 'sc-msg', C.error);
        ce.id = 'sc-c-err';
        ce.setAttribute('role', 'alert');
        ce.setAttribute('data-tone', 'danger');
        cf.appendChild(ce);
      }
      cf.appendChild(
        recipe(C.send, 'c-send', function () {
          var name = S.comment.name.trim();
          var text = S.comment.text.trim();
          if (!name || !text) return ctx.set({ comment: { name: S.comment.name, text: S.comment.text, error: true } });
          ctx.set(function (st) {
            st.comments = st.comments.concat([{ post: st.post, name: name, text: text }]);
            st.comment = { name: '', text: '', error: false };
          });
          toast(C.added);
        })
      );
      cb.appendChild(cf);
      art.appendChild(cb);
      main.appendChild(art);

      var rb = el('section', 'sc-block');
      rb.appendChild(head(R.related));
      var rel = el('div', 'sc-posts');
      var others = T.blog.posts
        .map(function (p, i) {
          return i;
        })
        .filter(function (i) {
          return i !== S.post;
        })
        .sort(function (x, y) {
          return (T.blog.posts[y][2] === P.cat) - (T.blog.posts[x][2] === P.cat);
        })
        .slice(0, 2);
      others.forEach(function (i) {
        rel.appendChild(postCard(i, 'related-' + i));
      });
      rb.appendChild(rel);
      main.appendChild(rb);
    }

    // ---------- Contact ----------
    if (S.page === 'contact') {
      var K = T.contact;
      var c = S.contact;
      main.appendChild(pageTitle(K.kicker, K.title, K.lead));
      var wrap = el('div', 'sc-contact');
      var form = el('section', 'sc-form');
      form.setAttribute('aria-labelledby', 'sc-contact-title');
      var ftitle = el('h2', 'sc-hide', K.kicker);
      ftitle.id = 'sc-contact-title';
      form.appendChild(ftitle);
      if (c.phase === 'done') {
        var done = el('div', 'sc-done');
        done.setAttribute('role', 'status');
        done.appendChild(ctx.icon('check'));
        done.appendChild(el('h2', null, fill(K.doneTitle, { name: c.name.trim() })));
        var dp = el('p');
        var parts = K.doneText.split('{email}');
        dp.appendChild(document.createTextNode(parts[0]));
        dp.appendChild(el('bdi', null, c.email.trim()));
        dp.appendChild(document.createTextNode(parts[1] || ''));
        done.appendChild(dp);
        done.appendChild(
          b('sc-alt', K.again, 'contact-again', function (ev) {
            var shadow = rootOf(ev);
            ctx.set({ contact: freshContact(0) });
            focusKey(shadow, 'ct-name');
          })
        );
        form.appendChild(done);
      } else {
        var busy = c.phase === 'sending';
        var row = el('div', 'sc-row');
        var fields = [
          ['name', K.name, 'text', 0],
          ['email', K.email, 'email', 1]
        ];
        fields.forEach(function (f) {
          var box = el('div', 'sc-field');
          var l = el('label', null, f[1]);
          l.setAttribute('for', 'sc-ct-' + f[0]);
          box.appendChild(l);
          var inp = input('sc-ct-' + f[0], f[2], c[f[0]], 'ct-' + f[0], function (v) {
            ctx.keep(function (st) {
              st.contact[f[0]] = v;
            });
          });
          if (f[0] === 'email') inp.dir = 'ltr';
          inp.disabled = busy;
          box.appendChild(inp);
          if (c.errors[f[3]]) {
            inp.setAttribute('aria-invalid', 'true');
            inp.setAttribute('aria-describedby', 'sc-ct-err-' + f[3]);
            var e = el('span', 'sc-msg', K.errors[f[3]]);
            e.id = 'sc-ct-err-' + f[3];
            e.setAttribute('data-tone', 'danger');
            box.appendChild(e);
          }
          row.appendChild(box);
        });
        form.appendChild(row);
        var row2 = el('div', 'sc-row');
        var pf = el('div', 'sc-field');
        var plab = el('label');
        plab.setAttribute('for', 'sc-ct-phone');
        plab.appendChild(document.createTextNode(K.phone + ' '));
        plab.appendChild(el('small', null, '(' + K.optional + ')'));
        pf.appendChild(plab);
        var ph = input('sc-ct-phone', 'tel', c.phone, 'ct-phone', function (v) {
          ctx.keep(function (st) {
            st.contact.phone = v;
          });
        });
        ph.dir = 'ltr';
        ph.placeholder = ctx.telText('0501234567');
        ph.disabled = busy;
        pf.appendChild(ph);
        row2.appendChild(pf);
        var sf = el('div', 'sc-field');
        var sl = el('label', null, K.subject);
        sl.setAttribute('for', 'sc-ct-subject');
        sf.appendChild(sl);
        var sel = el('select', 'sc-input');
        sel.id = 'sc-ct-subject';
        key(sel, 'ct-subject');
        [K.general]
          .concat(
            T.services.list.map(function (x) {
              return x[0];
            })
          )
          .forEach(function (name, i) {
            var o = el('option', null, name);
            o.value = String(i);
            if (i === c.subject) o.selected = true;
            sel.appendChild(o);
          });
        sel.disabled = busy;
        sel.addEventListener('change', function () {
          ctx.keep(function (st) {
            st.contact.subject = Number(sel.value);
          });
        });
        sf.appendChild(sel);
        row2.appendChild(sf);
        form.appendChild(row2);
        var mf = el('div', 'sc-field');
        var ml = el('label', null, K.message);
        ml.setAttribute('for', 'sc-ct-message');
        mf.appendChild(ml);
        var msg = el('textarea', 'sc-input');
        msg.id = 'sc-ct-message';
        msg.value = c.message;
        msg.disabled = busy;
        key(msg, 'ct-message');
        msg.addEventListener('input', function () {
          ctx.keep(function (st) {
            st.contact.message = msg.value;
          });
        });
        mf.appendChild(msg);
        if (c.errors[2]) {
          msg.setAttribute('aria-invalid', 'true');
          msg.setAttribute('aria-describedby', 'sc-ct-err-2');
          var me = el('span', 'sc-msg', K.errors[2]);
          me.id = 'sc-ct-err-2';
          me.setAttribute('data-tone', 'danger');
          mf.appendChild(me);
        }
        form.appendChild(mf);
        if (busy) {
          var wait = el('div', 'sc-sending');
          wait.setAttribute('role', 'status');
          wait.appendChild(el('span', 'sc-spinner'));
          wait.appendChild(el('span', null, K.sending));
          form.appendChild(wait);
        } else {
          var send = recipe(K.send, 'ct-send', function (ev) {
            var cur = S.contact;
            var errors = [!cur.name.trim(), !EMAIL.test(cur.email.trim()), cur.message.trim().length < 10];
            var shadow = rootOf(ev);
            if (errors.indexOf(true) !== -1) {
              ctx.set(function (st) {
                st.contact.errors = errors;
              });
              focusKey(shadow, 'ct-' + ['name', 'email', 'message'][errors.indexOf(true)]);
              return;
            }
            ctx.set(function (st) {
              st.contact.errors = [false, false, false];
              st.contact.phase = 'sending';
            });
            ctx.later(900, function (st) {
              if (st.contact.phase === 'sending') st.contact.phase = 'done';
            });
          });
          send.style.justifySelf = 'start';
          form.appendChild(send);
        }
      }
      wrap.appendChild(form);
      var side = el('div', 'sc-info');
      K.info.forEach(function (x) {
        var card = el('div', 'sc-info-card');
        card.appendChild(ctx.icon(x[0]));
        var tx = el('span');
        tx.appendChild(el('small', null, x[1]));
        var v = el('strong');
        var vb = el('bdi');
        vb.appendChild(ctx.rich(x[2], { address: ctx.address(ADDRESS), phone: ctx.tel(PHONE) }));
        v.appendChild(vb);
        tx.appendChild(v);
        card.appendChild(tx);
        side.appendChild(card);
      });
      var map = el('div', 'sc-map');
      map.setAttribute('role', 'img');
      map.setAttribute('aria-label', K.map);
      var ra = el('span', 'sc-road');
      ra.setAttribute('data-way', 'a');
      map.appendChild(ra);
      var rb2 = el('span', 'sc-road');
      rb2.setAttribute('data-way', 'b');
      map.appendChild(rb2);
      var pin = el('span', 'sc-pin');
      pin.appendChild(ctx.icon('home'));
      pin.appendChild(el('span', null, K.pin));
      map.appendChild(pin);
      side.appendChild(map);
      wrap.appendChild(side);
      main.appendChild(wrap);
      var fb = el('section', 'sc-block');
      fb.appendChild(head(K.faqTitle));
      fb.appendChild(faqList(K.faq, 'cfaq-'));
      main.appendChild(fb);
    }

    // ---------- The extra pages (add-ons batch 5, part C) ----------
    var X = T.extra;
    function plural(forms, n) {
      var rule;
      try {
        rule = n === 0 ? 'zero' : new Intl.PluralRules(ctx.lang).select(n);
      } catch (e) {
        rule = n === 1 ? 'one' : 'other';
      }
      return fill(forms[rule] || forms.other, { n: ctx.num(n) });
    }
    // The pages and the posts a search finds (the dialog's and the results page's).
    function hitsOf(q) {
      var term = q.trim().toLowerCase();
      var pages = T.nav.filter(function (n) {
        return term && n[1].toLowerCase().indexOf(term) !== -1;
      });
      var posts = [];
      T.blog.posts.forEach(function (p, i) {
        if (term && (p[0] + ' ' + p[1]).toLowerCase().indexOf(term) !== -1) posts.push(i);
      });
      return { pages: pages, posts: posts };
    }

    // A missing page (a link that no longer works): what happened, the search and the pages people visit most.
    if (S.page === 'missing') {
      var Ms = X.missing;
      var ms = el('section', 'sc-missing');
      var code = el('p', 'sc-missing-code', Ms.code);
      code.setAttribute('aria-hidden', 'true');
      ms.appendChild(code);
      var mh = el('h1', null, Ms.title);
      mh.tabIndex = -1;
      key(mh, 'page-title');
      ms.appendChild(mh);
      ms.appendChild(el('p', null, Ms.lead));
      var mk = el('div', 'sc-row');
      mk.appendChild(
        recipe(Ms.home, 'missing-home', function (ev) {
          go('home', null, ev);
        })
      );
      var ms2 = b('sc-alt', null, 'missing-search', openSearch);
      ms2.appendChild(ctx.icon('search'));
      ms2.appendChild(el('span', null, Ms.search));
      mk.appendChild(ms2);
      ms.appendChild(mk);
      ms.appendChild(el('h2', null, Ms.links));
      var xLinks = el('ul', 'sc-links');
      T.nav.slice(1).forEach(function (n) {
        var li = el('li');
        li.appendChild(
          b('sc-more', n[1], 'missing-' + n[0], function (ev) {
            go(n[0], null, ev);
          })
        );
        xLinks.appendChild(li);
      });
      ms.appendChild(xLinks);
      main.appendChild(ms);
    }

    // The search results: the search field, how many were xFound, the pages and the posts, or what to try.
    if (S.page === 'results') {
      var Rs = X.results;
      var rq = S.rq.trim();
      main.appendChild(pageTitle(Rs.kicker, rq ? fill(Rs.title, { q: rq }) : Rs.titleEmpty, null));
      var rf = el('div', 'sc-results-form');
      var rl = el('label', 'sc-hide', T.search.label);
      rl.setAttribute('for', 'sc-results-q');
      rf.appendChild(rl);
      var rin = input('sc-results-q', 'search', S.rq, 'results-q', function (v) {
        ctx.keep(function (st) {
          st.rqNext = v;
        });
      });
      rin.placeholder = T.search.placeholder;
      var runSearch = function () {
        ctx.set({ rq: rin.value });
      };
      rin.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        runSearch();
      });
      rf.appendChild(rin);
      rf.appendChild(recipe(Rs.button, 'results-go', runSearch));
      main.appendChild(rf);
      var xFound = hitsOf(rq);
      var n = xFound.pages.length + xFound.posts.length;
      var count = el('p', 'sc-count', plural(Rs.count, n));
      count.setAttribute('role', 'status');
      count.setAttribute('data-count', String(n));
      main.appendChild(count);
      if (xFound.pages.length) {
        var rp = el('ul', 'sc-hits');
        xFound.pages.forEach(function (pg) {
          var li = el('li');
          var hk = b(null, null, 'res-' + pg[0], function (ev) {
            go(pg[0], null, ev);
          });
          hk.appendChild(el('small', null, Rs.page));
          hk.appendChild(el('strong', null, pg[1]));
          li.appendChild(hk);
          rp.appendChild(li);
        });
        main.appendChild(rp);
      }
      if (xFound.posts.length) {
        var rpo = el('div', 'sc-posts');
        xFound.posts.forEach(function (i) {
          rpo.appendChild(postCard(i, 'res-post-' + i));
        });
        main.appendChild(rpo);
      }
      if (!n && rq) {
        var re = el('div', 'sc-empty');
        re.appendChild(ctx.icon('search'));
        re.appendChild(el('p', null, fill(Rs.none, { q: rq })));
        main.appendChild(re);
      }
    }

    // The privacy policy: its date, the contents (each one goes to its part) and the parts.
    if (S.page === 'privacy') {
      var Pv = X.privacy;
      main.appendChild(
        pageTitle(
          Pv.kicker,
          Pv.title,
          fill(Pv.updated, {
            date: ctx.date(new Date(2026, 10, 1), { day: 'numeric', month: 'long', year: 'numeric' })
          })
        )
      );
      var legal = el('div', 'sc-legal');
      var toc = el('nav', 'sc-toc');
      toc.setAttribute('aria-labelledby', 'sc-toc-h');
      toc.setAttribute('data-anchor', 'pv-toc');
      var th = el('h2', null, Pv.toc);
      th.id = 'sc-toc-h';
      toc.appendChild(th);
      var tol = el('ol');
      Pv.sections.forEach(function (x) {
        var li = el('li');
        li.appendChild(
          b(null, x[1], 'toc-' + x[0], function (ev) {
            var shadow = rootOf(ev);
            ctx.reveal('[data-anchor="pv-' + x[0] + '"]');
            focusKey(shadow, 'pv-' + x[0]);
          })
        );
        tol.appendChild(li);
      });
      toc.appendChild(tol);
      legal.appendChild(toc);
      var xBody = el('div', 'sc-legal-body');
      Pv.sections.forEach(function (x) {
        var sec = el('section');
        sec.setAttribute('data-anchor', 'pv-' + x[0]);
        sec.setAttribute('aria-labelledby', 'sc-pv-' + x[0]);
        var h = el('h2', null, x[1]);
        h.id = 'sc-pv-' + x[0];
        h.tabIndex = -1;
        key(h, 'pv-' + x[0]);
        sec.appendChild(h);
        sec.appendChild(el('p', null, x[2]));
        sec.appendChild(
          b('sc-more', Pv.top, 'pv-top-' + x[0], function (ev) {
            var shadow = rootOf(ev);
            ctx.reveal('[data-anchor="pv-toc"]');
            focusKey(shadow, 'toc-' + x[0]);
          })
        );
        xBody.appendChild(sec);
      });
      legal.appendChild(xBody);
      main.appendChild(legal);
    }

    // The newsletter's email: how the message a subscriber receives looks.
    if (S.page === 'letter') {
      var Lt = X.letter;
      main.appendChild(pageTitle(Lt.kicker, Lt.title, Lt.lead));
      var mail = ctx.emailPreview({
        brand: ctx.brand,
        from: { name: ctx.brand, email: Lt.from },
        to: Lt.to,
        subject: fill(Lt.subject, { brand: ctx.brand }),
        preheader: Lt.preheader,
        title: Lt.heading,
        text: Lt.text,
        action: Lt.action,
        items: [0, 1, 2].map(function (i) {
          return { title: T.blog.posts[i][0], text: T.blog.posts[i][1] };
        }),
        why: fill(Lt.why, { brand: ctx.brand }),
        address: Lt.address
      });
      if (mail) main.appendChild(mail);
    }

    root.appendChild(main);

    // ---------- The footer ----------
    // The identity's footer: its links switch pages; the site's newsletter field and social keys are kept.
    var Ft = T.footer;
    var newsBox = el('div', 'sc-news');
    var nr = el('div', 'sc-news-row');
    var nlab = el('label', 'sc-hide', Ft.newsLabel);
    nlab.setAttribute('for', 'sc-news');
    nr.appendChild(nlab);
    var nin = input('sc-news', 'email', S.news.email, 'news-email', function (v) {
      ctx.keep(function (st) {
        st.news.email = v;
      });
    });
    nin.dir = 'ltr';
    nin.placeholder = Ft.newsPh;
    function subscribe() {
      var v = nin.value.trim();
      ctx.set({ news: { email: v, status: EMAIL.test(v) ? 'done' : 'error' } });
    }
    nin.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') subscribe();
    });
    if (S.news.status === 'error') {
      nin.setAttribute('aria-invalid', 'true');
      nin.setAttribute('aria-describedby', 'sc-news-msg');
    }
    nr.appendChild(nin);
    nr.appendChild(recipe(Ft.newsSend, 'news-send', subscribe));
    newsBox.appendChild(nr);
    if (S.news.status) {
      var nm = el('span', 'sc-msg', S.news.status === 'done' ? Ft.newsDone : Ft.newsErr);
      nm.id = 'sc-news-msg';
      nm.setAttribute('role', S.news.status === 'done' ? 'status' : 'alert');
      nm.setAttribute('data-tone', S.news.status === 'done' ? 'success' : 'danger');
      newsBox.appendChild(nm);
      // The email the subscriber will receive (part C).
      if (S.news.status === 'done')
        newsBox.appendChild(
          b('sc-more', T.extra.letter.view, 'news-view', function (ev) {
            go('letter', null, ev);
          })
        );
    }
    root.appendChild(
      ctx.footer({
        about: Ft.about,
        columns: Ft.columns.concat([T.extra.column]).map(function (col) {
          return {
            title: col[0],
            links: col[1].map(function (x, xi) {
              return {
                id: xi,
                label: x[1],
                onClick: function (ev) {
                  go(x[0], null, ev);
                }
              };
            })
          };
        }),
        newsletter: { title: Ft.newsTitle, text: null, form: newsBox },
        social: Ft.social.map(function (x, i) {
          return { label: x, k: 'social-' + i };
        }),
        socialTitle: Ft.socialTitle,
        rights: Ft.rights,
        legal: [],
        toTop: {
          label: Ft.top,
          k: 'up',
          onClick: function () {
            ctx.reveal(0);
          }
        }
      })
    );

    // ---------- The layer: the search, the drawer, the toast ----------
    function overlay(kind) {
      var o = el('div', 'sc-overlay');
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
      d.setAttribute('aria-labelledby', 'sc-dlg-' + name);
      var hd = el('div', 'sc-dialog-head');
      var h = el('h2', null, title);
      h.id = 'sc-dlg-' + name;
      hd.appendChild(h);
      hd.appendChild(
        iconKey('sc-close', 'close', closeLabel, 'close-' + name, function (ev) {
          closing(rootOf(ev));
        })
      );
      d.appendChild(hd);
      return d;
    }

    if (S.search) {
      var Q = T.search;
      var so = overlay('search');
      var sd = dialogBox('sc-dialog', Q.label, 'search', Q.close);
      var box2 = el('div', 'sc-searchbox');
      box2.appendChild(ctx.icon('search'));
      var lab2 = el('label', 'sc-hide', Q.label);
      lab2.setAttribute('for', 'sc-search-q');
      box2.appendChild(lab2);
      var sq = input('sc-search-q', 'search', S.q, 'search-q', function (v) {
        ctx.set({ q: v });
      });
      sq.placeholder = Q.placeholder;
      sq.setAttribute('data-first', 'true');
      // Enter opens the results page (part C).
      sq.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || !S.q.trim()) return;
        // (The focus moves to the header's key: the Enter must not press it too.)
        e.preventDefault();
        var q0 = S.q;
        go(
          'results',
          function (st) {
            st.rq = q0;
          },
          e
        );
      });
      sq.setAttribute('aria-controls', 'sc-results');
      box2.appendChild(sq);
      sd.appendChild(box2);
      var res = el('div', 'sc-results');
      res.id = 'sc-results';
      res.setAttribute('aria-live', 'polite');
      res.setAttribute('data-scroll', 'results');
      var term = S.q.trim().toLowerCase();
      var pageHits = T.nav.filter(function (n) {
        return !term || n[1].toLowerCase().indexOf(term) !== -1;
      });
      var postHits = [];
      T.blog.posts.forEach(function (p, i) {
        if (!term ? i < 3 : (p[0] + ' ' + p[1]).toLowerCase().indexOf(term) !== -1) postHits.push(i);
      });
      if (pageHits.length) {
        res.appendChild(el('small', null, Q.pages));
        pageHits.forEach(function (n) {
          var r = b(null, null, 'hit-' + n[0], function (ev) {
            go(n[0], null, ev);
          });
          r.appendChild(ctx.icon('home'));
          r.appendChild(el('span', null, n[1]));
          res.appendChild(r);
        });
      }
      if (postHits.length) {
        res.appendChild(el('small', null, Q.posts));
        postHits.forEach(function (i) {
          var r = b(null, null, 'hit-post-' + i, function (ev) {
            go(
              'article',
              function (st) {
                st.post = i;
              },
              ev
            );
          });
          r.appendChild(ctx.icon('arrow'));
          r.appendChild(el('span', null, T.blog.posts[i][0]));
          res.appendChild(r);
        });
      }
      if (!pageHits.length && !postHits.length) res.appendChild(el('p', null, fill(Q.none, { q: S.q.trim() })));
      if (term) {
        var q1 = S.q;
        res.appendChild(
          b('sc-more', T.extra.results.all, 'search-all', function (ev) {
            go(
              'results',
              function (st) {
                st.rq = q1;
              },
              ev
            );
          })
        );
      }
      sd.appendChild(res);
      so.appendChild(sd);
      ctx.layer.appendChild(so);
    }

    // Opened on one screen by visit(): once this drawing is on screen, the window scrolls to that screen's block.
    if (S.jump) {
      var wanted = S.jump;
      S.jump = null;
      Promise.resolve().then(function () {
        if (main.isConnected) ctx.reveal('[data-block="' + wanted + '"]');
      });
    }

    // The site extras the identity chooses: the WhatsApp key and back to the top.
    ctx.whatsapp();
    ctx.toTop();

    if (S.toast) {
      var toasts = el('div', 'sc-toasts');
      var tt = el('div', 'sc-toast');
      tt.setAttribute('role', 'status');
      tt.appendChild(ctx.icon('check'));
      tt.appendChild(el('span', null, S.toast));
      toasts.appendChild(tt);
      ctx.layer.appendChild(toasts);
    }

    // Esc closes the search or the drawer; Tab stays inside them while they are open.
    ctx.layer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && (S.search || S.drawer)) {
        e.preventDefault();
        closing(e.currentTarget.getRootNode());
        return;
      }
      if (e.key !== 'Tab') return;
      var boxes = e.currentTarget.querySelectorAll('[role="dialog"]');
      var box = boxes[boxes.length - 1];
      if (!box) return;
      var list = box.querySelectorAll('button, input');
      if (!list.length) return;
      var active = e.currentTarget.getRootNode().activeElement;
      if (e.shiftKey && active === list[0]) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && active === list[list.length - 1]) {
        e.preventDefault();
        list[0].focus();
      }
    });

    turn.end(root);
    return root;
  }

  // The «Screens» panel (blueprints/company.js, blueprints/portfolio.js): moves the state to a screen of the website
  // and returns true, or false for a screen this example does not draw. Closes the search, the menu, the toast and the
  // share card; a sent or sending contact form starts again. The quote request is the contact form with the last
  // service chosen (as the services page's «request a quote» opens it). The portfolio's work gallery is the home's
  // projects gallery with every group shown, scrolled into view once drawn (as «see our work» does).
  var SCREENS = {
    home: 'home',
    work: 'home',
    services: 'services',
    about: 'about',
    blog: 'blog',
    contact: 'contact',
    quote: 'contact',
    notFound: 'missing'
  };
  function visit(s, screen) {
    if (!Object.prototype.hasOwnProperty.call(SCREENS, screen)) return false;
    s.page = SCREENS[screen];
    s.drawer = false;
    s.search = false;
    s.q = '';
    s.opener = null;
    s.toast = null;
    s.shareCard = false;
    s.jump = screen === 'work' ? 'works' : null;
    if (screen === 'work') s.work = 0;
    if (screen === 'blog') s.blog = { q: '', cat: 0, page: 0 };
    if (screen === 'contact' || screen === 'quote') {
      var subject = screen === 'quote' ? s.svc + 1 : 0;
      if (s.contact.phase !== 'form') s.contact = freshContact(subject);
      s.contact.subject = subject;
      s.contact.errors = [false, false, false];
    }
    return true;
  }

  H.scenes.site = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);

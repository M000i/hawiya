/*
 * Preview scene «course»: the landing page of an online course (owner's request, 2026-11-30: «every project type at
 * least 5 examples», landing pages «with animation and the things they usually have»). Browser:
 * window.Hawiya.scenes.course.
 *
 * One long page that works: a launch-offer bar whose countdown ticks every second (its text nodes are written in
 * place while they are on screen; the scene is drawn again only once, when the offer ends and the price goes back to
 * full); a header that stays at the top, whose links scroll the window to their sections and mark the one in view (a
 * menu key opens them in a side drawer on a narrow preview); the hero with the rating, the students, the course's
 * facts, «Enroll» and «Watch the trailer» (a video dialog with a player: play and pause, a seek bar, the time, mute,
 * speed, chapters); what you will learn, who it is for; the curriculum in an accordion (open all / close all,
 * lessons with their length and type, free previews that open the player, totals that add up from the lessons); the
 * instructor with numbers that count up; students' projects with a filter and a viewer; reviews with a five-bar
 * breakdown that filters them, «show more» with a short loading; the individual price (old and new, what it holds,
 * the money-back guarantee) and the team price whose seat stepper recalculates the total; an enrollment dialog in
 * steps (details with validation, a payment method: a sample card form with format checks, a phone wallet or a bank
 * transfer, then the welcome with «Start the first lesson»); a certificate that takes the visitor's name; questions;
 * the closing call; the footer; and an «Enroll» bar that slides in at the bottom once the hero has scrolled away.
 * Sections rise into view as the window reaches them; the reduce-motion rule shows them at once.
 *
 * The text below is sample content of the product being designed, in both preview languages; it is not the tool's
 * own interface text (that lives in picker/i18n/). The scene builds its DOM with createElement and textContent only
 * (the few line icons the identity's set has no meaning for are SVG paths made with createElementNS); buttons and
 * cards come from the chosen library recipes through ctx.button / ctx.card. What the user did lives in ctx.state
 * (preview.js keeps it through new identities, languages and modes). Styles use only the identity's CSS variables and
 * logical properties.
 */
(function (global) {
  'use strict';

  var H = (global.Hawiya = global.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  var TEXT = {
    ar: {
      course: 'تصميم تجربة المستخدم من الصفر',
      time: { h: '{h} س', m: '{m} د', hm: '{h} س {m} د' },
      bar: {
        label: 'عرض الإطلاق',
        text: 'خصم {off} على الدورة ينتهي خلال',
        units: ['يوم', 'ساعة', 'دقيقة', 'ثانية'],
        timer: 'الوقت المتبقي على نهاية الخصم',
        action: 'احجز مقعدك',
        ended: 'انتهى عرض الإطلاق، ويمكنك التسجيل بالسعر الكامل في أي وقت.'
      },
      nav: ['ما ستتعلمه', 'المنهج', 'المدرّبة', 'الآراء', 'الأسعار'],
      enroll: 'سجّل الآن',
      resume: 'تابع التعلّم',
      menu: ['القائمة', 'إغلاق القائمة'],
      hero: {
        badge: 'الأكثر مبيعًا',
        updated: 'محدّثة في نوفمبر 2026',
        lead: 'تعلّم كيف تفهم المستخدمين وتحوّل احتياجاتهم إلى تصاميم واضحة: من أول مقابلة إلى نموذج تفاعلي في Figma، ثم دراسة حالة تضيفها إلى ملف أعمالك. لا تحتاج أي خبرة سابقة.',
        reviews: '({n} تقييمًا)',
        students: '{n} طالبًا مسجّلًا',
        with: 'مع',
        facts: [
          ['المستوى', 'مبتدئ، بلا خبرة سابقة'],
          ['المدة', '{time} في {lessons}'],
          ['اللغة', 'العربية، مع ترجمة إنجليزية'],
          ['الشهادة', 'شهادة إتمام قابلة للتحقق']
        ],
        trailer: 'شاهد المقدمة',
        guarantee: 'ضمان استرداد كامل خلال {d} يومًا'
      },
      card: {
        play: 'شغّل مقدمة الدورة',
        length: 'مقدمة الدورة',
        off: 'خصم {off}',
        ends: 'ينتهي العرض خلال',
        title: 'تشمل الدورة',
        items: [
          '{video} من الفيديو عند الطلب',
          'تمارين عملية ومشروع نهائي',
          'ملفات وقوالب Figma للتحميل',
          'وصول مدى الحياة وشهادة إتمام'
        ],
        wish: ['أضف إلى المفضلة', 'في مفضلتك'],
        wished: ['أضفنا الدورة إلى مفضلتك.', 'أزلنا الدورة من مفضلتك.']
      },
      stats: ['طالب وطالبة', 'متوسط التقييم', 'أنهوا الدورة', 'مشروع في ملفات أعمالهم'],
      logos: { title: 'يعمل خرّيجونا في', names: ['مسار', 'بوابة', 'قمرة', 'نقطة', 'رحلة'] },
      lessonsCount: '{n} درسًا',
      learn: {
        kicker: 'ما ستتعلمه',
        title: 'مهارات تبني بها أول دراسة حالة لك',
        items: [
          'تخطّط لبحث مستخدم وتجري مقابلات تكشف ما يحتاجه الناس فعلًا',
          'تحوّل نتائج البحث إلى شخصيات ورحلات مستخدم واضحة',
          'ترتّب المحتوى بفرز البطاقات وتبني مخطط الموقع',
          'ترسم إطارات سلكية باليد ثم تنقلها إلى Figma',
          'تبني نموذجًا تفاعليًا يُجرَّب على الجوال',
          'تختبر التصميم مع مستخدمين وتحلّل النتائج',
          'تكتب دراسة حالة مقنعة لملف أعمالك',
          'تعرض عملك وتشرح قراراتك في مقابلة التوظيف'
        ],
        forTitle: 'لمن هذه الدورة؟',
        who: [
          ['من يبدأ من الصفر', 'لا تحتاج خبرة في التصميم ولا برامج مدفوعة.'],
          ['المصمّم الجرافيكي', 'تنقل مهارتك البصرية إلى تصميم المنتجات الرقمية.'],
          ['المطوّر ومدير المنتج', 'تفهم كيف تُتخذ قرارات التصميم وتتحدث لغة فريقك.'],
          ['صاحب المشروع الناشئ', 'تختبر فكرتك مع مستخدمين قبل أن تنفق على البرمجة.']
        ],
        needTitle: 'ما تحتاجه',
        needs: ['حاسوب واتصال بالإنترنت', 'حساب مجاني في Figma', 'ساعتان في الأسبوع تقريبًا']
      },
      curriculum: {
        kicker: 'المنهج',
        title: 'ست وحدات تأخذك خطوة بخطوة',
        totals: '{modules} وحدات · {lessons} · {time}',
        free: '{n} دروس بمعاينة مجانية',
        expand: 'فتح الكل',
        collapse: 'إغلاق الكل',
        module: 'الوحدة {n}',
        meta: '{n} دروس · {time}',
        types: {
          video: 'فيديو',
          quiz: 'اختبار قصير',
          task: 'تمرين عملي',
          file: 'ملف للتحميل',
          project: 'مشروع'
        },
        preview: 'معاينة مجانية',
        watch: 'شاهد',
        locked: 'يُفتح بعد التسجيل',
        modules: [
          [
            'مدخل إلى تجربة المستخدم',
            [
              'ما تجربة المستخدم، ولماذا تهمّ؟',
              'الفرق بين تجربة المستخدم وواجهة المستخدم',
              'كيف يعمل المصمّم داخل الفريق',
              'اختبار: المفاهيم الأساسية'
            ]
          ],
          [
            'بحث المستخدم',
            [
              'التخطيط للبحث وصياغة أسئلته',
              'إجراء مقابلة ناجحة',
              'الاستبانات: متى تنفع وكيف تحلّلها',
              'تمرين: قابِل مستخدمًا حقيقيًا'
            ]
          ],
          [
            'من البحث إلى القرار',
            ['بناء الشخصيات من البيانات', 'رسم رحلة المستخدم', 'صياغة المشكلة التي ستحلّها', 'قالب رحلة المستخدم']
          ],
          [
            'هندسة المعلومات والإطارات السلكية',
            [
              'فرز البطاقات',
              'مخطط الموقع وتدفّق المهام',
              'إطارات سلكية باليد',
              'من الورق إلى Figma',
              'تمرين: صمّم ثلاث شاشات'
            ]
          ],
          [
            'النماذج الأولية والاختبار',
            [
              'نموذج تفاعلي في Figma',
              'اختبار قابلية الاستخدام',
              'قراءة النتائج وتحسين التصميم',
              'اختبار: التصميم والاختبار'
            ]
          ],
          [
            'المشروع النهائي وملف الأعمال',
            ['اختيار مشروعك', 'كتابة دراسة الحالة', 'بناء ملف أعمالك', 'المشروع النهائي: من البحث إلى النموذج']
          ]
        ]
      },
      coach: {
        kicker: 'المدرّبة',
        title: 'تعلّم من مصمّمة تعمل في الميدان',
        name: 'نورة العتيبي',
        letter: 'ن',
        role: 'مصمّمة منتجات أولى ومدرّبة',
        bio: [
          'صمّمت نورة تطبيقات يستخدمها ملايين الناس في بنوك ومتاجر ومنصات حكومية، وقادت فرق تصميم في شركات ناشئة وكبيرة.',
          'تؤمن بأن التصميم الجيد يبدأ من الإصغاء للناس لا من الأدوات، ولذلك تبني كل درس حول مشكلة حقيقية.'
        ],
        stats: ['تقييم دوراتها', 'طالب وطالبة', 'دورات منشورة', 'سنة في التصميم'],
        follow: ['تابِع نورة', 'تتابع نورة'],
        followed: 'ستصلك دورات نورة الجديدة أولًا.'
      },
      works: {
        kicker: 'من أعمال الطلاب',
        title: 'مشاريع بناها طلاب الدورة',
        filters: ['الكل', 'تطبيقات جوال', 'مواقع', 'لوحات تحكم'],
        by: 'تصميم {name}',
        of: 'المشروع {n} من {total}',
        prev: 'المشروع السابق',
        next: 'المشروع التالي',
        close: 'إغلاق',
        items: [
          [
            'تطبيق حجز مواعيد العيادات',
            'لمى الشهري',
            'قلّلت لمى خطوات الحجز من سبع إلى ثلاث بعد أن اختبرته مع ثمانية مرضى.'
          ],
          [
            'متجر قهوة مختصة',
            'عبدالله الزهراني',
            'صفحة منتج جديدة جعلت إضافة القهوة إلى السلة أسرع في كل جلسات الاختبار.'
          ],
          ['لوحة متابعة الشحنات', 'ريم الدوسري', 'لوحة تُظهر الشحنات المتأخرة أولًا، ليتصرف فريق العمليات قبل العميل.'],
          ['تطبيق ادخار للطلاب', 'فهد المطيري', 'أهداف ادخار صغيرة مع تذكير أسبوعي ورسوم بيانية بسيطة.'],
          ['موقع جمعية خيرية', 'سارة القحطاني', 'تبرّع في دقيقة من أي جوال، مع تقرير شهري يصل المتبرّع.'],
          ['لوحة مدرسة لمتابعة الحضور', 'يوسف الغامدي', 'يسجّل المعلّم الحضور بلمسة واحدة لكل طالب، ويرى الغياب المتكرر.']
        ]
      },
      reviews: {
        kicker: 'آراء الطلاب',
        title: 'ماذا يقول من أنهوا الدورة',
        average: 'متوسط التقييم',
        count: '{n} تقييمًا',
        bars: ['{n} نجوم', '{n} نجوم', '{n} نجوم', 'نجمتان', 'نجمة واحدة'],
        all: 'كل المراجعات',
        showing: 'تظهر {shown} من {total}',
        empty: 'لا توجد مراجعات بهذا التقييم في هذه العيّنة.',
        more: 'عرض المزيد من المراجعات',
        loading: 'جارٍ تحميل المراجعات…',
        helpful: 'مفيدة ({n})',
        rated: 'التقييم {n} من 5',
        items: [
          [
            'منيرة الحربي',
            'قبل أسبوع',
            'بدأت من الصفر تمامًا، وبعد شهرين صار عندي دراسة حالة حقيقية. شرح نورة واضح وهادئ، والتمارين تشبه العمل الفعلي.',
            'م'
          ],
          [
            'خالد العنزي',
            'قبل أسبوعين',
            'كنت مطوّرًا ولا أفهم لماذا يغيّر المصمّمون رأيهم. الآن أشارك في جلسات البحث وأفهم القرارات.',
            'خ'
          ],
          [
            'هيا السبيعي',
            'قبل شهر',
            'محتوى ممتاز، تمنّيت لو كانت وحدة الاختبار أطول قليلًا. ومع ذلك أنصح بها كل من يبدأ.',
            'ه'
          ],
          [
            'تركي الشمري',
            'قبل شهر',
            'المشروع النهائي فتح لي باب أول مقابلة عمل، وملاحظات المدرّبة على مشروعي كانت دقيقة جدًا.',
            'ت'
          ],
          ['دانة الرشيد', 'قبل شهرين', 'الدورة جيدة للمبتدئين، لكنها بطيئة قليلًا لمن عنده خبرة في Figma.', 'د'],
          ['سلطان البقمي', 'قبل شهرين', 'أفضل ما فيها أنها بالعربية، وبأمثلة من تطبيقات نستخدمها كل يوم.', 'س'],
          [
            'أمل الزهراني',
            'قبل ثلاثة أشهر',
            'قوالب الملفات وحدها وفّرت علي أيامًا. أتمنى إضافة وحدة عن كتابة نصوص الواجهات.',
            'أ'
          ],
          ['ماجد العمري', 'قبل ثلاثة أشهر', 'توقعت تركيزًا أكبر على الأدوات، والدورة تركّز على طريقة التفكير أكثر.', 'م']
        ]
      },
      pricing: {
        kicker: 'الأسعار',
        title: 'سجّل وحدك أو مع فريقك',
        popular: 'الأكثر اختيارًا',
        save: 'وفّر {off}',
        vat: 'الأسعار شاملة ضريبة القيمة المضافة.',
        one: {
          name: 'فردي',
          for: 'لشخص واحد، ووصول مدى الحياة',
          items: [
            '{lessons} في {modules} وحدات',
            '{video} من الفيديو عند الطلب',
            'تمارين عملية ومشروع نهائي تراجعه المدرّبة',
            'ملفات وقوالب Figma للتحميل',
            'شهادة إتمام تضيفها إلى LinkedIn'
          ],
          enrolled: 'أنت مسجّل، تابع التعلّم'
        },
        guarantee: ['ضمان استرداد {d} يومًا', 'إن لم تناسبك الدورة، استرد المبلغ كاملًا خلال {d} يومًا، بلا أسئلة.'],
        team: {
          name: 'للفرق والشركات',
          for: 'حسابات لفريقك مع لوحة متابعة',
          seats: 'عدد المقاعد',
          less: 'مقعد أقل',
          more: 'مقعد أكثر',
          range: 'من {min} إلى {max}',
          perSeat: '{price} للمقعد',
          total: 'المجموع',
          bulk: 'من {n} مقاعد فأكثر: {price} للمقعد',
          bulkOn: 'طبّقنا سعر {n} مقاعد فأكثر.',
          items: [
            'كل ما في الخطة الفردية لكل عضو',
            'لوحة لمتابعة تقدّم الفريق',
            'فاتورة ضريبية باسم الشركة',
            'جلسة تعريفية مباشرة مع المدرّبة'
          ],
          action: 'سجّل فريقك'
        }
      },
      cert: {
        kicker: 'الشهادة',
        title: 'شهادة باسمك عند إتمام الدورة',
        lead: 'تُمنح بعد إنهاء الدروس والمشروع النهائي، ولها رابط تحقق تضيفه إلى ملفك في LinkedIn.',
        label: 'جرّب اسمك على الشهادة',
        placeholder: 'اكتب اسمك',
        heading: 'شهادة إتمام',
        given: 'تُمنح هذه الشهادة إلى',
        fallback: 'اسمك هنا',
        for: 'تقديرًا لإتمام دورة',
        hours: '{time} من المحتوى',
        by: 'المدرّبة',
        date: 'التاريخ',
        month: 'نوفمبر 2026',
        id: 'رقم الشهادة'
      },
      faq: {
        title: 'أسئلة شائعة',
        items: [
          ['هل أحتاج خبرة سابقة؟', 'لا. نبدأ من تعريف تجربة المستخدم، وكل أداة نستخدمها نشرحها من البداية.'],
          [
            'كم تحتاج من الوقت؟',
            'ينهيها أغلب الطلاب في ثمانية أسابيع بمعدّل ساعتين في الأسبوع، والمحتوى متاح لك مدى الحياة.'
          ],
          ['هل Figma مجاني؟', 'نعم، الخطة المجانية من Figma تكفي لكل تمارين الدورة.'],
          [
            'كيف يعمل ضمان الاسترداد؟',
            'إن لم تناسبك الدورة، اطلب الاسترداد خلال 30 يومًا من التسجيل وتعود إليك قيمتها كاملة.'
          ],
          [
            'هل أستطيع الدفع بالتحويل البنكي؟',
            'نعم، اختر التحويل البنكي عند الدفع، فنفتح لك الدورة فورًا ونمهلك ثلاثة أيام لإتمام التحويل.'
          ]
        ]
      },
      final: {
        title: 'ابدأ رحلتك في تصميم تجربة المستخدم اليوم',
        lead: 'انضم إلى أكثر من 12 ألف طالب، وتعلّم بالسرعة التي تناسبك.',
        note: 'ضمان استرداد 30 يومًا · وصول مدى الحياة'
      },
      foot: {
        about: 'أكاديمية عربية لتعلّم تصميم المنتجات الرقمية.',
        columns: [
          ['الدورة', ['المنهج', 'المدرّبة', 'الأسعار']],
          ['الأكاديمية', ['من نحن', 'كل الدورات', 'المدوّنة']],
          ['المساعدة', ['الأسئلة الشائعة', 'تواصل معنا', 'سياسة الاسترداد']]
        ],
        copy: 'جميع الحقوق محفوظة 2026',
        top: 'إلى الأعلى'
      },
      video: {
        trailer: 'مقدمة الدورة',
        chaptersTitle: 'فصول المقدمة',
        chapters: ['من أنا ولماذا هذه الدورة', 'ماذا ستتعلّم وكيف', 'مشروعك النهائي'],
        play: 'تشغيل',
        pause: 'إيقاف مؤقت',
        seek: 'موضع التشغيل',
        at: '{now} من {all}',
        mute: 'كتم الصوت',
        unmute: 'تشغيل الصوت',
        rate: 'سرعة التشغيل',
        where: 'الوحدة {m} · الدرس {l}',
        of: 'الدرس {n} من {total}',
        next: 'الدرس التالي',
        upsell: 'أعجبتك المعاينة؟ سجّل لتفتح الدروس كلها.',
        close: 'إغلاق'
      },
      enrollDialog: {
        title: 'التسجيل في الدورة',
        steps: ['بياناتك', 'الدفع', 'تم'],
        name: 'الاسم الكامل',
        nameHint: 'كما تريده أن يظهر على الشهادة.',
        email: 'البريد الإلكتروني',
        company: 'اسم الشركة',
        terms: 'أوافق على شروط الاستخدام وسياسة الاسترداد',
        next: 'متابعة إلى الدفع',
        back: 'رجوع',
        summary: 'ملخّص الطلب',
        planOne: 'خطة فردية',
        planTeam: 'خطة الفرق، عدد المقاعد: {n}',
        amount: 'المبلغ',
        method: 'طريقة الدفع',
        methods: [
          ['بطاقة', 'مدى أو فيزا أو ماستركارد'],
          ['محفظة الجوال', 'ادفع من محفظتك ببصمة أو رمز'],
          ['تحويل بنكي', 'نفتح الدورة فورًا ونمهلك 3 أيام']
        ],
        card: 'رقم البطاقة',
        exp: 'تاريخ الانتهاء',
        cvc: 'رمز الأمان',
        holders: ['0000 0000 0000 0000', 'MM/YY', '123'],
        demo: 'نموذج تجريبي: لا تكتب بيانات بطاقة حقيقية.',
        wallet: 'بعد الضغط على «ادفع» يصلك طلب الدفع في تطبيق المحفظة على جوالك.',
        bank: [
          ['البنك', 'بنك المثال'],
          ['اسم الحساب', ''],
          ['رقم الآيبان', 'SA00 0000 0000 0000 0000 0000'],
          ['رقم المرجع', 'UX-48213']
        ],
        bankNote: 'نفتح لك الدورة الآن، وأمامك ثلاثة أيام لإتمام التحويل.',
        pay: 'ادفع {amount}',
        confirm: 'أكّد الطلب',
        secure: 'اتصال مشفّر وآمن',
        paying: ['جارٍ تأكيد الدفع…', 'بانتظار موافقتك في تطبيق المحفظة…', 'جارٍ تأكيد طلبك…'],
        errors: [
          'اكتب اسمك كما تريده على الشهادة.',
          'اكتب بريدًا صحيحًا، مثل name@example.com',
          'اكتب اسم الشركة.',
          'وافق على الشروط لتتابع.',
          'رقم البطاقة 16 رقمًا.',
          'اكتب تاريخًا لم ينتهِ بعد، مثل 08/29.',
          'رمز الأمان 3 أرقام.'
        ],
        doneTitle: 'أهلًا بك في الدورة يا {name}!',
        done: [
          'دفعت {amount}، وأرسلنا الإيصال إلى {email}.',
          'دفعت {amount} من محفظتك، وأرسلنا الإيصال إلى {email}.',
          'فتحنا لك الدورة، وأرسلنا تفاصيل التحويل إلى {email}.'
        ],
        order: 'رقم الطلب',
        start: 'ابدأ الدرس الأول',
        later: 'لاحقًا',
        close: 'إغلاق'
      },
      sticky: { enrolled: 'أنت مسجّل في الدورة', start: 'ابدأ الدرس الأول' }
    },
    en: {
      course: 'UX design from zero',
      time: { h: '{h} h', m: '{m} min', hm: '{h} h {m} min' },
      bar: {
        label: 'Launch offer',
        text: '{off} off the course, ending in',
        units: ['days', 'hours', 'min', 'sec'],
        timer: 'Time left until the discount ends',
        action: 'Save your seat',
        ended: 'The launch offer has ended. You can still enroll at the full price at any time.'
      },
      nav: ['What you learn', 'Curriculum', 'Instructor', 'Reviews', 'Pricing'],
      enroll: 'Enroll now',
      resume: 'Continue learning',
      menu: ['Menu', 'Close the menu'],
      hero: {
        badge: 'Bestseller',
        updated: 'Updated November 2026',
        lead: 'Learn to understand users and turn what they need into clear designs: from the first interview to a clickable prototype in Figma, then a case study for your portfolio. No experience needed.',
        reviews: '({n} ratings)',
        students: '{n} students enrolled',
        with: 'With',
        facts: [
          ['Level', 'Beginner, no experience needed'],
          ['Length', '{time} in {lessons}'],
          ['Language', 'Arabic, with English subtitles'],
          ['Certificate', 'A certificate anyone can verify']
        ],
        trailer: 'Watch the trailer',
        guarantee: 'Full refund within {d} days'
      },
      card: {
        play: 'Play the course trailer',
        length: 'Course trailer',
        off: '{off} off',
        ends: 'The offer ends in',
        title: 'This course includes',
        items: [
          '{video} of on-demand video',
          'Practical exercises and a final project',
          'Figma files and templates to download',
          'Lifetime access and a certificate'
        ],
        wish: ['Add to wishlist', 'In your wishlist'],
        wished: ['The course is in your wishlist.', 'The course left your wishlist.']
      },
      stats: ['Students', 'Average rating', 'Finished the course', 'Projects in portfolios'],
      logos: { title: 'Our graduates work at', names: ['Masar', 'Bawaba', 'Qamra', 'Nuqta', 'Rihla'] },
      lessonsCount: '{n} lessons',
      learn: {
        kicker: 'What you learn',
        title: 'Skills to build your first case study',
        items: [
          'Plan user research and run interviews that show what people really need',
          'Turn research findings into clear personas and user journeys',
          'Organize content with card sorting and build a site map',
          'Sketch wireframes by hand, then move them into Figma',
          'Build a clickable prototype you can try on a phone',
          'Test the design with users and read the results',
          'Write a convincing case study for your portfolio',
          'Show your work and explain your decisions in a job interview'
        ],
        forTitle: 'Who is this course for?',
        who: [
          ['Complete beginners', 'You need no design experience and no paid software.'],
          ['Graphic designers', 'Take your visual skills into digital product design.'],
          ['Developers and product managers', 'See how design decisions are made and speak your team’s language.'],
          ['Startup founders', 'Test your idea with users before you spend on code.']
        ],
        needTitle: 'What you need',
        needs: ['A computer and an internet connection', 'A free Figma account', 'About two hours a week']
      },
      curriculum: {
        kicker: 'Curriculum',
        title: 'Six modules that take you step by step',
        totals: '{modules} modules · {lessons} · {time}',
        free: '{n} lessons with a free preview',
        expand: 'Expand all',
        collapse: 'Collapse all',
        module: 'Module {n}',
        meta: '{n} lessons · {time}',
        types: {
          video: 'Video',
          quiz: 'Short quiz',
          task: 'Exercise',
          file: 'Download',
          project: 'Project'
        },
        preview: 'Free preview',
        watch: 'Watch',
        locked: 'Opens when you enroll',
        modules: [
          [
            'Getting started with UX',
            [
              'What UX is, and why it matters',
              'UX and UI: what is the difference?',
              'How a designer works inside a team',
              'Quiz: the basics'
            ]
          ],
          [
            'User research',
            [
              'Planning research and its questions',
              'Running a good interview',
              'Surveys: when they help and how to read them',
              'Exercise: interview a real user'
            ]
          ],
          [
            'From research to decisions',
            [
              'Building personas from data',
              'Mapping the user journey',
              'Framing the problem you will solve',
              'User journey template'
            ]
          ],
          [
            'Information architecture and wireframes',
            [
              'Card sorting',
              'Site maps and task flows',
              'Wireframes by hand',
              'From paper to Figma',
              'Exercise: design three screens'
            ]
          ],
          [
            'Prototypes and testing',
            [
              'A clickable prototype in Figma',
              'Usability testing',
              'Reading results and improving the design',
              'Quiz: design and testing'
            ]
          ],
          [
            'Final project and portfolio',
            [
              'Choosing your project',
              'Writing the case study',
              'Building your portfolio',
              'Final project: from research to prototype'
            ]
          ]
        ]
      },
      coach: {
        kicker: 'Instructor',
        title: 'Learn from a designer who does the work',
        name: 'Noura Alotaibi',
        letter: 'N',
        role: 'Senior product designer and teacher',
        bio: [
          'Noura has designed apps used by millions of people in banks, stores and government services, and has led design teams in startups and large companies.',
          'She believes good design starts with listening to people, not with tools, so every lesson is built around a real problem.'
        ],
        stats: ['Course rating', 'Students', 'Courses published', 'Years in design'],
        follow: ['Follow Noura', 'Following'],
        followed: 'You will hear about Noura’s new courses first.'
      },
      works: {
        kicker: 'Student work',
        title: 'Projects built by students of this course',
        filters: ['All', 'Phone apps', 'Websites', 'Dashboards'],
        by: 'Designed by {name}',
        of: 'Project {n} of {total}',
        prev: 'Previous project',
        next: 'Next project',
        close: 'Close',
        items: [
          [
            'Clinic booking app',
            'Lama Alshehri',
            'Lama cut booking from seven steps to three after testing it with eight patients.'
          ],
          [
            'Specialty coffee store',
            'Abdullah Alzahrani',
            'A new product page made adding coffee to the cart faster in every test session.'
          ],
          [
            'Shipment tracking dashboard',
            'Reem Aldossari',
            'A dashboard that shows late shipments first, so the operations team acts before the customer calls.'
          ],
          [
            'Savings app for students',
            'Fahad Almutairi',
            'Small savings goals with a weekly reminder and simple charts.'
          ],
          [
            'Charity website',
            'Sarah Alqahtani',
            'Donate in a minute from any phone, with a monthly report for every donor.'
          ],
          [
            'School attendance dashboard',
            'Yousef Alghamdi',
            'Teachers take attendance with one tap per student and see repeated absence at once.'
          ]
        ]
      },
      reviews: {
        kicker: 'Student reviews',
        title: 'What people who finished it say',
        average: 'Average rating',
        count: '{n} ratings',
        bars: ['{n} stars', '{n} stars', '{n} stars', '{n} stars', '{n} star'],
        all: 'All reviews',
        showing: 'Showing {shown} of {total}',
        empty: 'There are no reviews with this rating in this sample.',
        more: 'Show more reviews',
        loading: 'Loading reviews…',
        helpful: 'Helpful ({n})',
        rated: 'Rated {n} out of 5',
        items: [
          [
            'Munira Alharbi',
            'A week ago',
            'I started from nothing, and two months later I had a real case study. Noura explains calmly and clearly, and the exercises feel like real work.',
            'M'
          ],
          [
            'Khalid Alanazi',
            'Two weeks ago',
            'As a developer I never understood why designers changed their minds. Now I join research sessions and I follow the decisions.',
            'K'
          ],
          [
            'Haya Alsubaie',
            'A month ago',
            'Excellent content. I wish the testing module were a little longer, but I still recommend it to anyone starting out.',
            'H'
          ],
          [
            'Turki Alshammari',
            'A month ago',
            'The final project got me my first job interview, and the instructor’s notes on my project were spot on.',
            'T'
          ],
          [
            'Dana Alrasheed',
            'Two months ago',
            'A good course for beginners, but a little slow if you already know Figma.',
            'D'
          ],
          [
            'Sultan Albaqami',
            'Two months ago',
            'The best part is that it is in Arabic, with examples from apps we use every day.',
            'S'
          ],
          [
            'Amal Alzahrani',
            'Three months ago',
            'The template files alone saved me days. I would love a module on writing interface text.',
            'A'
          ],
          [
            'Majed Alomari',
            'Three months ago',
            'I expected more about the tools; the course is more about the way of thinking.',
            'M'
          ]
        ]
      },
      pricing: {
        kicker: 'Pricing',
        title: 'Enroll on your own or with your team',
        popular: 'Most chosen',
        save: 'Save {off}',
        vat: 'Prices include VAT.',
        one: {
          name: 'Individual',
          for: 'For one person, with lifetime access',
          items: [
            '{lessons} in {modules} modules',
            '{video} of on-demand video',
            'Exercises and a final project the instructor reviews',
            'Figma files and templates to download',
            'A certificate to add to LinkedIn'
          ],
          enrolled: 'You are enrolled: continue learning'
        },
        guarantee: [
          '{d}-day money-back guarantee',
          'If the course is not for you, get your money back in full within {d} days, no questions asked.'
        ],
        team: {
          name: 'Teams and companies',
          for: 'Accounts for your team, with a progress dashboard',
          seats: 'Seats',
          less: 'One seat less',
          more: 'One seat more',
          range: 'From {min} to {max}',
          perSeat: '{price} per seat',
          total: 'Total',
          bulk: 'From {n} seats: {price} per seat',
          bulkOn: 'The {n}-seat price is applied.',
          items: [
            'Everything in Individual, for every member',
            'A dashboard of the team’s progress',
            'A tax invoice in the company’s name',
            'A live onboarding session with the instructor'
          ],
          action: 'Enroll your team'
        }
      },
      cert: {
        kicker: 'Certificate',
        title: 'A certificate in your name when you finish',
        lead: 'Given once you finish the lessons and the final project, with a link anyone can check from your LinkedIn profile.',
        label: 'Try your name on the certificate',
        placeholder: 'Type your name',
        heading: 'Certificate of completion',
        given: 'This certificate is presented to',
        fallback: 'Your name here',
        for: 'for completing the course',
        hours: '{time} of content',
        by: 'Instructor',
        date: 'Date',
        month: 'November 2026',
        id: 'Certificate number'
      },
      faq: {
        title: 'Common questions',
        items: [
          [
            'Do I need any experience?',
            'No. We start from what UX is, and every tool we use is explained from the beginning.'
          ],
          [
            'How much time does it take?',
            'Most students finish in eight weeks at about two hours a week, and you keep the content for life.'
          ],
          ['Is Figma free?', 'Yes, Figma’s free plan is enough for every exercise in the course.'],
          [
            'How does the money-back guarantee work?',
            'If the course is not for you, ask for a refund within 30 days of enrolling and you get the full price back.'
          ],
          [
            'Can I pay by bank transfer?',
            'Yes. Choose bank transfer at checkout: the course opens at once and you have three days to send the transfer.'
          ]
        ]
      },
      final: {
        title: 'Start your way into UX design today',
        lead: 'Join more than 12,000 students and learn at the pace that suits you.',
        note: '30-day money-back guarantee · Lifetime access'
      },
      foot: {
        about: 'An Arabic academy for learning digital product design.',
        columns: [
          ['The course', ['Curriculum', 'Instructor', 'Pricing']],
          ['Academy', ['About us', 'All courses', 'Blog']],
          ['Help', ['Common questions', 'Contact us', 'Refund policy']]
        ],
        copy: 'All rights reserved 2026',
        top: 'Back to top'
      },
      video: {
        trailer: 'Course trailer',
        chaptersTitle: 'Trailer chapters',
        chapters: ['Who I am, and why this course', 'What you learn, and how', 'Your final project'],
        play: 'Play',
        pause: 'Pause',
        seek: 'Playback position',
        at: '{now} of {all}',
        mute: 'Mute',
        unmute: 'Unmute',
        rate: 'Playback speed',
        where: 'Module {m} · Lesson {l}',
        of: 'Lesson {n} of {total}',
        next: 'Next lesson',
        upsell: 'Liked the preview? Enroll to open every lesson.',
        close: 'Close'
      },
      enrollDialog: {
        title: 'Enroll in the course',
        steps: ['Your details', 'Payment', 'Done'],
        name: 'Full name',
        nameHint: 'As you want it on the certificate.',
        email: 'Email',
        company: 'Company name',
        terms: 'I agree to the terms of use and the refund policy',
        next: 'Continue to payment',
        back: 'Back',
        summary: 'Order summary',
        planOne: 'Individual plan',
        planTeam: 'Team plan, seats: {n}',
        amount: 'Amount',
        method: 'Payment method',
        methods: [
          ['Card', 'Mada, Visa or Mastercard'],
          ['Phone wallet', 'Pay from your wallet with a fingerprint or a code'],
          ['Bank transfer', 'The course opens at once; you have 3 days']
        ],
        card: 'Card number',
        exp: 'Expiry date',
        cvc: 'Security code',
        holders: ['0000 0000 0000 0000', 'MM/YY', '123'],
        demo: 'A sample form: do not type real card details.',
        wallet: 'After you press «Pay», the payment request reaches the wallet app on your phone.',
        bank: [
          ['Bank', 'Example Bank'],
          ['Account name', ''],
          ['IBAN', 'SA00 0000 0000 0000 0000 0000'],
          ['Reference', 'UX-48213']
        ],
        bankNote: 'The course opens now, and you have three days to send the transfer.',
        pay: 'Pay {amount}',
        confirm: 'Confirm the order',
        secure: 'Encrypted, secure connection',
        paying: ['Confirming the payment…', 'Waiting for you in the wallet app…', 'Confirming your order…'],
        errors: [
          'Type your name as you want it on the certificate.',
          'Type a valid email, like name@example.com',
          'Type the company name.',
          'Agree to the terms to go on.',
          'The card number has 16 digits.',
          'Type a date that has not passed, like 08/29.',
          'The security code has 3 digits.'
        ],
        doneTitle: 'Welcome to the course, {name}!',
        done: [
          'You paid {amount}, and the receipt is on its way to {email}.',
          'You paid {amount} from your wallet, and the receipt is on its way to {email}.',
          'The course is open, and the transfer details are on their way to {email}.'
        ],
        order: 'Order number',
        start: 'Start the first lesson',
        later: 'Later',
        close: 'Close'
      },
      sticky: { enrolled: 'You are enrolled in the course', start: 'Start the first lesson' }
    }
  };

  // The course itself (the same in both languages): each module's lessons as [minutes, type, free preview].
  var LESSONS = [
    [
      [8, 'video', true],
      [10, 'video', true],
      [12, 'video', false],
      [5, 'quiz', false]
    ],
    [
      [14, 'video', false],
      [18, 'video', true],
      [15, 'video', false],
      [30, 'task', false]
    ],
    [
      [12, 'video', false],
      [16, 'video', false],
      [10, 'video', false],
      [5, 'file', false]
    ],
    [
      [14, 'video', false],
      [11, 'video', false],
      [20, 'video', true],
      [25, 'video', false],
      [40, 'task', false]
    ],
    [
      [28, 'video', false],
      [18, 'video', false],
      [15, 'video', false],
      [10, 'quiz', false]
    ],
    [
      [9, 'video', false],
      [22, 'video', false],
      [19, 'video', false],
      [120, 'project', false]
    ]
  ];
  // Every lesson in order, and the totals that the page shows (they add up from the lessons).
  var FLAT = [];
  var TOTAL = 0;
  var VIDEO = 0;
  LESSONS.forEach(function (mod, m) {
    mod.forEach(function (l, i) {
      FLAT.push({ m: m, i: i, min: l[0], type: l[1], free: l[2] });
      TOTAL += l[0];
      if (l[1] === 'video') VIDEO += l[0];
    });
  });
  var FREE = FLAT.filter(function (l) {
    return l.free;
  }).length;

  var TRAILER = 135; // seconds
  var CHAPTERS = [0, 40, 95]; // where the trailer's chapters start, in seconds
  var RATES = [1, 1.25, 1.5, 2];
  var PRICE = { old: 799, now: 479, seat: 399, bulk: 349, bulkFrom: 10, min: 2, max: 50, days: 30 };
  var RATING = [1820, 240, 50, 18, 12]; // how many ratings gave 5, 4, 3, 2 and 1 stars
  var RATED = RATING.reduce(function (a, n) {
    return a + n;
  }, 0);
  var AVG =
    Math.round(
      (RATING.reduce(function (a, n, i) {
        return a + n * (5 - i);
      }, 0) /
        RATED) *
        10
    ) / 10;
  var REVIEW_STARS = [5, 5, 4, 5, 3, 5, 4, 2];
  var HELPFUL = [48, 31, 22, 17, 9, 12, 6, 4];
  var PROJECT_KINDS = [0, 1, 2, 0, 1, 2];
  var STUDENTS = 12480;
  var STATS = [
    [STUDENTS, 'count'],
    [AVG, 'decimal'],
    [0.92, 'percent'],
    [3400, 'count']
  ];
  var COACH = [
    [4.8, 'decimal'],
    [38200, 'count'],
    [6, 'int'],
    [11, 'int']
  ];
  // The launch offer ends this long after the example is first opened.
  var SPAN = ((2 * 24 + 14) * 3600 + 32 * 60 + 10) * 1000;
  var SECTIONS = ['learn', 'curriculum', 'instructor', 'reviews', 'pricing'];
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var STEPS = 21;
  var THRESHOLDS = [];
  for (var t = 0; t < STEPS; t++) THRESHOLDS.push(t / (STEPS - 1));

  // Line icons for meanings the identity's set does not have (stars, sound, lock, lesson types, payment).
  var GLYPHS = {
    star: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z'],
    volume: ['M4 9.5h3.5L12 6v12l-4.5-3.5H4z', 'M15.5 9.5a3.5 3.5 0 0 1 0 5', 'M18 7a7 7 0 0 1 0 10'],
    muted: ['M4 9.5h3.5L12 6v12l-4.5-3.5H4z', 'M16 9.5l5 5', 'M21 9.5l-5 5'],
    lock: ['M6.5 11h11v9h-11z', 'M9 11V8.5a3 3 0 0 1 6 0V11'],
    file: ['M6.5 3.5h7l4 4v13h-11z', 'M13.5 3.5v4h4'],
    task: ['M5 19l1.2-4.2 9.3-9.3 3 3-9.3 9.3z', 'M13.5 7.5l3 3'],
    quiz: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.5',
      'M12 16.8h.01'
    ],
    project: ['M4 7.5h16v11H4z', 'M9 7.5v-2h6v2', 'M4 12.5h16'],
    shield: ['M12 3.5l7 2.5v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z', 'M9 12l2 2 4-4'],
    heart: ['M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z'],
    globe: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M3.5 12h17',
      'M12 3.5c2.3 2.5 3.5 5.3 3.5 8.5s-1.2 6-3.5 8.5c-2.3-2.5-3.5-5.3-3.5-8.5s1.2-6 3.5-8.5z'
    ],
    award: ['M12 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z', 'M8.7 13.4l-1.2 7.1 4.5-2.4 4.5 2.4-1.2-7.1'],
    level: ['M5 19.5v-5', 'M10 19.5v-9', 'M15 19.5V7', 'M20 19.5V4.5'],
    card: ['M3.5 6.5h17v11h-17z', 'M3.5 10h17', 'M7 14.5h4'],
    wallet: [
      'M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 19H5.5A1.5 1.5 0 0 1 4 17.5z',
      'M4 7.5l11-3v3',
      'M16.5 13.2h.01'
    ],
    bank: ['M4 9.5l8-5 8 5', 'M6 9.5v7.5', 'M10 9.5v7.5', 'M14 9.5v7.5', 'M18 9.5v7.5', 'M4 19.5h16']
  };
  var FILLED = { star: true };

  function freshEnroll(plan) {
    return {
      plan: plan, // 'one' | 'team'
      step: 1, // 1 | 2 | 'paying' | 'done'
      name: '',
      email: '',
      company: '',
      terms: false,
      method: 0, // 0 card, 1 wallet, 2 bank transfer
      card: '',
      exp: '',
      cvc: '',
      err: [false, false, false, false, false, false, false],
      order: 0
    };
  }

  function start() {
    return {
      ends: 0, // when the launch offer ends (set the first time the example is on screen)
      nav: -1,
      drawer: false,
      dialog: null, // 'video' | 'enroll' | 'project'
      opener: null,
      bar: false, // the «Enroll» bar at the bottom (once the hero has scrolled away)
      seen: {}, // sections that have risen into view
      counted: {}, // number groups that have counted up
      wish: false,
      follow: false,
      open: [true, false, false, false, false, false],
      video: { lesson: -1, at: 0, playing: false, muted: false, rate: 0 },
      pf: -1, // the projects' filter
      proj: 0,
      rf: 0, // the reviews' filter (0 = every rating)
      more: 3,
      loading: false,
      helpful: [false, false, false, false, false, false, false, false],
      seats: 5,
      en: freshEnroll('one'),
      enrolled: false,
      cert: '',
      faq: [true, false, false, false, false],
      toast: null,
      toastId: 0
    };
  }

  var CSS = [
    // Keys drawn by the scene start from nothing; each class says how it looks.
    ':where(.cr-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.cr-b):disabled { cursor: default; opacity: 0.45; }',
    '@keyframes cr-fade { from { opacity: 0; } }',
    '@keyframes cr-up { from { opacity: 0; transform: translateY(1.25rem); } }',
    '@keyframes cr-rise { from { opacity: 0; transform: translateY(0.75rem) scale(0.98); } }',
    '@keyframes cr-in-rtl { from { transform: translateX(100%); } }',
    '@keyframes cr-in-ltr { from { transform: translateX(-100%); } }',
    '@keyframes cr-spin { to { transform: rotate(360deg); } }',
    '@keyframes cr-pulse { from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-on-primary) 50%, transparent); } to { box-shadow: 0 0 0 1.2rem color-mix(in srgb, var(--color-on-primary) 0%, transparent); } }',
    '@keyframes cr-eq { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }',
    '@keyframes cr-shine { from { background-position: 150% 0; } to { background-position: -50% 0; } }',
    '.cr { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); padding-block-end: var(--space-8); }',
    '.cr-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.cr-g { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.2em; block-size: 1.2em; }',
    '.cr-g svg { inline-size: 100%; block-size: 100%; }',
    // Sections rise into view once, as the window reaches them (hidden only for visitors who allow motion).
    '@media (prefers-reduced-motion: no-preference) { .cr-rv:not([data-in]) { opacity: 0; } }',
    '.cr-rv[data-in="now"] { animation: cr-up 0.5s ease-out backwards; }',
    '.cr-rv[data-in="now"] .cr-stag > * { animation: cr-up 0.45s ease-out backwards; }',
    // Hover lifts.
    '.cr-lift { transition: transform 0.2s ease-out, box-shadow 0.2s ease-out; }',
    '.cr-lift:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }',
    // The launch-offer bar and its countdown.
    '.cr-promo { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-primary); background: linear-gradient(90deg, var(--color-primary), var(--color-secondary)); font-size: var(--sc-small); text-align: center; }',
    '.cr-chip { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-primary) 22%, transparent); font-weight: 700; }',
    '.cr-promo-go { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.cr-clock { display: inline-flex; flex-wrap: wrap; justify-content: center; gap: var(--space-1); }',
    '.cr-clock > span { display: inline-grid; justify-items: center; min-inline-size: 2.7em; padding-block: 2px; padding-inline: var(--space-1); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-primary) 16%, transparent); line-height: 1.25; }',
    '.cr-clock strong { font-family: var(--font-numerals); font-size: var(--sc-body); font-variant-numeric: tabular-nums; }',
    '.cr-clock small { font-size: 0.75em; }',
    '.cr-clock[data-soft] > span { color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); }',
    '.cr-clock[data-soft] small { color: var(--color-muted-text); }',
    // The header that stays at the top of the window.
    '.cr-top { position: sticky; inset-block-start: 0; z-index: 10; padding-block: var(--space-3); padding-inline: var(--space-5); background: color-mix(in srgb, var(--color-background) 90%, transparent); backdrop-filter: blur(10px); border-block-end: 1px solid var(--color-border); }',
    '.cr-nav { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-5); max-inline-size: 72rem; margin-inline: auto; }',
    '.cr-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.cr-logo { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.cr-mark { position: relative; flex: none; inline-size: 1.4rem; block-size: 1.4rem; border-radius: var(--radius-sm); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.cr-mark::after { content: ""; position: absolute; inset: 28%; border: 2px solid var(--color-on-primary); border-radius: var(--radius-full); }',
    '.cr-links { display: flex; flex-wrap: wrap; gap: var(--space-1); }',
    '.cr-link-key { padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: color 0.15s, background-color 0.15s; }',
    '.cr-link-key:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.cr-link-key[aria-current="true"] { color: var(--color-accent-text); font-weight: 700; background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.cr-nav-end { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-inline-start: auto; }',
    '.cr-menu { display: none; place-items: center; inline-size: 2.4rem; block-size: 2.4rem; border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.cr-menu:hover { background: var(--color-surface); }',
    '.cr-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7); inline-size: 100%; max-inline-size: 72rem; margin-inline: auto; padding-block: var(--space-6) var(--space-5); padding-inline: var(--space-5); }',
    '.cr-section { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    '.cr-anchor { position: absolute; inset-block-start: -4.5rem; }',
    '.cr-head { display: grid; gap: var(--space-2); max-inline-size: 44rem; }',
    '.cr-head[data-center] { justify-items: center; margin-inline: auto; text-align: center; }',
    '.cr-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.cr-head h2, .cr-final h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; overflow-wrap: anywhere; }',
    '.cr-head p { margin: 0; color: var(--color-muted-text); }',
    // The hero.
    '.cr-hero { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); align-items: start; }',
    '.cr-hero-text { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }',
    '.cr-hero[data-in="now"] > * { animation: cr-up 0.5s ease-out backwards; }',
    '.cr-hero[data-in="now"] > .cr-hcard { animation-delay: 0.12s; }',
    '.cr-badges { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.cr-badge { padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-sm); color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-warning) 35%, transparent); font-weight: 700; }',
    '.cr-updated { color: var(--color-muted-text); }',
    '.cr-hero h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.2; color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.cr-lead { margin: 0; color: var(--color-muted-text); max-inline-size: 40rem; }',
    '.cr-proof { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-proof strong { color: var(--color-on-surface); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.cr-score { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.cr-score > strong { color: var(--color-warning); }',
    '.cr-more-link { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; }',
    '.cr-by { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-by strong { color: var(--color-on-surface); }',
    '.cr-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.cr-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr)); gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.cr-facts > li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); }',
    '.cr-facts > li > span:last-child { display: grid; min-inline-size: 0; }',
    '.cr-facts small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-facts strong { font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.cr-facts .hw-icon, .cr-facts .cr-g { color: var(--color-accent-text); }',
    '.cr-facts .hw-icon { inline-size: 1.2em; block-size: 1.2em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.cr-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-block-start: var(--space-1); }',
    '.cr-link { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-accent-text); font-weight: 700; }',
    '.cr-link:hover > span:last-child { text-decoration: underline; text-underline-offset: 3px; }',
    '.cr-link-play { display: inline-grid; place-items: center; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); }',
    '.cr-link-play .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; color: inherit; }',
    '.cr-note { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-note .cr-g { color: var(--color-success); }',
    // The hero's card: the trailer, the price, the countdown.
    '.cr-hcard { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.cr-thumb { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--radius-md); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.cr-thumb > .cr-cover { position: absolute; inset: 0; background: none; transition: transform 0.4s ease-out; }',
    '.cr-thumb:hover > .cr-cover { transform: scale(1.04); }',
    '.cr-thumb-play { position: relative; display: grid; place-items: center; inline-size: 3.6rem; block-size: 3.6rem; border-radius: var(--radius-full); color: var(--color-accent-text); background: var(--color-background); box-shadow: var(--shadow-lg); animation: cr-pulse 1.8s ease-out infinite; transition: transform 0.2s ease-out; }',
    '.cr-thumb:hover .cr-thumb-play { transform: scale(1.08); }',
    '.cr-thumb-play .hw-icon { inline-size: 1.5rem; block-size: 1.5rem; padding: 0; background: none; border: 0; border-radius: 0; color: inherit; }',
    '.cr-thumb-len { position: absolute; inset-block-end: var(--space-2); inset-inline-start: var(--space-2); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); color: var(--color-neutral-50); font-size: var(--sc-small); font-weight: 700; }',
    '.cr-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); }',
    '.cr-price strong { font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.cr-old { color: var(--color-muted-text); text-decoration: line-through; font-size: var(--sc-small); }',
    '.cr-tag { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.cr-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.cr-tag[data-tone="accent"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.cr-tag[data-tone="danger"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, var(--color-background)); }',
    '.cr-ends { display: grid; gap: var(--space-1); font-size: var(--sc-small); color: var(--color-danger); font-weight: 700; }',
    '.cr-hcard .hw-btn, .cr-hcard .cr-alt { inline-size: 100%; }',
    '.cr-hcard h3 { margin: 0; font-size: var(--sc-small); }',
    '.cr-ticks { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.cr-ticks > li { display: flex; align-items: start; gap: var(--space-2); }',
    '.cr-ticks .hw-icon { inline-size: 1.1em; block-size: 1.1em; margin-block-start: 0.2em; padding: 0; background: none; border: 0; border-radius: 0; color: var(--color-success); }',
    '.cr-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; text-align: center; transition: background-color 0.15s; }',
    '.cr-alt:hover { background: var(--color-surface); }',
    '.cr-alt[aria-pressed="true"] { color: var(--color-accent-text); border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }',
    '.cr-wish[aria-pressed="true"] { color: var(--color-danger); border-color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 6%, var(--color-background)); }',
    '.cr-wish[aria-pressed="true"] .cr-g path { fill: currentColor; }',
    '.cr-alt .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    // Numbers that count up.
    '.cr-stats { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); padding: var(--space-5); background: var(--color-surface); border-radius: var(--radius-lg); text-align: center; }',
    '.cr-stats > div { display: grid; gap: var(--space-1); }',
    '.cr-stats strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.2; color: var(--color-accent-text); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.cr-stats span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-logos { display: grid; gap: var(--space-3); justify-items: center; text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-logos > div { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-6); }',
    '.cr-logos > div > span { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); opacity: 0.8; }',
    // What you will learn, and who it is for.
    '.cr-learn { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(17rem, 100%), 1fr)); gap: var(--space-3) var(--space-5); margin: 0; padding: var(--space-5); list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.cr-learn > li { display: flex; align-items: start; gap: var(--space-2); }',
    '.cr-learn .hw-icon { color: var(--color-success); }',
    '.cr-sub { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.cr-who { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); }',
    '.cr-needs { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.cr-needs > li { display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px dashed var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); }',
    '.cr-needs .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; color: var(--color-accent-text); }',
    // The curriculum.
    '.cr-cur-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); }',
    '.cr-totals { display: grid; gap: 2px; font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-totals strong { color: var(--color-on-surface); font-size: var(--sc-body); }',
    '.cr-mods { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); }',
    '.cr-mod { display: grid; grid-template-columns: minmax(0, 1fr); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: border-color 0.2s, box-shadow 0.2s; }',
    '.cr-mod[data-open="true"] { border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); box-shadow: var(--shadow-sm); }',
    '.cr-mod h3 { margin: 0; font-size: inherit; }',
    '.cr-mod-head { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-4); text-align: start; border-radius: inherit; }',
    '.cr-mod-head:hover { background: var(--color-surface); }',
    '.cr-mod-num { display: grid; place-items: center; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); font-family: var(--font-numerals); font-weight: 700; }',
    '.cr-mod[data-open="true"] .cr-mod-num { color: var(--color-on-primary); background: var(--color-primary); }',
    '.cr-mod-title { display: grid; min-inline-size: 0; }',
    '.cr-mod-title small { color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 400; }',
    '.cr-mod-title strong { overflow-wrap: anywhere; }',
    '.cr-mod-head > .hw-icon { color: var(--color-muted-text); padding: 0; background: none; border: 0; border-radius: 0; transform: rotate(90deg); transition: transform 0.2s ease-out; }',
    '.scene[dir="rtl"] .cr-mod-head > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.cr-mod-head[aria-expanded="true"] > .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .cr-mod-head[aria-expanded="true"] > .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.cr-lessons { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding-block: 0 var(--space-2); padding-inline: var(--space-3); list-style: none; }',
    '.cr-lessons[hidden] { display: none; }',
    '.cr-lessons[data-fresh] { animation: cr-fade 0.25s ease-out; }',
    '.cr-lesson { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.cr-ltype { display: grid; place-items: center; inline-size: 2em; block-size: 2em; border-radius: var(--radius-md); color: var(--color-accent-text); background: var(--color-surface); }',
    '.cr-ltype .hw-icon, .cr-ltype .cr-g { inline-size: 1.05em; block-size: 1.05em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.cr-lmain { display: grid; gap: 2px; min-inline-size: 0; }',
    '.cr-lmain > span { overflow-wrap: anywhere; color: var(--color-on-surface); }',
    '.cr-lsub { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); }',
    '.cr-lsub .cr-g { inline-size: 1em; block-size: 1em; }',
    '.cr-locked { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.cr-preview { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, transparent); font-weight: 700; transition: background-color 0.15s; }',
    '.cr-preview:hover { background: color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.cr-preview .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; color: inherit; }',
    '.cr-ldur { color: var(--color-muted-text); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; white-space: nowrap; }',
    // The instructor.
    '.cr-coach { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); padding: var(--space-5); background: var(--color-surface); border-radius: var(--radius-lg); }',
    '.cr-portrait { position: relative; display: grid; place-items: center; inline-size: 8rem; block-size: 8rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-family: var(--font-heading); font-size: var(--sc-h1); font-weight: 700; box-shadow: 0 0 0 6px var(--color-background), var(--shadow-md); }',
    '.cr-portrait > span:last-child { position: absolute; inset-block-end: 0; inset-inline-end: -0.4rem; display: inline-flex; align-items: center; gap: 2px; padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-sm); font-size: var(--sc-small); font-family: var(--font-numerals); }',
    '.cr-portrait .cr-g { color: var(--color-warning); inline-size: 1em; block-size: 1em; }',
    '.cr-coach-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); align-content: start; }',
    '.cr-coach-main > div:first-child { display: grid; gap: 2px; }',
    '.cr-coach-main h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.2; }',
    '.cr-coach-main p { margin: 0; color: var(--color-muted-text); }',
    '.cr-role { color: var(--color-accent-text); font-weight: 700; }',
    '.cr-cstats { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(7rem, 100%), 1fr)); gap: var(--space-3); }',
    '.cr-cstats > div { display: grid; gap: 2px; padding: var(--space-3); background: var(--color-background); border-radius: var(--radius-md); }',
    '.cr-cstats strong { font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.cr-cstats span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-coach-main .cr-alt { justify-self: start; }',
    // Students' projects: a filter, tiles and their drawn covers.
    '.cr-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.cr-chips > button { padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.cr-chips > button:hover { background: var(--color-surface); }',
    '.cr-chips > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.cr-tiles { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fill, minmax(min(14rem, 100%), 1fr)); }',
    '.cr-tile { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; overflow: hidden; text-align: start; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.cr-tile > .cr-cover { aspect-ratio: 4 / 3; }',
    '.cr-tile:hover > .cr-cover > span { transform: scale(1.05); }',
    '.cr-tile-text { display: grid; gap: 2px; padding: var(--space-3); }',
    '.cr-tile-text strong { overflow-wrap: anywhere; }',
    '.cr-tile-text small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-cover { position: relative; display: grid; place-items: center; overflow: hidden; background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.cr-cover[data-tone="1"] { background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-background)); }',
    '.cr-cover[data-tone="2"] { background: color-mix(in srgb, var(--color-info) 16%, var(--color-background)); }',
    '.cr-cover[data-tone="3"] { background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); }',
    '.cr-cover[data-tone="4"] { background: color-mix(in srgb, var(--color-warning) 14%, var(--color-background)); }',
    '.cr-cover[data-tone="5"] { background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); }',
    '.cr-cover > span { display: grid; gap: 6%; padding: 5%; background: var(--color-background); border-radius: var(--radius-md); box-shadow: var(--shadow-md); transition: transform 0.35s ease-out; }',
    '.cr-cover i { display: block; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.cr-cover i[data-on] { background: var(--color-primary); }',
    '.cr-cover i[data-soft] { background: color-mix(in srgb, var(--color-primary) 30%, transparent); }',
    '.cr-cover[data-kind="0"] > span { inline-size: 34%; block-size: 82%; grid-template-rows: 8% 22% 9% 9% 9% minmax(0, 1fr) 10%; border-radius: var(--radius-lg); }',
    '.cr-cover[data-kind="1"] > span { inline-size: 74%; block-size: 70%; grid-template-rows: 7% 34% minmax(0, 1fr); }',
    '.cr-cover[data-kind="1"] > span > b { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6%; }',
    '.cr-cover[data-kind="2"] > span { inline-size: 76%; block-size: 70%; grid-template-columns: 22% minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); }',
    '.cr-cover[data-kind="2"] > span > b { display: grid; grid-template-rows: 18% minmax(0, 1fr); gap: 8%; }',
    '.cr-cover[data-kind="2"] > span > b > b { display: flex; align-items: end; gap: 8%; }',
    '.cr-cover[data-kind="2"] > span > b > b > i { flex: 1; }',
    '.cr-thumb .cr-cover > span { opacity: 0.92; }',
    // Reviews.
    '.cr-rev { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }',
    '.cr-summary { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border-radius: var(--radius-lg); }',
    '.cr-avg { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.cr-avg > strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1; font-variant-numeric: tabular-nums; }',
    '.cr-avg > span { display: grid; gap: 2px; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-rbars { display: grid; gap: var(--space-1); }',
    '.cr-rbar { display: grid; grid-template-columns: 6.5em minmax(0, 1fr) 3em; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); font-size: var(--sc-small); text-align: start; transition: background-color 0.15s; }',
    '.cr-rbar:hover { background: var(--color-background); }',
    '.cr-rbar[aria-pressed="true"] { background: var(--color-background); box-shadow: inset 0 0 0 2px var(--color-primary); font-weight: 700; }',
    '.cr-rbar > span:last-child { color: var(--color-muted-text); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; text-align: end; }',
    '.cr-track { display: block; block-size: 0.5em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.cr-track > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-warning); }',
    '.cr-rlist { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }',
    '.cr-rlist:focus { outline: none; }',
    '.cr-rtools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-review { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.cr-review[data-fresh] { animation: cr-up 0.35s ease-out backwards; }',
    '.cr-review-head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.cr-review-head > span:nth-child(2) { display: grid; min-inline-size: 0; flex: 1 1 8rem; }',
    '.cr-review-head small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-review p { margin: 0; overflow-wrap: anywhere; }',
    '.cr-help { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s; }',
    '.cr-help:hover { background: var(--color-surface); }',
    '.cr-help[aria-pressed="true"] { color: var(--color-accent-text); border-color: var(--color-primary); font-weight: 700; }',
    '.cr-help .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.cr-empty { margin: 0; padding: var(--space-5); text-align: center; color: var(--color-muted-text); border: 1px dashed var(--color-border); border-radius: var(--radius-md); }',
    '.cr-skel { display: grid; gap: var(--space-2); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.cr-skel > i { display: block; block-size: 0.8em; border-radius: var(--radius-full); background: linear-gradient(90deg, var(--color-surface) 30%, color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)) 50%, var(--color-surface) 70%); background-size: 200% 100%; animation: cr-shine 1.2s linear infinite; }',
    '.cr-skel > i:nth-child(1) { inline-size: 40%; block-size: 1.2em; }',
    '.cr-skel > i:nth-child(3) { inline-size: 70%; }',
    '.cr-rlist > .cr-alt { justify-self: center; }',
    '.cr-rlist > .cr-alt[aria-disabled="true"] { opacity: 0.6; cursor: progress; }',
    // Stars: an empty row with a filled row over it, clipped to the score.
    '.cr-stars { position: relative; display: inline-flex; flex: none; color: color-mix(in srgb, var(--color-on-surface) 20%, transparent); }',
    '.cr-stars > span { display: inline-flex; }',
    '.cr-stars > span:last-child { position: absolute; inset-block-start: 0; inset-inline-start: 0; overflow: hidden; color: var(--color-warning); }',
    '.cr-stars .cr-g { inline-size: 1em; block-size: 1em; }',
    // The prices.
    '.cr-plans { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(19rem, 100%), 1fr)); align-items: start; }',
    '.cr-plan { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.cr-plan[data-featured="true"] { border: 2px solid var(--color-primary); box-shadow: var(--shadow-md); }',
    '.cr-plan-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.cr-plan h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.cr-plan > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-plan .cr-price strong { font-size: var(--sc-h1); }',
    '.cr-plan .hw-btn, .cr-plan > .cr-alt { inline-size: 100%; }',
    '.cr-guarantee { display: flex; align-items: start; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-success) 9%, var(--color-background)); font-size: var(--sc-small); }',
    '.cr-guarantee > .cr-g { inline-size: 1.8em; block-size: 1.8em; color: var(--color-success); }',
    '.cr-guarantee > span:last-child { display: grid; gap: 2px; }',
    '.cr-guarantee small { color: var(--color-muted-text); font-size: inherit; }',
    '.cr-seats { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.cr-seats label { display: grid; font-weight: 700; font-size: var(--sc-small); }',
    '.cr-seats label small { color: var(--color-muted-text); font-weight: 400; }',
    '.cr-stepper { display: inline-flex; align-items: stretch; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); overflow: hidden; }',
    '.cr-stepper > button { display: grid; place-items: center; inline-size: 2.5rem; color: var(--color-accent-text); font-size: var(--sc-h3); font-weight: 700; transition: background-color 0.15s; }',
    '.cr-stepper > button:hover:not(:disabled) { background: var(--color-surface); }',
    '.cr-stepper > input { inline-size: 3.6rem; padding-block: var(--space-2); font: inherit; font-family: var(--font-numerals); font-weight: 700; text-align: center; color: var(--color-on-surface); background: var(--color-background); border: 0; border-inline: 1px solid var(--color-border); appearance: textfield; -moz-appearance: textfield; }',
    '.cr-stepper > input::-webkit-inner-spin-button, .cr-stepper > input::-webkit-outer-spin-button { appearance: none; margin: 0; }',
    '.cr-stepper > input:focus-visible { outline-offset: -3px; }',
    '.cr-sum { display: grid; gap: 2px; padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-sum > div { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }',
    '.cr-sum strong { color: var(--color-on-surface); font-family: var(--font-numerals); font-size: var(--sc-h2); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.cr-sum [data-bulk="true"] { color: var(--color-success); font-weight: 700; }',
    '.cr-vat { margin: 0; text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The certificate.
    '.cr-certs { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: center; }',
    '.cr-cert-text { display: grid; gap: var(--space-3); }',
    '.cr-cert { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); justify-items: center; padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; background: linear-gradient(160deg, var(--color-background), color-mix(in srgb, var(--color-primary) 7%, var(--color-background))); border: 1px solid color-mix(in srgb, var(--color-primary) 35%, var(--color-border)); border-radius: var(--radius-md); box-shadow: inset 0 0 0 6px var(--color-background), inset 0 0 0 7px color-mix(in srgb, var(--color-primary) 30%, transparent), var(--shadow-lg); }',
    '.cr-cert-brand { display: inline-flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-weight: 700; }',
    '.cr-cert h3 { margin: 0; color: var(--color-accent-text); font-family: var(--font-heading); font-size: var(--sc-h3); letter-spacing: 0.02em; }',
    '.cr-cert small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-cert-name { font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; font-weight: 700; overflow-wrap: anywhere; border-block-end: 2px solid color-mix(in srgb, var(--color-primary) 40%, transparent); padding-inline: var(--space-3); max-inline-size: 100%; }',
    '.cr-cert-name[data-empty="true"] { color: color-mix(in srgb, var(--color-on-surface) 35%, transparent); }',
    '.cr-cert-course { font-weight: 700; overflow-wrap: anywhere; }',
    '.cr-cert-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: var(--space-3); inline-size: 100%; margin-block-start: var(--space-3); font-size: var(--sc-small); }',
    '.cr-cert-foot > span:not(.cr-seal) { display: grid; gap: 2px; min-inline-size: 6rem; padding-block-start: var(--space-1); border-block-start: 1px solid var(--color-border); }',
    '.cr-cert-foot small { font-size: 0.85em; }',
    '.cr-seal { display: grid; flex: none; place-items: center; inline-size: 3.4rem; block-size: 3.4rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: radial-gradient(circle, var(--color-primary) 55%, var(--color-secondary)); box-shadow: 0 0 0 3px var(--color-background), 0 0 0 4px color-mix(in srgb, var(--color-primary) 40%, transparent); }',
    '.cr-seal .cr-g { inline-size: 1.6rem; block-size: 1.6rem; }',
    // The questions.
    '.cr-faq { display: grid; gap: var(--space-2); inline-size: 100%; max-inline-size: 46rem; margin-inline: auto; }',
    '.cr-q { display: grid; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color 0.2s; }',
    '.cr-q[data-open="true"] { background: var(--color-surface); }',
    '.cr-q h3 { margin: 0; font-size: inherit; }',
    '.cr-q-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-4); font-weight: 700; text-align: start; border-radius: inherit; }',
    '.cr-q-head:hover { color: var(--color-accent-text); }',
    '.cr-q-head .hw-icon { color: var(--color-accent-text); }',
    '.cr-q p { margin: 0; padding-inline: var(--space-4); padding-block-end: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-q p[data-fresh] { animation: cr-fade 0.2s ease-out; }',
    // The closing call.
    '.cr-final { display: grid; gap: var(--space-3); justify-items: center; padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 25%, var(--color-background)); border-radius: var(--radius-lg); }',
    '.cr-final p { margin: 0; color: var(--color-muted-text); }',
    // The footer.
    '.cr-foot { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); padding-block-start: var(--space-5); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.cr-foot p { margin: 0; margin-block-start: var(--space-2); color: var(--color-muted-text); }',
    '.cr-foot ul { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; color: var(--color-muted-text); }',
    '.cr-foot ul button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.cr-foot strong { display: block; margin-block-end: var(--space-2); }',
    '.cr-footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-up { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-full); }',
    '.cr-up:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.cr-up .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .cr-up .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    // The layer: the drawer, the dialogs, the «Enroll» bar and the toast stay in the window.
    '.cr-overlay { display: grid; place-items: center; padding: var(--space-4); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); }',
    '.cr-overlay[data-enter] { animation: cr-fade 0.2s ease-out; }',
    '.cr-dialog { display: grid; grid-template-rows: auto minmax(0, 1fr); inline-size: min(32rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.cr-dialog:focus { outline: none; }',
    '[data-enter] > .cr-dialog { animation: cr-rise 0.25s ease-out; }',
    '.cr-dialog[data-wide="true"] { inline-size: min(46rem, 100%); }',
    '.cr-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.cr-dialog-head h2 { margin: 0; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.cr-close { display: grid; place-items: center; flex: none; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-muted-text); }',
    '.cr-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.cr-close .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.cr-dialog-body { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.cr-dialog-body > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-step-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.cr-step-body[data-fresh] { animation: cr-fade 0.25s ease-out; }',
    // The player.
    '.cr-screen { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--radius-md); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.cr-screen-cap { position: absolute; inset-block-start: var(--space-3); inset-inline: var(--space-3); display: grid; gap: 2px; text-align: start; }',
    '.cr-screen-cap span { font-size: var(--sc-small); opacity: 0.85; }',
    '.cr-screen-cap strong { font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.3; overflow-wrap: anywhere; }',
    '.cr-big { display: grid; place-items: center; inline-size: 3.8rem; block-size: 3.8rem; border-radius: var(--radius-full); color: var(--color-accent-text); background: var(--color-background); box-shadow: var(--shadow-lg); transition: transform 0.15s ease-out; }',
    '.cr-big:hover { transform: scale(1.06); }',
    '.cr-big .hw-icon { inline-size: 1.6rem; block-size: 1.6rem; padding: 0; background: none; border: 0; border-radius: 0; color: inherit; }',
    '.cr-screen[data-playing="true"] .cr-big { opacity: 0.85; }',
    '.cr-pause { display: inline-flex; gap: 4px; }',
    '.cr-pause > span { inline-size: 4px; block-size: 1em; border-radius: 1px; background: currentColor; }',
    '.cr-eq { position: absolute; inset-block-end: var(--space-3); inset-inline-end: var(--space-3); display: flex; align-items: end; gap: 3px; block-size: 1.2rem; }',
    '.cr-eq > span { inline-size: 4px; block-size: 100%; border-radius: 2px; background: currentColor; transform-origin: bottom; transform: scaleY(0.35); }',
    '.cr-screen[data-playing="true"] .cr-eq > span { animation: cr-eq 0.9s ease-in-out infinite; }',
    '.cr-eq > span:nth-child(2) { animation-delay: -0.3s !important; }',
    '.cr-eq > span:nth-child(3) { animation-delay: -0.6s !important; }',
    '.cr-eq > span:nth-child(4) { animation-delay: -0.15s !important; }',
    '.cr-controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.cr-controls input[type="range"] { flex: 1 1 8rem; min-inline-size: 0; margin: 0; accent-color: var(--color-primary); }',
    '.cr-round { display: grid; place-items: center; flex: none; inline-size: 2.4rem; block-size: 2.4rem; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-background); transition: background-color 0.15s; }',
    '.cr-round:hover { background: var(--color-surface); }',
    '.cr-round .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.cr-round[aria-pressed="true"] { color: var(--color-accent-text); border-color: var(--color-primary); }',
    '.cr-rate { min-inline-size: 3.2rem; padding-block: var(--space-1); padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-family: var(--font-numerals); font-weight: 700; font-size: var(--sc-small); }',
    '.cr-rate:hover { background: var(--color-surface); }',
    '.cr-time { font-family: var(--font-numerals); font-size: var(--sc-small); color: var(--color-muted-text); font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.cr-chapters { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }',
    '.cr-chapters button { display: flex; align-items: center; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); text-align: start; font-size: var(--sc-small); transition: background-color 0.15s; }',
    '.cr-chapters button:hover { background: var(--color-surface); }',
    '.cr-chapters button[aria-current="true"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 9%, transparent); font-weight: 700; }',
    '.cr-chapters button > span:first-child { color: var(--color-muted-text); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.cr-upnext { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.cr-upnext > span { color: var(--color-muted-text); }',
    // The enrollment steps.
    '.cr-steps { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-steps > li { display: inline-flex; align-items: center; gap: var(--space-2); }',
    '.cr-steps > li[aria-current="step"] { color: var(--color-on-surface); font-weight: 700; }',
    '.cr-dot { display: grid; place-items: center; inline-size: 1.7em; block-size: 1.7em; border-radius: var(--radius-full); border: 1px solid var(--color-control-border); font-family: var(--font-numerals); transition: background-color 0.2s, color 0.2s; }',
    '.cr-steps > li[aria-current="step"] .cr-dot { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.cr-steps > li[data-state="done"] .cr-dot { color: var(--color-on-primary); background: var(--color-success); border-color: var(--color-success); }',
    '.cr-dot .hw-icon { inline-size: 0.9em; block-size: 0.9em; padding: 0; background: none; border: 0; border-radius: 0; color: inherit; }',
    '.cr-field { display: grid; gap: var(--space-1); text-align: start; }',
    '.cr-field > label, .cr-label { font-weight: 700; font-size: var(--sc-small); }',
    '.cr-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.cr-input::placeholder { color: var(--color-muted-text); }',
    '.cr-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.cr-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.cr-input[dir="ltr"] { font-family: var(--font-numerals); }',
    '.cr-hint { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-msg { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-danger); font-size: var(--sc-small); font-weight: 700; }',
    '.cr-msg .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.cr-check { display: flex; align-items: start; gap: var(--space-2); font-size: var(--sc-small); cursor: pointer; }',
    '.cr-check input { flex: none; inline-size: 1.1rem; block-size: 1.1rem; margin: 0; margin-block-start: 0.2em; accent-color: var(--color-primary); }',
    '.cr-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); gap: var(--space-3); }',
    '.cr-order { display: grid; gap: var(--space-1); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.cr-order > strong { font-size: var(--sc-body); }',
    '.cr-order > div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); }',
    '.cr-order > div > span:last-child { color: var(--color-on-surface); font-weight: 700; font-family: var(--font-numerals); overflow-wrap: anywhere; }',
    '.cr-methods { display: grid; gap: var(--space-2); margin: 0; padding: 0; border: 0; min-inline-size: 0; }',
    '.cr-methods > legend { margin-block-end: var(--space-2); padding: 0; font-weight: 700; font-size: var(--sc-small); }',
    '.cr-method { display: grid; grid-template-columns: auto auto minmax(0, 1fr); align-items: center; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); cursor: pointer; transition: border-color 0.15s, background-color 0.15s; }',
    '.cr-method:hover { background: var(--color-surface); }',
    '.cr-method[data-on="true"] { border: 2px solid var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
    '.cr-method input { margin: 0; inline-size: 1.1rem; block-size: 1.1rem; accent-color: var(--color-primary); }',
    '.cr-method > .cr-g { inline-size: 1.5em; block-size: 1.5em; color: var(--color-accent-text); }',
    '.cr-method > span:last-child { display: grid; min-inline-size: 0; }',
    '.cr-method small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-pane { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); }',
    '.cr-pane[data-fresh] { animation: cr-fade 0.2s ease-out; }',
    '.cr-demo { display: flex; align-items: center; gap: var(--space-2); color: var(--color-warning); font-size: var(--sc-small); font-weight: 700; }',
    '.cr-bank { display: grid; gap: var(--space-1); margin: 0; font-size: var(--sc-small); }',
    '.cr-bank > div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); }',
    '.cr-bank dt { color: var(--color-muted-text); }',
    '.cr-bank dd { margin: 0; font-weight: 700; font-family: var(--font-numerals); overflow-wrap: anywhere; }',
    '.cr-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.cr-keys > .hw-btn { flex: 1 1 10rem; }',
    '.cr-dialog-body .cr-keys > .cr-alt { flex: 0 1 auto; }',
    '.cr-secure { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.cr-secure .cr-g { inline-size: 1em; block-size: 1em; }',
    '.cr-sending { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-4); color: var(--color-muted-text); font-weight: 700; }',
    '.cr-spinner { inline-size: 1.2em; block-size: 1.2em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: cr-spin 0.8s linear infinite; }',
    '.cr-done { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: var(--space-3); padding-block: var(--space-2); text-align: center; }',
    '.cr-step-body[data-fresh] > .cr-done { animation: cr-rise 0.3s ease-out; }',
    '.cr-done > .hw-icon { inline-size: 3rem; block-size: 3rem; padding: 0.6rem; color: var(--color-on-primary); background: var(--color-success); border: 0; border-radius: var(--radius-full); }',
    '.cr-done h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.cr-done p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    '.cr-done .cr-order { inline-size: 100%; text-align: start; }',
    '.cr-done .cr-keys { inline-size: 100%; }',
    // The projects' viewer.
    '.cr-viewer > .cr-cover { aspect-ratio: 16 / 10; border-radius: var(--radius-md); }',
    '.cr-viewer-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-pager { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.cr-back .hw-icon { transform: rotate(180deg); }',
    // The drawer.
    '.cr-overlay[data-kind="drawer"] { place-items: stretch start; padding: 0; }',
    '.cr-drawer { display: grid; grid-auto-rows: max-content; align-content: start; gap: var(--space-1); inline-size: min(18rem, 86%); block-size: 100%; padding: var(--space-3); overflow-y: auto; background: var(--color-background); box-shadow: var(--shadow-lg); }',
    '.cr-drawer:focus { outline: none; }',
    '[data-enter] > .cr-drawer { animation: cr-in-ltr 0.25s ease-out; }',
    '.scene[dir="rtl"] [data-enter] > .cr-drawer { animation-name: cr-in-rtl; }',
    '.cr-drawer .cr-dialog-head { padding-inline: var(--space-1); margin-block-end: var(--space-2); border: 0; }',
    '.cr-drawer > button:not(.hw-btn) { padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); font-weight: 700; text-align: start; }',
    '.cr-drawer > button:not(.hw-btn):hover, .cr-drawer > button[aria-current="true"] { background: var(--color-surface); }',
    '.cr-drawer .hw-btn { margin-block-start: var(--space-3); }',
    // The «Enroll» bar and the toast at the bottom of the window.
    '.cr-dock { display: grid; align-content: end; justify-items: center; gap: var(--space-2); padding: var(--space-3); pointer-events: none; overflow: hidden; }',
    '.cr-dock > * { pointer-events: auto; }',
    '.cr-sticky { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); inline-size: min(52rem, 100%); padding-block: var(--space-2); padding-inline: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); transition: transform 0.35s ease-out, opacity 0.35s ease-out, visibility 0s linear 0s; }',
    '.cr-sticky[data-show="false"] { transform: translateY(calc(100% + var(--space-4))); opacity: 0; visibility: hidden; transition: transform 0.3s ease-in, opacity 0.3s ease-in, visibility 0s linear 0.3s; }',
    '.cr-sticky > span:first-child { display: grid; flex: 1 1 12rem; min-inline-size: 0; }',
    '.cr-sticky strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.cr-sticky .cr-price strong { font-size: var(--sc-h3); }',
    '.cr-sticky .hw-btn { flex: 0 0 auto; }',
    '.cr-toast { display: flex; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); }',
    '.cr-toast[data-fresh] { animation: cr-rise 0.25s ease-out; }',
    '.cr-toast .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; color: inherit; }',
    // Wider previews: two columns where they help.
    '@container (min-width: 52rem) {',
    '  .cr-hero { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }',
    '  .cr-rev { grid-template-columns: minmax(0, 19rem) minmax(0, 1fr); }',
    '  .cr-certs { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }',
    '  .cr-coach { grid-template-columns: auto minmax(0, 1fr); }',
    '  .cr-summary { position: sticky; inset-block-start: 5rem; }',
    '}',
    // A narrow preview: the links fold into the menu key, as a phone page does.
    '@container (max-width: 52rem) {',
    '  .cr-links { display: none; }',
    '  .cr-menu { display: inline-grid; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .cr-top { padding-inline: var(--space-3); }',
    '  .cr-page { padding-inline: var(--space-3); gap: var(--space-6); }',
    '  .cr-nav-end .hw-btn { display: none; }',
    '  .cr-promo { padding-inline: var(--space-2); }',
    '  .cr-learn, .cr-coach, .cr-plan, .cr-final, .cr-stats, .cr-cert { padding-inline: var(--space-3); }',
    '  .cr-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    '  .cr-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }',
    '  .cr-tile-text { padding: var(--space-2); }',
    '  .cr-tile-text strong { font-size: var(--sc-small); }',
    '  .cr-stats strong, .cr-plan .cr-price strong, .cr-avg > strong { font-size: var(--sc-h2); }',
    '  .cr-cert-name { font-size: var(--sc-h2); }',
    '  .cr-cert-foot { justify-content: center; text-align: center; }',
    '  .cr-portrait { inline-size: 6rem; block-size: 6rem; font-size: var(--sc-h2); }',
    '  .cr-mod-head { padding-inline: var(--space-3); gap: var(--space-2); }',
    '  .cr-lessons { padding-inline: var(--space-1); }',
    '  .cr-lesson { gap: var(--space-2); }',
    '  .cr-overlay { padding: var(--space-2); }',
    '  .cr-dialog-body { padding: var(--space-3); }',
    '  .cr-sticky { padding-inline: var(--space-3); }',
    '  .cr-sticky > span:first-child > strong { display: none; }',
    '}'
  ].join('\n');

  // What one drawing set going (one at a time: each drawing replaces the last one's).
  var watcher = null; // the IntersectionObserver for reveals, counters, the header's marks and the bottom bar
  var ticker = null; // the countdown's second hand
  var player = null; // the player's clock while a video plays
  var shown = { dialog: null, drawer: false, step: null, method: null, toast: 0 }; // what was open last time
  var toggled = -1; // the module whose lessons were just opened (only what is new animates in)
  var faqToggled = -1; // the question just opened
  var freshFrom = -1; // the first review that just appeared (after «show more» or a new filter)

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var live = ctx.live;
    var win = typeof window !== 'undefined' ? window : null;
    var still = !win || !win.matchMedia || win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var observing = live && typeof IntersectionObserver === 'function';
    var root = el('div', 'cr');

    if (live && !S.ends) ctx.keep({ ends: Date.now() + SPAN });
    var ended = live && Date.now() >= S.ends;
    var price = ended ? PRICE.old : PRICE.now;
    var off = ctx.num(1 - PRICE.now / PRICE.old, { style: 'percent', maximumFractionDigits: 0 });

    // ---------- Helpers ----------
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
      var n = el('button', 'cr-b' + (cls ? ' ' + cls : ''), label);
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
    function glyph(name) {
      var span = el('span', 'cr-g');
      span.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      (GLYPHS[name] || GLYPHS.star).forEach(function (d) {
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
    // An amount in the identity's currency: a node (the riyal sign...), or text where a node cannot go (a key's label).
    function money(n) {
      return ctx.money(n);
    }
    function moneyText(n) {
      return ctx.moneyText(n);
    }
    // A strong or a span holding an amount.
    function amountIn(tag, cls, n) {
      var box = el(tag, cls);
      box.appendChild(money(n));
      return box;
    }
    function dur(min) {
      var h = Math.floor(min / 60);
      var m = min % 60;
      if (!h) return fill(T.time.m, { m: ctx.num(m) });
      if (!m) return fill(T.time.h, { h: ctx.num(h) });
      return fill(T.time.hm, { h: ctx.num(h), m: ctx.num(m) });
    }
    function two(n) {
      return ctx.num(n, { minimumIntegerDigits: 2 });
    }
    function clockText(sec) {
      var s = Math.floor(sec);
      return ctx.num(Math.floor(s / 60)) + ':' + two(s % 60);
    }
    function avatar(letter) {
      return el('span', 'cr-avatar', letter);
    }
    function stars(value, label) {
      var box = el('span', 'cr-stars');
      if (label) {
        box.setAttribute('role', 'img');
        box.setAttribute('aria-label', label);
      } else box.setAttribute('aria-hidden', 'true');
      var empty = el('span');
      var full = el('span');
      for (var i = 0; i < 5; i++) {
        empty.appendChild(glyph('star'));
        full.appendChild(glyph('star'));
      }
      full.style.inlineSize = Math.round((value / 5) * 100) + '%';
      box.appendChild(empty);
      box.appendChild(full);
      return box;
    }
    function brand() {
      var n = el('span', 'cr-brand');
      n.appendChild(el('span', 'cr-mark'));
      n.appendChild(el('span', 'cr-logo', ctx.brand));
      return n;
    }
    function head(kicker, title, lead, center) {
      var h = el('div', 'cr-head');
      if (center) h.setAttribute('data-center', 'true');
      if (kicker) h.appendChild(el('span', 'cr-kicker', kicker));
      h.appendChild(el('h2', null, title));
      if (lead) h.appendChild(el('p', null, lead));
      return h;
    }
    var reveals = [];
    function section(name, anchor) {
      var s = el('section', 'cr-section cr-rv');
      s.setAttribute('data-rv', name);
      if (!observing || S.seen[name]) s.setAttribute('data-in', 'true');
      else reveals.push(s);
      if (anchor) {
        s.setAttribute('data-section', name);
        var a = el('span', 'cr-anchor');
        a.setAttribute('data-anchor', name);
        s.appendChild(a);
      }
      return s;
    }
    function stagger(box) {
      box.classList.add('cr-stag');
      Array.prototype.forEach.call(box.children, function (c, i) {
        c.style.animationDelay = Math.min(i, 8) * 60 + 'ms';
      });
      return box;
    }
    function tick() {
      return ctx.icon('check');
    }
    function rootOf(ev) {
      return ev && ev.currentTarget && ev.currentTarget.getRootNode ? ev.currentTarget.getRootNode() : null;
    }
    function focusKey(shadow, k) {
      var n = k && shadow && shadow.querySelector ? shadow.querySelector('[data-k="' + k + '"]') : null;
      if (n) n.focus({ preventScroll: true });
    }
    function focusFirst(shadow) {
      var first = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
      if (first) first.focus({ preventScroll: true });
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

    // Numbers that count up the first time they come into view.
    var counters = [];
    function fmt(kind, v) {
      if (kind === 'percent') return ctx.num(v, { style: 'percent', maximumFractionDigits: 0 });
      if (kind === 'decimal') return ctx.num(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      if (kind === 'count') return '+' + ctx.num(Math.round(v));
      return ctx.num(Math.round(v));
    }
    function counter(group, kind, to) {
      var moving = observing && !still && !S.counted[group];
      var n = el('strong', null, fmt(kind, moving ? 0 : to));
      if (moving) counters.push({ node: n, group: group, kind: kind, to: to });
      return n;
    }
    function countUp(group) {
      var list = counters.filter(function (c) {
        return c.group === group;
      });
      if (!list.length || !win.requestAnimationFrame) return;
      var t0 = null;
      function step(now) {
        if (!list[0].node.isConnected) return;
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / 1200);
        var e = 1 - Math.pow(1 - p, 3);
        list.forEach(function (c) {
          c.node.textContent = fmt(c.kind, p >= 1 ? c.to : c.to * e);
        });
        if (p < 1) win.requestAnimationFrame(step);
      }
      win.requestAnimationFrame(step);
    }

    // The countdown: four boxes per clock, written in place every second.
    var clocks = [];
    function parts(ms) {
      var s = Math.ceil(ms / 1000);
      return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    }
    function left() {
      return live ? Math.max(0, S.ends - Date.now()) : SPAN;
    }
    function clock(soft) {
      var c = el('span', 'cr-clock');
      if (soft) c.setAttribute('data-soft', 'true');
      c.setAttribute('role', 'timer');
      c.setAttribute('aria-label', T.bar.timer);
      var p = parts(left());
      var nodes = [];
      T.bar.units.forEach(function (u, i) {
        var box = el('span');
        var v = el('strong', null, two(p[i]));
        box.appendChild(v);
        box.appendChild(el('small', null, u));
        c.appendChild(box);
        nodes.push(v);
      });
      clocks.push(nodes);
      return c;
    }
    function paintClocks(ms) {
      var p = parts(ms);
      clocks.forEach(function (nodes) {
        nodes.forEach(function (n, i) {
          var v = two(p[i]);
          if (n.textContent !== v) n.textContent = v;
        });
      });
    }

    // Opening and closing the dialogs and the drawer: the focus goes in, and back to the key that opened them.
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      ctx.set(function (s) {
        patch(s);
        s.opener = opener;
      });
      focusFirst(shadow);
    }
    function closing(shadow) {
      var opener = S.opener;
      ctx.set(function (s) {
        s.dialog = null;
        s.drawer = false;
        s.video.playing = false;
      });
      focusKey(shadow, opener);
    }
    function goTo(i, ev) {
      var shadow = rootOf(ev);
      var fromDrawer = S.drawer;
      ctx.set({ nav: i, drawer: false });
      ctx.reveal('[data-anchor="' + SECTIONS[i] + '"]');
      if (fromDrawer) focusKey(shadow, 'menu');
    }
    function enroll(plan) {
      return function (ev) {
        opening(ev, function (s) {
          var e = s.en;
          if (e.step === 'done' || e.plan !== plan) {
            var keep = e;
            s.en = freshEnroll(plan);
            s.en.name = keep.name;
            s.en.email = keep.email;
            s.en.company = keep.company;
            s.en.terms = keep.terms;
          }
          if (s.en.step === 'paying') s.en.step = 2;
          s.en.err = [false, false, false, false, false, false, false];
          s.dialog = 'enroll';
          s.drawer = false;
          s.video.playing = false;
        });
      };
    }
    function playLesson(index, ev) {
      opening(ev, function (s) {
        s.dialog = 'video';
        s.drawer = false;
        s.video = { lesson: index, at: 0, playing: false, muted: s.video.muted, rate: s.video.rate };
      });
    }
    function canWatch(l) {
      return l.type === 'video' && (l.free || S.enrolled);
    }
    function seatPrice(n) {
      return n >= PRICE.bulkFrom ? PRICE.bulk : PRICE.seat;
    }
    function amount() {
      return S.en.plan === 'team' ? S.seats * seatPrice(S.seats) : price;
    }
    function continueKey(label, k) {
      // After enrolling, the course's keys open the first lesson instead.
      return recipe(label, k, function (ev) {
        playLesson(0, ev);
      });
    }

    // ---------- The launch-offer bar ----------
    var promo = el('div', 'cr-promo');
    if (ended) promo.appendChild(el('span', null, T.bar.ended));
    else {
      promo.appendChild(el('b', 'cr-chip', T.bar.label));
      promo.appendChild(el('span', null, fill(T.bar.text, { off: off })));
      promo.appendChild(clock(false));
      if (!S.enrolled) promo.appendChild(b('cr-promo-go', T.bar.action, 'promo-go', enroll('one')));
    }
    root.appendChild(promo);

    // ---------- The header ----------
    var top = el('div', 'cr-top');
    var nav = el('header', 'cr-nav');
    nav.appendChild(brand());
    var links = el('nav', 'cr-links');
    T.nav.forEach(function (label, i) {
      var a = b('cr-link-key', label, 'nav-' + i, function (ev) {
        goTo(i, ev);
      });
      a.setAttribute('data-nav', String(i));
      if (S.nav === i) a.setAttribute('aria-current', 'true');
      links.appendChild(a);
    });
    nav.appendChild(links);
    var end = el('div', 'cr-nav-end');
    end.appendChild(S.enrolled ? continueKey(T.resume, 'cta') : recipe(T.enroll, 'cta', enroll('one')));
    var menu = iconKey('cr-menu', 'menu', T.menu[0], 'menu', function (ev) {
      opening(ev, function (s) {
        s.drawer = true;
      });
    });
    menu.setAttribute('aria-expanded', String(S.drawer));
    end.appendChild(menu);
    nav.appendChild(end);
    top.appendChild(nav);
    root.appendChild(top);

    var page = el('div', 'cr-page');

    // ---------- The hero ----------
    var hero = el('section', 'cr-hero');
    hero.setAttribute('aria-labelledby', 'cr-title');
    hero.setAttribute('data-in', observing && !still && !S.seen.hero ? 'now' : 'true');
    if (live) S.seen.hero = true;
    var ht = el('div', 'cr-hero-text');
    var badges = el('div', 'cr-badges');
    badges.appendChild(el('span', 'cr-badge', T.hero.badge));
    badges.appendChild(el('span', 'cr-updated', T.hero.updated));
    ht.appendChild(badges);
    var h1 = el('h1', null, T.course);
    h1.id = 'cr-title';
    ht.appendChild(h1);
    ht.appendChild(el('p', 'cr-lead', T.hero.lead));
    var proof = el('div', 'cr-proof');
    var score = el('span', 'cr-score');
    score.appendChild(el('strong', null, ctx.num(AVG, { minimumFractionDigits: 1 })));
    score.appendChild(stars(AVG, fill(T.reviews.rated, { n: ctx.num(AVG, { minimumFractionDigits: 1 }) })));
    score.appendChild(
      b('cr-more-link', fill(T.hero.reviews, { n: ctx.num(RATED) }), 'rating-link', function (ev) {
        goTo(3, ev);
      })
    );
    proof.appendChild(score);
    var learners = el('span');
    learners.appendChild(document.createTextNode(fill(T.hero.students, { n: ctx.num(STUDENTS) })));
    proof.appendChild(learners);
    ht.appendChild(proof);
    var by = el('div', 'cr-by');
    by.appendChild(avatar(T.coach.letter));
    by.appendChild(el('span', null, T.hero.with));
    by.appendChild(el('strong', null, T.coach.name));
    by.appendChild(el('span', null, '· ' + T.coach.role));
    ht.appendChild(by);
    var lessonsText = fill(T.lessonsCount, { n: ctx.num(FLAT.length) });
    var facts = el('ul', 'cr-facts');
    [glyph('level'), ctx.icon('clock'), glyph('globe'), glyph('award')].forEach(function (ic, i) {
      var f = T.hero.facts[i];
      var li = el('li');
      li.appendChild(ic);
      var tx = el('span');
      tx.appendChild(el('small', null, f[0]));
      tx.appendChild(el('strong', null, fill(f[1], { time: dur(TOTAL), lessons: lessonsText })));
      li.appendChild(tx);
      facts.appendChild(li);
    });
    ht.appendChild(facts);
    var actions = el('div', 'cr-actions');
    actions.appendChild(
      S.enrolled ? continueKey(T.resume, 'hero-enroll') : recipe(T.enroll, 'hero-enroll', enroll('one'))
    );
    var trailer = b('cr-link', null, 'trailer', function (ev) {
      playLesson(-1, ev);
    });
    var tp = el('span', 'cr-link-play');
    tp.appendChild(ctx.icon('play'));
    trailer.appendChild(tp);
    trailer.appendChild(el('span', null, T.hero.trailer + ' · ' + clockText(TRAILER)));
    actions.appendChild(trailer);
    ht.appendChild(actions);
    var guarantee = el('span', 'cr-note');
    guarantee.appendChild(glyph('shield'));
    guarantee.appendChild(el('span', null, fill(T.hero.guarantee, { d: ctx.num(PRICE.days) })));
    ht.appendChild(guarantee);
    hero.appendChild(ht);

    var hc = el('div', 'cr-hcard');
    var thumb = b('cr-thumb', null, 'thumb', function (ev) {
      playLesson(-1, ev);
    });
    thumb.setAttribute('aria-label', T.card.play);
    thumb.appendChild(cover(1, 0));
    var tpl = el('span', 'cr-thumb-play');
    tpl.appendChild(ctx.icon('play'));
    thumb.appendChild(tpl);
    thumb.appendChild(el('span', 'cr-thumb-len', T.card.length + ' · ' + clockText(TRAILER)));
    hc.appendChild(thumb);
    var hp = el('div', 'cr-price');
    hp.appendChild(amountIn('strong', null, price));
    if (!ended) {
      hp.appendChild(amountIn('span', 'cr-old', PRICE.old));
      var offTag = el('span', 'cr-tag', fill(T.card.off, { off: off }));
      offTag.setAttribute('data-tone', 'danger');
      hp.appendChild(offTag);
    }
    hc.appendChild(hp);
    if (!ended) {
      var ends = el('div', 'cr-ends');
      ends.appendChild(el('span', null, T.card.ends));
      ends.appendChild(clock(true));
      hc.appendChild(ends);
    }
    var wish = b('cr-alt cr-wish', null, 'wish', function () {
      var on = !S.wish;
      ctx.set({ wish: on });
      toast(T.card.wished[on ? 0 : 1]);
    });
    wish.setAttribute('aria-pressed', String(S.wish));
    wish.appendChild(glyph('heart'));
    wish.appendChild(el('span', null, T.card.wish[S.wish ? 1 : 0]));
    hc.appendChild(wish);
    hc.appendChild(el('h3', null, T.card.title));
    var incl = el('ul', 'cr-ticks');
    T.card.items.forEach(function (it) {
      var li = el('li');
      li.appendChild(tick());
      li.appendChild(el('span', null, fill(it, { video: dur(VIDEO) })));
      incl.appendChild(li);
    });
    hc.appendChild(incl);
    hero.appendChild(hc);
    page.appendChild(hero);

    // ---------- Numbers ----------
    var stats = el('div', 'cr-stats');
    stats.setAttribute('data-count', 'stats');
    STATS.forEach(function (s, i) {
      var box = el('div', 'cr-lift');
      box.appendChild(counter('stats', s[1], s[0]));
      box.appendChild(el('span', null, T.stats[i]));
      stats.appendChild(box);
    });
    page.appendChild(stats);

    var logos = el('div', 'cr-logos');
    logos.appendChild(el('span', null, T.logos.title));
    var names = el('div');
    T.logos.names.forEach(function (n) {
      names.appendChild(el('span', null, n));
    });
    logos.appendChild(names);
    page.appendChild(logos);

    // ---------- What you will learn, who it is for ----------
    var L = T.learn;
    var learn = section('learn', true);
    learn.appendChild(head(L.kicker, L.title));
    var checks = el('ul', 'cr-learn');
    L.items.forEach(function (it) {
      var li = el('li');
      li.appendChild(tick());
      li.appendChild(el('span', null, it));
      checks.appendChild(li);
    });
    learn.appendChild(stagger(checks));
    learn.appendChild(el('h3', 'cr-sub', L.forTitle));
    var who = el('div', 'cr-who');
    L.who.forEach(function (w) {
      var c = ctx.card(w[0], w[1]);
      c.classList.add('cr-lift');
      who.appendChild(c);
    });
    learn.appendChild(stagger(who));
    learn.appendChild(el('h3', 'cr-sub', L.needTitle));
    var needs = el('ul', 'cr-needs');
    L.needs.forEach(function (n) {
      var li = el('li');
      li.appendChild(tick());
      li.appendChild(el('span', null, n));
      needs.appendChild(li);
    });
    learn.appendChild(needs);
    page.appendChild(learn);

    // ---------- The curriculum ----------
    var C = T.curriculum;
    var cur = section('curriculum', true);
    cur.appendChild(head(C.kicker, C.title));
    var cbar = el('div', 'cr-cur-bar');
    var totals = el('div', 'cr-totals');
    totals.appendChild(
      el(
        'strong',
        'cr-total',
        fill(C.totals, { modules: ctx.num(LESSONS.length), lessons: lessonsText, time: dur(TOTAL) })
      )
    );
    totals.appendChild(el('span', null, fill(C.free, { n: ctx.num(FREE) })));
    cbar.appendChild(totals);
    var allOpen = S.open.every(Boolean);
    var expand = b('cr-alt', allOpen ? C.collapse : C.expand, 'expand', function () {
      toggled = -1;
      ctx.set(function (s) {
        s.open = s.open.map(function () {
          return !allOpen;
        });
      });
    });
    expand.setAttribute('aria-expanded', String(allOpen));
    cbar.appendChild(expand);
    cur.appendChild(cbar);
    var mods = el('div', 'cr-mods');
    var flatIndex = 0;
    LESSONS.forEach(function (mod, m) {
      var open = !!S.open[m];
      var md = el('div', 'cr-mod');
      md.setAttribute('data-open', String(open));
      var h = el('h3');
      var mh = b('cr-mod-head', null, 'mod-' + m, function () {
        toggled = S.open[m] ? -1 : m;
        ctx.set(function (s) {
          s.open = s.open.slice();
          s.open[m] = !s.open[m];
        });
      });
      mh.setAttribute('aria-expanded', String(open));
      mh.setAttribute('aria-controls', 'cr-mod-' + m);
      mh.appendChild(el('span', 'cr-mod-num', ctx.num(m + 1)));
      var mt = el('span', 'cr-mod-title');
      mt.appendChild(el('small', null, fill(C.module, { n: ctx.num(m + 1) })));
      mt.appendChild(el('strong', null, C.modules[m][0]));
      var mins = mod.reduce(function (a, l) {
        return a + l[0];
      }, 0);
      mt.appendChild(el('small', null, fill(C.meta, { n: ctx.num(mod.length), time: dur(mins) })));
      mh.appendChild(mt);
      mh.appendChild(ctx.icon('chevron'));
      h.appendChild(mh);
      md.appendChild(h);
      var ol = el('ol', 'cr-lessons');
      ol.id = 'cr-mod-' + m;
      ol.hidden = !open;
      if (open && toggled === m) ol.setAttribute('data-fresh', 'true');
      mod.forEach(function (l, i) {
        var idx = flatIndex + i;
        var lesson = FLAT[idx];
        var title = C.modules[m][1][i];
        var li = el('li', 'cr-lesson');
        li.setAttribute('data-type', lesson.type);
        var ty = el('span', 'cr-ltype');
        ty.appendChild(lesson.type === 'video' ? ctx.icon('play') : glyph(lesson.type));
        li.appendChild(ty);
        var main = el('span', 'cr-lmain');
        main.appendChild(el('span', null, title));
        var sub = el('span', 'cr-lsub');
        sub.appendChild(el('span', null, C.types[lesson.type]));
        if (canWatch(lesson)) {
          var pv = b('cr-preview', null, 'les-' + m + '-' + i, function (ev) {
            playLesson(idx, ev);
          });
          pv.appendChild(ctx.icon('play'));
          pv.appendChild(el('span', null, S.enrolled ? C.watch : C.preview));
          pv.setAttribute('aria-label', (S.enrolled ? C.watch : C.preview) + ': ' + title);
          sub.appendChild(pv);
        } else if (!S.enrolled) {
          var lk = el('span', 'cr-locked');
          lk.appendChild(glyph('lock'));
          lk.appendChild(el('span', 'cr-hide', C.locked));
          sub.appendChild(lk);
        }
        main.appendChild(sub);
        li.appendChild(main);
        li.appendChild(el('span', 'cr-ldur', dur(lesson.min)));
        ol.appendChild(li);
      });
      flatIndex += mod.length;
      md.appendChild(ol);
      mods.appendChild(md);
    });
    cur.appendChild(stagger(mods));
    page.appendChild(cur);

    // ---------- The instructor ----------
    var K = T.coach;
    var coach = section('instructor', true);
    coach.appendChild(head(K.kicker, K.title));
    var cc = el('div', 'cr-coach');
    var portrait = el('span', 'cr-portrait');
    portrait.setAttribute('aria-hidden', 'true');
    portrait.appendChild(el('span', null, K.letter));
    var pr = el('span');
    pr.appendChild(glyph('star'));
    pr.appendChild(el('span', null, ctx.num(COACH[0][0], { minimumFractionDigits: 1 })));
    portrait.appendChild(pr);
    cc.appendChild(portrait);
    var cm = el('div', 'cr-coach-main');
    var who2 = el('div');
    who2.appendChild(el('h3', null, K.name));
    who2.appendChild(el('span', 'cr-role', K.role));
    cm.appendChild(who2);
    K.bio.forEach(function (p) {
      cm.appendChild(el('p', null, p));
    });
    var cs = el('div', 'cr-cstats');
    cs.setAttribute('data-count', 'coach');
    COACH.forEach(function (s, i) {
      var box = el('div');
      box.appendChild(counter('coach', s[1], s[0]));
      box.appendChild(el('span', null, K.stats[i]));
      cs.appendChild(box);
    });
    cm.appendChild(cs);
    var follow = b('cr-alt', null, 'follow', function () {
      var on = !S.follow;
      ctx.set({ follow: on });
      if (on) toast(K.followed);
    });
    follow.setAttribute('aria-pressed', String(S.follow));
    follow.appendChild(S.follow ? ctx.icon('check') : ctx.icon('plus'));
    follow.appendChild(el('span', null, K.follow[S.follow ? 1 : 0]));
    cm.appendChild(follow);
    cc.appendChild(cm);
    coach.appendChild(cc);
    page.appendChild(coach);

    // ---------- Students' projects ----------
    var W = T.works;
    function cover(kind, tone) {
      var c = el('span', 'cr-cover');
      c.setAttribute('data-kind', String(kind));
      c.setAttribute('data-tone', String(tone));
      c.setAttribute('aria-hidden', 'true');
      var art = el('span');
      function bar(attr, size) {
        var i = el('i');
        if (attr) i.setAttribute('data-' + attr, 'true');
        if (size) i.style.inlineSize = size;
        return i;
      }
      if (kind === 0) {
        art.appendChild(bar(null, '50%'));
        art.appendChild(bar('soft'));
        art.appendChild(bar());
        art.appendChild(bar(null, '80%'));
        art.appendChild(bar(null, '65%'));
        art.appendChild(el('i', null)).style.background = 'none';
        art.appendChild(bar('on'));
      } else if (kind === 1) {
        art.appendChild(bar(null, '30%'));
        art.appendChild(bar('soft'));
        var row = el('b');
        row.appendChild(bar());
        row.appendChild(bar('on'));
        row.appendChild(bar());
        art.appendChild(row);
      } else {
        art.appendChild(bar('soft'));
        var main = el('b');
        main.appendChild(bar(null, '60%'));
        var chart = el('b');
        [40, 70, 55, 90, 65].forEach(function (hgt, i) {
          var c2 = bar(i === 3 ? 'on' : 'soft');
          c2.style.blockSize = hgt + '%';
          chart.appendChild(c2);
        });
        main.appendChild(chart);
        art.appendChild(main);
      }
      c.appendChild(art);
      return c;
    }
    function visibleProjects() {
      return PROJECT_KINDS.map(function (k, i) {
        return i;
      }).filter(function (i) {
        return S.pf < 0 || PROJECT_KINDS[i] === S.pf;
      });
    }
    var works = section('works', false);
    works.appendChild(head(W.kicker, W.title));
    var chips = el('div', 'cr-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', W.kicker);
    W.filters.forEach(function (f, i) {
      var v = i - 1;
      var ch = b(null, f, 'pf-' + i, function () {
        ctx.set({ pf: v });
      });
      ch.setAttribute('aria-pressed', String(S.pf === v));
      chips.appendChild(ch);
    });
    works.appendChild(chips);
    var tiles = el('div', 'cr-tiles');
    visibleProjects().forEach(function (i) {
      var it = W.items[i];
      var tile = b('cr-tile cr-lift', null, 'proj-' + i, function (ev) {
        opening(ev, function (s) {
          s.dialog = 'project';
          s.proj = i;
        });
      });
      tile.appendChild(cover(PROJECT_KINDS[i], i));
      var tx = el('span', 'cr-tile-text');
      tx.appendChild(el('strong', null, it[0]));
      tx.appendChild(el('small', null, fill(W.by, { name: it[1] }) + ' · ' + W.filters[PROJECT_KINDS[i] + 1]));
      tile.appendChild(tx);
      tiles.appendChild(tile);
    });
    works.appendChild(stagger(tiles));
    page.appendChild(works);

    // ---------- Reviews ----------
    var R = T.reviews;
    var reviews = section('reviews', true);
    reviews.appendChild(head(R.kicker, R.title));
    var rv = el('div', 'cr-rev');
    var sum = el('div', 'cr-summary');
    var avg = el('div', 'cr-avg');
    avg.appendChild(el('strong', null, ctx.num(AVG, { minimumFractionDigits: 1 })));
    var avgText = el('span');
    avgText.appendChild(stars(AVG, fill(R.rated, { n: ctx.num(AVG, { minimumFractionDigits: 1 }) })));
    avgText.appendChild(el('span', null, R.average + ' · ' + fill(R.count, { n: ctx.num(RATED) })));
    avg.appendChild(avgText);
    sum.appendChild(avg);
    var rbars = el('div', 'cr-rbars');
    rbars.setAttribute('role', 'group');
    rbars.setAttribute('aria-label', R.average);
    function starsLabel(n) {
      return fill(R.bars[5 - n], { n: ctx.num(n) });
    }
    [5, 4, 3, 2, 1].forEach(function (n) {
      var share = RATING[5 - n] / RATED;
      var bt = b('cr-rbar', null, 'rb-' + n, function () {
        freshFrom = 0;
        ctx.set(function (s) {
          s.rf = s.rf === n ? 0 : n;
          s.more = 3;
          s.loading = false;
        });
      });
      bt.setAttribute('aria-pressed', String(S.rf === n));
      bt.appendChild(el('span', null, starsLabel(n)));
      var track = el('span', 'cr-track');
      track.setAttribute('aria-hidden', 'true');
      var fillBar = el('span');
      fillBar.style.inlineSize = Math.max(1, Math.round(share * 100)) + '%';
      track.appendChild(fillBar);
      bt.appendChild(track);
      bt.appendChild(el('span', null, ctx.num(share, { style: 'percent', maximumFractionDigits: 0 })));
      rbars.appendChild(bt);
    });
    sum.appendChild(rbars);
    rv.appendChild(sum);
    var pool = R.items
      .map(function (x, i) {
        return i;
      })
      .filter(function (i) {
        return !S.rf || REVIEW_STARS[i] === S.rf;
      });
    var shownN = Math.min(S.more, pool.length);
    var rlist = el('div', 'cr-rlist');
    rlist.tabIndex = -1;
    key(rlist, 'reviews-list');
    var rtools = el('div', 'cr-rtools');
    var allKey = b('cr-alt', R.all, 'rf-all', function () {
      freshFrom = 0;
      ctx.set({ rf: 0, more: 3, loading: false });
    });
    allKey.setAttribute('aria-pressed', String(!S.rf));
    rtools.appendChild(allKey);
    var showing = el('span', null, fill(R.showing, { shown: ctx.num(shownN), total: ctx.num(pool.length) }));
    showing.setAttribute('aria-live', 'polite');
    rtools.appendChild(showing);
    rlist.appendChild(rtools);
    if (!pool.length) rlist.appendChild(el('p', 'cr-empty', R.empty));
    pool.slice(0, shownN).forEach(function (i, at) {
      var r = R.items[i];
      var card = el('article', 'cr-review');
      if (freshFrom >= 0 && at >= freshFrom) {
        card.setAttribute('data-fresh', 'true');
        card.style.animationDelay = (at - freshFrom) * 60 + 'ms';
      }
      card.setAttribute('data-stars', String(REVIEW_STARS[i]));
      var rh = el('div', 'cr-review-head');
      rh.appendChild(avatar(r[3]));
      var nm = el('span');
      nm.appendChild(el('strong', null, r[0]));
      nm.appendChild(el('small', null, r[1]));
      rh.appendChild(nm);
      rh.appendChild(stars(REVIEW_STARS[i], fill(R.rated, { n: ctx.num(REVIEW_STARS[i]) })));
      card.appendChild(rh);
      card.appendChild(el('p', null, r[2]));
      var on = !!S.helpful[i];
      var help = b('cr-help', null, 'help-' + i, function () {
        ctx.set(function (s) {
          s.helpful = s.helpful.slice();
          s.helpful[i] = !s.helpful[i];
        });
      });
      help.setAttribute('aria-pressed', String(on));
      help.appendChild(ctx.icon('check'));
      help.appendChild(el('span', null, fill(R.helpful, { n: ctx.num(HELPFUL[i] + (on ? 1 : 0)) })));
      card.appendChild(help);
      rlist.appendChild(card);
    });
    if (S.loading) {
      for (var sk = 0; sk < Math.min(3, pool.length - shownN); sk++) {
        var skel = el('div', 'cr-skel');
        skel.setAttribute('aria-hidden', 'true');
        skel.appendChild(el('i'));
        skel.appendChild(el('i'));
        skel.appendChild(el('i'));
        rlist.appendChild(skel);
      }
    }
    if (shownN < pool.length) {
      var more = b('cr-alt', S.loading ? R.loading : R.more, 'more', function (ev) {
        if (S.loading) return;
        var shadow = rootOf(ev);
        ctx.set({ loading: true });
        ctx.later(700, function (s) {
          s.loading = false;
          freshFrom = s.more;
          s.more += 3;
          // When nothing is left to load, the key goes: the focus moves to the list.
          win.setTimeout(function () {
            var still2 = shadow && shadow.querySelector && shadow.querySelector('[data-k="more"]');
            if (!still2) focusKey(shadow, 'reviews-list');
          }, 0);
        });
      });
      if (S.loading) more.setAttribute('aria-disabled', 'true');
      rlist.appendChild(more);
    }
    rv.appendChild(rlist);
    reviews.appendChild(rv);
    page.appendChild(reviews);

    // ---------- The prices ----------
    var P = T.pricing;
    var pricing = section('pricing', true);
    pricing.appendChild(head(P.kicker, P.title, null, true));
    var plans = el('div', 'cr-plans');
    var one = el('div', 'cr-plan cr-lift');
    one.setAttribute('data-plan', 'one');
    one.setAttribute('data-featured', 'true');
    var oh = el('div', 'cr-plan-head');
    oh.appendChild(el('h3', null, P.one.name));
    var pop = el('span', 'cr-tag', P.popular);
    pop.setAttribute('data-tone', 'accent');
    oh.appendChild(pop);
    one.appendChild(oh);
    one.appendChild(el('p', null, P.one.for));
    var opr = el('div', 'cr-price');
    opr.appendChild(amountIn('strong', null, price));
    if (!ended) {
      opr.appendChild(amountIn('span', 'cr-old', PRICE.old));
      var saveTag = el('span', 'cr-tag', fill(P.save, { off: off }));
      saveTag.setAttribute('data-tone', 'success');
      opr.appendChild(saveTag);
    }
    one.appendChild(opr);
    if (!ended) {
      var ends2 = el('div', 'cr-ends');
      ends2.appendChild(el('span', null, T.card.ends));
      ends2.appendChild(clock(true));
      one.appendChild(ends2);
    }
    var oul = el('ul', 'cr-ticks');
    P.one.items.forEach(function (it) {
      var li = el('li');
      li.appendChild(tick());
      li.appendChild(
        el('span', null, fill(it, { lessons: lessonsText, modules: ctx.num(LESSONS.length), video: dur(VIDEO) }))
      );
      oul.appendChild(li);
    });
    one.appendChild(oul);
    one.appendChild(S.enrolled ? continueKey(P.one.enrolled, 'plan-one') : recipe(T.enroll, 'plan-one', enroll('one')));
    var gb = el('div', 'cr-guarantee');
    gb.appendChild(glyph('shield'));
    var gt = el('span');
    gt.appendChild(el('strong', null, fill(P.guarantee[0], { d: ctx.num(PRICE.days) })));
    gt.appendChild(el('small', null, fill(P.guarantee[1], { d: ctx.num(PRICE.days) })));
    gb.appendChild(gt);
    one.appendChild(gb);
    plans.appendChild(one);

    var TM = P.team;
    var team = el('div', 'cr-plan cr-lift');
    team.setAttribute('data-plan', 'team');
    var th = el('div', 'cr-plan-head');
    th.appendChild(el('h3', null, TM.name));
    th.appendChild(glyph('bank'));
    team.appendChild(th);
    team.appendChild(el('p', null, TM.for));
    var seats = el('div', 'cr-seats');
    var sl = el('label', null, TM.seats);
    sl.setAttribute('for', 'cr-seats');
    sl.appendChild(el('small', null, fill(TM.range, { min: ctx.num(PRICE.min), max: ctx.num(PRICE.max) })));
    seats.appendChild(sl);
    var stepper = el('div', 'cr-stepper');
    function setSeats(n) {
      var v = Math.max(PRICE.min, Math.min(PRICE.max, isNaN(n) ? S.seats : n));
      ctx.set({ seats: v });
    }
    var less = b(null, '−', 'seat-less', function () {
      setSeats(S.seats - 1);
    });
    less.setAttribute('aria-label', TM.less);
    less.disabled = S.seats <= PRICE.min;
    var seatInput = el('input');
    seatInput.id = 'cr-seats';
    seatInput.type = 'number';
    seatInput.min = String(PRICE.min);
    seatInput.max = String(PRICE.max);
    seatInput.step = '1';
    seatInput.dir = 'ltr';
    seatInput.setAttribute('inputmode', 'numeric');
    seatInput.value = String(S.seats);
    key(seatInput, 'seat-input');
    var moreSeat = b(null, '+', 'seat-more', function () {
      setSeats(S.seats + 1);
    });
    moreSeat.setAttribute('aria-label', TM.more);
    moreSeat.disabled = S.seats >= PRICE.max;
    stepper.appendChild(less);
    stepper.appendChild(seatInput);
    stepper.appendChild(moreSeat);
    seats.appendChild(stepper);
    team.appendChild(seats);
    var tsum = el('div', 'cr-sum');
    tsum.setAttribute('aria-live', 'polite');
    var trow = el('div');
    trow.appendChild(el('span', null, TM.total));
    var totalNode = el('strong', 'cr-team-total');
    trow.appendChild(totalNode);
    tsum.appendChild(trow);
    var perNode = el('span');
    tsum.appendChild(perNode);
    var bulkNode = el('span');
    tsum.appendChild(bulkNode);
    function paintTeam(n) {
      totalNode.replaceChildren(money(n * seatPrice(n)));
      perNode.replaceChildren(ctx.rich(TM.perSeat, { price: money(seatPrice(n)) }));
      var bulk = n >= PRICE.bulkFrom;
      bulkNode.setAttribute('data-bulk', String(bulk));
      bulkNode.replaceChildren(
        bulk
          ? fill(TM.bulkOn, { n: ctx.num(PRICE.bulkFrom) })
          : ctx.rich(TM.bulk, { n: ctx.num(PRICE.bulkFrom), price: money(PRICE.bulk) })
      );
    }
    paintTeam(S.seats);
    seatInput.addEventListener('input', function () {
      var n = parseInt(seatInput.value, 10);
      if (n >= PRICE.min && n <= PRICE.max) {
        ctx.keep({ seats: n });
        paintTeam(n);
      }
    });
    seatInput.addEventListener('change', function () {
      setSeats(parseInt(seatInput.value, 10));
    });
    seatInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') setSeats(parseInt(seatInput.value, 10));
    });
    team.appendChild(tsum);
    var tul = el('ul', 'cr-ticks');
    TM.items.forEach(function (it) {
      var li = el('li');
      li.appendChild(tick());
      li.appendChild(el('span', null, it));
      tul.appendChild(li);
    });
    team.appendChild(tul);
    team.appendChild(b('cr-alt', TM.action, 'plan-team', enroll('team')));
    plans.appendChild(team);
    pricing.appendChild(stagger(plans));
    pricing.appendChild(el('p', 'cr-vat', P.vat));
    page.appendChild(pricing);

    // ---------- The certificate ----------
    var CE = T.cert;
    var certs = section('certificate', false);
    certs.setAttribute('data-end', 'true');
    var cw = el('div', 'cr-certs');
    var ctext = el('div', 'cr-cert-text');
    ctext.appendChild(head(CE.kicker, CE.title, CE.lead));
    var cf = el('div', 'cr-field');
    var cl = el('label', null, CE.label);
    cl.setAttribute('for', 'cr-cert-name');
    cf.appendChild(cl);
    var certName = S.cert.trim();
    var ci = el('input', 'cr-input');
    ci.id = 'cr-cert-name';
    ci.type = 'text';
    ci.setAttribute('autocomplete', 'name');
    ci.placeholder = CE.placeholder;
    ci.maxLength = 40;
    ci.value = S.cert;
    key(ci, 'cert-name');
    cf.appendChild(ci);
    ctext.appendChild(cf);
    cw.appendChild(ctext);
    var cert = el('div', 'cr-cert');
    cert.setAttribute('role', 'img');
    var cb2 = el('span', 'cr-cert-brand');
    cb2.appendChild(el('span', 'cr-mark'));
    cb2.appendChild(el('span', null, ctx.brand));
    cert.appendChild(cb2);
    cert.appendChild(el('h3', null, CE.heading));
    cert.appendChild(el('small', null, CE.given));
    var nameNode = el('span', 'cr-cert-name', certName || CE.fallback);
    nameNode.setAttribute('data-empty', String(!certName));
    cert.appendChild(nameNode);
    cert.appendChild(el('small', null, CE.for));
    cert.appendChild(el('span', 'cr-cert-course', T.course));
    cert.appendChild(el('small', null, fill(CE.hours, { time: dur(TOTAL) })));
    var cfoot = el('div', 'cr-cert-foot');
    var sig = el('span');
    sig.appendChild(el('strong', null, T.coach.name));
    sig.appendChild(el('small', null, CE.by));
    cfoot.appendChild(sig);
    var seal = el('span', 'cr-seal');
    seal.appendChild(glyph('award'));
    cfoot.appendChild(seal);
    var dt = el('span');
    dt.appendChild(el('strong', null, CE.month));
    var idLine = el('small', null, CE.id + ' ');
    idLine.appendChild(el('bdi', null, 'UX-2026-04817'));
    dt.appendChild(idLine);
    cfoot.appendChild(dt);
    cert.appendChild(cfoot);
    function certLabel(n) {
      cert.setAttribute('aria-label', CE.heading + ': ' + (n || CE.fallback) + ', ' + T.course);
    }
    certLabel(certName);
    ci.addEventListener('input', function () {
      var v = ci.value;
      ctx.keep({ cert: v });
      nameNode.textContent = v.trim() || CE.fallback;
      nameNode.setAttribute('data-empty', String(!v.trim()));
      certLabel(v.trim());
    });
    cw.appendChild(cert);
    certs.appendChild(cw);
    page.appendChild(certs);

    // ---------- The questions ----------
    var faq = section('faq', false);
    faq.appendChild(head('', T.faq.title, null, true));
    var qs = el('div', 'cr-faq');
    T.faq.items.forEach(function (item, i) {
      var open = !!S.faq[i];
      var box = el('div', 'cr-q');
      box.setAttribute('data-open', String(open));
      var h = el('h3');
      var k = b('cr-q-head', null, 'faq-' + i, function () {
        faqToggled = S.faq[i] ? -1 : i;
        ctx.set(function (s) {
          s.faq = s.faq.slice();
          s.faq[i] = !s.faq[i];
        });
      });
      k.setAttribute('aria-expanded', String(open));
      k.setAttribute('aria-controls', 'cr-faq-' + i);
      k.appendChild(el('span', null, item[0]));
      k.appendChild(ctx.icon(open ? 'close' : 'plus'));
      h.appendChild(k);
      box.appendChild(h);
      var a = el('p', null, item[1]);
      a.id = 'cr-faq-' + i;
      a.hidden = !open;
      if (open && faqToggled === i) a.setAttribute('data-fresh', 'true');
      box.appendChild(a);
      qs.appendChild(box);
    });
    faq.appendChild(qs);
    page.appendChild(faq);

    // ---------- The closing call ----------
    var final = el('section', 'cr-final cr-rv');
    final.setAttribute('data-rv', 'final');
    if (!observing || S.seen.final) final.setAttribute('data-in', 'true');
    else reveals.push(final);
    final.appendChild(el('h2', null, T.final.title));
    final.appendChild(el('p', null, T.final.lead));
    final.appendChild(
      S.enrolled ? continueKey(T.sticky.start, 'final-enroll') : recipe(T.enroll, 'final-enroll', enroll('one'))
    );
    var fn = el('span', 'cr-note');
    fn.appendChild(glyph('shield'));
    fn.appendChild(el('span', null, T.final.note));
    final.appendChild(fn);
    page.appendChild(final);

    // ---------- The footer ----------
    var foot = el('div', 'cr-foot');
    var about = el('div');
    about.appendChild(brand());
    about.appendChild(el('p', null, T.foot.about));
    foot.appendChild(about);
    var targets = [
      [1, 2, 4],
      [-1, -1, -1],
      [-2, -1, -1]
    ];
    T.foot.columns.forEach(function (c, ci2) {
      var col = el('div');
      col.appendChild(el('strong', null, c[0]));
      var ul = el('ul');
      c[1].forEach(function (x, xi) {
        var li = el('li');
        // The course's links go to their sections, «questions» to the questions; the others are sample links.
        li.appendChild(
          b(null, x, 'foot-' + ci2 + '-' + xi, function (ev) {
            var to = targets[ci2][xi];
            if (to >= 0) goTo(to, ev);
            else if (to === -2) ctx.reveal('[data-rv="faq"]');
          })
        );
        ul.appendChild(li);
      });
      col.appendChild(ul);
      foot.appendChild(col);
    });
    page.appendChild(foot);
    var footer = el('footer', 'cr-footer');
    footer.appendChild(el('span', null, T.foot.copy));
    var up = b('cr-up', null, 'up', function () {
      ctx.set({ nav: -1 });
      ctx.reveal(0);
    });
    up.appendChild(el('span', null, T.foot.top));
    up.appendChild(ctx.icon('arrow'));
    footer.appendChild(up);
    page.appendChild(footer);

    root.appendChild(page);

    // ---------- The layer: the bottom bar and the toast, the drawer, the dialogs ----------
    function overlay(kind, name) {
      var o = el('div', 'cr-overlay');
      o.setAttribute('data-kind', kind);
      var fresh = kind === 'drawer' ? !shown.drawer : shown.dialog !== name;
      if (fresh) o.setAttribute('data-enter', 'true');
      o.addEventListener('click', function (e) {
        if (e.target === o) closing(o.getRootNode());
      });
      return o;
    }
    function dialogBox(cls, title, name, closeLabel) {
      var d = el('div', cls);
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'cr-dlg-' + name);
      d.tabIndex = -1;
      key(d, 'dlg-' + name);
      var hd = el('div', 'cr-dialog-head');
      var h = el('h2', null, title);
      h.id = 'cr-dlg-' + name;
      hd.appendChild(h);
      hd.appendChild(
        iconKey('cr-close', 'close', closeLabel, 'close-' + name, function (ev) {
          closing(rootOf(ev));
        })
      );
      d.appendChild(hd);
      return d;
    }

    // The «Enroll» bar at the bottom: it slides in once the hero has left the window.
    var dock = el('div', 'cr-dock');
    var sticky = null;
    if (live) {
      sticky = el('div', 'cr-sticky');
      sticky.setAttribute('role', 'region');
      sticky.setAttribute('aria-label', T.enroll);
      sticky.setAttribute('data-show', String(S.bar && !S.dialog && !S.drawer));
      var st = el('span');
      st.appendChild(el('strong', null, S.enrolled ? T.sticky.enrolled : T.course));
      var stInfo = el('span', 'cr-price');
      if (!S.enrolled) {
        stInfo.appendChild(amountIn('strong', null, price));
        if (!ended) stInfo.appendChild(amountIn('span', 'cr-old', PRICE.old));
      } else stInfo.appendChild(el('span', 'cr-old', T.course));
      st.appendChild(stInfo);
      sticky.appendChild(st);
      sticky.appendChild(
        S.enrolled ? continueKey(T.sticky.start, 'sticky-go') : recipe(T.enroll, 'sticky-go', enroll('one'))
      );
      dock.appendChild(sticky);
    }
    if (S.toast) {
      var tt = el('div', 'cr-toast');
      if (shown.toast !== S.toastId) tt.setAttribute('data-fresh', 'true');
      tt.setAttribute('role', 'status');
      tt.appendChild(ctx.icon('check'));
      tt.appendChild(el('span', null, S.toast));
      dock.appendChild(tt);
    }
    if (dock.firstChild) ctx.layer.appendChild(dock);

    if (S.drawer) {
      var dw = overlay('drawer', 'drawer');
      var drawer = dialogBox('cr-drawer', ctx.brand, 'drawer', T.menu[1]);
      T.nav.forEach(function (label, i) {
        var k = b(null, label, 'drawer-' + i, function (ev) {
          goTo(i, ev);
        });
        k.setAttribute('data-nav', String(i));
        if (i === 0) k.setAttribute('data-first', 'true');
        if (S.nav === i) k.setAttribute('aria-current', 'true');
        drawer.appendChild(k);
      });
      drawer.appendChild(
        S.enrolled ? continueKey(T.resume, 'drawer-enroll') : recipe(T.enroll, 'drawer-enroll', enroll('one'))
      );
      dw.appendChild(drawer);
      ctx.layer.appendChild(dw);
    }

    // The player.
    var paintPlayer = null;
    if (S.dialog === 'video') {
      var V = T.video;
      var vs = S.video;
      var lesson = vs.lesson >= 0 ? FLAT[vs.lesson] : null;
      var len = lesson ? lesson.min * 60 : TRAILER;
      var vtitle = lesson ? C.modules[lesson.m][1][lesson.i] : V.trailer;
      var chapterAt = function (at) {
        var c = 0;
        CHAPTERS.forEach(function (from, i) {
          if (at >= from) c = i;
        });
        return c;
      };
      var vo = overlay('dialog', 'video');
      var vd = dialogBox('cr-dialog', vtitle, 'video', V.close);
      vd.setAttribute('data-wide', 'true');
      var vb = el('div', 'cr-dialog-body');
      vb.setAttribute('data-scroll', 'video');
      var screen = el('div', 'cr-screen');
      screen.setAttribute('data-playing', String(vs.playing));
      var cap = el('div', 'cr-screen-cap');
      cap.setAttribute('aria-hidden', 'true');
      cap.appendChild(
        el('span', null, lesson ? fill(V.where, { m: ctx.num(lesson.m + 1), l: ctx.num(lesson.i + 1) }) : ctx.brand)
      );
      var capTitle = el('strong', null, lesson ? vtitle : V.chapters[chapterAt(vs.at)]);
      cap.appendChild(capTitle);
      screen.appendChild(cap);
      var togglePlay = function () {
        ctx.set(function (s) {
          s.video.playing = !s.video.playing;
          if (s.video.playing && s.video.at >= len) s.video.at = 0;
        });
      };
      var playFace = function (node) {
        if (vs.playing) {
          var pz = el('span', 'cr-pause');
          pz.appendChild(el('span'));
          pz.appendChild(el('span'));
          node.appendChild(pz);
        } else node.appendChild(ctx.icon('play'));
      };
      var big = b('cr-big', null, 'v-big', togglePlay);
      big.setAttribute('aria-label', vs.playing ? V.pause : V.play);
      big.setAttribute('data-first', 'true');
      playFace(big);
      screen.appendChild(big);
      var eq = el('span', 'cr-eq');
      eq.setAttribute('aria-hidden', 'true');
      if (!vs.muted) for (var q = 0; q < 4; q++) eq.appendChild(el('span'));
      else eq.appendChild(glyph('muted'));
      screen.appendChild(eq);
      vb.appendChild(screen);
      var controls = el('div', 'cr-controls');
      var pp = b('cr-round', null, 'v-play', togglePlay);
      pp.setAttribute('aria-label', vs.playing ? V.pause : V.play);
      pp.setAttribute('aria-pressed', String(vs.playing));
      playFace(pp);
      controls.appendChild(pp);
      var time = el('span', 'cr-time');
      time.dir = 'ltr';
      controls.appendChild(time);
      var seek = el('input');
      seek.type = 'range';
      seek.min = '0';
      seek.max = String(len);
      seek.step = 'any';
      seek.value = String(vs.at);
      seek.setAttribute('aria-label', V.seek);
      key(seek, 'v-seek');
      seek.addEventListener('input', function () {
        var v = Math.max(0, Math.min(len, Number(seek.value) || 0));
        ctx.keep(function (s) {
          s.video.at = v;
        });
        paintPlayer();
      });
      controls.appendChild(seek);
      var mute = b('cr-round', null, 'v-mute', function () {
        ctx.set(function (s) {
          s.video.muted = !s.video.muted;
        });
      });
      mute.setAttribute('aria-label', V.mute);
      mute.setAttribute('aria-pressed', String(vs.muted));
      mute.appendChild(glyph(vs.muted ? 'muted' : 'volume'));
      controls.appendChild(mute);
      var rate = b('cr-rate', ctx.num(RATES[vs.rate]) + '×', 'v-rate', function () {
        ctx.set(function (s) {
          s.video.rate = (s.video.rate + 1) % RATES.length;
        });
      });
      rate.dir = 'ltr';
      rate.setAttribute('aria-label', V.rate + ': ' + ctx.num(RATES[vs.rate]) + '×');
      controls.appendChild(rate);
      vb.appendChild(controls);
      var chapterKeys = [];
      if (!lesson) {
        var chs = el('ol', 'cr-chapters');
        chs.setAttribute('aria-label', V.chaptersTitle);
        V.chapters.forEach(function (c, i) {
          var li = el('li');
          var ck = b(null, null, 'v-ch-' + i, function () {
            ctx.set(function (s) {
              s.video.at = CHAPTERS[i];
            });
          });
          ck.appendChild(el('span', null, clockText(CHAPTERS[i])));
          ck.appendChild(el('span', null, c));
          chapterKeys.push(ck);
          li.appendChild(ck);
          chs.appendChild(li);
        });
        vb.appendChild(chs);
      } else {
        var upnext = el('div', 'cr-upnext');
        var nextIdx = -1;
        for (var ni = vs.lesson + 1; ni < FLAT.length; ni++)
          if (canWatch(FLAT[ni])) {
            nextIdx = ni;
            break;
          }
        upnext.appendChild(el('span', null, fill(V.of, { n: ctx.num(vs.lesson + 1), total: ctx.num(FLAT.length) })));
        if (!S.enrolled) {
          upnext.appendChild(el('span', null, V.upsell));
          upnext.appendChild(
            recipe(T.enroll, 'v-enroll', function (ev) {
              var shadow = rootOf(ev);
              ctx.set(function (s) {
                s.dialog = 'enroll';
                s.video.playing = false;
                if (s.en.step === 'done' || s.en.plan !== 'one') s.en = freshEnroll('one');
                if (s.en.step === 'paying') s.en.step = 2;
              });
              focusFirst(shadow);
            })
          );
        }
        if (nextIdx >= 0) {
          var nk = b('cr-alt', null, 'v-next', function () {
            ctx.set(function (s) {
              s.video = { lesson: nextIdx, at: 0, playing: true, muted: s.video.muted, rate: s.video.rate };
            });
          });
          nk.appendChild(el('span', null, V.next));
          nk.appendChild(ctx.icon('arrow'));
          upnext.appendChild(nk);
        }
        vb.appendChild(upnext);
      }
      paintPlayer = function () {
        var at = S.video.at;
        if (!dragging) seek.value = String(at);
        seek.setAttribute('aria-valuetext', fill(V.at, { now: clockText(at), all: clockText(len) }));
        time.textContent = clockText(at) + ' / ' + clockText(len);
        if (!lesson) {
          var c = chapterAt(at);
          if (capTitle.textContent !== V.chapters[c]) capTitle.textContent = V.chapters[c];
          chapterKeys.forEach(function (k, i) {
            if (i === c) k.setAttribute('aria-current', 'true');
            else k.removeAttribute('aria-current');
          });
        }
      };
      var dragging = false;
      seek.addEventListener('pointerdown', function () {
        dragging = true;
      });
      seek.addEventListener('pointerup', function () {
        dragging = false;
      });
      paintPlayer();
      vd.appendChild(vb);
      vo.appendChild(vd);
      ctx.layer.appendChild(vo);
    }

    // The enrollment.
    if (S.dialog === 'enroll') {
      var E = T.enrollDialog;
      var en = S.en;
      var stepNum = en.step === 'done' ? 3 : en.step === 1 ? 1 : 2;
      var busy = en.step === 'paying';
      var eo = overlay('dialog', 'enroll');
      var ed = dialogBox('cr-dialog', E.title, 'enroll', E.close);
      var eb = el('div', 'cr-dialog-body');
      eb.setAttribute('data-scroll', 'enroll');
      var steps = el('ol', 'cr-steps');
      E.steps.forEach(function (label, i) {
        var n = i + 1;
        var li = el('li');
        li.setAttribute('data-state', n < stepNum ? 'done' : n === stepNum ? 'now' : 'next');
        if (n === stepNum) li.setAttribute('aria-current', 'step');
        var dot = el('span', 'cr-dot', n < stepNum ? null : ctx.num(n));
        if (n < stepNum) dot.appendChild(ctx.icon('check'));
        li.appendChild(dot);
        li.appendChild(el('span', null, label));
        steps.appendChild(li);
      });
      eb.appendChild(steps);
      var body = el('div', 'cr-step-body');
      if (shown.step !== stepNum || shown.dialog !== 'enroll') body.setAttribute('data-fresh', 'true');
      var shadowOf = function (ev) {
        return rootOf(ev);
      };
      var field = function (name, label, errIndex, opts) {
        var box = el('div', 'cr-field');
        var l = el('label', null, label);
        l.setAttribute('for', 'cr-en-' + name);
        box.appendChild(l);
        var inp = el('input', 'cr-input');
        inp.id = 'cr-en-' + name;
        inp.type = opts.type || 'text';
        inp.setAttribute('autocomplete', opts.auto || 'off');
        if (opts.ltr) inp.dir = 'ltr';
        if (opts.mode) inp.setAttribute('inputmode', opts.mode);
        if (opts.placeholder) inp.placeholder = opts.placeholder;
        if (opts.max && !opts.format) inp.maxLength = opts.max; // (a formatted field trims itself)
        inp.value = en[name];
        inp.disabled = busy;
        key(inp, 'en-' + name);
        if (opts.first) inp.setAttribute('data-first', 'true');
        inp.addEventListener('input', function () {
          var v = opts.format ? opts.format(inp.value) : inp.value;
          if (v !== inp.value) inp.value = v;
          ctx.keep(function (s) {
            s.en[name] = v;
          });
        });
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') opts.enter(e);
        });
        box.appendChild(inp);
        if (en.err[errIndex]) {
          inp.setAttribute('aria-invalid', 'true');
          inp.setAttribute('aria-describedby', 'cr-en-err-' + errIndex);
          var m = el('span', 'cr-msg');
          m.id = 'cr-en-err-' + errIndex;
          m.appendChild(ctx.icon('close'));
          m.appendChild(el('span', null, E.errors[errIndex]));
          box.appendChild(m);
        } else if (opts.hint) {
          var hn = el('span', 'cr-hint', opts.hint);
          hn.id = 'cr-en-hint-' + name;
          inp.setAttribute('aria-describedby', hn.id);
          box.appendChild(hn);
        }
        return box;
      };
      var orderBox = function () {
        var o = el('div', 'cr-order');
        o.appendChild(el('strong', null, E.summary));
        [
          [T.course, en.plan === 'team' ? fill(E.planTeam, { n: ctx.num(S.seats) }) : E.planOne],
          [E.amount, money(amount())]
        ].forEach(function (r) {
          var row = el('div');
          row.appendChild(el('span', null, r[0]));
          var v = el('span');
          v.appendChild(typeof r[1] === 'string' ? document.createTextNode(r[1]) : r[1]);
          row.appendChild(v);
          o.appendChild(row);
        });
        return o;
      };
      var next = function (ev) {
        var e = S.en;
        var err = [!e.name.trim(), !EMAIL.test(e.email.trim()), e.plan === 'team' && !e.company.trim(), !e.terms];
        var shadow = shadowOf(ev);
        var bad = err.indexOf(true);
        if (bad !== -1) {
          ctx.set(function (s) {
            s.en.err = err.concat([false, false, false]);
          });
          focusKey(shadow, ['en-name', 'en-email', 'en-company', 'en-terms'][bad]);
          return;
        }
        ctx.set(function (s) {
          s.en.err = [false, false, false, false, false, false, false];
          s.en.step = 2;
        });
        focusFirst(shadow);
      };
      var validExp = function (v) {
        var m = /^(\d{2})\/(\d{2})$/.exec(v);
        if (!m) return false;
        var mo = Number(m[1]);
        var yr = 2000 + Number(m[2]);
        var now = new Date();
        if (mo < 1 || mo > 12) return false;
        return yr > now.getFullYear() || (yr === now.getFullYear() && mo >= now.getMonth() + 1);
      };
      var pay = function (ev) {
        var e = S.en;
        var shadow = shadowOf(ev);
        if (e.method === 0) {
          var err = [e.card.replace(/\D/g, '').length !== 16, !validExp(e.exp), !/^\d{3}$/.test(e.cvc)];
          var bad = err.indexOf(true);
          if (bad !== -1) {
            ctx.set(function (s) {
              s.en.err = [false, false, false, false].concat(err);
            });
            focusKey(shadow, ['en-card', 'en-exp', 'en-cvc'][bad]);
            return;
          }
        }
        ctx.set(function (s) {
          s.en.err = [false, false, false, false, false, false, false];
          s.en.step = 'paying';
        });
        focusKey(shadow, 'dlg-enroll');
        ctx.later(e.method === 1 ? 1400 : 1000, function (s) {
          if (s.en.step !== 'paying') return;
          s.en.step = 'done';
          s.en.order = 40000 + (Math.floor(Date.now() / 1000) % 50000);
          s.enrolled = true;
          if (!s.cert.trim()) s.cert = s.en.name.trim();
          win.setTimeout(function () {
            if (S.dialog === 'enroll') focusKey(shadow, 'en-start');
          }, 0);
        });
      };
      if (en.step === 1) {
        body.appendChild(
          field('name', E.name, 0, { auto: 'name', first: true, hint: E.nameHint, enter: next, max: 60 })
        );
        body.appendChild(field('email', E.email, 1, { type: 'email', auto: 'email', ltr: true, enter: next, max: 80 }));
        if (en.plan === 'team')
          body.appendChild(field('company', E.company, 2, { auto: 'organization', enter: next, max: 60 }));
        var tbox = el('div', 'cr-field');
        var tl = el('label', 'cr-check');
        var tc = el('input');
        tc.type = 'checkbox';
        tc.id = 'cr-en-terms';
        tc.checked = en.terms;
        key(tc, 'en-terms');
        tc.addEventListener('change', function () {
          ctx.set(function (s) {
            s.en.terms = tc.checked;
            s.en.err = s.en.err.slice();
            s.en.err[3] = false;
          });
        });
        tl.appendChild(tc);
        tl.appendChild(el('span', null, E.terms));
        tbox.appendChild(tl);
        if (en.err[3]) {
          tc.setAttribute('aria-invalid', 'true');
          tc.setAttribute('aria-describedby', 'cr-en-err-3');
          var tm = el('span', 'cr-msg');
          tm.id = 'cr-en-err-3';
          tm.appendChild(ctx.icon('close'));
          tm.appendChild(el('span', null, E.errors[3]));
          tbox.appendChild(tm);
        }
        body.appendChild(tbox);
        body.appendChild(orderBox());
        var k1 = el('div', 'cr-keys');
        k1.appendChild(recipe(E.next, 'en-next', next));
        body.appendChild(k1);
      } else if (en.step === 2 || busy) {
        body.appendChild(orderBox());
        var fs = el('fieldset', 'cr-methods');
        fs.appendChild(el('legend', null, E.method));
        E.methods.forEach(function (m, i) {
          var lab = el('label', 'cr-method');
          lab.setAttribute('data-on', String(en.method === i));
          var r = el('input');
          r.type = 'radio';
          r.name = 'cr-method';
          r.value = String(i);
          r.checked = en.method === i;
          r.disabled = busy;
          key(r, 'en-m-' + i);
          if (en.method === i) r.setAttribute('data-first', 'true');
          r.addEventListener('change', function () {
            if (!r.checked) return;
            ctx.set(function (s) {
              s.en.method = i;
              s.en.err = [false, false, false, false, false, false, false];
            });
          });
          lab.appendChild(r);
          lab.appendChild(glyph(['card', 'wallet', 'bank'][i]));
          var mt2 = el('span');
          mt2.appendChild(el('strong', null, m[0]));
          mt2.appendChild(el('small', null, m[1]));
          lab.appendChild(mt2);
          fs.appendChild(lab);
        });
        body.appendChild(fs);
        var pane = el('div', 'cr-pane');
        if (shown.method !== en.method || shown.dialog !== 'enroll') pane.setAttribute('data-fresh', 'true');
        if (en.method === 0) {
          var demo = el('span', 'cr-demo');
          demo.appendChild(glyph('lock'));
          demo.appendChild(el('span', null, E.demo));
          pane.appendChild(demo);
          pane.appendChild(
            field('card', E.card, 4, {
              ltr: true,
              mode: 'numeric',
              placeholder: E.holders[0],
              max: 19,
              enter: pay,
              format: function (v) {
                return v
                  .replace(/\D/g, '')
                  .slice(0, 16)
                  .replace(/(\d{4})(?=\d)/g, '$1 ');
              }
            })
          );
          var two2 = el('div', 'cr-two');
          two2.appendChild(
            field('exp', E.exp, 5, {
              ltr: true,
              mode: 'numeric',
              placeholder: E.holders[1],
              max: 5,
              enter: pay,
              format: function (v) {
                var d = v.replace(/\D/g, '').slice(0, 4);
                return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
              }
            })
          );
          two2.appendChild(
            field('cvc', E.cvc, 6, {
              ltr: true,
              mode: 'numeric',
              placeholder: E.holders[2],
              max: 3,
              enter: pay,
              format: function (v) {
                return v.replace(/\D/g, '').slice(0, 3);
              }
            })
          );
          pane.appendChild(two2);
        } else if (en.method === 1) {
          pane.appendChild(el('span', 'cr-hint', E.wallet));
        } else {
          var dl = el('dl', 'cr-bank');
          E.bank.forEach(function (row, i) {
            var d = el('div');
            d.appendChild(el('dt', null, row[0]));
            var dd = el('dd', null, i === 1 ? ctx.brand : row[1]);
            if (i >= 2) dd.dir = 'ltr';
            d.appendChild(dd);
            dl.appendChild(d);
          });
          pane.appendChild(dl);
          pane.appendChild(el('span', 'cr-hint', E.bankNote));
        }
        body.appendChild(pane);
        if (busy) {
          var wait = el('div', 'cr-sending');
          wait.setAttribute('role', 'status');
          wait.appendChild(el('span', 'cr-spinner'));
          wait.appendChild(el('span', null, E.paying[en.method]));
          body.appendChild(wait);
        } else {
          var k2 = el('div', 'cr-keys');
          var back = b('cr-alt cr-back', null, 'en-back', function (ev) {
            var shadow = rootOf(ev);
            ctx.set(function (s) {
              s.en.step = 1;
              s.en.err = [false, false, false, false, false, false, false];
            });
            focusFirst(shadow);
          });
          back.appendChild(ctx.icon('arrow'));
          back.appendChild(el('span', null, E.back));
          k2.appendChild(back);
          k2.appendChild(
            recipe(en.method === 2 ? E.confirm : fill(E.pay, { amount: moneyText(amount()) }), 'en-pay', pay)
          );
          body.appendChild(k2);
          var sec = el('span', 'cr-secure');
          sec.appendChild(glyph('lock'));
          sec.appendChild(el('span', null, E.secure));
          body.appendChild(sec);
        }
      } else {
        var done = el('div', 'cr-done');
        done.setAttribute('role', 'status');
        done.appendChild(ctx.icon('check'));
        done.appendChild(el('h3', null, fill(E.doneTitle, { name: en.name.trim() })));
        var dp = el('p');
        dp.appendChild(
          ctx.rich(E.done[en.method], { amount: money(amount()), email: el('bdi', null, en.email.trim()) })
        );
        done.appendChild(dp);
        var ob = orderBox();
        var orow = el('div');
        orow.appendChild(el('span', null, E.order));
        var onum = el('span');
        onum.appendChild(el('bdi', null, '#' + ctx.num(en.order, { useGrouping: false })));
        orow.appendChild(onum);
        ob.appendChild(orow);
        done.appendChild(ob);
        var k3 = el('div', 'cr-keys');
        var go = recipe(E.start, 'en-start', function (ev) {
          var shadow = rootOf(ev);
          ctx.set(function (s) {
            s.dialog = 'video';
            s.video = { lesson: 0, at: 0, playing: true, muted: s.video.muted, rate: s.video.rate };
          });
          focusFirst(shadow);
        });
        go.setAttribute('data-first', 'true');
        k3.appendChild(go);
        k3.appendChild(
          b('cr-alt', E.later, 'en-later', function (ev) {
            closing(rootOf(ev));
          })
        );
        done.appendChild(k3);
        body.appendChild(done);
      }
      eb.appendChild(body);
      ed.appendChild(eb);
      eo.appendChild(ed);
      ctx.layer.appendChild(eo);
    }

    // The projects' viewer.
    if (S.dialog === 'project') {
      var list = visibleProjects();
      var pos = Math.max(0, list.indexOf(S.proj));
      var pi = list[pos];
      var item = W.items[pi];
      var po = overlay('dialog', 'project');
      var pd = dialogBox('cr-dialog', item[0], 'project', W.close);
      pd.setAttribute('data-wide', 'true');
      var pb = el('div', 'cr-dialog-body cr-viewer');
      pb.setAttribute('data-scroll', 'project');
      pb.appendChild(cover(PROJECT_KINDS[pi], pi));
      var meta = el('div', 'cr-viewer-meta');
      var kindTag = el('span', 'cr-tag', W.filters[PROJECT_KINDS[pi] + 1]);
      kindTag.setAttribute('data-tone', 'accent');
      meta.appendChild(kindTag);
      meta.appendChild(el('span', null, fill(W.by, { name: item[1] })));
      pb.appendChild(meta);
      pb.appendChild(el('p', null, item[2]));
      var pager = el('div', 'cr-pager');
      var move = function (d) {
        ctx.set({ proj: list[(pos + d + list.length) % list.length] });
      };
      var prevKey = iconKey('cr-round cr-back', 'arrow', W.prev, 'pj-prev', function () {
        move(-1);
      });
      prevKey.disabled = list.length < 2;
      pager.appendChild(prevKey);
      var counterText = el('span', null, fill(W.of, { n: ctx.num(pos + 1), total: ctx.num(list.length) }));
      counterText.setAttribute('aria-live', 'polite');
      pager.appendChild(counterText);
      var nextKey = iconKey('cr-round', 'arrow', W.next, 'pj-next', function () {
        move(1);
      });
      nextKey.setAttribute('data-first', 'true');
      nextKey.disabled = list.length < 2;
      pager.appendChild(nextKey);
      pb.appendChild(pager);
      pd.appendChild(pb);
      po.appendChild(pd);
      ctx.layer.appendChild(po);
    }

    // Esc closes what is open on top (and tells the engine it was used); Tab stays inside an open dialog.
    function keys(e) {
      if (e.key === 'Escape' && (S.drawer || S.dialog)) {
        e.preventDefault();
        closing(e.currentTarget.getRootNode());
        return;
      }
      if (e.key !== 'Tab') return;
      var boxes = e.currentTarget.querySelectorAll('[role="dialog"]');
      var box = boxes[boxes.length - 1];
      if (!box) return;
      var focusable = Array.prototype.filter.call(
        box.querySelectorAll('button, input, select, textarea'),
        function (n) {
          return !n.disabled && !(n.type === 'radio' && !n.checked);
        }
      );
      if (!focusable.length) return;
      var active = e.currentTarget.getRootNode().activeElement;
      if (e.shiftKey && (active === focusable[0] || active === box)) {
        e.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!e.shiftKey && active === focusable[focusable.length - 1]) {
        e.preventDefault();
        focusable[0].focus();
      }
    }
    ctx.layer.addEventListener('keydown', keys);

    // ---------- What runs while the example is on screen ----------
    // (A drawing for the library review page or a test of every identity leaves the live example's alone.)
    if (!live) return root;
    shown = {
      dialog: S.dialog,
      drawer: S.drawer,
      step: S.dialog === 'enroll' ? stepNum : null,
      method: S.dialog === 'enroll' ? S.en.method : null,
      toast: S.toastId
    };
    toggled = -1;
    faqToggled = -1;
    freshFrom = -1;
    if (watcher) watcher.disconnect();
    watcher = null;
    if (ticker) win.clearInterval(ticker);
    ticker = null;
    if (player) win.clearInterval(player);
    player = null;

    // The countdown's second hand: it writes the boxes in place; at zero the page is drawn again at full price.
    if (!ended) {
      var tickId = win.setInterval(function () {
        if (!root.isConnected) {
          win.clearInterval(tickId);
          return;
        }
        var ms = left();
        paintClocks(ms);
        if (ms <= 0) {
          win.clearInterval(tickId);
          ctx.set(function () {});
        }
      }, 1000);
      ticker = tickId;
    }

    // The player's clock: the time, the seek bar and the chapter move in place.
    if (paintPlayer && S.video.playing) {
      var last = Date.now();
      var playLen = S.video.lesson >= 0 ? FLAT[S.video.lesson].min * 60 : TRAILER;
      var playId = win.setInterval(function () {
        if (!root.isConnected) {
          win.clearInterval(playId);
          return;
        }
        var now = Date.now();
        var step = ((now - last) / 1000) * RATES[S.video.rate];
        last = now;
        var at = Math.min(playLen, S.video.at + step);
        ctx.keep(function (s) {
          s.video.at = at;
        });
        paintPlayer();
        if (at >= playLen) {
          win.clearInterval(playId);
          ctx.set(function (s) {
            s.video.playing = false;
          });
        }
      }, 250);
      player = playId;
    }

    // Reveals, counters, the header's mark for the section in view, and the bottom bar (after the hero).
    if (observing) {
      var spy = Array.prototype.slice.call(root.querySelectorAll('[data-section]'));
      spy.push(certs);
      var mark = function (i) {
        Array.prototype.forEach.call(root.querySelectorAll('[data-nav]'), function (n) {
          if (n.getAttribute('data-nav') === String(i)) n.setAttribute('aria-current', 'true');
          else n.removeAttribute('aria-current');
        });
        var layerRoot = ctx.layer;
        Array.prototype.forEach.call(layerRoot.querySelectorAll('[data-nav]'), function (n) {
          if (n.getAttribute('data-nav') === String(i)) n.setAttribute('aria-current', 'true');
          else n.removeAttribute('aria-current');
        });
      };
      var seen = new IntersectionObserver(
        function (entries) {
          if (!root.isConnected) return;
          entries.forEach(function (e) {
            var t = e.target;
            if (t === hero) {
              var away = !e.isIntersecting;
              if (away !== S.bar) ctx.keep({ bar: away });
              if (sticky) sticky.setAttribute('data-show', String(away && !S.dialog && !S.drawer));
              return;
            }
            if (!e.isIntersecting || e.intersectionRect.height < 24) return;
            var name = t.getAttribute('data-rv');
            if (name && !t.hasAttribute('data-in')) {
              t.setAttribute('data-in', 'now');
              ctx.keep(function (s) {
                s.seen[name] = true;
              });
            }
            var group = t.getAttribute('data-count');
            if (group && !S.counted[group]) {
              ctx.keep(function (s) {
                s.counted[group] = true;
              });
              countUp(group);
            }
          });
          // The header marks the section whose top has passed a line a third of the way down the window.
          var line = top.getBoundingClientRect().bottom + ctx.view * 0.3;
          var current = -1;
          spy.forEach(function (n, i) {
            if (n.getBoundingClientRect().top <= line) current = i < SECTIONS.length ? i : -1;
          });
          if (current !== S.nav) {
            ctx.keep({ nav: current });
            mark(current);
          }
        },
        { threshold: THRESHOLDS }
      );
      seen.observe(hero);
      reveals.forEach(function (n) {
        seen.observe(n);
      });
      spy.forEach(function (n) {
        if (reveals.indexOf(n) === -1) seen.observe(n);
      });
      if (counters.length) {
        seen.observe(stats);
        seen.observe(cs);
      }
      watcher = seen;
    }

    return root;
  }

  H.scenes.course = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);

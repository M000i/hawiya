/*
 * Preview scene «blog»: an online magazine about design, technology and culture (owner's request, 2026-11-30: five
 * examples per project type, «as if it were a real experience»). Browser: window.Hawiya.scenes.blog.
 *
 * Pages that switch from links, each shown from its top: Home (the story of the week, the latest with their sections,
 * the editor's picks, the most read, the sections as tiles with popular tags, the weekly letter), a section or a tag
 * (topic chips, newest or most read, «load more» with a skeleton), an article (a reading progress bar, the time left,
 * the author, a table of contents that follows the scroll and jumps, share keys, a text size key, a highlighted quote,
 * a list, a code block, a figure, footnotes that open in a popover, a link to a missing page, «save for later»,
 * claps with a count, related articles, threaded comments with replies, likes, a sort and a checked form, and the
 * link preview: how the article's link looks when it is sent in a chat, the website kit's ctx.shareCard), a writer
 * (bio, numbers, follow, their articles), the reading list, About, Contact (a checked form) and a page for a missing
 * link. The header hides while the reader scrolls down and comes back on the way up; a search covers the window with
 * results as you type and the recent searches; a subscribe key opens the letters; a drawer holds it all on a phone.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties, only
 * the identity's CSS variables; the recipes draw the main keys. What the user did lives in ctx.state.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      home: 'الرئيسية',
      cats: ['كل المقالات', 'تصميم', 'تقنية', 'ثقافة', 'رأي'],
      catAbout: [
        'كل ما نشرناه في الأقسام كلها، من الأحدث إلى الأقدم.',
        'الحرف والهوية والواجهات والعمارة: كيف تُصنع الأشياء التي نراها كل يوم.',
        'الأدوات التي تغيّر عملنا وحياتنا، مشروحة بلا تهويل ولا مصطلحات زائدة.',
        'كتب وأفلام وموسيقى ومدن، وما تقوله عنّا.',
        'آراء كتّابنا وضيوفنا في ما يشغل الوسط الإبداعي.'
      ],
      tags: [
        ['الخط العربي', 1],
        ['الهوية البصرية', 1],
        ['تجربة المستخدم', 1],
        ['العمارة', 1],
        ['الذكاء الاصطناعي', 2],
        ['الويب', 2],
        ['الخصوصية', 2],
        ['الأجهزة', 2],
        ['الكتب', 3],
        ['السينما', 3],
        ['المدن', 3],
        ['الموسيقى', 3],
        ['العمل الإبداعي', 4]
      ],
      // [name, role, letter, bio, followers, with the magazine since]
      authors: [
        [
          'ريم القحطاني',
          'محررة التصميم',
          'ر',
          'مصممة خطوط ومحررة التصميم في المجلة. تكتب عن الحرف العربي على الشاشات، وعن التفاصيل الصغيرة التي تجعل الواجهة مريحة للعين.',
          4820,
          2019
        ],
        [
          'فيصل الدوسري',
          'كاتب التقنية',
          'ف',
          'مهندس برمجيات سابق يشرح التقنية لمن لا يعمل فيها. يهتم بالخصوصية، وبالأدوات التي توفر الوقت فعلًا.',
          6310,
          2020
        ],
        [
          'هيا المطيري',
          'محررة الثقافة',
          'ه',
          'تكتب عن المدن والكتب والسينما، وتبحث دائمًا عن الحكاية التي تختبئ خلف المكان.',
          3975,
          2021
        ],
        [
          'ماجد الشهري',
          'رئيس التحرير',
          'م',
          'أسس المجلة ليقرأ العرب عن التصميم والتقنية بلغتهم، ويكتب مقال الرأي في أول كل شهر.',
          8140,
          2018
        ],
        [
          'لمى السبيعي',
          'مصممة واجهات',
          'ل',
          'تصمم الواجهات وتكتبها بالكود. تكتب عن الويب وتجربة المستخدم من داخل الفرق التي تبني المنتجات.',
          2290,
          2022
        ]
      ],
      // [title, dek, more, section, tags, author, day, month, minutes, reads, claps, picture]
      articles: [
        [
          'الحرف العربي على الشاشة: لماذا يتعب القارئ؟',
          'أغلب التطبيقات العربية تُصمَّم بالإنجليزية أولًا ثم تُترجم، فتأتي السطور مزدحمة والحروف صغيرة. هذا ما يمكن إصلاحه في أسبوع.',
          '',
          1,
          [0, 2],
          0,
          30,
          11,
          7,
          18400,
          1240,
          0
        ],
        [
          'كيف تشرح الذكاء الاصطناعي لأهلك في عشر دقائق',
          'بلا معادلات ولا مصطلحات: تشبيهات بسيطة تشرح ما تفعله هذه الأدوات، وما لا تستطيع فعله.',
          '',
          2,
          [4],
          1,
          28,
          11,
          6,
          22100,
          1810,
          1
        ],
        [
          'مدن نمشي فيها: دروس من الأحياء القديمة',
          'الأزقة الضيقة والظل والأفنية لم تكن صدفة. ماذا تعلّم الأحياء القديمة مدن اليوم؟',
          '',
          3,
          [10, 3],
          2,
          25,
          11,
          8,
          9700,
          860,
          2
        ],
        [
          'هوية بصرية في ثلاث كلمات',
          'قبل الألوان والشعار: لماذا تبدأ أنجح الهويات بثلاث كلمات يتفق عليها الفريق؟',
          'نطلب من كل فريق نعمل معه أن يكتب ثلاث كلمات تصف ما يريد أن يشعر به الناس. هذه الكلمات تحسم لاحقًا خلافات كثيرة حول اللون والخط والصورة، لأن السؤال يصبح: أيّ الخيارين أقرب إلى كلماتنا؟ وحين ينضم إلى الفريق شخص جديد، تكفيه الكلمات الثلاث ليفهم الهوية قبل أن يفتح أي ملف.',
          1,
          [1],
          4,
          27,
          11,
          5,
          7300,
          410,
          3
        ],
        [
          'إعدادات الخصوصية التي يجب أن تغيّرها اليوم',
          'خمس دقائق في إعدادات هاتفك تقلل ما تجمعه التطبيقات عنك إلى النصف تقريبًا.',
          'ابدأ بالأذونات: الموقع والميكروفون والصور. اسمح بالموقع أثناء استخدام التطبيق فقط، وأغلق الميكروفون عن كل تطبيق لا يحتاجه، واختر صورًا محددة بدل المكتبة كلها. ثم راجع التطبيقات التي لم تفتحها منذ شهور واحذفها، فكل تطبيق نائم ما زال يعرف عنك الكثير.',
          2,
          [6, 7],
          1,
          24,
          11,
          6,
          11200,
          690,
          4
        ],
        [
          'عشرة كتب عربية عن التصميم تستحق مكانًا في مكتبتك',
          'من تاريخ الخط إلى عمارة البيوت: قائمة اختارها محررو المجلة لمن يريد أن يبدأ.',
          'اخترنا كتبًا تُقرأ بلا خلفية متخصصة، ورتبناها من الأسهل إلى الأعمق. بعضها قديم يصعب العثور عليه، فأضفنا بدائل متاحة في المكتبات اليوم، وكتبنا تحت كل كتاب لمن يناسب وماذا ستخرج منه.',
          3,
          [8, 0],
          2,
          22,
          11,
          4,
          6400,
          520,
          5
        ],
        [
          'لا تصمم للجميع',
          'المنتج الذي يحاول إرضاء كل الناس ينتهي بلا شخصية. رأي في شجاعة الاختيار.',
          'كل قرار تصميم يقول نعم لفئة ولا لأخرى. الفرق التي تخاف من «لا» تضيف خيارًا فوق خيار حتى تصبح الواجهة قائمة طويلة لا يحبها أحد. الوضوح يبدأ حين نكتب لمن نصمم، ولمن لا نصمم، ثم نحترم ما كتبناه حين يأتي الطلب التالي.',
          4,
          [12, 2],
          3,
          20,
          11,
          5,
          8800,
          940,
          3
        ],
        [
          'الوضع الداكن ليس عكس الألوان',
          'لماذا تبدو بعض الواجهات الداكنة متعبة؟ التباين والظلال والألوان المشبعة تحتاج قواعد مختلفة.',
          'الأسود الكامل مع نص أبيض ناصع يرهق العين في الظلام. استخدم رماديًا داكنًا للخلفية، وخفّف تشبع الألوان الأساسية، واستبدل الظلال بفروق خفيفة في درجة السطح. ثم اختبر الواجهة ليلًا في غرفة مظلمة، فهناك تظهر الأخطاء التي لا تراها في النهار.',
          1,
          [2],
          4,
          18,
          11,
          6,
          9100,
          600,
          4
        ],
        [
          'موقع سريع على اتصال بطيء',
          'جرّبنا موقعنا على شبكة ضعيفة في طريق سفر. هذا ما غيّرناه حتى يفتح في ثانيتين.',
          'أكبر الفروق جاءت من أشياء بسيطة: صور بحجم الشاشة الفعلي، وخطوط أقل، وتحميل الأجزاء البعيدة عند الحاجة فقط. لم نحتج إلى إعادة بناء الموقع، بل إلى أسبوع من القياس على هاتف متوسط وشبكة بطيئة.',
          2,
          [5],
          4,
          15,
          11,
          7,
          5200,
          330,
          1
        ],
        [
          'السينما السعودية الجديدة بعيون مصمميها',
          'ملصقات وعناوين وألوان: لقاءات مع من يصنعون الصورة قبل أن نراها على الشاشة.',
          'تحدثنا مع ثلاثة مصممين عملوا على أفلام عُرضت هذا العام. اتفقوا على شيء واحد: الملصق الجيد يبيع شعور الفيلم لا قصته، والعنوان العربي يحتاج خطًا يُرسم له، لا خطًا يُختار من قائمة.',
          3,
          [9, 1],
          2,
          12,
          11,
          5,
          7600,
          480,
          5
        ],
        [
          'المشربية: ظل وخصوصية وهواء',
          'عنصر قديم يعود إلى واجهات المباني الحديثة. ما الذي يجعله أكثر من زخرفة؟',
          'المشربية تكسر أشعة الشمس وتسمح للهواء بالمرور، وتتيح لمن في الداخل أن يرى دون أن يُرى. حين تُصنع اليوم من المعدن أو الخشب المعالج تؤدي العمل نفسه، وتخفض حرارة الواجهة في الصيف بشكل ملحوظ.',
          1,
          [3],
          0,
          9,
          11,
          6,
          4300,
          290,
          2
        ],
        [
          'هل تحتاج فعلًا إلى هاتف جديد؟',
          'أسئلة بسيطة قبل الشراء توفر عليك المال، وتطيل عمر هاتفك الحالي سنتين.',
          'إذا كانت المشكلة في البطارية فاستبدالها أرخص كثيرًا من هاتف جديد. وإذا كان الهاتف بطيئًا فجرّب حذف التطبيقات التي لا تستخدمها وتحديث النظام قبل أن تقرر. أما إن كانت الكاميرا هي السبب، فاسأل نفسك متى طبعت آخر صورة.',
          2,
          [7],
          1,
          6,
          11,
          4,
          6900,
          350,
          3
        ],
        [
          'كيف تختار خطًا عربيًا لمشروعك',
          'وضوح الحروف الصغيرة، وتوافق الأرقام، ودعم الأوزان: قائمة قصيرة قبل أن تقع في الحب.',
          'اكتب جملة فيها حروف متشابهة مثل الباء والتاء والثاء والنون، واعرضها بحجم صغير على هاتف. إن صعبت قراءتها فلن ينقذها جمال العناوين. ثم تأكد أن الخط يضم أرقامه وعلامات الترقيم، وأن فيه وزنين على الأقل للنص والعناوين.',
          1,
          [0],
          0,
          3,
          11,
          5,
          5800,
          420,
          0
        ],
        [
          'موسيقى للعمل: ماذا يسمع المصممون؟',
          'سألنا عشرين مصممًا ومطورًا عن قوائمهم أثناء العمل، فجاءت الإجابات أغرب مما توقعنا.',
          'نصفهم تقريبًا يعمل على موسيقى بلا كلمات، وربعهم على أصوات المطر والمقاهي. أما البقية فيسمعون الألبوم نفسه منذ سنوات، ويقولون إن التكرار يساعدهم على التركيز لأن الدماغ يتوقف عن الانتباه للموسيقى.',
          3,
          [11],
          2,
          30,
          10,
          4,
          3900,
          260,
          4
        ],
        [
          'المحتوى العربي لا ينقصه القرّاء',
          'يقال إن العرب لا يقرؤون. أرقامنا تقول شيئًا آخر: القارئ موجود، وينتظر ما يستحق وقته.',
          'حين بدأنا كان السؤال الأكثر تكرارًا: من سيقرأ مقالًا طويلًا عن الخط؟ اليوم تتجاوز المقالات الطويلة غيرها في وقت القراءة. القارئ لا يهرب من الطول، بل من الحشو، ومن نص كُتب ليملأ صفحة لا ليقول شيئًا.',
          4,
          [12],
          3,
          27,
          10,
          6,
          6100,
          710,
          5
        ],
        [
          'أن تصمم واجهة لمساعد ذكي',
          'المحادثة ليست دائمًا أفضل واجهة. متى نعطي المستخدم أزرارًا بدل مربع نص فارغ؟',
          'المربع الفارغ يربك كثيرًا من الناس لأنهم لا يعرفون ماذا يكتبون. اقتراحات قصيرة فوق الحقل، وأمثلة لما يستطيع المساعد فعله، تضاعف عدد من يجرّبه أول مرة. وحين تكون المهمة واضحة، كحجز موعد، فالأزرار أسرع من أي محادثة.',
          2,
          [4, 2],
          4,
          23,
          10,
          7,
          8300,
          520,
          1
        ]
      ],
      // Three articles with their whole text: [kind, …] blocks, the notes, and the comments [name, text, minutes ago,
      // likes, the comment it answers or -1]. In a text, {n} is a note and [[words|n]] a link to article n (x: a link
      // that no longer leads anywhere).
      full: [
        {
          at: 0,
          body: [
            [
              'p',
              'افتح أي تطبيق عربي على هاتفك واقرأ فقرة كاملة. إن شعرت أن عينك تعمل أكثر من اللازم فلست وحدك. في اختبار أجريناه مع أربعين قارئًا، احتاج الناس وقتًا أطول بنحو الخُمس لقراءة النص نفسه حين صُمم بإعدادات الإنجليزية كما هي.{1}'
            ],
            ['h', 'ارتفاع السطر ليس تفصيلًا'],
            [
              'p',
              'الحروف العربية تمتد فوق السطر وتحته أكثر من اللاتينية: النقاط والهمزات والحركات وذيول الحروف مثل الراء والميم. حين يبقى ارتفاع السطر كما هو في الإنجليزية تتزاحم هذه الأجزاء وتتلامس بين السطور، فيقرأ المرء ببطء دون أن يعرف السبب.'
            ],
            [
              'quote',
              'النص العربي لا يحتاج إلى حجم أكبر بقدر ما يحتاج إلى مساحة يتنفس فيها.',
              'من ورشة «الحرف على الشاشة»'
            ],
            [
              'p',
              'القاعدة التي نبدأ بها: ارتفاع سطر أكبر بنحو الثلث مما تستخدمه للإنجليزية، وحجم نص أكبر بدرجة واحدة. ثم نختبر على هاتف حقيقي، لا على شاشة التصميم الكبيرة.'
            ],
            ['h', 'ما الذي تختبره قبل الإطلاق؟'],
            [
              'list',
              [
                'اقرأ فقرة طويلة على هاتف صغير في ضوء الشمس.',
                'تأكد أن الأرقام تتبع خط النص، لا خطًا آخر.{2}',
                'اكتب عنوانًا من سطرين وانظر هل تتلامس الحروف.',
                'جرّب أكبر حجم للخط في إعدادات الهاتف.'
              ]
            ],
            ['h', 'مثال من الكود'],
            ['p', 'هذه الأسطر تكفي لتبدأ في أي موقع. ضعها في ملف الأنماط، ثم غيّر القيم قليلًا وقارن بعينك:'],
            [
              'code',
              'CSS',
              ':root {\n  --font-body: "IBM Plex Sans Arabic", sans-serif;\n  --line-height: 1.75;\n}\n\n:lang(ar) p {\n  font-family: var(--font-body);\n  line-height: var(--line-height);\n  word-spacing: 0.05em;\n}'
            ],
            ['fig', 0, 'الفقرة نفسها قبل ضبط ارتفاع السطر وبعده.', ['قبل', 'بعد']],
            ['h', 'خلاصة'],
            [
              'p',
              'لا تحتاج إلى خط جديد ولا إلى إعادة تصميم. ابدأ بارتفاع السطر وحجم النص، ثم اختبر على هواتف حقيقية مع قرّاء حقيقيين، وستلاحظ الفرق من أول جلسة. وإن لم تختر خطك بعد فابدأ من [[دليلنا لاختيار الخط العربي|12]]، ولقصة هذا البحث من أولها اقرأ [[مقالنا القديم عن الخطوط|x]].'
            ]
          ],
          notes: [
            'اختبار داخلي أجرته المجلة في أكتوبر مع أربعين قارئًا تتراوح أعمارهم بين العشرين والستين.',
            'كثير من الخطوط العربية تأتي بأرقام لاتينية فقط، فيظهر الرقم بخط النظام بدل خط النص.'
          ],
          comments: [
            [
              'نورة',
              'رفعت ارتفاع السطر في تطبيقنا بعد قراءة المقال، فكان أول تعليق من المستخدمين: «صار الخط أوضح». شكرًا!',
              180,
              24,
              -1
            ],
            ['عبدالرحمن', 'هل تنصحون بخط معين للنصوص الطويلة؟', 1500, 9, -1],
            [
              'ريم القحطاني',
              'سؤال جميل. كتبنا دليلًا لاختيار الخط، وأهم ما فيه أن تجربه بحجم صغير على هاتف قبل أن تقرر.',
              1380,
              15,
              1
            ],
            ['سلطان', 'نقطة الأرقام مهمة جدًا، عانينا منها في لوحة التحكم عندنا.', 2900, 30, -1],
            ['منى', 'ونحن كذلك، كان الرقم يظهر بخط مختلف عن النص في الشاشة نفسها.', 2700, 3, 3]
          ]
        },
        {
          at: 1,
          body: [
            [
              'p',
              'سألتني أمي: «هل يفهم الهاتف ما أقول؟». كان سؤالًا بسيطًا، لكنه أصعب ما سُئلت عن الذكاء الاصطناعي. جرّبت إجابات كثيرة حتى وصلت إلى تشبيهات يفهمها أي شخص في دقائق، وهذه هي.'
            ],
            ['h', 'قارئ نهم بذاكرة غريبة'],
            [
              'p',
              'تخيّل شخصًا قرأ ملايين الصفحات، لكنه لا يتذكر صفحة بعينها. يتذكر فقط كيف تتوالى الكلمات عادة. حين تسأله، يكتب الكلمة الأكثر احتمالًا، ثم التي بعدها، وهكذا حتى تكتمل الإجابة.{1}'
            ],
            ['quote', 'هو لا يبحث عن الإجابة في مكان ما، بل يكتبها كلمة بعد كلمة.', 'من لقاء مع طلاب الجامعة'],
            ['h', 'ما الذي يجيده؟'],
            [
              'list',
              [
                'تلخيص نص طويل في نقاط قليلة.',
                'إعادة صياغة رسالة بأسلوب ألطف.',
                'شرح فكرة بأكثر من طريقة حتى تفهمها.',
                'اقتراح أفكار حين تبدأ من صفحة بيضاء.'
              ]
            ],
            ['h', 'وأين يخطئ؟'],
            [
              'p',
              'قد يكتب معلومة خاطئة بثقة كاملة، لأنه يختار الكلمات الأقرب لا الأصدق. لذلك نقول دائمًا: استخدمه لتبدأ لا لتنتهي، وتحقق من الأرقام والأسماء والتواريخ.{2}'
            ],
            [
              'fig',
              1,
              'ما يحدث حين تكتب سؤالك: نص يدخل، وكلمات تُختار واحدة بعد أخرى.',
              ['سؤالك', 'النموذج', 'الإجابة']
            ],
            ['h', 'جرّبوه معًا'],
            [
              'p',
              'أفضل شرح هو التجربة. اجلس مع أهلك واطلب من المساعد شيئًا يعرفونه جيدًا، كوصفة طبخ أو مثل شعبي، ودعهم يحكمون على الإجابة بأنفسهم. هذا مثال لطلب واضح:'
            ],
            [
              'code',
              'طلب',
              'اشرح لي كيف أزرع النعناع في شرفة صغيرة.\nاكتب الخطوات في خمس نقاط قصيرة،\nوبلغة بسيطة تناسب من لم يزرع من قبل.'
            ],
            [
              'p',
              'ستلاحظون أن السؤال الواضح يأتي بإجابة أوضح، وهذه أول قاعدة يتعلمها الجميع، صغارًا وكبارًا. ولمن يريد أن يتعمق، كتبنا عن [[تصميم واجهات المساعدات الذكية|15]].'
            ]
          ],
          notes: [
            'هذا تبسيط مقصود. النماذج الحقيقية تتعامل مع أجزاء من الكلمات، وتمر بمراحل تدريب وضبط أخرى.',
            'تتحسن هذه الأدوات بسرعة، لكن التحقق من المصدر يبقى عادة جيدة مع أي معلومة تقرؤها.'
          ],
          comments: [
            [
              'خالد',
              'جربت تشبيه القارئ النهم مع والدي ونجح فعلًا. صار يسأل المساعد عن طرق تحضير القهوة كل صباح.',
              300,
              31,
              -1
            ],
            ['أمل', 'أهم ما في المقال برأيي نقطة التحقق. كثيرون يصدقون كل ما يكتبه.', 900, 18, -1],
            [
              'فيصل الدوسري',
              'صحيح، ولهذا أنصح بأن تسأله دائمًا: «ما مصدر هذه المعلومة؟» ثم تبحث عنها بنفسك.',
              820,
              12,
              1
            ],
            ['بدر', 'مقال مفيد، ليتكم تكتبون جزءًا ثانيًا عن الصور.', 4300, 7, -1]
          ]
        },
        {
          at: 2,
          body: [
            [
              'p',
              'في صباح صيفي مشيت في حي قديم وسط المدينة. كانت الحرارة في الشارع الرئيس لا تُحتمل، لكن الأزقة بين البيوت كانت أبرد بشكل واضح، ولم يكن هناك مكيف واحد يعمل في الخارج. فمن أين جاء هذا الظل؟'
            ],
            ['h', 'الشوارع الضيقة تصنع ظلها'],
            [
              'p',
              'البيوت المتلاصقة والأزقة الضيقة لا تدع الشمس تصل إلى الأرض إلا وقت الظهيرة. والجدران السميكة من الطين تخزن البرودة ليلًا وتطلقها نهارًا.{1}'
            ],
            ['fig', 2, 'رسم تقريبي لحي قديم: أزقة ضيقة تتفرع إلى أفنية وساحة صغيرة.', ['فناء', 'زقاق', 'ساحة']],
            ['quote', 'المدينة التي يمشي فيها الناس مدينة يعرفون فيها جيرانهم.', 'من كتاب «حكايات الحارة»'],
            ['h', 'ماذا تأخذ مدن اليوم من هذه الأحياء؟'],
            [
              'list',
              [
                'أرصفة تظللها الأشجار أو المظلات في كل شارع.',
                'خدمات يومية على بعد عشر دقائق مشيًا.',
                'ساحات صغيرة بين المباني بدل الساحات الواسعة الفارغة.',
                'مبانٍ تواجه الشارع بأبوابها ونوافذها، لا بجدرانها.{2}'
              ]
            ],
            ['h', 'المشي عادة تُصنع'],
            [
              'p',
              'لن يمشي الناس لأن أحدًا طلب منهم ذلك، بل لأن المشي صار أسهل وأجمل من القيادة لمسافة قصيرة. وحين يحدث ذلك تتغير المدينة كلها: يعرف البائع زبائنه، ويلعب الأطفال قرب البيوت. وكتبنا أيضًا عن [[المشربية وظلها|10]].'
            ]
          ],
          notes: [
            'تُعرف هذه الخاصية بالكتلة الحرارية، وهي سبب برودة البيوت الطينية في النهار.',
            'يسمي المخططون هذا «الواجهات النشطة»، وهي من أقوى ما يشجع الناس على المشي.'
          ],
          comments: [
            [
              'سارة',
              'عشت طفولتي في حي قديم في الأحساء، وكل ما وصفتِه صحيح. كنا نلعب في الأزقة طوال النهار.',
              600,
              27,
              -1
            ],
            ['تركي', 'المشكلة أن مدننا اليوم مصممة للسيارات أولًا. كيف نغير ذلك؟', 2000, 11, -1],
            ['هيا المطيري', 'التغيير يبدأ بشوارع صغيرة: رصيف مظلل ومحل قريب. سأكتب عن تجارب ناجحة قريبًا.', 1900, 9, 1]
          ]
        }
      ],
      months: [
        'يناير',
        'فبراير',
        'مارس',
        'أبريل',
        'مايو',
        'يونيو',
        'يوليو',
        'أغسطس',
        'سبتمبر',
        'أكتوبر',
        'نوفمبر',
        'ديسمبر'
      ],
      date: '{d} {m}',
      // Counted words: [one, two, three to ten, eleven to ninety-nine, a hundred and more].
      forms: {
        read: ['دقيقة قراءة', 'دقيقتا قراءة', '{n} دقائق قراءة', '{n} دقيقة قراءة', '{n} دقيقة قراءة'],
        minutes: ['دقيقة', 'دقيقتان', '{n} دقائق', '{n} دقيقة', '{n} دقيقة'],
        articles: ['مقال واحد', 'مقالان', '{n} مقالات', '{n} مقالًا', '{n} مقال'],
        comments: ['تعليق واحد', 'تعليقان', '{n} تعليقات', '{n} تعليقًا', '{n} تعليق'],
        followers: ['متابع واحد', 'متابعان', '{n} متابعين', '{n} متابعًا', '{n} متابع'],
        results: ['نتيجة واحدة', 'نتيجتان', '{n} نتائج', '{n} نتيجة', '{n} نتيجة'],
        ago: {
          min: ['قبل دقيقة', 'قبل دقيقتين', 'قبل {n} دقائق', 'قبل {n} دقيقة', 'قبل {n} دقيقة'],
          hour: ['قبل ساعة', 'قبل ساعتين', 'قبل {n} ساعات', 'قبل {n} ساعة', 'قبل {n} ساعة'],
          day: ['أمس', 'قبل يومين', 'قبل {n} أيام', 'قبل {n} يومًا', 'قبل {n} يوم']
        }
      },
      reads: '{n} قراءة',
      top: {
        tagline: 'مجلة عن التصميم والتقنية والثقافة',
        sections: 'أقسام المجلة',
        search: 'ابحث في المجلة',
        saved: 'قائمة القراءة',
        subscribe: 'اشترك',
        subscribed: 'مشترك',
        menu: 'القائمة',
        closeMenu: 'إغلاق القائمة'
      },
      front: {
        featured: 'قصة الأسبوع',
        read: 'اقرأ المقال',
        latest: 'الأحدث',
        all: 'كل المقالات',
        picks: 'اختيارات المحرر',
        picksLead: 'ثلاث قراءات نرشحها لعطلة نهاية الأسبوع.',
        most: 'الأكثر قراءة',
        mostWhen: 'هذا الأسبوع',
        sections: 'تصفّح حسب القسم',
        popular: 'وسوم شائعة'
      },
      news: {
        title: 'النشرة الأسبوعية',
        lead: 'أفضل ما نشرناه في بريدك كل خميس، مع قراءة مختارة لا تجدها في الموقع.',
        label: 'بريدك الإلكتروني',
        ph: 'name@example.com',
        send: 'اشترك',
        err: 'اكتب بريدًا صحيحًا، مثل name@example.com',
        done: 'اشتركت بنجاح. أرسلنا رسالة تأكيد إلى {email}.',
        note: 'بلا إزعاج، ويمكنك إلغاء الاشتراك متى شئت.',
        readers: 'أكثر من {n} قارئ مشترك',
        letters: [
          ['الملخص الأسبوعي', 'كل خميس'],
          ['رسالة التصميم', 'مرتان في الشهر'],
          ['رسالة التقنية', 'كل أسبوعين']
        ],
        pickErr: 'اختر نشرة واحدة على الأقل.',
        dialog: 'اشترك في نشراتنا',
        dialogLead: 'اختر ما يناسبك من النشرات، ثم اكتب بريدك.',
        lettersLabel: 'النشرات',
        sending: 'جارٍ الاشتراك…',
        doneTitle: 'أهلًا بك بين قرّائنا',
        close: 'إغلاق',
        ok: 'تم'
      },
      list: {
        section: 'قسم',
        tag: 'وسم',
        topics: 'المواضيع',
        allTopics: 'الكل',
        sortLabel: 'الترتيب',
        sort: ['الأحدث', 'الأكثر قراءة'],
        more: 'حمّل المزيد',
        loading: 'جارٍ تحميل المزيد…',
        end: 'وصلت إلى آخر المقالات.',
        shown: 'عرض {n} من {total}',
        empty: 'لا مقالات في هذا الموضوع بعد.',
        reset: 'اعرض كل المواضيع',
        related: 'وسوم قريبة'
      },
      art: {
        by: 'بقلم',
        save: 'احفظ للقراءة لاحقًا',
        saved: 'محفوظ في قائمتك',
        savedToast: 'حُفظ في قائمة القراءة',
        removedToast: 'أُزيل من قائمة القراءة',
        view: 'عرض القائمة',
        share: 'شارك المقال',
        copy: 'نسخ الرابط',
        copied: 'نُسخ!',
        apps: ['إكس', 'لينكدإن', 'واتساب'],
        shareOn: 'شارك على {app}',
        shareToast: 'جاهز للمشاركة على {app}',
        preview: 'معاينة الرابط',
        previewLabel: 'كيف يظهر رابط المقال حين يُرسل في محادثة',
        previewDomain: 'example.com',
        size: 'حجم الخط',
        smaller: 'تصغير خط المقال',
        bigger: 'تكبير خط المقال',
        toc: 'في هذا المقال',
        progress: 'تقدّم القراءة',
        left: 'بقي من المقال {t}',
        finished: 'أنهيت المقال، شكرًا لقراءتك',
        notes: 'الحواشي',
        note: 'حاشية {n}',
        noteRef: 'الحاشية {n}',
        noteClose: 'إغلاق الحاشية',
        noteBack: 'ارجع إلى موضع الحاشية {n}',
        figure: 'شكل {n}',
        tags: 'الوسوم',
        claps: 'صفّق للمقال',
        clapsAsk: 'هل أعجبك المقال؟ صفّق حتى خمسين مرة.',
        clapsMine: 'صفّقت {n}',
        follow: 'متابعة',
        following: 'تتابع الكاتب',
        moreBy: 'كل مقالات الكاتب',
        related: 'مقالات ذات صلة',
        code: 'نسخ الكود',
        codeCopied: 'نُسخ',
        missing: 'رابط لم يعد يعمل'
      },
      cm: {
        title: 'التعليقات',
        sortLabel: 'ترتيب التعليقات',
        sort: ['الأبرز', 'الأحدث'],
        like: 'أعجبني',
        reply: 'رد',
        replyTo: 'ردًّا على {name}',
        replyLabel: 'ردّك على {name}',
        replySend: 'أرسل الرد',
        cancel: 'إلغاء',
        replyErr: 'اكتب ردّك أولًا.',
        you: 'أنت',
        now: 'الآن',
        author: 'الكاتب',
        form: 'أضف تعليقًا',
        name: 'الاسم',
        text: 'تعليقك',
        send: 'انشر التعليق',
        errs: ['اكتب اسمك.', 'اكتب تعليقًا من خمسة أحرف على الأقل.'],
        posted: 'نُشر تعليقك',
        replied: 'نُشر ردّك',
        empty: 'لا تعليقات بعد. كن أول من يعلّق.',
        kind: 'كن لطيفًا، فخلف كل اسم شخص حقيقي.'
      },
      writer: {
        kicker: 'من كتّابنا',
        since: 'في المجلة منذ {y}',
        stats: ['المقالات', 'المتابعون', 'القراءات'],
        list: 'مقالات {name}',
        others: 'كتّاب آخرون'
      },
      saved: {
        kicker: 'لك',
        title: 'قائمة القراءة',
        lead: 'المقالات التي حفظتها لتقرأها لاحقًا. تبقى هنا حتى تزيلها.',
        remove: 'أزل «{title}» من القائمة',
        empty: 'قائمتك فارغة. اضغط علامة الحفظ في أي مقال ليظهر هنا.',
        browse: 'تصفّح الأحدث',
        clear: 'امسح القائمة',
        cleared: 'مُسحت قائمة القراءة'
      },
      about: {
        kicker: 'عن المجلة',
        title: 'نكتب عن التصميم والتقنية والثقافة، بالعربية أولًا',
        lead: 'مجلة مستقلة يكتبها مصممون ومهندسون وكتّاب، لقرّاء يريدون أن يفهموا كيف تُصنع الأشياء من حولهم.',
        numbers: [
          [160, 'مقالًا طويلًا'],
          [24000, 'مشترك في النشرة'],
          [32, 'كاتبًا وكاتبة'],
          [8, 'سنوات من النشر']
        ],
        principlesTitle: 'ما نلتزم به',
        principles: [
          ['الوضوح قبل الزخرفة', 'نكتب بلغة يفهمها غير المتخصص، ونشرح المصطلح حين نحتاج إليه.'],
          ['نجرّب قبل أن نكتب', 'لا ننشر رأيًا في أداة أو كتاب قبل أن نستخدمه بأنفسنا.'],
          ['نصحح علنًا', 'إن أخطأنا صححنا المقال، وكتبنا في آخره ما الذي تغيّر.']
        ],
        team: 'فريق التحرير',
        write: [
          'اكتب معنا',
          'لديك فكرة مقال عن التصميم أو التقنية أو الثقافة؟ نقرأ كل اقتراح ونرد خلال أسبوع.',
          'أرسل اقتراحك'
        ]
      },
      contact: {
        kicker: 'تواصل',
        title: 'راسلنا',
        lead: 'لتصحيح معلومة، أو اقتراح مقال، أو إعلان، أو أي سؤال. نرد خلال يومي عمل.',
        name: 'الاسم',
        email: 'البريد الإلكتروني',
        subject: 'الموضوع',
        subjects: ['سؤال عام', 'اقتراح مقال', 'تصحيح معلومة', 'الإعلان والشراكات'],
        message: 'رسالتك',
        send: 'أرسل الرسالة',
        sending: 'جارٍ الإرسال…',
        errors: ['اكتب اسمك.', 'اكتب بريدًا صحيحًا، مثل name@example.com', 'اكتب رسالتك في عشرين حرفًا على الأقل.'],
        doneTitle: 'شكرًا يا {name}، وصلتنا رسالتك',
        doneText: 'نرد عليك على {email} خلال يومي عمل.',
        again: 'أرسل رسالة أخرى',
        info: [
          ['user', 'التحرير', 'editors@example.com'],
          ['bell', 'الإعلان', 'ads@example.com'],
          ['home', 'العنوان', 'حي السفارات، الرياض']
        ]
      },
      missing: {
        title: 'لم نجد هذه الصفحة',
        lead: 'ربما نُقل المقال أو تغيّر رابطه. جرّب البحث، أو ابدأ من أحدث ما نشرناه.',
        search: 'ابحث عن مقال',
        go: 'ابحث',
        back: 'إلى الرئيسية',
        suggest: 'قد يعجبك'
      },
      search: {
        title: 'البحث في المجلة',
        label: 'ابحث في المقالات والكتّاب والمواضيع',
        ph: 'ابحث عن مقال أو كاتب أو موضوع',
        close: 'إغلاق البحث',
        recent: 'عمليات بحث سابقة',
        clear: 'مسح الكل',
        remove: 'احذف «{q}»',
        samples: ['الذكاء الاصطناعي', 'الخط العربي', 'المدن'],
        trending: 'مواضيع رائجة',
        articles: 'مقالات',
        writers: 'كتّاب',
        topics: 'مواضيع',
        none: 'لا نتائج لـ «{q}». جرّب كلمة أقصر، أو تصفّح الأقسام.',
        keys: [
          ['Esc', 'للإغلاق'],
          ['Enter', 'لفتح أول نتيجة']
        ]
      },
      footer: {
        about: 'مجلة عربية مستقلة عن التصميم والتقنية والثقافة، تصدر من الرياض.',
        sections: 'الأقسام',
        magazine: 'المجلة',
        links: [
          ['about', 'عن المجلة'],
          ['contact', 'تواصل معنا'],
          ['saved', 'قائمة القراءة'],
          ['archive', 'الأرشيف القديم']
        ],
        follow: 'تابعنا',
        social: ['إكس', 'إنستغرام', 'يوتيوب'],
        opens: 'يفتح حسابنا على {app}',
        rights: '© {y} جميع الحقوق محفوظة',
        up: 'إلى الأعلى'
      }
    },
    en: {
      home: 'Home',
      cats: ['All articles', 'Design', 'Technology', 'Culture', 'Opinion'],
      catAbout: [
        'Everything we have published in every section, newest first.',
        'Type, identity, interfaces and buildings: how the things we see every day are made.',
        'The tools changing how we work and live, explained without hype or jargon.',
        'Books, films, music and cities, and what they say about us.',
        'Our writers and guests on what the creative world is talking about.'
      ],
      tags: [
        ['Arabic type', 1],
        ['Branding', 1],
        ['User experience', 1],
        ['Architecture', 1],
        ['AI', 2],
        ['The web', 2],
        ['Privacy', 2],
        ['Devices', 2],
        ['Books', 3],
        ['Film', 3],
        ['Cities', 3],
        ['Music', 3],
        ['Creative work', 4]
      ],
      authors: [
        [
          'Reem Alqahtani',
          'Design editor',
          'R',
          'A type designer and the magazine’s design editor. She writes about Arabic letters on screens, and the small details that make an interface easy on the eyes.',
          4820,
          2019
        ],
        [
          'Faisal Aldosari',
          'Technology writer',
          'F',
          'A former software engineer who explains technology to people outside it. He cares about privacy, and about tools that truly save time.',
          6310,
          2020
        ],
        [
          'Haya Almutairi',
          'Culture editor',
          'H',
          'She writes about cities, books and film, always looking for the story hiding behind a place.',
          3975,
          2021
        ],
        [
          'Majed Alshehri',
          'Editor in chief',
          'M',
          'He founded the magazine so Arab readers can read about design and technology in their own language, and writes the opinion piece at the start of every month.',
          8140,
          2018
        ],
        [
          'Lama Alsubaie',
          'Interface designer',
          'L',
          'She designs interfaces and builds them in code. She writes about the web and user experience from inside the teams that make products.',
          2290,
          2022
        ]
      ],
      articles: [
        [
          'Arabic type on screens: why do readers get tired?',
          'Most Arabic apps are designed in English first and translated later, so lines come out crowded and letters small. Here is what you can fix in a week.',
          '',
          1,
          [0, 2],
          0,
          30,
          11,
          7,
          18400,
          1240,
          0
        ],
        [
          'How to explain AI to your family in ten minutes',
          'No equations, no jargon: simple comparisons that explain what these tools do, and what they cannot do.',
          '',
          2,
          [4],
          1,
          28,
          11,
          6,
          22100,
          1810,
          1
        ],
        [
          'Cities we can walk in: lessons from old neighbourhoods',
          'Narrow lanes, shade and courtyards were no accident. What do old neighbourhoods teach today’s cities?',
          '',
          3,
          [10, 3],
          2,
          25,
          11,
          8,
          9700,
          860,
          2
        ],
        [
          'A brand identity in three words',
          'Before colors and a logo: why the best identities start with three words the team agrees on.',
          'We ask every team we work with to write three words for how they want people to feel. Later those words settle many arguments about color, type and imagery, because the question becomes: which option is closer to our words? And when someone new joins the team, the three words are enough to understand the identity before opening a single file.',
          1,
          [1],
          4,
          27,
          11,
          5,
          7300,
          410,
          3
        ],
        [
          'The privacy settings you should change today',
          'Five minutes in your phone’s settings cut what apps collect about you by about half.',
          'Start with permissions: location, microphone and photos. Allow location only while the app is in use, turn the microphone off for every app that does not need it, and share chosen photos instead of the whole library. Then look at the apps you have not opened in months and delete them, because every sleeping app still knows a lot about you.',
          2,
          [6, 7],
          1,
          24,
          11,
          6,
          11200,
          690,
          4
        ],
        [
          'Ten Arabic books on design worth a place on your shelf',
          'From the history of calligraphy to the architecture of homes: a list our editors picked for beginners.',
          'We chose books you can read without a specialist background, ordered from the easiest to the deepest. Some are old and hard to find, so we added alternatives you can buy today, and wrote under each book who it suits and what you will take from it.',
          3,
          [8, 0],
          2,
          22,
          11,
          4,
          6400,
          520,
          5
        ],
        [
          'Do not design for everyone',
          'A product that tries to please everyone ends up with no character. An opinion on the courage to choose.',
          'Every design decision says yes to some people and no to others. Teams afraid of “no” add option after option until the interface becomes a long list nobody loves. Clarity starts when we write down who we design for, and who we do not, and then keep to it when the next request arrives.',
          4,
          [12, 2],
          3,
          20,
          11,
          5,
          8800,
          940,
          3
        ],
        [
          'Dark mode is not inverted colors',
          'Why do some dark interfaces feel tiring? Contrast, shadows and saturated colors need different rules.',
          'Pure black with bright white text strains the eyes in the dark. Use a dark grey background, soften the saturation of your main colors, and replace shadows with slight differences in surface shade. Then test the interface at night in a dark room, where the mistakes you miss by day show up.',
          1,
          [2],
          4,
          18,
          11,
          6,
          9100,
          600,
          4
        ],
        [
          'A fast site on a slow connection',
          'We tried our site on a weak network on a road trip. Here is what we changed so it opens in two seconds.',
          'The biggest gains came from simple things: images at the real screen size, fewer fonts, and loading the far parts only when needed. We did not have to rebuild the site, just spend a week measuring on an average phone and a slow network.',
          2,
          [5],
          4,
          15,
          11,
          7,
          5200,
          330,
          1
        ],
        [
          'New Saudi cinema through its designers’ eyes',
          'Posters, titles and color: meeting the people who make the picture before we see it on screen.',
          'We spoke with three designers who worked on films released this year. They agreed on one thing: a good poster sells the feeling of a film, not its story, and an Arabic title needs lettering drawn for it, not a font picked from a list.',
          3,
          [9, 1],
          2,
          12,
          11,
          5,
          7600,
          480,
          5
        ],
        [
          'The mashrabiya: shade, privacy and air',
          'An old element returns to modern building fronts. What makes it more than ornament?',
          'A mashrabiya breaks the sun’s rays, lets air through, and lets people inside see without being seen. Made today in metal or treated wood, it does the same job, and noticeably cools a building front in summer.',
          1,
          [3],
          0,
          9,
          11,
          6,
          4300,
          290,
          2
        ],
        [
          'Do you really need a new phone?',
          'Simple questions before you buy save you money and add two years to your current phone.',
          'If the problem is the battery, replacing it costs far less than a new phone. If the phone is slow, try removing the apps you do not use and updating the system before you decide. And if the camera is the reason, ask yourself when you last printed a photo.',
          2,
          [7],
          1,
          6,
          11,
          4,
          6900,
          350,
          3
        ],
        [
          'How to choose an Arabic font for your project',
          'Clear small letters, matching digits, enough weights: a short checklist before you fall in love.',
          'Write a sentence full of letters that look alike, and show it small on a phone. If it is hard to read, beautiful headings will not save it. Then check that the font has its own digits and punctuation, and at least two weights for text and headings.',
          1,
          [0],
          0,
          3,
          11,
          5,
          5800,
          420,
          0
        ],
        [
          'Music for work: what do designers listen to?',
          'We asked twenty designers and developers about their work playlists, and the answers were stranger than we expected.',
          'About half work to music without words, and a quarter to the sound of rain and cafés. The rest have played the same album for years, and say repetition helps them focus because the brain stops paying attention to the music.',
          3,
          [11],
          2,
          30,
          10,
          4,
          3900,
          260,
          4
        ],
        [
          'Arabic content does not lack readers',
          'They say Arabs do not read. Our numbers say otherwise: the reader is there, waiting for something worth their time.',
          'When we started, the most common question was: who will read a long article about type? Today long articles beat the rest in reading time. Readers do not run from length; they run from padding, and from text written to fill a page rather than to say something.',
          4,
          [12],
          3,
          27,
          10,
          6,
          6100,
          710,
          5
        ],
        [
          'Designing an interface for an AI assistant',
          'A chat is not always the best interface. When should people get buttons instead of an empty text box?',
          'An empty box confuses many people because they do not know what to type. Short suggestions above the field, and examples of what the assistant can do, double the number of first tries. And when the task is clear, like booking an appointment, buttons are faster than any chat.',
          2,
          [4, 2],
          4,
          23,
          10,
          7,
          8300,
          520,
          1
        ]
      ],
      full: [
        {
          at: 0,
          body: [
            [
              'p',
              'Open any Arabic app on your phone and read a full paragraph. If your eyes feel like they are working too hard, you are not alone. In a test we ran with forty readers, people needed about a fifth more time to read the same text when it was set with the English settings as they were.{1}'
            ],
            ['h', 'Line height is not a detail'],
            [
              'p',
              'Arabic letters reach above and below the line more than Latin ones: dots, hamzas, vowel marks and the tails of letters. When the line height stays as it was for English, these parts crowd and touch between lines, and people read slowly without knowing why.'
            ],
            [
              'quote',
              'Arabic text does not need a bigger size as much as it needs room to breathe.',
              'From the “Type on screen” workshop'
            ],
            [
              'p',
              'The rule we start with: a line height about a third more than you use for English, and a body size one step larger. Then we test on a real phone, not on the large design screen.'
            ],
            ['h', 'What to test before launch'],
            [
              'list',
              [
                'Read a long paragraph on a small phone in sunlight.',
                'Check that digits follow the text font, not another one.{2}',
                'Write a two-line heading and see whether letters touch.',
                'Try the largest text size in the phone’s settings.'
              ]
            ],
            ['h', 'An example in code'],
            [
              'p',
              'These lines are enough to start on any site. Put them in your style sheet, then change the values a little and compare by eye:'
            ],
            [
              'code',
              'CSS',
              ':root {\n  --font-body: "IBM Plex Sans Arabic", sans-serif;\n  --line-height: 1.75;\n}\n\n:lang(ar) p {\n  font-family: var(--font-body);\n  line-height: var(--line-height);\n  word-spacing: 0.05em;\n}'
            ],
            ['fig', 0, 'The same paragraph before and after setting the line height.', ['Before', 'After']],
            ['h', 'In short'],
            [
              'p',
              'You do not need a new font or a redesign. Start with line height and text size, then test on real phones with real readers, and you will see the difference from the first session. If you have not chosen your font yet, start with [[our guide to choosing an Arabic font|12]], and for the story of this research from the start, read [[our old article on fonts|x]].'
            ]
          ],
          notes: [
            'An internal test the magazine ran in October with forty readers aged twenty to sixty.',
            'Many Arabic fonts ship with Latin digits only, so numbers show in the system font instead of the text font.'
          ],
          comments: [
            [
              'Noura',
              'I raised the line height in our app after reading this, and the first comment from our users was: “the text is clearer now”. Thank you!',
              180,
              24,
              -1
            ],
            ['Abdulrahman', 'Do you recommend a particular font for long texts?', 1500, 9, -1],
            [
              'Reem Alqahtani',
              'Good question. We wrote a guide to choosing a font, and the main point is to try it small on a phone before you decide.',
              1380,
              15,
              1
            ],
            ['Sultan', 'The point about digits matters a lot; we struggled with it in our dashboard.', 2900, 30, -1],
            ['Muna', 'Same here: numbers showed in a different font from the text on the same screen.', 2700, 3, 3]
          ]
        },
        {
          at: 1,
          body: [
            [
              'p',
              'My mother asked me: “Does the phone understand what I say?” It was a simple question, and the hardest I have been asked about AI. I tried many answers until I found comparisons anyone can follow in minutes, and here they are.'
            ],
            ['h', 'A hungry reader with an odd memory'],
            [
              'p',
              'Imagine someone who has read millions of pages but remembers none of them in particular. They only remember how words usually follow each other. When you ask them something, they write the most likely word, then the next, and so on until the answer is complete.{1}'
            ],
            [
              'quote',
              'It does not look the answer up somewhere; it writes it, one word after another.',
              'From a talk with university students'
            ],
            ['h', 'What is it good at?'],
            [
              'list',
              [
                'Summing up a long text in a few points.',
                'Rewording a message in a kinder way.',
                'Explaining an idea in more than one way until it clicks.',
                'Suggesting ideas when you start from a blank page.'
              ]
            ],
            ['h', 'And where does it go wrong?'],
            [
              'p',
              'It can write something false with full confidence, because it picks the closest words, not the truest. So we always say: use it to start, not to finish, and check numbers, names and dates.{2}'
            ],
            [
              'fig',
              1,
              'What happens when you type your question: text goes in, and words are picked one after another.',
              ['Your question', 'The model', 'The answer']
            ],
            ['h', 'Try it together'],
            [
              'p',
              'The best explanation is trying it. Sit with your family and ask the assistant for something they know well, like a recipe or a proverb, and let them judge the answer themselves. Here is an example of a clear request:'
            ],
            [
              'code',
              'Prompt',
              'Explain how to grow mint on a small balcony.\nWrite the steps as five short points,\nin simple words for someone who has never grown anything.'
            ],
            [
              'p',
              'You will notice that a clear question brings a clearer answer, and that is the first rule everyone learns, young and old. For those who want to go deeper, we wrote about [[designing interfaces for AI assistants|15]].'
            ]
          ],
          notes: [
            'A deliberate simplification. Real models work with pieces of words, and go through further training and tuning.',
            'These tools improve quickly, but checking the source stays a good habit with anything you read.'
          ],
          comments: [
            [
              'Khalid',
              'I tried the hungry reader comparison with my father and it really worked. Now he asks the assistant about ways to make coffee every morning.',
              300,
              31,
              -1
            ],
            ['Amal', 'For me the key point is checking. Many people believe everything it writes.', 900, 18, -1],
            [
              'Faisal Aldosari',
              'True, which is why I suggest always asking it: “Where does this come from?” and then looking it up yourself.',
              820,
              12,
              1
            ],
            ['Badr', 'Useful article; I hope you write a second part about images.', 4300, 7, -1]
          ]
        },
        {
          at: 2,
          body: [
            [
              'p',
              'One summer morning I walked through an old neighbourhood in the middle of the city. The heat on the main street was unbearable, but the lanes between the houses were clearly cooler, and not a single air conditioner was running outside. So where did that shade come from?'
            ],
            ['h', 'Narrow streets make their own shade'],
            [
              'p',
              'Houses built wall to wall and narrow lanes keep the sun off the ground except around noon. And thick mud walls store the cool of the night and give it back during the day.{1}'
            ],
            [
              'fig',
              2,
              'A rough drawing of an old neighbourhood: narrow lanes branching into courtyards and a small square.',
              ['Courtyard', 'Lane', 'Square']
            ],
            [
              'quote',
              'A city where people walk is a city where they know their neighbours.',
              'From the book “Tales of the quarter”'
            ],
            ['h', 'What can today’s cities take from them?'],
            [
              'list',
              [
                'Pavements shaded by trees or awnings on every street.',
                'Daily services within a ten-minute walk.',
                'Small squares between buildings instead of wide empty plazas.',
                'Buildings that face the street with doors and windows, not walls.{2}'
              ]
            ],
            ['h', 'Walking is a habit that is made'],
            [
              'p',
              'People will not walk because someone asked them to, but because walking became easier and nicer than driving a short distance. When that happens the whole city changes: shopkeepers know their customers, and children play near home. We also wrote about [[the mashrabiya and its shade|10]].'
            ]
          ],
          notes: [
            'This is called thermal mass, and it is why mud houses stay cool by day.',
            'Planners call these “active frontages”, among the strongest encouragements to walk.'
          ],
          comments: [
            [
              'Sara',
              'I grew up in an old neighbourhood in Al-Ahsa, and everything you describe is true. We played in the lanes all day long.',
              600,
              27,
              -1
            ],
            [
              'Turki',
              'The problem is that our cities today are designed for cars first. How do we change that?',
              2000,
              11,
              -1
            ],
            [
              'Haya Almutairi',
              'Change starts with small streets: a shaded pavement and a shop nearby. I will write about some that worked soon.',
              1900,
              9,
              1
            ]
          ]
        }
      ],
      months: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December'
      ],
      date: '{d} {m}',
      forms: {
        read: ['1 min read', '{n} min read', '{n} min read', '{n} min read', '{n} min read'],
        minutes: ['1 minute', '{n} minutes', '{n} minutes', '{n} minutes', '{n} minutes'],
        articles: ['1 article', '{n} articles', '{n} articles', '{n} articles', '{n} articles'],
        comments: ['1 comment', '{n} comments', '{n} comments', '{n} comments', '{n} comments'],
        followers: ['1 follower', '{n} followers', '{n} followers', '{n} followers', '{n} followers'],
        results: ['1 result', '{n} results', '{n} results', '{n} results', '{n} results'],
        ago: {
          min: ['a minute ago', '{n} minutes ago', '{n} minutes ago', '{n} minutes ago', '{n} minutes ago'],
          hour: ['an hour ago', '{n} hours ago', '{n} hours ago', '{n} hours ago', '{n} hours ago'],
          day: ['yesterday', '{n} days ago', '{n} days ago', '{n} days ago', '{n} days ago']
        }
      },
      reads: '{n} reads',
      top: {
        tagline: 'A magazine on design, technology and culture',
        sections: 'Sections',
        search: 'Search the magazine',
        saved: 'Reading list',
        subscribe: 'Subscribe',
        subscribed: 'Subscribed',
        menu: 'Menu',
        closeMenu: 'Close the menu'
      },
      front: {
        featured: 'Story of the week',
        read: 'Read the story',
        latest: 'Latest',
        all: 'All articles',
        picks: 'Editor’s picks',
        picksLead: 'Three reads we recommend for the weekend.',
        most: 'Most read',
        mostWhen: 'This week',
        sections: 'Browse by section',
        popular: 'Popular tags'
      },
      news: {
        title: 'The weekly letter',
        lead: 'The best of what we published, in your inbox every Thursday, with one pick you will not find on the site.',
        label: 'Your email',
        ph: 'name@example.com',
        send: 'Subscribe',
        err: 'Type a valid email, like name@example.com',
        done: 'You are subscribed. We sent a confirmation to {email}.',
        note: 'No spam, and you can leave any time.',
        readers: 'More than {n} readers subscribed',
        letters: [
          ['The weekly digest', 'Every Thursday'],
          ['The design letter', 'Twice a month'],
          ['The tech letter', 'Every other week']
        ],
        pickErr: 'Pick at least one letter.',
        dialog: 'Subscribe to our letters',
        dialogLead: 'Pick the letters you want, then type your email.',
        lettersLabel: 'Letters',
        sending: 'Subscribing…',
        doneTitle: 'Welcome among our readers',
        close: 'Close',
        ok: 'Done'
      },
      list: {
        section: 'Section',
        tag: 'Tag',
        topics: 'Topics',
        allTopics: 'All',
        sortLabel: 'Sort',
        sort: ['Newest', 'Most read'],
        more: 'Load more',
        loading: 'Loading more…',
        end: 'You have reached the end.',
        shown: 'Showing {n} of {total}',
        empty: 'No articles on this topic yet.',
        reset: 'Show all topics',
        related: 'Nearby tags'
      },
      art: {
        by: 'By',
        save: 'Save for later',
        saved: 'Saved to your list',
        savedToast: 'Saved to your reading list',
        removedToast: 'Removed from your reading list',
        view: 'View list',
        share: 'Share the article',
        copy: 'Copy link',
        copied: 'Copied!',
        apps: ['X', 'LinkedIn', 'WhatsApp'],
        shareOn: 'Share on {app}',
        shareToast: 'Ready to share on {app}',
        preview: 'Link preview',
        previewLabel: 'How the article’s link looks when it is sent in a chat',
        previewDomain: 'example.com',
        size: 'Text size',
        smaller: 'Smaller article text',
        bigger: 'Larger article text',
        toc: 'In this article',
        progress: 'Reading progress',
        left: '{t} left in the article',
        finished: 'You finished the article, thanks for reading',
        notes: 'Notes',
        note: 'Note {n}',
        noteRef: 'Note {n}',
        noteClose: 'Close the note',
        noteBack: 'Back to where note {n} is',
        figure: 'Figure {n}',
        tags: 'Tags',
        claps: 'Applaud the article',
        clapsAsk: 'Did you like it? Clap up to fifty times.',
        clapsMine: 'You clapped {n}',
        follow: 'Follow',
        following: 'Following',
        moreBy: 'All articles by the writer',
        related: 'Related articles',
        code: 'Copy the code',
        codeCopied: 'Copied',
        missing: 'A link that no longer works'
      },
      cm: {
        title: 'Comments',
        sortLabel: 'Sort comments',
        sort: ['Top', 'Newest'],
        like: 'Like',
        reply: 'Reply',
        replyTo: 'Replying to {name}',
        replyLabel: 'Your reply to {name}',
        replySend: 'Send reply',
        cancel: 'Cancel',
        replyErr: 'Write your reply first.',
        you: 'You',
        now: 'Just now',
        author: 'Writer',
        form: 'Add a comment',
        name: 'Name',
        text: 'Your comment',
        send: 'Post comment',
        errs: ['Type your name.', 'Write at least five characters.'],
        posted: 'Your comment was posted',
        replied: 'Your reply was posted',
        empty: 'No comments yet. Be the first.',
        kind: 'Be kind: behind every name is a real person.'
      },
      writer: {
        kicker: 'Our writers',
        since: 'With the magazine since {y}',
        stats: ['Articles', 'Followers', 'Reads'],
        list: 'Articles by {name}',
        others: 'Other writers'
      },
      saved: {
        kicker: 'For you',
        title: 'Reading list',
        lead: 'The articles you saved to read later. They stay here until you remove them.',
        remove: 'Remove “{title}” from the list',
        empty: 'Your list is empty. Press the save mark on any article to keep it here.',
        browse: 'Browse the latest',
        clear: 'Clear the list',
        cleared: 'Your reading list was cleared'
      },
      about: {
        kicker: 'About',
        title: 'We write about design, technology and culture, Arabic first',
        lead: 'An independent magazine written by designers, engineers and writers, for readers who want to understand how the things around them are made.',
        numbers: [
          [160, 'long reads'],
          [24000, 'newsletter readers'],
          [32, 'writers'],
          [8, 'years of publishing']
        ],
        principlesTitle: 'What we stand by',
        principles: [
          ['Clarity before ornament', 'We write so non-specialists understand, and explain a term when we need one.'],
          ['We try before we write', 'We never publish an opinion on a tool or a book before using it ourselves.'],
          ['We correct in public', 'When we get something wrong we fix the article, and note at its end what changed.']
        ],
        team: 'The editors',
        write: [
          'Write with us',
          'Have an idea for a piece on design, technology or culture? We read every pitch and reply within a week.',
          'Send your pitch'
        ]
      },
      contact: {
        kicker: 'Contact',
        title: 'Write to us',
        lead: 'To correct something, pitch a piece, advertise, or ask anything. We reply within two working days.',
        name: 'Name',
        email: 'Email',
        subject: 'Subject',
        subjects: ['A general question', 'A pitch', 'A correction', 'Advertising and partnerships'],
        message: 'Your message',
        send: 'Send the message',
        sending: 'Sending…',
        errors: ['Type your name.', 'Type a valid email, like name@example.com', 'Write at least twenty characters.'],
        doneTitle: 'Thank you, {name}, we got your message',
        doneText: 'We will reply at {email} within two working days.',
        again: 'Send another message',
        info: [
          ['user', 'Editors', 'editors@example.com'],
          ['bell', 'Advertising', 'ads@example.com'],
          ['home', 'Address', 'Diplomatic Quarter, Riyadh']
        ]
      },
      missing: {
        title: 'We could not find this page',
        lead: 'The article may have moved or its link changed. Try searching, or start from our latest.',
        search: 'Search for an article',
        go: 'Search',
        back: 'Go to the home page',
        suggest: 'You might like'
      },
      search: {
        title: 'Search the magazine',
        label: 'Search articles, writers and topics',
        ph: 'Search for an article, a writer or a topic',
        close: 'Close search',
        recent: 'Recent searches',
        clear: 'Clear all',
        remove: 'Remove “{q}”',
        samples: ['AI', 'Arabic type', 'Cities'],
        trending: 'Trending topics',
        articles: 'Articles',
        writers: 'Writers',
        topics: 'Topics',
        none: 'No results for “{q}”. Try a shorter word, or browse the sections.',
        keys: [
          ['Esc', 'to close'],
          ['Enter', 'to open the first result']
        ]
      },
      footer: {
        about: 'An independent Arabic magazine on design, technology and culture, published from Riyadh.',
        sections: 'Sections',
        magazine: 'The magazine',
        links: [
          ['about', 'About'],
          ['contact', 'Contact us'],
          ['saved', 'Reading list'],
          ['archive', 'The old archive']
        ],
        follow: 'Follow us',
        social: ['X', 'Instagram', 'YouTube'],
        opens: 'Opens our {app} account',
        rights: '© {y} All rights reserved',
        up: 'Back to top'
      }
    }
  };

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PER = 6; // articles a list shows at first, and how many «load more» adds
  var SIZES = [0.9, 1, 1.12, 1.25, 1.4]; // the article's text sizes (A− / A+)
  var MAX_CLAPS = 50;
  var NS = 'http://www.w3.org/2000/svg';
  var GLYPHS = {
    bookmark: 'M6.5 3.5h11v17l-5.5-4-5.5 4z',
    heart: 'M12 19.5s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7.5 2.3c0 5.6-7.5 10.2-7.5 10.2z',
    clap: 'M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5M5.3 5.3l2.5 2.5M16.2 16.2l2.5 2.5M5.3 18.7l2.5-2.5M16.2 7.8l2.5-2.5M12 9l.9 2.1 2.1.9-2.1.9L12 15l-.9-2.1L9 12l2.1-.9z',
    link: 'M10 14.2a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.1 1.1M14 9.8a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.1-1.1',
    reply: 'M9.5 6.5 4.5 11.5l5 5M4.5 11.5h9a6 6 0 0 1 6 6v1',
    copy: 'M9 9h10.5v11.5H9zM5 15V3.5h10.5',
    mail: 'M3.5 6h17v12.5h-17zM3.5 6.5l8.5 6.5 8.5-6.5',
    trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13',
    book: 'M3.5 6c2.8-1.2 5.7-1.1 8.5.9 2.8-2 5.7-2.1 8.5-.9v12.5c-2.8-1.2-5.7-1.1-8.5.9-2.8-2-5.7-2.1-8.5-.9zM12 6.9v12.5'
  };

  // What lives across drawings while the example is on screen: the window's scroll and what it moves, the watchers,
  // and what the previous drawing showed (so only what is new animates).
  var run = {
    win: null,
    onScroll: null,
    raf: 0,
    lastY: 0,
    hidden: false,
    hold: 0,
    goal: -1,
    observers: [],
    focus: null
  };
  var seen = {}; // the parts that came in while scrolling (they stay in)
  var turns = {}; // from page to page (ctx.pages): what the last drawing showed
  var prev = {}; // the previous drawing: its page, its overlays, its toast

  function unwire() {
    if (run.win && run.onScroll) run.win.removeEventListener('scroll', run.onScroll);
    run.win = null;
    run.onScroll = null;
    if (run.raf && root.cancelAnimationFrame) root.cancelAnimationFrame(run.raf);
    run.raf = 0;
    run.observers.forEach(function (o) {
      o.disconnect();
    });
    run.observers = [];
  }

  function freshContact(subject) {
    return { name: '', email: '', subject: subject || 0, message: '', errors: [false, false, false], phase: 'form' };
  }

  function start() {
    return {
      page: 'home', // home | section | tag | article | writer | saved | about | contact | missing
      section: 0, // 0: all articles; 1 to 4: a section
      tag: 0,
      topic: -1, // the topic chip on a list (-1: all)
      sort: 0, // 0: newest; 1: most read
      shown: PER,
      loading: false,
      article: 0,
      writer: 0,
      drawer: false,
      search: false,
      q: '',
      recent: [0, 1], // numbers: the sample searches; text: what the reader searched for here
      sub: { open: false, email: '', picks: [true, false, false], errors: [false, false], phase: 'form' },
      subscribed: false,
      news: { email: '', status: null },
      opener: null,
      saved: [5],
      claps: {}, // article → claps from this reader
      burst: 0,
      burstOn: false,
      font: 1,
      note: -1, // the open footnote
      toc: -1, // the heading being read
      tocOpen: false,
      sharePreview: false, // the article's link preview shown
      copied: null, // 'link' or 'code-n', for a moment
      copyId: 0,
      follows: {},
      cm: {
        sort: 0,
        liked: {},
        reply: null,
        replyText: '',
        replyErr: false,
        name: '',
        text: '',
        errs: [false, false],
        added: [],
        seq: 0,
        fresh: null
      },
      miss: '',
      contact: freshContact(0),
      toast: null, // [kind, number, with the «view list» key]
      toastId: 0
    };
  }

  var CSS = [
    ':where(.bl-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.bl-b):disabled { cursor: default; }',
    '@keyframes bl-fade { from { opacity: 0; } }',
    '@keyframes bl-rise { from { opacity: 0; transform: translateY(var(--motion-distance, 0.6rem)) scale(0.98); } }',
    '@keyframes bl-drop { from { opacity: 0; transform: translateY(calc(var(--motion-distance, 0.75rem) * -1)); } }',
    '@keyframes bl-in-rtl { from { transform: translateX(100%); } }',
    '@keyframes bl-in-ltr { from { transform: translateX(-100%); } }',
    '@keyframes bl-spin { to { transform: rotate(360deg); } }',
    '@keyframes bl-shimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }',
    '@keyframes bl-up { from { opacity: 0; transform: translateY(0.4rem); } 25% { opacity: 1; } to { opacity: 0; transform: translateY(-1.4rem); } }',
    '@keyframes bl-flash { from { background-color: color-mix(in srgb, var(--color-primary) 16%, transparent); } }',
    '.bl-still { animation: none !important; }',
    '.bl { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.bl-g { display: inline-flex; flex: none; inline-size: 1.15em; block-size: 1.15em; vertical-align: -0.2em; }',
    '.bl-g > svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .bl-g[data-mirror="true"] > svg { transform: scaleX(-1); }',
    // The identity's icons inside small keys: its frame would not fit there.
    '.bl-ik .hw-icon, .bl-close .hw-icon, .bl-more .hw-icon, .bl-tool .hw-icon, .bl-act .hw-icon, .bl-msg .hw-icon, .bl-toast .hw-icon, .bl-crumbs .hw-icon, .bl-hit .hw-icon, .bl-recent .hw-icon, .bl-up .hw-icon, .bl-flow .hw-icon, .bl-toc-key .hw-icon, .bl-done > .hw-icon, .bl-search-bar > .hw-icon, .bl-meta .hw-icon, .bl-info .hw-icon, .bl-check .hw-icon { inline-size: 1.1em; block-size: 1.1em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.bl-h { margin: 0; font-size: inherit; line-height: inherit; }',
    '.bl-save[aria-pressed="true"] path, .bl-tool[aria-pressed="true"] path { fill: currentColor; }',
    '.bl-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.bl-anchor { position: absolute; inset-block-start: -5rem; inset-inline-start: 0; inline-size: 1px; block-size: 1px; pointer-events: none; }',
    // Parts that come in while scrolling (only where motion is welcome: the scene says so).
    '.bl-rv { transition: opacity var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out), transform var(--motion-section-duration, 0.45s) var(--motion-ease-enter, ease-out); }',
    '.bl[data-motion="on"] .bl-rv:not([data-in]) { opacity: 0; transform: translateY(var(--hw-rise, 1rem)); }',
    // The header: it slides away while the reader scrolls down and comes back on the way up.
    '.bl-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; text-align: start; }',
    '.bl-mark .bl-g { inline-size: 1.3rem; block-size: 1.3rem; }',
    '.bl-mark { flex: none; display: grid; place-items: center; inline-size: 2.1rem; block-size: 2.1rem; border-radius: var(--radius-md); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-family: var(--font-heading); font-weight: 700; font-size: 1.05rem; }',
    '.bl-brand-name { display: grid; min-inline-size: 0; line-height: 1.25; }',
    '.bl-brand-name > strong { font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.bl-brand-name > small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-ik { position: relative; display: grid; place-items: center; flex: none; inline-size: 2.4rem; block-size: 2.4rem; border-radius: var(--radius-full); color: var(--color-on-surface); border: 1px solid var(--color-border); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-ik:hover { background: var(--color-surface); }',
    '.bl-badge { position: absolute; inset-block-start: -0.35rem; inset-inline-end: -0.35rem; display: grid; place-items: center; min-inline-size: 1.2rem; block-size: 1.2rem; padding-inline: 0.25rem; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); border: 2px solid var(--color-background); font-family: var(--font-numerals); font-size: 0.68rem; font-weight: 700; line-height: 1; animation: bl-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.hw-header-actions .hw-btn { padding-block: var(--space-2); padding-inline: var(--space-4); font-size: var(--sc-small); }',
    // Pages.
    '.bl-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7); padding-block: var(--space-6) var(--space-7); padding-inline: var(--space-5); animation: bl-fade var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.bl-block { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.bl-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1) var(--space-4); padding-block-start: var(--space-3); border-block-start: 2px solid var(--color-on-surface); }',
    '.bl-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.bl-head > small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.bl-title { display: grid; gap: var(--space-2); justify-items: start; max-inline-size: 46rem; }',
    '.bl-title h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; overflow-wrap: anywhere; }',
    '.bl-title p { margin: 0; color: var(--color-muted-text); }',
    '.bl-more { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.bl-more:hover { text-decoration: underline; text-underline-offset: 3px; }',
    '.bl-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-alt:hover { background: var(--color-surface); }',
    '.bl-alt[aria-disabled="true"] { opacity: 0.7; cursor: progress; }',
    '.bl-t { text-align: start; font-family: var(--font-heading); font-weight: 700; line-height: 1.4; color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.bl-t:hover { color: var(--color-accent-text); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em; }',
    '.bl-dek { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bl-label { display: inline-flex; align-items: center; gap: 0.35em; padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); font-size: var(--sc-small); font-weight: 700; line-height: 1.6; }',
    '.bl-label::before { content: ""; inline-size: 0.45em; block-size: 0.45em; border-radius: 50%; background: var(--color-primary); }',
    '.bl-label[data-cat="2"]::before { background: var(--color-secondary); }',
    '.bl-label[data-cat="3"]::before { background: var(--color-warning); }',
    '.bl-label[data-cat="4"]::before { background: var(--color-success); }',
    'button.bl-label:hover { background: color-mix(in srgb, var(--color-primary) 18%, var(--color-background)); }',
    '.bl-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-meta > span, .bl-meta > button { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.bl-meta > button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.bl-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.3em; block-size: 2.3em; border-radius: var(--radius-full); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-family: var(--font-heading); font-weight: 700; line-height: 1; }',
    '.bl-avatar[data-tone="1"] { background: linear-gradient(135deg, var(--color-secondary), color-mix(in srgb, var(--color-secondary) 55%, var(--color-neutral-950))); }',
    '.bl-avatar[data-tone="2"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-warning) 80%, var(--color-neutral-950)), var(--color-primary)); }',
    '.bl-avatar[data-tone="3"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 70%, var(--color-neutral-950)), var(--color-neutral-900)); }',
    '.bl-avatar[data-tone="4"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-success) 80%, var(--color-neutral-950)), var(--color-secondary)); }',
    '.bl-avatar[data-tone="5"] { color: var(--color-on-surface); background: var(--color-surface); border: 1px solid var(--color-border); }',
    // Pictures drawn with gradients and shapes (no image files).
    '.bl-art { position: relative; display: block; overflow: hidden; isolation: isolate; container-type: inline-size; aspect-ratio: 16 / 10; border-radius: var(--radius-lg); font-size: 1rem; background: linear-gradient(150deg, color-mix(in srgb, var(--color-primary) 78%, var(--color-neutral-950)), color-mix(in srgb, var(--color-primary) 45%, var(--color-secondary))); }',
    '.bl-art[data-size="sm"] { font-size: 0.42rem; border-radius: var(--radius-md); }',
    '.bl-art[data-size="lg"] { font-size: 1.5rem; }',
    '.bl-art > i, .bl-art > b { position: absolute; display: block; font-style: normal; }',
    '.bl-art[data-art="0"]::after { content: "\\0639"; position: absolute; inset-block-start: 50%; inset-inline-end: 14%; transform: translateY(-58%); font-family: var(--font-heading); font-weight: 700; font-size: 44cqi; line-height: 1; color: color-mix(in srgb, var(--color-neutral-50) 90%, transparent); }',
    '.bl-art[data-art="0"] > i { inset-inline: 8%; block-size: 1px; background: color-mix(in srgb, var(--color-neutral-50) 35%, transparent); }',
    '.bl-art[data-art="0"] > i:nth-of-type(1) { inset-block-start: 28%; }',
    '.bl-art[data-art="0"] > i:nth-of-type(2) { inset-block-start: 52%; }',
    '.bl-art[data-art="0"] > i:nth-of-type(3) { inset-block-start: 76%; }',
    '.bl-art[data-art="0"] > i:nth-of-type(4) { inset-block: 16% 16%; inset-inline: auto 30%; inline-size: 1px; block-size: auto; }',
    '.bl-art[data-art="1"] { background: linear-gradient(135deg, color-mix(in srgb, var(--color-secondary) 72%, var(--color-neutral-950)), color-mix(in srgb, var(--color-primary) 62%, var(--color-neutral-950))); }',
    '.bl-art[data-art="1"] > i:nth-of-type(1) { inset: 0; background-image: radial-gradient(color-mix(in srgb, var(--color-neutral-50) 38%, transparent) 1px, transparent 1.6px); background-size: 1.1em 1.1em; }',
    '.bl-art[data-art="1"] > i:nth-of-type(2) { inset-block: 26% 26%; inset-inline: 32% 32%; border: 0.16em solid color-mix(in srgb, var(--color-neutral-50) 85%, transparent); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-neutral-950) 35%, transparent); }',
    '.bl-art[data-art="1"] > i:nth-of-type(3) { inset-block: 40% 40%; inset-inline: 44% 44%; border-radius: 50%; background: var(--color-neutral-50); box-shadow: 0 0 1.5em color-mix(in srgb, var(--color-neutral-50) 60%, transparent); }',
    '.bl-art[data-art="1"] > i:nth-of-type(4) { inset-block-start: 49%; inset-inline: 8% 68%; block-size: 0.14em; background: color-mix(in srgb, var(--color-neutral-50) 65%, transparent); }',
    '.bl-art[data-art="1"] > i:nth-of-type(5) { inset-block-start: 49%; inset-inline: 68% 8%; block-size: 0.14em; background: color-mix(in srgb, var(--color-neutral-50) 65%, transparent); }',
    '.bl-art[data-art="2"] { background: linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 32%, var(--color-neutral-50)), color-mix(in srgb, var(--color-primary) 28%, var(--color-neutral-50))); }',
    '.bl-art[data-art="2"] > i { inset-block-end: 0; border-start-start-radius: 0.2em; border-start-end-radius: 0.2em; background: color-mix(in srgb, var(--color-primary) 62%, var(--color-neutral-950)); }',
    '.bl-art[data-art="2"] > i:nth-of-type(1) { inset-block: 12% auto; inset-inline-end: 14%; inline-size: 2.6em; block-size: 2.6em; border-radius: 50%; background: color-mix(in srgb, var(--color-warning) 70%, var(--color-neutral-50)); }',
    '.bl-art[data-art="2"] > i:nth-of-type(2) { inset-inline-start: 6%; inline-size: 18%; block-size: 46%; }',
    '.bl-art[data-art="2"] > i:nth-of-type(3) { inset-inline-start: 26%; inline-size: 14%; block-size: 66%; background: color-mix(in srgb, var(--color-primary) 78%, var(--color-neutral-950)); }',
    '.bl-art[data-art="2"] > i:nth-of-type(4) { inset-inline-start: 42%; inline-size: 22%; block-size: 38%; }',
    '.bl-art[data-art="2"] > i:nth-of-type(5) { inset-inline-start: 66%; inline-size: 12%; block-size: 56%; background: color-mix(in srgb, var(--color-secondary) 60%, var(--color-neutral-950)); }',
    '.bl-art[data-art="2"] > i:nth-of-type(6) { inset-inline-start: 80%; inline-size: 16%; block-size: 30%; }',
    '.bl-art[data-art="3"] { background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-neutral-50)); }',
    '.bl-art[data-art="3"] > i:nth-of-type(1) { inset-block-start: 14%; inset-inline-start: 10%; inline-size: 46%; aspect-ratio: 1; border-radius: 50%; background: var(--color-primary); }',
    '.bl-art[data-art="3"] > i:nth-of-type(2) { inset-block-end: 12%; inset-inline-end: 12%; inline-size: 34%; aspect-ratio: 1; border-radius: var(--radius-md); background: var(--color-secondary); transform: rotate(12deg); mix-blend-mode: multiply; }',
    '.bl-art[data-art="3"] > i:nth-of-type(3) { inset-block-start: 18%; inset-inline-end: 18%; inline-size: 1.8em; aspect-ratio: 1; border-radius: 50%; border: 0.3em solid var(--color-neutral-900); }',
    '.bl-art[data-art="4"] { background: linear-gradient(165deg, color-mix(in srgb, var(--color-primary) 58%, var(--color-neutral-950)), color-mix(in srgb, var(--color-success) 48%, var(--color-neutral-950))); }',
    '.bl-art[data-art="4"] > i { inset-inline: -20%; block-size: 70%; border-radius: 50%; border-block-start: 0.18em solid color-mix(in srgb, var(--color-neutral-50) 55%, transparent); }',
    '.bl-art[data-art="4"] > i:nth-of-type(1) { inset-block-start: 30%; }',
    '.bl-art[data-art="4"] > i:nth-of-type(2) { inset-block-start: 44%; border-block-start-color: color-mix(in srgb, var(--color-neutral-50) 40%, transparent); }',
    '.bl-art[data-art="4"] > i:nth-of-type(3) { inset-block-start: 58%; border-block-start-color: color-mix(in srgb, var(--color-neutral-50) 28%, transparent); }',
    '.bl-art[data-art="4"] > i:nth-of-type(4) { inset-block-start: 14%; inset-inline: 62% 14%; block-size: auto; aspect-ratio: 1; border: 0; background: color-mix(in srgb, var(--color-neutral-50) 85%, transparent); }',
    '.bl-art[data-art="5"] { background: color-mix(in srgb, var(--color-warning) 20%, var(--color-neutral-50)); }',
    '.bl-art[data-art="5"] > i { inset-block-end: 14%; inline-size: 9%; border-radius: 0.15em; background: var(--color-primary); }',
    '.bl-art[data-art="5"] > i:nth-of-type(1) { inset-inline-start: 18%; block-size: 58%; }',
    '.bl-art[data-art="5"] > i:nth-of-type(2) { inset-inline-start: 28%; block-size: 66%; background: var(--color-secondary); }',
    '.bl-art[data-art="5"] > i:nth-of-type(3) { inset-inline-start: 38%; block-size: 50%; background: color-mix(in srgb, var(--color-warning) 75%, var(--color-neutral-950)); }',
    '.bl-art[data-art="5"] > i:nth-of-type(4) { inset-inline-start: 48%; block-size: 62%; background: color-mix(in srgb, var(--color-primary) 55%, var(--color-neutral-950)); }',
    '.bl-art[data-art="5"] > i:nth-of-type(5) { inset-inline-start: 60%; block-size: 56%; transform: rotate(-14deg); transform-origin: bottom; background: color-mix(in srgb, var(--color-success) 70%, var(--color-neutral-950)); }',
    '.bl-art[data-art="5"] > i:nth-of-type(6) { inset-block-end: 10%; inset-inline: 12% 12%; inline-size: auto; block-size: 4%; border-radius: 0; background: color-mix(in srgb, var(--color-neutral-950) 70%, var(--color-warning)); }',
    // Cards and rows.
    '.bl-cards { display: grid; gap: var(--space-6) var(--space-5); grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); }',
    '.bl-card { position: relative; display: grid; align-content: start; justify-items: start; gap: var(--space-2); min-inline-size: 0; border-radius: var(--radius-lg); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.bl-card > .bl-art { justify-self: stretch; cursor: pointer; transition: box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.bl-card:hover { transform: translateY(calc(var(--motion-lift, 3px) * -1)); }',
    '.bl-card:hover > .bl-art { box-shadow: var(--shadow-md); }',
    '.bl-card .bl-t { font-size: var(--sc-h3); }',
    '.bl-save { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); z-index: 1; display: grid; place-items: center; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 88%, transparent); box-shadow: var(--shadow-sm); transition: transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-save:hover { transform: scale(1.08); }',
    '.bl-save[aria-pressed="true"], .bl-tool[aria-pressed="true"] .bl-g { color: var(--color-accent-text); }',
    '.bl-rows { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.bl-row { display: grid; grid-template-columns: minmax(0, 1fr) 8rem; gap: var(--space-4); align-items: start; padding-block: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.bl-row:first-child { padding-block-start: var(--space-1); }',
    '.bl-row-text { display: grid; gap: var(--space-1); justify-items: start; min-inline-size: 0; }',
    '.bl-row .bl-art { aspect-ratio: 4 / 3; cursor: pointer; transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.bl-row:hover .bl-art { transform: scale(var(--motion-zoom, 1.03)); }',
    '.bl-row-end { display: grid; gap: var(--space-2); }',
    '.bl-row-end > .bl-row-x { justify-self: end; }',
    '.bl-row-x { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-row-x:hover { color: var(--color-danger); background: var(--color-surface); }',
    // Home.
    '.bl-hero { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: center; }',
    '.bl-hero > .bl-art { cursor: pointer; box-shadow: var(--shadow-md); transition: transform var(--motion-duration-slow, 0.3s) var(--motion-ease-standard, ease-out); }',
    '.bl-hero > .bl-art:hover { transform: scale(1.01); }',
    '.bl-hero-text { display: grid; gap: var(--space-3); justify-items: start; }',
    '.bl-hero-text h1 { margin: 0; font-size: var(--sc-h1); line-height: 1.2; }',
    '.bl-hero-text h1 .bl-t { font-size: inherit; line-height: inherit; }',
    '.bl-hero-text .bl-dek { font-size: calc(var(--sc-body) * 1.06); }',
    '.bl-row2 { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.bl-split { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7) var(--space-6); align-items: start; }',
    '.bl-most { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.bl-most > li { display: grid; grid-template-columns: 2.4rem minmax(0, 1fr); gap: var(--space-2); align-items: start; padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.bl-rank { font-family: var(--font-numerals); font-size: var(--sc-h2); font-weight: 700; line-height: 1.1; color: var(--color-accent-text); font-variant-numeric: tabular-nums; }',
    '.bl-most > li > div { display: grid; gap: 2px; justify-items: start; min-inline-size: 0; }',
    '.bl-tiles { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.bl-tile { position: relative; isolation: isolate; display: grid; align-content: end; gap: 2px; min-block-size: 9.5rem; padding: var(--space-4); overflow: hidden; border-radius: var(--radius-lg); color: var(--color-neutral-50); text-align: start; transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.bl-tile > .bl-art { position: absolute; inset: 0; z-index: -2; aspect-ratio: auto; border-radius: 0; }',
    '.bl-tile::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, color-mix(in srgb, var(--color-neutral-950) 82%, transparent), color-mix(in srgb, var(--color-neutral-950) 10%, transparent) 75%); }',
    '.bl-tile:hover { transform: translateY(calc(var(--motion-lift, 3px) * -1)); box-shadow: var(--shadow-md); }',
    '.bl-tile strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.bl-tile small { opacity: 0.92; font-size: var(--sc-small); }',
    '.bl-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.bl-chips > button { padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-chips > button:hover { background: var(--color-surface); }',
    '.bl-chips > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    // The weekly letter.
    '.bl-news { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4) var(--space-6); align-items: center; padding: var(--space-6); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 24%, var(--color-background)); }',
    '.bl-news-text { display: grid; gap: var(--space-2); justify-items: start; }',
    '.bl-news-text h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.bl-news-text p { margin: 0; color: var(--color-muted-text); }',
    '.bl-news-icon { display: grid; place-items: center; inline-size: 2.6rem; block-size: 2.6rem; border-radius: var(--radius-md); color: var(--color-on-primary); background: var(--color-primary); }',
    '.bl-news-icon .bl-g { inline-size: 1.4rem; block-size: 1.4rem; }',
    '.bl-news-form { display: grid; gap: var(--space-2); }',
    '.bl-news-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.bl-news-row .bl-input { flex: 1 1 12rem; }',
    '.bl-news-form small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Fields and messages.
    '.bl-field { display: grid; gap: var(--space-1); text-align: start; min-inline-size: 0; }',
    '.bl-field > label, .bl-lab { font-weight: 700; font-size: var(--sc-small); }',
    '.bl-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-input::placeholder { color: var(--color-muted-text); }',
    '.bl-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.bl-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.bl-input { min-block-size: 6em; resize: vertical; }',
    'select.bl-input { appearance: auto; }',
    '.bl-msg { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; overflow-wrap: anywhere; }',
    '.bl-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.bl-msg[data-tone="success"] { color: var(--color-success); }',
    '.bl-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }',
    '.bl-form > .hw-btn, .bl-form > div > .hw-btn { justify-self: start; }',
    '.bl-pair { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.bl-sending { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-weight: 700; }',
    '.bl-spinner { flex: none; inline-size: 1.1em; block-size: 1.1em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: bl-spin 0.8s linear infinite; }',
    '.bl-done { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-4); text-align: center; animation: bl-rise var(--motion-duration-slow, 0.3s) var(--motion-ease-enter, ease-out); }',
    '.bl-done > .hw-icon { inline-size: 3rem; block-size: 3rem; padding: 0.6rem; color: var(--color-on-primary); background: var(--color-success); border-radius: var(--radius-full); }',
    '.bl-done h2, .bl-done h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.bl-done p { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    // Lists of a section or a tag.
    '.bl-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-crumbs > button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.bl-crumbs > span:last-child { color: var(--color-on-surface); font-weight: 700; overflow-wrap: anywhere; }',
    '.bl-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); border-block: 1px solid var(--color-border); }',
    '.bl-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.bl-seg > button { padding-block: var(--space-1); padding-inline: var(--space-3); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-seg > button:hover { color: var(--color-on-surface); }',
    '.bl-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); box-shadow: var(--shadow-sm); font-weight: 700; }',
    '.bl-status { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-loadrow { display: grid; justify-items: center; gap: var(--space-2); }',
    '.bl-skel { display: grid; align-content: start; gap: var(--space-2); }',
    '.bl-skel > span { display: block; border-radius: var(--radius-sm); background: linear-gradient(90deg, var(--color-surface), color-mix(in srgb, var(--color-border) 55%, var(--color-surface)), var(--color-surface)); background-size: 200% 100%; animation: bl-shimmer 1.2s ease-in-out infinite; }',
    '.bl-skel > span:nth-child(1) { aspect-ratio: 16 / 10; border-radius: var(--radius-lg); }',
    '.bl-skel > span:nth-child(2) { block-size: 0.9em; inline-size: 28%; }',
    '.bl-skel > span:nth-child(3) { block-size: 1.3em; inline-size: 92%; }',
    '.bl-skel > span:nth-child(4) { block-size: 1.3em; inline-size: 64%; }',
    '.bl-skel > span:nth-child(5) { block-size: 0.9em; inline-size: 45%; }',
    '.bl-empty { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-6); text-align: center; color: var(--color-muted-text); border: 1px dashed var(--color-control-border); border-radius: var(--radius-lg); }',
    '.bl-empty > .bl-g { inline-size: 2.4rem; block-size: 2.4rem; color: var(--color-accent-text); }',
    '.bl-empty p { margin: 0; max-inline-size: 30rem; }',
    // An article.
    '.bl-article { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    '.bl-a-head { display: grid; gap: var(--space-3); justify-items: start; max-inline-size: 48rem; }',
    '.bl-a-head h1 { margin: 0; font-family: var(--font-heading); font-size: calc(var(--sc-h1) * 1.08); line-height: 1.25; overflow-wrap: anywhere; }',
    '.bl-a-head .bl-dek { font-size: calc(var(--sc-body) * 1.1); }',
    '.bl-byline { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.bl-byline > button { display: inline-flex; align-items: center; gap: var(--space-2); font-weight: 700; }',
    '.bl-byline > button:hover > span:last-child { color: var(--color-accent-text); text-decoration: underline; }',
    '.bl-a-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); padding-block: var(--space-2); border-block: 1px solid var(--color-border); }',
    '.bl-a-tools > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.bl-tool { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-tool:hover { background: var(--color-surface); }',
    '.bl-tool[aria-pressed="true"], .bl-tool[data-done="true"] { color: var(--color-accent-text); border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-background)); background: color-mix(in srgb, var(--color-primary) 9%, var(--color-background)); }',
    '.bl-tool[data-icon-only="true"] { inline-size: 2.2rem; block-size: 2.2rem; padding: 0; justify-content: center; }',
    '.bl-size { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.bl-size > button { display: grid; place-items: center; inline-size: 2.2rem; block-size: 2.2rem; border: 1px solid var(--color-border); border-radius: var(--radius-full); font-weight: 700; font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-size > button:hover:not(:disabled) { background: var(--color-surface); }',
    '.bl-size > button:disabled { opacity: 0.45; }',
    '.bl-size > output { min-inline-size: 3.4em; text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); font-family: var(--font-numerals); }',
    '.bl-a-pic { aspect-ratio: 21 / 9; box-shadow: var(--shadow-sm); }',
    '.bl-a-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5) var(--space-7); align-items: start; }',
    '.bl-aside { display: grid; gap: var(--space-3); order: -1; }',
    '.bl-toc { display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.bl-toc-key { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); inline-size: 100%; font-weight: 700; text-align: start; }',
    '.bl-toc-key .hw-icon { transform: rotate(90deg); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.scene[dir="rtl"] .bl-toc-key .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.bl-toc-key[aria-expanded="true"] .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .bl-toc-key[aria-expanded="true"] .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.bl-toc-title { display: none; margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.bl-toc ol { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; border-inline-start: 2px solid var(--color-border); }',
    '.bl-toc ol[data-open="false"] { display: none; }',
    '.bl-toc ol button { display: block; inline-size: 100%; margin-inline-start: -2px; padding-block: var(--space-1); padding-inline: var(--space-3); border-inline-start: 2px solid transparent; color: var(--color-muted-text); font-size: var(--sc-small); text-align: start; transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-toc ol button:hover { color: var(--color-on-surface); }',
    '.bl-toc ol button[aria-current="true"] { color: var(--color-on-surface); border-inline-start-color: var(--color-primary); font-weight: 700; }',
    '.bl-remain { display: flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-remain > span:first-child { flex: none; inline-size: 2.6rem; block-size: 4px; border-radius: 2px; overflow: hidden; background: var(--color-border); }',
    '.bl-remain > span:first-child > span { display: block; block-size: 100%; inline-size: 0; background: var(--color-primary); }',
    // The article's text: its size follows the A− / A+ keys.
    '.bl-text { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-inline-size: 42rem; font-size: var(--sc-body); }',
    '.bl-text[data-size="0"] { font-size: calc(var(--sc-body) * 0.9); }',
    '.bl-text[data-size="2"] { font-size: calc(var(--sc-body) * 1.12); }',
    '.bl-text[data-size="3"] { font-size: calc(var(--sc-body) * 1.25); }',
    '.bl-text[data-size="4"] { font-size: calc(var(--sc-body) * 1.4); }',
    '.bl-text p, .bl-text ul { margin: 0; overflow-wrap: anywhere; }',
    '.bl-text > p:first-child::first-line { font-weight: 700; }',
    '.bl-text h2 { position: relative; margin: 0; margin-block-start: var(--space-3); font-family: var(--font-heading); font-size: 1.4em; line-height: 1.35; }',
    '.bl-text ul { display: grid; gap: var(--space-2); padding-inline-start: 1.3em; }',
    '.bl-text li::marker { color: var(--color-primary); }',
    '.bl-text sup { line-height: 0; }',
    '.bl-quote { display: grid; gap: var(--space-2); margin: var(--space-2) 0; padding-block: var(--space-4); padding-inline: var(--space-5); border-inline-start: 4px solid var(--color-primary); border-start-end-radius: var(--radius-md); border-end-end-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-background)); }',
    '.bl-quote > p { font-family: var(--font-heading); font-size: 1.3em; font-weight: 700; line-height: 1.5; }',
    '.bl-quote > footer { color: var(--color-muted-text); font-size: 0.85em; }',
    '.bl-inlink { cursor: pointer; color: var(--color-accent-text); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em; overflow-wrap: anywhere; }',
    '.bl-inlink:hover { text-decoration-thickness: 2px; }',
    '.bl-fnref { display: inline-grid; place-items: center; min-inline-size: 1.45em; block-size: 1.45em; padding-inline: 0.25em; margin-inline: 0.15em; border-radius: var(--radius-full); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 13%, var(--color-background)); font-family: var(--font-numerals); font-size: 0.72em; font-weight: 700; line-height: 1; vertical-align: 0.45em; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-fnref:hover, .bl-fnref[aria-expanded="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.bl-pop { position: absolute; z-index: 5; inset-block-start: 0; inset-inline-start: 0; display: grid; gap: var(--space-1); inline-size: min(20rem, 100%); padding: var(--space-3) var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); line-height: 1.65; animation: bl-rise var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.bl-pop-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.bl-pop-head strong { color: var(--color-accent-text); }',
    '.bl-pop p { margin: 0; overflow-wrap: anywhere; }',
    '.bl-pop-tip { position: absolute; inset-block-start: -6px; inset-inline-start: 1rem; inline-size: 11px; block-size: 11px; background: var(--color-background); border-block-start: 1px solid var(--color-border); border-inline-start: 1px solid var(--color-border); transform: rotate(45deg); }',
    '.scene[dir="rtl"] .bl-pop-tip { transform: rotate(-45deg); }',
    '.bl-code { display: grid; grid-template-columns: minmax(0, 1fr); overflow: hidden; border-radius: var(--radius-lg); color: var(--color-neutral-50); background: var(--color-neutral-950); border: 1px solid var(--color-border); }',
    '.bl-code-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-3); color: color-mix(in srgb, var(--color-neutral-50) 78%, var(--color-neutral-950)); background: color-mix(in srgb, var(--color-neutral-50) 9%, var(--color-neutral-950)); font-size: var(--sc-small); }',
    '.bl-code-head > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); }',
    '.bl-code-head > button:hover { color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-50) 14%, transparent); }',
    '.bl-code pre { margin: 0; padding: var(--space-4); overflow-x: auto; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.82em; line-height: 1.65; tab-size: 2; }',
    '.bl-code pre:focus-visible { outline-offset: -3px; }',
    '.bl-fig { display: grid; gap: var(--space-2); margin: 0; }',
    '.bl-fig figcaption { color: var(--color-muted-text); font-size: 0.85em; }',
    '.bl-fig figcaption > strong { color: var(--color-on-surface); }',
    '.bl-draw { display: grid; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.bl-lines { display: grid; gap: var(--space-3); grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    '.bl-lines > div { display: grid; align-content: start; gap: 0.3em; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-background); }',
    '.bl-lines > div[data-loose="true"] { gap: 0.85em; }',
    '.bl-lines > div > b { justify-self: start; margin-block-end: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.bl-lines > div > i { display: block; block-size: 0.5em; border-radius: 0.25em; background: color-mix(in srgb, var(--color-on-surface) 62%, transparent); }',
    '.bl-lines > div > i:nth-of-type(2) { inline-size: 92%; } .bl-lines > div > i:nth-of-type(3) { inline-size: 97%; } .bl-lines > div > i:nth-of-type(4) { inline-size: 84%; } .bl-lines > div > i:nth-of-type(5) { inline-size: 58%; }',
    '.bl-flow { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-2); }',
    '.bl-flow > span { display: grid; justify-items: center; gap: var(--space-1); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-background); border: 1px solid var(--color-border); font-size: var(--sc-small); font-weight: 700; }',
    '.bl-flow > span[data-core="true"] { color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); border-color: transparent; }',
    '.bl-flow > span > small { display: flex; flex-wrap: wrap; justify-content: center; gap: 3px; }',
    '.bl-flow > span > small > i { display: block; inline-size: 1.4em; block-size: 0.55em; border-radius: 0.3em; background: currentColor; opacity: 0.45; }',
    '.bl-flow > .hw-icon { color: var(--color-muted-text); }',
    '.bl-map { display: grid; gap: 6px; grid-template-columns: repeat(6, minmax(0, 1fr)); padding: 6px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.bl-map > i { display: block; aspect-ratio: 1; border-radius: 3px; background: color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-700)); }',
    '.bl-map > i[data-c="c"] { display: grid; place-items: center; background: color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-700)); }',
    '.bl-map > i[data-c="c"]::after { content: ""; inline-size: 46%; block-size: 46%; border-radius: 2px; background: color-mix(in srgb, var(--color-success) 45%, var(--color-neutral-50)); }',
    '.bl-map > i[data-c="s"] { grid-column: span 2; grid-row: span 2; aspect-ratio: auto; background: color-mix(in srgb, var(--color-primary) 30%, var(--color-neutral-50)); }',
    '.bl-legend { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.bl-legend > li { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.bl-legend > li > i { display: block; inline-size: 0.9em; block-size: 0.9em; border-radius: 2px; }',
    '.bl-legend > li:nth-child(1) > i { background: color-mix(in srgb, var(--color-success) 45%, var(--color-neutral-50)); }',
    '.bl-legend > li:nth-child(2) > i { background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); border: 1px solid var(--color-border); }',
    '.bl-legend > li:nth-child(3) > i { background: color-mix(in srgb, var(--color-primary) 30%, var(--color-neutral-50)); }',
    '.bl-notes { display: grid; gap: var(--space-2); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); font-size: 0.86em; color: var(--color-muted-text); }',
    '.bl-notes h2 { margin: 0; font-size: var(--sc-body); color: var(--color-on-surface); }',
    '.bl-notes ol { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.bl-notes li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: var(--space-2); align-items: start; }',
    '.bl-notes li > b { font-family: var(--font-numerals); color: var(--color-accent-text); }',
    '.bl-notes li > button { color: var(--color-accent-text); padding-inline: var(--space-1); border-radius: var(--radius-sm); }',
    '.bl-notes li > button:hover { background: var(--color-surface); }',
    '.bl-notes li > button .hw-icon { inline-size: 1em; block-size: 1em; padding: 0; background: none; border: 0; border-radius: 0; transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .bl-notes li > button .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.bl-a-end { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); max-inline-size: 42rem; }',
    '.bl-taglist { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.bl-taglist > button { padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-full); color: var(--color-muted-text); background: var(--color-surface); font-size: var(--sc-small); transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-taglist > button:hover { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); }',
    '.bl-claps { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3) var(--space-4); padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.bl-claps > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.bl-claps p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-clap { position: relative; display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); border-radius: var(--radius-full); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); font-weight: 700; transition: transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease-out), border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-clap:hover { border-color: var(--color-primary); }',
    '.bl-clap:active { transform: scale(0.94); }',
    '.bl-clap .bl-g { inline-size: 1.4em; block-size: 1.4em; }',
    '.bl-clap[data-mine="true"] { color: var(--color-accent-text); border-color: var(--color-primary); }',
    '.bl-clap .bl-count { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.bl-burst { position: absolute; inset-block-end: calc(100% + 4px); inset-inline: 0; inline-size: max-content; margin-inline: auto; padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-family: var(--font-numerals); font-size: var(--sc-small); pointer-events: none; animation: bl-up 0.9s ease-out forwards; }',
    '.bl-writer-card { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-4); align-items: start; padding: var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.bl-writer-card .bl-avatar { font-size: 1.5rem; }',
    '.bl-writer-card > div { display: grid; gap: var(--space-2); justify-items: start; min-inline-size: 0; }',
    '.bl-writer-card p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-writer-card small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-follow { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-1); padding-inline: var(--space-4); border-radius: var(--radius-full); color: var(--color-background); background: var(--color-on-surface); border: 1px solid var(--color-on-surface); font-size: var(--sc-small); font-weight: 700; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-follow[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); border-color: var(--color-control-border); }',
    // Comments.
    '.bl-cm { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-inline-size: 42rem; }',
    '.bl-cm-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); padding-block-start: var(--space-3); border-block-start: 2px solid var(--color-on-surface); }',
    '.bl-cm-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.bl-thread, .bl-replies { display: grid; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }',
    '.bl-replies { margin-block-start: var(--space-3); padding-inline-start: var(--space-4); border-inline-start: 2px solid var(--color-border); }',
    '.bl-cmt { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-3); align-items: start; }',
    '.bl-cmt-body { display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.bl-cmt[data-new="true"] > .bl-cmt-body { margin: calc(-1 * var(--space-2)); padding: var(--space-2); border-radius: var(--radius-md); animation: bl-flash 1.6s ease-out; }',
    '.bl-cmt-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px var(--space-2); font-size: var(--sc-small); }',
    '.bl-cmt-meta > span { color: var(--color-muted-text); }',
    '.bl-cmt-meta > b { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-size: 0.75rem; }',
    '.bl-cmt-to { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-cmt-text { margin: 0; overflow-wrap: anywhere; }',
    '.bl-cmt-acts { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-2); }',
    '.bl-act { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); margin-inline-start: calc(-1 * var(--space-2)); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-act + .bl-act { margin-inline-start: 0; }',
    '.bl-act:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.bl-act[aria-pressed="true"] { color: var(--color-danger); }',
    '.bl-act[aria-pressed="true"] path { fill: currentColor; }',
    '.bl-act .bl-count { font-family: var(--font-numerals); }',
    '.bl-reply { display: grid; gap: var(--space-2); margin-block-start: var(--space-2); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); animation: bl-rise var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.bl-reply > div { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.bl-cm-form { box-shadow: none; }',
    '.bl-cm-form h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.bl-cm-form > small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    // A writer, the reading list, About, Contact, the missing page.
    '.bl-writer { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: center; }',
    '.bl-writer > .bl-avatar { inline-size: 6.5rem; block-size: 6.5rem; font-size: 2.6rem; box-shadow: var(--shadow-md); }',
    '.bl-writer > div { display: grid; gap: var(--space-2); justify-items: start; max-inline-size: 40rem; }',
    '.bl-writer h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; }',
    '.bl-writer p { margin: 0; color: var(--color-muted-text); }',
    '.bl-stats { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-6); margin: 0; padding: 0; list-style: none; }',
    '.bl-stats strong { display: block; font-family: var(--font-numerals); font-size: var(--sc-h2); line-height: 1.2; font-variant-numeric: tabular-nums; }',
    '.bl-stats span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-people { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.bl-person { display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-1) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-weight: 700; font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-person:hover { background: var(--color-surface); }',
    '.bl-team { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fill, minmax(min(11rem, 100%), 1fr)); }',
    '.bl-member { display: grid; justify-items: center; gap: var(--space-1); padding: var(--space-4); text-align: center; border: 1px solid var(--color-border); border-radius: var(--radius-lg); transition: transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out), box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease-out); }',
    '.bl-member:hover { transform: translateY(calc(var(--motion-lift, 3px) * -1)); box-shadow: var(--shadow-md); }',
    '.bl-member .bl-avatar { inline-size: 3.4rem; block-size: 3.4rem; font-size: 1.3rem; margin-block-end: var(--space-1); }',
    '.bl-member small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-numbers { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); margin: 0; padding: var(--space-5); list-style: none; border-radius: var(--radius-lg); background: var(--color-surface); text-align: center; }',
    '.bl-numbers strong { display: block; font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.2; color: var(--color-accent-text); font-variant-numeric: tabular-nums; }',
    '.bl-numbers span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-values { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); }',
    '.bl-value { display: grid; align-content: start; gap: var(--space-1); padding: var(--space-4); border-radius: var(--radius-lg); border-block-start: 3px solid var(--color-primary); background: var(--color-surface); }',
    '.bl-value h3 { margin: 0; font-size: var(--sc-h3); font-family: var(--font-heading); }',
    '.bl-value p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-cta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-5); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 9%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 24%, var(--color-background)); }',
    '.bl-cta > div { display: grid; gap: var(--space-1); max-inline-size: 34rem; }',
    '.bl-cta strong { font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.bl-cta span { color: var(--color-muted-text); }',
    '.bl-contact { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }',
    '.bl-info { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }',
    '.bl-info > li { display: flex; align-items: start; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.bl-info > li > .hw-icon { color: var(--color-accent-text); }',
    '.bl-info > li > span { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.bl-info small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-404 { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-5); text-align: center; }',
    '.bl-404-num { font-family: var(--font-heading); font-weight: 700; font-size: calc(var(--sc-h1) * 3); line-height: 1; letter-spacing: 0.04em; color: transparent; background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); -webkit-background-clip: text; background-clip: text; animation: bl-rise var(--motion-duration-slow, 0.4s) var(--motion-ease-enter, ease-out); }',
    '.bl-404 h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); }',
    '.bl-404 p { margin: 0; max-inline-size: 32rem; color: var(--color-muted-text); }',
    '.bl-404-search { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); inline-size: min(28rem, 100%); }',
    '.bl-404-search .bl-input { flex: 1 1 12rem; }',
    // The footer.
    '.bl-social > button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.bl-social { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-3); }',
    '.hw-footer .bl-alt { padding-block: var(--space-1); font-size: var(--sc-small); }',
    '.scene[dir="rtl"] .bl-up .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.bl-back .hw-icon { transform: rotate(180deg); }',
    // The layer: the reading bar, the search, the drawer, the letters, the toast.
    '.sc-layer > .bl-progress { block-size: 3px; pointer-events: none; background: color-mix(in srgb, var(--color-primary) 16%, transparent); }',
    '.bl-progress > span { display: block; block-size: 100%; inline-size: 0; background: var(--color-primary); border-start-end-radius: 3px; border-end-end-radius: 3px; transition: inline-size 0.12s linear; }',
    '.bl-search { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; color: var(--color-on-surface); background: var(--color-background); animation: bl-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.bl-search-bar { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-5); border-block-end: 1px solid var(--color-border); animation: bl-drop var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.bl-search-bar:focus-within { box-shadow: inset 0 -2px 0 var(--color-focus-ring); }',
    '.bl-search-bar > .hw-icon { color: var(--color-muted-text); }',
    '.bl-search-bar input { flex: 1; min-inline-size: 0; padding-block: var(--space-2); font: inherit; font-size: var(--sc-h3); color: var(--color-on-surface); background: none; border: 0; outline: none; }',
    '.bl-search-bar input::placeholder { color: var(--color-muted-text); }',
    '.bl-search-bar .bl-input, .bl-search-bar .bl-input:focus { padding-inline: 0; border: 0; border-radius: 0; background: none; box-shadow: none; outline: none; }',
    '.bl-search-bar input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }',
    '.bl-search-body { overflow-y: auto; padding-block: var(--space-4) var(--space-5); padding-inline: var(--space-5); }',
    '.bl-search-in { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-5); inline-size: min(46rem, 100%); margin-inline: auto; }',
    '.bl-group { display: grid; gap: var(--space-2); }',
    '.bl-group-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.bl-group-head h3 { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.bl-group-head button { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; }',
    '.bl-group-head button:hover { text-decoration: underline; }',
    '.bl-hits { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.bl-hit { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-3); align-items: center; inline-size: 100%; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); text-align: start; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-hit:hover { background: var(--color-surface); }',
    '.bl-hit > .bl-art { inline-size: 3.6rem; aspect-ratio: 1; }',
    '.bl-hit > span:last-child { display: grid; gap: 2px; min-inline-size: 0; }',
    '.bl-hit strong { font-weight: 700; line-height: 1.4; overflow-wrap: anywhere; }',
    '.bl-hit small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-hit mark { color: inherit; background: color-mix(in srgb, var(--color-warning) 32%, transparent); border-radius: 2px; }',
    '.bl-hash { display: grid; place-items: center; inline-size: 2.3rem; block-size: 2.3rem; border-radius: var(--radius-md); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); font-weight: 700; }',
    '.bl-recent { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.bl-recent > li { display: flex; align-items: center; gap: var(--space-1); border-block-end: 1px solid var(--color-border); }',
    '.bl-recent > li > button:first-child { flex: 1; display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-2); text-align: start; overflow-wrap: anywhere; }',
    '.bl-recent > li > button:first-child:hover { color: var(--color-accent-text); }',
    '.bl-recent > li > button:first-child .hw-icon { color: var(--color-muted-text); }',
    '.bl-search-none { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bl-search-foot { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-1) var(--space-5); padding-block: var(--space-2); padding-inline: var(--space-4); border-block-start: 1px solid var(--color-border); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-search-foot > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.bl-search-foot kbd { padding-inline: 0.45em; border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); color: var(--color-on-surface); background: var(--color-surface); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.85em; }',
    '.bl-close { display: grid; place-items: center; flex: none; inline-size: 2.3rem; block-size: 2.3rem; border-radius: var(--radius-full); color: var(--color-muted-text); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.bl-overlay { display: grid; place-items: start center; padding: var(--space-4); overflow-y: auto; background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); animation: bl-fade var(--motion-duration-base, 0.2s) var(--motion-ease-enter, ease-out); }',
    '.bl-dialog { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); inline-size: min(30rem, 100%); padding: var(--space-4) var(--space-5) var(--space-5); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: bl-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.bl-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }',
    '.bl-dialog-head h2 { margin: 0; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.bl-dialog > p { margin: 0; color: var(--color-muted-text); }',
    '.bl-dialog fieldset { display: grid; gap: var(--space-2); margin: 0; padding: 0; border: 0; min-inline-size: 0; }',
    '.bl-dialog legend { margin-block-end: var(--space-2); padding: 0; font-weight: 700; font-size: var(--sc-small); }',
    '.bl-check { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); cursor: pointer; transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.bl-check:hover { background: var(--color-surface); }',
    '.bl-check:has(input:checked) { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-background)); }',
    '.bl-check input { flex: none; inline-size: 1.1rem; block-size: 1.1rem; margin: 0; accent-color: var(--color-primary); }',
    '.bl-check > span { display: grid; min-inline-size: 0; }',
    '.bl-check small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.bl-dialog .hw-btn { justify-self: stretch; }',
    '.hw-drawer-extra > small { margin-block: var(--space-3) var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.bl-count-pill { min-inline-size: 1.5rem; padding-inline: var(--space-1); border-radius: var(--radius-full); text-align: center; color: var(--color-on-primary); background: var(--color-primary); font-family: var(--font-numerals); font-size: 0.75rem; }',
    '.bl-toasts { display: grid; align-content: end; justify-items: center; padding: var(--space-4); pointer-events: none; }',
    '.bl-toast { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); pointer-events: auto; animation: bl-rise var(--motion-duration-base, 0.25s) var(--motion-ease-enter, ease-out); }',
    '.bl-toast > span { overflow-wrap: anywhere; }',
    '.bl-toast > button { padding-inline: var(--space-2); border-radius: var(--radius-sm); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '@container (min-width: 52rem) {',
    '  .bl-hero { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: var(--space-6); }',
    '  .bl-split { grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr); }',
    '  .bl-news { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
    '  .bl-a-grid { grid-template-columns: minmax(0, 1fr) 15rem; }',
    '  .bl-aside { order: 0; position: sticky; inset-block-start: var(--space-4); transition: inset-block-start var(--motion-duration-slow, 0.28s) var(--motion-ease-standard, ease-out); }',
    '  .bl[data-head="shown"] .bl-aside { inset-block-start: 5.5rem; }',
    '  .bl-toc { background: none; padding: 0; }',
    '  .bl-toc-key { display: none; }',
    '  .bl-toc-title { display: block; }',
    '  .bl-toc ol[data-open="false"] { display: grid; }',
    '  .bl-writer { grid-template-columns: auto minmax(0, 1fr); }',
    '  .bl-contact { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }',
    '}',
    '@container (max-width: 64rem) {',
    '  .bl-brand-name > small { display: none; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .bl-main { padding-inline: var(--space-3); }',
    '  .bl-brand-name > small, .bl-sub-key { display: none; }',
    '  .bl-main { gap: var(--space-6); padding-block-start: var(--space-4); }',
    '  .bl-row { grid-template-columns: minmax(0, 1fr) 5.5rem; gap: var(--space-3); }',
    '  .bl-row .bl-dek { display: none; }',
    '  .bl-news, .bl-form, .bl-cta, .bl-writer-card { padding: var(--space-4); }',
    '  .bl-writer-card { grid-template-columns: minmax(0, 1fr); }',
    '  .bl-quote { padding-inline: var(--space-4); }',
    '  .bl-lines { grid-template-columns: minmax(0, 1fr); }',
    '  .bl-search-bar, .bl-search-body { padding-inline: var(--space-3); }',
    '  .bl-search-foot { display: none; }',
    '  .bl-overlay { padding: var(--space-2); }',
    '  .bl-dialog { padding: var(--space-3) var(--space-4) var(--space-4); }',
    '  .bl-404-num { font-size: calc(var(--sc-h1) * 2.2); }',
    '}'
  ].join('\n');

  // Search text without the marks that do not change a word (short vowels, the stretch), and with the letters that
  // are often typed one for another made the same; «at» keeps where each letter came from, for the highlight.
  function norm(text) {
    var t = '';
    var at = [];
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (/[ً-ْـ]/.test(c)) continue;
      c = c.toLowerCase().charAt(0);
      if (/[آأإ]/.test(c)) c = 'ا';
      else if (c === 'ة') c = 'ه';
      else if (c === 'ى') c = 'ي';
      t += c;
      at.push(i);
    }
    return { t: t, at: at };
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var live = ctx.live;
    var motion = live && H.web.reveals(ctx) && typeof IntersectionObserver === 'function';
    if (live) unwire();
    var was = live ? prev : {};
    var mag = el('div', 'bl');
    var turn = ctx.pages(turns);
    mag.setAttribute('data-head', live && run.hidden && !S.drawer && !S.search ? 'hidden' : 'shown');
    mag.setAttribute('data-motion', motion ? 'on' : 'off');
    var ALL = T.articles.map(function (x, i) {
      return i;
    });
    var pageKey =
      S.page +
      ':' +
      (S.page === 'article'
        ? S.article
        : S.page === 'section'
          ? S.section
          : S.page === 'tag'
            ? S.tag
            : S.page === 'writer'
              ? S.writer
              : '');

    // ---------- Helpers ----------
    function fill(text, values) {
      return String(text).replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : all;
      });
    }
    // Which of the five counted forms a number takes (one, two, three to ten, eleven to ninety-nine, the rest).
    function form(n) {
      if (n === 1) return 0;
      if (n === 2) return 1;
      var m = n % 100;
      if (m >= 3 && m <= 10) return 2;
      if (m >= 11 && m <= 99) return 3;
      return 4;
    }
    function count(forms, n) {
      return fill(forms[form(n)], { n: ctx.num(n) });
    }
    function compact(n) {
      return ctx.num(n, { notation: 'compact', maximumFractionDigits: 1 });
    }
    function tn(text) {
      return document.createTextNode(text);
    }
    function key(node, k) {
      if (k) node.setAttribute('data-k', k);
      return node;
    }
    function b(cls, label, k, onClick) {
      var n = el('button', 'bl-b' + (cls ? ' ' + cls : ''), label);
      n.type = 'button';
      key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function iconKey(cls, meaning, label, k, onClick) {
      var n = b(cls, null, k, onClick);
      n.setAttribute('aria-label', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function glyph(name, mirror) {
      var span = el('span', 'bl-g');
      span.setAttribute('aria-hidden', 'true');
      if (mirror) span.setAttribute('data-mirror', 'true');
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
    function recipe(label, k, onClick) {
      var n = ctx.button(label);
      key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function rootOf(ev) {
      return ev && ev.currentTarget && ev.currentTarget.getRootNode ? ev.currentTarget.getRootNode() : null;
    }
    function focusKey(shadow, k) {
      var n = k && shadow && shadow.querySelector ? shadow.querySelector('[data-k="' + k + '"]') : null;
      if (n) n.focus({ preventScroll: true });
      return !!n;
    }
    function still(node, on) {
      if (on) node.classList.add('bl-still');
      return node;
    }
    // A part that comes in when it scrolls into view (once).
    function rv(node, name) {
      if (!motion) return node;
      var id = pageKey + ':' + name;
      node.classList.add('bl-rv');
      node.setAttribute('data-rv', id);
      if (seen[id]) node.setAttribute('data-in', 'true');
      return node;
    }
    function anchor(name) {
      var n = el('span', 'bl-anchor');
      n.setAttribute('data-anchor', name);
      n.setAttribute('aria-hidden', 'true');
      return n;
    }
    function A(i) {
      var a = T.articles[i];
      return {
        i: i,
        title: a[0],
        dek: a[1],
        more: a[2],
        cat: a[3],
        tags: a[4],
        author: a[5],
        day: a[6],
        month: a[7],
        minutes: a[8],
        reads: a[9],
        claps: a[10],
        art: a[11]
      };
    }
    function fullOf(i) {
      for (var f = 0; f < T.full.length; f++) if (T.full[f].at === i) return T.full[f];
      return null;
    }
    function when(i) {
      return T.articles[i][7] * 40 + T.articles[i][6];
    }
    function newest(list) {
      return list.slice().sort(function (x, y) {
        return when(y) - when(x) || x - y;
      });
    }
    function mostRead(list) {
      return list.slice().sort(function (x, y) {
        return T.articles[y][9] - T.articles[x][9];
      });
    }
    function dateOf(a) {
      return fill(T.date, { d: ctx.num(a.day), m: T.months[a.month - 1] });
    }
    function ago(minutes) {
      var F = T.forms.ago;
      if (minutes < 60) return count(F.min, Math.max(1, minutes));
      if (minutes < 1440) return count(F.hour, Math.round(minutes / 60));
      return count(F.day, Math.round(minutes / 1440));
    }
    function art(kind, size) {
      var n = el('span', 'bl-art');
      n.setAttribute('data-art', String(kind));
      if (size) n.setAttribute('data-size', size);
      n.setAttribute('aria-hidden', 'true');
      for (var s = 0; s < [4, 5, 6, 3, 4, 6][kind]; s++) n.appendChild(el('i'));
      return n;
    }
    function avatar(letter, tone) {
      var n = el('span', 'bl-avatar', letter);
      n.setAttribute('aria-hidden', 'true');
      if (tone) n.setAttribute('data-tone', String(tone));
      return n;
    }
    function toast(kind, n, act) {
      ctx.set(function (s) {
        s.toast = [kind, n || 0, !!act];
        s.toastId += 1;
      });
      var id = S.toastId;
      ctx.later(3200, function (s) {
        if (s.toastId === id) s.toast = null;
      });
    }
    function copied(what) {
      ctx.set(function (s) {
        s.copied = what;
        s.copyId += 1;
      });
      var id = S.copyId;
      ctx.later(1800, function (s) {
        if (s.copyId === id) s.copied = null;
      });
    }
    function recentText(r) {
      return typeof r === 'number' ? T.search.samples[r] || '' : r;
    }
    function remembered(list, q) {
      var nq = norm(q).t;
      return [q]
        .concat(
          list.filter(function (r) {
            return norm(recentText(r)).t !== nq;
          })
        )
        .slice(0, 5);
    }

    // A new page, shown from its top. The key that was pressed keeps the focus where it is still there; otherwise the
    // new page's title takes it. back: the page before this one again, as it was left.
    function go(page, patch, ev, back) {
      var shadow = rootOf(ev);
      var opener =
        ev && ev.currentTarget && ev.currentTarget.getAttribute ? ev.currentTarget.getAttribute('data-k') : null;
      run.hidden = false;
      turn.press(ev);
      ctx.set(function (s) {
        s.page = page;
        s.drawer = false;
        if (s.search) s.q = '';
        s.search = false;
        s.sub.open = false;
        s.note = -1;
        s.toc = -1;
        s.tocOpen = false;
        s.cm.reply = null;
        s.cm.replyText = '';
        s.cm.replyErr = false;
        s.cm.errs = [false, false];
        if (patch) patch(s);
      });
      if (turn.settle(back)) return;
      if (!shadow || !shadow.querySelector) return;
      if (opener && shadow.querySelector('[data-k="' + opener + '"]')) return;
      var h = shadow.querySelector('.bl-main h1');
      if (h) h.focus({ preventScroll: true });
    }
    // A crumb: to the page before this one, if that is where it leads, as it was left; else to that page from its start.
    function crumbTo(page, section, ev) {
      if (turn.from(page + ':' + section)) go(page, null, ev, true);
      else if (page === 'section') openSection(section, ev);
      else go(page, null, ev);
    }
    function openArticle(i, ev, q) {
      go(
        'article',
        function (s) {
          s.article = i;
          if (q) s.recent = remembered(s.recent, q);
        },
        ev
      );
    }
    function openSection(n, ev, q) {
      go(
        'section',
        function (s) {
          s.section = n;
          s.topic = -1;
          s.shown = PER;
          s.loading = false;
          if (q) s.recent = remembered(s.recent, q);
        },
        ev
      );
    }
    function openTag(t, ev, q) {
      go(
        'tag',
        function (s) {
          s.tag = t;
          s.shown = PER;
          s.loading = false;
          if (q) s.recent = remembered(s.recent, q);
        },
        ev
      );
    }
    function openWriter(w, ev, q) {
      go(
        'writer',
        function (s) {
          s.writer = w;
          if (q) s.recent = remembered(s.recent, q);
        },
        ev
      );
    }
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      run.hidden = false;
      ctx.set(function (s) {
        patch(s);
        s.opener = opener;
      });
      var first = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
      if (first) first.focus({ preventScroll: true });
    }
    function closing(shadow) {
      var opener = S.opener;
      ctx.set(function (s) {
        s.drawer = false;
        if (s.search) s.q = ''; // the next search starts empty, with the recent ones
        s.search = false;
        s.sub.open = false;
      });
      focusKey(shadow, opener);
    }
    function openSub(ev) {
      opening(ev, function (s) {
        s.drawer = false;
        s.sub.open = true;
        if (s.sub.phase === 'sending') s.sub.phase = 'form';
        s.sub.errors = [false, false];
      });
    }
    function toggleSave(i) {
      var on = S.saved.indexOf(i) === -1;
      ctx.set(function (s) {
        s.saved = on
          ? [i].concat(s.saved)
          : s.saved.filter(function (x) {
              return x !== i;
            });
      });
      toast(on ? 'saved' : 'removed', i, on);
    }
    function toggleFollow(w) {
      ctx.set(function (s) {
        var f = {};
        Object.keys(s.follows).forEach(function (k) {
          f[k] = s.follows[k];
        });
        f[w] = !f[w];
        s.follows = f;
      });
    }
    function followers(w) {
      return T.authors[w][4] + (S.follows[w] ? 1 : 0);
    }

    // ---------- Pieces that several pages share ----------
    function head(title, o) {
      o = o || {};
      var h = el('div', 'bl-head');
      var h2 = el('h2', null, title);
      if (o.id) h2.id = o.id;
      h.appendChild(h2);
      if (o.sub) h.appendChild(el('small', null, o.sub));
      if (o.more) {
        var m = b('bl-more', null, o.k, o.onMore);
        m.appendChild(el('span', null, o.more));
        m.appendChild(ctx.icon('arrow'));
        h.appendChild(m);
      }
      return h;
    }
    function pageTitle(kicker, title, lead) {
      var t = el('div', 'bl-title');
      if (kicker) t.appendChild(el('span', 'bl-kicker', kicker));
      var h1 = el('h1', null, title);
      h1.tabIndex = -1;
      t.appendChild(h1);
      if (lead) t.appendChild(el('p', null, lead));
      return t;
    }
    function crumbs(items, last) {
      var n = el('nav', 'bl-crumbs');
      n.setAttribute('aria-label', T.top.sections);
      items.forEach(function (it) {
        n.appendChild(b(null, it[0], it[1], it[2]));
        n.appendChild(ctx.icon('chevron'));
      });
      n.appendChild(el('span', null, last));
      return n;
    }
    function label(cat, k) {
      var l = b('bl-label', T.cats[cat], k, function (ev) {
        openSection(cat, ev);
      });
      l.setAttribute('data-cat', String(cat));
      return l;
    }
    function titleKey(i, k) {
      var t = b('bl-t', T.articles[i][0], k, function (ev) {
        openArticle(i, ev);
      });
      t.setAttribute('data-title', '');
      return t;
    }
    function picture(i, size) {
      var p = art(T.articles[i][11], size);
      p.setAttribute('data-opens', 'article-' + i);
      p.addEventListener('click', function (ev) {
        openArticle(i, ev);
      });
      return p;
    }
    function meta(a, k, withWriter) {
      var m = el('div', 'bl-meta');
      if (withWriter) {
        var who = b(null, T.authors[a.author][0], k + '-by', function (ev) {
          openWriter(a.author, ev);
        });
        m.appendChild(who);
      }
      m.appendChild(el('span', null, dateOf(a)));
      var rt = el('span');
      rt.appendChild(ctx.icon('clock'));
      rt.appendChild(el('span', null, count(T.forms.read, a.minutes)));
      m.appendChild(rt);
      return m;
    }
    function saveMini(i, k) {
      var on = S.saved.indexOf(i) !== -1;
      var s = b('bl-save', null, k, function () {
        toggleSave(i);
      });
      s.setAttribute('aria-pressed', String(on));
      s.setAttribute('aria-label', T.art.save);
      s.appendChild(glyph('bookmark'));
      return s;
    }
    function card(i, scope) {
      var a = A(i);
      var c = el('article', 'bl-card');
      c.setAttribute('data-move', scope + '-' + i);
      c.appendChild(picture(i, 'md'));
      c.appendChild(saveMini(i, scope + '-save-' + i));
      c.appendChild(label(a.cat, scope + '-cat-' + i));
      var h = el('h3', 'bl-h');
      h.appendChild(titleKey(i, scope + '-' + i));
      c.appendChild(h);
      c.appendChild(el('p', 'bl-dek', a.dek));
      c.appendChild(meta(a, scope + '-' + i, true));
      return c;
    }
    function row(i, scope, extra) {
      var a = A(i);
      var li = el('li', 'bl-row');
      li.setAttribute('data-move', scope + '-' + i);
      var tx = el('div', 'bl-row-text');
      tx.appendChild(label(a.cat, scope + '-cat-' + i));
      var h = el('h3', 'bl-h');
      h.appendChild(titleKey(i, scope + '-' + i));
      tx.appendChild(h);
      tx.appendChild(el('p', 'bl-dek', a.dek));
      tx.appendChild(meta(a, scope + '-' + i, true));
      li.appendChild(tx);
      var end = el('div', 'bl-row-end');
      var p = picture(i, 'sm');
      end.appendChild(p);
      if (extra) end.appendChild(extra);
      li.appendChild(end);
      return li;
    }
    function saveTool(i, k) {
      var on = S.saved.indexOf(i) !== -1;
      var t = b('bl-tool', null, k, function () {
        toggleSave(i);
      });
      t.setAttribute('aria-pressed', String(on));
      t.appendChild(glyph('bookmark'));
      t.appendChild(el('span', null, on ? T.art.saved : T.art.save));
      return t;
    }
    function copyTool(k) {
      var done = S.copied === 'link';
      var t = b('bl-tool', null, k, function () {
        copied('link');
      });
      t.setAttribute('data-done', String(done));
      t.appendChild(done ? ctx.icon('check') : glyph('link'));
      var tx = el('span', null, done ? T.art.copied : T.art.copy);
      tx.setAttribute('aria-live', 'polite');
      t.appendChild(tx);
      return t;
    }
    function field(id, labelText, input) {
      var f = el('div', 'bl-field');
      var l = el('label', null, labelText);
      l.setAttribute('for', id);
      f.appendChild(l);
      f.appendChild(input);
      return f;
    }
    function input(id, type, value, k, onInput) {
      var n = el('input', 'bl-input');
      n.id = id;
      n.type = type;
      n.value = value;
      key(n, k);
      n.addEventListener('input', function () {
        onInput(n.value);
      });
      return n;
    }
    function message(id, text, tone) {
      var m = el('span', 'bl-msg', text);
      m.id = id;
      m.setAttribute('data-tone', tone);
      if (tone === 'danger') m.setAttribute('role', 'alert');
      return m;
    }
    function invalid(node, id) {
      node.setAttribute('aria-invalid', 'true');
      node.setAttribute('aria-describedby', id);
    }

    // ---------- The header ----------
    // The identity's header and menu (ctx.header): the brand goes home, the sections are its links, search, the
    // reading list and «Subscribe» its keys (a header with a search field opens the same search); on a narrow window
    // the sections fold into the identity's phone menu, with the magazine's pages and «Subscribe» under them.
    var brand = el('span', 'bl-brand');
    var markBox = el('span', 'bl-mark');
    markBox.appendChild(glyph('book'));
    brand.appendChild(markBox);
    var bn = el('span', 'bl-brand-name');
    bn.appendChild(el('strong', null, ctx.brand));
    bn.appendChild(el('small', null, T.top.tagline));
    brand.appendChild(bn);
    var here =
      S.page === 'home'
        ? 'home'
        : S.page === 'section' && S.section
          ? S.section
          : S.page === 'article'
            ? T.articles[S.article][3]
            : null;
    var NAV = [['home', T.home]].concat(
      [1, 2, 3, 4].map(function (c) {
        return [c, T.cats[c]];
      })
    );
    var openSearch = function (ev) {
      opening(ev, function (s) {
        s.search = true;
        s.drawer = false;
      });
    };
    var savedKey = b('bl-ik', null, 'saved-key', function (ev) {
      go('saved', null, ev);
    });
    savedKey.setAttribute('aria-label', T.top.saved + (S.saved.length ? ' (' + ctx.num(S.saved.length) + ')' : ''));
    savedKey.appendChild(glyph('bookmark'));
    if (S.saved.length) {
      var badge = el('span', 'bl-badge', ctx.num(S.saved.length));
      badge.setAttribute('aria-hidden', 'true');
      still(badge, was.saved === S.saved.length);
      savedKey.appendChild(badge);
    }
    if (S.page === 'saved') savedKey.setAttribute('aria-current', 'page');
    var subKey = recipe(S.subscribed ? T.top.subscribed : T.top.subscribe, 'subscribe', openSub);
    subKey.classList.add('bl-sub-key');
    if (S.subscribed) subKey.insertBefore(ctx.icon('check'), subKey.firstChild);
    var drawerExtra = [];
    if (S.drawer) {
      drawerExtra.push(el('small', null, T.footer.magazine));
      T.footer.links.slice(0, 3).forEach(function (x) {
        var dk = b('hw-nav-link', null, 'drawer-' + x[0], function (ev) {
          go(x[0], null, ev);
        });
        dk.appendChild(el('span', null, x[1]));
        if (x[0] === 'saved' && S.saved.length) dk.appendChild(el('span', 'bl-count-pill', ctx.num(S.saved.length)));
        if (S.page === x[0]) dk.setAttribute('aria-current', 'page');
        drawerExtra.push(dk);
      });
      drawerExtra.push(
        recipe(S.subscribed ? T.top.subscribed : T.top.subscribe, 'drawer-sub', function (ev) {
          var shadow = rootOf(ev);
          ctx.set(function (s) {
            s.drawer = false;
            s.sub.open = true;
            s.sub.errors = [false, false];
            s.opener = 'menu';
          });
          var firstKey = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
          if (firstKey) firstKey.focus({ preventScroll: true });
        })
      );
    }
    var top = ctx.header({
      brand: brand,
      onBrand: function (ev) {
        go('home', null, ev);
      },
      label: T.top.sections,
      links: NAV.map(function (n) {
        return {
          id: n[0],
          label: n[1],
          current: here === n[0],
          onClick: function (ev) {
            if (n[0] === 'home') go('home', null, ev);
            else openSection(n[0], ev);
          }
        };
      }),
      search: { label: T.top.search, onOpen: openSearch },
      actions: [
        ctx.site.header.search ? null : iconKey('bl-ik', 'search', T.top.search, 'search', openSearch),
        savedKey,
        subKey
      ],
      menu: {
        open: S.drawer,
        label: [T.top.menu, T.top.closeMenu],
        onOpen: function (ev) {
          opening(ev, function (s) {
            s.drawer = true;
          });
        },
        onClose: function (ev) {
          closing(rootOf(ev));
        },
        extra: drawerExtra
      }
    });
    top.addEventListener('focusin', function () {
      if (!run.hidden) return;
      run.hidden = false;
      mag.setAttribute('data-head', 'shown');
    });
    mag.appendChild(top);

    var main = el('main', 'bl-main');
    main.setAttribute('data-page', S.page);
    still(main, !was.page || was.page === pageKey);
    turn.begin(pageKey, [S.topic, S.sort].join(' '));

    // ---------- Home ----------
    if (S.page === 'home') {
      var F = T.front;
      var feat = A(0);
      var hero = el('section', 'bl-hero');
      hero.setAttribute('data-move', 'article-0');
      hero.setAttribute('aria-labelledby', 'bl-hero-title');
      hero.appendChild(picture(0, 'lg'));
      var ht = el('div', 'bl-hero-text');
      var kick = el('div', 'bl-row2');
      kick.appendChild(el('span', 'bl-kicker', F.featured));
      kick.appendChild(label(feat.cat, 'hero-cat'));
      ht.appendChild(kick);
      var h1 = el('h1', 'bl-h');
      h1.id = 'bl-hero-title';
      h1.tabIndex = -1;
      h1.appendChild(titleKey(0, 'hero-title'));
      ht.appendChild(h1);
      ht.appendChild(el('p', 'bl-dek', feat.dek));
      var hb = el('div', 'bl-byline');
      hb.appendChild(avatar(T.authors[feat.author][2], feat.author));
      hb.appendChild(meta(feat, 'hero', true));
      ht.appendChild(hb);
      var ha = el('div', 'bl-row2');
      ha.appendChild(
        recipe(F.read, 'hero-read', function (ev) {
          openArticle(0, ev);
        })
      );
      ha.appendChild(saveTool(0, 'hero-save'));
      ht.appendChild(ha);
      hero.appendChild(ht);
      main.appendChild(hero);

      var split = rv(el('div', 'bl-split'), 'split');
      var lb = el('section', 'bl-block');
      lb.appendChild(
        head(F.latest, {
          more: F.all,
          k: 'home-all',
          onMore: function (ev) {
            openSection(0, ev);
          }
        })
      );
      var rows = el('ul', 'bl-rows');
      newest(ALL)
        .filter(function (i) {
          return i !== 0;
        })
        .slice(0, 5)
        .forEach(function (i) {
          rows.appendChild(row(i, 'latest'));
        });
      lb.appendChild(rows);
      split.appendChild(lb);
      var mb = el('section', 'bl-block');
      mb.appendChild(head(F.most, { sub: F.mostWhen }));
      var most = el('ol', 'bl-most');
      mostRead(ALL)
        .slice(0, 5)
        .forEach(function (i, r) {
          var li = el('li');
          li.appendChild(el('span', 'bl-rank', ctx.num(r + 1)));
          var d = el('div');
          var h = el('h3', 'bl-h');
          h.appendChild(titleKey(i, 'most-' + i));
          d.appendChild(h);
          var m = el('div', 'bl-meta');
          m.appendChild(el('span', null, fill(T.reads, { n: compact(T.articles[i][9]) })));
          m.appendChild(el('span', null, T.cats[T.articles[i][3]]));
          d.appendChild(m);
          li.appendChild(d);
          most.appendChild(li);
        });
      mb.appendChild(most);
      split.appendChild(mb);
      main.appendChild(split);

      var pb = rv(el('section', 'bl-block'), 'picks');
      pb.appendChild(head(F.picks, { sub: F.picksLead }));
      var picks = el('div', 'bl-cards');
      [2, 6, 15].forEach(function (i) {
        picks.appendChild(card(i, 'pick'));
      });
      pb.appendChild(picks);
      main.appendChild(pb);

      var sb = rv(el('section', 'bl-block'), 'sections');
      sb.appendChild(head(F.sections));
      var tiles = el('div', 'bl-tiles');
      [1, 2, 3, 4].forEach(function (c) {
        var t = b('bl-tile', null, 'tile-' + c, function (ev) {
          openSection(c, ev);
        });
        t.appendChild(art([0, 0, 1, 2, 3][c], 'md'));
        t.appendChild(el('strong', null, T.cats[c]));
        t.appendChild(
          el(
            'small',
            null,
            count(
              T.forms.articles,
              ALL.filter(function (i) {
                return T.articles[i][3] === c;
              }).length
            )
          )
        );
        tiles.appendChild(t);
      });
      sb.appendChild(tiles);
      var pop = el('div', 'bl-chips');
      pop.setAttribute('role', 'group');
      pop.setAttribute('aria-label', F.popular);
      [4, 0, 10, 6, 2, 9, 1].forEach(function (t) {
        pop.appendChild(
          b(null, '#' + T.tags[t][0], 'pop-' + t, function (ev) {
            openTag(t, ev);
          })
        );
      });
      sb.appendChild(el('span', 'bl-kicker', F.popular));
      sb.appendChild(pop);
      main.appendChild(sb);

      main.appendChild(rv(newsBox(), 'news'));
    }

    function newsBox() {
      var N = T.news;
      var nb = el('section', 'bl-news');
      nb.setAttribute('aria-labelledby', 'bl-news-title');
      var nt = el('div', 'bl-news-text');
      var ic = el('span', 'bl-news-icon');
      ic.appendChild(glyph('mail'));
      nt.appendChild(ic);
      var h2 = el('h2', null, N.title);
      h2.id = 'bl-news-title';
      nt.appendChild(h2);
      nt.appendChild(el('p', null, N.lead));
      nt.appendChild(el('span', 'bl-kicker', fill(N.readers, { n: ctx.num(24000) })));
      nb.appendChild(nt);
      var nf = el('div', 'bl-news-form');
      if (S.news.status === 'done') {
        var ok = el('p', 'bl-msg');
        ok.id = 'bl-news-msg';
        ok.setAttribute('data-tone', 'success');
        ok.setAttribute('role', 'status');
        ok.appendChild(ctx.icon('check'));
        var parts = N.done.split('{email}');
        var okText = el('span');
        okText.appendChild(tn(parts[0]));
        okText.appendChild(el('bdi', null, S.news.email));
        okText.appendChild(tn(parts[1] || ''));
        ok.appendChild(okText);
        nf.appendChild(ok);
      } else {
        var lab = el('label', 'bl-hide', N.label);
        lab.setAttribute('for', 'bl-news-email');
        nf.appendChild(lab);
        var nr = el('div', 'bl-news-row');
        var nin = input('bl-news-email', 'email', S.news.email, 'news-email', function (v) {
          ctx.keep(function (s) {
            s.news.email = v;
          });
        });
        nin.dir = 'ltr';
        nin.placeholder = N.ph;
        nin.autocomplete = 'email';
        var subscribe = function () {
          var v = nin.value.trim();
          var good = EMAIL.test(v);
          ctx.set(function (s) {
            s.news = { email: v, status: good ? 'done' : 'error' };
            if (good) {
              s.subscribed = true;
              s.sub.email = v;
            }
          });
        };
        nin.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') subscribe();
        });
        if (S.news.status === 'error') invalid(nin, 'bl-news-msg');
        nr.appendChild(nin);
        nr.appendChild(recipe(N.send, 'news-send', subscribe));
        nf.appendChild(nr);
        if (S.news.status === 'error') nf.appendChild(message('bl-news-msg', N.err, 'danger'));
        nf.appendChild(el('small', null, N.note));
      }
      nb.appendChild(nf);
      return nb;
    }

    // ---------- A section, all articles, or a tag ----------
    if (S.page === 'section' || S.page === 'tag') {
      var L = T.list;
      var isTag = S.page === 'tag';
      var tagName = T.tags[S.tag][0];
      main.appendChild(
        crumbs(
          [
            [
              T.home,
              'crumb-home',
              function (ev) {
                go('home', null, ev);
              }
            ]
          ],
          isTag ? '#' + tagName : T.cats[S.section]
        )
      );
      var base = ALL.filter(function (i) {
        var a = T.articles[i];
        if (isTag) return a[4].indexOf(S.tag) !== -1;
        return !S.section || a[3] === S.section;
      });
      main.appendChild(
        pageTitle(
          isTag ? L.tag : S.section ? L.section : null,
          isTag ? '#' + tagName : T.cats[S.section],
          (isTag ? '' : T.catAbout[S.section] + ' ') + count(T.forms.articles, base.length)
        )
      );
      var chips = isTag
        ? []
        : S.section
          ? T.tags
              .map(function (t, i) {
                return [i, t[0], t[1]];
              })
              .filter(function (t) {
                return t[2] === S.section;
              })
          : [1, 2, 3, 4].map(function (c) {
              return [c, T.cats[c]];
            });
      var found = base.filter(function (i) {
        if (isTag || S.topic === -1) return true;
        return S.section ? T.articles[i][4].indexOf(S.topic) !== -1 : T.articles[i][3] === S.topic;
      });
      found = S.sort === 1 ? mostRead(found) : newest(found);
      var bar2 = el('div', 'bl-toolbar');
      if (chips.length) {
        var cg = el('div', 'bl-chips');
        cg.setAttribute('role', 'group');
        cg.setAttribute('aria-label', L.topics);
        [[-1, L.allTopics]].concat(chips).forEach(function (c) {
          var k = b(null, c[1], 'chip-' + c[0], function () {
            ctx.set({ topic: c[0], shown: PER, loading: false });
          });
          k.setAttribute('aria-pressed', String(S.topic === c[0]));
          cg.appendChild(k);
        });
        bar2.appendChild(cg);
      }
      var seg = el('div', 'bl-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', L.sortLabel);
      L.sort.forEach(function (name, i) {
        var k = b(null, name, 'sort-' + i, function () {
          ctx.set({ sort: i, shown: PER, loading: false });
        });
        k.setAttribute('aria-pressed', String(S.sort === i));
        seg.appendChild(k);
      });
      bar2.appendChild(seg);
      main.appendChild(bar2);
      var lst = el('section', 'bl-block');
      lst.setAttribute('aria-label', isTag ? '#' + tagName : T.cats[S.section]);
      var status = el('p', 'bl-status');
      status.setAttribute('role', 'status');
      if (found.length)
        status.textContent = S.loading
          ? L.loading
          : fill(L.shown, { n: ctx.num(Math.min(S.shown, found.length)), total: ctx.num(found.length) });
      lst.appendChild(status);
      if (found.length) {
        var grid = el('div', 'bl-cards');
        found.slice(0, S.shown).forEach(function (i) {
          grid.appendChild(card(i, 'list'));
        });
        if (S.loading) {
          for (var sk = 0; sk < Math.min(PER, found.length - S.shown); sk++) {
            var skel = el('div', 'bl-skel');
            skel.setAttribute('aria-hidden', 'true');
            for (var sp = 0; sp < 5; sp++) skel.appendChild(el('span'));
            grid.appendChild(skel);
          }
        }
        lst.appendChild(grid);
        var lr = el('div', 'bl-loadrow');
        if (S.shown < found.length) {
          var more = b('bl-alt', null, 'more', function () {
            if (S.loading) return;
            var before = S.shown;
            var next = found[before];
            ctx.set({ loading: true });
            ctx.later(800, function (s) {
              if (!s.loading) return;
              s.loading = false;
              s.shown = before + PER;
              if (before + PER >= found.length) run.focus = 'list-' + next;
            });
          });
          if (S.loading) {
            more.setAttribute('aria-disabled', 'true');
            more.appendChild(el('span', 'bl-spinner'));
            more.appendChild(el('span', null, L.loading));
          } else more.appendChild(el('span', null, L.more));
          lr.appendChild(more);
        } else if (found.length > PER) lr.appendChild(el('p', 'bl-status', L.end));
        lst.appendChild(lr);
      } else {
        var empty = el('div', 'bl-empty');
        empty.appendChild(glyph('bookmark'));
        empty.appendChild(el('p', null, L.empty));
        empty.appendChild(
          b('bl-alt', L.reset, 'list-reset', function () {
            ctx.set({ topic: -1, shown: PER });
          })
        );
        lst.appendChild(empty);
      }
      main.appendChild(lst);
      if (isTag) {
        var near = T.tags
          .map(function (t, i) {
            return [i, t[0], t[1]];
          })
          .filter(function (t) {
            return t[2] === T.tags[S.tag][1] && t[0] !== S.tag;
          });
        if (near.length) {
          var nbk = el('section', 'bl-block');
          nbk.appendChild(head(L.related));
          var nc = el('div', 'bl-chips');
          near.forEach(function (t) {
            nc.appendChild(
              b(null, '#' + t[1], 'near-' + t[0], function (ev) {
                openTag(t[0], ev);
              })
            );
          });
          nbk.appendChild(nc);
          main.appendChild(nbk);
        }
      }
    }

    // ---------- An article ----------
    if (S.page === 'article') {
      var R = T.art;
      var a = A(S.article);
      var f = fullOf(S.article);
      var W = T.authors[a.author];
      main.appendChild(
        crumbs(
          [
            [
              T.home,
              'crumb-home',
              function (ev) {
                crumbTo('home', '', ev);
              }
            ],
            [
              T.cats[a.cat],
              'crumb-cat',
              function (ev) {
                crumbTo('section', a.cat, ev);
              }
            ]
          ],
          a.title
        )
      );
      var article = el('article', 'bl-article');
      article.setAttribute('aria-labelledby', 'bl-a-title');
      var ah = el('header', 'bl-a-head');
      ah.appendChild(label(a.cat, 'a-cat'));
      var ah1 = el('h1', null, a.title);
      ah1.id = 'bl-a-title';
      ah1.tabIndex = -1;
      ah.appendChild(ah1);
      ah.appendChild(el('p', 'bl-dek', a.dek));
      var by = el('div', 'bl-byline');
      var byKey = b(null, null, 'a-by', function (ev) {
        openWriter(a.author, ev);
      });
      byKey.appendChild(avatar(W[2], a.author));
      byKey.appendChild(el('span', null, R.by + ' ' + W[0]));
      by.appendChild(byKey);
      by.appendChild(meta(a, 'a', false));
      ah.appendChild(by);
      article.appendChild(ah);

      var at = el('div', 'bl-a-tools');
      var tl = el('div');
      tl.appendChild(saveTool(S.article, 'save'));
      tl.appendChild(copyTool('share-copy'));
      R.apps.forEach(function (app, i) {
        var t = b('bl-tool', app, 'share-' + i, function () {
          toast('share', i);
        });
        t.setAttribute('aria-label', fill(R.shareOn, { app: app }));
        tl.appendChild(t);
      });
      // How the link looks when it is sent in a chat (add-ons batch 5, part C: the kit's share card).
      var pvk = b('bl-tool', R.preview, 'share-preview', function () {
        ctx.set({ sharePreview: !S.sharePreview });
      });
      pvk.setAttribute('aria-label', R.previewLabel);
      pvk.setAttribute('aria-expanded', String(!!S.sharePreview));
      pvk.setAttribute('aria-controls', 'bl-share-card');
      tl.appendChild(pvk);
      at.appendChild(tl);
      var size = el('div', 'bl-size');
      size.setAttribute('role', 'group');
      size.setAttribute('aria-label', R.size);
      var down = b(null, null, 'font-down', function () {
        ctx.set({ font: Math.max(0, S.font - 1), note: -1 });
      });
      down.setAttribute('aria-label', R.smaller);
      var dl = el('span', null, 'A−');
      dl.dir = 'ltr';
      down.appendChild(dl);
      down.disabled = S.font === 0;
      size.appendChild(down);
      var out = el('output', null, ctx.num(SIZES[S.font], { style: 'percent' }));
      out.setAttribute('aria-live', 'polite');
      out.setAttribute('for', 'bl-text');
      size.appendChild(out);
      var up = b(null, null, 'font-up', function () {
        ctx.set({ font: Math.min(SIZES.length - 1, S.font + 1), note: -1 });
      });
      up.setAttribute('aria-label', R.bigger);
      var ul2 = el('span', null, 'A+');
      ul2.dir = 'ltr';
      up.appendChild(ul2);
      up.disabled = S.font === SIZES.length - 1;
      size.appendChild(up);
      at.appendChild(size);
      article.appendChild(at);
      if (S.sharePreview) {
        var shareCard = ctx.shareCard({
          url: 'https://' + R.previewDomain + '/' + (S.article + 1),
          domain: R.previewDomain,
          title: a.title,
          text: a.dek
        });
        if (shareCard) {
          shareCard.id = 'bl-share-card';
          article.appendChild(shareCard);
        }
      }
      var apic = art(a.art, 'lg');
      apic.classList.add('bl-a-pic');
      apic.setAttribute('data-opened', 'article-' + S.article);
      article.appendChild(apic);

      var grid2 = el('div', 'bl-a-grid');
      var col = el('div', 'bl-article');
      var text = el('div', 'bl-text');
      text.id = 'bl-text';
      text.setAttribute('data-size', String(S.font));
      var blocks = f ? f.body : [['p', a.more]];
      var heads = [];
      var codeN = 0;
      var figN = 0;
      // A text with its notes {n} and links [[words|n]].
      var rich = function (str, into) {
        var re = /\{(\d+)\}|\[\[([^|\]]+)\|([^\]]+)\]\]/g;
        var lastAt = 0;
        var m;
        while ((m = re.exec(str))) {
          if (m.index > lastAt) into.appendChild(tn(str.slice(lastAt, m.index)));
          if (m[1]) into.appendChild(noteRef(Number(m[1])));
          else into.appendChild(inlineLink(m[2], m[3]));
          lastAt = re.lastIndex;
        }
        if (lastAt < str.length) into.appendChild(tn(str.slice(lastAt)));
        return into;
      };
      var noteRef = function (n) {
        var sup = el('sup');
        var k = b('bl-fnref', ctx.num(n), 'fn-' + n, function (ev) {
          var shadow = rootOf(ev);
          if (S.note === n) {
            ctx.set({ note: -1 });
            return;
          }
          ctx.set({ note: n });
          focusKey(shadow, 'note-close');
        });
        k.setAttribute('aria-label', fill(R.noteRef, { n: ctx.num(n) }));
        k.setAttribute('aria-expanded', String(S.note === n));
        k.setAttribute('aria-controls', 'bl-note');
        sup.appendChild(k);
        return sup;
      };
      var links = 0;
      var inlineLink = function (words, ref) {
        links++;
        // A link inside a sentence wraps with it like text (a button would move to a line of its own).
        var k = key(el('span', 'bl-inlink', words), 'inlink-' + links);
        k.setAttribute('role', 'link');
        k.tabIndex = 0;
        var follow = function (ev) {
          if (ref === 'x') go('missing', null, ev);
          else openArticle(Number(ref), ev);
        };
        k.addEventListener('click', follow);
        k.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          follow(e);
        });
        if (ref === 'x') k.setAttribute('title', R.missing);
        return k;
      };
      blocks.forEach(function (blk) {
        if (blk[0] === 'p') text.appendChild(rich(blk[1], el('p')));
        else if (blk[0] === 'h') {
          var h2 = el('h2');
          h2.setAttribute('data-h', String(heads.length));
          h2.id = 'bl-h-' + heads.length;
          h2.tabIndex = -1;
          h2.appendChild(anchor('h-' + heads.length));
          h2.appendChild(tn(blk[1]));
          heads.push(blk[1]);
          text.appendChild(h2);
        } else if (blk[0] === 'quote') {
          var q = el('blockquote', 'bl-quote');
          q.appendChild(el('p', null, blk[1]));
          q.appendChild(el('footer', null, blk[2]));
          text.appendChild(q);
        } else if (blk[0] === 'list') {
          var ul = el('ul');
          blk[1].forEach(function (x) {
            ul.appendChild(rich(x, el('li')));
          });
          text.appendChild(ul);
        } else if (blk[0] === 'code') {
          codeN++;
          var cn = codeN;
          var cb = el('div', 'bl-code');
          var ch = el('div', 'bl-code-head');
          ch.appendChild(el('span', null, blk[1]));
          var done = S.copied === 'code-' + cn;
          var ck = b(null, null, 'code-copy-' + cn, function () {
            copied('code-' + cn);
          });
          ck.appendChild(done ? ctx.icon('check') : glyph('copy'));
          var ckt = el('span', null, done ? R.codeCopied : R.code);
          ckt.setAttribute('aria-live', 'polite');
          ck.appendChild(ckt);
          ch.appendChild(ck);
          cb.appendChild(ch);
          var pre = el('pre');
          pre.dir = 'auto';
          pre.tabIndex = 0;
          key(pre, 'code-' + cn);
          pre.setAttribute('aria-label', blk[1]);
          pre.appendChild(el('code', null, blk[2]));
          cb.appendChild(pre);
          text.appendChild(cb);
        } else if (blk[0] === 'fig') {
          figN++;
          text.appendChild(figure(blk[1], blk[2], blk[3], figN));
        }
      });
      // The open note, under its mark (placed once the drawing is on screen).
      if (f && S.note > 0 && f.notes[S.note - 1]) {
        var popBox = el('div', 'bl-pop');
        still(popBox, was.note === S.note);
        popBox.id = 'bl-note';
        popBox.setAttribute('role', 'dialog');
        popBox.setAttribute('aria-labelledby', 'bl-pop-title');
        popBox.appendChild(el('span', 'bl-pop-tip'));
        var ph = el('div', 'bl-pop-head');
        var pt = el('strong', null, fill(R.note, { n: ctx.num(S.note) }));
        pt.id = 'bl-pop-title';
        ph.appendChild(pt);
        var pn = S.note;
        ph.appendChild(
          iconKey('bl-close', 'close', R.noteClose, 'note-close', function (ev) {
            var shadow = rootOf(ev);
            ctx.set({ note: -1 });
            focusKey(shadow, 'fn-' + pn);
          })
        );
        popBox.appendChild(ph);
        popBox.appendChild(el('p', null, f.notes[S.note - 1]));
        text.appendChild(popBox);
      }
      if (f) {
        var notes = el('section', 'bl-notes');
        notes.setAttribute('aria-labelledby', 'bl-notes-title');
        var nh = el('h2', null, R.notes);
        nh.id = 'bl-notes-title';
        notes.appendChild(nh);
        var nol = el('ol');
        f.notes.forEach(function (x, i) {
          var li = el('li');
          li.appendChild(el('b', null, ctx.num(i + 1)));
          li.appendChild(el('span', null, x));
          var back = iconKey(
            'bl-note-back',
            'arrow',
            fill(R.noteBack, { n: ctx.num(i + 1) }),
            'note-back-' + (i + 1),
            function (ev) {
              var shadow = rootOf(ev);
              ctx.reveal('[data-k="fn-' + (i + 1) + '"]');
              focusKey(shadow, 'fn-' + (i + 1));
            }
          );
          li.appendChild(back);
          nol.appendChild(li);
        });
        notes.appendChild(nol);
        text.appendChild(notes);
      }
      col.appendChild(text);

      var end = el('div', 'bl-a-end');
      var tg = el('div', 'bl-taglist');
      tg.setAttribute('role', 'group');
      tg.setAttribute('aria-label', R.tags);
      a.tags.forEach(function (t) {
        tg.appendChild(
          b(null, '#' + T.tags[t][0], 'a-tag-' + t, function (ev) {
            openTag(t, ev);
          })
        );
      });
      end.appendChild(tg);
      var mine = S.claps[S.article] || 0;
      var clapBox = el('div', 'bl-claps');
      var cl = el('div');
      var clap = b('bl-clap', null, 'clap', function () {
        var i = S.article;
        var had = S.claps[i] || 0;
        if (had >= MAX_CLAPS) return;
        ctx.set(function (s) {
          var c = {};
          Object.keys(s.claps).forEach(function (k) {
            c[k] = s.claps[k];
          });
          c[i] = had + 1;
          s.claps = c;
          s.burst += 1;
          s.burstOn = true;
        });
        var id = S.burst;
        ctx.later(900, function (s) {
          if (s.burst === id) s.burstOn = false;
        });
      });
      clap.setAttribute('data-count', String(a.claps + mine));
      clap.setAttribute('data-mine', String(mine > 0));
      if (mine >= MAX_CLAPS) clap.setAttribute('aria-disabled', 'true');
      clap.appendChild(glyph('clap'));
      clap.appendChild(el('span', 'bl-hide', R.claps));
      clap.appendChild(el('span', 'bl-count', ctx.num(a.claps + mine)));
      if (S.burstOn && mine && was.burst !== S.burst) {
        var burst = el('span', 'bl-burst', '+' + ctx.num(mine));
        burst.setAttribute('aria-hidden', 'true');
        clap.appendChild(burst);
      }
      cl.appendChild(clap);
      var cp = el('p', null, mine ? fill(R.clapsMine, { n: ctx.num(mine) }) : R.clapsAsk);
      cp.setAttribute('aria-live', 'polite');
      cl.appendChild(cp);
      clapBox.appendChild(cl);
      var cr = el('div');
      cr.appendChild(saveTool(S.article, 'end-save'));
      cr.appendChild(copyTool('end-copy'));
      clapBox.appendChild(cr);
      end.appendChild(clapBox);

      var wc = el('section', 'bl-writer-card');
      wc.setAttribute('aria-label', W[0]);
      wc.appendChild(avatar(W[2], a.author));
      var wd = el('div');
      wd.appendChild(el('small', null, R.by));
      var wn = b('bl-t', W[0], 'a-writer', function (ev) {
        openWriter(a.author, ev);
      });
      wd.appendChild(wn);
      wd.appendChild(el('small', null, W[1] + ' · ' + count(T.forms.followers, followers(a.author))));
      wd.appendChild(el('p', null, W[3]));
      var wa = el('div', 'bl-row2');
      var fol = b('bl-follow', S.follows[a.author] ? R.following : R.follow, 'follow', function () {
        toggleFollow(a.author);
      });
      fol.setAttribute('aria-pressed', String(!!S.follows[a.author]));
      wa.appendChild(fol);
      var mo = b('bl-more', null, 'a-more', function (ev) {
        openWriter(a.author, ev);
      });
      mo.appendChild(el('span', null, R.moreBy));
      mo.appendChild(ctx.icon('arrow'));
      wa.appendChild(mo);
      wd.appendChild(wa);
      wc.appendChild(wd);
      end.appendChild(wc);
      col.appendChild(end);
      col.appendChild(comments(a, f, W));
      grid2.appendChild(col);

      // The table of contents and the time left: beside the text on a wide page, above it (folded) on a narrow one.
      var aside = el('aside', 'bl-aside');
      aside.setAttribute('aria-label', R.toc);
      if (heads.length > 1) {
        var toc = el('nav', 'bl-toc');
        toc.setAttribute('aria-labelledby', 'bl-toc-title');
        var tk = b('bl-toc-key', null, 'toc-key', function () {
          ctx.set({ tocOpen: !S.tocOpen });
        });
        tk.setAttribute('aria-expanded', String(S.tocOpen));
        tk.setAttribute('aria-controls', 'bl-toc-list');
        tk.appendChild(el('span', null, R.toc));
        tk.appendChild(ctx.icon('chevron'));
        toc.appendChild(tk);
        var tt = el('h2', 'bl-toc-title', R.toc);
        tt.id = 'bl-toc-title';
        toc.appendChild(tt);
        var tol = el('ol');
        tol.id = 'bl-toc-list';
        tol.setAttribute('data-open', String(S.tocOpen));
        heads.forEach(function (h, j) {
          var li = el('li');
          var k = b(null, h, 'toc-' + j, function (ev) {
            var shadow = rootOf(ev);
            ctx.keep({ toc: j });
            run.hold = Date.now() + 900;
            run.goal = j;
            if (S.tocOpen) ctx.set({ tocOpen: false });
            else markToc(shadow, j);
            ctx.reveal('[data-anchor="h-' + j + '"]');
            focusKey(shadow, 'toc-' + j) || focusHeading(shadow, j);
          });
          k.setAttribute('data-toc', String(j));
          k.setAttribute('aria-controls', 'bl-h-' + j);
          if (S.toc === j) k.setAttribute('aria-current', 'true');
          li.appendChild(k);
          tol.appendChild(li);
        });
        toc.appendChild(tol);
        aside.appendChild(toc);
      }
      var left = el('div', 'bl-remain');
      var lbar = el('span');
      lbar.setAttribute('aria-hidden', 'true');
      lbar.appendChild(el('span'));
      left.appendChild(lbar);
      left.appendChild(el('span', null, fill(R.left, { t: count(T.forms.minutes, a.minutes) })));
      aside.appendChild(left);
      grid2.appendChild(aside);
      article.appendChild(grid2);
      main.appendChild(article);

      var related = newest(
        ALL.filter(function (i) {
          return i !== S.article && T.articles[i][3] === a.cat;
        })
      )
        .concat(
          mostRead(
            ALL.filter(function (i) {
              return i !== S.article && T.articles[i][3] !== a.cat;
            })
          )
        )
        .slice(0, 3);
      var rb = rv(el('section', 'bl-block'), 'related');
      rb.appendChild(head(R.related));
      var rc = el('div', 'bl-cards');
      related.forEach(function (i) {
        rc.appendChild(card(i, 'rel'));
      });
      rb.appendChild(rc);
      main.appendChild(rb);
    }

    function markToc(shadow, j) {
      if (!shadow || !shadow.querySelectorAll) return;
      Array.prototype.forEach.call(shadow.querySelectorAll('[data-toc]'), function (n) {
        if (n.getAttribute('data-toc') === String(j)) n.setAttribute('aria-current', 'true');
        else n.removeAttribute('aria-current');
      });
    }
    function focusHeading(shadow, j) {
      var h = shadow && shadow.querySelector ? shadow.querySelector('[data-h="' + j + '"]') : null;
      if (h) h.focus({ preventScroll: true });
    }

    function figure(kind, caption, labels, n) {
      var fig = el('figure', 'bl-fig');
      var d = el('div', 'bl-draw');
      d.setAttribute('role', 'img');
      d.setAttribute('aria-label', caption);
      if (kind === 0) {
        var ln = el('div', 'bl-lines');
        labels.forEach(function (lab, i) {
          var p = el('div');
          if (i === 1) p.setAttribute('data-loose', 'true');
          p.appendChild(el('b', null, lab));
          for (var l = 0; l < 5; l++) p.appendChild(el('i'));
          ln.appendChild(p);
        });
        d.appendChild(ln);
      } else if (kind === 1) {
        var fl = el('div', 'bl-flow');
        labels.forEach(function (lab, i) {
          if (i) fl.appendChild(ctx.icon('arrow'));
          var s = el('span');
          if (i === 1) s.setAttribute('data-core', 'true');
          s.appendChild(el('span', null, lab));
          var words = el('small');
          for (var w = 0; w < [3, 4, 5][i]; w++) words.appendChild(el('i'));
          s.appendChild(words);
          fl.appendChild(s);
        });
        d.appendChild(fl);
      } else {
        var map = el('div', 'bl-map');
        'hhchhhhshchhhhhchhhhc'.split('').forEach(function (c) {
          var cell = el('i');
          if (c !== 'h') cell.setAttribute('data-c', c);
          map.appendChild(cell);
        });
        d.appendChild(map);
        var lg = el('ul', 'bl-legend');
        labels.forEach(function (lab) {
          var li = el('li');
          li.appendChild(el('i'));
          li.appendChild(el('span', null, lab));
          lg.appendChild(li);
        });
        d.appendChild(lg);
      }
      fig.appendChild(d);
      var fc = el('figcaption');
      fc.appendChild(el('strong', null, fill(T.art.figure, { n: ctx.num(n) }) + ' '));
      fc.appendChild(tn(caption));
      fig.appendChild(fc);
      return fig;
    }

    // ---------- Comments: threads with replies, likes, a sort and a checked form ----------
    function comments(a, f, W) {
      var C = T.cm;
      var artNo = S.article;
      var list = [];
      if (f)
        f.comments.forEach(function (c, j) {
          list.push({
            id: 's' + j,
            name: c[0],
            text: c[1],
            ago: c[2],
            likes: c[3],
            parent: c[4] === -1 ? null : 's' + c[4],
            to: null,
            mine: false,
            n: j
          });
        });
      S.cm.added.forEach(function (c) {
        if (c.art !== artNo) return;
        list.push({
          id: c.id,
          name: c.name,
          text: c.text,
          ago: 0,
          likes: 0,
          parent: c.parent,
          to: c.to,
          mine: true,
          n: c.n
        });
      });
      function byId(id) {
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
      }
      function nameOf(c) {
        return c.mine ? c.name || C.you : c.name;
      }
      function isLiked(c) {
        return !!S.cm.liked[artNo + ':' + c.id];
      }
      function likes(c) {
        return c.likes + (isLiked(c) ? 1 : 0);
      }
      var tops = list
        .filter(function (c) {
          return !c.parent;
        })
        .sort(function (x, y) {
          if (x.mine !== y.mine) return x.mine ? -1 : 1;
          if (x.mine) return y.n - x.n;
          return S.cm.sort === 0 ? likes(y) - likes(x) || x.ago - y.ago : x.ago - y.ago;
        });
      var sec = el('section', 'bl-cm');
      sec.setAttribute('aria-labelledby', 'bl-cm-title');
      var hd = el('div', 'bl-cm-head');
      var h2 = el('h2', null, C.title + ' (' + ctx.num(list.length) + ')');
      h2.id = 'bl-cm-title';
      hd.appendChild(h2);
      if (list.length > 1) {
        var seg2 = el('div', 'bl-seg');
        seg2.setAttribute('role', 'group');
        seg2.setAttribute('aria-label', C.sortLabel);
        C.sort.forEach(function (name, i) {
          var k = b(null, name, 'cm-sort-' + i, function () {
            ctx.set(function (s) {
              s.cm.sort = i;
            });
          });
          k.setAttribute('aria-pressed', String(S.cm.sort === i));
          seg2.appendChild(k);
        });
        hd.appendChild(seg2);
      }
      sec.appendChild(hd);
      if (!list.length) sec.appendChild(el('p', 'bl-status', C.empty));
      function item(c, replies) {
        var li = el('li', 'bl-cmt');
        li.setAttribute('data-cid', c.id);
        if (c.id === S.cm.fresh && was.fresh !== S.cm.fresh) li.setAttribute('data-new', 'true');
        li.appendChild(anchor('c-' + c.id));
        var writer = !c.mine && c.name === W[0];
        var name = nameOf(c);
        li.appendChild(avatar(name.trim().charAt(0), writer ? a.author || 0 : 5));
        var body = el('div', 'bl-cmt-body');
        var m = el('div', 'bl-cmt-meta');
        m.appendChild(el('strong', null, name));
        if (writer) m.appendChild(el('b', null, C.author));
        m.appendChild(el('span', null, c.mine ? C.now : ago(c.ago)));
        body.appendChild(m);
        var to = c.to ? byId(c.to) : null;
        if (to) body.appendChild(el('span', 'bl-cmt-to', fill(C.replyTo, { name: nameOf(to) })));
        body.appendChild(el('p', 'bl-cmt-text', c.text));
        var acts = el('div', 'bl-cmt-acts');
        var liked = isLiked(c);
        var like = b('bl-act', null, 'cm-like-' + c.id, function () {
          ctx.set(function (s) {
            var l = {};
            Object.keys(s.cm.liked).forEach(function (k) {
              l[k] = s.cm.liked[k];
            });
            l[artNo + ':' + c.id] = !liked;
            s.cm.liked = l;
          });
        });
        like.setAttribute('aria-pressed', String(liked));
        like.setAttribute('data-count', String(likes(c)));
        like.appendChild(glyph('heart'));
        like.appendChild(el('span', 'bl-hide', C.like));
        like.appendChild(el('span', 'bl-count', ctx.num(likes(c))));
        acts.appendChild(like);
        var rep = b('bl-act', null, 'cm-reply-' + c.id, function (ev) {
          var shadow = rootOf(ev);
          if (S.cm.reply === c.id) {
            ctx.set(function (s) {
              s.cm.reply = null;
            });
            return;
          }
          ctx.set(function (s) {
            s.cm.reply = c.id;
            s.cm.replyText = '';
            s.cm.replyErr = false;
          });
          focusKey(shadow, 'cm-reply-text');
        });
        rep.setAttribute('aria-expanded', String(S.cm.reply === c.id));
        rep.appendChild(glyph('reply', true));
        rep.appendChild(el('span', null, C.reply));
        acts.appendChild(rep);
        body.appendChild(acts);
        if (S.cm.reply === c.id) body.appendChild(replyForm(c));
        if (replies && replies.length) {
          var rl = el('ul', 'bl-replies');
          replies.forEach(function (r) {
            rl.appendChild(item(r, null));
          });
          body.appendChild(rl);
        }
        li.appendChild(body);
        return li;
      }
      function replyForm(c) {
        var box = el('div', 'bl-reply');
        still(box, was.reply === c.id);
        var lab = el('label', 'bl-lab', fill(C.replyLabel, { name: nameOf(c) }));
        lab.setAttribute('for', 'bl-reply-text');
        box.appendChild(lab);
        var ta = el('textarea', 'bl-input');
        ta.id = 'bl-reply-text';
        ta.rows = 3;
        ta.value = S.cm.replyText;
        key(ta, 'cm-reply-text');
        ta.addEventListener('input', function () {
          ctx.keep(function (s) {
            s.cm.replyText = ta.value;
          });
        });
        box.appendChild(ta);
        if (S.cm.replyErr) {
          invalid(ta, 'bl-reply-err');
          box.appendChild(message('bl-reply-err', C.replyErr, 'danger'));
        }
        var acts = el('div');
        acts.appendChild(
          recipe(C.replySend, 'cm-reply-send', function (ev) {
            var shadow = rootOf(ev);
            var text = S.cm.replyText.trim();
            if (!text) {
              ctx.set(function (s) {
                s.cm.replyErr = true;
              });
              focusKey(shadow, 'cm-reply-text');
              return;
            }
            ctx.set(function (s) {
              s.cm.seq += 1;
              var id = 'n' + s.cm.seq;
              s.cm.added = s.cm.added.concat([
                {
                  art: s.article,
                  id: id,
                  parent: c.parent || c.id,
                  to: c.parent ? c.id : null,
                  name: s.cm.name.trim(),
                  text: text,
                  n: s.cm.seq
                }
              ]);
              s.cm.reply = null;
              s.cm.replyText = '';
              s.cm.replyErr = false;
              s.cm.fresh = id;
            });
            toast('replied');
            focusKey(shadow, 'cm-reply-' + c.id);
          })
        );
        acts.appendChild(
          b('bl-alt', C.cancel, 'cm-reply-cancel', function (ev) {
            var shadow = rootOf(ev);
            ctx.set(function (s) {
              s.cm.reply = null;
              s.cm.replyErr = false;
            });
            focusKey(shadow, 'cm-reply-' + c.id);
          })
        );
        box.appendChild(acts);
        return box;
      }
      var thread = el('ul', 'bl-thread');
      tops.forEach(function (c) {
        var replies = list
          .filter(function (r) {
            return r.parent === c.id;
          })
          .sort(function (x, y) {
            if (x.mine !== y.mine) return x.mine ? 1 : -1;
            return x.mine ? x.n - y.n : y.ago - x.ago;
          });
        thread.appendChild(item(c, replies));
      });
      if (list.length) sec.appendChild(thread);

      var fm = el('div', 'bl-form bl-cm-form');
      fm.setAttribute('role', 'group');
      fm.setAttribute('aria-labelledby', 'bl-cm-form-title');
      var fh = el('h3', null, C.form);
      fh.id = 'bl-cm-form-title';
      fm.appendChild(fh);
      var cname = input('bl-cm-name', 'text', S.cm.name, 'cm-name', function (v) {
        ctx.keep(function (s) {
          s.cm.name = v;
        });
      });
      cname.autocomplete = 'name';
      var nf = field('bl-cm-name', C.name, cname);
      if (S.cm.errs[0]) {
        invalid(cname, 'bl-cm-err-0');
        nf.appendChild(message('bl-cm-err-0', C.errs[0], 'danger'));
      }
      fm.appendChild(nf);
      var ctext = el('textarea', 'bl-input');
      ctext.id = 'bl-cm-text';
      ctext.rows = 4;
      ctext.value = S.cm.text;
      key(ctext, 'cm-text');
      ctext.addEventListener('input', function () {
        ctx.keep(function (s) {
          s.cm.text = ctext.value;
        });
      });
      var tf = field('bl-cm-text', C.text, ctext);
      if (S.cm.errs[1]) {
        invalid(ctext, 'bl-cm-err-1');
        tf.appendChild(message('bl-cm-err-1', C.errs[1], 'danger'));
      }
      fm.appendChild(tf);
      fm.appendChild(
        recipe(C.send, 'cm-send', function (ev) {
          var shadow = rootOf(ev);
          var errs = [!S.cm.name.trim(), S.cm.text.trim().length < 5];
          if (errs[0] || errs[1]) {
            ctx.set(function (s) {
              s.cm.errs = errs;
            });
            focusKey(shadow, errs[0] ? 'cm-name' : 'cm-text');
            return;
          }
          var id = 'n' + (S.cm.seq + 1);
          ctx.set(function (s) {
            s.cm.seq += 1;
            s.cm.added = s.cm.added.concat([
              {
                art: s.article,
                id: id,
                parent: null,
                to: null,
                name: s.cm.name.trim(),
                text: s.cm.text.trim(),
                n: s.cm.seq
              }
            ]);
            s.cm.text = '';
            s.cm.errs = [false, false];
            s.cm.fresh = id;
          });
          toast('posted');
          ctx.reveal('[data-anchor="c-' + id + '"]');
        })
      );
      fm.appendChild(el('small', null, C.kind));
      sec.appendChild(fm);
      return sec;
    }

    // ---------- A writer ----------
    if (S.page === 'writer') {
      var Wr = T.writer;
      var w = T.authors[S.writer];
      var theirs = newest(
        ALL.filter(function (i) {
          return T.articles[i][5] === S.writer;
        })
      );
      var wh = el('section', 'bl-writer');
      wh.appendChild(avatar(w[2], S.writer));
      var wt = el('div');
      wt.appendChild(el('span', 'bl-kicker', Wr.kicker));
      var wh1 = el('h1', null, w[0]);
      wh1.tabIndex = -1;
      wt.appendChild(wh1);
      wt.appendChild(el('strong', null, w[1]));
      wt.appendChild(el('p', null, w[3]));
      wt.appendChild(el('small', 'bl-status', fill(Wr.since, { y: ctx.num(w[5], { useGrouping: false }) })));
      var stats = el('ul', 'bl-stats');
      [
        ctx.num(theirs.length),
        ctx.num(followers(S.writer)),
        compact(
          theirs.reduce(function (sum, i) {
            return sum + T.articles[i][9];
          }, 0)
        )
      ].forEach(function (v, i) {
        var li = el('li');
        li.appendChild(el('strong', null, v));
        li.appendChild(el('span', null, Wr.stats[i]));
        stats.appendChild(li);
      });
      wt.appendChild(stats);
      var wf = b('bl-follow', S.follows[S.writer] ? T.art.following : T.art.follow, 'w-follow', function () {
        toggleFollow(S.writer);
      });
      wf.setAttribute('aria-pressed', String(!!S.follows[S.writer]));
      wt.appendChild(wf);
      wh.appendChild(wt);
      main.appendChild(wh);
      var wl = rv(el('section', 'bl-block'), 'theirs');
      wl.appendChild(head(fill(Wr.list, { name: w[0] }), { sub: count(T.forms.articles, theirs.length) }));
      var wg = el('div', 'bl-cards');
      theirs.forEach(function (i) {
        wg.appendChild(card(i, 'wr'));
      });
      wl.appendChild(wg);
      main.appendChild(wl);
      var wo = rv(el('section', 'bl-block'), 'others');
      wo.appendChild(head(Wr.others));
      var people = el('div', 'bl-people');
      T.authors.forEach(function (p, j) {
        if (j === S.writer) return;
        var k = b('bl-person', null, 'person-' + j, function (ev) {
          openWriter(j, ev);
        });
        k.appendChild(avatar(p[2], j));
        k.appendChild(el('span', null, p[0]));
        people.appendChild(k);
      });
      wo.appendChild(people);
      main.appendChild(wo);
    }

    // ---------- The reading list ----------
    if (S.page === 'saved') {
      var V = T.saved;
      main.appendChild(
        pageTitle(V.kicker, V.title, V.lead + (S.saved.length ? ' ' + count(T.forms.articles, S.saved.length) : ''))
      );
      if (S.saved.length) {
        var sbar = el('div', 'bl-toolbar');
        sbar.appendChild(el('span', 'bl-status', count(T.forms.articles, S.saved.length)));
        sbar.appendChild(
          b('bl-alt', V.clear, 'saved-clear', function (ev) {
            var shadow = rootOf(ev);
            ctx.set({ saved: [] });
            toast('cleared');
            focusKey(shadow, 'saved-browse');
          })
        );
        main.appendChild(sbar);
        var sl = el('ul', 'bl-rows');
        S.saved.forEach(function (i, at) {
          var x = b('bl-row-x', null, 'sv-x-' + i, function (ev) {
            var shadow = rootOf(ev);
            var nextKey = S.saved[at + 1] !== undefined ? S.saved[at + 1] : S.saved[at - 1];
            ctx.set(function (s) {
              s.saved = s.saved.filter(function (y) {
                return y !== i;
              });
            });
            toast('removed', i);
            if (!focusKey(shadow, 'sv-x-' + nextKey)) focusKey(shadow, 'saved-browse');
          });
          x.setAttribute('aria-label', fill(V.remove, { title: T.articles[i][0] }));
          x.appendChild(glyph('trash'));
          sl.appendChild(row(i, 'sv', x));
        });
        main.appendChild(sl);
      } else {
        var se = el('div', 'bl-empty');
        se.appendChild(glyph('bookmark'));
        se.appendChild(el('p', null, V.empty));
        se.appendChild(
          recipe(V.browse, 'saved-browse', function (ev) {
            openSection(0, ev);
          })
        );
        main.appendChild(se);
      }
    }

    // ---------- About ----------
    if (S.page === 'about') {
      var Ab = T.about;
      main.appendChild(pageTitle(Ab.kicker, Ab.title, Ab.lead));
      var nums = el('ul', 'bl-numbers');
      Ab.numbers.forEach(function (n) {
        var li = el('li');
        li.appendChild(el('strong', null, ctx.num(n[0])));
        li.appendChild(el('span', null, n[1]));
        nums.appendChild(li);
      });
      main.appendChild(rv(nums, 'numbers'));
      var pr = rv(el('section', 'bl-block'), 'principles');
      pr.appendChild(head(Ab.principlesTitle));
      var vals = el('div', 'bl-values');
      Ab.principles.forEach(function (p) {
        var v = el('div', 'bl-value');
        v.appendChild(el('h3', null, p[0]));
        v.appendChild(el('p', null, p[1]));
        vals.appendChild(v);
      });
      pr.appendChild(vals);
      main.appendChild(pr);
      var tb = rv(el('section', 'bl-block'), 'team');
      tb.appendChild(head(Ab.team));
      var team = el('div', 'bl-team');
      T.authors.forEach(function (p, j) {
        var k = b('bl-member', null, 'member-' + j, function (ev) {
          openWriter(j, ev);
        });
        k.appendChild(avatar(p[2], j));
        k.appendChild(el('strong', null, p[0]));
        k.appendChild(el('small', null, p[1]));
        team.appendChild(k);
      });
      tb.appendChild(team);
      main.appendChild(tb);
      var cta = rv(el('section', 'bl-cta'), 'write');
      var ctaText = el('div');
      ctaText.appendChild(el('strong', null, Ab.write[0]));
      ctaText.appendChild(el('span', null, Ab.write[1]));
      cta.appendChild(ctaText);
      cta.appendChild(
        recipe(Ab.write[2], 'about-write', function (ev) {
          go(
            'contact',
            function (s) {
              if (s.contact.phase !== 'form') s.contact = freshContact(1);
              s.contact.subject = 1;
            },
            ev
          );
        })
      );
      main.appendChild(cta);
    }

    // ---------- Contact ----------
    if (S.page === 'contact') {
      var K = T.contact;
      var c = S.contact;
      main.appendChild(pageTitle(K.kicker, K.title, K.lead));
      var wrap = el('div', 'bl-contact');
      var ctForm = el('section', 'bl-form');
      ctForm.setAttribute('aria-labelledby', 'bl-ct-title');
      var ftitle = el('h2', 'bl-hide', K.title);
      ftitle.id = 'bl-ct-title';
      ctForm.appendChild(ftitle);
      if (c.phase === 'done') {
        var done = el('div', 'bl-done');
        done.setAttribute('role', 'status');
        done.appendChild(ctx.icon('check'));
        done.appendChild(el('h3', null, fill(K.doneTitle, { name: c.name.trim() })));
        var dp = el('p');
        var dparts = K.doneText.split('{email}');
        dp.appendChild(tn(dparts[0]));
        dp.appendChild(el('bdi', null, c.email.trim()));
        dp.appendChild(tn(dparts[1] || ''));
        done.appendChild(dp);
        done.appendChild(
          b('bl-alt', K.again, 'ct-again', function (ev) {
            var shadow = rootOf(ev);
            ctx.set({ contact: freshContact(0) });
            focusKey(shadow, 'ct-name');
          })
        );
        ctForm.appendChild(done);
      } else {
        var busy = c.phase === 'sending';
        var pair = el('div', 'bl-pair');
        [
          ['name', K.name, 'text', 0, 'name'],
          ['email', K.email, 'email', 1, 'email']
        ].forEach(function (fd) {
          var inp = input('bl-ct-' + fd[0], fd[2], c[fd[0]], 'ct-' + fd[0], function (v) {
            ctx.keep(function (s) {
              s.contact[fd[0]] = v;
            });
          });
          inp.autocomplete = fd[4];
          if (fd[0] === 'email') inp.dir = 'ltr';
          inp.disabled = busy;
          var box = field('bl-ct-' + fd[0], fd[1], inp);
          if (c.errors[fd[3]]) {
            invalid(inp, 'bl-ct-err-' + fd[3]);
            box.appendChild(message('bl-ct-err-' + fd[3], K.errors[fd[3]], 'danger'));
          }
          pair.appendChild(box);
        });
        ctForm.appendChild(pair);
        var sel = el('select', 'bl-input');
        sel.id = 'bl-ct-subject';
        key(sel, 'ct-subject');
        K.subjects.forEach(function (name, i) {
          var o = el('option', null, name);
          o.value = String(i);
          if (i === c.subject) o.selected = true;
          sel.appendChild(o);
        });
        sel.disabled = busy;
        sel.addEventListener('change', function () {
          ctx.keep(function (s) {
            s.contact.subject = Number(sel.value);
          });
        });
        ctForm.appendChild(field('bl-ct-subject', K.subject, sel));
        var msg = el('textarea', 'bl-input');
        msg.id = 'bl-ct-message';
        msg.rows = 5;
        msg.value = c.message;
        msg.disabled = busy;
        key(msg, 'ct-message');
        msg.addEventListener('input', function () {
          ctx.keep(function (s) {
            s.contact.message = msg.value;
          });
        });
        var mf = field('bl-ct-message', K.message, msg);
        if (c.errors[2]) {
          invalid(msg, 'bl-ct-err-2');
          mf.appendChild(message('bl-ct-err-2', K.errors[2], 'danger'));
        }
        ctForm.appendChild(mf);
        if (busy) {
          var wait = el('div', 'bl-sending');
          wait.setAttribute('role', 'status');
          wait.appendChild(el('span', 'bl-spinner'));
          wait.appendChild(el('span', null, K.sending));
          ctForm.appendChild(wait);
        } else {
          ctForm.appendChild(
            recipe(K.send, 'ct-send', function (ev) {
              var cur = S.contact;
              var errors = [!cur.name.trim(), !EMAIL.test(cur.email.trim()), cur.message.trim().length < 20];
              var shadow = rootOf(ev);
              if (errors.indexOf(true) !== -1) {
                ctx.set(function (s) {
                  s.contact.errors = errors;
                });
                focusKey(shadow, 'ct-' + ['name', 'email', 'message'][errors.indexOf(true)]);
                return;
              }
              ctx.set(function (s) {
                s.contact.errors = [false, false, false];
                s.contact.phase = 'sending';
              });
              ctx.later(900, function (s) {
                if (s.contact.phase === 'sending') s.contact.phase = 'done';
              });
            })
          );
        }
      }
      wrap.appendChild(ctForm);
      var info = el('ul', 'bl-info');
      K.info.forEach(function (x) {
        var li = el('li');
        li.appendChild(ctx.icon(x[0]));
        var tx = el('span');
        tx.appendChild(el('small', null, x[1]));
        var v = el('strong');
        v.appendChild(el('bdi', null, x[2]));
        tx.appendChild(v);
        li.appendChild(tx);
        info.appendChild(li);
      });
      wrap.appendChild(info);
      main.appendChild(wrap);
    }

    // ---------- A link that leads nowhere ----------
    if (S.page === 'missing') {
      var M = T.missing;
      var nf404 = el('section', 'bl-404');
      var big = el('span', 'bl-404-num', ctx.num(404, { useGrouping: false }));
      big.setAttribute('aria-hidden', 'true');
      nf404.appendChild(big);
      var mh = el('h1', null, M.title);
      mh.tabIndex = -1;
      nf404.appendChild(mh);
      nf404.appendChild(el('p', null, M.lead));
      var ms = el('div', 'bl-404-search');
      var mlab = el('label', 'bl-hide', M.search);
      mlab.setAttribute('for', 'bl-miss-q');
      ms.appendChild(mlab);
      var mq = input('bl-miss-q', 'search', S.miss, 'miss-q', function (v) {
        ctx.keep({ miss: v });
      });
      mq.placeholder = M.search;
      var look = function (ev) {
        var shadow = rootOf(ev);
        run.hidden = false;
        ctx.set(function (s) {
          s.search = true;
          s.q = s.miss.trim();
          s.opener = 'miss-go';
        });
        focusKey(shadow, 'search-q');
      };
      mq.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') look(e);
      });
      ms.appendChild(mq);
      var mg = b('bl-alt', null, 'miss-go', look);
      mg.appendChild(ctx.icon('search'));
      mg.appendChild(el('span', null, M.go));
      ms.appendChild(mg);
      nf404.appendChild(ms);
      nf404.appendChild(
        recipe(M.back, 'miss-home', function (ev) {
          go('home', null, ev);
        })
      );
      main.appendChild(nf404);
      var sg = el('section', 'bl-block');
      sg.appendChild(head(M.suggest));
      var sgc = el('div', 'bl-cards');
      newest(ALL)
        .slice(0, 3)
        .forEach(function (i) {
          sgc.appendChild(card(i, 'sg'));
        });
      sg.appendChild(sgc);
      main.appendChild(sg);
    }

    mag.appendChild(main);

    // ---------- The footer ----------
    // The identity's footer: the sections and the magazine's pages are its columns; the social keys, the letter's
    // «Subscribe» and «back to top» are kept.
    var Ft = T.footer;
    var social = el('div', 'bl-social');
    Ft.social.forEach(function (x, i) {
      social.appendChild(
        b(null, x, 'social-' + i, function () {
          toast('social', i);
        })
      );
    });
    mag.appendChild(
      ctx.footer({
        about: Ft.about,
        aboutExtra: [el('strong', null, Ft.follow), social],
        columns: [
          {
            title: Ft.sections,
            links: [1, 2, 3, 4, 0].map(function (c) {
              return {
                k: 'foot-cat-' + c,
                label: T.cats[c],
                onClick: function (ev) {
                  openSection(c, ev);
                }
              };
            })
          },
          {
            title: Ft.magazine,
            links: Ft.links.map(function (x) {
              return {
                k: 'foot-' + x[0],
                label: x[1],
                onClick: function (ev) {
                  go(x[0] === 'archive' ? 'missing' : x[0], null, ev);
                }
              };
            })
          }
        ],
        newsletter: {
          title: T.news.title,
          text: T.news.note,
          form: b('bl-alt', S.subscribed ? T.top.subscribed : T.top.subscribe, 'foot-sub', openSub)
        },
        rights: fill(Ft.rights, { y: ctx.num(2026, { useGrouping: false }) }),
        legal: [],
        toTop: {
          label: Ft.up,
          k: 'up',
          onClick: function () {
            run.hidden = false;
            ctx.reveal(0);
          }
        }
      })
    );

    // ---------- The layer: the reading bar, the search, the drawer, the letters, the toast ----------
    var progress = null;
    if (S.page === 'article') {
      progress = el('div', 'bl-progress');
      progress.setAttribute('role', 'progressbar');
      progress.setAttribute('aria-label', T.art.progress);
      progress.setAttribute('aria-valuemin', '0');
      progress.setAttribute('aria-valuemax', '100');
      progress.setAttribute('aria-valuenow', '0');
      progress.appendChild(el('span'));
      ctx.layer.appendChild(progress);
    }
    function overlay(kind, open) {
      var o = el('div', 'bl-overlay');
      o.setAttribute('data-kind', kind);
      still(o, open);
      o.addEventListener('click', function (e) {
        if (e.target === o) closing(o.getRootNode());
      });
      return o;
    }
    function dialogBox(cls, title, name, closeLabel, open) {
      var d = el('div', cls);
      still(d, open);
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'bl-dlg-' + name);
      var hd = el('div', 'bl-dialog-head');
      var h = el('h2', null, title);
      h.id = 'bl-dlg-' + name;
      hd.appendChild(h);
      hd.appendChild(
        iconKey('bl-close', 'close', closeLabel, 'close-' + name, function (ev) {
          closing(rootOf(ev));
        })
      );
      d.appendChild(hd);
      return d;
    }

    if (S.search) {
      var Q = T.search;
      var sd = el('div', 'bl-search');
      still(sd, was.search);
      sd.setAttribute('role', 'dialog');
      sd.setAttribute('aria-modal', 'true');
      sd.setAttribute('aria-labelledby', 'bl-search-title');
      var sh = el('h2', 'bl-hide', Q.title);
      sh.id = 'bl-search-title';
      sd.appendChild(sh);
      var sbar2 = el('div', 'bl-search-bar');
      still(sbar2, was.search);
      sbar2.appendChild(ctx.icon('search'));
      var slab = el('label', 'bl-hide', Q.label);
      slab.setAttribute('for', 'bl-search-q');
      sbar2.appendChild(slab);
      var sq = input('bl-search-q', 'search', S.q, 'search-q', function (v) {
        ctx.set({ q: v });
      });
      sq.placeholder = Q.ph;
      sq.autocomplete = 'off';
      sq.setAttribute('data-first', 'true');
      sq.setAttribute('aria-controls', 'bl-search-res');
      sbar2.appendChild(sq);
      sbar2.appendChild(
        iconKey('bl-close', 'close', Q.close, 'search-close', function (ev) {
          closing(rootOf(ev));
        })
      );
      sd.appendChild(sbar2);
      var sbody = el('div', 'bl-search-body');
      sbody.id = 'bl-search-res';
      sbody.setAttribute('data-scroll', 'search');
      var sin = el('div', 'bl-search-in');
      var term = S.q.trim();
      var nq = norm(term).t;
      var first = null;
      var group = function (title, extra) {
        var g = el('div', 'bl-group');
        var gh = el('div', 'bl-group-head');
        gh.appendChild(el('h3', null, title));
        if (extra) gh.appendChild(extra);
        g.appendChild(gh);
        return g;
      };
      var find = function (str) {
        if (!nq) return null;
        var n = norm(str);
        var at2 = n.t.indexOf(nq);
        return at2 === -1 ? null : [n.at[at2], n.at[at2 + nq.length - 1] + 1];
      };
      var marked = function (str, range) {
        var s = el('span');
        if (!range) {
          s.textContent = str;
          return s;
        }
        s.appendChild(tn(str.slice(0, range[0])));
        s.appendChild(el('mark', null, str.slice(range[0], range[1])));
        s.appendChild(tn(str.slice(range[1])));
        return s;
      };
      if (!nq) {
        if (S.recent.length) {
          var rg = group(
            Q.recent,
            b(null, Q.clear, 'recent-clear', function (ev) {
              var shadow = rootOf(ev);
              ctx.set({ recent: [] });
              focusKey(shadow, 'search-q');
            })
          );
          var rl = el('ul', 'bl-recent');
          S.recent.forEach(function (r, j) {
            var txt = recentText(r);
            var li = el('li');
            var go2 = b(null, null, 'recent-' + j, function (ev) {
              var shadow = rootOf(ev);
              ctx.set({ q: txt });
              focusKey(shadow, 'search-q');
            });
            go2.appendChild(ctx.icon('clock'));
            go2.appendChild(el('span', null, txt));
            li.appendChild(go2);
            li.appendChild(
              iconKey('bl-close', 'close', fill(Q.remove, { q: txt }), 'recent-x-' + j, function (ev) {
                var shadow = rootOf(ev);
                ctx.set(function (s) {
                  s.recent = s.recent.filter(function (x, y) {
                    return y !== j;
                  });
                });
                if (!focusKey(shadow, 'recent-x-' + j) && !focusKey(shadow, 'recent-x-' + (j - 1)))
                  focusKey(shadow, 'search-q');
              })
            );
            rl.appendChild(li);
          });
          rg.appendChild(rl);
          sin.appendChild(rg);
        }
        var tgp = group(Q.trending);
        var tch = el('div', 'bl-chips');
        [4, 0, 10, 6, 2, 9].forEach(function (t) {
          tch.appendChild(
            b(null, '#' + T.tags[t][0], 'trend-' + t, function (ev) {
              openTag(t, ev);
            })
          );
        });
        tgp.appendChild(tch);
        sin.appendChild(tgp);
      } else {
        var arts = [];
        ALL.forEach(function (i) {
          var x = T.articles[i];
          var inTitle = find(x[0]);
          var hay = [x[1], T.authors[x[5]][0], T.cats[x[3]]]
            .concat(
              x[4].map(function (t) {
                return T.tags[t][0];
              })
            )
            .join(' ');
          if (inTitle || find(hay)) arts.push([i, inTitle]);
        });
        arts.sort(function (x, y) {
          return !!y[1] - !!x[1] || when(y[0]) - when(x[0]);
        });
        arts = arts.slice(0, 6);
        var writers = [];
        T.authors.forEach(function (p, j) {
          var r = find(p[0]);
          if (r || find(p[1])) writers.push([j, r]);
        });
        var topics = [];
        [1, 2, 3, 4].forEach(function (c2) {
          var r = find(T.cats[c2]);
          if (r) topics.push(['cat', c2, r]);
        });
        T.tags.forEach(function (t, j) {
          var r = find(t[0]);
          if (r) topics.push(['tag', j, r]);
        });
        var total = arts.length + writers.length + topics.length;
        var sc = el('p', 'bl-status', count(T.forms.results, total));
        sc.setAttribute('role', 'status');
        sin.appendChild(sc);
        if (arts.length) {
          var ag = group(Q.articles);
          var al = el('ul', 'bl-hits');
          arts.forEach(function (h) {
            var x = A(h[0]);
            var li = el('li');
            var hit = b('bl-hit', null, 'sr-art-' + h[0], function (ev) {
              openArticle(h[0], ev, term);
            });
            hit.appendChild(art(x.art, 'sm'));
            var tx = el('span');
            var st = el('strong');
            st.appendChild(marked(x.title, h[1]));
            tx.appendChild(st);
            var small = el('small');
            var inDek = h[1] ? null : find(x.dek);
            if (inDek) small.appendChild(marked(x.dek, inDek));
            else small.textContent = T.cats[x.cat] + ' · ' + dateOf(x) + ' · ' + T.authors[x.author][0];
            tx.appendChild(small);
            hit.appendChild(tx);
            li.appendChild(hit);
            al.appendChild(li);
            if (!first)
              first = function (e) {
                openArticle(h[0], e, term);
              };
          });
          ag.appendChild(al);
          sin.appendChild(ag);
        }
        if (writers.length) {
          var wg2 = group(Q.writers);
          var wl2 = el('ul', 'bl-hits');
          writers.forEach(function (h) {
            var p = T.authors[h[0]];
            var li = el('li');
            var hit = b('bl-hit', null, 'sr-wr-' + h[0], function (ev) {
              openWriter(h[0], ev, term);
            });
            hit.appendChild(avatar(p[2], h[0]));
            var tx = el('span');
            var st = el('strong');
            st.appendChild(marked(p[0], h[1]));
            tx.appendChild(st);
            tx.appendChild(el('small', null, p[1]));
            hit.appendChild(tx);
            li.appendChild(hit);
            wl2.appendChild(li);
            if (!first)
              first = function (e) {
                openWriter(h[0], e, term);
              };
          });
          wg2.appendChild(wl2);
          sin.appendChild(wg2);
        }
        if (topics.length) {
          var tg2 = group(Q.topics);
          var tl2 = el('ul', 'bl-hits');
          topics.forEach(function (h) {
            var li = el('li');
            var isCat = h[0] === 'cat';
            var name = isCat ? T.cats[h[1]] : T.tags[h[1]][0];
            var hit = b('bl-hit', null, 'sr-' + h[0] + '-' + h[1], function (ev) {
              if (isCat) openSection(h[1], ev, term);
              else openTag(h[1], ev, term);
            });
            hit.appendChild(el('span', 'bl-hash', isCat ? '§' : '#'));
            var tx = el('span');
            var st = el('strong');
            st.appendChild(marked(name, h[2]));
            tx.appendChild(st);
            tx.appendChild(el('small', null, isCat ? T.list.section : T.cats[T.tags[h[1]][1]]));
            hit.appendChild(tx);
            li.appendChild(hit);
            tl2.appendChild(li);
            if (!first)
              first = function (e) {
                if (isCat) openSection(h[1], e, term);
                else openTag(h[1], e, term);
              };
          });
          tg2.appendChild(tl2);
          sin.appendChild(tg2);
        }
        if (!total) sin.appendChild(el('p', 'bl-search-none', fill(Q.none, { q: term })));
      }
      sq.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (first) first(e);
        else if (term)
          ctx.set(function (s) {
            s.recent = remembered(s.recent, term);
          });
      });
      sbody.appendChild(sin);
      sd.appendChild(sbody);
      var sfoot = el('div', 'bl-search-foot');
      sfoot.setAttribute('aria-hidden', 'true');
      Q.keys.forEach(function (k2) {
        var s = el('span');
        s.appendChild(el('kbd', null, k2[0]));
        s.appendChild(el('span', null, k2[1]));
        sfoot.appendChild(s);
      });
      sd.appendChild(sfoot);
      ctx.layer.appendChild(sd);
    }

    if (S.sub.open) {
      var N = T.news;
      var u = S.sub;
      var uo = overlay('sub', !!was.sub);
      var ud = dialogBox('bl-dialog', N.dialog, 'sub', N.close, !!was.sub);
      if (S.subscribed) {
        var ok = el('div', 'bl-done');
        still(ok, was.sub === 'done');
        ok.setAttribute('role', 'status');
        ok.appendChild(ctx.icon('check'));
        ok.appendChild(el('h3', null, N.doneTitle));
        var op = el('p');
        var oparts = N.done.split('{email}');
        op.appendChild(tn(oparts[0]));
        op.appendChild(el('bdi', null, u.email.trim() || S.news.email));
        op.appendChild(tn(oparts[1] || ''));
        ok.appendChild(op);
        ud.appendChild(ok);
        var fine = recipe(N.ok, 'sub-ok', function (ev) {
          closing(rootOf(ev));
        });
        fine.setAttribute('data-first', 'true');
        ud.appendChild(fine);
      } else if (u.phase === 'sending') {
        var uw = el('div', 'bl-sending');
        uw.setAttribute('role', 'status');
        uw.appendChild(el('span', 'bl-spinner'));
        uw.appendChild(el('span', null, N.sending));
        ud.appendChild(uw);
      } else {
        ud.appendChild(el('p', null, N.dialogLead));
        var fsx = el('fieldset');
        fsx.appendChild(el('legend', null, N.lettersLabel));
        N.letters.forEach(function (x, j) {
          var lab = el('label', 'bl-check');
          var cbx = el('input');
          cbx.type = 'checkbox';
          cbx.checked = !!u.picks[j];
          key(cbx, 'sub-pick-' + j);
          if (j === 0) cbx.setAttribute('data-first', 'true');
          cbx.addEventListener('change', function () {
            ctx.set(function (s) {
              s.sub.picks = s.sub.picks.slice();
              s.sub.picks[j] = cbx.checked;
              if (cbx.checked) s.sub.errors = [false, s.sub.errors[1]];
            });
          });
          lab.appendChild(cbx);
          var lt = el('span');
          lt.appendChild(el('strong', null, x[0]));
          lt.appendChild(el('small', null, x[1]));
          lab.appendChild(lt);
          fsx.appendChild(lab);
        });
        if (u.errors[0]) {
          fsx.setAttribute('aria-describedby', 'bl-sub-err-0');
          fsx.appendChild(message('bl-sub-err-0', N.pickErr, 'danger'));
        }
        ud.appendChild(fsx);
        var uin = input('bl-sub-email', 'email', u.email, 'sub-email', function (v) {
          ctx.keep(function (s) {
            s.sub.email = v;
          });
        });
        uin.dir = 'ltr';
        uin.placeholder = N.ph;
        uin.autocomplete = 'email';
        var uf = field('bl-sub-email', N.label, uin);
        if (u.errors[1]) {
          invalid(uin, 'bl-sub-err-1');
          uf.appendChild(message('bl-sub-err-1', N.err, 'danger'));
        }
        ud.appendChild(uf);
        var send = function (ev) {
          var shadow = rootOf(ev);
          var errs = [!S.sub.picks.some(Boolean), !EMAIL.test(S.sub.email.trim())];
          if (errs[0] || errs[1]) {
            ctx.set(function (s) {
              s.sub.errors = errs;
            });
            focusKey(shadow, errs[0] ? 'sub-pick-0' : 'sub-email');
            return;
          }
          ctx.set(function (s) {
            s.sub.errors = [false, false];
            s.sub.phase = 'sending';
          });
          ctx.later(700, function (s) {
            if (s.sub.phase !== 'sending') return;
            s.sub.phase = 'done';
            s.subscribed = true;
            s.news = { email: s.sub.email.trim(), status: 'done' };
          });
        };
        uin.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') send(e);
        });
        ud.appendChild(recipe(N.send, 'sub-send', send));
        ud.appendChild(el('p', 'bl-status', N.note));
      }
      uo.appendChild(ud);
      ctx.layer.appendChild(uo);
    }

    // The site extras the identity chooses: the WhatsApp key, back to the top, and «Subscribe» in a bar on a phone.
    ctx.whatsapp();
    ctx.toTop({
      onClick: function () {
        run.hidden = false;
        ctx.reveal(0);
      }
    });
    ctx.stickyCta(S.subscribed ? T.top.subscribed : T.top.subscribe, { onClick: openSub });
    if (S.toast) {
      var toasts = el('div', 'bl-toasts');
      var tt2 = el('div', 'bl-toast');
      still(tt2, was.toastId === S.toastId);
      tt2.setAttribute('role', 'status');
      tt2.appendChild(ctx.icon('check'));
      var tk2 = S.toast[0];
      var tx2 =
        tk2 === 'saved'
          ? T.art.savedToast
          : tk2 === 'removed'
            ? T.art.removedToast
            : tk2 === 'share'
              ? fill(T.art.shareToast, { app: T.art.apps[S.toast[1]] })
              : tk2 === 'posted'
                ? T.cm.posted
                : tk2 === 'replied'
                  ? T.cm.replied
                  : tk2 === 'cleared'
                    ? T.saved.cleared
                    : fill(T.footer.opens, { app: T.footer.social[S.toast[1]] });
      tt2.appendChild(el('span', null, tx2));
      if (S.toast[2])
        tt2.appendChild(
          b(null, T.art.view, 'toast-view', function (ev) {
            go('saved', null, ev);
          })
        );
      toasts.appendChild(tt2);
      ctx.layer.appendChild(toasts);
    }

    // Esc closes the overlay on top; Tab stays inside a dialog while it is open.
    ctx.layer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && (S.search || S.drawer || S.sub.open)) {
        e.preventDefault();
        closing(e.currentTarget.getRootNode());
        return;
      }
      if (e.key !== 'Tab') return;
      var boxes = e.currentTarget.querySelectorAll('[aria-modal="true"]');
      var box = boxes[boxes.length - 1];
      if (!box) return;
      var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
        return !n.disabled;
      });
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
    // Esc closes the open note (back to its mark) or the reply being written; a click elsewhere closes the note.
    mag.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var shadow = e.currentTarget.getRootNode();
      if (S.note > 0) {
        e.preventDefault();
        var n = S.note;
        ctx.set({ note: -1 });
        focusKey(shadow, 'fn-' + n);
      } else if (S.cm.reply) {
        e.preventDefault();
        var id = S.cm.reply;
        ctx.set(function (s) {
          s.cm.reply = null;
          s.cm.replyErr = false;
        });
        focusKey(shadow, 'cm-reply-' + id);
      }
    });
    mag.addEventListener('click', function (e) {
      if (S.note > 0 && !(e.target.closest && e.target.closest('.bl-pop, .bl-fnref'))) ctx.set({ note: -1 });
    });

    // ---------- Once on screen: the scroll (the header, the reading bar, the contents), the note, the reveals ----------
    function reading(w) {
      var text2 = mag.querySelector('.bl-text');
      if (!text2) return;
      var wr = w.getBoundingClientRect();
      var tr = text2.getBoundingClientRect();
      var total = tr.height - w.clientHeight;
      var passed = wr.top - tr.top;
      var p = total > 0 ? Math.max(0, Math.min(1, passed / total)) : passed >= 0 ? 1 : 0;
      if (progress) {
        progress.firstChild.style.inlineSize = (p * 100).toFixed(1) + '%';
        progress.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      }
      var left2 = mag.querySelector('.bl-remain');
      if (left2) {
        left2.firstChild.firstChild.style.inlineSize = (p * 100).toFixed(1) + '%';
        var minutes = Math.max(1, Math.ceil(T.articles[S.article][8] * (1 - p)));
        left2.lastChild.textContent =
          p >= 0.99 ? T.art.finished : fill(T.art.left, { t: count(T.forms.minutes, minutes) });
      }
      var edge = wr.top + Math.min(160, w.clientHeight * 0.4);
      var cur = -1;
      Array.prototype.forEach.call(text2.querySelectorAll('h2[data-h]'), function (h) {
        if (h.getBoundingClientRect().top <= edge) cur = Number(h.getAttribute('data-h'));
      });
      if (Date.now() < run.hold) {
        if (cur !== run.goal) return;
        run.hold = 0;
      }
      if (cur !== S.toc) {
        ctx.keep({ toc: cur });
        markToc(mag.getRootNode(), cur);
      }
    }
    function tick() {
      var w = run.win;
      if (!w || !mag.isConnected) return;
      var y = w.scrollTop;
      var dy = y - run.lastY;
      run.lastY = y;
      var hide = run.hidden;
      // (Only for a header that hides on the way down: the identity's header and menu say so.)
      if (y < 80 || S.drawer || S.search || S.sub.open || ctx.site.header.sticky !== 'hide-on-scroll') hide = false;
      else if (dy > 6) hide = true;
      else if (dy < -6) hide = false;
      var shadow = mag.getRootNode();
      if (hide && shadow.activeElement && top.contains(shadow.activeElement)) hide = false;
      if (hide !== run.hidden) {
        run.hidden = hide;
        mag.setAttribute('data-head', hide ? 'hidden' : 'shown');
      }
      if (S.page === 'article') reading(w);
    }
    function placeNote() {
      var popN = mag.querySelector('.bl-pop');
      var ref = popN ? mag.querySelector('[data-k="fn-' + S.note + '"]') : null;
      if (!popN || !ref) return;
      var box = popN.offsetParent;
      if (!box) return;
      var br = box.getBoundingClientRect();
      var rr = ref.getBoundingClientRect();
      var width = popN.offsetWidth;
      var center = rr.left + rr.width / 2 - br.left;
      var x = Math.max(0, Math.min(br.width - width, center - width / 2));
      popN.style.insetBlockStart = Math.round(rr.bottom - br.top + 8) + 'px';
      popN.style.insetInlineStart = Math.round(rtl ? br.width - width - x : x) + 'px';
      var tip = popN.querySelector('.bl-pop-tip');
      var tx3 = Math.max(10, Math.min(width - 22, center - x - 6));
      if (tip) tip.style.insetInlineStart = Math.round(rtl ? width - tx3 - 11 : tx3) + 'px';
    }
    function wire() {
      if (!mag.isConnected) return;
      var host = mag.getRootNode().host;
      var win = host && host.closest ? host.closest('.stage-window') : null;
      if (win) {
        run.win = win;
        run.lastY = win.scrollTop;
        run.onScroll = function () {
          if (!run.raf)
            run.raf = root.requestAnimationFrame(function () {
              run.raf = 0;
              tick();
            });
        };
        win.addEventListener('scroll', run.onScroll, { passive: true });
        tick();
      }
      placeNote();
      if (motion) {
        var pending = mag.querySelectorAll('.bl-rv:not([data-in])');
        if (pending.length) {
          var io = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                en.target.setAttribute('data-in', 'true');
                seen[en.target.getAttribute('data-rv')] = true;
                io.unobserve(en.target);
              });
            },
            { rootMargin: '0px 0px -6% 0px' }
          );
          Array.prototype.forEach.call(pending, function (n) {
            io.observe(n);
          });
          run.observers.push(io);
        }
      }
      if (run.focus) {
        var shadow = mag.getRootNode();
        var k = run.focus;
        run.focus = null;
        if (!shadow.activeElement) focusKey(shadow, k);
      }
    }
    if (live) {
      prev = {
        page: pageKey,
        search: S.search,
        drawer: S.drawer,
        sub: S.sub.open ? (S.subscribed ? 'done' : S.sub.phase) : null,
        note: S.note,
        toastId: S.toast ? S.toastId : -1,
        burst: S.burstOn ? S.burst : -1,
        reply: S.cm.reply,
        fresh: S.cm.fresh,
        saved: S.saved.length
      };
      Promise.resolve().then(wire);
    }

    turn.end(mag);
    return mag;
  }

  // Opens the magazine on one screen of the news blueprint (catalog plan, phase 2: the «Screens» panel). Closes the
  // search, the drawer, the letters dialog, a footnote and a toast, then shows the screen with sample content: the
  // design section, the «user experience» tag, the week's story, a search that finds an article, a writer and a
  // topic, the first writer, a reading list that is not empty, or the letters dialog over the home page.
  // opts: { lang: 'ar' | 'en' }.
  var SCREENS = ['home', 'section', 'tag', 'article', 'search', 'author', 'saved', 'newsletter', 'contact'];
  function visit(s, screen, opts) {
    if (SCREENS.indexOf(screen) === -1) return false;
    var lang = opts && opts.lang === 'en' ? 'en' : 'ar';
    run.hidden = false;
    s.drawer = false;
    s.search = false;
    s.q = '';
    s.sub.open = false;
    if (s.sub.phase === 'sending') s.sub.phase = 'form';
    s.sub.errors = [false, false];
    s.opener = null;
    s.note = -1;
    s.toc = -1;
    s.tocOpen = false;
    s.sharePreview = false;
    s.copied = null;
    s.burstOn = false;
    s.toast = null;
    s.loading = false;
    s.cm.reply = null;
    s.cm.replyText = '';
    s.cm.replyErr = false;
    s.cm.errs = [false, false];
    if (screen === 'home') s.page = 'home';
    else if (screen === 'section' || screen === 'tag') {
      s.page = screen;
      if (screen === 'section') s.section = 1;
      else s.tag = 2;
      s.topic = -1;
      s.sort = 0;
      s.shown = PER;
    } else if (screen === 'article') {
      s.page = 'article';
      s.article = 0;
    } else if (screen === 'search') {
      // The search over the home page, with a word that finds an article, a writer's line and a topic.
      s.page = 'home';
      s.search = true;
      s.q = lang === 'en' ? 'Arabic' : 'العربي';
    } else if (screen === 'author') {
      s.page = 'writer';
      s.writer = 0;
    } else if (screen === 'saved') {
      s.page = 'saved';
      if (!s.saved.length) s.saved = [5, 0];
    } else if (screen === 'newsletter') {
      s.page = 'home';
      s.sub.open = true;
    } else s.page = 'contact';
    return true;
  }

  H.scenes.blog = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);

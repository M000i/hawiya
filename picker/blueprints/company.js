/*
 * The company and services website (catalog plan, phase 2, 2026-12-07): a company that presents its services and
 * its work and takes messages and quote requests. Its users, screens, features, data, navigation and ready texts;
 * js/core/blueprints.js holds its name and project types and loads this file when it is chosen. The example is the
 * engineering office in scenes/site.js. Browser: registers on window.Hawiya.blueprints; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/blueprints.js'));
  else root.Hawiya.blueprints.register(factory(root.Hawiya.blueprints));
})(typeof self !== 'undefined' ? self : this, function (bp) {
  'use strict';

  var both = bp.both;
  var screen = bp.screen;
  var ACCOUNT = bp.parts.ACCOUNT;

  return {
    id: 'company',
    summary: both(
      'موقع شركة يعرّف بها وبخدماتها وأعمالها، يراسلها منه الزائر أو يطلب عرض سعر، ويحدّثه فريقها من لوحة خاصة.',
      'A company website that presents the company, its services and its work: visitors send a message or ask for a quote, and the team updates it from a dashboard of its own.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يتعرّف على الشركة وخدماتها وأعمالها، ويراسلها أو يطلب عرض سعر دون حساب.',
          'Learns about the company, its services and its work, and sends a message or asks for a quote without an account.'
        )
      ],
      [
        'client',
        both('عميل', 'Client'),
        both(
          'له مشروع مع الشركة، ويدخل إلى بوابة العميل إن كانت مفعّلة.',
          'Has a project with the company, and signs in to the client portal when it is on.'
        )
      ],
      [
        'applicant',
        both('متقدّم لوظيفة', 'Job applicant'),
        both('يتصفّح الوظائف ويقدّم بسيرته الذاتية.', 'Browses the jobs and applies with a CV.')
      ],
      [
        'team',
        both('فريق الشركة', 'Company team'),
        both(
          'يحدّث المحتوى ويتابع الرسائل وطلبات الأسعار والمتقدمين.',
          'Updates the content and follows up messages, quote requests and applicants.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'site',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'تعرّف بالشركة في أول شاشة، وتوصل الزائر إلى خدمة أو إلى التواصل في نقرة.',
          'Introduces the company on the first screen and gets the visitor to a service or to contact in one tap.'
        ),
        sections: both(
          [
            'الرأس: الشعار، الصفحات، البحث، اللغة، وزر «اطلب عرض سعر»',
            'الواجهة الأولى: ماذا تقدّم الشركة ولمن، بزرين: «اطلب استشارة» و«شاهد أعمالنا»',
            'أرقام قصيرة: سنوات الخبرة، المشاريع المنجزة، المدن',
            'بطاقات الخدمات، وكل بطاقة تفتح خدمتها',
            'مختارات من الأعمال بتصنيفات تصفّيها',
            'آخر الأخبار والمقالات',
            'شعارات الشركاء والعملاء',
            'دعوة أخيرة للتواصل، ثم التذييل: الروابط، السجل التجاري والرقم الضريبي، التواصل الاجتماعي'
          ],
          [
            'Header: logo, pages, search, language, and a «Request a quote» key',
            'The first screen: what the company offers and to whom, with two keys: «Ask for a consultation» and «See our work»',
            'Short numbers: years of practice, projects delivered, cities',
            'Service cards, each opening its service',
            'A selection of the work, with categories that filter it',
            'The latest news and articles',
            'Logos of partners and clients',
            'A last call to get in touch, then the footer: links, commercial registration and VAT numbers, social accounts'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['بلا أخبار', 'يختفي قسم الأخبار كله، ولا يظهر عنوان فوق فراغ.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            ['No news', 'The news section is left out whole; no heading sits over an empty space.']
          ]
        ),
        acceptance: both(
          [
            'من الواجهة الأولى يصل الزائر إلى نموذج التواصل في نقرة واحدة.',
            'على جوال بعرض 375 لا تمرير أفقي، والصفحات في قائمة تُفتح بزر.'
          ],
          [
            'From the first screen the visitor reaches the contact form in one tap.',
            'On a 375 px phone nothing scrolls sideways, and the pages sit in a menu opened by a key.'
          ]
        )
      }),
      screen('services', {
        required: true,
        preview: 'site',
        name: both('الخدمات وتفاصيلها', 'Services and their details'),
        purpose: both(
          'تشرح كل خدمة بما يكفي ليقرّر الزائر أن يطلبها.',
          'Explains each service well enough for the visitor to decide to ask for it.'
        ),
        sections: both(
          [
            'عنوان الصفحة وسطر يشرح كيف تُختار الخدمة',
            'قائمة الخدمات: الاسم وسطر قصير لكل خدمة',
            'تفاصيل الخدمة المختارة: الوصف وما تشمله بنقاط',
            'أعمال سابقة من هذه الخدمة إن وُجدت',
            'خطوات العمل: نسمع، نصمّم، ننفّذ، نسلّم',
            'زر «اطلب عرض سعر» في تفاصيل كل خدمة'
          ],
          [
            'The page title and a line on how to pick a service',
            'The services list: a name and a short line for each',
            'The chosen service’s details: description and what it includes, as points',
            'Past work from this service, when there is some',
            'How we work: listen, design, build, hand over',
            'A «Request a quote» key in each service’s details'
          ]
        ),
        states: both(
          [
            ['خدمة واحدة', 'تظهر تفاصيلها مباشرة دون قائمة اختيار.'],
            ['خدمة موقوفة', 'لا تظهر في القائمة ولا في نموذج الطلب، ورابطها القديم يفتح صفحة الخدمات.']
          ],
          [
            ['One service', 'Its details show at once, with no list to choose from.'],
            [
              'Service stopped',
              'It shows neither in the list nor in the request form; its old link opens the services page.'
            ]
          ]
        ),
        acceptance: both(
          [
            '«اطلب عرض سعر» من أي خدمة يفتح نموذج الطلب والخدمة مختارة فيه.',
            'لكل خدمة رابط خاص يُنسخ، ويفتح على تفاصيلها مباشرة.'
          ],
          [
            '«Request a quote» from any service opens the request form with that service chosen.',
            'Each service has a link of its own that can be copied and opens straight on its details.'
          ]
        )
      }),
      screen('projects', {
        name: both('أعمالنا ودراسات الحالة', 'Our work and case studies'),
        purpose: both(
          'تُثبت خبرة الشركة بأعمال حقيقية يمكن تصفيتها حسب النوع.',
          'Proves the company’s experience with real work that can be filtered by type.'
        ),
        sections: both(
          [
            'شبكة المشاريع: صورة، الاسم، النوع، المدينة، السنة',
            'تصفية بالنوع (سكني، تجاري، ضيافة…) وبالخدمة',
            'صفحة المشروع: معرض صور، التحدّي، الحل، النتيجة بأرقام',
            'الخدمات التي قُدّمت فيه، بروابط إليها',
            'رأي العميل إن أذن بنشره',
            '«اطلب مشروعًا مشابهًا» يفتح نموذج الطلب'
          ],
          [
            'The projects grid: picture, name, type, city, year',
            'Filters by type (homes, commercial, hospitality…) and by service',
            'A project page: a picture gallery, the challenge, the solution, the result in numbers',
            'The services given in it, with links to them',
            'The client’s words, if they allowed them to be shown',
            '«Ask for a similar project» opens the request form'
          ]
        ),
        states: both(
          [
            ['لا مشاريع في التصنيف', 'رسالة الفراغ مع «عرض الكل».'],
            ['تحميل الصور', 'مساحة بمقاس الصورة حتى تصل، لا قفز في الصفحة.']
          ],
          [
            ['No projects in the category', 'The empty message with «Show all».'],
            ['Pictures loading', 'A space the size of the picture until it arrives; the page does not jump.']
          ]
        ),
        acceptance: both(
          [
            'اختيار تصنيف يحدّث الشبكة دون إعادة تحميل الصفحة، والتصنيف المختار ظاهر عليه.',
            'لكل صورة نص بديل يصف المشروع، لا اسم الملف.'
          ],
          [
            'Picking a category updates the grid without reloading the page, and the chosen one shows as chosen.',
            'Every picture has alternative text that describes the project, not the file name.'
          ]
        )
      }),
      screen('about', {
        preview: 'site',
        name: both('من نحن', 'About us'),
        purpose: both(
          'تبني الثقة: من الشركة، ومن وراءها، وما الذي يُثبت أنها نظامية.',
          'Builds trust: who the company is, who is behind it, and what shows it is properly registered.'
        ),
        sections: both(
          [
            'قصة الشركة في فقرتين',
            'الرسالة والرؤية والقيم',
            'أرقام: سنوات الخبرة، المشاريع، الفريق، المدن',
            'فريق القيادة: الصورة، الاسم، الدور',
            'محطات من التأسيس إلى اليوم',
            'التراخيص والاعتمادات: السجل التجاري، الرقم الضريبي، العضويات المهنية، الشهادات'
          ],
          [
            'The company’s story in two paragraphs',
            'Mission, vision and values',
            'Numbers: years of practice, projects, team, cities',
            'The leadership team: photo, name, role',
            'Milestones from the founding to today',
            'Licences and accreditations: commercial registration, VAT number, professional memberships, certificates'
          ]
        ),
        states: both(
          [['بلا صورة', 'يظهر الحرف الأول من الاسم في دائرة بدل صورة العضو.']],
          [['No photo', 'The first letter of the name shows in a circle in place of the member’s photo.']]
        ),
        acceptance: both(
          [
            'رقم السجل التجاري والرقم الضريبي يظهران نصًا يمكن نسخه، لا صورة.',
            'الأرقام تُكتب بالأرقام المختارة في الهوية.'
          ],
          [
            'The commercial registration and VAT numbers show as text that can be copied, not as a picture.',
            'Numbers are written in the identity’s digits.'
          ]
        )
      }),
      screen('blog', {
        preview: 'site',
        name: both('الأخبار والمقالات', 'News and articles'),
        purpose: both(
          'تُظهر أن الشركة نشطة، وتجلب زوارًا من محركات البحث بمقالات مفيدة.',
          'Shows the company is active, and brings visitors from search engines with useful articles.'
        ),
        sections: both(
          [
            'قائمة المقالات: الغلاف، التصنيف، العنوان، الملخص، التاريخ، مدة القراءة',
            'بحث في المقالات وشرائح التصنيفات',
            'ترقيم الصفحات',
            'صفحة المقال: المسار، العنوان، الكاتب، المتن بعناوين، الوسوم',
            'المشاركة ونسخ الرابط',
            'مقالات ذات صلة ودعوة للتواصل في آخر المقال'
          ],
          [
            'The articles list: cover, category, title, summary, date, reading time',
            'Search in the articles and category chips',
            'Page numbers',
            'An article page: the path back, title, author, body with headings, tags',
            'Share and copy the link',
            'Related articles and a call to get in touch at the end'
          ]
        ),
        states: both(
          [
            ['لا نتائج', 'رسالة الفراغ مع «امسح البحث».'],
            ['لا مقالات بعد', 'يختفي رابط المدونة من الرأس حتى يُنشر أول مقال.']
          ],
          [
            ['No results', 'The empty message with «Clear the search».'],
            ['No articles yet', 'The blog link is left out of the header until the first article is published.']
          ]
        ),
        acceptance: both(
          [
            'البحث يحدّث القائمة أثناء الكتابة، ولا يفرّق بين الهمزات (أ، إ، ا).',
            'لكل مقال عنوان ووصف وصورة خاصة به تظهر حين يُشارك رابطه.'
          ],
          [
            'Search updates the list while typing, and ignores the hamza forms (أ، إ، ا).',
            'Each article has its own title, description and picture that show when its link is shared.'
          ]
        )
      }),
      screen('contact', {
        required: true,
        preview: 'site',
        name: both('تواصل معنا', 'Contact us'),
        purpose: both(
          'تسهّل على الزائر أن يراسل الشركة أو يتصل بها أو يزورها.',
          'Makes it easy for the visitor to write to, call or visit the company.'
        ),
        sections: both(
          [
            'النموذج: الاسم، البريد، الجوال (اختياري)، الموضوع، الرسالة',
            'بيانات التواصل: الهاتف، واتساب، البريد، ساعات العمل (الأحد إلى الخميس)',
            'العنوان الوطني والخريطة',
            'الفروع إن كانت الشركة في أكثر من مدينة',
            'أسئلة شائعة قبل المراسلة'
          ],
          [
            'The form: name, email, mobile (optional), subject, message',
            'Contact details: phone, WhatsApp, email, working hours (Sunday to Thursday)',
            'The national address and the map',
            'The branches, when the company is in more than one city',
            'Common questions before writing'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل، وينتقل التركيز إلى أول خطأ.'],
            ['جارٍ الإرسال', 'الزر مشغول والحقول مقفلة، ولا تُرسل الرسالة مرتين.'],
            ['أُرسلت', 'شكر باسم المرسل ومتى يصله الرد، مع «أرسل رسالة أخرى».']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            ['Sending', 'The key is busy and the fields are locked; the message is never sent twice.'],
            ['Sent', 'Thanks by the sender’s name and when the reply comes, with «Send another message».']
          ]
        ),
        acceptance: both(
          [
            'الجوال يُقبل بصيغة 05xxxxxxxx أو +9665xxxxxxxx، والهاتف والبريد روابط تتصل وتراسل بنقرة.',
            'إن فشل الإرسال يبقى ما كُتب كما هو، مع رسالة خطأ واضحة.'
          ],
          [
            'The mobile is accepted as 05xxxxxxxx or +9665xxxxxxxx; the phone and the email are links that call and write in one tap.',
            'If sending fails, what was typed stays as it was, with a clear error message.'
          ]
        )
      }),
      screen('quote', {
        preview: 'site',
        name: both('طلب عرض سعر', 'Quote request'),
        purpose: both(
          'يجمع ما تحتاجه الشركة لتسعير العمل، دون أن يُطيل على العميل.',
          'Gathers what the company needs to price the work, without wearing the client out.'
        ),
        sections: both(
          [
            'الخدمة (مختارة مسبقًا إن جاء الزائر من صفحة خدمة)',
            'نوع المشروع والمدينة والمساحة التقريبية',
            'الميزانية التقريبية بالريال (نطاقات) والموعد المطلوب',
            'الاسم والجوال والبريد، وطريقة التواصل المفضّلة (اتصال، واتساب، بريد)',
            'مرفقات: مخططات أو صور (PDF أو صورة، حتى 10 ميغابايت)',
            'الموافقة على سياسة الخصوصية، و«أرسل الطلب»'
          ],
          [
            'The service (already chosen when the visitor came from a service page)',
            'Project type, city and rough area',
            'A rough budget in SAR (ranges) and the wanted date',
            'Name, mobile and email, and the preferred way to be reached (call, WhatsApp, email)',
            'Attachments: drawings or pictures (PDF or an image, up to 10 MB)',
            'Agreeing to the privacy policy, and «Send the request»'
          ]
        ),
        states: both(
          [
            ['ملف غير مقبول', 'خطأ عند الملف يذكر النوع أو الحجم، وبقية الحقول باقية.'],
            ['جارٍ الإرسال', 'الزر مشغول، ولا يُرسل الطلب مرتين.'],
            ['أُرسل', 'رقم للطلب ومتى يتصل الفريق، ونسخة منه إلى البريد.']
          ],
          [
            ['File not accepted', 'An error at the file naming the type or the size; the other fields stay.'],
            ['Sending', 'The key is busy and the request is never sent twice.'],
            ['Sent', 'A request number and when the team will call, with a copy to the email.']
          ]
        ),
        acceptance: both(
          ['القادم من خدمة يجدها مختارة، ويستطيع تغييرها.', 'الضغط مرتين على «أرسل الطلب» يرسل طلبًا واحدًا برقم واحد.'],
          [
            'A visitor coming from a service finds it chosen, and can change it.',
            'Pressing «Send the request» twice sends one request with one number.'
          ]
        )
      }),
      screen('careers', {
        name: both('الوظائف', 'Careers'),
        purpose: both('تعرض الوظائف الشاغرة وتستقبل طلبات التقديم.', 'Shows the open jobs and takes applications.'),
        sections: both(
          [
            'لماذا تعمل معنا: سطران عن بيئة العمل',
            'الوظائف: المسمّى، المدينة، نوع الدوام',
            'صفحة الوظيفة: المهام، المتطلبات، «قدّم الآن»',
            'نموذج التقديم: الاسم، الجوال، البريد، السيرة الذاتية (PDF)، رابط لينكدإن (اختياري)'
          ],
          [
            'Why work with us: two lines on the workplace',
            'The jobs: title, city, kind of work hours',
            'A job page: tasks, requirements, «Apply now»',
            'The application form: name, mobile, email, CV (PDF), LinkedIn link (optional)'
          ]
        ),
        states: both(
          [
            ['لا وظائف', 'رسالة الفراغ مع «أرسل سيرتك» للتقديم العام.'],
            ['قُدّم الطلب', 'شكر، وما الخطوة التالية.']
          ],
          [
            ['No jobs', 'The empty message with «Send your CV» for a general application.'],
            ['Applied', 'Thanks, and what happens next.']
          ]
        ),
        acceptance: both(
          [
            'الوظيفة المغلقة لا تظهر في القائمة، ورابطها يقول إنها أُغلقت ويعرض الوظائف المفتوحة.',
            'لا يُرسل التقديم بلا سيرة ذاتية، والملف الأكبر من 5 ميغابايت يُرفض بخطأ واضح.'
          ],
          [
            'A closed job is not in the list; its link says it is closed and shows the open jobs.',
            'An application is never sent without a CV, and a file over 5 MB is refused with a clear error.'
          ]
        )
      }),
      screen('notFound', {
        preview: 'site',
        name: both('صفحة غير موجودة (404)', 'Page not found (404)'),
        purpose: both(
          'تعيد من وصل برابط قديم أو خاطئ إلى ما يبحث عنه بدل أن يغادر.',
          'Brings someone who came by an old or wrong link to what they want, instead of leaving.'
        ),
        sections: both(
          [
            'رسالة بسيطة: لم نجد هذه الصفحة، وربما تغيّر رابطها',
            'البحث في الموقع',
            '«العودة إلى الرئيسية»',
            'روابط الصفحات الأكثر زيارة'
          ],
          [
            'A plain message: we could not find this page; its link may have changed',
            'Search the site',
            '«Back to home»',
            'Links to the most visited pages'
          ]
        ),
        states: both(
          [['رابط قديم معروف', 'يُحوَّل مباشرة إلى الصفحة الجديدة، ولا تظهر هذه الصفحة.']],
          [['A known old link', 'It goes straight to the new page, and this page never shows.']]
        ),
        acceptance: both(
          ['الخادم يعيد الرمز 404 مع هذه الصفحة، لا 200.', 'الصفحة بالرأس والتذييل نفسيهما، وبلغة الزائر.'],
          [
            'The server answers 404 with this page, not 200.',
            'The page has the same header and footer, in the visitor’s language.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('دخول العملاء', 'Client sign-in'),
        purpose: both(
          'يدخل العميل إلى مساحته ليتابع مشروعه وملفاته، إن كانت بوابة العميل مفعّلة.',
          'The client signs in to their space to follow their project and files, when the client portal is on.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط)',
            'نسيت كلمة المرور',
            'لا تسجيل مفتوح: الشركة تنشئ حساب العميل وتدعوه برسالة',
            'بعد الدخول: مشاريع العميل، مرحلة كل مشروع، الملفات، الفواتير'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or a link)',
            'Forgot password',
            'No open sign-up: the company makes the client’s account and invites them by message',
            'After signing in: the client’s projects, each one’s stage, the files, the invoices'
          ]
        ),
        states: both(
          [
            ['خطأ', 'رسالة واحدة لا تكشف أيهما الخطأ: الحساب أم كلمة المرور.'],
            ['رمز التحقق', 'ستة مربعات، ولصق الرمز يملؤها، وإعادة الإرسال بعد عدّاد.']
          ],
          [
            ['Error', 'One message that does not say which was wrong: the account or the password.'],
            ['Code', 'Six boxes; pasting fills them; resend after a countdown.']
          ]
        ),
        acceptance: both(
          ['لا يرى العميل إلا مشاريعه وملفاته.', 'رابط الدعوة يعمل مرة واحدة، وينتهي بعد 7 أيام.'],
          ['A client sees only their own projects and files.', 'An invitation link works once, and ends after 7 days.']
        )
      }),
      screen('admin', {
        name: both('لوحة إدارة المحتوى', 'Content dashboard'),
        purpose: both(
          'يحدّث فريق الشركة الموقع ويتابع الطلبات دون مبرمج.',
          'The company’s team updates the site and follows up requests without a programmer.'
        ),
        sections: both(
          [
            'الرسائل وطلبات الأسعار: جدول بتصفية النوع والحالة (جديد، رُدّ عليه، مغلق)',
            'الخدمات: إضافة وتعديل وترتيب وإخفاء',
            'المشاريع: الصور والتصنيف والتفاصيل، ومميّز أو لا',
            'المقالات: مسودة ونشر وجدولة',
            'الوظائف والمتقدّمون',
            'بيانات الشركة: الهواتف، واتساب، العنوان، ساعات العمل، السجل التجاري والرقم الضريبي'
          ],
          [
            'Messages and quote requests: a table with type and status filters (new, replied, closed)',
            'Services: add, edit, order and hide',
            'Projects: pictures, category and details, and featured or not',
            'Articles: draft, publish and schedule',
            'Jobs and applicants',
            'Company details: phones, WhatsApp, address, working hours, commercial registration and VAT numbers'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس من الفريق لا يرى اللوحة ولا رابطها.'],
            ['حفظ', 'رسالة نجاح قصيرة، وخطأ عند الحقل إن فشل.'],
            ['طلبات جديدة', 'عدد الطلبات الجديدة على رابط «الطلبات».']
          ],
          [
            ['No access', 'Anyone outside the team sees neither the dashboard nor its link.'],
            ['Saving', 'A short success message, or an error at the field.'],
            ['New requests', 'The number of new requests on the «Requests» link.']
          ]
        ),
        acceptance: both(
          [
            'تعديل رقم الهاتف أو ساعات العمل في اللوحة يظهر في كل صفحات الموقع.',
            'لكل نص نسخة عربية وإنجليزية، والناقص منهما ظاهر قبل النشر.'
          ],
          [
            'Changing the phone number or the working hours in the dashboard shows on every page of the site.',
            'Every text has an Arabic and an English version, and a missing one shows before publishing.'
          ]
        )
      })
    ],
    features: [
      [
        'whatsapp',
        true,
        both('زر واتساب', 'WhatsApp key'),
        both(
          'زر ثابت في كل الصفحات يفتح محادثة مع رقم الشركة برسالة جاهزة تذكر الصفحة أو الخدمة، ولا يغطي زر الإرسال في النماذج.',
          'A fixed key on every page opens a chat with the company’s number and a ready message naming the page or the service; it never covers a form’s send key.'
        )
      ],
      [
        'siteSearch',
        true,
        both('البحث في الموقع', 'Site search'),
        both(
          'بحث في الصفحات والخدمات والمشاريع والمقالات، بنتائج مجمّعة حسب النوع.',
          'Search over pages, services, projects and articles, with the results grouped by kind.'
        )
      ],
      [
        'map',
        true,
        both('الخريطة والاتجاهات', 'Map and directions'),
        both(
          'خريطة لموقع المكتب وكل فرع، وزر «الاتجاهات» يفتح تطبيق الخرائط في الجوال، والعنوان الوطني مكتوب نصًا.',
          'A map of the office and each branch, a «Directions» key that opens the phone’s maps app, and the national address written as text.'
        )
      ],
      [
        'licences',
        true,
        both('السجل التجاري والتراخيص', 'Registration and licences'),
        both(
          'رقم السجل التجاري والرقم الضريبي في التذييل، والتراخيص والعضويات المهنية في «من نحن»، نصوصًا يمكن نسخها.',
          'The commercial registration and VAT numbers in the footer, and the licences and professional memberships in «About us», as text that can be copied.'
        )
      ],
      [
        'languages',
        true,
        both('العربية والإنجليزية', 'Arabic and English'),
        both(
          'لكل صفحة نسختها في اللغتين، ومفتاح اللغة يفتح النسخة نفسها لا الرئيسية.',
          'Every page has a version in both languages, and the language key opens the same page, not home.'
        )
      ],
      [
        'privacy',
        true,
        both('الخصوصية وملفات الارتباط', 'Privacy and cookies'),
        both(
          'صفحة سياسة خصوصية وفق نظام حماية البيانات الشخصية، وشريط ملفات الارتباط بزر «رفض» بوضوح «قبول»، وكل نموذج يذكر لماذا تُجمع بياناته.',
          'A privacy policy page under the Personal Data Protection Law, a cookie bar whose «Decline» is as clear as «Accept», and every form says why its data is collected.'
        )
      ],
      [
        'newsletter',
        true,
        both('النشرة البريدية', 'Newsletter'),
        both(
          'حقل بريد في التذييل، ورسالة تأكيد قبل الإضافة، ورابط إلغاء في كل نشرة.',
          'An email field in the footer, a confirmation message before adding, and an unsubscribe link in every issue.'
        )
      ],
      [
        'consultBooking',
        false,
        both('حجز موعد استشارة', 'Consultation booking'),
        both(
          'يختار الزائر يومًا ووقتًا من المواعيد المتاحة (الأحد إلى الخميس)، حضوريًا أو بمكالمة فيديو، ويصله تأكيد وتذكير قبل يوم.',
          'The visitor picks a day and a time from the open slots (Sunday to Thursday), in person or by video call, and gets a confirmation and a reminder a day before.'
        )
      ],
      [
        'clientPortal',
        false,
        both('بوابة العميل', 'Client portal'),
        both(
          'يدخل العميل ليرى مرحلة مشروعه وملفاته وفواتيره، والحساب بدعوة من الشركة فقط.',
          'The client signs in to see their project’s stage, files and invoices; accounts come only by the company’s invitation.'
        )
      ]
    ],
    data: [
      [
        'services',
        null,
        both('الخدمات', 'Services'),
        both(
          'الاسم بالعربية والإنجليزية، سطر قصير، الوصف، ما تشمله (نقاط)، الصورة، الترتيب، ظاهرة أو موقوفة',
          'Name in Arabic and English, a short line, description, what it includes (points), picture, order, shown or stopped'
        )
      ],
      [
        'projects',
        null,
        both('المشاريع', 'Projects'),
        both(
          'الاسم، النوع، المدينة، السنة، العميل (بإذنه)، الصور مع نصها البديل، التحدّي، الحل، النتيجة، الخدمات المقدّمة، رأي العميل، مميّز أو لا',
          'Name, type, city, year, client (with their consent), pictures with their alternative text, challenge, solution, result, services given, the client’s words, featured or not'
        )
      ],
      [
        'posts',
        null,
        both('المقالات', 'Articles'),
        both(
          'العنوان، الملخص، المتن، الغلاف، التصنيف، الكاتب، تاريخ النشر، مدة القراءة، الوسوم، مسودة أو منشور أو مجدول',
          'Title, summary, body, cover, category, author, publish date, reading time, tags, draft, published or scheduled'
        )
      ],
      [
        'requests',
        null,
        both('الرسائل وطلبات الأسعار', 'Messages and quote requests'),
        both(
          'النوع (رسالة أو طلب سعر)، الرقم، الاسم، الجوال، البريد، الخدمة، نوع المشروع، المدينة، المساحة، نطاق الميزانية، الموعد، طريقة التواصل المفضّلة، المرفقات، الرسالة، الموافقة على الخصوصية، الصفحة التي جاء منها، الحالة (جديد، رُدّ عليه، مغلق)، المسؤول، التواريخ',
          'Kind (message or quote), number, name, mobile, email, service, project type, city, area, budget range, wanted date, preferred way to be reached, attachments, message, privacy consent, the page it came from, status (new, replied, closed), owner, dates'
        )
      ],
      [
        'jobs',
        null,
        both('الوظائف والمتقدمون', 'Jobs and applicants'),
        both(
          'الوظيفة: المسمّى، المدينة، نوع الدوام، المهام، المتطلبات، مفتوحة أو مغلقة؛ التقديم: الوظيفة، الاسم، الجوال، البريد، ملف السيرة، لينكدإن، التاريخ، الحالة',
          'Job: title, city, kind of hours, tasks, requirements, open or closed; application: job, name, mobile, email, CV file, LinkedIn, date, status'
        )
      ],
      [
        'subscribers',
        'newsletter',
        both('مشتركو النشرة', 'Newsletter subscribers'),
        both(
          'البريد، اللغة، مؤكَّد أو لا، تاريخ الاشتراك، تاريخ الإلغاء',
          'Email, language, confirmed or not, subscription date, unsubscribe date'
        )
      ],
      [
        'company',
        null,
        both('بيانات الشركة', 'Company details'),
        both(
          'الاسم بالعربية والإنجليزية، رقم السجل التجاري، الرقم الضريبي، التراخيص، العنوان الوطني، الفروع (المدينة، العنوان، موقع الخريطة، الهاتف)، الجوال ورقم واتساب، البريد، ساعات العمل، حسابات التواصل، فريق القيادة (الاسم، الدور، الصورة)',
          'Name in Arabic and English, commercial registration number, VAT number, licences, national address, branches (city, address, map location, phone), mobile and WhatsApp number, email, working hours, social accounts, leadership team (name, role, photo)'
        )
      ]
    ],
    nav: both(
      [
        'الرأس في كل الصفحات: الشعار (إلى الرئيسية)، من نحن، خدماتنا، أعمالنا، المدونة، تواصل معنا، البحث، اللغة، وزر «اطلب عرض سعر» بارز.',
        'المسار الرئيسي: الرئيسية ← الخدمة ← طلب عرض السعر ← رقم الطلب؛ وكل صفحة توصل إلى «تواصل معنا» في نقرة.',
        'التذييل: روابط الشركة والمحتوى والوظائف وسياسة الخصوصية، والسجل التجاري والرقم الضريبي، والتواصل الاجتماعي، والنشرة.',
        'على الجوال تُطوى الصفحات في قائمة، ويبقى زرّا الاتصال وواتساب في متناول الإبهام.',
        'لوحة الإدارة منفصلة عن صفحات الموقع، ولا تظهر إلا لفريق الشركة.'
      ],
      [
        'The header on every page: logo (to home), about, services, our work, blog, contact, search, language, and a prominent «Request a quote» key.',
        'The main path: home → a service → quote request → the request number; every page reaches «Contact us» in one tap.',
        'The footer: company, content, careers and privacy links, the commercial registration and VAT numbers, social accounts and the newsletter.',
        'On a phone the pages fold into a menu, and the call and WhatsApp keys stay within thumb reach.',
        'The dashboard is apart from the site’s pages and shows only to the company’s team.'
      ]
    ),
    copy: [
      [
        'sent',
        null,
        both(
          'وصلتنا رسالتك يا {name}. نرد عليك خلال يوم عمل.',
          'We got your message, {name}. We reply within one working day.'
        )
      ],
      [
        'quoteSent',
        null,
        both(
          'وصل طلبك رقم {n}. يتصل بك فريقنا خلال يومَي عمل.',
          'Request {n} received. Our team will contact you within two working days.'
        )
      ],
      ['required', null, both('هذا الحقل مطلوب.', 'This field is required.')],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      ['email', null, both('اكتب بريدًا صحيحًا، مثل name@example.com.', 'Enter a valid email, like name@example.com.')],
      [
        'badFile',
        null,
        both(
          'الملف يجب أن يكون PDF أو صورة، وحجمه حتى 10 ميغابايت.',
          'The file must be a PDF or an image, up to 10 MB.'
        )
      ],
      [
        'sendFailed',
        null,
        both(
          'تعذّر الإرسال الآن. ما كتبته باقٍ؛ جرّب بعد قليل أو اتصل بنا على {phone}.',
          'Sending failed. What you typed is kept; try again shortly or call us on {phone}.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ],
      [
        'noProjects',
        null,
        both('لا مشاريع في هذا التصنيف بعد. اعرض كل المشاريع.', 'No projects in this category yet. Show all projects.')
      ],
      [
        'noPosts',
        null,
        both('لا مقالات تطابق بحثك. امسح البحث لترى الكل.', 'No articles match your search. Clear it to see them all.')
      ],
      [
        'noJobs',
        null,
        both(
          'لا وظائف شاغرة الآن. أرسل سيرتك ونتواصل معك حين تتوفر فرصة.',
          'No open jobs right now. Send your CV and we will reach you when one opens.'
        )
      ],
      [
        'applied',
        null,
        both(
          'وصل طلب تقديمك يا {name}. نتواصل معك إن ناسب ملفك الوظيفة.',
          'We got your application, {name}. We will reach you if your profile fits the job.'
        )
      ],
      [
        'notFound',
        null,
        both('لم نجد هذه الصفحة. ربما تغيّر رابطها.', 'We could not find this page. Its link may have changed.')
      ],
      [
        'emptySearch',
        'siteSearch',
        both(
          'لا نتائج لـ «{q}». جرّب كلمة أخرى أو تصفّح الخدمات.',
          'No results for «{q}». Try another word or browse the services.'
        )
      ],
      [
        'whatsappText',
        'whatsapp',
        both('مرحبًا، أريد الاستفسار عن {service}.', 'Hello, I would like to ask about {service}.')
      ],
      [
        'subscribed',
        'newsletter',
        both('شكرًا! أرسلنا رسالة تأكيد إلى {email}.', 'Thank you! We sent a confirmation message to {email}.')
      ],
      [
        'cookies',
        'privacy',
        both(
          'نستخدم ملفات ارتباط ضرورية لعمل الموقع، وأخرى لقياس الزيارات إن وافقت.',
          'We use cookies the site needs to work, and others to count visits if you agree.'
        )
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      oneKey: [
        [
          'home s1',
          'with two keys: «Ask for a consultation» and «See our work»',
          'with one key: «Ask for a consultation»'
        ]
      ],
      left: {
        projects: [
          ['nav 0', ', our work', ''],
          ['home s1', '«See our work»', '«Our services»']
        ],
        about: [['nav 0', ', about', '']],
        blog: [['nav 0', ', blog', ''], ['home s5'], ['home t1'], ['copy noPosts']],
        'quote+careers': [['user 3', 'messages, quote requests and applicants', 'messages']],
        quote: [
          ['summary', ' or ask for a quote, and', ', and'],
          ['user 0', ' or asks for a quote without', ' without'],
          ['user 3', 'messages, quote requests and applicants', 'messages and applicants'],
          [
            'nav 0',
            ', contact, search, language, and a prominent «Request a quote» key',
            ', search, language, and a prominent «Contact us» key'
          ],
          ['nav 1', 'a service → quote request → the request number', 'a service → contact us → the message is sent'],
          ['home s0', '«Request a quote»', '«Contact us»'],
          ['services s5', '«Request a quote»', '«Contact us»'],
          [
            'services a0',
            '«Request a quote» from any service opens the request form with that service chosen',
            '«Contact us» from any service opens the contact form with that service as its subject'
          ],
          ['services t1', 'request form', 'contact form'],
          ['projects s5', 'request form', 'contact form'],
          ['copy quoteSent']
        ],
        careers: [
          ['nav 2', ', content, careers and privacy links', ', content and privacy links'],
          ['user 2'],
          ['user 3', 'messages, quote requests and applicants', 'messages and quote requests'],
          ['copy noJobs'],
          ['copy applied']
        ],
        notFound: [['copy notFound']],
        admin: [['nav 4']]
      }
    }
  };
});

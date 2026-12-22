/*
 * Courses and learning (catalog plan, phase 2, batch 1, 2026-12-07): a platform that sells online courses and
 * teaches them (a website, or a web app the students learn in). Its users, screens, features, data, navigation and
 * ready texts; js/core/blueprints.js holds its name and project types and loads this file when it is chosen.
 * Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'courses',
    summary: both(
      'منصة تعرض دورات مسجّلة وتبيعها: يتصفّحها الزائر، ويسجّل فيها الطالب ويتعلّم ويختبر وينال شهادته، ويبنيها المدرّب، ويديرها المدير.',
      'A platform that shows and sells recorded courses: visitors browse, students enrol, learn, take quizzes and earn a certificate, instructors build the courses, and the admin runs it.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يتصفّح الدورات ويشاهد المعاينات المجانية دون حساب.',
          'Browses the courses and watches the free previews without an account.'
        )
      ],
      [
        'student',
        both('طالب', 'Student'),
        both(
          'يسجّل في الدورات ويتعلّم ويتابع تقدّمه ويحصل على شهاداته.',
          'Enrols in courses, learns, follows their progress and gets their certificates.'
        )
      ],
      [
        'instructor',
        both('مدرّب', 'Instructor'),
        both(
          'يبني دوراته ودروسها واختباراتها، ويجيب طلابه ويرى أرباحه.',
          'Builds their courses, lessons and quizzes, answers their students and sees their earnings.'
        )
      ],
      [
        'admin',
        both('مدير', 'Admin'),
        both(
          'يراجع الدورات قبل نشرها، ويدير المستخدمين والمدفوعات والاسترداد.',
          'Reviews courses before they go live, and manages users, payments and refunds.'
        )
      ]
    ],
    screens: [
      screen('catalog', {
        required: true,
        name: both('دليل الدورات', 'Course catalog'),
        purpose: both(
          'يجد فيه الزائر الدورة المناسبة بالموضوع والمستوى والسعر.',
          'Where the visitor finds the right course by topic, level and price.'
        ),
        sections: both(
          [
            'الرأس: الشعار، التصنيفات، البحث، «تعلّمي»، الحساب',
            'حقل بحث مع اقتراحات أثناء الكتابة',
            'التصفية: التصنيف، المستوى، اللغة، المدة، مجانية أو مدفوعة، التقييم',
            'الترتيب: الأكثر تسجيلًا، الأحدث، الأعلى تقييمًا، الأقل سعرًا',
            'بطاقات الدورات: الغلاف، العنوان، المدرّب، التقييم وعدده، المدة، المستوى، السعر والسعر قبل الخصم',
            '«عرض المزيد» بدل ترقيم الصفحات'
          ],
          [
            'Header: logo, categories, search, «My learning», account',
            'A search field with suggestions while typing',
            'Filters: category, level, language, length, free or paid, rating',
            'Sort: most enrolled, newest, top rated, lowest price',
            'Course cards: cover, title, instructor, rating and count, length, level, price and price before discount',
            '«Load more» instead of page numbers'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['لا نتائج', 'رسالة الفراغ مع زر «مسح التصفية».']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            ['No results', 'The empty message with a «Clear filters» key.']
          ]
        ),
        acceptance: both(
          [
            'تغيير أي تصفية يحدّث القائمة والعدد فورًا دون إعادة تحميل الصفحة.',
            'الدورة المجانية تُكتب «مجانية» لا «0 ر.س»، والبحث لا يفرّق بين الهمزات (أ، إ، ا).'
          ],
          [
            'Changing any filter updates the list and the count at once, without reloading the page.',
            'A free course reads «Free», never «0 SAR», and search ignores the hamza forms (أ، إ، ا).'
          ]
        )
      }),
      screen('courseDetail', {
        required: true,
        preview: 'course',
        name: both('صفحة الدورة', 'Course page'),
        purpose: both(
          'تشرح الدورة بصدق وتقنع بالتسجيل، وتجعل «سجّل الآن» واضحًا في كل مكان.',
          'Explains the course honestly, makes the case to enrol, and keeps «Enroll now» in reach everywhere.'
        ),
        sections: both(
          [
            'الأول: العنوان، سطر تعريف، التقييم، عدد الطلاب، المدرّب، المستوى والمدة واللغة والشهادة',
            'مقدمة الدورة بالفيديو وبطاقة السعر: السعر والسعر قبل الخصم، ما تشمله، «سجّل الآن»، ضمان الاسترداد',
            'ما ستتعلمه، ولمن هذه الدورة، وما تحتاجه',
            'المنهج: وحدات تُفتح وتُغلق، ولكل درس مدته ونوعه، والمعاينات المجانية تعمل، والمجموع من الدروس نفسها',
            'المدرّب: نبذة وأرقامه',
            'آراء الطلاب مع توزيع النجوم الذي يصفّيها',
            'الأسعار: فرد، وفريق بعدد مقاعد يحسب المجموع',
            'الأسئلة الشائعة، ودعوة أخيرة، وشريط «سجّل الآن» يظهر أسفل الشاشة بعد تجاوز الأول'
          ],
          [
            'First screen: title, a one-line lead, rating, students, instructor, level, length, language and certificate',
            'The course trailer and the price card: price and price before discount, what it includes, «Enroll now», money-back guarantee',
            'What you will learn, who it is for, and what you need',
            'Curriculum: modules that open and close, each lesson with its length and type, free previews that play, totals added up from the lessons',
            'The instructor: a short bio and their numbers',
            'Student reviews, with a star breakdown that filters them',
            'Prices: individual, and team with a seat count that recalculates the total',
            'Questions, a closing call, and an «Enroll now» bar that slides in at the bottom once the first screen has scrolled away'
          ]
        ),
        states: both(
          [
            ['انتهى العرض', 'يختفي العدّاد ويعود السعر الكامل في كل مكان معًا.'],
            ['مسجّل', '«سجّل الآن» يصبح «تابع التعلّم» في كل مكان، ولا يظهر زر شراء.'],
            ['درس مقفل', 'رمز قفل ونص «يُفتح بعد التسجيل»، لا رابط معطّل بلا شرح.']
          ],
          [
            ['Offer ended', 'The countdown goes away and the full price returns everywhere at once.'],
            ['Enrolled', '«Enroll now» becomes «Continue learning» everywhere, and no buy key shows.'],
            ['Locked lesson', 'A lock and «Unlocks after enrolling», never a dead link without a reason.']
          ]
        ),
        acceptance: both(
          [
            'عدد الدروس والساعات في رأس المنهج يساوي مجموع الدروس المعروضة تحته.',
            'على جوال بعرض 375 لا تمرير أفقي، وروابط الأقسام في درج جانبي.'
          ],
          [
            'The lesson and hour totals at the top of the curriculum equal the sum of the lessons listed under it.',
            'On a 375 px phone nothing scrolls sideways, and the section links sit in a side drawer.'
          ]
        )
      }),
      screen('enroll', {
        required: true,
        preview: 'course',
        name: both('التسجيل والدفع', 'Enrolment and payment'),
        purpose: both(
          'يأخذ البيانات والدفع بأقل خطوات، ثم يوصل الطالب إلى أول درس مباشرة.',
          'Takes the details and the payment in the fewest steps, then takes the student straight to the first lesson.'
        ),
        sections: both(
          [
            'مؤشر الخطوات: بياناتك، الدفع، تم',
            'البيانات: الاسم كما يُكتب في الشهادة، البريد، الجوال، اسم الجهة للفرق، الموافقة على الشروط',
            'الدفع: مدى وفيزا وماستركارد، Apple Pay، STC Pay، أو تحويل بنكي',
            'الملخص: الدورة، المقاعد، السعر قبل الخصم، الخصم، الضريبة 15% مشمولة، الإجمالي بالريال',
            'تم: ترحيب باسم الطالب، رقم الطلب، الفاتورة الضريبية المبسطة، و«ابدأ الدرس الأول»',
            'الدورة المجانية: لا خطوة دفع، والتسجيل بنقرة بعد الدخول'
          ],
          [
            'A steps indicator: your details, payment, done',
            'Details: the name as it goes on the certificate, email, mobile, organisation for teams, accepting the terms',
            'Payment: mada, Visa and Mastercard, Apple Pay, STC Pay, or a bank transfer',
            'Summary: course, seats, price before discount, discount, 15% VAT included, total in SAR',
            'Done: a welcome by the student’s name, the order number, the simplified tax invoice, and «Start the first lesson»',
            'A free course: no payment step, enrolment in one tap after signing in'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل وينتقل التركيز إلى أول خطأ.'],
            ['جارٍ الدفع', 'الزر مشغول ولا يُرسل الدفع مرتين.'],
            ['رُفض الدفع', 'رسالة واضحة، وما كُتب باقٍ لإعادة المحاولة.']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            ['Paying', 'The key is busy and the payment is never sent twice.'],
            ['Payment declined', 'A clear message; what was typed stays for another try.']
          ]
        ),
        acceptance: both(
          [
            'الضغط مرتين على «ادفع» ينشئ تسجيلًا واحدًا ودفعة واحدة، ورقم الجوال يُقبل بصيغة 05xxxxxxxx أو +9665xxxxxxxx.',
            'الفاتورة تذكر الرقم الضريبي للمنصة وضريبة 15% ورمز QR، وتبقى في الحساب.'
          ],
          [
            'Pressing «Pay» twice makes one enrolment and one charge, and the mobile is accepted as 05xxxxxxxx or +9665xxxxxxxx.',
            'The invoice names the platform’s VAT number, the 15% VAT and a QR mark, and stays in the account.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل الطالب أو ينشئ حسابًا دون أن يضيع ما كان يفعله.',
          'The student signs in or signs up without losing what they were doing.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط)',
            'إنشاء حساب: الاسم والجوال أو البريد',
            'نسيت كلمة المرور',
            'الدخول بـ Google أو Apple إن اختيرت'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or a link)',
            'Sign up: name and mobile or email',
            'Forgot password',
            'Google or Apple if chosen'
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
          [
            'بعد الدخول يعود الطالب إلى الدورة أو خطوة التسجيل التي كان فيها.',
            'من نسي كلمة المرور يصله رابط أو رمز دون أن يُكشف إن كان الحساب موجودًا.'
          ],
          [
            'After signing in the student returns to the course or the enrolment step they were on.',
            'A forgotten password sends a link or a code without revealing whether the account exists.'
          ]
        )
      }),
      screen('myLearning', {
        required: true,
        name: both('تعلّمي', 'My learning'),
        purpose: both(
          'يعود منه الطالب إلى درسه في نقرة، ويرى أين وصل في كل دورة.',
          'Gets the student back to their lesson in one tap, and shows how far they are in each course.'
        ),
        sections: both(
          [
            '«تابع من حيث توقفت»: آخر درس والوقت الذي توقف عنده',
            'بطاقات دوراته: الغلاف، العنوان، شريط التقدّم والنسبة، الدرس التالي',
            'تبويبات: قيد التعلّم، مكتملة',
            'شهاداته مع التنزيل',
            'إعلانات المدرّبين'
          ],
          [
            '«Continue where you left off»: the last lesson and the time it stopped at',
            'Their course cards: cover, title, progress bar and percent, next lesson',
            'Tabs: in progress, completed',
            'Their certificates, with download',
            'Announcements from the instructors'
          ]
        ),
        states: both(
          [
            ['لا دورات', 'رسالة الفراغ مع «تصفّح الدورات».'],
            ['تحميل', 'هياكل بمقاس البطاقات.']
          ],
          [
            ['No courses', 'The empty message with «Browse courses».'],
            ['Loading', 'Skeletons the size of the cards.']
          ]
        ),
        acceptance: both(
          [
            '«تابع» يفتح الدرس نفسه ويبدأ من الثانية التي توقف عندها (بفارق 5 ثوانٍ على الأكثر).',
            'نسبة التقدّم = الدروس المنتهية ÷ كل الدروس، والرقم نفسه في البطاقة وفي المشغّل.'
          ],
          [
            '«Continue» opens that same lesson at the second it stopped at (5 seconds off at most).',
            'Progress = lessons done ÷ all lessons, and the same number shows on the card and in the player.'
          ]
        )
      }),
      screen('lesson', {
        required: true,
        preview: 'course',
        name: both('مشغّل الدرس', 'Lesson player'),
        purpose: both(
          'يتعلّم فيه الطالب درسًا بعد درس دون أن يضيع مكانه.',
          'Where the student learns lesson after lesson without losing their place.'
        ),
        sections: both(
          [
            'المشغّل: تشغيل وإيقاف، شريط التقدّم، الوقت، السرعة، كتم الصوت، الترجمة، ملء الشاشة',
            'عنوان الدرس و«الدرس {n} من {m}»',
            'محتوى الدورة بجانبه (في درج على الجوال): علامة المنتهي، والقفل على ما لم يُفتح',
            '«تم الدرس» و«الدرس التالي»',
            'تبويبات: نظرة عامة، ملفات للتحميل، الأسئلة، ملاحظاتي'
          ],
          [
            'The player: play and pause, a seek bar, the time, speed, mute, subtitles, full screen',
            'The lesson title and «Lesson {n} of {m}»',
            'The course content beside it (in a drawer on a phone): a mark on what is done, a lock on what is not open',
            '«Lesson done» and «Next lesson»',
            'Tabs: overview, files to download, questions, my notes'
          ]
        ),
        states: both(
          [
            ['غير مسجّل', 'المعاينة المجانية تعمل، وبعدها دعوة «سجّل الآن» بدل الدرس التالي.'],
            ['تعذّر التشغيل', 'رسالة مع «أعد المحاولة»، ويبقى الموضع الذي توقف عنده.'],
            ['دون اتصال', 'التقدّم يُحفظ في الجهاز ويُرسل حين يعود الاتصال.']
          ],
          [
            ['Not enrolled', 'A free preview plays, then an «Enroll now» call instead of the next lesson.'],
            ['Cannot play', 'A message with «Try again»; the position it stopped at is kept.'],
            ['Offline', 'Progress is kept on the device and sent when the connection is back.']
          ]
        ),
        acceptance: both(
          [
            'المسافة تشغّل وتوقف، والسهمان يقدّمان ويؤخّران 5 ثوانٍ، والتركيز ظاهر على كل مفتاح.',
            'يُعلَّم درس الفيديو منتهيًا عند مشاهدة 90% منه أو بزر «تم الدرس»، ويمكن التراجع عن الزر.'
          ],
          [
            'Space plays and pauses, the arrows seek 5 seconds, and the focus shows on every key.',
            'A video lesson is marked done at 90% watched or by the «Lesson done» key, and the key can be undone.'
          ]
        )
      }),
      screen('quiz', {
        name: both('الاختبار', 'Quiz'),
        purpose: both(
          'يتأكد الطالب أنه فهم الوحدة، ويرى أخطاءه مع شرحها.',
          'The student checks they understood the module, and sees their mistakes explained.'
        ),
        sections: both(
          [
            '«السؤال {n} من {m}» وشريط تقدّم',
            'الخيارات: اختيار واحد أو أكثر، تعمل بلوحة المفاتيح',
            '«السابق» و«التالي»، وعدّاد الوقت إن حدّده المدرّب',
            '«سلّم الإجابات» مع تنبيه بعدد الأسئلة غير المجابة',
            'النتيجة: الدرجة، درجة النجاح، مراجعة كل سؤال مع الشرح',
            '«أعد المحاولة» و«تابع الدورة»'
          ],
          [
            '«Question {n} of {m}» and a progress bar',
            'Choices: one or several, usable from the keyboard',
            '«Back» and «Next», and a timer if the instructor set one',
            '«Submit» with a warning that counts the unanswered questions',
            'The result: the score, the pass mark, a review of each question with its explanation',
            '«Try again» and «Back to the course»'
          ]
        ),
        states: both(
          [
            ['أسئلة دون إجابة', 'التسليم يذكر عددها ويقدّم الرجوع إليها.'],
            ['لم ينجح', 'الدرجة ودرجة النجاح و«أعد المحاولة»، دون لون أحمر وحده.'],
            ['انتهى الوقت', 'تُسلَّم الإجابات تلقائيًا ويظهر ذلك في النتيجة.']
          ],
          [
            ['Unanswered questions', 'Submitting says how many and offers to go back to them.'],
            ['Not passed', 'The score, the pass mark and «Try again», never red alone.'],
            ['Time is up', 'The answers are submitted on their own, and the result says so.']
          ]
        ),
        acceptance: both(
          [
            'الإجابات قبل التسليم تبقى بعد إعادة تحميل الصفحة.',
            'الاختبار الناجح يُحسب في التقدّم وفي شروط الشهادة، وأعلى درجة هي التي تُعتمد.'
          ],
          [
            'Answers given before submitting survive a page reload.',
            'A passed quiz counts toward progress and the certificate, and the best score is the one kept.'
          ]
        )
      }),
      screen('certificate', {
        name: both('الشهادة والتحقق منها', 'Certificate and verification'),
        purpose: both(
          'يحصل الطالب على شهادة باسمه، ويتأكد أي أحد أنها صحيحة.',
          'The student gets a certificate in their name, and anyone can check that it is real.'
        ),
        sections: both(
          [
            'الشهادة: اسم الطالب، الدورة، المدرّب، عدد الساعات، التاريخ، رقم الشهادة، رمز QR',
            'تعديل الاسم مرة واحدة قبل الإصدار، مع معاينة',
            '«نزّل PDF» و«شارك في LinkedIn»',
            'صفحة تحقق عامة: برقم الشهادة أو من رمز QR'
          ],
          [
            'The certificate: student’s name, course, instructor, hours, date, certificate number, QR mark',
            'Editing the name once before it is issued, with a preview',
            '«Download PDF» and «Share on LinkedIn»',
            'A public verification page: by certificate number or from the QR mark'
          ]
        ),
        states: both(
          [
            ['لم تكتمل بعد', 'ما بقي للحصول عليها: الدروس والاختبارات، مع رابط لكل منها.'],
            ['رقم غير موجود', 'صفحة التحقق تقول ذلك بوضوح دون مسح ما كُتب.']
          ],
          [
            ['Not yet', 'What is left to earn it: lessons and quizzes, each with a link.'],
            ['Unknown number', 'The verification page says so plainly, keeping what was typed.']
          ]
        ),
        acceptance: both(
          [
            'رمز QR يفتح صفحة التحقق لهذه الشهادة نفسها.',
            'الاسم العربي يظهر في PDF من اليمين إلى اليسار بحروف متصلة غير مقطّعة.'
          ],
          [
            'The QR mark opens the verification page of that very certificate.',
            'An Arabic name prints in the PDF right to left with its letters joined, never broken apart.'
          ]
        )
      }),
      screen('instructor', {
        name: both('استوديو المدرّب', 'Instructor studio'),
        purpose: both(
          'يبني المدرّب دورته ويتابع طلابه وأرباحه من مكان واحد.',
          'The instructor builds their course and follows their students and earnings from one place.'
        ),
        sections: both(
          [
            'دوراتي بحالتها: مسودة، قيد المراجعة، منشورة',
            'بناء المنهج: وحدات ودروس تُرتَّب بالسحب أو بالأسهم، رفع الفيديو، تحديد المعاينة المجانية',
            'صفحة الدورة: العنوان، سطر التعريف، ما ستتعلمه، السعر، الغلاف، المقدمة',
            'بناء الاختبار: الأسئلة والخيارات والإجابة الصحيحة والشرح ودرجة النجاح',
            'الطلاب وتقدّمهم، والأسئلة التي تنتظر جوابًا',
            'الأرباح شهرًا بشهر'
          ],
          [
            'My courses with their status: draft, in review, published',
            'Curriculum builder: modules and lessons ordered by dragging or the arrow keys, video upload, marking free previews',
            'The course page: title, lead, what you will learn, price, cover, trailer',
            'Quiz builder: questions, choices, right answer, explanation and pass mark',
            'Students and their progress, and questions waiting for an answer',
            'Earnings month by month'
          ]
        ),
        states: both(
          [
            ['يُرفع الفيديو', 'شريط تقدّم للرفع ثم للمعالجة، ويمكن متابعة التعديل أثناءه.'],
            ['تغييرات لم تُحفظ', 'تنبيه قبل مغادرة الصفحة.'],
            ['لا طلاب', 'رسالة الفراغ مع شرح كيف تُنشر الدورة.']
          ],
          [
            ['Video uploading', 'A progress bar for the upload then the processing; editing goes on meanwhile.'],
            ['Unsaved changes', 'A warning before leaving the page.'],
            ['No students', 'The empty message, explaining how a course gets published.']
          ]
        ),
        acceptance: both(
          [
            'لا تُرسل الدورة للمراجعة وفيها درس فيديو لم تكتمل معالجته.',
            'ترتيب الدروس بعد الحفظ هو نفسه في صفحة الدورة وفي المشغّل.'
          ],
          [
            'A course cannot be sent for review while one of its videos is still processing.',
            'The lesson order after saving is the same on the course page and in the player.'
          ]
        )
      }),
      screen('admin', {
        name: both('لوحة الإدارة', 'Admin dashboard'),
        purpose: both(
          'يدير المدير المنصة من مكان واحد، بعيدًا عن صفحات الطلاب.',
          'The admin runs the platform from one place, apart from the students’ pages.'
        ),
        sections: both(
          [
            'أرقام اليوم: التسجيلات، المبيعات، طلبات الاسترداد',
            'دورات تنتظر المراجعة: «انشر» أو «أعدها للمدرّب» مع ملاحظة',
            'المستخدمون وأدوارهم: طالب، مدرّب، مدير',
            'المدفوعات والفواتير والاسترداد',
            'المراجعات المبلّغ عنها إن كانت التقييمات مفعّلة'
          ],
          [
            'Today’s numbers: enrolments, sales, refund requests',
            'Courses waiting for review: «Publish» or «Send back to the instructor» with a note',
            'Users and their roles: student, instructor, admin',
            'Payments, invoices and refunds',
            'Reported reviews, when ratings are on'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس مديرًا لا يرى اللوحة ولا رابطها.'],
            ['حفظ', 'رسالة نجاح قصيرة، وخطأ عند الحقل إن فشل.']
          ],
          [
            ['No access', 'Anyone who is not an admin sees neither the dashboard nor its link.'],
            ['Saving', 'A short success message, or an error at the field.']
          ]
        ),
        acceptance: both(
          [
            'نشر دورة يُظهرها في دليل الدورات فورًا، وإعادتها تُبلغ المدرّب بالملاحظة.',
            'الاسترداد يُنهي وصول الطالب إلى الدورة ويُصدر إشعارًا دائنًا مرتبطًا بالفاتورة.'
          ],
          [
            'Publishing a course shows it in the catalog at once; sending it back tells the instructor the note.',
            'A refund ends the student’s access to the course and issues a credit note tied to the invoice.'
          ]
        )
      })
    ],
    features: [
      [
        'freePreview',
        true,
        both('المعاينة المجانية', 'Free previews'),
        both(
          'دروس يحددها المدرّب تعمل دون تسجيل، والباقي عليه قفل وسبب.',
          'Lessons the instructor picks play without enrolling; the rest show a lock and the reason.'
        )
      ],
      [
        'progress',
        true,
        both('حفظ التقدّم', 'Saved progress'),
        both(
          'علامة المنتهي وآخر ثانية لكل درس تُحفظ في الحساب، و«تابع» يكمل من مكانه على أي جهاز.',
          'The done mark and the last second of every lesson are kept in the account; «Continue» resumes on any device.'
        )
      ],
      [
        'quizzes',
        true,
        both('الاختبارات', 'Quizzes'),
        both(
          'اختبار بعد الوحدة بدرجة نجاح يحددها المدرّب، والمحاولة تُعاد، وأعلى درجة تُعتمد.',
          'A quiz after a module with a pass mark the instructor sets; it can be retried and the best score counts.'
        )
      ],
      [
        'certificate',
        true,
        both('شهادة الإتمام', 'Certificate of completion'),
        both(
          'تصدر حين تكتمل الدروس وتُجتاز الاختبارات، برقم ورمز QR إلى صفحة تحقق عامة.',
          'Issued once the lessons are done and the quizzes passed, with a number and a QR mark to a public verification page.'
        )
      ],
      [
        'reviews',
        true,
        both('التقييمات والمراجعات', 'Ratings and reviews'),
        both(
          'نجوم من 1 إلى 5 ونص، يكتبها المسجّل بعد إنهاء ربع الدورة، مراجعة واحدة لكل طالب يعدّلها.',
          'Stars 1 to 5 and a text, by enrolled students after a quarter of the course, one review each that they can edit.'
        )
      ],
      [
        'qa',
        true,
        both('الأسئلة والأجوبة', 'Questions and answers'),
        both(
          'أسئلة تحت كل درس، وجواب المدرّب مميّز، ويُبلَّغ السائل حين يُجاب.',
          'Questions under each lesson; the instructor’s answer is marked, and the asker is told when it is answered.'
        )
      ],
      [
        'vat',
        true,
        both('ضريبة القيمة المضافة 15% والفاتورة', '15% VAT and the invoice'),
        both(
          'الأسعار بالريال شاملة الضريبة، وفاتورة ضريبية مبسطة برمز QR بعد كل دفعة.',
          'Prices in SAR include VAT, with a simplified tax invoice and QR mark after every payment.'
        )
      ],
      [
        'refund',
        true,
        both('ضمان الاسترداد', 'Money-back guarantee'),
        both(
          'استرداد كامل خلال 30 يومًا إن شاهد الطالب أقل من ربع الدورة، وينتهي وصوله إليها.',
          'A full refund within 30 days if the student watched less than a quarter of the course; their access ends.'
        )
      ],
      [
        'teamSeats',
        false,
        both('اشتراك الفرق', 'Team seats'),
        both(
          'تشتري الجهة عددًا من المقاعد، وتدعو موظفيها بالبريد أو الجوال، ويرى مسؤولها تقدّمهم.',
          'An organisation buys a number of seats, invites its staff by email or mobile, and its manager sees their progress.'
        )
      ],
      [
        'drip',
        false,
        both('فتح الوحدات بجدول', 'Scheduled modules'),
        both(
          'تُفتح كل وحدة بعد عدد أيام من التسجيل، ويظهر تاريخ فتحها عليها.',
          'Each module opens a number of days after enrolling, and shows the date it opens.'
        )
      ]
    ],
    data: [
      [
        'courses',
        null,
        both('الدورات', 'Courses'),
        both(
          'العنوان بالعربية والإنجليزية، سطر التعريف، التصنيف، المستوى، اللغة، الغلاف، المقدمة، المدرّب، السعر، السعر قبل الخصم، ما ستتعلمه، لمن هي، الوحدات (العنوان، الترتيب)، الحالة (مسودة، قيد المراجعة، منشورة)',
          'Title in Arabic and English, lead, category, level, language, cover, trailer, instructor, price, price before discount, what you will learn, who it is for, modules (title, order), status (draft, in review, published)'
        )
      ],
      [
        'lessons',
        null,
        both('الدروس', 'Lessons'),
        both(
          'الدورة، الوحدة، العنوان، النوع (فيديو، اختبار، تمرين، ملف، مشروع)، المدة، الفيديو أو الملف، الترجمة، معاينة مجانية أم لا، الترتيب، وللاختبار: الأسئلة والخيارات والإجابة الصحيحة والشرح ودرجة النجاح',
          'Course, module, title, type (video, quiz, exercise, file, project), length, video or file, subtitles, free preview or not, order; for a quiz: questions, choices, right answer, explanation and pass mark'
        )
      ],
      [
        'users',
        null,
        both('المستخدمون', 'Users'),
        both(
          'الاسم، الاسم في الشهادة، الجوال، البريد، الدور (طالب، مدرّب، مدير)، اللغة',
          'Name, name on certificates, mobile, email, role (student, instructor, admin), language'
        )
      ],
      [
        'enrollments',
        null,
        both('التسجيلات والتقدّم', 'Enrolments and progress'),
        both(
          'الطالب، الدورة، فرد أو فريق، تاريخ التسجيل، لكل درس: منتهٍ أم لا وآخر ثانية، محاولات الاختبارات ودرجاتها، تاريخ الإتمام، فعّال أو مسترد',
          'Student, course, individual or team, date enrolled; for each lesson: done or not and the last second; quiz attempts and scores, date completed, active or refunded'
        )
      ],
      [
        'payments',
        null,
        both('المدفوعات والفواتير', 'Payments and invoices'),
        both(
          'رقم الطلب، الطالب أو الجهة، الدورة، المقاعد، قبل الخصم، الخصم، الضريبة، الإجمالي، طريقة الدفع (مدى، بطاقة، Apple Pay، STC Pay، تحويل)، الحالة (مدفوع، ينتظر التحويل، مرفوض، مسترد)، رقم الفاتورة ورمزها',
          'Order number, student or organisation, course, seats, subtotal, discount, VAT, total, method (mada, card, Apple Pay, STC Pay, transfer), status (paid, awaiting transfer, declined, refunded), invoice number and QR'
        )
      ],
      [
        'certificates',
        'certificate',
        both('الشهادات', 'Certificates'),
        both(
          'الرقم، الطالب، الاسم المكتوب فيها، الدورة، الساعات، تاريخ الإصدار، رابط التحقق',
          'Number, student, the name printed on it, course, hours, date issued, verification link'
        )
      ],
      [
        'reviews',
        'reviews',
        both('المراجعات', 'Reviews'),
        both(
          'الدورة، الطالب، النجوم، النص، التاريخ، ظاهرة أو مخفية، عدد من وجدها مفيدة',
          'Course, student, stars, text, date, shown or hidden, how many found it helpful'
        )
      ]
    ],
    nav: both(
      [
        'الرأس في صفحات الزائر والطالب: الشعار (إلى الدليل)، التصنيفات، البحث، «تعلّمي»، الحساب.',
        'المسار الرئيسي: الدليل ← صفحة الدورة ← التسجيل والدفع ← الدرس الأول ← تعلّمي ← الشهادة.',
        'المشغّل يملأ الصفحة دون رأس الموقع، وفيه «رجوع إلى الدورة» ومحتوى الدورة.',
        'الدخول من مفتاح الحساب، ويُطلب عند التسجيل في دورة، ويعود بعده إلى الخطوة نفسها.',
        'استوديو المدرّب ولوحة الإدارة منفصلان، ولا يظهر كل منهما إلا لمن دوره يسمح.'
      ],
      [
        'The header on visitor and student pages: logo (to the catalog), categories, search, «My learning», account.',
        'The main path: catalog → course page → enrolment and payment → first lesson → my learning → certificate.',
        'The player fills the page without the site header, with «Back to the course» and the course content.',
        'Sign in from the account key; it is asked when enrolling and returns to the same step afterwards.',
        'The instructor studio and the admin dashboard are apart, and each shows only to the roles allowed.'
      ]
    ),
    copy: [
      [
        'emptySearch',
        null,
        both(
          'لا دورات لـ «{q}». جرّب كلمة أقصر أو تصفّح التصنيفات.',
          'No courses for «{q}». Try a shorter word or browse the categories.'
        )
      ],
      [
        'emptyLearning',
        null,
        both(
          'لم تسجّل في أي دورة بعد. تصفّح الدورات وابدأ أول درس.',
          'You have not enrolled in a course yet. Browse the courses and start your first lesson.'
        )
      ],
      [
        'enrolled',
        null,
        both(
          'أهلًا يا {name}، سُجّلت في «{course}». ابدأ الدرس الأول متى شئت.',
          'Welcome, {name}, you are enrolled in «{course}». Start the first lesson whenever you like.'
        )
      ],
      ['locked', null, both('هذا الدرس يُفتح بعد التسجيل.', 'This lesson unlocks after enrolling.')],
      ['markedDone', 'progress', both('عُلِّم الدرس منتهيًا.', 'Lesson marked as done.')],
      ['undo', null, both('تراجع', 'Undo')],
      ['resume', 'progress', both('تابع من {time} في «{lesson}».', 'Continue from {time} in «{lesson}».')],
      ['quizPassed', 'quizzes', both('نجحت بدرجة {score}. أحسنت!', 'You passed with {score}. Well done!')],
      [
        'quizFailed',
        'quizzes',
        both(
          'حصلت على {score} والنجاح من {pass}. راجع الدروس وأعد المحاولة.',
          'You got {score}; the pass mark is {pass}. Review the lessons and try again.'
        )
      ],
      [
        'certReady',
        'certificate',
        both('شهادتك جاهزة. نزّلها أو شاركها.', 'Your certificate is ready. Download it or share it.')
      ],
      ['required', null, both('هذا الحقل مطلوب.', 'This field is required.')],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع. تأكد من بيانات البطاقة أو جرّب طريقة أخرى.',
          'The payment did not go through. Check the card details or try another way.'
        )
      ],
      [
        'videoError',
        null,
        both(
          'تعذّر تشغيل الفيديو. أعد المحاولة، وسيبدأ من حيث توقفت.',
          'The video could not play. Try again; it will start where you stopped.'
        )
      ],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. تقدّمك محفوظ ويُرسل حين يعود الاتصال.',
          'You are offline. Your progress is kept and sent when the connection is back.'
        )
      ],
      [
        'questionPosted',
        'qa',
        both('نُشر سؤالك. نبلغك حين يُجاب.', 'Your question is posted. We will tell you when it is answered.')
      ],
      [
        'refundDone',
        'refund',
        both(
          'أُعيد المبلغ {amount} إلى وسيلة الدفع نفسها، وانتهى وصولك إلى الدورة.',
          'The {amount} went back to the same way you paid, and your access to the course has ended.'
        )
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'instructor+admin': [['nav 4']],
        certificate: [
          ['nav 1', ' → certificate', ''],
          ['courseDetail s0', ', length, language and certificate', ', length and language'],
          ['enroll s1', 'the name as it goes on the certificate', 'the full name'],
          ['myLearning s3'],
          ['quiz a1', 'toward progress and the certificate', 'toward progress'],
          ['copy certReady']
        ],
        quiz: [
          ['certificate t0', 'lessons and quizzes', 'the lessons left'],
          ['instructor s3'],
          ['copy quizPassed'],
          ['copy quizFailed']
        ],
        signin: [['nav 0', ', account', ''], ['catalog s0', ', account', ''], ['nav 3']],
        instructor: [
          [
            'nav 4',
            'The instructor studio and the admin dashboard are apart, and each shows only to the roles allowed',
            'The admin dashboard is apart, and shows only to the roles allowed'
          ]
        ],
        admin: [
          [
            'nav 4',
            'The instructor studio and the admin dashboard are apart, and each shows only to the roles allowed',
            'The instructor studio is apart, and shows only to the roles allowed'
          ]
        ]
      }
    }
  };
});

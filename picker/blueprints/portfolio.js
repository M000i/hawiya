/*
 * The portfolio (catalog plan, phase 2, 2026-12-07): the website of a designer, a studio or a freelancer that shows
 * selected work, tells each project's story and turns visitors into messages and booked calls. Its users, screens,
 * features, data, navigation and ready texts; js/core/blueprints.js holds its name and project types and loads this
 * file when it is chosen. The example is the office website in scenes/site.js (its home has a filterable gallery of
 * work). Browser: registers on window.Hawiya.blueprints; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/blueprints.js'));
  else root.Hawiya.blueprints.register(factory(root.Hawiya.blueprints));
})(typeof self !== 'undefined' ? self : this, function (bp) {
  'use strict';

  var both = bp.both;
  var screen = bp.screen;

  return {
    id: 'portfolio',
    summary: both(
      'معرض أعمال لمصمم أو استوديو أو مستقل: يعرض أعمالًا مختارة ودراسات حالة بالعربية والإنجليزية، ويراسله منه العميل المحتمل أو يحجز مكالمة، ويحدّثه صاحبه من لوحة خاصة.',
      'The portfolio of a designer, a studio or a freelancer: it shows selected work and case studies in Arabic and English, a likely client sends a message or books a call from it, and its owner updates it from a dashboard of their own.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'عميل محتمل أو جهة توظيف: يتصفّح الأعمال ويقرأ دراسات الحالة، ويراسل أو يحجز مكالمة دون حساب.',
          'A likely client or employer: browses the work and reads the case studies, and writes or books a call without an account.'
        )
      ],
      [
        'client',
        both('عميل سابق', 'Past client'),
        both(
          'يكتب رأيه في العمل عبر رابط خاص يرسله صاحب المعرض، ولا يُنشر رأيه إلا بموافقته.',
          'Writes their words about the work through a private link the owner sends; their words are shown only with their consent.'
        )
      ],
      [
        'owner',
        both('صاحب المعرض', 'Owner'),
        both(
          'المصمم أو فريق الاستوديو: ينشر الأعمال، ويرد على الرسائل، ويدير مواعيد المكالمات.',
          'The designer or the studio team: publishes the work, answers messages and runs the call times.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'site',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'تقول في أول شاشة من صاحب المعرض وماذا يصمّم، وتوصل الزائر إلى أفضل أعماله أو إلى التواصل في نقرة.',
          'Says on the first screen who the owner is and what they design, and gets the visitor to the best work or to contact in one tap.'
        ),
        sections: both(
          [
            'الرأس: الاسم أو الشعار، الأعمال، الخدمات، من أنا (أو من نحن)، اليوميات، تواصل، اللغة، وزر «ابدأ مشروعًا»',
            'الواجهة الأولى: سطر يقول ماذا يصمّم ولمن، وحالة التوفّر، بزرين: «شاهد الأعمال» و«احجز مكالمة»',
            'أعمال مختارة: من 4 إلى 6 مشاريع بغلاف كبير، والاسم، ونوع العمل، والسنة؛ وكل بطاقة تفتح دراسة حالتها',
            'الخدمات باختصار، وكل خدمة تفتح صفحة الخدمات',
            'شعارات العملاء ورأي عميل واحد قصير',
            'دعوة أخيرة: «عندك مشروع؟ لنتحدّث»، ثم التذييل: البريد، واتساب، الحسابات (Behance، Dribbble، LinkedIn، Instagram)، الحقوق'
          ],
          [
            'Header: name or logo, work, services, about, journal, contact, language, and a «Start a project» key',
            'The first screen: a line on what the owner designs and for whom, and the availability, with two keys: «See the work» and «Book a call»',
            'Selected work: 4 to 6 projects with a large cover, the name, the kind of work and the year; each card opens its case study',
            'The services in short, each opening the services page',
            'Client logos and one short client quote',
            'A last call: «Have a project? Let’s talk», then the footer: email, WhatsApp, accounts (Behance, Dribbble, LinkedIn, Instagram), copyright'
          ]
        ),
        states: both(
          [
            ['تحميل', 'مساحات بمقاس الأغلفة حتى تصل الصور، لا قفز في الصفحة.'],
            ['لا أعمال مختارة', 'تظهر أحدث 4 مشاريع منشورة بدلها، ولا يظهر عنوان فوق فراغ.']
          ],
          [
            ['Loading', 'Spaces the size of the covers until the pictures arrive; the page does not jump.'],
            ['No selected work', 'The latest 4 published projects show instead; no heading sits over an empty space.']
          ]
        ),
        acceptance: both(
          [
            'كل بطاقة عمل رابط واحد يفتح دراسة حالتها، واسم المشروع مكتوب نصًا لا داخل الصورة.',
            'على جوال بعرض 375 لا تمرير أفقي، و«احجز مكالمة» أو «تواصل» في متناول نقرة واحدة من الواجهة الأولى.'
          ],
          [
            'Each work card is one link that opens its case study, and the project name is written as text, not inside the picture.',
            'On a 375 px phone nothing scrolls sideways, and «Book a call» or «Contact» is one tap away from the first screen.'
          ]
        )
      }),
      screen('work', {
        required: true,
        preview: 'site',
        name: both('معرض الأعمال', 'Work gallery'),
        purpose: both(
          'تجمع كل الأعمال في مكان واحد، بتصفية حسب نوع العمل ليجد الزائر عملًا يشبه مشروعه.',
          'Puts all the work in one place, filtered by the kind of work, so the visitor finds work like their own project.'
        ),
        sections: both(
          [
            'عنوان الصفحة وعدد المشاريع',
            'شرائح التصفية بنوع العمل (هوية بصرية، واجهات وتجربة استخدام، تغليف، موشن…)، وبالقطاع إن وُجد',
            'الشبكة: الغلاف، الاسم، العميل، نوع العمل، السنة',
            'عند المرور أو التركيز: صورة ثانية أو سطر قصير عن المشروع',
            '«اعرض المزيد» بعد 12 مشروعًا',
            'دعوة في آخر الصفحة: «لم تجد عملًا يشبه مشروعك؟ أخبرني عنه»'
          ],
          [
            'The page title and the number of projects',
            'Filter chips by kind of work (brand identity, UI and UX, packaging, motion…), and by sector when there is one',
            'The grid: cover, name, client, kind of work, year',
            'On hover or focus: a second picture or a short line about the project',
            '«Show more» after 12 projects',
            'A call at the end: «Didn’t find work like your project? Tell me about it»'
          ]
        ),
        states: both(
          [
            ['لا أعمال في التصنيف', 'رسالة الفراغ مع «اعرض الكل».'],
            ['تحميل الصور', 'مساحة بمقاس الغلاف حتى يصل، لا قفز في الصفحة.']
          ],
          [
            ['No work in the filter', 'The empty message with «Show all».'],
            ['Pictures loading', 'A space the size of the cover until it arrives; the page does not jump.']
          ]
        ),
        acceptance: both(
          [
            'اختيار تصنيف يحدّث الشبكة دون إعادة تحميل الصفحة، والتصنيف المختار ظاهر عليه وفي الرابط (مثل ?filter=branding) فيمكن مشاركته.',
            'لكل غلاف نص بديل يصف العمل، لا اسم الملف.'
          ],
          [
            'Picking a filter updates the grid without reloading the page; the chosen one shows as chosen and is in the link (like ?filter=branding), so it can be shared.',
            'Every cover has alternative text that describes the work, not the file name.'
          ]
        )
      }),
      screen('caseStudy', {
        required: true,
        name: both('دراسة الحالة', 'Case study'),
        purpose: both(
          'تحكي قصة مشروع واحد: المشكلة، والعمل، والنتيجة، ليثق الزائر بطريقة التفكير لا بالصور وحدها.',
          'Tells one project’s story: the problem, the work and the result, so the visitor trusts the way of thinking, not only the pictures.'
        ),
        sections: both(
          [
            'الغلاف (صورة كبيرة أو فيديو)، اسم المشروع، العميل، السنة، الدور، أنواع العمل، المدة',
            'الخلاصة في سطرين أو ثلاثة: التحدّي وما تحقّق',
            'المراحل: البحث، الرسومات الأولى، الاتجاهات المقترحة، الاتجاه المختار، بصور وتعليقات',
            'العمل النهائي: معرض صور كبيرة يُفتح بملء الشاشة بأسهم وزر إغلاق',
            'النتائج بالأرقام إن أذن العميل (مثل: زادت التسجيلات 38٪)',
            'رأي العميل، برابط إلى صفحة الآراء',
            'الفريق والشركاء في المشروع',
            'المشروع السابق والتالي، و«ابدأ مشروعًا مشابهًا»'
          ],
          [
            'The cover (a large picture or a video), project name, client, year, role, kinds of work, duration',
            'The summary in two or three lines: the challenge and what was achieved',
            'The stages: research, first sketches, proposed directions, the chosen one, with pictures and captions',
            'The final work: a gallery of large pictures that opens full screen with arrows and a close key',
            'Results in numbers, if the client allows (such as: sign-ups up 38%)',
            'The client’s words, with a link to the testimonials page',
            'The team and partners on the project',
            'The previous and next project, and «Start a similar project»'
          ]
        ),
        states: both(
          [
            [
              'لغة ناقصة',
              'إن لم تُكتب الدراسة بلغة الزائر تظهر ملاحظة «هذه الدراسة بالإنجليزية فقط» برابط إليها، لا صفحة فارغة.'
            ],
            ['فيديو', 'تظهر صورة الغلاف حتى يعمل الفيديو، ولا يعمل بصوت من تلقاء نفسه.']
          ],
          [
            [
              'Missing language',
              'If the study is not written in the visitor’s language, a note «This case study is in Arabic only» links to it; never an empty page.'
            ],
            ['Video', 'The cover picture shows until the video plays, and it never plays with sound on its own.']
          ]
        ),
        acceptance: both(
          [
            'المعرض بملء الشاشة يعمل بلوحة المفاتيح (الأسهم وEsc)، ويعود التركيز إلى الصورة التي فتحته.',
            'لكل دراسة عنوان ووصف وغلاف خاص بها تظهر حين يُشارك رابطها.'
          ],
          [
            'The full-screen gallery works with the keyboard (arrows and Esc), and the focus returns to the picture that opened it.',
            'Each case study has its own title, description and cover that show when its link is shared.'
          ]
        )
      }),
      screen('about', {
        preview: 'site',
        name: both('من أنا / من نحن', 'About'),
        purpose: both(
          'تعرّف بالشخص أو الفريق وطريقة عمله، ليعرف الزائر مع من سيعمل.',
          'Introduces the person or the team and how they work, so the visitor knows who they will work with.'
        ),
        sections: both(
          [
            'صورة شخصية أو صورة الاستوديو، الاسم، وسطر عن الأسلوب',
            'القصة في فقرتين: الخلفية، سنوات الخبرة، ما يركّز عليه',
            'طريقة العمل: مبادئ قصيرة',
            'الفريق (للاستوديو): الصورة، الاسم، الدور',
            'العملاء والجوائز والمشاركات',
            'تنزيل الملف التعريفي (PDF)، ورقم وثيقة العمل الحر أو السجل التجاري إن وُجد'
          ],
          [
            'A portrait or a studio photo, the name, and a line about the style',
            'The story in two paragraphs: background, years of practice, focus',
            'How I (or we) work: short principles',
            'The team (for a studio): photo, name, role',
            'Clients, awards and features',
            'Download the profile (PDF), and the freelance document or commercial registration number, when there is one'
          ]
        ),
        states: both(
          [
            ['شخص واحد', 'يختفي قسم الفريق، ويُكتب النص بصيغة المتكلم المفرد.'],
            ['بلا صورة', 'يظهر الحرف الأول من الاسم في دائرة بدل الصورة.']
          ],
          [
            ['One person', 'The team section is left out, and the text speaks in the first person singular.'],
            ['No photo', 'The first letter of the name shows in a circle in place of the photo.']
          ]
        ),
        acceptance: both(
          [
            'رابط الملف التعريفي يذكر حجمه ولغته، ويفتح نسخة اللغة المختارة.',
            'رقم وثيقة العمل الحر أو السجل التجاري نص يمكن نسخه، لا صورة.'
          ],
          [
            'The profile link states its size and language, and opens the version in the chosen language.',
            'The freelance document or commercial registration number is text that can be copied, not a picture.'
          ]
        )
      }),
      screen('services', {
        preview: 'site',
        name: both('الخدمات', 'Services'),
        purpose: both(
          'تشرح ما يقدّمه صاحب المعرض وكيف يجري المشروع، ليطلب الزائر الخدمة المناسبة.',
          'Explains what the owner offers and how a project runs, so the visitor asks for the right service.'
        ),
        sections: both(
          [
            'العنوان وسطر عمّن يعمل معهم',
            'قائمة الخدمات: الاسم، سطر قصير، وما يُسلَّم (مثل: الشعار، دليل الهوية، الملفات المصدرية)',
            'كيف يجري المشروع: مكالمة تعارف، عرض، جولات عمل، تسليم، بمدة تقريبية لكل مرحلة',
            'الأسعار الابتدائية بالريال («يبدأ من») أو «حسب المشروع»',
            'أعمال من كل خدمة، بروابط إلى دراساتها',
            'زر «ابدأ مشروعًا» عند كل خدمة'
          ],
          [
            'The title and a line on who they work with',
            'The services list: name, a short line, and what is handed over (such as: the logo, the brand guide, the source files)',
            'How a project runs: an intro call, a proposal, rounds of work, hand-over, with a rough duration for each',
            'Starting prices in SAR («from») or «Priced per project»',
            'Work from each service, with links to its case studies',
            'A «Start a project» key at each service'
          ]
        ),
        states: both(
          [
            ['سعر حسب المشروع', 'تظهر «حسب المشروع» بدل الرقم، ولا يظهر «0 ريال» أبدًا.'],
            ['خدمة واحدة', 'تظهر تفاصيلها مباشرة دون قائمة اختيار.']
          ],
          [
            ['Priced per project', '«Priced per project» shows in place of a number; «0 SAR» never shows.'],
            ['One service', 'Its details show at once, with no list to choose from.']
          ]
        ),
        acceptance: both(
          [
            '«ابدأ مشروعًا» من أي خدمة يفتح نموذج التواصل والخدمة مختارة فيه.',
            'السعر يُكتب «يبدأ من 4,500 ريال» بأرقام الهوية، ومعه سطر أن السعر النهائي يأتي في العرض.'
          ],
          [
            '«Start a project» from any service opens the contact form with that service chosen.',
            'A price is written «from 4,500 SAR» in the identity’s digits, with a line saying the final price comes in the proposal.'
          ]
        )
      }),
      screen('testimonials', {
        name: both('آراء العملاء', 'Testimonials'),
        purpose: both(
          'تُظهر ما يقوله العملاء، مربوطًا بمشاريع حقيقية.',
          'Shows what clients say, tied to real projects.'
        ),
        sections: both(
          [
            'الآراء: النص، الاسم، الدور، الجهة، صورة أو شعار',
            'رابط إلى دراسة حالة المشروع الذي يتحدّث عنه الرأي',
            'جدار شعارات العملاء',
            'نموذج «شاركنا تجربتك» لا يُفتح إلا من الرابط الخاص الذي يرسله صاحب المعرض'
          ],
          [
            'The quotes: text, name, role, organization, photo or logo',
            'A link to the case study of the project the quote is about',
            'A wall of client logos',
            'A «Share your experience» form, opened only from the private link the owner sends'
          ]
        ),
        states: both(
          [
            ['لا آراء', 'تختفي الصفحة من القائمة، ويختفي قسم الرأي من الرئيسية.'],
            ['بانتظار الموافقة', 'الرأي الجديد لا يظهر حتى يوافق عليه صاحب المعرض.']
          ],
          [
            ['No testimonials', 'The page is left out of the menu, and the quote section is left out of home.'],
            ['Awaiting approval', 'A new quote does not show until the owner approves it.']
          ]
        ),
        acceptance: both(
          [
            'لا يظهر رأي دون موافقة صاحبه المسجّلة، والرأي المسحوب يختفي من كل الصفحات.',
            'كل رأي يذكر مشروعًا فيه رابط إلى دراسة حالته.'
          ],
          [
            'No quote shows without its writer’s recorded consent, and a withdrawn one disappears from every page.',
            'Every quote that names a project links to its case study.'
          ]
        )
      }),
      screen('contact', {
        required: true,
        preview: 'site',
        name: both('تواصل وابدأ مشروعًا', 'Contact and start a project'),
        purpose: both(
          'تجمع ما يحتاجه صاحب المعرض ليرد بعرض مناسب، وتترك للزائر طرقًا مباشرة للتواصل.',
          'Gathers what the owner needs to answer with a fitting proposal, and leaves the visitor direct ways to get in touch.'
        ),
        sections: both(
          [
            'النموذج: الاسم، البريد، الجوال (اختياري)، الخدمة، الميزانية بالريال (نطاقات)، موعد البدء، الرسالة، رابط ملفات (اختياري)',
            'التواصل المباشر: البريد (يفتح برنامج البريد)، واتساب برسالة جاهزة، والحسابات',
            'حالة التوفّر ومدة الرد المعتادة',
            '«تفضّل الحديث؟ احجز مكالمة» يفتح حجز المكالمة',
            'المدينة والمنطقة الزمنية (الرياض، UTC+3)'
          ],
          [
            'The form: name, email, mobile (optional), service, budget in SAR (ranges), start date, message, a link to files (optional)',
            'Direct contact: email (opens the mail app), WhatsApp with a ready message, and the accounts',
            'The availability and the usual reply time',
            '«Prefer to talk? Book a call» opens the call booking',
            'The city and the time zone (Riyadh, UTC+3)'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل، وينتقل التركيز إلى أول خطأ.'],
            ['جارٍ الإرسال', 'الزر مشغول والحقول مقفلة، ولا تُرسل الرسالة مرتين.'],
            ['أُرسلت', 'شكر باسم المرسل ومتى يصله الرد، مع «احجز مكالمة» إن أراد أن يسبق.']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            ['Sending', 'The key is busy and the fields are locked; the message is never sent twice.'],
            ['Sent', 'Thanks by the sender’s name and when the reply comes, with «Book a call» to move faster.']
          ]
        ),
        acceptance: both(
          [
            'الجوال يُقبل بصيغة 05xxxxxxxx أو +9665xxxxxxxx، والبريد وواتساب روابط تفتح بنقرة.',
            'إن فشل الإرسال يبقى ما كُتب كما هو، مع رسالة خطأ واضحة وعنوان البريد للمراسلة مباشرة.'
          ],
          [
            'The mobile is accepted as 05xxxxxxxx or +9665xxxxxxxx, and the email and WhatsApp are links that open in one tap.',
            'If sending fails, what was typed stays as it was, with a clear error and the email address to write to directly.'
          ]
        )
      }),
      screen('bookCall', {
        name: both('حجز مكالمة تعارف', 'Book an intro call'),
        purpose: both(
          'يحجز الزائر مكالمة قصيرة في وقت يناسب الطرفين، دون رسائل ذهاب وعودة.',
          'The visitor books a short call at a time that suits both sides, without back-and-forth messages.'
        ),
        sections: both(
          [
            'نوع المكالمة: تعارف 30 دقيقة، بالفيديو أو بالهاتف',
            'التقويم: الأيام التي فيها أوقات متاحة في الأسابيع الثلاثة القادمة (الأحد إلى الخميس)',
            'الأوقات بمنطقة الزائر الزمنية، ووقت الرياض بجانبها إن اختلفا',
            'البيانات: الاسم، البريد، الجوال، وسطر عن المشروع',
            'التأكيد: اليوم والوقت، رابط المكالمة، «أضف إلى التقويم» (ملف .ics)، ورابط للإلغاء أو التغيير'
          ],
          [
            'The kind of call: a 30-minute intro, by video or by phone',
            'The calendar: the days with open times in the next three weeks (Sunday to Thursday)',
            'The times in the visitor’s time zone, with Riyadh time beside them when they differ',
            'The details: name, email, mobile, and a line about the project',
            'The confirmation: day and time, the call link, «Add to calendar» (an .ics file), and a link to cancel or move it'
          ]
        ),
        states: both(
          [
            ['لا أوقات متاحة', 'رسالة بأقرب يوم فيه وقت متاح، مع «راسلني بدلًا من ذلك».'],
            ['حُجز الوقت للتو', 'رسالة بأن الوقت أُخذ وأوقات قريبة منه، والبيانات المكتوبة باقية.'],
            ['تمّ الحجز', 'التأكيد على الشاشة ونسخة منه إلى البريد.']
          ],
          [
            ['No open times', 'A message with the nearest day that has an open time, and «Write to me instead».'],
            ['Time just taken', 'A message that the time was taken, with times near it; the typed details stay.'],
            ['Booked', 'The confirmation on screen and a copy to the email.']
          ]
        ),
        acceptance: both(
          [
            'لا يُحجز الوقت نفسه لشخصين؛ الثاني يرى «حُجز هذا الوقت» وأوقاتًا بديلة.',
            'الأوقات تظهر بمنطقة الزائر الزمنية واسمها مكتوب، ورسالة التأكيد فيها الوقت نفسه.'
          ],
          [
            'The same time is never booked by two people; the second sees «This time was just booked» and other times.',
            'Times show in the visitor’s time zone with its name written, and the confirmation message carries the same time.'
          ]
        )
      }),
      screen('blog', {
        preview: 'site',
        name: both('اليوميات والمقالات', 'Journal'),
        purpose: both(
          'تُظهر طريقة التفكير خلف الأعمال، وتجلب زوارًا من محركات البحث.',
          'Shows the thinking behind the work, and brings visitors from search engines.'
        ),
        sections: both(
          [
            'قائمة المقالات: الغلاف، العنوان، الملخص، التاريخ، مدة القراءة',
            'شرائح التصنيفات والبحث',
            'ترقيم الصفحات',
            'صفحة المقال: العنوان، المتن بعناوين وصور، الوسوم',
            'المشاركة ونسخ الرابط',
            'أعمال ذات صلة ودعوة للتواصل في آخر المقال'
          ],
          [
            'The articles list: cover, title, summary, date, reading time',
            'Category chips and search',
            'Page numbers',
            'An article page: title, body with headings and pictures, tags',
            'Share and copy the link',
            'Related work and a call to get in touch at the end'
          ]
        ),
        states: both(
          [
            ['لا نتائج', 'رسالة الفراغ مع «امسح البحث».'],
            ['لا مقالات بعد', 'يختفي رابط اليوميات من الرأس حتى يُنشر أول مقال.']
          ],
          [
            ['No results', 'The empty message with «Clear the search».'],
            ['No articles yet', 'The journal link is left out of the header until the first article is published.']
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
      screen('notFound', {
        preview: 'site',
        name: both('صفحة غير موجودة (404)', 'Page not found (404)'),
        purpose: both(
          'تعيد من وصل برابط قديم لمشروع أو صفحة إلى الأعمال بدل أن يغادر.',
          'Brings someone who came by an old link to a project or a page back to the work, instead of leaving.'
        ),
        sections: both(
          [
            'رسالة بسيطة: لم نجد هذه الصفحة، وربما تغيّر رابط المشروع',
            'البحث في الموقع',
            '«شاهد كل الأعمال» و«العودة إلى الرئيسية»',
            'ثلاثة أعمال مختارة'
          ],
          [
            'A plain message: we could not find this page; the project’s link may have changed',
            'Search the site',
            '«See all the work» and «Back to home»',
            'Three selected projects'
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
      screen('admin', {
        name: both('لوحة إدارة المعرض', 'Portfolio dashboard'),
        purpose: both(
          'يضيف صاحب المعرض أعماله ويتابع الرسائل والمكالمات دون مبرمج.',
          'The owner adds their work and follows up messages and calls without a programmer.'
        ),
        sections: both(
          [
            'المشاريع: دراسة الحالة باللغتين، الأغلفة بنصها البديل، نوع العمل، ترتيب المختارة، مسودة أو منشور أو خاص',
            'الرسائل والمكالمات: جدول بتصفية الحالة (جديد، رُدّ عليه، اتُّفق، لم يتم)',
            'التوفّر: الحالة والتاريخ الذي يتاح فيه',
            'الآراء: موافقة، إخفاء، وإرسال رابط طلب رأي إلى عميل',
            'الخدمات والأسعار الابتدائية',
            'الملف الشخصي: الاسم، النبذة، البريد، رقم واتساب، الحسابات، ملفات PDF'
          ],
          [
            'Projects: the case study in both languages, covers with their alternative text, kind of work, order of the selected ones, draft, published or private',
            'Messages and calls: a table with status filters (new, replied, agreed, not taken)',
            'Availability: the status and the date the owner is free from',
            'Testimonials: approve, hide, and send a client the link to write one',
            'Services and starting prices',
            'Profile: name, bio, email, WhatsApp number, accounts, PDF files'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس صاحب المعرض أو من فريقه لا يرى اللوحة ولا رابطها.'],
            ['حفظ', 'رسالة نجاح قصيرة، وخطأ عند الحقل إن فشل.'],
            ['لغة ناقصة', 'تنبيه قبل النشر بأن الدراسة لا نسخة لها بالعربية أو بالإنجليزية.']
          ],
          [
            ['No access', 'Anyone who is not the owner or their team sees neither the dashboard nor its link.'],
            ['Saving', 'A short success message, or an error at the field.'],
            ['Missing language', 'A warning before publishing that the study has no Arabic or no English version.']
          ]
        ),
        acceptance: both(
          [
            'لا يُنشر مشروع دون غلاف له نص بديل وخلاصة بلغة واحدة على الأقل.',
            'تغيير رقم واتساب أو حالة التوفّر في اللوحة يظهر في كل صفحات الموقع.'
          ],
          [
            'A project cannot be published without a cover with alternative text and a summary in at least one language.',
            'Changing the WhatsApp number or the availability in the dashboard shows on every page of the site.'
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
          'زر في كل الصفحات يفتح محادثة مع رقم صاحب المعرض برسالة جاهزة تذكر المشروع أو الخدمة، ولا يغطي زر الإرسال في النماذج.',
          'A key on every page opens a chat with the owner’s number and a ready message naming the project or the service; it never covers a form’s send key.'
        )
      ],
      [
        'languages',
        true,
        both('العربية والإنجليزية', 'Arabic and English'),
        both(
          'لكل صفحة ودراسة حالة نسختها في اللغتين، ومفتاح اللغة يفتح الصفحة نفسها لا الرئيسية، والدراسة الناقصة لغتها تقول ذلك وتربط بالنسخة الموجودة.',
          'Every page and case study has a version in both languages; the language key opens the same page, not home, and a study missing a language says so and links to the version that exists.'
        )
      ],
      [
        'callBooking',
        true,
        both('حجز مكالمة', 'Call booking'),
        both(
          'يختار الزائر وقتًا من الأوقات المتاحة لمكالمة تعارف، ويصله تأكيد وتذكير قبل ساعة، ويلغي أو يغيّر من الرابط في التأكيد.',
          'The visitor picks an open time for an intro call, gets a confirmation and a reminder an hour before, and cancels or moves it from the link in the confirmation.'
        )
      ],
      [
        'testimonials',
        true,
        both('آراء العملاء', 'Testimonials'),
        both(
          'آراء مربوطة بمشاريعها، يكتبها العميل من رابط خاص ولا تُنشر إلا بموافقته وموافقة صاحب المعرض.',
          'Quotes tied to their projects, written by the client from a private link and shown only with their consent and the owner’s approval.'
        )
      ],
      [
        'availability',
        true,
        both('حالة التوفّر', 'Availability'),
        both(
          'سطر في الواجهة الأولى وصفحة التواصل: «متاح لمشاريع جديدة من {month}» أو «الجدول ممتلئ حتى {month}»، يُضبط من اللوحة.',
          'A line on the first screen and the contact page: «Available for new projects from {month}» or «Fully booked until {month}», set from the dashboard.'
        )
      ],
      [
        'profilePdf',
        true,
        both('الملف التعريفي PDF', 'Profile PDF'),
        both(
          'ملف تعريفي قابل للتنزيل بالعربية والإنجليزية، يُذكر حجمه بجانب الرابط.',
          'A downloadable profile in Arabic and English, with its size shown beside the link.'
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
        'privateWork',
        false,
        both('أعمال خاصة برابط', 'Private work by link'),
        both(
          'دراسات حالة تحت اتفاقية سرية لا تظهر في المعرض ولا في البحث ولا في محركات البحث، وتُفتح فقط برابط يرسله صاحب المعرض وينتهي بعد 30 يومًا.',
          'Case studies under a confidentiality agreement are left out of the gallery, the site search and search engines, and open only from a link the owner sends, which ends after 30 days.'
        )
      ],
      [
        'newsletter',
        false,
        both('النشرة البريدية', 'Newsletter'),
        both(
          'حقل بريد في التذييل، ورسالة تأكيد قبل الإضافة، ورابط إلغاء في كل نشرة.',
          'An email field in the footer, a confirmation message before adding, and an unsubscribe link in every issue.'
        )
      ]
    ],
    data: [
      [
        'projects',
        null,
        both('المشاريع ودراسات الحالة', 'Projects and case studies'),
        both(
          'الاسم والخلاصة والقصة بالعربية والإنجليزية، العميل (بإذنه)، السنة، الدور، أنواع العمل، القطاع، المدة، الغلاف والصور والفيديو مع نصها البديل وتعليقاتها، النتائج، الفريق والشركاء، مختار أو لا وترتيبه، مسودة أو منشور أو خاص، رابط خاص وتاريخ انتهائه',
          'Name, summary and story in Arabic and English, client (with their consent), year, role, kinds of work, sector, duration, cover, pictures and video with their alternative text and captions, results, team and partners, selected or not and its order, draft, published or private, a private link and its end date'
        )
      ],
      [
        'services',
        null,
        both('الخدمات', 'Services'),
        both(
          'الاسم بالعربية والإنجليزية، سطر قصير، ما يُسلَّم (نقاط)، المراحل ومدتها، السعر الابتدائي بالريال أو «حسب المشروع»، الترتيب، ظاهرة أو موقوفة',
          'Name in Arabic and English, a short line, what is handed over (points), the stages and their duration, a starting price in SAR or «priced per project», order, shown or stopped'
        )
      ],
      [
        'testimonials',
        'testimonials',
        both('آراء العملاء', 'Testimonials'),
        both(
          'النص، الاسم، الدور، الجهة، الصورة أو الشعار، المشروع، الموافقة على النشر وتاريخها، بانتظار الموافقة أو منشور أو مسحوب',
          'Text, name, role, organization, photo or logo, project, consent to publish and its date, awaiting approval, published or withdrawn'
        )
      ],
      [
        'inquiries',
        null,
        both('الرسائل', 'Messages'),
        both(
          'الرقم، الاسم، البريد، الجوال، الخدمة، نطاق الميزانية، موعد البدء، الرسالة، رابط الملفات، الموافقة على الخصوصية، الصفحة التي جاء منها، اللغة، الحالة (جديد، رُدّ عليه، اتُّفق، لم يتم)، التواريخ',
          'Number, name, email, mobile, service, budget range, start date, message, files link, privacy consent, the page it came from, language, status (new, replied, agreed, not taken), dates'
        )
      ],
      [
        'calls',
        'callBooking',
        both('مواعيد المكالمات', 'Call bookings'),
        both(
          'الأوقات المتاحة (الأيام والساعات بتوقيت الرياض، والأيام المغلقة)؛ الحجز: الوقت، المنطقة الزمنية للزائر، النوع (فيديو أو هاتف)، الاسم، البريد، الجوال، سطر المشروع، رابط المكالمة، رمز الإلغاء، الحالة (محجوز، ملغى، تمّ)',
          'Open times (days and hours in Riyadh time, closed days); a booking: time, the visitor’s time zone, kind (video or phone), name, email, mobile, project line, call link, cancel token, status (booked, cancelled, done)'
        )
      ],
      [
        'posts',
        null,
        both('المقالات', 'Articles'),
        both(
          'العنوان، الملخص، المتن، الغلاف، التصنيف، اللغة، تاريخ النشر، مدة القراءة، الوسوم، الأعمال المرتبطة، مسودة أو منشور',
          'Title, summary, body, cover, category, language, publish date, reading time, tags, related work, draft or published'
        )
      ],
      [
        'profile',
        null,
        both('بيانات صاحب المعرض', 'Owner details'),
        both(
          'الاسم بالعربية والإنجليزية، النبذة، الصورة، المدينة والمنطقة الزمنية، البريد، الجوال ورقم واتساب، الحسابات (Behance، Dribbble، LinkedIn، Instagram)، حالة التوفّر وتاريخها، ملفات PDF التعريفية، رقم وثيقة العمل الحر أو السجل التجاري، الفريق (الاسم، الدور، الصورة)',
          'Name in Arabic and English, bio, photo, city and time zone, email, mobile and WhatsApp number, accounts (Behance, Dribbble, LinkedIn, Instagram), availability and its date, profile PDF files, freelance document or commercial registration number, team (name, role, photo)'
        )
      ]
    ],
    nav: both(
      [
        'الرأس في كل الصفحات: الاسم أو الشعار (إلى الرئيسية)، الأعمال، الخدمات، من أنا، اليوميات، تواصل، اللغة، وزر «ابدأ مشروعًا» بارز.',
        'المسار الرئيسي: الرئيسية ← معرض الأعمال ← دراسة الحالة ← «ابدأ مشروعًا مشابهًا» ← التواصل أو حجز مكالمة.',
        'في آخر كل دراسة حالة: المشروع السابق والتالي، فلا يعود الزائر إلى المعرض ليكمل.',
        'التذييل: البريد، واتساب، الحسابات، سياسة الخصوصية، الحقوق؛ وعلى الجوال تُطوى الصفحات في قائمة ويبقى زر التواصل في متناول الإبهام.',
        'لوحة الإدارة منفصلة عن صفحات الموقع، ولا تظهر إلا لصاحب المعرض وفريقه.'
      ],
      [
        'The header on every page: name or logo (to home), work, services, about, journal, contact, language, and a prominent «Start a project» key.',
        'The main path: home → work gallery → case study → «Start a similar project» → contact or book a call.',
        'At the end of every case study: the previous and next project, so the visitor need not go back to the gallery to go on.',
        'The footer: email, WhatsApp, accounts, privacy policy, copyright; on a phone the pages fold into a menu, and the contact key stays within thumb reach.',
        'The dashboard is apart from the site’s pages and shows only to the owner and their team.'
      ]
    ),
    copy: [
      [
        'sent',
        null,
        both(
          'وصلتني رسالتك يا {name}. أرد عليك خلال يومَي عمل.',
          'I got your message, {name}. I reply within two working days.'
        )
      ],
      ['required', null, both('هذا الحقل مطلوب.', 'This field is required.')],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      ['email', null, both('اكتب بريدًا صحيحًا، مثل name@example.com.', 'Enter a valid email, like name@example.com.')],
      [
        'sendFailed',
        null,
        both(
          'تعذّر الإرسال الآن. ما كتبته باقٍ؛ جرّب بعد قليل أو راسلني على {email}.',
          'Sending failed. What you typed is kept; try again shortly or write to me at {email}.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ],
      [
        'noWork',
        null,
        both('لا أعمال في هذا التصنيف بعد. اعرض كل الأعمال.', 'No work in this category yet. Show all the work.')
      ],
      [
        'noPosts',
        null,
        both('لا مقالات تطابق بحثك. امسح البحث لترى الكل.', 'No articles match your search. Clear it to see them all.')
      ],
      [
        'notFound',
        null,
        both(
          'لم نجد هذه الصفحة. ربما تغيّر رابط المشروع؛ شاهد كل الأعمال.',
          'We could not find this page. The project’s link may have changed; see all the work.'
        )
      ],
      [
        'otherLanguage',
        'languages',
        both(
          'هذه الدراسة متاحة بـ{language} فقط. اقرأها بـ{language}.',
          'This case study is only in {language}. Read it in {language}.'
        )
      ],
      [
        'booked',
        'callBooking',
        both(
          'تمّ الحجز: {day} الساعة {time} ({zone}). أرسلنا التفاصيل ورابط المكالمة إلى {email}.',
          'Booked: {day} at {time} ({zone}). We sent the details and the call link to {email}.'
        )
      ],
      [
        'slotTaken',
        'callBooking',
        both(
          'حُجز هذا الوقت للتو. اختر وقتًا آخر؛ بياناتك باقية.',
          'This time was just booked. Pick another one; your details are kept.'
        )
      ],
      [
        'noSlots',
        'callBooking',
        both(
          'لا أوقات متاحة هذا الأسبوع. أقرب موعد: {day}. أو راسلني بدلًا من ذلك.',
          'No open times this week. The nearest is {day}. Or write to me instead.'
        )
      ],
      ['available', 'availability', both('متاح لمشاريع جديدة من {month}.', 'Available for new projects from {month}.')],
      [
        'fullyBooked',
        'availability',
        both(
          'الجدول ممتلئ حتى {month}. راسلني لحجز مكان بعدها.',
          'Fully booked until {month}. Write to me to hold a place after that.'
        )
      ],
      [
        'whatsappText',
        'whatsapp',
        both(
          'مرحبًا، شاهدت {project} وأريد الحديث عن مشروع.',
          'Hello, I saw {project} and would like to talk about a project.'
        )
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
      oneKey: [['home s1', 'with two keys: «See the work» and «Book a call»', 'with one key: «See the work»']],
      left: {
        about: [
          ['nav 0', ', about', ''],
          ['home s0', ', about', '']
        ],
        services: [
          ['nav 0', ', services', ''],
          ['home s0', ', services', ''],
          ['home s3', ', each opening the services page', '']
        ],
        testimonials: [['caseStudy s5', ', with a link to the testimonials page', '']],
        bookCall: [
          ['nav 1', ' or book a call', ''],
          ['home s1', 'and «Book a call»', 'and «Contact»'],
          ['home a1', '«Book a call» or «Contact»', '«Contact»'],
          ['contact s3'],
          ['contact t2', ', with «Book a call» to move faster', ''],
          ['copy booked'],
          ['copy slotTaken'],
          ['copy noSlots']
        ],
        blog: [['nav 0', ', journal', ''], ['home s0', ', journal', ''], ['copy noPosts']],
        notFound: [['copy notFound']],
        admin: [['nav 4']]
      }
    }
  };
});

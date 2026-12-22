/*
 * News and blog (catalog plan, phase 2, 2026-12-07): a website that publishes articles in sections, read by
 * visitors, written by writers and published by editors. Its users, screens, features, data, navigation and ready
 * texts; js/core/blueprints.js holds its name and project types and loads this file when it is chosen. The example
 * is the «blog» scene (an online magazine). Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'news',
    summary: both(
      'موقع ينشر مقالات وأخبارًا في أقسام ووسوم، يقرؤها الزائر ويحفظها ويعلّق عليها، ويكتبها الكتّاب وينشرها المحرر من لوحة خاصة.',
      'A site that publishes articles and news in sections and tags: visitors read, save and comment, writers write, and the editor publishes from a dashboard of its own.'
    ),
    users: [
      [
        'reader',
        both('قارئ', 'Reader'),
        both(
          'يقرأ ويبحث ويشارك ويحفظ للقراءة لاحقًا ويشترك في النشرة دون حساب.',
          'Reads, searches, shares, saves for later and subscribes to the newsletter without an account.'
        )
      ],
      [
        'member',
        both('قارئ مسجّل', 'Signed-in reader'),
        both(
          'قائمة قراءته ومتابعاته محفوظة في حسابه على كل أجهزته، ويعلّق باسمه.',
          'Their reading list and follows are kept in their account on every device, and they comment under their name.'
        )
      ],
      [
        'writer',
        both('كاتب', 'Writer'),
        both(
          'يكتب المسودات ويرسلها للمراجعة، ولا ينشر بنفسه.',
          'Writes drafts and sends them for review; does not publish on their own.'
        )
      ],
      [
        'editor',
        both('محرر', 'Editor'),
        both(
          'يراجع وينشر ويجدول ويصحح، ويدير الأقسام والوسوم والتعليقات.',
          'Reviews, publishes, schedules and corrects, and manages sections, tags and comments.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'blog',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'تعرض أهم ما نُشر وتوصل القارئ إلى مقال أو قسم في نقرة.',
          'Shows the most important stories and gets the reader to an article or a section in one tap.'
        ),
        sections: both(
          [
            'الرأس: الشعار، الأقسام، البحث، قائمة القراءة، الاشتراك',
            'قصة الأسبوع: صورة كبيرة، القسم، العنوان، المقدمة، الكاتب ووقت القراءة',
            'الأحدث: بطاقات بقسمها وتاريخها ووقت قراءتها',
            'اختيارات المحرر',
            'الأكثر قراءة هذا الأسبوع بأرقام ترتيب',
            'الأقسام كبطاقات، مع وسوم شائعة',
            'صندوق النشرة البريدية',
            'التذييل: الأقسام، عن الموقع، تواصل، حسابات التواصل الاجتماعي'
          ],
          [
            'Header: logo, sections, search, reading list, subscribe',
            'The story of the week: a large picture, section, title, intro, writer and reading time',
            'Latest: cards with their section, date and reading time',
            'Editor’s picks',
            'Most read this week, with rank numbers',
            'The sections as tiles, with popular tags',
            'The newsletter box',
            'Footer: sections, about, contact, social accounts'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['تمرير لأسفل', 'يختفي الرأس أثناء النزول ويعود عند الصعود أو حين يأخذ مفتاح فيه التركيز.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            [
              'Scrolling down',
              'The header hides on the way down and comes back on the way up or when a key in it takes the focus.'
            ]
          ]
        ),
        acceptance: both(
          [
            'كل بطاقة مقال تفتحه بنقرة على عنوانها أو صورتها، ورابط القسم فيها يفتح القسم.',
            'على جوال بعرض 375 لا تمرير أفقي، والأقسام والاشتراك في درج.'
          ],
          [
            'Every article card opens the article from its title or picture, and its section link opens the section.',
            'On a 375 px phone nothing scrolls sideways, and the sections and subscribe sit in a drawer.'
          ]
        )
      }),
      screen('section', {
        required: true,
        preview: 'blog',
        name: both('القسم وقائمة المقالات', 'Section and article list'),
        purpose: both(
          'يتصفّح فيه القارئ مقالات قسم واحد بالموضوع والترتيب.',
          'Where the reader browses one section’s articles by topic and order.'
        ),
        sections: both(
          [
            'مسار التنقّل وعنوان القسم ووصفه',
            'شرائح المواضيع داخل القسم مع «الكل»',
            'الترتيب: الأحدث، الأكثر قراءة',
            'صفوف المقالات: الصورة، العنوان، المقدمة، الكاتب، التاريخ، وقت القراءة، حفظ',
            '«حمّل المزيد» مع «عرض 6 من 16»',
            'وسوم قريبة'
          ],
          [
            'Breadcrumbs, the section’s title and description',
            'Topic chips within the section, with «All»',
            'Sort: newest, most read',
            'Article rows: picture, title, intro, writer, date, reading time, save',
            '«Load more» with «Showing 6 of 16»',
            'Related tags'
          ]
        ),
        states: both(
          [
            ['تحميل المزيد', 'هياكل أسفل القائمة والمقالات الحالية باقية في مكانها.'],
            ['لا مقالات', 'رسالة الفراغ مع «اعرض كل المواضيع».'],
            ['النهاية', 'سطر «وصلت إلى آخر المقالات» ويختفي زر التحميل.']
          ],
          [
            ['Loading more', 'Skeletons under the list; the articles shown stay where they are.'],
            ['No articles', 'The empty message with «Show all topics».'],
            ['The end', 'A «You reached the last article» line, and the load key is gone.']
          ]
        ),
        acceptance: both(
          [
            'تغيير الموضوع أو الترتيب يحدّث القائمة والعدد دون إعادة تحميل الصفحة.',
            '«حمّل المزيد» لا يكرر مقالًا ولا يعيد القارئ إلى أعلى الصفحة.'
          ],
          [
            'Changing the topic or the sort updates the list and the count without reloading the page.',
            '«Load more» never repeats an article and never takes the reader back to the top.'
          ]
        )
      }),
      screen('tag', {
        preview: 'blog',
        name: both('الوسم', 'Tag'),
        purpose: both(
          'يجمع المقالات عن موضوع واحد من كل الأقسام.',
          'Gathers the articles about one subject from every section.'
        ),
        sections: both(
          [
            'اسم الوسم بعلامة # وعدد المقالات',
            'الترتيب: الأحدث، الأكثر قراءة',
            'صفوف المقالات بقسم كل منها',
            'وسوم قريبة'
          ],
          [
            'The tag’s name with a # and the article count',
            'Sort: newest, most read',
            'Article rows, each with its section',
            'Related tags'
          ]
        ),
        states: both(
          [['لا مقالات', 'رسالة الفراغ مع رابط إلى الأحدث.']],
          [['No articles', 'The empty message with a link to the latest.']]
        ),
        acceptance: both(
          ['لكل وسم رابط ثابت يمكن مشاركته، ويفتح الصفحة نفسها.', 'الوسم في المقال وفي البحث يفتح هذه الصفحة.'],
          [
            'Each tag has a fixed link that can be shared and opens the same page.',
            'A tag in an article and in search opens this page.'
          ]
        )
      }),
      screen('article', {
        required: true,
        preview: 'blog',
        name: both('المقال', 'Article'),
        purpose: both(
          'قراءة مريحة للنص الطويل، ثم طريق إلى مقال تالٍ.',
          'Comfortable reading of a long text, then a way on to the next article.'
        ),
        sections: both(
          [
            'شريط تقدّم القراءة والوقت المتبقي',
            'القسم، العنوان، المقدمة، الكاتب، تاريخ النشر والتحديث، وقت القراءة',
            'أدوات: حفظ، نسخ الرابط، مشاركة (إكس، واتساب، لينكدإن)، حجم الخط',
            'فهرس «في هذا المقال» يتبع القراءة ويقفز إلى العناوين',
            'النص: عناوين، اقتباس بارز، قوائم، صور بتعليق، كود، حواشٍ تفتح في نافذة صغيرة',
            'الوسوم والتصفيق وبطاقة الكاتب مع «متابعة»',
            'مقالات ذات صلة',
            'التعليقات بالردود والإعجاب والترتيب'
          ],
          [
            'A reading progress bar and the time left',
            'Section, title, intro, writer, published and updated dates, reading time',
            'Tools: save, copy link, share (X, WhatsApp, LinkedIn), text size',
            'An «In this article» contents list that follows the reading and jumps to headings',
            'The text: headings, a pull quote, lists, captioned pictures, code, footnotes that open in a small popover',
            'Tags, claps and the writer’s card with «Follow»',
            'Related articles',
            'Comments with replies, likes and a sort'
          ]
        ),
        states: both(
          [
            ['رابط مكسور', 'صفحة «لم نجد هذه الصفحة» بحقل بحث ومقالات مقترحة، لا صفحة خطأ فارغة.'],
            ['صُحّح', 'سطر «صُحّح في» مع التاريخ تحت العنوان وملاحظة في آخر المقال بما تغيّر.'],
            ['نُسخ', 'رسالة «نُسخ الرابط» قصيرة تُقرأ لقارئ الشاشة.']
          ],
          [
            [
              'Broken link',
              'A «We could not find this page» page with a search field and suggested articles, never a blank error.'
            ],
            [
              'Corrected',
              'A «Corrected on» line with the date under the title, and a note at the end saying what changed.'
            ],
            ['Copied', 'A short «Link copied» message that screen readers announce.']
          ]
        ),
        acceptance: both(
          [
            'سطر النص لا يزيد على نحو 70 حرفًا، وتكبير الخط يبقى بعد إعادة تحميل الصفحة.',
            'رابط المقال المرسل في محادثة يظهر بعنوانه وصورته ومقدمته (وسوم المشاركة في رأس الصفحة).'
          ],
          [
            'A line of text holds about 70 characters at most, and a bigger text size survives a page reload.',
            'The article’s link sent in a chat shows its title, picture and intro (the sharing tags in the page head).'
          ]
        )
      }),
      screen('search', {
        preview: 'blog',
        name: both('البحث', 'Search'),
        purpose: both(
          'يجد القارئ مقالًا أو كاتبًا أو موضوعًا بالكتابة.',
          'The reader finds an article, a writer or a topic by typing.'
        ),
        sections: both(
          [
            'نافذة بحث تغطي الصفحة بحقل في أعلاها',
            'قبل الكتابة: عمليات البحث السابقة مع حذفها، ومواضيع رائجة',
            'أثناء الكتابة: نتائج في مجموعات (مقالات، كتّاب، مواضيع) مع تمييز الكلمة',
            'Esc للإغلاق وEnter لفتح أول نتيجة'
          ],
          [
            'A search window over the page with a field at its top',
            'Before typing: recent searches that can be removed, and trending topics',
            'While typing: results in groups (articles, writers, topics) with the word marked',
            'Esc closes; Enter opens the first result'
          ]
        ),
        states: both(
          [
            ['لا نتائج', 'رسالة الفراغ بالكلمة نفسها مع الأقسام.'],
            ['لا سجل', 'تظهر المواضيع الرائجة وحدها.']
          ],
          [
            ['No results', 'The empty message with the word itself and the sections.'],
            ['No history', 'Only the trending topics show.']
          ]
        ),
        acceptance: both(
          [
            'البحث لا يفرّق بين الهمزات (أ، إ، ا) ولا بين التاء المربوطة والهاء ولا يتأثر بالتشكيل.',
            'عند الإغلاق يعود التركيز إلى زر البحث الذي فتحه.'
          ],
          [
            'Search ignores the hamza forms (أ، إ، ا), taa marbuta versus haa, and diacritics.',
            'On closing, the focus goes back to the search key that opened it.'
          ]
        )
      }),
      screen('author', {
        preview: 'blog',
        name: both('صفحة الكاتب', 'Writer page'),
        purpose: both(
          'يعرف القارئ من يكتب، ويتابعه، ويجد كل مقالاته.',
          'The reader learns who writes, follows them and finds all their articles.'
        ),
        sections: both(
          [
            'الصورة أو الحرف الأول، الاسم، الدور، نبذة',
            'أرقام: المقالات، المتابعون، القراءات',
            '«متابعة» و«تتابع الكاتب»',
            'مقالات الكاتب من الأحدث',
            'كتّاب آخرون'
          ],
          [
            'Photo or first letter, name, role, a short bio',
            'Numbers: articles, followers, reads',
            '«Follow» and «Following»',
            'The writer’s articles, newest first',
            'Other writers'
          ]
        ),
        states: both(
          [['متابَع', 'الزر يصير «تتابع الكاتب» ويزيد عدد المتابعين واحدًا.']],
          [['Followed', 'The key becomes «Following» and the follower count goes up by one.']]
        ),
        acceptance: both(
          ['اسم الكاتب في أي مقال أو بطاقة يفتح صفحته.', 'زر المتابعة يعلن حالته لقارئ الشاشة (مضغوط أو لا).'],
          [
            'The writer’s name on any article or card opens their page.',
            'The follow key tells screen readers its state (pressed or not).'
          ]
        )
      }),
      screen('saved', {
        preview: 'blog',
        name: both('قائمة القراءة', 'Reading list'),
        purpose: both('يجد فيها القارئ ما حفظه ليقرأه لاحقًا.', 'Where the reader finds what they saved to read later.'),
        sections: both(
          ['العنوان وعدد المقالات المحفوظة', 'صفوف المقالات مع «إزالة» لكل منها', '«امسح القائمة»'],
          ['The title and the number of saved articles', 'Article rows, each with «Remove»', '«Clear the list»']
        ),
        states: both(
          [
            ['فارغة', 'رسالة الفراغ تشرح علامة الحفظ، مع «تصفّح الأحدث».'],
            ['إزالة', 'رسالة «أُزيل من القائمة» مع «تراجع» لبضع ثوانٍ.']
          ],
          [
            ['Empty', 'The empty message explaining the save mark, with «Browse the latest».'],
            ['Removed', 'A «Removed from the list» message with «Undo» for a few seconds.']
          ]
        ),
        acceptance: both(
          [
            'الحفظ يعمل دون حساب ويبقى بعد إغلاق المتصفح، وينتقل إلى الحساب عند الدخول.',
            'عدد المحفوظ يظهر على زر القائمة في الرأس ويتحدّث فورًا.'
          ],
          [
            'Saving works without an account and survives closing the browser, and moves to the account on sign-in.',
            'The saved count shows on the list key in the header and updates at once.'
          ]
        )
      }),
      screen('newsletter', {
        preview: 'blog',
        name: both('الاشتراك في النشرة', 'Newsletter sign-up'),
        purpose: both(
          'يشترك القارئ في نشرة أو أكثر ببريده فقط.',
          'The reader subscribes to one or more letters with their email only.'
        ),
        sections: both(
          [
            'نافذة تُفتح من «اشترك» في الرأس، وصندوق في الرئيسية',
            'اختيار النشرات: الملخص الأسبوعي، رسائل الأقسام، مع موعد كل منها',
            'حقل البريد وزر «اشترك»',
            'سطر «بلا إزعاج، ويمكنك إلغاء الاشتراك متى شئت»',
            'رسالة النجاح بالبريد المكتوب'
          ],
          [
            'A dialog opened from «Subscribe» in the header, and a box on home',
            'Choice of letters: the weekly digest and section letters, with when each is sent',
            'The email field and a «Subscribe» key',
            'A «No spam; unsubscribe any time» line',
            'The success message with the email typed'
          ]
        ),
        states: both(
          [
            ['خطأ', 'خطأ عند الحقل: بريد غير صحيح أو لم تُختر نشرة.'],
            ['جارٍ الاشتراك', 'الزر مشغول ولا يُرسل الطلب مرتين.'],
            ['مشترك', 'يصير زر الرأس «مشترك» ويعرض الصندوق رسالة النجاح.']
          ],
          [
            ['Error', 'An error at the field: a wrong email or no letter chosen.'],
            ['Subscribing', 'The key is busy and the request is never sent twice.'],
            ['Subscribed', 'The header key reads «Subscribed» and the box shows the success message.']
          ]
        ),
        acceptance: both(
          [
            'لا يبدأ الإرسال إلا بعد تأكيد البريد من رسالة التأكيد، وفي كل رسالة رابط إلغاء بنقرة.',
            'Esc والنقر خارج النافذة يغلقانها، والتركيز يبقى داخلها حتى تُغلق.'
          ],
          [
            'Sending starts only once the email is confirmed from the confirmation message, and every letter has a one-click unsubscribe link.',
            'Esc and a click outside close the dialog, and the focus stays inside it until it closes.'
          ]
        )
      }),
      screen('contact', {
        preview: 'blog',
        name: both('عن الموقع وتواصل معنا', 'About and contact'),
        purpose: both(
          'يعرف القارئ من يقف خلف الموقع، ويراسله لتصحيح أو اقتراح أو إعلان.',
          'The reader learns who is behind the site and writes to them for a correction, an idea or an ad.'
        ),
        sections: both(
          [
            'عن الموقع: من نحن، أرقام، ما نلتزم به (ومنه سياسة التصحيح)، فريق التحرير',
            'نموذج المراسلة: الاسم، البريد، الموضوع، الرسالة',
            'الموضوعات: سؤال عام، اقتراح مقال، تصحيح معلومة، الإعلان والشراكات',
            'بريد التحرير وبريد الإعلان والعنوان'
          ],
          [
            'About: who we are, numbers, what we stand by (including the corrections policy), the editorial team',
            'The contact form: name, email, subject, message',
            'Subjects: general question, article idea, a correction, advertising and partnerships',
            'The editors’ and the advertising email, and the address'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل وينتقل التركيز إلى أول خطأ.'],
            ['أُرسلت', 'شكر باسم المرسل ومتى نرد، مع «أرسل رسالة أخرى».']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            ['Sent', 'Thanks by the sender’s name and when we will answer, with «Send another message».']
          ]
        ),
        acceptance: both(
          ['ما كُتب يبقى إن فشل الإرسال.', 'الضغط مرتين على «أرسل» يرسل رسالة واحدة.'],
          ['What was typed stays if sending fails.', 'Pressing «Send» twice sends one message.']
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل القارئ ليحتفظ بقائمة قراءته ومتابعاته على كل أجهزته ويعلّق باسمه.',
          'The reader signs in to keep their reading list and follows on every device and to comment under their name.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال 05xxxxxxxx، أو رابط بالبريد)',
            'إنشاء حساب بالاسم الظاهر في التعليقات',
            'نسيت كلمة المرور',
            'الدخول بـ Google أو Apple إن اختيرت'
          ],
          [
            'Sign in the identity’s way (password, a code to a 05xxxxxxxx mobile, or an email link)',
            'Sign up with the name shown on comments',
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
            'بعد الدخول يعود القارئ إلى المقال نفسه وفي الموضع الذي كان فيه.',
            'ما حفظه قبل الدخول يُضاف إلى حسابه دون تكرار.'
          ],
          [
            'After signing in the reader returns to the same article, at the place they were.',
            'What they saved before signing in is added to their account without duplicates.'
          ]
        )
      }),
      screen('admin', {
        name: both('لوحة التحرير', 'Editorial dashboard'),
        purpose: both(
          'يكتب فيها الكتّاب ويراجع المحرر وينشر ويجدول، بعيدًا عن صفحات القرّاء.',
          'Where writers write and the editor reviews, publishes and schedules, apart from the readers’ pages.'
        ),
        sections: both(
          [
            'المقالات بالحالة: مسودة، بانتظار المراجعة، مجدول، منشور، مع تصفية بالقسم والكاتب',
            'المحرر: العنوان، المقدمة، النص بالعناوين والصور والاقتباسات، الصورة الرئيسية ونصها البديل',
            'القسم والوسوم والكاتب، ووصف المشاركة (العنوان والمقدمة للروابط ومحركات البحث)',
            'المعاينة قبل النشر بشكل الجوال والحاسب',
            'النشر الآن أو الجدولة بتوقيت الرياض، وملاحظة التصحيح بعد النشر',
            'التعليقات بانتظار الموافقة: نشر، حذف، حظر',
            'الأقسام والوسوم والكتّاب'
          ],
          [
            'Articles by status: draft, in review, scheduled, published, filtered by section and writer',
            'The editor: title, intro, text with headings, pictures and quotes, the main picture and its alt text',
            'Section, tags and writer, and the sharing description (title and intro for links and search engines)',
            'A preview before publishing, as a phone and as a computer',
            'Publish now or schedule in Riyadh time, and a correction note after publishing',
            'Comments awaiting approval: publish, delete, block',
            'Sections, tags and writers'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'الكاتب لا يرى «نشر» ولا «جدولة»، ومن لا دور له لا يرى اللوحة ولا رابطها.'],
            ['حفظ تلقائي', 'المسودة تُحفظ كل بضع ثوانٍ مع سطر «حُفظ قبل لحظات».'],
            ['ناقص', 'لا يُنشر مقال بلا عنوان أو قسم أو نص بديل للصورة الرئيسية، وخطأ عند الحقل.']
          ],
          [
            [
              'No access',
              'A writer sees neither «Publish» nor «Schedule»; anyone with no role sees neither the dashboard nor its link.'
            ],
            ['Autosave', 'The draft saves every few seconds, with a «Saved a moment ago» line.'],
            [
              'Incomplete',
              'No article is published without a title, a section or alt text for the main picture; an error at the field.'
            ]
          ]
        ),
        acceptance: both(
          [
            'المقال المجدول يظهر للقرّاء في موعده بتوقيت الرياض، لا قبله.',
            'تعديل مقال منشور يحدّث تاريخ «التحديث» ولا يغيّر رابطه.'
          ],
          [
            'A scheduled article shows to readers at its time in Riyadh time, not before.',
            'Editing a published article updates its «updated» date and never changes its link.'
          ]
        )
      })
    ],
    features: [
      [
        'comments',
        true,
        both('التعليقات', 'Comments'),
        both(
          'تعليقات بالردود والإعجاب وترتيب «الأبرز» و«الأحدث»؛ أول تعليق من كل اسم يُنشر بعد موافقة المحرر.',
          'Comments with replies, likes and a «Top» or «Newest» sort; a name’s first comment is published after the editor approves.'
        )
      ],
      [
        'readingList',
        true,
        both('قائمة القراءة', 'Reading list'),
        both(
          'علامة حفظ على البطاقة والمقال، وصفحة للقائمة، وتعمل دون حساب.',
          'A save mark on the card and the article, a page for the list, and it works without an account.'
        )
      ],
      [
        'newsletter',
        true,
        both('النشرة البريدية', 'Newsletter'),
        both(
          'نشرة أسبوعية ونشرات أقسام، بتأكيد البريد وإلغاء بنقرة.',
          'A weekly digest and section letters, with email confirmation and one-click unsubscribe.'
        )
      ],
      [
        'share',
        true,
        both('المشاركة ومعاينة الرابط', 'Sharing and link preview'),
        both(
          'نسخ الرابط والمشاركة على إكس وواتساب ولينكدإن، ووسوم المشاركة لكل مقال (العنوان والصورة والمقدمة).',
          'Copy link and share to X, WhatsApp and LinkedIn, with sharing tags for each article (title, picture and intro).'
        )
      ],
      [
        'readingTools',
        true,
        both('أدوات القراءة', 'Reading tools'),
        both(
          'شريط التقدّم والوقت المتبقي، فهرس المقال، وتكبير الخط وتصغيره.',
          'The progress bar and the time left, the article’s contents list, and a bigger or smaller text size.'
        )
      ],
      [
        'claps',
        true,
        both('التصفيق', 'Claps'),
        both(
          'يصفّق القارئ للمقال حتى خمسين مرة، ويظهر العدد الكلي.',
          'A reader claps for an article up to fifty times, and the total shows.'
        )
      ],
      [
        'follow',
        true,
        both('متابعة الكتّاب', 'Follow writers'),
        both(
          'زر متابعة في صفحة الكاتب وبطاقته في المقال، والمتابَعون في الحساب.',
          'A follow key on the writer’s page and their card in the article; follows are kept in the account.'
        )
      ],
      [
        'hijri',
        false,
        both('التاريخ الهجري', 'Hijri date'),
        both(
          'التاريخ الهجري بجانب الميلادي في الرأس وتحت عنوان المقال.',
          'The Hijri date beside the Gregorian one in the header and under the article title.'
        )
      ],
      [
        'breaking',
        false,
        both('شريط الأخبار العاجلة', 'Breaking news bar'),
        both(
          'شريط أعلى الصفحة لخبر عاجل يحدده المحرر، يُغلق ولا يعود للخبر نفسه.',
          'A bar at the top for a breaking story the editor sets; it can be closed and does not come back for the same story.'
        )
      ]
    ],
    data: [
      [
        'articles',
        null,
        both('المقالات', 'Articles'),
        both(
          'العنوان، الرابط الثابت، المقدمة، النص، الصورة الرئيسية ونصها البديل، القسم، الوسوم، الكاتب، وقت القراءة، الحالة (مسودة، مراجعة، مجدول، منشور)، تاريخ النشر والتحديث، ملاحظة التصحيح، عدد القراءات والتصفيق',
          'Title, fixed link, intro, text, main picture and its alt text, section, tags, writer, reading time, status (draft, review, scheduled, published), published and updated dates, correction note, reads and claps'
        )
      ],
      [
        'sections',
        null,
        both('الأقسام والوسوم', 'Sections and tags'),
        both(
          'الاسم بالعربية والإنجليزية، الرابط، الوصف، القسم الذي يتبعه الوسم، الترتيب',
          'Name in Arabic and English, link, description, the section a tag belongs to, order'
        )
      ],
      [
        'writers',
        null,
        both('الكتّاب', 'Writers'),
        both(
          'الاسم، الصورة، الدور، النبذة، سنة الانضمام، الصلاحية (كاتب أو محرر)',
          'Name, photo, role, bio, year joined, permission (writer or editor)'
        )
      ],
      [
        'readers',
        null,
        both('القرّاء', 'Readers'),
        both(
          'الاسم الظاهر، البريد أو الجوال، قائمة القراءة، الكتّاب المتابَعون، حجم الخط المختار',
          'Display name, email or mobile, reading list, writers followed, chosen text size'
        )
      ],
      [
        'comments',
        'comments',
        both('التعليقات', 'Comments'),
        both(
          'المقال، القارئ أو الاسم، النص، التعليق الذي يرد عليه، الإعجابات، التاريخ، الحالة (بانتظار الموافقة، منشور، محذوف)',
          'Article, reader or name, text, the comment it answers, likes, date, status (awaiting approval, published, removed)'
        )
      ],
      [
        'subscribers',
        'newsletter',
        both('المشتركون في النشرة', 'Newsletter subscribers'),
        both(
          'البريد، النشرات المختارة، تاريخ الاشتراك، مؤكَّد أم لا، تاريخ الإلغاء',
          'Email, letters chosen, date subscribed, confirmed or not, date unsubscribed'
        )
      ]
    ],
    nav: both(
      [
        'الرأس في كل صفحات القارئ: الشعار (إلى الرئيسية)، الأقسام، البحث، قائمة القراءة، الاشتراك.',
        'المسار الرئيسي: الرئيسية ← القسم أو الوسم ← المقال ← مقال ذو صلة أو صفحة الكاتب.',
        'كل مقال وقسم ووسم وكاتب له رابط ثابت يُشارك ويُفتح مباشرة، والرابط المكسور يفتح صفحة «لم نجد هذه الصفحة».',
        'لوحة التحرير منفصلة عن صفحات القارئ، ولا تظهر إلا للكتّاب والمحررين.'
      ],
      [
        'The header on every reader page: logo (to home), sections, search, reading list, subscribe.',
        'The main path: home → section or tag → article → a related article or the writer’s page.',
        'Every article, section, tag and writer has a fixed link that can be shared and opened directly; a broken link opens a «We could not find this page» page.',
        'The editorial dashboard is apart from the reader pages and shows only to writers and editors.'
      ]
    ),
    copy: [
      [
        'emptySearch',
        null,
        both(
          'لا نتائج لـ «{q}». جرّب كلمة أقصر، أو تصفّح الأقسام.',
          'No results for «{q}». Try a shorter word or browse the sections.'
        )
      ],
      ['emptyTopic', null, both('لا مقالات في هذا الموضوع بعد.', 'No articles on this topic yet.')],
      ['listEnd', null, both('وصلت إلى آخر المقالات.', 'You reached the last article.')],
      ['readingLeft', 'readingTools', both('بقي من المقال {t}', '{t} left in this article')],
      ['linkCopied', 'share', both('نُسخ الرابط.', 'Link copied.')],
      ['saved', 'readingList', both('حُفظ في قائمة القراءة.', 'Saved to your reading list.')],
      ['unsaved', 'readingList', both('أُزيل من قائمة القراءة.', 'Removed from your reading list.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'emptySaved',
        'readingList',
        both(
          'قائمتك فارغة. اضغط علامة الحفظ في أي مقال ليظهر هنا.',
          'Your list is empty. Tap the save mark on any article to keep it here.'
        )
      ],
      ['badEmail', null, both('اكتب بريدًا صحيحًا، مثل name@example.com', 'Enter a valid email, like name@example.com')],
      [
        'subscribed',
        'newsletter',
        both(
          'اشتركت بنجاح. أرسلنا رسالة تأكيد إلى {email}.',
          'You are subscribed. We sent a confirmation message to {email}.'
        )
      ],
      ['pickLetter', 'newsletter', both('اختر نشرة واحدة على الأقل.', 'Choose at least one letter.')],
      [
        'commentShort',
        'comments',
        both('اكتب تعليقًا من خمسة أحرف على الأقل.', 'Write a comment of at least five characters.')
      ],
      [
        'commentHeld',
        'comments',
        both('وصلنا تعليقك، ويظهر بعد مراجعة المحرر.', 'We have your comment; it shows once an editor has reviewed it.')
      ],
      ['emptyComments', 'comments', both('لا تعليقات بعد. كن أول من يعلّق.', 'No comments yet. Be the first.')],
      [
        'notFound',
        null,
        both(
          'لم نجد هذه الصفحة. ربما نُقل المقال أو تغيّر رابطه، جرّب البحث.',
          'We could not find this page. The article may have moved or its link changed; try searching.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'tag+author': [['nav 2', ', section, tag and writer has', ' and section has']],
        tag: [
          ['nav 1', 'section or tag', 'section'],
          ['nav 2', ', section, tag and writer', ', section and writer'],
          ['home s5', ', with popular tags', ''],
          ['section s5'],
          ['article s5', 'Tags, claps', 'Claps']
        ],
        search: [
          ['nav 0', ', search', ''],
          ['home s0', ', search', ''],
          ['article t0', 'a search field and suggested articles', 'suggested articles']
        ],
        author: [
          ['nav 1', ' or the writer’s page', ''],
          ['nav 2', ', section, tag and writer', ', section and tag'],
          ['article s5', ' with «Follow»', '']
        ],
        saved: [
          ['nav 0', ', reading list', ''],
          ['home s0', ', reading list', ''],
          ['section s3', ', save', ''],
          ['article s2', 'save, ', ''],
          ['signin a1'],
          ['copy saved'],
          ['copy unsaved'],
          ['copy emptySaved']
        ],
        newsletter: [
          ['nav 0', ', subscribe', ''],
          ['home s0', ', subscribe', ''],
          ['home s6'],
          ['home a1', 'the sections and subscribe sit', 'the sections sit'],
          ['copy subscribed'],
          ['copy pickLetter']
        ],
        contact: [['home s7', ', about, contact', '']],
        signin: [['saved a0', ', and moves to the account on sign-in', '']],
        admin: [['nav 3']]
      }
    }
  };
});

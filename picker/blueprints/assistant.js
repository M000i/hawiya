/*
 * AI chat assistant (catalog plan, phase 2, 2026-12-07): a web and phone app where a person talks with an AI
 * assistant that writes its answers as they come, reads attached files, cites its sources and keeps the
 * conversations; with plans and usage limits, sharing by link, a team workspace and clear control of personal data.
 * Its users, screens, features, data, navigation and ready texts; js/core/blueprints.js holds its name and project
 * types and loads this file when the assistant is chosen. The example that draws the conversation is scenes/chat.js
 * (its visit() opens the chat with the assistant). Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'assistant',
    summary: both(
      'تطبيق ويب وجوال للمحادثة مع مساعد ذكاء اصطناعي: تظهر الإجابة وهي تُكتب ويمكن إيقافها، يقرأ الملفات المرفقة ويذكر مصادره، وتُحفظ المحادثات للبحث والمشاركة، ضمن خطة لها حدود استخدام واضحة، مع تحكم المستخدم الكامل في بياناته.',
      'A web and phone app for talking with an AI assistant: the answer shows as it is written and can be stopped, it reads attached files and cites its sources, and conversations are kept for search and sharing, within a plan with clear usage limits and full user control of their data.'
    ),
    users: [
      [
        'member',
        both('مستخدم', 'User'),
        both(
          'يحادث المساعد ويرفق الملفات ويحفظ محادثاته ويشاركها، ضمن حدود خطته، ويقرر ما يُحفظ من بياناته وما يُحذف.',
          'Talks with the assistant, attaches files, keeps and shares conversations within the limits of their plan, and decides what of their data is kept or deleted.'
        )
      ],
      [
        'teamAdmin',
        both('مدير الفريق', 'Team admin'),
        both(
          'يدعو الأعضاء ويحدد أدوارهم وما يُسمح به (رفع الملفات، الروابط العامة، النماذج)، ويرى أعداد الاستخدام دون أن يقرأ محادثات أحد.',
          'Invites members, sets their roles and what is allowed (file uploads, public links, models), and sees usage counts without reading anyone’s conversations.'
        )
      ],
      [
        'viewer',
        both('قارئ رابط مشترك', 'Shared-link reader'),
        both(
          'يفتح رابط محادثة شاركها غيره ويقرؤها فقط، دون حساب، ولا يرى الملفات المرفقة ولا اسم صاحبها إلا إن أظهره.',
          'Opens a link to a conversation someone shared and only reads it, with no account; does not see the attached files, nor the owner’s name unless they showed it.'
        )
      ]
    ],
    screens: [
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل المستخدم أو ينشئ حسابًا ليحفظ محادثاته، ويرى قبل البدء كيف تُستخدم بياناته.',
          'The user signs in or signs up to keep their conversations, and sees before starting how their data is used.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (بريد ورابط، كلمة مرور، أو رمز إلى الجوال 05xxxxxxxx)',
            'الدخول بـ Google أو Apple إن اختيرت',
            'إنشاء حساب: الاسم ولغة الإجابات المفضلة',
            'موافقة واضحة على الشروط وسياسة الخصوصية، وخيار «تحسين النموذج بمحادثاتي» مطفأ مبدئيًا'
          ],
          [
            'Sign in the identity’s way (email and a link, a password, or a code to the 05xxxxxxxx mobile)',
            'Google or Apple sign-in if chosen',
            'Sign up: the name and the preferred answer language',
            'A clear consent to the terms and the privacy policy, with «Improve the model with my chats» off by default'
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
            'لا يُنشأ حساب دون موافقة صريحة على سياسة الخصوصية، وخيار تحسين النموذج يبقى مطفأً ما لم يشغّله المستخدم.',
            'من فتح رابطًا مشتركًا ثم دخل يعود إلى المحادثة المشتركة نفسها.'
          ],
          [
            'No account is created without an explicit consent to the privacy policy, and model improvement stays off unless the user turns it on.',
            'Someone who opened a shared link and then signs in returns to that same shared conversation.'
          ]
        )
      }),
      screen('newChat', {
        required: true,
        name: both('محادثة جديدة', 'New chat'),
        purpose: both(
          'يبدأ منها المستخدم سؤاله فورًا، أو يختار اقتراحًا يعرّفه بما يستطيعه المساعد.',
          'Where the user starts asking at once, or picks a suggestion that shows what the assistant can do.'
        ),
        sections: both(
          [
            'تحية باسم المستخدم',
            'حقل الكتابة في المنتصف ومفتاح الإرفاق ومفتاح الإرسال',
            'أربع بطاقات اقتراحات (لخّص ملفًا، اكتب رسالة رسمية، اشرح كودًا، خطّط لأسبوع)',
            'اختيار النموذج إن كانت الميزة مفعّلة',
            'سطر صغير تحت الحقل: «قد يخطئ المساعد. تحقّق من المعلومات المهمة.»',
            'مفتاح «محادثة مؤقتة» لا تُحفظ في السجل'
          ],
          [
            'A greeting by the user’s name',
            'The writing field in the middle, with the attach key and the send key',
            'Four suggestion cards (summarise a file, write a formal letter, explain code, plan a week)',
            'The model choice, when the feature is on',
            'A small line under the field: «The assistant can make mistakes. Check important facts.»',
            'A «Temporary chat» key that is not kept in the history'
          ]
        ),
        states: both(
          [
            ['أول مرة', 'الاقتراحات ظاهرة وسطر قصير يشرح أين تُحفظ المحادثات وكيف تُحذف.'],
            ['بلغ الحدّ', 'الحقل معطّل برسالة تذكر وقت التجدد بالساعة المحلية ومفتاح «ترقية الخطة».']
          ],
          [
            [
              'First run',
              'The suggestions show, with a short line on where conversations are kept and how to delete them.'
            ],
            [
              'Limit reached',
              'The field is disabled with a message giving the reset time in local time and an «Upgrade» key.'
            ]
          ]
        ),
        acceptance: both(
          [
            'Enter يرسل ويفتح المحادثة، وShift+Enter يضيف سطرًا؛ وعلى الجوال مفتاح الإدخال يضيف سطرًا والإرسال بالمفتاح.',
            'الضغط على اقتراح يضع نصه في الحقل ليُعدَّل، ولا يُرسله.'
          ],
          [
            'Enter sends and opens the conversation, Shift+Enter adds a line; on a phone the return key adds a line and the send key sends.',
            'Tapping a suggestion puts its text in the field to be edited; it does not send it.'
          ]
        )
      }),
      screen('conversation', {
        required: true,
        preview: 'chat',
        name: both('المحادثة', 'Conversation'),
        purpose: both(
          'يسأل فيها المستخدم ويقرأ الإجابة وهي تُكتب، ويتحكم فيها: يوقفها، يعيدها، ينسخها، أو يعدّل سؤاله.',
          'Where the user asks and reads the answer as it is written, and controls it: stops it, regenerates it, copies it, or edits the question.'
        ),
        sections: both(
          [
            'الرأس: عنوان المحادثة (يُعدَّل بنقرة)، النموذج، «مشاركة»، وقائمة (تثبيت، أرشفة، حذف)',
            'الرسائل: سؤال المستخدم في فقاعة، والإجابة نصًا كاملًا بعناوين وقوائم وجداول',
            'الإجابة تظهر كلمة بكلمة، ومفتاح الإرسال يصير «إيقاف» حتى تنتهي',
            'كتل الكود: اسم اللغة ومفتاح نسخ، واتجاهها من اليسار دائمًا؛ والجداول الواسعة تتمرر داخل نفسها',
            'تحت كل إجابة: نسخ، إعادة التوليد، أعجبني ولم يعجبني، والمصادر المرقّمة إن استُعملت',
            'تعديل آخر سؤال يُنشئ نسخة جديدة من الإجابة، مع سهمين للتنقل بين النسخ (2/2)',
            'مفتاح «إلى الأحدث» يظهر حين يصعد المستخدم أثناء الكتابة',
            'حقل الكتابة: عدة أسطر، الإرفاق، وعدّاد ما بقي من الرسائل حين يقترب الحد'
          ],
          [
            'Header: the conversation title (edited with a click), the model, «Share», and a menu (pin, archive, delete)',
            'Messages: the user’s question in a bubble, the answer as full text with headings, lists and tables',
            'The answer shows word by word, and the send key becomes «Stop» until it ends',
            'Code blocks: the language name and a copy key, always left to right; wide tables scroll inside themselves',
            'Under each answer: copy, regenerate, thumbs up and down, and the numbered sources when used',
            'Editing the last question makes a new version of the answer, with two arrows to move between versions (2/2)',
            'A «Jump to latest» key that shows when the user scrolls up while it writes',
            'The writing field: several lines, attach, and a count of messages left when the limit is near'
          ]
        ),
        states: both(
          [
            [
              'يكتب',
              'مؤشر كتابة ثم نص يتدفق؛ الصفحة تتبع الإجابة ما دام المستخدم في الأسفل، وتتوقف عن التمرير إن صعد.'
            ],
            [
              'أُوقفت أو انقطعت',
              'ما كُتب يبقى وعليه علامة «أُوقفت» أو «انقطعت»، مع «متابعة» أو «أعد المحاولة»، ولا يضيع السؤال.'
            ],
            [
              'رفض',
              'إن كان الطلب مما لا يُجاب عنه: رسالة هادئة بلغة المستخدم تقول ما لا يستطيعه وما يستطيعه بدلًا منه، لا خطأ أحمر.'
            ]
          ],
          [
            [
              'Writing',
              'A typing mark, then text that flows; the page follows the answer while the user is at the bottom and stops scrolling if they scroll up.'
            ],
            [
              'Stopped or cut off',
              'What was written stays, marked «Stopped» or «Cut off», with «Continue» or «Retry»; the question is never lost.'
            ],
            [
              'Refusal',
              'When the request is one it will not answer: a calm message in the user’s language saying what it cannot do and what it can do instead, not a red error.'
            ]
          ]
        ),
        acceptance: both(
          [
            'الضغط على «إيقاف» (أو Esc) يوقف الإجابة خلال ثانية، ويبقى ما كُتب، ويعود مفتاح الإرسال.',
            'في إجابة عربية فيها كود إنجليزي، تأخذ كل فقرة اتجاه أول حرف فيها، وتبقى كتل الكود من اليسار ومفتاح نسخها ينسخ الكود وحده.'
          ],
          [
            'Pressing «Stop» (or Esc) halts the answer within a second; what was written stays and the send key returns.',
            'In an Arabic answer with English code, each paragraph takes the direction of its first letter, code blocks stay left to right, and their copy key copies the code alone.'
          ]
        )
      }),
      screen('history', {
        required: true,
        name: both('سجل المحادثات والبحث', 'Conversation history and search'),
        purpose: both(
          'يجد المستخدم محادثة قديمة ويكملها من حيث توقف، ويرتّب سجله أو ينظّفه.',
          'The user finds an old conversation and carries on where it stopped, and tidies or clears the history.'
        ),
        sections: both(
          [
            'العمود الجانبي (درج على الجوال): «محادثة جديدة» ثم البحث',
            'المثبّتة أولًا، ثم المحادثات بالتاريخ: اليوم، أمس، آخر 7 أيام، أقدم',
            'لكل محادثة: إعادة التسمية، التثبيت، الأرشفة، الحذف',
            'البحث في العناوين ونصوص الرسائل، والنتيجة تفتح المحادثة عند الرسالة المطابقة',
            'تحديد عدة محادثات وحذفها أو أرشفتها معًا',
            'الأرشيف في صفحة خاصة، ومنه تعود المحادثة إلى السجل'
          ],
          [
            'The side column (a drawer on a phone): «New chat», then search',
            'Pinned first, then conversations by date: today, yesterday, last 7 days, older',
            'On each conversation: rename, pin, archive, delete',
            'Search in titles and message text; a result opens the conversation at the matching message',
            'Select several conversations and delete or archive them together',
            'The archive on a page of its own, from which a conversation goes back to the history'
          ]
        ),
        states: both(
          [
            ['فارغ', 'رسالة الفراغ مع «ابدأ محادثة».'],
            ['لا نتائج', '«لا محادثات فيها …» مع مسح البحث.'],
            ['حذف', 'رسالة «حُذفت» مع «تراجع» لخمس ثوانٍ، ولعدة محادثات يذكر العدد.']
          ],
          [
            ['Empty', 'The empty message with «Start a chat».'],
            ['No results', '«No conversations with …», with a key to clear the search.'],
            ['Deleted', 'A «Deleted» message with «Undo» for five seconds; for several it gives the count.']
          ]
        ),
        acceptance: both(
          [
            'التراجع عن الحذف يعيد المحادثة كاملة بعنوانها ومكانها ونسخ إجاباتها.',
            'البحث يجد كلمة داخل الإجابات لا العناوين فقط، ولا يفرّق بين الهمزات (أ، إ، ا).'
          ],
          [
            'Undoing a deletion brings the conversation back whole, with its title, place and answer versions.',
            'Search finds a word inside the answers, not only titles, and ignores the hamza forms (أ، إ، ا).'
          ]
        )
      }),
      screen('attachments', {
        name: both('إرفاق الملفات والصور', 'Attaching files and pictures'),
        purpose: both(
          'يعطي المستخدم المساعد ملفًا أو صورة ليسأل عنها، ويعرف قبل الإرسال ما سيُقرأ وما لا يُقرأ.',
          'The user gives the assistant a file or a picture to ask about, and knows before sending what will and will not be read.'
        ),
        sections: both(
          [
            'الإرفاق بالمفتاح أو بالسحب إلى الحقل أو باللصق',
            'شرائح الملفات فوق الحقل: الاسم، النوع، الحجم، شريط التقدم، وإزالة',
            'الأنواع والحدود ظاهرة في نافذة الإرفاق (PDF وWord وExcel وCSV والصور، 10 ملفات، 20 ميغابايت للملف)',
            'الإجابة تذكر رقم الصفحة أو الورقة التي أخذت منها',
            'ملفات المحادثة في قائمة الرأس، وتُحذف مع المحادثة'
          ],
          [
            'Attach with the key, by dragging onto the field, or by pasting',
            'File chips above the field: name, type, size, a progress bar, and remove',
            'Types and limits shown in the attach window (PDF, Word, Excel, CSV and pictures; 10 files, 20 MB each)',
            'The answer names the page or the sheet it took from',
            'The conversation’s files in the header menu; they are deleted with the conversation'
          ]
        ),
        states: both(
          [
            ['يُرفع', 'شريط تقدم لكل ملف، والإرسال ينتظر حتى تكتمل كلها.'],
            ['مرفوض', 'الملف الكبير أو غير المدعوم يُرفض قبل الرفع، مع ذكر الحد أو الأنواع المسموحة.'],
            ['لا نص فيه', 'ملف ممسوح ضوئيًا بلا نص: تنبيه أن المساعد سيقرؤه كصورة وقد يخطئ.']
          ],
          [
            ['Uploading', 'A progress bar per file; sending waits until all are done.'],
            [
              'Refused',
              'A file too big or not supported is refused before uploading, naming the limit or the allowed types.'
            ],
            ['No text', 'A scanned file with no text: a note that the assistant will read it as a picture and may err.']
          ]
        ),
        acceptance: both(
          [
            'ملف أكبر من الحد لا يبدأ رفعه، والرسالة تذكر الحد بالميغابايت.',
            'إزالة شريحة قبل الإرسال تلغي رفعها، ولا يصل الملف إلى المساعد.'
          ],
          [
            'A file over the limit never starts uploading, and the message names the limit in MB.',
            'Removing a chip before sending cancels its upload, and the file never reaches the assistant.'
          ]
        )
      }),
      screen('models', {
        name: both('اختيار النموذج والأدوات', 'Model and tools'),
        purpose: both(
          'يختار المستخدم بين إجابة أسرع وإجابة أعمق، ويشغّل البحث في الإنترنت، وهو يعرف أثر ذلك على حدّه.',
          'The user picks between a faster and a deeper answer and turns web search on, knowing what that does to the limit.'
        ),
        sections: both(
          [
            'قائمة من الرأس: النماذج، لكل نموذج سطر يصف متى يناسب',
            'علامة على النموذج الذي يستهلك من الحد أكثر',
            'مفتاح «البحث في الإنترنت» مع شرح أن الإجابة ستذكر مصادرها',
            'النماذج غير المتاحة في الخطة ظاهرة ومقفلة مع «ترقية»'
          ],
          [
            'A menu from the header: the models, each with a line on when it fits',
            'A mark on the model that uses more of the limit',
            'A «Search the web» switch, explaining that the answer will cite its sources',
            'Models not in the plan shown, locked, with «Upgrade»'
          ]
        ),
        states: both(
          [
            ['مقفل', 'نموذج خارج الخطة يفتح شرح الخطة، ولا يغيّر النموذج الحالي.'],
            ['مشغول', 'إن كان النموذج مزدحمًا: رسالة تقترح نموذجًا آخر ولا تُضيّع السؤال.']
          ],
          [
            ['Locked', 'A model outside the plan opens the plan’s explanation and does not change the current model.'],
            ['Busy', 'When the model is overloaded: a message suggesting another model, without losing the question.']
          ]
        ),
        acceptance: both(
          [
            'تغيير النموذج وسط المحادثة يسري على الرسالة التالية فقط، وكل إجابة تذكر النموذج الذي كتبها.',
            'حين يكون البحث مفعّلًا، كل معلومة من الإنترنت لها رقم مصدر يفتح الصفحة في نافذة جديدة.'
          ],
          [
            'Changing the model mid-conversation applies from the next message only, and each answer names the model that wrote it.',
            'With web search on, every fact from the web has a source number that opens the page in a new tab.'
          ]
        )
      }),
      screen('share', {
        name: both('مشاركة محادثة', 'Share a conversation'),
        purpose: both(
          'يشارك المستخدم محادثة برابط للقراءة فقط، ويعرف بالضبط ما سيراه غيره، ويلغي الرابط متى شاء.',
          'The user shares a conversation by a read-only link, knows exactly what others will see, and revokes the link at any time.'
        ),
        sections: both(
          [
            'نافذة المشاركة: معاينة ما سيظهر، وأن الملفات المرفقة لا تُشارك',
            'خيار إظهار الاسم أو إخفاؤه',
            '«إنشاء رابط» ثم «نسخ الرابط»',
            'صفحة القارئ: المحادثة للقراءة فقط مع «ابدأ محادثتك» ولا حقل كتابة فيها',
            '«الروابط المشتركة» في الإعدادات: كل رابط وتاريخه وحذفه'
          ],
          [
            'The share window: a preview of what will show, and that attached files are not shared',
            'A choice to show or hide the name',
            '«Create link», then «Copy link»',
            'The reader’s page: the conversation read-only, with «Start your own chat» and no writing field',
            '«Shared links» in settings: each link, its date, and delete'
          ]
        ),
        states: both(
          [
            ['نُسخ', 'رسالة قصيرة أن الرابط نُسخ وأنه يُظهر المحادثة حتى هذه الرسالة فقط.'],
            ['أُلغي', 'من يفتح رابطًا ملغى يرى «حُذف هذا الرابط» دون أي جزء من المحادثة.']
          ],
          [
            ['Copied', 'A short message that the link was copied and shows the conversation up to this message only.'],
            ['Revoked', 'Someone opening a revoked link sees «This link was removed» and no part of the conversation.']
          ]
        ),
        acceptance: both(
          [
            'الرسائل المضافة بعد إنشاء الرابط لا تظهر فيه.',
            'حذف الرابط يجعله لا يعمل فورًا، وصفحته لا تُفهرس في محركات البحث.'
          ],
          [
            'Messages added after the link was made do not show in it.',
            'Deleting the link stops it working at once, and its page is not indexed by search engines.'
          ]
        )
      }),
      screen('feedback', {
        name: both('تقييم الإجابة والإبلاغ', 'Rating an answer and reporting'),
        purpose: both(
          'يقول المستخدم إن كانت الإجابة نافعة أو خاطئة بنقرة، ويعرف من سيقرأ ما يرسله.',
          'The user says with one tap whether an answer helped or was wrong, and knows who will read what they send.'
        ),
        sections: both(
          [
            'أعجبني ولم يعجبني تحت كل إجابة',
            'بعد «لم يعجبني»: سبب اختياري (غير صحيحة، لم تتبع طلبي، ناقصة، غير آمنة)',
            'نص اختياري',
            'سطر واضح: هل ستُرفق المحادثة بالتقييم ويقرؤها فريق المراجعة'
          ],
          [
            'Thumbs up and down under each answer',
            'After thumbs down: an optional reason (wrong, did not follow my request, incomplete, unsafe)',
            'An optional text',
            'A clear line: whether the conversation goes with the rating and is read by the review team'
          ]
        ),
        states: both(
          [['أُرسل', '«شكرًا، وصلنا تقييمك» وتغلق النافذة، والمفتاح يبقى ملوّنًا ويمكن تغييره.']],
          [['Sent', '«Thanks, we got your rating»; the window closes and the key stays filled and can be changed.']]
        ),
        acceptance: both(
          [
            'التقييم يُرسل بنقرة واحدة دون سبب أو نص.',
            'النافذة تذكر قبل الإرسال إن كانت المحادثة ستُرفق، ولا تُرفق إلا بموافقة.'
          ],
          [
            'A rating is sent with one tap, with no reason or text.',
            'The window says before sending whether the conversation goes with it, and it goes only with consent.'
          ]
        )
      }),
      screen('usage', {
        name: both('الخطة والاستخدام', 'Plan and usage'),
        purpose: both(
          'يعرف المستخدم كم بقي له ومتى يتجدد، ويرقّي خطته ويدفع ويجد فواتيره.',
          'The user knows how much is left and when it resets, upgrades the plan, pays and finds the invoices.'
        ),
        sections: both(
          [
            'الخطة الحالية وما فيها (النماذج، الملفات، عدد الرسائل)',
            'الرسائل المستعملة من الحد ووقت التجدد بالساعة المحلية',
            'مقارنة الخطط بالريال شاملة ضريبة القيمة المضافة 15%، شهريًا أو سنويًا',
            'الدفع: مدى، فيزا، ماستركارد، Apple Pay، STC Pay',
            'الفواتير: فاتورة ضريبية مبسطة برمز QR لكل دفعة، تُفتح وتُنزَّل PDF',
            'إلغاء التجديد مع ذكر آخر يوم في الخطة المدفوعة'
          ],
          [
            'The current plan and what it includes (models, files, number of messages)',
            'Messages used from the limit and the reset time in local time',
            'Plan comparison in SAR including 15% VAT, monthly or yearly',
            'Payment: mada, Visa, Mastercard, Apple Pay, STC Pay',
            'Invoices: a simplified tax invoice with a QR mark for each payment, opened and downloaded as PDF',
            'Cancel renewal, naming the last day of the paid plan'
          ]
        ),
        states: both(
          [
            ['قريب من الحد', 'عند 80% شريط تنبيه هادئ يذكر العدد الباقي.'],
            ['جارٍ الدفع', 'المفتاح مشغول ولا يُدفع مرتين، والخطة تتغير فور نجاح الدفع.'],
            ['رُفض الدفع', 'رسالة واضحة، والخطة كما هي.']
          ],
          [
            ['Near the limit', 'At 80% a calm bar gives the number left.'],
            ['Paying', 'The key is busy and nothing is paid twice; the plan changes as soon as the payment succeeds.'],
            ['Payment declined', 'A clear message; the plan stays as it was.']
          ]
        ),
        acceptance: both(
          [
            'العدّاد يطابق ما يحسبه الخادم بعد كل رسالة، ووقت التجدد بتوقيت جهاز المستخدم.',
            'كل فاتورة تذكر الرقم الضريبي للشركة وضريبة 15% ورمز QR يُقرأ.'
          ],
          [
            'The counter matches the server after every message, and the reset time is in the user’s device time.',
            'Every invoice names the company’s VAT number, the 15% VAT and a readable QR mark.'
          ]
        )
      }),
      screen('settings', {
        name: both('الإعدادات والخصوصية', 'Settings and privacy'),
        purpose: both(
          'يضبط المستخدم طريقة الإجابة، ويتحكم في بياناته: ما يُحفظ، وما يُتذكَّر، وما يُستعمل، وما يُحذف.',
          'The user sets how answers are written and controls their data: what is kept, remembered, used and deleted.'
        ),
        sections: both(
          [
            'لغة الإجابات ونبرتها، وتعليمات مخصّصة («ماذا يعرف عنك؟ وكيف يجيب؟») بحد أحرف ظاهر',
            'الذاكرة إن كانت مفعّلة: قائمة ما يتذكّره، حذف بند أو الكل، ومفتاح إيقافها',
            'حفظ السجل: تشغيل أو إيقاف، والمحادثات المؤقتة',
            '«تحسين النموذج بمحادثاتي»: مطفأ مبدئيًا مع شرح بجملتين',
            'تنزيل بياناتي: ملف بكل المحادثات والإعدادات يصل رابطه بالبريد',
            'حذف كل المحادثات، وحذف الحساب',
            'المظهر: الوضع الداكن، حجم الخط، وهل يرسل Enter'
          ],
          [
            'Answer language and tone, and custom instructions («What should it know about you? How should it answer?») with a visible character limit',
            'Memory, when on: the list of what it remembers, delete one or all, and a switch to turn it off',
            'Keep history: on or off, and temporary chats',
            '«Improve the model with my chats»: off by default, explained in two sentences',
            'Download my data: a file with every conversation and setting, its link sent by email',
            'Delete all conversations, and delete the account',
            'Look: dark mode, text size, and whether Enter sends'
          ]
        ),
        states: both(
          [
            ['يُجهَّز الملف', '«نجهّز ملفك وسنرسل الرابط حين يجهز»، والرابط صالح 24 ساعة.'],
            ['تأكيد الحذف', 'نافذة تقول إن الحذف لا يمكن التراجع عنه، ولا يُفعَّل مفتاحها حتى يكتب المستخدم «حذف».']
          ],
          [
            [
              'Preparing the file',
              '«We are preparing your file and will send the link when ready»; the link works for 24 hours.'
            ],
            [
              'Confirm deletion',
              'A window saying the deletion cannot be undone; its key stays disabled until the user types «delete».'
            ]
          ]
        ),
        acceptance: both(
          [
            'المحادثة المؤقتة لا تظهر في السجل بعد إغلاقها، ولا تُستعمل في التحسين ولا الذاكرة.',
            'بعد «حذف كل المحادثات» يظهر السجل فارغًا، والبحث لا يجد شيئًا منها.'
          ],
          [
            'A temporary chat does not show in the history once closed, and is used for neither improvement nor memory.',
            'After «Delete all conversations» the history shows empty, and search finds nothing from them.'
          ]
        )
      }),
      screen('team', {
        name: both('إدارة الفريق', 'Team admin'),
        purpose: both(
          'يدير مدير الفريق الأعضاء والمقاعد والسياسات، ويتابع الاستخدام دون الاطلاع على المحادثات.',
          'The team admin manages members, seats and policies, and follows usage without seeing conversations.'
        ),
        sections: both(
          [
            'الأعضاء: الاسم، البريد، الدور (مالك، مدير، عضو)، آخر نشاط، والمقاعد المستعملة من المشتراة',
            'دعوة بالبريد، أو عدة رسائل بريد معًا',
            'السياسات: السماح برفع الملفات، بالروابط العامة، وبأي النماذج',
            'الاستخدام لكل عضو (عدد الرسائل والملفات) بتصفية التاريخ، وتصديره CSV',
            'سجل التغييرات: من غيّر ماذا ومتى، ولا يُحذف',
            'إزالة عضو: تنتقل محادثاته أو تُحذف حسب ما يختاره المدير بعد تأكيد'
          ],
          [
            'Members: name, email, role (owner, admin, member), last active, and seats used of those bought',
            'Invite by email, or several emails at once',
            'Policies: allow file uploads, public links, and which models',
            'Usage per member (messages and files) with a date filter, exported as CSV',
            'The change log: who changed what and when; it cannot be deleted',
            'Remove a member: their conversations move or are deleted as the admin chooses, after a confirmation'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'العضو العادي لا يرى هذه الصفحة ولا رابطها.'],
            ['المقاعد ممتلئة', 'الدعوة معطّلة مع «أضف مقاعد».']
          ],
          [
            ['No access', 'A plain member sees neither this page nor its link.'],
            ['Seats full', 'Inviting is disabled, with «Add seats».']
          ]
        ),
        acceptance: both(
          [
            'لا توجد في لوحة المدير أي طريقة لقراءة نص محادثة عضو.',
            'كل تغيير في الأدوار أو السياسات يُسجَّل باسم من غيّره ووقته.'
          ],
          [
            'Nothing in the admin pages lets anyone read a member’s conversation text.',
            'Every change to roles or policies is logged with who made it and when.'
          ]
        )
      })
    ],
    features: [
      [
        'streaming',
        true,
        both('الإجابة وهي تُكتب', 'Streaming answers'),
        both(
          'تظهر الإجابة كلمة بكلمة مع «إيقاف» و«متابعة» و«إعادة التوليد»، وما كُتب لا يضيع إن انقطع الاتصال.',
          'The answer shows word by word with «Stop», «Continue» and «Regenerate»; what was written is not lost if the connection drops.'
        )
      ],
      [
        'history',
        true,
        both('حفظ المحادثات والبحث فيها', 'Saved conversations and search'),
        both(
          'السجل بالتاريخ مع التثبيت والأرشفة وإعادة التسمية والحذف مع التراجع، والبحث في نصوص الرسائل.',
          'History by date with pin, archive, rename and delete with undo, and search in message text.'
        )
      ],
      [
        'files',
        true,
        both('الملفات والصور', 'Files and pictures'),
        both(
          'إرفاق PDF وWord وExcel وCSV والصور بحدود ظاهرة، والإجابة تذكر الصفحة التي أخذت منها.',
          'Attach PDF, Word, Excel, CSV and pictures within shown limits; the answer names the page it took from.'
        )
      ],
      [
        'webSearch',
        true,
        both('البحث في الإنترنت والمصادر', 'Web search and sources'),
        both(
          'يبحث المساعد في الإنترنت حين يُطلب، ويضع رقم مصدر عند كل معلومة، والمصادر مسرودة تحت الإجابة.',
          'The assistant searches the web when asked and puts a source number at each fact, with the sources listed under the answer.'
        )
      ],
      [
        'models',
        true,
        both('اختيار النموذج', 'Model choice'),
        both(
          'قائمة نماذج في الرأس، لكل نموذج وصف بسطر، والمقفل في الخطة ظاهر مع «ترقية».',
          'A model menu in the header, each with a one-line description; those locked in the plan show with «Upgrade».'
        )
      ],
      [
        'share',
        true,
        both('المشاركة برابط', 'Sharing by link'),
        both(
          'رابط للقراءة فقط يُظهر المحادثة حتى لحظة إنشائه، بلا ملفات، ويُلغى من الإعدادات.',
          'A read-only link that shows the conversation up to when it was made, without files, revoked from settings.'
        )
      ],
      [
        'plans',
        true,
        both('الخطط وحدود الاستخدام', 'Plans and usage limits'),
        both(
          'حدّ رسائل يتجدد بوقت ظاهر، وخطط مدفوعة بالريال شاملة الضريبة 15%، وفاتورة ضريبية مبسطة برمز QR.',
          'A message limit that resets at a shown time, paid plans in SAR including 15% VAT, and a simplified tax invoice with a QR mark.'
        )
      ],
      [
        'team',
        true,
        both('مساحة الفريق', 'Team workspace'),
        both(
          'أعضاء وأدوار ومقاعد وسياسات وسجل تغييرات، والمدير يرى أعداد الاستخدام لا المحادثات.',
          'Members, roles, seats, policies and a change log; the admin sees usage counts, not conversations.'
        )
      ],
      [
        'memory',
        false,
        both('الذاكرة بين المحادثات', 'Memory across chats'),
        both(
          'يتذكّر المساعد ما يطلب المستخدم تذكّره، ويقول «حُفظ في الذاكرة» كل مرة، والقائمة تُراجع وتُحذف من الإعدادات.',
          'The assistant remembers what the user asks it to, says «Saved to memory» each time, and the list is reviewed and deleted in settings.'
        )
      ],
      [
        'voice',
        false,
        both('الصوت', 'Voice'),
        both(
          'الكتابة بالصوت في الحقل (يُراجَع النص قبل الإرسال) وقراءة الإجابة بصوت مسموع، بالعربية والإنجليزية.',
          'Dictation into the field (the text is reviewed before sending) and reading the answer aloud, in Arabic and English.'
        )
      ]
    ],
    data: [
      [
        'users',
        null,
        both('المستخدمون', 'Users'),
        both(
          'الاسم، البريد أو الجوال، لغة الإجابات، التعليمات المخصّصة، حفظ السجل (نعم/لا)، موافقة التحسين وتاريخها، الخطة، ما يتذكّره المساعد إن فُعّلت الذاكرة؛ بيانات شخصية تحت نظام حماية البيانات الشخصية: تُصدَّر وتُحذف بطلب صاحبها',
          'Name, email or mobile, answer language, custom instructions, keep history (yes/no), improvement consent and its date, plan, what the assistant remembers when memory is on; personal data under the PDPL: exported and deleted at the owner’s request'
        )
      ],
      [
        'conversations',
        null,
        both('المحادثات', 'Conversations'),
        both(
          'المعرّف، صاحبها، العنوان، مثبّتة، مؤرشفة، مؤقتة، النموذج، تاريخ الإنشاء وآخر تعديل، تاريخ الحذف (تُمحى نهائيًا بعد 30 يومًا)',
          'Id, owner, title, pinned, archived, temporary, model, created and last changed, deleted at (erased for good after 30 days)'
        )
      ],
      [
        'messages',
        null,
        both('الرسائل', 'Messages'),
        both(
          'المحادثة، المرسِل (المستخدم أو المساعد)، النص، الرسالة الأصل ورقم النسخة، النموذج، الحالة (مكتملة، أُوقفت، انقطعت، رُفضت)، المصادر، عدد الوحدات المستهلكة، التقييم (أعجبني/لم يعجبني، السبب، النص، إرفاق المحادثة بموافقة)، الوقت',
          'Conversation, sender (user or assistant), text, parent message and version number, model, status (complete, stopped, cut off, refused), sources, units used, rating (up/down, reason, text, conversation attached with consent), time'
        )
      ],
      [
        'files',
        'files',
        both('الملفات المرفقة', 'Attached files'),
        both(
          'الاسم، النوع، الحجم، صاحبها، المحادثة، حالة قراءة النص، وتُحذف مع المحادثة',
          'Name, type, size, owner, conversation, text-reading status; deleted with the conversation'
        )
      ],
      [
        'sharedLinks',
        'share',
        both('الروابط المشتركة', 'Shared links'),
        both(
          'المحادثة، آخر رسالة مشمولة، الرمز السري للرابط، إظهار الاسم، تاريخ الإنشاء، أُلغي أم لا',
          'Conversation, last message included, the link’s secret token, show name, created, revoked or not'
        )
      ],
      [
        'billing',
        'plans',
        both('الاستخدام والمدفوعات', 'Usage and payments'),
        both(
          'المستخدم، الخطة، بداية فترة الحد، الرسائل المستعملة، وقت التجدد؛ الدفعات: المبلغ بالريال، ضريبة 15%، رقم الفاتورة، رمز QR، طريقة الدفع (دون رقم البطاقة كاملًا)، الحالة',
          'User, plan, limit window start, messages used, reset time; payments: amount in SAR, 15% VAT, invoice number, QR mark, payment method (never the full card number), status'
        )
      ],
      [
        'workspace',
        'team',
        both('مساحة الفريق', 'Team workspace'),
        both(
          'الاسم، المقاعد، الأعضاء وأدوارهم، الدعوات، السياسات (الملفات، الروابط العامة، النماذج)، سجل التغييرات (من، ماذا، متى)',
          'Name, seats, members and their roles, invitations, policies (files, public links, models), the change log (who, what, when)'
        )
      ]
    ],
    nav: both(
      [
        'على الويب: عمود جانبي فيه «محادثة جديدة» والبحث وسجل المحادثات، وفي أسفله قائمة الحساب (الإعدادات، الخطة، الفريق، الخروج)؛ والمحادثة في الوسط.',
        'على الجوال: المحادثة تملأ الشاشة، والسجل درج من جهة البداية، و«محادثة جديدة» في الشريط العلوي.',
        'المسار الرئيسي: الدخول ← محادثة جديدة ← المحادثة ← (مشاركة أو تقييم)؛ ومن السجل تُفتح المحادثة حيث توقفت.',
        'لوحة المفاتيح: Ctrl/Cmd+K للبحث، Ctrl/Cmd+Shift+O لمحادثة جديدة، Esc يوقف الإجابة، والسهم للأعلى في حقل فارغ يعدّل آخر سؤال.',
        'الرابط المشترك يُفتح دون حساب للقراءة فقط، وصفحات إدارة الفريق لا تظهر إلا للمدير والمالك.'
      ],
      [
        'On the web: a side column with «New chat», search and the conversation history, with the account menu at its foot (settings, plan, team, sign out); the conversation in the middle.',
        'On a phone: the conversation fills the screen, the history is a drawer from the start side, and «New chat» is in the top bar.',
        'The main path: sign in → new chat → conversation → (share or rate); from the history a conversation opens where it stopped.',
        'Keyboard: Ctrl/Cmd+K to search, Ctrl/Cmd+Shift+O for a new chat, Esc stops the answer, and the up arrow in an empty field edits the last question.',
        'A shared link opens read-only without an account, and the team admin pages show only to admins and the owner.'
      ]
    ),
    copy: [
      ['greeting', null, both('مرحبًا {name}، بماذا أساعدك اليوم؟', 'Hello {name}, how can I help today?')],
      [
        'disclaimer',
        null,
        both('قد يخطئ المساعد. تحقّق من المعلومات المهمة.', 'The assistant can make mistakes. Check important facts.')
      ],
      ['stopped', null, both('أُوقفت الإجابة.', 'Answer stopped.')],
      [
        'cutOff',
        null,
        both(
          'انقطعت الإجابة قبل أن تكتمل. ما كُتب محفوظ.',
          'The answer was cut off before it finished. What was written is kept.'
        )
      ],
      ['retry', null, both('أعد المحاولة', 'Try again')],
      [
        'refused',
        null,
        both(
          'لا أستطيع المساعدة في هذا الطلب، لكن يسعدني أن أساعدك في غيره.',
          'I can’t help with this request, but I’m glad to help with something else.'
        )
      ],
      ['copied', null, both('نُسخ.', 'Copied.')],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. رسالتك محفوظة وستُرسل حين يعود.',
          'You are offline. Your message is kept and will be sent when you are back.'
        )
      ],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'emptyHistory',
        'history',
        both(
          'لا محادثات بعد. ابدأ محادثة جديدة وستجدها هنا.',
          'No conversations yet. Start a new chat and you will find it here.'
        )
      ],
      ['emptySearch', 'history', both('لا محادثات فيها «{q}».', 'No conversations with «{q}».')],
      ['deleted', 'history', both('حُذفت المحادثة.', 'Conversation deleted.')],
      ['limitNear', 'plans', both('بقيت لك {n} رسائل حتى الساعة {time}.', '{n} messages left until {time}.')],
      [
        'limitReached',
        'plans',
        both(
          'وصلت إلى حدّ الرسائل. يتجدد الساعة {time}، أو رقِّ خطتك.',
          'You have reached the message limit. It resets at {time}, or upgrade your plan.'
        )
      ],
      [
        'fileTooBig',
        'files',
        both('الملف «{file}» أكبر من {max} ميغابايت.', 'The file «{file}» is larger than {max} MB.')
      ],
      [
        'fileType',
        'files',
        both(
          'لا يُقرأ هذا النوع. المسموح: PDF وWord وExcel وCSV والصور.',
          'This type cannot be read. Allowed: PDF, Word, Excel, CSV and pictures.'
        )
      ],
      [
        'linkCopied',
        'share',
        both(
          'نُسخ الرابط. من يفتحه يرى المحادثة حتى هذه الرسالة فقط.',
          'Link copied. Anyone who opens it sees the conversation up to this message only.'
        )
      ]
    ]
  };
});

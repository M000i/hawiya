/*
 * The community (catalog plan, phase 2, batch 3, 2026-12-07): a web app and a phone app where members post in
 * groups, comment, follow each other, chat live, meet at events, and moderators keep it safe. Its users, screens,
 * features, data, navigation and ready texts; js/core/blueprints.js holds its name and project types and loads this
 * file when the community is chosen. Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'community',
    summary: both(
      'مجتمع يكتب فيه الأعضاء منشورات في مجموعات، ويعلّقون ويتابعون بعضهم ويتحادثون مباشرة ويلتقون في فعاليات، ويحفظ المشرفون سلامته بالبلاغات والحظر والقواعد.',
      'A community where members post in groups, comment, follow each other, chat live and meet at events, while moderators keep it safe with reports, blocking and rules.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يقرأ المجموعات العامة ومنشوراتها دون حساب، ولا يكتب ولا يتفاعل.',
          'Reads public groups and their posts without an account; cannot write or react.'
        )
      ],
      [
        'member',
        both('عضو', 'Member'),
        both(
          'ينضم إلى المجموعات، ويكتب ويعلّق ويتفاعل، ويتابع ويراسل، ويُبلغ ويحظر.',
          'Joins groups, posts, comments and reacts, follows and messages, reports and blocks.'
        )
      ],
      [
        'moderator',
        both('مشرف', 'Moderator'),
        both(
          'يراجع البلاغات في مجموعاته، ويخفي المخالف ويكتم المخالفين، ويعدّل قواعد المجموعة.',
          'Reviews reports in their groups, hides what breaks the rules, mutes those who do, and edits the group’s rules.'
        )
      ],
      [
        'admin',
        both('مدير المجتمع', 'Community admin'),
        both(
          'ينشئ المجموعات ويعيّن المشرفين، ويضع قواعد المجتمع العامة، ويرى سجل الإشراف كله.',
          'Creates groups and appoints moderators, sets the community-wide rules, and sees the whole moderation log.'
        )
      ]
    ],
    screens: [
      screen('feed', {
        required: true,
        name: both('الرئيسية: آخر المنشورات', 'Home feed'),
        purpose: both(
          'يرى العضو منشورات مجموعاته ومن يتابعهم، الأحدث أولًا، ويتفاعل معها دون أن يغادر الصفحة.',
          'The member sees posts from their groups and the people they follow, newest first, and reacts without leaving the page.'
        ),
        sections: both(
          [
            'الرأس: الشعار، البحث، الإشعارات بعدد غير المقروء، الرسائل، الحساب',
            '«اكتب منشورًا» في الأعلى يفتح شاشة الكتابة',
            'تبويبان: «الأحدث» و«الأكثر تفاعلًا»',
            'بطاقة المنشور: الكاتب، المجموعة، الوقت، النص، الصور، التفاعلات، عدد التعليقات، «⋯» (حفظ، إبلاغ، كتم الكاتب)',
            'شريط «منشورات جديدة» أعلى القائمة حين تصل منشورات، دون أن تقفز القائمة',
            'على الجوال: شريط سفلي (الرئيسية، المجموعات، الرسائل، الإشعارات، الحساب)'
          ],
          [
            'Header: logo, search, notifications with the unread count, messages, account',
            '«Write a post» at the top, opening the composer',
            'Two tabs: «Latest» and «Most active»',
            'The post card: author, group, time, text, pictures, reactions, comment count, «⋯» (save, report, mute the author)',
            'A «New posts» bar at the top when posts arrive, without the list jumping',
            'On a phone: a bottom bar (home, groups, messages, notifications, account)'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس بطاقة المنشور، لا قفز في الصفحة.'],
            ['فارغة', 'للعضو الجديد: «انضم إلى مجموعات لترى منشوراتها» مع مجموعات مقترحة.'],
            ['دون اتصال', 'آخر ما حُمّل يبقى ظاهرًا مع شريط «دون اتصال».']
          ],
          [
            ['Loading', 'Grey skeletons the size of a post card; the page does not jump.'],
            ['Empty', 'For a new member: «Join groups to see their posts», with suggested groups.'],
            ['Offline', 'What was loaded last stays on screen, with an «Offline» bar.']
          ]
        ),
        acceptance: both(
          [
            'منشور من عضو محظور أو مكتوم لا يظهر في الصفحة أبدًا.',
            'وصول منشورات جديدة لا يحرّك ما يقرؤه العضو؛ تظهر حين يضغط شريط «منشورات جديدة».'
          ],
          [
            'A post by a blocked or muted member never shows in the feed.',
            'New posts never move what the member is reading; they show when the «New posts» bar is pressed.'
          ]
        )
      }),
      screen('groups', {
        required: true,
        preview: 'chat',
        name: both('المجموعات: تصفّح وانضمام', 'Groups: browse and join'),
        purpose: both(
          'يجد العضو مجموعات تهمّه وينضم إليها، أو ينشئ مجموعة جديدة.',
          'The member finds groups they care about and joins them, or creates a new one.'
        ),
        sections: both(
          [
            'بحث في المجموعات بالاسم والوصف',
            'بطاقة المجموعة: الاسم، الوصف، عدد الأعضاء، عامة أو خاصة، «انضمام» أو «فتح»',
            '«مجموعاتي» أولًا ثم المجموعات المقترحة',
            'قواعد المجموعة تظهر قبل الانضمام، ويوافق عليها العضو بزر',
            'إنشاء مجموعة: الاسم (لا يتكرر)، الوصف، عامة أو خاصة'
          ],
          [
            'Search groups by name and description',
            'The group card: name, description, member count, public or private, «Join» or «Open»',
            '«My groups» first, then suggested groups',
            'The group’s rules show before joining, and the member agrees with a key',
            'Create a group: name (never repeated), description, public or private'
          ]
        ),
        states: both(
          [
            ['لا نتائج', '«لا مجموعة بهذا الاسم» مع «أنشئ مجموعة».'],
            ['مجموعة خاصة', 'الزر «اطلب الانضمام»، ثم يبقى «بانتظار الموافقة» حتى يقرّر المشرف.'],
            ['اسم مكرر', 'خطأ عند حقل الاسم أثناء الكتابة، وزر الإنشاء معطّل.']
          ],
          [
            ['No results', '«No group by that name», with «Create a group».'],
            ['Private group', 'The key says «Ask to join», then «Waiting for approval» until a moderator decides.'],
            ['Name taken', 'An error at the name field while typing, and the create key is off.']
          ]
        ),
        acceptance: both(
          [
            'الانضمام إلى مجموعة عامة يضيفها إلى «مجموعاتي» فورًا دون إعادة تحميل.',
            'لا تُنشأ مجموعتان بالاسم نفسه، والخطأ يظهر قبل الضغط على «إنشاء».'
          ],
          [
            'Joining a public group adds it to «My groups» at once, without a reload.',
            'Two groups never get the same name, and the error shows before «Create» is pressed.'
          ]
        )
      }),
      screen('channel', {
        preview: 'chat',
        name: both('المجموعة وقنواتها', 'A group and its channels'),
        purpose: both(
          'مكان المجموعة: منشوراتها وقنواتها وأعضاؤها وقواعدها المثبّتة.',
          'The group’s own place: its posts, channels, members and pinned rules.'
        ),
        sections: both(
          [
            'رأس المجموعة: الاسم، الوصف، عدد الأعضاء (يفتح قائمتهم)، الإشعارات (الكل، الإشارات، لا شيء)',
            'القنوات داخل المجموعة، مثل: عام، أسئلة، إعلانات',
            'المثبّت: القواعد والإعلانات',
            'المنشورات بفواصل الأيام، وخط «جديد» عند أول غير مقروء',
            '«مغادرة المجموعة» في قائمة «⋯»'
          ],
          [
            'The group header: name, description, member count (opens the list), notifications (all, mentions, nothing)',
            'The channels inside the group, such as general, questions, announcements',
            'Pinned: the rules and announcements',
            'Posts under day dividers, with a «New» line at the first unread one',
            '«Leave group» in the «⋯» menu'
          ]
        ),
        states: both(
          [
            ['لست عضوًا', 'يرى الزائر المحتوى العام وزر «انضمام» مكان حقل الكتابة.'],
            ['قناة الإعلانات', 'الكتابة للمشرفين فقط، ويرى الأعضاء سطر «للقراءة فقط».']
          ],
          [
            ['Not a member', 'A visitor sees the public content and a «Join» key where the composer would be.'],
            ['Announcements', 'Only moderators write; members see a «Read only» line.']
          ]
        ),
        acceptance: both(
          [
            'العودة إلى المجموعة تفتحها عند أول منشور غير مقروء.',
            'كتم المجموعة يوقف إشعاراتها، ويبقي عدد غير المقروء ظاهرًا بجانب اسمها.'
          ],
          [
            'Coming back to a group opens it at the first unread post.',
            'Muting a group stops its notifications, and its unread count still shows beside its name.'
          ]
        )
      }),
      screen('post', {
        required: true,
        preview: 'chat',
        name: both('المنشور وتعليقاته', 'A post and its comments'),
        purpose: both(
          'يقرأ العضو المنشور كاملًا، ويعلّق ويرد على التعليقات.',
          'The member reads the whole post, comments, and replies to comments.'
        ),
        sections: both(
          [
            'المنشور: الكاتب وصورته، المجموعة، الوقت، «مُعدَّل» إن عُدّل، النص، الصور أو الرابط بمعاينته، التصويت',
            'التفاعلات: رموز بعددها، والضغط يضيف تفاعلك أو يزيله',
            'التعليقات بالأقدم أولًا، والرد يظهر تحت تعليقه بمستوى واحد',
            'حقل التعليق مع @ للإشارة إلى عضو',
            '«⋯» على المنشور وعلى كل تعليق: نسخ الرابط، التعديل والحذف لصاحبه، الإبلاغ لغيره'
          ],
          [
            'The post: author and photo, group, time, «edited» if it was, text, pictures or a link with its preview, a poll',
            'Reactions: icons with counts; a tap adds or removes yours',
            'Comments oldest first; a reply shows under its comment, one level deep',
            'The comment field, with @ to mention a member',
            '«⋯» on the post and on each comment: copy link, edit and delete for its author, report for others'
          ]
        ),
        states: both(
          [
            ['لا تعليقات', '«لا تعليقات بعد. كن أول من يعلّق.» والتركيز في حقل التعليق.'],
            ['محذوف', '«حذف الكاتب هذا المنشور» مكانه، والرابط إليه لا ينكسر.'],
            ['أخفاه المشرف', 'يرى الكاتب «أخفاه المشرف» والقاعدة التي خالفها، ولا يراه غيره.']
          ],
          [
            ['No comments', '«No comments yet. Be the first.», with the focus in the comment field.'],
            ['Deleted', '«The author deleted this post» in its place; links to it do not break.'],
            [
              'Hidden by a moderator',
              'The author sees «Hidden by a moderator» and the rule it broke; nobody else sees it.'
            ]
          ]
        ),
        acceptance: both(
          [
            'حذف التعليق يطلب تأكيدًا، ولا يحذف الردود عليه بل تبقى تحت «تعليق محذوف».',
            'الإشارة إلى عضو بـ@ ترسل له إشعارًا واحدًا، ولا ترسل شيئًا لمن حظر الكاتب.'
          ],
          [
            'Deleting a comment asks first, and does not delete its replies: they stay under «Comment deleted».',
            'Mentioning a member with @ sends them one notification, and nothing to someone who blocked the author.'
          ]
        )
      }),
      screen('compose', {
        name: both('كتابة منشور', 'Write a post'),
        purpose: both(
          'يكتب العضو منشورًا في مجموعة يختارها، بنص وصور أو تصويت.',
          'The member writes a post in a group they choose, with text and pictures or a poll.'
        ),
        sections: both(
          [
            'اختيار المجموعة (من مجموعاتي فقط)',
            'النص مع عدّاد الأحرف والإشارة بـ@',
            'إرفاق صور (حتى 4) مع وصف بديل لكل صورة',
            'تصويت: سؤال وخياران على الأقل ومدة',
            'تذكير بقواعد المجموعة تحت زر «نشر»'
          ],
          [
            'Choose the group (from my groups only)',
            'The text, with a character counter and @ mentions',
            'Attach pictures (up to 4), with alt text for each',
            'A poll: a question, two options at least, and how long it runs',
            'A reminder of the group’s rules under «Post»'
          ]
        ),
        states: both(
          [
            ['مسودة', 'ما كُتب يُحفظ إن أُغلقت الشاشة، ويعود عند فتحها.'],
            ['جارٍ الرفع', 'شريط تقدّم لكل صورة، و«نشر» ينتظر انتهاءها.'],
            ['مرفوض', 'صورة أكبر من الحد أو نص فوق العدد: خطأ عند الحقل وما كُتب باقٍ.']
          ],
          [
            ['Draft', 'What was typed is kept if the screen closes, and comes back when it opens.'],
            ['Uploading', 'A progress bar for each picture; «Post» waits until they finish.'],
            ['Rejected', 'A picture over the limit or text over the count: an error at the field, the text kept.']
          ]
        ),
        acceptance: both(
          [
            '«نشر» معطّل حتى يكون هناك نص أو صورة، والضغط عليه مرتين ينشر منشورًا واحدًا.',
            'إغلاق الشاشة بعد الكتابة يسأل: «حفظ مسودة أم تجاهل؟».'
          ],
          [
            '«Post» is off until there is text or a picture, and pressing it twice posts once.',
            'Closing the screen after typing asks: «Save a draft or discard?».'
          ]
        )
      }),
      screen('author', {
        preview: 'blog',
        name: both('الملف الشخصي والمتابعة', 'Profile and following'),
        purpose: both(
          'يعرّف بالعضو ومنشوراته، ومنه يتابعه غيره أو يراسله أو يحظره.',
          'Shows who a member is and what they posted; from it others follow, message or block them.'
        ),
        sections: both(
          [
            'الصورة والاسم والمعرّف @ ونبذة قصيرة',
            'الأرقام: المنشورات، المتابِعون، يتابع',
            '«متابعة» أو «إلغاء المتابعة»، و«رسالة»',
            'منشوراته، الأحدث أولًا',
            '«⋯»: كتم، حظر، إبلاغ',
            'في ملفك أنت: «تعديل الملف» والخصوصية (من يراسلني، من يرى متابعيّ)'
          ],
          [
            'Photo, name, @handle and a short bio',
            'Numbers: posts, followers, following',
            '«Follow» or «Unfollow», and «Message»',
            'Their posts, newest first',
            '«⋯»: mute, block, report',
            'On your own profile: «Edit profile» and privacy (who can message me, who sees my followers)'
          ]
        ),
        states: both(
          [
            ['محظور', 'لا يرى أحدكما منشورات الآخر، ويظهر «حظرت هذا العضو» مع «إلغاء الحظر».'],
            ['حساب خاص', 'يرى غير المتابِع الاسم والصورة فقط، وزر «طلب متابعة».'],
            ['لا منشورات', '«لم ينشر شيئًا بعد.» مكان القائمة.']
          ],
          [
            ['Blocked', 'Neither sees the other’s posts; «You blocked this member» shows with «Unblock».'],
            ['Private account', 'Non-followers see only the name and photo, and a «Request to follow» key.'],
            ['No posts', '«Nothing posted yet.» in place of the list.']
          ]
        ),
        acceptance: both(
          [
            'المتابعة وإلغاؤها يحدّثان العدد فورًا، والضغط السريع مرتين لا يكرّرها.',
            'العضو المحظور لا يستطيع مراسلة من حظره ولا الإشارة إليه ولا التعليق على منشوراته.'
          ],
          [
            'Following and unfollowing update the count at once; a quick double press does not repeat it.',
            'A blocked member cannot message, mention or comment on the posts of whoever blocked them.'
          ]
        )
      }),
      screen('messages', {
        required: true,
        preview: 'chat',
        name: both('الرسائل والمحادثة', 'Messages and chat'),
        purpose: both(
          'يتحادث الأعضاء مباشرة، فردًا لفرد أو في مجموعة صغيرة، والرسائل تصل لحظيًا.',
          'Members talk directly, one to one or in a small group, and messages arrive live.'
        ),
        sections: both(
          [
            'قائمة المحادثات: الصورة، الاسم، آخر رسالة، الوقت، عدد غير المقروء',
            'المحادثة: الرسائل بفواصل الأيام، ورسائل الشخص الواحد المتتابعة مجمّعة',
            'حالة الاتصال و«يكتب الآن…»',
            'حقل الكتابة: Enter يرسل وShift+Enter سطر جديد، وإرفاق صورة أو ملف',
            '«⋯» على الرسالة: تفاعل، رد، نسخ، التعديل والحذف لصاحبها، إبلاغ',
            'طلبات المراسلة ممن لا تتابعهم في قائمة منفصلة، تقبلها أو ترفضها'
          ],
          [
            'The conversation list: photo, name, last message, time, unread count',
            'The conversation: messages under day dividers, one person’s run grouped',
            'Presence and «typing…»',
            'The composer: Enter sends, Shift+Enter breaks the line; attach a picture or a file',
            '«⋯» on a message: react, reply, copy, edit and delete for its sender, report',
            'Message requests from people you do not follow in a list of their own, to accept or decline'
          ]
        ),
        states: both(
          [
            ['تُرسل', 'الرسالة باهتة بعلامة ساعة حتى تصل، ثم علامة الوصول.'],
            ['لم تُرسل', '«لم تُرسل» مع «إعادة المحاولة»، والنص لا يضيع.'],
            ['لا محادثات', '«لا رسائل بعد» مع «ابدأ محادثة».']
          ],
          [
            ['Sending', 'The message is faded with a clock mark until it arrives, then a delivered mark.'],
            ['Not sent', '«Not sent» with «Try again»; the text is not lost.'],
            ['No conversations', '«No messages yet» with «Start a conversation».']
          ]
        ),
        acceptance: both(
          [
            'الرسالة تصل إلى الطرف الآخر دون تحديث الصفحة، خلال ثانيتين على اتصال جيد.',
            'ما يُكتب دون اتصال يُرسل بترتيبه حين يعود الاتصال، ولا يُرسل مرتين.'
          ],
          [
            'A message reaches the other side without a reload, within two seconds on a good connection.',
            'What is written offline is sent in its order when the connection returns, and never twice.'
          ]
        )
      }),
      screen('notifications', {
        preview: 'chat',
        name: both('الإشعارات', 'Notifications'),
        purpose: both(
          'يرى العضو ما يخصّه: الردود والإشارات والتفاعلات والمتابعات، ويصل إلى مكانها بنقرة.',
          'The member sees what concerns them: replies, mentions, reactions and follows, and reaches each in one tap.'
        ),
        sections: both(
          [
            'القائمة: الأحدث أولًا، وغير المقروء مميّز بنقطة ونص',
            'الأنواع: رد، إشارة، تفاعل (مجمّع: «أعجب 5 أعضاء بمنشورك»)، متابعة، فعالية قريبة',
            'تصفية: الكل، الإشارات',
            '«تعليم الكل كمقروء»',
            'إعدادات الإشعارات: تشغيل أو إيقاف لكل نوع، وساعات هدوء'
          ],
          [
            'The list: newest first, unread marked with a dot and a word',
            'Kinds: reply, mention, reaction (grouped: «5 members liked your post»), follow, an event soon',
            'Filter: all, mentions',
            '«Mark all as read»',
            'Notification settings: on or off per kind, and quiet hours'
          ]
        ),
        states: both(
          [
            ['لا إشعارات', '«لا جديد. ستظهر هنا الردود والإشارات والمتابعات.»'],
            ['دون اتصال', 'آخر قائمة حُمّلت تبقى ظاهرة مع شريط «دون اتصال».']
          ],
          [
            ['None', '«Nothing new. Replies, mentions and follows show here.»'],
            ['Offline', 'The last list loaded stays on screen, with an «Offline» bar.']
          ]
        ),
        acceptance: both(
          [
            'الضغط على إشعار يفتح المنشور أو الرسالة ويبرزها، ويعلّم الإشعار مقروءًا.',
            'العدد على جرس الإشعارات يساوي دائمًا عدد غير المقروء في القائمة.'
          ],
          [
            'Pressing a notification opens the post or message, lights it up, and marks it read.',
            'The count on the bell always equals the unread items in the list.'
          ]
        )
      }),
      screen('events', {
        name: both('الفعاليات', 'Events'),
        purpose: both(
          'يعرف العضو لقاءات المجتمع القادمة، حضوريًا أو عن بُعد، ويسجّل حضوره.',
          'The member sees the community’s upcoming meetups, in person or online, and says whether they will come.'
        ),
        sections: both(
          [
            'القائمة: القادمة أولًا، التاريخ والوقت، حضوري أو عن بُعد، المجموعة',
            'صفحة الفعالية: الوصف، المنظّم، المكان على الخريطة أو رابط البث، المقاعد المتبقية',
            '«سأحضر» و«ربما» و«لن أحضر»، مع عدد الحاضرين وصورهم',
            '«أضف إلى التقويم»، وتذكير قبل يوم وقبل ساعة',
            'إنشاء فعالية للمشرفين: العنوان، الوقت، المكان أو الرابط، الحد الأقصى'
          ],
          [
            'The list: upcoming first, date and time, in person or online, group',
            'The event page: description, organiser, the place on a map or the stream link, seats left',
            '«Going», «Maybe» and «Not going», with the attendee count and faces',
            '«Add to calendar», and a reminder a day and an hour before',
            'Create an event (moderators): title, time, place or link, the limit'
          ]
        ),
        states: both(
          [
            ['اكتمل العدد', '«سأحضر» يصبح «انضم إلى قائمة الانتظار».'],
            ['أُلغيت', 'شارة «ملغاة» وإشعار لكل من سجّل حضوره.'],
            ['لا فعاليات', '«لا فعاليات قادمة» مع رابط الفعاليات السابقة.']
          ],
          [
            ['Full', '«Going» becomes «Join the waiting list».'],
            ['Cancelled', 'A «Cancelled» badge, and a notification to everyone who said they would come.'],
            ['No events', '«No upcoming events», with a link to past events.']
          ]
        ),
        acceptance: both(
          [
            'لا يتجاوز عدد «سأحضر» الحد الأقصى، ولو ضغط عضوان معًا على آخر مقعد.',
            'الوقت يظهر بتوقيت جهاز العضو، مع اسم المنطقة الزمنية إن اختلفت عن توقيت الفعالية.'
          ],
          [
            'The «Going» count never passes the limit, even when two members press for the last seat together.',
            'The time shows in the member’s own time zone, with the zone named when it differs from the event’s.'
          ]
        )
      }),
      screen('moderation', {
        name: both('لوحة الإشراف', 'Moderation'),
        purpose: both(
          'يراجع المشرف البلاغات ويقرّر فيها بسرعة وعدل، ويضبط قواعد المجموعة.',
          'The moderator reviews reports and decides on them quickly and fairly, and keeps the group’s rules.'
        ),
        sections: both(
          [
            'طابور البلاغات: المحتوى، صاحبه، سبب البلاغ، عدد المبلّغين، الوقت',
            'الإجراءات: إبقاء، إخفاء، حذف، تحذير الكاتب، كتمه مدة محددة، إخراجه من المجموعة',
            'سجل الإشراف: من فعل ماذا ومتى ولماذا',
            'قواعد المجموعة: إضافة وتعديل وترتيب، وتظهر للعضو عند الانضمام وعند الإبلاغ',
            'الكلمات المحظورة إن كانت الميزة مفعّلة'
          ],
          [
            'The report queue: the content, its author, the reason, how many reported it, time',
            'Actions: keep, hide, delete, warn the author, mute them for a set time, remove them from the group',
            'The moderation log: who did what, when and why',
            'Group rules: add, edit, order; shown to members when joining and when reporting',
            'Banned words, when the feature is on'
          ]
        ),
        states: both(
          [
            ['طابور فارغ', '«لا بلاغات تنتظر.»'],
            ['مع مشرف آخر', 'البلاغ مقفل باسم المشرف الذي فتحه، حتى لا يقرّر فيه اثنان.'],
            ['لا صلاحية', 'من ليس مشرفًا لا يرى اللوحة ولا رابطها.']
          ],
          [
            ['Empty queue', '«No reports waiting.»'],
            [
              'With another moderator',
              'The report is locked with the name of the moderator who opened it, so two never decide it.'
            ],
            ['No access', 'Anyone who is not a moderator sees neither the panel nor its link.']
          ]
        ),
        acceptance: both(
          [
            'كل إجراء يطلب سببًا من القواعد، ويُسجَّل في السجل، ويُبلَّغ به الكاتب مع القاعدة التي خالفها.',
            'اسم المبلّغ لا يظهر لصاحب المحتوى أبدًا.'
          ],
          [
            'Every action asks for a reason from the rules, goes into the log, and tells the author which rule was broken.',
            'The reporter’s name is never shown to the content’s author.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل العضو أو ينشئ حسابًا، ويقبل قواعد المجتمع قبل أن يكتب.',
          'The member signs in or signs up, and accepts the community rules before writing.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (رمز للجوال 05xxxxxxxx، بريد وكلمة مرور، أو رابط)',
            'إنشاء حساب: الاسم، المعرّف @ (لا يتكرر)، الجوال أو البريد',
            'قبول قواعد المجتمع وسياسة الخصوصية (نظام حماية البيانات الشخصية) بخانة غير مؤشّرة مسبقًا',
            'الدخول بـ Google أو Apple إن اختيرت'
          ],
          [
            'Sign in the identity’s way (a code to the mobile 05xxxxxxxx, email and password, or a link)',
            'Sign up: name, @handle (never repeated), mobile or email',
            'Accepting the community rules and the privacy policy (Saudi PDPL) with a box that starts unticked',
            'Google or Apple, if chosen'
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
            'المعرّف @ يُفحص أثناء الكتابة، ويُقترح بديل إن كان مأخوذًا.',
            'لا يُنشأ حساب قبل قبول القواعد والخصوصية، والخانة لا تكون مؤشّرة مسبقًا.'
          ],
          [
            'The @handle is checked while typing, with an alternative offered when it is taken.',
            'No account is made before the rules and the privacy policy are accepted, and the box never starts ticked.'
          ]
        )
      })
    ],
    features: [
      [
        'reactions',
        true,
        both('التفاعلات', 'Reactions'),
        both(
          'ستة رموز ثابتة على المنشورات والتعليقات والرسائل، وكل عضو يضع الرمز الواحد مرة واحدة.',
          'Six fixed icons on posts, comments and messages; each member can put each icon once.'
        )
      ],
      [
        'mentions',
        true,
        both('الإشارة بـ@', '@ mentions'),
        both(
          'قائمة الأعضاء تظهر أثناء الكتابة وتُختار بالأسهم وEnter، ومن أُشير إليه يصله إشعار.',
          'A members list shows while typing, picked with the arrow keys and Enter; whoever is mentioned gets a notification.'
        )
      ],
      [
        'polls',
        true,
        both('التصويت', 'Polls'),
        both(
          'سؤال وحتى 4 خيارات ومدة، صوت واحد لكل عضو، والنتيجة تظهر بعد التصويت أو بعد انتهاء المدة.',
          'A question, up to 4 options and a length; one vote per member; results show after voting or when it ends.'
        )
      ],
      [
        'report',
        true,
        both('الإبلاغ', 'Reporting'),
        both(
          'سبب من قائمة (إزعاج، إساءة، محتوى غير لائق، معلومات مضللة، غير ذلك) وملاحظة اختيارية، يصل إلى طابور المشرفين، ولا يُكشف المبلّغ.',
          'A reason from a list (spam, abuse, inappropriate content, misleading, other) and an optional note; it goes to the moderators’ queue and the reporter stays hidden.'
        )
      ],
      [
        'block',
        true,
        both('الكتم والحظر', 'Mute and block'),
        both(
          'الكتم يخفي منشورات العضو عنك دون أن يعلم؛ الحظر يمنعه من مراسلتك ومتابعتك والتعليق عليك؛ وقائمة المحظورين في الإعدادات مع «إلغاء الحظر».',
          'Muting hides a member’s posts from you without them knowing; blocking stops them messaging, following or commenting on you; the blocked list is in settings with «Unblock».'
        )
      ],
      [
        'moderation',
        true,
        both('الإشراف والقواعد', 'Moderation and rules'),
        both(
          'أدوار (عضو، مشرف، مدير)، وطابور البلاغات، وسجل الإشراف، وقواعد لكل مجموعة.',
          'Roles (member, moderator, admin), the report queue, the moderation log, and rules for each group.'
        )
      ],
      [
        'events',
        true,
        both('الفعاليات', 'Events'),
        both(
          'فعاليات حضورية أو عن بُعد لكل مجموعة، بتسجيل حضور وحد أقصى وقائمة انتظار وتذكير.',
          'In-person or online events in each group, with attendance, a limit, a waiting list and reminders.'
        )
      ],
      [
        'presence',
        true,
        both('حالة الاتصال والكتابة', 'Presence and typing'),
        both(
          'نقطة «متصل» و«يكتب الآن…» في الرسائل، ويستطيع العضو إخفاء حالته.',
          'An «Online» dot and «typing…» in messages; a member can hide their status.'
        )
      ],
      [
        'privacy',
        true,
        both('الخصوصية وحماية البيانات', 'Privacy and personal data'),
        both(
          'حسب نظام حماية البيانات الشخصية: «نسخة من بياناتي»، وحذف الحساب بعد 30 يومًا يمكن التراجع خلالها، وموافقة صريحة قبل أي رسائل تسويقية.',
          'Under the Saudi PDPL: «A copy of my data», account deletion after 30 days that can be undone meanwhile, and clear consent before any marketing messages.'
        )
      ],
      [
        'wordFilter',
        false,
        both('تصفية الكلمات', 'Word filter'),
        both(
          'قائمة كلمات يحددها المشرف؛ المنشور أو التعليق الذي يحتويها يُحجز للمراجعة بدل نشره.',
          'A word list the moderators set; a post or comment that has one is held for review instead of going up.'
        )
      ]
    ],
    data: [
      [
        'members',
        null,
        both('الأعضاء', 'Members'),
        both(
          'الاسم، المعرّف @، الجوال أو البريد، الصورة، النبذة، الخصوصية (حساب عام أو خاص، من يراسلني)، الدور، تاريخ الانضمام، المتابَعون والمتابِعون، المكتومون والمحظورون، موافقة القواعد والخصوصية وتاريخها',
          'Name, @handle, mobile or email, photo, bio, privacy (public or private account, who can message me), role, join date, following and followers, muted and blocked, consent to the rules and the privacy policy with its date'
        )
      ],
      [
        'groups',
        null,
        both('المجموعات', 'Groups'),
        both(
          'الاسم، الوصف، عامة أو خاصة، القنوات، القواعد، الأعضاء وأدوارهم، طلبات الانضمام، المثبّت',
          'Name, description, public or private, channels, rules, members and their roles, join requests, pinned items'
        )
      ],
      [
        'posts',
        null,
        both('المنشورات والتعليقات', 'Posts and comments'),
        both(
          'الكاتب، المجموعة، النص، الصور ووصفها البديل، التصويت وأصواته، التفاعلات، الحالة (منشور، محجوز، مخفي بالإشراف، محذوف)، مُعدَّل، التواريخ؛ والتعليقات: المنشور، الكاتب، النص، التعليق الذي ترد عليه، التفاعلات، الحالة، التاريخ',
          'Author, group, text, pictures and their alt text, the poll and its votes, reactions, status (posted, held, hidden by a moderator, deleted), edited, dates; and comments: post, author, text, the comment it answers, reactions, status, date'
        )
      ],
      [
        'messages',
        null,
        both('الرسائل', 'Messages'),
        both(
          'المحادثة وأطرافها، المرسل، النص أو الملف، الحالة (تُرسل، وصلت، قُرئت)، التفاعلات، مُعدَّلة، محذوفة، الوقت',
          'The conversation and its people, sender, text or file, status (sending, delivered, read), reactions, edited, deleted, time'
        )
      ],
      [
        'notifications',
        null,
        both('الإشعارات', 'Notifications'),
        both(
          'المستلم، النوع (رد، إشارة، تفاعل، متابعة، فعالية)، من، الرابط إلى المكان، مقروء، الوقت',
          'Recipient, kind (reply, mention, reaction, follow, event), from whom, the link to the place, read, time'
        )
      ],
      [
        'reports',
        'report',
        both('البلاغات وسجل الإشراف', 'Reports and the moderation log'),
        both(
          'المحتوى ونوعه، المبلّغ (لا يظهر لصاحب المحتوى)، السبب، الملاحظة، المشرف المسؤول، القرار وسببه والقاعدة، التواريخ',
          'The content and its kind, the reporter (never shown to its author), reason, note, the moderator in charge, the decision with its reason and rule, dates'
        )
      ],
      [
        'events',
        'events',
        both('الفعاليات', 'Events'),
        both(
          'العنوان، المجموعة، المنظّم، الوقت والمنطقة الزمنية، حضوري أو عن بُعد، المكان أو الرابط، الحد الأقصى، الحضور (سأحضر، ربما، لن أحضر)، قائمة الانتظار، ملغاة',
          'Title, group, organiser, time and time zone, in person or online, place or link, the limit, attendance (going, maybe, not going), waiting list, cancelled'
        )
      ]
    ],
    nav: both(
      [
        'على الجوال شريط سفلي: الرئيسية، المجموعات، الرسائل، الإشعارات، الحساب؛ وعلى الويب عمود جانبي بالروابط نفسها وتحتها مجموعاتي.',
        'المسار الرئيسي: الرئيسية ← المنشور ← التعليق؛ والمجموعات ← الانضمام ← المجموعة ← كتابة منشور.',
        'اسم العضو أو صورته في أي مكان يفتح ملفه، و«رسالة» في الملف تفتح المحادثة معه.',
        '«⋯» على كل منشور وتعليق ورسالة وملف تحمل «إبلاغ»، وعلى الأشخاص أيضًا «كتم» و«حظر».',
        'لوحة الإشراف من قائمة الحساب، بعدد البلاغات المنتظرة، ولا تظهر إلا للمشرفين والمدير.'
      ],
      [
        'On a phone a bottom bar: home, groups, messages, notifications, account; on the web a side column with the same links and my groups under them.',
        'The main paths: home → post → comment; groups → join → group → write a post.',
        'A member’s name or photo anywhere opens their profile, and «Message» there opens the chat with them.',
        '«⋯» on every post, comment, message and profile holds «Report», and on people also «Mute» and «Block».',
        'Moderation opens from the account menu with the count of waiting reports, and shows only to moderators and admins.'
      ]
    ),
    copy: [
      [
        'emptyFeed',
        null,
        both(
          'لا منشورات بعد. انضم إلى مجموعات أو تابع أعضاء لترى منشوراتهم هنا.',
          'Nothing here yet. Join groups or follow members to see their posts here.'
        )
      ],
      ['noComments', null, both('لا تعليقات بعد. كن أول من يعلّق.', 'No comments yet. Be the first.')],
      ['posted', null, both('نُشر منشورك في {group}.', 'Your post is up in {group}.')],
      ['deleted', null, both('حُذف المنشور.', 'Post deleted.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'deleteComment',
        null,
        both(
          'حذف هذا التعليق؟ لا يمكن استرجاعه، والردود عليه تبقى.',
          'Delete this comment? It cannot be brought back; the replies to it stay.'
        )
      ],
      ['joined', null, both('انضممت إلى {group}.', 'You joined {group}.')],
      ['notSent', null, both('لم تُرسل الرسالة. اضغط لإعادة المحاولة.', 'Message not sent. Tap to try again.')],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. ما كتبته محفوظ، وسيُرسل حين يعود الاتصال.',
          'You are offline. What you wrote is kept and will be sent when the connection returns.'
        )
      ],
      [
        'emptyNotifications',
        null,
        both('لا جديد. ستظهر هنا الردود والإشارات والمتابعات.', 'Nothing new. Replies, mentions and follows show here.')
      ],
      [
        'reported',
        'report',
        both(
          'شكرًا، وصل بلاغك إلى المشرفين. لن نخبر صاحب المحتوى باسمك.',
          'Thank you, your report reached the moderators. We will not tell the author who you are.'
        )
      ],
      [
        'blocked',
        'block',
        both(
          'حظرت {name}. لن يراسلك أو يرى منشوراتك.',
          'You blocked {name}. They cannot message you or see your posts.'
        )
      ],
      [
        'muted',
        'block',
        both(
          'كتمت {name}. لن ترى منشوراته، ولن يعلم بذلك.',
          'You muted {name}. You will not see their posts, and they will not know.'
        )
      ],
      [
        'hiddenByMod',
        'moderation',
        both(
          'أخفى المشرف هذا المحتوى لأنه يخالف القاعدة: {rule}.',
          'A moderator hid this because it breaks the rule: {rule}.'
        )
      ],
      ['emptyQueue', 'moderation', both('لا بلاغات تنتظر.', 'No reports waiting.')],
      [
        'eventFull',
        'events',
        both(
          'اكتمل العدد. أضفناك إلى قائمة الانتظار وسنخبرك إن توفّر مقعد.',
          'It is full. You are on the waiting list, and we will tell you if a seat opens.'
        )
      ],
      [
        'heldForReview',
        'wordFilter',
        both(
          'منشورك بانتظار مراجعة المشرف قبل أن يظهر.',
          'Your post is waiting for a moderator’s review before it shows.'
        )
      ]
    ]
  };
});

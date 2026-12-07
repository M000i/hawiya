/*
 * Projects and tasks (catalog plan, phase 2 batch 2, 2026-12-07): a web app where a team plans its projects and
 * follows its tasks on a board, a list and a calendar. Its users, screens, features, data, navigation and ready texts;
 * js/core/blueprints.js holds its name and project types and loads this file when it is chosen.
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
    id: 'projects',
    summary: both(
      'تطبيق ويب يخطط فيه الفريق مشاريعه ويتابع مهامه على لوحة وقائمة وتقويم، ويعرف كل عضو ما عليه اليوم ومن غيّر ماذا ومتى.',
      'A web app where a team plans its projects and follows its tasks on a board, a list and a calendar; each member knows what is due today, and who changed what and when.'
    ),
    users: [
      [
        'owner',
        both('مالك المساحة', 'Workspace owner'),
        both(
          'يدير المساحة والأعضاء وأدوارهم والإعدادات، وهو وحده يؤرشف المساحة أو يحذفها.',
          'Runs the workspace, the members, their roles and the settings; only the owner archives or deletes the workspace.'
        )
      ],
      [
        'member',
        both('عضو', 'Member'),
        both(
          'ينشئ المشاريع والمهام ويعدّلها، ويُسند ويعلّق ويغيّر الحالات في المشاريع التي هو فيها.',
          'Creates and edits projects and tasks, assigns, comments and changes statuses in the projects they belong to.'
        )
      ],
      [
        'guest',
        both('ضيف', 'Guest'),
        both(
          'عميل أو شريك يرى المشاريع التي شاركها الفريق معه فقط، يقرأ ويعلّق ولا يعدّل.',
          'A client or partner who sees only the projects shared with them; reads and comments, does not edit.'
        )
      ]
    ],
    screens: [
      screen('signin', {
        required: true,
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والانضمام إلى المساحة', 'Sign in and join a workspace'),
        purpose: both(
          'يدخل العضو إلى مساحته، أو ينضم إليها من رابط الدعوة دون خطوات زائدة.',
          'A member gets into their workspace, or joins it from an invite link without extra steps.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط)',
            'قبول الدعوة: البريد مكتوب مسبقًا، ثم الاسم وكلمة المرور',
            'نسيت كلمة المرور',
            'الدخول بحساب Google أو Microsoft إن اختير',
            'اختيار المساحة لمن هو في أكثر من مساحة'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or a link)',
            'Accept an invite: the email is filled in, then the name and password',
            'Forgot password',
            'Google or Microsoft sign-in if chosen',
            'Choose a workspace, for someone in more than one'
          ]
        ),
        states: both(
          [
            ['خطأ', 'رسالة واحدة لا تكشف أيهما الخطأ: الحساب أم كلمة المرور.'],
            ['دعوة منتهية', 'رسالة «انتهت هذه الدعوة، اطلب دعوة جديدة» مع اسم من دعاه.']
          ],
          [
            ['Error', 'One message that does not say which was wrong: the account or the password.'],
            ['Expired invite', 'A «This invite has ended; ask for a new one» message, with the name of who sent it.']
          ]
        ),
        acceptance: both(
          [
            'رابط الدعوة يفتح والبريد مكتوب ولا يُعدَّل، وبعد الانضمام يصل العضو إلى المساحة التي دُعي إليها.',
            'من فتح رابط مهمة قبل الدخول يصل إليها نفسها بعد الدخول.'
          ],
          [
            'An invite link opens with the email filled in and locked, and after joining the member lands in the workspace they were invited to.',
            'Someone who opened a task link before signing in lands on that same task after signing in.'
          ]
        )
      }),
      screen('myTasks', {
        required: true,
        preview: 'app',
        name: both('مهامي', 'My tasks'),
        purpose: both(
          'كل ما أُسند إلى العضو في كل المشاريع، فيبدأ يومه من هنا.',
          'Everything assigned to the member across all projects, so the day starts here.'
        ),
        sections: both(
          [
            'مجموعات بالموعد: متأخرة، اليوم، هذا الأسبوع، لاحقًا، بلا موعد',
            'صف المهمة: علامة الإنجاز، العنوان، لون المشروع واسمه، الموعد، الأولوية',
            'إضافة سريعة بموعد اليوم',
            'تصفية بالمشروع والأولوية',
            'عدد المهام المفتوحة على «مهامي» في العمود الجانبي'
          ],
          [
            'Groups by due date: overdue, today, this week, later, no date',
            'A task row: done tick, title, the project’s colour and name, due date, priority',
            'A quick add, due today',
            'Filter by project and priority',
            'The open count on «My tasks» in the side column'
          ]
        ),
        states: both(
          [
            ['تحميل', 'صفوف رمادية بمقاس الصف، لا قفز في الصفحة.'],
            ['فارغة أول مرة', 'رسالة الفراغ مع «مهمة جديدة».'],
            ['أنجز الكل', 'رسالة «أنهيت مهام اليوم» وتبقى مهام الأيام القادمة ظاهرة.']
          ],
          [
            ['Loading', 'Grey rows the size of a row; the page does not jump.'],
            ['Empty the first time', 'The empty message with «New task».'],
            ['All done', 'A «You are done for today» message; the coming days’ tasks stay in view.']
          ]
        ),
        acceptance: both(
          [
            'وضع علامة الإنجاز هنا ينقل المهمة إلى «تم» في لوحة مشروعها فورًا، مع «تراجع».',
            'المتأخرة أولًا، بلون الخطر وكلمة «متأخرة»، لا باللون وحده.'
          ],
          [
            'Ticking a task here moves it to «Done» on its project’s board at once, with «Undo».',
            'Overdue tasks come first, in the danger colour with the word «Overdue», never colour alone.'
          ]
        )
      }),
      screen('board', {
        required: true,
        preview: 'app',
        name: both('لوحة المشروع', 'Project board'),
        purpose: both(
          'يرى الفريق حال المشروع بنظرة: ما للتنفيذ، وما قيد العمل، وما في المراجعة، وما تم.',
          'The team sees the project at a glance: what is to do, in progress, in review and done.'
        ),
        sections: both(
          [
            'رأس المشروع: الاسم واللون ووجوه الأعضاء، «مشاركة» و«مهمة جديدة»',
            'مبدّل العرض: اللوحة، القائمة، التقويم (يُحفظ لكل مشروع)',
            'شرائح التصفية: مهامي، تستحق هذا الأسبوع، التصنيف، وطرق العرض المحفوظة',
            'أعمدة الحالات بعدد بطاقات كل عمود',
            'البطاقة: التصنيف، العنوان، تقدّم قائمة التحقق، الموعد، عدد التعليقات، الوجوه',
            'قائمة البطاقة: نقل إلى عمود، حذف',
            'إضافة سريعة أسفل كل عمود',
            'النقل بالسحب، أو بلوحة المفاتيح (Alt مع الأسهم)'
          ],
          [
            'Project head: name, colour and members’ faces, «Share» and «New task»',
            'View switch: board, list, calendar (kept per project)',
            'Filter chips: mine, due this week, label, and the saved views',
            'Status columns with each column’s card count',
            'The card: label, title, checklist progress, due date, comment count, faces',
            'The card menu: move to a column, delete',
            'A quick add at the bottom of each column',
            'Moving by drag, or by keyboard (Alt with the arrows)'
          ]
        ),
        states: both(
          [
            ['مشروع فارغ', 'رسالة الفراغ مع «مهمة جديدة» وبطاقة «ابدأ مع فريقك» بخطواتها.'],
            ['لا نتائج', 'رسالة «لا مهام بهذه التصفية» مع «مسح التصفية».'],
            ['نُقلت', 'سطر حالة يُقرأ بصوت: «نُقلت إلى مراجعة».']
          ],
          [
            [
              'Empty project',
              'The empty message with «New task», and a «Get started with your team» card with its steps.'
            ],
            ['No results', 'A «No tasks match these filters» message with «Clear filters».'],
            ['Moved', 'A status line read aloud: «Moved to Review».']
          ]
        ),
        acceptance: both(
          [
            'تنتقل البطاقة بين الأعمدة بلوحة المفاتيح وحدها، ويسمع قارئ الشاشة اسم العمود الجديد.',
            'عمود فيه أكثر من 50 بطاقة يحمّل الباقي عند التمرير، ويبقى عدده يقول العدد الكامل.'
          ],
          [
            'A card moves between columns with the keyboard alone, and a screen reader hears the new column’s name.',
            'A column with more than 50 cards loads the rest on scroll, and its count still says the full number.'
          ]
        )
      }),
      screen('list', {
        preview: 'app',
        name: both('القائمة والتعديل الجماعي', 'List and bulk changes'),
        purpose: both(
          'جدول مهام المشروع لمن يرتّب ويغيّر كثيرًا دفعة واحدة.',
          'The project’s tasks as a table, for whoever sorts and changes many at once.'
        ),
        sections: both(
          [
            'جدول مجمّع بالحالة: العنوان، المسؤولون، الموعد، الأولوية، التصنيف',
            'الترتيب من رأس العمود، والبحث في المشروع',
            'مربع تحديد لكل صف ولكل الصفحة',
            'شريط التحديد: نقل الحالة، إسناد، تغيير الموعد، حذف',
            'تصدير ما في العرض الآن إلى CSV أو Excel',
            'صفحات أو تمرير يحمّل المزيد عند كثرة الصفوف'
          ],
          [
            'A table grouped by status: title, assignees, due date, priority, label',
            'Sort from the column header, and search within the project',
            'A tick box for each row and one for the page',
            'The selection bar: change status, assign, change due date, delete',
            'Export what the view shows to CSV or Excel',
            'Pages, or a scroll that loads more, when there are many rows'
          ]
        ),
        states: both(
          [
            ['تحديد', 'شريط يقول عدد المحدد، وEsc يلغي التحديد.'],
            ['تغيير جماعي', 'رسالة واحدة مع «تراجع» تعيد كل مهمة إلى ما كانت عليه.'],
            ['تحميل', 'هيكل الجدول برأسه ثابتًا (aria-busy).']
          ],
          [
            ['Selection', 'A bar that says how many are selected; Esc clears the selection.'],
            ['Bulk change', 'One message with «Undo» that puts each task back as it was.'],
            ['Loading', 'The table’s skeleton with its header in place (aria-busy).']
          ]
        ),
        acceptance: both(
          [
            'التراجع بعد تغيير جماعي يعيد لكل مهمة حالتها السابقة هي، لا حالة واحدة للكل.',
            'التصدير يأخذ الصفوف بالتصفية والترتيب الظاهرين، والعربية تُقرأ صحيحة حين يُفتح الملف في Excel.'
          ],
          [
            'Undo after a bulk change gives each task back its own previous status, not one status for all.',
            'The export takes the rows with the filters and sort shown, and Arabic reads correctly when the file opens in Excel.'
          ]
        )
      }),
      screen('calendar', {
        preview: 'app',
        name: both('التقويم', 'Calendar'),
        purpose: both(
          'يرى الفريق المواعيد على أيام الشهر ويحرّك موعد مهمة بسحبها.',
          'The team sees due dates on the days of the month and moves a task’s date by dragging it.'
        ),
        sections: both(
          [
            'شهر بأيامه، مع السابق والتالي و«اليوم»',
            'المهام على أيام مواعيدها بلون مشروعها',
            'الجمعة والسبت مظلّلان عطلةً، والأسبوع يبدأ بالأحد',
            'يوم فيه أكثر من ثلاث مهام يعرض «+ن أخرى»',
            'المهام بلا موعد في قائمة جانبية تُسحب منها إلى يوم'
          ],
          [
            'A month of days, with previous, next and «Today»',
            'Tasks on their due days in their project’s colour',
            'Friday and Saturday shaded as the weekend; the week starts on Sunday',
            'A day with more than three tasks shows «+n more»',
            'Tasks with no date in a side list, dragged from there onto a day'
          ]
        ),
        states: both(
          [
            ['لا مواعيد', 'رسالة «لا مهام بموعد في هذا الشهر» مع الانتقال إلى الشهر التالي الذي فيه مهام.'],
            ['نُقل الموعد', 'رسالة «صار موعدها …» مع «تراجع».']
          ],
          [
            ['No dates', 'A «No dated tasks this month» message, with a jump to the next month that has some.'],
            ['Date moved', 'A «Now due …» message with «Undo».']
          ]
        ),
        acceptance: both(
          [
            'سحب مهمة إلى يوم آخر يغيّر موعدها في اللوحة والقائمة فورًا، وله بديل بلوحة المفاتيح.',
            'اليوم مميز بإطار ونص مخفي «اليوم» لقارئ الشاشة.'
          ],
          [
            'Dragging a task to another day changes its due date on the board and the list at once, with a keyboard way too.',
            'Today is marked with a frame and a hidden «Today» for screen readers.'
          ]
        )
      }),
      screen('task', {
        required: true,
        preview: 'app',
        name: both('تفاصيل المهمة', 'Task details'),
        purpose: both(
          'كل ما يخص المهمة في لوحة جانبية: من يعمل عليها، ومتى تستحق، وما بقي منها، وما قيل عنها.',
          'Everything about a task in a side panel: who works on it, when it is due, what is left and what was said.'
        ),
        sections: both(
          [
            'العنوان قابل للتعديل في مكانه',
            'الخصائص: الحالة، المسؤولون، الموعد، الأولوية، التصنيف',
            'الوصف',
            'قائمة التحقق بتقدّمها، وإضافة بند',
            'المرفقات إن كانت مفعّلة',
            'التعليقات مع الإشارة @ للأعضاء',
            'النشاط: من غيّر ماذا ومتى',
            'نسخ الرابط والحذف'
          ],
          [
            'The title, editable in place',
            'Properties: status, assignees, due date, priority, label',
            'Description',
            'The checklist with its progress, and adding an item',
            'Attachments, when the feature is on',
            'Comments, with @ mentions of members',
            'Activity: who changed what and when',
            'Copy link and delete'
          ]
        ),
        states: both(
          [
            ['حفظ', 'حالة الحفظ في الشريط العلوي: «جارٍ الحفظ…» ثم «حُفظ».'],
            ['حُذفت', 'تُغلق اللوحة ورسالة «حُذفت المهمة» مع «تراجع».'],
            ['للقراءة فقط', 'الضيف يرى الحقول دون تعديل، ويستطيع التعليق.']
          ],
          [
            ['Saving', 'The save state in the top bar: «Saving…» then «Saved».'],
            ['Deleted', 'The panel closes, with a «Task deleted» message and «Undo».'],
            ['Read only', 'A guest sees the fields without editing them, and can comment.']
          ]
        ),
        acceptance: both(
          [
            'للمهمة رابط خاص: فتحه يفتح المهمة نفسها واللوحة خلفها، وEsc يغلقها ويعيد التركيز إلى البطاقة التي فتحتها.',
            'كل تغيير يكتب سطرًا في النشاط باسم من غيّره ووقته.'
          ],
          [
            'A task has its own link: opening it opens that task with the board behind; Esc closes it and puts the focus back on the card that opened it.',
            'Every change writes a line in the activity with who made it and when.'
          ]
        )
      }),
      screen('newProject', {
        preview: 'app',
        name: both('مشروع جديد', 'New project'),
        purpose: both(
          'ينشئ العضو مشروعًا في ثوانٍ ويصل إلى لوحته الفارغة جاهزًا لأول مهمة.',
          'A member creates a project in seconds and reaches its empty board, ready for the first task.'
        ),
        sections: both(
          [
            'الاسم (مطلوب)',
            'اللون',
            'القالب: فارغ، لوحة بسيطة، خطة إطلاق',
            'الأعضاء وأدوارهم',
            'من يراه: كل المساحة، أو المدعوون فقط',
            'تاريخ البدء والانتهاء (اختياري)'
          ],
          [
            'Name (required)',
            'Colour',
            'Template: empty, simple board, launch plan',
            'Members and their roles',
            'Who sees it: the whole workspace, or the invited only',
            'Start and end dates (optional)'
          ]
        ),
        states: both(
          [
            ['اسم ناقص', 'خطأ عند الحقل وينتقل التركيز إليه.'],
            ['اسم مكرر', 'خطأ «يوجد مشروع بهذا الاسم» دون مسح ما كُتب.']
          ],
          [
            ['Missing name', 'An error at the field, and the focus moves to it.'],
            ['Name taken', 'A «There is already a project with this name» error, keeping what was typed.']
          ]
        ),
        acceptance: both(
          [
            'Enter في حقل الاسم ينشئ المشروع ويفتح لوحته، والتركيز على «مهمة جديدة».',
            'الضغط مرتين على «إنشاء» ينشئ مشروعًا واحدًا.'
          ],
          [
            'Enter in the name field creates the project and opens its board, with the focus on «New task».',
            'Pressing «Create» twice creates one project.'
          ]
        )
      }),
      screen('inbox', {
        preview: 'app',
        name: both('التنبيهات', 'Notifications'),
        purpose: both(
          'يعرف العضو ما يخصه: من ذكره، ومن أسند إليه، وما يقترب موعده.',
          'The member learns what concerns them: who mentioned them, who assigned them, and what is due soon.'
        ),
        sections: both(
          [
            'قائمة التنبيهات: من، ماذا، أي مهمة، متى',
            'علامة غير المقروء وعدده على الجرس',
            '«تعليم الكل كمقروء»',
            'تصفية: الكل، الإشارات، المسند إليّ',
            'رابط إعدادات التنبيهات'
          ],
          [
            'The notifications list: who, what, which task, when',
            'The unread mark, and its count on the bell',
            '«Mark all as read»',
            'Filter: all, mentions, assigned to me',
            'A link to the notification settings'
          ]
        ),
        states: both(
          [
            ['لا جديد', 'رسالة «لا تنبيهات جديدة» والتنبيهات المقروءة تحتها.'],
            ['غير مقروء', 'نقطة ونص مخفي «غير مقروء»، والسطر أثقل.']
          ],
          [
            ['Nothing new', 'A «No new notifications» message, with the read ones under it.'],
            ['Unread', 'A dot and a hidden «Unread», and a bolder line.']
          ]
        ),
        acceptance: both(
          ['فتح تنبيه يجعله مقروءًا ويفتح مهمته في اللوحة الجانبية.', 'عدد الجرس يساوي عدد الأسطر غير المقروءة دائمًا.'],
          [
            'Opening a notification marks it read and opens its task in the side panel.',
            'The bell’s count always equals the number of unread lines.'
          ]
        )
      }),
      screen('members', {
        preview: 'workspace',
        name: both('الأعضاء والأدوار', 'Members and roles'),
        purpose: both(
          'يدعو المالك الزملاء ويحدّد ما يستطيعه كل واحد.',
          'The owner invites colleagues and sets what each one can do.'
        ),
        sections: both(
          [
            'قائمة الأعضاء: الاسم، البريد، الدور، آخر نشاط، أو «بانتظار القبول»',
            'دعوة بالبريد مع اختيار الدور',
            'تغيير الدور من قائمة',
            'الإزالة بعد تأكيد',
            'سطر يشرح الأدوار: المالك، العضو، الضيف'
          ],
          [
            'The members list: name, email, role, last active, or «Waiting to accept»',
            'Invite by email, choosing the role',
            'Change a role from a list',
            'Remove after a confirmation',
            'A line that explains the roles: owner, member, guest'
          ]
        ),
        states: both(
          [
            ['خطأ الدعوة', 'خطأ عند الحقل: فارغ، أو بريد غير صحيح، أو عضو موجود.'],
            ['بانتظار القبول', 'الدعوة تظهر في القائمة مع «إعادة الإرسال» و«إلغاء».'],
            ['المالك الوحيد', 'لا تظهر له الإزالة ولا تخفيض الدور.']
          ],
          [
            ['Invite error', 'An error at the field: empty, not an email, or already a member.'],
            ['Waiting to accept', 'The invite shows in the list with «Resend» and «Cancel».'],
            ['The only owner', 'No remove and no lower role are offered for them.']
          ]
        ),
        acceptance: both(
          ['لا يمكن إزالة المالك الوحيد ولا جعله عضوًا أو ضيفًا.', 'من ليس مالكًا لا يرى نموذج الدعوة ولا قوائم الأدوار.'],
          [
            'The only owner can neither be removed nor made a member or a guest.',
            'Anyone who is not an owner sees neither the invite form nor the role lists.'
          ]
        )
      }),
      screen('activity', {
        preview: 'workspace',
        name: both('سجل النشاط', 'Activity log'),
        purpose: both(
          'سجل لا يُعدَّل لما حدث في المساحة: من فعل ماذا ومتى.',
          'A record of what happened in the workspace that cannot be edited: who did what and when.'
        ),
        sections: both(
          [
            'خط زمني: من، الإجراء، العنصر، الوقت',
            'تصفية: الكل، المهام، الأعضاء، المشروع، الفترة',
            'كل سطر يفتح عنصره إن كان باقيًا',
            'تصدير السجل إلى CSV'
          ],
          [
            'A timeline: who, the action, the item, the time',
            'Filter: all, tasks, members, project, period',
            'Each line opens its item if it still exists',
            'Export the log to CSV'
          ]
        ),
        states: both(
          [
            ['لا نشاط', 'رسالة «لا نشاط من هذا النوع» مع «الكل».'],
            ['تحميل المزيد', 'هياكل أسفل الخط الزمني والأسطر الحالية باقية.']
          ],
          [
            ['No activity', 'A «No activity of this kind» message with «All».'],
            ['Loading more', 'Skeletons under the timeline; the lines shown stay.']
          ]
        ),
        acceptance: both(
          ['لا أحد يعدّل أسطر السجل أو يحذفها، ولا المالك.', 'حذف مهمة يترك في السجل سطر «حذف» باسم من حذفها وعنوانها.'],
          [
            'Nobody edits or deletes the log’s lines, the owner included.',
            'Deleting a task leaves a «deleted» line in the log with who deleted it and its title.'
          ]
        )
      }),
      screen('settings', {
        preview: 'workspace',
        name: both('إعدادات المساحة', 'Workspace settings'),
        purpose: both(
          'يضبط المالك اسم المساحة وأيام العمل والتنبيهات والبيانات من مكان واحد.',
          'The owner sets the workspace’s name, working days, notifications and data from one place.'
        ),
        sections: both(
          [
            'عام: الاسم، وصف قصير، الشعار، اللغة',
            'أيام العمل (الأحد إلى الخميس) والمنطقة الزمنية (الرياض)',
            'التنبيهات: الإشارات، قبل الموعد بيوم، ملخص أسبوعي بالبريد',
            'البيانات: تصدير المساحة كلها، وطلب العضو تنزيل بياناته الشخصية أو حذفها (نظام حماية البيانات الشخصية)',
            'منطقة الخطر: الأرشفة والحذف'
          ],
          [
            'General: name, short description, logo, language',
            'Working days (Sunday to Thursday) and time zone (Riyadh)',
            'Notifications: mentions, a day before the due date, a weekly email digest',
            'Data: export the whole workspace, and a member’s request to download or delete their personal data (PDPL)',
            'Danger zone: archive and delete'
          ]
        ),
        states: both(
          [
            ['حُفظ', 'رسالة نجاح قصيرة، أو خطأ عند الحقل.'],
            ['تأكيد الحذف', 'نافذة تطلب كتابة اسم المساحة، وزر الحذف معطّل حتى يطابق.']
          ],
          [
            ['Saved', 'A short success message, or an error at the field.'],
            [
              'Confirm delete',
              'A dialog that asks to type the workspace’s name; the delete key stays disabled until it matches.'
            ]
          ]
        ),
        acceptance: both(
          [
            'منطقة الخطر لا تظهر إلا للمالك.',
            'تغيير أيام العمل يغيّر الأيام المظلّلة في التقويم وحساب «بعد ن أيام عمل».'
          ],
          [
            'The danger zone shows to the owner only.',
            'Changing the working days changes the shaded days in the calendar and how «in n working days» is counted.'
          ]
        )
      })
    ],
    features: [
      [
        'roles',
        true,
        both('الأدوار والصلاحيات', 'Roles and permissions'),
        both(
          'مالك وعضو وضيف؛ الزر الذي لا يملكه الدور لا يظهر، والخادم يرفض الطلب أيضًا.',
          'Owner, member and guest; a key the role may not use does not show, and the server refuses the request too.'
        )
      ],
      [
        'bulkActions',
        true,
        both('التعديل الجماعي مع التراجع', 'Bulk changes with undo'),
        both(
          'تحديد مهام كثيرة ونقلها أو إسنادها أو تغيير موعدها أو حذفها، برسالة واحدة فيها «تراجع».',
          'Select many tasks and move, assign, re-date or delete them, with one message that has «Undo».'
        )
      ],
      [
        'savedViews',
        true,
        both('طرق عرض محفوظة', 'Saved views'),
        both(
          'التصفية والترتيب وطريقة العرض تُحفظ باسم، لصاحبها أو مشتركة مع المشروع.',
          'Filters, sort and view are saved under a name, for their owner or shared with the project.'
        )
      ],
      [
        'commandPalette',
        true,
        both('لوحة الأوامر والاختصارات', 'Command palette and shortcuts'),
        both(
          'Ctrl+K أو ⌘K تبحث في الأوامر والمهام، وN مهمة جديدة، و«?» قائمة الاختصارات؛ ولا تعمل أثناء الكتابة في حقل.',
          'Ctrl+K or ⌘K searches commands and tasks, N makes a new task, «?» lists the shortcuts; none fire while typing in a field.'
        )
      ],
      [
        'mentions',
        true,
        both('الإشارة @ والتنبيهات', '@ mentions and notifications'),
        both(
          'كتابة @ واسم عضو في تعليق تنبّهه، وكذلك الإسناد واقتراب الموعد؛ والملخص الأسبوعي بالبريد اختياري.',
          'Typing @ and a member’s name in a comment notifies them, as do assignments and near due dates; a weekly email digest is optional.'
        )
      ],
      [
        'export',
        true,
        both('التصدير إلى CSV وExcel', 'Export to CSV and Excel'),
        both(
          'تصدير صفوف العرض الحالي بتصفيته، بترميز UTF-8 مع BOM لتظهر العربية صحيحة، ويُسجَّل التصدير في سجل النشاط.',
          'Export the current view’s rows with its filters, in UTF-8 with a BOM so Arabic shows correctly; each export is written in the activity log.'
        )
      ],
      [
        'attachments',
        true,
        both('المرفقات', 'Attachments'),
        both(
          'ملفات على المهمة حتى 25 ميغابايت للملف، ومعاينة للصور وPDF، وحذف المرفق يُسجَّل.',
          'Files on a task, up to 25 MB each, with a preview for pictures and PDF; removing an attachment is logged.'
        )
      ],
      [
        'workweek',
        true,
        both('أيام العمل في السعودية', 'Saudi working days'),
        both(
          'الأحد إلى الخميس، والجمعة والسبت عطلة؛ «بعد 3 أيام عمل» تتخطى العطلة، والمنطقة الزمنية الرياض.',
          'Sunday to Thursday, with Friday and Saturday off; «in 3 working days» skips the weekend, and the time zone is Riyadh.'
        )
      ],
      [
        'timeTracking',
        false,
        both('تتبّع الوقت', 'Time tracking'),
        both(
          'تقدير للمهمة ومؤقّت يبدأ ويتوقف، وتقرير بالساعات لكل عضو ومشروع.',
          'An estimate on a task and a timer that starts and stops, with a report of hours per member and project.'
        )
      ],
      [
        'recurring',
        false,
        both('المهام المتكررة', 'Recurring tasks'),
        both(
          'مهمة تتكرر يوميًا أو أسبوعيًا أو شهريًا، وتُنشأ نسختها التالية حين تُنجز الحالية.',
          'A task that repeats daily, weekly or monthly; its next copy is made when the current one is done.'
        )
      ]
    ],
    data: [
      [
        'members',
        null,
        both('الأعضاء', 'Members'),
        both(
          'الاسم، البريد، الجوال (اختياري، 05xxxxxxxx)، الصورة، الدور في كل مساحة (مالك، عضو، ضيف)، حالة الدعوة، آخر نشاط؛ بيانات شخصية تُنزَّل أو تُحذف بطلب صاحبها',
          'Name, email, mobile (optional, 05xxxxxxxx), photo, role in each workspace (owner, member, guest), invite state, last active; personal data, downloaded or deleted at its owner’s request'
        )
      ],
      [
        'projects',
        null,
        both('المشاريع', 'Projects'),
        both(
          'الاسم، اللون، الوصف، الأعضاء وأدوارهم، من يراه، تاريخ البدء والانتهاء، مؤرشف، طريقة العرض الأخيرة لكل عضو',
          'Name, colour, description, members and their roles, who sees it, start and end dates, archived, each member’s last view'
        )
      ],
      [
        'tasks',
        null,
        both('المهام', 'Tasks'),
        both(
          'الرقم، المشروع، العنوان، الوصف، الحالة، الترتيب في العمود، المسؤولون، الموعد، الأولوية، التصنيف، بنود التحقق (النص، منجز)، المرفقات، من أنشأها، تواريخ الإنشاء والتعديل والإنجاز، محذوفة (حذف مؤقت يسمح بالتراجع)',
          'Number, project, title, description, status, order in the column, assignees, due date, priority, label, checklist items (text, done), attachments, created by, created, changed and done dates, deleted (a soft delete that allows undo)'
        )
      ],
      [
        'comments',
        null,
        both('التعليقات', 'Comments'),
        both('المهمة، الكاتب، النص، من أُشير إليهم، التاريخ، عُدّل', 'Task, author, text, members mentioned, date, edited')
      ],
      [
        'activity',
        null,
        both('سجل النشاط', 'Activity log'),
        both(
          'من، الإجراء (إضافة، تعديل، نقل، حذف، دعوة، دور، تصدير)، العنصر، القيمة قبل وبعد، الوقت؛ يُضاف إليه ولا يُعدَّل',
          'Who, the action (add, edit, move, delete, invite, role, export), the item, the value before and after, the time; added to, never edited'
        )
      ],
      [
        'savedViews',
        'savedViews',
        both('طرق العرض المحفوظة', 'Saved views'),
        both(
          'الاسم، صاحبها، المشروع، طريقة العرض، التصفية، الترتيب، مشتركة أو خاصة',
          'Name, owner, project, view, filters, sort, shared or personal'
        )
      ],
      [
        'timeEntries',
        'timeTracking',
        both('سجلات الوقت', 'Time entries'),
        both('المهمة، العضو، البداية، النهاية، الدقائق، ملاحظة', 'Task, member, start, end, minutes, note')
      ]
    ],
    nav: both(
      [
        'العمود الجانبي: مبدّل المساحة، مهامي، التنبيهات، التقويم، ثم المشاريع بألوانها وعدد مهامها المفتوحة، و«مشروع جديد»، وفي أسفله الأعضاء والإعدادات.',
        'الشريط العلوي: البحث ولوحة الأوامر (Ctrl+K)، جرس التنبيهات، قائمة الحساب.',
        'المسار الرئيسي: الدخول ← مهامي ← لوحة المشروع ← لوحة المهمة الجانبية (لها رابطها) ← العودة إلى اللوحة والتركيز على البطاقة.',
        'على الشاشة الضيقة ينتقل العمود الجانبي إلى درج، وتملأ لوحة المهمة الشاشة بزر رجوع.'
      ],
      [
        'The side column: the workspace switcher, my tasks, notifications, calendar, then the projects with their colours and open counts, and «New project»; members and settings at its foot.',
        'The top bar: search and the command palette (Ctrl+K), the notifications bell, the account menu.',
        'The main path: sign in → my tasks → project board → the task’s side panel (with its own link) → back to the board, with the focus on the card.',
        'On a narrow screen the side column moves into a drawer, and the task panel fills the screen with a back key.'
      ]
    ),
    copy: [
      [
        'emptyMyTasks',
        null,
        both(
          'لا مهام مسندة إليك. أنشئ مهمة أو اطلب من فريقك أن يُسند إليك واحدة.',
          'Nothing is assigned to you. Create a task or ask your team to assign you one.'
        )
      ],
      ['allDone', null, both('أنهيت مهام اليوم. أحسنت.', 'You are done for today. Well done.')],
      [
        'emptyProject',
        null,
        both('هذا المشروع فارغ. أضف أول مهمة وابدأ.', 'This project is empty. Add the first task to get going.')
      ],
      [
        'noMatch',
        null,
        both(
          'لا مهام بهذه التصفية. امسح التصفية لترى الكل.',
          'No tasks match these filters. Clear them to see everything.'
        )
      ],
      ['taskAdded', null, both('أُضيفت المهمة إلى «{col}».', 'Task added to «{col}».')],
      ['moved', null, both('نُقلت «{task}» إلى «{col}».', '«{task}» moved to «{col}».')],
      ['deleted', null, both('حُذفت المهمة.', 'Task deleted.')],
      ['undo', null, both('تراجع', 'Undo')],
      ['titleRequired', null, both('اكتب عنوان المهمة.', 'Write the task’s title.')],
      [
        'nameTaken',
        null,
        both('يوجد مشروع بهذا الاسم في المساحة.', 'There is already a project with this name in the workspace.')
      ],
      ['inviteSent', null, both('أُرسلت الدعوة إلى {email}.', 'Invite sent to {email}.')],
      [
        'noAccess',
        null,
        both(
          'ليست لديك صلاحية لهذا. اطلبها من مالك المساحة.',
          'You do not have access to this. Ask the workspace owner.'
        )
      ],
      [
        'lastOwner',
        null,
        both(
          'لا يمكن إزالة المالك الوحيد. انقل الملكية إلى عضو آخر أولًا.',
          'The only owner cannot be removed. Hand ownership to another member first.'
        )
      ],
      ['caughtUp', null, both('لا تنبيهات جديدة.', 'No new notifications.')],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. تغييراتك محفوظة وتُرسل حين يعود.',
          'You are offline. Your changes are kept and will be sent when you are back.'
        )
      ],
      ['bulkDone', 'bulkActions', both('تغيّرت المهام المحددة ({n}).', '{n} tasks changed.')],
      ['exportReady', 'export', both('الملف جاهز: {n} صف.', 'The file is ready: {n} rows.')]
    ]
  };
});

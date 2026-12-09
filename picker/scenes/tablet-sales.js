/*
 * Preview scene: a sales follow-up app (a CRM) in a tablet, for a rep in the field (catalog plan, phase 7, batch 1).
 * Browser: window.Hawiya.scenes['tablet-sales'].
 *
 * An iPad (or an Android tablet, as the identity's app shell says) on its side (ctx.tablet, scenes/tablet-kit.js):
 *   Sidebar   Today, Pipeline, Deals, Contacts, Tasks (what is due today or late); at its foot, this month's sales
 *             against the month's target. Its key folds it away; the keys 1 to 5 switch between the sections.
 *   Today     the identity's number cards (ctx.kpi): this month's sales (ctx.money, with the target bar), deals won,
 *             the open pipeline, follow-ups due; today's follow-ups as a checklist (a tick says so in a toast with
 *             «Undo»), and the coming meetings. The «New deal» key is the identity's button (ctx.button).
 *   Pipeline  a board of the five stages (New, Contacted, Proposal, Negotiation, Won) with their counts and totals;
 *             a card (company, amount, days in the stage, the owner's initials) opens the deal; its «Move to» key opens
 *             a popover beside it, and with a card focused ⌘ → / ⌘ ← move it a stage (mirrored in Arabic). On a narrow
 *             window the stages stack as sections, so nothing runs out sideways.
 *   Deals     a search, chips by stage, the rows (company, amount, stage, next step); the open deal beside them: a
 *             stage stepper (a click moves it), the amount, the chance to win, the expected close, the contacts (their
 *             phone as the identity writes it, ctx.tel; «Call» and «Email» log an activity), the activity timeline, a
 *             note field that adds to it, «Schedule follow-up» (a popover: tomorrow, in three days, next week; it adds
 *             a task), and Won / Lost (Lost asks why in a small form sheet).
 *   Contacts  the people of every deal, and the open one: phone, email, their deals.
 *   Tasks     every follow-up: late, today, coming, done.
 *   New deal  ⌘ N or the + key: a form sheet (company, contact, amount, stage, expected close) that checks itself
 *             beside the fields; Save adds the deal to the list and the board, and opens it.
 *   Keys      ⌘ N new deal, ⌘ F search, ⌘ → / ⌘ ← move a deal, 1–5 the sections, ⌘ / the shortcuts panel (also from
 *             its key); Esc closes what is open.
 * On a narrow window the sidebar slides over the columns, and the list and the deal take the screen in turn (a back
 * key returns to the list). «Today» is fixed (Wednesday 9 December 2026), so the example stays the same.
 *
 * The state, start(): Today, with the first deal chosen for the Deals section.
 *   sec  the section; side  the sidebar shows; show  'list' | 'detail' (the column a narrow window shows); sel  the
 *   open deal's id; csel  the open contact ('<deal>-<n>'); q  the search; f  the chip (0 all, 1–5 a stage, 6 lost);
 *   deals  [{ id, stage 0–4, amount, days, owner, close, next (days from today), follow, lost: null | { reason,
 *   note }, log: [what was done here], own: null | { company, contact } (a new deal) }], their words by id in TEXT;
 *   tasks  [{ id, deal, day, done, t (its words by index) | null (a follow-up) }]; seq  the next new id; note  the
 *   note being written; pop  null | { kind: 'move' | 'follow', id, y, x } (where its key is, as a share of the
 *   screen); sheet  null | { kind: 'new', company, contact, amount, stage, close, errors } | { kind: 'lost', id,
 *   reason, note, error }; keys  the shortcuts panel shows; toast  null | { text, at }; undo  what «Undo» puts back.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kits'.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'المبيعات',
      date: 'الأربعاء ٩ ديسمبر',
      nav: 'الأقسام',
      sec: {
        today: 'اليوم',
        pipeline: 'مسار الصفقات',
        deals: 'الصفقات',
        contacts: 'جهات الاتصال',
        tasks: 'المهام'
      },
      dueBadge: 'مهام مستحقة: {n}',
      goal: 'هدف ديسمبر',
      goalOf: '{done} من {target}',
      goalLabel: 'تحقق {p} من هدف الشهر',
      hello: 'صباح الخير يا ماجد',
      helloSub: 'المتابعات المستحقة: {tasks} · اجتماعات اليوم: {meets}',
      newDeal: 'صفقة جديدة',
      kpi: {
        sales: 'مبيعات هذا الشهر',
        won: 'صفقات مكسوبة هذا الشهر',
        open: 'قيمة الصفقات المفتوحة',
        due: 'متابعات مستحقة'
      },
      ofTarget: '{p} من الهدف',
      follow: 'متابعات اليوم',
      followEmpty: 'لا متابعات مستحقة. يوم هادئ.',
      meets: 'الاجتماعات القادمة',
      late: 'متأخرة',
      today: 'اليوم',
      tomorrow: 'غدًا',
      yesterday: 'أمس',
      in3: 'بعد ثلاثة أيام',
      nextWeek: 'الأسبوع القادم',
      doneToast: 'أُنجزت المهمة',
      undoneToast: 'أُعيدت المهمة إلى القائمة',
      undo: 'تراجع',
      openDeal: 'افتح صفقة {company}',
      pipeSub: 'الصفقات المفتوحة: {n} · {total}',
      pipeHint: 'انقل الصفقة من زر «انقل إلى» في بطاقتها، أو اضغط {next} أو {prev} والبطاقة محددة.',
      moveTo: 'انقل إلى',
      moveDeal: 'انقل صفقة {company}',
      lostDots: 'خاسرة…',
      stages: ['جديدة', 'تم التواصل', 'عرض السعر', 'التفاوض', 'مكسوبة'],
      lost: 'خاسرة',
      inStage: 'في المرحلة منذ {d}',
      stale: 'راكدة',
      laneEmpty: 'لا صفقات',
      laneCount: 'العدد: {n}',
      cardLabel: '{company}، {amount}، {stage}، في المرحلة منذ {d}، المسؤول: {owner}',
      days: {
        zero: 'أقل من يوم',
        one: 'يوم واحد',
        two: 'يومين',
        few: '{n} أيام',
        many: '{n} يومًا',
        other: '{n} يوم'
      },
      search: 'ابحث عن شركة أو شخص',
      all: 'الكل',
      filter: 'تصفية حسب المرحلة',
      count: 'النتائج: {n}',
      none: 'لا صفقات هنا',
      noMatch: 'لا شيء يطابق «{q}»',
      pick: 'اختر صفقة لعرضها',
      list: 'قائمة الصفقات',
      deal: 'الصفقة',
      amount: 'القيمة',
      chance: 'احتمال الفوز',
      close: 'الإغلاق المتوقع',
      next: 'الخطوة التالية',
      nextOn: 'التالي: {when}',
      ownerOf: 'المسؤول: {name}',
      stagesTitle: 'المرحلة',
      moveStage: 'انقل إلى مرحلة {stage}',
      markWon: 'سجّلها مكسوبة',
      markLost: 'سجّلها خاسرة',
      reopen: 'أعد فتح الصفقة',
      followUp: 'جدول متابعة',
      followWhen: 'متى تتابع؟',
      people: 'جهات الاتصال',
      call: 'اتصال',
      email: 'بريد',
      callWho: 'اتصل بـ{name}',
      mailWho: 'راسل {name}',
      phone: 'الجوال',
      mail: 'البريد',
      activity: 'سجل النشاط',
      addNote: 'أضف ملاحظة',
      notePh: 'ماذا حدث في آخر تواصل؟',
      add: 'أضف',
      noteToast: 'أُضيفت الملاحظة',
      log: {
        stage: 'انتقلت إلى مرحلة «{stage}»',
        call: 'اتصال مع {name}',
        email: 'رسالة إلى {name}',
        follow: 'جُدولت متابعة: {when}',
        lost: 'سُجّلت خاسرة: {reason}',
        reopen: 'أُعيد فتح الصفقة',
        created: 'أُنشئت الصفقة'
      },
      callToast: 'سُجّل الاتصال مع {name}',
      mailToast: 'سُجّلت الرسالة إلى {name}',
      followToast: 'جُدولت متابعة: {when}',
      followTask: 'تابع مع {company}',
      movedToast: 'نُقلت {company} إلى «{stage}»',
      wonToast: 'مبروك! كسبت صفقة {company}',
      lostToast: 'سُجّلت صفقة {company} خاسرة',
      reopenToast: 'أُعيد فتح صفقة {company}',
      addedToast: 'أُضيفت صفقة {company}',
      lostTitle: 'لماذا خسرنا الصفقة؟',
      lostHint: 'معرفة السبب تساعدك في العروض القادمة.',
      reasons: ['السعر أعلى من ميزانيتهم', 'اختاروا منافسًا', 'لا ميزانية هذا العام', 'التوقيت غير مناسب', 'سبب آخر'],
      lostNote: 'ملاحظة (اختيارية)',
      needReason: 'اختر سببًا.',
      lostDone: 'سجّل',
      lostBadge: 'خاسرة: {reason}',
      form: {
        company: 'الشركة',
        contact: 'جهة الاتصال',
        amount: 'القيمة',
        stage: 'المرحلة',
        close: 'الإغلاق المتوقع',
        endOf: 'نهاية {month}',
        save: 'احفظ',
        needCompany: 'اكتب اسم الشركة.',
        needAmount: 'اكتب قيمة أكبر من صفر بالأرقام.',
        companyPh: 'مثل: شركة الأفق',
        contactPh: 'الاسم الكامل',
        amountPh: '٥٠٠٠٠'
      },
      firstCall: 'مكالمة تعارف',
      contactsSub: 'العدد: {n}',
      contactPick: 'اختر شخصًا لعرض بياناته',
      theirDeals: 'الصفقات المرتبطة',
      tasksSub: 'المفتوحة: {n}',
      groups: { late: 'متأخرة', today: 'اليوم', soon: 'القادمة', done: 'أُنجزت' },
      tasksEmpty: 'لا شيء هنا',
      keys: 'اختصارات لوحة المفاتيح',
      kgroups: { deals: 'الصفقات', go: 'التنقل', view: 'العرض' },
      shortcut: {
        newDeal: 'صفقة جديدة',
        search: 'ابحث في الصفقات',
        next: 'انقل الصفقة إلى المرحلة التالية',
        prev: 'أعدها إلى المرحلة السابقة',
        save: 'احفظ النموذج المفتوح',
        sections: 'اليوم، المسار، الصفقات، جهات الاتصال، المهام',
        keys: 'هذه القائمة',
        close: 'أغلق النافذة المفتوحة'
      },
      am: 'ص',
      pm: 'م',
      owners: ['ماجد العنزي', 'سارة الحربي', 'فهد الدوسري'],
      deals: [
        {
          company: 'رواسي للمقاولات',
          city: 'الرياض',
          contacts: [['عبدالله السبيعي', 'مدير المشتريات']],
          next: 'إرسال العرض النهائي بعد الخصم',
          log: ['اتصال: طلب خصمًا على التوريد السنوي', 'اجتماع في مكتبهم لمراجعة البنود', 'أُرسل عرض السعر الأول']
        },
        {
          company: 'مستشفى دار الشفاء',
          city: 'جدة',
          contacts: [
            ['د. هيفاء الزهراني', 'مديرة تقنية المعلومات'],
            ['فيصل العتيبي', 'مهندس الأنظمة']
          ],
          next: 'عرض تجريبي لفريق التقنية',
          log: ['أُرسل العرض الفني والمالي', 'اجتماع تعريفي مع الإدارة']
        },
        {
          company: 'مطاعم نكهة الدار',
          city: 'الدمام',
          contacts: [['سلمان القرني', 'مدير العمليات']],
          next: 'إرسال قائمة أسعار الفروع',
          log: ['اتصال أول: يريدون نظامًا موحدًا لكل الفروع']
        },
        {
          company: 'مدارس الأفق الأهلية',
          city: 'الرياض',
          contacts: [['منى الشهري', 'مديرة الشؤون الإدارية']],
          next: 'مكالمة تعارف',
          log: ['وصل الطلب من نموذج الموقع']
        },
        {
          company: 'سدير للتقنية',
          city: 'الرياض',
          contacts: [['تركي المالكي', 'الرئيس التنفيذي']],
          next: 'متابعة العرض، لم يصل رد منذ أسبوعين',
          log: ['أُرسل العرض', 'عرض تجريبي عن بُعد']
        },
        {
          company: 'مجموعة النخلة التجارية',
          city: 'الرياض',
          contacts: [
            ['خالد العمري', 'المدير المالي'],
            ['هند الزامل', 'مديرة المشتريات']
          ],
          next: 'تجهيز مسودة العقد للإدارة القانونية',
          log: ['اجتماع: اتفقنا على مدة العقد', 'اتصال: أسئلة عن الدعم الفني', 'أُرسل العرض المعدّل']
        },
        {
          company: 'صيدليات الواحة',
          city: 'الخبر',
          contacts: [['ريم الدوسري', 'مديرة المشتريات']],
          next: 'جدولة التركيب في الفروع',
          log: ['وُقّع العقد', 'اجتماع التفاوض الأخير']
        },
        {
          company: 'فندق مرسى جدة',
          city: 'جدة',
          contacts: [['ياسر باعشن', 'مدير المرافق']],
          next: 'تأكيد موعد زيارة الموقع',
          log: ['اتصال: مهتمون بالتجديد قبل الموسم']
        },
        {
          company: 'جسور اللوجستية',
          city: 'الدمام',
          contacts: [['نواف الحربي', 'مدير الأسطول']],
          next: 'مكالمة لفهم احتياجهم',
          log: ['تعارفنا في معرض النقل']
        },
        {
          company: 'معهد المهارة للتدريب',
          city: 'المدينة المنورة',
          contacts: [['أمل الجهني', 'المديرة العامة']],
          next: 'تسليم الحسابات وتدريب الفريق',
          log: ['وُقّع العقد', 'أُرسل العرض النهائي']
        },
        {
          company: 'مصنع الريف للأغذية',
          city: 'القصيم',
          contacts: [['عمر الرشيدي', 'مدير المصنع']],
          next: 'إرسال قائمة الأسعار المفصلة',
          log: ['زيارة للمصنع', 'اتصال: يحتاجون ربطًا مع المستودع']
        },
        {
          company: 'عيادات بسمة لطب الأسنان',
          city: 'الرياض',
          contacts: [['لمى القحطاني', 'مديرة العيادات']],
          next: 'متابعة بعد شهر من التشغيل',
          log: ['وُقّع العقد']
        },
        {
          company: 'مدار للعقار',
          city: 'جدة',
          contacts: [['سعد الغامدي', 'مدير المبيعات']],
          next: 'لا خطوة تالية',
          log: ['أبلغونا أن السعر فوق ميزانيتهم', 'أُرسل العرض']
        }
      ],
      tasks: [
        'اتصل بعبدالله بشأن الخصم',
        'أرسل قائمة أسعار الفروع',
        'تابع العرض مع تركي',
        'أكّد موعد زيارة الفندق',
        'أرسل قائمة الأسعار المفصلة',
        'جهّز مسودة العقد',
        'مكالمة تعارف مع نواف',
        'رتّب مكالمة مع منى'
      ],
      meetings: [
        ['عرض تجريبي للنظام', 'عن بُعد'],
        ['مراجعة بنود العقد', 'مكتبهم، حي العليا'],
        ['جولة في موقع المشروع', 'شمال الرياض'],
        ['اجتماع مع الإدارة', 'بريدة']
      ]
    },
    en: {
      app: 'Sales',
      date: 'Wed 9 Dec',
      nav: 'Sections',
      sec: {
        today: 'Today',
        pipeline: 'Pipeline',
        deals: 'Deals',
        contacts: 'Contacts',
        tasks: 'Tasks'
      },
      dueBadge: 'Due: {n}',
      goal: 'December target',
      goalOf: '{done} of {target}',
      goalLabel: '{p} of the month’s target reached',
      hello: 'Good morning, Majed',
      helloSub: 'Follow-ups due: {tasks} · Meetings today: {meets}',
      newDeal: 'New deal',
      kpi: {
        sales: 'Sales this month',
        won: 'Deals won this month',
        open: 'Open pipeline',
        due: 'Follow-ups due'
      },
      ofTarget: '{p} of target',
      follow: 'Today’s follow-ups',
      followEmpty: 'Nothing due. A quiet day.',
      meets: 'Coming meetings',
      late: 'Late',
      today: 'Today',
      tomorrow: 'Tomorrow',
      yesterday: 'Yesterday',
      in3: 'In three days',
      nextWeek: 'Next week',
      doneToast: 'Task done',
      undoneToast: 'Task back on the list',
      undo: 'Undo',
      openDeal: 'Open the {company} deal',
      pipeSub: 'Open deals: {n} · {total}',
      pipeHint: 'Move a deal with “Move to” on its card, or press {next} or {prev} with a card focused.',
      moveTo: 'Move to',
      moveDeal: 'Move the {company} deal',
      lostDots: 'Lost…',
      stages: ['New', 'Contacted', 'Proposal', 'Negotiation', 'Won'],
      lost: 'Lost',
      inStage: 'In this stage for {d}',
      stale: 'Stalled',
      laneEmpty: 'No deals',
      laneCount: 'Count: {n}',
      cardLabel: '{company}, {amount}, {stage}, in this stage for {d}, owner: {owner}',
      // (English needs only one and other; the rest match the Arabic forms' shape)
      days: {
        zero: 'under a day',
        one: '{n} day',
        two: '{n} days',
        few: '{n} days',
        many: '{n} days',
        other: '{n} days'
      },
      search: 'Search a company or person',
      all: 'All',
      filter: 'Filter by stage',
      count: 'Results: {n}',
      none: 'No deals here',
      noMatch: 'Nothing matches “{q}”',
      pick: 'Choose a deal to see it',
      list: 'Deals list',
      deal: 'Deal',
      amount: 'Amount',
      chance: 'Chance to win',
      close: 'Expected close',
      next: 'Next step',
      nextOn: 'Next: {when}',
      ownerOf: 'Owner: {name}',
      stagesTitle: 'Stage',
      moveStage: 'Move to the {stage} stage',
      markWon: 'Mark as won',
      markLost: 'Mark as lost',
      reopen: 'Reopen the deal',
      followUp: 'Schedule follow-up',
      followWhen: 'When do you follow up?',
      people: 'Contacts',
      call: 'Call',
      email: 'Email',
      callWho: 'Call {name}',
      mailWho: 'Email {name}',
      phone: 'Mobile',
      mail: 'Email',
      activity: 'Activity',
      addNote: 'Add a note',
      notePh: 'What happened in the last contact?',
      add: 'Add',
      noteToast: 'Note added',
      log: {
        stage: 'Moved to “{stage}”',
        call: 'Call with {name}',
        email: 'Email to {name}',
        follow: 'Follow-up scheduled: {when}',
        lost: 'Marked as lost: {reason}',
        reopen: 'Deal reopened',
        created: 'Deal created'
      },
      callToast: 'Call with {name} logged',
      mailToast: 'Email to {name} logged',
      followToast: 'Follow-up scheduled: {when}',
      followTask: 'Follow up with {company}',
      movedToast: '{company} moved to “{stage}”',
      wonToast: 'Well done! {company} is won',
      lostToast: '{company} marked as lost',
      reopenToast: '{company} reopened',
      addedToast: '{company} added',
      lostTitle: 'Why was the deal lost?',
      lostHint: 'Knowing why helps with the next proposals.',
      reasons: [
        'Price above their budget',
        'Chose a competitor',
        'No budget this year',
        'Bad timing',
        'Another reason'
      ],
      lostNote: 'Note (optional)',
      needReason: 'Choose a reason.',
      lostDone: 'Save',
      lostBadge: 'Lost: {reason}',
      form: {
        company: 'Company',
        contact: 'Contact',
        amount: 'Amount',
        stage: 'Stage',
        close: 'Expected close',
        endOf: 'End of {month}',
        save: 'Save',
        needCompany: 'Write the company’s name.',
        needAmount: 'Write an amount above zero, in figures.',
        companyPh: 'For example: Alufuq Co.',
        contactPh: 'Full name',
        amountPh: '50000'
      },
      firstCall: 'Intro call',
      contactsSub: 'Count: {n}',
      contactPick: 'Choose a person to see their details',
      theirDeals: 'Their deals',
      tasksSub: 'Open: {n}',
      groups: { late: 'Late', today: 'Today', soon: 'Coming', done: 'Done' },
      tasksEmpty: 'Nothing here',
      keys: 'Keyboard shortcuts',
      kgroups: { deals: 'Deals', go: 'Moving around', view: 'View' },
      shortcut: {
        newDeal: 'New deal',
        search: 'Search deals',
        next: 'Move the deal to the next stage',
        prev: 'Move it back a stage',
        save: 'Save the open form',
        sections: 'Today, Pipeline, Deals, Contacts, Tasks',
        keys: 'This list',
        close: 'Close what is open'
      },
      am: 'AM',
      pm: 'PM',
      owners: ['Majed Alanazi', 'Sara Alharbi', 'Fahad Aldosari'],
      deals: [
        {
          company: 'Rawasi Contracting',
          city: 'Riyadh',
          contacts: [['Abdullah Alsubaie', 'Procurement manager']],
          next: 'Send the final quote with the discount',
          log: [
            'Call: asked for a discount on the yearly supply',
            'Meeting at their office to go through the terms',
            'First quote sent'
          ]
        },
        {
          company: 'Dar Alshifa Hospital',
          city: 'Jeddah',
          contacts: [
            ['Dr. Haifa Alzahrani', 'IT director'],
            ['Faisal Alotaibi', 'Systems engineer']
          ],
          next: 'Demo for the IT team',
          log: ['Technical and pricing proposal sent', 'Intro meeting with management']
        },
        {
          company: 'Nakhat Aldar Restaurants',
          city: 'Dammam',
          contacts: [['Salman Alqarni', 'Operations manager']],
          next: 'Send the branches’ price list',
          log: ['First call: they want one system for all branches']
        },
        {
          company: 'Alufuq Private Schools',
          city: 'Riyadh',
          contacts: [['Mona Alshehri', 'Head of administration']],
          next: 'Intro call',
          log: ['Lead came in from the website form']
        },
        {
          company: 'Sudair Tech',
          city: 'Riyadh',
          contacts: [['Turki Almalki', 'Chief executive']],
          next: 'Chase the proposal; no reply in two weeks',
          log: ['Proposal sent', 'Remote demo']
        },
        {
          company: 'Alnakhla Trading Group',
          city: 'Riyadh',
          contacts: [
            ['Khalid Alomari', 'Finance director'],
            ['Hind Alzamil', 'Procurement manager']
          ],
          next: 'Prepare the contract draft for legal',
          log: ['Meeting: agreed on the contract length', 'Call: questions about support', 'Revised proposal sent']
        },
        {
          company: 'Alwaha Pharmacies',
          city: 'Khobar',
          contacts: [['Reem Aldosari', 'Purchasing manager']],
          next: 'Schedule installation in the branches',
          log: ['Contract signed', 'Final negotiation meeting']
        },
        {
          company: 'Marsa Jeddah Hotel',
          city: 'Jeddah',
          contacts: [['Yasser Baeshen', 'Facilities manager']],
          next: 'Confirm the site visit time',
          log: ['Call: keen to renew before the season']
        },
        {
          company: 'Jusoor Logistics',
          city: 'Dammam',
          contacts: [['Nawaf Alharbi', 'Fleet manager']],
          next: 'Discovery call',
          log: ['Met at the transport expo']
        },
        {
          company: 'Almaharah Training Institute',
          city: 'Madinah',
          contacts: [['Amal Aljohani', 'General manager']],
          next: 'Hand over the accounts and train the team',
          log: ['Contract signed', 'Final proposal sent']
        },
        {
          company: 'Alreef Foods Factory',
          city: 'Qassim',
          contacts: [['Omar Alrashidi', 'Plant manager']],
          next: 'Send the detailed price list',
          log: ['Visit to the factory', 'Call: they need a link with the warehouse']
        },
        {
          company: 'Basma Dental Clinics',
          city: 'Riyadh',
          contacts: [['Lama Alqahtani', 'Clinics manager']],
          next: 'Check in after a month live',
          log: ['Contract signed']
        },
        {
          company: 'Madar Real Estate',
          city: 'Jeddah',
          contacts: [['Saad Alghamdi', 'Sales director']],
          next: 'No next step',
          log: ['Told us the price is above their budget', 'Proposal sent']
        }
      ],
      tasks: [
        'Call Abdullah about the discount',
        'Send the branches’ price list',
        'Chase the proposal with Turki',
        'Confirm the hotel site visit',
        'Send the detailed price list',
        'Prepare the contract draft',
        'Discovery call with Nawaf',
        'Set up a call with Mona'
      ],
      meetings: [
        ['Product demo', 'Online'],
        ['Contract review', 'Their office, Olaya'],
        ['Project site tour', 'North Riyadh'],
        ['Meeting with management', 'Buraydah']
      ]
    }
  };

  var SECTIONS = [
    ['today', 'calendar'],
    ['pipeline', 'grid'],
    ['deals', 'list'],
    ['contacts', 'people'],
    ['tasks', 'check']
  ];
  var CHANCE = [10, 25, 50, 75, 100];
  var TARGET = 1500000;
  var STALE = 14;
  // The expected close a new deal can take: the end of this month and the next three (days from today).
  var CLOSES = [22, 53, 81, 112];
  // Each deal at the start (its words are in TEXT, by id): stage, amount, days in the stage, owner (0: the rep), the
  // expected close and the next step (days from today), lost (a reason's index), the contacts' phones and emails, and
  // each line of its activity: [kind, days from today].
  var DEALS = [
    { stage: 3, amount: 480000, days: 6, owner: 0, close: 16, next: 0, phones: ['0551234870'], mails: ['abdullah.s'], log: [['call', -1], ['meet', -6], ['email', -11]] }, // prettier-ignore
    { stage: 2, amount: 920000, days: 12, owner: 1, close: 38, next: 0, phones: ['0569870012', '0532204415'], mails: ['h.zahrani', 'faisal.o'], log: [['email', -12], ['meet', -19]] }, // prettier-ignore
    { stage: 1, amount: 145000, days: 3, owner: 0, close: 45, next: 0, phones: ['0548823190'], mails: ['salman.q'], log: [['call', -3]] }, // prettier-ignore
    { stage: 0, amount: 210000, days: 1, owner: 0, close: 70, next: 2, phones: ['0507741236'], mails: ['mona.sh'], log: [['note', -1]] }, // prettier-ignore
    { stage: 2, amount: 360000, days: 18, owner: 2, close: 22, next: -2, phones: ['0593316640'], mails: ['turki'], log: [['email', -18], ['meet', -21]] }, // prettier-ignore
    { stage: 3, amount: 1150000, days: 9, owner: 0, close: 22, next: 1, phones: ['0554409981', '0561120034'], mails: ['k.alomari', 'hind.z'], log: [['meet', -2], ['call', -5], ['email', -9]] }, // prettier-ignore
    { stage: 4, amount: 275000, days: 5, owner: 1, close: -5, next: 6, phones: ['0538861120'], mails: ['reem.d'], log: [['note', -5], ['meet', -7]] }, // prettier-ignore
    { stage: 1, amount: 190000, days: 7, owner: 2, close: 53, next: 0, phones: ['0566603321'], mails: ['yasser.b'], log: [['call', -7]] }, // prettier-ignore
    { stage: 0, amount: 520000, days: 2, owner: 0, close: 81, next: 3, phones: ['0509915547'], mails: ['nawaf.h'], log: [['meet', -2]] }, // prettier-ignore
    { stage: 4, amount: 140000, days: 3, owner: 0, close: -3, next: 4, phones: ['0547728810'], mails: ['amal.j'], log: [['note', -3], ['email', -8]] }, // prettier-ignore
    { stage: 2, amount: 640000, days: 5, owner: 0, close: 30, next: 0, phones: ['0558830274'], mails: ['omar.r'], log: [['meet', -5], ['call', -8]] }, // prettier-ignore
    { stage: 4, amount: 330000, days: 1, owner: 1, close: -1, next: 30, phones: ['0592240066'], mails: ['lama.q'], log: [['note', -1]] }, // prettier-ignore
    { stage: 2, amount: 410000, days: 10, owner: 0, close: 10, next: 0, lost: 0, phones: ['0571193385'], mails: ['saad.g'], log: [['note', -4], ['email', -14]] } // prettier-ignore
  ];
  // The follow-ups at the start: [deal, days from today, done] (their words are in TEXT, by index).
  var TASKS = [
    [1, 0, false],
    [3, 0, false],
    [5, -2, false],
    [8, 0, false],
    [11, 0, true],
    [6, 1, false],
    [9, 3, false],
    [4, 2, false]
  ];
  // The meetings: [deal, days from today, hour, minute] (their words are in TEXT, by index).
  var MEETINGS = [
    [2, 0, 11, 0],
    [6, 0, 14, 30],
    [1, 1, 10, 0],
    [11, 2, 9, 30]
  ];
  var GLYPH = { call: 'phone', email: 'send', meet: 'calendar', note: 'note', stage: 'chart', follow: 'clock' };

  function start() {
    return {
      sec: 'today',
      side: true,
      show: 'list',
      sel: 1,
      csel: '1-0',
      q: '',
      f: 0,
      deals: DEALS.map(function (d, i) {
        return {
          id: i + 1,
          stage: d.stage,
          amount: d.amount,
          days: d.days,
          owner: d.owner,
          close: d.close,
          next: d.next,
          follow: false,
          lost: d.lost != null ? { reason: d.lost, note: '' } : null,
          log: [],
          own: null
        };
      }),
      tasks: TASKS.map(function (t, i) {
        return { id: i + 1, deal: t[0], day: t[1], done: t[2], t: i };
      }),
      seq: 100,
      note: '',
      pop: null,
      sheet: null,
      keys: false,
      toast: null,
      undo: null
    };
  }

  function fill(s, v) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, x) {
      return Object.prototype.hasOwnProperty.call(v, x) ? v[x] : '';
    });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function initials(name) {
    var parts = String(name)
      .replace(/^(د\.|Dr\.)\s*/, '')
      .trim()
      .split(/\s+/);
    // An Arabic family name's «ال» is not its initial; the two letters stay apart (a zero-width non-joiner).
    var second = parts[1] ? parts[1].replace(/^ال(?=..)/, '').charAt(0) : '';
    var first = (parts[0] || '').charAt(0);
    return /[\u0600-\u06ff]/.test(first + second) && second ? first + '\u200c' + second : first + second;
  }
  // Digits as typed (Arabic-Indic or Western, with separators) → a number, or NaN.
  function toNumber(s) {
    var t = String(s || '')
      .replace(/[٠-٩]/g, function (c) {
        return String(c.charCodeAt(0) - 0x0660);
      })
      .replace(/[۰-۹]/g, function (c) {
        return String(c.charCodeAt(0) - 0x06f0);
      })
      .replace(/[\s,٬']/g, '')
      .replace('٫', '.');
    return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var tk = ctx.tablet;
    if (!tk) return el('div');
    var app = ctx.app;
    var mod = tk.mod;
    var en = ctx.lang === 'en';
    var fwdKey = en ? 'ArrowRight' : 'ArrowLeft';
    var backKey = en ? 'ArrowLeft' : 'ArrowRight';
    var fwdArrow = en ? '→' : '←';
    var backArrow = en ? '←' : '→';
    var compactMoney = { notation: 'compact', maximumFractionDigits: 2 };

    /* ---- the data, read ---- */
    function words(d) {
      if (d.own)
        return {
          company: d.own.company,
          city: '',
          next: d.follow ? fill(T.followTask, { company: d.own.company }) : T.firstCall,
          contacts: d.own.contact ? [{ name: d.own.contact, role: '', phone: null, email: null }] : [],
          log: []
        };
      var w = T.deals[d.id - 1];
      var D = DEALS[d.id - 1];
      return {
        company: w.company,
        city: w.city,
        next: d.follow ? fill(T.followTask, { company: w.company }) : w.next,
        contacts: w.contacts.map(function (c, i) {
          return {
            name: c[0],
            role: c[1],
            phone: D.phones[i],
            email: D.mails[i] + (en ? '@example.com' : '@example.sa')
          };
        }),
        log: w.log.map(function (text, i) {
          return { kind: D.log[i][0], day: D.log[i][1], text: text };
        })
      };
    }
    function find(id) {
      return S.deals.filter(function (d) {
        return d.id === id;
      })[0];
    }
    function isOpen(d) {
      return !d.lost && d.stage < 4;
    }
    function isWon(d) {
      return !d.lost && d.stage === 4;
    }
    function stageName(d) {
      return d.lost ? T.lost : T.stages[d.stage];
    }
    function stageColor(d) {
      if (d.lost) return 'var(--color-danger)';
      if (d.stage === 4) return 'var(--color-success)';
      return 'var(--color-chart-' + (d.stage + 1) + ')';
    }
    function dayDate(off) {
      return new Date(2026, 11, 9 + off);
    }
    function dayLabel(off) {
      if (off === 0) return T.today;
      if (off === 1) return T.tomorrow;
      if (off === -1) return T.yesterday;
      return ctx.date(dayDate(off), { weekday: 'short', day: 'numeric', month: 'short' });
    }
    function dayCount(n) {
      if (n === 0) return T.days.zero;
      var cat;
      try {
        cat = new Intl.PluralRules(en ? 'en' : 'ar').select(n);
      } catch (e) {
        cat = 'other';
      }
      return fill(T.days[cat] || T.days.other, { n: ctx.num(n) });
    }
    function pct(n) {
      return ctx.num(n / 100, { style: 'percent', maximumFractionDigits: 0 });
    }
    function time(h, m) {
      var h12 = h % 12 || 12;
      return ctx.num(h12) + ':' + ctx.num(m, { minimumIntegerDigits: 2 }) + ' ' + (h < 12 ? T.am : T.pm);
    }
    function wonSum() {
      return S.deals.filter(isWon).reduce(function (a, d) {
        return a + d.amount;
      }, 0);
    }
    function openSum() {
      return S.deals.filter(isOpen).reduce(function (a, d) {
        return a + d.amount;
      }, 0);
    }
    function due() {
      return S.tasks.filter(function (t) {
        return !t.done && t.day <= 0;
      });
    }
    function taskText(t) {
      if (t.t != null) return T.tasks[t.t];
      var d = find(t.deal);
      return fill(T.followTask, { company: d ? words(d).company : '' });
    }

    /* ---- what the user does ---- */
    function later(k) {
      tk.focus(k);
    }
    function snapshot() {
      return JSON.parse(JSON.stringify({ deals: S.deals, tasks: S.tasks }));
    }
    function toast(text, undo) {
      var stamp = Date.now();
      ctx.set({ toast: { text: text, at: stamp }, undo: undo || null });
      ctx.later(4200, function (st) {
        if (st.toast && st.toast.at === stamp) {
          st.toast = null;
          st.undo = null;
        }
      });
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      ctx.set(function (st) {
        st.deals = u.deals;
        st.tasks = u.tasks;
        st.toast = null;
        st.undo = null;
      });
    }
    // Where the key that opens a popover is, as a share of the screen (so the tablet's zoom does not matter).
    function anchorOf(e) {
      var b = e && e.currentTarget;
      var scr = b && b.closest ? b.closest('.tb-screen') : null;
      if (!scr) return { y: 0.09, x: 0.03 };
      var s = scr.getBoundingClientRect();
      var r = b.getBoundingClientRect();
      if (!s.width || !s.height) return { y: 0.09, x: 0.03 };
      return { y: (r.bottom - s.top) / s.height, x: en ? (s.right - r.right) / s.width : (r.left - s.left) / s.width };
    }
    function place(box, a, w) {
      var p = function (v) {
        return Math.round(Math.max(0, v) * 1000) / 10 + '%';
      };
      box.style.insetBlockStart = 'max(8px, min(calc(' + p(a.y) + ' + 6px), calc(100% - 340px)))';
      box.style.insetInlineEnd = 'max(8px, min(' + p(a.x) + ', calc(100% - ' + (w + 8) + 'px)))';
      box.style.inlineSize = 'min(' + w + 'px, calc(100% - 16px))';
    }
    function go(sec, focus) {
      ctx.set({ sec: sec, show: 'list', pop: null });
      if (focus) later(focus);
    }
    function openDeal(id) {
      ctx.set({ sec: 'deals', sel: id, show: 'detail', pop: null, note: '' });
      later('row-' + id);
    }
    function move(id, to) {
      var d = find(id);
      if (!d || d.lost) return;
      to = Math.max(0, Math.min(4, to));
      if (to === d.stage) return;
      var snap = snapshot();
      var company = words(d).company;
      ctx.set(function (st) {
        d.stage = to;
        d.days = 0;
        d.log.push({ kind: 'stage', stage: to });
        st.pop = null;
      });
      toast(
        to === 4
          ? fill(T.wonToast, { company: company })
          : fill(T.movedToast, { company: company, stage: T.stages[to] }),
        snap
      );
    }
    function reopen(id) {
      var d = find(id);
      if (!d || !d.lost) return;
      var snap = snapshot();
      ctx.set(function () {
        d.lost = null;
        d.log.push({ kind: 'reopen' });
      });
      toast(fill(T.reopenToast, { company: words(d).company }), snap);
      later('deal-won');
    }
    function askLost(id) {
      ctx.set({ pop: null, keys: false, sheet: { kind: 'lost', id: id, reason: null, note: '', error: '' } });
    }
    function saveLost() {
      var sh = S.sheet;
      var d = sh && find(sh.id);
      if (!d) return;
      if (sh.reason == null) {
        ctx.set(function (st) {
          st.sheet = Object.assign({}, st.sheet, { error: T.needReason });
        });
        later('reason-0');
        return;
      }
      var snap = snapshot();
      ctx.set(function (st) {
        d.lost = { reason: sh.reason, note: String(sh.note || '').trim() };
        d.log.push({ kind: 'lost', reason: sh.reason });
        st.sheet = null;
      });
      toast(fill(T.lostToast, { company: words(d).company }), snap);
      later('deal-reopen');
    }
    function toggleTask(id) {
      var t = S.tasks.filter(function (x) {
        return x.id === id;
      })[0];
      if (!t) return;
      var snap = snapshot();
      ctx.set(function () {
        t.done = !t.done;
      });
      toast(t.done ? T.doneToast : T.undoneToast, snap);
    }
    function logContact(d, kind, name) {
      var snap = snapshot();
      ctx.set(function () {
        d.log.push({ kind: kind, name: name });
      });
      toast(fill(kind === 'call' ? T.callToast : T.mailToast, { name: name }), snap);
    }
    function addNote() {
      var d = find(S.sel);
      var text = String(S.note || '').trim();
      if (!d || !text) {
        later('deal-note');
        return;
      }
      var snap = snapshot();
      ctx.set(function (st) {
        d.log.push({ kind: 'note', text: text });
        st.note = '';
      });
      toast(T.noteToast, snap);
      later('deal-note');
    }
    function schedule(days) {
      var d = find(S.sel);
      if (!d) return;
      var snap = snapshot();
      var when = days === 1 ? T.tomorrow : dayLabel(days);
      ctx.set(function (st) {
        st.tasks.push({ id: st.seq, deal: d.id, day: days, done: false, t: null });
        st.seq += 1;
        d.next = days;
        d.follow = true;
        d.log.push({ kind: 'follow', day: days });
        st.pop = null;
      });
      toast(fill(T.followToast, { when: when }), snap);
      later('deal-follow');
    }
    function newDeal() {
      ctx.set({
        pop: null,
        keys: false,
        sheet: { kind: 'new', company: '', contact: '', amount: '', stage: 0, close: 0, errors: {} }
      });
    }
    function saveDeal() {
      var sh = S.sheet;
      if (!sh || sh.kind !== 'new') return;
      var errors = {};
      var company = String(sh.company || '').trim();
      var amount = toNumber(sh.amount);
      if (!company) errors.company = T.form.needCompany;
      if (!(amount > 0)) errors.amount = T.form.needAmount;
      if (errors.company || errors.amount) {
        ctx.set(function (st) {
          st.sheet = Object.assign({}, st.sheet, { errors: errors });
        });
        later(errors.company ? 'new-company' : 'new-amount');
        return;
      }
      var id = S.seq;
      var snap = snapshot();
      ctx.set(function (st) {
        st.deals.push({
          id: id,
          stage: sh.stage,
          amount: Math.round(amount),
          days: 0,
          owner: 0,
          close: CLOSES[sh.close] || CLOSES[0],
          next: 1,
          follow: false,
          lost: null,
          log: [{ kind: 'created' }],
          own: { company: company, contact: String(sh.contact || '').trim() }
        });
        st.seq += 1;
        st.sheet = null;
        st.sec = 'deals';
        st.sel = id;
        st.show = 'detail';
        st.q = '';
        st.f = 0;
      });
      toast(fill(T.addedToast, { company: company }), snap);
      later('row-' + id);
    }

    /* ---- small parts ---- */
    function stageTag(d) {
      var tag = el('span', 'ts-stage' + (d.lost ? ' ts-stage--lost' : isWon(d) ? ' ts-stage--won' : ''));
      var dot = el('span', 'ts-dot');
      dot.setAttribute('aria-hidden', 'true');
      dot.style.setProperty('--ts-c', stageColor(d));
      tag.appendChild(dot);
      tag.appendChild(el('span', null, stageName(d)));
      return tag;
    }
    function avatar(name, cls) {
      var a = el('span', 'ts-av' + (cls ? ' ' + cls : ''), initials(name));
      a.setAttribute('aria-hidden', 'true');
      return a;
    }
    function keyWith(o) {
      var b = el('button', 'tb-key tb-key--text ts-ikey' + (o.cls ? ' ' + o.cls : ''));
      b.type = 'button';
      if (o.k) b.setAttribute('data-k', o.k);
      if (o.aria) b.setAttribute('aria-label', o.aria);
      if (o.glyph) b.appendChild(tk.glyph(o.glyph));
      b.appendChild(el('span', null, o.label));
      if (o.expanded != null) b.setAttribute('aria-expanded', String(!!o.expanded));
      if (o.disabled) b.disabled = true;
      b.addEventListener('click', function (e) {
        o.run(e);
      });
      return b;
    }
    function link(text, k, run, aria) {
      var b = el('button', 'ts-link', text);
      b.type = 'button';
      b.setAttribute('data-k', k);
      if (aria) b.setAttribute('aria-label', aria);
      b.addEventListener('click', run);
      return b;
    }
    function section(title, nodes, extra) {
      var s = el('section', 'ts-sec');
      var head = el('div', 'ts-sec-head');
      head.appendChild(el('h3', 'ts-sec-title', title));
      if (extra) head.appendChild(extra);
      s.appendChild(head);
      (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) {
        if (n) s.appendChild(n);
      });
      return s;
    }
    // A follow-up: a tick, its words, and the deal and when it is due.
    function checkRow(t) {
      var d = find(t.deal);
      var li = el('li', 'ts-check' + (t.done ? ' ts-check--done' : ''));
      var box = ctx.input('check', { label: taskText(t), checked: t.done });
      var input = box.querySelector('input');
      input.setAttribute('data-k', 'task-' + t.id);
      input.addEventListener('change', function () {
        toggleTask(t.id);
      });
      var main = el('div', 'ts-check-main');
      main.appendChild(box);
      var meta = el('p', 'ts-check-meta');
      if (d) {
        var company = words(d).company;
        meta.appendChild(
          link(
            company,
            'task-deal-' + t.id,
            function () {
              openDeal(d.id);
            },
            fill(T.openDeal, { company: company })
          )
        );
      }
      if (!t.done && t.day < 0) {
        var late = el('span', 'ts-late');
        late.appendChild(tk.glyph('clock'));
        late.appendChild(el('span', null, T.late + ' · ' + dayLabel(t.day)));
        meta.appendChild(late);
      } else meta.appendChild(el('span', 'ts-when', dayLabel(t.day)));
      main.appendChild(meta);
      li.appendChild(main);
      return li;
    }
    function checklist(list, label) {
      var ul = el('ul', 'ts-checks');
      if (label) ul.setAttribute('aria-label', label);
      list.forEach(function (t) {
        ul.appendChild(checkRow(t));
      });
      return ul;
    }
    function empty(text) {
      return el('p', 'ts-empty', text);
    }
    function sideLead() {
      return S.side
        ? []
        : [
            tk.sideKey(false, function () {
              ctx.set({ side: true });
              later('side-' + S.sec);
            })
          ];
    }
    var keysAction = {
      label: T.keys,
      icon: 'keyboard',
      k: 'ts-keys',
      keys: mod + ' /',
      run: function () {
        ctx.set({ keys: true, pop: null });
      }
    };
    var newAction = {
      label: T.newDeal,
      icon: 'plus',
      k: 'ts-new',
      keys: mod + ' N',
      run: newDeal
    };

    /* ---- the sidebar ---- */
    var won = wonSum();
    var goal = el('div', 'ts-goal');
    var goalTop = el('div', 'ts-goal-top');
    goalTop.appendChild(el('span', 'ts-goal-name', T.goal));
    goalTop.appendChild(el('span', 'ts-goal-pct', pct(Math.min(100, (won / TARGET) * 100))));
    goal.appendChild(goalTop);
    var bar = el('div', 'ts-bar');
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', fill(T.goalLabel, { p: pct(Math.min(100, (won / TARGET) * 100)) }));
    var barFill = el('span');
    barFill.style.inlineSize = Math.min(100, (won / TARGET) * 100).toFixed(1) + '%';
    bar.appendChild(barFill);
    goal.appendChild(bar);
    goal.appendChild(
      ctx.rich
        ? wrapRich(
            el('p', 'ts-goal-of'),
            ctx.rich(T.goalOf, { done: ctx.money(won, compactMoney), target: ctx.money(TARGET, compactMoney) })
          )
        : el('p', 'ts-goal-of', ctx.moneyText(won, compactMoney) + ' / ' + ctx.moneyText(TARGET, compactMoney))
    );
    function wrapRich(p, frag) {
      p.appendChild(frag);
      return p;
    }
    var dueN = due().length;
    var side = tk.sidebar({
      title: T.app,
      label: T.nav,
      k: 'ts-side',
      active: S.sec,
      groups: [
        {
          items: SECTIONS.map(function (s) {
            return {
              id: s[0],
              label: T.sec[s[0]],
              icon: s[1],
              badge:
                s[0] === 'tasks' && dueN ? { text: ctx.num(dueN), label: fill(T.dueBadge, { n: ctx.num(dueN) }) } : null
            };
          })
        }
      ],
      foot: goal,
      onPick: function (id) {
        go(id);
      },
      onClose: function () {
        ctx.set({ side: false });
        later('tb-side-key');
      }
    });

    /* ---- Today ---- */
    function today() {
      var page = el('div', 'ts-page');
      var hello = el('div', 'ts-hello');
      var words1 = el('div', 'ts-hello-words');
      words1.appendChild(el('h3', 'ts-hello-title', T.hello));
      var meetsToday = MEETINGS.filter(function (m) {
        return m[1] === 0;
      }).length;
      words1.appendChild(
        el('p', 'ts-hello-sub', fill(T.helloSub, { tasks: ctx.num(dueN), meets: ctx.num(meetsToday) }))
      );
      hello.appendChild(words1);
      // The page's main key: the identity's own button.
      var add = ctx.button(T.newDeal);
      add.setAttribute('data-k', 'today-new');
      add.classList.add('ts-hello-key');
      add.addEventListener('click', newDeal);
      hello.appendChild(add);
      page.appendChild(hello);

      var kpis = el('div', 'ts-kpis');
      var share = won / TARGET;
      kpis.appendChild(
        ctx.kpi(T.kpi.sales, ctx.money(won, compactMoney), 12.4, {
          target: share,
          targetLabel: fill(T.ofTarget, { p: pct(Math.min(100, share * 100)) })
        })
      );
      kpis.appendChild(ctx.kpi(T.kpi.won, ctx.num(S.deals.filter(isWon).length), null));
      kpis.appendChild(ctx.kpi(T.kpi.open, ctx.money(openSum(), compactMoney), null));
      kpis.appendChild(ctx.kpi(T.kpi.due, ctx.num(dueN), null));
      page.appendChild(kpis);

      var split = el('div', 'ts-split');
      var todays = S.tasks
        .filter(function (t) {
          return t.day <= 0 && (!t.done || t.day === 0);
        })
        .sort(function (a, b) {
          return Number(a.done) - Number(b.done) || a.day - b.day;
        });
      split.appendChild(
        section(
          T.follow,
          [todays.length ? checklist(todays, T.follow) : empty(T.followEmpty)],
          el('span', 'ts-sec-count', ctx.num(dueN))
        )
      );
      var ul = el('ul', 'ts-meets');
      MEETINGS.forEach(function (m, i) {
        var d = find(m[0]);
        var w = T.meetings[i];
        var li = el('li', 'ts-meet');
        var when = el('div', 'ts-meet-when');
        when.appendChild(el('span', 'ts-meet-day', dayLabel(m[1])));
        when.appendChild(el('strong', 'ts-meet-time', time(m[2], m[3])));
        li.appendChild(when);
        var main = el('div', 'ts-meet-main');
        main.appendChild(el('p', 'ts-meet-title', w[0]));
        var sub = el('p', 'ts-meet-sub');
        if (d) {
          var company = words(d).company;
          sub.appendChild(
            link(
              company,
              'meet-' + i,
              function () {
                openDeal(d.id);
              },
              fill(T.openDeal, { company: company })
            )
          );
          sub.appendChild(document.createTextNode(' · '));
        }
        sub.appendChild(el('span', null, w[1]));
        main.appendChild(sub);
        li.appendChild(main);
        ul.appendChild(li);
      });
      split.appendChild(section(T.meets, ul));
      page.appendChild(split);
      return tk.pane({
        title: T.sec.today,
        sub: ctx.date(dayDate(0), { weekday: 'long', day: 'numeric', month: 'long' }),
        large: true,
        k: 'ts-today',
        label: T.sec.today,
        lead: sideLead(),
        actions: [newAction, keysAction],
        body: page
      });
    }

    /* ---- Pipeline ---- */
    function card(d) {
      var w = words(d);
      var box = el('div', 'ts-dcard');
      box.setAttribute('data-deal', String(d.id));
      var open = el('button', 'ts-dcard-open');
      open.type = 'button';
      open.setAttribute('data-k', 'card-' + d.id);
      open.setAttribute(
        'aria-label',
        fill(T.cardLabel, {
          company: w.company,
          amount: ctx.moneyText(d.amount),
          stage: stageName(d),
          d: dayCount(d.days),
          owner: T.owners[d.owner]
        })
      );
      open.appendChild(el('span', 'ts-dcard-name', w.company));
      var amt = el('span', 'ts-dcard-amount');
      amt.appendChild(ctx.money(d.amount));
      open.appendChild(amt);
      var foot = el('span', 'ts-dcard-foot');
      var age = el('span', 'ts-age' + (isOpen(d) && d.days >= STALE ? ' ts-age--stale' : ''));
      age.appendChild(tk.glyph('clock'));
      age.appendChild(el('span', null, dayCount(d.days)));
      if (isOpen(d) && d.days >= STALE) age.appendChild(el('span', 'ts-stale', T.stale));
      foot.appendChild(age);
      var av = avatar(T.owners[d.owner]);
      av.title = T.owners[d.owner];
      foot.appendChild(av);
      open.appendChild(foot);
      open.addEventListener('click', function () {
        openDeal(d.id);
      });
      box.appendChild(open);
      var mv = el('button', 'tb-key ts-dcard-move');
      mv.type = 'button';
      mv.setAttribute('data-k', 'card-move-' + d.id);
      mv.setAttribute('aria-label', fill(T.moveDeal, { company: w.company }));
      mv.setAttribute('aria-haspopup', 'dialog');
      var on = !!(S.pop && S.pop.kind === 'move' && S.pop.id === d.id);
      mv.setAttribute('aria-expanded', String(on));
      mv.title = T.moveTo;
      mv.appendChild(tk.glyph('more'));
      mv.addEventListener('click', function (e) {
        var a = anchorOf(e);
        ctx.set({ pop: on ? null : { kind: 'move', id: d.id, y: a.y, x: a.x } });
      });
      box.appendChild(mv);
      return box;
    }
    function pipeline() {
      var open = S.deals.filter(isOpen);
      var page = el('div', 'ts-page ts-page--board');
      page.appendChild(
        el(
          'p',
          'ts-hint',
          fill(T.pipeHint, { next: mod + ' ' + fwdArrow, prev: mod + ' ' + backArrow }).replace(/ {2,}/g, ' ')
        )
      );
      var board = el('div', 'ts-board');
      var lanes = el('div', 'ts-lanes');
      T.stages.forEach(function (name, i) {
        var list = S.deals.filter(function (d) {
          return !d.lost && d.stage === i;
        });
        var lane = el('section', 'ts-lane');
        lane.setAttribute('aria-label', name);
        var head = el('div', 'ts-lane-head');
        var title = el('h3', 'ts-lane-title');
        var dot = el('span', 'ts-dot');
        dot.setAttribute('aria-hidden', 'true');
        dot.style.setProperty('--ts-c', i === 4 ? 'var(--color-success)' : 'var(--color-chart-' + (i + 1) + ')');
        title.appendChild(dot);
        title.appendChild(el('span', null, name));
        head.appendChild(title);
        var n = el('span', 'ts-lane-n', ctx.num(list.length));
        n.setAttribute('aria-label', fill(T.laneCount, { n: ctx.num(list.length) }));
        head.appendChild(n);
        lane.appendChild(head);
        var total = el('p', 'ts-lane-total');
        total.appendChild(
          ctx.money(
            list.reduce(function (a, d) {
              return a + d.amount;
            }, 0),
            compactMoney
          )
        );
        lane.appendChild(total);
        var cards = el('div', 'ts-lane-cards');
        if (list.length)
          list
            .sort(function (a, b) {
              return b.amount - a.amount;
            })
            .forEach(function (d) {
              cards.appendChild(card(d));
            });
        else cards.appendChild(el('p', 'ts-lane-empty', T.laneEmpty));
        lane.appendChild(cards);
        lanes.appendChild(lane);
      });
      board.appendChild(lanes);
      page.appendChild(board);
      return tk.pane({
        title: T.sec.pipeline,
        sub: fill(T.pipeSub, {
          n: ctx.num(open.length),
          total: ctx.moneyText(openSum(), compactMoney)
        }),
        large: true,
        k: 'ts-pipe',
        label: T.sec.pipeline,
        lead: sideLead(),
        actions: [newAction, keysAction],
        body: page
      });
    }

    /* ---- Deals ---- */
    function shownDeals() {
      var q = S.q.trim().toLowerCase();
      return S.deals
        .filter(function (d) {
          if (S.f >= 1 && S.f <= 5 && (d.lost || d.stage !== S.f - 1)) return false;
          if (S.f === 6 && !d.lost) return false;
          if (!q) return true;
          var w = words(d);
          var hay = [w.company, w.city]
            .concat(
              w.contacts.map(function (c) {
                return c.name;
              })
            )
            .join(' ')
            .toLowerCase();
          return hay.indexOf(q) !== -1;
        })
        .sort(function (a, b) {
          var ra = a.lost ? 2 : isWon(a) ? 1 : 0;
          var rb = b.lost ? 2 : isWon(b) ? 1 : 0;
          return ra - rb || a.next - b.next || b.amount - a.amount;
        });
    }
    function dealsList() {
      var list = shownDeals();
      var top = el('div', 'ts-list-top');
      top.appendChild(
        app.search(
          S.q,
          function (v) {
            ctx.set({ q: v });
          },
          { label: T.search, placeholder: T.search, k: 'deal-search' }
        )
      );
      var chips = app.chips(
        [T.all].concat(T.stages, [T.lost]),
        S.f,
        function (i) {
          ctx.set({ f: i });
        },
        { label: T.filter, k: 'deal-chip' }
      );
      top.appendChild(chips);
      top.appendChild(el('p', 'ts-count', fill(T.count, { n: ctx.num(list.length) })));
      var body = [top];
      if (list.length)
        body.push(
          tk.rows(
            list.map(function (d) {
              var w = words(d);
              var meta = el('span', 'ts-row-amount');
              meta.appendChild(ctx.money(d.amount, compactMoney));
              var dot = el('span', 'ts-dot ts-dot--row');
              dot.setAttribute('aria-hidden', 'true');
              dot.style.setProperty('--ts-c', stageColor(d));
              return {
                k: 'row-' + d.id,
                title: w.company,
                meta: meta,
                lead: dot,
                sub: stageName(d) + (isOpen(d) ? ' · ' + fill(T.nextOn, { when: dayLabel(d.next) }) : ''),
                selected: d.id === S.sel,
                run: function () {
                  ctx.set({ sel: d.id, show: 'detail', pop: null, note: '' });
                }
              };
            }),
            { label: T.list }
          )
        );
      else body.push(empty(S.q.trim() ? fill(T.noMatch, { q: S.q.trim() }) : T.none));
      return tk.pane({
        title: T.sec.deals,
        large: true,
        k: 'ts-list',
        label: T.list,
        lead: sideLead(),
        actions: [newAction],
        body: body
      });
    }
    function dealDetail() {
      var d = find(S.sel);
      var body;
      if (!d) body = [el('div', 'ts-pick', T.pick)];
      else {
        var w = words(d);
        var art = el('article', 'ts-deal');
        var head = el('header', 'ts-deal-head');
        var hw = el('div', 'ts-deal-titles');
        hw.appendChild(el('h3', 'ts-deal-name', w.company));
        hw.appendChild(
          el('p', 'ts-deal-sub', [w.city, fill(T.ownerOf, { name: T.owners[d.owner] })].filter(Boolean).join(' · '))
        );
        head.appendChild(hw);
        head.appendChild(stageTag(d));
        art.appendChild(head);

        if (d.lost) {
          var reason = T.reasons[d.lost.reason] || '';
          var lostNote = ctx.alert('warning', fill(T.lostBadge, { reason: reason }), d.lost.note || '');
          lostNote.classList.add('ts-lost');
          art.appendChild(lostNote);
        }

        // The figures: the amount, the chance to win, the expected close and the next step.
        var figs = el('dl', 'ts-figs');
        function fig(label, value, extra) {
          var f = el('div', 'ts-fig');
          f.appendChild(el('dt', null, label));
          var dd = el('dd');
          if (value && value.nodeType) dd.appendChild(value);
          else dd.textContent = value;
          f.appendChild(dd);
          if (extra) f.appendChild(extra);
          figs.appendChild(f);
        }
        fig(T.amount, ctx.money(d.amount));
        var chance = d.lost ? 0 : CHANCE[d.stage];
        var meter = el('span', 'ts-bar ts-bar--fig');
        meter.setAttribute('aria-hidden', 'true');
        var mf = el('span');
        mf.style.inlineSize = chance + '%';
        meter.appendChild(mf);
        fig(T.chance, pct(chance), meter);
        fig(T.close, ctx.date(dayDate(d.close), { day: 'numeric', month: 'long' }));
        if (isOpen(d)) fig(T.next, dayLabel(d.next), el('span', 'ts-fig-note', w.next));
        art.appendChild(figs);

        // The stage stepper: a click moves the deal there.
        var steps = el('ol', 'ts-steps');
        steps.setAttribute('aria-label', T.stagesTitle);
        T.stages.forEach(function (name, i) {
          var li = el('li');
          var b = el('button', 'ts-step' + (i < d.stage ? ' ts-step--done' : ''));
          b.type = 'button';
          b.setAttribute('data-k', 'step-' + i);
          if (i === d.stage) b.setAttribute('aria-current', 'step');
          b.setAttribute('aria-label', i === d.stage ? name : fill(T.moveStage, { stage: name }));
          var mark = el('span', 'ts-step-mark', i < d.stage ? '' : ctx.num(i + 1));
          mark.setAttribute('aria-hidden', 'true');
          if (i < d.stage) mark.appendChild(tk.glyph('check'));
          b.appendChild(mark);
          b.appendChild(el('span', 'ts-step-name', name));
          if (d.lost) b.disabled = true;
          b.addEventListener('click', function () {
            move(d.id, i);
          });
          li.appendChild(b);
          steps.appendChild(li);
        });
        art.appendChild(section(T.stagesTitle, steps));

        // The deal's main keys: Won (the identity's button), Lost, a follow-up; a lost deal can be reopened.
        var acts = el('div', 'ts-acts');
        if (d.lost) {
          var re = ctx.button(T.reopen);
          re.setAttribute('data-k', 'deal-reopen');
          re.addEventListener('click', function () {
            reopen(d.id);
          });
          acts.appendChild(re);
        } else {
          if (!isWon(d)) {
            var wonKey = ctx.button(T.markWon);
            wonKey.setAttribute('data-k', 'deal-won');
            wonKey.addEventListener('click', function () {
              move(d.id, 4);
            });
            acts.appendChild(wonKey);
          }
          acts.appendChild(
            keyWith({
              label: T.followUp,
              glyph: 'calendar',
              k: 'deal-follow',
              expanded: !!(S.pop && S.pop.kind === 'follow'),
              run: function (e) {
                var a = anchorOf(e);
                ctx.set({
                  pop: S.pop && S.pop.kind === 'follow' ? null : { kind: 'follow', id: d.id, y: a.y, x: a.x }
                });
              }
            })
          );
          if (!isWon(d))
            acts.appendChild(
              keyWith({
                label: T.markLost,
                k: 'deal-lost',
                cls: 'tb-key--danger',
                run: function () {
                  askLost(d.id);
                }
              })
            );
        }
        art.appendChild(acts);

        // The contacts: phone as the identity writes it, email; Call and Email log an activity.
        if (w.contacts.length) {
          var ppl = el('ul', 'ts-people');
          w.contacts.forEach(function (c, i) {
            var li = el('li', 'ts-person');
            li.appendChild(avatar(c.name, 'ts-av--big'));
            var info = el('div', 'ts-person-info');
            info.appendChild(el('strong', 'ts-person-name', c.name));
            if (c.role) info.appendChild(el('span', 'ts-person-role', c.role));
            if (c.phone) {
              var tel = el('span', 'ts-person-line');
              tel.appendChild(ctx.tel(c.phone));
              info.appendChild(tel);
            }
            if (c.email) {
              var em = el('bdi', 'ts-person-line ts-email', c.email);
              em.setAttribute('dir', 'ltr');
              info.appendChild(em);
            }
            li.appendChild(info);
            var keys = el('div', 'ts-person-keys');
            keys.appendChild(
              keyWith({
                label: T.call,
                glyph: 'phone',
                k: 'call-' + i,
                aria: fill(T.callWho, { name: c.name }),
                run: function () {
                  logContact(d, 'call', c.name);
                }
              })
            );
            keys.appendChild(
              keyWith({
                label: T.email,
                glyph: 'send',
                k: 'mail-' + i,
                aria: fill(T.mailWho, { name: c.name }),
                run: function () {
                  logContact(d, 'email', c.name);
                }
              })
            );
            li.appendChild(keys);
            ppl.appendChild(li);
          });
          art.appendChild(section(T.people, ppl));
        }

        // The activity: a note field that adds to it, then what happened, the newest first.
        var noteBox = el('div', 'ts-note');
        var field = ctx.input('textarea', { label: T.addNote, value: S.note, placeholder: T.notePh });
        var area = field.querySelector('textarea');
        area.setAttribute('data-k', 'deal-note');
        area.rows = 2;
        area.addEventListener('input', function () {
          ctx.keep({ note: area.value });
        });
        area.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            e.stopPropagation();
            addNote();
          }
        });
        noteBox.appendChild(field);
        var addKey = tk.action({ label: T.add, text: true, tone: 'filled', k: 'deal-note-add', run: addNote });
        addKey.classList.add('ts-note-add');
        noteBox.appendChild(addKey);
        var log = el('ol', 'ts-log');
        var entries = d.log
          .map(function (e) {
            return {
              kind: e.kind === 'created' || e.kind === 'reopen' || e.kind === 'lost' ? 'stage' : e.kind,
              day: 0,
              text: entryText(e)
            };
          })
          .reverse()
          .concat(w.log);
        entries.forEach(function (e) {
          var li = el('li', 'ts-log-item');
          var ic = el('span', 'ts-log-icon');
          ic.appendChild(tk.glyph(GLYPH[e.kind] || 'note'));
          li.appendChild(ic);
          var main = el('div', 'ts-log-main');
          main.appendChild(el('p', 'ts-log-text', e.text));
          main.appendChild(el('p', 'ts-log-when', dayLabel(e.day)));
          li.appendChild(main);
          log.appendChild(li);
        });
        art.appendChild(section(T.activity, [noteBox, log]));
        body = [art];
      }
      return tk.pane({
        k: 'ts-detail',
        label: T.deal,
        back: {
          label: T.sec.deals,
          k: 'deal-back',
          run: function () {
            ctx.set({ show: 'list', pop: null });
            later('row-' + S.sel);
          }
        },
        actions: d
          ? [
              {
                label: T.followUp,
                icon: 'calendar',
                k: 'deal-follow-top',
                disabled: !!d.lost || isWon(d),
                expanded: !!(S.pop && S.pop.kind === 'follow'),
                run: function (e) {
                  var a = anchorOf(e);
                  ctx.set({
                    pop: S.pop && S.pop.kind === 'follow' ? null : { kind: 'follow', id: d.id, y: a.y, x: a.x }
                  });
                }
              },
              keysAction
            ]
          : [keysAction],
        body: body
      });
    }
    function entryText(e) {
      var L = T.log;
      if (e.kind === 'stage') return fill(L.stage, { stage: T.stages[e.stage] });
      if (e.kind === 'call') return fill(L.call, { name: e.name });
      if (e.kind === 'email') return fill(L.email, { name: e.name });
      if (e.kind === 'follow') return fill(L.follow, { when: dayLabel(e.day) });
      if (e.kind === 'lost') return fill(L.lost, { reason: T.reasons[e.reason] || '' });
      if (e.kind === 'reopen') return L.reopen;
      if (e.kind === 'created') return L.created;
      return e.text || '';
    }

    /* ---- Contacts ---- */
    function people() {
      var out = [];
      S.deals.forEach(function (d) {
        words(d).contacts.forEach(function (c, i) {
          out.push({ id: d.id + '-' + i, c: c, d: d });
        });
      });
      return out;
    }
    function contactsList(all) {
      return tk.pane({
        title: T.sec.contacts,
        sub: fill(T.contactsSub, { n: ctx.num(all.length) }),
        large: true,
        k: 'ts-clist',
        label: T.sec.contacts,
        lead: sideLead(),
        body: tk.rows(
          all.map(function (p) {
            return {
              k: 'person-' + p.id,
              title: p.c.name,
              lead: avatar(p.c.name),
              sub: [p.c.role, words(p.d).company].filter(Boolean).join(' · '),
              selected: p.id === S.csel,
              run: function () {
                ctx.set({ csel: p.id, show: 'detail' });
              }
            };
          }),
          { label: T.sec.contacts }
        )
      });
    }
    function contactDetail(all) {
      var p = all.filter(function (x) {
        return x.id === S.csel;
      })[0];
      var body;
      if (!p) body = [el('div', 'ts-pick', T.contactPick)];
      else {
        var art = el('article', 'ts-deal');
        var head = el('header', 'ts-contact-head');
        head.appendChild(avatar(p.c.name, 'ts-av--huge'));
        var hw = el('div', 'ts-deal-titles');
        hw.appendChild(el('h3', 'ts-deal-name', p.c.name));
        hw.appendChild(el('p', 'ts-deal-sub', [p.c.role, words(p.d).company].filter(Boolean).join(' · ')));
        head.appendChild(hw);
        art.appendChild(head);
        var figs = el('dl', 'ts-figs');
        if (p.c.phone) {
          var f1 = el('div', 'ts-fig');
          f1.appendChild(el('dt', null, T.phone));
          var dd1 = el('dd');
          dd1.appendChild(ctx.tel(p.c.phone));
          f1.appendChild(dd1);
          figs.appendChild(f1);
        }
        if (p.c.email) {
          var f2 = el('div', 'ts-fig');
          f2.appendChild(el('dt', null, T.mail));
          var dd2 = el('dd', 'ts-email ts-fig-small');
          var bd = el('bdi', null, p.c.email);
          bd.setAttribute('dir', 'ltr');
          dd2.appendChild(bd);
          f2.appendChild(dd2);
          figs.appendChild(f2);
        }
        if (figs.firstChild) art.appendChild(figs);
        var acts = el('div', 'ts-acts');
        acts.appendChild(
          keyWith({
            label: T.call,
            glyph: 'phone',
            k: 'contact-call',
            aria: fill(T.callWho, { name: p.c.name }),
            run: function () {
              logContact(p.d, 'call', p.c.name);
            }
          })
        );
        acts.appendChild(
          keyWith({
            label: T.email,
            glyph: 'send',
            k: 'contact-mail',
            aria: fill(T.mailWho, { name: p.c.name }),
            run: function () {
              logContact(p.d, 'email', p.c.name);
            }
          })
        );
        art.appendChild(acts);
        var theirs = all
          .filter(function (x) {
            return x.c.name === p.c.name;
          })
          .map(function (x) {
            return x.d;
          });
        art.appendChild(
          section(
            T.theirDeals,
            tk.rows(
              theirs.map(function (d) {
                var meta = el('span', 'ts-row-amount');
                meta.appendChild(ctx.money(d.amount, compactMoney));
                return {
                  k: 'person-deal-' + d.id,
                  title: words(d).company,
                  meta: meta,
                  sub: stageName(d),
                  label: fill(T.openDeal, { company: words(d).company }),
                  run: function () {
                    openDeal(d.id);
                  }
                };
              }),
              { label: T.theirDeals, className: 'ts-rows-flat' }
            )
          )
        );
        body = [art];
      }
      return tk.pane({
        k: 'ts-cdetail',
        label: p ? p.c.name : T.sec.contacts,
        back: {
          label: T.sec.contacts,
          k: 'contact-back',
          run: function () {
            ctx.set({ show: 'list' });
            later('person-' + S.csel);
          }
        },
        actions: [keysAction],
        body: body
      });
    }

    /* ---- Tasks ---- */
    function tasks() {
      var page = el('div', 'ts-page');
      function taskWhere(sign) {
        return S.tasks.filter(function (t) {
          return sign === null ? t.done : !t.done && Math.sign(t.day) === sign;
        });
      }
      var byDay = function (a, b) {
        return a.day - b.day;
      };
      var groups = [
        ['late', taskWhere(-1)],
        ['today', taskWhere(0)],
        ['soon', taskWhere(1)],
        ['done', taskWhere(null)]
      ];
      groups.forEach(function (g) {
        var list = g[1].slice().sort(byDay);
        page.appendChild(
          section(
            T.groups[g[0]],
            list.length ? checklist(list, T.groups[g[0]]) : empty(T.tasksEmpty),
            el('span', 'ts-sec-count', ctx.num(list.length))
          )
        );
      });
      var open = S.tasks.filter(function (t) {
        return !t.done;
      }).length;
      return tk.pane({
        title: T.sec.tasks,
        sub: fill(T.tasksSub, { n: ctx.num(open) }),
        large: true,
        k: 'ts-tasks',
        label: T.sec.tasks,
        lead: sideLead(),
        actions: [newAction, keysAction],
        body: page
      });
    }

    /* ---- the screen ---- */
    var listPane = null;
    var detailPane;
    if (S.sec === 'deals') {
      listPane = dealsList();
      detailPane = dealDetail();
    } else if (S.sec === 'contacts') {
      var all = people();
      listPane = contactsList(all);
      detailPane = contactDetail(all);
    } else if (S.sec === 'pipeline') detailPane = pipeline();
    else if (S.sec === 'tasks') detailPane = tasks();
    else detailPane = today();

    var screen = tk.screen({
      side: side,
      sideOpen: S.side,
      list: listPane,
      detail: detailPane,
      show: S.show,
      label: T.app,
      className: 'ts-screen'
    });

    /* ---- overlays ---- */
    function menuItem(label, note, k, run) {
      var b = el('button', 'tb-key tb-key--text ts-menu-item');
      b.type = 'button';
      b.setAttribute('data-k', k);
      b.appendChild(el('span', 'ts-menu-label', label));
      if (note) b.appendChild(el('span', 'ts-menu-note', note));
      b.addEventListener('click', run);
      return b;
    }
    function popover(content, o, a) {
      tk.popover(content, o).forEach(function (n) {
        if (n.getAttribute('role') === 'dialog') place(n, a, o.width);
        screen.appendChild(n);
      });
    }
    var pd = S.pop && find(S.pop.id);
    if (S.pop && S.pop.kind === 'move' && pd && !pd.lost) {
      var ul = el('ul', 'ts-menu');
      T.stages.forEach(function (name, i) {
        if (i === pd.stage) return;
        var li = el('li');
        li.appendChild(
          menuItem(name, null, 'move-' + i, function () {
            move(pd.id, i);
            later('card-move-' + pd.id);
          })
        );
        ul.appendChild(li);
      });
      if (!isWon(pd)) {
        var liLost = el('li', 'ts-menu-sep');
        var lostItem = menuItem(T.lostDots, null, 'move-lost', function () {
          askLost(pd.id);
        });
        lostItem.classList.add('ts-menu-item--danger');
        liLost.appendChild(lostItem);
        ul.appendChild(liLost);
      }
      popover(
        ul,
        {
          title: T.moveTo,
          label: fill(T.moveDeal, { company: words(pd).company }),
          k: 'ts-move-pop',
          side: 'end',
          width: 240,
          onClose: function () {
            ctx.set({ pop: null });
            later('card-move-' + pd.id);
          }
        },
        S.pop
      );
    }
    if (S.pop && S.pop.kind === 'follow' && pd) {
      var fl = el('ul', 'ts-menu');
      [
        [1, T.tomorrow],
        [3, T.in3],
        [7, T.nextWeek]
      ].forEach(function (c) {
        var li = el('li');
        li.appendChild(
          menuItem(
            c[1],
            ctx.date(dayDate(c[0]), { weekday: 'short', day: 'numeric', month: 'short' }),
            'follow-' + c[0],
            function () {
              schedule(c[0]);
            }
          )
        );
        fl.appendChild(li);
      });
      popover(
        fl,
        {
          title: T.followWhen,
          k: 'ts-follow-pop',
          side: 'end',
          width: 280,
          onClose: function () {
            ctx.set({ pop: null });
            later('deal-follow');
          }
        },
        S.pop
      );
    }
    if (S.sheet && S.sheet.kind === 'new') {
      var sh = S.sheet;
      var errs = sh.errors || {};
      var form = el('div', 'ts-form');
      function text(name, o) {
        var f = ctx.input('text', { label: o.label, value: sh[name], placeholder: o.placeholder });
        var input = f.querySelector('input');
        input.setAttribute('data-k', 'new-' + name);
        if (o.auto) input.setAttribute('data-autofocus', '');
        if (o.numeric) {
          input.inputMode = 'decimal';
          input.setAttribute('dir', 'ltr');
        }
        input.addEventListener('input', function () {
          var patch = {};
          patch[name] = input.value;
          ctx.keep({ sheet: Object.assign({}, S.sheet, patch) });
        });
        var wrap = el('div', 'ts-field');
        wrap.appendChild(f);
        if (errs[name]) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', 'ts-err-' + name);
          var err = el('p', 'ts-error', errs[name]);
          err.id = 'ts-err-' + name;
          wrap.appendChild(err);
        }
        return wrap;
      }
      function choice(name, label, options) {
        var f = ctx.input('select', { label: label, options: options, selected: sh[name] });
        var sel = f.querySelector('select');
        sel.setAttribute('data-k', 'new-' + name);
        sel.addEventListener('change', function () {
          var patch = {};
          patch[name] = Number(sel.value);
          ctx.keep({ sheet: Object.assign({}, S.sheet, patch) });
        });
        return f;
      }
      form.appendChild(text('company', { label: T.form.company, placeholder: T.form.companyPh, auto: true }));
      var row = el('div', 'ts-form-row');
      row.appendChild(text('contact', { label: T.form.contact, placeholder: T.form.contactPh }));
      row.appendChild(text('amount', { label: T.form.amount, placeholder: T.form.amountPh, numeric: true }));
      form.appendChild(row);
      var row2 = el('div', 'ts-form-row');
      row2.appendChild(choice('stage', T.form.stage, T.stages.slice(0, 4)));
      row2.appendChild(
        choice(
          'close',
          T.form.close,
          CLOSES.map(function (c) {
            return fill(T.form.endOf, { month: ctx.date(dayDate(c), { month: 'long', year: 'numeric' }) });
          })
        )
      );
      form.appendChild(row2);
      tk.sheet(form, {
        title: T.newDeal,
        k: 'ts-new-sheet',
        done: T.form.save,
        onDone: saveDeal,
        onClose: function () {
          ctx.set({ sheet: null });
          later(S.sec === 'today' ? 'today-new' : 'ts-new');
        }
      }).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.sheet && S.sheet.kind === 'lost' && find(S.sheet.id)) {
      var ls = S.sheet;
      var lf = el('div', 'ts-form');
      lf.appendChild(el('p', 'ts-form-hint', T.lostHint));
      var radios = el('div', 'ts-reasons');
      radios.setAttribute('role', 'radiogroup');
      radios.setAttribute('aria-label', T.lostTitle);
      T.reasons.forEach(function (r, i) {
        var lab = ctx.input('radio', { name: 'ts-reason', label: r, checked: ls.reason === i });
        var input = lab.querySelector('input');
        input.setAttribute('data-k', 'reason-' + i);
        if (i === 0 && ls.reason == null) input.setAttribute('data-autofocus', '');
        if (ls.error) input.setAttribute('aria-describedby', 'ts-err-reason');
        input.addEventListener('change', function () {
          ctx.keep({ sheet: Object.assign({}, S.sheet, { reason: i }) });
        });
        radios.appendChild(lab);
      });
      lf.appendChild(radios);
      if (ls.error) {
        var re = el('p', 'ts-error', ls.error);
        re.id = 'ts-err-reason';
        re.setAttribute('role', 'alert');
        lf.appendChild(re);
      }
      var nf = ctx.input('textarea', { label: T.lostNote, value: ls.note });
      var na = nf.querySelector('textarea');
      na.setAttribute('data-k', 'lost-note');
      na.rows = 2;
      na.addEventListener('input', function () {
        ctx.keep({ sheet: Object.assign({}, S.sheet, { note: na.value }) });
      });
      lf.appendChild(nf);
      tk.sheet(lf, {
        title: T.lostTitle,
        k: 'ts-lost-sheet',
        done: T.lostDone,
        onDone: saveLost,
        onClose: function () {
          ctx.set({ sheet: null });
          later(S.sec === 'pipeline' ? 'card-move-' + ls.id : 'deal-lost');
        }
      }).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.keys) {
      var K = T.shortcut;
      tk.keys(
        [
          {
            title: T.kgroups.deals,
            items: [
              { label: K.newDeal, keys: [mod, 'N'] },
              { label: K.search, keys: [mod, 'F'] },
              { label: K.next, keys: [mod, fwdArrow] },
              { label: K.prev, keys: [mod, backArrow] },
              { label: K.save, keys: [mod, '↩'] }
            ]
          },
          {
            title: T.kgroups.go,
            items: [{ label: K.sections, keys: ['1', '–', '5'] }]
          },
          {
            title: T.kgroups.view,
            items: [
              { label: K.keys, keys: [mod, '/'] },
              { label: K.close, keys: ['Esc'] }
            ]
          }
        ],
        {
          k: 'ts-keys-panel',
          onClose: function () {
            ctx.set({ keys: false });
            later('ts-keys');
          }
        }
      ).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.toast) {
      var t = ctx.alert('toast', S.toast.text);
      t.classList.add('ts-toast');
      if (S.undo) {
        var u = el('button', 'hw-toast-action', T.undo);
        u.type = 'button';
        u.setAttribute('data-k', 'ts-undo');
        u.addEventListener('click', undo);
        t.appendChild(u);
      }
      screen.appendChild(t);
    }

    /* ---- the keyboard ---- */
    tk.onKeys(screen, {
      'mod+n': newDeal,
      'mod+f': function () {
        ctx.set({ sec: 'deals', show: 'list', pop: null, keys: false });
        later('deal-search');
      },
      'mod+/': function () {
        ctx.set({ keys: !S.keys, pop: null });
      },
      'mod+enter': function () {
        if (S.sheet && S.sheet.kind === 'new') saveDeal();
        else if (S.sheet && S.sheet.kind === 'lost') saveLost();
      }
    });
    screen.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.altKey) return;
      var tag = e.target && e.target.tagName;
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (typing || S.sheet || S.keys || S.pop) return;
      // ⌘ → / ⌘ ←: the focused card (or the open deal) moves a stage, the way the text reads.
      if ((e.metaKey || e.ctrlKey) && (e.key === fwdKey || e.key === backKey)) {
        var holder = e.target.closest ? e.target.closest('[data-deal]') : null;
        var id = holder ? Number(holder.getAttribute('data-deal')) : 0;
        if (!id && S.sec === 'deals' && e.target.closest && e.target.closest('.tb-col--detail')) id = S.sel;
        var d = id && find(id);
        if (!d || d.lost) return;
        e.preventDefault();
        move(d.id, d.stage + (e.key === fwdKey ? 1 : -1));
        return;
      }
      if (e.metaKey || e.ctrlKey) return;
      // 1–5: the sections.
      if (/^[1-5]$/.test(e.key)) {
        e.preventDefault();
        var s = SECTIONS[Number(e.key) - 1][0];
        go(s, 'side-' + s);
      }
    });

    // The status bar's date in the identity's digits (the sample is written with Arabic-Indic ones).
    var barDate = String(T.date).replace(/[\u0660-\u0669]/g, function (d) {
      return ctx.num(d.charCodeAt(0) - 0x660);
    });
    return tk.frame({ screen: screen, label: T.app, date: barDate });
  }

  var CSS = [
    // Pages: a column of sections; the page measures itself so its parts fold on a narrow window.
    '.ts-page { display: grid; gap: 22px; padding: 4px 24px 40px; container: ts-page / inline-size; }',
    '.ts-sec { display: grid; gap: 10px; min-inline-size: 0; }',
    '.ts-sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.ts-sec-title { font: 600 17px/1.3 var(--font-heading); }',
    '.ts-sec-count { min-inline-size: 24px; padding: 0 8px; border-radius: 12px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font: 600 13px/22px var(--font-numerals); text-align: center; color: var(--color-muted-text); }',
    '.ts-empty, .ts-pick { padding: 18px; border-radius: var(--radius-md, 10px); background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); color: var(--color-muted-text); text-align: center; }',
    '.ts-pick { display: grid; place-content: center; min-block-size: 100%; background: none; font-size: 18px; }',
    '.ts-link { padding: 0; border: 0; background: none; font: inherit; font-weight: 600; color: var(--color-accent-text); text-align: start; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 35%, transparent); text-underline-offset: 3px; overflow-wrap: anywhere; }',
    '.ts-link:hover { text-decoration-color: currentColor; }',
    // Today: the greeting with the main key, the number cards, the follow-ups and the meetings.
    '.ts-hello { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; }',
    '.ts-hello-words { min-inline-size: 0; }',
    '.ts-hello-title { font: 700 22px/1.3 var(--font-heading); }',
    '.ts-hello-sub { margin-block-start: 2px; font-size: 15px; color: var(--color-muted-text); }',
    '.ts-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 12px; }',
    '.ts-kpis > * { min-inline-size: 0; }',
    '.ts-split { display: grid; gap: 22px; align-items: start; }',
    '@container ts-page (min-width: 700px) { .ts-split { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); } }',
    '.ts-checks, .ts-meets { display: grid; border: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); border-radius: var(--radius-md, 10px); background: var(--color-surface); overflow: hidden; }',
    '.ts-check, .ts-meet { padding: 11px 14px; min-inline-size: 0; }',
    '.ts-check + .ts-check, .ts-meet + .ts-meet { border-block-start: 1px solid color-mix(in srgb, var(--color-border) 55%, transparent); }',
    '.ts-check-main { display: grid; gap: 4px; min-inline-size: 0; }',
    '.ts-check-main .hw-check { margin: 0; overflow-wrap: anywhere; }',
    '.ts-check--done .hw-check span { text-decoration: line-through; color: var(--color-muted-text); }',
    '.ts-check-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding-inline-start: 30px; font-size: 14px; color: var(--color-muted-text); }',
    '.ts-when { font-family: var(--font-numerals); }',
    '.ts-late { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; color: var(--color-danger); }',
    '.ts-late .tb-glyph, .ts-age .tb-glyph { inline-size: 15px; block-size: 15px; }',
    '.ts-meet { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 12px; align-items: start; }',
    '.ts-meet-when { display: grid; gap: 1px; padding-inline-end: 10px; border-inline-end: 2px solid var(--color-primary); }',
    '.ts-meet-day { font-size: 12px; color: var(--color-muted-text); }',
    '.ts-meet-time { font: 700 15px/1.3 var(--font-numerals); }',
    '.ts-meet-main { min-inline-size: 0; display: grid; gap: 2px; }',
    '.ts-meet-title { font-weight: 600; overflow-wrap: anywhere; }',
    '.ts-meet-sub { font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    // The pipeline: five lanes side by side when they fit; stacked sections when they do not.
    '.ts-hint { font-size: 14px; color: var(--color-muted-text); }',
    '.ts-board { container: ts-board / inline-size; }',
    '.ts-lanes { display: grid; gap: 14px; }',
    '@container ts-board (min-width: 760px) { .ts-lanes { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; align-items: start; } }',
    '.ts-lane { display: grid; gap: 8px; min-inline-size: 0; padding: 10px; border-radius: calc(var(--radius-md, 10px) + 4px); background: color-mix(in srgb, var(--color-surface) 75%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-border) 45%, transparent); }',
    '.ts-lane-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }',
    '.ts-lane-title { display: flex; align-items: center; gap: 6px; min-inline-size: 0; font: 600 15px/1.3 var(--font-heading); }',
    '.ts-lane-title > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ts-lane-n { flex: none; min-inline-size: 22px; padding: 0 6px; border-radius: 11px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font: 600 12px/20px var(--font-numerals); text-align: center; color: var(--color-muted-text); }',
    '.ts-lane-total { font: 600 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.ts-lane-cards { display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); }',
    '@container ts-board (min-width: 760px) { .ts-lane-cards { grid-template-columns: minmax(0, 1fr); } }',
    '.ts-lane-empty { padding: 14px 6px; font-size: 13px; text-align: center; color: var(--color-muted-text); border: 1px dashed color-mix(in srgb, var(--color-border) 80%, transparent); border-radius: var(--radius-md, 10px); }',
    '.ts-dcard { position: relative; min-inline-size: 0; border-radius: var(--radius-md, 10px); background: var(--color-background); border: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); box-shadow: 0 1px 2px rgb(0 0 0 / 0.06); }',
    '.ts-dcard:hover { box-shadow: 0 4px 14px -6px rgb(0 0 0 / 0.22); }',
    '.ts-dcard-open { display: grid; gap: 4px; inline-size: 100%; padding: 10px 12px; padding-inline-end: 38px; border: 0; border-radius: inherit; background: transparent; color: var(--color-on-surface); font: inherit; text-align: start; }',
    '.ts-dcard-name { font-weight: 600; font-size: 15px; line-height: 1.3; overflow-wrap: anywhere; }',
    '.ts-dcard-amount { font: 600 14px var(--font-numerals); color: var(--color-accent-text); }',
    '.ts-dcard-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 6px; margin-block-start: 2px; font-size: 12px; color: var(--color-muted-text); }',
    '.ts-age { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; font-family: var(--font-numerals); }',
    '.ts-stale { padding: 0 6px; border-radius: 8px; border: 1px solid currentColor; font-weight: 600; color: var(--color-warning); }',
    '.ts-dcard-move { position: absolute; inset-block-start: 4px; inset-inline-end: 2px; min-inline-size: 32px; block-size: 32px; padding: 0; color: var(--color-muted-text); }',
    '.ts-dcard-move[aria-expanded="true"] { background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); }',
    '.ts-av { display: inline-grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font: 700 11px/1 var(--font-body); }',
    '.ts-av--big { inline-size: 40px; block-size: 40px; font-size: 14px; }',
    '.ts-av--huge { inline-size: 64px; block-size: 64px; font-size: 22px; }',
    '.ts-dot { display: inline-block; flex: none; inline-size: 9px; block-size: 9px; border-radius: 50%; background: var(--ts-c, var(--color-primary)); }',
    '.ts-dot--row { margin-block-start: 7px; }',
    '.tb-row[aria-current] .ts-dot { box-shadow: 0 0 0 2px var(--color-on-primary); }',
    // The deals list.
    '.ts-list-top { display: grid; gap: 8px; padding: 0 14px 6px; }',
    '.ts-list-top > * { margin: 0; }',
    '.ts-list-top .app-chips { gap: 6px; }',
    '.ts-list-top .app-chip, .ts-list-top .md-chip { min-block-size: 30px; padding-block: 2px; font-size: 14px; }',
    '.ts-count { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.ts-row-amount { font-weight: 600; }',
    // A deal: its head, figures, stage stepper, keys, contacts and activity.
    '.ts-deal { display: grid; gap: 22px; max-inline-size: 780px; margin-inline: auto; padding: 4px 28px 48px; container: ts-deal / inline-size; }',
    '.ts-deal-head, .ts-contact-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 10px 16px; }',
    '.ts-contact-head { justify-content: flex-start; align-items: center; }',
    '.ts-deal-titles { min-inline-size: 0; flex: 1; }',
    '.ts-deal-name { font: 700 26px/1.25 var(--font-heading); overflow-wrap: anywhere; }',
    '.ts-deal-sub { margin-block-start: 4px; font-size: 15px; color: var(--color-muted-text); }',
    '.ts-stage { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--color-border) 80%, transparent); background: var(--color-surface); font-size: 14px; font-weight: 600; white-space: nowrap; }',
    '.ts-stage--won { color: var(--color-success); border-color: currentColor; }',
    '.ts-stage--lost { color: var(--color-danger); border-color: currentColor; }',
    '.ts-lost { margin: 0; }',
    '.ts-figs { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); gap: 10px; margin: 0; }',
    '.ts-fig { display: grid; align-content: start; gap: 4px; min-inline-size: 0; padding: 12px 14px; border-radius: var(--radius-md, 10px); background: var(--color-surface); border: 1px solid color-mix(in srgb, var(--color-border) 55%, transparent); }',
    '.ts-fig dt { font-size: 13px; color: var(--color-muted-text); }',
    '.ts-fig dd { margin: 0; font: 700 19px/1.3 var(--font-numerals); overflow-wrap: anywhere; }',
    '.ts-fig dd.ts-fig-small { font: 600 15px/1.4 var(--font-body); }',
    '.ts-fig-note { font-size: 13px; line-height: 1.4; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ts-bar { display: block; block-size: 6px; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); overflow: hidden; }',
    '.ts-bar > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.ts-bar--fig { margin-block-start: 4px; }',
    '.ts-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 132px), 1fr)); gap: 6px; }',
    '.ts-step { display: flex; align-items: center; gap: 8px; inline-size: 100%; min-block-size: 44px; padding: 6px 10px; border: 1px solid color-mix(in srgb, var(--color-border) 80%, transparent); border-radius: var(--radius-md, 10px); background: var(--color-background); color: var(--color-on-surface); font: inherit; font-size: 14px; text-align: start; }',
    '.ts-step:hover:not(:disabled) { background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }',
    '.ts-step:disabled { opacity: 0.55; cursor: default; }',
    '.ts-step-mark { display: inline-grid; place-items: center; flex: none; inline-size: 22px; block-size: 22px; border-radius: 50%; border: 1.5px solid currentColor; font: 700 12px/1 var(--font-numerals); }',
    '.ts-step-mark .tb-glyph { inline-size: 14px; block-size: 14px; }',
    '.ts-step-name { min-inline-size: 0; overflow-wrap: anywhere; line-height: 1.25; }',
    '.ts-step--done { color: var(--color-accent-text); }',
    '.ts-step--done .ts-step-mark { background: color-mix(in srgb, var(--color-primary) 14%, transparent); border-color: transparent; }',
    '.ts-step[aria-current] { border-color: transparent; background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }',
    '.ts-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }',
    '.ts-ikey { display: inline-flex; align-items: center; gap: 6px; border: 1px solid color-mix(in srgb, var(--color-border) 80%, transparent); }',
    '.ts-ikey .tb-glyph { inline-size: 18px; block-size: 18px; }',
    '.ts-ikey.tb-key--danger { border-color: color-mix(in srgb, var(--color-danger) 45%, transparent); }',
    '.ts-people { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 10px; }',
    '.ts-person { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 12px; padding: 12px 14px; border-radius: var(--radius-md, 10px); background: var(--color-surface); border: 1px solid color-mix(in srgb, var(--color-border) 55%, transparent); }',
    '.ts-person-info { display: grid; gap: 2px; flex: 1; min-inline-size: 150px; }',
    '.ts-person-role, .ts-person-line { font-size: 14px; color: var(--color-muted-text); }',
    '.ts-email { overflow-wrap: anywhere; }',
    '.ts-person-keys { display: flex; flex-wrap: wrap; gap: 6px; inline-size: 100%; }',
    '.ts-person-keys .ts-ikey { block-size: 34px; font-size: 14px; }',
    '.ts-note { display: grid; gap: 8px; }',
    '.ts-note textarea { resize: vertical; min-block-size: 64px; }',
    '.ts-note-add { justify-self: end; }',
    '.ts-log { display: grid; }',
    '.ts-log-item { position: relative; display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 12px; padding-block: 8px; }',
    '.ts-log-item:not(:last-child)::after { content: ""; position: absolute; inset-block: 44px -4px; inset-inline-start: 15px; inline-size: 2px; background: color-mix(in srgb, var(--color-border) 70%, transparent); }',
    '.ts-log-icon { display: grid; place-items: center; inline-size: 32px; block-size: 32px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); color: var(--color-accent-text); }',
    '.ts-log-icon .tb-glyph { inline-size: 17px; block-size: 17px; }',
    '.ts-log-main { min-inline-size: 0; padding-block-start: 5px; }',
    '.ts-log-text { overflow-wrap: anywhere; white-space: pre-line; }',
    '.ts-log-when { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.ts-rows-flat { padding: 0; }',
    // The sidebar's foot: the month's target.
    '.ts-goal { display: grid; gap: 6px; padding: 4px 8px; }',
    '.ts-goal-top { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; font-weight: 600; }',
    '.ts-goal-pct { font-family: var(--font-numerals); color: var(--color-accent-text); }',
    '.ts-goal-of { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    // Overlays: the popovers' menus, the forms, the toast.
    '.ts-menu { display: grid; padding: 0 6px 4px; }',
    '.ts-menu-sep { margin-block-start: 4px; padding-block-start: 4px; border-block-start: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.ts-menu-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; inline-size: 100%; block-size: auto; min-block-size: 42px; padding: 8px 12px; border-radius: 10px; color: var(--color-on-surface); font-weight: 400; text-align: start; }',
    '.ts-menu-item--danger { color: var(--color-danger); }',
    '.ts-menu-note { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.ts-form { display: grid; gap: 14px; }',
    '.ts-form-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 14px; }',
    '.ts-field { display: grid; gap: 4px; min-inline-size: 0; }',
    '.ts-form :where(.hw-field, .hw-input, .hw-select) { min-inline-size: 0; max-inline-size: 100%; }',
    '.ts-form-hint { font-size: 14px; color: var(--color-muted-text); }',
    '.ts-reasons { display: grid; gap: 8px; }',
    '.ts-error { font-size: 14px; color: var(--color-danger); }',
    '.ts-toast { position: absolute; z-index: 80; inset-block-end: calc(var(--dv-bottom) + 20px); inset-inline-start: 50%; translate: -50% 0; display: flex; align-items: center; gap: 14px; max-inline-size: calc(100% - 32px); }',
    '.scene[dir="rtl"] .ts-toast { translate: 50% 0; }',
    '@container dv-screen (max-width: 640px) { .ts-page { padding-inline: 16px; } .ts-deal { padding-inline: 16px; } .ts-deal-name { font-size: 22px; } }'
  ].join('\n');

  H.scenes['tablet-sales'] = {
    css: CSS, // the tablet kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'tablet'
  };
})(typeof self !== 'undefined' ? self : this);

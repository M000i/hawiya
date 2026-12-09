/*
 * Preview scene: a lessons and quizzes app in a tablet, in split view (catalog plan, phase 7, batch 1). Browser:
 * window.Hawiya.scenes['tablet-lessons'].
 *
 * An iPad (or an Android tablet, as the identity's app shell says) on its side, holding the learner's day: the
 * sidebar, the open course's lessons, and the open lesson beside them (ctx.tablet, scenes/tablet-kit.js).
 *   Sidebar   Today, Saved (its count), My progress, and My courses (each with how far along it is); at its foot the
 *             streak and this week's minutes against the weekly goal. Its key folds it away.
 *   List      the open course: its teacher, a progress bar, its units and lessons, each with its state (done with
 *             its score, in progress with a ring, not started, locked until the one before is done, or opening on
 *             a date) and its length. Saved shows the saved lessons of every course.
 *   Lesson    the reading: headings, a term that opens its definition in a popover beside it (the glossary), the
 *             key points, the learner's note (a form sheet writes it), «Mark as done»; then the quiz: questions
 *             one at a time, answers as radio keys (the arrows move, 1 to 4 pick), «Check» says right or wrong
 *             with an icon, a word and the reason, «Next», and the result (a ring and each question's mark) with
 *             «Try again» and «Next lesson». Passing completes the lesson, unlocks the next one and adds its
 *             minutes to the day; the list, the sidebar and Today follow.
 *   Today     (two columns) the daily goal's ring, «Pick up where you left off» with the identity's button, the
 *             week's days, and what comes next in each course.
 *   Progress  (two columns) the number cards (lessons finished, average score, minutes this week), each course's
 *             bar and the minutes of each day.
 *   Keys      ⌘ → / ⌘ ← next and previous lesson (mirrored in Arabic), ⌘ S save, 1 to 4 pick an answer, ⌘ Enter
 *             check (then next), ⌘ / the shortcuts panel (also from its key); Esc closes what is open.
 * On a narrow window the sidebar slides over the columns, and the list and the lesson take the screen in turn
 * (a back key returns to the list).
 *
 * The state, start(): the course «Introduction to data» with its lesson in progress open.
 *   view  'today' | 'course' | 'saved' | 'progress'; course  the open course; sel  the open lesson's id; side  the
 *   sidebar shows; show  'list' | 'detail' (the column a narrow window shows); lessons  { id: { s: 'done' | 'doing'
 *   | 'open' | 'locked' | 'soon', pct, r, n (the best score), last ([right, of] the last try), day (when a soon one
 *   opens) } }; saved  { id: true }; notes  { id: { text } | { sample: true } }; quiz  null | { id, at, pick,
 *   checked, right: [true | false…], done }; pop  null | { term, k, top, inset, width } (the glossary popover);
 *   sheet  null | { id, text } (the note); keys  the shortcuts panel shows; week  the minutes of each day, Sunday
 *   first (null: still to come); toast  null | { text, at }; undo  what Undo puts back.
 * The lessons' words are in TEXT, by id (their numbers written in the identity's digits as they are drawn); the
 * right answers are in ANSWERS. Sample content in both preview languages, text-only DOM, logical properties, only
 * the identity's CSS variables and the kits'.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  var TEXT = {
    ar: {
      app: 'تعلّم',
      date: 'الأربعاء 9 ديسمبر',
      nav: 'التنقل',
      today: 'اليوم',
      saved: 'المحفوظة',
      progress: 'تقدّمي',
      myCourses: 'دوراتي',
      savedCount: '{n} دروس محفوظة',
      pctDone: '{p} مكتمل',
      streak: '{n} أيام متتالية',
      weekMins: '{m} هذا الأسبوع',
      weekGoal: 'هدف الأسبوع {m}',
      mins: '{n} دقيقة',
      minsFew: '{n} دقائق',
      unit: 'الوحدة {n}',
      with: 'مع {name}',
      courseOf: '{done} من {all} دروس مكتملة',
      courseProgress: 'تقدّم الدورة',
      lessonList: 'الدروس',
      lesson: 'الدرس',
      lessonOf: 'الدرس {i} من {n}',
      scoreOf: 'النتيجة {r} من {n}',
      st: {
        done: 'مكتمل',
        doing: 'جارٍ · {p}',
        open: 'لم تبدأه بعد',
        locked: 'مقفل حتى تُنهي الدرس السابق',
        soon: 'يُفتح {day}'
      },
      on: { thu: 'الخميس 10 ديسمبر', sun: 'الأحد 13 ديسمبر' },
      keyPoints: 'أهم النقاط',
      summary: 'ملخص الدرس',
      markDone: 'علّمه مكتملًا',
      markedDone: 'عُلّم الدرس مكتملًا',
      finished: 'أنهيت هذا الدرس',
      undo: 'تراجع',
      save: 'احفظ الدرس',
      unsave: 'أزله من المحفوظة',
      savedToast: 'حُفظ في «المحفوظة»',
      unsavedToast: 'أُزيل من «المحفوظة»',
      note: 'ملاحظة على الدرس',
      myNote: 'ملاحظتي',
      editNote: 'عدّل الملاحظة',
      noteLabel: 'ملاحظتك',
      noteHint: 'ما الذي تريد أن تتذكره من هذا الدرس؟',
      noteSaved: 'حُفظت الملاحظة',
      noteRemoved: 'حُذفت الملاحظة',
      noteSave: 'احفظ',
      sampleNote: 'أسأل فريق المبيعات: هل نعرض متوسط قيمة الطلب أم الوسيط؟',
      prevLesson: 'الدرس السابق',
      nextLesson: 'الدرس التالي',
      keys: 'اختصارات لوحة المفاتيح',
      close: 'إغلاق',
      glossary: 'من المسرد',
      locked: 'هذا الدرس مقفل',
      lockedSeq: 'أنهِ درس «{t}» ليُفتح هذا الدرس.',
      lockedSoon: 'يُفتح هذا الدرس {day} مع بقية الوحدة.',
      goTo: 'اذهب إلى «{t}»',
      pick: 'اختر درسًا',
      savedNone: 'لا دروس محفوظة بعد',
      savedHint: 'اضغط النجمة في أي درس ليظهر هنا.',
      quiz: 'اختبر فهمك',
      quizAbout: '{n} أسئلة · نحو {m}',
      passRule: 'تُكمل الدرس حين تصيب في {p} من الأسئلة على الأقل.',
      lastScore: 'آخر محاولة: {r} من {n}',
      startQuiz: 'ابدأ الاختبار',
      retake: 'أعد الاختبار',
      question: 'السؤال {i} من {n}',
      answers: 'الإجابات',
      pickHint: 'اختر إجابة ثم اضغط «تحقّق». المفاتيح من 1 إلى 4 تختار أيضًا.',
      check: 'تحقّق',
      next: 'التالي',
      seeResult: 'اعرض النتيجة',
      right: 'إجابة صحيحة',
      wrong: 'ليست الإجابة الصحيحة',
      rightAnswer: 'الإجابة الصحيحة',
      yourAnswer: 'إجابتك',
      result: 'نتيجتك',
      resultOf: '{r} من {n} إجابات صحيحة',
      scorePct: 'النتيجة {p}',
      passTitle: 'أحسنت! أكملت الدرس',
      passBody: 'انتقل إلى الدرس التالي، أو أعد الاختبار لترفع نتيجتك.',
      failTitle: 'اقتربت، راجع الدرس وحاول مرة أخرى',
      failBody: 'ارجع إلى الأجزاء التي تتناول الأسئلة التي أخطأت فيها، ثم أعد المحاولة.',
      retry: 'حاول مرة أخرى',
      nextOpens: 'الدرس التالي يُفتح {day}.',
      courseDone: 'أكملت دروس هذه الدورة كلها.',
      backToday: 'ارجع إلى «اليوم»',
      greeting: 'صباح الخير يا سارة',
      todayGoal: 'هدف اليوم',
      goalOf: '{n} من {g} دقيقة',
      goalLeft: 'بقي {m} لتبلغ هدفك',
      goalMet: 'بلغت هدف اليوم، أحسنت',
      continueTitle: 'تابع من حيث توقفت',
      continue: 'تابع',
      allDone: 'أنهيت كل ما هو متاح الآن.',
      upNext: 'التالي في دوراتك',
      weekTitle: 'هذا الأسبوع',
      days: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
      daysFull: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      dayDone: 'تعلّمت {m}',
      dayNone: 'لم يأتِ بعد',
      kpiLessons: 'دروس مكتملة',
      kpiScore: 'متوسط النتائج',
      kpiMinutes: 'دقائق هذا الأسبوع',
      byCourse: 'حسب الدورة',
      perDay: 'الدقائق في كل يوم',
      groups: { lessons: 'الدروس', quiz: 'الاختبار', general: 'عام' },
      shortcut: {
        next: 'الدرس التالي',
        prev: 'الدرس السابق',
        save: 'احفظ الدرس أو أزله',
        pick: 'اختر إجابة',
        move: 'تنقّل بين الإجابات',
        check: 'تحقّق، ثم انتقل إلى التالي',
        keys: 'هذه القائمة',
        close: 'أغلق ما هو مفتوح'
      },
      courses: {
        data: { name: 'مدخل إلى البيانات', teacher: 'د. هند الزهراني' },
        present: { name: 'فن العرض والتقديم', teacher: 'أ. فيصل الدوسري' },
        money: { name: 'التمويل الشخصي', teacher: 'أ. ريم السبيعي' }
      },
      units: {
        du1: 'أساسيات البيانات',
        du2: 'قراءة الرسوم البيانية',
        pu1: 'قبل أن تقف أمام الناس',
        pu2: 'على المنصة',
        mu1: 'الميزانية',
        mu2: 'الادخار'
      },
      lessons: {
        d1: {
          title: 'ما البيانات؟',
          about: 'البيانات حقائق نسجّلها لنفهم شيئًا ونقرّر فيه: أعداد، وتواريخ، وإجابات، وقياسات.',
          points: [
            'القيمة الواحدة بيان، والبيانات مجموعة قيم عن الشيء نفسه.',
            'السؤال الواضح يسبق جمع البيانات، لا العكس.'
          ]
        },
        d2: {
          title: 'أنواع البيانات',
          about: 'نفرّق بين البيانات الرقمية التي نحسب عليها، والبيانات الوصفية التي نصنّف بها.',
          points: ['العمر والسعر والمسافة بيانات رقمية.', 'المدينة ونوع المنتج وطريقة الدفع بيانات وصفية.']
        },
        d3: {
          title: 'المتوسط والوسيط',
          intro: 'حين تصلك أرقام كثيرة، تحتاج رقمًا واحدًا يلخّصها. أشهر رقمين لذلك المتوسط والوسيط، ولكلٍّ منهما موضعه.',
          sections: [
            {
              h: 'المتوسط: نصيب كل قيمة لو تساوت القيم',
              p: [
                'نجمع القيم كلها ثم نقسم المجموع على عددها. رواتب فريق من خمسة موظفين بالآلاف: 8، 9، 10، 11، 12. مجموعها 50، فالمتوسط 10 آلاف ريال.',
                'المتوسط سهل الحساب ويستعمل كل القيم، لكنه يتأثر كثيرًا بأي [[قيمة شاذة]].'
              ]
            },
            {
              h: 'الوسيط: القيمة التي في المنتصف',
              p: [
                'نرتّب القيم من الأصغر إلى الأكبر ونأخذ التي في المنتصف. لو صار راتب المدير في الفريق نفسه 40 ألفًا بدل 12، لقفز المتوسط إلى 15.6 ألفًا، أما [[الوسيط]] فيبقى 10.',
                'وإن كان عدد القيم زوجيًا، فالوسيط متوسط القيمتين اللتين في المنتصف.'
              ]
            },
            {
              h: 'أيهما تختار؟',
              p: [
                'إذا كانت القيم متقاربة فالمتوسط يكفي. وإذا كان فيها قيم بعيدة، كأسعار البيوت في الرياض أو الرواتب، فالوسيط يصف الحالة المعتادة بدقة أكبر.'
              ]
            }
          ],
          terms: [
            [
              'قيمة شاذة',
              'قيمة بعيدة جدًا عن بقية القيم، مثل راتب مدير بين رواتب موظفين جدد. قد تكون صحيحة، وقد تكون خطأً في الإدخال.'
            ],
            ['الوسيط', 'القيمة التي تقع في منتصف القيم بعد ترتيبها: نصف القيم أصغر منها ونصفها أكبر.']
          ],
          points: [
            'المتوسط = مجموع القيم ÷ عددها.',
            'الوسيط = القيمة التي في المنتصف بعد الترتيب.',
            'مع القيم الشاذة، الوسيط أصدق في وصف المعتاد.'
          ],
          quiz: [
            {
              q: 'رواتب بالآلاف: 8، 9، 10، 11، 40. أي رقم يصف الراتب المعتاد في هذا الفريق بدقة أكبر؟',
              o: ['المتوسط: 15.6', 'الوسيط: 10', 'أكبر قيمة: 40', 'المجموع: 78'],
              why: 'راتب الأربعين ألفًا قيمة شاذة رفعت المتوسط، أما الوسيط فبقي عند القيمة التي في المنتصف.'
            },
            {
              q: 'ما وسيط القيم: 4، 8، 6، 2؟',
              o: ['6', '5', '4', '20'],
              why: 'بعد الترتيب: 2، 4، 6، 8. عدد القيم زوجي، فالوسيط متوسط 4 و6، أي 5.'
            },
            {
              q: 'زار المتجرَ 30 ثم 20 ثم 10 عملاء في ثلاثة أيام. ما متوسط الزوار في اليوم؟',
              o: ['60', '30', '20', '10'],
              why: 'المجموع 60، ونقسمه على 3 أيام فيكون المتوسط 20.'
            },
            {
              q: 'متى يكفي المتوسط لوصف البيانات؟',
              o: [
                'حين تكون القيم متقاربة بلا قيم شاذة',
                'حين تكون فيها قيمة كبيرة جدًا',
                'حين لا نستطيع ترتيب القيم',
                'لا يكفي أبدًا'
              ],
              why: 'المتوسط يستعمل كل القيم، فهو دقيق ما دامت لا توجد قيمة بعيدة تسحبه.'
            }
          ]
        },
        d4: {
          title: 'اختيار الرسم المناسب',
          intro: 'الرسم الجيد يجيب عن سؤال واحد بوضوح. قبل أن تختار شكله، اسأل: ماذا أريد أن يرى القارئ؟',
          sections: [
            {
              h: 'المقارنة بين فئات',
              p: [
                'لمقارنة مبيعات الفروع أو عدد الطلاب في كل تخصص، استعمل الأعمدة. ابدأ [[المحور]] من الصفر، ورتّب الأعمدة من الأكبر إلى الأصغر ليسهل الحكم عليها.'
              ]
            },
            {
              h: 'التغيّر عبر الزمن',
              p: [
                'لعرض زوار الموقع شهرًا بعد شهر، استعمل الخط. الخط يُظهر الاتجاه، صعودًا أو هبوطًا أو ثباتًا، أكثر مما يُظهر القيم المفردة.'
              ]
            },
            {
              h: 'أجزاء من كلّ',
              p: [
                'الدائرة تصلح لجزأين أو ثلاثة فقط. إن زادت الأجزاء فالأعمدة المرتبة أوضح، لأن العين تقارن الأطوال أسهل من الزوايا.'
              ]
            }
          ],
          terms: [['المحور', 'الخط الذي تُقاس عليه القيم في الرسم. إن لم يبدأ من الصفر، بدت الفروق الصغيرة كبيرة.']],
          points: ['الأعمدة للمقارنة بين فئات.', 'الخط للتغيّر عبر الزمن.', 'الدائرة لجزأين أو ثلاثة فقط.'],
          quiz: [
            {
              q: 'تريد مقارنة مبيعات خمسة فروع في شهر واحد. أي رسم تختار؟',
              o: ['خط', 'أعمدة مرتبة', 'دائرة', 'جدول فقط'],
              why: 'المقارنة بين فئات تُقرأ أسهل بالأعمدة، وترتيبها يختصر على القارئ.'
            },
            {
              q: 'أي رسم يوضح اتجاه زوار الموقع خلال سنة؟',
              o: ['خط', 'دائرة', 'أعمدة غير مرتبة', 'رقم واحد'],
              why: 'الخط يصل الشهور بعضها ببعض، فيظهر الصعود والهبوط.'
            },
            {
              q: 'لماذا يبدأ محور الأعمدة من الصفر؟',
              o: ['ليبدو الرسم أجمل', 'لأن البرامج تفرض ذلك', 'ليتسع لأسماء الفئات', 'كي لا تبدو الفروق الصغيرة كبيرة'],
              why: 'طول العمود يمثل قيمته، فإن قُطع المحور تضخّمت الفروق في عين القارئ.'
            }
          ]
        },
        d5: { title: 'المحاور والمقاييس', about: 'كيف تقرأ المحاور، ومتى يخدعك المقياس.' },
        d6: { title: 'الرسوم المضلِّلة', about: 'أشهر الحيل التي تجعل الرسم يقول غير ما تقوله الأرقام.' },
        d7: {
          title: 'مشروع: لوحة مبيعات',
          about: 'تبني لوحة من ثلاثة رسوم لمتجر في جدة، وتشرح ما تراه فيها.'
        },
        p1: {
          title: 'اعرف جمهورك',
          about: 'قبل أن تكتب شريحة واحدة: من سيستمع، وماذا يعرف، وماذا يريد أن يخرج به؟',
          points: ['اكتب في سطر واحد ما تريد أن يفعله الجمهور بعد العرض.', 'اختر الأمثلة من عالمهم لا من عالمك.']
        },
        p2: {
          title: 'افتتاحية في 30 ثانية',
          intro:
            'الثواني الأولى تقرر هل سيتابعك الحاضرون أم ينشغلون بهواتفهم. لا تبدأ بالشكر ولا بالتعريف بنفسك، بل بما يهمّهم.',
          sections: [
            {
              h: 'ابدأ بخطّاف',
              p: [
                '[[الخطّاف]] جملة تشدّ الانتباه: سؤال، أو رقم مفاجئ، أو مشهد قصير. مثلًا: «ثلث وقت اجتماعاتنا يضيع في البحث عن ملف».'
              ]
            },
            {
              h: 'ثم قل لماذا يهمّهم',
              p: ['بعد الخطّاف، اربطه بالحاضرين في جملة واحدة: ما الذي سيكسبونه إن استمعوا إلى النهاية؟']
            },
            {
              h: 'وأخيرًا خريطة العرض',
              p: ['اذكر ثلاث نقاط ستتحدث عنها بالترتيب. الخريطة تطمئن الحاضرين إلى أنك تعرف إلى أين تأخذهم.']
            }
          ],
          terms: [['الخطّاف', 'افتتاحية قصيرة تثير الفضول وتجعل الحاضر يريد أن يسمع البقية.']],
          points: [
            'خطّاف، ثم لماذا يهمّهم، ثم خريطة العرض.',
            'أجّل الشكر والتعريف بنفسك إلى ما بعد الافتتاحية.',
            'تدرّب على أول 30 ثانية حتى تقولها دون ورقة.'
          ],
          quiz: [
            {
              q: 'أي افتتاحية أقوى لعرض عن تقليل وقت الاجتماعات؟',
              o: [
                '«شكرًا لحضوركم، اسمي فيصل»',
                '«كم ساعة قضيتم في الاجتماعات هذا الأسبوع؟»',
                '«سأبدأ بقائمة المحتويات»',
                '«أعتذر مقدمًا عن طول العرض»'
              ],
              why: 'السؤال يجعل كل حاضر يفكر في وقته هو، وهذا هو الخطّاف.'
            },
            {
              q: 'ما الذي يأتي بعد الخطّاف مباشرة؟',
              o: ['سيرة المتحدث', 'الخاتمة', 'لماذا يهمّ الموضوعُ الحاضرين', 'الأسئلة'],
              why: 'تربط الخطّاف بمصلحة الحاضرين قبل أن تعرض خريطة الحديث.'
            },
            {
              q: 'لماذا تذكر خريطة العرض في البداية؟',
              o: ['ليعرف الحاضرون إلى أين يأخذهم الحديث', 'لتملأ الوقت', 'لأن الشرائح تتطلب ذلك', 'لتختصر العرض'],
              why: 'من يعرف الطريق يتابع بارتياح، ولا يتساءل متى ينتهي العرض.'
            }
          ]
        },
        p3: {
          title: 'قصة من ثلاثة أجزاء',
          about: 'البداية والعقدة والحل: كيف تحوّل أرقامك إلى قصة يتذكرها الناس.'
        },
        p4: { title: 'الصوت والوقفة', about: 'السرعة، والوقفات، وأين تضع يديك.' },
        p5: { title: 'الأسئلة الصعبة', about: 'كيف تجيب بهدوء حين لا تعرف الجواب.' },
        m1: {
          title: 'قاعدة 50/30/20',
          about: 'قسّم دخلك: نصفه للضروريات، و30٪ لما تحب، و20٪ للادخار وسداد الديون.',
          points: ['ابدأ بالنسب ثم عدّلها لظروفك.', 'الادخار بند ثابت في الميزانية، لا ما يتبقى آخر الشهر.']
        },
        m2: {
          title: 'صندوق الطوارئ',
          about: 'مبلغ يغطي مصاريف ثلاثة إلى ستة أشهر، تحفظه بعيدًا عن حسابك اليومي.',
          points: ['ابدأ بهدف صغير: مصاريف شهر واحد.', 'لا تستعمله إلا في طارئ حقيقي.']
        },
        m3: {
          title: 'الادخار التلقائي',
          about: 'حوّل جزءًا من راتبك تلقائيًا يوم نزوله، قبل أن تبدأ الصرف.',
          points: ['التحويل التلقائي يغنيك عن قوة الإرادة.', 'ارفع النسبة كلما زاد راتبك.']
        },
        m4: {
          title: 'الحذر من الديون الاستهلاكية',
          about: 'متى يصير القسط عبئًا، وكيف تحسب الكلفة الحقيقية للشراء بالتقسيط.',
          points: ['اجمع أقساطك كلها قبل أن توافق على قسط جديد.', 'اسأل نفسك: هل أشتريه نقدًا لو كان المبلغ معي؟']
        }
      }
    },
    en: {
      app: 'Learn',
      date: 'Wed 9 Dec',
      nav: 'Navigation',
      today: 'Today',
      saved: 'Saved',
      progress: 'My progress',
      myCourses: 'My courses',
      savedCount: '{n} saved lessons',
      pctDone: '{p} complete',
      streak: '{n}-day streak',
      weekMins: '{m} this week',
      weekGoal: 'Weekly goal {m}',
      mins: '{n} min',
      minsFew: '{n} min',
      unit: 'Unit {n}',
      with: 'with {name}',
      courseOf: '{done} of {all} lessons done',
      courseProgress: 'Course progress',
      lessonList: 'Lessons',
      lesson: 'Lesson',
      lessonOf: 'Lesson {i} of {n}',
      scoreOf: 'Score {r} of {n}',
      st: {
        done: 'Done',
        doing: 'In progress · {p}',
        open: 'Not started',
        locked: 'Locked until you finish the one before',
        soon: 'Opens {day}'
      },
      on: { thu: 'Thursday 10 December', sun: 'Sunday 13 December' },
      keyPoints: 'Key points',
      summary: 'Lesson summary',
      markDone: 'Mark as done',
      markedDone: 'Lesson marked as done',
      finished: 'You finished this lesson',
      undo: 'Undo',
      save: 'Save lesson',
      unsave: 'Remove from Saved',
      savedToast: 'Added to Saved',
      unsavedToast: 'Removed from Saved',
      note: 'Note on this lesson',
      myNote: 'My note',
      editNote: 'Edit note',
      noteLabel: 'Your note',
      noteHint: 'What do you want to remember from this lesson?',
      noteSaved: 'Note saved',
      noteRemoved: 'Note removed',
      noteSave: 'Save',
      sampleNote: 'Ask the sales team: do we report the mean order value or the median?',
      prevLesson: 'Previous lesson',
      nextLesson: 'Next lesson',
      keys: 'Keyboard shortcuts',
      close: 'Close',
      glossary: 'Glossary',
      locked: 'This lesson is locked',
      lockedSeq: 'Finish “{t}” to open this lesson.',
      lockedSoon: 'This lesson opens on {day}, with the rest of the unit.',
      goTo: 'Go to “{t}”',
      pick: 'Choose a lesson',
      savedNone: 'Nothing saved yet',
      savedHint: 'Tap the star on any lesson to keep it here.',
      quiz: 'Check your understanding',
      quizAbout: '{n} questions · about {m}',
      passRule: 'Get at least {p} right to complete the lesson.',
      lastScore: 'Last try: {r} of {n}',
      startQuiz: 'Start the quiz',
      retake: 'Retake the quiz',
      question: 'Question {i} of {n}',
      answers: 'Answers',
      pickHint: 'Choose an answer, then Check. Keys 1 to 4 pick one too.',
      check: 'Check',
      next: 'Next',
      seeResult: 'See your result',
      right: 'Correct',
      wrong: 'Not quite',
      rightAnswer: 'Correct answer',
      yourAnswer: 'Your answer',
      result: 'Your result',
      resultOf: '{r} of {n} correct',
      scorePct: 'Score {p}',
      passTitle: 'Well done, lesson complete',
      passBody: 'Move on to the next lesson, or retake the quiz to raise your score.',
      failTitle: 'Almost there: review and try again',
      failBody: 'Go back over the parts behind the questions you missed, then try again.',
      retry: 'Try again',
      nextOpens: 'The next lesson opens on {day}.',
      courseDone: 'You have finished every lesson in this course.',
      backToday: 'Back to Today',
      greeting: 'Good morning, Sara',
      todayGoal: 'Today’s goal',
      goalOf: '{n} of {g} minutes',
      goalLeft: '{m} to reach your goal',
      goalMet: 'Daily goal reached, well done',
      continueTitle: 'Pick up where you left off',
      continue: 'Continue',
      allDone: 'You have finished everything open for now.',
      upNext: 'Up next in your courses',
      weekTitle: 'This week',
      days: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      daysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      dayDone: 'Learnt for {m}',
      dayNone: 'Still to come',
      kpiLessons: 'Lessons finished',
      kpiScore: 'Average score',
      kpiMinutes: 'Minutes this week',
      byCourse: 'By course',
      perDay: 'Minutes each day',
      groups: { lessons: 'Lessons', quiz: 'Quiz', general: 'General' },
      shortcut: {
        next: 'Next lesson',
        prev: 'Previous lesson',
        save: 'Save or unsave the lesson',
        pick: 'Pick an answer',
        move: 'Move between answers',
        check: 'Check, then go on',
        keys: 'This list',
        close: 'Close what is open'
      },
      courses: {
        data: { name: 'Introduction to data', teacher: 'Dr Hind Alzahrani' },
        present: { name: 'Presenting with confidence', teacher: 'Faisal Aldossari' },
        money: { name: 'Personal finance', teacher: 'Reem Alsubaie' }
      },
      units: {
        du1: 'Data basics',
        du2: 'Reading charts',
        pu1: 'Before you stand up',
        pu2: 'On stage',
        mu1: 'Budgeting',
        mu2: 'Saving'
      },
      lessons: {
        d1: {
          title: 'What is data?',
          about:
            'Data is facts we record so we can understand something and decide about it: counts, dates, answers and measurements.',
          points: [
            'One value is a data point; data is many values about the same thing.',
            'A clear question comes before collecting data, not after.'
          ]
        },
        d2: {
          title: 'Types of data',
          about: 'We tell apart numeric data, which we calculate with, and categorical data, which we group by.',
          points: ['Age, price and distance are numeric.', 'City, product type and payment method are categorical.']
        },
        d3: {
          title: 'Mean and median',
          intro:
            'When you get a lot of numbers, you need one number that sums them up. The two best known are the mean and the median, and each has its place.',
          sections: [
            {
              h: 'The mean: what each value gets if they were equal',
              p: [
                'Add up all the values, then divide the total by how many there are. Salaries in a team of five, in thousands of riyals: 8, 9, 10, 11, 12. They add up to 50, so the mean is 10 thousand.',
                'The mean is easy to work out and uses every value, but any [[outlier]] pulls it a long way.'
              ]
            },
            {
              h: 'The median: the value in the middle',
              p: [
                'Sort the values from smallest to largest and take the one in the middle. If the manager’s salary in the same team were 40 thousand instead of 12, the mean would jump to 15.6 thousand, but the [[median]] would stay at 10.',
                'With an even number of values, the median is the mean of the two in the middle.'
              ]
            },
            {
              h: 'Which one to use?',
              p: [
                'If the values are close together, the mean does the job. If some are far off, like house prices in Riyadh or salaries, the median describes the typical case more faithfully.'
              ]
            }
          ],
          terms: [
            [
              'outlier',
              'A value far away from the rest, like a manager’s salary among new hires’ salaries. It may be right, or it may be a typing mistake.'
            ],
            [
              'median',
              'The value in the middle once the values are sorted: half the values are below it and half above.'
            ]
          ],
          points: [
            'Mean = the total of the values ÷ how many there are.',
            'Median = the middle value once they are sorted.',
            'With outliers, the median describes the typical case better.'
          ],
          quiz: [
            {
              q: 'Salaries in thousands: 8, 9, 10, 11, 40. Which number describes the typical salary in this team better?',
              o: ['The mean: 15.6', 'The median: 10', 'The largest value: 40', 'The total: 78'],
              why: 'The 40 thousand salary is an outlier that lifts the mean; the median stays at the middle value.'
            },
            {
              q: 'What is the median of 4, 8, 6, 2?',
              o: ['6', '5', '4', '20'],
              why: 'Sorted: 2, 4, 6, 8. There is an even number of values, so the median is the mean of 4 and 6, which is 5.'
            },
            {
              q: 'A shop had 30, then 20, then 10 visitors over three days. What is the mean number of visitors a day?',
              o: ['60', '30', '20', '10'],
              why: 'The total is 60; divided by 3 days, the mean is 20.'
            },
            {
              q: 'When is the mean good enough to describe the data?',
              o: [
                'When the values are close together with no outliers',
                'When one value is very large',
                'When the values can’t be sorted',
                'Never'
              ],
              why: 'The mean uses every value, so it is accurate as long as no far-off value drags it.'
            }
          ]
        },
        d4: {
          title: 'Choosing the right chart',
          intro:
            'A good chart answers one question clearly. Before you choose its shape, ask: what do I want the reader to see?',
          sections: [
            {
              h: 'Comparing categories',
              p: [
                'To compare sales by branch or students per major, use bars. Start the [[axis]] at zero, and sort the bars from largest to smallest so they are easy to judge.'
              ]
            },
            {
              h: 'Change over time',
              p: [
                'To show site visitors month after month, use a line. A line shows the trend, rising, falling or flat, more than the single values.'
              ]
            },
            {
              h: 'Parts of a whole',
              p: [
                'A pie works for two or three parts at most. With more parts, sorted bars are clearer, because the eye compares lengths more easily than angles.'
              ]
            }
          ],
          terms: [
            [
              'axis',
              'The line the values are measured along in a chart. If it doesn’t start at zero, small differences look big.'
            ]
          ],
          points: ['Bars to compare categories.', 'A line for change over time.', 'A pie for two or three parts only.'],
          quiz: [
            {
              q: 'You want to compare the sales of five branches in one month. Which chart do you pick?',
              o: ['A line', 'Sorted bars', 'A pie', 'Only a table'],
              why: 'Comparing categories reads best as bars, and sorting them saves the reader work.'
            },
            {
              q: 'Which chart shows the trend of site visitors over a year?',
              o: ['A line', 'A pie', 'Unsorted bars', 'A single number'],
              why: 'A line joins the months together, so the rises and falls show.'
            },
            {
              q: 'Why should a bar chart’s axis start at zero?',
              o: [
                'So the chart looks nicer',
                'Because the software requires it',
                'To fit the category names',
                'So small differences don’t look big'
              ],
              why: 'A bar’s length stands for its value; cut the axis and the differences grow in the reader’s eye.'
            }
          ]
        },
        d5: { title: 'Axes and scales', about: 'How to read axes, and when a scale misleads you.' },
        d6: {
          title: 'Misleading charts',
          about: 'The common tricks that make a chart say something the numbers don’t.'
        },
        d7: {
          title: 'Project: a sales dashboard',
          about: 'You build a three-chart dashboard for a shop in Jeddah and explain what it shows.'
        },
        p1: {
          title: 'Know your audience',
          about:
            'Before writing a single slide: who is listening, what do they know, and what do they want to leave with?',
          points: [
            'Write in one line what you want the audience to do afterwards.',
            'Pick examples from their world, not yours.'
          ]
        },
        p2: {
          title: 'Opening in 30 seconds',
          intro:
            'The first seconds decide whether people follow you or drift to their phones. Don’t open with thanks or with who you are; open with what matters to them.',
          sections: [
            {
              h: 'Start with a hook',
              p: [
                'A [[hook]] is a line that grabs attention: a question, a surprising number, or a short scene. For example: “A third of our meeting time goes on looking for a file.”'
              ]
            },
            {
              h: 'Then say why it matters to them',
              p: ['After the hook, tie it to the room in one sentence: what will they gain if they listen to the end?']
            },
            {
              h: 'And last, a map of the talk',
              p: [
                'Name the three points you will cover, in order. The map reassures the room that you know where you are taking them.'
              ]
            }
          ],
          terms: [['hook', 'A short opening that sparks curiosity and makes the listener want to hear the rest.']],
          points: [
            'A hook, then why it matters, then the map.',
            'Save the thanks and the introductions for after the opening.',
            'Practise the first 30 seconds until you can say them without notes.'
          ],
          quiz: [
            {
              q: 'Which opening is strongest for a talk about cutting meeting time?',
              o: [
                '“Thank you for coming, my name is Faisal.”',
                '“How many hours did you spend in meetings this week?”',
                '“I’ll start with the table of contents.”',
                '“Sorry in advance, this talk is long.”'
              ],
              why: 'The question makes each person think about their own time, and that is the hook.'
            },
            {
              q: 'What comes right after the hook?',
              o: ['The speaker’s background', 'The conclusion', 'Why the topic matters to the room', 'Questions'],
              why: 'You tie the hook to the room’s interest before giving the map of the talk.'
            },
            {
              q: 'Why give a map of the talk at the start?',
              o: [
                'So the room knows where the talk is going',
                'To fill time',
                'Because slides require it',
                'To shorten the talk'
              ],
              why: 'People who know the route follow calmly instead of wondering when it will end.'
            }
          ]
        },
        p3: {
          title: 'A story in three parts',
          about: 'Setup, problem and resolution: turning your numbers into a story people remember.'
        },
        p4: { title: 'Voice and stance', about: 'Pace, pauses, and what to do with your hands.' },
        p5: { title: 'Hard questions', about: 'How to answer calmly when you don’t know the answer.' },
        m1: {
          title: 'The 50/30/20 rule',
          about: 'Split your income: half for needs, 30% for wants, and 20% for saving and paying off debt.',
          points: [
            'Start with the split, then adjust it to your life.',
            'Saving is a fixed line in the budget, not what is left at the end of the month.'
          ]
        },
        m2: {
          title: 'The emergency fund',
          about: 'Enough to cover three to six months of spending, kept away from your everyday account.',
          points: ['Start small: one month of spending.', 'Use it only for a real emergency.']
        },
        m3: {
          title: 'Saving on autopilot',
          about: 'Move part of your salary automatically on payday, before you start spending.',
          points: [
            'An automatic transfer does the work willpower can’t.',
            'Raise the share each time your salary goes up.'
          ]
        },
        m4: {
          title: 'Steering clear of consumer debt',
          about: 'When an instalment becomes a burden, and how to work out the real cost of buying in instalments.',
          points: [
            'Add up all your instalments before agreeing to a new one.',
            'Ask yourself: would I buy it in cash if I had the money?'
          ]
        }
      }
    }
  };

  // The courses, their units and lessons in order (the words are in TEXT by id), and each lesson's length in minutes.
  var COURSES = [
    {
      id: 'data',
      icon: 'pie',
      units: [
        ['du1', ['d1', 'd2', 'd3', 'd4']],
        ['du2', ['d5', 'd6', 'd7']]
      ]
    },
    {
      id: 'present',
      icon: 'people',
      units: [
        ['pu1', ['p1', 'p2', 'p3']],
        ['pu2', ['p4', 'p5']]
      ]
    },
    {
      id: 'money',
      icon: 'coin',
      units: [
        ['mu1', ['m1', 'm2']],
        ['mu2', ['m3', 'm4']]
      ]
    }
  ];
  var MINS = { d1: 6, d2: 8, d3: 12, d4: 10, d5: 9, d6: 11, d7: 20, p1: 7, p2: 9, p3: 10, p4: 8, p5: 9 };
  MINS.m1 = 8;
  MINS.m2 = 7;
  MINS.m3 = 6;
  MINS.m4 = 9;
  // The right answer of each question, by lesson (the questions' words are in TEXT).
  var ANSWERS = { d3: [1, 1, 2, 0], d4: [1, 0, 3], p2: [1, 2, 0] };
  var PASS = 0.6;
  var GOAL = { day: 20, week: 120 };
  var TODAY = 3; // Wednesday: the week starts on Sunday
  // Each lesson's state at the start.
  var START = {
    d1: { s: 'done', r: 3, n: 3 },
    d2: { s: 'done', r: 2, n: 3 },
    d3: { s: 'doing', pct: 40 },
    d4: { s: 'locked' },
    d5: { s: 'soon', day: 'sun' },
    d6: { s: 'soon', day: 'sun' },
    d7: { s: 'soon', day: 'sun' },
    p1: { s: 'done', r: 3, n: 3 },
    p2: { s: 'open' },
    p3: { s: 'soon', day: 'thu' },
    p4: { s: 'soon', day: 'sun' },
    p5: { s: 'soon', day: 'sun' },
    m1: { s: 'done', r: 3, n: 3 },
    m2: { s: 'done', r: 2, n: 3 },
    m3: { s: 'done', r: 3, n: 3 },
    m4: { s: 'done', r: 3, n: 3 }
  };

  // Glyphs the tablet kit does not have (24 × 24, drawn with the stroke, like the kit's).
  var GLYPHS = {
    lock: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
    next: ['M9 6l6 6-6 6'],
    prev: ['M15 6l-6 6 6 6'],
    x: ['M7 7l10 10M17 7L7 17'],
    pie: ['M12 3v9h9', 'M21 12a9 9 0 1 1-9-9'],
    coin: [
      'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
      'M14.5 9.6c-.4-.9-1.3-1.4-2.5-1.4-1.5 0-2.5.8-2.5 1.9 0 2.6 5 1.4 5 4 0 1.1-1 2-2.5 2-1.3 0-2.2-.6-2.6-1.5',
      'M12 6.5V8M12 16v1.5'
    ],
    flame: [
      'M12 21c-3.6 0-6.2-2.5-6.2-5.8 0-3.7 3.2-5.3 3.8-9.7 2.9 1.9 5.2 4.4 5.2 7.6.8-.5 1.4-1.5 1.6-2.6 1.2 1.3 1.8 2.9 1.8 4.6 0 3.4-2.6 5.9-6.2 5.9z'
    ]
  };
  var MIRROR = { next: true, prev: true };
  // The screen last drawn (later() looks for a key in it once the drawing is on screen).
  var drawn = null;

  function start() {
    var lessons = {};
    Object.keys(START).forEach(function (id) {
      var x = Object.assign({ pct: 0, r: null, n: null, last: null, day: null }, START[id]);
      if (x.s === 'done') x.pct = 100;
      lessons[id] = x;
    });
    return {
      view: 'course',
      course: 'data',
      sel: 'd3',
      side: true,
      show: 'list',
      lessons: lessons,
      saved: { d3: true, m1: true },
      notes: { d3: { sample: true } },
      quiz: null,
      pop: null,
      sheet: null,
      keys: false,
      week: [20, 18, 35, 12, null, null, null],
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
  function svgEl(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (a) {
      n.setAttribute(a, attrs[a]);
    });
    return n;
  }
  // A glyph of this file, in the kit's own box (so it is sized and mirrored as the kit's are).
  function glyph(name) {
    var span = el('span', 'tb-glyph tl-glyph');
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = svgEl('svg', { viewBox: '0 0 24 24' });
    GLYPHS[name].forEach(function (d) {
      svg.appendChild(
        svgEl('path', {
          d: d,
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        })
      );
    });
    span.appendChild(svg);
    return span;
  }
  // A ring that fills to p (0..100), drawn in the current color.
  function ring(p, cls) {
    var box = el('span', 'tl-ring' + (cls ? ' ' + cls : ''));
    box.setAttribute('aria-hidden', 'true');
    var svg = svgEl('svg', { viewBox: '0 0 36 36' });
    svg.appendChild(svgEl('circle', { class: 'tl-ring-track', cx: '18', cy: '18', r: '15', fill: 'none' }));
    var v = Math.max(0, Math.min(100, p));
    if (v > 0)
      svg.appendChild(
        svgEl('circle', {
          class: 'tl-ring-value',
          cx: '18',
          cy: '18',
          r: '15',
          fill: 'none',
          pathLength: '100',
          'stroke-dasharray': v + ' 100'
        })
      );
    box.appendChild(svg);
    return box;
  }
  function lessonsOf(c) {
    return c.units.reduce(function (all, u) {
      return all.concat(u[1]);
    }, []);
  }
  function courseOf(id) {
    return (
      COURSES.filter(function (c) {
        return lessonsOf(c).indexOf(id) !== -1;
      })[0] || COURSES[0]
    );
  }
  function courseById(id) {
    return (
      COURSES.filter(function (c) {
        return c.id === id;
      })[0] || COURSES[0]
    );
  }
  // The lesson after this one in its course (null at the end).
  function after(id) {
    var list = lessonsOf(courseOf(id));
    return list[list.indexOf(id) + 1] || null;
  }
  function before(id) {
    var list = lessonsOf(courseOf(id));
    return list[list.indexOf(id) - 1] || null;
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var tk = ctx.tablet;
    if (!tk) return el('div');
    var en = ctx.lang === 'en';
    var mod = tk.mod;

    // Numbers in a sentence, in the identity's digits.
    function dg(s) {
      return String(s).replace(/\d+(?:\.\d+)?/g, function (m) {
        return ctx.num(Number(m), { useGrouping: false, maximumFractionDigits: 2 });
      });
    }
    function deep(x) {
      if (typeof x === 'string') return dg(x);
      if (Array.isArray(x)) return x.map(deep);
      if (x && typeof x === 'object') {
        var o = {};
        Object.keys(x).forEach(function (k) {
          // A lesson's terms are [term, definition] pairs (the same shape in both languages), looked up by the term.
          if (k === 'terms') {
            o[k] = {};
            x[k].forEach(function (pair) {
              o[k][pair[0]] = dg(pair[1]);
            });
          } else o[k] = deep(x[k]);
        });
        return o;
      }
      return x;
    }
    var LW = deep(T.lessons);
    function N(n) {
      return ctx.num(n);
    }
    function pct(p) {
      return ctx.num(p / 100, { style: 'percent', maximumFractionDigits: 0 });
    }
    // Minutes: Arabic counts 3 to 10 with the plural.
    function minsText(n) {
      return fill(!en && n >= 3 && n <= 10 ? T.minsFew : T.mins, { n: N(n) });
    }
    function words(id) {
      return LW[id];
    }
    function on(day) {
      return dg(T.on[day] || '');
    }
    function stats(c) {
      var ids = lessonsOf(c);
      var done = 0;
      var sum = 0;
      ids.forEach(function (id) {
        var x = S.lessons[id];
        if (x.s === 'done') done++;
        sum += x.s === 'done' ? 100 : x.s === 'doing' ? x.pct : 0;
      });
      return { done: done, all: ids.length, pct: Math.round(sum / ids.length) };
    }
    function savedIds() {
      return COURSES.reduce(function (all, c) {
        return all.concat(
          lessonsOf(c).filter(function (id) {
            return S.saved[id];
          })
        );
      }, []);
    }
    function navList() {
      return S.view === 'saved' ? savedIds() : lessonsOf(courseOf(S.sel));
    }
    // The focus on the key named k once the next drawing is on screen.
    // (and the lesson's column scrolled so it shows: the quiz's next step can be below the fold).
    function later(k) {
      tk.focus(k);
      Promise.resolve()
        .then(function () {})
        .then(function () {
          var n = drawn && drawn.isConnected ? drawn.querySelector('[data-k="' + k + '"]') : null;
          var box = n ? n.closest('.tb-scroll') : null;
          if (!box || !box.clientHeight) return;
          var a = n.getBoundingClientRect();
          var b = box.getBoundingClientRect();
          var z = b.height / box.clientHeight || 1;
          if (a.bottom > b.bottom - 16) box.scrollTop += (a.bottom - b.bottom) / z + 32;
          else if (a.top < b.top + 16) box.scrollTop -= (b.top - a.top) / z + 32;
        });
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
    function copy(x) {
      return x ? JSON.parse(JSON.stringify(x)) : x;
    }

    /* ---- what the learner does ---- */
    function open(id) {
      ctx.set(function (st) {
        if (st.view !== 'saved' || !st.saved[id]) {
          st.view = 'course';
          st.course = courseOf(id).id;
        }
        st.sel = id;
        st.show = 'detail';
        st.pop = null;
        var x = st.lessons[id];
        if (x.s === 'open') {
          x.s = 'doing';
          x.pct = 10;
        }
        if (st.quiz && st.quiz.id !== id) st.quiz = null;
      });
    }
    function step(by) {
      var list = navList();
      var at = list.indexOf(S.sel);
      var to = list[Math.max(0, Math.min(list.length - 1, at + by))];
      if (to && to !== S.sel) open(to);
    }
    // A lesson completed: its minutes count for today (once), and the one after it opens if it waited for it.
    function finish(st, id, r, n) {
      var x = st.lessons[id];
      if (x.s !== 'done') st.week[TODAY] = (st.week[TODAY] || 0) + MINS[id];
      x.s = 'done';
      x.pct = 100;
      if (r != null && (x.r == null || r / n >= x.r / x.n)) {
        x.r = r;
        x.n = n;
      }
      var nx = after(id);
      if (nx && st.lessons[nx].s === 'locked') st.lessons[nx].s = 'open';
    }
    function markDone(id) {
      var nx = after(id);
      var was = {
        kind: 'done',
        id: id,
        nx: nx,
        a: copy(S.lessons[id]),
        b: nx ? copy(S.lessons[nx]) : null,
        week: S.week.slice()
      };
      ctx.set(function (st) {
        finish(st, id);
      });
      toast(T.markedDone, was);
    }
    function toggleSave(id) {
      var now = !S.saved[id];
      ctx.set(function (st) {
        if (now) st.saved[id] = true;
        else delete st.saved[id];
      });
      toast(now ? T.savedToast : T.unsavedToast, { kind: 'save', id: id, was: !now });
    }
    function undo() {
      var u = S.undo;
      if (!u) return;
      ctx.set(function (st) {
        if (u.kind === 'save') {
          if (u.was) st.saved[u.id] = true;
          else delete st.saved[u.id];
        } else if (u.kind === 'done') {
          st.lessons[u.id] = u.a;
          if (u.nx) st.lessons[u.nx] = u.b;
          st.week = u.week;
        }
        st.toast = null;
        st.undo = null;
      });
    }
    function startQuiz(id) {
      ctx.set(function (st) {
        st.quiz = { id: id, at: 0, pick: null, checked: false, right: [], done: false };
        st.pop = null;
        var x = st.lessons[id];
        if (x.s !== 'done') x.pct = Math.max(x.pct, 60);
      });
      later('opt-0');
    }
    function pick(i) {
      ctx.set(function (st) {
        st.quiz.pick = i;
      });
    }
    function check() {
      var q = S.quiz;
      if (!q || q.done || q.checked || q.pick == null) return;
      var n = words(q.id).quiz.length;
      var ok = q.pick === ANSWERS[q.id][q.at];
      ctx.set(function (st) {
        st.quiz.checked = true;
        st.quiz.right.push(ok);
        var x = st.lessons[q.id];
        if (x.s !== 'done') x.pct = Math.max(x.pct, Math.min(95, 60 + Math.round((35 * (q.at + 1)) / n)));
      });
      later('tl-next');
    }
    function next() {
      var q = S.quiz;
      if (!q || q.done || !q.checked) return;
      var n = words(q.id).quiz.length;
      if (q.at + 1 < n) {
        ctx.set(function (st) {
          st.quiz.at += 1;
          st.quiz.pick = null;
          st.quiz.checked = false;
        });
        later('opt-0');
        return;
      }
      var r = q.right.filter(Boolean).length;
      var pass = r / n >= PASS;
      ctx.set(function (st) {
        st.quiz.done = true;
        st.lessons[q.id].last = [r, n];
        if (pass) finish(st, q.id, r, n);
      });
      later(pass ? 'tl-go-next' : 'tl-retry');
    }
    // An overlay that opens takes the focus with later() (the redraw would put it back on the key that opened it).
    // The glossary popover opens beside its term: measured on the screen (the tablet is drawn zoomed out).
    function openTerm(term, btn, k) {
      var pos = { top: 140, inset: 24, width: 300 };
      var scr = btn.closest ? btn.closest('.tb-screen') : null;
      if (scr && scr.offsetWidth) {
        var a = btn.getBoundingClientRect();
        var b = scr.getBoundingClientRect();
        var z = b.width / scr.offsetWidth || 1;
        var sw = scr.offsetWidth;
        var sh = scr.offsetHeight;
        pos.width = Math.min(300, sw - 24);
        var from = (en ? a.left - b.left : b.right - a.right) / z - 12;
        pos.inset = Math.round(Math.max(12, Math.min(sw - pos.width - 12, from)));
        var top = (a.bottom - b.top) / z + 8;
        if (top > sh - 230) top = Math.max(60, (a.top - b.top) / z - 200);
        pos.top = Math.round(top);
      }
      ctx.set({ pop: { term: term, k: k, top: pos.top, inset: pos.inset, width: pos.width } });
      later('tl-pop-close');
    }
    function noteOf(id) {
      var n = S.notes[id];
      if (!n) return '';
      return n.sample ? T.sampleNote : n.text;
    }
    function writeNote(id) {
      ctx.set({ sheet: { id: id, text: noteOf(id) }, pop: null, keys: false });
      later('tl-note-text');
    }
    function saveNote() {
      var sh = S.sheet;
      if (!sh) return;
      var text = String(sh.text || '').trim();
      var had = !!S.notes[sh.id];
      ctx.set(function (st) {
        if (text) st.notes[sh.id] = { text: text };
        else delete st.notes[sh.id];
        st.sheet = null;
      });
      if (text || had) toast(text ? T.noteSaved : T.noteRemoved);
      later('tl-note');
    }

    /* ---- small parts ---- */
    function bar(p, label) {
      var b = el('div', 'tl-bar');
      b.setAttribute('role', 'progressbar');
      b.setAttribute('aria-valuemin', '0');
      b.setAttribute('aria-valuemax', '100');
      b.setAttribute('aria-valuenow', String(Math.round(p)));
      b.setAttribute('aria-valuetext', pct(p));
      if (label) b.setAttribute('aria-label', label);
      var f = el('span', 'tl-bar-fill');
      f.style.inlineSize = Math.max(0, Math.min(100, p)) + '%';
      b.appendChild(f);
      return b;
    }
    function statusText(id) {
      var x = S.lessons[id];
      if (x.s === 'done')
        return x.r != null ? T.st.done + ' · ' + fill(T.scoreOf, { r: N(x.r), n: N(x.n) }) : T.st.done;
      if (x.s === 'doing') return fill(T.st.doing, { p: pct(x.pct) });
      if (x.s === 'open') return T.st.open;
      if (x.s === 'locked') return T.st.locked;
      return fill(T.st.soon, { day: on(x.day) });
    }
    // The mark at the start of a lesson's row (its state is also said in words, in the row).
    function mark(id) {
      var x = S.lessons[id];
      if (x.s === 'doing') return ring(x.pct, 'tl-mark tl-mark--doing');
      var m = el('span', 'tl-mark tl-mark--' + x.s);
      m.setAttribute('aria-hidden', 'true');
      if (x.s === 'done') m.appendChild(tk.glyph('check'));
      else if (x.s === 'open') m.textContent = N(lessonsOf(courseOf(id)).indexOf(id) + 1);
      else m.appendChild(glyph('lock'));
      return m;
    }
    function lessonRow(id, withCourse) {
      var w = words(id);
      var meta = el('span', 'tl-row-meta');
      if (S.saved[id]) {
        var star = el('span', 'tl-row-star');
        star.appendChild(tk.glyph('star'));
        meta.appendChild(star);
        meta.appendChild(el('span', 'tl-sr', T.saved));
      }
      meta.appendChild(document.createTextNode(minsText(MINS[id])));
      return {
        k: 'row-' + id,
        title: w.title,
        lead: mark(id),
        meta: meta,
        sub: (withCourse ? T.courses[courseOf(id).id].name + ' · ' : '') + statusText(id),
        selected: id === S.sel,
        run: function () {
          open(id);
        }
      };
    }
    function sideKey(lead) {
      return S.side
        ? lead || []
        : [
            tk.sideKey(false, function () {
              ctx.set({ side: true });
              later('side-' + (S.view === 'course' ? 'c-' + S.course : S.view));
            })
          ].concat(lead || []);
    }

    /* ---- the sidebar ---- */
    var weekSum = S.week.reduce(function (a, m) {
      return a + (m || 0);
    }, 0);
    var foot = el('div', 'tl-side-foot');
    var fl = el('p', 'tl-side-line');
    fl.appendChild(glyph('flame'));
    fl.appendChild(el('span', null, fill(T.streak, { n: N(6) })));
    foot.appendChild(fl);
    var fw = el('p', 'tl-side-line');
    fw.appendChild(tk.glyph('clock'));
    fw.appendChild(el('span', null, fill(T.weekMins, { m: minsText(weekSum) })));
    foot.appendChild(fw);
    foot.appendChild(bar((100 * weekSum) / GOAL.week, fill(T.weekGoal, { m: minsText(GOAL.week) })));
    foot.appendChild(el('p', 'tl-side-goal', fill(T.weekGoal, { m: minsText(GOAL.week) })));

    var nSaved = savedIds().length;
    var side = tk.sidebar({
      title: T.app,
      label: T.nav,
      k: 'tl-side',
      active: S.view === 'course' ? 'c-' + S.course : S.view,
      groups: [
        {
          items: [
            { id: 'today', label: T.today, icon: 'calendar' },
            {
              id: 'saved',
              label: T.saved,
              icon: 'star',
              badge: nSaved ? { text: N(nSaved), label: fill(T.savedCount, { n: N(nSaved) }) } : null
            },
            { id: 'progress', label: T.progress, icon: 'chart' }
          ]
        },
        {
          title: T.myCourses,
          items: COURSES.map(function (c) {
            var p = stats(c).pct;
            return {
              id: 'c-' + c.id,
              label: T.courses[c.id].name,
              icon: c.icon === 'people' ? 'people' : glyph(c.icon),
              badge: { text: pct(p), label: fill(T.pctDone, { p: pct(p) }) }
            };
          })
        }
      ],
      onPick: function (id) {
        if (id === 'today' || id === 'progress') {
          ctx.set({ view: id, show: 'detail', pop: null });
          return;
        }
        if (id === 'saved') {
          var list = savedIds();
          ctx.set({ view: 'saved', show: 'list', pop: null, sel: S.saved[S.sel] || !list.length ? S.sel : list[0] });
          return;
        }
        var c = courseById(id.slice(2));
        var ids = lessonsOf(c);
        var first =
          ids.filter(function (x) {
            return S.lessons[x].s === 'doing';
          })[0] ||
          ids.filter(function (x) {
            return S.lessons[x].s === 'open';
          })[0] ||
          ids[0];
        ctx.set({
          view: 'course',
          course: c.id,
          sel: first,
          show: 'list',
          pop: null,
          quiz: S.quiz && S.quiz.id === first ? S.quiz : null
        });
      },
      onClose: function () {
        ctx.set({ side: false });
        later('tb-side-key');
      },
      foot: foot
    });

    /* ---- the list: the course's lessons, or the saved ones ---- */
    var listPane = null;
    if (S.view === 'course' || S.view === 'saved') {
      var listBody = [];
      var listTitle;
      var listSub;
      if (S.view === 'course') {
        var c = courseById(S.course);
        var cs = stats(c);
        listTitle = T.courses[c.id].name;
        listSub = fill(T.with, { name: T.courses[c.id].teacher });
        var head = el('div', 'tl-course');
        head.appendChild(bar(cs.pct, T.courseProgress));
        var line = el('p', 'tl-course-line');
        line.appendChild(el('span', null, fill(T.courseOf, { done: N(cs.done), all: N(cs.all) })));
        line.appendChild(el('strong', null, pct(cs.pct)));
        head.appendChild(line);
        listBody.push(head);
        var items = [];
        c.units.forEach(function (u, ui) {
          items.push(el('h3', 'tl-unit', fill(T.unit, { n: N(ui + 1) }) + ' · ' + T.units[u[0]]));
          u[1].forEach(function (id) {
            items.push(lessonRow(id, false));
          });
        });
        listBody.push(tk.rows(items, { label: T.lessonList, className: 'tl-rows' }));
      } else {
        var ids = savedIds();
        listTitle = T.saved;
        listSub = ids.length ? fill(T.savedCount, { n: N(ids.length) }) : null;
        if (ids.length)
          listBody.push(
            tk.rows(
              ids.map(function (id) {
                return lessonRow(id, true);
              }),
              { label: T.saved, className: 'tl-rows' }
            )
          );
        else {
          var empty = el('div', 'tl-empty');
          var es = el('span', 'tl-empty-icon');
          es.appendChild(tk.glyph('star'));
          empty.appendChild(es);
          empty.appendChild(el('p', 'tl-empty-title', T.savedNone));
          empty.appendChild(el('p', 'tl-empty-hint', T.savedHint));
          listBody.push(empty);
        }
      }
      listPane = tk.pane({
        title: listTitle,
        sub: listSub,
        large: true,
        k: 'tl-list-' + S.view + '-' + S.course,
        label: T.lessonList,
        lead: sideKey(),
        body: listBody
      });
    }

    /* ---- the lesson ---- */
    function termText(text, terms) {
      var p = el('p');
      String(text)
        .split(/\[\[(.+?)\]\]/)
        .forEach(function (part, i) {
          if (i % 2 === 0) {
            if (part) p.appendChild(document.createTextNode(part));
            return;
          }
          var k = 'term-' + part;
          var b = el('button', 'tl-term', part);
          b.type = 'button';
          b.setAttribute('data-k', k);
          b.setAttribute('aria-haspopup', 'dialog');
          b.setAttribute('aria-expanded', String(!!(S.pop && S.pop.term === part)));
          b.title = T.glossary;
          b.addEventListener('click', function () {
            if (terms && terms[part]) openTerm(part, b, k);
          });
          p.appendChild(b);
        });
      return p;
    }
    function pointsBox(list, title) {
      var box = el('aside', 'tl-points');
      box.setAttribute('aria-label', title);
      box.appendChild(el('h4', 'tl-box-title', title));
      var ul = el('ul');
      list.forEach(function (t) {
        var li = el('li');
        li.appendChild(tk.glyph('check'));
        li.appendChild(el('span', null, t));
        ul.appendChild(li);
      });
      box.appendChild(ul);
      return box;
    }
    function lockedBody(id) {
      var x = S.lessons[id];
      var w = words(id);
      var box = el('div', 'tl-locked');
      var ic = el('span', 'tl-locked-icon');
      ic.appendChild(glyph('lock'));
      box.appendChild(ic);
      box.appendChild(el('h3', 'tl-locked-title', w.title));
      var prev = before(id);
      box.appendChild(
        el(
          'p',
          'tl-locked-why',
          x.s === 'locked' && prev
            ? fill(T.lockedSeq, { t: words(prev).title })
            : fill(T.lockedSoon, { day: on(x.day) })
        )
      );
      if (w.about || w.intro) box.appendChild(el('p', 'tl-locked-about', w.about || w.intro));
      if (x.s === 'locked' && prev) {
        var go = tk.action({
          label: fill(T.goTo, { t: words(prev).title }),
          text: true,
          k: 'tl-go-prev',
          run: function () {
            open(prev);
          }
        });
        go.classList.add('tl-outline');
        box.appendChild(go);
      }
      return box;
    }
    function quizCard(id) {
      var w = words(id);
      var Q = w.quiz;
      var x = S.lessons[id];
      var q = S.quiz && S.quiz.id === id ? S.quiz : null;
      var sec = el('section', 'tl-quiz');
      sec.setAttribute('aria-labelledby', 'tl-quiz-title');
      var head = el('div', 'tl-quiz-head');
      var h = el('h4', 'tl-quiz-title', T.quiz);
      h.id = 'tl-quiz-title';
      head.appendChild(h);
      sec.appendChild(head);

      if (!q) {
        sec.appendChild(el('p', 'tl-quiz-about', fill(T.quizAbout, { n: N(Q.length), m: minsText(Q.length) })));
        sec.appendChild(el('p', 'tl-quiz-rule', fill(T.passRule, { p: pct(PASS * 100) })));
        if (x.last) sec.appendChild(el('p', 'tl-quiz-last', fill(T.lastScore, { r: N(x.last[0]), n: N(x.last[1]) })));
        var go = ctx.button(x.last || x.r != null ? T.retake : T.startQuiz);
        go.setAttribute('data-k', 'tl-start');
        go.classList.add('tl-main');
        go.addEventListener('click', function () {
          startQuiz(id);
        });
        sec.appendChild(go);
        return sec;
      }

      if (!q.done) {
        var item = Q[q.at];
        var right = ANSWERS[id][q.at];
        var count = el('div', 'tl-qcount');
        count.appendChild(el('span', null, fill(T.question, { i: N(q.at + 1), n: N(Q.length) })));
        var steps = el('ol', 'tl-steps');
        steps.setAttribute('aria-hidden', 'true');
        Q.forEach(function (z, i) {
          steps.appendChild(el('li', i < q.at || (i === q.at && q.checked) ? 'is-done' : i === q.at ? 'is-now' : null));
        });
        count.appendChild(steps);
        head.appendChild(count);
        var qt = el('p', 'tl-q', item.q);
        qt.id = 'tl-q-text';
        sec.appendChild(qt);
        var group = el('div', 'tl-opts');
        group.setAttribute('role', 'radiogroup');
        group.setAttribute('aria-labelledby', 'tl-q-text');
        if (q.checked) group.setAttribute('data-locked', 'true');
        item.o.forEach(function (text, i) {
          var lab = el(
            'label',
            'hw-radio tl-opt' +
              (q.pick === i ? ' tl-opt--on' : '') +
              (q.checked && i === right ? ' tl-opt--right' : q.checked && i === q.pick ? ' tl-opt--wrong' : '')
          );
          var input = el('input');
          input.type = 'radio';
          input.name = 'tl-answer';
          input.value = String(i);
          input.setAttribute('data-k', 'opt-' + i);
          input.checked = q.pick === i;
          if (q.checked) input.disabled = true;
          input.addEventListener('change', function () {
            if (input.checked) pick(i);
          });
          lab.appendChild(input);
          var key = el('span', 'tl-opt-key', N(i + 1));
          key.setAttribute('aria-hidden', 'true');
          lab.appendChild(key);
          lab.appendChild(el('span', 'tl-opt-text', text));
          if (q.checked && (i === right || i === q.pick)) {
            var tag = el('span', 'tl-opt-tag');
            tag.appendChild(i === right ? tk.glyph('check') : glyph('x'));
            tag.appendChild(el('span', null, i === right ? T.rightAnswer : T.yourAnswer));
            lab.appendChild(tag);
          }
          group.appendChild(lab);
        });
        sec.appendChild(group);
        var live = el('div', 'tl-live');
        live.setAttribute('role', 'status');
        if (q.checked) {
          var ok = q.right[q.at];
          var fb = ctx.alert(ok ? 'success' : 'danger', ok ? T.right : T.wrong, item.why, { role: 'none' });
          fb.classList.add('tl-feedback');
          live.appendChild(fb);
        }
        sec.appendChild(live);
        var acts = el('div', 'tl-qactions');
        var last = q.at + 1 === Q.length;
        var main = ctx.button(q.checked ? (last ? T.seeResult : T.next) : T.check);
        main.setAttribute('data-k', q.checked ? 'tl-next' : 'tl-check');
        main.classList.add('tl-main');
        if (!q.checked && q.pick == null) main.disabled = true;
        main.addEventListener('click', function () {
          if (S.quiz && S.quiz.checked) next();
          else check();
        });
        acts.appendChild(main);
        if (!q.checked) acts.appendChild(el('p', 'tl-hint', dg(T.pickHint)));
        sec.appendChild(acts);
        return sec;
      }

      // The result.
      var r = q.right.filter(Boolean).length;
      var n = Q.length;
      var pass = r / n >= PASS;
      var res = el('div', 'tl-result');
      res.setAttribute('role', 'status');
      var big = ring((100 * r) / n, 'tl-ring--big');
      big.appendChild(el('span', 'tl-ring-num', pct((100 * r) / n)));
      res.appendChild(big);
      var says = el('div', 'tl-result-says');
      says.appendChild(el('p', 'tl-result-kicker', T.result + ': ' + fill(T.resultOf, { r: N(r), n: N(n) })));
      says.appendChild(el('p', 'tl-result-title', pass ? T.passTitle : T.failTitle));
      says.appendChild(el('p', 'tl-result-body', pass ? T.passBody : T.failBody));
      res.appendChild(says);
      sec.appendChild(res);
      var review = el('ol', 'tl-review');
      Q.forEach(function (z, i) {
        var good = q.right[i];
        var li = el('li', good ? 'is-right' : 'is-wrong');
        li.appendChild(good ? tk.glyph('check') : glyph('x'));
        li.appendChild(el('span', 'tl-sr', good ? T.right + ': ' : T.wrong + ': '));
        li.appendChild(el('span', null, z.q));
        review.appendChild(li);
      });
      sec.appendChild(review);
      var row = el('div', 'tl-qactions');
      var retry = tk.action({
        label: pass ? T.retake : T.retry,
        text: true,
        k: 'tl-retry',
        run: function () {
          startQuiz(id);
        }
      });
      retry.classList.add('tl-outline');
      if (pass) {
        var nx = after(id);
        var nxs = nx ? S.lessons[nx] : null;
        var go2;
        if (nx && nxs.s !== 'soon') {
          go2 = ctx.button(T.nextLesson);
          go2.addEventListener('click', function () {
            open(nx);
          });
        } else {
          row.appendChild(el('p', 'tl-hint', nx ? fill(T.nextOpens, { day: on(nxs.day) }) : T.courseDone));
          go2 = ctx.button(T.backToday);
          go2.addEventListener('click', function () {
            ctx.set({ view: 'today', show: 'detail', quiz: null });
          });
        }
        go2.setAttribute('data-k', 'tl-go-next');
        go2.classList.add('tl-main');
        row.insertBefore(go2, row.firstChild);
        row.appendChild(retry);
      } else {
        var again = ctx.button(T.retry);
        again.setAttribute('data-k', 'tl-retry');
        again.classList.add('tl-main');
        again.addEventListener('click', function () {
          startQuiz(id);
        });
        row.appendChild(again);
      }
      sec.appendChild(row);
      return sec;
    }
    function lessonBody(id) {
      var x = S.lessons[id];
      var w = words(id);
      var c = courseOf(id);
      var all = lessonsOf(c);
      var ui = 0;
      c.units.forEach(function (u, i) {
        if (u[1].indexOf(id) !== -1) ui = i;
      });
      if (x.s === 'locked' || x.s === 'soon') return lockedBody(id);
      var art = el('article', 'tl-lesson');
      art.setAttribute('aria-labelledby', 'tl-title');
      art.appendChild(
        el(
          'p',
          'tl-kicker',
          T.courses[c.id].name + ' · ' + fill(T.unit, { n: N(ui + 1) }) + ': ' + T.units[c.units[ui][0]]
        )
      );
      var h = el('h3', 'tl-title', w.title);
      h.id = 'tl-title';
      art.appendChild(h);
      var meta = el('p', 'tl-meta');
      meta.appendChild(el('span', null, minsText(MINS[id])));
      meta.appendChild(el('span', null, fill(T.lessonOf, { i: N(all.indexOf(id) + 1), n: N(all.length) })));
      var chip = el('span', 'tl-chip tl-chip--' + x.s);
      if (x.s === 'done') chip.appendChild(tk.glyph('check'));
      chip.appendChild(el('span', null, statusText(id)));
      meta.appendChild(chip);
      art.appendChild(meta);

      if (w.sections) {
        art.appendChild(el('p', 'tl-intro', w.intro));
        var text = el('div', 'tl-text');
        w.sections.forEach(function (s) {
          text.appendChild(el('h4', 'tl-h', s.h));
          s.p.forEach(function (p) {
            text.appendChild(termText(p, w.terms));
          });
        });
        art.appendChild(text);
        art.appendChild(pointsBox(w.points, T.keyPoints));
      } else {
        art.appendChild(el('h4', 'tl-h', T.summary));
        art.appendChild(el('p', 'tl-intro', w.about));
        if (w.points) art.appendChild(pointsBox(w.points, T.keyPoints));
      }

      var note = noteOf(id);
      if (note) {
        var nb = el('aside', 'tl-note');
        nb.setAttribute('aria-label', T.myNote);
        var nh = el('div', 'tl-note-head');
        nh.appendChild(el('h4', 'tl-box-title', T.myNote));
        nh.appendChild(
          tk.action({
            label: T.editNote,
            text: true,
            k: 'tl-note-edit',
            run: function () {
              writeNote(id);
            }
          })
        );
        nb.appendChild(nh);
        nb.appendChild(el('p', 'tl-note-text', note));
        art.appendChild(nb);
      }

      var doneRow = el('div', 'tl-done-row');
      if (x.s === 'done') {
        var fin = el('p', 'tl-finished');
        fin.appendChild(tk.glyph('check'));
        fin.appendChild(
          el('span', null, x.r != null ? T.finished + ' · ' + fill(T.scoreOf, { r: N(x.r), n: N(x.n) }) : T.finished)
        );
        doneRow.appendChild(fin);
      } else {
        var md = tk.action({
          label: T.markDone,
          text: true,
          k: 'tl-mark',
          run: function () {
            markDone(id);
          }
        });
        md.classList.add('tl-outline');
        doneRow.appendChild(md);
      }
      art.appendChild(doneRow);
      if (w.quiz) art.appendChild(quizCard(id));
      return [art];
    }

    /* ---- Today and My progress (two columns) ---- */
    function continueId() {
      var all = COURSES.reduce(function (a, c) {
        return a.concat(lessonsOf(c));
      }, []);
      if (S.lessons[S.sel] && S.lessons[S.sel].s === 'doing') return S.sel;
      return (
        all.filter(function (id) {
          return S.lessons[id].s === 'doing';
        })[0] ||
        all.filter(function (id) {
          return S.lessons[id].s === 'open';
        })[0] ||
        null
      );
    }
    function todayBody() {
      var page = el('div', 'tl-page');
      page.appendChild(el('p', 'tl-hello', T.greeting));
      var cards = el('div', 'tl-cards');
      // The daily goal.
      var mins = S.week[TODAY] || 0;
      var goal = el('section', 'tl-card tl-goal');
      goal.setAttribute('aria-labelledby', 'tl-goal-title');
      var gr = ring((100 * mins) / GOAL.day, 'tl-ring--goal');
      gr.appendChild(el('span', 'tl-ring-num', N(mins)));
      goal.appendChild(gr);
      var gs = el('div', 'tl-goal-says');
      var gt = el('h4', 'tl-card-title', T.todayGoal);
      gt.id = 'tl-goal-title';
      gs.appendChild(gt);
      gs.appendChild(el('p', 'tl-strong', fill(T.goalOf, { n: N(mins), g: N(GOAL.day) })));
      gs.appendChild(
        el('p', 'tl-muted', mins >= GOAL.day ? T.goalMet : fill(T.goalLeft, { m: minsText(GOAL.day - mins) }))
      );
      var st = el('p', 'tl-side-line');
      st.appendChild(glyph('flame'));
      st.appendChild(el('span', null, fill(T.streak, { n: N(6) })));
      gs.appendChild(st);
      goal.appendChild(gs);
      cards.appendChild(goal);
      // Where the learner left off: the identity's button.
      var cid = continueId();
      var cont = el('section', 'tl-card');
      cont.setAttribute('aria-labelledby', 'tl-cont-title');
      var ct = el('h4', 'tl-card-title', T.continueTitle);
      ct.id = 'tl-cont-title';
      cont.appendChild(ct);
      if (cid) {
        cont.appendChild(el('p', 'tl-muted', T.courses[courseOf(cid).id].name));
        cont.appendChild(el('p', 'tl-strong tl-big', words(cid).title));
        var cx = S.lessons[cid];
        cont.appendChild(bar(cx.s === 'doing' ? cx.pct : 0, words(cid).title));
        cont.appendChild(el('p', 'tl-muted', statusText(cid) + ' · ' + minsText(MINS[cid])));
        var go = ctx.button(T.continue);
        go.setAttribute('data-k', 'tl-continue');
        go.classList.add('tl-main');
        go.addEventListener('click', function () {
          open(cid);
        });
        cont.appendChild(go);
      } else cont.appendChild(el('p', 'tl-muted', T.allDone));
      cards.appendChild(cont);
      page.appendChild(cards);
      // The week.
      var wk = el('section', 'tl-block');
      wk.setAttribute('aria-labelledby', 'tl-week-title');
      var wt = el('h4', 'tl-block-title', T.weekTitle);
      wt.id = 'tl-week-title';
      wk.appendChild(wt);
      var days = el('ol', 'tl-week');
      S.week.forEach(function (m, i) {
        var li = el('li', 'tl-day' + (i === TODAY ? ' is-today' : '') + (m ? ' is-done' : ''));
        var d = el('span', 'tl-day-name', T.days[i]);
        d.setAttribute('aria-hidden', 'true');
        li.appendChild(d);
        var dot = el('span', 'tl-day-dot');
        dot.setAttribute('aria-hidden', 'true');
        if (m) dot.appendChild(tk.glyph('check'));
        li.appendChild(dot);
        li.appendChild(
          el('span', 'tl-sr', T.daysFull[i] + ': ' + (m ? fill(T.dayDone, { m: minsText(m) }) : T.dayNone))
        );
        days.appendChild(li);
      });
      wk.appendChild(days);
      page.appendChild(wk);
      // What comes next in each course.
      var ups = [];
      COURSES.forEach(function (c) {
        var id = lessonsOf(c).filter(function (x) {
          var s = S.lessons[x].s;
          return s === 'doing' || s === 'open' || s === 'soon';
        })[0];
        if (!id) return;
        var row = lessonRow(id, true);
        row.k = 'up-' + id;
        row.selected = false;
        ups.push(row);
      });
      if (ups.length) {
        var up = el('section', 'tl-block');
        up.setAttribute('aria-labelledby', 'tl-up-title');
        var ut = el('h4', 'tl-block-title', T.upNext);
        ut.id = 'tl-up-title';
        up.appendChild(ut);
        up.appendChild(tk.rows(ups, { label: T.upNext, className: 'tl-rows tl-rows--card' }));
        page.appendChild(up);
      }
      return [page];
    }
    function progressBody() {
      var page = el('div', 'tl-page');
      var done = 0;
      var scores = [];
      COURSES.forEach(function (c) {
        lessonsOf(c).forEach(function (id) {
          var x = S.lessons[id];
          if (x.s === 'done') done++;
          if (x.r != null) scores.push(x.r / x.n);
        });
      });
      var avg = scores.length
        ? (100 *
            scores.reduce(function (a, b) {
              return a + b;
            }, 0)) /
          scores.length
        : 0;
      var weekNow = S.week.reduce(function (a, m) {
        return a + (m || 0);
      }, 0);
      var kpis = el('div', 'tl-kpis');
      kpis.appendChild(ctx.kpi(T.kpiLessons, N(done), null, { icon: 'check' }));
      kpis.appendChild(ctx.kpi(T.kpiScore, pct(avg), null, { icon: 'star' }));
      kpis.appendChild(
        ctx.kpi(T.kpiMinutes, N(weekNow), null, {
          icon: 'clock',
          target: weekNow / GOAL.week,
          targetLabel: fill(T.weekGoal, { m: minsText(GOAL.week) })
        })
      );
      page.appendChild(kpis);
      var by = el('section', 'tl-block');
      by.setAttribute('aria-labelledby', 'tl-by-title');
      var bt = el('h4', 'tl-block-title', T.byCourse);
      bt.id = 'tl-by-title';
      by.appendChild(bt);
      var ul = el('ul', 'tl-by');
      COURSES.forEach(function (c) {
        var s = stats(c);
        var li = el('li', 'tl-card tl-by-item');
        var top = el('div', 'tl-by-top');
        top.appendChild(el('strong', null, T.courses[c.id].name));
        top.appendChild(el('span', 'tl-num', pct(s.pct)));
        li.appendChild(top);
        li.appendChild(bar(s.pct, T.courses[c.id].name));
        li.appendChild(el('p', 'tl-muted', fill(T.courseOf, { done: N(s.done), all: N(s.all) })));
        ul.appendChild(li);
      });
      by.appendChild(ul);
      page.appendChild(by);
      var per = el('section', 'tl-block');
      per.setAttribute('aria-labelledby', 'tl-per-title');
      var pt = el('h4', 'tl-block-title', T.perDay);
      pt.id = 'tl-per-title';
      per.appendChild(pt);
      var chart = el('ol', 'tl-cols');
      var top = Math.max.apply(
        null,
        S.week.map(function (m) {
          return m || 0;
        })
      );
      S.week.forEach(function (m, i) {
        var li = el('li', 'tl-col' + (i === TODAY ? ' is-today' : ''));
        var v = el('span', 'tl-col-value', m == null ? '—' : N(m));
        v.setAttribute('aria-hidden', 'true');
        li.appendChild(v);
        var track = el('span', 'tl-col-track');
        track.setAttribute('aria-hidden', 'true');
        var f = el('span', 'tl-col-fill' + (m == null ? ' is-empty' : ''));
        f.style.blockSize = (m ? Math.max(6, (100 * m) / (top || 1)) : 6) + '%';
        track.appendChild(f);
        li.appendChild(track);
        var d = el('span', 'tl-day-name', T.days[i]);
        d.setAttribute('aria-hidden', 'true');
        li.appendChild(d);
        li.appendChild(el('span', 'tl-sr', T.daysFull[i] + ': ' + (m ? minsText(m) : T.dayNone)));
        chart.appendChild(li);
      });
      per.appendChild(chart);
      page.appendChild(per);
      return [page];
    }

    /* ---- the detail column ---- */
    var two = S.view === 'today' || S.view === 'progress';
    var detailPane;
    var lesson = !two && S.sel && S.lessons[S.sel] ? S.sel : null;
    var keysAction = {
      label: T.keys,
      icon: 'keyboard',
      k: 'tl-keys',
      keys: mod + ' /',
      run: function () {
        ctx.set({ keys: true, pop: null });
        later('tl-keys-panel-close');
      }
    };
    if (two) {
      detailPane = tk.pane({
        title: S.view === 'today' ? T.today : T.progress,
        sub: S.view === 'today' ? dg(T.date) : null,
        large: true,
        k: 'tl-' + S.view,
        label: S.view === 'today' ? T.today : T.progress,
        lead: sideKey(),
        actions: [keysAction],
        body: S.view === 'today' ? todayBody() : progressBody()
      });
    } else {
      var list = navList();
      var at = list.indexOf(lesson);
      var open2 = lesson && S.lessons[lesson].s !== 'locked' && S.lessons[lesson].s !== 'soon';
      var pickBox = el('div', 'tl-pick');
      pickBox.appendChild(el('p', null, T.pick));
      detailPane = tk.pane({
        k: 'tl-detail-' + (lesson || 'none'),
        label: T.lesson,
        back: {
          label: S.view === 'saved' ? T.saved : T.courses[S.course].name,
          k: 'tl-back',
          run: function () {
            ctx.set({ show: 'list' });
            later('row-' + S.sel);
          }
        },
        actions: [
          {
            label: T.prevLesson,
            icon: glyph('prev'),
            k: 'tl-prev',
            keys: mod + (en ? ' ←' : ' →'),
            disabled: !lesson || at <= 0,
            run: function () {
              step(-1);
            }
          },
          {
            label: T.nextLesson,
            icon: glyph('next'),
            k: 'tl-next-lesson',
            keys: mod + (en ? ' →' : ' ←'),
            disabled: !lesson || at === -1 || at >= list.length - 1,
            run: function () {
              step(1);
            }
          },
          {
            label: lesson && S.saved[lesson] ? T.unsave : T.save,
            icon: 'star',
            k: 'tl-save',
            keys: mod + ' S',
            pressed: !!(lesson && S.saved[lesson]),
            disabled: !lesson,
            run: function () {
              toggleSave(lesson);
            }
          },
          {
            label: T.note,
            icon: 'note',
            k: 'tl-note',
            disabled: !open2,
            run: function () {
              writeNote(lesson);
            }
          },
          keysAction
        ],
        body: lesson ? lessonBody(lesson) : [pickBox]
      });
    }

    var screen = (drawn = tk.screen({
      side: side,
      sideOpen: S.side,
      list: listPane,
      detail: detailPane,
      show: two ? 'detail' : S.show,
      label: T.app
    }));

    /* ---- overlays ---- */
    if (S.pop && lesson && words(lesson).terms && words(lesson).terms[S.pop.term]) {
      var def = el('p', 'tl-def', dg(words(lesson).terms[S.pop.term]));
      var pf = el('div', 'tl-pop-foot');
      var closeKey = tk.action({
        label: T.close,
        text: true,
        k: 'tl-pop-close',
        run: function () {
          var k = S.pop.k;
          ctx.set({ pop: null });
          later(k);
        }
      });
      closeKey.setAttribute('data-autofocus', '');
      pf.appendChild(closeKey);
      tk.popover([def, pf], {
        title: S.pop.term,
        label: T.glossary + ': ' + S.pop.term,
        k: 'tl-term-pop',
        side: 'start',
        top: S.pop.top,
        inset: S.pop.inset,
        width: S.pop.width,
        onClose: function () {
          var k = S.pop.k;
          ctx.set({ pop: null });
          later(k);
        }
      }).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.sheet) {
      var sh = S.sheet;
      var form = el('div', 'tl-form');
      form.appendChild(el('p', 'tl-form-lesson', words(sh.id).title));
      var field = ctx.input('textarea', { label: T.noteLabel, value: sh.text, placeholder: T.noteHint });
      var area = field.querySelector('textarea');
      area.setAttribute('data-k', 'tl-note-text');
      area.setAttribute('data-autofocus', '');
      area.rows = 7;
      area.addEventListener('input', function () {
        ctx.keep({ sheet: Object.assign({}, S.sheet, { text: area.value }) });
      });
      form.appendChild(field);
      tk.sheet(form, {
        title: T.note,
        k: 'tl-note-sheet',
        done: T.noteSave,
        onDone: saveNote,
        onClose: function () {
          ctx.set({ sheet: null });
          later('tl-note');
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
            title: T.groups.lessons,
            items: [
              { label: K.next, keys: [mod, en ? '→' : '←'] },
              { label: K.prev, keys: [mod, en ? '←' : '→'] },
              { label: K.save, keys: [mod, 'S'] }
            ]
          },
          {
            title: T.groups.quiz,
            items: [
              { label: K.pick, keys: [N(1), N(2), N(3), N(4)] },
              { label: K.move, keys: ['↑', '↓'] },
              { label: K.check, keys: [mod, '↩'] }
            ]
          },
          {
            title: T.groups.general,
            items: [
              { label: K.keys, keys: [mod, '/'] },
              { label: K.close, keys: ['Esc'] }
            ]
          }
        ],
        {
          k: 'tl-keys-panel',
          onClose: function () {
            ctx.set({ keys: false });
            later('tl-keys');
          }
        }
      ).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.toast) {
      var t = ctx.alert('toast', S.toast.text);
      t.classList.add('tl-toast');
      if (S.undo) {
        var u = el('button', 'hw-toast-action', T.undo);
        u.type = 'button';
        u.setAttribute('data-k', 'tl-undo');
        u.addEventListener('click', undo);
        t.appendChild(u);
      }
      screen.appendChild(t);
    }

    // The keyboard: ⌘ shortcuts anywhere in the app (not while typing), 1 to 4 for the answers; Esc closes what is
    // open (the kit's boxes close themselves).
    screen.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.altKey) return;
      var tg = e.target || {};
      var typing = tg.tagName === 'TEXTAREA' || (tg.tagName === 'INPUT' && tg.type !== 'radio');
      var busy = S.sheet || S.keys || S.pop;
      var q = S.quiz && S.quiz.id === lesson && !S.quiz.done ? S.quiz : null;
      if (e.metaKey || e.ctrlKey) {
        var k = String(e.key).toLowerCase();
        if (k === '/') {
          e.preventDefault();
          var shut = S.keys;
          ctx.set({ keys: !shut, pop: null });
          later(shut ? 'tl-keys' : 'tl-keys-panel-close');
        } else if (k === 'enter') {
          e.preventDefault();
          if (S.sheet) saveNote();
          else if (q && !busy) {
            if (q.checked) next();
            else check();
          }
        } else if (!typing && !busy && (k === 'arrowright' || k === 'arrowleft') && lesson) {
          e.preventDefault();
          step((k === 'arrowleft') === en ? -1 : 1);
        } else if (!typing && !busy && k === 's' && lesson) {
          e.preventDefault();
          toggleSave(lesson);
        }
        return;
      }
      if (typing || busy || !q || q.checked) return;
      if (/^[1-4]$/.test(e.key)) {
        var i = Number(e.key) - 1;
        if (i >= words(lesson).quiz[q.at].o.length) return;
        e.preventDefault();
        pick(i);
        later('opt-' + i);
      }
    });

    return tk.frame({ screen: screen, label: T.app, date: dg(T.date) });
  }

  var CSS = [
    '.tl-sr { position: absolute; inline-size: 1px; block-size: 1px; margin: -1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }',
    '.tl-muted { font-size: 14px; color: var(--color-muted-text); }',
    '.tl-strong { font-weight: 700; }',
    '.tl-big { font: 700 20px/1.35 var(--font-heading); overflow-wrap: anywhere; }',
    '.tl-num { font-family: var(--font-numerals); }',
    // Rings and bars.
    '.tl-ring { position: relative; display: inline-grid; place-items: center; flex: none; color: var(--color-primary); }',
    '.tl-ring svg { inline-size: 100%; block-size: 100%; transform: rotate(-90deg); }',
    '.tl-ring-track { stroke: color-mix(in srgb, var(--color-on-surface) 12%, transparent); stroke-width: 4; }',
    '.tl-ring-value { stroke: currentColor; stroke-width: 4; stroke-linecap: round; }',
    '.tl-ring-num { position: absolute; inset: 0; display: grid; place-items: center; font: 700 20px/1 var(--font-numerals); color: var(--color-on-surface); }',
    '.tl-bar { block-size: 8px; border-radius: 4px; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); overflow: hidden; }',
    '.tl-bar-fill { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    // The kit's lists size their column to the longest label (a grid column's automatic minimum): here it is held
    // to the column's width, so a long course name ends in an ellipsis instead of pushing its badge out of view.
    '.tb-side-list, .tl-rows { grid-template-columns: minmax(0, 1fr); }',
    // The sidebar's foot.
    '.tl-side-foot { display: grid; gap: 8px; padding: 4px 8px 2px; }',
    '.tl-side-line { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; }',
    '.tl-side-line .tb-glyph { inline-size: 20px; block-size: 20px; color: var(--color-accent-text); }',
    '.tl-side-goal { font-size: 12px; color: var(--color-muted-text); }',
    // The list: the course's head, its units, the lessons' marks.
    '.tl-course { display: grid; gap: 8px; padding: 0 16px 8px; }',
    '.tl-course-line { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: var(--color-muted-text); }',
    '.tl-course-line strong { font-family: var(--font-numerals); color: var(--color-on-surface); }',
    '.tl-unit { padding: 14px 12px 4px; font: 600 13px/1.3 var(--font-heading); color: var(--color-muted-text); }',
    '.tl-mark { display: inline-grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: 50%; font: 600 12px/1 var(--font-numerals); }',
    '.tl-mark .tb-glyph { inline-size: 16px; block-size: 16px; }',
    '.tl-mark--done { background: var(--color-primary); color: var(--color-on-primary); }',
    '.tl-mark--open { box-sizing: border-box; border: 2px solid var(--color-border); color: var(--color-muted-text); }',
    '.tl-mark--locked, .tl-mark--soon { background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-muted-text); }',
    '.tb-row[aria-current] .tl-mark { color: inherit; }',
    '.tb-row[aria-current] .tl-mark--done { box-sizing: border-box; border: 2px solid currentColor; background: transparent; }',
    '.tb-row[aria-current] .tl-mark--open { border-color: currentColor; }',
    '.tb-row[aria-current] .tl-ring-track { stroke: color-mix(in srgb, currentColor 30%, transparent); }',
    '.tl-row-meta { display: inline-flex; align-items: center; gap: 4px; }',
    '.tl-row-star { display: inline-grid; color: var(--color-accent-text); }',
    '.tl-row-star .tb-glyph { inline-size: 14px; block-size: 14px; }',
    '.tb-row[aria-current] .tl-row-star { color: inherit; }',
    '.tl-rows--card { padding: 0; }',
    '.tl-empty, .tl-pick { display: grid; place-content: center; justify-items: center; gap: 6px; padding: 48px 24px; text-align: center; color: var(--color-muted-text); }',
    '.tl-pick { min-block-size: 100%; font-size: 18px; }',
    '.tl-empty-icon { color: var(--color-accent-text); }',
    '.tl-empty-title { font-weight: 600; color: var(--color-on-surface); }',
    '.tl-empty-hint { font-size: 14px; }',
    // The lesson.
    '.tl-lesson { max-inline-size: 720px; margin-inline: auto; padding: 4px 36px 56px; }',
    '.tl-kicker { font-size: 14px; font-weight: 600; color: var(--color-accent-text); overflow-wrap: anywhere; }',
    '.tl-title { margin-block: 6px 10px; font: 700 30px/1.25 var(--font-heading); overflow-wrap: anywhere; }',
    '.tl-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; font-size: 14px; color: var(--color-muted-text); }',
    '.tl-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-size: 13px; font-weight: 600; }',
    '.tl-chip--done { background: color-mix(in srgb, var(--color-success) 16%, transparent); color: var(--color-on-surface); }',
    '.tl-chip .tb-glyph { inline-size: 16px; block-size: 16px; }',
    '.tl-intro { margin-block: 22px 6px; font-size: 19px; line-height: 1.7; }',
    '.tl-h { margin-block: 26px 8px; font: 700 20px/1.35 var(--font-heading); }',
    '.tl-text p { margin-block-end: 10px; font-size: 17px; line-height: 1.8; }',
    '.tl-term { padding: 0 3px; border: 0; border-block-end: 2px dotted var(--color-primary); border-radius: 4px 4px 0 0; background: color-mix(in srgb, var(--color-primary) 10%, transparent); color: inherit; font: inherit; font-weight: 600; cursor: help; }',
    '.tl-term:hover, .tl-term[aria-expanded="true"] { background: color-mix(in srgb, var(--color-primary) 22%, transparent); }',
    '.tl-points, .tl-note { margin-block-start: 26px; padding: 18px 20px; border-radius: var(--radius-md, 10px); }',
    '.tl-points { background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 24%, transparent); }',
    '.tl-box-title { font: 700 16px/1.3 var(--font-heading); }',
    '.tl-points ul { display: grid; gap: 8px; margin-block-start: 10px; }',
    '.tl-points li { display: flex; align-items: flex-start; gap: 10px; line-height: 1.6; }',
    '.tl-points li .tb-glyph { flex: none; inline-size: 20px; block-size: 20px; margin-block-start: 2px; color: var(--color-accent-text); }',
    '.tl-note { border: 1px dashed var(--color-border); background: var(--color-surface); }',
    '.tl-note-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
    '.tl-note-text { margin-block-start: 6px; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.6; }',
    '.tl-done-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-block-start: 22px; }',
    '.tl-outline { block-size: auto; min-block-size: 40px; border: 1px solid var(--color-border); white-space: normal; text-align: center; }',
    '.tl-finished { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }',
    '.tl-finished .tb-glyph { color: var(--color-success); }',
    // The quiz.
    '.tl-quiz { margin-block-start: 28px; padding: 22px; border: 1px solid color-mix(in srgb, var(--color-border) 80%, transparent); border-radius: calc(var(--radius-md, 10px) + 6px); background: var(--color-surface); }',
    '.tl-quiz-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; }',
    '.tl-quiz-title { font: 700 20px/1.3 var(--font-heading); }',
    '.tl-quiz-about { margin-block-start: 6px; font-weight: 600; }',
    '.tl-quiz-rule, .tl-quiz-last { margin-block-start: 4px; font-size: 14px; color: var(--color-muted-text); }',
    '.tl-main { margin-block-start: 16px; }',
    '.tl-qactions .tl-main { margin-block-start: 0; }',
    '.tl-qcount { display: flex; align-items: center; gap: 10px; font: 600 14px/1.3 var(--font-numerals); color: var(--color-muted-text); }',
    '.tl-steps { display: flex; gap: 4px; }',
    '.tl-steps li { inline-size: 18px; block-size: 6px; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.tl-steps li.is-done { background: var(--color-primary); }',
    '.tl-steps li.is-now { background: color-mix(in srgb, var(--color-primary) 45%, transparent); }',
    '.tl-q { margin-block-start: 14px; font: 600 18px/1.55 var(--font-heading); overflow-wrap: anywhere; }',
    '.tl-opts { display: grid; gap: 10px; margin-block-start: 14px; }',
    '.tl-opt { display: flex; align-items: center; gap: 12px; inline-size: 100%; box-sizing: border-box; min-block-size: 52px; padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md, 10px); background: var(--color-background); color: var(--color-on-surface); cursor: pointer; }',
    '.tl-opt:hover { border-color: color-mix(in srgb, var(--color-primary) 60%, var(--color-border)); }',
    '.tl-opt > input { flex: none; margin: 0; }',
    '.tl-opt--on { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }',
    '.tl-opt--right { border-color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.tl-opt--wrong { border-color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, var(--color-background)); }',
    '.tl-opts[data-locked] .tl-opt { cursor: default; }',
    '.tl-opt-key { flex: none; display: inline-grid; place-items: center; inline-size: 26px; block-size: 26px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font: 600 13px/1 var(--font-numerals); color: var(--color-muted-text); }',
    '.tl-opt-text { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; font-size: 16px; line-height: 1.5; }',
    '.tl-opt-tag { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; }',
    '.tl-opt-tag .tb-glyph { inline-size: 18px; block-size: 18px; }',
    '.tl-opt--right .tl-opt-tag .tb-glyph { color: var(--color-success); }',
    '.tl-opt--wrong .tl-opt-tag .tb-glyph { color: var(--color-danger); }',
    '.tl-feedback { margin-block-start: 14px; }',
    '.tl-qactions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin-block-start: 16px; }',
    '.tl-hint { flex: 1 1 200px; min-inline-size: 0; font-size: 14px; color: var(--color-muted-text); }',
    '.tl-result { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 16px 22px; margin-block-start: 14px; }',
    '.tl-ring--big { inline-size: 104px; block-size: 104px; }',
    '.tl-result-kicker { font: 600 14px/1.4 var(--font-numerals); color: var(--color-muted-text); }',
    '.tl-result-title { margin-block: 4px; font: 700 20px/1.35 var(--font-heading); }',
    '.tl-result-body { color: var(--color-muted-text); line-height: 1.6; }',
    '.tl-review { display: grid; gap: 8px; margin-block-start: 16px; padding: 14px 0 0; border-block-start: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.tl-review li { display: flex; align-items: flex-start; gap: 10px; font-size: 15px; line-height: 1.5; overflow-wrap: anywhere; }',
    '.tl-review .tb-glyph { flex: none; inline-size: 20px; block-size: 20px; }',
    '.tl-review .is-right .tb-glyph { color: var(--color-success); }',
    '.tl-review .is-wrong .tb-glyph { color: var(--color-danger); }',
    // Locked lessons.
    '.tl-locked { display: grid; justify-items: center; gap: 10px; max-inline-size: 460px; margin: 56px auto; padding: 0 24px; text-align: center; }',
    '.tl-locked-icon { display: grid; place-items: center; inline-size: 72px; block-size: 72px; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); color: var(--color-muted-text); }',
    '.tl-locked-icon .tb-glyph { inline-size: 34px; block-size: 34px; }',
    '.tl-locked-title { font: 700 24px/1.3 var(--font-heading); overflow-wrap: anywhere; }',
    '.tl-locked-why { font-weight: 600; }',
    '.tl-locked-about { color: var(--color-muted-text); line-height: 1.6; }',
    // Today and My progress.
    '.tl-page { display: grid; gap: 24px; max-inline-size: 860px; margin-inline: auto; padding: 4px 28px 48px; }',
    '.tl-hello { font: 700 24px/1.3 var(--font-heading); }',
    '.tl-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px; }',
    '.tl-card { display: grid; align-content: start; gap: 10px; min-inline-size: 0; padding: 20px; border: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); border-radius: calc(var(--radius-md, 10px) + 6px); background: var(--color-surface); }',
    '.tl-card .tl-main { justify-self: start; margin-block-start: 4px; }',
    '.tl-card-title { font: 600 14px/1.3 var(--font-heading); color: var(--color-muted-text); }',
    '.tl-goal { display: flex; align-items: center; gap: 18px; }',
    '.tl-goal-says { display: grid; gap: 4px; min-inline-size: 0; }',
    '.tl-ring--goal { inline-size: 92px; block-size: 92px; }',
    '.tl-block { display: grid; gap: 12px; }',
    '.tl-block-title { font: 700 18px/1.3 var(--font-heading); }',
    '.tl-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; text-align: center; }',
    '.tl-day { display: grid; justify-items: center; gap: 6px; }',
    '.tl-day-name { font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.tl-day-dot { display: grid; place-items: center; inline-size: 34px; block-size: 34px; box-sizing: border-box; border-radius: 50%; border: 2px dashed color-mix(in srgb, var(--color-border) 90%, transparent); }',
    '.tl-day.is-done .tl-day-dot { border: 0; background: var(--color-primary); color: var(--color-on-primary); }',
    '.tl-day-dot .tb-glyph { inline-size: 18px; block-size: 18px; }',
    '.tl-day.is-today .tl-day-name { color: var(--color-accent-text); }',
    '.tl-day.is-today .tl-day-dot { box-shadow: 0 0 0 2px var(--color-background), 0 0 0 4px var(--color-primary); }',
    '.tl-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 14px; }',
    '.tl-by { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 12px; }',
    '.tl-by-top { display: flex; justify-content: space-between; gap: 8px; }',
    '.tl-by-top strong { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tl-cols { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; padding: 16px; border: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); border-radius: calc(var(--radius-md, 10px) + 6px); background: var(--color-surface); }',
    '.tl-col { display: grid; grid-template-rows: auto 110px auto; justify-items: center; gap: 6px; }',
    '.tl-col-value { font: 600 13px/1 var(--font-numerals); color: var(--color-muted-text); }',
    '.tl-col-track { display: flex; align-items: flex-end; justify-content: center; inline-size: 100%; block-size: 100%; }',
    '.tl-col-fill { inline-size: min(28px, 70%); border-radius: 6px 6px 2px 2px; background: var(--color-primary); }',
    '.tl-col-fill.is-empty { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.tl-col.is-today .tl-day-name { color: var(--color-accent-text); }',
    // The glossary popover, the note sheet, the toast.
    '.tl-def { padding: 0 16px 6px; font-size: 15px; line-height: 1.65; }',
    '.tl-pop-foot { display: flex; justify-content: flex-end; padding: 0 8px; }',
    '.tl-form { display: grid; gap: 12px; }',
    '.tl-form-lesson { font-weight: 600; color: var(--color-muted-text); }',
    '.tl-form textarea { min-block-size: 170px; resize: vertical; }',
    '.tl-toast { position: absolute; z-index: 80; inset-block-end: calc(var(--dv-bottom) + 20px); inset-inline-start: 50%; translate: -50% 0; display: flex; align-items: center; gap: 14px; max-inline-size: calc(100% - 32px); }',
    '.scene[dir="rtl"] .tl-toast { translate: 50% 0; }',
    '@container dv-screen (max-width: 640px) { .tl-lesson { padding-inline: 18px; } .tl-title { font-size: 24px; } .tl-page { padding-inline: 16px; } .tl-quiz { padding: 16px; } .tl-result { grid-template-columns: minmax(0, 1fr); justify-items: start; } .tl-opt { flex-wrap: wrap; } .tl-day-dot { inline-size: 28px; block-size: 28px; } }'
  ].join('\n');

  H.scenes['tablet-lessons'] = {
    css: CSS, // the tablet kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'tablet'
  };
})(typeof self !== 'undefined' ? self : this);

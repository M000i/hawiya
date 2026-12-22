/*
 * Preview scene: a health and fitness app in an iPhone (owner's request, 2026-11-30: five examples per project type,
 * «the phone close to an iPhone in shape … an experience close to 100%»). Browser: window.Hawiya.scenes.fitness.
 *
 * «Pulse» (نبض), an iOS 26 app on the device kit (scenes/devices.js, through ctx.app.frame): large titles under glass round keys, the
 * floating glass tab bar, inset grouped lists, sheets with a grabber, iOS alerts, notification banners, switches,
 * segmented controls, steppers, and screens that push and pop with a back key. Every overlay lives in the phone.
 *   Today     the last seven days (a tap shows that day's numbers), three activity rings in SVG that fill to their
 *             values, steps, distance and calories with small charts, a coaching card (the identity's card and
 *             button), the heart rate read live from the watch (the line itself moves, a key pauses it), and the
 *             water of the day (a tap on a glass fills or empties it; the goal reached says so in a banner).
 *   Workouts  categories, the week's challenge, the workouts to start (a row pushes its goal screen, its key starts
 *             at once) and the recent ones (a row pushes its summary). The live session: a clock that ticks,
 *             distance, pace, heart rate, calories, the heart-rate zone, a goal bar, pause and resume, a lock for
 *             the keys, «End» after an alert, then the summary: the route drawn in SVG, the splits, the zones and a
 *             share sheet.
 *   Sleep     last night by stage (a key picks one out), the week's nights against the plan, bedtime and wake-up
 *             with steppers, wind-down and alarm switches.
 *   Trends    week / month and the metric change a bar chart whose bars tell their day; achievements (a sheet).
 *   Profile   daily goals with steppers inside their limits (the rings follow), distance units, data sharing
 *             switches, connected devices (connect; a pushed device screen: sync, disconnect after an alert), and
 *             signing out after an alert, then back in.
 * A ring that closes, the water goal, a workout's goal, saving, sharing and syncing say so in a banner.
 *
 * It follows the identity's app shell (add-ons batch 6, part C: ctx.app, scenes/app-kit.js): the iPhone as above by
 * default («آيفون أصلي», today's look), a Material 3 app on Android (the top app bar, the navigation bar and a
 * floating key that starts a workout, filter chips, bottom sheets, dialogs, snackbars, Material's switches and
 * segments), or the identity's own look in the iPhone (unified); its navigation, header, sheets (half, full, card),
 * lists, swipe (a recent workout's actions: again, share, by a swipe or «⋯»), refresh (Today and Workouts sync with
 * the watch when pulled down, or from their «Refresh» key) and haptics.
 *
 * The state, start(): Today, nothing pushed or open.
 *   tab     0 Today, 1 Workouts, 2 Sleep, 3 Trends, 4 Profile
 *   stack   screens pushed over the tab, the last on top: { to: 'workout', w } | { to: 'live' } |
 *           { to: 'summary', id, done } | { to: 'device', d }, each with `from` (the data-k the focus goes back to)
 *   sheet   null | { kind: 'badge', i } | { kind: 'share', id };  alert  null | { kind: 'end' | 'signout' | 'forget' }
 *   session null | { w, acc, since, locked, goal, amount, hit }: the workout under way (acc: the time before its
 *           last start, since: when it last started, 0 while paused), so it keeps time through redraws
 *   the rest is what the user did (day, water, goals, bed, wake, units, …) and fx: what the next drawing animates
 *   once (a push, a sheet rising, the rings filling), so a redraw for a new identity does not play it again.
 * The session's clock and the live heart line change their own nodes (no redraw) while they are on screen; the
 * review page (ctx.live false) draws the first state, still. Sample content in both preview languages, text-only
 * DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';
  var scrolls = {}; // data-scroll → where the user left it, for a screen that comes back
  var timers = { hr: 0, run: 0 }; // the live heart line and the session's clock
  var beats = null; // the heart line's last readings
  var ringsSeen = false; // the rings fill once when the app opens, then on a day or a tab

  var TEXT = {
    ar: {
      app: 'نبض',
      now: 'الآن',
      me: ['ريم الحربي', 'ر'],
      date: '{day} {n} نوفمبر',
      days: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
      short: ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'],
      rel: ['اليوم', 'أمس', 'الجمعة', 'الخميس'],
      ampm: ['ص', 'م'],
      hour: '{h} {p}',
      hm: '{h} س {m} د',
      m: '{m} د',
      comma: '، ',
      colon: ': ',
      units: ['كم', 'ميل'],
      tabs: ['اليوم', 'التمارين', 'النوم', 'التقدّم', 'حسابي'],
      back: 'رجوع',
      done: 'تم',
      close: 'إغلاق',
      less: '{name}: أقل',
      more: '{name}: أكثر',
      rings: ['الحركة', 'التمرين', 'الوقوف'],
      ringUnits: ['سعرة', 'دقيقة', 'ساعة'],
      today: {
        title: 'اليوم',
        me: 'حسابك',
        week: 'آخر سبعة أيام',
        activity: ['نشاط اليوم', 'نشاط {day}'],
        closed: 'اكتملت',
        steps: 'الخطوات',
        stepsUnit: 'خطوة',
        stepsGoal: 'الهدف {n}',
        distance: 'المسافة',
        kcal: 'السعرات النشطة',
        nowTitle: 'الآن',
        heart: 'نبض القلب',
        bpm: 'نبضة/د',
        rest: 'أثناء الراحة {n}',
        live: ['أوقف القراءة المباشرة', 'شغّل القراءة المباشرة'],
        linked: 'قراءة مباشرة من {name}',
        paused: 'القراءة المباشرة متوقفة',
        off: ['الساعة غير متصلة', 'اتصل بالساعة لتظهر نبضات قلبك هنا لحظة بلحظة.', 'اتصل بالساعة', 'جارٍ الاتصال…'],
        water: 'الماء',
        glasses: 'أكواب',
        ml: '{n} من {g} مل',
        glass: 'الكوب {n} من {g}',
        glassesLabel: 'أكواب الماء اليوم',
        add: 'أضف كوبًا',
        remove: 'احذف كوبًا',
        waterHint: 'اضغط كوبًا فارغًا لتملأه، أو آخر كوب ممتلئ لتفرغه.',
        coach: [
          ['بقي {t} على إغلاق حلقة التمرين', 'مشية سريعة قصيرة تكفي لإغلاقها قبل المساء.', 'ابدأ مشية سريعة'],
          ['أغلقت حلقة التمرين اليوم', 'أحسنت! يوغا خفيفة قبل النوم تساعدك على الاسترخاء.', 'ابدأ اليوغا']
        ]
      },
      workouts: {
        title: 'التمارين',
        cats: ['الكل', 'جري', 'مشي', 'دراجة', 'قوة', 'يوغا'],
        catsLabel: 'نوع التمرين',
        challenge: ['تحدّي الأسبوع', 'اجرِ {g} هذا الأسبوع. قطعت حتى الآن {d}.'],
        start: 'ابدأ تمرينًا',
        quick: 'ابدأ الآن: {name}',
        list: [
          ['جري خارجي', 'هدف مفتوح، مع خريطة المسار'],
          ['جري على جهاز السير', 'داخلي، بلا خريطة'],
          ['مشي خارجي', 'هدف مفتوح، مع خريطة المسار'],
          ['مشي جبلي', 'مسارات وعرة وصعود'],
          ['دراجة خارجية', 'مع خريطة المسار والصعود'],
          ['دراجة ثابتة', 'داخلي، بالوقت أو السعرات'],
          ['قوة للجسم كله', 'أوزان حرة وتمارين بوزن الجسم'],
          ['تمارين وظيفية', 'دوائر سريعة وراحة قصيرة'],
          ['يوغا صباحية', 'تنفّس وإطالة لبداية هادئة'],
          ['تمدّد قبل النوم', 'حركات لطيفة لإرخاء العضلات']
        ],
        recent: 'آخر التمارين',
        none: ['لا تمارين من هذا النوع بعد', 'ابدأ أول تمرين وسيظهر هنا.'],
        swipe: ['كرّره', 'شارك']
      },
      setup: {
        goal: 'الهدف',
        goals: ['مفتوح', 'الوقت', 'المسافة', 'السعرات'],
        goalHint: [
          'تمرين بلا هدف محدد، تنهيه متى شئت.',
          'ننبّهك حين تبلغ الوقت الذي تختاره.',
          'ننبّهك حين تقطع المسافة التي تختارها.',
          'ننبّهك حين تحرق السعرات التي تختارها.'
        ],
        amounts: ['', 'دقيقة', '', 'سعرة'],
        options: 'خيارات التمرين',
        cues: 'تنبيه صوتي بالوتيرة والمسافة',
        autoPause: 'إيقاف مؤقت تلقائي حين تتوقف',
        heart: 'قراءة النبض من الساعة',
        noWatch: 'الساعة غير متصلة الآن',
        start: 'ابدأ التمرين'
      },
      live: {
        running: 'جارٍ',
        paused: 'متوقف مؤقتًا',
        elapsed: 'الوقت المنقضي',
        metrics: ['المسافة', 'الوتيرة', 'النبض', 'السعرات', 'متوسط النبض', 'المنطقة'],
        zones: ['إحماء', 'حرق الدهون', 'هوائي', 'لاهوائي', 'أقصى جهد'],
        zone: 'المنطقة {n}: {name}',
        goal: 'الهدف: {g}',
        goalDone: 'بلغت هدفك، واصل إن شئت.',
        pause: 'إيقاف مؤقت',
        resume: 'استئناف',
        end: 'إنهاء',
        lock: 'قفل',
        lockLabel: 'اقفل الأزرار',
        locked: ['الأزرار مقفلة', 'حتى لا يتوقف تمرينك بلمسة خاطئة.', 'فك القفل'],
        endAlert: ['إنهاء التمرين؟', 'سيُحفظ في سجلك، وتُضاف دقائقه وسعراته إلى حلقات اليوم.', 'إنهاء', 'متابعة التمرين']
      },
      summary: {
        title: 'ملخّص التمرين',
        when: '{day}، {from} – {to}',
        route: 'المسار',
        start: 'البداية',
        hrChart: 'النبض خلال التمرين',
        stats: ['المدة', 'المسافة', 'متوسط الوتيرة', 'متوسط النبض', 'السعرات النشطة', 'الصعود', 'أعلى نبض'],
        meters: '{n} م',
        splits: 'التقسيمات',
        split: '{n} {u}',
        zones: 'الوقت في مناطق النبض',
        share: 'شارك الملخّص',
        shareKey: 'مشاركة'
      },
      share: {
        title: 'مشاركة التمرين',
        targets: ['الرسائل', 'البريد', 'الملاحظات', 'الأصدقاء'],
        copy: 'انسخ الرابط',
        image: 'احفظ صورة الملخّص'
      },
      sleep: {
        title: 'النوم',
        last: 'ليلة أمس',
        inBed: 'في السرير {t}',
        range: 'من {a} إلى {b}',
        quality: 'جودة النوم: جيدة',
        stagesLabel: 'مراحل النوم',
        stages: ['مستيقظ', 'حركة العين السريعة', 'خفيف', 'عميق'],
        pick: 'أبرز مرحلة',
        week: 'ليالي هذا الأسبوع',
        avg: 'المتوسط {t}',
        plan: 'الخطة {t}',
        schedule: 'جدول النوم',
        bed: 'وقت النوم',
        wake: 'الاستيقاظ',
        earlier: '{name}: أبكر بربع ساعة',
        later: '{name}: أبعد بربع ساعة',
        planned: 'مدة النوم المخطّطة',
        short: 'أقل من سبع ساعات، وهو أدنى ما يوصى به.',
        fine: 'ضمن المدة الموصى بها للبالغين.',
        wind: 'الاسترخاء قبل النوم',
        windSub: 'يبدأ {t}: تخفت الشاشة وتُكتم الإشعارات',
        alarm: 'منبّه الاستيقاظ',
        alarmSub: 'اهتزاز هادئ على الساعة',
        foot: 'يُطبّق الجدول كل ليلة، وتستطيع تغييره متى شئت.'
      },
      trends: {
        title: 'التقدّم',
        segs: ['أسبوع', 'شهر'],
        segsLabel: 'المدة',
        metrics: ['الخطوات', 'السعرات', 'التمرين'],
        metricsLabel: 'المقياس',
        units: ['خطوة', 'سعرة', 'دقيقة'],
        avg: 'المتوسط اليومي',
        range: '{a}–{b} نوفمبر',
        vs: ['عن الأسبوع الماضي', 'عن الشهر الماضي'],
        goal: 'الهدف',
        chart: 'المخطط',
        badges: 'الإنجازات',
        list: [
          ['أول {n} كم', 'جريت {n} كيلومترات في تمرين واحد لأول مرة.', '{n} من {g} كم'],
          ['اليوم المثالي', 'أغلقت الحلقات الثلاث في يوم واحد.', '{n} من {g} حلقات'],
          ['{n} خطوة', 'مشيت {n} خطوة في يوم واحد.', '{n} من {g} خطوة'],
          ['أسبوع الماء', 'بلغ هدف الماء سبعة أيام متتالية.', '{n} من {g} أيام'],
          ['نوم منتظم', 'نم في موعدك عشر ليالٍ.', '{n} من {g} ليالٍ'],
          ['تحدّي نوفمبر', 'اقطع {n} كيلومتر في نوفمبر.', '{n} من {g} كم']
        ],
        earned: 'حصلت عليها {date}',
        locked: 'لم تحصل عليها بعد',
        share: 'شارك الإنجاز'
      },
      profile: {
        title: 'حسابي',
        since: 'عضو منذ مارس {n}',
        goals: 'الأهداف اليومية',
        goalNames: ['هدف الحركة', 'هدف التمرين', 'هدف الوقوف', 'هدف الخطوات', 'هدف الماء'],
        goalRows: ['الحركة', 'التمرين', 'الوقوف', 'الخطوات', 'الماء'],
        goalUnits: ['سعرة', 'دقيقة', 'ساعة', 'خطوة', 'أكواب'],
        goalsFoot: 'تتغير حلقات اليوم مع أهدافك فورًا.',
        units: 'وحدة المسافة',
        unitNames: ['كيلومتر', 'ميل'],
        share: 'مشاركة البيانات',
        shareRows: [
          ['تطبيق الصحة في الجوال', 'يقرأ خطواتك ونومك ويكتب تمارينك'],
          ['مشاركة النشاط مع الأصدقاء', 'يرون حلقاتك وتمارينك فقط'],
          ['المساهمة في الأبحاث الصحية', 'بيانات بلا اسم لدراسات معتمدة']
        ],
        shareFoot: 'بياناتك مشفّرة، ولا تُشارَك إلا بإذنك.',
        devices: 'الأجهزة المتصلة',
        out: 'تسجيل الخروج',
        outAlert: ['تسجيل الخروج؟', 'تبقى بياناتك محفوظة في حسابك، وتعود حين تدخل مرة أخرى.', 'سجّل خروجي', 'إلغاء'],
        version: 'الإصدار {n}'
      },
      device: {
        names: ['ساعة نبض {n}', 'سوار نبض لايت', 'ميزان نبض الذكي'],
        status: ['متصل · البطارية {n}', 'غير متصل · اضغط للاتصال', 'جارٍ الاتصال…'],
        ago: ['الآن', 'قبل {n} د', 'قبل {n} س'],
        battery: 'البطارية',
        sync: 'آخر مزامنة',
        syncNow: 'زامن الآن',
        syncing: 'جارٍ المزامنة…',
        notify: 'الإشعارات على الجهاز',
        hr: 'قياس النبض باستمرار',
        forget: 'افصل الجهاز',
        forgetAlert: ['فصل الجهاز؟', 'يتوقف نقل بياناته حتى تتصل به من جديد.', 'افصل', 'إلغاء']
      },
      signin: ['نبض', 'تابع نشاطك ونومك وتمارينك في مكان واحد.', 'تسجيل الدخول', 'جارٍ الدخول…', 'أنشئ حسابًا جديدًا'],
      banner: {
        ring: ['أغلقت حلقة {name}!', 'بلغت هدفك اليومي، استمر على هذا.'],
        water: ['هدف الماء', 'بلغت هدفك اليومي من الماء. أحسنت!'],
        goal: ['بلغت هدف التمرين', '{name}: واصل أو أنهِ التمرين متى شئت.'],
        saved: ['حُفظ التمرين', '{name} · {t}'],
        sent: ['أُرسل الملخّص', 'عبر {name}'],
        copied: ['نُسخ الرابط', 'الصقه حيث تريد مشاركته.'],
        image: ['حُفظت الصورة', 'تجدها في الصور.'],
        synced: ['اكتملت المزامنة', '{name} محدّث الآن.'],
        connected: ['اتصل الجهاز', '{name} متصل الآن.'],
        disconnected: ['فُصل الجهاز', '{name} لم يعد متصلًا.'],
        welcome: ['أهلًا بعودتك', 'بياناتك كما تركتها.']
      }
    },
    en: {
      app: 'Pulse',
      now: 'now',
      me: ['Reem Alharbi', 'R'],
      date: '{day}, November {n}',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      short: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      rel: ['Today', 'Yesterday', 'Friday', 'Thursday'],
      ampm: ['am', 'pm'],
      hour: '{h} {p}',
      hm: '{h} h {m} min',
      m: '{m} min',
      comma: ', ',
      colon: ': ',
      units: ['km', 'mi'],
      tabs: ['Today', 'Workouts', 'Sleep', 'Trends', 'Profile'],
      back: 'Back',
      done: 'Done',
      close: 'Close',
      less: '{name}: less',
      more: '{name}: more',
      rings: ['Move', 'Exercise', 'Stand'],
      ringUnits: ['kcal', 'min', 'h'],
      today: {
        title: 'Today',
        me: 'Your profile',
        week: 'The last seven days',
        activity: ["Today's activity", 'Activity on {day}'],
        closed: 'Closed',
        steps: 'Steps',
        stepsUnit: 'steps',
        stepsGoal: 'Goal {n}',
        distance: 'Distance',
        kcal: 'Active calories',
        nowTitle: 'Right now',
        heart: 'Heart rate',
        bpm: 'bpm',
        rest: 'Resting {n}',
        live: ['Pause the live reading', 'Play the live reading'],
        linked: 'Live from {name}',
        paused: 'The live reading is paused',
        off: [
          'The watch is not connected',
          'Connect your watch to see your heart rate here as it beats.',
          'Connect the watch',
          'Connecting…'
        ],
        water: 'Water',
        glasses: 'glasses',
        ml: '{n} of {g} ml',
        glass: 'Glass {n} of {g}',
        glassesLabel: "Today's glasses of water",
        add: 'Add a glass',
        remove: 'Remove a glass',
        waterHint: 'Tap an empty glass to fill it, or the last full one to empty it.',
        coach: [
          [
            '{t} left to close your Exercise ring',
            'A short brisk walk is enough before the evening.',
            'Start a brisk walk'
          ],
          [
            'You closed your Exercise ring today',
            'Well done! Some gentle yoga before bed helps you unwind.',
            'Start yoga'
          ]
        ]
      },
      workouts: {
        title: 'Workouts',
        cats: ['All', 'Run', 'Walk', 'Cycle', 'Strength', 'Yoga'],
        catsLabel: 'Kind of workout',
        challenge: ["This week's challenge", 'Run {g} this week. So far you have done {d}.'],
        start: 'Start a workout',
        quick: 'Start now: {name}',
        list: [
          ['Outdoor run', 'Open goal, with the route map'],
          ['Treadmill run', 'Indoors, no map'],
          ['Outdoor walk', 'Open goal, with the route map'],
          ['Hike', 'Rough trails and climbs'],
          ['Outdoor ride', 'With the route map and the climb'],
          ['Indoor cycle', 'Indoors, by time or calories'],
          ['Full-body strength', 'Free weights and body-weight moves'],
          ['Functional training', 'Quick circuits, short rests'],
          ['Morning yoga', 'Breathing and stretches for a calm start'],
          ['Stretch before bed', 'Gentle moves to loosen the muscles']
        ],
        recent: 'Recent workouts',
        none: ['No workouts of this kind yet', 'Start the first one and it shows here.'],
        swipe: ['Again', 'Share']
      },
      setup: {
        goal: 'Goal',
        goals: ['Open', 'Time', 'Distance', 'Calories'],
        goalHint: [
          'A workout with no set goal: end it when you like.',
          'We tell you when you reach the time you pick.',
          'We tell you when you cover the distance you pick.',
          'We tell you when you burn the calories you pick.'
        ],
        amounts: ['', 'min', '', 'kcal'],
        options: 'Workout options',
        cues: 'Voice cues for pace and distance',
        autoPause: 'Pause by itself when you stop',
        heart: 'Heart rate from the watch',
        noWatch: 'The watch is not connected now',
        start: 'Start the workout'
      },
      live: {
        running: 'Running',
        paused: 'Paused',
        elapsed: 'Time so far',
        metrics: ['Distance', 'Pace', 'Heart rate', 'Calories', 'Average heart rate', 'Zone'],
        zones: ['Warm-up', 'Fat burn', 'Aerobic', 'Anaerobic', 'Maximum'],
        zone: 'Zone {n}: {name}',
        goal: 'Goal: {g}',
        goalDone: 'You reached your goal. Keep going if you like.',
        pause: 'Pause',
        resume: 'Resume',
        end: 'End',
        lock: 'Lock',
        lockLabel: 'Lock the keys',
        locked: ['The keys are locked', 'So a stray touch does not stop your workout.', 'Unlock'],
        endAlert: [
          'End the workout?',
          "It is saved to your log, and its minutes and calories go to today's rings.",
          'End',
          'Keep going'
        ]
      },
      summary: {
        title: 'Workout summary',
        when: '{day}, {from} – {to}',
        route: 'Route',
        start: 'Start',
        hrChart: 'Heart rate during the workout',
        stats: [
          'Duration',
          'Distance',
          'Average pace',
          'Average heart rate',
          'Active calories',
          'Climb',
          'Peak heart rate'
        ],
        meters: '{n} m',
        splits: 'Splits',
        split: '{n} {u}',
        zones: 'Time in heart-rate zones',
        share: 'Share the summary',
        shareKey: 'Share'
      },
      share: {
        title: 'Share the workout',
        targets: ['Messages', 'Mail', 'Notes', 'Friends'],
        copy: 'Copy the link',
        image: 'Save the summary as a picture'
      },
      sleep: {
        title: 'Sleep',
        last: 'Last night',
        inBed: 'In bed {t}',
        range: 'From {a} to {b}',
        quality: 'Sleep quality: good',
        stagesLabel: 'Sleep stages',
        stages: ['Awake', 'REM', 'Light', 'Deep'],
        pick: 'Pick out a stage',
        week: "This week's nights",
        avg: 'Average {t}',
        plan: 'Plan {t}',
        schedule: 'Sleep schedule',
        bed: 'Bedtime',
        wake: 'Wake up',
        earlier: '{name}: a quarter hour earlier',
        later: '{name}: a quarter hour later',
        planned: 'Planned sleep',
        short: 'Less than seven hours, the least that is advised.',
        fine: 'Within what is advised for adults.',
        wind: 'Wind down',
        windSub: 'Starts at {t}: the screen dims and alerts go quiet',
        alarm: 'Wake-up alarm',
        alarmSub: 'A gentle buzz on the watch',
        foot: 'The schedule runs every night, and you can change it any time.'
      },
      trends: {
        title: 'Trends',
        segs: ['Week', 'Month'],
        segsLabel: 'Period',
        metrics: ['Steps', 'Calories', 'Exercise'],
        metricsLabel: 'Measure',
        units: ['steps', 'kcal', 'min'],
        avg: 'Daily average',
        range: 'November {a}–{b}',
        vs: ['than last week', 'than last month'],
        goal: 'Goal',
        chart: 'Chart',
        badges: 'Achievements',
        list: [
          ['First {n} km', 'You ran {n} km in one workout for the first time.', '{n} of {g} km'],
          ['Perfect day', 'You closed all three rings in one day.', '{n} of {g} rings'],
          ['{n} steps', 'You walked {n} steps in one day.', '{n} of {g} steps'],
          ['Water week', 'Reach your water goal seven days in a row.', '{n} of {g} days'],
          ['Steady sleeper', 'Go to bed on schedule for ten nights.', '{n} of {g} nights'],
          ['November challenge', 'Cover {n} km in November.', '{n} of {g} km']
        ],
        earned: 'Earned on {date}',
        locked: 'Not earned yet',
        share: 'Share the achievement'
      },
      profile: {
        title: 'Profile',
        since: 'Member since March {n}',
        goals: 'Daily goals',
        goalNames: ['Move goal', 'Exercise goal', 'Stand goal', 'Steps goal', 'Water goal'],
        goalRows: ['Move', 'Exercise', 'Stand', 'Steps', 'Water'],
        goalUnits: ['kcal', 'min', 'h', 'steps', 'glasses'],
        goalsFoot: "Today's rings follow your goals at once.",
        units: 'Distance unit',
        unitNames: ['Kilometers', 'Miles'],
        share: 'Data sharing',
        shareRows: [
          ['The Health app on the phone', 'It reads your steps and sleep and writes your workouts'],
          ['Share activity with friends', 'They see your rings and workouts only'],
          ['Help health research', 'Data without your name, for approved studies']
        ],
        shareFoot: 'Your data is encrypted and only shared with your consent.',
        devices: 'Connected devices',
        out: 'Sign out',
        outAlert: [
          'Sign out?',
          'Your data stays in your account and comes back when you sign in again.',
          'Sign me out',
          'Cancel'
        ],
        version: 'Version {n}'
      },
      device: {
        names: ['Pulse Watch {n}', 'Pulse Band Lite', 'Pulse Smart Scale'],
        status: ['Connected · battery {n}', 'Not connected · tap to connect', 'Connecting…'],
        ago: ['Just now', '{n} min ago', '{n} h ago'],
        battery: 'Battery',
        sync: 'Last synced',
        syncNow: 'Sync now',
        syncing: 'Syncing…',
        notify: 'Alerts on the device',
        hr: 'Measure heart rate all day',
        forget: 'Disconnect the device',
        forgetAlert: [
          'Disconnect the device?',
          'Its data stops coming in until you connect it again.',
          'Disconnect',
          'Cancel'
        ]
      },
      signin: [
        'Pulse',
        'Follow your activity, sleep and workouts in one place.',
        'Sign in',
        'Signing in…',
        'Create an account'
      ],
      banner: {
        ring: ['You closed your {name} ring!', 'You reached your daily goal. Keep it up.'],
        water: ['Water goal', 'You reached your water goal for today. Well done!'],
        goal: ['Workout goal reached', '{name}: keep going or end it when you like.'],
        saved: ['Workout saved', '{name} · {t}'],
        sent: ['Summary sent', 'Through {name}'],
        copied: ['Link copied', 'Paste it wherever you want to share it.'],
        image: ['Picture saved', 'You will find it in Photos.'],
        synced: ['Sync complete', '{name} is up to date.'],
        connected: ['Device connected', '{name} is connected now.'],
        disconnected: ['Device disconnected', '{name} is no longer connected.'],
        welcome: ['Welcome back', 'Your data is as you left it.']
      }
    }
  };

  /* ---------------------------------------------------------------- sample data */

  var NOW = 9 * 60 + 41; // the time in the status bar: 9:41 in the morning, Sunday 30 November
  var REST = 76; // the heart rate before a workout
  // The last seven days, Monday 24 to Sunday 30 November (today, so far): move kcal, exercise minutes, stand hours,
  // steps, walking and running distance in km.
  var WEEK = [
    { move: 540, ex: 34, stand: 11, steps: 9120, km: 6.8 },
    { move: 610, ex: 41, stand: 12, steps: 10450, km: 7.9 },
    { move: 380, ex: 18, stand: 9, steps: 6210, km: 4.4 },
    { move: 655, ex: 52, stand: 13, steps: 11870, km: 8.6 },
    { move: 290, ex: 12, stand: 7, steps: 4380, km: 3.1 },
    { move: 720, ex: 63, stand: 10, steps: 12940, km: 9.7 },
    { move: 312, ex: 22, stand: 5, steps: 5840, km: 4.1 }
  ];
  // How a day's steps spread over its hours (today: only up to now).
  var DAY_W = [0, 0, 0, 0, 0, 0.2, 1.2, 3, 4, 3.2, 3.6, 4.4, 5.2, 4.2, 3.4, 3.6, 4.6, 6.4, 5.6, 4.2, 3, 2.2, 1, 0.3];
  var TODAY_W = [0, 0, 0, 0, 0, 0, 2.6, 4.2, 1.4, 0.9];
  // The workouts to start: category (1 run … 5 yoga), distance and route, pace in s/km, kcal per minute, heart rate.
  var W = [
    { cat: 1, dist: true, route: true, pace: 338, kcal: 10.6, hr: 152, icon: 'run' },
    { cat: 1, dist: true, route: false, pace: 352, kcal: 10.1, hr: 148, icon: 'run' },
    { cat: 2, dist: true, route: true, pace: 640, kcal: 4.6, hr: 108, icon: 'walk' },
    { cat: 2, dist: true, route: true, pace: 820, kcal: 6.6, hr: 121, icon: 'walk' },
    { cat: 3, dist: true, route: true, pace: 150, kcal: 8.1, hr: 134, icon: 'bike' },
    { cat: 3, dist: true, route: false, pace: 168, kcal: 7.4, hr: 129, icon: 'bike' },
    { cat: 4, dist: false, route: false, pace: 0, kcal: 6.3, hr: 124, icon: 'strength' },
    { cat: 4, dist: false, route: false, pace: 0, kcal: 7.2, hr: 131, icon: 'strength' },
    { cat: 5, dist: false, route: false, pace: 0, kcal: 3.7, hr: 97, icon: 'yoga' },
    { cat: 5, dist: false, route: false, pace: 0, kcal: 2.8, hr: 88, icon: 'yoga' }
  ];
  var TONES = ['primary', 'primary', 'success', 'info', 'warning', 'secondary'];
  // The log before today's session: day (TEXT.rel), start (minutes after midnight), duration, km, kcal, average heart
  // rate, climb in meters, and a seed for its route and splits.
  var HIST = [
    { id: 1, w: 0, day: 0, start: 6 * 60 + 12, ms: 1224000, km: 3.62, kcal: 216, hr: 149, elev: 24, seed: 3 },
    { id: 2, w: 8, day: 1, start: 7 * 60 + 30, ms: 1200000, km: 0, kcal: 74, hr: 96, elev: 0, seed: 5 },
    { id: 3, w: 6, day: 2, start: 18 * 60 + 10, ms: 2532000, km: 0, kcal: 265, hr: 122, elev: 0, seed: 7 },
    { id: 4, w: 4, day: 3, start: 17 * 60 + 5, ms: 3300000, km: 18.4, kcal: 410, hr: 131, elev: 86, seed: 9 }
  ];
  var CHALLENGE = { before: 8.8, goal: 20 }; // km run earlier this week, and the week's goal
  // Last night from 11:05 pm: [stage, from, to] in minutes (0 awake, 1 REM, 2 light, 3 deep).
  var BED_AT = 23 * 60 + 5;
  var SLEEP = [
    [0, 0, 13],
    [2, 13, 45],
    [3, 45, 95],
    [2, 95, 130],
    [1, 130, 152],
    [2, 152, 190],
    [3, 190, 222],
    [2, 222, 260],
    [1, 260, 290],
    [0, 290, 294],
    [2, 294, 335],
    [3, 335, 350],
    [2, 350, 380],
    [1, 380, 418],
    [0, 418, 432]
  ];
  var NIGHTS = [412, 388, 445, 362, 470, 455, 401]; // minutes asleep, the nights before Monday … Sunday
  // November day by day (1 … 30) for the trends: steps, kcal, exercise minutes; the last seven are the week above.
  var MONTH = (function () {
    var out = [[], [], []];
    for (var n = 1; n <= 30; n++) {
      var i = n - 24;
      if (i >= 0) {
        out[0].push(WEEK[i].steps);
        out[1].push(WEEK[i].move);
        out[2].push(WEEK[i].ex);
        continue;
      }
      var f = 0.5 + 0.5 * Math.sin(n * 2.17) * Math.cos(n * 0.73);
      out[0].push(Math.round((4200 + 8600 * f) / 10) * 10);
      out[1].push(Math.round(260 + 470 * f));
      out[2].push(Math.round(10 + 50 * f));
    }
    return out;
  })();
  var PREV = [
    [7650, 470, 31],
    [7420, 455, 29]
  ]; // the daily average of the week and the month before
  // Achievements: the number in their words, earned (the day in November) or the progress toward them.
  var BADGES = [
    { icon: 'run', tone: 'primary', n: 5, got: 22, have: 5, need: 5 },
    { icon: 'rings', tone: 'danger', n: 3, got: 25, have: 3, need: 3 },
    { icon: 'steps', tone: 'success', n: 10000, got: 29, have: 10000, need: 10000 },
    { icon: 'drop', tone: 'info', n: 7, got: 0, have: 5, need: 7 },
    { icon: 'moon', tone: 'secondary', n: 10, got: 0, have: 4, need: 10 },
    { icon: 'trophy', tone: 'warning', n: 100, got: 0, have: 62, need: 100 }
  ];
  var DEVICES = [
    { glyph: 'watch', n: 2, battery: 64 },
    { glyph: 'band', n: 0, battery: 41 },
    { glyph: 'scale', n: 0, battery: 80 }
  ];
  // The daily goals: their limits and steps.
  var GOALS = [
    { k: 'move', min: 200, max: 1500, step: 50, icon: 'flame', tone: 'danger' },
    { k: 'ex', min: 10, max: 120, step: 5, icon: 'run', tone: 'success' },
    { k: 'stand', min: 6, max: 16, step: 1, icon: 'stand', tone: 'info' },
    { k: 'steps', min: 2000, max: 20000, step: 500, icon: 'steps', tone: 'primary' },
    { k: 'water', min: 4, max: 14, step: 1, icon: 'drop', tone: 'info' }
  ];
  var BED = { min: 20 * 60, max: 25 * 60 + 30 }; // bedtime from 8 pm to 1:30 am (minutes after the day's midnight)
  var WAKE = { min: 4 * 60, max: 10 * 60 };
  var SETUP = { time: [5, 180, 5], dist: [1, 42, 0.5], kcal: [50, 1500, 50] };

  // Line drawings on a 24 grid, and a few filled ones (the player's keys, the beating heart).
  var G = {
    rings: ['M12 2.8a9.2 9.2 0 1 1-8.65 12.35', 'M12 6.4a5.6 5.6 0 1 1-4.85 2.8', 'M12 10a2 2 0 1 1-1 .27'],
    run: [
      'M15.5 2.7a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
      'M9.8 8.6l3.4-1.1 3.3 2.3 2.6 2.6',
      'M13.2 7.5l-2 5.2 3.6 2.6-1.3 5.2',
      'M11.2 12.7l-2.4 3.6H5',
      'M9.8 8.6l-2.9 2.8'
    ],
    walk: [
      'M13 2.4a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
      'M12.4 8l-1.4 6 2.8 2.4.8 4.6',
      'M11 14l-2.2 6.6',
      'M12.4 8l3 3.4 2.6 1',
      'M12.4 8l-3.2 2.2-.8 3.2'
    ],
    bike: [
      'M6 13a3.8 3.8 0 1 1 0 7.6A3.8 3.8 0 0 1 6 13z',
      'M18 13a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6z',
      'M6 16.8l4-6.3h5.5l2.5 6.3',
      'M10 10.5l3 6.3H6',
      'M14.5 7.2h2.6l-1.6 3.3'
    ],
    strength: ['M2.5 12h19', 'M6.2 7.5v9', 'M17.8 7.5v9', 'M3.6 9.5v5', 'M20.4 9.5v5'],
    yoga: [
      'M12 2.8a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
      'M4.5 9.5c2.8 1.6 5 2 7.5 2s4.7-.4 7.5-2',
      'M12 8.5v6',
      'M5.5 19.5c2.2-2.6 4.3-3.6 6.5-3.6s4.3 1 6.5 3.6',
      'M8 19.5h8'
    ],
    moon: ['M19.5 14.6A8 8 0 1 1 9.4 4.5a6.3 6.3 0 0 0 10.1 10.1z'],
    chart: ['M4.5 20h15', 'M7.5 16.5V12', 'M12 16.5V6', 'M16.5 16.5V9.5'],
    person: ['M12 3.8a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2z', 'M4.8 20.2c.9-3.8 3.7-5.9 7.2-5.9s6.3 2.1 7.2 5.9'],
    heart: ['M12 20s-7.8-4.6-7.8-10.3A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.5C19.8 15.4 12 20 12 20z'],
    drop: ['M12 3.2s6.2 6.8 6.2 11.2a6.2 6.2 0 0 1-12.4 0C5.8 10 12 3.2 12 3.2z'],
    flame: [
      'M12 21.2a6.3 6.3 0 0 0 6.3-6.3c0-4.2-3-6.3-4.2-9.7-1.2 2.1-2.4 3.2-3.6 3.4.4-1.7 0-3.3-1-4.5-2.2 2.4-3.8 5.8-3.8 10.8a6.3 6.3 0 0 0 6.3 6.3z'
    ],
    steps: [
      'M8.4 3.5c1.6 0 2.5 1.9 2.5 4.2s-.9 4.1-2.5 4.1-2.6-1.8-2.6-4.1.9-4.2 2.6-4.2z',
      'M6.6 14.2h3.6v1.6a1.8 1.8 0 0 1-3.6 0z',
      'M15.6 6.5c1.6 0 2.6 1.9 2.6 4.2s-1 4.1-2.6 4.1-2.5-1.8-2.5-4.1.9-4.2 2.5-4.2z',
      'M13.8 17.2h3.6v1.6a1.8 1.8 0 0 1-3.6 0z'
    ],
    route: [
      'M6 18.5c3.5 0 3-6.5 6-6.5s2.5-6.5 6-6.5',
      'M6 16.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
      'M18 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'
    ],
    share: ['M12 3.8v10.5', 'M8.2 7.4L12 3.6l3.8 3.8', 'M8 10.5H6.2v9.7h11.6v-9.7H16'],
    watch: [
      'M8.2 6.6h7.6a1.7 1.7 0 0 1 1.7 1.7v7.4a1.7 1.7 0 0 1-1.7 1.7H8.2a1.7 1.7 0 0 1-1.7-1.7V8.3a1.7 1.7 0 0 1 1.7-1.7z',
      'M9 6.6l.6-3.1h4.8l.6 3.1',
      'M9 17.4l.6 3.1h4.8l.6-3.1'
    ],
    band: ['M10 3.5h4l.6 4.5v8l-.6 4.5h-4l-.6-4.5V8z', 'M10.6 10h2.8v4h-2.8z'],
    scale: [
      'M5.5 4.5h13A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6a1.5 1.5 0 0 1 1.5-1.5z',
      'M8.6 10a3.4 3.4 0 0 1 6.8 0',
      'M12 10l1.4-1.8'
    ],
    trophy: [
      'M8 4h8v5.5a4 4 0 0 1-8 0z',
      'M8 6H5.2a2.8 2.8 0 0 0 2.9 4',
      'M16 6h2.8a2.8 2.8 0 0 1-2.9 4',
      'M12 13.5v4',
      'M8.5 20.5h7',
      'M9.5 17.5h5'
    ],
    bed: [
      'M3.5 6v14',
      'M3.5 15.5h17V20',
      'M20.5 15.5v-3a3 3 0 0 0-3-3h-7v6',
      'M6.7 11.2a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z'
    ],
    alarm: ['M12 6a7 7 0 1 1 0 14 7 7 0 0 1 0-14z', 'M12 9.5V13l2.4 1.5', 'M5.2 3.8L2.8 6', 'M18.8 3.8L21.2 6'],
    minus: ['M6 12h12'],
    plus: ['M12 6v12', 'M6 12h12'],
    stand: ['M12 2.8a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z', 'M8 9h8', 'M12 8.5v6.5', 'M9.2 21l2.8-6 2.8 6'],
    link: [
      'M10.3 13.7a3.6 3.6 0 0 0 5.1 0l3.1-3.1a3.6 3.6 0 0 0-5.1-5.1l-1 1',
      'M13.7 10.3a3.6 3.6 0 0 0-5.1 0l-3.1 3.1a3.6 3.6 0 0 0 5.1 5.1l1-1'
    ],
    friends: [
      'M9 4.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
      'M3.5 19c.7-3.2 2.8-5 5.5-5s4.8 1.8 5.5 5',
      'M16 6a2.5 2.5 0 1 1 0 5',
      'M17.2 14.2c1.8.5 3 2 3.4 4.3'
    ],
    shield: ['M12 3.5l7 2.8v5.2c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6.3z'],
    flask: ['M9.5 3.5h5', 'M10.5 3.5v5.2L5.6 17.6a2 2 0 0 0 1.8 2.9h9.2a2 2 0 0 0 1.8-2.9l-4.9-8.9V3.5'],
    unlock: ['M6.5 11h11v9h-11z', 'M9 11V8.5a3 3 0 0 1 5.8-1']
  };
  var F = {
    pause: ['M7 5h3.4v14H7z', 'M13.6 5H17v14h-3.4z'],
    play: ['M8 5.2v13.6L19 12z'],
    stop: ['M6.5 6.5h11v11h-11z'],
    beat: ['M12 20s-7.8-4.6-7.8-10.3A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.5C19.8 15.4 12 20 12 20z']
  };

  function glyph(name) {
    var paths = G[name] || F[name];
    if (!paths) return H.devices && H.devices.glyph ? H.devices.glyph(name) : document.createElement('span');
    var span = document.createElement('span');
    span.className = 'dv-glyph ft-glyph';
    span.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('focusable', 'false');
    paths.forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (F[name]) p.setAttribute('fill', 'currentColor');
      else {
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '1.8');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
      }
      svg.appendChild(p);
    });
    span.appendChild(svg);
    return span;
  }

  function start() {
    return {
      tab: 0,
      stack: [],
      sheet: null,
      alert: null,
      session: null,
      day: 6,
      water: 5,
      hrLive: null,
      cat: 0,
      setup: { goal: 0, time: 30, dist: 5, kcal: 300, cues: true, auto: false, heart: true },
      records: [],
      seq: 100,
      extra: { move: 0, ex: 0, steps: 0, km: 0 },
      stage: -1,
      bed: 23 * 60,
      wake: 6 * 60 + 30,
      wind: true,
      alarm: true,
      tseg: 0,
      tmetric: 0,
      tbar: -1,
      goals: { move: 600, ex: 30, stand: 12, steps: 8000, water: 8 },
      units: 0,
      share: [true, true, false],
      devices: [
        { on: true, busy: false, syncing: false, sync: 3, notify: true, hr: true },
        { on: false, busy: false, syncing: false, sync: 2880, notify: true, hr: true },
        { on: true, busy: false, syncing: false, sync: 180, notify: false, hr: false }
      ],
      out: false,
      signing: false,
      banner: 0,
      bannerSeq: 0,
      bannerKind: '',
      bannerI: 0,
      bannerN: 0,
      bannerOut: false,
      ret: null,
      fx: null
    };
  }

  var CSS = [
    // The kit's reset (.ios-screen button: font and color inherited) outranks one-class rules: the rules for keys
    // name the screen too.
    '.ft-screen .ios-btn, .ft-screen .ios-pill, .ft-screen .ios-tab { font-weight: 600; }',
    '.ft-screen .ios-btn { font-size: 17px; }',
    '.ft-screen .ios-btn--plain { min-block-size: 44px; }',
    '.ft-screen .ios-alert-actions > * { padding-inline: 10px; font-size: 16px; }',
    '.ft-screen .ios-pill { color: var(--color-accent-text); }',
    '.ft-screen .ios-round { position: relative; }',
    '.hw-btn > .ft-face { display: contents; }',
    '.ft-screen .ios-list :focus-visible, .ft-screen .ios-seg :focus-visible { outline-offset: -3px; }',
    '.ft-screen .ios-seg > button[aria-checked="true"] { background: var(--color-background); box-shadow: 0 2px 8px -1px color-mix(in srgb, var(--color-on-surface) 22%, transparent); }',
    '.scene[data-mode="dark"] .ft-screen .ios-seg > button[aria-checked="true"] { background: color-mix(in srgb, var(--color-on-surface) 22%, var(--color-background)); }',
    '.ft-screen .ios-cell:disabled { cursor: default; }',
    '.ios-cell-icon[data-tone] { color: var(--color-background); }',
    '.ios-cell-icon[data-tone="danger"], .ft-hero-icon[data-tone="danger"], .ft-medal[data-tone="danger"] { background: var(--color-danger); }',
    '.ios-cell-icon[data-tone="info"], .ft-hero-icon[data-tone="info"], .ft-medal[data-tone="info"] { background: var(--color-info); }',
    '.ios-cell-icon[data-tone="success"], .ft-hero-icon[data-tone="success"], .ft-medal[data-tone="success"] { background: var(--color-success); }',
    '.ios-cell-icon[data-tone="warning"], .ft-hero-icon[data-tone="warning"], .ft-medal[data-tone="warning"] { background: var(--color-warning); }',
    '.ios-cell-icon[data-tone="secondary"], .ft-hero-icon[data-tone="secondary"], .ft-medal[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.ios-cell-icon[data-tone="neutral"] { background: var(--color-neutral-500); }',
    '.ft-hero-icon[data-tone], .ft-medal[data-tone] { color: var(--color-background); }',

    // Pages. A pushed one slides in over the one it leaves; a popped one slides away. Each entrance plays once.
    '.ft-page { position: absolute; z-index: 0; inset: 0; display: flex; flex-direction: column; background: inherit; }',
    '.ft-page[data-enter="push"], .ft-leave[data-leave="pop"] { box-shadow: 0 0 36px -6px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }',
    '.ft-page[data-enter="push"] { animation: ft-in 0.42s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.ft-leave[data-leave="push"] { animation: ft-under-out 0.42s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.ft-page[data-enter="pop"] { animation: ft-under-in 0.38s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.ft-leave[data-leave="pop"] { animation: ft-out 0.38s cubic-bezier(0.32, 0.72, 0, 1) forwards; }',
    '.scene[dir="rtl"] .ft-page[data-enter="push"] { animation-name: ft-in-rtl; }',
    '.scene[dir="rtl"] .ft-leave[data-leave="push"] { animation-name: ft-under-out-rtl; }',
    '.scene[dir="rtl"] .ft-page[data-enter="pop"] { animation-name: ft-under-in-rtl; }',
    '.scene[dir="rtl"] .ft-leave[data-leave="pop"] { animation-name: ft-out-rtl; }',
    '.ft-page[data-enter="tab"], .ft-page[data-enter="fade"] { animation: ft-fade 0.25s ease-out; }',
    '.ft-page[data-enter="cover"] { animation: ft-up 0.42s cubic-bezier(0.32, 0.72, 0, 1); }',
    '.ft-leave { pointer-events: none; }',
    '@media (prefers-reduced-motion: reduce) { .ft-leave { display: none; } }',
    '@keyframes ft-in { from { transform: translateX(100%); } }',
    '@keyframes ft-in-rtl { from { transform: translateX(-100%); } }',
    '@keyframes ft-out { to { transform: translateX(100%); } }',
    '@keyframes ft-out-rtl { to { transform: translateX(-100%); } }',
    '@keyframes ft-under-out { to { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes ft-under-out-rtl { to { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes ft-under-in { from { transform: translateX(-30%); filter: brightness(0.9); } }',
    '@keyframes ft-under-in-rtl { from { transform: translateX(30%); filter: brightness(0.9); } }',
    '@keyframes ft-fade { from { opacity: 0; } }',
    '@keyframes ft-up { from { transform: translateY(100%); } }',
    '@keyframes ft-rise { from { opacity: 0; transform: translateY(8px); } }',
    '@keyframes ft-pop { from { transform: scale(0.7); opacity: 0; } }',
    // The kit's overlays play their entrance whenever they are drawn: here only when they open.
    '.ft-screen > .ios-dim:not([data-enter]), .ft-screen > .ios-sheet:not([data-enter]), .ft-screen > .ios-alert:not([data-enter]), .ft-screen > .ios-banner:not([data-enter]) { animation: none; }',
    '.ft-screen > .ios-banner[data-leave] { animation: ft-banner-out 0.4s ease-in forwards; }',
    '@keyframes ft-banner-out { to { transform: translateY(-150%); opacity: 0; } }',
    '.ft-screen > .app-overlay > :not([data-enter]), .ft-screen > .md-snackbar:not([data-enter]) { animation: none; }',
    '.ft-screen > .md-snackbar[data-leave] { animation: ft-snack-out 0.4s ease-in forwards; }',
    '@keyframes ft-snack-out { to { transform: translateY(24px); opacity: 0; } }',
    '.ft-screen .app-body--notabs { padding-block-end: calc(var(--dv-bottom) + 24px); }',
    // On Android and in the unified look (Material's blocks): the glyphs' sizes, the rows with a quick start key, the
    // sheet's own spacing
    '.ft-screen :is(.md-nav-pill, .md-icon-btn, .md-fab) .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.ft-screen .md-chip .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.ft-wrow > .md-item { flex: 1; min-inline-size: 0; }',
    '.ft-sheet-fields { display: grid; gap: 4px; }',
    '.scene .ft-screen.md-screen :is(.ft-panel, .ft-tile, .ft-badges, .ft-empty) { border-radius: 16px; background: var(--md-s1); }',
    '.scene .ft-screen.un-screen :is(.ft-panel, .ft-tile, .ft-badges, .ft-empty) { border-radius: var(--radius-lg); background: var(--color-background); box-shadow: inset 0 0 0 1px var(--color-border); }',
    '.scene .ft-screen.md-screen .ft-day[aria-pressed="true"] { background: var(--md-sc); color: var(--md-on-sc); box-shadow: none; }',

    // Shared pieces
    '.ft-glyph { display: inline-flex; }',
    '.scene[dir="rtl"] .ft-flip { transform: scaleX(-1); }',
    '.ft-back .hw-icon { transform: rotate(180deg); }',
    '.ft-screen .ft-me { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font-size: 17px; font-weight: 600; }',
    '.ft-kicker { margin: 0 16px; font-size: 13px; font-weight: 600; letter-spacing: 0.02em; color: var(--color-muted-text); }',
    '.ft-section { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 6px 20px 10px; }',
    '.ft-section h3 { margin: 0; font-family: var(--font-heading); font-size: 20px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }',
    '.ft-panel { margin: 0 16px 14px; padding: 14px 16px; border-radius: 22px; background: var(--color-background); }',
    '.scene[data-mode="dark"] .ft-panel, .scene[data-mode="dark"] .ft-tile, .scene[data-mode="dark"] .ft-badges { background: var(--color-surface); }',
    '.ft-panel-head { display: flex; align-items: center; gap: 8px; min-block-size: 30px; font-size: 15px; font-weight: 600; }',
    '.ft-panel-head > .ft-glyph { inline-size: 20px; block-size: 20px; }',
    '.ft-head-title { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.ft-sub { margin: 0; font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ft-c-0 { color: var(--color-danger); }',
    '.ft-c-1 { color: var(--color-success); }',
    '.ft-c-2 { color: var(--color-info); }',
    '.ft-progress { display: block; block-size: 8px; margin-block: 10px 4px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, currentColor 14%, transparent); }',
    '.ft-progress > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-success); transition: inline-size 0.3s ease-out; }',
    '.ft-empty { display: grid; justify-items: center; gap: 4px; margin: 0 16px 22px; padding: 24px 16px; border-radius: 22px; background: var(--color-background); text-align: center; font-size: 15px; color: var(--color-muted-text); }',
    '.scene[data-mode="dark"] .ft-empty { background: var(--color-surface); }',
    '.ft-empty strong { font-size: 17px; color: var(--color-on-surface); }',
    '.ft-screen .ft-gray { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); color: var(--color-on-surface) !important; }',
    '.ft-spin { display: inline-block; flex: none; inline-size: 18px; block-size: 18px; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: ft-turn 0.7s linear infinite; }',
    '@keyframes ft-turn { to { transform: rotate(1turn); } }',
    '.ft-value { color: var(--color-accent-text); font-family: var(--font-numerals); font-weight: 600; }',
    '.ft-gap { margin-block-start: 6px; }',
    '.ft-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
    '.ft-legend > li { position: relative; }',
    '.ft-version { margin: -8px 32px 24px; text-align: center; font-size: 13px; color: var(--color-muted-text); }',

    // The rings
    '.ft-rings circle { fill: none; stroke-width: 12; }',
    '.ft-track { stroke: currentColor; opacity: 0.2; }',
    '.ft-arc { stroke: currentColor; stroke-linecap: round; }',
    '.ft-ring-0 { color: var(--color-danger); }',
    '.ft-ring-1 { color: var(--color-success); }',
    '.ft-ring-2 { color: var(--color-info); }',
    '.ft-rings[data-enter] .ft-arc { animation: ft-ring 0.45s cubic-bezier(0.25, 0.8, 0.25, 1) both; }',
    '.ft-rings[data-enter] .ft-arc.ft-ring-1 { animation-delay: 0.06s; }',
    '.ft-rings[data-enter] .ft-arc.ft-ring-2 { animation-delay: 0.12s; }',
    '@keyframes ft-ring { from { stroke-dashoffset: 100; } }',
    '.ft-rings-card { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 18px; }',
    '.ft-rings-big { display: block; flex: none; inline-size: 132px; block-size: 132px; }',
    '.ft-legend { display: grid; flex: 1 1 120px; gap: 8px; min-inline-size: 0; margin: 0; padding: 0; list-style: none; }',
    '.ft-legend > li { display: grid; min-inline-size: 0; }',
    '.ft-legend-label { display: flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; }',
    '.ft-legend-label .hw-icon { inline-size: 14px; block-size: 14px; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.ft-legend-value { font-family: var(--font-numerals); font-size: 20px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }',
    '.ft-legend-value small, .ft-big small { font-family: var(--font-body); font-size: 13px; font-weight: 500; color: var(--color-muted-text); }',

    // The week
    '.ft-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; margin: 4px 12px 16px; }',
    '.ft-screen .ft-day { display: grid; justify-items: center; gap: 3px; min-inline-size: 0; padding: 6px 0 7px; border: 0; border-radius: 16px; background: none; font-size: 12px; font-weight: 600; color: var(--color-muted-text); transition: background-color 0.2s, transform 0.15s; }',
    '.ft-screen .ft-day:active { transform: scale(0.94); }',
    '.ft-screen .ft-day[aria-pressed="true"] { background: var(--color-background); color: var(--color-on-surface); box-shadow: 0 2px 10px -4px color-mix(in srgb, var(--color-on-surface) 30%, transparent); }',
    '.scene[data-mode="dark"] .ft-screen .ft-day[aria-pressed="true"] { background: var(--color-surface); }',
    '.ft-day .ft-rings { display: block; inline-size: 30px; block-size: 30px; }',
    '.ft-day .ft-rings circle { stroke-width: 13; }',
    '.ft-day-n { font-family: var(--font-numerals); font-size: 13px; }',
    '.ft-day[data-today="true"] .ft-day-n { color: var(--color-accent-text); }',

    // Tiles with small charts
    '.ft-tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 0 16px 18px; }',
    '.ft-tile { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 2px; min-inline-size: 0; padding: 12px 14px; border-radius: 20px; background: var(--color-background); }',
    '.ft-tile--wide { grid-column: 1 / -1; }',
    '.ft-tile-label { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.ft-tile-label .ft-glyph { inline-size: 16px; block-size: 16px; }',
    '.ft-big { font-family: var(--font-numerals); font-size: 24px; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }',
    '.ft-chart { display: block; inline-size: 100%; block-size: 44px; margin-block-start: 8px; overflow: visible; }',
    '.ft-axis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-block-start: 4px; font-family: var(--font-numerals); font-size: 11px; color: var(--color-muted-text); }',
    '.ft-bars rect { fill: color-mix(in srgb, var(--color-primary) 34%, transparent); }',
    '.ft-bars rect[data-on] { fill: var(--color-primary); }',
    '.ft-bars--kcal rect { fill: color-mix(in srgb, var(--color-danger) 34%, transparent); }',
    '.ft-bars--kcal rect[data-on] { fill: var(--color-danger); }',
    '.ft-spark .ft-line { fill: none; stroke: var(--color-info); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }',
    '.ft-spark .ft-area { fill: color-mix(in srgb, var(--color-info) 16%, transparent); }',
    '.ft-tile[data-enter] { animation: ft-rise 0.35s ease-out both; }',

    // The coaching card (the identity's card and button)
    '.ft-coach { margin: 0 16px 14px; }',
    '.ft-coach .hw-btn, .ft-challenge .hw-btn { inline-size: 100%; margin-block-start: 12px; }',

    // The heart rate, read live
    '.ft-heart-body { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 6px 14px; margin-block-start: 4px; }',
    '.ft-bpm { display: grid; flex: none; }',
    '.ft-bpm strong { font-family: var(--font-numerals); font-size: 34px; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.ft-bpm strong small { font-family: var(--font-body); font-size: 13px; font-weight: 500; color: var(--color-muted-text); }',
    '.ft-heart-line { display: block; flex: 1 1 110px; min-inline-size: 0; block-size: 48px; color: var(--color-danger); }',
    '.ft-heart-line path { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }',
    '.ft-heart-line path + path { stroke: color-mix(in srgb, currentColor 22%, transparent); stroke-width: 1; stroke-dasharray: 3 4; }',
    '.ft-beat { color: var(--color-danger); }',
    '.ft-beat[data-on] { animation: ft-beat 1s ease-in-out infinite; }',
    '@keyframes ft-beat { 14% { transform: scale(1.22); } 28% { transform: scale(1); } 42% { transform: scale(1.12); } 60% { transform: scale(1); } }',
    '.ft-status { display: flex; align-items: center; gap: 6px; margin-block-start: 8px; font-size: 13px; color: var(--color-muted-text); }',
    '.ft-dot { flex: none; inline-size: 8px; block-size: 8px; border-radius: 50%; background: var(--color-success); }',
    '.ft-dot[data-off] { background: color-mix(in srgb, var(--color-on-surface) 30%, transparent); }',
    '.ft-screen .ft-mini { inline-size: 36px; block-size: 36px; box-shadow: none; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ft-screen .ft-mini .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.ft-off { display: grid; justify-items: start; gap: 8px; margin-block-start: 4px; }',
    '.ft-off p { margin: 0; font-size: 15px; color: var(--color-muted-text); }',
    '.ft-screen .ft-small { min-block-size: 40px; padding-inline: 16px; font-size: 15px !important; }',

    // Water
    '.ft-glasses { display: flex; flex-wrap: wrap; gap: 6px; margin-block: 10px 8px; }',
    '.ft-screen .ft-glass { position: relative; inline-size: 28px; block-size: 38px; padding: 0; overflow: hidden; border: 1.5px solid color-mix(in srgb, var(--color-info) 60%, transparent); border-radius: 5px 5px 11px 11px; background: color-mix(in srgb, var(--color-info) 6%, transparent); transition: transform 0.15s; }',
    '.ft-screen .ft-glass:active { transform: scale(0.9); }',
    '.ft-glass > span { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: 0; background: var(--color-info); }',
    '.ft-glass[aria-pressed="true"] > span { block-size: 80%; }',
    '.ft-glass[data-pop] > span { animation: ft-fill 0.35s ease-out; }',
    '@keyframes ft-fill { from { block-size: 0; } }',
    '.ft-glass[data-extra] { border-style: dashed; }',
    '.ft-water-keys { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-block-start: 10px; }',

    // Category chips, workout rows
    '.ft-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 16px 16px; }',
    '.ft-screen .ft-chip { min-block-size: 34px; padding: 4px 14px; border: 0.5px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 999px; background: var(--color-background); font-size: 15px; font-weight: 500; transition: background-color 0.2s, color 0.2s, transform 0.15s; }',
    '.scene[data-mode="dark"] .ft-screen .ft-chip:not([aria-pressed="true"]) { background: var(--color-surface); }',
    '.ft-screen .ft-chip[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }',
    '.ft-screen .ft-chip:active { transform: scale(0.95); }',
    '.ft-challenge { margin: 0 16px 22px; }',
    '.ft-challenge .ft-progress > span { background: var(--color-primary); }',
    '.ft-wrow { display: flex; align-items: center; padding-inline-end: 12px; }',
    '.ft-wrow > .ios-cell { flex: 1; min-inline-size: 0; }',
    '.ft-screen .ft-go { display: grid; place-items: center; flex: none; inline-size: 40px; block-size: 40px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-accent-text); transition: transform 0.15s; }',
    '.ft-screen .ft-go:active { transform: scale(0.9); }',
    '.ft-go .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.ft-rec-when { flex: none; font-size: 15px; color: var(--color-muted-text); }',

    // The goal screen and the steppers
    '.ft-hero { display: grid; justify-items: center; gap: 6px; margin: 4px 16px 22px; text-align: center; }',
    '.ft-hero-icon { display: grid; place-items: center; inline-size: 88px; block-size: 88px; border-radius: 26px; color: var(--color-on-primary); background: var(--color-primary); box-shadow: var(--shadow-lg); }',
    '.ft-hero-icon[data-enter] { animation: ft-pop 0.4s cubic-bezier(0.3, 0.8, 0.4, 1.25); }',
    '.ft-hero-icon .dv-glyph { inline-size: 46px; block-size: 46px; }',
    '.ft-hero h2 { margin: 0; font-family: var(--font-heading); font-size: 26px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.ft-hero p { margin: 0; font-size: 15px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ft-avatar { display: grid; place-items: center; inline-size: 76px; block-size: 76px; border-radius: 50%; background: var(--color-primary); color: var(--color-on-primary); font-size: 32px; font-weight: 600; }',
    '.ft-start { display: block; inline-size: calc(100% - 32px); margin: 4px 16px 22px; }',
    '.ft-screen .ft-start.hw-btn { inline-size: calc(100% - 32px); }',
    '.ft-stepper { display: inline-flex; flex: none; align-items: center; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.ft-screen .ft-stepper > button { display: grid; place-items: center; inline-size: 46px; block-size: 34px; padding: 0; border: 0; background: none; }',
    '.ft-screen .ft-stepper > button:active:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.ft-stepper > button + button { border-inline-start: 0.5px solid var(--color-border); }',
    '.ft-screen .ft-stepper > button:disabled { opacity: 0.35; cursor: default; }',
    '.ft-stepper .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.ft-cell-value { font-family: var(--font-numerals); font-size: 15px; font-weight: 600; color: var(--color-accent-text); }',

    // The live session
    '.ft-live { padding-block: var(--dv-top) calc(var(--dv-bottom) + 6px); background: var(--color-background); }',
    '.ft-live-top { display: flex; flex: none; align-items: center; justify-content: center; padding: 6px 16px 4px; }',
    '.ft-live-name { display: grid; justify-items: center; gap: 4px; min-inline-size: 0; text-align: center; }',
    '.ft-live-name strong { max-inline-size: 100%; font-size: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.ft-pill { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, transparent); }',
    '.ft-pill::before { content: ""; inline-size: 6px; block-size: 6px; border-radius: 50%; background: currentColor; }',
    '.ft-live[data-paused="true"] .ft-pill { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 16%, transparent); }',
    '.ft-live-main { flex: 1; min-block-size: 0; overflow-y: auto; scrollbar-width: none; padding: 4px 16px 10px; }',
    '.ft-live-main::-webkit-scrollbar { display: none; }',
    '.ft-clock { margin: 4px 0 14px; text-align: center; font-family: var(--font-numerals); font-size: 64px; font-weight: 700; line-height: 1.05; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; overflow-wrap: anywhere; }',
    '.ft-live[data-paused="true"] .ft-clock { opacity: 0.5; }',
    '.ft-metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
    '.ft-metric { display: grid; gap: 2px; min-inline-size: 0; padding: 12px 14px; border-radius: 20px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.ft-metric > span { font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ft-metric strong { font-family: var(--font-numerals); font-size: 30px; line-height: 1.15; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.ft-metric small { font-family: var(--font-body); font-size: 13px; font-weight: 500; color: var(--color-muted-text); }',
    '.ft-zones { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; margin-block: 16px 6px; }',
    '.ft-zones > span { block-size: 8px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 12%, transparent); transition: background-color 0.3s; }',
    '.ft-zones > span[data-on] { background: var(--color-danger); }',
    '.ft-zones > span[data-on][data-z="0"] { background: var(--color-info); }',
    '.ft-zones > span[data-on][data-z="1"] { background: var(--color-success); }',
    '.ft-zones > span[data-on][data-z="2"] { background: var(--color-warning); }',
    '.ft-zones > span[data-on][data-z="4"] { background: var(--color-secondary); }',
    '.ft-zone-label { margin: 0; text-align: center; font-size: 13px; color: var(--color-muted-text); }',
    '.ft-live-chart { margin-block-start: 14px; padding: 10px 14px 12px; border-radius: 20px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.ft-live-chart > span { font-size: 13px; color: var(--color-muted-text); }',
    '.ft-live-chart svg { display: block; inline-size: 100%; block-size: 76px; margin-block-start: 6px; color: var(--color-danger); }',
    '.ft-live-chart path { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }',
    '.ft-goal { margin-block-end: 14px; font-size: 13px; color: var(--color-muted-text); text-align: center; }',
    '.ft-goal .ft-progress { margin-block: 6px 0; }',
    '.ft-goal .ft-progress > span { background: var(--color-primary); }',
    '.ft-controls { position: relative; display: flex; flex: none; justify-content: center; align-items: flex-start; gap: 24px; padding: 10px 16px 4px; }',
    '.ft-ctl { display: grid; justify-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--color-muted-text); }',
    '.ft-screen .ft-ctl > button { display: grid; place-items: center; inline-size: 62px; block-size: 62px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); transition: transform 0.15s, background-color 0.2s; }',
    '.ft-screen .ft-ctl > button:active:not(:disabled) { transform: scale(0.92); }',
    '.ft-screen .ft-ctl > button:disabled { opacity: 0.4; cursor: default; }',
    '.ft-screen .ft-ctl--main > button { inline-size: 74px; block-size: 74px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.ft-screen .ft-ctl--end > button { background: color-mix(in srgb, var(--color-danger) 15%, transparent); color: var(--color-danger); }',
    '.ft-ctl .dv-glyph { inline-size: 26px; block-size: 26px; }',
    '.ft-lockveil { position: absolute; inset: 0 12px; display: grid; place-content: center; justify-items: center; gap: 4px; padding: 8px 16px; border-radius: 28px; text-align: center; background: color-mix(in srgb, var(--color-surface) 94%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); animation: ft-fade 0.2s ease-out; }',
    '.ft-lockveil strong { font-size: 15px; }',
    '.ft-lockveil span { font-size: 13px; color: var(--color-muted-text); }',

    // The summary
    '.ft-sum-head { display: flex; align-items: center; gap: 12px; margin: 0 16px 16px; }',
    '.ft-sum-head .ios-cell-icon { inline-size: 52px; block-size: 52px; border-radius: 15px; }',
    '.ft-sum-head .ios-cell-icon .dv-glyph { inline-size: 30px; block-size: 30px; }',
    '.ft-sum-head > div { display: grid; min-inline-size: 0; }',
    '.ft-sum-head h2 { margin: 0; font-family: var(--font-heading); font-size: 24px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }',
    '.ft-sum-head p { margin: 0; font-size: 15px; color: var(--color-muted-text); }',
    '.ft-map { display: block; inline-size: 100%; block-size: auto; margin-block-start: 8px; border-radius: 16px; }',
    '.ft-map-land { fill: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .ft-map-land { fill: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-background)); }',
    '.ft-map-road { fill: none; stroke: color-mix(in srgb, var(--color-on-surface) 12%, transparent); stroke-width: 6; stroke-linecap: round; }',
    '.ft-map-lane { fill: none; stroke: color-mix(in srgb, var(--color-on-surface) 8%, transparent); stroke-width: 2.5; }',
    '.ft-map-park { fill: color-mix(in srgb, var(--color-success) 20%, transparent); }',
    '.ft-map-water { fill: color-mix(in srgb, var(--color-info) 22%, transparent); }',
    '.ft-route { fill: none; stroke: var(--color-primary); stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round; }',
    '.ft-route-glow { fill: none; stroke: color-mix(in srgb, var(--color-primary) 25%, transparent); stroke-width: 10; stroke-linecap: round; stroke-linejoin: round; }',
    '.ft-map[data-enter] .ft-route { animation: ft-draw 0.7s cubic-bezier(0.3, 0.7, 0.2, 1) both; }',
    '@keyframes ft-draw { from { stroke-dashoffset: 100; } }',
    '.ft-pin-start { fill: var(--color-success); stroke: var(--color-background); stroke-width: 2.5; }',
    '.ft-pin-end { fill: var(--color-danger); stroke: var(--color-background); stroke-width: 2.5; }',
    '.ft-hrchart { display: block; inline-size: 100%; block-size: 90px; margin-block-start: 8px; color: var(--color-danger); }',
    '.ft-hrchart path:first-child { fill: color-mix(in srgb, currentColor 14%, transparent); }',
    '.ft-hrchart path + path { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linejoin: round; vector-effect: non-scaling-stroke; }',
    '.ft-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }',
    '.ft-stat { display: grid; min-inline-size: 0; }',
    '.ft-stat span { font-size: 13px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ft-stat strong { font-family: var(--font-numerals); font-size: 22px; line-height: 1.25; overflow-wrap: anywhere; }',
    '.ft-stat small { font-family: var(--font-body); font-size: 13px; font-weight: 500; color: var(--color-muted-text); }',
    '.ft-split { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 0.9fr) minmax(0, 1.6fr); align-items: center; gap: 10px; min-block-size: 44px; padding: 6px 16px; font-size: 15px; }',
    '.ft-split > span:nth-child(2) { font-family: var(--font-numerals); font-weight: 600; }',
    '.ft-meter { display: block; block-size: 8px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 14%, transparent); }',
    '.ft-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.ft-zone-row { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.6fr) auto; align-items: center; gap: 10px; padding-block: 6px; font-size: 14px; }',
    '.ft-zone-row .ft-meter > span { background: var(--color-danger); }',
    '.ft-zone-row[data-z="0"] .ft-meter > span { background: var(--color-info); }',
    '.ft-zone-row[data-z="1"] .ft-meter > span { background: var(--color-success); }',
    '.ft-zone-row[data-z="2"] .ft-meter > span { background: var(--color-warning); }',
    '.ft-zone-row[data-z="4"] .ft-meter > span { background: var(--color-secondary); }',
    '.ft-zone-row > span:last-child { font-family: var(--font-numerals); color: var(--color-muted-text); }',
    '.ft-wide { margin-block-end: 22px; }',
    '.ft-screen .ft-danger { justify-content: center; color: var(--color-danger); }',
    '.ft-hero-icon[data-tone="neutral"] { background: var(--color-neutral-500); }',

    // Sheets: share, an achievement
    '.ft-screen > .ios-sheet { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.scene[data-mode="dark"] .ft-screen > .ios-sheet .ios-list, .scene[data-mode="dark"] .ft-screen > .ios-sheet .ft-panel { background: color-mix(in srgb, var(--color-on-surface) 9%, var(--color-surface)); }',
    '.ft-screen .ios-sheet-head .ios-round { inline-size: 40px; block-size: 40px; }',
    '.ft-sheet-spacer { flex: none; inline-size: 40px; }',
    '.ft-card-line { display: flex; align-items: center; gap: 12px; }',
    '.ft-card-line > div { display: grid; min-inline-size: 0; }',
    '.ft-card-line > div > strong { font-size: 17px; overflow-wrap: anywhere; }',
    '.ft-card-line > div > span { font-size: 14px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.ft-targets { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin: 0 12px 18px; }',
    '.ft-screen .ft-target { display: grid; justify-items: center; gap: 6px; min-inline-size: 0; padding: 4px 2px; border: 0; border-radius: 14px; background: none; font-size: 12px; text-align: center; overflow-wrap: anywhere; }',
    '.ft-target .ios-cell-icon { inline-size: 54px; block-size: 54px; border-radius: 15px; }',
    '.ft-target .ios-cell-icon .dv-glyph { inline-size: 28px; block-size: 28px; }',
    '.ft-badge-big { display: grid; justify-items: center; gap: 8px; padding: 4px 24px 18px; text-align: center; }',
    '.ft-badge-big .ft-medal { inline-size: 112px; block-size: 112px; animation: ft-pop 0.4s cubic-bezier(0.3, 0.8, 0.4, 1.25); }',
    '.ft-badge-big .ft-medal .dv-glyph { inline-size: 52px; block-size: 52px; }',
    '.ft-badge-big h3 { margin: 6px 0 0; font-family: var(--font-heading); font-size: 22px; font-weight: 700; overflow-wrap: anywhere; }',
    '.ft-badge-big p { margin: 0; font-size: 15px; color: var(--color-muted-text); }',
    '.ft-badge-big .ft-progress { inline-size: 100%; }',
    '.ft-badge-big .ft-progress > span { background: var(--color-primary); }',

    // Sleep
    '.ft-sleep-big { font-family: var(--font-numerals); font-size: 34px; font-weight: 700; line-height: 1.15; overflow-wrap: anywhere; }',
    '.ft-stages { position: relative; margin-block-start: 12px; }',
    '.ft-stages svg { display: block; inline-size: 100%; block-size: 120px; }',
    '.ft-lane { fill: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.ft-st { transition: opacity 0.25s; }',
    '.ft-st-0 { fill: var(--color-warning); }',
    '.ft-st-1 { fill: color-mix(in srgb, var(--color-primary) 50%, var(--color-background)); }',
    '.ft-st-2 { fill: var(--color-primary); }',
    '.ft-st-3 { fill: var(--color-secondary); }',
    '.ft-stages[data-pick] .ft-st:not([data-on]) { opacity: 0.2; }',
    '.ft-ends { display: flex; justify-content: space-between; gap: 8px; margin-block-start: 6px; font-family: var(--font-numerals); font-size: 12px; color: var(--color-muted-text); }',
    '.ft-stage-keys { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-block-start: 12px; }',
    '.ft-screen .ft-stage-key { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; column-gap: 8px; min-inline-size: 0; padding: 8px 10px; border: 0; border-radius: 14px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); text-align: start; font-size: 13px; transition: box-shadow 0.2s; }',
    '.ft-screen .ft-stage-key[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--color-primary); }',
    '.ft-stage-key > i { grid-row: span 2; inline-size: 10px; block-size: 10px; border-radius: 3px; }',
    '.ft-stage-key > span { overflow-wrap: anywhere; }',
    '.ft-stage-key > strong { font-family: var(--font-numerals); font-size: 15px; }',
    '.ft-stage-key[data-s="0"] > i { background: var(--color-warning); }',
    '.ft-stage-key[data-s="1"] > i { background: color-mix(in srgb, var(--color-primary) 50%, var(--color-background)); }',
    '.ft-stage-key[data-s="2"] > i { background: var(--color-primary); }',
    '.ft-stage-key[data-s="3"] > i { background: var(--color-secondary); }',
    '.ft-nights { position: relative; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); align-items: end; gap: 10px; block-size: 96px; margin-block-start: 14px; }',
    '.ft-nights > span { display: block; border-radius: 8px 8px 3px 3px; background: color-mix(in srgb, var(--color-secondary) 55%, transparent); transform-origin: 50% 100%; }',
    '.ft-nights > span[data-last] { background: var(--color-secondary); }',
    '.ft-nights[data-enter] > span { animation: ft-grow 0.4s cubic-bezier(0.3, 0.7, 0.2, 1) both; }',
    '.ft-plan-line { position: absolute; inset-inline: 0; border-block-start: 1.5px dashed color-mix(in srgb, var(--color-on-surface) 45%, transparent); pointer-events: none; }',
    '.ft-night-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 10px; margin-block-start: 6px; text-align: center; font-size: 12px; color: var(--color-muted-text); }',
    '.ft-legend-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; margin-block-start: 10px; font-size: 13px; color: var(--color-muted-text); }',
    '.ft-warn { color: var(--color-warning); }',

    // Trends
    '.ft-trend-head { display: grid; gap: 2px; }',
    '.ft-trend-head .ft-big { font-size: 30px; }',
    '.ft-delta { justify-self: start; padding: 2px 8px; border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 13%, transparent); }',
    '.ft-delta[data-down] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 14%, transparent); }',
    '.ft-trend { position: relative; display: grid; align-items: end; gap: 6px; block-size: 150px; margin-block-start: 14px; }',
    '.ft-trend[data-n="7"] { grid-template-columns: repeat(7, minmax(0, 1fr)); }',
    '.ft-trend[data-n="30"] { grid-template-columns: repeat(30, minmax(0, 1fr)); gap: 2px; }',
    '.ft-screen .ft-bar { display: flex; align-items: flex-end; block-size: 100%; min-inline-size: 0; padding: 0; border: 0; border-radius: 6px; background: none; }',
    '.ft-bar > span { display: block; inline-size: 100%; border-radius: 7px 7px 3px 3px; background: color-mix(in srgb, var(--color-primary) 38%, transparent); transform-origin: 50% 100%; transition: background-color 0.2s; }',
    '.ft-trend[data-n="30"] .ft-bar > span { border-radius: 3px 3px 1px 1px; }',
    '.ft-bar[data-goal] > span { background: color-mix(in srgb, var(--color-primary) 75%, transparent); }',
    '.ft-bar[aria-pressed="true"] > span { background: var(--color-accent-text); }',
    '.ft-trend[data-enter] .ft-bar > span { animation: ft-grow 0.4s cubic-bezier(0.3, 0.7, 0.2, 1) both; }',
    '@keyframes ft-grow { from { transform: scaleY(0); } }',
    '.ft-goal-line { position: absolute; inset-inline: 0; border-block-start: 1.5px dashed color-mix(in srgb, var(--color-on-surface) 45%, transparent); pointer-events: none; }',
    '.ft-trend-axis { display: grid; gap: 6px; margin-block-start: 6px; font-family: var(--font-numerals); font-size: 12px; color: var(--color-muted-text); text-align: center; }',
    '.ft-trend-axis[data-n="7"] { grid-template-columns: repeat(7, minmax(0, 1fr)); }',
    '.ft-trend-axis[data-n="30"] { grid-template-columns: repeat(30, minmax(0, 1fr)); gap: 2px; text-align: start; }',
    '.ft-trend-axis > span { white-space: nowrap; overflow: visible; }',
    '.ft-metric-chips { margin-block: 4px 14px; }',
    '.ft-badges { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 6px; margin: 0 16px 22px; padding: 16px 8px; border-radius: 22px; background: var(--color-background); }',
    '.ft-screen .ft-badge { display: grid; justify-items: center; align-content: start; gap: 6px; min-inline-size: 0; padding: 4px 2px; border: 0; border-radius: 16px; background: none; font-size: 13px; font-weight: 600; line-height: 1.3; text-align: center; transition: transform 0.15s; }',
    '.ft-screen .ft-badge:active { transform: scale(0.95); }',
    '.ft-badge > span:last-child { overflow-wrap: anywhere; }',
    '.ft-medal { position: relative; display: grid; place-items: center; inline-size: 62px; block-size: 62px; border-radius: 50%; color: var(--color-on-primary); background: var(--color-primary); box-shadow: inset 0 0 0 3px color-mix(in srgb, var(--color-background) 40%, transparent), inset 0 -8px 14px -6px color-mix(in srgb, var(--color-neutral-950) 35%, transparent), var(--shadow-md); }',
    '.ft-medal .dv-glyph { inline-size: 30px; block-size: 30px; }',
    '.ft-badge[data-locked] .ft-medal, .ft-badge-big[data-locked] .ft-medal { filter: grayscale(1); opacity: 0.5; }',
    '.ft-badge[data-locked] > span:last-child { color: var(--color-muted-text); }',

    // Profile and devices
    '.ft-me-hero { display: grid; justify-items: center; gap: 4px; margin: 0 16px 22px; text-align: center; }',
    '.ft-me-hero > strong { font-size: 22px; font-weight: 700; overflow-wrap: anywhere; }',
    '.ft-me-hero > span:last-child { font-size: 15px; color: var(--color-muted-text); }',
    '.ft-seg-gap { margin-block-end: 22px; }',
    '.ft-battery { display: inline-block; flex: none; inline-size: 26px; block-size: 13px; padding: 1.5px; border-radius: 4px; border: 1.2px solid color-mix(in srgb, currentColor 45%, transparent); }',
    '.ft-battery > span { display: block; block-size: 100%; border-radius: 2px; background: var(--color-success); }',
    '.ft-battery-row { display: inline-flex; align-items: center; gap: 8px; }',

    // The sign-in screen
    '.ft-signin { padding-block: var(--dv-top) var(--dv-bottom); background: var(--color-background); }',
    '.ft-signin-body { display: flex; flex: 1; flex-direction: column; justify-content: safe center; align-items: center; gap: 12px; min-block-size: 0; overflow-y: auto; padding: 12px 28px; text-align: center; }',
    '.ft-signin-body .ft-rings { inline-size: 120px; block-size: 120px; animation: ft-pop 0.45s cubic-bezier(0.3, 0.8, 0.4, 1.25); }',
    '.ft-signin-body h2 { margin: 8px 0 0; font-family: var(--font-heading); font-size: 34px; font-weight: 700; }',
    '.ft-signin-body p { margin: 0; font-size: 17px; color: var(--color-muted-text); }',
    '.ft-signin-foot { display: grid; flex: none; align-self: stretch; gap: 8px; padding: 8px 0 14px; }',

    // The banner
    '.ft-banner-icon { display: grid; place-items: center; flex: none; inline-size: 38px; block-size: 38px; border-radius: 10px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.ft-banner-icon .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.ft-banner-text { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.ft-banner-text > span:last-child { overflow-wrap: anywhere; }',
    '.ft-banner-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }',
    '.ft-banner-head > span { flex: none; font-size: 13px; color: var(--color-muted-text); }',
    '.ft-banner-head strong { min-inline-size: 0; overflow-wrap: anywhere; }'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    // What this drawing animates; a later redraw (a key press, a new identity) does not play it again.
    var fx = S.fx || {};
    S.fx = null;
    var quiet = false; // true while the page that leaves is drawn: it keeps no memory and starts no timer
    var after = []; // work for when the drawing is on screen
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (ctx.live) stopTimers();
    // The app kit (scenes/app-kit.js): the identity's app shell decides the platform (iOS, Android, the unified
    // look), the navigation, the header, the sheets, the lists, swipe, refresh and haptics; CL names the blocks' classes.
    var kit = ctx.app;
    var CL = kit.cls;
    var md = kit.md;
    var shell = kit.shell;

    /* ---------- helpers ---------- */

    function key(node, k) {
      if (k) node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      return key(b, k);
    }
    // The identity's button. The kit gives the phone's keys the text's color and font (.ios-screen button), which
    // outranks the recipe's own rule; a label inside that carries the recipe's class brings them back.
    function recipe(label, k) {
      var b = key(ctx.button(label), k);
      if (b.classList && b.classList.contains('hw-btn')) {
        var face = el('span', 'hw-btn ft-face');
        while (b.firstChild) face.appendChild(b.firstChild);
        b.appendChild(face);
      }
      if (b.tagName === 'BUTTON') b.type = 'button';
      return b;
    }
    function round(icon, label, k, onClick) {
      return kit.round(label, icon, onClick, { k: k });
    }
    // The back key: iOS's chevron, Material's arrow.
    function backKey(onClick, k) {
      var b = round(md && H.devices ? H.devices.glyph('back') : ctx.icon('chevron'), T.back, k || 'back', onClick);
      if (!md) b.classList.add('ft-back');
      return b;
    }
    function fill(s, values) {
      return s.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
      });
    }
    function n0(v) {
      return ctx.num(Math.round(v));
    }
    function n1(v) {
      return ctx.num(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    }
    function n2(v) {
      return ctx.num(v, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    function pct(v) {
      return ctx.num(v, { style: 'percent', maximumFractionDigits: 0 });
    }
    function two(v) {
      return ctx.num(v, { minimumIntegerDigits: 2, useGrouping: false });
    }
    function clockText(ms) {
      var t = Math.floor(ms / 1000);
      var h = Math.floor(t / 3600);
      var m = Math.floor(t / 60) % 60;
      return (h ? ctx.num(h) + ':' + two(m) : two(m)) + ':' + two(t % 60);
    }
    function tod(min) {
      min = ((Math.round(min) % 1440) + 1440) % 1440;
      var h = Math.floor(min / 60);
      return ctx.num(h % 12 || 12) + ':' + two(min % 60) + ' ' + T.ampm[h < 12 ? 0 : 1];
    }
    function hourLabel(h) {
      return fill(T.hour, { h: ctx.num(h % 12 || 12), p: T.ampm[h < 12 ? 0 : 1] });
    }
    function dur(min) {
      min = Math.round(min);
      var h = Math.floor(min / 60);
      return h ? fill(T.hm, { h: ctx.num(h), m: ctx.num(min % 60) }) : fill(T.m, { m: ctx.num(min) });
    }
    function distU(km) {
      return S.units ? km * 0.621371 : km;
    }
    function distText(km, short) {
      var v = distU(km);
      return (short ? ctx.num(v, { maximumFractionDigits: 1 }) : n1(v)) + ' ' + T.units[S.units];
    }
    function paceText(secPerKm) {
      if (!secPerKm || !isFinite(secPerKm)) return '–';
      var s = Math.round(S.units ? secPerKm * 1.609344 : secPerKm);
      return ctx.num(Math.floor(s / 60)) + ':' + two(s % 60);
    }
    function dateOf(d) {
      return fill(T.date, { day: T.days[d], n: ctx.num(24 + d) });
    }
    // A day of November: its weekday (30 November is a Sunday).
    function monthDate(n) {
      return fill(T.date, { day: T.days[(((n - 30) % 7) + 13) % 7], n: ctx.num(n) });
    }
    // A list in the shell's style; the lists that are plain on iOS (ios-list--plain) are plain on Material too.
    function list(cls) {
      var plain = /ios-list--plain/.test(cls || '');
      return kit.ul({
        className: md && plain ? cls.replace('ios-list--plain', '').trim() : cls,
        style: md && plain ? 'plain' : null
      });
    }
    function item(ul, node) {
      var li = el('li');
      li.appendChild(node);
      ul.appendChild(li);
      return li;
    }
    function tile(icon, tone) {
      var t = el('span', CL.lead);
      if (tone && tone !== 'primary') t.setAttribute('data-tone', tone);
      t.setAttribute('aria-hidden', 'true');
      t.appendChild(icon);
      return t;
    }
    // iOS's chevron at the end of a row that opens something (Material's rows have none).
    function chev() {
      if (!CL.chev) return document.createTextNode('');
      var c = el('span', CL.chev);
      c.setAttribute('aria-hidden', 'true');
      c.appendChild(ctx.icon('chevron'));
      return c;
    }
    function cellMain(text, sub, id) {
      var m = el('span', CL.main);
      var l = el('span', md ? CL.title : null, text);
      if (id) l.id = id;
      m.appendChild(l);
      if (sub) m.appendChild(el('span', CL.sub, sub));
      return m;
    }
    function caption(text, id) {
      var c = el('p', CL.caption, text);
      if (id) c.id = id;
      return c;
    }
    function section(title) {
      var s = el('div', 'ft-section');
      s.appendChild(el('h3', null, title));
      return s;
    }
    function switchCell(on, label, sub, k, icon, tone, onFlip, disabled) {
      var c = el('div', CL.cell);
      if (icon) c.appendChild(tile(icon, tone));
      c.appendChild(cellMain(label, sub, 'ft-l-' + k));
      var sw = kit.switch(on, { labelledby: 'ft-l-' + k, k: k, onChange: onFlip });
      if (disabled) sw.disabled = true;
      c.appendChild(sw);
      return c;
    }
    // A filter chip: this example's on iOS, Material's (a check when chosen) on Android and in the unified look.
    function chip(label, k, on) {
      var b = button(md ? 'md-chip' : 'ft-chip', md ? null : label, k);
      if (md) {
        b.appendChild(glyph('check'));
        b.appendChild(el('span', null, label));
      }
      b.setAttribute('aria-pressed', String(!!on));
      return b;
    }
    function empty(words, icon) {
      var e = el('div', 'ft-empty');
      e.setAttribute('role', 'status');
      if (icon) e.appendChild(kit.emptyIcon(icon, words[0]));
      e.appendChild(el('strong', null, words[0]));
      e.appendChild(el('span', null, words[1]));
      return e;
    }
    function busy(b, text) {
      b.disabled = true;
      b.setAttribute('aria-busy', 'true');
      b.textContent = '';
      var s = el('span', 'ft-spin');
      s.setAttribute('aria-hidden', 'true');
      b.appendChild(s);
      b.appendChild(el('span', null, text));
    }
    function progress(f, label) {
      var p = el('span', 'ft-progress');
      p.setAttribute('role', 'progressbar');
      p.setAttribute('aria-valuemin', '0');
      p.setAttribute('aria-valuemax', '100');
      p.setAttribute('aria-valuenow', String(Math.round(Math.min(1, f) * 100)));
      if (label) p.setAttribute('aria-label', label);
      var bar = el('span');
      bar.style.inlineSize = Math.round(Math.min(1, Math.max(0, f)) * 100) + '%';
      p.appendChild(bar);
      return p;
    }
    // Keys in a radio group: one tab stop, the arrows move the choice.
    function radios(keys, current, onPick) {
      keys.forEach(function (b, i) {
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(current === i));
        b.tabIndex = current === i ? 0 : -1;
        b.addEventListener('keydown', function (e) {
          var by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          onPick((i + by + keys.length) % keys.length, true);
        });
      });
    }
    // An iOS stepper: «−» and «+» inside the limits; at a limit the focus moves to the other key.
    function stepper(k, name, value, lim, onSet) {
      var box = el('div', 'ft-stepper');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', name);
      [
        [-1, 'minus', fill(T.less, { name: name }), value <= lim[0]],
        [1, 'plus', fill(T.more, { name: name }), value >= lim[1]]
      ].forEach(function (d) {
        var b = button(null, null, k + (d[0] < 0 ? '-less' : '-more'));
        b.setAttribute('aria-label', d[2]);
        b.appendChild(glyph(d[1]));
        b.disabled = d[3];
        b.addEventListener('click', function () {
          var v = Math.round((value + d[0] * lim[2]) * 100) / 100;
          v = Math.max(lim[0], Math.min(lim[1], v));
          var edge = v <= lim[0] || v >= lim[1];
          onSet(v, edge ? k + (d[0] < 0 ? '-more' : '-less') : null);
        });
        box.appendChild(b);
      });
      return box;
    }
    function svg(tag, attrs) {
      var n = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (a) {
        n.setAttribute(a, String(attrs[a]));
      });
      return n;
    }

    /* ---------- the numbers ---------- */

    function todayOf(s) {
      var w = WEEK[6];
      return {
        move: w.move + s.extra.move,
        ex: w.ex + s.extra.ex,
        stand: w.stand,
        steps: w.steps + s.extra.steps,
        km: w.km + s.extra.km
      };
    }
    function dayData(d) {
      return d === 6 ? todayOf(S) : WEEK[d];
    }
    function ringVals(v) {
      return [v.move, v.ex, v.stand];
    }
    function goalOf(i, s) {
      var g = (s || S).goals;
      return [g.move, g.ex, g.stand][i];
    }
    // Which of today's rings (and the water) are closed: a change that closes one says so in a banner.
    function closedOf(s) {
      var v = ringVals(todayOf(s));
      return [v[0] >= s.goals.move, v[1] >= s.goals.ex, v[2] >= s.goals.stand, s.water >= s.goals.water];
    }
    function celebrate(s, before) {
      var now = closedOf(s);
      for (var i = 0; i < 4; i++)
        if (now[i] && !before[i]) {
          banner(s, i === 3 ? 'water' : 'ring', i, 0);
          return true;
        }
      return false;
    }
    function hourly(d, total) {
      var w =
        d === 6
          ? TODAY_W
          : DAY_W.map(function (x, h) {
              return x * (1 + 0.5 * Math.sin(d * 2.3 + h * 1.9));
            });
      var sum = w.reduce(function (a, b) {
        return a + b;
      }, 0);
      var out = [];
      for (var h = 0; h < 24; h++) out.push(h < w.length ? Math.round((w[h] / sum) * total) : 0);
      return out;
    }
    function allRecords() {
      return S.records.concat(HIST);
    }
    function record(id) {
      var all = allRecords();
      for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
      return null;
    }
    function runKm() {
      return allRecords().reduce(function (a, r) {
        return a + (W[r.w].cat === 1 ? r.km : 0);
      }, CHALLENGE.before);
    }
    function elapsed(sess) {
      return sess.acc + (sess.since ? Date.now() - sess.since : 0);
    }
    function liveNumbers(wi, t) {
      var w = W[wi];
      var ramp = 1 - Math.exp(-t / 80);
      return {
        hr: REST + (w.hr - REST) * ramp + Math.sin(t / 6) * 2.5 * ramp,
        km: w.dist ? t / w.pace : 0,
        pace: w.dist && t > 8 ? w.pace * (1 + 0.035 * Math.sin(t / 17)) : 0,
        kcal: (t / 60) * w.kcal * (0.55 + 0.45 * ramp),
        avg: t > 1 ? REST + (w.hr - REST) * (1 - (80 / t) * (1 - Math.exp(-t / 80))) : REST
      };
    }
    function tracePathOf(wi, t) {
      var n = 46;
      var span = 90;
      var d = [];
      for (var i = 0; i < n; i++) {
        var at = Math.max(0, t - span + (span * i) / (n - 1));
        var hr = liveNumbers(wi, at).hr + Math.sin(at * 1.7) * 1.6 * (at > 0 ? 1 : 0);
        d.push((i ? 'L' : 'M') + ((120 * i) / (n - 1)).toFixed(1) + ' ' + (56 - ((hr - 60) / 130) * 52).toFixed(1));
      }
      return d.join(' ');
    }
    function zoneOf(hr) {
      return hr < 114 ? 0 : hr < 133 ? 1 : hr < 152 ? 2 : hr < 171 ? 3 : 4;
    }
    function goalAmount(sess) {
      if (sess.goal === 1) return sess.amount * 60;
      return sess.amount;
    }
    function goalProgress(sess, t, m) {
      if (!sess.goal) return 0;
      var have = sess.goal === 1 ? t : sess.goal === 2 ? m.km : m.kcal;
      return have / goalAmount(sess);
    }
    function goalText(kind, amount) {
      if (kind === 1) return dur(amount);
      if (kind === 2) return n1(distU(amount)) + ' ' + T.units[S.units];
      return n0(amount) + ' ' + T.setup.amounts[3];
    }
    function liveOn() {
      return S.devices[0].on && (S.hrLive === null ? !reduce : S.hrLive);
    }
    function deviceName(i) {
      return fill(T.device.names[i], { n: ctx.num(DEVICES[i].n) });
    }
    function ago(min) {
      if (min < 1) return T.device.ago[0];
      if (min < 60) return fill(T.device.ago[1], { n: ctx.num(min) });
      return fill(T.device.ago[2], { n: ctx.num(Math.round(min / 60)) });
    }

    /* ---------- moving around ---------- */

    // The page on screen: signed out, the screen on top of the stack, or the tab.
    function here() {
      if (S.out) return { out: true };
      if (S.stack.length) return S.stack[S.stack.length - 1];
      return { tab: S.tab };
    }
    // One change and its effects in one drawing: { page: 'push' | 'pop' | 'tab' | 'fade' | 'cover', sheet, alert,
    // rings, chart, glass, focus: the data-k that gets the focus }.
    function go(change, effects) {
      var before = here();
      ctx.set(function (s) {
        if (typeof change === 'function') change(s);
        else if (change)
          Object.keys(change).forEach(function (k) {
            s[k] = change[k];
          });
        var f = (s.fx = s.fx || {});
        Object.keys(effects || {}).forEach(function (k) {
          f[k] = effects[k];
        });
        if (f.page === 'push' || f.page === 'pop') f.from = before;
      });
    }
    function banner(s, kind, i, n) {
      s.bannerSeq = (s.bannerSeq || 0) + 1;
      var id = s.bannerSeq;
      s.banner = id;
      s.bannerKind = kind;
      s.bannerI = i || 0;
      s.bannerN = n || 0;
      s.bannerOut = false;
      s.fx = s.fx || {};
      s.fx.banner = true;
      ctx.later(3600, function (st) {
        if (st.banner === id) st.bannerOut = true;
      });
      ctx.later(4000, function (st) {
        if (st.banner === id) {
          st.banner = 0;
          st.bannerOut = false;
        }
      });
    }
    function push(route, from, focus) {
      route.from = from;
      go(
        function (s) {
          s.stack.push(route);
          s.sheet = null;
        },
        { page: 'push', focus: focus || 'back' }
      );
    }
    function pop() {
      var top = S.stack[S.stack.length - 1];
      go(
        function (s) {
          s.stack.pop();
        },
        { page: 'pop', focus: top && top.from }
      );
    }
    function switchTab(i, focus) {
      if (i === S.tab) {
        if (S.stack.length)
          go(
            function (s) {
              s.stack = [];
            },
            { page: 'pop', focus: focus }
          );
        return;
      }
      go(
        function (s) {
          s.tab = i;
          s.stack = [];
          s.sheet = null;
        },
        { page: 'tab', focus: focus, rings: i === 0, chart: i === 3 }
      );
    }
    function openSheet(sheet, from, focus) {
      go(
        function (s) {
          s.sheet = sheet;
          s.alert = null;
          s.ret = from;
        },
        { sheet: true, focus: focus }
      );
    }
    function closeSheet() {
      go({ sheet: null }, { focus: S.ret });
    }
    function openAlert(alert, from, focus) {
      go(
        function (s) {
          s.alert = alert;
          s.sheet = null;
          if (from) s.ret = from;
        },
        { alert: true, focus: focus }
      );
    }
    function closeAlert() {
      go({ alert: null }, { focus: S.ret });
    }
    function setWater(n) {
      n = Math.max(0, Math.min(16, n));
      var grew = n > S.water;
      go(
        function (s) {
          var before = closedOf(s);
          s.water = n;
          celebrate(s, before);
        },
        grew ? { glass: n - 1 } : {}
      );
    }
    function connect(d) {
      go(function (s) {
        s.devices[d].busy = true;
      });
      ctx.later(900, function (s) {
        if (!s.devices[d].busy) return;
        s.devices[d].busy = false;
        s.devices[d].on = true;
        s.devices[d].sync = 0;
        banner(s, 'connected', d, 0);
      });
    }
    function startSession(i, from, quick) {
      var P = S.setup;
      var kinds = W[i].dist ? [0, 1, 2, 3] : [0, 1, 3];
      var kind = quick || kinds.indexOf(P.goal) === -1 ? 0 : P.goal;
      var amount = kind === 1 ? P.time : kind === 2 ? (S.units ? P.dist * 1.609344 : P.dist) : P.kcal;
      go(
        function (s) {
          s.session = { w: i, acc: 0, since: Date.now(), locked: false, goal: kind, amount: amount, hit: false };
          s.stack.push({ to: 'live', from: from });
          s.sheet = null;
        },
        { page: 'cover', focus: 'live-pause' }
      );
    }
    function finish() {
      var L = S.session;
      if (!L) return;
      var ms = elapsed(L);
      var w = W[L.w];
      var m = liveNumbers(L.w, ms / 1000);
      var id = S.seq;
      var rec = {
        id: id,
        w: L.w,
        day: 0,
        start: NOW - Math.round(ms / 60000),
        ms: ms,
        km: w.dist ? m.km : 0,
        kcal: m.kcal,
        hr: Math.round(m.avg),
        elev: w.route ? Math.round(m.km * 9) : 0,
        seed: id
      };
      go(
        function (s) {
          var before = closedOf(s);
          s.records.unshift(rec);
          s.seq++;
          s.extra.ex += Math.round(ms / 60000);
          s.extra.move += Math.round(m.kcal);
          if (w.cat === 1 || w.cat === 2) {
            s.extra.km += rec.km;
            s.extra.steps += Math.round(rec.km * 1300);
          }
          s.session = null;
          s.alert = null;
          s.stack = [{ to: 'summary', id: id, done: true }];
          if (!celebrate(s, before)) banner(s, 'saved', rec.w, ms);
        },
        { page: 'push', focus: 'sum-done', route: true }
      );
    }

    /* ---------- drawings ---------- */

    var RADII = [43, 29, 15];
    // name: the rings of today, which go from where they were to where they are.
    function rings(fracs, cls, enter, name) {
      var s = svg('svg', { viewBox: '0 0 100 100', class: 'ft-rings' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
      s.setAttribute('focusable', 'false');
      if (enter) s.setAttribute('data-enter', 'true');
      var g = svg('g', { transform: 'rotate(-90 50 50)' });
      fracs.forEach(function (f, i) {
        g.appendChild(svg('circle', { cx: 50, cy: 50, r: RADII[i], class: 'ft-track ft-ring-' + i }));
        var v = Math.max(0, Math.min(1, f));
        if (v <= 0) return;
        var arc = svg('circle', {
          cx: 50,
          cy: 50,
          r: RADII[i],
          class: 'ft-arc ft-ring-' + i,
          pathLength: 100,
          'stroke-dasharray': '100 100',
          'stroke-dashoffset': (100 - v * 100).toFixed(2),
          'data-value': Math.round(f * 100)
        });
        if (name && !enter)
          kit.fill(arc, name + '-' + i, v * 100, function (x) {
            arc.setAttribute('stroke-dashoffset', (100 - x).toFixed(2));
          });
        g.appendChild(arc);
      });
      s.appendChild(g);
      return s;
    }
    function fracsOf(v) {
      return ringVals(v).map(function (x, i) {
        return x / goalOf(i);
      });
    }
    function barsSvg(vals, cls, now) {
      var n = vals.length;
      var max = Math.max.apply(null, vals.concat([1]));
      var s = svg('svg', {
        viewBox: '0 0 ' + n * 10 + ' 44',
        preserveAspectRatio: 'none',
        class: 'ft-chart ft-bars ft-flip ' + cls,
        'aria-hidden': 'true'
      });
      vals.forEach(function (v, i) {
        var h = v > 0 ? Math.max(2, (v / max) * 42) : 1;
        var r = svg('rect', { x: i * 10 + 1.5, y: 44 - h, width: 7, height: h, rx: 1.5 });
        if (v > 0 && (now < 0 || i <= now)) r.setAttribute('data-on', 'true');
        s.appendChild(r);
      });
      return s;
    }
    function sparkSvg(vals) {
      var total = 0;
      var cum = vals.map(function (v) {
        total += v;
        return total;
      });
      var max = Math.max(total, 1);
      var pts = cum.map(function (c, i) {
        return [((i + 1) / cum.length) * 100, 40 - (c / max) * 36];
      });
      var line =
        'M0 40 ' +
        pts
          .map(function (p) {
            return 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
          })
          .join(' ');
      var s = svg('svg', {
        viewBox: '0 0 100 40',
        preserveAspectRatio: 'none',
        class: 'ft-chart ft-spark ft-flip',
        'aria-hidden': 'true'
      });
      s.appendChild(svg('path', { class: 'ft-area', d: line + ' L100 40 Z' }));
      s.appendChild(svg('path', { class: 'ft-line', d: line }));
      return s;
    }
    function beatPath(vals) {
      return vals
        .map(function (v, i) {
          var x = (i / (vals.length - 1)) * 120;
          var y = 44 - ((v - 52) / 50) * 40;
          return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        })
        .join(' ');
    }
    function nextBeat(vals) {
      var last = vals[vals.length - 1];
      var v = last + (Math.random() - 0.5) * 7 + (72 - last) * 0.18;
      return Math.max(58, Math.min(96, v));
    }

    /* ---------- the pages ---------- */

    // A page: the nav bar (glass round keys over the content) and its scrolling content.
    // A page: the shell's header (iOS's glass round keys over the content, Material's top app bar) and its scrolling
    // content (app.body: pull to refresh where o.onRefresh is given). A tab's page (o.large) has its large title in the
    // page when the shell's header is large (o.kicker above it), else the bar holds the title; a pushed page has its
    // title in the bar.
    function page(name, o) {
      o = o || {};
      var p = el('div', 'ft-page');
      var big = !!o.large && shell.header === 'large';
      var bar = kit.header(o.title || o.large || '', {
        lead: o.lead,
        trail: o.trail,
        size: o.large ? shell.header : shell.header === 'large' ? 'inline' : shell.header
      });
      p.appendChild(bar);
      var sc = kit.body(null, { k: name, notabs: o.notabs, onRefresh: o.onRefresh });
      if (o.notabs) sc.classList.add('ios-scroll--notabs');
      if (o.kicker) sc.appendChild(el('p', 'ft-kicker', o.kicker));
      if (big) sc.appendChild(el('h2', CL.large, o.large));
      if (!quiet && ctx.live)
        sc.addEventListener(
          'scroll',
          function () {
            scrolls[name] = sc.scrollTop;
          },
          { passive: true }
        );
      p.appendChild(sc);
      return { node: p, scroll: sc };
    }

    function todayPage() {
      var me = button(CL.round + ' ft-me', T.me[1], 'me');
      me.setAttribute('aria-label', T.today.me);
      me.addEventListener('click', function () {
        switchTab(4, 'tab-4');
      });
      var p = page('today', { trail: [me], large: T.today.title, kicker: dateOf(6), onRefresh: synced });
      var sc = p.scroll;
      var fill0 = !quiet && ctx.live && (!ringsSeen || fx.rings);
      if (!quiet && ctx.live) ringsSeen = true;

      var week = el('div', 'ft-week');
      week.setAttribute('role', 'group');
      week.setAttribute('aria-label', T.today.week);
      WEEK.forEach(function (w, d) {
        var b = button('ft-day', null, 'day-' + d);
        b.setAttribute('aria-pressed', String(S.day === d));
        b.setAttribute('aria-label', dateOf(d));
        if (d === 6) b.setAttribute('data-today', 'true');
        var letter = el('span', null, T.short[d]);
        letter.setAttribute('aria-hidden', 'true');
        b.appendChild(letter);
        b.appendChild(rings(fracsOf(dayData(d)), null, false));
        var num = el('span', 'ft-day-n', ctx.num(24 + d));
        num.setAttribute('aria-hidden', 'true');
        b.appendChild(num);
        b.addEventListener('click', function () {
          if (S.day !== d) go({ day: d }, { rings: true });
        });
        week.appendChild(b);
      });
      sc.appendChild(week);

      var v = dayData(S.day);
      sc.appendChild(section(S.day === 6 ? T.today.activity[0] : fill(T.today.activity[1], { day: dateOf(S.day) })));
      var panel = el('div', 'ft-panel ft-rings-card');
      panel.appendChild(rings(fracsOf(v), 'ft-rings-big', fill0, quiet ? null : 'rings-' + S.day));
      var legend = el('ul', 'ft-legend');
      ringVals(v).forEach(function (x, i) {
        var li = el('li');
        li.setAttribute('data-ring', String(i));
        var lab = el('span', 'ft-legend-label ft-c-' + i, T.rings[i]);
        if (x >= goalOf(i)) {
          li.setAttribute('data-closed', 'true');
          lab.appendChild(ctx.icon('check'));
          var sr = el('span', 'ft-sr', T.today.closed);
          lab.appendChild(sr);
        }
        li.appendChild(lab);
        var val = el('span', 'ft-legend-value', n0(x) + '/' + n0(goalOf(i)));
        val.appendChild(el('small', null, ' ' + T.ringUnits[i]));
        li.appendChild(val);
        legend.appendChild(li);
      });
      panel.appendChild(legend);
      sc.appendChild(panel);

      // Steps (by hour), distance (as it added up), calories (every two hours).
      var tiles = el('div', 'ft-tiles');
      var hours = hourly(S.day, v.steps);
      var nowHour = S.day === 6 ? 9 : -1;
      function tileBox(cls, icon, label) {
        var t = el('div', 'ft-tile ' + cls);
        if (fx.rings && !reduce) t.setAttribute('data-enter', 'true');
        var l = el('span', 'ft-tile-label');
        l.appendChild(glyph(icon));
        l.appendChild(el('span', null, label));
        t.appendChild(l);
        tiles.appendChild(t);
        return t;
      }
      var st = tileBox('ft-tile--wide ft-tile--steps', 'steps', T.today.steps);
      var big = el('div', 'ft-big', n0(v.steps));
      big.setAttribute('data-metric', 'steps');
      big.appendChild(el('small', null, ' ' + T.today.stepsUnit));
      st.appendChild(big);
      st.appendChild(
        el('p', 'ft-sub', fill(T.today.stepsGoal, { n: n0(S.goals.steps) }) + ' · ' + pct(v.steps / S.goals.steps))
      );
      st.appendChild(barsSvg(hours, 'ft-bars--steps', nowHour));
      var axis = el('div', 'ft-axis');
      axis.setAttribute('aria-hidden', 'true');
      [0, 6, 12, 18].forEach(function (h) {
        axis.appendChild(el('span', null, hourLabel(h)));
      });
      st.appendChild(axis);

      var dt = tileBox('ft-tile--dist', 'route', T.today.distance);
      var dv = el('div', 'ft-big', n1(distU(v.km)));
      dv.setAttribute('data-metric', 'distance');
      dv.appendChild(el('small', null, ' ' + T.units[S.units]));
      dt.appendChild(dv);
      dt.appendChild(sparkSvg(hours.slice(0, S.day === 6 ? 10 : 24)));

      var kt = tileBox('ft-tile--kcal', 'flame', T.today.kcal);
      var kv = el('div', 'ft-big', n0(v.move));
      kv.setAttribute('data-metric', 'kcal');
      kv.appendChild(el('small', null, ' ' + T.ringUnits[0]));
      kt.appendChild(kv);
      var two12 = [];
      for (var i = 0; i < 12; i++) two12.push(hours[2 * i] + hours[2 * i + 1]);
      kt.appendChild(barsSvg(two12, 'ft-bars--kcal', S.day === 6 ? 4 : -1));
      sc.appendChild(tiles);

      sc.appendChild(section(T.today.nowTitle));
      sc.appendChild(coachCard());
      sc.appendChild(heartPanel());
      sc.appendChild(waterPanel());
      return p.node;
    }

    function coachCard() {
      var v = todayOf(S);
      var left = S.goals.ex - v.ex;
      var C = T.today.coach[left > 0 ? 0 : 1];
      var card = ctx.card(fill(C[0], { t: dur(left) }), C[1]);
      card.classList.add('ft-coach');
      var b = recipe(C[2], 'coach-go');
      b.addEventListener('click', function () {
        push({ to: 'workout', w: left > 0 ? 2 : 8 }, 'coach-go');
      });
      card.appendChild(b);
      return card;
    }

    function heartPanel() {
      var dev = S.devices[0];
      var panel = el('div', 'ft-panel ft-heart');
      var head = el('div', 'ft-panel-head');
      var running = liveOn();
      var heart = glyph('beat');
      heart.classList.add('ft-beat');
      if (running) heart.setAttribute('data-on', 'true');
      head.appendChild(heart);
      head.appendChild(el('span', 'ft-head-title', T.today.heart));
      panel.appendChild(head);
      if (!dev.on) {
        var off = el('div', 'ft-off');
        off.appendChild(el('strong', null, T.today.off[0]));
        off.appendChild(el('p', null, T.today.off[1]));
        var c = button(CL.btn + ' ' + CL.tonal + ' ft-small', T.today.off[2], 'hr-connect');
        if (dev.busy) busy(c, T.today.off[3]);
        c.addEventListener('click', function () {
          connect(0);
        });
        off.appendChild(c);
        panel.appendChild(off);
        return panel;
      }
      var toggle = round(glyph(running ? 'pause' : 'play'), T.today.live[running ? 0 : 1], 'hr-live', function () {
        go({ hrLive: !running });
      });
      toggle.classList.add('ft-mini');
      head.appendChild(toggle);
      if (!beats) {
        beats = [];
        for (var i = 0; i < 36; i++) beats.push(72 + Math.sin(i * 0.9) * 5 + Math.sin(i * 2.3) * 2);
      }
      var body = el('div', 'ft-heart-body');
      var bpm = el('div', 'ft-bpm');
      var strong = el('strong');
      var now = el('span', null, n0(beats[beats.length - 1]));
      now.setAttribute('data-live', 'bpm');
      strong.appendChild(now);
      strong.appendChild(el('small', null, ' ' + T.today.bpm));
      bpm.appendChild(strong);
      bpm.appendChild(el('span', 'ft-sub', fill(T.today.rest, { n: n0(58) })));
      body.appendChild(bpm);
      var line = svg('svg', {
        viewBox: '0 0 120 48',
        preserveAspectRatio: 'none',
        class: 'ft-heart-line ft-flip',
        'aria-hidden': 'true'
      });
      line.setAttribute('focusable', 'false');
      var path = svg('path', { d: beatPath(beats), 'data-live': 'line' });
      line.appendChild(path);
      line.appendChild(svg('path', { d: 'M0 ' + (44 - ((72 - 52) / 50) * 40).toFixed(1) + ' H120' }));
      body.appendChild(line);
      panel.appendChild(body);
      var status = el('p', 'ft-status');
      var dot = el('span', 'ft-dot');
      if (!running) dot.setAttribute('data-off', 'true');
      status.appendChild(dot);
      status.appendChild(el('span', null, running ? fill(T.today.linked, { name: deviceName(0) }) : T.today.paused));
      panel.appendChild(status);
      // While it reads, the line and the number change in place (no redraw).
      if (running && !quiet && ctx.live)
        after.push(function () {
          var id = root.setInterval(function () {
            if (!path.isConnected) {
              root.clearInterval(id);
              return;
            }
            beats.push(nextBeat(beats));
            beats.shift();
            path.setAttribute('d', beatPath(beats));
            now.textContent = n0(beats[beats.length - 1]);
          }, 900);
          timers.hr = id;
        });
      return panel;
    }

    function waterPanel() {
      var goal = S.goals.water;
      var panel = el('div', 'ft-panel ft-water');
      var head = el('div', 'ft-panel-head');
      var dropIcon = glyph('drop');
      dropIcon.classList.add('ft-c-2');
      head.appendChild(dropIcon);
      head.appendChild(el('span', 'ft-head-title', T.today.water));
      var count = el('span', 'ft-value', ctx.num(S.water) + '/' + ctx.num(goal) + ' ');
      count.setAttribute('data-water', String(S.water));
      count.appendChild(el('small', null, T.today.glasses));
      head.appendChild(count);
      panel.appendChild(head);
      panel.appendChild(el('p', 'ft-sub', fill(T.today.ml, { n: n0(S.water * 250), g: n0(goal * 250) })));
      var row = el('div', 'ft-glasses');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', T.today.glassesLabel);
      var n = S.water >= goal ? Math.min(16, Math.max(goal, S.water + 1)) : goal;
      for (var i = 0; i < n; i++)
        (function (i) {
          var g = button('ft-glass', null, 'glass-' + i);
          g.setAttribute('aria-pressed', String(i < S.water));
          g.setAttribute('aria-label', fill(T.today.glass, { n: ctx.num(i + 1), g: ctx.num(goal) }));
          if (i >= goal) g.setAttribute('data-extra', 'true');
          if (fx.glass === i) g.setAttribute('data-pop', 'true');
          g.appendChild(el('span'));
          g.addEventListener('click', function () {
            setWater(i === S.water - 1 ? i : i + 1);
          });
          row.appendChild(g);
        })(i);
      panel.appendChild(row);
      panel.appendChild(el('p', 'ft-sub', T.today.waterHint));
      var keys = el('div', 'ft-water-keys');
      var add = button(CL.btn + ' ' + CL.tonal + ' ft-small', null, 'water-add');
      add.appendChild(glyph('plus'));
      add.appendChild(el('span', null, T.today.add));
      add.disabled = S.water >= 16;
      add.addEventListener('click', function () {
        setWater(S.water + 1);
      });
      keys.appendChild(add);
      var less = round(glyph('minus'), T.today.remove, 'water-remove', function () {
        setWater(S.water - 1);
      });
      less.classList.add('ft-mini');
      less.disabled = S.water <= 0;
      keys.appendChild(less);
      panel.appendChild(keys);
      return panel;
    }

    // A recent workout's row actions (swipe on in the app shell; the keys rec-<id>-more and rec-<id>-act-N): do it
    // again at once, share its summary.
    function recActions(r) {
      var from = 'rec-' + r.id + '-more';
      return [
        {
          label: T.workouts.swipe[0],
          icon: glyph('play'),
          tone: 'primary',
          run: function () {
            startSession(r.w, from, true);
          }
        },
        {
          label: T.workouts.swipe[1],
          icon: glyph('share'),
          run: function () {
            openSheet({ kind: 'share', id: r.id }, from, 'share-close');
          }
        }
      ];
    }
    // Pulling Today or Workouts down (or its «Refresh» key) syncs them with the watch (the first device connected).
    function synced(s) {
      var d = 0;
      while (d < s.devices.length - 1 && !s.devices[d].on) d++;
      s.devices[d].sync = 0;
      banner(s, 'synced', d, 0);
    }

    function workoutsPage() {
      var p = page('workouts', { large: T.workouts.title, onRefresh: synced });
      var sc = p.scroll;
      var chips = el('div', 'ft-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', T.workouts.catsLabel);
      T.workouts.cats.forEach(function (c, i) {
        var ch = chip(c, 'cat-' + i, S.cat === i);
        ch.addEventListener('click', function () {
          ctx.set({ cat: i });
        });
        chips.appendChild(ch);
      });
      sc.appendChild(chips);

      if (!S.cat || S.cat === 1) {
        var ran = runKm();
        var card = ctx.card(
          T.workouts.challenge[0],
          fill(T.workouts.challenge[1], { g: distText(CHALLENGE.goal, true), d: distText(ran, true) })
        );
        card.classList.add('ft-challenge');
        card.appendChild(progress(ran / CHALLENGE.goal, T.workouts.challenge[0]));
        sc.appendChild(card);
      }

      sc.appendChild(caption(T.workouts.start));
      var ul = list();
      W.forEach(function (w, i) {
        if (S.cat && w.cat !== S.cat) return;
        var li = el('li');
        var row = el('div', 'ft-wrow');
        var open = button(CL.cell, null, 'w-' + i);
        open.appendChild(tile(glyph(w.icon), TONES[w.cat]));
        open.appendChild(cellMain(T.workouts.list[i][0], T.workouts.list[i][1]));
        open.addEventListener('click', function () {
          push({ to: 'workout', w: i }, 'w-' + i);
        });
        row.appendChild(open);
        var start = button('ft-go', null, 'go-' + i);
        start.setAttribute('aria-label', fill(T.workouts.quick, { name: T.workouts.list[i][0] }));
        start.appendChild(glyph('play'));
        start.addEventListener('click', function () {
          startSession(i, 'go-' + i, true);
        });
        row.appendChild(start);
        li.appendChild(row);
        ul.appendChild(li);
      });
      sc.appendChild(ul);

      sc.appendChild(caption(T.workouts.recent));
      var recs = allRecords().filter(function (r) {
        return !S.cat || W[r.w].cat === S.cat;
      });
      if (recs.length) {
        var rl = list();
        recs.forEach(function (r) {
          var c = button(CL.cell, null, 'rec-' + r.id);
          c.appendChild(tile(glyph(W[r.w].icon), TONES[W[r.w].cat]));
          var line = W[r.w].dist
            ? distText(r.km) + ' · ' + clockText(r.ms)
            : clockText(r.ms) + ' · ' + n0(r.kcal) + ' ' + T.ringUnits[0];
          c.appendChild(cellMain(T.workouts.list[r.w][0], line));
          c.appendChild(el('span', 'ft-rec-when', T.rel[r.day]));
          c.appendChild(chev());
          c.addEventListener('click', function () {
            push({ to: 'summary', id: r.id }, 'rec-' + r.id);
          });
          rl.appendChild(kit.swipeRow(c, { k: 'rec-' + r.id, title: T.workouts.list[r.w][0], actions: recActions(r) }));
        });
        sc.appendChild(rl);
      } else sc.appendChild(empty(T.workouts.none, 'search'));
      return p.node;
    }

    function setupPage(i) {
      var w = W[i];
      var U = T.setup;
      var P = S.setup;
      var p = page('setup-' + i, { lead: [backKey(pop)], title: T.workouts.list[i][0] });
      var sc = p.scroll;
      var hero = el('div', 'ft-hero');
      var icon = el('span', 'ft-hero-icon');
      if (TONES[w.cat] !== 'primary') icon.setAttribute('data-tone', TONES[w.cat]);
      if (fx.page === 'push' && !reduce) icon.setAttribute('data-enter', 'true');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(glyph(w.icon));
      hero.appendChild(icon);
      hero.appendChild(el('h2', null, T.workouts.list[i][0]));
      hero.appendChild(el('p', null, T.workouts.list[i][1]));
      sc.appendChild(hero);

      var kinds = w.dist ? [0, 1, 2, 3] : [0, 1, 3];
      var kind = kinds.indexOf(P.goal) === -1 ? 0 : P.goal;
      sc.appendChild(caption(U.goal, 'ft-goal-label'));
      var seg = el('div', CL.seg);
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-labelledby', 'ft-goal-label');
      var keys = kinds.map(function (g) {
        var b = button(null, U.goals[g], 'goal-' + g);
        b.addEventListener('click', function () {
          pick(kinds.indexOf(g));
        });
        seg.appendChild(b);
        return b;
      });
      function pick(at, moved) {
        go(
          function (s) {
            s.setup.goal = kinds[at];
          },
          moved ? { focus: 'goal-' + kinds[at] } : {}
        );
      }
      radios(keys, kinds.indexOf(kind), pick);
      sc.appendChild(seg);
      sc.appendChild(el('p', CL.foot + ' ft-gap', U.goalHint[kind]));
      if (kind) {
        var al = list();
        var lim = kind === 1 ? SETUP.time : kind === 2 ? SETUP.dist : SETUP.kcal;
        var val = kind === 1 ? P.time : kind === 2 ? P.dist : P.kcal;
        var c = el('div', CL.cell);
        c.appendChild(
          tile(glyph(kind === 1 ? 'alarm' : kind === 2 ? 'route' : 'flame'), kind === 3 ? 'danger' : 'info')
        );
        var shown =
          kind === 1 ? dur(val) : kind === 2 ? n1(val) + ' ' + T.units[S.units] : n0(val) + ' ' + U.amounts[3];
        var main = cellMain(U.goals[kind]);
        var v = el('span', 'ft-cell-value', shown);
        v.setAttribute('data-amount', String(val));
        main.appendChild(v);
        c.appendChild(main);
        c.appendChild(
          stepper('amount', U.goals[kind], val, lim, function (nv, focus) {
            go(
              function (s) {
                s.setup[kind === 1 ? 'time' : kind === 2 ? 'dist' : 'kcal'] = nv;
              },
              focus ? { focus: focus } : {}
            );
          })
        );
        item(al, c);
        sc.appendChild(al);
      }
      sc.appendChild(caption(U.options));
      var ol = list();
      function flip(name) {
        return function () {
          go(function (s) {
            s.setup[name] = !s.setup[name];
          });
        };
      }
      if (w.dist) {
        item(ol, switchCell(P.cues, U.cues, null, 'opt-cues', ctx.icon('bell'), 'warning', flip('cues')));
        item(ol, switchCell(P.auto, U.autoPause, null, 'opt-auto', glyph('pause'), 'neutral', flip('auto')));
      }
      var watch = S.devices[0].on;
      item(
        ol,
        switchCell(
          watch && P.heart,
          U.heart,
          watch ? deviceName(0) : U.noWatch,
          'opt-heart',
          glyph('heart'),
          'danger',
          flip('heart'),
          !watch
        )
      );
      sc.appendChild(ol);
      var go1 = recipe(U.start, 'setup-start');
      go1.classList.add('ft-start');
      go1.addEventListener('click', function () {
        startSession(i, 'setup-start', false);
      });
      sc.appendChild(go1);
      return p.node;
    }

    function livePage() {
      var L = S.session;
      var w = W[L.w];
      var V = T.live;
      var ms = elapsed(L);
      var t = ms / 1000;
      var m = liveNumbers(L.w, t);
      var paused = !L.since;
      var p = el('div', 'ft-page ft-live');
      p.setAttribute('data-paused', String(paused));
      var top = el('div', 'ft-live-top');
      var name = el('div', 'ft-live-name');
      name.appendChild(el('strong', null, T.workouts.list[L.w][0]));
      var pill = el('span', 'ft-pill', paused ? V.paused : V.running);
      pill.setAttribute('role', 'status');
      name.appendChild(pill);
      top.appendChild(name);
      p.appendChild(top);

      var main = el('div', 'ft-live-main');
      main.setAttribute('data-scroll', 'live');
      var clock = el('div', 'ft-clock', clockText(ms));
      clock.setAttribute('role', 'timer');
      clock.setAttribute('aria-label', V.elapsed);
      clock.setAttribute('dir', 'ltr');
      clock.setAttribute('data-live', 'time');
      main.appendChild(clock);
      var goalBar = null;
      if (L.goal) {
        var gbox = el('div', 'ft-goal');
        var f = goalProgress(L, t, m);
        gbox.appendChild(
          el('span', null, L.hit || f >= 1 ? V.goalDone : fill(V.goal, { g: goalText(L.goal, L.amount) }))
        );
        var pr = progress(f, fill(V.goal, { g: goalText(L.goal, L.amount) }));
        goalBar = pr;
        gbox.appendChild(pr);
        main.appendChild(gbox);
      }
      var grid = el('div', 'ft-metrics');
      var cells = {};
      function metric(k, label, value, unit) {
        var c = el('div', 'ft-metric');
        c.appendChild(el('span', null, label));
        var s = el('strong');
        var n = el('span', null, value);
        n.setAttribute('data-live', k);
        s.appendChild(n);
        if (unit) s.appendChild(el('small', null, ' ' + unit));
        c.appendChild(s);
        grid.appendChild(c);
        cells[k] = n;
      }
      if (w.dist) {
        metric('km', V.metrics[0], n2(distU(m.km)), T.units[S.units]);
        metric('pace', V.metrics[1], paceText(m.pace), '/' + T.units[S.units]);
      }
      metric('hr', V.metrics[2], n0(m.hr), T.today.bpm);
      metric('kcal', V.metrics[3], n0(m.kcal), T.ringUnits[0]);
      if (!w.dist) metric('avg', V.metrics[4], n0(m.avg), T.today.bpm);
      main.appendChild(grid);
      var z = zoneOf(m.hr);
      var zones = el('div', 'ft-zones');
      zones.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 5; i++) {
        var seg = el('span');
        seg.setAttribute('data-z', String(i));
        if (i === z) seg.setAttribute('data-on', 'true');
        zones.appendChild(seg);
      }
      main.appendChild(zones);
      var zl = el('p', 'ft-zone-label', fill(V.zone, { n: ctx.num(z + 1), name: V.zones[z] }));
      main.appendChild(zl);
      // The heart rate of the last minute and a half, moving as the workout goes on.
      var lc = el('div', 'ft-live-chart');
      lc.appendChild(el('span', null, T.summary.hrChart));
      var trace = svg('svg', {
        viewBox: '0 0 120 60',
        preserveAspectRatio: 'none',
        class: 'ft-flip',
        'aria-hidden': 'true'
      });
      trace.setAttribute('focusable', 'false');
      var tracePath = svg('path', { d: tracePathOf(L.w, t) });
      trace.appendChild(tracePath);
      lc.appendChild(trace);
      main.appendChild(lc);
      p.appendChild(main);

      var controls = el('div', 'ft-controls');
      function ctl(cls, k, icon, label, onClick, popup, name) {
        var box = el('div', 'ft-ctl ' + cls);
        var b = button(null, null, k);
        b.setAttribute('aria-label', name || label);
        b.appendChild(glyph(icon));
        if (popup) b.setAttribute('aria-haspopup', 'dialog');
        b.disabled = !!L.locked;
        b.addEventListener('click', onClick);
        box.appendChild(b);
        var l = el('span', null, label);
        l.setAttribute('aria-hidden', 'true');
        box.appendChild(l);
        controls.appendChild(box);
        return b;
      }
      ctl(
        'ft-ctl--end',
        'live-end',
        'stop',
        V.end,
        function () {
          openAlert({ kind: 'end' }, 'live-end', 'end-cancel');
        },
        true
      );
      ctl('ft-ctl--main', 'live-pause', paused ? 'play' : 'pause', paused ? V.resume : V.pause, function () {
        go(function (s) {
          var x = s.session;
          if (!x) return;
          if (x.since) {
            x.acc += Date.now() - x.since;
            x.since = 0;
          } else x.since = Date.now();
        });
      });
      ctl(
        'ft-ctl--lock',
        'live-lock',
        'lock',
        V.lock,
        function () {
          go(
            function (s) {
              if (s.session) s.session.locked = true;
            },
            { focus: 'live-unlock' }
          );
        },
        false,
        V.lockLabel
      );
      if (L.locked) {
        var veil = el('div', 'ft-lockveil');
        veil.appendChild(el('strong', null, V.locked[0]));
        veil.appendChild(el('span', null, V.locked[1]));
        var un = button(CL.btn + ' ' + CL.tonal + ' ft-small', null, 'live-unlock');
        un.appendChild(glyph('unlock'));
        un.appendChild(el('span', null, V.locked[2]));
        un.addEventListener('click', function () {
          go(
            function (s) {
              if (s.session) s.session.locked = false;
            },
            { focus: 'live-lock' }
          );
        });
        veil.appendChild(un);
        controls.appendChild(veil);
      }
      p.appendChild(controls);

      // While it runs, the clock and the numbers change in place (no redraw); reaching the goal says so once.
      if (!paused && !quiet && ctx.live)
        after.push(function () {
          var segs = zones.childNodes;
          var id = root.setInterval(function () {
            var x = S.session;
            if (!clock.isConnected || !x || !x.since) {
              root.clearInterval(id);
              return;
            }
            var ms2 = elapsed(x);
            var t2 = ms2 / 1000;
            var m2 = liveNumbers(x.w, t2);
            clock.textContent = clockText(ms2);
            tracePath.setAttribute('d', tracePathOf(x.w, t2));
            if (cells.km) cells.km.textContent = n2(distU(m2.km));
            if (cells.pace) cells.pace.textContent = paceText(m2.pace);
            cells.hr.textContent = n0(m2.hr);
            cells.kcal.textContent = n0(m2.kcal);
            if (cells.avg) cells.avg.textContent = n0(m2.avg);
            var z2 = zoneOf(m2.hr);
            for (var j = 0; j < segs.length; j++) {
              if (j === z2) segs[j].setAttribute('data-on', 'true');
              else segs[j].removeAttribute('data-on');
            }
            zl.textContent = fill(V.zone, { n: ctx.num(z2 + 1), name: V.zones[z2] });
            if (x.goal && goalBar) {
              var f2 = goalProgress(x, t2, m2);
              goalBar.firstChild.style.inlineSize = Math.round(Math.min(1, f2) * 100) + '%';
              goalBar.setAttribute('aria-valuenow', String(Math.round(Math.min(1, f2) * 100)));
              if (f2 >= 1 && !x.hit) {
                root.clearInterval(id);
                ctx.set(function (s) {
                  if (!s.session) return;
                  s.session.hit = true;
                  banner(s, 'goal', s.session.w, 0);
                });
              }
            }
          }, 250);
          timers.run = id;
        });
      return p;
    }

    function summaryPage(r, route) {
      var w = W[r.w];
      var M = T.summary;
      var share = round(glyph('share'), M.shareKey, 'sum-share', function () {
        openSheet({ kind: 'share', id: r.id }, 'sum-share', 'share-close');
      });
      share.setAttribute('aria-haspopup', 'dialog');
      var lead = [];
      var trail = [share];
      if (route.done) {
        var done = button(CL.pill, T.done, 'sum-done');
        done.addEventListener('click', function () {
          go(
            function (s) {
              s.stack = [];
            },
            { page: 'pop', focus: S.tab === 1 ? 'rec-' + r.id : 'tab-' + S.tab, rings: S.tab === 0 }
          );
        });
        trail.push(done);
      } else lead.push(backKey(pop));
      var p = page('summary-' + r.id, { lead: lead, title: M.title, trail: trail });
      var sc = p.scroll;
      var mins = r.ms / 60000;

      var head = el('div', 'ft-sum-head');
      head.appendChild(tile(glyph(w.icon), TONES[w.cat]));
      var hw = el('div');
      hw.appendChild(el('h2', null, T.workouts.list[r.w][0]));
      hw.appendChild(el('p', null, fill(M.when, { day: T.rel[r.day], from: tod(r.start), to: tod(r.start + mins) })));
      head.appendChild(hw);
      sc.appendChild(head);

      // The route on a small map, drawn as it was run; a workout without a route shows its heart rate.
      var panel = el('div', 'ft-panel');
      var ph = el('div', 'ft-panel-head');
      ph.appendChild(glyph(w.route ? 'route' : 'heart'));
      ph.appendChild(el('span', 'ft-head-title', w.route ? M.route : M.hrChart));
      panel.appendChild(ph);
      if (w.route) panel.appendChild(mapSvg(r));
      else panel.appendChild(hrChart(r));
      sc.appendChild(panel);

      var stats = el('div', 'ft-panel ft-stats');
      var rows = w.dist ? [0, 1, 2, 3, 4, 5] : [0, 3, 4, 6];
      rows.forEach(function (k) {
        var s = el('div', 'ft-stat');
        s.appendChild(el('span', null, M.stats[k]));
        var v = el('strong');
        v.setAttribute('data-stat', String(k));
        var unit = '';
        if (k === 0) v.textContent = clockText(r.ms);
        else if (k === 1) {
          v.textContent = n2(distU(r.km));
          unit = T.units[S.units];
        } else if (k === 2) {
          v.textContent = paceText(r.km > 0.005 ? r.ms / 1000 / r.km : 0);
          unit = '/' + T.units[S.units];
        } else if (k === 3 || k === 6) {
          v.textContent = n0(k === 3 ? r.hr : r.hr + 24);
          unit = T.today.bpm;
        } else if (k === 4) {
          v.textContent = n0(r.kcal);
          unit = T.ringUnits[0];
        } else v.textContent = fill(M.meters, { n: n0(r.elev) });
        if (unit) v.appendChild(el('small', null, ' ' + unit));
        s.appendChild(v);
        stats.appendChild(s);
      });
      sc.appendChild(stats);

      if (w.dist && r.km > 0.005) {
        sc.appendChild(caption(M.splits));
        var sl = list('ios-list--plain ft-splits');
        var units = distU(r.km);
        var full = Math.floor(units);
        var size = Math.max(1, Math.ceil(full / 10));
        var avg = r.ms / 1000 / r.km;
        var paces = [];
        var labels = [];
        for (var i = 0; i < Math.floor(full / size); i++) {
          paces.push(avg * (1 + 0.05 * Math.sin(r.seed * 1.3 + i * 2.1)));
          labels.push(fill(M.split, { n: n0((i + 1) * size), u: T.units[S.units] }));
        }
        if (units - Math.floor(full / size) * size > 0.005) {
          paces.push(avg * (1 + 0.03 * Math.sin(r.seed)));
          labels.push(fill(M.split, { n: n1(units), u: T.units[S.units] }));
        }
        var fastest = Math.min.apply(null, paces);
        paces.forEach(function (pc, j) {
          var row = el('div', 'ft-split');
          row.appendChild(el('span', null, labels[j]));
          row.appendChild(el('span', null, paceText(pc)));
          var meter = el('span', 'ft-meter');
          meter.setAttribute('aria-hidden', 'true');
          var bar = el('span');
          bar.style.inlineSize = Math.round((fastest / pc) * 100) + '%';
          meter.appendChild(bar);
          row.appendChild(meter);
          item(sl, row);
        });
        sc.appendChild(sl);
      }

      sc.appendChild(caption(M.zones));
      var zp = el('div', 'ft-panel');
      var c = zoneOf(r.hr);
      var weights = [0, 1, 2, 3, 4].map(function (z) {
        return Math.exp(-((z - c) * (z - c)) / 1.3);
      });
      var wsum = weights.reduce(function (a, b) {
        return a + b;
      }, 0);
      var maxW = Math.max.apply(null, weights);
      weights.forEach(function (wt, z) {
        var row = el('div', 'ft-zone-row');
        row.setAttribute('data-z', String(z));
        row.appendChild(el('span', null, T.live.zones[z]));
        var meter = el('span', 'ft-meter');
        meter.setAttribute('aria-hidden', 'true');
        var bar = el('span');
        bar.style.inlineSize = Math.round((wt / maxW) * 100) + '%';
        meter.appendChild(bar);
        row.appendChild(meter);
        row.appendChild(el('span', null, dur((mins * wt) / wsum)));
        zp.appendChild(row);
      });
      sc.appendChild(zp);

      var sh = button(CL.btn + ' ' + CL.tonal + ' ' + CL.wide + ' ft-wide', null, 'sum-share-wide');
      sh.setAttribute('aria-haspopup', 'dialog');
      sh.appendChild(glyph('share'));
      sh.appendChild(el('span', null, M.share));
      sh.addEventListener('click', function () {
        openSheet({ kind: 'share', id: r.id }, 'sum-share-wide', 'share-close');
      });
      sc.appendChild(sh);
      return p.node;
    }

    function routePoints(r) {
      var w = W[r.w];
      var whole = w.cat === 3 ? 18 : w.cat === 2 ? 5 : 4;
      var frac = Math.min(1, Math.max(0.1, r.km / whole));
      var pts = [];
      var n = 60;
      for (var i = 0; i <= n; i++) {
        var a = (i / n) * Math.PI * 2 - Math.PI / 2;
        var wob = 1 + 0.16 * Math.sin(a * 3 + r.seed) + 0.07 * Math.sin(a * 7 + r.seed * 2);
        pts.push([150 + Math.cos(a) * 104 * wob, 86 + Math.sin(a) * 52 * wob]);
      }
      return pts.slice(0, Math.max(3, Math.round(n * frac)) + 1);
    }
    function mapSvg(r) {
      var s = svg('svg', { viewBox: '0 0 300 172', class: 'ft-map', role: 'img' });
      s.setAttribute('aria-label', T.summary.route + ': ' + distText(r.km));
      if (fx.route && !reduce) s.setAttribute('data-enter', 'true');
      s.appendChild(svg('rect', { class: 'ft-map-land', x: 0, y: 0, width: 300, height: 172, rx: 16 }));
      s.appendChild(svg('ellipse', { class: 'ft-map-water', cx: 64, cy: 138, rx: 58, ry: 26 }));
      s.appendChild(svg('rect', { class: 'ft-map-park', x: 168, y: 56, width: 86, height: 52, rx: 12 }));
      ['M0 34 H300', 'M0 112 H300', 'M58 0 V172', 'M236 0 V172', 'M0 160 L300 8'].forEach(function (d) {
        s.appendChild(svg('path', { class: 'ft-map-road', d: d }));
      });
      ['M0 74 H300', 'M146 0 V172', 'M0 146 H300', 'M104 0 V172'].forEach(function (d) {
        s.appendChild(svg('path', { class: 'ft-map-lane', d: d }));
      });
      var pts = routePoints(r);
      var d = pts
        .map(function (p, i) {
          return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
        })
        .join(' ');
      s.appendChild(svg('path', { class: 'ft-route-glow', d: d }));
      s.appendChild(svg('path', { class: 'ft-route', d: d, pathLength: 100, 'stroke-dasharray': '100 100' }));
      var a = pts[0];
      var b = pts[pts.length - 1];
      s.appendChild(svg('circle', { class: 'ft-pin-end', cx: b[0].toFixed(1), cy: b[1].toFixed(1), r: 6 }));
      s.appendChild(svg('circle', { class: 'ft-pin-start', cx: a[0].toFixed(1), cy: a[1].toFixed(1), r: 6 }));
      return s;
    }
    function hrChart(r) {
      var n = 40;
      var pts = [];
      for (var i = 0; i < n; i++) {
        var f = i / (n - 1);
        var ramp = 1 - Math.exp(-f * 6);
        var v = REST + (r.hr + 8 - REST) * ramp + Math.sin(i * 1.1 + r.seed) * 5 * ramp;
        pts.push([f * 200, 58 - ((v - 60) / 110) * 54]);
      }
      var line = pts
        .map(function (p, i) {
          return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
        })
        .join(' ');
      var s = svg('svg', {
        viewBox: '0 0 200 60',
        preserveAspectRatio: 'none',
        class: 'ft-hrchart ft-flip',
        role: 'img'
      });
      s.setAttribute('aria-label', T.summary.hrChart);
      s.appendChild(svg('path', { d: line + ' L200 60 L0 60 Z' }));
      s.appendChild(svg('path', { d: line }));
      return s;
    }

    function sleepPage() {
      var Z = T.sleep;
      var p = page('sleep', { large: Z.title });
      var sc = p.scroll;
      var totals = [0, 0, 0, 0];
      SLEEP.forEach(function (s) {
        totals[s[0]] += s[2] - s[1];
      });
      var span = SLEEP[SLEEP.length - 1][2];
      var asleep = span - totals[0];

      var panel = el('div', 'ft-panel');
      var head = el('div', 'ft-panel-head');
      var moon = glyph('moon');
      head.appendChild(moon);
      head.appendChild(el('span', 'ft-head-title', Z.last));
      panel.appendChild(head);
      panel.appendChild(el('div', 'ft-sleep-big', dur(asleep)));
      panel.appendChild(
        el(
          'p',
          'ft-sub',
          fill(Z.inBed, { t: dur(span) }) + ' · ' + fill(Z.range, { a: tod(BED_AT), b: tod(BED_AT + span) })
        )
      );
      panel.appendChild(el('p', 'ft-sub', Z.quality));
      var chart = el('div', 'ft-stages');
      if (S.stage >= 0) chart.setAttribute('data-pick', String(S.stage));
      var s = svg('svg', {
        viewBox: '0 0 ' + span + ' 120',
        preserveAspectRatio: 'none',
        class: 'ft-flip',
        role: 'img'
      });
      s.setAttribute(
        'aria-label',
        Z.stagesLabel +
          ': ' +
          Z.stages
            .map(function (n, i) {
              return n + ' ' + dur(totals[i]);
            })
            .join(T.comma)
      );
      for (var lane = 0; lane < 4; lane++)
        s.appendChild(svg('rect', { class: 'ft-lane', x: 0, y: lane * 30 + 2, width: span, height: 26, rx: 4 }));
      SLEEP.forEach(function (seg) {
        var r = svg('rect', {
          class: 'ft-st ft-st-' + seg[0],
          x: seg[1],
          y: seg[0] * 30 + 2,
          width: seg[2] - seg[1],
          height: 26,
          rx: 3
        });
        if (seg[0] === S.stage) r.setAttribute('data-on', 'true');
        s.appendChild(r);
      });
      chart.appendChild(s);
      panel.appendChild(chart);
      var ends = el('div', 'ft-ends');
      ends.setAttribute('aria-hidden', 'true');
      ends.appendChild(el('span', null, tod(BED_AT)));
      ends.appendChild(el('span', null, tod(BED_AT + span)));
      panel.appendChild(ends);
      var keys = el('div', 'ft-stage-keys');
      keys.setAttribute('role', 'group');
      keys.setAttribute('aria-label', Z.pick);
      Z.stages.forEach(function (name, i) {
        var b = button('ft-stage-key', null, 'stage-' + i);
        b.setAttribute('data-s', String(i));
        b.setAttribute('aria-pressed', String(S.stage === i));
        var sw = el('i');
        sw.setAttribute('aria-hidden', 'true');
        b.appendChild(sw);
        b.appendChild(el('span', null, name));
        b.appendChild(el('strong', null, dur(totals[i]) + ' · ' + pct(totals[i] / span)));
        b.addEventListener('click', function () {
          ctx.set({ stage: S.stage === i ? -1 : i });
        });
        keys.appendChild(b);
      });
      panel.appendChild(keys);
      sc.appendChild(panel);

      // The week's nights against the plan.
      var plan = S.wake + 1440 - S.bed;
      var avg =
        NIGHTS.reduce(function (a, b) {
          return a + b;
        }, 0) / NIGHTS.length;
      sc.appendChild(section(Z.week));
      var wp = el('div', 'ft-panel');
      var nights = el('div', 'ft-nights');
      if (fx.page === 'tab' && !reduce) nights.setAttribute('data-enter', 'true');
      nights.setAttribute('role', 'img');
      nights.setAttribute(
        'aria-label',
        Z.week +
          ': ' +
          NIGHTS.map(function (n, i) {
            return T.days[i] + ' ' + dur(n);
          }).join(T.comma)
      );
      NIGHTS.forEach(function (n, i) {
        var b = el('span');
        b.style.blockSize = Math.round((n / 600) * 100) + '%';
        if (i === 6) b.setAttribute('data-last', 'true');
        nights.appendChild(b);
      });
      var pl = el('span', 'ft-plan-line');
      pl.style.insetBlockEnd = Math.round((plan / 600) * 100) + '%';
      nights.appendChild(pl);
      wp.appendChild(nights);
      var days = el('div', 'ft-night-days');
      days.setAttribute('aria-hidden', 'true');
      T.short.forEach(function (d) {
        days.appendChild(el('span', null, d));
      });
      wp.appendChild(days);
      var lr = el('div', 'ft-legend-row');
      lr.appendChild(el('span', null, fill(Z.avg, { t: dur(avg) })));
      lr.appendChild(el('span', null, fill(Z.plan, { t: dur(plan) })));
      wp.appendChild(lr);
      sc.appendChild(wp);

      // The schedule: steppers by a quarter hour, and the switches.
      sc.appendChild(caption(Z.schedule));
      var ul = list();
      [
        ['bed', Z.bed, S.bed, BED, 'bed', 'secondary'],
        ['wake', Z.wake, S.wake, WAKE, 'alarm', 'warning']
      ].forEach(function (d) {
        var c = el('div', CL.cell);
        c.appendChild(tile(glyph(d[4]), d[5]));
        var main = cellMain(d[1]);
        var v = el('span', 'ft-cell-value', tod(d[2]));
        v.setAttribute('data-time', d[0]);
        main.appendChild(v);
        c.appendChild(main);
        var box = el('div', 'ft-stepper');
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', d[1]);
        [
          [-15, 'minus', Z.earlier, d[2] <= d[3].min, '-less'],
          [15, 'plus', Z.later, d[2] >= d[3].max, '-more']
        ].forEach(function (k) {
          var b = button(null, null, d[0] + k[4]);
          b.setAttribute('aria-label', fill(k[2], { name: d[1] }));
          b.appendChild(glyph(k[1]));
          b.disabled = k[3];
          b.addEventListener('click', function () {
            var nv = Math.max(d[3].min, Math.min(d[3].max, d[2] + k[0]));
            var edge = nv <= d[3].min || nv >= d[3].max;
            go(
              function (s) {
                s[d[0]] = nv;
              },
              edge ? { focus: d[0] + (k[0] < 0 ? '-more' : '-less') } : {}
            );
          });
          box.appendChild(b);
        });
        c.appendChild(box);
        item(ul, c);
      });
      var pc = el('div', CL.cell);
      pc.appendChild(tile(glyph('moon'), 'secondary'));
      var pm = cellMain(Z.planned, plan < 420 ? Z.short : Z.fine);
      if (plan < 420) pm.lastChild.classList.add('ft-warn');
      pc.appendChild(pm);
      var pv = el('span', 'ft-cell-value', dur(plan));
      pv.setAttribute('data-plan', String(plan));
      pc.appendChild(pv);
      item(ul, pc);
      sc.appendChild(ul);
      var sl = list();
      item(
        sl,
        switchCell(
          S.wind,
          Z.wind,
          fill(Z.windSub, { t: tod(S.bed - 30) }),
          'sleep-wind',
          glyph('moon'),
          'info',
          function () {
            ctx.set({ wind: !S.wind });
          }
        )
      );
      item(
        sl,
        switchCell(S.alarm, Z.alarm, Z.alarmSub, 'sleep-alarm', glyph('alarm'), 'warning', function () {
          ctx.set({ alarm: !S.alarm });
        })
      );
      sc.appendChild(sl);
      sc.appendChild(el('p', CL.foot, Z.foot));
      return p.node;
    }

    function trendsPage() {
      var R = T.trends;
      var p = page('trends', { large: R.title });
      var sc = p.scroll;
      var seg = el('div', CL.seg);
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', R.segsLabel);
      R.segs.forEach(function (label, i) {
        var b = button(null, label, 'tseg-' + i);
        b.setAttribute('aria-pressed', String(S.tseg === i));
        b.addEventListener('click', function () {
          if (S.tseg !== i) go({ tseg: i, tbar: -1 }, { chart: true });
        });
        seg.appendChild(b);
      });
      sc.appendChild(seg);
      var chips = el('div', 'ft-chips ft-metric-chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', R.metricsLabel);
      R.metrics.forEach(function (label, i) {
        var b = chip(label, 'metric-' + i, S.tmetric === i);
        b.addEventListener('click', function () {
          if (S.tmetric !== i) go({ tmetric: i, tbar: -1 }, { chart: true });
        });
        chips.appendChild(b);
      });
      sc.appendChild(chips);

      var series = MONTH[S.tmetric].slice();
      var today = todayOf(S);
      series[29] = [today.steps, today.move, today.ex][S.tmetric];
      var vals = S.tseg === 0 ? series.slice(23) : series;
      var first = S.tseg === 0 ? 24 : 1;
      var goal = [S.goals.steps, S.goals.move, S.goals.ex][S.tmetric];
      var unit = R.units[S.tmetric];
      var mean =
        vals.reduce(function (a, b) {
          return a + b;
        }, 0) / vals.length;
      var panel = el('div', 'ft-panel');
      var head = el('div', 'ft-trend-head');
      var picked = S.tbar >= 0 && S.tbar < vals.length;
      head.appendChild(el('span', 'ft-sub', picked ? monthDate(first + S.tbar) : R.avg));
      var big = el('div', 'ft-big', n0(picked ? vals[S.tbar] : mean));
      big.setAttribute('data-trend', 'value');
      big.appendChild(el('small', null, ' ' + unit));
      head.appendChild(big);
      if (!picked) {
        head.appendChild(el('span', 'ft-sub', fill(R.range, { a: ctx.num(first), b: ctx.num(30) })));
        var delta = mean / PREV[S.tseg][S.tmetric] - 1;
        var badge = el(
          'span',
          'ft-delta',
          ctx.num(delta, { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' }) + ' ' + R.vs[S.tseg]
        );
        if (delta < 0) badge.setAttribute('data-down', 'true');
        head.appendChild(badge);
      }
      panel.appendChild(head);
      var max = Math.max(goal, Math.max.apply(null, vals)) * 1.08;
      var chart = el('div', 'ft-trend');
      chart.setAttribute('data-n', String(vals.length));
      chart.setAttribute('role', 'group');
      chart.setAttribute('aria-label', R.chart);
      if (fx.chart && !reduce) chart.setAttribute('data-enter', 'true');
      vals.forEach(function (v, i) {
        var b = button('ft-bar', null, 'bar-' + i);
        b.setAttribute('aria-pressed', String(S.tbar === i));
        b.setAttribute('aria-label', monthDate(first + i) + ': ' + n0(v) + ' ' + unit);
        if (v >= goal) b.setAttribute('data-goal', 'true');
        var fillBar = el('span');
        fillBar.style.blockSize = Math.max(2, Math.round((v / max) * 100)) + '%';
        if (fx.chart) fillBar.style.animationDelay = Math.min(i * (S.tseg ? 8 : 30), 240) + 'ms';
        b.appendChild(fillBar);
        b.addEventListener('click', function () {
          ctx.set({ tbar: S.tbar === i ? -1 : i });
        });
        chart.appendChild(b);
      });
      var gl = el('span', 'ft-goal-line');
      gl.style.insetBlockEnd = Math.round((goal / max) * 100) + '%';
      gl.setAttribute('aria-hidden', 'true');
      chart.appendChild(gl);
      panel.appendChild(chart);
      var axis = el('div', 'ft-trend-axis');
      axis.setAttribute('data-n', String(vals.length));
      axis.setAttribute('aria-hidden', 'true');
      vals.forEach(function (v, i) {
        var label = S.tseg === 0 ? T.short[i] : i % 7 === 0 ? ctx.num(first + i) : '';
        axis.appendChild(el('span', null, label));
      });
      panel.appendChild(axis);
      var gn = el('p', 'ft-legend-row');
      gn.appendChild(el('span', null, R.goal + ' ' + n0(goal) + ' ' + unit));
      panel.appendChild(gn);
      sc.appendChild(panel);

      sc.appendChild(section(R.badges));
      var grid = el('div', 'ft-badges');
      BADGES.forEach(function (bd, i) {
        var b = button('ft-badge', null, 'badge-' + i);
        b.setAttribute('aria-haspopup', 'dialog');
        if (!bd.got) b.setAttribute('data-locked', 'true');
        var medal = el('span', 'ft-medal');
        if (bd.tone !== 'primary') medal.setAttribute('data-tone', bd.tone);
        medal.setAttribute('aria-hidden', 'true');
        medal.appendChild(glyph(bd.icon));
        b.appendChild(medal);
        b.appendChild(el('span', null, fill(R.list[i][0], { n: n0(bd.n) })));
        if (!bd.got) b.setAttribute('aria-label', fill(R.list[i][0], { n: n0(bd.n) }) + T.comma + R.locked);
        b.addEventListener('click', function () {
          openSheet({ kind: 'badge', i: i }, 'badge-' + i, 'sheet-close');
        });
        grid.appendChild(b);
      });
      sc.appendChild(grid);
      return p.node;
    }

    function profilePage() {
      var A = T.profile;
      var p = page('profile', { large: A.title });
      var sc = p.scroll;
      var hero = el('div', 'ft-me-hero');
      var av = el('span', 'ft-avatar', T.me[1]);
      av.setAttribute('aria-hidden', 'true');
      hero.appendChild(av);
      hero.appendChild(el('strong', null, T.me[0]));
      hero.appendChild(el('span', null, fill(A.since, { n: ctx.num(2024, { useGrouping: false }) })));
      sc.appendChild(hero);

      sc.appendChild(caption(A.goals));
      var gl = list();
      GOALS.forEach(function (g, i) {
        var c = el('div', CL.cell);
        c.appendChild(tile(glyph(g.icon), g.tone));
        var main = cellMain(A.goalRows[i]);
        var v = el('span', 'ft-cell-value', n0(S.goals[g.k]) + ' ' + A.goalUnits[i]);
        v.setAttribute('data-goal', g.k);
        main.appendChild(v);
        c.appendChild(main);
        c.appendChild(
          stepper('goal-' + g.k, A.goalNames[i], S.goals[g.k], [g.min, g.max, g.step], function (nv, focus) {
            go(
              function (s) {
                var before = closedOf(s);
                s.goals[g.k] = nv;
                celebrate(s, before);
              },
              focus ? { focus: focus } : {}
            );
          })
        );
        item(gl, c);
      });
      sc.appendChild(gl);
      sc.appendChild(el('p', CL.foot, A.goalsFoot));

      sc.appendChild(caption(A.units, 'ft-units-label'));
      var seg = el('div', CL.seg + ' ft-seg-gap');
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-labelledby', 'ft-units-label');
      var keys = A.unitNames.map(function (u, i) {
        var b = button(null, u, 'unit-' + i);
        b.addEventListener('click', function () {
          pick(i);
        });
        seg.appendChild(b);
        return b;
      });
      function pick(i, moved) {
        go({ units: i }, moved ? { focus: 'unit-' + i } : {});
      }
      radios(keys, S.units, pick);
      sc.appendChild(seg);

      sc.appendChild(caption(A.share));
      var sl = list();
      var shareIcons = [
        ['heart', 'danger'],
        ['friends', 'success'],
        ['flask', 'secondary']
      ];
      A.shareRows.forEach(function (r, i) {
        item(
          sl,
          switchCell(S.share[i], r[0], r[1], 'share-' + i, glyph(shareIcons[i][0]), shareIcons[i][1], function () {
            go(function (s) {
              s.share = s.share.slice();
              s.share[i] = !s.share[i];
            });
          })
        );
      });
      sc.appendChild(sl);
      sc.appendChild(el('p', CL.foot, A.shareFoot));

      sc.appendChild(caption(A.devices));
      var dl = list();
      DEVICES.forEach(function (d, i) {
        var D = S.devices[i];
        var c = button(CL.cell, null, 'device-' + i);
        c.appendChild(tile(glyph(d.glyph), D.on ? 'success' : 'neutral'));
        var status = D.busy
          ? T.device.status[2]
          : D.on
            ? fill(T.device.status[0], { n: pct(d.battery / 100) })
            : T.device.status[1];
        c.appendChild(cellMain(deviceName(i), status));
        if (D.busy) {
          var sp = el('span', 'ft-spin');
          sp.setAttribute('aria-hidden', 'true');
          c.appendChild(sp);
          c.setAttribute('aria-busy', 'true');
        } else if (D.on) c.appendChild(chev());
        c.addEventListener('click', function () {
          if (S.devices[i].busy) return;
          if (S.devices[i].on) push({ to: 'device', d: i }, 'device-' + i);
          else connect(i);
        });
        item(dl, c);
      });
      sc.appendChild(dl);

      var ol = list();
      var out = button(CL.cell + ' ft-danger', A.out, 'sign-out');
      out.setAttribute('aria-haspopup', 'dialog');
      out.addEventListener('click', function () {
        openAlert({ kind: 'signout' }, 'sign-out', 'out-cancel');
      });
      item(ol, out);
      sc.appendChild(ol);
      sc.appendChild(el('p', 'ft-version', fill(A.version, { n: ctx.num(3.2) })));
      return p.node;
    }

    function devicePage(i) {
      var D = S.devices[i];
      var R = T.device;
      var name = deviceName(i);
      var p = page('device-' + i, { lead: [backKey(pop)], title: name });
      var sc = p.scroll;
      var hero = el('div', 'ft-hero');
      var icon = el('span', 'ft-hero-icon');
      icon.setAttribute('data-tone', D.on ? 'success' : 'neutral');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(glyph(DEVICES[i].glyph));
      hero.appendChild(icon);
      hero.appendChild(el('h2', null, name));
      hero.appendChild(el('p', null, D.on ? fill(R.status[0], { n: pct(DEVICES[i].battery / 100) }) : R.status[1]));
      sc.appendChild(hero);
      var ul = list();
      var bc = el('div', CL.cell);
      bc.appendChild(cellMain(R.battery));
      var bv = el('span', 'ft-battery-row ' + CL.value);
      var bat = el('span', 'ft-battery');
      bat.setAttribute('aria-hidden', 'true');
      var lvl = el('span');
      lvl.style.inlineSize = DEVICES[i].battery + '%';
      bat.appendChild(lvl);
      bv.appendChild(bat);
      bv.appendChild(el('span', null, pct(DEVICES[i].battery / 100)));
      bc.appendChild(bv);
      item(ul, bc);
      var sy = el('div', CL.cell);
      sy.appendChild(cellMain(R.sync));
      var sv = el('span', CL.value, ago(D.sync));
      sv.setAttribute('data-sync', String(D.sync));
      sy.appendChild(sv);
      item(ul, sy);
      sc.appendChild(ul);
      var sl = list();
      function flip(k) {
        return function () {
          go(function (s) {
            s.devices[i][k] = !s.devices[i][k];
          });
        };
      }
      item(sl, switchCell(D.notify, R.notify, null, 'dev-notify', ctx.icon('bell'), 'danger', flip('notify')));
      if (i < 2) item(sl, switchCell(D.hr, R.hr, null, 'dev-hr', glyph('heart'), 'danger', flip('hr')));
      sc.appendChild(sl);
      var sync = button(CL.btn + ' ' + CL.tonal + ' ' + CL.wide + ' ft-wide', R.syncNow, 'dev-sync');
      if (D.syncing) busy(sync, R.syncing);
      sync.addEventListener('click', function () {
        go(function (s) {
          s.devices[i].syncing = true;
        });
        ctx.later(900, function (s) {
          if (!s.devices[i].syncing) return;
          s.devices[i].syncing = false;
          s.devices[i].sync = 0;
          banner(s, 'synced', i, 0);
        });
      });
      sc.appendChild(sync);
      var fl = list();
      var forget = button(CL.cell + ' ft-danger', R.forget, 'dev-forget');
      forget.setAttribute('aria-haspopup', 'dialog');
      forget.addEventListener('click', function () {
        openAlert({ kind: 'forget', d: i }, 'dev-forget', 'forget-cancel');
      });
      item(fl, forget);
      sc.appendChild(fl);
      return p.node;
    }

    function signinPage() {
      var p = el('div', 'ft-page ft-signin');
      var body = el('div', 'ft-signin-body');
      body.setAttribute('data-scroll', 'signin');
      body.appendChild(rings([0.86, 0.7, 0.55], null, false));
      body.appendChild(el('h2', null, T.signin[0]));
      body.appendChild(el('p', null, T.signin[1]));
      var foot = el('div', 'ft-signin-foot');
      var b = button(CL.btn + ' ' + CL.wide, T.signin[2], 'sign-in');
      b.style.inlineSize = '100%';
      b.style.marginInline = '0';
      if (S.signing) busy(b, T.signin[3]);
      function enter() {
        if (S.signing) return;
        go({ signing: true });
        ctx.later(800, function (s) {
          if (!s.signing) return;
          s.signing = false;
          s.out = false;
          s.tab = 0;
          s.stack = [];
          s.fx = { page: 'fade', focus: 'tab-0', rings: true };
          banner(s, 'welcome', 0, 0);
        });
      }
      b.addEventListener('click', enter);
      foot.appendChild(b);
      var create = button(CL.btn + ' ' + CL.text, T.signin[4], 'sign-up');
      create.disabled = S.signing;
      create.addEventListener('click', enter);
      foot.appendChild(create);
      body.appendChild(foot);
      p.appendChild(body);
      return p;
    }

    /* ---------- the overlays ---------- */

    // A sheet: on iOS this example's own, in the shell's kind (half, full, card); on Material the kit's bottom sheet
    // (its handle, its scrim). → { box: what goes on the screen, body }
    function sheetBox(titleText, closeK) {
      if (md) {
        var fields = el('div', 'ft-sheet-fields');
        var overlay = kit.sheet(fields, {
          title: titleText,
          k: 'ft-sheet',
          closeK: closeK,
          closeLabel: T.close,
          onClose: closeSheet
        });
        if (fx.sheet)
          Array.prototype.forEach.call(overlay.children, function (n) {
            n.setAttribute('data-enter', 'true');
          });
        return { box: overlay, body: fields };
      }
      var box = el(
        'div',
        'ios-sheet' + (shell.sheet === 'full' ? ' ios-sheet--full' : shell.sheet === 'card' ? ' app-sheet--card' : '')
      );
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'ft-sheet-title');
      if (fx.sheet) box.setAttribute('data-enter', 'true');
      var grab = el('div', 'ios-grabber');
      grab.setAttribute('aria-hidden', 'true');
      box.appendChild(grab);
      var head = el('div', 'ios-sheet-head');
      head.appendChild(el('span', 'ft-sheet-spacer'));
      var h = el('h3', null, titleText);
      h.id = 'ft-sheet-title';
      head.appendChild(h);
      head.appendChild(round(ctx.icon('close'), T.close, closeK, closeSheet));
      box.appendChild(head);
      var body = el('div', 'ios-sheet-body');
      body.setAttribute('data-scroll', 'sheet');
      box.appendChild(body);
      return { box: box, body: body };
    }

    function shareSheet() {
      var r = record(S.sheet.id);
      if (!r) return null;
      var Q = T.share;
      var sh = sheetBox(Q.title, 'share-close');
      var w = W[r.w];
      var card = el('div', 'ft-panel ft-card-line');
      card.appendChild(tile(glyph(w.icon), TONES[w.cat]));
      var words = el('div');
      words.appendChild(el('strong', null, T.workouts.list[r.w][0]));
      words.appendChild(
        el(
          'span',
          null,
          (w.dist ? distText(r.km) + ' · ' : '') + clockText(r.ms) + ' · ' + n0(r.kcal) + ' ' + T.ringUnits[0]
        )
      );
      card.appendChild(words);
      sh.body.appendChild(card);
      var targets = el('div', 'ft-targets');
      [
        ['messages', 'success'],
        ['mail', 'info'],
        ['notes', 'warning'],
        ['friends', 'secondary']
      ].forEach(function (t, i) {
        var b = button('ft-target', null, 'target-' + i);
        b.appendChild(tile(glyph(t[0]), t[1]));
        b.appendChild(el('span', null, Q.targets[i]));
        b.addEventListener('click', function () {
          go(
            function (s) {
              s.sheet = null;
              banner(s, 'sent', i, 0);
            },
            { focus: S.ret }
          );
        });
        targets.appendChild(b);
      });
      sh.body.appendChild(targets);
      var ul = list();
      [
        ['link', Q.copy, 'copied', 'share-copy'],
        ['photos', Q.image, 'image', 'share-image']
      ].forEach(function (a) {
        var c = button(CL.cell, null, a[3]);
        c.appendChild(tile(glyph(a[0]), 'neutral'));
        c.appendChild(cellMain(a[1]));
        c.addEventListener('click', function () {
          go(
            function (s) {
              s.sheet = null;
              banner(s, a[2], 0, 0);
            },
            { focus: S.ret }
          );
        });
        item(ul, c);
      });
      sh.body.appendChild(ul);
      return sh.box;
    }

    function badgeSheet() {
      var i = S.sheet.i;
      var bd = BADGES[i];
      var R = T.trends;
      var name = fill(R.list[i][0], { n: n0(bd.n) });
      var sh = sheetBox(R.badges, 'sheet-close');
      var big = el('div', 'ft-badge-big');
      if (!bd.got) big.setAttribute('data-locked', 'true');
      var medal = el('span', 'ft-medal');
      if (bd.tone !== 'primary') medal.setAttribute('data-tone', bd.tone);
      medal.setAttribute('aria-hidden', 'true');
      medal.appendChild(glyph(bd.icon));
      big.appendChild(medal);
      big.appendChild(el('h3', null, name));
      big.appendChild(el('p', null, fill(R.list[i][1], { n: n0(bd.n) })));
      if (bd.got) big.appendChild(el('p', 'ft-value', fill(R.earned, { date: monthDate(bd.got) })));
      else {
        big.appendChild(progress(bd.have / bd.need, name));
        big.appendChild(el('p', null, R.locked + ' · ' + fill(R.list[i][2], { n: n0(bd.have), g: n0(bd.need) })));
      }
      sh.body.appendChild(big);
      if (bd.got) {
        var b = button(CL.btn + ' ' + CL.tonal + ' ' + CL.wide + ' ft-wide', null, 'badge-share');
        b.appendChild(glyph('share'));
        b.appendChild(el('span', null, R.share));
        b.addEventListener('click', function () {
          go(
            function (s) {
              s.sheet = null;
              banner(s, 'copied', 0, 0);
            },
            { focus: S.ret }
          );
        });
        sh.body.appendChild(b);
      }
      return sh.box;
    }

    function alertBox() {
      var a = S.alert;
      var words = a.kind === 'end' ? T.live.endAlert : a.kind === 'signout' ? T.profile.outAlert : T.device.forgetAlert;
      if (a.kind === 'end' && !S.session) return null;
      var prefix = a.kind === 'end' ? 'end' : a.kind === 'signout' ? 'out' : 'forget';
      var text = a.kind === 'forget' ? deviceName(a.d) + T.comma + words[1] : words[1];
      // Material: the kit's dialog (its scrim included).
      if (md) {
        var dialog = kit.alert(
          words[0],
          text,
          [
            { label: words[3], tone: 'cancel', k: prefix + '-cancel', run: closeAlert },
            { label: words[2], tone: a.kind === 'end' ? 'default' : 'danger', k: prefix + '-confirm', run: yes }
          ],
          { k: 'ft-alert', onClose: closeAlert }
        );
        if (fx.alert)
          Array.prototype.forEach.call(dialog.children, function (n) {
            n.setAttribute('data-enter', 'true');
          });
        return dialog;
      }
      var box = el('div', 'ios-alert');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'ft-alert-title');
      box.setAttribute('aria-describedby', 'ft-alert-text');
      if (fx.alert) box.setAttribute('data-enter', 'true');
      var h = el('h3', null, words[0]);
      h.id = 'ft-alert-title';
      box.appendChild(h);
      var p = el('p', null, text);
      p.id = 'ft-alert-text';
      box.appendChild(p);
      var keys = el('div', 'ios-alert-actions');
      var cancel = button('ios-btn ft-gray', words[3], prefix + '-cancel');
      cancel.addEventListener('click', closeAlert);
      keys.appendChild(cancel);
      var ok = button(a.kind === 'end' ? 'ios-btn' : 'ios-btn ios-btn--danger', words[2], prefix + '-confirm');
      ok.addEventListener('click', yes);
      keys.appendChild(ok);
      box.appendChild(keys);
      return box;
      function yes() {
        if (a.kind === 'end') finish();
        else if (a.kind === 'signout')
          go(
            function (s) {
              s.alert = null;
              s.out = true;
              s.stack = [];
              s.sheet = null;
            },
            { page: 'fade', focus: 'sign-in' }
          );
        else
          go(
            function (s) {
              s.alert = null;
              s.devices[a.d].on = false;
              s.stack = s.stack.filter(function (r) {
                return r.to !== 'device';
              });
              banner(s, 'disconnected', a.d, 0);
            },
            { page: 'pop', focus: 'device-' + a.d }
          );
      }
    }

    function bannerNode() {
      var B = T.banner[S.bannerKind];
      if (!B) return null;
      var k = S.bannerKind;
      var name =
        k === 'ring'
          ? T.rings[S.bannerI]
          : k === 'goal' || k === 'saved'
            ? T.workouts.list[S.bannerI][0]
            : k === 'sent'
              ? T.share.targets[S.bannerI]
              : deviceName(Math.min(S.bannerI, DEVICES.length - 1));
      // Material: a snackbar that says the same in one line.
      if (md) {
        var head0 = fill(B[0], { name: name });
        var snack = kit.toast(
          head0 + (/[!.؟?]$/.test(head0) ? ' ' : T.colon) + fill(B[1], { name: name, t: dur(S.bannerN / 60000) })
        );
        if (fx.banner) snack.setAttribute('data-enter', 'true');
        else if (S.bannerOut) snack.setAttribute('data-leave', 'true');
        return snack;
      }
      var b = el('div', 'ios-banner');
      b.setAttribute('role', 'status');
      if (fx.banner) b.setAttribute('data-enter', 'true');
      else if (S.bannerOut) b.setAttribute('data-leave', 'true');
      var icon = el('span', 'ft-banner-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(glyph(k === 'water' ? 'drop' : 'rings'));
      b.appendChild(icon);
      var words = el('span', 'ft-banner-text');
      var head = el('span', 'ft-banner-head');
      head.appendChild(el('strong', null, fill(B[0], { name: name })));
      head.appendChild(el('span', null, T.now));
      words.appendChild(head);
      words.appendChild(el('span', null, fill(B[1], { name: name, t: dur(S.bannerN / 60000) })));
      b.appendChild(words);
      return b;
    }

    // The shell's navigation: iOS's floating tab bar, Material's navigation bar (with a floating key that starts a
    // workout, on the tabs' own pages), a drawer opened from the header, or tabs under it.
    function tabBar() {
      var nav = kit.nav(
        ['rings', 'run', 'moon', 'chart', 'person'].map(function (icon, i) {
          return { label: T.tabs[i], icon: glyph(icon), k: 'tab-' + i };
        }),
        S.tab,
        function (i) {
          switchTab(i);
        },
        {
          label: T.app,
          title: T.app,
          fab: S.stack.length
            ? null
            : {
                label: T.workouts.start,
                icon: glyph('play'),
                k: 'fab-start',
                run: function () {
                  push({ to: 'workout', w: 0 }, 'fab-start');
                }
              }
        }
      );
      // iOS's tab bar keeps this example's look: the icons stand alone in the key.
      Array.prototype.forEach.call(nav.querySelectorAll('.ios-tab > .app-tab-icon'), function (ic) {
        while (ic.firstChild) ic.parentNode.insertBefore(ic.firstChild, ic);
        ic.parentNode.removeChild(ic);
      });
      return nav;
    }

    /* ---------- the screen ---------- */

    function build(d) {
      if (d.out) return signinPage();
      if (d.to === 'workout') return setupPage(d.w);
      if (d.to === 'live') return S.session ? livePage() : null;
      if (d.to === 'summary') {
        var r = record(d.id);
        return r ? summaryPage(r, d) : null;
      }
      if (d.to === 'device') return devicePage(d.d);
      return [todayPage, workoutsPage, sleepPage, trendsPage, profilePage][d.tab || 0]();
    }
    // The page that leaves keeps nothing that names it: no keys, ids or scroll names of its own.
    function silence(node) {
      [node].concat(Array.prototype.slice.call(node.querySelectorAll('*'))).forEach(function (n) {
        [
          'data-k',
          'id',
          'for',
          'aria-labelledby',
          'aria-describedby',
          'data-scroll',
          'data-enter',
          'data-live'
        ].forEach(function (a) {
          n.removeAttribute(a);
        });
      });
    }

    var top = here();
    var screen = kit.screen({ grouped: !(top.out || top.to === 'live'), className: 'ft-screen' });
    var cur = build(top);
    if (!cur) {
      S.stack = [];
      top = here();
      cur = build(top);
    }
    if (fx.page) cur.setAttribute('data-enter', reduce ? 'none' : fx.page);
    var curScroll = cur.querySelector('[data-scroll]');
    var curName = curScroll && curScroll.getAttribute('data-scroll');
    if ((fx.page === 'push' || fx.page === 'cover') && curName) scrolls[curName] = 0;
    var leave = null;
    var leaveScroll = null;
    if (ctx.live && !reduce && fx.from && (fx.page === 'push' || fx.page === 'pop')) {
      quiet = true;
      leave = build(fx.from);
      quiet = false;
      if (leave) {
        var ls = leave.querySelector('[data-scroll]');
        if (ls) leaveScroll = [ls, ls.getAttribute('data-scroll')];
        silence(leave);
        leave.classList.add('ft-leave');
        leave.setAttribute('data-leave', fx.page);
        leave.setAttribute('aria-hidden', 'true');
        leave.setAttribute('inert', '');
        // A quiet redraw once the page has gone takes it away.
        ctx.later(460, function () {});
      }
    }
    if (leave && fx.page === 'push') screen.appendChild(leave);
    screen.appendChild(cur);
    if (leave && fx.page === 'pop') screen.appendChild(leave);
    if (!top.out && top.to !== 'live') screen.appendChild(tabBar());

    if (S.sheet && !top.out) {
      var sheet = S.sheet.kind === 'share' ? shareSheet() : badgeSheet();
      if (sheet && sheet.classList.contains('app-overlay')) screen.appendChild(sheet);
      else if (sheet) {
        var dim = el('div', 'ios-dim');
        dim.setAttribute('aria-hidden', 'true');
        if (fx.sheet) dim.setAttribute('data-enter', 'true');
        dim.addEventListener('click', closeSheet);
        screen.appendChild(dim);
        screen.appendChild(sheet);
      }
    }
    if (S.alert && md) {
      var dialog = alertBox();
      if (dialog) screen.appendChild(dialog);
    } else if (S.alert) {
      var box = alertBox();
      if (box) {
        var veil = el('div', 'ios-dim');
        veil.setAttribute('aria-hidden', 'true');
        if (fx.alert) veil.setAttribute('data-enter', 'true');
        screen.appendChild(veil);
        screen.appendChild(box);
      }
    }
    // Material's snackbar waits while a sheet or a dialog covers the screen (iOS's banner shows over them).
    if (S.banner && !(md && (S.sheet || S.alert))) {
      var bn = bannerNode();
      if (bn) screen.appendChild(bn);
    }

    // Esc closes the top overlay (the alert, then the sheet); the engine keeps it otherwise. The kit's sheets and
    // dialogs close themselves.
    screen.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (S.alert) closeAlert();
      else if (S.sheet) closeSheet();
      else return;
      e.preventDefault();
    });

    var out = kit.frame({ screen: screen, label: T.app });

    // Once the drawing is on screen: a page that comes back shows where it was left, the focus moves, timers start.
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!out.isConnected) return;
        if ((fx.page === 'pop' || fx.page === 'tab') && curScroll && scrolls[curName])
          curScroll.scrollTop = scrolls[curName];
        if (leaveScroll) leaveScroll[0].scrollTop = scrolls[leaveScroll[1]] || 0;
        if (fx.focus) {
          var n = out.getRootNode().querySelector('[data-k="' + fx.focus + '"]');
          if (n) n.focus({ preventScroll: true });
        }
        after.forEach(function (f) {
          f();
        });
      });
    return out;
  }

  function stopTimers() {
    if (timers.hr) root.clearInterval(timers.hr);
    if (timers.run) root.clearInterval(timers.run);
    timers.hr = 0;
    timers.run = 0;
  }

  // The «Screens» panel (catalog plan, phase 2): moves the state to one of the fitness blueprint's screens, with
  // the sheets, alerts and banners closed and the user signed in. → true, or false for a screen it does not draw.
  var SCREENS = ['today', 'workouts', 'live', 'summary', 'sleep', 'progress', 'profile'];
  function visit(s, screen) {
    if (SCREENS.indexOf(screen) === -1) return false;
    s.sheet = null;
    s.alert = null;
    s.banner = 0;
    s.out = false;
    s.signing = false;
    s.ret = null;
    s.stack = [];
    s.fx = null;
    if (screen !== 'live') s.session = null;
    if (screen === 'today') {
      s.tab = 0;
      s.day = 6;
      s.fx = { rings: true };
    } else if (screen === 'workouts') {
      s.tab = 1;
      s.cat = 0;
    } else if (screen === 'live') {
      // An outdoor run twelve and a half minutes in, toward a 5 km goal; its clock keeps ticking.
      s.tab = 1;
      s.session = { w: 0, acc: 754000, since: Date.now(), locked: false, goal: 2, amount: 5, hit: false };
      s.stack = [{ to: 'live', from: 'go-0' }];
    } else if (screen === 'summary') {
      // This morning's run: its route, splits and zones.
      s.tab = 1;
      s.cat = 0;
      s.stack = [{ to: 'summary', id: HIST[0].id, from: 'rec-' + HIST[0].id }];
    } else if (screen === 'sleep') {
      s.tab = 2;
      s.stage = -1;
    } else if (screen === 'progress') {
      s.tab = 3;
      s.tseg = 0;
      s.tmetric = 0;
      s.tbar = -1;
    } else s.tab = 4;
    return true;
  }

  H.scenes.fitness = { css: CSS, render: render, text: TEXT, start: start, visit: visit, device: 'phone' };
})(typeof self !== 'undefined' ? self : this);

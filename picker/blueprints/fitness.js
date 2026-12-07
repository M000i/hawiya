/*
 * Fitness and health (catalog plan, phase 2, 2026-12-07): a phone app that follows the day's activity, workouts,
 * sleep and water, with the health data kept in the user's hands. Its users, screens, features, data, navigation and
 * ready texts; js/core/blueprints.js holds its name and project types and loads this file when it is chosen.
 * The example that draws it: scenes/fitness.js («Pulse», an iPhone app; visit() opens a screen there).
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
    id: 'fitness',
    summary: both(
      'تطبيق جوال يتابع حركة اليوم والتمارين والنوم والماء، ويساعد على بلوغ أهداف يومية، وبيانات الصحة فيه ملك صاحبها: يعرف أين تُحفظ ويحذفها متى شاء.',
      'A phone app that follows the day’s movement, workouts, sleep and water and helps reach daily goals; the health data belongs to its owner, who knows where it is kept and can delete it at any time.'
    ),
    users: [
      [
        'newcomer',
        both('مستخدم جديد', 'Newcomer'),
        both(
          'يفتح التطبيق أول مرة، فيختار هدفه ويمنح الأذونات خطوة بخطوة، ويستطيع تخطّي بيانات الجسم.',
          'Opens the app for the first time, picks a goal and grants permissions one step at a time; may skip the body data.'
        )
      ],
      [
        'member',
        both('مستخدم', 'Member'),
        both(
          'يتابع يومه ويتمرّن ويسجّل نومه وماءه، ويملك بياناته الصحية: يصدّرها أو يحذفها.',
          'Follows the day, works out, logs sleep and water, and owns the health data: exports it or deletes it.'
        )
      ],
      [
        'contentTeam',
        both('فريق المحتوى', 'Content team'),
        both(
          'يضيف التمارين والبرامج والتحديات، ولا يرى بيانات أي مستخدم بعينه، بل أرقامًا مجمّعة فقط.',
          'Adds workouts, plans and challenges; never sees any one user’s data, only totals.'
        )
      ]
    ],
    screens: [
      screen('onboarding', {
        required: true,
        name: both('البداية والأهداف', 'Getting started and goals'),
        purpose: both(
          'تجهّز التطبيق في أقل من دقيقة: هدف، وأرقام يومية معقولة، وأذونات يفهم المستخدم سبب كل منها.',
          'Sets the app up in under a minute: a goal, sensible daily numbers, and permissions whose reason the user understands.'
        ),
        sections: both(
          [
            'ترحيب بسطرين: ماذا يتابع التطبيق وأين تُحفظ البيانات',
            'الهدف: لياقة عامة، إنقاص الوزن، الجري، نوم أفضل (يمكن اختيار أكثر من واحد)',
            'بيانات الجسم اختيارية: سنة الميلاد، الطول، الوزن، مع الوحدة (كم أو ميل)',
            'أهداف يومية مقترحة قابلة للتعديل: سعرات الحركة، دقائق التمرين، الخطوات، أكواب الماء',
            'الأذونات واحدًا واحدًا، ولكل إذن سطر يشرح سببه: تطبيق «صحة» أو Health Connect، الحركة، الإشعارات، الموقع أثناء التمرين فقط',
            'ملخص قبل البدء و«ابدأ»'
          ],
          [
            'A two-line welcome: what the app follows and where the data is kept',
            'The goal: general fitness, losing weight, running, better sleep (more than one may be chosen)',
            'Optional body data: birth year, height, weight, with the unit (km or miles)',
            'Suggested daily goals the user can change: move calories, exercise minutes, steps, glasses of water',
            'Permissions one at a time, each with a line that says why: Apple Health or Health Connect, motion, notifications, location during workouts only',
            'A summary before starting, and «Start»'
          ]
        ),
        states: both(
          [
            ['تخطّي بيانات الجسم', 'تُستعمل أهداف افتراضية، وبطاقة في «اليوم» تقترح إكمالها لاحقًا.'],
            ['رفض إذن', 'يكمل الإعداد، ويشرح سطر كيف يُفعَّل الإذن من إعدادات الجهاز.']
          ],
          [
            ['Body data skipped', 'Default goals are used, and a card on Today offers to finish it later.'],
            ['Permission refused', 'Setup goes on, and a line explains how to turn it on in the device settings.']
          ]
        ),
        acceptance: both(
          [
            'لا يظهر طلب إذن من النظام قبل شاشة تشرح سببه، ورفض أي إذن لا يوقف الخطوة التالية.',
            'يمكن إنهاء البداية دون إدخال الطول أو الوزن، وتُملأ الأهداف بقيم افتراضية.'
          ],
          [
            'No system permission prompt shows before a screen that explains it, and refusing one never blocks the next step.',
            'Getting started can be finished without height or weight, and the goals get default values.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account-mobile',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يحفظ بيانات المستخدم في حسابه لينقلها إلى جوال جديد، وهو اختياري.',
          'Keeps the user’s data in an account so it moves to a new phone; it is optional.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (رمز إلى الجوال 05xxxxxxxx، أو بريد وكلمة مرور)',
            'إنشاء حساب',
            'الدخول بـ Apple أو Google إن اختيرت',
            '«المتابعة دون حساب»: البيانات تبقى على الجهاز فقط'
          ],
          [
            'Sign in the identity’s way (a code to the mobile 05xxxxxxxx, or email and password)',
            'Sign up',
            'Apple or Google if chosen',
            '«Continue without an account»: the data stays on the device only'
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
            'ما سُجّل على الجهاز قبل الدخول ينتقل إلى الحساب دون تكرار أي تمرين.',
            'من لا حساب له يستعمل «اليوم» والتمارين والنوم كاملة على جهازه.'
          ],
          [
            'What was logged on the device before signing in moves to the account without any workout twice.',
            'A user without an account has all of Today, workouts and sleep on the device.'
          ]
        )
      }),
      screen('today', {
        required: true,
        preview: 'fitness',
        name: both('اليوم', 'Today'),
        purpose: both(
          'يجيب في نظرة واحدة: كم تحرّكت اليوم، وكم بقي على أهدافي.',
          'Answers at a glance: how much have I moved today, and how far am I from my goals.'
        ),
        sections: both(
          [
            'شريط الأيام السبعة الأخيرة، ونقر يوم يعرض أرقامه',
            'ثلاث حلقات: الحركة (سعرات)، التمرين (دقائق)، الوقوف (ساعات)',
            'الخطوات والمسافة والسعرات، مع رسم صغير لكل ساعة',
            'بطاقة نصيحة بزر يبدأ تمرينًا مقترحًا',
            'نبض القلب من الساعة مباشرة، مع زر لإيقاف التحديث',
            'الماء: أكواب تُملأ أو تُفرغ بنقرة، وعدّاد نحو الهدف'
          ],
          [
            'A strip of the last seven days; tapping a day shows its numbers',
            'Three rings: move (calories), exercise (minutes), stand (hours)',
            'Steps, distance and calories, with a small chart per hour',
            'A tip card with a key that starts a suggested workout',
            'The heart rate live from the watch, with a key that pauses it',
            'Water: glasses that fill or empty with a tap, and a count toward the goal'
          ]
        ),
        states: both(
          [
            ['مزامنة', 'سحب الصفحة إلى أسفل يزامن مع الساعة، والأرقام القديمة تبقى ظاهرة حتى تصل الجديدة.'],
            ['بلا ساعة', 'تختفي بطاقة النبض، ومكانها «اربط ساعة».'],
            ['إذن الحركة مغلق', 'بطاقة الخطوات تشرح السبب وفيها زر يفتح الإعدادات.']
          ],
          [
            ['Syncing', 'Pulling the page down syncs with the watch; the old numbers stay until the new ones arrive.'],
            ['No watch', 'The heart card is left out, with «Connect a watch» in its place.'],
            ['Motion permission off', 'The steps card says why, with a key that opens the settings.']
          ]
        ),
        acceptance: both(
          [
            'نقر يوم في الشريط يغيّر الحلقات والخطوات والماء إلى أرقام ذلك اليوم معًا.',
            'إغلاق حلقة يُعلن عنه مرة واحدة في اليوم، لا عند كل إعادة رسم.'
          ],
          [
            'Tapping a day in the strip changes the rings, steps and water to that day’s numbers together.',
            'Closing a ring is announced once a day, never on every redraw.'
          ]
        )
      }),
      screen('workouts', {
        required: true,
        preview: 'fitness',
        name: both('التمارين', 'Workouts'),
        purpose: both(
          'يبدأ منها المستخدم تمرينًا بنقرة، ويرجع إلى تمارينه السابقة.',
          'Where the user starts a workout in one tap and goes back to past ones.'
        ),
        sections: both(
          [
            'الأنواع: الكل، جري، مشي، دراجة، قوة، يوغا',
            'تحدي الأسبوع بشريط تقدّم',
            'قائمة التمارين: زر يبدأ فورًا، والصف يفتح شاشة الهدف',
            'شاشة الهدف: مفتوح، زمن، مسافة، سعرات، مع تنبيهات صوتية وإيقاف تلقائي',
            'آخر التمارين: سحب الصف أو «⋯» يعطي «كرّر» و«شارك»'
          ],
          [
            'Kinds: all, run, walk, cycle, strength, yoga',
            'The week’s challenge with a progress bar',
            'The workouts list: a key that starts at once, and a row that opens the goal screen',
            'The goal screen: open, time, distance, calories, with voice cues and auto pause',
            'Recent workouts: swiping a row or «⋯» gives «Again» and «Share»'
          ]
        ),
        states: both(
          [
            ['لا تمارين بعد', 'رسالة الفراغ تدلّ على أول تمرين في القائمة.'],
            ['نوع بلا تمارين', 'سطر «لا تمارين من هذا النوع» مع «عرض الكل».']
          ],
          [
            ['No workouts yet', 'The empty message points at the first workout in the list.'],
            ['Kind with no workouts', 'A «No workouts of this kind» line with «Show all».']
          ]
        ),
        acceptance: both(
          [
            'زر البدء في القائمة يبدأ التمرين بنقرة واحدة، دون أسئلة.',
            'قيم الهدف لا تتجاوز حدودها (مثل 5 إلى 300 دقيقة)، وأزرار الزيادة تتعطّل عند الحد.'
          ],
          [
            'The start key in the list starts the workout in one tap, with no questions.',
            'Goal values stay within their limits (such as 5 to 300 minutes), and the steppers turn off at the limit.'
          ]
        )
      }),
      screen('live', {
        required: true,
        preview: 'fitness',
        name: both('التمرين الجاري', 'Live workout'),
        purpose: both(
          'يعرض أثناء التمرين الأرقام التي تهمّ بخط كبير، ويحميها من لمسة خاطئة.',
          'Shows the numbers that matter in large type during the workout, and guards them from a wrong touch.'
        ),
        sections: both(
          [
            'الساعة الجارية بخط كبير',
            'المسافة والسرعة (دقيقة لكل كم) ونبض القلب والسعرات',
            'منطقة النبض (1 إلى 5) بلونها واسمها',
            'شريط الهدف وما بقي منه',
            'إيقاف مؤقت واستئناف، وقفل للأزرار',
            '«إنهاء» بعد تأكيد'
          ],
          [
            'The running clock in large type',
            'Distance, pace (minutes per km), heart rate and calories',
            'The heart-rate zone (1 to 5) with its color and name',
            'The goal bar and what is left of it',
            'Pause and resume, and a lock for the keys',
            '«End» after a confirmation'
          ]
        ),
        states: both(
          [
            ['متوقف مؤقتًا', 'الساعة ثابتة، و«استئناف» هو الزر الأبرز.'],
            ['لا إشارة GPS', 'المسافة تُقدَّر من الحركة وتُعلَّم «تقديرية».'],
            ['انقطعت الساعة', 'النبض يظهر «—» ويعود وحده حين تعود الساعة.']
          ],
          [
            ['Paused', 'The clock stands still, and «Resume» is the main key.'],
            ['No GPS signal', 'Distance is estimated from motion and marked «estimated».'],
            ['Watch lost', 'The heart rate shows «—» and comes back by itself with the watch.']
          ]
        ),
        acceptance: both(
          [
            'الساعة لا تفقد وقتًا إذا أُغلقت الشاشة أو ذهب التطبيق إلى الخلفية.',
            'لا ينتهي التمرين إلا بعد تأكيد، ولا يُغلق بسحب الشاشة.'
          ],
          [
            'The clock loses no time when the screen locks or the app goes to the background.',
            'The workout ends only after a confirmation, and a swipe never closes it.'
          ]
        )
      }),
      screen('summary', {
        required: true,
        preview: 'fitness',
        name: both('ملخص التمرين', 'Workout summary'),
        purpose: both(
          'يُري المستخدم ما أنجزه، ويحفظ التمرين في سجلّه وحلقاته.',
          'Shows the user what they did, and saves the workout to their log and rings.'
        ),
        sections: both(
          [
            'النوع والتاريخ والوقت والمدة',
            'المسافة والسرعة والسعرات ومتوسط النبض والصعود',
            'المسار مرسومًا للتمارين الخارجية',
            'التقسيم لكل كيلومتر',
            'الوقت في كل منطقة نبض',
            '«شارك» صورةً للملخص، و«حذف» مع تراجع'
          ],
          [
            'Kind, date, time and duration',
            'Distance, pace, calories, average heart rate and climb',
            'The route drawn, for outdoor workouts',
            'Splits per kilometer',
            'Time in each heart-rate zone',
            '«Share» as a picture of the summary, and «Delete» with undo'
          ]
        ),
        states: both(
          [
            ['تمرين داخلي', 'لا خريطة ولا تقسيم، والأرقام تبدأ من المدة.'],
            ['بلا اتصال', 'يُحفظ على الجوال، ويُزامن حين يعود الاتصال.']
          ],
          [
            ['Indoor workout', 'No map and no splits; the numbers start with the duration.'],
            ['Offline', 'Saved on the phone, and synced when the connection is back.']
          ]
        ),
        acceptance: both(
          [
            'التمرين المنتهي يظهر أولًا في «آخر التمارين» ويُحسب في الحلقات وتحدي الأسبوع.',
            'صورة المشاركة تُخفي أول المسار وآخره (نحو 200 م) حتى لا يظهر عنوان البيت.'
          ],
          [
            'A finished workout shows first in «Recent» and counts toward the rings and the week’s challenge.',
            'The shared picture hides the first and last part of the route (about 200 m) so the home address does not show.'
          ]
        )
      }),
      screen('plans', {
        name: both('البرامج', 'Plans'),
        purpose: both(
          'تقسّم هدفًا كبيرًا (مثل جري 5 كم) إلى حصص أسبوعية في الأيام التي يختارها المستخدم.',
          'Breaks a big goal (such as running 5 km) into weekly sessions on the days the user picks.'
        ),
        sections: both(
          [
            'البرامج: الاسم، عدد الأسابيع، الحصص في الأسبوع، المستوى',
            'صفحة البرنامج: الأسابيع وحصصها',
            'اختيار أيام الأسبوع ووقت التذكير',
            'حصة اليوم بزر يبدأها',
            'التقدّم: الحصص المنجزة من الكل'
          ],
          [
            'Plans: name, number of weeks, sessions a week, level',
            'The plan page: the weeks and their sessions',
            'Picking the days of the week and the reminder time',
            'Today’s session, with a key that starts it',
            'Progress: sessions done out of all'
          ]
        ),
        states: both(
          [
            ['بلا برنامج', 'ثلاثة برامج مقترحة حسب هدف البداية.'],
            ['حصة فائتة', 'تنتقل إلى اليوم المختار التالي، بلا لوم.']
          ],
          [
            ['No plan', 'Three plans suggested from the starting goal.'],
            ['Missed session', 'It moves to the next chosen day, without blame.']
          ]
        ),
        acceptance: both(
          [
            'الانضمام إلى برنامج يضع حصصه في الأيام المختارة فقط.',
            'برنامج واحد نشط في كل وقت، والخروج منه يحفظ ما أُنجز.'
          ],
          [
            'Joining a plan puts its sessions on the chosen days only.',
            'One plan is active at a time, and leaving it keeps what was done.'
          ]
        )
      }),
      screen('sleep', {
        preview: 'fitness',
        name: both('النوم', 'Sleep'),
        purpose: both(
          'يُري المستخدم كيف نام، ويساعده على وقت نوم ثابت.',
          'Shows the user how they slept, and helps them keep a steady bedtime.'
        ),
        sections: both(
          [
            'الليلة الماضية بمراحلها: يقظة، أحلام، خفيف، عميق (نقر مرحلة يبرزها)',
            'ليالي الأسبوع مقارنة بالخطة',
            'وقت النوم ووقت الاستيقاظ بأزرار زيادة ونقص',
            'مفتاحا «الاستعداد للنوم» و«المنبّه»'
          ],
          [
            'Last night by stage: awake, REM, light, deep (tapping a stage picks it out)',
            'The week’s nights against the plan',
            'Bedtime and wake-up with steppers',
            '«Wind down» and «Alarm» switches'
          ]
        ),
        states: both(
          [
            ['لا بيانات نوم', 'رسالة تشرح أن الساعة تسجّل النوم، مع «أضف يدويًا».'],
            ['ليلة ناقصة', 'تُرسم المراحل المسجّلة فقط، وسطر يقول إن الباقي لم يُسجّل.']
          ],
          [
            ['No sleep data', 'A message that the watch records sleep, with «Add by hand».'],
            ['Partial night', 'Only the recorded stages are drawn, with a line that the rest was not recorded.']
          ]
        ),
        acceptance: both(
          ['تغيير وقت النوم يحرّك خط الخطة في رسم الأسبوع فورًا.', 'كل مرحلة لها اسم ومدة مكتوبان، لا لون وحده.'],
          [
            'Changing the bedtime moves the plan line in the week’s chart at once.',
            'Each stage has a written name and duration, never color alone.'
          ]
        )
      }),
      screen('progress', {
        preview: 'fitness',
        name: both('التقدّم', 'Progress'),
        purpose: both(
          'يُري التغيّر عبر الأسابيع والأشهر، والإنجازات التي نالها المستخدم.',
          'Shows the change over weeks and months, and the achievements the user has earned.'
        ),
        sections: both(
          [
            'أسبوع أو شهر',
            'المقياس: الحركة، التمرين، الخطوات، المسافة',
            'رسم أعمدة، ونقر عمود يقول يومه وقيمته',
            'المتوسط والمقارنة بالفترة السابقة',
            'الوزن بإدخال يدوي ورسم خطّي، إن أُدخل',
            'الإنجازات: شارات تفتح ورقة تشرح كل واحدة'
          ],
          [
            'Week or month',
            'The metric: move, exercise, steps, distance',
            'A bar chart; tapping a bar tells its day and value',
            'The average, and the change from the period before',
            'Weight, entered by hand, as a line chart, if entered',
            'Achievements: badges that open a sheet explaining each one'
          ]
        ),
        states: both(
          [
            ['بيانات قليلة', 'أقل من ثلاثة أيام: سطر «نحتاج أيامًا أكثر لنرسم التقدّم».'],
            ['شارة جديدة', 'تبرز الشارة مرة واحدة عند أول فتح بعد نيلها.']
          ],
          [
            ['Little data', 'Under three days: a «We need a few more days to draw your progress» line.'],
            ['New badge', 'The badge stands out once, the first time the page opens after it is earned.']
          ]
        ),
        acceptance: both(
          ['كل عمود يقرؤه قارئ الشاشة بيومه وقيمته ووحدته.', 'تبديل الأسبوع والشهر يبقي المقياس المختار.'],
          [
            'A screen reader reads each bar with its day, value and unit.',
            'Switching between week and month keeps the chosen metric.'
          ]
        )
      }),
      screen('profile', {
        preview: 'fitness',
        name: both('حسابي والإعدادات', 'Profile and settings'),
        purpose: both(
          'يضبط فيه المستخدم أهدافه وأجهزته وتنبيهاته من مكان واحد.',
          'Where the user sets their goals, devices and reminders in one place.'
        ),
        sections: both(
          [
            'الاسم والصورة',
            'الأهداف اليومية بأزرار زيادة ونقص داخل حدود معقولة',
            'الوحدات: كم أو ميل',
            'الأجهزة المرتبطة: ربط، مزامنة، فصل بعد تأكيد',
            'التنبيهات: الحركة، الوقوف، الماء، النوم، وساعات الهدوء',
            'مشاركة البيانات مع تطبيق «صحة» أو Health Connect',
            '«بياناتك الصحية» و«تسجيل الخروج» بعد تأكيد'
          ],
          [
            'Name and photo',
            'Daily goals with steppers within sensible limits',
            'Units: km or miles',
            'Connected devices: connect, sync, disconnect after a confirmation',
            'Reminders: move, stand, water, sleep, and quiet hours',
            'Sharing data with Apple Health or Health Connect',
            '«Your health data» and «Sign out» after a confirmation'
          ]
        ),
        states: both(
          [
            ['مزامنة جهاز', 'مؤشر في صف الجهاز، ووقت آخر مزامنة بعدها.'],
            ['فشلت المزامنة', 'سطر خطأ في صف الجهاز مع «أعد المحاولة».']
          ],
          [
            ['Syncing a device', 'A spinner in the device row, then the time of the last sync.'],
            ['Sync failed', 'An error line in the device row with «Try again».']
          ]
        ),
        acceptance: both(
          ['تغيير هدف يومي يغيّر الحلقة في «اليوم» فورًا.', 'تسجيل الخروج يسأل أولًا، ثم لا يبقى على الشاشة أي رقم صحي.'],
          [
            'Changing a daily goal changes its ring on Today at once.',
            'Signing out asks first, and then no health number is left on screen.'
          ]
        )
      }),
      screen('healthData', {
        required: true,
        name: both('بياناتك الصحية', 'Your health data'),
        purpose: both(
          'يعرف المستخدم ما يُحفظ عنه وأين، ويصدّره أو يحذفه كله بنفسه.',
          'The user knows what is kept about them and where, and exports or deletes all of it themselves.'
        ),
        sections: both(
          [
            'ما يُحفظ وأين: على الجوال فقط، أو في الحساب أيضًا (مع مكان الخوادم)',
            'الأذونات الممنوحة، ولكل واحد زر يفتح إعدادات الجهاز',
            'المشاركة مع تطبيق «صحة» أو Health Connect: ما يُقرأ وما يُكتب',
            '«صدّر بياناتي»: ملف واحد بكل السجلات',
            '«احذف بياناتي»: من الجوال والحساب، بعد كتابة كلمة للتأكيد',
            'رابط سياسة الخصوصية وفق نظام حماية البيانات الشخصية'
          ],
          [
            'What is kept and where: on the phone only, or in the account too (with where the servers are)',
            'The permissions granted, each with a key that opens the device settings',
            'Sharing with Apple Health or Health Connect: what is read and what is written',
            '«Export my data»: one file with every record',
            '«Delete my data»: from the phone and the account, after typing a word to confirm',
            'A link to the privacy policy under the Personal Data Protection Law'
          ]
        ),
        states: both(
          [
            ['تجهيز الملف', 'مؤشر وسطر «نجهّز ملفك»، ويصل إشعار حين يجهز.'],
            ['تأكيد الحذف', 'زر الحذف معطّل حتى تُكتب الكلمة، ويقول النص إنه لا تراجع.']
          ],
          [
            ['Preparing the file', 'A spinner and a «Preparing your file» line, and a notice when it is ready.'],
            [
              'Confirming deletion',
              'The delete key stays off until the word is typed, and the text says there is no undo.'
            ]
          ]
        ),
        acceptance: both(
          [
            'الحذف يمسح البيانات من الجوال والحساب ثم يخرج المستخدم، ولا يبقى منها شيء في التطبيق.',
            'لا تُرسل أي قيمة صحية إلى أدوات الإحصاء أو الإعلانات.'
          ],
          [
            'Deleting wipes the data from the phone and the account, then signs the user out; nothing of it stays in the app.',
            'No health value is ever sent to analytics or advertising tools.'
          ]
        )
      })
    ],
    features: [
      [
        'rings',
        true,
        both('الحلقات والأهداف اليومية', 'Rings and daily goals'),
        both(
          'ثلاث حلقات للحركة والتمرين والوقوف تمتلئ نحو أهداف يغيّرها المستخدم، وتبدأ من جديد منتصف الليل.',
          'Three rings for move, exercise and stand that fill toward goals the user sets, starting over at midnight.'
        )
      ],
      [
        'healthSync',
        true,
        both('الربط مع «صحة» وHealth Connect', 'Apple Health and Health Connect'),
        both(
          'يقرأ الخطوات والنبض والنوم من تطبيق الصحة في الجهاز، ويكتب التمارين فيه، وكل نوع بإذن منفصل.',
          'Reads steps, heart rate and sleep from the device’s health app and writes workouts to it, each kind with its own permission.'
        )
      ],
      [
        'watch',
        true,
        both('الساعات والأجهزة', 'Watches and devices'),
        both(
          'ربط ساعة أو حزام نبض، ونبض مباشر في «اليوم» وأثناء التمرين، ووقت آخر مزامنة ظاهر.',
          'Connect a watch or a heart strap; live heart rate on Today and during workouts; the last sync time shows.'
        )
      ],
      [
        'water',
        true,
        both('الماء', 'Water'),
        both(
          'أكواب يُضاف كل منها بنقرة ويُلغى بنقرة، وهدف يومي يُعلن عنه مرة حين يكتمل.',
          'Glasses added with a tap and taken back with a tap, and a daily goal announced once when reached.'
        )
      ],
      [
        'sleep',
        true,
        both('النوم', 'Sleep'),
        both(
          'مراحل النوم من الساعة أو إدخال يدوي، ووقت نوم مخطط مع منبّه.',
          'Sleep stages from the watch or entered by hand, and a planned bedtime with an alarm.'
        )
      ],
      [
        'challenges',
        true,
        both('التحديات والإنجازات', 'Challenges and achievements'),
        both(
          'تحدٍّ أسبوعي بشريط تقدّم، وشارات تُنال بأفعال واضحة مكتوبة على كل شارة.',
          'A weekly challenge with a progress bar, and badges earned for clear actions written on each badge.'
        )
      ],
      [
        'plans',
        true,
        both('البرامج', 'Plans'),
        both(
          'برامج بأسابيع وحصص في أيام يختارها المستخدم، وحصة فائتة تنتقل إلى اليوم التالي المختار.',
          'Plans of weeks and sessions on days the user picks; a missed session moves to the next chosen day.'
        )
      ],
      [
        'reminders',
        true,
        both('التنبيهات', 'Reminders'),
        both(
          'تنبيهات للحركة والوقوف والماء والنوم، تسكت في ساعات الهدوء وأثناء التمرين.',
          'Reminders to move, stand, drink and sleep, silent during quiet hours and during a workout.'
        )
      ],
      [
        'ramadan',
        true,
        both('وضع رمضان', 'Ramadan mode'),
        both(
          'يعمل وحده في رمضان حسب التقويم الهجري: لا تنبيه ماء بين الفجر والمغرب، وتنبيهات الماء والتمرين بين الإفطار والسحور بأوقات مدينة المستخدم، ويمكن إيقافه.',
          'Turns on by itself in Ramadan by the Hijri calendar: no water reminders between dawn and sunset, and water and workout reminders between iftar and suhoor at the user’s city times; it can be turned off.'
        )
      ],
      [
        'friends',
        false,
        both('الأصدقاء والمقارنة', 'Friends and comparing'),
        both(
          'دعوة صديق برابط ومقارنة الحلقات فقط، وكل طرف يوقف المشاركة متى شاء.',
          'Invite a friend with a link and compare rings only; either side can stop sharing at any time.'
        )
      ]
    ],
    data: [
      [
        'profile',
        null,
        both('الملف الشخصي', 'Profile'),
        both(
          'الاسم، الجوال 05xxxxxxxx أو البريد (للحساب فقط)، سنة الميلاد، الطول، الوزن، الوحدات، الأهداف اليومية، المدينة (لأوقات رمضان)',
          'Name, mobile 05xxxxxxxx or email (account only), birth year, height, weight, units, daily goals, city (for Ramadan times)'
        )
      ],
      [
        'activity',
        null,
        both('نشاط اليوم', 'Daily activity'),
        both(
          'التاريخ، سعرات الحركة، دقائق التمرين، ساعات الوقوف، الخطوات لكل ساعة، المسافة، المصدر (الجوال، الساعة، يدوي)',
          'Date, move calories, exercise minutes, stand hours, steps per hour, distance, source (phone, watch, by hand)'
        )
      ],
      [
        'workouts',
        null,
        both('التمارين', 'Workouts'),
        both(
          'النوع، البداية، المدة، المسافة، السعرات، متوسط النبض وأعلاه، الوقت في كل منطقة، التقسيم لكل كم، نقاط المسار (على الجوال، وفي الحساب إن كان)، الهدف',
          'Kind, start, duration, distance, calories, average and top heart rate, time per zone, splits per km, route points (on the phone, and in the account if any), goal'
        )
      ],
      [
        'sleep',
        'sleep',
        both('النوم', 'Sleep'),
        both(
          'الليلة، وقت النوم والاستيقاظ، المراحل بأوقاتها، المصدر، وقت النوم المخطط',
          'The night, bedtime and wake-up, the stages with their times, source, planned bedtime'
        )
      ],
      [
        'water',
        'water',
        both('الماء', 'Water'),
        both('التاريخ، كل كوب ووقته، الهدف اليومي', 'Date, each glass and its time, the daily goal')
      ],
      [
        'plans',
        'plans',
        both('البرامج', 'Plans'),
        both(
          'البرنامج، تاريخ البدء، الأيام المختارة، وقت التذكير، الحصص المنجزة',
          'The plan, start date, chosen days, reminder time, sessions done'
        )
      ],
      [
        'consents',
        null,
        both('الأذونات والموافقات', 'Permissions and consents'),
        both(
          'كل إذن ممنوح ووقته، خيارات المشاركة، تاريخ طلب التصدير أو الحذف',
          'Each permission granted and when, sharing choices, the date of an export or deletion request'
        )
      ]
    ],
    nav: both(
      [
        'شريط تبويبات سفلي بخمسة: اليوم، التمارين، النوم، التقدّم، حسابي. البرامج داخل «التمارين».',
        'المسار الرئيسي: البداية ← اليوم ← التمارين ← (الهدف) ← التمرين الجاري ← الملخص ← اليوم بحلقات محدّثة.',
        'التمرين الجاري يغطي الشاشة كلها بلا شريط تبويبات، ولا يُغلق إلا بـ«إنهاء» بعد تأكيد.',
        'الصفحات الفرعية (هدف التمرين، الملخص، الجهاز) تُدفع فوق التبويب ولها زر رجوع؛ الأوراق (الشارة، المشاركة) تُغلق بالسحب.',
        '«بياناتك الصحية» والدخول من «حسابي»، والدخول اختياري.'
      ],
      [
        'A bottom tab bar of five: Today, Workouts, Sleep, Progress, Profile. Plans sit inside Workouts.',
        'The main path: getting started → Today → Workouts → (goal) → live workout → summary → Today with updated rings.',
        'The live workout covers the whole screen with no tab bar, and closes only through «End» after a confirmation.',
        'Inner pages (workout goal, summary, device) push over the tab with a back key; sheets (badge, share) close with a swipe.',
        '«Your health data» and sign in from Profile; signing in is optional.'
      ]
    ),
    copy: [
      [
        'emptyWorkouts',
        null,
        both(
          'لا تمارين بعد. اختر تمرينًا من القائمة واضغط «ابدأ».',
          'No workouts yet. Pick one from the list and press «Start».'
        )
      ],
      [
        'motionOff',
        null,
        both(
          'نحتاج إذن الحركة لنعدّ خطواتك. فعّله من الإعدادات.',
          'We need the motion permission to count your steps. Turn it on in Settings.'
        )
      ],
      [
        'endWorkout',
        null,
        both('إنهاء التمرين؟ سيُحفظ وقته ومسافته.', 'End the workout? Its time and distance will be saved.')
      ],
      [
        'shortWorkout',
        null,
        both('التمرين أقصر من دقيقة. احفظه أم احذفه؟', 'This workout is under a minute. Save it or discard it?')
      ],
      [
        'savedOffline',
        null,
        both('حُفظ على جوالك، وسيُزامن حين يعود الاتصال.', 'Saved on your phone; it will sync when you are back online.')
      ],
      ['workoutDeleted', null, both('حُذف التمرين.', 'Workout deleted.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'deleteData',
        null,
        both(
          'سيُحذف كل ما سُجّل عنك من الجوال والحساب، ولا يمكن التراجع. اكتب «حذف» للتأكيد.',
          'Everything logged about you will be deleted from the phone and the account, with no undo. Type «delete» to confirm.'
        )
      ],
      ['dataDeleted', null, both('حُذفت بياناتك.', 'Your data was deleted.')],
      ['exportReady', null, both('ملف بياناتك جاهز.', 'Your data file is ready.')],
      ['ringClosed', 'rings', both('أغلقت حلقة {ring} اليوم.', 'You closed your {ring} ring today.')],
      ['waterGoal', 'water', both('بلغت هدف الماء اليوم: {n} أكواب.', 'You reached today’s water goal: {n} glasses.')],
      [
        'noWatch',
        'watch',
        both('لا ساعة مرتبطة. اربط واحدة لترى نبضك.', 'No watch connected. Connect one to see your heart rate.')
      ],
      [
        'syncFailed',
        'watch',
        both('تعذّرت المزامنة مع {device}. أعد المحاولة.', 'Could not sync with {device}. Try again.')
      ],
      [
        'noSleep',
        'sleep',
        both(
          'لم يُسجّل نوم الليلة الماضية. البس الساعة عند النوم أو أضفه يدويًا.',
          'No sleep was recorded last night. Wear the watch to bed or add it by hand.'
        )
      ],
      ['challengeDone', 'challenges', both('أنهيت تحدي الأسبوع: {km}.', 'You finished the week’s challenge: {km}.')],
      [
        'ramadanOn',
        'ramadan',
        both(
          'وضع رمضان: تنبيهات الماء بين الإفطار {iftar} والسحور {suhoor}.',
          'Ramadan mode: water reminders between iftar at {iftar} and suhoor at {suhoor}.'
        )
      ]
    ]
  };
});

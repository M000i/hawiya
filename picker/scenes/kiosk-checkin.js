/*
 * Preview scene: the self check-in kiosk at the entrance of a medical clinics centre (catalog plan, phase 7, batch 2).
 * Browser: window.Hawiya.scenes['kiosk-checkin'].
 *
 * An upright kiosk (ctx.pos, scenes/pos-kit.js; the kiosk frame of scenes/devices.js) with its card reader and its
 * ticket printer, at «مجمع عيادات الريان» (an invented centre). It checks in appointments and gives queue numbers.
 *   Welcome      the date and time, how many people wait now, the average wait, the clinics open now, and three big
 *                choices: «لدي موعد», «زيارة بدون موعد», «استلام نتائج أو أدوية»; a language note.
 *   Appointment  the mobile number or the ID on the big number pad (grouped as it is typed: 05x xxx xxxx; too short
 *                or a wrong start says so), «Find my appointment» (a short wait), the appointment's card (doctor,
 *                clinic, time, floor and room, the copay), «Confirm arrival», the copay by card at the kiosk's reader
 *                («Present card», then «Approved») or at reception, then the queue ticket out of the printer and the
 *                number, the people ahead and the expected wait on the screen.
 *   Walk-in      the services with today's wait (radiology closed now: «Opens at 4:00 pm»), insurance or self-pay,
 *                then a ticket.
 *   Collect      medicine from the pharmacy or results from the lab, the number on the pad, then a ticket for the
 *                counter.
 *   Access       one key, always on screen: the content moves down into the lower part of the screen (reachable
 *                from a wheelchair) and the text grows; pressed again, it goes back.
 *   Idle         30 s without a touch on any screen but the welcome one: «Are you still there?» counts down 20 s;
 *                «Start over» (or the end of the count) returns to the welcome screen and clears what was entered.
 *                Every touch or key in the screen starts the 30 s again.
 * The keyboard: the digits, Backspace and Enter work on the number pad's screens.
 *
 * The state, start(): the welcome screen.
 *   view  'welcome' | 'appt' | 'walk' | 'collect'; step  the step in the view (appt: id, finding, found, pay, card,
 *   done; walk: service, cover, done; collect: what, id, finding, done); num  the digits entered; err  null |
 *   'short' | 'start'; method  the copay's way ('card' | 'desk'); paid  'card' | 'desk' once chosen; service  the
 *   walk-in service's id; cover  'ins' | 'self'; counter  'rx' | 'lab'; access  the accessibility mode; idle  null or
 *   the seconds left; seq  the idle timer's turn (a touch starts a new one, and the old one stops).
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var NS = 'http://www.w3.org/2000/svg';

  var TEXT = {
    ar: {
      clinic: 'مجمع عيادات الريان',
      app: 'تسجيل الوصول الذاتي',
      am: 'ص',
      pm: 'م',
      hello: 'أهلًا بك',
      helloSub: 'سجّل وصولك لموعدك أو خذ رقم انتظار، في أقل من دقيقة.',
      now: 'الآن في المجمع',
      waiting: 'في الانتظار',
      avgWait: 'متوسط الانتظار',
      openNow: 'العيادات المفتوحة',
      openOf: '{n} من {m}',
      calling: 'يُنادى الآن',
      room: 'غرفة {r}',
      choose: 'ماذا تريد اليوم؟',
      appt: 'لدي موعد',
      apptSub: 'سجّل وصولك برقم جوالك أو هويتك',
      walk: 'زيارة بدون موعد',
      walkSub: 'خذ رقمًا لأقرب طبيب متاح',
      collect: 'استلام نتائج أو أدوية',
      collectSub: 'وصفتك أو نتائجك جاهزة؟',
      langNote: 'الخدمة بالعربية والإنجليزية، ولغات أخرى لدى الاستقبال',
      help: 'تحتاج مساعدة؟ موظفو الاستقبال بجوار الشاشة.',
      access: 'وضع الوصول',
      accessOn: 'وضع الوصول مفعّل: الأزرار في أسفل الشاشة والخط أكبر.',
      back: 'رجوع',
      home: 'البداية',
      steps: 'الخطوات',
      stepsAppt: ['رقمك', 'موعدك', 'الدفع', 'تذكرتك'],
      stepsWalk: ['الخدمة', 'طريقة الدفع', 'تذكرتك'],
      stepsCollect: ['الطلب', 'رقمك', 'تذكرتك'],
      idTitle: 'أدخل رقم جوالك أو هويتك',
      idSub: 'رقم الجوال المسجّل لدينا، أو رقم الهوية الوطنية أو الإقامة.',
      idField: 'الرقم المدخل',
      idEmpty: 'مثال: {x}',
      kindPhone: 'رقم جوال',
      kindId: 'هوية وطنية',
      kindIqama: 'إقامة',
      count: '{n} من {m} أرقام',
      errShort: 'الرقم ناقص: أدخل {m} أرقام كاملة.',
      errStart: 'يبدأ رقم الجوال بـ {a}، والهوية بـ {b} أو {c}.',
      find: 'ابحث عن موعدي',
      finding: 'نبحث عن موعدك…',
      findingCollect: 'نبحث عن طلبك…',
      apptToday: 'موعدك اليوم',
      apptIn: 'بعد {t}',
      patient: 'فهد ع.',
      doctor: 'د. عبدالله الشهري',
      dept: 'عيادة الباطنة',
      time: 'الوقت',
      doc: 'الطبيب',
      clinicLabel: 'العيادة',
      where: 'المكان',
      floorRoom: 'الدور {f} · غرفة {r}',
      copay: 'مبلغ التحمّل',
      insurer: 'التأمين: الدرع الطبي · الفئة ب',
      confirm: 'تأكيد الحضور',
      notMine: 'ليس موعدي',
      payTitle: 'مبلغ التحمّل',
      paySub: 'يغطي تأمينك بقية الزيارة. كيف تدفع؟',
      payCard: 'بالبطاقة هنا',
      payCardSub: 'مدى · فيزا · ماستركارد · Apple Pay',
      payDesk: 'عند الاستقبال',
      payDeskSub: 'قبل دخولك على الطبيب',
      payGo: 'متابعة',
      cardTitle: 'قرّب بطاقتك أو جوالك من جهاز الدفع',
      cardSub: 'الجهاز أسفل الشاشة. لا تُخرج البطاقة حتى تسمع الصوت.',
      cardWait: 'بانتظار البطاقة…',
      readerPresent: 'قرّب البطاقة',
      readerOk: 'تمت الموافقة',
      cancelPay: 'ألغِ الدفع',
      doneAppt: 'تم تسجيل وصولك',
      doneWalk: 'رقمك جاهز',
      doneCollect: 'طلبك جاهز',
      yourNo: 'رقمك',
      ahead: 'أمامك',
      eta: 'الانتظار المتوقع',
      about: 'نحو {t}',
      paidCard: 'دُفع مبلغ التحمّل بالبطاقة',
      payAtDesk: 'ادفع مبلغ التحمّل عند الاستقبال قبل دخولك',
      takeTicket: 'خذ تذكرتك من الطابعة أسفل الشاشة.',
      sms: 'وأرسلنا رقمك برسالة نصية إلى جوالك المسجّل.',
      watch: 'تابع شاشة النداء في صالة الانتظار.',
      finish: 'تم',
      ticketSub: 'غرفة {r} · الدور {f}',
      serviceTitle: 'اختر الخدمة',
      serviceSub: 'الانتظار المعروض تقديري لهذا اليوم.',
      services: [
        { name: 'الطب العام', place: 'الدور الأول' },
        { name: 'الأسنان', place: 'الدور الأول' },
        { name: 'الأطفال', place: 'الدور الثاني' },
        { name: 'المختبر والتحاليل', place: 'الدور الأرضي' },
        { name: 'الصيدلية', place: 'الدور الأرضي' },
        { name: 'الأشعة', place: 'الدور الأرضي' }
      ],
      waitLine: 'الانتظار نحو {t}',
      aheadLine: 'قبلك {n}',
      closed: 'مغلقة الآن',
      opensAt: 'تفتح {t}',
      coverTitle: 'كيف ستدفع؟',
      ins: 'تأمين طبي',
      insSub: 'أبرز بطاقة التأمين عند الاستقبال',
      self: 'على حسابي',
      selfFee: 'الكشفية {fee} شاملة الضريبة',
      selfAtCounter: 'تُحسب عند الشباك، شاملة الضريبة',
      getNo: 'خذ رقمك',
      coverIns: 'أبرز بطاقة التأمين عند الاستقبال قبل دخولك.',
      coverSelf: 'ادفع عند الاستقبال قبل دخولك.',
      collectTitle: 'ماذا تستلم؟',
      rx: 'أدوية من الصيدلية',
      rxSub: 'وصفة من طبيبك اليوم أو في زيارة سابقة',
      lab: 'نتائج التحاليل أو الأشعة',
      labSub: 'نسخة مطبوعة، وتصلك أيضًا في تطبيقنا',
      collectId: 'أدخل رقم جوالك أو هويتك',
      readyRx: 'وصفتك جاهزة: {n} أصناف',
      readyLab: 'نتائجك جاهزة: تحليل الدم الشامل وفيتامين د',
      counterRx: 'الصيدلية · الشباك {n}',
      counterLab: 'شباك النتائج · الدور الأرضي',
      minutes: { few: '{n} دقائق', other: '{n} دقيقة' },
      idleBody: 'سنعود إلى البداية بعد {t}، ويُمسح ما أدخلته.',
      idleStay: 'نعم، أكمل'
    },
    en: {
      clinic: 'Al Rayyan Medical Clinics',
      app: 'Self check-in',
      am: 'am',
      pm: 'pm',
      hello: 'Welcome',
      helloSub: 'Check in for your appointment or take a queue number, in under a minute.',
      now: 'Now at the centre',
      waiting: 'Waiting',
      avgWait: 'Average wait',
      openNow: 'Clinics open',
      openOf: '{n} of {m}',
      calling: 'Now calling',
      room: 'Room {r}',
      choose: 'What brings you in today?',
      appt: 'I have an appointment',
      apptSub: 'Check in with your mobile number or ID',
      walk: 'Walk-in visit',
      walkSub: 'Take a number for the next free doctor',
      collect: 'Collect results or medicine',
      collectSub: 'Prescription or results ready?',
      langNote: 'Service in Arabic and English; other languages at reception',
      help: 'Need help? Reception is right beside this screen.',
      access: 'Accessibility',
      accessOn: 'Accessibility mode is on: the keys are at the bottom of the screen and the text is larger.',
      back: 'Back',
      home: 'Start',
      steps: 'Steps',
      stepsAppt: ['Your number', 'Appointment', 'Payment', 'Ticket'],
      stepsWalk: ['Service', 'Payment', 'Ticket'],
      stepsCollect: ['Request', 'Your number', 'Ticket'],
      idTitle: 'Enter your mobile number or ID',
      idSub: 'The mobile number we have on file, or your national ID or iqama number.',
      idField: 'Number entered',
      idEmpty: 'For example {x}',
      kindPhone: 'Mobile number',
      kindId: 'National ID',
      kindIqama: 'Iqama',
      count: '{n} of {m} digits',
      errShort: 'The number is too short: enter all {m} digits.',
      errStart: 'A mobile number starts with {a}, an ID with {b} or {c}.',
      find: 'Find my appointment',
      finding: 'Finding your appointment…',
      findingCollect: 'Finding your request…',
      apptToday: 'Your appointment today',
      apptIn: 'In {t}',
      patient: 'Fahad A.',
      doctor: 'Dr. Abdullah Alshehri',
      dept: 'Internal Medicine',
      time: 'Time',
      doc: 'Doctor',
      clinicLabel: 'Clinic',
      where: 'Where',
      floorRoom: 'Floor {f} · Room {r}',
      copay: 'Copay',
      insurer: 'Insurance: Al Dir Medical · Class B',
      confirm: 'Confirm arrival',
      notMine: 'Not my appointment',
      payTitle: 'Your copay',
      paySub: 'Your insurance covers the rest of the visit. How would you like to pay?',
      payCard: 'By card here',
      payCardSub: 'mada · Visa · Mastercard · Apple Pay',
      payDesk: 'At reception',
      payDeskSub: 'Before you see the doctor',
      payGo: 'Continue',
      cardTitle: 'Hold your card or phone to the card reader',
      cardSub: 'The reader is below the screen. Keep your card there until it beeps.',
      cardWait: 'Waiting for your card…',
      readerPresent: 'Present card',
      readerOk: 'Approved',
      cancelPay: 'Cancel payment',
      doneAppt: 'You are checked in',
      doneWalk: 'Your number is ready',
      doneCollect: 'Your request is ready',
      yourNo: 'Your number',
      ahead: 'Ahead of you',
      eta: 'Expected wait',
      about: 'About {t}',
      paidCard: 'Copay paid by card',
      payAtDesk: 'Pay your copay at reception before you go in',
      takeTicket: 'Take your ticket from the printer below the screen.',
      sms: 'We have also sent your number by text to your mobile.',
      watch: 'Watch the calling screen in the waiting area.',
      finish: 'Done',
      ticketSub: 'Room {r} · Floor {f}',
      serviceTitle: 'Choose a service',
      serviceSub: 'The waits shown are today’s estimates.',
      services: [
        { name: 'General medicine', place: 'First floor' },
        { name: 'Dentistry', place: 'First floor' },
        { name: 'Paediatrics', place: 'Second floor' },
        { name: 'Lab tests', place: 'Ground floor' },
        { name: 'Pharmacy', place: 'Ground floor' },
        { name: 'Radiology', place: 'Ground floor' }
      ],
      waitLine: 'About {t} wait',
      aheadLine: '{n} ahead',
      closed: 'Closed now',
      opensAt: 'Opens at {t}',
      coverTitle: 'How will you pay?',
      ins: 'Medical insurance',
      insSub: 'Show your insurance card at reception',
      self: 'Self-pay',
      selfFee: 'Consultation {fee} incl. VAT',
      selfAtCounter: 'Charged at the counter, incl. VAT',
      getNo: 'Get my number',
      coverIns: 'Show your insurance card at reception before you go in.',
      coverSelf: 'Pay at reception before you go in.',
      collectTitle: 'What are you collecting?',
      rx: 'Medicine from the pharmacy',
      rxSub: 'A prescription from today or an earlier visit',
      lab: 'Lab or radiology results',
      labSub: 'A printed copy; also sent to our app',
      collectId: 'Enter your mobile number or ID',
      readyRx: 'Your prescription is ready: {n} items',
      readyLab: 'Your results are ready: full blood count and vitamin D',
      counterRx: 'Pharmacy · Counter {n}',
      counterLab: 'Results counter · Ground floor',
      minutes: { few: '{n} min', other: '{n} min' },
      idleBody: 'We will go back to the start in {t}, and what you entered will be cleared.',
      idleStay: 'Yes, continue'
    }
  };

  // The services a walk-in can choose (their words by index in TEXT.services): today's wait, the people ahead, the
  // consultation fee (with the VAT; null: charged at the counter), the queue letter and the next number. Radiology is
  // closed until 4 pm.
  var SERVICES = [
    { id: 'gp', glyph: 'steth', wait: 25, ahead: 6, fee: 150, letter: 'G', no: 47 },
    { id: 'dent', glyph: 'tooth', wait: 40, ahead: 4, fee: 200, letter: 'D', no: 19 },
    { id: 'kids', glyph: 'child', wait: 30, ahead: 5, fee: 150, letter: 'K', no: 24 },
    { id: 'lab', glyph: 'flask', wait: 10, ahead: 3, fee: null, letter: 'L', no: 33 },
    { id: 'rx', glyph: 'pill', wait: 5, ahead: 2, fee: null, letter: 'P', no: 61 },
    { id: 'xray', glyph: 'xray', closed: 16 }
  ];
  // The last numbers called on the waiting room's screen (service: an index in TEXT.services; null: internal medicine).
  var CALLS = [
    { letter: 'A', no: 108, service: null, room: 214 },
    { letter: 'G', no: 45, service: 0, room: 108 },
    { letter: 'D', no: 18, service: 1, room: 121 }
  ];
  var COPAY = 50;
  var DIGITS = 10;
  var IDLE_AFTER = 30000;
  var IDLE_COUNT = 20;

  // The scene's own glyphs (24×24 strokes), beside the kit's.
  var GLYPHS = {
    cross: ['M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z'],
    calendar: ['M4 6h16v14H4z', 'M4 10.5h16', 'M8.5 3.5v5M15.5 3.5v5', 'M8 14.5h3v3H8z'],
    walk: [
      'M13 5.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z',
      'M9 21l2.5-7 2.5 2.5V21',
      'M7 11l3-3.5h3l2 3.5 3 1',
      'M11.5 14L12.5 7.5'
    ],
    bag: ['M5 8h14l-1 12H6z', 'M9 8V6a3 3 0 0 1 6 0v2', 'M12 11.5v5M9.5 14h5'],
    steth: ['M6 3.5v5a4 4 0 0 0 8 0v-5', 'M10 12.5v2.5a5 5 0 0 0 10 0v-1.5', 'M20 13.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    tooth: [
      'M8 3.5c-2.6 0-4.5 1.9-4.5 4.6 0 2.7 1.4 4.2 1.9 6.9.5 2.9.9 5.5 2.3 5.5 1.5 0 1.6-3.6 2.6-5.5.4-.8 1.1-.8 1.5 0 1 1.9 1.1 5.5 2.6 5.5 1.4 0 1.8-2.6 2.3-5.5.5-2.7 1.9-4.2 1.9-6.9 0-2.7-1.9-4.6-4.5-4.6-1.7 0-2.4.8-4 .8s-2.3-.8-4-.8z'
    ],
    child: [
      'M12 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      'M6 12.5l3-1.5h6l3 1.5',
      'M9 11v3.5l-1 6.5M15 11v3.5l1 6.5',
      'M9 16h6'
    ],
    flask: ['M9 3.5h6', 'M10 3.5v6l-5 8.6a1.9 1.9 0 0 0 1.6 2.9h10.8a1.9 1.9 0 0 0 1.6-2.9L14 9.5v-6', 'M7.2 15h9.6'],
    pill: ['M4.6 19.4a4.9 4.9 0 0 1 0-6.9l7.9-7.9a4.9 4.9 0 0 1 6.9 6.9l-7.9 7.9a4.9 4.9 0 0 1-6.9 0z', 'M8.5 8.5l7 7'],
    xray: ['M4 4h16v16H4z', 'M12 7v10', 'M8.5 9h7M8 12h8M8.5 15h7'],
    doc: ['M7 3.5h7l5 5v12H7z', 'M14 3.5v5h5', 'M10 13h6M10 16.5h6'],
    shield: ['M12 3l7.5 3v6c0 4.6-3.2 7.7-7.5 9-4.3-1.3-7.5-4.4-7.5-9V6z', 'M9 12l2 2 4-4'],
    wallet: ['M4 7h15v12H4z', 'M4 7l11-3v3', 'M15.5 12.5h3.5v3h-3.5z'],
    people: [
      'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
      'M2.5 20a6.5 6.5 0 0 1 13 0',
      'M16 4.3a3.5 3.5 0 0 1 0 6.4',
      'M18 14a6.5 6.5 0 0 1 3.5 6'
    ],
    door: ['M6 21V4h10v17', 'M3.5 21h17', 'M13 12.5h.01'],
    arrow: ['M9 5l7 7-7 7']
  };
  var MIRROR = { arrow: true };

  function start() {
    return {
      view: 'welcome',
      step: '',
      num: '',
      err: null,
      method: 'card',
      paid: null,
      service: null,
      cover: null,
      counter: null,
      access: false,
      idle: null,
      seq: 0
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
  function keyed(n, k) {
    n.setAttribute('data-k', k);
    return n;
  }
  function glyph(name) {
    var span = el('span', 'kc-glyph');
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    GLYPHS[name].forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '1.8');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    });
    span.appendChild(svg);
    return span;
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var pk = ctx.pos;
    if (!pk) return el('div');

    /* ---------- words and numbers */

    function num(n, o) {
      return ctx.num(n, o);
    }
    // A run of digits (an ID, a phone number) digit by digit, in the identity's digits.
    function digits(s) {
      return String(s).replace(/\d/g, function (d) {
        return ctx.num(+d);
      });
    }
    function clock(h, m) {
      var h12 = h % 12 || 12;
      return num(h12) + ':' + num(m, { minimumIntegerDigits: 2 }) + ' ' + (h < 12 ? T.am : T.pm);
    }
    function mins(n) {
      return fill(n >= 3 && n <= 10 ? T.minutes.few : T.minutes.other, { n: num(n) });
    }
    // A queue number such as A-112, kept left to right inside Arabic text.
    function queueNo(letter, n) {
      return '⁦' + letter + '-' + num(n, { minimumIntegerDigits: 3, useGrouping: false }) + '⁩';
    }
    // The digits entered, grouped as they are read: a mobile number 05x xxx xxxx, an ID 1 xxx xxx xxx.
    function grouped(d) {
      var parts = /^0/.test(d)
        ? [d.slice(0, 3), d.slice(3, 6), d.slice(6)]
        : [d.slice(0, 1), d.slice(1, 4), d.slice(4, 7), d.slice(7)];
      return digits(
        parts
          .filter(function (p) {
            return p;
          })
          .join(' ')
      );
    }
    function kindOf(d) {
      if (/^05/.test(d)) return T.kindPhone;
      if (/^1/.test(d)) return T.kindId;
      if (/^2/.test(d)) return T.kindIqama;
      return '';
    }

    /* ---------- the idle timer */

    // A new turn of the 30 s wait: the one before stops (it finds a newer turn when it wakes up).
    function arm() {
      var id = (S.seq || 0) + 1;
      ctx.keep({ seq: id });
      ctx.later(IDLE_AFTER, function (st) {
        if (st.seq !== id || st.view === 'welcome' || st.idle != null) return;
        st.idle = IDLE_COUNT;
        tick(id);
      });
    }
    function tick(id) {
      ctx.later(1000, function (st) {
        if (st.seq !== id || st.idle == null) return;
        st.idle -= 1;
        if (st.idle <= 0) reset(st);
        else tick(id);
      });
    }
    function reset(st) {
      var fresh = start();
      var seq = (st.seq || 0) + 1;
      Object.keys(fresh).forEach(function (key) {
        st[key] = fresh[key];
      });
      st.seq = seq;
    }
    function poke() {
      if (S.view === 'welcome' || S.idle != null) return;
      arm();
    }

    /* ---------- moving between steps */

    function go(patch, focus) {
      ctx.set(patch);
      if (S.view !== 'welcome') arm();
      pk.focus(focus || 'kc-h');
    }
    // Back to the welcome screen, what was entered cleared; keep: the accessibility mode stays (the same person goes
    // back; «Done» and the idle timer's end clear it for the next one).
    function home(keep) {
      var access = !!S.access;
      ctx.set(function (st) {
        reset(st);
        if (keep === true) st.access = access;
      });
      pk.focus('kc-appt');
    }
    function back() {
      var to = {
        appt: { id: 'welcome', found: 'id', pay: 'found', card: 'pay' },
        walk: { service: 'welcome', cover: 'service' },
        collect: { what: 'welcome', id: 'what' }
      }[S.view];
      var step = to && to[S.step];
      if (!step) return;
      if (step === 'welcome') return home(true);
      go({ step: step, err: null });
    }
    function canBack() {
      return ['id', 'found', 'pay', 'card', 'service', 'cover', 'what'].indexOf(S.step) !== -1;
    }
    function type(key) {
      ctx.set(function (st) {
        if (key === 'back') st.num = st.num.slice(0, -1);
        else if (key === 'clear') st.num = '';
        else st.num = (st.num + key).slice(0, DIGITS);
        st.err = null;
      });
    }
    function find() {
      var d = S.num;
      var err = d.length < DIGITS ? 'short' : !/^(05|1|2)/.test(d) ? 'start' : null;
      if (err) {
        ctx.set({ err: err });
        pk.focus('kc-find');
        return;
      }
      var view = S.view;
      go({ step: 'finding', err: null }, 'kc-h');
      ctx.later(1300, function (st) {
        if (st.view === view && st.step === 'finding') st.step = view === 'appt' ? 'found' : 'done';
        pk.focus('kc-h');
      });
    }
    function payCard() {
      go({ step: 'card' });
      ctx.later(2400, function (st) {
        if (st.view === 'appt' && st.step === 'card') {
          st.step = 'done';
          st.paid = 'card';
        }
        pk.focus('kc-h');
      });
    }

    /* ---------- parts */

    function heading(text, sub) {
      var box = el('div', 'kc-head');
      var h = keyed(el('h2', 'kc-h', text), 'kc-h');
      h.tabIndex = -1;
      box.appendChild(h);
      if (sub) box.appendChild(el('p', 'kc-sub', sub));
      return box;
    }
    function steps(list, at) {
      var ol = el('ol', 'kc-steps');
      ol.setAttribute('aria-label', T.steps);
      list.forEach(function (label, i) {
        var li = el('li', 'kc-step' + (i < at ? ' kc-step--done' : ''));
        if (i === at) li.setAttribute('aria-current', 'step');
        li.appendChild(el('span', 'kc-step-n', num(i + 1)));
        li.appendChild(el('span', 'kc-step-label', label));
        ol.appendChild(li);
      });
      return ol;
    }
    function mainButton(label, k, run, g) {
      var b = ctx.button(label);
      if (b.tagName === 'BUTTON') b.type = 'button';
      b.classList.add('kc-go');
      keyed(b, k);
      if (g) {
        while (b.firstChild) b.removeChild(b.firstChild);
        var mark = GLYPHS[g] ? glyph(g) : pk.glyph(g);
        var words = el('span', null, label);
        // An arrow points on, after the words; any other glyph goes before them.
        b.appendChild(g === 'arrow' ? words : mark);
        b.appendChild(g === 'arrow' ? mark : words);
      }
      b.addEventListener('click', run);
      return b;
    }
    // A big choice: a glyph in its colored square, the words, an arrow.
    function choice(o) {
      var b = keyed(el('button', 'kc-choice' + (o.cls ? ' ' + o.cls : '')), o.k);
      b.type = 'button';
      if (o.tone) b.style.setProperty('--kc-tone', 'var(--color-chart-' + o.tone + ')');
      var mark = el('span', 'kc-choice-mark');
      mark.appendChild(glyph(o.glyph));
      b.appendChild(mark);
      var words = el('span', 'kc-choice-words');
      words.appendChild(el('strong', 'kc-choice-name', o.label));
      if (o.sub) words.appendChild(el('span', 'kc-choice-sub', o.sub));
      if (o.extra) words.appendChild(o.extra);
      b.appendChild(words);
      if (o.disabled) b.disabled = true;
      else b.appendChild(glyph('arrow'));
      if (o.run) b.addEventListener('click', o.run);
      return b;
    }
    function stat(label, value, live) {
      var d = el('div', 'kc-stat');
      var v = el('strong', 'kc-stat-v', value);
      if (live) v.setAttribute('aria-live', 'polite');
      d.appendChild(v);
      d.appendChild(el('span', 'kc-stat-l', label));
      return d;
    }

    /* ---------- the screens */

    function welcome() {
      var body = el('div', 'kc-body kc-welcome');
      var hello = el('div', 'kc-hello');
      var h = keyed(el('h2', 'kc-hello-title', T.hello), 'kc-h');
      h.tabIndex = -1;
      hello.appendChild(h);
      hello.appendChild(el('p', 'kc-sub', T.helloSub));
      body.appendChild(hello);

      var now = el('section', 'kc-now');
      now.setAttribute('aria-label', T.now);
      now.appendChild(stat(T.waiting, num(23), true));
      now.appendChild(stat(T.avgWait, mins(18)));
      now.appendChild(stat(T.openNow, fill(T.openOf, { n: num(9), m: num(11) })));
      body.appendChild(now);

      // The last numbers called, as on the waiting room's screen.
      var board = el('section', 'kc-board');
      board.setAttribute('aria-label', T.calling);
      var bh = el('p', 'kc-board-h');
      bh.appendChild(el('span', 'kc-live'));
      bh.appendChild(el('span', null, T.calling));
      board.appendChild(bh);
      var calls = el('ul', 'kc-calls');
      CALLS.forEach(function (c, i) {
        var li = el('li', 'kc-call' + (i === 0 ? ' kc-call--now' : ''));
        li.appendChild(el('strong', 'kc-call-no', queueNo(c.letter, c.no)));
        li.appendChild(el('span', 'kc-call-where', c.service == null ? T.dept : T.services[c.service].name));
        li.appendChild(el('span', 'kc-call-room', fill(T.room, { r: num(c.room, { useGrouping: false }) })));
        calls.appendChild(li);
      });
      board.appendChild(calls);
      body.appendChild(board);

      var pick = el('div', 'kc-pick');
      pick.setAttribute('role', 'group');
      pick.setAttribute('aria-label', T.choose);
      pick.appendChild(el('p', 'kc-label', T.choose));
      var main = ctx.button(T.appt);
      if (main.tagName === 'BUTTON') main.type = 'button';
      keyed(main, 'kc-appt');
      main.classList.add('kc-main');
      while (main.firstChild) main.removeChild(main.firstChild);
      var mm = el('span', 'kc-main-mark');
      mm.appendChild(glyph('calendar'));
      main.appendChild(mm);
      var mw = el('span', 'kc-main-words');
      mw.appendChild(el('strong', 'kc-main-name', T.appt));
      mw.appendChild(el('span', 'kc-main-sub', T.apptSub));
      main.appendChild(mw);
      main.appendChild(glyph('arrow'));
      main.addEventListener('click', function () {
        go({ view: 'appt', step: 'id', num: '', err: null, paid: null, method: 'card' });
      });
      pick.appendChild(main);
      var two = el('div', 'kc-choices');
      two.appendChild(
        choice({
          k: 'kc-walk',
          glyph: 'walk',
          tone: 2,
          label: T.walk,
          sub: T.walkSub,
          run: function () {
            go({ view: 'walk', step: 'service', service: null, cover: null });
          }
        })
      );
      two.appendChild(
        choice({
          k: 'kc-collect',
          glyph: 'bag',
          tone: 3,
          label: T.collect,
          sub: T.collectSub,
          run: function () {
            go({ view: 'collect', step: 'what', num: '', err: null, counter: null });
          }
        })
      );
      pick.appendChild(two);
      body.appendChild(pick);
      body.appendChild(el('p', 'kc-help', T.help));
      return body;
    }

    function idScreen(title, list, at, label) {
      var body = el('div', 'kc-body');
      body.appendChild(steps(list, at));
      body.appendChild(heading(title, T.idSub));
      var d = S.num;
      var field = keyed(el('div', 'kc-field' + (S.err ? ' kc-field--err' : '')), 'kc-field');
      var out = el('output', 'kc-field-v');
      out.setAttribute('aria-live', 'polite');
      out.setAttribute('aria-label', T.idField);
      if (d) {
        var b = el('bdi', null, grouped(d));
        b.setAttribute('dir', 'ltr');
        out.appendChild(b);
      } else {
        out.classList.add('kc-field-v--empty');
        out.textContent = fill(T.idEmpty, { x: '\u2066' + grouped('0501234567') + '\u2069' });
      }
      field.appendChild(out);
      var meta = el('div', 'kc-field-meta');
      meta.appendChild(el('span', 'kc-field-kind', kindOf(d)));
      meta.appendChild(el('span', 'kc-field-count', fill(T.count, { n: num(d.length), m: num(DIGITS) })));
      field.appendChild(meta);
      body.appendChild(field);
      var err = el('p', 'kc-err');
      err.setAttribute('role', 'alert');
      if (S.err === 'short') err.textContent = fill(T.errShort, { m: num(DIGITS) });
      if (S.err === 'start') err.textContent = fill(T.errStart, { a: '⁦' + digits('05') + '⁩', b: num(1), c: num(2) });
      body.appendChild(err);
      body.appendChild(
        pk.numpad({
          onKey: type,
          k: 'kc-pad',
          keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back']
        })
      );
      body.appendChild(mainButton(label, 'kc-find', find, 'arrow'));
      return body;
    }

    function waiting(text) {
      var body = el('div', 'kc-body kc-center');
      var spin = el('span', 'kc-spin');
      spin.setAttribute('aria-hidden', 'true');
      body.appendChild(spin);
      var h = keyed(el('h2', 'kc-h', text), 'kc-h');
      h.tabIndex = -1;
      h.setAttribute('role', 'status');
      body.appendChild(h);
      return body;
    }

    function row(label, value, g) {
      var r = el('div', 'kc-row');
      var dt = el('dt');
      dt.appendChild(glyph(g));
      dt.appendChild(el('span', null, label));
      r.appendChild(dt);
      var dd = el('dd');
      if (typeof value === 'string') dd.textContent = value;
      else dd.appendChild(value);
      r.appendChild(dd);
      return r;
    }

    function found() {
      var body = el('div', 'kc-body');
      body.appendChild(steps(T.stepsAppt, 1));
      body.appendChild(heading(T.apptToday));
      var card = el('article', 'kc-appt');
      card.setAttribute('aria-label', T.apptToday);
      var top = el('div', 'kc-appt-top');
      var when = el('div', 'kc-appt-when');
      when.appendChild(el('strong', 'kc-appt-time', clock(10, 45)));
      when.appendChild(el('span', 'kc-appt-in', fill(T.apptIn, { t: mins(21) })));
      top.appendChild(when);
      top.appendChild(el('span', 'kc-appt-who', T.patient));
      card.appendChild(top);
      var dl = el('dl', 'kc-rows');
      dl.appendChild(row(T.doc, T.doctor, 'steth'));
      dl.appendChild(row(T.clinicLabel, T.dept, 'cross'));
      dl.appendChild(row(T.where, fill(T.floorRoom, { f: num(2), r: num(214, { useGrouping: false }) }), 'door'));
      var pay = el('span', 'kc-copay');
      pay.appendChild(ctx.money(COPAY));
      dl.appendChild(row(T.copay, pay, 'shield'));
      card.appendChild(dl);
      card.appendChild(el('p', 'kc-appt-ins', T.insurer));
      body.appendChild(card);
      var acts = el('div', 'kc-acts');
      acts.appendChild(
        mainButton(
          T.confirm,
          'kc-confirm',
          function () {
            go({ step: 'pay', method: S.method || 'card' });
          },
          'check'
        )
      );
      acts.appendChild(
        pk.key(T.notMine, {
          k: 'kc-notmine',
          tone: 'ghost',
          run: function () {
            go({ step: 'id', num: '', err: null }, 'kc-pad-1');
          }
        })
      );
      body.appendChild(acts);
      return body;
    }

    function payScreen() {
      var body = el('div', 'kc-body');
      body.appendChild(steps(T.stepsAppt, 2));
      body.appendChild(heading(T.payTitle, T.paySub));
      var due = el('div', 'kc-due');
      due.appendChild(ctx.money(COPAY));
      body.appendChild(due);
      body.appendChild(
        pk.methods(
          [
            { id: 'card', label: T.payCard, sub: T.payCardSub, glyph: 'card' },
            { id: 'desk', label: T.payDesk, sub: T.payDeskSub, glyph: glyph('people') }
          ],
          S.method,
          function (id) {
            ctx.set({ method: id });
            pk.focus('kc-method-' + id);
          },
          { k: 'kc-method', label: T.payTitle }
        )
      );
      body.appendChild(
        mainButton(
          T.payGo,
          'kc-paygo',
          function () {
            if (S.method === 'desk') go({ step: 'done', paid: 'desk' });
            else payCard();
          },
          'arrow'
        )
      );
      return body;
    }

    function cardScreen() {
      var body = el('div', 'kc-body kc-center');
      body.appendChild(steps(T.stepsAppt, 2));
      var art = el('div', 'kc-tap');
      art.setAttribute('aria-hidden', 'true');
      art.appendChild(el('span', 'kc-tap-ring'));
      art.appendChild(pk.glyph('tap'));
      body.appendChild(art);
      body.appendChild(heading(T.cardTitle, T.cardSub));
      var due = el('div', 'kc-due');
      due.appendChild(ctx.money(COPAY));
      body.appendChild(due);
      var st = el('p', 'kc-wait', T.cardWait);
      st.setAttribute('role', 'status');
      body.appendChild(st);
      var down = el('span', 'kc-down');
      down.setAttribute('aria-hidden', 'true');
      body.appendChild(down);
      body.appendChild(
        pk.key(T.cancelPay, {
          k: 'kc-cancelpay',
          tone: 'ghost',
          run: function () {
            go({ step: 'pay' }, 'kc-paygo');
          }
        })
      );
      return body;
    }

    // The walk-in's service, the collect counter, or the appointment: the number, the people ahead, the wait.
    function ticketInfo() {
      if (S.view === 'appt')
        return {
          title: T.dept,
          big: queueNo('A', 112),
          sub: fill(T.ticketSub, { r: num(214, { useGrouping: false }), f: num(2) }),
          ahead: 3,
          wait: 12,
          head: T.doneAppt
        };
      if (S.view === 'walk') {
        var i = indexOf(S.service);
        var sv = SERVICES[i];
        var words = T.services[i];
        return {
          title: words.name,
          big: queueNo(sv.letter, sv.no),
          sub: words.place,
          ahead: sv.ahead,
          wait: sv.wait,
          head: T.doneWalk
        };
      }
      var rx = S.counter === 'rx';
      return {
        title: rx ? T.services[4].name : T.services[3].name,
        big: rx ? queueNo('P', 62) : queueNo('L', 34),
        sub: rx ? fill(T.counterRx, { n: num(2) }) : T.counterLab,
        ahead: rx ? 2 : 1,
        wait: rx ? 5 : 3,
        head: T.doneCollect
      };
    }
    function indexOf(id) {
      for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) return i;
      return 0;
    }

    function done() {
      var info = ticketInfo();
      var body = el('div', 'kc-body');
      var list = S.view === 'appt' ? T.stepsAppt : S.view === 'walk' ? T.stepsWalk : T.stepsCollect;
      body.appendChild(steps(list, list.length - 1));
      var ok = el('div', 'kc-ok');
      var okMark = el('span', 'kc-ok-mark');
      okMark.appendChild(pk.glyph('check'));
      ok.appendChild(okMark);
      var h = keyed(el('h2', 'kc-h', info.head), 'kc-h');
      h.tabIndex = -1;
      ok.appendChild(h);
      body.appendChild(ok);

      var card = el('section', 'kc-number');
      card.setAttribute('aria-label', T.yourNo);
      card.appendChild(el('span', 'kc-number-l', T.yourNo));
      card.appendChild(el('strong', 'kc-number-v', info.big));
      card.appendChild(el('span', 'kc-number-where', info.title + ' · ' + info.sub));
      var facts = el('div', 'kc-facts');
      facts.setAttribute('role', 'status');
      facts.appendChild(stat(T.ahead, num(info.ahead)));
      facts.appendChild(stat(T.eta, fill(T.about, { t: mins(info.wait) })));
      card.appendChild(facts);
      body.appendChild(card);

      var notes = el('ul', 'kc-notes');
      function note(text, g, tone) {
        var li = el('li', tone ? 'kc-note--' + tone : null);
        li.appendChild(typeof g === 'string' ? glyph(g) : g);
        li.appendChild(el('span', null, text));
        notes.appendChild(li);
      }
      if (S.view === 'appt') {
        if (S.paid === 'card') note(T.paidCard + ' · ' + ctx.moneyText(COPAY), pk.glyph('check'), 'ok');
        else note(T.payAtDesk + ' · ' + ctx.moneyText(COPAY), 'wallet', 'due');
      }
      if (S.view === 'walk')
        note(S.cover === 'self' ? T.coverSelf : T.coverIns, S.cover === 'self' ? 'wallet' : 'shield', 'due');
      if (S.view === 'collect')
        note(
          S.counter === 'rx' ? fill(T.readyRx, { n: num(3) }) : T.readyLab,
          S.counter === 'rx' ? 'pill' : 'doc',
          'ok'
        );
      note(T.takeTicket + ' ' + T.sms, pk.glyph('print'));
      note(T.watch, 'people');
      body.appendChild(notes);
      body.appendChild(
        mainButton(T.finish, 'kc-finish', function () {
          home();
        })
      );
      return body;
    }

    function serviceScreen() {
      var body = el('div', 'kc-body');
      body.appendChild(steps(T.stepsWalk, 0));
      body.appendChild(heading(T.serviceTitle, T.serviceSub));
      var grid = el('div', 'kc-services');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', T.serviceTitle);
      SERVICES.forEach(function (sv, i) {
        var words = T.services[i];
        var extra = el('span', 'kc-svc-meta');
        if (sv.closed) {
          extra.classList.add('kc-svc-meta--closed');
          extra.appendChild(el('span', 'kc-svc-closed', T.closed));
          extra.appendChild(el('span', null, fill(T.opensAt, { t: clock(sv.closed, 0) })));
        } else {
          var w = el('span', 'kc-svc-wait');
          w.appendChild(pk.glyph('clock'));
          w.appendChild(el('span', null, fill(T.waitLine, { t: mins(sv.wait) })));
          extra.appendChild(w);
          extra.appendChild(el('span', 'kc-svc-ahead', fill(T.aheadLine, { n: num(sv.ahead) })));
        }
        grid.appendChild(
          choice({
            k: 'kc-svc-' + sv.id,
            cls: 'kc-svc',
            glyph: sv.glyph,
            tone: (i % 6) + 1,
            label: words.name,
            sub: words.place,
            extra: extra,
            disabled: !!sv.closed,
            run: function () {
              go({ step: 'cover', service: sv.id, cover: S.cover });
            }
          })
        );
      });
      body.appendChild(grid);
      return body;
    }

    function coverScreen() {
      var i = indexOf(S.service);
      var sv = SERVICES[i];
      var words = T.services[i];
      var body = el('div', 'kc-body');
      body.appendChild(steps(T.stepsWalk, 1));
      body.appendChild(heading(T.coverTitle));
      var pickd = el('div', 'kc-picked');
      var mark = el('span', 'kc-choice-mark');
      mark.style.setProperty('--kc-tone', 'var(--color-chart-' + ((i % 6) + 1) + ')');
      mark.appendChild(glyph(sv.glyph));
      pickd.appendChild(mark);
      var pw = el('span', 'kc-choice-words');
      pw.appendChild(el('strong', 'kc-choice-name', words.name));
      pw.appendChild(
        el(
          'span',
          'kc-choice-sub',
          fill(T.waitLine, { t: mins(sv.wait) }) + ' · ' + fill(T.aheadLine, { n: num(sv.ahead) })
        )
      );
      pickd.appendChild(pw);
      body.appendChild(pickd);
      var fee = sv.fee != null ? fill(T.selfFee, { fee: ctx.moneyText(sv.fee) }) : T.selfAtCounter;
      body.appendChild(
        pk.methods(
          [
            { id: 'ins', label: T.ins, sub: T.insSub, glyph: glyph('shield') },
            { id: 'self', label: T.self, sub: fee, glyph: glyph('wallet') }
          ],
          S.cover,
          function (id) {
            ctx.set({ cover: id });
            pk.focus('kc-cover-' + id);
          },
          { k: 'kc-cover', label: T.coverTitle }
        )
      );
      var get = mainButton(
        T.getNo,
        'kc-getno',
        function () {
          if (!S.cover) return;
          go({ step: 'done' });
        },
        'arrow'
      );
      if (!S.cover) get.disabled = true;
      body.appendChild(get);
      return body;
    }

    function whatScreen() {
      var body = el('div', 'kc-body');
      body.appendChild(steps(T.stepsCollect, 0));
      body.appendChild(heading(T.collectTitle));
      var two = el('div', 'kc-stack');
      two.appendChild(
        choice({
          k: 'kc-what-rx',
          glyph: 'pill',
          tone: 5,
          label: T.rx,
          sub: T.rxSub,
          run: function () {
            go({ step: 'id', counter: 'rx', num: '', err: null }, 'kc-pad-0');
          }
        })
      );
      two.appendChild(
        choice({
          k: 'kc-what-lab',
          glyph: 'doc',
          tone: 4,
          label: T.lab,
          sub: T.labSub,
          run: function () {
            go({ step: 'id', counter: 'lab', num: '', err: null }, 'kc-pad-0');
          }
        })
      );
      body.appendChild(two);
      return body;
    }

    function current() {
      if (S.view === 'appt') {
        if (S.step === 'id') return idScreen(T.idTitle, T.stepsAppt, 0, T.find);
        if (S.step === 'finding') return waiting(T.finding);
        if (S.step === 'found') return found();
        if (S.step === 'pay') return payScreen();
        if (S.step === 'card') return cardScreen();
        return done();
      }
      if (S.view === 'walk') {
        if (S.step === 'service') return serviceScreen();
        if (S.step === 'cover') return coverScreen();
        return done();
      }
      if (S.view === 'collect') {
        if (S.step === 'what') return whatScreen();
        if (S.step === 'id') return idScreen(T.collectId, T.stepsCollect, 1, T.getNo);
        if (S.step === 'finding') return waiting(T.findingCollect);
        return done();
      }
      return welcome();
    }

    /* ---------- the screen */

    var logo = el('span', 'kc-logo');
    logo.setAttribute('aria-hidden', 'true');
    logo.appendChild(glyph('cross'));
    var timeBox = el('div', 'kc-clock');
    timeBox.appendChild(el('strong', 'kc-clock-t', clock(10, 24)));
    timeBox.appendChild(
      el('span', 'kc-clock-d', ctx.date(new Date(2026, 11, 9), { weekday: 'long', day: 'numeric', month: 'long' }))
    );
    var bar = pk.bar({ title: T.clinic, sub: T.app, start: logo, end: timeBox });

    var main = [];
    if (S.access) {
      var on = el('p', 'kc-reach');
      on.setAttribute('role', 'status');
      on.appendChild(pk.glyph('access'));
      on.appendChild(el('span', null, T.accessOn));
      main.push(on);
    }
    main.push(current());

    var screen = pk.screen({
      kiosk: true,
      bar: bar,
      main: main,
      label: T.app,
      className: 'kc-screen' + (S.access ? ' kc-access' : '')
    });
    screen.setAttribute('data-view', S.view);

    // The foot: back and start over on the inner screens, the language note on the welcome one, and the
    // accessibility key always.
    var foot = el('footer', 'kc-foot');
    var fs = el('div', 'kc-foot-start');
    if (S.view === 'welcome') {
      var lang = el('p', 'kc-lang');
      lang.appendChild(pk.glyph('globe'));
      lang.appendChild(el('span', null, T.langNote));
      fs.appendChild(lang);
    } else {
      if (canBack()) fs.appendChild(pk.key(T.back, { k: 'kc-back', glyph: 'back', run: back }));
      if (S.step !== 'done')
        fs.appendChild(
          pk.key(T.home, {
            k: 'kc-home',
            glyph: 'home',
            tone: 'ghost',
            run: function () {
              home(true);
            }
          })
        );
    }
    foot.appendChild(fs);
    var acc = pk.key(T.access, {
      k: 'kc-access',
      glyph: 'access',
      run: function () {
        ctx.set({ access: !S.access });
        pk.focus('kc-access');
      }
    });
    acc.classList.add('kc-access-key');
    acc.setAttribute('aria-pressed', String(!!S.access));
    foot.appendChild(acc);
    screen.appendChild(foot);

    if (S.idle != null) {
      pk.idle({
        left: S.idle,
        total: IDLE_COUNT,
        k: 'kc-idle',
        body: T.idleBody,
        stay: T.idleStay,
        onStay: function () {
          ctx.set({ idle: null });
          arm();
          pk.focus('kc-h');
        },
        onEnd: function () {
          home();
        }
      }).forEach(function (n) {
        screen.appendChild(n);
      });
    }

    // Every touch or key starts the idle wait again; the digits, Backspace and Enter work on the number pad.
    screen.addEventListener('pointerdown', poke, true);
    screen.addEventListener('keydown', function (e) {
      poke();
      if (S.step !== 'id' || S.idle != null || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        type(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        type('back');
      } else if (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button'))) {
        e.preventDefault();
        find();
      }
    });

    // The reader: the amount while the copay is chosen, «Present card» while it waits, «Approved» once paid.
    var reader = { state: 'idle', text: '' };
    if (S.view === 'appt' && S.step === 'pay') reader = { state: 'idle', text: ctx.moneyText(COPAY) };
    if (S.view === 'appt' && S.step === 'card')
      reader = { state: 'wait', text: T.readerPresent + ' · ' + ctx.moneyText(COPAY) };
    if (S.view === 'appt' && S.step === 'done' && S.paid === 'card') reader = { state: 'ok', text: T.readerOk };

    var ticket = null;
    if (S.step === 'done') {
      var info = ticketInfo();
      ticket = pk.ticket({ title: info.title, big: info.big, sub: info.sub });
    }

    return pk.frame({ kind: 'kiosk', brand: T.clinic, screen: screen, reader: reader, ticket: ticket, label: T.app });
  }

  var CSS = [
    // the kiosk's type: big (the kit's narrow-screen rule would bring it down to 15px on the 720px kiosk)
    '.ps-screen.kc-screen { font-size: 20px; line-height: 1.4; }',
    '.ps-screen.kc-access { font-size: 24px; }',
    '.kc-glyph { display: inline-grid; flex: none; inline-size: 24px; block-size: 24px; }',
    '.kc-glyph svg { inline-size: 100%; block-size: 100%; }',
    '.scene[dir="rtl"] .kc-glyph[data-mirror] { transform: scaleX(-1); }',
    // the bar
    '.kc-logo { display: grid; place-items: center; inline-size: 48px; block-size: 48px; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); }',
    '.kc-logo .kc-glyph { inline-size: 28px; block-size: 28px; }',
    '.kc-screen .ps-bar { min-block-size: 84px; padding-inline: 24px; }',
    '.kc-screen .ps-bar-title { font-size: 22px; }',
    '.kc-screen .ps-bar-sub { font-size: 16px; }',
    '.kc-clock { display: grid; justify-items: end; text-align: end; }',
    '.kc-clock-t { font: 700 26px/1.15 var(--font-numerals); white-space: nowrap; }',
    '.kc-clock-d { font-size: 15px; color: var(--color-muted-text); white-space: nowrap; }',
    // the main area: a column, its content in a body
    '.kc-screen .ps-main { padding: 28px 32px; gap: 20px; }',
    '.kc-body { flex: 1 0 auto; display: grid; gap: 24px; align-content: start; min-inline-size: 0; }',
    '.kc-center { justify-items: center; text-align: center; }',
    '.kc-center > .kc-steps { justify-self: stretch; text-align: start; }',
    '.kc-access .kc-body { flex: 0 0 auto; margin-block-start: auto; }',
    '.kc-access .kc-board, .kc-access .kc-help, .kc-access .kc-hello .kc-sub { display: none; }',
    '.kc-access .kc-welcome { grid-template-rows: none; }',
    '.kc-reach { display: flex; align-items: center; gap: 12px; margin: 0; padding: 16px 20px; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-info) 12%, var(--color-surface)); border: 1px solid color-mix(in srgb, var(--color-info) 40%, transparent); font-size: 18px; }',
    '.kc-reach .ps-glyph { inline-size: 30px; block-size: 30px; color: var(--color-info); }',
    '.kc-head { display: grid; gap: 6px; }',
    '.kc-h { margin: 0; font: 800 34px/1.25 var(--font-heading); overflow-wrap: anywhere; }',
    '.kc-access .kc-h { font-size: 38px; }',
    '.kc-h:focus { outline: none; }',
    '.kc-sub { margin: 0; color: var(--color-muted-text); font-size: 0.95em; overflow-wrap: anywhere; }',
    '.kc-label { margin: 0; font-weight: 700; color: var(--color-muted-text); font-size: 0.9em; }',
    // the steps
    '.kc-steps { display: flex; gap: 8px; margin: 0; padding: 0; list-style: none; }',
    '.kc-step { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: 8px; padding-block-start: 10px; border-block-start: 4px solid var(--color-border); color: var(--color-muted-text); font-size: 15px; }',
    '.kc-step--done { border-color: color-mix(in srgb, var(--color-primary) 55%, var(--color-border)); }',
    '.kc-step[aria-current] { border-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }',
    '.kc-step-n { display: grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font: 700 14px var(--font-numerals); }',
    '.kc-step[aria-current] .kc-step-n { background: var(--color-primary); color: var(--color-on-primary); }',
    '.kc-step-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    // the welcome screen
    '.kc-welcome { gap: 22px; grid-template-rows: auto auto 1fr auto auto; align-content: stretch; }',
    '.kc-welcome .kc-pick { align-self: end; }',
    '.kc-hello { display: grid; gap: 8px; padding-block-start: 4px; }',
    '.kc-hello-title { margin: 0; font: 800 60px/1.1 var(--font-heading); }',
    '.kc-hello-title:focus { outline: none; }',
    '.kc-hello .kc-sub { font-size: 26px; max-inline-size: 30ch; }',
    '.kc-now { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-sm); }',
    '.kc-stat { display: grid; gap: 2px; align-content: start; padding: 18px 20px; min-inline-size: 0; }',
    '.kc-now .kc-stat + .kc-stat { border-inline-start: 1px solid var(--color-border); }',
    '.kc-stat-v { font: 800 32px/1.15 var(--font-numerals); color: var(--color-on-surface); }',
    '.kc-stat-l { font-size: 15px; color: var(--color-muted-text); }',
    '.kc-board { display: grid; gap: 12px; align-self: center; padding: 20px 22px; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }',
    '.kc-board-h { display: flex; align-items: center; gap: 10px; margin: 0; font-weight: 700; color: var(--color-muted-text); font-size: 17px; }',
    '.kc-live { inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--color-success); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-success) 22%, transparent); }',
    '.kc-calls { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }',
    '.kc-call { display: grid; grid-template-columns: 7.5em minmax(0, 1fr) auto; align-items: center; gap: 16px; padding: 10px 16px; border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-muted-text); font-size: 18px; }',
    '.kc-call--now { color: var(--color-on-surface); box-shadow: inset 0 0 0 2px var(--color-primary); }',
    '.kc-call-no { font: 800 26px/1.2 var(--font-numerals); color: var(--color-on-surface); }',
    '.kc-call--now .kc-call-no { color: var(--color-accent-text); }',
    '.kc-call-where { overflow-wrap: anywhere; }',
    '.kc-call-room { font-family: var(--font-numerals); font-weight: 700; }',
    '.kc-pick { display: grid; gap: 14px; }',
    '.hw-btn.kc-main { display: flex; align-items: center; justify-content: flex-start; gap: 20px; inline-size: 100%; min-block-size: 148px; padding: 22px 28px; text-align: start; }',
    '.kc-main-mark { display: grid; place-items: center; flex: none; inline-size: 72px; block-size: 72px; border-radius: var(--radius-md); background: color-mix(in srgb, currentColor 16%, transparent); }',
    '.kc-main-mark .kc-glyph { inline-size: 40px; block-size: 40px; }',
    '.kc-main-words { flex: 1; display: grid; gap: 4px; min-inline-size: 0; }',
    '.kc-main-name { font: 800 32px/1.2 var(--font-heading); }',
    '.kc-main-sub { font-size: 19px; font-weight: 400; opacity: 0.9; }',
    '.hw-btn.kc-main > .kc-glyph { inline-size: 32px; block-size: 32px; }',
    '.kc-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }',
    '.kc-choices .kc-choice { position: relative; flex-direction: column; align-items: flex-start; gap: 12px; min-block-size: 184px; padding: 20px 22px; }',
    '.kc-choices .kc-choice > .kc-glyph { position: absolute; inset-block-start: 26px; inset-inline-end: 22px; }',
    '.kc-choices .kc-choice-name { font-size: 26px; }',
    '.kc-choices .kc-choice-sub { font-size: 18px; }',
    '.kc-help { margin: 0; text-align: center; color: var(--color-muted-text); font-size: 17px; }',
    // a big choice
    '.kc-choice { --kc-tone: var(--color-primary); display: flex; align-items: center; gap: 16px; min-block-size: 112px; padding: 18px 20px; border: 1.5px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-sm); text-align: start; transition: transform var(--motion-duration-fast) var(--motion-ease-standard); }',
    '.kc-choice:active:not(:disabled) { transform: scale(0.98); }',
    '.kc-choice:disabled { box-shadow: none; background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-background)); }',
    '.kc-choice > .kc-glyph { color: var(--color-muted-text); }',
    '.kc-choice-mark { --kc-tone: inherit; display: grid; place-items: center; flex: none; inline-size: 64px; block-size: 64px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--kc-tone) 16%, var(--color-surface)); color: color-mix(in srgb, var(--kc-tone) 75%, var(--color-on-surface)); }',
    '.kc-choice-mark .kc-glyph { inline-size: 34px; block-size: 34px; }',
    '.kc-choice:disabled .kc-choice-mark { filter: grayscale(1); opacity: 0.6; }',
    '.kc-choice-words { flex: 1; display: grid; gap: 4px; min-inline-size: 0; }',
    '.kc-choice-name { font: 700 23px/1.25 var(--font-heading); overflow-wrap: anywhere; }',
    '.kc-choice-sub { font-size: 16px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.kc-stack { display: grid; gap: 16px; }',
    '.kc-stack .kc-choice { min-block-size: 160px; padding: 22px 24px; }',
    '.kc-stack .kc-choice-name { font-size: 26px; }',
    '.kc-stack .kc-choice-sub { font-size: 18px; }',
    '.kc-stack .kc-choice-mark { inline-size: 76px; block-size: 76px; }',
    // the number field
    '.kc-field { display: grid; gap: 8px; padding: 18px 24px; border: 2px solid var(--color-control-border); border-radius: var(--radius-lg); background: var(--color-surface); }',
    '.kc-field--err { border-color: var(--color-danger); }',
    '.kc-field-v { display: block; min-block-size: 58px; font: 700 44px/1.3 var(--font-numerals); letter-spacing: 0.04em; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.kc-field-v--empty { font-weight: 400; font-size: 30px; line-height: 58px; color: var(--color-muted-text); letter-spacing: 0; }',
    '.kc-field-meta { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: var(--color-muted-text); }',
    '.kc-field-kind { font-weight: 700; color: var(--color-accent-text); }',
    '.kc-field-count { font-family: var(--font-numerals); }',
    '.kc-err { margin: -10px 0 0; min-block-size: 1.4em; color: var(--color-danger); font-weight: 700; font-size: 18px; }',
    '.kc-err:empty { display: none; }',
    '.kc-screen .ps-pad { gap: 12px; }',
    '.kc-screen .ps-pad-key { min-block-size: 80px; font-size: 32px; }',
    '.kc-screen .ps-pad-key--soft { font-size: 20px; }',
    '.kc-access .ps-pad-key { min-block-size: 84px; font-size: 36px; }',
    '.hw-btn.kc-go { inline-size: 100%; min-block-size: 80px; gap: 12px; font-size: 24px; font-weight: 700; }',
    '.hw-btn.kc-go .kc-glyph { inline-size: 28px; block-size: 28px; }',
    // waiting
    '.kc-spin { inline-size: 88px; block-size: 88px; margin-block-start: 120px; border-radius: 50%; border: 8px solid color-mix(in srgb, var(--color-primary) 18%, transparent); border-block-start-color: var(--color-primary); animation: kc-spin 0.9s linear infinite; }',
    '@keyframes kc-spin { to { rotate: 1turn; } }',
    // the appointment
    '.kc-appt { display: grid; gap: 0; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-md); overflow: hidden; }',
    '.kc-appt-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding: 22px 24px; background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); }',
    '.kc-appt-when { display: grid; gap: 2px; }',
    '.kc-appt-time { font: 800 44px/1.1 var(--font-numerals); }',
    '.kc-appt-in { font-size: 17px; color: var(--color-accent-text); font-weight: 700; }',
    '.kc-appt-who { padding: 8px 16px; border-radius: var(--radius-full); background: var(--color-surface); font-weight: 700; font-size: 18px; }',
    '.kc-rows { display: grid; margin: 0; padding: 6px 24px; }',
    '.kc-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-block: 14px; border-block-end: 1px solid var(--color-border); }',
    '.kc-row:last-child { border-block-end: 0; }',
    '.kc-row dt { display: flex; align-items: center; gap: 10px; color: var(--color-muted-text); font-size: 17px; }',
    '.kc-row dt .kc-glyph { color: var(--color-accent-text); }',
    '.kc-row dd { margin: 0; font-weight: 700; text-align: end; overflow-wrap: anywhere; min-inline-size: 0; }',
    '.kc-copay { font-family: var(--font-numerals); font-size: 1.1em; }',
    '.kc-appt-ins { margin: 0; padding: 12px 24px 18px; font-size: 15px; color: var(--color-muted-text); }',
    '.kc-acts { display: grid; gap: 10px; }',
    '.kc-acts .ps-key { min-block-size: 72px; }',
    // the payment
    '.kc-due { font: 800 64px/1.1 var(--font-numerals); text-align: center; padding-block: 8px; }',
    '.kc-screen .ps-methods { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }',
    '.kc-screen .ps-method { min-block-size: 150px; padding: 20px 16px; font-size: 21px; align-content: center; }',
    '.kc-screen .ps-method .ps-glyph, .kc-screen .ps-method .kc-glyph { inline-size: 40px; block-size: 40px; }',
    '.kc-screen .ps-method-sub { font-size: 15px; text-align: center; }',
    '.kc-tap { position: relative; display: grid; place-items: center; inline-size: 200px; block-size: 200px; margin-block-start: 24px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); }',
    '.kc-tap .ps-glyph { inline-size: 96px; block-size: 96px; }',
    '.kc-tap-ring { position: absolute; inset: 0; border-radius: 50%; border: 3px solid var(--color-primary); animation: kc-pulse 1.6s var(--motion-ease-standard) infinite; }',
    '@keyframes kc-pulse { from { scale: 0.9; opacity: 0.9; } to { scale: 1.3; opacity: 0; } }',
    '.kc-wait { margin: 0; display: inline-flex; align-items: center; gap: 10px; padding: 10px 20px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 16%, var(--color-surface)); font-weight: 700; }',
    '.kc-down { inline-size: 0; block-size: 0; border-inline: 22px solid transparent; border-block-start: 26px solid var(--color-primary); animation: kc-nudge 1.2s ease-in-out infinite; }',
    '@keyframes kc-nudge { 50% { translate: 0 10px; } }',
    // done: the number
    '.kc-ok { display: flex; align-items: center; gap: 16px; }',
    '.kc-ok-mark { display: grid; place-items: center; flex: none; inline-size: 64px; block-size: 64px; border-radius: 50%; background: var(--color-success); color: var(--color-background); }',
    '.kc-ok-mark .ps-glyph { inline-size: 36px; block-size: 36px; }',
    '.kc-number { display: grid; justify-items: center; gap: 6px; padding: 28px 24px 0; border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); box-shadow: var(--shadow-md); text-align: center; overflow: hidden; }',
    '.kc-number-l { font-size: 18px; color: var(--color-muted-text); font-weight: 700; }',
    '.kc-number-v { font: 800 104px/1 var(--font-numerals); letter-spacing: 0.02em; color: var(--color-accent-text); }',
    '.kc-number-where { font-size: 19px; font-weight: 700; overflow-wrap: anywhere; }',
    '.kc-facts { justify-self: stretch; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-block-start: 18px; border-block-start: 1px solid var(--color-border); }',
    '.kc-facts .kc-stat { justify-items: center; }',
    '.kc-facts .kc-stat + .kc-stat { border-inline-start: 1px solid var(--color-border); }',
    '.kc-notes { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }',
    '.kc-notes li { display: flex; align-items: flex-start; gap: 12px; font-size: 18px; overflow-wrap: anywhere; }',
    '.kc-notes .kc-glyph, .kc-notes .ps-glyph { inline-size: 26px; block-size: 26px; color: var(--color-muted-text); }',
    '.kc-notes .kc-note--ok .ps-glyph, .kc-notes .kc-note--ok .kc-glyph { color: var(--color-success); }',
    '.kc-notes .kc-note--ok, .kc-notes .kc-note--due { font-weight: 700; }',
    '.kc-notes .kc-note--due .kc-glyph { color: var(--color-warning); }',
    // walk-in
    '.kc-services { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }',
    '.kc-svc { flex-direction: column; align-items: stretch; gap: 12px; min-block-size: 196px; position: relative; }',
    '.kc-svc > .kc-glyph { position: absolute; inset-block-start: 22px; inset-inline-end: 20px; }',
    '.kc-svc-meta { display: grid; gap: 4px; margin-block-start: 6px; font-size: 16px; }',
    '.kc-svc-wait { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: var(--color-on-surface); }',
    '.kc-svc-wait .ps-glyph { inline-size: 20px; block-size: 20px; color: var(--color-accent-text); }',
    '.kc-svc-ahead { color: var(--color-muted-text); }',
    '.kc-svc-meta--closed { color: var(--color-muted-text); }',
    '.kc-svc-closed { justify-self: start; padding: 2px 10px; border-radius: var(--radius-full); background: var(--color-on-surface); color: var(--color-background); font-size: 14px; font-weight: 700; }',
    '.kc-picked { display: flex; align-items: center; gap: 16px; padding: 16px 20px; border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }',
    // the foot
    '.kc-foot { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-block-size: 104px; padding: 14px 24px; background: var(--color-surface); border-block-start: 1px solid var(--color-border); }',
    '.kc-foot-start { display: flex; align-items: center; gap: 10px; min-inline-size: 0; }',
    '.kc-foot .ps-key { font-size: 19px; }',
    '.kc-foot .ps-key .ps-glyph { inline-size: 26px; block-size: 26px; }',
    '.kc-lang { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 16px; color: var(--color-muted-text); }',
    '.kc-lang .ps-glyph { color: var(--color-accent-text); }',
    '.kc-access-key { flex: none; }',
    '.kc-access-key[aria-pressed="true"] { border-color: transparent; background: var(--color-primary); color: var(--color-on-primary); }',
    '@media (prefers-reduced-motion: reduce) { .kc-spin, .kc-tap-ring, .kc-down { animation: none; } }',
    // a narrow window (the screen fills a phone): smaller type, one column
    '@container dv-screen (max-width: 560px) { .ps-screen.kc-screen { font-size: 17px; } .ps-screen.kc-access { font-size: 20px; } .kc-screen .ps-main { padding: 18px 14px; } .kc-screen .ps-bar { padding-inline: 12px; min-block-size: 68px; } .kc-screen .ps-bar-title { font-size: 17px; } .kc-clock-t { font-size: 18px; } .kc-clock-d { display: none; } .kc-logo { inline-size: 40px; block-size: 40px; } .kc-hello-title { font-size: 38px; } .kc-hello .kc-sub { font-size: 18px; } .kc-h { font-size: 26px; } .kc-access .kc-h { font-size: 30px; } .kc-now { grid-template-columns: minmax(0, 1fr); } .kc-now .kc-stat + .kc-stat { border-inline-start: 0; border-block-start: 1px solid var(--color-border); } .kc-call { grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; font-size: 15px; } .kc-call-room { grid-column: 2; } .kc-call-no { font-size: 20px; grid-row: span 2; } .kc-stat { padding: 12px 16px; } .kc-stat-v { font-size: 24px; } .hw-btn.kc-main { min-block-size: 104px; padding: 16px; gap: 14px; } .kc-main-mark { inline-size: 52px; block-size: 52px; } .kc-main-name { font-size: 24px; } .kc-main-sub { font-size: 16px; } .kc-choices, .kc-services, .kc-screen .ps-methods { grid-template-columns: minmax(0, 1fr); } .kc-choice { min-block-size: 92px; } .kc-svc { min-block-size: 0; } .kc-choice-name { font-size: 19px; } .kc-field { padding: 14px; } .kc-field-v { font-size: 30px; } .kc-field-v--empty { font-size: 20px; } .kc-screen .ps-pad-key { min-block-size: 64px; font-size: 26px; } .kc-steps { display: none; } .kc-appt-time { font-size: 32px; } .kc-rows, .kc-appt-top { padding-inline: 16px; } .kc-row { flex-wrap: wrap; } .kc-due { font-size: 44px; } .kc-number-v { font-size: 72px; } .kc-foot { padding: 10px 12px; min-block-size: 88px; flex-wrap: wrap; } .kc-lang { font-size: 14px; } .kc-tap { inline-size: 150px; block-size: 150px; } .kc-tap .ps-glyph { inline-size: 72px; block-size: 72px; } .kc-spin { margin-block-start: 40px; } }'
  ].join('\n');

  H.scenes['kiosk-checkin'] = {
    css: CSS, // the kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'pos'
  };
})(typeof self !== 'undefined' ? self : this);

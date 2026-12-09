/*
 * Preview scene: a clinic's bookings at the reception desk, on a tablet (catalog plan, phase 7, batch 1). Browser:
 * window.Hawiya.scenes['tablet-clinic'].
 *
 * An iPad (or an Android tablet, as the identity's app shell says) on its side at the front desk of a clinic with three
 * doctors (ctx.tablet, scenes/tablet-kit.js). «Today» is fixed: Wednesday 9 December 2026 at 9:41, the frame's clock.
 *   Sidebar   Today (what is left of the day), Calendar, Patients; the doctors as a filter (each one's color mark from
 *             the identity's chart colors, a tick when shown); the clinic's name at its foot. Its key folds it away.
 *   Calendar  Day / Week. The week: Sunday to Thursday (the Saudi working week), 8:00 to 16:00 in half hours, each
 *             appointment placed by its time in its doctor's color (side by side when they overlap), its status by an
 *             icon and in its name for a screen reader; the «now» line on today. ‹ › and «Today» move by week (by day
 *             in the day view; the arrows turn round in Arabic). An empty half hour opens the new booking at that time
 *             (the arrows move between the half hours); an appointment opens a popover beside it: the patient, the
 *             doctor, the visit, the mobile number, the status, and Confirm, Check in, Done, Reschedule, Cancel (each
 *             says so in a toast with «Undo»). The day: the day's appointments in time order with their status, and
 *             the open one beside them (the steps it went through, the notes, the same actions).
 *   Patients  a search (name, file number, mobile); the patient's file: details, «Book a visit», what is coming and the
 *             past visits.
 *   Booking   «New booking» (its key, the + key, or ⌘ N) opens a form sheet: the patient (searched, or a new name), the
 *             doctor, the day, the free times only (a busy, past or too short one is shown off with its reason), the
 *             visit type (a procedure takes an hour), notes; what is missing is said next to its field, and a clash
 *             with the patient's other visit that day is caught. Save puts it on the calendar.
 *   Keys      ⌘ N new booking, ← → or ⌘ ← ⌘ → the previous / next week (or day), T or ⌘ T today, D / W the day or week
 *             view, ⌘ F find a patient, ⌘ / the shortcuts panel (also from its key in the bar). Esc closes what is open.
 * On a narrow window the sidebar slides over, the week becomes a list of each day's appointments (a tap opens the day
 * with that appointment), and the day's list and the open appointment take the screen in turn (a back key returns).
 *
 * The state, start(): the week of today in the calendar.
 *   view  'cal' | 'patients'; mode  'week' | 'day'; day  the day shown (days from today; the week is the one holding
 *   it); docs  the doctors shown [3 booleans]; side  the sidebar shows; show  'list' | 'detail' (the column a narrow
 *   window shows); sel  the open appointment's id (the day view); pop  the appointment whose popover is open (the week);
 *   appts  the appointments ({ id, p, doc, off, start, dur, type, status, note }: p the patient's id, off the day in
 *   days from today, start in minutes from midnight); added  patients added from the sheet ({ id, name, file });
 *   q, psel  the patients' search and the open patient; sheet  null | { id (an appointment being moved), p, q, doc,
 *   off, start, type, notes, from, err: { patient, time, clash } }; keys  the shortcuts panel shows;
 *   toast  null | { text, at }; undo  what Undo puts back.
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables
 * and the kits'.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      app: 'مواعيد العيادة',
      date: 'الأربعاء {n} ديسمبر',
      nav: 'أقسام التطبيق',
      clinic: 'العيادة',
      today: 'اليوم',
      calendar: 'التقويم',
      patientsNav: 'المرضى',
      doctors: 'الأطباء',
      left: 'المتبقي اليوم: {n}',
      clinicName: 'عيادات الندى',
      branch: 'فرع حي الملقا · الاستقبال',
      day: 'يوم',
      week: 'أسبوع',
      viewLabel: 'طريقة العرض',
      prevWeek: 'الأسبوع السابق',
      nextWeek: 'الأسبوع التالي',
      prevDay: 'اليوم السابق',
      nextDay: 'اليوم التالي',
      todayKey: 'اليوم',
      newBooking: 'حجز جديد',
      keys: 'اختصارات لوحة المفاتيح',
      am: 'ص',
      pm: 'م',
      countDay: 'المواعيد: {n}',
      at: '{day} الساعة {time}',
      todayWord: 'اليوم',
      minShort: '{n} د',
      minLong: '{n} دقيقة',
      slotLabel: 'حجز جديد يوم {day} الساعة {time}',
      openDay: 'اعرض يوم {day}',
      now: 'الآن',
      noneDay: 'لا مواعيد في هذا اليوم',
      noneDayHint: 'اختر وقتًا فارغًا في التقويم، أو اضغط «حجز جديد».',
      noDocs: 'لا طبيب ظاهر. اختر طبيبًا واحدًا على الأقل من الشريط الجانبي لعرض مواعيده.',
      pick: 'اختر موعدًا لعرض تفاصيله',
      apptTitle: 'الموعد',
      weekLabel: 'التقويم الأسبوعي',
      agenda: 'مواعيد الأسبوع',
      dayList: 'مواعيد اليوم',
      status: {
        booked: 'غير مؤكَّد',
        confirmed: 'مؤكَّد',
        arrived: 'حضر',
        done: 'انتهى',
        cancelled: 'ملغى'
      },
      track: ['محجوز', 'مؤكَّد', 'حضر', 'انتهى'],
      steps: 'مراحل الموعد',
      types: { consult: 'كشف', follow: 'مراجعة', procedure: 'إجراء' },
      act: {
        confirm: 'أكّد الموعد',
        arrive: 'سجّل الحضور',
        done: 'أنهِ الزيارة',
        move: 'غيّر الموعد',
        cancel: 'ألغِ الموعد'
      },
      toast: {
        confirm: 'أُكّد موعد {name}',
        arrive: 'سُجّل حضور {name}',
        done: 'انتهت زيارة {name}',
        cancel: 'أُلغي موعد {name}',
        moved: 'نُقل موعد {name} إلى {when}',
        booked: 'حُجز موعد {name} {when}'
      },
      undo: 'تراجع',
      facts: {
        when: 'الموعد',
        doctor: 'الطبيب',
        visit: 'نوع الزيارة',
        phone: 'الجوال',
        ins: 'التأمين',
        note: 'ملاحظة',
        file: 'رقم الملف',
        age: 'العمر'
      },
      fileNo: 'ملف {n}',
      selfPay: 'دفع مباشر',
      ins: ['تأمين شامل · الفئة أ', 'تأمين أساسي · الفئة ج'],
      noPhone: 'لا يوجد رقم',
      apptActions: 'إجراءات الموعد',
      search: 'ابحث بالاسم أو رقم الملف أو الجوال',
      patientsCount: 'المرضى: {n}',
      noMatch: 'لا أحد يطابق «{q}»',
      pickPatient: 'اختر مريضًا لعرض ملفه',
      bookVisit: 'احجز موعدًا',
      upcoming: 'المواعيد القادمة',
      noUpcoming: 'لا مواعيد قادمة',
      past: 'الزيارات السابقة',
      noPast: 'لا زيارات سابقة',
      withDoc: '{type} مع {doc}',
      patient: 'المريض',
      patientHint: 'اكتب الاسم أو رقم الملف',
      newPatient: 'سيُضاف «{name}» مريضًا جديدًا.',
      change: 'غيّر',
      matches: 'المرضى المطابقون',
      dateField: 'اليوم',
      time: 'الوقت',
      visit: 'نوع الزيارة',
      notesLabel: 'ملاحظات للاستقبال',
      notesHint: 'مثل: يحضر نتائج التحاليل',
      why: { past: 'مضى', booked: 'محجوز', short: 'لا يتسع' },
      slotAria: '{time}، {why}',
      durHint: 'مدة {type}: {n} دقيقة.',
      noFree: 'لا وقت متاحًا عند {doc} في هذا اليوم. جرّب يومًا آخر أو طبيبًا آخر.',
      needPatient: 'اختر المريض أو اكتب اسمه.',
      needTime: 'اختر وقتًا متاحًا.',
      docBusy: 'لدى {doc} موعد آخر في هذا الوقت.',
      patientBusy: 'لدى {name} موعد مع {doc} الساعة {time} في اليوم نفسه، والوقتان متداخلان.',
      save: 'احفظ',
      moveSave: 'انقل',
      reschedule: 'تغيير الموعد',
      groups: { book: 'الحجز', cal: 'التقويم', view: 'العرض' },
      shortcut: {
        newB: 'حجز جديد',
        save: 'احفظ الحجز',
        prev: 'الأسبوع أو اليوم السابق',
        next: 'الأسبوع أو اليوم التالي',
        today: 'اليوم',
        day: 'عرض اليوم',
        week: 'عرض الأسبوع',
        find: 'ابحث عن مريض',
        side: 'أظهر الشريط الجانبي أو أخفِه',
        keys: 'هذه القائمة'
      },
      docs: [
        { name: 'د. سارة الحربي', short: 'د. سارة', field: 'طب الأسرة' },
        { name: 'د. فيصل الدوسري', short: 'د. فيصل', field: 'طب الأطفال' },
        { name: 'د. هند الزهراني', short: 'د. هند', field: 'الجلدية' }
      ],
      patients: [
        'عبدالله القحطاني',
        'منيرة السبيعي',
        'تركي العنزي',
        'لمى الغامدي',
        'يوسف الشهري',
        'نوف المالكي',
        'ماجد الرشيدي',
        'جود العمري',
        'سلمان البقمي',
        'ريما الشمراني',
        'حصة العتيبي',
        'فهد السلمي',
        'زياد القحطاني'
      ],
      notes: {
        3: 'الجلسة الثانية من ثلاث جلسات.',
        4: 'تحضر نتائج تحليل الدم الأخيرة.',
        5: 'يحضر مع والده، ومعه بخاخ الربو.',
        7: 'محوَّلة من د. سارة الحربي.',
        8: 'زيارة أولى، يلزم صورة من بطاقة التأمين.',
        10: 'تفضّل الاتصال بها قبل الموعد بساعة.',
        24: 'مراجعة بعد أسبوعين من العلاج.',
        31: 'الجلسة الثالثة والأخيرة.'
      }
    },
    en: {
      app: 'Clinic bookings',
      date: 'Wed {n} Dec',
      nav: 'App sections',
      clinic: 'Clinic',
      today: 'Today',
      calendar: 'Calendar',
      patientsNav: 'Patients',
      doctors: 'Doctors',
      left: '{n} left today',
      clinicName: 'Alnada Clinics',
      branch: 'Almalqa branch · Reception',
      day: 'Day',
      week: 'Week',
      viewLabel: 'View',
      prevWeek: 'Previous week',
      nextWeek: 'Next week',
      prevDay: 'Previous day',
      nextDay: 'Next day',
      todayKey: 'Today',
      newBooking: 'New booking',
      keys: 'Keyboard shortcuts',
      am: 'AM',
      pm: 'PM',
      countDay: '{n} appointments',
      at: '{day} at {time}',
      todayWord: 'today',
      minShort: '{n} min',
      minLong: '{n} minutes',
      slotLabel: 'New booking on {day} at {time}',
      openDay: 'Show {day}',
      now: 'Now',
      noneDay: 'No appointments this day',
      noneDayHint: 'Pick a free time in the calendar, or press New booking.',
      noDocs: 'No doctor is shown. Choose at least one doctor in the sidebar to see their appointments.',
      pick: 'Choose an appointment to see its details',
      apptTitle: 'Appointment',
      weekLabel: 'Week calendar',
      agenda: 'This week’s appointments',
      dayList: 'The day’s appointments',
      status: {
        booked: 'Not confirmed',
        confirmed: 'Confirmed',
        arrived: 'Arrived',
        done: 'Done',
        cancelled: 'Cancelled'
      },
      track: ['Booked', 'Confirmed', 'Arrived', 'Done'],
      steps: 'Appointment steps',
      types: { consult: 'Consultation', follow: 'Follow-up', procedure: 'Procedure' },
      act: {
        confirm: 'Confirm',
        arrive: 'Check in',
        done: 'Mark as done',
        move: 'Reschedule',
        cancel: 'Cancel appointment'
      },
      toast: {
        confirm: 'Confirmed {name}',
        arrive: '{name} checked in',
        done: 'Visit done: {name}',
        cancel: 'Cancelled {name}’s appointment',
        moved: 'Moved {name} to {when}',
        booked: 'Booked {name} for {when}'
      },
      undo: 'Undo',
      facts: {
        when: 'When',
        doctor: 'Doctor',
        visit: 'Visit type',
        phone: 'Mobile',
        ins: 'Insurance',
        note: 'Note',
        file: 'File number',
        age: 'Age'
      },
      fileNo: 'File {n}',
      selfPay: 'Self-pay',
      ins: ['Comprehensive cover, class A', 'Basic cover, class C'],
      noPhone: 'No number',
      apptActions: 'Appointment actions',
      search: 'Search by name, file or mobile',
      patientsCount: '{n} patients',
      noMatch: 'No one matches “{q}”',
      pickPatient: 'Choose a patient to see their file',
      bookVisit: 'Book a visit',
      upcoming: 'Upcoming',
      noUpcoming: 'No upcoming visits',
      past: 'Past visits',
      noPast: 'No past visits',
      withDoc: '{type} with {doc}',
      patient: 'Patient',
      patientHint: 'Type a name or file number',
      newPatient: '“{name}” will be added as a new patient.',
      change: 'Change',
      matches: 'Matching patients',
      dateField: 'Day',
      time: 'Time',
      visit: 'Visit type',
      notesLabel: 'Notes for reception',
      notesHint: 'For example: bring the lab results',
      why: { past: 'Past', booked: 'Booked', short: 'Too short' },
      slotAria: '{time}, {why}',
      durHint: 'A {type} takes {n} minutes.',
      noFree: '{doc} has no free time this day. Try another day or another doctor.',
      needPatient: 'Choose the patient or type their name.',
      needTime: 'Choose a free time.',
      docBusy: '{doc} already has an appointment at this time.',
      patientBusy: '{name} already sees {doc} at {time} that day, and the times overlap.',
      save: 'Save',
      moveSave: 'Move',
      reschedule: 'Reschedule',
      groups: { book: 'Booking', cal: 'Calendar', view: 'View' },
      shortcut: {
        newB: 'New booking',
        save: 'Save the booking',
        prev: 'Previous week or day',
        next: 'Next week or day',
        today: 'Today',
        day: 'Day view',
        week: 'Week view',
        find: 'Find a patient',
        side: 'Show or hide the sidebar',
        keys: 'This list'
      },
      docs: [
        { name: 'Dr Sara Alharbi', short: 'Dr Sara', field: 'Family medicine' },
        { name: 'Dr Faisal Aldossari', short: 'Dr Faisal', field: 'Paediatrics' },
        { name: 'Dr Hind Alzahrani', short: 'Dr Hind', field: 'Dermatology' }
      ],
      patients: [
        'Abdullah Alqahtani',
        'Munira Alsubaie',
        'Turki Alanazi',
        'Lama Alghamdi',
        'Yousef Alshehri',
        'Nouf Almalki',
        'Majed Alrashidi',
        'Joud Alomari',
        'Salman Albogami',
        'Rima Alshamrani',
        'Hessa Alotaibi',
        'Fahad Alsulami',
        'Ziyad Alqahtani'
      ],
      notes: {
        3: 'Second of three sessions.',
        4: 'Bringing her latest blood test results.',
        5: 'Comes with his father; bring the inhaler.',
        7: 'Referred by Dr Sara Alharbi.',
        8: 'First visit; a copy of the insurance card is needed.',
        10: 'Prefers a call an hour before.',
        24: 'Check after two weeks of treatment.',
        31: 'Third and last session.'
      }
    }
  };

  // The day: 8:00 to 16:00 in half hours; «now» is 9:41 on Wednesday 9 December 2026 (the frame's clock).
  var OPEN = 8 * 60;
  var CLOSE = 16 * 60;
  var SLOTS = (CLOSE - OPEN) / 30;
  var ROW = 40;
  var GUT = 64;
  var NOW = 9 * 60 + 41;
  var DUR = { consult: 30, follow: 30, procedure: 60 };
  var TYPES = ['consult', 'follow', 'procedure'];
  var FLOW = ['booked', 'confirmed', 'arrived', 'done'];

  // The patients (their names are in TEXT, by id − 1): file number, mobile, year of birth, insurance (index or null).
  var PATIENTS = [
    { file: 10234, tel: '0501234567', born: 1984, ins: 0 },
    { file: 10411, tel: '0554419023', born: 1991, ins: 1 },
    { file: 10587, tel: '0538802114', born: 1979, ins: null },
    { file: 10652, tel: '0567714390', born: 1996, ins: 0 },
    { file: 10733, tel: '0543320987', born: 1988, ins: 1 },
    { file: 10809, tel: '0509981245', born: 1993, ins: 0 },
    { file: 10915, tel: '0551276630', born: 1975, ins: null },
    { file: 11042, tel: '0562238410', born: 2020, ins: 0 },
    { file: 11108, tel: '0597740312', born: 1990, ins: 1 },
    { file: 11236, tel: '0533018876', born: 1999, ins: 0 },
    { file: 11307, tel: '0508842267', born: 1968, ins: 1 },
    { file: 11459, tel: '0546617095', born: 1982, ins: null },
    { file: 11520, tel: '0501234567', born: 2022, ins: 0 }
  ];

  // [id, patient, doctor, day (from today), start (minutes), type, status]
  var APPTS = [
    [1, 1, 0, 0, 480, 'follow', 'done'],
    [2, 8, 1, 0, 510, 'consult', 'done'],
    [3, 4, 2, 0, 540, 'procedure', 'arrived'],
    [4, 2, 0, 0, 570, 'consult', 'arrived'],
    [5, 13, 1, 0, 600, 'follow', 'confirmed'],
    [6, 6, 0, 0, 630, 'follow', 'confirmed'],
    [7, 10, 2, 0, 660, 'consult', 'booked'],
    [8, 9, 0, 0, 720, 'consult', 'booked'],
    [9, 7, 0, 0, 780, 'consult', 'confirmed'],
    [10, 11, 2, 0, 840, 'procedure', 'confirmed'],
    [11, 12, 0, 0, 870, 'follow', 'booked'],
    [12, 3, 0, -3, 510, 'consult', 'done'],
    [13, 5, 2, -3, 570, 'consult', 'done'],
    [14, 8, 1, -3, 600, 'consult', 'done'],
    [15, 12, 0, -3, 690, 'consult', 'done'],
    [16, 7, 2, -3, 780, 'consult', 'cancelled'],
    [17, 1, 0, -2, 540, 'consult', 'done'],
    [18, 11, 2, -2, 600, 'consult', 'done'],
    [19, 6, 0, -2, 660, 'consult', 'done'],
    [20, 13, 1, -2, 720, 'consult', 'done'],
    [21, 10, 0, -1, 540, 'consult', 'done'],
    [22, 5, 0, -1, 630, 'follow', 'done'],
    [23, 3, 0, -1, 810, 'follow', 'done'],
    [24, 5, 2, 1, 540, 'follow', 'confirmed'],
    [25, 3, 0, 1, 600, 'follow', 'booked'],
    [26, 8, 1, 1, 660, 'follow', 'booked'],
    [27, 7, 0, 1, 750, 'follow', 'booked'],
    [28, 2, 0, 1, 870, 'follow', 'booked'],
    [29, 10, 2, 1, 900, 'procedure', 'booked'],
    [30, 1, 0, 4, 600, 'follow', 'booked'],
    [31, 4, 2, 5, 570, 'procedure', 'booked'],
    [32, 11, 2, 7, 660, 'follow', 'booked'],
    [33, 13, 1, 6, 540, 'follow', 'booked'],
    [34, 6, 0, 8, 690, 'follow', 'booked'],
    [35, 12, 0, -9, 600, 'consult', 'done'],
    [36, 6, 2, -8, 660, 'consult', 'done'],
    [37, 1, 0, -10, 570, 'consult', 'done'],
    [38, 11, 2, -7, 840, 'procedure', 'done']
  ];
  // Older visits in the patients' files: [patient, doctor, day (from today), type].
  var HISTORY = [
    [1, 0, -62, 'consult'],
    [1, 0, -150, 'follow'],
    [2, 0, -97, 'consult'],
    [3, 0, -43, 'consult'],
    [4, 2, -21, 'procedure'],
    [4, 2, -35, 'consult'],
    [5, 0, -120, 'consult'],
    [7, 0, -204, 'consult'],
    [8, 1, -184, 'consult'],
    [10, 0, -14, 'consult'],
    [11, 2, -56, 'procedure'],
    [13, 1, -90, 'consult']
  ];

  function start() {
    return {
      view: 'cal',
      mode: 'week',
      day: 0,
      docs: [true, true, true],
      side: true,
      show: 'list',
      sel: 0,
      pop: null,
      appts: APPTS.map(function (a) {
        return { id: a[0], p: a[1], doc: a[2], off: a[3], start: a[4], dur: DUR[a[5]], type: a[5], status: a[6] };
      }),
      added: [],
      q: '',
      psel: 1,
      sheet: null,
      keys: false,
      toast: null,
      undo: null
    };
  }

  var NS = 'http://www.w3.org/2000/svg';
  var OWN = {
    prev: ['M15 18l-6-6 6-6'],
    next: ['M9 6l6 6-6 6'],
    x: ['M6 6l12 12M18 6L6 18'],
    done: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M8 12.5l2.7 2.7L16 9.5']
  };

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
  function key(n, k) {
    if (k) n.setAttribute('data-k', k);
    return n;
  }
  function btn(cls, text, k) {
    var b = key(el('button', cls, text), k);
    b.type = 'button';
    return b;
  }
  // A glyph the tablet kit does not have (the chevrons turn round in Arabic, as the kit's mirrored glyphs do).
  function own(name, mirror) {
    var span = el('span', 'tb-glyph');
    span.setAttribute('aria-hidden', 'true');
    if (mirror) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    OWN[name].forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    });
    span.appendChild(svg);
    return span;
  }
  function initials(name) {
    var parts = String(name).trim().split(/\s+/);
    return (parts[0] || '').charAt(0) + (parts[1] ? parts[1].charAt(0) : '');
  }
  function dateOf(off) {
    return new Date(2026, 11, 9 + off);
  }
  function weekday(off) {
    return dateOf(off).getDay();
  }
  function weekStart(off) {
    return off - weekday(off);
  }
  function isWork(off) {
    return weekday(off) <= 4;
  }
  function nextWork(off, by) {
    var o = off + by;
    while (!isWork(o)) o += by;
    return o;
  }
  // Appointments that overlap in a day sit side by side: each gets a lane and the number of lanes of its group.
  function lanes(list) {
    var out = {};
    var group = [];
    var end = -1;
    function close() {
      var cols = [];
      group.forEach(function (a) {
        var c = 0;
        while (cols[c] != null && cols[c] > a.start) c++;
        cols[c] = a.start + a.dur;
        out[a.id] = { lane: c, n: 0 };
      });
      group.forEach(function (a) {
        out[a.id].n = cols.length;
      });
      group = [];
    }
    list.forEach(function (a) {
      if (a.start >= end) close();
      group.push(a);
      end = Math.max(end, a.start + a.dur);
    });
    close();
    return out;
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var tk = ctx.tablet;
    if (!tk) return el('div');
    var mod = tk.mod;
    var rtl = ctx.lang !== 'en';

    /* ---- words and numbers ---- */
    function hm(min) {
      var h = Math.floor(min / 60);
      var m = min % 60;
      return ctx.num(h % 12 || 12) + ':' + ctx.num(m, { minimumIntegerDigits: 2 }) + ' ' + (h < 12 ? T.am : T.pm);
    }
    function span(a) {
      return hm(a.start) + ' – ' + hm(a.start + a.dur);
    }
    function dayName(off, style) {
      return ctx.dates(dateOf(off), { weekday: style || 'long' })[0] || '';
    }
    function dayNum(off) {
      return ctx.dates(dateOf(off), { day: 'numeric' })[0] || ctx.num(dateOf(off).getDate());
    }
    function shortDate(off) {
      return ctx.dates(dateOf(off), { weekday: 'long', day: 'numeric', month: 'long' })[0] || '';
    }
    function when(off, min) {
      return fill(T.at, { day: off === 0 ? T.todayWord : shortDate(off), time: hm(min) });
    }
    function doctor(i) {
      return T.docs[i];
    }
    function patient(id) {
      if (id >= 1 && id <= PATIENTS.length) {
        var P = PATIENTS[id - 1];
        return { id: id, name: T.patients[id - 1], file: P.file, tel: P.tel, born: P.born, ins: P.ins };
      }
      var x = S.added.filter(function (n) {
        return n.id === id;
      })[0];
      return x ? { id: x.id, name: x.name, file: x.file, tel: null, born: null, ins: null } : null;
    }
    function allPatients() {
      var list = PATIENTS.map(function (p, i) {
        return patient(i + 1);
      });
      return list.concat(
        S.added.map(function (x) {
          return patient(x.id);
        })
      );
    }
    function pname(a) {
      var p = patient(a.p);
      return p ? p.name : '';
    }
    function find(id) {
      return S.appts.filter(function (a) {
        return a.id === id;
      })[0];
    }
    function noteOf(a) {
      return a.note != null ? a.note : T.notes[a.id] || '';
    }
    function onDay(off, withCancelled) {
      return S.appts
        .filter(function (a) {
          return a.off === off && S.docs[a.doc] && (withCancelled || a.status !== 'cancelled');
        })
        .sort(function (x, y) {
          return x.start - y.start || x.doc - y.doc;
        });
    }
    function isPast(off, min) {
      return off < 0 || (off === 0 && min < NOW);
    }
    // Whether a half hour can take a visit of dur minutes with a doctor: free, or past, booked, or too short (the
    // next visit, or the clinic's closing, comes first). skip: an appointment being moved.
    function busyWith(doc, off, from, dur, skip) {
      return S.appts.filter(function (a) {
        return (
          a.id !== skip &&
          a.status !== 'cancelled' &&
          a.doc === doc &&
          a.off === off &&
          a.start < from + dur &&
          from < a.start + a.dur
        );
      })[0];
    }
    function slotState(doc, off, from, dur, skip) {
      if (isPast(off, from)) return 'past';
      if (busyWith(doc, off, from, 30, skip)) return 'booked';
      if (from + dur > CLOSE || busyWith(doc, off, from, dur, skip)) return 'short';
      return 'free';
    }

    /* ---- focus, toasts, undo ---- */
    function later(k) {
      tk.focus(k);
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
        if (u.kind === 'add') {
          st.appts = st.appts.filter(function (a) {
            return a.id !== u.id;
          });
          if (st.sel === u.id) st.sel = 0;
        } else {
          st.appts.forEach(function (a) {
            if (a.id !== u.id) return;
            a.status = u.status;
            a.off = u.off;
            a.start = u.start;
            a.doc = u.doc;
            a.type = u.type;
            a.dur = u.dur;
          });
        }
        st.toast = null;
        st.undo = null;
      });
      if (u.kind !== 'add') later(S.view === 'cal' && S.mode === 'day' ? 'row-' + u.id : 'appt-' + u.id);
    }
    function snapshot(a, kind) {
      return {
        kind: kind,
        id: a.id,
        status: a.status,
        off: a.off,
        start: a.start,
        doc: a.doc,
        type: a.type,
        dur: a.dur
      };
    }

    /* ---- what can be done with an appointment ---- */
    function actionsOf(a) {
      var open = a.status === 'booked' || a.status === 'confirmed';
      var list = [];
      if (a.status === 'booked') list.push({ id: 'confirm', icon: 'check' });
      if (open && a.off === 0) list.push({ id: 'arrive', icon: 'person' });
      if (a.status === 'arrived') list.push({ id: 'done', icon: own('done') });
      if (open && !isPast(a.off, a.start + a.dur)) list.push({ id: 'move', icon: 'calendar' });
      if (open) list.push({ id: 'cancel', icon: own('x'), tone: 'danger' });
      return list;
    }
    function act(a, id, from) {
      if (id === 'move') {
        openSheet({
          id: a.id,
          p: a.p,
          doc: a.doc,
          off: a.off,
          start: a.start,
          type: a.type,
          notes: noteOf(a),
          from: from
        });
        return;
      }
      var to = { confirm: 'confirmed', arrive: 'arrived', done: 'done', cancel: 'cancelled' }[id];
      var was = snapshot(a, 'status');
      ctx.set(function (st) {
        st.pop = null;
        st.appts.forEach(function (x) {
          if (x.id === a.id) x.status = to;
        });
      });
      toast(fill(T.toast[id], { name: pname(a) }), was);
      if (from === 'pop') later(id === 'cancel' ? 'cal-new' : 'appt-' + a.id);
      else later('row-' + a.id);
    }

    /* ---- moving around ---- */
    function setDay(off, extra) {
      var p = { day: off, pop: null };
      if (S.mode === 'day') {
        var list = onDay(off).filter(function (a) {
          return a.status !== 'done';
        });
        p.sel = list[0] ? list[0].id : onDay(off)[0] ? onDay(off)[0].id : 0;
      }
      ctx.set(Object.assign(p, extra || {}));
    }
    function step(by) {
      if (S.view !== 'cal') return;
      if (S.mode === 'week') setDay(S.day + 7 * by);
      else setDay(nextWork(S.day, by));
    }
    function goToday() {
      ctx.set({ view: 'cal' });
      setDay(0);
    }
    function setMode(m) {
      if (m === S.mode && S.view === 'cal') return;
      var off = S.day;
      if (m === 'day' && !isWork(off)) off = nextWork(off, 1);
      if (m === 'day' && weekStart(off) === weekStart(0) && weekStart(S.day) === weekStart(0)) off = 0;
      ctx.set({ view: 'cal', mode: m, show: 'list' });
      setDay(off);
    }
    function openDayWith(a) {
      ctx.set({ view: 'cal', mode: 'day', day: a.off, sel: a.id, show: 'detail', pop: null });
      later('row-' + a.id);
    }

    /* ---- the booking sheet ---- */
    function firstFree(doc, off, dur) {
      for (var t = OPEN; t < CLOSE; t += 30) if (slotState(doc, off, t, dur) === 'free') return t;
      return null;
    }
    function openSheet(o) {
      ctx.set({
        pop: null,
        keys: false,
        sheet: {
          id: o.id || null,
          p: o.p || null,
          q: '',
          doc: o.doc || 0,
          off: o.off != null ? o.off : 0,
          start: o.start != null ? o.start : null,
          type: o.type || 'consult',
          notes: o.notes || '',
          from: o.from || null,
          err: {}
        }
      });
    }
    function newBooking(p) {
      var off = S.view === 'cal' ? S.day : 0;
      if (off < 0 || !isWork(off)) off = isWork(0) && off < 0 ? 0 : nextWork(Math.max(off, 0) - 1, 1);
      if (S.view === 'cal' && S.mode === 'week') {
        var ws = weekStart(S.day);
        off = ws + 4 < 0 ? 0 : ws <= 0 ? 0 : ws;
      }
      openSheet({ p: p || null, off: off, from: p ? 'patient' : 'new' });
    }
    function fromSlot(off, t) {
      var doc = 0;
      var found = false;
      for (var i = 0; i < 3 && !found; i++) {
        if (S.docs[i] && slotState(i, off, t, 30) === 'free') {
          doc = i;
          found = true;
        }
      }
      openSheet({ off: off, start: found ? t : null, doc: doc, from: 'slot-' + off + '-' + t });
    }
    function patchSheet(p, redraw) {
      var sh = Object.assign({}, S.sheet, p);
      // A time that no longer fits (another doctor, day or visit type) is let go.
      if (sh.start != null && slotState(sh.doc, sh.off, sh.start, DUR[sh.type], sh.id) !== 'free') sh.start = null;
      if (redraw === false) ctx.keep({ sheet: sh });
      else ctx.set({ sheet: sh });
    }
    function closeSheet() {
      var from = S.sheet && S.sheet.from;
      ctx.set({ sheet: null });
      if (!from) return;
      if (from === 'pop' || from === 'detail') later(from === 'pop' ? 'appt-' + S.sheet.id : 'dt-move');
      else if (from === 'patient') later('pt-book');
      else if (from.indexOf('slot-') === 0) later(from);
      else later('cal-new');
    }
    function save() {
      var sh = S.sheet;
      if (!sh) return;
      var err = {};
      var name = sh.q.trim();
      if (!sh.id && !sh.p && !name) err.patient = T.needPatient;
      if (sh.start == null) err.time = T.needTime;
      var dur = DUR[sh.type];
      if (sh.start != null) {
        var other = busyWith(sh.doc, sh.off, sh.start, dur, sh.id);
        if (other) err.clash = fill(T.docBusy, { doc: doctor(sh.doc).name });
        else if (sh.p) {
          var mine = S.appts.filter(function (a) {
            return (
              a.id !== sh.id &&
              a.p === sh.p &&
              a.status !== 'cancelled' &&
              a.off === sh.off &&
              a.start < sh.start + dur &&
              sh.start < a.start + a.dur
            );
          })[0];
          if (mine)
            err.clash = fill(T.patientBusy, {
              name: patient(sh.p).name,
              doc: doctor(mine.doc).name,
              time: hm(mine.start)
            });
        }
      }
      if (err.patient || err.time || err.clash) {
        ctx.set({ sheet: Object.assign({}, sh, { err: err }) });
        if (err.patient) later('bk-patient');
        else if (err.time) {
          var t = firstFree(sh.doc, sh.off, dur);
          later(t != null ? 'bk-slot-' + t : 'bk-day');
        } else later('bk-clash');
        return;
      }
      var fromPatients = S.view === 'patients';
      if (sh.id) {
        var a = find(sh.id);
        var was = snapshot(a, 'move');
        ctx.set(function (st) {
          st.appts.forEach(function (x) {
            if (x.id !== sh.id) return;
            x.off = sh.off;
            x.start = sh.start;
            x.doc = sh.doc;
            x.type = sh.type;
            x.dur = dur;
            x.note = sh.notes;
          });
          st.sheet = null;
          if (!fromPatients) {
            st.day = sh.off;
            st.sel = sh.id;
          }
        });
        toast(fill(T.toast.moved, { name: pname(a), when: when(sh.off, sh.start) }), was);
        later(S.mode === 'day' ? 'row-' + sh.id : 'appt-' + sh.id);
        return;
      }
      var id = 200 + S.appts.length;
      var pid = sh.p;
      ctx.set(function (st) {
        if (!pid) {
          pid = 100 + st.added.length;
          st.added.push({ id: pid, name: name, file: 12000 + st.added.length + 1 });
        }
        st.appts.push({
          id: id,
          p: pid,
          doc: sh.doc,
          off: sh.off,
          start: sh.start,
          dur: dur,
          type: sh.type,
          status: 'booked',
          note: sh.notes
        });
        st.sheet = null;
        if (!st.docs[sh.doc]) st.docs[sh.doc] = true;
        if (!fromPatients) {
          st.view = 'cal';
          st.day = sh.off;
          st.sel = id;
        }
      });
      toast(fill(T.toast.booked, { name: patient(pid).name, when: when(sh.off, sh.start) }), {
        kind: 'add',
        id: id
      });
      later(fromPatients ? 'pt-book' : S.mode === 'day' ? 'row-' + id : 'appt-' + id);
    }

    /* ---- small parts ---- */
    function statusGlyph(s) {
      if (s === 'done') return own('done');
      if (s === 'cancelled') return own('x');
      return tk.glyph(s === 'booked' ? 'clock' : s === 'confirmed' ? 'check' : 'person');
    }
    function chip(s) {
      var c = el('span', 'tc-chip');
      c.setAttribute('data-s', s);
      c.appendChild(statusGlyph(s));
      c.appendChild(el('span', null, T.status[s]));
      return c;
    }
    function dot(doc) {
      var d = el('span', 'tc-dot tc-c' + doc);
      d.setAttribute('aria-hidden', 'true');
      return d;
    }
    function avatar(name, small) {
      var av = el('span', 'tc-avatar' + (small ? ' tc-avatar--sm' : ''), initials(name));
      av.setAttribute('aria-hidden', 'true');
      return av;
    }
    function facts(rows) {
      var dl = el('dl', 'tc-facts');
      rows.forEach(function (r) {
        if (!r) return;
        var row = el('div', 'tc-fact');
        row.appendChild(el('dt', null, r[0]));
        var dd = el('dd');
        (Array.isArray(r[1]) ? r[1] : [r[1]]).forEach(function (n) {
          dd.appendChild(typeof n === 'string' ? document.createTextNode(n) : n);
        });
        row.appendChild(dd);
        dl.appendChild(row);
      });
      return dl;
    }
    function docLine(i) {
      var s = el('span', 'tc-docline');
      s.appendChild(dot(i));
      s.appendChild(el('span', null, doctor(i).name + ' · ' + doctor(i).field));
      return s;
    }
    function insOf(p) {
      return p.ins == null ? T.selfPay : T.ins[p.ins];
    }
    function phone(p) {
      return p.tel ? ctx.tel(p.tel) : T.noPhone;
    }
    function chev(dir) {
      return own(dir, true);
    }
    function sideLead() {
      return S.side
        ? []
        : [
            tk.sideKey(false, function () {
              ctx.set({ side: true });
              later('side-' + active);
            })
          ];
    }
    function navActions(day) {
      return [
        {
          label: day ? T.prevDay : T.prevWeek,
          icon: chev('prev'),
          k: 'cal-prev',
          keys: mod + ' ' + (rtl ? '→' : '←'),
          run: function () {
            step(-1);
          }
        },
        {
          label: T.todayKey,
          text: true,
          k: 'cal-today',
          run: goToday
        },
        {
          label: day ? T.nextDay : T.nextWeek,
          icon: chev('next'),
          k: 'cal-next',
          keys: mod + ' ' + (rtl ? '←' : '→'),
          run: function () {
            step(1);
          }
        },
        {
          label: T.keys,
          icon: 'keyboard',
          k: 'cal-keys',
          keys: mod + ' /',
          run: function () {
            ctx.set({ keys: true, pop: null });
          }
        }
      ];
    }
    // The view switch and the main key, above the calendar or the day's list.
    function tools(legend) {
      var bar = el('div', 'tc-tools');
      bar.appendChild(
        ctx.app.segmented(
          [T.day, T.week],
          S.mode === 'day' ? 0 : 1,
          function (i) {
            setMode(i === 0 ? 'day' : 'week');
          },
          { label: T.viewLabel, k: 'cal-mode' }
        )
      );
      if (legend) {
        var lg = el('ul', 'tc-legend');
        lg.setAttribute('aria-label', T.doctors);
        T.docs.forEach(function (d, i) {
          if (!S.docs[i]) return;
          var li = el('li');
          li.appendChild(dot(i));
          li.appendChild(el('span', null, d.short));
          lg.appendChild(li);
        });
        bar.appendChild(lg);
      }
      var add = ctx.button(T.newBooking);
      add.setAttribute('data-k', 'cal-new');
      add.title = T.newBooking + ' (' + mod + ' N)';
      add.classList.add('tc-new');
      add.addEventListener('click', function () {
        newBooking();
      });
      bar.appendChild(add);
      return bar;
    }

    /* ---- the sidebar ---- */
    var active = S.view === 'patients' ? 'patients' : S.mode === 'day' && S.day === 0 ? 'today' : 'calendar';
    var left = S.appts.filter(function (a) {
      return a.off === 0 && (a.status === 'booked' || a.status === 'confirmed' || a.status === 'arrived');
    }).length;
    var foot = el('div', 'tc-foot');
    foot.appendChild(el('strong', null, T.clinicName));
    foot.appendChild(el('span', null, T.branch));
    var side = tk.sidebar({
      title: T.app,
      label: T.nav,
      k: 'tc-side',
      active: active,
      groups: [
        {
          title: T.clinic,
          items: [
            {
              id: 'today',
              label: T.today,
              icon: 'clock',
              badge: left ? { text: ctx.num(left), label: fill(T.left, { n: ctx.num(left) }) } : null
            },
            { id: 'calendar', label: T.calendar, icon: 'calendar' },
            { id: 'patients', label: T.patientsNav, icon: 'people' }
          ]
        }
      ],
      onPick: function (id) {
        if (id === 'today') {
          ctx.set({ view: 'cal', mode: 'day', show: 'list' });
          setDay(0);
        } else if (id === 'calendar') ctx.set({ view: 'cal', mode: 'week', pop: null, show: 'list' });
        else ctx.set({ view: 'patients', show: 'list', pop: null });
      },
      onClose: function () {
        ctx.set({ side: false });
        later('tb-side-key');
      },
      foot: foot
    });
    // The doctors, as a filter: each one shown or not (a tick and aria-pressed, not the color alone).
    var docGroup = el('p', 'tb-side-group', T.doctors);
    docGroup.id = 'tc-docs-title';
    var docList = el('ul', 'tb-side-list');
    docList.setAttribute('aria-labelledby', 'tc-docs-title');
    T.docs.forEach(function (d, i) {
      var li = el('li');
      var b = btn('tb-side-item tc-docf tc-c' + i, null, 'doc-' + i);
      b.setAttribute('aria-pressed', String(!!S.docs[i]));
      var sw = el('span', 'tc-swatch');
      sw.setAttribute('aria-hidden', 'true');
      b.appendChild(sw);
      var tx = el('span', 'tc-docf-text');
      tx.appendChild(el('span', 'tc-docf-name', d.name));
      tx.appendChild(el('span', 'tc-docf-field', d.field));
      b.appendChild(tx);
      var tick = el('span', 'tc-tick');
      tick.appendChild(tk.glyph('check'));
      b.appendChild(tick);
      b.addEventListener('click', function () {
        ctx.set(function (st) {
          st.docs = st.docs.slice();
          st.docs[i] = !st.docs[i];
          st.pop = null;
        });
      });
      li.appendChild(b);
      docList.appendChild(li);
    });
    var sideScroll = side.querySelector('.tb-side-scroll');
    (sideScroll || side).appendChild(docGroup);
    (sideScroll || side).appendChild(docList);

    /* ---- the week ---- */
    var popLayer = null;
    function weekPane() {
      var ws = weekStart(S.day);
      var days = [0, 1, 2, 3, 4].map(function (i) {
        return ws + i;
      });
      var wrap = el('div', 'tc-cal');
      wrap.appendChild(tools(true));
      if (!S.docs.some(Boolean)) wrap.appendChild(el('p', 'tc-note', T.noDocs));

      // The grid (a wide window).
      var gw = el('div', 'tc-gridwrap');
      gw.setAttribute('data-scroll', 'cal-grid');
      gw.style.setProperty('--tc-row', ROW + 'px');
      gw.style.setProperty('--tc-gut', GUT + 'px');
      var grid = el('div', 'tc-grid');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', T.weekLabel);
      var head = el('div', 'tc-head');
      head.appendChild(el('span', 'tc-corner'));
      days.forEach(function (off) {
        var b = btn('tc-dayhead', null, 'dayhead-' + off);
        if (off === 0) b.setAttribute('aria-current', 'date');
        b.setAttribute('aria-label', fill(T.openDay, { day: shortDate(off) }));
        b.appendChild(el('span', 'tc-dayhead-name', dayName(off, ctx.lang === 'en' ? 'short' : 'long')));
        b.appendChild(el('span', 'tc-dayhead-num', dayNum(off)));
        b.addEventListener('click', function () {
          ctx.set({ view: 'cal', mode: 'day', show: 'list' });
          setDay(off);
        });
        head.appendChild(b);
      });
      grid.appendChild(head);

      var canvas = el('div', 'tc-canvas');
      var gutter = el('div', 'tc-gutter');
      gutter.setAttribute('aria-hidden', 'true');
      for (var h = OPEN; h < CLOSE; h += 60) {
        var lab = el('span', 'tc-hour', ctx.num(Math.floor(h / 60) % 12 || 12) + ' ' + (h < 720 ? T.am : T.pm));
        lab.style.insetBlockStart = ((h - OPEN) / 30) * ROW + 'px';
        gutter.appendChild(lab);
      }
      canvas.appendChild(gutter);

      var roving = null;
      days.forEach(function (off, d) {
        var col = el('div', 'tc-col' + (off === 0 ? ' tc-col--today' : ''));
        for (var i = 0; i < SLOTS; i++) {
          var t = OPEN + i * 30;
          var cls = 'tc-slot' + (i % 2 === 0 ? ' tc-slot--hour' : '');
          if (isPast(off, t + 30)) {
            col.appendChild(el('span', cls + ' tc-slot--past'));
            continue;
          }
          var s = btn(cls, null, 'slot-' + off + '-' + t);
          s.setAttribute('aria-label', fill(T.slotLabel, { day: shortDate(off), time: hm(t) }));
          s.appendChild(el('span', 'tc-slot-hint', '+ ' + hm(t)));
          s.tabIndex = roving ? -1 : 0;
          if (!roving) roving = s;
          (function (o, at) {
            s.addEventListener('click', function () {
              fromSlot(o, at);
            });
          })(off, t);
          s.addEventListener('keydown', slotKeys);
          col.appendChild(s);
        }
        var list = onDay(off);
        var place = lanes(list);
        list.forEach(function (a) {
          var L = place[a.id];
          var b = btn('tc-appt tc-c' + a.doc, null, 'appt-' + a.id);
          b.setAttribute('data-s', a.status);
          b.style.insetBlockStart = ((a.start - OPEN) / 30) * ROW + 1 + 'px';
          b.style.blockSize = (a.dur / 30) * ROW - 3 + 'px';
          b.style.insetInlineStart = 'calc(' + (L.lane * 100) / L.n + '% + 2px)';
          b.style.inlineSize = 'calc(' + 100 / L.n + '% - 4px)';
          b.setAttribute(
            'aria-label',
            [pname(a), span(a), doctor(a.doc).name, T.types[a.type], T.status[a.status]].join(rtl ? '، ' : ', ')
          );
          b.setAttribute('aria-haspopup', 'dialog');
          b.setAttribute('aria-expanded', String(S.pop === a.id));
          b.appendChild(el('span', 'tc-appt-name', pname(a)));
          b.appendChild(el('span', 'tc-appt-sub', hm(a.start) + ' · ' + T.types[a.type]));
          var mk = el('span', 'tc-appt-mark');
          mk.appendChild(statusGlyph(a.status));
          b.appendChild(mk);
          b.addEventListener('click', function () {
            ctx.set({ pop: S.pop === a.id ? null : a.id, sel: a.id });
          });
          col.appendChild(b);
          if (S.pop === a.id) popOver(a, d, canvas);
        });
        if (off === 0) {
          var line = el('span', 'tc-now');
          line.setAttribute('aria-hidden', 'true');
          line.style.insetBlockStart = ((NOW - OPEN) / 30) * ROW + 'px';
          col.appendChild(line);
          var tag = el('span', 'tc-nowtag', ctx.num(9) + ':' + ctx.num(41));
          tag.style.insetBlockStart = ((NOW - OPEN) / 30) * ROW + 'px';
          gutter.appendChild(tag);
        }
        canvas.appendChild(col);
      });
      grid.appendChild(canvas);
      gw.appendChild(grid);
      wrap.appendChild(gw);

      // The same week as a list (a narrow window).
      var ag = el('div', 'tc-agenda');
      ag.setAttribute('data-scroll', 'cal-agenda');
      ag.setAttribute('role', 'region');
      ag.setAttribute('aria-label', T.agenda);
      days.forEach(function (off) {
        var sec = el('section', 'tc-agday');
        var h3 = el('h3', 'tc-agday-title', shortDate(off));
        if (off === 0) h3.appendChild(el('span', 'tc-agday-today', T.today));
        sec.appendChild(h3);
        var list = onDay(off);
        if (!list.length) sec.appendChild(el('p', 'tc-agday-none', T.noneDay));
        else
          sec.appendChild(
            tk.rows(
              list.map(function (a) {
                return apptRow(a, 'ag-', function () {
                  openDayWith(a);
                });
              })
            )
          );
        ag.appendChild(sec);
      });
      wrap.appendChild(ag);

      var first = dateOf(ws);
      return tk.pane({
        title: ctx.date(first, { month: 'long', year: 'numeric' }),
        sub: shortDate(ws) + ' – ' + shortDate(ws + 4),
        large: true,
        k: 'cal-pane',
        label: T.calendar,
        lead: sideLead(),
        actions: navActions(false),
        body: wrap,
        className: 'tc-weekpane'
      });
    }
    // The arrows move between the half hours (up and down in a day, across the days).
    function slotKeys(e) {
      var m = /^slot-(-?\d+)-(\d+)$/.exec(e.currentTarget.getAttribute('data-k') || '');
      if (!m) return;
      var by = { ArrowUp: [0, -30], ArrowDown: [0, 30], ArrowLeft: [rtl ? 1 : -1, 0], ArrowRight: [rtl ? -1 : 1, 0] }[
        e.key
      ];
      if (!by) return;
      e.preventDefault();
      var r = e.currentTarget.getRootNode();
      var to = r.querySelector('[data-k="slot-' + (+m[1] + by[0]) + '-' + (+m[2] + by[1]) + '"]');
      if (!to) return;
      e.currentTarget.tabIndex = -1;
      to.tabIndex = 0;
      to.focus();
    }
    // The popover beside an appointment in the week: in the grid, so it scrolls with it.
    function popOver(a, d, canvas) {
      var p = patient(a.p);
      var box = el('div', 'tc-popc');
      var top = el('div', 'tc-pop-top');
      var who = el('div', 'tc-pop-who');
      who.appendChild(el('h3', 'tc-pop-name', p.name));
      who.appendChild(el('p', 'tc-pop-file', fill(T.fileNo, { n: ctx.num(p.file, { useGrouping: false }) })));
      top.appendChild(who);
      top.appendChild(chip(a.status));
      box.appendChild(top);
      box.appendChild(
        facts([
          [T.facts.when, (a.off === 0 ? T.today : shortDate(a.off)) + ' · ' + span(a)],
          [T.facts.doctor, docLine(a.doc)],
          [T.facts.visit, T.types[a.type]],
          [T.facts.phone, phone(p)],
          noteOf(a) ? [T.facts.note, noteOf(a)] : null
        ])
      );
      var acts = actionsOf(a);
      if (acts.length) {
        var menu = el('ul', 'tc-menu');
        menu.setAttribute('aria-label', T.apptActions);
        acts.forEach(function (x) {
          var li = el('li');
          var b = btn('tc-mi' + (x.tone ? ' tc-mi--' + x.tone : ''), null, 'pop-' + x.id);
          b.appendChild(typeof x.icon === 'string' ? tk.glyph(x.icon) : x.icon);
          b.appendChild(el('span', null, T.act[x.id]));
          b.addEventListener('click', function () {
            act(a, x.id, 'pop');
          });
          li.appendChild(b);
          menu.appendChild(li);
        });
        box.appendChild(menu);
      }
      var top0 = ((a.start - OPEN) / 30) * ROW;
      var parts = tk.popover(box, {
        label: p.name,
        k: 'tc-pop',
        width: 300,
        onClose: function () {
          ctx.set({ pop: null });
          later('appt-' + a.id);
        }
      });
      var pop = parts[1];
      pop.classList.add('tc-pop');
      pop.style.insetInlineEnd = '';
      pop.style.insetInlineStart = '';
      pop.style.insetBlockStart = Math.max(4, Math.min(top0, SLOTS * ROW - 420)) + 'px';
      if (d <= 2) {
        pop.setAttribute('data-side', 'start');
        pop.style.insetInlineStart =
          'min(calc(' + GUT + 'px + (100% - ' + GUT + 'px) * ' + (d + 1) + ' / 5 + 6px), calc(100% - 306px))';
      } else {
        pop.setAttribute('data-side', 'end');
        pop.style.insetInlineEnd = 'min(calc((100% - ' + GUT + 'px) * ' + (5 - d) + ' / 5 + 6px), calc(100% - 306px))';
      }
      popLayer = parts[0];
      canvas.appendChild(pop);
      // Once drawn, the grid scrolls (only as far as needed) so the whole popover can be seen.
      if (ctx.live)
        Promise.resolve().then(function () {
          var gw = pop.isConnected ? pop.closest('.tc-gridwrap') : null;
          if (!gw || !gw.clientHeight) return;
          var bottom = canvas.offsetTop + pop.offsetTop + pop.offsetHeight + 8 - gw.clientHeight;
          if (bottom > gw.scrollTop) gw.scrollTop = Math.min(bottom, canvas.offsetTop + pop.offsetTop - 8);
        });
    }

    /* ---- the day ---- */
    function apptRow(a, prefix, run) {
      var lead = el('span', 'tc-time tc-c' + a.doc);
      lead.appendChild(el('span', 'tc-time-at', hm(a.start)));
      lead.appendChild(el('span', 'tc-time-dur', fill(T.minShort, { n: ctx.num(a.dur) })));
      var row = tk.row({
        k: prefix + a.id,
        title: prefix === 'up-' ? (a.off === 0 ? T.today : shortDate(a.off)) : pname(a),
        sub: doctor(a.doc).short + ' · ' + T.types[a.type],
        meta: chip(a.status),
        lead: lead,
        selected: prefix === 'row-' && a.id === S.sel,
        run: run
      });
      if (a.status === 'cancelled') row.classList.add('tc-row--cancelled');
      return row;
    }
    function dayListPane() {
      var list = onDay(S.day, true);
      var body = [tools(false)];
      if (!S.docs.some(Boolean)) body.push(el('p', 'tc-note', T.noDocs));
      if (list.length) {
        var items = [];
        var nowDone = S.day !== 0;
        list.forEach(function (a) {
          if (!nowDone && a.start >= NOW) {
            nowDone = true;
            items.push(nowRow());
          }
          items.push(
            apptRow(a, 'row-', function () {
              ctx.set({ sel: a.id, show: 'detail' });
            })
          );
        });
        if (!nowDone) items.push(nowRow());
        body.push(tk.rows(items, { label: T.dayList }));
      } else {
        var empty = el('div', 'tc-empty');
        empty.appendChild(el('p', 'tc-empty-title', T.noneDay));
        empty.appendChild(el('p', 'tc-empty-hint', T.noneDayHint));
        body.push(empty);
      }
      var count = list.filter(function (a) {
        return a.status !== 'cancelled';
      }).length;
      return tk.pane({
        title: S.day === 0 ? T.today : dayName(S.day),
        sub:
          ctx.dates(dateOf(S.day), { day: 'numeric', month: 'long' })[0] +
          ' · ' +
          fill(T.countDay, { n: ctx.num(count) }),
        large: true,
        k: 'day-list',
        label: T.dayList,
        lead: sideLead(),
        actions: navActions(true).slice(0, 3),
        body: body
      });
    }
    function nowRow() {
      var n = el('div', 'tc-nowrow');
      n.setAttribute('aria-hidden', 'true');
      n.appendChild(el('span', 'tc-nowrow-tag', T.now + ' · ' + ctx.num(9) + ':' + ctx.num(41)));
      return n;
    }
    function trackOf(a) {
      var ol = el('ol', 'tc-track');
      ol.setAttribute('aria-label', T.steps);
      var at = FLOW.indexOf(a.status);
      T.track.forEach(function (label, i) {
        var li = el('li', 'tc-step' + (i <= at ? ' tc-step--on' : ''));
        if (i === at) li.setAttribute('aria-current', 'step');
        var mark = el('span', 'tc-step-mark');
        if (i <= at) mark.appendChild(tk.glyph('check'));
        li.appendChild(mark);
        li.appendChild(el('span', 'tc-step-label', label));
        ol.appendChild(li);
      });
      return ol;
    }
    function dayDetailPane() {
      var a = find(S.sel);
      var ok = a && a.off === S.day && S.docs[a.doc];
      var body;
      if (ok) {
        var p = patient(a.p);
        var card = el('article', 'tc-card');
        var head = el('div', 'tc-who');
        head.appendChild(avatar(p.name));
        var who = el('div', 'tc-who-text');
        who.appendChild(el('h3', 'tc-who-name', p.name));
        var sub = fill(T.fileNo, { n: ctx.num(p.file, { useGrouping: false }) });
        if (p.born) sub += ' · ' + T.facts.age + ' ' + ctx.num(2026 - p.born);
        who.appendChild(el('p', 'tc-who-sub', sub));
        head.appendChild(who);
        head.appendChild(chip(a.status));
        card.appendChild(head);
        if (a.status !== 'cancelled') card.appendChild(trackOf(a));
        card.appendChild(
          facts([
            [
              T.facts.when,
              ctx.date(dateOf(a.off), { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + span(a)
            ],
            [T.facts.doctor, docLine(a.doc)],
            [T.facts.visit, T.types[a.type] + ' · ' + fill(T.minLong, { n: ctx.num(a.dur) })],
            [T.facts.phone, phone(p)],
            [T.facts.ins, insOf(p)],
            noteOf(a) ? [T.facts.note, noteOf(a)] : null
          ])
        );
        var acts = actionsOf(a);
        if (acts.length) {
          var row = el('div', 'tc-actions');
          row.setAttribute('role', 'group');
          row.setAttribute('aria-label', T.apptActions);
          acts.forEach(function (x, i) {
            var b;
            if (i === 0 && x.id !== 'move' && x.id !== 'cancel') {
              b = ctx.button(T.act[x.id]);
              b.setAttribute('data-k', 'dt-primary');
            } else {
              b = tk.action({ label: T.act[x.id], text: true, k: 'dt-' + x.id, tone: x.tone });
              b.classList.add('tc-sec');
            }
            b.addEventListener('click', function () {
              act(a, x.id, 'detail');
              if (x.id !== 'move') later('dt-primary');
            });
            row.appendChild(b);
          });
          card.appendChild(row);
        }
        body = [card];
      } else {
        var pick = el('div', 'tc-pick');
        pick.appendChild(el('p', null, T.pick));
        body = [pick];
      }
      return tk.pane({
        k: 'day-detail',
        title: T.apptTitle,
        label: T.apptTitle,
        back: {
          label: T.dayList,
          k: 'day-back',
          run: function () {
            ctx.set({ show: 'list' });
            later('row-' + S.sel);
          }
        },
        actions: [
          {
            label: T.keys,
            icon: 'keyboard',
            k: 'cal-keys',
            keys: mod + ' /',
            run: function () {
              ctx.set({ keys: true });
            }
          }
        ],
        body: body
      });
    }

    /* ---- the patients ---- */
    function visitsOf(id) {
      var past = S.appts
        .filter(function (a) {
          return a.p === id && (a.status === 'done' || (a.off < 0 && a.status !== 'cancelled'));
        })
        .map(function (a) {
          return { off: a.off, doc: a.doc, type: a.type };
        });
      HISTORY.forEach(function (h) {
        if (h[0] === id) past.push({ off: h[2], doc: h[1], type: h[3] });
      });
      var next = S.appts.filter(function (a) {
        return a.p === id && (a.status === 'booked' || a.status === 'confirmed' || a.status === 'arrived');
      });
      past.sort(function (x, y) {
        return y.off - x.off;
      });
      next.sort(function (x, y) {
        return x.off - y.off || x.start - y.start;
      });
      return { past: past, next: next };
    }
    function patientsListPane() {
      var q = S.q.trim().toLowerCase();
      var digits = q.replace(/\D/g, '');
      var list = allPatients().filter(function (p) {
        if (!q) return true;
        if (p.name.toLowerCase().indexOf(q) !== -1) return true;
        if (digits && String(p.file).indexOf(digits) !== -1) return true;
        return !!(digits && p.tel && p.tel.indexOf(digits) !== -1);
      });
      var search = el('div', 'tc-search');
      search.appendChild(
        ctx.app.search(
          S.q,
          function (v) {
            ctx.set({ q: v });
          },
          { label: T.search, placeholder: T.search, k: 'pt-search' }
        )
      );
      var body = [search];
      if (list.length)
        body.push(
          tk.rows(
            list.map(function (p) {
              var next = visitsOf(p.id).next[0];
              return {
                k: 'pt-' + p.id,
                title: p.name,
                sub:
                  fill(T.fileNo, { n: ctx.num(p.file, { useGrouping: false }) }) +
                  (p.tel ? ' · ' + ctx.telText(p.tel) : ''),
                meta: next ? (next.off === 0 ? T.today : dayName(next.off)) : null,
                lead: avatar(p.name, true),
                selected: p.id === S.psel,
                run: function () {
                  ctx.set({ psel: p.id, show: 'detail' });
                }
              };
            }),
            { label: T.patientsNav }
          )
        );
      else {
        var empty = el('div', 'tc-empty');
        empty.appendChild(el('p', 'tc-empty-title', fill(T.noMatch, { q: S.q.trim() })));
        body.push(empty);
      }
      return tk.pane({
        title: T.patientsNav,
        sub: fill(T.patientsCount, { n: ctx.num(allPatients().length) }),
        large: true,
        k: 'pt-list',
        label: T.patientsNav,
        lead: sideLead(),
        actions: [
          {
            label: T.newBooking,
            icon: 'plus',
            k: 'pt-new',
            keys: mod + ' N',
            run: function () {
              newBooking();
            }
          }
        ],
        body: body
      });
    }
    function patientPane() {
      var p = patient(S.psel);
      var body;
      if (p) {
        var v = visitsOf(p.id);
        var card = el('article', 'tc-card');
        var head = el('div', 'tc-who');
        head.appendChild(avatar(p.name));
        var who = el('div', 'tc-who-text');
        who.appendChild(el('h3', 'tc-who-name', p.name));
        if (p.born) who.appendChild(el('p', 'tc-who-sub', T.facts.age + ' ' + ctx.num(2026 - p.born)));
        head.appendChild(who);
        card.appendChild(head);
        card.appendChild(
          facts([
            [T.facts.file, ctx.num(p.file, { useGrouping: false })],
            [T.facts.phone, phone(p)],
            [T.facts.ins, insOf(p)]
          ])
        );
        var book = ctx.button(T.bookVisit);
        book.setAttribute('data-k', 'pt-book');
        book.classList.add('tc-book');
        book.addEventListener('click', function () {
          newBooking(p.id);
        });
        card.appendChild(book);

        card.appendChild(el('h4', 'tc-sec-title', T.upcoming));
        if (v.next.length)
          card.appendChild(
            tk.rows(
              v.next.map(function (a) {
                return apptRow(a, 'up-', function () {
                  openDayWith(a);
                });
              }),
              { label: T.upcoming, className: 'tc-uprows' }
            )
          );
        else card.appendChild(el('p', 'tc-muted', T.noUpcoming));

        card.appendChild(el('h4', 'tc-sec-title', T.past));
        if (v.past.length) {
          var ul = el('ul', 'tc-visits');
          v.past.forEach(function (x) {
            var li = el('li', 'tc-visit');
            li.appendChild(
              el('span', 'tc-visit-date', ctx.date(dateOf(x.off), { day: 'numeric', month: 'short', year: 'numeric' }))
            );
            var what = el('span', 'tc-visit-what');
            what.appendChild(dot(x.doc));
            what.appendChild(el('span', null, fill(T.withDoc, { type: T.types[x.type], doc: doctor(x.doc).name })));
            li.appendChild(what);
            ul.appendChild(li);
          });
          card.appendChild(ul);
        } else card.appendChild(el('p', 'tc-muted', T.noPast));
        body = [card];
      } else {
        var pick = el('div', 'tc-pick');
        pick.appendChild(el('p', null, T.pickPatient));
        body = [pick];
      }
      return tk.pane({
        k: 'pt-detail',
        title: p ? p.name : T.patientsNav,
        label: T.patientsNav,
        back: {
          label: T.patientsNav,
          k: 'pt-back',
          run: function () {
            ctx.set({ show: 'list' });
            later('pt-' + S.psel);
          }
        },
        actions: [
          {
            label: T.keys,
            icon: 'keyboard',
            k: 'pt-keys',
            keys: mod + ' /',
            run: function () {
              ctx.set({ keys: true });
            }
          }
        ],
        body: body
      });
    }

    /* ---- the screen ---- */
    var screen;
    if (S.view === 'patients')
      screen = tk.screen({
        side: side,
        sideOpen: S.side,
        list: patientsListPane(),
        detail: patientPane(),
        show: S.show,
        label: T.app
      });
    else if (S.mode === 'day')
      screen = tk.screen({
        side: side,
        sideOpen: S.side,
        list: dayListPane(),
        detail: dayDetailPane(),
        show: S.show,
        label: T.app
      });
    else screen = tk.screen({ side: side, sideOpen: S.side, detail: weekPane(), label: T.app, className: 'tc-week' });
    screen.classList.add('tc-screen');
    if (popLayer) screen.appendChild(popLayer);

    /* ---- the booking sheet ---- */
    if (S.sheet) {
      var sh = S.sheet;
      var err = sh.err || {};
      var dur = DUR[sh.type];
      var form = el('div', 'tc-form');

      // The patient: searched by name or file number, or a new name.
      var pf = el('div', 'tc-group');
      if (sh.id || sh.p) {
        var who = patient(sh.p);
        pf.appendChild(el('p', 'tc-label', T.patient));
        var picked = el('div', 'tc-picked');
        picked.appendChild(avatar(who.name, true));
        var pt = el('span', 'tc-picked-text');
        pt.appendChild(el('strong', null, who.name));
        pt.appendChild(el('span', null, fill(T.fileNo, { n: ctx.num(who.file, { useGrouping: false }) })));
        picked.appendChild(pt);
        if (!sh.id) {
          var ch = tk.action({
            label: T.change,
            text: true,
            k: 'bk-change',
            run: function () {
              patchSheet({ p: null, q: '' });
              later('bk-patient');
            }
          });
          picked.appendChild(ch);
        }
        pf.appendChild(picked);
      } else {
        var field = ctx.input('text', { label: T.patient, value: sh.q, placeholder: T.patientHint });
        var input = field.querySelector('input');
        input.setAttribute('data-k', 'bk-patient');
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('data-autofocus', '');
        if (err.patient) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', 'tc-err-patient');
        }
        input.addEventListener('input', function () {
          patchSheet({ q: input.value, err: Object.assign({}, S.sheet.err, { patient: '' }) });
        });
        pf.appendChild(field);
        if (err.patient) pf.appendChild(errorLine('tc-err-patient', err.patient));
        var q = sh.q.trim().toLowerCase();
        if (q) {
          var hits = allPatients()
            .filter(function (p) {
              return (
                p.name.toLowerCase().indexOf(q) !== -1 || String(p.file).indexOf(q.replace(/\D/g, '') || '-') !== -1
              );
            })
            .slice(0, 4);
          if (hits.length) {
            var ul = el('ul', 'tc-suggest');
            ul.setAttribute('aria-label', T.matches);
            hits.forEach(function (p) {
              var li = el('li');
              var b = btn('tc-sug', null, 'bk-pick-' + p.id);
              b.appendChild(avatar(p.name, true));
              b.appendChild(el('span', 'tc-sug-name', p.name));
              b.appendChild(el('span', 'tc-sug-file', fill(T.fileNo, { n: ctx.num(p.file, { useGrouping: false }) })));
              b.addEventListener('click', function () {
                patchSheet({ p: p.id, q: '', err: Object.assign({}, S.sheet.err, { patient: '' }) });
                later('bk-doc-' + S.sheet.doc);
              });
              li.appendChild(b);
              ul.appendChild(li);
            });
            pf.appendChild(ul);
          }
          var exact = hits.some(function (p) {
            return p.name.toLowerCase() === q;
          });
          if (!exact) pf.appendChild(el('p', 'tc-hint', fill(T.newPatient, { name: sh.q.trim() })));
        }
      }
      form.appendChild(pf);

      // The doctor.
      var df = el('div', 'tc-group');
      var dl = el('p', 'tc-label', T.facts.doctor);
      dl.id = 'tc-bk-doc';
      df.appendChild(dl);
      df.appendChild(
        ctx.app.chips(
          T.docs.map(function (d) {
            return d.name;
          }),
          sh.doc,
          function (i) {
            patchSheet({ doc: i, err: {} });
          },
          { label: T.facts.doctor, k: 'bk-doc' }
        )
      );
      form.appendChild(df);

      // The day: the working days of the next three weeks (and the one it was on, when it is further).
      var days = [];
      for (var o = 0; o <= 21; o++) if (isWork(o)) days.push(o);
      if (days.indexOf(sh.off) === -1 && sh.off > 0) days.push(sh.off);
      var dayField = ctx.input('select', {
        label: T.dateField,
        options: days.map(function (o2) {
          return (o2 === 0 ? T.today + ' · ' : '') + shortDate(o2);
        }),
        selected: Math.max(0, days.indexOf(sh.off))
      });
      var sel = dayField.querySelector('select');
      sel.setAttribute('data-k', 'bk-day');
      sel.addEventListener('change', function () {
        patchSheet({ off: days[sel.selectedIndex], err: {} });
      });
      form.appendChild(dayField);

      // The visit type (a procedure takes an hour).
      var tf = el('div', 'tc-group');
      tf.appendChild(el('p', 'tc-label', T.visit));
      tf.appendChild(
        ctx.app.segmented(
          TYPES.map(function (t) {
            return T.types[t];
          }),
          TYPES.indexOf(sh.type),
          function (i) {
            patchSheet({ type: TYPES[i], err: {} });
          },
          { label: T.visit, k: 'bk-type' }
        )
      );
      tf.appendChild(el('p', 'tc-hint', fill(T.durHint, { type: T.types[sh.type], n: ctx.num(dur) })));
      form.appendChild(tf);

      // The times: only the free ones can be picked; the others say why not.
      var sf = el('div', 'tc-group');
      var sl = el('p', 'tc-label', T.time);
      sl.id = 'tc-bk-time';
      sf.appendChild(sl);
      var grid = el('div', 'tc-slots');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-labelledby', 'tc-bk-time');
      if (err.time) grid.setAttribute('aria-describedby', 'tc-err-time');
      var anyFree = false;
      for (var t = OPEN; t < CLOSE; t += 30) {
        var st = slotState(sh.doc, sh.off, t, dur, sh.id);
        var b = btn('tc-slotk', null, 'bk-slot-' + t);
        b.appendChild(el('span', 'tc-slotk-time', hm(t)));
        if (st !== 'free') {
          b.disabled = true;
          b.appendChild(el('span', 'tc-slotk-why', T.why[st]));
          b.setAttribute('aria-label', fill(T.slotAria, { time: hm(t), why: T.why[st] }));
        } else {
          anyFree = true;
          b.setAttribute('aria-pressed', String(sh.start === t));
          (function (at) {
            b.addEventListener('click', function () {
              patchSheet({ start: at, err: Object.assign({}, S.sheet.err, { time: '', clash: '' }) });
            });
          })(t);
        }
        grid.appendChild(b);
      }
      sf.appendChild(grid);
      if (!anyFree) sf.appendChild(el('p', 'tc-hint', fill(T.noFree, { doc: doctor(sh.doc).name })));
      if (err.time) sf.appendChild(errorLine('tc-err-time', err.time));
      if (err.clash) {
        var cl = errorLine('tc-err-clash', err.clash);
        cl.classList.add('tc-clash');
        cl.setAttribute('tabindex', '-1');
        cl.setAttribute('data-k', 'bk-clash');
        sf.appendChild(cl);
      }
      form.appendChild(sf);

      // Notes for the front desk.
      var nf = ctx.input('textarea', { label: T.notesLabel, value: sh.notes, placeholder: T.notesHint });
      var area = nf.querySelector('textarea');
      area.setAttribute('data-k', 'bk-notes');
      area.rows = 3;
      area.addEventListener('input', function () {
        ctx.keep({ sheet: Object.assign({}, S.sheet, { notes: area.value }) });
      });
      form.appendChild(nf);

      tk.sheet(form, {
        title: sh.id ? T.reschedule : T.newBooking,
        k: 'bk-sheet',
        done: sh.id ? T.moveSave : T.save,
        onDone: save,
        onClose: closeSheet
      }).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    function errorLine(id, text) {
      var p = el('p', 'tc-error', text);
      p.id = id;
      p.setAttribute('role', 'alert');
      return p;
    }

    /* ---- the shortcuts panel ---- */
    if (S.keys) {
      var K = T.shortcut;
      tk.keys(
        [
          {
            title: T.groups.book,
            items: [
              { label: K.newB, keys: [mod, 'N'] },
              { label: K.save, keys: [mod, '↩'] },
              { label: K.find, keys: [mod, 'F'] }
            ]
          },
          {
            title: T.groups.cal,
            items: [
              { label: K.prev, keys: [rtl ? '→' : '←'] },
              { label: K.next, keys: [rtl ? '←' : '→'] },
              { label: K.today, keys: ['T'] },
              { label: K.day, keys: ['D'] },
              { label: K.week, keys: ['W'] }
            ]
          },
          {
            title: T.groups.view,
            items: [{ label: K.keys, keys: [mod, '/'] }]
          }
        ],
        {
          k: 'tc-keys',
          onClose: function () {
            ctx.set({ keys: false });
            later(S.view === 'patients' ? 'pt-keys' : 'cal-keys');
          }
        }
      ).forEach(function (n) {
        screen.appendChild(n);
      });
    }

    /* ---- the toast ---- */
    if (S.toast) {
      var tt = ctx.alert('toast', S.toast.text);
      tt.classList.add('tc-toast');
      if (S.undo) {
        var u = btn('hw-toast-action', T.undo, 'tc-undo');
        u.addEventListener('click', undo);
        tt.appendChild(u);
      }
      screen.appendChild(tt);
    }

    /* ---- the keyboard ---- */
    var map = {
      'mod+n': function () {
        if (!S.sheet) newBooking(S.view === 'patients' ? S.psel : null);
      },
      'mod+/': function () {
        ctx.set({ keys: !S.keys, pop: null });
      },
      'mod+enter': function () {
        if (S.sheet) save();
      },
      'mod+f': function () {
        ctx.set({ view: 'patients', show: 'list', pop: null, sheet: null, keys: false });
        later('pt-search');
      }
    };
    // The arrows with ⌘ only where they do not move a caret in a field.
    if (S.view === 'cal' && !S.sheet && !S.keys) {
      map['mod+arrowleft'] = function () {
        step(rtl ? 1 : -1);
      };
      map['mod+arrowright'] = function () {
        step(rtl ? -1 : 1);
      };
      map['mod+t'] = goToday;
    }
    tk.onKeys(screen, map);
    screen.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (S.sheet || S.keys || S.pop != null || S.view !== 'cal') return;
      var c = e.key;
      if (c === 'ArrowLeft' || c === 'ArrowRight') {
        if (e.target.closest && e.target.closest('.tb-side, .app-seg, .tc-slot')) return;
        e.preventDefault();
        step((c === 'ArrowRight') !== rtl ? 1 : -1);
      } else if (c === 't' || c === 'T') {
        e.preventDefault();
        goToday();
      } else if (c === 'd' || c === 'D') {
        e.preventDefault();
        setMode('day');
      } else if (c === 'w' || c === 'W') {
        e.preventDefault();
        setMode('week');
      }
    });

    return tk.frame({ screen: screen, label: T.app, date: fill(T.date, { n: ctx.num(9) }) });
  }

  var CSS = [
    // Each doctor's color mark: the identity's first three chart colors.
    '.tc-c0 { --tc-c: var(--color-chart-1); }',
    '.tc-c1 { --tc-c: var(--color-chart-2); }',
    '.tc-c2 { --tc-c: var(--color-chart-3); }',
    '.tc-dot { flex: none; display: inline-block; inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--tc-c); }',
    // The sidebar's doctors (a filter) and its foot.
    '.tc-docf { min-block-size: 52px; }',
    '.tc-swatch { flex: none; inline-size: 14px; block-size: 14px; margin-inline: 6px; border-radius: 50%; background: var(--tc-c); box-shadow: 0 0 0 2px var(--tc-c); }',
    '.tc-docf[aria-pressed="false"] .tc-swatch { background: transparent; }',
    '.tc-docf-text { flex: 1; min-inline-size: 0; display: grid; line-height: 1.25; }',
    '.tc-docf-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 16px; }',
    '.tc-docf-field { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--color-muted-text); }',
    '.tc-docf[aria-pressed="false"] .tc-docf-name { color: var(--color-muted-text); }',
    '.tc-tick { flex: none; display: inline-grid; color: var(--color-accent-text); }',
    '.tc-tick .tb-glyph { inline-size: 18px; block-size: 18px; }',
    '.tc-docf[aria-pressed="false"] .tc-tick { visibility: hidden; }',
    '.tc-foot { display: grid; gap: 2px; padding-inline: 8px; font-size: 13px; color: var(--color-muted-text); }',
    '.tc-foot strong { font-size: 15px; color: var(--color-on-surface); }',
    // The bar above the calendar: the view switch, the doctors' key, the main key.
    '.tc-cal { display: flex; flex-direction: column; block-size: 100%; min-block-size: 0; }',
    '.tc-tools { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; padding: 2px 16px 10px; }',
    '.tc-tools .app-seg { flex: none; inline-size: 200px; margin: 0; }',
    '.tc-legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 0; padding: 0; list-style: none; font-size: 13px; color: var(--color-muted-text); }',
    '.tc-legend li { display: inline-flex; align-items: center; gap: 6px; }',
    '.tc-new { margin-inline-start: auto; }',
    '.tc-note { margin: 0 16px 10px; padding: 10px 14px; border-radius: var(--radius-md, 10px); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-background)); font-size: 14px; }',
    // The week grid: a sticky row of days, the hours at the side, a column per day.
    '.tc-gridwrap { position: relative; flex: 1; min-block-size: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; border-block-start: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.tc-head, .tc-canvas { display: grid; grid-template-columns: var(--tc-gut) repeat(5, minmax(0, 1fr)); }',
    '.tc-head { position: sticky; inset-block-start: 0; z-index: 3; background: var(--color-background); border-block-end: 1px solid color-mix(in srgb, var(--color-border) 70%, transparent); }',
    '.md-screen .tc-head { background: var(--md-s0, var(--color-background)); }',
    '.tc-dayhead { display: grid; justify-items: center; gap: 2px; min-inline-size: 0; padding: 6px 4px 8px; border: 0; background: transparent; color: var(--color-on-surface); }',
    '.tc-dayhead:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tc-dayhead-name { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--color-muted-text); }',
    '.tc-dayhead-num { display: grid; place-items: center; min-inline-size: 34px; block-size: 34px; padding-inline: 4px; border-radius: 17px; font: 600 19px/1 var(--font-numerals); }',
    '.tc-dayhead[aria-current] .tc-dayhead-name { color: var(--color-accent-text); font-weight: 600; }',
    '.tc-dayhead[aria-current] .tc-dayhead-num { background: var(--color-primary); color: var(--color-on-primary); }',
    '.tc-canvas { position: relative; block-size: calc(var(--tc-row) * 16); }',
    '.tc-gutter { position: relative; }',
    '.tc-hour { position: absolute; inset-inline: 0; padding: 3px 8px 0; text-align: end; font: 12px/1.2 var(--font-numerals); color: var(--color-muted-text); white-space: nowrap; }',
    '.tc-nowtag { position: absolute; inset-inline-end: 4px; z-index: 1; translate: 0 -50%; padding: 1px 5px; border-radius: 6px; background: var(--color-background); box-shadow: inset 0 0 0 1px var(--color-danger); color: var(--color-danger); font: 600 11px/1.3 var(--font-numerals); }',
    '.tc-col { position: relative; display: grid; grid-template-rows: repeat(16, var(--tc-row)); min-inline-size: 0; border-inline-start: 1px solid color-mix(in srgb, var(--color-border) 55%, transparent); }',
    '.tc-col--today { background: color-mix(in srgb, var(--color-primary) 5%, transparent); }',
    '.tc-slot { display: flex; align-items: flex-start; min-inline-size: 0; padding: 3px 6px; border: 0; border-block-start: 1px dashed color-mix(in srgb, var(--color-border) 45%, transparent); border-radius: 0; background: transparent; color: var(--color-accent-text); text-align: start; font: 12px/1.2 var(--font-numerals); }',
    '.tc-slot--hour { border-block-start-style: solid; border-block-start-color: color-mix(in srgb, var(--color-border) 75%, transparent); }',
    '.tc-slot--past { background: color-mix(in srgb, var(--color-on-surface) 3%, transparent); }',
    '.tc-slot-hint { visibility: hidden; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    'button.tc-slot:hover, button.tc-slot:focus-visible { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    'button.tc-slot:hover .tc-slot-hint, button.tc-slot:focus-visible .tc-slot-hint { visibility: visible; }',
    'button.tc-slot:focus-visible { outline: 2px solid var(--color-primary); outline-offset: -2px; }',
    // An appointment in the grid: its doctor's color as a tint and a mark, its status as an icon (and in its name).
    '.tc-appt { position: absolute; z-index: 2; display: flex; flex-direction: column; gap: 1px; overflow: hidden; padding: 3px 18px 3px 7px; border: 0; border-inline-start: 3px solid var(--tc-c); border-radius: calc(var(--radius-md, 10px) * 0.6); background: color-mix(in srgb, var(--tc-c) 20%, var(--color-background)); color: var(--color-on-surface); text-align: start; font-size: 12px; line-height: 1.25; box-shadow: 0 0 0 1px var(--color-background); }',
    '.tc-appt:hover { background: color-mix(in srgb, var(--tc-c) 30%, var(--color-background)); }',
    '.tc-appt[aria-expanded="true"] { outline: 2px solid var(--tc-c); outline-offset: 1px; }',
    '.tc-appt[data-s="booked"] { border-inline-start-style: dashed; background: color-mix(in srgb, var(--tc-c) 11%, var(--color-background)); }',
    '.tc-appt[data-s="done"] { background: color-mix(in srgb, var(--tc-c) 9%, var(--color-background)); }',
    '.tc-appt-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }',
    '.tc-appt-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-numerals); color: var(--color-muted-text); }',
    '.tc-appt-mark { position: absolute; inset-block-start: 3px; inset-inline-end: 3px; display: inline-grid; color: var(--color-on-surface); }',
    '.tc-appt-mark .tb-glyph { inline-size: 13px; block-size: 13px; }',
    '.tc-now { position: absolute; z-index: 2; inset-inline: 0; block-size: 2px; margin-block-start: -1px; background: var(--color-danger); pointer-events: none; }',
    '.tc-now::before { content: ""; position: absolute; inset-inline-start: -5px; inset-block-start: -4px; inline-size: 10px; block-size: 10px; border-radius: 50%; background: var(--color-danger); }',
    // The popover beside an appointment.
    '.tc-pop { inline-size: 300px; }',
    '.tc-popc { display: grid; gap: 12px; padding: 6px 16px 6px; }',
    '.tc-pop-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }',
    '.tc-pop-who { min-inline-size: 0; }',
    '.tc-pop-name { font: 700 18px/1.3 var(--font-heading); }',
    '.tc-pop-file { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.tc-menu { display: grid; gap: 2px; margin: 0 -8px; padding: 6px 0 0; list-style: none; border-block-start: 1px solid color-mix(in srgb, var(--color-border) 55%, transparent); }',
    '.tc-mi { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 44px; padding: 8px 10px; border: 0; border-radius: var(--radius-md, 10px); background: transparent; color: var(--color-on-surface); text-align: start; font-size: 15px; }',
    '.tc-mi:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tc-mi .tb-glyph { color: var(--color-accent-text); }',
    '.tc-mi--danger, .tc-mi--danger .tb-glyph { color: var(--color-danger); }',
    // Facts (a definition list), the status chip, the steps.
    '.tc-facts { display: grid; gap: 8px; margin: 0; font-size: 14px; }',
    '.tc-fact { display: grid; grid-template-columns: minmax(84px, 30%) minmax(0, 1fr); gap: 12px; align-items: baseline; }',
    '.tc-fact dt { color: var(--color-muted-text); }',
    '.tc-fact dd { margin: 0; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tc-card .tc-facts { gap: 12px; font-size: 16px; padding-block: 4px; }',
    '.tc-docline { display: inline-flex; align-items: baseline; gap: 8px; }',
    '.tc-docline .tc-dot { translate: 0 -1px; }',
    '.tc-chip { --tc-s: var(--color-muted-text); flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 1px 9px 1px 6px; border-radius: 999px; background: color-mix(in srgb, var(--tc-s) 14%, var(--color-background)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tc-s) 45%, transparent); color: var(--color-on-surface); font: 600 12px/20px var(--font-body); white-space: nowrap; }',
    '.tc-chip .tb-glyph { inline-size: 14px; block-size: 14px; color: var(--tc-s); }',
    '.tc-chip[data-s="confirmed"] { --tc-s: var(--color-info); }',
    '.tc-chip[data-s="arrived"] { --tc-s: var(--color-warning); }',
    '.tc-chip[data-s="done"] { --tc-s: var(--color-success); }',
    '.tc-chip[data-s="cancelled"] { --tc-s: var(--color-danger); }',
    '.tb-row[aria-current] .tc-chip { background: color-mix(in srgb, var(--color-on-primary) 16%, transparent); box-shadow: inset 0 0 0 1px currentColor; color: inherit; }',
    '.tb-row[aria-current] .tc-chip .tb-glyph { color: inherit; }',
    '.tc-track { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }',
    '.tc-step { flex: 1; min-inline-size: 0; display: grid; justify-items: start; gap: 6px; padding-block-start: 8px; border-block-start: 3px solid color-mix(in srgb, var(--color-border) 70%, transparent); font-size: 13px; color: var(--color-muted-text); }',
    '.tc-step--on { border-block-start-color: var(--color-primary); color: var(--color-on-surface); }',
    '.tc-step[aria-current] { font-weight: 700; }',
    '.tc-step-mark { display: inline-grid; place-items: center; inline-size: 20px; block-size: 20px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--color-border) 90%, transparent); }',
    '.tc-step--on .tc-step-mark { background: var(--color-primary); box-shadow: none; color: var(--color-on-primary); }',
    '.tc-step-mark .tb-glyph { inline-size: 14px; block-size: 14px; }',
    '.tc-step-label { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    // The day's list: the time at the start of each row, in its doctor's color.
    '.tc-time { display: grid; gap: 1px; min-inline-size: 66px; padding-inline-start: 9px; border-inline-start: 3px solid var(--tc-c); text-align: start; font: 600 14px/1.25 var(--font-numerals); }',
    '.tc-time-dur { font-weight: 400; font-size: 12px; color: var(--color-muted-text); }',
    '.tb-row[aria-current] .tc-time-dur { color: inherit; }',
    '.tc-row--cancelled .tb-row-title { text-decoration: line-through; color: var(--color-muted-text); }',
    '.tb-row[aria-current].tc-row--cancelled .tb-row-title { color: inherit; }',
    '.tc-nowrow { display: flex; align-items: center; gap: 8px; margin-block: 2px; padding-inline: 12px; }',
    '.tc-nowrow::after { content: ""; flex: 1; block-size: 2px; background: var(--color-danger); }',
    '.tc-nowrow-tag { color: var(--color-danger); font: 600 12px var(--font-numerals); }',
    '.tc-empty, .tc-pick { display: grid; place-content: center; gap: 6px; padding: 40px 24px; text-align: center; color: var(--color-muted-text); }',
    '.tc-pick { min-block-size: 100%; font-size: 18px; }',
    '.tc-empty-title { font-weight: 600; color: var(--color-on-surface); }',
    '.tc-empty-hint, .tc-muted { font-size: 14px; color: var(--color-muted-text); }',
    // The open appointment, and the patient's file.
    '.tc-card { display: grid; gap: 18px; max-inline-size: 680px; margin-inline: auto; padding: 8px 32px 44px; }',
    '.tc-who { display: flex; align-items: center; gap: 14px; padding-block-end: 16px; border-block-end: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.tc-who-text { flex: 1; min-inline-size: 0; }',
    '.tc-who-name { font: 700 24px/1.3 var(--font-heading); }',
    '.tc-who-sub { font: 14px var(--font-numerals); color: var(--color-muted-text); }',
    '.tc-avatar { flex: none; display: grid; place-items: center; inline-size: 52px; block-size: 52px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); color: var(--color-accent-text); font-weight: 700; }',
    '.tc-avatar--sm { inline-size: 36px; block-size: 36px; font-size: 14px; }',
    '.tb-row[aria-current] .tc-avatar { background: color-mix(in srgb, var(--color-on-primary) 20%, transparent); color: inherit; }',
    '.tc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }',
    '.tc-sec { block-size: 44px; border: 1px solid var(--color-border); font-size: 15px; }',
    '.tc-book { justify-self: start; }',
    '.tc-sec-title { margin-block: 6px -8px; font: 600 15px/1.3 var(--font-heading); color: var(--color-muted-text); }',
    '.tc-uprows { padding: 0; }',
    '.tc-visits { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.tc-visit { display: grid; grid-template-columns: minmax(110px, 30%) minmax(0, 1fr); gap: 12px; padding-block: 10px; border-block-end: 1px solid color-mix(in srgb, var(--color-border) 45%, transparent); font-size: 15px; }',
    '.tc-visit-date { font-family: var(--font-numerals); color: var(--color-muted-text); }',
    '.tc-visit-what { display: inline-flex; align-items: baseline; gap: 8px; min-inline-size: 0; }',
    '.tc-search { padding: 0 14px 8px; }',
    '.tc-search > * { margin: 0; }',
    // The week as a list (a narrow window).
    '.tc-agenda { display: none; flex: 1; min-block-size: 0; overflow-y: auto; padding-block-end: 16px; border-block-start: 1px solid color-mix(in srgb, var(--color-border) 60%, transparent); }',
    '.tc-agday-title { display: flex; align-items: center; gap: 8px; padding: 14px 22px 4px; font: 600 15px/1.3 var(--font-heading); }',
    '.tc-agday-today { padding: 0 8px; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary); font-size: 12px; line-height: 20px; }',
    '.tc-agday-none { padding: 4px 22px 8px; font-size: 14px; color: var(--color-muted-text); }',
    // The booking sheet.
    '.tc-form { display: grid; gap: 18px; }',
    '.tc-group { display: grid; gap: 8px; min-inline-size: 0; }',
    '.tc-label { font-size: 14px; font-weight: 600; }',
    '.tc-form .app-chips, .tc-form .app-seg { margin: 0; }',
    '.tc-picked { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: var(--radius-md, 10px); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }',
    '.tc-picked-text { flex: 1; min-inline-size: 0; display: grid; font-size: 14px; }',
    '.tc-picked-text span { font-family: var(--font-numerals); color: var(--color-muted-text); }',
    '.tc-suggest { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }',
    '.tc-sug { display: flex; align-items: center; gap: 10px; inline-size: 100%; min-block-size: 44px; padding: 6px 10px; border: 0; border-radius: var(--radius-md, 10px); background: transparent; color: var(--color-on-surface); text-align: start; font-size: 15px; }',
    '.tc-sug:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tc-sug-name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tc-sug-file { font: 13px var(--font-numerals); color: var(--color-muted-text); }',
    '.tc-hint { font-size: 13px; color: var(--color-muted-text); }',
    '.tc-slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 6px; }',
    '.tc-slotk { display: grid; place-content: center; gap: 1px; min-inline-size: 0; min-block-size: 44px; padding: 4px; border: 1px solid var(--color-border); border-radius: var(--radius-md, 10px); background: var(--color-background); color: var(--color-on-surface); font: 500 14px/1.2 var(--font-numerals); }',
    '.tc-slotk:hover:not(:disabled) { border-color: var(--color-primary); }',
    '.tc-slotk[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }',
    '.tc-slotk:disabled { border-style: dashed; background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); color: var(--color-muted-text); cursor: default; }',
    '.tc-slotk-why { font: 11px/1.2 var(--font-body); }',
    '.tc-error { font-size: 14px; color: var(--color-danger); }',
    '.tc-clash { padding: 8px 12px; border-radius: var(--radius-md, 10px); background: color-mix(in srgb, var(--color-danger) 10%, var(--color-background)); color: var(--color-on-surface); box-shadow: inset 3px 0 0 var(--color-danger); }',
    '.scene[dir="rtl"] .tc-clash { box-shadow: inset -3px 0 0 var(--color-danger); }',
    '.tc-form textarea { resize: vertical; }',
    // The toast.
    '.tc-toast { position: absolute; z-index: 80; inset-block-end: calc(var(--dv-bottom) + 20px); inset-inline-start: 50%; translate: -50% 0; display: flex; align-items: center; gap: 14px; max-inline-size: calc(100% - 32px); }',
    '.scene[dir="rtl"] .tc-toast { translate: 50% 0; }',
    // A middle-sized window: tighter columns. A narrow one: the week as a list, the main key on its own line.
    '@container dv-screen (max-width: 1000px) { .tc-legend { display: none; } }',
    '@container dv-screen (max-width: 640px) { .tc-gridwrap { display: none; } .tc-agenda { display: block; } .tc-tools { gap: 8px; } .tc-tools .app-seg { inline-size: auto; flex: 1; } .tc-new { margin-inline-start: 0; } .tc-card { padding-inline: 18px; } .tc-who-name { font-size: 20px; } .tc-fact, .tc-visit { grid-template-columns: minmax(0, 1fr); gap: 2px; } .tb-bar [data-k="cal-keys"] { display: none; } }'
  ].join('\n');

  H.scenes['tablet-clinic'] = {
    css: CSS, // the tablet kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'tablet'
  };
})(typeof self !== 'undefined' ? self : this);

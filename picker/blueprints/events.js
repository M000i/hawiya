/*
 * Events and tickets (catalog plan, phase 2, 2026-12-07): a website for an event (a conference, a festival, a show)
 * with its programme, its speakers and the tickets it sells. Its users, screens, features, data, navigation and
 * ready texts; js/core/blueprints.js holds its name and project types and loads this file when it is chosen.
 * The conference example (scenes/event.js) draws the event page, the agenda, the speakers, the tickets, the checkout
 * and the tickets once booked. Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'events',
    summary: both(
      'موقع لفعالية (مؤتمر أو معرض أو عرض) يعرض برنامجها ومتحدثيها ويبيع تذاكرها، ويُدخل الحضور من البوابة برمز التذكرة، ويديرها المنظّم من لوحة خاصة.',
      'A website for an event (a conference, an exhibition or a show) that shows its programme and speakers, sells its tickets, lets attendees in at the gate by the ticket’s code, and is run by the organizer from a dashboard of its own.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يتصفّح البرنامج والمتحدثين والتذاكر، ويحجز دون حساب.',
          'Browses the programme, the speakers and the tickets, and books without an account.'
        )
      ],
      [
        'attendee',
        both('حامل تذكرة', 'Ticket holder'),
        both(
          'يجد تذاكره ورموز دخولها وجدوله، وينقل التذكرة أو يستردها في المدة المسموحة.',
          'Finds their tickets, their entry codes and their agenda, and transfers or refunds a ticket within the allowed time.'
        )
      ],
      [
        'gateStaff',
        both('موظف البوابة', 'Gate staff'),
        both(
          'يمسح رمز التذكرة عند الدخول فقط، ولا يرى المبيعات ولا بيانات الدفع.',
          'Only scans the ticket’s code at the entrance; sees neither the sales nor payment details.'
        )
      ],
      [
        'organizer',
        both('منظّم', 'Organizer'),
        both(
          'يدير الفعالية والبرنامج والمتحدثين وفئات التذاكر والحجوزات ورموز الخصم.',
          'Manages the event, the programme, the speakers, the ticket tiers, the bookings and the promo codes.'
        )
      ]
    ],
    screens: [
      screen('eventPage', {
        required: true,
        preview: 'event',
        name: both('صفحة الفعالية', 'Event page'),
        purpose: both(
          'تعرّف بالفعالية في نظرة: ما هي، ومتى، وأين، وكيف يحجز الزائر تذكرته.',
          'Introduces the event at a glance: what it is, when, where, and how the visitor gets a ticket.'
        ),
        sections: both(
          [
            'الرأس: الشعار، روابط الأقسام (المتحدثون، البرنامج، التذاكر، المكان، الأسئلة)، التاريخ، «احجز تذكرتك»',
            'الواجهة: العنوان، التاريخ بتقويم الهوية، المدينة والقاعة، عدّاد تنازلي، «احجز تذكرتك» و«أضف إلى التقويم»',
            'أرقام الفعالية: المتحدثون، الجلسات، الحضور، المسارات',
            'الشركاء والرعاة',
            'المكان: العنوان، خريطة، «افتح في الخرائط»، وكيف تصل (المترو، السيارة، المطار)',
            'أسئلة شائعة تفتح وتُغلق',
            'التذييل: الروابط، التواصل، الشروط وسياسة الاسترداد'
          ],
          [
            'Header: logo, section links (speakers, agenda, tickets, venue, FAQ), the date, «Get tickets»',
            'Hero: title, the date in the identity’s calendar, city and hall, a countdown, «Get tickets» and «Add to calendar»',
            'The event in numbers: speakers, sessions, attendees, tracks',
            'Partners and sponsors',
            'Venue: address, a map, «Open in maps», and how to get there (metro, car, airport)',
            'Questions that open and close',
            'Footer: links, contact, terms and the refund policy'
          ]
        ),
        states: both(
          [
            ['قبل الفعالية', 'العدّاد يعدّ الأيام والساعات والدقائق.'],
            ['أثناء الفعالية', 'يحلّ محل العدّاد سطر «الفعالية جارية الآن» مع رابط البث إن وُجد.'],
            ['انتهت', 'يختفي العدّاد وزر الحجز، ويظهر «انتهت الفعالية» مع التسجيلات أو موعد النسخة القادمة.']
          ],
          [
            ['Before', 'The countdown counts the days, hours and minutes.'],
            [
              'During',
              'A «The event is on now» line takes the countdown’s place, with the stream link if there is one.'
            ],
            [
              'Over',
              'The countdown and the booking key go; «The event is over» shows, with the recordings or the next edition’s date.'
            ]
          ]
        ),
        acceptance: both(
          [
            'كل رابط في الرأس يمرّر الصفحة إلى قسمه ويعلّم القسم الظاهر، وعلى جوال بعرض 375 تُطوى الروابط في قائمة.',
            'التاريخ والوقت يُكتبان بتوقيت مكان الفعالية (الرياض +3) مهما كان توقيت جهاز الزائر.'
          ],
          [
            'Every header link scrolls to its section and marks the section on screen; on a 375 px phone the links fold into a menu.',
            'The date and time are written in the venue’s time zone (Riyadh, UTC+3) whatever the visitor’s device says.'
          ]
        )
      }),
      screen('agenda', {
        required: true,
        preview: 'event',
        name: both('البرنامج', 'Agenda'),
        purpose: both(
          'يعرف فيه الزائر ما يجري في كل يوم وكل قاعة، ويبني جدوله من الجلسات التي تهمه.',
          'Where the visitor sees what happens each day in each room, and builds their own agenda from the sessions they want.'
        ),
        sections: both(
          [
            'تبويبات الأيام، وتبويب «جدولي» بعدد الجلسات المختارة',
            'تصفية المسار (الكل، التصميم، الهندسة…)',
            'الجلسات على خط زمني: الوقت، المدة، القاعة، النوع (كلمة، محاضرة، ورشة، حوار)، المسار، المتحدث',
            'ملخص الجلسة يفتح تحت عنوانها',
            'نجمة لكل جلسة تضيفها إلى «جدولي» أو تزيلها',
            'الاستراحات وأوقات الصلاة على الخط الزمني نفسه'
          ],
          [
            'Day tabs, and a «My agenda» tab with the count of chosen sessions',
            'A track filter (all, design, engineering…)',
            'Sessions on a timeline: time, length, room, kind (keynote, talk, workshop, panel), track, speaker',
            'A session’s abstract opens under its title',
            'A star on each session that adds it to «My agenda» or takes it out',
            'Breaks and prayer times on the same timeline'
          ]
        ),
        states: both(
          [
            ['جدولي فارغ', 'رسالة الفراغ تشرح النجمة مع «تصفّح اليوم الأول».'],
            ['تعارض', 'جلستان مختارتان في الوقت نفسه تحمل كل منهما تنبيه «تتعارض مع جلسة أخرى»، نصًا لا لونًا فقط.'],
            ['لا جلسات', 'تصفية مسار بلا جلسات في هذا اليوم تعرض رسالة مع «كل المسارات».']
          ],
          [
            ['My agenda empty', 'The empty message explains the star, with «Browse day one».'],
            [
              'Clash',
              'Two chosen sessions at the same time each carry a «Clashes with another session» warning, in words, not color alone.'
            ],
            ['No sessions', 'A track with no sessions that day shows a message with «All tracks».']
          ]
        ),
        acceptance: both(
          [
            'تبويبات الأيام تعمل بالأسهم، والنجمة تُعلن حالتها لقارئ الشاشة («أضف إلى جدولي» / «أزل من جدولي»).',
            'الجلسات المختارة تبقى بعد إعادة تحميل الصفحة، وتنتقل إلى حساب الزائر حين يدخل.'
          ],
          [
            'The day tabs work with the arrow keys, and the star tells a screen reader its state («Add to my agenda» / «Remove from my agenda»).',
            'Chosen sessions survive a page reload, and move to the visitor’s account when they sign in.'
          ]
        )
      }),
      screen('speakers', {
        preview: 'event',
        name: both('المتحدثون وصفحة المتحدث', 'Speakers and a speaker’s profile'),
        purpose: both(
          'يعرف الزائر من سيتحدث، ولماذا يستحق الحضور، ومتى جلسته.',
          'Shows the visitor who is speaking, why they are worth hearing, and when their session is.'
        ),
        sections: both(
          [
            'تصفية المسار',
            'بطاقات المتحدثين: الصورة، الاسم، المسمى والجهة، المسار',
            'ملف المتحدث في نافذة: النبذة، جلساته في البرنامج بوقتها وقاعتها، حسابات التواصل',
            'التنقل إلى المتحدث السابق والتالي داخل النافذة'
          ],
          [
            'A track filter',
            'Speaker cards: photo, name, title and organization, track',
            'The speaker’s profile in a dialog: bio, their sessions in the agenda with time and room, social accounts',
            'Previous and next speaker inside the dialog'
          ]
        ),
        states: both(
          [
            ['بلا صورة', 'الحرف الأول من الاسم على لون من الهوية بالمقاس نفسه.'],
            ['يُعلن لاحقًا', 'بطاقة «متحدثون جدد قريبًا» حين لم تكتمل القائمة.']
          ],
          [
            ['No photo', 'The name’s first letter on a color from the identity, at the same size.'],
            ['To be announced', 'A «More speakers soon» card while the list is not complete.']
          ]
        ),
        acceptance: both(
          [
            'نافذة المتحدث تُغلق بـEsc وبالنقر خارجها، ويعود التركيز إلى البطاقة التي فتحتها.',
            'الضغط على جلسة في ملف المتحدث يفتحها في البرنامج في يومها الصحيح.'
          ],
          [
            'The speaker dialog closes with Esc and with a click outside, and the focus returns to the card that opened it.',
            'Pressing a session in a speaker’s profile opens it in the agenda on its right day.'
          ]
        )
      }),
      screen('tickets', {
        required: true,
        preview: 'event',
        name: both('التذاكر', 'Tickets'),
        purpose: both(
          'يختار الزائر فئة التذكرة وعددها بثقة: ماذا تشمل، وكم سعرها، وهل بقي منها.',
          'The visitor picks a ticket tier and how many with confidence: what it includes, what it costs, and whether any are left.'
        ),
        sections: both(
          [
            'بطاقة لكل فئة: الاسم، لمن هي، ما تشمله، السعر بالريال شاملًا الضريبة',
            'شارات «حجز مبكر» بالسعر قبله مشطوبًا، و«الأكثر طلبًا»، و«نفدت»',
            'عدّاد الكمية لكل فئة بحدّ أعلى',
            '«انضم إلى قائمة الانتظار» للفئة النافدة',
            'شريط الطلب: التذاكر المختارة، الإجمالي، «أكمل الحجز»'
          ],
          [
            'A card for each tier: name, who it is for, what it includes, the price in riyals with VAT included',
            '«Early bird» badges with the earlier price struck through, «Most popular», and «Sold out»',
            'A quantity stepper on each tier, with a maximum',
            '«Join the waiting list» on a sold-out tier',
            'The order bar: chosen tickets, total, «Complete booking»'
          ]
        ),
        states: both(
          [
            ['لم يُختر شيء', '«أكمل الحجز» معطّل وسطر «لم تختر تذاكر بعد».'],
            ['نفدت الفئة', 'العدّاد مخفي و«انضم إلى قائمة الانتظار» مكانه.'],
            ['الحد الأعلى', 'زر الزيادة معطّل وسطر «الحد الأعلى {n} تذاكر لكل فئة».']
          ],
          [
            ['Nothing chosen', '«Complete booking» is disabled, with «You have not picked tickets yet».'],
            ['Sold out', 'The stepper is hidden and «Join the waiting list» takes its place.'],
            ['At the maximum', 'The plus key is disabled, with «At most {n} tickets per tier».']
          ]
        ),
        acceptance: both(
          [
            'تغيير الكمية يحدّث الإجمالي في شريط الطلب فورًا، والإجمالي يساوي مجموع (السعر × العدد).',
            'سعر الحجز المبكر ينتهي في موعده المحدد بتوقيت الرياض، ولا يُباع بعده.'
          ],
          [
            'Changing a quantity updates the total in the order bar at once, and the total equals the sum of (price × count).',
            'The early-bird price ends at its set time, Riyadh time, and is not sold after it.'
          ]
        )
      }),
      screen('checkout', {
        required: true,
        preview: 'event',
        name: both('إتمام الحجز والدفع', 'Booking and payment'),
        purpose: both(
          'يأخذ بيانات حامل كل تذكرة والدفع بأقل حقول، دون أن يُخصم المبلغ مرتين.',
          'Takes each ticket holder’s details and the payment with the fewest fields, without charging twice.'
        ),
        sections: both(
          [
            'ملخص الطلب: الفئات والعدد',
            'لكل تذكرة: الاسم الكامل والبريد',
            'جوال المشتري 05xxxxxxxx لإرسال التذاكر برسالة',
            'رمز الخصم مع «طبّق» و«إزالة الرمز»',
            'طريقة الدفع: مدى، Apple Pay، STC Pay، بطاقة ائتمانية',
            'المجموع، الخصم، ضريبة القيمة المضافة 15% مشمولة، الإجمالي',
            '«ادفع {المبلغ}» وسطر الدفع الآمن'
          ],
          [
            'Order summary: tiers and counts',
            'For each ticket: full name and email',
            'The buyer’s mobile, 05xxxxxxxx, to send the tickets by text',
            'A promo code with «Apply» and «Remove code»',
            'Payment: mada, Apple Pay, STC Pay, credit card',
            'Subtotal, discount, 15% VAT included, total',
            '«Pay {amount}» and a secure payment line'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل وينتقل التركيز إلى أول خطأ.'],
            ['جارٍ الدفع', 'الزر مشغول بنص «جارٍ تأكيد الدفع…»، والنافذة لا تُغلق، ولا يُرسل الطلب مرتين.'],
            ['رُفض الدفع', 'رسالة واضحة، والبيانات باقية لإعادة المحاولة، والتذاكر محجوزة لك 10 دقائق.']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            [
              'Paying',
              'The key is busy with «Confirming payment…», the dialog cannot be closed, and the order is never sent twice.'
            ],
            [
              'Payment declined',
              'A clear message; what was typed stays for another try, and the tickets are held for 10 minutes.'
            ]
          ]
        ),
        acceptance: both(
          [
            'الضغط مرتين على «ادفع» ينشئ طلبًا واحدًا ودفعة واحدة.',
            'رمز الخصم يُطبّق مرة واحدة في الطلب، ويتحدّث الإجمالي والضريبة فور تطبيقه أو إزالته.'
          ],
          [
            'Pressing «Pay» twice makes one order and one payment.',
            'A promo code applies once per order, and the total and the VAT update as soon as it is applied or removed.'
          ]
        )
      }),
      screen('ticket', {
        required: true,
        preview: 'event',
        name: both('التذاكر بعد الحجز', 'Tickets once booked'),
        purpose: both(
          'يطمئن المشتري أن حجزه تم، ويعطي كل حامل تذكرته ورمز دخولها وفاتورتها.',
          'Reassures the buyer the booking went through, and gives each holder their ticket, its entry code and the invoice.'
        ),
        sections: both(
          [
            '«تم حجزك!» مع البريد الذي أُرسلت إليه التذاكر',
            'بطاقة لكل تذكرة: اسم الحامل، الفئة، التاريخ، البوابة، رقم التذكرة، رمز QR للدخول',
            'التنقل بين التذاكر حين تكون أكثر من واحدة',
            '«أضف إلى المحفظة» (Apple Wallet أو Google Wallet)',
            'الفاتورة الضريبية المبسطة برمز QR'
          ],
          [
            '«You are booked!» with the email the tickets went to',
            'A card per ticket: holder’s name, tier, date, gate, ticket number, an entry QR code',
            'Moving between tickets when there is more than one',
            '«Add to wallet» (Apple Wallet or Google Wallet)',
            'The simplified tax invoice with its QR code'
          ]
        ),
        states: both(
          [
            ['أُضيفت للمحفظة', 'رسالة قصيرة «أضفنا التذكرة إلى محفظتك».'],
            ['لم يصل البريد', 'رابط «أعد إرسال التذاكر» بعد دقيقة، والتذاكر تبقى في «تذاكري».']
          ],
          [
            ['Added to wallet', 'A short «Your ticket is in your wallet» message.'],
            ['Email not received', 'A «Send the tickets again» link after a minute; the tickets stay in «My tickets».']
          ]
        ),
        acceptance: both(
          [
            'لكل تذكرة رمز دخول فريد، ورمز التذكرة لا يكشف اسم الحامل ولا بريده.',
            'الفاتورة تذكر الرقم الضريبي للمنظّم وضريبة 15% ورمز QR المطلوب للفاتورة المبسطة.'
          ],
          [
            'Each ticket has a unique entry code, and the code reveals neither the holder’s name nor email.',
            'The invoice names the organizer’s VAT number, the 15% VAT and the QR code a simplified invoice needs.'
          ]
        )
      }),
      screen('myTickets', {
        name: both('تذاكري', 'My tickets'),
        purpose: both(
          'يجد فيها حامل التذكرة تذاكره وجدوله في يوم الفعالية دون البحث في بريده.',
          'Where the ticket holder finds their tickets and agenda on the day without searching their email.'
        ),
        sections: both(
          [
            'التذاكر القادمة والسابقة: الفعالية، التاريخ، الفئة، الحالة',
            'رمز الدخول بحجم كبير وسطوع الشاشة مرتفع',
            '«جدولي» من البرنامج',
            '«انقل التذكرة» إلى اسم وبريد آخر',
            '«استرد المبلغ» حتى الموعد المسموح، والفواتير'
          ],
          [
            'Upcoming and past tickets: event, date, tier, status',
            'The entry code shown large, at high screen brightness',
            '«My agenda» from the programme',
            '«Transfer ticket» to another name and email',
            '«Refund» until the allowed date, and the invoices'
          ]
        ),
        states: both(
          [
            ['لا تذاكر', 'رسالة الفراغ مع «تصفّح الفعاليات» أو «احجز تذكرتك».'],
            ['نُقلت', 'التذكرة المنقولة تظهر «نُقلت إلى {name}» ورمزها القديم لا يعمل.'],
            ['استُخدمت', 'التذكرة التي دخل بها صاحبها تظهر «استُخدمت {time}».']
          ],
          [
            ['No tickets', 'The empty message with «Browse events» or «Get tickets».'],
            ['Transferred', 'A transferred ticket shows «Transferred to {name}», and its old code no longer works.'],
            ['Used', 'A ticket already used to enter shows «Used at {time}».']
          ]
        ),
        acceptance: both(
          [
            'رمز الدخول يظهر دون اتصال بعد فتحه مرة واحدة.',
            'نقل التذكرة يُلغي رمزها القديم فورًا ويُرسل رمزًا جديدًا إلى البريد الجديد.'
          ],
          [
            'The entry code shows offline once it has been opened once.',
            'Transferring a ticket cancels its old code at once and sends a new one to the new email.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل حامل التذكرة إلى تذاكره وجدوله، ويدخل المنظّم وموظف البوابة كلٌّ إلى ما يخصه.',
          'The ticket holder reaches their tickets and agenda; the organizer and the gate staff each reach what is theirs.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط)',
            'إنشاء حساب بالبريد الذي حُجزت به التذاكر',
            'نسيت كلمة المرور',
            'الدخول بـ Google أو Apple إن اختيرت'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or a link)',
            'Sign up with the email the tickets were booked with',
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
            'من يدخل ببريد حجز به تذاكر يجدها في «تذاكري» دون خطوة أخرى.',
            'بعد الدخول يعود المستخدم إلى الصفحة التي كان فيها، وجدوله كما هو.'
          ],
          [
            'Signing in with an email that booked tickets shows them in «My tickets» with no extra step.',
            'After signing in the user returns to the page they were on, with their agenda as it was.'
          ]
        )
      }),
      screen('checkIn', {
        name: both('الدخول من البوابة', 'Gate check-in'),
        purpose: both(
          'يُدخل موظف البوابة الحضور بمسح رمز التذكرة في ثانية، ويمنع دخول التذكرة الواحدة مرتين.',
          'Gate staff let attendees in by scanning the ticket’s code in a second, and stop one ticket from entering twice.'
        ),
        sections: both(
          [
            'الكاميرا لمسح رمز QR',
            'البحث بالاسم أو رقم التذكرة حين لا يُقرأ الرمز',
            'النتيجة بملء الشاشة: مقبول، مستخدم من قبل، غير صالح، بوابة أخرى',
            'عدّاد من دخل من أصل المسجلين'
          ],
          [
            'The camera, to scan the QR code',
            'Search by name or ticket number when the code will not read',
            'A full-screen result: accepted, already used, not valid, another gate',
            'A count of who has entered out of all registered'
          ]
        ),
        states: both(
          [
            ['مقبول', 'شاشة بلون النجاح مع اسم الحامل وفئته وكلمة «مقبول».'],
            ['مستخدم', 'شاشة بلون الخطأ مع وقت الدخول الأول والبوابة.'],
            ['دون اتصال', 'المسح يستمر من قائمة محفوظة على الجهاز، ويُرفع ما مُسح حين يعود الاتصال.']
          ],
          [
            ['Accepted', 'A screen in the success color with the holder’s name, tier and the word «Accepted».'],
            ['Used', 'A screen in the error color with the first entry’s time and gate.'],
            [
              'Offline',
              'Scanning goes on from a list kept on the device, and the scans are sent when the connection is back.'
            ]
          ]
        ),
        acceptance: both(
          [
            'التذكرة نفسها لا تُقبل مرتين، حتى لو مُسحت في بوابتين في الثانية نفسها.',
            'كل نتيجة لها كلمة واضحة وصوت أو اهتزاز، لا لون وحده.'
          ],
          [
            'The same ticket is never accepted twice, even when scanned at two gates in the same second.',
            'Each result has a clear word and a sound or vibration, never color alone.'
          ]
        )
      }),
      screen('admin', {
        name: both('لوحة المنظّم', 'Organizer dashboard'),
        purpose: both(
          'يدير المنظّم الفعالية ومبيعاتها من مكان واحد، بعيدًا عن صفحات الزوار.',
          'The organizer runs the event and its sales from one place, apart from the visitors’ pages.'
        ),
        sections: both(
          [
            'أرقام اليوم: التذاكر المباعة لكل فئة، المتبقي، الإيراد، من دخل',
            'الحجوزات: بحث بالاسم أو الرقم، إعادة إرسال التذاكر، الاسترداد',
            'فئات التذاكر: السعر، العدد، موعد انتهاء الحجز المبكر، إيقاف البيع',
            'البرنامج والمتحدثون: إضافة وتعديل ونقل الجلسات بين القاعات',
            'قائمة الانتظار ورموز الخصم إن كانتا مفعّلتين',
            'تصدير قائمة الحضور'
          ],
          [
            'Today’s numbers: tickets sold per tier, left, revenue, checked in',
            'Bookings: search by name or number, resend tickets, refund',
            'Ticket tiers: price, quantity, early-bird end, stop sales',
            'Agenda and speakers: add, edit, move sessions between rooms',
            'The waiting list and promo codes, when those features are on',
            'Export the attendee list'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس منظّمًا لا يرى اللوحة ولا رابطها، وموظف البوابة يرى شاشة المسح فقط.'],
            ['حفظ', 'رسالة نجاح قصيرة، وخطأ عند الحقل إن فشل.']
          ],
          [
            [
              'No access',
              'Anyone who is not an organizer sees neither the dashboard nor its link; gate staff see only the scanner.'
            ],
            ['Saving', 'A short success message, or an error at the field.']
          ]
        ),
        acceptance: both(
          [
            'تغيير وقت جلسة أو قاعتها يظهر في البرنامج وفي «جدولي» لمن اختارها.',
            'لا يمكن خفض عدد تذاكر فئة إلى أقل مما بيع منها.'
          ],
          [
            'Changing a session’s time or room shows in the agenda and in «My agenda» for those who chose it.',
            'A tier’s quantity cannot be lowered below what has been sold.'
          ]
        )
      })
    ],
    features: [
      [
        'myAgenda',
        true,
        both('جدولي', 'My agenda'),
        both(
          'نجمة على كل جلسة تبني جدولًا شخصيًا مرتبًا بالوقت، وتنبيه حين تتعارض جلستان.',
          'A star on each session builds a personal agenda in time order, with a warning when two sessions clash.'
        )
      ],
      [
        'addToCalendar',
        true,
        both('أضف إلى التقويم', 'Add to calendar'),
        both(
          'قائمة صغيرة: Google وApple وOutlook، بالتاريخ والوقت والمكان الصحيح.',
          'A small menu: Google, Apple and Outlook, with the right date, time and place.'
        )
      ],
      [
        'earlyBird',
        true,
        both('سعر الحجز المبكر', 'Early-bird price'),
        both(
          'سعر أقل حتى موعد محدد، والسعر العادي مشطوب بجانبه.',
          'A lower price until a set time, with the regular price struck through beside it.'
        )
      ],
      [
        'waitlist',
        true,
        both('قائمة الانتظار', 'Waiting list'),
        both(
          'للفئة النافدة: يسجّل الزائر بريده، ويُراسَل بالترتيب حين تتوفر تذاكر.',
          'For a sold-out tier: the visitor leaves an email and is told in order when tickets come back.'
        )
      ],
      [
        'promoCode',
        true,
        both('رمز الخصم', 'Promo code'),
        both(
          'رمز واحد في كل طلب، بنسبة أو مبلغ، وخطأ واضح للرمز المنتهي أو الخاطئ.',
          'One code per order, a percent or an amount, and a clear error for an expired or wrong code.'
        )
      ],
      [
        'wallet',
        true,
        both('التذكرة في المحفظة', 'Ticket in the wallet'),
        both(
          'تذكرة لـ Apple Wallet وGoogle Wallet برمز الدخول نفسه، تتحدّث إن تغيّر الموعد.',
          'A pass for Apple Wallet and Google Wallet with the same entry code, updated if the time changes.'
        )
      ],
      [
        'vat',
        true,
        both('ضريبة القيمة المضافة 15%', '15% VAT'),
        both(
          'الأسعار شاملة الضريبة، وسطر الضريبة في الدفع، وفاتورة ضريبية مبسطة برمز QR لكل حجز.',
          'Prices include VAT, with a VAT line at payment and a simplified tax invoice with a QR code for each booking.'
        )
      ],
      [
        'transfer',
        true,
        both('نقل التذكرة واستردادها', 'Ticket transfer and refund'),
        both(
          'نقل التذكرة إلى شخص آخر في أي وقت، واسترداد كامل المبلغ حتى موعد تحدده الفعالية.',
          'Transfer a ticket to someone else at any time, and a full refund until a date the event sets.'
        )
      ],
      [
        'groupTickets',
        false,
        both('تذاكر المجموعات', 'Group tickets'),
        both(
          'خصم تلقائي من 5 تذاكر فأكثر في طلب واحد، يظهر في شريط الطلب قبل الدفع.',
          'An automatic discount from 5 tickets in one order, shown in the order bar before payment.'
        )
      ],
      [
        'newsletter',
        false,
        both('النشرة البريدية', 'Newsletter'),
        both(
          'حقل بريد في صفحة الفعالية لأخبار المتحدثين ومواعيد فتح الورش، مرة في الشهر.',
          'An email field on the event page for speaker news and workshop openings, once a month.'
        )
      ]
    ],
    data: [
      [
        'event',
        null,
        both('الفعالية', 'Event'),
        both(
          'الاسم بالعربية والإنجليزية، الوصف، أيام البدء والانتهاء وأوقاتها بتوقيت المكان، القاعة والعنوان والموقع على الخريطة، وقت فتح الأبواب، البوابات، القاعات، المسارات، سياسة الاسترداد',
          'Name in Arabic and English, description, start and end days and times in the venue’s time zone, hall, address and map location, doors-open time, gates, rooms, tracks, refund policy'
        )
      ],
      [
        'speakers',
        null,
        both('المتحدثون', 'Speakers'),
        both(
          'الاسم، المسمى، الجهة، النبذة، الصورة، المسار، حسابات التواصل، الترتيب',
          'Name, title, organization, bio, photo, track, social accounts, order'
        )
      ],
      [
        'sessions',
        null,
        both('الجلسات', 'Sessions'),
        both(
          'العنوان، الملخص، اليوم، البدء، المدة، القاعة، النوع (كلمة، محاضرة، ورشة، حوار، استراحة)، المسار، المتحدثون، المقاعد إن كانت ورشة',
          'Title, abstract, day, start, length, room, kind (keynote, talk, workshop, panel, break), track, speakers, seats if a workshop'
        )
      ],
      [
        'tiers',
        null,
        both('فئات التذاكر', 'Ticket tiers'),
        both(
          'الاسم، لمن هي، ما تشمله، السعر، سعر الحجز المبكر وموعد انتهائه، العدد الكلي، المباع، الحد الأعلى للطلب، البوابة، قائمة الانتظار (البريد، الجوال، تاريخ التسجيل)',
          'Name, who it is for, what it includes, price, early-bird price and its end, total quantity, sold, maximum per order, gate, waiting list (email, mobile, date joined)'
        )
      ],
      [
        'orders',
        null,
        both('الحجوزات', 'Bookings'),
        both(
          'الرقم، المشتري (الاسم، البريد، الجوال)، التذاكر، رمز الخصم، المجموع، الخصم، الضريبة، الإجمالي، طريقة الدفع، حالة الدفع، الفاتورة، التاريخ',
          'Number, buyer (name, email, mobile), tickets, promo code, subtotal, discount, VAT, total, payment method, payment status, invoice, date'
        )
      ],
      [
        'tickets',
        null,
        both('التذاكر', 'Tickets'),
        both(
          'رقم التذكرة، الحجز، الفئة، اسم الحامل وبريده، رمز الدخول، الحالة (صالحة، استُخدمت، نُقلت، استُردّت)، وقت الدخول وبوابته',
          'Ticket number, booking, tier, holder’s name and email, entry code, status (valid, used, transferred, refunded), entry time and gate'
        )
      ],
      [
        'promoCodes',
        'promoCode',
        both('رموز الخصم', 'Promo codes'),
        both(
          'الرمز، نسبة أو مبلغ، الفئات التي يشملها، تاريخ الانتهاء، عدد مرات الاستخدام',
          'Code, percent or amount, tiers it covers, end date, number of uses'
        )
      ]
    ],
    nav: both(
      [
        'صفحة الفعالية صفحة طويلة واحدة، وروابط الرأس تمرّرها إلى أقسامها: المتحدثون، البرنامج، التذاكر، المكان، الأسئلة.',
        'المسار الرئيسي: صفحة الفعالية ← التذاكر ← إتمام الحجز ← التذاكر بعد الحجز ← تذاكري.',
        'نافذة المتحدث ونافذة الحجز فوق الصفحة، وتعود عند إغلاقهما إلى المكان نفسه.',
        'الدخول من الرأس وليس شرطًا للحجز؛ «تذاكري» تطلبه.',
        'لوحة المنظّم وشاشة البوابة منفصلتان عن صفحات الزوار، ولا تظهران إلا لأصحاب الدور.'
      ],
      [
        'The event page is one long page, and the header links scroll it to its sections: speakers, agenda, tickets, venue, FAQ.',
        'The main path: event page → tickets → booking → tickets once booked → my tickets.',
        'The speaker dialog and the booking dialog open over the page and close back to the same place.',
        'Sign in from the header; it is not needed to book, but «My tickets» asks for it.',
        'The organizer dashboard and the gate screen are apart from the visitors’ pages and show only to their roles.'
      ]
    ),
    copy: [
      [
        'emptyAgenda',
        'myAgenda',
        both(
          'جدولك فارغ. اضغط النجمة بجانب أي جلسة لتضيفها هنا.',
          'Your agenda is empty. Press the star beside any session to add it here.'
        )
      ],
      ['clash', 'myAgenda', both('تتعارض مع جلسة أخرى في جدولك.', 'Clashes with another session in your agenda.')],
      ['noTickets', null, both('لم تختر تذاكر بعد.', 'You have not picked tickets yet.')],
      ['maxTickets', null, both('الحد الأعلى {n} تذاكر لكل فئة.', 'At most {n} tickets per tier.')],
      ['soldOut', null, both('نفدت التذاكر.', 'Sold out.')],
      [
        'waitJoined',
        'waitlist',
        both(
          'سجّلناك في قائمة الانتظار، وسنراسلك إن توفّرت تذاكر.',
          'You are on the waiting list; we will email you if tickets come back.'
        )
      ],
      ['holderName', null, both('اكتب اسم حامل التذكرة.', 'Type the ticket holder’s name.')],
      ['email', null, both('اكتب بريدًا صحيحًا، مثل name@example.com', 'Type a valid email, like name@example.com')],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      ['badPromo', 'promoCode', both('هذا الرمز غير صالح أو انتهى.', 'This code is not valid or has ended.')],
      ['promoOn', 'promoCode', both('طُبّق خصم {p} بالرمز {code}.', '{p} off applied with {code}.')],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع. تذاكرك محجوزة لك 10 دقائق، جرّب مرة أخرى أو طريقة أخرى.',
          'The payment did not go through. Your tickets are held for 10 minutes; try again or another way.'
        )
      ],
      [
        'booked',
        null,
        both(
          'تم حجزك! أرسلنا التذاكر إلى {email}. أظهر رمز الدخول عند البوابة.',
          'You are booked! We sent the tickets to {email}. Show the entry code at the gate.'
        )
      ],
      ['walletAdded', 'wallet', both('أضفنا التذكرة إلى محفظتك.', 'Your ticket is in your wallet.')],
      ['calendarAdded', 'addToCalendar', both('أضفنا الفعالية إلى {cal}.', 'The event is in your {cal}.')],
      [
        'ticketUsed',
        null,
        both('استُخدمت هذه التذكرة الساعة {time} من {gate}.', 'This ticket was used at {time} at {gate}.')
      ],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. رموز تذاكرك تعمل دون اتصال، وما كتبته محفوظ.',
          'You are offline. Your ticket codes work offline, and what you typed is kept.'
        )
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'checkIn+admin': [['nav 4']],
        speakers: [
          ['nav 0', 'speakers, ', ''],
          ['eventPage s0', 'speakers, ', ''],
          [
            'nav 2',
            'The speaker dialog and the booking dialog open over the page and close',
            'The booking dialog opens over the page and closes'
          ]
        ],
        myTickets: [
          ['nav 1', ' → my tickets', ''],
          ['nav 3', ', but «My tickets» asks for it', ''],
          ['ticket t1', '; the tickets stay in «My tickets»', ''],
          ['signin a0']
        ],
        signin: [['nav 3'], ['agenda a1', ', and move to the visitor’s account when they sign in', '']],
        checkIn: [
          [
            'nav 4',
            'The organizer dashboard and the gate screen are apart from the visitors’ pages and show only to their roles',
            'The organizer dashboard is apart from the visitors’ pages and shows only to its role'
          ]
        ],
        admin: [
          [
            'nav 4',
            'The organizer dashboard and the gate screen are apart from the visitors’ pages and show only to their roles',
            'The gate screen is apart from the visitors’ pages and shows only to its role'
          ]
        ]
      }
    }
  };
});

/*
 * Moments and states (phase 8, batch 4, 2026-12-22): how an app answers at the moments that matter in its domain (a
 * balance that counts, a cart count that pops, a chart that draws itself) and in its four states (loading, empty,
 * failed, done before the server answers). The kinds and the numbers follow the identity's motion personality; the
 * domains' moments are tied to the screens of blueprints.js, so a screen or a feature that is left out takes its
 * moments with it.
 * Browser: window.Hawiya.moments; Node: require.
 *
 *   numbers(motionSpec)  -> the numbers of a personality ({ still, count, draw, bump, shake, … }, below), or null
 *                           without a spring (identities made before phase 8)
 *   KINDS                -> the kinds of moment, in order: { id, name, rule }
 *   of(domain)           -> a domain's moments: [{ screen, kind, text, need }], need: the feature it takes, or null
 *   forScreen(ext, id, haptics) -> the moments of a kept screen, with the kept features only: [{ kind, name, text }]
 *   lines(ext, o)        -> DESIGN.md's «Moments and states» part. o.native: the project is an app with a theme file
 *                           (HawiyaMoments); o.site: a website, whose tokens.css holds the numbers (--motion-*);
 *                           o.haptics: it has a vibration map. What stands between braces in the texts below is said
 *                           only with haptics
 *   values(numbers)      -> [name, kind, value, words] for the HawiyaMoments block of the theme files (native.js);
 *                           kind: ratio | length (points) | time (ms) | times (a count)
 * The words are English only: they go into DESIGN.md, which is written in English.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) module.exports = factory(require('./generate.js'));
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.moments = factory(root.Hawiya.generate);
  }
})(typeof self !== 'undefined' ? self : this, function (generate) {
  'use strict';

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  // The numbers of a personality live with the generator (generate.momentNumbers): tokens.css and the preview take them
  // too.
  var numbers = generate.momentNumbers;

  function values(n) {
    return [
      ['count', 'time', n.count, 'How long a number takes to count to its new value (0: at once)'],
      ['draw', 'time', n.draw, 'How long a chart, a ring or a route takes to draw itself (0: at once)'],
      ['bump', 'ratio', n.bump, 'The scale a badge or a heart grows to before it springs back (1: no pop)'],
      ['shake', 'length', n.shake, 'How far a field in error moves to each side'],
      ['shakeTime', 'time', n.shakeTime, 'How long the two swings of a field in error take (0: no shake)'],
      ['skeletonAfter', 'time', n.skeletonAfter, 'A load shows its skeleton only once it has taken this long'],
      ['skeletonStay', 'time', n.skeletonStay, 'A skeleton that has appeared stays at least this long'],
      ['skeletonPulse', 'time', n.skeletonPulse, 'One breath of a skeleton, to half its strength and back (0: still)'],
      ['emptyDrift', 'length', n.emptyDrift, "How far an empty state's picture floats up (0: it does not move)"],
      ['emptyCycle', 'time', n.emptyCycle, 'One float of that picture; it floats twice, then rests']
    ];
  }

  var KINDS = [
    ['count', 'counts', 'A number goes from its old value to the new one; never from zero when it was already known.'],
    ['bump', 'pops', 'A badge or a small mark grows and springs back, once, when its value changes.'],
    ['done', 'check draws', 'A check mark draws itself, once{, with the success haptic}.'],
    ['draw', 'draws itself', 'A chart, a ring or a route is drawn, once, the first time it is seen.'],
    [
      'fill',
      'fills',
      'A bar or a ring goes from where it was to where it is now, never from empty again, in the time a number takes to count.'
    ],
    ['now', 'at once', 'It shows as done on the tap, before the server answers; a refusal takes it back and says why.'],
    ['arrive', 'arrives', 'A new item opens its place and fades in; what is being read does not jump.'],
    ['leave', 'leaves', 'An item fades and closes its place, the others move up; an undo brings it back there.'],
    ['move', 'moves', 'An item goes from its old place to its new one with the spring, so the eye can follow it.'],
    ['step', 'next stage', 'The finished stage takes its check, the line fills to the next, the next one lights up.'],
    ['shake', 'shakes', 'What was refused shakes, and its message appears under it.'],
    ['fold', 'opens in place', 'A part opens or closes where it is, and what follows makes room.']
  ].map(function (k) {
    return { id: k[0], name: k[1], rule: k[2] };
  });
  var KIND = {};
  KINDS.forEach(function (k) {
    KIND[k.id] = k;
  });

  // Each domain's own moments: [screen, kind, what happens, the feature it takes (if any)].
  var DOMAINS = {
    store: [
      [
        'product',
        'bump',
        'Add to cart: the key says «Added» in its place, and the count on the cart icon pops to the new number.'
      ],
      ['product', 'now', 'The heart fills on the tap.', 'wishlist'],
      ['category', 'arrive', 'More products come in under the last row; the page stays where it was.'],
      ['cart', 'count', 'A new quantity counts the line and the total to their new amounts.'],
      ['cart', 'leave', 'A removed product closes its row, with an undo for a few seconds.'],
      ['cart', 'fill', 'The free shipping bar fills toward its limit with every product.', 'freeShipping'],
      ['checkout', 'count', 'The code is accepted: its line opens in the summary and the total counts down.', 'coupon'],
      ['checkout', 'shake', 'A refused code or card shakes its field; what was typed stays.'],
      ['confirmation', 'done', 'The order is placed: the check draws itself above the order number.'],
      ['admin', 'draw', 'The sales chart draws itself once, then its figures count.']
    ],
    company: [
      ['home', 'count', 'The figures (years, projects, clients) count up once, when they first come into view.'],
      ['projects', 'move', 'A filter closes the gaps: the projects that stay move to their new places.'],
      [
        'contact',
        'done',
        'The form turns into its answer in the same place: a check that draws itself, and when to expect a reply.'
      ],
      ['quote', 'fill', 'The bar of steps fills as each part of the request is finished.'],
      ['contact', 'shake', 'On «Send», the first field in error comes into view and shakes.']
    ],
    news: [
      [
        'article',
        'fill',
        'A thin bar at the top fills with the reading, tied to the scroll and nothing else.',
        'readingTools'
      ],
      ['article', 'now', '«Save» fills its mark on the tap.', 'readingList'],
      ['article', 'count', 'A clap counts up by one under the finger; the pop comes once, not on every clap.', 'claps'],
      ['saved', 'leave', 'An article taken off the list closes its row, with an undo.'],
      [
        'home',
        'arrive',
        'New stories wait behind a «New stories» key; the list never moves by itself while it is read.'
      ],
      ['newsletter', 'done', 'Subscribed: the field turns into a check that draws itself, in the same place.']
    ],
    courses: [
      ['lesson', 'done', 'A finished lesson draws its check in the list of lessons, and the next one lights up.'],
      [
        'myLearning',
        'fill',
        'The course bar goes from where it was to the new part, on coming back from a lesson.',
        'progress'
      ],
      ['quiz', 'shake', 'A wrong answer shakes its choice once; the right one then takes its check.', 'quizzes'],
      ['quiz', 'count', 'The score counts to its value while the ring around it fills.', 'quizzes'],
      ['enroll', 'done', 'Enrolled: the check draws itself, then the key becomes «Start the first lesson».'],
      [
        'certificate',
        'draw',
        'The certificate is opened for the first time: its seal draws itself, once and never again.',
        'certificate'
      ]
    ],
    events: [
      [
        'tickets',
        'count',
        'A ticket more or less counts the total; at the most allowed, the plus key goes quiet and says why.'
      ],
      ['tickets', 'shake', 'A code that is not known shakes its field.', 'promoCode'],
      ['agenda', 'now', 'A session is added on the tap: its star fills; a clash is said under it.', 'myAgenda'],
      ['ticket', 'done', 'Booked: the check draws itself, then the tickets come in one after another.'],
      [
        'checkIn',
        'done',
        'Accepted: the whole screen takes the success color with a large check, ready for the next in under a second.'
      ],
      [
        'checkIn',
        'shake',
        'Used or unknown: the danger color and a shake{, with the error haptic}, so the gate sees it without reading.'
      ]
    ],
    booking: [
      [
        'pickTime',
        'move',
        'Another day: the times change in place with a short fade, and the mark moves to the new day.'
      ],
      ['pickTime', 'shake', 'A time just taken shakes, turns off, and the nearest free ones light up.'],
      [
        'details',
        'count',
        'The hold on the time counts down in words that change in place; in the last minute it takes the warning color.'
      ],
      ['confirmation', 'done', 'Booked: the check draws itself, then the appointment card rises under it.'],
      [
        'myAppointments',
        'leave',
        'A cancelled appointment closes its place after its confirmation, and the next one moves up.'
      ],
      [
        'schedule',
        'move',
        'An appointment moved to another time goes there with the spring; a clash sends it back with a shake.',
        'reschedule'
      ]
    ],
    delivery: [
      ['dish', 'count', 'Each option counts the price on the main key to its new amount.'],
      ['restaurant', 'bump', 'A dish added: the cart bar rises the first time, and its count pops every time after.'],
      ['cart', 'count', 'A quantity, a tip or a code counts the total.'],
      ['cart', 'done', 'Order sent: the check draws itself, then the screen opens into the tracking.'],
      ['tracking', 'step', 'Accepted, cooking, on the way, delivered: each stage lights up as it comes.'],
      [
        'tracking',
        'move',
        'The courier glides along the road from the last point to the new one; it never jumps.',
        'liveTracking'
      ],
      [
        'rating',
        'bump',
        'The stars fill up to the one tapped, one after another{, with a selection haptic}.',
        'ratings'
      ],
      ['home', 'now', 'The heart on a restaurant fills on the tap.', 'favourites']
    ],
    travel: [
      [
        'results',
        'arrive',
        'Fares come in under their skeletons in the same places; a cheaper one arriving later says so and does not reorder the list by itself.'
      ],
      ['results', 'move', 'A new order or filter: the flights that stay move to their new places.'],
      [
        'flightDetail',
        'count',
        'The price changed: the old one counts to the new one, and the difference is said in words.'
      ],
      ['seats', 'bump', 'A seat pops as it is taken, and the total counts with it.', 'seatSelection'],
      ['confirmation', 'done', 'Booked: the check draws itself, then the boarding pass slides out from under it.'],
      ['saved', 'now', 'The heart on a hotel fills on the tap.', 'savedHotels'],
      ['search', 'move', 'The swap key turns once, and the two cities change places.']
    ],
    fitness: [
      [
        'today',
        'fill',
        'The rings go from where they were to the new part when the numbers arrive; they start from empty only once a day.',
        'rings'
      ],
      [
        'today',
        'done',
        'A ring closes: a pulse goes round it once{, with the success haptic}. Once a day for each ring.',
        'rings'
      ],
      ['today', 'bump', 'A glass of water fills on the tap, and the day’s amount counts.', 'water'],
      [
        'live',
        'count',
        'The time, distance and pace change in place, digit by digit, in figures of equal width; nothing else moves.'
      ],
      ['summary', 'draw', 'The route draws itself on the map from start to finish, then the figures count.'],
      ['progress', 'draw', 'The bars grow from their base, once, when the chart is first seen.'],
      ['progress', 'done', 'A new badge turns to its face, once; after that it stays on its shelf.']
    ],
    wallet: [
      [
        'home',
        'count',
        'After money moves, the balance counts from the old amount to the new one; hidden, it stays hidden and does not move.'
      ],
      [
        'home',
        'arrive',
        'The new move opens its place at the top of the latest moves, lit for about a second and a half.'
      ],
      [
        'transfer',
        'shake',
        'The digit that takes the amount over the balance or the limit shakes it, once; the reason shows under it and «Next» goes off.'
      ],
      [
        'transfer',
        'done',
        'Sent: the check draws itself over the amount{, with the success haptic}. Never before the bank’s answer.'
      ],
      ['unlock', 'shake', 'A wrong passcode shakes the dots and clears them.'],
      [
        'cards',
        'now',
        'Freezing covers the card with frost on the tap, before the server answers; a refusal lifts it and says why.',
        'cardControls'
      ],
      [
        'budget',
        'fill',
        'Each bar goes from last time’s part to today’s; over the limit it turns to the danger color with its icon.',
        'budget'
      ],
      ['bills', 'done', 'A paid bill takes its check in its row and moves to «Paid».', 'sadad']
    ],
    crm: [
      ['pipeline', 'move', 'A deal dropped in a stage settles there with the spring, and both columns’ totals count.'],
      ['pipeline', 'shake', 'A move the server refuses sends the card back to its column, with the reason.'],
      [
        'deal',
        'done',
        'Won: the stage takes its check once, and the amount moves to the won total. No confetti at every deal.'
      ],
      [
        'tasks',
        'now',
        'A task is done on the tap: its check draws itself and it moves to «Done» a moment later, with an undo.'
      ],
      [
        'overview',
        'draw',
        'The forecast draws itself once; a filter moves its bars from the old values to the new ones.',
        'forecast'
      ],
      [
        'contacts',
        'arrive',
        'Imported contacts come in as they are read, with a count of how many are left.',
        'importExport'
      ]
    ],
    projects: [
      [
        'board',
        'move',
        'A card follows the pointer, the others make room, and it settles in its column with the spring.'
      ],
      [
        'myTasks',
        'now',
        'Done on the tap: the check draws itself, the title fades to the muted color, and the row leaves a moment later, with an undo.'
      ],
      ['myTasks', 'done', 'The last task of the day: the list gives its place to the calm «All done» picture.'],
      [
        'list',
        'leave',
        'A change to many rows runs down them once, together; never one row after another.',
        'bulkActions'
      ],
      ['inbox', 'bump', 'A new notification pops the count on its icon, once.'],
      [
        'task',
        'arrive',
        'A teammate’s comment opens its place at the end; what is being written stays where it is.',
        'mentions'
      ],
      ['calendar', 'move', 'A task moved to another day goes there with the spring.']
    ],
    assistant: [
      [
        'conversation',
        'arrive',
        'The answer grows line by line as it is written, and the page follows it only while the reader is at its end.',
        'streaming'
      ],
      [
        'conversation',
        'fold',
        '«Thinking» is one quiet line that opens in place; it gives its place to the answer, without a jump.'
      ],
      ['newChat', 'move', 'The first message carries the writing box from the middle of the screen to its bottom.'],
      ['attachments', 'fill', 'A file’s ring fills as it uploads, then becomes its picture or its type.', 'files'],
      ['history', 'leave', 'A deleted conversation closes its row, with an undo.', 'history'],
      ['feedback', 'now', 'The thumb fills on the tap; the question about why opens under it.'],
      [
        'usage',
        'fill',
        'The bar of the plan goes to today’s part; close to the limit it takes the warning color.',
        'plans'
      ]
    ],
    saas: [
      [
        'pricing',
        'count',
        'Monthly to yearly: the prices count to their new amounts, and the saving pops once.',
        'yearly'
      ],
      ['signup', 'shake', 'A field in error shakes when «Create» is pressed, never while it is typed.'],
      ['onboarding', 'step', 'Each finished step takes its check, and the bar fills to the next.'],
      ['checkout', 'count', 'More or fewer seats count the total of this month.', 'seats'],
      ['checkout', 'done', 'Paid: the check draws itself, then the new plan’s name takes the old one’s place.'],
      ['team', 'arrive', 'An invited member comes in at the top as «Invited».'],
      ['settings', 'done', 'Saved: the key shows its check for two seconds, then its name again.']
    ],
    hr: [
      ['leave', 'count', 'The days chosen count the balance that would be left, before the request is sent.'],
      ['leave', 'done', 'Sent: the check draws itself, and the request opens its place as «Waiting».'],
      [
        'approvals',
        'leave',
        'An approved request slides away and the count pops down, with an undo for a few seconds.'
      ],
      ['attendance', 'done', 'Checked in: the key becomes its check and the time, then the counter of the day starts.'],
      ['payroll', 'step', 'Draft, reviewed, approved, sent: each stage lights up once it is truly done.'],
      ['home', 'fill', 'The leave balance ring goes from last time’s part to today’s.']
    ],
    inventory: [
      ['overview', 'draw', 'The sales chart draws itself once, then the figures of the day count.'],
      [
        'sell',
        'bump',
        'A scanned product lights its line and pops its quantity{, with a short haptic}; it must keep up with fast scanning.',
        'barcode'
      ],
      [
        'sell',
        'shake',
        'An unknown code shakes the scan field{ with the error haptic}, so the cashier knows at once.',
        'barcode'
      ],
      ['sell', 'count', 'The total counts with every product, within a quarter of a second at the register.'],
      ['sell', 'done', 'Paid: a large check draws itself with the change due, and the next sale is ready behind it.'],
      [
        'products',
        'count',
        'After a sale or a delivery the stock counts to its new number; under the limit it takes the warning color with its icon.',
        'lowStock'
      ],
      ['stockCount', 'fill', 'The bar of the count fills with every shelf counted.'],
      ['transfers', 'step', 'Sent, on the way, received: each stage lights up.', 'branches']
    ],
    restaurant: [
      ['item', 'count', 'Each option counts the price on the main key.'],
      ['menu', 'bump', 'A dish added pops the count on the cart.'],
      ['menu', 'move', 'The mark under the menu’s sections moves to the one being read as the page scrolls.'],
      ['cart', 'done', 'Order sent: the check draws itself, then the screen opens into the tracking.'],
      ['tracking', 'step', 'Accepted, being cooked, ready: each stage lights up as it comes.'],
      ['rewards', 'fill', 'The stamps fill up to today’s; the one just earned pops.', 'loyalty'],
      [
        'kitchen',
        'arrive',
        'A new order opens its place at the end with a sound and a light edge until it is touched; the others never move under a finger.'
      ],
      ['reservation', 'done', 'Booked: the check draws itself above the day and the time.', 'reservations']
    ],
    realestate: [
      [
        'results',
        'move',
        'A pin chosen on the map grows, and the list goes to its card; a card chosen moves the map to its pin.',
        'mapSearch'
      ],
      [
        'results',
        'arrive',
        'A map moved to another area keeps the old results, dimmed, until the new ones come.',
        'mapSearch'
      ],
      ['property', 'now', 'The heart fills on the tap.', 'favorites'],
      [
        'property',
        'count',
        'The sliders of the finance calculator count the monthly payment as they move.',
        'financeCalculator'
      ],
      ['contact', 'done', 'The request is sent: the check draws itself with the day and the time.', 'viewings'],
      ['saved', 'leave', 'A property taken off the list closes its place, with an undo.'],
      ['listProperty', 'fill', 'Each photo fills its own ring as it uploads, then takes its place.']
    ],
    government: [
      ['apply', 'step', 'Each finished part takes its check, and the bar fills to the next.'],
      [
        'apply',
        'shake',
        'On «Send», the first field in error comes into view and shakes once; the list of errors stays above the form.'
      ],
      [
        'apply',
        'done',
        'Received: the check draws itself above the request number. Only after the server has answered.'
      ],
      ['requests', 'step', 'The stages of a request light up to the one it has reached, once, when it is opened.'],
      [
        'signin',
        'count',
        'The two minutes of the Nafath wait count down in words that change in place, without a hurry.',
        'nafath'
      ],
      ['payment', 'done', 'Paid: the check draws itself with the receipt under it.', 'fees']
    ],
    charity: [
      ['donate', 'bump', 'An amount chosen pops its key, and the amount on the main key counts to it.'],
      ['receipt', 'done', 'Received: the check draws itself with a word of thanks; calm, without confetti.'],
      [
        'project',
        'fill',
        'The bar goes from the part it had to the part with this donation, and the raised amount counts.'
      ],
      ['home', 'fill', 'The projects’ bars fill once, when they first come into view.'],
      ['zakat', 'count', 'The zakat due counts as the amounts are typed.', 'zakat'],
      ['reports', 'draw', 'The chart of where the money goes draws itself once.']
    ],
    marketplace: [
      ['product', 'bump', 'Add to cart: the count on the cart icon pops to the new number.'],
      ['product', 'now', '«Follow the seller» becomes «Following» on the tap.', 'follow'],
      ['cart', 'count', 'A quantity counts its seller’s part and the total.'],
      ['cart', 'leave', 'A removed item closes its row, with an undo; a seller’s part left empty closes after it.'],
      ['checkout', 'done', 'Placed: the check draws itself, then one line for each seller’s order.'],
      [
        'messages',
        'now',
        'A message is in the conversation on the tap, «Sending»; one that failed stays, with «Try again».',
        'messaging'
      ],
      [
        'dispute',
        'step',
        'Opened, with the seller, with the platform, closed: each stage lights up.',
        'buyerProtection'
      ],
      ['overview', 'draw', 'The payouts chart draws itself once, then its figures count.', 'payouts']
    ],
    community: [
      ['feed', 'now', 'A reaction shows on the tap and its count goes up by one; the icon pops once.', 'reactions'],
      ['feed', 'arrive', 'New posts wait behind a «New posts» key; the feed never moves by itself while it is read.'],
      ['post', 'arrive', 'The reader’s own comment opens its place under the post, lit for about a second and a half.'],
      ['messages', 'now', 'A message is there on the tap; its small mark changes from sending to sent to read.'],
      ['notifications', 'bump', 'A new one pops the count on its icon, once.'],
      ['channel', 'fill', 'A vote in a poll fills every choice’s bar to its part, and the numbers count.', 'polls'],
      [
        'moderation',
        'leave',
        'A decided report slides away and the next one takes its place, with an undo.',
        'moderation'
      ]
    ],
    portfolio: [
      ['work', 'move', 'A filter closes the gaps: the works that stay move to their new places.'],
      ['work', 'arrive', 'Pictures fade in over their own main color as they load, in a place already the right size.'],
      ['caseStudy', 'move', 'The picture of a work opens into the head of its case study, and goes back to its place.'],
      ['bookCall', 'shake', 'A time just taken shakes, turns off, and the nearest free ones light up.', 'callBooking'],
      [
        'contact',
        'done',
        'The form turns into its answer in the same place: a check that draws itself, and when to expect a reply.'
      ],
      [
        'testimonials',
        'move',
        'The next one slides in from the end side with the finger; it never turns by itself.',
        'testimonials'
      ]
    ]
  };

  function of(domain) {
    if (!hasOwn(DOMAINS, domain)) return [];
    return DOMAINS[domain].map(function (m) {
      return { screen: m[0], kind: m[1], text: m[2], need: m[3] || null };
    });
  }

  // What stands between braces is said only to a project with a vibration map (a phone app).
  function said(text, haptics) {
    return text.replace(/\{([^}]*)\}/g, haptics ? '$1' : '');
  }

  // Only what the user kept: the screen is in the choice, and so is the feature the moment takes. None without motion.
  function forScreen(ext, screen, haptics) {
    var choice = ext && ext.blueprint;
    var n = numbers(ext && ext.motionSpec);
    if (!choice || !n || n.still || (choice.screens || []).indexOf(screen) < 0) return [];
    var features = choice.features || [];
    return of(choice.domain)
      .filter(function (m) {
        return m.screen === screen && (!m.need || features.indexOf(m.need) >= 0);
      })
      .map(function (m) {
        return { kind: m.kind, name: KIND[m.kind].name, text: said(m.text, haptics) };
      });
  }

  // The numbers' names in a website's tokens.css.
  var CSS_NAME = {
    count: 'count',
    draw: 'draw',
    bump: 'bump',
    shake: 'shake',
    shakeTime: 'shake-duration',
    skeletonAfter: 'skeleton-after',
    skeletonStay: 'skeleton-stay',
    skeletonPulse: 'skeleton-pulse',
    emptyDrift: 'empty-drift',
    emptyCycle: 'empty-cycle'
  };

  // DESIGN.md's part. The numbers are written out, by their names where the project's files carry them.
  function lines(ext, o) {
    var n = numbers(ext && ext.motionSpec);
    if (!n) return [];
    var native = !!(o && o.native);
    var site = !!(o && o.site);
    var haptics = !!(o && o.haptics);
    var H = function (name, text) {
      if (site) return '`--motion-' + CSS_NAME[name] + '` (' + text + ')';
      return native ? '`HawiyaMoments.' + name + '` (' + text + ')' : text;
    };
    var used = {};
    var choice = ext.blueprint;
    ((choice && choice.screens) || []).forEach(function (s) {
      forScreen(ext, s, haptics).forEach(function (m) {
        used[m.kind] = true;
      });
    });
    var some = Object.keys(used).length > 0;
    var out = [
      'Moments and states' +
        (native ? ', in the app theme file as `HawiyaMoments`' : site ? ', with their numbers in `tokens.css`' : '') +
        ':',
      ''
    ];

    out.push(
      "- **Loading, the first time:** a skeleton in the shape of what is coming: the same rows, the same heights, a round where the picture will be, bars of different lengths where the text will be, in the muted text color at 18% (on a filled card, in the card's own text color at 18%). " +
        'It appears only when the answer has taken longer than ' +
        H('skeletonAfter', n.skeletonAfter + 'ms') +
        ' and then stays at least ' +
        H('skeletonStay', n.skeletonStay + 'ms') +
        ', so nothing flashes. ' +
        (n.still
          ? 'It is still, and the content takes its place at once. '
          : 'It breathes as one, to half its strength and back in ' +
            H('skeletonPulse', n.skeletonPulse + 'ms') +
            ' (no light running across it), and the content fades in over it, in the same places. ') +
        'The bars, the title and the keys that are already known are drawn for real. A screen reader hears «Loading» once, and the skeleton itself is hidden from it. A spinner only inside a key that is working.'
    );
    out.push(
      '- **Loading again** (a refresh, a filter, the next page): what is there stays, readable and usable; never back to the skeleton. A failure keeps it too, with a line that says how old it is and a key to try again.'
    );
    out.push(
      "- **Empty:** a picture (the section's icon, large, in the muted text color), one line that says what will be here, one that says how, and the key that starts it, one the user can finish now (an empty wallet adds money, it does not send). " +
        (n.still
          ? 'Nothing in it moves.'
          : 'The picture floats up by ' +
            H('emptyDrift', n.emptyDrift + (native ? ' points' : 'px')) +
            ' and back, twice, each in ' +
            H('emptyCycle', n.emptyCycle + 'ms') +
            ', then rests: calm, never a loop.') +
        ' A search with no results names what was searched for and offers to clear the filters. Finished work (all done) is praised in a line, not shown as something missing.'
    );
    out.push(
      '- **A refused field:** its message appears under it, its border takes the danger color' +
        (n.still
          ? ', and nothing moves. '
          : ', and it swings sideways twice, ' +
            H('shake', n.shake + (native ? ' points' : 'px')) +
            ' to each side, within ' +
            H('shakeTime', n.shakeTime + 'ms') +
            '. ') +
        "Only on sending, or on leaving the field; never while it is typed (an amount on the app's own number pad is the exception: it answers at the digit that goes over the limit, once). What was typed stays, the focus goes to the first field in error, and the message is said to a screen reader."
    );
    out.push(
      '- **At once (before the server answers):** what is light and can be taken back (a like, a save, a follow, a task done, a quantity) shows as done on the tap. If the server refuses, it goes back to how it was, and a message says why with a key to try again. A second tap while the first is on its way is kept and sent after it, never lost. **Never at once:** money, a booking, an official request, a deletion for good: their key works (its spinner, the key off) until the answer comes.'
    );
    if (!n.still)
      out.push(
        '- **Numbers and marks:** a number counts to its new value within ' +
          H('count', n.count + 'ms') +
          ', in figures of equal width, from the value it had (a screen reader hears only the last one). A badge or a heart pops to ' +
          H('bump', String(n.bump)) +
          ' and springs back. A chart draws itself within ' +
          H('draw', n.draw + 'ms') +
          ', from its base or from its oldest point, once. None of these plays when a screen is only opened again, and never two at the same time on one screen (a row of figures that belong together counts as one): the one the user caused comes first. What changed while its screen was covered (a balance, under the transfer) waits until that screen is in view again.'
      );
    else
      out.push('- **Numbers and marks:** a number, a badge and a chart are at their new value at once (motion none).');
    if (!n.still)
      out.push(
        '- **Under reduced motion:** skeletons are still, numbers and charts are at their value at once, nothing pops, shakes or floats; ' +
          (haptics ? 'the message, the color and the haptic say the same.' : 'the message and the color say the same.')
      );
    out.push('');

    if (some) {
      out.push(
        'The moments of each screen are listed with it under "Screens" ("Moments"). What each word there means:',
        ''
      );
      KINDS.forEach(function (k) {
        if (used[k.id])
          out.push('- **' + k.name.charAt(0).toUpperCase() + k.name.slice(1) + ':** ' + said(k.rule, haptics));
      });
      out.push('');
    }

    if (native) {
      out.push('| Moment | SwiftUI | Compose | Flutter | React Native |', '| --- | --- | --- | --- | --- |');
      out.push(
        "| A skeleton | bars of the row's sizes, `RoundedRectangle(cornerRadius: 6).fill(muted.opacity(0.18))` (`.redacted` would draw each text in its own color)" +
          (n.still
            ? ''
            : ', its opacity by `.phaseAnimator([1, 0.5]) { bars, dim in bars.opacity(dim) } animation: { _ in .easeInOut(duration: HawiyaMoments.skeletonPulse / 2) }`') +
          ", `.accessibilityHidden(true)` | boxes of the row's sizes" +
          (n.still ? '' : ', one `rememberInfiniteTransition` alpha (1f to 0.5f, `RepeatMode.Reverse`) shared by all') +
          " | boxes of the row's sizes" +
          (n.still ? '' : ' under one `FadeTransition` whose controller repeats with `reverse: true`') +
          ", in `ExcludeSemantics` | `View`s of the row's sizes" +
          (n.still
            ? ''
            : ', one shared value with `withRepeat(withTiming(0.5, { duration: hawiyaMoments.skeletonPulse / 2 }), -1, true)`') +
          ' |'
      );
      if (!n.still) {
        out.push(
          '| A number that changes | `Text(total, format: .number).monospacedDigit().contentTransition(.numericText(value: total))`, the value changed inside `withAnimation(.easeOut(duration: HawiyaMoments.count))` | `animateFloatAsState(total, tween(HawiyaMoments.count))` | `TweenAnimationBuilder<double>(tween: Tween<double>(end: total), duration: HawiyaMoments.count, …)`: with no `begin` it starts from the value it shows | a shared value with `withTiming(total, { duration: hawiyaMoments.count })` in an animated `TextInput` |'
        );
        out.push(
          '| A badge or a heart that pops | `.phaseAnimator([1, HawiyaMoments.bump, 1], trigger: count) { mark, size in mark.scaleEffect(size) } animation: { _ in HawiyaMotion.spring }` | `Animatable`: `animateTo(HawiyaMoments.bump, tween(HawiyaMotion.fast))`, then `animateTo(1f, HawiyaMotion.springSpec())` | a `ScaleTransition` whose controller goes to `HawiyaMoments.bump`, then back with the spring | `withSequence(withTiming(hawiyaMoments.bump, …), withSpring(1, …))` |'
        );
        out.push(
          '| A refused field | `.keyframeAnimator(initialValue: 0.0, trigger: refusals) { field, x in field.offset(x: x) } keyframes: { _ in KeyframeTrack { … } }`, five `LinearKeyframe`s of `HawiyaMoments.shakeTime / 5`: minus, plus, minus, plus `HawiyaMoments.shake`, then 0 | `Animatable`: `animateTo(0f, keyframes { durationMillis = HawiyaMoments.shakeTime; … })` | a `TweenSequence` over `HawiyaMoments.shakeTime`, in `Transform.translate` | `withSequence` of five `withTiming`, the same way |'
        );
        out.push(
          '| A chart that draws itself | bars from 0 to their value inside `withAnimation`; a line under a `.mask(alignment: .leading)` whose `Rectangle` goes from `scaleEffect(x: 0, anchor: .leading)` to 1 | one `Animatable` from 0f to 1f in the `Canvas` (bar heights; a line by `PathMeasure.getSegment`) | one `AnimationController` from 0 to 1 in the `CustomPainter` (`PathMetric.extractPath` for a line) | `strokeDashoffset` with `withTiming` |'
        );
        out.push('');
        out.push(
          'Each of them asks for reduced motion first (`accessibilityReduceMotion`, `HawiyaMotion.reduced(context)` in Flutter, `useReducedMotion()` in React Native, the animator duration scale on Android, which Compose follows by itself).'
        );
      }
      out.push('');
    }
    return out;
  }

  return {
    numbers: numbers,
    values: values,
    lines: lines,
    KINDS: KINDS,
    of: of,
    forScreen: forScreen
  };
});

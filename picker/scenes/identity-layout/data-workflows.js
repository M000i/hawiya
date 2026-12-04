(function () {
  'use strict';

  var H = window.Hawiya;

  function text(ctx, ar, en) {
    return ctx.lang === 'ar' ? ar : en;
  }

  function value(ctx, key, fallback) {
    return ctx.state && ctx.state[key] !== undefined ? ctx.state[key] : fallback;
  }

  function append(ctx, parent, tag, className, content) {
    var node = ctx.el(tag, className, content);
    parent.appendChild(node);
    return node;
  }

  function choose(ctx, list, labels, field, selected, label) {
    var controls = append(ctx, list, 'div', 'hlb-controls');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', label);
    labels.forEach(function (name, index) {
      var button = append(ctx, controls, 'button', 'hlb-choice', name);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(selected === index));
      button.addEventListener('click', function () {
        var patch = {};
        patch[field] = index;
        ctx.set(patch);
      });
    });
    return controls;
  }

  function table(ctx, parent, heads, rows) {
    var result = append(ctx, parent, 'table', 'hlb-table');
    var header = append(ctx, append(ctx, result, 'thead'), 'tr');
    heads.forEach(function (head) {
      append(ctx, header, 'th', '', head).scope = 'col';
    });
    var body = append(ctx, result, 'tbody');
    rows.forEach(function (row) {
      var line = append(ctx, body, 'tr');
      row.forEach(function (cell, index) {
        var name = index === 0 ? 'th' : 'td';
        var element = append(ctx, line, name, index === 0 ? '' : 'hlb-numeric');
        if (index === 0) element.scope = 'row';
        append(ctx, element, 'bdi', '', cell);
      });
    });
    return result;
  }

  function chart(ctx, parent, numbers, label) {
    var plot = append(ctx, parent, 'div', 'hlb-plot');
    plot.setAttribute('role', 'img');
    plot.setAttribute('aria-label', label);
    numbers.forEach(function (mark, index) {
      var column = append(ctx, plot, 'div', 'hlb-plot-column');
      column.style.setProperty('--hlb-height', mark + '%');
      append(ctx, column, 'span', 'hlb-plot-bar');
      append(ctx, column, 'span', 'hlb-plot-index hlb-numeric', ctx.num(index + 1));
    });
  }

  function notebook(ctx) {
    var root = ctx.el('article', 'hlb-sample hlb-notebook');
    var view = value(ctx, 'notebookPeriod', 0);
    var numbers = view === 0 ? [36, 43, 58, 51, 69, 83] : [47, 52, 69, 74, 72, 89];
    append(ctx, root, 'h3', '', text(ctx, 'زيارة مركز الأبحاث', 'Visits to the research center'));
    append(
      ctx,
      root,
      'p',
      '',
      text(
        ctx,
        'ارتفع متوسط الزيارات على امتداد الفترة بعد تمديد ساعات العمل.',
        'Average visits rose over the period after opening hours were extended.'
      )
    );
    choose(
      ctx,
      root,
      [text(ctx, 'الفترة الأولى', 'First period'), text(ctx, 'الفترة الثانية', 'Second period')],
      'notebookPeriod',
      view,
      text(ctx, 'فترة البيانات', 'Data period')
    );
    chart(
      ctx,
      root,
      numbers,
      text(ctx, 'الزيارات خلال ستة أيام', 'Visits over six days') + ' — ' + numbers.map(ctx.num).join(', ')
    );
    append(ctx, root, 'code', 'hlb-formula', 'mean = sum(visits) / days').dir = 'ltr';
    table(
      ctx,
      root,
      [text(ctx, 'اليوم', 'Day'), text(ctx, 'الزيارات', 'Visits')],
      [
        [text(ctx, 'اليوم الأول', 'Day one'), ctx.num(numbers[0])],
        [text(ctx, 'اليوم السادس', 'Day six'), ctx.num(numbers[5])]
      ]
    );
    return root;
  }

  function multitrack(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-studio');
    var frame = value(ctx, 'editingFrame', 2);
    var times = ['00:00', '00:04', '00:08', '00:12', '00:16'];
    var screen = append(ctx, root, 'div', 'hlb-video');
    screen.dataset.frame = String(frame);
    append(ctx, screen, 'div', 'hlb-video-scene').setAttribute('aria-hidden', 'true');
    append(ctx, screen, 'span', 'hlb-video-time hlb-numeric', times[frame]).dir = 'ltr';
    append(ctx, screen, 'span', 'hlb-video-label', text(ctx, 'لقطة الساحل', 'Coast shot'));
    choose(ctx, root, times, 'editingFrame', frame, text(ctx, 'موضع المعاينة', 'Preview position')).dir = 'ltr';
    var tracks = append(ctx, root, 'div', 'hlb-tracks');
    [
      [text(ctx, 'صورة', 'Picture'), [text(ctx, 'الساحل', 'Coast'), text(ctx, 'الميناء', 'Harbor')]],
      [text(ctx, 'عناوين', 'Titles'), [text(ctx, 'اسم المكان', 'Location'), text(ctx, 'النهاية', 'End')]],
      [text(ctx, 'صوت', 'Audio'), [text(ctx, 'أمواج', 'Waves'), text(ctx, 'موسيقى', 'Music')]]
    ].forEach(function (track, index) {
      var row = append(ctx, tracks, 'div', 'hlb-track');
      row.dataset.track = String(index);
      append(ctx, row, 'span', 'hlb-track-label', track[0]);
      var parts = append(ctx, row, 'div', 'hlb-track-parts');
      parts.dir = 'ltr';
      track[1].forEach(function (part) {
        append(ctx, parts, 'span', 'hlb-track-part', part).dir = 'auto';
      });
      var cursor = append(ctx, parts, 'span', 'hlb-cursor');
      cursor.setAttribute('aria-hidden', 'true');
      cursor.style.insetInlineStart = 8 + frame * 21 + '%';
    });
    return root;
  }

  function mixer(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-mixer');
    var selected = value(ctx, 'mixerScene', 1);
    choose(
      ctx,
      root,
      [text(ctx, 'مدخل', 'Intro'), text(ctx, 'مقطع', 'Verse'), text(ctx, 'خاتمة', 'Outro')],
      'mixerScene',
      selected,
      text(ctx, 'مقطع المزج', 'Mix section')
    );
    var channels = append(ctx, root, 'div', 'hlb-channels');
    var names = [
      text(ctx, 'إيقاع', 'Drums'),
      text(ctx, 'وتر', 'Strings'),
      text(ctx, 'صوت', 'Voice'),
      text(ctx, 'مؤثرات', 'Effects')
    ];
    var levels = [
      [66, 32, 47, 24],
      [82, 69, 59, 41],
      [58, 57, 37, 66]
    ][selected];
    names.forEach(function (name, index) {
      var channel = append(ctx, channels, 'div', 'hlb-channel');
      channel.dataset.channel = String(index);
      append(ctx, channel, 'strong', '', name);
      for (var row = 0; row < 3; row += 1) {
        var clip = append(ctx, channel, 'div', 'hlb-clip', ctx.num(row + 1));
        if (row === selected) clip.classList.add('hlb-clip-active');
      }
      var meter = append(ctx, channel, 'div', 'hlb-meter');
      meter.style.setProperty('--hlb-level', levels[index] + '%');
      meter.setAttribute('role', 'meter');
      meter.setAttribute('aria-label', name);
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', '100');
      meter.setAttribute('aria-valuenow', String(levels[index]));
      append(ctx, meter, 'span', 'hlb-meter-fill');
    });
    return root;
  }

  function signText(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-sign');
    var selected = value(ctx, 'signPhrase', 0);
    var stage = append(ctx, root, 'div', 'hlb-sign-layout');
    var picture = append(ctx, stage, 'div', 'hlb-sign-video');
    picture.dataset.pose = String(selected);
    picture.setAttribute('aria-hidden', 'true');
    var figure = append(ctx, picture, 'div', 'hlb-performer');
    ['head', 'body', 'arm-left', 'arm-right'].forEach(function (part) {
      append(ctx, figure, 'i', 'hlb-performer-' + part);
    });
    var caption = append(ctx, stage, 'div', 'hlb-caption');
    append(
      ctx,
      caption,
      'p',
      '',
      [
        text(ctx, 'أهلًا بك في المركز.', 'Welcome to the center.'),
        text(ctx, 'الموعد بعد عشر دقائق.', 'The appointment is in ten minutes.')
      ][selected]
    );
    choose(
      ctx,
      root,
      [text(ctx, 'الترحيب', 'Greeting'), text(ctx, 'الموعد', 'Appointment')],
      'signPhrase',
      selected,
      text(ctx, 'نموذج الترجمة', 'Caption example')
    );
    return root;
  }

  function question(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-question');
    var step = value(ctx, 'questionStep', 0);
    var chosen = value(ctx, 'questionChoice', -1);
    var prompts = [
      text(ctx, 'كيف تفضّل حضور الورشة؟', 'How would you like to attend the workshop?'),
      text(ctx, 'أي موعد يناسبك؟', 'Which time works for you?')
    ];
    var label = text(ctx, 'تقدّم التسجيل', 'Registration progress');
    var progress = append(ctx, root, 'progress', 'hlb-progress');
    progress.max = 2;
    progress.value = step + 1;
    progress.setAttribute('aria-label', label);
    append(ctx, root, 'h3', '', prompts[step]);
    var options =
      step === 0
        ? [text(ctx, 'حضوري', 'In person'), text(ctx, 'عن بُعد', 'Online')]
        : [text(ctx, 'صباحًا', 'Morning'), text(ctx, 'مساءً', 'Evening')];
    choose(ctx, root, options, 'questionChoice', chosen, prompts[step]);
    var next = append(
      ctx,
      root,
      'button',
      'hlb-main-action',
      step === 0 ? text(ctx, 'متابعة', 'Continue') : text(ctx, 'العودة للسؤال الأول', 'Back to first question')
    );
    next.type = 'button';
    next.disabled = step === 0 && chosen < 0;
    next.addEventListener('click', function () {
      ctx.set({ questionStep: step === 0 ? 1 : 0, questionChoice: -1 });
    });
    return root;
  }

  function referenceBoard(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-reference');
    [
      [text(ctx, 'أقواس الممر', 'Arcade arches'), text(ctx, 'صور الموقع', 'Site photographs')],
      [text(ctx, 'خطوط الواجهة', 'Facade lines'), text(ctx, 'دفتر الرسم', 'Sketchbook')],
      [text(ctx, 'بلاط المدخل', 'Entry tiles'), text(ctx, 'عيّنة خامة', 'Material sample')],
      [text(ctx, 'فناء مفتوح', 'Open courtyard'), text(ctx, 'مخطط المبنى', 'Floor plan')]
    ].forEach(function (ref, index) {
      var tile = append(ctx, root, 'figure', 'hlb-reference-tile');
      var art = append(ctx, tile, 'div', 'hlb-reference-art');
      art.dataset.art = String(index);
      art.setAttribute('aria-hidden', 'true');
      append(ctx, art, 'i');
      var caption = append(ctx, tile, 'figcaption');
      append(ctx, caption, 'strong', '', ref[0]);
      append(ctx, caption, 'span', '', ref[1]);
    });
    return root;
  }

  function station(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-station');
    var active = value(ctx, 'stationRoute', 0);
    var names = [text(ctx, 'المنتزه', 'Park'), text(ctx, 'المركز', 'Central'), text(ctx, 'الميناء', 'Port')];
    var diagram = append(ctx, root, 'div', 'hlb-route-diagram');
    diagram.dataset.route = String(active);
    diagram.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i += 1) {
      var line = append(ctx, diagram, 'i', 'hlb-route-line');
      line.dataset.line = String(i);
    }
    names.forEach(function (name, index) {
      var stop = append(ctx, diagram, 'div', 'hlb-route-stop', name);
      stop.dataset.stop = String(index);
    });
    var badge = append(ctx, root, 'p', 'hlb-station-info');
    badge.textContent =
      active === 0
        ? text(ctx, 'المسار ١ · المنتزه ← المركز', 'Route 1 · Park to Central')
        : text(ctx, 'المسار ٢ · المركز ← الميناء', 'Route 2 · Central to Port');
    choose(
      ctx,
      root,
      [text(ctx, 'مسار ١', 'Route 1'), text(ctx, 'مسار ٢', 'Route 2')],
      'stationRoute',
      active,
      text(ctx, 'المسارات', 'Routes')
    );
    return root;
  }

  function departures(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-departures');
    table(
      ctx,
      root,
      [
        text(ctx, 'الوجهة', 'Destination'),
        text(ctx, 'الموعد', 'Time'),
        text(ctx, 'البوابة', 'Gate'),
        text(ctx, 'الحالة', 'Status')
      ],
      [
        [text(ctx, 'جدة', 'Jeddah'), '08:15', 'A12', text(ctx, 'الصعود', 'Boarding')],
        [text(ctx, 'الدمام', 'Dammam'), '08:40', 'B06', text(ctx, 'في الموعد', 'On time')],
        [text(ctx, 'تبوك', 'Tabuk'), '09:10 → 09:30', 'C04', text(ctx, 'متأخرة', 'Delayed')],
        [text(ctx, 'أبها', 'Abha'), '09:45', 'A05', text(ctx, 'في الموعد', 'On time')]
      ]
    );
    return root;
  }

  function match(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-match');
    var selected = value(ctx, 'matchEvent', 2);
    var score = append(ctx, root, 'div', 'hlb-score');
    append(ctx, score, 'span', '', text(ctx, 'الساحل', 'Coast'));
    append(ctx, score, 'bdi', 'hlb-numeric', ctx.num(2) + ' : ' + ctx.num(1));
    append(ctx, score, 'span', '', text(ctx, 'الواحة', 'Oasis'));
    choose(
      ctx,
      root,
      ['17′', '34′', '62′', '75′'],
      'matchEvent',
      selected,
      text(ctx, 'دقائق الأحداث', 'Match event minutes')
    );
    var descriptions = [
      text(ctx, 'هدف للساحل', 'Goal for Coast'),
      text(ctx, 'بطاقة للواحة', 'Card for Oasis'),
      text(ctx, 'هدف للواحة', 'Goal for Oasis'),
      text(ctx, 'هدف للساحل', 'Goal for Coast')
    ];
    append(ctx, root, 'p', 'hlb-station-info', descriptions[selected]);
    return root;
  }

  function energy(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-energy');
    var period = value(ctx, 'energyPeriod', 0);
    var diagram = append(ctx, root, 'div', 'hlb-energy-diagram');
    diagram.dataset.period = String(period);
    var start = append(ctx, diagram, 'div', 'hlb-energy-origin');
    append(ctx, start, 'strong', '', text(ctx, 'الألواح الشمسية', 'Solar panels'));
    append(ctx, start, 'span', 'hlb-numeric', (period === 0 ? '4.2' : '2.8') + ' kW').dir = 'ltr';
    var branches = append(ctx, diagram, 'div', 'hlb-energy-branches');
    branches.setAttribute('aria-hidden', 'true');
    append(ctx, branches, 'i');
    append(ctx, branches, 'i');
    var ends = append(ctx, diagram, 'div', 'hlb-energy-ends');
    [
      [text(ctx, 'المنزل', 'Home'), period === 0 ? '3.0 kW' : '1.2 kW'],
      [text(ctx, 'البطارية', 'Battery'), period === 0 ? '1.2 kW' : '1.6 kW']
    ].forEach(function (reading) {
      var node = append(ctx, ends, 'div', 'hlb-energy-destination');
      append(ctx, node, 'strong', '', reading[0]);
      append(ctx, node, 'span', 'hlb-numeric', reading[1]).dir = 'ltr';
    });
    choose(ctx, root, ['12:00', '16:00'], 'energyPeriod', period, text(ctx, 'وقت القياس', 'Measurement time')).dir =
      'ltr';
    return root;
  }

  function weather(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-weather');
    var reading = value(ctx, 'weatherReading', 1);
    var map = append(ctx, root, 'div', 'hlb-weather-map');
    map.dataset.reading = String(reading);
    map.setAttribute('role', 'img');
    map.setAttribute(
      'aria-label',
      text(ctx, 'كتلة مطر تتحرك من الساحل إلى وسط المنطقة', 'Rain band moves from the coast toward the center')
    );
    append(ctx, map, 'i', 'hlb-weather-band');
    append(ctx, map, 'span', 'hlb-weather-city', text(ctx, 'وسط المنطقة', 'Central district'));
    var scale = append(ctx, root, 'div', 'hlb-weather-legend');
    append(ctx, scale, 'span', '', text(ctx, 'خفيف', 'Light'));
    append(ctx, scale, 'i');
    append(ctx, scale, 'span', '', text(ctx, 'شديد', 'Heavy'));
    choose(
      ctx,
      root,
      ['09:00', '09:30', '10:00'],
      'weatherReading',
      reading,
      text(ctx, 'وقت الرادار', 'Radar time')
    ).dir = 'ltr';
    return root;
  }

  function orbits(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-orbits');
    var selected = value(ctx, 'orbitalTarget', 1);
    var names = [text(ctx, 'عطارد', 'Mercury'), text(ctx, 'الأرض', 'Earth'), text(ctx, 'المريخ', 'Mars')];
    var diagram = append(ctx, root, 'div', 'hlb-orbit-diagram');
    diagram.setAttribute('aria-hidden', 'true');
    append(ctx, diagram, 'div', 'hlb-orbit-star');
    names.forEach(function (name, index) {
      var ring = append(ctx, diagram, 'div', 'hlb-orbit-ring');
      ring.style.setProperty('--hlb-orbit', String(index));
      ring.dataset.active = String(index === selected);
      var planet = append(ctx, ring, 'i', 'hlb-orbit-planet');
      if (index === selected) append(ctx, planet, 'span', 'hlb-orbit-label', name);
    });
    choose(ctx, root, names, 'orbitalTarget', selected, text(ctx, 'اختر جرمًا', 'Select an orbital object'));
    return root;
  }

  function candles(ctx, canvas, numberSet, label) {
    var chartNode = append(ctx, canvas, 'div', 'hlb-market-chart');
    chartNode.setAttribute('role', 'img');
    chartNode.setAttribute('aria-label', label);
    chartNode.dir = 'ltr';
    numberSet.forEach(function (range, index) {
      var candle = append(ctx, chartNode, 'i', 'hlb-candle');
      var low = range[0];
      var opening = range[1];
      var closing = range[2];
      var high = range[3];
      candle.style.setProperty('--hlb-bottom', low + '%');
      candle.style.setProperty('--hlb-top', 100 - high + '%');
      candle.style.setProperty('--hlb-open', ((Math.min(opening, closing) - low) / (high - low)) * 100 + '%');
      candle.style.setProperty('--hlb-close', ((high - Math.max(opening, closing)) / (high - low)) * 100 + '%');
      candle.dataset.rise = String(closing > opening);
    });
  }

  function market(ctx) {
    var root = ctx.el('div', 'hlb-sample hlb-market');
    var period = value(ctx, 'marketWindow', 0);
    choose(
      ctx,
      root,
      [text(ctx, 'يوم', 'Day'), text(ctx, 'أسبوع', 'Week')],
      'marketWindow',
      period,
      text(ctx, 'فترة السوق', 'Market period')
    );
    var panels = append(ctx, root, 'div', 'hlb-market-panels');
    var watchlist = append(ctx, panels, 'div', 'hlb-watchlist');
    table(
      ctx,
      watchlist,
      [text(ctx, 'المتابعة', 'Watchlist'), text(ctx, 'السعر', 'Price')],
      [
        ['NVR', '24.18'],
        ['SRM', '37.62'],
        ['TLP', '19.04']
      ]
    );
    var charts = append(ctx, panels, 'div', 'hlb-market-charts');
    var sets = [
      [
        [18, 24, 35, 48],
        [23, 42, 30, 53],
        [31, 42, 59, 72],
        [39, 51, 65, 76],
        [52, 75, 61, 84],
        [57, 68, 79, 87]
      ],
      [
        [17, 34, 29, 50],
        [22, 34, 54, 66],
        [39, 55, 49, 64],
        [46, 57, 71, 84],
        [59, 69, 74, 82],
        [64, 84, 76, 95]
      ]
    ];
    candles(ctx, charts, sets[period], text(ctx, 'شموع المؤشر الأول', 'First index candles'));
    candles(ctx, charts, sets[1 - period], text(ctx, 'شموع المؤشر الثاني', 'Second index candles'));
    return root;
  }

  H.layoutSamples = H.layoutSamples || {};
  H.layoutSamples.b = {
    drawings: {
      'data-notebook': notebook,
      'multitrack-editing': multitrack,
      'audio-mixer-grid': mixer,
      'sign-and-text': signText,
      'one-question': question,
      'reference-board': referenceBoard,
      'station-route': station,
      'departures-board': departures,
      'match-centre': match,
      'energy-flow': energy,
      'weather-radar': weather,
      'interactive-orbits': orbits,
      'live-market': market
    },
    css: `
      .hlb-sample { display: grid; gap: 0.85rem; color: var(--color-on-surface); font: var(--font-body, inherit); }
      .hlb-sample h3, .hlb-sample p, .hlb-sample figure { margin: 0; }
      .hlb-sample h3 { font-family: var(--font-heading, inherit); font-size: clamp(1.1rem, 3vw, 1.7rem); }
      .hlb-numeric, .hlb-formula, .hlb-departures td { font-family: var(--font-numerals, ui-monospace, monospace); font-variant-numeric: tabular-nums; }
      .hlb-controls { display: flex; flex-wrap: wrap; gap: 0.4rem; }
      .hlb-choice, .hlb-main-action { border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-on-surface); border-radius: var(--radius-md, 0.35rem); cursor: pointer; font: inherit; padding: 0.4rem 0.7rem; }
      .hlb-choice[aria-pressed="true"], .hlb-main-action { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }
      .hlb-choice:focus-visible, .hlb-main-action:focus-visible { outline: 2px solid var(--color-on-surface); outline-offset: 3px; }
      .hlb-main-action:disabled { opacity: 0.5; cursor: default; }
      .hlb-table { border-collapse: collapse; inline-size: 100%; font-size: 0.82rem; }
      .hlb-table th, .hlb-table td { text-align: start; padding: 0.45rem 0.35rem; border-block-end: 1px solid var(--color-border); }
      .hlb-table thead { background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); }
      .hlb-notebook { line-height: 1.6; }
      .hlb-formula { display: block; padding: 0.55rem; border: 1px solid var(--color-border); background: var(--color-surface); overflow-wrap: anywhere; }
      .hlb-notebook tbody td { border-inline: 1px solid var(--color-border); }
      .hlb-plot { min-block-size: 6.4rem; display: flex; justify-content: space-around; align-items: stretch; gap: 0.35rem; border-block-end: 1px solid var(--color-border); background: repeating-linear-gradient(to top, transparent 0 1.3rem, var(--color-border) 1.3rem calc(1.3rem + 1px)); }
      .hlb-plot-column { display: grid; flex: 0 1 10%; justify-items: center; align-items: end; grid-template-rows: 1fr auto; }
      .hlb-plot-bar { display: block; inline-size: 68%; block-size: var(--hlb-height); background: var(--color-primary); border-radius: 0.15rem 0.15rem 0 0; }
      .hlb-plot-column:nth-child(2n) .hlb-plot-bar { background: var(--color-chart-2, var(--color-secondary)); }
      .hlb-plot-index { display: block; background: var(--color-surface); font-size: 0.7rem; }
      .hlb-video { min-block-size: 7.6rem; position: relative; isolation: isolate; overflow: hidden; border: 1px solid var(--color-border); background: var(--color-background); display: flex; align-items: end; justify-content: space-between; gap: 0.5rem; padding: 0.5rem; }
      .hlb-video-scene { position: absolute; inset: 0; z-index: -1; background: radial-gradient(circle at 71% 27%, var(--color-chart-3, var(--color-secondary)) 0 11%, transparent 12%), linear-gradient(162deg, transparent 64%, var(--color-chart-1, var(--color-primary)) 65% 82%, transparent 83%), linear-gradient(9deg, var(--color-background) 28%, var(--color-primary) 29% 63%, var(--color-surface) 64%); }
      .hlb-video[data-frame="0"] .hlb-video-scene, .hlb-video[data-frame="1"] .hlb-video-scene { transform: scale(1.12) translateX(5%); }
      .hlb-video[data-frame="3"] .hlb-video-scene, .hlb-video[data-frame="4"] .hlb-video-scene { transform: scale(1.18) translateX(-4%); }
      .hlb-video-time, .hlb-video-label { background: var(--color-surface); color: var(--color-on-surface); padding: 0.25rem 0.4rem; }
      .hlb-tracks, .hlb-track { display: grid; gap: 0.35rem; }
      .hlb-track { grid-template-columns: minmax(3em, auto) 1fr; align-items: stretch; font-size: 0.75rem; }
      .hlb-track-label { align-self: center; font-weight: 700; }
      .hlb-track-parts { display: flex; gap: 0.25rem; min-inline-size: 0; position: relative; }
      .hlb-track-part { flex: 3; padding: 0.35rem; min-inline-size: 0; overflow-wrap: anywhere; background: color-mix(in srgb, var(--hlb-track-color, var(--color-primary)) 36%, var(--color-surface)); color: var(--color-on-surface); }
      .hlb-track-part:nth-child(2) { flex: 2; }
      .hlb-track[data-track="1"] { --hlb-track-color: var(--color-chart-2, var(--color-secondary)); }
      .hlb-track[data-track="2"] { --hlb-track-color: var(--color-chart-3, var(--color-secondary)); }
      .hlb-track[data-track="2"] .hlb-track-part { background-image: repeating-linear-gradient(90deg, transparent 0 4px, var(--color-border) 4px 6px); }
      .hlb-cursor { position: absolute; inset-block: -0.18rem; inline-size: 2px; background: var(--color-on-surface); pointer-events: none; }
      .hlb-channels { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.35rem; }
      .hlb-channel { display: grid; min-inline-size: 0; padding: 0.35rem; gap: 0.25rem; background: var(--color-surface); border: 1px solid var(--color-border); font-size: 0.7rem; text-align: center; overflow-wrap: anywhere; }
      .hlb-channel[data-channel="1"] { --hlb-channel-color: var(--color-chart-2, var(--color-secondary)); }
      .hlb-channel[data-channel="2"] { --hlb-channel-color: var(--color-chart-3, var(--color-secondary)); }
      .hlb-channel[data-channel="3"] { --hlb-channel-color: var(--color-chart-4, var(--color-primary)); }
      .hlb-clip { border: 1px solid var(--color-border); background: color-mix(in srgb, var(--hlb-channel-color, var(--color-primary)) 14%, var(--color-surface)); color: var(--color-on-surface); padding: 0.12rem; }
      .hlb-clip-active { box-shadow: inset 0 0 0 1px var(--hlb-channel-color, var(--color-primary)); font-weight: 700; }
      .hlb-meter { position: relative; margin-block-start: 0.25rem; block-size: 3rem; border: 1px solid var(--color-border); background: var(--color-background); }
      .hlb-meter-fill { position: absolute; inset: auto 23% 0; block-size: var(--hlb-level); background: repeating-linear-gradient(to top, var(--hlb-channel-color, var(--color-primary)) 0 0.25rem, transparent 0.25rem 0.31rem); }
      .hlb-sign-layout { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.65rem; }
      .hlb-sign-video { background: color-mix(in srgb, var(--color-primary) 85%, #091735); color: var(--color-on-primary); min-block-size: 7rem; overflow: hidden; display: grid; position: relative; place-items: end center; border-radius: var(--radius-md, 0.35rem); }
      .hlb-performer { position: relative; inline-size: min(80%, 9rem); block-size: 84%; }
      .hlb-performer i { position: absolute; display: block; }
      .hlb-performer-head { inset: 0 36% auto; aspect-ratio: 1; border-radius: 50%; background: var(--color-on-primary); }
      .hlb-performer-body { inset: 38% 22% 0; border-radius: 48% 48% 0 0; background: var(--color-on-primary); }
      .hlb-performer-arm-left, .hlb-performer-arm-right { inset: 45% 56% auto 0; border-radius: 1em; block-size: 17%; transform: rotate(-38deg); background: var(--color-on-primary); }
      .hlb-performer-arm-right { inset-inline: 51% 2%; transform: rotate(35deg); }
      .hlb-sign-video[data-pose="1"] .hlb-performer-arm-left { transform: rotate(33deg); }
      .hlb-sign-video[data-pose="1"] .hlb-performer-arm-right { transform: rotate(-32deg); }
      .hlb-caption { display: grid; align-content: center; border: 1px solid var(--color-border); border-radius: var(--radius-md, 0.35rem); padding: 0.55rem; line-height: 1.5; font-weight: 700; font-size: clamp(1rem, 3vw, 1.65rem); }
      .hlb-question { text-align: center; justify-items: center; padding: 0.9rem 0.45rem 0.25rem; gap: 1.05rem; }
      .hlb-question .hlb-controls { justify-content: center; }
      .hlb-question .hlb-choice { min-inline-size: 5.6em; }
      .hlb-progress { inline-size: min(70%, 16rem); block-size: 0.5rem; accent-color: var(--color-primary); }
      .hlb-reference { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.55rem; }
      .hlb-reference-tile { border: 1px solid var(--color-border); background: var(--color-surface); }
      .hlb-reference-art { aspect-ratio: 1.6; display: grid; place-items: center; background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); overflow: hidden; }
      .hlb-reference-art i { display: block; inline-size: 50%; block-size: 70%; border: 2px solid var(--color-primary); }
      .hlb-reference-art[data-art="0"] i { border-radius: 50% 50% 0 0; box-shadow: inset 0 0 0 4px var(--color-surface), inset 0 0 0 6px var(--color-primary); }
      .hlb-reference-art[data-art="1"] i { transform: skew(-14deg); background: repeating-linear-gradient(90deg, transparent 0 13%, var(--color-primary) 13% 16%); }
      .hlb-reference-art[data-art="2"] i { aspect-ratio: 1; inline-size: 32%; block-size: auto; transform: rotate(45deg); background: repeating-linear-gradient(0deg, transparent 0 23%, var(--color-primary) 24% 27%); }
      .hlb-reference-art[data-art="3"] i { inline-size: 65%; outline: 1px solid var(--color-primary); outline-offset: -0.45rem; }
      .hlb-reference-tile figcaption { display: grid; padding: 0.45rem; gap: 0.1rem; font-size: 0.8rem; }
      .hlb-reference-tile figcaption span { color: var(--color-muted-text); }
      .hlb-route-diagram { min-block-size: 7.6rem; position: relative; overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md, 0.35rem); direction: ltr; }
      .hlb-route-line { position: absolute; inset: 36% 11% auto; block-size: 6px; border-radius: 0.3em; background: var(--color-chart-1, var(--color-primary)); }
      .hlb-route-line[data-line="1"] { inset: 21% 48% 20% auto; inline-size: 6px; block-size: auto; background: var(--color-chart-2, var(--color-secondary)); }
      .hlb-route-line[data-line="2"] { inset: 71% 11% auto 51%; background: var(--color-chart-2, var(--color-secondary)); }
      .hlb-route-diagram[data-route="0"] .hlb-route-line:not([data-line="0"]), .hlb-route-diagram[data-route="1"] .hlb-route-line[data-line="0"] { opacity: 0.36; }
      .hlb-route-stop { position: absolute; inset: calc(36% + 1.2rem) auto auto 11%; color: var(--color-on-surface); font-size: 0.72rem; font-weight: 700; }
      .hlb-route-stop::before { content: ''; position: absolute; inset: -1.3rem auto auto 0; inline-size: 0.75rem; block-size: 0.75rem; border: 2px solid var(--color-on-surface); background: var(--color-surface); border-radius: 50%; }
      .hlb-route-stop[data-stop="1"] { left: 51%; }
      .hlb-route-stop[data-stop="1"]::before { box-shadow: 0 0 0 2px var(--color-surface); }
      .hlb-route-stop[data-stop="2"] { top: calc(71% + 0.65rem); left: auto; right: 11%; }
      .hlb-route-stop[data-stop="2"]::before { inset: -0.77rem 0 auto auto; }
      .hlb-station-info { font-weight: 700; font-size: 0.82rem; }
      .hlb-departures .hlb-table { font-size: clamp(0.65rem, 2vw, 0.95rem); }
      .hlb-departures td:nth-child(2) { font-size: 1.12em; font-weight: 700; }
      .hlb-departures td:nth-child(3), .hlb-departures tbody tr:first-child td:last-child { font-weight: 700; color: var(--color-primary); }
      .hlb-departures tbody tr:nth-child(odd) { background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }
      .hlb-score { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 0.5rem; text-align: center; padding: 0.7rem 0.25rem; border-block: 2px solid var(--color-primary); font-weight: 700; }
      .hlb-score bdi { font-size: clamp(1.6rem, 5vw, 3rem); color: var(--color-on-primary); background: var(--color-primary); padding: 0.15em 0.28em; }
      .hlb-match .hlb-controls { justify-content: space-between; background: linear-gradient(var(--color-border), var(--color-border)) center/100% 2px no-repeat; }
      .hlb-match .hlb-choice { border-radius: 0; }
      .hlb-energy-diagram { display: grid; grid-template-columns: minmax(0, 1fr) minmax(2rem, 1.25fr) minmax(0, 1fr); align-items: center; gap: 0.2rem; min-block-size: 7rem; }
      .hlb-energy-origin, .hlb-energy-destination { display: grid; gap: 0.15rem; padding: 0.35rem; border: 1px solid var(--color-border); background: var(--color-surface); font-size: 0.8rem; overflow-wrap: anywhere; }
      .hlb-energy-origin { border-inline-start: 3px solid var(--color-primary); }
      .hlb-energy-destination:first-child { border-inline-end: 3px solid var(--color-primary); }
      .hlb-energy-destination:last-child { border-inline-end: 3px solid var(--color-secondary); }
      .hlb-energy-ends { display: grid; gap: 0.6rem; }
      .hlb-energy-branches { inline-size: 100%; block-size: 6rem; position: relative; }
      .hlb-energy-branches i { position: absolute; inset: 0; background: var(--color-primary); clip-path: polygon(0 37%, 38% 37%, 72% 10%, 100% 10%, 100% 34%, 76% 34%, 43% 57%, 0 57%); }
      .hlb-energy-branches i + i { background: var(--color-secondary); clip-path: polygon(0 61%, 44% 61%, 74% 72%, 100% 72%, 100% 84%, 72% 84%, 43% 70%, 0 70%); }
      .hlb-energy-diagram[data-period="1"] i:first-child { transform: scaleY(0.77); }
      .hlb-energy-diagram[data-period="1"] i + i { transform: scaleY(1.16); }
      .hlb-energy-diagram:dir(rtl) .hlb-energy-branches { transform: scaleX(-1); }
      .hlb-weather-map { block-size: 8rem; position: relative; overflow: hidden; isolation: isolate; background: linear-gradient(135deg, var(--color-surface) 0 33%, transparent 34%), repeating-linear-gradient(65deg, var(--color-border) 0 1px, transparent 1px 1.2rem), var(--color-background); border: 1px solid var(--color-border); }
      .hlb-weather-band { position: absolute; inset: 12% 18% 14% 6%; background: radial-gradient(ellipse at 58% 48%, var(--color-chart-4, var(--color-secondary)) 0 12%, var(--color-chart-2, var(--color-primary)) 14% 26%, transparent 55%), radial-gradient(ellipse at 44% 47%, var(--color-chart-3, var(--color-secondary)) 12% 43%, transparent 64%); opacity: 0.85; transform: rotate(-22deg); }
      .hlb-weather-map[data-reading="0"] i { transform: translateX(-15%) rotate(-25deg); }
      .hlb-weather-map[data-reading="2"] i { transform: translateX(14%) rotate(-20deg); }
      .hlb-weather-city { position: absolute; inset: auto 0.4rem 0.4rem auto; padding: 0.15rem 0.3rem; background: var(--color-surface); color: var(--color-on-surface); font-size: 0.72rem; }
      .hlb-weather-legend { display: flex; gap: 0.45rem; align-items: center; font-size: 0.75rem; }
      .hlb-weather-legend i { block-size: 0.4rem; inline-size: 35%; background: linear-gradient(90deg, var(--color-chart-3, var(--color-secondary)), var(--color-chart-2, var(--color-primary)), var(--color-chart-4, var(--color-secondary))); border-radius: 1rem; }
      .hlb-orbit-diagram { position: relative; min-block-size: 9.5rem; overflow: hidden; direction: ltr; background: radial-gradient(circle at 30% 17%, var(--color-border) 1px, transparent 1.5px) 0 0 / 2.6rem 2rem, var(--color-background); }
      .hlb-orbit-star, .hlb-orbit-ring { position: absolute; inset: 50% auto auto 50%; transform: translate(-50%, -50%) rotate(-11deg); }
      .hlb-orbit-star { border-radius: 50%; inline-size: 0.9rem; aspect-ratio: 1; background: var(--color-chart-2, var(--color-secondary)); }
      .hlb-orbit-ring { inline-size: calc(27% + var(--hlb-orbit) * 21%); block-size: calc(22% + var(--hlb-orbit) * 20%); border: 1px solid var(--color-border); border-radius: 50%; }
      .hlb-orbit-ring[data-active="true"] { border-color: var(--color-primary); }
      .hlb-orbit-planet { position: absolute; inset: 3% 14% auto auto; inline-size: 0.62rem; aspect-ratio: 1; border-radius: 50%; background: var(--color-chart-3, var(--color-secondary)); }
      .hlb-orbit-label { position: absolute; inset: -0.6rem auto auto -0.38rem; transform: translateX(-100%) rotate(11deg); background: var(--color-surface); padding: 0.08rem 0.25rem; color: var(--color-on-surface); font-style: normal; font-size: 0.71rem; }
      .hlb-market-panels { display: grid; grid-template-columns: minmax(5.5rem, 2fr) minmax(0, 5fr); gap: 0.4rem; }
      .hlb-market .hlb-table th, .hlb-market .hlb-table td { padding-inline: 0.2rem; }
      .hlb-market .hlb-table { font-size: 0.68rem; }
      .hlb-market-charts { display: grid; gap: 0.45rem; }
      .hlb-market-chart { display: flex; justify-content: space-around; background: repeating-linear-gradient(to top, transparent 0 24%, var(--color-border) 24.4% 25%), var(--color-surface); border: 1px solid var(--color-border); block-size: 4.3rem; }
      .hlb-candle { position: relative; display: block; inline-size: 10%; --hlb-candle-color: var(--color-danger, var(--color-chart-2, var(--color-secondary))); }
      .hlb-candle[data-rise="true"] { --hlb-candle-color: var(--color-success, var(--color-chart-1, var(--color-primary))); }
      .hlb-candle::before { content: ''; position: absolute; inset: var(--hlb-top) 49% var(--hlb-bottom); inline-size: 2px; background: var(--hlb-candle-color); }
      .hlb-candle::after { content: ''; position: absolute; inset: calc(var(--hlb-top) + (100% - var(--hlb-top) - var(--hlb-bottom)) * var(--hlb-close) / 100%) 17% calc(var(--hlb-bottom) + (100% - var(--hlb-top) - var(--hlb-bottom)) * var(--hlb-open) / 100%); min-block-size: 4px; border: 1px solid var(--hlb-candle-color); background: var(--color-surface); }
      .hlb-candle[data-rise="true"]::after { background: var(--hlb-candle-color); }
    `
  };
})();

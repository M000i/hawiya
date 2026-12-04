/* Attachment, disclosure, result navigation and activity examples for the design detail gallery. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Hawiya = root.Hawiya || {}).designDetailNavigation = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function words(ar, en) {
    return { ar: ar, en: en };
  }

  function button(ctx, label, primary) {
    var b = ctx.el('button', primary ? 'hdn-button hdn-primary' : 'hdn-button', ctx.t(label));
    b.type = 'button';
    return b;
  }

  function status(ctx) {
    var node = ctx.el('p', 'hdn-note hdn-status');
    node.setAttribute('role', 'status');
    return node;
  }

  function hiddenWhen(node, hidden) {
    node.hidden = hidden;
  }

  function renderAttachments(ctx, preset) {
    var single = preset === 'single-file';
    var root = ctx.el('div', 'hdn-stack');
    var drop = ctx.el('div', 'hdn-attach-panel hdn-stack');
    var label = single ? words('مرفق واحد', 'Single attachment') : words('مرفقات المشروع', 'Project attachments');
    var select = button(ctx, single ? words('اختَر ملفًا', 'Choose a file') : words('اختَر ملفات', 'Choose files'), true);
    var sample = button(ctx, words('جرّب بملف تجريبي', 'Try a sample file'));
    var controls = ctx.el('div', 'hdn-row');
    controls.append(select, sample);
    var input = ctx.el('input');
    input.type = 'file';
    input.multiple = !single;
    input.hidden = true;

    var limit = 5 * 1024 * 1024;
    var hint =
      preset === 'drop-zone'
        ? words(
            'أفلِت الملفات هنا أو اخترها. الحد ٥ م.ب. لكل ملف.',
            'Drop files here or choose them. Up to 5 MB per file.'
          )
        : words('الحد ٥ م.ب. لكل ملف.', 'Up to 5 MB per file.');
    var note = ctx.el('p', 'hdn-note', ctx.t(hint));
    var queue = ctx.el('ul', 'hdn-stack hdn-list');
    queue.setAttribute('aria-label', ctx.t(label));
    var announcement = status(ctx);
    var empty = ctx.el('p', 'hdn-note', ctx.t(words('لا توجد مرفقات بعد.', 'No attachments yet.')));
    var entries = [];
    var examples = 0;
    drop.append(ctx.el('h4', '', ctx.t(label)), note, input, controls);
    root.append(drop, empty, queue, announcement);

    function updateEmpty() {
      empty.hidden = entries.length > 0;
    }

    function stop(entry) {
      window.clearInterval(entry.timer);
      entry.timer = undefined;
    }

    function remove(entry) {
      stop(entry);
      entries = entries.filter(function (item) {
        return item !== entry;
      });
      entry.item.remove();
      updateEmpty();
    }

    function showPreview(entry) {
      if (!/^image\/(png|jpeg|gif|webp|avif)$/i.test(entry.file.type)) return;
      var reader = new window.FileReader();
      reader.addEventListener('load', function () {
        if (!entry.item.isConnected) return;
        var preview = ctx.el('img', 'hdn-file-image');
        preview.alt = '';
        preview.src = reader.result;
        entry.preview.replaceChildren(preview);
      });
      reader.readAsDataURL(entry.file);
    }

    function state(entry, next, focusControl) {
      entry.state.textContent = ctx.t(
        next === 'progress'
          ? words('جارٍ تجهيز المرفق…', 'Preparing attachment…')
          : next === 'stopped'
            ? words('توقّف التجهيز. تقدر تعيد المحاولة.', 'Preparation stopped. You can retry.')
            : words('جاهز في المثال', 'Ready in the example')
      );
      hiddenWhen(entry.progress, next !== 'progress');
      hiddenWhen(entry.cancel, next !== 'progress');
      hiddenWhen(entry.retry, next !== 'stopped');
      if (focusControl) (next === 'stopped' ? entry.retry : entry.cancel).focus();
    }

    function start(entry, moveFocus) {
      stop(entry);
      entry.progress.value = 0;
      state(entry, 'progress', moveFocus);
      entry.timer = window.setInterval(function () {
        if (!entry.item.isConnected) {
          stop(entry);
          return;
        }
        entry.progress.value += 10;
        if (entry.progress.value >= 100) {
          var active = entry.item.getRootNode().activeElement;
          stop(entry);
          state(entry, 'ready', false);
          showPreview(entry);
          announcement.textContent = ctx.t(words('المرفق جاهز في المثال.', 'The attachment is ready in the example.'));
          if (active === entry.cancel) entry.remove.focus();
        }
      }, 180);
    }

    function add(file) {
      if (file.size > limit) {
        announcement.textContent = ctx.t(
          words('الملف أكبر من ٥ م.ب. اختَر ملفًا أصغر.', 'This file exceeds 5 MB. Choose a smaller file.')
        );
        return;
      }
      if (single) entries.slice().forEach(remove);
      var item = ctx.el('li', 'hdn-card hdn-stack hdn-file');
      var title = ctx.el('strong', 'hdn-file-name', file.name);
      title.dir = 'auto';
      var size = new Intl.NumberFormat(ctx.t(words('ar', 'en')), { maximumFractionDigits: 1 }).format(
        Math.max(0.1, file.size / 1024)
      );
      var meta = ctx.el('small', 'hdn-note', size + ctx.t(words(' ك.ب.', ' KB')));
      var preview = ctx.el('div', 'hdn-file-preview');
      var label = ctx.el('small', 'hdn-note');
      var progress = ctx.el('progress', 'hdn-progress');
      progress.max = 100;
      progress.setAttribute('aria-label', ctx.t(words('تقدّم تجهيز المرفق', 'Attachment preparation progress')));
      var actions = ctx.el('div', 'hdn-row');
      var cancel = button(ctx, words('إيقاف', 'Stop'));
      var retry = button(ctx, words('إعادة المحاولة', 'Retry'));
      var removeButton = button(ctx, words('إزالة', 'Remove'));
      var entry = {
        file: file,
        item: item,
        preview: preview,
        state: label,
        progress: progress,
        cancel: cancel,
        retry: retry,
        remove: removeButton
      };
      actions.append(cancel, retry, removeButton);
      item.append(title, meta, preview, label, progress, actions);
      entries.push(entry);
      queue.append(item);
      updateEmpty();

      cancel.addEventListener('click', function () {
        stop(entry);
        state(entry, 'stopped', true);
        announcement.textContent = label.textContent;
      });
      retry.addEventListener('click', function () {
        announcement.textContent = '';
        start(entry, true);
      });
      removeButton.addEventListener('click', function () {
        remove(entry);
        announcement.textContent = ctx.t(words('أُزيل المرفق.', 'Attachment removed.'));
        select.focus();
      });
      start(entry, false);
    }

    function receive(files) {
      announcement.textContent = '';
      Array.from(files)
        .slice(0, single ? 1 : undefined)
        .forEach(add);
    }

    select.addEventListener('click', function () {
      input.click();
    });
    input.addEventListener('change', function () {
      receive(input.files);
      input.value = '';
    });
    sample.addEventListener('click', function () {
      examples += 1;
      var filename = ctx.t(words('ملاحظات التصميم', 'Design notes')) + (examples > 1 ? ' ' + examples : '') + '.txt';
      receive([
        new window.File([ctx.t(words('ملاحظات مشروع تجريبي.', 'Sample project notes.'))], filename, {
          type: 'text/plain'
        })
      ]);
    });
    drop.addEventListener('dragover', function (event) {
      if (event.dataTransfer.types.includes('Files')) {
        event.preventDefault();
        if (preset === 'drop-zone') drop.dataset.dragging = '';
      }
    });
    drop.addEventListener('dragleave', function (event) {
      if (!drop.contains(event.relatedTarget)) delete drop.dataset.dragging;
    });
    drop.addEventListener('drop', function (event) {
      event.preventDefault();
      delete drop.dataset.dragging;
      receive(event.dataTransfer.files);
    });
    return root;
  }

  function renderHelp(ctx, preset) {
    var root = ctx.el('div', 'hdn-stack');
    var field = ctx.el('div', 'hdn-stack');
    var nameId = 'hdn-help-name';
    var helpTitle = words('كيف يظهر الاسم؟', 'How does the name appear?');
    var heading = ctx.el('div', 'hdn-row');
    var label = ctx.el('label', '', ctx.t(words('الاسم الظاهر للطلب', 'Order display name')));
    label.htmlFor = nameId;
    var trigger = button(ctx, words('مساعدة', 'Help'));
    trigger.classList.add('hdn-help-trigger');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'hdn-help-extra');
    heading.append(label, trigger);
    var input = ctx.el('input', 'hdn-input');
    input.id = nameId;
    input.type = 'text';
    input.placeholder = ctx.t(words('مثل طلب الفرع الرئيسي', 'For example, Main branch order'));
    var tip = ctx.el(
      'p',
      'hdn-note hdn-tooltip',
      ctx.t(words('اسم مختصر يظهر في قائمة الطلبات.', 'A short name shown in the order list.'))
    );
    tip.id = 'hdn-help-hint';
    tip.setAttribute('role', preset === 'tooltip' ? 'tooltip' : 'note');
    tip.hidden = preset === 'tooltip';
    (preset === 'tooltip' ? trigger : input).setAttribute('aria-describedby', tip.id);

    var extra = ctx.el('div', 'hdn-card hdn-stack hdn-help-extra');
    extra.id = 'hdn-help-extra';
    extra.hidden = true;
    var title = ctx.el('h4', '', ctx.t(helpTitle));
    var explainer = ctx.el(
      'p',
      '',
      ctx.t(
        words(
          'اختَر اسمًا يسهل تمييزه في القائمة. يظهر الاسم للزملاء عند فتح الطلب ومتابعته.',
          'Choose a name that is easy to spot. Colleagues see it when they open and track the order.'
        )
      )
    );
    var close = button(ctx, words('أغلق المساعدة', 'Close help'));
    extra.append(title, explainer, close);

    var saved = status(ctx);
    var check = button(ctx, words('اعرض الاسم', 'Show name'), true);
    check.addEventListener('click', function () {
      saved.textContent = input.value.trim()
        ? ctx.t(words('الاسم في القائمة: ', 'Name in the list: ')) + input.value.trim()
        : ctx.t(words('اكتب اسمًا للاطّلاع على النتيجة.', 'Enter a name to see the result.'));
    });

    var hovered = false;
    var focused = false;
    var dismissed = false;

    function updateTip() {
      if (preset === 'tooltip') tip.hidden = !(hovered || focused) || dismissed || !extra.hidden;
    }

    if (preset === 'tooltip') {
      trigger.addEventListener('focus', function () {
        focused = true;
        dismissed = false;
        updateTip();
      });
      trigger.addEventListener('blur', function () {
        focused = false;
        updateTip();
      });
      heading.addEventListener('pointerenter', function () {
        hovered = true;
        dismissed = false;
        updateTip();
      });
      heading.addEventListener('pointerleave', function () {
        hovered = false;
        updateTip();
      });
    }

    function showHelp(open, restoreFocus) {
      extra.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      updateTip();
      if (restoreFocus) trigger.focus();
    }

    trigger.addEventListener('click', function () {
      showHelp(extra.hidden, false);
    });
    close.addEventListener('click', function () {
      dismissed = true;
      showHelp(false, true);
    });
    root.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (!extra.hidden) {
        dismissed = true;
        showHelp(false, true);
      } else if (preset === 'tooltip' && !tip.hidden) {
        dismissed = true;
        updateTip();
      } else return;
      event.stopPropagation();
    });

    if (preset === 'tooltip') heading.append(tip);
    field.append(heading, input);
    if (preset !== 'tooltip') field.append(tip);
    root.append(field, extra, check, saved);
    return root;
  }

  var SPECS = [
    {
      name: words('الخامة', 'Material'),
      description: words('قماش قطني قابل للغسل.', 'Washable cotton fabric.')
    },
    {
      name: words('العناية', 'Care'),
      description: words('يُغسل على البارد ويُجفّف في الهواء.', 'Wash cold and air dry.')
    },
    {
      name: words('الضمان', 'Warranty'),
      description: words(
        'يشمل الضمان عيوب التصنيع لمدة سنة.',
        'The warranty covers manufacturing defects for one year.'
      )
    }
  ];

  function renderCollapsible(ctx, preset) {
    var root = ctx.el('div', 'hdn-stack hdn-collapsible');
    var multiple = preset !== 'single';
    var controls = ctx.el('div', 'hdn-row');
    var count = ctx.el('p', 'hdn-note');
    var sections = SPECS.map(function (spec, index) {
      var section = ctx.el('details', preset === 'cards' ? 'hdn-card hdn-disclosure' : 'hdn-disclosure');
      section.open = index === 0;
      if (!multiple) section.name = 'hdn-specs';
      section.append(ctx.el('summary', '', ctx.t(spec.name)), ctx.el('p', '', ctx.t(spec.description)));
      root.append(section);
      return section;
    });

    function refresh() {
      var open = sections.filter(function (section) {
        return section.open;
      }).length;
      count.textContent =
        ctx.t(words('الأقسام المفتوحة: ', 'Open sections: ')) +
        new Intl.NumberFormat(ctx.t(words('ar', 'en'))).format(open);
    }

    sections.forEach(function (section) {
      section.addEventListener('toggle', function () {
        if (!multiple && section.open)
          sections.forEach(function (other) {
            if (other !== section) other.open = false;
          });
        refresh();
      });
    });

    if (multiple) {
      var expand = button(ctx, words('افتح الكل', 'Expand all'));
      expand.addEventListener('click', function () {
        sections.forEach(function (section) {
          section.open = true;
        });
      });
      controls.append(expand);
    }
    var collapse = button(ctx, words('اطوِ الكل', 'Collapse all'));
    collapse.addEventListener('click', function () {
      sections.forEach(function (section) {
        section.open = false;
      });
    });
    controls.append(collapse);
    root.prepend(controls);
    root.append(count);
    refresh();
    return root;
  }

  var RESULTS = [
    words('دليل المكوّنات', 'Component guide'),
    words('أمثلة الألوان', 'Color examples'),
    words('قائمة الأنماط', 'Pattern list'),
    words('نماذج صفحات المنتجات', 'Product page examples'),
    words('معاينات اللوحات', 'Dashboard previews'),
    words('مكتبة الوسائط', 'Media library'),
    words('أمثلة النماذج', 'Form examples'),
    words('دليل التباعد', 'Spacing guide'),
    words('حالات التنقّل', 'Navigation states')
  ];

  function renderPagination(ctx, preset) {
    var root = ctx.el('div', 'hdn-stack');
    var list = ctx.el('ul', 'hdn-list hdn-results');
    var indicator = status(ctx);
    indicator.classList.add('hdn-pagination-status');
    var nav = ctx.el('nav', 'hdn-row');
    nav.setAttribute('aria-label', ctx.t(words('التنقّل بين النتائج', 'Result navigation')));
    var format = new Intl.NumberFormat(ctx.t(words('ar', 'en')));
    var total = 3;
    var page = 1;
    var size = 3;
    root.append(ctx.el('h4', '', ctx.t(words('نتائج مكتبة التصميم', 'Design library results'))), list, indicator, nav);

    function renderResults() {
      var first = preset === 'load-more' ? 0 : (page - 1) * size;
      var last = page * size;
      list.replaceChildren(
        ...RESULTS.slice(first, last).map(function (result) {
          return ctx.el('li', '', ctx.t(result));
        })
      );
      indicator.textContent =
        ctx.t(words('النتائج ', 'Results ')) +
        format.format(first + 1) +
        '–' +
        format.format(last) +
        ctx.t(words(' من ', ' of ')) +
        format.format(RESULTS.length);
    }

    if (preset === 'load-more') {
      var more = button(ctx, words('اعرض المزيد', 'Load more'), true);
      more.addEventListener('click', function () {
        page += 1;
        renderResults();
        if (page === total) {
          more.disabled = true;
          indicator.tabIndex = -1;
          indicator.focus();
        }
      });
      nav.append(more);
    } else {
      var previous = button(ctx, words('السابق', 'Previous'));
      var next = button(ctx, words('التالي', 'Next'));
      var pages = [];
      var counter = ctx.el('span', 'hdn-note');
      nav.append(previous);
      if (preset === 'numbered') {
        for (var index = 1; index <= total; index += 1) {
          var pageButton = button(ctx, words(format.format(index), format.format(index)));
          pageButton.dataset.page = String(index);
          pageButton.setAttribute('aria-label', ctx.t(words('صفحة ', 'Page ')) + format.format(index));
          pageButton.addEventListener('click', function (event) {
            jump(Number(event.currentTarget.dataset.page), event.currentTarget);
          });
          pages.push(pageButton);
          nav.append(pageButton);
        }
      } else nav.append(counter);
      nav.append(next);

      function refreshControls() {
        previous.disabled = page === 1;
        next.disabled = page === total;
        pages.forEach(function (pageButton) {
          if (Number(pageButton.dataset.page) === page) pageButton.setAttribute('aria-current', 'page');
          else pageButton.removeAttribute('aria-current');
        });
        counter.textContent =
          ctx.t(words('صفحة ', 'Page ')) + format.format(page) + ctx.t(words(' من ', ' of ')) + format.format(total);
      }

      function jump(to, trigger) {
        page = Math.max(1, Math.min(total, to));
        renderResults();
        refreshControls();
        if (trigger.disabled) (pages[page - 1] || (trigger === previous ? next : previous)).focus();
      }

      previous.addEventListener('click', function () {
        jump(page - 1, previous);
      });
      next.addEventListener('click', function () {
        jump(page + 1, next);
      });
      refreshControls();
    }
    renderResults();
    return root;
  }

  var DAYS = [
    {
      label: words('اليوم', 'Today'),
      events: [
        { type: 'shipping', label: words('الطلب في الطريق', 'Order in transit'), time: '10:30', phase: 'current' },
        { type: 'team', label: words('أضاف الفريق ملاحظة', 'Team added a note'), time: '09:15' }
      ]
    },
    {
      label: words('أمس', 'Yesterday'),
      events: [
        { type: 'shipping', label: words('تجهيز الطلب', 'Order prepared'), time: '15:20', phase: 'done' },
        { type: 'shipping', label: words('استلام الطلب', 'Order received'), time: '11:40', phase: 'done' },
        { type: 'team', label: words('تمت مراجعة التفاصيل', 'Details reviewed'), time: '10:05' }
      ]
    }
  ];

  function renderTimeline(ctx, preset) {
    var root = ctx.el('div', 'hdn-stack');
    var filterBar = ctx.el('div', 'hdn-row');
    var feed = ctx.el('div', 'hdn-stack');
    var count = status(ctx);
    var active = preset === 'status-tracking' ? 'shipping' : 'all';
    var showOlder = preset !== 'by-day';
    var more = button(ctx, words('اعرض نشاط أمس', 'Show yesterday’s activity'));
    more.setAttribute('aria-expanded', String(showOlder));
    more.setAttribute('aria-controls', 'hdn-timeline-feed');
    feed.id = 'hdn-timeline-feed';
    root.append(ctx.el('h4', '', ctx.t(words('نشاط الطلب', 'Order activity'))), filterBar, count, feed);
    if (preset === 'by-day') root.append(more);
    else filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', ctx.t(words('تصفية النشاط', 'Filter activity')));
    var filters = [
      ['all', words('الكل', 'All')],
      ['shipping', words('الشحن', 'Shipping')],
      ['team', words('الفريق', 'Team')]
    ];
    var buttons =
      preset === 'by-day'
        ? []
        : filters.map(function (filter) {
            var key = filter[0];
            var b = button(ctx, filter[1]);
            b.dataset.filter = key;
            b.addEventListener('click', function () {
              active = key;
              paint();
            });
            filterBar.append(b);
            return b;
          });
    filterBar.hidden = buttons.length === 0;

    function eventItem(event) {
      var li = ctx.el('li', 'hdn-timeline-event');
      var body = ctx.el('div');
      var title = ctx.el('strong', '', ctx.t(event.label));
      var time = ctx.el('time', 'hdn-note', event.time);
      time.dateTime = event.time;
      time.dir = 'ltr';
      body.append(title, ctx.el('br'), time);
      if (preset === 'status-tracking' && event.phase) {
        var stage = ctx.el(
          'small',
          'hdn-stage',
          ctx.t(event.phase === 'current' ? words('المرحلة الحالية', 'Current stage') : words('مكتمل', 'Completed'))
        );
        if (event.phase === 'current') li.setAttribute('aria-current', 'step');
        li.dataset.phase = event.phase;
        body.append(stage);
      }
      li.append(body);
      return li;
    }

    function paint() {
      var total = 0;
      var groups = DAYS.slice(0, showOlder ? 2 : 1).map(function (day) {
        return {
          label: day.label,
          events: day.events.filter(function (event) {
            return active === 'all' || active === event.type;
          })
        };
      });
      feed.replaceChildren();
      if (preset === 'status-tracking') {
        var path = ctx.el('ol', 'hdn-list hdn-timeline');
        groups
          .flatMap(function (group) {
            return group.events;
          })
          .reverse()
          .forEach(function (event) {
            total += 1;
            path.append(eventItem(event));
          });
        feed.append(path);
      } else {
        groups.forEach(function (day) {
          if (!day.events.length) return;
          total += day.events.length;
          var events = ctx.el('ol', 'hdn-list hdn-timeline');
          events.append(...day.events.map(eventItem));
          feed.append(ctx.el('h5', '', ctx.t(day.label)), events);
        });
      }
      count.textContent =
        ctx.t(words('الأحداث المعروضة: ', 'Events shown: ')) +
        new Intl.NumberFormat(ctx.t(words('ar', 'en'))).format(total);
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.filter === active));
      });
    }

    more.addEventListener('click', function () {
      showOlder = !showOlder;
      more.setAttribute('aria-expanded', String(showOlder));
      more.textContent = ctx.t(
        showOlder
          ? words('أخفِ نشاط أمس', 'Hide yesterday’s activity')
          : words('اعرض نشاط أمس', 'Show yesterday’s activity')
      );
      paint();
    });
    paint();
    return root;
  }

  function option(id, ar, en, helpAr, helpEn) {
    return { id: id, label: words(ar, en), guidance: words(helpAr, helpEn) };
  }

  return [
    {
      id: 'file-attachments',
      label: words('رفع الملفات والمرفقات', 'File uploads and attachments'),
      options: [
        option(
          'drop-zone',
          'منطقة إسقاط',
          'Drop zone',
          'اجمع اختيار الملفات والسحب في منطقة واحدة. اعرض حالة كل مرفق وأزرار الإيقاف والإزالة وإعادة المحاولة.',
          'Offer file selection and dropping in the same area. Show per-file progress, stop, remove and retry actions.'
        ),
        option(
          'attachment-list',
          'قائمة مرفقات',
          'Attachment list',
          'ابدأ بزر اختيار ملفات وقائمة تحتفظ بأكثر من مرفق. اعرض الاسم والحجم والمعاينة متى أمكن.',
          'Start with a file picker and a list that keeps multiple attachments. Show name, size and preview where available.'
        ),
        option(
          'single-file',
          'مرفق واحد',
          'Single attachment',
          'اعرض بطاقة لمرفق واحد يستبدله الملف التالي، مع معاينة وأزرار بسيطة لتعديل المرفق أو إزالته.',
          'Use one attachment card, replace it when another file is picked, and provide preview and removal.'
        )
      ],
      render: renderAttachments
    },
    {
      id: 'contextual-help',
      label: words('التلميحات والمساعدة بجانب الحقل', 'Tooltips and contextual help'),
      options: [
        option(
          'tooltip',
          'تلميح عند التركيز',
          'Focus tooltip',
          'اعرض شرحًا قصيرًا عند التركيز على زر المساعدة، مع إمكانية إغلاقه بمفتاح Escape وفتح شرح أطول بالنقر.',
          'Show a short hint on keyboard focus. Let Escape dismiss it and let a click open longer guidance.'
        ),
        option(
          'disclosure',
          'شرح قابل للفتح',
          'Expandable help',
          'ضع تلميحًا قصيرًا بجانب الحقل، وافتح التفاصيل عند الطلب مع إرجاع التركيز لزر المساعدة عند إغلاقها.',
          'Keep a brief hint near the field and reveal detailed help on request. Restore focus to the help button when closed.'
        ),
        option(
          'inline',
          'تلميح دائم',
          'Persistent field hint',
          'أبقِ التلميح ظاهرًا تحت الحقل، وضع التوضيح الإضافي في مساحة قابلة للفتح في نفس السياق.',
          'Keep the field hint visible below the input and reveal supplementary guidance in the same context.'
        )
      ],
      render: renderHelp
    },
    {
      id: 'collapsible-sections',
      label: words('أقسام قابلة للطي', 'Collapsible sections'),
      options: [
        option(
          'single',
          'قسم واحد مفتوح',
          'One section open',
          'اطوِ القسم السابق عند فتح قسم آخر، ودع المستخدم يطوي الجميع عند الحاجة.',
          'Close the previous section when opening another and allow all sections to be closed.'
        ),
        option(
          'multiple',
          'عدة أقسام مفتوحة',
          'Multiple sections open',
          'اترك كل قسم مستقلًا، وأتح فتح الجميع وطيّهم لتسهيل المقارنة بين المواصفات.',
          'Let sections expand independently and provide expand-all and collapse-all actions.'
        ),
        option(
          'cards',
          'بطاقات مستقلة',
          'Separate cards',
          'اعرض كل قسم قابل للطي داخل بطاقة بحدود مستقلة، مع السماح بإبقاء عدة بطاقات مفتوحة.',
          'Give each disclosure a separate card boundary and allow more than one card to stay open.'
        )
      ],
      render: renderCollapsible
    },
    {
      id: 'result-pagination',
      label: words('التنقّل بين النتائج', 'Result pagination'),
      options: [
        option(
          'numbered',
          'صفحات مرقّمة',
          'Numbered pages',
          'ميّز رقم الصفحة الحالية، وأتِح القفز إلى أي صفحة ظاهرة أو الانتقال للسابق والتالي.',
          'Identify the current page and allow direct navigation to any visible page or to the next or previous page.'
        ),
        option(
          'load-more',
          'اعرض المزيد',
          'Load more',
          'ألحِق النتائج الجديدة بالقائمة مع تحديث العدد، وأوقِف زر «اعرض المزيد» حين تصل للنهاية.',
          'Append new results, update the displayed count and disable Load more at the end.'
        ),
        option(
          'previous-next',
          'السابق والتالي',
          'Previous and next',
          'اختصر التنقّل إلى زري السابق والتالي مع مؤشر الصفحة من الإجمالي، وعطّل الزر عند طرف القائمة.',
          'Use previous and next controls with the current and total page counts, and disable the appropriate control at each end.'
        )
      ],
      render: renderPagination
    },
    {
      id: 'activity-timeline',
      label: words('سجل النشاط والتتبّع', 'Activity and tracking'),
      options: [
        option(
          'by-day',
          'نشاط مجمّع حسب اليوم',
          'Grouped by day',
          'جمّع النشاط تحت عناوين الأيام، وأتِح إظهار الأيام الأقدم مع الوقت بجانب كل حدث.',
          'Group activity by day, show event times, and provide a way to reveal older activity.'
        ),
        option(
          'status-tracking',
          'مسار حالة الطلب',
          'Order tracking',
          'اعرض التقدّم بترتيب زمني، واكتب المرحلة الحالية والمكتملة بجانب العلامات البصرية.',
          'Show progress in chronological order and label the current and completed stages next to the visual markers.'
        ),
        option(
          'filtered-feed',
          'سجل قابل للتصفية',
          'Filterable feed',
          'اجعل نوع النشاط قابلًا للتصفية، وأظهر عدد الأحداث الناتجة مع بقاء عناوين الأيام.',
          'Filter by activity type and communicate the matching event count while preserving day headings.'
        )
      ],
      render: renderTimeline
    }
  ];
});

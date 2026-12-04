/* Product controls and their interactive, self-contained gallery examples. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Hawiya = root.Hawiya || {}).designDetailProduct = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function words(ar, en) {
    return { ar: ar, en: en };
  }

  function button(ctx, label, extraClass) {
    var node = ctx.el('button', 'hdp-button' + (extraClass ? ' ' + extraClass : ''), ctx.t(label));
    node.type = 'button';
    return node;
  }

  function live(ctx) {
    var node = ctx.el('p', 'hdp-status');
    node.setAttribute('role', 'status');
    return node;
  }

  function preset(id, label, guidance, values) {
    var option = { id: id, label: label, guidance: guidance };
    if (values) option.values = values;
    return option;
  }

  var PEOPLE = [
    { name: words('ريم السالم', 'Reem Al Salem'), initials: words('رس', 'RS'), state: 'available' },
    { name: words('سامي خالد', 'Sami Khalid'), initials: words('سك', 'SK'), state: 'busy' },
    { name: words('لينا عمر', 'Lina Omar'), initials: words('لع', 'LO'), state: 'away' },
    { name: words('نورة علي', 'Noura Ali'), initials: words('نع', 'NA'), state: 'available' },
    { name: words('فهد حسن', 'Fahad Hasan'), initials: words('فح', 'FH'), state: 'away' }
  ];
  var PRESENCE = {
    available: words('متاح', 'Available'),
    busy: words('مشغول', 'Busy'),
    away: words('غائب', 'Away')
  };

  function renderAvatars(ctx, variant) {
    var root = ctx.el('div', 'hdp-demo');
    var team = ctx.el('div', 'hdp-avatars');
    team.setAttribute('role', 'group');
    team.setAttribute('aria-label', ctx.t(words('فريق التصميم', 'Design team')));
    var profile = live(ctx);
    var extra = ctx.el('div', 'hdp-extra');
    extra.id = 'hdp-more-members';
    var members = [];

    function showPerson(person, selected) {
      members.forEach(function (member) {
        member.setAttribute('aria-pressed', String(member === selected));
      });
      profile.textContent = ctx.t(person.name) + ' · ' + ctx.t(PRESENCE[person.state]);
    }

    PEOPLE.forEach(function (person, index) {
      var member = button(ctx, person.initials, 'hdp-avatar');
      var identity = ctx.t(person.name) + ' · ' + ctx.t(PRESENCE[person.state]);
      member.setAttribute('aria-label', identity);
      member.title = identity;
      member.dataset.state = person.state;
      member.dataset.tone = String(index % 3);
      member.addEventListener('click', function () {
        showPerson(person, member);
      });
      members.push(member);
      (variant === 'stack' && index > 2 ? extra : team).append(member);
    });

    root.append(ctx.el('h4', '', ctx.t(words('فريق التصميم', 'Design team'))), team);
    if (variant === 'stack') {
      var count = new Intl.NumberFormat(ctx.t(words('ar', 'en'))).format(2);
      var more = button(ctx, words('+' + count, '+' + count), 'hdp-more');
      more.setAttribute('aria-controls', extra.id);
      var moreLabel = words('عرض العضوين المتبقيين', 'Show the other two members');
      var lessLabel = words('إخفاء العضوين الإضافيين', 'Hide the extra two members');
      extra.hidden = true;
      function syncGroup() {
        more.setAttribute('aria-expanded', String(!extra.hidden));
        more.setAttribute('aria-label', ctx.t(extra.hidden ? moreLabel : lessLabel));
      }
      more.addEventListener('click', function () {
        extra.hidden = !extra.hidden;
        syncGroup();
        if (
          extra.hidden &&
          members.slice(3).some(function (member) {
            return member.getAttribute('aria-pressed') === 'true';
          })
        )
          showPerson(PEOPLE[0], members[0]);
      });
      syncGroup();
      team.append(more);
      root.append(extra);
    }
    root.append(profile);
    showPerson(PEOPLE[0], members[0]);
    return root;
  }

  var PATH = [
    words('الرئيسية', 'Home'),
    words('المكتبة', 'Library'),
    words('القوالب', 'Templates'),
    words('المتاجر', 'Stores'),
    words('صفحة المنتج', 'Product page')
  ];

  function renderBreadcrumbs(ctx, variant) {
    var root = ctx.el('div', 'hdp-demo');
    var navigation = ctx.el('nav', 'hdp-breadcrumbs');
    navigation.setAttribute('aria-label', ctx.t(words('مسار التنقّل', 'Breadcrumb trail')));
    var list = ctx.el('ol', 'hdp-trail');
    var forward = button(ctx, words('افتح المستوى التالي', 'Open the next level'));
    var status = live(ctx);
    var level = PATH.length - 1;
    navigation.append(list);
    root.append(navigation, forward, status);

    function ancestor(index, inner) {
      var crumb = button(ctx, PATH[index], 'hdp-crumb');
      crumb.addEventListener('click', function () {
        level = index;
        paint(true);
      });
      var item = ctx.el('li', inner ? 'hdp-hidden-crumb' : 'hdp-trail-item');
      item.append(crumb);
      return item;
    }

    function overflow(last) {
      var item = ctx.el('li', 'hdp-trail-item');
      var disclosure = ctx.el('details', 'hdp-root-crumbs');
      var label = ctx.el('summary', 'hdp-crumb', '…');
      label.setAttribute('aria-label', ctx.t(words('المستويات المطوية في المسار', 'Collapsed levels in the trail')));
      var middle = ctx.el('ol', 'hdp-hidden-trail');
      for (var index = 1; index < last; index += 1) middle.append(ancestor(index, true));
      disclosure.append(label, middle);
      item.append(disclosure);
      return item;
    }

    function paint(focusCurrent) {
      var crumbs = [];
      for (var index = 0; index < level; index += 1) {
        if (variant !== 'collapse' || level < 3 || index === 0 || index === level - 1) {
          crumbs.push(ancestor(index));
        } else if (index === 1) {
          crumbs.push(overflow(level - 1));
        }
      }
      var current = ctx.el('li', 'hdp-trail-item hdp-current-crumb', ctx.t(PATH[level]));
      current.setAttribute('aria-current', 'page');
      current.tabIndex = -1;
      crumbs.push(current);
      list.replaceChildren(...crumbs);
      forward.disabled = level === PATH.length - 1;
      if (focusCurrent) current.focus();
      status.textContent = ctx.t(words('الصفحة الحالية', 'Current page')) + ' · ' + ctx.t(PATH[level]);
    }

    forward.addEventListener('click', function () {
      level += 1;
      paint(true);
    });
    paint(false);
    return root;
  }

  var TASKS = [
    { id: 'collect', label: words('جمع الملاحظات', 'Gather feedback') },
    { id: 'prototype', label: words('بناء النموذج', 'Build prototype') },
    { id: 'review', label: words('مراجعة المحتوى', 'Review content') },
    { id: 'release', label: words('إعداد التسليم', 'Prepare handoff') }
  ];

  function renderReorder(ctx, variant) {
    var root = ctx.el('div', 'hdp-demo');
    var list = ctx.el('ol', 'hdp-reorder-list');
    var status = live(ctx);
    var canDrag = variant !== 'buttons';
    var tasks = TASKS.slice();
    var rows = new Map();
    var dragging = null;
    var keyboardItem = null;
    root.append(
      ctx.el('h4', '', ctx.t(words('رتّب خطوات العمل', 'Reorder your tasks'))),
      ctx.el(
        'p',
        'hdp-hint',
        ctx.t(
          canDrag
            ? words(
                'اسحب من المقبض، أو حرّك العنصر بأزرار الأعلى والأسفل.',
                'Drag the handle, or use the up and down buttons.'
              )
            : words('حرّك الخطوة لأعلى أو لأسفل بالأزرار.', 'Move a step up or down with the buttons.')
        )
      ),
      list,
      status
    );

    function position(id) {
      return tasks.findIndex(function (task) {
        return task.id === id;
      });
    }

    function update(target) {
      tasks.forEach(function (task, index) {
        var row = rows.get(task.id);
        row.up.disabled = index === 0;
        row.down.disabled = index === tasks.length - 1;
        if (row.handle) row.handle.setAttribute('aria-pressed', String(keyboardItem === task.id));
        list.append(row.item);
      });
      if (target) {
        var key = target.control.disabled ? target.row.handle || target.row.item : target.control;
        key.focus();
      }
    }

    function move(task, index, target) {
      var previous = position(task.id);
      if (index < 0 || index >= tasks.length || index === previous) return;
      tasks.splice(previous, 1);
      tasks.splice(index, 0, task);
      update(target);
      var locale = ctx.t(words('ar', 'en'));
      status.textContent =
        ctx.t(task.label) +
        ' · ' +
        ctx.t(words('الموضع', 'Position')) +
        ' ' +
        new Intl.NumberFormat(locale).format(index + 1);
    }

    function clearDropHints() {
      rows.forEach(function (row) {
        delete row.item.dataset.drop;
      });
    }

    function afterMidpoint(item, event) {
      var bounds = item.getBoundingClientRect();
      return event.clientY > bounds.top + bounds.height / 2;
    }

    tasks.forEach(function (task) {
      var item = ctx.el('li', 'hdp-reorder-row');
      item.tabIndex = -1;
      var name = ctx.el('span', 'hdp-task-name', ctx.t(task.label));
      var up = button(ctx, words('↑', '↑'), 'hdp-icon-key');
      var down = button(ctx, words('↓', '↓'), 'hdp-icon-key');
      up.setAttribute('aria-label', ctx.t(words('حرّك لأعلى', 'Move up')) + ' · ' + ctx.t(task.label));
      down.setAttribute('aria-label', ctx.t(words('حرّك لأسفل', 'Move down')) + ' · ' + ctx.t(task.label));
      var row = { item: item, up: up, down: down };
      rows.set(task.id, row);
      up.addEventListener('click', function () {
        move(task, position(task.id) - 1, { row: row, control: up });
      });
      down.addEventListener('click', function () {
        move(task, position(task.id) + 1, { row: row, control: down });
      });
      if (canDrag) {
        var handle = button(ctx, words('⠿', '⠿'), 'hdp-icon-key hdp-handle');
        handle.draggable = true;
        handle.setAttribute('aria-label', ctx.t(words('مقبض ترتيب', 'Reorder handle')) + ' · ' + ctx.t(task.label));
        handle.title = ctx.t(
          words('اضغط ثم استخدم سهم الأعلى أو الأسفل للترتيب.', 'Press and then use Up or Down to reorder.')
        );
        row.handle = handle;
        item.append(handle);
        handle.addEventListener('click', function () {
          keyboardItem = keyboardItem === task.id ? null : task.id;
          rows.forEach(function (other, id) {
            other.handle.setAttribute('aria-pressed', String(keyboardItem === id));
          });
          status.textContent = ctx.t(
            keyboardItem
              ? words(
                  'استخدم الأسهم لتغيير الموضع، ثم اضغط إدخال للتثبيت.',
                  'Use the arrow keys to move, then press Enter to finish.'
                )
              : words('انتهى تغيير الترتيب.', 'Reordering complete.')
          );
        });
        handle.addEventListener('keydown', function (event) {
          if (keyboardItem !== task.id) return;
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            handle.click();
          }
          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
          event.preventDefault();
          event.stopPropagation();
          move(task, position(task.id) + (event.key === 'ArrowUp' ? -1 : 1), { row: row, control: handle });
        });
        handle.addEventListener('dragstart', function (event) {
          dragging = task;
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', task.id);
          item.dataset.dragging = '';
        });
        handle.addEventListener('dragend', function () {
          dragging = null;
          delete item.dataset.dragging;
          clearDropHints();
        });
        item.addEventListener('dragover', function (event) {
          if (!dragging || dragging === task) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          clearDropHints();
          item.dataset.drop = afterMidpoint(item, event) ? 'after' : 'before';
        });
        item.addEventListener('dragleave', function (event) {
          if (!item.contains(event.relatedTarget)) delete item.dataset.drop;
        });
        item.addEventListener('drop', function (event) {
          if (!dragging || dragging === task) return;
          event.preventDefault();
          var target = position(task.id) + (afterMidpoint(item, event) ? 1 : 0);
          if (position(dragging.id) < target) target -= 1;
          move(dragging, target);
          clearDropHints();
        });
      }
      var arrows = ctx.el('div', 'hdp-reorder-arrows');
      arrows.append(up, down);
      item.append(name, arrows);
    });

    update();
    return root;
  }

  function renderActions(ctx, variant) {
    var root = ctx.el('div', 'hdp-demo');
    var card = ctx.el('div', 'hdp-action-card');
    var actions = ctx.el('div', 'hdp-action-controls');
    var summary = ctx.el('summary', 'hdp-crumb', ctx.t(words('الإجراءات', 'Actions')));
    var disclosure = ctx.el('details', 'hdp-action-disclosure');
    var menu = ctx.el('div', 'hdp-action-menu');
    var copy = button(ctx, words('أنشئ نسخة', 'Duplicate'));
    var pin = button(ctx, words('تثبيت', 'Pin'));
    var archive = button(ctx, words('أرشفة', 'Archive'), 'hdp-danger');
    var undo = button(ctx, words('استرجاع من الأرشيف', 'Restore from archive'));
    var status = live(ctx);
    var copies = ctx.el('ul', 'hdp-copies');
    var cardTitle = ctx.el('h4', '', ctx.t(words('مسودة الصفحة', 'Page draft')));
    var dialog = ctx.el('dialog', 'hdp-confirm');
    var title = ctx.el('h4', '', ctx.t(words('أرشفة المسودة؟', 'Archive this draft?')));
    title.id = 'hdp-confirm-title';
    dialog.setAttribute('aria-labelledby', title.id);
    var cancel = button(ctx, words('إلغاء', 'Cancel'));
    cancel.autofocus = true;
    var confirm = button(ctx, words('أرشِف المسودة', 'Archive the draft'), 'hdp-danger');
    var confirms = ctx.el('div', 'hdp-action-controls');
    confirms.append(cancel, confirm);
    dialog.append(
      title,
      ctx.el('p', 'hdp-hint', ctx.t(words('تقدر ترجعها من الأرشيف في المثال.', 'You can restore it in this example.'))),
      confirms
    );
    undo.hidden = true;
    pin.setAttribute('aria-pressed', 'false');

    function closeMenu() {
      if (disclosure.open) {
        disclosure.open = false;
        summary.focus();
      }
    }

    disclosure.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !disclosure.open) return;
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
    });
    copy.addEventListener('click', function () {
      var count = copies.children.length + 1;
      var number = new Intl.NumberFormat(ctx.t(words('ar', 'en'))).format(count);
      copies.append(ctx.el('li', '', ctx.t(words('نسخة من المسودة', 'Draft copy')) + ' ' + number));
      status.textContent = ctx.t(words('أُضيفت نسخة إلى القائمة.', 'A copy was added to the list.')) + ' ' + number;
      if (count >= 5) {
        copy.disabled = true;
        if (variant !== 'overflow') (variant === 'inline' ? pin : summary).focus();
      }
      closeMenu();
    });
    pin.addEventListener('click', function () {
      var pinned = pin.getAttribute('aria-pressed') !== 'true';
      pin.setAttribute('aria-pressed', String(pinned));
      status.textContent = ctx.t(
        pinned ? words('ثُبّتت المسودة.', 'Draft pinned.') : words('أُلغي التثبيت.', 'Draft unpinned.')
      );
      closeMenu();
    });
    archive.addEventListener('click', function () {
      closeMenu();
      dialog.showModal();
    });
    cancel.addEventListener('click', function () {
      dialog.close();
    });
    confirm.addEventListener('click', function () {
      dialog.close();
      actions.hidden = true;
      undo.hidden = false;
      card.dataset.archived = '';
      status.textContent = ctx.t(words('أُرشفت المسودة.', 'Draft archived.'));
      undo.focus();
    });
    undo.addEventListener('click', function () {
      undo.hidden = true;
      actions.hidden = false;
      delete card.dataset.archived;
      status.textContent = ctx.t(words('استرجعت المسودة.', 'Draft restored.'));
      (variant === 'overflow' || copy.disabled ? (variant === 'inline' ? pin : summary) : copy).focus();
    });

    if (variant === 'inline') actions.append(copy, pin, archive);
    else {
      if (variant === 'split') actions.append(copy);
      else menu.append(copy);
      menu.append(pin, archive);
      disclosure.append(summary, menu);
      actions.append(disclosure);
    }
    card.append(cardTitle, actions, undo);
    root.append(card, status, copies, dialog);
    return root;
  }

  var TONES = {
    formal: {
      success: [
        words('تم حفظ التغييرات', 'Changes have been saved'),
        words('أُضيفت تفضيلاتك إلى سجل المشروع.', 'Your preferences have been added to the project record.'),
        words('العودة إلى القائمة', 'Return to the list')
      ],
      error: [
        words('تعذّر حفظ التغييرات', 'Unable to save changes'),
        words('تحقّق من الاتصال، ثم أعد المحاولة.', 'Check your connection before trying again.'),
        words('إعادة المحاولة', 'Retry saving')
      ],
      empty: [
        words('لا توجد عناصر', 'No items available'),
        words('ستظهر العناصر هنا بعد إضافتها إلى المشروع.', 'Items will appear here once added to the project.'),
        words('إضافة عنصر', 'Add an item')
      ]
    },
    direct: {
      success: [
        words('حُفظت التغييرات', 'Changes saved'),
        words('تفضيلاتك محدّثة.', 'Your preferences are up to date.'),
        words('افتح القائمة', 'Open the list')
      ],
      error: [
        words('لم يتم الحفظ', 'Save failed'),
        words('تحقق من الاتصال وأعد المحاولة.', 'Check the connection and try again.'),
        words('جرّب مجددًا', 'Try again')
      ],
      empty: [
        words('القائمة فارغة', 'List is empty'),
        words('أضف أول عنصر للبدء.', 'Add your first item to get started.'),
        words('أضف عنصرًا', 'Add item')
      ]
    },
    friendly: {
      success: [
        words('تمّ الحفظ', 'You’re all set'),
        words(
          'حفظنا تفضيلاتك. تقدر ترجع للقائمة متى ما تحب.',
          'We saved your preferences. Head back to the list whenever you’re ready.'
        ),
        words('نرجع للقائمة', 'Back to the list')
      ],
      error: [
        words('ما قدرنا نحفظ التغييرات', 'We couldn’t save your changes'),
        words('تأكد من الاتصال وجرّب مرة ثانية.', 'Check your connection and give it another try.'),
        words('خلّنا نجرّب ثانية', 'Let’s try again')
      ],
      empty: [
        words('خلّنا نضيف أول عنصر', 'Let’s add your first item'),
        words('بعد ما تضيفه، بتلقاه هنا في القائمة.', 'Once you add it, you’ll see it here in the list.'),
        words('أضف أول عنصر', 'Add your first item')
      ]
    }
  };

  function renderTone(ctx, variant) {
    var root = ctx.el('div', 'hdp-demo');
    var controls = ctx.el('div', 'hdp-action-controls');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', ctx.t(words('أمثلة الرسائل', 'Message examples')));
    var labels = {
      success: words('نجاح', 'Success'),
      error: words('خطأ', 'Error'),
      empty: words('حالة فارغة', 'Empty state')
    };
    var buttons = {};
    var card = ctx.el('div', 'hdp-tone-card');
    var message = ctx.el('div', 'hdp-tone-message');
    message.setAttribute('aria-live', 'polite');
    var title = ctx.el('h4');
    var detail = ctx.el('p');
    var action = button(ctx, words('تابع', 'Continue'));
    var current;

    function show(state) {
      current = state;
      var copy = TONES[variant][state];
      card.dataset.message = state;
      title.textContent = ctx.t(copy[0]);
      detail.textContent = ctx.t(copy[1]);
      action.textContent = ctx.t(copy[2]);
      Object.keys(buttons).forEach(function (id) {
        buttons[id].setAttribute('aria-pressed', String(id === state));
      });
    }

    Object.keys(labels).forEach(function (state) {
      var key = button(ctx, labels[state]);
      key.addEventListener('click', function () {
        show(state);
      });
      buttons[state] = key;
      controls.append(key);
    });
    action.addEventListener('click', function () {
      show(current === 'success' ? 'empty' : 'success');
    });
    message.append(title, detail);
    card.append(message, action);
    root.append(controls, card);
    show('success');
    return root;
  }

  return [
    {
      id: 'avatars-team',
      label: words('الصور الشخصية وتجمّع الفريق', 'Avatars and teams'),
      options: [
        preset(
          'initials',
          words('الأحرف الأولى', 'Initials'),
          words(
            'اعرض أحرف الاسم داخل دائرة قابلة للتعرّف. اكتب الاسم الكامل والحضور في وصف العضو.',
            'Use recognizable initials in a circle. Include the full name and presence in the member label.'
          ),
          { 'avatar-size': '2.75rem', 'avatar-gap': '0.5rem' }
        ),
        preset(
          'presence',
          words('شارة الحضور', 'Presence badge'),
          words(
            'ضع إشارة حالة على طرف الصورة، واكتب الحالة بجانب اسم العضو عند اختياره.',
            'Place a presence indicator in the corner and show the status beside the name when selected.'
          ),
          { 'avatar-size': '2.75rem', 'avatar-gap': '0.5rem', 'presence-size': '0.75rem' }
        ),
        preset(
          'stack',
          words('تجمّع متداخل', 'Overlapping team'),
          words(
            'كدّس أول ثلاثة أعضاء جزئيًا، واجعل زر العدد يفتح بقية الفريق من دون إخفاء الأسماء عن قارئ الشاشة.',
            'Overlap the first three members and use an accessible count button to reveal the rest.'
          ),
          { 'avatar-size': '3.125rem', 'avatar-overlap': '0.25rem' }
        )
      ],
      render: renderAvatars
    },
    {
      id: 'breadcrumbs',
      label: words('مسار التنقّل', 'Breadcrumb trail'),
      options: [
        preset(
          'full',
          words('المسار الكامل', 'Full trail'),
          words(
            'اعرض المستويات كلها، واترك المسار يلتف عند ضيق العرض. ميّز الصفحة الحالية بعلامة نصية.',
            'Show every level and let the trail wrap on narrow screens. Mark the current page in text.'
          )
        ),
        preset(
          'collapse',
          words('طيّ المستويات الوسطى', 'Collapse middle levels'),
          words(
            'اعرض بداية المسار وآخر مستوى والصفحة الحالية، وافتح المستويات الباقية بزر مسمّى.',
            'Keep the start, nearest parent and current page visible. Reveal the middle levels with a labeled control.'
          )
        ),
        preset(
          'scroll',
          words('سطر يمرّر أفقيًا', 'Scrollable single line'),
          words(
            'حافظ على سطر واحد قابل للتمرير واسمح للتركيز بإظهار كل مستوى قابل للتنقّل.',
            'Keep a single scrollable line and let focus bring each navigable level into view.'
          )
        )
      ],
      render: renderBreadcrumbs
    },
    {
      id: 'drag-reorder',
      label: words('السحب وإعادة الترتيب', 'Drag and reorder'),
      options: [
        preset(
          'handles',
          words('مقابض السحب', 'Drag handles'),
          words(
            'ضع مقبضًا لكل عنصر مع بديل للأعلى والأسفل. أعلن الموضع الجديد عند النقل.',
            'Give each item a drag handle and up/down alternatives. Announce the new position.'
          )
        ),
        preset(
          'buttons',
          words('أزرار ترتيب مباشرة', 'Direct reorder buttons'),
          words(
            'اعرض أزرار الأعلى والأسفل من دون وضع سحب. عطّل زر الاتجاه عند أول القائمة وآخرها.',
            'Expose direct up/down controls. Disable movement past either end of the list.'
          )
        ),
        preset(
          'drop-zones',
          words('مؤشر موضع الإفلات', 'Drop position indicator'),
          words(
            'أظهر خطًا قبل العنصر أو بعده خلال السحب. أبقِ أزرار الترتيب والإعلان متاحين.',
            'Mark the insertion point before or after a row while dragging. Keep the reorder buttons and announcement.'
          )
        )
      ],
      render: renderReorder
    },
    {
      id: 'item-actions',
      label: words('قوائم إجراءات العنصر', 'Item action menus'),
      options: [
        preset(
          'inline',
          words('إجراءات ظاهرة', 'Visible actions'),
          words(
            'ضع الإجراءات القصيرة على صف العنصر حيث تتسع لها المساحة. اطلب تأكيدًا قبل الأرشفة.',
            'Keep the short list of actions visible on the item when there is room. Confirm before archiving.'
          )
        ),
        preset(
          'overflow',
          words('قائمة إجراءات مطوية', 'Collapsed action list'),
          words(
            'اجمع الأوامر وراء زر «الإجراءات» المسمّى، وأعِد التركيز إليه عند إغلاق القائمة.',
            'Group the commands behind a labeled Actions disclosure and restore focus to it when dismissed.'
          )
        ),
        preset(
          'split',
          words('إجراء أساسي وقائمة', 'Primary action and list'),
          words(
            'أبقِ الأمر الأكثر استخدامًا ظاهرًا وضع بقية الأوامر في قائمة. ميّز الأرشفة عن الأوامر العادية.',
            'Keep the most-used action visible and group the rest in a disclosure. Distinguish archive from routine actions.'
          )
        )
      ],
      render: renderActions
    },
    {
      id: 'interface-tone',
      label: words('نبرة نصوص الواجهة', 'Interface tone'),
      options: [
        preset(
          'formal',
          words('رسمية واضحة', 'Clear and formal'),
          words(
            'اكتب بالعربية الفصحى وبإنجليزية واضحة. اشرح نتيجة الإجراء والخطوة التالية بصياغة مهنية.',
            'Use formal Arabic and clear English. State the outcome and next step in professional language.'
          )
        ),
        preset(
          'direct',
          words('مباشرة ومختصرة', 'Short and direct'),
          words(
            'ابدأ بالفعل، واكتب رسائل قصيرة بأسماء إجراءات واضحة. اذكر ما يحتاجه المستخدم ليكمل.',
            'Start with the action, keep messages short, and state what the user needs to continue.'
          )
        ),
        preset(
          'friendly',
          words('ودّية ومحادثية', 'Friendly and conversational'),
          words(
            'استخدم لغة قريبة من المستخدم مع تعليمات واضحة، خصوصًا عند الخطأ. حافظ على المعنى بالعربية والإنجليزية.',
            'Use approachable language and clear instructions, especially for errors. Keep the meaning equivalent in Arabic and English.'
          )
        )
      ],
      render: renderTone
    }
  ];
});

/*
 * Preview scene: a café's cashier screen (catalog plan, phase 7, batch 2). Browser: window.Hawiya.scenes['pos-cafe'].
 *
 * The counter's screen on its stand, with the card reader beside it (ctx.pos, scenes/pos-kit.js), in a café that
 * sells coffee, cold drinks, sweets and beans.
 *   Bar        the café, the cashier and the order number; the connection (its key switches it, to show working
 *              offline: a sale made offline waits, and going back online sends the ones waiting)
 *   Products   the categories and the tiles; a drink opens its choices (size, milk, an extra shot) in a dialog, the
 *              rest go straight into the order; a sold-out item cannot be touched; a tile says how many are in the
 *              order
 *   Order      dine in or take away, the lines with their choices and steppers, a 10% discount, the totals with the
 *              VAT included, «Clear», and «Pay»
 *   Pay        the methods (cash, card, phone): cash takes the amount handed over on the number pad or a quick
 *              amount and says the change; card and phone wait for the reader («Present card»), which answers
 *              «Approved» after a moment; then the receipt (a simplified tax invoice) with «Print» and «New order»
 * The state, start(): the hot drinks, three lines in the order, online.
 *   cat  the category; lines  the order ({ id, p: product index, size, milk, shot, qty }); sel  the selected line;
 *   away  take away; off  the discount is on; online, queued  sales waiting to send; no  the order number;
 *   modal  null | { kind: 'opts', p, size, milk, shot, edit } | { kind: 'pay', method, cash, stage: 'pick' | 'wait' |
 *   'done' } | { kind: 'receipt', sale } ; toast  null | { text, at }; nextId
 * Sample content in both preview languages, text-only DOM, logical properties, only the identity's CSS variables and
 * the kit's.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  // The menu: [category, price, a drink with choices, sold out, a badge (index in TEXT.badges, or -1)].
  var MENU = [
    ['hot', 9, true, false, -1],
    ['hot', 14, true, false, -1],
    ['hot', 16, true, false, 0],
    ['hot', 17, true, false, -1],
    ['hot', 16, true, false, -1],
    ['hot', 12, false, false, -1],
    ['hot', 8, false, false, -1],
    ['cold', 18, true, false, -1],
    ['cold', 19, false, false, 1],
    ['cold', 21, true, false, 0],
    ['cold', 22, true, true, -1],
    ['cold', 15, false, false, -1],
    ['sweet', 11, false, false, -1],
    ['sweet', 9, false, false, -1],
    ['sweet', 24, false, false, -1],
    ['sweet', 18, false, false, 1],
    ['sweet', 26, false, false, -1],
    ['beans', 65, false, false, -1],
    ['beans', 58, false, false, -1]
  ];
  var CATS = ['hot', 'cold', 'sweet', 'beans'];
  var SIZE = [0, 3, 5]; // what a size adds
  var MILK = [0, 3, 3, 0];
  var SHOT = 4;

  var TEXT = {
    ar: {
      app: 'شاشة الكاشير في مقهى',
      cafe: 'مقهى سُرى',
      who: 'الكاشير: نورة · الوردية الصباحية',
      orderNo: 'طلب رقم {n}',
      cats: ['مشروبات حارة', 'مشروبات باردة', 'حلويات', 'حبوب القهوة'],
      items: [
        ['إسبريسو', 'جرعة مزدوجة'],
        ['كورتادو', 'إسبريسو وحليب بالتساوي'],
        ['فلات وايت', 'حليب مخملي'],
        ['لاتيه', 'حليب مبخّر ورغوة خفيفة'],
        ['كابتشينو', 'رغوة كثيفة'],
        ['قهوة سعودية', 'دلّة صغيرة مع تمر'],
        ['شاي كرك', 'بالهيل والزعفران'],
        ['آيس لاتيه', 'على الثلج'],
        ['كولد برو', 'منقوع ١٨ ساعة'],
        ['سبانش لاتيه مثلج', 'بالحليب المكثّف'],
        ['ماتشا مثلجة', 'ماتشا ياباني'],
        ['ليموناضة بالنعناع', 'طازجة'],
        ['كرواسون بالزبدة', 'يُخبز كل صباح'],
        ['كوكيز الشوكولاتة', 'قطعة كبيرة'],
        ['تشيز كيك', 'بصوص التوت'],
        ['كيكة التمر', 'بصوص التوفي'],
        ['سان سباستيان', 'قطعة'],
        ['حبوب إثيوبية', '٢٥٠ غرامًا · محمصة فاتحة'],
        ['حبوب كولومبية', '٢٥٠ غرامًا · محمصة متوسطة']
      ],
      badges: ['الأكثر طلبًا', 'جديد'],
      sizes: ['صغير', 'وسط', 'كبير'],
      milks: ['حليب كامل', 'حليب الشوفان', 'حليب اللوز', 'بدون حليب'],
      shot: 'جرعة إضافية',
      size: 'الحجم',
      milk: 'الحليب',
      extras: 'إضافات',
      add: 'أضف إلى الطلب',
      save: 'احفظ التعديل',
      edit: 'عدّل',
      here: 'محلي',
      away: 'سفري',
      kind: 'نوع الطلب',
      discount: 'خصم الموظفين ١٠٪',
      discountOn: 'خصم ١٠٪',
      clear: 'امسح الطلب',
      cleared: 'مُسح الطلب',
      undo: 'تراجع',
      pay: 'ادفع {amount}',
      payTitle: 'الدفع',
      dueLabel: 'المطلوب',
      methods: [
        ['نقدًا', ''],
        ['بطاقة', 'مدى · فيزا · ماستركارد'],
        ['الجوال', 'Apple Pay · STC Pay']
      ],
      handed: 'المبلغ المستلم',
      change: 'الباقي للعميل',
      short: 'ينقص {amount}',
      finish: 'أنهِ البيع',
      present: 'قرّب البطاقة أو الجوال من الجهاز',
      reader: ['أدخل أو قرّب البطاقة', 'جاري التحقق…', 'تمت الموافقة'],
      waiting: 'بانتظار جهاز الدفع…',
      approved: 'تمت الموافقة',
      cancel: 'إلغاء',
      receiptTitle: 'الإيصال',
      print: 'اطبع الإيصال',
      printed: 'أُرسل الإيصال إلى الطابعة',
      next: 'طلب جديد',
      saleQueued: 'حُفظ البيع وسيُرسل عند عودة الاتصال',
      synced: {
        zero: 'لا شيء للإرسال',
        one: 'أُرسلت عملية واحدة',
        two: 'أُرسلت عمليتان',
        few: 'أُرسلت {n} عمليات',
        many: 'أُرسلت {n} عملية',
        other: 'أُرسلت {n} عملية'
      },
      simulate: 'بدّل الاتصال (للتجربة)',
      when: 'الأربعاء ٩ ديسمبر ٢٠٢٦ · ٩:٤١ ص',
      byName: 'نورة'
    },
    en: {
      app: "A café's cashier screen",
      cafe: 'Sura Café',
      who: 'Cashier: Noura · Morning shift',
      orderNo: 'Order {n}',
      cats: ['Hot drinks', 'Cold drinks', 'Sweets', 'Coffee beans'],
      items: [
        ['Espresso', 'Double shot'],
        ['Cortado', 'Equal espresso and milk'],
        ['Flat white', 'Velvety milk'],
        ['Latte', 'Steamed milk, light foam'],
        ['Cappuccino', 'Thick foam'],
        ['Saudi coffee', 'A small dallah with dates'],
        ['Karak tea', 'With cardamom and saffron'],
        ['Iced latte', 'Over ice'],
        ['Cold brew', 'Steeped 18 hours'],
        ['Iced Spanish latte', 'With condensed milk'],
        ['Iced matcha', 'Japanese matcha'],
        ['Mint lemonade', 'Fresh'],
        ['Butter croissant', 'Baked every morning'],
        ['Chocolate cookie', 'A big one'],
        ['Cheesecake', 'With berry sauce'],
        ['Date cake', 'With toffee sauce'],
        ['San Sebastián', 'A slice'],
        ['Ethiopian beans', '250 g · light roast'],
        ['Colombian beans', '250 g · medium roast']
      ],
      badges: ['Best seller', 'New'],
      sizes: ['Small', 'Medium', 'Large'],
      milks: ['Whole milk', 'Oat milk', 'Almond milk', 'No milk'],
      shot: 'Extra shot',
      size: 'Size',
      milk: 'Milk',
      extras: 'Extras',
      add: 'Add to order',
      save: 'Save changes',
      edit: 'Edit',
      here: 'Dine in',
      away: 'Take away',
      kind: 'Order type',
      discount: 'Staff discount 10%',
      discountOn: '10% off',
      clear: 'Clear order',
      cleared: 'Order cleared',
      undo: 'Undo',
      pay: 'Pay {amount}',
      payTitle: 'Payment',
      dueLabel: 'Amount due',
      methods: [
        ['Cash', ''],
        ['Card', 'mada · Visa · Mastercard'],
        ['Phone', 'Apple Pay · STC Pay']
      ],
      handed: 'Amount received',
      change: 'Change to give',
      short: '{amount} short',
      finish: 'Complete sale',
      present: 'Tap or insert the card at the reader',
      reader: ['Insert or tap card', 'Checking…', 'Approved'],
      waiting: 'Waiting for the card reader…',
      approved: 'Approved',
      cancel: 'Cancel',
      receiptTitle: 'Receipt',
      print: 'Print receipt',
      printed: 'Receipt sent to the printer',
      next: 'New order',
      saleQueued: 'Sale saved; it will be sent when the connection is back',
      synced: {
        zero: 'Nothing to send',
        one: 'One sale sent',
        two: 'Two sales sent',
        few: '{n} sales sent',
        many: '{n} sales sent',
        other: '{n} sales sent'
      },
      simulate: 'Switch the connection (to try it)',
      when: 'Wed 9 Dec 2026 · 9:41 am',
      byName: 'Noura'
    }
  };

  function start() {
    return {
      cat: 'hot',
      lines: [
        { id: 1, p: 3, size: 1, milk: 1, shot: false, qty: 2 },
        { id: 2, p: 6, size: 0, milk: 0, shot: false, qty: 1 },
        { id: 3, p: 12, size: 0, milk: 0, shot: false, qty: 1 }
      ],
      nextId: 4,
      sel: 0,
      away: false,
      off: false,
      online: true,
      queued: 0,
      no: 142,
      modal: null,
      toast: null,
      undo: null
    };
  }

  function priceOf(l) {
    var m = MENU[l.p];
    if (!m[2]) return m[1];
    return m[1] + SIZE[l.size] + MILK[l.milk] + (l.shot ? SHOT : 0);
  }

  function render(ctx) {
    var S = ctx.state;
    var T = TEXT[ctx.lang] || TEXT.ar;
    var pk = ctx.pos;
    var el = function (tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    };
    var fill = function (s, v) {
      return String(s).replace(/\{([a-z]+)\}/g, function (a, x) {
        return v[x] != null ? v[x] : '';
      });
    };
    // Sample words with digits («٢٥٠ غرامًا») follow the identity's digits.
    var digits = function (s) {
      return String(s).replace(/[0-9٠-٩]/g, function (d) {
        var c = d.charCodeAt(0);
        return ctx.num(c >= 0x660 ? c - 0x660 : +d);
      });
    };
    var plural = function (forms, n) {
      var rule;
      try {
        rule = n === 0 ? 'zero' : new Intl.PluralRules(ctx.lang).select(n);
      } catch (e) {
        rule = n === 1 ? 'one' : 'other';
      }
      return fill(forms[rule] || forms.other, { n: ctx.num(n) });
    };
    var name = function (p) {
      return T.items[p][0];
    };
    var noteOf = function (l) {
      if (!MENU[l.p][2]) return '';
      var bits = [T.sizes[l.size], T.milks[l.milk]];
      if (l.shot) bits.push(T.shot);
      return bits.join(' · ');
    };
    var orderLines = S.lines.map(function (l) {
      return { id: l.id, label: name(l.p), note: noteOf(l), qty: l.qty, price: priceOf(l) };
    });
    var sum = pk.sum(orderLines, 0);
    if (S.off) sum = pk.sum(orderLines, Math.round(sum.total * 10) / 100);

    function toast(text) {
      var at = Date.now();
      ctx.set({ toast: { text: text, at: at } });
      ctx.later(3200, function (st) {
        if (st.toast && st.toast.at === at) st.toast = null;
      });
    }
    function add(p) {
      var m = MENU[p];
      if (m[2]) {
        ctx.set({ modal: { kind: 'opts', p: p, size: 1, milk: 0, shot: false, edit: 0 } });
        return;
      }
      ctx.set(function (st) {
        var same = st.lines.filter(function (l) {
          return l.p === p;
        })[0];
        if (same) {
          same.qty += 1;
          st.sel = same.id;
        } else {
          st.lines.push({ id: st.nextId, p: p, size: 0, milk: 0, shot: false, qty: 1 });
          st.sel = st.nextId;
          st.nextId += 1;
        }
      });
    }

    /* ------------------------------------------------------------ the bar */
    var bar = pk.bar({
      title: T.cafe,
      sub: T.who,
      start: [el('span', 'pc-logo', T.cafe.replace(/^مقهى\s*/, '').charAt(0))],
      end: [
        el('span', 'pc-no', fill(T.orderNo, { n: ctx.num(S.no) })),
        pk.status(S.online, S.queued, {
          k: 'pc-net',
          run: function () {
            var back = !S.online;
            var n = S.queued;
            ctx.set({ online: back, queued: back ? 0 : S.queued });
            if (back && n) toast(plural(T.synced, n));
          }
        })
      ]
    });
    bar.querySelector('[data-k="pc-net"]').setAttribute('aria-label', T.simulate);

    /* ------------------------------------------------------------ the products */
    var counts = {};
    S.lines.forEach(function (l) {
      counts[l.p] = (counts[l.p] || 0) + l.qty;
    });
    var cats = pk.cats(
      CATS.map(function (c, i) {
        return { id: c, label: T.cats[i] };
      }),
      S.cat,
      function (id) {
        ctx.set({ cat: id });
        pk.focus('pc-cat-' + id);
      },
      { k: 'pc-cat' }
    );
    var items = [];
    MENU.forEach(function (m, p) {
      if (m[0] !== S.cat) return;
      items.push({
        id: String(p),
        label: name(p),
        sub: digits(T.items[p][1]),
        price: m[1],
        tone: (p % 8) + 1,
        soldOut: m[3],
        badge: m[4] >= 0 ? T.badges[m[4]] : null,
        count: counts[p] || 0
      });
    });
    var tiles = pk.tiles(items, {
      k: 'pc-tile',
      cols: 4,
      label: T.cats[CATS.indexOf(S.cat)],
      onPick: function (id) {
        add(+id);
      }
    });

    /* ------------------------------------------------------------ the order */
    var kind = el('div', 'pc-kind');
    kind.setAttribute('role', 'radiogroup');
    kind.setAttribute('aria-label', T.kind);
    [
      [false, T.here],
      [true, T.away]
    ].forEach(function (o) {
      var b = el('button', 'pc-kind-key', o[1]);
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(S.away === o[0]));
      b.setAttribute('data-k', 'pc-kind-' + (o[0] ? 'away' : 'here'));
      b.addEventListener('click', function () {
        ctx.set({ away: o[0] });
      });
      kind.appendChild(b);
    });
    var head = el('div', 'pc-order-head');
    head.appendChild(el('strong', 'pc-order-title', fill(T.orderNo, { n: ctx.num(S.no) })));
    head.appendChild(kind);

    var lines = pk.lines(orderLines, {
      k: 'pc-line',
      selected: S.sel,
      onSelect: function (id) {
        var l = S.lines.filter(function (x) {
          return x.id === id;
        })[0];
        if (l && MENU[l.p][2])
          ctx.set({ sel: id, modal: { kind: 'opts', p: l.p, size: l.size, milk: l.milk, shot: l.shot, edit: id } });
        else ctx.set({ sel: id });
      },
      onQty: function (id, q) {
        ctx.set(function (st) {
          st.lines.forEach(function (l) {
            if (l.id === id) l.qty = q;
          });
        });
      },
      onRemove: function (id) {
        ctx.set(function (st) {
          st.lines = st.lines.filter(function (l) {
            return l.id !== id;
          });
        });
      }
    });

    var tools = el('div', 'pc-tools');
    var disc = pk.key(S.off ? T.discountOn : T.discount, {
      glyph: 'tag',
      k: 'pc-discount',
      run: function () {
        ctx.set({ off: !S.off });
      }
    });
    disc.setAttribute('aria-pressed', String(S.off));
    tools.appendChild(disc);
    tools.appendChild(
      pk.key(T.clear, {
        glyph: 'trash',
        tone: 'danger',
        k: 'pc-clear',
        disabled: !S.lines.length,
        run: function () {
          var keep = S.lines.slice();
          ctx.set({ lines: [], off: false, undo: keep });
          var at = Date.now();
          ctx.set({ toast: { text: T.cleared, at: at, undo: true } });
          ctx.later(5000, function (st) {
            if (st.toast && st.toast.at === at) st.toast = null;
          });
        }
      })
    );

    var payKey = ctx.button(fill(T.pay, { amount: ctx.moneyText(sum.due) }));
    payKey.classList.add('pc-pay');
    payKey.setAttribute('data-k', 'pc-pay');
    payKey.disabled = !S.lines.length;
    payKey.addEventListener('click', function () {
      ctx.set({ modal: { kind: 'pay', method: 'cash', cash: '', stage: 'pick' } });
    });
    var foot = el('div', 'pc-foot');
    foot.appendChild(tools);
    foot.appendChild(pk.totals(sum, { discountLabel: T.discountOn }));
    foot.appendChild(payKey);

    var screen = pk.screen({
      label: T.app,
      bar: bar,
      main: [cats, tiles],
      side: [head, lines, foot]
    });

    /* ------------------------------------------------------------ the dialogs */
    var reader = { state: 'idle', text: '' };
    var M = S.modal;
    if (M && M.kind === 'opts') screen.appendChild(optsDialog(M));
    if (M && M.kind === 'pay') {
      if (M.stage === 'wait') reader = { state: 'wait', text: T.reader[0] + ' · ' + ctx.moneyText(sum.due) };
      if (M.stage === 'check') reader = { state: 'wait', text: T.reader[1] };
      payDialog(M).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (M && M.kind === 'receipt') {
      if (M.sale.card) reader = { state: 'ok', text: T.reader[2] };
      receiptDialog(M.sale).forEach(function (n) {
        screen.appendChild(n);
      });
    }
    if (S.toast) {
      screen.appendChild(
        pk.toast(S.toast.text, {
          k: 'pc-toast',
          action: S.toast.undo && S.undo ? T.undo : null,
          run: function () {
            ctx.set({ lines: S.undo, undo: null, toast: null });
          }
        })
      );
    }

    function optsDialog(m) {
      var body = [];
      function group(title, list, at, setTo, extra) {
        var f = el('fieldset', 'pc-opt');
        f.appendChild(el('legend', null, title));
        var row = el('div', 'pc-opt-row');
        list.forEach(function (label, i) {
          var b = el('button', 'pc-chip');
          b.type = 'button';
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-checked', String(at === i));
          b.setAttribute('data-k', 'pc-' + title.length + '-' + i);
          b.appendChild(el('span', null, label));
          if (extra && extra[i]) {
            var plus = el('span', 'pc-chip-plus');
            plus.appendChild(document.createTextNode('+ '));
            plus.appendChild(ctx.money(extra[i]));
            b.appendChild(plus);
          }
          b.addEventListener('click', function () {
            ctx.set(function (st) {
              st.modal[setTo] = i;
            });
          });
          row.appendChild(b);
        });
        row.setAttribute('role', 'radiogroup');
        row.setAttribute('aria-label', title);
        f.appendChild(row);
        return f;
      }
      body.push(group(T.size, T.sizes, m.size, 'size', SIZE));
      if (m.p !== 0) body.push(group(T.milk, T.milks, m.milk, 'milk', MILK));
      var ex = el('fieldset', 'pc-opt');
      ex.appendChild(el('legend', null, T.extras));
      var shot = el('button', 'pc-chip');
      shot.type = 'button';
      shot.setAttribute('aria-pressed', String(!!m.shot));
      shot.setAttribute('data-k', 'pc-shot');
      shot.appendChild(el('span', null, T.shot));
      var sp = el('span', 'pc-chip-plus');
      sp.appendChild(document.createTextNode('+ '));
      sp.appendChild(ctx.money(SHOT));
      shot.appendChild(sp);
      shot.addEventListener('click', function () {
        ctx.set(function (st) {
          st.modal.shot = !st.modal.shot;
        });
      });
      var exRow = el('div', 'pc-opt-row');
      exRow.appendChild(shot);
      ex.appendChild(exRow);
      body.push(ex);
      var line = { p: m.p, size: m.size, milk: m.milk, shot: m.shot };
      var ok = ctx.button((m.edit ? T.save : T.add) + ' · ' + ctx.moneyText(priceOf(line)));
      ok.setAttribute('data-k', 'pc-opts-ok');
      ok.addEventListener('click', function () {
        ctx.set(function (st) {
          if (m.edit) {
            st.lines.forEach(function (l) {
              if (l.id === m.edit) {
                l.size = m.size;
                l.milk = m.milk;
                l.shot = m.shot;
              }
            });
          } else {
            var same = st.lines.filter(function (l) {
              return l.p === m.p && l.size === m.size && l.milk === m.milk && l.shot === m.shot;
            })[0];
            if (same) {
              same.qty += 1;
              st.sel = same.id;
            } else {
              st.lines.push({ id: st.nextId, p: m.p, size: m.size, milk: m.milk, shot: m.shot, qty: 1 });
              st.sel = st.nextId;
              st.nextId += 1;
            }
          }
          st.modal = null;
        });
        pk.focus('pc-pay');
      });
      var close = function () {
        ctx.set({ modal: null });
        pk.focus(m.edit ? 'pc-line-' + m.edit : 'pc-tile-' + m.p);
      };
      var box = pk.modal(body, { title: name(m.p), k: 'pc-opts', onClose: close, actions: [ok] });
      var dims = el('div', 'pc-layer');
      box.forEach(function (n) {
        dims.appendChild(n);
      });
      return dims;
    }

    function finish(method, paid) {
      var sale = {
        no: S.no,
        lines: orderLines,
        sum: sum,
        method: T.methods[['cash', 'card', 'phone'].indexOf(method)][0],
        card: method !== 'cash',
        paid: paid,
        change: Math.max(0, Math.round((paid - sum.due) * 100) / 100)
      };
      ctx.set(function (st) {
        st.modal = { kind: 'receipt', sale: sale };
        if (!st.online) st.queued += 1;
      });
      if (!S.online) toast(T.saleQueued);
    }

    function payDialog(m) {
      var body = [];
      var methods = pk.methods(
        ['cash', 'card', 'phone'].map(function (id, i) {
          return { id: id, label: T.methods[i][0], sub: T.methods[i][1] || null, glyph: ['cash', 'card', 'tap'][i] };
        }),
        m.method,
        function (id) {
          if (m.stage !== 'pick') return;
          ctx.set(function (st) {
            st.modal.method = id;
          });
        },
        { k: 'pc-method' }
      );
      methods.classList.add('pc-methods');
      body.push(methods);
      var due = el('div', 'pc-due');
      due.appendChild(el('span', null, T.dueLabel));
      due.appendChild(ctx.money(sum.due));
      body.unshift(due);
      var actions = [];
      if (m.method === 'cash') {
        var got = m.cash ? +m.cash : 0;
        var cash = el('div', 'pc-cash');
        var given = el('div', 'pc-given');
        var shown = el('div', 'pc-handed');
        shown.appendChild(el('span', 'pc-handed-label', T.handed));
        var v = el('output', 'pc-handed-v');
        v.appendChild(ctx.money(got));
        v.setAttribute('aria-live', 'polite');
        shown.appendChild(v);
        var left = el('span', 'pc-left' + (got >= sum.due ? ' pc-left--ok' : ''));
        if (got >= sum.due) {
          left.appendChild(el('span', null, T.change + ' '));
          left.appendChild(ctx.money(Math.round((got - sum.due) * 100) / 100));
        } else if (got)
          left.textContent = fill(T.short, { amount: ctx.moneyText(Math.round((sum.due - got) * 100) / 100) });
        shown.appendChild(left);
        given.appendChild(shown);
        given.appendChild(
          pk.quick(
            sum.due,
            function (a) {
              ctx.set(function (st) {
                st.modal.cash = String(a);
              });
            },
            { k: 'pc-quick' }
          )
        );
        cash.appendChild(given);
        cash.appendChild(
          pk.numpad({
            k: 'pc-pad',
            onKey: function (kk) {
              ctx.set(function (st) {
                var c = st.modal.cash || '';
                if (kk === 'back') c = c.slice(0, -1);
                else if (c.length < 5) c = (c + kk).replace(/^0+/, '');
                st.modal.cash = c;
              });
            }
          })
        );
        body.push(cash);
        var done = ctx.button(T.finish);
        done.setAttribute('data-k', 'pc-finish');
        done.disabled = got < sum.due;
        done.addEventListener('click', function () {
          finish('cash', got);
          pk.focus('pc-print');
        });
        actions.push(done);
      } else {
        var wait = el('div', 'pc-wait' + (m.stage === 'pick' ? '' : ' pc-wait--on'));
        wait.setAttribute('role', 'status');
        var art = el('span', 'pc-wait-art');
        art.appendChild(pk.glyph(m.method === 'card' ? 'card' : 'tap'));
        wait.appendChild(art);
        wait.appendChild(
          el('strong', null, m.stage === 'pick' ? T.present : m.stage === 'check' ? T.reader[1] : T.waiting)
        );
        body.push(wait);
        if (m.stage === 'pick') {
          var go = ctx.button(fill(T.pay, { amount: ctx.moneyText(sum.due) }));
          go.setAttribute('data-k', 'pc-charge');
          go.addEventListener('click', function () {
            ctx.set(function (st) {
              st.modal.stage = 'wait';
            });
            ctx.later(1600, function (st) {
              if (st.modal && st.modal.kind === 'pay' && st.modal.stage === 'wait') st.modal.stage = 'check';
            });
            ctx.later(2600, function (st) {
              if (st.modal && st.modal.kind === 'pay' && st.modal.stage === 'check') {
                st.modal = {
                  kind: 'receipt',
                  sale: {
                    no: st.no,
                    lines: orderLines,
                    sum: sum,
                    method: T.methods[m.method === 'card' ? 1 : 2][0],
                    card: true,
                    paid: sum.due,
                    change: 0
                  }
                };
                if (!st.online) st.queued += 1;
              }
            });
          });
          actions.push(go);
        } else {
          var stop = pk.key(T.cancel, {
            k: 'pc-stop',
            run: function () {
              ctx.set(function (st) {
                st.modal.stage = 'pick';
              });
            }
          });
          actions.push(stop);
        }
      }
      var close = function () {
        ctx.set({ modal: null });
        pk.focus('pc-pay');
      };
      return pk.modal(body, { title: T.payTitle, k: 'pc-paybox', onClose: close, actions: actions, wide: true });
    }

    function receiptDialog(sale) {
      var paper = pk.receipt({
        store: T.cafe,
        number: 'INV-2026-' + String(sale.no).padStart(5, '0'),
        when: T.when.replace(/[0-9٠-٩]/g, function (d) {
          var c = d.charCodeAt(0);
          return ctx.num(c >= 0x660 ? c - 0x660 : +d);
        }),
        by: T.byName,
        lines: sale.lines,
        sum: sale.sum,
        paid: sale.paid,
        change: sale.change,
        method: sale.method
      });
      var print = pk.key(T.print, {
        glyph: 'print',
        k: 'pc-print',
        run: function () {
          toast(T.printed);
        }
      });
      var next = ctx.button(T.next);
      next.setAttribute('data-k', 'pc-next');
      next.addEventListener('click', function () {
        ctx.set(function (st) {
          st.modal = null;
          st.lines = [];
          st.off = false;
          st.sel = 0;
          st.no += 1;
          st.undo = null;
        });
        pk.focus('pc-cat-' + S.cat);
      });
      var ok = el('div', 'pc-approved');
      ok.appendChild(pk.glyph('check'));
      ok.appendChild(el('strong', null, T.approved));
      return pk.modal([ok, paper], {
        title: T.receiptTitle,
        k: 'pc-receipt',
        actions: [print, next],
        onClose: function () {
          next.click();
        }
      });
    }

    return pk.frame({ kind: 'counter', screen: screen, reader: reader, label: T.app });
  }

  var CSS = [
    '.pc-logo { display: grid; place-items: center; inline-size: 42px; block-size: 42px; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); font: 800 20px var(--font-heading); }',
    '.pc-no { font: 600 15px var(--font-numerals); color: var(--color-muted-text); white-space: nowrap; }',
    '.pc-order-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px 10px; border-block-end: 1px solid var(--color-border); }',
    '.pc-order-title { font: 700 18px var(--font-heading); }',
    '.pc-kind { display: inline-flex; padding: 3px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.pc-kind-key { min-block-size: 40px; padding-inline: 14px; border: 0; border-radius: var(--radius-full); background: transparent; font-size: 14px; font-weight: 600; }',
    '.pc-kind-key[aria-checked="true"] { background: var(--color-surface); box-shadow: var(--shadow-sm); }',
    '.pc-foot { display: grid; gap: 0; border-block-start: 1px solid var(--color-border); background: var(--color-surface); }',
    '.pc-tools { display: flex; gap: 8px; padding: 10px 16px 0; }',
    '.pc-tools .ps-key { flex: 1; min-block-size: 44px; padding-inline: 10px; font-size: 14px; }',
    '.pc-tools .ps-key[aria-pressed="true"] { border-color: var(--color-success); color: var(--color-success); background: color-mix(in srgb, var(--color-success) 10%, var(--color-surface)); }',
    '.pc-foot .ps-totals { border-block-start: 0; }',
    '.pc-pay { margin: 0 16px 16px; min-block-size: 60px; font-size: 19px; }',
    '.pc-layer { display: contents; }',
    '.pc-opt { display: grid; gap: 8px; margin: 0; padding: 0; border: 0; }',
    '.pc-opt legend { margin-block-end: 8px; padding: 0; font-weight: 700; }',
    '.pc-opt-row { display: flex; flex-wrap: wrap; gap: 8px; }',
    '.pc-chip { display: inline-flex; align-items: center; gap: 8px; min-block-size: 52px; padding-inline: 18px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); font-weight: 600; }',
    '.pc-chip[aria-checked="true"], .pc-chip[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); box-shadow: inset 0 0 0 1px var(--color-primary); }',
    '.pc-chip-plus { font: 400 14px var(--font-numerals); color: var(--color-muted-text); }',
    '.pc-due { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 10px 16px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); font-weight: 600; }',
    '.pc-methods .ps-method { grid-template-columns: auto minmax(0, 1fr); justify-items: start; align-items: center; column-gap: 12px; row-gap: 0; min-block-size: 68px; padding: 10px 14px; text-align: start; }',
    '.pc-methods .ps-method > :first-child { grid-row: span 2; }',
    '.pc-given { display: grid; gap: 12px; align-content: start; }',
    '.pc-due .hw-money { font: 800 26px var(--font-numerals); }',
    '.pc-cash { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px 18px; align-items: start; }',
    '.pc-handed { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 4px 12px; }',
    '.pc-handed-label { color: var(--color-muted-text); }',
    '.pc-handed-v { font: 800 26px var(--font-numerals); }',
    '.pc-left { grid-column: 1 / -1; min-block-size: 1.4em; color: var(--color-danger); font-weight: 600; }',
    '.pc-left--ok { color: var(--color-success); font-size: 20px; }',
    '.pc-cash .ps-quick { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }',
    '.pc-wait { display: grid; justify-items: center; gap: 12px; padding: 26px 16px; text-align: center; }',
    '.pc-wait-art { display: grid; place-items: center; inline-size: 96px; block-size: 96px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-primary); }',
    '.pc-wait-art .ps-glyph { inline-size: 44px; block-size: 44px; }',
    '.pc-wait--on .pc-wait-art { animation: pc-pulse 1.2s ease-in-out infinite; }',
    '@keyframes pc-pulse { 50% { box-shadow: 0 0 0 14px color-mix(in srgb, var(--color-primary) 12%, transparent); } }',
    '@media (prefers-reduced-motion: reduce) { .pc-wait--on .pc-wait-art { animation: none; } }',
    '.pc-approved { display: flex; justify-content: center; align-items: center; gap: 8px; color: var(--color-success); font-size: 18px; }',
    '.pc-approved .ps-glyph { inline-size: 26px; block-size: 26px; }',
    '@container dv-screen (max-width: 760px) { .pc-cash { grid-template-columns: minmax(0, 1fr); } .pc-no { display: none; } .pc-order-head { flex-wrap: wrap; } }'
  ].join('\n');

  H.scenes['pos-cafe'] = {
    css: CSS, // the kit's styles come with the device frames' (preview.js)
    render: render,
    text: TEXT,
    start: start,
    device: 'pos'
  };
})(typeof self !== 'undefined' ? self : this);

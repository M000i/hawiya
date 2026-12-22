/*
 * From page to page, in the examples that have pages of their own (phase 9, batch 3): the store, the magazine and the
 * office. It loads only with them (scene-loader.js), after the website kit. preview.js gives the scenes ctx.pages.
 * Browser: window.Hawiya.web.pages (load web.js first).
 *
 *   ctx.pages(seen)  seen is the scene's own object ({} at first), kept from one drawing to the next. It returns:
 *     begin(page, list, step)  at the start of a drawing: the name of the page, what the list in it shows (its
 *                       filters, order and view), and the step of a checkout. It says true when the page is another one.
 *     end(node)         at its end, with the scene's node: what changed moves once the node is in the window
 *     press(ev)         before a page opens: the card that was pressed
 *     from(page)        true when the page before this one was that page (a crumb to it then goes back, as Back does)
 *     settle(back)      after a page opened: the window at its top, or on the way back where it was, with the focus on
 *                       the card that was opened (then true)
 *
 * What moves, by what the nodes carry, as in the pack (core/site-motion.js, whose code this follows):
 *   data-opens="key"   the picture of a card, and data-opened="key" the same picture at the top of its page: it grows
 *                      from the one into the other, and shrinks back into its card
 *   data-move="key"    a thing in a list: it goes to its new place from where it is seen, and its picture to its new
 *                      size; what is new fades in, and what leaves fades where it was
 *   data-step          the part a step of the checkout changes: it slides, forward or back
 * The browser's own view transitions cover the whole window, not the preview alone, so this is drawn by hand. Nothing
 * waits for it: a drawing in the middle of a move shows the end of it. An identity without motion, a visitor who asked
 * for less of it and the review page get the pages at once.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var W0 = (H.web = H.web || {});

  var CSS = [
    '.hw-grow { position: absolute; z-index: 10; inset: 0; overflow: clip; pointer-events: none; }',
    '.hw-grow.is-under { z-index: 0; }',
    '.hw-grow > * { display: contents !important; }',
    '.hw-grow > * > * { position: absolute !important; box-sizing: border-box; margin: 0 !important; transition: none !important; }'
  ].join('\n');

  function numbers(ctx) {
    var n = H.generate && H.generate.siteNumbers ? H.generate.siteNumbers(ctx.motion) : null;
    return n && !n.still && !W0.still(ctx) ? n : null;
  }
  function windowOf(node) {
    var top = node && node.getRootNode ? node.getRootNode() : null;
    var host = top && top.host ? top.host : null;
    return host && host.closest ? host.closest('.stage-window') : null;
  }
  function all(node, name) {
    return Array.prototype.slice.call(node.querySelectorAll('[' + name + ']'));
  }
  // Where a node is, in the page's pixels, with its corners; null outside the window it is seen through.
  function place(node, view) {
    var r = node.getBoundingClientRect();
    if (!r.width || !r.height || !view) return null;
    if (r.bottom <= view.top || r.top >= view.bottom || r.right <= view.left || r.left >= view.right) return null;
    var css = root.getComputedStyle(node);
    return {
      left: r.left,
      top: r.top,
      right: r.right,
      width: r.width,
      height: r.height,
      round: parseFloat(css.borderTopLeftRadius) || 0
    };
  }

  // How a thing of a list is seen: its place, how far it has faded in, and its picture's place.
  function look(n, view) {
    var picture = n.querySelector('[data-opens]');
    var css = root.getComputedStyle(n);
    return {
      n: n,
      box: n.parentNode,
      at: place(n, view),
      shown: Number(css.opacity),
      font: css.fontSize,
      picture: picture,
      frame: picture && place(picture, view)
    };
  }
  // A copy of a node, over the page and under the header, at a place of the window. `box`: what it stood in, for the
  // styles that come from there.
  function copyOf(source, box, at, font, node) {
    var layer = document.createElement('div');
    layer.className = 'hw-grow';
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    var copy = source.cloneNode(true);
    var shell = box && box.nodeType === 1 ? box.cloneNode(false) : document.createElement('div');
    [shell, copy].concat(Array.prototype.slice.call(copy.querySelectorAll('*'))).forEach(function (x) {
      ['id', 'data-k', 'data-opens', 'data-opened', 'data-move', 'role', 'aria-label', 'tabindex'].forEach(
        function (a) {
          x.removeAttribute(a);
        }
      );
    });
    shell.appendChild(copy);
    layer.appendChild(shell);
    node.appendChild(layer);
    var edge = layer.getBoundingClientRect();
    var k = layer.offsetWidth ? edge.width / layer.offsetWidth : 1; // the preview may be drawn smaller
    copy.style.left = (at.left - edge.left) / k + 'px';
    copy.style.top = (at.top - edge.top) / k + 'px';
    copy.style.right = 'auto';
    copy.style.width = at.width / k + 'px';
    copy.style.height = at.height / k + 'px';
    copy.style.fontSize = font;
    return { layer: layer, copy: copy, k: k };
  }

  function make(ctx, seen) {
    var was = null; // what the drawing before this one showed

    function begin(page, list, step) {
      if (!ctx.live) return false;
      var old = seen.root && seen.root.isConnected ? seen.root : null;
      var turned = seen.page !== undefined && seen.page !== page;
      var moved = turned || seen.list !== list || seen.step !== step;
      if (old && moved) {
        was = { turned: turned, step: seen.step, cards: {}, own: null, things: {} };
        var box = windowOf(old);
        var view = box && numbers(ctx) ? box.getBoundingClientRect() : null;
        if (turned) {
          seen.back = seen.last && seen.last.page === page ? seen.last : null;
          seen.last = { page: seen.page, top: box ? box.scrollTop : 0, card: seen.pressed || null };
          var picture = old.querySelector('[data-opened]');
          if (picture)
            was.own = {
              key: picture.getAttribute('data-opened'),
              at: place(picture, view),
              card: seen.back && seen.back.card
            };
          all(old, 'data-opens').forEach(function (n, i) {
            var key = n.getAttribute('data-opens');
            var chosen = !!seen.pressed && seen.pressed.i === i;
            if (was.cards[key] && !chosen) return;
            var at = place(n, view);
            if (at) was.cards[key] = at;
          });
        } else if (view)
          all(old, 'data-move').forEach(function (n) {
            was.things[n.getAttribute('data-move')] = look(n, view);
          });
      }
      seen.pressed = null;
      seen.page = page;
      seen.list = list;
      seen.step = step;
      return turned;
    }

    function end(node) {
      if (!ctx.live) return;
      seen.root = node;
      if (!was || !numbers(ctx) || !node.animate) return;
      var before = was;
      Promise.resolve().then(function () {
        if (node.isConnected && seen.root === node) play(node, before);
      });
    }

    function play(node, before) {
      var n = numbers(ctx);
      var box = windowOf(node);
      if (!n || !box) return;
      var view = box.getBoundingClientRect();
      var easing = 'cubic-bezier(' + ctx.motion.easing.standard.join(', ') + ')';
      var rtl = ctx.lang === 'ar';
      var picture;
      if (before.turned) {
        picture = node.querySelector('[data-opened]');
        var from = picture && before.cards[picture.getAttribute('data-opened')];
        if (!from && before.own && before.own.at) {
          from = before.own.at;
          picture = cardOf(node, before.own.key, before.own.card, view);
        }
        if (from && picture) grow(node, picture, from, view, { duration: n.openDuration, easing: easing });
      } else if (typeof before.step === 'number' && typeof seen.step === 'number' && before.step !== seen.step) {
        var part = node.querySelector('[data-step]');
        var side = (rtl ? -1 : 1) * (seen.step > before.step ? 1 : -1) * n.sectionDistance;
        if (part)
          part.animate(
            { opacity: [0, 1], translate: [side + 'px 0px', '0px 0px'] },
            { duration: n.pageDuration, easing: easing }
          );
      } else rearrange(node, before.things, view, { duration: ctx.motion.duration.slow, easing: easing }, rtl);
    }

    // The card a page was opened from, or the first one with its picture; only one that is seen.
    function cardOf(node, key, card, view) {
      var cards = all(node, 'data-opens');
      var one = card && cards[card.i];
      return [one].concat(cards).filter(function (c) {
        return c && c.getAttribute('data-opens') === key && place(c, view);
      })[0];
    }

    // A copy of the picture goes from where the other one was to the picture's own place, over the page and under the
    // header. It keeps its shape: it is as large as covers the first place, cut to it, and the cut opens.
    function grow(node, picture, from, view, how) {
      var to = place(picture, view);
      if (!to) return;
      var over = copyOf(picture, null, to, root.getComputedStyle(picture).fontSize, node);
      var layer = over.layer;
      var copy = over.copy;
      var k = over.k;
      var width = to.width / k;
      var height = to.height / k;
      var scale = Math.max(from.width / to.width, from.height / to.height);
      var x = (from.left + from.width / 2 - to.left - to.width / 2) / k;
      var y = (from.top + from.height / 2 - to.top - to.height / 2) / k;
      var cutX = Math.max(0, (width - from.width / k / scale) / 2);
      var cutY = Math.max(0, (height - from.height / k / scale) / 2);
      picture.style.visibility = 'hidden';
      var move = copy.animate(
        [
          {
            transform: 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')',
            clipPath: 'inset(' + cutY + 'px ' + cutX + 'px round ' + from.round / scale + 'px)'
          },
          { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px round ' + to.round + 'px)' }
        ],
        how
      );
      var done = function () {
        layer.remove();
        picture.style.visibility = '';
      };
      move.onfinish = done;
      move.oncancel = done;
    }

    function rearrange(node, things, view, how, rtl) {
      var side = rtl ? 'right' : 'left';
      var k = node.offsetWidth ? node.getBoundingClientRect().width / node.offsetWidth : 1;
      var there = {};
      all(node, 'data-move')
        .map(function (n) {
          return look(n, view);
        })
        .forEach(function (b) {
          var key = b.n.getAttribute('data-move');
          var a = things[key];
          there[key] = true;
          if (!b.at) return;
          if (!a || !a.at) return void b.n.animate({ opacity: [0, b.shown] }, how);
          if (a.shown < b.shown) b.n.animate({ opacity: [a.shown, b.shown] }, how);
          var x = a.at[side] - b.at[side];
          var y = a.at.top - b.at.top;
          if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5)
            b.n.animate({ translate: [x / k + 'px ' + y / k + 'px', '0px 0px'] }, how);
          if (!a.frame || !b.frame || Math.abs(a.frame.width - b.frame.width) < 1) return;
          var origin = side + ' top';
          x = a.frame[side] - a.at[side] - b.frame[side] + b.at[side];
          y = a.frame.top - a.at.top - b.frame.top + b.at.top;
          b.picture.animate(
            {
              transformOrigin: [origin, origin],
              translate: [x / k + 'px ' + y / k + 'px', '0px 0px'],
              scale: [a.frame.width / b.frame.width, 1]
            },
            how
          );
        });
      Object.keys(things).forEach(function (key) {
        var a = things[key];
        if (there[key] || !a.at) return;
        var over = copyOf(a.n, a.box, a.at, a.font, node);
        over.layer.className += ' is-under'; // what moves to its place goes over what leaves it
        node.insertBefore(over.layer, node.firstChild);
        var fade = over.copy.animate(
          { opacity: [a.shown, 0] },
          { duration: ctx.motion.duration.fast, easing: how.easing, fill: 'forwards' }
        );
        fade.onfinish = fade.oncancel = function () {
          over.layer.remove();
        };
      });
    }

    return {
      begin: begin,
      end: end,
      press: function (ev) {
        var t = ev && ev.currentTarget;
        var card = t && t.closest ? t.closest('[data-move]') || t : null;
        var picture = card && (card.hasAttribute('data-opens') ? card : card.querySelector('[data-opens]'));
        var name = t && t.closest ? (t.getAttribute('data-k') ? t : card.querySelector('[data-title]')) : null;
        seen.pressed =
          picture && seen.root
            ? { i: all(seen.root, 'data-opens').indexOf(picture), k: name && name.getAttribute('data-k') }
            : null;
      },
      from: function (page) {
        return !!seen.last && seen.last.page === page;
      },
      settle: function (back) {
        var box = windowOf(seen.root);
        if (!box) return false;
        box.scrollTo({ top: back && seen.back ? seen.back.top : 0, behavior: 'instant' });
        var k = back && seen.back && seen.back.card && seen.back.card.k;
        var key = k ? seen.root.querySelector('[data-k="' + k + '"]') : null;
        if (key) key.focus({ preventScroll: true });
        return !!key;
      }
    };
  }

  W0.pages = make;
  W0.css = (W0.css ? W0.css + '\n' : '') + CSS;
  W0.pagesCss = CSS;
})(typeof self !== 'undefined' ? self : this);

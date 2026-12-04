/*
 * Ready identities with a dedicated layout. Drawings use the same identity tokens
 * and language, direction and mode as every other scene.
 */
(function () {
  'use strict';

  var H = window.Hawiya;
  var families = Object.values(H.layoutSamples || {});
  var drawings = Object.assign.apply(
    Object,
    [{}].concat(
      families.map(function (family) {
        return family.drawings;
      })
    )
  );
  var css = [
    '.identity-layout { max-inline-size: 64rem; margin-inline: auto; padding: clamp(16px, 4vw, 48px); }',
    '.identity-layout-head { margin-block-end: var(--space-5); }',
    '.identity-layout-head h2 { margin: 0 0 .45em; font: 700 clamp(1.25rem, 4vw, var(--font-size-xl))/1.25 var(--font-heading); }',
    '.identity-layout-head p { max-inline-size: 65ch; margin: 0; color: var(--color-muted-text); }',
    '.identity-layout-body { min-inline-size: 0; }',
    '.identity-layout :where(button, input, select, a):focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
    '@media (prefers-reduced-motion: reduce) { .identity-layout *, .identity-layout *::before, .identity-layout *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }'
  ].concat(
    families.map(function (family) {
      return family.css;
    })
  );

  function has(id) {
    return Object.prototype.hasOwnProperty.call(drawings, id);
  }

  H.scenes = H.scenes || {};
  H.scenes['identity-layout'] = {
    css: css.join('\n'),
    has: has,
    render: function (ctx) {
      var layout = ctx.layout;
      var root = ctx.el('section', 'identity-layout');
      if (!layout || !has(layout.id)) return root;

      root.setAttribute('data-layout', layout.id);
      var head = ctx.el('header', 'identity-layout-head');
      head.appendChild(ctx.el('h2', null, layout.name[ctx.lang]));
      head.appendChild(ctx.el('p', null, layout.description[ctx.lang]));
      root.appendChild(head);

      var body = ctx.el('div', 'identity-layout-body');
      body.appendChild(drawings[layout.id](ctx));
      body.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').forEach(function (control, index) {
        if (!control.hasAttribute('data-k')) control.setAttribute('data-k', 'layout-' + index);
      });
      root.appendChild(body);
      return root;
    }
  };
})();

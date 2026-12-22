/*
 * Brand and payment glyphs for websites and stores (add-ons batch 5). Browser: window.Hawiya.brands; Node: require.
 * No dependencies. The website examples and panels draw the WhatsApp key, the payment badges of Visa and Mastercard
 * and the decorative QR mark from here.
 *
 *   LIST                          the glyphs: whatsapp, qr, visa, mastercard
 *   pick(glyph, icons)            → { library, variant }: the set a glyph is drawn from for an identity's icons
 *                                   (extensions.icons: library, weight, fill). WhatsApp and the QR mark: the identity's
 *                                   own library when it draws them (Phosphor, Tabler, MingCute), in its weight and fill;
 *                                   otherwise Phosphor, in the nearest weight and fill. Visa and Mastercard: MingCute
 *                                   for a MingCute identity, otherwise Tabler (Phosphor has neither)
 *   glyph(doc, name, icons)       <span class="hw-icon hw-brand-icon" data-glyph data-library> with the glyph as an
 *                                   inline SVG (aria-hidden: the key or badge says the name in words)
 *   iconName(name, icons)         which pack icon is drawn (e.g. "ph:whatsapp-logo"), for tests and notes
 *   shapes(name, icons)           its drawing as data (the tests hold DESIGN.md's card marks to it)
 *
 * Only these four have glyphs: mada, Apple Pay, STC Pay, tabby and tamara have none in the installed packs, so a page
 * shows them as neutral text badges with their names, never a drawn or imitated logo or an invented brand colour. The
 * glyphs are drawn in one colour (currentColor); the real product uses each provider's official assets and guidelines.
 *
 * The shapes are copied, unchanged, from the installed icon packs (@iconify-json/ph 1.2.2, @iconify-json/tabler
 * 1.2.46, @iconify-json/mingcute 1.2.9): Phosphor Icons (MIT), Tabler Icons (MIT) and MingCute
 * (Apache-2.0), the sources the icons element names in library/sources.json. They are rebuilt node by node (a fixed list of
 * tags and attributes), never parsed as markup.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.brands = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SVG = 'http://www.w3.org/2000/svg';
  var LIST = ['whatsapp', 'qr', 'visa', 'mastercard'];
  var TAGS = ['path', 'g', 'rect', 'circle'];
  var ATTRS = [
    'fill',
    'd',
    'stroke',
    'stroke-linecap',
    'stroke-linejoin',
    'stroke-width',
    'fill-rule',
    'clip-rule',
    'x',
    'y',
    'width',
    'height',
    'rx',
    'ry',
    'cx',
    'cy',
    'r',
    'opacity'
  ];

  // library → variant → glyph → { icon, viewBox, shapes: [[tag, attrs, children]] }
  var SETS = {
    phosphor: {
      thin: {
        whatsapp: {
          icon: 'ph:whatsapp-logo-thin',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'm185.79 148.42l-32-16a4 4 0 0 0-4 .25l-16.64 11.1a44.56 44.56 0 0 1-20.91-20.91l11.1-16.64a4 4 0 0 0 .25-4l-16-32A4 4 0 0 0 104 68a36 36 0 0 0-36 36a84.09 84.09 0 0 0 84 84a36 36 0 0 0 36-36a4 4 0 0 0-2.21-3.58M152 180a76.08 76.08 0 0 1-76-76a28 28 0 0 1 25.58-27.9l13.8 27.61l-11 16.54A4 4 0 0 0 104 124a52.43 52.43 0 0 0 28 28a4 4 0 0 0 3.76-.37l16.54-11l27.61 13.8A28 28 0 0 1 152 180M128 28a100 100 0 0 0-87.47 148.5l-11.9 35.69a12 12 0 0 0 15.18 15.18l35.69-11.9A100 100 0 1 0 128 28m0 192a92 92 0 0 1-46.07-12.35a4.05 4.05 0 0 0-2-.54a4 4 0 0 0-1.27.21l-37.38 12.46a4 4 0 0 1-5.06-5.06l12.46-37.38a4 4 0 0 0-.33-3.27A92 92 0 1 1 128 220'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'ph:qr-code-thin',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M104 44H56a12 12 0 0 0-12 12v48a12 12 0 0 0 12 12h48a12 12 0 0 0 12-12V56a12 12 0 0 0-12-12m4 60a4 4 0 0 1-4 4H56a4 4 0 0 1-4-4V56a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4Zm-4 36H56a12 12 0 0 0-12 12v48a12 12 0 0 0 12 12h48a12 12 0 0 0 12-12v-48a12 12 0 0 0-12-12m4 60a4 4 0 0 1-4 4H56a4 4 0 0 1-4-4v-48a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4Zm92-156h-48a12 12 0 0 0-12 12v48a12 12 0 0 0 12 12h48a12 12 0 0 0 12-12V56a12 12 0 0 0-12-12m4 60a4 4 0 0 1-4 4h-48a4 4 0 0 1-4-4V56a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4Zm-64 72v-32a4 4 0 0 1 8 0v32a4 4 0 0 1-8 0m72-16a4 4 0 0 1-4 4h-28v44a4 4 0 0 1-4 4h-32a4 4 0 0 1 0-8h28v-60a4 4 0 0 1 8 0v12h28a4 4 0 0 1 4 4m0 32v16a4 4 0 0 1-8 0v-16a4 4 0 0 1 8 0'
              },
              []
            ]
          ]
        }
      },
      light: {
        whatsapp: {
          icon: 'ph:whatsapp-logo-light',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'm186.68 146.63l-32-16a6 6 0 0 0-6 .38L133 141.46A42.5 42.5 0 0 1 114.54 123L125 107.33a6 6 0 0 0 .38-6l-16-32A6 6 0 0 0 104 66a38 38 0 0 0-38 38a86.1 86.1 0 0 0 86 86a38 38 0 0 0 38-38a6 6 0 0 0-3.32-5.37M152 178a74.09 74.09 0 0 1-74-74a26 26 0 0 1 22.42-25.75l12.66 25.32l-10.39 15.58a6 6 0 0 0-.54 5.63a54.43 54.43 0 0 0 29.07 29.07a6 6 0 0 0 5.63-.54l15.58-10.39l25.32 12.66A26 26 0 0 1 152 178M128 26a102 102 0 0 0-89.65 150.69l-11.62 34.87a14 14 0 0 0 17.71 17.71l34.87-11.62A102 102 0 1 0 128 26m0 192a90 90 0 0 1-45.06-12.08a6.1 6.1 0 0 0-3-.81a6.2 6.2 0 0 0-1.9.31l-37.39 12.46a2 2 0 0 1-2.53-2.53L50.58 178a6 6 0 0 0-.5-4.91A90 90 0 1 1 128 218'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'ph:qr-code-light',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M104 42H56a14 14 0 0 0-14 14v48a14 14 0 0 0 14 14h48a14 14 0 0 0 14-14V56a14 14 0 0 0-14-14m2 62a2 2 0 0 1-2 2H56a2 2 0 0 1-2-2V56a2 2 0 0 1 2-2h48a2 2 0 0 1 2 2Zm-2 34H56a14 14 0 0 0-14 14v48a14 14 0 0 0 14 14h48a14 14 0 0 0 14-14v-48a14 14 0 0 0-14-14m2 62a2 2 0 0 1-2 2H56a2 2 0 0 1-2-2v-48a2 2 0 0 1 2-2h48a2 2 0 0 1 2 2Zm94-158h-48a14 14 0 0 0-14 14v48a14 14 0 0 0 14 14h48a14 14 0 0 0 14-14V56a14 14 0 0 0-14-14m2 62a2 2 0 0 1-2 2h-48a2 2 0 0 1-2-2V56a2 2 0 0 1 2-2h48a2 2 0 0 1 2 2Zm-64 72v-32a6 6 0 0 1 12 0v32a6 6 0 0 1-12 0m76-16a6 6 0 0 1-6 6h-26v42a6 6 0 0 1-6 6h-32a6 6 0 0 1 0-12h26v-58a6 6 0 0 1 12 0v10h26a6 6 0 0 1 6 6m0 32v16a6 6 0 0 1-12 0v-16a6 6 0 0 1 12 0'
              },
              []
            ]
          ]
        }
      },
      regular: {
        whatsapp: {
          icon: 'ph:whatsapp-logo',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'm187.58 144.84l-32-16a8 8 0 0 0-8 .5l-14.69 9.8a40.55 40.55 0 0 1-16-16l9.8-14.69a8 8 0 0 0 .5-8l-16-32A8 8 0 0 0 104 64a40 40 0 0 0-40 40a88.1 88.1 0 0 0 88 88a40 40 0 0 0 40-40a8 8 0 0 0-4.42-7.16M152 176a72.08 72.08 0 0 1-72-72a24 24 0 0 1 19.29-23.54l11.48 23L101 118a8 8 0 0 0-.73 7.51a56.47 56.47 0 0 0 30.15 30.15A8 8 0 0 0 138 155l14.61-9.74l23 11.48A24 24 0 0 1 152 176M128 24a104 104 0 0 0-91.82 152.88l-11.35 34.05a16 16 0 0 0 20.24 20.24l34.05-11.35A104 104 0 1 0 128 24m0 192a87.87 87.87 0 0 1-44.06-11.81a8 8 0 0 0-6.54-.67L40 216l12.47-37.4a8 8 0 0 0-.66-6.54A88 88 0 1 1 128 216'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'ph:qr-code',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M104 40H56a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16V56a16 16 0 0 0-16-16m0 64H56V56h48zm0 32H56a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16v-48a16 16 0 0 0-16-16m0 64H56v-48h48zm96-160h-48a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16V56a16 16 0 0 0-16-16m0 64h-48V56h48zm-64 72v-32a8 8 0 0 1 16 0v32a8 8 0 0 1-16 0m80-16a8 8 0 0 1-8 8h-24v40a8 8 0 0 1-8 8h-32a8 8 0 0 1 0-16h24v-56a8 8 0 0 1 16 0v8h24a8 8 0 0 1 8 8m0 32v16a8 8 0 0 1-16 0v-16a8 8 0 0 1 16 0'
              },
              []
            ]
          ]
        }
      },
      bold: {
        whatsapp: {
          icon: 'ph:whatsapp-logo-bold',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M187.3 159.06A36.09 36.09 0 0 1 152 188a84.09 84.09 0 0 1-84-84a36.09 36.09 0 0 1 28.94-35.3A12 12 0 0 1 110 75.1l11.48 23a12 12 0 0 1-.75 12l-8.52 12.78a44.56 44.56 0 0 0 20.91 20.91l12.78-8.52a12 12 0 0 1 12-.75l23 11.48a12 12 0 0 1 6.4 13.06M236 128a108 108 0 0 1-157.23 96.15L46.34 235A20 20 0 0 1 21 209.66l10.81-32.43A108 108 0 1 1 236 128m-24 0a84 84 0 1 0-156.73 42.06a12 12 0 0 1 1 9.81l-9.93 29.79l29.79-9.93a12.1 12.1 0 0 1 3.8-.62a12 12 0 0 1 6 1.62A84 84 0 0 0 212 128'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'ph:qr-code-bold',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M100 36H56a20 20 0 0 0-20 20v44a20 20 0 0 0 20 20h44a20 20 0 0 0 20-20V56a20 20 0 0 0-20-20m-4 60H60V60h36Zm4 40H56a20 20 0 0 0-20 20v44a20 20 0 0 0 20 20h44a20 20 0 0 0 20-20v-44a20 20 0 0 0-20-20m-4 60H60v-36h36ZM200 36h-44a20 20 0 0 0-20 20v44a20 20 0 0 0 20 20h44a20 20 0 0 0 20-20V56a20 20 0 0 0-20-20m-4 60h-36V60h36Zm-60 76v-24a12 12 0 0 1 24 0v24a12 12 0 0 1-24 0m84-8a12 12 0 0 1-12 12h-12v32a12 12 0 0 1-12 12h-36a12 12 0 0 1 0-24h24v-48a12 12 0 0 1 24 0v4h12a12 12 0 0 1 12 12'
              },
              []
            ]
          ]
        }
      },
      fill: {
        whatsapp: {
          icon: 'ph:whatsapp-logo-fill',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'm152.58 145.23l23 11.48A24 24 0 0 1 152 176a72.08 72.08 0 0 1-72-72a24 24 0 0 1 19.29-23.54l11.48 23L101 118a8 8 0 0 0-.73 7.51a56.47 56.47 0 0 0 30.15 30.15A8 8 0 0 0 138 155ZM232 128a104 104 0 0 1-152.88 91.82l-34.05 11.35a16 16 0 0 1-20.24-20.24l11.35-34.05A104 104 0 1 1 232 128m-40 24a8 8 0 0 0-4.42-7.16l-32-16a8 8 0 0 0-8 .5l-14.69 9.8a40.55 40.55 0 0 1-16-16l9.8-14.69a8 8 0 0 0 .5-8l-16-32A8 8 0 0 0 104 64a40 40 0 0 0-40 40a88.1 88.1 0 0 0 88 88a40 40 0 0 0 40-40'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'ph:qr-code-fill',
          viewBox: '0 0 256 256',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M120 56v48a16 16 0 0 1-16 16H56a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16h48a16 16 0 0 1 16 16m-16 80H56a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16v-48a16 16 0 0 0-16-16m96-96h-48a16 16 0 0 0-16 16v48a16 16 0 0 0 16 16h48a16 16 0 0 0 16-16V56a16 16 0 0 0-16-16m-56 144a8 8 0 0 0 8-8v-32a8 8 0 0 0-16 0v32a8 8 0 0 0 8 8m64-32h-24v-8a8 8 0 0 0-16 0v56h-24a8 8 0 0 0 0 16h32a8 8 0 0 0 8-8v-40h24a8 8 0 0 0 0-16m0 32a8 8 0 0 0-8 8v16a8 8 0 0 0 16 0v-16a8 8 0 0 0-8-8'
              },
              []
            ]
          ]
        }
      }
    },
    tabler: {
      outline: {
        whatsapp: {
          icon: 'tabler:brand-whatsapp',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'g',
              {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'stroke-width': '2'
              },
              [
                ['path', { d: 'm3 21l1.65-3.8a9 9 0 1 1 3.4 2.9z' }, []],
                [
                  'path',
                  { d: 'M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0za5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1' },
                  []
                ]
              ]
            ]
          ]
        },
        qr: {
          icon: 'tabler:qrcode',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'stroke-width': '2',
                d: 'M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm3 12v.01M14 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM7 7v.01M4 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm13-8v.01M14 14h3m3 0v.01M14 14v3m0 3h3m0-3h3m0 0v3'
              },
              []
            ]
          ]
        },
        visa: {
          icon: 'tabler:brand-visa',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'stroke-width': '2',
                d: 'm21 15l-1-6l-2.5 6M9 15l1-6M3 9h1v6h.5L7 9m9 .5a.5.5 0 0 0-.5-.5h-.75c-.721 0-1.337.521-1.455 1.233l-.09.534A1.06 1.06 0 0 0 14.25 12a1.06 1.06 0 0 1 1.045 1.233l-.09.534A1.476 1.476 0 0 1 13.75 15H13a.5.5 0 0 1-.5-.5M18 14h2.7'
              },
              []
            ]
          ]
        },
        mastercard: {
          icon: 'tabler:brand-mastercard',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'g',
              {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'stroke-width': '2'
              },
              [
                ['path', { d: 'M11 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0' }, []],
                ['path', { d: 'M12 9.765a3 3 0 1 0 0 4.47' }, []],
                ['path', { d: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }, []]
              ]
            ]
          ]
        }
      },
      filled: {
        whatsapp: {
          icon: 'tabler:brand-whatsapp-filled',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M18.497 4.409a10 10 0 0 1-10.36 16.828l-.223-.098l-4.759.849l-.11.011a1 1 0 0 1-.11 0l-.102-.013l-.108-.024l-.105-.037l-.099-.047l-.093-.058l-.014-.011l-.012-.007l-.086-.073l-.077-.08l-.067-.088l-.056-.094l-.034-.07l-.04-.108l-.028-.128l-.012-.102a1 1 0 0 1 0-.125l.012-.1l.024-.11l.045-.122l1.433-3.304l-.009-.014A10 10 0 0 1 5.056 4.83l.215-.203a10 10 0 0 1 13.226-.217M9.5 7.5A1.5 1.5 0 0 0 8 9v1a6 6 0 0 0 6 6h1a1.5 1.5 0 0 0 0-3h-1l-.144.007a1.5 1.5 0 0 0-1.128.697l-.042.074l-.022-.007a4.01 4.01 0 0 1-2.435-2.435l-.008-.023l.075-.041A1.5 1.5 0 0 0 11 10V9a1.5 1.5 0 0 0-1.5-1.5'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'tabler:qrcode',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'stroke-width': '2',
                d: 'M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm3 12v.01M14 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM7 7v.01M4 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm13-8v.01M14 14h3m3 0v.01M14 14v3m0 3h3m0-3h3m0 0v3'
              },
              []
            ]
          ]
        },
        visa: {
          icon: 'tabler:brand-visa',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'stroke-width': '2',
                d: 'm21 15l-1-6l-2.5 6M9 15l1-6M3 9h1v6h.5L7 9m9 .5a.5.5 0 0 0-.5-.5h-.75c-.721 0-1.337.521-1.455 1.233l-.09.534A1.06 1.06 0 0 0 14.25 12a1.06 1.06 0 0 1 1.045 1.233l-.09.534A1.476 1.476 0 0 1 13.75 15H13a.5.5 0 0 1-.5-.5M18 14h2.7'
              },
              []
            ]
          ]
        },
        mastercard: {
          icon: 'tabler:brand-mastercard',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'g',
              {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'stroke-width': '2'
              },
              [
                ['path', { d: 'M11 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0' }, []],
                ['path', { d: 'M12 9.765a3 3 0 1 0 0 4.47' }, []],
                ['path', { d: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }, []]
              ]
            ]
          ]
        }
      }
    },
    mingcute: {
      outline: {
        whatsapp: {
          icon: 'mingcute:whatsapp-line',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M9.622 7.17c.192.073.44.308.551.412c.476.444.842.987 1.206 1.521c.079.116.183.249.227.388a.72.72 0 0 1-.075.59l-.138.161l-.924.686c-.061.066-.092.09-.094.186c-.005.259.836 1.279 1.034 1.477c.202.202 1.281 1.091 1.537 1.085c.1-.003.128-.038.193-.106c.364-.375.538-1.26 1.234-1.196c.353.033.999.578 1.252.773c.267.206.526.423.761.666c.5.518.642.78.261 1.42a2.8 2.8 0 0 1-.726.804a2.7 2.7 0 0 1-1.268.525c-1.288.159-3.024-.738-3.992-1.486A9.5 9.5 0 0 1 8.6 12.891c-.577-.856-1.007-1.837-1.142-2.865a2.71 2.71 0 0 1 1.313-2.674c.261-.155.546-.297.851-.182M6.84 20.56l-3.058.899c-.581.138-1.182-.198-1.272-.816a1 1 0 0 1 .031-.425l.899-3.058c-.777-1.336-1.278-2.777-1.406-4.325a10.04 10.04 0 0 1 5.75-9.906c3.791-1.764 8.333-.954 11.287 2s3.764 7.496 2 11.287a10.04 10.04 0 0 1-9.906 5.75c-1.548-.128-2.989-.629-4.325-1.406m-1.863-1.537l1.501-.441c.196-.048.319-.071.521-.058c.488.031.845.33 1.263.551a7.98 7.98 0 0 0 5.036.82c6.405-1.043 8.948-8.963 4.359-13.552S5.148 4.297 4.105 10.702a7.98 7.98 0 0 0 .82 5.036c.221.418.52.775.551 1.263c.013.202-.009.325-.058.521Z'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'mingcute:qrcode-line',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M11 19.057c-.063 1.1-.843 1.88-1.943 1.943H4.943c-.445-.026-.846-.153-1.198-.435c-.47-.377-.711-.915-.745-1.508v-4.114c.026-.445.153-.846.435-1.198c.377-.47.915-.711 1.508-.745h4.114c1.1.063 1.88.843 1.943 1.943Zm-5.994-4.051v3.988h3.988v-3.988Zm14.028-1.265c.262-.978 1.67-.978 1.932 0L21 14v6c-.03.451-.288.844-.741.966c-.656.176-1.217-.327-1.259-.966v-6Zm-3 4.5c.226-.842 1.396-.996 1.832-.241c.101.175.121.302.134.5V20c-.024.36-.178.68-.5.866a1 1 0 0 1-.759.1c-.453-.122-.711-.515-.741-.966v-1.5Zm-3-4.5c.262-.978 1.67-.978 1.932 0L15 14v6c-.03.451-.288.844-.741.966c-.656.176-1.217-.327-1.259-.966v-6Zm3 0c.226-.842 1.396-.996 1.832-.241c.101.175.121.302.134.5v1.5c-.024.36-.178.68-.5.866a1 1 0 0 1-.759.1c-.453-.122-.711-.515-.741-.966V14ZM21 9.057c-.063 1.1-.843 1.88-1.943 1.943h-4.114c-.445-.026-.846-.153-1.198-.435c-.47-.377-.711-.915-.745-1.508V4.943c.026-.445.153-.846.435-1.198c.377-.47.915-.711 1.508-.745h4.114c1.1.063 1.88.843 1.943 1.943Zm-5.994-4.051v3.988h3.988V5.006Zm-4.441-1.261c.282.352.409.753.435 1.198v4.114c-.063 1.1-.843 1.88-1.943 1.943H4.943c-.593-.034-1.131-.275-1.508-.745c-.282-.352-.409-.753-.435-1.198V4.943c.063-1.1.843-1.88 1.943-1.943h4.114c.593.034 1.131.275 1.508.745M5.006 5.006v3.988h3.988V5.006Z'
              },
              []
            ]
          ]
        },
        visa: {
          icon: 'mingcute:visa-line',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'm13.119 15l.236-.037c.199-.076.287-.248.324-.446l.103-.821a.8.8 0 0 0-.086-.477c-.145-.25-.421-.327-.657-.463a2.7 2.7 0 0 1-.67-.558c-.786-.89-.699-1.911-.526-3.008c.092-.578.34-1.095.763-1.503c1.014-.978 3.129-1.015 3.688.485c.227.609.126 1.489-.553 1.758a1 1 0 0 1-.989-.146c-.255-.203-.352-.472-.37-.784l-.236.037c-.2.076-.287.248-.324.447l-.102.82a.78.78 0 0 0 .086.477c.144.25.421.326.657.463c.254.145.477.34.67.558c.786.891.699 1.913.524 3.01a2.6 2.6 0 0 1-.763 1.501a2.4 2.4 0 0 1-.906.549c-.9.3-2.252.206-2.706-.764a2 2 0 0 1-.172-.943a2 2 0 0 1 .075-.492c.371-1.036 1.878-.813 1.934.337m5.324 0l-.507 1.351c-.111.248-.269.444-.522.559c-.844.384-1.602-.428-1.35-1.261l3-8c.189-.418.578-.698 1.053-.642c.474.056.788.418.875.869l1 8c.052.869-.874 1.482-1.606.913c-.219-.17-.327-.398-.378-.665L19.867 15Zm.75-2h.424l-.106-.848ZM5 10.485l1.064-2.836a1 1 0 0 1 1.033-.644c.676.065 1.025.733.839 1.346l-3 8c-.159.349-.442.605-.837.644C3.488 17.056 3.04 16.579 3 16V9c-.466-.061-.834-.25-.966-.741a1 1 0 0 1 .1-.759c.186-.322.506-.476.866-.5h1c.571.037.963.429 1 1Zm5.377-3.411c.435.177.642.599.615 1.05l-1 8c-.102.535-.549.939-1.116.868s-.9-.572-.868-1.116l1-8c.121-.629.74-1.058 1.369-.802'
              },
              []
            ]
          ]
        },
        mastercard: {
          icon: 'mingcute:mastercard-line',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M12 17.476c-.883.541-1.839.897-2.875.995c-5.345.51-8.994-5.362-6.136-9.921A6.54 6.54 0 0 1 5.05 6.489a6.5 6.5 0 0 1 3.45-.99c1.256 0 2.435.373 3.5 1.025c1.065-.652 2.244-1.025 3.5-1.025a6.52 6.52 0 0 1 3.934 1.325a6.53 6.53 0 0 1 2.112 2.784c1.786 4.511-1.85 9.323-6.671 8.863c-1.036-.098-1.992-.454-2.875-.995m1.57-9.537c1.899 2.275 1.899 5.847 0 8.122c.749.338 1.541.496 2.365.417a4.5 4.5 0 0 0 2.599-1.156a4.5 4.5 0 0 0 1.384-2.466c.704-3.666-2.995-6.427-6.348-4.917m-3.14 8.122c-1.899-2.275-1.899-5.847 0-8.122c-3.353-1.51-7.052 1.251-6.348 4.917a4.5 4.5 0 0 0 1.384 2.466a4.5 4.5 0 0 0 2.599 1.156c.824.079 1.616-.079 2.365-.417m1.57-1.24a4.53 4.53 0 0 0 0-5.642a4.53 4.53 0 0 0 0 5.642'
              },
              []
            ]
          ]
        }
      },
      filled: {
        whatsapp: {
          icon: 'mingcute:whatsapp-fill',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'm6.832 20.563l-3.032.891a1 1 0 0 1-.447.03c-.617-.098-.943-.705-.807-1.284l.892-3.032c-.326-.588-.427-.73-.684-1.354a10.05 10.05 0 0 1-.727-4.56c.282-3.825 2.827-7.234 6.41-8.601c3.646-1.39 7.877-.482 10.634 2.276s3.666 6.988 2.276 10.634c-1.367 3.583-4.776 6.128-8.601 6.41a10.05 10.05 0 0 1-4.56-.727c-.624-.257-.766-.358-1.354-.683M9.27 7.135c-.288.045-.579.249-.8.425c-1.251.989-1.198 2.336-.708 3.695c.338.939.882 1.795 1.54 2.542c1.087 1.235 2.502 2.259 4.121 2.643c.915.218 1.713.182 2.497-.403a2.8 2.8 0 0 0 .727-.805c.381-.639.239-.901-.261-1.419a7 7 0 0 0-.761-.666c-.253-.195-.899-.74-1.251-.773c-.697-.064-.87.821-1.234 1.196c-.066.068-.094.103-.194.106c-.326.008-1.553-1.084-1.785-1.355c-.153-.178-.79-.986-.786-1.207c.002-.096.033-.12.095-.186l.923-.686l.137-.161a.71.71 0 0 0 .075-.59c-.082-.261-.34-.561-.487-.769c-.335-.475-1.175-1.691-1.848-1.587'
              },
              []
            ]
          ]
        },
        qr: {
          icon: 'mingcute:qrcode-fill',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M20.229 13.026c.466.109.745.514.771.974v6c-.031.544-.431 1-1 1s-.969-.456-1-1v-6c.036-.63.584-1.124 1.229-.974m-3 4.5c.466.109.745.514.771.974V20c-.031.544-.431 1-1 1s-.969-.456-1-1v-1.5c.036-.63.584-1.124 1.229-.974m-3-4.5c.466.109.745.514.771.974v6c-.031.544-.431 1-1 1s-.969-.456-1-1v-6c.036-.63.584-1.124 1.229-.974m-4.905 0c.984.16 1.637 1.005 1.676 1.974v4c-.017.43-.129.83-.386 1.181c-.385.526-.973.793-1.614.819H5c-.43-.017-.83-.129-1.181-.386c-.526-.385-.793-.973-.819-1.614v-4c.046-1.146.854-1.954 2-2h4Zm7.905 0c.466.109.745.514.771.974v1.5c-.031.544-.431 1-1 1s-.969-.456-1-1V14c.036-.63.584-1.124 1.229-.974m2.095-10C20.308 3.186 20.961 4.031 21 5v4c-.017.43-.129.83-.386 1.181c-.385.526-.973.793-1.614.819h-4c-.43-.017-.83-.129-1.181-.386c-.526-.385-.793-.973-.819-1.614V5c.046-1.146.854-1.954 2-2h4Zm-10 0C10.308 3.186 10.961 4.031 11 5v4c-.017.43-.129.83-.386 1.181c-.385.526-.973.793-1.614.819H5c-.43-.017-.83-.129-1.181-.386C3.293 10.229 3.026 9.641 3 9V5c.046-1.146.854-1.954 2-2h4Z'
              },
              []
            ]
          ]
        },
        visa: {
          icon: 'mingcute:visa-fill',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M14.261 10.003c-.081.654-.11.484.433.797c.301.173.571.397.8.656c.535.607.789 1.373.793 2.174l2.309-6.157c.38-.864 1.363-1.269 2.201-.744c.395.248.61.636.691 1.085l1 8l.004.336c-.108 1.08-1.348 1.696-2.275 1.13c-.683-.418-.701-1.06-.791-1.78h-.636c-.182.483-.34 1.188-.753 1.584c-.852.815-2.221.369-2.491-.753a3.06 3.06 0 0 1-1.169.916c-1.235.538-3.078.304-3.619-1.092c-.117-.301-.145-.623-.148-.943c-.081.648-.059 1.371-.562 1.861c-.893.872-2.416.318-2.54-.923l.004-.336l.928-7.429l-.036.142l-3 8l-.143.286a1.5 1.5 0 0 1-.739.593C3.504 17.784 2.555 17.034 2.5 16V9.404c-1.103-.386-1.353-1.845-.435-2.577c.276-.22.588-.308.935-.327h1c.779.044 1.35.51 1.476 1.291c.122-.324.23-.629.487-.875c.966-.924 2.466-.228 2.528 1.059c.036-.283.091-.544.249-.788c.514-.797 1.671-.913 2.333-.235c.544.558.425 1.159.337 1.861c.409-1.578 1.861-2.517 3.471-2.284c.477.069.936.259 1.291.589c.777.722 1.071 2.188.225 2.979c-.247.23-.57.372-.907.398c-.497.039-.877-.169-1.229-.492m-3.046.374l-.527 4.216c.091-.246.162-.426.347-.621c.608-.647 1.617-.601 2.204.035c.083-.663.117-.492-.432-.807c-.3-.173-.57-.397-.799-.656c-.534-.605-.787-1.368-.793-2.167'
              },
              []
            ]
          ]
        },
        mastercard: {
          icon: 'mingcute:mastercard-fill',
          viewBox: '0 0 24 24',
          shapes: [
            [
              'path',
              {
                fill: 'currentColor',
                d: 'M12.045 17.502c.638-.526 1.252-1.037 1.738-1.714c1.606-2.237 1.606-5.337 0-7.574c-.486-.677-1.101-1.19-1.739-1.717c1.101-.625 2.174-.995 3.456-.997a6.5 6.5 0 0 1 4.188 1.529a6.5 6.5 0 0 1 1.905 2.703c1.667 4.478-1.972 9.195-6.721 8.738c-1.029-.099-1.937-.462-2.827-.968m-.09-11.005c-.637.528-1.252 1.04-1.738 1.717c-1.606 2.237-1.606 5.337 0 7.574c.486.677 1.1 1.188 1.737 1.714c-.89.506-1.798.869-2.827.968a6.5 6.5 0 0 1-3.413-.596C1.233 15.746.701 9.553 4.751 6.689A6.5 6.5 0 0 1 8.5 5.5c1.281.002 2.354.372 3.455.997M12 14.829c-.258-.357-.341-.441-.537-.839a4.54 4.54 0 0 1-.001-3.979c.197-.398.28-.482.538-.839c.258.357.341.441.538.839a4.54 4.54 0 0 1-.001 3.979c-.196.398-.279.482-.537.839'
              },
              []
            ]
          ]
        }
      }
    }
  };

  var PHOSPHOR_WEIGHTS = ['thin', 'light', 'regular', 'bold'];
  var CARDS = ['visa', 'mastercard'];

  function pick(name, icons) {
    var i = icons || {};
    var filled = i.fill === 'filled';
    if (CARDS.indexOf(name) !== -1)
      return { library: i.library === 'mingcute' ? 'mingcute' : 'tabler', variant: filled ? 'filled' : 'outline' };
    if (i.library === 'tabler' || i.library === 'mingcute')
      return { library: i.library, variant: filled ? 'filled' : 'outline' };
    var w = PHOSPHOR_WEIGHTS.indexOf(i.weight) !== -1 ? i.weight : 'regular';
    return { library: 'phosphor', variant: filled ? 'fill' : w };
  }

  function build(doc, node) {
    var n = doc.createElementNS(SVG, TAGS.indexOf(node[0]) !== -1 ? node[0] : 'g');
    Object.keys(node[1]).forEach(function (k) {
      if (ATTRS.indexOf(k) !== -1) n.setAttribute(k, node[1][k]);
    });
    node[2].forEach(function (c) {
      n.appendChild(build(doc, c));
    });
    return n;
  }

  function find(name, icons) {
    var p = pick(name, icons);
    var set = SETS[p.library][p.variant];
    return { pick: p, glyph: set ? set[name] : null };
  }

  function glyph(doc, name, icons) {
    var f = find(name, icons);
    var span = doc.createElement('span');
    span.className = 'hw-icon hw-brand-icon';
    span.setAttribute('aria-hidden', 'true');
    span.setAttribute('data-glyph', name);
    span.setAttribute('data-library', f.pick.library);
    if (!f.glyph) return span;
    var svg = doc.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', f.glyph.viewBox);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    f.glyph.shapes.forEach(function (s) {
      svg.appendChild(build(doc, s));
    });
    span.appendChild(svg);
    return span;
  }

  function iconName(name, icons) {
    var f = find(name, icons);
    return f.glyph ? f.glyph.icon : null;
  }

  // The glyph's drawing as data, for the tests of the pack, which holds the two card marks.
  function shapes(name, icons) {
    var f = find(name, icons);
    return f.glyph ? f.glyph.shapes : null;
  }

  return { LIST: LIST.slice(), pick: pick, glyph: glyph, iconName: iconName, shapes: shapes };
});

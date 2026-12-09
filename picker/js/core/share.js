/*
 * The share link (phase 6, batch 2, 2026-12-09): a project's choices carried in the link itself, with no server.
 * Browser: window.Hawiya.share. Node: require (tests).
 *
 *   share.encode(value)  -> Promise of a text that fits in a link: "1." + the JSON packed with the browser's own
 *                           deflate (CompressionStream), in base64url; "0." + the JSON in base64url where the browser
 *                           has no CompressionStream
 *   share.decode(text)   -> Promise of the value, or null for anything that is not a whole, readable code (cut short,
 *                           damaged, unknown version, over 64 KB once unpacked). Never throws.
 *   share.KEY            the link's fragment name: …/#share=<code>
 *
 * The page treats what it decodes as untrusted: it rebuilds the identity from it and checks it (state.js) before
 * anything is shown or kept, and it never replaces the user's work with it (projects.js opens it as a new project).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.share = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX = 65536; // bytes, unpacked
  var FORMAT = 'deflate-raw';

  // The browser's own (de)compression streams (Node has them too, for the tests).
  var Pack = typeof globalThis !== 'undefined' ? globalThis.CompressionStream : undefined;
  var Unpack = typeof globalThis !== 'undefined' ? globalThis.DecompressionStream : undefined;

  function packs() {
    return typeof Pack === 'function' && typeof Unpack === 'function';
  }

  function toBase64url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64url(text) {
    if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) return null;
    var b64 = text.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin;
    try {
      bin = atob(b64);
    } catch (e) {
      return null;
    }
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  // Runs bytes through a (de)compression stream, stopping once more than MAX bytes come out.
  function through(bytes, stream) {
    var reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
    var chunks = [];
    var size = 0;
    function next() {
      return reader.read().then(function (r) {
        if (r.done) {
          var out = new Uint8Array(size);
          var at = 0;
          chunks.forEach(function (c) {
            out.set(c, at);
            at += c.length;
          });
          return out;
        }
        size += r.value.length;
        if (size > MAX) {
          reader.cancel();
          throw new Error('too big');
        }
        chunks.push(r.value);
        return next();
      });
    }
    return next();
  }

  function encode(value) {
    var bytes = new TextEncoder().encode(JSON.stringify(value));
    if (!packs()) return Promise.resolve('0.' + toBase64url(bytes));
    return through(bytes, new Pack(FORMAT)).then(function (packed) {
      return '1.' + toBase64url(packed);
    });
  }

  function parse(bytes) {
    if (!bytes || bytes.length > MAX) return null;
    try {
      return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    } catch (e) {
      return null;
    }
  }

  function decode(text) {
    var m = typeof text === 'string' ? /^([01])\.([A-Za-z0-9_-]+)$/.exec(text) : null;
    if (!m) return Promise.resolve(null);
    var bytes = fromBase64url(m[2]);
    if (!bytes) return Promise.resolve(null);
    if (m[1] === '0') return Promise.resolve(parse(bytes));
    if (!packs()) return Promise.resolve(null);
    try {
      return through(bytes, new Unpack(FORMAT)).then(parse, function () {
        return null;
      });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  return { encode: encode, decode: decode, KEY: 'share' };
});

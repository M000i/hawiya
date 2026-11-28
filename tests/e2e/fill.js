// The page fills a message's {placeholders} with each value isolated (FSI…PDI, picker/js/ui/i18n.js: a hex code, a
// number or a Latin name keeps its own direction inside an Arabic sentence), so a test that builds the expected
// text from the dictionaries fills it the same way.
'use strict';
module.exports = (template, params) =>
  template.replace(/\{([a-zA-Z]+)\}/g, (all, k) =>
    Object.prototype.hasOwnProperty.call(params, k) ? '⁨' + params[k] + '⁩' : all
  );

'use strict';
// The parts every identity gained in the catalog plan's phase 1 (2026-12-07): extensions.sizes (the buttons, cards and
// icons templates' sizes) and extensions.modes (a light and dark rule other than the default). A draft or a saved
// identity from before reopens with them; the rest of its extensions must be as it was. They are tested in
// tests/modes-sizes.test.js. In phase 5 (2026-12-09) extensions.recipes, the chosen parts' code, tested in
// tests/chosen-parts.test.js. In phase 8 (2026-12-20) the motion personality's values.
function asBefore(extensions) {
  const out = { ...extensions };
  delete out.sizes;
  delete out.modes;
  delete out.recipes;
  // Phase 8 (2026-12-20): the motion personality's spring, press and stagger, added to every motion template.
  if (out.motionSpec) {
    out.motionSpec = { ...out.motionSpec };
    delete out.motionSpec.spring;
    delete out.motionSpec.press;
    delete out.motionSpec.stagger;
  }
  // Phase 9 (2026-12-22): the scroll story. An older identity has none, and says so once it is built again.
  if (out.site && out.site.sections && out.site.sections.story === 'none') {
    out.site = { ...out.site, sections: { ...out.site.sections } };
    delete out.site.sections.story;
  }
  return out;
}
module.exports = { asBefore };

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
  return out;
}
module.exports = { asBefore };

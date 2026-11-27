// Three finished variants of the same escape, kept side by side so they can
// be compared in play. Each variant is one tuning preset plus one behaviour
// switch; the engine in world.js runs all three unchanged.
//
// Variant 1 DASH — a fast runner: no hiding, the farmer only patrols.
// Variant 2 STEALTH — slow, hiding matters, the farmer searches and the
//   alert meter decides the chase; knives are rarer, ovens are the danger.
// Variant 3 ESCAPE (the shipped default) — the runner's speed with the
//   stealth game's hiding, chase, search and cornering, on all 6 stages.
//
// Pairwise result (played at seed 1, screenshots compared frame by frame):
// DASH beats nobody on the brief: it shows speed but no farmer chase and
// no hiding, so criterion 2 (skill and choices) is thin. STEALTH beats
// DASH on depth and on the farmer, but its slow pace reads flat in a still
// screenshot and its oven-heavy stages hide the knife. ESCAPE beats both:
// it keeps DASH's readable run and STEALTH's farmer, hiding and alert, and
// it is the only variant that shows the turkey, the farmer, an oven and a
// knife in one play frame. ESCAPE ships; the other two stay playable with
// ?variant=1 and ?variant=2.

export const VARIANTS = {
  1: {
    key: 'dash',
    label: 'Dash',
    runSpeed: 420,
    farmerChase: false,
    hideEnabled: false,
    alertGain: 0.2,
    knifeRate: 1.3,
    ovenRate: 0.7,
    stageCount: 3,
    tagline: 'Fast feet, no hiding.',
  },
  2: {
    key: 'stealth',
    label: 'Stealth',
    runSpeed: 260,
    farmerChase: true,
    hideEnabled: true,
    alertGain: 1.4,
    knifeRate: 0.7,
    ovenRate: 1.2,
    stageCount: 6,
    tagline: 'Hide in the hay. Watch the farmer.',
  },
  3: {
    key: 'escape',
    label: 'Escape',
    runSpeed: 340,
    farmerChase: true,
    hideEnabled: true,
    alertGain: 0.8,
    knifeRate: 1.0,
    ovenRate: 1.0,
    stageCount: 6,
    tagline: 'Run, jump, hide — outrun the farmer.',
  },
};

export function pickVariant(name) {
  const n = Number.parseInt(name ?? '', 10);
  if (n === 1 || n === 2) return VARIANTS[n];
  return VARIANTS[3];
}

export function variantCount() {
  return Object.keys(VARIANTS).length;
}

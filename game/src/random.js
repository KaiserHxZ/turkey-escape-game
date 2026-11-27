// Seeded randomness (mulberry32) plus a tiny string hash, so a ?seed= value
// rebuilds exactly the same stage layout, hazard pattern and screenshot
// scene on every machine. Nothing here reads Math.random after seeding.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Pick an integer in [min, max] from the seeded stream. */
export function pickInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

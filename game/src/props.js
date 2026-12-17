// props.js — populating a plate. Props are the countable objects of a
// scene (palms, lanterns, boats, signs…), laid out in three bands — sky,
// middle distance, foreground — from the plate seed. The larger feature
// props are the ones a forger can tamper with; the rest is honest clutter
// that makes the tampering hard to see.

import { makeRng, pick, range } from './rng.js';

// Which band each motif lives in: 0 sky, 1 middle, 2 foreground.
export const MOTIF_BAND = {
  bird: 0, balloon: 0, star: 0, butterfly: 0,
  palm: 1, pine: 1, tree: 1, house: 1, tower: 1, windmill: 1,
  boat: 1, lantern: 1, lamp: 1, sign: 1, cactus: 1,
  flower: 2, rock: 2, mushroom: 2, shell: 2, fish: 2, frog: 2, cat: 2,
};

const BAND_Y = [
  [0.10, 0.30],
  [0.42, 0.68],
  [0.74, 0.93],
];

/**
 * Grow the prop list for a plate: about a hundred objects (v2 density), of which the
 * feature props (roughly half, larger and on a jittered grid) are the
 * forgery candidates. Deterministic for a given scene.
 */
export function generateProps(scene) {
  const rng = makeRng(`${scene.seed}-props`);
  const palette = scene.palette;
  const accentPool = [palette[7], palette[8], palette[5], palette[3], palette[4]];
  const props = [];

  // Feature props on a jittered 7×4 lattice so even a 12-forgery Crown
  // Vault plate can spread its tricks across the whole glass.
  const cols = 7;
  const rows = 4;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const type = pick(rng, scene.motifs);
      const band = MOTIF_BAND[type] ?? 1;
      const [yMin, yMax] = BAND_Y[band];
      const latticeY = yMin + ((row + 0.5) / rows) * (yMax - yMin);
      props.push({
        type,
        x: (col + 0.5) / cols + range(rng, -0.035, 0.035),
        y: latticeY + range(rng, -0.02, 0.02),
        size: range(rng, 0.058, 0.082),
        color: pick(rng, accentPool),
        color2: pick(rng, accentPool),
        flip: rng() < 0.5 ? -1 : 1,
        rot: range(rng, -0.05, 0.05),
        digit: 1 + Math.floor(rng() * 9),
        feature: true,
        band,
      });
    }
  }

  // Honest clutter: smaller, denser, never tampered with.
  for (let i = 0; i < 72; i++) {
    const type = pick(rng, scene.motifs);
    const band = MOTIF_BAND[type] ?? 1;
    const [yMin, yMax] = BAND_Y[band];
    props.push({
      type,
      x: range(rng, 0.04, 0.96),
      y: range(rng, yMin, yMax),
      size: range(rng, 0.03, 0.05),
      color: pick(rng, accentPool),
      color2: pick(rng, accentPool),
      flip: rng() < 0.5 ? -1 : 1,
      rot: range(rng, -0.08, 0.08),
      digit: 1 + Math.floor(rng() * 9),
      feature: false,
      band,
    });
  }

  // Paint back-to-front: sky first, foreground last, small before large.
  props.sort((a, b) => a.band - b.band || a.y - b.y || a.size - b.size);
  return props;
}

/** Count of feature props a forger could choose from on this plate. */
export function featureCount(scene) {
  return generateProps(scene).filter((p) => p.feature).length;
}

// differences.js — the forger's fourteen tricks (twelve in v1, plus
// Upside-Down and Ghosted in v2). Every plate registers a
// set of forgeries drawn from these kinds; the forged panel is painted by
// applying each trick to one prop, and the player's click is tested
// against the same registry, so what is hidden is exactly what is counted.

import { makeRng, shuffled } from './rng.js';

export const FORGERY_KINDS = [
  { id: 'missing', label: 'Vanished', blurb: 'Something in the original is simply gone.' },
  { id: 'added', label: 'Smuggled In', blurb: 'An extra object the original never had.' },
  { id: 'recolor', label: 'Repainted', blurb: 'The same shape wearing a different colour.' },
  { id: 'resize', label: 'Grown or Shrunk', blurb: 'One object quietly changed its size.' },
  { id: 'moved', label: 'Shifted', blurb: 'It stands a few steps from where it should.' },
  { id: 'rotated', label: 'Tilted', blurb: 'Turned or flipped against its nature.' },
  { id: 'pattern', label: 'Patterned', blurb: 'Dots or stripes where the original was plain.' },
  { id: 'count', label: 'Doubled', blurb: 'A small twin appeared beside the original.' },
  { id: 'shadow', label: 'Shadow Trick', blurb: 'Its shadow moved, deepened, or vanished.' },
  { id: 'glow', label: 'Lantern Glow', blurb: 'It burns with a light it should not have.' },
  { id: 'numeral', label: 'Wrong Number', blurb: 'The painted numeral no longer agrees.' },
  { id: 'swapped', label: 'Swapped', blurb: 'It traded places and colours with a neighbour.' },
  { id: 'inverted', label: 'Upside-Down', blurb: 'Hung head-down against gravity and good taste.' },
  { id: 'faded', label: 'Ghosted', blurb: 'Faded to a pale ghost of itself.' },
];

/**
 * Register the forgeries for one plate. Candidate props are the larger
 * "feature" props; they are spread across the panel by a greedy pass so
 * no two forgeries crowd the same corner, and kinds cycle through a
 * shuffled deck so a plate shows as many tricks as it has forgeries.
 */
export function buildForgeries(scene, props) {
  const rng = makeRng(`${scene.seed}-forgeries`);
  const candidates = props.filter((p) => p.feature);
  const order = shuffled(rng, candidates);
  const chosen = [];
  for (const prop of order) {
    if (chosen.length >= scene.forgeries) break;
    const crowded = chosen.some((c) => Math.hypot(c.x - prop.x, c.y - prop.y) < 0.16);
    if (!crowded) chosen.push(prop);
  }
  for (const prop of order) {
    if (chosen.length >= scene.forgeries) break;
    if (!chosen.includes(prop)) chosen.push(prop);
  }
  const kinds = shuffled(rng, FORGERY_KINDS);
  return chosen.map((prop, i) => {
    const kind = kinds[i % kinds.length];
    return {
      id: `${scene.id}-${i}`,
      kind: kind.id,
      kindLabel: kind.label,
      propIndex: props.indexOf(prop),
      x: prop.x,
      y: prop.y,
      radius: 0.062,
      found: false,
      foundAt: 0,
    };
  });
}

/** The forgery registered against a prop index, if any. */
export function forgeryForProp(forgeries, propIndex) {
  return forgeries.find((f) => f.propIndex === propIndex) || null;
}

/**
 * Find the unfound forgery a click at panel-normalised (x, y) lands on.
 * The generous radius keeps the hunt about eyes, not pixel-perfect aim.
 */
export function forgeryAt(forgeries, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const f of forgeries) {
    if (f.found) continue;
    const d = Math.hypot(f.x - x, (f.y - y) * 1.25);
    if (d < f.radius && d < bestDist) {
      best = f;
      bestDist = d;
    }
  }
  return best;
}

/** How many forgeries of each kind the whole atlas registers. */
export function kindCensus(scenes, propsForScene) {
  const census = Object.fromEntries(FORGERY_KINDS.map((k) => [k.id, 0]));
  for (const scene of scenes) {
    for (const f of buildForgeries(scene, propsForScene(scene))) census[f.kind] += 1;
  }
  return census;
}

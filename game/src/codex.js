// codex.js — the curator's field guide to the forger's fourteen
// tricks and the conservatory's six modes. The almanac lists what each
// trick IS; the codex teaches how to SPOT it: the tell, the place to
// look first, and the mistake hunters make. The footer quotes the
// relevant entry after every find, so each sealed forgery teaches the
// hunter how the next one of its kind will betray itself.

/** Field-guide entries keyed by forgery kind id (see differences.js). */
export const KIND_GUIDE = {
  missing: {
    tell: 'A gap in a rhythm — count the repeating objects and find the short measure.',
    lookFirst: 'Rows of lanterns, flowers and birds, where one beat is missing.',
    mistake: 'Staring at what is present. Vanished things are found by counting.',
  },
  added: {
    tell: 'One object too many, often a shade too proud of itself.',
    lookFirst: 'Crowded corners where an extra prop can hide in the clutter.',
    mistake: 'Assuming both panels hold the same census. Count them.',
  },
  recolor: {
    tell: 'A colour that sings louder than its neighbours on one side only.',
    lookFirst: 'The brightest accent in each panel; compare its owner.',
    mistake: 'Matching shapes and ignoring paint. The forger loves paint.',
  },
  resize: {
    tell: 'A prop that breaks the size rhythm of its band.',
    lookFirst: 'Foreground objects, where a half-again growth is plainest.',
    mistake: 'Blaming perspective. These plates have none — sizes are honest.',
  },
  moved: {
    tell: 'A prop standing a few steps from its shadow, its pair, or its row.',
    lookFirst: 'Anything that should align: signs, lamps, boats on a waterline.',
    mistake: 'Checking what a thing is, not where it stands.',
  },
  rotated: {
    tell: 'A lean against the plate’s grain — tilted where everything else stands true.',
    lookFirst: 'Trees, towers and signs, whose upright is easy to judge.',
    mistake: 'Forgiving a tilt as charm. In this atlas, tilt is testimony.',
  },
  pattern: {
    tell: 'Dots or stripes blooming on a surface that was plain.',
    lookFirst: 'Large flat shapes: sails, roofs, balloons, shells.',
    mistake: 'Reading pattern as texture. The original glass is smooth.',
  },
  count: {
    tell: 'A small twin tucked beside its elder, sharing its colours.',
    lookFirst: 'Pairs. The forger doubles what already comes in twos.',
    mistake: 'Marking the elder. The twin is the forgery; the ring forgives either.',
  },
  shadow: {
    tell: 'A shadow too deep, too long, or fallen the wrong way.',
    lookFirst: 'The ground beneath every standing prop, left panel against right.',
    mistake: 'Never looking down. Shadows are the forger’s signature.',
  },
  glow: {
    tell: 'A halo of light around something that owns no flame.',
    lookFirst: 'Lanterns and lamps — then everything that is not one.',
    mistake: 'Blaming the season’s particles. Glow clings to one prop only.',
  },
  numeral: {
    tell: 'A painted number that disagrees with its twin across the glass.',
    lookFirst: 'Every sign, in order. Read them aloud; one will stumble.',
    mistake: 'Skimming numerals as decoration. They are the easiest lie to prove.',
  },
  swapped: {
    tell: 'Two neighbours wearing each other’s shape and colours.',
    lookFirst: 'Adjacent pairs of similar size — tree for pine, lantern for lamp.',
    mistake: 'Checking each prop alone. Swaps are only visible as a pair.',
  },
  inverted: {
    tell: 'A prop hung head-down, defying the gravity every other prop obeys.',
    lookFirst: 'Birds, balloons and lanterns — things with an obvious up.',
    mistake: 'Reading it as Tilted. Tilted leans; Upside-Down has fallen over.',
  },
  faded: {
    tell: 'A prop gone pale inside a dashed halo, a ghost of its twin.',
    lookFirst: 'Anything that looks washed out against a saturated plate.',
    mistake: 'Blaming the vignette. Ghosting wears a ring; vignette does not.',
  },
};

/** The guide entry for a kind id, or null for an unknown kind. */
export function guideFor(kindId) {
  return KIND_GUIDE[kindId] || null;
}

/**
 * One-line footer lesson after sealing a forgery of this kind:
 * "Ghosted — a prop gone pale inside a dashed halo…"
 */
export function lessonLine(kindLabel, kindId) {
  const guide = guideFor(kindId);
  if (!guide) return '';
  return `${kindLabel}: ${guide.tell}`;
}

/** Lesson lookup by the label the HUD already carries. */
export function lessonForLabel(kindLabel, kinds) {
  const kind = (kinds || []).find((k) => k.label === kindLabel);
  return kind ? lessonLine(kind.label, kind.id) : '';
}

/** Mode guide: what each of the six hunts rewards, in one line each. */
export const MODE_GUIDE = [
  { id: 'expedition', rewards: 'Patience. Stars for clean, hintless plates.' },
  { id: 'blitz', rewards: 'Speed. Finds buy seconds; misses burn them.' },
  { id: 'zen', rewards: 'Attention. No clock, endless hints, pure glass.' },
  { id: 'mirror', rewards: 'Suspicion. The forged panel is flipped whole.' },
  { id: 'marathon', rewards: 'Endurance. Eight plates, one clock, banked bonuses.' },
  { id: 'relay', rewards: 'Rhythm. Alternate panels or fumble the baton.' },
];

/** The one-line reward summary for a mode id. */
export function modeReward(modeId) {
  const entry = MODE_GUIDE.find((m) => m.id === modeId);
  return entry ? entry.rewards : '';
}

/**
 * Draw the codex card for one kind — tell, look-first, mistake — as a
 * parchment panel. Used by the tutorial overlay's second page in
 * spirit; exported for any screen that wants to teach a trick.
 */
export function drawKindCard(ctx, kind, x, y, w) {
  const guide = guideFor(kind.id);
  if (!guide) return 0;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, 118, 14);
  ctx.fillStyle = '#fdf6e0';
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0e4f43';
  ctx.font = '900 19px Georgia, serif';
  ctx.fillText(kind.label, x + 18, y + 30);
  ctx.font = '14.5px Georgia, serif';
  ctx.fillStyle = '#2c443c';
  const rows = [
    ['Tell', guide.tell],
    ['Look first', guide.lookFirst],
    ['Mistake', guide.mistake],
  ];
  rows.forEach(([label, text], i) => {
    ctx.font = '900 13px Georgia, serif';
    ctx.fillStyle = '#b97e10';
    ctx.fillText(label.toUpperCase(), x + 18, y + 56 + i * 22);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#2c443c';
    let line = text;
    while (ctx.measureText(line).width > w - 150 && line.length > 8) {
      line = `${line.slice(0, -2).trimEnd()}…`;
    }
    ctx.fillText(line, x + 118, y + 56 + i * 22);
  });
  ctx.restore();
  return 118;
}

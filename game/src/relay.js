// relay.js — the second v2 mode: a baton relay between the two plates.
// The baton starts on the ORIGINAL (left) panel. A forgery only seals
// when it is marked on the panel holding the baton; sealing one passes
// the baton to the other panel, so the hunter must alternate left,
// right, left, right for the whole plate. Marking a real forgery on
// the wrong panel is a baton fumble: the forgery stays hidden, the
// combo breaks, and the clock loses three seconds. Clean alternation
// builds a baton streak worth bonus points on every pass.
//
// Like marathon.js this module imports nothing from the atlas, so
// scenes.js can fold the descriptor into MODES and state.js can run
// the baton without a circular import.

/** Mode descriptor folded into MODES by scenes.js. */
export const RELAY_MODE = {
  id: 'relay',
  name: 'Relay',
  tag: 'BATON PANELS',
  blurb: 'Baton alternates panels. 150s, +6s a pass.',
  hints: 3,
  mistakeLimit: 0,
  timed: true,
  mirror: false,
  startTime: 150,
  baton: true,
};

export const RELAY_FIND_TIME_BONUS = 6;
export const RELAY_FUMBLE_TIME_COST = 3;
export const RELAY_STREAK_BONUS_STEP = 25;

export const PANEL_NAMES = ['ORIGINAL', 'FORGED'];

/** A fresh baton: starts on the original panel, streak at zero. */
export function createRelay() {
  return {
    batonPanel: 0, // 0 original (left), 1 forged (right)
    passes: 0, // successful seals, each passing the baton
    streak: 0, // consecutive clean passes without a fumble or miss
    bestStreak: 0,
    fumbles: 0,
    leftFinds: 0,
    rightFinds: 0,
  };
}

/** Name of the panel currently holding the baton. */
export function batonPanelName(relay) {
  return PANEL_NAMES[relay.batonPanel];
}

/** May a mark on this panel seal a forgery right now? */
export function batonAllows(relay, panel) {
  return relay.batonPanel === panel;
}

/**
 * Register a clean seal on the baton panel: pass the baton across,
 * grow the streak, and return the streak bonus points earned.
 */
export function passBaton(relay, panel) {
  relay.passes += 1;
  relay.streak += 1;
  relay.bestStreak = Math.max(relay.bestStreak, relay.streak);
  if (panel === 0) relay.leftFinds += 1;
  else relay.rightFinds += 1;
  relay.batonPanel = panel === 0 ? 1 : 0;
  return Math.max(0, relay.streak - 1) * RELAY_STREAK_BONUS_STEP;
}

/**
 * Register a fumble: a real forgery marked on the wrong panel. The
 * baton stays where it is, the streak dies, and the caller charges
 * the time cost. Returns the message the hunter reads.
 */
export function fumbleBaton(relay, panel) {
  relay.fumbles += 1;
  relay.streak = 0;
  return `Baton fumble! That forgery is real, but the baton stands on the ${batonPanelName(relay)} plate.`;
}

/** A plain miss also breaks the baton streak (but not the baton). */
export function breakStreak(relay) {
  relay.streak = 0;
}

/** One-line status for the footer: baton side, streak, split of finds. */
export function relayStatusLine(relay) {
  return `BATON ON ${batonPanelName(relay)} PLATE · STREAK ×${relay.streak}`
    + ` · LEFT ${relay.leftFinds} / RIGHT ${relay.rightFinds}`
    + (relay.fumbles ? ` · FUMBLES ${relay.fumbles}` : '');
}

/** Summary lines for the win screen after a relay plate. */
export function relaySummary(relay) {
  return [
    `Relay: ${relay.passes} clean passes · best streak ×${relay.bestStreak}`,
    `Left ${relay.leftFinds} · Right ${relay.rightFinds} · Fumbles ${relay.fumbles}`,
  ];
}

/**
 * Draw the baton itself: a brass baton hovering over the panel that
 * holds it, bobbing gently, with a ribbon naming the panel. Drawn
 * above the plates so the hunter never has to guess where to mark.
 * `panels` is [leftRect, rightRect] in stage coordinates.
 */
export function drawBaton(ctx, relay, panels, time, reducedMotion) {
  const rect = panels[relay.batonPanel];
  const cx = rect.x + rect.w * 0.8;
  const bob = reducedMotion ? 0 : Math.sin(time * 2.4) * 5;
  const cy = rect.y + 34 + bob;
  ctx.save();

  // Glow halo so the baton reads against any plate palette.
  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 54);
  halo.addColorStop(0, 'rgba(242,177,52,0.55)');
  halo.addColorStop(1, 'rgba(242,177,52,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 54, 0, Math.PI * 2);
  ctx.fill();

  // The baton: a tilted brass rod with verdigris grips and gold ends.
  ctx.translate(cx, cy);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.roundRect(-52, -7, 104, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#0e4f43';
  ctx.fillRect(-34, -7, 12, 14);
  ctx.fillRect(22, -7, 12, 14);
  ctx.fillStyle = '#f2b134';
  for (const ex of [-52, 52]) {
    ctx.beginPath();
    ctx.arc(ex, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6420';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // Ribbon naming the baton panel, under the baton.
  ctx.save();
  ctx.font = '900 15px Georgia, serif';
  const label = `⚑ BATON: ${batonPanelName(relay)}`;
  const w = ctx.measureText(label).width + 30;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy + 18, w, 27, 13);
  ctx.fillStyle = '#fdf6e0';
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#0e4f43';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 32);
  ctx.restore();
}

/**
 * Draw the alternation trail in the footer: a row of L/R discs showing
 * the order finds were sealed in, so a clean left-right-left rhythm
 * is visible as a pattern. `trail` is an array of panel numbers.
 */
export function drawRelayTrail(ctx, trail, cx, cy) {
  if (!trail.length) return;
  const shown = trail.slice(-14);
  const gap = 30;
  const startX = cx - ((shown.length - 1) * gap) / 2;
  ctx.save();
  ctx.font = '900 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  shown.forEach((panel, i) => {
    const x = startX + i * gap;
    ctx.beginPath();
    ctx.arc(x, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = panel === 0 ? '#2dd4bf' : '#fb7185';
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#08332b';
    ctx.fillText(panel === 0 ? 'L' : 'R', x, cy + 1);
    if (i < shown.length - 1) {
      ctx.strokeStyle = 'rgba(201,151,63,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 12, cy);
      ctx.lineTo(x + gap - 12, cy);
      ctx.stroke();
    }
  });
  ctx.restore();
}

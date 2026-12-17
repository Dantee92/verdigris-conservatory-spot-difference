// marathon.js — the v2 endurance mode: eight plates chained back to
// back under one shared clock. Clear a plate and the next leg opens at
// once — no map, no breathing room — with your score, combo history and
// remaining time carried across. Each cleared leg banks a time bonus
// and a fresh hint; the route itself is seeded, so a given day's
// marathon is the same eight plates for every hunter, and the final
// leg is always a twelve-forgery Crown Vault plate.
//
// The route builder is handed the atlas as an argument rather than
// importing it, which keeps this module free of circular imports:
// scenes.js imports the mode descriptor from here, state.js imports
// the run logic, and neither cycle bites.

import { makeRng, shuffled } from './rng.js';

/** Mode descriptor folded into MODES by scenes.js. */
export const MARATHON_MODE = {
  id: 'marathon',
  name: 'Marathon',
  tag: '8-PLATE CHAIN',
  blurb: 'Eight plates, one clock. Legs bank +25s.',
  hints: 4,
  mistakeLimit: 0,
  timed: true,
  mirror: false,
  startTime: 480,
  chain: true,
};

export const MARATHON_LEGS = 8;
export const MARATHON_LEG_TIME_BONUS = 25;
export const MARATHON_LEG_SCORE_BONUS = 500;
export const MARATHON_FINISH_BONUS_PER_SECOND = 10;

/**
 * Build the day's route: seven plates drawn from the whole atlas with
 * a seeded shuffle (no repeats, spread across the wings), then the
 * hardest plate the shuffle left behind as the final leg, so the run
 * always ends on a Crown Vault plate. Deterministic for a seed.
 */
export function buildMarathonRoute(scenes, seed = marathonSeed()) {
  const rng = makeRng(seed);
  const indices = scenes.map((_, i) => i);
  const drawn = shuffled(rng, indices);
  const legs = drawn.slice(0, MARATHON_LEGS - 1);
  const rest = drawn.slice(MARATHON_LEGS - 1);
  // Final leg: the plate with the most forgeries among those not drawn,
  // ties broken toward the later (harder) plate number.
  let finale = rest[0];
  for (const idx of rest) {
    const a = scenes[idx];
    const b = scenes[finale];
    if (a.forgeries > b.forgeries || (a.forgeries === b.forgeries && a.id > b.id)) {
      finale = idx;
    }
  }
  return [...legs, finale];
}

/** Seed for today's marathon: one route per calendar day. */
export function marathonSeed(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return `verdigris-marathon-${day}`;
}

/** A fresh marathon run over a route of scene indices. */
export function createMarathon(route) {
  return {
    route: [...route],
    leg: 0, // index into route of the plate being hunted
    legsCleared: 0,
    legScores: [],
    legMisses: [],
    legHints: [],
    totalFinds: 0,
    bestCombo: 0,
    startedWithTime: MARATHON_MODE.startTime,
    finished: false,
    perfectLegs: 0,
  };
}

/** Scene index of the current leg. */
export function marathonSceneIndex(run) {
  return run.route[Math.min(run.leg, run.route.length - 1)];
}

/** Is the hunter on the final leg? */
export function isFinalLeg(run) {
  return run.leg >= run.route.length - 1;
}

/** Legs still to run after the current one. */
export function legsRemaining(run) {
  return Math.max(0, run.route.length - run.leg - 1);
}

/**
 * Bank a cleared leg: record its score/misses/hints, award the leg
 * bonuses, and say whether the run advances or is complete. Returns
 * { advanced, complete, timeBonus, scoreBonus } for the caller, which
 * owns the clock and the score.
 */
export function bankMarathonLeg(run, { score, misses, hintsUsed, combo, finds }) {
  run.legScores.push(score);
  run.legMisses.push(misses);
  run.legHints.push(hintsUsed);
  run.totalFinds += finds;
  run.bestCombo = Math.max(run.bestCombo, combo);
  if (misses === 0) run.perfectLegs += 1;
  run.legsCleared += 1;
  const complete = isFinalLeg(run);
  if (complete) {
    run.finished = true;
    return { advanced: false, complete: true, timeBonus: 0, scoreBonus: MARATHON_LEG_SCORE_BONUS };
  }
  run.leg += 1;
  return {
    advanced: true,
    complete: false,
    timeBonus: MARATHON_LEG_TIME_BONUS,
    scoreBonus: MARATHON_LEG_SCORE_BONUS,
  };
}

/** Finish bonus for completing the chain with time to spare. */
export function marathonFinishBonus(run, timeLeft) {
  if (!run.finished) return 0;
  return Math.max(0, Math.floor(timeLeft)) * MARATHON_FINISH_BONUS_PER_SECOND;
}

/** Total forgeries the route hides, from the atlas data. */
export function routeForgeries(run, scenes) {
  return run.route.reduce((sum, idx) => sum + scenes[idx].forgeries, 0);
}

/** One-line status for the footer: leg, plates left, finds banked. */
export function marathonStatusLine(run, scenes) {
  const total = routeForgeries(run, scenes);
  return `MARATHON LEG ${Math.min(run.leg + 1, run.route.length)}/${run.route.length}`
    + ` · ${run.legsCleared} CLEARED · ${run.totalFinds}/${total} FORGERIES BANKED`
    + (isFinalLeg(run) && !run.finished ? ' · FINAL LEG' : '');
}

/** Summary lines for the win screen after a marathon ends either way. */
export function marathonSummary(run, scenes, timeLeft) {
  const total = routeForgeries(run, scenes);
  const lines = [
    `Marathon: ${run.legsCleared}/${run.route.length} legs cleared`,
    `${run.totalFinds}/${total} forgeries banked · ${run.perfectLegs} perfect leg${run.perfectLegs === 1 ? '' : 's'}`,
  ];
  if (run.finished) {
    lines.push(`Finish bonus +${marathonFinishBonus(run, timeLeft)} for ${Math.max(0, Math.floor(timeLeft))}s to spare`);
  }
  return lines;
}

/**
 * Draw the marathon leg pips: eight brass discs in the footer, filled
 * for cleared legs, ringed for the leg in progress, hollow for legs
 * still ahead — the whole chain readable at a glance.
 */
export function drawMarathonPips(ctx, run, cx, cy) {
  const gap = 34;
  const startX = cx - ((run.route.length - 1) * gap) / 2;
  ctx.save();
  ctx.font = '900 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  run.route.forEach((sceneIdx, i) => {
    const x = startX + i * gap;
    const cleared = i < run.legsCleared;
    const current = i === run.leg && !run.finished;
    ctx.beginPath();
    ctx.arc(x, cy, current ? 14 : 12, 0, Math.PI * 2);
    ctx.fillStyle = cleared ? '#f2b134' : current ? '#fdf6e0' : 'rgba(253,246,224,0.16)';
    ctx.fill();
    ctx.strokeStyle = current ? '#fb7185' : '#c9973f';
    ctx.lineWidth = current ? 3.5 : 2;
    ctx.stroke();
    ctx.fillStyle = cleared || current ? '#0e4f43' : 'rgba(253,246,224,0.75)';
    ctx.fillText(cleared ? '✓' : String(i + 1), x, cy + 1);
    if (i < run.route.length - 1) {
      ctx.strokeStyle = 'rgba(201,151,63,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 14, cy);
      ctx.lineTo(x + gap - 14, cy);
      ctx.stroke();
    }
  });
  ctx.restore();
}

/**
 * Draw the route ribbon for the map screen: today's eight legs as a
 * numbered strip of plate numbers ending on the Crown Vault finale,
 * so the hunter sees the whole chain before committing to it.
 */
export function drawRouteRibbon(ctx, route, scenes, x, y, w) {
  ctx.save();
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2b134';
  ctx.fillText('MARATHON ROUTE', x, y);
  const chipW = Math.min(64, (w - 150) / route.length);
  route.forEach((sceneIdx, i) => {
    const cx = x + 150 + i * chipW;
    const finale = i === route.length - 1;
    ctx.beginPath();
    ctx.roundRect(cx, y - 16, chipW - 8, 26, 13);
    ctx.fillStyle = finale ? '#fb7185' : 'rgba(14,79,67,0.95)';
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = finale ? '#2b0a14' : '#fdf6e0';
    ctx.font = '900 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`#${scenes[sceneIdx].id}`, cx + (chipW - 8) / 2, y + 2);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

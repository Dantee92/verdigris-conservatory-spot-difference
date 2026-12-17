// expeditions.js — the Weekly Expedition ledger: twelve standing orders
// pinned to the conservatory noticeboard every Monday. Ordinary hunting
// feeds them — every forgery sealed, every plate cleared, every clean or
// hurried or hintless win nudges one or more orders forward — and a
// finished order pays out in expedition points (plus the odd spare hint)
// when the curator claims it from the panel (map button, or the Q key).
//
// The ledger lives in its own localStorage drawer, apart from the main
// stats save, so a weekly rollover can never disturb plate stars,
// medals or settings. When the ISO week turns, progress, distinct-value
// sets and claim stamps reset, lifetime points and the count of weeks
// fully cleared carry over, and last week's tally is kept for the panel
// footer. Every storage touch is guarded: where storage is refused the
// expedition still runs for the session, it simply forgets overnight.

import {
  STAGE_W, STAGE_H, INK, PAPER, VERDIGRIS,
  GOLD, GOLD_LIGHT, roundRectPath, drawButton, drawOrnamentRule,
} from './layout.js';

const SAVE_KEY = 'verdigris-expeditions-v1';

/**
 * The twelve weekly orders. Each quest names the event stream it listens
 * to through `measure(event)`, which returns how much progress one event
 * adds (0 for events that do not count). Quests marked `distinct` instead
 * collect the string `measure` returns into a set, and progress is the
 * size of that set — ten different forgery kinds, four different modes
 * won, ten different plates cleared. Rewards pay expedition points and,
 * for the sterner orders, a spare hint banked into the current hunt.
 */
export const EXPEDITION_QUESTS = [
  {
    id: 'seal-sixty',
    title: 'Seal Sixty Forgeries',
    blurb: 'Find 60 differences, any plate, any mode.',
    goal: 60,
    unit: 'finds',
    reward: { points: 300, hints: 0 },
    measure: (event) => (event.type === 'find' ? 1 : 0),
  },
  {
    id: 'fourteen-tricks',
    title: "Know the Forger's Hands",
    blurb: 'Seal 10 different kinds of forgery.',
    goal: 10,
    unit: 'kinds',
    distinct: true,
    reward: { points: 350, hints: 1 },
    measure: (event) => (event.type === 'find' && event.kind ? event.kind : null),
  },
  {
    id: 'combo-weaver',
    title: 'Combo Weaver',
    blurb: 'Land 20 finds while a combo of ×3 or better burns.',
    goal: 20,
    unit: 'hot finds',
    reward: { points: 300, hints: 0 },
    measure: (event) => (event.type === 'find' && event.combo >= 3 ? 1 : 0),
  },
  {
    id: 'eight-plates',
    title: 'Eight Plates Cleared',
    blurb: 'Clear 8 plates before the week turns.',
    goal: 8,
    unit: 'plates',
    reward: { points: 400, hints: 1 },
    measure: (event) => (event.type === 'win' ? 1 : 0),
  },
  {
    id: 'clean-glass',
    title: 'Clean Glass',
    blurb: 'Clear 3 plates without a single miss.',
    goal: 3,
    unit: 'clean wins',
    reward: { points: 450, hints: 1 },
    measure: (event) => (event.type === 'win' && event.misses === 0 ? 1 : 0),
  },
  {
    id: 'unaided-eye',
    title: 'The Unaided Eye',
    blurb: 'Clear 3 plates without spending a hint.',
    goal: 3,
    unit: 'hintless wins',
    reward: { points: 400, hints: 0 },
    measure: (event) => (event.type === 'win' && event.hintsUsed === 0 ? 1 : 0),
  },
  {
    id: 'against-the-clock',
    title: 'Against the Clock',
    blurb: 'Win 3 timed hunts — Blitz, Relay or Marathon legs.',
    goal: 3,
    unit: 'timed wins',
    reward: { points: 450, hints: 1 },
    measure: (event) => (
      event.type === 'win' && ['blitz', 'relay', 'marathon'].includes(event.mode) ? 1 : 0
    ),
  },
  {
    id: 'four-ways',
    title: 'Four Ways to Hunt',
    blurb: 'Clear plates in 4 different modes.',
    goal: 4,
    unit: 'modes',
    distinct: true,
    reward: { points: 500, hints: 1 },
    measure: (event) => (event.type === 'win' && event.mode ? event.mode : null),
  },
  {
    id: 'crown-wing',
    title: 'Into the Crown Wing',
    blurb: 'Clear 3 Crown Wing or Midnight Vault plates (#29+).',
    goal: 3,
    unit: 'crown wins',
    reward: { points: 550, hints: 1 },
    measure: (event) => (event.type === 'win' && event.sceneId >= 29 ? 1 : 0),
  },
  {
    id: 'swift-curators',
    title: 'Swift Curator',
    blurb: 'Clear 3 plates in two minutes or under.',
    goal: 3,
    unit: 'swift wins',
    reward: { points: 450, hints: 0 },
    measure: (event) => (event.type === 'win' && event.seconds <= 120 ? 1 : 0),
  },
  {
    id: 'atlas-wanderer',
    title: 'Atlas Wanderer',
    blurb: 'Clear 10 different plates across the atlas.',
    goal: 10,
    unit: 'plates',
    distinct: true,
    reward: { points: 600, hints: 2 },
    measure: (event) => (event.type === 'win' ? String(event.sceneId) : null),
  },
  {
    id: 'star-harvest',
    title: 'Star Harvest',
    blurb: 'Earn 20 stars from cleared plates.',
    goal: 20,
    unit: 'stars',
    reward: { points: 500, hints: 1 },
    measure: (event) => (event.type === 'win' ? Math.max(0, event.stars || 0) : 0),
  },
];

/** How many orders the noticeboard carries each week. */
export const EXPEDITION_TOTAL = EXPEDITION_QUESTS.length;

/** ISO-8601 week key (`2026-W51`) for a date, in UTC. */
export function expeditionWeekKey(date = new Date()) {
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  // Shift to the Thursday of this week; its year is the ISO week-year.
  const weekday = day.getUTCDay() || 7;
  day.setUTCDate(day.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((day - yearStart) / 86400000 + 1) / 7);
  return `${day.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Monday 00:00 UTC of the week containing `date`, plus the next Monday. */
export function expeditionWeekRange(date = new Date()) {
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const weekday = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() - (weekday - 1));
  const next = new Date(monday);
  next.setUTCDate(next.getUTCDate() + 7);
  return { start: monday, end: next };
}

function blankWeek(weekKey) {
  return {
    weekKey,
    progress: {}, // quest id -> counted progress (non-distinct quests)
    sets: {}, // quest id -> array of distinct values seen
    claimed: {}, // quest id -> true once its reward is banked
  };
}

function blankLedger(weekKey) {
  return {
    ...blankWeek(weekKey),
    points: 0, // unspent expedition points, all weeks
    lifetimePoints: 0, // every point ever claimed
    weeksCleared: 0, // weeks where all twelve orders were claimed
    lastWeek: null, // { weekKey, completed, claimed, points } summary
    toast: null, // { text, until } transient panel announcement
  };
}

function loadLedger(weekKey) {
  const ledger = blankLedger(weekKey);
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return ledger;
    const saved = JSON.parse(raw);
    for (const key of Object.keys(ledger)) {
      if (saved[key] !== undefined) ledger[key] = saved[key];
    }
    ledger.toast = null; // toasts never survive a reload
    return ledger;
  } catch {
    return ledger;
  }
}

function saveLedger(ledger) {
  try {
    const { toast, ...persisted } = ledger;
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(persisted));
  } catch {
    // The expedition continues; only its memory is lost.
  }
}

/**
 * Open the expedition ledger for `game`, rolling the week over first if
 * the calendar has turned since the last visit. Returns the ledger,
 * also parked on `game.expeditions` for the panel and chip painters.
 */
export function createExpeditions(game, date = new Date()) {
  const ledger = loadLedger(expeditionWeekKey(date));
  rollWeekIfNeeded(ledger, date);
  game.expeditions = ledger;
  game.expeditionsOpen = false;
  return ledger;
}

/**
 * If the stored week is not the current ISO week, archive its tally and
 * pin a fresh set of twelve orders. Unclaimed rewards from the old week
 * lapse — the noticeboard is cleared every Monday.
 */
export function rollWeekIfNeeded(ledger, date = new Date()) {
  const weekKey = expeditionWeekKey(date);
  if (ledger.weekKey === weekKey) return false;
  const summary = expeditionSummary(ledger);
  ledger.lastWeek = {
    weekKey: ledger.weekKey,
    completed: summary.completed,
    claimed: summary.claimed,
    points: summary.claimedPoints,
  };
  if (summary.claimed === EXPEDITION_QUESTS.length) ledger.weeksCleared += 1;
  Object.assign(ledger, blankWeek(weekKey));
  saveLedger(ledger);
  return true;
}

/** Current progress toward one quest, capped at its goal for display. */
export function questProgress(ledger, quest) {
  const raw = quest.distinct
    ? (ledger.sets[quest.id] || []).length
    : ledger.progress[quest.id] || 0;
  return Math.min(raw, quest.goal);
}

/** 'claimed' | 'claimable' | 'open' for one quest. */
export function questState(ledger, quest) {
  if (ledger.claimed[quest.id]) return 'claimed';
  return questProgress(ledger, quest) >= quest.goal ? 'claimable' : 'open';
}

/** Whole-board tally: completed, claimed, claimable and points on offer. */
export function expeditionSummary(ledger) {
  let completed = 0;
  let claimed = 0;
  let claimable = 0;
  let claimedPoints = 0;
  let claimablePoints = 0;
  for (const quest of EXPEDITION_QUESTS) {
    const state = questState(ledger, quest);
    if (state !== 'open') completed += 1;
    if (state === 'claimed') {
      claimed += 1;
      claimedPoints += quest.reward.points;
    }
    if (state === 'claimable') {
      claimable += 1;
      claimablePoints += quest.reward.points;
    }
  }
  return {
    total: EXPEDITION_QUESTS.length,
    completed,
    claimed,
    claimable,
    claimedPoints,
    claimablePoints,
    points: ledger.points,
    lifetimePoints: ledger.lifetimePoints,
    weeksCleared: ledger.weeksCleared,
  };
}

/**
 * Feed one hunting event into the ledger. `event` is
 * `{ type: 'find', kind, combo, mode, panel }` from a sealed forgery or
 * `{ type: 'win', mode, misses, hintsUsed, seconds, stars, sceneId }`
 * from a cleared plate. Returns the quests this event advanced and the
 * quests it completed, so the caller can toast the good news.
 */
export function recordExpeditionEvent(game, event, date = new Date()) {
  const ledger = game.expeditions;
  if (!ledger || !event || !event.type) return { advanced: [], completed: [] };
  rollWeekIfNeeded(ledger, date);
  const advanced = [];
  const completed = [];
  for (const quest of EXPEDITION_QUESTS) {
    if (ledger.claimed[quest.id]) continue;
    const before = questProgress(ledger, quest);
    if (before >= quest.goal) continue;
    const measured = quest.measure(event);
    if (quest.distinct) {
      if (measured === null || measured === undefined) continue;
      const seen = ledger.sets[quest.id] || (ledger.sets[quest.id] = []);
      if (seen.includes(measured)) continue;
      seen.push(measured);
    } else {
      if (!measured) continue;
      ledger.progress[quest.id] = (ledger.progress[quest.id] || 0) + measured;
    }
    const after = questProgress(ledger, quest);
    if (after > before) advanced.push({ quest, before, after });
    if (after >= quest.goal) completed.push(quest);
  }
  if (advanced.length) saveLedger(ledger);
  if (completed.length) {
    const names = completed.map((quest) => quest.title).join(' · ');
    ledger.toast = {
      text: `⚑ Expedition complete: ${names} — press Q to claim`,
      until: performance.now() / 1000 + 4.5,
    };
  }
  return { advanced, completed };
}

/**
 * Bank one finished quest's reward: points into the ledger, spare hints
 * into the live hunt when one is under way. Returns the reward paid, or
 * null when the quest is not claimable.
 */
export function claimExpeditionReward(game, questId) {
  const ledger = game.expeditions;
  const quest = EXPEDITION_QUESTS.find((q) => q.id === questId);
  if (!ledger || !quest || questState(ledger, quest) !== 'claimable') return null;
  ledger.claimed[quest.id] = true;
  ledger.points += quest.reward.points;
  ledger.lifetimePoints += quest.reward.points;
  if (quest.reward.hints && game.screen === 'play' && game.hintsLeft < 90) {
    game.hintsLeft += quest.reward.hints;
  }
  saveLedger(ledger);
  return quest.reward;
}

/** Bank every claimable reward at once; returns the combined payout. */
export function claimAllExpeditionRewards(game) {
  const payout = { points: 0, hints: 0, count: 0 };
  for (const quest of EXPEDITION_QUESTS) {
    const reward = claimExpeditionReward(game, quest.id);
    if (!reward) continue;
    payout.points += reward.points;
    payout.hints += reward.hints;
    payout.count += 1;
  }
  return payout;
}

/** Open or close the expedition panel; returns the new open state. */
export function toggleExpeditions(game, force) {
  game.expeditionsOpen = force !== undefined ? force : !game.expeditionsOpen;
  if (game.expeditionsOpen && game.expeditions) {
    rollWeekIfNeeded(game.expeditions);
  }
  return game.expeditionsOpen;
}

/** The map-header button: label carries the week's claimed tally. */
export function drawExpeditionButton(ctx, game, buttons) {
  if (!game.expeditions) return;
  const summary = expeditionSummary(game.expeditions);
  const badge = summary.claimable > 0
    ? `⚑ Expeditions (Q) · ${summary.claimable} to claim!`
    : `⚑ Expeditions (Q) · ${summary.claimed}/${summary.total}`;
  drawButton(ctx, buttons, 'expeditions', STAGE_W - 356, 18, 322, 42, badge, {
    hoverId: game.hoverId,
    active: summary.claimable > 0,
    fontSize: 18,
  });
}

/**
 * A slim progress pill laid over the seam between the two plates during
 * a hunt, so the week's standing is visible without leaving the glass.
 */
export function drawExpeditionChip(ctx, game) {
  if (!game.expeditions || game.screen !== 'play') return;
  const summary = expeditionSummary(game.expeditions);
  const label = summary.claimable > 0
    ? `⚑ ${summary.claimable} expedition reward${summary.claimable > 1 ? 's' : ''} ready — Q`
    : `⚑ Weekly ${summary.claimed}/${summary.total} claimed · ${summary.points} pts`;
  ctx.save();
  ctx.font = '700 14px Georgia, serif';
  const w = ctx.measureText(label).width + 34;
  const x = STAGE_W / 2 - w / 2;
  const y = 540;
  roundRectPath(ctx, x, y, w, 27, 13);
  ctx.fillStyle = summary.claimable > 0 ? GOLD_LIGHT : 'rgba(8,51,43,0.88)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = summary.claimable > 0 ? INK : PAPER;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, STAGE_W / 2, y + 14);
  ctx.restore();
}

/** The completion toast, floating above the footer for a few seconds. */
export function drawExpeditionToast(ctx, game, time) {
  const toast = game.expeditions && game.expeditions.toast;
  if (!toast || time > toast.until || game.expeditionsOpen) return;
  ctx.save();
  ctx.font = '700 17px Georgia, serif';
  const w = Math.min(STAGE_W - 120, ctx.measureText(toast.text).width + 48);
  const x = STAGE_W / 2 - w / 2;
  const y = 492;
  roundRectPath(ctx, x, y, w, 40, 20);
  ctx.fillStyle = 'rgba(253,246,224,0.96)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = VERDIGRIS;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(toast.text, STAGE_W / 2, y + 21, w - 32);
  ctx.restore();
}

function wrapQuestText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      if (lines >= maxLines) return lines;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y + lines * lineHeight);
    lines += 1;
  }
  return lines;
}

function drawQuestCard(ctx, game, quest, x, y, w, h, buttons) {
  const ledger = game.expeditions;
  const state = questState(ledger, quest);
  const progress = questProgress(ledger, quest);
  const fraction = quest.goal ? progress / quest.goal : 0;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fillStyle = state === 'claimed'
    ? 'rgba(14,79,67,0.16)'
    : state === 'claimable' ? '#fff3cf' : PAPER;
  ctx.fill();
  ctx.strokeStyle = state === 'claimable' ? GOLD_LIGHT : GOLD;
  ctx.lineWidth = state === 'claimable' ? 3 : 1.6;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = state === 'claimed' ? '#5a6e63' : INK;
  ctx.font = '900 16.5px Georgia, serif';
  // Leave room for the Claim button when one is pinned to the corner.
  const titleWidth = state === 'claimable' ? w - 146 : w - 28;
  ctx.fillText(`${state === 'claimed' ? '✓ ' : '⚑ '}${quest.title}`, x + 14, y + 26, titleWidth);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#2c443c';
  wrapQuestText(ctx, quest.blurb, x + 14, y + 47, w - 28, 16, 2);

  // Progress bar with the counted tally riding on its right end.
  const barX = x + 14;
  const barY = y + h - 52;
  const barW = w - 28;
  roundRectPath(ctx, barX, barY, barW, 13, 6);
  ctx.fillStyle = 'rgba(14,79,67,0.18)';
  ctx.fill();
  if (fraction > 0) {
    roundRectPath(ctx, barX, barY, Math.max(13, barW * fraction), 13, 6);
    ctx.fillStyle = state === 'open' ? VERDIGRIS : GOLD_LIGHT;
    ctx.fill();
  }
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.fillText(`${progress}/${quest.goal} ${quest.unit}`, barX, barY + 30);

  const rewardText = quest.reward.hints
    ? `+${quest.reward.points} pts · +${quest.reward.hints} hint${quest.reward.hints > 1 ? 's' : ''}`
    : `+${quest.reward.points} pts`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#b97e10';
  ctx.fillText(rewardText, x + w - 14, barY + 30);
  ctx.restore();

  if (state === 'claimable') {
    drawButton(ctx, buttons, `expedition-claim:${quest.id}`,
      x + w - 118, y + 10, 104, 30, 'Claim ⚑', {
        hoverId: game.hoverId, active: true, fontSize: 15,
      });
  }
}

/**
 * The full noticeboard: dimmed stage, parchment card, twelve quest
 * cards in three columns, the week's dates and point tally up top, and
 * claim-all / close buttons along the bottom. Registers its buttons in
 * the shared `buttons` list so ordinary press handling reaches them.
 */
export function drawExpeditionsPanel(ctx, game, buttons) {
  if (!game.expeditionsOpen || !game.expeditions) return;
  const ledger = game.expeditions;
  const summary = expeditionSummary(ledger);
  const { start, end } = expeditionWeekRange();
  const fmt = (d) => d.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', timeZone: 'UTC',
  });
  const lastDay = new Date(end);
  lastDay.setUTCDate(lastDay.getUTCDate() - 1);

  ctx.save();
  ctx.fillStyle = 'rgba(4,26,21,0.72)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const cardX = 90;
  const cardY = 44;
  const cardW = STAGE_W - 180;
  const cardH = STAGE_H - 88;
  roundRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  roundRectPath(ctx, cardX + 10, cardY + 10, cardW - 20, cardH - 20, 15);
  ctx.strokeStyle = 'rgba(201,151,63,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = VERDIGRIS;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText('⚑ Weekly Expeditions', STAGE_W / 2, cardY + 52);
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = '#5a6e63';
  ctx.fillText(
    `${ledger.weekKey} · ${fmt(start)} – ${fmt(lastDay)} (UTC) · fresh orders every Monday`,
    STAGE_W / 2, cardY + 80,
  );
  drawOrnamentRule(ctx, cardX + 180, cardY + 96, cardW - 360);

  ctx.font = '900 18px Georgia, serif';
  ctx.fillStyle = INK;
  const tally = `${summary.claimed}/${summary.total} claimed`
    + (summary.claimable ? ` · ${summary.claimable} ready (+${summary.claimablePoints} pts)` : '')
    + ` · ${summary.points} expedition pts`
    + (summary.weeksCleared ? ` · ${summary.weeksCleared} perfect week${summary.weeksCleared > 1 ? 's' : ''}` : '');
  ctx.fillText(tally, STAGE_W / 2, cardY + 124);

  const cols = 3;
  const gap = 16;
  const gridX = cardX + 34;
  const gridY = cardY + 142;
  const cellW = (cardW - 68 - gap * (cols - 1)) / cols;
  const cellH = 96;
  EXPEDITION_QUESTS.forEach((quest, i) => {
    const x = gridX + (i % cols) * (cellW + gap);
    const y = gridY + Math.floor(i / cols) * (cellH + 12);
    drawQuestCard(ctx, game, quest, x, y, cellW, cellH, buttons);
  });

  const footY = cardY + cardH - 58;
  if (ledger.lastWeek) {
    ctx.textAlign = 'left';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#5a6e63';
    ctx.fillText(
      `Last week (${ledger.lastWeek.weekKey}): ${ledger.lastWeek.claimed}/${summary.total} claimed, +${ledger.lastWeek.points} pts.`,
      gridX, footY + 28,
    );
  }
  if (summary.claimable > 0) {
    drawButton(ctx, buttons, 'expedition-claim-all',
      STAGE_W / 2 - 262, footY, 250, 42,
      `Claim all (+${summary.claimablePoints} pts)`, {
        hoverId: game.hoverId, active: true, fontSize: 17,
      });
  }
  drawButton(ctx, buttons, 'expeditions-close',
    STAGE_W / 2 + 12, footY, 250, 42, 'Back to the Atlas (Q)', {
      hoverId: game.hoverId, fontSize: 17,
    });
  ctx.restore();
}

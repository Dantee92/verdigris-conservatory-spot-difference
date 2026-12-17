// stats.js — the conservatory ledger: lifetime hunting numbers, per-plate
// stars, settings, and the localStorage save that keeps them between
// visits. Every read is guarded, so the game still plays where storage
// is unavailable (a sandboxed frame, a private window).

const SAVE_KEY = 'verdigris-conservatory-save-v1';

export function defaultStats() {
  return {
    platesCleared: 0,
    totalFinds: 0,
    totalMisses: 0,
    bestCombo: 0,
    cleanPlates: 0,
    noHintPlates: 0,
    blitzClears: 0,
    zenClears: 0,
    mirrorClears: 0,
    vaultClears: 0,
    totalStars: 0,
    totalScore: 0,
    seasonsCleared: 0,
    seasonsSeen: [],
    marathonClears: 0,
    marathonLegs: 0,
    relayClears: 0,
    batonBest: 0,
    kindsSeen: [],
    kindsSeenCount: 0,
    distinctPlates: 0,
    grandClears: 0,
    plateStars: {},
    settings: { sound: true, music: true, reducedMotion: false, markerStyle: 'ring' },
  };
}

/** Load the ledger, merging over defaults so old saves stay readable. */
export function loadStats() {
  const stats = defaultStats();
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return stats;
    const saved = JSON.parse(raw);
    for (const key of Object.keys(stats)) {
      if (saved[key] !== undefined) stats[key] = saved[key];
    }
    stats.settings = { ...defaultStats().settings, ...(saved.settings || {}) };
    return stats;
  } catch {
    return stats;
  }
}

/** Persist the ledger; silently skip where storage is refused. */
export function saveStats(stats) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(stats));
  } catch {
    // The hunt continues; only the ledger is lost.
  }
}

/**
 * Fold one finished plate into the ledger and return the star rating it
 * earned (1–5): speed, accuracy and unused hints all polish the glass.
 */
export function recordPlateResult(stats, result) {
  const { scene, mode, score, misses, hintsUsed, seconds, combo } = result;
  stats.platesCleared += 1;
  stats.totalScore += score;
  stats.bestCombo = Math.max(stats.bestCombo, combo);
  if (misses === 0) stats.cleanPlates += 1;
  if (hintsUsed === 0) stats.noHintPlates += 1;
  if (mode === 'blitz') stats.blitzClears += 1;
  if (mode === 'zen') stats.zenClears += 1;
  if (mode === 'mirror') stats.mirrorClears += 1;
  if (mode === 'relay') stats.relayClears += 1;
  if (result.batonBest) stats.batonBest = Math.max(stats.batonBest, result.batonBest);
  if (scene.id === 28) stats.vaultClears += 1;
  if (scene.id === 44) stats.grandClears += 1;
  if (!stats.seasonsSeen.includes(result.season)) {
    stats.seasonsSeen.push(result.season);
    stats.seasonsCleared = stats.seasonsSeen.length;
  }
  let stars = 5;
  if (misses >= 1) stars -= 1;
  if (misses >= 4) stars -= 1;
  if (hintsUsed >= 2) stars -= 1;
  if (seconds > 240 && mode !== 'zen') stars -= 1;
  stars = Math.max(1, stars);
  const previous = stats.plateStars[scene.id] || 0;
  stats.distinctPlates = Math.max(stats.distinctPlates || 0,
    Object.keys(stats.plateStars).length + (previous ? 0 : 1));
  if (stars > previous) {
    stats.plateStars[scene.id] = stars;
    stats.totalStars += stars - previous;
  }
  saveStats(stats);
  return stars;
}

/** Distinct plates cleared at least once. */
export function distinctPlatesCleared(stats) {
  return Object.keys(stats.plateStars).length;
}

// achievements.js — the curator's medal cabinet: 40 honours for hunters
// who clear plates cleanly, quickly, sideways, in every season, down an
// 8-plate Marathon chain and across a Relay baton. The first 24 medals
// live here; the 16 v2 medals live in achievements2.js and are folded
// in below. Each medal names the stat it watches; stats.js keeps the
// numbers and this file decides what they earn.

import { ACHIEVEMENTS2 } from './achievements2.js';

const FIRST_CABINET = [
  { id: 'first-plate', name: 'First Plate', icon: '❦', blurb: 'Clear any plate', stat: 'platesCleared', goal: 1 },
  { id: 'five-plates', name: 'Wing Walker', icon: '✿', blurb: 'Clear 5 plates', stat: 'platesCleared', goal: 5 },
  { id: 'fourteen-plates', name: 'Half the Atlas', icon: '❀', blurb: 'Clear 14 plates', stat: 'platesCleared', goal: 14 },
  { id: 'full-atlas', name: 'Grand Curator', icon: '♛', blurb: 'Clear 44 plates', stat: 'platesCleared', goal: 44 },
  { id: 'ten-finds', name: 'Sharp Eye', icon: '◎', blurb: 'Find 10 forgeries', stat: 'totalFinds', goal: 10 },
  { id: 'fifty-finds', name: 'Forgery Hound', icon: '◉', blurb: 'Find 50 forgeries', stat: 'totalFinds', goal: 50 },
  { id: 'hundred-finds', name: 'The Auditor', icon: '⬢', blurb: 'Find 100 forgeries', stat: 'totalFinds', goal: 100 },
  { id: 'all-forgeries', name: 'Nothing Forged', icon: '✦', blurb: 'Find 404 forgeries', stat: 'totalFinds', goal: 404 },
  { id: 'combo-3', name: 'Warm Streak', icon: '♨', blurb: 'Reach a ×3 combo', stat: 'bestCombo', goal: 3 },
  { id: 'combo-5', name: 'Hot Streak', icon: '♨', blurb: 'Reach a ×5 combo', stat: 'bestCombo', goal: 5 },
  { id: 'combo-8', name: 'Unblinking', icon: '☀', blurb: 'Reach a ×8 combo', stat: 'bestCombo', goal: 8 },
  { id: 'clean-plate', name: 'Clean Glass', icon: '◇', blurb: 'Clear a plate with no misses', stat: 'cleanPlates', goal: 1 },
  { id: 'clean-five', name: 'Polished Wing', icon: '◆', blurb: 'Clear 5 plates with no misses', stat: 'cleanPlates', goal: 5 },
  { id: 'no-hint', name: 'Unaided', icon: '✧', blurb: 'Clear a plate without hints', stat: 'noHintPlates', goal: 1 },
  { id: 'blitz-clear', name: 'Against the Clock', icon: '⏱', blurb: 'Clear a Blitz plate', stat: 'blitzClears', goal: 1 },
  { id: 'blitz-five', name: 'Ninety-Second Wonder', icon: '⏱', blurb: 'Clear 5 Blitz plates', stat: 'blitzClears', goal: 5 },
  { id: 'zen-clear', name: 'Still Water', icon: '☮', blurb: 'Clear a Zen plate', stat: 'zenClears', goal: 1 },
  { id: 'mirror-clear', name: 'Sideways Thinker', icon: '⇋', blurb: 'Clear a Mirror Daily plate', stat: 'mirrorClears', goal: 1 },
  { id: 'mirror-five', name: 'Mirror Master', icon: '⇋', blurb: 'Clear 5 Mirror plates', stat: 'mirrorClears', goal: 5 },
  { id: 'stars-30', name: 'Star Collector', icon: '★', blurb: 'Earn 30 plate stars', stat: 'totalStars', goal: 30 },
  { id: 'stars-90', name: 'Constellation', icon: '✪', blurb: 'Earn 90 plate stars', stat: 'totalStars', goal: 90 },
  { id: 'score-10000', name: 'Five Figures', icon: '♜', blurb: 'Score 10,000 in total', stat: 'totalScore', goal: 10000 },
  { id: 'seasons-4', name: 'Four Glazings', icon: '❋', blurb: 'Clear a plate in every season', stat: 'seasonsCleared', goal: 4 },
  { id: 'vault-clear', name: 'Vault Breaker', icon: '⚿', blurb: 'Clear the Grand Verdigris Dome', stat: 'vaultClears', goal: 1 },
];

/** All 40 medals: first cabinet (24) plus the v2 second cabinet (16). */
export const ACHIEVEMENTS = [...FIRST_CABINET, ...ACHIEVEMENTS2];

/** Medals earned by a stats record, as a list of achievement objects. */
export function earnedAchievements(stats) {
  return ACHIEVEMENTS.filter((a) => (stats[a.stat] || 0) >= a.goal);
}

/** Medals newly earned between two stats snapshots (for the win screen). */
export function newlyEarned(before, after) {
  const had = new Set(earnedAchievements(before).map((a) => a.id));
  return earnedAchievements(after).filter((a) => !had.has(a.id));
}

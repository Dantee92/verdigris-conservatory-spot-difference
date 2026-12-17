// achievements2.js — the second medal cabinet, hung in v2: sixteen new
// honours for the expanded atlas (44 plates, 404 forgeries, 14 kinds),
// the Marathon chain and the Relay baton, taking the cabinet from 24
// medals to 40. Each medal names the ledger stat it watches, exactly
// like the first cabinet; stats.js keeps the numbers, achievements.js
// folds both cabinets together and decides what they earn.
//
// Stats watched here beyond the first cabinet:
//   marathonClears / marathonLegs — finished chains / legs banked
//   relayClears / batonBest       — relay plates cleared / best streak
//   kindsSeenCount                — distinct forgery kinds ever sealed
//   distinctPlates                — plates cleared at least once
//   grandClears                   — clears of plate 44, the Crown Dome
//   cleanPlates / bestCombo / totalStars / totalScore / totalFinds /
//   blitzClears                   — first-cabinet stats, higher goals

export const ACHIEVEMENTS2 = [
  {
    id: 'marathon-first', name: 'Chain Runner', icon: '⛓',
    blurb: 'Finish a full 8-plate Marathon', stat: 'marathonClears', goal: 1,
  },
  {
    id: 'marathon-legs-24', name: 'Legs of Brass', icon: '♞',
    blurb: 'Bank 24 Marathon legs', stat: 'marathonLegs', goal: 24,
  },
  {
    id: 'marathon-three', name: 'Iron Curator', icon: '♜',
    blurb: 'Finish 3 Marathons', stat: 'marathonClears', goal: 3,
  },
  {
    id: 'relay-first', name: 'First Pass', icon: '⚑',
    blurb: 'Clear a Relay plate', stat: 'relayClears', goal: 1,
  },
  {
    id: 'relay-five', name: 'Baton Master', icon: '⚐',
    blurb: 'Clear 5 Relay plates', stat: 'relayClears', goal: 5,
  },
  {
    id: 'baton-streak-6', name: 'Clean Hands', icon: '✋',
    blurb: 'Reach a ×6 baton streak', stat: 'batonBest', goal: 6,
  },
  {
    id: 'baton-streak-10', name: 'Perfect Alternation', icon: '⇄',
    blurb: 'Reach a ×10 baton streak', stat: 'batonBest', goal: 10,
  },
  {
    id: 'kinds-seven', name: 'Half the Tricks', icon: '◐',
    blurb: 'Seal 7 different forgery kinds', stat: 'kindsSeenCount', goal: 7,
  },
  {
    id: 'kinds-fourteen', name: 'Every Trick in the Book', icon: '⬣',
    blurb: 'Seal all 14 forgery kinds', stat: 'kindsSeenCount', goal: 14,
  },
  {
    id: 'distinct-22', name: 'Half the New Atlas', icon: '❀',
    blurb: 'Clear 22 different plates', stat: 'distinctPlates', goal: 22,
  },
  {
    id: 'distinct-44', name: 'Keeper of 44 Plates', icon: '♛',
    blurb: 'Clear all 44 plates at least once', stat: 'distinctPlates', goal: 44,
  },
  {
    id: 'finds-300', name: 'Three Hundred Seals', icon: '⬢',
    blurb: 'Find 300 forgeries', stat: 'totalFinds', goal: 300,
  },
  {
    id: 'stars-150', name: 'Star Vault', icon: '✪',
    blurb: 'Earn 150 plate stars', stat: 'totalStars', goal: 150,
  },
  {
    id: 'score-50000', name: 'Fifty Thousand', icon: '♞',
    blurb: 'Score 50,000 in total', stat: 'totalScore', goal: 50000,
  },
  {
    id: 'clean-ten', name: 'Spotless Wing', icon: '◆',
    blurb: 'Clear 10 plates with no misses', stat: 'cleanPlates', goal: 10,
  },
  {
    id: 'crown-dome', name: 'Crown of Glass', icon: '♕',
    blurb: 'Clear the Crown Verdigris Dome', stat: 'grandClears', goal: 1,
  },
];

/** How many medals the second cabinet adds (16). */
export function secondCabinetCount() {
  return ACHIEVEMENTS2.length;
}

/**
 * Progress toward one medal as { have, goal, fraction }, for the
 * almanac's progress bars. Fractions clamp at 1; a medal with no
 * recorded stat reads as untouched rather than erroring.
 */
export function medalProgress(medal, stats) {
  const have = Math.max(0, stats[medal.stat] || 0);
  return {
    have: Math.min(have, medal.goal),
    goal: medal.goal,
    fraction: medal.goal > 0 ? Math.min(1, have / medal.goal) : 0,
  };
}

/**
 * The medal a hunter is closest to earning next (highest fraction
 * below 1), or null when the whole cabinet is theirs. The almanac
 * points at it so the next goal is always named.
 */
export function nextMedal(medals, stats) {
  let best = null;
  let bestFraction = -1;
  for (const medal of medals) {
    const { fraction } = medalProgress(medal, stats);
    if (fraction < 1 && fraction > bestFraction) {
      best = medal;
      bestFraction = fraction;
    }
  }
  return best;
}

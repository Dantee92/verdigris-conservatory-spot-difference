// shots.js — deterministic screenshot setups. A ?shot=cover|map|hard|win
// query arranges a real hunt mid-action (markers sealed, counter honest,
// clock frozen) so the maker's screenshots are true renders of the game,
// identical on every capture. Nothing here saves to the ledger.

import { startPlate } from './state.js';
import { ACHIEVEMENTS } from './achievements.js';

function sealFinds(game, count, foundAt) {
  game.forgeries.slice(0, count).forEach((f) => {
    f.found = true;
    f.foundAt = foundAt;
  });
  game.foundCount = count;
}

/**
 * Arrange the game for a screenshot. Returns the shot name, or null for
 * ordinary play. The frozen clock keeps particles and markers still.
 */
export function setupShot(game, search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  game.frozenTime = 12;
  game.seasonIndex = 0; // spring glaze for every plate portrait

  if (shot === 'cover') {
    startPlate(game, 27, 'expedition'); // Grand Verdigris Dome, 10 forgeries
    sealFinds(game, 4, 9);
    game.score = 1450;
    game.combo = 3;
    game.bestCombo = 3;
    game.misses = 1;
    game.hintsLeft = 2;
    game.elapsed = 74;
    game.message = 'Repainted! 6 still hiding in the Grand Dome.';
    return 'cover';
  }
  if (shot === 'map') {
    game.screen = 'map';
    game.modeId = 'expedition';
    game.stats.plateStars = { 1: 5, 2: 4, 3: 5, 4: 3, 5: 4, 6: 5, 7: 3, 8: 4, 9: 4 };
    game.stats.totalStars = 37;
    game.stats.totalFinds = 63;
    game.stats.platesCleared = 9;
    return 'map';
  }
  if (shot === 'hard') {
    startPlate(game, 26, 'blitz'); // The Forger’s Own Study, 10 forgeries
    game.seasonIndex = 2; // autumn
    sealFinds(game, 2, 9);
    game.score = 640;
    game.combo = 2;
    game.bestCombo = 2;
    game.misses = 2;
    game.hintsLeft = 1;
    game.elapsed = 72;
    game.timeLeft = 18;
    game.message = 'Wrong Number! 8 still hiding — the clock is loud.';
    return 'hard';
  }
  if (shot === 'win') {
    startPlate(game, 27, 'expedition');
    sealFinds(game, game.forgeries.length, 9);
    game.screen = 'win';
    game.score = 2350;
    game.combo = 6;
    game.bestCombo = 6;
    game.misses = 0;
    game.hintsLeft = 3;
    game.hintsUsed = 0;
    game.elapsed = 96;
    game.winResult = {
      cleared: true,
      stars: 5,
      modeName: 'Expedition',
      newMedals: ACHIEVEMENTS.filter((a) => ['clean-plate', 'combo-5'].includes(a.id)),
    };
    return 'win';
  }
  return null;
}

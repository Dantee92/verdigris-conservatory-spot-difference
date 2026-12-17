// shots.js — deterministic screenshot setups, v2 edition. A
// ?shot=cover|map|hard|win query arranges a real hunt mid-action
// (markers sealed, counter honest, clock frozen) so the maker's
// screenshots are true renders of the game, identical on every
// capture: the cover shows a Marathon leg on the Crown Dome with the
// full census in the header, the map shows six modes and 44 plates,
// the hard shot shows a Relay baton mid-alternation, and the win shot
// shows a finished Marathon with its summary and census badges.
// Nothing here saves to the ledger.

import { startPlate } from './state.js';
import { ACHIEVEMENTS } from './achievements.js';
import { createMarathon, bankMarathonLeg, marathonSummary } from './marathon.js';
import { createRelay } from './relay.js';
import { marathonLegBanner } from './banner.js';
import { SCENES } from './scenes.js';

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
    // Marathon leg 6 of 8 on the Crown Verdigris Dome (plate 44,
    // 12 forgeries): five sealed, seven hiding, banner on the glass.
    const route = [0, 8, 16, 24, 32, 43, 38, 42];
    game.marathon = createMarathon(route);
    for (let leg = 0; leg < 5; leg++) {
      bankMarathonLeg(game.marathon, {
        score: 1800 + leg * 420, misses: leg % 2, hintsUsed: 0,
        combo: 5, finds: SCENES[route[leg]].forgeries,
      });
    }
    startPlate(game, 43, 'marathon', { keepMarathon: true });
    sealFinds(game, 5, 9);
    game.score = 12450;
    game.combo = 4;
    game.bestCombo = 7;
    game.misses = 1;
    game.hintsLeft = 5;
    game.elapsed = 214;
    game.timeLeft = 263;
    game.lastFindKind = 'Ghosted';
    game.message = 'Ghosted! 7 still hiding in the Crown Dome.';
    game.banner = marathonLegBanner(game.marathon, game.scene, game.timeLeft, 10.6);
    return 'cover';
  }
  if (shot === 'map') {
    game.screen = 'map';
    game.modeId = 'marathon';
    game.stats.plateStars = {
      1: 5, 2: 4, 3: 5, 4: 3, 5: 4, 6: 5, 7: 3, 8: 4, 9: 4,
      29: 5, 30: 4, 31: 3, 37: 4, 44: 5,
    };
    game.stats.totalStars = 58;
    game.stats.totalFinds = 141;
    game.stats.platesCleared = 14;
    return 'map';
  }
  if (shot === 'hard') {
    // Relay on The Forger's Crown Study (plate 43, 12 forgeries):
    // three clean passes banked, baton waiting on the forged plate,
    // clock loud at 42 seconds.
    startPlate(game, 42, 'relay');
    sealFinds(game, 3, 9);
    game.relay = createRelay();
    game.relay.passes = 3;
    game.relay.streak = 3;
    game.relay.bestStreak = 3;
    game.relay.leftFinds = 2;
    game.relay.rightFinds = 1;
    game.relay.batonPanel = 1;
    game.relayTrail = [0, 1, 0];
    game.seasonIndex = 2; // autumn
    game.score = 1980;
    game.combo = 3;
    game.bestCombo = 3;
    game.misses = 1;
    game.hintsLeft = 1;
    game.elapsed = 126;
    game.timeLeft = 42;
    game.lastFindKind = 'Upside-Down';
    game.message = 'Upside-Down! Baton passes right — 9 still hiding.';
    game.banner = null;
    return 'hard';
  }
  if (shot === 'win') {
    // A finished Marathon: all eight legs banked, Crown Dome cleared,
    // new v2 medals on the line, census badges under the buttons.
    const route = [0, 8, 16, 24, 32, 38, 42, 43];
    game.marathon = createMarathon(route);
    for (let leg = 0; leg < route.length; leg++) {
      bankMarathonLeg(game.marathon, {
        score: 2000 + leg * 300, misses: leg === 3 ? 1 : 0, hintsUsed: 0,
        combo: 8, finds: SCENES[route[leg]].forgeries,
      });
    }
    startPlate(game, 43, 'marathon', { keepMarathon: true });
    sealFinds(game, game.forgeries.length, 9);
    game.screen = 'win';
    game.score = 18940;
    game.combo = 8;
    game.bestCombo = 8;
    game.misses = 1;
    game.hintsLeft = 4;
    game.hintsUsed = 1;
    game.elapsed = 402;
    game.timeLeft = 78;
    game.winResult = {
      cleared: true,
      stars: 5,
      modeName: 'Marathon',
      newMedals: ACHIEVEMENTS.filter((a) => ['marathon-first', 'crown-dome'].includes(a.id)),
      summaryLines: marathonSummary(game.marathon, SCENES, game.timeLeft),
    };
    return 'win';
  }
  return null;
}

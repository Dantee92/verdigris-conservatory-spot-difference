// state.js — one hunt, from first glance to final ring: the game object,
// starting a plate in any of the four modes, scoring a find, charging a
// miss, spending a hint, and knowing when the glass is clean.

import { SCENES, MODES, dailySceneIndex } from './scenes.js';
import { generateProps } from './props.js';
import { buildForgeries, forgeryAt } from './differences.js';
import { currentSeasonIndex } from './seasons.js';
import { loadStats } from './stats.js';
import { createJuice } from './juice.js';

export function createGame() {
  return {
    screen: 'map', // map | play | win | almanac
    overlay: null, // tutorial | pause | null
    modeId: 'expedition',
    seasonIndex: currentSeasonIndex(),
    sceneIndex: 0,
    scene: SCENES[0],
    props: [],
    forgeries: [],
    foundCount: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    misses: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    elapsed: 0,
    timeLeft: 90,
    message: '',
    messageAt: 0,
    lastFindKind: '',
    stats: loadStats(),
    juice: createJuice(),
    buttons: [],
    hoverId: null,
    pointer: { x: -100, y: -100, down: false },
    reticle: { panel: 0, x: 0.5, y: 0.5, visible: false },
    magnifier: false,
    winResult: null,
    frozenTime: null, // set by screenshot mode for a still frame
    startedAt: 0,
  };
}

export function currentMode(game) {
  return MODES.find((m) => m.id === game.modeId) || MODES[0];
}

/** Open a plate: grow its props, register its forgeries, reset the hunt. */
export function startPlate(game, sceneIndex, modeId = game.modeId) {
  game.modeId = modeId;
  game.sceneIndex = ((sceneIndex % SCENES.length) + SCENES.length) % SCENES.length;
  game.scene = SCENES[game.sceneIndex];
  game.props = generateProps(game.scene);
  game.forgeries = buildForgeries(game.scene, game.props);
  game.foundCount = 0;
  game.score = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.misses = 0;
  game.hintsUsed = 0;
  game.hintsLeft = currentMode(game).hints;
  game.elapsed = 0;
  game.timeLeft = 90;
  game.message = `${game.forgeries.length} forgeries hide in this plate.`;
  game.messageAt = 0;
  game.lastFindKind = '';
  game.screen = 'play';
  game.overlay = null;
  game.winResult = null;
  game.juice = createJuice();
  return game;
}

/** The Mirror Daily always serves today's plate. */
export function startDaily(game) {
  return startPlate(game, dailySceneIndex(), 'mirror');
}

export function remaining(game) {
  return game.forgeries.length - game.foundCount;
}

export function isCleared(game) {
  return remaining(game) === 0 && game.forgeries.length > 0;
}

/**
 * Judge a mark at panel-normalised coordinates. In Mirror mode the right
 * panel is flipped, so its x is un-flipped before the registry is asked.
 * Returns { hit, forgery, points } and updates score/combo/misses.
 */
export function markAt(game, panel, nx, ny, now) {
  const mode = currentMode(game);
  const lookupX = panel === 1 && mode.mirror ? 1 - nx : nx;
  const forgery = forgeryAt(game.forgeries, lookupX, ny);
  if (!forgery) {
    game.misses += 1;
    game.combo = 0;
    game.stats.totalMisses += 1;
    if (mode.timed) game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.message = mode.id === 'zen'
      ? 'Nothing forged there — the glass forgives you.'
      : 'Nothing forged there. The combo breaks.';
    game.messageAt = now;
    return { hit: false, forgery: null, points: 0 };
  }
  forgery.found = true;
  forgery.foundAt = now;
  game.foundCount += 1;
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.stats.totalFinds += 1;
  const points = 100 + (game.combo - 1) * 50 + game.scene.id * 5;
  game.score += points;
  if (mode.timed) game.timeLeft += 4;
  game.lastFindKind = forgery.kindLabel;
  game.message = `${forgery.kindLabel}! ${remaining(game)} still hiding.`;
  game.messageAt = now;
  return { hit: true, forgery, points };
}

/** Spend a hint: returns the forgery it will breathe around, or null. */
export function spendHint(game, now) {
  if (game.hintsLeft <= 0) {
    game.message = 'No hints left in the curator’s pocket.';
    game.messageAt = now;
    return null;
  }
  const unfound = game.forgeries.filter((f) => !f.found);
  if (!unfound.length) return null;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.combo = 0;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  game.message = 'The curator breathes on the glass… watch for the ring.';
  game.messageAt = now;
  return target;
}

/** Advance clocks. Returns 'timeout' when a Blitz hunt runs dry. */
export function tickGame(game, dt) {
  if (game.screen !== 'play' || game.overlay) return null;
  game.elapsed += dt;
  const mode = currentMode(game);
  if (mode.timed) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      return 'timeout';
    }
  }
  return null;
}

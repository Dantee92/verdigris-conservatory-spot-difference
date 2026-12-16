// main.js — opening the conservatory doors: boot, the frame loop, screen
// dispatch, and every action a hunter can take (mark, hint, magnifier,
// season, pause, settings, next plate). The other modules paint and
// count; this one conducts.

import { createGame, startPlate, startDaily, markAt, spendHint, tickGame, isCleared, currentMode } from './state.js';
import { SEASONS } from './seasons.js';
import { drawHeader, drawSceneStrip, drawFooter } from './hud.js';
import { drawPlates } from './render.js';
import { drawMap, drawWin, drawAlmanac, drawPause } from './screens.js';
import { drawTutorial } from './tutorial.js';
import { attachInput, panelAt, forgeryStagePoint, moveReticle } from './input.js';
import { updateJuice, drawJuice, spawnBurst, spawnFloater, startHintPulse, shakeOffset } from './juice.js';
import { fitStage, drawButton, inside, STAGE_W, STAGE_H } from './layout.js';
import { setSoundEnabled, playFind, playMiss, playHint, playClick, playWin, playTick } from './audio.js';
import { startSoundtrack, stopSoundtrack } from './soundtrack.js';
import { recordPlateResult, saveStats } from './stats.js';
import { newlyEarned } from './achievements.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const game = createGame();
const viewRef = { current: { scale: 1, offsetX: 0, offsetY: 0 } };
let audioStarted = false;
let pendingWinAt = null;
let lastTickSecond = -1;

setupShot(game, window.location.search);
setSoundEnabled(game.stats.settings.sound);

function season() {
  return SEASONS[game.seasonIndex];
}

function now() {
  return game.frozenTime ?? performance.now() / 1000;
}

function announce(text) {
  statusLine.textContent = text;
}

function ensureAudio() {
  if (audioStarted) return;
  audioStarted = true;
  if (game.stats.settings.music) startSoundtrack(game.scene.id);
}

function applyMusicSetting() {
  if (game.stats.settings.music && audioStarted) startSoundtrack(game.scene.id);
  else stopSoundtrack();
}

function finishPlate(cleared) {
  const before = JSON.parse(JSON.stringify(game.stats));
  let stars = 0;
  if (cleared) {
    stars = recordPlateResult(game.stats, {
      scene: game.scene,
      mode: game.modeId,
      score: game.score,
      misses: game.misses,
      hintsUsed: game.hintsUsed,
      seconds: game.elapsed,
      combo: game.bestCombo,
      season: season().id,
    });
    playWin();
  } else {
    saveStats(game.stats);
    playMiss();
  }
  game.winResult = {
    cleared,
    stars,
    modeName: currentMode(game).name,
    newMedals: cleared ? newlyEarned(before, game.stats) : [],
  };
  game.screen = 'win';
  pendingWinAt = null;
  announce(cleared ? `Plate cleared with ${stars} stars.` : 'Out of time.');
}

function doMark(panel, nx, ny, point) {
  if (game.screen !== 'play' || game.overlay || pendingWinAt) return;
  ensureAudio();
  const result = markAt(game, panel, nx, ny, now());
  const mirror = currentMode(game).mirror;
  if (result.hit) {
    playFind(game.combo);
    for (const side of [0, 1]) {
      const p = forgeryStagePoint(result.forgery, side, mirror);
      spawnBurst(game.juice, p.x, p.y, [game.scene.palette[7], game.scene.palette[8], '#f2b134', '#ffffff']);
    }
    spawnFloater(game.juice, point.x, point.y - 42, `+${result.points}`);
    if (game.combo >= 2) spawnFloater(game.juice, point.x, point.y - 76, `×${game.combo} COMBO`, '#ffffff', 21);
    announce(game.message);
    if (isCleared(game)) pendingWinAt = now() + 1.0;
  } else {
    playMiss();
    game.juice.shake = game.stats.settings.reducedMotion ? 0 : 7;
    spawnFloater(game.juice, point.x, point.y - 36, currentMode(game).timed ? '✕ −5s' : '✕', '#fb7185', 24);
    announce(game.message);
  }
}

function doHint() {
  if (game.screen !== 'play' || game.overlay) return;
  ensureAudio();
  const target = spendHint(game, now());
  if (target) {
    playHint();
    const mirror = currentMode(game).mirror;
    startHintPulse(game.juice, [0, 1].map((side) => forgeryStagePoint(target, side, mirror)));
  }
  announce(game.message);
}

function cycleSeason() {
  game.seasonIndex = (game.seasonIndex + 1) % SEASONS.length;
  game.message = `The conservatory re-glazes: ${season().banner}.`;
  announce(game.message);
}

function openPlate(index, modeId = game.modeId) {
  ensureAudio();
  startPlate(game, index, modeId);
  pendingWinAt = null;
  if (game.stats.settings.music && audioStarted) startSoundtrack(game.scene.id);
  announce(`Plate ${game.scene.id}: ${game.scene.name}. ${game.forgeries.length} forgeries to find.`);
}

function handleButton(id) {
  ensureAudio();
  playClick();
  if (id.startsWith('mode:')) {
    game.modeId = id.slice(5);
    announce(`${currentMode(game).name} selected. Choose a plate.`);
    return;
  }
  if (id.startsWith('plate:')) {
    openPlate(Number(id.slice(6)));
    return;
  }
  switch (id) {
    case 'daily':
      startDaily(game);
      pendingWinAt = null;
      announce(`Mirror Daily: Plate ${game.scene.id}, ${game.scene.name}, forged panel mirrored.`);
      break;
    case 'hint': doHint(); break;
    case 'magnifier': game.magnifier = !game.magnifier; break;
    case 'season': cycleSeason(); break;
    case 'pause': game.overlay = 'pause'; break;
    case 'resume': game.overlay = null; break;
    case 'restart': openPlate(game.sceneIndex); break;
    case 'tutorial': game.overlay = 'tutorial'; break;
    case 'tutorial-close': game.overlay = null; break;
    case 'map': game.screen = 'map'; game.overlay = null; break;
    case 'almanac': game.screen = 'almanac'; game.overlay = null; break;
    case 'next': openPlate(game.sceneIndex + 1); break;
    case 'replay': openPlate(game.sceneIndex); break;
    case 'toggle-sound':
      game.stats.settings.sound = !game.stats.settings.sound;
      setSoundEnabled(game.stats.settings.sound);
      saveStats(game.stats);
      break;
    case 'toggle-music':
      game.stats.settings.music = !game.stats.settings.music;
      saveStats(game.stats);
      applyMusicSetting();
      break;
    case 'toggle-motion':
      game.stats.settings.reducedMotion = !game.stats.settings.reducedMotion;
      saveStats(game.stats);
      break;
    case 'toggle-marker': {
      const styles = ['ring', 'diamond', 'star'];
      const next = styles[(styles.indexOf(game.stats.settings.markerStyle) + 1) % styles.length];
      game.stats.settings.markerStyle = next;
      saveStats(game.stats);
      break;
    }
    default: break;
  }
}

function handlePress(point) {
  game.pointer = { ...point, down: true };
  ensureAudio();
  const buttons = [...game.buttons].reverse();
  for (const button of buttons) {
    if (inside(point, button)) {
      handleButton(button.id);
      return;
    }
  }
  if (game.overlay) return;
  const hit = panelAt(point);
  if (hit) doMark(hit.panel, hit.nx, hit.ny, point);
}

function handleMove(point) {
  game.pointer = { ...point, down: game.pointer.down };
  const hovered = [...game.buttons].reverse().find((b) => inside(point, b));
  game.hoverId = hovered ? hovered.id : null;
  canvas.style.cursor = hovered ? 'pointer' : 'crosshair';
}

function handleKey(event) {
  const key = event.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', ' '].includes(key)) event.preventDefault();
  ensureAudio();
  if (game.overlay === 'tutorial' && (key === 'Escape' || key === 'Enter')) {
    game.overlay = null;
    return;
  }
  if (key === 'm' || key === 'M') {
    game.stats.settings.sound = !game.stats.settings.sound;
    game.stats.settings.music = game.stats.settings.sound;
    setSoundEnabled(game.stats.settings.sound);
    saveStats(game.stats);
    applyMusicSetting();
    return;
  }
  if (game.screen === 'play') {
    if (moveReticle(game, key)) return;
    if (key === 'Enter' || key === ' ') {
      const r = game.reticle;
      r.visible = true;
      const point = forgeryStagePoint({ x: r.x, y: r.y }, r.panel, false);
      doMark(r.panel, r.x, r.y, point);
    } else if (key === 'h' || key === 'H') doHint();
    else if (key === 'z' || key === 'Z') game.magnifier = !game.magnifier;
    else if (key === 'p' || key === 'P') game.overlay = game.overlay === 'pause' ? null : 'pause';
    else if (key === 'Escape') {
      if (game.overlay) game.overlay = null;
      else game.screen = 'map';
    }
  } else if (game.screen === 'win') {
    if (key === 'Enter') openPlate(game.sceneIndex + 1);
    else if (key === 'Escape') game.screen = 'map';
  } else if (game.screen === 'map') {
    const modes = ['expedition', 'blitz', 'zen', 'mirror'];
    if (['1', '2', '3', '4'].includes(key)) game.modeId = modes[Number(key) - 1];
    else if (key === 's' || key === 'S') cycleSeason();
  } else if (game.screen === 'almanac' && key === 'Escape') {
    game.screen = 'map';
  }
}

attachInput(canvas, viewRef, {
  press: handlePress,
  move: handleMove,
  release: (point) => { game.pointer = { ...point, down: false }; },
  key: handleKey,
});

function resize() {
  viewRef.current = fitStage(canvas, ctx);
}
window.addEventListener('resize', resize);
resize();

let lastFrame = performance.now() / 1000;
function frame() {
  const realNow = performance.now() / 1000;
  const dt = Math.min(0.05, realNow - lastFrame);
  lastFrame = realNow;
  const time = now();

  if (game.frozenTime === null) {
    const event = tickGame(game, dt);
    updateJuice(game.juice, dt);
    if (event === 'timeout') finishPlate(false);
    if (pendingWinAt && time >= pendingWinAt) finishPlate(true);
    if (currentMode(game).timed && game.screen === 'play' && game.timeLeft <= 10 && game.timeLeft > 0) {
      const second = Math.ceil(game.timeLeft);
      if (second !== lastTickSecond) {
        lastTickSecond = second;
        playTick();
      }
    }
  }

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const view = viewRef.current;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#06231d';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  const shake = shakeOffset(game.juice, time);
  ctx.translate(view.offsetX + shake.x * view.scale, view.offsetY + shake.y * view.scale);
  ctx.scale(view.scale, view.scale);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, STAGE_W, STAGE_H);
  ctx.clip();

  game.buttons = [];
  drawHeader(ctx, game);
  if (game.screen === 'play') {
    drawSceneStrip(ctx, game, season());
    drawPlates(ctx, game, season(), time);
    drawFooter(ctx, game, game.buttons);
  } else if (game.screen === 'map') {
    drawMap(ctx, game, season(), game.buttons);
  } else if (game.screen === 'win') {
    drawWin(ctx, game, season(), game.buttons);
  } else if (game.screen === 'almanac') {
    drawAlmanac(ctx, game, game.buttons);
  }
  drawJuice(ctx, game.juice);
  if (game.overlay === 'tutorial') drawTutorial(ctx, game.buttons, game.hoverId, drawButton);
  if (game.overlay === 'pause') drawPause(ctx, game, game.buttons);
  ctx.restore();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for the maker's own play-tests; not used by the game.
window.__verdigris = { game, startPlate, openPlate, markAt, doMark, doHint, handleButton };

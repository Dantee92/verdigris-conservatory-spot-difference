// main.js — opening the conservatory doors: boot, the frame loop, screen
// dispatch, and every action a hunter can take (mark, hint, magnifier,
// season, pause, settings, next plate). The other modules paint and
// count; this one conducts.

import { createGame, startPlate, startDaily, startMarathon, markAt, spendHint, tickGame, isCleared, currentMode } from './state.js';
import { SEASONS } from './seasons.js';
import { drawHeader, drawSceneStrip, drawFooter } from './hud.js';
import { drawPlates } from './render.js';
import { drawMap, drawWin, drawAlmanac, drawPause } from './screens.js';
import { drawTutorial } from './tutorial.js';
import { attachInput, panelAt, forgeryStagePoint, moveReticle, isExpeditionKey } from './input.js';
import {
  createExpeditions, recordExpeditionEvent, claimExpeditionReward,
  claimAllExpeditionRewards, toggleExpeditions, drawExpeditionButton,
  drawExpeditionsPanel, drawExpeditionToast,
} from './expeditions.js';
import { updateJuice, drawJuice, spawnBurst, spawnFloater, startHintPulse, shakeOffset } from './juice.js';
import { fitStage, drawButton, inside, STAGE_W, STAGE_H, PANEL_LEFT, PANEL_RIGHT } from './layout.js';
import { SCENES } from './scenes.js';
import { bankMarathonLeg, marathonSummary, marathonFinishBonus, marathonSceneIndex } from './marathon.js';
import { drawBaton, relaySummary } from './relay.js';
import { drawBanner, marathonLegBanner, relayBanner, crownBanner } from './banner.js';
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
createExpeditions(game);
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
  let summaryLines = [];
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
      batonBest: game.relay ? game.relay.bestStreak : 0,
    });
    playWin();
  } else {
    saveStats(game.stats);
    playMiss();
  }

  // Marathon: a cleared leg banks its bonuses and the next leg opens
  // at once, carrying score, clock and hints across the chain.
  if (game.marathon) {
    const run = game.marathon;
    if (cleared) {
      game.stats.marathonLegs += 1;
      const banked = bankMarathonLeg(run, {
        score: game.score, misses: game.misses, hintsUsed: game.hintsUsed,
        combo: game.bestCombo, finds: game.foundCount,
      });
      game.score += banked.scoreBonus;
      if (banked.advanced) {
        const carry = {
          score: game.score,
          timeLeft: game.timeLeft + banked.timeBonus,
          hintsLeft: game.hintsLeft + 1,
          elapsed: game.elapsed,
        };
        startPlate(game, marathonSceneIndex(run), 'marathon', { keepMarathon: true });
        game.score = carry.score;
        game.timeLeft = carry.timeLeft;
        game.hintsLeft = carry.hintsLeft;
        game.elapsed = carry.elapsed;
        game.message = `Leg ${run.legsCleared} banked (+${banked.timeBonus}s, +1 hint)! Leg ${run.leg + 1} of ${run.route.length} — ${game.forgeries.length} forgeries.`;
        game.banner = marathonLegBanner(run, game.scene, game.timeLeft, now());
        pendingWinAt = null;
        announce(game.message);
        if (game.stats.settings.music && audioStarted) startSoundtrack(game.scene.id);
        return;
      }
      game.score += marathonFinishBonus(run, game.timeLeft);
      game.stats.marathonClears += 1;
      saveStats(game.stats);
    }
    summaryLines = marathonSummary(run, SCENES, game.timeLeft);
  } else if (game.relay) {
    summaryLines = relaySummary(game.relay);
  }

  if (cleared) {
    const expedition = recordExpeditionEvent(game, {
      type: 'win', mode: game.modeId, misses: game.misses,
      hintsUsed: game.hintsUsed, seconds: game.elapsed, stars,
      sceneId: game.scene.id,
    });
    for (const quest of expedition.completed) {
      summaryLines.push(`⚑ Expedition complete: ${quest.title} (+${quest.reward.points} pts — press Q to claim)`);
    }
  }
  game.winResult = {
    cleared,
    stars,
    modeName: currentMode(game).name,
    newMedals: cleared ? newlyEarned(before, game.stats) : [],
    summaryLines,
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
    recordExpeditionEvent(game, {
      type: 'find', kind: result.forgery.kind, combo: game.combo,
      mode: game.modeId, panel,
    });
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
    spawnFloater(game.juice, point.x, point.y - 36,
      result.fumble ? '⚑ FUMBLE −3s' : currentMode(game).timed ? '✕ −5s' : '✕', '#fb7185', 24);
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
  if (game.modeId === 'relay') game.banner = relayBanner(game.scene, now());
  else if (game.scene.forgeries >= 12) game.banner = crownBanner(game.scene, now());
  else game.banner = null;
  pendingWinAt = null;
  if (game.stats.settings.music && audioStarted) startSoundtrack(game.scene.id);
  announce(`Plate ${game.scene.id}: ${game.scene.name}. ${game.forgeries.length} forgeries to find.`);
}

function beginMarathon() {
  startMarathon(game);
  pendingWinAt = null;
  game.banner = marathonLegBanner(game.marathon, game.scene, game.timeLeft, now());
  announce(`Marathon leg 1 of ${game.marathon.route.length}: Plate ${game.scene.id}, ${game.scene.name}. One shared clock.`);
}

function handleButton(id) {
  ensureAudio();
  playClick();
  if (id.startsWith('mode:')) {
    game.modeId = id.slice(5);
    if (game.modeId === 'marathon') {
      beginMarathon();
      return;
    }
    announce(`${currentMode(game).name} selected. Choose a plate.`);
    return;
  }
  if (id.startsWith('expedition-claim:')) {
    const reward = claimExpeditionReward(game, id.slice('expedition-claim:'.length));
    if (reward) {
      game.message = `⚑ Expedition reward claimed: +${reward.points} pts${reward.hints ? `, +${reward.hints} hint` : ''}.`;
      announce(game.message);
    }
    return;
  }
  if (id.startsWith('plate:')) {
    if (game.modeId === 'marathon') {
      beginMarathon();
      return;
    }
    openPlate(Number(id.slice(6)));
    return;
  }
  switch (id) {
    case 'expeditions': toggleExpeditions(game, true); break;
    case 'expeditions-close': toggleExpeditions(game, false); break;
    case 'expedition-claim-all': {
      const payout = claimAllExpeditionRewards(game);
      if (payout.count) {
        game.message = `⚑ ${payout.count} expedition rewards claimed: +${payout.points} pts${payout.hints ? `, +${payout.hints} hints` : ''}.`;
        announce(game.message);
      }
      break;
    }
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
    case 'restart': if (game.modeId === 'marathon') beginMarathon(); else openPlate(game.sceneIndex); pendingWinAt = null; break;
    case 'tutorial': game.overlay = 'tutorial'; break;
    case 'tutorial-close': game.overlay = null; break;
    case 'map': game.screen = 'map'; game.overlay = null; break;
    case 'almanac': game.screen = 'almanac'; game.overlay = null; break;
    case 'next': if (game.modeId === 'marathon') beginMarathon(); else openPlate(game.sceneIndex + 1); pendingWinAt = null; break;
    case 'replay': if (game.modeId === 'marathon') beginMarathon(); else openPlate(game.sceneIndex); pendingWinAt = null; break;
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
      // While the expedition noticeboard is up, only its own buttons
      // answer — plates and tools beneath the dim stay untouched.
      if (game.expeditionsOpen && !button.id.startsWith('expedition')) return;
      handleButton(button.id);
      return;
    }
  }
  if (game.overlay || game.expeditionsOpen) return;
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
  if (isExpeditionKey(key)) {
    toggleExpeditions(game);
    announce(game.expeditionsOpen ? 'Weekly Expeditions open.' : 'Weekly Expeditions closed.');
    return;
  }
  if (game.expeditionsOpen) {
    if (key === 'Escape') toggleExpeditions(game, false);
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
    if (key === 'Enter') { if (game.modeId === 'marathon') beginMarathon(); else openPlate(game.sceneIndex + 1); }
    else if (key === 'Escape') game.screen = 'map';
  } else if (game.screen === 'map') {
    const modes = ['expedition', 'blitz', 'zen', 'mirror', 'marathon', 'relay'];
    if (['1', '2', '3', '4', '5', '6'].includes(key)) {
      game.modeId = modes[Number(key) - 1];
      if (game.modeId === 'marathon') beginMarathon();
    }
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
    if (game.relay) drawBaton(ctx, game.relay, [PANEL_LEFT, PANEL_RIGHT], time, game.stats.settings.reducedMotion);
    drawFooter(ctx, game, game.buttons);
  } else if (game.screen === 'map') {
    drawMap(ctx, game, season(), game.buttons);
    drawExpeditionButton(ctx, game, game.buttons);
  } else if (game.screen === 'win') {
    drawWin(ctx, game, season(), game.buttons, time);
  } else if (game.screen === 'almanac') {
    drawAlmanac(ctx, game, game.buttons);
  }
  drawJuice(ctx, game.juice);
  if (game.screen === 'play') drawBanner(ctx, game.banner, time);
  if (game.overlay === 'tutorial') drawTutorial(ctx, game.buttons, game.hoverId, drawButton);
  if (game.overlay === 'pause') drawPause(ctx, game, game.buttons);
  drawExpeditionToast(ctx, game, time);
  drawExpeditionsPanel(ctx, game, game.buttons);
  ctx.restore();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for the maker's own play-tests; not used by the game.
window.__verdigris = { game, startPlate, openPlate, markAt, doMark, doHint, handleButton };

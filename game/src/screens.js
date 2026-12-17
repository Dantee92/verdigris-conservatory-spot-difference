// screens.js — the rooms around the hunt: the atlas map with its 44
// plates and six modes, the cleared-plate celebration, the almanac of
// 40 medals and 14 forger's tricks, and the pause card with settings.

import { SCENES, MODES, sceneStars, dailySceneIndex } from './scenes.js';
import { FORGERY_KINDS } from './differences.js';
import { ACHIEVEMENTS, earnedAchievements } from './achievements.js';
import { drawBackdrop } from './painters.js';
import { scaleLine } from './hud.js';
import { formatClock } from './rng.js';
import { wrapText } from './tutorial.js';
import { drawCensusBadges, drawNewRibbon, drawDifficultyPips } from './atlas2.js';
import { buildMarathonRoute, drawRouteRibbon } from './marathon.js';
import { nextMedal, medalProgress } from './achievements2.js';
import { drawCelebration } from './celebration.js';
import {
  STAGE_W, VERDIGRIS, VERDIGRIS_DARK, GOLD, GOLD_LIGHT, PAPER, INK, CORAL,
  drawButton, drawStars, roundRectPath,
} from './layout.js';

function stageBackground(ctx) {
  const g = ctx.createLinearGradient(0, 91, 0, 720);
  g.addColorStop(0, '#0b4238');
  g.addColorStop(1, '#06231d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 91, STAGE_W, 720 - 91);
  ctx.strokeStyle = 'rgba(201,151,63,0.14)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(640, 760, i * 150, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
}

/** Atlas map: six mode cards, census badges, marathon route, 44 plates. */
export function drawMap(ctx, game, season, buttons) {
  stageBackground(ctx);
  const hoverId = game.hoverId;

  MODES.forEach((mode, i) => {
    const x = 24 + i * 206;
    const y = 100;
    const w = 196;
    const h = 88;
    const active = game.modeId === mode.id;
    roundRectPath(ctx, x, y, w, h, 14);
    ctx.fillStyle = active ? '#fdf6e0' : 'rgba(14,79,67,0.92)';
    ctx.fill();
    ctx.strokeStyle = active ? GOLD_LIGHT : GOLD;
    ctx.lineWidth = active ? 4 : 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? VERDIGRIS : PAPER;
    ctx.font = '900 21px Georgia, serif';
    ctx.fillText(mode.name, x + 14, y + 28);
    ctx.font = '900 11.5px Georgia, serif';
    ctx.fillStyle = active ? CORAL : GOLD_LIGHT;
    ctx.fillText(mode.tag, x + 14, y + 46);
    ctx.font = '12.5px Georgia, serif';
    ctx.fillStyle = active ? '#2c443c' : 'rgba(253,246,224,0.88)';
    wrapText(ctx, mode.blurb, x + 14, y + 63, w - 28, 15);
    buttons.push({ id: `mode:${mode.id}`, x, y, w, h });
  });

  drawButton(ctx, buttons, 'season', 24, 196, 300, 40, `Season: ${season.name} — ${season.event}`, { hoverId, fontSize: 16 });
  drawButton(ctx, buttons, 'daily', 338, 196, 300, 40, `Mirror Daily: Plate ${SCENES[dailySceneIndex()].id}`, { hoverId, fontSize: 17 });
  drawButton(ctx, buttons, 'almanac', 652, 196, 290, 40, `Almanac · ${earnedAchievements(game.stats).length}/${ACHIEVEMENTS.length} medals`, { hoverId, fontSize: 17 });
  drawButton(ctx, buttons, 'tutorial', 956, 196, 300, 40, 'How to Play', { hoverId, fontSize: 17 });

  // Census badges (left) + today's marathon route (right): the scale
  // of the v2 atlas, on the map where the hunter chooses.
  drawCensusBadges(ctx, SCENES, FORGERY_KINDS, MODES, ACHIEVEMENTS, 322, 262, 0.78);
  drawRouteRibbon(ctx, buildMarathonRoute(SCENES), SCENES, 646, 270, 612);

  const daily = dailySceneIndex();
  SCENES.forEach((scene, i) => {
    const col = i % 11;
    const row = Math.floor(i / 11);
    const x = 16 + col * 114;
    const y = 292 + row * 104;
    const w = 106;
    const h = 97;
    const hover = hoverId === `plate:${i}`;
    ctx.save();
    roundRectPath(ctx, x, y, w, h, 10);
    ctx.clip();
    drawBackdrop(ctx, scene, x, y, w, 50);
    ctx.fillStyle = hover ? '#fff3cf' : '#fdf6e0';
    ctx.fillRect(x, y + 50, w, h - 50);
    ctx.restore();
    roundRectPath(ctx, x, y, w, h, 10);
    ctx.strokeStyle = i === daily ? CORAL : scene.id >= 29 ? '#fb7185' : GOLD;
    ctx.lineWidth = i === daily ? 3.5 : 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(8,51,43,0.88)';
    roundRectPath(ctx, x + 5, y + 5, 38, 21, 10);
    ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.font = '900 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`#${scene.id}`, x + 24, y + 20);
    if (scene.id >= 29) drawNewRibbon(ctx, x + w - 58, y + 5);
    else if (i === daily) {
      ctx.fillStyle = CORAL;
      ctx.font = '900 11px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('DAILY', x + w - 8, y + 19);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = '900 11px Georgia, serif';
    const name = scene.name.length > 18 ? `${scene.name.slice(0, 17)}…` : scene.name;
    ctx.fillText(name, x + 7, y + 66);
    const earned = game.stats.plateStars[scene.id] || 0;
    ctx.font = '700 11.5px Georgia, serif';
    ctx.fillStyle = '#5a6e63';
    ctx.fillText(`${scene.forgeries} forgeries`, x + 7, y + 83);
    drawDifficultyPips(ctx, sceneStars(scene), x + 62, y + 79);
    if (earned) {
      ctx.fillStyle = '#b97e10';
      ctx.textAlign = 'right';
      ctx.font = '700 11px Georgia, serif';
      ctx.fillText('★'.repeat(earned), x + w - 7, y + 93);
    }
    buttons.push({ id: `plate:${i}`, x, y, w, h });
  });
}

/** Cleared-plate celebration (or the Blitz clock running dry). */
export function drawWin(ctx, game, season, buttons, time = 0) {
  stageBackground(ctx);
  if ((game.winResult || {}).cleared !== false) {
    drawCelebration(ctx, time, game.stats.settings.reducedMotion);
  }
  const result = game.winResult || {};
  const cleared = result.cleared !== false;
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText(cleared ? '✦ THE GLASS IS CLEAN ✦' : '✦ THE GLASS WENT DARK ✦', 640, 150);
  ctx.fillStyle = PAPER;
  ctx.font = '900 58px Georgia, serif';
  ctx.fillText(cleared ? 'Plate Cleared!' : 'Out of Time', 640, 212);
  ctx.font = '700 22px Georgia, serif';
  ctx.fillStyle = 'rgba(253,246,224,0.9)';
  ctx.fillText(
    `Plate ${game.scene.id} — ${game.scene.name} · ${result.modeName || ''} · ${season.name}`,
    640, 248,
  );
  if (cleared) drawStars(ctx, 640, 296, result.stars || 1, 26);
  else {
    ctx.font = '700 24px Georgia, serif';
    ctx.fillStyle = CORAL;
    ctx.fillText(`${game.foundCount} found · ${game.forgeries.length - game.foundCount} still hiding`, 640, 300);
  }

  const stats = [
    ['SCORE', String(game.score)],
    ['TIME', formatClock(game.elapsed)],
    ['FOUND', `${game.foundCount}/${game.forgeries.length}`],
    ['BEST COMBO', `×${Math.max(1, game.bestCombo)}`],
    ['MISSES', String(game.misses)],
    ['HINTS USED', String(game.hintsUsed)],
  ];
  stats.forEach(([label, value], i) => {
    const x = 190 + i * 152;
    const y = 336;
    roundRectPath(ctx, x, y, 140, 92, 16);
    ctx.fillStyle = 'rgba(253,246,224,0.96)';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = VERDIGRIS;
    ctx.font = '900 34px Georgia, serif';
    ctx.fillText(value, x + 70, y + 46);
    ctx.font = '700 14px Georgia, serif';
    ctx.fillStyle = '#5a6e63';
    ctx.fillText(label, x + 70, y + 74);
  });

  const medals = result.newMedals || [];
  ctx.font = '900 22px Georgia, serif';
  ctx.fillStyle = GOLD_LIGHT;
  if (medals.length) {
    ctx.fillText(`New medal${medals.length > 1 ? 's' : ''}: ${medals.map((m) => `${m.icon} ${m.name}`).join('   ')}`, 640, 478);
  } else {
    ctx.fillStyle = 'rgba(253,246,224,0.8)';
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText(scaleLine(), 640, 478);
  }

  const summary = result.summaryLines || [];
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = 'rgba(253,246,224,0.92)';
  summary.forEach((line, i) => ctx.fillText(line, 640, 512 + i * 26));

  const hoverId = game.hoverId;
  drawButton(ctx, buttons, 'next', 250, 566, 240, 52, 'Next Plate →', { hoverId, active: true, fontSize: 21 });
  drawButton(ctx, buttons, 'replay', 514, 566, 200, 52, 'Replay', { hoverId, fontSize: 21 });
  drawButton(ctx, buttons, 'almanac', 738, 566, 200, 52, 'Almanac', { hoverId, fontSize: 21 });
  drawButton(ctx, buttons, 'map', 962, 566, 200, 52, 'Atlas Map', { hoverId, fontSize: 21 });
  drawCensusBadges(ctx, SCENES, FORGERY_KINDS, MODES, ACHIEVEMENTS, 640, 672, 0.78);
}

/** Almanac: 40-medal cabinet, the fourteen tricks, lifetime numbers. */
export function drawAlmanac(ctx, game, buttons) {
  stageBackground(ctx);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText('The Curator’s Almanac', 36, 136);
  ctx.font = '700 17px Georgia, serif';
  ctx.fillStyle = GOLD_LIGHT;
  const s = game.stats;
  const next = nextMedal(ACHIEVEMENTS, s);
  ctx.fillText(
    `${s.totalFinds}/404 forgeries found · ${Object.keys(s.plateStars).length}/44 plates cleared · ${s.totalStars} stars · score ${s.totalScore}`
    + (next ? ` · next medal: ${next.icon} ${next.name} (${medalProgress(next, s).have}/${next.goal})` : ' · every medal earned!'),
    36, 162,
  );

  const earned = new Set(earnedAchievements(s).map((a) => a.id));
  ACHIEVEMENTS.forEach((medal, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = 36 + col * 162;
    const y = 178 + row * 57;
    const has = earned.has(medal.id);
    roundRectPath(ctx, x, y, 154, 50, 10);
    ctx.fillStyle = has ? '#fdf6e0' : 'rgba(14,79,67,0.75)';
    ctx.fill();
    ctx.strokeStyle = has ? GOLD_LIGHT : 'rgba(201,151,63,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '21px Georgia, serif';
    ctx.fillStyle = has ? '#b97e10' : 'rgba(253,246,224,0.4)';
    ctx.fillText(medal.icon, x + 9, y + 30);
    ctx.font = '900 12.5px Georgia, serif';
    ctx.fillStyle = has ? INK : 'rgba(253,246,224,0.78)';
    const name = medal.name.length > 20 ? `${medal.name.slice(0, 19)}…` : medal.name;
    ctx.fillText(name, x + 38, y + 21);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = has ? '#5a6e63' : 'rgba(253,246,224,0.55)';
    const blurb = medal.blurb.length > 24 ? `${medal.blurb.slice(0, 23)}…` : medal.blurb;
    ctx.fillText(blurb, x + 38, y + 37);
    // Progress bar along the card foot.
    const frac = medalProgress(medal, s).fraction;
    ctx.fillStyle = 'rgba(201,151,63,0.3)';
    ctx.fillRect(x + 8, y + 43, 138, 4);
    ctx.fillStyle = GOLD_LIGHT;
    ctx.fillRect(x + 8, y + 43, 138 * frac, 4);
  });

  const kx = 866;
  ctx.fillStyle = PAPER;
  ctx.font = '900 23px Georgia, serif';
  ctx.fillText('The Forger’s 14 Tricks', kx, 136);
  FORGERY_KINDS.forEach((kind, i) => {
    const y = 164 + i * 34;
    ctx.fillStyle = GOLD_LIGHT;
    ctx.font = '900 15.5px Georgia, serif';
    ctx.fillText(`${i + 1}. ${kind.label}`, kx, y);
    ctx.fillStyle = 'rgba(253,246,224,0.8)';
    ctx.font = '12.5px Georgia, serif';
    ctx.fillText(kind.blurb, kx, y + 16);
  });

  drawButton(ctx, buttons, 'map', 36, 652, 240, 48, '← Atlas Map', { hoverId: game.hoverId, fontSize: 19 });
  drawButton(ctx, buttons, 'tutorial', 292, 652, 240, 48, 'How to Play', { hoverId: game.hoverId, fontSize: 19 });
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = GOLD_LIGHT;
  ctx.fillText(scaleLine(), 560, 682);
}

/** Pause card with settings toggles. */
export function drawPause(ctx, game, buttons) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,28,22,0.72)';
  ctx.fillRect(0, 0, STAGE_W, 720);
  const x = 390;
  const y = 120;
  const w = 500;
  const h = 480;
  roundRectPath(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#fdf6e0';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = VERDIGRIS;
  ctx.font = '900 38px Georgia, serif';
  ctx.fillText('Paused', 640, y + 60);
  ctx.font = '700 17px Georgia, serif';
  ctx.fillStyle = '#5a6e63';
  ctx.fillText(`Plate ${game.scene.id} — ${game.scene.name}`, 640, y + 90);

  const settings = game.stats.settings;
  const rows = [
    ['toggle-sound', `Sound effects: ${settings.sound ? 'ON' : 'OFF'}`],
    ['toggle-music', `Soundtrack: ${settings.music ? 'ON' : 'OFF'}`],
    ['toggle-motion', `Reduced motion: ${settings.reducedMotion ? 'ON' : 'OFF'}`],
    ['toggle-marker', `Marker style: ${settings.markerStyle.toUpperCase()}`],
  ];
  rows.forEach(([id, label], i) => {
    drawButton(ctx, buttons, id, x + 70, y + 118 + i * 62, w - 140, 50, label, {
      hoverId: game.hoverId, fontSize: 19,
    });
  });
  drawButton(ctx, buttons, 'resume', x + 70, y + 118 + 4 * 62, 168, 52, 'Resume', {
    hoverId: game.hoverId, active: true, fontSize: 20,
  });
  drawButton(ctx, buttons, 'restart', x + 252, y + 118 + 4 * 62, 168, 52, 'Restart', {
    hoverId: game.hoverId, fontSize: 20,
  });
  ctx.restore();
}

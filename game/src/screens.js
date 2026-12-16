// screens.js — the rooms around the hunt: the atlas map with its 28
// plates and four modes, the cleared-plate celebration, the almanac of
// medals and forger's tricks, and the pause card with its settings.

import { SCENES, MODES, sceneStars, dailySceneIndex } from './scenes.js';
import { FORGERY_KINDS } from './differences.js';
import { ACHIEVEMENTS, earnedAchievements } from './achievements.js';
import { drawBackdrop } from './painters.js';
import { scaleLine } from './hud.js';
import { formatClock } from './rng.js';
import { wrapText } from './tutorial.js';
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

/** Atlas map: mode cards, season row, and the 28 plate cards. */
export function drawMap(ctx, game, season, buttons) {
  stageBackground(ctx);
  const hoverId = game.hoverId;

  MODES.forEach((mode, i) => {
    const x = 30 + i * 310;
    const y = 104;
    const w = 296;
    const h = 92;
    const active = game.modeId === mode.id;
    roundRectPath(ctx, x, y, w, h, 16);
    ctx.fillStyle = active ? '#fdf6e0' : 'rgba(14,79,67,0.92)';
    ctx.fill();
    ctx.strokeStyle = active ? GOLD_LIGHT : GOLD;
    ctx.lineWidth = active ? 4 : 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? VERDIGRIS : PAPER;
    ctx.font = '900 26px Georgia, serif';
    ctx.fillText(mode.name, x + 18, y + 36);
    ctx.font = '700 13px Georgia, serif';
    ctx.fillStyle = active ? CORAL : GOLD_LIGHT;
    ctx.textAlign = 'right';
    ctx.fillText(mode.tag, x + w - 16, y + 34);
    ctx.textAlign = 'left';
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = active ? '#2c443c' : 'rgba(253,246,224,0.88)';
    wrapText(ctx, mode.blurb, x + 18, y + 60, w - 36, 19);
    buttons.push({ id: `mode:${mode.id}`, x, y, w, h });
  });

  drawButton(ctx, buttons, 'season', 30, 208, 300, 42, `Season: ${season.name} — ${season.event}`, { hoverId, fontSize: 16 });
  drawButton(ctx, buttons, 'daily', 344, 208, 300, 42, `Mirror Daily: Plate ${SCENES[dailySceneIndex()].id}`, { hoverId, fontSize: 17 });
  drawButton(ctx, buttons, 'almanac', 658, 208, 290, 42, `Almanac · ${earnedAchievements(game.stats).length}/${ACHIEVEMENTS.length} medals`, { hoverId, fontSize: 17 });
  drawButton(ctx, buttons, 'tutorial', 962, 208, 288, 42, 'How to Play', { hoverId, fontSize: 17 });

  const daily = dailySceneIndex();
  SCENES.forEach((scene, i) => {
    const col = i % 7;
    const row = Math.floor(i / 7);
    const x = 24 + col * 177;
    const y = 262 + row * 112;
    const w = 167;
    const h = 104;
    const hover = hoverId === `plate:${i}`;
    ctx.save();
    roundRectPath(ctx, x, y, w, h, 12);
    ctx.clip();
    drawBackdrop(ctx, scene, x, y, w, 62);
    ctx.fillStyle = hover ? '#fff3cf' : '#fdf6e0';
    ctx.fillRect(x, y + 62, w, h - 62);
    ctx.restore();
    roundRectPath(ctx, x, y, w, h, 12);
    ctx.strokeStyle = i === daily ? CORAL : GOLD;
    ctx.lineWidth = i === daily ? 3.5 : 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(8,51,43,0.88)';
    roundRectPath(ctx, x + 6, y + 6, 44, 24, 12);
    ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.font = '900 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`#${scene.id}`, x + 28, y + 23);
    if (i === daily) {
      ctx.fillStyle = CORAL;
      ctx.font = '900 13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('DAILY', x + w - 12, y + 22);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = '900 13.5px Georgia, serif';
    const name = scene.name.length > 25 ? `${scene.name.slice(0, 24)}…` : scene.name;
    ctx.fillText(name, x + 9, y + 80);
    const earned = game.stats.plateStars[scene.id] || 0;
    ctx.font = '700 13px Georgia, serif';
    ctx.fillStyle = '#5a6e63';
    ctx.fillText(`${scene.forgeries} forgeries · ${'★'.repeat(sceneStars(scene))}`, x + 9, y + 97);
    if (earned) {
      ctx.fillStyle = '#b97e10';
      ctx.textAlign = 'right';
      ctx.fillText('★'.repeat(earned), x + w - 9, y + 97);
    }
    buttons.push({ id: `plate:${i}`, x, y, w, h });
  });
}

/** Cleared-plate celebration (or the Blitz clock running dry). */
export function drawWin(ctx, game, season, buttons) {
  stageBackground(ctx);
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

  const hoverId = game.hoverId;
  drawButton(ctx, buttons, 'next', 250, 520, 240, 56, 'Next Plate →', { hoverId, active: true, fontSize: 21 });
  drawButton(ctx, buttons, 'replay', 514, 520, 200, 56, 'Replay', { hoverId, fontSize: 21 });
  drawButton(ctx, buttons, 'almanac', 738, 520, 200, 56, 'Almanac', { hoverId, fontSize: 21 });
  drawButton(ctx, buttons, 'map', 962, 520, 200, 56, 'Atlas Map', { hoverId, fontSize: 21 });
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(253,246,224,0.7)';
  ctx.fillText('Enter for the next plate · Esc for the atlas', 640, 616);
}

/** Almanac: medal cabinet, the twelve tricks, and lifetime numbers. */
export function drawAlmanac(ctx, game, buttons) {
  stageBackground(ctx);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText('The Curator’s Almanac', 36, 140);
  ctx.font = '700 17px Georgia, serif';
  ctx.fillStyle = GOLD_LIGHT;
  const s = game.stats;
  ctx.fillText(
    `${s.totalFinds} forgeries found · ${Object.keys(s.plateStars).length}/28 plates cleared · ${s.totalStars} stars · score ${s.totalScore}`,
    36, 168,
  );

  const earned = new Set(earnedAchievements(s).map((a) => a.id));
  ACHIEVEMENTS.forEach((medal, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 36 + col * 196;
    const y = 188 + row * 80;
    const has = earned.has(medal.id);
    roundRectPath(ctx, x, y, 186, 70, 12);
    ctx.fillStyle = has ? '#fdf6e0' : 'rgba(14,79,67,0.75)';
    ctx.fill();
    ctx.strokeStyle = has ? GOLD_LIGHT : 'rgba(201,151,63,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '26px Georgia, serif';
    ctx.fillStyle = has ? '#b97e10' : 'rgba(253,246,224,0.4)';
    ctx.fillText(medal.icon, x + 12, y + 36);
    ctx.font = '900 15px Georgia, serif';
    ctx.fillStyle = has ? INK : 'rgba(253,246,224,0.75)';
    ctx.fillText(medal.name, x + 46, y + 28);
    ctx.font = '12.5px Georgia, serif';
    ctx.fillStyle = has ? '#5a6e63' : 'rgba(253,246,224,0.55)';
    wrapText(ctx, medal.blurb, x + 46, y + 48, 132, 15);
  });

  const kx = 852;
  ctx.fillStyle = PAPER;
  ctx.font = '900 24px Georgia, serif';
  ctx.fillText('The Forger’s 12 Tricks', kx, 140);
  FORGERY_KINDS.forEach((kind, i) => {
    const y = 172 + i * 40;
    ctx.fillStyle = GOLD_LIGHT;
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText(`${i + 1}. ${kind.label}`, kx, y);
    ctx.fillStyle = 'rgba(253,246,224,0.8)';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(kind.blurb, kx, y + 19);
  });

  drawButton(ctx, buttons, 'map', 36, 652, 240, 48, '← Atlas Map', { hoverId: game.hoverId, fontSize: 19 });
  drawButton(ctx, buttons, 'tutorial', 292, 652, 240, 48, 'How to Play', { hoverId: game.hoverId, fontSize: 19 });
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

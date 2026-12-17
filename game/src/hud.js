// hud.js — the brass instrument panel around the plates: the game's
// name and scale, the great FOUND / LEFT counter, scene and mode strip,
// score, combo, clock, progress pips, and the hunter's tool buttons.

import { GAME_TITLE, GAME_SUBTITLE, SCENES, sceneStars, totalForgeries } from './scenes.js';
import { FORGERY_KINDS } from './differences.js';
import { MODES } from './scenes.js';
import { currentMode, remaining } from './state.js';
import { formatClock } from './rng.js';
import { currentTip } from './tutorial.js';
import { ACHIEVEMENTS } from './achievements.js';
import { censusLine } from './atlas2.js';
import { loreFor } from './scenes2.js';
import { marathonStatusLine, drawMarathonPips } from './marathon.js';
import { relayStatusLine, drawRelayTrail } from './relay.js';
import { lessonForLabel } from './codex.js';
import {
  STAGE_W, VERDIGRIS, VERDIGRIS_DARK, GOLD, GOLD_LIGHT, PAPER, CORAL,
  drawButton, drawChip, roundRectPath,
} from './layout.js';

/** The scale line the conservatory advertises, honest from the data:
 * 44 SCENES · 404 FORGERIES · 14 KINDS · 6 MODES · 40 MEDALS. */
export function scaleLine() {
  return censusLine(SCENES, FORGERY_KINDS, MODES, ACHIEVEMENTS);
}

/** Top banner: title, scale line, and the great counter. */
export function drawHeader(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, 0, 88);
  grad.addColorStop(0, VERDIGRIS);
  grad.addColorStop(1, VERDIGRIS_DARK);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, 88);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 88, STAGE_W, 3);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PAPER;
  ctx.font = '900 37px Georgia, serif';
  ctx.fillText(GAME_TITLE.toUpperCase(), 34, 44);
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = '900 21px Georgia, serif';
  ctx.fillText(scaleLine(), 36, 73);

  if (game.screen === 'play' || game.screen === 'win') {
    const label = `${game.foundCount} FOUND  •  ${remaining(game)} LEFT`;
    ctx.font = '900 40px Georgia, serif';
    const w = ctx.measureText(label).width + 48;
    const x = STAGE_W - w - 30;
    roundRectPath(ctx, x, 14, w, 60, 16);
    ctx.fillStyle = '#fdf6e0';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#0e4f43';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, 57);
  }
}

/** Scene strip under the header: plate name, mode, season, clock, score. */
export function drawSceneStrip(ctx, game, season) {
  const mode = currentMode(game);
  ctx.fillStyle = 'rgba(8,51,43,0.92)';
  ctx.fillRect(0, 91, STAGE_W, 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = '900 19px Georgia, serif';
  ctx.fillText(
    `Plate ${game.scene.id} of ${SCENES.length} — ${game.scene.name}`,
    36, 113,
  );
  const stars = '★'.repeat(sceneStars(game.scene)) + '☆'.repeat(5 - sceneStars(game.scene));
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${game.scene.region}  ${stars}`, 640, 113);

  const clock = mode.timed ? formatClock(game.timeLeft) : formatClock(game.elapsed);
  const clockDanger = mode.timed && game.timeLeft <= 15;
  ctx.textAlign = 'right';
  ctx.font = '900 21px Georgia, serif';
  ctx.fillStyle = clockDanger ? CORAL : PAPER;
  ctx.fillText(
    `${mode.name.toUpperCase()} · ${season.name.toUpperCase()} · ${mode.timed ? '⏱' : '◷'} ${clock} · SCORE ${game.score}`,
    STAGE_W - 34, 114,
  );
}

/** Footer: progress pips, message, combo/misses, and tool buttons. */
export function drawFooter(ctx, game, buttons) {
  ctx.fillStyle = VERDIGRIS_DARK;
  ctx.fillRect(0, 582, STAGE_W, 138);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 582, STAGE_W, 3);

  // Progress pips, one per forgery.
  const total = game.forgeries.length;
  const pipY = 606;
  const pipSpan = Math.min(350, total * 40);
  const startX = 640 - pipSpan / 2;
  game.forgeries.forEach((f, i) => {
    const cx = startX + (total === 1 ? pipSpan / 2 : (i / (total - 1)) * pipSpan);
    ctx.beginPath();
    ctx.arc(cx, pipY, 13, 0, Math.PI * 2);
    ctx.fillStyle = f.found ? GOLD_LIGHT : 'rgba(253,246,224,0.18)';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = f.found ? '#0e4f43' : PAPER;
    ctx.font = '900 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.found ? '✓' : '?', cx, pipY + 5);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = '700 19px Georgia, serif';
  let message = game.message;
  while (ctx.measureText(message).width > 415 && message.length > 8) {
    message = `${message.slice(0, -2).trimEnd()}…`;
  }
  ctx.fillText(message, 36, 612);
  ctx.fillStyle = 'rgba(253,246,224,0.75)';
  ctx.font = '15px Georgia, serif';
  const lesson = game.lastFindKind ? lessonForLabel(game.lastFindKind, FORGERY_KINDS) : '';
  let loreLine = lesson && Math.floor(game.elapsed / 7) % 2 === 0
    ? lesson
    : Math.floor(game.elapsed / 14) % 2 === 0
      ? currentTip(game.scene.id, game.elapsed)
      : loreFor(game.scene);
  while (ctx.measureText(loreLine).width > 560 && loreLine.length > 8) {
    loreLine = `${loreLine.slice(0, -2).trimEnd()}…`;
  }
  ctx.fillText(loreLine, 36, 640);

  ctx.textAlign = 'right';
  ctx.font = '900 22px Georgia, serif';
  ctx.fillStyle = game.combo >= 2 ? GOLD_LIGHT : PAPER;
  ctx.fillText(
    `COMBO ×${Math.max(1, game.combo)}   MISSES ${game.misses}   HINTS ${game.hintsLeft > 90 ? '∞' : game.hintsLeft}`,
    STAGE_W - 36, 612,
  );
  ctx.font = '700 15.5px Georgia, serif';
  ctx.fillStyle = GOLD_LIGHT;
  const statusLine2 = game.marathon
    ? marathonStatusLine(game.marathon, SCENES)
    : game.relay
      ? relayStatusLine(game.relay)
      : 'Click either panel · H hint · Z magnifier · P pause · M mute';
  ctx.fillText(statusLine2, STAGE_W - 36, 640);
  if (game.marathon) drawMarathonPips(ctx, game.marathon, 640, 640);
  if (game.relay) drawRelayTrail(ctx, game.relayTrail, 640, 640);

  const hoverId = game.hoverId;
  drawButton(ctx, buttons, 'hint', 36, 656, 170, 46, `Hint (${game.hintsLeft > 90 ? '∞' : game.hintsLeft})`, { hoverId, fontSize: 19 });
  drawButton(ctx, buttons, 'magnifier', 220, 656, 190, 46, game.magnifier ? 'Lens: ON' : 'Magnifier (Z)', { hoverId, active: game.magnifier, fontSize: 19 });
  drawButton(ctx, buttons, 'season', 424, 656, 190, 46, 'Change Season', { hoverId, fontSize: 19 });
  drawButton(ctx, buttons, 'pause', 628, 656, 150, 46, 'Pause (P)', { hoverId, fontSize: 19 });
  drawButton(ctx, buttons, 'tutorial', 792, 656, 170, 46, 'How to Play', { hoverId, fontSize: 19 });
  drawButton(ctx, buttons, 'map', 976, 656, 268, 46, 'Atlas Map (Esc)', { hoverId, fontSize: 19 });
}

/** Season event banner chip, drawn on the map and win screens. */
export function drawSeasonBanner(ctx, season, x, y) {
  return drawChip(ctx, x, y, season.banner, '#fdf6e0', '#0e4f43');
}

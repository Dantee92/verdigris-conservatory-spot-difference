// banner.js — the ribbon that announces a new leg, a new mode, or a
// plate worth naming: a verdigris sash across the middle of the glass
// with gold rules, the announcement in display type, and a sub-line
// carrying the numbers that matter (leg, forgeries, clock). It fades
// in, holds, and fades out on the game clock; a frozen screenshot
// clock holds it at full strength so the cover shot can show it.
//
// The banner is pure presentation: it never blocks input, never
// touches the forgery registry, and expires on its own. Callers set
// game.banner = makeBanner(title, sub, now) and the frame loop draws
// whatever is live.

export const BANNER_HOLD_SECONDS = 2.6;
export const BANNER_FADE_SECONDS = 0.45;

/** A banner announcement starting now (game-clock seconds). */
export function makeBanner(title, sub, now) {
  return {
    title,
    sub,
    startedAt: now,
    until: now + BANNER_HOLD_SECONDS + BANNER_FADE_SECONDS * 2,
  };
}

/** Marathon leg announcement: leg number, plate, forgeries, clock. */
export function marathonLegBanner(run, scene, timeLeft, now) {
  const final = run.leg >= run.route.length - 1;
  return makeBanner(
    final ? `FINAL LEG ${run.leg + 1}/${run.route.length}` : `MARATHON LEG ${run.leg + 1}/${run.route.length}`,
    `Plate ${scene.id} — ${scene.name} · ${scene.forgeries} forgeries · ${Math.ceil(timeLeft)}s on the shared clock`,
    now,
  );
}

/** Relay announcement: where the baton starts and what it demands. */
export function relayBanner(scene, now) {
  return makeBanner(
    '⚑ RELAY — BATON ON THE ORIGINAL',
    `Plate ${scene.id} — ${scene.name} · ${scene.forgeries} forgeries · alternate panels every find`,
    now,
  );
}

/** Crown plate announcement for the twelve-forgery vault plates. */
export function crownBanner(scene, now) {
  return makeBanner(
    '♕ CROWN VAULT PLATE',
    `Plate ${scene.id} — ${scene.name} · ${scene.forgeries} forgeries under the thickest glass`,
    now,
  );
}

/** Opacity of a banner at a moment: fade in, hold, fade out. */
export function bannerAlpha(banner, now) {
  if (!banner) return 0;
  const age = now - banner.startedAt;
  if (age < 0) return 0;
  if (age < BANNER_FADE_SECONDS) return age / BANNER_FADE_SECONDS;
  const remaining = banner.until - now;
  if (remaining <= 0) return 0;
  if (remaining < BANNER_FADE_SECONDS) return remaining / BANNER_FADE_SECONDS;
  return 1;
}

/** Is this banner still on the glass? */
export function bannerLive(banner, now) {
  return !!banner && now < banner.until;
}

/**
 * Draw the live banner as a sash across the stage centre. Returns
 * true when something was drawn. Stage is 1280×720; the sash sits
 * over the seam between the two plates, where the eye already is.
 */
export function drawBanner(ctx, banner, now) {
  const alpha = bannerAlpha(banner, now);
  if (alpha <= 0) return false;
  const cx = 640;
  const cy = 352;
  const w = 800;
  const h = 92;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Sash with notched ribbon tails.
  ctx.fillStyle = 'rgba(8,51,43,0.94)';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 44, cy - h / 2 + 14);
  ctx.lineTo(cx - w / 2, cy - h / 2 + 14);
  ctx.lineTo(cx - w / 2, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy - h / 2 + 14);
  ctx.lineTo(cx + w / 2 + 44, cy - h / 2 + 14);
  ctx.lineTo(cx + w / 2 + 26, cy);
  ctx.lineTo(cx + w / 2 + 44, cy + h / 2 - 14);
  ctx.lineTo(cx + w / 2, cy + h / 2 - 14);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy + h / 2 - 14);
  ctx.lineTo(cx - w / 2 - 44, cy + h / 2 - 14);
  ctx.lineTo(cx - w / 2 - 26, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Gold rules above and below the title.
  ctx.strokeStyle = 'rgba(242,177,52,0.8)';
  ctx.lineWidth = 1.6;
  for (const dy of [-h / 2 + 12, h / 2 - 12]) {
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 + 36, cy + dy);
    ctx.lineTo(cx + w / 2 - 36, cy + dy);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2b134';
  ctx.font = '900 36px Georgia, serif';
  ctx.fillText(banner.title, cx, cy - 4);
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(banner.sub, cx, cy + 30);
  ctx.restore();
  ctx.globalAlpha = 1;
  return true;
}

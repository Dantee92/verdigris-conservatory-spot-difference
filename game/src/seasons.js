// seasons.js — the conservatory re-glazes itself four times a year.
// A season tints every plate, changes what drifts through the glass
// (petals, sun-motes, leaves, snow) and renames the atlas event banner.

export const SEASONS = [
  {
    id: 'spring', name: 'Spring', event: 'First Bloom Census',
    tint: 'rgba(255,183,213,0.10)', particle: '#ffb7d5', particleKind: 'petal',
    banner: 'SPRING — FIRST BLOOM CENSUS',
  },
  {
    id: 'summer', name: 'Summer', event: 'Long Light Exhibition',
    tint: 'rgba(255,214,102,0.10)', particle: '#ffd60a', particleKind: 'mote',
    banner: 'SUMMER — LONG LIGHT EXHIBITION',
  },
  {
    id: 'autumn', name: 'Autumn', event: 'Amber Leaf Audit',
    tint: 'rgba(244,162,97,0.13)', particle: '#e76f51', particleKind: 'leaf',
    banner: 'AUTUMN — AMBER LEAF AUDIT',
  },
  {
    id: 'winter', name: 'Winter', event: 'Frost Glass Review',
    tint: 'rgba(168,218,220,0.14)', particle: '#ffffff', particleKind: 'snow',
    banner: 'WINTER — FROST GLASS REVIEW',
  },
];

/** The season the calendar is in, used as the opening glaze. */
export function currentSeasonIndex(date = new Date()) {
  const month = date.getMonth();
  if (month >= 2 && month <= 4) return 0;
  if (month >= 5 && month <= 7) return 1;
  if (month >= 8 && month <= 10) return 2;
  return 3;
}

/** Draw the season tint wash over a panel rectangle. */
export function drawSeasonTint(ctx, season, x, y, w, h) {
  ctx.fillStyle = season.tint;
  ctx.fillRect(x, y, w, h);
}

/**
 * Draw drifting season particles inside a panel. Positions are seeded by
 * index and time so both panels share the same weather and a screenshot
 * with a frozen clock is perfectly still.
 */
export function drawSeasonParticles(ctx, season, x, y, w, h, time, reducedMotion) {
  const drift = reducedMotion ? 0 : time;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const seedX = ((i * 173) % 997) / 997;
    const seedY = ((i * 311) % 991) / 991;
    const fall = (seedY + drift * (0.008 + (i % 5) * 0.002)) % 1;
    const sway = Math.sin(drift * 0.7 + i * 1.7) * 8;
    const px = x + seedX * w + sway;
    const py = y + fall * h;
    const size = 2 + (i % 4);
    ctx.globalAlpha = 0.35 + (i % 3) * 0.18;
    ctx.fillStyle = season.particle;
    if (season.particleKind === 'leaf' || season.particleKind === 'petal') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(drift * 0.5 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 1.5, size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(px, py, size * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

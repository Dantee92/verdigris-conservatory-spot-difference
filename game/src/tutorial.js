// tutorial.js — teaching the hunt in three glances: compare the plates,
// mark what the forger changed, and spend hints wisely. Also owns the
// rotating curator tips shown under the panels while hunting.

export const TUTORIAL_STEPS = [
  {
    title: '1 · Compare the plates',
    body: 'Left is the original glass plate. Right is the forgery. They should be twins — the forger made sure they are not.',
  },
  {
    title: '2 · Mark every forgery',
    body: 'Click or tap a difference on either panel. A gold ring seals it on both. The counter up top tells you how many remain.',
  },
  {
    title: '3 · Fourteen tricks, six modes',
    body: 'Things vanish, appear, repaint, resize, shift, tilt, pattern, double, glow, change number, swap, lose their shadow, hang upside-down, or ghost pale. Six modes: Expedition, Blitz, Zen, Mirror Daily, the 8-plate Marathon chain, and Relay, where the baton alternates panels every find.',
  },
];

export const CURATOR_TIPS = [
  'Curator tip: scan in bands — sky, middle, foreground — not at random.',
  'Curator tip: count repeating objects. The forger loves a quiet extra.',
  'Curator tip: check every painted number. One of them is lying.',
  'Curator tip: shadows fall the same way in an honest plate.',
  'Curator tip: hold Z (or the magnifier button) to lean closer to the glass.',
  'Curator tip: colours that sing too loudly were probably repainted.',
  'Curator tip: in Mirror Daily, left and right trade places. Slow down.',
  'Curator tip: a combo multiplies points — three finds in a row is ×3.',
  'Curator tip: Marathon legs bank +25s and a hint — spend time early, earn it back.',
  'Curator tip: in Relay, mark only the panel holding the baton. It passes every find.',
  'Curator tip: a Ghosted forgery fades pale inside a dashed halo. Look for the ring.',
  'Curator tip: an Upside-Down forgery hangs head-down. Gravity is your witness.',
];

/** The tip for a given plate and elapsed time, rotating every 14 seconds. */
export function currentTip(sceneId, seconds) {
  const index = (sceneId + Math.floor(seconds / 14)) % CURATOR_TIPS.length;
  return CURATOR_TIPS[index];
}

/** Draw the tutorial card over a dimmed stage. Buttons register in `buttons`. */
export function drawTutorial(ctx, buttons, hoverId, drawButton) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,28,22,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 290;
  const y = 118;
  const w = 700;
  const h = 470;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fillStyle = '#fdf6e0';
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#0e4f43';
  ctx.font = '900 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to hunt a forgery', 640, y + 58);
  let cy = y + 108;
  for (const step of TUTORIAL_STEPS) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0e4f43';
    ctx.font = '900 23px Georgia, serif';
    ctx.fillText(step.title, x + 48, cy);
    ctx.fillStyle = '#2c443c';
    ctx.font = '19px Georgia, serif';
    wrapText(ctx, step.body, x + 48, cy + 30, w - 96, 26);
    cy += 104;
  }
  drawButton(ctx, buttons, 'tutorial-close', 520, y + h - 72, 240, 50, 'Begin the hunt', { hoverId, fontSize: 20 });
  ctx.restore();
}

/** Simple word wrap for card body text. Returns the y after the text. */
export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineHeight;
}

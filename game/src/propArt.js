// propArt.js — drawing the countable objects of a plate. Eighteen motif
// painters, each a small flat-illustration glyph with an ink outline, so
// a repainted, tilted or doubled prop reads clearly at panel size while
// still belonging to the same illustrated world as its neighbours.

function ink(ctx, palette) {
  ctx.strokeStyle = palette[9];
  ctx.lineWidth = Math.max(1.4, ctx.__propSize * 0.045);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function circle(ctx, x, y, r, fill) {
  ellipse(ctx, x, y, r, r, fill);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(4, w * 0.18));
  ctx.fill();
  ctx.stroke();
}

const PAINTERS = {
  palm(ctx, s, prop, palette) {
    ctx.strokeStyle = palette[9];
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.55);
    ctx.quadraticCurveTo(s * 0.14, 0, s * 0.3, -s * 0.42);
    ctx.stroke();
    ctx.strokeStyle = prop.color;
    ctx.lineWidth = s * 0.11;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.95 + i * (Math.PI / 5.2);
      ctx.beginPath();
      ctx.moveTo(s * 0.3, -s * 0.42);
      ctx.quadraticCurveTo(
        s * 0.3 + Math.cos(a) * s * 0.42, -s * 0.42 + Math.sin(a) * s * 0.3 - s * 0.12,
        s * 0.3 + Math.cos(a) * s * 0.62, -s * 0.42 + Math.sin(a) * s * 0.42 + s * 0.14,
      );
      ctx.stroke();
    }
    circle(ctx, s * 0.24, -s * 0.34, s * 0.09, prop.color2);
    circle(ctx, s * 0.38, -s * 0.32, s * 0.08, prop.color2);
  },
  pine(ctx, s, prop, palette) {
    rect(ctx, -s * 0.06, s * 0.28, s * 0.12, s * 0.3, '#7a4a2a');
    tri(ctx, -s * 0.42, s * 0.34, s * 0.42, s * 0.34, 0, -s * 0.12, prop.color);
    tri(ctx, -s * 0.34, s * 0.05, s * 0.34, s * 0.05, 0, -s * 0.4, prop.color);
    tri(ctx, -s * 0.24, -s * 0.24, s * 0.24, -s * 0.24, 0, -s * 0.64, prop.color2);
    circle(ctx, 0, -s * 0.66, s * 0.07, palette[7]);
  },
  tree(ctx, s, prop) {
    rect(ctx, -s * 0.07, s * 0.1, s * 0.14, s * 0.48, '#7a4a2a');
    circle(ctx, -s * 0.26, -s * 0.18, s * 0.3, prop.color);
    circle(ctx, s * 0.26, -s * 0.18, s * 0.3, prop.color);
    circle(ctx, 0, -s * 0.42, s * 0.36, prop.color2);
    circle(ctx, -s * 0.14, -s * 0.3, s * 0.07, '#e4572e');
    circle(ctx, s * 0.18, -s * 0.44, s * 0.07, '#e4572e');
    circle(ctx, s * 0.05, -s * 0.14, s * 0.07, '#ffb703');
  },
  house(ctx, s, prop, palette) {
    rect(ctx, -s * 0.38, -s * 0.05, s * 0.76, s * 0.6, prop.color2);
    tri(ctx, -s * 0.5, -s * 0.02, s * 0.5, -s * 0.02, 0, -s * 0.52, prop.color);
    rect(ctx, -s * 0.1, s * 0.18, s * 0.2, s * 0.37, palette[9]);
    rect(ctx, -s * 0.3, s * 0.08, s * 0.17, s * 0.17, '#ffe9a8');
    rect(ctx, s * 0.14, s * 0.08, s * 0.17, s * 0.17, '#ffe9a8');
    rect(ctx, s * 0.24, -s * 0.44, s * 0.13, s * 0.26, prop.color);
  },
  tower(ctx, s, prop, palette) {
    rect(ctx, -s * 0.2, -s * 0.35, s * 0.4, s * 0.92, prop.color2);
    tri(ctx, -s * 0.32, -s * 0.33, s * 0.32, -s * 0.33, 0, -s * 0.72, prop.color);
    circle(ctx, 0, -s * 0.12, s * 0.13, '#fff6d8');
    ctx.strokeStyle = palette[9];
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.12);
    ctx.lineTo(0, -s * 0.22);
    ctx.moveTo(0, -s * 0.12);
    ctx.lineTo(s * 0.08, -s * 0.08);
    ctx.stroke();
    rect(ctx, -s * 0.09, s * 0.28, s * 0.18, s * 0.29, palette[9]);
    for (let i = 0; i < 3; i++) rect(ctx, -s * 0.2 + i * s * 0.15, s * 0.02, s * 0.09, s * 0.09, prop.color);
  },
  windmill(ctx, s, prop) {
    tri(ctx, -s * 0.26, s * 0.58, s * 0.26, s * 0.58, s * 0.1, -s * 0.3, prop.color2);
    tri(ctx, -s * 0.26, s * 0.58, -s * 0.1, -s * 0.3, s * 0.1, -s * 0.3, prop.color2);
    ctx.fillStyle = prop.color;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.5;
      tri(ctx, 0, -s * 0.34,
        Math.cos(a) * s * 0.52, -s * 0.34 + Math.sin(a) * s * 0.52,
        Math.cos(a + 0.42) * s * 0.3, -s * 0.34 + Math.sin(a + 0.42) * s * 0.3, prop.color);
    }
    circle(ctx, 0, -s * 0.34, s * 0.09, '#fff6d8');
  },
  lantern(ctx, s, prop, palette) {
    ctx.strokeStyle = palette[9];
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.68);
    ctx.lineTo(0, -s * 0.42);
    ctx.stroke();
    ellipse(ctx, 0, -s * 0.05, s * 0.34, s * 0.4, prop.color);
    ctx.strokeStyle = 'rgba(60,30,10,0.45)';
    ctx.lineWidth = s * 0.03;
    for (const t of [-0.18, 0, 0.18]) {
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.05, s * (0.34 - Math.abs(t)), s * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    rect(ctx, -s * 0.16, -s * 0.48, s * 0.32, s * 0.1, prop.color2);
    rect(ctx, -s * 0.16, s * 0.3, s * 0.32, s * 0.1, prop.color2);
    ctx.strokeStyle = prop.color2;
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.lineTo(0, s * 0.62);
    ctx.stroke();
  },
  lamp(ctx, s, prop, palette) {
    rect(ctx, -s * 0.045, -s * 0.2, s * 0.09, s * 0.78, palette[9]);
    circle(ctx, 0, -s * 0.36, s * 0.24, '#fff3b0');
    tri(ctx, -s * 0.3, -s * 0.48, s * 0.3, -s * 0.48, 0, -s * 0.72, prop.color);
    rect(ctx, -s * 0.18, s * 0.52, s * 0.36, s * 0.09, prop.color2);
  },
  sign(ctx, s, prop, palette) {
    rect(ctx, -s * 0.05, -s * 0.05, s * 0.1, s * 0.62, '#7a4a2a');
    rect(ctx, -s * 0.42, -s * 0.58, s * 0.84, s * 0.56, prop.color);
    const lightBoard = ['#ffffff', '#f4f1de', '#fdf6e0', '#ffe9a8', '#ffb703', '#ffd60a'].includes(prop.color);
    ctx.fillStyle = lightBoard ? palette[9] : '#fff6d8';
    ctx.font = `900 ${s * 0.44}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(prop.digit), 0, -s * 0.29);
    circle(ctx, -s * 0.32, -s * 0.48, s * 0.045, palette[9]);
    circle(ctx, s * 0.32, -s * 0.48, s * 0.045, palette[9]);
  },
  boat(ctx, s, prop, palette) {
    tri(ctx, 0, -s * 0.62, 0, s * 0.08, s * 0.44, s * 0.08, prop.color2);
    tri(ctx, -s * 0.05, -s * 0.48, -s * 0.05, s * 0.08, -s * 0.36, s * 0.08, '#fff6d8');
    ctx.strokeStyle = palette[9];
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.66);
    ctx.lineTo(0, s * 0.2);
    ctx.stroke();
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * 0.16);
    ctx.lineTo(s * 0.55, s * 0.16);
    ctx.lineTo(s * 0.36, s * 0.5);
    ctx.lineTo(-s * 0.36, s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    circle(ctx, -s * 0.2, s * 0.32, s * 0.07, '#fff6d8');
    circle(ctx, s * 0.05, s * 0.32, s * 0.07, '#fff6d8');
    circle(ctx, s * 0.28, s * 0.32, s * 0.07, '#fff6d8');
  },
  bird(ctx, s, prop, palette) {
    ellipse(ctx, 0, 0, s * 0.42, s * 0.27, prop.color);
    circle(ctx, s * 0.36, -s * 0.2, s * 0.2, prop.color2);
    tri(ctx, s * 0.52, -s * 0.22, s * 0.74, -s * 0.14, s * 0.52, -s * 0.08, '#ffb703');
    tri(ctx, -s * 0.38, -s * 0.05, -s * 0.68, -s * 0.3, -s * 0.6, s * 0.12, prop.color2);
    ellipse(ctx, -s * 0.05, -s * 0.02, s * 0.26, s * 0.15, prop.color2);
    circle(ctx, s * 0.42, -s * 0.25, s * 0.045, palette[9]);
  },
  butterfly(ctx, s, prop) {
    ellipse(ctx, -s * 0.3, -s * 0.2, s * 0.3, s * 0.22, prop.color);
    ellipse(ctx, s * 0.3, -s * 0.2, s * 0.3, s * 0.22, prop.color);
    ellipse(ctx, -s * 0.26, s * 0.18, s * 0.24, s * 0.18, prop.color2);
    ellipse(ctx, s * 0.26, s * 0.18, s * 0.24, s * 0.18, prop.color2);
    ellipse(ctx, 0, 0, s * 0.09, s * 0.36, '#33241c');
    circle(ctx, -s * 0.3, -s * 0.2, s * 0.08, '#fff6d8');
    circle(ctx, s * 0.3, -s * 0.2, s * 0.08, '#fff6d8');
  },
  balloon(ctx, s, prop, palette) {
    ellipse(ctx, 0, -s * 0.28, s * 0.4, s * 0.46, prop.color);
    ctx.strokeStyle = 'rgba(60,30,10,0.4)';
    ctx.lineWidth = s * 0.035;
    for (const t of [-0.2, 0, 0.2]) {
      ctx.beginPath();
      ctx.ellipse(t * s, -s * 0.28, s * (0.4 - Math.abs(t) * 0.8), s * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = palette[9];
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(-s * 0.14, s * 0.16);
    ctx.lineTo(-s * 0.12, s * 0.42);
    ctx.moveTo(s * 0.14, s * 0.16);
    ctx.lineTo(s * 0.12, s * 0.42);
    ctx.stroke();
    rect(ctx, -s * 0.16, s * 0.42, s * 0.32, s * 0.24, prop.color2);
  },
  flower(ctx, s, prop) {
    ctx.strokeStyle = '#2e7d4f';
    ctx.lineWidth = s * 0.08;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.55);
    ctx.quadraticCurveTo(s * 0.08, s * 0.1, 0, -s * 0.15);
    ctx.stroke();
    ellipse(ctx, -s * 0.18, s * 0.28, s * 0.2, s * 0.09, '#40916c');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.24, -s * 0.3 + Math.sin(a) * s * 0.24, s * 0.19, prop.color);
    }
    circle(ctx, 0, -s * 0.3, s * 0.17, prop.color2);
  },
  rock(ctx, s, prop) {
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.4);
    ctx.lineTo(-s * 0.34, -s * 0.18);
    ctx.lineTo(-s * 0.05, -s * 0.42);
    ctx.lineTo(s * 0.34, -s * 0.2);
    ctx.lineTo(s * 0.52, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    tri(ctx, -s * 0.05, -s * 0.42, s * 0.34, -s * 0.2, s * 0.05, s * 0.4, prop.color2);
  },
  mushroom(ctx, s, prop) {
    rect(ctx, -s * 0.13, -s * 0.05, s * 0.26, s * 0.5, '#fdf3d8');
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.02, s * 0.52, s * 0.4, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    circle(ctx, -s * 0.24, -s * 0.22, s * 0.09, '#ffffff');
    circle(ctx, s * 0.1, -s * 0.34, s * 0.11, '#ffffff');
    circle(ctx, s * 0.32, -s * 0.14, s * 0.07, '#ffffff');
  },
  cactus(ctx, s, prop) {
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.roundRect(-s * 0.16, -s * 0.6, s * 0.32, s * 1.15, s * 0.16);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-s * 0.48, -s * 0.32, s * 0.2, s * 0.5, s * 0.1);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(s * 0.28, -s * 0.44, s * 0.2, s * 0.56, s * 0.1);
    ctx.fill();
    ctx.stroke();
    circle(ctx, 0, -s * 0.66, s * 0.13, prop.color2);
  },
  shell(ctx, s, prop) {
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.08, s * 0.5, s * 0.42, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = prop.color2;
    ctx.lineWidth = s * 0.05;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.42);
      ctx.lineTo(i * s * 0.22, -s * 0.28 + Math.abs(i) * s * 0.06);
      ctx.stroke();
    }
    ellipse(ctx, 0, s * 0.42, s * 0.3, s * 0.12, prop.color2);
  },
  fish(ctx, s, prop, palette) {
    ellipse(ctx, 0, 0, s * 0.48, s * 0.27, prop.color);
    tri(ctx, -s * 0.42, 0, -s * 0.72, -s * 0.3, -s * 0.72, s * 0.3, prop.color2);
    tri(ctx, -s * 0.05, -s * 0.24, s * 0.18, -s * 0.48, s * 0.3, -s * 0.2, prop.color2);
    ctx.strokeStyle = prop.color2;
    ctx.lineWidth = s * 0.07;
    for (const t of [-0.12, 0.08]) {
      ctx.beginPath();
      ctx.arc(t * s, 0, s * 0.22, -1.1, 1.1);
      ctx.stroke();
    }
    circle(ctx, s * 0.3, -s * 0.06, s * 0.06, palette[9]);
  },
  frog(ctx, s, prop, palette) {
    ellipse(ctx, 0, s * 0.16, s * 0.44, s * 0.3, prop.color);
    circle(ctx, -s * 0.24, -s * 0.16, s * 0.16, prop.color);
    circle(ctx, s * 0.24, -s * 0.16, s * 0.16, prop.color);
    circle(ctx, -s * 0.24, -s * 0.18, s * 0.09, '#ffffff');
    circle(ctx, s * 0.24, -s * 0.18, s * 0.09, '#ffffff');
    circle(ctx, -s * 0.24, -s * 0.18, s * 0.045, palette[9]);
    circle(ctx, s * 0.24, -s * 0.18, s * 0.045, palette[9]);
    ctx.strokeStyle = palette[9];
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.arc(0, s * 0.12, s * 0.22, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ellipse(ctx, -s * 0.44, s * 0.42, s * 0.18, s * 0.09, prop.color2);
    ellipse(ctx, s * 0.44, s * 0.42, s * 0.18, s * 0.09, prop.color2);
  },
  cat(ctx, s, prop, palette) {
    ellipse(ctx, 0, s * 0.22, s * 0.34, s * 0.3, prop.color);
    circle(ctx, 0, -s * 0.24, s * 0.28, prop.color);
    tri(ctx, -s * 0.26, -s * 0.38, -s * 0.3, -s * 0.68, -s * 0.05, -s * 0.48, prop.color);
    tri(ctx, s * 0.26, -s * 0.38, s * 0.3, -s * 0.68, s * 0.05, -s * 0.48, prop.color);
    circle(ctx, -s * 0.11, -s * 0.26, s * 0.045, palette[9]);
    circle(ctx, s * 0.11, -s * 0.26, s * 0.045, palette[9]);
    ctx.strokeStyle = prop.color2;
    ctx.lineWidth = s * 0.1;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.42);
    ctx.quadraticCurveTo(s * 0.66, s * 0.3, s * 0.58, -s * 0.1);
    ctx.stroke();
    rect(ctx, -s * 0.18, -s * 0.02, s * 0.36, s * 0.09, prop.color2);
  },
  star(ctx, s, prop) {
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? s * 0.52 : s * 0.23;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    circle(ctx, 0, 0, s * 0.1, prop.color2);
  },
};

/** Every motif type the atlas can paint. */
export const MOTIF_TYPES = Object.keys(PAINTERS);

/**
 * Paint one prop centred at (cx, cy) with the given pixel size.
 * `variant` carries forgery styling: pattern dots/stripes, a glow halo,
 * or a cast shadow, applied by the renderer for the forged panel.
 */
export function drawProp(ctx, prop, cx, cy, sizePx, palette, variant = {}) {
  const painter = PAINTERS[prop.type] || PAINTERS.flower;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(prop.rot || 0);
  ctx.scale(prop.flip || 1, 1);
  ctx.__propSize = sizePx;
  ink(ctx, palette);

  if (variant.shadow) {
    ctx.fillStyle = variant.shadow;
    ctx.beginPath();
    ctx.ellipse(sizePx * 0.3, sizePx * 0.58, sizePx * 0.5, sizePx * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (variant.glow) {
    const g = ctx.createRadialGradient(0, 0, sizePx * 0.1, 0, 0, sizePx * 0.95);
    g.addColorStop(0, 'rgba(255,214,64,0.75)');
    g.addColorStop(1, 'rgba(255,214,64,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, sizePx * 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  if (variant.faded) {
    // Ghosted (v2): a pale halo and the prop at a third of its strength.
    ctx.save();
    ctx.strokeStyle = 'rgba(220,240,255,0.75)';
    ctx.lineWidth = Math.max(1.4, sizePx * 0.045);
    ctx.setLineDash([sizePx * 0.12, sizePx * 0.09]);
    ctx.beginPath();
    ctx.arc(0, 0, sizePx * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 0.3;
  }
  painter(ctx, sizePx, prop, palette);
  ctx.globalAlpha = 1;

  if (variant.pattern) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, sizePx * 0.5, 0, Math.PI * 2);
    ctx.clip();
    if (variant.pattern === 'dots') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(-sizePx * 0.35 + (i % 3) * sizePx * 0.35, -sizePx * 0.3 + Math.floor(i / 3) * sizePx * 0.3, sizePx * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = 'rgba(20,20,40,0.55)';
      ctx.lineWidth = sizePx * 0.12;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-sizePx * 0.6, i * sizePx * 0.28);
        ctx.lineTo(sizePx * 0.6, i * sizePx * 0.28 - sizePx * 0.2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

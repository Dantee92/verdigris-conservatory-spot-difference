// soundtrack.js — a generative glasshouse soundtrack: slow pentatonic
// plucks over a warm pad, re-seeded per plate so each wing of the atlas
// hums in its own key. Scheduled a bar ahead with lookahead timing;
// the M key and the settings toggle silence it instantly.

import { audioContext } from './audio.js';
import { makeRng } from './rng.js';

const SCALES = [
  [262, 294, 330, 392, 440, 523],
  [294, 330, 370, 440, 494, 587],
  [233, 262, 311, 349, 466, 523],
  [220, 262, 294, 330, 440, 523],
];

let playing = false;
let timer = null;
let step = 0;
let scale = SCALES[0];
let rng = makeRng('soundtrack');
let masterGain = null;

function pluck(ctx, freq, when, gain) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + 1.6);
  osc.connect(amp).connect(masterGain);
  osc.start(when);
  osc.stop(when + 1.7);
}

function pad(ctx, freq, when) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq / 2;
  amp.gain.setValueAtTime(0, when);
  amp.gain.linearRampToValueAtTime(0.035, when + 1.2);
  amp.gain.linearRampToValueAtTime(0, when + 4.2);
  osc.connect(amp).connect(masterGain);
  osc.start(when);
  osc.stop(when + 4.3);
}

function scheduleBar() {
  const ctx = audioContext();
  if (!ctx || !playing) return;
  const barStart = ctx.currentTime + 0.08;
  if (step % 4 === 0) pad(ctx, scale[0], barStart);
  for (let i = 0; i < 4; i++) {
    if (rng() < 0.72) {
      const note = scale[Math.floor(rng() * scale.length)];
      pluck(ctx, note, barStart + i * 0.52, 0.05 + rng() * 0.035);
    }
    if (rng() < 0.22) {
      const note = scale[Math.floor(rng() * scale.length)] * 2;
      pluck(ctx, note, barStart + i * 0.52 + 0.26, 0.025);
    }
  }
  step += 1;
}

/** Start (or re-key) the soundtrack for a plate. Safe to call repeatedly. */
export function startSoundtrack(sceneId) {
  const ctx = audioContext();
  if (!ctx) return;
  scale = SCALES[(sceneId - 1) % SCALES.length];
  rng = makeRng(`soundtrack-${sceneId}`);
  if (!masterGain) {
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.9;
    masterGain.connect(ctx.destination);
  }
  if (playing) return;
  playing = true;
  scheduleBar();
  timer = window.setInterval(scheduleBar, 2080);
}

/** Silence the soundtrack and cancel its scheduler. */
export function stopSoundtrack() {
  playing = false;
  if (timer) window.clearInterval(timer);
  timer = null;
}

export function soundtrackPlaying() {
  return playing;
}

// audio.js — small synthesized sounds for the hunt: a glass chime when a
// forgery is found, a dull tap for a miss, a shimmer for a hint, and a
// little arpeggio when a plate is cleared. No audio files; every sound
// is an oscillator shaped by an envelope, created on first user gesture.

let context = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = !!value;
}

export function soundEnabled() {
  return enabled;
}

/** The shared AudioContext, created lazily inside a user gesture. */
export function audioContext() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, duration, type = 'sine', gain = 0.16, glideTo = null) {
  const ctx = audioContext();
  if (!ctx || !enabled) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

/** A found forgery: two glass notes, higher as the combo climbs. */
export function playFind(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.28, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.14);
  tone(base * 2, 0.13, 0.3, 'triangle', 0.07);
}

/** A miss: one low, soft tap. */
export function playMiss() {
  tone(180, 0, 0.18, 'triangle', 0.12, 130);
}

/** A hint: a rising shimmer that points without telling. */
export function playHint() {
  tone(880, 0, 0.4, 'sine', 0.08, 1560);
  tone(1320, 0.1, 0.4, 'sine', 0.05, 1980);
}

/** UI click. */
export function playClick() {
  tone(520, 0, 0.09, 'triangle', 0.08);
}

/** Plate cleared: a five-note conservatory arpeggio. */
export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((freq, i) => tone(freq, i * 0.11, 0.5, 'sine', 0.15));
  tone(262, 0, 0.9, 'triangle', 0.08);
}

/** Blitz clock running out: two warning ticks. */
export function playTick() {
  tone(1180, 0, 0.06, 'square', 0.04);
}

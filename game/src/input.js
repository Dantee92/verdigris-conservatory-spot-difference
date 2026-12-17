// input.js — hands on the glass: pointer (mouse and touch unified),
// keyboard reticle, and the mapping from a stage point to a panel and
// panel-normalised coordinates that the forgery registry understands.

import { PANEL_LEFT, PANEL_RIGHT, pointerToStage, inside } from './layout.js';

/** Which panel a stage point is on, with normalised coordinates, or null. */
export function panelAt(point) {
  if (inside(point, PANEL_LEFT)) {
    return {
      panel: 0,
      nx: (point.x - PANEL_LEFT.x) / PANEL_LEFT.w,
      ny: (point.y - PANEL_LEFT.y) / PANEL_LEFT.h,
    };
  }
  if (inside(point, PANEL_RIGHT)) {
    return {
      panel: 1,
      nx: (point.x - PANEL_RIGHT.x) / PANEL_RIGHT.w,
      ny: (point.y - PANEL_RIGHT.y) / PANEL_RIGHT.h,
    };
  }
  return null;
}

/** Stage point of a forgery on a given panel (mirror-aware). */
export function forgeryStagePoint(forgery, panel, mirror) {
  const rect = panel === 0 ? PANEL_LEFT : PANEL_RIGHT;
  const fx = panel === 1 && mirror ? 1 - forgery.x : forgery.x;
  return { x: rect.x + fx * rect.w, y: rect.y + forgery.y * rect.h };
}

/**
 * Wire pointer and keyboard events to the game's handlers:
 * handlers.press(point), handlers.move(point), handlers.key(event).
 * `viewRef.current` always holds the latest stage transform.
 */
export function attachInput(canvas, viewRef, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    canvas.setPointerCapture?.(event.pointerId);
    handlers.press(pointerToStage(event, viewRef.current));
  });
  canvas.addEventListener('pointermove', (event) => {
    handlers.move(pointerToStage(event, viewRef.current));
  });
  canvas.addEventListener('pointerup', (event) => {
    handlers.release?.(pointerToStage(event, viewRef.current));
  });
  window.addEventListener('keydown', (event) => {
    handlers.key(event);
  });
}

/** The Weekly Expeditions panel key: Q opens and closes the noticeboard. */
export function isExpeditionKey(key) {
  return key === 'q' || key === 'Q';
}

/** Move the keyboard reticle; returns true when the key was consumed. */
export function moveReticle(game, key) {
  const step = 0.035;
  const r = game.reticle;
  switch (key) {
    case 'ArrowLeft': r.x = Math.max(0.02, r.x - step); break;
    case 'ArrowRight': r.x = Math.min(0.98, r.x + step); break;
    case 'ArrowUp': r.y = Math.max(0.02, r.y - step); break;
    case 'ArrowDown': r.y = Math.min(0.98, r.y + step); break;
    case 'Tab': r.panel = r.panel === 0 ? 1 : 0; break;
    default: return false;
  }
  r.visible = true;
  return true;
}

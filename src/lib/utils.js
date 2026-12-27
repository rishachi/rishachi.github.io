import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const FPS = 24;
export const FRAME_SEC = 1 / FPS;
export const STAGE_KEYS = ['lo', 'genga', 'paint', 'comp'];
export const VALID_FILTERS = ['all', 'layout', 'genga', 'douga-paint'];

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function formatXSheet(sec, durationSec) {
  const safeCur = Math.max(0, Number(sec) || 0);
  const safeDur = Math.max(FRAME_SEC, Number(durationSec) || 1);
  const totalFrames = Math.max(1, Math.round(safeDur * FPS));
  const frameIdx = Math.min(totalFrames - 1, Math.floor(safeCur * FPS + 0.0005));
  const currentFrame = frameIdx + 1;
  const wholeSec = Math.floor(frameIdx / FPS);
  const koma = (frameIdx % FPS) + 1;
  return {
    xsheet: `${String(wholeSec).padStart(2, '0')} + ${String(koma).padStart(2, '0')}k`,
    frameText: `F ${String(currentFrame).padStart(3, '0')} / ${String(totalFrames).padStart(3, '0')} (24fps)`,
    currentFrame,
    totalFrames,
  };
}

export function createSpring(initial, { stiffness = 300, damping = 26, precision = 0.05, onUpdate } = {}) {
  let value = initial;
  let target = initial;
  let velocity = 0;
  let rafId = 0;
  let lastTs = 0;

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
  };

  const step = (ts) => {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
    lastTs = ts;
    const force = -stiffness * (value - target);
    const damper = -damping * velocity;
    velocity += (force + damper) * dt;
    value += velocity * dt;

    if (Math.abs(target - value) < precision && Math.abs(velocity) < precision) {
      value = target;
      velocity = 0;
      stop();
      onUpdate?.(value);
      return;
    }
    onUpdate?.(value);
    rafId = requestAnimationFrame(step);
  };

  return {
    get: () => value,
    stop,
    set(nextTarget, immediate = false) {
      target = nextTarget;
      if (immediate || prefersReducedMotion()) {
        stop();
        value = nextTarget;
        velocity = 0;
        onUpdate?.(value);
        return;
      }
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(step);
      }
    },
  };
}

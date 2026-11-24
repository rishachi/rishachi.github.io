export const FPS = 24;
export const FRAME_DURATION = 1 / FPS;

/**
 * Formats a 1-based frame index into Japanese Anime X-Sheet notation (SS+KK).
 * Convention: 24 frames = 1 second ("01+00"), frames 1..23 = "00+01".."00+23".
 */
export function formatXSheet(frameOneBased: number): string {
  const safe = Math.max(1, Math.round(frameOneBased));
  const seconds = Math.floor(safe / FPS);
  const koma = safe % FPS;
  return `${String(seconds).padStart(2, '0')}+${String(koma).padStart(2, '0')}`;
}

/**
 * Zero-pads a frame count to fixed digits for telemetry HUD readouts.
 */
export function padFrame(frameNumber: number, digits = 3): string {
  return String(Math.max(0, Math.round(frameNumber))).padStart(digits, '0');
}

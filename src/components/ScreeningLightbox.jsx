import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './ui/Dialog';
import { FPS, FRAME_SEC, cn, formatXSheet, prefersReducedMotion } from '../lib/utils';
import {
  IconArrowLeft,
  IconArrowRight,
  IconGrid,
  IconPause,
  IconPlay,
  IconStepBack,
  IconStepForward,
} from './ui/Icons';

export default function ScreeningLightbox({ t, localized, list, index, onClose, onNavigate }) {
  const open = index >= 0 && list.length > 0;
  const item = open ? list[((index % list.length) + list.length) % list.length] : null;

  const videoRef = useRef(null);
  const rafRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [showGrid, setShowGrid] = useState(false);
  const [readout, setReadout] = useState({ xsheet: '00 + 01k', frameText: 'F 001 / 024 (24fps)' });

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const updateReadout = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const dur = v.duration && Number.isFinite(v.duration) ? v.duration : 1;
    setReadout(formatXSheet(v.currentTime || 0, dur));
  }, []);

  const syncPlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const isPlaying = !v.paused && !v.ended;
    setPlaying(isPlaying);
    if (isPlaying && !rafRef.current) {
      const tick = () => {
        updateReadout();
        if (videoRef.current && !videoRef.current.paused && !videoRef.current.ended) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = 0;
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    } else if (!isPlaying) {
      stopLoop();
    }
  }, [stopLoop, updateReadout]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) v.play().catch(() => {});
    else v.pause();
    syncPlay();
  }, [syncPlay]);

  const stepFrame = useCallback((delta) => {
    const v = videoRef.current;
    if (!v) return;
    if (!v.paused) {
      v.pause();
      syncPlay();
    }
    const dur = v.duration && Number.isFinite(v.duration) ? v.duration : 1;
    const totalFrames = Math.max(1, Math.round(dur * FPS));
    const curIdx = Math.round((v.currentTime || 0) * FPS);
    const nextIdx = (((curIdx + delta) % totalFrames) + totalFrames) % totalFrames;
    v.currentTime = Math.min(dur - 0.001, nextIdx * FRAME_SEC + 0.0005);
    updateReadout();
  }, [syncPlay, updateReadout]);

  useEffect(() => {
    setSpeed(1.0);
    setPlaying(false);
    setShowGrid(false);
    stopLoop();
  }, [index, stopLoop]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') onNavigate(index - 1);
      else if (e.key === 'ArrowRight') onNavigate(index + 1);
      else if (e.key === ',' || e.key === '<') { e.preventDefault(); stepFrame(-1); }
      else if (e.key === '.' || e.key === '>') { e.preventDefault(); stepFrame(1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, onNavigate, stepFrame]);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent data-lightbox aria-describedby="lb-desc">
        {item && (
          <>
            <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] bg-[var(--bg)] px-4 py-3">
              <DialogTitle className="font-display m-0 truncate text-[1.08rem] font-extrabold tracking-tight">
                {localized(item.title)}
              </DialogTitle>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  data-lb-prev
                  aria-label="Previous work"
                  onClick={() => onNavigate(index - 1)}
                  className="brutal-btn min-h-[32px] px-2.5 text-[0.76rem]"
                >
                  <IconArrowLeft size={13} />
                  <span className="hidden sm:inline">{t('lb.prev')}</span>
                </button>
                <button
                  type="button"
                  data-lb-next
                  aria-label="Next work"
                  onClick={() => onNavigate(index + 1)}
                  className="brutal-btn min-h-[32px] px-2.5 text-[0.76rem]"
                >
                  <span className="hidden sm:inline">{t('lb.next')}</span>
                  <IconArrowRight size={13} />
                </button>
                <DialogClose asChild>
                  <button
                    type="button"
                    data-lb-close
                    className="brutal-btn brutal-btn--signal min-h-[32px] px-3 text-[0.76rem]"
                  >
                    {t('lb.close')}
                  </button>
                </DialogClose>
              </div>
            </div>

            <div className="flex flex-col overflow-y-auto">
              <div className="relative grid min-h-[220px] max-h-[58dvh] place-items-center overflow-hidden bg-[#06070b]">
                {item.type === 'video' ? (
                  <video
                    ref={videoRef}
                    key={item.src}
                    src={item.src}
                    poster={item.poster || item.thumb}
                    controls
                    playsInline
                    loop
                    autoPlay={!prefersReducedMotion()}
                    preload="metadata"
                    onLoadedMetadata={() => {
                      if (videoRef.current) videoRef.current.playbackRate = speed;
                      updateReadout();
                    }}
                    onTimeUpdate={updateReadout}
                    onSeeked={updateReadout}
                    onPlay={syncPlay}
                    onPause={syncPlay}
                    onEnded={syncPlay}
                    className="max-h-[58dvh] w-auto max-w-full object-contain"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={localized(item.title)}
                    decoding="async"
                    className="max-h-[58dvh] w-auto max-w-full object-contain"
                  />
                )}

                {item.type === 'video' && showGrid && (
                  <svg
                    viewBox="0 0 1000 562"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
                  >
                    <rect x="50" y="28" width="900" height="506" fill="none" stroke="var(--guide-action)" strokeWidth="1.2" opacity="0.82" />
                    <rect x="100" y="56" width="800" height="450" fill="none" stroke="var(--guide-title)" strokeWidth="1" strokeDasharray="6 6" opacity="0.72" />
                    <line x1="472" y1="281" x2="528" y2="281" stroke="var(--guide-action)" strokeWidth="1.3" opacity="0.95" />
                    <line x1="500" y1="253" x2="500" y2="309" stroke="var(--guide-action)" strokeWidth="1.3" opacity="0.95" />
                  </svg>
                )}
              </div>

              {item.type === 'video' && (
                <div data-lb-transport className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--line)] bg-[var(--bg-elevated)] px-4 py-2.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      data-lb-frame-prev
                      aria-label="Previous frame (1/24s)"
                      onClick={() => stepFrame(-1)}
                      className="brutal-btn min-h-[32px] px-2.5 text-[0.76rem]"
                    >
                      <IconStepBack size={13} />
                      <span className="hidden sm:inline">{t('player.prevFrame')}</span>
                    </button>
                    <button
                      type="button"
                      data-lb-play
                      aria-pressed={playing}
                      aria-label={playing ? t('player.pause') : t('player.play')}
                      onClick={togglePlay}
                      className="brutal-btn brutal-btn--ink min-h-[32px] min-w-[40px] px-2.5 text-[0.76rem]"
                    >
                      {playing ? <IconPause size={13} /> : <IconPlay size={13} />}
                    </button>
                    <button
                      type="button"
                      data-lb-frame-next
                      aria-label="Next frame (1/24s)"
                      onClick={() => stepFrame(1)}
                      className="brutal-btn min-h-[32px] px-2.5 text-[0.76rem]"
                    >
                      <span className="hidden sm:inline">{t('player.nextFrame')}</span>
                      <IconStepForward size={13} />
                    </button>
                  </div>

                  <div className="font-mono-num flex flex-1 items-center justify-center gap-4 text-[0.74rem] text-[var(--ink-muted)]">
                    <span data-lb-xsheet className="font-bold text-[var(--blue)]">{readout.xsheet}</span>
                    <span>{readout.frameText}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-pressed={showGrid}
                      onClick={() => setShowGrid((v) => !v)}
                      className={cn(
                        'brutal-btn font-mono-num min-h-[32px] px-2.5 text-[0.72rem]',
                        showGrid && 'border-[var(--signal)] bg-[var(--signal)] text-[var(--signal-ink)]'
                      )}
                    >
                      <IconGrid size={12} />
                      {t('player.gridToggle')}
                    </button>
                    <button
                      type="button"
                      data-lb-speed
                      aria-pressed={speed < 0.9}
                      onClick={() => {
                        const next = speed < 0.9 ? 1.0 : 0.5;
                        setSpeed(next);
                        if (videoRef.current) videoRef.current.playbackRate = next;
                      }}
                      className={cn(
                        'brutal-btn font-mono-num min-h-[32px] px-2.5 text-[0.76rem]',
                        speed < 0.9 && 'border-[var(--blue)] bg-[var(--blue-soft)] text-[var(--blue-ink)]'
                      )}
                    >
                      {speed < 0.9 ? '0.5x' : '1.0x'}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid gap-4 bg-[var(--bg)] p-4 sm:px-5 sm:py-4">
                <DialogDescription id="lb-desc" className="m-0 max-w-[80ch] text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">
                  {localized(item.summary)}
                </DialogDescription>
                <dl className="m-0 grid grid-cols-1 gap-4 border-t border-[var(--line)] pt-3.5 sm:grid-cols-3">
                  <div>
                    <dt className="mb-1 text-[0.72rem] font-medium text-[var(--ink-muted)]">{t('lb.roleLabel')}</dt>
                    <dd className="m-0 text-[0.86rem] font-bold">{localized(item.role) || '—'}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-[0.72rem] font-medium text-[var(--ink-muted)]">{t('lb.toolsLabel')}</dt>
                    <dd className="m-0 text-[0.86rem] font-bold">{item.tools || '—'}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-[0.72rem] font-medium text-[var(--ink-muted)]">{t('lb.specLabel')}</dt>
                    <dd className="m-0 text-[0.86rem] font-bold">{localized(item.spec) || item.year || '—'}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

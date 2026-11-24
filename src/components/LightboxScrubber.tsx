import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import {
  DOUGA_FRAMES,
  DOUGA_KEYFRAMES,
  PipelineStageKey,
  SHARED_PIPELINE_PLATES,
} from '../data/cuts';
import { Lang, UI_COPY } from '../data/i18n';
import { Observer } from '../lib/gsap';
import { formatXSheet, FRAME_DURATION } from '../lib/timecode';
import type { KomaCadence } from './PegBarHUD';

interface LightboxScrubberProps {
  cadence: KomaCadence;
  modalOpen: boolean;
  lang: Lang;
}

const STAGE_ORDER: PipelineStageKey[] = ['layout', 'genga', 'douga', 'shiage', 'satsuei'];

export function LightboxScrubber({ cadence, modalOpen, lang }: LightboxScrubberProps) {
  const [activeStage, setActiveStage] = useState<PipelineStageKey>('douga');
  const [frameIndex, setFrameIndex] = useState<number>(0); // 0..25 (26 drawings)
  const [onionEnabled, setOnionEnabled] = useState<boolean>(true);
  const [onionOpacity, setOnionOpacity] = useState<number>(0.68);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const stageViewportRef = useRef<HTMLDivElement>(null);
  const dragAccumRef = useRef<number>(0);
  const copy = UI_COPY[lang].scrubber;

  const totalFrames = DOUGA_FRAMES.length;
  const currentFrameOneBased = frameIndex + 1;
  const prevIndex = (frameIndex - 1 + totalFrames) % totalFrames;
  const nextIndex = (frameIndex + 1) % totalFrames;

  const stepFrame = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      setActiveStage((stage) => (stage === 'douga' ? stage : 'douga'));
      setFrameIndex((prev) => (prev + delta + totalFrames * 4) % totalFrames);
    },
    [totalFrames],
  );

  // Preload all 26 Douga frames so horizontal scrubbing has zero flicker
  useEffect(() => {
    const imgs = DOUGA_FRAMES.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    return () => {
      imgs.length = 0;
    };
  }, []);

  // Cadence-aware playback loop on a 24fps master tick
  useEffect(() => {
    if (!isPlaying) return;
    let tickCount = 0;
    const intervalMs = Math.round(FRAME_DURATION * 1000);

    const timer = window.setInterval(() => {
      tickCount += 1;
      if (tickCount % cadence === 0) {
        setFrameIndex((prev) => (prev + cadence) % totalFrames);
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, cadence, totalFrames]);

  // GSAP Observer horizontal drag scrubbing (never blocks vertical Lenis scroll)
  useEffect(() => {
    const el = stageViewportRef.current;
    if (!el) return;

    const obs = Observer.create({
      target: el,
      type: 'pointer,touch',
      lockAxis: true,
      dragMinimum: 6,
      preventDefault: false,
      onPress: () => {
        dragAccumRef.current = 0;
      },
      onChangeX: (self) => {
        dragAccumRef.current += self.deltaX;
        const stepPx = 18;
        if (Math.abs(dragAccumRef.current) >= stepPx) {
          const steps = Math.trunc(dragAccumRef.current / stepPx);
          dragAccumRef.current -= steps * stepPx;
          if (steps !== 0) {
            stepFrame(steps);
          }
        }
      },
    });

    return () => {
      obs.kill();
    };
  }, [stepFrame]);

  // Horizontal trackpad wheel / Shift+Wheel scrubbing
  useEffect(() => {
    const el = stageViewportRef.current;
    if (!el) return;

    let wheelAccum = 0;
    const onWheel = (e: WheelEvent) => {
      const isHorizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!isHorizontalIntent) return;
      e.preventDefault();
      const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
      wheelAccum += delta;
      if (Math.abs(wheelAccum) >= 24) {
        const steps = Math.trunc(wheelAccum / 24);
        wheelAccum -= steps * 24;
        if (steps !== 0) stepFrame(steps);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [stepFrame]);

  // Clip Studio Paint Keyboard Shortcuts: , / . / Left / Right / O
  useEffect(() => {
    if (modalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }

      if (e.key === ',' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepFrame(-1);
      } else if (e.key === '.' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepFrame(1);
      } else if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        setOnionEnabled((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, stepFrame]);

  const activeStageMeta = SHARED_PIPELINE_PLATES[activeStage];
  const isDougaMode = activeStage === 'douga';
  const stageIdx = STAGE_ORDER.indexOf(activeStage);
  const prevStageMeta =
    stageIdx > 0 ? SHARED_PIPELINE_PLATES[STAGE_ORDER[stageIdx - 1]] : null;
  const nextStageMeta =
    stageIdx < STAGE_ORDER.length - 1
      ? SHARED_PIPELINE_PLATES[STAGE_ORDER[stageIdx + 1]]
      : null;

  return (
    <section
      id="scrubber"
      data-stage-label="01 BÀN SÁNG // FRAME SCRUBBER"
      className="relative border-b border-[var(--border-grid)] bg-[var(--bg-canvas)]"
    >
      <svg
        width="0"
        height="0"
        className="absolute pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <filter id="onion-prev-red" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="
                0 0 0 0 0.863
                0 0 0 0 0.149
                0 0 0 0 0.149
                -0.34 -0.34 -0.34 0 0.94
              "
            />
          </filter>
          <filter id="onion-next-blue" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="
                0 0 0 0 0.118
                0 0 0 0 0.251
                0 0 0 0 0.686
                -0.34 -0.34 -0.34 0 0.94
              "
            />
          </filter>
        </defs>
      </svg>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[var(--border-grid)] items-end">
          <div className="lg:col-span-7">
            <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)] font-bold mb-2">
              {copy.kicker}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink-primary)]">
              {copy.title}
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:items-end gap-2 font-mono-tech text-xs text-[var(--ink-secondary)]">
            <p className="sm:text-right leading-relaxed max-w-md">
              {copy.hintPrefix}{' '}
              <kbd className="px-1.5 py-0.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-bold">
                ,
              </kbd>{' '}
              /{' '}
              <kbd className="px-1.5 py-0.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-bold">
                .
              </kbd>{' '}
              &amp;{' '}
              <kbd className="px-1.5 py-0.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-bold">
                O
              </kbd>{' '}
              {copy.hintSuffix}
            </p>
          </div>
        </div>

        {/* Desk Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
          {/* Left Panel */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[var(--border-grid)] p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-grid)] font-mono-tech text-[11px] uppercase tracking-wider mb-4">
                <span className="flex items-center gap-2 font-bold">
                  <Layers className="w-3.5 h-3.5 text-[var(--accent-kagen)]" />
                  {copy.stackLabel}
                </span>
                <span className="text-[var(--ink-muted)]">{copy.stackCount}</span>
              </div>

              <div className="grid grid-cols-1 gap-2" role="tablist" aria-label="Pipeline Layer">
                {STAGE_ORDER.map((stageKey) => {
                  const plate = SHARED_PIPELINE_PLATES[stageKey];
                  const active = activeStage === stageKey;
                  return (
                    <button
                      key={stageKey}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-stage-btn={stageKey}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveStage(stageKey);
                      }}
                      className={`w-full px-3.5 py-2.5 border text-left font-mono-tech text-xs transition-colors flex items-center justify-between ${
                        active
                          ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-[var(--ink-primary)] font-bold'
                          : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-[var(--border-grid)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span>
                        <span className="opacity-65 mr-2">{plate.code}</span>
                        <span>{plate.label[lang]}</span>
                      </span>
                      <span lang="ja" className="text-[11px] opacity-80">
                        {plate.labelJp}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Onion Skin Controls */}
              <div className="mt-6 p-4 border border-[var(--border-grid)] bg-[var(--bg-canvas)] space-y-3">
                <div className="flex items-center justify-between font-mono-tech text-xs">
                  <span className="font-bold flex items-center gap-2">
                    {onionEnabled ? (
                      <Eye className="w-4 h-4 text-[var(--accent-highlight)]" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-[var(--ink-muted)]" />
                    )}
                    <span>{copy.onionTitle}</span>
                  </span>
                  <button
                    type="button"
                    data-onion-toggle
                    onClick={() => setOnionEnabled((v) => !v)}
                    aria-pressed={onionEnabled}
                    className={`px-2.5 py-1 border text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      onionEnabled
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : 'bg-transparent text-[var(--ink-muted)] border-[var(--border-strong)]'
                    }`}
                  >
                    {onionEnabled ? copy.onionActive : copy.onionOff}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono-tech text-[10px] uppercase">
                  <div className="flex items-center gap-1.5 text-[#DC2626] font-bold">
                    <span className="w-2.5 h-2.5 bg-[#DC2626] inline-block" />
                    <span>PREV F-{String(prevIndex + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 text-[#1E40AF] font-bold">
                    <span className="w-2.5 h-2.5 bg-[#1E40AF] inline-block" />
                    <span>NEXT F-{String(nextIndex + 1).padStart(2, '0')}</span>
                  </div>
                </div>

                <label className="block font-mono-tech text-[10px] uppercase text-[var(--ink-muted)]">
                  <span>
                    {copy.ghostDensity}: {Math.round(onionOpacity * 100)}%
                  </span>
                  <input
                    type="range"
                    min="0.2"
                    max="0.95"
                    step="0.05"
                    value={onionOpacity}
                    onChange={(e) => setOnionOpacity(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#1E40AF]"
                    aria-label={copy.ghostDensity}
                  />
                </label>
              </div>
            </div>

            {/* Active Stage Technical Production Note */}
            <div className="p-4 border border-[var(--border-grid)] bg-[var(--bg-surface)] font-mono-tech">
              <div className="text-[10px] uppercase tracking-widest text-[var(--accent-kagen)] font-bold mb-1">
                {copy.stageNotePrefix} // {activeStageMeta.code}
              </div>
              <p className="text-xs leading-relaxed text-[var(--ink-primary)]">
                {activeStageMeta.technicalNote[lang]}
              </p>
            </div>
          </div>

          {/* Right Panel: Physical Lightbox Surface */}
          <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[11px] uppercase">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-bold">
                  {isDougaMode ? `FRAME ${String(currentFrameOneBased).padStart(2, '0')} / ${totalFrames}` : activeStageMeta.code}
                </span>
                <span className="font-bold text-[var(--accent-highlight)]" data-scrubber-xsheet>
                  {isDougaMode ? `${formatXSheet(currentFrameOneBased)}k` : activeStageMeta.labelJp}
                </span>
                {isDougaMode &&
                  (DOUGA_KEYFRAMES as readonly number[]).includes(currentFrameOneBased) && (
                    <span className="px-1.5 py-0.5 border border-[#DC2626] text-[#DC2626] text-[10px] font-bold">
                      {copy.keyframeBadge}
                    </span>
                  )}
              </div>

              <span className="text-[var(--ink-muted)] text-[10px]">
                {isDougaMode ? copy.dragHintDouga : copy.dragHintStage}
              </span>
            </div>

            <div
              ref={stageViewportRef}
              data-cursor="scrub"
              className="ban-sang-surface relative aspect-[1280/905] w-full border border-[var(--border-strong)] overflow-hidden select-none touch-pan-y"
            >
              <div className="pointer-events-none absolute top-2 inset-x-0 z-30 flex justify-center gap-16 opacity-60">
                <span className="w-5 h-2 rounded-full border border-black/45 bg-black/5" />
                <span className="w-2.5 h-2.5 rounded-full border border-black/55 bg-[#DC2626]/20" />
                <span className="w-5 h-2 rounded-full border border-black/45 bg-black/5" />
              </div>

              {isDougaMode ? (
                <>
                  {onionEnabled && (
                    <img
                      src={DOUGA_FRAMES[prevIndex]}
                      alt=""
                      aria-hidden="true"
                      style={{
                        filter: 'url(#onion-prev-red)',
                        opacity: onionOpacity * 0.85,
                      }}
                      className="pointer-events-none absolute inset-0 w-full h-full object-contain z-10 -translate-x-[1px]"
                    />
                  )}

                  <img
                    src={DOUGA_FRAMES[frameIndex]}
                    alt={`Douga sheet F${String(currentFrameOneBased).padStart(2, '0')} clean-up drawing`}
                    className="pointer-events-none relative z-20 w-full h-full object-contain mix-blend-multiply"
                  />

                  {onionEnabled && (
                    <img
                      src={DOUGA_FRAMES[nextIndex]}
                      alt=""
                      aria-hidden="true"
                      style={{
                        filter: 'url(#onion-next-blue)',
                        opacity: onionOpacity * 0.78,
                      }}
                      className="pointer-events-none absolute inset-0 w-full h-full object-contain z-30 translate-x-[1px]"
                    />
                  )}
                </>
              ) : (
                <>
                  {onionEnabled && prevStageMeta && (
                    <img
                      src={prevStageMeta.image}
                      alt=""
                      aria-hidden="true"
                      style={{
                        filter: prevStageMeta.stage === 'layout' || prevStageMeta.stage === 'genga' || prevStageMeta.stage === 'douga' ? 'url(#onion-prev-red)' : undefined,
                        opacity: onionOpacity * 0.45,
                      }}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover z-10"
                    />
                  )}

                  <img
                    src={activeStageMeta.image}
                    alt={`${activeStageMeta.label[lang]} pipeline stage plate`}
                    className="pointer-events-none relative z-20 w-full h-full object-cover"
                  />

                  {onionEnabled && nextStageMeta && (
                    <img
                      src={nextStageMeta.image}
                      alt=""
                      aria-hidden="true"
                      style={{
                        filter: nextStageMeta.stage === 'douga' ? 'url(#onion-next-blue)' : undefined,
                        opacity: onionOpacity * 0.35,
                      }}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover z-20 mix-blend-multiply"
                    />
                  )}

                  {activeStage === 'layout' && (
                    <svg
                      viewBox="0 0 1600 1000"
                      className="pointer-events-none absolute inset-0 z-30 w-full h-full"
                      aria-hidden="true"
                    >
                      <rect x="64" y="40" width="1472" height="920" fill="none" stroke="#1E40AF" strokeWidth="2" strokeDasharray="10 6" />
                      <rect x="128" y="80" width="1344" height="840" fill="none" stroke="#1E40AF" strokeWidth="1" opacity="0.65" />
                      <line x1="800" y1="0" x2="800" y2="1000" stroke="#1E40AF" strokeWidth="1" opacity="0.4" />
                      <line x1="0" y1="500" x2="1600" y2="500" stroke="#1E40AF" strokeWidth="1" opacity="0.4" />
                      <text x="82" y="72" fill="#1E40AF" fontSize="22" fontFamily="monospace" fontWeight="700">
                        100-FRAME STD LO · 35MM CAMERA FIELD
                      </text>
                    </svg>
                  )}
                </>
              )}

              <div className="pointer-events-none absolute bottom-3 left-3 z-30 px-2 py-1 bg-[#111113]/85 text-[#F4F2EC] font-mono-tech text-[10px] tracking-widest border border-white/20">
                {isDougaMode ? `TAP SHEET #${String(currentFrameOneBased).padStart(2, '0')}` : activeStageMeta.label[lang]}
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono-tech text-xs">
                  <button
                    type="button"
                    data-scrubber-prev
                    onClick={() => stepFrame(-1)}
                    className="inline-flex items-center gap-1 px-3 py-2 border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent-kagen)] text-[var(--ink-primary)] font-bold"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{copy.prevBtn}</span>
                  </button>

                  <button
                    type="button"
                    data-scrubber-play
                    onClick={() => {
                      setActiveStage('douga');
                      setIsPlaying((p) => !p);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-highlight)] hover:text-white transition-colors font-bold"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{isPlaying ? copy.pauseLabel : `${copy.playLabel} (${cadence}コマ)`}</span>
                  </button>

                  <button
                    type="button"
                    data-scrubber-next
                    onClick={() => stepFrame(1)}
                    className="inline-flex items-center gap-1 px-3 py-2 border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent-kagen)] text-[var(--ink-primary)] font-bold"
                  >
                    <span>{copy.nextBtn}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] uppercase">
                  {copy.keyListLabel}
                </span>
              </div>

              <div
                className="grid grid-cols-13 sm:grid-cols-26 border border-[var(--border-grid)] bg-[var(--bg-canvas)]"
                role="group"
                aria-label="26-frame animation timeline strip"
              >
                {DOUGA_FRAMES.map((_, idx) => {
                  const frameNum = idx + 1;
                  const isCurrent = isDougaMode && frameIndex === idx;
                  const isKey = (DOUGA_KEYFRAMES as readonly number[]).includes(frameNum);
                  return (
                    <button
                      key={frameNum}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveStage('douga');
                        setFrameIndex(idx);
                      }}
                      className={`h-8 flex flex-col items-center justify-between py-1 border-r border-[var(--border-grid)] last:border-r-0 font-mono-tech text-[9px] transition-colors ${
                        isCurrent
                          ? 'bg-[var(--accent-highlight)] text-white font-bold'
                          : isKey
                            ? 'bg-[var(--accent-kagen)]/15 text-[var(--accent-kagen)] font-bold hover:bg-[var(--accent-kagen)]/30'
                            : 'text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]'
                      }`}
                      title={`Jump to Frame ${frameNum} (${formatXSheet(frameNum)})${isKey ? ' [Key]' : ''}`}
                    >
                      <span>{String(frameNum).padStart(2, '0')}</span>
                      {isKey && <span className="text-[7px] leading-none">●</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

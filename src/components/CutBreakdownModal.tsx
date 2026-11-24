import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  X,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Layers,
} from 'lucide-react';
import { CutEntry } from '../data/cuts';
import { Lang, UI_COPY } from '../data/i18n';
import { EASE_ANIME_SNAP, Flip, gsap } from '../lib/gsap';
import { FPS, FRAME_DURATION, formatXSheet } from '../lib/timecode';

interface CutBreakdownModalProps {
  cut: CutEntry | null;
  flipState: Flip.FlipState | null;
  onClose: () => void;
  lang: Lang;
}

export function CutBreakdownModal({
  cut,
  flipState,
  onClose,
  lang,
}: CutBreakdownModalProps) {
  const [layerIdx, setLayerIdx] = useState(0);
  const [videoMode, setVideoMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [frameCurrent, setFrameCurrent] = useState(1);
  const [frameTotal, setFrameTotal] = useState(84);

  const modalMediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const copy = UI_COPY[lang].archive;

  useEffect(() => {
    if (!cut) return;
    setLayerIdx(0);
    setVideoMode(Boolean(cut.video));
    setIsPlaying(false);
    setFrameCurrent(1);
  }, [cut]);

  useLayoutEffect(() => {
    if (!cut || !modalMediaRef.current) return;
    if (flipState) {
      Flip.from(flipState, {
        targets: modalMediaRef.current,
        duration: 0.52,
        ease: EASE_ANIME_SNAP,
        scale: true,
        absolute: false,
      });
    }
    if (backdropRef.current) {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: 'power2.out' },
      );
    }
  }, [cut, flipState]);

  const syncVideoReadout = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const dur = vid.duration && !Number.isNaN(vid.duration) ? vid.duration : 3.5;
    const total = Math.max(1, Math.round(dur * FPS));
    const current = Math.min(total, Math.max(1, Math.round(vid.currentTime * FPS) + 1));
    setFrameTotal(total);
    setFrameCurrent(current);
  }, []);

  const stepVideoFrame = useCallback(
    (delta: number) => {
      const vid = videoRef.current;
      if (!vid) return;
      if (!vid.paused) {
        vid.pause();
        setIsPlaying(false);
      }
      const dur = vid.duration && !Number.isNaN(vid.duration) ? vid.duration : 3.5;
      const total = Math.max(1, Math.round(dur * FPS));
      const curIdx = Math.round(vid.currentTime * FPS);
      const nextIdx = (curIdx + delta + total * 4) % total;
      vid.currentTime = Math.min(dur - 0.001, nextIdx * FRAME_DURATION + 0.0005);
      syncVideoReadout();
    },
    [syncVideoReadout],
  );

  useEffect(() => {
    if (!cut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (videoMode && (e.key === ',' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        stepVideoFrame(-1);
      } else if (videoMode && (e.key === '.' || e.key === 'ArrowRight')) {
        e.preventDefault();
        stepVideoFrame(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cut, videoMode, onClose, stepVideoFrame]);

  if (!cut) return null;

  const activeLayer = cut.layers[layerIdx] ?? cut.layers[0];

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Cut breakdown sheet: ${cut.title[lang]}`}
      data-cut-modal
      className="fixed inset-0 z-50 bg-[#111113]/88 p-3 sm:p-6 lg:p-10 overflow-y-auto flex items-start justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[1360px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl my-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[var(--border-grid)] bg-[var(--bg-surface)] font-mono-tech text-xs">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-[var(--accent-highlight)]" />
            <span className="font-bold tracking-wider uppercase">{cut.cutCode}</span>
            <span className="hidden sm:inline text-[var(--ink-muted)]">//</span>
            <span className="hidden sm:inline text-[var(--accent-kagen)] font-bold" lang="ja">
              {cut.jpTitle}
            </span>
          </div>

          <button
            type="button"
            data-modal-close
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-highlight)] hover:text-white transition-colors font-bold uppercase text-[11px]"
          >
            <span>{copy.closeModal}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Spec Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-[var(--border-grid)] font-mono-tech text-xs">
          <div className="p-3.5 border-b lg:border-b-0 sm:border-r border-[var(--border-grid)]">
            <span className="block text-[10px] text-[var(--ink-muted)] mb-1">{copy.cutLabel}</span>
            <strong className="font-bold text-[var(--accent-highlight)]">{cut.framesLabel}</strong>
          </div>
          <div className="p-3.5 border-b lg:border-b-0 lg:border-r border-[var(--border-grid)]">
            <span className="block text-[10px] text-[var(--ink-muted)] mb-1">{copy.roleLabel}</span>
            <strong className="font-bold">{cut.role[lang]}</strong>
          </div>
          <div className="p-3.5 border-b sm:border-b-0 sm:border-r border-[var(--border-grid)]">
            <span className="block text-[10px] text-[var(--ink-muted)] mb-1">{copy.softwareLabel}</span>
            <strong className="font-bold">{cut.software.join(' · ')}</strong>
          </div>
          <div className="p-3.5">
            <span className="block text-[10px] text-[var(--ink-muted)] mb-1">{copy.contributionLabel}</span>
            <strong className="font-bold text-[var(--accent-kagen)]">{cut.contribution[lang]}</strong>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[var(--border-grid)] flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5 font-mono-tech text-[11px]">
                {cut.video && (
                  <button
                    type="button"
                    onClick={() => setVideoMode(true)}
                    className={`px-3 py-1.5 border font-bold uppercase ${
                      videoMode
                        ? 'bg-[var(--accent-highlight)] text-white border-[var(--accent-highlight)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-grid)]'
                    }`}
                  >
                    {copy.videoStepperBtn}
                  </button>
                )}

                {cut.layers.map((layer, idx) => {
                  const active = !videoMode && layerIdx === idx;
                  return (
                    <button
                      key={layer.code}
                      type="button"
                      onClick={() => {
                        setVideoMode(false);
                        setLayerIdx(idx);
                      }}
                      className={`px-3 py-1.5 border font-bold uppercase ${
                        active
                          ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-[var(--ink-primary)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-grid)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {layer.code}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              ref={modalMediaRef}
              data-flip-id={cut.id}
              className="ban-sang-surface relative aspect-[16/10] w-full border border-[var(--border-strong)] overflow-hidden bg-[#111113]"
            >
              {videoMode && cut.video ? (
                <video
                  ref={videoRef}
                  src={cut.video}
                  poster={cut.thumbnail}
                  playsInline
                  muted
                  loop
                  onLoadedMetadata={syncVideoReadout}
                  onTimeUpdate={syncVideoReadout}
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={activeLayer?.imageHiRes ?? activeLayer?.image ?? cut.thumbnail}
                  alt={activeLayer?.label[lang] ?? cut.title[lang]}
                  className="w-full h-full object-contain bg-[#F4F2EC]"
                />
              )}
            </div>

            {videoMode && cut.video ? (
              <div className="p-3.5 border border-[var(--border-grid)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-3 font-mono-tech text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepVideoFrame(-1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[var(--border-strong)] bg-[var(--bg-canvas)] font-bold"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>-1F [,]</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const vid = videoRef.current;
                      if (!vid) return;
                      if (vid.paused) {
                        void vid.play();
                        setIsPlaying(true);
                      } else {
                        vid.pause();
                        setIsPlaying(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-bold"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepVideoFrame(1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[var(--border-strong)] bg-[var(--bg-canvas)] font-bold"
                  >
                    <span>[.] +1F</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-[var(--accent-highlight)]">
                    {formatXSheet(frameCurrent)}k
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    F {String(frameCurrent).padStart(3, '0')} / {String(frameTotal).padStart(3, '0')}
                  </span>
                </div>
              </div>
            ) : (
              activeLayer && (
                <div className="p-3.5 border border-[var(--border-grid)] bg-[var(--bg-elevated)] font-mono-tech text-xs">
                  <div className="flex items-center gap-2 font-bold text-[var(--accent-kagen)] mb-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {activeLayer.label[lang]} — {activeLayer.labelJp}
                    </span>
                  </div>
                  <p className="text-[var(--ink-secondary)] leading-relaxed">
                    {activeLayer.technicalNote[lang]}
                  </p>
                </div>
              )
            )}
          </div>

          <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="font-mono-tech text-xs text-[var(--ink-muted)] uppercase mb-1">
                {cut.year} · {cut.subtitle[lang]}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {cut.title[lang]}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {cut.summary[lang]}
              </p>

              <div className="mt-6 pt-5 border-t border-[var(--border-grid)]">
                <h4 className="font-mono-tech text-[11px] uppercase tracking-widest text-[var(--accent-highlight)] font-bold mb-3">
                  {copy.notesHeading}
                </h4>
                <ul className="space-y-3">
                  {cut.frameNotes[lang].map((note, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-xs sm:text-sm leading-relaxed text-[var(--ink-primary)]"
                    >
                      <span className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 border border-[var(--border-strong)] shrink-0 mt-0.5">
                        N{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {cut.externalLink && (
              <div className="pt-5 border-t border-[var(--border-grid)] flex items-center justify-between">
                <a
                  href={cut.externalLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-kagen)] hover:text-white transition-colors font-mono-tech text-xs font-bold uppercase"
                >
                  <span>{cut.externalLink.label[lang]}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

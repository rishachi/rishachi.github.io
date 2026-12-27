import { useCallback, useEffect, useRef, useState } from 'react';
import { FPS, FRAME_SEC, cn, formatXSheet, prefersReducedMotion } from '../lib/utils';

const COLLAGE_SHARDS = [
  { id: 'c278-genga', code: 'C278', label: 'GENGA', src: 'assets/img/works/c278-poster.webp', clip: 'chamfer-md', bg: '#ffffff' },
  { id: 'c230-comp', code: 'C230', label: 'COMP', src: 'assets/img/works/c230-poster.webp', clip: 'chamfer-md', bg: '#08090b' },
  { id: 'c185a-genga', code: 'C185A', label: 'IMPACT', src: 'assets/img/works/c185a-poster.webp', clip: 'chamfer-md', bg: '#ffffff' },
  { id: 'c289-lo', code: 'C289', label: 'LO+TSUME', src: 'assets/img/works/c289-poster.webp', clip: 'chamfer-md', bg: '#ffffff' },
];

export default function HeroShowreel({ t, localized, clips, youtubeReelUrl, lang, onOpenWorkById }) {
  const videoRef = useRef(null);
  const rafRef = useRef(0);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [readout, setReadout] = useState({
    xsheet: '00 + 01k',
    frameText: 'F 001 / 084 (24fps)',
    currentFrame: 1,
    totalFrames: 84,
  });

  const activeClip = clips[activeClipIdx] || clips[0];

  const updateReadout = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const dur = v.duration && Number.isFinite(v.duration) ? v.duration : 3.5;
    setReadout(formatXSheet(v.currentTime || 0, dur));
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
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
    if (v.paused || v.ended) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
    syncPlay();
  }, [syncPlay]);

  const stepFrame = useCallback((delta) => {
    const v = videoRef.current;
    if (!v) return;
    if (!v.paused) {
      v.pause();
      syncPlay();
    }
    const dur = v.duration && Number.isFinite(v.duration) ? v.duration : 3.5;
    const totalFrames = Math.max(1, Math.round(dur * FPS));
    const curIdx = Math.round((v.currentTime || 0) * FPS);
    const nextIdx = (((curIdx + delta) % totalFrames) + totalFrames) % totalFrames;
    v.currentTime = Math.min(dur - 0.001, nextIdx * FRAME_SEC + 0.0005);
    updateReadout();
  }, [syncPlay, updateReadout]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return undefined;
    if (prefersReducedMotion()) {
      v.pause();
    } else {
      v.muted = true;
      v.play().catch(() => {});
    }
    syncPlay();
    updateReadout();
    return stopLoop;
  }, [stopLoop, syncPlay, updateReadout]);

  const handleSelectClip = (idx) => {
    setActiveClipIdx(idx);
    const v = videoRef.current;
    if (!v) return;
    requestAnimationFrame(() => {
      v.pause();
      v.load();
      v.playbackRate = speed;
      v.muted = muted;
      v.currentTime = 0;
      syncPlay();
      updateReadout();
    });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('[data-lightbox]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ',' || e.key === '<') {
        e.preventDefault();
        stepFrame(-1);
      } else if (e.key === '.' || e.key === '>') {
        e.preventDefault();
        stepFrame(1);
      } else if (e.key === ' ' && e.target === document.body) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepFrame, togglePlay]);

  return (
    <section id="hero" className="relative mx-auto w-full max-w-[1440px] px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      {/* Top Cyber-Acid Masthead */}
      <div className="grid grid-cols-1 items-end gap-4 border-b border-[var(--line)] pb-4 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,0.82fr)] lg:gap-7">
        <div className="hidden lg:flex lg:flex-col lg:items-start lg:justify-between">
          <span
            aria-hidden="true"
            className="font-mono-num text-[0.68rem] font-bold tracking-[0.14em] text-[var(--acid-text)]"
          >
            SYS//24FPS
          </span>
          <span
            aria-hidden="true"
            className="font-display text-[3.3rem] font-black leading-[0.82] tracking-[-0.06em] text-[var(--ink)] opacity-90"
          >
            001
          </span>
        </div>

        <div>
          <h1 className="font-display m-0 text-[clamp(2.85rem,6vw,5.4rem)] font-black leading-[0.86] tracking-[-0.055em]">
            <span>{t('hero.name')}</span>{' '}
            <span className="inline-block bg-[var(--acid)] px-2 py-0.5 align-middle text-[0.44em] font-black tracking-tight text-[#08090b] chamfer-sm">
              {t('hero.alias')}
            </span>
          </h1>
        </div>

        <div className="flex flex-col gap-2">
          <p className="m-0 text-[0.96rem] font-bold leading-snug text-[var(--ink)]">
            {t('hero.role')}{' '}
            <span
              lang={lang === 'en' ? 'ja' : 'en'}
              className="ml-1 inline-block font-[var(--f-jp)] text-[0.82rem] font-medium text-[var(--ink-muted)]"
            >
              {t('hero.roleSub')}
            </span>
          </p>
          <p className="hero__summary m-0 max-w-[50ch] text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">
            {t('hero.summary')}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <a href="#breakdown" className="brutal-btn brutal-btn--signal">
              {t('hero.ctaBreakdown')}
            </a>
            <a
              href="#contact"
              className="coarse-target inline-flex min-h-[36px] items-center border-b border-[var(--line-strong)] text-[0.82rem] font-bold text-[var(--ink)] transition-colors hover:border-[var(--acid-text)] hover:text-[var(--acid-text)]"
            >
              {t('hero.ctaContact')}
            </a>
            <a
              href="https://x.com/Ri_Shachi"
              target="_blank"
              rel="noopener"
              className="coarse-target inline-flex min-h-[36px] items-center gap-1 border-b border-[var(--line)] text-[0.82rem] font-semibold text-[var(--acid-text)] transition-colors hover:border-[var(--acid-text)]"
            >
              @Ri_Shachi <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      {/* Central Kinetic Collage Stage: 9-Col Screening Frame + 3-Col Cropped Cut Shards + (SCROLL) */}
      <div className="reel-stage grid grid-cols-1 gap-4 pt-3 lg:grid-cols-12 lg:items-stretch" data-reel-deck>
        <div className="flex min-w-0 flex-col lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <div className="flex max-w-full items-center gap-1 overflow-x-auto" role="group" aria-label="Showreel clips" data-reel-clips>
              {clips.map((clip, idx) => (
                <button
                  key={clip.id}
                  type="button"
                  aria-pressed={idx === activeClipIdx}
                  onClick={() => handleSelectClip(idx)}
                  className={cn(
                    'coarse-target inline-flex min-h-[32px] shrink-0 items-center whitespace-nowrap border px-3 text-[0.76rem] font-bold transition-colors',
                    idx === activeClipIdx
                      ? 'border-[var(--acid)] bg-[var(--acid)] text-[#08090b]'
                      : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--acid-text)] hover:text-[var(--ink)]'
                  )}
                >
                  {localized(clip.label)}
                </button>
              ))}
            </div>
            <a
              href={youtubeReelUrl}
              target="_blank"
              rel="noopener"
              className="coarse-target inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap text-[0.76rem] font-semibold text-[var(--ink-muted)] transition-colors hover:text-[var(--acid-text)]"
            >
              {t('player.youtubeFallback')} <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          </div>

          <div
            data-reel-viewport
            className="chamfer-lg relative grid h-[clamp(220px,46svh,448px)] w-full place-items-center overflow-hidden border border-[var(--line)] bg-[#050506]"
          >
            <video
              ref={videoRef}
              id="reel-video"
              width={activeClip?.width || 1280}
              height={activeClip?.height || 536}
              poster={activeClip?.poster}
              preload="metadata"
              autoPlay
              playsInline
              muted={muted}
              loop
              onClick={togglePlay}
              onLoadedMetadata={() => {
                if (videoRef.current) videoRef.current.playbackRate = speed;
                updateReadout();
              }}
              onTimeUpdate={updateReadout}
              onSeeked={updateReadout}
              onPlay={syncPlay}
              onPause={syncPlay}
              onEnded={syncPlay}
              className="h-full w-full cursor-pointer object-contain"
            >
              {activeClip?.webm && <source src={activeClip.webm} type="video/webm" />}
              {activeClip?.mp4 && <source src={activeClip.mp4} type="video/mp4" />}
            </video>
          </div>

          <div className="reel-deck__bar border-b border-[var(--line)] pb-2 pt-1.5" role="toolbar" aria-label="Showreel playback controls">
            <input
              className="brutal-range"
              type="range"
              min={1}
              max={readout.totalFrames}
              step={1}
              value={Math.min(readout.totalFrames, readout.currentFrame)}
              data-reel-scrub
              aria-label="Frame scrubber"
              onChange={(e) => {
                const v = videoRef.current;
                if (!v) return;
                if (!v.paused) {
                  v.pause();
                  syncPlay();
                }
                const dur = v.duration && Number.isFinite(v.duration) ? v.duration : 3.5;
                const frame = Math.max(1, parseInt(e.target.value, 10) || 1);
                v.currentTime = Math.min(dur - 0.001, (frame - 1) * FRAME_SEC + 0.0005);
                updateReadout();
              }}
            />

            <div className="grid grid-cols-1 items-center gap-2 pt-0.5 md:grid-cols-[auto_1fr_auto] md:gap-3">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  data-reel-prev
                  aria-label="Previous frame (1/24s)"
                  title="Prev Frame [,]"
                  onClick={() => stepFrame(-1)}
                  className="brutal-btn min-h-[32px] px-2.5 text-[0.75rem]"
                >
                  <span aria-hidden="true">‹</span>
                  <span className="hidden sm:inline">{t('player.prevFrame')}</span>
                </button>
                <button
                  type="button"
                  data-reel-play
                  aria-pressed={playing}
                  aria-label={playing ? t('player.pause') : t('player.play')}
                  onClick={togglePlay}
                  className="brutal-btn brutal-btn--ink min-h-[32px] min-w-[38px] px-2.5 text-[0.75rem]"
                >
                  <span data-reel-play-label>{playing ? '❚❚' : '▶'}</span>
                </button>
                <button
                  type="button"
                  data-reel-next
                  aria-label="Next frame (1/24s)"
                  title="Next Frame [.]"
                  onClick={() => stepFrame(1)}
                  className="brutal-btn min-h-[32px] px-2.5 text-[0.75rem]"
                >
                  <span className="hidden sm:inline">{t('player.nextFrame')}</span>
                  <span aria-hidden="true">›</span>
                </button>
              </div>

              <div className="font-mono-num flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[0.72rem] text-[var(--ink-muted)] md:justify-center">
                <span data-reel-xsheet className="font-bold text-[var(--acid-text)]">{readout.xsheet}</span>
                <span data-reel-frames>{readout.frameText}</span>
                <span className="hidden font-[var(--f-sans)] xl:inline">{t('player.hint')}</span>
              </div>

              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  data-reel-speed
                  aria-pressed={speed < 0.9}
                  title="Toggle 0.5x slow motion"
                  onClick={() => {
                    const next = speed < 0.9 ? 1.0 : 0.5;
                    setSpeed(next);
                    if (videoRef.current) videoRef.current.playbackRate = next;
                  }}
                  className={cn(
                    'brutal-btn font-mono-num min-h-[32px] px-2.5 text-[0.75rem]',
                    speed < 0.9 && 'border-[var(--acid)] bg-[var(--acid)] text-[#08090b]'
                  )}
                >
                  {speed < 0.9 ? '0.5x' : '1.0x'}
                </button>
                <button
                  type="button"
                  data-reel-mute
                  aria-pressed={muted}
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    if (videoRef.current) videoRef.current.muted = next;
                  }}
                  className="brutal-btn min-h-[32px] px-2.5 text-[0.75rem]"
                >
                  <span data-reel-mute-label>{muted ? t('player.unmute') : t('player.mute')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 3-Col Cropped Anime Collage Shards + Acid-Lime Hazard + (SCROLL) */}
        <div className="relative hidden lg:col-span-3 lg:flex lg:flex-col lg:justify-between lg:gap-2.5" data-hero-collage>
          <div className="flex items-center justify-between gap-2 pb-0.5">
            <span className="font-mono-num text-[0.65rem] font-bold tracking-[0.12em] text-[var(--ink-muted)]">
              CUT_SHARDS // 04
            </span>
            <div className="hazard-stripe w-20" aria-hidden="true" />
          </div>

          <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-2.5">
            {COLLAGE_SHARDS.map((shard, i) => (
              <button
                key={shard.id}
                type="button"
                data-collage-shard={shard.id}
                onClick={() => onOpenWorkById?.(shard.id)}
                className={cn(
                  'collage-shard group relative h-full min-h-[140px] cursor-pointer text-left',
                  shard.clip,
                  i === 0 && 'translate-y-0',
                  i === 1 && 'translate-y-2',
                  i === 2 && '-translate-y-1',
                  i === 3 && 'translate-y-1'
                )}
                style={{ background: shard.bg }}
                aria-label={`Open ${shard.code} ${shard.label}`}
              >
                <img
                  src={shard.src}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="eager"
                  decoding="async"
                />
                <span className="font-mono-num absolute bottom-0 left-0 bg-[#83e83c] px-1.5 py-0.5 text-[0.62rem] font-bold leading-none text-[#08090b]">
                  {shard.code}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-end justify-between border-t border-[var(--line)] pt-2">
            <span className="font-mono-num text-[0.62rem] leading-tight text-[var(--ink-muted)]">
              CSP-EX // PAINTMAN<br />AE-COMP // ID-400619
            </span>
            <span className="scroll-outline h-[68px]" aria-hidden="true">(SCROLL)</span>
          </div>
        </div>
      </div>
    </section>
  );
}

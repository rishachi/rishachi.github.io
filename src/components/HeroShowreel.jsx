import { useCallback, useEffect, useRef, useState } from 'react';
import { FPS, FRAME_SEC, cn, formatXSheet, prefersReducedMotion } from '../lib/utils';

const CONTACT_STRIPS = [
  { src: 'assets/img/works/c278-poster.webp', alt: 'Cut 278 Genga frame' },
  { src: 'assets/img/works/c230-poster.webp', alt: 'Cut 230 Storm Comp frame' },
  { src: 'assets/img/portrait-600.webp', alt: 'Foreshortening ink study' },
];

export default function HeroShowreel({ t, localized, clips, youtubeReelUrl, lang }) {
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

  // Reload video cleanly when switching clips while preserving speed & mute state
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
    <section id="hero" className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-5 sm:px-6 lg:px-8">
      {/* Monumental Brutalist Masthead */}
      <div className="grid grid-cols-1 items-end gap-5 border-b border-[var(--line)] pb-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)_auto] lg:gap-8">
        <div>
          <h1 className="font-display m-0 text-[clamp(2.85rem,6.1vw,5.75rem)] font-black leading-[0.86] tracking-[-0.055em]">
            <span>{t('hero.name')}</span>{' '}
            <span className="text-[0.6em] font-black text-[var(--signal)]">{t('hero.alias')}</span>
          </h1>
        </div>

        <div className="flex flex-col gap-2">
          <p className="m-0 text-[0.98rem] font-bold leading-snug text-[var(--ink)]">
            {t('hero.role')}{' '}
            <span
              lang={lang === 'en' ? 'ja' : 'en'}
              className="ml-1 inline-block font-[var(--f-jp)] text-[0.84rem] font-medium text-[var(--ink-muted)]"
            >
              {t('hero.roleSub')}
            </span>
          </p>
          <p className="hero__summary m-0 max-w-[52ch] text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">
            {t('hero.summary')}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a href="#breakdown" className="brutal-btn brutal-btn--signal">
              {t('hero.ctaBreakdown')}
            </a>
            <a
              href="#contact"
              className="coarse-target inline-flex min-h-[36px] items-center border-b border-[var(--line-strong)] text-[0.82rem] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              {t('hero.ctaContact')}
            </a>
            <a
              href="https://x.com/Ri_Shachi"
              target="_blank"
              rel="noopener"
              className="coarse-target inline-flex min-h-[36px] items-center gap-1 border-b border-[var(--blue-soft)] text-[0.82rem] font-semibold text-[var(--blue)] transition-colors hover:border-[var(--blue)]"
            >
              @Ri_Shachi on X <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Cropped Keyframe Contact Strip (desktop only) */}
        <div className="hidden items-center gap-1.5 xl:flex" aria-hidden="true">
          {CONTACT_STRIPS.map((s) => (
            <div key={s.src} className="h-[74px] w-[108px] overflow-hidden border border-[var(--line)] bg-[#050505]">
              <img src={s.src} alt="" className="h-full w-full object-cover" loading="eager" decoding="async" />
            </div>
          ))}
        </div>
      </div>

      {/* Full-Width 24fps Cinema Showreel Stage */}
      <div className="reel-stage pt-3" data-reel-deck>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <div className="flex max-w-full items-center gap-1 overflow-x-auto" role="group" aria-label="Showreel clips" data-reel-clips>
            {clips.map((clip, idx) => (
              <button
                key={clip.id}
                type="button"
                aria-pressed={idx === activeClipIdx}
                onClick={() => handleSelectClip(idx)}
                className={cn(
                  'coarse-target inline-flex min-h-[32px] shrink-0 items-center whitespace-nowrap border px-3 text-[0.78rem] font-semibold transition-colors',
                  idx === activeClipIdx
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                    : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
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
            className="coarse-target inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap text-[0.78rem] font-semibold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            {t('player.youtubeFallback')} <span className="link-arrow" aria-hidden="true">↗</span>
          </a>
        </div>

        <div
          data-reel-viewport
          className="relative grid h-[clamp(220px,47svh,465px)] w-full place-items-center overflow-hidden border border-[var(--line)] bg-[#050505]"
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

        <div className="reel-deck__bar border-b border-[var(--line)] pb-2.5 pt-1.5" role="toolbar" aria-label="Showreel playback controls">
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

          <div className="grid grid-cols-1 items-center gap-2 pt-0.5 md:grid-cols-[auto_1fr_auto] md:gap-4">
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-reel-prev
                aria-label="Previous frame (1/24s)"
                title="Prev Frame [,]"
                onClick={() => stepFrame(-1)}
                className="brutal-btn min-h-[32px] px-2.5 text-[0.76rem]"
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
                className="brutal-btn brutal-btn--ink min-h-[32px] min-w-[40px] px-2.5 text-[0.76rem]"
              >
                <span data-reel-play-label>{playing ? '❚❚' : '▶'}</span>
              </button>
              <button
                type="button"
                data-reel-next
                aria-label="Next frame (1/24s)"
                title="Next Frame [.]"
                onClick={() => stepFrame(1)}
                className="brutal-btn min-h-[32px] px-2.5 text-[0.76rem]"
              >
                <span className="hidden sm:inline">{t('player.nextFrame')}</span>
                <span aria-hidden="true">›</span>
              </button>
            </div>

            <div className="font-mono-num flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.72rem] text-[var(--ink-muted)] md:justify-center">
              <span data-reel-xsheet className="font-semibold text-[var(--blue)]">{readout.xsheet}</span>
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
                  'brutal-btn font-mono-num min-h-[32px] px-2.5 text-[0.76rem]',
                  speed < 0.9 && 'border-[var(--blue)] bg-[var(--blue-soft)] text-[var(--blue-ink)]'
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
                className="brutal-btn min-h-[32px] px-2.5 text-[0.76rem]"
              >
                <span data-reel-mute-label>{muted ? t('player.unmute') : t('player.mute')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

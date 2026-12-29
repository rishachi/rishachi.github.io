import { useCallback, useEffect, useRef, useState } from 'react';
import { FPS, FRAME_SEC, cn, formatXSheet, prefersReducedMotion } from '../lib/utils';

const DETAIL_SHOTS = [
  {
    id: 'ds-c278',
    code: 'DS-01',
    tag: 'C278',
    src: 'assets/img/works/c278-poster.webp',
    alt: 'Cut 278 action genga close-up',
    pos: '52% 28%',
    action: 'work',
    workId: 'c278-genga',
  },
  {
    id: 'ds-golden',
    code: 'DS-02',
    tag: 'GOLDEN',
    src: 'assets/img/golden-hour-poster.webp',
    alt: 'Golden Hour cut close-up',
    pos: '48% 34%',
    action: 'clip',
    clipIdx: 0,
  },
  {
    id: 'ds-c230',
    code: 'DS-03',
    tag: 'C230',
    src: 'assets/img/works/c230-poster.webp',
    alt: 'Cut 230 storm multi-plane close-up',
    pos: '50% 24%',
    action: 'scroll',
    targetId: 'multiplane',
  },
];

const OBLIQUE_TAGS = ['LO', 'GENGA 原画', 'DOUGA', 'SATSUEI'];

function FrameGuideOverlay() {
  return (
    <svg
      data-frame-guide-svg
      viewBox="0 0 1000 420"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    >
      {/* Action Safe (90%) */}
      <rect x="50" y="21" width="900" height="378" fill="none" stroke="#8BF236" strokeWidth="1.2" opacity="0.72" />
      {/* Title Safe (80%) */}
      <rect x="100" y="42" width="800" height="336" fill="none" stroke="#5CE1E6" strokeWidth="1" strokeDasharray="6 6" opacity="0.65" />
      {/* Rule of Thirds */}
      <line x1="333" y1="0" x2="333" y2="420" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.28" />
      <line x1="667" y1="0" x2="667" y2="420" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.28" />
      <line x1="0" y1="140" x2="1000" y2="140" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.28" />
      <line x1="0" y1="280" x2="1000" y2="280" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.28" />
      {/* Center Crosshair */}
      <line x1="472" y1="210" x2="528" y2="210" stroke="#8BF236" strokeWidth="1.3" opacity="0.9" />
      <line x1="500" y1="186" x2="500" y2="234" stroke="#8BF236" strokeWidth="1.3" opacity="0.9" />
      <circle cx="500" cy="210" r="10" fill="none" stroke="#8BF236" strokeWidth="1" opacity="0.85" />
      {/* 100-Frame registration label */}
      <text x="58" y="38" fill="#8BF236" fontFamily="monospace" fontSize="11" fontWeight="700" opacity="0.9">
        100F // ACTION SAFE
      </text>
      <text x="108" y="59" fill="#5CE1E6" fontFamily="monospace" fontSize="10" fontWeight="600" opacity="0.85">
        TITLE SAFE
      </text>
    </svg>
  );
}

export default function HeroShowreel({ t, localized, clips, youtubeReelUrl, lang, onOpenWorkById }) {
  const videoRef = useRef(null);
  const rafRef = useRef(0);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [showGrid, setShowGrid] = useState(false);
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

  const handleDetailShot = (shot) => {
    if (shot.action === 'work' && shot.workId) {
      onOpenWorkById?.(shot.workId);
    } else if (shot.action === 'clip') {
      handleSelectClip(shot.clipIdx || 0);
      setTimeout(() => stepFrame(1), 120);
    } else if (shot.action === 'scroll' && shot.targetId) {
      document.getElementById(shot.targetId)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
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
    <section id="hero" className="relative mx-auto w-full max-w-[1440px] px-4 pb-10 pt-4 sm:px-6 lg:px-8 xl:pr-12">
      {/* Pin 1 Scattered Wireframe Backdrop Glyphs */}
      <div className="hero-backdrop-glyphs" aria-hidden="true">
        <div className="hero-glyph-big text-[clamp(4.8rem,14vw,11.5rem)]">原画 24FPS</div>
      </div>

      {/* Pin 1 / Pin 2 Parallax Real Transparent Cel Cutout Shard (Cut 230 Demon A-Cel) */}
      <img
        src="assets/img/layers/c230-cel-a.webp"
        alt=""
        aria-hidden="true"
        width="640"
        height="360"
        loading="eager"
        decoding="async"
        className="hero-cel-shard hidden 2xl:block"
      />

      {/* Editorial Anime Dossier Masthead */}
      <div className="relative z-[2] grid grid-cols-1 items-end gap-4 border-b border-[var(--line)] pb-4 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.88fr)_auto] lg:gap-6">
        <div className="flex flex-col gap-2">
          {/* Oblique Technical Tag Ribbon */}
          <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
            {OBLIQUE_TAGS.map((tag, i) => (
              <span
                key={tag}
                className={cn(
                  'font-mono-num inline-flex -skew-x-12 items-center border px-2 py-0.5 text-[0.64rem] font-bold tracking-[0.08em]',
                  i === 1
                    ? 'border-[var(--signal)] bg-[var(--signal)] text-[var(--signal-ink)]'
                    : 'border-[var(--line-strong)] bg-[var(--bg-elevated)] text-[var(--ink-soft)]'
                )}
              >
                <span className="skew-x-12">{tag}</span>
              </span>
            ))}
          </div>

          <h1 className="font-display m-0 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[clamp(2.65rem,5.7vw,5.4rem)] font-black leading-[0.86] tracking-[-0.055em]">
            <span>{t('hero.name')}</span>
            <span className="chamfer-sm inline-flex items-center bg-[var(--signal)] px-2.5 py-1 text-[0.44em] font-black leading-none tracking-[-0.02em] text-[var(--signal-ink)]">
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
          <p className="hero__summary m-0 max-w-[52ch] text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">
            {t('hero.summary')}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <a href="#breakdown" className="brutal-btn brutal-btn--signal">
              {t('hero.ctaBreakdown')}
            </a>
            <a
              href="#contact"
              className="coarse-target inline-flex min-h-[36px] items-center border-b border-[var(--line-strong)] text-[0.82rem] font-bold text-[var(--ink)] transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)]"
            >
              {t('hero.ctaContact')}
            </a>
            <a
              href="https://x.com/Ri_Shachi"
              target="_blank"
              rel="noopener"
              className="coarse-target inline-flex min-h-[36px] items-center gap-1 border-b border-[var(--blue-soft)] text-[0.82rem] font-bold text-[var(--blue)] transition-colors hover:border-[var(--blue)]"
            >
              @Ri_Shachi on X <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Pin 1 Signature: Interactive "DETAIL SHOT" 3-Vertical-Crop Real Cut Strip */}
        <div className="flex flex-col gap-1.5">
          <div className="font-mono-num flex items-center justify-between gap-2 text-[0.64rem] font-bold tracking-[0.14em] text-[var(--ink-muted)]">
            <span>{t('hero.detailLabel')}</span>
            <span className="text-[var(--signal)]">03</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {DETAIL_SHOTS.map((shot) => (
              <button
                key={shot.id}
                type="button"
                data-detail-shot={shot.id}
                aria-label={`${shot.code} ${shot.alt}`}
                onClick={() => handleDetailShot(shot)}
                className="detail-shot-card group h-[78px] w-full min-w-[78px] p-0 text-left lg:h-[94px] lg:w-[76px]"
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  width="152"
                  height="188"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  style={{ objectPosition: shot.pos }}
                />
                <span className="font-mono-num absolute bottom-0 left-0 right-0 z-[2] bg-black/82 px-1 py-0.5 text-[0.55rem] font-bold leading-none text-white">
                  {shot.tag}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Width 24fps Cinema Showreel Stage */}
      <div className="reel-stage relative z-[2] pt-3" data-reel-deck>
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
                    ? 'border-[var(--signal)] bg-[var(--signal)] text-[var(--signal-ink)]'
                    : 'border-[var(--line)] bg-[var(--bg-elevated)] text-[var(--ink-muted)] hover:border-[var(--signal)] hover:text-[var(--ink)]'
                )}
              >
                {localized(clip.label)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-reel-grid
              aria-pressed={showGrid}
              onClick={() => setShowGrid((v) => !v)}
              className={cn(
                'brutal-btn font-mono-num min-h-[32px] px-2.5 text-[0.72rem]',
                showGrid && 'border-[var(--signal)] bg-[var(--signal)] text-[var(--signal-ink)]'
              )}
            >
              {t('player.gridToggle')}
            </button>
            <a
              href={youtubeReelUrl}
              target="_blank"
              rel="noopener"
              className="coarse-target inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap text-[0.76rem] font-bold text-[var(--ink-muted)] transition-colors hover:text-[var(--signal)]"
            >
              {t('player.youtubeFallback')} <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div
          data-reel-viewport
          className="reticle-frame relative grid h-[clamp(220px,45svh,445px)] w-full place-items-center overflow-hidden border border-[var(--line-strong)] bg-[#050505]"
        >
          <span className="reticle-corner reticle-corner--tl" aria-hidden="true" />
          <span className="reticle-corner reticle-corner--tr" aria-hidden="true" />
          <span className="reticle-corner reticle-corner--bl" aria-hidden="true" />
          <span className="reticle-corner reticle-corner--br" aria-hidden="true" />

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

          {showGrid && <FrameGuideOverlay />}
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
              <span data-reel-xsheet className="font-bold text-[var(--blue)]">{readout.xsheet}</span>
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

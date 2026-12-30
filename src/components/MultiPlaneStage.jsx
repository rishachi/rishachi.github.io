import { useEffect, useRef, useState } from 'react';
import { cn, createSpring, prefersReducedMotion } from '../lib/utils';
import { IconLayers } from './ui/Icons';

const LAYERS = [
  { id: 'bg', tag: 'Z01 BG', label: 'BG_xa', src: 'assets/img/layers/c230-bg.webp', zExploded: -95, parallax: 6, scrollShift: -10 },
  { id: 'mid', tag: 'Z02 MID', label: 'Mid Pines', src: 'assets/img/layers/c230-mid.webp', zExploded: -35, parallax: 14, scrollShift: -4 },
  { id: 'celA', tag: 'Z03 A-CEL', label: 'Demon A1', src: 'assets/img/layers/c230-cel-a.webp', zExploded: 25, parallax: 26, scrollShift: 8 },
  { id: 'celB', tag: 'Z04 B-CEL', label: 'Figure B13', src: 'assets/img/layers/c230-cel-b.webp', zExploded: 70, parallax: 34, scrollShift: 15 },
  { id: 'fg', tag: 'Z05 FG', label: 'FG Grass', src: 'assets/img/layers/c230-fg.webp', zExploded: 118, parallax: 44, scrollShift: 24 },
];

export default function MultiPlaneStage({ t }) {
  const [exploded, setExploded] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [visible, setVisible] = useState({ bg: true, mid: true, celA: true, celB: true, fg: true });
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const springX = useRef(null);
  const springY = useRef(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    springX.current = createSpring(0, {
      stiffness: 180,
      damping: 24,
      precision: 0.01,
      onUpdate: (v) => el.style.setProperty('--px', v.toFixed(3)),
    });
    springY.current = createSpring(0, {
      stiffness: 180,
      damping: 24,
      precision: 0.01,
      onUpdate: (v) => el.style.setProperty('--py', v.toFixed(3)),
    });
    return () => {
      springX.current?.stop();
      springY.current?.stop();
    };
  }, []);

  useEffect(() => {
    const sec = sectionRef.current;
    const el = stageRef.current;
    if (!sec || !el || prefersReducedMotion()) return undefined;

    let rafId = 0;
    const updateScrollParallax = () => {
      rafId = 0;
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const norm = Math.max(-1, Math.min(1, ((r.top + r.height * 0.5) - vh * 0.5) / (vh * 0.85)));
      el.style.setProperty('--mp-scroll', norm.toFixed(3));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScrollParallax);
    };
    updateScrollParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleMove = (e) => {
    if (prefersReducedMotion() || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    const ny = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    springX.current?.set(Math.max(-1, Math.min(1, nx)));
    springY.current?.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleLeave = () => {
    springX.current?.set(0);
    springY.current?.set(0);
  };

  const handleExplode = () => {
    setExploded((v) => !v);
    if (!prefersReducedMotion()) {
      setPulse(false);
      requestAnimationFrame(() => setPulse(true));
    }
  };

  const toggleLayer = (id) => {
    setVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeCount = LAYERS.filter((l) => visible[l.id]).length;

  return (
    <section ref={sectionRef} id="multiplane" data-multiplane className="border-t border-[var(--line)]">
      <div className="checker-strip" aria-hidden="true" />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20 xl:pr-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <span className="section-numeral hidden text-[clamp(3.2rem,5.5vw,5rem)] sm:inline-block" aria-hidden="true">
              02
            </span>
            <div>
              <h2 className="m-0 flex flex-wrap items-baseline gap-2.5 text-[clamp(2rem,3.8vw,3.2rem)] font-black leading-[0.95] tracking-[-0.04em]">
                <span className="font-display">{t('multiplane.title')}</span>
                <span className="font-serif-ed text-[0.72em] font-semibold italic text-[var(--signal-text)]" aria-hidden="true">
                  多層
                </span>
              </h2>
              <p className="mt-1.5 text-[0.88rem] text-[var(--ink-muted)]">
                {t('multiplane.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-mp-explode
            aria-pressed={exploded}
            onClick={handleExplode}
            className={cn('brutal-btn', exploded ? 'brutal-btn--ink' : 'brutal-btn--signal')}
          >
            <IconLayers size={14} />
            {exploded ? t('multiplane.flatten') : t('multiplane.explode')}
          </button>
        </div>

        {/* Interlocking stage + live synchronized Z-Stack depth rail */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_170px]">
          <div
            className={cn('mp-viewport reticle-frame relative border border-[var(--ink)]', pulse && 'chromatic-pulse')}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
          >
            <span className="reticle-corner reticle-corner--tl" aria-hidden="true" />
            <span className="reticle-corner reticle-corner--tr" aria-hidden="true" />
            <span className="reticle-corner reticle-corner--bl" aria-hidden="true" />
            <span className="reticle-corner reticle-corner--br" aria-hidden="true" />

            <div
              ref={stageRef}
              className="mp-scene mx-auto"
              data-exploded={exploded ? 'true' : 'false'}
              style={{
                '--px': 0,
                '--py': 0,
                '--mp-scroll': 0,
                transform: exploded
                  ? 'scale(0.84) rotateY(-24deg) rotateX(9deg)'
                  : 'scale(1.03) rotateY(calc(var(--px, 0) * 3deg)) rotateX(calc(var(--py, 0) * -2deg))',
              }}
            >
              {LAYERS.map((layer) => {
                const isOn = visible[layer.id];
                const zVal = exploded ? `${layer.zExploded}px` : '0px';
                const tx = exploded
                  ? '0px'
                  : `calc(var(--px, 0) * ${-layer.parallax * 0.55}px)`;
                const ty = exploded
                  ? '0px'
                  : `calc(var(--py, 0) * ${-layer.parallax * 0.35}px + var(--mp-scroll, 0) * ${layer.scrollShift}px)`;
                return (
                  <div
                    key={layer.id}
                    data-mp-layer={layer.id}
                    className="mp-layer"
                    style={{
                      opacity: isOn ? 1 : 0,
                      transform: `translate3d(${tx}, ${ty}, ${zVal})`,
                    }}
                  >
                    <img
                      src={layer.src}
                      alt={`Cut 230 ${layer.label}`}
                      width="1280"
                      height="720"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="mp-layer__tag">{layer.tag}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Z-Stack Depth Indicator Rail synchronized with toggles & explode state */}
          <aside
            data-mp-depth-rail
            className="flex flex-col justify-between gap-3 overflow-hidden border border-[var(--line-strong)] bg-[var(--bg-elevated)] p-3"
          >
            <div className="font-mono-num flex items-center justify-between text-[0.64rem] font-bold tracking-[0.12em] text-[var(--ink-muted)]">
              <span>{t('multiplane.depthRail')}</span>
              <span className="text-[var(--signal-text)]">{activeCount}/5</span>
            </div>

            <div className="flex flex-row gap-1.5 lg:flex-col lg:pr-7">
              {[...LAYERS].reverse().map((layer, idx) => {
                const isOn = visible[layer.id];
                const insetPx = exploded ? (idx * 7) : 0;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => toggleLayer(layer.id)}
                    style={{ transform: `translate3d(${insetPx}px, 0, 0)` }}
                    className={cn(
                      'font-mono-num flex flex-1 items-center justify-between border px-2 py-2 text-[0.62rem] font-bold transition-[transform,opacity,background-color,border-color] duration-200',
                      isOn
                        ? 'border-[var(--signal)] bg-[var(--signal)] text-[var(--signal-ink)]'
                        : 'border-[var(--line)] bg-transparent text-[var(--ink-muted)] opacity-55'
                    )}
                  >
                    <span>{layer.tag.split(' ')[0]}</span>
                    <span className="hidden truncate lg:inline">{layer.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono-num text-[0.62rem] text-[var(--ink-muted)]">
              {exploded ? '3D / EXPLODED' : '2.5D / LOCKED'}
            </span>
          </aside>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Toggle Cut 230 layers">
            {LAYERS.map((layer) => {
              const isOn = visible[layer.id];
              return (
                <button
                  key={layer.id}
                  type="button"
                  data-mp-toggle={layer.id}
                  aria-pressed={isOn}
                  onClick={() => toggleLayer(layer.id)}
                  className={cn(
                    'coarse-target font-mono-num inline-flex min-h-[32px] items-center border px-2.5 text-[0.72rem] font-bold transition-colors',
                    isOn
                      ? 'border-[var(--signal)] bg-[var(--signal)] text-[var(--signal-ink)]'
                      : 'border-[var(--line)] bg-[var(--bg-elevated)] text-[var(--ink-muted)] hover:border-[var(--signal)] hover:text-[var(--ink)]'
                  )}
                >
                  {layer.tag}
                </button>
              );
            })}
          </div>
          <span className="text-[0.78rem] text-[var(--ink-muted)]">{t('multiplane.scrollHint')}</span>
        </div>
      </div>
    </section>
  );
}

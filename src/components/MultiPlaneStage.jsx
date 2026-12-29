import { useEffect, useRef, useState } from 'react';
import { cn, createSpring, prefersReducedMotion } from '../lib/utils';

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

  // Scroll-linked 2.5D depth parallax across the 5 real Cut 230 layers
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

  return (
    <section ref={sectionRef} id="multiplane" data-multiplane className="border-t border-[var(--line)]">
      <div className="checker-strip" aria-hidden="true" />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20 xl:pr-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-num mb-1.5 block text-[0.7rem] font-bold tracking-[0.18em] text-[var(--signal)]">
              SYS // 002
            </span>
            <h2 className="font-display m-0 text-[clamp(2rem,4vw,3.4rem)] font-black leading-[0.95] tracking-[-0.04em]">
              {t('multiplane.title')}
            </h2>
            <p className="mt-2 text-[0.88rem] text-[var(--ink-muted)]">
              {t('multiplane.subtitle')}
            </p>
          </div>

          <button
            type="button"
            data-mp-explode
            aria-pressed={exploded}
            onClick={handleExplode}
            className={cn('brutal-btn', exploded ? 'brutal-btn--ink' : 'brutal-btn--signal')}
          >
            {exploded ? t('multiplane.flatten') : t('multiplane.explode')}
          </button>
        </div>

        <div
          className={cn('mp-viewport reticle-frame relative border border-[var(--line-strong)]', pulse && 'chromatic-pulse')}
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
                      : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--signal)] hover:text-[var(--ink)]'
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

import { useEffect, useRef, useState } from 'react';
import { cn, createSpring, prefersReducedMotion } from '../lib/utils';

const LAYERS = [
  { id: 'bg', tag: 'Z01 BG', label: 'BG_xa', src: 'assets/img/layers/c230-bg.webp', zExploded: -95, parallax: 6 },
  { id: 'mid', tag: 'Z02 MID', label: 'Mid Pines', src: 'assets/img/layers/c230-mid.webp', zExploded: -35, parallax: 14 },
  { id: 'celA', tag: 'Z03 A-CEL', label: 'Demon A1', src: 'assets/img/layers/c230-cel-a.webp', zExploded: 25, parallax: 26 },
  { id: 'celB', tag: 'Z04 B-CEL', label: 'Figure B13', src: 'assets/img/layers/c230-cel-b.webp', zExploded: 70, parallax: 34 },
  { id: 'fg', tag: 'Z05 FG', label: 'FG Grass', src: 'assets/img/layers/c230-fg.webp', zExploded: 118, parallax: 44 },
];

export default function MultiPlaneStage({ t }) {
  const [exploded, setExploded] = useState(false);
  const [visible, setVisible] = useState({ bg: true, mid: true, celA: true, celB: true, fg: true });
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

  const toggleLayer = (id) => {
    setVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="multiplane" data-multiplane className="border-t border-[var(--line)]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-num mb-1 block text-[0.68rem] font-bold tracking-[0.14em] text-[var(--acid-text)]">
              002 // Z-DEPTH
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
            onClick={() => setExploded((v) => !v)}
            className={cn('brutal-btn', exploded ? 'brutal-btn--ink' : 'brutal-btn--signal')}
          >
            {exploded ? t('multiplane.flatten') : t('multiplane.explode')}
          </button>
        </div>

        <div
          className="mp-viewport chamfer-lg relative border border-[var(--line)]"
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
        >
          <div
            ref={stageRef}
            className="mp-scene mx-auto"
            data-exploded={exploded ? 'true' : 'false'}
            style={{
              '--px': 0,
              '--py': 0,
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
                : `calc(var(--py, 0) * ${-layer.parallax * 0.35}px)`;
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
                    'coarse-target font-mono-num inline-flex min-h-[32px] items-center border px-2.5 text-[0.72rem] font-semibold transition-colors',
                    isOn
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                      : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
                  )}
                >
                  {layer.tag}
                </button>
              );
            })}
          </div>
          <span className="text-[0.78rem] text-[var(--ink-muted)]">{t('multiplane.hint')}</span>
        </div>
      </div>
    </section>
  );
}

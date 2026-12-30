import { useCallback, useEffect, useRef, useState } from 'react';
import { Tabs, TabsList, TabsTrigger } from './ui/Tabs';
import { STAGE_KEYS, cn, createSpring, prefersReducedMotion } from '../lib/utils';

export default function CutBreakdown({ t, localized, breakdowns, activeCutId, setActiveCutId }) {
  const activeCuts = breakdowns.filter((b) => b.enabled !== false);
  const cut = activeCuts.find((b) => b.id === activeCutId) || activeCuts[0];

  const availableKeys = STAGE_KEYS.filter((k) => Boolean(cut?.stages?.[k]));
  const [stageA, setStageA] = useState(availableKeys[0] || 'lo');
  const [stageB, setStageB] = useState(availableKeys[availableKeys.length - 1] || 'comp');
  const [mode, setMode] = useState('wipe');
  const [onionOpacity, setOnionOpacity] = useState(50);
  const [splitPct, setSplitPct] = useState(50);
  const [flipped, setFlipped] = useState(false);
  const [pegFlash, setPegFlash] = useState(false);

  const stageRef = useRef(null);
  const draggingRef = useRef(false);
  const splitSpring = useRef(null);
  const onionSpring = useRef(null);

  useEffect(() => {
    const keys = STAGE_KEYS.filter((k) => Boolean(cut?.stages?.[k]));
    if (!keys.length) return;
    setStageA((prev) => (keys.includes(prev) ? prev : keys[0]));
    setStageB((prev) => (keys.includes(prev) ? prev : keys[keys.length - 1]));
  }, [cut]);

  useEffect(() => {
    splitSpring.current = createSpring(50, {
      stiffness: 320,
      damping: 28,
      precision: 0.08,
      onUpdate: (v) => stageRef.current?.style.setProperty('--split', `${v.toFixed(3)}%`),
    });
    onionSpring.current = createSpring(50, {
      stiffness: 280,
      damping: 26,
      precision: 0.15,
      onUpdate: (v) => stageRef.current?.style.setProperty('--onion-opacity', (v / 100).toFixed(3)),
    });
    return () => {
      splitSpring.current?.stop();
      onionSpring.current?.stop();
    };
  }, []);

  const updateSplit = useCallback((pct, immediate = false) => {
    const clamped = Math.max(2, Math.min(98, Number(pct) || 50));
    setSplitPct(clamped);
    splitSpring.current?.set(clamped, immediate || prefersReducedMotion());
  }, []);

  useEffect(() => {
    onionSpring.current?.set(onionOpacity, prefersReducedMotion());
  }, [onionOpacity]);

  const handleFlip = useCallback(() => {
    setStageA((prevA) => {
      setStageB(prevA);
      return stageB;
    });
    setFlipped((v) => !v);
    if (mode === 'onion' && onionOpacity < 95) setOnionOpacity(100);
    if (!prefersReducedMotion()) {
      setPegFlash(false);
      requestAnimationFrame(() => setPegFlash(true));
    }
  }, [mode, onionOpacity, stageB]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('[data-lightbox]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFlip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleFlip]);

  const updateFromClientX = (clientX) => {
    if (mode === 'onion' || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    if (!r.width) return;
    updateSplit(((clientX - r.left) / r.width) * 100);
  };

  if (!cut) return null;

  const cw = Number(cut.width) || 1400;
  const ch = Number(cut.height) || 933;
  const imgA = cut.stages?.[stageA] || cut.stages?.[availableKeys[0]];
  const imgB = cut.stages?.[stageB] || cut.stages?.[availableKeys[availableKeys.length - 1]];
  const ratioA = mode === 'onion' ? onionOpacity : Math.round(splitPct);
  const ratioB = 100 - ratioA;

  return (
    <section id="breakdown" aria-labelledby="breakdown-title" className="border-t border-[var(--line)]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20 xl:pr-12">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <span className="section-numeral hidden text-[clamp(3.2rem,5.5vw,5rem)] sm:inline-block" aria-hidden="true">
              03
            </span>
            <h2
              id="breakdown-title"
              className="m-0 flex flex-wrap items-baseline gap-2.5 text-[clamp(2rem,3.8vw,3.2rem)] font-black leading-[0.95] tracking-[-0.04em]"
            >
              <span className="font-display">{t('breakdown.title')}</span>
              <span className="font-serif-ed text-[0.72em] font-semibold italic text-[var(--signal-text)]" aria-hidden="true">
                工程
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Tabs value={cut.id} onValueChange={setActiveCutId}>
              <TabsList data-breakdown-cuts aria-label="Select cut">
                {activeCuts.map((item) => (
                  <TabsTrigger key={item.id} value={item.id} className="cut-tab">
                    {localized(item.title)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="flex items-center gap-1" role="group" aria-label="Comparison mode">
              <button
                type="button"
                data-bd-mode="wipe"
                aria-pressed={mode === 'wipe'}
                onClick={() => setMode('wipe')}
                className={cn('brutal-btn min-h-[34px] px-3 text-[0.78rem]', mode === 'wipe' && 'brutal-btn--ink')}
              >
                {t('breakdown.modeWipe')}
              </button>
              <button
                type="button"
                data-bd-mode="onion"
                aria-pressed={mode === 'onion'}
                onClick={() => setMode('onion')}
                className={cn('brutal-btn min-h-[34px] px-3 text-[0.78rem]', mode === 'onion' && 'brutal-btn--ink')}
              >
                {t('breakdown.modeOnion')}
              </button>
              <button
                type="button"
                data-bd-flip
                title="Flip A/B [F]"
                onClick={handleFlip}
                className={cn(
                  'brutal-btn min-h-[34px] px-3 text-[0.78rem]',
                  flipped && 'border-[var(--blue)] bg-[var(--blue-soft)] text-[var(--blue-ink)]'
                )}
              >
                {t('breakdown.flip')}
              </button>
            </div>
          </div>
        </header>

        {/* Asymmetric 72% / 28% Synchronized Mechanical Desk */}
        <div className="grid grid-cols-1 border-y border-[var(--ink)] bg-[var(--bg-elevated)]/92 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="flex flex-col items-center border-b border-[var(--line)] bg-[var(--compare-well)] px-3 pb-3.5 pt-2">
              <div className={cn('pegbar pb-2 text-[var(--ink-muted)] opacity-75', pegFlash && 'pegbar-flash')} aria-hidden="true">
                <svg viewBox="0 0 360 18" width="360" height="18" fill="none">
                  <rect x="34" y="5" width="44" height="8" rx="4" stroke="currentColor" strokeWidth="1.2" />
                  <circle cx="180" cy="9" r="4.5" stroke="currentColor" strokeWidth="1.2" />
                  <rect x="282" y="5" width="44" height="8" rx="4" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </div>

              <div
                ref={stageRef}
                data-compare-stage
                data-mode={mode}
                onPointerDown={(e) => {
                  if (mode === 'onion') return;
                  draggingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (!draggingRef.current) return;
                  updateFromClientX(e.clientX);
                }}
                onPointerUp={(e) => {
                  draggingRef.current = false;
                  try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
                }}
                onPointerCancel={() => { draggingRef.current = false; }}
                style={{
                  '--split': `${splitPct}%`,
                  '--onion-opacity': onionOpacity / 100,
                  '--cut-ratio': `${cw} / ${ch}`,
                  maxWidth: `min(100%, calc(56svh * ${(cw / ch).toFixed(4)}))`,
                  aspectRatio: `${cw} / ${ch}`,
                }}
                className={cn(
                  'relative w-full select-none overflow-hidden border border-[var(--ink)] bg-white touch-pan-y',
                  mode === 'wipe' ? 'cursor-ew-resize' : 'cursor-default',
                  pegFlash && 'chromatic-pulse'
                )}
              >
                <div className="pointer-events-none absolute inset-0">
                  <img
                    data-compare-img-b
                    src={imgB?.src}
                    alt={`${localized(cut.title)} — ${t(`breakdown.stage.${stageB}`)}`}
                    width={cw}
                    height={ch}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div
                  className="pointer-events-none absolute inset-0 z-[2]"
                  style={
                    mode === 'onion'
                      ? { clipPath: 'none', opacity: 'var(--onion-opacity)' }
                      : { clipPath: 'inset(0 calc(100% - var(--split)) 0 0)' }
                  }
                >
                  <img
                    data-compare-img-a
                    src={imgA?.src}
                    alt={`${localized(cut.title)} — ${t(`breakdown.stage.${stageA}`)}`}
                    width={cw}
                    height={ch}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>

                {mode === 'wipe' && (
                  <div
                    className="pointer-events-none absolute bottom-0 top-0 z-[4] w-[2px] -translate-x-px bg-[var(--signal)] shadow-[0_0_0_1px_rgba(255,255,255,0.65)]"
                    style={{ left: 'var(--split)' }}
                  >
                    <div
                      role="slider"
                      tabIndex={0}
                      data-compare-knob
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(splitPct)}
                      aria-label={t('breakdown.sliderAria')}
                      onKeyDown={(e) => {
                        const step = e.shiftKey ? 10 : 4;
                        if (e.key === 'ArrowLeft') { e.preventDefault(); updateSplit(splitPct - step); }
                        else if (e.key === 'ArrowRight') { e.preventDefault(); updateSplit(splitPct + step); }
                        else if (e.key === 'Home') { e.preventDefault(); updateSplit(2); }
                        else if (e.key === 'End') { e.preventDefault(); updateSplit(98); }
                      }}
                      className="pointer-events-auto absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center border-2 border-[var(--ink)] bg-[var(--signal)] text-[0.82rem] font-bold text-white"
                    >
                      ⇆
                    </div>
                  </div>
                )}

                <span
                  data-compare-badge-a
                  className="pointer-events-none absolute bottom-2.5 left-2.5 z-[3] bg-[var(--signal)] px-2.5 py-1 text-[0.72rem] font-bold text-[var(--signal-ink)]"
                >
                  {t(`breakdown.stage.${stageA}`)}
                </span>
                <span
                  data-compare-badge-b
                  className="pointer-events-none absolute bottom-2.5 right-2.5 z-[3] border border-white/35 bg-[#06070b]/90 px-2.5 py-1 text-[0.72rem] font-bold text-white"
                >
                  {t(`breakdown.stage.${stageB}`)}
                </span>
              </div>
            </div>

            {mode === 'onion' && (
              <div data-onion-bar className="flex items-center gap-4 border-b border-[var(--line)] px-3 py-2.5">
                <label htmlFor="onion-range" className="whitespace-nowrap text-[0.78rem] font-semibold text-[var(--ink-soft)]">
                  {t('breakdown.opacityLabel')}
                </label>
                <input
                  id="onion-range"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={onionOpacity}
                  data-onion-range
                  aria-label={t('breakdown.opacityAria')}
                  onChange={(e) => setOnionOpacity(parseInt(e.target.value, 10) || 0)}
                  className="brutal-range max-w-[360px] flex-1"
                />
                <span data-onion-val className="font-mono-num min-w-[3.6ch] text-right text-[0.78rem] font-bold text-[var(--blue)]">
                  {onionOpacity}%
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 px-2 py-3.5 sm:grid-cols-2 lg:pr-5">
              <div>
                <span className="mb-1.5 block text-[0.72rem] font-bold text-[var(--ink-muted)]">
                  {t('breakdown.layerA')}
                </span>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Left stage" data-stage-a-group>
                  {STAGE_KEYS.map((key) => {
                    const exists = Boolean(cut.stages?.[key]);
                    const active = stageA === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={!exists}
                        aria-pressed={active}
                        onClick={() => setStageA(key)}
                        className={cn(
                          'coarse-target inline-flex min-h-[32px] items-center border px-2.5 text-[0.76rem] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-35',
                          active
                            ? 'border-[var(--signal)] bg-[var(--signal)] text-[var(--signal-ink)]'
                            : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--signal)] hover:text-[var(--ink)]'
                        )}
                      >
                        {exists ? t(`breakdown.stage.${key}`) : `${t(`breakdown.stage.${key}`)} (${t('breakdown.stageUnavailable')})`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[0.72rem] font-bold text-[var(--ink-muted)]">
                  {t('breakdown.layerB')}
                </span>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Right stage" data-stage-b-group>
                  {STAGE_KEYS.map((key) => {
                    const exists = Boolean(cut.stages?.[key]);
                    const active = stageB === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={!exists}
                        aria-pressed={active}
                        onClick={() => setStageB(key)}
                        className={cn(
                          'coarse-target inline-flex min-h-[32px] items-center border px-2.5 text-[0.76rem] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-35',
                          active
                            ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                            : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                        )}
                      >
                        {exists ? t(`breakdown.stage.${key}`) : `${t(`breakdown.stage.${key}`)} (${t('breakdown.stageUnavailable')})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <aside aria-label="Cut specification sheet" className="flex flex-col gap-5 border-t border-[var(--line)] p-5 lg:border-l lg:border-t-0">
            {/* Synchronized Mechanical Split Ratio Gauge */}
            <div data-bd-ratio className="border-b border-[var(--line)] pb-4">
              <div className="font-mono-num mb-1.5 flex items-center justify-between text-[0.68rem] font-bold">
                <span className="text-[var(--ink-muted)]">{t('breakdown.ratioLabel')}</span>
                <span className="text-[var(--signal-text)]">A {ratioA}% / B {ratioB}%</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden border border-[var(--ink)] bg-[var(--bg-subtle)]">
                <div
                  className="h-full bg-[var(--signal)] transition-all duration-100"
                  style={{ width: `${ratioA}%` }}
                />
                <div
                  className="h-full bg-[var(--ink)] transition-all duration-100"
                  style={{ width: `${ratioB}%` }}
                />
              </div>
            </div>

            <dl className="m-0 grid grid-cols-2 gap-4 lg:grid-cols-1">
              <div className="border-b border-[var(--line)] pb-3">
                <dt className="mb-1 text-[0.72rem] font-medium text-[var(--ink-muted)]">{t('breakdown.specFps')}</dt>
                <dd data-bd-fps className="font-mono-num m-0 text-[0.88rem] font-bold">{cut.specs?.fps || '—'}</dd>
              </div>
              <div className="border-b border-[var(--line)] pb-3">
                <dt className="mb-1 text-[0.72rem] font-medium text-[var(--ink-muted)]">{t('breakdown.specCels')}</dt>
                <dd data-bd-cels className="m-0 text-[0.88rem] font-bold">{localized(cut.specs?.cels) || '—'}</dd>
              </div>
              <div className="border-b border-[var(--line)] pb-3">
                <dt className="mb-1 text-[0.72rem] font-medium text-[var(--ink-muted)]">{t('breakdown.specDuration')}</dt>
                <dd data-bd-duration className="font-mono-num m-0 text-[0.88rem] font-bold">{cut.specs?.duration || '—'}</dd>
              </div>
              <div className="border-b border-[var(--line)] pb-3">
                <dt className="mb-1 text-[0.72rem] font-medium text-[var(--ink-muted)]">{t('breakdown.specTools')}</dt>
                <dd data-bd-tools className="m-0 text-[0.88rem] font-bold">{cut.specs?.tools || '—'}</dd>
              </div>
            </dl>
            <div className="flex flex-col gap-1.5 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">
              <strong className="text-[0.74rem] font-bold text-[var(--ink)]">{t('breakdown.specNote')}</strong>
              <span data-bd-note>{localized(cut.notes) || '—'}</span>
            </div>

            {/* Cobalt-duotone cropped X-sheet inset (snaps to original ink on hover) */}
            <div className="relative mt-auto hidden border border-[var(--ink)] p-1 lg:block" aria-hidden="true">
              <div className="collage-duotone">
                <img
                  src="assets/img/works/xsheet-blink-talk-thumb.webp"
                  alt=""
                  width="260"
                  height="88"
                  loading="lazy"
                  decoding="async"
                  className="h-[88px] w-full object-cover"
                  style={{ objectPosition: 'center 22%' }}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

import { memo, useEffect, useRef, useState } from 'react';
import { Tabs, TabsList, TabsTrigger } from './ui/Tabs';
import { cn, createSpring, prefersReducedMotion } from '../lib/utils';
import { IconArrowUpRight, IconPlay } from './ui/Icons';

const PREVIEW_W = 420;
const PREVIEW_H = 245;

const GridCard = memo(function GridCard({ item, idx, t, localized, onOpen }) {
  const [hovering, setHovering] = useState(false);

  return (
    <button
      type="button"
      data-work-id={item.id}
      onClick={onOpen}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch' && !prefersReducedMotion() && item.type === 'video') {
          setHovering(true);
        }
      }}
      onPointerLeave={() => setHovering(false)}
      className="work-card group flex flex-col bg-transparent p-0 text-left transition-opacity duration-200"
    >
      <div
        className="work-card__media reticle-frame relative aspect-[16/10] w-full overflow-hidden border border-[var(--line-strong)] bg-[var(--bg-elevated)] transition-colors group-hover:border-[var(--signal)]"
        style={item.thumbBg ? { background: item.thumbBg } : undefined}
      >
        <span className="font-mono-num absolute left-2 top-2 z-[2] bg-[var(--ink)] px-1.5 py-0.5 text-[0.62rem] font-bold text-[var(--bg)]">
          {String(idx + 1).padStart(2, '0')}
        </span>

        <img
          src={item.thumb}
          alt={localized(item.title)}
          width="800"
          height="500"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          style={{
            objectPosition: item.thumbPos || undefined,
            objectFit: item.thumbFit || undefined,
          }}
        />
        {hovering && item.type === 'video' && (
          <video
            src={item.src}
            muted
            loop
            autoPlay
            playsInline
            className="absolute inset-0 z-[1] h-full w-full"
            style={{
              objectFit: item.thumbFit || 'cover',
              background: item.thumbBg || undefined,
            }}
          />
        )}
        {item.type === 'video' && (
          <span className="font-mono-num absolute right-2 top-2 z-[2] inline-flex items-center gap-1 bg-[var(--signal)] px-2 py-0.5 text-[0.64rem] font-bold text-[var(--signal-ink)]">
            <IconPlay size={9} />
            {t('works.videoBadge').replace(/^▶\s*/, '')}
          </span>
        )}
      </div>

      <div className="grid gap-1 pt-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="m-0 text-[0.94rem] font-bold leading-snug tracking-tight text-[var(--ink)] group-hover:text-[var(--signal-text)]">
            {localized(item.title)}
          </h3>
          <span className="font-mono-num shrink-0 text-[0.74rem] text-[var(--ink-muted)]">{item.year}</span>
        </div>
        <div className="flex items-baseline justify-between gap-3 text-[0.78rem] text-[var(--ink-muted)]">
          <span>{localized(item.role)}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[var(--ink-soft)]">
            {t('works.openHint')} <IconArrowUpRight size={12} className="link-arrow" />
          </span>
        </div>
      </div>
    </button>
  );
});

export default function WorksArchive({
  t,
  localized,
  works,
  activeFilter,
  setActiveFilter,
  onOpenWork,
}) {
  const [viewMode, setViewMode] = useState('index');
  const [hoveredItem, setHoveredItem] = useState(null);
  const previewRef = useRef(null);
  const lastCursorRef = useRef({ x: 320, y: 320 });
  const sx = useRef(null);
  const sy = useRef(null);
  const rot = useRef(null);
  const lastX = useRef(0);

  const filtered = activeFilter === 'all' ? works : works.filter((w) => w.category === activeFilter);

  useEffect(() => {
    sx.current = createSpring(100, {
      stiffness: 260,
      damping: 24,
      precision: 0.4,
      onUpdate: (v) => previewRef.current && (previewRef.current.style.transform = `translate3d(${v.toFixed(1)}px, ${(sy.current?.get() || 0).toFixed(1)}px, 0) rotate(${(rot.current?.get() || 0).toFixed(2)}deg)`),
    });
    sy.current = createSpring(100, {
      stiffness: 260,
      damping: 24,
      precision: 0.4,
      onUpdate: (v) => previewRef.current && (previewRef.current.style.transform = `translate3d(${(sx.current?.get() || 0).toFixed(1)}px, ${v.toFixed(1)}px, 0) rotate(${(rot.current?.get() || 0).toFixed(2)}deg)`),
    });
    rot.current = createSpring(0, {
      stiffness: 220,
      damping: 22,
      precision: 0.05,
    });
    return () => {
      sx.current?.stop();
      sy.current?.stop();
      rot.current?.stop();
    };
  }, []);

  const positionPreview = (clientX, clientY, immediate = false) => {
    lastCursorRef.current = { x: clientX, y: clientY };
    const pad = 16;
    const rawX = clientX + 26;
    const maxX = Math.max(pad, window.innerWidth - PREVIEW_W - pad);
    const clampedX = Math.max(pad, Math.min(maxX, rawX > maxX ? clientX - PREVIEW_W - 26 : rawX));
    const maxY = Math.max(pad, window.innerHeight - PREVIEW_H - pad);
    const clampedY = Math.max(pad, Math.min(maxY, clientY - PREVIEW_H / 2));

    const vx = clientX - lastX.current;
    lastX.current = clientX;
    rot.current?.set(Math.max(-2.6, Math.min(2.6, vx * 0.095)), immediate);
    sx.current?.set(clampedX, immediate);
    sy.current?.set(clampedY, immediate);
    if (immediate && previewRef.current) {
      previewRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) rotate(0deg)`;
    }
  };

  useEffect(() => {
    if (hoveredItem && previewRef.current) {
      positionPreview(lastCursorRef.current.x, lastCursorRef.current.y, true);
    }
  }, [hoveredItem]);

  return (
    <section id="works" aria-labelledby="works-title" className="border-t border-[var(--line)]">
      <div className="checker-strip" aria-hidden="true" />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20 xl:pr-12">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <span className="section-numeral hidden text-[clamp(3.2rem,5.5vw,5rem)] sm:inline-block" aria-hidden="true">
              04
            </span>
            <h2
              id="works-title"
              className="m-0 flex flex-wrap items-baseline gap-2.5 text-[clamp(2rem,3.8vw,3.2rem)] font-black leading-[0.95] tracking-[-0.04em]"
            >
              <span className="font-display">{t('works.title')}</span>
              <span className="font-serif-ed text-[0.72em] font-semibold italic text-[var(--signal-text)]" aria-hidden="true">
                作画
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Tabs value={activeFilter} onValueChange={setActiveFilter}>
              <TabsList data-filter-bar aria-label="Filter works by role">
                {['all', 'layout', 'genga', 'douga-paint'].map((cat) => (
                  <TabsTrigger key={cat} value={cat} data-filter={cat} className="filter-btn">
                    {t(`works.filter.${cat}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="hidden items-center border border-[var(--ink)] bg-[var(--bg-elevated)] md:inline-flex" role="group" aria-label="View mode">
              <button
                type="button"
                data-view-btn="index"
                aria-pressed={viewMode === 'index'}
                onClick={() => setViewMode('index')}
                className={cn(
                  'min-h-[34px] px-3 text-[0.76rem] font-bold transition-colors',
                  viewMode === 'index'
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                )}
              >
                {t('works.viewIndex')}
              </button>
              <button
                type="button"
                data-view-btn="grid"
                aria-pressed={viewMode === 'grid'}
                onClick={() => {
                  setHoveredItem(null);
                  setViewMode('grid');
                }}
                className={cn(
                  'min-h-[34px] border-l border-[var(--line)] px-3 text-[0.76rem] font-bold transition-colors',
                  viewMode === 'grid'
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                )}
              >
                {t('works.viewGrid')}
              </button>
            </div>
          </div>
        </header>

        {/* Desktop X-Sheet Index (Solid Klein Blue block sweep -> white text on hover!) */}
        <div
          data-works-index
          data-active-filter={activeFilter}
          className={cn('works-index border-t border-[var(--ink)] bg-[var(--bg-elevated)]/82', viewMode === 'index' ? 'hidden md:block' : 'hidden')}
          onPointerMove={(e) => {
            if (hoveredItem && !prefersReducedMotion() && e.pointerType !== 'touch') {
              positionPreview(e.clientX, e.clientY, false);
            }
          }}
          onPointerLeave={() => setHoveredItem(null)}
        >
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              data-work-id={item.id}
              onClick={() => onOpenWork(filtered, idx)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'touch' || prefersReducedMotion()) return;
                lastX.current = e.clientX;
                setHoveredItem(item);
                positionPreview(e.clientX, e.clientY, true);
              }}
              onFocus={() => setHoveredItem(item)}
              onBlur={() => setHoveredItem(null)}
              className="work-row group grid w-full grid-cols-[44px_minmax(0,1fr)_190px_165px_84px_24px] items-center gap-4 border-b border-[var(--line)] px-3 py-5 text-left"
            >
              <span className="font-mono-num text-[0.78rem] font-bold text-[var(--signal-text)]">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="font-display text-[clamp(1.1rem,1.8vw,1.62rem)] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] group-hover:translate-x-3">
                {localized(item.title)}
              </span>
              <span className="truncate text-[0.82rem] font-medium text-[var(--ink-soft)]">
                {localized(item.role)}
              </span>
              <span className="truncate text-[0.78rem] text-[var(--ink-muted)]">
                {item.tools}
              </span>
              <span className="font-mono-num flex items-center justify-end gap-2 text-[0.74rem] text-[var(--ink-muted)]">
                {item.type === 'video' && (
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--blue)]">
                    <IconPlay size={9} /> 24
                  </span>
                )}
                <span>{item.year}</span>
              </span>
              <span className="flex justify-end text-[var(--ink-soft)]">
                <IconArrowUpRight size={14} className="link-arrow" />
              </span>
            </button>
          ))}
        </div>

        {/* Asymmetric Collage Grid View */}
        <div
          data-works-grid
          data-active-filter={activeFilter}
          className={cn(
            'works-grid-view grid grid-cols-12 gap-x-5 gap-y-9',
            viewMode === 'grid' ? 'grid' : 'grid md:hidden'
          )}
        >
          {filtered.map((item, idx) => (
            <GridCard
              key={item.id}
              item={item}
              idx={idx}
              t={t}
              localized={localized}
              onOpen={() => onOpenWork(filtered, idx)}
            />
          ))}
        </div>
      </div>

      {/* Floating Cursor-Following Live 24fps Cinema Preview with Collage Corner Anchors */}
      {hoveredItem && viewMode === 'index' && (
        <div
          ref={previewRef}
          data-floating-preview
          aria-hidden="true"
          className="floating-preview hidden md:block"
        >
          <span className="floating-preview__anchor floating-preview__anchor--tl" />
          <span className="floating-preview__anchor floating-preview__anchor--br" />
          <div className="floating-preview__inner" style={{ background: hoveredItem.thumbBg || '#06070b' }}>
            <img
              src={hoveredItem.thumb}
              alt=""
              className="h-full w-full"
              style={{ objectFit: hoveredItem.thumbFit || 'cover' }}
            />
            {hoveredItem.type === 'video' && (
              <video
                key={hoveredItem.src}
                src={hoveredItem.src}
                muted
                loop
                autoPlay
                playsInline
                className="absolute inset-0 z-[1] h-full w-full"
                style={{
                  objectFit: hoveredItem.thumbFit || 'cover',
                  background: hoveredItem.thumbBg || undefined,
                }}
              />
            )}
            <span className="font-mono-num absolute bottom-0 left-0 right-0 z-[2] flex items-center justify-between bg-[#06070b]/92 px-2.5 py-1 text-[0.68rem] font-bold text-white">
              <span className="truncate">{localized(hoveredItem.role)}</span>
              <span className="text-[#82a6ff]">{hoveredItem.year}</span>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

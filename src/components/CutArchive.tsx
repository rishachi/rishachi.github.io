import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Film } from 'lucide-react';
import { CUTS, CutCategory, CutEntry } from '../data/cuts';
import { Lang, UI_COPY } from '../data/i18n';
import { EASE_ANIME_SNAP, Flip, gsap } from '../lib/gsap';

interface CutArchiveProps {
  onSelectCut: (cut: CutEntry, flipState: Flip.FlipState) => void;
  lang: Lang;
}

type FilterKey = 'all' | CutCategory;

export function CutArchive({ onSelectCut, lang }: CutArchiveProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFlipRef = useRef<Flip.FlipState | null>(null);

  const copy = UI_COPY[lang].archive;
  const visibleCuts =
    filter === 'all' ? CUTS : CUTS.filter((c) => c.category === filter);

  const filters: { key: FilterKey; label: string }[] = [
    { key: 'all', label: copy.filterAll },
    { key: 'genga-lo', label: copy.filterGenga },
    { key: 'douga-shiage', label: copy.filterDouga },
    { key: 'satsuei-rd', label: copy.filterSatsuei },
  ];

  const handleFilterChange = (nextFilter: FilterKey) => {
    if (nextFilter === filter) return;
    if (gridRef.current) {
      pendingFlipRef.current = Flip.getState(
        gridRef.current.querySelectorAll('[data-cut-card]'),
      );
    }
    setFilter(nextFilter);
  };

  useLayoutEffect(() => {
    const state = pendingFlipRef.current;
    if (!state) return;
    pendingFlipRef.current = null;

    Flip.from(state, {
      duration: 0.48,
      ease: EASE_ANIME_SNAP,
      stagger: 0.04,
      absolute: true,
      nested: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.35, ease: EASE_ANIME_SNAP },
        ),
      onLeave: (elements) =>
        gsap.to(elements, { opacity: 0, scale: 0.96, duration: 0.25 }),
    });
  }, [filter]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(card, {
      rotateY: nx * 5.5,
      rotateX: -ny * 4.5,
      transformPerspective: 1100,
      duration: 0.28,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleCardPointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    gsap.to(e.currentTarget, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleOpenCut = (cut: CutEntry, cardEl: HTMLElement) => {
    const targetMedia =
      cardEl.querySelector(`[data-flip-id="${cut.id}"]`) ?? cardEl;
    const flipState = Flip.getState(targetMedia, { simple: true });
    onSelectCut(cut, flipState);
  };

  return (
    <section
      id="archive"
      data-stage-label="04 CUT ARCHIVE // 作画アーカイブ"
      className="border-b border-[var(--border-grid)] bg-[var(--bg-surface)]/35"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        {/* Section Header + GSAP Flip Filter Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[var(--border-grid)] items-end">
          <div className="lg:col-span-6">
            <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)] font-bold mb-2">
              {copy.kicker}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink-primary)]">
              {copy.title}
            </h2>
          </div>

          <div className="lg:col-span-6 flex flex-wrap lg:justify-end gap-2 font-mono-tech text-xs">
            {filters.map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  data-filter-btn={item.key}
                  onClick={() => handleFilterChange(item.key)}
                  aria-pressed={active}
                  className={`px-3.5 py-2 border font-bold uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-[var(--ink-primary)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-[var(--border-grid)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric 12-Column Swiss Cut Bag Grid */}
        <div
          ref={gridRef}
          className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {visibleCuts.map((cut) => {
            const colSpanClass =
              filter !== 'all'
                ? 'lg:col-span-6'
                : cut.layoutSpan === 'wide'
                  ? 'lg:col-span-7'
                  : 'lg:col-span-5';

            return (
              <article
                key={cut.id}
                data-cut-card={cut.id}
                onPointerMove={handleCardPointerMove}
                onPointerLeave={handleCardPointerLeave}
                onClick={(e) => handleOpenCut(cut, e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenCut(cut, e.currentTarget);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Open production breakdown sheet for ${cut.title[lang]}`}
                data-cursor="flip"
                className={`${colSpanClass} group border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-highlight)] transition-colors flex flex-col justify-between text-left cursor-pointer will-change-transform`}
              >
                <header className="grid grid-cols-2 sm:grid-cols-4 border-b border-[var(--border-grid)] font-mono-tech text-[10px] uppercase bg-[var(--bg-surface)]">
                  <div className="p-2.5 border-b sm:border-b-0 border-r border-[var(--border-grid)]">
                    <span className="block text-[var(--ink-muted)] text-[9px]">CUT #</span>
                    <strong className="text-[var(--ink-primary)] font-bold">
                      {cut.displayCode}
                    </strong>
                  </div>
                  <div className="p-2.5 border-b sm:border-b-0 sm:border-r border-[var(--border-grid)]">
                    <span className="block text-[var(--ink-muted)] text-[9px]">FRAMES</span>
                    <strong className="text-[var(--accent-highlight)] font-bold">
                      {cut.framesLabel}
                    </strong>
                  </div>
                  <div className="p-2.5 border-r border-[var(--border-grid)]">
                    <span className="block text-[var(--ink-muted)] text-[9px]">{copy.roleLabel}</span>
                    <strong className="text-[var(--ink-primary)] truncate block">
                      {cut.categoryLabel[lang]}
                    </strong>
                  </div>
                  <div className="p-2.5">
                    <span className="block text-[var(--ink-muted)] text-[9px]">SOFTWARE</span>
                    <strong className="text-[var(--ink-secondary)] truncate block">
                      {cut.software[0]}
                    </strong>
                  </div>
                </header>

                <div
                  data-flip-id={cut.id}
                  className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-grid)] bg-[#111113]"
                >
                  {cut.video ? (
                    <video
                      src={cut.video}
                      poster={cut.thumbnail}
                      muted
                      loop
                      playsInline
                      autoPlay
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <img
                      src={cut.thumbnail}
                      alt={cut.title[lang]}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}

                  <div className="pointer-events-none absolute top-3 left-3 px-2 py-1 bg-[#111113]/90 text-[#F4F2EC] font-mono-tech text-[10px] tracking-wider border border-white/20">
                    {cut.cutCode}
                  </div>

                  <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 bg-[#F4F2EC] text-[#111113] font-mono-tech text-[10px] font-bold uppercase opacity-90 group-hover:bg-[#DC2626] group-hover:text-white transition-colors">
                    <Film className="w-3 h-3" />
                    <span>{copy.openSheet}</span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div
                      className="font-mono-tech text-[11px] text-[var(--accent-kagen)] font-medium mb-1"
                      lang="ja"
                    >
                      {cut.jpTitle}
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)] group-hover:text-[var(--accent-highlight)] transition-colors">
                      {cut.title[lang]}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {cut.summary[lang]}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-grid)] flex items-center justify-between gap-3 font-mono-tech text-[11px]">
                    <span className="text-[var(--ink-muted)] truncate">
                      {cut.contribution[lang]}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--ink-primary)] shrink-0">
                      <span>{copy.inspectLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

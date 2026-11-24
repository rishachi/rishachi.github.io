import { useEffect, useRef } from 'react';
import { ArrowUpRight, Play, Layers } from 'lucide-react';
import { ARTIST_PROFILE, DISCIPLINES, SHOWREEL_CUES } from '../data/profile';
import { Lang, UI_COPY } from '../data/i18n';
import { EASE_ANIME_SNAP, gsap } from '../lib/gsap';

interface HeroSectionProps {
  ready: boolean;
  lang: Lang;
  velocitySubscriberRef: React.MutableRefObject<((velocity: number) => void) | null>;
}

export function HeroSection({ ready, lang, velocitySubscriberRef }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const line1Ref = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);
  const line3Ref = useRef<HTMLDivElement>(null);

  const copy = UI_COPY[lang];

  // Subscribe display typography directly to Lenis scroll velocity via quickTo (zero React re-renders)
  useEffect(() => {
    const l1 = line1Ref.current;
    const l2 = line2Ref.current;
    const l3 = line3Ref.current;
    if (!l1 || !l2 || !l3) return;

    const skew1 = gsap.quickTo(l1, 'skewX', { duration: 0.25, ease: 'power3.out' });
    const skew2 = gsap.quickTo(l2, 'skewX', { duration: 0.25, ease: 'power3.out' });
    const shift1 = gsap.quickTo(l1, 'x', { duration: 0.25, ease: 'power3.out' });
    const shift2 = gsap.quickTo(l2, 'x', { duration: 0.25, ease: 'power3.out' });
    const shift3 = gsap.quickTo(l3, 'x', { duration: 0.25, ease: 'power3.out' });

    velocitySubscriberRef.current = (velocity: number) => {
      const clampedSkew = Math.max(-5.5, Math.min(5.5, velocity * 0.16));
      const clampedShift = Math.max(-22, Math.min(22, velocity * 0.42));
      skew1(-clampedSkew);
      skew2(clampedSkew * 0.85);
      shift1(clampedShift);
      shift2(-clampedShift * 0.65);
      shift3(clampedShift * 0.4);
    };

    return () => {
      velocitySubscriberRef.current = null;
    };
  }, [velocitySubscriberRef]);

  // Crisp shutter reveal once 24fps X-Sheet preloader finishes
  useEffect(() => {
    if (!ready) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-shutter]', {
        clipPath: 'inset(0% 0% 100% 0%)',
        y: 18,
        duration: 0.65,
        stagger: 0.06,
        ease: EASE_ANIME_SNAP,
        clearProps: 'clipPath,transform',
      });
    }, heroRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      id="top"
      ref={heroRef}
      data-stage-label="00 DESK HERO // 原画・撮影"
      className="relative pt-[52px] border-b border-[var(--border-grid)] paper-blueprint-bg"
    >
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-52px)]">
        {/* Col 1: Vertical Japanese Production Strip */}
        <aside
          aria-label="Production disciplines"
          className="hidden lg:flex lg:col-span-1 flex-col justify-between items-center py-8 border-r border-[var(--border-grid)] bg-[var(--bg-surface)]/45 font-mono-tech"
        >
          <span className="text-[10px] tracking-[0.25em] text-[var(--ink-muted)] writing-vertical">
            DESK // NO. 001
          </span>

          <ul className="flex flex-col items-center gap-6">
            {DISCIPLINES.slice(0, 4).map((d) => (
              <li
                key={d.id}
                className="flex flex-col items-center gap-1.5 text-[11px] font-bold tracking-widest"
              >
                <span className="writing-vertical text-[var(--ink-primary)]" lang="ja">
                  {d.jp}
                </span>
                <span className="text-[9px] text-[var(--accent-kagen)]">{d.en.split(' ')[0]}</span>
              </li>
            ))}
          </ul>

          <span className="w-2 h-2 bg-[var(--accent-highlight)]" aria-hidden="true" />
        </aside>

        {/* Col 2–8: Velocity-Driven Swiss Display Typography & Desk Actions */}
        <div className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-[var(--border-grid)]">
          {/* Status Header */}
          <div
            data-hero-shutter
            className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[var(--border-grid)] font-mono-tech text-[11px] uppercase tracking-wider"
          >
            <div className="inline-flex items-center gap-2 px-2.5 py-1 border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
              <span className="w-2 h-2 bg-[#16A34A]" />
              <span className="font-bold text-[var(--ink-primary)]" data-hero-availability>
                {ARTIST_PROFILE.availability[lang]}
              </span>
            </div>
            <span className="text-[var(--ink-secondary)] font-medium" lang="ja">
              {ARTIST_PROFILE.availabilityShortJp}
            </span>
          </div>

          {/* Velocity-Skewed Oversized Title Block */}
          <div className="py-8 sm:py-12 overflow-hidden select-none">
            <div data-hero-shutter className="mb-3 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-kagen)] font-bold">
              {copy.hero.eyebrowPrefix} — {ARTIST_PROFILE.location[lang]}
            </div>

            <div
              ref={line1Ref}
              data-hero-shutter
              className="will-change-transform font-syne text-[clamp(3.6rem,11vw,8.6rem)] font-extrabold leading-[0.86] tracking-[-0.04em] text-[var(--ink-primary)]"
            >
              RiSH
            </div>

            <div
              ref={line2Ref}
              data-hero-shutter
              className="will-change-transform mt-2 font-display text-[clamp(2rem,5.2vw,4.5rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[var(--ink-primary)]"
            >
              {ARTIST_PROFILE.fullName}
            </div>

            <div
              ref={line3Ref}
              data-hero-shutter
              className="will-change-transform mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono-tech text-sm sm:text-lg font-bold tracking-tight"
            >
              <span className="px-2 py-0.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)]">
                {ARTIST_PROFILE.role[lang]}
              </span>
              <span className="text-[var(--accent-highlight)]" lang="ja">
                ({ARTIST_PROFILE.roleSubJp})
              </span>
            </div>

            <p
              data-hero-shutter
              className="mt-6 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]"
            >
              {ARTIST_PROFILE.summary[lang]}
            </p>
          </div>

          {/* Bottom Desk Controls & Studio Quick Specs */}
          <div
            data-hero-shutter
            className="pt-5 border-t border-[var(--border-grid)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#scrubber"
                data-magnetic
                data-cursor="scrub"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-highlight)] hover:text-white transition-colors font-mono-tech text-xs font-bold uppercase tracking-wider"
              >
                <Layers className="w-4 h-4" />
                <span>{copy.hero.openScrubber}</span>
              </a>

              <a
                href="#archive"
                data-magnetic
                data-cursor="flip"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent-kagen)] transition-colors font-mono-tech text-xs font-bold uppercase tracking-wider"
              >
                <span>{copy.hero.cutArchiveBtn}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="flex items-center gap-4 font-mono-tech text-[11px] uppercase tracking-wider">
              <a
                href={ARTIST_PROFILE.links.keyframeStaffList}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-kagen)]"
              >
                {copy.hero.staffListLabel} ↗
              </a>
              <a
                href={ARTIST_PROFILE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-kagen)]"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </div>

        {/* Col 9–12: Back-lit Showreel, Breakdown Cues & Pipeline Index */}
        <div className="lg:col-span-4 flex flex-col justify-between p-5 sm:p-8 bg-[var(--bg-surface)]/35 gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-grid)] font-mono-tech text-[11px] uppercase tracking-wider">
            <span className="flex items-center gap-2 font-bold">
              <span className="w-2 h-2 bg-[var(--accent-highlight)] animate-pulse" />
              {copy.hero.reelTag}
            </span>
            <span className="text-[var(--ink-muted)]">CUT 004 · SHINKAI TEST</span>
          </div>

          {/* Physical Lightbox Showreel Card */}
          <div className="flex flex-col gap-3">
            <div
              data-cursor="play"
              className="ban-sang-surface relative border border-[var(--border-strong)] overflow-hidden"
            >
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-black/15 font-mono-tech text-[10px] tracking-widest text-black/75 bg-[#EAE7DF]">
                <span>PEG-BAR: 35MM ACME</span>
                <span>1920×1080 · 24K</span>
              </div>

              <div className="relative aspect-[16/10] bg-[#111113]">
                <video
                  src="/assets/video/shinkai-cut-1.mp4"
                  poster="/assets/img/douga/poster-final.webp"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-4 border border-white/25" />
                <span className="pointer-events-none absolute top-2 right-2 px-1.5 py-0.5 bg-[#111113]/85 text-[#F4F2EC] font-mono-tech text-[9px] tracking-widest border border-white/20">
                  ● AUTO REEL
                </span>
              </div>

              <div className="p-3 flex items-center justify-between bg-[#F4F2EC] border-t border-black/15 gap-2">
                <div className="min-w-0">
                  <div className="font-mono-tech text-[10px] text-black/60 uppercase truncate">
                    {copy.hero.reelSubtitle}
                  </div>
                  <div className="font-display text-sm font-bold text-[#111113] truncate">
                    {copy.hero.reelTitle}
                  </div>
                </div>
                <a
                  href={ARTIST_PROFILE.links.youtubeShowreel}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  data-cursor="play"
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#111113] text-[#F4F2EC] hover:bg-[#DC2626] transition-colors font-mono-tech text-[10px] font-bold uppercase tracking-wider shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{copy.hero.fullReelBtn}</span>
                </a>
              </div>
            </div>

            {/* Interactive Showreel Breakdown Cue List */}
            <div className="border border-[var(--border-grid)] bg-[var(--bg-elevated)] divide-y divide-[var(--border-grid)] font-mono-tech text-[10px]">
              <div className="px-3 py-1.5 bg-[var(--bg-surface)] text-[var(--ink-muted)] font-bold tracking-widest uppercase">
                {copy.hero.cuesHeading}
              </div>
              {SHOWREEL_CUES.map((cue) => (
                <a
                  key={cue.id}
                  href={cue.href}
                  target={cue.external ? '_blank' : undefined}
                  rel={cue.external ? 'noopener noreferrer' : undefined}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-canvas)] transition-colors"
                >
                  <span className="font-bold text-[var(--accent-highlight)] shrink-0">
                    [{cue.index}]
                  </span>
                  <span className="flex-1 truncate">{cue.label[lang]}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Compact 5-Discipline Production Index */}
          <div className="border border-[var(--border-grid)] bg-[var(--bg-elevated)] divide-y divide-[var(--border-grid)] font-mono-tech text-[11px]">
            <div className="px-3 py-2 flex items-center justify-between text-[10px] text-[var(--ink-muted)] uppercase tracking-widest">
              <span>{copy.hero.deskIndexLabel}</span>
              <span>CSP EX / PAINTMAN / AE</span>
            </div>
            {DISCIPLINES.map((item) => (
              <div key={item.id} className="px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--ink-primary)] shrink-0">
                  {item.code}
                </span>
                <span className="text-[var(--ink-muted)] text-[10px] truncate text-right">
                  {item.summary[lang]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

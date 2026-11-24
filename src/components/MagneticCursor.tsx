import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

const CURSOR_LABELS: Record<string, string> = {
  scrub: '[SCRUB]',
  xray: '[X-RAY]',
  flip: '[FLIP SHEET]',
  play: '[PLAY]',
  lightbox: '[LIGHTBOX]',
  daylight: '[DAYLIGHT]',
  cadence: '[KOMA]',
  contact: '[BOOKING]',
  copy: '[COPY]',
  top: '[TOP]',
};

export function MagneticCursor() {
  const reticleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!finePointer) return;

    document.documentElement.classList.add('has-reticle-cursor');

    const reticle = reticleRef.current;
    const labelEl = labelRef.current;
    if (!reticle || !labelEl) return;

    gsap.set(reticle, { xPercent: -50, yPercent: -50, opacity: 0 });
    const xTo = gsap.quickTo(reticle, 'x', { duration: 0.16, ease: 'power3.out' });
    const yTo = gsap.quickTo(reticle, 'y', { duration: 0.16, ease: 'power3.out' });

    let activeMagneticEl: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      reticle.style.opacity = '1';
      xTo(e.clientX);
      yTo(e.clientY);

      if (activeMagneticEl) {
        const rect = activeMagneticEl.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        gsap.to(activeMagneticEl, {
          x: Math.max(-10, Math.min(10, dx)),
          y: Math.max(-6, Math.min(6, dy)),
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorNode = target.closest<HTMLElement>('[data-cursor]');
      const mode = cursorNode?.getAttribute('data-cursor') || '';
      if (mode && CURSOR_LABELS[mode]) {
        reticle.classList.add('is-tagged');
        reticle.setAttribute('data-mode', mode);
        labelEl.textContent = CURSOR_LABELS[mode];
      } else {
        reticle.classList.remove('is-tagged');
        reticle.removeAttribute('data-mode');
        labelEl.textContent = '';
      }

      const mag = target.closest<HTMLElement>('[data-magnetic]');
      if (mag !== activeMagneticEl) {
        if (activeMagneticEl) {
          gsap.to(activeMagneticEl, {
            x: 0,
            y: 0,
            duration: 0.4,
            ease: 'elastic.out(1, 0.5)',
            overwrite: 'auto',
          });
        }
        activeMagneticEl = mag;
      }
    };

    const onLeaveDoc = () => {
      reticle.style.opacity = '0';
      if (activeMagneticEl) {
        gsap.to(activeMagneticEl, { x: 0, y: 0, duration: 0.3 });
        activeMagneticEl = null;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeaveDoc);

    return () => {
      document.documentElement.classList.remove('has-reticle-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseleave', onLeaveDoc);
    };
  }, []);

  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[90] opacity-0 hidden md:flex items-center justify-center transition-opacity duration-150 [&.is-tagged_.reticle-pill]:opacity-100 [&.is-tagged_.reticle-pill]:scale-100 [&.is-tagged_.reticle-ring]:opacity-25 [&[data-mode='xray']_.reticle-pill]:bg-[#D97706] [&[data-mode='xray']_.reticle-pill]:text-[#111113] [&[data-mode='flip']_.reticle-pill]:bg-[#DC2626] [&[data-mode='flip']_.reticle-pill]:text-white [&[data-mode='scrub']_.reticle-pill]:bg-[#1E40AF] [&[data-mode='scrub']_.reticle-pill]:text-white"
    >
      {/* Precision Crosshair */}
      <div className="reticle-ring relative w-7 h-7 flex items-center justify-center transition-opacity duration-150">
        <span className="absolute inset-0 border border-[var(--ink-primary)]/70" />
        <span className="absolute w-3 h-[1px] bg-[var(--accent-highlight)]" />
        <span className="absolute h-3 w-[1px] bg-[var(--accent-highlight)]" />
      </div>

      {/* Contextual Action Label */}
      <span
        ref={labelRef}
        className="reticle-pill absolute left-4 -top-4 px-2 py-0.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-mono-tech text-[10px] font-bold tracking-widest uppercase whitespace-nowrap opacity-0 scale-90 transition-all duration-150 border border-[var(--border-strong)]"
      />
    </div>
  );
}

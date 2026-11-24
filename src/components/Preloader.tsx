import { useEffect, useRef, useState } from 'react';
import { EASE_SHUTTER, gsap } from '../lib/gsap';
import { formatXSheet } from '../lib/timecode';

interface PreloaderProps {
  onComplete: () => void;
}

const SHEET_KEYS = [1, 6, 12, 18, 24] as const;

export function Preloader({ onComplete }: PreloaderProps) {
  const [done, setDone] = useState(false);
  const [frame, setFrame] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setDone(true);
      onComplete();
    };

    const safetyTimer = window.setTimeout(finish, 2200);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setFrame(24);
      const t = window.setTimeout(finish, 180);
      return () => {
        window.clearTimeout(safetyTimer);
        window.clearTimeout(t);
      };
    }

    const ctx = gsap.context(() => {
      const proxy = { f: 1 };
      const tl = gsap.timeline();

      tl.to(proxy, {
        f: 24,
        duration: 0.9,
        ease: 'none',
        onUpdate: () => {
          const current = Math.min(24, Math.max(1, Math.round(proxy.f)));
          setFrame(current);
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${current / 24})`;
          }
        },
      });

      tl.to(
        '[data-preloader-fade]',
        {
          opacity: 0,
          y: -12,
          duration: 0.25,
          ease: 'power2.in',
        },
        '+=0.08',
      );

      tl.to(
        '[data-preloader-col]',
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.65,
          stagger: 0.045,
          ease: EASE_SHUTTER,
          onComplete: finish,
        },
        '-=0.12',
      );
    }, rootRef);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [onComplete]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      data-preloader
      aria-label="Loading 24fps X-Sheet"
      className="fixed inset-0 z-[100] pointer-events-auto select-none"
    >
      {/* 5 Vertical Curtain Shutter Columns */}
      <div className="absolute inset-0 grid grid-cols-5">
        {[0, 1, 2, 3, 4].map((col) => (
          <div
            key={col}
            data-preloader-col
            style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            className="h-full bg-[#111113] border-r border-white/10 last:border-r-0"
          />
        ))}
      </div>

      {/* X-Sheet HUD Content */}
      <div
        data-preloader-fade
        className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-10 text-[#F4F2EC] font-mono-tech"
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-3 text-[11px] tracking-widest uppercase">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 bg-[#DC2626]" />
            <span>TIMINGSHEET // 24FPS X-SHEET</span>
          </div>
          <span className="text-[#D97706]">CUT 001 — DESK INIT</span>
        </div>

        {/* Center 24fps Timecode & Keyframe Marks */}
        <div className="my-auto flex flex-col gap-6 max-w-4xl">
          <div className="flex items-baseline justify-between gap-4 border-b border-white/20 pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/55 mb-2">
                原画・動画・撮影 / PRODUCTION DESK
              </p>
              <div className="font-syne text-6xl sm:text-8xl md:text-[7.5rem] leading-none font-extrabold tracking-tight">
                {formatXSheet(frame)}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-white/55 uppercase tracking-widest mb-1">FRAME</div>
              <div className="text-2xl sm:text-4xl font-bold">
                <span className="text-[#DC2626]">{String(frame).padStart(2, '0')}</span>
                <span className="text-white/35"> / 24</span>
              </div>
            </div>
          </div>

          {/* Mini 24-cell Timesheet Strip */}
          <div className="grid grid-cols-12 sm:grid-cols-24 border border-white/20">
            {Array.from({ length: 24 }, (_, idx) => {
              const f = idx + 1;
              const isKey = (SHEET_KEYS as readonly number[]).includes(f);
              const isPassed = f <= frame;
              return (
                <div
                  key={f}
                  className={`h-8 flex flex-col items-center justify-center border-r border-white/10 last:border-r-0 text-[10px] transition-colors duration-75 ${
                    isPassed
                      ? isKey
                        ? 'bg-[#DC2626] text-white font-bold'
                        : 'bg-[#F4F2EC]/15 text-[#F4F2EC]'
                      : 'text-white/30'
                  }`}
                >
                  <span>{isKey ? '●' : String(f)}</span>
                </div>
              );
            })}
          </div>

          <div className="h-[2px] w-full bg-white/15 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full bg-[#D97706] origin-left scale-x-0"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-3 text-[11px] text-white/60 uppercase tracking-widest">
          <span>RiSH / TRẦN TẤN PHÁT</span>
          <span>1コマ = 1/24 SEC LOCKED</span>
        </div>
      </div>
    </div>
  );
}

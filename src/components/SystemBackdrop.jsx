import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/utils';

const SECTION_KANJI = {
  '001': '映',
  '002': '層',
  '003': '比',
  '004': '作',
  '005': '絡',
};

const BARCODE_BARS = [
  { y: 2, w: 18 },
  { y: 5, w: 9 },
  { y: 8, w: 18 },
  { y: 12, w: 14 },
  { y: 15, w: 18 },
  { y: 19, w: 6 },
  { y: 22, w: 18 },
  { y: 26, w: 11 },
  { y: 30, w: 18 },
  { y: 34, w: 8 },
  { y: 37, w: 18 },
  { y: 41, w: 15 },
  { y: 45, w: 18 },
  { y: 48, w: 7 },
  { y: 52, w: 18 },
  { y: 56, w: 12 },
  { y: 60, w: 18 },
  { y: 64, w: 10 },
];

const XSHEET_TICKS = ['A1///////', '00+01k', '9087_876', 'C230_24F', '01+12k', 'B13_DO', '24FPS', '02+00k', 'C278_GE', 'LO_008'];

export default function SystemBackdrop({ activeCode = '001', activeLabel = 'REEL' }) {
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = prefersReducedMotion();

    let lastY = window.scrollY;
    let vel = 0;
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let rafId = 0;
    let running = true;

    const getScrollProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(1, window.scrollY / max));
    };

    const initialP = getScrollProgress();
    root.style.setProperty('--scroll-p', initialP.toFixed(4));
    root.style.setProperty('--scroll-v', '0');
    root.style.setProperty('--scroll-v-abs', '0');
    root.style.setProperty('--mx', '0');
    root.style.setProperty('--my', '0');
    setScrollPct(Math.round(initialP * 100));

    if (reduced) {
      const onScrollReduced = () => {
        const p = getScrollProgress();
        root.style.setProperty('--scroll-p', p.toFixed(4));
        setScrollPct(Math.round(p * 100));
      };
      window.addEventListener('scroll', onScrollReduced, { passive: true });
      return () => window.removeEventListener('scroll', onScrollReduced);
    }

    const tick = () => {
      if (!running) return;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;

      const p = getScrollProgress();
      if (Math.abs(dy) > 0.2) {
        vel = Math.max(-1, Math.min(1, vel + dy * 0.018));
      }
      vel *= 0.86;
      if (Math.abs(vel) < 0.004) vel = 0;

      mx += (targetMx - mx) * 0.095;
      my += (targetMy - my) * 0.095;

      root.style.setProperty('--scroll-p', p.toFixed(4));
      root.style.setProperty('--scroll-v', vel.toFixed(4));
      root.style.setProperty('--scroll-v-abs', Math.abs(vel).toFixed(4));
      root.style.setProperty('--mx', mx.toFixed(4));
      root.style.setProperty('--my', my.toFixed(4));

      if (Math.abs(vel) > 0.005 || Math.abs(targetMx - mx) > 0.003 || Math.abs(targetMy - my) > 0.003) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (!rafId && running) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      const p = getScrollProgress();
      root.style.setProperty('--scroll-p', p.toFixed(4));
      setScrollPct(Math.round(p * 100));
      kick();
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      targetMx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetMy = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      kick();
    };

    const onResize = () => {
      const p = getScrollProgress();
      root.style.setProperty('--scroll-p', p.toFixed(4));
      setScrollPct(Math.round(p * 100));
      kick();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const kanji = SECTION_KANJI[activeCode] || '映';

  return (
    <>
      <div className="system-backdrop" data-system-backdrop aria-hidden="true">
        {/* Plane Z-0: Hairline cobalt drafting grid */}
        <div className="echo-grid-paper" />

        {/* Plane Z-0: Vertical ruled X-Sheet exposure columns sliding at staggered scroll speeds */}
        <div className="xsheet-col xsheet-col--1 hidden lg:flex">
          {XSHEET_TICKS.map((label, i) => (
            <div key={i} className="xsheet-col__cell">
              <span>{label}</span>
              <i className="xsheet-col__tick" />
            </div>
          ))}
        </div>
        <div className="xsheet-col xsheet-col--2 hidden xl:flex">
          {[...XSHEET_TICKS].reverse().map((label, i) => (
            <div key={i} className="xsheet-col__cell">
              <span>{label}</span>
              <i className="xsheet-col__tick" />
            </div>
          ))}
        </div>

        {/* Plane Z-1: Monochrome Xerox vertical data rhythm spine on far left */}
        <div className="xerox-spine hidden xl:block" />

        {/* Plane Z-2: Grainy Klein Blue Orbs + Organic White-Outlined Spline Contour + Drafting Geometry */}
        <svg
          className="echo-artwork-layer"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            {/* Subtle stipple/risograph grain for the Klein Blue orbs, clipped strictly to each circle */}
            <filter id="cobaltGrain" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="2" seed="11" result="noise" />
              <feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.14  0 0 0 0 0.96  0 0 0 0.34 0" in="noise" result="blueNoise" />
              <feComposite operator="over" in="blueNoise" in2="SourceGraphic" />
            </filter>
            <clipPath id="orbClipA">
              <circle cx="152" cy="196" r="56" />
            </clipPath>
            <clipPath id="orbClipB">
              <circle cx="1178" cy="696" r="88" />
            </clipPath>
          </defs>

          {/* Grainy Klein Blue Orb A (upper-left) */}
          <g className="cobalt-orb cobalt-orb--a">
            <g clipPath="url(#orbClipA)">
              <circle cx="152" cy="196" r="56" fill="var(--orb-fill)" filter="url(#cobaltGrain)" opacity="var(--orb-opacity)" />
            </g>
            <circle cx="152" cy="196" r="68" stroke="var(--signal-text)" strokeWidth="0.9" strokeDasharray="3 5" opacity="0.4" />
          </g>

          {/* Grainy Klein Blue Orb B (lower-right, larger) */}
          <g className="cobalt-orb cobalt-orb--b">
            <g clipPath="url(#orbClipB)">
              <circle cx="1178" cy="696" r="88" fill="var(--orb-fill)" filter="url(#cobaltGrain)" opacity="var(--orb-opacity)" />
            </g>
            <circle cx="1178" cy="696" r="106" stroke="var(--ink)" strokeWidth="0.9" opacity="0.22" />
          </g>

          {/* Giant sweeping architectural arc (like Image 2 background curve) */}
          <path
            className="echo-sweep-arc"
            d="M-40 520 C360 120, 880 780, 1520 260"
            stroke="var(--arc-color)"
            strokeWidth="18"
            opacity="0.26"
          />

          {/* Bold stark-white filled, crisp black-outlined organic calligraphic spline contour (Image 2 signature) */}
          <path
            className="echo-spline-contour"
            d="M270 250 C340 130, 510 155, 540 245 C570 335, 455 370, 510 460 C565 550, 745 480, 815 565 C885 650, 780 790, 965 815"
            fill="var(--spline-fill)"
            fillOpacity="var(--spline-fill-opacity)"
            stroke="var(--spline-stroke)"
            strokeWidth="1.45"
          />
          <path
            className="echo-spline-wire"
            d="M920 80 C980 210, 1140 185, 1190 310 C1235 422, 1085 495, 1145 615"
            stroke="var(--spline-stroke)"
            strokeWidth="1.15"
            strokeDasharray="10 8"
          />

          {/* Orthogonal fracture hairlines connecting the drafting canvas */}
          <g stroke="var(--grid-line-strong)" strokeWidth="0.9">
            <path d="M0 112 H380 L432 164 H880" />
            <path d="M1440 260 H1080 L1030 310 V640 H780" />
          </g>

          {/* Precision drafting crosshairs + */}
          <g stroke="var(--ink)" strokeWidth="1.2" opacity="0.42">
            <path d="M84 96 H102 M93 87 V105" />
            <path d="M1344 150 H1362 M1353 141 V159" />
            <path d="M1288 776 H1306 M1297 767 V785" />
            <path d="M292 732 H310 M301 723 V741" />
          </g>

          {/* Concentric target ring */}
          <g className="system-target-ring" stroke="var(--signal-text)" strokeWidth="1" opacity="0.32">
            <circle cx="118" cy="768" r="60" strokeDasharray="5 5" />
            <circle cx="118" cy="768" r="38" />
            <circle cx="118" cy="768" r="14" strokeDasharray="2 3" />
            <path d="M48 768 H188 M118 698 V838" opacity="0.6" />
          </g>

          {/* 4-point starburst vector accents */}
          <g fill="var(--signal-text)" opacity="0.52">
            <path d="M1320 96 L1324 114 L1342 118 L1324 122 L1320 140 L1316 122 L1298 118 L1316 114 Z" />
            <path d="M226 300 L229 310 L239 313 L229 316 L226 326 L223 316 L213 313 L223 310 Z" opacity="0.7" />
          </g>

          {/* Single tiny razor crimson drafting mark */}
          <rect x="92" y="192" width="12" height="4" fill="var(--crimson)" opacity="0.85" />
        </svg>

        {/* Subtle velocity-reactive cobalt-crimson edge rule */}
        <div className="chromatic-slice" />
      </div>

      {/* Fixed right-edge vertical X-Sheet rail (desktop >= xl) */}
      <aside className="system-rail hidden xl:flex" aria-hidden="true">
        <div className="system-rail__scroll-tag">
          <span>[SCROLL]</span>
          <span className="font-mono-num text-[0.58rem]">{String(scrollPct).padStart(3, '0')}%</span>
        </div>

        <div className="system-rail__track">
          <div className="system-rail__fill" />
        </div>

        <div className="system-rail__code">
          <span className="font-mincho text-[0.95rem] font-extrabold leading-none text-[var(--ink)]">{kanji}</span>
          <span className="font-numeral text-[1.15rem] font-light leading-none text-[var(--signal-text)]">
            {activeCode}
          </span>
          <span className="font-mono-num text-[0.54rem] tracking-[0.14em] opacity-75">{activeLabel}</span>
        </div>

        <svg className="system-rail__barcode" viewBox="0 0 18 68" width="14" height="54" fill="currentColor">
          {BARCODE_BARS.map((bar, i) => (
            <rect key={i} x="0" y={bar.y} width={bar.w} height="1.5" />
          ))}
        </svg>
      </aside>
    </>
  );
}

import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/utils';

const SECTIONS = [
  { id: 'hero', code: '001', label: 'REEL' },
  { id: 'multiplane', code: '002', label: 'DEPTH' },
  { id: 'breakdown', code: '003', label: 'BREAKDOWN' },
  { id: 'works', code: '004', label: 'ARCHIVE' },
  { id: 'contact', code: '005', label: 'CONTACT' },
];

const BARCODE_BARS = [
  { x: 0, h: 2, w: 18 },
  { x: 0, h: 5, w: 10 },
  { x: 0, h: 8, w: 18 },
  { x: 0, h: 12, w: 14 },
  { x: 0, h: 15, w: 18 },
  { x: 0, h: 18, w: 7 },
  { x: 0, h: 22, w: 18 },
  { x: 0, h: 25, w: 12 },
  { x: 0, h: 29, w: 18 },
  { x: 0, h: 33, w: 9 },
  { x: 0, h: 36, w: 18 },
  { x: 0, h: 40, w: 16 },
  { x: 0, h: 44, w: 18 },
  { x: 0, h: 47, w: 8 },
  { x: 0, h: 51, w: 18 },
  { x: 0, h: 54, w: 13 },
  { x: 0, h: 58, w: 18 },
  { x: 0, h: 61, w: 11 },
  { x: 0, h: 65, w: 18 },
];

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

      mx += (targetMx - mx) * 0.1;
      my += (targetMy - my) * 0.1;

      root.style.setProperty('--scroll-p', p.toFixed(4));
      root.style.setProperty('--scroll-v', vel.toFixed(4));
      root.style.setProperty('--mx', mx.toFixed(4));
      root.style.setProperty('--my', my.toFixed(4));

      const absV = Math.abs(vel);
      root.style.setProperty('--scroll-v-abs', absV.toFixed(4));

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
      targetMx = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1);
      targetMy = ((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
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

  const currentMeta = SECTIONS.find((s) => s.code === activeCode) || { code: activeCode, label: activeLabel };

  return (
    <>
      <div className="system-backdrop" data-system-backdrop aria-hidden="true">
        {/* Theme surface texture: CRT scanlines (Acid Dark) / Blueprint graph grid (Cobalt Collage) */}
        <div className="system-texture" />

        {/* Vertical micro-checkerboard seam accent (highlighted in Cobalt Collage) */}
        <div className="system-checker-rail" />

        {/* Stepped chamfered polygons sliding smoothly along scroll axis */}
        <div className="system-poly system-poly--1" />
        <div className="system-poly system-poly--2" />
        <div className="system-poly system-poly--3" />

        {/* 1px architectural circuit traces, hex cascades, starbursts & target rings */}
        <svg
          className="system-circuits"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Orthogonal / 45-degree circuit routing */}
          <path
            className="circuit-trace"
            d="M0 112 H210 L264 166 H560 L608 118 H940"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            className="circuit-trace circuit-trace--alt"
            d="M1440 218 H1170 L1116 272 H920 L876 316 V560 L824 612 H610"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            className="circuit-trace"
            d="M72 900 V682 L134 620 H348 L402 566 V412"
            stroke="currentColor"
            strokeWidth="1"
          />

          {/* Registration crosshairs */}
          <g stroke="var(--signal)" strokeWidth="1.2" opacity="0.55">
            <path d="M40 92 H58 M49 83 V101" />
            <path d="M1376 146 H1394 M1385 137 V155" />
            <path d="M1308 776 H1326 M1317 767 V785" />
          </g>

          {/* Pin 2 inspired concentric target ring */}
          <g className="system-target-ring" stroke="var(--signal)" strokeWidth="1" opacity="0.28">
            <circle cx="122" cy="770" r="64" strokeDasharray="6 6" />
            <circle cx="122" cy="770" r="42" />
            <circle cx="122" cy="770" r="18" strokeDasharray="2 4" />
            <path d="M48 770 H196 M122 696 V844" opacity="0.65" />
          </g>

          {/* Pin 2 inspired 4-point starburst vector marks */}
          <g className="system-starburst" fill="var(--signal)" opacity="0.45">
            <path d="M1332 96 L1336 112 L1352 116 L1336 120 L1332 136 L1328 120 L1312 116 L1328 112 Z" />
            <path d="M174 214 L177 224 L187 227 L177 230 L174 240 L171 230 L161 227 L171 224 Z" opacity="0.65" />
          </g>

          {/* Pin 3 inspired cascading wireframe hexagon cluster */}
          <g className="system-hex-cluster" stroke="currentColor" strokeWidth="1.15" opacity="0.26">
            <polygon points="1276,612 1304,628 1304,660 1276,676 1248,660 1248,628" />
            <polygon points="1302,646 1330,662 1330,694 1302,710 1274,694 1274,662" />
            <polygon points="1328,680 1356,696 1356,728 1328,744 1300,728 1300,696" />
            <polygon points="1354,714 1382,730 1382,762 1354,778 1326,762 1326,730" />
          </g>
        </svg>

        {/* Velocity-reactive chromatic prism flash streak */}
        <div className="chromatic-slice" />
        <div className="chromatic-slice chromatic-slice--edge" />
      </div>

      {/* Fixed right-edge vertical telemetry rail (desktop >= xl) */}
      <aside className="system-rail hidden xl:flex" aria-hidden="true">
        <div className="system-rail__scroll-tag">
          <span>[SCROLL]</span>
          <span className="font-mono-num text-[0.58rem] opacity-80">{String(scrollPct).padStart(3, '0')}%</span>
        </div>

        <div className="system-rail__track">
          <div className="system-rail__fill" />
        </div>

        <div className="system-rail__code">
          <span className="font-mono-num text-[0.56rem] tracking-[0.18em] opacity-75">SYSTEM</span>
          <span className="font-display text-[1.05rem] font-black leading-none text-[var(--signal)]">
            {currentMeta.code}
          </span>
          <span className="font-mono-num text-[0.56rem] tracking-[0.14em] opacity-75">{currentMeta.label}</span>
        </div>

        <svg className="system-rail__barcode" viewBox="0 0 18 68" width="14" height="54" fill="currentColor">
          {BARCODE_BARS.map((bar, i) => (
            <rect key={i} x={bar.x} y={bar.h} width={bar.w} height="1.6" />
          ))}
        </svg>
      </aside>
    </>
  );
}

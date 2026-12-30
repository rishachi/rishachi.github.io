import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/utils';

export default function KineticSparks() {
  const [sparks, setSparks] = useState([]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (prefersReducedMotion()) return;
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (!target.closest('button, a, [role="tab"], [data-detail-shot]')) return;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const spark = { id, x: e.clientX, y: e.clientY };
      setSparks((prev) => [...prev.slice(-5), spark]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((item) => item.id !== id));
      }, 380);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  if (!sparks.length) return null;

  return (
    <div className="kinetic-sparks-layer" aria-hidden="true">
      {sparks.map((s) => (
        <span
          key={s.id}
          className="kinetic-spark"
          style={{ left: `${s.x}px`, top: `${s.y}px` }}
        >
          <svg viewBox="0 0 68 68" width="68" height="68" fill="none">
            <circle cx="34" cy="34" r="20" stroke="var(--signal-text)" strokeWidth="1.2" strokeDasharray="4 4" />
            <circle cx="34" cy="34" r="10" stroke="var(--crimson)" strokeWidth="1" opacity="0.75" />
            <path
              d="M34 3 L38 30 L65 34 L38 38 L34 65 L30 38 L3 34 L30 30 Z"
              fill="var(--signal-text)"
              opacity="0.92"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

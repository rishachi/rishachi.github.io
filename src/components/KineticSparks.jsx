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
      }, 360);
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
          <svg viewBox="0 0 64 64" width="64" height="64" fill="none">
            <circle cx="32" cy="32" r="18" stroke="var(--signal)" strokeWidth="1.5" />
            <path
              d="M32 2 L36 28 L62 32 L36 36 L32 62 L28 36 L2 32 L28 28 Z"
              fill="var(--signal)"
              opacity="0.88"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

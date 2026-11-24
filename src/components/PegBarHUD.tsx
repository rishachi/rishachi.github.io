import { useEffect, useRef } from 'react';
import { Sun, LampDesk, Mail } from 'lucide-react';
import { ARTIST_PROFILE } from '../data/profile';
import { Lang, UI_COPY } from '../data/i18n';
import { formatXSheet, padFrame } from '../lib/timecode';

export type StudioTheme = 'daylight' | 'lightbox';
export type KomaCadence = 1 | 2 | 3;

interface PegBarHUDProps {
  theme: StudioTheme;
  onToggleTheme: () => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  cadence: KomaCadence;
  onOpenContact: () => void;
  scrollFrameRef: React.MutableRefObject<((frame: number, stageLabel: string) => void) | null>;
}

const LANG_OPTIONS: { code: Lang; short: string; label: string }[] = [
  { code: 'en', short: 'EN', label: 'EN' },
  { code: 'ja', short: 'JP', label: '日本語' },
  { code: 'vi', short: 'VI', label: 'VI' },
];

export function PegBarHUD({
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
  cadence,
  onOpenContact,
  scrollFrameRef,
}: PegBarHUDProps) {
  const frameElRef = useRef<HTMLSpanElement>(null);
  const xsheetElRef = useRef<HTMLSpanElement>(null);
  const stageElRef = useRef<HTMLSpanElement>(null);
  const coordsElRef = useRef<HTMLSpanElement>(null);

  const copy = UI_COPY[lang];

  useEffect(() => {
    scrollFrameRef.current = (frame: number, stageLabel: string) => {
      if (frameElRef.current) frameElRef.current.textContent = padFrame(frame, 3);
      if (xsheetElRef.current) xsheetElRef.current.textContent = formatXSheet(frame);
      if (stageElRef.current) stageElRef.current.textContent = stageLabel;
    };
    return () => {
      scrollFrameRef.current = null;
    };
  }, [scrollFrameRef]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!coordsElRef.current) return;
      const x = String(Math.round(e.clientX)).padStart(4, '0');
      const y = String(Math.round(e.clientY)).padStart(4, '0');
      coordsElRef.current.textContent = `X:${x} Y:${y}`;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const cadenceLabel =
    cadence === 1 ? '1コマ 24FPS' : cadence === 2 ? '2コマ 12FPS' : '3コマ 8FPS';

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 h-[52px] border-b border-[var(--border-grid)] bg-[var(--bg-canvas)]/95 font-mono-tech text-[11px] tracking-wider uppercase transition-colors duration-200"
      aria-label="Animation Desk Telemetry & Peg-Bar Navigation"
    >
      <div className="h-full max-w-[1600px] mx-auto px-2.5 sm:px-6 flex items-center justify-between gap-2">
        {/* Left Telemetry: Moniker + Scroll Frame + Stage */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <a
            href="#top"
            data-cursor="top"
            className="flex items-center gap-1.5 sm:gap-2 font-bold text-[var(--ink-primary)] hover:text-[var(--accent-highlight)] transition-colors shrink-0"
          >
            <span className="inline-block w-2 h-2 bg-[var(--accent-highlight)]" />
            <span>
              {ARTIST_PROFILE.moniker} <span className="hidden xs:inline">// 原画</span>
              <span className="hidden sm:inline">・撮影</span>
            </span>
          </a>

          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[var(--border-grid)] text-[var(--ink-secondary)]">
            <span className="text-[var(--ink-muted)]">FRAME</span>
            <span ref={frameElRef} data-hud-frame className="font-bold text-[var(--ink-primary)]">
              001
            </span>
            <span className="text-[var(--ink-muted)]">/</span>
            <span ref={xsheetElRef} className="text-[var(--accent-highlight)] font-semibold">
              00+01
            </span>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 pl-3 border-l border-[var(--border-grid)] text-[var(--ink-muted)] truncate">
            <span>STAGE:</span>
            <span ref={stageElRef} className="text-[var(--ink-primary)] font-medium">
              00 DESK HERO
            </span>
          </div>
        </div>

        {/* Center Authentic 3-Hole Japanese Animation Peg-Bar (タップ穴) */}
        <div
          className="hidden lg:flex items-center justify-center shrink-0 pointer-events-none"
          aria-hidden="true"
          title="ACME / JIS 3-Hole Animation Peg-Bar Registration"
        >
          <svg
            width="210"
            height="28"
            viewBox="0 0 240 28"
            fill="none"
            className="text-[var(--border-strong)]"
          >
            <line x1="0" y1="14" x2="240" y2="14" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="120" y1="2" x2="120" y2="26" stroke="var(--accent-kagen)" strokeWidth="1" />
            <rect
              x="16"
              y="9"
              width="24"
              height="10"
              rx="5"
              fill="var(--bg-canvas)"
              stroke="var(--ink-primary)"
              strokeWidth="1.25"
            />
            <circle
              cx="120"
              cy="14"
              r="5.5"
              fill="var(--bg-canvas)"
              stroke="var(--ink-primary)"
              strokeWidth="1.25"
            />
            <circle cx="120" cy="14" r="1.5" fill="var(--accent-highlight)" />
            <rect
              x="200"
              y="9"
              width="24"
              height="10"
              rx="5"
              fill="var(--bg-canvas)"
              stroke="var(--ink-primary)"
              strokeWidth="1.25"
            />
          </svg>
        </div>

        {/* Right Controls: Anchors, EN/日本語/VI Switcher, Coords, Cadence, Lightbox, Booking */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <nav className="hidden 2xl:flex items-center gap-3.5 mr-1 text-[10px] text-[var(--ink-muted)]" aria-label="Desk sections">
            <a href="#scrubber" className="hover:text-[var(--ink-primary)] transition-colors">{copy.nav.banSang}</a>
            <a href="#xray" className="hover:text-[var(--ink-primary)] transition-colors">{copy.nav.xray}</a>
            <a href="#koma-uchi" className="hover:text-[var(--ink-primary)] transition-colors">{copy.nav.koma}</a>
            <a href="#archive" className="hover:text-[var(--ink-primary)] transition-colors">{copy.nav.cuts}</a>
          </nav>

          {/* Instant Trilingual Switcher: EN / 日本語 / VI */}
          <div
            className="inline-flex border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
            role="group"
            aria-label="Language switcher"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  data-lang-btn={opt.code}
                  onClick={() => onChangeLang(opt.code)}
                  aria-pressed={active}
                  className={`px-1.5 sm:px-2 py-1 border-r border-[var(--border-grid)] last:border-r-0 text-[9px] sm:text-[10px] font-bold transition-colors ${
                    active
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="sm:hidden">{opt.short}</span>
                  <span className="hidden sm:inline" lang={opt.code}>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Live Cursor Coordinates */}
          <span
            ref={coordsElRef}
            className="hidden lg:inline-block px-2 py-1 border border-[var(--border-grid)] text-[10px] text-[var(--ink-muted)] w-[108px] text-center"
          >
            X:0000 Y:0000
          </span>

          {/* Active Global Koma-Uchi Readout */}
          <a
            href="#koma-uchi"
            data-cursor="cadence"
            data-hud-cadence
            className="hidden md:inline-flex items-center gap-1.5 px-2 py-1 border border-[var(--border-grid)] text-[10px] font-semibold text-[var(--accent-satsuei)] hover:border-[var(--accent-satsuei)] transition-colors"
            title="Jump to Global Koma-uchi Simulator"
          >
            <span>{cadenceLabel}</span>
          </a>

          {/* Daylight Studio vs. Lightbox Mode Switch */}
          <button
            type="button"
            onClick={onToggleTheme}
            data-theme-switch
            data-magnetic
            data-cursor={theme === 'daylight' ? 'lightbox' : 'daylight'}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent-satsuei)] transition-colors text-[10px] font-bold"
            aria-pressed={theme === 'lightbox'}
            title="Toggle Daylight Studio vs. Lightbox Mode (Bàn Sáng)"
          >
            {theme === 'daylight' ? (
              <>
                <LampDesk className="w-3.5 h-3.5 text-[var(--accent-satsuei)]" />
                <span className="hidden sm:inline">{copy.nav.lightboxBtn}</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[var(--accent-satsuei)]" />
                <span className="hidden sm:inline">{copy.nav.daylightBtn}</span>
              </>
            )}
          </button>

          {/* Studio Booking / Contact Trigger */}
          <button
            type="button"
            onClick={onOpenContact}
            data-open-contact
            data-magnetic
            data-cursor="contact"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-highlight)] hover:text-white transition-colors text-[10px] font-bold"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{copy.nav.booking}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

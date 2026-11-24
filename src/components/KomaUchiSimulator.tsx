import { useEffect, useState } from 'react';
import { Play, Pause, Gauge } from 'lucide-react';
import { DOUGA_FRAMES } from '../data/cuts';
import { Lang, LocalizedText, UI_COPY } from '../data/i18n';
import { FRAME_DURATION, formatXSheet } from '../lib/timecode';
import type { KomaCadence } from './PegBarHUD';

interface KomaUchiSimulatorProps {
  cadence: KomaCadence;
  onChangeCadence: (cadence: KomaCadence) => void;
  lang: Lang;
}

const CADENCE_SPECS: Record<
  KomaCadence,
  {
    code: string;
    label: LocalizedText;
    jpLabel: string;
    fpsLabel: string;
    drawingsPerSec: number;
    productionUse: LocalizedText;
  }
> = {
  1: {
    code: '1s',
    label: {
      en: '1コマ (ON ONES · 24FPS)',
      ja: '1コマ打ち (フル24FPS作画)',
      vi: 'NHỊP 1コマ (ON ONES · 24FPS)',
    },
    jpLabel: 'フル作画 · 毎コマ差し替え',
    fpsLabel: '24 DRAWINGS / SEC',
    drawingsPerSec: 24,
    productionUse: {
      en: 'Used in Studio Trigger high-speed melee clashes, fast camera pans (BK tracking), and rapid wind whip arcs where maximum fluidity is mandatory.',
      ja: 'TRIGGER風の激しい殺陣・BG引きパン・風でなびく髪の高速アークなど、極限の滑らかさと情報密度が求められる作画カットで使用。',
      vi: 'Dùng trong các pha hành động tốc độ cao kiểu Studio Trigger, lia máy BG gấp (Camera Pan) và quỹ đạo tóc đón gió cần độ mượt tuyệt đối 24 tờ/giây.',
    },
  },
  2: {
    code: '2s',
    label: {
      en: '2コマ (ON TWOS · 12FPS)',
      ja: '2コマ打ち (標準TVアニメ基準)',
      vi: 'NHỊP 2コマ (ON TWOS · CHUẨN ANIME)',
    },
    jpLabel: '標準TVアニメ · 2コマ打ち',
    fpsLabel: '12 DRAWINGS / SEC',
    drawingsPerSec: 12,
    productionUse: {
      en: 'Japanese broadcast industry standard balancing fluid character acting, crisp pose readability, and high-efficiency Douga volume per episode.',
      ja: '日本のTVアニメ商業現場における標準リズム。キャラクターの芝居視認性と動画枚数コストのバランスを最も美しく両立する基本手法。',
      vi: 'Nhịp chuẩn của ngành anime thương mại Nhật Bản — cân bằng hoàn hảo giữa độ mượt diễn xuất nhân vật, khả năng đọc dáng (pose) và tiến độ Douga.',
    },
  },
  3: {
    code: '3s',
    label: {
      en: '3コマ (ON THREES · 8FPS)',
      ja: '3コマ打ち (タメ・呼吸・余韻)',
      vi: 'NHỊP 3コマ (ON THREES · GIỮ NHỊP NÉN)',
    },
    jpLabel: 'タメ・重み · 3コマ打ち',
    fpsLabel: '8 DRAWINGS / SEC',
    drawingsPerSec: 8,
    productionUse: {
      en: 'Applied to quiet breathing acting, atmospheric hair holds, or heavy anticipation (Tame) right before exploding into explosive 1-koma sakuga.',
      ja: '静かな呼吸の芝居、余韻のある振り向き、あるいは1コマ爆発直前の重い「タメ（溜め）」を作る際に狙って使用する緩急表現。',
      vi: 'Áp dụng cho diễn xuất tinh tế (nhịp thở, chớp mắt), giữ dư âm mái tóc hoặc pha nén lực (Tame) trước khi bùng nổ sang nhịp 1コマ.',
    },
  },
};

export function KomaUchiSimulator({
  cadence,
  onChangeCadence,
  lang,
}: KomaUchiSimulatorProps) {
  const [tick, setTick] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(true);

  const copy = UI_COPY[lang].koma;
  const totalFrames = DOUGA_FRAMES.length;

  useEffect(() => {
    if (!playing) return;
    const ms = Math.round(FRAME_DURATION * 1000);
    const id = window.setInterval(() => {
      setTick((prev) => (prev + 1) % totalFrames);
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, totalFrames]);

  const heldFrameIdx = Math.floor(tick / cadence) * cadence;
  const activeDrawingIndex = Math.min(totalFrames - 1, heldFrameIdx);
  const activeSpec = CADENCE_SPECS[cadence];

  const cycleNorm = activeDrawingIndex / (totalFrames - 1);
  const swingAngle = Math.sin(cycleNorm * Math.PI * 2) * 34;

  return (
    <section
      id="koma-uchi"
      data-stage-label="03 KOMA-UCHI // TIMING ENGINE"
      className="border-b border-[var(--border-grid)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        {/* Section Title */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[var(--border-grid)] items-end">
          <div className="lg:col-span-7">
            <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-kagen)] font-bold mb-2">
              {copy.kicker}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink-primary)]">
              {copy.title}
            </h2>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div
              className="inline-flex border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono-tech text-xs"
              role="group"
              aria-label="Select Koma-uchi frame cadence"
            >
              {([1, 2, 3] as KomaCadence[]).map((mode) => {
                const active = cadence === mode;
                const fpsText = mode === 1 ? '24fps' : mode === 2 ? '12fps' : '8fps';
                return (
                  <button
                    key={mode}
                    type="button"
                    data-cadence-btn={mode}
                    onClick={() => onChangeCadence(mode)}
                    aria-pressed={active}
                    className={`px-3 sm:px-4 py-2.5 border-r border-[var(--border-grid)] last:border-r-0 font-bold uppercase transition-colors ${
                      active
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                        : 'text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    {mode}コマ <span className="opacity-70">{fpsText}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
          {/* Left: Real 26-Frame Cut Locked to Chosen Koma-Uchi Hold */}
          <div className="lg:col-span-6 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[var(--border-grid)] flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase">
              <span className="font-bold text-[var(--ink-primary)] flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[var(--accent-satsuei)]" />
                <span>CUT 004 TEST // LOCKED {cadence}コマ CADENCE</span>
              </span>
              <span className="text-[var(--accent-highlight)] font-bold">
                HOLD: {cadence}F ({activeSpec.fpsLabel})
              </span>
            </div>

            <div className="ban-sang-surface relative aspect-[1280/905] border border-[var(--border-strong)] overflow-hidden">
              <img
                src={DOUGA_FRAMES[activeDrawingIndex]}
                alt={`Koma-uchi cadence test at ${activeSpec.label[lang]}`}
                className="w-full h-full object-contain mix-blend-multiply"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#111113] text-[#F4F2EC] font-mono-tech text-[11px] font-bold">
                SHEET #{String(activeDrawingIndex + 1).padStart(2, '0')} ·{' '}
                {formatXSheet(tick + 1)}k
              </div>
              <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#F4F2EC]/95 text-[#111113] border border-black/25 font-mono-tech text-[10px] font-bold">
                {tick % cadence === 0 ? copy.newDrawing : copy.celHold}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-highlight)] hover:text-white transition-colors font-mono-tech text-xs font-bold uppercase"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{playing ? copy.pauseBtn : copy.runBtn}</span>
              </button>

              <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                {copy.clockMeta}
              </span>
            </div>
          </div>

          {/* Right: Live X-Sheet Beat Column + Timing Arc Gauge */}
          <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-grid)] font-mono-tech text-xs">
                <span className="font-bold text-[var(--ink-primary)]">
                  {activeSpec.label[lang]}
                </span>
                <span className="text-[var(--accent-kagen)] font-bold" lang="ja">
                  {activeSpec.jpLabel}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {activeSpec.productionUse[lang]}
              </p>

              {/* Timing Arc Pendulum Visualizer */}
              <div className="mt-6 border border-[var(--border-grid)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] mb-2">
                  <span>{copy.arcLabel}</span>
                  <span className="text-[var(--ink-primary)] font-bold">
                    {activeSpec.drawingsPerSec} {copy.sheetsPerSecLabel}
                  </span>
                </div>

                <svg viewBox="0 0 400 130" className="w-full h-28" aria-label="Spacing arc diagram">
                  <path
                    d="M 60 30 Q 200 135 340 30"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  {Array.from({ length: Math.floor(24 / cadence) + 1 }, (_, i) => {
                    const t = i / Math.floor(24 / cadence);
                    const x = 60 * (1 - t) ** 2 + 2 * 200 * (1 - t) * t + 340 * t ** 2;
                    const y = 30 * (1 - t) ** 2 + 2 * 135 * (1 - t) * t + 30 * t ** 2;
                    return (
                      <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={cadence === 1 ? 2.5 : cadence === 2 ? 3.5 : 4.5}
                        fill="var(--accent-kagen)"
                        opacity="0.55"
                      />
                    );
                  })}
                  <g transform={`translate(200 12) rotate(${swingAngle})`}>
                    <line x1="0" y1="0" x2="0" y2="76" stroke="var(--ink-primary)" strokeWidth="1.5" />
                    <circle cx="0" cy="76" r="8" fill="var(--accent-highlight)" />
                  </g>
                  <circle cx="200" cy="12" r="4" fill="var(--ink-primary)" />
                </svg>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] mb-2">
                <span>{copy.beatMapLabel}</span>
                <span>{copy.beatLegend}</span>
              </div>

              <div className="grid grid-cols-12 sm:grid-cols-24 border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
                {Array.from({ length: 24 }, (_, idx) => {
                  const isStrike = idx % cadence === 0;
                  const isPlayhead = tick % 24 === idx;
                  return (
                    <div
                      key={idx}
                      className={`h-11 flex flex-col items-center justify-between py-1 border-r border-[var(--border-grid)] last:border-r-0 font-mono-tech text-[9px] ${
                        isPlayhead
                          ? 'bg-[var(--accent-highlight)] text-white font-bold'
                          : isStrike
                            ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] font-bold'
                            : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      <span className="opacity-70">{String(idx + 1).padStart(2, '0')}</span>
                      <span>{isStrike ? '●' : '│'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

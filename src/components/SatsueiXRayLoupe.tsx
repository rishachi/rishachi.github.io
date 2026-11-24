import { useEffect, useRef, useState } from 'react';
import { ScanEye, SplitSquareHorizontal, Minus, Plus } from 'lucide-react';
import { Lang, LocalizedText, UI_COPY } from '../data/i18n';
import { gsap } from '../lib/gsap';

interface SatsueiXRayLoupeProps {
  lang: Lang;
}

interface XRaySpecimen {
  id: 'cut008' | 'cut004';
  label: LocalizedText;
  finalImage: string;
  layers: {
    id: string;
    label: LocalizedText;
    image: string;
    badge: LocalizedText;
    strippedEffects: string[];
  }[];
}

const SPECIMENS: XRaySpecimen[] = [
  {
    id: 'cut008',
    label: {
      en: 'SPECIMEN 01 // GET_SET RUN SPRINT',
      ja: '検証01 // GET_SET RUN 全力疾走カット',
      vi: 'MẪU 01 // GET_SET RUN BỨT TỐC',
    },
    finalImage: '/assets/img/process-5-1751.webp',
    layers: [
      {
        id: 'genga',
        label: {
          en: 'RAW GENGA / LO',
          ja: 'ラフ原画・LO',
          vi: 'PHÁC THẢO GENGA / LO',
        },
        image: '/assets/img/process-1-2000.webp',
        badge: {
          en: 'UNDER-LAYER: RAW LO / 1ST GENGA PENCIL',
          ja: '下層表示: ラフレイアウト / 第一原画鉛筆線',
          vi: 'LỚP SOI: BẢN PHÁC CHÌ LO / GENGA',
        },
        strippedEffects: ['OLM SMOOTHER', 'AE OPTICAL GLOW', 'LENS CHROMATIC', 'DEPTH HAZE'],
      },
      {
        id: 'douga',
        label: {
          en: 'DOUGA / IRO-TORESU',
          ja: '動画・色トレス線画',
          vi: 'NÉT SẠCH DOUGA / IRO-TORESU',
        },
        image: '/assets/img/process-2-2000.webp',
        badge: {
          en: 'UNDER-LAYER: 1-BIT CLEAN DOUGA + SHADOW TRACES',
          ja: '下層表示: 1bit清書動画・R/G/B/K影指定トレース',
          vi: 'LỚP SOI: NÉT SẠCH 1-BIT + PHÂN VÙNG BÓNG',
        },
        strippedEffects: ['CEL FILL LOCK', 'RIM LIGHTING', 'PARACOLOR GRADE', 'ANAMORPHIC BLOOM'],
      },
      {
        id: 'shiage',
        label: {
          en: 'FLAT SHIAGE CEL',
          ja: '仕上げ単色セル',
          vi: 'BẢN TÔ PHẲNG PAINTMAN',
        },
        image: '/assets/img/process-3-2000.webp',
        badge: {
          en: 'UNDER-LAYER: UNCOMPRESSED PAINTMAN CEL',
          ja: '下層表示: 非圧縮24bit PaintMan彩色セル',
          vi: 'LỚP SOI: CEL TÔ CHUẨN PAINTMAN 24-BIT',
        },
        strippedEffects: ['BACKGROUND PLATE', 'SATSUEI DIFFUSION', 'MOTION BLUR PASS'],
      },
    ],
  },
  {
    id: 'cut004',
    label: {
      en: 'SPECIMEN 02 // FUBUKI WIND TURN',
      ja: '検証02 // 白上フブキ 夕景振り向きカット',
      vi: 'MẪU 02 // FUBUKI QUAY ĐẦU HOÀNG HÔN',
    },
    finalImage: '/assets/img/douga/poster-final.webp',
    layers: [
      {
        id: 'lineart',
        label: {
          en: 'DOUGA LINEART F01',
          ja: '動画クリーン線画 F01',
          vi: 'NÉT SẠCH DOUGA F01',
        },
        image: '/assets/img/douga/f01.webp',
        badge: {
          en: 'UNDER-LAYER: RAW 1-BIT IRO-TORESU LINEART',
          ja: '下層表示: 1bit色トレス済みクリーン動画線画',
          vi: 'LỚP SOI: LINEART 1-BIT ĐÃ TÁCH NÉT MÀU',
        },
        strippedEffects: ['SUNSET PARACOLOR', 'BOKEH PARTICLES', 'OLM SMOOTHER', 'BACKLIGHT BLOOM'],
      },
    ],
  },
];

export function SatsueiXRayLoupe({ lang }: SatsueiXRayLoupeProps) {
  const [specimenId, setSpecimenId] = useState<'cut008' | 'cut004'>('cut008');
  const [layerIdx, setLayerIdx] = useState<number>(0);
  const [loupeRadius, setLoupeRadius] = useState<number>(155);
  const [splitFallback, setSplitFallback] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const copy = UI_COPY[lang].xray;
  const activeSpecimen = SPECIMENS.find((s) => s.id === specimenId) ?? SPECIMENS[0];
  const activeLayer = activeSpecimen.layers[layerIdx] ?? activeSpecimen.layers[0];

  useEffect(() => {
    setLayerIdx(0);
  }, [specimenId]);

  useEffect(() => {
    const stage = stageRef.current;
    const reveal = revealRef.current;
    const ring = ringRef.current;
    if (!stage || !reveal || !ring) return;

    const rect = stage.getBoundingClientRect();
    const startX = rect.width * 0.5;
    const startY = rect.height * 0.48;
    reveal.style.setProperty('--lx', `${startX}px`);
    reveal.style.setProperty('--ly', `${startY}px`);
    gsap.set(ring, { x: startX, y: startY, xPercent: -50, yPercent: -50 });

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.14, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.14, ease: 'power3.out' });

    const updateCoords = (clientX: number, clientY: number) => {
      const r = stage.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.width, clientX - r.left));
      const y = Math.max(0, Math.min(r.height, clientY - r.top));
      reveal.style.setProperty('--lx', `${x}px`);
      reveal.style.setProperty('--ly', `${y}px`);
      ringX(x);
      ringY(y);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (splitFallback) return;
      updateCoords(e.clientX, e.clientY);
    };

    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerdown', onPointerMove, { passive: true });

    return () => {
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerMove);
    };
  }, [splitFallback, specimenId]);

  return (
    <section
      id="xray"
      data-stage-label="02 SATSUEI // X-RAY LOUPE"
      className="border-b border-[var(--border-grid)] bg-[var(--bg-surface)]/45"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[var(--border-grid)] items-end">
          <div className="lg:col-span-7">
            <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-satsuei)] font-bold mb-2">
              {copy.kicker}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink-primary)]">
              {copy.title}
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-wrap sm:justify-end gap-2 font-mono-tech text-xs">
            {SPECIMENS.map((spec) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSpecimenId(spec.id)}
                className={`px-3 py-2 border text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  specimenId === spec.id
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-[var(--ink-primary)]'
                    : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-[var(--border-grid)] hover:border-[var(--border-strong)]'
                }`}
              >
                {spec.label[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Control Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono-tech text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[var(--ink-muted)] mr-1 uppercase text-[10px]">
              {copy.underlayLabel}
            </span>
            {activeSpecimen.layers.map((layer, idx) => (
              <button
                key={layer.id}
                type="button"
                data-xray-layer={layer.id}
                onClick={() => setLayerIdx(idx)}
                className={`px-3 py-1.5 border text-[11px] font-bold uppercase transition-colors ${
                  layerIdx === idx
                    ? 'bg-[var(--accent-satsuei)] text-[#111113] border-[var(--accent-satsuei)]'
                    : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-[var(--border-grid)] hover:border-[var(--border-strong)]'
                }`}
              >
                {layer.label[lang]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center border border-[var(--border-grid)] bg-[var(--bg-canvas)]">
              <button
                type="button"
                onClick={() => setLoupeRadius((r) => Math.max(90, r - 30))}
                className="p-1.5 hover:bg-[var(--bg-surface)]"
                aria-label="Shrink X-Ray loupe"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-[10px] font-bold">Ø {loupeRadius * 2}PX</span>
              <button
                type="button"
                onClick={() => setLoupeRadius((r) => Math.min(260, r + 30))}
                className="p-1.5 hover:bg-[var(--bg-surface)]"
                aria-label="Expand X-Ray loupe"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSplitFallback((s) => !s)}
              aria-pressed={splitFallback}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-[11px] font-bold uppercase transition-colors ${
                splitFallback
                  ? 'bg-[var(--accent-kagen)] text-white border-[var(--accent-kagen)]'
                  : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-[var(--border-grid)] hover:border-[var(--border-strong)]'
              }`}
            >
              <SplitSquareHorizontal className="w-3.5 h-3.5" />
              <span>{splitFallback ? copy.loupeMode : copy.splitMode}</span>
            </button>
          </div>
        </div>

        {/* Interactive Optical Loupe Stage */}
        <div
          ref={stageRef}
          data-cursor="xray"
          data-xray-stage
          className="relative mt-4 border border-[var(--border-strong)] bg-[#111113] aspect-[16/10] max-h-[72vh] w-full overflow-hidden select-none touch-none"
        >
          <img
            src={activeSpecimen.finalImage}
            alt="Finished After Effects Satsuei Composite"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
          />

          <div
            ref={revealRef}
            data-xray-reveal
            style={{
              clipPath: splitFallback
                ? 'inset(0% 50% 0% 0%)'
                : `circle(${loupeRadius}px at var(--lx, 50%) var(--ly, 50%))`,
            }}
            className="pointer-events-none absolute inset-0 bg-[#F4F2EC]"
          >
            <img
              src={activeLayer.image}
              alt={activeLayer.badge[lang]}
              className={`w-full h-full ${specimenId === 'cut004' ? 'object-contain bg-[#F4F2EC]' : 'object-cover'}`}
            />
          </div>

          {splitFallback && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] bg-[#D97706] z-20"
            />
          )}

          {!splitFallback && (
            <div
              ref={ringRef}
              aria-hidden="true"
              style={{
                width: `${loupeRadius * 2}px`,
                height: `${loupeRadius * 2}px`,
              }}
              className="pointer-events-none absolute top-0 left-0 z-20 rounded-full border-2 border-[#D97706] shadow-[0_0_0_1px_rgba(17,17,19,0.75)] flex items-center justify-center"
            >
              <span className="w-4 h-[1px] bg-[#DC2626]" />
              <span className="h-4 w-[1px] bg-[#DC2626] absolute" />
              <span className="absolute -bottom-6 px-2 py-0.5 bg-[#111113] text-[#D97706] font-mono-tech text-[10px] font-bold tracking-widest border border-[#D97706]/50 whitespace-nowrap">
                X-RAY // {activeLayer.label[lang]}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute top-3 left-3 z-30 flex flex-wrap items-center gap-1.5 font-mono-tech text-[10px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#111113]/90 text-[#F4F2EC] border border-white/25 font-bold">
              <ScanEye className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{activeLayer.badge[lang]}</span>
            </span>
          </div>

          <div className="pointer-events-none absolute bottom-3 right-3 z-30 hidden sm:flex flex-wrap gap-1.5 font-mono-tech text-[9px]">
            {activeLayer.strippedEffects.map((fx) => (
              <span
                key={fx}
                className="px-2 py-0.5 bg-[#111113]/85 text-[#D97706] border border-[#D97706]/40 line-through decoration-white/60"
              >
                {fx}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

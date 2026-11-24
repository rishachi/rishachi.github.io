import { Terminal, ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  ARTIST_PROFILE,
  PRODUCTION_CREDITS,
  STUDIO_SPECS,
  TOOLCHAIN,
} from '../data/profile';
import { Lang, UI_COPY } from '../data/i18n';

interface PipelineToolchainProps {
  lang: Lang;
}

export function PipelineToolchain({ lang }: PipelineToolchainProps) {
  const copy = UI_COPY[lang].pipeline;

  return (
    <section
      id="pipeline"
      data-stage-label="05 TOOLCHAIN // STUDIO PIPELINE"
      className="border-b border-[var(--border-grid)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Portrait & Artist Dossier */}
          <div className="lg:col-span-4 border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
            <div className="px-4 py-2.5 border-b border-[var(--border-grid)] flex items-center justify-between font-mono-tech text-[11px] uppercase bg-[var(--bg-surface)]">
              <span className="font-bold">
                {copy.dossierHeader} // {ARTIST_PROFILE.moniker}
              </span>
              <span className="text-[var(--accent-highlight)]">{copy.remoteTag}</span>
            </div>

            <div className="aspect-[4/5] bg-[var(--bg-surface)] overflow-hidden border-b border-[var(--border-grid)]">
              <img
                src="/assets/img/portrait-1000.webp"
                alt={`${ARTIST_PROFILE.fullName} (RiSH) portrait`}
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="p-5 space-y-3">
              <h3 className="font-display text-xl font-bold">{ARTIST_PROFILE.fullName}</h3>
              <p className="font-mono-tech text-xs text-[var(--accent-kagen)] font-medium" lang={lang}>
                {ARTIST_PROFILE.role[lang]}
              </p>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {ARTIST_PROFILE.dossierBio[lang]}
              </p>
              <div className="pt-2 flex flex-wrap gap-3 font-mono-tech text-xs">
                <a
                  href={ARTIST_PROFILE.links.keyframeStaffList}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--accent-highlight)]"
                >
                  <span>{UI_COPY[lang].hero.staffListLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={ARTIST_PROFILE.links.pixiv}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--accent-highlight)]"
                >
                  <span>Pixiv</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Toolchain Matrix + Remote Studio Delivery Specs */}
          <div className="lg:col-span-8 space-y-8">
            <div className="pb-6 border-b border-[var(--border-grid)]">
              <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-kagen)] font-bold mb-2">
                {copy.kicker}
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink-primary)]">
                {copy.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--border-strong)]">
              {TOOLCHAIN.map((tool) => (
                <div
                  key={tool.id}
                  className="p-6 border-r border-b border-[var(--border-strong)] bg-[var(--bg-elevated)] flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase mb-3">
                      <span className="flex items-center gap-1.5 font-bold text-[var(--accent-highlight)]">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>{tool.code}</span>
                      </span>
                      <span className="text-[var(--ink-muted)]" lang="ja">
                        {tool.jpRole}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                      {tool.name}
                    </h3>
                    <div className="mt-1 font-mono-tech text-[11px] text-[var(--accent-kagen)] font-semibold">
                      {tool.spec[lang]}
                    </div>
                    <p className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {tool.notes[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Remote Studio Delivery Standards Strip */}
            <div className="border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
              <div className="px-4 py-2.5 border-b border-[var(--border-grid)] bg-[var(--bg-surface)] font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-primary)]">
                {copy.specsTitle}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-grid)]">
                {STUDIO_SPECS.map((spec, idx) => (
                  <div key={idx} className="p-4">
                    <div className="font-mono-tech text-[10px] text-[var(--ink-muted)] uppercase mb-1">
                      {spec.key[lang]}
                    </div>
                    <div className="font-mono-tech text-xs font-semibold text-[var(--ink-primary)] leading-relaxed">
                      {spec.value[lang]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Verified Production Credits Sheet (Zero Fabrication) */}
        <div
          id="credits"
          data-credits-table
          className="border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
        >
          <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-grid)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3 font-mono-tech text-xs">
            <span className="font-bold uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-kagen)]" />
              <span>{copy.creditsTitle}</span>
            </span>
            <a
              href={ARTIST_PROFILE.links.keyframeStaffList}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-[var(--accent-kagen)] hover:text-[var(--accent-highlight)] underline underline-offset-4"
            >
              {UI_COPY[lang].hero.staffListLabel} ↗
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-grid)] bg-[var(--bg-canvas)] font-mono-tech text-[10px] uppercase text-[var(--ink-muted)]">
                  <th className="py-3 px-4 sm:px-6">{copy.colProject}</th>
                  <th className="py-3 px-4 sm:px-6">{copy.colRole}</th>
                  <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{copy.colYear}</th>
                  <th className="py-3 px-4 sm:px-6">{copy.colStudio}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-grid)] text-xs sm:text-sm">
                {PRODUCTION_CREDITS.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[var(--bg-surface)]/55 transition-colors"
                  >
                    <td className="py-3.5 px-4 sm:px-6 font-display font-bold text-[var(--ink-primary)]">
                      {row.project[lang]}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-[var(--ink-secondary)]">
                      {row.role[lang]}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-mono-tech font-bold text-[var(--accent-highlight)] whitespace-nowrap">
                      {row.year}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-mono-tech text-xs text-[var(--ink-secondary)]">
                      {row.verifyUrl ? (
                        <a
                          href={row.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-kagen)]"
                        >
                          {row.studio[lang]}
                        </a>
                      ) : (
                        row.studio[lang]
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 sm:px-6 py-3 border-t border-[var(--border-grid)] bg-[var(--bg-canvas)] font-mono-tech text-[11px] text-[var(--ink-muted)] leading-relaxed">
            {copy.creditsNdaNote}
          </div>
        </div>
      </div>
    </section>
  );
}

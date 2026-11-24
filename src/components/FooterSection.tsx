import { ArrowUpRight, Copy, Check, Mail } from 'lucide-react';
import { useState } from 'react';
import { ARTIST_PROFILE } from '../data/profile';
import { Lang, UI_COPY } from '../data/i18n';

interface FooterSectionProps {
  onOpenContact: () => void;
  lang: Lang;
}

export function FooterSection({ onOpenContact, lang }: FooterSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copy = UI_COPY[lang].footer;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ARTIST_PROFILE.email);
    } catch {
      // Fallback ignored in headless environments
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const socialItems = [
    { label: 'Keyframe Staff List', meta: 'Person #400619', url: ARTIST_PROFILE.links.keyframeStaffList },
    { label: 'GitHub', meta: '@rishachi', url: ARTIST_PROFILE.links.github },
    { label: 'X / Twitter', meta: ARTIST_PROFILE.handle, url: ARTIST_PROFILE.links.x },
    { label: 'YouTube Showreel', meta: 'Full Reel', url: ARTIST_PROFILE.links.youtubeShowreel },
    { label: 'Pixiv', meta: '50+ Artworks', url: ARTIST_PROFILE.links.pixiv },
    { label: 'LinkedIn', meta: 'Profile', url: ARTIST_PROFILE.links.linkedin },
  ];

  return (
    <footer
      id="contact"
      data-stage-label="06 CONTACT // STUDIO DESK"
      className="bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[var(--border-grid)]">
          <div className="lg:col-span-7 space-y-6">
            <div className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)] font-bold">
              {copy.kicker}
            </div>

            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[0.95]">
              {copy.headline}
            </h2>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenContact}
                data-magnetic
                data-cursor="contact"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-highlight)] hover:text-white transition-colors font-mono-tech text-xs font-bold uppercase tracking-wider"
              >
                <Mail className="w-4 h-4" />
                <span>{copy.openBooking}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="copy"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent-kagen)] transition-colors font-mono-tech text-xs font-bold uppercase tracking-wider"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-4 h-4 text-[#16A34A]" />
                    <span>{copy.copiedEmail}: {ARTIST_PROFILE.email}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{copy.copyEmail} {ARTIST_PROFILE.email}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[var(--border-strong)]">
            {socialItems.map((item) => (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 border-r border-b border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-canvas)] transition-colors flex items-center justify-between gap-2 group"
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold truncate">{item.label}</div>
                  <div className="font-mono-tech text-[10px] opacity-65 uppercase truncate">
                    {item.meta}
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
          <span>
            © 2026 {ARTIST_PROFILE.fullName} ({ARTIST_PROFILE.moniker}) · {copy.copyrightSuffix}
          </span>
          <span>{copy.colophon}</span>
        </div>
      </div>
    </footer>
  );
}

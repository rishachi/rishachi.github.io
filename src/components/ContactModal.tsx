import { useEffect, useState } from 'react';
import { X, Copy, Check, Mail, ArrowUpRight } from 'lucide-react';
import { ARTIST_PROFILE } from '../data/profile';
import { Lang, UI_COPY } from '../data/i18n';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
}

export function ContactModal({ open, onClose, lang }: ContactModalProps) {
  const [copiedKey, setCopiedKey] = useState<'email' | 'x' | null>(null);
  const copy = UI_COPY[lang].contactModal;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copyText = async (value: string, key: 'email' | 'x') => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API fallback ignored if denied
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      data-contact-modal
      className="fixed inset-0 z-50 bg-[#111113]/85 p-4 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-grid)] bg-[var(--bg-surface)] font-mono-tech text-xs">
          <div className="flex items-center gap-2 font-bold">
            <span className="w-2 h-2 bg-[#16A34A]" />
            <span>{copy.header}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-contact-close
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-bold uppercase text-[10px]"
          >
            <span>{UI_COPY[lang].archive.closeModal}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <p className="font-mono-tech text-xs text-[var(--accent-highlight)] font-bold uppercase mb-1" lang={lang}>
              {ARTIST_PROFILE.availability[lang]}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold">
              {copy.title}
            </h3>
            <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
              {copy.intro}
            </p>
          </div>

          <div className="space-y-3 font-mono-tech text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
              <div>
                <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                  {copy.directEmail}
                </div>
                <a
                  href={`mailto:${ARTIST_PROFILE.email}`}
                  className="text-sm font-bold hover:text-[var(--accent-highlight)]"
                >
                  {ARTIST_PROFILE.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-copy-email
                  onClick={() => copyText(ARTIST_PROFILE.email, 'email')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-kagen)] hover:text-white font-bold uppercase text-[10px]"
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{copy.copiedEmail}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copy.copyEmail}</span>
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${ARTIST_PROFILE.email}?subject=Studio%20Cut%20Booking%20(%40Ri_Shachi)`}
                  className="inline-flex items-center gap-1 px-3 py-2 border border-[var(--border-strong)] hover:border-[var(--accent-highlight)] font-bold uppercase text-[10px]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{copy.mailApp}</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
              <div>
                <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                  {copy.xDm}
                </div>
                <a
                  href={ARTIST_PROFILE.links.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-bold hover:text-[var(--accent-kagen)]"
                >
                  <span>{ARTIST_PROFILE.handle}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
              <button
                type="button"
                data-copy-x
                onClick={() => copyText(ARTIST_PROFILE.handle, 'x')}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-strong)] hover:border-[var(--accent-kagen)] font-bold uppercase text-[10px]"
              >
                {copiedKey === 'x' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                    <span>{copy.copiedHandle}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copy.copyHandle}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {copiedKey && (
            <div className="px-3.5 py-2 border border-[#16A34A] bg-[#16A34A]/10 font-mono-tech text-xs font-bold text-[var(--ink-primary)]">
              {copiedKey === 'email' ? copy.copiedEmailToast : copy.copiedHandleToast}
            </div>
          )}

          <div className="pt-3 border-t border-[var(--border-grid)] flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--ink-muted)] uppercase">
            <span>{ARTIST_PROFILE.location[lang]}</span>
            <a
              href={ARTIST_PROFILE.links.keyframeStaffList}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--ink-primary)]"
            >
              {copy.staffLink}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { IconArrowUpRight, IconCheck, IconCopy, IconDownload, IconPrint } from './ui/Icons';

export default function ContactColophon({ t, localized, meta, credits, onCopyEmail }) {
  const [clocks, setClocks] = useState({ ict: '--:--', jst: '--:--' });
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);

  const handleCopy = (emailAddr) => {
    onCopyEmail(emailAddr);
    setCopied(true);
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  useEffect(() => {
    const fmtIct = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const fmtJst = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tokyo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const update = () => {
      const now = new Date();
      setClocks({ ict: fmtIct.format(now), jst: fmtJst.format(now) });
    };
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);

  const email = meta?.email || 'rikun113@gmail.com';
  const pdfUrl = meta?.cvPdfUrl?.trim();

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-[var(--line)]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20 xl:pr-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-[var(--ink)] pb-8">
          <div className="flex items-end gap-4">
            <span className="section-numeral hidden text-[clamp(3.6rem,6vw,5.6rem)] sm:inline-block" aria-hidden="true">
              05
            </span>
            <h2
              id="contact-title"
              className="m-0 font-serif-ed text-[clamp(2.8rem,5.4vw,4.8rem)] font-bold italic leading-[0.88] tracking-[-0.03em] text-[var(--ink)]"
            >
              {t('contact.title')}
            </h2>
          </div>

          <div
            onClick={(e) => {
              if (e.target.closest('a') || e.target.closest('button')) return;
              handleCopy(email);
            }}
            className="flex cursor-pointer flex-wrap items-center gap-3"
          >
            <a
              href={`mailto:${email}`}
              className="font-mono-num coarse-target inline-flex min-h-[40px] items-center bg-[var(--ink)] px-3.5 text-[clamp(0.95rem,1.8vw,1.32rem)] font-bold text-[var(--bg)] transition-colors hover:bg-[var(--signal)] hover:text-white"
            >
              {email}
            </a>
            <button
              type="button"
              data-copy-email
              data-copied={copied ? 'true' : 'false'}
              onClick={() => handleCopy(email)}
              className="brutal-btn brutal-btn--signal min-h-[40px]"
            >
              {copied ? <IconCheck size={14} /> : <IconCopy size={13} />}
              {t('contact.copyEmail')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <h3 className="m-0 mb-3 text-[0.82rem] font-bold text-[var(--ink)]">
              {t('contact.emailLabel')}
            </h3>
            <div className="border-t border-[var(--line)] bg-[var(--bg-elevated)]/85">
              <a
                href={meta?.xUrl}
                target="_blank"
                rel="noopener"
                className="flex min-h-[46px] items-baseline justify-between gap-4 border-b border-[var(--line)] px-2 py-3 transition-colors hover:bg-[var(--signal-soft)] hover:text-[var(--signal-text)]"
              >
                <span className="text-[0.78rem] text-[var(--ink-muted)]">{t('contact.xLabel')}</span>
                <strong className="inline-flex items-center gap-1 text-[0.92rem] font-bold">
                  {meta?.xHandle} <IconArrowUpRight size={13} className="link-arrow" />
                </strong>
              </a>
              <a
                href={meta?.pixivUrl}
                target="_blank"
                rel="noopener"
                className="flex min-h-[46px] items-baseline justify-between gap-4 border-b border-[var(--line)] px-2 py-3 transition-colors hover:bg-[var(--signal-soft)] hover:text-[var(--signal-text)]"
              >
                <span className="text-[0.78rem] text-[var(--ink-muted)]">{t('contact.pixivLabel')}</span>
                <strong className="inline-flex items-center gap-1 text-[0.92rem] font-bold">
                  pixiv/26900996 <IconArrowUpRight size={13} className="link-arrow" />
                </strong>
              </a>
            </div>

            <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="border border-[var(--ink)] bg-[var(--bg-elevated)] p-3">
                <span className="block text-[0.68rem] text-[var(--ink-muted)]">{t('contact.tzIct')}</span>
                <time data-clock-ict className="font-mono-num text-[1.4rem] font-bold text-[var(--signal-text)]">
                  {clocks.ict}
                </time>
              </div>
              <span className="font-mono-num bg-[var(--ink)] px-1.5 py-0.5 text-[0.62rem] font-bold text-[var(--bg)]">
                +02H
              </span>
              <div className="border border-[var(--ink)] bg-[var(--bg-elevated)] p-3">
                <span className="block text-[0.68rem] text-[var(--ink-muted)]">{t('contact.tzJst')}</span>
                <time data-clock-jst className="font-mono-num text-[1.4rem] font-bold text-[var(--ink)]">
                  {clocks.jst}
                </time>
              </div>
            </div>
            <p className="mt-2 text-[0.8rem] text-[var(--ink-muted)]">{t('contact.tzOverlap')}</p>

            <div className="cv-row mt-6">
              {pdfUrl ? (
                <a href={pdfUrl} download className="brutal-btn brutal-btn--signal">
                  <IconDownload size={13} />
                  {t('contact.cvDownload')}
                </a>
              ) : (
                <button type="button" onClick={() => window.print()} className="brutal-btn">
                  <IconPrint size={13} />
                  {t('contact.cvPrint')}
                </button>
              )}
            </div>

            {/* Cobalt-duotone cropped red-pencil sketch shard (snaps to true red pencil on hover) */}
            <div className="mt-8 hidden max-w-[260px] border border-[var(--ink)] p-1 lg:block" aria-hidden="true">
              <div className="collage-duotone">
                <img
                  src="assets/img/works/oc-red-pencil-thumb.webp"
                  alt=""
                  width="260"
                  height="112"
                  loading="lazy"
                  decoding="async"
                  className="h-[112px] w-full object-cover"
                  style={{ objectPosition: 'center 26%' }}
                />
              </div>
            </div>
          </div>

          <div className="bg-[var(--bg-elevated)]/85 p-1 sm:p-0">
            <h3 className="m-0 mb-3 text-[0.82rem] font-bold text-[var(--ink)]">
              {t('spec.heading')}
            </h3>
            <dl className="m-0 border-t border-[var(--ink)]">
              {[
                ['spec.roleKey', 'spec.roleVal'],
                ['spec.pipelineKey', 'spec.pipelineVal'],
                ['spec.workKey', 'spec.workVal'],
                ['spec.langKey', 'spec.langVal'],
                ['spec.baseKey', 'spec.baseVal'],
              ].map(([kKey, vKey]) => (
                <div
                  key={kKey}
                  className="grid grid-cols-1 gap-1 border-b border-[var(--line)] py-3 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4"
                >
                  <dt className="text-[0.78rem] font-medium text-[var(--ink-muted)]">{t(kKey)}</dt>
                  <dd className="m-0 text-[0.88rem] font-semibold text-[var(--ink)]">{t(vKey)}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              <h4 className="m-0 mb-3 text-[0.82rem] font-bold text-[var(--ink)]">{t('credits.heading')}</h4>
              <table className="w-full border-collapse border-t border-[var(--ink)] text-left text-[0.84rem]">
                <caption className="sr-only">{t('credits.heading')}</caption>
                <thead className="hidden sm:table-header-group">
                  <tr className="border-b border-[var(--line)] text-[0.74rem] text-[var(--ink-muted)]">
                    <th scope="col" className="py-2.5 pr-3 font-medium">{t('credits.colProject')}</th>
                    <th scope="col" className="py-2.5 pr-3 font-medium">{t('credits.colRole')}</th>
                    <th scope="col" className="py-2.5 pr-3 font-medium">{t('credits.colYear')}</th>
                    <th scope="col" className="py-2.5 font-medium">{t('credits.colStudio')}</th>
                  </tr>
                </thead>
                <tbody data-credits-body>
                  {credits.map((row) => (
                    <tr key={row.project} className="block border-b border-[var(--line)] py-2 sm:table-row">
                      <td className="block py-1 pr-3 font-bold sm:table-cell sm:py-2.5">{row.project}</td>
                      <td className="block py-1 pr-3 sm:table-cell sm:py-2.5">{localized(row.role)}</td>
                      <td className="font-mono-num block py-1 pr-3 sm:table-cell sm:py-2.5">{row.year}</td>
                      <td className="block py-1 sm:table-cell sm:py-2.5">{row.studio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-[0.78rem] text-[var(--ink-muted)]">{t('credits.ndaNote')}</p>
              <a
                href={meta?.keyframeListUrl}
                target="_blank"
                rel="noopener"
                className="mt-3 flex min-h-[42px] w-full items-center justify-between gap-2 border-y border-[var(--ink)] py-2.5 text-[0.84rem] font-bold text-[var(--signal-text)] transition-colors hover:bg-[var(--signal)] hover:px-3 hover:text-white"
              >
                <span>{t('credits.verifyLink')}</span>
                <IconArrowUpRight size={14} className="link-arrow" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

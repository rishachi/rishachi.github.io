import { useEffect, useState } from 'react';

export default function ContactColophon({ t, localized, meta, credits, onCopyEmail }) {
  const [clocks, setClocks] = useState({ ict: '--:--', jst: '--:--' });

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
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-[var(--line-strong)] pb-8">
          <div>
            <span className="font-mono-num mb-1.5 block text-[0.7rem] font-bold tracking-[0.18em] text-[var(--signal)]">
              SYS // 005
            </span>
            <h2
              id="contact-title"
              className="font-display m-0 text-[clamp(2.4rem,5vw,4.5rem)] font-black leading-[0.9] tracking-[-0.045em]"
            >
              {t('contact.title')}
            </h2>
          </div>

          <div
            onClick={(e) => {
              if (e.target.closest('a') || e.target.closest('button')) return;
              onCopyEmail(email);
            }}
            className="flex cursor-pointer flex-wrap items-center gap-4"
          >
            <a
              href={`mailto:${email}`}
              className="font-mono-num coarse-target inline-flex min-h-[36px] items-center border-b border-[var(--line-strong)] pb-0.5 text-[clamp(1rem,2vw,1.5rem)] font-bold text-[var(--ink)] transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)]"
            >
              {email}
            </a>
            <button
              type="button"
              data-copy-email
              onClick={() => onCopyEmail(email)}
              className="brutal-btn brutal-btn--signal"
            >
              {t('contact.copyEmail')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <h3 className="m-0 mb-3 text-[0.82rem] font-bold text-[var(--ink)]">
              {t('contact.emailLabel')}
            </h3>
            <div className="border-t border-[var(--line)]">
              <a
                href={meta?.xUrl}
                target="_blank"
                rel="noopener"
                className="flex min-h-[46px] items-baseline justify-between gap-4 border-b border-[var(--line)] py-3 transition-colors hover:text-[var(--signal)]"
              >
                <span className="text-[0.78rem] text-[var(--ink-muted)]">{t('contact.xLabel')}</span>
                <strong className="text-[0.92rem] font-bold">
                  {meta?.xHandle} <span className="link-arrow" aria-hidden="true">↗</span>
                </strong>
              </a>
              <a
                href={meta?.pixivUrl}
                target="_blank"
                rel="noopener"
                className="flex min-h-[46px] items-baseline justify-between gap-4 border-b border-[var(--line)] py-3 transition-colors hover:text-[var(--signal)]"
              >
                <span className="text-[0.78rem] text-[var(--ink-muted)]">{t('contact.pixivLabel')}</span>
                <strong className="text-[0.92rem] font-bold">
                  pixiv/26900996 <span className="link-arrow" aria-hidden="true">↗</span>
                </strong>
              </a>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="chamfer-sm border border-[var(--line-strong)] bg-[var(--bg-elevated)] p-3">
                <span className="block text-[0.7rem] text-[var(--ink-muted)]">{t('contact.tzIct')}</span>
                <time data-clock-ict className="font-mono-num text-[1.45rem] font-bold text-[var(--signal)]">
                  {clocks.ict}
                </time>
              </div>
              <div className="chamfer-sm border border-[var(--line-strong)] bg-[var(--bg-elevated)] p-3">
                <span className="block text-[0.7rem] text-[var(--ink-muted)]">{t('contact.tzJst')}</span>
                <time data-clock-jst className="font-mono-num text-[1.45rem] font-bold text-[var(--ink)]">
                  {clocks.jst}
                </time>
              </div>
            </div>
            <p className="mt-2 text-[0.8rem] text-[var(--ink-muted)]">{t('contact.tzOverlap')}</p>

            <div className="cv-row mt-6">
              {pdfUrl ? (
                <a href={pdfUrl} download className="brutal-btn brutal-btn--signal">
                  {t('contact.cvDownload')} ↓
                </a>
              ) : (
                <button type="button" onClick={() => window.print()} className="brutal-btn">
                  {t('contact.cvPrint')}
                </button>
              )}
            </div>

            {/* Subtle cropped red-pencil sketch shard accent */}
            <div className="mt-8 hidden max-w-[260px] overflow-hidden border border-[var(--line)] bg-white p-1 lg:block" aria-hidden="true">
              <img
                src="assets/img/works/oc-red-pencil-thumb.webp"
                alt=""
                width="260"
                height="112"
                loading="lazy"
                decoding="async"
                className="h-[112px] w-full object-cover opacity-90"
                style={{ objectPosition: 'center 26%' }}
              />
            </div>
          </div>

          <div>
            <h3 className="m-0 mb-3 text-[0.82rem] font-bold text-[var(--ink)]">
              {t('spec.heading')}
            </h3>
            <dl className="m-0 border-t border-[var(--line)]">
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
              <table className="w-full border-collapse border-t border-[var(--line)] text-left text-[0.84rem]">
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
                className="mt-3 flex min-h-[42px] w-full items-center justify-between gap-2 border-y border-[var(--line-strong)] py-2.5 text-[0.84rem] font-bold text-[var(--blue)] transition-colors hover:border-[var(--signal)] hover:text-[var(--signal)]"
              >
                <span>{t('credits.verifyLink')}</span>
                <span className="link-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

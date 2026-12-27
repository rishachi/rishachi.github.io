import { useCallback, useEffect, useRef, useState } from 'react';
import i18nData from '../data/i18n.json';
import projectsData from '../data/projects.json';
import { VALID_FILTERS, cn } from './lib/utils';
import Header from './components/Header';
import SystemBackdrop from './components/SystemBackdrop';
import HeroShowreel from './components/HeroShowreel';
import MultiPlaneStage from './components/MultiPlaneStage';
import CutBreakdown from './components/CutBreakdown';
import WorksArchive from './components/WorksArchive';
import ScreeningLightbox from './components/ScreeningLightbox';
import ContactColophon from './components/ContactColophon';

function readInitialLang() {
  try {
    const s = localStorage.getItem('rish:lang');
    if (s === 'ja' || s === 'en') return s;
  } catch {}
  return 'en';
}

function readInitialTheme() {
  try {
    return localStorage.getItem('rish:theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function readInitialFilter() {
  try {
    const p = new URLSearchParams(window.location.search).get('filter');
    if (p && VALID_FILTERS.includes(p)) return p;
  } catch {}
  return 'all';
}

function readInitialCutId() {
  const activeCuts = (projectsData.breakdowns || []).filter((b) => b.enabled !== false);
  try {
    const p = new URLSearchParams(window.location.search).get('cut');
    if (p && activeCuts.some((c) => c.id === p)) return p;
  } catch {}
  return activeCuts[0]?.id || null;
}

export default function App() {
  const [lang, setLangState] = useState(readInitialLang);
  const [theme, setThemeState] = useState(readInitialTheme);
  const [activeFilter, setActiveFilterState] = useState(readInitialFilter);
  const [activeCutId, setActiveCutIdState] = useState(readInitialCutId);
  const [lightboxState, setLightboxState] = useState({ list: [], index: -1 });
  const [toast, setToast] = useState('');
  const toastTimer = useRef(0);

  const t = useCallback(
    (key) => i18nData[lang]?.[key] ?? i18nData.en?.[key] ?? key,
    [lang]
  );

  const localized = useCallback(
    (obj) => {
      if (!obj) return '';
      if (typeof obj === 'string') return obj;
      return obj[lang] ?? obj.en ?? '';
    },
    [lang]
  );

  // Sync language with <html>, <title>, meta description & localStorage
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('meta.title');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.description'));
    try { localStorage.setItem('rish:lang', lang); } catch {}
  }, [lang, t]);

  // Sync theme with <html>, theme-color & localStorage
  useEffect(() => {
    const isLight = theme === 'light';
    if (isLight) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', isLight ? '#f7f8f5' : '#08090b');
    try { localStorage.setItem('rish:theme', theme); } catch {}
  }, [theme]);

  // Sync URL ?filter= and ?cut=
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (activeFilter !== 'all') params.set('filter', activeFilter);
      else params.delete('filter');
      const defaultCut = (projectsData.breakdowns || []).find((b) => b.enabled !== false)?.id;
      if (activeCutId && activeCutId !== defaultCut) params.set('cut', activeCutId);
      else params.delete('cut');
      const qs = params.toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
      history.replaceState(null, '', nextUrl);
    } catch {}
  }, [activeFilter, activeCutId]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2500);
  }, []);

  const handleCopyEmail = useCallback(async (email) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(t('contact.copiedToast'));
  }, [showToast, t]);

  const handleOpenWorkById = useCallback((id) => {
    const list = projectsData.works || [];
    const idx = list.findIndex((w) => w.id === id);
    if (idx !== -1) setLightboxState({ list, index: idx });
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">{t('a11y.skip')}</a>
      <div className="scroll-progress" aria-hidden="true" />
      <SystemBackdrop />

      <Header
        t={t}
        lang={lang}
        setLang={setLangState}
        theme={theme}
        toggleTheme={() => setThemeState((v) => (v === 'light' ? 'dark' : 'light'))}
      />

      <main id="main" tabIndex={-1}>
        <HeroShowreel
          t={t}
          localized={localized}
          lang={lang}
          clips={projectsData.showreel?.clips || []}
          youtubeReelUrl={projectsData.meta?.youtubeReelUrl}
          onOpenWorkById={handleOpenWorkById}
        />

        <MultiPlaneStage t={t} />

        <CutBreakdown
          t={t}
          localized={localized}
          breakdowns={projectsData.breakdowns || []}
          activeCutId={activeCutId}
          setActiveCutId={setActiveCutIdState}
        />

        <WorksArchive
          t={t}
          localized={localized}
          works={projectsData.works || []}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilterState}
          onOpenWork={(list, index) => setLightboxState({ list, index })}
        />

        <ContactColophon
          t={t}
          localized={localized}
          meta={projectsData.meta}
          credits={projectsData.credits || []}
          onCopyEmail={handleCopyEmail}
        />
      </main>

      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-[0.8rem] text-[var(--ink-muted)] sm:px-6 lg:px-8">
          <span>{t('footer.copy')}</span>
          <a href="#hero" className="coarse-target inline-flex min-h-[28px] items-center hover:text-[var(--ink)]">
            {t('footer.top')}
          </a>
        </div>
      </footer>

      <ScreeningLightbox
        t={t}
        localized={localized}
        list={lightboxState.list}
        index={lightboxState.index}
        onClose={() => setLightboxState({ list: [], index: -1 })}
        onNavigate={(nextIdx) => setLightboxState((prev) => ({ ...prev, index: nextIdx }))}
      />

      <div data-toast role="status" aria-live="polite" className={cn('toast-bar', toast && 'is-visible')}>
        {toast}
      </div>
    </>
  );
}

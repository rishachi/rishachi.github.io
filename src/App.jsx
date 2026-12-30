import { useCallback, useEffect, useRef, useState } from 'react';
import i18nData from '../data/i18n.json';
import projectsData from '../data/projects.json';
import { VALID_FILTERS, cn } from './lib/utils';
import SystemBackdrop from './components/SystemBackdrop';
import KineticSparks from './components/KineticSparks';
import Header from './components/Header';
import HeroShowreel from './components/HeroShowreel';
import MultiPlaneStage from './components/MultiPlaneStage';
import CutBreakdown from './components/CutBreakdown';
import WorksArchive from './components/WorksArchive';
import ScreeningLightbox from './components/ScreeningLightbox';
import ContactColophon from './components/ContactColophon';

const SECTION_META = [
  { id: 'hero', code: '001', label: 'REEL' },
  { id: 'multiplane', code: '002', label: 'DEPTH' },
  { id: 'breakdown', code: '003', label: 'BREAKDOWN' },
  { id: 'works', code: '004', label: 'ARCHIVE' },
  { id: 'contact', code: '005', label: 'CONTACT' },
];

function readInitialLang() {
  try {
    const s = localStorage.getItem('rish:lang');
    if (s === 'ja' || s === 'en') return s;
  } catch {}
  return 'en';
}

function readInitialTheme() {
  try {
    return localStorage.getItem('rish:theme:v11') === 'noir' ? 'noir' : 'paper';
  } catch {
    return 'paper';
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
  const [activeSection, setActiveSection] = useState(SECTION_META[0]);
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

  useEffect(() => {
    const sections = SECTION_META.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          const found = SECTION_META.find((s) => s.id === visible[0].target.id);
          if (found) setActiveSection(found);
        }
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    sections.forEach((sec) => observer.observe(sec));
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveSection(SECTION_META[SECTION_META.length - 1]);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('meta.title');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.description'));
    try { localStorage.setItem('rish:lang', lang); } catch {}
  }, [lang, t]);

  useEffect(() => {
    const isNoir = theme === 'noir';
    if (isNoir) document.documentElement.dataset.theme = 'noir';
    else delete document.documentElement.dataset.theme;
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', isNoir ? '#060812' : '#f8f9fd');
    try { localStorage.setItem('rish:theme:v11', theme); } catch {}
  }, [theme]);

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

  const handleOpenWorkById = useCallback((workId) => {
    const list = projectsData.works || [];
    const idx = list.findIndex((item) => item.id === workId);
    if (idx >= 0) {
      setLightboxState({ list, index: idx });
    }
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">{t('a11y.skip')}</a>
      <div className="scroll-progress" aria-hidden="true" />
      <SystemBackdrop activeCode={activeSection.code} activeLabel={activeSection.label} />
      <KineticSparks />

      <Header
        t={t}
        lang={lang}
        setLang={setLangState}
        theme={theme}
        activeSection={activeSection}
        toggleTheme={() => setThemeState((v) => (v === 'noir' ? 'paper' : 'noir'))}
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
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 pb-20 pt-6 text-[0.8rem] text-[var(--ink-muted)] sm:px-6 md:pb-6 lg:px-8 xl:pr-12">
          <span className="font-mono-num">{t('footer.copy')}</span>
          <a href="#hero" className="coarse-target inline-flex min-h-[28px] items-center font-bold hover:text-[var(--signal-text)]">
            {t('footer.top')}
          </a>
        </div>
      </footer>

      {/* Mobile safe-area quick-jump nav */}
      <nav data-mobile-nav aria-label="Mobile quick navigation" className="mobile-quick-nav grid grid-cols-4 md:hidden">
        {[
          { id: 'hero', key: 'nav.reel', code: '01' },
          { id: 'breakdown', key: 'nav.breakdown', code: '03' },
          { id: 'works', key: 'nav.works', code: '04' },
          { id: 'contact', key: 'nav.contact', code: '05' },
        ].map((item) => {
          const isCur = (activeSection.id === 'multiplane' ? 'hero' : activeSection.id) === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isCur ? 'location' : undefined}
              className={cn(
                'flex min-h-[50px] flex-col items-center justify-center gap-0.5 text-[0.68rem] font-bold transition-colors',
                isCur
                  ? 'bg-[var(--signal)] text-[var(--signal-ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              )}
            >
              <span className="font-mono-num text-[0.58rem] opacity-80">{item.code}</span>
              <span className="truncate">{t(item.key)}</span>
            </a>
          );
        })}
      </nav>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {`${activeFilter} | ${activeCutId || ''}`}
      </div>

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

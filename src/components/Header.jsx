import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';

const NAV_ITEMS = [
  { id: 'hero', key: 'nav.reel' },
  { id: 'breakdown', key: 'nav.breakdown' },
  { id: 'works', key: 'nav.works' },
  { id: 'contact', key: 'nav.contact' },
];

export default function Header({ t, lang, setLang, theme, toggleTheme }) {
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    sections.forEach((sec) => observer.observe(sec));
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveId('contact');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const isLight = theme === 'light';

  return (
    <header className="site-header sticky top-0 z-[100] h-[var(--header-h)] border-b border-[var(--line)] bg-[var(--header-bg)] backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#hero" aria-label="RiSH Portfolio Home" className="coarse-target inline-flex min-h-[32px] shrink-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="chamfer-sm grid h-6 w-6 place-items-center bg-[var(--acid)] font-[var(--f-jp)] text-[0.8rem] font-black leading-none text-[#08090b]"
          >
            八
          </span>
          <span className="font-display text-[1rem] font-black tracking-tight">RiSH</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  'coarse-target relative inline-flex min-h-[32px] items-center whitespace-nowrap px-3 text-[0.8rem] font-semibold tracking-tight transition-colors',
                  active ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                )}
              >
                {t(item.key)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-1px] left-3 right-3 h-[2px] bg-[var(--acid)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#contact"
            className="header-status hidden min-h-[32px] items-center whitespace-nowrap px-2 text-[0.76rem] font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] xl:inline-flex"
          >
            {t('header.status')}
          </a>
          <button
            type="button"
            data-theme-toggle
            aria-pressed={isLight}
            aria-label={t('header.themeAria')}
            onClick={toggleTheme}
            className="coarse-target inline-flex min-h-[32px] items-center justify-center whitespace-nowrap border border-[var(--line-strong)] px-2.5 text-[0.74rem] font-semibold text-[var(--ink-soft)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            <span data-theme-label>{isLight ? t('header.themeDark') : t('header.themePaper')}</span>
          </button>
          <div role="group" aria-label="Language" className="inline-flex border border-[var(--line-strong)]">
            <button
              type="button"
              data-lang-btn="en"
              lang="en"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              className={cn(
                'coarse-target inline-flex min-h-[30px] min-w-[36px] items-center justify-center px-2 text-[0.72rem] font-bold transition-colors',
                lang === 'en'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              )}
            >
              EN
            </button>
            <button
              type="button"
              data-lang-btn="ja"
              lang="ja"
              aria-pressed={lang === 'ja'}
              onClick={() => setLang('ja')}
              className={cn(
                'coarse-target inline-flex min-h-[30px] min-w-[36px] items-center justify-center border-l border-[var(--line)] px-2 text-[0.72rem] font-bold transition-colors',
                lang === 'ja'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              )}
            >
              JP
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

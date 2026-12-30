import { cn } from '../lib/utils';

const NAV_ITEMS = [
  { id: 'hero', key: 'nav.reel' },
  { id: 'breakdown', key: 'nav.breakdown' },
  { id: 'works', key: 'nav.works' },
  { id: 'contact', key: 'nav.contact' },
];

export default function Header({ t, lang, setLang, theme, activeSection, toggleTheme }) {
  const isNoir = theme === 'noir';
  const activeId = activeSection?.id === 'multiplane' ? 'hero' : (activeSection?.id || 'hero');

  return (
    <header className="site-header sticky top-0 z-[100] h-[var(--header-h)] border-b border-[var(--line)] bg-[var(--header-bg)] backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 xl:pr-12">
        <div className="flex min-w-0 items-center gap-3">
          <a href="#hero" aria-label="RiSH Portfolio Home" className="coarse-target inline-flex min-h-[32px] shrink-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-7 w-7 place-items-center border border-[var(--ink)] bg-[var(--signal)] font-mincho text-[0.86rem] font-extrabold leading-none text-[var(--signal-ink)]"
            >
              八
            </span>
            <span className="font-serif-ed text-[1.22rem] font-bold italic leading-none tracking-tight text-[var(--ink)]">
              RiSH
            </span>
          </a>
          <span
            aria-hidden="true"
            className="font-mono-num hidden border border-[var(--line-strong)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[0.64rem] font-bold tracking-[0.12em] text-[var(--signal-text)] lg:inline-flex"
          >
            X-SHEET // {activeSection?.code || '001'}
          </span>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? 'location' : undefined}
                className={cn(
                  'coarse-target relative inline-flex min-h-[32px] items-center whitespace-nowrap px-3 text-[0.8rem] font-bold tracking-tight transition-colors',
                  active ? 'text-[var(--signal-text)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                )}
              >
                {t(item.key)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-1px] left-3 right-3 h-[2px] bg-[var(--signal)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#contact"
            className="header-status hidden min-h-[32px] items-center whitespace-nowrap border-l border-[var(--line)] pl-3 pr-1 text-[0.75rem] font-semibold text-[var(--ink-muted)] transition-colors hover:text-[var(--signal-text)] xl:inline-flex"
          >
            {t('header.status')}
          </a>
          <button
            type="button"
            data-theme-toggle
            aria-pressed={isNoir}
            aria-label={t('header.themeAria')}
            onClick={toggleTheme}
            className="coarse-target inline-flex min-h-[32px] items-center justify-center whitespace-nowrap border border-[var(--line-strong)] bg-[var(--bg-elevated)] px-2.5 text-[0.72rem] font-bold text-[var(--ink)] transition-colors hover:border-[var(--signal)] hover:bg-[var(--control-hover)]"
          >
            <span data-theme-label>{isNoir ? t('header.themePaper') : t('header.themeDark')}</span>
          </button>
          <div role="group" aria-label="Language" className="inline-flex border border-[var(--line-strong)] bg-[var(--bg-elevated)]">
            <button
              type="button"
              data-lang-btn="en"
              lang="en"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              className={cn(
                'coarse-target inline-flex min-h-[30px] min-w-[36px] items-center justify-center px-2 text-[0.72rem] font-bold transition-colors',
                lang === 'en'
                  ? 'bg-[var(--signal)] text-[var(--signal-ink)]'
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
                  ? 'bg-[var(--signal)] text-[var(--signal-ink)]'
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

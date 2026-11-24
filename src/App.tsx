import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './lib/gsap';
import { CutEntry } from './data/cuts';
import type { Lang } from './data/i18n';
import { Preloader } from './components/Preloader';
import { PegBarHUD, KomaCadence, StudioTheme } from './components/PegBarHUD';
import { MagneticCursor } from './components/MagneticCursor';
import { HeroSection } from './components/HeroSection';
import { LightboxScrubber } from './components/LightboxScrubber';
import { SatsueiXRayLoupe } from './components/SatsueiXRayLoupe';
import { KomaUchiSimulator } from './components/KomaUchiSimulator';
import { CutArchive } from './components/CutArchive';
import { CutBreakdownModal } from './components/CutBreakdownModal';
import { PipelineToolchain } from './components/PipelineToolchain';
import { FooterSection } from './components/FooterSection';
import { ContactModal } from './components/ContactModal';

function getInitialTheme(): StudioTheme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'lightbox') return 'lightbox';
  }
  return 'daylight';
}

function getInitialLang(): Lang {
  if (typeof document !== 'undefined') {
    const l = document.documentElement.lang;
    if (l === 'ja' || l === 'vi' || l === 'en') return l;
  }
  return 'en';
}

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [theme, setTheme] = useState<StudioTheme>(getInitialTheme);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [cadence, setCadence] = useState<KomaCadence>(2);
  const [selectedCut, setSelectedCut] = useState<{
    cut: CutEntry;
    flipState: Flip.FlipState | null;
  } | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const hudUpdaterRef = useRef<((frame: number, stageLabel: string) => void) | null>(null);
  const velocitySubscriberRef = useRef<((velocity: number) => void) | null>(null);

  const modalOpen = Boolean(selectedCut) || contactOpen;

  // Persist Daylight Studio vs Lightbox Mode theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('rish:theme', theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Persist EN / 日本語 / VI language selection
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('rish:lang', lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'daylight' ? 'lightbox' : 'daylight'));
  }, []);

  // Initialize Lenis Smooth Scroll synchronized with GSAP ScrollTrigger + Ticker
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: !prefersReduced,
      lerp: prefersReduced ? 1 : 0.1,
    });
    lenisRef.current = lenis;

    const detectActiveStage = (): string => {
      const stages = document.querySelectorAll<HTMLElement>('[data-stage-label]');
      const probeY = window.innerHeight * 0.38;
      let activeLabel = '00 DESK HERO // 原画・撮影';
      stages.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= 80) {
          activeLabel = el.getAttribute('data-stage-label') || activeLabel;
        }
      });
      return activeLabel;
    };

    const handleScroll = () => {
      ScrollTrigger.update();

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.max(0, Math.min(1, lenis.scroll / maxScroll));
      const frame = Math.min(240, Math.max(1, Math.round(progress * 239) + 1));

      if (hudUpdaterRef.current) {
        hudUpdaterRef.current(frame, detectActiveStage());
      }
      if (velocitySubscriberRef.current) {
        velocitySubscriberRef.current(lenis.velocity);
      }
    };

    lenis.on('scroll', handleScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Anchor smooth scroll delegation
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -52, duration: 0.9 });
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock background smooth scrolling when inspection sheet or booking modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (modalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [modalOpen]);

  const handleSelectCut = useCallback((cut: CutEntry, flipState: Flip.FlipState) => {
    setSelectedCut({ cut, flipState });
  }, []);

  const handleCloseCut = useCallback(() => {
    setSelectedCut(null);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
    window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 60);
  }, []);

  return (
    <div className="min-h-dvh relative">
      {/* Static tactile animation-paper grain layer */}
      <div className="paper-grain-overlay" aria-hidden="true" />

      {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}

      <MagneticCursor />

      <PegBarHUD
        theme={theme}
        onToggleTheme={toggleTheme}
        lang={lang}
        onChangeLang={setLang}
        cadence={cadence}
        onOpenContact={() => setContactOpen(true)}
        scrollFrameRef={hudUpdaterRef}
      />

      <main>
        <HeroSection
          ready={preloaderDone}
          lang={lang}
          velocitySubscriberRef={velocitySubscriberRef}
        />

        <LightboxScrubber cadence={cadence} modalOpen={modalOpen} lang={lang} />

        <SatsueiXRayLoupe lang={lang} />

        <KomaUchiSimulator cadence={cadence} onChangeCadence={setCadence} lang={lang} />

        <CutArchive onSelectCut={handleSelectCut} lang={lang} />

        <PipelineToolchain lang={lang} />
      </main>

      <FooterSection onOpenContact={() => setContactOpen(true)} lang={lang} />

      <CutBreakdownModal
        cut={selectedCut?.cut ?? null}
        flipState={selectedCut?.flipState ?? null}
        onClose={handleCloseCut}
        lang={lang}
      />

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        lang={lang}
      />
    </div>
  );
}

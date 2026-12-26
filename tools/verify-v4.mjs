import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';

const EDGE_PATHS = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
const BROWSER_PATH = EDGE_PATHS.find((p) => fs.existsSync(p));
const ARTIFACT_DIR = 'C:\\Users\\Rish\\.gemini\\antigravity\\brain\\2d867622-74e4-4214-9e31-b1b152591aed';
const BASE_URL = process.env.PORT ? `http://localhost:${process.env.PORT}` : 'http://localhost:3000';

const contrastHelperCode = () => {
  const parseRgba = (str) => {
    const m = str.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    if (!m) return { r: 0, g: 0, b: 0, a: 1 };
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
  };
  const blendOver = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });
  const effectiveBg = (el) => {
    // Active pills inside .pill-track.has-glide sit transparently on top of sibling .pill-glide
    if (
      el.parentElement?.classList.contains('has-glide') &&
      (el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true')
    ) {
      const glide = el.parentElement.querySelector(':scope > .pill-glide');
      if (glide) {
        const gc = parseRgba(getComputedStyle(glide).backgroundColor);
        if (gc.a >= 0.999) return gc;
      }
    }
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c.a > 0) layers.push(c);
      if (c.a >= 0.999) break;
      cur = cur.parentElement;
    }
    const isPaper = document.documentElement.dataset.theme === 'paper';
    let base = isPaper ? { r: 244, g: 240, b: 230, a: 1 } : { r: 9, g: 9, b: 11, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) {
      base = blendOver(layers[i], base);
    }
    return base;
  };
  const relLum = ({ r, g, b }) => {
    const ch = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  };
  const contrastRatio = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const fg = parseRgba(getComputedStyle(el).color);
    const bg = effectiveBg(el);
    const l1 = Math.max(relLum(fg), relLum(bg));
    const l2 = Math.min(relLum(fg), relLum(bg));
    return Number(((l1 + 0.05) / (l2 + 0.05)).toFixed(2));
  };
  return {
    btnPrimary: contrastRatio('.btn--primary'),
    activeFilter: contrastRatio('.filter-btn[aria-selected="true"]'),
    heroSummary: contrastRatio('.hero__summary'),
    cardDesc: contrastRatio('.work-card__desc'),
    headerStatus: contrastRatio('.header-status'),
    themeToggle: contrastRatio('.theme-toggle'),
    stagePillB: contrastRatio('.stage-pill--b[aria-pressed="true"]'),
  };
};

async function run() {
  if (!BROWSER_PATH) throw new Error('No Edge/Chrome executable found.');
  console.log('=== VERIFYING EDITORIAL MONOGRAPH V6.0 PORTFOLIO ===\n');

  const browser = await puppeteer.launch({
    executablePath: BROWSER_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required'],
  });

  try {
    const page = await browser.newPage();
    const consoleErrors = [];
    const failedRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('fonts.g')) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-grid] .work-card');
    await new Promise((r) => setTimeout(r, 450));

    // 1. Desktop EN Hero (Cinema Dark) + Auto-Play + Above-the-fold controls check
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v11-hero-dark-en.png') });
    const heroChecks = await page.evaluate(() => {
      const video = document.getElementById('reel-video');
      const controlsRect = document.querySelector('.reel-controls')?.getBoundingClientRect();
      return {
        lang: document.documentElement.lang,
        theme: document.documentElement.dataset.theme || 'dark',
        role: document.querySelector('[data-i18n="hero.role"]')?.textContent.trim(),
        status: document.querySelector('[data-i18n="header.status"]')?.textContent.trim(),
        poster: video?.getAttribute('poster'),
        muted: video?.muted,
        autoplayAttr: Boolean(video?.hasAttribute('autoplay')),
        playingOrReady: Boolean(video && (!video.paused || video.readyState >= 2)),
        hasWebm: Boolean(video?.querySelector('source[type="video/webm"]')),
        hasMp4: Boolean(video?.querySelector('source[type="video/mp4"]')),
        controlsBottom: controlsRect ? Math.round(controlsRect.bottom) : null,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        hasEditorialRail: Boolean(document.querySelector('.editorial-rail')),
      };
    });
    console.log('[1. HERO, AUTOPLAY & FOLD]', heroChecks);
    if (!heroChecks.hasWebm || !heroChecks.hasMp4 || !heroChecks.autoplayAttr || !heroChecks.playingOrReady || heroChecks.overflow) {
      throw new Error(`Hero / Showreel check failed: ${JSON.stringify(heroChecks)}`);
    }

    // 2. 24fps Frame stepping (reset to frame 0 after confirming autoplay), Mute, Speed & Zero-Jump
    await page.evaluate(() => {
      const v = document.getElementById('reel-video');
      if (v) {
        v.pause();
        v.currentTime = 0;
      }
    });
    await new Promise((r) => setTimeout(r, 150));
    const hBefore = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    await page.click('[data-reel-next]');
    await page.click('[data-reel-next]');
    await page.keyboard.press('Period');
    await new Promise((r) => setTimeout(r, 200));
    const afterNext = await page.evaluate(() => ({
      xsheet: document.querySelector('[data-reel-xsheet]')?.textContent.trim(),
      frames: document.querySelector('[data-reel-frames]')?.textContent.trim(),
      time: Number(document.getElementById('reel-video')?.currentTime.toFixed(5)),
    }));
    await page.keyboard.press('Comma');
    await new Promise((r) => setTimeout(r, 150));
    const afterPrev = await page.evaluate(() => ({
      xsheet: document.querySelector('[data-reel-xsheet]')?.textContent.trim(),
      time: Number(document.getElementById('reel-video')?.currentTime.toFixed(5)),
    }));
    await page.click('[data-reel-mute]');
    await page.click('[data-reel-speed]'); // 1.0x -> 0.5x
    await page.click('[data-reel-clips] button:nth-of-type(2)');
    await new Promise((r) => setTimeout(r, 200));
    const hAfterWind = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    await page.click('[data-reel-clips] button:nth-of-type(3)');
    await new Promise((r) => setTimeout(r, 200));
    const hAfterC185 = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    const speedWhileSwitched = await page.evaluate(() => ({
      btnText: document.querySelector('[data-reel-speed]')?.textContent.trim(),
      rate: document.getElementById('reel-video')?.playbackRate,
    }));
    await page.click('[data-reel-speed]');
    const speedAfterOneClick = await page.evaluate(() => ({
      btnText: document.querySelector('[data-reel-speed]')?.textContent.trim(),
      rate: document.getElementById('reel-video')?.playbackRate,
    }));
    await page.click('[data-reel-clips] button:nth-of-type(1)');
    await new Promise((r) => setTimeout(r, 150));
    const mutedAfterClick = await page.evaluate(() => document.getElementById('reel-video')?.muted);
    console.log('[2. 24FPS, MUTE, SPEED & ZERO-JUMP]', {
      afterNext,
      afterPrev,
      mutedAfterClick,
      heights: { golden: hBefore, wind: hAfterWind, c185: hAfterC185 },
      speedWhileSwitched,
      speedAfterOneClick,
    });
    if (
      afterNext.xsheet !== '00 + 04k' ||
      afterPrev.xsheet !== '00 + 03k' ||
      mutedAfterClick !== false ||
      Math.abs(hBefore - hAfterWind) > 0.5 ||
      Math.abs(hBefore - hAfterC185) > 0.5 ||
      speedWhileSwitched.btnText !== '0.5x' ||
      speedAfterOneClick.btnText !== '1.0x' ||
      speedAfterOneClick.rate !== 1
    ) {
      throw new Error('24fps step, mute, zero-jump height, or speed sync check failed.');
    }

    // 3. Theme Toggle (Paper Light Table) + Persistence + Paper Contrast Audit
    await page.click('[data-theme-toggle]');
    await new Promise((r) => setTimeout(r, 200));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-grid] .work-card');
    await new Promise((r) => setTimeout(r, 300));
    const paperAudit = await page.evaluate((fnSrc) => {
      const getContrast = new Function(`return (${fnSrc})()`);
      return {
        theme: document.documentElement.dataset.theme || 'dark',
        toggleLabel: document.querySelector('[data-theme-label]')?.textContent.trim(),
        contrast: getContrast(),
      };
    }, contrastHelperCode.toString());
    console.log('[3. PAPER THEME PERSISTENCE & CONTRAST]', paperAudit);
    if (paperAudit.theme !== 'paper' || Object.values(paperAudit.contrast).some((v) => v === null || v < 4.5)) {
      throw new Error(`Paper theme check failed: ${JSON.stringify(paperAudit)}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v11-hero-paper-en.png') });

    // Switch back to Dark mode, then test JP language persistence
    await page.click('[data-theme-toggle]');
    await page.click('[data-lang-btn="ja"]');
    await new Promise((r) => setTimeout(r, 200));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-grid] .work-card');
    const jpPersisted = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      theme: document.documentElement.dataset.theme || 'dark',
      role: document.querySelector('[data-i18n="hero.role"]')?.textContent.trim(),
      status: document.querySelector('[data-i18n="header.status"]')?.textContent.trim(),
      rawKeys: [...document.querySelectorAll('[data-i18n]')].filter((el) => el.textContent.trim() === el.dataset.i18n).length,
    }));
    console.log('[3B. JP PERSISTENCE]', jpPersisted);
    if (jpPersisted.lang !== 'ja' || jpPersisted.theme !== 'dark' || jpPersisted.rawKeys > 0) {
      throw new Error('JP language persistence or theme reset failed.');
    }

    // 4. Breakdown Viewer: Pegbar + Split Wipe + Light Table (Onion-Skin) + Flip A/B
    await page.evaluate(() => document.getElementById('breakdown').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 300));
    await page.click('[data-stage-a-group] button:nth-child(2)'); // Genga
    await page.click('[data-stage-b-group] button:nth-child(4)'); // Comp
    await page.hover('[data-stage-b-group] button:nth-child(4)');
    await new Promise((r) => setTimeout(r, 150));
    const stagePillBHover = await page.evaluate(() => {
      const btn = document.querySelector('[data-stage-b-group] button[aria-pressed="true"]');
      if (!btn) return null;
      const s = getComputedStyle(btn);
      return { color: s.color, borderColor: s.borderColor, backgroundColor: s.backgroundColor };
    });
    const knob = await page.$('[data-compare-knob]');
    await knob.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await new Promise((r) => setTimeout(r, 150));
    const wipeState = await page.evaluate(() => ({
      hasPegbar: Boolean(document.querySelector('.pegbar svg')),
      cutsCount: document.querySelectorAll('[data-breakdown-cuts] .cut-tab').length,
      splitVal: document.querySelector('[data-compare-knob]')?.getAttribute('aria-valuenow'),
      badgeA: document.querySelector('[data-compare-badge-a]')?.textContent.trim(),
      badgeB: document.querySelector('[data-compare-badge-b]')?.textContent.trim(),
    }));

    // Switch to Light Table (onion-skin)
    await page.click('[data-bd-mode="onion"]');
    await new Promise((r) => setTimeout(r, 200));
    const onionBeforeFlip = await page.evaluate(() => ({
      mode: document.querySelector('[data-compare-stage]')?.dataset.mode,
      onionVisible: !document.querySelector('[data-onion-bar]')?.hidden,
      badgeA: document.querySelector('[data-compare-badge-a]')?.textContent.trim(),
      badgeB: document.querySelector('[data-compare-badge-b]')?.textContent.trim(),
    }));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v9-breakdown-lighttable-jp.png') });

    // Test Flip A/B swaps badges cleanly
    await page.click('[data-bd-flip]');
    await new Promise((r) => setTimeout(r, 150));
    const afterFlip = await page.evaluate(() => ({
      badgeA: document.querySelector('[data-compare-badge-a]')?.textContent.trim(),
      badgeB: document.querySelector('[data-compare-badge-b]')?.textContent.trim(),
      onionVal: document.querySelector('[data-onion-val]')?.textContent.trim(),
    }));
    // Reset back to wipe for normal state
    await page.click('[data-bd-flip]');
    await page.click('[data-bd-mode="wipe"]');

    console.log('[4. BREAKDOWN PEGBAR, LIGHT TABLE & FLIP]', { wipeState, stagePillBHover, onionBeforeFlip, afterFlip });
    if (
      !wipeState.hasPegbar ||
      wipeState.cutsCount !== 3 ||
      wipeState.splitVal !== '42' ||
      stagePillBHover?.borderColor !== 'rgb(56, 189, 248)' ||
      onionBeforeFlip.mode !== 'onion' ||
      !onionBeforeFlip.onionVisible ||
      afterFlip.badgeA !== onionBeforeFlip.badgeB ||
      afterFlip.badgeB !== onionBeforeFlip.badgeA
    ) {
      throw new Error(`Breakdown check failed: ${JSON.stringify({ wipeState, stagePillBHover, onionBeforeFlip, afterFlip })}`);
    }

    // Switch back to EN for Works/Contact captures
    await page.click('[data-lang-btn="en"]');
    await page.waitForFunction(() => document.documentElement.lang === 'en');
    await new Promise((r) => setTimeout(r, 150));

    // 5. Works Asymmetric 12-Col Grid, Hover-to-Play & Lightbox 24fps Stepping
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 250));
    const filterCounts = {};
    for (const cat of ['all', 'layout', 'genga', 'douga-paint']) {
      await page.click(`[data-filter="${cat}"]`);
      await page.waitForFunction(
        (c) => document.querySelector('[data-works-grid]')?.dataset.activeFilter === c,
        { timeout: 5000 },
        cat
      );
      await new Promise((r) => setTimeout(r, 220));
      filterCounts[cat] = await page.$$eval('[data-works-grid] .work-card', (els) => els.length);
    }
    await page.click('[data-filter="layout"]');
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'layout');
    await new Promise((r) => setTimeout(r, 300));
    const hasC289 = await page.evaluate(() => Boolean(document.querySelector('[data-work-id="c289-lo"]')));
    if (!hasC289) throw new Error('Cut 289 (c289-lo) missing in layout tab.');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v10-works-layout-c289.png') });

    await page.click('[data-filter="douga-paint"]');
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'douga-paint');
    await new Promise((r) => setTimeout(r, 300));
    const hasC230 = await page.evaluate(() => Boolean(document.querySelector('[data-work-id="c230-comp"]')));
    if (!hasC230) throw new Error('Cut 230 (c230-comp) missing in douga-paint tab.');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v10-works-douga-c230.png') });

    await page.click('[data-filter="all"]');
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'all');
    await new Promise((r) => setTimeout(r, 250));

    const asymmetricWidths = await page.evaluate(() => {
      const c7 = document.querySelector('[data-work-id="c288-genga"]')?.getBoundingClientRect().width || 0;
      const c5 = document.querySelector('[data-work-id="c278-genga"]')?.getBoundingClientRect().width || 0;
      const c6 = document.querySelector('[data-work-id="c185a-genga"]')?.getBoundingClientRect().width || 0;
      return { span4: Math.round(c7), span7: Math.round(c5), span5: Math.round(c6) };
    });

    // Hover video card -> preview video attaches, then mouse off -> cleans up
    await page.evaluate(() => document.querySelector('[data-work-id="c278-genga"]').scrollIntoView({ behavior: 'instant', block: 'center' }));
    await new Promise((r) => setTimeout(r, 200));
    await page.hover('[data-work-id="c278-genga"]');
    await page.waitForSelector('[data-work-id="c278-genga"] video.work-card__preview', { timeout: 3000 });
    await new Promise((r) => setTimeout(r, 400));
    const previewActive = await page.evaluate(() => document.querySelectorAll('video.work-card__preview').length);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v9-works-asymmetric-en.png') });
    await page.mouse.move(10, 10);
    await new Promise((r) => setTimeout(r, 200));
    const previewAfterLeave = await page.evaluate(() => document.querySelectorAll('video.work-card__preview').length);

    console.log('[5. WORKS ASYMMETRIC & HOVER-TO-PLAY]', { filterCounts, asymmetricWidths, previewActive, previewAfterLeave });
    if (
      filterCounts.all !== 16 ||
      filterCounts.layout !== 4 ||
      filterCounts.genga !== 6 ||
      filterCounts['douga-paint'] !== 6 ||
      !(asymmetricWidths.span7 > asymmetricWidths.span4 && asymmetricWidths.span4 < asymmetricWidths.span5) ||
      previewActive < 1 ||
      previewAfterLeave !== 0
    ) {
      throw new Error(`Works asymmetric/hover check failed: ${JSON.stringify({ filterCounts, asymmetricWidths, previewActive, previewAfterLeave })}`);
    }

    // 5B. Lightbox 24fps Transport & Frame Stepping
    await page.click('[data-work-id="c170-comp"]');
    await new Promise((r) => setTimeout(r, 350));
    await page.evaluate(() => {
      const v = document.querySelector('#lightbox video');
      if (v) {
        v.pause();
        v.currentTime = 0;
      }
    });
    await new Promise((r) => setTimeout(r, 150));
    await page.keyboard.press('Period');
    await page.keyboard.press('Period');
    await new Promise((r) => setTimeout(r, 200));
    const lbState = await page.evaluate(() => {
      const d = document.getElementById('lightbox');
      return {
        open: Boolean(d?.open),
        hasVideo: Boolean(d?.querySelector('video[src]')),
        transportVisible: !document.querySelector('[data-lb-transport]')?.hidden,
        xsheet: document.querySelector('[data-lb-xsheet]')?.textContent.trim(),
      };
    });
    console.log('[5B. LIGHTBOX 24FPS]', lbState);
    if (!lbState.open || !lbState.hasVideo || !lbState.transportVisible || lbState.xsheet !== '00 + 03k') {
      throw new Error(`Lightbox 24fps check failed: ${JSON.stringify(lbState)}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v9-lightbox-24fps.png') });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('lightbox')?.open, { timeout: 2500 });

    // 6. Contact, ICT/JST clocks & Copy Email toast
    await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 200));
    await page.click('[data-copy-email]');
    await new Promise((r) => setTimeout(r, 150));
    const contactState = await page.evaluate(() => ({
      ict: document.querySelector('[data-clock-ict]')?.textContent.trim(),
      jst: document.querySelector('[data-clock-jst]')?.textContent.trim(),
      toastVisible: document.querySelector('[data-toast]')?.classList.contains('is-visible'),
      creditsRows: document.querySelectorAll('[data-credits-body] tr').length,
    }));
    console.log('[6. CONTACT & CLOCKS]', contactState);
    if (!contactState.toastVisible || !/^\d{2}:\d{2}$/.test(contactState.ict) || !/^\d{2}:\d{2}$/.test(contactState.jst)) {
      throw new Error(`Contact/clock check failed: ${JSON.stringify(contactState)}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v9-contact-en.png') });

    // 7. Full Deslop, ARIA, URL State Sync & Dark Mode Contrast Audit
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 150));
    const designAudit = await page.evaluate((fnSrc) => {
      const getContrast = new Function(`return (${fnSrc})()`);
      const badTabs = [...document.querySelectorAll('[role="tab"]')].filter(
        (el) => el.parentElement?.getAttribute('role') !== 'tablist'
      ).length;
      const smallTargets = [...document.querySelectorAll('a, button, input[type="range"], [role="slider"]')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && !el.classList.contains('skip-link');
        })
        .filter((el) => el.getBoundingClientRect().height < 24)
        .map((el) => ({ tag: el.tagName, text: el.textContent.trim().slice(0, 24), h: el.getBoundingClientRect().height }));

      const emojiCount = (document.body.innerText.match(/\p{Emoji_Presentation}/gu) || []).length;
      return {
        hasScrollProgress: Boolean(document.querySelector('.scroll-progress')),
        pillGlidesReady: document.querySelectorAll('.pill-glide.is-ready').length,
        hasNavGlide: Boolean(document.querySelector('.site-nav .nav-glide.is-ready')),
        headerBlur: getComputedStyle(document.querySelector('.site-header')).backdropFilter,
        artworkStageBlur: getComputedStyle(document.querySelector('.reel-viewport')).backdropFilter,
        badTabs,
        hasCreditsCaption: Boolean(document.querySelector('.credits-table caption')),
        mainTabindex: document.getElementById('main')?.getAttribute('tabindex'),
        smallTargets,
        fakeLiveDotCount: document.querySelectorAll('.status-dot, .status-pill').length,
        eyebrowCount: document.querySelectorAll('.eyebrow, .hero__kicker, .rec-dot, .reg-mark, .section-desc').length,
        emojiCount,
        uppercaseCount: [...document.querySelectorAll('.col-title, .filter-btn, .cut-tab, .mode-pill, .credits-table th, .work-card__meta, .reel-deck__label, .stage-group__title')]
          .filter((el) => getComputedStyle(el).textTransform === 'uppercase').length,
        contrast: getContrast(),
      };
    }, contrastHelperCode.toString());

    // Sliding Pill Glide + URL state sync test (?filter=genga persists across reload)
    const glideBefore = await page.$eval('[data-filter-bar] .pill-glide', (el) => el.style.transform);
    await page.click('[data-filter="genga"]');
    await page.waitForFunction(() => location.search.includes('filter=genga'));
    await new Promise((r) => setTimeout(r, 480));
    const glideAfter = await page.$eval('[data-filter-bar] .pill-glide', (el) => el.style.transform);
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 200));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v11-works-genga-glide.png') });
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-grid] .work-card');
    const urlPersisted = await page.evaluate(() => ({
      search: location.search,
      activeFilter: document.querySelector('[data-works-grid]')?.dataset.activeFilter,
      cards: document.querySelectorAll('[data-works-grid] .work-card').length,
    }));

    console.log('[7. DARK DESLOP, MOTION, A11Y & URL SYNC]', { ...designAudit, glideBefore, glideAfter, urlPersisted });
    if (
      !designAudit.hasScrollProgress ||
      designAudit.pillGlidesReady !== 5 ||
      !designAudit.hasNavGlide ||
      glideBefore === glideAfter ||
      !String(designAudit.headerBlur).includes('blur(') ||
      designAudit.artworkStageBlur !== 'none' ||
      designAudit.badTabs !== 0 ||
      !designAudit.hasCreditsCaption ||
      designAudit.mainTabindex !== '-1' ||
      designAudit.smallTargets.length > 0 ||
      designAudit.fakeLiveDotCount !== 0 ||
      designAudit.eyebrowCount !== 0 ||
      designAudit.emojiCount !== 0 ||
      designAudit.uppercaseCount !== 0 ||
      urlPersisted.activeFilter !== 'genga' ||
      urlPersisted.cards !== 6 ||
      Object.values(designAudit.contrast).some((v) => v === null || v < 4.5)
    ) {
      throw new Error(`Dark/motion audit failed: ${JSON.stringify({ ...designAudit, glideBefore, glideAfter, urlPersisted })}`);
    }

    // 8. Mobile 390x844 Zero-Overflow (EN + JP)
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 250));
    const mobileOverflowEn = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v11-mobile-390-en-hero.png') });
    await page.click('[data-lang-btn="ja"]');
    await new Promise((r) => setTimeout(r, 200));
    await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'end' }));
    await new Promise((r) => setTimeout(r, 250));
    const mobileOverflowJa = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v9-mobile-390-jp-contact.png') });
    console.log('[8. MOBILE 390x844 OVERFLOW]', { en: mobileOverflowEn, ja: mobileOverflowJa });
    if (mobileOverflowEn || mobileOverflowJa) throw new Error('Mobile horizontal overflow detected!');

    // 9. Console & Network Check
    console.log('[9. ERRORS]', { consoleErrors, failedRequests });
    if (consoleErrors.length || failedRequests.length) {
      throw new Error(`Console/network errors detected: ${JSON.stringify({ consoleErrors, failedRequests })}`);
    }

    console.log('\n=== ALL EDITORIAL MONOGRAPH V6.0 CHECKS PASSED! ===');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

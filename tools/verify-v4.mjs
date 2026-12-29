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
const BASE_URL = process.env.PORT ? `http://localhost:${process.env.PORT}` : 'http://localhost:3099';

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
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c.a > 0) layers.push(c);
      if (c.a >= 0.999) break;
      cur = cur.parentElement;
    }
    const isLight = document.documentElement.dataset.theme === 'light';
    let base = isLight ? { r: 255, g: 255, b: 255, a: 1 } : { r: 5, g: 6, b: 7, a: 1 };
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
    btnSignal: contrastRatio('.brutal-btn--signal'),
    activeFilter: contrastRatio('[data-filter][data-state="active"]'),
    heroSummary: contrastRatio('.hero__summary'),
    headerStatus: contrastRatio('.header-status'),
    themeToggle: contrastRatio('[data-theme-toggle]'),
    stagePillA: contrastRatio('[data-stage-a-group] button[aria-pressed="true"]'),
    stagePillB: contrastRatio('[data-stage-b-group] button[aria-pressed="true"]'),
  };
};

async function run() {
  if (!BROWSER_PATH) throw new Error('No Edge/Chrome executable found.');
  console.log('=== VERIFYING V10.0 SYSTEM // KINETIC ANIME DOSSIER x COBALT COLLAGE ===\n');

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
    await page.waitForSelector('[data-works-index] [data-work-id]');
    await new Promise((r) => setTimeout(r, 450));

    // 1. Hero Acid Dark + Detail Shot 3-Crop + SystemBackdrop + Above-the-fold
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-hero-acid-dark.png') });
    const heroChecks = await page.evaluate(() => {
      const video = document.getElementById('reel-video');
      const controlsRect = document.querySelector('.reel-deck__bar')?.getBoundingClientRect();
      const detailImgs = [...document.querySelectorAll('[data-detail-shot] img')];
      return {
        lang: document.documentElement.lang,
        theme: document.documentElement.dataset.theme || 'dark',
        hasBackdrop: Boolean(document.querySelector('[data-system-backdrop]')),
        detailCount: document.querySelectorAll('[data-detail-shot]').length,
        detailLoaded: detailImgs.length === 3 && detailImgs.every((img) => img.naturalWidth > 0),
        muted: video?.muted,
        playingOrReady: Boolean(video && (!video.paused || video.readyState >= 2)),
        hasWebm: Boolean(video?.querySelector('source[type="video/webm"]')),
        hasMp4: Boolean(video?.querySelector('source[type="video/mp4"]')),
        controlsBottom: controlsRect ? Math.round(controlsRect.bottom) : null,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    console.log('[1. HERO ACID DARK]', heroChecks);
    if (
      heroChecks.theme !== 'dark' ||
      !heroChecks.hasBackdrop ||
      heroChecks.detailCount !== 3 ||
      !heroChecks.detailLoaded ||
      !heroChecks.playingOrReady ||
      !heroChecks.hasWebm ||
      !heroChecks.hasMp4 ||
      heroChecks.overflow
    ) {
      throw new Error(`Hero check failed: ${JSON.stringify(heroChecks)}`);
    }

    // 1B. Detail Shot DS-01 click opens Cut 278 Lightbox + Frame Guide toggle check
    await page.click('[data-detail-shot="ds-c278"]');
    await page.waitForSelector('[data-lightbox]', { timeout: 3000 });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[data-lightbox]'), { timeout: 2500 });

    await page.click('[data-reel-grid]');
    await page.waitForSelector('[data-frame-guide-svg]', { timeout: 2000 });
    const guideVisible = await page.evaluate(() => Boolean(document.querySelector('[data-frame-guide-svg]')));
    await page.click('[data-reel-grid]');
    console.log('[1B. DETAIL SHOT & FRAME GUIDE]', { detailOpened: true, guideVisible });

    // 2. 24fps Stepping, Mute, Speed & Zero-Jump
    await page.evaluate(() => {
      const v = document.getElementById('reel-video');
      if (v) { v.pause(); v.currentTime = 0; }
    });
    await new Promise((r) => setTimeout(r, 150));
    const hBefore = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    await page.click('[data-reel-next]');
    await page.click('[data-reel-next]');
    await page.keyboard.press('Period');
    await new Promise((r) => setTimeout(r, 200));
    const afterNext = await page.$eval('[data-reel-xsheet]', (el) => el.textContent.trim());
    await page.keyboard.press('Comma');
    await new Promise((r) => setTimeout(r, 150));
    const afterPrev = await page.$eval('[data-reel-xsheet]', (el) => el.textContent.trim());
    await page.click('[data-reel-mute]');
    await page.click('[data-reel-speed]');
    await page.click('[data-reel-clips] button:nth-of-type(2)');
    await new Promise((r) => setTimeout(r, 200));
    const hAfterWind = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    await page.click('[data-reel-clips] button:nth-of-type(3)');
    await new Promise((r) => setTimeout(r, 200));
    const hAfterC278 = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    const mutedAfter = await page.$eval('#reel-video', (v) => v.muted);
    await page.click('[data-reel-speed]');
    await page.click('[data-reel-clips] button:nth-of-type(1)');
    console.log('[2. 24FPS & ZERO-JUMP]', { afterNext, afterPrev, mutedAfter, heights: { golden: hBefore, wind: hAfterWind, c278: hAfterC278 } });
    if (afterNext !== '00 + 04k' || afterPrev !== '00 + 03k' || mutedAfter !== false || Math.abs(hBefore - hAfterWind) > 0.5 || Math.abs(hBefore - hAfterC278) > 0.5) {
      throw new Error('24fps / mute / height check failed.');
    }

    // 3. Invert Theme -> Cobalt Collage + Contrast Audit + Persistence
    await page.click('[data-theme-toggle]');
    await new Promise((r) => setTimeout(r, 200));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-index] [data-work-id]');
    await new Promise((r) => setTimeout(r, 300));
    const lightAudit = await page.evaluate((fnSrc) => {
      const getContrast = new Function(`return (${fnSrc})()`);
      return {
        theme: document.documentElement.dataset.theme || 'dark',
        contrast: getContrast(),
      };
    }, contrastHelperCode.toString());
    console.log('[3. COBALT COLLAGE THEME & CONTRAST]', lightAudit);
    if (lightAudit.theme !== 'light' || Object.values(lightAudit.contrast).some((v) => v === null || v < 4.5)) {
      throw new Error(`Cobalt theme check failed: ${JSON.stringify(lightAudit)}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-hero-cobalt-collage.png') });

    // Capture Works Grid in Cobalt Collage mode
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 300));
    await page.click('[data-view-btn="grid"]');
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-works-grid-cobalt.png') });
    await page.click('[data-view-btn="index"]');

    // Switch back to Acid Dark & test Multi-Plane 3D Exploded Camera + scroll-p progression
    await page.click('[data-theme-toggle]');
    await new Promise((r) => setTimeout(r, 200));
    await page.evaluate(() => document.getElementById('multiplane').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 350));
    const scrollProgressVal = await page.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue('--scroll-p')) || 0);
    const mpCount = await page.$$eval('[data-mp-layer]', (els) => els.length);
    await page.click('[data-mp-explode]');
    await new Promise((r) => setTimeout(r, 750));
    const mpExploded = await page.$eval('.mp-scene', (el) => el.dataset.exploded);
    console.log('[3B. MULTI-PLANE 3D & SCROLL-P]', { mpCount, mpExploded, scrollProgressVal });
    if (mpCount !== 5 || mpExploded !== 'true' || scrollProgressVal <= 0.1) {
      throw new Error(`Multi-plane / scroll-p check failed: ${JSON.stringify({ mpCount, mpExploded, scrollProgressVal })}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-multiplane-3d-exploded.png') });

    // 4. JP Mode + Cut Breakdown Desk (Pegbar + Split Wipe + Light Table + Flip A/B)
    await page.click('[data-lang-btn="ja"]');
    await new Promise((r) => setTimeout(r, 200));
    await page.evaluate(() => document.getElementById('breakdown').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 300));
    await page.click('[data-stage-a-group] button:nth-child(2)');
    await page.click('[data-stage-b-group] button:nth-child(4)');
    const knob = await page.$('[data-compare-knob]');
    await knob.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await new Promise((r) => setTimeout(r, 250));
    const wipeState = await page.evaluate(() => ({
      hasPegbar: Boolean(document.querySelector('.pegbar svg')),
      cutsCount: document.querySelectorAll('[data-breakdown-cuts] [role="tab"]').length,
      splitVal: document.querySelector('[data-compare-knob]')?.getAttribute('aria-valuenow'),
    }));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-breakdown-jp.png') });
    await page.click('[data-bd-mode="onion"]');
    await new Promise((r) => setTimeout(r, 150));
    const onionOk = await page.evaluate(() => Boolean(document.querySelector('[data-onion-bar]')));
    const bBefore = await page.$eval('[data-compare-badge-a]', (el) => el.textContent.trim());
    await page.click('[data-bd-flip]');
    await new Promise((r) => setTimeout(r, 150));
    const bAfter = await page.$eval('[data-compare-badge-a]', (el) => el.textContent.trim());
    await page.click('[data-bd-flip]');
    await page.click('[data-bd-mode="wipe"]');
    console.log('[4. BREAKDOWN DESK]', { wipeState, onionOk, flippedChanged: bBefore !== bAfter });
    if (!wipeState.hasPegbar || wipeState.cutsCount !== 3 || wipeState.splitVal !== '42' || !onionOk || bBefore === bAfter) {
      throw new Error('Breakdown desk check failed.');
    }

    // Switch back to EN for Works/Contact captures
    await page.click('[data-lang-btn="en"]');
    await new Promise((r) => setTimeout(r, 150));

    // 5. Director's Cut Index + Floating Cursor-Following Live 24fps Preview
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 250));
    const filterCounts = {};
    for (const cat of ['all', 'layout', 'genga', 'douga-paint']) {
      await page.click(`[data-filter="${cat}"]`);
      await page.waitForFunction(
        (c) => document.querySelector('[data-works-index]')?.dataset.activeFilter === c,
        { timeout: 5000 },
        cat
      );
      await new Promise((r) => setTimeout(r, 150));
      filterCounts[cat] = await page.$$eval('[data-works-index] [data-work-id]', (els) => els.length);
    }
    await page.click('[data-filter="all"]');
    await page.waitForFunction(() => document.querySelector('[data-works-index]')?.dataset.activeFilter === 'all');
    await new Promise((r) => setTimeout(r, 200));

    // Hover Cut 278 row -> floating live video preview MUST appear
    const rowBox = await page.$eval('[data-works-index] [data-work-id="c278-genga"]', (el) => el.getBoundingClientRect().toJSON());
    await page.mouse.move(rowBox.left + 260, rowBox.top + rowBox.height / 2);
    await page.waitForSelector('[data-floating-preview] video', { timeout: 3000 });
    await new Promise((r) => setTimeout(r, 450));
    const floatVisible = await page.evaluate(() => Boolean(document.querySelector('[data-floating-preview] video')));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-works-index-floating.png') });
    await page.mouse.move(10, 10);
    await new Promise((r) => setTimeout(r, 200));
    const floatGone = await page.evaluate(() => !document.querySelector('[data-floating-preview]'));
    console.log('[5. DIRECTOR CUT INDEX & FLOATING PREVIEW]', { filterCounts, floatVisible, floatGone });
    if (
      filterCounts.all !== 16 ||
      filterCounts.layout !== 4 ||
      filterCounts.genga !== 6 ||
      filterCounts['douga-paint'] !== 6 ||
      !floatVisible ||
      !floatGone
    ) {
      throw new Error(`Works index / floating preview check failed: ${JSON.stringify({ filterCounts, floatVisible, floatGone })}`);
    }

    // 5B. Radix Dialog Lightbox + 24fps Stepping
    await page.click('[data-view-btn="grid"]');
    await new Promise((r) => setTimeout(r, 150));
    await page.click('[data-works-grid] [data-work-id="c170-comp"]');
    await page.waitForSelector('[data-lightbox]', { timeout: 3000 });
    await new Promise((r) => setTimeout(r, 300));
    await page.evaluate(() => {
      const v = document.querySelector('[data-lightbox] video');
      if (v) { v.pause(); v.currentTime = 0; }
    });
    await new Promise((r) => setTimeout(r, 150));
    await page.keyboard.press('Period');
    await page.keyboard.press('Period');
    await new Promise((r) => setTimeout(r, 200));
    const lbXsheet = await page.$eval('[data-lb-xsheet]', (el) => el.textContent.trim());
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-lightbox-24fps.png') });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[data-lightbox]'), { timeout: 2500 });
    console.log('[5B. RADIX LIGHTBOX 24FPS]', { lbXsheet });
    if (lbXsheet !== '00 + 03k') throw new Error(`Lightbox stepping failed: ${lbXsheet}`);

    // 6. Contact & Copy Email Toast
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
    console.log('[6. CONTACT]', contactState);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-contact-acid.png') });

    // 7. Full Dark Contrast, ARIA, Broken Images, Middots, Emojis, URL Sync & Errors
    const darkAudit = await page.evaluate((fnSrc) => {
      const getContrast = new Function(`return (${fnSrc})()`);
      const badTabs = [...document.querySelectorAll('[role="tab"]')].filter(
        (el) => el.parentElement?.getAttribute('role') !== 'tablist'
      ).length;
      const emojiCount = (document.body.innerText.match(/\p{Emoji_Presentation}/gu) || []).length;
      const middotCount = (document.body.innerText.match(/·/g) || []).length;
      const brokenImgs = [...document.querySelectorAll('img')]
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'));
      return {
        badTabs,
        emojiCount,
        middotCount,
        brokenImgs,
        contrast: getContrast(),
      };
    }, contrastHelperCode.toString());
    await page.click('[data-filter="genga"]');
    await page.waitForFunction(() => location.search.includes('filter=genga'));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-index] [data-work-id]');
    const urlCards = await page.$$eval('[data-works-index] [data-work-id]', (els) => els.length);
    console.log('[7. ACID DARK CONTRAST, ARIA & URL SYNC]', { ...darkAudit, urlCards });
    if (
      darkAudit.badTabs !== 0 ||
      darkAudit.emojiCount !== 0 ||
      darkAudit.middotCount !== 0 ||
      darkAudit.brokenImgs.length !== 0 ||
      urlCards !== 6 ||
      Object.values(darkAudit.contrast).some((v) => v === null || v < 4.5)
    ) {
      throw new Error(`Dark audit failed: ${JSON.stringify({ ...darkAudit, urlCards })}`);
    }

    // 8. Mobile 390x844 Zero-Overflow (EN + JA)
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-grid] [data-work-id]');
    await new Promise((r) => setTimeout(r, 300));
    const mobileOverflowEn = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-mobile-390-hero.png') });
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 250));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v15-mobile-390-works.png') });
    await page.click('[data-lang-btn="ja"]');
    await new Promise((r) => setTimeout(r, 200));
    const mobileOverflowJa = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log('[8. MOBILE 390x844 OVERFLOW]', { en: mobileOverflowEn, ja: mobileOverflowJa });
    if (mobileOverflowEn || mobileOverflowJa) throw new Error('Mobile horizontal overflow detected!');

    console.log('[9. ERRORS]', { consoleErrors, failedRequests });
    if (consoleErrors.length || failedRequests.length) {
      throw new Error(`Errors detected: ${JSON.stringify({ consoleErrors, failedRequests })}`);
    }

    console.log('\n=== ALL V10.0 SYSTEM x COBALT COLLAGE CHECKS PASSED! ===');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

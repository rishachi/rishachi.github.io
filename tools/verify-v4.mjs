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

async function run() {
  if (!BROWSER_PATH) throw new Error('No Edge/Chrome executable found.');
  console.log('=== VERIFYING STUDIO V4 PORTFOLIO ===\n');

  const browser = await puppeteer.launch({
    executablePath: BROWSER_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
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
    await new Promise((r) => setTimeout(r, 400));

    // 1. Desktop EN Hero screenshot + Showreel check
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-hero-en.png') });
    const heroChecks = await page.evaluate(() => {
      const video = document.getElementById('reel-video');
      const role = document.querySelector('[data-i18n="hero.role"]')?.textContent.trim();
      const status = document.querySelector('[data-i18n="header.status"]')?.textContent.trim();
      return {
        lang: document.documentElement.lang,
        role,
        status,
        poster: video?.getAttribute('poster'),
        muted: video?.muted,
        hasWebm: Boolean(video?.querySelector('source[type="video/webm"]')),
        hasMp4: Boolean(video?.querySelector('source[type="video/mp4"]')),
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    console.log('[1. HERO & SHOWREEL]', heroChecks);
    if (!heroChecks.hasWebm || !heroChecks.hasMp4 || heroChecks.overflow) {
      throw new Error('Hero / Showreel check failed.');
    }

    // 2. 24fps Frame stepping, Mute toggle, Speed persistence & Zero-Jump Clip Switching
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
    await page.click('[data-reel-clips] button:nth-child(2)'); // Wind Turn (cropped scope)
    await new Promise((r) => setTimeout(r, 200));
    const hAfterWind = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    await page.click('[data-reel-clips] button:nth-child(3)'); // C185a GE (16:9)
    await new Promise((r) => setTimeout(r, 200));
    const hAfterC185 = await page.$eval('[data-reel-viewport]', (el) => el.getBoundingClientRect().height);
    const speedWhileSwitched = await page.evaluate(() => ({
      btnText: document.querySelector('[data-reel-speed]')?.textContent.trim(),
      rate: document.getElementById('reel-video')?.playbackRate,
    }));
    await page.click('[data-reel-speed]'); // 1 single click -> MUST go back to 1.0x!
    const speedAfterOneClick = await page.evaluate(() => ({
      btnText: document.querySelector('[data-reel-speed]')?.textContent.trim(),
      rate: document.getElementById('reel-video')?.playbackRate,
    }));
    await page.click('[data-reel-clips] button:nth-child(1)'); // Back to Golden Hour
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

    // 3. Language switch EN -> JP + persistence on reload
    await page.click('[data-lang-btn="ja"]');
    await new Promise((r) => setTimeout(r, 200));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-grid] .work-card');
    const jpPersisted = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      role: document.querySelector('[data-i18n="hero.role"]')?.textContent.trim(),
      status: document.querySelector('[data-i18n="header.status"]')?.textContent.trim(),
      rawKeys: [...document.querySelectorAll('[data-i18n]')].filter((el) => el.textContent.trim() === el.dataset.i18n).length,
    }));
    console.log('[3. JP PERSISTENCE]', jpPersisted);
    if (jpPersisted.lang !== 'ja' || jpPersisted.rawKeys > 0) {
      throw new Error('JP language persistence or i18n failed.');
    }

    // 4. Interactive Breakdown Viewer (switch stage A/B, drag/keyboard slider, capture JP screenshot)
    await page.evaluate(() => document.getElementById('breakdown').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 300));
    await page.click('[data-stage-a-group] button:nth-child(2)'); // Genga
    await page.click('[data-stage-b-group] button:nth-child(4)'); // Comp
    const knob = await page.$('[data-compare-knob]');
    await knob.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await new Promise((r) => setTimeout(r, 250));
    const bdState = await page.evaluate(() => ({
      cutsCount: document.querySelectorAll('[data-breakdown-cuts] .cut-tab').length,
      splitVal: document.querySelector('[data-compare-knob]')?.getAttribute('aria-valuenow'),
      badgeA: document.querySelector('[data-compare-badge-a]')?.textContent.trim(),
      badgeB: document.querySelector('[data-compare-badge-b]')?.textContent.trim(),
    }));
    console.log('[4. BREAKDOWN VIEWER]', bdState);
    if (bdState.cutsCount !== 3 || bdState.splitVal !== '42') {
      throw new Error(`Breakdown check failed: ${JSON.stringify(bdState)}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-breakdown-jp.png') });

    // 4B. Verify Cut 135 Genga opaque white background (no disappearing lines)
    await page.click('[data-breakdown-cuts] button:nth-child(2)'); // Sino Linh — Cut 135
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-breakdown-c135-jp.png') });
    await page.click('[data-breakdown-cuts] button:nth-child(1)');
    await new Promise((r) => setTimeout(r, 150));

    // Switch back to EN for Works/Contact captures
    await page.click('[data-lang-btn="en"]');
    await new Promise((r) => setTimeout(r, 150));

    // 5. Selected Works filter + <dialog> Lightbox (image & video)
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 250));
    const filterCounts = {};
    for (const cat of ['all', 'layout', 'genga', 'douga-paint']) {
      await page.click(`[data-filter="${cat}"]`);
      filterCounts[cat] = await page.$$eval('[data-works-grid] .work-card', (els) => els.length);
    }
    const toolsTabCount = await page.$$eval('[data-filter="tools"]', (els) => els.length);
    console.log('[5. WORKS FILTER COUNTS]', { ...filterCounts, toolsTabCount });
    if (
      toolsTabCount !== 0 ||
      filterCounts.all !== 14 ||
      filterCounts.layout !== 3 ||
      filterCounts.genga !== 6 ||
      filterCounts['douga-paint'] !== 5
    ) {
      throw new Error(`Unexpected filter counts: ${JSON.stringify({ ...filterCounts, toolsTabCount })}`);
    }
    await page.click('[data-filter="genga"]');
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-works-curated.png') });
    await page.click('[data-filter="douga-paint"]');
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-works-douga.png') });
    await page.click('[data-work-id="c170-comp"]');
    await new Promise((r) => setTimeout(r, 350));
    const lbOpen = await page.evaluate(() => {
      const d = document.getElementById('lightbox');
      return { open: Boolean(d?.open), hasVideo: Boolean(d?.querySelector('video[src]')) };
    });
    console.log('[5B. LIGHTBOX VIDEO]', lbOpen);
    if (!lbOpen.open || !lbOpen.hasVideo) throw new Error('Lightbox video did not open/load.');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-works-lightbox.png') });
    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 150));
    const lbClosed = await page.evaluate(() => !document.getElementById('lightbox')?.open);
    if (!lbClosed) throw new Error('Lightbox did not close on Escape.');

    // 6. Contact, ICT/JST clocks & Copy Email toast
    await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 200));
    await page.click('[data-copy-email]');
    await new Promise((r) => setTimeout(r, 150));
    const contactState = await page.evaluate(() => ({
      ict: document.querySelector('[data-clock-ict]')?.textContent.trim(),
      jst: document.querySelector('[data-clock-jst]')?.textContent.trim(),
      toastVisible: document.querySelector('[data-toast]')?.classList.contains('is-visible'),
      toastText: document.querySelector('[data-toast]')?.textContent.trim(),
      creditsRows: document.querySelectorAll('[data-credits-body] tr').length,
    }));
    console.log('[6. CONTACT & CLOCKS]', contactState);
    if (!contactState.toastVisible || !/^\d{2}:\d{2}$/.test(contactState.ict) || !/^\d{2}:\d{2}$/.test(contactState.jst)) {
      throw new Error(`Contact/clock check failed: ${JSON.stringify(contactState)}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-contact-en.png') });

    // 7. Mobile 390x844 Zero-Overflow + JP Credits stacked card check + EN screenshot
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.click('[data-lang-btn="ja"]');
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 250));
    const mobileOverflowJa = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-mobile-390-jp-hero.png') });
    await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'end' }));
    await new Promise((r) => setTimeout(r, 250));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-mobile-390-jp-contact.png') });
    await page.click('[data-lang-btn="en"]');
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 200));
    const mobileOverflowEn = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log('[7. MOBILE 390x844 OVERFLOW]', { ja: mobileOverflowJa, en: mobileOverflowEn });
    if (mobileOverflowJa || mobileOverflowEn) throw new Error('Mobile horizontal overflow detected!');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-mobile-390-en-hero.png') });

    // 8. Console & Network Check
    console.log('[8. ERRORS]', { consoleErrors, failedRequests });
    if (consoleErrors.length || failedRequests.length) {
      throw new Error(`Console/network errors detected: ${JSON.stringify({ consoleErrors, failedRequests })}`);
    }

    console.log('\n=== ALL STUDIO V4 CHECKS PASSED! ===');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

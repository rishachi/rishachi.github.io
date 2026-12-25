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
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v8-hero-en.png') });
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
    await new Promise((r) => setTimeout(r, 250));
    const bdState = await page.evaluate(() => ({
      cutsCount: document.querySelectorAll('[data-breakdown-cuts] .cut-tab').length,
      splitVal: document.querySelector('[data-compare-knob]')?.getAttribute('aria-valuenow'),
      badgeA: document.querySelector('[data-compare-badge-a]')?.textContent.trim(),
      badgeB: document.querySelector('[data-compare-badge-b]')?.textContent.trim(),
    }));
    console.log('[4. BREAKDOWN VIEWER]', { ...bdState, stagePillBHover });
    if (
      bdState.cutsCount !== 3 ||
      bdState.splitVal !== '42' ||
      !stagePillBHover ||
      stagePillBHover.color !== 'rgb(186, 230, 253)' ||
      stagePillBHover.borderColor !== 'rgb(56, 189, 248)'
    ) {
      throw new Error(`Breakdown check failed: ${JSON.stringify({ ...bdState, stagePillBHover })}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v8-breakdown-jp.png') });

    // 4B. Verify Cut 135 Genga opaque white background (no disappearing lines)
    await page.click('[data-breakdown-cuts] button:nth-child(2)'); // Sino Linh — Cut 135
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-breakdown-c135-jp.png') });
    await page.click('[data-breakdown-cuts] button:nth-child(1)');
    await new Promise((r) => setTimeout(r, 150));

    // Switch back to EN for Works/Contact captures
    await page.click('[data-lang-btn="en"]');
    await page.waitForFunction(() => document.documentElement.lang === 'en');
    await new Promise((r) => setTimeout(r, 150));

    // 5. Selected Works filter + <dialog> Lightbox (image & video)
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 250));
    const filterCounts = {};
    for (const cat of ['all', 'layout', 'genga', 'douga-paint']) {
      await page.click(`[data-filter="${cat}"]`);
      try {
        await page.waitForFunction(
          (c) => document.querySelector('[data-works-grid]')?.dataset.activeFilter === c,
          { timeout: 5000 },
          cat
        );
      } catch (err) {
        const dbg = await page.evaluate((c) => ({
          activeFilter: document.querySelector('[data-works-grid]')?.dataset.activeFilter,
          btnRect: document.querySelector(`[data-filter="${c}"]`)?.getBoundingClientRect().toJSON(),
        }), cat).catch(() => ({}));
        throw new Error(`Filter wait failed for "${cat}": ${err.message} | consoleErrors=${JSON.stringify(consoleErrors)} | dbg=${JSON.stringify(dbg)}`);
      }
      await new Promise((r) => setTimeout(r, 240));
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
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'genga');
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v8-works-genga.png') });
    await page.click('[data-filter="douga-paint"]');
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'douga-paint');
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v6-works-douga.png') });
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
    await page.waitForFunction(() => !document.getElementById('lightbox')?.open, { timeout: 2500 });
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
      contactPanelOpacity: getComputedStyle(document.querySelector('#contact .contact-col')).opacity,
    }));
    console.log('[6. CONTACT & CLOCKS]', contactState);
    if (
      !contactState.toastVisible ||
      !/^\d{2}:\d{2}$/.test(contactState.ict) ||
      !/^\d{2}:\d{2}$/.test(contactState.jst) ||
      contactState.contactPanelOpacity !== '1'
    ) {
      throw new Error(`Contact/clock check failed: ${JSON.stringify(contactState)}`);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v8-contact-en.png') });

    // 7. Design Kit, Atmospheric Glass, ARIA, Keyboard Tablist, Unslop & WCAG Contrast Audit
    // Also test clicking the .email-box row background (full-row clickable rule #8)
    await page.evaluate(() => document.querySelector('.toast')?.classList.remove('is-visible'));
    const emailBoxRect = await page.$eval('.email-box', (el) => el.getBoundingClientRect().toJSON());
    await page.mouse.click(emailBoxRect.left + emailBoxRect.width * 0.65, emailBoxRect.top + emailBoxRect.height / 2);
    await new Promise((r) => setTimeout(r, 150));
    const emailRowToast = await page.evaluate(() => Boolean(document.querySelector('[data-toast]')?.classList.contains('is-visible')));

    await page.click('[data-filter="all"]');
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'all');
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 150));
    const designAudit = await page.evaluate(() => {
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
        let base = { r: 10, g: 13, b: 20, a: 1 };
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

      const hasScrollProgress = Boolean(document.querySelector('.scroll-progress'));
      const headerBlur = getComputedStyle(document.querySelector('.site-header')).backdropFilter;
      const deckBlur = getComputedStyle(document.querySelector('.reel-deck')).backdropFilter;
      const cardBlur = getComputedStyle(document.querySelector('.work-card')).backdropFilter;
      const artworkStageBg = getComputedStyle(document.querySelector('.reel-viewport')).backgroundColor;
      const artworkStageBlur = getComputedStyle(document.querySelector('.reel-viewport')).backdropFilter;

      const uppercaseCount = [...document.querySelectorAll('.col-title, .filter-btn, .cut-tab, .credits-table th, .work-card__meta, .reel-deck__label, .stage-group__title')]
        .filter((el) => getComputedStyle(el).textTransform === 'uppercase').length;
      const uiFontIsBody = !getComputedStyle(document.querySelector('.filter-btn')).fontFamily.includes('JetBrains Mono')
        && !getComputedStyle(document.querySelector('.cut-tab')).fontFamily.includes('JetBrains Mono');
      const machineFontIsMono = getComputedStyle(document.querySelector('.timecode-xsheet')).fontFamily.includes('JetBrains Mono')
        && getComputedStyle(document.querySelector('.email-link')).fontFamily.includes('JetBrains Mono');

      const emojiCount = (document.body.innerText.match(/\p{Emoji_Presentation}/gu) || []).length;
      const headerStatusEl = document.querySelector('.header-status');

      const deslop = {
        eyebrowCount: document.querySelectorAll('.eyebrow, .hero__kicker, .rec-dot, .reg-mark, .section-desc').length,
        fakeLiveDotCount: document.querySelectorAll('.status-dot, .status-pill').length,
        headerStatusHref: headerStatusEl?.getAttribute('href') || null,
        emojiCount,
        worksBusy: document.querySelector('[data-works-grid]')?.getAttribute('aria-busy'),
        skeletonCount: document.querySelectorAll('.works-skeleton').length,
        videoBadgeCount: document.querySelectorAll('[data-works-grid] .work-card__type').length,
        brandTagCount: document.querySelectorAll('.brand__tag').length,
        chipCount: document.querySelectorAll('.chip').length,
        creditsLinkWidth: Math.round(document.querySelector('.credits-link')?.getBoundingClientRect().width || 0),
        uppercaseCount,
        uiFontIsBody,
        machineFontIsMono,
      };

      return {
        hasScrollProgress,
        headerBlur,
        deckBlur,
        cardBlur,
        artworkStageBg,
        artworkStageBlur,
        badTabs,
        hasCreditsCaption: Boolean(document.querySelector('.credits-table caption')),
        mainTabindex: document.getElementById('main')?.getAttribute('tabindex'),
        roleSubLangEn: document.querySelector('[data-i18n="hero.roleSub"]')?.getAttribute('lang'),
        smallTargets,
        deslop,
        contrast: {
          btnPrimary: contrastRatio('.btn--primary'),
          activeFilter: contrastRatio('.filter-btn[aria-selected="true"]'),
          heroSummary: contrastRatio('.hero__summary'),
          cardDesc: contrastRatio('.work-card__desc'),
          headerStatus: contrastRatio('.header-status'),
          stagePillB: contrastRatio('.stage-pill--b[aria-pressed="true"]'),
        },
      };
    });

    // URL state sync test (?filter=genga persists across reload)
    await page.click('[data-filter="genga"]');
    await page.waitForFunction(() => location.search.includes('filter=genga'));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('[data-works-grid] .work-card');
    const urlPersisted = await page.evaluate(() => ({
      search: location.search,
      activeFilter: document.querySelector('[data-works-grid]')?.dataset.activeFilter,
      cards: document.querySelectorAll('[data-works-grid] .work-card').length,
    }));

    // Reset filter to all before ArrowRight test
    await page.evaluate(() => document.getElementById('works').scrollIntoView({ behavior: 'instant' }));
    await page.click('[data-filter="all"]');
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'all');
    await page.$eval('[data-filter="all"]', (el) => el.focus());
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('[data-works-grid]')?.dataset.activeFilter === 'layout');
    const filterAfterArrowRight = await page.$eval('[data-works-grid]', (el) => el.dataset.activeFilter);

    // Check roleSub lang flips to 'en' when switching to JP
    await page.click('[data-lang-btn="ja"]');
    await new Promise((r) => setTimeout(r, 150));
    const roleSubLangJa = await page.$eval('[data-i18n="hero.roleSub"]', (el) => el.getAttribute('lang'));

    console.log('[7. DESLOP-UI, DESIGN KIT & A11Y AUDIT]', { ...designAudit, emailRowToast, urlPersisted, filterAfterArrowRight, roleSubLangJa });
    if (
      !designAudit.hasScrollProgress ||
      !String(designAudit.headerBlur).includes('blur(') ||
      !String(designAudit.deckBlur).includes('blur(') ||
      !String(designAudit.cardBlur).includes('blur(') ||
      designAudit.artworkStageBlur !== 'none' ||
      designAudit.badTabs !== 0 ||
      !designAudit.hasCreditsCaption ||
      designAudit.mainTabindex !== '-1' ||
      designAudit.roleSubLangEn !== 'ja' ||
      roleSubLangJa !== 'en' ||
      designAudit.smallTargets.length > 0 ||
      !emailRowToast ||
      designAudit.deslop.eyebrowCount !== 0 ||
      designAudit.deslop.fakeLiveDotCount !== 0 ||
      designAudit.deslop.headerStatusHref !== '#contact' ||
      designAudit.deslop.emojiCount !== 0 ||
      designAudit.deslop.worksBusy !== 'false' ||
      designAudit.deslop.skeletonCount !== 0 ||
      designAudit.deslop.videoBadgeCount !== 9 ||
      designAudit.deslop.brandTagCount !== 0 ||
      designAudit.deslop.chipCount !== 0 ||
      designAudit.deslop.creditsLinkWidth < 260 ||
      designAudit.deslop.uppercaseCount !== 0 ||
      !designAudit.deslop.uiFontIsBody ||
      !designAudit.deslop.machineFontIsMono ||
      urlPersisted.activeFilter !== 'genga' ||
      urlPersisted.cards !== 6 ||
      filterAfterArrowRight !== 'layout' ||
      Object.values(designAudit.contrast).some((v) => v === null || v < 4.5)
    ) {
      throw new Error(`Deslop-UI / Design Kit / A11y audit failed: ${JSON.stringify({ ...designAudit, emailRowToast, urlPersisted, filterAfterArrowRight, roleSubLangJa })}`);
    }

    // 8. Mobile 390x844 Zero-Overflow + JP Credits stacked card check + EN screenshot
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 250));
    const mobileOverflowJa = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v4-mobile-390-jp-hero.png') });
    await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'end' }));
    await new Promise((r) => setTimeout(r, 250));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v8-mobile-390-jp-contact.png') });
    await page.click('[data-lang-btn="en"]');
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 200));
    const mobileOverflowEn = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log('[8. MOBILE 390x844 OVERFLOW]', { ja: mobileOverflowJa, en: mobileOverflowEn });
    if (mobileOverflowJa || mobileOverflowEn) throw new Error('Mobile horizontal overflow detected!');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v8-mobile-390-en-hero.png') });

    // 9. Console & Network Check
    console.log('[9. ERRORS]', { consoleErrors, failedRequests });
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

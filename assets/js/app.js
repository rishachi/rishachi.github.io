/**
 * Phat Tran (RiSH) — Minimalist Japanese Anime Studio Portfolio (v4)
 * Pure ES Module — Zero dependencies, zero build step.
 *
 * Features:
 *  - Instant EN / JP i18n loader (data/i18n.json) persisted in localStorage
 *  - Lightweight 24fps Showreel player (WebM/MP4, mute/unmute, Prev/Next 1/24s stepping, X-Sheet timecode)
 *  - Interactive 4-stage Breakdown Viewer (select ANY 2 stages, smooth pointer & keyboard slider)
 *  - Filterable Selected Works & Pipeline Tools grid + lazy-loaded native <dialog> lightbox
 *  - Direct Contact, live ICT/JST clocks, 1-click Copy Email toast, CV PDF / Print Spec Sheet
 */

const FPS = 24;
const FRAME_SEC = 1 / FPS;
const STAGE_KEYS = ['lo', 'genga', 'paint', 'comp'];

const state = {
  lang: 'en',
  i18n: null,
  data: null,
  activeClipIdx: 0,
  reelSpeed: 1.0,
  activeCutId: null,
  stageA: 'lo',
  stageB: 'comp',
  splitPct: 50,
  activeFilter: 'all',
  visibleWorks: [],
  lightboxIdx: -1,
};

function t(key) {
  const dict = state.i18n?.[state.lang] || state.i18n?.en || {};
  return dict[key] ?? state.i18n?.en?.[key] ?? key;
}

function localized(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[state.lang] ?? obj.en ?? '';
}

const VALID_FILTERS = ['all', 'layout', 'genga', 'douga-paint'];

function syncUrlState() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (state.activeFilter && state.activeFilter !== 'all') {
      params.set('filter', state.activeFilter);
    } else {
      params.delete('filter');
    }
    const activeCuts = (state.data?.breakdowns || []).filter((b) => b.enabled !== false);
    const defaultCutId = activeCuts[0]?.id || null;
    if (state.activeCutId && state.activeCutId !== defaultCutId) {
      params.set('cut', state.activeCutId);
    } else {
      params.delete('cut');
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    history.replaceState(null, '', nextUrl);
  } catch {}
}

function hydrateUrlState() {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlFilter = params.get('filter');
    if (urlFilter && VALID_FILTERS.includes(urlFilter)) {
      state.activeFilter = urlFilter;
      filterButtons.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.filter === urlFilter)));
    }
    const urlCut = params.get('cut');
    const activeCuts = (state.data?.breakdowns || []).filter((b) => b.enabled !== false);
    if (urlCut && activeCuts.some((c) => c.id === urlCut)) {
      state.activeCutId = urlCut;
    }
  } catch {}
}

function formatXSheet(sec, durationSec) {
  const safeCur = Math.max(0, Number(sec) || 0);
  const safeDur = Math.max(FRAME_SEC, Number(durationSec) || 1);
  const totalFrames = Math.max(1, Math.round(safeDur * FPS));
  const frameIdx = Math.min(totalFrames - 1, Math.floor(safeCur * FPS + 0.0005));
  const currentFrame = frameIdx + 1;
  const wholeSec = Math.floor(frameIdx / FPS);
  const koma = (frameIdx % FPS) + 1;
  return {
    xsheet: `${String(wholeSec).padStart(2, '0')} + ${String(koma).padStart(2, '0')}k`,
    frameText: `F ${String(currentFrame).padStart(3, '0')} / ${String(totalFrames).padStart(3, '0')} (24fps)`,
    currentFrame,
    totalFrames,
  };
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

let activeViewTransition = null;
function runViewTransition(targetEl, vtName, updateFn) {
  if (!targetEl || !document.startViewTransition || prefersReducedMotion()) {
    updateFn();
    return;
  }
  if (activeViewTransition) {
    try { activeViewTransition.skipTransition(); } catch {}
    activeViewTransition = null;
  }
  document.querySelectorAll('[data-vt-active]').forEach((el) => {
    el.style.viewTransitionName = '';
    el.removeAttribute('data-vt-active');
  });
  targetEl.style.viewTransitionName = vtName;
  targetEl.setAttribute('data-vt-active', '1');
  let vt;
  try {
    vt = document.startViewTransition(() => {
      updateFn();
    });
  } catch {
    targetEl.style.viewTransitionName = '';
    targetEl.removeAttribute('data-vt-active');
    updateFn();
    return;
  }
  activeViewTransition = vt;
  vt.ready.catch(() => {});
  vt.finished.catch(() => {}).finally(() => {
    if (activeViewTransition === vt) {
      activeViewTransition = null;
      targetEl.style.viewTransitionName = '';
      targetEl.removeAttribute('data-vt-active');
    }
  });
}

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

function enableTablistKeyboard(container, tabSelector) {
  if (!container) return;
  container.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...container.querySelectorAll(tabSelector)].filter((el) => !el.disabled);
    if (!tabs.length) return;
    const curIdx = tabs.indexOf(document.activeElement);
    if (curIdx === -1) return;
    e.preventDefault();
    let nextIdx = curIdx;
    if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    tabs[nextIdx].focus();
    tabs[nextIdx].click();
  });
}

function initScrollProgressFallback() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  if (window.CSS?.supports?.('animation-timeline', 'scroll()') || prefersReducedMotion()) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, window.scrollY / scrollable));
    bar.style.transform = `scaleX(${pct})`;
  };
  update();
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
}

function showToast(message) {
  const toast = document.querySelector('[data-toast]');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('is-visible'), 2500);
}

/* ============================================================================
   1. I18N (EN / JP + localStorage)
   ============================================================================ */
function applyLanguage(lang) {
  state.lang = lang === 'ja' ? 'ja' : 'en';
  document.documentElement.lang = state.lang;
  try {
    localStorage.setItem('rish:lang', state.lang);
  } catch {}

  document.title = t('meta.title');
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute('content', t('meta.description'));

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.langBtn === state.lang));
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });

  const roleSub = document.querySelector('[data-i18n="hero.roleSub"]');
  if (roleSub) roleSub.setAttribute('lang', state.lang === 'en' ? 'ja' : 'en');

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const spec = el.dataset.i18nAttr;
    if (!spec) return;
    for (const pair of spec.split(',')) {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    }
  });

  // Refresh dynamic UI labels
  renderReelClips();
  syncReelMuteLabel();
  renderBreakdown();
  renderWorks();
  renderCredits();
  renderCvAction();
}

function initLanguageSwitch() {
  let saved = null;
  try {
    saved = localStorage.getItem('rish:lang');
  } catch {}
  state.lang = saved === 'ja' || saved === 'en' ? saved : 'en';

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.langBtn);
    });
  });
}

/* ============================================================================
   2. 24FPS SHOWREEL DECK
   ============================================================================ */
const reelVideo = document.getElementById('reel-video');
const reelViewport = document.querySelector('[data-reel-viewport]');
const reelPlayBtn = document.querySelector('[data-reel-play]');
const reelPlayLabel = document.querySelector('[data-reel-play-label]');
const reelPrevBtn = document.querySelector('[data-reel-prev]');
const reelNextBtn = document.querySelector('[data-reel-next]');
const reelScrub = document.querySelector('[data-reel-scrub]');
const reelXSheet = document.querySelector('[data-reel-xsheet]');
const reelFrames = document.querySelector('[data-reel-frames]');
const reelSpeedBtn = document.querySelector('[data-reel-speed]');
const reelMuteBtn = document.querySelector('[data-reel-mute]');
const reelMuteLabel = document.querySelector('[data-reel-mute-label]');
const reelClipsEl = document.querySelector('[data-reel-clips]');

let reelRaf = 0;

function syncReelMuteLabel() {
  if (!reelVideo || !reelMuteBtn || !reelMuteLabel) return;
  const muted = reelVideo.muted;
  reelMuteBtn.setAttribute('aria-pressed', String(muted));
  reelMuteLabel.textContent = muted ? t('player.unmute') : t('player.mute');
}

function updateReelReadout() {
  if (!reelVideo) return;
  const dur = reelVideo.duration && Number.isFinite(reelVideo.duration) ? reelVideo.duration : 3.5;
  const info = formatXSheet(reelVideo.currentTime || 0, dur);
  if (reelXSheet) reelXSheet.textContent = info.xsheet;
  if (reelFrames) reelFrames.textContent = info.frameText;
  if (reelScrub) {
    reelScrub.max = String(info.totalFrames);
    reelScrub.value = String(info.currentFrame);
  }
}

function syncReelPlayState() {
  if (!reelVideo || !reelPlayBtn || !reelPlayLabel) return;
  const playing = !reelVideo.paused && !reelVideo.ended;
  reelPlayBtn.setAttribute('aria-pressed', String(playing));
  reelPlayBtn.setAttribute('aria-label', playing ? t('player.pause') : t('player.play'));
  reelPlayLabel.textContent = playing ? '❚❚' : '▶';

  if (playing && !reelRaf) {
    const tick = () => {
      updateReelReadout();
      if (!reelVideo.paused && !reelVideo.ended) {
        reelRaf = requestAnimationFrame(tick);
      } else {
        reelRaf = 0;
      }
    };
    reelRaf = requestAnimationFrame(tick);
  } else if (!playing && reelRaf) {
    cancelAnimationFrame(reelRaf);
    reelRaf = 0;
  }
}

function toggleReelPlay() {
  if (!reelVideo) return;
  if (reelVideo.paused || reelVideo.ended) {
    reelVideo.play().catch(() => {});
  } else {
    reelVideo.pause();
  }
  syncReelPlayState();
}

function stepReelFrame(delta) {
  if (!reelVideo) return;
  if (!reelVideo.paused) {
    reelVideo.pause();
    syncReelPlayState();
  }
  const dur = reelVideo.duration && Number.isFinite(reelVideo.duration) ? reelVideo.duration : 3.5;
  const totalFrames = Math.max(1, Math.round(dur * FPS));
  const curIdx = Math.round((reelVideo.currentTime || 0) * FPS);
  const nextIdx = ((curIdx + delta) % totalFrames + totalFrames) % totalFrames;
  reelVideo.currentTime = Math.min(dur - 0.001, nextIdx * FRAME_SEC + 0.0005);
  updateReelReadout();
}

function syncReelSpeedUI() {
  if (!reelSpeedBtn) return;
  const isSlow = state.reelSpeed < 0.9;
  reelSpeedBtn.textContent = isSlow ? '0.5x' : '1.0x';
  reelSpeedBtn.setAttribute('aria-pressed', String(isSlow));
}

function selectReelClip(index) {
  const clips = state.data?.showreel?.clips || [];
  const clip = clips[index];
  if (!clip || !reelVideo) return;
  state.activeClipIdx = index;

  reelVideo.pause();
  if (clip.width && clip.height) {
    reelVideo.width = clip.width;
    reelVideo.height = clip.height;
  }
  reelVideo.poster = clip.poster || '';

  reelVideo.innerHTML = '';
  if (clip.webm) {
    const sWebm = document.createElement('source');
    sWebm.src = clip.webm;
    sWebm.type = 'video/webm';
    reelVideo.appendChild(sWebm);
  }
  if (clip.mp4) {
    const sMp4 = document.createElement('source');
    sMp4.src = clip.mp4;
    sMp4.type = 'video/mp4';
    reelVideo.appendChild(sMp4);
  }
  reelVideo.load();
  reelVideo.playbackRate = state.reelSpeed;
  reelVideo.currentTime = 0;
  syncReelSpeedUI();
  syncReelPlayState();
  updateReelReadout();
  renderReelClips();
}

function renderReelClips() {
  if (!reelClipsEl || !state.data?.showreel?.clips) return;
  reelClipsEl.innerHTML = '';
  state.data.showreel.clips.forEach((clip, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'clip-pill';
    btn.setAttribute('aria-pressed', String(idx === state.activeClipIdx));
    btn.textContent = localized(clip.label);
    btn.addEventListener('click', () => selectReelClip(idx));
    reelClipsEl.appendChild(btn);
  });
}

function initShowreel() {
  if (!reelVideo) return;

  reelVideo.addEventListener('click', toggleReelPlay);
  reelVideo.addEventListener('loadedmetadata', () => {
    reelVideo.playbackRate = state.reelSpeed;
    syncReelSpeedUI();
    updateReelReadout();
  });
  reelVideo.addEventListener('timeupdate', updateReelReadout);
  reelVideo.addEventListener('seeked', updateReelReadout);
  reelVideo.addEventListener('play', syncReelPlayState);
  reelVideo.addEventListener('pause', syncReelPlayState);
  reelVideo.addEventListener('ended', syncReelPlayState);

  reelPlayBtn?.addEventListener('click', toggleReelPlay);
  reelPrevBtn?.addEventListener('click', () => stepReelFrame(-1));
  reelNextBtn?.addEventListener('click', () => stepReelFrame(1));

  reelScrub?.addEventListener('input', (e) => {
    if (!reelVideo.paused) {
      reelVideo.pause();
      syncReelPlayState();
    }
    const dur = reelVideo.duration && Number.isFinite(reelVideo.duration) ? reelVideo.duration : 3.5;
    const frame = Math.max(1, parseInt(e.target.value, 10) || 1);
    reelVideo.currentTime = Math.min(dur - 0.001, (frame - 1) * FRAME_SEC + 0.0005);
    updateReelReadout();
  });

  reelSpeedBtn?.addEventListener('click', () => {
    state.reelSpeed = state.reelSpeed < 0.9 ? 1.0 : 0.5;
    reelVideo.playbackRate = state.reelSpeed;
    syncReelSpeedUI();
  });

  reelMuteBtn?.addEventListener('click', () => {
    reelVideo.muted = !reelVideo.muted;
    syncReelMuteLabel();
  });

  window.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.getElementById('lightbox')?.open) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === ',' || e.key === '<') {
      e.preventDefault();
      stepReelFrame(-1);
    } else if (e.key === '.' || e.key === '>') {
      e.preventDefault();
      stepReelFrame(1);
    } else if (e.key === ' ' && e.target === document.body) {
      e.preventDefault();
      toggleReelPlay();
    }
  });

  syncReelMuteLabel();
  updateReelReadout();
}

/* ============================================================================
   3. INTERACTIVE 4-STAGE BREAKDOWN VIEWER
   ============================================================================ */
const bdCutsEl = document.querySelector('[data-breakdown-cuts]');
const bdStageAEl = document.querySelector('[data-stage-a-group]');
const bdStageBEl = document.querySelector('[data-stage-b-group]');
const compareStage = document.querySelector('[data-compare-stage]');
const compareKnob = document.querySelector('[data-compare-knob]');
const compareImgA = document.querySelector('[data-compare-img-a]');
const compareImgB = document.querySelector('[data-compare-img-b]');
const compareBadgeA = document.querySelector('[data-compare-badge-a]');
const compareBadgeB = document.querySelector('[data-compare-badge-b]');
const bdFps = document.querySelector('[data-bd-fps]');
const bdCels = document.querySelector('[data-bd-cels]');
const bdDuration = document.querySelector('[data-bd-duration]');
const bdTools = document.querySelector('[data-bd-tools]');
const bdNote = document.querySelector('[data-bd-note]');

function getActiveCut() {
  const active = (state.data?.breakdowns || []).filter((b) => b.enabled !== false);
  return active.find((b) => b.id === state.activeCutId) || active[0] || null;
}

function setSplit(pct) {
  const clamped = Math.max(2, Math.min(98, Number(pct) || 50));
  state.splitPct = clamped;
  compareStage?.style.setProperty('--split', `${clamped}%`);
  compareKnob?.setAttribute('aria-valuenow', String(Math.round(clamped)));
}

function renderBreakdown() {
  const activeCuts = (state.data?.breakdowns || []).filter((b) => b.enabled !== false);
  if (!activeCuts.length || !bdCutsEl) return;

  if (!state.activeCutId || !activeCuts.some((c) => c.id === state.activeCutId)) {
    state.activeCutId = activeCuts[0].id;
  }
  const cut = getActiveCut();
  if (!cut) return;

  // Ensure selected stages exist for this cut
  const availableKeys = STAGE_KEYS.filter((k) => Boolean(cut.stages?.[k]));
  if (!availableKeys.includes(state.stageA)) {
    state.stageA = availableKeys[0];
  }
  if (!availableKeys.includes(state.stageB)) {
    state.stageB = availableKeys[availableKeys.length - 1];
  }

  // Render Cut Tabs
  bdCutsEl.innerHTML = '';
  for (const item of activeCuts) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = 'cut-tab';
    btn.setAttribute('aria-selected', String(item.id === cut.id));
    btn.textContent = localized(item.title);
    btn.addEventListener('click', () => {
      if (item.id === state.activeCutId) return;
      runViewTransition(compareStage, 'breakdown-stage', () => {
        state.activeCutId = item.id;
        syncUrlState();
        const avail = STAGE_KEYS.filter((k) => Boolean(item.stages?.[k]));
        state.stageA = avail[0] || 'lo';
        state.stageB = avail[avail.length - 1] || 'comp';
        renderBreakdown();
      });
    });
    bdCutsEl.appendChild(btn);
  }

  // Render Stage A & B Selectors (pick ANY 2 stages)
  const buildStageButtons = (container, side) => {
    container.innerHTML = '';
    for (const key of STAGE_KEYS) {
      const stageData = cut.stages?.[key];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-pill stage-pill--${side}`;
      btn.disabled = !stageData;
      const isSelected = (side === 'a' ? state.stageA : state.stageB) === key;
      btn.setAttribute('aria-pressed', String(isSelected));
      const baseLabel = t(`breakdown.stage.${key}`);
      btn.textContent = stageData ? baseLabel : `${baseLabel} (${t('breakdown.stageUnavailable')})`;
      btn.addEventListener('click', () => {
        if (side === 'a') state.stageA = key;
        else state.stageB = key;
        renderBreakdown();
      });
      container.appendChild(btn);
    }
  };
  buildStageButtons(bdStageAEl, 'a');
  buildStageButtons(bdStageBEl, 'b');

  // Hug the active cut's exact intrinsic aspect ratio so there are zero pillarboxes
  const cw = Number(cut.width) || 1400;
  const ch = Number(cut.height) || 933;
  if (compareStage) {
    compareStage.style.setProperty('--cut-ratio', `${cw} / ${ch}`);
    compareStage.style.setProperty('--cut-ratio-num', (cw / ch).toFixed(4));
  }

  // Update images & badges
  const stageA = cut.stages?.[state.stageA];
  const stageB = cut.stages?.[state.stageB];
  if (stageA && compareImgA) {
    compareImgA.width = cw;
    compareImgA.height = ch;
    compareImgA.src = stageA.src;
    compareImgA.alt = `${localized(cut.title)} — ${t(`breakdown.stage.${state.stageA}`)}`;
  }
  if (stageB && compareImgB) {
    compareImgB.width = cw;
    compareImgB.height = ch;
    compareImgB.src = stageB.src;
    compareImgB.alt = `${localized(cut.title)} — ${t(`breakdown.stage.${state.stageB}`)}`;
  }
  if (compareBadgeA) compareBadgeA.textContent = t(`breakdown.stage.${state.stageA}`);
  if (compareBadgeB) compareBadgeB.textContent = t(`breakdown.stage.${state.stageB}`);

  // Update Technical Specs
  if (bdFps) bdFps.textContent = cut.specs?.fps || '—';
  if (bdCels) bdCels.textContent = localized(cut.specs?.cels) || '—';
  if (bdDuration) bdDuration.textContent = cut.specs?.duration || '—';
  if (bdTools) bdTools.textContent = cut.specs?.tools || '—';
  if (bdNote) bdNote.textContent = localized(cut.notes) || '—';
}

function initBreakdownSlider() {
  if (!compareStage || !compareKnob) return;
  let dragging = false;

  const updateFromClientX = (clientX) => {
    const r = compareStage.getBoundingClientRect();
    if (!r.width) return;
    const pct = ((clientX - r.left) / r.width) * 100;
    setSplit(pct);
  };

  compareStage.addEventListener('pointerdown', (e) => {
    dragging = true;
    compareStage.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  compareStage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try {
      compareStage.releasePointerCapture(e.pointerId);
    } catch {}
  };
  compareStage.addEventListener('pointerup', endDrag);
  compareStage.addEventListener('pointercancel', endDrag);

  compareKnob.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit(state.splitPct - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit(state.splitPct + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplit(2);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplit(98);
    }
  });
}

/* ============================================================================
   4. SELECTED WORKS & PIPELINE TOOLS + NATIVE <DIALOG> LIGHTBOX
   ============================================================================ */
const worksGrid = document.querySelector('[data-works-grid]');
const filterButtons = document.querySelectorAll('[data-filter]');
const lightbox = document.getElementById('lightbox');
const lbStage = document.querySelector('[data-lb-stage]');
const lbTitle = document.querySelector('[data-lb-title]');
const lbDesc = document.querySelector('[data-lb-desc]');
const lbRole = document.querySelector('[data-lb-role]');
const lbTools = document.querySelector('[data-lb-tools]');
const lbSpec = document.querySelector('[data-lb-spec]');
const lbClose = document.querySelector('[data-lb-close]');
const lbPrev = document.querySelector('[data-lb-prev]');
const lbNext = document.querySelector('[data-lb-next]');

function getCategoryLabel(cat) {
  return t(`works.filter.${cat}`);
}

function renderWorks() {
  if (!worksGrid || !state.data?.works) return;
  worksGrid.setAttribute('aria-busy', 'false');
  worksGrid.dataset.activeFilter = state.activeFilter;
  const filtered = state.activeFilter === 'all'
    ? state.data.works
    : state.data.works.filter((w) => w.category === state.activeFilter);
  state.visibleWorks = filtered;

  worksGrid.innerHTML = '';
  if (!filtered.length) {
    const empty = document.createElement('p');
    empty.className = 'works-empty';
    empty.textContent = t('works.empty');
    worksGrid.appendChild(empty);
    return;
  }

  filtered.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'work-card';
    btn.dataset.workId = item.id;

    const badgeHtml = item.type === 'video'
      ? `<span class="work-card__type work-card__type--video">${escapeHtml(t('works.videoBadge'))}</span>`
      : '';
    const styleParts = [];
    if (item.thumbPos) styleParts.push(`object-position: ${escapeAttr(item.thumbPos)}`);
    if (item.thumbFit) styleParts.push(`object-fit: ${escapeAttr(item.thumbFit)}`);
    if (item.thumbBg) styleParts.push(`background: ${escapeAttr(item.thumbBg)}`);
    const imgStyle = styleParts.length ? ` style="${styleParts.join('; ')};"` : '';
    const mediaHtml = `
      <div class="work-card__media"${item.thumbBg ? ` style="background: ${escapeAttr(item.thumbBg)};"` : ''}>
        <img
          src="${escapeAttr(item.thumb)}"
          alt="${escapeAttr(localized(item.title))}"
          width="800"
          height="500"
          loading="lazy"
          decoding="async"${imgStyle}
        >
        ${badgeHtml}
      </div>
    `;

    btn.innerHTML = `
      ${mediaHtml}
      <div class="work-card__body">
        <div class="work-card__meta">
          <span>${escapeHtml(getCategoryLabel(item.category))}</span>
          <span class="work-card__year">${escapeHtml(item.year || '')}</span>
        </div>
        <h3 class="work-card__title">${escapeHtml(localized(item.title))}</h3>
        <p class="work-card__desc">${escapeHtml(localized(item.summary))}</p>
        <div class="work-card__foot">
          <span>${escapeHtml(localized(item.role))}</span>
          <span>${escapeHtml(t('works.openHint'))} ↗</span>
        </div>
      </div>
    `;

    btn.addEventListener('click', () => openLightbox(idx));
    worksGrid.appendChild(btn);
  });
}

function showLightboxItem(idx) {
  const list = state.visibleWorks;
  if (!list.length || !lbStage) return;
  const wrapped = ((idx % list.length) + list.length) % list.length;
  state.lightboxIdx = wrapped;
  const item = list[wrapped];

  // Clear previous media cleanly so videos stop downloading/playing
  const oldVideo = lbStage.querySelector('video');
  if (oldVideo) {
    oldVideo.pause();
    oldVideo.removeAttribute('src');
    oldVideo.load();
  }
  lbStage.innerHTML = '';

  if (item.type === 'video') {
    const vid = document.createElement('video');
    vid.controls = true;
    vid.playsInline = true;
    vid.loop = true;
    vid.preload = 'metadata';
    vid.width = 1280;
    vid.height = 720;
    if (item.poster || item.thumb) vid.poster = item.poster || item.thumb;
    vid.src = item.src;
    lbStage.appendChild(vid);
    vid.play().catch(() => {});
  } else {
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = localized(item.title);
    img.decoding = 'async';
    lbStage.appendChild(img);
  }

  if (lbTitle) lbTitle.textContent = localized(item.title);
  if (lbDesc) lbDesc.textContent = localized(item.summary);
  if (lbRole) lbRole.textContent = localized(item.role) || '—';
  if (lbTools) lbTools.textContent = item.tools || '—';
  if (lbSpec) lbSpec.textContent = localized(item.spec) || item.year || '—';
}

function openLightbox(idx) {
  if (!lightbox) return;
  showLightboxItem(idx);
  if (!lightbox.open) {
    lightbox.showModal();
  }
}

function cleanupLightbox() {
  if (!lbStage) return;
  const vid = lbStage.querySelector('video');
  if (vid) {
    vid.pause();
    vid.removeAttribute('src');
    vid.load();
  }
  lbStage.innerHTML = '';
}

async function closeLightbox() {
  if (!lightbox || !lightbox.open) return;
  if (!supportsTopLayerExit() && !prefersReducedMotion()) {
    lightbox.setAttribute('data-closing', '');
    const animations = lightbox.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 500)),
      ]);
    }
    if (!lightbox.hasAttribute('data-closing')) return;
    lightbox.removeAttribute('data-closing');
  }
  lightbox.close();
}

function initWorksAndLightbox() {
  const filterBar = document.querySelector('[data-filter-bar]');
  enableTablistKeyboard(filterBar, '[role="tab"]');
  enableTablistKeyboard(bdCutsEl, '[role="tab"]');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextFilter = btn.dataset.filter || 'all';
      if (nextFilter === state.activeFilter) return;
      runViewTransition(worksGrid, 'works-grid', () => {
        state.activeFilter = nextFilter;
        syncUrlState();
        filterButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        renderWorks();
      });
    });
  });

  lbClose?.addEventListener('click', () => closeLightbox());
  lbPrev?.addEventListener('click', () => showLightboxItem(state.lightboxIdx - 1));
  lbNext?.addEventListener('click', () => showLightboxItem(state.lightboxIdx + 1));

  lightbox?.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeLightbox();
  });

  lightbox?.addEventListener('close', () => {
    lightbox.removeAttribute('data-closing');
    lightbox.returnValue = '';
    cleanupLightbox();
  });

  // Safari fallback for <dialog closedby="any">
  if (lightbox && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = lightbox.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    lightbox.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    lightbox.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) closeLightbox();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!lightbox?.open) return;
    if (e.key === 'ArrowLeft') showLightboxItem(state.lightboxIdx - 1);
    if (e.key === 'ArrowRight') showLightboxItem(state.lightboxIdx + 1);
  });
}

/* ============================================================================
   5. CONTACT, CREDITS, DUAL CLOCKS (ICT / JST) & CV PDF ACTION
   ============================================================================ */
function renderCredits() {
  const tbody = document.querySelector('[data-credits-body]');
  if (!tbody || !state.data?.credits) return;
  tbody.innerHTML = '';
  for (const row of state.data.credits) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="${escapeAttr(t('credits.colProject'))}"><strong>${escapeHtml(row.project)}</strong></td>
      <td data-label="${escapeAttr(t('credits.colRole'))}">${escapeHtml(localized(row.role))}</td>
      <td data-label="${escapeAttr(t('credits.colYear'))}">${escapeHtml(row.year)}</td>
      <td data-label="${escapeAttr(t('credits.colStudio'))}">${escapeHtml(row.studio)}</td>
    `;
    tbody.appendChild(tr);
  }
}

function renderCvAction() {
  const slot = document.querySelector('[data-cv-slot]');
  if (!slot) return;
  const pdfUrl = state.data?.meta?.cvPdfUrl;
  slot.innerHTML = '';

  if (pdfUrl && String(pdfUrl).trim()) {
    const a = document.createElement('a');
    a.className = 'btn btn--primary';
    a.href = pdfUrl;
    a.setAttribute('download', '');
    a.textContent = `${t('contact.cvDownload')} ↓`;
    slot.appendChild(a);
  } else {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--ghost';
    btn.textContent = t('contact.cvPrint');
    btn.addEventListener('click', () => window.print());
    slot.appendChild(btn);
  }
}

function initClocksAndCopy() {
  const ictEl = document.querySelector('[data-clock-ict]');
  const jstEl = document.querySelector('[data-clock-jst]');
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
    if (ictEl) ictEl.textContent = fmtIct.format(now);
    if (jstEl) jstEl.textContent = fmtJst.format(now);
  };
  update();
  setInterval(update, 10000);

  const copyEmail = async () => {
    const email = state.data?.meta?.email || 'rikun113@gmail.com';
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
  };

  const copyBtn = document.querySelector('[data-copy-email]');
  copyBtn?.addEventListener('click', copyEmail);

  const emailBox = document.querySelector('.email-box');
  emailBox?.addEventListener('click', (e) => {
    if (e.target.closest('a') || e.target.closest('button')) return;
    copyEmail();
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}

/* ============================================================================
   6. BOOTSTRAP
   ============================================================================ */
async function bootstrap() {
  initLanguageSwitch();
  initShowreel();
  initBreakdownSlider();
  initWorksAndLightbox();
  initClocksAndCopy();
  initScrollProgressFallback();

  try {
    const [i18nRes, projRes] = await Promise.all([
      fetch('data/i18n.json'),
      fetch('data/projects.json'),
    ]);
    if (!i18nRes.ok || !projRes.ok) {
      throw new Error('Failed to load JSON data files.');
    }
    state.i18n = await i18nRes.json();
    state.data = await projRes.json();
    hydrateUrlState();

    applyLanguage(state.lang);
  } catch (err) {
    console.error('[RiSH Portfolio]', err);
  }
}

bootstrap();

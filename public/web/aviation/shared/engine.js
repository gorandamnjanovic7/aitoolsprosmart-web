/* ============================================================================
   AERO ATELIER // 60FPS HTML5 CANVAS SCROLL ENGINE & INTERACTIVE SHELL
   Features:
   - HiDPI 60FPS WebP frame scrubbing (201 frames) with Lerp damping
   - Sunlit preloader with real-time progress + fast first-frame paint
   - Scroll-synchronized editorial flight chapters & live telemetry HUD
   - Auto-Cruise playback toggle & clickable progress scrubber
   - Bright museum-mat Lightbox gallery with keyboard navigation
   - Category & optional "Night Ops" tab filtering
   - White-Label Charter Inquiry modal with instant flight dossier confirmation
   ============================================================================ */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. NAVIGATION SCROLL ELEVATION & MOBILE DRAWER
  // --------------------------------------------------------------------------
  function initNavigation() {
    const nav = document.querySelector('.aero-nav');
    const menuBtn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');

    if (nav) {
      const onScrollNav = () => {
        nav.classList.toggle('scrolled', window.scrollY > 18);
      };
      window.addEventListener('scroll', onScrollNav, { passive: true });
      onScrollNav();
    }

    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      drawer.querySelectorAll('a, button').forEach((el) => {
        el.addEventListener('click', () => {
          drawer.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. 60FPS HTML5 CANVAS SCROLL-SCRUBBING ENGINE
  // --------------------------------------------------------------------------
  function initCanvasEngine(config) {
    if (!config || !config.frameBasePath) return;

    const canvas = document.getElementById('aeroCanvas');
    const stageWrapper = document.getElementById('scrollStage');
    if (!canvas || !stageWrapper) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    const totalFrames = config.totalFrames || 201;
    const frames = new Array(totalFrames);
    let loadedCount = 0;
    let firstFrameDrawn = false;
    let preloaderDismissed = false;

    const preloader = document.getElementById('aeroPreloader');
    const preloaderFill = document.getElementById('preloaderFill');
    const preloaderPct = document.getElementById('preloaderPct');
    const preloaderFrames = document.getElementById('preloaderFrames');

    const progressFill = document.getElementById('hudProgressFill');
    const progressTrack = document.getElementById('hudProgressTrack');
    const frameReadout = document.getElementById('hudFrameReadout');
    const cruiseBtn = document.getElementById('hudCruiseBtn');

    const storyPhase = document.getElementById('hudStoryPhase');
    const storyTitle = document.getElementById('hudStoryTitle');
    const storyDesc = document.getElementById('hudStoryDesc');
    const storyMetrics = document.getElementById('hudStoryMetrics');
    const telemetryAlt = document.getElementById('telemetryAlt');
    const telemetryMach = document.getElementById('telemetryMach');
    const telemetryRange = document.getElementById('telemetryRange');

    const chapters = config.chapters || [];
    let activeChapterIdx = -1;

    // Animation state
    let targetFrame = 0;
    let currentFrame = 0;
    let lastRenderedIndex = -1;
    let autoCruise = false;
    let autoDirection = 1;

    function pad4(num) {
      return String(num).padStart(4, '0');
    }

    function resizeCanvas() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      lastRenderedIndex = -1;
      drawFrame(Math.round(currentFrame));
    }

    function findNearestLoaded(index) {
      if (frames[index] && frames[index].complete && frames[index].naturalWidth > 0) {
        return frames[index];
      }
      for (let offset = 1; offset < totalFrames; offset++) {
        const down = index - offset;
        const up = index + offset;
        if (down >= 0 && frames[down] && frames[down].complete && frames[down].naturalWidth > 0) {
          return frames[down];
        }
        if (up < totalFrames && frames[up] && frames[up].complete && frames[up].naturalWidth > 0) {
          return frames[up];
        }
      }
      return null;
    }

    function drawFrame(index) {
      const clamped = Math.max(0, Math.min(totalFrames - 1, index));
      if (clamped === lastRenderedIndex) return;
      const img = findNearestLoaded(clamped);
      if (!img) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // Crisp cover projection keeping full 16:9 composition centered
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
      lastRenderedIndex = clamped;
    }

    function updateHudForProgress(progress) {
      const clampedP = Math.max(0, Math.min(1, progress));
      const frameNum = Math.min(totalFrames, Math.max(1, Math.round(clampedP * (totalFrames - 1)) + 1));

      if (progressFill) progressFill.style.width = `${(clampedP * 100).toFixed(2)}%`;
      if (frameReadout) frameReadout.textContent = `FRAME ${pad4(frameNum)} / ${pad4(totalFrames)}`;

      if (chapters.length > 0) {
        const idx = Math.min(chapters.length - 1, Math.floor(clampedP * chapters.length));
        if (idx !== activeChapterIdx) {
          activeChapterIdx = idx;
          const ch = chapters[idx];
          if (storyPhase) storyPhase.textContent = ch.phase;
          if (storyTitle) storyTitle.textContent = ch.title;
          if (storyDesc) storyDesc.textContent = ch.desc;
          if (storyMetrics && ch.metrics) {
            storyMetrics.innerHTML = ch.metrics
              .map(
                (m) => `
                <div>
                  <div class="hud-metric-label">${m.label}</div>
                  <div class="hud-metric-val">${m.value}</div>
                </div>`
              )
              .join('');
          }
          if (telemetryAlt && ch.alt) telemetryAlt.textContent = ch.alt;
          if (telemetryMach && ch.mach) telemetryMach.textContent = ch.mach;
          if (telemetryRange && ch.range) telemetryRange.textContent = ch.range;
        }
      }
    }

    function computeScrollProgress() {
      const rect = stageWrapper.getBoundingClientRect();
      const scrollable = Math.max(1, stageWrapper.offsetHeight - window.innerHeight);
      const scrolled = -rect.top;
      return Math.max(0, Math.min(1, scrolled / scrollable));
    }

    function dismissPreloader() {
      if (preloaderDismissed) return;
      preloaderDismissed = true;
      if (preloader) preloader.classList.add('is-ready');
    }

    // Priority preload: frame 1 first, then keyframes (every 4th), then remaining
    const loadOrder = [0];
    for (let i = 4; i < totalFrames; i += 4) loadOrder.push(i);
    for (let i = 1; i < totalFrames; i++) {
      if (i % 4 !== 0) loadOrder.push(i);
    }

    const readyThreshold = Math.min(48, totalFrames);

    loadOrder.forEach((idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        loadedCount++;
        if (idx === 0 && !firstFrameDrawn) {
          firstFrameDrawn = true;
          lastRenderedIndex = -1;
          drawFrame(0);
        }
        const pct = Math.min(100, Math.round((loadedCount / totalFrames) * 100));
        if (preloaderFill) preloaderFill.style.width = `${pct}%`;
        if (preloaderPct) preloaderPct.textContent = `${pct}%`;
        if (preloaderFrames) preloaderFrames.textContent = `${loadedCount} / ${totalFrames} FRAMES`;

        if (loadedCount >= readyThreshold) {
          dismissPreloader();
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount >= readyThreshold) dismissPreloader();
      };
      img.src = `${config.frameBasePath}/${pad4(idx + 1)}.webp`;
      frames[idx] = img;
    });

    // Safety fallback so preloader never blocks on slow connections
    setTimeout(dismissPreloader, 3500);

    // Scrubber click-to-seek
    if (progressTrack) {
      progressTrack.addEventListener('click', (e) => {
        const rect = progressTrack.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        autoCruise = false;
        if (cruiseBtn) {
          cruiseBtn.classList.remove('playing');
          cruiseBtn.textContent = '▶ Auto-Cruise';
        }
        const scrollable = Math.max(1, stageWrapper.offsetHeight - window.innerHeight);
        const stageTop = stageWrapper.offsetTop;
        window.scrollTo({ top: stageTop + pct * scrollable, behavior: 'smooth' });
      });
    }

    // Auto-cruise toggle
    if (cruiseBtn) {
      cruiseBtn.addEventListener('click', () => {
        autoCruise = !autoCruise;
        cruiseBtn.classList.toggle('playing', autoCruise);
        cruiseBtn.textContent = autoCruise ? '❚❚ Pause Cruise' : '▶ Auto-Cruise';
      });
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!autoCruise) {
          const p = computeScrollProgress();
          targetFrame = p * (totalFrames - 1);
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    updateHudForProgress(0);

    function tick() {
      if (autoCruise) {
        targetFrame += 0.55 * autoDirection;
        if (targetFrame >= totalFrames - 1) {
          targetFrame = totalFrames - 1;
          autoDirection = -1;
        } else if (targetFrame <= 0) {
          targetFrame = 0;
          autoDirection = 1;
        }
      }
      currentFrame += (targetFrame - currentFrame) * 0.14;
      if (Math.abs(targetFrame - currentFrame) < 0.02) {
        currentFrame = targetFrame;
      }

      const idx = Math.round(currentFrame);
      drawFrame(idx);
      updateHudForProgress(currentFrame / (totalFrames - 1));
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // 3. GALLERY TABS (INCLUDING OPTIONAL "NIGHT OPS" TAB)
  // --------------------------------------------------------------------------
  function initGalleryTabs() {
    const tabBtns = document.querySelectorAll('.gallery-tab');
    const items = document.querySelectorAll('.gallery-item');
    const nightNotice = document.getElementById('nightOpsNotice');
    if (!tabBtns.length || !items.length) return;

    function applyFilter(filter) {
      tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
      items.forEach((item) => {
        const cat = item.dataset.category || 'daylight';
        if (filter === 'all-bright') {
          item.classList.toggle('is-hidden', cat === 'night');
        } else {
          item.classList.toggle('is-hidden', cat !== filter);
        }
      });
      if (nightNotice) {
        nightNotice.classList.toggle('visible', filter === 'night');
      }
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });

    const initialActive = document.querySelector('.gallery-tab.active');
    if (initialActive) applyFilter(initialActive.dataset.filter);
  }

  // --------------------------------------------------------------------------
  // 4. BRIGHT MUSEUM-MAT LIGHTBOX GALLERY
  // --------------------------------------------------------------------------
  function initLightbox() {
    const overlay = document.getElementById('aeroLightbox');
    if (!overlay) return;

    const imgEl = document.getElementById('lightboxImg');
    const captionEl = document.getElementById('lightboxCaption');
    const tagEl = document.getElementById('lightboxTag');
    const counterEl = document.getElementById('lightboxCounter');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    let activeItems = [];
    let currentIndex = 0;

    function collectVisibleTriggers() {
      return Array.from(document.querySelectorAll('[data-lightbox-src]')).filter((el) => {
        return !el.classList.contains('is-hidden') && el.offsetParent !== null;
      });
    }

    function showIndex(idx) {
      if (!activeItems.length) return;
      currentIndex = (idx + activeItems.length) % activeItems.length;
      const node = activeItems[currentIndex];
      imgEl.src = node.dataset.lightboxSrc;
      imgEl.alt = node.dataset.lightboxCaption || 'Private Aviation Study';
      captionEl.textContent = node.dataset.lightboxCaption || '';
      tagEl.textContent = node.dataset.lightboxTag || '';
      counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(activeItems.length).padStart(2, '0')}`;
    }

    function openLightbox(triggerNode) {
      activeItems = collectVisibleTriggers();
      const idx = activeItems.indexOf(triggerNode);
      showIndex(idx >= 0 ? idx : 0);
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-lightbox-src]').forEach((node) => {
      node.addEventListener('click', () => openLightbox(node));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => showIndex(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showIndex(currentIndex + 1));

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showIndex(currentIndex - 1);
      if (e.key === 'ArrowRight') showIndex(currentIndex + 1);
    });
  }

  // --------------------------------------------------------------------------
  // 5. WHITE-LABEL CHARTER INQUIRY MODAL
  // --------------------------------------------------------------------------
  function initCharterModal() {
    const backdrop = document.getElementById('charterModal');
    if (!backdrop) return;

    const closeBtn = document.getElementById('charterClose');
    const form = document.getElementById('charterForm');
    const confirmBox = document.getElementById('charterConfirmation');
    const confirmRef = document.getElementById('charterConfirmRef');
    const confirmSummary = document.getElementById('charterConfirmSummary');
    const resetBtn = document.getElementById('charterResetBtn');
    const aircraftSelect = document.getElementById('charterAircraft');

    function openModal(presetAircraft) {
      if (aircraftSelect && presetAircraft) {
        aircraftSelect.value = presetAircraft;
      }
      if (form) form.style.display = 'grid';
      if (confirmBox) confirmBox.classList.remove('visible');
      backdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-open-charter]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(btn.dataset.openCharter || '');
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (resetBtn) resetBtn.addEventListener('click', closeModal);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const aircraft = fd.get('aircraft') || 'Flagship Aircraft';
        const routeFrom = fd.get('departure') || 'Geneva (LSGG)';
        const routeTo = fd.get('arrival') || 'Dubai (OMDW)';
        const pax = fd.get('passengers') || '6';
        const refCode = 'AA-' + Math.floor(100000 + Math.random() * 900000);

        if (confirmRef) confirmRef.textContent = `FLIGHT DOSSIER REF: ${refCode}`;
        if (confirmSummary) {
          confirmSummary.textContent = `Your private charter dispatch brief for ${aircraft} (${routeFrom} → ${routeTo}, ${pax} Guests) has been queued for our Flight Operations Desk. Expect a tailored mission dossier within 25 minutes.`;
        }
        form.style.display = 'none';
        if (confirmBox) confirmBox.classList.add('visible');
        form.reset();
      });
    }
  }

  // Boot all modules on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initGalleryTabs();
    initLightbox();
    initCharterModal();
    if (window.AERO_PORTAL_CONFIG) {
      initCanvasEngine(window.AERO_PORTAL_CONFIG);
    }
  });
})();

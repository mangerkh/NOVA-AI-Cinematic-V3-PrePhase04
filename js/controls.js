/* ==========================================================================
   NOVA AI V3 — Presenter Controls, Auto-Hiding Cinema HUD, Modals & Shortcuts
   ========================================================================== */

window.NovaControls = (function () {
  let presenterMode = 'guided';
  let soundEnabled = false;
  let audioCtx = null;
  let timerSeconds = 0;
  let timerRunning = true;
  let inspectorZoom = 1;
  let inspectorPan = { x: 0, y: 0 };
  let isDraggingImg = false;
  let dragStart = { x: 0, y: 0 };
  let manualLensOnImg = false;
  let idleTimer = null;
  let hudPinnedHidden = false;

  function init() {
    bindTopAndFooterButtons();
    bindV3DockButtons();
    bindAutoHideHUD();
    bindKeyboard();
    bindOverviewModal();
    bindNotesDrawer();
    bindImageInspector();
    bindVideoModal();
    startTimer();
    window.NovaLiquidGlass?.boot();
  }

  function playTick(kind = 'step') {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = kind === 'focus' ? 660 : kind === 'nav' ? 520 : 440;
      gain.gain.setValueAtTime(0.032, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (_) {}
  }

  /* Auto-Hide Floating HUD for Clean Fullscreen Presentation */
  function isUserInteractingWithControls() {
    const anyOpen = document.querySelector('.modal-overlay.open, #notes-drawer.open, #v3-progress-popover.open');
    if (anyOpen) return true;
    const dock = document.getElementById('v3-dock');
    const sidebar = document.getElementById('v3-sidebar');
    if (dock && (dock.matches(':hover') || dock.contains(document.activeElement))) return true;
    if (sidebar && (sidebar.matches(':hover') || sidebar.contains(document.activeElement))) return true;
    return false;
  }

  function setDockVisualVisible(show) {
    const dock = document.getElementById('v3-dock');
    const topPill = document.getElementById('v3-top-pill');
    if (!dock) return;
    const isS01 = document.body.classList.contains('s01-active');
    if (show) {
      dock.classList.remove('auto-hidden');
      if (topPill) topPill.classList.remove('auto-hidden');
      if (window.gsap) {
        gsap.to(dock, {
          opacity: 1,
          xPercent: isS01 ? 0 : -50,
          y: 0,
          scale: 1,
          duration: 0.28,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      } else {
        dock.style.opacity = '1';
      }
    } else {
      dock.classList.add('auto-hidden');
      if (topPill) topPill.classList.add('auto-hidden');
      if (window.gsap) {
        gsap.to(dock, {
          opacity: 0,
          xPercent: isS01 ? 0 : -50,
          y: isS01 ? -12 : 24,
          scale: 0.96,
          duration: 0.28,
          ease: 'power2.in',
          overwrite: 'auto'
        });
      } else {
        dock.style.opacity = '0';
      }
    }
  }

  function wakeAutoHud() {
    if (hudPinnedHidden) return;
    setDockVisualVisible(true);

    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (isUserInteractingWithControls()) {
        wakeAutoHud();
        return;
      }
      setDockVisualVisible(false);
    }, 2800);
  }

  function bindAutoHideHUD() {
    const stage = document.getElementById('stage-shell');
    setDockVisualVisible(false);
    ['mousemove', 'mousedown', 'touchstart'].forEach(ev => {
      stage.addEventListener(ev, wakeAutoHud, { passive: true });
    });
    document.addEventListener('keydown', wakeAutoHud, { passive: true });
  }

  function togglePresenterMode(forceState) {
    const active = forceState !== undefined
      ? Boolean(forceState)
      : !document.body.classList.contains('presenter-mode');
    document.body.classList.toggle('presenter-mode', active);
    const btn = document.getElementById('v3-presenter-mode');
    if (btn) {
      btn.classList.toggle('is-active', active);
      const labelSpan = btn.querySelector('.v3-btn-text');
      if (labelSpan) labelSpan.textContent = active ? 'الجمهور' : 'المتحدث';
    }
    if (active) wakeAutoHud();
  }

  function bindV3DockButtons() {
    const prev = document.getElementById('v3-prev');
    const next = document.getElementById('v3-next');
    const lensBtn = document.getElementById('v3-manual-lens');
    const magBtn = document.getElementById('v3-lens-mag');
    const notesBtn = document.getElementById('v3-notes');
    const ovBtn = document.getElementById('v3-overview');
    const presBtn = document.getElementById('v3-presenter-mode');
    const sbBtn = document.getElementById('v3-sidebar-btn');
    const perfBtn = document.getElementById('v3-perf');
    const fullBtn = document.getElementById('v3-full');

    prev.addEventListener('click', () => { prev.blur(); window.NovaPresentation.prev(); });
    next.addEventListener('click', () => { next.blur(); window.NovaPresentation.next(); });
    if (notesBtn) notesBtn.addEventListener('click', () => { notesBtn.blur(); toggleNotes(); });
    if (ovBtn) ovBtn.addEventListener('click', () => { ovBtn.blur(); toggleOverview(true); });
    if (presBtn) presBtn.addEventListener('click', () => { presBtn.blur(); togglePresenterMode(); });
    if (sbBtn) sbBtn.addEventListener('click', () => { sbBtn.blur(); window.NovaLiquidGlass?.toggleSidebarVisibility(); });
    fullBtn.addEventListener('click', () => { fullBtn.blur(); toggleFullscreen(); });

    lensBtn.addEventListener('click', () => {
      lensBtn.blur();
      const vp = document.querySelector('#cinema-world-viewport, #phase2-world-viewport');
      if (!vp) return;
      const nextState = !window.NovaLens.isManualActive();
      window.NovaLens.toggleManualWorld(nextState, vp);
      lensBtn.classList.toggle('is-active', nextState);
      window.NovaLiquidGlass?.syncSidebarActiveStates(window.NovaPresentation.getCurrentIndex());
    });

    if (magBtn) {
      magBtn.addEventListener('click', () => {
        magBtn.blur();
        window.NovaLens.cycleMagnification();
      });
    }

    if (perfBtn) {
      perfBtn.addEventListener('click', () => {
        perfBtn.blur();
        const reduced = document.body.classList.toggle('reduced-effects');
        perfBtn.classList.toggle('is-active', reduced);
        document.getElementById('sb-perf')?.classList.toggle('is-active', reduced);
      });
    }
  }

  function bindTopAndFooterButtons() {
    const prevBtn = document.getElementById('btn-prev');
    const nextBtn = document.getElementById('btn-next');
    const archBtn = document.getElementById('btn-arch');
    const replayBtn = document.getElementById('btn-replay');
    const overviewBtn = document.getElementById('btn-overview');
    const notesBtn = document.getElementById('btn-notes');
    const fullBtn = document.getElementById('btn-full');
    const hideHudBtn = document.getElementById('btn-hide-hud');
    const restoreHudBtn = document.getElementById('hud-restore-pill');
    const modeBtn = document.getElementById('btn-mode-toggle');
    const soundBtn = document.getElementById('btn-sound');

    prevBtn.addEventListener('click', () => { prevBtn.blur(); window.NovaPresentation.prev(); });
    nextBtn.addEventListener('click', () => { nextBtn.blur(); window.NovaPresentation.next(); });
    archBtn.addEventListener('click', () => { archBtn.blur(); window.NovaPresentation.goTo(7); });
    replayBtn.addEventListener('click', () => { replayBtn.blur(); window.NovaPresentation.replay(); });
    overviewBtn.addEventListener('click', () => { overviewBtn.blur(); toggleOverview(true); });
    notesBtn.addEventListener('click', () => { notesBtn.blur(); toggleNotes(); });
    fullBtn.addEventListener('click', () => { fullBtn.blur(); toggleFullscreen(); });
    hideHudBtn.addEventListener('click', () => toggleHud(true));
    restoreHudBtn.addEventListener('click', () => toggleHud(false));

    modeBtn.addEventListener('click', () => {
      modeBtn.blur();
      presenterMode = presenterMode === 'guided' ? 'free' : 'guided';
      updateModeBadge();
      if (presenterMode === 'free') toggleOverview(true);
    });

    soundBtn.addEventListener('click', () => {
      soundBtn.blur();
      soundEnabled = !soundEnabled;
      soundBtn.classList.toggle('is-active', soundEnabled);
      soundBtn.textContent = soundEnabled ? '🔊 الصوت' : '🔇 صامت';
      document.getElementById('sb-sound')?.classList.toggle('is-active', soundEnabled);
      if (soundEnabled) playTick('focus');
    });

    const dotsWrap = document.getElementById('scene-dots');
    dotsWrap.innerHTML = '';
    window.NOVA_SCENES.forEach((s, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'scene-dot';
      dot.title = `${s.num}. ${s.title}`;
      dot.setAttribute('aria-label', s.title);
      dot.addEventListener('click', () => {
        dot.blur();
        window.NovaPresentation.goTo(idx);
      });
      dotsWrap.appendChild(dot);
    });
  }

  function updateModeBadge() {
    const label = document.getElementById('mode-label');
    const btn = document.getElementById('btn-mode-toggle');
    if (presenterMode === 'guided') {
      label.textContent = 'العرض الموجه';
      btn.textContent = '🧭 وضع موجه';
      btn.classList.remove('is-active');
    } else {
      label.textContent = 'الاستكشاف الحر';
      btn.textContent = '✦ استكشاف حر';
      btn.classList.add('is-active');
    }
  }

  function toggleHud(hide) {
    hudPinnedHidden = hide;
    document.getElementById('stage-shell').classList.toggle('hud-hidden', hide);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  }

  function startTimer() {
    const el = document.getElementById('presenter-timer');
    el.addEventListener('click', () => {
      timerRunning = !timerRunning;
      el.style.borderColor = timerRunning ? 'var(--border-subtle)' : 'var(--amber)';
    });
    el.addEventListener('dblclick', () => {
      timerSeconds = 0;
      renderTimer();
    });
    setInterval(() => {
      if (!timerRunning) return;
      timerSeconds += 1;
      renderTimer();
    }, 1000);
  }

  function renderTimer() {
    const el = document.getElementById('presenter-timer');
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const s = String(timerSeconds % 60).padStart(2, '0');
    el.textContent = `${m}:${s}`;
  }

  function bindOverviewModal() {
    const modal = document.getElementById('overview-modal');
    const closeBtn = document.getElementById('close-overview');
    const grid = document.getElementById('overview-grid');

    grid.innerHTML = '';
    window.NOVA_SCENES.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'overview-item';
      btn.innerHTML = `
        <span class="ov-num">SCENE ${String(s.num).padStart(2, '0')}</span>
        <span class="ov-title">${s.title}</span>
        <span class="ov-group">${s.group}</span>
      `;
      btn.addEventListener('click', () => {
        toggleOverview(false);
        window.NovaPresentation.goTo(idx);
      });
      grid.appendChild(btn);
    });

    closeBtn.addEventListener('click', () => toggleOverview(false));
    modal.addEventListener('click', (e) => { if (e.target === modal) toggleOverview(false); });
  }

  function toggleOverview(forceState) {
    const modal = document.getElementById('overview-modal');
    const next = forceState !== undefined ? forceState : !modal.classList.contains('open');
    modal.classList.toggle('open', next);
    if (next) {
      const cur = window.NovaPresentation.getCurrentIndex();
      modal.querySelectorAll('.overview-item').forEach((el, idx) => el.classList.toggle('current', idx === cur));
    }
  }

  function bindNotesDrawer() {
    document.getElementById('close-notes').addEventListener('click', () => toggleNotes(false));
  }

  function toggleNotes(forceState) {
    const drawer = document.getElementById('notes-drawer');
    const btn = document.getElementById('btn-notes');
    const sbBtn = document.getElementById('sb-notes');
    const next = forceState !== undefined ? forceState : !drawer.classList.contains('open');
    drawer.classList.toggle('open', next);
    if (btn) btn.classList.toggle('is-active', next);
    if (sbBtn) sbBtn.classList.toggle('is-active', next);
    if (next) refreshNotes();
  }

  function refreshNotes() {
    const scene = window.NovaPresentation.getCurrentScene();
    const note = window.NOVA_SPEAKER_NOTES[scene.id];
    if (!note) return;
    document.getElementById('notes-scene-title').textContent = `${scene.num}. ${scene.title}`;
    document.getElementById('notes-time').textContent = `الزمن المقترح: ${note.time}`;
    document.getElementById('notes-summary').textContent = note.summary;
    document.getElementById('notes-paragraphs').innerHTML = note.paragraphs.map(p => `<p>${p}</p>`).join('');
  }

  function bindImageInspector() {
    const modal = document.getElementById('image-modal');
    const img = document.getElementById('inspector-img');
    const stage = document.getElementById('inspector-stage');
    const closeBtn = document.getElementById('close-image-modal');
    const zoomInBtn = document.getElementById('img-zoom-in');
    const zoomOutBtn = document.getElementById('img-zoom-out');
    const resetBtn = document.getElementById('img-zoom-reset');
    const lensBtn = document.getElementById('img-lens-toggle');

    const applyTransform = () => {
      img.style.transform = `translate(${inspectorPan.x}px, ${inspectorPan.y}px) scale(${inspectorZoom})`;
    };

    zoomInBtn.addEventListener('click', () => {
      inspectorZoom = Math.min(3.5, +(inspectorZoom + 0.35).toFixed(2));
      applyTransform();
    });
    zoomOutBtn.addEventListener('click', () => {
      inspectorZoom = Math.max(0.7, +(inspectorZoom - 0.35).toFixed(2));
      if (inspectorZoom <= 1) inspectorPan = { x: 0, y: 0 };
      applyTransform();
    });
    resetBtn.addEventListener('click', () => {
      inspectorZoom = 1;
      inspectorPan = { x: 0, y: 0 };
      applyTransform();
    });

    lensBtn.addEventListener('click', () => {
      manualLensOnImg = !manualLensOnImg;
      lensBtn.classList.toggle('is-active', manualLensOnImg);
      window.NovaLens.toggleImageLens(manualLensOnImg, stage, {
        imageEl: img,
        zoomFactor: 2.3,
        size: 270,
        label: 'عدسة الفحص الدقيقة'
      });
    });

    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      inspectorZoom = Math.max(0.7, Math.min(3.5, +(inspectorZoom + (e.deltaY < 0 ? 0.2 : -0.2)).toFixed(2)));
      if (inspectorZoom <= 1) inspectorPan = { x: 0, y: 0 };
      applyTransform();
    }, { passive: false });

    stage.addEventListener('mousedown', (e) => {
      if (inspectorZoom <= 1) return;
      isDraggingImg = true;
      dragStart = { x: e.clientX - inspectorPan.x, y: e.clientY - inspectorPan.y };
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDraggingImg) return;
      inspectorPan = { x: e.clientX - dragStart.x, y: e.clientY - dragStart.y };
      applyTransform();
    });
    window.addEventListener('mouseup', () => { isDraggingImg = false; });

    const closeModal = () => {
      modal.classList.remove('open');
      manualLensOnImg = false;
      lensBtn.classList.remove('is-active');
      window.NovaLens.toggleImageLens(false);
    };

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  }

  function openImageInspector(src, caption) {
    const modal = document.getElementById('image-modal');
    const img = document.getElementById('inspector-img');
    const cap = document.getElementById('inspector-caption');
    inspectorZoom = 1;
    inspectorPan = { x: 0, y: 0 };
    img.style.transform = 'translate(0px, 0px) scale(1)';
    img.src = src;
    cap.textContent = caption || 'لقطة موثقة من التقرير العملي';
    modal.classList.add('open');
  }

  function bindVideoModal() {
    const modal = document.getElementById('video-modal');
    const vid = document.getElementById('intro-video-el');
    const closeBtn = document.getElementById('close-video-modal');
    const playBtn = document.getElementById('vid-play-toggle');
    const muteBtn = document.getElementById('vid-mute-toggle');
    const fullBtn = document.getElementById('vid-full-btn');

    const closeVideo = () => { vid.pause(); modal.classList.remove('open'); };
    closeBtn.addEventListener('click', closeVideo);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeVideo(); });

    playBtn.addEventListener('click', () => {
      if (vid.paused) { vid.play(); playBtn.textContent = '⏸ إيقاف مؤقت'; }
      else { vid.pause(); playBtn.textContent = '▶ تشغيل'; }
    });
    muteBtn.addEventListener('click', () => {
      vid.muted = !vid.muted;
      muteBtn.textContent = vid.muted ? '🔇 إلغاء الكتم' : '🔊 كتم الصوت';
    });
    fullBtn.addEventListener('click', () => { vid.requestFullscreen?.(); });
    vid.addEventListener('play', () => { playBtn.textContent = '⏸ إيقاف مؤقت'; });
    vid.addEventListener('pause', () => { playBtn.textContent = '▶ تشغيل'; });
  }

  function openVideoModal() {
    const modal = document.getElementById('video-modal');
    const vid = document.getElementById('intro-video-el');
    modal.classList.add('open');
    vid.currentTime = 0;
    vid.play().catch(() => {});
  }

  function closeAllOverlays() {
    const ov = document.getElementById('overview-modal');
    const imgM = document.getElementById('image-modal');
    const vidM = document.getElementById('video-modal');
    const notes = document.getElementById('notes-drawer');
    if (window.NovaLiquidGlass?.isPopoverOpen()) return window.NovaLiquidGlass.togglePopover(false);
    if (imgM.classList.contains('open')) return document.getElementById('close-image-modal').click();
    if (vidM.classList.contains('open')) return document.getElementById('close-video-modal').click();
    if (ov.classList.contains('open')) return toggleOverview(false);
    if (notes.classList.contains('open')) return toggleNotes(false);
    if (window.NovaLens.isManualActive()) {
      window.NovaLens.toggleManualWorld(false);
      document.getElementById('v3-manual-lens')?.classList.remove('is-active');
      document.getElementById('sb-lens')?.classList.remove('is-active');
    }
  }

  function bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName || '').toUpperCase();
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
      if (e.key === 'Escape') { e.preventDefault(); closeAllOverlays(); return; }
      if (isEditing || tag === 'VIDEO') return;

      if (e.key === 'ArrowLeft' || e.key === ' ') {
        e.preventDefault();
        window.NovaLiquidGlass?.pulseControlById('v3-next');
        window.NovaLiquidGlass?.pulseControlById('btn-next');
        window.NovaPresentation.next();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        window.NovaLiquidGlass?.pulseControlById('v3-prev');
        window.NovaLiquidGlass?.pulseControlById('btn-prev');
        window.NovaPresentation.prev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        window.NovaPresentation.goTo(0);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        window.NovaLiquidGlass?.pulseControlById('v3-full');
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        window.NovaLiquidGlass?.pulseControlById('sb-replay');
        window.NovaPresentation.replay();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        window.NovaLiquidGlass?.pulseControlById('sb-overview');
        toggleOverview();
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        togglePresenterMode();
        window.NovaLiquidGlass?.pulseControlById('v3-presenter-mode', true);
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        window.NovaLiquidGlass?.toggleSidebarVisibility();
        window.NovaLiquidGlass?.pulseControlById('v3-sidebar-btn', true);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        toggleNotes();
        window.NovaLiquidGlass?.pulseControlById('sb-notes', true);
      } else if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        document.getElementById('v3-manual-lens')?.click();
      }
    });
  }

  return {
    init,
    playTick,
    openImageInspector,
    openVideoModal,
    refreshNotes,
    toggleOverview,
    toggleNotes,
    togglePresenterMode,
    wakeAutoHud
  };
})();

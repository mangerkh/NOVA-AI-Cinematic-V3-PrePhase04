/* ==========================================================================
   NOVA AI V3 — Phase 02: Liquid Glass Micro-Interaction Engine
   Handles Liquid Bubble Clicks, Floating Active Icons, Glow Slide,
   Press/Hover Feedback, Keyboard Visual Feedback, Sidebar & Progress UI
   ========================================================================== */

window.NovaLiquidGlass = (function () {
  const boundElements = new WeakSet();
  let popoverOpen = false;

  function isDisabled(el) {
    return !el || el.disabled || el.getAttribute('aria-disabled') === 'true';
  }

  /* A. Premium Liquid Bubble Click Effect + Press Compression + Spring Rebound */
  function triggerBubbleClick(el, opts = {}) {
    if (isDisabled(el)) return;
    const reduced = document.body.classList.contains('reduced-effects') || !window.gsap;

    // Clean up any stale transient bubble/ripple layer for rapid-click safety
    const prevFx = el.querySelector('.lg-fx-layer');
    if (prevFx) prevFx.remove();

    const isPersistent = Boolean(opts.persistent || el.dataset.persistent === 'true');

    if (reduced) {
      el.style.transform = 'scale(0.95)';
      setTimeout(() => { el.style.transform = ''; }, 130);
      return;
    }

    const fx = document.createElement('span');
    fx.className = 'lg-fx-layer';
    const bubble = document.createElement('span');
    bubble.className = 'lg-bubble-burst';
    const ripple = document.createElement('span');
    ripple.className = 'lg-ripple-ring';
    const glint = document.createElement('span');
    glint.className = 'lg-bubble-glint';
    fx.appendChild(ripple);
    fx.appendChild(bubble);
    fx.appendChild(glint);
    el.appendChild(fx);

    // Coordinate compression -> lift -> spring rebound -> bubble expand/settle via GSAP timeline
    gsap.killTweensOf(el, 'scale,y');
    const willBeActive = isPersistent && el.classList.contains('is-active');
    const targetY = willBeActive ? -5 : 0;

    const tl = gsap.timeline({
      onComplete: () => {
        if (fx.parentNode) fx.remove();
      }
    });

    tl.fromTo(el,
      { scale: 0.89, y: 2 },
      {
        scale: 1.04,
        y: targetY - 2,
        duration: 0.16,
        ease: 'power2.out',
        overwrite: 'auto'
      },
      0
    ).to(el, {
      scale: 1,
      y: targetY,
      duration: 0.42,
      ease: 'elastic.out(1.15, 0.56)',
      clearProps: willBeActive ? 'scale' : 'scale,y',
      overwrite: 'auto'
    }, 0.16);

    tl.fromTo(bubble,
      { scale: 0.28, opacity: 0.96 },
      {
        scale: willBeActive ? 1.24 : 1.52,
        opacity: 0,
        duration: 0.54,
        ease: 'power2.out'
      },
      0
    );

    tl.fromTo(ripple,
      { scale: 0.42, opacity: 0.88 },
      {
        scale: 1.92,
        opacity: 0,
        duration: 0.58,
        ease: 'power2.out'
      },
      0.02
    );

    tl.fromTo(glint,
      { scale: 0.5, opacity: 0.85, rotate: -18 },
      { scale: 1.35, opacity: 0, rotate: 18, duration: 0.44, ease: 'power2.out' },
      0.04
    );
  }

  /* B. Shared Animated Active-State Indicator (Glow Slide) */
  function updateGlowSlide(trackEl, activeEl) {
    if (!trackEl) return;
    let slide = trackEl.querySelector('.lg-glow-slide');
    if (!slide) {
      slide = document.createElement('span');
      slide.className = 'lg-glow-slide';
      trackEl.prepend(slide);
    }
    if (!activeEl) {
      slide.style.opacity = '0';
      return;
    }

    const tRect = trackEl.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    // Convert from scaled viewport coordinates back to unscaled track-local coordinates
    const scaleX = tRect.width / (trackEl.offsetWidth || tRect.width || 1);
    const localX = (aRect.left - tRect.left) / (scaleX || 1);
    const localW = aRect.width / (scaleX || 1);
    const localY = (aRect.top - tRect.top) / (scaleX || 1);
    const localH = aRect.height / (scaleX || 1);

    if (window.gsap && !document.body.classList.contains('reduced-effects')) {
      gsap.killTweensOf(slide);
      gsap.timeline()
        .to(slide, {
          opacity: 1,
          x: localX,
          y: localY - 3,
          width: localW,
          height: localH,
          scaleX: 1.08,
          duration: 0.22,
          ease: 'power2.out'
        })
        .to(slide, {
          scaleX: 1,
          duration: 0.26,
          ease: 'elastic.out(1, 0.72)'
        });
    } else {
      slide.style.opacity = '1';
      slide.style.width = `${localW}px`;
      slide.style.height = `${localH}px`;
      slide.style.transform = `translate(${localX}px, ${localY - 3}px)`;
    }
  }

  /* C. Attach Hover Spotlight + Press + Liquid Bubble Click to Interactive Controls */
  function bindInteractiveElement(el) {
    if (!el || boundElements.has(el)) return;
    if (el.classList.contains('beat-dot') || el.classList.contains('scene-dot')) return;
    boundElements.add(el);

    el.addEventListener('mousemove', (e) => {
      if (isDisabled(el) || document.body.classList.contains('reduced-effects')) return;
      const r = el.getBoundingClientRect();
      const px = ((e.clientX - r.left) / (r.width || 1)) * 100;
      const py = ((e.clientY - r.top) / (r.height || 1)) * 100;
      el.style.setProperty('--lg-hx', `${px.toFixed(1)}%`);
      el.style.setProperty('--lg-hy', `${py.toFixed(1)}%`);
    }, { passive: true });

    el.addEventListener('pointerdown', () => {
      if (isDisabled(el) || !window.gsap || document.body.classList.contains('reduced-effects')) return;
      gsap.to(el, { scale: 0.94, duration: 0.1, ease: 'power2.out', overwrite: 'auto' });
    }, { passive: true });

    el.addEventListener('click', () => {
      if (isDisabled(el)) return;
      const isPersistent = el.dataset.persistent === 'true' || el.classList.contains('tech-tile') || el.classList.contains('s08-layer-btn');
      triggerBubbleClick(el, { persistent: isPersistent });
    });

    el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !isDisabled(el)) {
        const isPersistent = el.dataset.persistent === 'true';
        triggerBubbleClick(el, { persistent: isPersistent });
      }
    });
  }

  function attachAll(root = document) {
    const selectors = [
      '#v3-dock button',
      '#hud-footer button',
      '.z01-cta-bar button',
      '#v3-sidebar button',
      '.lg-btn',
      '.primary-btn',
      '.tool-btn',
      '.tech-tile',
      '.s08-ctrl-btn',
      '.v3-pop-scene',
      '.wf-ctl-btn'
    ].join(', ');
    root.querySelectorAll(selectors).forEach(bindInteractiveElement);
  }

  /* Trigger Liquid Bubble feedback when a control is activated via keyboard shortcut */
  function pulseControlById(id, persistent = false) {
    const el = document.getElementById(id);
    if (el && !isDisabled(el)) {
      triggerBubbleClick(el, { persistent });
    }
  }

  /* D. Collapsible Liquid Glass Sidebar with Animated Arrow */
  function initSidebar() {
    const sidebar = document.getElementById('v3-sidebar');
    const arrowBtn = document.getElementById('v3-sidebar-arrow');
    if (!sidebar || !arrowBtn) return;

    arrowBtn.addEventListener('click', () => {
      arrowBtn.blur();
      const expanded = sidebar.classList.toggle('expanded');
      arrowBtn.setAttribute('aria-expanded', String(expanded));
      arrowBtn.title = expanded ? 'طي الشريط الجانبي' : 'توسيع الشريط الجانبي';
      if (window.gsap && !document.body.classList.contains('reduced-effects')) {
        gsap.to(sidebar, {
          width: expanded ? 296 : 72,
          duration: 0.42,
          ease: 'power3.out',
          overwrite: 'auto',
          onComplete: () => { sidebar.style.width = ''; }
        });
      }
    });

    const wire = (id, fn) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => { btn.blur(); fn(btn); });
    };

    wire('sb-overview', () => window.NovaControls.toggleOverview(true));
    wire('sb-notes', () => window.NovaControls.toggleNotes());
    wire('sb-lens', () => document.getElementById('v3-manual-lens')?.click());
    wire('sb-mag', () => window.NovaLens.cycleMagnification());
    wire('sb-arch', () => window.NovaPresentation.goTo(7));
    wire('sb-replay', () => window.NovaPresentation.replay());
    wire('sb-sound', () => document.getElementById('btn-sound')?.click());
    wire('sb-perf', () => document.getElementById('v3-perf')?.click());
    wire('sb-full', () => document.getElementById('v3-full')?.click());
  }

  function toggleSidebarVisibility(forceState) {
    const active = forceState !== undefined
      ? Boolean(forceState)
      : !document.body.classList.contains('sidebar-requested');
    document.body.classList.toggle('sidebar-requested', active);
    const dockBtn = document.getElementById('v3-sidebar-btn');
    if (dockBtn) dockBtn.classList.toggle('is-active', active);
  }

  function syncSidebarActiveStates(sceneIdx) {
    const archBtn = document.getElementById('sb-arch');
    if (archBtn) archBtn.classList.toggle('is-active', sceneIdx === 7);

    const lensBtn = document.getElementById('sb-lens');
    if (lensBtn) lensBtn.classList.toggle('is-active', Boolean(window.NovaLens?.isManualActive()));

    const notesBtn = document.getElementById('sb-notes');
    const notesOpen = document.getElementById('notes-drawer')?.classList.contains('open');
    if (notesBtn) notesBtn.classList.toggle('is-active', Boolean(notesOpen));
  }

  /* E. Cinematic Progress Indicator + 20-Scene Popover Selector */
  function initProgressWidget() {
    const cluster = document.getElementById('v3-progress-cluster');
    const popover = document.getElementById('v3-progress-popover');
    const grid = document.getElementById('v3-pop-grid');
    if (!cluster || !popover || !grid || !window.NOVA_SCENES) return;

    grid.innerHTML = '';
    window.NOVA_SCENES.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v3-pop-scene';
      btn.title = `${String(s.num).padStart(2, '0')} · ${s.title}`;
      btn.innerHTML = `<strong>${String(s.num).padStart(2, '0')}</strong><span>${s.title}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePopover(false);
        window.NovaPresentation.goTo(idx);
      });
      bindInteractiveElement(btn);
      grid.appendChild(btn);
    });

    cluster.addEventListener('click', (e) => {
      if (e.target.closest('#v3-beat-pills')) return;
      e.stopPropagation();
      togglePopover();
    });

    document.addEventListener('click', (e) => {
      if (popoverOpen && !e.target.closest('#v3-progress-cluster') && !e.target.closest('#v3-progress-popover')) {
        togglePopover(false);
      }
    });
  }

  function togglePopover(forceState) {
    const popover = document.getElementById('v3-progress-popover');
    if (!popover) return;
    popoverOpen = forceState !== undefined ? Boolean(forceState) : !popoverOpen;
    popover.classList.toggle('open', popoverOpen);
  }

  function syncProgress(sceneIdx, totalScenes, beatIdx = null, totalBeats = 0) {
    const fill = document.getElementById('v3-scene-fill');
    const badge = document.getElementById('v3-scene-badge');
    const sublabel = document.getElementById('v3-pop-current-title');
    const scene = window.NOVA_SCENES?.[sceneIdx];

    if (badge) badge.textContent = `${String(sceneIdx + 1).padStart(2, '0')} / ${totalScenes}`;
    if (fill) fill.style.width = `${(((sceneIdx + 1) / totalScenes) * 100).toFixed(2)}%`;
    if (sublabel && scene) sublabel.textContent = `${String(scene.num).padStart(2, '0')} · ${scene.title}`;

    const popBtns = document.querySelectorAll('#v3-pop-grid .v3-pop-scene');
    popBtns.forEach((b, idx) => b.classList.toggle('current', idx === sceneIdx));

    // Beat sub-progress (only shown inside multi-beat scenes like 01-03 or 06/07/08)
    const pillsWrap = document.getElementById('v3-beat-pills');
    if (pillsWrap && (beatIdx === null || totalBeats <= 1)) {
      pillsWrap.innerHTML = '';
    }

    syncSidebarActiveStates(sceneIdx);
  }

  function boot() {
    initSidebar();
    initProgressWidget();
    attachAll(document);
  }

  return {
    boot,
    attachAll,
    triggerBubbleClick,
    updateGlowSlide,
    pulseControlById,
    toggleSidebarVisibility,
    togglePopover,
    syncProgress,
    syncSidebarActiveStates,
    isPopoverOpen: () => popoverOpen
  };
})();

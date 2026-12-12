/* ==========================================================================
   NOVA AI V3 — Persistent Cinematic Camera Engine
   Supports world-space translation, zoom, deep zoom, object tracking,
   parallax layers, reversible navigation, and animation cancellation.
   ========================================================================== */

window.NovaCamera = (function () {
  let activeViewport = null;
  let activeRig = null;
  let worldW = 7680;
  let worldH = 1080;
  let currentCam = { x: 960, y: 540, zoom: 1 };
  let isCinemaWorld = false;
  let onCameraUpdate = null;
  let currentTween = null;

  function attach(viewportEl, rigEl, opts = {}) {
    cancelAnimations();
    activeViewport = viewportEl;
    activeRig = rigEl;
    worldW = opts.worldWidth || 1600;
    worldH = opts.worldHeight || 820;
    isCinemaWorld = Boolean(opts.isCinemaWorld);
    onCameraUpdate = opts.onUpdate || null;
    currentCam = { x: opts.initialX ?? worldW / 2, y: opts.initialY ?? worldH / 2, zoom: opts.initialZoom ?? 1 };
    applyCameraTransform(currentCam.x, currentCam.y, currentCam.zoom);
  }

  function computeBaseScale() {
    if (!activeViewport) return 1;
    if (isCinemaWorld) {
      // Each zone in the persistent cinema world is 1920x1080 inside the 1920x1080 stage
      const vw = activeViewport.clientWidth || 1920;
      const vh = activeViewport.clientHeight || 1080;
      return Math.min(vw / 1920, vh / 1080);
    }
    const vw = activeViewport.clientWidth || 1200;
    const vh = activeViewport.clientHeight || 700;
    return Math.min(vw / worldW, vh / worldH) * 0.94;
  }

  function applyCameraTransform(x, y, zoom) {
    if (!activeRig) return;
    const base = computeBaseScale();
    const scale = base * zoom;
    currentCam = { x, y, zoom };
    activeRig.style.transform = `scale(${scale.toFixed(5)}) translate(${(-x).toFixed(2)}px, ${(-y).toFixed(2)}px)`;
    if (onCameraUpdate) {
      onCameraUpdate({ x, y, zoom, scale });
    }
  }

  function cancelAnimations() {
    if (currentTween) {
      currentTween.kill();
      currentTween = null;
    }
    if (activeRig && window.gsap) {
      gsap.killTweensOf(activeRig);
    }
  }

  function moveTo(x, y, zoom = 1, opts = {}) {
    if (!activeRig || !activeViewport) return;
    const duration = opts.duration !== undefined ? opts.duration : 1.25;
    const ease = opts.ease || 'power3.inOut';

    if (currentTween) {
      currentTween.kill();
      currentTween = null;
    }

    if (duration <= 0 || !window.gsap) {
      applyCameraTransform(x, y, zoom);
      if (opts.onComplete) opts.onComplete();
      return;
    }

    const proxy = { x: currentCam.x, y: currentCam.y, zoom: currentCam.zoom };
    currentTween = gsap.to(proxy, {
      x,
      y,
      zoom,
      duration,
      ease,
      onUpdate: () => {
        applyCameraTransform(proxy.x, proxy.y, proxy.zoom);
      },
      onComplete: () => {
        currentTween = null;
        if (opts.onComplete) opts.onComplete();
      }
    });
  }

  function zoomIn(x, y, zoom = 1.75, opts = {}) {
    moveTo(x, y, zoom, opts);
  }

  function deepZoom(x, y, zoom = 2.5, opts = {}) {
    moveTo(x, y, zoom, { duration: opts.duration ?? 1.35, ease: 'power3.inOut', ...opts });
  }

  function zoomOut(opts = {}) {
    moveTo(opts.x ?? worldW / 2, opts.y ?? worldH / 2, opts.zoom || 1, opts);
  }

  function panTo(x, y, opts = {}) {
    moveTo(x, y, opts.zoom ?? currentCam.zoom, opts);
  }

  function resetOverview(opts = {}) {
    if (window.NovaLens && opts.hideLens !== false) {
      window.NovaLens.hide();
    }
    clearFocusDimming();
    moveTo(opts.x ?? worldW / 2, opts.y ?? worldH / 2, opts.zoom ?? 1, { duration: opts.duration ?? 0.95 });
  }

  function clearFocusDimming() {
    if (!activeRig) return;
    activeRig.querySelectorAll('.wf-node, .wf-p3-node').forEach(el => el.classList.remove('active', 'dim'));
    activeRig.querySelectorAll('.wf-wire, .wf-p3-wire').forEach(el => el.classList.remove('active', 'dim'));
  }

  function focusNode(nodeId, opts = {}) {
    if (!activeRig) return;
    const nodeEl = activeRig.querySelector(`[data-node-id="${nodeId}"]`);
    if (!nodeEl) return;

    const nx = parseFloat(nodeEl.dataset.x || '800');
    const ny = parseFloat(nodeEl.dataset.y || '410');
    const zoom = opts.zoom || 1.65;

    activeRig.querySelectorAll('.wf-node, .wf-p3-node').forEach(el => {
      const match = el.dataset.nodeId === nodeId;
      el.classList.toggle('active', match);
      el.classList.toggle('dim', !match);
    });

    activeRig.querySelectorAll('.wf-wire, .wf-p3-wire').forEach(el => {
      const connected = el.dataset.from === nodeId || el.dataset.to === nodeId;
      el.classList.toggle('active', connected);
      el.classList.toggle('dim', !connected);
    });

    moveTo(nx, ny, zoom, { duration: opts.duration ?? 1.05 });

    if (opts.showLens !== false && window.NovaLens) {
      window.NovaLens.focusScreenPoint(960, 480, {
        label: opts.label || nodeEl.dataset.label || nodeId,
        mag: opts.mag || 1.55,
        size: opts.lensSize || 310
      });
    }
  }

  function bindParallax(containerEl, layers) {
    if (!containerEl || !layers || !layers.length) return () => {};
    const onMove = (e) => {
      if (document.body.classList.contains('reduced-effects')) return;
      const rect = containerEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      layers.forEach(({ el, depth = 12 }) => {
        if (!el || !window.gsap) return;
        gsap.to(el, { duration: 0.65, x: -nx * depth, y: -ny * depth, ease: 'power2.out', overwrite: 'auto' });
      });
    };
    containerEl.addEventListener('mousemove', onMove);
    return () => containerEl.removeEventListener('mousemove', onMove);
  }

  return {
    attach,
    moveTo,
    zoomIn,
    deepZoom,
    zoomOut,
    panTo,
    resetOverview,
    focusNode,
    clearFocusDimming,
    cancelAnimations,
    bindParallax,
    getCurrent: () => ({ ...currentCam }),
    getState: () => ({ ...currentCam, baseScale: computeBaseScale() }),
    // Backwards compatibility helpers for V2 scenes 04–20
    showLens: (opts) => window.NovaLens?.showSimple(opts),
    hideLens: () => window.NovaLens?.hide(),
    toggleManualLens: (en, target, opts) => window.NovaLens?.toggleImageLens(en, target, opts),
    isManualLensActive: () => Boolean(window.NovaLens?.isManualActive())
  };
})();

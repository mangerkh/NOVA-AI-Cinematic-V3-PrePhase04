/* ==========================================================================
   NOVA AI V3 — Real Optical Magnifying Lens System
   Performs genuine affine optical magnification of the active world or image
   ========================================================================== */

window.NovaLens = (function () {
  let lensEl = null;
  let clipEl = null;
  let cloneHost = null;
  let badgeEl = null;
  let magTagEl = null;

  let isVisible = false;
  let isManual = false;
  let magPower = 2.1;
  let lensSize = 330;
  let screenX = 960;
  let screenY = 500;
  let currentLabel = '';
  let manualWorldCleanup = null;
  let imageLensCleanup = null;
  let trackedWorldAnchor = null;

  function ensureElements() {
    lensEl = document.getElementById('optical-lens');
    if (!lensEl) return false;
    clipEl = lensEl.querySelector('.optical-clip');
    badgeEl = lensEl.querySelector('.optical-badge');
    magTagEl = lensEl.querySelector('.optical-mag-tag');
    return true;
  }

  /* Mount a synchronized visual-only mirror of #cinema-world inside the lens */
  function bindWorldSource(worldSourceEl) {
    if (!ensureElements() || !worldSourceEl) return;
    clipEl.innerHTML = '';
    const clone = worldSourceEl.cloneNode(true);
    clone.removeAttribute('id');
    clone.classList.add('lens-world-clone');
    // Strip UI/overlay layers so the optical lens magnifies the visual world ONLY
    clone.querySelectorAll('.world-ui-layer, .z01-dark-curtain, .z03-dim-veil, .z03-central-q').forEach(el => el.remove());
    // Disable pointer events and interactive ID collisions inside the optical mirror
    clone.style.pointerEvents = 'none';
    clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    clone.style.left = `${lensSize / 2}px`;
    clone.style.top = `${lensSize / 2}px`;
    cloneHost = clone;
    clipEl.appendChild(clone);
    syncWithCamera();
  }

  /* Mirror dynamic visual state (active layered objects, spotlights, signal bars, PDF name) into lens clone */
  function syncMirrorState(worldSourceEl) {
    if (!cloneHost || !worldSourceEl) return;
    const srcObjs = worldSourceEl.querySelectorAll('[data-obj]');
    const dstObjs = cloneHost.querySelectorAll('[data-obj]');
    srcObjs.forEach((el, idx) => {
      if (dstObjs[idx]) dstObjs[idx].classList.toggle('visible', el.classList.contains('visible'));
    });

    const srcSpots = worldSourceEl.querySelectorAll('[data-spot]');
    const dstSpots = cloneHost.querySelectorAll('[data-spot]');
    srcSpots.forEach((el, idx) => {
      if (dstSpots[idx]) {
        dstSpots[idx].classList.toggle('on', el.classList.contains('on'));
        dstSpots[idx].style.setProperty('--spot-x', el.style.getPropertyValue('--spot-x') || '50%');
        dstSpots[idx].style.setProperty('--spot-y', el.style.getPropertyValue('--spot-y') || '50%');
      }
    });

    const srcPdf = worldSourceEl.querySelector('[data-pdf-name]');
    const dstPdf = cloneHost.querySelector('[data-pdf-name]');
    if (srcPdf && dstPdf) dstPdf.textContent = srcPdf.textContent;

    const srcBars = worldSourceEl.querySelectorAll('[data-sig-bar]');
    const dstBars = cloneHost.querySelectorAll('[data-sig-bar]');
    srcBars.forEach((el, idx) => {
      if (dstBars[idx]) dstBars[idx].classList.toggle('weak', el.classList.contains('weak'));
    });
  }

  function syncWithCamera() {
    if (!isVisible || !cloneHost || !window.NovaCamera) return;
    const cam = window.NovaCamera.getState();
    const camScale = (cam.baseScale || 1) * cam.zoom;
    if (!camScale) return;

    // If tracking a fixed world coordinate (e.g. a focus object), project it to screen coordinates
    if (trackedWorldAnchor && !isManual) {
      screenX = 960 + (trackedWorldAnchor.x - cam.x) * camScale;
      screenY = 540 + (trackedWorldAnchor.y - cam.y) * camScale;
    }

    lensEl.style.left = `${screenX.toFixed(1)}px`;
    lensEl.style.top = `${screenY.toFixed(1)}px`;
    lensEl.style.width = `${lensSize}px`;
    lensEl.style.height = `${lensSize}px`;

    // World coordinate directly underneath (screenX, screenY)
    const wxUnder = cam.x + (screenX - 960) / camScale;
    const wyUnder = cam.y + (screenY - 540) / camScale;

    const r = lensSize / 2;
    cloneHost.style.left = `${r}px`;
    cloneHost.style.top = `${r}px`;
    cloneHost.style.transform = `scale(${(camScale * magPower).toFixed(5)}) translate(${(-wxUnder).toFixed(2)}px, ${(-wyUnder).toFixed(2)}px)`;
  }

  function focusWorldPoint(wx, wy, opts = {}) {
    if (!ensureElements()) return;
    trackedWorldAnchor = { x: wx, y: wy };
    magPower = opts.mag ?? magPower;
    lensSize = opts.size ?? 330;
    currentLabel = opts.label || '';
    showAtCurrent(opts);
  }

  function focusScreenPoint(sx, sy, opts = {}) {
    if (!ensureElements()) return;
    trackedWorldAnchor = null;
    screenX = sx;
    screenY = sy;
    magPower = opts.mag ?? magPower;
    lensSize = opts.size ?? 320;
    currentLabel = opts.label || '';
    showAtCurrent(opts);
  }

  function showAtCurrent(opts = {}) {
    isVisible = true;
    if (badgeEl) {
      badgeEl.textContent = currentLabel;
      badgeEl.style.display = currentLabel ? 'block' : 'none';
    }
    if (magTagEl) {
      magTagEl.textContent = `${magPower.toFixed(1)}× OPTICAL`;
    }
    syncWithCamera();

    if (window.gsap) {
      gsap.to(lensEl, {
        duration: opts.duration ?? 0.45,
        opacity: 1,
        xPercent: -50,
        yPercent: -50,
        scale: 1,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    } else {
      lensEl.style.opacity = '1';
      lensEl.style.transform = 'translate(-50%, -50%) scale(1)';
    }
  }

  function hide() {
    if (!ensureElements()) return;
    isVisible = false;
    trackedWorldAnchor = null;
    if (window.gsap) {
      gsap.to(lensEl, { duration: 0.3, opacity: 0, xPercent: -50, yPercent: -50, scale: 0.86, ease: 'power2.in', overwrite: 'auto' });
    } else {
      lensEl.style.opacity = '0';
    }
  }

  function setMagnification(nextMag) {
    magPower = Math.max(1.4, Math.min(3.2, nextMag));
    if (magTagEl) magTagEl.textContent = `${magPower.toFixed(1)}× OPTICAL`;
    syncWithCamera();
  }

  function cycleMagnification() {
    const steps = [1.6, 2.1, 2.7];
    const idx = steps.findIndex(s => Math.abs(s - magPower) < 0.2);
    setMagnification(steps[(idx + 1) % steps.length]);
  }

  /* Manual Free-Exploration Lens over the 1920x1080 Cinematic Stage */
  function toggleManualWorld(enable, viewportEl) {
    if (manualWorldCleanup) {
      manualWorldCleanup();
      manualWorldCleanup = null;
    }
    isManual = Boolean(enable);
    if (!isManual || !viewportEl || !ensureElements()) {
      if (!trackedWorldAnchor) hide();
      return false;
    }

    trackedWorldAnchor = null;
    currentLabel = 'عدسة الاستكشاف اليدوية';
    showAtCurrent({ duration: 0.25 });

    const onMove = (e) => {
      const shell = document.getElementById('stage-shell');
      const rect = shell.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * 1920;
      const sy = ((e.clientY - rect.top) / rect.height) * 1080;
      screenX = Math.max(80, Math.min(1840, sx));
      screenY = Math.max(80, Math.min(1000, sy));
      syncWithCamera();
    };

    const onWheel = (e) => {
      if (!isManual) return;
      e.preventDefault();
      setMagnification(magPower + (e.deltaY < 0 ? 0.25 : -0.25));
    };

    viewportEl.addEventListener('mousemove', onMove);
    viewportEl.addEventListener('wheel', onWheel, { passive: false });

    manualWorldCleanup = () => {
      viewportEl.removeEventListener('mousemove', onMove);
      viewportEl.removeEventListener('wheel', onWheel);
      isManual = false;
    };
    return true;
  }

  /* Real Raster Image Magnification for PDF Figures / Image Inspector (Scenes 04–20) */
  function toggleImageLens(enable, targetContainer, options = {}) {
    if (imageLensCleanup) {
      imageLensCleanup();
      imageLensCleanup = null;
    }
    isManual = Boolean(enable);
    if (!isManual || !targetContainer || !ensureElements()) {
      hide();
      return false;
    }

    const imgEl = options.imageEl || targetContainer.querySelector('img');
    if (!imgEl) return false;

    clipEl.innerHTML = '';
    const magDiv = document.createElement('div');
    magDiv.style.position = 'absolute';
    magDiv.style.inset = '0';
    magDiv.style.backgroundRepeat = 'no-repeat';
    clipEl.appendChild(magDiv);

    const zf = options.zoomFactor || 2.3;
    const sz = options.size || 270;
    lensSize = sz;
    magPower = zf;

    if (badgeEl) {
      badgeEl.textContent = options.label || 'عدسة الفحص الدقيقة';
      badgeEl.style.display = 'block';
    }
    if (magTagEl) magTagEl.textContent = `${zf.toFixed(1)}× OPTICAL`;

    const onMove = (e) => {
      const shell = document.getElementById('stage-shell');
      const sRect = shell.getBoundingClientRect();
      const tRect = targetContainer.getBoundingClientRect();
      const inside = e.clientX >= tRect.left && e.clientX <= tRect.right && e.clientY >= tRect.top && e.clientY <= tRect.bottom;
      if (!inside) {
        lensEl.style.opacity = '0';
        return;
      }

      const sx = ((e.clientX - sRect.left) / sRect.width) * 1920;
      const sy = ((e.clientY - sRect.top) / sRect.height) * 1080;
      lensEl.style.left = `${sx}px`;
      lensEl.style.top = `${sy}px`;
      lensEl.style.width = `${sz}px`;
      lensEl.style.height = `${sz}px`;
      lensEl.style.opacity = '1';
      lensEl.style.transform = 'translate(-50%, -50%) scale(1)';

      const iRect = imgEl.getBoundingClientRect();
      const relX = (e.clientX - iRect.left) / iRect.width;
      const relY = (e.clientY - iRect.top) / iRect.height;
      const scaleX = 1920 / sRect.width;
      const scaleY = 1080 / sRect.height;

      if (relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1) {
        const bgW = iRect.width * scaleX * zf;
        const bgH = iRect.height * scaleY * zf;
        const bgPosX = -(relX * bgW - sz / 2);
        const bgPosY = -(relY * bgH - sz / 2);
        magDiv.style.backgroundImage = `url("${imgEl.src}")`;
        magDiv.style.backgroundSize = `${bgW}px ${bgH}px`;
        magDiv.style.backgroundPosition = `${bgPosX}px ${bgPosY}px`;
      }
    };

    const onLeave = () => { lensEl.style.opacity = '0'; };
    targetContainer.addEventListener('mousemove', onMove);
    targetContainer.addEventListener('mouseleave', onLeave);

    imageLensCleanup = () => {
      targetContainer.removeEventListener('mousemove', onMove);
      targetContainer.removeEventListener('mouseleave', onLeave);
      isManual = false;
      cloneHost = null;
    };
    return true;
  }

  function showSimple(opts = {}) {
    focusScreenPoint(opts.x ?? 960, opts.y ?? 480, opts);
  }

  return {
    bindWorldSource,
    syncMirrorState,
    syncWithCamera,
    focusWorldPoint,
    focusScreenPoint,
    setMagnification,
    cycleMagnification,
    toggleManualWorld,
    toggleImageLens,
    showSimple,
    hide,
    isVisible: () => isVisible,
    isManualActive: () => isManual
  };
})();

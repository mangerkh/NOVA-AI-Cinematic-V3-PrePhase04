/* ==========================================================================
   NOVA AI V3 — Phase 03: NOVA Real Workflow Cinematic Engine (Scenes 09–13)
   Reconstructed from Verified n8n JSONs · Real Path & Branch Packet Animation
   Node Exploration (Input / Processing / Output) · Node Exploded View · Evidence
   ========================================================================== */

window.NovaWorkflowEngine = (function () {
  let currentWf = null;
  let currentBranch = null;
  let currentMode = 'guided'; // 'guided' | 'free' | 'evidence'
  let stepIndex = -1;
  let playTimer = null;
  let isPaused = false;
  let currentRoot = null;
  let selectedNode = null;
  let edgeElements = [];
  let evZoom = 1;
  let evPan = { x: 0, y: 0 };
  let evDragging = false;
  let evDragStart = { x: 0, y: 0 };
  let evLensActive = false;

  function stopAuto() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    isPaused = false;
  }

  function buildBezierPath(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.abs(dy) < 28) {
      const c = dx * 0.45;
      return `M ${a.x} ${a.y} C ${a.x + c} ${a.y}, ${b.x - c} ${b.y}, ${b.x} ${b.y}`;
    }
    const cx = Math.abs(dx) * 0.55;
    return `M ${a.x} ${a.y} C ${a.x + Math.sign(dx || 1) * cx} ${a.y}, ${b.x - Math.sign(dx || 1) * cx} ${b.y}, ${b.x} ${b.y}`;
  }

  function renderWorkflowScene(container, wfKey, extraHtml = '') {
    stopAuto();
    const wf = window.NOVA_WORKFLOWS[wfKey];
    if (!wf) return;
    currentWf = wf;
    currentRoot = container;
    currentBranch = (wf.branches && wf.branches[0]) || { id: 'default', label: 'المسار القياسي', desc: '', steps: wf.nodes.filter(n => n.status !== 'disabled').map(n => n.id) };
    currentMode = 'guided';
    stepIndex = -1;
    selectedNode = null;
    edgeElements = [];
    evZoom = 1;
    evPan = { x: 0, y: 0 };
    evLensActive = false;

    container.innerHTML = `
      <div class="wf-p3-stage" id="wf-p3-stage">
        <header class="wf-p3-header">
          <div>
            <div class="p2-kicker" style="margin-bottom:4px;">${wf.name}</div>
            <h2 class="p2-title" style="font-size:40px;">${wf.arTitle}</h2>
          </div>

          <div class="wf-p3-header-left">
            <div class="p2-segmented lg-slide-track" id="wf-explore-modes">
              <button type="button" class="p2-seg-btn is-active" data-wf-mode="guided">التنفيذ الموجه</button>
              <button type="button" class="p2-seg-btn" data-wf-mode="free">استكشاف العقد</button>
              <button type="button" class="p2-seg-btn" data-wf-mode="evidence">الأدلة الموثقة</button>
            </div>

            <button type="button" class="wf-ctl-btn primary-btn lg-btn" id="wf-show-real-btn">عرض المسار الحقيقي في n8n</button>
            <button type="button" class="wf-ctl-btn lg-btn" id="wf-back-arch-btn">العودة إلى البنية المعمارية</button>
          </div>
        </header>

        <div class="wf-p3-body">
          <div class="wf-p3-canvas-shell">
            <div class="wf-p3-grid-bg"></div>

            <!-- Branch Selector + Contextual Vignette Bar -->
            <div class="wf-p3-canvas-topbar">
              <div class="wf-branch-bar" id="wf-branch-bar">
                <span style="font-size:12px;font-weight:800;color:var(--cyan);">فرع التنفيذ:</span>
                ${(wf.branches || []).map((b, i) => `
                  <button type="button" class="wf-branch-pill lg-btn ${i === 0 ? 'is-active' : ''}" data-branch-id="${b.id}">${b.label}</button>
                `).join('')}
              </div>

              <div class="wf-vignette-strip">
                <span class="badge-chip sim" style="font-size:11px;">إعادة بناء تفاعلية للمسار</span>
                <span>${wf.vignette}</span>
              </div>
            </div>

            <!-- Interactive SVG + HTML Graph Viewport (Zoom & Pan Supported) -->
            <div class="wf-p3-viewport" id="wf-viewport">
              <div class="wf-p3-rig" id="wf-rig">
                <svg class="wf-svg" viewBox="0 0 1600 780" id="wf-svg-wires">
                  <defs>
                    <marker id="wf-arrow" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
                      <path d="M0 0 L8 3.5 L0 7 Z" fill="#65e7ff"></path>
                    </marker>
                    <marker id="wf-arrow-violet" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
                      <path d="M0 0 L8 3.5 L0 7 Z" fill="#a58cff"></path>
                    </marker>
                    <marker id="wf-arrow-dim" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
                      <path d="M0 0 L8 3.5 L0 7 Z" fill="#64748b"></path>
                    </marker>
                  </defs>
                </svg>
                <div id="wf-nodes-layer"></div>
                <div class="wf-p3-packet" id="wf-packet"></div>
              </div>

              <!-- Conceptual Email Output Toast (Scene 11 Only) -->
              <div class="wf-email-toast" id="wf-email-toast">
                <span style="font-size:24px;">✉️</span>
                <div>
                  <div style="font-size:13px;font-weight:800;color:#fde68a;">محاكاة توضيحية لمسار التذكير (دون إرسال فعلي)</div>
                  <div id="wf-email-toast-text" style="font-size:12px;color:#e2effb;"></div>
                </div>
              </div>
            </div>

            <!-- Workflow Presenter Controls Toolbar -->
            <div class="wf-p3-controls">
              <div class="wf-p3-ctl-group">
                <button type="button" class="wf-ctl-btn primary-btn" id="wf-play-btn">▶ تشغيل المحاكاة</button>
                <button type="button" class="wf-ctl-btn" id="wf-pause-btn">⏸ إيقاف مؤقت</button>
                <button type="button" class="wf-ctl-btn" id="wf-replay-btn">↻ إعادة التنفيذ</button>
                <button type="button" class="wf-ctl-btn" id="wf-prev-step">العقدة السابقة</button>
                <button type="button" class="wf-ctl-btn" id="wf-next-step">العقدة التالية ←</button>
                <button type="button" class="wf-ctl-btn" id="wf-explode-node-btn" disabled>✦ استكشاف العقدة</button>
                <button type="button" class="wf-ctl-btn" id="wf-overview-btn">⌖ عرض المسار كاملاً</button>
              </div>
              <div class="wf-p3-ctl-group">
                <span class="badge-chip" id="wf-step-counter">نظرة عامة · ${currentBranch.steps.length} خطوات</span>
                <button type="button" class="wf-ctl-btn" id="wf-to-all-btn">المسارات الخمسة</button>
              </div>
            </div>

            <!-- Documented Evidence Inline Overlay (Real n8n Screenshot + Zoom/Pan/Lens) -->
            <div class="wf-evidence-overlay" id="wf-evidence-overlay">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span class="badge-chip real">المسار الفعلي الموثق</span>
                  <strong style="font-size:16px;color:#fff;">${wf.figureRef}</strong>
                  <span class="badge-chip warn" style="font-size:11px;">بيانات حساسة محجوبة في العرض</span>
                </div>
                <div style="display:flex;gap:8px;align-items:center;">
                  <button type="button" class="wf-ctl-btn" id="ev-lens-btn" data-persistent="true">🔍 عدسة بصرية</button>
                  <button type="button" class="wf-ctl-btn" id="ev-zoom-out">－</button>
                  <button type="button" class="wf-ctl-btn" id="ev-zoom-reset">100%</button>
                  <button type="button" class="wf-ctl-btn" id="ev-zoom-in">＋</button>
                  <button type="button" class="wf-ctl-btn" id="ev-full-btn">⛶ ملء الشاشة</button>
                  <button type="button" class="wf-ctl-btn primary-btn" id="ev-back-btn">العودة للمسار التفاعلي</button>
                </div>
              </div>
              <div class="wf-evidence-stage" id="wf-evidence-stage">
                <img id="wf-evidence-img" src="${wf.screenshot}" alt="${wf.figureRef}">
              </div>
            </div>

            <!-- Node Exploded View Conceptual Layers Overlay -->
            <div class="wf-node-explode-overlay" id="wf-node-explode-overlay">
              <div style="display:flex;justify-content:space-between;align-items:center;width:100%;max-width:1120px;">
                <div>
                  <span class="badge-chip sim">استكشاف مفاهيمي لبنية العقدة (Exploded View)</span>
                  <h3 id="wf-exp-title" style="margin:6px 0 0;font-size:28px;color:#fff;"></h3>
                </div>
                <button type="button" class="wf-ctl-btn primary-btn" id="wf-exp-close">إعادة التجميع والعودة للمسار</button>
              </div>
              <div class="wf-explode-layers" id="wf-explode-layers"></div>
              <div style="font-size:13px;color:var(--text-secondary);">عرض توضيحي للطبقات الوظيفية الثلاث (المدخلات ← المعالجة ← المخرجات) دون الادعاء بكشف التنفيذ الداخلي المغلق للخدمات السحابية.</div>
            </div>
          </div>

          <!-- Compact Three-Part Inspector Panel -->
          <aside class="wf-p3-inspector" id="wf-inspector">
            ${buildOverviewInspector(wf, currentBranch)}
            ${extraHtml}
          </aside>
        </div>
      </div>
    `;

    const svgEl = container.querySelector('#wf-svg-wires');
    const nodesLayer = container.querySelector('#wf-nodes-layer');
    const nodeMap = Object.fromEntries(wf.nodes.map(n => [n.id, n]));

    wf.edges.forEach(edge => {
      const a = nodeMap[edge.from];
      const b = nodeMap[edge.to];
      if (!a || !b) return;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', buildBezierPath(a, b));
      let cls = 'wf-p3-wire';
      if (edge.disabled) cls += ' disabled-wire';
      else if (edge.kind === 'component') cls += ' component';
      path.setAttribute('class', cls);
      path.setAttribute('marker-end', edge.disabled ? 'url(#wf-arrow-dim)' : edge.kind === 'component' ? 'url(#wf-arrow-violet)' : 'url(#wf-arrow)');
      path.dataset.from = edge.from;
      path.dataset.to = edge.to;
      svgEl.appendChild(path);
      edgeElements.push(path);

      if (edge.portLabel) {
        const mid = path.getPointAtLength(path.getTotalLength() * 0.5);
        const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        txt.setAttribute('x', mid.x.toFixed(1));
        txt.setAttribute('y', (mid.y - 8).toFixed(1));
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('class', 'wf-p3-port-tag');
        txt.textContent = edge.portLabel;
        svgEl.appendChild(txt);
      }
    });

    wf.nodes.forEach(n => {
      const el = document.createElement('button');
      el.type = 'button';
      const toneCls = n.tone ? `tone-${n.tone}` : '';
      const disCls = n.status === 'disabled' ? 'disabled-node' : '';
      el.className = `wf-p3-node ${toneCls} ${disCls}`;
      el.style.left = `${n.x}px`;
      el.style.top = `${n.y}px`;
      el.dataset.nodeId = n.id;
      el.dataset.x = n.x;
      el.dataset.y = n.y;
      el.dataset.label = n.name;
      el.innerHTML = `
        ${n.status === 'disabled' ? '<span class="wf-p3-node-badge">معطّل (JSON)</span>' : '<span class="wf-p3-node-badge done" style="display:none;">✓ منفّذ</span>'}
        <div class="wf-p3-node-ico">${n.ico}</div>
        <div class="wf-p3-node-name">${n.name}</div>
        <div class="wf-p3-node-ar">${n.ar}</div>
        <div class="wf-p3-node-type">${n.n8nType || ''}</div>
      `;
      el.addEventListener('click', () => {
        stopAuto();
        inspectNode(n);
      });
      nodesLayer.appendChild(el);
    });

    // Attach camera to 1600x780 rig + support manual wheel zoom & drag pan
    const viewport = container.querySelector('#wf-viewport');
    const rig = container.querySelector('#wf-rig');
    window.NovaCamera.attach(viewport, rig, { worldWidth: 1600, worldHeight: 780, isCinemaWorld: false, initialZoom: 1 });
    bindViewportPanZoom(viewport);

    // Wire mode switcher with Glow Slide
    const modeTrack = container.querySelector('#wf-explore-modes');
    const modeBtns = container.querySelectorAll('#wf-explore-modes [data-wf-mode]');
    setTimeout(() => {
      window.NovaLiquidGlass?.updateGlowSlide(modeTrack, container.querySelector('#wf-explore-modes .is-active'));
    }, 30);

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        setExploreMode(btn.dataset.wfMode);
      });
    });

    // Wire branch pills
    container.querySelectorAll('[data-branch-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectBranch(btn.dataset.branchId);
      });
    });

    // Wire toolbar controls
    container.querySelector('#wf-play-btn').addEventListener('click', startAuto);
    container.querySelector('#wf-pause-btn').addEventListener('click', togglePause);
    container.querySelector('#wf-replay-btn').addEventListener('click', () => {
      resetView();
      setTimeout(startAuto, 180);
    });
    container.querySelector('#wf-next-step').addEventListener('click', () => { stopAuto(); stepForward(); });
    container.querySelector('#wf-prev-step').addEventListener('click', () => { stopAuto(); stepBackward(); });
    container.querySelector('#wf-overview-btn').addEventListener('click', resetView);
    container.querySelector('#wf-explode-node-btn').addEventListener('click', () => {
      if (selectedNode) openNodeExplode(selectedNode);
    });
    container.querySelector('#wf-exp-close').addEventListener('click', closeNodeExplode);

    container.querySelector('#wf-show-real-btn').addEventListener('click', () => setExploreMode('evidence'));
    container.querySelector('#wf-to-all-btn').addEventListener('click', () => window.NovaPresentation.goTo(13));
    container.querySelector('#wf-back-arch-btn').addEventListener('click', () => {
      window._novaArchReturnToN8n = true;
      window.NovaPresentation.goTo(7);
    });

    bindEvidenceControls(container);
    window.NovaLiquidGlass?.attachAll(container);

    return {
      stepForward,
      stepBackward,
      resetView,
      startAuto,
      stopAuto,
      togglePause,
      selectBranch,
      hasNextStep: () => stepIndex < currentBranch.steps.length - 1
    };
  }

  function bindViewportPanZoom(viewport) {
    let dragging = false;
    let start = { x: 0, y: 0 };
    let cam = { x: 800, y: 390, zoom: 1 };

    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      cam = window.NovaCamera.getCurrent?.() || cam;
      const nextZoom = Math.max(0.75, Math.min(2.4, +(cam.zoom + (e.deltaY < 0 ? 0.16 : -0.16)).toFixed(2)));
      window.NovaCamera.moveTo(cam.x, cam.y, nextZoom, { duration: 0.25 });
    }, { passive: false });

    viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.wf-p3-node')) return;
      dragging = true;
      start = { x: e.clientX, y: e.clientY };
      cam = window.NovaCamera.getCurrent?.() || { x: 800, y: 390, zoom: 1 };
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging || !currentRoot || !document.body.contains(viewport)) return;
      const dx = (e.clientX - start.x) / (cam.zoom || 1);
      const dy = (e.clientY - start.y) / (cam.zoom || 1);
      window.NovaCamera.moveTo(
        Math.max(150, Math.min(1450, cam.x - dx)),
        Math.max(100, Math.min(680, cam.y - dy)),
        cam.zoom,
        { duration: 0 }
      );
    });

    window.addEventListener('pointerup', () => { dragging = false; });
  }

  function bindEvidenceControls(container) {
    const stage = container.querySelector('#wf-evidence-stage');
    const img = container.querySelector('#wf-evidence-img');
    const lensBtn = container.querySelector('#ev-lens-btn');

    const applyEv = () => {
      img.style.transform = `translate(${evPan.x}px, ${evPan.y}px) scale(${evZoom})`;
    };

    container.querySelector('#ev-zoom-in').addEventListener('click', () => {
      evZoom = Math.min(3.2, +(evZoom + 0.35).toFixed(2));
      applyEv();
    });
    container.querySelector('#ev-zoom-out').addEventListener('click', () => {
      evZoom = Math.max(0.75, +(evZoom - 0.35).toFixed(2));
      if (evZoom <= 1) evPan = { x: 0, y: 0 };
      applyEv();
    });
    container.querySelector('#ev-zoom-reset').addEventListener('click', () => {
      evZoom = 1;
      evPan = { x: 0, y: 0 };
      applyEv();
    });
    container.querySelector('#ev-full-btn').addEventListener('click', () => {
      window.NovaControls.openImageInspector(currentWf.screenshot, `${currentWf.name} — ${currentWf.figureRef}`);
    });
    container.querySelector('#ev-back-btn').addEventListener('click', () => setExploreMode('guided'));

    lensBtn.addEventListener('click', () => {
      evLensActive = !evLensActive;
      lensBtn.classList.toggle('is-active', evLensActive);
      window.NovaLens.toggleImageLens(evLensActive, stage, {
        imageEl: img,
        zoomFactor: 2.2,
        size: 260,
        label: 'عدسة فحص المخطط الحقيقي'
      });
    });

    stage.addEventListener('mousedown', (e) => {
      if (evZoom <= 1) return;
      evDragging = true;
      evDragStart = { x: e.clientX - evPan.x, y: e.clientY - evPan.y };
    });
    window.addEventListener('mousemove', (e) => {
      if (!evDragging) return;
      evPan = { x: e.clientX - evDragStart.x, y: e.clientY - evDragStart.y };
      applyEv();
    });
    window.addEventListener('mouseup', () => { evDragging = false; });
  }

  function setExploreMode(mode) {
    if (!currentRoot) return;
    currentMode = mode;
    const modeBtns = currentRoot.querySelectorAll('#wf-explore-modes [data-wf-mode]');
    modeBtns.forEach(b => b.classList.toggle('is-active', b.dataset.wfMode === mode));
    const track = currentRoot.querySelector('#wf-explore-modes');
    window.NovaLiquidGlass?.updateGlowSlide(track, currentRoot.querySelector('#wf-explore-modes .is-active'));

    const evOverlay = currentRoot.querySelector('#wf-evidence-overlay');
    if (mode === 'evidence') {
      stopAuto();
      evOverlay.classList.add('open');
    } else {
      evOverlay.classList.remove('open');
      if (evLensActive) {
        evLensActive = false;
        currentRoot.querySelector('#ev-lens-btn')?.classList.remove('is-active');
        window.NovaLens.toggleImageLens(false);
      }
    }

    if (mode === 'free') {
      stopAuto();
      window.NovaCamera.resetOverview({ duration: 0.7 });
    }
  }

  function selectBranch(branchId) {
    if (!currentWf || !currentRoot) return;
    const found = (currentWf.branches || []).find(b => b.id === branchId);
    if (!found) return;
    stopAuto();
    currentBranch = found;
    currentRoot.querySelectorAll('[data-branch-id]').forEach(b => b.classList.toggle('is-active', b.dataset.branchId === branchId));
    resetView();
  }

  function buildOverviewInspector(wf, branch) {
    return `
      <div style="display:flex;flex-direction:column;gap:11px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="badge-chip real">موثق بملف JSON والتقرير</span>
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--cyan);direction:ltr;">${wf.nodes.length} Nodes</span>
        </div>

        ${branch ? `
          <div style="padding:10px 12px;border-radius:12px;background:rgba(52,199,255,0.10);border:1px solid rgba(101,231,255,0.28);">
            <div style="font-size:12px;font-weight:800;color:var(--cyan-bright);">${branch.label}</div>
            <div style="font-size:13px;color:#cfe3f5;margin-top:3px;line-height:1.5;">${branch.desc}</div>
          </div>
        ` : ''}

        <div>
          <strong style="color:var(--cyan);font-size:13px;">الهدف التعليمي والتقني</strong>
          <p style="margin:4px 0 0;font-size:14px;line-height:1.6;color:var(--text-primary);">${wf.eduPurpose}</p>
          <p style="margin:4px 0 0;font-size:13px;line-height:1.6;color:var(--text-secondary);">${wf.techPurpose}</p>
        </div>

        <div>
          <strong style="color:var(--turquoise);font-size:13px;">الأدلة الموثقة</strong>
          <p style="margin:4px 0 0;font-size:13px;line-height:1.6;color:var(--text-secondary);">${wf.evidence}</p>
        </div>

        <div class="wf-ipo-block input">
          <div class="wf-ipo-label"><span style="color:#34c7ff;">INPUT — المدخلات</span><span style="font-size:11px;color:var(--text-muted);">مثال توضيحي منظف</span></div>
          <pre class="wf-ipo-pre">${wf.inputExample}</pre>
        </div>

        <div class="wf-ipo-block output">
          <div class="wf-ipo-label"><span style="color:#56e3ae;">OUTPUT — المخرجات</span><span style="font-size:11px;color:var(--text-muted);">مثال توضيحي</span></div>
          <pre class="wf-ipo-pre">${wf.outputExample}</pre>
        </div>

        <div class="badge-chip warn" style="border-radius:12px;padding:10px 12px;line-height:1.5;font-weight:600;white-space:normal;">
          ⚠ حدود وملاحظات: ${wf.limitations}
        </div>
      </div>
    `;
  }

  function animatePacketOnEdge(fromId, toId) {
    if (!currentRoot) return;
    const pkt = currentRoot.querySelector('#wf-packet');
    const edgeEl = edgeElements.find(el => el.dataset.from === fromId && el.dataset.to === toId);
    if (!pkt || !edgeEl || !window.gsap || document.body.classList.contains('reduced-effects')) return;

    const totalLen = edgeEl.getTotalLength();
    const proxy = { len: 0 };
    gsap.killTweensOf(pkt);
    gsap.killTweensOf(proxy);

    pkt.style.opacity = '1';
    gsap.to(proxy, {
      len: totalLen,
      duration: 0.72,
      ease: 'power2.inOut',
      onUpdate: () => {
        const pt = edgeEl.getPointAtLength(proxy.len);
        pkt.style.left = `${pt.x}px`;
        pkt.style.top = `${pt.y}px`;
      },
      onComplete: () => {
        gsap.to(pkt, { opacity: 0, duration: 0.2 });
      }
    });
  }

  function inspectNode(node, prevNodeId = null) {
    if (!currentRoot || !currentWf) return;
    selectedNode = node;

    const branchIdx = currentBranch.steps.indexOf(node.id);
    if (branchIdx >= 0) stepIndex = branchIdx;

    // Move camera smoothly toward node without applying optical lens over text
    window.NovaCamera.focusNode(node.id, {
      zoom: 1.56,
      showLens: false
    });
    window.NovaControls.playTick('focus');

    // Highlight incoming/outgoing edges & component edges (for AI Agent)
    const pulseComps = currentBranch.componentPulseOn?.[node.id] || [];
    currentRoot.querySelectorAll('.wf-p3-node').forEach(el => {
      const nid = el.dataset.nodeId;
      const isActive = nid === node.id;
      const isComp = pulseComps.includes(nid);
      el.classList.toggle('active', isActive);
      el.classList.toggle('processing', isActive && node.status !== 'disabled');
      el.classList.toggle('dim', !isActive && !isComp && el.dataset.nodeId !== prevNodeId);
      if (isActive && node.status === 'active') {
        const b = el.querySelector('.wf-p3-node-badge.done');
        if (b) b.style.display = 'inline-block';
      }
      setTimeout(() => el.classList.remove('processing'), 650);
    });

    edgeElements.forEach(path => {
      const match = (path.dataset.from === prevNodeId && path.dataset.to === node.id) ||
                    (path.dataset.to === node.id && pulseComps.includes(path.dataset.from)) ||
                    path.dataset.from === node.id ||
                    path.dataset.to === node.id;
      path.classList.toggle('active', match && !path.classList.contains('disabled-wire'));
      path.classList.toggle('dim', !match);
    });

    if (prevNodeId && prevNodeId !== node.id) {
      animatePacketOnEdge(prevNodeId, node.id);
    }

    // Scene 11 conceptual email toast when Gmail send node executes
    const toast = currentRoot.querySelector('#wf-email-toast');
    if (toast) {
      if (node.id === 'gmail_now' || node.id === 'gmail_later') {
        currentRoot.querySelector('#wf-email-toast-text').textContent = currentBranch.emitsEmail || 'إشعار تذكير تعليمي (محاكاة توضيحية فقط)';
        toast.classList.add('show');
      } else {
        toast.classList.remove('show');
      }
    }

    const expBtn = currentRoot.querySelector('#wf-explode-node-btn');
    if (expBtn) expBtn.disabled = node.status === 'disabled';

    const counter = currentRoot.querySelector('#wf-step-counter');
    if (counter) {
      counter.textContent = branchIdx >= 0
        ? `الخطوة ${branchIdx + 1} من ${currentBranch.steps.length}`
        : node.status === 'disabled' ? 'عقدة معطلة (غير منفذة)' : 'استكشاف عقدة حرة';
    }

    const insp = currentRoot.querySelector('#wf-inspector');
    if (insp) {
      const extraSlot = insp.querySelector('.wf-extra-slot');
      const extraMarkup = extraSlot ? extraSlot.outerHTML : '';
      const connectedNames = edgeElements
        .filter(e => e.dataset.from === node.id || e.dataset.to === node.id)
        .map(e => e.dataset.from === node.id ? `→ ${e.dataset.to}` : `← ${e.dataset.from}`);

      insp.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:11px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="badge-chip ${node.status === 'disabled' ? 'disabled' : node.status === 'component' ? 'sim' : 'real'}">
              ${node.status === 'disabled' ? 'عقدة معطلة في JSON' : node.status === 'component' ? 'منفذ مكوّن للوكيل' : 'عقدة فعالة في المسار'}
            </span>
            <button type="button" class="wf-ctl-btn" id="wf-back-summary" style="padding:5px 10px;font-size:12px;">ملخص المسار</button>
          </div>

          <div>
            <h3 style="margin:0;font-size:21px;color:var(--cyan-bright);direction:ltr;text-align:right;">${node.ico} ${node.name}</h3>
            <div style="font-size:17px;font-weight:800;color:#fff;margin-top:3px;">${node.ar}</div>
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted);direction:ltr;text-align:right;">${node.n8nType || ''}</div>
          </div>

          <p style="margin:0;font-size:15px;line-height:1.65;color:#dbeafe;">${node.desc}</p>

          <div class="wf-ipo-block input">
            <div class="wf-ipo-label"><span style="color:#34c7ff;">INPUT — المدخلات</span></div>
            <div style="font-size:13px;line-height:1.55;color:#d6ecff;">${node.inputData}</div>
          </div>

          <div class="wf-ipo-block process">
            <div class="wf-ipo-label"><span style="color:#c4b5fd;">PROCESSING — المعالجة</span></div>
            <div style="font-size:13px;line-height:1.55;color:#e9d5ff;">${node.processingData}</div>
          </div>

          <div class="wf-ipo-block output">
            <div class="wf-ipo-label"><span style="color:#56e3ae;">OUTPUT — المخرجات</span></div>
            <div style="font-size:13px;line-height:1.55;color:#d1fae5;">${node.outputData}</div>
          </div>

          ${node.status !== 'disabled' ? `
            <button type="button" class="wf-ctl-btn primary-btn" id="wf-insp-explode" style="justify-content:center;width:100%;">✦ استكشاف العقدة (تفكيك الطبقات الثلاث)</button>
          ` : ''}

          <div style="font-size:12px;color:var(--text-secondary);">
            <strong>الارتباطات المباشرة:</strong> <span style="font-family:var(--font-mono);direction:ltr;">${connectedNames.length} روابط</span>
          </div>
        </div>
        ${extraMarkup}
      `;
      insp.querySelector('#wf-back-summary')?.addEventListener('click', resetView);
      insp.querySelector('#wf-insp-explode')?.addEventListener('click', () => openNodeExplode(node));
    }
  }

  function openNodeExplode(node) {
    if (!currentRoot || !node || node.status === 'disabled') return;
    const overlay = currentRoot.querySelector('#wf-node-explode-overlay');
    const layersWrap = currentRoot.querySelector('#wf-explode-layers');
    currentRoot.querySelector('#wf-exp-title').textContent = `${node.name} — ${node.ar}`;
    layersWrap.innerHTML = `
      <div class="wf-explode-card" style="border-color:rgba(52,199,255,0.6);">
        <span class="badge-chip" style="align-self:flex-start;">طبقة 01 · INPUT</span>
        <strong style="font-size:20px;color:#fff;">المدخلات المستقبَلة</strong>
        <p style="margin:0;font-size:16px;line-height:1.7;color:#d6ecff;">${node.inputData}</p>
      </div>
      <div class="wf-explode-card" style="border-color:rgba(165,140,255,0.65);">
        <span class="badge-chip sim" style="align-self:flex-start;">طبقة 02 · PROCESSING</span>
        <strong style="font-size:20px;color:#fff;">الدور والمعالجة الوظيفية</strong>
        <p style="margin:0;font-size:16px;line-height:1.7;color:#ede9fe;">${node.processingData}</p>
      </div>
      <div class="wf-explode-card" style="border-color:rgba(86,227,174,0.65);">
        <span class="badge-chip real" style="align-self:flex-start;">طبقة 03 · OUTPUT</span>
        <strong style="font-size:20px;color:#fff;">المخرجات الممرَّرة</strong>
        <p style="margin:0;font-size:16px;line-height:1.7;color:#d1fae5;">${node.outputData}</p>
      </div>
    `;
    overlay.classList.add('open');
    if (window.gsap && !document.body.classList.contains('reduced-effects')) {
      gsap.fromTo(layersWrap.children,
        { y: 24, opacity: 0, scale: 0.92 },
        { y: 0, opacity: 1, scale: 1, stagger: 0.1, duration: 0.45, ease: 'power3.out' }
      );
    }
  }

  function closeNodeExplode() {
    currentRoot?.querySelector('#wf-node-explode-overlay')?.classList.remove('open');
  }

  function stepForward() {
    if (!currentBranch || !currentWf) return false;
    const prevId = stepIndex >= 0 ? currentBranch.steps[stepIndex] : null;
    if (stepIndex < currentBranch.steps.length - 1) {
      stepIndex += 1;
      const targetNode = currentWf.nodes.find(n => n.id === currentBranch.steps[stepIndex]);
      if (targetNode) inspectNode(targetNode, prevId);
      return true;
    }
    return false;
  }

  function stepBackward() {
    if (!currentBranch || !currentWf) return false;
    if (stepIndex > 0) {
      stepIndex -= 1;
      const prevId = stepIndex > 0 ? currentBranch.steps[stepIndex - 1] : null;
      const targetNode = currentWf.nodes.find(n => n.id === currentBranch.steps[stepIndex]);
      if (targetNode) inspectNode(targetNode, prevId);
      return true;
    } else {
      resetView();
      return false;
    }
  }

  function resetView() {
    stopAuto();
    stepIndex = -1;
    selectedNode = null;
    window.NovaCamera.resetOverview();
    if (!currentRoot || !currentWf) return;

    currentRoot.querySelector('#wf-email-toast')?.classList.remove('show');
    const expBtn = currentRoot.querySelector('#wf-explode-node-btn');
    if (expBtn) expBtn.disabled = true;

    currentRoot.querySelectorAll('.wf-p3-node').forEach(el => {
      el.classList.remove('active', 'dim', 'processing');
      const b = el.querySelector('.wf-p3-node-badge.done');
      if (b) b.style.display = 'none';
    });
    edgeElements.forEach(p => p.classList.remove('active', 'dim'));

    const counter = currentRoot.querySelector('#wf-step-counter');
    if (counter) counter.textContent = `نظرة عامة · ${currentBranch.steps.length} خطوات`;

    const insp = currentRoot.querySelector('#wf-inspector');
    if (insp) {
      const extraSlot = insp.querySelector('.wf-extra-slot');
      const extraMarkup = extraSlot ? extraSlot.outerHTML : '';
      insp.innerHTML = buildOverviewInspector(currentWf, currentBranch) + extraMarkup;
      if (currentWf.id === 'mobileAgent') {
        window.NovaSimulations?.bindContextSimulator(currentRoot);
      }
    }
  }

  function startAuto() {
    stopAuto();
    isPaused = false;
    const pauseBtn = currentRoot?.querySelector('#wf-pause-btn');
    if (pauseBtn) pauseBtn.textContent = '⏸ إيقاف مؤقت';

    if (stepIndex >= currentBranch.steps.length - 1) stepIndex = -1;
    stepForward();
    playTimer = setInterval(() => {
      if (isPaused) return;
      const moved = stepForward();
      if (!moved) stopAuto();
    }, 2400);
  }

  function togglePause() {
    isPaused = !isPaused;
    const btn = currentRoot?.querySelector('#wf-pause-btn');
    if (btn) btn.textContent = isPaused ? '▶ استئناف' : '⏸ إيقاف مؤقت';
  }

  return {
    renderWorkflowScene,
    stopAuto,
    stepForward,
    stepBackward,
    resetView,
    startAuto,
    togglePause,
    selectBranch,
    setExploreMode
  };
})();

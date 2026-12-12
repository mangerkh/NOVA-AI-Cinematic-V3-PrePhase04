/* ==========================================================================
   NOVA AI V3 — Phase 03: Interactive Simulation Engine
   Covers: Context Comparison Sync (S13), Integrated 5-Workflow Experience (S14),
   Student UI Simulator (S15), and Practical Q&A Demo (S16)
   ========================================================================== */

window.NovaSimulations = (function () {
  let ecoTimer = null;
  let ecoPaused = false;
  let ecoJourneyKey = 'question';
  let ecoStepIdx = -1;

  function stopAll() {
    if (ecoTimer) {
      clearInterval(ecoTimer);
      ecoTimer = null;
    }
    ecoPaused = false;
  }

  /* ------------------------------------------------------------------------
     Scene 13 Context Comparison Widget (Synced with Workflow Branches)
     ------------------------------------------------------------------------ */
  function buildContextSimulatorMarkup() {
    return `
      <div class="wf-extra-slot wf-ipo-block process" style="margin-top:4px;">
        <div class="wf-ipo-label">
          <strong style="color:#d6c8ff;font-size:14px;">مقارنة تكيّف السياق</strong>
          <span class="badge-chip sim" style="font-size:11px;">محاكاة توضيحية</span>
        </div>
        <div style="display:flex;gap:6px;margin:4px 0 6px;">
          <button type="button" class="wf-ctl-btn sim-ctx-btn" data-ctx="a" style="flex:1;font-size:12px;justify-content:center;">وقت محدود واتصال ضعيف</button>
          <button type="button" class="wf-ctl-btn sim-ctx-btn is-active" data-ctx="b" style="flex:1;font-size:12px;justify-content:center;">وقت أطول واتصال جيد</button>
        </div>
        <div id="ctx-sim-output" style="font-size:13px;line-height:1.6;color:var(--text-secondary);background:rgba(5,11,22,0.75);padding:9px 11px;border-radius:10px;border:1px solid rgba(101,231,255,0.2);"></div>
      </div>
    `;
  }

  function bindContextSimulator(container) {
    const out = container.querySelector('#ctx-sim-output');
    const btns = container.querySelectorAll('.sim-ctx-btn');
    if (!out || !btns.length) return;

    const presets = {
      a: `<strong style="color:var(--amber);">المدخلات (محاكاة):</strong> 3 دقائق · الحافلة · اتصال ضعيف (weak)<br>
          <strong style="color:var(--cyan);">فرع المسار:</strong> Edit Fields1 ← <code>low_bandwidth / text_only</code><br>
          <strong style="color:var(--turquoise);">الاستجابة:</strong> ملخص مركز في 3 نقاط نصية قصيرة بدون وسائط ثقيلة، مع سؤال تحقق سريع.`,
      b: `<strong style="color:var(--turquoise);">المدخلات (ID#65):</strong> 15 دقيقة · المنزل · اتصال جيد (good)<br>
          <strong style="color:var(--cyan);">فرع المسار:</strong> Edit Fields2 ← <code>standard / text_optional</code><br>
          <strong style="color:var(--turquoise);">الاستجابة:</strong> شرح متدرج ومفصل مع مثال تطبيقي وسؤال تقويمي وأسماء المحاضرات المرجعية.`
    };

    const setMode = (k, syncBranch = false) => {
      btns.forEach(b => b.classList.toggle('is-active', b.dataset.ctx === k));
      out.innerHTML = presets[k];
      if (syncBranch && window.NovaWorkflowEngine?.selectBranch) {
        window.NovaWorkflowEngine.selectBranch(k === 'a' ? 'weak_conn' : 'good_conn');
      }
    };

    btns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.ctx, true)));
    setMode('b', false);
  }

  /* ------------------------------------------------------------------------
     Scene 14 — Integrated 5-Workflow Cinematic Experience
     ------------------------------------------------------------------------ */
  function renderIntegratedEcosystem(container) {
    stopAll();
    const nodes = [
      { id: 'eco_drive', x: 195, y: 155, ico: '△', name: 'Google Drive', ar: 'ملفات المحاضرات PDF', tone: 'turquoise', n8nType: 'مصدر المعرفة' },
      { id: 'eco_sync', x: 590, y: 155, ico: '↻', name: '1. Lecture Sync', ar: 'تحليل ومزامنة المحاضرات', tone: 'turquoise', n8nType: 'ID#49 · 1.088s', wfScene: 8 },
      { id: 'eco_db', x: 1030, y: 155, ico: '▤', name: 'nova_lectures + Search Tool', ar: 'جدول المعرفة وأداة البحث', tone: 'turquoise', n8nType: '4. Lecture Search · ID#140', wfScene: 11 },
      { id: 'eco_student', x: 195, y: 410, ico: '📱', name: 'Student Mobile UI', ar: 'واجهة الطالب (127.0.0.1:8080)', tone: '', n8nType: 'HTML / CSS / JS + Python' },
      { id: 'eco_mobile', x: 590, y: 365, ico: '✦', name: '5. Mobile Learning Agent', ar: 'وكيل التعلم الواعي بالسياق', tone: '', n8nType: 'ID#65 · 4.928s', wfScene: 12 },
      { id: 'eco_agent', x: 590, y: 525, ico: '🤖', name: '2. Agent Development', ar: 'الوكيل + الذاكرة + البحث', tone: 'violet', n8nType: 'ID#110 · 7.368s', wfScene: 9 },
      { id: 'eco_gemini', x: 1030, y: 410, ico: '✧', name: 'Google Gemini', ar: 'توليد الإجابة التعليمية', tone: 'violet', n8nType: 'gemini-3.5-flash-lite' },
      { id: 'eco_rem', x: 590, y: 675, ico: '⏳', name: '3. Smart Reminders', ar: 'شروط التوقيت والانتظار', tone: 'amber', n8nType: 'ID#129 · 164ms', wfScene: 10 },
      { id: 'eco_gmail', x: 1030, y: 675, ico: '✉', name: 'Gmail Service', ar: 'إرسال التذكير (توضيحي)', tone: 'violet', n8nType: 'محاكاة توضيحية' }
    ];

    const edges = [
      { from: 'eco_drive', to: 'eco_sync', group: 'lecture' },
      { from: 'eco_sync', to: 'eco_db', group: 'lecture' },
      { from: 'eco_student', to: 'eco_mobile', group: 'question' },
      { from: 'eco_mobile', to: 'eco_db', group: 'question' },
      { from: 'eco_db', to: 'eco_gemini', group: 'question' },
      { from: 'eco_mobile', to: 'eco_gemini', group: 'question' },
      { from: 'eco_agent', to: 'eco_db', group: 'question', kind: 'component' },
      { from: 'eco_gemini', to: 'eco_student', group: 'question' },
      { from: 'eco_student', to: 'eco_rem', group: 'reminder' },
      { from: 'eco_rem', to: 'eco_gmail', group: 'reminder' }
    ];

    container.innerHTML = `
      <div class="wf-p3-stage">
        <header class="wf-p3-header">
          <div>
            <div class="p2-kicker" style="margin-bottom:4px;">SCENE 14 · INTEGRATED WORKFLOW EXPERIENCE</div>
            <h2 class="p2-title" style="font-size:40px;">كيف تتكامل مسارات NOVA AI؟</h2>
          </div>

          <div class="wf-p3-header-left">
            <div class="p2-segmented lg-slide-track" id="eco-journey-tabs">
              <button type="button" class="p2-seg-btn eco-mode-btn" data-j="lecture">1. رحلة المحاضرة</button>
              <button type="button" class="p2-seg-btn eco-mode-btn is-active" data-j="question">2. رحلة سؤال الطالب</button>
              <button type="button" class="p2-seg-btn eco-mode-btn" data-j="reminder">3. رحلة التذكير التعليمي</button>
            </div>
            <button type="button" class="wf-ctl-btn lg-btn" id="eco-back-arch">العودة إلى البنية المعمارية</button>
          </div>
        </header>

        <div class="wf-p3-body">
          <div class="wf-p3-canvas-shell">
            <div class="wf-p3-grid-bg"></div>
            <div class="wf-p3-canvas-topbar">
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="badge-chip real">أدوار وظيفية مستقلة غير تسلسلية</span>
                <span style="font-size:13px;color:#cfe3f5;">انقر على أي مسار من المسارات الخمسة للدخول إلى تفاصيله التفاعلية</span>
              </div>
              <span class="badge-chip" id="eco-status-pill">جاهز للمحاكاة</span>
            </div>

            <div class="wf-p3-viewport" id="eco-viewport">
              <div class="wf-p3-rig" id="eco-rig">
                <svg class="wf-svg" viewBox="0 0 1600 780" id="eco-svg">
                  <defs>
                    <marker id="eco-arr" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
                      <path d="M0 0 L8 3.5 L0 7 Z" fill="#65e7ff"></path>
                    </marker>
                  </defs>
                </svg>
                <div id="eco-nodes"></div>
                <div class="wf-p3-packet" id="eco-packet"></div>
              </div>
            </div>

            <div class="wf-p3-controls">
              <div class="wf-p3-ctl-group">
                <button type="button" class="wf-ctl-btn primary-btn" id="eco-start">▶ بدء</button>
                <button type="button" class="wf-ctl-btn" id="eco-pause">⏸ إيقاف مؤقت</button>
                <button type="button" class="wf-ctl-btn" id="eco-replay">↻ إعادة</button>
                <button type="button" class="wf-ctl-btn" id="eco-step">خطوة بخطوة ←</button>
                <button type="button" class="wf-ctl-btn" id="eco-overview">⌖ عودة للمخطط الكلي</button>
              </div>
              <div class="wf-p3-ctl-group">
                <span style="font-size:12px;color:var(--text-secondary);">انتقال سريع:</span>
                <button type="button" class="wf-ctl-btn" data-jump="8">01 المزامنة</button>
                <button type="button" class="wf-ctl-btn" data-jump="9">02 الوكيل</button>
                <button type="button" class="wf-ctl-btn" data-jump="10">03 التذكيرات</button>
                <button type="button" class="wf-ctl-btn" data-jump="11">04 البحث</button>
                <button type="button" class="wf-ctl-btn" data-jump="12">05 وكيل الهاتف</button>
              </div>
            </div>
          </div>

          <aside class="wf-p3-inspector">
            <span class="badge-chip real" style="align-self:flex-start;">تكامل المنظومة</span>
            <h3 id="eco-j-title" style="margin:2px 0;font-size:21px;color:var(--cyan-bright);"></h3>
            <p id="eco-j-desc" style="margin:0;font-size:15px;line-height:1.65;color:var(--text-secondary);"></p>
            <div id="eco-step-box" class="wf-ipo-block process" style="margin-top:4px;">
              <div class="wf-ipo-label"><span style="color:var(--turquoise);">الخطوة النشطة</span></div>
              <p id="eco-step-text" style="margin:4px 0 0;font-size:14px;line-height:1.6;color:var(--text-primary);">اختر رحلة واضغط «بدء» أو «خطوة بخطوة» لمتابعة حزمة البيانات.</p>
            </div>
            <div class="badge-chip warn" style="border-radius:12px;padding:10px 12px;line-height:1.55;font-weight:600;white-space:normal;margin-top:auto;">
              ملاحظة منهجية: لا تعمل المسارات الخمسة كسلسلة إجبارية لكل طلب؛ فالمزامنة تحضّر المعرفة مسبقاً، والتذكير مسار مساند مستقل.
            </div>
          </aside>
        </div>
      </div>
    `;

    const svg = container.querySelector('#eco-svg');
    const nodesEl = container.querySelector('#eco-nodes');
    const nMap = Object.fromEntries(nodes.map(n => [n.id, n]));
    const ecoEdgeEls = [];

    edges.forEach(e => {
      const a = nMap[e.from], b = nMap[e.to];
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const cx = (a.x + b.x) / 2;
      const d = e.from === 'eco_gemini' && e.to === 'eco_student'
        ? `M ${a.x} ${a.y} C 820 270, 410 270, ${b.x} ${b.y}`
        : `M ${a.x} ${a.y} Q ${cx} ${a.y}, ${b.x} ${b.y}`;
      p.setAttribute('d', d);
      p.setAttribute('class', `wf-p3-wire ${e.kind === 'component' ? 'component' : ''}`);
      p.setAttribute('marker-end', 'url(#eco-arr)');
      p.dataset.group = e.group;
      p.dataset.from = e.from;
      p.dataset.to = e.to;
      svg.appendChild(p);
      ecoEdgeEls.push(p);
    });

    nodes.forEach(n => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `wf-p3-node ${n.tone ? 'tone-' + n.tone : ''}`;
      btn.style.left = `${n.x}px`;
      btn.style.top = `${n.y}px`;
      btn.dataset.nodeId = n.id;
      btn.dataset.x = n.x;
      btn.dataset.y = n.y;
      btn.dataset.label = n.name;
      btn.innerHTML = `
        <div class="wf-p3-node-ico">${n.ico}</div>
        <div class="wf-p3-node-name">${n.name}</div>
        <div class="wf-p3-node-ar">${n.ar}</div>
        <div class="wf-p3-node-type">${n.n8nType}</div>
      `;
      if (n.wfScene !== undefined) {
        btn.title = 'انقر للانتقال إلى هذا المسار التفاعلي';
        btn.addEventListener('click', () => window.NovaPresentation.goTo(n.wfScene));
      }
      nodesEl.appendChild(btn);
    });

    const viewport = container.querySelector('#eco-viewport');
    const rig = container.querySelector('#eco-rig');
    window.NovaCamera.attach(viewport, rig, { worldWidth: 1600, worldHeight: 780, isCinemaWorld: false });

    const journeyTrack = container.querySelector('#eco-journey-tabs');
    setTimeout(() => {
      window.NovaLiquidGlass?.updateGlowSlide(journeyTrack, container.querySelector('#eco-journey-tabs .is-active'));
    }, 30);

    const selectJourney = (key) => {
      stopAll();
      ecoJourneyKey = key;
      ecoStepIdx = -1;
      container.querySelectorAll('.eco-mode-btn').forEach(b => b.classList.toggle('is-active', b.dataset.j === key));
      window.NovaLiquidGlass?.updateGlowSlide(journeyTrack, container.querySelector('#eco-journey-tabs .is-active'));

      const j = window.NOVA_ECOSYSTEM_JOURNEYS[key];
      container.querySelector('#eco-j-title').textContent = j.label;
      container.querySelector('#eco-j-desc').textContent = j.desc;
      container.querySelector('#eco-step-text').textContent = 'اضغط «بدء» لمتابعة حركة البيانات بالكاميرا.';
      container.querySelector('#eco-status-pill').textContent = 'جاهز';
      window.NovaCamera.resetOverview();

      const stepNodes = new Set(j.steps.map(s => s.node));
      nodesEl.querySelectorAll('.wf-p3-node').forEach(el => {
        el.classList.toggle('dim', !stepNodes.has(el.dataset.nodeId));
        el.classList.remove('active');
      });
      ecoEdgeEls.forEach(w => {
        const match = w.dataset.group === key;
        w.classList.toggle('active', match);
        w.classList.toggle('dim', !match);
      });
    };

    const runStep = () => {
      const j = window.NOVA_ECOSYSTEM_JOURNEYS[ecoJourneyKey];
      if (!j) return false;
      const prev = ecoStepIdx >= 0 ? j.steps[ecoStepIdx] : null;
      if (ecoStepIdx >= j.steps.length - 1) return false;
      ecoStepIdx += 1;
      const cur = j.steps[ecoStepIdx];
      const nObj = nMap[cur.node];

      window.NovaCamera.focusNode(cur.node, { zoom: 1.44, showLens: false });
      window.NovaControls.playTick('focus');

      if (prev && nMap[prev.node] && window.gsap && !document.body.classList.contains('reduced-effects')) {
        const pkt = container.querySelector('#eco-packet');
        const matchingEdge = ecoEdgeEls.find(e => e.dataset.from === prev.node && e.dataset.to === cur.node);
        if (matchingEdge) {
          const len = matchingEdge.getTotalLength();
          const proxy = { l: 0 };
          pkt.style.opacity = '1';
          gsap.to(proxy, {
            l: len,
            duration: 0.75,
            ease: 'power2.inOut',
            onUpdate: () => {
              const pt = matchingEdge.getPointAtLength(proxy.l);
              pkt.style.left = `${pt.x}px`;
              pkt.style.top = `${pt.y}px`;
            },
            onComplete: () => gsap.to(pkt, { opacity: 0, duration: 0.2 })
          });
        } else {
          gsap.fromTo(pkt,
            { left: nMap[prev.node].x, top: nMap[prev.node].y, opacity: 1, scale: 1 },
            { left: nObj.x, top: nObj.y, opacity: 0.1, scale: 1.35, duration: 0.85, ease: 'power2.out' }
          );
        }
      }

      container.querySelector('#eco-status-pill').textContent = `خطوة ${ecoStepIdx + 1} / ${j.steps.length}`;
      container.querySelector('#eco-step-text').innerHTML = `<strong style="color:var(--cyan-bright);">${cur.title}:</strong> ${cur.detail}`;
      return true;
    };

    container.querySelectorAll('.eco-mode-btn').forEach(b => b.addEventListener('click', () => selectJourney(b.dataset.j)));
    container.querySelector('#eco-step').addEventListener('click', () => { stopAll(); if (!runStep()) selectJourney(ecoJourneyKey); });
    container.querySelector('#eco-overview').addEventListener('click', () => selectJourney(ecoJourneyKey));
    container.querySelector('#eco-replay').addEventListener('click', () => { selectJourney(ecoJourneyKey); container.querySelector('#eco-start').click(); });
    container.querySelector('#eco-pause').addEventListener('click', () => {
      ecoPaused = !ecoPaused;
      container.querySelector('#eco-pause').textContent = ecoPaused ? '▶ استئناف' : '⏸ إيقاف مؤقت';
    });
    container.querySelector('#eco-start').addEventListener('click', () => {
      stopAll();
      ecoStepIdx = -1;
      runStep();
      ecoTimer = setInterval(() => {
        if (ecoPaused) return;
        if (!runStep()) stopAll();
      }, 2400);
    });
    container.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => window.NovaPresentation.goTo(parseInt(btn.dataset.jump, 10)));
    });
    container.querySelector('#eco-back-arch').addEventListener('click', () => {
      window._novaArchReturnToN8n = true;
      window.NovaPresentation.goTo(7);
    });

    window.NovaLiquidGlass?.attachAll(container);
    selectJourney('question');
  }

  return {
    stopAll,
    buildContextSimulatorMarkup,
    bindContextSimulator,
    renderIntegratedEcosystem
  };
})();

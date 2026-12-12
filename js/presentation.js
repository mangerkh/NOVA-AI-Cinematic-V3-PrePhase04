/* ==========================================================================
   NOVA AI V3 — Master Presentation Orchestrator
   Persistent Cinema World for Scenes 01–03 & Bridge; Preserved Scenes 04–20
   ========================================================================== */

window.NovaPresentation = (function () {
  let currentIndex = 0;
  let cleanupFns = [];

  function clearSceneCleanups() {
    window.NovaWorkflowEngine.stopAuto();
    window.NovaSimulations.stopAll();
    window.NovaLens.toggleImageLens(false);
    window.NovaLens.toggleManualWorld(false);
    window.NovaLens.hide();
    cleanupFns.forEach(fn => { try { fn(); } catch (_) {} });
    cleanupFns = [];
  }

  function scaleStageToViewport() {
    const shell = document.getElementById('stage-shell');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / 1920, vh / 1080);
    shell.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(5)})`;
  }

  function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dots = Array.from({ length: 34 }, () => ({
      x: Math.random() * 1920,
      y: Math.random() * 1080,
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      a: Math.random() * 0.35 + 0.12
    }));

    function draw() {
      if (!document.body.classList.contains('reduced-effects')) {
        ctx.clearRect(0, 0, 1920, 1080);
        for (const d of dots) {
          d.x = (d.x + d.vx + 1920) % 1920;
          d.y = (d.y + d.vy + 1080) % 1080;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(101, 231, 255, ${d.a})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  function updateChrome() {
    const s = window.NOVA_SCENES[currentIndex];
    document.getElementById('hud-kicker').textContent = s.kicker;
    document.getElementById('hud-subtitle').textContent = s.subtitle;
    document.getElementById('scene-counter').textContent = `${String(s.num).padStart(2, '0')} / ${window.NOVA_SCENES.length}`;
    document.getElementById('progress-bar').style.width = `${((currentIndex + 1) / window.NOVA_SCENES.length) * 100}%`;

    const v3kicker = document.getElementById('v3-kicker');
    const v3title = document.getElementById('v3-scene-name');
    const v3counter = document.getElementById('v3-counter');
    if (v3kicker) v3kicker.textContent = s.kicker;
    if (v3title) v3title.textContent = s.title;
    if (v3counter) v3counter.textContent = `${String(s.num).padStart(2, '0')} / ${window.NOVA_SCENES.length}`;

    const v3prev = document.getElementById('v3-prev');
    const v3next = document.getElementById('v3-next');
    if (v3prev) v3prev.disabled = currentIndex === 0 && (!window.NovaCinemaWorld?.isMounted() || window.NovaCinemaWorld.getCurrentBeat()?.id === 's01_open');
    if (v3next) {
      const nextText = currentIndex === window.NOVA_SCENES.length - 1 ? 'إعادة العرض ↻' : 'التالي';
      const span = v3next.querySelector('.v3-btn-text');
      if (span) span.textContent = nextText;
      else v3next.textContent = nextText;
    }

    document.getElementById('btn-prev').disabled = currentIndex === 0;
    const nextBtn = document.getElementById('btn-next');
    nextBtn.textContent = currentIndex === window.NOVA_SCENES.length - 1 ? 'إعادة العرض ↻' : 'التالي ←';

    document.querySelectorAll('#scene-dots .scene-dot').forEach((d, idx) => {
      d.classList.toggle('on', idx === currentIndex);
    });

    window.NovaLiquidGlass?.syncProgress(currentIndex, window.NOVA_SCENES.length);
    window.NovaControls.refreshNotes();
  }

  /* Called by NovaCinemaWorld when moving between beats inside Scenes 01–03 */
  function syncCinemaBeatUI(beat, beatIdx, totalBeats) {
    currentIndex = beat.sceneIdx;
    updateChrome();

    const v3kicker = document.getElementById('v3-kicker');
    const v3title = document.getElementById('v3-scene-name');
    const v3counter = document.getElementById('v3-counter');
    if (v3kicker) v3kicker.textContent = beat.kicker;
    if (v3title) v3title.textContent = beat.title;
    if (v3counter) v3counter.textContent = `0${beat.sceneIdx + 1} / 20`;

    const pillsWrap = document.getElementById('v3-beat-pills');
    if (pillsWrap) {
      if (pillsWrap.children.length !== totalBeats) {
        pillsWrap.innerHTML = '';
        for (let b = 0; b < totalBeats; b++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'beat-dot';
          btn.title = `نقطة ${b + 1}`;
          btn.addEventListener('click', (e) => { e.stopPropagation(); window.NovaCinemaWorld.goToBeat(b); });
          pillsWrap.appendChild(btn);
        }
      }
      [...pillsWrap.children].forEach((el, j) => el.classList.toggle('active', j === beatIdx));
    }

    const v3prev = document.getElementById('v3-prev');
    if (v3prev) v3prev.disabled = beatIdx === 0;
    const v3next = document.getElementById('v3-next');
    if (v3next) {
      const nextText = beatIdx === totalBeats - 1 ? 'إلى الحل المقترح' : 'التالي';
      const span = v3next.querySelector('.v3-btn-text');
      if (span) span.textContent = nextText;
      else v3next.textContent = nextText;
    }
    window.NovaLiquidGlass?.syncProgress(beat.sceneIdx, window.NOVA_SCENES.length, beatIdx, totalBeats);
  }

  function setCinemaChromeMode(isCinema) {
    const shell = document.getElementById('stage-shell');
    const topPill = document.getElementById('v3-top-pill');
    const dock = document.getElementById('v3-dock');
    shell.classList.toggle('v3-cinema-mode', isCinema);
    if (topPill) topPill.style.display = isCinema ? 'flex' : 'none';
    if (dock) dock.style.display = isCinema ? 'flex' : 'none';
  }

  function goTo(idx, opts = {}) {
    const total = window.NOVA_SCENES.length;
    const targetIdx = Math.max(0, Math.min(total - 1, idx));

    // Scenes 01..03 live in the persistent Cinema World
    if (targetIdx <= 2) {
      document.body.classList.remove('p2-scene-active');
      setCinemaChromeMode(true);
      if (window.NovaCinemaWorld.isMounted()) {
        currentIndex = targetIdx;
        if (opts.fromS04) {
          window.NovaCinemaWorld.goToBeat(window.NovaCinemaWorld.getLastBeatIdx());
        } else {
          window.NovaCinemaWorld.enterScene(targetIdx);
        }
        return;
      }
      clearSceneCleanups();
      currentIndex = targetIdx;
      updateChrome();
      const host = resetSceneHost();
      window.NovaCinemaWorld.mount(host, targetIdx);
      return;
    }

    // Scenes 04..14 (Phase 02 + Phase 03 Cinematic Scenes) & Scenes 15..20 (Preserved V2)
    if (window.NovaCinemaWorld.isMounted()) {
      window.NovaCinemaWorld.unmount();
    }
    document.body.classList.remove('s01-active');
    document.body.classList.toggle('p2-scene-active', targetIdx >= 3 && targetIdx <= 13);
    setCinemaChromeMode(targetIdx <= 13);
    clearSceneCleanups();
    currentIndex = targetIdx;
    updateChrome();
    window.NovaControls.playTick('nav');
    renderPreservedScene(resetSceneHost());
  }

  function next() {
    if (currentIndex <= 2 && window.NovaCinemaWorld.isMounted()) {
      const advanced = window.NovaCinemaWorld.stepNext();
      if (!advanced) goTo(3);
      return;
    }
    if (currentIndex === window.NOVA_SCENES.length - 1) goTo(0);
    else goTo(currentIndex + 1);
  }

  function prev() {
    if (currentIndex <= 2 && window.NovaCinemaWorld.isMounted()) {
      window.NovaCinemaWorld.stepPrev();
      return;
    }
    if (currentIndex === 3) {
      goTo(2, { fromS04: true });
      return;
    }
    if (currentIndex > 0) goTo(currentIndex - 1);
  }

  function replay() {
    if (currentIndex <= 2 && window.NovaCinemaWorld.isMounted()) {
      window.NovaCinemaWorld.replayCurrent();
      return;
    }
    clearSceneCleanups();
    renderPreservedScene(resetSceneHost());
  }

  function resetSceneHost() {
    const vp = document.getElementById('scene-viewport');
    const lens = document.getElementById('optical-lens');
    vp.innerHTML = '';
    const host = document.createElement('div');
    host.style.position = 'absolute';
    host.style.inset = '0';
    vp.appendChild(host);
    vp.appendChild(lens);
    return host;
  }

  /* ========================================================================
     PRESERVED SCENES 04–20 (Untouched scope for Phase 01, fully accessible)
     ======================================================================== */
  function renderPreservedScene(host) {
    const id = window.NOVA_SCENES[currentIndex].id;
    const map = {
      s04: (c) => { const fn = window.NovaPhase2Scenes.renderS04(c); if (fn) cleanupFns.push(fn); },
      s05: (c) => window.NovaPhase2Scenes.renderS05(c),
      s06: (c) => window.NovaPhase2Scenes.renderS06(c),
      s07: (c) => window.NovaPhase2Scenes.renderS07(c),
      s08: (c) => { const fn = window.NovaScene08Arch3D.render(c); if (fn) cleanupFns.push(fn); },
      s09: (c) => window.NovaWorkflowEngine.renderWorkflowScene(c, 'lectureSync'),
      s10: (c) => window.NovaWorkflowEngine.renderWorkflowScene(c, 'agentDev'),
      s11: (c) => window.NovaWorkflowEngine.renderWorkflowScene(c, 'smartReminders',
        `<div class="wf-extra-slot badge-chip sim" style="padding:10px 12px;border-radius:12px;white-space:normal;">
          محاكاة توضيحية لمسار التذكير — لا يتم إرسال رسائل بريد حقيقية من العرض.
        </div>`),
      s12: renderS12, s13: renderS13,
      s14: (c) => window.NovaSimulations.renderIntegratedEcosystem(c),
      s15: renderS15, s16: renderS16, s17: renderS17, s18: renderS18, s19: renderS19, s20: renderS20
    };
    (map[id] || map.s04)(host);
    window.NovaLiquidGlass?.attachAll(host);
  }

  /* ========================================================================
     SCENE 04 — Proposed Solution (Before vs After + Connected Core)
     ======================================================================== */
  function renderS04(c) {
    const coreNodes = [
      { id: 'c_student', x: 160, y: 140, ico: '🎓', name: 'الطالب', ar: 'المتعلم وسياقه' },
      { id: 'c_phone', x: 560, y: 140, ico: '📱', name: 'الهاتف الذكي', ar: 'واجهة عربية متجاوبة' },
      { id: 'c_core', x: 360, y: 310, ico: '✦', name: 'NOVA AI Core', ar: 'منسّق التجربة الذكية' },
      { id: 'c_n8n', x: 160, y: 490, ico: '⚙', name: 'منصة n8n', ar: 'محرك الأتمتة الخلفي' },
      { id: 'c_lec', x: 360, y: 540, ico: '📚', name: 'المحاضرات وقاعدة المعرفة', ar: 'سجلات قابلة للاسترجاع' },
      { id: 'c_ai', x: 560, y: 490, ico: '✧', name: 'الذكاء الاصطناعي التوليدي', ar: 'معالجة وصياغة الرد' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block">
          <div class="scene-tag">SCENE 04 · PROPOSED SOLUTION</div>
          <h2 class="scene-title">الحل المقترح: NOVA AI</h2>
          <p class="scene-lead">«يقوم المشروع على دمج واجهة تعلم نقال متجاوبة مع محرك أتمتة ذكي، يعمل على تنظيم المحتوى التعليمي واستقبال طلبات الطالب واسترجاع المعلومات المناسبة ومعالجتها وإعادة الإجابة إليه.»</p>
        </div>

        <div class="solution-grid">
          <div class="glass-card compare-panel before">
            <span class="badge-chip warn" style="align-self:flex-start;">قبل NOVA AI</span>
            <h3 style="margin:0;font-size:26px;color:#fda4af;">ملفات مبعثرة وبحث يدوي</h3>
            <p style="font-size:18px;line-height:1.7;color:var(--text-secondary);">تنقل متكرر بين ملفات PDF، صعوبة إيجاد المعلومة أثناء الحركة، وغياب تكيّف الشرح مع الوقت المتاح وحالة الاتصال.</p>
            <div style="margin-top:auto;padding:14px;border-radius:12px;background:rgba(251,113,133,0.1);border:1px dashed rgba(251,113,133,0.4);font-size:15px;color:#fecdd3;">
              📄 ← 🔄 → 📄 ← ⏱ بحث طويل غير متكيف
            </div>
          </div>

          <div class="core-hub-canvas" id="s04-hub">
            <svg class="wf-svg" viewBox="0 0 720 660">
              ${coreNodes.filter(n => n.id !== 'c_core').map(n => `
                <line x1="360" y1="310" x2="${n.x}" y2="${n.y}" class="wf-wire active"></line>
              `).join('')}
            </svg>
            ${coreNodes.map(n => `
              <div class="wf-node ${n.id === 'c_core' ? 'active turquoise' : ''}" style="left:${(n.x / 720) * 100}%;top:${(n.y / 660) * 100}%;min-width:155px;padding:10px 12px;">
                <div class="node-ico">${n.ico}</div>
                <div class="node-name" style="direction:rtl;">${n.name}</div>
                <div class="node-ar">${n.ar}</div>
              </div>
            `).join('')}
          </div>

          <div class="glass-card compare-panel after">
            <span class="badge-chip real" style="align-self:flex-start;">مع NOVA AI</span>
            <h3 style="margin:0;font-size:26px;color:var(--turquoise);">مساعد تعليمي متصل ومركزي</h3>
            <p style="font-size:18px;line-height:1.7;color:var(--text-secondary);">وصول مركزي لمحتوى المحاضرات، تكييف للسياق والاتصال، وربط الإجابة التعليمية بمصادر المقرر.</p>
            <div style="margin-top:auto;padding:14px;border-radius:12px;background:rgba(86,227,174,0.1);border:1px solid rgba(86,227,174,0.35);font-size:15px;color:#ccf7e7;">
              إثبات تقني للنموذج الأولي (دون ادعاء قياس تجريبي للأثر التحصيلي)
            </div>
          </div>
        </div>
      </div>
    `;

    if (window.gsap) {
      gsap.from(c.querySelectorAll('.compare-panel, #s04-hub'), { y: 20, opacity: 0, stagger: 0.15, duration: 0.7 });
    }
  }

  /* ========================================================================
     SCENE 05 — Project Name and Identity
     ======================================================================== */
  function renderS05(c) {
    const letters = [
      { ch: 'N', en: 'Next', ar: 'الجيل القادم في أدوات الدعم الجامعي' },
      { ch: 'O', en: 'Open', ar: 'منظومة مفتوحة قابلة للتوسع والتكامل' },
      { ch: 'V', en: 'Virtual', ar: 'مساعد افتراضي يرافق الطالب أينما كان' },
      { ch: 'A', en: 'Assistant', ar: 'مساعد تعليمي يتفاعل بمرونة مع السؤال' }
    ];

    c.innerHTML = `
      <div class="scene-root" style="justify-content:center;">
        <div class="scene-header-block" style="text-align:center;">
          <div class="scene-tag">SCENE 05 · NAMING IDENTITY</div>
          <h2 class="scene-title">لماذا NOVA AI؟</h2>
          <p class="scene-lead">التسمية المعتمدة للمشروع ودلالة مكوناتها</p>
        </div>

        <div class="acronym-grid">
          ${letters.map((l, idx) => `
            <div class="glass-card letter-card ${idx === 0 ? 'active' : ''}" data-idx="${idx}">
              <div class="letter-glyph">${l.ch}</div>
              <div class="letter-en">${l.en}</div>
              <div class="letter-ar">${l.ar}</div>
            </div>
          `).join('')}
        </div>

        <div class="glass-card cyan-accent" style="margin-top:34px;padding:28px 36px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
          <div>
            <div style="font-size:20px;color:var(--cyan);font-weight:700;direction:ltr;text-align:right;">Next-Generation Open Virtual Assistant + AI (Artificial Intelligence)</div>
            <div style="font-size:32px;font-weight:900;margin-top:6px;">المساعد الافتراضي المفتوح من الجيل القادم · القائم على الذكاء الاصطناعي</div>
          </div>
          <span class="badge-chip real" style="font-size:16px;padding:10px 18px;">NOVA AI</span>
        </div>
      </div>
    `;

    const cards = c.querySelectorAll('.letter-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        cards.forEach(x => x.classList.remove('active'));
        card.classList.add('active');
        window.NovaControls.playTick('focus');
      });
    });

    if (window.gsap) {
      gsap.from(cards, { scale: 0.88, opacity: 0, stagger: 0.16, duration: 0.65, ease: 'back.out(1.4)' });
    }
  }

  /* ========================================================================
     SCENE 06 — Project Objectives (Progressive Reveal)
     ======================================================================== */
  function renderS06(c) {
    const objs = [
      { ico: '📱', title: 'تصميم واجهة عربية متجاوبة مع الهاتف لإعداد تفضيلات التعلم وإرسال الأسئلة.', tag: 'تجربة الطالب' },
      { ico: '🔄', title: 'إنشاء مسار لمزامنة محتوى المحاضرات من Google Drive وتجهيزه للاسترجاع.', tag: 'تغذية المعرفة' },
      { ico: '🤖', title: 'ربط وكيل تعليمي بنموذج Gemini وذاكرة محادثة وأداة بحث في المحاضرات.', tag: 'الوكيل الذكي' },
      { ico: '🧩', title: 'إتاحة مكونات مستقلة للتذكيرات التعليمية والبحث والتعامل مع طلبات الهاتف.', tag: 'المعمارية المعيارية' },
      { ico: '📋', title: 'توثيق التنفيذات والاختبار الفعلي وعرض حدود النسخة الحالية.', tag: 'الأمانة العلمية' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block" style="display:flex;justify-content:space-between;align-items:flex-end;">
          <div>
            <div class="scene-tag">SCENE 06 · PROJECT OBJECTIVES</div>
            <h2 class="scene-title">أهداف المشروع</h2>
          </div>
          <button type="button" class="primary-btn" id="s06-next-obj">كشف الهدف التالي ←</button>
        </div>

        <div class="objectives-stage">
          <div class="obj-cards" id="s06-list">
            ${objs.map((o, i) => `
              <div class="glass-card obj-card ${i === 0 ? 'revealed active' : ''}" data-idx="${i}">
                <div class="obj-ico">${o.ico}</div>
                <div>
                  <span class="badge-chip" style="font-size:12px;margin-bottom:4px;">الهدف ${i + 1} · ${o.tag}</span>
                  <div style="font-size:19px;font-weight:700;line-height:1.5;">${o.title}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="glass-card cyan-accent" style="padding:36px;display:flex;flex-direction:column;gap:18px;height:100%;justify-content:center;">
            <div style="font-size:64px;" id="s06-focus-ico">${objs[0].ico}</div>
            <div class="badge-chip real" style="align-self:flex-start;" id="s06-focus-tag">${objs[0].tag}</div>
            <h3 style="margin:0;font-size:30px;line-height:1.55;" id="s06-focus-title">${objs[0].title}</h3>
            <p style="margin:0;font-size:18px;color:var(--text-secondary);">اضغط على أي هدف أو استخدم زر "كشف الهدف التالي" لاستعراض الأهداف تدريجياً دون تكديس.</p>
          </div>
        </div>
      </div>
    `;

    let revealedUpTo = 0;
    const cards = c.querySelectorAll('.obj-card');
    const selectObj = (idx) => {
      revealedUpTo = Math.max(revealedUpTo, idx);
      cards.forEach((el, j) => {
        el.classList.toggle('revealed', j <= revealedUpTo);
        el.classList.toggle('active', j === idx);
      });
      c.querySelector('#s06-focus-ico').textContent = objs[idx].ico;
      c.querySelector('#s06-focus-tag').textContent = objs[idx].tag;
      c.querySelector('#s06-focus-title').textContent = objs[idx].title;
      window.NovaControls.playTick('focus');
    };

    cards.forEach((el, j) => el.addEventListener('click', () => selectObj(j)));
    c.querySelector('#s06-next-obj').addEventListener('click', () => {
      const nextIdx = revealedUpTo < objs.length - 1 ? revealedUpTo + 1 : 0;
      if (nextIdx === 0) revealedUpTo = 0;
      selectObj(nextIdx);
    });
  }

  /* ========================================================================
     SCENE 07 — Technologies & Tools Ecosystem
     ======================================================================== */
  function renderS07(c) {
    const tools = [
      { id: 'n8n', ico: '⚙', name: 'n8n', role: 'تنسيق مسارات العمل وربط الخدمات وأتمتة العمليات.', layer: 'طبقة التنسيق الخلفي' },
      { id: 'drive', ico: '△', name: 'Google Drive', role: 'مصدر ملفات المحاضرات التعليمية.', layer: 'مصدر المحتوى' },
      { id: 'gemini', ico: '✦', name: 'Google Gemini', role: 'معالجة الأسئلة وصياغة الاستجابات التعليمية.', layer: 'الذكاء الاصطناعي التوليدي' },
      { id: 'tables', ico: '▤', name: 'n8n Data Tables', role: 'تخزين سجلات المحتوى التعليمي وتهيئتها للاسترجاع.', layer: 'قاعدة المعرفة (nova_lectures)' },
      { id: 'webhook', ico: '↪', name: 'Webhook', role: 'استقبال الطلبات وتبادل البيانات.', layer: 'بوابة الدخول والخروج' },
      { id: 'api', ico: '🔌', name: 'Local API', role: 'ربط واجهة الاستخدام بالمسارات الخلفية.', layer: 'الربط المحلي' },
      { id: 'web', ico: '🌐', name: 'HTML, CSS, JavaScript', role: 'بناء واجهة التعلم النقال.', layer: 'واجهة المستخدم العربية' },
      { id: 'python', ico: '🐍', name: 'Python', role: 'تشغيل الخادم المحلي (127.0.0.1:8080).', layer: 'بيئة الاستضافة المحلية' },
      { id: 'gmail', ico: '✉', name: 'Gmail', role: 'دعم إرسال التذكيرات التعليمية.', layer: 'قناة المتابعة البريدية' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block">
          <div class="scene-tag">SCENE 07 · TOOLS & TECHNOLOGIES</div>
          <h2 class="scene-title">الأدوات والتقنيات المستخدمة</h2>
          <p class="scene-lead">اختر أي تقنية لاستعراض مساهمتها الفعلية داخل منظومة NOVA AI</p>
        </div>

        <div class="tech-layout">
          <div class="tech-grid">
            ${tools.map((t, i) => `
              <button type="button" class="tech-tile ${i === 0 ? 'active' : ''}" data-idx="${i}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:28px;">${t.ico}</span>
                  <span class="badge-chip" style="font-size:11px;">${t.layer}</span>
                </div>
                <strong style="font-size:21px;direction:ltr;text-align:right;color:var(--cyan-bright);">${t.name}</strong>
                <span style="font-size:14px;color:var(--text-secondary);line-height:1.5;">${t.role}</span>
              </button>
            `).join('')}
          </div>

          <aside class="glass-card cyan-accent tech-detail-panel">
            <div id="s07-ico" style="font-size:64px;">${tools[0].ico}</div>
            <span class="badge-chip real" id="s07-layer" style="align-self:flex-start;">${tools[0].layer}</span>
            <h3 id="s07-name" style="margin:0;font-size:34px;direction:ltr;text-align:right;color:var(--cyan-bright);">${tools[0].name}</h3>
            <p id="s07-role" style="margin:0;font-size:22px;line-height:1.7;color:var(--text-primary);">${tools[0].role}</p>
          </aside>
        </div>
      </div>
    `;

    const tiles = c.querySelectorAll('.tech-tile');
    tiles.forEach((tile, idx) => {
      tile.addEventListener('click', () => {
        tiles.forEach(x => x.classList.remove('active'));
        tile.classList.add('active');
        const t = tools[idx];
        c.querySelector('#s07-ico').textContent = t.ico;
        c.querySelector('#s07-layer').textContent = t.layer;
        c.querySelector('#s07-name').textContent = t.name;
        c.querySelector('#s07-role').textContent = t.role;
        window.NovaControls.playTick('focus');
      });
    });
  }

  /* ========================================================================
     SCENE 08 — System Architecture (6 Conceptual Layers + 5 Published Workflows)
     ======================================================================== */
  function renderS08(c) {
    const layers = [
      { n: 1, ar: 'طبقة تجربة الطالب وواجهة الهاتف', en: 'Student Experience & Mobile Interface' },
      { n: 2, ar: 'طبقة الاتصال عبر Local API وWebhook', en: 'Local API & Webhook Communication' },
      { n: 3, ar: 'طبقة تنسيق مسارات العمل في n8n', en: 'n8n Workflow Orchestration' },
      { n: 4, ar: 'طبقة معرفة المحاضرات وتخزين البيانات', en: 'Lecture Knowledge & Data Storage' },
      { n: 5, ar: 'طبقة المعالجة بالذكاء الاصطناعي التوليدي', en: 'Generative AI Processing (Gemini)' },
      { n: 6, ar: 'طبقة الاستجابة التعليمية والتذكيرات', en: 'Educational Response & Reminder Services' }
    ];

    const workflows = [
      { sceneIdx: 8, name: '1. NOVA AI – Lecture Sync', ar: 'مزامنة المحاضرات' },
      { sceneIdx: 9, name: '2. NOVA AI – Agent Development', ar: 'تطوير المساعد الذكي' },
      { sceneIdx: 10, name: '3. NOVA AI – Smart Reminders', ar: 'التذكيرات الذكية' },
      { sceneIdx: 11, name: '4. NOVA AI – Lecture Search Tool', ar: 'أداة البحث في المحاضرات' },
      { sceneIdx: 12, name: '5. NOVA AI – Mobile Learning Agent', ar: 'وكيل التعلم النقال' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block" style="display:flex;justify-content:space-between;align-items:flex-end;">
          <div>
            <div class="scene-tag">SCENE 08 · SYSTEM ARCHITECTURE</div>
            <h2 class="scene-title">البنية المعمارية لمنظومة NOVA AI</h2>
          </div>
          <div style="display:flex;gap:10px;">
            <span class="badge-chip sim">طبقات مفاهيمية توضيحية</span>
            <button type="button" class="primary-btn" id="s08-fig1-btn">🖼 فحص الشكل (1) الحقيقي</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;flex:1;min-height:0;">
          <div class="glass-card" style="padding:22px;display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:19px;color:var(--cyan-bright);">الطبقات المفاهيمية الست للنظام</strong>
              <span style="font-size:13px;color:var(--text-muted);">تقسيم مفاهيمي وليس خدمات منفصلة إلزاماً</span>
            </div>
            ${layers.map(l => `
              <div style="padding:12px 16px;border-radius:12px;background:rgba(15,35,62,0.8);border:1px solid rgba(101,231,255,0.22);display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <span style="color:var(--cyan);font-weight:800;margin-left:8px;">طبقة ${l.n}:</span>
                  <strong style="font-size:17px;">${l.ar}</strong>
                </div>
                <span style="font-size:12px;color:var(--text-muted);direction:ltr;">${l.en}</span>
              </div>
            `).join('')}
          </div>

          <div class="glass-card" style="padding:22px;display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:19px;color:var(--turquoise);">المسارات الخمسة المنشورة (انقر للدخول بالعدسة)</strong>
              <span class="badge-chip real">Published · الشكل (1)</span>
            </div>

            <div style="position:relative;border-radius:12px;overflow:hidden;border:1px solid rgba(101,231,255,0.3);cursor:zoom-in;" id="s08-img-wrap">
              <img src="assets/screenshots/fig1-n8n-overview.png" alt="الشكل (1) لوحة n8n ومسارات NOVA AI الخمسة" style="width:100%;height:260px;object-fit:cover;display:block;">
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              ${workflows.map(w => `
                <button type="button" class="tool-btn s08-wf-jump" data-scene="${w.sceneIdx}" style="justify-content:space-between;padding:12px 14px;">
                  <span>${w.ar}</span>
                  <span style="font-size:12px;color:var(--cyan);direction:ltr;">${w.name.split('–')[1] || w.name}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    c.querySelectorAll('.s08-wf-jump').forEach(b => {
      b.addEventListener('click', () => goTo(parseInt(b.dataset.scene, 10)));
    });
    const openFig1 = () => window.NovaControls.openImageInspector('assets/screenshots/fig1-n8n-overview.png', 'الشكل (1) لوحة n8n العامة ومسارات NOVA AI الخمسة بحالة Published');
    c.querySelector('#s08-fig1-btn').addEventListener('click', openFig1);
    c.querySelector('#s08-img-wrap').addEventListener('click', openFig1);
  }

  /* ========================================================================
     SCENE 12 — Workflow 04 + Digital Library Concept
     ======================================================================== */
  function renderS12(c) {
    window.NovaWorkflowEngine.renderWorkflowScene(c, 'lectureSearch', `
      <div class="wf-extra-slot wf-ipo-block output" style="margin-top:4px;">
        <div class="wf-ipo-label"><span style="color:var(--turquoise);">مكتبة المحاضرات وسجلات التنفيذ (ID#140)</span></div>
        <div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;">
          <span class="badge-chip real">📄 Lecture-1.pdf</span>
          <span class="badge-chip real">📄 Lecture-2.pdf</span>
          <span class="badge-chip" style="font-size:11px;">4 سجلات من nova_lectures</span>
        </div>
        <p style="margin:6px 0 0;font-size:13px;line-height:1.55;color:var(--text-secondary);">الاسترجاع يتم بتطبيع العربية وتقسيم 1600 حرف وترتيب تطابق الكلمات (أعلى 4 مقاطع) دون قواعد متجهية (Vector DB) أو تضمينات.</p>
      </div>
    `);
  }

  /* ========================================================================
     SCENE 13 — Workflow 05 + Context-Aware Comparison Simulator
     ======================================================================== */
  function renderS13(c) {
    window.NovaWorkflowEngine.renderWorkflowScene(c, 'mobileAgent', window.NovaSimulations.buildContextSimulatorMarkup());
    window.NovaSimulations.bindContextSimulator(c);
  }

  /* ========================================================================
     SCENE 15 — Exploring the Actual User Interface (Figure 7 + Interactive Toggle)
     ======================================================================== */
  function renderS15(c) {
    const features = [
      { id: 'ctx', label: 'تحديد سياق التعلم', desc: 'أين تتعلم الآن؟ (في المنزل، الحافلة، وقت الفراغ، العمل، الجامعة، سياق آخر).' },
      { id: 'lvl', label: 'تحديد مستوى الطالب', desc: 'مبتدئ / متوسط / متقدم لضبط عمق الشرح الأكاديمي.' },
      { id: 'time', label: 'تحديد الوقت المتاح', desc: 'من 3 دقائق حتى 30 دقيقة لتكييف طول الإجابة.' },
      { id: 'conn', label: 'تحديد حالة الاتصال', desc: 'جيد / متوسط / ضعيف؛ عند الضعف يتفعل النمط النصي منخفض النطاق.' },
      { id: 'goal', label: 'اختيار طريقة التعلم', desc: 'اشرح لي / لخّص لي / اختبرني.' },
      { id: 'ask', label: 'إدخال السؤال وزر ذكّرني', desc: 'طرح سؤال تعليمي أو فتح نافذة التذكير الذكي NOVA Smart Reminder.' },
      { id: 'ans', label: 'عرض الإجابة التعليمية', desc: 'عرض الرد المنسق باللغة العربية مع أسماء ملفات المحاضرات المرجعية.' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block" style="display:flex;justify-content:space-between;align-items:flex-end;">
          <div>
            <div class="scene-tag">SCENE 15 · ACTUAL USER INTERFACE</div>
            <h2 class="scene-title">رحلة الطالب داخل NOVA AI</h2>
          </div>
          <div style="display:flex;gap:10px;align-items:center;">
            <button type="button" class="tool-btn is-active" id="s15-mode-real">الواجهة الحقيقية (الشكل 7)</button>
            <button type="button" class="tool-btn" id="s15-mode-sim">المحاكاة التفاعلية</button>
            <button type="button" class="tool-btn" id="s15-lens-btn">🔍 عدسة التكبير</button>
          </div>
        </div>

        <div class="ui-explore-grid">
          <div class="glass-card" style="padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;" id="s15-view-box">
            <div id="s15-real-view" style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;">
              <img id="s15-real-img" src="assets/screenshots/fig7-mobile-ui.jpg" alt="الشكل (7) واجهة NOVA AI الحقيقية" style="max-height:600px;max-width:100%;border-radius:14px;border:1px solid var(--border-cyan);cursor:zoom-in;">
              <span class="badge-chip real">لقطة حقيقية — خادم Python المحلي 127.0.0.1:8080</span>
            </div>

            <div id="s15-sim-view" class="sim-phone-shell" style="display:none;">
              <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(101,231,255,0.2);padding-bottom:10px;">
                <strong style="color:var(--cyan-bright);font-size:20px;">✦ NOVA AI</strong>
                <span class="badge-chip sim">محاكاة تفاعلية للواجهة</span>
              </div>
              <div style="font-size:14px;color:var(--cyan);">أين تتعلم الآن؟</div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                <button type="button" class="tool-btn is-active s15-ctx">⌂ في المنزل</button>
                <button type="button" class="tool-btn s15-ctx">🚌 في الحافلة</button>
                <button type="button" class="tool-btn s15-ctx">🎓 في الجامعة</button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <label style="font-size:13px;">المستوى: <select id="s15-sim-lvl" style="width:100%;background:#0d1e36;border:1px solid var(--border-subtle);padding:6px;border-radius:8px;"><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select></label>
                <label style="font-size:13px;">الوقت: <select id="s15-sim-time" style="width:100%;background:#0d1e36;border:1px solid var(--border-subtle);padding:6px;border-radius:8px;"><option>3 دقائق</option><option selected>15 دقيقة</option><option>30 دقيقة</option></select></label>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="tool-btn is-active s15-goal" style="flex:1;">📖 اشرح لي</button>
                <button type="button" class="tool-btn s15-goal" style="flex:1;">✧ لخّص لي</button>
                <button type="button" class="tool-btn s15-goal" style="flex:1;">🧠 اختبرني</button>
              </div>
              <div style="padding:12px;border-radius:12px;background:rgba(16,38,64,0.8);border:1px solid var(--border-subtle);font-size:15px;">
                <strong style="color:var(--cyan);">NOVA Assistant:</strong>
                <p id="s15-sim-preview" style="margin:6px 0 0;color:var(--text-secondary);">تم ضبط التفضيلات: في المنزل · مبتدئ · 15 دقيقة · اشرح لي.</p>
              </div>
            </div>
          </div>

          <div class="glass-card" style="padding:24px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;">
            <strong style="font-size:20px;color:var(--cyan-bright);">مكونات الواجهة الموثقة (انقر للاستكشاف):</strong>
            ${features.map((f, i) => `
              <div class="challenge-item ${i === 0 ? 'active' : ''}" data-idx="${i}">
                <span class="challenge-num">${i + 1}</span>
                <div>
                  <strong style="display:block;font-size:17px;">${f.label}</strong>
                  <span style="font-size:14px;color:var(--text-secondary);">${f.desc}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const realBtn = c.querySelector('#s15-mode-real');
    const simBtn = c.querySelector('#s15-mode-sim');
    const realView = c.querySelector('#s15-real-view');
    const simView = c.querySelector('#s15-sim-view');
    const lensBtn = c.querySelector('#s15-lens-btn');
    let lensOn = false;

    realBtn.addEventListener('click', () => {
      realBtn.classList.add('is-active');
      simBtn.classList.remove('is-active');
      realView.style.display = 'flex';
      simView.style.display = 'none';
    });
    simBtn.addEventListener('click', () => {
      simBtn.classList.add('is-active');
      realBtn.classList.remove('is-active');
      realView.style.display = 'none';
      simView.style.display = 'flex';
      lensOn = false;
      lensBtn.classList.remove('is-active');
      window.NovaCamera.toggleManualLens(false);
    });

    lensBtn.addEventListener('click', () => {
      lensOn = !lensOn;
      lensBtn.classList.toggle('is-active', lensOn);
      window.NovaCamera.toggleManualLens(lensOn, c.querySelector('#s15-view-box'), {
        imageEl: c.querySelector('#s15-real-img'),
        zoomFactor: 2.2,
        size: 250,
        label: 'فحص واجهة NOVA AI'
      });
    });

    c.querySelector('#s15-real-img').addEventListener('click', () => {
      window.NovaControls.openImageInspector('assets/screenshots/fig7-mobile-ui.jpg', 'الشكل (7) واجهة NOVA AI أثناء انتظار معالجة السؤال');
    });

    c.querySelectorAll('.challenge-item').forEach(el => {
      el.addEventListener('click', () => {
        c.querySelectorAll('.challenge-item').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        window.NovaControls.playTick('focus');
      });
    });

    const updateSimPreview = () => {
      const ctx = c.querySelector('.s15-ctx.is-active')?.textContent.trim() || '';
      const goal = c.querySelector('.s15-goal.is-active')?.textContent.trim() || '';
      const lvl = c.querySelector('#s15-sim-lvl')?.value || '';
      const time = c.querySelector('#s15-sim-time')?.value || '';
      c.querySelector('#s15-sim-preview').textContent = `تم ضبط التفضيلات: ${ctx} · ${lvl} · ${time} · ${goal} (محاكاة واجهة).`;
    };
    c.querySelectorAll('.s15-ctx').forEach(b => b.addEventListener('click', () => {
      c.querySelectorAll('.s15-ctx').forEach(x => x.classList.remove('is-active'));
      b.classList.add('is-active');
      updateSimPreview();
    }));
    c.querySelectorAll('.s15-goal').forEach(b => b.addEventListener('click', () => {
      c.querySelectorAll('.s15-goal').forEach(x => x.classList.remove('is-active'));
      b.classList.add('is-active');
      updateSimPreview();
    }));
    c.querySelector('#s15-sim-lvl').addEventListener('change', updateSimPreview);
    c.querySelector('#s15-sim-time').addEventListener('change', updateSimPreview);
  }

  /* ========================================================================
     SCENE 16 — Practical Learning Demonstration (Figure 8 + Offline Demo)
     ======================================================================== */
  function renderS16(c) {
    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block" style="display:flex;justify-content:space-between;align-items:flex-end;">
          <div>
            <div class="scene-tag">SCENE 16 · RECORDED PRACTICAL TEST</div>
            <h2 class="scene-title">من سؤال الطالب إلى الإجابة التعليمية</h2>
          </div>
          <button type="button" class="tool-btn" id="s16-open-fig8">🖼 تكبير الشكل (8) الموثق</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;flex:1;min-height:0;">
          <div class="glass-card" style="padding:22px;display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge-chip real">اختبار فعلي مسجل (الشكل 8)</span>
              <div style="display:flex;gap:8px;">
                <span class="badge-chip">📄 Lecture-1.pdf</span>
                <span class="badge-chip">📄 Lecture-2.pdf</span>
              </div>
            </div>

            <div style="padding:14px 18px;border-radius:12px;background:rgba(16,44,74,0.85);border-right:4px solid var(--cyan);font-size:19px;font-weight:700;">
              السؤال الموثق: «ما الفرق بين التعلم النقال والتعلم الإلكتروني؟»
            </div>

            <div style="border-radius:14px;overflow:hidden;border:1px solid var(--border-cyan);cursor:zoom-in;" id="s16-fig8-wrap">
              <img src="assets/screenshots/fig8-successful-qa.png" alt="الشكل (8) إجابة المساعد وإظهار أسماء مصادر المحاضرات" style="width:100%;max-height:380px;object-fit:contain;background:#040a16;display:block;">
            </div>

            <p style="margin:0;font-size:15px;color:var(--text-secondary);">
              تُثبت اللقطة نجاح دورة السؤال والرد وإظهار أسماء المحاضرات المرجعية، بينما يتطلب التحقق من دقة كل استشهاد مراجعة المحتوى سطراً بسطر.
            </p>
          </div>

          <div class="glass-card" style="padding:22px;display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:20px;color:#d6c8ff;">تجربة تفاعلية لمسار المعالجة</strong>
              <span class="badge-chip sim">محاكاة بدون اتصال حي بـ Gemini</span>
            </div>

            <label style="font-size:15px;color:var(--text-secondary);">أدخل سؤالاً تجريبياً أو اختر مثالاً لتتبع مسار المعالجة:</label>
            <div style="display:flex;gap:8px;">
              <input id="s16-custom-q" type="text" value="اشرح الركائز الأربع للتعلم النقال" style="flex:1;padding:12px 14px;border-radius:10px;background:#071324;border:1px solid var(--border-cyan);font-size:16px;">
              <button type="button" class="primary-btn" id="s16-sim-run">محاكاة المسار</button>
            </div>

            <div id="s16-sim-trace" style="flex:1;padding:16px;border-radius:14px;background:rgba(5,11,22,0.85);border:1px solid rgba(165,140,255,0.35);display:flex;flex-direction:column;gap:10px;overflow-y:auto;">
              <div style="font-size:15px;color:var(--text-muted);">اضغط «محاكاة المسار» لمشاهدة انتقال الطلب خطوة بخطوة (دون استدعاء API حي أو تضمين مفاتيح تشغيل).</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const openFig8 = () => window.NovaControls.openImageInspector('assets/screenshots/fig8-successful-qa.png', 'الشكل (8) إجابة المساعد وإظهار أسماء مصادر المحاضرات');
    c.querySelector('#s16-open-fig8').addEventListener('click', openFig8);
    c.querySelector('#s16-fig8-wrap').addEventListener('click', openFig8);

    c.querySelector('#s16-sim-run').addEventListener('click', () => {
      const q = (c.querySelector('#s16-custom-q').value || '').trim() || 'سؤال تعليمي تجريبي';
      const trace = c.querySelector('#s16-sim-trace');
      const steps = [
        `1) Webhook ← استقبال السؤال: «${q}» مع إعدادات السياق.`,
        '2) If (connection) + Learning Request Processor ← تحديد نمط الاستجابة.',
        '3) NOVA Knowledge Retrieval ← استرجاع سجلات nova_lectures.',
        '4) Message a model (Gemini) ← [محاكاة توضيحية] صياغة رد عربي متكيف مع الوقت والمستوى.',
        '5) Respond to Webhook ← إرجاع رد توضيحي للمستخدم (لا يمثل استدعاءً حياً لـ Gemini).'
      ];
      trace.innerHTML = `<span class="badge-chip sim" style="align-self:flex-start;">استجابة محاكاة توضيحية</span>` +
        steps.map(st => `<div style="padding:10px 12px;border-radius:10px;background:rgba(16,36,64,0.72);border-right:3px solid var(--violet);font-size:15px;">${st}</div>`).join('');
      window.NovaControls.playTick('focus');
    });
  }

  /* ========================================================================
     SCENE 17 — Implementation Results & Real Evidence Gallery
     ======================================================================== */
  function renderS17(c) {
    const achievements = [
      'نشر خمسة مسارات عمل على n8n بحالة Published.',
      'تشغيل واجهة تعلم نقال عربية محلياً (127.0.0.1:8080).',
      'معالجة ملفات المحاضرات وتحديث مخزن البيانات.',
      'استقبال طلب تعليمي بسياقه عبر Webhook.',
      'عرض إجابة تعليمية منظمة باللغة العربية.',
      'إظهار أسماء ملفات المحاضرات المرجعية (Lecture-1.pdf, Lecture-2.pdf).',
      'توثيق تنفيذات ناجحة بالصور (الأشكال 1 إلى 8).'
    ];

    const gallery = [
      { src: 'assets/screenshots/fig1-n8n-overview.png', cap: 'الشكل (1): لوحة n8n والمسارات الخمسة' },
      { src: 'assets/screenshots/fig2-lecture-sync.png', cap: 'الشكل (2): مسار Lecture Sync' },
      { src: 'assets/screenshots/fig3-agent-dev.png', cap: 'الشكل (3): مسار Agent Development' },
      { src: 'assets/screenshots/fig4-smart-reminders.png', cap: 'الشكل (4): مسار Smart Reminders' },
      { src: 'assets/screenshots/fig5-lecture-search.png', cap: 'الشكل (5): مسار Lecture Search Tool' },
      { src: 'assets/screenshots/fig6-mobile-agent.png', cap: 'الشكل (6): مسار Mobile Learning Agent' },
      { src: 'assets/screenshots/fig7-mobile-ui.jpg', cap: 'الشكل (7): واجهة NOVA AI' },
      { src: 'assets/screenshots/fig8-successful-qa.png', cap: 'الشكل (8): الإجابة والمصادر' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block">
          <div class="scene-tag">SCENE 17 · IMPLEMENTATION EVIDENCE</div>
          <h2 class="scene-title">الاختبار العملي ونتائج التنفيذ</h2>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          ${achievements.map(a => `<span class="badge-chip real" style="padding:7px 14px;font-size:14px;">✓ ${a}</span>`).join('')}
        </div>

        <div class="gallery-grid">
          ${gallery.map((g, i) => `
            <button type="button" class="gallery-thumb" data-i="${i}">
              <img src="${g.src}" alt="${g.cap}">
              <div style="font-size:13px;font-weight:700;color:var(--text-primary);">${g.cap}</div>
            </button>
          `).join('')}
        </div>

        <div class="glass-card" style="margin-top:auto;padding:16px 24px;border-right:4px solid var(--amber);background:rgba(46,34,12,0.55);">
          <strong style="color:#fde68a;font-size:18px;">ضابط الدلالة العلمية:</strong>
          <span style="font-size:18px;color:var(--text-primary);margin-right:8px;">
            «تمثل النتائج إثباتاً للتشغيل التقني للنموذج الأولي، ولا تمثل قياساً تجريبياً لأثر المشروع في التحصيل الدراسي.»
          </span>
        </div>
      </div>
    `;

    c.querySelectorAll('.gallery-thumb').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = gallery[parseInt(btn.dataset.i, 10)];
        window.NovaControls.openImageInspector(g.src, g.cap);
      });
    });
  }

  /* ========================================================================
     SCENE 18 — Challenges and Limitations
     ======================================================================== */
  function renderS18(c) {
    const limits = [
      { ico: '☁', title: 'الاعتماد على خدمات سحابية', desc: 'الاعتماد على خدمات مثل Google Gemini وGoogle Drive يتطلب الاتصال بالإنترنت عند طلب وظائفها.' },
      { ico: '📶', title: 'تأثر الوظائف بانقطاع الاتصال', desc: 'لا يضمن النموذج الحالي العمل دون اتصال بالإنترنت بصورة كاملة، وتُتأثر الخدمة عند الانقطاع.' },
      { ico: '📏', title: 'تقييم منهجي لدقة الإجابات', desc: 'الحاجة إلى تقييم علمي منهجي لمطابقة كل إجابة ومراجعة الاستشهاد بمحتوى المحاضرات سطراً بسطر.' },
      { ico: '🔐', title: 'حماية بيانات التشغيل والمفاتيح', desc: 'ضرورة تأمين مفاتيح الخدمات وبيانات التشغيل وعدم إظهارها في لقطات العرض أو الواجهة.' },
      { ico: '📑', title: 'توثيق مستقل لبعض الوظائف', desc: 'الحاجة إلى توثيق اختبارات تشغيل عملية مستقلة وأكثر شمولاً لخصائص التذكيرات والبحث.' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block">
          <div class="scene-tag">SCENE 18 · LIMITATIONS & TRANSPARENCY</div>
          <h2 class="scene-title">التحديات والقيود</h2>
          <p class="scene-lead">عرض موضوعي لحدود النموذج الأولي الحالي بوصفها منطلقاً للتطوير</p>
        </div>

        <div style="display:grid;grid-template-columns:repeat(5, 1fr);gap:18px;flex:1;align-items:center;">
          ${limits.map(l => `
            <div class="glass-card" style="padding:26px 20px;height:420px;display:flex;flex-direction:column;gap:14px;border-top:3px solid var(--amber);">
              <div style="font-size:44px;">${l.ico}</div>
              <h3 style="margin:0;font-size:22px;color:#fde68a;">${l.title}</h3>
              <p style="margin:0;font-size:17px;line-height:1.7;color:var(--text-secondary);">${l.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    if (window.gsap) {
      gsap.from(c.querySelectorAll('.glass-card'), { y: 24, opacity: 0, stagger: 0.12, duration: 0.65 });
    }
  }

  /* ========================================================================
     SCENE 19 — Future Development Roadmap
     ======================================================================== */
  function renderS19(c) {
    const roadmap = [
      { t: 'اختبارات قبول معيارية', d: 'إعداد حزمة اختبارات قبول معيارية ومستقلة لمسارات النظام كافة.' },
      { t: 'تحسين الذاكرة والملفات', d: 'تطوير إدارة الذاكرة وتقسيم ملفات المحاضرات وتحديثها بكفاءة أعلى.' },
      { t: 'سجل تعلم شخصي', d: 'توفير سجل تعلم وتفضيلات شخصية مستمرة مع حماية خصوصية الطالب.' },
      { t: 'الاطلاع دون اتصال', d: 'دعم حفظ المحتوى للاطلاع عليه دون اتصال عند توفر الإمكانيات والحقوق اللازمة.' },
      { t: 'حماية الخصوصية', d: 'تعزيز تشفير البيانات وحماية مفاتيح الربط وصلاحيات الوصول.' },
      { t: 'لوحة للمشرف', d: 'إنشاء لوحة للمشرف أو عضو هيئة التدريس لمتابعة مؤشرات الاستخدام.' },
      { t: 'تقييم جودة الإجابات', d: 'آليات آلية وبشرية لمراجعة دقة الاستجابات ومطابقتها للمقرر.' },
      { t: 'قياس الأثر التعليمي', d: 'إجراء دراسات تجريبية محكمة لقياس أثر المنظومة في التحصيل الدراسي.' }
    ];

    c.innerHTML = `
      <div class="scene-root">
        <div class="scene-header-block" style="display:flex;justify-content:space-between;align-items:flex-end;">
          <div>
            <div class="scene-tag">SCENE 19 · FUTURE ROADMAP</div>
            <h2 class="scene-title">مستقبل NOVA AI</h2>
          </div>
          <div style="display:flex;gap:10px;">
            <span class="badge-chip real">الوضع الحالي: نموذج أولي موثق</span>
            <span class="badge-chip sim">المرحلة القادمة: مقترحات تطويرية</span>
          </div>
        </div>

        <div class="roadmap-track">
          ${roadmap.map((r, i) => `
            <div class="glass-card roadmap-card future">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-family:var(--font-mono);color:var(--violet);font-weight:800;">STEP 0${i + 1}</span>
                <span class="badge-chip sim" style="font-size:11px;">تطوير مستقبلي</span>
              </div>
              <h3 style="margin:0;font-size:21px;color:var(--text-primary);">${r.t}</h3>
              <p style="margin:0;font-size:16px;line-height:1.6;color:var(--text-secondary);">${r.d}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    if (window.gsap) {
      gsap.from(c.querySelectorAll('.roadmap-card'), { scale: 0.94, opacity: 0, stagger: 0.08, duration: 0.55 });
    }
  }

  /* ========================================================================
     SCENE 20 — Cinematic Conclusion
     ======================================================================== */
  function renderS20(c) {
    c.innerHTML = `
      <div class="scene-root">
        <div class="conclusion-wrap">
          <img src="assets/images/qu-logo.png" alt="شعار جامعة القدس المفتوحة" style="width:110px;height:110px;object-fit:contain;filter:drop-shadow(0 0 22px rgba(101,231,255,0.4));">
          <div class="s01-hero-title" style="font-size:78px;text-align:center;">NOVA AI</div>
          <h2 style="margin:0;font-size:36px;color:var(--cyan-bright);">نحو تجربة تعلم نقال أكثر ذكاءً ومرونة</h2>
          <p class="glass-card cyan-accent" style="max-width:1120px;padding:24px 36px;font-size:23px;line-height:1.75;margin:6px 0;">
            «دمج التعلم النقال والذكاء الاصطناعي التوليدي والأتمتة والمحتوى التعليمي ضمن نموذج تطبيقي متكامل يدعم الوصول إلى المعرفة والتفاعل معها وفق سياق تعلم الطالب.»
          </p>

          <div style="display:flex;gap:28px;margin-top:8px;">
            <div class="glass-card" style="padding:14px 26px;">إعداد الطالب: <strong>خليل محسن خليل موسى</strong></div>
            <div class="glass-card" style="padding:14px 26px;">إشراف: <strong>د.م. عبدالعزيز عصام خليل</strong></div>
          </div>

          <div style="margin-top:12px;">
            <div style="font-size:42px;font-weight:900;color:var(--turquoise);">شكراً لحسن استماعكم</div>
            <div style="font-size:24px;color:var(--text-secondary);margin-top:4px;">المناقشة والأسئلة</div>
          </div>
        </div>
      </div>
    `;

    if (window.gsap) {
      gsap.from(c.querySelectorAll('.conclusion-wrap > *'), { y: 20, opacity: 0, stagger: 0.14, duration: 0.8 });
    }
  }

  function boot() {
    if (window.gsap) gsap.ticker.lagSmoothing(0);
    scaleStageToViewport();
    window.addEventListener('resize', scaleStageToViewport);
    initParticles();
    window.NovaControls.init();
    goTo(0);
  }

  document.addEventListener('DOMContentLoaded', boot);

  return {
    goTo,
    next,
    prev,
    replay,
    syncCinemaBeatUI,
    getCurrentIndex: () => currentIndex,
    getCurrentScene: () => window.NOVA_SCENES[currentIndex]
  };
})();

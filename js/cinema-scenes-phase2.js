/* ==========================================================================
   NOVA AI V3 — Phase 03: Visually Refined Cinematic Scenes 04–07
   Live Solution Flow, Typographic Identity Reveal, Distinct Objective Objects,
   and High-Impact Technology Ecosystem with Recognizable Vector Marks
   ========================================================================== */

window.NovaPhase2Scenes = (function () {
  /* Clean local vector marks for verified project technologies (Zero external assets) */
  const TECH_ICONS = {
    'HTML': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fb923c" stroke-width="2"><polygon points="4 3 20 3 18.5 18.5 12 21 5.5 18.5 4 3"/><polyline points="8 8 16 8 15.5 12 8.5 12 9 15.5 12 16.5 15 15.5"/></svg>`,
    'CSS': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><polygon points="4 3 20 3 18.5 18.5 12 21 5.5 18.5 4 3"/><path d="M8 8h8l-.5 4H9l.4 3.5 2.6 1 2.6-1"/></svg>`,
    'JavaScript': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 10v6a2 2 0 0 1-2 2M14 14c0-1 .8-2 2-2s2 .7 2 1.8c0 2-4 1.4-4 3.5 0 1 .9 1.7 2 1.7s2-.6 2-1.5"/></svg>`,
    'Python': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2"><path d="M12 3c-3 0-4 1.3-4 3v2h5v1H6c-2 0-3 1.5-3 4s1 4 3 4h2v-2.5c0-1.6 1.3-2.5 3-2.5h4c1.5 0 2-1 2-2.5V6c0-1.7-1.5-3-5-3z"/><circle cx="10" cy="5.5" r="0.8" fill="#60a5fa"/></svg>`,
    'Local API': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65e7ff" stroke-width="2"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1" fill="#56e3ae"/><circle cx="7" cy="17" r="1" fill="#65e7ff"/></svg>`,
    'Webhook': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f472b6" stroke-width="2"><circle cx="12" cy="6" r="3"/><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M10.5 8.5L7.5 14.5M13.5 8.5l3 6M9 17h6"/></svg>`,
    'n8n': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fb7185" stroke-width="2.1"><circle cx="5" cy="12" r="2.5"/><circle cx="12" cy="7" r="2.5"/><circle cx="12" cy="17" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.3 11l2.5-2.3M7.3 13l2.5 2.3M14.3 8.5l2.5 2.3M14.3 15.5l2.5-2.3"/></svg>`,
    'Google Drive': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2"><polygon points="9 4 15 4 21 15 15 15"/><polygon points="9 4 3 15 6 20 12 9"/><polygon points="6 20 18 20 21 15 9 15"/></svg>`,
    'n8n Data Tables': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/><line x1="3" y1="15" x2="21" y2="15"/></svg>`,
    'Google Gemini': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a58cff" stroke-width="2"><path d="M12 2c1.2 5.4 4.6 8.8 10 10-5.4 1.2-8.8 4.6-10 10-1.2-5.4-4.6-8.8-10-10 5.4-1.2 8.8-4.6 10-10z"/></svg>`,
    'Gmail': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>`
  };

  /* ========================================================================
     SCENE 04 — Proposed Solution (Living Spatial Pipeline Transformation)
     ======================================================================== */
  function renderS04(host) {
    let flowTimer = null;

    host.innerHTML = `
      <div class="p2-stage" id="s04-stage">
        <div class="p2-studio-ambient"></div>

        <header class="p2-top-header">
          <div>
            <div class="p2-kicker">SCENE 04 · PROPOSED SOLUTION</div>
            <h2 class="p2-title">الحل المقترح: NOVA AI</h2>
            <p class="p2-subtitle">رحلة متصلة تحوّل التشتت التعليمي إلى بيئة استرجاع ومعالجة ذكية واعية بالسياق</p>
          </div>

          <div class="p2-segmented lg-slide-track" id="s04-mode-tabs">
            <button type="button" class="p2-seg-btn" data-mode="before">قبل NOVA AI (التحديات)</button>
            <button type="button" class="p2-seg-btn is-active" data-mode="after">مع NOVA AI (التحول المتكامل)</button>
          </div>
        </header>

        <div class="s04-canvas">
          <!-- Animated SVG Connections & Traveling Data Signals -->
          <svg class="s04-svg" viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="s04-flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#65e7ff" stop-opacity="0.2"/>
                <stop offset="50%" stop-color="#8af5ff" stop-opacity="0.95"/>
                <stop offset="100%" stop-color="#56e3ae" stop-opacity="0.3"/>
              </linearGradient>
            </defs>

            <!-- Conceptual Halo Rings -->
            <circle cx="960" cy="495" r="245" fill="none" stroke="rgba(101, 231, 255, 0.12)" stroke-width="1.5" stroke-dasharray="6 10"></circle>

            <!-- Active Living Data Paths (After Mode) -->
            <path class="s04-stream lit" data-stream="after" d="M 1490 480 C 1340 480, 1220 480, 1110 490"></path>
            <path class="s04-stream lit" data-stream="after" d="M 960 250 L 960 365"></path>
            <path class="s04-stream lit" data-stream="after" d="M 810 490 C 690 490, 580 485, 455 485"></path>
            <path class="s04-stream lit" data-stream="after" d="M 455 545 C 690 675, 1190 675, 1490 545" style="stroke:rgba(86,227,174,0.85);"></path>

            <!-- Fragmented Chaos Paths (Before Mode) -->
            <line class="s04-stream chaos" data-stream="before" x1="460" y1="350" x2="960" y2="495" style="opacity:0;"></line>
            <line class="s04-stream chaos" data-stream="before" x1="1460" y1="350" x2="960" y2="495" style="opacity:0;"></line>
            <line class="s04-stream chaos" data-stream="before" x1="460" y1="680" x2="960" y2="495" style="opacity:0;"></line>
            <line class="s04-stream chaos" data-stream="before" x1="1460" y1="680" x2="960" y2="495" style="opacity:0;"></line>
          </svg>

          <!-- Traveling Luminous Data Packet -->
          <div class="s04-live-packet" id="s04-live-packet"></div>

          <!-- AFTER: 1. Right — Student & Smartphone UI Asset -->
          <div class="s04-entity s04-phone-unit lit" data-entity="phone" style="left:1625px;top:510px;">
            <div class="s04-mini-phone">
              <div class="s04-mini-notch"></div>
              <div class="s04-mini-screen">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:12px;font-weight:900;color:var(--cyan-bright);">NOVA AI</span>
                  <span style="font-size:10px;color:var(--turquoise);">● متصل</span>
                </div>
                <div class="s04-mini-q">ما الفرق بين التعلم النقال والإلكتروني؟</div>
                <div class="s04-mini-ans" id="s04-phone-ans">
                  <span style="color:var(--turquoise);font-weight:800;">✓ إجابة متكيفة:</span>
                  تعتمد على سياق الطالب ومصادر <code>Lecture-1.pdf</code>
                </div>
              </div>
            </div>
            <div style="text-align:center;margin-top:8px;">
              <div class="s04-entity-title" style="font-size:20px;">الطالب والهاتف الذكي</div>
              <div class="s04-entity-sub">واجهة تعلم نقال موحدة + السياق</div>
            </div>
          </div>

          <!-- AFTER: 2. Top-Center — Scattered Lecture PDFs -> Knowledge Storage -->
          <div class="s04-entity s04-docs-unit lit" data-entity="lectures" style="left:960px;top:245px;">
            <div class="s04-doc-stack">
              <div class="s04-doc-card"><span>PDF</span><strong>Lecture-1</strong></div>
              <div class="s04-doc-card"><span>PDF</span><strong>Lecture-2</strong></div>
              <div class="s04-doc-arrow">→</div>
              <div class="s04-db-rack">
                <div class="s04-db-bar"></div>
                <div class="s04-db-bar"></div>
                <span style="font-family:var(--font-mono);font-size:12px;color:#8af5ff;">nova_lectures</span>
              </div>
            </div>
            <div style="text-align:center;margin-top:6px;">
              <div class="s04-entity-title" style="font-size:19px;">المحاضرات وقاعدة المعرفة</div>
              <div class="s04-entity-sub">ملفات Google Drive ← سجلات قابلة للاسترجاع</div>
            </div>
          </div>

          <!-- AFTER: 3. Center — n8n Automation & Orchestration Hub -->
          <div class="s04-core" id="s04-core" style="left:960px;top:495px;">
            <div class="s04-core-ring"></div>
            <strong>NOVA AI</strong>
            <span>محرك الأتمتة n8n</span>
            <div style="font-size:12px;font-weight:700;color:#042542;margin-top:4px;">تنسيق الطلب واسترجاع المعرفة</div>
          </div>

          <!-- AFTER: 4. Left — Gemini Intelligent Processing Core -->
          <div class="s04-entity s04-ai-unit lit" data-entity="gemini" style="left:295px;top:510px;">
            <div class="s04-gemini-orb">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#e9d5ff" stroke-width="1.8"><path d="M12 2c1.2 5.4 4.6 8.8 10 10-5.4 1.2-8.8 4.6-10 10-1.2-5.4-4.6-8.8-10-10 5.4-1.2 8.8-4.6 10-10z"/></svg>
            </div>
            <div>
              <div class="s04-entity-title">Gemini AI</div>
              <div class="s04-entity-sub">معالجة السؤال وصياغة الرد بالسياق</div>
              <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
                <span class="badge-chip" style="font-size:11px;">شرح</span>
                <span class="badge-chip real" style="font-size:11px;">تلخيص</span>
                <span class="badge-chip sim" style="font-size:11px;">اختبار</span>
              </div>
            </div>
          </div>

          <!-- BEFORE: Scattered Fragmented Challenges -->
          <div class="s04-chaos-chip" data-chaos="0" style="left:450px;top:350px;">📄 تنقل متكرر بين ملفات المحاضرات</div>
          <div class="s04-chaos-chip" data-chaos="1" style="left:1470px;top:350px;">🔍 صعوبة الوصول إلى المعلومات الدقيقة</div>
          <div class="s04-chaos-chip" data-chaos="2" style="left:450px;top:680px;">⏱ اختلاف ظروف التعلم والوقت المتاح</div>
          <div class="s04-chaos-chip" data-chaos="3" style="left:1470px;top:680px;">📶 تفاوت جودة الاتصال بالشبكة</div>

          <!-- Unified Outcomes -->
          <div class="s04-outcome-pill" data-outcome style="left:410px;top:245px;">✓ واجهة تعلم نقال موحدة</div>
          <div class="s04-outcome-pill" data-outcome style="left:1510px;top:245px;">✓ تنظيم المحتوى التعليمي واسترجاعه</div>
          <div class="s04-outcome-pill" data-outcome style="left:960px;top:735px;">✓ مساعد ذكي يستفيد من سياق التعلم</div>
        </div>

        <div class="s04-bottom-quote">
          <p>«يقوم مشروع NOVA AI على دمج واجهة تعلم نقال متجاوبة مع محرك أتمتة ذكي، يعمل على استقبال طلبات الطالب واسترجاع المحتوى التعليمي المناسب ومعالجته وإعادة الإجابة إليه.»</p>
          <span class="badge-chip sim" style="white-space:nowrap;font-size:14px;">تصور مفاهيمي متكامل · دون ادعاء قياس أثر تجريبي</span>
        </div>
      </div>
    `;

    const tabsWrap = host.querySelector('#s04-mode-tabs');
    const tabBtns = host.querySelectorAll('#s04-mode-tabs .p2-seg-btn');
    const pkt = host.querySelector('#s04-live-packet');

    const runPacketLoop = (active) => {
      if (flowTimer) { clearInterval(flowTimer); flowTimer = null; }
      if (!active || !pkt || !window.gsap || document.body.classList.contains('reduced-effects')) {
        if (pkt) pkt.style.opacity = '0';
        return;
      }
      const waypoints = [
        { x: 1490, y: 480 },
        { x: 960, y: 495 },
        { x: 960, y: 260 },
        { x: 960, y: 495 },
        { x: 380, y: 495 },
        { x: 960, y: 635 },
        { x: 1490, y: 540 }
      ];
      const playLoop = () => {
        gsap.killTweensOf(pkt);
        const tl = gsap.timeline();
        tl.set(pkt, { left: waypoints[0].x, top: waypoints[0].y, opacity: 1, scale: 1 });
        for (let i = 1; i < waypoints.length; i++) {
          tl.to(pkt, { left: waypoints[i].x, top: waypoints[i].y, duration: 0.52, ease: 'power1.inOut' });
        }
        tl.to(pkt, { opacity: 0, duration: 0.25 });
      };
      playLoop();
      flowTimer = setInterval(playLoop, 3800);
    };

    const applyState = (mode, animate = true) => {
      tabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.mode === mode));
      const activeBtn = host.querySelector('#s04-mode-tabs .p2-seg-btn.is-active');
      window.NovaLiquidGlass?.updateGlowSlide(tabsWrap, activeBtn);

      const isAfter = mode === 'after';
      const entEls = host.querySelectorAll('.s04-entity');
      const chaosEls = host.querySelectorAll('.s04-chaos-chip');
      const outcomes = host.querySelectorAll('[data-outcome]');
      const afterLines = host.querySelectorAll('[data-stream="after"]');
      const beforeLines = host.querySelectorAll('[data-stream="before"]');
      const core = host.querySelector('#s04-core');

      runPacketLoop(isAfter);

      if (window.gsap && animate && !document.body.classList.contains('reduced-effects')) {
        gsap.killTweensOf([chaosEls, beforeLines, entEls, afterLines, outcomes, core]);
        gsap.to(chaosEls, { opacity: isAfter ? 0 : 1, scale: isAfter ? 0.85 : 1, duration: 0.42, stagger: 0.04, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(beforeLines, { opacity: isAfter ? 0 : 0.85, duration: 0.38, overwrite: 'auto' });
        gsap.to(entEls, { opacity: isAfter ? 1 : 0, scale: isAfter ? 1 : 0.92, duration: 0.45, stagger: 0.04, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(afterLines, { opacity: isAfter ? 0.95 : 0.08, duration: 0.4, overwrite: 'auto' });
        gsap.to(outcomes, { opacity: isAfter ? 1 : 0, y: isAfter ? 0 : 14, duration: 0.45, stagger: 0.06, delay: isAfter ? 0.12 : 0, overwrite: 'auto' });
        gsap.to(core, { scale: isAfter ? 1.02 : 0.82, opacity: isAfter ? 1 : 0.55, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      } else {
        if (window.gsap) gsap.killTweensOf([chaosEls, beforeLines, entEls, afterLines, outcomes, core]);
        chaosEls.forEach(el => { el.style.opacity = isAfter ? '0' : '1'; });
        beforeLines.forEach(el => { el.style.opacity = isAfter ? '0' : '0.85'; });
        entEls.forEach(el => { el.style.opacity = isAfter ? '1' : '0'; });
        afterLines.forEach(el => { el.style.opacity = isAfter ? '0.95' : '0.08'; });
        outcomes.forEach(el => { el.style.opacity = isAfter ? '1' : '0'; });
      }
    };

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        applyState(btn.dataset.mode, true);
        window.NovaControls.playTick('focus');
      });
    });

    applyState('before', false);
    const tId = setTimeout(() => applyState('after', true), 650);
    window.NovaLiquidGlass?.attachAll(host);

    return () => {
      clearTimeout(tId);
      if (flowTimer) clearInterval(flowTimer);
    };
  }

  /* ========================================================================
     SCENE 05 — NOVA AI Identity (Cinematic Typographic Lockup — Minimal & Sharp)
     ======================================================================== */
  function renderS05(host) {
    const letters = [
      { ch: 'N', en: 'Next-Generation', ar: 'الجيل القادم من أدوات التعلم الجامعي' },
      { ch: 'O', en: 'Open', ar: 'منظومة مفتوحة قابلة للتطوير والتكامل' },
      { ch: 'V', en: 'Virtual', ar: 'مساعد افتراضي يرافق الطالب أينما كان' },
      { ch: 'A', en: 'Assistant', ar: 'مساعد تعليمي يستجيب بمرونة لسؤال الطالب' }
    ];

    host.innerHTML = `
      <div class="p2-stage s05-stage">
        <div class="p2-studio-ambient"></div>
        <div class="s05-beam"></div>

        <header class="p2-top-header" style="justify-content:center;text-align:center;">
          <div>
            <div class="p2-kicker" style="text-align:center;">SCENE 05 · NOVA AI IDENTITY</div>
            <h2 class="p2-title">لماذا NOVA AI؟</h2>
            <p class="p2-subtitle" style="margin:6px auto 0;">الهوية التسموية المعتمدة للمشروع ودلالة كل حرف في المنظومة</p>
          </div>
        </header>

        <div class="s05-lockup s05-typo-stage" id="s05-lockup">
          <div class="s05-sweep-ribbon" id="s05-sweep-ribbon"></div>
          ${letters.map((l, idx) => `
            <button type="button" class="s05-letter-btn s05-typo-letter lg-btn ${idx === 0 ? 'is-active' : ''}" data-idx="${idx}" data-persistent="true">
              <div class="s05-glyph">${l.ch}</div>
              <div class="s05-en">${l.en}</div>
              <div class="s05-ar">${l.ar}</div>
            </button>
          `).join('')}

          <div class="s05-ai-divider">·</div>

          <div class="s05-ai-pill s05-typo-ai">
            <div class="s05-glyph">AI</div>
            <div class="s05-en" style="color:var(--turquoise);">Artificial Intelligence</div>
            <div class="s05-ar">الذكاء الاصطناعي التوليدي</div>
          </div>
        </div>

        <div class="s05-banner" id="s05-banner">
          <div class="s05-banner-en">Next-Generation Open Virtual Assistant · AI (Artificial Intelligence)</div>
          <div class="s05-banner-ar">المساعد الافتراضي المفتوح من الجيل القادم · الذكاء الاصطناعي</div>
        </div>
      </div>
    `;

    const letterBtns = host.querySelectorAll('.s05-letter-btn');
    letterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        letterBtns.forEach(x => x.classList.remove('is-active'));
        btn.classList.add('is-active');
        window.NovaControls.playTick('focus');
      });
    });

    if (window.gsap && !document.body.classList.contains('reduced-effects')) {
      gsap.fromTo(host.querySelectorAll('.s05-letter-btn, .s05-ai-pill'),
        { y: 26, scale: 0.88, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          stagger: 0.09,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
      gsap.fromTo(host.querySelector('#s05-banner'),
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          delay: 0.34,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
      const ribbon = host.querySelector('#s05-sweep-ribbon');
      if (ribbon) {
        gsap.fromTo(ribbon, { left: '-25%', opacity: 0 }, { left: '115%', opacity: 0.85, duration: 1.25, delay: 0.25, ease: 'power2.inOut' });
      }
    }

    window.NovaLiquidGlass?.attachAll(host);
  }

  /* ========================================================================
     SCENE 06 — Project Objectives (5 Distinct Realistic Visual Objects)
     ======================================================================== */
  function renderS06(host) {
    const objs = [
      {
        id: 'obj1',
        wx: 620, wy: 430,
        camX: 780, camY: 460, zoom: 1.58,
        capPos: 'pos-right',
        tag: 'الهدف الأول · تجربة الطالب',
        title: 'واجهة عربية متجاوبة مع الهاتف',
        desc: 'تصميم واجهة عربية متجاوبة مع الهاتف لإعداد تفضيلات التعلم وإرسال الأسئلة.',
        renderObj: () => `
          <div class="obj-phone-mock">
            <div class="obj-phone-notch"></div>
            <div class="obj-phone-screen">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:13px;font-weight:900;color:var(--cyan-bright);">NOVA AI</span>
                <span style="font-size:10px;color:var(--turquoise);">RTL Mobile</span>
              </div>
              <div style="padding:7px 10px;border-radius:10px;background:rgba(52,199,255,0.14);font-size:12px;color:#e6f6ff;">📍 المكان · ⏱ الوقت · 📶 الاتصال</div>
              <div style="display:flex;gap:5px;justify-content:center;">
                <span style="padding:3px 7px;border-radius:8px;background:rgba(101,231,255,0.22);font-size:11px;color:#fff;">اشرح لي</span>
                <span style="padding:3px 7px;border-radius:8px;background:rgba(16,44,82,0.8);font-size:11px;color:#b9d0e4;">لخص لي</span>
                <span style="padding:3px 7px;border-radius:8px;background:rgba(16,44,82,0.8);font-size:11px;color:#b9d0e4;">اختبرني</span>
              </div>
              <div style="padding:9px;border-radius:10px;background:rgba(16,44,82,0.85);font-size:12px;color:#b9d0e4;border:1px solid rgba(101,231,255,0.25);">اكتب سؤالك التعليمي هنا...</div>
            </div>
          </div>
        `
      },
      {
        id: 'obj2',
        wx: 1780, wy: 430,
        camX: 1620, camY: 460, zoom: 1.58,
        capPos: 'pos-left',
        tag: 'الهدف الثاني · تغذية المعرفة',
        title: 'مزامنة محتوى المحاضرات من Drive',
        desc: 'إنشاء مسار لمزامنة محتوى المحاضرات من Google Drive وتجهيزه للاسترجاع.',
        renderObj: () => `
          <div class="obj-drive-sync-scene">
            <div class="obj-drive-folder">
              ${TECH_ICONS['Google Drive']}
              <span>مجلد Google Drive</span>
            </div>
            <div class="obj-pdf-stack">
              <div class="obj-pdf-sheet"><span>PDF</span><strong>Lecture-1.pdf</strong></div>
              <div class="obj-pdf-sheet"><span>PDF</span><strong>Lecture-2.pdf</strong></div>
            </div>
            <div class="obj-table-pill">${TECH_ICONS['n8n Data Tables']} <code>nova_lectures</code></div>
          </div>
        `
      },
      {
        id: 'obj3',
        wx: 1800, wy: 910,
        camX: 1630, camY: 850, zoom: 1.58,
        capPos: 'pos-left',
        tag: 'الهدف الثالث · الوكيل الذكي',
        title: 'ربط الوكيل بـ Gemini والذاكرة والبحث',
        desc: 'ربط وكيل تعليمي بنموذج Gemini وذاكرة محادثة وأداة بحث في المحاضرات.',
        renderObj: () => `
          <div class="obj-agent-triad">
            <div class="obj-agent-hub">
              <span>🤖</span>
              <strong>AI Agent</strong>
            </div>
            <div class="obj-agent-satellites">
              <span class="badge-chip">${TECH_ICONS['Google Gemini']} Gemini</span>
              <span class="badge-chip real">🧠 Simple Memory</span>
              <span class="badge-chip sim">🔎 Lecture Search</span>
            </div>
          </div>
        `
      },
      {
        id: 'obj4',
        wx: 1200, wy: 1030,
        camX: 1200, camY: 890, zoom: 1.55,
        capPos: 'pos-top-center',
        tag: 'الهدف الرابع · المعمارية المعيارية',
        title: 'مكونات مستقلة للتذكيرات والبحث والهاتف',
        desc: 'إتاحة مكونات مستقلة للتذكيرات التعليمية والبحث والتعامل مع طلبات الهاتف.',
        renderObj: () => `
          <div class="obj-modular-row">
            <div class="obj-mini-module"><span>📅</span><strong>التقويم والتذكيرات</strong><small>Gmail + Wait</small></div>
            <div class="obj-mini-module"><span>🔎</span><strong>أداة البحث</strong><small>Lecture Search</small></div>
            <div class="obj-mini-module"><span>📱</span><strong>طلبات الهاتف</strong><small>Mobile Agent</small></div>
          </div>
        `
      },
      {
        id: 'obj5',
        wx: 600, wy: 910,
        camX: 770, camY: 850, zoom: 1.58,
        capPos: 'pos-right',
        tag: 'الهدف الخامس · الأمانة العلمية',
        title: 'توثيق التنفيذات والاختبار وحدود النسخة',
        desc: 'توثيق التنفيذات والاختبار الفعلي وعرض حدود النسخة الحالية.',
        renderObj: () => `
          <div class="obj-monitor-frame">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="badge-chip real">✓ سجل التنفيذات الموثقة</span>
              <span style="font-family:var(--font-mono);font-size:12px;color:var(--cyan);">5 Published</span>
            </div>
            <div style="font-family:var(--font-mono);font-size:13px;color:#ccf7e7;direction:ltr;line-height:1.6;">
              ID#49 · ID#65 · ID#110 · ID#129 · ID#140
            </div>
            <div style="margin-top:8px;font-size:12px;color:#fde68a;border-top:1px solid rgba(142,220,255,0.16);padding-top:6px;">
              الشفافية البحثية: توثيق حدود النسخة الحالية
            </div>
          </div>
        `
      }
    ];

    let activeIdx = -1;

    host.innerHTML = `
      <div class="p2-stage">
        <div id="phase2-world-viewport">
          <div id="phase2-world">
            <svg class="p2-world-svg" viewBox="0 0 2400 1350">
              <circle cx="1200" cy="675" r="395" fill="none" stroke="rgba(101, 231, 255, 0.16)" stroke-width="2" stroke-dasharray="8 12"></circle>
              ${objs.map(o => `
                <line class="s04-stream" data-obj-line="${o.id}" x1="1200" y1="675" x2="${o.wx}" y2="${o.wy}"></line>
              `).join('')}
            </svg>

            <div class="s04-core" style="left:1200px;top:675px;width:225px;height:225px;">
              <strong>NOVA AI</strong>
              <span>أهداف المشروع الخمسة</span>
            </div>

            ${objs.map((o, i) => `
              <div class="p2-world-obj" data-obj-idx="${i}" data-obj-id="${o.id}" style="left:${o.wx}px;top:${o.wy}px;">
                ${o.renderObj()}
                <div style="text-align:center;margin-top:10px;">
                  <span class="badge-chip" style="font-size:14px;">الهدف ${i + 1} · ${o.title}</span>
                </div>
              </div>
            `).join('')}
          </div>

          <header class="p2-top-header">
            <div>
              <div class="p2-kicker">SCENE 06 · PROJECT OBJECTIVES</div>
              <h2 class="p2-title">أهداف المشروع</h2>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <button type="button" class="lg-btn" id="s06-overview-btn">النظرة العامة</button>
              <button type="button" class="primary-btn lg-btn" id="s06-next-btn">استكشاف الهدف التالي ←</button>
            </div>
          </header>

          <div class="cinema-caption-overlay pos-left" id="s06-caption" style="opacity:0;pointer-events:none;">
            <div class="cinema-caption-inner">
              <div class="cinema-caption-tag" id="s06-cap-tag"></div>
              <h3 class="cinema-caption-title" id="s06-cap-title" style="font-size:42px;"></h3>
              <p class="cinema-caption-body" id="s06-cap-body" style="font-size:26px;"></p>
            </div>
          </div>
        </div>
      </div>
    `;

    const viewport = host.querySelector('#phase2-world-viewport');
    const world = host.querySelector('#phase2-world');

    window.NovaCamera.attach(viewport, world, {
      worldWidth: 2400,
      worldHeight: 1350,
      isCinemaWorld: false,
      initialX: 1200,
      initialY: 675,
      initialZoom: 1
    });
    window.NovaLens.bindWorldSource(world);

    const objEls = host.querySelectorAll('.p2-world-obj');
    const lines = host.querySelectorAll('[data-obj-line]');
    const cap = host.querySelector('#s06-caption');

    const focusObjective = (idx) => {
      activeIdx = idx;
      const isOverview = idx < 0 || idx >= objs.length;

      if (isOverview) {
        activeIdx = -1;
        window.NovaCamera.moveTo(1200, 675, 1, { duration: 1.1 });
        objEls.forEach(el => { el.classList.remove('dim', 'focused'); });
        lines.forEach(l => l.classList.remove('lit'));
        if (window.gsap) gsap.to(cap, { opacity: 0, duration: 0.3 });
        else cap.style.opacity = '0';
        return;
      }

      const target = objs[idx];
      objEls.forEach((el, j) => {
        el.classList.toggle('focused', j === idx);
        el.classList.toggle('dim', j !== idx);
      });
      lines.forEach(l => l.classList.toggle('lit', l.dataset.objLine === target.id));

      window.NovaCamera.moveTo(target.camX, target.camY, target.zoom, { duration: 1.15 });

      cap.className = `cinema-caption-overlay ${target.capPos}`;
      host.querySelector('#s06-cap-tag').textContent = target.tag;
      host.querySelector('#s06-cap-title').textContent = target.title;
      host.querySelector('#s06-cap-body').textContent = target.desc;

      if (window.gsap) gsap.to(cap, { opacity: 1, duration: 0.45, delay: 0.25 });
      else cap.style.opacity = '1';
      window.NovaControls.playTick('focus');
    };

    objEls.forEach(el => {
      el.addEventListener('click', () => focusObjective(parseInt(el.dataset.objIdx, 10)));
    });
    host.querySelector('#s06-overview-btn').addEventListener('click', () => focusObjective(-1));
    host.querySelector('#s06-next-btn').addEventListener('click', () => {
      if (activeIdx < objs.length - 1) focusObjective(activeIdx + 1);
      else focusObjective(-1);
    });

    window.NovaLiquidGlass?.attachAll(host);
  }

  /* ========================================================================
     SCENE 07 — Technologies & Tools Ecosystem (Large Projector-Readable Logos)
     ======================================================================== */
  function renderS07(host) {
    const groups = [
      {
        id: 'ux',
        wx: 560, wy: 430, camX: 740, camY: 460, zoom: 1.44, capPos: 'pos-right',
        title: 'تجربة المستخدم', en: 'User Experience',
        accent: 'rgba(96, 165, 250, 0.45)',
        tools: ['HTML', 'CSS', 'JavaScript'],
        desc: 'بناء واجهة التعلم النقال العربية المتجاوبة لإعداد تفضيلات السياق وطرح الأسئلة وعرض الإجابات.',
        links: ['comm']
      },
      {
        id: 'comm',
        wx: 560, wy: 845, camX: 745, camY: 810, zoom: 1.44, capPos: 'pos-right',
        title: 'الاتصال المحلي والربط', en: 'Local Communication',
        accent: 'rgba(244, 114, 182, 0.45)',
        tools: ['Python', 'Local API', 'Webhook'],
        desc: 'تشغيل الخادم المحلي عبر Python (127.0.0.1:8080) وربط الواجهة بنقاط Webhook لاستقبال الطلبات.',
        links: ['ux', 'n8n']
      },
      {
        id: 'n8n',
        wx: 1200, wy: 600, camX: 1200, camY: 695, zoom: 1.15, capPos: 'pos-bottom-center',
        title: 'تنسيق المسارات', en: 'Workflow Orchestration',
        accent: 'rgba(251, 113, 133, 0.55)',
        tools: ['n8n'],
        desc: 'المحرك المركزي لتنسيق مسارات العمل الخمسة المنشورة وربط الخدمات والأتمتة ومعالجة الشروط.',
        links: ['comm', 'storage', 'gemini', 'followup']
      },
      {
        id: 'storage',
        wx: 1835, wy: 400, camX: 1655, camY: 440, zoom: 1.44, capPos: 'pos-left',
        title: 'المحتوى والتخزين', en: 'Content & Storage',
        accent: 'rgba(52, 211, 153, 0.45)',
        tools: ['Google Drive', 'n8n Data Tables'],
        desc: 'مصدر ملفات المحاضرات في Google Drive وحفظ السجلات المعالجة في جدول nova_lectures للاسترجاع.',
        links: ['n8n']
      },
      {
        id: 'gemini',
        wx: 1845, wy: 645, camX: 1665, camY: 650, zoom: 1.44, capPos: 'pos-left',
        title: 'الذكاء التوليدي', en: 'Generative Intelligence',
        accent: 'rgba(165, 140, 255, 0.52)',
        tools: ['Google Gemini'],
        desc: 'معالجة الأسئلة وصياغة الاستجابات التعليمية العربية المتكيفة اعتماداً على السياق والمحاضرات.',
        links: ['n8n']
      },
      {
        id: 'followup',
        wx: 1820, wy: 885, camX: 1640, camY: 835, zoom: 1.44, capPos: 'pos-left',
        title: 'المتابعة التعليمية', en: 'Educational Follow-up',
        accent: 'rgba(251, 191, 36, 0.45)',
        tools: ['Gmail'],
        desc: 'دعم إرسال التذكيرات التعليمية الفورية والمؤجلة للطالب عبر مسار Smart Reminders.',
        links: ['n8n']
      }
    ];

    const connections = [
      ['ux', 'comm'],
      ['comm', 'n8n'],
      ['n8n', 'storage'],
      ['n8n', 'gemini'],
      ['n8n', 'followup']
    ];

    const findG = (id) => groups.find(g => g.id === id);

    host.innerHTML = `
      <div class="p2-stage">
        <div id="phase2-world-viewport">
          <div id="phase2-world">
            <svg class="p2-world-svg" viewBox="0 0 2400 1350">
              ${connections.map(([a, b]) => {
                const ga = findG(a), gb = findG(b);
                return `<line class="s04-stream" data-conn="${a}-${b}" x1="${ga.wx}" y1="${ga.wy}" x2="${gb.wx}" y2="${gb.wy}"></line>`;
              }).join('')}
            </svg>

            ${groups.map(g => `
              <div class="p2-world-obj tech-cluster-node tech-cluster-lg" data-group-id="${g.id}" style="left:${g.wx}px;top:${g.wy}px;border-color:${g.accent};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;">
                  <strong style="font-size:28px;color:#ffffff;">${g.title}</strong>
                  <span style="font-family:var(--font-mono);font-size:13px;color:var(--cyan);direction:ltr;">${g.en}</span>
                </div>
                <div class="tech-badge-row">
                  ${g.tools.map(t => `<span class="tech-pill-btn tech-pill-lg">${TECH_ICONS[t] || ''}<span>${t}</span></span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          <header class="p2-top-header">
            <div>
              <div class="p2-kicker">SCENE 07 · TECHNOLOGIES ECOSYSTEM</div>
              <h2 class="p2-title">الأدوات والتقنيات المستخدمة</h2>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <button type="button" class="lg-btn" id="s07-overview-btn">العودة للنظرة العامة</button>
            </div>
          </header>

          <div class="cinema-caption-overlay pos-left" id="s07-caption" style="opacity:0;pointer-events:none;">
            <div class="cinema-caption-inner">
              <div class="cinema-caption-tag" id="s07-cap-tag"></div>
              <h3 class="cinema-caption-title" id="s07-cap-title" style="font-size:40px;"></h3>
              <p class="cinema-caption-body" id="s07-cap-body" style="font-size:25px;"></p>
            </div>
          </div>
        </div>
      </div>
    `;

    const viewport = host.querySelector('#phase2-world-viewport');
    const world = host.querySelector('#phase2-world');
    window.NovaCamera.attach(viewport, world, {
      worldWidth: 2400,
      worldHeight: 1350,
      isCinemaWorld: false,
      initialX: 1200,
      initialY: 675,
      initialZoom: 1.08
    });
    window.NovaLens.bindWorldSource(world);

    const groupEls = host.querySelectorAll('[data-group-id]');
    const lineEls = host.querySelectorAll('[data-conn]');
    const cap = host.querySelector('#s07-caption');

    const focusGroup = (id) => {
      if (!id) {
        window.NovaCamera.moveTo(1200, 675, 1.08, { duration: 1.05 });
        groupEls.forEach(el => el.classList.remove('dim', 'focused'));
        lineEls.forEach(l => l.classList.remove('lit'));
        if (window.gsap) gsap.to(cap, { opacity: 0, duration: 0.3 });
        else cap.style.opacity = '0';
        return;
      }

      const g = findG(id);
      if (!g) return;
      const related = new Set([id, ...g.links]);

      groupEls.forEach(el => {
        const gid = el.dataset.groupId;
        el.classList.toggle('focused', gid === id);
        el.classList.toggle('dim', !related.has(gid));
      });
      lineEls.forEach(l => {
        const [a, b] = l.dataset.conn.split('-');
        l.classList.toggle('lit', a === id || b === id);
      });

      window.NovaCamera.moveTo(g.camX, g.camY, g.zoom, { duration: 1.1 });

      cap.className = `cinema-caption-overlay ${g.capPos}`;
      cap.style.maxWidth = g.capPos === 'pos-bottom-center' ? '740px' : '';
      host.querySelector('#s07-cap-tag').textContent = g.tools.join(' · ');
      host.querySelector('#s07-cap-title').textContent = g.title;
      host.querySelector('#s07-cap-body').textContent = g.desc;

      if (window.gsap) gsap.to(cap, { opacity: 1, duration: 0.45, delay: 0.25 });
      else cap.style.opacity = '1';
      window.NovaControls.playTick('focus');
    };

    const techRoles = {
      'HTML': 'هيكلة واجهة التعلم النقال العربية وعناصر الإدخال والاختيار.',
      'CSS': 'تنسيق الواجهة المتجاوبة مع شاشات الهواتف وأوضاع العرض.',
      'JavaScript': 'إدارة تفاعل الطالب وإرسال المتغيرات السياقية وعرض الردود.',
      'Python': 'تشغيل الخادم المحلي (127.0.0.1:8080) لاستضافة الواجهة.',
      'Local API': 'جسر الاتصال المحلي بين الواجهة الأمامية ومسارات الأتمتة.',
      'Webhook': 'بوابة استقبال الطلبات وإعادة الاستجابات عبر POST.',
      'n8n': 'تنسيق المسارات الخمسة المنشورة وربط الخدمات والشروط.',
      'Google Drive': 'مستودع ملفات المحاضرات التعليمية المصدرية (PDF).',
      'n8n Data Tables': 'تخزين سجلات المحاضرات المهيكلة في جدول nova_lectures.',
      'Google Gemini': 'معالجة الأسئلة وصياغة الشروحات والملخصات والأسئلة.',
      'Gmail': 'إرسال التذكيرات التعليمية الفورية والمؤجلة للطالب.'
    };

    host.querySelectorAll('.tech-pill-btn').forEach(pill => {
      pill.style.cursor = 'pointer';
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        const grpEl = pill.closest('[data-group-id]');
        const gid = grpEl?.dataset.groupId;
        focusGroup(gid);
        host.querySelectorAll('.tech-pill-btn').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const tName = pill.textContent.trim();
        if (techRoles[tName]) {
          host.querySelector('#s07-cap-tag').textContent = `${findG(gid).title} · ${tName}`;
          host.querySelector('#s07-cap-title').textContent = tName;
          host.querySelector('#s07-cap-body').textContent = techRoles[tName];
        }
      });
    });

    groupEls.forEach(el => {
      el.addEventListener('click', () => {
        host.querySelectorAll('.tech-pill-btn').forEach(p => p.classList.remove('active'));
        focusGroup(el.dataset.groupId);
      });
    });
    host.querySelector('#s07-overview-btn').addEventListener('click', () => {
      host.querySelectorAll('.tech-pill-btn').forEach(p => p.classList.remove('active'));
      focusGroup(null);
    });

    window.NovaLiquidGlass?.attachAll(host);
  }

  return {
    renderS04,
    renderS05,
    renderS06,
    renderS07
  };
})();

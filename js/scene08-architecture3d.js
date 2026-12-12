/* ==========================================================================
   NOVA AI V3 — Phase 02: Scene 08 Interactive Three.js 3D Architecture
   Conceptual 6-Layer Assembly + Genuine Exploded View + 5 Real Workflows
   ========================================================================== */

window.NovaScene08Arch3D = (function () {
  const LAYERS = [
    {
      id: 'mobile',
      num: 1,
      ar: 'واجهة الطالب والتعلم النقال',
      en: 'Student Mobile Interface',
      color: 0x65e7ff,
      assembledY: 2.05,
      explodedY: 3.65,
      offsetX: 0,
      desc: 'واجهة عربية متجاوبة تعمل على الهاتف عبر خادم محلي، يحدد منها الطالب مكانه ومستواه ووقته وحالة اتصاله وهدف التعلم قبل طرح السؤال.',
      relation: 'ترسل الطلب السياقي إلى Local API ثم Webhook، وتستقبل الإجابة المنسقة مع أسماء المحاضرات.'
    },
    {
      id: 'api',
      num: 2,
      ar: 'طبقة الاتصال المحلي وWebhook',
      en: 'Local API & Webhook',
      color: 0x34c7ff,
      assembledY: 1.25,
      explodedY: 2.2,
      offsetX: -0.3,
      desc: 'تستقبل طلبات POST من واجهة الطالب المحلية (127.0.0.1:8080) وتمررها بأمان إلى مسارات الأتمتة داخل n8n.',
      relation: 'بوابة الدخول والخروج بين واجهة الطالب ومنصة تنسيق المسارات n8n.'
    },
    {
      id: 'n8n',
      num: 3,
      ar: 'منصة تنسيق المسارات n8n',
      en: 'n8n Workflow Orchestration (5 Workflows)',
      color: 0x56e3ae,
      assembledY: 0.42,
      explodedY: 0.72,
      offsetX: 0,
      desc: 'النواة المنسّقة للمسارات الخمسة المنشورة (Published): مزامنة المحاضرات، تطوير المساعد، التذكيرات، البحث، ووكيل التعلم النقال — وليست خطاً تسلسلياً إجبارياً واحداً.',
      relation: 'تربط بين طلبات الطالب، مخزن المحاضرات، نموذج Gemini، وخدمة Gmail.'
    },
    {
      id: 'storage',
      num: 4,
      ar: 'قاعدة المعرفة وتخزين المحاضرات',
      en: 'Google Drive & n8n Data Tables',
      color: 0x38bdf8,
      assembledY: -0.4,
      explodedY: -0.75,
      offsetX: 0.35,
      desc: 'تستورد ملفات PDF من Google Drive مسبقاً عبر Lecture Sync وتخزنها مهيكلة داخل جدول nova_lectures للاسترجاع دون Vector DB.',
      relation: 'تغذي مسار البحث وأداة الوكيل بمقاطع المحاضرات المعتمدة.'
    },
    {
      id: 'gemini',
      num: 5,
      ar: 'الذكاء الاصطناعي التوليدي (Gemini)',
      en: 'Google Gemini Generative AI',
      color: 0xa58cff,
      assembledY: -1.25,
      explodedY: -2.25,
      offsetX: -0.25,
      desc: 'يعالج سؤال الطالب وسياقه ومقاطع المحاضرات المسترجعة لصياغة شرح أو ملخص أو سؤال اختبار باللغة العربية.',
      relation: 'يتفاعل مع وكيل التعلم النقال ووكيل المحادثة، ويعتمد على توفر الاتصال السحابي.'
    },
    {
      id: 'output',
      num: 6,
      ar: 'الاستجابة التعليمية والتذكيرات',
      en: 'Educational Response & Gmail Reminders',
      color: 0xfbbf24,
      assembledY: -2.05,
      explodedY: -3.75,
      offsetX: 0.2,
      desc: 'تعيد الإجابة المنسقة إلى شاشة الهاتف عبر Respond to Webhook، وتدعم مسار Smart Reminders المستقل لإرسال تذكيرات عبر Gmail.',
      relation: 'تمثل المخرج التعليمي المباشر للطالب ومتابعة المذاكرة لاحقاً.'
    }
  ];

  const WORKFLOWS = [
    { sceneIdx: 8, name: 'NOVA AI – Lecture Sync', ar: '1. مزامنة المحاضرات', badge: 'ID#49 · 1.088s' },
    { sceneIdx: 9, name: 'NOVA AI – Agent Development', ar: '2. تطوير المساعد الذكي', badge: 'ID#110 · 7.368s' },
    { sceneIdx: 10, name: 'NOVA AI – Smart Reminders', ar: '3. التذكيرات الذكية', badge: 'ID#129 · 164ms' },
    { sceneIdx: 11, name: 'NOVA AI – Lecture Search Tool', ar: '4. أداة البحث في المحاضرات', badge: 'ID#140 · 97ms' },
    { sceneIdx: 12, name: 'NOVA AI – Mobile Learning Agent', ar: '5. وكيل التعلم النقال', badge: 'ID#65 · 4.928s' }
  ];

  function render(host) {
    let rafId = null;
    let renderer = null;
    let scene = null;
    let camera = null;
    let layerGroups = [];
    let filaments = [];
    let selectedIdx = -1; // -1 = overview
    let explodeProgress = 0; // 0 = assembled, 1 = exploded
    let isDragging = false;
    let dragStart = { x: 0, y: 0 };
    let orbitYaw = -0.38;
    let orbitPitch = 0.24;
    let targetCamPos = { x: -4.2, y: 2.2, z: 10.6 };
    let lookTarget = { x: 0, y: 0.1, z: 0 };
    let webglActive = false;

    host.innerHTML = `
      <div class="s08-3d-shell" id="s08-shell">
        <div id="s08-webgl-host"></div>
        <div id="s08-labels-layer"></div>

        <header class="p2-top-header">
          <div>
            <div class="p2-kicker">SCENE 08 · INTERACTIVE 3D SYSTEM ARCHITECTURE</div>
            <h2 class="p2-title">البنية المعمارية لمنظومة NOVA AI</h2>
            <p class="p2-subtitle" style="font-size:20px;">تصور ثلاثي الأبعاد تفاعلي — انقر على أي طبقة أو فعّل التفكيك لاستكشاف المكونات والعلاقات</p>
          </div>
          <div style="display:flex;gap:10px;align-items:center;">
            <span class="badge-chip sim" style="font-size:14px;">بنية مفاهيمية توضيحية (ليست خدمات مستقلة فيزيائياً)</span>
            <button type="button" class="primary-btn lg-btn" id="s08-fig1-btn" style="display:inline-flex;align-items:center;gap:8px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <span>فحص الشكل (1) الحقيقي</span>
            </button>
          </div>
        </header>

        <!-- Right-Side Exploded View Controls -->
        <aside class="s08-controls-bar" id="s08-controls">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <strong style="font-size:17px;color:var(--cyan-bright);display:block;line-height:1.25;">التحكم بالتفكيك المعماري</strong>
              <span dir="ltr" style="font-family:var(--font-mono);font-size:11px;color:var(--text-secondary);white-space:nowrap;">Exploded View Controls</span>
            </div>
            <span class="badge-chip real" id="s08-mode-tag" style="font-size:12px;">مجمّع</span>
          </div>

          <button type="button" class="s08-ctrl-btn primary-btn" id="s08-explore-btn" style="width:100%;">✦ استكشاف مكونات النظام</button>

          <div class="s08-ctrl-grid">
            <button type="button" class="s08-ctrl-btn" id="s08-explode-btn">تفكيك النظام</button>
            <button type="button" class="s08-ctrl-btn" id="s08-assemble-btn">إعادة التجميع</button>
            <button type="button" class="s08-ctrl-btn" id="s08-prev-layer">المكون السابق</button>
            <button type="button" class="s08-ctrl-btn" id="s08-next-layer">المكون التالي</button>
            <button type="button" class="s08-ctrl-btn" id="s08-overview-btn">العودة إلى النظرة العامة</button>
            <button type="button" class="s08-ctrl-btn" id="s08-replay-btn">↻ إعادة الحركة</button>
          </div>

          <div class="s08-slider-row">
            <span style="font-size:13px;font-weight:700;color:var(--text-secondary);white-space:nowrap;">درجة التفكيك</span>
            <input type="range" id="s08-explode-slider" min="0" max="100" value="0" aria-label="درجة تفكيك النظام">
            <span id="s08-explode-pct" style="font-family:var(--font-mono);font-size:13px;color:var(--cyan);min-width:38px;text-align:left;direction:ltr;">0%</span>
          </div>

          <div style="border-top:1px solid rgba(142,220,255,0.16);padding-top:10px;display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:13px;font-weight:800;color:var(--turquoise);">المسارات الخمسة المنشورة داخل n8n (انقر للانتقال):</div>
            ${WORKFLOWS.map(w => `
              <button type="button" class="s08-wf-card lg-btn" data-wf-scene="${w.sceneIdx}">
                <span style="font-size:14px;font-weight:700;color:#f0f9ff;">${w.ar}</span>
                <span style="font-family:var(--font-mono);font-size:11px;color:var(--cyan);direction:ltr;">${w.badge}</span>
              </button>
            `).join('')}
          </div>
        </aside>

        <!-- Left-Side Selected Layer Explanation Panel -->
        <aside class="s08-detail-panel" id="s08-detail">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="badge-chip" id="s08-det-num">نظرة شاملة · 6 طبقات</span>
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--cyan);direction:ltr;" id="s08-det-en">NOVA AI ARCHITECTURE</span>
          </div>
          <h3 id="s08-det-title" style="margin:0;font-size:30px;line-height:1.35;color:#ffffff;">المنظومة المتكاملة لـ NOVA AI</h3>
          <p id="s08-det-desc" style="margin:0;font-size:19px;line-height:1.7;color:#d6e8f8;">
            يجمع هذا النموذج المعماري بين واجهة الطالب على الهاتف، والاتصال المحلي عبر Webhook، ومنصة n8n التي تنسق المسارات الخمسة المنشورة، ومخزن المحاضرات، ونموذج Gemini، وخدمة التذكيرات.
          </p>
          <div style="padding:14px 16px;border-radius:14px;background:rgba(12,34,62,0.72);border-right:3px solid var(--turquoise);">
            <div style="font-size:13px;font-weight:800;color:var(--turquoise);margin-bottom:4px;">العلاقة مع بقية مكونات المنظومة</div>
            <div id="s08-det-rel" style="font-size:16px;line-height:1.6;color:#e6f6ff;">
              استخدم «تفكيك النظام» أو انقر على أي طبقة ثلاثية الأبعاد لفحص دورها وعلاقاتها.
            </div>
          </div>

          <div class="s08-n8n-portal-box" id="s08-n8n-portal">
            <div style="font-size:13px;font-weight:800;color:var(--turquoise);">بوابة الدخول إلى المسارات الخمسة الفعلية داخل n8n:</div>
            ${WORKFLOWS.map(w => `
              <button type="button" class="s08-wf-card lg-btn" data-portal-wf="${w.sceneIdx}">
                <span style="font-size:14px;font-weight:700;color:#f0f9ff;">${w.ar}</span>
                <span style="font-family:var(--font-mono);font-size:11px;color:var(--cyan);direction:ltr;">دخول ←</span>
              </button>
            `).join('')}
          </div>
        </aside>
      </div>
    `;

    const webglHost = host.querySelector('#s08-webgl-host');
    const labelsLayer = host.querySelector('#s08-labels-layer');
    const slider = host.querySelector('#s08-explode-slider');
    const pctTag = host.querySelector('#s08-explode-pct');
    const modeTag = host.querySelector('#s08-mode-tag');

    /* Build Three.js 3D Assembly if WebGL is supported */
    function initThree() {
      if (!window.THREE) return false;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch (_) {
        return false;
      }
      if (!renderer || !renderer.getContext()) return false;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, document.body.classList.contains('reduced-effects') ? 1 : 2));
      renderer.setSize(1920, 1080, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      webglHost.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, 1920 / 1080, 0.1, 100);
      camera.position.set(targetCamPos.x, targetCamPos.y, targetCamPos.z);
      camera.lookAt(lookTarget.x, lookTarget.y, lookTarget.z);

      // Studio Lighting
      const ambient = new THREE.AmbientLight(0x9bd8ff, 0.75);
      const keyLight = new THREE.DirectionalLight(0x8af5ff, 1.35);
      keyLight.position.set(6, 10, 8);
      const rimLight = new THREE.PointLight(0x34c7ff, 2.2, 26);
      rimLight.position.set(-6, 3, -5);
      const warmAccent = new THREE.PointLight(0xa58cff, 1.4, 22);
      warmAccent.position.set(5, -4, 4);
      scene.add(ambient, keyLight, rimLight, warmAccent);

      // Subtle architectural floor grid
      const grid = new THREE.GridHelper(18, 22, 0x2a6f97, 0x0d2644);
      grid.position.y = -6.2;
      grid.material.transparent = true;
      grid.material.opacity = 0.35;
      scene.add(grid);

      // Procedural crisp smartphone UI texture for Layer 1
      function createMobileScreenTexture() {
        const cv = document.createElement('canvas');
        cv.width = 512;
        cv.height = 288;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#07172f';
        ctx.fillRect(0, 0, 512, 288);
        ctx.fillStyle = '#10315c';
        ctx.fillRect(20, 18, 472, 46);
        ctx.fillStyle = '#8af5ff';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText('NOVA AI · Mobile UI', 36, 50);
        ctx.fillStyle = '#0e2d54';
        ctx.fillRect(20, 82, 472, 54);
        ctx.fillStyle = '#56e3ae';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('Context: Level · Time · Network', 36, 116);
        ctx.fillStyle = '#123e72';
        ctx.fillRect(20, 152, 472, 112);
        ctx.fillStyle = '#e6f6ff';
        ctx.font = '20px sans-serif';
        ctx.fillText('Educational Query  --->  Webhook POST', 36, 214);
        const tex = new THREE.CanvasTexture(cv);
        tex.needsUpdate = true;
        return tex;
      }

      const createdTextures = [];

      // Helper to create recognizable conceptual 3D objects for each software layer
      const createLayerGroup = (layer, idx) => {
        const group = new THREE.Group();
        group.userData = { layerIdx: idx, layerId: layer.id };

        const matBase = new THREE.MeshStandardMaterial({
          color: 0x0b2242,
          emissive: layer.color,
          emissiveIntensity: 0.22,
          metalness: 0.48,
          roughness: 0.26,
          transparent: true,
          opacity: 0.95
        });
        const matAccent = new THREE.MeshStandardMaterial({
          color: layer.color,
          emissive: layer.color,
          emissiveIntensity: 0.56,
          metalness: 0.32,
          roughness: 0.20,
          transparent: true,
          opacity: 0.92
        });

        if (layer.id === 'mobile') {
          // Component 01: Recognizable 3D Smartphone with labeled educational screen
          const body = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.20, 1.55), matBase);
          const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.04, 1.36), matAccent);
          bezel.position.y = 0.10;
          const tex = createMobileScreenTexture();
          createdTextures.push(tex);
          const screenMat = new THREE.MeshBasicMaterial({ map: tex });
          const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.30, 1.24), screenMat);
          screen.rotation.x = -Math.PI / 2;
          screen.position.y = 0.125;
          const notch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.03, 0.42), matBase);
          notch.position.set(-1.12, 0.125, 0);
          group.add(body, bezel, screen, notch);
          group.rotation.x = 0.18;
        } else if (layer.id === 'api') {
          // Component 02: Digital Communication Gateway (Twin Portal Arches + Bridge Rail)
          const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.35), matBase);
          const archL = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.065, 12, 32, Math.PI), matAccent);
          archL.position.set(-0.78, 0.07, 0);
          archL.rotation.y = Math.PI / 2;
          const archR = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.065, 12, 32, Math.PI), matAccent);
          archR.position.set(0.78, 0.07, 0);
          archR.rotation.y = Math.PI / 2;
          const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.75, 16), matAccent);
          bridge.rotation.z = Math.PI / 2;
          bridge.position.y = 0.35;
          group.add(deck, archL, archR, bridge);
        } else if (layer.id === 'n8n') {
          // Component 03: Connected n8n Workflow Engine with 5 real workflow nodes + rail paths
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.24, 8), matBase);
          const halo = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.045, 14, 64), matAccent);
          halo.rotation.x = Math.PI / 2;
          group.add(hub, halo);
          const nodePositions = [];
          for (let w = 0; w < 5; w++) {
            const ang = (w / 5) * Math.PI * 2 - Math.PI / 2;
            const nx = Math.cos(ang) * 1.48;
            const nz = Math.sin(ang) * 1.48;
            nodePositions.push(new THREE.Vector3(nx, 0.24, nz));
            const wfNode = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.36), matAccent);
            wfNode.position.set(nx, 0.24, nz);
            wfNode.lookAt(0, 0.24, 0);
            group.add(wfNode);
          }
          // Connect workflow engine core to its 5 workflow modules
          nodePositions.forEach(p => {
            const pts = [new THREE.Vector3(0, 0.24, 0), p];
            const link = new THREE.Line(
              new THREE.BufferGeometry().setFromPoints(pts),
              new THREE.LineBasicMaterial({ color: 0x8af5ff, transparent: true, opacity: 0.78 })
            );
            group.add(link);
          });
        } else if (layer.id === 'storage') {
          // Component 04: Digital Knowledge Storage housing floating PDF document plates
          const tray = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.75), matBase);
          tray.position.y = -0.20;
          group.add(tray);
          for (let d = -2; d <= 2; d++) {
            const docPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 1.08), d === 0 ? matAccent : matBase);
            docPlate.position.set(d * 0.44, 0.14, 0);
            group.add(docPlate);
          }
          const rim = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.06, 1.82), matAccent);
          rim.position.y = -0.28;
          group.add(rim);
        } else if (layer.id === 'gemini') {
          // Component 05: Intelligent Processing Core + Dual Rings + Reasoning Satellites
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.84, 1), matAccent);
          const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.045, 12, 48), matBase);
          orbit1.rotation.set(Math.PI / 2.4, 0.38, 0);
          const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.038, 12, 48), matAccent);
          orbit2.rotation.set(-Math.PI / 2.5, -0.42, 0);
          group.add(gem, orbit1, orbit2);
          for (let s = 0; s < 4; s++) {
            const a = (s / 4) * Math.PI * 2;
            const sat = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), matAccent);
            sat.position.set(Math.cos(a) * 1.55, 0.18 * (s % 2 === 0 ? 1 : -1), Math.sin(a) * 1.55);
            group.add(sat);
          }
        } else {
          // Component 06: Educational Response Slate & Reminder Envelope Beacon
          const responseSlate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 1.35), matBase);
          const envBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.78), matAccent);
          envBody.position.set(0.35, 0.26, 0);
          const envFlap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.40, 4), matAccent);
          envFlap.rotation.y = Math.PI / 4;
          envFlap.position.set(-0.65, 0.34, 0);
          group.add(responseSlate, envBody, envFlap);
        }

        // Clean technical bounding frame
        const wireBox = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 0.52, 2.2)),
          new THREE.LineBasicMaterial({ color: layer.color, transparent: true, opacity: 0.18 })
        );
        group.add(wireBox);

        group.position.set(0, layer.assembledY, 0);
        scene.add(group);
        return group;
      };

      layerGroups = LAYERS.map(createLayerGroup);

      // Vertical & branching filaments connecting adjacent layers (visible when exploding)
      for (let i = 0; i < LAYERS.length - 1; i++) {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, LAYERS[i].assembledY, 0),
          new THREE.Vector3(0, LAYERS[i + 1].assembledY, 0)
        ]);
        const mat = new THREE.LineBasicMaterial({ color: 0x65e7ff, transparent: true, opacity: 0.18 });
        const line = new THREE.Line(geo, mat);
        scene.add(line);
        filaments.push({ line, fromIdx: i, toIdx: i + 1 });
      }

      // Create screen-space projected labels
      labelsLayer.innerHTML = LAYERS.map((l, idx) => `
        <button type="button" class="s08-3d-label" data-label-idx="${idx}">
          <span style="color:var(--cyan);margin-left:6px;">0${l.num}</span>${l.ar}
        </button>
      `).join('');

      labelsLayer.querySelectorAll('.s08-3d-label').forEach(btn => {
        btn.addEventListener('click', () => selectLayer(parseInt(btn.dataset.labelIdx, 10)));
      });

      // Raycasting on click + drag orbit
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let pointerDownPos = { x: 0, y: 0 };

      const dom = renderer.domElement;
      const onDown = (e) => {
        isDragging = true;
        dragStart = { x: e.clientX, y: e.clientY };
        pointerDownPos = { x: e.clientX, y: e.clientY };
      };
      const onMove = (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        dragStart = { x: e.clientX, y: e.clientY };
        orbitYaw -= dx * 0.0045;
        orbitPitch = Math.max(-0.45, Math.min(0.75, orbitPitch + dy * 0.0035));
        const dist = selectedIdx >= 0 ? 7.2 : 11.4 + explodeProgress * 2.6;
        targetCamPos.x = Math.sin(orbitYaw) * Math.cos(orbitPitch) * dist;
        targetCamPos.y = lookTarget.y + Math.sin(orbitPitch) * dist;
        targetCamPos.z = Math.cos(orbitYaw) * Math.cos(orbitPitch) * dist;
      };
      const onUp = (e) => {
        if (!isDragging) return;
        isDragging = false;
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (moved < 6) {
          const rect = dom.getBoundingClientRect();
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(layerGroups, true);
          if (hits.length) {
            let obj = hits[0].object;
            while (obj && obj.userData.layerIdx === undefined) obj = obj.parent;
            if (obj && obj.userData.layerIdx !== undefined) {
              selectLayer(obj.userData.layerIdx);
            }
          }
        }
      };

      dom.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);

      host._s08CleanupListeners = () => {
        dom.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        createdTextures.forEach(tx => tx.dispose());
      };

      return true;
    }

    /* Interactive Isometric Fallback when WebGL is unavailable */
    function initFallback() {
      webglHost.innerHTML = `
        <div class="s08-fallback-stage">
          <div class="s08-fb-stack" id="s08-fb-stack">
            ${LAYERS.map((l, idx) => `
              <div class="s08-fb-layer" data-fb-idx="${idx}">
                <div>
                  <span style="color:var(--cyan);font-weight:800;margin-left:8px;">طبقة ${l.num}:</span>
                  <strong style="font-size:19px;">${l.ar}</strong>
                </div>
                <span style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary);direction:ltr;">${l.en}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      webglHost.querySelectorAll('.s08-fb-layer').forEach(el => {
        el.addEventListener('click', () => selectLayer(parseInt(el.dataset.fbIdx, 10)));
      });
    }

    function applyExplodeState(val, animate = true) {
      const clamped = Math.max(0, Math.min(1, val));
      const obj = { p: explodeProgress };
      const updatePositions = (p) => {
        explodeProgress = p;
        slider.value = String(Math.round(p * 100));
        pctTag.textContent = `${Math.round(p * 100)}%`;
        modeTag.textContent = p > 0.65 ? 'مفكّك' : p > 0.08 ? 'انتقالي' : 'مجمّع';

        if (webglActive) {
          layerGroups.forEach((g, idx) => {
            const L = LAYERS[idx];
            g.position.y = L.assembledY + (L.explodedY - L.assembledY) * p;
            g.position.x = L.offsetX * p;
          });
          filaments.forEach(f => {
            const gA = layerGroups[f.fromIdx];
            const gB = layerGroups[f.toIdx];
            const pos = f.line.geometry.attributes.position;
            pos.setXYZ(0, gA.position.x, gA.position.y, gA.position.z);
            pos.setXYZ(1, gB.position.x, gB.position.y, gB.position.z);
            pos.needsUpdate = true;
            f.line.material.opacity = 0.14 + p * 0.55;
          });
        } else {
          const stack = webglHost.querySelector('#s08-fb-stack');
          if (stack) stack.style.gap = `${10 + p * 28}px`;
        }
      };

      if (animate && window.gsap && !document.body.classList.contains('reduced-effects')) {
        gsap.to(obj, {
          p: clamped,
          duration: 0.95,
          ease: 'power3.inOut',
          onUpdate: () => updatePositions(obj.p)
        });
        if (selectedIdx < 0 && webglActive) {
          const dist = 11.2 + clamped * 2.6;
          gsap.to(targetCamPos, {
            x: Math.sin(orbitYaw) * dist,
            y: 1.5 + clamped * 0.45,
            z: Math.cos(orbitYaw) * dist,
            duration: 0.95,
            ease: 'power3.inOut'
          });
        }
      } else {
        updatePositions(clamped);
      }
    }

    function selectLayer(idx) {
      selectedIdx = idx;
      const isOverview = idx < 0 || idx >= LAYERS.length;

      if (isOverview) {
        selectedIdx = -1;
        host.querySelector('#s08-det-num').textContent = 'نظرة شاملة · 6 طبقات';
        host.querySelector('#s08-det-en').textContent = 'NOVA AI ARCHITECTURE';
        host.querySelector('#s08-det-title').textContent = 'المنظومة المتكاملة لـ NOVA AI';
        host.querySelector('#s08-det-desc').textContent = 'يجمع هذا النموذج المعماري بين واجهة الطالب على الهاتف، والاتصال المحلي عبر Webhook، ومنصة n8n التي تنسق المسارات الخمسة المنشورة، ومخزن المحاضرات، ونموذج Gemini، وخدمة التذكيرات.';
        host.querySelector('#s08-det-rel').textContent = 'استخدم «تفكيك النظام» أو انقر على أي طبقة ثلاثية الأبعاد لفحص دورها وعلاقاتها.';

        if (webglActive) {
          layerGroups.forEach(g => {
            g.traverse(ch => {
              if (ch.material && ch.material.emissiveIntensity !== undefined) {
                ch.material.opacity = 0.94;
                ch.material.emissiveIntensity = 0.28;
              }
            });
          });
          const dist = 11.2 + explodeProgress * 2.6;
          if (window.gsap) {
            gsap.to(lookTarget, { x: 0, y: -0.1, z: 0, duration: 0.9, ease: 'power3.out' });
            gsap.to(targetCamPos, { x: Math.sin(orbitYaw) * dist, y: 1.5 + explodeProgress * 0.45, z: Math.cos(orbitYaw) * dist, duration: 0.9, ease: 'power3.out' });
          }
        }
        labelsLayer.querySelectorAll('.s08-3d-label').forEach(el => el.classList.remove('active', 'dim'));
        webglHost.querySelectorAll('.s08-fb-layer').forEach(el => el.classList.remove('active'));
        host.querySelector('#s08-n8n-portal')?.classList.remove('open');
        return;
      }

      // Ensure system is separated enough for clean inspection when selecting a layer
      if (explodeProgress < 0.75) applyExplodeState(1, true);

      const L = LAYERS[idx];
      host.querySelector('#s08-det-num').textContent = `طبقة 0${L.num} من 06`;
      host.querySelector('#s08-det-en').textContent = L.en;
      host.querySelector('#s08-det-title').textContent = L.ar;
      host.querySelector('#s08-det-desc').textContent = L.desc;
      host.querySelector('#s08-det-rel').textContent = L.relation;
      host.querySelector('#s08-n8n-portal')?.classList.toggle('open', L.id === 'n8n');

      labelsLayer.querySelectorAll('.s08-3d-label').forEach((el, j) => {
        el.classList.toggle('active', j === idx);
        el.classList.toggle('dim', j !== idx);
      });
      webglHost.querySelectorAll('.s08-fb-layer').forEach((el, j) => {
        el.classList.toggle('active', j === idx);
      });

      if (webglActive) {
        layerGroups.forEach((g, j) => {
          const isMatch = j === idx;
          g.traverse(ch => {
            if (ch.material && ch.material.emissiveIntensity !== undefined) {
              ch.material.opacity = isMatch ? 0.98 : 0.34;
              ch.material.emissiveIntensity = isMatch ? 0.68 : 0.10;
            }
          });
        });

        const targetY = L.explodedY;
        const targetX = L.offsetX;
        if (window.gsap) {
          gsap.to(lookTarget, { x: targetX, y: targetY, z: 0, duration: 0.95, ease: 'power3.out' });
          gsap.to(targetCamPos, { x: targetX - 0.95, y: targetY + 0.85, z: 8.6, duration: 0.95, ease: 'power3.out' });
        }
      }
      window.NovaControls.playTick('focus');
    }

    // Start WebGL or fallback
    webglActive = initThree();
    if (!webglActive) initFallback();

    // Render loop (paused automatically when unmounted)
    const projVec = webglActive ? new THREE.Vector3() : null;
    let t = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!webglActive || !renderer || !scene || !camera) return;
      t += 0.014;

      if (!document.body.classList.contains('reduced-effects')) {
        layerGroups.forEach((g, idx) => {
          if (!isDragging) g.rotation.y = Math.sin(t * 0.45 + idx * 0.6) * 0.14;
        });
      }

      camera.position.set(targetCamPos.x, targetCamPos.y, targetCamPos.z);
      camera.lookAt(lookTarget.x, lookTarget.y, lookTarget.z);
      renderer.render(scene, camera);

      // Update projected screen-space labels cleanly above/beside each 3D layer with de-collision
      const labelEls = labelsLayer.querySelectorAll('.s08-3d-label');
      const projected = [];
      layerGroups.forEach((g, idx) => {
        const lbl = labelEls[idx];
        if (!lbl) return;
        projVec.set(g.position.x + 2.35, g.position.y + 0.15, g.position.z);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * 1920;
        const sy = (-projVec.y * 0.5 + 0.5) * 1080;
        const inVerticalBounds = sy >= 155 && sy <= 955;
        const visible = inVerticalBounds && (explodeProgress > 0.18 || selectedIdx === idx);
        projected.push({ idx, lbl, sx, sy, visible });
      });

      // Vertical de-collision pass so adjacent visible labels never stack on top of each other
      const visLabels = projected.filter(p => p.visible).sort((a, b) => a.sy - b.sy);
      for (let i = 1; i < visLabels.length; i++) {
        if (visLabels[i].sy - visLabels[i - 1].sy < 52) {
          visLabels[i].sy = visLabels[i - 1].sy + 52;
        }
      }
      for (let i = visLabels.length - 1; i >= 0; i--) {
        const maxTop = 948 - (visLabels.length - 1 - i) * 52;
        if (visLabels[i].sy > maxTop) visLabels[i].sy = maxTop;
      }

      projected.forEach(({ idx, lbl, sx, sy, visible }) => {
        lbl.style.left = `${Math.max(580, Math.min(1260, sx)).toFixed(1)}px`;
        lbl.style.top = `${Math.max(165, Math.min(948, sy)).toFixed(1)}px`;
        lbl.style.opacity = visible ? (selectedIdx >= 0 && selectedIdx !== idx ? '0.38' : '1') : '0';
        lbl.style.pointerEvents = visible ? 'auto' : 'none';
      });
    };
    tick();

    // Wire Exploded View controls & Workflow jump buttons
    host.querySelector('#s08-explore-btn').addEventListener('click', () => {
      applyExplodeState(1, true);
      selectLayer(0);
    });
    host.querySelector('#s08-explode-btn').addEventListener('click', () => applyExplodeState(1, true));
    host.querySelector('#s08-assemble-btn').addEventListener('click', () => { selectLayer(-1); applyExplodeState(0, true); });
    host.querySelector('#s08-next-layer').addEventListener('click', () => selectLayer(selectedIdx < LAYERS.length - 1 ? selectedIdx + 1 : 0));
    host.querySelector('#s08-prev-layer').addEventListener('click', () => selectLayer(selectedIdx > 0 ? selectedIdx - 1 : LAYERS.length - 1));
    host.querySelector('#s08-overview-btn').addEventListener('click', () => selectLayer(-1));
    host.querySelector('#s08-replay-btn').addEventListener('click', () => {
      selectLayer(-1);
      applyExplodeState(0, false);
      setTimeout(() => applyExplodeState(1, true), 250);
    });
    slider.addEventListener('input', (e) => applyExplodeState(parseInt(e.target.value, 10) / 100, false));

    host.querySelector('#s08-fig1-btn').addEventListener('click', () => {
      window.NovaControls.openImageInspector('assets/screenshots/fig1-n8n-overview.png', 'الشكل (1) لوحة n8n العامة ومسارات NOVA AI الخمسة بحالة Published');
    });

    function enterWorkflowPortal(wfIdx) {
      const reduced = document.body.classList.contains('reduced-effects') || !window.gsap;
      if (reduced || !webglActive) {
        window.NovaPresentation.goTo(wfIdx);
        return;
      }
      // 1. Focus the n8n layer & zoom smoothly into the workflow hub before crossing into the workflow scene
      if (selectedIdx !== 2) selectLayer(2);
      const n8nLayer = LAYERS[2];
      gsap.to(lookTarget, { x: n8nLayer.offsetX, y: n8nLayer.explodedY, z: 0, duration: 0.45, ease: 'power2.in' });
      gsap.to(targetCamPos, { x: 0, y: n8nLayer.explodedY + 0.25, z: 3.6, duration: 0.48, ease: 'power2.in' });
      const shell = host.querySelector('#s08-shell');
      gsap.to(shell, {
        scale: 1.07,
        opacity: 0,
        duration: 0.46,
        delay: 0.14,
        ease: 'power2.in',
        onComplete: () => window.NovaPresentation.goTo(wfIdx)
      });
    }

    host.querySelectorAll('[data-wf-scene], [data-portal-wf]').forEach(btn => {
      btn.addEventListener('click', () => {
        const wfIdx = parseInt(btn.dataset.wfScene || btn.dataset.portalWf, 10);
        enterWorkflowPortal(wfIdx);
      });
    });

    // If returning directly from a workflow scene into Scene 08, open exploded n8n layer without slow re-intro
    if (window._novaArchReturnToN8n) {
      window._novaArchReturnToN8n = false;
      applyExplodeState(1, false);
      selectLayer(2);
    }

    window.NovaLiquidGlass?.attachAll(host);

    // Expose deterministic cleanup for NovaPresentation
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (host._s08CleanupListeners) host._s08CleanupListeners();
      if (window.gsap) gsap.killTweensOf([targetCamPos, lookTarget]);
      if (scene) {
        scene.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
          }
        });
      }
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
      renderer = null;
      scene = null;
      camera = null;
      layerGroups = [];
      filaments = [];
    };
  }

  return { render };
})();

/* ==========================================================================
   NOVA AI V3 — Phase 01.1: Persistent Cinematic World (Scenes 01–03 & Bridge)
   Refined composition, selective optical lens, studio lighting & dynamic RTL typography
   ========================================================================== */

window.NovaCinemaWorld = (function () {
  let isMounted = false;
  let currentBeatIdx = 0;
  let signalTimer = null;
  let pdfFlipTimer = null;
  let openingTl = null;
  let unbindParallax = null;
  let worldEl = null;

  const BEATS = [
    // SCENE 01 — Official Opening (Unobstructed Cover)
    {
      id: 's01_open',
      sceneIdx: 0,
      kicker: 'SCENE 01 · OFFICIAL OPENING',
      title: 'NOVA AI — الافتتاحية الرسمية',
      cam: { x: 960, y: 540, zoom: 1.0, duration: 0.9 },
      spotlight: null,
      activeObj: null,
      lens: null,
      caption: null
    },

    // SCENE 02 — Educational Evolution (Zone 02: x = 1920..3840)
    {
      id: 's02_overview',
      sceneIdx: 1,
      kicker: 'SCENE 02 · MOBILE LEARNING EVOLUTION',
      title: 'من التعلم النقال إلى التعلم الذكي الواعي بالسياق',
      cam: { x: 2880, y: 540, zoom: 1.015, duration: 1.35 },
      spotlight: null,
      activeObj: null,
      lens: null,
      caption: {
        pos: 'pos-top-center',
        tag: '02 · التطور التعليمي',
        title: 'من التعلم النقال إلى التعلم الذكي الواعي بالسياق',
        body: 'رحلة تطور أدوات التعلم من الكتاب المرجعي إلى المنصات الرقمية، فالهاتف الذكي، وصولاً إلى بيئة تعلم ذكية تراعي سياق الطالب.'
      }
    },
    {
      id: 's02_traditional',
      sceneIdx: 1,
      kicker: 'SCENE 02 · 01 TRADITIONAL LEARNING',
      title: 'التعلم التقليدي',
      // Books at zone x=325, y=640 (world x=2245, y=640); minX >= 1920
      cam: { x: 2490, y: 605, zoom: 1.72, duration: 1.25 },
      spotlight: { zone: 'z02', x: '20%', y: '62%' },
      activeObj: null,
      lens: null, // Large physical subject -> clean camera framing
      caption: {
        pos: 'pos-right',
        tag: '01 · التعلم التقليدي',
        title: 'أساس البناء المعرفي المباشر',
        body: 'يعتمد على الكتاب المرجعي والمحاضرة الصفية في زمان ومكان محددين، ويشكّل القاعدة العلمية التي تكملها الوسائط الرقمية.'
      }
    },
    {
      id: 's02_elearning',
      sceneIdx: 1,
      kicker: 'SCENE 02 · 02 E-LEARNING',
      title: 'التعلم الإلكتروني',
      // Laptop at zone x=910, y=525 (world x=2830, y=525); framed left-center
      cam: { x: 2980, y: 510, zoom: 1.65, duration: 1.25 },
      spotlight: { zone: 'z02', x: '47%', y: '49%' },
      activeObj: 's02_laptop',
      lens: null, // Large laptop screen -> layered HUD animation + camera zoom
      caption: {
        pos: 'pos-right',
        tag: '02 · التعلم الإلكتروني',
        title: 'رقمنة المحاضرات والمنصات التعليمية',
        body: 'وسّع الوصول إلى المحتوى الرقمي والوسائط عبر الحواسيب والمنصات، مع ارتباط غالبية الاستخدام بجلسات ثابتة نسبياً.'
      }
    },
    {
      id: 's02_mobile',
      sceneIdx: 1,
      kicker: 'SCENE 02 · 03 MOBILE LEARNING',
      title: 'التعلم النقال',
      // Smartphone at zone x=1575, y=635 (world x=3495, y=635); maxX = 3320 + 960/1.85 = 3839 <= 3840
      cam: { x: 3320, y: 560, zoom: 1.85, duration: 1.25 },
      spotlight: { zone: 'z02', x: '82%', y: '59%' },
      activeObj: null,
      lens: null,
      caption: {
        pos: 'pos-left',
        tag: '03 · التعلم النقال',
        title: 'الوصول المرن عبر الهاتف الشخصي',
        body: 'أتاح للطالب حمل محاضراته والتفاعل معها في أوقات وأماكن متنوعة، لكنه أوجد حاجة لأدوات ذكية تنظّم الوصول السريع للمعرفة.'
      }
    },
    {
      id: 's02_context',
      sceneIdx: 1,
      kicker: 'SCENE 02 · 04 CONTEXT-AWARE LEARNING',
      title: 'التعلم النقال الواعي بالسياق',
      // Holographic digital cards above smartphone at zone x=1575, y=380 (world x=3495, y=380)
      cam: { x: 3325, y: 425, zoom: 1.88, duration: 1.2 },
      spotlight: { zone: 'z02', x: '82%', y: '35%' },
      activeObj: 's02_mobile',
      // Selective Optical Lens for inspecting small holographic content detail
      lens: { wx: 3495, wy: 380, mag: 1.85, size: 300, label: 'المحتوى الواعي بالسياق' },
      caption: {
        pos: 'pos-left',
        tag: '04 · التعلم الواعي بالسياق',
        title: 'تكييف المعرفة مع ظروف المتعلم',
        body: 'يتجاوز مجرد حفظ الملفات إلى مراعاة وقت الطالب المتاح، وجودة اتصاله، ومكان تعلمه، وأسلوب الفهم المفضل لديه.'
      }
    },

    // SCENE 03 — Project Problem (Zone 03: x = 3840..5760)
    {
      id: 's03_overview',
      sceneIdx: 2,
      kicker: 'SCENE 03 · THE PROJECT PROBLEM',
      title: 'لماذا نحتاج إلى NOVA AI؟',
      cam: { x: 4800, y: 540, zoom: 1.015, duration: 1.4 },
      spotlight: null,
      activeObj: null,
      lens: null,
      caption: {
        pos: 'pos-bottom-left',
        tag: '03 · مشكلة المشروع',
        title: 'لماذا نحتاج إلى NOVA AI؟',
        body: 'طالب جامعي يواجه تحديات مترابطة أثناء المذاكرة عبر هاتفه وسط ملفات متفرقة وظروف متغيرة.'
      }
    },
    {
      id: 's03_content',
      sceneIdx: 2,
      kicker: 'SCENE 03 · FOCUS A — EDUCATIONAL CONTENT',
      title: 'تحدي البحث في ملفات المحاضرات',
      // Floating PDF cluster at zone x=430, y=325 (world x=4270, y=325); minX = 4430 - 548 = 3882 >= 3840
      cam: { x: 4430, y: 345, zoom: 1.75, duration: 1.25 },
      spotlight: { zone: 'z03', x: '23%', y: '31%' },
      activeObj: 's03_pdf',
      // Selective Optical Lens on small PDF text & highlighted search lines
      lens: { wx: 4295, wy: 348, mag: 1.85, size: 300, label: 'البحث في ملفات PDF' },
      caption: {
        pos: 'pos-right',
        tag: 'التحدي الأول · المحتوى التعليمي',
        title: 'صعوبة الوصول لمعلومة محددة',
        body: 'تعدد ملفات المحاضرات يفرض بحثاً يدوياً بطيئاً عند الحاجة إلى إجابة دقيقة أو شرح سريع.'
      }
    },
    {
      id: 's03_time',
      sceneIdx: 2,
      kicker: 'SCENE 03 · FOCUS B — AVAILABLE TIME',
      title: 'تحدي محدودية الوقت المتاح',
      // Time dial at zone x=1560, y=380 (world x=5400, y=380); maxX = 5200 + 548.5 = 5748.5 <= 5760
      cam: { x: 5200, y: 405, zoom: 1.75, duration: 1.3 },
      spotlight: { zone: 'z03', x: '81%', y: '36%' },
      activeObj: 's03_time',
      lens: null,
      caption: {
        pos: 'pos-top-left',
        tag: 'التحدي الثاني · الوقت المتاح',
        title: 'تباين الفترات الزمنية للتعلم',
        body: 'ضيق الوقت بين التنقل والمذاكرة يتطلب محتوى مكثفاً وملخصات تتكيف مع الدقائق المتاحة للطالب.'
      }
    },
    {
      id: 's03_connection',
      sceneIdx: 2,
      kicker: 'SCENE 03 · FOCUS C — INTERNET CONNECTION',
      title: 'تحدي تفاوت جودة الاتصال',
      // Smartphone in student's hands at zone x=855, y=645 (world x=4695, y=645)
      cam: { x: 4840, y: 615, zoom: 1.82, duration: 1.25 },
      spotlight: { zone: 'z03', x: '45%', y: '60%' },
      activeObj: 's03_signal',
      // Selective Optical Lens on smartphone signal bars detail
      lens: { wx: 4695, wy: 645, mag: 1.85, size: 290, label: 'تفاوت إشارة الاتصال' },
      caption: {
        pos: 'pos-top-left',
        tag: 'التحدي الثالث · جودة الاتصال',
        title: 'التنقل بين شبكات قوية وضعيفة',
        body: 'تذبذب الإنترنت يفرض موازنة ذكية في حجم الاستجابة وطريقة عرض المحتوى التعليمي على الهاتف.'
      }
    },
    {
      id: 's03_context',
      sceneIdx: 2,
      kicker: 'SCENE 03 · FOCUS D — LEARNING CONTEXT',
      title: 'تحدي تنوع السياقات والتفضيلات',
      // Context aura near laptop/notebook on left at zone x=470, y=505 (world x=4310, y=505)
      cam: { x: 4445, y: 560, zoom: 1.72, duration: 1.2 },
      spotlight: { zone: 'z03', x: '25%', y: '48%' },
      activeObj: 's03_context',
      lens: null,
      caption: {
        pos: 'pos-top-right',
        tag: 'التحدي الرابع · سياق التعلم',
        title: 'اختلاف المكان والأسلوب والمستوى',
        body: 'تتغير احتياجات الطالب بين المنزل والحافلة، وبين طلب التلخيص أو الشرح المبسط أو الاختبار السريع.'
      }
    },
    {
      id: 's03_assistant',
      sceneIdx: 2,
      kicker: 'SCENE 03 · FOCUS E — INTELLIGENT ASSISTANCE',
      title: 'الحاجة إلى مساعد تعليمي مرتبط بالمحاضرات',
      // Medium shot capturing student + smartphone + laptop + floating lecture docs
      cam: { x: 4800, y: 520, zoom: 1.32, duration: 1.2 },
      spotlight: { zone: 'z03', x: '52%', y: '46%' },
      activeObj: null,
      lens: null,
      caption: {
        pos: 'pos-top-left',
        tag: 'التحدي الخامس · المساعد الذكي',
        title: 'ربط سؤال الطالب بمحتوى مقرره',
        body: 'الحاجة إلى مساعد ذكي يستند مباشرة إلى المحاضرات الدراسية عند صياغة الاستجابات التعليمية.'
      }
    },
    {
      id: 's03_question',
      sceneIdx: 2,
      kicker: 'SCENE 03 · CENTRAL RESEARCH QUESTION',
      title: 'السؤال البحثي المركزي',
      cam: { x: 4800, y: 540, zoom: 1.015, duration: 1.2 },
      spotlight: null,
      activeObj: null,
      lens: null,
      caption: null
    },

    // BRIDGE TO SOLUTION (Zone Bridge: x = 5760..7680)
    {
      id: 's03_bridge',
      sceneIdx: 2,
      kicker: 'TRANSITION · CONVERGING INTO NOVA AI',
      title: 'التحول نحو الحل المقترح: NOVA AI',
      cam: { x: 6720, y: 540, zoom: 1.015, duration: 1.45 },
      spotlight: null,
      activeObj: null,
      lens: null,
      caption: {
        pos: 'pos-top-center',
        tag: 'جسر التحول · نحو الحل المقترح',
        title: 'من تشتت التحديات إلى منظومة NOVA AI المتكاملة',
        body: 'تنتظم المحاضرات وسياق الطالب وأدوات الأتمتة والذكاء الاصطناعي في نواة تعليمية واحدة.'
      }
    }
  ];

  function buildWorldMarkup() {
    return `
      <div id="cinema-world-viewport">
        <div id="cinema-world">

          <!-- ================= ZONE 01: OFFICIAL OPENING ================= -->
          <section class="world-zone zone-01" id="zone-01">
            <div class="world-visual-layer">
              <img class="z01-cover-img" id="z01-cover" src="assets/images/cover-official.png" alt="الغلاف الرسمي لمشروع NOVA AI — جامعة القدس المفتوحة">
              <div class="z01-title-polish" id="z01-title-polish"></div>
              <div class="z01-light-sweep" id="z01-sweep"></div>
              <div class="z01-nova-aura" id="z01-nova-aura"></div>
              <div class="z01-nova-shimmer" id="z01-nova-shimmer">
                <div class="z01-nova-shimmer-beam"></div>
              </div>
              <div class="z01-phone-screen-glow" id="z01-phone-glow"></div>
              <div class="z01-phone-portal" id="z01-phone-portal"></div>
            </div>

            <div class="world-ui-layer">
              <div class="z01-cta-bar" id="z01-cta">
                <button type="button" class="primary-btn" id="z01-start-btn">ابدأ رحلة الاستكشاف ←</button>
                <button type="button" id="z01-video-btn">▶ الفيديو التعريفي</button>
                <button type="button" id="z01-replay-intro-btn" title="إعادة الافتتاحية">↻</button>
              </div>

              <div class="z01-meta-bar" id="z01-meta-bar">
                <div class="z01-meta-item">
                  <div class="z01-meta-icon" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="8" r="4"></circle>
                      <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"></path>
                    </svg>
                  </div>
                  <div class="z01-meta-text">
                    <span class="z01-meta-label">إشراف</span>
                    <strong class="z01-meta-value">د.م. عبدالعزيز عصام خليل</strong>
                  </div>
                </div>

                <div class="z01-meta-item">
                  <div class="z01-meta-icon" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="5" width="18" height="16" rx="3"></rect>
                      <line x1="8" y1="3" x2="8" y2="7"></line>
                      <line x1="16" y1="3" x2="16" y2="7"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </div>
                  <div class="z01-meta-text">
                    <span class="z01-meta-label">العام الدراسي</span>
                    <strong class="z01-meta-value ltr-num">2026–2027</strong>
                  </div>
                </div>

                <div class="z01-meta-item">
                  <div class="z01-meta-icon" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 10L12 5 2 10l10 5 10-5z"></path>
                      <path d="M6 12.5v4.5c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.5"></path>
                    </svg>
                  </div>
                  <div class="z01-meta-text">
                    <span class="z01-meta-label">إعداد الطالب</span>
                    <strong class="z01-meta-value">خليل محسن خليل موسى</strong>
                  </div>
                </div>
              </div>

              <div class="z01-dark-curtain" id="z01-curtain"></div>
            </div>
          </section>

          <!-- ================= ZONE 02: EDUCATIONAL EVOLUTION ================= -->
          <section class="world-zone zone-02" id="zone-02">
            <div class="world-visual-layer">
              <img class="zone-bg-art" src="assets/images/scene02-learning-env.jpg" alt="تطور بيئة التعلم من الكتب إلى الهاتف الذكي">
              <div class="zone-studio-fill"></div>
              <div class="zone-spotlight" data-spot="z02"></div>

              <!-- Layered Laptop HUD (Beat 3: E-Learning) -->
              <div class="layered-obj laptop-hud-layer" data-obj="s02_laptop" style="left:924px;top:532px;">
                <div style="display:flex;flex-direction:column;gap:10px;justify-content:center;">
                  <div class="holo-line accent" style="width:78%;"></div>
                  <div class="holo-line" style="width:92%;"></div>
                  <div class="holo-line" style="width:64%;"></div>
                  <div class="holo-line accent" style="width:84%;margin-top:14px;"></div>
                  <div class="holo-line" style="width:70%;"></div>
                </div>
                <div style="border-radius:10px;border:1px solid rgba(101,231,255,0.38);background:rgba(10,32,62,0.55);padding:14px;display:flex;flex-direction:column;justify-content:space-between;">
                  <div class="holo-line accent" style="width:60%;margin-top:0;"></div>
                  <div style="height:96px;border-radius:8px;border:1px dashed rgba(101,231,255,0.4);background:rgba(52,199,255,0.08);"></div>
                  <div class="holo-line" style="width:88%;"></div>
                </div>
              </div>

              <!-- Layered Holographic Mobile Content (Beat 5: Context-Aware Learning) -->
              <div class="layered-obj mobile-hologram-layer" data-obj="s02_mobile" style="left:1575px;top:380px;">
                <div class="holo-sheet-card" style="transform:rotate(-4deg);">
                  <div class="holo-line accent" style="width:52%;margin-top:0;"></div>
                  <div class="holo-line" style="width:92%;"></div>
                  <div class="holo-line" style="width:76%;"></div>
                </div>
                <div class="holo-sheet-card" style="transform:translateX(-18px) rotate(3deg);">
                  <div class="holo-line accent" style="width:68%;margin-top:0;"></div>
                  <div class="holo-line" style="width:88%;"></div>
                  <div class="holo-line" style="width:62%;"></div>
                </div>
              </div>
            </div>
          </section>

          <!-- ================= ZONE 03: PROJECT PROBLEM ================= -->
          <section class="world-zone zone-03" id="zone-03">
            <div class="world-visual-layer">
              <img class="zone-bg-art" src="assets/images/scene03-problem-student.jpg" alt="طالب جامعي يواجه تحديات البحث في المحاضرات والوقت والاتصال">
              <div class="zone-studio-fill"></div>
              <div class="zone-spotlight" data-spot="z03"></div>

              <!-- Focus A: Animated Lecture PDFs -->
              <div class="layered-obj" data-obj="s03_pdf" style="left:430px;top:325px;">
                <div class="pdf-cluster">
                  <div class="pdf-sheet" style="left:8px;top:14px;transform:rotate(-7deg);">
                    <div class="pdf-head"><span>PDF</span><span>Lecture-1.pdf</span></div>
                    <div class="pdf-line" style="width:85%;"></div>
                    <div class="pdf-line" style="width:70%;"></div>
                    <div class="pdf-line hit" style="width:92%;"></div>
                    <div class="pdf-line" style="width:65%;"></div>
                    <div class="pdf-line" style="width:80%;"></div>
                  </div>
                  <div class="pdf-sheet" style="left:84px;top:4px;transform:rotate(5deg);">
                    <div class="pdf-head"><span>PDF</span><span id="z03-pdf-name" data-pdf-name>Lecture-2.pdf</span></div>
                    <div class="pdf-line" style="width:90%;"></div>
                    <div class="pdf-line hit" style="width:76%;"></div>
                    <div class="pdf-line" style="width:84%;"></div>
                    <div class="pdf-line" style="width:55%;"></div>
                    <div class="pdf-line hit" style="width:88%;"></div>
                    <div class="pdf-scan-beam"></div>
                  </div>
                </div>
              </div>

              <!-- Focus B: Precision Clock Dial -->
              <div class="layered-obj" data-obj="s03_time" style="left:1560px;top:380px;">
                <div class="time-dial">
                  <div class="time-dial-ring"></div>
                  <div class="time-dial-tick t12"></div>
                  <div class="time-dial-tick t3"></div>
                  <div class="time-dial-tick t6"></div>
                  <div class="time-dial-tick t9"></div>
                  <div class="time-dial-hand"></div>
                  <div class="time-dial-pivot"></div>
                </div>
              </div>

              <!-- Focus C: Smartphone Signal Indicator -->
              <div class="layered-obj" data-obj="s03_signal" style="left:855px;top:645px;">
                <div class="phone-signal-widget">
                  <div class="signal-bars" id="z03-signal-bars">
                    <div class="sig-bar" data-sig-bar style="height:14px;"></div>
                    <div class="sig-bar" data-sig-bar style="height:24px;"></div>
                    <div class="sig-bar" data-sig-bar style="height:36px;"></div>
                    <div class="sig-bar" data-sig-bar style="height:48px;"></div>
                  </div>
                </div>
              </div>

              <!-- Focus D: Context & Preferences Aura -->
              <div class="layered-obj" data-obj="s03_context" style="left:470px;top:505px;">
                <div class="context-aura-obj">
                  <span class="ctx-chip">🏠 المنزل / 🚌 الحافلة</span>
                  <span class="ctx-chip">📖 شرح · ✧ تلخيص · 🧠 اختبار</span>
                  <span class="ctx-chip">مبتدئ / متقدم</span>
                </div>
              </div>
            </div>

            <div class="world-ui-layer" style="pointer-events:none;">
              <div class="z03-dim-veil" id="z03-dim-veil"></div>
              <div class="z03-central-q" id="z03-central-q">
                <span class="badge-chip" style="font-size:16px;">السؤال البحثي المركزي</span>
                <h2>«كيف يمكن بناء بيئة تعلم نقال ذكية تساعد الطالب على الوصول إلى محتوى المحاضرات وتراعي سياق تعلمه واحتياجاته التعليمية؟»</h2>
              </div>
            </div>
          </section>

          <!-- ================= ZONE BRIDGE: FULL-COMPOSITION SOLUTION REVEAL ================= -->
          <section class="world-zone zone-bridge" id="zone-bridge">
            <div class="world-visual-layer">
              <svg class="wf-svg" viewBox="0 0 1920 1080" id="bridge-svg">
                <circle cx="960" cy="600" r="245" fill="none" stroke="rgba(101, 231, 255, 0.16)" stroke-width="1.5" stroke-dasharray="6 10"></circle>
                <circle cx="960" cy="600" r="445" fill="none" stroke="rgba(101, 231, 255, 0.10)" stroke-width="1.5"></circle>
                <line x1="300" y1="410" x2="960" y2="600" class="wf-wire active"></line>
                <line x1="1620" y1="410" x2="960" y2="600" class="wf-wire active"></line>
                <line x1="250" y1="600" x2="960" y2="600" class="wf-wire turquoise active"></line>
                <line x1="1670" y1="600" x2="960" y2="600" class="wf-wire violet active"></line>
                <line x1="340" y1="790" x2="960" y2="600" class="wf-wire turquoise active"></line>
                <line x1="1580" y1="790" x2="960" y2="600" class="wf-wire violet active"></line>
              </svg>

              <div class="bridge-core" id="bridge-core" style="top:600px;">
                <strong>NOVA AI</strong>
                <span>النواة الذكية المتكاملة</span>
              </div>

              <div class="bridge-node bridge-fly" style="left:300px;top:410px;">🎓 سياق الطالب وتفضيلاته</div>
              <div class="bridge-node bridge-fly" style="left:1620px;top:410px;">📱 واجهة التعلم النقال</div>
              <div class="bridge-node bridge-fly" style="left:250px;top:600px;">📚 محتوى المحاضرات (PDF)</div>
              <div class="bridge-node bridge-fly" style="left:1670px;top:600px;">⚙ منصة الأتمتة n8n</div>
              <div class="bridge-node bridge-fly" style="left:340px;top:790px;">▤ قاعدة المعرفة الذكية</div>
              <div class="bridge-node bridge-fly" style="left:1580px;top:790px;">✦ نموذج Gemini التوليدي</div>
            </div>

            <div class="world-ui-layer">
              <button type="button" class="primary-btn" id="bridge-enter-s04" style="position:absolute;left:960px;top:925px;transform:translateX(-50%);padding:15px 36px;font-size:22px;border-radius:999px;z-index:12;">
                الدخول إلى تفاصيل الحل المقترح (المشهد 04) ←
              </button>
            </div>
          </section>

        </div>

        <!-- Dynamic Composition-Aware Editorial Caption Overlay (Screen-Space, Outside Optical Lens) -->
        <div class="cinema-caption-overlay pos-left" id="cinema-caption" style="opacity:0;pointer-events:none;">
          <div class="cinema-caption-inner">
            <div class="cinema-caption-tag" id="cc-tag"></div>
            <h2 class="cinema-caption-title" id="cc-title"></h2>
            <p class="cinema-caption-body" id="cc-body"></p>
          </div>
        </div>
      </div>
    `;
  }

  function mount(hostEl, initialSceneIdx = 0) {
    hostEl.innerHTML = buildWorldMarkup();
    isMounted = true;

    const viewport = hostEl.querySelector('#cinema-world-viewport');
    worldEl = hostEl.querySelector('#cinema-world');

    window.NovaCamera.attach(viewport, worldEl, {
      worldWidth: 7680,
      worldHeight: 1080,
      isCinemaWorld: true,
      initialX: 960,
      initialY: 540,
      initialZoom: 1,
      onUpdate: () => window.NovaLens.syncWithCamera()
    });

    // Bind visual-only optical magnifying lens to #cinema-world
    window.NovaLens.bindWorldSource(worldEl);

    // Wire Zone 01 opening & Bridge interactions
    hostEl.querySelector('#z01-start-btn').addEventListener('click', () => startJourneyFromOpening());
    hostEl.querySelector('#z01-video-btn').addEventListener('click', () => window.NovaControls.openVideoModal());
    hostEl.querySelector('#z01-replay-intro-btn').addEventListener('click', () => playOpeningSequence());
    hostEl.querySelector('#bridge-enter-s04').addEventListener('click', () => window.NovaPresentation.goTo(3));

    // Multi-plane subtle parallax depth on Zone 01 cover
    unbindParallax = window.NovaCamera.bindParallax(hostEl.querySelector('#zone-01'), [
      { el: hostEl.querySelector('#z01-cover'), depth: 5 },
      { el: hostEl.querySelector('#z01-nova-aura'), depth: 9 },
      { el: hostEl.querySelector('#z01-phone-glow'), depth: 12 },
      { el: hostEl.querySelector('#z01-sweep'), depth: 18 }
    ]);

    startAmbientObjectAnimations();

    // Jump to requested scene's entry beat
    const startBeat = initialSceneIdx === 0 ? 0 : initialSceneIdx === 1 ? 1 : 6;
    goToBeat(startBeat, { instant: initialSceneIdx !== 0 });
    if (initialSceneIdx === 0) playOpeningSequence();
  }

  function playOpeningSequence() {
    const curtain = document.getElementById('z01-curtain');
    const cta = document.getElementById('z01-cta');
    const metaBar = document.getElementById('z01-meta-bar');
    const metaItems = document.querySelectorAll('#z01-meta-bar .z01-meta-item');
    const novaAura = document.getElementById('z01-nova-aura');
    const phoneGlow = document.getElementById('z01-phone-glow');
    const portal = document.getElementById('z01-phone-portal');
    if (!curtain) return;

    if (portal) portal.classList.remove('lit');
    if (openingTl) openingTl.kill();

    if (document.body.classList.contains('reduced-effects') || !window.gsap) {
      curtain.style.opacity = '0';
      if (cta) cta.style.opacity = '1';
      if (metaBar) metaBar.style.opacity = '1';
      metaItems.forEach(el => { el.style.opacity = '1'; });
      return;
    }

    // Gentle cinematic camera settle on opening launch
    window.NovaCamera.moveTo(960, 540, 1.032, { duration: 0 });
    window.NovaCamera.moveTo(960, 540, 1.0, { duration: 1.5, ease: 'power2.out' });

    openingTl = gsap.timeline();
    openingTl
      .set(curtain, { opacity: 1 })
      .set(cta, { opacity: 0, y: -10 })
      .set(metaBar, { opacity: 0, y: 14 })
      .set(metaItems, { opacity: 0, y: 10 })
      .set([novaAura, phoneGlow], { opacity: 0 })
      .to(curtain, { opacity: 0, duration: 1.15, ease: 'power2.inOut' })
      .to([novaAura, phoneGlow], { opacity: 0.85, duration: 0.85, ease: 'power2.out' }, '-=0.55')
      .to(metaBar, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'opacity' }, '-=0.5')
      .to(metaItems, { opacity: 1, y: 0, duration: 0.55, stagger: 0.11, ease: 'power2.out' }, '-=0.4')
      .to(cta, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.35');
  }

  /* Signature Opening -> Smartphone Deep Zoom -> Scene 02 Transition */
  function startJourneyFromOpening() {
    const portal = document.getElementById('z01-phone-portal');
    if (portal) portal.classList.add('lit');
    window.NovaControls.playTick('focus');

    // Deep zoom smoothly into the smartphone screen on the official cover, then enter Scene 02
    window.NovaCamera.deepZoom(1085, 520, 2.65, {
      duration: 1.0,
      ease: 'power3.in',
      onComplete: () => {
        if (portal) portal.classList.remove('lit');
        goToBeat(1);
      }
    });
  }

  function startAmbientObjectAnimations() {
    stopAmbientAnimations();
    // Dynamic signal strength oscillation (Focus C)
    let weak = false;
    signalTimer = setInterval(() => {
      const bars = document.querySelectorAll('#z03-signal-bars .sig-bar');
      if (!bars.length) return;
      weak = !weak;
      bars.forEach((b, idx) => {
        b.classList.toggle('weak', weak && idx >= 1);
      });
      if (worldEl) window.NovaLens.syncMirrorState(worldEl);
    }, 2000);

    // Repeated PDF filename cycle (Focus A)
    const files = ['Lecture-2.pdf', 'Lecture-1.pdf', 'Lecture-3.pdf'];
    let fi = 0;
    pdfFlipTimer = setInterval(() => {
      const lbl = document.getElementById('z03-pdf-name');
      if (!lbl) return;
      fi = (fi + 1) % files.length;
      lbl.textContent = files[fi];
      if (worldEl) window.NovaLens.syncMirrorState(worldEl);
    }, 1800);
  }

  function stopAmbientAnimations() {
    if (signalTimer) { clearInterval(signalTimer); signalTimer = null; }
    if (pdfFlipTimer) { clearInterval(pdfFlipTimer); pdfFlipTimer = null; }
  }

  function applySpotlightAndObjects(beat) {
    if (!worldEl) return;
    // Update spotlights (one focused area at a time)
    worldEl.querySelectorAll('[data-spot]').forEach(el => {
      const match = beat.spotlight && el.dataset.spot === beat.spotlight.zone;
      el.classList.toggle('on', Boolean(match));
      if (match) {
        el.style.setProperty('--spot-x', beat.spotlight.x);
        el.style.setProperty('--spot-y', beat.spotlight.y);
      }
    });

    // Progressive disclosure: show only the layered visual object for the active beat
    worldEl.querySelectorAll('[data-obj]').forEach(el => {
      el.classList.toggle('visible', el.dataset.obj === beat.activeObj);
    });

    window.NovaLens.syncMirrorState(worldEl);
  }

  function updateCaptionOverlay(beat) {
    const capBox = document.getElementById('cinema-caption');
    if (!capBox) return;

    const inner = capBox.querySelector('.cinema-caption-inner');
    const posClasses = ['pos-right', 'pos-left', 'pos-top-right', 'pos-top-left', 'pos-bottom-left', 'pos-top-center'];

    if (beat.caption) {
      capBox.classList.remove(...posClasses);
      capBox.classList.add(beat.caption.pos || 'pos-left');

      document.getElementById('cc-tag').textContent = beat.caption.tag;
      document.getElementById('cc-title').textContent = beat.caption.title;
      document.getElementById('cc-body').textContent = beat.caption.body;

      if (window.gsap) {
        gsap.to(capBox, { opacity: 1, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
        if (inner) {
          gsap.fromTo(inner, { y: 12 }, { y: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
        }
      } else {
        capBox.style.opacity = '1';
      }
    } else {
      if (window.gsap) gsap.to(capBox, { opacity: 0, duration: 0.28, overwrite: 'auto' });
      else capBox.style.opacity = '0';
    }
  }

  function goToBeat(idx, opts = {}) {
    currentBeatIdx = Math.max(0, Math.min(BEATS.length - 1, idx));
    const beat = BEATS[currentBeatIdx];
    document.body.classList.toggle('s01-active', beat.id === 's01_open');

    // If entering Zone 01 from Zone 02, ensure curtain is open
    if (beat.id === 's01_open') {
      const curtain = document.getElementById('z01-curtain');
      if (curtain && opts.instant !== false) curtain.style.opacity = '0';
    }

    // Apply spotlight & selective layered visual object visibility BEFORE camera/lens sync
    applySpotlightAndObjects(beat);

    // Move camera
    window.NovaCamera.moveTo(beat.cam.x, beat.cam.y, beat.cam.zoom, {
      duration: opts.instant ? 0 : beat.cam.duration
    });

    // Selective Optical Lens tracking (only when manual lens is not active)
    if (!window.NovaLens.isManualActive()) {
      if (beat.lens) {
        window.NovaLens.focusWorldPoint(beat.lens.wx, beat.lens.wy, {
          mag: beat.lens.mag,
          size: beat.lens.size,
          label: beat.lens.label
        });
      } else {
        window.NovaLens.hide();
      }
    }

    // Dynamic composition-aware editorial typography
    updateCaptionOverlay(beat);

    // Central Research Question Monument (Beat 12)
    const cq = document.getElementById('z03-central-q');
    const veil = document.getElementById('z03-dim-veil');
    if (cq) {
      const showQ = beat.id === 's03_question';
      if (window.gsap) {
        gsap.to(cq, {
          opacity: showQ ? 1 : 0,
          xPercent: -50,
          yPercent: -50,
          scale: showQ ? 1 : 0.94,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: 'auto'
        });
        if (veil) gsap.to(veil, { opacity: showQ ? 1 : 0, duration: 0.55, overwrite: 'auto' });
      } else {
        cq.style.opacity = showQ ? '1' : '0';
        if (veil) veil.style.opacity = showQ ? '1' : '0';
      }
    }

    // Bridge convergence animation (Beat 13)
    if (beat.id === 's03_bridge' && window.gsap && !document.body.classList.contains('reduced-effects')) {
      gsap.fromTo('.bridge-fly',
        { scale: 0.78, opacity: 0, xPercent: -50, yPercent: -50 },
        { scale: 1, opacity: 1, xPercent: -50, yPercent: -50, duration: 0.85, stagger: 0.08, ease: 'back.out(1.3)', delay: 0.3 }
      );
      gsap.fromTo('#bridge-core',
        { scale: 0.7, opacity: 0, xPercent: -50, yPercent: -50 },
        { scale: 1, opacity: 1, xPercent: -50, yPercent: -50, duration: 0.95, ease: 'power3.out', delay: 0.15 }
      );
    }

    // Sync HUD indicators & beat dots
    window.NovaPresentation.syncCinemaBeatUI(beat, currentBeatIdx, BEATS.length);
  }

  function stepNext() {
    if (currentBeatIdx === 0) {
      startJourneyFromOpening();
      return true;
    }
    if (currentBeatIdx < BEATS.length - 1) {
      goToBeat(currentBeatIdx + 1);
      return true;
    }
    return false; // Ready to enter Scene 04
  }

  function stepPrev() {
    if (currentBeatIdx > 0) {
      goToBeat(currentBeatIdx - 1);
      return true;
    }
    return false;
  }

  function enterScene(sceneIdx) {
    const firstBeatForScene = BEATS.findIndex(b => b.sceneIdx === sceneIdx);
    if (firstBeatForScene >= 0) {
      goToBeat(firstBeatForScene);
      if (sceneIdx === 0) playOpeningSequence();
    }
  }

  function unmount() {
    isMounted = false;
    worldEl = null;
    document.body.classList.remove('s01-active');
    stopAmbientAnimations();
    if (openingTl) { openingTl.kill(); openingTl = null; }
    if (unbindParallax) { unbindParallax(); unbindParallax = null; }
    window.NovaCamera.cancelAnimations();
    window.NovaLens.hide();
  }

  return {
    mount,
    unmount,
    enterScene,
    goToBeat,
    stepNext,
    stepPrev,
    replayCurrent: () => {
      const b = BEATS[currentBeatIdx];
      if (b.id === 's01_open') playOpeningSequence();
      else goToBeat(currentBeatIdx);
    },
    isMounted: () => isMounted,
    getCurrentBeat: () => BEATS[currentBeatIdx],
    getBeatCount: () => BEATS.length,
    getLastBeatIdx: () => BEATS.length - 1
  };
})();

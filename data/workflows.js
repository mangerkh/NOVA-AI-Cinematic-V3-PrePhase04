/* ==========================================================================
   NOVA AI — Sanitized Authoritative Workflows Data (Phase 03)
   Grounded 100% in original n8n JSONs & practical report (No secrets exposed)
   ========================================================================== */

window.NOVA_WORKFLOWS = {
  lectureSync: {
    id: 'lectureSync',
    name: 'NOVA AI – Lecture Sync',
    arTitle: 'مسار مزامنة المحاضرات التعليمية',
    screenshot: 'assets/screenshots/fig2-lecture-sync.png',
    figureRef: 'الشكل (2) من التقرير العملي — تنفيذ ناجح (Oct 19, 16:24:09 · 1.088s · ID#49)',
    vignette: 'بيئة Google Drive ← تدفق ملفات المحاضرات PDF إلى جدول nova_lectures',
    eduPurpose: 'تجهيز المحتوى التعليمي من ملفات المحاضرات ليصبح قابلاً للاسترجاع والاستفادة منه عند الإجابة عن أسئلة الطلبة.',
    techPurpose: 'استشعار ملفات المحاضرات الجديدة أو البحث عنها في Google Drive، التحقق من عدم معالجتها مسبقاً، تنزيل الملف وتحليل محتواه، ثم تحديث صفوف جدول nova_lectures.',
    systemRelation: 'يمثل خط التغذية المعرفية المسبق؛ لا يعمل أثناء سؤال الطالب بل يجهز قاعدة المعرفة مسبقاً.',
    evidence: 'تُظهر لقطة التنفيذ (ID#49) نجاح المسار خلال 1.088 ثانية، مع كون عقدة Extract from File معطلة (disabled: true في JSON) ومروراً فعالاً عبر Analyze document إلى Upsert row(s).',
    limitations: 'يعتمد على اتصال Google Drive وخدمة التحليل السحابية، كما أن عقدة Extract from File معطلة في ملف JSON والتنفيذ الموثق.',
    inputExample: '{\n  "source": "Google Drive Folder",\n  "fileName": "Lecture-2.pdf",\n  "mimeType": "application/pdf"\n}',
    outputExample: '{\n  "table": "nova_lectures",\n  "operation": "upsert",\n  "status": "مخزن وجاهز للاسترجاع (بيانات توضيحية)"\n}',
    nodes: [
      {
        id: 'search_files', x: 160, y: 195, ico: '🔍', name: 'Search files and folders', ar: 'البحث في الملفات والمجلدات',
        n8nType: 'googleDrive.fileFolder', status: 'active', tone: 'turquoise',
        desc: 'يبحث عن ملفات المحاضرات داخل مجلد Google Drive المحدد.',
        inputData: 'استعلام المجلد المراقب في Google Drive',
        processingData: 'قراءة قائمة الملفات وإرجاع معرفات ملفات PDF (أظهر التنفيذ 3 عناصر)',
        outputData: '[{ "id": "drive-file-id", "name": "Lecture-2.pdf" }]'
      },
      {
        id: 'if_not_exist', x: 390, y: 195, ico: '▤', name: 'If row does not exist', ar: 'التحقق من وجود السجل',
        n8nType: 'dataTable.rowNotExists', status: 'active', tone: '',
        desc: 'يتحقق في جدول nova_lectures من عدم معالجة الملف مسبقاً.',
        inputData: 'معرف الملف fileId من Search files and folders',
        processingData: 'استعلام rowNotExists على جدول nova_lectures',
        outputData: 'تمرير الملفات غير المسجلة فقط للمرحلة التالية'
      },
      {
        id: 'gdrive_trigger', x: 390, y: 465, ico: '⚡', name: 'Google Drive Trigger', ar: 'استقبال إشعار ملف جديد',
        n8nType: 'googleDriveTrigger', status: 'active', tone: 'turquoise',
        desc: 'يرصد تلقائياً إنشاء أو إضافة ملف محاضرة جديد في المجلد.',
        inputData: 'حدث إضافة ملف جديد في Google Drive',
        processingData: 'فحص دوري (pollTimes) لإرجاع بيانات الملف الجديد',
        outputData: '{ "id": "fileId", "name": "Lecture-2.pdf" }'
      },
      {
        id: 'prep_meta', x: 620, y: 330, ico: '✎', name: 'Prepare Lecture Metadata', ar: 'تجهيز البيانات الوصفية',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'يهيئ حقلي fileId وlectureName في بنية موحدة.',
        inputData: 'بيانات الملف من Trigger أو If row does not exist',
        processingData: 'تعيين fileId = $json.id و lectureName = $json.name',
        outputData: '{ "fileId": "...", "lectureName": "Lecture-2.pdf" }'
      },
      {
        id: 'check_before', x: 845, y: 330, ico: '▤', name: 'Check Lecture Before Processing', ar: 'التحقق قبل المعالجة',
        n8nType: 'dataTable.rowNotExists', status: 'active', tone: '',
        desc: 'فحص أمان إضافي في جدول nova_lectures لتفادي التكرار.',
        inputData: '{ "fileId": "..." }',
        processingData: 'التحقق من rowNotExists قبل تنزيل الملف',
        outputData: 'تأكيد صلاحية المتابعة للتنزيل'
      },
      {
        id: 'download_file', x: 1070, y: 330, ico: '⬇', name: 'Download file', ar: 'تنزيل ملف المحاضرة',
        n8nType: 'googleDrive.download', status: 'active', tone: 'turquoise',
        desc: 'ينزّل الملف الثنائي للمحاضرة من Google Drive تمهيداً لتحليله.',
        inputData: 'fileId من Prepare Lecture Metadata',
        processingData: 'تنزيل الملف بصيغة ثنائية (binary.data)',
        outputData: 'ملف PDF جاهز للتحليل (binary.data)'
      },
      {
        id: 'extract_file', x: 1295, y: 170, ico: '📄', name: 'Extract from File', ar: 'معطّل في JSON والتنفيذ',
        n8nType: 'extractFromFile.pdf', status: 'disabled', tone: '',
        desc: 'عقدة معطلة (disabled: true) في JSON والتنفيذ الموثق ID#49، ولا تدخل في التشغيل الفعلي.',
        inputData: 'مرتبطة بمخرج Download file نظرياً',
        processingData: 'معطلة (Deactivated) — لا تُنفّذ',
        outputData: 'لا توجد مخرجات فعالة'
      },
      {
        id: 'analyze_doc', x: 1270, y: 480, ico: '✦', name: 'Analyze document', ar: 'تحليل المستند عبر Gemini',
        n8nType: 'googleGemini.document', status: 'active', tone: 'violet', explodable: true,
        desc: 'يحلل محتوى مستند PDF باستخدام models/gemini-3-flash-preview ويستخلص نصه.',
        inputData: 'ملف المحاضرة الثنائي (PDF)',
        processingData: 'استخلاص النص والبنية التعليمية عبر نموذج التحليل',
        outputData: '{ "content": { "parts": [{ "text": "..." }] } }'
      },
      {
        id: 'content_formatter', x: 1490, y: 480, ico: '≡', name: 'NOVA Lecture Content Formatter', ar: 'تنسيق المحتوى التعليمي',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'ينسق النص المستخلص مع اسم المحاضرة ومعرفها في حقول الجدول.',
        inputData: 'النص المستخلص + بيانات Download file و Metadata',
        processingData: 'بناء extractedText, lectureName, fileId',
        outputData: '{ "lectureName": "...", "extractedText": "...", "fileId": "..." }'
      },
      {
        id: 'upsert_rows', x: 1490, y: 650, ico: '▤', name: 'Upsert row(s)', ar: 'تحديث/إدراج في nova_lectures',
        n8nType: 'dataTable.upsert', status: 'active', tone: 'turquoise', explodable: true,
        desc: 'يدرج سجل المحاضرة أو يحدّثه داخل جدول البيانات nova_lectures.',
        inputData: '{ "fileId", "lectureName", "extractedText" }',
        processingData: 'عملية upsert في جدول nova_lectures حسب fileId',
        outputData: 'سجل محفوظ وجاهز للاسترجاع التعليمي'
      }
    ],
    edges: [
      { from: 'search_files', to: 'if_not_exist' },
      { from: 'if_not_exist', to: 'prep_meta' },
      { from: 'gdrive_trigger', to: 'prep_meta' },
      { from: 'prep_meta', to: 'check_before' },
      { from: 'check_before', to: 'download_file' },
      { from: 'download_file', to: 'extract_file', disabled: true },
      { from: 'download_file', to: 'analyze_doc' },
      { from: 'analyze_doc', to: 'content_formatter' },
      { from: 'content_formatter', to: 'upsert_rows' }
    ],
    branches: [
      {
        id: 'trigger_path',
        label: 'المسار التلقائي الموثق (ID#49)',
        desc: 'انطلاق المسار عبر Google Drive Trigger مروراً بـ Analyze document وتجاهل Extract from File المعطلة.',
        steps: ['gdrive_trigger', 'prep_meta', 'check_before', 'download_file', 'analyze_doc', 'content_formatter', 'upsert_rows']
      },
      {
        id: 'search_path',
        label: 'مسار البحث والتحقق في Drive',
        desc: 'بدء المسار عبر البحث في المجلد والتحقق من عدم وجود السجل مسبقاً قبل التجهيز والتنزيل.',
        steps: ['search_files', 'if_not_exist', 'prep_meta', 'check_before', 'download_file', 'analyze_doc', 'content_formatter', 'upsert_rows']
      }
    ]
  },

  agentDev: {
    id: 'agentDev',
    name: 'NOVA AI – Agent Development',
    arTitle: 'مسار تطوير المساعد الذكي',
    screenshot: 'assets/screenshots/fig3-agent-dev.png',
    figureRef: 'الشكل (3) من التقرير العملي — تنفيذ ناجح (Oct 21, 12:02:10 · 7.368s · ID#110)',
    vignette: 'معمارية الوكيل التعليمي: AI Agent ← نموذج Gemini + ذاكرة محادثة + أداة بحث',
    eduPurpose: 'تمكين المساعد التعليمي من فهم سؤال الطالب ضمن سياق المحادثة واستدعاء أداة البحث في المحاضرات عند الحاجة قبل صياغة الإجابة.',
    techPurpose: 'استقبال الطلب عبر Webhook، تقييم حالة الاتصال، تمرير السياق إلى عقدة AI Agent المتصلة غير التسلسلية بالنموذج والذاكرة وأداة البحث، ثم تنسيق الرد.',
    systemRelation: 'يمثل معمارية الوكيل متعدد القدرات، ويتصل مباشرة بمسار أداة البحث في المحاضرات (Workflow 04) عبر منفذ ai_tool.',
    evidence: 'لقطة التنفيذ (ID#110) توثق نجاح التنفيذ في 7.368 ثانية عبر AI Agent، بينما تظهر العقد الثلاث في الأسفل بحالة معطلة (disabled: true في JSON).',
    limitations: 'العقد الثلاث السفلية (NOVA Knowledge Retrieval، NOVA Knowledge Context Builder، Message a model) معطلة في JSON؛ كما أن التفاعلات المحاكاة للوكيل لا تضمن دقة كاملة دون مراجعة.',
    inputExample: '{\n  "studentId": "student001",\n  "topic": "ما الفرق بين التعلم النقال والتعلم الإلكتروني؟",\n  "connection": "good"\n}',
    outputExample: '{\n  "responseType": "explanation",\n  "content": "إجابة تعليمية منظمة باللغة العربية (محاكاة توضيحية)"\n}',
    nodes: [
      {
        id: 'webhook', x: 130, y: 290, ico: '↪', name: 'Webhook', ar: 'استقبال الطلب (POST)',
        n8nType: 'n8n-nodes-base.webhook', status: 'active', tone: 'turquoise',
        desc: 'نقطة استقبال سؤال الطالب وبيانات السياق عبر POST.',
        inputData: 'طلب HTTP POST من واجهة الطالب',
        processingData: 'استلام body وتفعيل وضع الاستجابة responseNode',
        outputData: '{ "body": { "studentId", "topic", "connection", ... } }'
      },
      {
        id: 'edit_fields', x: 345, y: 290, ico: '✎', name: 'Edit Fields', ar: 'استخراج الحقول السياقية',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'يستخرج studentId وtopic وgoal وlevel وtime وconnection وcontext.',
        inputData: 'كائن body الوارد من Webhook',
        processingData: 'تعيين الحقول السبعة بصيغة نصية موحدة',
        outputData: '{ "studentId", "topic", "goal", "level", "time", "connection", "context" }'
      },
      {
        id: 'if_conn', x: 560, y: 290, ico: '⑂', name: 'If', ar: 'فحص شرط الاتصال (weak)',
        n8nType: 'n8n-nodes-base.if', status: 'active', tone: 'amber',
        desc: 'يفحص هل قيمة connection تساوي "weak" لاختيار فرع التخصيص.',
        inputData: '{ "connection": "good" | "weak" }',
        processingData: 'مقارنة صارمة: $json.connection === "weak"',
        outputData: 'True (main#0) → Edit Fields1 | False (main#1) → Edit Fields2'
      },
      {
        id: 'edit_f1', x: 775, y: 175, ico: '✎', name: 'Edit Fields1', ar: 'فرع الاتصال الضعيف (True)',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'يضبط learningMode إلى low_bandwidth وmediaPreference إلى text_only.',
        inputData: 'متغيرات الطلب عندما connection === "weak"',
        processingData: 'إضافة learningMode="low_bandwidth", mediaPreference="text_only"',
        outputData: 'حزمة طلب مهيأة للاتصال الضعيف'
      },
      {
        id: 'edit_f2', x: 775, y: 415, ico: '✎', name: 'Edit Fields2', ar: 'فرع الاتصال القياسي (False)',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'الفرع الفعال في التنفيذ الموثق ID#110: يضبط النمط standard.',
        inputData: 'متغيرات الطلب عندما connection !== "weak"',
        processingData: 'إضافة learningMode="standard", mediaPreference="text_optional"',
        outputData: 'حزمة طلب مهيأة للوضع القياسي'
      },
      {
        id: 'req_proc', x: 990, y: 265, ico: '⌘', name: 'Learning Request Processor', ar: 'معالج الطلب التعليمي',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '', explodable: true,
        desc: 'يجمع جميع حقول الطالب ونمط التعلم ويمررها إلى نواة الوكيل.',
        inputData: 'مخرجات Edit Fields1 أو Edit Fields2',
        processingData: 'توحيد الحقول في بنية واحدة لإرسالها إلى AI Agent',
        outputData: 'سجل الطلب التعليمي الكامل'
      },
      {
        id: 'ai_agent', x: 1235, y: 155, ico: '🤖', name: 'AI Agent', ar: 'نواة الوكيل التعليمي',
        n8nType: 'langchain.agent', status: 'active', tone: 'violet', explodable: true,
        desc: 'ينسّق التفكير عبر نموذج Gemini، ويحفظ السياق بالذاكرة، ويستدعي أداة البحث عند الحاجة.',
        inputData: 'سؤال الطالب + بيانات السياق + System Message التربوي',
        processingData: 'استدلال تفاعلي عبر منافذ ai_languageModel و ai_memory و ai_tool',
        outputData: '{ "output": "إجابة تعليمية منظمة باللغة العربية" }'
      },
      {
        id: 'gemini_model', x: 1015, y: 455, ico: '✦', name: 'Google Gemini Chat Model', ar: 'منفذ: نموذج المحادثة',
        n8nType: 'langchain.lmChatGoogleGemini', status: 'component', tone: 'violet',
        desc: 'مكوّن متصل عبر منفذ ai_languageModel (models/gemini-3.5-flash-lite) وليس خطوة تسلسلية.',
        inputData: 'استدعاء لغوي من AI Agent',
        processingData: 'معالجة اللغة والتفكير عبر Gemini',
        outputData: 'توليد النص والقرار باستدعاء الأداة'
      },
      {
        id: 'simple_memory', x: 1235, y: 455, ico: '🧠', name: 'Simple Memory', ar: 'منفذ: ذاكرة المحادثة',
        n8nType: 'langchain.memoryBufferWindow', status: 'component', tone: 'turquoise',
        desc: 'مكوّن متصل عبر منفذ ai_memory لحفظ سياق الجلسة وفق studentId.',
        inputData: 'مفتاح الجلسة ($json.studentId)',
        processingData: 'حفظ واسترجاع الرسائل السابقة في النافذة',
        outputData: 'سياق المحادثة التراكمي للوكيل'
      },
      {
        id: 'call_search', x: 1460, y: 455, ico: '🔎', name: "Call 'NOVA AI - Lecture Search Tool'", ar: 'منفذ: أداة البحث في المحاضرات',
        n8nType: 'langchain.toolWorkflow', status: 'component', tone: 'turquoise',
        desc: 'أداة متصلة عبر منفذ ai_tool تستدعي المسار الفرعي للبحث في المحاضرات.',
        inputData: 'عبارة البحث (query) من قرار AI Agent',
        processingData: 'استدعاء مسار NOVA AI - Lecture Search Tool',
        outputData: 'أعلى 4 مقاطع محاضرات مرتبطة بالبحث'
      },
      {
        id: 'resp_fmt', x: 1460, y: 145, ico: '≡', name: 'NOVA Response Formatter', ar: 'منسق الاستجابة',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'يصيغ مخرجات الوكيل مع studentId وlearningMode في كائن الاستجابة.',
        inputData: 'مخرج output من AI Agent + بيانات Learning Request Processor',
        processingData: 'تعيين content, responseType, studentId, learningMode',
        outputData: '{ "content": "...", "responseType": "explanation", ... }'
      },
      {
        id: 'respond', x: 1460, y: 295, ico: '✓', name: 'Respond to Webhook', ar: 'إعادة الإجابة للواجهة',
        n8nType: 'n8n-nodes-base.respondToWebhook', status: 'active', tone: 'turquoise',
        desc: 'يرسل حزمة JSON المنسقة إلى واجهة الطالب.',
        inputData: 'حزمة الرد من NOVA Response Formatter',
        processingData: 'إرسال استجابة HTTP لطلب Webhook المفتوح',
        outputData: 'عرض الرد التعليمي على شاشة الهاتف'
      },
      {
        id: 'dis_ret', x: 1015, y: 645, ico: '▤', name: 'NOVA Knowledge Retrieval', ar: 'عقدة معطلة (JSON)',
        n8nType: 'dataTable.get', status: 'disabled', tone: '',
        desc: 'عقدة معطلة (disabled: true) في ملف JSON ولا تدخل في التنفيذ الفعال.',
        inputData: 'مربوطة نظرياً بعد Learning Request Processor',
        processingData: 'معطلة (Deactivated)',
        outputData: 'غير مفعلة'
      },
      {
        id: 'dis_ctx', x: 1235, y: 645, ico: '{}', name: 'NOVA Knowledge Context Builder', ar: 'عقدة معطلة (JSON)',
        n8nType: 'n8n-nodes-base.code', status: 'disabled', tone: '',
        desc: 'عقدة معطلة (disabled: true) في ملف JSON؛ حلت محلها أداة البحث للوكيل.',
        inputData: 'مخرجات الاسترجاع المعطلة',
        processingData: 'معطلة (Deactivated)',
        outputData: 'غير مفعلة'
      },
      {
        id: 'dis_msg', x: 1460, y: 645, ico: '✦', name: 'Message a model', ar: 'عقدة معطلة (JSON)',
        n8nType: 'googleGemini', status: 'disabled', tone: '',
        desc: 'عقدة معطلة (disabled: true) في ملف JSON؛ حل محلها نموذج الوكيل.',
        inputData: 'مخرجات بناء السياق المعطلة',
        processingData: 'معطلة (Deactivated)',
        outputData: 'غير مفعلة'
      }
    ],
    edges: [
      { from: 'webhook', to: 'edit_fields' },
      { from: 'edit_fields', to: 'if_conn' },
      { from: 'if_conn', to: 'edit_f1', portLabel: 'True (weak)' },
      { from: 'if_conn', to: 'edit_f2', portLabel: 'False (standard)' },
      { from: 'edit_f1', to: 'req_proc' },
      { from: 'edit_f2', to: 'req_proc' },
      { from: 'req_proc', to: 'ai_agent' },
      { from: 'gemini_model', to: 'ai_agent', kind: 'component', portLabel: 'ai_languageModel' },
      { from: 'simple_memory', to: 'ai_agent', kind: 'component', portLabel: 'ai_memory' },
      { from: 'call_search', to: 'ai_agent', kind: 'component', portLabel: 'ai_tool' },
      { from: 'ai_agent', to: 'resp_fmt' },
      { from: 'resp_fmt', to: 'respond' },
      { from: 'req_proc', to: 'dis_ret', disabled: true },
      { from: 'dis_ret', to: 'dis_ctx', disabled: true },
      { from: 'dis_ctx', to: 'dis_msg', disabled: true }
    ],
    branches: [
      {
        id: 'std_agent',
        label: 'التنفيذ الموثق (ID#110 · اتصال قياسي)',
        desc: 'فرع الاتصال القياسي عبر Edit Fields2 وتفاعل AI Agent مع Gemini والذاكرة وأداة البحث.',
        steps: ['webhook', 'edit_fields', 'if_conn', 'edit_f2', 'req_proc', 'ai_agent', 'resp_fmt', 'respond'],
        componentPulseOn: { ai_agent: ['gemini_model', 'simple_memory', 'call_search'] }
      },
      {
        id: 'weak_agent',
        label: 'محاكاة فرع الاتصال الضعيف (weak)',
        desc: 'مسار Edit Fields1 لضبط النمط low_bandwidth / text_only قبل الوصول إلى AI Agent.',
        steps: ['webhook', 'edit_fields', 'if_conn', 'edit_f1', 'req_proc', 'ai_agent', 'resp_fmt', 'respond'],
        componentPulseOn: { ai_agent: ['gemini_model', 'simple_memory', 'call_search'] }
      }
    ]
  },

  smartReminders: {
    id: 'smartReminders',
    name: 'NOVA AI – Smart Reminders',
    arTitle: 'مسار التذكيرات الذكية',
    screenshot: 'assets/screenshots/fig4-smart-reminders.png',
    figureRef: 'الشكل (4) من التقرير العملي — Version 0.4 (Oct 22, 14:06:36 · 164ms · ID#129)',
    vignette: 'محاكاة توضيحية لمسار التذكير · التقويم والساعة ← فروع الشرط والانتظار ← Gmail',
    eduPurpose: 'مساعدة الطالب على متابعة مهامه الدراسية ومراجعة الموضوعات في الوقت المناسب عبر تذكيرات بريدية منظمة.',
    techPurpose: 'استقبال طلب التذكير عبر Webhook، التحقق البرمجي من صحة المدخلات، التفريع بين التذكير الفوري (now) والمؤجل (later + Wait)، ثم فحص شرط البريد المسموح قبل الإرسال عبر Gmail.',
    systemRelation: 'مسار مساند مستقل يعمل عند تفعيل زر (ذكّرني) في الواجهة، منفصل عن مسار الإجابة عن الأسئلة.',
    evidence: 'الشكل (4) يوضح البنية المنشورة وتنفيذاً سريعاً (164ms في ID#129)؛ وتوضح شروط If2 وIf3 في JSON وجود قيد على بريد مسموح واحد في النسخة التجريبية.',
    limitations: 'التقرير ينبه إلى عدم توثيق اختبار مستقل لكل سيناريوهات التذكيرات؛ كما يتم حجب عنوان البريد الفعلي لحماية الخصوصية ولا تُرسل أي رسائل حقيقية من العرض.',
    inputExample: '{\n  "email": "[بريد_مسموح_محجوب_للخصوصية]",\n  "topic": "مراجعة الركائز الأربع للتعلم النقال",\n  "mode": "later",\n  "durationMinutes": 10\n}',
    outputExample: '{\n  "channel": "Gmail (Send a message)",\n  "delivery": "محاكاة توضيحية — دون إرسال بريد فعلي"\n}',
    nodes: [
      {
        id: 'wh_rem', x: 125, y: 375, ico: '↪', name: 'Webhook', ar: 'استقبال طلب التذكير',
        n8nType: 'n8n-nodes-base.webhook', status: 'active', tone: 'turquoise',
        desc: 'يستقبل طلب POST على مسار nova-smart-reminder متضمناً البريد والموضوع ونمط التوقيت والمدة.',
        inputData: '{ "email", "topic", "mode", "durationMinutes" }',
        processingData: 'استقبال طلب HTTP POST من زر «ذكّرني»',
        outputData: 'حزمة body الخام للطلب'
      },
      {
        id: 'edit_rem', x: 340, y: 375, ico: '✎', name: 'Edit Fields', ar: 'تنظيم بيانات الطلب',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'يهيئ email وtopic وmode وdurationMinutes (كقيمة رقمية).',
        inputData: 'كائن body الوارد من Webhook',
        processingData: 'استخراج الحقول وتحويل durationMinutes إلى Number',
        outputData: '{ "email", "topic", "mode", "durationMinutes" }'
      },
      {
        id: 'code_rem', x: 555, y: 375, ico: '{}', name: 'Code in JavaScript', ar: 'التحقق البرمجي من المدخلات',
        n8nType: 'n8n-nodes-base.code', status: 'active', tone: '', explodable: true,
        desc: 'يتحقق من صيغة البريد، طول الموضوع (3–200 حرف)، النمط (now/later)، والمدة (1–43200 دقيقة).',
        inputData: 'الحقول المنظمة من Edit Fields',
        processingData: 'فحص emailValid && topicValid && modeValid && durationValid',
        outputData: '{ ..., "valid": true|false, "durationMinutes": 0|N }'
      },
      {
        id: 'if_valid', x: 770, y: 375, ico: '⑂', name: 'If', ar: 'شرط صلاحية البيانات (valid)',
        n8nType: 'n8n-nodes-base.if', status: 'active', tone: 'amber',
        desc: 'يمرر الطلبات الصالحة فقط (valid === true) عبر المخرج True؛ أما False فغير موصول.',
        inputData: '{ "valid": true|false }',
        processingData: 'تقييم شرط boolean true على الحقل valid',
        outputData: 'True (main#0) → If1 | False → يتوقف المسار'
      },
      {
        id: 'if_mode', x: 985, y: 375, ico: '⑂', name: 'If1', ar: 'تحديد التوقيت (now / later)',
        n8nType: 'n8n-nodes-base.if', status: 'active', tone: 'amber',
        desc: 'يفرع المسار حسب mode: "now" للتذكير الفوري، و"later" للتذكير المؤجل.',
        inputData: '{ "mode": "now" | "later" }',
        processingData: 'مقارنة $json.mode === "now"',
        outputData: 'True → If2 (الفرع الفوري) | False → If3 (الفرع المؤجل)'
      },
      {
        id: 'if_allow_now', x: 1195, y: 210, ico: '⑂', name: 'If2', ar: 'شرط البريد المسموح (فوري)',
        n8nType: 'n8n-nodes-base.if', status: 'active', tone: '',
        desc: 'يتحقق من تطابق البريد مع العنوان المسموح في النسخة التجريبية (محجوب للخصوصية).',
        inputData: 'email.toLowerCase()',
        processingData: 'مطابقة البريد مع القائمة المسموحة قبل الإرسال الفوري',
        outputData: 'True → Send a message (Gmail)'
      },
      {
        id: 'gmail_now', x: 1445, y: 210, ico: '✉', name: 'Send a message', ar: 'إرسال تذكير فوري (Gmail)',
        n8nType: 'n8n-nodes-base.gmail', status: 'active', tone: 'violet',
        desc: 'يرسل رسالة التذكير التعليمية فوراً عبر Gmail (يُعرض هنا كمحاكاة توضيحية فقط).',
        inputData: 'البريد والموضوع المعتمدان',
        processingData: 'إرسال بريدي فوري (محاكاة توضيحية بدون إرسال فعلي)',
        outputData: 'إشعار تذكير فوري للطالب (محاكاة)'
      },
      {
        id: 'if_allow_later', x: 1055, y: 550, ico: '⑂', name: 'If3', ar: 'شرط البريد المسموح (مؤجل)',
        n8nType: 'n8n-nodes-base.if', status: 'active', tone: '',
        desc: 'يتحقق من تطابق البريد مع العنوان المسموح قبل الدخول في عقدة Wait.',
        inputData: 'email.toLowerCase()',
        processingData: 'مطابقة البريد مع القائمة المسموحة للفرع المؤجل',
        outputData: 'True → Wait'
      },
      {
        id: 'wait_node', x: 1270, y: 550, ico: '⏳', name: 'Wait', ar: 'الانتظار وفق المدة (دقائق)',
        n8nType: 'n8n-nodes-base.wait', status: 'active', tone: 'turquoise',
        desc: 'يؤخر متابعة التنفيذ بمقدار durationMinutes دقيقة قبل الإرسال.',
        inputData: '{ "durationMinutes": 10 }',
        processingData: 'تعليق التنفيذ زمنياً بمقدار durationMinutes دقيقة',
        outputData: 'استئناف التدفق بعد انقضاء المدة'
      },
      {
        id: 'gmail_later', x: 1485, y: 550, ico: '✉', name: 'Send a message1', ar: 'إرسال بعد الانتظار (Gmail)',
        n8nType: 'n8n-nodes-base.gmail', status: 'active', tone: 'violet',
        desc: 'يرسل رسالة التذكير عبر Gmail بعد انقضاء مدة Wait (محاكاة توضيحية فقط).',
        inputData: 'الطلب المستأنف بعد Wait',
        processingData: 'إرسال بريدي مؤجل (محاكاة توضيحية بدون إرسال فعلي)',
        outputData: 'إشعار تذكير مؤجل للطالب (محاكاة)'
      }
    ],
    edges: [
      { from: 'wh_rem', to: 'edit_rem' },
      { from: 'edit_rem', to: 'code_rem' },
      { from: 'code_rem', to: 'if_valid' },
      { from: 'if_valid', to: 'if_mode', portLabel: 'True (valid)' },
      { from: 'if_mode', to: 'if_allow_now', portLabel: 'True (now)' },
      { from: 'if_allow_now', to: 'gmail_now', portLabel: 'True' },
      { from: 'if_mode', to: 'if_allow_later', portLabel: 'False (later)' },
      { from: 'if_allow_later', to: 'wait_node', portLabel: 'True' },
      { from: 'wait_node', to: 'gmail_later' }
    ],
    branches: [
      {
        id: 'now_branch',
        label: 'فرع التذكير الفوري (mode = now · محاكاة)',
        desc: 'تحقق البيانات ثم التفريع عند If1 نحو المسار الفوري عبر If2 إلى Gmail دون مرور بـ Wait.',
        steps: ['wh_rem', 'edit_rem', 'code_rem', 'if_valid', 'if_mode', 'if_allow_now', 'gmail_now'],
        emitsEmail: 'تذكير فوري (محاكاة): حان وقت مراجعة الركائز الأربع للتعلم النقال.'
      },
      {
        id: 'later_branch',
        label: 'فرع التذكير المؤجل (mode = later + Wait · محاكاة)',
        desc: 'التفريع عند If1 نحو المسار المؤجل، التحقق في If3، الانتظار في Wait، ثم الإرسال عبر Send a message1.',
        steps: ['wh_rem', 'edit_rem', 'code_rem', 'if_valid', 'if_mode', 'if_allow_later', 'wait_node', 'gmail_later'],
        emitsEmail: 'تذكير مؤجل (محاكاة بعد Wait): تذكير بمراجعة المحاضرة حسب المدة المحددة.'
      },
      {
        id: 'invalid_branch',
        label: 'فرع رفض البيانات غير الصالحة (valid = false)',
        desc: 'توقف التنفيذ عند عقدة If عندما لا تجتاز المدخلات فحص JavaScript.',
        steps: ['wh_rem', 'edit_rem', 'code_rem', 'if_valid']
      }
    ]
  },

  lectureSearch: {
    id: 'lectureSearch',
    name: 'NOVA AI – Lecture Search Tool',
    arTitle: 'مسار البحث في المحاضرات التعليمية',
    screenshot: 'assets/screenshots/fig5-lecture-search.png',
    figureRef: 'الشكل (5) من التقرير العملي — Version 0.1 (Nov 14, 13:18:12 · 97ms · ID#140)',
    vignette: 'المكتبة الرقمية ← استرجاع 4 سجلات من nova_lectures وتطبيع الكلمات العربية برمجياً',
    eduPurpose: 'ربط إجابة المساعد الذكي بالمحتوى الدراسي المخزن بدلاً من الاقتصار على المعرفة العامة لنموذج الذكاء الاصطناعي وحدها.',
    techPurpose: 'مسار فرعي يُستدعى من AI Agent لاسترجاع سجلات جدول nova_lectures وتقسيم النصوص إلى مقاطع (1600 حرف) وتطبيع العربية وفرز أعلى 4 مقاطع بالكلمات المفتاحية.',
    systemRelation: 'يعمل كأداة استرجاع يستدعيها مسار تطوير المساعد الذكي (Agent Development) عبر منفذ ai_tool.',
    evidence: 'لقطة التنفيذ (ID#140) توثق تشغيل العقد الثلاث بنجاح في 97 مللي ثانية، واسترجاع 4 عناصر من جدول البيانات.',
    limitations: 'يعتمد على جدول n8n Data Tables وتطابق الكلمات بعد التطبيع في JavaScript؛ لا يستخدم قواعد بيانات متجهية (Vector DB) أو تضمينات دلالية (Embeddings).',
    inputExample: '{\n  "calledBy": "NOVA AI – Agent Development",\n  "query": "الفرق بين التعلم النقال والتعلم الإلكتروني"\n}',
    outputExample: '{\n  "knowledgeFound": true,\n  "retrievedPassages": 4,\n  "sources": ["Lecture-1.pdf", "Lecture-2.pdf"]\n}',
    nodes: [
      {
        id: 'exec_trigger', x: 320, y: 390, ico: '⇥', name: 'When Executed by Another Workflow', ar: 'بدء التنفيذ عند الاستدعاء',
        n8nType: 'executeWorkflowTrigger', status: 'active', tone: 'turquoise',
        desc: 'يُفعّل تلقائياً عند استدعاء الأداة من مسار AI Agent مع تمرير معامل query.',
        inputData: '{ "query": "عبارة البحث التعليمي" }',
        processingData: 'استقبال الاستدعاء الفرعي (1 item)',
        outputData: '{ "query": "..." }'
      },
      {
        id: 'get_rows', x: 800, y: 390, ico: '▤', name: 'Get row(s)', ar: 'استرجاع سجلات nova_lectures',
        n8nType: 'dataTable.get', status: 'active', tone: 'turquoise', explodable: true,
        desc: 'يسترجع صفوف المحاضرات المخزنة في جدول nova_lectures (4 عناصر في التنفيذ الموثق ID#140).',
        inputData: 'طلب قراءة جميع الصفوف (returnAll)',
        processingData: 'استرجاع lectureName و extractedText من الجدول',
        outputData: '4 سجلات محاضرات من nova_lectures'
      },
      {
        id: 'js_format', x: 1280, y: 390, ico: '{}', name: 'Code in JavaScript', ar: 'تطبيع العربية وتصنيف المقاطع',
        n8nType: 'n8n-nodes-base.code', status: 'active', tone: 'violet', explodable: true,
        desc: 'يزيل التشكيل، يوحد (أ/إ/آ→ا، ى→ي، ة→ه)، يستبعد كلمات التوقف، يقسم النص لمقاطع 1600 حرف، ويعيد أعلى 4 مقاطع.',
        inputData: 'سجلات المحاضرات الأربع + عبارة البحث query',
        processingData: 'تطبيع عربي + تقسيم 1600 حرف + عد تطابق الكلمات + slice(0, 4)',
        outputData: '{ "knowledgeFound": true, "retrievedPassages": 4, "sources": [...], "results": [...] }'
      }
    ],
    edges: [
      { from: 'exec_trigger', to: 'get_rows' },
      { from: 'get_rows', to: 'js_format' }
    ],
    branches: [
      {
        id: 'search_exec',
        label: 'التنفيذ الموثق (ID#140 · 97ms · 4 عناصر)',
        desc: 'استدعاء الأداة، جلب صفوف nova_lectures الأربعة، وتنفيذ خوارزمية المطابقة والتطبيع في JavaScript.',
        steps: ['exec_trigger', 'get_rows', 'js_format']
      }
    ]
  },

  mobileAgent: {
    id: 'mobileAgent',
    name: 'NOVA AI – Mobile Learning Agent',
    arTitle: 'مسار وكيل التعلم النقال الواعي بالسياق',
    screenshot: 'assets/screenshots/fig6-mobile-agent.png',
    figureRef: 'الشكل (6) من التقرير العملي — Version 0.1 (Oct 20, 11:27:42 · 4.928s · ID#65)',
    vignette: 'الهاتف الذكي (6 متغيرات سياقية) ← معالجة وتكييف الاستجابة ← العودة إلى شاشة الهاتف',
    eduPurpose: 'تقديم تجربة تعلم نقال واعية بالسياق تتكيف مع مستوى الطالب ووقته المتاح وحالة اتصاله ومكان تعلمه وطريقة التعلم المفضلة.',
    techPurpose: 'استقبال طلب الواجهة عبر Webhook، تفريع نمط الاتصال عند If، تجميع الطلب، استرجاع جدول nova_lectures وبناء السياق المعرفي (مقاطع 1800 حرف، أعلى 5)، التوليد عبر Gemini، وتنسيق الرد.',
    systemRelation: 'المسار الرئيس لتجربة الطالب عبر الهاتف المحمول والربط المباشر مع واجهة الويب العربية (127.0.0.1:8080).',
    evidence: 'الشكل (6) يوثق تنفيذاً ناجحاً خلال 4.928 ثانية (ID#65)، وقد أكدنا كافة العقد والروابط والكود الفعلي بالرجوع المباشر إلى الملف المصدر للمسار.',
    limitations: 'يعتمد على الاتصال بخدمة Gemini السحابية ولا يعمل دون إنترنت بصورة كاملة؛ والتكيّف يظهر في صياغة الاستجابة ونمط الوسائط وفق السياق.',
    inputExample: '{\n  "studentId": "student001",\n  "level": "beginner",\n  "time": 15,\n  "connection": "good",\n  "context": "home",\n  "goal": "explain",\n  "topic": "ما الفرق بين التعلم النقال والتعلم الإلكتروني؟"\n}',
    outputExample: '{\n  "learningMode": "standard",\n  "mediaPreference": "text_optional",\n  "content": "شرح عربي متكيف مع السياق + أسماء المحاضرات"\n}',
    nodes: [
      {
        id: 'm_wh', x: 135, y: 370, ico: '↪', name: 'Webhook', ar: 'استقبال طلب الهاتف (POST)',
        n8nType: 'n8n-nodes-base.webhook', status: 'active', tone: 'turquoise',
        desc: 'يستقبل طلب POST على مسار nova-student-input متضمناً السؤال والمدخلات السياقية.',
        inputData: 'طلب الطالب من واجهة الهاتف',
        processingData: 'فتح جلسة الاستجابة عبر responseNode',
        outputData: '{ "body": { "studentId", "topic", "goal", "level", "time", "connection", "context" } }'
      },
      {
        id: 'm_ef', x: 345, y: 220, ico: '✎', name: 'Edit Fields', ar: 'تجهيز الحقول السياقية',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'يستخرج السبعة حقول الأساسية من جسم الطلب.',
        inputData: 'كائن body الوارد من Webhook',
        processingData: 'تعيين studentId, topic, goal, level, time, connection, context',
        outputData: 'حقول السياق السبعة جاهزة للفحص'
      },
      {
        id: 'm_if', x: 495, y: 370, ico: '⑂', name: 'If', ar: 'فحص حالة الاتصال (weak)',
        n8nType: 'n8n-nodes-base.if', status: 'active', tone: 'amber',
        desc: 'يقارن قيمة connection بالنص "weak" لتحديد نمط النطاق والوسائط.',
        inputData: '{ "connection": "weak" | "good" }',
        processingData: 'مقارنة صارمة: $json.connection === "weak"',
        outputData: 'True → Edit Fields1 | False → Edit Fields2'
      },
      {
        id: 'm_ef1', x: 675, y: 210, ico: '✎', name: 'Edit Fields1', ar: 'نمط الاتصال الضعيف (True)',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'يضبط learningMode إلى low_bandwidth وmediaPreference إلى text_only.',
        inputData: 'طلب الطالب في حالة الاتصال الضعيف',
        processingData: 'تعيين low_bandwidth و text_only',
        outputData: 'تفضيلات الاستجابة المختصرة'
      },
      {
        id: 'm_ef2', x: 675, y: 540, ico: '✎', name: 'Edit Fields2', ar: 'النمط القياسي (False · ID#65)',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '',
        desc: 'الفرع الفعال في التنفيذ الموثق ID#65: يضبط standard وtext_optional.',
        inputData: 'طلب الطالب في حالة الاتصال الجيد/المتوسط',
        processingData: 'تعيين standard و text_optional',
        outputData: 'تفضيلات الاستجابة القياسية'
      },
      {
        id: 'm_proc', x: 895, y: 210, ico: '⌘', name: 'Learning Request Processor', ar: 'معالج الطلب التعليمي',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '', explodable: true,
        desc: 'يدمج كافة الحقول السياقية ونمط التعلم في كائن موحد.',
        inputData: 'مخرجات Edit Fields1 أو Edit Fields2',
        processingData: 'تضمين كافة الحقول (includeOtherFields)',
        outputData: 'سجل الطلب التعليمي المتكامل'
      },
      {
        id: 'm_ret', x: 1115, y: 210, ico: '▤', name: 'NOVA Knowledge Retrieval', ar: 'استرجاع جدول nova_lectures',
        n8nType: 'dataTable.get', status: 'active', tone: 'turquoise', explodable: true,
        desc: 'يسترجع صفوف المحاضرات المخزنة من جدول nova_lectures (4 عناصر).',
        inputData: 'طلب قراءة جدول nova_lectures',
        processingData: 'جلب السجلات المعالجة مسبقاً',
        outputData: 'قائمة المحاضرات المخزنة'
      },
      {
        id: 'm_ctx', x: 1345, y: 210, ico: '{}', name: 'NOVA Knowledge Context Builder', ar: 'بناء السياق المعرفي (1800 حرف)',
        n8nType: 'n8n-nodes-base.code', status: 'active', tone: 'turquoise', explodable: true,
        desc: 'يقسم المحاضرات إلى مقاطع (1800 حرف)، يقيم تطابق الكلمات (>2 أحرف)، ويختار أعلى 5 مقاطع.',
        inputData: 'صفوف المحاضرات + بيانات الطالب من Learning Request Processor',
        processingData: 'تقسيم 1800 حرف + ترتيب تنازلي + اختيار أعلى 5 مقاطع',
        outputData: '{ ...student, knowledgeContext, sources, knowledgeFound, retrievedPassages }'
      },
      {
        id: 'm_gem', x: 1035, y: 505, ico: '✦', name: 'Message a model', ar: 'توليد الاستجابة (Gemini)',
        n8nType: 'googleGemini', status: 'active', tone: 'violet', explodable: true,
        desc: 'يمرر السياق المعرفي وملف الطالب لنموذج models/gemini-3.5-flash-lite لصياغة الرد.',
        inputData: 'knowledgeContext + studentId, level, time, goal, learningMode',
        processingData: 'صياغة شرح أو ملخص أو اختبار متكيف باللغة العربية',
        outputData: '{ "content": { "parts": [{ "text": "..." }] } }'
      },
      {
        id: 'm_fmt', x: 1260, y: 505, ico: '≡', name: 'NOVA Response Formatter', ar: 'تنسيق الاستجابة النهائية',
        n8nType: 'n8n-nodes-base.set', status: 'active', tone: '', explodable: true,
        desc: 'يربط النص المولّد مع studentId وlearningMode في بنية الاستجابة.',
        inputData: 'مخرج Gemini + بيانات Learning Request Processor',
        processingData: 'تعيين content, responseType, studentId, learningMode',
        outputData: 'حزمة JSON النهائية للهاتف'
      },
      {
        id: 'm_resp', x: 1480, y: 505, ico: '✓', name: 'Respond to Webhook', ar: 'إعادة الرد للهاتف',
        n8nType: 'n8n-nodes-base.respondToWebhook', status: 'active', tone: 'turquoise',
        desc: 'يعيد الاستجابة التعليمية النهائية إلى شاشة الطالب.',
        inputData: 'حزمة الاستجابة المنسقة',
        processingData: 'إرسال رد HTTP POST إلى الواجهة المحلية',
        outputData: 'ظهور الإجابة ومصادر المحاضرات على شاشة الطالب'
      }
    ],
    edges: [
      { from: 'm_wh', to: 'm_ef' },
      { from: 'm_ef', to: 'm_if' },
      { from: 'm_if', to: 'm_ef1', portLabel: 'True (weak)' },
      { from: 'm_if', to: 'm_ef2', portLabel: 'False (standard)' },
      { from: 'm_ef1', to: 'm_proc' },
      { from: 'm_ef2', to: 'm_proc' },
      { from: 'm_proc', to: 'm_ret' },
      { from: 'm_ret', to: 'm_ctx' },
      { from: 'm_ctx', to: 'm_gem' },
      { from: 'm_gem', to: 'm_fmt' },
      { from: 'm_fmt', to: 'm_resp' }
    ],
    branches: [
      {
        id: 'good_conn',
        label: 'التنفيذ الموثق (ID#65 · وقت أطول واتصال جيد)',
        desc: '15 دقيقة في المنزل واتصال جيد ← فرع Edit Fields2 ← النمط القياسي standard / text_optional.',
        steps: ['m_wh', 'm_ef', 'm_if', 'm_ef2', 'm_proc', 'm_ret', 'm_ctx', 'm_gem', 'm_fmt', 'm_resp']
      },
      {
        id: 'weak_conn',
        label: 'محاكاة السياق المقيد (وقت محدود واتصال ضعيف)',
        desc: '3 دقائق في الحافلة واتصال ضعيف (weak) ← فرع Edit Fields1 ← نمط low_bandwidth / text_only.',
        steps: ['m_wh', 'm_ef', 'm_if', 'm_ef1', 'm_proc', 'm_ret', 'm_ctx', 'm_gem', 'm_fmt', 'm_resp']
      }
    ]
  }
};

/* Scene 14 Integrated Ecosystem Journeys (3 Independent Selectable Flows) */
window.NOVA_ECOSYSTEM_JOURNEYS = {
  lecture: {
    id: 'lecture',
    label: '1. رحلة المحاضرة (تغذية المعرفة)',
    desc: 'رحلة مستقلة لتحضير المحتوى: تنتقل المحاضرة من Google Drive عبر مسار Lecture Sync لتخزينها في قاعدة المعرفة nova_lectures قبل وصول أي سؤال.',
    steps: [
      { node: 'eco_drive', title: 'ملف PDF في Google Drive', detail: 'ظهور محاضرة جديدة (مثل Lecture-2.pdf) في مجلد المقرر.' },
      { node: 'eco_sync', title: 'مسار Lecture Sync', detail: 'التحقق من المعالجة السابقة، تنزيل الملف، وتحليل محتواه عبر Analyze document.' },
      { node: 'eco_db', title: 'جدول nova_lectures', detail: 'تخزين وتحديث صفوف المحتوى التعليمي لتصبح جاهزة للاسترجاع.' }
    ]
  },
  question: {
    id: 'question',
    label: '2. رحلة سؤال الطالب (التفاعل الذكي)',
    desc: 'عندما يطرح الطالب سؤالاً من هاتفه، يستقبله وكيل التعلم النقال (أو مسار تطوير الوكيل الذي يستدعي أداة البحث) ويستعين بقاعدة المعرفة وGemini لإرجاع الإجابة.',
    steps: [
      { node: 'eco_student', title: 'واجهة الطالب (الهاتف)', detail: 'إدخال السياق والوقت والاتصال وطرح السؤال التعليمي عبر Local API.' },
      { node: 'eco_mobile', title: 'Mobile Learning Agent', detail: 'فحص حالة الاتصال وتجهيز الطلب التعليمي الواعي بالسياق.' },
      { node: 'eco_db', title: 'قاعدة المعرفة nova_lectures', detail: 'استرجاع سجلات المحاضرات المرتبطة (أو عبر Lecture Search Tool عند استخدام الوكيل).' },
      { node: 'eco_gemini', title: 'نموذج Google Gemini', detail: 'توليد إجابة عربية متكيفة مستندة إلى المقاطع المسترجعة.' },
      { node: 'eco_student', title: 'عرض الإجابة والمصادر', detail: 'إرجاع الرد عبر Webhook وعرضه للطالب مع أسماء المحاضرات المرجعية.' }
    ]
  },
  reminder: {
    id: 'reminder',
    label: '3. رحلة التذكير التعليمي (المتابعة)',
    desc: 'رحلة منفصلة تبدأ من زر (ذكّرني) في الواجهة وتنتقل إلى مسار Smart Reminders للتحقق والانتظار عند اللزوم ثم الإرسال عبر Gmail.',
    steps: [
      { node: 'eco_student', title: 'طلب تذكير من الواجهة', detail: 'يحدد الطالب البريد والموضوع والتوقيت (الآن أو لاحقاً).' },
      { node: 'eco_rem', title: 'مسار Smart Reminders', detail: 'التحقق من صحة البيانات وشرط البريد المسموح وتفرع التوقيت (Wait عند التأجيل).' },
      { node: 'eco_gmail', title: 'خدمة البريد (Gmail)', detail: 'إرسال رسالة التذكير التعليمية (محاكاة توضيحية بدون إرسال فعلي).' }
    ]
  }
};

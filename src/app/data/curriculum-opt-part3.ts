import {Lesson} from '../models/devops.model';

export const MODULE_08_EXTRA: Lesson[] = [
  {
    id: 'obs-cost-cardinality',
    moduleId: 'observability-sre',
    number: '08.3',
    title: {
      ar: 'توفير 65% من فاتورة المراقبة: Cardinality Pruning و Tail Sampling',
      en: 'Observability FinOps: Cardinality Pruning & Tail Sampling',
    },
    subtitle: {
      ar: 'إيقاف انفجار فواتير Datadog / Prometheus بفلترة الـ Metrics غير المفيدة وأخذ عينات ذكية للـ Traces.',
      en: 'Cut observability bills 65% by dropping unused high-cardinality metrics and tail-sampling errors/slow traces.',
    },
    durationMin: 14,
    level: {ar: 'FinOps مراقبة', en: 'Observability FinOps'},
    optimizationImpact: {
      category: 'finops',
      metricTitle: {ar: 'تكلفة تخزين الـ Metrics والـ Traces', en: 'Monthly Observability Ingestion Bill'},
      beforeLabel: {ar: 'تخزين 100% من Traces الناجحة + Labels عشوائية', en: '100% Trace Ingestion + Unbounded Labels'},
      afterLabel: {ar: 'Relabel Drop + Tail Sampling (100% Errors / 5% OK)', en: 'Metric Relabeling + Smart Tail Sampling'},
      beforeValue: '$3,100 / mo',
      afterValue: '$1,050 / mo',
      improvementBadge: {ar: 'توفير 66% ($2,050/شهر)', en: '66% Bill Reduction'},
      improvementPct: 66,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف يتم الـ Optimization في أنظمة المراقبة؟',
          en: 'Keep 100% of Errors While Cutting Ingestion by 66%',
        },
        body: {
          ar: 'أغلب شركات التقنية تدفع على أنظمة المراقبة أكثر مما تدفع على قواعد البيانات! لماذا تخزّن مليون Trace لطلبات GET /health عادية 200 OK؟ باستخدام OpenTelemetry Collector Tail-Based Sampling نحتفظ بـ 100% من الأخطاء (5xx) والطلبات البطيئة (>500ms)، ونأخذ عينة 5% فقط من الطلبات العادية، مع إسقاط الـ Metrics غير المستخدمة عبر metric_relabel_configs.',
          en: 'Logging 100% of healthy /health traces burns massive ingestion budgets. With OpenTelemetry Tail-Based Sampling, the collector buffers spans briefly and keeps 100% of errors and slow (>500ms) traces while sampling only 5% of nominal traffic—and Prometheus metric_relabel_configs drops noisy unused series before TSDB write.',
        },
      },
    ],
    nodes: [
      {
        id: 'otel',
        label: {ar: 'تدفق خام 100% Telemetry', en: 'Raw OTel Stream (100%)'},
        sublabel: '50k spans/sec',
        icon: 'sensors',
        x: 110,
        y: 180,
        role: {ar: 'تجمع كل الـ Metrics والـ Traces والـ Logs قبل التخزين.', en: 'Receives full high-volume telemetry from all pods.'},
        commonFailure: {ar: 'إرسال البيانات مباشرة لمزود SaaS بدون Collector وسيط.', en: 'Shipping unfiltered telemetry directly to paid SaaS.'},
      },
      {
        id: 'filter',
        label: {ar: 'بوابة OTel Tail Sampler', en: 'OTel Collector Filter'},
        sublabel: '100% Errors · 5% OK',
        icon: 'filter_alt',
        x: 420,
        y: 180,
        role: {ar: 'تحتفظ بكل الأعطال وتُسقط التكرار غير المفيد والـ High-Cardinality.', en: 'Retains every error/slow trace and drops noisy healthcheck spans.'},
        commonFailure: {ar: 'استخدام Head Sampling الأعمى فيضيع أثر عطل نادر.', en: 'Head sampling dropping rare 500 error traces.'},
      },
      {
        id: 'store',
        label: {ar: 'تخزين مضغوط (-66%)', en: 'Lean TSDB & Trace Store'},
        sublabel: '$1,050/mo · Zero Blind Spots',
        icon: 'savings',
        x: 710,
        y: 180,
        role: {ar: 'يحتفظ بالرؤية الكاملة للمشاكل بثلث التكلفة.', en: 'Full error visibility at one-third the storage cost.'},
        commonFailure: {ar: 'حذف سجلات الأخطاء لتقليل التكلفة.', en: 'Blindly dropping logs instead of filtering noise.'},
      },
    ],
    edges: [
      {id: 'e-o-f', from: 'otel', to: 'filter', label: '50k/s Raw'},
      {id: 'e-f-s', from: 'filter', to: 'store', label: 'Smart 12% Kept'},
    ],
    steps: [
      {
        id: 'obf-1',
        title: {ar: '1. الاحتفاظ بـ 100% من الأعطال وتقليص التكلفة 66%', en: '1. Retain 100% Errors & Prune 88% Noise'},
        narration: {
          ar: 'يعاين OTel Collector كل Trace قبل الحفظ: أي خطأ 500 أو زمن >500ms يُحفظ فوراً، بينما تُختصر الطلبات الناجحة السريعة لـ 5%.',
          en: 'Tail sampler keeps 100% of error and high-latency traces while sampling fast 200 OK traffic at 5%, slashing spend 66%.',
        },
        activeNodeIds: ['otel', 'filter', 'store'],
        activeEdgeIds: ['e-o-f', 'e-f-s'],
        nodeStatuses: {otel: 'active', filter: 'healthy', store: 'healthy'},
        metrics: [
          {label: {ar: 'تغطية الأخطاء', en: 'Error Visibility'}, value: '100% Kept', tone: 'nominal'},
          {label: {ar: 'الفاتورة الشهرية', en: 'Ingestion Cost'}, value: '$3,100 → $1,050', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@obs-console:~$',
      missionTitle: {ar: 'اكتشاف أكثر Metrics استهلاكاً للـ Cardinality', en: 'Audit Top Cardinality Metrics in Prometheus'},
      scenarioContext: {
        ar: 'استخدم أداة promtool لفحص قاعدة TSDB واكتشاف السلاسل الزمنية المكلفة.',
        en: 'Analyze TSDB cardinality with promtool to identify bloated metric families.',
      },
      objectives: [
        {
          id: 'obj-tsdb',
          instruction: {ar: 'حلل أعلى Metrics في Cardinality عبر promtool tsdb', en: 'Inspect top series counts with promtool tsdb'},
          hintCommand: 'promtool tsdb analyze /prometheus/data',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['promtool tsdb analyze', 'promtool tsdb'],
          marksObjective: 'obj-tsdb',
          output: `Highest cardinality metric names:\n  482,190  http_request_duration_seconds_bucket (has leaky path param)\n   14,200  kube_pod_status_phase\nRecommendation: drop raw IDs via metric_relabel_configs`,
        },
      ],
    },
    blueprint: {
      filename: 'otel-tail-sampling.yaml',
      language: 'yaml',
      summary: {
        ar: 'إعداد OpenTelemetry Collector الذكي لحفظ كل الأخطاء وتقليل التكلفة 66%.',
        en: 'OpenTelemetry tail_sampling processor keeping all errors and slow traces.',
      },
      code: `processors:
  tail_sampling:
    decision_wait: 10s
    policies:
      - name: errors-policy
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: slow-traces
        type: latency
        latency: { threshold_ms: 500 }
      - name: baseline-sample
        type: probabilistic
        probabilistic: { sampling_percentage: 5 }`,
      highlights: [
        {
          lineRange: '5–13',
          title: {ar: 'حفظ الأخطاء والبطء 100% وعينة 5% للسليم', en: '100% Errors + 5% Healthy Baseline'},
          explanation: {
            ar: 'أفضل توازن FinOps في المراقبة: لا تفقد أي عطل وتدفع على 5% فقط من التكرار.',
            en: 'Zero blind spots during incidents while eliminating 95% of repetitive healthy trace cost.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-obf-1',
        question: {
          ar: 'لماذا يتفوق Tail-Based Sampling على Head-Based Sampling في خفض التكلفة دون فقدان الأخطاء؟',
          en: 'Why does Tail-Based Sampling beat Head-Based Sampling when optimizing observability costs?',
        },
        options: [
          {ar: 'لأن القرار يُتخذ بعد اكتمال الطلب، فيمكن الاحتفاظ بـ 100% من الأخطاء وإسقاط 95% من الطلبات السليمة فقط', en: 'It decides after the trace completes, preserving 100% of error/slow traces while sampling healthy ones'},
          {ar: 'لأنه يحذف جميع السجلات تلقائياً', en: 'Because it deletes all logs'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'Head Sampling يقرر عند بداية الطلب قبل معرفة هل سينجح أم يفشل؛ أما Tail Sampling فيرى النتيجة النهائية أولاً.',
          en: 'Head sampling guesses blindly at request start; tail sampling inspects final HTTP status and latency before keeping.',
        },
      },
    ],
  },
  {
    id: 'obs-burn-rate-alerts',
    moduleId: 'observability-sre',
    number: '08.4',
    title: {
      ar: 'هندسة التنبيهات الدقيقة: Multi-Window Burn-Rate Alerts',
      en: 'Precision Alerting: Multi-Window SLO Burn-Rate Alerts',
    },
    subtitle: {
      ar: 'القضاء على إرهاق التنبيهات الكاذبة (Alert Fatigue) وإيقاظ الفريق فقط عندما يتهدد الـ SLO فعلاً.',
      en: 'Eliminate 3 AM false-positive pages using Google SRE multi-window Error Budget burn-rate alerts.',
    },
    durationMin: 12,
    level: {ar: 'SRE عملي', en: 'SRE Practice'},
    optimizationImpact: {
      category: 'reliability',
      metricTitle: {ar: 'تقليل الإنذارات الكاذبة وزمن الاستجابة', en: 'False Alert Noise & Engineer MTTR'},
      beforeLabel: {ar: 'تنبيهات على CPU > 80% أو ومضة 5xx 10ث', en: 'Noisy Threshold Alerts (CPU > 80%)'},
      afterLabel: {ar: 'تنبيه متعدد النوافذ (1h & 5m Burn Rate 14.4x)', en: 'Multi-Window SLO Burn Alerts'},
      beforeValue: '42 pages/wk (85% noise)',
      afterValue: '3 pages/wk (100% real)',
      improvementBadge: {ar: 'خفض الضوضاء 93%', en: '93% Alert Noise Eliminated'},
      improvementPct: 93,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا تفشل تنبيهات CPU > 80% التقليدية؟',
          en: 'Symptom-Based Burn-Rate Alerting vs Cause-Based Noise',
        },
        body: {
          ar: 'ارتفاع CPU إلى 90% أثناء تشغيل مهمة ليلية ليس عطلاً إذا كانت استجابة المستخدمين 200 OK في 40ms! التنبيه الاحترافي يقيس سرعة احتراق ميزانية الأخطاء (Burn Rate) عبر نافذتين (مثلاً 5 دقائق و 1 ساعة معاً): إذا احترقت 2% من ميزانية الشهر خلال ساعة (14.4x)، أطلق Pager فوراً.',
          en: 'High CPU during a batch job is harmless if users still get 200 OK in 40ms. Multi-window burn-rate alerts page engineers only when error budget is burning fast across BOTH short (5m) and long (1h) windows—confirming a real, ongoing customer-facing incident.',
        },
      },
    ],
    nodes: [
      {
        id: 'raw',
        label: {ar: 'ضوضاء عابرة (CPU 90%)', en: 'Transient Blip / Batch'},
        sublabel: '0 Customer Impact',
        icon: 'waves',
        x: 110,
        y: 110,
        role: {ar: 'أحداث قصيرة لا تؤثر على المستخدم.', en: 'Brief harmless spikes.'},
        commonFailure: {ar: 'إيقاظ المهندس الساعة 3 فجراً بلا سبب.', en: 'Waking on-call for harmless CPU bursts.'},
      },
      {
        id: 'burn',
        label: {ar: 'فاحص Burn Rate المزدوج', en: 'Dual-Window Burn Gate'},
        sublabel: '5m AND 1h > 14.4x',
        icon: 'speed',
        x: 420,
        y: 180,
        role: {ar: 'يتحقق من استمرار العطل في نافذتين زمنيتين.', en: 'Confirms sustained error budget burn across 5m and 1h.'},
        commonFailure: {ar: 'نافذة واحدة طويلة لا تلاحظ العطل السريع أو تتأخر في التوقف.', en: 'Single long window keeps paging after fix.'},
      },
      {
        id: 'page',
        label: {ar: 'إنذار دقيق للمناوب', en: 'High-Signal Pager'},
        sublabel: '93% Less Noise',
        icon: 'notifications_active',
        x: 710,
        y: 180,
        role: {ar: 'يصل فقط عند تأثر فعلي للمستخدمين.', en: 'Pages solely when customer SLO is genuinely threatened.'},
        commonFailure: {ar: 'تراكم الإنذارات حتى يفقد الفريق الثقة.', en: 'Alert fatigue masking genuine SEV-1 outages.'},
      },
    ],
    edges: [
      {id: 'e-r-b', from: 'raw', to: 'burn', label: 'Suppressed'},
      {id: 'e-b-p', from: 'burn', to: 'page', label: 'Real SEV-1 Only'},
    ],
    steps: [
      {
        id: 'br-1',
        title: {ar: '1. تصفية الضوضاء وإطلاق التنبيه للأعطال الحقيقية فقط', en: '1. Suppress Harmless Spikes & Page Real Burn'},
        narration: {
          ar: 'يتجاهل النظام ومضات 10 ثوانٍ وارتفاعات CPU الخلفية، ويُطلق التنبيه فقط عندما تحترق الميزانية بمعدل 14.4x في النافذتين.',
          en: 'Dual-window check filters transient spikes automatically and pages only on true sustained SLO burn.',
        },
        activeNodeIds: ['raw', 'burn', 'page'],
        activeEdgeIds: ['e-r-b', 'e-b-p'],
        nodeStatuses: {raw: 'idle', burn: 'active', page: 'healthy'},
        metrics: [
          {label: {ar: 'إنذارات أسبوعية', en: 'Pages / Week'}, value: '42 → 3', tone: 'nominal'},
          {label: {ar: 'دقة التنبيه', en: 'Signal Accuracy'}, value: '100%', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@obs-console:~$',
      missionTitle: {ar: 'اختبار قواعد تنبيه Prometheus بـ promtool', en: 'Unit-Test Prometheus Alert Rules'},
      scenarioContext: {
        ar: 'شغّل promtool test rules للتأكد من إطلاق التنبيه عند معدل احتراق 14.4x فقط.',
        en: 'Validate alert rule accuracy using promtool check and test.',
      },
      objectives: [
        {
          id: 'obj-pchk',
          instruction: {ar: 'افحص صحة ملف قواعد التنبيه عبر promtool check rules', en: 'Validate alert rules syntax with promtool'},
          hintCommand: 'promtool check rules slo-burn-alerts.yml',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['promtool check rules slo-burn-alerts.yml', 'promtool check rules'],
          marksObjective: 'obj-pchk',
          output: `Checking slo-burn-alerts.yml\n  SUCCESS: 2 rules found (valid syntax & labels)`,
        },
      ],
    },
    blueprint: {
      filename: 'slo-burn-alerts.yml',
      language: 'yaml',
      summary: {
        ar: 'قاعدة تنبيه Google SRE القياسية بمعدل احتراق 14.4x على نافذتي 1h و 5m.',
        en: 'Google SRE multi-window burn-rate Prometheus alert rule.',
      },
      code: `- alert: OrdersErrorBudgetBurnCritical
  expr: |
    (
      job:slo_errors_per_request:ratio_rate1h{job="orders"} > (14.4 * 0.001)
      and
      job:slo_errors_per_request:ratio_rate5m{job="orders"} > (14.4 * 0.001)
    )
  labels:
    severity: page`,
      highlights: [
        {
          lineRange: '4–6',
          title: {ar: 'الشرط المزدوج AND للنافذتين', en: 'Short + Long Window AND Gate'},
          explanation: {
            ar: 'يضمن أن العطل لم ينتهِ قبل دقيقة (5m) وأنه مؤثر بدرجة كافية (1h) لتجنب إعادة الفتح والإغلاق المزعج.',
            en: '5m window stops paging fast once fixed; 1h window guarantees real impact.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-br-1',
        question: {
          ar: 'ما فائدة وجود نافذة قصيرة (5m) بجانب النافذة الطويلة (1h) في تنبيهات Burn Rate؟',
          en: 'Why pair a short window (5m) with a long window (1h) using AND in burn-rate alerts?',
        },
        options: [
          {ar: 'لإيقاف التنبيه بسرعة خلال دقائق فور إصلاح العطل وعدم إبقاء الإنذار مفتوحاً لساعة كاملة', en: 'So the alert resolves within minutes after a fix instead of staying stuck firing for a full hour'},
          {ar: 'لمضاعفة حجم قاعدة Prometheus', en: 'To double Prometheus memory consumption'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'النافذة الطويلة وحدها تظل حمراء ساعة كاملة حتى بعد الحل؛ إضافة 5m AND توقف التنبيه فور تحسن الخدمة.',
          en: 'A 1h-only alert stays red long after recovery; pairing with 5m resolves the page as soon as error rate drops.',
        },
      },
    ],
  },
  {
    id: 'obs-loadtest-dbpool',
    moduleId: 'observability-sre',
    number: '08.5',
    title: {
      ar: 'اختبار التحمل بـ k6 وضبط DB Connection Pools و PgBouncer',
      en: 'Load Testing with k6 & DB Connection Pool Optimization',
    },
    subtitle: {
      ar: 'اكتشف اختناقات الإنتاج قبل العملاء، واضبط Pool قواعد البيانات لمنع انهيار Postgres عند التوسع.',
      en: 'Benchmark bottlenecks before launch with k6 and prevent Postgres connection exhaustion using PgBouncer.',
    },
    durationMin: 14,
    level: {ar: 'تحسين الأداء', en: 'Performance Lab'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'أداء قاعدة البيانات تحت توسع 40 Pod', en: 'DB Latency & Max Connections (40 Pods)'},
      beforeLabel: {ar: '40 Pod × 25 اتصال مباشر = 1,000 اتصال تقتل Postgres', en: '40 Pods × 25 Direct Conns (Exhausted)'},
      afterLabel: {ar: 'PgBouncer Transaction Pooling (80 اتصال فعلي)', en: 'PgBouncer Transaction Pool (80 Active)'},
      beforeValue: '1,000 Conns · 940ms p95',
      afterValue: '80 Conns · 32ms p95',
      improvementBadge: {ar: 'تقليص الاتصالات 92% · أسرع 29x', en: '92% Fewer Conns · 29x Faster'},
      improvementPct: 92,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا ينهار Postgres عندما يتوسع Kubernetes إلى 40 Pod؟',
          en: 'Why Kubernetes Autoscaling Can Crash Your Database',
        },
        body: {
          ar: 'كل عملية اتصال في Postgres تستهلك ~10MB RAM وسياق CPU. لو كان لكل Pod Pool بحجم 25، فعند توسع HPA من 4 Pods إلى 40 Pod تقفز الاتصالات فجأة من 100 إلى 1,000 فتنهار قاعدة البيانات! الحل: اختبار التحمل مسبقاً بأداة k6 ووضع PgBouncer في وضع Transaction Pooling لتمرير 1,000 طلب عبر 80 اتصالاً فعلياً فقط.',
          en: 'Every Postgres connection spawns a backend process (~10MB RAM). When HPA scales from 4 to 40 pods with 25-conn pools each, 1,000 connections slam the database! Stress-test with k6 and place PgBouncer in transaction pooling mode to multiplex 1,000 app connections into 80 real DB slots.',
        },
      },
    ],
    nodes: [
      {
        id: 'k6',
        label: {ar: 'ضغط اختبار k6 (2,000 VU)', en: 'k6 Load Test + 40 Pods'},
        sublabel: '1,000 App Conns',
        icon: 'speed',
        x: 110,
        y: 180,
        role: {ar: 'يحاكي ذروة زوار حقيقية قبل إطلاق الميزة.', en: 'Simulates Black Friday concurrency spikes.'},
        commonFailure: {ar: 'اكتشاف اختناق القاعدة يوم الإطلاق من شكاوى العملاء.', en: 'Discovering DB max_connections errors in prod.'},
      },
      {
        id: 'pgb',
        label: {ar: 'وسيط PgBouncer Pool', en: 'PgBouncer Multiplexer'},
        sublabel: 'Transaction Mode · 80 Slots',
        icon: 'hub',
        x: 420,
        y: 180,
        role: {ar: 'يشارك 80 اتصالاً حقيقياً بكفاءة بين آلاف الطلبات القصيرة.', en: 'Multiplexes 1,000 app sessions over 80 fast DB connections.'},
        commonFailure: {ar: 'فشل الجلسات الطويلة إذا استُخدمت prepared statements غير متوافقة.', en: 'Prepared statement issues without protocol tuning.'},
      },
      {
        id: 'pg',
        label: {ar: 'قاعدة Postgres مستقرة', en: 'Healthy Postgres Primary'},
        sublabel: '32ms p95 · 25% CPU',
        icon: 'storage',
        x: 710,
        y: 180,
        role: {ar: 'تعمل ضمن منطقتها المثالية بعيداً عن Swap أو Context Switching.', en: 'Stays within optimal connection count with 32ms p95.'},
        commonFailure: {ar: 'خطأ FATAL: sorry, too many clients already.', en: 'FATAL: sorry, too many clients already.'},
      },
    ],
    edges: [
      {id: 'e-k-pgb', from: 'k6', to: 'pgb', label: '1,000 Virtual Conns'},
      {id: 'e-pgb-pg', from: 'pgb', to: 'pg', label: '80 Pooled Conns'},
    ],
    steps: [
      {
        id: 'k6-1',
        title: {ar: '1. تمرير 1,000 اتصال عبر 80 فتحة في PgBouncer', en: '1. Multiplex 1,000 App Sessions Over 80 DB Slots'},
        narration: {
          ar: 'يمتص PgBouncer توسع الـ 40 Pod ويبقي Postgres عند 80 اتصالاً فقط بزمن استجابة 32ms.',
          en: 'PgBouncer absorbs 40-pod HPA scaling cleanly, keeping Postgres at 80 active connections and 32ms p95.',
        },
        activeNodeIds: ['k6', 'pgb', 'pg'],
        activeEdgeIds: ['e-k-pgb', 'e-pgb-pg'],
        nodeStatuses: {k6: 'active', pgb: 'healthy', pg: 'healthy'},
        metrics: [
          {label: {ar: 'اتصالات Postgres', en: 'Active DB Conns'}, value: '1,000 → 80', tone: 'nominal'},
          {label: {ar: 'p95 الاستعلام', en: 'Query p95'}, value: '940ms → 32ms', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@perf-lab:~$',
      missionTitle: {ar: 'تشغيل اختبار ضغط k6 وفحص عتبة p95', en: 'Run k6 Load Benchmark & Check Thresholds'},
      scenarioContext: {
        ar: 'شغّل سكربت k6 وتأكد من تحقق شرط p(95)<100ms بدون أخطاء.',
        en: 'Run k6 load test script and inspect p95 latency and check thresholds.',
      },
      objectives: [
        {
          id: 'obj-k6',
          instruction: {ar: 'نفّذ اختبار الحمل بـ k6 run load-test.js', en: 'Execute k6 load benchmark'},
          hintCommand: 'k6 run load-test.js',
        },
      ],
      virtualFiles: {
        'load-test.js': `import http from 'k6/http';\nimport { check } from 'k6';\nexport const options = { vus: 200, duration: '30s', thresholds: { http_req_duration: ['p(95)<100'] } };`,
      },
      commands: [
        {
          match: ['k6 run load-test.js', 'k6 run'],
          marksObjective: 'obj-k6',
          output: `running (30.0s), 200/200 VUs\n  ✓ http_req_duration..........: avg=18.4ms p(95)=32.1ms (<100ms PASS)\n  ✓ http_req_failed............: 0.00% (0 out of 48,210)`,
        },
      ],
    },
    blueprint: {
      filename: 'load-test.js',
      language: 'javascript',
      summary: {
        ar: 'اختبار k6 يُدمج في الـ CI/Staging لفحص عتبة الأداء p95 قبل النشر للإنتاج.',
        en: 'k6 performance regression gate enforcing p95 < 100ms and <0.1% errors.',
      },
      code: `import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 200 },
    { duration: '1m', target: 200 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<100'],
    http_req_failed: ['rate<0.001'],
  },
};

export default function () {
  const res = http.get('https://staging.shop.io/api/orders');
  check(res, { 'status is 200': (r) => r.status === 200 });
}`,
      highlights: [
        {
          lineRange: '9–12',
          title: {ar: 'بوابة أداء آلية Thresholds', en: 'Automated Performance Gates'},
          explanation: {
            ar: 'لو ارتفع p95 فوق 100ms في Staging، يعود k6 بكود فشل ويمنع وصول التباطؤ للإنتاج.',
            en: 'Fails CI exit code automatically if p95 latency regresses past 100ms.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-k6-1',
        question: {
          ar: 'ما دور PgBouncer في وضع Transaction Pooling عندما يتوسع Kubernetes إلى 40 Pod؟',
          en: 'How does PgBouncer in Transaction Pooling mode protect PostgreSQL during 40-pod autoscaling?',
        },
        options: [
          {ar: 'يعيد استخدام عدد محدود من اتصالات DB الحقيقية عبر آلاف الجلسات اللحظية بدلاً من فتح 1,000 اتصال مباشر', en: 'Multiplexes thousands of app connections over a small bounded pool of real Postgres backend slots'},
          {ar: 'يحول قاعدة البيانات إلى تخزين ملفات نصية', en: 'Converts Postgres tables to JSON files'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'Transaction Pooling يسند الاتصال لطلب واحد فقط ثم يحرره فوراً لـ Pod آخر.',
          en: 'Each transaction borrows a backend slot briefly and returns it immediately, keeping DB memory/CPU flat.',
        },
      },
    ],
  },
];

export const MODULE_09_EXTRA: Lesson[] = [
  {
    id: 'devsecops-shiftleft-speed',
    moduleId: 'devsecops-hardening',
    number: '09.2',
    title: {
      ar: 'تسريع DevSecOps: فحص الأسرار التفاضلي و SBOM (Shift-Left)',
      en: 'Fast Shift-Left Security: Gitleaks, SBOM & Pre-Commit',
    },
    subtitle: {
      ar: 'إيقاف تسرب المفاتيح في 0.8 ثانية على جهاز المطور قبل وصولها أصلاً لـ Git.',
      en: 'Block leaked API keys in 0.8s at commit time and generate CycloneDX SBOMs without slowing pipelines.',
    },
    durationMin: 12,
    level: {ar: 'أمن وسرعة', en: 'Security & Speed'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'زمن كشف الأسرار وتكلفة التدوير الطارئ', en: 'Secret Leak Detection Speed'},
      beforeLabel: {ar: 'اكتشاف مفتاح AWS بعد رفعه بـ 3 أيام', en: 'Scanning Entire History Post-Push'},
      afterLabel: {ar: 'Pre-commit Gitleaks التفاضلي (0.8s) + SBOM', en: 'Incremental Diff Gitleaks (0.8s) + SBOM'},
      beforeValue: '3 days · $8k Leak Risk',
      afterValue: '0.8 sec · 0 Leaks',
      improvementBadge: {ar: 'منع فوري قبل الـ Push', en: 'Sub-Second Pre-Push Block'},
      improvementPct: 98,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا تفشل الفرق في تفعيل الفحوصات الأمنية؟ لأنها بطيئة!',
          en: 'Making Security Fast Enough That Developers Love It',
        },
        body: {
          ar: 'إذا استغرق الفحص الأمني 12 دقيقة في كل PR، سيبحث المطورون عن طرق لتجاوزه! تحسين DevSecOps يتم عبر فحص الـ Diff فقط (Incremental Scanning) بـ Gitleaks في 0.8 ثانية عند الـ commit، وتوليد SBOM (قائمة مكونات البرنامج) مرة واحدة عند بناء الصورة لعدم إعادة فحص الكود بلا داعٍ.',
          en: 'Slow 12-minute security scans tempt teams to bypass gates. Incremental scanning checks only the changed commit diff in 0.8s via Gitleaks pre-commit hooks, while Syft generates a reusable SBOM once at build time so vulnerability checks run in milliseconds.',
        },
      },
    ],
    nodes: [
      {
        id: 'dev',
        label: {ar: 'فحص محلي Pre-Commit', en: 'Pre-Commit Gitleaks'},
        sublabel: '0.8s Diff Scan',
        icon: 'key_off',
        x: 110,
        y: 180,
        role: {ar: 'يمنع كتابة أي AWS/Stripe Key في Git التاريخي أصلاً.', en: 'Blocks accidental secret commits locally before push.'},
        commonFailure: {ar: 'حذف السر بـ Commit لاحق؛ يبقى ظاهراً في git log للأبد!', en: 'Deleting a secret in a second commit leaves it in Git history.'},
      },
      {
        id: 'sbom',
        label: {ar: 'توليد SBOM بـ Syft', en: 'CycloneDX SBOM'},
        sublabel: 'Software Bill of Materials',
        icon: 'list_alt',
        x: 420,
        y: 180,
        role: {ar: 'يوثق كل المكتبات داخل الصورة لفحص أي ثغرة جديدة خلال ثانية.', en: 'Inventories all packages so zero-day CVEs are matched instantly.'},
        commonFailure: {ar: 'إعادة تنزيل 500 صورة لمعرفة من المتأثر بثغرة جديدة.', en: 'Re-pulling hundreds of images during zero-day triage.'},
      },
      {
        id: 'gate',
        label: {ar: 'بوابة نشر موثقة', en: 'Verified Artifact'},
        sublabel: 'Zero Leaked Creds',
        icon: 'verified_user',
        x: 710,
        y: 180,
        role: {ar: 'تجمع السرعة مع الجاهزية الفورية للتدقيق الأمني.', en: 'Audit-ready release with sub-second security overhead.'},
        commonFailure: {ar: 'تعطيل الفحوصات بحجة البطء.', en: 'Disabling security checks to save CI time.'},
      },
    ],
    edges: [
      {id: 'e-d-s', from: 'dev', to: 'sbom', label: '0.8s Clean Diff'},
      {id: 'e-s-g', from: 'sbom', to: 'gate', label: 'SBOM Attached'},
    ],
    steps: [
      {
        id: 'sl-1',
        title: {ar: '1. حجب الأسرار قبل الـ Push وتوليد SBOM فوري', en: '1. Block Secrets Pre-Push & Attach SBOM'},
        narration: {
          ar: 'يتحقق Gitleaks من السطور المعدّلة فقط في أقل من ثانية، ويُرفق Syft ملف SBOM مع الصورة لتسريع أي تدقيق مستقبلي.',
          en: 'Gitleaks scans staged diff in 0.8s before git push; Syft attaches a CycloneDX SBOM for instant CVE queries.',
        },
        activeNodeIds: ['dev', 'sbom', 'gate'],
        activeEdgeIds: ['e-d-s', 'e-s-g'],
        nodeStatuses: {dev: 'healthy', sbom: 'active', gate: 'healthy'},
        metrics: [
          {label: {ar: 'زمن الفحص', en: 'Scan Latency'}, value: '0.8 sec', tone: 'nominal'},
          {label: {ar: 'الأسرار المسربة', en: 'Leaked Secrets'}, value: '0', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@workstation:~/app$',
      missionTitle: {ar: 'تشغيل Gitleaks وتوليد ملف SBOM', en: 'Run Gitleaks Secret Scan & Syft SBOM'},
      scenarioContext: {
        ar: 'افحص المستودع بـ gitleaks protect ثم ولّد قائمة المكونات SBOM للصورة.',
        en: 'Scan staged files with gitleaks and generate a CycloneDX SBOM via syft.',
      },
      objectives: [
        {
          id: 'obj-gl',
          instruction: {ar: 'افحص التعديلات بحثاً عن مفاتيح مسربة بـ gitleaks', en: 'Scan staged diff with gitleaks'},
          hintCommand: 'gitleaks protect --staged -v',
        },
        {
          id: 'obj-sbom',
          instruction: {ar: 'ولّد SBOM للصورة باستخدام syft', en: 'Generate SBOM with syft'},
          hintCommand: 'syft ghcr.io/acme/api:v1.5.0 -o cyclonedx-json',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['gitleaks protect', 'gitleaks detect'],
          marksObjective: 'obj-gl',
          output: `○ 0 leaks found in staged diff (scanned in 0.72s)`,
        },
        {
          match: ['syft ghcr.io/acme/api:v1.5.0', 'syft'],
          marksObjective: 'obj-sbom',
          output: `✔ Loaded image ghcr.io/acme/api:v1.5.0\n✔ Indexed 142 packages -> generated CycloneDX SBOM JSON`,
        },
      ],
    },
    blueprint: {
      filename: '.pre-commit-config.yaml',
      language: 'yaml',
      summary: {
        ar: 'إعداد pre-commit يجمع Gitleaks و Terraform fmt و YAML lint على جهاز المطور في ثوانٍ.',
        en: 'Fast pre-commit hook catching secrets and syntax issues before CI runs.',
      },
      code: `repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.21.2
    hooks:
      - id: gitleaks
  - repo: https://github.com/antonbabenko/pre-commit-terraform
    rev: v1.96.2
    hooks:
      - id: terraform_fmt
      - id: terraform_validate`,
      highlights: [
        {
          lineRange: '2–5',
          title: {ar: 'خط الدفاع الأول عند git commit', en: 'Local Commit-Time Defense'},
          explanation: {
            ar: 'يمنع دخول أي كلمة مرور إلى تاريخ Git من الأساس بدل اضطرارك لإعادة كتابة تاريخ المستودع لاحقاً.',
            en: 'Prevents secrets from ever entering Git history.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-sl-1',
        question: {
          ar: 'إذا رفع مطور مفتاح AWS سرياً في Commit ثم حذفه في Commit ثانٍ، هل المشكلة انتهت؟',
          en: 'If a developer commits an AWS key and deletes it in the very next commit, is the secret safe?',
        },
        options: [
          {ar: 'لا؛ المفتاح ما زال موجوداً في تاريخ Git ويجب تدويره (Rotate/Revoke) فوراً', en: 'No—it remains permanently in Git commit history and must be revoked/rotated immediately'},
          {ar: 'نعم بمجرد حذفه في Commit جديد يختفي من GitHub', en: 'Yes, the second commit erases it completely'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'الـ Bot الآلي يراقب GitHub Public/CI في ثوانٍ، وتاريخ Git يحتفظ بكل الـ Commits؛ الحل الإلزامي هو إلغاء المفتاح فوراً.',
          en: 'Git history preserves every prior blob; always consider any pushed credential compromised and rotate it immediately.',
        },
      },
    ],
  },
  {
    id: 'devsecops-runtime-seccomp',
    moduleId: 'devsecops-hardening',
    number: '09.3',
    title: {
      ar: 'أمن وقت التشغيل: ReadOnlyRootFS و Seccomp و Falco',
      en: 'Runtime Security: Read-Only RootFS, Seccomp & Falco',
    },
    subtitle: {
      ar: 'إيقاف المهاجمين حتى لو وُجدت ثغرة Zero-Day داخل التطبيق عبر تقليص الصلاحيات ومراقبة Syscalls.',
      en: 'Stop post-exploitation inside containers even on zero-day flaws using readOnlyRootFilesystem, Seccomp, and Falco.',
    },
    durationMin: 13,
    level: {ar: 'أمن الإنتاج', en: 'Runtime Security'},
    optimizationImpact: {
      category: 'reliability',
      metricTitle: {ar: 'سطح الهجوم وسرعة كشف الاختراق', en: 'Container Attack Surface & Detection'},
      beforeLabel: {ar: 'حاوية Root قابلة للكتابة مع كامل Syscalls', en: 'Writable Root Container (Full Syscalls)'},
      afterLabel: {ar: 'Non-Root + ReadOnly + Seccomp + Falco', en: 'Non-Root + ReadOnly + Seccomp + Falco'},
      beforeValue: '340 Syscalls · High Blast',
      afterValue: '45 Syscalls · <1s Alert',
      improvementBadge: {ar: 'تقليص سطح الهجوم 87%', en: '87% Smaller Attack Surface'},
      improvementPct: 87,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'الدفاع العميق (Defense in Depth) داخل الـ Pod',
          en: 'Locking Down Containers at Kernel Syscall Level',
        },
        body: {
          ar: 'حتى لو استغل مهاجم ثغرة RCE في تطبيقك، ماذا يستطيع أن يفعل لو كان نظام الملفات Read-Only (لا يستطيع تنزيل أو تعديل ملفات خبيثة)، والصلاحيات cap-drop ALL، و Seccomp يغلق استدعاءات النواة الخطرة؟ وفوق ذلك يراقب Falco أي محاولة فتح Shell داخل حاوية إنتاج ويرسل إنذاراً فورياً.',
          en: 'With readOnlyRootFilesystem: true, drop: ["ALL"], and RuntimeDefault Seccomp profile, even a successful RCE exploit cannot write malware to disk or escalate kernel privileges. Falco monitors eBPF syscalls and alerts immediately if anyone spawns /bin/sh inside production.',
        },
      },
    ],
    nodes: [
      {
        id: 'pod',
        label: {ar: 'حاوية محصنة Non-Root', en: 'Hardened Pod Spec'},
        sublabel: 'ReadOnly · CapDrop ALL',
        icon: 'shield',
        x: 120,
        y: 180,
        role: {ar: 'تمنع الكتابة على / وتُسقط كل قدرات Linux الخطيرة.', en: 'Prevents root filesystem writes and drops all Linux capabilities.'},
        commonFailure: {ar: 'حاجة التطبيق لكتابة ملفات مؤقتة في /tmp؛ نحلها بـ emptyDir.', en: 'App crash on /tmp writes—fixed by mounting emptyDir at /tmp.'},
      },
      {
        id: 'seccomp',
        label: {ar: 'فلتر Seccomp للنواة', en: 'Seccomp Syscall Filter'},
        sublabel: 'RuntimeDefault',
        icon: 'security',
        x: 420,
        y: 180,
        role: {ar: 'يحظر استدعاءات النواة النادرة والخطيرة على مستوى الـ Kernel.', en: 'Blocks dangerous kernel syscalls at container boundary.'},
        commonFailure: {ar: 'ترك Seccomp معطلاً فيُتاح للمهاجم 340+ syscall.', en: 'Unconfined seccomp profile.'},
      },
      {
        id: 'falco',
        label: {ar: 'كاشف eBPF Falco', en: 'Falco eBPF Detector'},
        sublabel: '<1s Shell Alert',
        icon: 'radar',
        x: 710,
        y: 180,
        role: {ar: 'يرصد kubectl exec /bin/sh أو قراءة /etc/shadow في أقل من ثانية.', en: 'Alerts in <1s on unexpected shell spawns or /etc/shadow reads.'},
        commonFailure: {ar: 'عدم مراقبة ما يحدث داخل الحاويات الحية.', en: 'Zero runtime telemetry inside running containers.'},
      },
    ],
    edges: [
      {id: 'e-p-sc', from: 'pod', to: 'seccomp', label: 'Filtered Syscalls'},
      {id: 'e-sc-fl', from: 'seccomp', to: 'falco', label: 'eBPF Audit'},
    ],
    steps: [
      {
        id: 'rt-1',
        title: {ar: '1. تقييد الكتابة و Syscalls ومراقبة eBPF الحية', en: '1. Enforce ReadOnly RootFS & eBPF Runtime Alerts'},
        narration: {
          ar: 'تمنع الحماية أي تعديل للملفات، ويراقب Falco عبر eBPF أي سلوك شاذ مثل فتح Shell داخل حاوية إنتاج بأثر فوري.',
          en: 'ReadOnlyRootFS blocks binary drops while Seccomp and Falco eBPF catch shell spawns or sensitive reads in <1s.',
        },
        activeNodeIds: ['pod', 'seccomp', 'falco'],
        activeEdgeIds: ['e-p-sc', 'e-sc-fl'],
        nodeStatuses: {pod: 'healthy', seccomp: 'healthy', falco: 'active'},
        metrics: [
          {label: {ar: 'الصلاحيات', en: 'Capabilities'}, value: 'NONE (Dropped ALL)', tone: 'nominal'},
          {label: {ar: 'زمن كشف الاختراق', en: 'Alert Speed'}, value: '< 1 sec', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@sec-cluster:~$',
      missionTitle: {ar: 'فحص إعدادات SecurityContext وسجلات Falco', en: 'Verify SecurityContext & Falco Runtime Events'},
      scenarioContext: {
        ar: 'تأكد من تفعيل readOnlyRootFilesystem على الـ Pod وراجع تنبيهات Falco.',
        en: 'Inspect Pod securityContext fields and tail Falco runtime alerts.',
      },
      objectives: [
        {
          id: 'obj-sc',
          instruction: {ar: 'اعرض securityContext لحاوية الإنتاج', en: 'Check Pod securityContext flags'},
          hintCommand: 'kubectl get pod orders-api-1 -o jsonpath="{.spec.containers[0].securityContext}"',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['kubectl get pod orders-api-1', 'kubectl get pod'],
          marksObjective: 'obj-sc',
          output: `{"allowPrivilegeEscalation":false,"capabilities":{"drop":["ALL"]},"readOnlyRootFilesystem":true,"runAsNonRoot":true}`,
        },
      ],
    },
    blueprint: {
      filename: 'hardened-pod-security.yaml',
      language: 'yaml',
      summary: {
        ar: 'إعدادات SecurityContext القياسية المتوافقة مع Kubernetes Restricted Pod Security Standard.',
        en: 'Restricted Pod Security Standard container spec with /tmp emptyDir mount.',
      },
      code: `securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  seccompProfile:
    type: RuntimeDefault
  capabilities:
    drop: ["ALL"]
volumeMounts:
  - name: tmp-vol
    mountPath: /tmp`,
      highlights: [
        {
          lineRange: '5 & 10–12',
          title: {ar: 'readOnlyRootFilesystem + emptyDir', en: 'Read-Only Root + Writable /tmp'},
          explanation: {
            ar: 'يغلق الكتابة في النظام كله مع توفير /tmp مؤقت صغير لو احتاجه التطبيق.',
            en: 'Prevents binary tampering while giving apps a clean memory-backed /tmp.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-rt-1',
        question: {
          ar: 'كيف نحل مشكلة تطبيق يحتاج كتابة ملفات مؤقتة في /tmp عند تفعيل readOnlyRootFilesystem: true؟',
          en: 'How do you support an app that writes temporary files to /tmp while enforcing readOnlyRootFilesystem: true?',
        },
        options: [
          {ar: 'تركيب emptyDir Volume على المسار /tmp فقط', en: 'Mount an ephemeral emptyDir volume strictly at /tmp'},
          {ar: 'تعطيل readOnlyRootFilesystem وتشغيله كـ root', en: 'Disable readOnlyRootFilesystem and run as root'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'emptyDir على /tmp يتيح للتطبيق العمل بسلاسة مع إبقاء كامل نظام الملفات الأساسي للقراءة فقط.',
          en: 'Mounting an emptyDir at /tmp satisfies temporary write needs while locking the rest of the filesystem.',
        },
      },
    ],
  },
  {
    id: 'devsecops-secret-rotation',
    moduleId: 'devsecops-hardening',
    number: '09.4',
    title: {
      ar: 'تدوير الأسرار والشهادات تلقائياً بدون توقف (Vault & cert-manager)',
      en: 'Zero-Downtime Secret & TLS Certificate Rotation',
    },
    subtitle: {
      ar: 'أتمتة تجديد شهادات TLS ومفاتيح قواعد البيانات دون إعادة تشغيل يدوية أو انقطاع اتصال.',
      en: 'Automate TLS renewal with cert-manager and short-lived dynamic DB leases via Vault without outages.',
    },
    durationMin: 11,
    level: {ar: 'أمن وتشغيل', en: 'Automated Security'},
    optimizationImpact: {
      category: 'reliability',
      metricTitle: {ar: 'تكلفة وأخطاء تجديد الشهادات والأسرار', en: 'Cert/Secret Outage Prevention'},
      beforeLabel: {ar: 'شهادات سنوية وتغيير كلمات مرور يدوي', en: 'Annual Manual Certs & Static Passwords'},
      afterLabel: {ar: 'cert-manager (Auto 60d) + Dynamic Vault Leases', en: 'Automated cert-manager + Dynamic Leases'},
      beforeValue: '2 Outages/yr · Static Risk',
      afterValue: '0 Outages · 24h Leases',
      improvementBadge: {ar: 'أتمتة كاملة 100%', en: 'Zero Manual Rotation Outages'},
      improvementPct: 100,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف ندوّر كلمة سر قاعدة البيانات دون إسقاط الـ Pods العاملة؟',
          en: 'Rotating Database Credentials Without Dropping Live Traffic',
        },
        body: {
          ar: 'أغلب حالات الانقطاع تحدث بسبب انتهاء شهادة SSL نسِي أحدهم تجديدها، أو تغيير كلمة سر Postgres فيموت التطبيق القديم! مع cert-manager تُجدد شهادات TLS تلقائياً قبل انتهائها بـ 30 يوماً. ومع Vault Dynamic Secrets يحصل كل Pod على اسم مستخدم وكلمة سر مؤقتة خاصة به تتجدد بالتداخل (Overlap) مع أداة Reloader لتحديث الـ Pods بسلاسة.',
          en: 'Expired TLS certs and manual DB password swaps cause notorious outages. cert-manager renews certificates automatically 30 days before expiry, while Vault Dynamic Secrets issue unique short-lived credentials per service with overlapping leases and Stakater Reloader triggers graceful rolling restarts.',
        },
      },
    ],
    nodes: [
      {
        id: 'cm',
        label: {ar: 'مدير الشهادات cert-manager', en: 'cert-manager + Vault'},
        sublabel: 'Renew at 60d / 24h Lease',
        icon: 'autorenew',
        x: 120,
        y: 180,
        role: {ar: 'يجدد الشهادات ويصدر بيانات اعتماد مؤقتة تلقائياً.', en: 'Renews TLS certs and rotates dynamic DB leases automatically.'},
        commonFailure: {ar: 'حظر تحدي ACME HTTP-01 بجدار WAF فيفشل التجديد.', en: 'WAF blocking /.well-known/acme-challenge/.'},
      },
      {
        id: 'reloader',
        label: {ar: 'تحديث تدريجي Reloader', en: 'Rolling Secret Sync'},
        sublabel: 'Zero Dropped Req',
        icon: 'sync',
        x: 420,
        y: 180,
        role: {ar: 'يدير إطلاقاً تدريجياً (Rolling Update) عند تحديث Secret.', en: 'Triggers graceful rolling deployment when a Secret updates.'},
        commonFailure: {ar: 'تحديث Secret في Kubernetes لا يعيد قراءة متغيرات البيئة إلا عند تدوير الـ Pod.', en: 'Env vars inside running pods stay stale until rollout.'},
      },
      {
        id: 'tls',
        label: {ar: 'اتصال مشفر متجدد دائماً', en: 'Always-Valid HTTPS & DB'},
        sublabel: '0 Expired Certs',
        icon: 'verified',
        x: 710,
        y: 180,
        role: {ar: 'يضمن عدم سقوط الموقع أبداً بسبب انتهاء الصلاحية.', en: 'Guarantees zero certificate or credential expiry outages.'},
        commonFailure: {ar: 'تذكير في التقويم اليدوي يفشل عند إجازة المهندس.', en: 'Relying on calendar reminders for cert renewal.'},
      },
    ],
    edges: [
      {id: 'e-c-r', from: 'cm', to: 'reloader', label: 'New Secret Hash'},
      {id: 'e-r-t', from: 'reloader', to: 'tls', label: 'Graceful Swap'},
    ],
    steps: [
      {
        id: 'rot-1',
        title: {ar: '1. تجديد تلقائي قبل الانتهاء وتحديث تدريجي للخدمة', en: '1. Auto-Renew Before Expiry & Roll Gracefully'},
        narration: {
          ar: 'يجدد cert-manager الشهادة في اليوم 60 (قبل الانتهاء بـ 30 يوماً) ويعيد Ingress تحميلها في الذاكرة دون قطع أي اتصال.',
          en: 'cert-manager renews TLS at day 60; Ingress reloads the certificate hot in memory with zero dropped requests.',
        },
        activeNodeIds: ['cm', 'reloader', 'tls'],
        activeEdgeIds: ['e-c-r', 'e-r-t'],
        nodeStatuses: {cm: 'active', reloader: 'healthy', tls: 'healthy'},
        metrics: [
          {label: {ar: 'صلاحية الشهادة', en: 'Cert Expiry Buffer'}, value: 'Always > 30d', tone: 'nominal'},
          {label: {ar: 'التوقف أثناء التجديد', en: 'Rotation Downtime'}, value: '0 ms', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@eks-prod:~$',
      missionTitle: {ar: 'فحص حالة شهادات cert-manager في الـ Cluster', en: 'Inspect cert-manager Certificate Status'},
      scenarioContext: {
        ar: 'تحقق من جاهزية الشهادات وتاريخ تجديدها التلقائي عبر kubectl get certificate.',
        en: 'Check TLS certificate readiness and renewal time via kubectl.',
      },
      objectives: [
        {
          id: 'obj-cert',
          instruction: {ar: 'اعرض حالة الشهادات بـ kubectl get certificates', en: 'List cert-manager certificates'},
          hintCommand: 'kubectl get certificates -n production',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['kubectl get certificates -n production', 'kubectl get certificates', 'kubectl get cert'],
          marksObjective: 'obj-cert',
          output: `NAME           READY   SECRET         AGE\napi-shop-tls   True    api-shop-tls   120d (Auto-renewed 30d ago)`,
        },
      ],
    },
    blueprint: {
      filename: 'cluster-issuer.yaml',
      language: 'yaml',
      summary: {
        ar: 'تعريف ClusterIssuer لتوليد وتجديد شهادات Let’s Encrypt TLS تلقائياً.',
        en: 'Automated cert-manager ClusterIssuer using DNS-01 challenge (works even for private/internal endpoints).',
      },
      code: `apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    email: sre@acme.io
    server: https://acme-v02.api.letsencrypt.org/directory
    privateKeySecretRef:
      name: letsencrypt-prod-key
    solvers:
      - dns01:
          route53:
            region: eu-west-1`,
      highlights: [
        {
          lineRange: '11–14',
          title: {ar: 'تحدي DNS-01 للشهادات الشاملة والخاصة', en: 'DNS-01 Solver for Wildcards & Internal Apps'},
          explanation: {
            ar: 'DNS-01 ينجح حتى مع الخدمات الداخلية غير المكشوفة على الإنترنت، ويدعم شهادات Wildcard (*.shop.io).',
            en: 'DNS-01 validates domain ownership via Route53 API, supporting wildcard and private Ingresses.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-rot-1',
        question: {
          ar: 'ما ميزة استخدام DNS-01 solver في cert-manager مقارنة بـ HTTP-01؟',
          en: 'What advantage does cert-manager DNS-01 validation have over HTTP-01?',
        },
        options: [
          {ar: 'يدعم شهادات Wildcard (*.domain.com) ويعمل للخدمات الداخلية التي لا تقبل HTTP من الإنترنت', en: 'Supports wildcard certificates and works for private internal endpoints not exposed on port 80'},
          {ar: 'لا يحتاج أي شهادة X.509', en: 'Eliminates X.509 certificates'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'HTTP-01 يتطلب فتح المنفذ 80 للعامة ولا يدعم Wildcard؛ أما DNS-01 فيتحقق عبر سجل TXT في الـ DNS.',
          en: 'HTTP-01 requires public port 80 access and disallows wildcards; DNS-01 verifies via TXT records cleanly.',
        },
      },
    ],
  },
  {
    id: 'devsecops-kyverno-policy',
    moduleId: 'devsecops-hardening',
    number: '09.5',
    title: {
      ar: 'أتمتة الامتثال والحوكمة بـ Kyverno Admission Policies',
      en: 'Automated Guardrails & CIS Compliance with Kyverno',
    },
    subtitle: {
      ar: 'منع نشر أي Pod بدون حدود موارد أو بوسم :latest أو بصلاحيات Root تلقائياً عند بوابة الـ Cluster.',
      en: 'Enforce :latest bans, non-root execution, and resource limits automatically at Kubernetes admission time.',
    },
    durationMin: 12,
    level: {ar: 'حوكمة DevSecOps', en: 'Policy-as-Code'},
    optimizationImpact: {
      category: 'reliability',
      metricTitle: {ar: 'الامتثال التلقائي وتجنب أخطاء النشر', en: 'Cluster Policy Compliance Rate'},
      beforeLabel: {ar: 'مراجعة أمنية و FinOps يدوية كل ربع سنة', en: 'Manual Quarterly Spreadsheet Audits'},
      afterLabel: {ar: 'Kyverno Admission Gate فوري عند kubectl apply', en: 'Real-Time Kyverno Admission Guardrails'},
      beforeValue: '62% Compliant · Manual',
      afterValue: '100% Enforced · Auto',
      improvementBadge: {ar: 'امتثال 100% بدون مراجعة يدوية', en: '100% Automated Enforcement'},
      improvementPct: 100,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف تجمع الأمان و FinOps في بوابة Admission واحدة؟',
          en: 'Enforcing Security + FinOps Standards Automatically via Kyverno',
        },
        body: {
          ar: 'بدلاً من إرسال رسائل للمطورين: "من فضلك لا تستخدم :latest ولا تنسَ resource limits"، تجعل Kyverno يقف داخل kube-apiserver كـ Admission Webhook: يرفض فوراً أي Deployment مخالف (أو يعدّله تلقائياً بـ Mutate Rule) ويعطي رسالة واضحة للمطور في الـ CI.',
          en: 'Instead of nagging teams in Slack, Kyverno acts as a Kubernetes Admission Controller inside the API Server—automatically rejecting pods using :latest, root UIDs, or missing resource requests, or mutating safe defaults in real time.',
        },
      },
    ],
    nodes: [
      {
        id: 'apply',
        label: {ar: 'طلب Deployment جديد', en: 'Incoming Apply / Sync'},
        sublabel: 'API Request',
        icon: 'upload',
        x: 110,
        y: 180,
        role: {ar: 'يرسل ملف YAML إلى kube-apiserver.', en: 'Submits manifest to Kubernetes API.'},
        commonFailure: {ar: 'احتواء الملف على privileged: true أو :latest.', en: 'Manifest accidentally using :latest or root.'},
      },
      {
        id: 'kyverno',
        label: {ar: 'محرك Kyverno Policy', en: 'Kyverno Admission Gate'},
        sublabel: 'Validate + Mutate',
        icon: 'gavel',
        x: 420,
        y: 180,
        role: {ar: 'يفحص كل قاعدة قبل حفظ الكائن في etcd.', en: 'Evaluates ClusterPolicies before etcd persistence.'},
        commonFailure: {ar: 'تفعيل Enforce مباشرة على الإنتاج قبل تجربة Audit mode.', en: 'Enabling Enforce before testing Audit reports.'},
      },
      {
        id: 'cluster',
        label: {ar: 'Cluster متوافق 100%', en: 'Compliant Production'},
        sublabel: 'CIS + FinOps Safe',
        icon: 'verified_user',
        x: 710,
        y: 180,
        role: {ar: 'كل الـ Pods الجارية تطابق معايير الأمان و FinOps.', en: '100% of running workloads meet CIS and FinOps guardrails.'},
        commonFailure: {ar: 'تراكم موارد يتيمة بدون Tags أو Labels.', en: 'Untagged resources breaking FinOps attribution.'},
      },
    ],
    edges: [
      {id: 'e-a-k', from: 'apply', to: 'kyverno', label: 'Admission Webhook'},
      {id: 'e-k-c', from: 'kyverno', to: 'cluster', label: '100% Compliant'},
    ],
    steps: [
      {
        id: 'kyv-1',
        title: {ar: '1. التحقق التلقائي في بوابة الـ API قبل التشغيل', en: '1. Enforce Standards at API Admission Gate'},
        narration: {
          ar: 'يمر كل Deployment عبر Kyverno؛ إذا طابق الشروط (Digest ثابت، Non-Root، Cost Labels) يُقبل فوراً، وإلا يُرفض برسالة دقيقة.',
          en: 'Kyverno validates every Deployment before etcd write—blocking :latest or root workloads with clear feedback.',
        },
        activeNodeIds: ['apply', 'kyverno', 'cluster'],
        activeEdgeIds: ['e-a-k', 'e-k-c'],
        nodeStatuses: {apply: 'healthy', kyverno: 'active', cluster: 'healthy'},
        metrics: [
          {label: {ar: 'الامتثال', en: 'CIS Compliance'}, value: '100%', tone: 'nominal'},
          {label: {ar: 'حظر :latest', en: ':latest Blocked'}, value: 'ENFORCED', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@eks-prod:~$',
      missionTitle: {ar: 'مراجعة تقارير Kyverno PolicyReports', en: 'Inspect Kyverno ClusterPolicy & Reports'},
      scenarioContext: {
        ar: 'اعرض سياسات Kyverno المطبقة ونتائج تقارير الامتثال في بيئة الإنتاج.',
        en: 'List active ClusterPolicies and inspect namespace PolicyReports.',
      },
      objectives: [
        {
          id: 'obj-kyv',
          instruction: {ar: 'اعرض سياسات Kyverno النشطة في الـ Cluster', en: 'List Kyverno ClusterPolicies'},
          hintCommand: 'kubectl get clusterpolicies',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['kubectl get clusterpolicies', 'kubectl get cpol'],
          marksObjective: 'obj-kyv',
          output: `NAME                    ADMISSION   BACKGROUND   VALIDATE ACTION   READY\ndisallow-latest-tag     true        true         Enforce           True\nrequire-pod-requests    true        true         Enforce           True\nrequire-non-root        true        true         Enforce           True`,
        },
      ],
    },
    blueprint: {
      filename: 'kyverno-disallow-latest.yaml',
      language: 'yaml',
      summary: {
        ar: 'سياسة Kyverno YAML بسيطة بدون تعلم لغة برمجة معقدة لمنع وسم :latest في الإنتاج.',
        en: 'Declarative Kyverno ClusterPolicy blocking mutable :latest container tags.',
      },
      code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: disallow-latest-tag
spec:
  validationFailureAction: Enforce
  rules:
    - name: validate-image-tag
      match:
        any:
          - resources:
              kinds: [Pod]
      validate:
        message: "Using ':latest' tag is forbidden; pin an immutable SHA or SemVer tag."
        pattern:
          spec:
            containers:
              - image: "!*:latest"`,
      highlights: [
        {
          lineRange: '6 & 14–18',
          title: {ar: 'Audit أولاً ثم Enforce', en: 'Gradual Audit → Enforce Rollout'},
          explanation: {
            ar: 'نبدأ بـ Audit لاكتشاف المخالفات القائمة دون كسر النشر، ثم نحولها إلى Enforce.',
            en: 'Always roll out new policies in Audit mode first before switching to Enforce.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-kyv-1',
        question: {
          ar: 'ما الخطوة الآمنة قبل تفعيل سياسة Kyverno جديدة بوضع Enforce على Cluster إنتاجي قائم؟',
          en: 'What is the safest rollout practice before enabling Enforce mode on a new Kyverno policy in production?',
        },
        options: [
          {ar: 'تشغيلها أولاً بوضع Audit لمراجعة الـ PolicyReports وإصلاح المخالفات القائمة قبل المنع', en: 'Deploy in Audit mode first to review PolicyReports and fix existing violations before enforcing'},
          {ar: 'حذف جميع الـ Pods القديمة يدوياً', en: 'Delete all existing pods immediately'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'وضع Audit يسجل المخالفات في PolicyReport دون إيقاف خطوط الـ CI/CD القائمة فجأة.',
          en: 'Audit mode surfaces all non-compliant workloads safely without breaking active deployment pipelines.',
        },
      },
    ],
  },
];

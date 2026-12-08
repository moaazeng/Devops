import {LessonDeepGuide} from '../models/devops.model';

export const DEEP_GUIDES_PART_2: Record<string, LessonDeepGuide> = {
  'cicd-anatomy': {
    mindMap: {
      rootTitle: {ar: 'تشريح خط CI/CD: من Push إلى حزمة إنتاج موثقة', en: 'CI/CD Pipeline Anatomy: Commit to Verified Artifact'},
      rootSubtitle: {ar: 'بوابات الجودة والسرعة والأمان بدون تدخل يدوي', en: 'Fast quality gates, caching, and deterministic artifact promotion'},
      branches: [
        {
          id: 'ci-fail-fast',
          title: {ar: 'مبدأ Fail-Fast وبوابات الكود السريعة', en: 'Fail-Fast Gate Ordering'},
          tone: 'blue',
          icon: 'speed',
          summary: {ar: 'شغّل Lint و Typecheck و Unit Tests خلال 60 ثانية قبل اختبارات التكامل أو بناء Docker.', en: 'Run 30-second lint/type/unit checks before expensive Docker builds or E2E suites.'},
          children: [
            {
              id: 'ci-lint-unit',
              label: {ar: 'ترتيب المراحل: Lint -> Unit -> Scan -> Build', en: 'Lint -> Unit -> Security Scan -> Build'},
              detail: {ar: 'اكتشاف خطأ صياغة في 10 ثوانٍ يوفر دقائق تشغيل Runner مكلفة كانت ستضيع في بناء صورة فاشلة.', en: 'Catching syntax errors in 10s saves expensive container build compute.'},
            },
          ],
        },
        {
          id: 'build-once-promote',
          title: {ar: 'ابْنِ مرة واحدة وانشر عبر البيئات (Build Once)', en: 'Build Once, Promote Across Environments'},
          tone: 'emerald',
          icon: 'verified',
          summary: {ar: 'نفس البصمة @sha256 التي اجتازت Staging هي التي تُرقّى إلى Production بتغيير متغيرات البيئة فقط.', en: 'Never rebuild per environment; promote the exact verified SHA256 artifact from staging to prod.'},
          children: [
            {
              id: 'env-externalization',
              label: {ar: 'فصل الإعدادات عن الصورة (12-Factor App)', en: '12-Factor Config Separation'},
              detail: {ar: 'إعادة بناء الصورة للـ Production قد يجلب حزمة npm مختلفة أو عطل جديد غير مختبر في Staging!', en: 'Rebuilding for prod can pull drifting dependency versions not tested in staging.'},
              pitfallNote: {ar: 'لا تدمج ملفات .env الخاصة بالإنتاج داخل الصورة؛ حقنها يتم في وقت التشغيل.', en: 'Never bake environment secrets into container images; inject at runtime.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-cicd-ar',
        channel: 'Ahmed Elfakharany / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'GitLab CI/CD و GitHub Actions من الصفر حتى الاحتراف', en: 'GitHub Actions & GitLab CI/CD Mastery in Arabic'},
        analogyTitle: {ar: 'خط تجميع السيارات الآلي مع محطات الفحص', en: 'The Automated Car Assembly Line & Quality Gates'},
        analogyBody: {ar: 'إذا كانت هناك مشكلة في المكابح، محطة الفحص الأولى (Fail-Fast) توقف السيارة فوراً قبل إرسالها لقسم الطلاء والتغليف المكلف (Docker Build). ولا يُعاد تصنيع السيارة لكل معرض، بل تُختبر وتُختم ثم تُشحن!', en: 'Quality stations inspect parts before expensive paint booths; one verified artifact moves seamlessly from test track (Staging) to showroom (Production).'},
        keyTakeaways: [
          {ar: 'ثبّت إصدارات Actions بـ SHA الكامل أو رقم رئيسي موثوق، وتجنب الاعتماد العشوائي.', en: 'Pin third-party GitHub Actions to commit SHAs for supply chain safety.'},
          {ar: 'استخدم npm ci بدلاً من npm install داخل خطوط الـ CI لاحترام package-lock.json حرفياً.', en: 'Always run npm ci rather than npm install in CI for deterministic installs.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Ahmed+Elfakharany+GitLab+CICD+Arabic',
      },
      {
        id: 'yt-cicd-en',
        channel: 'TechWorld with Nana / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'تصميم خطوط CI/CD الحديثة مع كاش الحزم والـ OIDC', en: 'Modern CI/CD Pipelines, Caching & OIDC Authentication'},
        analogyTitle: {ar: 'هوية مؤقتة OIDC بدلاً من مفاتيح ثابتة دائمة', en: 'Ephemeral OIDC Tokens vs Static Long-Lived Keys'},
        analogyBody: {ar: 'بدلاً من لصق مفتاح AWS سري دائم داخل إعدادات المستودع، يمنح OIDC لـ GitHub تصريح دخول مؤقت لمدة 15 دقيقة ينتهي بمجرد انتهاء المهمة.', en: 'OIDC federates GitHub/GitLab directly with AWS IAM or GCP using 15-minute ephemeral tokens—zero static secrets stored.'},
        keyTakeaways: [
          {ar: 'احفظ تقارير الاختبار و SBOM كـ Artifacts للرجوع إليها عند أي تدقيق.', en: 'Upload test JUnit reports and SBOMs as workflow artifacts.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=TechWorld+with+Nana+CICD+pipeline+GitHub+Actions',
      },
    ],
    studyArticles: [
      {
        id: 'art-ci-1',
        title: {ar: 'المقال الأول: تطبيق مبدأ Build Once و OIDC في خطوط النشر', en: 'Article 1: Enforcing Build-Once Promotion & OIDC Security'},
        tone: 'blue',
        icon: 'rocket_launch',
        readingMin: 4,
        deepExplanation: {ar: 'التثبيت الحتمي للتبعيات عبر npm ci ثم بناء صورة واحدة موقعة وترقيتها بالبصمة يمنع ظاهرة "اشتغلت في Staging وانهارت في Production".', en: 'Deterministic dependency locking plus single-artifact digest promotion eliminates environment drift between staging and production.'},
        bulletPoints: [
          {ar: 'تفعيل concurrency cancel-in-progress يلغي تشغيلات الـ PR القديمة فور دفع تعديل جديد.', en: 'Set concurrency cancel-in-progress on PR workflows to save runner minutes.'},
        ],
        annotatedCommand: {
          id: 'cmd-ci-gh',
          title: {ar: 'فحص وتشغيل خط العمل محلياً أو عبر GitHub CLI', en: 'Inspect & Trigger CI Workflow Safely via gh CLI'},
          context: {ar: 'يتابع حالة آخر Pipeline ويستعرض السجلات الفاشلة فقط.', en: 'Checks workflow run status and streams failed step logs.'},
          expectedInsight: {ar: 'قراءة أخطاء الـ CI من الطرفية دون التبديل بين عشرات التبويبات.', en: 'Pinpoints failing CI steps directly from terminal.'},
          lines: [
            {lineNumber: 1, rawLine: 'gh run list --limit 5', role: 'setup', explanation: {ar: 'يسرد آخر 5 تشغيلات لخطوط العمل مع المدة والحالة.', en: 'Lists latest 5 workflow runs with duration and conclusion.'}},
            {lineNumber: 2, rawLine: 'gh run view --log-failed', role: 'verify', explanation: {ar: 'يطبع سجلات الخطوة التي فشلت فقط لتسريع التشخيص.', en: 'Filters output strictly to logs from failed jobs.'}},
          ],
        },
      },
      {
        id: 'art-ci-2',
        title: {ar: 'المقال الثاني: الفرق الهندسي بين npm install و npm ci', en: 'Article 2: Deterministic Dependency Installs (npm ci vs install)'},
        tone: 'emerald',
        icon: 'lock',
        readingMin: 3,
        deepExplanation: {ar: 'أمر npm install قد يحدّث ملف package-lock.json بصمت أثناء الـ CI، بينما npm ci يحذف node_modules ويثبت النسخ المطابقة حرفياً للـ Lockfile وبسرعة أعلى.', en: 'npm ci performs a clean, deterministic install strictly from package-lock.json and fails immediately if lockfile and package.json disagree.'},
        bulletPoints: [
          {ar: 'يحمي خط الإنتاج من تغير مفاجئ في حزم فرعية (Transitive Dependencies).', en: 'Blocks unreviewed transitive package bumps inside CI.'},
        ],
        annotatedCommand: {
          id: 'cmd-ci-npm',
          title: {ar: 'تثبيت نظيف واختبار سريع وفق Fail-Fast', en: 'Deterministic Clean Install & Fail-Fast Check'},
          context: {ar: 'يثبت الحزم ثم يشغل الفحص اللغوي والاختبار قبل البناء.', en: 'Runs deterministic install followed by lint and unit tests.'},
          expectedInsight: {ar: 'توقف فوري عند أي خلل قبل بناء Docker.', en: 'Halts broken commits in seconds before heavy image builds.'},
          lines: [
            {lineNumber: 1, rawLine: 'npm ci --prefer-offline', role: 'core', explanation: {ar: 'يثبت من lockfile ويفضل الكاش المحلي لتقليل وقت الشبكة.', en: 'Installs strictly from lockfile while prioritizing local cache.'}},
            {lineNumber: 2, rawLine: 'npm run lint && npm test -- --watch=false', role: 'verify', explanation: {ar: 'يشغل فحص الصياغة ثم الاختبارات في وضع عدم الانتظار.', en: 'Executes linter and single-pass unit tests.'}},
          ],
        },
      },
      {
        id: 'art-ci-3',
        title: {ar: 'المقال الثالث: حفظ واسترجاع الكاش بذكاء (Cache Keys)', en: 'Article 3: Content-Hashed Dependency Cache Keys'},
        tone: 'violet',
        icon: 'cached',
        readingMin: 4,
        deepExplanation: {ar: 'ربط مفتاح الكاش ببصمة hashFiles("**/package-lock.json") يضمن تحديث الكاش تلقائياً بمجرد إضافة مكتبة جديدة واستخدامه كاملاً في كل الأيام الأخرى.', en: 'Keying CI caches by lockfile hash yields 100% cache hits on normal commits and instant clean rebuilds whenever dependencies change.'},
        bulletPoints: [
          {ar: 'أضف restore-keys احتياطياً ليستفيد الـ Runner من أقرب كاش متاح حتى لو تغيرت حزمة واحدة.', en: 'Provide prefix restore-keys for partial cache warmups after lockfile bumps.'},
        ],
        annotatedCommand: {
          id: 'cmd-ci-hash',
          title: {ar: 'حساب بصمة ملف الاعتمادية كمفتاح كاش', en: 'Compute Deterministic Lockfile Hash for Cache Keys'},
          context: {ar: 'يولد بصمة SHA256 لملف package-lock.json.', en: 'Produces exact cache key suffix from lockfile bytes.'},
          expectedInsight: {ar: 'تجنب إعادة تحميل مئات الميجابايت في كل تشغيل.', en: 'Eliminates redundant dependency downloads across CI jobs.'},
          lines: [
            {lineNumber: 1, rawLine: 'sha256sum package-lock.json | cut -d" " -f1', role: 'core', explanation: {ar: 'يحسب البصمة الفريدة لملف التبعيات لاستخدامها في مفتاح التخزين المؤقت.', en: 'Computes unique SHA256 digest used as deterministic cache key.'}},
          ],
        },
      },
    ],
  },
  'deploy-strategies': {
    mindMap: {
      rootTitle: {ar: 'استراتيجيات النشر الآمن: Rolling, Blue-Green & Canary', en: 'Zero-Downtime Deploys: Rolling, Blue-Green & Canary'},
      rootSubtitle: {ar: 'كيف تطلق نسخة جديدة لملايين المستخدمين وتعود خلال ثوانٍ عند أي خلل؟', en: 'Shipping safely to millions with instant rollback capability'},
      branches: [
        {
          id: 'rolling-vs-bg',
          title: {ar: 'التحديث التدريجي (Rolling) مقابل الأزرق-الأخضر (Blue-Green)', en: 'Rolling Update vs Blue-Green Cutover'},
          tone: 'blue',
          icon: 'swap_horiz',
          summary: {ar: 'Rolling يستبدل النسخ بالتدريج (أوفر للموارد)؛ Blue-Green يجهز بيئة كاملة موازية للتبديل اللحظي.', en: 'Rolling replaces pods gradually saving RAM; Blue-Green runs two full stacks for instant cutover.'},
          children: [
            {
              id: 'bg-cost-tradeoff',
              label: {ar: 'مفاضلة Blue-Green: سرعة الرجوع مقابل ضعف التكلفة لحظياً', en: 'Blue-Green Trade-off: Instant Rollback vs 2x Compute'},
              detail: {ar: 'يمنحك رجوعاً خلال 1 ثانية بتوجيه Load Balancer، لكنه يتطلب سعة مضاعفة وقت النشر وتوافق قاعدة البيانات.', en: 'Instant traffic flip back to Blue, at the cost of temporary 2x compute capacity.'},
            },
          ],
        },
        {
          id: 'canary-progressive',
          title: {ar: 'الإطلاق التدريجي (Canary): 5% -> 25% -> 100%', en: 'Progressive Canary Rollouts & Auto-Rollback'},
          tone: 'emerald',
          icon: 'analytics',
          summary: {ar: 'توجيه 5% فقط من الزوار للنسخة الجديدة مع مراقبة نسبة 5xx والـ P99 قبل التعميم.', en: 'Shift 5% of live traffic to Canary while automated SLO gates check error rates and latency.'},
          children: [
            {
              id: 'argo-rollouts',
              label: {ar: 'تحليل المقاييس آلياً عبر Argo Rollouts / Flagger', en: 'Automated Canary Analysis (Prometheus Gates)'},
              detail: {ar: 'إذا ارتفعت أخطاء 5xx عن 0.5%، يسحب Argo Rollouts التوجيه تلقائياً في ثوانٍ بدون انتظار تدخل بشري.', en: 'If 5xx exceeds threshold, Argo Rollouts aborts and restores 100% Stable automatically.'},
              commandSnippet: 'kubectl argo rollouts status checkout-api -w',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-dep-ar',
        channel: 'Mohamed Radwan / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'الفرق العملي بين Blue-Green و Canary و Rolling Deployment', en: 'Blue-Green vs Canary vs Rolling Deployments in Arabic'},
        analogyTitle: {ar: 'تشبيه عصفور الكناري في منجم الفحم', en: 'The Canary in the Coal Mine Analogy'},
        analogyBody: {ar: 'في Canary Deployment نختبر جودة الهواء بإرسال 5% فقط من الزيارات للنسخة الجديدة أولاً؛ إذا اشتكت المقاييس أوقفنا التوسيع وحمينا 95% من المستخدمين! أما Blue-Green فهو بناء جسر جديد موازٍ ثم فتح الحاجز له بضغطة زر.', en: 'Canary exposes just 5% of real traffic to catch silent regressions early; Blue-Green builds a parallel bridge and flips traffic instantaneously.'},
        keyTakeaways: [
          {ar: 'تأكد دائماً من توافق الكود الجديد والقديم مع نفس مخطط قاعدة البيانات (Backward Compatibility).', en: 'Both old and new versions run concurrently—keep DB schemas backward-compatible.'},
          {ar: 'اضبط maxUnavailable=0 في Kubernetes RollingUpdate لمنع نقص السعة أثناء النشر.', en: 'Use maxUnavailable: 0 when zero capacity dip is permitted during rollouts.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=blue+green+canary+rolling+deployment+arabic',
      },
      {
        id: 'yt-dep-en',
        channel: 'TechWorld with Nana / ByteByteGo',
        channelLang: 'EN',
        seriesTitle: {ar: 'استراتيجيات النشر الخالية من التوقف وأتمتة الـ Rollback', en: 'Zero-Downtime Deployment Strategies & Progressive Delivery'},
        analogyTitle: {ar: 'قوة Feature Flags فوق استراتيجيات النشر', en: 'Decoupling Deployment from Feature Release'},
        analogyBody: {ar: 'النشر الآمن اليوم يفصل بين رفع الكود للخادم (Deployment) وتفعيل الميزة للمستخدمين (Release via Feature Flags)، مما يجعل التراجع يتم في 100ms بدون إعادة نشر.', en: 'Decouple shipping binaries (deploy) from exposing behavior (feature flags) for instant kill-switch rollbacks.'},
        keyTakeaways: [
          {ar: 'اربط خطوة Canary باستعلام Prometheus تلقائي لعدم الاعتماد على المراقبة بالعين.', en: 'Drive Canary promotion with automated Prometheus error-rate queries.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=ByteByteGo+Blue+Green+Canary+Deployment',
      },
    ],
    studyArticles: [
      {
        id: 'art-dep-1',
        title: {ar: 'المقال الأول: التحكم في Rolling Update وخطوات التراجع الفوري', en: 'Article 1: Managing Rolling Updates & Instant Rollbacks'},
        tone: 'blue',
        icon: 'undo',
        readingMin: 4,
        deepExplanation: {ar: 'يحتفظ Kubernetes بسجل ReplicaSets السابقة، مما يتيح العودة لأي مراجعة سابقة بأمر واحد خلال ثوانٍ إذا ظهرت مشكلة بعد الإطلاق.', en: 'Kubernetes retains revision history of previous ReplicaSets so rollout undo reverts broken releases in seconds.'},
        bulletPoints: [
          {ar: 'راقب readinessProbe أثناء التحديث؛ فلن يُحذف الـ Pod القديم قبل جاهزية الجديد.', en: 'Old Pods stay in rotation until new Pods pass readinessProbe.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-rollout',
          title: {ar: 'مراقبة التحديث التدريجي والرجوع الفوري للنسخة المستقرة', en: 'Watch Rollout Progress & Execute Instant Rollback'},
          context: {ar: 'يتابع حالة التحديث ثم ينفذ تراجعاً آمناً إذا فشل.', en: 'Monitors rollout status and demonstrates safe undo.'},
          expectedInsight: {ar: 'استعادة فورية للخدمة بدون بناء صورة جديدة.', en: 'Instant service recovery without waiting for CI rebuilds.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl rollout status deployment/orders-api --timeout=120s', role: 'core', explanation: {ar: 'ينتظر اكتمال تحديث كل النسخ ويفشل إذا تجاوزت المهلة.', en: 'Watches rollout completion and exits non-zero on stall.'}},
            {lineNumber: 2, rawLine: 'kubectl rollout undo deployment/orders-api', role: 'danger', explanation: {ar: 'يعيد توجيه الخدمة للـ ReplicaSet السابق السليم فوراً.', en: 'Instantly reverts Deployment back to the last stable ReplicaSet.'}},
          ],
        },
      },
      {
        id: 'art-dep-2',
        title: {ar: 'المقال الثاني: إدارة أوزان Canary مع Argo Rollouts', en: 'Article 2: Progressive Canary Traffic Shifting'},
        tone: 'emerald',
        icon: 'tune',
        readingMin: 4,
        deepExplanation: {ar: 'باستخدام أداة Argo Rollouts يمكنك تقسيم الحركة (5% -> 25% -> 50% -> 100%) مع توقف مؤقت لتحليل أخطاء الـ API قبل الإطلاق الكامل.', en: 'Argo Rollouts replaces rigid Deployment updates with weighted Canary steps gated by real-time metric queries.'},
        bulletPoints: [
          {ar: 'أمر abort يقطع الترافيك عن النسخة التجريبية في أقل من ثانيتين.', en: 'Aborting immediately drains traffic away from degraded canary pods.'},
        ],
        annotatedCommand: {
          id: 'cmd-argo-canary',
          title: {ar: 'متابعة وترقية أو إلغاء إطلاق Canary', en: 'Inspect, Promote or Abort a Live Canary Rollout'},
          context: {ar: 'أوامر التحكم اليومية في عمليات الإطلاق التدريجي.', en: 'Daily progressive delivery control commands.'},
          expectedInsight: {ar: 'إدارة مخاطر الإطلاق بدقة جراحية.', en: 'Limits blast radius of any release bug to a tiny fraction of traffic.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl argo rollouts get rollout orders-api', role: 'verify', explanation: {ar: 'يعرض النسبة الحالية لحركة المرور وحالة بوابة التحليل.', en: 'Displays live traffic weights and metric gate status.'}},
            {lineNumber: 2, rawLine: 'kubectl argo rollouts abort orders-api', role: 'danger', explanation: {ar: 'يسحب 100% من الزيارات فوراً من النسخة الجديدة ويعيدها للمستقرة.', en: 'Immediately shifts 100% traffic back to stable baseline.'}},
          ],
        },
      },
      {
        id: 'art-dep-3',
        title: {ar: 'المقال الثالث: استنزاف الاتصالات النشطة (Graceful Drain) عند الاستبدال', en: 'Article 3: PreStop Hooks & Graceful Connection Draining'},
        tone: 'violet',
        icon: 'hourglass_top',
        readingMin: 4,
        deepExplanation: {ar: 'في Kubernetes يتم إزالة الـ Pod من Endpoints وبث الإشارة عبر الشبكة بالتوازي مع إرسال SIGTERM؛ إضافة preStop sleep 5 تمنع أخطاء 502 العشوائية لحظة النشر!', en: 'Because kube-proxy updates iptables asynchronously when SIGTERM fires, a short preStop sleep lets in-flight routing settle before the app shuts down.'},
        bulletPoints: [
          {ar: 'بدون preStop sleep 5 قد يستقبل Pod يغلق اتصالات جديدة لثانيتين.', en: 'Without preStop delay, load balancers may route stray packets to a dying Pod.'},
        ],
        annotatedCommand: {
          id: 'cmd-drain-check',
          title: {ar: 'متابعة إغلاق Pods أثناء النشر للتحقق من عدم إسقاط الطلبات', en: 'Verify Graceful Pod Termination During Rollout'},
          context: {ar: 'يراقب انتقال الحالات إلى Terminating بسلاسة.', en: 'Watches Pod lifecycle states cleanly during deployment.'},
          expectedInsight: {ar: 'صفر أخطاء 502 أثناء إعادة التشغيل التلقائي.', en: 'Zero 502 errors during active production deployments.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get pods -l app=orders-api -w', role: 'verify', explanation: {ar: 'يتابع إنشاء الجديد وإنهاء القديم لحظة بلحظة.', en: 'Streams real-time Pod transitions during rolling replacement.'}},
          ],
        },
      },
    ],
  },
  'cicd-speed-parallel': {
    mindMap: {
      rootTitle: {ar: 'تسريع خطوط CI/CD: التوازي DAG و Matrix والكاش البعيد', en: 'CI Speed Optimization: DAG Parallelism, Matrix & Remote Cache'},
      rootSubtitle: {ar: 'تقليص زمن الخط من 22 دقيقة إلى أقل من 3 دقائق', en: 'Slashing pipeline duration from 22 minutes down to <3 minutes'},
      branches: [
        {
          id: 'dag-parallel',
          title: {ar: 'تحويل السلسلة الطولية إلى رسم DAG متوازٍ', en: 'Sequential Chain -> Parallel DAG Execution'},
          tone: 'emerald',
          icon: 'account_tree',
          summary: {ar: 'لماذا ينتظر فحص الأمان انتهاء الاختبارات؟ شغّل Lint و Unit و Security و Docker Build معاً!', en: 'Never serialize independent jobs; run lint, unit tests, and vulnerability scans concurrently.'},
          children: [
            {
              id: 'needs-keyword',
              label: {ar: 'استخدام needs في GitHub Actions / GitLab', en: 'Explicit DAG Dependencies via needs:'},
              detail: {ar: 'يسمح ببدء مهمة النشر بمجرد انتهاء البناء والاختبار دون انتظار المراحل غير المرتبطة.', en: 'Lets deploy start as soon as its specific upstream dependencies finish.'},
            },
          ],
        },
        {
          id: 'test-sharding',
          title: {ar: 'توزيع الاختبارات الثقيلة على مصفوفة (Matrix Sharding)', en: 'Test Sharding Across Matrix Workers'},
          tone: 'blue',
          icon: 'grid_view',
          summary: {ar: 'اختبارات E2E التي تستغرق 16 دقيقة تنفذ في 4 دقائق فقط عند تقسيمها على 4 Runners متوازية.', en: 'A 16-minute Playwright/Jest suite finishes in 4 minutes across 4 parallel matrix shards.'},
          children: [
            {
              id: 'fail-fast-false',
              label: {ar: 'تحديد strategy.matrix و max-parallel', en: 'Balanced Shard Weighting'},
              detail: {ar: 'قسّم الملفات حسب زمن التنفيذ التاريخي لا بالعدد فقط حتى لا ينتهي 3 عمال وينتظرون الرابع.', en: 'Split test shards by historical duration rather than raw file count to avoid stragglers.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-fastci-ar',
        channel: 'Ahmed Elfakharany / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'تسريع GitLab CI و GitHub Actions: التوازي والـ Matrix والكاش', en: 'Speeding Up CI Pipelines with Parallel DAGs & Caching (Arabic)'},
        analogyTitle: {ar: 'تشبيه طهي 4 أطباق في 4 مواقد معاً بدلاً من طهيها بالتتابع', en: 'Cooking 4 Dishes Simultaneously vs One Pan at a Time'},
        analogyBody: {ar: 'إجراء Lint ثم Unit ثم E2E ثم Security Scan واحداً تلو الآخر مثل طباخ يرفض غلي الماء قبل تقطيع السلطة! الرسم المتوازي (DAG) يشغل كل المهام المستقلة في الدقيقة الأولى.', en: 'Running independent checks sequentially wastes developer flow; parallelizing lint, unit, and SAST jobs compresses wall-clock wait time immediately.'},
        keyTakeaways: [
          {ar: 'فعّل Turborepo/Nx Remote Cache لتخطي اختبار أو بناء أي حزمة لم يتغير كودها.', en: 'Use remote build caching (Turborepo/Bazel/ccache) so unchanged packages return in 0.5s.'},
          {ar: 'فعّل concurrency: cancel-in-progress لتوفير 30% من وقت الـ Runners.', en: 'Cancel superseded PR runs automatically whenever new commits arrive.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=github+actions+matrix+parallel+cache+optimization',
      },
      {
        id: 'yt-fastci-en',
        channel: 'DevOps Directive / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'كيف توصل زمن الـ CI لأقل من 3 دقائق لفرق كبيرة؟', en: 'Achieving Sub-3-Minute CI Pipelines at Scale'},
        analogyTitle: {ar: 'قياس أين يضيع الوقت قبل التحسين', en: 'Profile Pipeline Stage Gantt Charts First'},
        analogyBody: {ar: 'لا تبدأ بتسريع خطوة تأخذ 15 ثانية! افتح مخطط الـ Gantt لخط التشغيل وركز على أطول عمود حرج (Critical Path) مثل تنزيل الصور أو اختبارات المتصفح.', en: 'Always optimize the longest critical-path bar on your CI Gantt chart—usually uncached builds or unsharded integration tests.'},
        keyTakeaways: [
          {ar: 'تجاهل تشغيل اختبارات الكود عند تعديل ملفات التوثيق فقط.', en: 'Skip build jobs on pure markdown/docs PRs via paths-ignore.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=optimize+github+actions+pipeline+speed+caching+matrix',
      },
    ],
    studyArticles: [
      {
        id: 'art-fastci-1',
        title: {ar: 'المقال الأول: تقسيم اختبارات E2E إلى مصفوفات متوازية (Sharding)', en: 'Article 1: Sharding Slow Test Suites Across Parallel Runners'},
        tone: 'emerald',
        icon: 'view_module',
        readingMin: 4,
        deepExplanation: {ar: 'أغلب أطر الاختبار الحديثة (Playwright, Jest, Vitest, Pytest) تدعم تقسيم الملفات تلقائياً عبر --shard=1/4 و 2/4 و 3/4 و 4/4.', en: 'Modern test runners natively accept --shard=i/N flags so CI matrices divide heavy test suites evenly across parallel runners.'},
        bulletPoints: [
          {ar: 'نفّذ npm ci مرة واحفظ الكاش ثم وزّع الشرائح.', en: 'Warm dependency cache cleanly across all shards.'},
        ],
        annotatedCommand: {
          id: 'cmd-ci-shard',
          title: {ar: 'تشغيل شريحة اختبار محددة ضمن مصفوفة متوازية', en: 'Execute Parallel Test Shard Slice'},
          context: {ar: 'يشغل الربع الثاني فقط من اختبارات Playwright.', en: 'Runs shard 2 of 4 inside a CI matrix job.'},
          expectedInsight: {ar: 'تقليص وقت المراجعة للمطور بنسبة 75%.', en: '75% faster PR feedback loop with identical test coverage.'},
          lines: [
            {lineNumber: 1, rawLine: 'npx playwright test --shard=2/4 --reporter=blob', role: 'core', explanation: {ar: 'ينفذ الشريحة الثانية من 4 ويخرج تقريراً قابلاً للدمج لاحقاً.', en: 'Executes slice 2 of 4 and writes mergeable blob report.'}},
          ],
        },
      },
      {
        id: 'art-fastci-2',
        title: {ar: 'المقال الثاني: تحليل عنق الزجاجة في خطوط GitHub Actions', en: 'Article 2: Profiling Critical Path Bottlenecks in CI Logs'},
        tone: 'blue',
        icon: 'timeline',
        readingMin: 4,
        deepExplanation: {ar: 'قراءة أزمنة كل خطوة عبر gh CLI تكشف أين تقضي الـ Runners معظم وقتها (هل في docker pull أم في npm ci أم في التجميع).', en: 'Querying step timestamps via gh CLI pinpoints exact bottlenecks (uncached downloads vs slow test setup).'},
        bulletPoints: [
          {ar: 'أي خطوة متكررة تأخذ أكثر من 60 ثانية مرشحة فوراً للـ Remote Cache.', en: 'Any deterministic step exceeding 60s is a prime candidate for remote caching.'},
        ],
        annotatedCommand: {
          id: 'cmd-ci-timing',
          title: {ar: 'استخراج أزمنة كل وظيفة داخل آخر تشغيل CI', en: 'Inspect Per-Job Durations of Latest CI Run'},
          context: {ar: 'يطبع جدولاً بأسماء الوظائف ومدتها بالثواني.', en: 'Lists job names alongside execution timestamps.'},
          expectedInsight: {ar: 'تحديد المسار الحرج (Critical Path) الذي يستحق التسريع أولاً.', en: 'Identifies the exact critical-path job dominating total duration.'},
          lines: [
            {lineNumber: 1, rawLine: 'gh run view --json jobs --jq ".jobs[] | {name, startedAt, completedAt}"', role: 'verify', explanation: {ar: 'يستخرج توقيت بدء وانتهاء كل وظيفة لتحليل التأخير.', en: 'Extracts exact start/finish timings for every job via jq.'}},
          ],
        },
      },
      {
        id: 'art-fastci-3',
        title: {ar: 'المقال الثالث: استخدام Remote Build Cache (Turborepo / Buildx)', en: 'Article 3: Zero-Rebuild Execution with Remote Caching'},
        tone: 'violet',
        icon: 'cloud_done',
        readingMin: 3,
        deepExplanation: {ar: 'الكاش البعيد يحفظ مخرجات البناء حسب بصمة المدخلات: إذا بنى زميلك هذه المكتبة على جهازه أو في PR آخر، يجلب الـ CI الناتج الجاهز في ثانية!', en: 'Content-addressed remote caches download pre-built artifacts whenever source + env inputs match a previous run.'},
        bulletPoints: [
          {ar: 'يوفر حتى 80% من استهلاك المعالج في مشاريع الـ Monorepo.', en: 'Cuts redundant rebuild compute by up to 80% in monorepos.'},
        ],
        annotatedCommand: {
          id: 'cmd-ci-turbo',
          title: {ar: 'تشغيل البناء الانتقائي فقط للحزم المتغيرة', en: 'Build Only Changed Packages Since origin/main'},
          context: {ar: 'يستخدم فلتر التغيير لمنع إعادة بناء التطبيق بالكامل.', en: 'Filters execution strictly to modified packages and dependents.'},
          expectedInsight: {ar: 'تخطي 90% من العمل المكرر عند تعديل خدمة واحدة.', en: 'Skips ~90% of work on single-service PRs.'},
          lines: [
            {lineNumber: 1, rawLine: 'npx turbo run build test --filter="[origin/main]"', role: 'core', explanation: {ar: 'يحسب التغييرات مقارنة بـ main ويبني الحزم المتأثرة فقط.', en: 'Builds and tests exclusively packages impacted since origin/main.'}},
          ],
        },
      },
    ],
  },
  'cicd-runner-finops': {
    mindMap: {
      rootTitle: {ar: 'FinOps الـ CI Runners: Spot Ephemeral Autoscaling', en: 'CI Runner FinOps: Ephemeral Spot Autoscaling'},
      rootSubtitle: {ar: 'تقليص فاتورة دقائق الـ CI بنسبة 65% بمشغلات عابرة سريعة', en: 'Cutting CI runner bills by 65% using autoscaling Spot instances'},
      branches: [
        {
          id: 'hosted-vs-spot',
          title: {ar: 'مقارنة تكلفة Hosted Runners مقابل Spot Runners الخاصة', en: 'Cloud-Hosted Runners vs Self-Hosted Spot Fleets'},
          tone: 'emerald',
          icon: 'savings',
          summary: {ar: 'دقيقة الـ Hosted Runner قد تكلف 4–10 أضعاف دقيقة مثيل AWS Spot ذاتي التوسع مع Actions Runner Controller.', en: 'Managed GitHub/GitLab minutes cost 4–10x more than self-hosted AWS Spot instances managed by ARC.'},
          children: [
            {
              id: 'arc-scale-zero',
              label: {ar: 'التوسع من 0 ليلاً (Scale-to-Zero)', en: 'True Scale-to-Zero Outside Work Hours'},
              detail: {ar: 'عند عدم وجود PRs في الليل أو عطلة الأسبوع ينخفض عدد الـ Runners إلى 0 تلقائياً فتصبح التكلفة صفراً.', en: 'Actions Runner Controller scales runner pods down to zero idle VMs overnight and weekends.'},
            },
          ],
        },
        {
          id: 'ephemeral-security',
          title: {ar: 'أمان المشغلات العابرة (Ephemeral) ومنع التلوث', en: 'Why Runners Must Be Ephemeral (Single-Job)'},
          tone: 'rose',
          icon: 'security',
          summary: {ar: 'إعادة استخدام نفس الـ VM بين مهام مستودعات مختلفة يترك أسراراً أو ملفات مؤقتة من تشغيل سابق.', en: 'Persistent multi-job runners risk leaking env secrets or stale Docker sockets across PRs.'},
          children: [
            {
              id: 'spot-interruption',
              label: {ar: 'التعامل مع سحب Spot بدون كسر الخط', en: 'Graceful Spot Interruption Handling'},
              detail: {ar: 'تنويع عائلات المثيلات (c6i, c6a, m6i) وتفعيل إعادة المحاولة التلقائية يحمي الخط من ندرة Spot.', en: 'Diversifying Spot instance families and configuring retry-on-interruption keeps pipelines resilient.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-runfin-ar',
        channel: 'Mohamed Radwan / Ahmed Elfakharany',
        channelLang: 'AR',
        seriesTitle: {ar: 'تقليل تكلفة GitHub Actions و GitLab Runners بنسبة 70% على Kubernetes', en: 'Slashing CI Runner Costs with Kubernetes Spot Autoscaling (Arabic)'},
        analogyTitle: {ar: 'استئجار سيارة أوبر وقت المشوار بدلاً من ركن أسطول تاكسي طوال الليل', en: 'On-Demand Rideshare vs Paying for Parked Idle Taxis'},
        analogyBody: {ar: 'ترك سيرفرات Build تعمل 24 ساعة وهي لا تستقبل كوداً إلا 6 ساعات يومياً هدر صريح! مع Autoscaling Runners على Spot، ينولد الـ Runner في 15 ثانية وقت الدفع ويُحذف فوراً بعد النجاح.', en: 'Static 24/7 build servers sit idle 75% of the week. Ephemeral Spot runners spin up only when a PR opens and vanish seconds after completion.'},
        keyTakeaways: [
          {ar: 'ضع كل الكاش الثقيل في S3 أو EFS مشترك لأن الـ Runner نفسه يُحذف بعد كل مهمة.', en: 'Store caches externally (S3/R2/ECR) since ephemeral runner disks are destroyed per job.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=github+actions+runner+controller+kubernetes+spot',
      },
      {
        id: 'yt-runfin-en',
        channel: 'DevOps Directive / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'تشغيل Actions Runner Controller (ARC) على AWS Spot & Karpenter', en: 'Running GitHub Actions on EKS Karpenter Spot Nodes'},
        analogyTitle: {ar: 'أمان العزل الفردي لكل Job', en: 'One Fresh Pod Per CI Job'},
        analogyBody: {ar: 'المشغل العابر (Ephemeral) يعطيك أمان البيئة النظيفة مثل Hosted Runners ولكن بسعر Spot المنخفض وسرعة شبكة VPC الداخلية.', en: 'Ephemeral Kubernetes runners combine clean-room security per job with 70% cheaper Spot pricing and private VPC registry speeds.'},
        keyTakeaways: [
          {ar: 'اختر ARM64 (Graviton) لمشغلات الـ CI عندما يكون كودك Go/Node/Python لتوفير إضافي 20%.', en: 'Run ARM64 Spot runners for Go/Node/Python workloads for extra FinOps savings.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Actions+Runner+Controller+ARC+Karpenter+FinOps',
      },
    ],
    studyArticles: [
      {
        id: 'art-runfin-1',
        title: {ar: 'المقال الأول: مراقبة طابور الـ Runners عبر Kubernetes ARC', en: 'Article 1: Scaling Ephemeral Runners from Zero with ARC'},
        tone: 'emerald',
        icon: 'autorenew',
        readingMin: 4,
        deepExplanation: {ar: 'يراقب AutoScalingRunnerSet قوائم الانتظار في GitHub وينشئ Pod مؤقتاً فور فتح PR، ثم يطلب عقدة Spot سريعة من Karpenter عند الحاجة.', en: 'Actions Runner Controller watches GitHub job queues and spawns ephemeral runner Pods on demand, scaling back to zero when idle.'},
        bulletPoints: [
          {ar: 'تحصل على NVMe محلي سريع وأمان تام بين المهام.', en: 'Zero cross-job state leakage plus fast local ephemeral scratch storage.'},
        ],
        annotatedCommand: {
          id: 'cmd-arc-status',
          title: {ar: 'متابعة عدد الـ Runners النشطة ومجموعات التوسع', en: 'Inspect Autoscaling Runner Sets & Active Jobs'},
          context: {ar: 'يفحص حالة ARC runner scale sets في الكلاستر.', en: 'Queries live runner scale set capacity and busy pods.'},
          expectedInsight: {ar: 'التأكد من التوسع للعمل والتقلص للصفر عند الهدوء.', en: 'Verifies rapid scale-out during peaks and scale-to-zero overnight.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get autoscalingrunnersets -n arc-runners', role: 'core', explanation: {ar: 'يعرض الحد الأدنى والأقصى والعدد الحالي للـ Runners المتاحة.', en: 'Lists min/max/current runner counts per scale set.'}},
            {lineNumber: 2, rawLine: 'kubectl get pods -n arc-runners -o wide', role: 'verify', explanation: {ar: 'يكشف على أي عقد Spot تعمل المهام الحالية.', en: 'Shows which Spot nodes are executing active CI jobs.'}},
          ],
        },
      },
      {
        id: 'art-runfin-2',
        title: {ar: 'المقال الثاني: ضبط Pod Disruption و Spot Interruption Retry', en: 'Article 2: Surviving Spot Reclaims Without Failing PRs'},
        tone: 'amber',
        icon: 'shield',
        readingMin: 4,
        deepExplanation: {ar: 'استخدام Spot قد يقطع مثيلاً قبل دقيقتين من إشعار AWS؛ إضافة تنوع عائلات CPU ومؤقت retry في الـ CI يجعل النسبة الموثوقة تقارب 99.9%.', en: 'Combining diverse Spot instance families with automatic job retry strategies keeps build reliability near 99.9%.'},
        bulletPoints: [
          {ar: 'تجنب تقييد Karpenter بنوع مثيل واحد فقط (مثل c6i.large فقط).', en: 'Always allow 4+ compatible instance families in Spot NodePools.'},
        ],
        annotatedCommand: {
          id: 'cmd-spot-nodes',
          title: {ar: 'التحقق من توزيع عقد Spot في الكلاستر', en: 'Verify Spot vs On-Demand Capacity Distribution'},
          context: {ar: 'يستعرض سعة العقد الموسومة كـ spot.', en: 'Filters cluster nodes running Spot capacity.'},
          expectedInsight: {ar: 'رؤية التوفير الفعلي من تشغيل المهام الثقيلة على Spot.', en: 'Confirms heavy CI workloads are landing on Spot nodes.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get nodes -l karpenter.sh/capacity-type=spot', role: 'verify', explanation: {ar: 'يعرض كل العقد الرخيصة التي تشغل أحمال البناء حالياً.', en: 'Lists active Spot nodes running ephemeral build pods.'}},
          ],
        },
      },
      {
        id: 'art-runfin-3',
        title: {ar: 'المقال الثالث: حساب تكلفة الدقيقة الواحدة واكتشاف المهام المهدرة', en: 'Article 3: Auditing CI Compute Spend via API'},
        tone: 'blue',
        icon: 'payments',
        readingMin: 3,
        deepExplanation: {ar: 'مراجعة أكثر 5 workflows استهلاكاً للدقائق شهرياً غالباً تكشف مهمة منسية تعمل كل 5 دقائق بـ cron أو اختبارات مكررة غير مكيشة.', en: 'Auditing top-consuming CI workflows monthly immediately surfaces runaway cron jobs or uncached redundant builds.'},
        bulletPoints: [
          {ar: 'حدد timeout-minutes: 20 لكل job حتى لا يستهلك اختبار عالق 6 ساعات كاملة!', en: 'Always set timeout-minutes on jobs so hung tests never burn 360 billable minutes!'},
        ],
        annotatedCommand: {
          id: 'cmd-ci-bill',
          title: {ar: 'استعراض استهلاك فواتير Actions للمنظمة', en: 'Audit Organization GitHub Actions Billing Usage'},
          context: {ar: 'يسحب إجمالي الدقائق المستهلكة شهرياً عبر API.', en: 'Queries monthly CI runner minute consumption.'},
          expectedInsight: {ar: 'قياس أثر تطبيق الكاش والـ Spot بالأرقام.', en: 'Tracks exact FinOps savings after runner optimization.'},
          lines: [
            {lineNumber: 1, rawLine: 'gh api /orgs/acme/settings/billing/actions', role: 'verify', explanation: {ar: 'يطبع الدقائق المجانية والمدفوعة المستهلكة حسب نظام التشغيل.', en: 'Returns breakdown of included vs paid runner minutes by OS.'}},
          ],
        },
      },
    ],
  },
  'cicd-db-migrations': {
    mindMap: {
      rootTitle: {ar: 'ترحيل قواعد البيانات بلا توقف (Expand-Contract)', en: 'Zero-Downtime DB Migrations: Expand & Contract'},
      rootSubtitle: {ar: 'لماذا يتسبب ALTER TABLE في إسقاط الموقع كله وكيف نتجنبه؟', en: 'Why naive schema changes lock tables and how 3-phase migrations prevent outages'},
      branches: [
        {
          id: 'lock-danger',
          title: {ar: 'خطر ACCESS EXCLUSIVE LOCK على الجداول الضخمة', en: 'Table Lock Outages in Production'},
          tone: 'rose',
          icon: 'lock',
          summary: {ar: 'بعض أوامر ALTER TABLE تغلق الجدول أمام كل القراءة والكتابة فتنهار طلبات المستخدمين خلال ثوانٍ.', en: 'Blocking DDL locks wait behind long queries and stall all subsequent SELECT/INSERT traffic.'},
          children: [
            {
              id: 'lock-timeout',
              label: {ar: 'ضبط lock_timeout قصير (2s) قبل أي تعديل', en: 'Setting Short lock_timeout Guards'},
              detail: {ar: 'أفضل أن تفشل الهجرة بعد ثانيتين وتعيد المحاولة من أن تغلق جدول الطلبات لدقيقتين وتسقط الإنتاج!', en: 'Better for migration DDL to abort in 2s than queue behind a report and freeze all web requests.'},
              commandSnippet: 'SET lock_timeout = \'2s\';',
            },
          ],
        },
        {
          id: 'expand-contract-steps',
          title: {ar: 'المراحل الثلاث: Expand -> Migrate -> Contract', en: 'The 3 Safe Phases: Expand, Backfill, Contract'},
          tone: 'emerald',
          icon: 'schema',
          summary: {ar: 'توافق مزدوج: أضف العمود الجديد أولاً، انشر الكود الذي يكتب للعمودين، ثم احذف القديم في إطلاق لاحق.', en: 'Add nullable column first, dual-write across old/new code versions, backfill, then drop legacy column later.'},
          children: [
            {
              id: 'concurrent-index',
              label: {ar: 'إنشاء الفهارس بـ CREATE INDEX CONCURRENTLY', en: 'Always CREATE INDEX CONCURRENTLY'},
              detail: {ar: 'يبني الفهرس في الخلفية دون إغلاق عمليات الكتابة على جدول يحوي عشرات الملايين من الصفوف.', en: 'Builds indexes without blocking concurrent INSERT/UPDATE production traffic.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-dbm-ar',
        channel: 'DevOps By Arabic / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'أتمتة تغييرات قواعد البيانات في الـ CI/CD بدون توقف الخدمة', en: 'Zero-Downtime Database Migrations in CI/CD (Arabic)'},
        analogyTitle: {ar: 'تشبيه توسيع الجسر قبل هدم الجسر القديم', en: 'Building the New Lane Before Demolishing the Old One'},
        analogyBody: {ar: 'لو غيرت اسم عمود في قاعدة البيانات في نفس لحظة نشر الكود، النسخ القديمة من التطبيق أثناء الـ Rolling Update ستنهار فوراً! نمط Expand-Contract يبقي الجسرين يعملان معاً حتى تعبر آخر سيارة بأمان.', en: 'Renaming a column while old pods are still draining causes instant SQL errors. Expand-Contract keeps both columns valid until the rollout completes cleanly.'},
        keyTakeaways: [
          {ar: 'شغّل الترحيل كـ Pre-Deploy Job مستقل (Kubernetes Job / Hook) لا داخل كل حاوية API عند الإقلاع!', en: 'Run migrations in a dedicated single pre-deploy Job—never inside app boot when 10 pods race!'},
          {ar: 'راجع أوامر SQL آلياً في الـ PR لاكتشاف الأقفال الخطرة مثل ADD COLUMN NOT NULL بدون افتراضي آمن أو DROP COLUMN مبكر.', en: 'Lint migration SQL in PRs with tools like squawk to catch unsafe locks early.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=zero+downtime+database+migrations+expand+contract',
      },
      {
        id: 'yt-dbm-en',
        channel: 'Hussein Nasser / ByteByteGo',
        channelLang: 'EN',
        seriesTitle: {ar: 'مخاطر قفل الجداول في PostgreSQL وكيفية تنفيذ DDL آمن', en: 'Postgres Table Locks & Safe Schema Evolution at Scale'},
        analogyTitle: {ar: 'طابور قفل ACCESS EXCLUSIVE القاتل', en: 'The Lock Queue Pile-Up Effect'},
        analogyBody: {ar: 'في Postgres، عندما يطلب ALTER TABLE قفلاً حصرياً وينتظر استعلام SELECT بطيئاً، كل استعلامات SELECT الجديدة تقف وراء ALTER وتتوقف الخدمة كلها!', en: 'Even when ALTER waits only for one slow query, every subsequent SELECT queues behind the pending exclusive lock, cascading into a total outage.'},
        keyTakeaways: [
          {ar: 'ضع دائماً SET lock_timeout = \'2s\' و CREATE INDEX CONCURRENTLY.', en: 'Wrap production migrations with lock_timeout and non-blocking indexes.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Hussein+Nasser+postgres+locks+ALTER+TABLE+zero+downtime',
      },
    ],
    studyArticles: [
      {
        id: 'art-dbm-1',
        title: {ar: 'المقال الأول: تنفيذ Migration كـ Pre-Deploy Job محكوم بمهلة Lock', en: 'Article 1: Running Safe Pre-Deploy Migration Jobs'},
        tone: 'emerald',
        icon: 'play_circle',
        readingMin: 4,
        deepExplanation: {ar: 'تشغيل سكريبت الترحيل داخل Kubernetes Job واحد قبل ترقية حاويات التطبيق يمنع تسابق 10 حاويات على تعديل الجدول نفسه في وقت واحد.', en: 'Running schema migrations in an isolated single-execution Job prevents race conditions across scaling app replicas.'},
        bulletPoints: [
          {ar: 'اربطها بـ backoffLimit: 0 عند الحساسة أو مع lock_timeout آمن.', en: 'Set deterministic timeouts and inspect Job logs before shifting traffic.'},
        ],
        annotatedCommand: {
          id: 'cmd-dbm-run',
          title: {ar: 'فحص حالة الهجرة قبل الترقية', en: 'Check Migration Status & Verify No Long Locks'},
          context: {ar: 'يتحقق من أداة الهجرة ومن وجود استعلامات حاجزة.', en: 'Audits pending migrations and active blocking locks.'},
          expectedInsight: {ar: 'تأكيد أمان بيئة القاعدة قبل إطلاق السكريبت.', en: 'Verifies clear lock queue before applying DDL.'},
          lines: [
            {lineNumber: 1, rawLine: 'psql "$DB_URL" -c "SELECT pid, state, wait_event, left(query,60) FROM pg_stat_activity WHERE state != \'idle\';"', role: 'setup', explanation: {ar: 'يفحص الاستعلامات النشطة الطويلة قبل إرسال أي ALTER TABLE.', en: 'Audits long-running active queries before applying schema DDL.'}},
            {lineNumber: 2, rawLine: 'npx prisma migrate status', role: 'verify', explanation: {ar: 'يتحقق من سجل الهجرات المطبقة والمعلقة بدقة.', en: 'Prints applied vs pending migration versions cleanly.'}},
          ],
        },
      },
      {
        id: 'art-dbm-2',
        title: {ar: 'المقال الثاني: إنشاء الفهارس بدون توقف (CONCURRENTLY)', en: 'Article 2: Non-Blocking Index Creation in PostgreSQL'},
        tone: 'blue',
        icon: 'speed',
        readingMin: 4,
        deepExplanation: {ar: 'الأمر العادي CREATE INDEX يمنع الكتابة على الجدول دقائق كاملة؛ بينما CONCURRENTLY يبني الفهرس في مسارين دون حجب INSERT أو UPDATE.', en: 'CREATE INDEX CONCURRENTLY builds the index in two non-blocking scans so writes never stall.'},
        bulletPoints: [
          {ar: 'ملاحظة مهمة: لا يعمل CONCURRENTLY داخل كتلة TRANSACTION (BEGIN/COMMIT).', en: 'Important: CONCURRENTLY cannot execute inside a transaction block.'},
        ],
        annotatedCommand: {
          id: 'cmd-dbm-idx',
          title: {ar: 'إنشاء فهرس آمن مع حارس المهلة الزمنية', en: 'Create Index Concurrently with Lock Timeout Guard'},
          context: {ar: 'ينفذ فهرسة آمنة خارج المعاملات في Postgres.', en: 'Creates index non-blockingly in production Postgres.'},
          expectedInsight: {ar: 'تسريع الاستعلامات دون لحظة واحدة من رفض الطلبات.', en: 'Accelerates queries with zero write downtime.'},
          lines: [
            {lineNumber: 1, rawLine: 'psql "$DB_URL" -c "SET lock_timeout = \'2s\'; CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user ON orders(user_id);"', role: 'core', explanation: {ar: 'يحمي الجدول بمهلة قفل ثانيتين وينشئ الفهرس بالتوازي مع حركة الإنتاج.', en: 'Protects table with 2s lock timeout and builds index without blocking writes.'}},
          ],
        },
      },
      {
        id: 'art-dbm-3',
        title: {ar: 'المقال الثالث: التحقق التلقائي في الـ PR بأداة Squawk', en: 'Article 3: Automated Migration Linting in Pull Requests'},
        tone: 'amber',
        icon: 'rule',
        readingMin: 3,
        deepExplanation: {ar: 'أداة مثل Squawk تقرأ ملفات SQL في الـ Pull Request وتنبّه المطور فوراً إذا أضاف قيداً يقفل الجدول أو غير نوع عمود قسرياً.', en: 'Migration linters inspect SQL PR diffs automatically and flag table-locking DDL before merge.'},
        bulletPoints: [
          {ar: 'يحول خبرة مهندسي قواعد البيانات الكبار إلى فحص آلي متكرر في كل PR.', en: 'Encodes senior DBA guardrails directly into automated CI checks.'},
        ],
        annotatedCommand: {
          id: 'cmd-dbm-lint',
          title: {ar: 'فحص ملفات الهجرة لاكتشاف أقفال الإنتاج الخطرة', en: 'Lint SQL Migration Files for Unsafe Production Locks'},
          context: {ar: 'يفحص مجلد migrations قبل السماح بالدمج.', en: 'Scans SQL migrations in CI before merge.'},
          expectedInsight: {ar: 'منع الأعطال الناتجة عن تغييرات القاعدة قبل وصولها للخادم.', en: 'Catches locking DDL mistakes right inside pull requests.'},
          lines: [
            {lineNumber: 1, rawLine: 'npx squawk-cli migrations/*.sql', role: 'verify', explanation: {ar: 'يحلل كل جملة SQL ويطبع تحذيرات إذا تطلبت قفلاً حصرياً.', en: 'Audits SQL statements and warns on blocking table-lock operations.'}},
          ],
        },
      },
    ],
  },
  'k8s-control-loop': {
    mindMap: {
      rootTitle: {ar: 'حلقة التحكم في Kubernetes: Control Plane و جدولة Pods', en: 'Kubernetes Control Plane & Reconciliation Loop'},
      rootSubtitle: {ar: 'كيف يحافظ Kubernetes تلقائياً على الحالة المطلوبة (Desired State)؟', en: 'How API Server, etcd, Scheduler, and Kubelet continuously reconcile reality'},
      branches: [
        {
          id: 'k8s-reconcile',
          title: {ar: 'مكونات الـ Control Plane وتدفق الحدث', en: 'API Server, etcd, Scheduler & Controller Manager'},
          tone: 'blue',
          icon: 'hub',
          summary: {ar: 'لا يتحدث مكون مع آخر مباشرة؛ الجميع يقرأ ويكتب الحالة في API Server وحده فقط!', en: 'Every component communicates strictly through kube-apiserver; etcd is the single source of truth.'},
          children: [
            {
              id: 'apiserver-hub',
              label: {ar: 'الـ API Server هو البوابة الوحيدة لـ etcd', en: 'API Server as Sole Gatekeeper to etcd'},
              detail: {ar: 'المصادقة، الصلاحيات RBAC، والتحقق Admission تمر هنا قبل حفظ أي YAML في etcd.', en: 'AuthN, RBAC, and Mutating/Validating webhooks run in API Server before persisting state to etcd.'},
              commandSnippet: 'kubectl get events --sort-by=.lastTimestamp -A | tail -n 15',
            },
          ],
        },
        {
          id: 'pod-scheduling',
          title: {ar: 'كيف يختار kube-scheduler العقدة المناسبة؟', en: 'Scheduling: Filtering vs Scoring Nodes'},
          tone: 'emerald',
          icon: 'calculate',
          summary: {ar: 'يمر بمرحلتين: التصفية (من لديه RAM/CPU كافية؟) ثم الترتيب بالدرجات (Spread & Affinity).', en: 'Two phases: Predicate filtering (enough CPU/RAM, matching taints) then priority scoring.'},
          children: [
            {
              id: 'pending-pod',
              label: {ar: 'حل لغز بقاء الـ Pod في حالة Pending', en: 'Why Pods Stay Stuck in Pending'},
              detail: {ar: 'دائماً يعني فشل مرحلة التصفية: إما نقص CPU/RAM أو Taints غير متسامح معها أو PVC غير مربوط.', en: 'Always check kubectl describe pod Events: insufficient CPU/RAM, missing toleration, or unbound PVC.'},
              pitfallNote: {ar: 'حذف الـ Pod مباشرة لا يكفي إن كان يتبعه Deployment؛ افحص Events الخاصة بالـ Pod أولاً.', en: 'Don’t blindly delete Pending pods—inspect describe pod Events to see which scheduler predicate failed.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-k8s1-ar',
        channel: 'Abd AbuGhazaleh (عبد أبو غزالة)',
        channelLang: 'AR',
        seriesTitle: {ar: 'كورس Kubernetes كامل بالعربي: فهم المعمارية وحلقة التحكم', en: 'Kubernetes Control Plane & Architecture Tutorial in Arabic'},
        analogyTitle: {ar: 'تشبيه منظم الحرارة الذكي (Thermostat Control Loop)', en: 'The Thermostat Continuous Control Loop Analogy'},
        analogyBody: {ar: 'Kubernetes لا ينفذ أمراً وينام! هو مثل التكييف المضبوط على 22 درجة (Desired State): يراقب درجة الغرفة باستمرار (Current State via Kubelet)، فإذا تعطلت وحدة وارتفعت الحرارة، يشغل Controller بديلاً فوراً دون تدخلك.', en: 'Kubernetes is declarative like a thermostat: set desired replicas to 3, and controllers continuously watch reality and spin up replacements if any node dies.'},
        keyTakeaways: [
          {ar: 'لا تنشئ Pods مفردة أبداً في الإنتاج؛ استخدم Deployment أو StatefulSet لتعمل حلقة الإصلاح الذاتي.', en: 'Never deploy naked Pods in production; wrap them in Deployments for self-healing.'},
          {ar: 'أمر kubectl describe pod هو أسرع طريق لمعرفة سبب Pending أو ImagePullBackOff.', en: 'kubectl describe pod reveals scheduler, image-pull, and probe failures immediately.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abd+AbuGhazaleh+Kubernetes+Tutorial+In+Arabic',
      },
      {
        id: 'yt-k8s1-en',
        channel: 'TechWorld with Nana / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'Kubernetes Architecture Explained: Master & Worker Nodes', en: 'Kubernetes Control Plane, Kubelet & Scheduler Deep Dive'},
        analogyTitle: {ar: 'الساعة المتزامنة بين 4 مهندسين صامتين', en: 'Watch-Based Event Choreography via API Server'},
        analogyBody: {ar: 'الـ Scheduler لا يرفع سماعة الهاتف ليأمر Kubelet؛ هو فقط يكتب اسم العقدة في حقل nodeName داخل API Server، فيرى Kubelet ذلك عبر Watch وينفذ فوراً!', en: 'The Scheduler simply patches spec.nodeName via the API Server; the node’s Kubelet watches for Pods assigned to it and pulls the container.'},
        keyTakeaways: [
          {ar: 'استخدم kubectl logs --previous لرؤية سبب انهيار حاوية دخلت في CrashLoopBackOff.', en: 'Always pass --previous to kubectl logs when inspecting CrashLoopBackOff pods.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=TechWorld+with+Nana+Kubernetes+Architecture+explained',
      },
    ],
    studyArticles: [
      {
        id: 'art-k8s1-1',
        title: {ar: 'المقال الأول: تشخيص Pods العالقة في Pending و ImagePullBackOff', en: 'Article 1: Triaging Pending & ImagePullBackOff Pods'},
        tone: 'blue',
        icon: 'troubleshoot',
        readingMin: 4,
        deepExplanation: {ar: 'الانتقال المنظم من حالة الـ Pod إلى قائمة Events أسفل kubectl describe يكشف فوراً هل المشكلة نقص موارد، أم Secret سحب مفقود، أم خطأ برمجي.', en: 'Walking systematically from pod status down to Events in kubectl describe isolates scheduling, registry auth, and runtime crashes cleanly.'},
        bulletPoints: [
          {ar: 'Pending: مشكلة جدولة أو PVC. ImagePullBackOff: خطأ في اسم الصورة أو imagePullSecrets.', en: 'Pending = Scheduler/Storage; ImagePullBackOff = Typo or Registry Auth.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-triage',
          title: {ar: 'أوامر التشخيص الذهبية لأي Pod متعطل', en: 'The Golden Pod Triage Sequence'},
          context: {ar: 'يفحص الأحداث وسجلات الحاوية السابقة في سطرين.', en: 'Inspects pod events and previous crashed container stdout.'},
          expectedInsight: {ar: 'الوصول للسبب الجذري خلال 15 ثانية بدون تخمين.', en: 'Uncovers root failure cause in under 15 seconds.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl describe pod -l app=checkout -n prod | tail -n 25', role: 'core', explanation: {ar: 'يطبع قسم Events الأخير الذي يسجل قرارات الجدولة وفشل السحب.', en: 'Displays recent pod Events including scheduling and probe errors.'}},
            {lineNumber: 2, rawLine: 'kubectl logs -l app=checkout -n prod --previous --tail=50', role: 'verify', explanation: {ar: 'يعرض آخر 50 سطراً من النسخة التي تحطمت قبل إعادة التشغيل.', en: 'Reads logs from the terminated container instance before crash restart.'}},
          ],
        },
      },
      {
        id: 'art-k8s1-2',
        title: {ar: 'المقال الثاني: تتبع أحداث الكلاستر بالترتيب الزمني', en: 'Article 2: Timeline Investigation via Cluster Events'},
        tone: 'emerald',
        icon: 'event_note',
        readingMin: 3,
        deepExplanation: {ar: 'جدول Events هو النشرة الإخبارية لكل ما يحدث في الـ Namespace (إقلاع، إخلاء، تحذيرات قرص، سحب صور). ترتيبه زمنياً يشرح تسلسل الأعطال.', en: 'Kubernetes Events tell the exact chronological story of node pressure, OOM evictions, and replica scaling.'},
        bulletPoints: [
          {ar: 'لاحظ أن Kubernetes يحتفظ بالـ Events لمدة ساعة افتراضياً ما لم تُنقل لمنصة Logs.', en: 'Cluster events expire after ~1 hour unless shipped to an observability collector.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-events',
          title: {ar: 'سرد أحدث أحداث التحذير والأعطال مرتبة زمنياً', en: 'Sort Recent Cluster Warning Events Chronologically'},
          context: {ar: 'يفلتر الأحداث على تحذيرات فقط ويرتبها بالوقت.', en: 'Filters Warning events sorted by timestamp.'},
          expectedInsight: {ar: 'رؤية أول إشارة إنذار بدأت بها السلسلة.', en: 'Highlights the exact event that kicked off a cascade.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get events -n prod --field-selector type=Warning --sort-by=.lastTimestamp', role: 'core', explanation: {ar: 'يظهر التحذيرات والأخطاء فقط مرتبة من الأقدم للأحدث.', en: 'Shows strictly Warning events ordered chronologically.'}},
          ],
        },
      },
      {
        id: 'art-k8s1-3',
        title: {ar: 'المقال الثالث: التحقق من جاهزية العقد وحالة التحكم', en: 'Article 3: Auditing Node Capacity & Resource Allocation'},
        tone: 'violet',
        icon: 'dns',
        readingMin: 3,
        deepExplanation: {ar: 'أحياناً ترفض العقدة استقبال أي Pod رغم انخفاض استهلاكها الفعلي لأن مجموع الـ Requests المحجوزة وصل إلى 100%.', en: 'Nodes stop accepting Pods when cumulative Requests hit 100% allocatable—even if actual CPU/RAM usage sits at 25%.'},
        bulletPoints: [
          {ar: 'فرق مهم: الكلاستر يجدول بناءً على Requests وليس الاستهلاك الفعلي.', en: 'Scheduler evaluates sum(Requests), not actual live utilization.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-alloc',
          title: {ar: 'فحص المحجوز الفعلي مقابل المتاح على العقد', en: 'Audit Node Allocated Requests vs Live Utilization'},
          context: {ar: 'يقارن سعة العقد المتاحة مع الاستهلاك الحي.', en: 'Compares real usage via top against scheduled Requests.'},
          expectedInsight: {ar: 'كشف ظاهرة تضخم Requests لحل مشكلة Pending بالتوفير لا بالشراء.', en: 'Exposes inflated Requests blocking scheduling on underutilized nodes.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl top nodes && kubectl describe nodes | grep -A 5 "Allocated resources"', role: 'verify', explanation: {ar: 'يعرض الاستهلاك الحقيقي مقابل النسبة المحجوزة التي تمنع جدولة Pods جديدة.', en: 'Compares live CPU/RAM metrics vs scheduler-allocated request totals.'}},
          ],
        },
      },
    ],
  },
  'k8s-services-ingress': {
    mindMap: {
      rootTitle: {ar: 'شبكات Kubernetes: Service و CoreDNS و Ingress', en: 'Kubernetes Networking: Service, CoreDNS & Ingress'},
      rootSubtitle: {ar: 'كيف تصل الحزمة من الدومين الخارجي إلى عنوان IP مؤقت داخل Pod؟', en: 'Routing external HTTPS traffic cleanly to ephemeral Pod IPs'},
      branches: [
        {
          id: 'service-endpoints',
          title: {ar: 'الـ Service والـ Endpoints: ربط الأسماء الثابتة بـ Pods متغيرة', en: 'ClusterIP Services & Dynamic Endpoints'},
          tone: 'blue',
          icon: 'alt_route',
          summary: {ar: 'عناوين Pods تتغير مع كل إعادة تشغيل، لذا يثبت Service اسماً و IP وتقوم EndpointSlice بتحديث القائمة حياً.', en: 'Pods have ephemeral IPs; Services provide a stable virtual IP backed by EndpointSlices of ready Pods.'},
          children: [
            {
              id: 'empty-endpoints',
              label: {ar: 'تشخيص خطأ Service لا يملك Endpoints!', en: 'Catching Mismatched Selectors (0 Endpoints)'},
              detail: {ar: 'إذا أرجع kubectl get endpoints <none> فإما أن selector الـ Service لا يطابق labels الـ Pod أو الـ readinessProbe فاشلة.', en: 'Empty Endpoints means either Service selector != Pod labels or all Pods failed readinessProbe.'},
              commandSnippet: 'kubectl get endpointslices -l kubernetes.io/service-name=orders-svc',
            },
          ],
        },
        {
          id: 'coredns-ingress',
          title: {ar: 'دور CoreDNS الداخلي و Ingress Controller', en: 'CoreDNS Discovery & L7 Ingress Routing'},
          tone: 'emerald',
          icon: 'language',
          summary: {ar: 'CoreDNS يحول اسم الخدمة (orders.prod.svc.cluster.local) لرقم ClusterIP؛ بينما Ingress يوجه HTTP/TLS حسب الدومين والمسار.', en: 'CoreDNS resolves service names inside cluster; L7 Ingress terminates TLS and routes by Host/Path.'},
          children: [
            {
              id: 'targetport-mismatch',
              label: {ar: 'تطابق port و targetPort و containerPort', en: 'Aligning port vs targetPort'},
              detail: {ar: 'port هو المنفذ الذي تستمع عليه الـ Service؛ targetPort هو المنفذ الفعلي داخل حاوية التطبيق.', en: 'Service port faces callers; targetPort forwards packets to the app container’s listening port.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-k8snet-ar',
        channel: 'Abd AbuGhazaleh / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح شبكات Kubernetes: الفرق بين ClusterIP و NodePort و LoadBalancer و Ingress', en: 'Kubernetes Services, CoreDNS & Ingress Explained in Arabic'},
        analogyTitle: {ar: 'تشبيه سنترال الشركة (Service) والمدير الخارجي (Ingress)', en: 'The Internal Reception Switchboard (Service) & Front Gate (Ingress)'},
        analogyBody: {ar: 'الـ Pod موظف يتغير مكتبه كل يوم؛ Service هو الرقم الداخلي الثابت 105 الذي يحول المكالمة لموظف جاهز، و CoreDNS يحول اسم "المبيعات" للرقم 105، أما Ingress فهو البوابة الخارجية للمبنى التي تقبل الزوار بـ HTTPS وتوجههم لكل قسم.', en: 'Pods move desks constantly; Services give each team a fixed extension number, CoreDNS maps team names to extensions, and Ingress routes HTTPS visitors by URL path.'},
        keyTakeaways: [
          {ar: 'استخدم Ingress واحد لمشاريع متعددة بدلاً من إنشاء LoadBalancer سحابي مكلف لكل خدمة!', en: 'Share one Ingress LoadBalancer across 20 services rather than paying for 20 cloud LBs.'},
          {ar: 'استخدم اسم الخدمة الكامل service.namespace عند الاتصال عبر Namespaces مختلفة.', en: 'Qualify cross-namespace calls as service-name.namespace.svc.cluster.local.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=kubernetes+service+ingress+coredns+arabic',
      },
      {
        id: 'yt-k8snet-en',
        channel: 'TechWorld with Nana / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'كيف يعمل kube-proxy و EndpointSlices تحت الغطاء؟', en: 'How Kubernetes Services, kube-proxy & Ingress Actually Work'},
        analogyTitle: {ar: 'ClusterIP عنوان وهمي في قواعد الشبكة لا وجود له على كارت شبكة!', en: 'ClusterIP Is a Pure Virtual IP in iptables/eBPF'},
        analogyBody: {ar: 'لو جربت ping على ClusterIP لن يرد! لأنه ليس كارت شبكة حقيقي، بل قاعدة توجيه في iptables/IPVS أو Cilium eBPF تترجم الطلب فوراً لأحد عناوين الـ Pods الحية.', en: 'You cannot ICMP-ping a ClusterIP because no interface owns it—kube-proxy/eBPF rewrites TCP destinations directly to healthy Pod IPs.'},
        keyTakeaways: [
          {ar: 'افحص Endpoints أولاً عند أي 503 Service Unavailable من Ingress.', en: 'Always check kubectl get endpoints first when Ingress returns 503.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=TechWorld+with+Nana+Kubernetes+Services+Ingress',
      },
    ],
    studyArticles: [
      {
        id: 'art-k8snet-1',
        title: {ar: 'المقال الأول: تتبع مسار الشبكة من Ingress حتى الـ Endpoints', en: 'Article 1: Tracing Ingress -> Service -> EndpointSlice'},
        tone: 'blue',
        icon: 'route',
        readingMin: 4,
        deepExplanation: {ar: 'انقطاع الخدمة برمز 503 عند الـ Ingress غالباً يعني فراغ جدول Endpoints. فحص السلسلة بالترتيب يكشف الحلقة المكسورة في ثوانٍ.', en: 'A 503 at Ingress almost always traces back to empty Service Endpoints. Checking Ingress, Service selectors, and Endpoints together solves it quickly.'},
        bulletPoints: [
          {ar: 'تأكد من تطابق labels داخل template.metadata.labels مع spec.selector في Service.', en: 'Ensure Pod template labels match Service spec.selector character-for-character.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-ep',
          title: {ar: 'التحقق من ارتباط Service بـ Pods جاهزة', en: 'Verify Service Selectors & Active Endpoints'},
          context: {ar: 'يعرض كائن الخدمة وعناوين الـ Pods النشطة خلفها.', en: 'Inspects Service configuration alongside registered Pod endpoints.'},
          expectedInsight: {ar: 'رؤية عناوين الـ Pods أو اكتشاف فراغ القائمة فوراً.', en: 'Confirms healthy Pod IPs are populated or spots selector mismatch.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get svc,endpoints orders-api -n prod', role: 'core', explanation: {ar: 'يعرض الخدمة وجدول العناوين المرتبطة بها في سطر واحد.', en: 'Prints both Service and populated Endpoints IP list side-by-side.'}},
            {lineNumber: 2, rawLine: 'kubectl describe ingress orders-ingress -n prod', role: 'verify', explanation: {ar: 'يعرض قواعد التوجيه Backend وأي أخطاء في ربط الشهادة أو الخدمة.', en: 'Shows host/path backend mapping and TLS secret binding.'}},
          ],
        },
      },
      {
        id: 'art-k8snet-2',
        title: {ar: 'المقال الثاني: اختبار CoreDNS والاتصال الداخلي بدون ترك حاويات فوضوية', en: 'Article 2: Testing CoreDNS & Internal Reachability Cleanly'},
        tone: 'emerald',
        icon: 'dns',
        readingMin: 4,
        deepExplanation: {ar: 'إطلاق Pod فحص مؤقت (--rm) يختبر CoreDNS والوصول المباشر للمنفذ ثم يُحذف تلقائياً بمجرد الخروج.', en: 'Spinning up an ephemeral debug Pod with --rm verifies CoreDNS resolution and TCP connectivity cleanly without clutter.'},
        bulletPoints: [
          {ar: 'تجنب ترك حاويات busybox/ubuntu معلقة في بيئة الإنتاج.', en: 'Always pass --rm so debug Pods clean up automatically.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-dnsdebug',
          title: {ar: 'اختبار حل الأسماء والوصول الداخلي بـ Pod مؤقت', en: 'Run Ephemeral Network Probe Inside Cluster'},
          context: {ar: 'يتحقق من استجابة orders-api.prod.svc.cluster.local.', en: 'Tests internal CoreDNS resolution and HTTP response.'},
          expectedInsight: {ar: 'فصل مشاكل CoreDNS عن مشاكل التطبيق أو الشبكة الخارجية.', en: 'Separates internal CoreDNS issues from external Ingress TLS.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl run net-probe --rm -i --tty --image=curlimages/curl -- curl -I http://orders-api.prod.svc.cluster.local/healthz', role: 'core', explanation: {ar: 'ينشئ حاوية مؤقتة تختبر CoreDNS و Service ثم تُحذف فوراً.', en: 'Runs one-shot curl probe via CoreDNS and auto-deletes Pod.'}},
          ],
        },
      },
      {
        id: 'art-k8snet-3',
        title: {ar: 'المقال الثالث: توفير المال بمشاركة Ingress واحد وإلغاء LoadBalancers الزائدة', en: 'Article 3: FinOps — Consolidating Cloud LoadBalancers via Ingress'},
        tone: 'violet',
        icon: 'savings',
        readingMin: 3,
        deepExplanation: {ar: 'كل Service من نوع LoadBalancer يفتح NLB/ALB مستقلاً بتكلفة ~20$ شهرياً غير البيانات. تجميع الخدمات خلف ClusterIP + Ingress واحد يوفر المئات شهرياً.', en: 'Each LoadBalancer Service provisions a separate billable cloud LB; exposing services as ClusterIP behind one shared Ingress saves substantially.'},
        bulletPoints: [
          {ar: 'احفظ نوع LoadBalancer فقط لبوابة Ingress أو بروتوكولات TCP خاصة.', en: 'Reserve LoadBalancer Services exclusively for your Ingress Controller.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-lbs',
          title: {ar: 'جرد كل خدمات LoadBalancer في الكلاستر لتقليص التكلفة', en: 'Audit All Billable LoadBalancer Services Cluster-Wide'},
          context: {ar: 'يكشف كل خدمة تستهلك LoadBalancer سحابي منفصل.', en: 'Finds redundant LoadBalancer services across all namespaces.'},
          expectedInsight: {ar: 'فرصة فورية لتقليص الفاتورة بتحويلها إلى ClusterIP خلف Ingress.', en: 'Reveals instant cloud bill savings by consolidating behind Ingress.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get svc -A --field-selector spec.type=LoadBalancer', role: 'verify', explanation: {ar: 'يعرض جميع الخدمات ذات نوع LoadBalancer في كل الـ Namespaces.', en: 'Lists every Service across the cluster provisioning a cloud LB.'}},
          ],
        },
      },
    ],
  },
  'k8s-probes-hpa-gitops': {
    mindMap: {
      rootTitle: {ar: 'Probes والتوسع التلقائي HPA و GitOps مع ArgoCD', en: 'Kubernetes Probes, HPA Autoscaling & ArgoCD GitOps'},
      rootSubtitle: {ar: 'كيف يفرق الكلاستر بين تطبيق يقلع ببطء وتطبيق تجمد نهائياً؟', en: 'Separating slow boot from deadlocks and reconciling Git continuously'},
      branches: [
        {
          id: 'three-probes',
          title: {ar: 'الفحوصات الثلاثة: Startup و Readiness و Liveness', en: 'Startup vs Readiness vs Liveness Probes'},
          tone: 'emerald',
          icon: 'monitor_heart',
          summary: {ar: 'Startup يحمي الإقلاع البطيء؛ Readiness يقطع الترافيك مؤقتاً؛ Liveness يعيد تشغيل الحاوية الميتة.', en: 'Startup shields slow boots; Readiness toggles Service traffic; Liveness triggers container restarts.'},
          children: [
            {
              id: 'liveness-db-trap',
              label: {ar: 'فخ فحص قاعدة البيانات داخل Liveness Probe!', en: 'Never Check External Databases Inside Liveness!'},
              detail: {ar: 'إذا تباطأت قاعدة البيانات 10 ثوانٍ، سيظن Liveness أن كل الـ Pods معطلة ويعيد تشغيلها كلها في وقت واحد فتزيد الطين بلة!', en: 'Checking DB health in Liveness restarts your entire fleet simultaneously during transient DB blips—put DB checks in Readiness only.'},
              pitfallNote: {ar: 'Liveness يتحقق فقط من أن حلقة التطبيق نفسها حية؛ Readiness يتحقق من الجاهزية لاستقبال الطلبات.', en: 'Liveness = process deadlock check; Readiness = dependency reachability.'},
            },
          ],
        },
        {
          id: 'hpa-gitops',
          title: {ar: 'التوسع التلقائي HPA ومنهجية GitOps (ArgoCD)', en: 'HPA Autoscaling & Declarative GitOps (ArgoCD)'},
          tone: 'blue',
          icon: 'sync',
          summary: {ar: 'HPA يضبط عدد النسخ عند الضغط، و ArgoCD يجعل مستودع Git هو المرجع الوحيد المتزامن مع الكلاستر.', en: 'HPA scales replicas on CPU/custom metrics while ArgoCD continuously reconciles cluster state with Git.'},
          children: [
            {
              id: 'hpa-requests-req',
              label: {ar: 'HPA لا يعمل بدون resources.requests!', en: 'HPA Requires CPU/Memory Requests'},
              detail: {ar: 'النسبة المئوية للهدف تحسب من الـ Request؛ بدون تعريفه يطبع HPA حالة Unknown ولا يتوسع.', en: 'Target utilization computes Usage / Request—missing requests leave HPA stuck in Unknown.'},
              commandSnippet: 'kubectl get hpa -A',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-probe-ar',
        channel: 'Abd AbuGhazaleh / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Probes و HPA و GitOps ArgoCD عملياً بالعربي', en: 'Kubernetes Probes, HPA & ArgoCD GitOps in Arabic'},
        analogyTitle: {ar: 'تشبيه إشارة "مغلق مؤقتاً للصيانة" مقابل استدعاء الإسعاف', en: 'Temporarily Closed Counter (Readiness) vs Defibrillator (Liveness)'},
        analogyBody: {ar: 'عندما يزدحم أمين الصندوق، يضع لافتة "انتظر لحظة" (Readiness fails) فلا يصطف عملاء جدد حتى يفرغ؛ لكنك لا تطرده وتستبدله بموظف جديد (Liveness) إلا إذا أغمي عليه تماماً! و ArgoCD هو المراقب الذي يضمن أن الواقع يطابق خريطة Git كل 3 دقائق.', en: 'Readiness puts up a "Back in 5s" sign to pause new traffic cleanly; Liveness restarts a genuinely frozen worker. ArgoCD keeps cluster reality glued to Git.'},
        keyTakeaways: [
          {ar: 'امنع kubectl apply اليدوي في الإنتاج؛ كل تغيير يمر عبر Git Pull Request فيلتقطه ArgoCD.', en: 'Adopt GitOps: ban manual kubectl edits in prod and let ArgoCD sync from Git.'},
          {ar: 'فعّل StartupProbe للتطبيقات البطيئة مثل Spring Boot بدلاً من تكبير initialDelaySeconds بلا داعٍ.', en: 'Use startupProbe for slow JVM boots while keeping fast readiness checks.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=kubernetes+liveness+readiness+hpa+argocd+arabic',
      },
      {
        id: 'yt-probe-en',
        channel: 'Abhishek Veeramalla / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'ArgoCD GitOps Zero to Hero وحماية الكلاستر من الحالات المضللة', en: 'GitOps with ArgoCD & Production HPA/Probe Best Practices'},
        analogyTitle: {ar: 'Pull-Based GitOps مقابل Push CI/CD التقليدي', en: 'Why Pull-Based ArgoCD Beats Push-Based CI Deployments'},
        analogyBody: {ar: 'في Push CI، تحتاج لمنح GitHub مفاتيح الكلاستر الإدارية! في ArgoCD، الوكيل جالس داخل الكلاستر بأمان ويسحب التغييرات من Git ويكتشف فوراً أي تعديل يدوي غير مصرح به (OutOfSync).', en: 'Pull-based GitOps never exposes cluster admin credentials to external CI pipelines and automatically detects manual configuration drift.'},
        keyTakeaways: [
          {ar: 'استخدم selfHeal: true مع prune: true بحذر واعٍ، وفعّل Sync Waves لتشغيل Migrations أولاً.', en: 'Use ArgoCD Sync Waves/Hooks to order DB migrations ahead of app rollouts.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+ArgoCD+GitOps+Zero+to+Hero',
      },
    ],
    studyArticles: [
      {
        id: 'art-probe-1',
        title: {ar: 'المقال الأول: التحقق من عمل HPA وحل مشكلة <unknown>', en: 'Article 1: Debugging HPA Scaling & Metrics Server'},
        tone: 'emerald',
        icon: 'trending_up',
        readingMin: 4,
        deepExplanation: {ar: 'رؤية <unknown> في عمود TARGETS داخل kubectl get hpa تعني غالباً نسيان تعريف resources.requests أو تعطل metrics-server في الكلاستر.', en: 'Seeing <unknown> in HPA TARGETS almost always means missing container CPU requests or an unhealthy metrics-server.'},
        bulletPoints: [
          {ar: 'استخدم behavior.scaleDown.stabilizationWindowSeconds: 300 لمنع التذبذب السريع (Thrashing).', en: 'Configure scaleDown stabilization windows to avoid flapping replicas.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-hpa',
          title: {ar: 'فحص حالة التوسع التلقائي وأحداث HPA', en: 'Inspect HPA Utilization Targets & Scaling Events'},
          context: {ar: 'يعرض النسبة المستهدفة مقابل الحالية وسبب التوسع أو التوقف.', en: 'Shows current vs target utilization and scaling decisions.'},
          expectedInsight: {ar: 'تأكيد استجابة التوسع التلقائي عند ارتفاع الزيارات.', en: 'Verifies metrics-server data flow and replica calculation.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get hpa -n prod', role: 'core', explanation: {ar: 'يعرض نسبة الاستهلاك الحالية والحد الأقصى والنسخ النشطة.', en: 'Prints live utilization % vs target threshold and replica count.'}},
            {lineNumber: 2, rawLine: 'kubectl describe hpa checkout-hpa -n prod', role: 'verify', explanation: {ar: 'يظهر تاريخ قرارات التوسع وأي أخطاء في قراءة المقاييس.', en: 'Displays scaling decisions and any missing metric conditions.'}},
          ],
        },
      },
      {
        id: 'art-probe-2',
        title: {ar: 'المقال الثاني: إدارة مزامنة ArgoCD وكشف التغييرات اليدوية (Drift)', en: 'Article 2: Detecting Cluster Drift & Syncing via ArgoCD'},
        tone: 'blue',
        icon: 'sync',
        readingMin: 4,
        deepExplanation: {ar: 'إذا عدّل أحدهم شيئاً بـ kubectl edit في الإنتاج، يكشفه ArgoCD فوراً كـ OutOfSync ويعرض الفارق الدقيق مقارنة بمستودع Git.', en: 'Any out-of-band manual cluster change triggers OutOfSync status in ArgoCD, exposing exact YAML diffs against Git.'},
        bulletPoints: [
          {ar: 'اعتمد Git كمصدر وحيد للحقيقة للرجوع الفوري عبر git revert.', en: 'Rollbacks become a clean git revert followed by automatic sync.'},
        ],
        annotatedCommand: {
          id: 'cmd-argo-sync',
          title: {ar: 'فحص حالة تطبيقات ArgoCD ومزامنتها', en: 'Audit ArgoCD Sync Health & Diffs'},
          context: {ar: 'يستعرض التطبيقات داخل namespace argocd ويفحص الفروقات.', en: 'Inspects Application health and sync status.'},
          expectedInsight: {ar: 'تأكيد تطابق الإنتاج 100% مع مستودع Git.', en: 'Confirms live cluster state matches Git HEAD.'},
          lines: [
            {lineNumber: 1, rawLine: 'argocd app list && argocd app diff payments-prod', role: 'core', explanation: {ar: 'يسرد التطبيقات ثم يعرض أي انحراف عن ملفات Git.', en: 'Lists GitOps apps and prints exact diff vs desired Git state.'}},
          ],
        },
      },
      {
        id: 'art-probe-3',
        title: {ar: 'المقال الثالث: مراجعة إعدادات Probes لمنع دوائر إعادة التشغيل', en: 'Article 3: Auditing Probe Endpoints to Prevent Restart Cascades'},
        tone: 'rose',
        icon: 'healing',
        readingMin: 3,
        deepExplanation: {ar: 'مراجعة مسارات /healthz (Liveness) و /readyz (Readiness) تضمن فصلاً واضحاً يمنع انهيار كل النسخ عند تباطؤ شبكة قاعدة البيانات.', en: 'Separating lightweight /healthz process checks from /readyz dependency checks prevents cascading cluster restarts.'},
        bulletPoints: [
          {ar: 'حدد timeoutSeconds معقولاً (2-3 ثوانٍ) حتى لا يفشل الفحص تحت ضغط عادي.', en: 'Give probes realistic timeoutSeconds (2–3s) under normal load.'},
        ],
        annotatedCommand: {
          id: 'cmd-probe-check',
          title: {ar: 'استخراج إعدادات الـ Probes من نشر حي', en: 'Inspect Configured Probes on Active Deployment'},
          context: {ar: 'يستخرج إعدادات الفحوصات الثلاثة بالـ JSON/YAML.', en: 'Dumps startup, readiness, and liveness probe configs.'},
          expectedInsight: {ar: 'التأكد من وجود StartupProbe وفصل Readiness عن Liveness.', en: 'Audits probe separation and timeout margins cleanly.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get deploy checkout-api -n prod -o yaml | grep -A 8 -E "livenessProbe|readinessProbe|startupProbe"', role: 'verify', explanation: {ar: 'يعرض القيم الحية لجميع الفحوصات في الـ Deployment.', en: 'Extracts live probe configurations directly from Deployment spec.'}},
          ],
        },
      },
    ],
  },
  'k8s-finops-karpenter': {
    mindMap: {
      rootTitle: {ar: 'FinOps لـ Kubernetes: Karpenter Spot و Bin-Packing', en: 'Kubernetes FinOps: Karpenter Spot & Bin-Packing'},
      rootSubtitle: {ar: 'كيف توقف دفع ثمن 60% عقد فارغة وتخفض الفاتورة للنصف؟', en: 'Stopping 60% idle cluster waste with JIT node consolidation'},
      branches: [
        {
          id: 'karpenter-vs-ca',
          title: {ar: 'Karpenter مقابل Cluster Autoscaler التقليدي', en: 'Just-In-Time Karpenter vs Fixed Node Groups'},
          tone: 'emerald',
          icon: 'auto_awesome',
          summary: {ar: 'Karpenter يحسب احتياج الـ Pods المعلقة ويطلب أنسب مثيل EC2 مباشرة في 45 ثانية بدون Node Groups جامدة.', en: 'Karpenter evaluates exact pending Pod shapes and provisions right-sized nodes directly in ~45s.'},
          children: [
            {
              id: 'consolidation-binpack',
              label: {ar: 'الدمج الذكي (Consolidation) وتبديل العقد الكبيرة بأصغر', en: 'Automated Bin-Packing Consolidation'},
              detail: {ar: 'عندما تقل الأحمال ليلاً، ينقل Karpenter الـ Pods المتفرقة إلى عقدة واحدة ويحذف العقد الفارغة فوراً!', en: 'When traffic drops, Karpenter drains sparse Pods onto denser nodes and terminates wasted instances.'},
              commandSnippet: 'kubectl get nodepools -o wide',
            },
          ],
        },
        {
          id: 'spot-pdb-safety',
          title: {ar: 'تشغيل 80% على Spot بأمان عبر PDB & Spread', en: 'Safe Spot Adoption with Fallback & PDBs'},
          tone: 'amber',
          icon: 'savings',
          summary: {ar: 'احفظ 20% فقط على On-Demand للعمليات الحساسة أو القواعد، والباقي على Spot متعددة العائلات.', en: 'Keep a small On-Demand baseline for stateful control workloads and shift stateless fleets onto Spot.'},
          children: [
            {
              id: 'karpenter-spot-arch',
              label: {ar: 'دعم معالجات Graviton (arm64) والـ Spot معاً', en: 'Combining Spot + ARM64 Graviton'},
              detail: {ar: 'السماح لـ Karpenter باختيار c6g/c7g و Spot يجمع بين خصمين ضخمين يصلان إلى 70% توفير!', en: 'Unlocking arm64 Spot instances stacks Graviton efficiency on top of Spot discounts.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-karp-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'توفير 55% من فاتورة EKS باستخدام Karpenter و Spot Instances', en: 'Cutting EKS Cloud Bills 55% with Karpenter (Arabic)'},
        analogyTitle: {ar: 'تشبيه حجز صناديق الشحن على مقاس البضاعة بدلاً من استئجار شاحنات موحدة الحجم', en: 'Packing Custom Boxes vs Renting Identical Oversized Trucks'},
        analogyBody: {ar: 'Cluster Autoscaler يجبرك على شراء شاحنات مقاس واحد حتى لو لم يبق إلا صندوق صغير (هدر ضخم)؛ بينما Karpenter يطلب في لحظتها شاحنة صغيرة، كبيرة، أو أرم Graviton رخيصة حسب البضاعة الموجودة الآن، وحين تفرغ يدمج الصناديق ويسرح الشاحنات الزائدة!', en: 'Traditional Auto Scaling Groups lock you into fixed instance shapes; Karpenter picks the exact cheapest Spot/ARM64 node for pending Pods and consolidates empty waste automatically.'},
        keyTakeaways: [
          {ar: 'فعّل disruption: consolidationPolicy: WhenEmptyOrUnderutilized لتوفير متواصل.', en: 'Enable WhenEmptyOrUnderutilized consolidation to shrink fragmented nodes.'},
          {ar: 'لا تضع كل بيضك في سلة On-Demand؛ وزع الخدمات عديمة الحالة على Spot متعددة الأنواع.', en: 'Diversify Spot instance categories (c, m, r) to maintain near-zero interruptions.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=karpenter+kubernetes+finops+spot+consolidation',
      },
      {
        id: 'yt-karp-en',
        channel: 'DevOps Directive / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'Karpenter عملياً: كيف يقلص فواتير Kubernetes تلقائياً؟', en: 'Karpenter vs Cluster Autoscaler & Kubernetes FinOps'},
        analogyTitle: {ar: 'مراقبة الهدر بين Requests والاستهلاك بـ Kubecost / OpenCost', en: 'Finding Idle Cluster Waste with OpenCost'},
        analogyBody: {ar: 'قبل شراء عقد جديدة، تقيس OpenCost و Kubecost الفارق بين ما طلبته كل خدمة وما استهلكته فعلياً لتكشف أكبر 5 مستهلكين للمال في الكلاستر.', en: 'OpenCost exposes the gap between requested and used CPU/RAM per namespace so teams right-size waste before scaling nodes.'},
        keyTakeaways: [
          {ar: 'استخدم ttlSecondsAfterEmpty/Consolidation لحذف العقد الزائدة خلال دقائق.', en: 'Configure consolidation budgets to cap disruption pace during business hours.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Karpenter+Kubernetes+FinOps+consolidation+Spot',
      },
    ],
    studyArticles: [
      {
        id: 'art-karp-1',
        title: {ar: 'المقال الأول: فحص سعة NodePools ومعدل التوفير في Karpenter', en: 'Article 1: Auditing Karpenter NodePools & Spot Mix'},
        tone: 'emerald',
        icon: 'savings',
        readingMin: 4,
        deepExplanation: {ar: 'مراجعة NodeClaims وأحداث Karpenter تريك كيف يستبدل الكلاستر تلقائياً عقدتين بنصف حمل بعقدة واحدة مضغوطة أوفر.', en: 'Inspecting NodePools and NodeClaims shows Karpenter automatically consolidating fragmented underutilized nodes into compact Spot machines.'},
        bulletPoints: [
          {ar: 'تأكد من وجود Disruption Budgets لحماية أوقات الذروة أثناء إعادة الترتيب.', en: 'Define disruption budgets so consolidation never disrupts too many nodes simultaneously.'},
        ],
        annotatedCommand: {
          id: 'cmd-karp-audit',
          title: {ar: 'استعراض العقد المدارة بـ Karpenter وتصنيفها السعري', en: 'Inspect Karpenter NodePools, Claims & Capacity Types'},
          context: {ar: 'يعرض أنواع المثيلات وهل هي Spot أم On-Demand.', en: 'Lists active NodeClaims and Spot vs On-Demand labels.'},
          expectedInsight: {ar: 'التأكد من توجيه أغلب الأحمال إلى Spot و Graviton الأوفر.', en: 'Verifies majority of stateless workloads run on low-cost Spot nodes.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get nodeclaims -o custom-columns=NAME:.metadata.name,TYPE:.metadata.labels.node\\.kubernetes\\.io/instance-type,CAP:.metadata.labels.karpenter\\.sh/capacity-type', role: 'core', explanation: {ar: 'يطبع جدولاً واضحاً يجمع اسم العقدة ونوع السيرفر ونوع التسعير Spot/On-Demand.', en: 'Displays crisp table of NodeClaim instance types and Spot/On-Demand status.'}},
          ],
        },
      },
      {
        id: 'art-karp-2',
        title: {ar: 'المقال الثاني: كشف الهدر بالذاكرة والمعالج في الـ Pods عبر kubecost/top', en: 'Article 2: Finding Over-Provisioned Requests Across Namespaces'},
        tone: 'blue',
        icon: 'pie_chart',
        readingMin: 4,
        deepExplanation: {ar: 'أكبر عدو لفاتورة Kubernetes ليس ارتفاع الزيارات بل حجز مطور 4GB RAM لخدمة تستهلك 180MB فقط!', en: 'The number one Kubernetes FinOps drain is over-requested Pods holding 4GB RAM reservations while actually using 180MB.'},
        bulletPoints: [
          {ar: 'راجع فرق Request مقابل Top Usage شهرياً.', en: 'Compare requested resources against live kubectl top pod snapshots.'},
        ],
        annotatedCommand: {
          id: 'cmd-k8s-waste',
          title: {ar: 'مقارنة استهلاك الـ Pods الحي مع الحجز الأعلى', en: 'Compare Live Pod Consumption in Namespace'},
          context: {ar: 'يرتب الـ Pods حسب استهلاك الذاكرة الفعلي.', en: 'Sorts running Pods by live RAM utilization.'},
          expectedInsight: {ar: 'اكتشاف الخدمات المبالغ في طلب مواردها أو المسربة للذاكرة.', en: 'Reveals both right-sizing savings and memory-leaking candidates.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl top pods -A --sort-by=memory | head -n 15', role: 'verify', explanation: {ar: 'يعرض أعلى 14 حاوية استهلاكاً للذاكرة على مستوى الكلاستر.', en: 'Lists top 14 memory-consuming Pods cluster-wide.'}},
          ],
        },
      },
      {
        id: 'art-karp-3',
        title: {ar: 'المقال الثالث: استخدام VPA بوضع Off لتوصيات الحجم الدقيق', en: 'Article 3: Using VPA Recommendation Mode for Safe Right-Sizing'},
        tone: 'violet',
        icon: 'auto_fix_high',
        readingMin: 3,
        deepExplanation: {ar: 'تشغيل VerticalPodAutoscaler بوضع updateMode: "Off" يحلل استهلاك تطبيقك أياماً ويعطيك الأرقام الرياضية المثالية للـ Requests بدون أي تعديل قسري.', en: 'Running VPA in "Off" recommendation mode profiles real workload usage over days and outputs exact target CPU/RAM requests safely.'},
        bulletPoints: [
          {ar: 'يمنع التخمين العشوائي ويعطيك UpperBound و Target دقيقين.', en: 'Replaces guesswork with statistical Lower/Target/Upper bound metrics.'},
        ],
        annotatedCommand: {
          id: 'cmd-vpa-rec',
          title: {ar: 'استخراج توصيات VPA لأحجام الحاويات المثالية', en: 'Read VPA Right-Sizing Recommendations'},
          context: {ar: 'يطبع توصية الذاكرة والمعالج المحسوبة من البيانات الحية.', en: 'Extracts recommended CPU/Memory targets from VPA object.'},
          expectedInsight: {ar: 'تعديل أرقام YAML بثقة لخفض الفاتورة وحماية الاستقرار.', en: 'Data-backed resource targets ready to commit to Git.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get vpa orders-vpa -n prod -o jsonpath="{.status.recommendation.containerRecommendations[0].target}"', role: 'verify', explanation: {ar: 'يستخرج الأرقام الموصى بها للمعالج والذاكرة مباشرة.', en: 'Extracts VPA-computed target CPU and memory recommendations.'}},
          ],
        },
      },
    ],
  },
  'k8s-startup-pdb-qos': {
    mindMap: {
      rootTitle: {ar: 'تحسين إقلاع Pods وفئات QoS وتوزيع التوافر (PDB)', en: 'Pod Startup Speed, QoS Classes & Topology Spread'},
      rootSubtitle: {ar: 'ضمان بقاء التطبيق حياً حتى لو سقطت منطقة Availability Zone كاملة', en: 'Surviving Spot reclaims, memory pressure, and full AZ failures'},
      branches: [
        {
          id: 'qos-classes',
          title: {ar: 'فئات الجودة QoS الثلاث وترتيب الطرد عند الأزمات', en: 'QoS Classes: Guaranteed vs Burstable vs BestEffort'},
          tone: 'rose',
          icon: 'priority_high',
          summary: {ar: 'عند امتلاء ذاكرة العقدة، يطرد Kubelet أولاً BestEffort ثم Burstable ويحمي Guaranteed حتى النهاية.', en: 'Under node memory pressure, kubelet evicts BestEffort first, Burstable next, and spares Guaranteed.'},
          children: [
            {
              id: 'guaranteed-rule',
              label: {ar: 'كيف تحصل على Guaranteed لخدمة الدفع؟', en: 'Achieving Guaranteed QoS'},
              detail: {ar: 'اجعل memory request == limit و cpu request == limit؛ فيُمنع إخراجها ما لم تتجاوز سقفها هي نفسها.', en: 'Set both CPU and Memory requests equal to limits on critical stateful or payment Pods.'},
            },
          ],
        },
        {
          id: 'pdb-topology',
          title: {ar: 'حماية التوافر عبر PDB و TopologySpreadConstraints', en: 'PodDisruptionBudget (PDB) & Multi-AZ Spread'},
          tone: 'emerald',
          icon: 'security',
          summary: {ar: 'PDB يمنع صيانة العقد أو Karpenter من إيقاف كل نسخ الخدمة في لحظة واحدة؛ Spread يوزعها عبر Zones.', en: 'PDB guards minimum live replicas during node drains while topologySpread prevents AZ concentration.'},
          children: [
            {
              id: 'pdb-minavailable',
              label: {ar: 'فخ minAvailable: 100% الذي يعطل ترقية الكلاستر!', en: 'The minAvailable: 100% Trap'},
              detail: {ar: 'إذا كانت النسخ 2 وكتبت minAvailable: 2، سيتجمد kubectl drain للأبد! استخدم minAvailable: 1 أو maxUnavailable: 1.', en: 'Setting minAvailable equal to replicas blocks node upgrades indefinitely; leave at least 1 disruption budget.'},
              pitfallNote: {ar: 'تحقق دائماً من ALLOWED DISRUPTIONS > 0 لعمليات الصيانة الآمنة.', en: 'Always verify ALLOWED DISRUPTIONS >= 1 when replicas > 1.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-qos-ar',
        channel: 'Abd AbuGhazaleh / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'حماية خدمات الإنتاج في Kubernetes: QoS و PDB و Multi-AZ', en: 'Kubernetes High Availability: QoS, PDB & Topology Spread (Arabic)'},
        analogyTitle: {ar: 'قاعدة عدم ركوب جميع القادة في طائرة واحدة', en: 'Never Put All Replicas in One Availability Zone'},
        analogyBody: {ar: 'إذا شغّلت 3 نسخ من تطبيقك ووضعهم Scheduler بالصدفة على نفس السيرفر أو نفس المنطقة، فتعطل كابل واحد يسقط الخدمة 100%! أداة TopologySpreadConstraints تجبر الكلاستر على وضع نسخة في كل Zone، و PDB يمنع إخلاء النسخ كلها معاً.', en: 'Three replicas on the same rack still equal zero redundancy. TopologySpreadConstraints forces replicas across AZs while PDB blocks simultaneous drains.'},
        keyTakeaways: [
          {ar: 'فعّل TopologySpreadConstraints مع whenUnsatisfiable: DoNotSchedule للخدمات الحرجة.', en: 'Pair PDBs with topologySpreadConstraints across topology.kubernetes.io/zone.'},
          {ar: 'سرّع الإقلاع بتقليص حجم الصورة وإبقاء Readiness سريعاً.', en: 'Shrink image layers and enable containerd image streaming to cut cold-start time.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=kubernetes+qos+pod+disruption+budget+topology+spread',
      },
      {
        id: 'yt-qos-en',
        channel: 'KodeKloud / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'فهم Pod Priority و QoS و Graceful Node Draining', en: 'Kubernetes QoS Classes, PDBs & High-Availability Scheduling'},
        analogyTitle: {ar: 'أولوية قوارب النجاة عند امتلاء الذاكرة', en: 'Eviction Lifeboats During Memory Pressure'},
        analogyBody: {ar: 'حين يضيق القارب (RAM العقدة)، يضحي Kubelet أولاً بمن لم يحجزوا مقاعدهم (BestEffort)، ثم من يتجاوزون مقاعدهم (Burstable)، ويبقي أصحاب الحجز المطابق (Guaranteed) بأمان.', en: 'During node RAM pressure, BestEffort Pods have zero reservation and go overboard first; Guaranteed Pods stay protected.'},
        keyTakeaways: [
          {ar: 'اختبر kubectl drain --dry-run للتأكد من عدم تعطيل PDBs لترقية الكلاستر.', en: 'Test drains carefully and confirm PDBs never freeze voluntary cluster upgrades.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=KodeKloud+Kubernetes+QoS+PodDisruptionBudget',
      },
    ],
    studyArticles: [
      {
        id: 'art-qos-1',
        title: {ar: 'المقال الأول: تدقيق فئة QoS وتوزيع المناطق لكل Pods', en: 'Article 1: Auditing QoS Classes & Multi-AZ Distribution'},
        tone: 'emerald',
        icon: 'verified_user',
        readingMin: 4,
        deepExplanation: {ar: 'فحص عمود qosClass وموقع العقد عبر المناطق يثبت فوراً هل خدماتك الحساسة محمية ضد الإخراج المفاجئ وسقوط منطقة سحابية أم لا.', en: 'Inspecting live Pod QoS classifications and zone placement verifies resilience before an actual AZ brownout.'},
        bulletPoints: [
          {ar: 'لا تترك أي خدمة إنتاجية في فئة BestEffort بدون requests/limits.', en: 'Zero production workloads should run as BestEffort.'},
        ],
        annotatedCommand: {
          id: 'cmd-qos-audit',
          title: {ar: 'عرض فئة QoS والعقدة لكل Pods الإنتاج', en: 'List Pod QoS Classes & Node Placement'},
          context: {ar: 'يطبع اسم الـ Pod، فئة الـ QoS، واسم العقدة التي يعمل عليها.', en: 'Displays QoS tier alongside assigned node per Pod.'},
          expectedInsight: {ar: 'التأكد من تفعيل Guaranteed وتوزيع النسخ على عقد مختلفة.', en: 'Verifies QoS tier and physical spread across distinct nodes.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get pods -n prod -o custom-columns=NAME:.metadata.name,QOS:.status.qosClass,NODE:.spec.nodeName', role: 'core', explanation: {ar: 'يعرض فئة الجودة وموقع التشغيل لكل نسخة بسطر واحد.', en: 'Prints Pod name, computed QoS class, and host node cleanly.'}},
          ],
        },
      },
      {
        id: 'art-qos-2',
        title: {ar: 'المقال الثاني: فحص PodDisruptionBudgets ومنع تجمد الصيانة', en: 'Article 2: Auditing PDBs to Guarantee Safe Node Upgrades'},
        tone: 'amber',
        icon: 'shield',
        readingMin: 3,
        deepExplanation: {ar: 'أمر kubectl get pdb يوضح فوراً عدد النسخ المسموح بإيقافها مؤقتاً (ALLOWED DISRUPTIONS)؛ إذا كان 0 فستتوقف ترقيات الأمان وتصحيحات العقد.', en: 'kubectl get pdb exposes ALLOWED DISRUPTIONS immediately—if 0, Karpenter consolidation and security upgrades will stall.'},
        bulletPoints: [
          {ar: 'استخدم maxUnavailable: 1 للخدمات عديمة الحالة متعددة النسخ.', en: 'Prefer maxUnavailable: 1 or 25% so replica scaling remains compatible.'},
        ],
        annotatedCommand: {
          id: 'cmd-pdb-check',
          title: {ar: 'مراجعة حالة كل PDBs في الكلاستر', en: 'Inspect Cluster-Wide PodDisruptionBudgets'},
          context: {ar: 'يتحقق من ألا تكون أي سياسة حاجزة للإخلاء الآمن.', en: 'Checks allowed disruptions across all namespaces.'},
          expectedInsight: {ar: 'ضمان التوازن بين التوافر العالي وقابلية الصيانة التلقائية.', en: 'Ensures smooth cluster upgrades alongside HA guarantees.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get pdb -A', role: 'verify', explanation: {ar: 'يظهر الحد الأدنى المتاح وعدد التوقفات المسموحة حالياً لكل خدمة.', en: 'Lists minAvailable, current healthy count, and allowed disruptions.'}},
          ],
        },
      },
      {
        id: 'art-qos-3',
        title: {ar: 'المقال الثالث: قياس زمن إقلاع الحاوية لتحسين وقت الـ Scale-Out', en: 'Article 3: Measuring Container Image Pull & Startup Latency'},
        tone: 'blue',
        icon: 'speed',
        readingMin: 3,
        deepExplanation: {ar: 'عند زيادة الضغط المفاجئة، إذا احتاج الـ Pod الجديد 90 ثانية لسحب صورة ضخمة والإقلاع فلن ينقذك HPA! تقليص الصورة وضبط StartupProbe ينزلان بالزمن تحت 10 ثوانٍ.', en: 'If autoscaled Pods take 90s to pull and boot, HPA misses flash traffic spikes. Lean images + tuned startup probes slash boot time.'},
        bulletPoints: [
          {ar: 'تفعيل ImagePullPolicy: IfNotPresent مع وسوم SHA ثابتة يسرّع إعادة التشغيل.', en: 'Use IfNotPresent paired with immutable digests to maximize node cache hits.'},
        ],
        annotatedCommand: {
          id: 'cmd-boot-events',
          title: {ar: 'قياس مدة سحب الصورة وإقلاع الحاوية في الأحداث', en: 'Measure Image Pull Duration in Pod Events'},
          context: {ar: 'يستخرج أحداث Pulling و Pulled و Started للتحقق من السرعة.', en: 'Filters kubelet pull and container start timestamps.'},
          expectedInsight: {ar: 'تحديد أين يضيع وقت الإقلاع بدقة.', en: 'Separates image pull overhead from application boot duration.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl describe pod -l app=orders-api -n prod | grep -E "Pulling|Pulled|Started"', role: 'verify', explanation: {ar: 'يعرض الطوابع الزمنية الدقيقة لسحب الصورة وتشغيل التطبيق.', en: 'Prints exact timestamps from image pull start to container running.'}},
          ],
        },
      },
    ],
  },
  'terraform-state-dag': {
    mindMap: {
      rootTitle: {ar: 'دورة حياة Terraform: DAG و Remote State Locking', en: 'Terraform Plan/Apply Lifecycle, DAG & Remote State Locking'},
      rootSubtitle: {ar: 'كيف يدير Terraform البنية التحتية دون تدمير أو تعارض بين مهندسين؟', en: 'How declarative DAG graphs and distributed locking prevent infra drift'},
      branches: [
        {
          id: 'tf-state-lock',
          title: {ar: 'الحالة البعيدة (Remote State) وقفله التلقائي (Locking)', en: 'Remote State & Distributed Locking (S3 / Native Lock)'},
          tone: 'blue',
          icon: 'lock',
          summary: {ar: 'تخزين terraform.tfstate محلياً يضيع العمل عند أول حاسوب، وتشغيل مهندسين لـ apply معاً دون Lock يفسد البنية!', en: 'Local state breaks team collaboration; remote backends with locking serialize concurrent applies.'},
          children: [
            {
              id: 'tf-state-secrets',
              label: {ar: 'تشفير State وحمايته لأنه يحوي قيماً حساسة!', en: 'Encrypt Remote State at Rest & Restrict IAM'},
              detail: {ar: 'ملف tfstate يخزن كلمات مرور قواعد البيانات أحياناً كنص صريح؛ شفّره عبر KMS وقيد الوصول له.', en: 'State files store attribute outputs in JSON—always enable server-side encryption and tight IAM policies.'},
              commandSnippet: 'terraform plan -out=tfplan && terraform show -no-color tfplan',
            },
          ],
        },
        {
          id: 'tf-dag-drift',
          title: {ar: 'رسم الاعتمادية (DAG) واكتشاف الانحراف (Drift)', en: 'Dependency Graph (DAG) & Drift Detection'},
          tone: 'emerald',
          icon: 'account_tree',
          summary: {ar: 'يستنتج Terraform تلقائياً أن Subnet يجب أن يُنشأ قبل EC2 وينفذ الموارد المستقلة بالتوازي.', en: 'Terraform infers resource creation order from attribute references and parallelizes independent branches.'},
          children: [
            {
              id: 'tf-replace-danger',
              label: {ar: 'انتبه لكلمة "-/+" (Destroy & Recreate) في Plan!', en: 'Watch Out for "-/+" Destroy-and-Replace in Plan'},
              detail: {ar: 'تعديل اسم قاعدة بيانات أو منطقة Availability Zone يجبر Terraform على هدمها وإعادة بنائها! اقرأ Plan بتركيز قبل Apply.', en: 'Changing immutable fields like RDS identifiers triggers -/+ replacement—always audit plan diffs before applying.'},
              pitfallNote: {ar: 'ممنوع استخدام -auto-approve على بيئة الإنتاج بدون مراجعة ملف الخطة المحفوظ tfplan!', en: 'Never run terraform apply -auto-approve blindly in prod without inspecting a saved plan file.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-tf1-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Terraform الكامل بالعربي: State Locking و Modules و Plan', en: 'Terraform Lifecycle, Remote State & Locking in Arabic'},
        analogyTitle: {ar: 'تشبيه عقد البناء المعماري والمقارنة المستمرة مع الواقع', en: 'The Architectural Blueprint Ledger & Site Lock'},
        analogyBody: {ar: 'ملف tfstate هو السجل العقاري الذي يوثق ما بناه Terraform فعلاً في السحابة. إذا دخل مهندسان في نفس اللحظة لتعديل المبنى بدون قفل (State Lock)، سيهدم أحدهما ما يبنيه الآخر! القفل يجبر الثاني على الانتظار حتى ينتهي الأول.', en: 'tfstate is Terraform’s ledger of real cloud resources. Without state locking, two concurrent applies collide and corrupt infrastructure.'},
        keyTakeaways: [
          {ar: 'مرر دائماً مخرج plan المحفوظ (terraform apply tfplan) لتضمن أن ما راجعته هو ما يُنفذ حرفياً.', en: 'Always pass the saved plan file to apply so no mid-air drift sneaks in.'},
          {ar: 'استخدم lifecycle { prevent_destroy = true } على قواعد البيانات و S3 الإنتاجية.', en: 'Protect critical RDS databases and buckets with prevent_destroy = true.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=terraform+remote+state+locking+arabic',
      },
      {
        id: 'yt-tf1-en',
        channel: 'TechWorld with Nana / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'Terraform Zero to Hero — فهم State و Drift و Import', en: 'Terraform Zero to Hero — State Management & Best Practices'},
        analogyTitle: {ar: 'استيراد الموارد اليدوية بدلاً من إعادة بنائها (import block)', en: 'Adopting ClickOps Resources via Declarative import Blocks'},
        analogyBody: {ar: 'عندما ينشئ أحدهم مورداً يدوياً من واجهة AWS (ClickOps)، لا تمسحه! استخدم كتلة import {} لتضم المورد إلى سجل Terraform دون أي انقطاع.', en: 'Use Terraform import blocks to bring manually created ClickOps resources under IaC governance without downtime.'},
        keyTakeaways: [
          {ar: 'احذف علامة destroy عند رؤية -/+ على قاعدة بيانات، وراجع لماذا أُجبر الاستبدال.', en: 'Halt immediately on any unexpected destroy/replace line in terraform plan.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+Terraform+Zero+to+Hero+State',
      },
    ],
    studyArticles: [
      {
        id: 'art-tf1-1',
        title: {ar: 'المقال الأول: دورة Plan -> Save -> Apply الاحترافية في CI', en: 'Article 1: Deterministic Plan-File Workflows in CI/CD'},
        tone: 'blue',
        icon: 'fact_check',
        readingMin: 4,
        deepExplanation: {ar: 'حفظ خطة التنفيذ في ملف ثنائي (-out=tfplan) أثناء مراجعة PR ثم تطبيق نفس الملف بعد الموافقة يحمي الإنتاج من أي تغيير مفاجئ حدث في الدقائق الفاصلة.', en: 'Generating an immutable plan artifact during PR review and executing that exact plan post-approval guarantees zero surprises.'},
        bulletPoints: [
          {ar: 'استخدم -refresh-only لاكتشاف التعديلات اليدوية (ClickOps) بدون تغيير السحابة.', en: 'Run terraform plan -refresh-only periodically to audit manual ClickOps drift.'},
        ],
        annotatedCommand: {
          id: 'cmd-tf-plan',
          title: {ar: 'التحقق من الصياغة وحفظ الخطة وتطبيقها بأمان', en: 'Validate, Save Plan & Apply Deterministically'},
          context: {ar: 'ينفذ تهيئة، فحص، حفظ خطة، ثم تطبيقاً آمناً.', en: 'Runs fmt/validate checks, writes plan file, and applies.'},
          expectedInsight: {ar: 'حماية البنية التحتية من التغييرات غير المتوقعة.', en: 'Prevents unreviewed mutations from ever reaching production.'},
          lines: [
            {lineNumber: 1, rawLine: 'terraform fmt -check && terraform validate', role: 'setup', explanation: {ar: 'يفحص التنسيق وصلاحية الكود والمتغيرات محلياً في ثانية.', en: 'Verifies canonical formatting and HCL syntax consistency.'}},
            {lineNumber: 2, rawLine: 'terraform plan -out=prod.tfplan', role: 'core', explanation: {ar: 'يقفل الـ State مؤقتاً ويحسب التعديلات ويحفظها في ملف prod.tfplan.', en: 'Acquires lock, diffs real infra vs HCL, and freezes plan to disk.'}},
            {lineNumber: 3, rawLine: 'terraform apply prod.tfplan', role: 'verify', explanation: {ar: 'ينفذ الخطة المحفوظة حرفياً بدون أسئلة تفاعلية.', en: 'Applies the exact reviewed plan artifact safely.'}},
          ],
        },
      },
      {
        id: 'art-tf1-2',
        title: {ar: 'المقال الثاني: اكتشاف Drift التعديلات اليدوية وفك القفل العالق', en: 'Article 2: Auditing Manual Drift & Safe Lock Recovery'},
        tone: 'amber',
        icon: 'sync_problem',
        readingMin: 4,
        deepExplanation: {ar: 'إذا سقط جهاز CI أثناء Apply قد يبقى State Lock عالقاً؛ تأكد أولاً أنه لا يوجد شخص آخر ينفذ التعديل قبل استخدام force-unlock.', en: 'If a CI runner crashes mid-apply, a stale lock remains. Always verify no active pipeline is running before running force-unlock.'},
        bulletPoints: [
          {ar: 'لا تستخدم force-unlock أبداً أثناء تشغيل Apply لزميل آخر!', en: 'Never run force-unlock while another engineer or CI pipeline is applying.'},
        ],
        annotatedCommand: {
          id: 'cmd-tf-drift',
          title: {ar: 'فحص الانحراف مقارنة بالواقع السحابي', en: 'Detect Out-of-Band Cloud Console Drift'},
          context: {ar: 'يقارن السجل المحفوظ بالحالة الفعلية في AWS/GCP دون تطبيق.', en: 'Refreshes state diff without mutating any resource.'},
          expectedInsight: {ar: 'كشف أي تعديل يدوي في لوحة التحكم السحابية فوراً.', en: 'Exposes manual console edits immediately so IaC stays truthful.'},
          lines: [
            {lineNumber: 1, rawLine: 'terraform plan -refresh-only', role: 'core', explanation: {ar: 'يكشف أي تغير يدوي حدث في إعدادات الشبكة أو الأمان خارج Terraform.', en: 'Reports differences between recorded state and live cloud attributes.'}},
            {lineNumber: 2, rawLine: 'terraform graph | head -n 15', role: 'verify', explanation: {ar: 'يعرض رسم الاعتمادية DAG الذي يبنيه Terraform تلقائياً.', en: 'Prints the dependency graph edges resolved by Terraform.'}},
          ],
        },
      },
      {
        id: 'art-tf1-3',
        title: {ar: 'المقال الثالث: استيراد موارد قديمة بأمان بدون إعادة بنائها', en: 'Article 3: Zero-Downtime Resource Adoption with Import'},
        tone: 'emerald',
        icon: 'download_done',
        readingMin: 3,
        deepExplanation: {ar: 'بدلاً من حذف موارد موجودة أو تركها غير مدارة، يتيح terraform import وكتلة import ربط المورد الحي بكود HCL clean.', en: 'Importing existing VPCs or buckets brings legacy cloud assets into version-controlled Terraform cleanly.'},
        bulletPoints: [
          {ar: 'تأكد بعد الاستيراد أن terraform plan يطبع No changes.', en: 'Iterate HCL attributes after import until terraform plan reads "No changes".'},
        ],
        annotatedCommand: {
          id: 'cmd-tf-import',
          title: {ar: 'فحص الموارد المسجلة في الـ State الحالي', en: 'Inspect & Show Specific Resource Inside Terraform State'},
          context: {ar: 'يسرد الموارد المدارة ويطبع خصائص مورد محدد.', en: 'Lists tracked resources and inspects an existing resource.'},
          expectedInsight: {ar: 'رؤية واضحة لكل ما يملكه هذا الـ State قبل أي تعديل.', en: 'Clear inventory of state-managed infrastructure before edits.'},
          lines: [
            {lineNumber: 1, rawLine: 'terraform state list', role: 'core', explanation: {ar: 'يعرض قائمة العناوين المنطقية لكل الموارد في الـ State.', en: 'Lists every resource address managed inside current state.'}},
            {lineNumber: 2, rawLine: 'terraform state show aws_vpc.main', role: 'verify', explanation: {ar: 'يعرض القيم الحقيقية المحفوظة لمورد الشبكة vpc.', en: 'Prints full state attributes stored for aws_vpc.main.'}},
          ],
        },
      },
    ],
  },
  'ansible-idempotency': {
    mindMap: {
      rootTitle: {ar: 'تهيئة الخوادم بـ Ansible ومبدأ Idempotency', en: 'Ansible Configuration Management & Idempotency'},
      rootSubtitle: {ar: 'لماذا تفشل سكريبتات Bash المتكررة بينما ينجح Ansible عند التشغيل 100 مرة؟', en: 'Why idempotent modules replace fragile imperative bash scripts'},
      branches: [
        {
          id: 'idempotency-core',
          title: {ar: 'جوهر Idempotency: النتيجة واحدة لو نفذت الأمر 10 مرات', en: 'Idempotency: Safe Repeated Execution'},
          tone: 'emerald',
          icon: 'repeat_one',
          summary: {ar: 'استخدام وحدات خطية مثل lineinfile أو apt أو template يفحص الحالة أولاً ولا يكرر الإضافة أو يكسر الملف.', en: 'Modules inspect target state first: if a package or config line already matches, Ansible reports ok (green) and changes nothing.'},
          children: [
            {
              id: 'bash-vs-module',
              label: {ar: 'echo "..." >> config (سيئ) مقابل lineinfile/template (احترافي)', en: 'Never Append Blindly with shell/echo'},
              detail: {ar: 'تشغيل echo >> ثلاث مرات يكرر السطر ثلاث مرات؛ وحدة template تقارن checksum وتحدث الملف فقط عند الاختلاف.', en: 'Shell redirects duplicate config lines on re-runs; template compares checksums and triggers handlers only on real diffs.'},
              pitfallNote: {ar: 'تجنب وحدتي shell و command قدر الإمكان لأنهما تكسران Idempotency ما لم تضبط creates=/removes= أو changed_when.', en: 'Avoid raw shell/command modules without creates= or changed_when guards.'},
            },
          ],
        },
        {
          id: 'handlers-check',
          title: {ar: 'التشغيل الشرطي عبر Handlers والفحص المسبق (--check --diff)', en: 'Event-Driven Handlers & Dry-Run (--check --diff)'},
          tone: 'blue',
          icon: 'published_with_changes',
          summary: {ar: 'لا تعيد تشغيل Nginx في كل Run؛ اربط مهمة التعديل بـ notify ليعمل Handler إعادة التحميل فقط عند التغيير الفعلي.', en: 'Notify handlers so services reload strictly when their config template actually changed.'},
          children: [
            {
              id: 'dry-run-ansible',
              label: {ar: 'معاينة الفوارق قبل اللمس: --check --diff', en: 'Safe Preview with --check --diff'},
              detail: {ar: 'يعرض لك باللونين الأحمر والأخضر أي سطور ستتغير على 50 سيرفر قبل تنفيذ حرف واحد!', en: 'Prints exact unified line diffs across 50 hosts without mutating anything.'},
              commandSnippet: 'ansible-playbook site.yml --check --diff',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-ans1-ar',
        channel: 'Free4arab / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Ansible بالعربي: Playbooks, Inventory, Handlers & Idempotency', en: 'Ansible Automation & Idempotency in Arabic'},
        analogyTitle: {ar: 'تشبيه منظم المبيعات مقابل قائمة الأوامر العمياء', en: 'Checking Inventory Before Restocking vs Blindly Dumping Boxes'},
        analogyBody: {ar: 'السكريبت العادي يشبه عاملاً يرمي 10 صناديق في المخزن كل صباح دون نظر، فيمتلئ الممر! أما Ansible Idempotency فهو أمين مخزن ذكي ينظر للرف أولاً: إن وجد الصناديق العشرة كاملة قال "OK" ومضى، وإن نقص اثنان أكملهما فقط.', en: 'A bash script dumps 10 boxes daily regardless of stock; idempotent Ansible checks the shelf first and adds only missing boxes.'},
        keyTakeaways: [
          {ar: 'استخدم ansible-vault لتشفير كلمات المرور ومفاتيح SSH داخل مستودع Git بأمان.', en: 'Encrypt sensitive vars with ansible-vault before committing playbooks to Git.'},
          {ar: 'شغّل --check --diff في مرحلة الـ PR قبل التطبيق على خوادم الإنتاج.', en: 'Run --check --diff first to preview exact config diffs across fleets.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=ansible+playbook+idempotency+handlers+arabic',
      },
      {
        id: 'yt-ans1-en',
        channel: 'Abhishek Veeramalla / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'Ansible Zero to Hero — Roles و Dynamic Inventory و Handlers', en: 'Ansible Zero to Hero — Roles, Handlers & Vault'},
        analogyTitle: {ar: 'لماذا نتصل بـ SSH بدون Agents على السيرفرات؟', en: 'Agentless Push Automation Over Standard SSH'},
        analogyBody: {ar: 'ميزة Ansible الكبرى أنه لا يحتاج تثبيت عميل ثقيل على 200 سيرفر؛ يستخدم SSH + Python الموجودة مسبقاً، ويدعم Dynamic Inventory لجلب عناوين الخوادم الجديدة من AWS تلقائياً.', en: 'Ansible requires zero persistent host agents—just standard SSH—and pulls live cloud IPs dynamically via AWS/GCP inventory plugins.'},
        keyTakeaways: [
          {ar: 'نظم المشروعات الكبيرة في Roles واضحة ومستقلة يسهل اختبارها وإعادة استخدامها.', en: 'Structure multi-team automation into clean, reusable Ansible Roles.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=KodeKloud+Ansible+Idempotency+Handlers+Roles',
      },
    ],
    studyArticles: [
      {
        id: 'art-ans1-1',
        title: {ar: 'المقال الأول: المعاينة الآمنة بالفحص الجاف (--check --diff)', en: 'Article 1: Zero-Risk Dry-Run Audits with --check --diff'},
        tone: 'blue',
        icon: 'preview',
        readingMin: 4,
        deepExplanation: {ar: 'أقوى ميزة أمان في Ansible هي تشغيل الـ Playbook في وضع المعاينة (--check) مع عرض الفوارق (--diff) لتكتشف أي تغيير غير مقصود في nginx.conf أو sshd_config قبل حدوثه.', en: 'Combining --check with --diff lets you audit every single config line Ansible intends to touch across your fleet before mutating production.'},
        bulletPoints: [
          {ar: 'يمكنك تقييد التنفيذ على مجموعة واحدة أولاً بـ --limit staging أو رقم تسلسلي --serial 2.', en: 'Limit blast radius using --limit and rolling batches via serial: 2.'},
        ],
        annotatedCommand: {
          id: 'cmd-ans-dry',
          title: {ar: 'معاينة التغييرات على خوادم الويب بدون تنفيذ فعلي', en: 'Dry-Run Diff Preview Across Web Fleet'},
          context: {ar: 'يفحص المخزون ويطبع الفروقات دون تعديل السيرفرات.', en: 'Simulates playbook run and displays unified diffs.'},
          expectedInsight: {ar: 'مراجعة كل سطر سيتعدل وضمان عدم لمس الإعدادات السليمة.', en: 'Confirms idempotent zero-diff on healthy hosts.'},
          lines: [
            {lineNumber: 1, rawLine: 'ansible-playbook -i inventory/prod.ini playbooks/nginx.yml --check --diff', role: 'core', explanation: {ar: 'يطبق المنطق نظرياً ويظهر فوارق الملفات باللونين بدون تعديل القرص.', en: 'Runs playbook in dry-run mode printing line-by-line file diffs.'}},
            {lineNumber: 2, rawLine: 'ansible-playbook -i inventory/prod.ini playbooks/nginx.yml --syntax-check', role: 'verify', explanation: {ar: 'يتحقق من صحة صياغة YAML قبل الاتصال بأي خادم.', en: 'Validates YAML and module syntax locally first.'}},
          ],
        },
      },
      {
        id: 'art-ans1-2',
        title: {ar: 'المقال الثاني: تشفير الأسرار عبر ansible-vault وحماية Git', en: 'Article 2: Encrypting Secrets in Playbooks with Ansible Vault'},
        tone: 'emerald',
        icon: 'vpn_key',
        readingMin: 3,
        deepExplanation: {ar: 'لا تضع كلمات مرور قواعد البيانات أو مفاتيح الـ API مكشوفة في group_vars؛ شفّرها بـ ansible-vault داخل المستودع ليقرأها الـ CI وقت التشغيل فقط.', en: 'ansible-vault encrypts sensitive variables at rest with AES256 so secrets travel safely inside Git alongside infrastructure playbooks.'},
        bulletPoints: [
          {ar: 'يمكنك تشفير متغير واحد فقط بـ encrypt_string مع إبقاء اسم المتغير مقروءاً في الـ Diff.', en: 'Use encrypt_string for single secret values so variable keys remain readable in PR diffs.'},
        ],
        annotatedCommand: {
          id: 'cmd-ans-vault',
          title: {ar: 'تشفير ملف أسرار وتشغيل Playbook باستخدامه', en: 'Encrypt Secrets File & Execute Playbook Securely'},
          context: {ar: 'يشفر secrets.yml ثم يمرر كلمة فك التشفير عند التشغيل.', en: 'Encrypts vars file and runs playbook using vault password file.'},
          expectedInsight: {ar: 'أمان تام للأسرار داخل Git مع قابلية الأتمتة الكاملة.', en: 'Full Git auditability with zero plaintext secrets exposed.'},
          lines: [
            {lineNumber: 1, rawLine: 'ansible-vault encrypt group_vars/prod/secrets.yml', role: 'setup', explanation: {ar: 'يشفر الملف بالكامل بتشفير AES256 قبل رفعه إلى Git.', en: 'Encrypts secrets YAML file with AES256 at rest.'}},
            {lineNumber: 2, rawLine: 'ansible-playbook -i inventory/prod.ini site.yml --vault-password-file ~/.vault_pass', role: 'core', explanation: {ar: 'يفك التشفير في الذاكرة وقت التشغيل فقط دون حفظ ملفات مكشوفة.', en: 'Decrypts vault variables strictly in memory during execution.'}},
          ],
        },
      },
      {
        id: 'art-ans1-3',
        title: {ar: 'المقال الثالث: استهداف الوسوم (--tags) وتحديث دفعات صغيرة', en: 'Article 3: Targeted Tag Execution & Rolling Batches'},
        tone: 'violet',
        icon: 'label',
        readingMin: 3,
        deepExplanation: {ar: 'في المشاريع الكبيرة يمكنك وسم مهام TLS أو المستخدمين لتشغيل جزء محدد فقط في 5 ثوانٍ دون انتظار كامل الـ Playbook.', en: 'Tagging tasks (tls, users, nginx) lets you run urgent security patches across the fleet in seconds.'},
        bulletPoints: [
          {ar: 'ادمج --tags مع --limit لأقصى سرعة وأقل مخاطرة.', en: 'Combine --tags with --limit for fast, tightly scoped changes.'},
        ],
        annotatedCommand: {
          id: 'cmd-ans-tags',
          title: {ar: 'تنفيذ مهام محددة بوسم فقط على خوادم مختارة', en: 'Run Scoped Tags on Targeted Host Group'},
          context: {ar: 'يحدث إعدادات TLS على خوادم الويب فقط.', en: 'Executes strictly TLS-tagged tasks on web hosts.'},
          expectedInsight: {ar: 'سرعة استجابة فائقة أثناء الطوارئ الأمنية.', en: 'Surgical, rapid fleet patching during security incidents.'},
          lines: [
            {lineNumber: 1, rawLine: 'ansible-playbook site.yml -i inventory/prod.ini --tags "tls" --limit web_servers', role: 'core', explanation: {ar: 'ينفذ المهام الموسومة بـ tls فقط على مجموعة web_servers.', en: 'Runs only tls-tagged tasks restricted to web_servers group.'}},
          ],
        },
      },
    ],
  },
  'terraform-speed-split': {
    mindMap: {
      rootTitle: {ar: 'تسريع Terraform وتقليص Blast Radius بتقسيم State', en: 'Terraform Speed & Blast-Radius Optimization (State Splitting)'},
      rootSubtitle: {ar: 'لماذا ينهار فريقك عندما يوضع الـ VPC و RDS و Kubernetes في State واحد ضخم؟', en: 'Why monolithic state files take 12 minutes to refresh and endanger prod'},
      branches: [
        {
          id: 'monolith-vs-layered',
          title: {ar: 'فخ الـ Monolithic State مقابل الطبقات المعزولة', en: 'Monolith State Bottleneck vs Layered Architecture'},
          tone: 'rose',
          icon: 'view_agenda',
          summary: {ar: 'تعديل متغير بسيط في تطبيق يضطر Terraform لفحص 800 مورد سحابي ويقفل البنية كلها 10 دقائق!', en: 'One giant state forces refreshing 800 cloud APIs per tiny edit and blocks the whole team under one lock.'},
          children: [
            {
              id: 'layer-split',
              label: {ar: 'التقسيم حسب معدل التغيير: 01-network -> 02-data -> 03-compute', en: 'Split by Blast Radius & Change Cadence'},
              detail: {ar: 'الشبكة نادراً ما تتغير؛ قواعد البيانات حساسة جداً؛ طبقة التطبيقات تتغير يومياً. فصلها يمنح أماناً وسرعة 6x!', en: 'Network rarely changes, DBs are high-risk, apps change daily—separate states isolate locks and blast radius.'},
              commandSnippet: 'data "terraform_remote_state" "network" { backend = "s3" ... }',
            },
          ],
        },
        {
          id: 'tf-parallelism',
          title: {ar: 'تسريع الاستعلامات والتبادل الآمن بين الطبقات', en: 'Parallelism Tuning & Clean Outputs'},
          tone: 'emerald',
          icon: 'bolt',
          summary: {ar: 'استخدام terraform_remote_state أو SSM Parameter Store يربط الطبقات بوضوح مع دعم التوازي -parallelism.', en: 'Passing VPC/Subnet IDs via outputs or SSM decouples stacks while raising -parallelism speeds large plans.'},
          children: [
            {
              id: 'state-mv-split',
              label: {ar: 'نقل الموارد بين الـ States بأمان بـ state mv / moved', en: 'Refactoring Without Destroying via state mv'},
              detail: {ar: 'عند تقسيم State ضخم لا تدمر الموارد! استخدم كتلة moved أو terraform state mv لنقل ملكيتها نظيفاً.', en: 'Never destroy production infra when splitting state; migrate ownership cleanly with state mv or moved blocks.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-tfs-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'أفضل معمارية لمشاريع Terraform الكبيرة: تقسيم الـ State و Blast Radius', en: 'Terraform Large-Scale Architecture & State Splitting (Arabic)'},
        analogyTitle: {ar: 'تشبيه قواطع الكهرباء المستقلة في المنزل', en: 'Individual Circuit Breakers vs One Master Switch'},
        analogyBody: {ar: 'لو وضعت الثلاجة (قاعدة البيانات) والإضاءة (الويب) والتكييف (الشبكة) على قاطع كهربائي واحد، فأي صيانة للمبة ستقطع الكهرباء وتقفل الثلاجة! تقسيم الـ State يعطي كل طبقة قاطعها المستقل.', en: 'Putting VPC, RDS, and ECS in one monolithic state is wiring your fridge and hallway light to one breaker—isolated states contain risk and keep locks fast.'},
        keyTakeaways: [
          {ar: 'افصل البيئات (dev / staging / prod) في ملفات State مستقلة تماماً، وليس فقط Workspaces إذا اختلفت الحسابات.', en: 'Separate prod vs staging into distinct remote states for ironclad isolation.'},
          {ar: 'تجنب -target في الروتين اليومي؛ اعتمد التقسيم الهيكلي للطبقات.', en: 'Avoid habitual -target flags; fix architecture by splitting states cleanly.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=terraform+state+splitting+blast+radius+best+practices',
      },
      {
        id: 'yt-tfs-en',
        channel: 'DevOps Directive / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'تسريع Terraform Plan و Terragrunt في البنى الضخمة', en: 'Scaling Terraform Teams: State Splitting & Parallel Execution'},
        analogyTitle: {ar: 'لماذا تصبح دقائق الخطة ثوانٍ بعد التقسيم؟', en: 'Turning 9-Minute Plans into 18-Second Plans'},
        analogyBody: {ar: 'أغلب وقت terraform plan يضيع في مكالمات API لتحديث حالة مئات الموارد غير المتصلة بالهدف؛ تقسيم الطبقات يحصر الـ Refresh في 15 مورداً فقط.', en: 'Plan time scales with API calls during state refresh; scoped layer states trim refresh calls by 90%.'},
        keyTakeaways: [
          {ar: 'استخدم -parallelism=30 عند التعامل مع عشرات سجلات DNS أو قواعد IAM المستقلة.', en: 'Bump -parallelism when creating large batches of independent resources.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=terraform+monolith+state+split+terragrunt',
      },
    ],
    studyArticles: [
      {
        id: 'art-tfs-1',
        title: {ar: 'المقال الأول: تصميم طبقات البنية حسب Blast Radius', en: 'Article 1: Layering State by Blast Radius & Cadence'},
        tone: 'emerald',
        icon: 'layers',
        readingMin: 4,
        deepExplanation: {ar: 'تنظيم مستودع Terraform في مجلدات مستقلة (01-vpc و 02-rds و 03-eks و 04-apps) يقلص عدد الموارد في كل Plan من 600 إلى 20 مورداً فقط ويزيد أمان التعديلات اليومية.', en: 'Organizing stacks into 01-vpc, 02-rds, 03-eks, and 04-apps keeps everyday app PRs completely isolated from core VPC and database locks.'},
        bulletPoints: [
          {ar: 'تطبيق 04-apps يقرأ مخرجات 01-vpc عبر data.terraform_remote_state أو SSM.', en: 'Upper layers consume lower-layer outputs cleanly via remote state or SSM.'},
        ],
        annotatedCommand: {
          id: 'cmd-tfs-fast',
          title: {ar: 'تخطيط سريع لطبقة الخدمات مع رفع التوازي', en: 'Fast Scoped Plan with Increased Parallelism'},
          context: {ar: 'ينفذ الخطة داخل مجلد طبقة الخدمات المعزول.', en: 'Runs fast isolated plan inside app-tier stack.'},
          expectedInsight: {ar: 'تنفيذ خلال ثوانٍ بدون تعطيل مهندسي الشبكات أو القواعد.', en: 'Completes in ~15 seconds without locking core infra.'},
          lines: [
            {lineNumber: 1, rawLine: 'terraform -chdir=stacks/prod/04-apps plan -parallelism=20', role: 'core', explanation: {ar: 'ينتقل لمجلد طبقة التطبيقات فقط ويفحص حتى 20 مورداً بالتوازي.', en: 'Scopes execution to 04-apps stack with 20 concurrent API workers.'}},
          ],
        },
      },
      {
        id: 'art-tfs-2',
        title: {ar: 'المقال الثاني: نقل الموارد لـ State جديد باستخدام state mv بدون حذف', en: 'Article 2: Splitting a Monolith State Safely via state mv'},
        tone: 'blue',
        icon: 'drive_file_move',
        readingMin: 4,
        deepExplanation: {ar: 'عند تفكيك State قديم كبير، لا تقم بتدمير الموارد. اسحب الحالة، استخدم state mv أو moved blocks، وتأكد من ظهور No changes في كلا الملفين.', en: 'When breaking up a legacy monolith state, transfer resource ownership via terraform state mv so live cloud infrastructure stays untouched.'},
        bulletPoints: [
          {ar: 'اعمل نسخة احتياطية من ملف State قبل أي عملية تعديل يدوية.', en: 'Always pull a backup snapshot of state JSON before running state mv.'},
        ],
        annotatedCommand: {
          id: 'cmd-tfs-mv',
          title: {ar: 'نسخ احتياطي وفحص الموارد قبل النقل', en: 'Pull State Backup & Inspect Target Resource'},
          context: {ar: 'يحفظ نسخة احتياطية قبل إعادة هيكلة ملف الـ State.', en: 'Creates local state backup before state refactoring.'},
          expectedInsight: {ar: 'تحول معماري آمن 100% بلا أي downtime.', en: 'Zero-risk state reorganization with zero resource downtime.'},
          lines: [
            {lineNumber: 1, rawLine: 'terraform state pull > backup-state.json', role: 'setup', explanation: {ar: 'يحفظ نسخة احتياطية كاملة من الـ State البعيد محلياً قبل أي تغيير.', en: 'Downloads full remote state snapshot as a pre-change backup.'}},
            {lineNumber: 2, rawLine: 'terraform state rm aws_s3_bucket.assets', role: 'danger', explanation: {ar: 'يفك ارتباط المورد من السجل القديم دون حذفه من AWS تمهيداً لاستيراده في الجديد.', en: 'Detaches resource from old state without deleting the actual S3 bucket.'}},
          ],
        },
      },
      {
        id: 'art-tfs-3',
        title: {ar: 'المقال الثالث: تسريع تحميل الـ Providers بـ Plugin Cache المشترك', en: 'Article 3: Eliminating Provider Re-Downloads via Plugin Cache'},
        tone: 'violet',
        icon: 'cached',
        readingMin: 3,
        deepExplanation: {ar: 'حزمة AWS Provider تتجاوز 400MB! تفعيل TF_PLUGIN_CACHE_DIR على الـ CI Runner يمنع terraform init من تحميلها في كل مجلد ومشروع.', en: 'The AWS provider binary exceeds 400MB; setting TF_PLUGIN_CACHE_DIR makes terraform init link cached binaries in under 1 second.'},
        bulletPoints: [
          {ar: 'يوفر جيجابايت من الترافيك ودقائق طويلة في مشاريع متعددة الطبقات.', en: 'Saves gigabytes of bandwidth across multi-stack Terraform pipelines.'},
        ],
        annotatedCommand: {
          id: 'cmd-tfs-cache',
          title: {ar: 'تفعيل كاش إضافات Terraform المحلي في الـ CI', en: 'Enable Shared Terraform Provider Plugin Cache'},
          context: {ar: 'يوجه init لحفظ وإعادة استخدام إضافات المزودين.', en: 'Configures TF_PLUGIN_CACHE_DIR before terraform init.'},
          expectedInsight: {ar: 'تهيئة فورية لعدة مجلدات بدون تحميل متكرر.', en: 'Sub-second terraform init across every stack directory.'},
          lines: [
            {lineNumber: 1, rawLine: 'export TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"', role: 'setup', explanation: {ar: 'يحدد مسار الكاش المشترك لكل مجلدات Terraform.', en: 'Points all Terraform stacks to one shared provider cache directory.'}},
            {lineNumber: 2, rawLine: 'terraform init -input=false', role: 'core', explanation: {ar: 'يربط الإضافات من الكاش محلياً بدلاً من تحميل 400MB مجدداً.', en: 'Symlinks cached providers instantly instead of downloading from registry.'}},
          ],
        },
      },
    ],
  },
  'terraform-finops-infracost': {
    mindMap: {
      rootTitle: {ar: 'بوابات FinOps في Terraform: Infracost و OPA', en: 'Terraform FinOps Gates: Infracost & OPA Policy-as-Code'},
      rootSubtitle: {ar: 'اكتشف أن التعديل سيرفع الفاتورة +$2,400/شهر قبل الضغط على Merge!', en: 'Catch +$2,400/mo cloud cost spikes right inside the Pull Request diff'},
      branches: [
        {
          id: 'infracost-pr',
          title: {ar: 'تقدير التكلفة في الـ Pull Request عبر Infracost', en: 'Automated PR Cost Diffs via Infracost'},
          tone: 'emerald',
          icon: 'attach_money',
          summary: {ar: 'يقرأ كود Terraform في الـ PR ويعلق تلقائياً بالزيادة أو التوفير الشهري المتوقع بالدولار.', en: 'Parses HCL or plan JSON and posts exact monthly USD cost deltas directly onto the PR.'},
          children: [
            {
              id: 'cost-surprise-stop',
              label: {ar: 'منع مفاجأة نهاية الشهر بـ NAT و RDS الضخمة', en: 'Stopping Cost Surprises Before Apply'},
              detail: {ar: 'مطور غيّر db.t4g.medium إلى db.r6g.4xlarge للتجربة؟ Infracost يفضح الزيادة +$1,800 فوراً قبل الدمج.', en: 'Accidental db.r6g.4xlarge bump? Infracost flags +$1,800/mo on the PR before anyone merges.'},
              commandSnippet: 'infracost breakdown --path .',
            },
          ],
        },
        {
          id: 'opa-guardrails',
          title: {ar: 'سياسات الحوكمة التلقائية (OPA / Conftest / Tagging)', en: 'Policy-as-Code Guardrails with OPA & Conftest'},
          tone: 'amber',
          icon: 'policy',
          summary: {ar: 'رفض آلي لأي مورد يفتقد وسوم CostCenter/Owner أو يفتح S3 للعامة أو يستخدم GP2 البطيئة.', en: 'Automatically fail CI if resources omit CostCenter tags, open public ports, or pick legacy GP2 disks.'},
          children: [
            {
              id: 'tag-enforcement',
              label: {ar: 'إلزام وسوم FinOps (Owner, Env, CostCenter)', en: 'Mandatory FinOps Allocation Tags'},
              detail: {ar: 'لا يمكن تتبع من يستهلك الميزانية بدون وسوم إجبارية مدمجة عبر default_tags ومفحوصة بـ OPA.', en: 'Enforce Owner/Env/CostCenter tags via default_tags and verify with OPA Rego rules.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-inf-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'تطبيق FinOps عملياً مع Terraform باستخدام Infracost و OPA', en: 'Terraform FinOps with Infracost & OPA Guardrails (Arabic)'},
        analogyTitle: {ar: 'تشبيه رؤية فاتورة الكاشير قبل الشراء وليس بعد الأكل بشهر', en: 'Seeing Price Tags Before Checkout Instead of 30 Days Later'},
        analogyBody: {ar: 'في السحابة التقليدية، تطلب الموارد اليوم وتفاجأ بفاتورة $5,000 بعد 30 يوماً عندما فات الأوان! Infracost يطبع السعر أمام كل سطر كود داخل Pull Request لتتفاوض على التكلفة مثلما تراجع الأمان والأداء.', en: 'Cloud billing lags by weeks. Infracost puts price tags directly onto Terraform PR diffs so engineers see cost impacts before clicking Merge.'},
        keyTakeaways: [
          {ar: 'ادمج infracost diff في GitHub Actions ليضع تعليق التكلفة على كل PR.', en: 'Wire infracost diff into PR workflows for zero-effort cost visibility.'},
          {ar: 'استخدم Conftest (OPA) لمنع نسيان وسوم التكلفة أو فتح منافذ 0.0.0.0/0.', en: 'Pair cost diffs with Conftest Rego policies blocking untagged or insecure resources.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=infracost+terraform+finops+opa+conftest',
      },
      {
        id: 'yt-inf-en',
        channel: 'DevOps Directive / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'Shift-Left FinOps: بوابات الأسعار والسياسات في خطوط الـ IaC', en: 'Shift-Left FinOps: Infracost + OPA Policy Gates in Terraform'},
        analogyTitle: {ar: 'تمكين المطورين من وعي التكلفة بدون بيروقراطية', en: 'Guardrails Over Gatekeepers'},
        analogyBody: {ar: 'بدلاً من أن تنتظر لجنة المالية أسبوعين للموافقة على كل طلب سيرفر، تضع سياسات OPA + Infracost سقفاً ذكياً يسمح بالتغييرات تحت $100 تلقائياً ويرسل الأكبر لمراجعة.', en: 'Automated policy gates empower developers to ship low-cost changes instantaneously while escalating expensive changes cleanly.'},
        keyTakeaways: [
          {ar: 'تصدير terraform show -json tfplan يغذي كلاً من Infracost و Conftest بنفس الملف.', en: 'Convert saved binary plans once via terraform show -json to feed both Infracost and OPA.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Infracost+Terraform+CI+CD+FinOps',
      },
    ],
    studyArticles: [
      {
        id: 'art-inf-1',
        title: {ar: 'المقال الأول: حساب فاتورة خطة Terraform قبل التنفيذ بـ Infracost', en: 'Article 1: Pricing Terraform Plans Before Apply with Infracost'},
        tone: 'emerald',
        icon: 'payments',
        readingMin: 4,
        deepExplanation: {ar: 'سواء من ملفات HCL مباشرة أو من مخرج JSON الخاص بخطة محفوظة، يحسب Infracost تكلفة الحوسبة والتخزين والـ LoadBalancers بدقة.', en: 'Infracost evaluates Terraform plan JSON against live cloud pricing catalogs to show exact monthly cost impacts.'},
        bulletPoints: [
          {ar: 'استخدم --compare-to لقياس الفارق الدقيق (+$ / -$) بين الكود القديم والجديد.', en: 'Use infracost diff to highlight net monthly savings or increases.'},
        ],
        annotatedCommand: {
          id: 'cmd-infracost',
          title: {ar: 'توليد تقرير تكلفة Terraform التفصيلي', en: 'Generate Terraform Monthly Cost Breakdown'},
          context: {ar: 'يفحص مجلد المشروع ويعرض جدول الأسعار المتوقع شهرياً.', en: 'Computes resource-by-resource monthly cost estimation.'},
          expectedInsight: {ar: 'كشف أغلى موارد الشبكة أو القواعد قبل الإنفاق.', en: 'Surfaces highest-cost resources right at design time.'},
          lines: [
            {lineNumber: 1, rawLine: 'terraform show -json prod.tfplan > tfplan.json', role: 'setup', explanation: {ar: 'يحول الخطة الثنائية إلى JSON مقروء لأدوات التحليل والسياسات.', en: 'Exports saved binary plan to machine-readable JSON.'}},
            {lineNumber: 2, rawLine: 'infracost breakdown --path tfplan.json', role: 'verify', explanation: {ar: 'يظهر التكلفة الشهرية لكل مورد وإجمالي الفاتورة المتوقعة.', en: 'Prints itemized monthly USD forecast across all planned resources.'}},
          ],
        },
      },
      {
        id: 'art-inf-2',
        title: {ar: 'المقال الثاني: فحص سياسات التكلفة والأمان بـ Conftest (OPA)', en: 'Article 2: Enforcing FinOps & Security Policies with OPA Conftest'},
        tone: 'amber',
        icon: 'gavel',
        readingMin: 4,
        deepExplanation: {ar: 'قواعد Rego البسيطة تمنع تلقائياً إنشاء أقراص GP2 أو نسيان وسوم Env/Owner أو تجاوز الميزانية في بيئات الاختبار.', en: 'OPA Rego rules enforce mandatory tags, block legacy expensive GP2 volumes, and restrict oversized staging instances.'},
        bulletPoints: [
          {ar: 'قواعد Rego تُكتب وتُختبر ككود برمجي مستقل داخل نفس المستودع.', en: 'Policies live in Git alongside Terraform modules with unit tests.'},
        ],
        annotatedCommand: {
          id: 'cmd-opa-test',
          title: {ar: 'تطبيق بوابة سياسات OPA على خطة Terraform', en: 'Validate Plan JSON Against OPA Rego Policies'},
          context: {ar: 'يتحقق من التزام الموارد بالوسوم وسياسات التوفير.', en: 'Runs Conftest Rego checks against tfplan.json.'},
          expectedInsight: {ar: 'إيقاف خط CI فوراً عند مخالفة قواعد FinOps أو الأمان.', en: 'Blocks non-compliant plans cleanly before terraform apply.'},
          lines: [
            {lineNumber: 1, rawLine: 'conftest test tfplan.json --policy policy/finops/', role: 'core', explanation: {ar: 'يفحص الخطة أمام ملفات .rego ويرجع كود خطأ إذا وجدت مخالفة.', en: 'Evaluates all Rego deny rules against planned infrastructure.'}},
          ],
        },
      },
      {
        id: 'art-inf-3',
        title: {ar: 'المقال الثالث: وسوم التكلفة التلقائية عبر default_tags', en: 'Article 3: Zero-Effort Cost Attribution Using default_tags'},
        tone: 'blue',
        icon: 'sell',
        readingMin: 3,
        deepExplanation: {ar: 'تعريف default_tags داخل كتلة provider يضمن وسم مئات الموارد تلقائياً دون تكرار كود tags في كل ملف، مما يتيح تقارير دقيقة لتكلفة كل فريق.', en: 'Configuring provider-level default_tags automatically propagates Environment, Team, and CostCenter tags to every supported resource.'},
        bulletPoints: [
          {ar: 'يسهل عزل تكاليف بيئة Staging وحذف الموارد التجريبية نهاية كل شهر.', en: 'Makes team-by-team cost dashboards and cleanup scripts effortless.'},
        ],
        annotatedCommand: {
          id: 'cmd-tf-tags',
          title: {ar: 'فحص الموارد التي تفتقد وسوماً عبر AWS CLI', en: 'Audit Untagged AWS Resources for Cost Visibility'},
          context: {ar: 'يكتشف الموارد القديمة غير المربوطة بفريق معين.', en: 'Finds untagged resources escaping cost allocation reports.'},
          expectedInsight: {ar: 'تغطية 100% من الفاتورة السحابية بتقارير الأقسام.', en: 'Closes blind spots in cloud cost attribution dashboards.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws resourcegroupstaggingapi get-resources --query "ResourceTagMappingList[?!Tags[?Key==\'CostCenter\']].ResourceARN"', role: 'verify', explanation: {ar: 'يسرد عناوين الموارد التي لا تملك وسم CostCenter لتصحيحها.', en: 'Lists ARNs missing the mandatory CostCenter allocation tag.'}},
          ],
        },
      },
    ],
  },
  'ansible-speed-optimization': {
    mindMap: {
      rootTitle: {ar: 'تسريع Ansible 5x: Pipelining و Forks و Fact Caching', en: 'Ansible Execution Speed: SSH Pipelining, Forks & Fact Caching'},
      rootSubtitle: {ar: 'تقليص زمن تهيئة 50 خادماً من 18 دقيقة إلى أقل من 3 دقائق', en: 'Cutting 50-server fleet runs from 18 minutes down to ~3 minutes'},
      branches: [
        {
          id: 'ssh-pipelining',
          title: {ar: 'تفعيل SSH Pipelining و ControlPersist', en: 'SSH Pipelining & Socket Multiplexing'},
          tone: 'emerald',
          icon: 'bolt',
          summary: {ar: 'افتراضياً ينشئ Ansible عدة اتصالات SFTP/SSH لكل مهمة! Pipelining يرسل البرامج عبر قناة SSH واحدة مفتوحة.', en: 'Default Ansible opens multiple SSH/SFTP hops per task; pipelining streams Python directly over persistent SSH sockets.'},
          children: [
            {
              id: 'requiretty-note',
              label: {ar: 'توافق Pipelining مع sudo بدون requiretty', en: 'Sudoers Compatibility Check'},
              detail: {ar: 'تأكد من عدم تفعيل requiretty في /etc/sudoers على الأنظمة القديمة (الأنظمة الحديثة تعطلها افتراضياً).', en: 'Modern Ubuntu/RHEL disable requiretty by default, making SSH pipelining drop-in safe.'},
            },
          ],
        },
        {
          id: 'forks-strategy',
          title: {ar: 'مضاعفة التوازي (forks=30) والاستراتيجية الحرة (free)', en: 'Increasing Forks & Fact Caching'},
          tone: 'blue',
          icon: 'speed',
          summary: {ar: 'العدد الافتراضي forks=5 يعني تهيئة 5 سيرفرات فقط في المرة! رفعه إلى 25-50 مع jsonfile fact cache يضاعف السرعة فوراً.', en: 'Default forks=5 leaves 45 servers idle! Raising forks=30 + caching facts skips repeated setup slowdowns.'},
          children: [
            {
              id: 'gather-facts-smart',
              label: {ar: 'جمع الحقائق الذكي (gathering = smart)', en: 'Smart Fact Gathering + JSON Cache'},
              detail: {ar: 'مرحلة Gathering Facts تأخذ وقتاً على كل مضيف؛ تخزينها لساعتين يتخطى إعادة فحص الهاردوير كل مرة.', en: 'Caching gathered facts in JSON/Redis for 2 hours skips expensive per-host inventory sweeps.'},
              commandSnippet: 'ANSIBLE_PIPELINING=True ansible-playbook -f 30 site.yml',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-ansfast-ar',
        channel: 'Free4arab / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'ليه Ansible بطيء عندك؟ وكيف تسرعه 5 أضعاف في ansible.cfg', en: 'Why Ansible Is Slow & 5x Optimization Secrets (Arabic)'},
        analogyTitle: {ar: 'تشبيه إرسال المراسيل 5 بـ 5 مقابل فتح خط هاتفي مباشر لـ 30 مهندساً معاً', en: 'Mailing One File Per Envelope vs Keeping 30 Phone Lines Open'},
        analogyBody: {ar: 'الوضع الافتراضي في Ansible مثل موظف يطرق الباب، يترك ملفاً، يغلق الباب، ثم يطرق مجدداً لتنفيذه على 5 أجهزة فقط في المرة! تفعيل Pipelining يبقي الخط مفتوحاً و forks=30 يتحدث مع 30 سيرفراً في آنٍ واحد.', en: 'Default Ansible knocks, drops a Python script via SFTP, hangs up, and connects again across only 5 hosts at a time. Pipelining + ControlPersist + forks=30 turns 18-minute runs into 3 minutes.'},
        keyTakeaways: [
          {ar: 'فعّل profile_tasks في callbacks لمعرفة أي مهمة بالثانية تبطئ الـ Playbook.', en: 'Enable callbacks_enabled = ansible.posix.profile_tasks to time every single task.'},
          {ar: 'اختبر mitogen إذا كان لديك مئات الخوادم لتسريع إضافي عبر RPC مستمر.', en: 'Consider Mitogen strategy for 200+ host fleets needing extreme speed.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=ansible+performance+pipelining+forks+fact+caching',
      },
      {
        id: 'yt-ansfast-en',
        channel: 'KodeKloud / DevOps Directive',
        channelLang: 'EN',
        seriesTitle: {ar: 'قياس أزمنة مهام Ansible وضبط Strategy Free و Async', en: 'Ansible Profiling, Async Tasks & SSH Tuning'},
        analogyTitle: {ar: 'تجنب الانتظار على السيرفر البطيء باستراتيجية free', en: 'Don’t Wait for the Slowest Server in Every Task'},
        analogyBody: {ar: 'في استراتيجية linear الافتراضية، إذا تأخر السيرفر #40 في apt update ينتظر الـ 39 سيرفراً الأسرع بلا عمل! مع strategy: free يكمل كل سيرفر قائمة مهامه بأقصى سرعته.', en: 'In linear strategy, 39 fast hosts sit idle waiting for 1 slow host at every step; strategy: free lets fast hosts finish immediately.'},
        keyTakeaways: [
          {ar: 'استخدم gather_facts: false في مهام الطوارئ التي لا تحتاج بيانات نظام التشغيل.', en: 'Set gather_facts: false on fast operational playbooks that only restart or patch services.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=ansible+speed+optimization+pipelining+profile_tasks',
      },
    ],
    studyArticles: [
      {
        id: 'art-ansf-1',
        title: {ar: 'المقال الأول: قياس زمن كل مهمة بـ profile_tasks قبل التحسين', en: 'Article 1: Profiling Exact Task Bottlenecks with profile_tasks'},
        tone: 'blue',
        icon: 'timer',
        readingMin: 4,
        deepExplanation: {ar: 'تفعيل مكون profile_tasks يطبع في نهاية التشغيل ترتيباً تنازلياً لأبطأ المهام مع الزمن المستغرق لكل مهمة بالثواني.', en: 'Enabling profile_tasks prints a sorted timing summary at the end of every run, exposing slow loops and uncached downloads.'},
        bulletPoints: [
          {ar: 'أحياناً تكتشف أن حلقة loop صغيرة تنادي apt 15 مرة بدلاً من تمرير قائمة واحدة!', en: 'Often one task loops apt 15 times sequentially instead of passing a single package list!'},
        ],
        annotatedCommand: {
          id: 'cmd-ans-prof',
          title: {ar: 'تشغيل Playbook مع قياس الأداء ورفع التوازي', en: 'Run Playbook with Pipelining, 30 Forks & Task Profiling'},
          context: {ar: 'يفعّل Pipelining وقياس زمن المهام في تشغيل واحد.', en: 'Enables pipelining, 30 forks, and profile_tasks callback.'},
          expectedInsight: {ar: 'تقليص زمن التنفيذ وكشف أبطأ 5 مهام بدقة.', en: 'Immediate speedup plus ranked task duration report.'},
          lines: [
            {lineNumber: 1, rawLine: 'ANSIBLE_CALLBACKS_ENABLED=ansible.posix.profile_tasks ANSIBLE_PIPELINING=True \\', role: 'setup', explanation: {ar: 'يفعّل مقياس زمن المهام وإرسال الأوامر عبر قناة SSH واحدة.', en: 'Enables task timer profiling and SSH pipelining via env vars.'}},
            {lineNumber: 2, rawLine: '  ansible-playbook -i inventory/prod.ini -f 30 site.yml', role: 'core', explanation: {ar: 'يرفع التوازي إلى 30 سيرفراً في اللحظة بدلاً من 5 افتراضياً.', en: 'Scales parallel host execution from 5 to 30 concurrent forks.'}},
          ],
        },
      },
      {
        id: 'art-ansf-2',
        title: {ar: 'المقال الثاني: تفعيل Fact Caching لتجنب إعادة فحص الهاردوير', en: 'Article 2: Skipping Redundant Setup Overhead with Fact Caching'},
        tone: 'emerald',
        icon: 'cached',
        readingMin: 3,
        deepExplanation: {ar: 'ضبط gathering = smart مع jsonfile cache يحفظ تفاصيل المعالج والشبكة لكل خادم لمدة ساعتين، فيبدأ التنفيذ فوراً عند إعادة التشغيل.', en: 'Configuring smart gathering with JSON fact caching preserves host hardware facts for 2 hours, bypassing slow setup modules.'},
        bulletPoints: [
          {ar: 'استخدم --flush-cache يدوياً عند إضافة قرص جديد أو تغيير IP السيرفر.', en: 'Pass --flush-cache if you just resized a disk or modified network interfaces.'},
        ],
        annotatedCommand: {
          id: 'cmd-ans-cache',
          title: {ar: 'التحقق من ملف إعدادات ansible.cfg النشط', en: 'Verify Active Ansible Config & Fact Cache Settings'},
          context: {ar: 'يطبع الفارق عن الإعدادات الافتراضية لتأكيد تفعيل التسريع.', en: 'Dumps only non-default active settings from ansible.cfg.'},
          expectedInsight: {ar: 'التأكد من قراءة CI Runner لملف السرعة الصحيح.', en: 'Confirms CI runner picked up pipelining, forks, and fact caching.'},
          lines: [
            {lineNumber: 1, rawLine: 'ansible-config dump --only-changed', role: 'verify', explanation: {ar: 'يعرض القيم المخصصة المفعلة حالياً مثل forks و pipelining و fact_caching.', en: 'Prints customized config overrides currently in effect.'}},
          ],
        },
      },
      {
        id: 'art-ansf-3',
        title: {ar: 'المقال الثالث: تمرير قائمة الحزم دفعة واحدة بدلاً من التكرار', en: 'Article 3: Batching Package Installs for 10x Faster Provisioning'},
        tone: 'violet',
        icon: 'playlist_add_check',
        readingMin: 3,
        deepExplanation: {ar: 'تمرير قائمة {{ [...] }} مباشرة إلى وحدة apt أو dnf ينفذ معاملة تثبيت واحدة بدلاً من فتح lock وقراءة قاعدة بيانات الحزم عشرات المرات.', en: 'Passing a list directly to apt/dnf name: runs one consolidated transaction rather than spawning 15 separate package manager runs.'},
        bulletPoints: [
          {ar: 'يعمل في apt و dnf و yum تلقائياً دون كتابة loop.', en: 'Supported natively by Ansible apt, dnf, and yum modules.'},
        ],
        annotatedCommand: {
          id: 'cmd-ans-ping',
          title: {ar: 'اختبار سرعة الاتصال المتوازي بكل الخوادم', en: 'Benchmark Parallel SSH Connectivity Across 30 Forks'},
          context: {ar: 'يتحقق من استجابة كل الأسطول وتطبيق ControlPersist.', en: 'Pings full inventory in parallel using persistent SSH.'},
          expectedInsight: {ar: 'قياس استقرار وزمن استجابة مفاتيح SSH عبر الأسطول.', en: 'Confirms sub-second multiplexed SSH responsiveness.'},
          lines: [
            {lineNumber: 1, rawLine: 'time ansible all -i inventory/prod.ini -f 30 -m ping', role: 'verify', explanation: {ar: 'يقيس الزمن الكلي للتحقق من جميع السيرفرات بالتوازي.', en: 'Measures total wall time to verify SSH + Python across 30+ hosts.'}},
          ],
        },
      },
    ],
  },
};

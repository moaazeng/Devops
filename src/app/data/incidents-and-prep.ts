import {CheatsheetGroup, IncidentScenario, InterviewTopic} from '../models/devops.model';

export const INCIDENT_SCENARIOS: IncidentScenario[] = [
  {
    id: 'inc-oom-crashloop',
    severity: 'SEV-1',
    title: {
      ar: 'انهيار خدمة المدفوعات: CrashLoopBackOff (Exit 137)',
      en: 'Checkout API Down: CrashLoopBackOff (Exit 137)',
    },
    service: 'checkout-api · prod-eks',
    durationHint: '4 min drill',
    symptomAlert: {
      ar: 'PagerDuty SEV-1: معدل أخطاء 503 تجاوز 40% على checkout-api، والـ Pods تعيد التشغيل كل 30 ثانية.',
      en: 'PagerDuty SEV-1: 503 error rate >40% on checkout-api. Pods restarting every 30s in production.',
    },
    initialLogs: `[ALERT] kube_pod_container_status_waiting_reason{reason="CrashLoopBackOff"} == 1
[10:14:02] checkout-api-6b9f-x1p2: Node heapUsed=248MB / memory limit=256Mi
[10:14:05] kernel: Memory cgroup out of memory: Killed process 1 (node)
[10:14:05] kubelet: Container api exited with code 137 (OOMKilled)`,
    nodes: [
      {
        id: 'ingress',
        label: {ar: 'Ingress Load Balancer', en: 'Ingress Gateway'},
        sublabel: '503 Service Unavailable',
        icon: 'public',
        x: 110,
        y: 180,
        role: {ar: 'يوجه طلبات الدفع للخدمة.', en: 'Routes checkout HTTPS requests.'},
        commonFailure: {ar: '503 عند عدم بقاء أي Pod جاهز.', en: '503 when zero pods stay Ready.'},
      },
      {
        id: 'pod-a',
        label: {ar: 'Pod checkout-api #1', en: 'checkout-api Pod #1'},
        sublabel: 'Limit: 256Mi',
        icon: 'view_in_ar',
        x: 400,
        y: 100,
        role: {ar: 'يعالج طلبات الدفع.', en: 'Processes payment payloads.'},
        commonFailure: {ar: 'OOMKilled عند 256Mi.', en: 'OOMKilled at 256Mi limit.'},
      },
      {
        id: 'pod-b',
        label: {ar: 'Pod checkout-api #2', en: 'checkout-api Pod #2'},
        sublabel: 'Limit: 256Mi',
        icon: 'view_in_ar',
        x: 400,
        y: 265,
        role: {ar: 'نسخة ثانية للدفع.', en: 'Secondary payment worker.'},
        commonFailure: {ar: 'OOMKilled عند 256Mi.', en: 'OOMKilled at 256Mi.'},
      },
      {
        id: 'redis',
        label: {ar: 'ذاكرة الكاش Redis', en: 'Redis Session Store'},
        sublabel: 'Healthy · 4ms',
        icon: 'storage',
        x: 690,
        y: 180,
        role: {ar: 'تخزن جلسات السلة.', en: 'Stores active cart sessions.'},
        commonFailure: {ar: 'تأخر الاستجابة.', en: 'Connection timeout.'},
      },
    ],
    edges: [
      {id: 'e-i-a', from: 'ingress', to: 'pod-a', label: 'HTTPS'},
      {id: 'e-i-b', from: 'ingress', to: 'pod-b', label: 'HTTPS'},
      {id: 'e-a-r', from: 'pod-a', to: 'redis', label: 'TCP :6379'},
      {id: 'e-b-r', from: 'pod-b', to: 'redis', label: 'TCP :6379'},
    ],
    brokenState: {
      nodeStatuses: {ingress: 'warning', 'pod-a': 'error', 'pod-b': 'error', redis: 'healthy'},
      activeEdgeIds: ['e-i-a', 'e-i-b'],
      metrics: [
        {label: {ar: 'نسبة 503', en: '503 Rate'}, value: '42.8%', tone: 'critical'},
        {label: {ar: 'سبب الخروج', en: 'Last Termination'}, value: 'OOMKilled (137)', tone: 'critical'},
      ],
    },
    healthyState: {
      nodeStatuses: {ingress: 'healthy', 'pod-a': 'healthy', 'pod-b': 'healthy', redis: 'healthy'},
      activeEdgeIds: ['e-i-a', 'e-i-b', 'e-a-r', 'e-b-r'],
      metrics: [
        {label: {ar: 'نسبة 503', en: '503 Rate'}, value: '0.00%', tone: 'nominal'},
        {label: {ar: 'حد الذاكرة الجديد', en: 'Memory Limit'}, value: '768Mi (Safe)', tone: 'nominal'},
      ],
    },
    virtualFiles: {
      'deployment.yaml': `resources:\n  requests:\n    memory: "128Mi"\n  limits:\n    memory: "256Mi"\nenv:\n  - name: NODE_OPTIONS\n    value: "--max-old-space-size=192"`,
    },
    diagnosticCommands: [
      {
        match: ['kubectl get pods -n production', 'kubectl get pods', 'k get pods'],
        output: `NAME                          READY   STATUS             RESTARTS      AGE\ncheckout-api-6b9f-x1p2        0/1     CrashLoopBackOff   6 (18s ago)   5m\ncheckout-api-6b9f-m4k9        0/1     OOMKilled          5 (41s ago)   5m`,
      },
      {
        match: ['kubectl describe pod checkout-api-6b9f-x1p2', 'kubectl describe pod'],
        output: `Last State:     Terminated\n  Reason:       OOMKilled\n  Exit Code:    137\nLimits:\n  memory:       256Mi\nEvents:\n  Warning  BackOff  12s (x6 over 4m)  kubelet  Back-off restarting failed container`,
      },
      {
        match: ['kubectl logs checkout-api-6b9f-x1p2 --previous', 'kubectl logs'],
        output: `[INFO] Processing batch PDF invoice export (140 items)...\n[WARN] V8 heap approaching limit: 242MB\n<killed>`,
      },
    ],
    rootCauseOptions: [
      {
        id: 'rc-redis',
        text: {ar: 'انقطاع شبكة Redis ومنع الاتصال بالـ Cluster', en: 'Redis network outage blocking connections'},
        isCorrect: false,
        feedback: {
          ar: 'غير دقيق — حالة Redis سليمة بالكامل وسبب الخروج الصريح في describe هو OOMKilled.',
          en: 'Incorrect — Redis is healthy; kubectl describe explicitly reports Exit 137 (OOMKilled).',
        },
      },
      {
        id: 'rc-oom',
        text: {ar: 'حد الذاكرة 256Mi أقل من حاجة التطبيق أثناء ذروة الفواتير مما يطلق OOMKilled', en: 'Container memory limit (256Mi) is too low for peak invoice payloads, causing kernel OOMKilled'},
        isCorrect: true,
        feedback: {
          ar: 'تشخيص ممتاز! كود الخروج 137 + Last State: OOMKilled يثبتان أن الـ Cgroup قتل الحاوية لتجاوزها 256Mi.',
          en: 'Spot on! Exit code 137 and Last State: OOMKilled confirm cgroup memory ceiling exhaustion.',
        },
      },
    ],
    remediationOptions: [
      {
        id: 'rem-probe',
        commandOrPatch: 'kubectl delete pod --all -n production',
        label: {ar: 'حذف جميع الـ Pods لإعادة إنشائها بنفس الإعدادات', en: 'Delete all Pods to force recreate with current spec'},
        isCorrect: false,
        feedback: {
          ar: 'إعادة الإنشاء بنفس limit=256Mi سيعيد نفس الانهيار خلال ثوانٍ!',
          en: 'Recreating pods with the exact same 256Mi limit will just crash them again.',
        },
      },
      {
        id: 'rem-limit',
        commandOrPatch: 'kubectl set resources deployment/checkout-api --limits=memory=768Mi --requests=memory=384Mi',
        label: {ar: 'رفع memory requests/limits إلى 384Mi / 768Mi وضبط heap', en: 'Raise memory requests/limits to 384Mi/768Mi & update GitOps manifest'},
        isCorrect: true,
        feedback: {
          ar: 'تم تطبيق الإصلاح! الـ Pods استقرت على 310MB بدون أي OOMKills وعاد الترافيك 100%.',
          en: 'Fix applied! Pods stabilized around 310MB RAM with zero OOMKills and full service recovery.',
        },
      },
    ],
    postmortemTakeaway: {
      ar: 'أضف تنبيهاً استباقياً عند وصول استهلاك ذاكرة الـ Container إلى 80% من Limit، واضبط --max-old-space-size أقل من الـ Limit بـ 20%، وثبّت التغيير في مستودع GitOps.',
      en: 'Add proactive alerts at 80% container memory saturation, cap language heap below cgroup limit, and persist the resource bump in GitOps.',
    },
  },
  {
    id: 'inc-nginx-502',
    severity: 'SEV-1',
    title: {
      ar: 'خطأ 502 Bad Gateway فور إطلاق نسخة جديدة',
      en: '502 Bad Gateway Immediately After Deployment',
    },
    service: 'auth-gateway · docker/nginx',
    durationHint: '3 min drill',
    symptomAlert: {
      ar: 'كل طلبات تسجيل الدخول تعود بـ HTTP 502 Bad Gateway من Nginx بعد تحديث حاوية auth-service.',
      en: '100% of login requests return HTTP 502 Bad Gateway from Nginx right after deploying auth-service v2.1.',
    },
    initialLogs: `[nginx error] connect() failed (111: Connection refused) while connecting to upstream, upstream: "http://10.244.3.18:8080/login"
[auth-service] Server listening on http://127.0.0.1:8080`,
    nodes: [
      {
        id: 'nginx',
        label: {ar: 'Nginx / Service', en: 'Nginx / K8s Service'},
        sublabel: '→ 10.244.3.18:8080',
        icon: 'hub',
        x: 130,
        y: 180,
        role: {ar: 'يرسل الطلب عبر واجهة الشبكة eth0 الخاصة بالحاوية.', en: 'Forwards requests to container eth0 IP.'},
        commonFailure: {ar: '502 Connection refused.', en: '502 Connection refused.'},
      },
      {
        id: 'container',
        label: {ar: 'حاوية auth-service', en: 'auth-service Container'},
        sublabel: 'Bound 127.0.0.1:8080 (!)',
        icon: 'deployed_code',
        x: 560,
        y: 180,
        role: {ar: 'تستقبل مصادقة المستخدمين.', en: 'Handles user authentication.'},
        commonFailure: {ar: 'الربط على 127.0.0.1 يمنع أي اتصال خارجي عبر eth0!', en: 'Binding 127.0.0.1 blocks external eth0 traffic!'},
      },
    ],
    edges: [{id: 'e-n-c', from: 'nginx', to: 'container', label: 'TCP :8080'}],
    brokenState: {
      nodeStatuses: {nginx: 'warning', container: 'error'},
      activeEdgeIds: ['e-n-c'],
      metrics: [
        {label: {ar: 'حالة HTTP', en: 'HTTP Status'}, value: '502 Bad Gateway', tone: 'critical'},
        {label: {ar: 'مقبس التطبيق', en: 'Bind Address'}, value: '127.0.0.1:8080', tone: 'critical'},
      ],
    },
    healthyState: {
      nodeStatuses: {nginx: 'healthy', container: 'healthy'},
      activeEdgeIds: ['e-n-c'],
      metrics: [
        {label: {ar: 'حالة HTTP', en: 'HTTP Status'}, value: '200 OK', tone: 'nominal'},
        {label: {ar: 'مقبس التطبيق', en: 'Bind Address'}, value: '0.0.0.0:8080', tone: 'nominal'},
      ],
    },
    virtualFiles: {
      'server.ts': `const HOST = process.env.HOST || '127.0.0.1';\napp.listen(8080, HOST);`,
    },
    diagnosticCommands: [
      {
        match: ['ss -tulpn', 'netstat -tulpn'],
        output: `tcp  LISTEN  0  511  127.0.0.1:8080  0.0.0.0:*  users:(("node",pid=1,fd=18))`,
      },
      {
        match: ['kubectl logs deploy/auth-service', 'docker logs auth-service'],
        output: `[auth-service] Booting v2.1.0\n[auth-service] Server listening on http://127.0.0.1:8080`,
      },
    ],
    rootCauseOptions: [
      {
        id: 'rc-127',
        text: {ar: 'التطبيق مربوط على 127.0.0.1 (Loopback) بدل 0.0.0.0، فيرفض الاتصالات القادمة من خارج الحاوية', en: 'App bound to 127.0.0.1 (loopback) instead of 0.0.0.0, refusing external container eth0 connections'},
        isCorrect: true,
        feedback: {
          ar: 'دقيق جداً! هذا من أشهر أخطاء الحاويات في اليوم الأول: 127.0.0.1 داخل الحاوية يعزلها عن Nginx والـ Load Balancer.',
          en: 'Exact root cause! Inside a container, 127.0.0.1 only accepts traffic from inside that same container.',
        },
      },
      {
        id: 'rc-tls',
        text: {ar: 'انتهاء شهادة SSL في متصفح العميل', en: 'Expired client SSL certificate'},
        isCorrect: false,
        feedback: {
          ar: 'السجل يظهر "Connection refused" من Nginx إلى Upstream 10.244.3.18:8080، وليس خطأ شهادة.',
          en: 'Nginx explicitly logged TCP Connection refused to upstream IP 10.244.3.18:8080.',
        },
      },
    ],
    remediationOptions: [
      {
        id: 'rem-0000',
        commandOrPatch: 'HOST=0.0.0.0 (env var / server listen config)',
        label: {ar: 'تعديل الاستماع إلى 0.0.0.0:8080 وإعادة النشر', en: 'Configure app to bind 0.0.0.0:8080 and rollout'},
        isCorrect: true,
        feedback: {
          ar: 'تم التحديث إلى 0.0.0.0:8080! استقبل الـ Upstream الاتصالات بنجاح وعادت الاستجابة 200 OK.',
          en: 'Updated bind address to 0.0.0.0:8080—Nginx upstream healthchecks turned green immediately.',
        },
      },
      {
        id: 'rem-restart-nx',
        commandOrPatch: 'systemctl restart nginx',
        label: {ar: 'إعادة تشغيل Nginx فقط', en: 'Restart Nginx service only'},
        isCorrect: false,
        feedback: {
          ar: 'إعادة تشغيل Nginx لن تجعل التطبيق يستمع على واجهة eth0.',
          en: 'Restarting Nginx cannot fix an upstream refusing TCP connections on eth0.',
        },
      },
    ],
    postmortemTakeaway: {
      ar: 'احرص دائماً أن تستمع الخدمات داخل الحاويات على 0.0.0.0 وفعّل Readiness Probe في CI/Staging قبل الترقية للإنتاج.',
      en: 'Always bind containerized services to 0.0.0.0 and gate deployments behind an HTTP Readiness Probe.',
    },
  },
  {
    id: 'inc-tf-lock',
    severity: 'SEV-2',
    title: {
      ar: 'توقف خطوط البنية التحتية: قفل Terraform State عالق',
      en: 'Infra Pipeline Blocked: Stuck Terraform State Lock',
    },
    service: 'infra-network · Terraform',
    durationHint: '3 min drill',
    symptomAlert: {
      ar: 'كل عمليات terraform plan/apply في CI تفشل برسالة Error acquiring the state lock بعد إلغاء Job يدوياً.',
      en: 'All CI terraform plan/apply runs fail with "Error acquiring the state lock" after a runner was killed mid-apply.',
    },
    initialLogs: `Error: Error acquiring the state lock
Lock Info:
  ID:        7c9e6679-7425-40de-944b-e07fc1f90ae7
  Path:      acme-tf-state-prod/network/terraform.tfstate
  Operation: OperationTypeApply
  Who:       ci-runner@github-actions
  Created:   2026-12-08 08:12:04 UTC`,
    nodes: [
      {
        id: 'ci',
        label: {ar: 'خط CI الجديد', en: 'New CI Infra Run'},
        sublabel: 'Waiting on Lock',
        icon: 'play_circle',
        x: 130,
        y: 180,
        role: {ar: 'يحاول تشغيل terraform plan.', en: 'Attempts terraform plan.'},
        commonFailure: {ar: 'معلق بسبب قفل يتيم.', en: 'Blocked by orphan lock.'},
      },
      {
        id: 'lock',
        label: {ar: 'قفل S3 / DynamoDB', en: 'Remote State Lock'},
        sublabel: 'ID: 7c9e6679...',
        icon: 'lock',
        x: 420,
        y: 180,
        role: {ar: 'يمنع تداخل عمليتي apply.', en: 'Prevents concurrent state writes.'},
        commonFailure: {ar: 'يبقى عالقاً لو قُتل الـ Runner بـ SIGKILL.', en: 'Stays orphaned if runner is killed abruptly.'},
      },
      {
        id: 'state',
        label: {ar: 'ملف State الرئيسي', en: 'Prod State File'},
        sublabel: 'Protected',
        icon: 'storage',
        x: 700,
        y: 180,
        role: {ar: 'يحفظ خريطة الموارد.', en: 'Tracks cloud resources.'},
        commonFailure: {ar: 'تلف الملف لو حُرر القفل أثناء apply حي.', en: 'Corrupted if unlocked while apply is actually running.'},
      },
    ],
    edges: [
      {id: 'e-ci-lk', from: 'ci', to: 'lock', label: 'Acquire Lock'},
      {id: 'e-lk-st', from: 'lock', to: 'state', label: 'Read / Write'},
    ],
    brokenState: {
      nodeStatuses: {ci: 'error', lock: 'warning', state: 'healthy'},
      activeEdgeIds: ['e-ci-lk'],
      metrics: [
        {label: {ar: 'حالة القفل', en: 'Lock State'}, value: 'STUCK (Orphan)', tone: 'critical'},
        {label: {ar: 'حالة CI', en: 'Pipeline'}, value: 'BLOCKED', tone: 'critical'},
      ],
    },
    healthyState: {
      nodeStatuses: {ci: 'healthy', lock: 'healthy', state: 'healthy'},
      activeEdgeIds: ['e-ci-lk', 'e-lk-st'],
      metrics: [
        {label: {ar: 'حالة القفل', en: 'Lock State'}, value: 'UNLOCKED → SYNCED', tone: 'nominal'},
        {label: {ar: 'حالة CI', en: 'Pipeline'}, value: 'PASSING', tone: 'nominal'},
      ],
    },
    virtualFiles: {},
    diagnosticCommands: [
      {
        match: ['terraform plan'],
        isError: true,
        output: `Error: Error acquiring the state lock\nLock ID: 7c9e6679-7425-40de-944b-e07fc1f90ae7`,
      },
      {
        match: ['gh run list --status in_progress'],
        output: `No active terraform apply workflows running (previous runner terminated 42m ago).`,
      },
    ],
    rootCauseOptions: [
      {
        id: 'rc-orphan',
        text: {ar: 'قفل يتيم (Orphan Lock) تركه Runner أُغلق قسراً قبل تحرير القفل', en: 'An orphaned state lock left behind when an earlier CI runner was killed mid-operation'},
        isCorrect: true,
        feedback: {
          ar: 'صحيح! والأهم أنك تأكدت أولاً من عدم وجود عملية apply حقيقية ما زالت تعمل.',
          en: 'Correct! And verifying no live apply is running first prevents state corruption.',
        },
      },
      {
        id: 'rc-s3del',
        text: {ar: 'ملف terraform.tfstate محذوف من S3', en: 'terraform.tfstate was deleted from S3'},
        isCorrect: false,
        feedback: {
          ar: 'الرسالة واضحة: Lock Info يشير لوجود قفل نشط ID 7c9e6679.',
          en: 'The Lock Info output confirms an active lock record blocking access.',
        },
      },
    ],
    remediationOptions: [
      {
        id: 'rem-unlock',
        commandOrPatch: 'terraform force-unlock -force 7c9e6679-7425-40de-944b-e07fc1f90ae7',
        label: {ar: 'فك القفل يدوياً بـ terraform force-unlock بالمعرف الدقيق ثم تشغيل plan', en: 'Run terraform force-unlock with exact Lock ID after confirming no live run, then plan'},
        isCorrect: true,
        feedback: {
          ar: 'تم تحرير القفل اليتيم بنجاح ونجح terraform plan لاكتشاف أي بقايا غير مكتملة.',
          en: 'Orphan lock cleared safely; terraform plan runs cleanly to reconcile any partial apply.',
        },
      },
      {
        id: 'rem-rmstate',
        commandOrPatch: 'aws s3 rm s3://acme-tf-state-prod/network/terraform.tfstate',
        label: {ar: 'حذف ملف State من S3 والبدء من جديد', en: 'Delete state file from S3 and start fresh'},
        isCorrect: false,
        feedback: {
          ar: 'كارثة! حذف الـ tfstate يفقد Terraform ارتباطه بكل موارد الإنتاج الحية.',
          en: 'Catastrophic—deleting state orphans every live cloud resource.',
        },
      },
    ],
    postmortemTakeaway: {
      ar: 'لا تستخدم force-unlock أبداً قبل التحقق من عدم وجود عملية apply شغالة عند زميل أو CI Runner، وبعدها شغّل terraform plan فوراً لمطابقة الواقع.',
      en: 'Always verify zero active apply jobs before running force-unlock, then run terraform plan to inspect partial changes.',
    },
  },
  {
    id: 'inc-liveness-cascade',
    severity: 'SEV-1',
    title: {
      ar: 'سقوط جماعي لكل الـ Pods بسبب خطأ في Liveness Probe',
      en: 'Cascading Pod Restarts from Misconfigured Liveness Probe',
    },
    service: 'orders-api · prod-eks',
    durationHint: '4 min drill',
    symptomAlert: {
      ar: 'عند بطء قاعدة البيانات لـ 4 ثوانٍ، أعاد Kubernetes قتل وتشغيل كل الـ 12 Pod في وقت واحد!',
      en: 'A brief 4s DB spike caused Kubernetes to restart all 12 orders-api pods simultaneously, creating a total outage.',
    },
    initialLogs: `[11:02:10] kubelet: Liveness probe failed: HTTP probe failed with statuscode: 500
[11:02:11] orders-api: GET /healthz failed -> DB ping timeout after 2000ms
[11:02:14] kubelet: Killing container api (failed liveness probe 3 times)`,
    nodes: [
      {
        id: 'kubelet',
        label: {ar: 'مراقب kubelet', en: 'kubelet Probe Engine'},
        sublabel: 'Liveness → /healthz',
        icon: 'monitor_heart',
        x: 130,
        y: 180,
        role: {ar: 'يفحص /healthz كل 5 ثوانٍ.', en: 'Polls /healthz every 5s.'},
        commonFailure: {ar: 'إعادة تشغيل كل النسخ عند بطء خارجي.', en: 'Restarts all pods on external blip.'},
      },
      {
        id: 'pods',
        label: {ar: 'الـ 12 Pod للخدمة', en: '12x orders-api Pods'},
        sublabel: 'Restart Storm',
        icon: 'view_in_ar',
        x: 410,
        y: 180,
        role: {ar: 'تعالج الطلبات وتتصل بـ Postgres.', en: 'Serve API requests.'},
        commonFailure: {ar: 'تُقتل وتُفتح اتصالات DB جديدة تضغط القاعدة أكثر!', en: 'Cold restarts storm DB with new connections!'},
      },
      {
        id: 'db',
        label: {ar: 'قاعدة البيانات Postgres', en: 'Postgres Primary'},
        sublabel: 'Slow 4s Spike',
        icon: 'storage',
        x: 690,
        y: 180,
        role: {ar: 'عانت بطئاً مؤقتاً بسبب استعلام تقارير.', en: 'Experienced brief 4s query spike.'},
        commonFailure: {ar: 'تنهار تحت عاصفة إعادة اتصال الـ 12 Pod.', en: 'Overwhelmed by reconnect storm.'},
      },
    ],
    edges: [
      {id: 'e-k-p', from: 'kubelet', to: 'pods', label: 'Kill & Restart'},
      {id: 'e-p-db', from: 'pods', to: 'db', label: 'DB Health Ping'},
    ],
    brokenState: {
      nodeStatuses: {kubelet: 'warning', pods: 'error', db: 'warning'},
      activeEdgeIds: ['e-k-p', 'e-p-db'],
      metrics: [
        {label: {ar: 'النسخ المتاحة', en: 'Available Pods'}, value: '0 / 12 (Rebooting)', tone: 'critical'},
        {label: {ar: 'اتصالات القاعدة', en: 'DB Reconnects'}, value: 'Storming', tone: 'critical'},
      ],
    },
    healthyState: {
      nodeStatuses: {kubelet: 'healthy', pods: 'healthy', db: 'healthy'},
      activeEdgeIds: ['e-k-p', 'e-p-db'],
      metrics: [
        {label: {ar: 'النسخ المتاحة', en: 'Available Pods'}, value: '12 / 12 Running', tone: 'nominal'},
        {label: {ar: 'أثر البطء العابر', en: 'Transient Impact'}, value: 'Graceful Drain', tone: 'nominal'},
      ],
    },
    virtualFiles: {
      'probes.yaml': `livenessProbe:\n  httpGet:\n    path: /healthz  # <-- Checks Postgres DB!\n    port: 8080`,
    },
    diagnosticCommands: [
      {
        match: ['kubectl get events --sort-by=.lastTimestamp', 'kubectl get events'],
        output: `Warning  Unhealthy  12s  kubelet  Liveness probe failed: HTTP 500 (DB ping timeout)\nNormal   Killing    10s  kubelet  Container api failed liveness probe, will be restarted`,
      },
    ],
    rootCauseOptions: [
      {
        id: 'rc-liveness-db',
        text: {ar: 'فحص Liveness Probe يعتمد على قاعدة البيانات الخارجية، فحوّل بطء DB المؤقت إلى قتل جماعي لكل الـ Pods', en: 'Liveness probe checked external Postgres health, turning a brief DB spike into a cascading pod kill storm'},
        isCorrect: true,
        feedback: {
          ar: 'ممتاز! هذا أشهر خطأ معماري في Kubernetes: Liveness يجب ألا يعتمد أبداً على خدمات خارجية.',
          en: 'Spot on! Liveness probes must check ONLY internal process liveness—never external databases.',
        },
      },
      {
        id: 'rc-dns',
        text: {ar: 'تعطل CoreDNS داخل الـ Cluster', en: 'CoreDNS failure inside cluster'},
        isCorrect: false,
        feedback: {
          ar: 'الحدث يوضح أن /healthz عاد بـ 500 بسبب DB ping timeout.',
          en: 'Events confirm /healthz returned HTTP 500 due to DB timeout.',
        },
      },
    ],
    remediationOptions: [
      {
        id: 'rem-split-probes',
        commandOrPatch: 'livenessProbe -> /health/live (process only) | readinessProbe -> /health/ready (DB check)',
        label: {ar: 'فصل /health/live (للعملية فقط) عن /health/ready (لجاهزية الترافيك)', en: 'Point Liveness to /health/live (process only) and keep DB checks strictly in Readiness'},
        isCorrect: true,
        feedback: {
          ar: 'تم التعديل! الآن عند بطء القاعدة، تتوقف Readiness عن إرسال ترافيك مؤقتاً دون قتل الـ Pods أو إغراق القاعدة.',
          en: 'Separated! Liveness keeps healthy processes alive while Readiness gracefully shields traffic.',
        },
      },
      {
        id: 'rem-scale-30',
        commandOrPatch: 'kubectl scale deployment/orders-api --replicas=30',
        label: {ar: 'زيادة عدد الـ Pods إلى 30', en: 'Scale deployment to 30 replicas'},
        isCorrect: false,
        feedback: {
          ar: 'الـ 30 Pod سيُقتلون جميعاً أيضاً ويزيدون الضغط على قاعدة البيانات!',
          en: 'All 30 pods will fail the exact same liveness check and hammer the DB harder.',
        },
      },
    ],
    postmortemTakeaway: {
      ar: 'قاعدة ذهبية في SRE: Liveness Probe لا يفحص إلا هل العملية حية من الداخل؟ فقط التبعيات الخارجية تُفحص في Readiness Probe أو Metrics.',
      en: 'SRE golden rule: Liveness probes must never depend on external DBs or downstream APIs.',
    },
  },
];

export const INTERVIEW_TOPICS: InterviewTopic[] = [
  {
    id: 'int-1',
    category: {ar: 'Linux & Troubleshooting', en: 'Linux & Troubleshooting'},
    question: {
      ar: 'السيرفر بطيء جداً والـ Load Average مرتفع، كيف تحدد هل السبب CPU أم Memory/Swap أم Disk I/O؟',
      en: 'A production Linux box has high load average. How do you isolate whether the bottleneck is CPU, Memory/Swap, or Disk I/O?',
    },
    seniorAnswer: {
      ar: 'أبدأ بـ uptime/top أو htop للنظر في %us (تطبيق)، %sy (نواة)، و %wa (I/O Wait). إذا كان %wa مرتفعاً أفحص iostat -xz 1. أفحص الذاكرة بـ free -h و vmstat 1 (عمود si/so لكشف الـ Swapping)، وأتأكد من dmesg | grep -i oom.',
      en: 'Run top/vmstat 1 to split CPU user/sys vs %wa (I/O wait). High %wa points to disk/storage (check iostat -xz 1). Check free -h and vmstat si/so columns for swap thrashing, and dmesg -T for OOM events.',
    },
    redFlag: {
      ar: 'الاعتماد على Load Average فقط دون النظر لتقسيم CPU مقابل I/O Wait أو عدد أنوية المعالج.',
      en: 'Assuming high load average always means 100% CPU without checking I/O wait (%wa) and core count.',
    },
    commandProof: 'vmstat 1 5 && iostat -xz 1 3',
  },
  {
    id: 'int-2',
    category: {ar: 'Docker & Containers', en: 'Docker & Containers'},
    question: {
      ar: 'ما الفرق الجوهري بين CMD و ENTRYPOINT، ومتى تستخدم Multi-Stage Build؟',
      en: 'What is the practical difference between CMD and ENTRYPOINT, and why use Multi-Stage Dockerfiles?',
    },
    seniorAnswer: {
      ar: 'ENTRYPOINT يحدد الأمر التنفيذي الثابت للحاوية (مثل python أو binary)، بينما CMD يوفر المعاملات الافتراضية التي يسهل استبدالها في docker run. الـ Multi-Stage يفصل بيئة البناء والـ compilers عن بيئة التشغيل النهائية لتقليص الحجم بنسبة ~90% وتقليل سطح الهجوم والثغرات.',
      en: 'ENTRYPOINT defines the fixed executable while CMD provides default arguments easily overridden at runtime. Multi-stage builds discard compilers and dev tools, shrinking image size by ~90% and eliminating build-time CVEs.',
    },
    redFlag: {
      ar: 'كتابة صيغة Shell form مثل CMD node app.js بدل Exec form ["node", "app.js"] مما يمنع وصول إشارة SIGTERM للتطبيق.',
      en: 'Using shell form instead of JSON exec form, which traps PID 1 inside /bin/sh and breaks SIGTERM graceful shutdown.',
    },
    commandProof: 'ENTRYPOINT ["./server"]\nCMD ["--port", "8080"]',
  },
  {
    id: 'int-3',
    category: {ar: 'Kubernetes', en: 'Kubernetes'},
    question: {
      ar: 'أثناء Rolling Update في Kubernetes، لماذا قد يرى المستخدمون أخطاء 502 لثوانٍ معدودة وكيف تمنعها تماماً؟',
      en: 'Why can users experience brief 502 errors during a Kubernetes Rolling Update, and how do you achieve true zero-downtime?',
    },
    seniorAnswer: {
      ar: 'تحدث لأن kubelet يرسل SIGTERM للـ Pod قبل أن يكتمل تحديث قواعد iptables/IPVS عبر كل العقد، فيظل الترافيك يُرسل لـ Pod بدأ الإغلاق. الحل: 1) إضافة lifecycle.preStop: sleep 5-10s لإعطاء kube-proxy وقتاً لحذف الـ Endpoint، 2) معالجة SIGTERM في التطبيق لاستكمال الطلبات الحالية.',
      en: 'Pod termination and kube-proxy Endpoint removal happen asynchronously, causing brief traffic to hit a closing socket. Fix: add a preStop sleep (5-10s) before SIGTERM and handle graceful connection draining in app code.',
    },
    redFlag: {
      ar: 'الاعتقاد أن RollingUpdate يضمن Zero-Downtime تلقائياً بدون preStop أو Readiness Probe.',
      en: 'Assuming Kubernetes RollingUpdate guarantees zero dropped requests without preStop hooks or graceful shutdown.',
    },
    commandProof: 'lifecycle:\n  preStop:\n    exec:\n      command: ["sh", "-c", "sleep 8"]',
  },
  {
    id: 'int-4',
    category: {ar: 'Terraform & IaC', en: 'Terraform & IaC'},
    question: {
      ar: 'ماذا تفعل لو اكتشفت أن هناك تعديلاً يدوياً (ClickOps) تم في AWS Console وتريد إدخاله لملف Terraform بدون هدم المورد؟',
      en: 'A resource was created or modified manually in the cloud console. How do you bring it under Terraform management without destroying it?',
    },
    seniorAnswer: {
      ar: 'نستخدم import block (في Terraform 1.5+) أو terraform import لربط معرف المورد الحقيقي بـ State، ثم نشغّل terraform plan لتعديل كود HCL حتى يظهر "No changes. Your infrastructure matches the configuration."',
      en: 'Use a declarative import {} block (Terraform 1.5+) or terraform import to map the live cloud ID into state, then refine HCL until terraform plan reports zero changes.',
    },
    redFlag: {
      ar: 'حذف المورد الحي أو تعديل ملف terraform.tfstate يدوياً بمحرر نصوص.',
      en: 'Hand-editing JSON inside terraform.tfstate or letting apply destroy live production databases.',
    },
    commandProof: 'import {\n  to = aws_s3_bucket.logs\n  id = "acme-prod-audit-logs"\n}',
  },
  {
    id: 'int-5',
    category: {ar: 'CI/CD & Security', en: 'CI/CD & Security'},
    question: {
      ar: 'كيف تصمم Pipeline لنشر تطبيق يحتوي Database Migration وتريد ضمان إمكانية Rollback؟',
      en: 'How do you handle database schema migrations inside a CI/CD pipeline while preserving safe rollback capability?',
    },
    seniorAnswer: {
      ar: 'نطبق نمط Expand-and-Contract: 1) نضيف الأعمدة الجديدة (Nullable) قبل نشر الكود، 2) ننشر الكود ليكتب في القديم والجديد معاً، 3) ننقل البيانات (Backfill)، 4) بعد التأكد من استقرار الإصدار، نحذف العمود القديم في Release منفصل.',
      en: 'Use Expand-and-Contract across releases: add new nullable columns first, deploy app writing to both, backfill data, and drop legacy columns only in a later release after rollback window closes.',
    },
    redFlag: {
      ar: 'تنفيذ DROP COLUMN أو إعادة تسمية عمود في نفس لحظة نشر الكود.',
      en: 'Running destructive DROP/RENAME migrations atomically alongside app rollout.',
    },
  },
  {
    id: 'int-6',
    category: {ar: 'Networking & Cloud', en: 'Networking & Cloud'},
    question: {
      ar: 'الفرق بين L4 Load Balancer (NLB) و L7 Load Balancer (ALB/Nginx Ingress) ومتى نستخدم كلاً منهما؟',
      en: 'Compare L4 (Network LB) vs L7 (Application LB) and when to pick each in production.',
    },
    seniorAnswer: {
      ar: 'L4 يوزع بناءً على IP و Port فقط (TCP/UDP) بزمن تأخير ميكروثانية وبأداء هائل للـ gRPC/Databases/WebSockets الضخمة. L7 يفك التشفير ويقرأ ترويسات HTTP والـ URL (/api vs /auth) ليوجه الخدمات ويطبق Rate Limiting و WAF.',
      en: 'L4 routes at TCP/UDP packet level with ultra-low latency and static IPs (great for DBs, MQTT, high-throughput TCP). L7 inspects HTTP paths, headers, and cookies for microservice routing, TLS termination, and WAF.',
    },
    redFlag: {
      ar: 'الظن أن L4 يستطيع توجيه /users لخدمة و /orders لخدمة أخرى.',
      en: 'Thinking an L4 TCP load balancer can route by URL path or HTTP host headers.',
    },
  },
];

export const CHEATSHEET_GROUPS: CheatsheetGroup[] = [
  {
    id: 'cs-linux',
    title: {ar: 'Linux & Networking التمهيدي والطارئ', en: 'Linux & Network Triage'},
    tool: 'Linux / systemd',
    items: [
      {command: 'ss -tulpn', purpose: {ar: 'عرض جميع المنافذ المفتوحة والعمليات المستمعة', en: 'List all listening TCP/UDP sockets with process PIDs'}},
      {command: 'journalctl -u <svc> -f -n 100', purpose: {ar: 'متابعة السجلات الحية لخدمة systemd', en: 'Tail live logs of a systemd service'}},
      {command: 'df -h && df -i', purpose: {ar: 'فحص امتلاء المساحة وكذلك نفاد الـ Inodes', en: 'Check disk space AND inode exhaustion'}},
      {command: 'lsof -i :8080', purpose: {ar: 'معرفة العملية التي تحجز المنفذ 8080', en: 'Find which process holds port 8080'}},
      {command: 'curl -IkL https://domain.com', purpose: {ar: 'فحص استجابة HTTP والشهادات والتحويلات', en: 'Inspect HTTP status headers and redirects'}},
    ],
  },
  {
    id: 'cs-docker',
    title: {ar: 'Docker & Containers اليومية', en: 'Docker & Container Operations'},
    tool: 'Docker',
    items: [
      {command: 'docker stats --no-stream', purpose: {ar: 'قياس استهلاك CPU و RAM لكل حاوية', en: 'Snapshot live CPU and memory per container'}},
      {command: 'docker exec -it <id> sh', purpose: {ar: 'فتح طرفية تفاعلية داخل حاوية تعمل', en: 'Open interactive shell inside running container'}},
      {command: 'docker system df', purpose: {ar: 'معرفة مساحة الصور والطبقات والـ Volumes المهجورة', en: 'Audit disk usage across images, containers, volumes'}},
      {command: 'docker logs --tail 200 -f <id>', purpose: {ar: 'مراقبة سجلات الحاوية لحظياً', en: 'Stream recent container stdout/stderr'}},
    ],
  },
  {
    id: 'cs-k8s',
    title: {ar: 'Kubernetes على مدار الساعة', en: 'Kubernetes Production Ops'},
    tool: 'kubectl',
    items: [
      {command: 'kubectl get pods -A -o wide', purpose: {ar: 'عرض جميع الـ Pods وعناوين الـ IP والـ Nodes', en: 'List all pods across namespaces with node & IP'}},
      {command: 'kubectl describe pod <name> -n <ns>', purpose: {ar: 'كشف أحداث الجدولة و OOMKilled و أخطاء سحب الصورة', en: 'Inspect scheduling events, probes, and exit codes'}},
      {command: 'kubectl logs <pod> --previous', purpose: {ar: 'قراءة سجلات الحاوية قبل انهيارها الأخير', en: 'Read logs from previous crashed container instance'}},
      {command: 'kubectl rollout undo deploy/<name>', purpose: {ar: 'تراجع فوري لآخر نسخة مستقرة', en: 'Immediate rollback to previous deployment revision'}},
      {command: 'kubectl top pods -n <ns> --sort-by=memory', purpose: {ar: 'ترتيب الـ Pods حسب استهلاك الذاكرة', en: 'Rank pods by live memory consumption'}},
    ],
  },
  {
    id: 'cs-tf',
    title: {ar: 'Terraform & IaC بأمان', en: 'Terraform Safe Workflow'},
    tool: 'Terraform',
    items: [
      {command: 'terraform fmt -recursive && terraform validate', purpose: {ar: 'تنسيق الكود والتحقق من صحته قبل الدفع', en: 'Format HCL files and validate syntax'}},
      {command: 'terraform plan -out=tfplan', purpose: {ar: 'حفظ خطة التغييرات للمراجعة قبل التطبيق', en: 'Save deterministic plan artifact before applying'}},
      {command: 'terraform state list', purpose: {ar: 'سرد الموارد المسجلة داخل ملف State', en: 'List all cloud resources tracked in state'}},
      {command: 'terraform force-unlock <LOCK_ID>', purpose: {ar: 'فك قفل عالق فقط بعد التأكد من عدم وجود apply حي', en: 'Release orphaned lock only after verifying no active run'}},
    ],
  },
  {
    id: 'cs-aws',
    title: {ar: 'AWS for DevOps (IAM, EKS, VPC, CloudWatch)', en: 'AWS for DevOps Operations'},
    tool: 'aws-cli',
    items: [
      {command: 'aws sts get-caller-identity', purpose: {ar: 'التحقق من الهوية المؤقتة النشطة والحساب', en: 'Verify active IAM role ARN and AWS account ID'}},
      {command: 'aws eks update-kubeconfig --name <cluster>', purpose: {ar: 'ربط kubectl بعنقود EKS عبر IAM', en: 'Configure kubectl context for Amazon EKS'}},
      {command: 'aws ec2 describe-vpc-endpoints', purpose: {ar: 'فحص PrivateLink و S3 Gateway Endpoints', en: 'Audit VPC Gateway and Interface PrivateLink endpoints'}},
      {command: 'aws codepipeline get-pipeline-state --name <p>', purpose: {ar: 'متابعة حالة مراحل النشر في AWS', en: 'Inspect stage status in AWS CodePipeline'}},
      {command: 'aws logs put-retention-policy --log-group-name <g> --retention-in-days 30', purpose: {ar: 'ضبط مدة حفظ السجلات لتوفير التكلفة', en: 'Enforce 30-day CloudWatch Logs retention policy'}},
    ],
  },
  {
    id: 'cs-azure',
    title: {ar: 'Azure for DevOps (AKS, Bicep, Pipelines)', en: 'Azure for DevOps (AZ-400) Operations'},
    tool: 'az-cli',
    items: [
      {command: 'az aks get-credentials -g <rg> -n <aks>', purpose: {ar: 'دمج صلاحيات AKS المرتبطة بـ Entra ID', en: 'Fetch Entra-integrated AKS kubeconfig'}},
      {command: 'az deployment group what-if -g <rg> -f main.bicep', purpose: {ar: 'معاينة تغييرات Bicep قبل التطبيق الفعلي', en: 'Preview Bicep infrastructure diff safely before apply'}},
      {command: 'az identity federated-credential list --identity-name <id> -g <rg>', purpose: {ar: 'تدقيق ربط Entra Workload Identity مع OIDC', en: 'Inspect Entra OIDC federated identity bindings'}},
      {command: 'az network private-endpoint list -g <rg> -o table', purpose: {ar: 'فحص عناوين Private Endpoints الداخلية', en: 'List Private Endpoint NICs and target resources'}},
      {command: 'az pipelines run --name <pipe> --branch main', purpose: {ar: 'إطلاق Azure YAML Pipeline من الطرفية', en: 'Trigger an Azure DevOps YAML pipeline run'}},
    ],
  },
];


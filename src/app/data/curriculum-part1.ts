import {DevOpsModule} from '../models/devops.model';

export const CURRICULUM_PART_1: DevOpsModule[] = [
  {
    id: 'linux-networking',
    order: '01',
    title: {
      ar: 'أساسيات Linux والشبكات و Nginx',
      en: 'Linux, Networking & Nginx Core',
    },
    summary: {
      ar: 'افهم كيف تدير النواة العمليات والذاكرة والمنافذ، وكيف تعبر حزم الشبكة من المتصفح حتى الـ Reverse Proxy.',
      en: 'Understand how the Linux kernel manages processes, sockets, and how packets flow from browser to Reverse Proxy.',
    },
    lessons: [
      {
        id: 'linux-systemd-process',
        moduleId: 'linux-networking',
        number: '01.1',
        title: {
          ar: 'إدارة العمليات و Systemd وفحص الموارد',
          en: 'Process Lifecycle, Systemd & Resource Triage',
        },
        subtitle: {
          ar: 'كيف تشغل الخدمات في الإنتاج وتراقب CPU و Memory و File Descriptors قبل انهيار السيرفر.',
          en: 'Run production daemons reliably with systemd and diagnose CPU, RAM, and file descriptors before outages.',
        },
        durationMin: 14,
        level: {ar: 'أساسي حرج', en: 'Core Foundation'},
        theoryBlocks: [
          {
            heading: {
              ar: 'لماذا يهمك systemd في أول يوم شغل؟',
              en: 'Why systemd matters on day one',
            },
            body: {
              ar: 'في السيرفرات الحقيقية لا نشغّل التطبيق بـ node server.js في الطرفية لأن الجلسة لو أُغلقت سيموت التطبيق. systemd (PID 1) يضمن التشغيل التلقائي عند الإقلاع، إعادة التشغيل عند الانهيار، وتوجيه الـ Logs مباشرة إلى journald.',
              en: 'In production you never leave apps running in an interactive shell. systemd (PID 1) guarantees boot startup, automatic crash restarts, resource limits (cgroups), and centralized logs in journald.',
            },
          },
          {
            heading: {
              ar: 'الـ Exit Codes و إشارات الإغلاق (SIGTERM vs SIGKILL)',
              en: 'Exit Codes & Graceful Shutdown (SIGTERM vs SIGKILL)',
            },
            body: {
              ar: 'عند عمل Deploy جديد، يرسل النظام SIGTERM أولاً ليُكمل التطبيق الطلبات المفتوحة ويغلق اتصال قاعدة البيانات. إذا تأخر عن المهلة، يرسل النواة SIGKILL (لا يمكن اعتراضه) فينقطع الاتصال فوراً.',
              en: 'During deployments, Linux sends SIGTERM first so the process drains active HTTP requests and closes DB pools cleanly. If it hangs past TimeoutStopSec, the kernel forces SIGKILL.',
            },
          },
        ],
        nodes: [
          {
            id: 'systemd',
            label: {ar: 'مدير النظام systemd', en: 'systemd (PID 1)'},
            sublabel: 'api.service',
            icon: 'settings_applications',
            x: 120,
            y: 180,
            role: {
              ar: 'المشرف الأول في النظام: يقرأ ملف .service، يضبط المتغيرات البيئية، ويراقب حياة العملية.',
              en: 'Init supervisor: loads unit files, applies cgroup limits, and restarts crashed worker processes.',
            },
            commonFailure: {
              ar: 'دخول الخدمة في حلقة Restart متكررة بسبب خطأ في WorkingDirectory أو صلاحيات User.',
              en: 'Start-limit-hit loop caused by missing EnvironmentFile or wrong ExecStart path.',
            },
          },
          {
            id: 'app-proc',
            label: {ar: 'عملية التطبيق', en: 'App Process'},
            sublabel: 'PID 4182 · :8080',
            icon: 'memory',
            x: 370,
            y: 100,
            role: {
              ar: 'العملية الفعلية التي تستقبل الطلبات على المنفذ 8080 وتستهلك الـ RAM و الـ File Descriptors.',
              en: 'Runtime worker listening on port 8080, consuming heap memory and open file descriptors.',
            },
            commonFailure: {
              ar: 'خطأ "Too many open files" عند تجاوز حد ulimit -n تحت الضغط العالي.',
              en: 'EMFILE "Too many open files" when concurrent sockets exceed LimitNOFILE.',
            },
          },
          {
            id: 'journald',
            label: {ar: 'سجلات journald', en: 'journald Logs'},
            sublabel: 'stdout / stderr',
            icon: 'article',
            x: 370,
            y: 265,
            role: {
              ar: 'يجمع كل مخرجات stdout و stderr من الخدمات تلقائياً مع التوقيت الدقيق.',
              en: 'Captures structured stdout/stderr streams from all systemd units with monotonic timestamps.',
            },
            commonFailure: {
              ar: 'امتلاء مساحة القرص /var/log/journal إذا لم يتم تفعيل SystemMaxUse.',
              en: 'Root disk 100% full when log rotation caps are left unconfigured.',
            },
          },
          {
            id: 'kernel',
            label: {ar: 'نواة لينكس Kernel', en: 'Linux Kernel'},
            sublabel: 'cgroups / OOM',
            icon: 'developer_board',
            x: 640,
            y: 180,
            role: {
              ar: 'تتحكم في جدولة المعالج، تخصيص الذاكرة، وإرسال إشارات SIGTERM / SIGKILL.',
              en: 'Schedules CPU time slices, enforces memory limits, and dispatches OOM-killer or signals.',
            },
            commonFailure: {
              ar: 'تدخل OOM Killer وقتل العملية فجأة (Exit 137) عند نفاد الذاكرة.',
              en: 'Kernel OOM Killer terminating the process with Exit 137 when memory spikes.',
            },
          },
        ],
        edges: [
          {id: 'e-sys-app', from: 'systemd', to: 'app-proc', label: 'ExecStart + Env'},
          {id: 'e-app-log', from: 'app-proc', to: 'journald', label: 'stdout/stderr'},
          {id: 'e-app-kern', from: 'app-proc', to: 'kernel', label: 'syscalls / sockets'},
          {id: 'e-sys-kern', from: 'systemd', to: 'kernel', label: 'cgroups limit'},
        ],
        steps: [
          {
            id: 's1',
            title: {ar: '1. تحميل ملف الخدمة وتجهيز البيئة', en: '1. Load Unit File & Environment'},
            narration: {
              ar: 'يقرأ systemd ملف /etc/systemd/system/api.service ويضبط حدود الذاكرة والملفات المفتوحة قبل تشغيل العملية.',
              en: 'systemd parses /etc/systemd/system/api.service, loads secrets, and configures LimitNOFILE and MemoryMax.',
            },
            tradeoff: {
              ar: 'تحديد MemoryMax يحمي السيرفر كله من الانهيار، لكنه قد يقتل الخدمة إذا لم تضبط Heap التطبيق.',
              en: 'Setting MemoryMax protects the host OS from freezing, though undersizing it triggers early OOM kills.',
            },
            activeNodeIds: ['systemd'],
            activeEdgeIds: ['e-sys-kern'],
            nodeStatuses: {systemd: 'active', 'app-proc': 'idle', journald: 'idle', kernel: 'healthy'},
            metrics: [
              {label: {ar: 'حالة الخدمة', en: 'Unit State'}, value: 'activating', tone: 'warning'},
              {label: {ar: 'الذاكرة المستخدمة', en: 'Memory RSS'}, value: '18 MB', tone: 'nominal'},
              {label: {ar: 'المقابس المفتوحة', en: 'Open FDs'}, value: '12 / 65535', tone: 'nominal'},
            ],
          },
          {
            id: 's2',
            title: {ar: '2. تشغيل العملية وفتح المنفذ 8080', en: '2. Spawn Worker & Bind Socket :8080'},
            narration: {
              ar: 'يتم إنشاء العملية PID 4182 وتطلب من الـ Kernel ربط المنفذ 8080 وتبدأ إرسال السجلات لـ journald.',
              en: 'PID 4182 starts under non-root user, asks the kernel to bind TCP :8080, and streams startup logs to journald.',
            },
            activeNodeIds: ['app-proc', 'journald'],
            activeEdgeIds: ['e-sys-app', 'e-app-log', 'e-app-kern'],
            nodeStatuses: {systemd: 'healthy', 'app-proc': 'healthy', journald: 'active', kernel: 'healthy'},
            metrics: [
              {label: {ar: 'حالة الخدمة', en: 'Unit State'}, value: 'active (running)', tone: 'nominal'},
              {label: {ar: 'الذاكرة المستخدمة', en: 'Memory RSS'}, value: '142 MB', tone: 'nominal'},
              {label: {ar: 'المقابس المفتوحة', en: 'Open FDs'}, value: '184 / 65535', tone: 'nominal'},
            ],
          },
          {
            id: 's3',
            title: {ar: '3. انهيار مفاجئ وإعادة تشغيل تلقائية', en: '3. Unhandled Crash & Auto-Restart'},
            narration: {
              ar: 'إذا حدث Memory Leak أو Exception، يرسل الـ Kernel إشارة الخروج غير الصفري (Exit 137) فيكتشف systemd ذلك ويعيد التشغيل خلال 3 ثوانٍ.',
              en: 'On an unhandled exception or OOM kill (Exit 137), systemd detects the non-zero exit and triggers Restart=always after RestartSec=3.',
            },
            tradeoff: {
              ar: 'RestartSec=3 يمنع استهلاك الـ CPU في حلقة فشل سريعة (Crash Loop).',
              en: 'Adding RestartSec=3 prevents CPU thrashing during rapid failure loops.',
            },
            activeNodeIds: ['kernel', 'systemd', 'app-proc'],
            activeEdgeIds: ['e-sys-app', 'e-app-log'],
            nodeStatuses: {systemd: 'active', 'app-proc': 'warning', journald: 'healthy', kernel: 'warning'},
            metrics: [
              {label: {ar: 'حالة الخدمة', en: 'Unit State'}, value: 'auto-restart', tone: 'warning'},
              {label: {ar: 'آخر كود خروج', en: 'Last Exit Code'}, value: '137 (SIGKILL)', tone: 'critical'},
              {label: {ar: 'عدّاد الإعادة', en: 'Restarts'}, value: '1', tone: 'warning'},
            ],
          },
        ],
        scenarioVariant: {
          toggleLabel: {ar: 'محاكاة عطل OOM / نفاد الذاكرة', en: 'Simulate OOM Memory Exhaustion'},
          steps: [
            {
              id: 'oom-1',
              title: {ar: 'تسرب ذاكرة تحت ضغط الطلبات', en: 'Memory Leak Under Burst Load'},
              narration: {
                ar: 'ترتفع الذاكرة المستخدمة بشكل مستمر حتى تصل إلى 98% من الحد المسموح في cgroup.',
                en: 'Memory allocation climbs steadily past 98% of the cgroup ceiling as unclosed buffers accumulate.',
              },
              activeNodeIds: ['app-proc', 'kernel'],
              activeEdgeIds: ['e-app-kern'],
              nodeStatuses: {systemd: 'healthy', 'app-proc': 'warning', journald: 'active', kernel: 'warning'},
              metrics: [
                {label: {ar: 'حالة الخدمة', en: 'Unit State'}, value: 'degraded', tone: 'warning'},
                {label: {ar: 'الذاكرة المستخدمة', en: 'Memory RSS'}, value: '1012 / 1024 MB', tone: 'critical'},
                {label: {ar: 'المقابس المفتوحة', en: 'Open FDs'}, value: '4920 / 65535', tone: 'warning'},
              ],
            },
            {
              id: 'oom-2',
              title: {ar: 'تدخل OOM Killer وقتل العملية', en: 'Kernel OOM Killer Strikes (Exit 137)'},
              narration: {
                ar: 'النواة تنفذ SIGKILL لحماية النظام وتُسجل "Out of memory: Killed process 4182" في dmesg/journald.',
                en: 'The kernel immediately kills PID 4182 to protect host stability, logging an OOM event in journald.',
              },
              activeNodeIds: ['kernel', 'journald'],
              activeEdgeIds: ['e-app-log'],
              nodeStatuses: {systemd: 'warning', 'app-proc': 'error', journald: 'active', kernel: 'error'},
              metrics: [
                {label: {ar: 'حالة الخدمة', en: 'Unit State'}, value: 'failed (oom-kill)', tone: 'critical'},
                {label: {ar: 'آخر كود خروج', en: 'Last Exit Code'}, value: '137 (OOM)', tone: 'critical'},
                {label: {ar: 'التوافر', en: 'Availability'}, value: '0% (Down)', tone: 'critical'},
              ],
            },
          ],
        },
        terminalLab: {
          promptUser: 'devops@prod-api-01:~$',
          missionTitle: {
            ar: 'تشخيص خدمة متوقفة على سيرفر Linux',
            en: 'Diagnose a Failing Production Service on Linux',
          },
          scenarioContext: {
            ar: 'الخدمة api.service لا تستجيب. افحص حالتها، اقرأ آخر السجلات، وتأكد من المنافذ المفتوحة.',
            en: 'The api.service unit is failing. Check unit status, inspect journald logs, and verify listening ports.',
          },
          objectives: [
            {
              id: 'obj-status',
              instruction: {ar: 'تحقق من حالة الخدمة باستخدام systemctl', en: 'Check service status with systemctl'},
              hintCommand: 'systemctl status api.service',
            },
            {
              id: 'obj-logs',
              instruction: {ar: 'اقرأ آخر 20 سطر من سجلات الخدمة عبر journalctl', en: 'Inspect recent logs with journalctl'},
              hintCommand: 'journalctl -u api.service -n 20',
            },
            {
              id: 'obj-ports',
              instruction: {ar: 'تحقق من المنافذ النشطة باستخدام ss', en: 'Check listening TCP ports with ss'},
              hintCommand: 'ss -tulpn',
            },
          ],
          virtualFiles: {
            '/etc/systemd/system/api.service': `[Unit]\nDescription=Orders Production API\nAfter=network.target\n\n[Service]\nUser=appuser\nWorkingDirectory=/opt/orders-api\nEnvironmentFile=/etc/orders-api/prod.env\nExecStart=/usr/bin/node dist/server.js\nRestart=always\nRestartSec=3\nMemoryMax=1024M\nLimitNOFILE=65535\n\n[Install]\nWantedBy=multi-user.target`,
            '/etc/orders-api/prod.env': 'PORT=8080\nNODE_ENV=production\nDB_POOL_MAX=25',
          },
          commands: [
            {
              match: ['systemctl status api.service', 'systemctl status api'],
              marksObjective: 'obj-status',
              output: `● api.service - Orders Production API\n   Loaded: loaded (/etc/systemd/system/api.service; enabled)\n   Active: activating (auto-restart) (Result: oom-kill) since Tue 2026-12-08 09:41:12 UTC; 2s ago\n  Process: 4182 ExecStart=/usr/bin/node dist/server.js (code=killed, signal=KILL)\n Main PID: 4182 (code=killed, signal=KILL)\n   Memory: 1.0G (max: 1.0G)`,
            },
            {
              match: ['journalctl -u api.service -n 20', 'journalctl -u api.service', 'journalctl -u api'],
              marksObjective: 'obj-logs',
              output: `Dec 08 09:41:09 prod-api-01 node[4182]: WARN High memory pressure: heapUsed=968MB\nDec 08 09:41:11 prod-api-01 systemd[1]: api.service: A process of this unit has been killed by the OOM killer.\nDec 08 09:41:12 prod-api-01 systemd[1]: api.service: Main process exited, code=killed, status=9/KILL\nDec 08 09:41:12 prod-api-01 systemd[1]: api.service: Failed with result 'oom-kill'.`,
            },
            {
              match: ['ss -tulpn', 'ss -tulnp', 'netstat -tulpn'],
              marksObjective: 'obj-ports',
              output: `Netid  State   Recv-Q  Send-Q   Local Address:Port   Peer Address:Port  Process\ntcp    LISTEN  0       511      0.0.0.0:80           0.0.0.0:*          users:(("nginx",pid=1104,fd=6))\ntcp    LISTEN  0       128      0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=891,fd=3))`,
            },
          ],
        },
        blueprint: {
          filename: '/etc/systemd/system/api.service',
          language: 'ini',
          summary: {
            ar: 'ملف Unit احترافي لتشغيل خدمة إنتاج مع حماية الذاكرة وإعادة التشغيل الآمن.',
            en: 'Production-hardened systemd unit file with memory bounds, file limits, and non-root execution.',
          },
          code: `[Unit]
Description=Orders Production API
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=appuser
Group=appuser
WorkingDirectory=/opt/orders-api
EnvironmentFile=/etc/orders-api/prod.env
ExecStart=/usr/bin/node dist/server.js
Restart=always
RestartSec=3
TimeoutStopSec=15
MemoryMax=1024M
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target`,
          highlights: [
            {
              lineRange: '8–10',
              title: {ar: 'تشغيل بصلاحيات محدودة', en: 'Least-Privilege Execution'},
              explanation: {
                ar: 'عدم التشغيل بـ root يقلل الضرر في حال اختراق التطبيق، و EnvironmentFile يفصل الأسرار عن الكود.',
                en: 'Running as appuser restricts blast radius; EnvironmentFile keeps secrets outside the unit file.',
              },
            },
            {
              lineRange: '12–16',
              title: {ar: 'حماية الاستقرار والذاكرة', en: 'Stability & Resource Guards'},
              explanation: {
                ar: 'TimeoutStopSec=15 يعطي التطبيق 15 ثانية لإغلاق الطلبات بعد SIGTERM قبل تدخل SIGKILL.',
                en: 'TimeoutStopSec=15 grants a clean graceful-shutdown window before SIGKILL.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-systemd-1',
            question: {
              ar: 'رأيت في مخرجات systemctl أن الخدمة ماتت بكود خروج 137 (signal=KILL) مع بلوغ MemoryMax. ما السبب الأدق؟',
              en: 'systemctl reports exit code 137 (signal=KILL) after reaching MemoryMax. What happened?',
            },
            options: [
              {ar: 'المنفذ 8080 مستخدم بالفعل', en: 'Port 8080 was already in use'},
              {ar: 'نواة لينكس قتلت العملية بسبب نفاد الذاكرة (OOM Killer)', en: 'The Linux Kernel OOM Killer terminated the process'},
              {ar: 'ملف EnvironmentFile غير موجود', en: 'EnvironmentFile was missing'},
            ],
            correctIndex: 1,
            explanation: {
              ar: 'كود الخروج 137 يساوي 128 + 9 (SIGKILL)، وهو التوقيع الكلاسيكي لتدخل OOM Killer في لينكس والكونتينرز.',
              en: 'Exit code 137 equals 128 + 9 (SIGKILL), the classic signature of a Linux OOM Kill event.',
            },
          },
        ],
      },
      {
        id: 'networking-dns-tls',
        moduleId: 'linux-networking',
        number: '01.2',
        title: {
          ar: 'رحلة الطلب: DNS و TCP و TLS Handshake',
          en: 'Request Journey: DNS, TCP & TLS Handshake',
        },
        subtitle: {
          ar: 'تتبع كل مللي ثانية من كتابة الرابط في المتصفح حتى تأسيس اتصال HTTPS آمن.',
          en: 'Trace every millisecond from typing a domain name to establishing an encrypted HTTPS session.',
        },
        durationMin: 16,
        level: {ar: 'أساسي حرج', en: 'Core Foundation'},
        theoryBlocks: [
          {
            heading: {
              ar: 'لماذا تفشل نصف تطبيقات الإنتاج بسبب DNS أو TLS؟',
              en: 'Why half of production outages are DNS or TLS',
            },
            body: {
              ar: 'أي اتصال HTTP يعتمد على 3 طبقات متسلسلة: ترجمة الاسم لـ IP عبر DNS، ثم مصافحة TCP Three-Way Handshake، ثم مصافحة TLS للتحقق من الشهادة والتشفير. كسر أي خطوة يظهر للمستخدم كـ "الموقع لا يعمل" رغم أن الباك-إند سليم تماماً.',
              en: 'Every HTTPS request depends on three sequential layers: DNS resolution, TCP 3-way handshake, and TLS certificate verification. Failure in any step makes the app unreachable even when backend servers are 100% healthy.',
            },
          },
        ],
        nodes: [
          {
            id: 'client',
            label: {ar: 'المتصفح / العميل', en: 'Client Browser'},
            sublabel: 'https://api.shop.io',
            icon: 'laptop_mac',
            x: 100,
            y: 180,
            role: {
              ar: 'يبدأ الطلب بفحص الكاش المحلي ثم يرسل استعلام DNS ويفتح مقبس TCP.',
              en: 'Checks local DNS cache, resolves IP, and initiates TCP/TLS sockets.',
            },
            commonFailure: {
              ar: 'كاش DNS قديم بعد تغيير IP السيرفر إذا كان الـ TTL مرتفعاً.',
              en: 'Stale DNS cache pointing to retired IPs when TTL is too high.',
            },
          },
          {
            id: 'dns',
            label: {ar: 'خادم DNS', en: 'DNS Resolver'},
            sublabel: 'A / CNAME · UDP :53',
            icon: 'dns',
            x: 330,
            y: 90,
            role: {
              ar: 'يرجع عنوان IP العام للـ Load Balancer أو الـ Ingress بناءً على سجل A أو CNAME.',
              en: 'Resolves domain name to public Load Balancer IP via A/AAAA or CNAME records.',
            },
            commonFailure: {
              ar: 'نسيان تقليل TTL قبل نقل الترافيك (Migration).',
              en: 'Forgetting to lower TTL before DNS cutover migrations.',
            },
          },
          {
            id: 'tls',
            label: {ar: 'طبقة التشفير TLS', en: 'TLS 1.3 Termination'},
            sublabel: 'X.509 Cert · :443',
            icon: 'verified_user',
            x: 330,
            y: 270,
            role: {
              ar: 'تتحقق من صحة الشهادة (SAN / Expiry) وتتفق على مفاتيح التشفير المتماثل.',
              en: 'Presents X.509 certificate chain and negotiates symmetric session keys.',
            },
            commonFailure: {
              ar: 'انتهاء صلاحية شهادة Let’s Encrypt أو نقص Intermediate Chain.',
              en: 'Expired SSL certificate or missing intermediate CA chain.',
            },
          },
          {
            id: 'server',
            label: {ar: 'خادم التطبيق', en: 'Origin Server'},
            sublabel: '203.0.113.42:443',
            icon: 'dns',
            x: 640,
            y: 180,
            role: {
              ar: 'يستقبل الطلب المشفر بعد نجاح المصافحة ويعيد استجابة HTTP 200.',
              en: 'Receives the decrypted HTTP request and returns HTTP 200 payload.',
            },
            commonFailure: {
              ar: 'جدار الحماية Security Group يغلق المنفذ 443 فيحدث Connection Timed Out.',
              en: 'Firewall dropping TCP SYN packets on port 443 (timeout instead of refused).',
            },
          },
        ],
        edges: [
          {id: 'e-c-dns', from: 'client', to: 'dns', label: 'UDP :53 Query'},
          {id: 'e-c-tls', from: 'client', to: 'tls', label: 'TLS ClientHello'},
          {id: 'e-tls-srv', from: 'tls', to: 'server', label: 'TCP SYN / HTTPS :443'},
        ],
        steps: [
          {
            id: 'net-1',
            title: {ar: '1. استعلام DNS والحصول على الـ IP', en: '1. DNS Lookup (A Record)'},
            narration: {
              ar: 'يرسل العميل استعلاماً لـ DNS للحصول على IP النطاق api.shop.io ويعود الجواب 203.0.113.42 خلال 14ms.',
              en: 'Client queries DNS resolver for api.shop.io and receives A record 203.0.113.42 with TTL 60s.',
            },
            activeNodeIds: ['client', 'dns'],
            activeEdgeIds: ['e-c-dns'],
            nodeStatuses: {client: 'active', dns: 'healthy', tls: 'idle', server: 'idle'},
            metrics: [
              {label: {ar: 'زمن DNS', en: 'DNS Latency'}, value: '14 ms', tone: 'nominal'},
              {label: {ar: 'حالة الاتصال', en: 'Transport'}, value: 'Resolving', tone: 'neutral'},
            ],
          },
          {
            id: 'net-2',
            title: {ar: '2. مصافحة TCP الثلاثية (SYN → SYN-ACK → ACK)', en: '2. TCP Three-Way Handshake'},
            narration: {
              ar: 'يفتح العميل اتصال TCP إلى 203.0.113.42:443. إذا كان الجدار الناري يرفض الحزم سيحدث Timeout.',
              en: 'Client exchanges SYN, SYN-ACK, and ACK packets on port 443 to establish a reliable TCP stream.',
            },
            activeNodeIds: ['client', 'server'],
            activeEdgeIds: ['e-tls-srv'],
            nodeStatuses: {client: 'active', dns: 'healthy', tls: 'idle', server: 'active'},
            metrics: [
              {label: {ar: 'زمن TCP', en: 'TCP RTT'}, value: '22 ms', tone: 'nominal'},
              {label: {ar: 'حالة الاتصال', en: 'Socket'}, value: 'ESTABLISHED', tone: 'nominal'},
            ],
          },
          {
            id: 'net-3',
            title: {ar: '3. مصافحة TLS 1.3 وتبادل HTTP', en: '3. TLS 1.3 Handshake & HTTP/2'},
            narration: {
              ar: 'يتحقق العميل من شهادة الخادم وتاريخ صلاحيتها، ثم ينتقل طلب GET /orders عبر النفق المشفر.',
              en: 'Client validates the X.509 certificate, negotiates TLS 1.3 keys in 1-RTT, and sends GET /orders.',
            },
            activeNodeIds: ['client', 'tls', 'server'],
            activeEdgeIds: ['e-c-tls', 'e-tls-srv'],
            nodeStatuses: {client: 'healthy', dns: 'healthy', tls: 'healthy', server: 'healthy'},
            metrics: [
              {label: {ar: 'إجمالي المصافحة', en: 'Total Handshake'}, value: '58 ms', tone: 'nominal'},
              {label: {ar: 'الحالة', en: 'HTTP Status'}, value: '200 OK', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@workstation:~$',
          missionTitle: {
            ar: 'فحص DNS والشهادة والاتصال عبر سطر الأوامر',
            en: 'Verify DNS, TLS Certificate & HTTP Headers via CLI',
          },
          scenarioContext: {
            ar: 'تأكد أن الدومين يشير للـ IP الصحيح وأن الشهادة غير منتهية باستخدام أدوات التشخيص القياسية.',
            en: 'Verify DNS resolution, inspect SSL expiry, and trace HTTP timing using standard Linux networking tools.',
          },
          objectives: [
            {
              id: 'obj-dig',
              instruction: {ar: 'استعلم عن سجل A للدومين باستخدام dig', en: 'Query DNS A record using dig'},
              hintCommand: 'dig +short api.shop.io',
            },
            {
              id: 'obj-curl',
              instruction: {ar: 'افحص ترويسات HTTP والشهادة عبر curl -I', en: 'Inspect HTTP status and headers with curl'},
              hintCommand: 'curl -I https://api.shop.io',
            },
          ],
          virtualFiles: {
            '/etc/resolv.conf': 'nameserver 1.1.1.1\nnameserver 8.8.8.8',
          },
          commands: [
            {
              match: ['dig +short api.shop.io', 'dig api.shop.io', 'nslookup api.shop.io'],
              marksObjective: 'obj-dig',
              output: `203.0.113.42`,
            },
            {
              match: ['curl -I https://api.shop.io', 'curl -Iv https://api.shop.io', 'curl -i https://api.shop.io'],
              marksObjective: 'obj-curl',
              output: `HTTP/2 200 \nserver: nginx/1.25.4\ncontent-type: application/json\nstrict-transport-security: max-age=31536000\nx-cache-status: HIT`,
            },
          ],
        },
        blueprint: {
          filename: 'network-triage.sh',
          language: 'bash',
          summary: {
            ar: 'أوامر التشخيص السريعة التي يستخدمها مهندس DevOps يومياً لعزل أعطال الشبكة.',
            en: 'Daily network triage commands to isolate DNS, firewall, and TLS bottlenecks in seconds.',
          },
          code: `# 1. Verify DNS propagation directly against authoritative NS
dig @1.1.1.1 api.shop.io +noall +answer

# 2. Measure exact DNS, TCP, and TLS handshake timings
curl -w "dns:%{time_namelookup}s tcp:%{time_connect}s tls:%{time_appconnect}s total:%{time_total}s\n" -o /dev/null -s https://api.shop.io

# 3. Inspect remote TLS certificate expiration date
echo | openssl s_client -servername api.shop.io -connect api.shop.io:443 2>/dev/null | openssl x509 -noout -dates`,
          highlights: [
            {
              lineRange: '4–5',
              title: {ar: 'عزل بطء الشبكة بدقة', en: 'Pinpoint Latency Layer'},
              explanation: {
                ar: 'curl -w يوضح فوراً هل البطء من DNS أم من مصافحة TLS أم من استجابة السيرفر نفسه.',
                en: 'curl -w separates DNS resolution, TCP connect, TLS handshake, and server processing time.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-net-1',
            question: {
              ar: 'عند استخدام curl ظهر "Connection refused" فوراً، بينما في سيرفر آخر ظهر "Connection timed out". ما الفرق؟',
              en: 'curl returns "Connection refused" immediately on Host A, vs "Connection timed out" on Host B. What is the difference?',
            },
            options: [
              {ar: 'Refused: لا توجد خدمة تستمع على المنفذ. Timeout: حزم TCP يتم إسقاطها (DROP) بجدار ناري', en: 'Refused: no daemon listening on port. Timeout: firewall is silently dropping SYN packets'},
              {ar: 'كلاهما يعني انتهاء صلاحية شهادة SSL', en: 'Both indicate an expired SSL certificate'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'Connection refused يعني أن السيرفر وصلت له الحزمة ورد بـ TCP RST لأن المنفذ مغلق؛ أما Timeout فيعني أن جداراً نارياً أسقط الحزمة بلا رد.',
              en: 'Refused means the host kernel replied with TCP RST (reachable, nothing listening); Timeout means packets were silently dropped by a firewall or route issue.',
            },
          },
        ],
      },
      {
        id: 'nginx-reverse-proxy',
        moduleId: 'linux-networking',
        number: '01.3',
        title: {
          ar: 'خادم Nginx كـ Reverse Proxy وموزع أحمال',
          en: 'Nginx Reverse Proxy & Load Balancing',
        },
        subtitle: {
          ar: 'حماية تطبيقات الباك-إند، إنهاء TLS، وتوزيع الترافيك مع Health Checks.',
          en: 'Terminate TLS, buffer slow clients, and balance traffic across upstream app instances.',
        },
        durationMin: 15,
        level: {ar: 'تطبيقي أساسي', en: 'Practical Core'},
        theoryBlocks: [
          {
            heading: {
              ar: 'لماذا نضع Nginx أمام Node.js / Python / Go؟',
              en: 'Why put Nginx in front of app servers?',
            },
            body: {
              ar: 'Nginx مبني بمعمارية Event-Driven غير حاجزة تتحمل عشرات الآلاف من الاتصالات المتزامنة. يتولى إنهاء تشفير TLS، ضغط Gzip/Brotli، تمرير ترويسات X-Forwarded-For، وتوزيع الطلبات على أكثر من Upstream.',
              en: 'Nginx uses an asynchronous event-driven loop capable of tens of thousands of concurrent connections. It offloads TLS termination, compression, static assets, and upstream load balancing.',
            },
          },
        ],
        nodes: [
          {
            id: 'users',
            label: {ar: 'المستخدمون', en: 'Incoming Traffic'},
            sublabel: 'HTTPS :443',
            icon: 'public',
            x: 100,
            y: 180,
            role: {
              ar: 'طلبات المستخدمين المشفرة القادمة من الإنترنت العام.',
              en: 'Public HTTPS requests arriving over the internet.',
            },
            commonFailure: {
              ar: 'ارتفاع مفاجئ في الطلبات (DDoS / Burst) يحتاج Rate Limiting.',
              en: 'Traffic spikes exhausting backend workers without limit_req.',
            },
          },
          {
            id: 'nginx',
            label: {ar: 'خادم Nginx Proxy', en: 'Nginx Reverse Proxy'},
            sublabel: 'TLS + Upstream Pool',
            icon: 'hub',
            x: 370,
            y: 180,
            role: {
              ar: 'ينهي التشفير، يضيف X-Real-IP، ويوزع الطلبات بنظام Round-Robin أو Least Conn.',
              en: 'Terminates TLS, injects proxy headers, and balances traffic across upstream backends.',
            },
            commonFailure: {
              ar: 'خطأ 502 Bad Gateway عند سقوط الـ Upstream أو خطأ proxy_pass.',
              en: '502 Bad Gateway when upstream socket refuses connection or crashes.',
            },
          },
          {
            id: 'app1',
            label: {ar: 'خادم التطبيق 1', en: 'Upstream App #1'},
            sublabel: '10.0.1.10:8080',
            icon: 'dns',
            x: 670,
            y: 100,
            role: {
              ar: 'نسخة التطبيق الأولى في الـ Upstream Pool.',
              en: 'Primary application worker instance.',
            },
            commonFailure: {
              ar: 'بطء الاستجابة يتجاوز proxy_read_timeout فيعود خطأ 504.',
              en: 'Slow DB query triggers 504 Gateway Timeout.',
            },
          },
          {
            id: 'app2',
            label: {ar: 'خادم التطبيق 2', en: 'Upstream App #2'},
            sublabel: '10.0.1.11:8080',
            icon: 'dns',
            x: 670,
            y: 265,
            role: {
              ar: 'نسخة التطبيق الثانية التي تستقبل الترافيك تلقائياً عند تعطل النسخة الأولى.',
              en: 'Secondary replica absorbing traffic during rolling restarts or failure.',
            },
            commonFailure: {
              ar: 'عدم تطابق النسخة المنشورة مع النسخة الأولى أثناء النشر.',
              en: 'Version skew if deployment does not drain connections.',
            },
          },
        ],
        edges: [
          {id: 'e-u-nx', from: 'users', to: 'nginx', label: 'HTTPS :443'},
          {id: 'e-nx-a1', from: 'nginx', to: 'app1', label: 'HTTP :8080'},
          {id: 'e-nx-a2', from: 'nginx', to: 'app2', label: 'HTTP :8080'},
        ],
        steps: [
          {
            id: 'nx-1',
            title: {ar: '1. استقبال الطلب وفك تشفير TLS', en: '1. Terminate TLS at Nginx Edge'},
            narration: {
              ar: 'يستقبل Nginx الطلب على 443، يفك التشفير، ويضيف ترويسة X-Forwarded-For لحفظ IP العميل الحقيقي.',
              en: 'Nginx accepts HTTPS on :443, decrypts payload, and sets X-Real-IP / X-Forwarded-For.',
            },
            activeNodeIds: ['users', 'nginx'],
            activeEdgeIds: ['e-u-nx'],
            nodeStatuses: {users: 'active', nginx: 'active', app1: 'healthy', app2: 'healthy'},
            metrics: [
              {label: {ar: 'التوزيع', en: 'Algorithm'}, value: 'least_conn', tone: 'neutral'},
              {label: {ar: 'حالة Upstreams', en: 'Upstreams'}, value: '2 / 2 UP', tone: 'nominal'},
            ],
          },
          {
            id: 'nx-2',
            title: {ar: '2. التوزيع والتبديل التلقائي (Failover)', en: '2. Upstream Routing & Passive Failover'},
            narration: {
              ar: 'يرسل Nginx الطلبات لـ App #1 و App #2. وإذا فشل App #1 (max_fails=3) يحوّل الترافيك فوراً لـ App #2.',
              en: 'Traffic flows across both replicas. If App #1 hits max_fails=3, Nginx marks it down and routes 100% to App #2.',
            },
            activeNodeIds: ['nginx', 'app1', 'app2'],
            activeEdgeIds: ['e-nx-a1', 'e-nx-a2'],
            nodeStatuses: {users: 'healthy', nginx: 'healthy', app1: 'healthy', app2: 'healthy'},
            metrics: [
              {label: {ar: 'نسبة النجاح', en: 'Success Rate'}, value: '99.98%', tone: 'nominal'},
              {label: {ar: 'زمن الاستجابة', en: 'p95 Latency'}, value: '34 ms', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@edge-proxy:~$',
          missionTitle: {ar: 'اختبار وتفعيل إعدادات Nginx بأمان', en: 'Validate & Safely Reload Nginx Config'},
          scenarioContext: {
            ar: 'قبل عمل restart لـ Nginx في الإنتاج، يجب دائماً اختبار صحة الملف لتجنب إسقاط الموقع.',
            en: 'Always syntax-check Nginx configurations before reloading workers so zero active connections drop.',
          },
          objectives: [
            {
              id: 'obj-nx-t',
              instruction: {ar: 'اختبر صحة ملفات إعداد Nginx بـ nginx -t', en: 'Test Nginx syntax with nginx -t'},
              hintCommand: 'nginx -t',
            },
            {
              id: 'obj-nx-reload',
              instruction: {ar: 'أعد تحميل الإعدادات بدون قطع الاتصالات (reload)', en: 'Gracefully reload Nginx workers'},
              hintCommand: 'systemctl reload nginx',
            },
          ],
          virtualFiles: {
            '/etc/nginx/conf.d/app.conf': `upstream backend_pool {\n  least_conn;\n  server 10.0.1.10:8080 max_fails=3 fail_timeout=15s;\n  server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;\n}`,
          },
          commands: [
            {
              match: ['nginx -t', 'sudo nginx -t'],
              marksObjective: 'obj-nx-t',
              output: `nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful`,
            },
            {
              match: ['systemctl reload nginx', 'sudo systemctl reload nginx', 'nginx -s reload'],
              marksObjective: 'obj-nx-reload',
              output: `Reloading nginx configuration... OK (0 dropped connections)`,
            },
          ],
        },
        blueprint: {
          filename: '/etc/nginx/conf.d/app.conf',
          language: 'nginx',
          summary: {
            ar: 'إعداد Reverse Proxy جاهز للإنتاج مع keepalive وتمرير الترويسات الأساسية.',
            en: 'Production Nginx upstream and proxy configuration with keepalive pooling.',
          },
          code: `upstream backend_pool {
  least_conn;
  server 10.0.1.10:8080 max_fails=3 fail_timeout=15s;
  server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;
  keepalive 32;
}

server {
  listen 443 ssl http2;
  server_name api.shop.io;

  location / {
    proxy_pass http://backend_pool;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_read_timeout 30s;
  }
}`,
          highlights: [
            {
              lineRange: '2–5',
              title: {ar: 'توزيع ذكي وإعادة استخدام الاتصالات', en: 'Least-Conn & Keepalive Pool'},
              explanation: {
                ar: 'keepalive 32 يمنع استنزاف منافذ TCP عند الضغط العالي بين Nginx والباك-إند.',
                en: 'keepalive 32 reuses backend TCP sockets instead of opening a new handshake per request.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-nx-1',
            question: {
              ar: 'تطبيقك يسجل في الـ Logs أن جميع المستخدمين يأتون من 127.0.0.1 أو IP الـ Nginx. ما الإعداد المفقود؟',
              en: 'Your backend logs show all clients arriving from 127.0.0.1 instead of real user IPs. What is missing?',
            },
            options: [
              {ar: 'ترويسة X-Forwarded-For / X-Real-IP في Nginx', en: 'Forwarding X-Real-IP / X-Forwarded-For headers in Nginx'},
              {ar: 'زيادة عدد Worker Processes', en: 'Increasing Nginx worker_processes'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'لأن Nginx يفتح اتصالاً جديداً مع الباك-إند، لا يعرف الباك-إند IP العميل الحقيقي إلا عبر ترويسات X-Forwarded-For.',
              en: 'Because Nginx opens a new upstream connection, backend apps need X-Forwarded-For / X-Real-IP headers to know the original client IP.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'git-artifacts',
    order: '02',
    title: {
      ar: 'إدارة الكود بـ Git وسجلات الحزم',
      en: 'Git Workflows & Artifact Registries',
    },
    summary: {
      ar: 'استراتيجيات الفروع الاحترافية، الترقيم الدلالي SemVer، وتخزين الصور والحزم بشكل غير قابل للتغيير.',
      en: 'Trunk-based branching, clean history, Semantic Versioning, and immutable artifact registries.',
    },
    lessons: [
      {
        id: 'git-trunk-rebase',
        moduleId: 'git-artifacts',
        number: '02.1',
        title: {
          ar: 'استراتيجية Trunk-Based و Rebase vs Merge',
          en: 'Trunk-Based Development & Rebase vs Merge',
        },
        subtitle: {
          ar: 'كيف تدير فرق DevOps التعديلات المتزامنة بدون كوارث Merge Conflicts قبل الإطلاق.',
          en: 'Keep CI pipelines fast and release history clean using short-lived branches and safe rebasing.',
        },
        durationMin: 12,
        level: {ar: 'أساسي', en: 'Core'},
        theoryBlocks: [
          {
            heading: {
              ar: 'لماذا يفضل DevOps نموذج Trunk-Based Development؟',
              en: 'Why modern DevOps favors Trunk-Based Development',
            },
            body: {
              ar: 'الفروع الطويلة (مثل GitFlow المعقد) تؤخر اكتشاف التعارضات وتكسر التكامل المستمر CI. في Trunk-Based تفتح فرعاً قصيراً ليوم أو يومين، تشغل اختبارات CI، ثم تدمجه في main مع تفعيل Feature Flags للميزات غير المكتملة.',
              en: 'Long-lived branches cause integration hell and slow CI feedback. Trunk-Based Development uses short-lived PRs merged daily to main, decoupling deployment from feature release via Feature Flags.',
            },
          },
        ],
        nodes: [
          {
            id: 'feat',
            label: {ar: 'فرع الميزة القصير', en: 'Feature Branch'},
            sublabel: 'feat/checkout-v2',
            icon: 'fork_right',
            x: 120,
            y: 120,
            role: {
              ar: 'فرع عمل قصير العمر لتطوير ميزة واحدة واختبارها محلياً.',
              en: 'Short-lived branch for a single focused change.',
            },
            commonFailure: {
              ar: 'بقاء الفرع مفتوحاً لأسابيع مما يؤدي لتعارضات ضخمة.',
              en: 'Branch drifting for weeks leading to painful merge conflicts.',
            },
          },
          {
            id: 'pr',
            label: {ar: 'فحص Pull Request', en: 'PR Gate & Checks'},
            sublabel: 'CI + Code Review',
            icon: 'fact_check',
            x: 380,
            y: 180,
            role: {
              ar: 'بوابة إلزامية تمنع الدمج في main قبل نجاح الاختبارات ومراجعة مهندس آخر.',
              en: 'Branch protection gate requiring passing CI checks and peer approval.',
            },
            commonFailure: {
              ar: 'السماح بالـ Force Push المباشر على فرع main.',
              en: 'Unprotected main branch allowing unreviewed direct pushes.',
            },
          },
          {
            id: 'main',
            label: {ar: 'الفرع الرئيسي main', en: 'Main Trunk'},
            sublabel: 'Protected · Always Green',
            icon: 'commit',
            x: 660,
            y: 180,
            role: {
              ar: 'مصدر الحقيقة الوحيد؛ كل Commit عليه جاهز للنشر في أي لحظة.',
              en: 'Single source of truth; every commit on main is releasable.',
            },
            commonFailure: {
              ar: 'كسر الفرع الرئيسي مما يعطل الفريق بالكامل.',
              en: 'Broken build on main blocking every engineer from shipping.',
            },
          },
        ],
        edges: [
          {id: 'e-f-pr', from: 'feat', to: 'pr', label: 'Open PR'},
          {id: 'e-pr-m', from: 'pr', to: 'main', label: 'Squash / Rebase Merge'},
        ],
        steps: [
          {
            id: 'git-1',
            title: {ar: '1. إنشاء فرع قصير وعمل Rebase على أحدث main', en: '1. Branch & Rebase onto Latest Main'},
            narration: {
              ar: 'يحدث المطور فرعه بـ git pull --rebase origin main لوضع تعديلاته فوق أحدث تاريخ خطي بدون Merge Commits عشوائية.',
              en: 'Developer runs git rebase origin/main so feature commits sit cleanly atop latest trunk history.',
            },
            activeNodeIds: ['feat'],
            activeEdgeIds: ['e-f-pr'],
            nodeStatuses: {feat: 'active', pr: 'idle', main: 'healthy'},
            metrics: [
              {label: {ar: 'عمر الفرع', en: 'Branch Age'}, value: '6 hours', tone: 'nominal'},
              {label: {ar: 'تعارضات الدمج', en: 'Conflicts'}, value: '0', tone: 'nominal'},
            ],
          },
          {
            id: 'git-2',
            title: {ar: '2. اجتياز بوابة الحماية والدمج في main', en: '2. Pass Branch Protection & Merge'},
            narration: {
              ar: 'بعد نجاح الاختبارات الآلية وموافقة المراجع، يُدمج التعديل ويُطلق وسم الإصدار v1.4.2 تلقائياً.',
              en: 'Once CI checks turn green and review is approved, PR merges cleanly and tags release v1.4.2.',
            },
            activeNodeIds: ['pr', 'main'],
            activeEdgeIds: ['e-pr-m'],
            nodeStatuses: {feat: 'healthy', pr: 'healthy', main: 'healthy'},
            metrics: [
              {label: {ar: 'حالة main', en: 'Main Status'}, value: 'PASSING', tone: 'nominal'},
              {label: {ar: 'الإصدار', en: 'Release Tag'}, value: 'v1.4.2', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@repo:~/app$',
          missionTitle: {ar: 'تنظيف التاريخ وإطلاق Tag إصدار', en: 'Sync Branch & Tag Production Release'},
          scenarioContext: {
            ar: 'تحقق من حالة المستودع، شاهد آخر الـ Commits بشكل مختصر، وأنشئ Tag دلالي v1.4.2.',
            en: 'Inspect git status, view compact commit graph, and create annotated release tag v1.4.2.',
          },
          objectives: [
            {
              id: 'obj-git-log',
              instruction: {ar: 'اعرض رسم الـ Commits بـ git log --oneline', en: 'Inspect compact commit history'},
              hintCommand: 'git log --oneline -n 5',
            },
            {
              id: 'obj-git-tag',
              instruction: {ar: 'أنشئ Tag موثق باسم v1.4.2', en: 'Create annotated tag v1.4.2'},
              hintCommand: 'git tag -a v1.4.2 -m "Release 1.4.2"',
            },
          ],
          virtualFiles: {
            '.gitignore': 'node_modules/\n.env\ndist/\n*.tfstate',
          },
          commands: [
            {
              match: ['git log --oneline -n 5', 'git log --oneline', 'git log'],
              marksObjective: 'obj-git-log',
              output: `8f2c19a (HEAD -> main) feat(checkout): add idempotency key header\n4a91d03 fix(nginx): increase upstream keepalive timeout\n1c77e20 ci: pin trivy scanner to v0.58.1`,
            },
            {
              match: ['git tag -a v1.4.2', 'git tag v1.4.2'],
              marksObjective: 'obj-git-tag',
              output: `Created annotated tag v1.4.2 pointing to 8f2c19a.`,
            },
          ],
        },
        blueprint: {
          filename: '.gitignore',
          language: 'ini',
          summary: {
            ar: 'قواعد منع تسرب الأسرار وملفات الحالة الحساسة داخل مستودع Git.',
            en: 'Essential DevOps .gitignore patterns preventing leaked secrets and Terraform state.',
          },
          code: `# Secrets & local environment
.env
.env.*
!.env.example
*.pem
*.key

# Terraform local state & cache
.terraform/
*.tfstate
*.tfstate.backup
*.tfvars

# Build artifacts
node_modules/
dist/`,
          highlights: [
            {
              lineRange: '8–12',
              title: {ar: 'حماية ملفات Terraform State', en: 'Protect Terraform State'},
              explanation: {
                ar: 'ملفات tfstate قد تحتوي كلمات مرور قواعد البيانات كنص واضح؛ لا ترفعها أبداً إلى Git.',
                en: 'tfstate files often store plaintext DB passwords and secrets—always store them in encrypted remote backends.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-git-1',
            question: {
              ar: 'ماذا يعني كسر الرقم الأوسط في Semantic Versioning (مثلاً من v1.4.2 إلى v1.5.0)؟',
              en: 'In Semantic Versioning, what does incrementing the MINOR version (v1.4.2 → v1.5.0) signify?',
            },
            options: [
              {ar: 'تغيير جذري يكسر التوافق الخلفي (Breaking Change)', en: 'A backwards-incompatible breaking API change'},
              {ar: 'إضافة ميزة جديدة متوافقة مع الإصدارات السابقة', en: 'New backwards-compatible functionality'},
              {ar: 'إصلاح خطأ برمجي بسيط فقط', en: 'A backwards-compatible bug fix only'},
            ],
            correctIndex: 1,
            explanation: {
              ar: 'MAJOR.MINOR.PATCH: الأول للتغييرات الكاسرة، الثاني للميزات الجديدة المتوافقة، والثالث لإصلاح الأعطال.',
              en: 'MAJOR = breaking changes, MINOR = backwards-compatible features, PATCH = bug fixes.',
            },
          },
        ],
      },
      {
        id: 'registries-immutability',
        moduleId: 'git-artifacts',
        number: '02.2',
        title: {
          ar: 'مستودعات الصور والحزم (Immutable Artifacts)',
          en: 'Container Registries & Immutable Tags',
        },
        subtitle: {
          ar: 'لماذا يمنع استخدام وسم :latest في الإنتاج، وكيف نضمن مطابقة النسخة في كل البيئات.',
          en: 'Why :latest tags cause outages and how SHA-256 digests guarantee reproducible deployments.',
        },
        durationMin: 11,
        level: {ar: 'عملي متقدم', en: 'Production Practice'},
        theoryBlocks: [
          {
            heading: {
              ar: 'مشكلة وسم :latest القاتلة',
              en: 'The danger of mutable :latest tags',
            },
            body: {
              ar: 'إذا استخدمت image: myapp:latest في Kubernetes، قد يسحب Node 1 نسخة قديمة من الكاش بينما يسحب Node 2 نسخة جديدة فيها خطأ، ولا يمكنك عمل Rollback موثوق! الحل: البناء مرة واحدة والنشر بوسم Git SHA مثل :8f2c19a أو Digest @sha256.',
              en: 'Mutable tags like :latest cause split-brain deployments where different nodes run different code under the same tag name. Build once, tag with Git SHA, and promote the identical artifact across Staging and Production.',
            },
          },
        ],
        nodes: [
          {
            id: 'build',
            label: {ar: 'بناء الصورة', en: 'CI Image Builder'},
            sublabel: 'sha-8f2c19a',
            icon: 'build_circle',
            x: 120,
            y: 180,
            role: {
              ar: 'يبني الصورة مرة واحدة ويرفق بها بصمة SHA-256 فريدة.',
              en: 'Builds image once and computes an immutable SHA-256 content digest.',
            },
            commonFailure: {
              ar: 'إعادة بناء الصورة في Staging و Production بشكل منفصل مما ينتج حزماً مختلفة.',
              en: 'Rebuilding separate binaries per environment causing "works in staging" bugs.',
            },
          },
          {
            id: 'registry',
            label: {ar: 'سجل الصور Registry', en: 'Container Registry'},
            sublabel: 'ECR / GHCR',
            icon: 'inventory_2',
            x: 390,
            y: 180,
            role: {
              ar: 'يخزن الطبقات Layers ويمنع استبدال الوسوم المرفوعة (Tag Immutability).',
              en: 'Stores image layers with tag immutability and vulnerability scan metadata.',
            },
            commonFailure: {
              ar: 'تراكم آلاف الصور القديمة دون Lifecycle Policy.',
              en: 'Unbounded storage bills without artifact retention policies.',
            },
          },
          {
            id: 'prod',
            label: {ar: 'بيئة الإنتاج', en: 'Production Cluster'},
            sublabel: '@sha256:9d4a...',
            icon: 'deployed_code',
            x: 680,
            y: 180,
            role: {
              ar: 'يسحب نفس الصورة المختبرة في Staging بالبصمة الدقيقة.',
              en: 'Pulls the exact verified digest that passed staging tests.',
            },
            commonFailure: {
              ar: 'نقص imagePullSecrets فيفشل سحب الصورة الخاصة.',
              en: 'Missing registry credentials causing ErrImagePull.',
            },
          },
        ],
        edges: [
          {id: 'e-b-r', from: 'build', to: 'registry', label: 'docker push :8f2c19a'},
          {id: 'e-r-p', from: 'registry', to: 'prod', label: 'Pull @sha256'},
        ],
        steps: [
          {
            id: 'reg-1',
            title: {ar: '1. رفع الصورة ببصمة ثابتة', en: '1. Push Immutable SHA Tag'},
            narration: {
              ar: 'يرفع الـ CI الصورة بالوسم ghcr.io/org/api:8f2c19a وتمنع سياسة المستودع تعديل هذا الوسم لاحقاً.',
              en: 'CI pushes ghcr.io/org/api:8f2c19a. Registry immutability rejects any overwrite of that tag.',
            },
            activeNodeIds: ['build', 'registry'],
            activeEdgeIds: ['e-b-r'],
            nodeStatuses: {build: 'healthy', registry: 'active', prod: 'idle'},
            metrics: [
              {label: {ar: 'الوسم', en: 'Tag'}, value: '8f2c19a', tone: 'nominal'},
              {label: {ar: 'قابلية التعديل', en: 'Immutability'}, value: 'LOCKED', tone: 'nominal'},
            ],
          },
          {
            id: 'reg-2',
            title: {ar: '2. نشر نفس الـ Artifact للإنتاج', en: '2. Promote Exact Digest to Production'},
            narration: {
              ar: 'بدلاً من إعادة البناء، يسحب الإنتاج نفس الـ Digest المجرب؛ وإذا ظهر خلل يكون Rollback فورياً.',
              en: 'Production pulls the exact SHA-256 digest tested in staging, guaranteeing deterministic rollbacks.',
            },
            activeNodeIds: ['registry', 'prod'],
            activeEdgeIds: ['e-r-p'],
            nodeStatuses: {build: 'healthy', registry: 'healthy', prod: 'healthy'},
            metrics: [
              {label: {ar: 'تطابق النسخة', en: 'Parity'}, value: '100% Exact', tone: 'nominal'},
              {label: {ar: 'زمن Rollback', en: 'Rollback'}, value: '< 15s', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@ci-runner:~$',
          missionTitle: {ar: 'وسم ورفع صورة برقم الـ Commit', en: 'Tag and Inspect Immutable Image Digest'},
          scenarioContext: {
            ar: 'نفّذ أوامر Docker لوسم الصورة برقم الـ Commit ثم استعرض الـ Digest الخاص بها.',
            en: 'Tag an image with its Git SHA and inspect the immutable RepoDigest.',
          },
          objectives: [
            {
              id: 'obj-tag',
              instruction: {ar: 'وسم الصورة بـ 8f2c19a', en: 'Tag image with git commit SHA 8f2c19a'},
              hintCommand: 'docker tag api:build ghcr.io/acme/api:8f2c19a',
            },
            {
              id: 'obj-inspect',
              instruction: {ar: 'اعرض بصمات الصور المرفوعة', en: 'Inspect image RepoDigests'},
              hintCommand: 'docker images --digests',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['docker tag api:build ghcr.io/acme/api:8f2c19a', 'docker tag'],
              marksObjective: 'obj-tag',
              output: `Tagged ghcr.io/acme/api:8f2c19a successfully.`,
            },
            {
              match: ['docker images --digests', 'docker inspect'],
              marksObjective: 'obj-inspect',
              output: `REPOSITORY            TAG       DIGEST                                                                    SIZE\nghcr.io/acme/api      8f2c19a   sha256:9d4a7c82e14f6a0b913c2a44e8871234567890abcdef1234567890abcdef1234   84.2MB`,
            },
          ],
        },
        blueprint: {
          filename: 'ecr-lifecycle.json',
          language: 'json',
          summary: {
            ar: 'سياسة تنظيف تلقائي لصور Docker القديمة في AWS ECR مع إبقاء آخر 20 نسخة إنتاج.',
            en: 'Registry lifecycle policy retaining the latest 20 production images while pruning untagged layers.',
          },
          code: `{
  "rules": [
    {
      "rulePriority": 1,
      "description": "Expire untagged intermediate images after 3 days",
      "selection": { "tagStatus": "untagged", "countType": "sinceImagePushed", "countUnit": "days", "countNumber": 3 },
      "action": { "type": "expire" }
    },
    {
      "rulePriority": 2,
      "description": "Keep last 20 tagged images",
      "selection": { "tagStatus": "any", "countType": "imageCountMoreThan", "countNumber": 20 },
      "action": { "type": "expire" }
    }
  ]
}`,
          highlights: [
            {
              lineRange: '3–7',
              title: {ar: 'حذف الصور اليتيمة (Untagged)', en: 'Prune Untagged Images'},
              explanation: {
                ar: 'يمنع تضخم فاتورة التخزين دون المساس بأي نسخة منشورة في الإنتاج.',
                en: 'Prevents registry storage bloat from intermediate builds without affecting active releases.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-reg-1',
            question: {
              ar: 'ما الميزة الأساسية لنشر الحاويات بالاعتماد على @sha256 digest بدلاً من :latest؟',
              en: 'What is the main reliability benefit of deploying by @sha256 digest instead of :latest?',
            },
            options: [
              {ar: 'تقليل حجم الصورة إلى النصف', en: 'It cuts image size in half'},
              {ar: 'ضمان تشغيل نفس البايتات بالضبط في كل Node ومنع التغيير الصامت', en: 'Guarantees identical bytes across every node and prevents silent overwrites'},
            ],
            correctIndex: 1,
            explanation: {
              ar: 'بصمة SHA-256 مرتبطة بمحتوى الطبقات نفسه؛ أي تغيير ولو لبت واحد يغير البصمة بالكامل.',
              en: 'SHA-256 digests are content-addressable; changing even a single byte changes the digest.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'docker-containers',
    order: '03',
    title: {
      ar: 'Docker والحاويات من الداخل',
      en: 'Docker & Container Internals',
    },
    summary: {
      ar: 'افهم الفرق بين الـ VM والحاوية عبر Namespaces و Cgroups، واحترف Multi-Stage Dockerfiles.',
      en: 'Master Linux Namespaces, Cgroups, OverlayFS layers, Multi-Stage Dockerfiles, and Compose networks.',
    },
    lessons: [
      {
        id: 'docker-internals',
        moduleId: 'docker-containers',
        number: '03.1',
        title: {
          ar: 'كيف تعمل الحاوية؟ Namespaces و Cgroups و OverlayFS',
          en: 'Inside a Container: Namespaces, Cgroups & Layers',
        },
        subtitle: {
          ar: 'الحاوية ليست جهازا افتراضيا مصغرا—بل عملية Linux معزولة تشارك النواة.',
          en: 'A container is not a mini VM—it is an isolated Linux process sharing the host kernel.',
        },
        durationMin: 15,
        level: {ar: 'أساسي حرج', en: 'Core Foundation'},
        theoryBlocks: [
          {
            heading: {
              ar: 'الركائز الثلاث للحاوية في لينكس',
              en: 'The 3 Linux kernel primitives powering Docker',
            },
            body: {
              ar: '1) Namespaces: تعطي العملية رؤية معزولة للـ PID والشبكة والملفات فلا ترى باقي السيرفر. 2) Cgroups: تحدد سقف الـ CPU والذاكرة حتى لا تلتهم حاوية واحدة موارد السيرفر. 3) OverlayFS: تجمع طبقات الصورة للقراءة فقط وتضيف طبقة قابلة للكتابة فوقها.',
              en: '1) Namespaces isolate what a process can see (PIDs, network, mounts). 2) Cgroups limit what it can use (CPU, RAM). 3) OverlayFS stacks read-only image layers beneath a thin copy-on-write container layer.',
            },
          },
        ],
        nodes: [
          {
            id: 'cli',
            label: {ar: 'عميل Docker CLI', en: 'Docker CLI / Daemon'},
            sublabel: 'containerd + runc',
            icon: 'terminal',
            x: 110,
            y: 180,
            role: {
              ar: 'يترجم أمر docker run إلى استدعاءات لـ containerd و runc لإنشاء الحاوية.',
              en: 'Translates docker run into containerd/runc OCI runtime calls.',
            },
            commonFailure: {
              ar: 'توقف docker.sock أو امتلاء /var/lib/docker.',
              en: 'Disk exhaustion in /var/lib/docker halting all container starts.',
            },
          },
          {
            id: 'overlay',
            label: {ar: 'طبقات OverlayFS', en: 'OverlayFS Layers'},
            sublabel: 'Read-Only + RW Layer',
            icon: 'layers',
            x: 370,
            y: 95,
            role: {
              ar: 'تشارك الطبقات المشتركة بين الحاويات وتفقد طبقة الكتابة عند حذف الحاوية ما لم تستخدم Volume.',
              en: 'Shares base image layers across containers; ephemeral RW layer vanishes on container removal.',
            },
            commonFailure: {
              ar: 'تخزين ملفات المستخدمين داخل الحاوية بدون Volume فتضيع عند التحديث.',
              en: 'Storing stateful DB files in the ephemeral RW layer instead of a Volume.',
            },
          },
          {
            id: 'ns',
            label: {ar: 'العزل Namespaces', en: 'Linux Namespaces'},
            sublabel: 'PID · NET · MNT',
            icon: 'shield',
            x: 370,
            y: 265,
            role: {
              ar: 'تجعل التطبيق يظن أنه PID 1 في جهاز مستقل ببطاقة شبكة خاصة eth0.',
              en: 'Gives the process its own PID 1 tree, virtual eth0 interface, and root mount.',
            },
            commonFailure: {
              ar: 'تشغيل التطبيق كـ root داخل الحاوية مما يسهل الاختراق.',
              en: 'Running container processes as UID 0 (root) without user namespace mapping.',
            },
          },
          {
            id: 'cgroups',
            label: {ar: 'حدود الموارد Cgroups', en: 'Cgroups v2 Limits'},
            sublabel: '--memory 512m --cpus 1',
            icon: 'speed',
            x: 660,
            y: 180,
            role: {
              ar: 'تمنع "الجار المزعج" (Noisy Neighbor) من استهلاك كامل ذاكرة السيرفر.',
              en: 'Enforces hard CPU throttling and memory limits per container.',
            },
            commonFailure: {
              ar: 'ترك الحاويات بدون حدود فيقتل الـ OOM Killer قاعدة البيانات المجاورة.',
              en: 'Unbounded containers starving co-located services on the same host.',
            },
          },
        ],
        edges: [
          {id: 'e-c-ov', from: 'cli', to: 'overlay', label: 'Mount Image'},
          {id: 'e-c-ns', from: 'cli', to: 'ns', label: 'clone() Syscall'},
          {id: 'e-ns-cg', from: 'ns', to: 'cgroups', label: 'Attach PID'},
          {id: 'e-ov-cg', from: 'overlay', to: 'cgroups', label: 'Isolated Container'},
        ],
        steps: [
          {
            id: 'dk-1',
            title: {ar: '1. تركيب طبقات الصورة (OverlayFS)', en: '1. Stack Read-Only Layers + Ephemeral RW'},
            narration: {
              ar: 'بدلاً من نسخ 200MB لكل حاوية، يركب Docker طبقات الصورة للقراءة فقط ويضيف طبقة كتابة رفيعة في أجزاء من الثانية.',
              en: 'Instead of copying 200MB per instance, OverlayFS mounts shared read-only layers and adds a thin writable upper layer in milliseconds.',
            },
            activeNodeIds: ['cli', 'overlay'],
            activeEdgeIds: ['e-c-ov'],
            nodeStatuses: {cli: 'active', overlay: 'healthy', ns: 'idle', cgroups: 'idle'},
            metrics: [
              {label: {ar: 'زمن الإقلاع', en: 'Boot Time'}, value: '45 ms', tone: 'nominal'},
              {label: {ar: 'استهلاك القرص الإضافي', en: 'RW Overhead'}, value: '0.4 MB', tone: 'nominal'},
            ],
          },
          {
            id: 'dk-2',
            title: {ar: '2. عزل النطاقات وتطبيق حدود Cgroups', en: '2. Isolate Namespaces & Enforce Cgroups'},
            narration: {
              ar: 'ينشئ runc العملية داخل Namespaces معزولة ويربطها بـ Cgroups لتقييد الذاكرة بـ 512MB.',
              en: 'runc spawns the process inside isolated PID/NET namespaces and attaches it to cgroups enforcing 512MB RAM.',
            },
            activeNodeIds: ['ns', 'cgroups'],
            activeEdgeIds: ['e-c-ns', 'e-ns-cg', 'e-ov-cg'],
            nodeStatuses: {cli: 'healthy', overlay: 'healthy', ns: 'healthy', cgroups: 'healthy'},
            metrics: [
              {label: {ar: 'PID داخل الحاوية', en: 'Container PID'}, value: '1', tone: 'nominal'},
              {label: {ar: 'حد الذاكرة', en: 'Cgroup Cap'}, value: '512 MB', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@docker-host:~$',
          missionTitle: {ar: 'تشغيل حاوية بحدود موارد وفحصها', en: 'Run a Resource-Bounded Container & Inspect Limits'},
          scenarioContext: {
            ar: 'شغّل حاوية Nginx بحدود ذاكرة 256MB، ثم افحص استهلاكها الحي وسجلاتها.',
            en: 'Launch a memory-bounded container, stream live cgroup stats, and inspect logs.',
          },
          objectives: [
            {
              id: 'obj-dk-run',
              instruction: {ar: 'شغّل حاوية محدودة الذاكرة بـ 256m', en: 'Run container with --memory=256m'},
              hintCommand: 'docker run -d --name web --memory=256m -p 8080:80 nginx:1.25-alpine',
            },
            {
              id: 'obj-dk-stats',
              instruction: {ar: 'راقب استهلاك CPU و RAM عبر docker stats', en: 'Inspect live cgroup usage with docker stats'},
              hintCommand: 'docker stats --no-stream',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['docker run -d --name web --memory=256m', 'docker run'],
              marksObjective: 'obj-dk-run',
              output: `a94c2f81e0b41298d73041ac19283746550192837465`,
            },
            {
              match: ['docker stats --no-stream', 'docker stats'],
              marksObjective: 'obj-dk-stats',
              output: `CONTAINER ID   NAME   CPU %   MEM USAGE / LIMIT   MEM %   NET I/O\na94c2f81e0b4   web    0.12%   8.4MiB / 256MiB     3.28%   1.2kB / 0B`,
            },
          ],
        },
        blueprint: {
          filename: 'docker-run-hardened.sh',
          language: 'bash',
          summary: {
            ar: 'تشغيل حاوية آمنة في الإنتاج مع نظام ملفات للقراءة فقط وتقليل الصلاحيات.',
            en: 'Hardened container runtime flags dropping Linux capabilities and bounding resources.',
          },
          code: `docker run -d \\
  --name orders-api \\
  --memory=512m \\
  --cpus="1.0" \\
  --read-only \\
  --cap-drop=ALL \\
  --security-opt=no-new-privileges:true \\
  -v orders_tmp:/tmp \\
  ghcr.io/acme/orders:8f2c19a`,
          highlights: [
            {
              lineRange: '5–7',
              title: {ar: 'تقليص صلاحيات الحاوية', en: 'Drop Capabilities & Read-Only Root'},
              explanation: {
                ar: 'إسقاط جميع Linux Capabilities ومنع الكتابة على نظام الملفات يحبط أغلب هجمات الاختراق.',
                en: 'Dropping ALL Linux capabilities and mounting rootfs read-only stops post-exploit tampering.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-dk-1',
            question: {
              ar: 'أين تضيع البيانات المكتوبة داخل الحاوية (مثل مجلد /uploads بدون Volume) عند تنفيذ docker rm؟',
              en: 'Why are files written inside /uploads (without a Volume) lost when running docker rm?',
            },
            options: [
              {ar: 'لأنها كُتبت في طبقة Read-Write المؤقتة المرتبطة بدورة حياة الحاوية', en: 'Because they were stored in the ephemeral container read-write layer'},
              {ar: 'لأن Cgroups تمسح القرص كل دقيقة', en: 'Because Cgroups wipe disk space every minute'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'أي بيانات دائمة يجب وضعها في Volume أو قاعدة بيانات خارجية لأن طبقة الكتابة تُحذف مع الحاوية.',
              en: 'Persistent data must always live in a Docker Volume, bind mount, or external database.',
            },
          },
        ],
      },
      {
        id: 'dockerfile-multistage',
        moduleId: 'docker-containers',
        number: '03.2',
        title: {
          ar: 'احتراف Multi-Stage Dockerfiles وكاش الطبقات',
          en: 'Multi-Stage Dockerfiles & Layer Caching',
        },
        subtitle: {
          ar: 'تقليص حجم الصورة من 1.1GB إلى 28MB وتأمينها بمستخدم غير Root.',
          en: 'Shrink production images from 1.1GB to 28MB while optimizing build cache and non-root security.',
        },
        durationMin: 14,
        level: {ar: 'عملي حرج', en: 'Core Practical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'قاعدة ترتيب التعليمات وكاش الطبقات',
              en: 'Layer Ordering & Cache Invalidation',
            },
            body: {
              ar: 'Docker يخزن نتيجة كل سطر في الكاش. إذا نسخت الكود المصدري قبل تثبيت المكتبات (COPY . . قبل npm ci)، فسيتكسر الكاش ويعيد تحميل الإنترنت كله مع كل تغيير حرف في الكود! انسخ package.json وثبت المكتبات أولاً، ثم انسخ الكود.',
              en: 'Docker caches each instruction layer. Copying source code before installing dependencies invalidates cache on every single commit. Always copy lockfiles and install dependencies before copying source code.',
            },
          },
        ],
        nodes: [
          {
            id: 'stage1',
            label: {ar: 'مرحلة البناء Builder', en: 'Stage 1: Builder'},
            sublabel: 'node:22-alpine (420MB)',
            icon: 'construction',
            x: 130,
            y: 180,
            role: {
              ar: 'تحتوي أدوات التجميع والـ Compilers لبناء الكود وإنتاج ملفات dist.',
              en: 'Contains compilers, SDKs, and devDependencies to compile production bundle.',
            },
            commonFailure: {
              ar: 'شحن أدوات البناء وملفات .git إلى الإنتاج مما يضاعف الحجم والثغرات.',
              en: 'Shipping compilers and source secrets into final production image.',
            },
          },
          {
            id: 'copy-art',
            label: {ar: 'نسخ المخرجات فقط', en: 'COPY --from=builder'},
            sublabel: '/app/dist only',
            icon: 'content_copy',
            x: 410,
            y: 180,
            role: {
              ar: 'ينقل الملفات المجمّعة فقط من مرحلة البناء متجاهلاً المترجمات وملفات التطوير.',
              en: 'Transfers solely compiled binaries/bundles, discarding all build toolchains.',
            },
            commonFailure: {
              ar: 'نسيان ملف .dockerignore فيُنسخ مجلد node_modules المحلي.',
              en: 'Missing .dockerignore causing host node_modules and .env leaks.',
            },
          },
          {
            id: 'stage2',
            label: {ar: 'مرحلة الإنتاج Runtime', en: 'Stage 2: Distroless'},
            sublabel: 'non-root · 28MB',
            icon: 'verified',
            x: 690,
            y: 180,
            role: {
              ar: 'صورة خفيفة جداً بدون Shell أو أدوات زائدة وتعمل بمستخدم USER nonroot.',
              en: 'Minimal runtime image without shell/curl bloat running as non-root UID.',
            },
            commonFailure: {
              ar: 'انخفاض سرعة السحب (Pull Time) في Kubernetes إذا كانت الصورة 1.2GB.',
              en: 'Slow pod startup and autoscaling when images exceed 1GB.',
            },
          },
        ],
        edges: [
          {id: 'e-s1-cp', from: 'stage1', to: 'copy-art', label: 'Compile Binary'},
          {id: 'e-cp-s2', from: 'copy-art', to: 'stage2', label: '97% Smaller'},
        ],
        steps: [
          {
            id: 'ms-1',
            title: {ar: '1. تثبيت المكتبات واستغلال الكاش', en: '1. Lockfile-First Dependency Caching'},
            narration: {
              ar: 'ينفذ Docker أمر npm ci بناءً على package-lock.json فقط، فيبقى الكاش صالحاً لأسابيع ما لم تتغير المكتبات.',
              en: 'COPY package*.json && npm ci hits cache across 95% of builds unless dependencies actually change.',
            },
            activeNodeIds: ['stage1'],
            activeEdgeIds: ['e-s1-cp'],
            nodeStatuses: {stage1: 'active', 'copy-art': 'idle', stage2: 'idle'},
            metrics: [
              {label: {ar: 'حجم Builder', en: 'Builder Size'}, value: '420 MB', tone: 'warning'},
              {label: {ar: 'زمن الكاش', en: 'Cached Build'}, value: '4 sec', tone: 'nominal'},
            ],
          },
          {
            id: 'ms-2',
            title: {ar: '2. إنتاج صورة Distroless بمستخدم آمن', en: '2. Produce Minimal Non-Root Runtime'},
            narration: {
              ar: 'المرحلة النهائية تأخذ مخرجات البناء فقط وتعمل بمستخدم غير root بحجم 28MB وعدد ثغرات شبه صفري.',
              en: 'Final stage copies compiled output only, runs as non-root user, and slashes image size by 93%.',
            },
            activeNodeIds: ['copy-art', 'stage2'],
            activeEdgeIds: ['e-cp-s2'],
            nodeStatuses: {stage1: 'healthy', 'copy-art': 'healthy', stage2: 'healthy'},
            metrics: [
              {label: {ar: 'الحجم النهائي', en: 'Final Size'}, value: '28 MB', tone: 'nominal'},
              {label: {ar: 'ثغرات حرجة', en: 'Critical CVEs'}, value: '0', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@build:~/orders-api$',
          missionTitle: {ar: 'بناء وفحص صورة Multi-Stage', en: 'Build Multi-Stage Image & Verify User'},
          scenarioContext: {
            ar: 'ابنِ الصورة من الـ Dockerfile وتحقق من حجمها والمستخدم الافتراضي بداخلها.',
            en: 'Build the multi-stage Dockerfile, compare size, and verify non-root UID execution.',
          },
          objectives: [
            {
              id: 'obj-build',
              instruction: {ar: 'ابنِ الصورة بالوسم orders-api:v1', en: 'Build image tagged orders-api:v1'},
              hintCommand: 'docker build -t orders-api:v1 .',
            },
            {
              id: 'obj-whoami',
              instruction: {ar: 'تحقق من هوية المستخدم داخل الحاوية', en: 'Verify non-root user inside container'},
              hintCommand: 'docker run --rm orders-api:v1 whoami',
            },
          ],
          virtualFiles: {
            Dockerfile: `FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine AS runtime\nWORKDIR /app\nRUN addgroup -S app && adduser -S app -G app\nCOPY --from=builder /app/dist ./dist\nCOPY --from=builder /app/node_modules ./node_modules\nUSER app\nCMD ["node", "dist/server.js"]`,
            '.dockerignore': 'node_modules\n.git\n.env\ndist',
          },
          commands: [
            {
              match: ['docker build -t orders-api:v1 .', 'docker build'],
              marksObjective: 'obj-build',
              output: `[+] Building 6.2s (11/11) FINISHED\n => [builder 4/6] RUN npm ci (CACHED)\n => [runtime 3/4] COPY --from=builder /app/dist ./dist\n => exporting to image\n => naming to docker.io/library/orders-api:v1`,
            },
            {
              match: ['docker run --rm orders-api:v1 whoami', 'whoami'],
              marksObjective: 'obj-whoami',
              output: `app`,
            },
          ],
        },
        blueprint: {
          filename: 'Dockerfile',
          language: 'dockerfile',
          summary: {
            ar: 'نموذج Multi-Stage Dockerfile قياسي للإنتاج يجمع بين السرعة والأمان والحجم الصغير.',
            en: 'Production multi-stage Dockerfile optimized for layer caching and least privilege.',
          },
          code: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder --chown=app:app /app/dist ./dist
COPY --from=builder --chown=app:app /app/node_modules ./node_modules
USER app
EXPOSE 8080
CMD ["node", "dist/server.js"]`,
          highlights: [
            {
              lineRange: '3–4',
              title: {ar: 'npm ci بدل npm install', en: 'Deterministic npm ci'},
              explanation: {
                ar: 'npm ci يلتزم حرفياً بـ package-lock.json ويمنع تثبيت نسخ غير متوقعة في الإنتاج.',
                en: 'npm ci installs strictly from the lockfile, ensuring repeatable CI builds.',
              },
            },
            {
              lineRange: '12–15',
              title: {ar: 'تشغيل بدون صلاحيات Root', en: 'Non-Root Runtime User'},
              explanation: {
                ar: 'أمر USER app يضمن عدم امتلاك العملية لصلاحيات النظام الأساسية.',
                en: 'Switching to USER app satisfies Kubernetes PodSecurity standards.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-ms-1',
            question: {
              ar: 'لماذا نضع COPY package*.json ثم RUN npm ci قبل COPY . . في الـ Dockerfile؟',
              en: 'Why do we place COPY package*.json and RUN npm ci before COPY . .?',
            },
            options: [
              {ar: 'للحفاظ على كاش طبقة المكتبات وعدم إعادة تنزيلها عند تعديل كود التطبيق', en: 'To preserve dependency layer cache when only application source code changes'},
              {ar: 'لأن Docker يرفض نسخ الكود قبل package.json', en: 'Because Docker forbids copying source files first'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'أي تغيير في طبقة يكسر الكاش لكل الطبقات التي تليها، لذا نرتب الطبقات من الأقل تغيراً إلى الأكثر تغيراً.',
              en: 'Cache invalidation cascades downward; placing stable dependency steps before volatile source files maximizes cache hits.',
            },
          },
        ],
      },
      {
        id: 'docker-compose-net',
        moduleId: 'docker-containers',
        number: '03.3',
        title: {
          ar: 'شبكات Docker Compose والـ Healthchecks',
          en: 'Docker Compose Networking & Healthchecks',
        },
        subtitle: {
          ar: 'كيف تتواصل الحاويات بالاسم عبر DNS الداخلي وتتجنب فشل الاتصال قبل جاهزية قاعدة البيانات.',
          en: 'Connect services via embedded DNS and wait for database readiness with depends_on conditions.',
        },
        durationMin: 12,
        level: {ar: 'عملي', en: 'Practical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'فخ depends_on بدون condition: service_healthy',
              en: 'The depends_on startup race condition',
            },
            body: {
              ar: 'استخدام depends_on وحده ينتظر بدء تشغيل حاوية Postgres فقط، لكنه لا ينتظر جاهزيتها لاستقبال اتصالات SQL! لهذا نربط healthcheck (مثل pg_isready) مع condition: service_healthy.',
              en: 'Plain depends_on only waits for the container process to start, not for Postgres to finish recovery and accept connections. Pairing healthcheck with service_healthy eliminates startup crashes.',
            },
          },
        ],
        nodes: [
          {
            id: 'api',
            label: {ar: 'حاوية API', en: 'API Service'},
            sublabel: 'depends_on: healthy',
            icon: 'api',
            x: 130,
            y: 180,
            role: {
              ar: 'تتصل بقاعدة البيانات باستخدام اسم الخدمة "db" بدلاً من localhost.',
              en: 'Connects to Postgres using service hostname "db" rather than localhost.',
            },
            commonFailure: {
              ar: 'استخدام localhost:5432 داخل الحاوية فيحاول الاتصال بنفسه ويفشل.',
              en: 'Using localhost inside a container routes to the container itself, not the DB.',
            },
          },
          {
            id: 'dns-net',
            label: {ar: 'شبكة Bridge الداخلية', en: 'Docker Bridge DNS'},
            sublabel: '127.0.0.11',
            icon: 'router',
            x: 400,
            y: 180,
            role: {
              ar: 'محرك DNS المدمج في Docker يترجم اسم "db" إلى الـ IP الداخلي للحاوية.',
              en: 'Embedded Docker DNS at 127.0.0.11 resolves service names to bridge IPs.',
            },
            commonFailure: {
              ar: 'وضع الحاويات في شبكات معزولة مختلفة بدون ربط مشترك.',
              en: 'Placing services on separate networks breaks service name discovery.',
            },
          },
          {
            id: 'db',
            label: {ar: 'قاعدة البيانات Postgres', en: 'Postgres DB'},
            sublabel: 'pg_isready · Vol',
            icon: 'storage',
            x: 680,
            y: 180,
            role: {
              ar: 'تخزن البيانات في Named Volume وتبلغ Docker بجاهزيتها عبر Healthcheck.',
              en: 'Persists data in a named volume and reports readiness via pg_isready.',
            },
            commonFailure: {
              ar: 'نسيان Volume فتمسح القاعدة عند docker compose down.',
              en: 'Missing named volume wipes database state on container recreate.',
            },
          },
        ],
        edges: [
          {id: 'e-a-dn', from: 'api', to: 'dns-net', label: 'Resolve "db"'},
          {id: 'e-dn-db', from: 'dns-net', to: 'db', label: 'TCP :5432'},
        ],
        steps: [
          {
            id: 'cmp-1',
            title: {ar: '1. انتظار جاهزية قاعدة البيانات', en: '1. Wait for Postgres Healthcheck'},
            narration: {
              ar: 'تبدأ حاوية db أولاً وتتحقق من pg_isready كل 5 ثوانٍ حتى تصبح healthy قبل بدء API.',
              en: 'db starts first and runs pg_isready; API remains paused until db transitions from starting to healthy.',
            },
            activeNodeIds: ['db'],
            activeEdgeIds: [],
            nodeStatuses: {api: 'idle', 'dns-net': 'idle', db: 'active'},
            metrics: [
              {label: {ar: 'حالة DB', en: 'DB Health'}, value: 'healthy', tone: 'nominal'},
              {label: {ar: 'حالة API', en: 'API State'}, value: 'waiting -> start', tone: 'neutral'},
            ],
          },
          {
            id: 'cmp-2',
            title: {ar: '2. الاتصال عبر اسم الخدمة في الشبكة الخاصة', en: '2. Service Discovery over Bridge Network'},
            narration: {
              ar: 'تطلب API الاتصال بـ postgres://db:5432، فيترجمه Docker DNS إلى 172.18.0.2 ويتصل بنجاح.',
              en: 'API connects to db:5432; Docker DNS resolves "db" across the isolated bridge network.',
            },
            activeNodeIds: ['api', 'dns-net', 'db'],
            activeEdgeIds: ['e-a-dn', 'e-dn-db'],
            nodeStatuses: {api: 'healthy', 'dns-net': 'healthy', db: 'healthy'},
            metrics: [
              {label: {ar: 'حالة الشبكة', en: 'Network'}, value: 'app_internal', tone: 'nominal'},
              {label: {ar: 'اتصال SQL', en: 'DB Connection'}, value: 'CONNECTED', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@local:~/stack$',
          missionTitle: {ar: 'تشغيل بيئة Multi-Container وفحصها', en: 'Boot Compose Stack & Verify DNS'},
          scenarioContext: {
            ar: 'شغّل الخدمات من docker-compose.yml وتأكد من حالة الـ Healthcheck.',
            en: 'Start the Compose stack in detached mode and inspect service health status.',
          },
          objectives: [
            {
              id: 'obj-up',
              instruction: {ar: 'شغّل الخدمات في الخلفية بـ docker compose up -d', en: 'Start services with docker compose up -d'},
              hintCommand: 'docker compose up -d',
            },
            {
              id: 'obj-ps',
              instruction: {ar: 'تحقق من الحالة الصحية للحاويات بـ docker compose ps', en: 'Check container health with docker compose ps'},
              hintCommand: 'docker compose ps',
            },
          ],
          virtualFiles: {
            'docker-compose.yml': `services:\n  db:\n    image: postgres:16-alpine\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U postgres"]\n      interval: 5s\n  api:\n    build: .\n    depends_on:\n      db:\n        condition: service_healthy`,
          },
          commands: [
            {
              match: ['docker compose up -d', 'docker-compose up -d'],
              marksObjective: 'obj-up',
              output: `[+] Running 3/3\n ✔ Network stack_app_net  Created\n ✔ Container stack-db-1   Healthy\n ✔ Container stack-api-1  Started`,
            },
            {
              match: ['docker compose ps', 'docker-compose ps'],
              marksObjective: 'obj-ps',
              output: `NAME          IMAGE                STATUS                    PORTS\nstack-db-1    postgres:16-alpine   Up 18 seconds (healthy)   5432/tcp\nstack-api-1   stack-api            Up 12 seconds             0.0.0.0:8080->8080/tcp`,
            },
          ],
        },
        blueprint: {
          filename: 'docker-compose.yml',
          language: 'yaml',
          summary: {
            ar: 'ملف Compose متكامل مع شبكة معزولة، Volume دائم، و Healthcheck.',
            en: 'Complete Docker Compose manifest with isolated network, persistent volume, and healthcheck.',
          },
          code: `services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: orders
      POSTGRES_USER: app
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d orders"]
      interval: 5s
      timeout: 3s
      retries: 5
    networks:
      - app_net

  api:
    build: .
    ports:
      - "8080:8080"
    depends_on:
      db:
        condition: service_healthy
    networks:
      - app_net

volumes:
  pg_data:

networks:
  app_net:`,
          highlights: [
            {
              lineRange: '10–14',
              title: {ar: 'فحص جاهزية فعلي', en: 'True Readiness Check'},
              explanation: {
                ar: 'pg_isready يتأكد أن Postgres جاهز لقبول استعلامات SQL قبل انطلاق خدمة الـ API.',
                en: 'pg_isready confirms Postgres is accepting connections before dependent services launch.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-cmp-1',
            question: {
              ar: 'ماذا تضع في متغير DB_HOST داخل حاوية الـ API للوصول إلى خدمة اسمها db في نفس ملف Compose؟',
              en: 'What hostname should the API container use in DB_HOST to reach a service named "db" in Docker Compose?',
            },
            options: [
              {ar: 'localhost', en: 'localhost'},
              {ar: 'db (اسم الخدمة نفسه)', en: 'db (the Compose service name)'},
            ],
            correctIndex: 1,
            explanation: {
              ar: 'Docker يوفر DNS داخلي يحول اسم الخدمة مباشرة إلى عنوان الـ IP الداخلي الخاص بها.',
              en: 'Docker Compose embedded DNS automatically resolves service names to their current container IP.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'cicd-pipelines',
    order: '04',
    title: {
      ar: 'خطوط CI/CD واستراتيجيات النشر',
      en: 'CI/CD Pipelines & Deployment Strategies',
    },
    summary: {
      ar: 'أتمتة الاختبار، الفحص الأمني، البناء، والنشر الآمن بدون توقف عبر Blue-Green و Canary.',
      en: 'Automate lint, tests, SAST/image scanning, and zero-downtime releases via Blue-Green and Canary.',
    },
    lessons: [
      {
        id: 'cicd-anatomy',
        moduleId: 'cicd-pipelines',
        number: '04.1',
        title: {
          ar: 'تشريح خط CI/CD: من الـ Push إلى الإنتاج',
          en: 'Anatomy of a Production CI/CD Pipeline',
        },
        subtitle: {
          ar: 'تصميم Pipeline سريع يفشل مبكراً عند الأخطاء ويمنع وصول الثغرات للإنتاج.',
          en: 'Design fail-fast pipelines combining unit tests, security gates, image signing, and CD.',
        },
        durationMin: 15,
        level: {ar: 'جوهري للوظيفة', en: 'Job-Critical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'مبدأ Fail Fast وبوابات الجودة (Quality Gates)',
              en: 'Fail-Fast Ordering & Quality Gates',
            },
            body: {
              ar: 'ضع المراحل الأسرع أولاً: Lint و Unit Tests تستغرق 30 ثانية، بينما بناء Docker وفحص Trivy يستغرق دقائق. إذا فشل اختبار الوحدة، أوقف الـ Pipeline فوراً لتوفير وقت المطورين وتكلفة الـ Runners.',
              en: 'Place fast checks first: lint and unit tests take seconds, whereas Docker builds and E2E suites take minutes. Failing fast saves runner compute and accelerates developer feedback.',
            },
          },
        ],
        nodes: [
          {
            id: 'git',
            label: {ar: 'دفع الكود Git Push', en: 'Git Push / PR'},
            sublabel: 'Webhook Trigger',
            icon: 'code',
            x: 95,
            y: 180,
            role: {
              ar: 'يطلق الـ Workflow تلقائياً عند كل Pull Request أو Merge لفرع main.',
              en: 'Triggers GitHub Actions / GitLab CI runner on PR or trunk merge.',
            },
            commonFailure: {
              ar: 'تشغيل النشر على Pull Requests مفتوحة من فروع خارجية.',
              en: 'Exposing production secrets to untrusted fork PRs.',
            },
          },
          {
            id: 'test',
            label: {ar: 'الاختبار والتحليل', en: 'Lint & Unit Tests'},
            sublabel: 'Fail Fast (<45s)',
            icon: 'rule',
            x: 300,
            y: 100,
            role: {
              ar: 'يتحقق من جودة الكود والاختبارات الآلية قبل استهلاك وقت البناء.',
              en: 'Validates formatting, TypeScript/linting, and automated test coverage.',
            },
            commonFailure: {
              ar: 'اختبارات متقلبة (Flaky Tests) تجعل الفريق يتجاهل إنذارات الـ CI.',
              en: 'Flaky tests eroding team trust in red pipelines.',
            },
          },
          {
            id: 'scan',
            label: {ar: 'البناء وفحص الأمان', en: 'Build & Trivy Scan'},
            sublabel: 'SAST + CVE Gate',
            icon: 'security',
            x: 300,
            y: 265,
            role: {
              ar: 'يبني صورة Docker ويفحصها بحثاً عن ثغرات CRITICAL قبل رفعها.',
              en: 'Builds OCI image and blocks release if CRITICAL CVEs exist.',
            },
            commonFailure: {
              ar: 'تجاهل ثغرات الصور الأساسية القديمة.',
              en: 'Running scan with exit-code=0 so vulnerabilities pass silently.',
            },
          },
          {
            id: 'deploy',
            label: {ar: 'النشر الآمن CD', en: 'CD Deployment'},
            sublabel: 'OIDC · No Static Keys',
            icon: 'rocket_launch',
            x: 680,
            y: 180,
            role: {
              ar: 'يدفع الصورة لـ Registry ويحدث بيئة Staging ثم Production عبر OIDC.',
              en: 'Pushes immutable image and rolls out to cluster using short-lived OIDC tokens.',
            },
            commonFailure: {
              ar: 'حفظ مفاتيح AWS الدائمة داخل GitHub Secrets بدل OIDC.',
              en: 'Long-lived static IAM keys leaked in CI logs.',
            },
          },
        ],
        edges: [
          {id: 'e-g-t', from: 'git', to: 'test', label: 'Trigger'},
          {id: 'e-t-s', from: 'test', to: 'scan', label: 'Passed'},
          {id: 'e-s-d', from: 'scan', to: 'deploy', label: '0 Critical CVEs'},
        ],
        steps: [
          {
            id: 'ci-1',
            title: {ar: '1. تشغيل الاختبارات السريعة بالتوازي', en: '1. Run Fast Lint & Unit Checks'},
            narration: {
              ar: 'بمجرد دفع الكود، يعمل الـ Runner ويفحص Lint و Unit Tests خلال 32 ثانية.',
              en: 'Runner checks out code, restores npm/pip cache, and executes lint + unit tests in 32s.',
            },
            activeNodeIds: ['git', 'test'],
            activeEdgeIds: ['e-g-t'],
            nodeStatuses: {git: 'healthy', test: 'active', scan: 'idle', deploy: 'idle'},
            metrics: [
              {label: {ar: 'زمن المرحلة', en: 'Stage Time'}, value: '32s', tone: 'nominal'},
              {label: {ar: 'الاختبارات', en: 'Tests'}, value: '148 / 148 PASS', tone: 'nominal'},
            ],
          },
          {
            id: 'ci-2',
            title: {ar: '2. بناء الصورة وفحص الثغرات بـ Trivy', en: '2. Build Container & Security Gate'},
            narration: {
              ar: 'يتم بناء الصورة وفحصها بـ Trivy. عند خلوها من الثغرات الحرجة تمر لمرحلة النشر.',
              en: 'Docker image builds and passes Trivy CVE scan with zero CRITICAL vulnerabilities.',
            },
            activeNodeIds: ['scan'],
            activeEdgeIds: ['e-t-s'],
            nodeStatuses: {git: 'healthy', test: 'healthy', scan: 'healthy', deploy: 'idle'},
            metrics: [
              {label: {ar: 'ثغرات حرجة', en: 'Critical CVEs'}, value: '0', tone: 'nominal'},
              {label: {ar: 'المصادقة', en: 'Auth'}, value: 'OIDC Token', tone: 'nominal'},
            ],
          },
          {
            id: 'ci-3',
            title: {ar: '3. نشر النسخة عبر OIDC بدون مفاتيح دائمة', en: '3. Deploy via Short-Lived OIDC'},
            narration: {
              ar: 'يحصل GitHub Actions على صلاحية مؤقتة لمدة 15 دقيقة من السحابة وينشر الإصدار الجديد.',
              en: 'Pipeline exchanges an OIDC JWT for temporary cloud credentials and deploys cleanly.',
            },
            activeNodeIds: ['deploy'],
            activeEdgeIds: ['e-s-d'],
            nodeStatuses: {git: 'healthy', test: 'healthy', scan: 'healthy', deploy: 'healthy'},
            metrics: [
              {label: {ar: 'حالة النشر', en: 'Deploy Status'}, value: 'SUCCEEDED', tone: 'nominal'},
              {label: {ar: 'الوقت الكلي', en: 'Total Duration'}, value: '2m 14s', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@ci-runner:~/repo$',
          missionTitle: {ar: 'فحص أمني للصورة قبل النشر', en: 'Run Trivy Vulnerability Gate in CI'},
          scenarioContext: {
            ar: 'شغّل فحص Trivy بحيث يفشل (exit code 1) لو وجد أي ثغرة CRITICAL.',
            en: 'Execute a Trivy container scan that fails the build if CRITICAL vulnerabilities are detected.',
          },
          objectives: [
            {
              id: 'obj-trivy',
              instruction: {ar: 'افحص الصورة مع تفعيل exit-code 1 للثغرات الحرجة', en: 'Scan image failing on CRITICAL CVEs'},
              hintCommand: 'trivy image --severity CRITICAL --exit-code 1 ghcr.io/acme/api:8f2c19a',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['trivy image --severity CRITICAL --exit-code 1', 'trivy image'],
              marksObjective: 'obj-trivy',
              output: `2026-12-08T10:02:11Z INFO Vulnerability scanning is enabled\nghcr.io/acme/api:8f2c19a (alpine 3.20.3)\nTotal: 0 (CRITICAL: 0)\nExit status: 0 (Gate Passed)`,
            },
          ],
        },
        blueprint: {
          filename: '.github/workflows/ci-cd.yml',
          language: 'yaml',
          summary: {
            ar: 'ملف GitHub Actions كامل يحتوي Test، Build، Trivy Scan، ومصادقة OIDC الآمنة.',
            en: 'Production GitHub Actions workflow with caching, Trivy CVE gating, and OIDC deploy.',
          },
          code: `name: Build, Scan & Deploy
on:
  push:
    branches: [main]

permissions:
  id-token: write
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'
      - run: npm ci && npm test

  build-and-scan:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t ghcr.io/acme/api:\${{ github.sha }} .
      - uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: ghcr.io/acme/api:\${{ github.sha }}
          severity: 'CRITICAL'
          exit-code: '1'`,
          highlights: [
            {
              lineRange: '6–8',
              title: {ar: 'تفعيل OIDC Token', en: 'Least-Privilege OIDC Permissions'},
              explanation: {
                ar: 'id-token: write يسمح بالاتصال الآمن بـ AWS/GCP بدون تخزين مفاتيح سرية ثابتة.',
                en: 'id-token: write enables keyless OIDC federation with cloud IAM.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-ci-1',
            question: {
              ar: 'لماذا نستخدم OIDC Federation في GitHub Actions بدلاً من تخزين AWS_ACCESS_KEY_ID الدائمة؟',
              en: 'Why use OIDC federation in CI pipelines instead of storing static AWS_ACCESS_KEY_ID secrets?',
            },
            options: [
              {ar: 'لأنها تمنح صلاحيات مؤقتة تنتهي خلال دقائق ولا يمكن تسريبها كمفتاح دائم', en: 'It issues short-lived tokens scoped to a single workflow run with zero static secrets'},
              {ar: 'لأن GitHub Secrets لا تدعم النصوص الإنجليزية', en: 'Because GitHub Secrets do not support alphanumeric strings'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'رموز OIDC صلاحيتها قصيرة جداً وتُلغى تلقائياً، مما يقضي على مخاطر تسرب مفاتيح الـ IAM.',
              en: 'OIDC tokens expire automatically in minutes and eliminate static credential rotation headaches.',
            },
          },
        ],
      },
      {
        id: 'deploy-strategies',
        moduleId: 'cicd-pipelines',
        number: '04.2',
        title: {
          ar: 'استراتيجيات النشر: Rolling و Blue-Green و Canary',
          en: 'Zero-Downtime Strategies: Rolling, Blue-Green & Canary',
        },
        subtitle: {
          ar: 'متى تختار كل استراتيجية لتحديث الإنتاج بدون انقطاع وتقليل تأثير الأخطاء.',
          en: 'Choose the right rollout strategy to balance blast radius, cost, and instant rollback speed.',
        },
        durationMin: 14,
        level: {ar: 'معماري عملي', en: 'Architecture & Ops'},
        theoryBlocks: [
          {
            heading: {
              ar: 'المقارنة العملية بين الاستراتيجيات الثلاث',
              en: 'Practical Trade-Offs in Production',
            },
            body: {
              ar: 'Rolling Update: يستبدل النسخ تدريجياً بتكلفة موارد منخفضة. Blue-Green: يجهز بيئة كاملة موازية ثم يحول الترافيك 100% دفعة واحدة (Rollback في ثانية، لكنه يضاعف التكلفة مؤقتاً). Canary: يحول 5% فقط من المستخدمين للنسخة الجديدة، ويراقب الأخطاء قبل التعميم.',
              en: 'Rolling updates swap pods incrementally with minimal overhead. Blue-Green runs two full environments for instant traffic flip (2x temporary cost). Canary routes 5% of live traffic first to validate metrics before expanding to 100%.',
            },
          },
        ],
        nodes: [
          {
            id: 'router',
            label: {ar: 'موجه الترافيك', en: 'Traffic Router / LB'},
            sublabel: '95% v1 · 5% v2',
            icon: 'alt_route',
            x: 120,
            y: 180,
            role: {
              ar: 'يقسم نسبة الطلبات بين النسخة المستقرة (Baseline) والنسخة التجريبية (Canary).',
              en: 'Splits incoming requests by weighted percentage between stable and canary pods.',
            },
            commonFailure: {
              ar: 'تحويل الترافيك قبل التأكد من توافق تغييرات قاعدة البيانات (Backward-Incompatible Migration).',
              en: 'Running breaking DB schema drops before old v1 pods are drained.',
            },
          },
          {
            id: 'v1',
            label: {ar: 'النسخة المستقرة v1', en: 'Stable Pool (v1)'},
            sublabel: '95% Traffic',
            icon: 'verified',
            x: 410,
            y: 95,
            role: {
              ar: 'تخدم أغلب المستخدمين بأمان وتظل جاهزة لاستقبال 100% لو فشل الـ Canary.',
              en: 'Serves majority traffic and acts as instant fallback if v2 error rate climbs.',
            },
            commonFailure: {
              ar: 'حذف النسخة القديمة مبكراً قبل فترة المراقبة.',
              en: 'Terminating v1 replicas before Canary bake window completes.',
            },
          },
          {
            id: 'v2',
            label: {ar: 'نسخة Canary v2', en: 'Canary Pool (v2)'},
            sublabel: '5% Traffic',
            icon: 'science',
            x: 410,
            y: 265,
            role: {
              ar: 'تستقبل عينة حقيقية 5% لاختبار الأداء والأخطاء على أرض الواقع.',
              en: 'Receives 5% live traffic to verify real-world error rates and latency.',
            },
            commonFailure: {
              ar: 'نسبة 500 Errors مرتفعة فتتدخل المراقبة وتوقف الترقية تلقائياً.',
              en: 'Elevated 5xx error rate detected on canary metrics.',
            },
          },
          {
            id: 'prometheus',
            label: {ar: 'محلل المراقبة', en: 'Canary Gate Analysis'},
            sublabel: 'Error Rate < 0.5%',
            icon: 'analytics',
            x: 700,
            y: 180,
            role: {
              ar: 'يراقب نسبة أخطاء HTTP 5xx وزمن الاستجابة p99 ليقرر الترقية أو التراجع التلقائي.',
              en: 'Evaluates 5xx error rates and p99 latency to auto-promote or auto-rollback.',
            },
            commonFailure: {
              ar: 'عدم مراقبة النسخة الجديدة أثناء النشر فيصل العطل لكل المستخدمين.',
              en: 'Blind promotion without automated error-rate checks.',
            },
          },
        ],
        edges: [
          {id: 'e-r-v1', from: 'router', to: 'v1', label: '95% Weight'},
          {id: 'e-r-v2', from: 'router', to: 'v2', label: '5% Weight'},
          {id: 'e-v2-p', from: 'v2', to: 'prometheus', label: '5xx & p99'},
        ],
        steps: [
          {
            id: 'dep-1',
            title: {ar: '1. إطلاق 5% فقط على نسخة Canary', en: '1. Shift 5% Traffic to Canary v2'},
            narration: {
              ar: 'يستقبل 95% من المستخدمين v1 بينما يجرب 5% فقط v2. إذا وُجد خطأ في v2، يتأثر 5% فقط وليس 100%.',
              en: '95% stay on proven v1 while 5% hit Canary v2, capping blast radius immediately.',
            },
            activeNodeIds: ['router', 'v1', 'v2'],
            activeEdgeIds: ['e-r-v1', 'e-r-v2'],
            nodeStatuses: {router: 'active', v1: 'healthy', v2: 'active', prometheus: 'idle'},
            metrics: [
              {label: {ar: 'توزيع v1/v2', en: 'Traffic Split'}, value: '95% / 5%', tone: 'neutral'},
              {label: {ar: 'أخطاء Canary', en: 'Canary 5xx'}, value: '0.02%', tone: 'nominal'},
            ],
          },
          {
            id: 'dep-2',
            title: {ar: '2. تحليل المراقبة والترقية إلى 100%', en: '2. Metric Verification & Promote 100%'},
            narration: {
              ar: 'بعد 10 دقائق من ثبات الأخطاء تحت 0.5%، يرفع النظام النسبة إلى 25% → 50% → 100%.',
              en: 'After 10 minutes with <0.5% error rate and healthy p99 latency, rollout promotes progressively to 100%.',
            },
            activeNodeIds: ['v2', 'prometheus'],
            activeEdgeIds: ['e-v2-p'],
            nodeStatuses: {router: 'healthy', v1: 'healthy', v2: 'healthy', prometheus: 'healthy'},
            metrics: [
              {label: {ar: 'توزيع v1/v2', en: 'Traffic Split'}, value: '0% / 100%', tone: 'nominal'},
              {label: {ar: 'نتيجة التحليل', en: 'Gate Result'}, value: 'PROMOTED', tone: 'nominal'},
            ],
          },
        ],
        scenarioVariant: {
          toggleLabel: {ar: 'محاكاة فشل Canary وتراجع تلقائي', en: 'Simulate Canary Failure & Auto-Rollback'},
          steps: [
            {
              id: 'dep-fail-1',
              title: {ar: 'رصد ارتفاع HTTP 500 في Canary', en: 'Detect 5xx Spike on Canary 5%'},
              narration: {
                ar: 'بمجرد وصول 5% من الترافيك لـ v2، يرتفع معدل HTTP 500 إلى 14% فيكتشف المحلل الخلل خلال 30 ثانية.',
                en: 'Canary v2 throws 14% HTTP 500 errors due to a bad null check; analysis gate aborts rollout within 30 seconds.',
              },
              activeNodeIds: ['v2', 'prometheus'],
              activeEdgeIds: ['e-r-v2', 'e-v2-p'],
              nodeStatuses: {router: 'warning', v1: 'healthy', v2: 'error', prometheus: 'error'},
              metrics: [
                {label: {ar: 'أخطاء Canary', en: 'Canary 5xx'}, value: '14.2%', tone: 'critical'},
                {label: {ar: 'القرار', en: 'Action'}, value: 'ABORTING', tone: 'critical'},
              ],
            },
            {
              id: 'dep-fail-2',
              title: {ar: 'تراجع تلقائي 100% لـ v1 وحماية العملاء', en: 'Auto-Rollback to 100% v1'},
              narration: {
                ar: 'يعود الترافيك بنسبة 100% للنسخة v1 وينجو 95% من المستخدمين دون أي انقطاع.',
                en: 'Router immediately resets weight to 100% v1; 95% of users never experienced the bug.',
              },
              activeNodeIds: ['router', 'v1'],
              activeEdgeIds: ['e-r-v1'],
              nodeStatuses: {router: 'healthy', v1: 'healthy', v2: 'idle', prometheus: 'healthy'},
              metrics: [
                {label: {ar: 'توزيع v1/v2', en: 'Traffic Split'}, value: '100% / 0%', tone: 'nominal'},
                {label: {ar: 'النتيجة', en: 'Outcome'}, value: 'ROLLED BACK', tone: 'warning'},
              ],
            },
          ],
        },
        terminalLab: {
          promptUser: 'devops@k8s-prod:~$',
          missionTitle: {ar: 'التراجع السريع عن نشر فاشل', en: 'Inspect & Rollback a Deployment'},
          scenarioContext: {
            ar: 'إصدار حديث سبب أخطاء؛ افحص سجل التعديلات وتراجع للإصدار السابق فوراً.',
            en: 'A recent rollout introduced errors. Check rollout history and trigger an immediate rollback.',
          },
          objectives: [
            {
              id: 'obj-hist',
              instruction: {ar: 'شاهد تاريخ الإصدارات لـ deployment/api', en: 'View rollout history for deployment/api'},
              hintCommand: 'kubectl rollout history deployment/api',
            },
            {
              id: 'obj-undo',
              instruction: {ar: 'تراجع فوراً للنسخة السابقة', en: 'Rollback deployment to previous revision'},
              hintCommand: 'kubectl rollout undo deployment/api',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['kubectl rollout history deployment/api', 'kubectl rollout history'],
              marksObjective: 'obj-hist',
              output: `deployment.apps/api\nREVISION  CHANGE-CAUSE\n1         Initial stable v1.4.1\n2         Deploy v1.4.2 (5xx errors reported)`,
            },
            {
              match: ['kubectl rollout undo deployment/api', 'kubectl rollout undo'],
              marksObjective: 'obj-undo',
              output: `deployment.apps/api rolled back to revision 1`,
            },
          ],
        },
        blueprint: {
          filename: 'canary-rollout.yaml',
          language: 'yaml',
          summary: {
            ar: 'تعريف Canary Rollout في Argo Rollouts مع خطوات تصاعدية وفحص تلقائي.',
            en: 'Argo Rollouts Canary spec shifting 5% → 25% → 100% with automated pause & metric checks.',
          },
          code: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: orders-api
spec:
  replicas: 10
  strategy:
    canary:
      steps:
        - setWeight: 5
        - pause: { duration: 5m }
        - analysis:
            templates:
              - templateName: success-rate-gate
        - setWeight: 25
        - pause: { duration: 10m }
        - setWeight: 100`,
          highlights: [
            {
              lineRange: '9–15',
              title: {ar: 'التحقق قبل التوسع', en: 'Automated Canary Gate'},
              explanation: {
                ar: 'ينتظر 5 دقائق عند وزن 5% ثم يفحص نجاح الطلبات قبل السماح بـ 25%.',
                en: 'Pauses at 5% traffic and queries Prometheus before promoting traffic weight.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-dep-1',
            question: {
              ar: 'ماذا تفعل مع تغييرات قاعدة البيانات (DB Migrations) لتتمكن من تنفيذ Blue-Green أو Canary بأمان؟',
              en: 'How must database schema migrations be written to support safe Blue-Green or Canary rollbacks?',
            },
            options: [
              {ar: 'تطبيق نمط Expand & Contract لتظل الأعمدة القديمة متوافقة مع v1 و v2 معاً', en: 'Use Expand-and-Contract so the schema remains backwards-compatible with both v1 and v2'},
              {ar: 'حذف الأعمدة القديمة مباشرة أثناء التحديث', en: 'Drop unused columns immediately before deploying v2'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'لأن v1 و v2 يعملان في نفس الوقت أثناء Canary، أي حذف لعمود تستخدمه v1 سيفشل طلباتها فوراً.',
              en: 'Because v1 and v2 run concurrently during Canary/Blue-Green, dropping a column breaks v1 and blocks rollback.',
            },
          },
        ],
      },
    ],
  },
];

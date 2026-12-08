import {LessonDeepGuide} from '../models/devops.model';

export const DEEP_GUIDES_PART_1: Record<string, LessonDeepGuide> = {
  'linux-systemd-process': {
    mindMap: {
      rootTitle: {ar: 'تشريح العمليات وإدارة systemd في Linux', en: 'Linux Process Anatomy & systemd Lifecycle'},
      rootSubtitle: {ar: 'اضغط على أي فرع لفهم الآلية الداخلية وأوامر التشخيص', en: 'Click any branch to unpack kernel internals & diagnostics'},
      branches: [
        {
          id: 'proc-states',
          title: {ar: 'دورة حياة العملية (PID, PPID & States)', en: 'Process States (R, S, D, Z)'},
          tone: 'blue',
          icon: 'memory',
          summary: {ar: 'كل برنامج يعمل داخل Kernel عبر struct task_struct يحمل PID فريد وحالة تنفيذ.', en: 'Every running program is tracked by the kernel with a unique PID and execution state.'},
          children: [
            {
              id: 'state-d-z',
              label: {ar: 'الفرق القاتل بين D-State و Zombie (Z)', en: 'Uninterruptible (D) vs Zombie (Z)'},
              detail: {ar: 'العملية في حالة Z انتهت بالفعل لكن الأب لم يقرأ exit code؛ أما حالة D فهي عالقة في انتظار Disk/NFS I/O ولا تستجيب لـ kill -9.', en: 'A Zombie (Z) already exited waiting on waitpid(); a D-state process is blocked on kernel I/O and ignores SIGKILL.'},
              commandSnippet: 'ps -eo pid,ppid,stat,comm | grep -E "Z|D"',
              pitfallNote: {ar: 'إرسال kill -9 لعملية Z لن يزيلها؛ عليك إصلاح أو إعادة تشغيل العملية الأب (PPID).', en: 'Sending kill -9 to a Zombie does nothing; signal or fix the parent PPID instead.'},
            },
            {
              id: 'signals-graceful',
              label: {ar: 'إشارات الإغلاق: SIGTERM (15) مقابل SIGKILL (9)', en: 'SIGTERM (15) vs SIGKILL (9)'},
              detail: {ar: 'SIGTERM يسمح للتطبيق بإغلاق اتصالات قاعدة البيانات بأمان؛ SIGKILL يوقف العملية فوراً من النواة وقد يفسد الملفات.', en: 'SIGTERM lets the app drain connections cleanly; SIGKILL terminates immediately via kernel without cleanup.'},
              commandSnippet: 'kill -15 4821 && sleep 5 && kill -0 4821',
            },
          ],
        },
        {
          id: 'systemd-units',
          title: {ar: 'هندسة ملفات systemd (.service)', en: 'systemd Unit Architecture'},
          tone: 'emerald',
          icon: 'settings_applications',
          summary: {ar: 'مدير النظام PID 1 الذي يراقب الخدمات ويعيد تشغيلها تلقائياً عند السقوط.', en: 'The PID 1 init supervisor that manages dependencies, restarts, and cgroup limits.'},
          children: [
            {
              id: 'restart-policy',
              label: {ar: 'سياسة Restart=on-failure و RestartSec', en: 'Restart=on-failure & Backoff'},
              detail: {ar: 'تمنع RestartSec=5 دخول السيرفر في دوامة استهلاك CPU 100% عند فشل متكرر، وتحدد متى يُعاد التشغيل.', en: 'RestartSec=5 prevents tight crash loops from saturating CPU while Restart=on-failure respects clean exits.'},
              commandSnippet: 'systemctl cat payment-api.service',
            },
            {
              id: 'journald-logs',
              label: {ar: 'تتبع السجلات اللحظية عبر journalctl', en: 'Real-Time Logs with journalctl'},
              detail: {ar: 'جمع stdout/stderr في قاعدة بيانات مفهرسة تتيح التصفية حسب الخدمة والزمن والأولوية.', en: 'Structured binary logging indexed by unit, timestamp, and syslog priority.'},
              commandSnippet: 'journalctl -u payment-api -S "15 min ago" -p err',
            },
          ],
        },
        {
          id: 'fd-ulimit',
          title: {ar: 'واصفات الملفات وحدود الإنتاج (ulimit)', en: 'File Descriptors & Limits'},
          tone: 'amber',
          icon: 'folder_open',
          summary: {ar: 'في Linux كل اتصال شبكة وكل ملف مفتوح يستهلك File Descriptor من الحد المسموح.', en: 'In Unix, every socket and file consumes a File Descriptor counted against LimitNOFILE.'},
          children: [
            {
              id: 'too-many-files',
              label: {ar: 'خطأ Too many open files تحت الضغط', en: 'Solving "Too many open files"'},
              detail: {ar: 'الحد الافتراضي 1024 لا يكفي لخادم إنتاج؛ نرفع LimitNOFILE=65535 داخل ملف systemd مباشرة.', en: 'Default 1024 FD cap breaks under traffic; raise LimitNOFILE=65535 directly inside the unit file.'},
              commandSnippet: 'ls /proc/$(pgrep -n nginx)/fd | wc -l',
              pitfallNote: {ar: 'تعديل /etc/security/limits.conf لا يؤثر على خدمات systemd؛ يجب وضع LimitNOFILE داخل قسم [Service].', en: 'Editing limits.conf does not apply to systemd services; set LimitNOFILE inside [Service].'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-linux-ar',
        channel: 'Free4arab / Elzero Linux Track',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح إدارة العمليات و systemd في أنظمة لينكس للإنتاج', en: 'Linux Process & systemd Administration in Arabic'},
        analogyTitle: {ar: 'تشبيه المدير الذكي للمصنع (PID 1)', en: 'The Factory Floor Supervisor Analogy'},
        analogyBody: {ar: 'تخيل systemd كمدير المصنع رقم 1: لا يصنع المنتجات بنفسه، بل يملك خريطة من يعمل قبل من (After=network.target)، ويراقب كل ماكينة فإن تعطلت أعاد تشغيلها تلقائياً مع تسجيل سبب العطل في دفتر journalctl.', en: 'Think of systemd (PID 1) as the factory floor supervisor: it wires dependencies (After=), enforces safety caps (LimitNOFILE), and automatically restarts crashed workers while logging every incident.'},
        keyTakeaways: [
          {ar: 'نفّذ دائماً systemctl daemon-reload بعد أي تعديل على ملف .service.', en: 'Always run systemctl daemon-reload after editing any .service file.'},
          {ar: 'راقب الحالة Z و D في ps قبل التسرع بإعادة تشغيل السيرفر بالكامل.', en: 'Inspect Z and D states in ps before rebooting a hung production node.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=systemd+service+linux+explained+arabic',
      },
      {
        id: 'yt-linux-en',
        channel: 'Abhishek Veeramalla / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'Linux Zero to Hero — تشريح العمليات والـ Signals', en: 'Linux Zero to Hero — Processes, Signals & systemd'},
        analogyTitle: {ar: 'فرق الطرد الهادئ مقابل فصل الكهرباء', en: 'Polite Checkout vs Pulling the Power Plug'},
        analogyBody: {ar: 'إشارة SIGTERM تشبه طلب إخلاء الفندق بهدوء ليكمل النزلاء حزم حقائبهم (إغلاق معاملات DB)، بينما SIGKILL تشبه قطع الكهرباء عن المبنى فجأة.', en: 'SIGTERM asks a worker to finish its current database transaction and close sockets cleanly; SIGKILL pulls the power cord instantly from kernel space.'},
        keyTakeaways: [
          {ar: 'تأكد من عدم ترك أي عملية بحالة Exit Code غير صفري بدون مراقبة.', en: 'Use Restart=on-failure so clean exits stay stopped while crashes recover.'},
          {ar: 'استخدم ss -tulnp و lsof لمعرفة أي عملية تحجز المنفذ.', en: 'Combine ss -tulnp and lsof to pinpoint which PID owns a conflicting port.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+Linux+Zero+to+Hero+systemd',
      },
    ],
    studyArticles: [
      {
        id: 'art-linux-1',
        title: {ar: 'المقال الأول: كيف تفرز العمليات وتكتشف استنزاف الموارد بالسطر الواحد؟', en: 'Article 1: Triaging Processes, Zombies & CPU Hogs in One Line'},
        tone: 'blue',
        icon: 'troubleshoot',
        readingMin: 4,
        deepExplanation: {ar: 'أول دقيقة في أي عطل إنتاجي على Linux تحدد سرعة الحل. بدلاً من التوهان في top، يتيح لك أمر ps مع التنسيق المخصص استخراج الـ PID والأب واستهلاك المعالج والذاكرة وحالة العملية فوراً.', en: 'Your first 60 seconds on a degraded Linux host determine MTTR. Custom-formatted ps output extracts PID, PPID, CPU, memory, and kernel state without interactive UI clutter.'},
        bulletPoints: [
          {ar: 'ابحث عن الحرف D (انتظار قرص صلب أو شبكة عالقة) و Z (عملية يتيمة/زومبي).', en: 'Look for D (blocked I/O) and Z (zombie waiting on parent reap).'},
          {ar: 'رتّب تنازلياً بـ --sort=-%cpu أو --sort=-%mem لاكتشاف الجاني الأول.', en: 'Sort descending with --sort=-%cpu or --sort=-%mem to isolate top offenders.'},
        ],
        doDontPair: {
          wrongApproach: {ar: 'تشغيل kill -9 فوراً على كل عملية تراها تستهلك الذاكرة دون معرفة الأب.', en: 'Immediately running kill -9 on high-RAM processes without checking PPID or systemd auto-restart.'},
          rightApproach: {ar: 'فحص الشجرة والعملية الأب والحالة أولاً، ثم إرسال SIGTERM ومتابعة السجل.', en: 'Inspect process tree, state, and journald logs first, then issue SIGTERM gracefully.'},
        },
        annotatedCommand: {
          id: 'cmd-ps-triage',
          title: {ar: 'أمر فرز أعلى العمليات استهلاكاً مع حالتها', en: 'Sort Top Resource-Consuming Processes with State'},
          context: {ar: 'يعرض أعلى 5 عمليات استهلاكاً للـ CPU مع رقم الأب وحالة النواة.', en: 'Lists the top 5 CPU-consuming processes alongside PPID and kernel state.'},
          expectedInsight: {ar: 'تحديد أي عملية في حالة R أو D تلتهم المعالج ومن أطلقها.', en: 'Instantly reveals whether a worker or parent daemon is starving CPU.'},
          lines: [
            {
              lineNumber: 1,
              rawLine: 'ps -eo pid,ppid,stat,%cpu,%mem,cmd \\',
              role: 'core',
              explanation: {ar: 'يطلب من ps عرض الأعمدة المحددة لكل العمليات على النظام.', en: 'Instructs ps to print custom columns across all system processes (-e).'},
              tokens: [
                {text: 'ps', role: 'command', meaning: {ar: 'أداة عرض لقطة العمليات الحالية', en: 'Process status snapshot utility'}},
                {text: '-eo', role: 'flag', meaning: {ar: '-e لكل العمليات، -o لتحديد الأعمدة بدقة', en: '-e selects all processes; -o sets output columns'}},
                {text: 'pid,ppid,stat,%cpu,%mem,cmd', role: 'target', meaning: {ar: 'الأعمدة الهندسية الأساسية للتشخيص', en: 'Essential diagnostic columns'}},
              ],
            },
            {
              lineNumber: 2,
              rawLine: '  --sort=-%cpu | head -n 6',
              role: 'pipe',
              explanation: {ar: 'يرتب النتائج تنازلياً حسب استهلاك المعالج ويعرض الترويسة + أعلى 5 عمليات.', en: 'Sorts descending by CPU usage and pipes to head for header + top 5 rows.'},
              tokens: [
                {text: '--sort=-%cpu', role: 'flag', meaning: {ar: 'علامة السالب تعني الترتيب من الأعلى للأقل', en: 'Minus prefix enforces descending sort'}},
                {text: '| head -n 6', role: 'operator', meaning: {ar: 'أخذ أول 6 أسطر فقط لسرعة القراءة', en: 'Limits output to header + 5 lines'}},
              ],
            },
          ],
        },
      },
      {
        id: 'art-linux-2',
        title: {ar: 'المقال الثاني: تشريح ملف systemd الاحترافي ومنع سقوط الخدمات', en: 'Article 2: Hardening systemd Units for Zero-Crash Restarts'},
        tone: 'emerald',
        icon: 'verified_user',
        readingMin: 5,
        deepExplanation: {ar: 'الخدمة الاحترافية في الإنتاج لا تكتفي بتشغيل التطبيق، بل تضمن عزله بمستخدم غير root، ورفع حد الملفات المفتوحة، وتحديد سقف الذاكرة حتى لا يسقط السيرفر بالكامل عند تسرب الذاكرة.', en: 'Production systemd units do more than launch binaries: they drop root privileges, raise file descriptor limits, and set MemoryMax cgroup ceilings to prevent whole-host OOM lockups.'},
        bulletPoints: [
          {ar: 'ضع MemoryMax لحماية النواة وخدمات النظام من تسرب ذاكرة تطبيق واحد.', en: 'Use MemoryMax so one leaking app cannot trigger a host-wide OOM freeze.'},
          {ar: 'استخدم ExecStartPre للتحقق من صلاحية ملفات الإعداد قبل التشغيل.', en: 'Run ExecStartPre validation checks before replacing a running process.'},
        ],
        annotatedCommand: {
          id: 'cmd-systemd-apply',
          title: {ar: 'تحديث وتفعيل وحدة systemd بأمان مع التحقق', en: 'Reload, Restart & Verify a systemd Service'},
          context: {ar: 'يُنفذ بعد تعديل ملف /etc/systemd/system/api.service.', en: 'Executed immediately after modifying a systemd unit file.'},
          expectedInsight: {ar: 'تضمن أن systemd قرأ التعديلات الجديدة وأن الخدمة استقرت في الذاكرة.', en: 'Guarantees systemd loaded your new unit limits and the service is active.'},
          lines: [
            {
              lineNumber: 1,
              rawLine: 'sudo systemctl daemon-reload',
              role: 'setup',
              explanation: {ar: 'يجبر PID 1 على إعادة قراءة ملفات .service من القرص.', en: 'Forces PID 1 to re-parse modified unit files from disk.'},
            },
            {
              lineNumber: 2,
              rawLine: 'sudo systemctl restart payment-api.service',
              role: 'core',
              explanation: {ar: 'يرسل SIGTERM للنسخة القديمة ثم يشغّل النسخة بالإعدادات الجديدة.', en: 'Sends SIGTERM to the old worker then starts with updated cgroup limits.'},
            },
            {
              lineNumber: 3,
              rawLine: 'systemctl show -p MainPID,MemoryCurrent,NFileDescriptorStore payment-api',
              role: 'verify',
              explanation: {ar: 'يتحقق من رقم العملية الجديد واستهلاك الذاكرة الفعلي داخل cgroup.', en: 'Verifies new MainPID and live cgroup memory consumption.'},
            },
          ],
        },
      },
      {
        id: 'art-linux-3',
        title: {ar: 'المقال الثالث: اصطياد الأخطاء من journald و lsof في ثوانٍ', en: 'Article 3: Hunting Port Conflicts & Crashes via journald & lsof'},
        tone: 'violet',
        icon: 'manage_search',
        readingMin: 4,
        deepExplanation: {ar: 'عندما يرفض تطبيق البدء برسالة Address already in use أو يختفي بصمت، فإن الجمع بين journalctl (سجلات النواة والخدمة) و ss/lsof يكشف السبب الجذري دون تخمين.', en: 'When a service fails with Address already in use or silent exits, combining journalctl time-bounded queries with ss/lsof reveals the culprit immediately.'},
        bulletPoints: [
          {ar: 'استخدم -u مع -S لتضييق البحث لآخر 10 دقائق فقط.', en: 'Combine -u with -S to narrow logs to the exact outage window.'},
          {ar: 'أداة ss أسرع بعشرات المرات من netstat لأنها تقرأ من kernel netlink مباشرة.', en: 'ss reads kernel netlink sockets directly, making it orders of magnitude faster than netstat.'},
        ],
        annotatedCommand: {
          id: 'cmd-journal-ss',
          title: {ar: 'كشف سبب فشل الخدمة والمنفذ المحجوز', en: 'Diagnose Unit Failure & Listening Socket Owner'},
          context: {ar: 'تتحقق من آخر أخطاء الخدمة ثم تفحص من يحجز المنفذ 8080.', en: 'Pulls recent error logs and checks which process owns port 8080.'},
          expectedInsight: {ar: 'تحديد تعارض المنافذ أو فقدان متغير بيئة سبب الفشل.', en: 'Exposes port collisions or missing environment variables instantly.'},
          lines: [
            {
              lineNumber: 1,
              rawLine: 'journalctl -u payment-api -S "10 min ago" --no-pager -n 30',
              role: 'core',
              explanation: {ar: 'يعرض آخر 30 سطراً من سجل الخدمة في آخر 10 دقائق بدون توقف الصفحة.', en: 'Prints the latest 30 log entries from the last 10 minutes without paging.'},
            },
            {
              lineNumber: 2,
              rawLine: 'sudo ss -tulnp | grep ":8080"',
              role: 'verify',
              explanation: {ar: 'يعرض كل المقابس TCP/UDP المفتوحة مع اسم ورقم العملية المالكة للمنفذ 8080.', en: 'Lists TCP/UDP listening sockets with owning PID/program filtered to port 8080.'},
            },
          ],
        },
      },
    ],
  },
  'networking-dns-tls': {
    mindMap: {
      rootTitle: {ar: 'رحلة الطلب عبر الشبكة: DNS و TCP و TLS', en: 'Packet Journey: DNS, TCP 3-Way & TLS 1.3'},
      rootSubtitle: {ar: 'افتح أي فرع لتتبع حركة كل بايت من المتصفح إلى السيرفر', en: 'Expand branches to trace every millisecond from browser to backend'},
      branches: [
        {
          id: 'dns-chain',
          title: {ar: 'سلسلة حل الأسماء DNS والـ TTL', en: 'DNS Resolution Chain & TTL Caching'},
          tone: 'blue',
          icon: 'dns',
          summary: {ar: 'تحويل الاسم إلى IP يمر عبر الكاش المحلي، Resolver، Root، TLD، ثم Authoritative.', en: 'Domain resolution traverses local cache, recursive resolver, Root, TLD, and Authoritative servers.'},
          children: [
            {
              id: 'dns-ttl',
              label: {ar: 'فخ الـ TTL المرتفع وقت تغيير السيرفر', en: 'The High-TTL Migration Trap'},
              detail: {ar: 'إذا كان TTL=86400، سيحتفظ المستخدمون بالـ IP القديم ليوم كامل؛ خفّضه إلى 60 ثانية قبل النقل بـ 24 ساعة.', en: 'If TTL=86400, clients cache stale IPs for 24h; lower TTL to 60s a day before cutover.'},
              commandSnippet: 'dig +trace api.example.com A',
            },
            {
              id: 'dns-cname-a',
              label: {ar: 'A Record مقابل CNAME و ALIAS', en: 'A Record vs CNAME'},
              detail: {ar: 'CNAME يشير لاسم آخر ويضيف جولة استعلام إضافية ولا يُسمح به على النطاق الجذري (Apex).', en: 'CNAME points to another domain name and cannot sit on the zone apex.'},
            },
          ],
        },
        {
          id: 'tcp-tls',
          title: {ar: 'مصافحة TCP و TLS 1.3 وسرعة الاستجابة', en: 'TCP Handshake & TLS 1.3 (1-RTT)'},
          tone: 'emerald',
          icon: 'lock',
          summary: {ar: 'TLS 1.3 اختصر مصافحة التشفير إلى جولة واحدة (1-RTT) بدلاً من جولتين في 1.2.', en: 'TLS 1.3 halves handshake latency from 2-RTT to 1-RTT while removing weak ciphers.'},
          children: [
            {
              id: 'sni-cert',
              label: {ar: 'دور SNI لاستضافة عدة شهادات على نفس الـ IP', en: 'Server Name Indication (SNI)'},
              detail: {ar: 'يرسل العميل اسم الدومين في رسالة ClientHello غير المشفرة ليختار Nginx الشهادة المطابقة.', en: 'Client sends target hostname in ClientHello so the server picks the right certificate.'},
              commandSnippet: 'openssl s_client -connect api.example.com:443 -servername api.example.com',
            },
          ],
        },
        {
          id: 'mtu-firewall',
          title: {ar: 'أعطال MTU وجدران الحماية', en: 'MTU Blackholes & Firewall Drops'},
          tone: 'rose',
          icon: 'security',
          summary: {ar: 'حزم VPN ذات MTU أكبر من 1500 قد تُسقط بصمت إذا حُظر ICMP Fragmentation Needed.', en: 'Oversized packets over VPN tunnels drop silently when Path MTU ICMP messages are blocked.'},
          children: [
            {
              id: 'curl-timing',
              label: {ar: 'قياس زمن كل مرحلة بأمر curl -w', en: 'Stage Timing Breakdown via curl'},
              detail: {ar: 'يفصل زمن DNS عن TCP عن TLS عن وقت معالجة السيرفر TTFB لتحديد أين البطء الحقيقي.', en: 'Separates time_namelookup, time_connect, time_appconnect, and time_starttransfer.'},
              commandSnippet: 'curl -s -o /dev/null -w "dns:%{time_namelookup} tls:%{time_appconnect} ttfb:%{time_starttransfer}\\n" https://example.com',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-net-ar',
        channel: 'Free4arab / Networking Track',
        channelLang: 'AR',
        seriesTitle: {ar: 'فهم الشبكات من الصفر لـ DevOps: DNS و TCP و SSL', en: 'Networking Fundamentals for DevOps in Arabic'},
        analogyTitle: {ar: 'تشبيه دفتر الهاتف والمصافحة الأمنية', en: 'The Phonebook & Sealed Envelope Analogy'},
        analogyBody: {ar: 'الـ DNS هو دليل الهاتف الذي يعطيك رقم الشارع (IP)، ومصافحة TCP هي طرق الباب والتأكد أن الطرف الآخر يسمعك (SYN/ACK)، بينما TLS هو الاتفاق على لغة سرية (مفتاح جلسة) قبل تبادل البيانات.', en: 'DNS looks up the street address, TCP knocks to verify both sides hear each other (SYN/SYN-ACK/ACK), and TLS agrees on a shared secret key before data flows.'},
        keyTakeaways: [
          {ar: 'إذا تأخر TTFB وكان زمن DNS و TLS سريعاً، فالمشكلة داخل كود الخلفية أو قاعدة البيانات.', en: 'If DNS and TLS are fast while TTFB spikes, the bottleneck is backend compute or DB.'},
          {ar: 'تأكد دائماً من وجود السلسلة الوسيطة (Intermediate CA) في ملف الشهادة.', en: 'Always serve the fullchain certificate so strict CLI clients trust your TLS chain.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=DNS+TCP+TLS+explained+arabic+devops',
      },
      {
        id: 'yt-net-en',
        channel: 'Hussein Nasser / ByteByteGo',
        channelLang: 'EN',
        seriesTitle: {ar: 'كيف يعمل TLS 1.3 وما الذي يبطئ الاتصالات في الإنتاج؟', en: 'TLS 1.3 & Network Latency Deep Dive'},
        analogyTitle: {ar: 'اختصار رحلات الساعي بين القارتين', en: 'Cutting Intercontinental Courier Trips in Half'},
        analogyBody: {ar: 'في اتصال بين القاهرة وفرجينيا (120ms لكل جولة)، توفير جولة TLS 1.3 واحدة يوفر 120ms كاملة لكل اتصال جديد، وتفعيل Connection Reuse يوفر جولة TCP أيضاً.', en: 'On a 120ms cross-region link, TLS 1.3 saves a full round-trip on every cold socket, while HTTP keep-alive eliminates TCP/TLS handshakes entirely for subsequent calls.'},
        keyTakeaways: [
          {ar: 'استخدم dig و openssl s_client و curl -w بدلاً من التخمين عند تعطل الدومين.', en: 'Use dig, openssl s_client, and curl -w instead of guessing domain failures.'},
          {ar: 'تحقق من تاريخ انتهاء الشهادة وسلسلة الثقة عبر openssl x509 -dates.', en: 'Audit certificate expiry dates proactively with openssl x509.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=ByteByteGo+TLS+1.3+DNS+TCP+handshake',
      },
    ],
    studyArticles: [
      {
        id: 'art-net-1',
        title: {ar: 'المقال الأول: قياس زمن DNS و TLS و TTFB بأمر curl واحد', en: 'Article 1: Pinpointing Network vs Backend Latency with curl'},
        tone: 'blue',
        icon: 'speed',
        readingMin: 4,
        deepExplanation: {ar: 'حين يشتكي المستخدم أن الموقع بطيء، كيف تعرف هل العيب في مزود الـ DNS أم في مصافحة الشهادة أم في قاعدة البيانات؟ صيغة -w في curl تكشف كل ملي ثانية بدقة معملية.', en: 'When users report slowness, curl timing variables pinpoint whether delay sits in DNS lookup, TCP SYN/ACK, TLS negotiation, or backend processing.'},
        bulletPoints: [
          {ar: 'time_namelookup: الزمن المستغرق لحل الدومين.', en: 'time_namelookup: DNS resolution overhead.'},
          {ar: 'time_connect - time_namelookup: زمن الشبكة الفعلي (RTT) للوصول للمنفذ.', en: 'time_connect minus namelookup: pure TCP RTT to the server.'},
        ],
        annotatedCommand: {
          id: 'cmd-curl-timing',
          title: {ar: 'قياس أزمنة مراحل الاتصال الأربعة', en: 'Measure DNS, TCP, TLS & TTFB Timings'},
          context: {ar: 'يطبع تقريراً رقمياً فورياً لزمن كل مرحلة دون طباعة محتوى الصفحة.', en: 'Outputs pure phase timings while discarding response body.'},
          expectedInsight: {ar: 'التمييز الفوري بين بطء الشبكة وبطء كود التطبيق.', en: 'Separates transport latency from application execution latency.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -s -o /dev/null \\', role: 'setup', explanation: {ar: 'يخفي شريط التقدم ويرمي جسم الرد حتى نقرأ الأرقام فقط.', en: 'Silences progress bar and discards payload body.'}},
            {lineNumber: 2, rawLine: '  -w "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer}\\n" \\', role: 'flag', explanation: {ar: 'يحسب زمن DNS و TCP و TLS ووقت أول بايت TTFB.', en: 'Formats exact phase timestamps from libcurl.'}},
            {lineNumber: 3, rawLine: '  https://api.prod.internal/health', role: 'verify', explanation: {ar: 'الرابط المستهدف للفحص مع TLS SNI.', en: 'Target HTTPS endpoint.'}},
          ],
        },
      },
      {
        id: 'art-net-2',
        title: {ar: 'المقال الثاني: تتبع شجرة DNS من الجذر وفحص التغييرات', en: 'Article 2: Tracing DNS Propagation & Authoritative Records'},
        tone: 'violet',
        icon: 'travel_explore',
        readingMin: 4,
        deepExplanation: {ar: 'اختلاف الكاش بين مزودي الإنترنت يسبب ارتباكاً بعد تغيير السجلات. الاستعلام المباشر من الخادم المعتمد (Authoritative) أو التتبع بـ +trace يكشف الحقيقة فوراً.', en: 'Resolver cache discrepancies cause confusion after DNS edits. Querying the authoritative nameserver or running +trace shows the true live state.'},
        bulletPoints: [
          {ar: 'الاستعلام من @1.1.1.1 أو @8.8.8.8 يكشف حالة الكاش العام.', en: 'Querying @1.1.1.1 vs @8.8.8.8 compares public resolver caches.'},
          {ar: 'راقب رقم الـ TTL المتبقي في العمود الثاني من مخرجات dig.', en: 'Check the second column in dig output to see remaining cached seconds.'},
        ],
        annotatedCommand: {
          id: 'cmd-dig-trace',
          title: {ar: 'فحص سجل DNS وتحديد المزود المعتمد', en: 'Query DNS Record & Trace Delegation Path'},
          context: {ar: 'يتحقق من سجل A والـ TTL الفعلي دون انتظار المتصفح.', en: 'Inspects A records and TTL directly from resolvers.'},
          expectedInsight: {ar: 'رؤية هل تغيرت السجلات عالمياً أم ما زالت عالقة في الكاش.', en: 'Confirms propagation state and remaining TTL window.'},
          lines: [
            {lineNumber: 1, rawLine: 'dig @1.1.1.1 api.example.com A +noall +answer', role: 'core', explanation: {ar: 'يسأل Cloudflare مباشرة ويعرض سطر الإجابة والـ TTL فقط.', en: 'Queries 1.1.1.1 cleanly printing only the answer + TTL.'}},
            {lineNumber: 2, rawLine: 'dig +trace api.example.com A', role: 'verify', explanation: {ar: 'يتتبع الرحلة الكاملة من Root Servers حتى السيرفر المعتمد.', en: 'Walks the entire hierarchy from root hints to authoritative NS.'}},
          ],
        },
      },
      {
        id: 'art-net-3',
        title: {ar: 'المقال الثالث: فحص شهادات TLS وسلسلة الثقة عبر OpenSSL', en: 'Article 3: Auditing TLS Certificates, SNI & Expiry with OpenSSL'},
        tone: 'emerald',
        icon: 'verified',
        readingMin: 4,
        deepExplanation: {ar: 'أغلب أعطال 502 أو SSL_ERROR سببها انتهاء صلاحية الشهادة أو نسيان الشهادة الوسيطة (Intermediate). أداة openssl s_client تحاكي المصافحة وتطبع السلسلة الكاملة.', en: 'Most TLS outages stem from expired leaf certs or missing intermediates. openssl s_client prints the complete chain and expiration dates.'},
        bulletPoints: [
          {ar: 'مرر -servername دائماً عند اختبار خوادم تستضيف عدة دومينات.', en: 'Always pass -servername for SNI virtual hosts.'},
          {ar: 'Verify return code: 0 (ok) يعني أن السلسلة سليمة بالكامل.', en: 'Verify return code: 0 (ok) proves the trust chain is complete.'},
        ],
        annotatedCommand: {
          id: 'cmd-openssl-check',
          title: {ar: 'فحص الشهادة وتاريخ الانتهاء من الطرفية', en: 'Inspect Live TLS Chain & Expiration Date'},
          context: {ar: 'يتصل بمنفذ 443 ويرسل SNI ثم يطبع تواريخ الصلاحية.', en: 'Connects over port 443 with SNI and prints cert dates.'},
          expectedInsight: {ar: 'التأكد من صحة الشهادة وتاريخ تجديدها التلقائي.', en: 'Confirms cert renewal succeeded and dates are valid.'},
          lines: [
            {lineNumber: 1, rawLine: 'echo | openssl s_client -connect api.example.com:443 -servername api.example.com 2>/dev/null \\', role: 'core', explanation: {ar: 'يفتح مصافحة TLS ويرسل اسم النطاق ثم يغلق الإدخال تلقائياً.', en: 'Performs TLS handshake with SNI and closes stdin cleanly.'}},
            {lineNumber: 2, rawLine: '  | openssl x509 -noout -subject -dates', role: 'verify', explanation: {ar: 'يستخرج اسم النطاق وتاريخي البداية والانتهاء للشهادة.', en: 'Extracts Subject CN and notBefore/notAfter timestamps.'}},
          ],
        },
      },
    ],
  },
  'nginx-reverse-proxy': {
    mindMap: {
      rootTitle: {ar: 'خادم Nginx كوكيل عكسي وموزع أحمال', en: 'Nginx Reverse Proxy & Load Balancing'},
      rootSubtitle: {ar: 'كيف يدير Nginx آلاف الاتصالات المتزامنة بدون حظر؟', en: 'How Nginx handles 10k+ concurrent connections with event-driven I/O'},
      branches: [
        {
          id: 'nginx-event-loop',
          title: {ar: 'المعمارية غير المتزامنة (Master / Workers)', en: 'Event-Driven Master & Worker Model'},
          tone: 'blue',
          icon: 'hub',
          summary: {ar: 'بدلاً من Thread لكل مستخدم، يعمل كل Worker بحلقة أحداث epoll غير محظورة.', en: 'Instead of one thread per request, Nginx workers run non-blocking epoll event loops.'},
          children: [
            {
              id: 'nginx-workers',
              label: {ar: 'ضبط worker_processes auto و worker_connections', en: 'worker_processes & worker_connections'},
              detail: {ar: 'تحديد عامل لكل نواة CPU مع آلاف الاتصالات المفتوحة في الذاكرة بأقل استهلاك RAM.', en: 'One pinned worker per CPU core scales to tens of thousands of sockets in megabytes of RAM.'},
              commandSnippet: 'nginx -T | grep -E "worker_processes|worker_connections"',
            },
          ],
        },
        {
          id: 'nginx-upstream',
          title: {ar: 'توزيع الأحمال والحفاظ على الاتصال (Keepalive)', en: 'Upstream Pools & Keepalive Reuse'},
          tone: 'emerald',
          icon: 'alt_route',
          summary: {ar: 'إعادة استخدام اتصال TCP مع التطبيقات الخلفية يقلل زمن الاستجابة واستهلاك CPU.', en: 'Keeping persistent TCP sockets to backend upstreams eliminates repeated handshakes.'},
          children: [
            {
              id: 'nginx-keepalive-trap',
              label: {ar: 'تفعيل HTTP/1.1 مع Connection "" داخل proxy', en: 'proxy_http_version 1.1 Required'},
              detail: {ar: 'افتراضياً يستخدم Nginx HTTP/1.0 مع الخلفية فيغلق الاتصال بعد كل طلب؛ تفعيل 1.1 يجعل keepalive يعمل فعلياً.', en: 'Nginx defaults to HTTP/1.0 upstream which closes sockets; set proxy_http_version 1.1 and clear Connection header.'},
              pitfallNote: {ar: 'بدون proxy_set_header Connection ""; لن يتم إعادة استخدام أي اتصال في upstream!', en: 'Without clearing the Connection header, keepalive upstream pooling silently fails.'},
            },
          ],
        },
        {
          id: 'nginx-errors',
          title: {ar: 'تفسير 502 مقابل 504 في الإنتاج', en: '502 Bad Gateway vs 504 Timeout'},
          tone: 'rose',
          icon: 'error_outline',
          summary: {ar: 'الفرق الدقيق يحدد هل التطبيق متوقف أم بطيء في الرد.', en: 'Distinguishing refused/crashed backends from slow database queries.'},
          children: [
            {
              id: '502-vs-504',
              label: {ar: '502 تعني الاتصال رُفض، 504 تعني انتهاء المهلة', en: '502 = Connection Refused; 504 = Read Timeout'},
              detail: {ar: 'في 502 التطبيق لا يستمع أو سقط؛ في 504 التطبيق استلم الطلب وتأخر عن proxy_read_timeout.', en: '502 means upstream socket closed/refused; 504 means backend accepted the request but exceeded proxy_read_timeout.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-nginx-ar',
        channel: 'DevOps By Arabic / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Nginx كـ Reverse Proxy و Load Balancer عملياً', en: 'Nginx Reverse Proxy & Load Balancing Explained in Arabic'},
        analogyTitle: {ar: 'تشبيه موظف الاستقبال الفندقي الخبير', en: 'The High-Speed Hotel Concierge Analogy'},
        analogyBody: {ar: 'Nginx هو موظف الاستقبال أمام المكاتب الخلفية: يستقبل آلاف الزوار، يفك تشفير هوياتهم (TLS Termination)، يوزعهم على المكاتب الأقل ازدحاماً، ويرد بالملفات الثابتة من درجه فوراً دون إزعاج المبرمجين بالداخل.', en: 'Nginx acts as the concierge: terminating TLS at the edge, serving static files from memory, shielding backends from slow clients, and balancing traffic across healthy app servers.'},
        keyTakeaways: [
          {ar: 'اختبر الإعدادات دائماً بأمر nginx -t قبل عمل reload حتى لا تسقط الخدمة.', en: 'Always run nginx -t before systemctl reload nginx to avoid syntax outages.'},
          {ar: 'استخدم X-Real-IP و X-Forwarded-For ليرى التطبيق عنوان المستخدم الحقيقي.', en: 'Forward X-Real-IP and X-Forwarded-For so backend logs record real client IPs.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=nginx+reverse+proxy+load+balancer+arabic',
      },
      {
        id: 'yt-nginx-en',
        channel: 'TechWorld with Nana / Hussein Nasser',
        channelLang: 'EN',
        seriesTitle: {ar: 'لماذا يتفوق Nginx في استهلاك الذاكرة وكيف تضبط Timeouts؟', en: 'Nginx Architecture, Buffering & Upstream Timeouts'},
        analogyTitle: {ar: 'حماية العمال السريعين من العملاء أصحاب الإنترنت البطيء', en: 'Buffering Slow Mobile Clients Away from Fast App Workers'},
        analogyBody: {ar: 'عندما يكون جهاز العميل على شبكة 3G بطيئة، يستلم Nginx الرد الكامل من Node/Python في 10ms ويحرره فوراً لخدمة طلب آخر، بينما يتولى Nginx إرسال البايتات ببطء للعميل.', en: 'Proxy buffering lets a fast app worker hand off a 2MB JSON response to Nginx in 10ms and move on, while Nginx trickles bytes out to slow 3G clients.'},
        keyTakeaways: [
          {ar: 'systemctl reload nginx يطبق الإعدادات الجديدة بدون إسقاط اتصال واحد نشط.', en: 'Graceful reload spawns new workers with new config while old workers drain open sockets.'},
          {ar: 'اضبط max_fails و fail_timeout لعزل السيرفر المتعطل تلقائياً.', en: 'Configure max_fails and fail_timeout for passive upstream circuit breaking.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Hussein+Nasser+Nginx+architecture+reverse+proxy',
      },
    ],
    studyArticles: [
      {
        id: 'art-nginx-1',
        title: {ar: 'المقال الأول: الاختبار الآمن وإعادة التحميل بدون لحظة توقف', en: 'Article 1: Zero-Downtime Config Validation & Graceful Reloads'},
        tone: 'emerald',
        icon: 'sync',
        readingMin: 4,
        deepExplanation: {ar: 'خطأ فاصلة منقوطة واحدة في nginx.conf قد يوقف كل مواقع الشركة إذا استخدمت restart مباشرة. القاعدة الذهبية هي اختبار الصيغة ثم reload.', en: 'A single missing semicolon crashes Nginx on restart. The production rule is strict syntax testing followed by a graceful worker reload.'},
        bulletPoints: [
          {ar: 'أمر nginx -t يفحص كل الملفات المضمنة داخل conf.d و sites-enabled.', en: 'nginx -t recursively validates all included virtual hosts.'},
          {ar: 'reload يرسل إشارة SIGHUP فيبدل العمال بسلاسة دون قطع الجلسات.', en: 'reload sends SIGHUP so active downloads finish on old workers while new requests hit new workers.'},
        ],
        annotatedCommand: {
          id: 'cmd-nginx-reload',
          title: {ar: 'نمط التحديث الآمن لملفات Nginx', en: 'Safe Nginx Test & Graceful Reload Pipeline'},
          context: {ar: 'يتحقق من الصيغة ثم يعيد التحميل فقط إذا نجح الفحص.', en: 'Only triggers reload if syntax test exits 0.'},
          expectedInsight: {ar: 'صفر ثواني توقف عند تحديث المسارات أو الشهادات.', en: 'Zero dropped client requests during live configuration updates.'},
          lines: [
            {lineNumber: 1, rawLine: 'sudo nginx -t && sudo systemctl reload nginx', role: 'core', explanation: {ar: 'المعامل && يمنع إعادة التحميل إذا اكتشف nginx -t أي خطأ.', en: 'Short-circuit && prevents reload if config syntax fails.'}},
            {lineNumber: 2, rawLine: 'tail -n 20 /var/log/nginx/error.log', role: 'verify', explanation: {ar: 'يتأكد من خلو سجل الأخطاء من أي تحذيرات بعد التفعيل.', en: 'Verifies no upstream or permission warnings appeared post-reload.'}},
          ],
        },
      },
      {
        id: 'art-nginx-2',
        title: {ar: 'المقال الثاني: تشخيص أخطاء 502 و 504 من سجل Nginx', en: 'Article 2: Distinguishing 502 vs 504 in Nginx Error Logs'},
        tone: 'rose',
        icon: 'bug_report',
        readingMin: 4,
        deepExplanation: {ar: 'عندما يظهر للمستخدم 502 Bad Gateway أو 504 Gateway Timeout، فإن سطر الخطأ في error.log يخبرك بدقة هل المشكلة Connection refused أم upstream timed out.', en: 'Inspecting error.log separates connection refused (dead process/wrong port) from upstream timed out (slow DB/blocked event loop).'},
        bulletPoints: [
          {ar: 'Connection refused: تأكد من تشغيل الخدمة على المنفذ الصحيح أو الـ Unix Socket.', en: 'Connection refused: verify target port or Unix socket permissions.'},
          {ar: 'timed out: افحص استعلامات قاعدة البيانات أو ارفع proxy_read_timeout للتقارير الثقيلة.', en: 'timed out: profile slow backend queries or tune proxy_read_timeout carefully.'},
        ],
        annotatedCommand: {
          id: 'cmd-nginx-502',
          title: {ar: 'استخراج أخطاء الـ Upstream الحقيقية', en: 'Filter Live Upstream 502/504 Errors'},
          context: {ar: 'يستخرج الأخطاء الحرجة مع عرض مسارات ملفات الإعداد الفعالة.', en: 'Extracts upstream failure lines and inspects active proxy_pass targets.'},
          expectedInsight: {ar: 'كشف عنوان IP/Port المكسور في ثانية واحدة.', en: 'Pinpoints the exact failing upstream address.'},
          lines: [
            {lineNumber: 1, rawLine: 'grep -E "connect\\(\\) failed|timed out" /var/log/nginx/error.log | tail -n 10', role: 'danger', explanation: {ar: 'يعرض آخر 10 أسباب دقيقة لأعطال 502 و 504.', en: 'Shows exact 502 connection failures vs 504 read timeouts.'}},
            {lineNumber: 2, rawLine: 'nginx -T 2>/dev/null | grep -E "upstream|proxy_pass|server "', role: 'verify', explanation: {ar: 'يطبع الإعداد الكامل المجمّع للتأكد من عدم وجود ملف مكرر يطغى على آخر.', en: 'Dumps effective compiled config to catch shadowed server blocks.'}},
          ],
        },
      },
      {
        id: 'art-nginx-3',
        title: {ar: 'المقال الثالث: تفعيل الضغط Gzip/Brotli والـ Rate Limiting للحماية', en: 'Article 3: Enabling Compression & Rate Limiting at the Edge'},
        tone: 'blue',
        icon: 'shield',
        readingMin: 4,
        deepExplanation: {ar: 'تفعيل limit_req_zone على مسارات تسجيل الدخول و gzip على JSON يخفض تكلفة Bandwidth بنسبة 70% ويحمي الخلفية من هجمات التخمين أو الازدحام المفاجئ.', en: 'Edge rate limiting protects auth endpoints while gzip compression shrinks JSON payloads by ~70%, slashing egress costs and latency.'},
        bulletPoints: [
          {ar: 'استخدم burst و nodelay في limit_req للسماح بدفقات قصيرة طبيعية دون رفض المستخدمين.', en: 'Pair limit_req with burst and nodelay to tolerate short natural spikes.'},
          {ar: 'لا تضغط الصور أو الملفات المضغوطة مسبقاً لتجنب إهدار الـ CPU.', en: 'Exclude already-compressed binary formats like PNG/ZIP from gzip.'},
        ],
        annotatedCommand: {
          id: 'cmd-nginx-headers',
          title: {ar: 'التحقق من تفعيل Gzip والـ Security Headers', en: 'Verify Gzip Compression & Security Headers via curl'},
          context: {ar: 'يرسل ترويسة Accept-Encoding: gzip ويتفحص رد الخادم.', en: 'Requests compressed headers and inspects Content-Encoding.'},
          expectedInsight: {ar: 'رؤية Content-Encoding: gzip يثبت نجاح تقليص حجم البيانات.', en: 'Seeing Content-Encoding: gzip confirms edge compression is active.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -I -H "Accept-Encoding: gzip" https://api.example.com/v1/catalog', role: 'core', explanation: {ar: 'يرسل طلب HEAD ويطلب نسخة مضغوطة لفحص الترويسات فقط.', en: 'Sends HEAD request advertising gzip support.'}},
          ],
        },
      },
    ],
  },
  'linux-kernel-socket-opt': {
    mindMap: {
      rootTitle: {ar: 'تحسين نواة Linux ومقابس TCP بالـ sysctl', en: 'Linux Kernel & TCP Socket Optimization'},
      rootSubtitle: {ar: 'كيف تتعامل النواة مع 50,000 اتصال متزامن دون امتلاء الـ TIME_WAIT؟', en: 'Tuning kernel queues and socket reuse for 50k+ concurrent connections'},
      branches: [
        {
          id: 'tcp-queues',
          title: {ar: 'طوابير الاتصال: somaxconn و tcp_max_syn_backlog', en: 'Accept & SYN Backlog Queues'},
          tone: 'blue',
          icon: 'queue',
          summary: {ar: 'عندما يتجاوز تدفق المستخدمين حجم طابور الاستقبال تسقط الحزم بصمت.', en: 'Undersized SYN and accept queues silently drop bursts before the app even sees them.'},
          children: [
            {
              id: 'somaxconn-detail',
              label: {ar: 'رفع net.core.somaxconn من 128 إلى 65535', en: 'Raising net.core.somaxconn to 65535'},
              detail: {ar: 'يحدد الحد الأقصى للاتصالات المكتملة المنتظرة في طابور accept() الخاص بـ Nginx أو Envoy.', en: 'Caps completed connections waiting for accept() by Nginx or Envoy.'},
              commandSnippet: 'sysctl net.core.somaxconn net.ipv4.tcp_max_syn_backlog',
            },
          ],
        },
        {
          id: 'ephemeral-ports',
          title: {ar: 'نفاد المنافذ المؤقتة وحالة TIME_WAIT', en: 'Ephemeral Port Exhaustion & TIME_WAIT'},
          tone: 'emerald',
          icon: 'swap_horiz',
          summary: {ar: 'كل اتصال صادر من Reverse Proxy إلى Backend يحجز منفذاً مؤقتاً لمدة 60 ثانية في TIME_WAIT.', en: 'Outbound proxy-to-backend sockets linger in TIME_WAIT for 60s consuming ephemeral ports.'},
          children: [
            {
              id: 'tw-reuse',
              label: {ar: 'ip_local_port_range + tcp_tw_reuse=1', en: 'Expanding Port Range & tcp_tw_reuse=1'},
              detail: {ar: 'توسيع النطاق من 1024-65000 يضاعف السعة وتفعيل tw_reuse يسمح بإعادة استخدام المقابس بأمان.', en: 'Widens outbound port pool to 64k ports and safely reuses TIME_WAIT sockets for outgoing traffic.'},
              pitfallNote: {ar: 'إعداد tcp_tw_recycle أُلغي تماماً من نواة Linux 4.12 لأنه يكسر أجهزة NAT.', en: 'Never use tcp_tw_recycle; it was removed in Linux 4.12 for breaking NAT clients.'},
            },
          ],
        },
        {
          id: 'bbr-congestion',
          title: {ar: 'خوارزمية Google BBR لتسريع نقل البيانات', en: 'TCP BBR Congestion Control'},
          tone: 'violet',
          icon: 'bolt',
          summary: {ar: 'تستبدل CUBIC التقليدية بقياس عرض النطاق الفعلي والزمن، مما يضاعف السرعة في الشبكات المزدحمة.', en: 'Replaces loss-based CUBIC with bottleneck bandwidth & RTT pacing for far higher throughput.'},
          children: [
            {
              id: 'bbr-qdisc',
              label: {ar: 'تفعيل fq مع tcp_bbr', en: 'Pairing net.core.default_qdisc=fq with bbr'},
              detail: {ar: 'خوارزمية BBR تتطلب طابور Fair Queue (fq) لضبط إيقاع إرسال الحزم بسلاسة.', en: 'BBR relies on fq packet pacing to eliminate bufferbloat and retransmit bursts.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-sysctl-ar',
        channel: 'Free4arab / DevOps Performance',
        channelLang: 'AR',
        seriesTitle: {ar: 'تحسين أداء Linux للسيرفرات عالية الضغط (sysctl tuning)', en: 'High-Concurrency Linux Kernel Tuning in Arabic'},
        analogyTitle: {ar: 'تشبيه بوابات رسوم الطريق السريع', en: 'The Highway Toll Booth Queue Analogy'},
        analogyBody: {ar: 'معامل somaxconn هو طول الحارة أمام بوابة التذاكر؛ إن كانت تتسع لـ 128 سيارة فقط ووصلت 1000 سيارة معاً سترجع البقية للخلف أو تتعطل، حتى لو كان الموظف بالداخل سريعاً جداً.', en: 'somaxconn is the holding lane before the toll booth. Even fast backend workers cannot help if the kernel drops arriving cars because the queue cap is too small.'},
        keyTakeaways: [
          {ar: 'اجعل التعديلات دائمة في /etc/sysctl.d/99-devops-tuning.conf ثم نفّذ sysctl --system.', en: 'Persist tuning in /etc/sysctl.d/99-tuning.conf and apply via sysctl --system.'},
          {ar: 'راقب سقوط الحزم أولاً عبر nstat أو netstat -s قبل تغيير أي قيمة عشوائياً.', en: 'Verify ListenDrops or TCPTimeWaitOverflow counters before tuning blindly.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=linux+kernel+tuning+sysctl+somaxconn+arabic',
      },
      {
        id: 'yt-sysctl-en',
        channel: 'Hussein Nasser / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'شرح طوابير TCP و TIME_WAIT وخوارزمية BBR من الداخل', en: 'TCP Queues, TIME_WAIT & BBR Internals'},
        analogyTitle: {ar: 'لماذا تمنع FinOps من شراء سيرفرات إضافية؟', en: 'Why Kernel Tuning Beats Buying Extra EC2 Nodes'},
        analogyBody: {ar: 'كثير من الفرق تشتري 4 سيرفرات إضافية لأن CPU 20% والطلبات تسقط، بينما السبب الحقيقي هو امتلاء ephemeral ports أو somaxconn! ضبط 5 سطور في sysctl يوفر آلاف الدولارات شهرياً.', en: 'Teams often overprovision EC2 fleets because requests drop at 20% CPU, when the real bottleneck is port exhaustion or tiny accept queues.'},
        keyTakeaways: [
          {ar: 'افحص ss -s لترى العدد الإجمالي لمقابس TIME_WAIT بنظرة واحدة.', en: 'Run ss -s to inspect total sockets in TIME_WAIT at a glance.'},
          {ar: 'تفعيل BBR يحسن سرعة تحميل الأصول والتواصل بين المناطق السحابية بوضوح.', en: 'Enabling BBR visibly accelerates cross-AZ and WAN payload transfers.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Hussein+Nasser+TCP+somaxconn+TIME_WAIT+BBR',
      },
    ],
    studyArticles: [
      {
        id: 'art-kopt-1',
        title: {ar: 'المقال الأول: اكتشاف اختناق طوابير النواة قبل ترقية الهاردوير', en: 'Article 1: Detecting Kernel Accept-Queue Drops Before Scaling Up'},
        tone: 'blue',
        icon: 'analytics',
        readingMin: 4,
        deepExplanation: {ar: 'قبل أن تطلب سيرفرات أكبر وتدفع فاتورة أعلى، تأكد عبر عدادات النواة إن كانت هناك حزم تسقط عند باب الشبكة بسبب صغر طابور الاستقبال أو نفاد المنافذ.', en: 'Before buying larger VMs, inspect kernel socket counters to see if connections are silently dropping in the SYN/accept queues.'},
        bulletPoints: [
          {ar: 'ListenOverflows و ListenDrops يعنيان أن التطبيق لا يلاحق Accept Queue.', en: 'ListenOverflows indicates the kernel accept queue overflowed.'},
          {ar: 'أداة ss -s تعرض ملخص المقابس المفتوحة والـ TIME_WAIT في أجزاء من الثانية.', en: 'ss -s summarizes socket states in milliseconds.'},
        ],
        annotatedCommand: {
          id: 'cmd-ss-summary',
          title: {ar: 'فحص ملخص المقابس وإحصائيات سقوط الاتصال', en: 'Inspect Socket States & Kernel Drop Counters'},
          context: {ar: 'يجمع بين ملخص ss وعدّاد سقوط طابور الاستماع في النواة.', en: 'Combines ss summary with kernel listen drop metrics.'},
          expectedInsight: {ar: 'اكتشاف تراكم TIME_WAIT أو ListenDrops بدليل رقمي قاطع.', en: 'Provides hard evidence of socket exhaustion or backlog overflows.'},
          lines: [
            {lineNumber: 1, rawLine: 'ss -s', role: 'core', explanation: {ar: 'يطبع عدد الاتصالات النشطة والمغلقة وفي حالة TIME_WAIT.', en: 'Displays socket totals including established and TIME_WAIT counts.'}},
            {lineNumber: 2, rawLine: 'nstat -az TcpExtListenOverflows TcpExtListenDrops', role: 'verify', explanation: {ar: 'يتحقق إن كانت النواة قد أسقطت طلبات لامتلاء somaxconn.', en: 'Checks whether kernel dropped incoming SYNs due to full accept queue.'}},
          ],
        },
      },
      {
        id: 'art-kopt-2',
        title: {ar: 'المقال الثاني: تفعيل tcp_tw_reuse و BBR عبر sysctl.d', en: 'Article 2: Applying Persistent Socket Reuse & BBR Tuning'},
        tone: 'emerald',
        icon: 'tune',
        readingMin: 5,
        deepExplanation: {ar: 'استخدام ملف مخصص داخل /etc/sysctl.d/ يبقي الإعدادات نظيفة ومحفوظة بعد إعادة التشغيل دون تلويث الملف الرئيسي للنظام.', en: 'Dropping a dedicated config inside /etc/sysctl.d/ keeps tuning modular, version-controlled via Ansible, and reboot-safe.'},
        bulletPoints: [
          {ar: 'الرقم 99 في بداية اسم الملف يضمن تطبيقه أخيراً بعد الإعدادات الافتراضية.', en: 'Prefixing 99- ensures overrides apply after OS defaults.'},
          {ar: 'ادمج BBR مع fq للحصول على أقصى استقرار عند فقدان الحزم.', en: 'Pair BBR congestion control with fq qdisc for smooth pacing.'},
        ],
        annotatedCommand: {
          id: 'cmd-sysctl-apply',
          title: {ar: 'كتابة وتطبيق إعدادات النواة دون Reboot', en: 'Write & Apply Live sysctl Tuning'},
          context: {ar: 'يحفظ الإعدادات في /etc/sysctl.d/99-net.conf ويفعلها فوراً.', en: 'Persists kernel tuning and applies without rebooting.'},
          expectedInsight: {ar: 'تضاعف سعة المقابس وتفعيل BBR في نفس اللحظة.', en: 'Immediately doubles port capacity and enables BBR.'},
          lines: [
            {lineNumber: 1, rawLine: 'sudo sysctl -w net.core.somaxconn=65535 net.ipv4.tcp_tw_reuse=1', role: 'core', explanation: {ar: 'يرفع الطابور ويفعّل إعادة استخدام المقابس بالذاكرة فوراً.', en: 'Applies high accept queue and TIME_WAIT reuse live.'}},
            {lineNumber: 2, rawLine: 'sudo sysctl -w net.core.default_qdisc=fq net.ipv4.tcp_congestion_control=bbr', role: 'flag', explanation: {ar: 'يحول التحكم بالازدحام إلى Google BBR.', en: 'Switches TCP congestion algorithm to Google BBR.'}},
            {lineNumber: 3, rawLine: 'sysctl net.ipv4.tcp_available_congestion_control', role: 'verify', explanation: {ar: 'يتأكد أن وحدة BBR محملة ومدعومة بالنواة الحالية.', en: 'Confirms BBR kernel module is loaded and active.'}},
          ],
        },
      },
      {
        id: 'art-kopt-3',
        title: {ar: 'المقال الثالث: توفير التكلفة عبر موازنة مقابس الشبكة في الميكروسيرفس', en: 'Article 3: FinOps Impact — Preventing NAT & Proxy Port Starvation'},
        tone: 'violet',
        icon: 'savings',
        readingMin: 4,
        deepExplanation: {ar: 'توسيع المنافذ المؤقتة وتفعيل keepalive معاً يمنع أخطاء الاتصال العشوائية في ساعات الذروة ويسمح لسيرفر واحد بمعالجة ضِعف عدد الطلبات بنفس التكلفة.', en: 'Combining wider ephemeral port ranges with upstream keepalive eliminates peak-hour dial failures and doubles throughput per VM.'},
        bulletPoints: [
          {ar: 'نطاق 1024 65535 يمنح 64,511 منفذاً صادراً بدلاً من 28,232 افتراضياً.', en: '1024 65535 provides 64k outbound sockets instead of the ~28k default.'},
        ],
        annotatedCommand: {
          id: 'cmd-port-range',
          title: {ar: 'توسيع نطاق المنافذ المؤقتة', en: 'Expand Outbound Ephemeral Port Range'},
          context: {ar: 'يضبط النطاق الأوسع لمقابس العميل الصادرة.', en: 'Widens kernel ip_local_port_range safely.'},
          expectedInsight: {ar: 'حماية البوابات والـ Sidecars من نفاد المنافذ.', en: 'Prevents proxy/sidecar port exhaustion under burst traffic.'},
          lines: [
            {lineNumber: 1, rawLine: 'sudo sysctl -w net.ipv4.ip_local_port_range="1024 65535"', role: 'core', explanation: {ar: 'يرفع سقف المنافذ الصادرة لأقصى مدى آمن.', en: 'Expands available ephemeral client ports from 28k to ~64k.'}},
          ],
        },
      },
    ],
  },
  'linux-disk-memory-tuning': {
    mindMap: {
      rootTitle: {ar: 'إدارة الذاكرة و Page Cache وامتلاء القرص/Inodes', en: 'Memory, Page Cache, Disk I/O & Inode Tuning'},
      rootSubtitle: {ar: 'لماذا يظهر free -h الذاكرة ممتلئة رغم عدم وجود عطل؟', en: 'Why Linux "uses" free RAM as cache and how Inodes crash servers'},
      branches: [
        {
          id: 'page-cache',
          title: {ar: 'حقيقة استهلاك الذاكرة: Available مقابل Free', en: 'Available RAM vs Free RAM (Page Cache)'},
          tone: 'emerald',
          icon: 'memory',
          summary: {ar: 'نظام Linux يستغل الذاكرة غير المستخدمة كـ Page Cache لتسريع قراءة الملفات ويعيدها فوراً للتطبيقات عند الطلب.', en: 'Linux borrows unused RAM for disk Page Cache and reclaims it instantly when apps allocate.'},
          children: [
            {
              id: 'swappiness-rule',
              label: {ar: 'ضبط vm.swappiness=1 أو 10 لقواعد البيانات', en: 'Lowering vm.swappiness for Production Databases'},
              detail: {ar: 'القيمة الافتراضية 60 تدفع النواة لنقل ذاكرة التطبيق إلى القرص البطيء مبكراً؛ خفضها لـ 10 يحافظ على سرعة Redis و Postgres.', en: 'Default 60 swaps app pages too aggressively; setting 1–10 keeps database pages hot in RAM.'},
              commandSnippet: 'free -m && sysctl vm.swappiness',
            },
          ],
        },
        {
          id: 'inode-trap',
          title: {ar: 'مشكلة القرص الفارغ الممتلئ (100% Inodes)', en: 'The 100% Inodes Trap (df -h vs df -i)'},
          tone: 'rose',
          icon: 'disc_full',
          summary: {ar: 'ملايين الملفات الصغيرة (sessions/cache) تستهلك كل أرقام الـ Inodes فيتوقف السيرفر عن الكتابة رغم وجود GBs متاحة.', en: 'Millions of tiny files exhaust filesystem inodes, causing "No space left" even with gigabytes free.'},
          children: [
            {
              id: 'deleted-open-files',
              label: {ar: 'ملفات محذوفة ما زالت مفتوحة (lsof +L1)', en: 'Deleted Files Still Held Open by a Process'},
              detail: {ar: 'حذف ملف سجل ضخم بـ rm أثناء كتابة التطبيق فيه لا يحرر المساحة إلا بـ truncate أو reload.', en: 'Deleting an active log via rm frees the directory entry only; space stays locked until the process closes the FD.'},
              commandSnippet: 'sudo lsof +L1 | head -n 15',
              pitfallNote: {ar: 'استخدم truncate -s 0 logfile بدلاً من rm logfile لتفريغ السجلات النشطة بأمان.', en: 'Use truncate -s 0 logfile rather than rm when shrinking an active log file.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-mem-ar',
        channel: 'Elzero / Free4arab Linux Mastery',
        channelLang: 'AR',
        seriesTitle: {ar: 'فهم الذاكرة ومساحة القرص و Inodes وحل مشكلة امتلاء السيرفر', en: 'Linux Memory, Cache, Inodes & Disk Cleanup in Arabic'},
        analogyTitle: {ar: 'تشبيه فهرس الكتاب وأرفف المكتبة', en: 'The Library Index Cards (Inodes) vs Shelf Space Analogy'},
        analogyBody: {ar: 'تخيل القرص كرفوف كتب، والـ Inodes كبطاقات الفهرس: إذا وضعت مليون ورقة صغيرة جداً (كل ورقة في بطاقة فهرس) ستنفد بطاقات الفهرس من الدرج (df -i 100%) رغم أن 70% من الرفوف ما زالت فارغة!', en: 'Disk blocks are shelf space; inodes are index cards. Storing a million tiny 1KB files burns all index cards (df -i 100%) even with 70% shelf space left.'},
        keyTakeaways: [
          {ar: 'انظر دائماً إلى عمود available في free -h وليس عمود free فقط.', en: 'Always read the available column in free -h, never just free.'},
          {ar: 'فعّل logrotate بضغط قديم يومي لمنع انفجار ملفات السجلات.', en: 'Automate logrotate with compression so logs never choke root storage.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=linux+inodes+df+i+free+m+buff+cache+arabic',
      },
      {
        id: 'yt-mem-en',
        channel: 'KodeKloud / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'تشخيص امتلاء القرص و I/O Wait و OOM Killer في الإنتاج', en: 'Linux Disk Troubleshooting, iostat & OOM Killer'},
        analogyTitle: {ar: 'لماذا ينقذ الفحص قبل الترقية فاتورة التخزين؟', en: 'Reclaiming Ghost Storage Saves Unnecessary Volume Expansions'},
        analogyBody: {ar: 'إضافة مساحة قرص سحابية في AWS EBS لا يمكن تقليصها لاحقاً بسهولة! اكتشاف ملف سجل محذوف عالق أو تنظيف كاش قديم يعيد لك 40GB في ثوانٍ بدون دولار إضافي.', en: 'Expanding cloud EBS volumes is permanent; hunting deleted-but-open files and pruning stale logs reclaims gigabytes at zero cost.'},
        keyTakeaways: [
          {ar: 'راقب %wa (I/O wait) في top/iostat لاكتشاف بطء القرص.', en: 'Watch %wa (I/O wait) to separate disk saturation from CPU bottlenecks.'},
          {ar: 'ابحث عن رسائل Out of memory في dmesg -T عند سقوط خدمات ثقيلة.', en: 'Check dmesg -T for OOM killer events whenever processes vanish.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=linux+lsof+deleted+files+disk+full+inodes',
      },
    ],
    studyArticles: [
      {
        id: 'art-disk-1',
        title: {ar: 'المقال الأول: اكتشاف اللصوص الخفيين للمساحة (df -i و lsof +L1)', en: 'Article 1: Catching Invisible Disk & Inode Exhaustion'},
        tone: 'rose',
        icon: 'folder_delete',
        readingMin: 4,
        deepExplanation: {ar: 'عندما تتوقف قاعدة البيانات بسبب عدم وجود مساحة رغم أن df -h يظهر مساحة متوفرة، فأنت أمام أحد أمرين: نفاد الـ Inodes أو ملف محذوف ما زال محجوزاً.', en: 'When writes fail despite free gigabytes in df -h, you hit either 100% inode exhaustion or deleted files still held open by an active process.'},
        bulletPoints: [
          {ar: 'df -i يفحص نسبة استهلاك أرقام الملفات على كل قسم.', en: 'df -i reveals per-mount inode saturation.'},
          {ar: 'lsof +L1 يسرد الملفات التي عدد روابطها صفر لكنها ما زالت تأخذ مساحة.', en: 'lsof +L1 finds zero-link deleted files still consuming disk blocks.'},
        ],
        annotatedCommand: {
          id: 'cmd-inode-lsof',
          title: {ar: 'فحص Inodes والملفات المحذوفة العالقة', en: 'Audit Inode Usage & Open Deleted Files'},
          context: {ar: 'يكشف سبب خطأ No space left on device الحقيقي.', en: 'Pinpoints hidden storage exhaustion causes.'},
          expectedInsight: {ar: 'تحديد العملية التي تحجز المساحة وإفراغها بأمان.', en: 'Identifies exact PID locking phantom disk blocks.'},
          lines: [
            {lineNumber: 1, rawLine: 'df -hT && df -i', role: 'core', explanation: {ar: 'يقارن المساحة المتاحة مع نسبة استهلاك Inodes فوراً.', en: 'Compares block space vs inode saturation side by side.'}},
            {lineNumber: 2, rawLine: 'sudo lsof +L1 | sort -k7 -rn | head -n 10', role: 'verify', explanation: {ar: 'يرتب أكبر 10 ملفات محذوفة ما زالت مفتوحة في الذاكرة.', en: 'Ranks the top 10 largest deleted-but-open files.'}},
          ],
        },
      },
      {
        id: 'art-disk-2',
        title: {ar: 'المقال الثاني: قراءة free -m والـ Page Cache دون ذعر', en: 'Article 2: Reading Linux RAM Metrics & Tuning Swappiness'},
        tone: 'emerald',
        icon: 'memory',
        readingMin: 4,
        deepExplanation: {ar: 'كلمة free الصغيرة لا تعني أزمة ذاكرة! المؤشر الحقيقي هو available الذي يجمع الذاكرة الفارغة + الكاش القابل للاسترجاع فوراً بدون تأخير.', en: 'Low "free" RAM is normal in Linux; "available" includes reclaimable Page Cache ready for apps immediately.'},
        bulletPoints: [
          {ar: 'احسب المتاح الحقيقي من عمود available في free -m.', en: 'Always judge headroom via free -m available column.'},
        ],
        annotatedCommand: {
          id: 'cmd-mem-tune',
          title: {ar: 'فحص الذاكرة وضبط swappiness', en: 'Inspect Available RAM & Tune vm.swappiness'},
          context: {ar: 'يعرض الذاكرة الحقيقية ثم يضبط أولوية عدم استخدام Swap.', en: 'Checks real headroom and tunes swap aggressiveness.'},
          expectedInsight: {ar: 'حماية زمن استجابة قواعد البيانات من التبديل للقرص البطيء.', en: 'Prevents latency spikes caused by premature page swapping.'},
          lines: [
            {lineNumber: 1, rawLine: 'free -m', role: 'core', explanation: {ar: 'يعرض استهلاك RAM و buff/cache و available بالميجابايت.', en: 'Shows RAM, buff/cache, and available headroom in MB.'}},
            {lineNumber: 2, rawLine: 'sudo sysctl -w vm.swappiness=10', role: 'flag', explanation: {ar: 'يأمر النواة بتجنب الـ Swap قدر الإمكان ما لم تقترب الذاكرة من الامتلاء الفعلي.', en: 'Tells kernel to keep application pages in RAM unless memory pressure is high.'}},
          ],
        },
      },
      {
        id: 'art-disk-3',
        title: {ar: 'المقال الثالث: تقليص حجم السجلات وتوفير تكلفة التخزين', en: 'Article 3: FinOps Cleanup — Shrinking Oversized Logs Safely'},
        tone: 'blue',
        icon: 'cleaning_services',
        readingMin: 3,
        deepExplanation: {ar: 'تدوير السجلات وتفريغ السجلات النشطة بأداة truncate يمنع انقطاع الخدمة ويوفر فاتورة التخزين السحابي.', en: 'Truncating runaway active logs and pruning stale journals preserves disk health without rebooting services.'},
        bulletPoints: [
          {ar: 'journalctl --vacuum-time=7d يحذف سجلات أقدم من أسبوع بأمان تام.', en: 'journalctl --vacuum-time=7d trims old binary logs cleanly.'},
        ],
        annotatedCommand: {
          id: 'cmd-disk-clean',
          title: {ar: 'تنظيف journald وتفريغ ملف سجل نشط بأمان', en: 'Vacuum Systemd Logs & Safely Truncate Active Log'},
          context: {ar: 'يحرر جيجابايت من المساحة دون كسر File Descriptor للتطبيق.', en: 'Reclaims gigabytes safely without breaking open log file descriptors.'},
          expectedInsight: {ar: 'تحرير المساحة فوراً في df -h بدون إعادة تشغيل Nginx.', en: 'Immediately drops disk usage in df -h without restarting Nginx.'},
          lines: [
            {lineNumber: 1, rawLine: 'sudo journalctl --vacuum-size=500M', role: 'core', explanation: {ar: 'يقلص حجم سجلات systemd لأقصى حد 500 ميجابايت.', en: 'Caps systemd journal retention at 500MB.'}},
            {lineNumber: 2, rawLine: 'sudo truncate -s 0 /var/log/nginx/access.log', role: 'verify', explanation: {ar: 'يفرّغ الملف إلى 0 بايت مع بقاء مقبض الملف مفتوحاً بسلام.', en: 'Zeroes out an active log file while preserving its inode and FD.'}},
          ],
        },
      },
    ],
  },
  'git-trunk-rebase': {
    mindMap: {
      rootTitle: {ar: 'إتقان Git في الفرق الهندسية: Trunk, Rebase & Bisect', en: 'Production Git: Trunk-Based Dev, Rebase & Bisect'},
      rootSubtitle: {ar: 'لماذا تفشل الفروع الطويلة وكيف نحافظ على تاريخ نظيف؟', en: 'Why long-lived branches hurt CI/CD and how to keep history linear'},
      branches: [
        {
          id: 'git-tbd',
          title: {ar: 'التطوير القائم على الجذع (Trunk-Based Dev)', en: 'Trunk-Based Development vs GitFlow'},
          tone: 'blue',
          icon: 'account_tree',
          summary: {ar: 'فروع قصيرة العمر (أقل من يومين) تندمج يومياً في main لتغذية CI/CD المستمر.', en: 'Short-lived feature branches merged daily into main keep integration conflicts tiny.'},
          children: [
            {
              id: 'feature-flags',
              label: {ar: 'إخفاء الميزات غير المكتملة بـ Feature Flags', en: 'Shipping Incomplete Work Behind Feature Flags'},
              detail: {ar: 'بدلاً من إبقاء فرع معلقاً لأسبوعين، ندمج الكود معطلاً خلف علم تشغيل ونفعّله عند الجاهزية.', en: 'Merge safely to main dark behind a toggle rather than accumulating merge conflicts.'},
            },
          ],
        },
        {
          id: 'git-rebase',
          title: {ar: 'Rebase الخطي مقابل Merge وأمان force-with-lease', en: 'Linear Rebase & Safe Force Pushing'},
          tone: 'emerald',
          icon: 'merge_type',
          summary: {ar: 'إعادة بناء التزاماتك فوق أحدث main تجعل التتبع سهلاً وتمنع تشابك السجل.', en: 'Rebasing places your commits cleanly on top of latest main for simple bisecting.'},
          children: [
            {
              id: 'force-lease-rule',
              label: {ar: 'استخدم --force-with-lease ولا تستخدم --force أبداً', en: 'Always --force-with-lease, Never --force'},
              detail: {ar: 'يتحقق قبل الكتابة أنه لم يدفع زميل أي تعديل جديد على نفس الفرع، مما يمنع مسح عمل الآخرين.', en: 'Checks remote ref hash first so you never overwrite a teammate’s newly pushed commit.'},
              commandSnippet: 'git push --force-with-lease origin feature/auth',
            },
          ],
        },
        {
          id: 'git-bisect',
          title: {ar: 'صائد الأعطال السريع: git bisect', en: 'Binary Search Bug Hunting (git bisect)'},
          tone: 'violet',
          icon: 'search',
          summary: {ar: 'يجد الـ commit المسبب للعطل بين 1,000 تعديل في 10 خطوات فقط عبر البحث الثنائي.', en: 'Finds the exact regression commit out of 1,000 commits in just ~10 binary steps.'},
          children: [
            {
              id: 'bisect-flow',
              label: {ar: 'تحديد good و bad وتشغيل الاختبار تلقائياً', en: 'Automated git bisect run'},
              detail: {ar: 'يمكن ربط bisect بأمر اختبار ليحدد الجاني تلقائياً دون تدخل بشري.', en: 'Pass your test script to git bisect run to pinpoint breaking commits automatically.'},
              commandSnippet: 'git bisect start HEAD v1.4.0 && git bisect run npm test',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-git-ar',
        channel: 'Elzero Web School / Ahmed Elfakharany',
        channelLang: 'AR',
        seriesTitle: {ar: 'احتراف Git و GitHub وتجنب مشاكل الدمج في العمل الجماعي', en: 'Git & GitHub Mastery for Teams in Arabic'},
        analogyTitle: {ar: 'تشبيه خط الزمن النظيف مقابل تقاطع الطرق المزدحم', en: 'The Clean Highway vs Spaghetti Intersection Analogy'},
        analogyBody: {ar: 'الـ Merge المتكرر يصنع تقاطع طرق متشابكاً يصعب فيه معرفة متى دخل العطل، بينما Rebase يرتب عربات القطار في خط مستقيم لتقرأ تاريخ المشروع ككتاب واضح.', en: 'Excessive merge commits create a tangled spaghetti graph; rebasing feature branches keeps commit history as readable as chapters in a book.'},
        keyTakeaways: [
          {ar: 'لا تعيد كتابة التاريخ (rebase) على فرع main المشترك أبداً!', en: 'Golden Rule: Never rebase commits already pushed to shared main.'},
          {ar: 'استخدم git reflog كصندوق أسود لاسترجاع أي commit حُذف بالخطأ.', en: 'Use git reflog as your safety net to recover accidentally reset commits.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Elzero+Git+rebase+merge+arabic',
      },
      {
        id: 'yt-git-en',
        channel: 'TechWorld with Nana / ByteByteGo',
        channelLang: 'EN',
        seriesTitle: {ar: 'Trunk-Based Development ولماذا تعتمده شركات الـ High-Performing DevOps', en: 'Why Elite DevOps Teams Use Trunk-Based Development'},
        analogyTitle: {ar: 'جحيم الدمج المتأخر (Merge Hell)', en: 'Escaping Merge Hell Before Release Day'},
        analogyBody: {ar: 'كلما طال بقاء الكود خارج main زادت تكلفة دمجه بشكل أسي. الدمج اليومي الصغير يجعل الـ CI يكتشف الأخطاء وهي بحجم سطرين لا ألف سطر.', en: 'Integration pain grows exponentially with branch age. Daily small merges keep CI feedback tight and rollbacks trivial.'},
        keyTakeaways: [
          {ar: 'أتمت git bisect run لاكتشاف سبب بطء أو كسر الاختبارات خلال دقائق.', en: 'Automate regression isolation with git bisect run.'},
          {ar: 'حافظ على رسائل Commit واضحة وقابلة للفهم عند القراءة بعد سنة.', en: 'Write atomic commits with clear context for future incident responders.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=TechWorld+with+Nana+Git+rebase+trunk+based',
      },
    ],
    studyArticles: [
      {
        id: 'art-git-1',
        title: {ar: 'المقال الأول: تحديث فرعك بـ Rebase والدفع الآمن', en: 'Article 1: Syncing Feature Branches with Rebase & Safe Force Push'},
        tone: 'emerald',
        icon: 'merge',
        readingMin: 4,
        deepExplanation: {ar: 'للحفاظ على فرع الميزة محدثاً بأحدث ما في main دون حشو التاريخ برسائل Merge branch main، نجلب التحديثات ثم نعيد تمركز التزاماتنا فوقها.', en: 'Keep feature branches clean by fetching origin/main and replaying local commits linearly on top.'},
        bulletPoints: [
          {ar: 'git fetch origin يجلب التغييرات دون تعديل ملفاتك الحالية.', en: 'git fetch downloads refs without touching your working tree.'},
          {ar: 'استخدم --force-with-lease عند الدفع بعد التعديل المحلي.', en: 'Protect teammates from overwritten commits using --force-with-lease.'},
        ],
        annotatedCommand: {
          id: 'cmd-git-rebase',
          title: {ar: 'سير عمل Rebase الآمن قبل فتح Pull Request', en: 'Safe Rebase & Force-with-Lease Workflow'},
          context: {ar: 'يحدّث فرع العمل بأحدث تعديلات main ويدفع بأمان.', en: 'Replays feature commits onto latest origin/main safely.'},
          expectedInsight: {ar: 'تاريخ خطي نظيف وجاهز للمراجعة والدمج السريع.', en: 'Clean linear PR diff ready for automated CI checks.'},
          lines: [
            {lineNumber: 1, rawLine: 'git fetch origin main', role: 'setup', explanation: {ar: 'يجلب أحدث تعديلات main البعيد دون دمج تلقائي.', en: 'Downloads latest origin/main commits without mutating current branch.'}},
            {lineNumber: 2, rawLine: 'git rebase origin/main', role: 'core', explanation: {ar: 'يعيد تطبيق التزاماتك واحد تلو الآخر فوق أحدث نقطة في main.', en: 'Reapplies your branch commits cleanly on top of origin/main.'}},
            {lineNumber: 3, rawLine: 'git push --force-with-lease', role: 'verify', explanation: {ar: 'يرفع التاريخ المحدث فقط إذا لم يتغير الفرع على الخادم.', en: 'Safely updates the remote branch unless another commit arrived.'}},
          ],
        },
      },
      {
        id: 'art-git-2',
        title: {ar: 'المقال الثاني: البحث الثنائي عن سبب العطل بأمر git bisect', en: 'Article 2: Finding Breaking Commits Fast with git bisect'},
        tone: 'blue',
        icon: 'find_in_page',
        readingMin: 4,
        deepExplanation: {ar: 'بدلاً من قراءة 500 Commit يدوياً لمعرفة متى كُسرت ميزة، يقسم git bisect النطاق إلى النصف في كل خطوة حتى يعزله في ثوانٍ.', en: 'Instead of manually reading 500 diffs, git bisect cuts search space in half each step to isolate the culprit.'},
        bulletPoints: [
          {ar: 'تحتاج فقط لنقطة تعرف أنها مكسورة (bad) ونقطة قديمة سليمة (good).', en: 'Supply one broken ref (HEAD) and one known-good release tag.'},
        ],
        annotatedCommand: {
          id: 'cmd-git-bisect',
          title: {ar: 'تشغيل البحث الثنائي التلقائي عن العطل', en: 'Automated Binary Search for Regressions'},
          context: {ar: 'يبحث بين HEAD ووسم v2.1.0 باستخدام سكريبت اختبار.', en: 'Bisects between v2.1.0 and HEAD using a test command.'},
          expectedInsight: {ar: 'يطبع رقم الـ commit المتسبب في العطل بدقة 100%.', en: 'Prints the exact SHA of the first bad commit.'},
          lines: [
            {lineNumber: 1, rawLine: 'git bisect start HEAD v2.1.0', role: 'core', explanation: {ar: 'يبدأ البحث بين النسخة الحالية المكسورة ووسم قديم سليم.', en: 'Starts binary search between broken HEAD and good tag v2.1.0.'}},
            {lineNumber: 2, rawLine: 'git bisect run npm test', role: 'verify', explanation: {ar: 'يشغل الاختبار عند كل خطوة تلقائياً حتى يكتشف الجاني.', en: 'Automatically runs test suite per midpoint until culprit is found.'}},
            {lineNumber: 3, rawLine: 'git bisect reset', role: 'setup', explanation: {ar: 'يعيدك إلى فرعك الأصلي بعد انتهاء التحقيق.', en: 'Returns repository HEAD back to your starting branch.'}},
          ],
        },
      },
      {
        id: 'art-git-3',
        title: {ar: 'المقال الثالث: استرجاع أي عمل ضائع عبر صندوق Git الأسود (reflog)', en: 'Article 3: Recovering Lost Commits with git reflog'},
        tone: 'amber',
        icon: 'restore',
        readingMin: 3,
        deepExplanation: {ar: 'حتى لو نفذت git reset --hard بالخطأ أو حذفت فرعاً، يحتفظ Git بسجل حركات HEAD لمدة 30-90 يوماً في reflog لتستعيد عملك بسطر واحد.', en: 'Even after accidental reset --hard or bad rebases, git reflog remembers every local HEAD movement so nothing is truly lost.'},
        bulletPoints: [
          {ar: 'reflog محلي على جهازك ويحمي عملك من أغلب أخطاء Git البشرية.', en: 'reflog tracks local pointer history across rebases and resets.'},
        ],
        annotatedCommand: {
          id: 'cmd-git-reflog',
          title: {ar: 'استعادة commit حُذف بعد reset --hard', en: 'Recovering Commits After Accidental Hard Reset'},
          context: {ar: 'يستعرض سجل الحركات ثم ينشئ فرع إنقاذ عند النقطة المطلوبة.', en: 'Inspects reflog and creates a recovery branch at prior state.'},
          expectedInsight: {ar: 'استرجاع الكود كاملاً في ثوانٍ بدون فقد أي سطر.', en: 'Restores lost work cleanly onto a safe recovery branch.'},
          lines: [
            {lineNumber: 1, rawLine: 'git reflog -n 10', role: 'core', explanation: {ar: 'يعرض آخر 10 تحركات لمؤشر HEAD مع أرقامها HEAD@{n}.', en: 'Lists last 10 HEAD transitions with index pointers.'}},
            {lineNumber: 2, rawLine: 'git switch -c recovery-branch HEAD@{2}', role: 'verify', explanation: {ar: 'ينشئ فرعاً جديداً آمناً يعيد حالة المشروع كما كانت قبل الخطأ.', en: 'Creates a safe branch restoring repo state from 2 steps ago.'}},
          ],
        },
      },
    ],
  },
  'registries-immutability': {
    mindMap: {
      rootTitle: {ar: 'سجلات الصور وحتمية عدم التغيير (Digest Immutability)', en: 'Container Registries & Immutable SHA256 Digests'},
      rootSubtitle: {ar: 'لماذا يعتبر وسم :latest خطراً أمنياً ومعمارياً؟', en: 'Why mutable :latest tags break rollbacks and how digests guarantee determinism'},
      branches: [
        {
          id: 'tag-vs-digest',
          title: {ar: 'الوسم القابل للتغيير (:latest) مقابل البصمة الثابتة (@sha256)', en: 'Mutable Tags vs Immutable SHA256 Digests'},
          tone: 'rose',
          icon: 'fingerprint',
          summary: {ar: 'الوسم مجرد لافتة يمكن تحريكها لنسخة أخرى، أما @sha256 فهو بصمة رياضية لا تتغير أبداً.', en: 'A tag is a movable pointer; a SHA256 digest is a cryptographic guarantee of exact bytes.'},
          children: [
            {
              id: 'digest-pin',
              label: {ar: 'خطر اختلاف النسخ بين العُقد مع :latest', en: 'Node Drift Caused by :latest'},
              detail: {ar: 'عقدة 1 سحبت :latest أمس وعقدة 2 سحبته اليوم؛ أصبحت نسختان مختلفتان تعملان في نفس الـ Cluster!', en: 'Node A pulled :latest yesterday and Node B pulled today—your cluster now runs two different builds.'},
              commandSnippet: 'docker inspect --format="{{index .RepoDigests 0}}" app:v1.2.0',
            },
          ],
        },
        {
          id: 'oci-layers',
          title: {ar: 'تشريح حزمة OCI والمستودعات الحديثة', en: 'OCI Manifests, Blobs & Multi-Arch Images'},
          tone: 'blue',
          icon: 'inventory_2',
          summary: {ar: 'الصورة تتكون من Manifest List (يدعم amd64 و arm64) يشير إلى طبقات مضغوطة قابلة للمشاركة.', en: 'OCI Manifest Indexes map architectures (amd64/arm64) to deduplicated compressed layer blobs.'},
          children: [
            {
              id: 'crane-inspect',
              label: {ar: 'فحص السجل البعيد دون سحب الصورة بأداة crane', en: 'Zero-Download Manifest Inspection'},
              detail: {ar: 'تستطيع قراءة الطبقات وحجمها ووسومها مباشرة من Registry API دون استهلاك قرص أو شبكة.', en: 'Inspect remote manifests, layers, and digests directly via Registry v2 API without docker pull.'},
              commandSnippet: 'crane manifest ghcr.io/org/api:1.4.2',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-reg-ar',
        channel: 'DevOps By Arabic / Tresmerge',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Container Registry وخطر استخدام Tag latest في الإنتاج', en: 'Container Registries & Image Immutability in Arabic'},
        analogyTitle: {ar: 'تشبيه علبة الدواء بتاريخ الصلاحية مقابل البصمة الرقمية', en: 'The Handwritten Label vs Sealed Batch Number Analogy'},
        analogyBody: {ar: 'استخدام :latest يشبه كتابة "أحدث خلطة" بقلم رصاص على زجاجة دواء؛ غداً قد يضع الصيدلي دواءً آخر بنفس الملصق! أما SHA256 Digest فهو رقم التشغيلة المختوم بالشمع الأحمر الذي يضمن تطابق كل ذرة.', en: 'Using :latest is like sticking a pencil label on a medicine bottle; a SHA256 digest is a tamper-proof batch serial guaranteeing identical bytes across every server.'},
        keyTakeaways: [
          {ar: 'فعّل Immutability Tags في AWS ECR / GitHub Packages لمنع الكتابة فوق نفس الإصدار.', en: 'Enable Tag Immutability on ECR/GHCR to forbid overwriting release tags.'},
          {ar: 'ثبّت الصور في Kubernetes بالصيغة image@sha256:... لـ Rollback مضمون.', en: 'Pin production deployments by @sha256 digest for deterministic rollbacks.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=docker+registry+sha256+digest+latest+tag+arabic',
      },
      {
        id: 'yt-reg-en',
        channel: 'Bret Fisher / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'كيف تعمل السجلات (ECR / GHCR / Harbor) وتخزين الطبقات المشتركة؟', en: 'How Container Registries Store Layers & Enforce Immutability'},
        analogyTitle: {ar: 'مشاركة الطبقات السفلية يوفر 80% من مساحة السجل', en: 'Content-Addressable Storage Deduplicates Base Layers'},
        analogyBody: {ar: 'إذا كانت 50 خدمة تبني فوق نفس طبقة Alpine، يخزن السجل طبقة Alpine مرة واحدة فقط (Content-Addressable Blob) ويرفع الفارق البسيط في كل Release.', en: 'If 50 microservices share the same base OS blob, the registry stores it once and references its hash across every manifest.'},
        keyTakeaways: [
          {ar: 'اربط كل صورة مبنية بـ Git Commit SHA في وسم واضح (sha-9f3a2c1).', en: 'Tag built images with git-sha so you always trace code to container.'},
          {ar: 'اضبط Lifecycle Policies لحذف صور التجارب (PR previews) بعد 14 يوماً لتقليل الفاتورة.', en: 'Configure ECR/registry lifecycle rules to expire untagged PR images after 14 days.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Bret+Fisher+docker+image+digest+immutable+tags',
      },
    ],
    studyArticles: [
      {
        id: 'art-reg-1',
        title: {ar: 'المقال الأول: استخراج وتثبيت بصمة SHA256 من السجل البعيد', en: 'Article 1: Resolving & Pinning Immutable SHA256 Digests'},
        tone: 'blue',
        icon: 'verified',
        readingMin: 4,
        deepExplanation: {ar: 'الخطوة الأولى في أي CI/CD احترافي هي تحويل وسم الإصدار إلى Digest غير قابل للتعديل قبل إرساله إلى Kubernetes أو ArgoCD.', en: 'Production CD pipelines resolve semantic tags into immutable @sha256 digests before updating deployment manifests.'},
        bulletPoints: [
          {ar: 'البصمة تضمن أن البيئة التجريبية والإنتاج تشغلان نفس البايتات حرفياً.', en: 'Digests ensure staging and production run identical verified bytes.'},
        ],
        annotatedCommand: {
          id: 'cmd-reg-digest',
          title: {ar: 'استعلام بصمة الصورة الثابتة بدون تحميلها', en: 'Resolve Immutable Digest Without Pulling Layers'},
          context: {ar: 'يسحب الـ RepoDigest من السجل أو Docker محلياً.', en: 'Queries manifest digest cleanly for pinning.'},
          expectedInsight: {ar: 'الحصول على سلسلة @sha256 الجاهزة للنشر الآمن.', en: 'Produces the exact immutable reference for production YAML.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker manifest inspect ghcr.io/acme/orders:v2.4.0 | grep -m1 digest', role: 'core', explanation: {ar: 'يفحص Manifest السجل عن بُعد ويستخرج البصمة دون تنزيل الطبقات.', en: 'Queries remote registry manifest and prints the SHA256 digest.'}},
            {lineNumber: 2, rawLine: 'docker inspect --format="{{index .RepoDigests 0}}" ghcr.io/acme/orders:v2.4.0', role: 'verify', explanation: {ar: 'يطبع المرجع الكامل بصيغة image@sha256:... للصقه في ملف الإنتاج.', en: 'Formats the pinned image@sha256 string ready for deployment.'}},
          ],
        },
      },
      {
        id: 'art-reg-2',
        title: {ar: 'المقال الثاني: تشخيص Multi-Arch Manifest (x86 مقابل ARM64)', en: 'Article 2: Supporting Graviton ARM64 & AMD64 via Manifest Lists'},
        tone: 'emerald',
        icon: 'devices',
        readingMin: 4,
        deepExplanation: {ar: 'لتشغيل خوادم AWS Graviton الأوفر بنسبة 40% دون كسر لابتوبات المطورين، نبني Manifest واحد يضم معماريتين في نفس الوسم.', en: 'Multi-arch OCI manifests ship both linux/amd64 and linux/arm64 under one tag, enabling cheap AWS Graviton nodes effortlessly.'},
        bulletPoints: [
          {ar: 'إذا نسيت دعم arm64 ستظهر رسالة exec format error عند التشغيل على Graviton.', en: 'Missing arm64 layers trigger immediate exec format error on Graviton nodes.'},
        ],
        annotatedCommand: {
          id: 'cmd-buildx-multi',
          title: {ar: 'بناء ورفع صورة تدعم المعماريتين معاً', en: 'Build & Push Multi-Architecture Image (amd64 + arm64)'},
          context: {ar: 'يبني نسخة واحدة مشتركة تعمل على السيرفرات التقليدية و ARM64.', en: 'Builds and pushes unified manifest list.'},
          expectedInsight: {ar: 'الانتقال السلس لمعالجات ARM الأقل تكلفة بدون أي تعارض.', en: 'Unlocks 20-40% compute FinOps savings seamlessly.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker buildx build --platform linux/amd64,linux/arm64 \\', role: 'core', explanation: {ar: 'يأمر Buildx بتجميع الصورة لمعماريتي x86 و ARM في خطوة واحدة.', en: 'Compiles target layers for both amd64 and arm64 architectures.'}},
            {lineNumber: 2, rawLine: '  -t ghcr.io/acme/api:v2.4.0 --push .', role: 'verify', explanation: {ar: 'يرفع الطبقات والـ Manifest Index إلى السجل مباشرة.', en: 'Pushes both architectures and binds them under a single index tag.'}},
          ],
        },
      },
      {
        id: 'art-reg-3',
        title: {ar: 'المقال الثالث: سياسات التنظيف الآلي وتقليص فاتورة التخزين', en: 'Article 3: Registry Lifecycle Policies to Cut Storage Waste'},
        tone: 'amber',
        icon: 'auto_delete',
        readingMin: 3,
        deepExplanation: {ar: 'بقاء صور كل Pull Request للأبد يحوّل فاتورة ECR إلى آلاف الدولارات سنوياً. قواعد Lifecycle تحذف الصور غير الموسومة والقديمة تلقائياً.', en: 'Unbounded PR build images quietly bloat ECR bills. Lifecycle rules automatically expire untagged layers and old dev tags.'},
        bulletPoints: [
          {ar: 'احفظ دائماً آخر 10-20 صورة إنتاجية (prod-*) وامسح صور pr-* بعد 7 أيام.', en: 'Retain latest 20 prod-* tags while expiring pr-* previews after 7 days.'},
        ],
        annotatedCommand: {
          id: 'cmd-ecr-lifecycle',
          title: {ar: 'معاينة واختبار صور السجل القديمة', en: 'Audit & Filter Old Untagged Registry Images'},
          context: {ar: 'يفحص الصور غير الموسومة في المستودع قبل تطبيق سياسة الحذف.', en: 'Lists untagged manifest digests consuming dead storage.'},
          expectedInsight: {ar: 'تحديد حجم المساحة الضائعة القابلة للاسترداد فوراً.', en: 'Quantifies reclaimable storage before enabling automated expiry.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ecr list-images --repository-name orders-api --filter tagStatus=UNTAGGED', role: 'core', explanation: {ar: 'يعرض كل البصمات اليتيمة التي لم يعد لها أي وسم وتستنزف الفاتورة.', en: 'Lists orphaned untagged digests silently accruing storage fees.'}},
          ],
        },
      },
    ],
  },
  'git-monorepo-speed': {
    mindMap: {
      rootTitle: {ar: 'تسريع Git و Monorepo في الـ CI', en: 'Git & Monorepo CI Speed Optimization'},
      rootSubtitle: {ar: 'تقليص زمن الاستنساخ من 4 دقائق إلى 6 ثوانٍ', en: 'Cutting CI clone times from 4 minutes to 6 seconds'},
      branches: [
        {
          id: 'shallow-clone',
          title: {ar: 'الاستنساخ السطحي (--depth 1 و --filter=blob:none)', en: 'Shallow & Treeless Clones'},
          tone: 'emerald',
          icon: 'speed',
          summary: {ar: 'الـ CI غالباً يحتاج آخر لقطة للكود فقط وليس 10 سنوات من تاريخ المستودع.', en: 'CI runners rarely need 10 years of binary commit history just to run unit tests.'},
          children: [
            {
              id: 'treeless-vs-shallow',
              label: {ar: 'متى نستخدم --depth 1 ومتى --filter=blob:none؟', en: 'Shallow (--depth=1) vs Blobless (--filter=blob:none)'},
              detail: {ar: 'استخدم --depth 1 للبناء البسيط، و --filter=blob:none عند الحاجة لحساب git diff بين الفروع.', en: 'Use --depth=1 for stateless builds, and --filter=blob:none when CI scripts inspect commit history or diffs.'},
              commandSnippet: 'git clone --depth 1 --single-branch https://github.com/org/mono.git',
            },
          ],
        },
        {
          id: 'sparse-checkout',
          title: {ar: 'الاستنساخ الانتقائي للـ Monorepo (Sparse Checkout)', en: 'Git Sparse Checkout for Monorepos'},
          tone: 'blue',
          icon: 'filter_alt',
          summary: {ar: 'إذا تغير مجلد services/billing فقط، لا تسحب 30 خدمة أخرى على قرص الـ Runner.', en: 'Fetch only services/billing rather than downloading 30 unrelated services.'},
          children: [
            {
              id: 'cone-mode',
              label: {ar: 'تفعيل --cone لأقصى سرعة فهرسة', en: 'Cone Mode Path Filtering'},
              detail: {ar: 'وضع cone يسرّع مطابقة المجلدات بدرجة O(1) ويقلل زمن فحص Git status في المستودعات الضخمة.', en: 'Cone mode accelerates directory matching and keeps git status fast in huge monorepos.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-mono-ar',
        channel: 'Ahmed Elfakharany / Elzero Git Track',
        channelLang: 'AR',
        seriesTitle: {ar: 'تسريع Git مع المشاريع الضخمة وتقليص زمن الـ CI', en: 'Speeding Up Large Git Monorepos in CI (Arabic)'},
        analogyTitle: {ar: 'استعارة صفحة اليوم بدلاً من سحب الأرشيف التاريخي للمكتبة', en: 'Grabbing Today’s Edition vs Hauling the Entire Archive'},
        analogyBody: {ar: 'عمل git clone كامل في كل تشغيل CI يشبه نقل أرشيف جريدة عمره 15 سنة فقط لتقرأ عدد اليوم! معامل --depth 1 يعطيك عدد اليوم في ثوانٍ ويوفر تكلفة دقائق الـ CI Runner.', en: 'A full git clone on every CI run is like hauling 15 years of newspaper archives just to read today’s front page.'},
        keyTakeaways: [
          {ar: 'انتبه: أدوات مثل SonarQube أو Semantic Release تحتاج fetch-depth: 0 لحساب الفروقات.', en: 'Caveat: Tools like SonarQube or semantic-release need full commit history.'},
          {ar: 'فعّل git sparse-checkout لعزل بناء كل خدمة داخل Monorepo.', en: 'Use sparse-checkout in monorepos to keep build times constant as teams grow.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=git+shallow+clone+sparse+checkout+monorepo',
      },
      {
        id: 'yt-mono-en',
        channel: 'DevOps Directive / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'استراتيجيات Monorepo CI: كاش التبعيات واكتشاف المسارات المتغيرة', en: 'Monorepo CI Path Filtering & Partial Clones'},
        analogyTitle: {ar: 'تشغيل اختبارات الخدمة المتأثرة فقط', en: 'Only Test What Actually Changed'},
        analogyBody: {ar: 'إذا عدّل مطور ملف README أو خدمة الدفع، فلماذا تبني تطبيق الهاتف وتختبر خدمة الشحن؟ اكتشاف git diff --name-only يوفر 75% من تكلفة وقت الـ Runners.', en: 'Why rebuild 20 services when one README changed? Path filtering cuts CI runner minutes by up to 75%.'},
        keyTakeaways: [
          {ar: 'ادمج --filter=blob:none مع --no-checkout ثم sparse-checkout set.', en: 'Combine --filter=blob:none with sparse-checkout cone mode for giant repos.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=monorepo+ci+optimization+sparse+checkout+git',
      },
    ],
    studyArticles: [
      {
        id: 'art-mono-1',
        title: {ar: 'المقال الأول: مقارنة --depth 1 و --filter=blob:none في CI', en: 'Article 1: Shallow vs Blobless Clones in CI Pipelines'},
        tone: 'emerald',
        icon: 'bolt',
        readingMin: 4,
        deepExplanation: {ar: 'استخدام Partial Clone (--filter=blob:none) يعطيك تاريخ الالتزامات كاملاً لأدوات التدقيق بدون تحميل محتوى الملفات القديمة إلا عند الحاجة الفعلية.', en: 'Blobless partial clones retain full commit history for diffs and versioning while skipping heavy historical file blobs.'},
        bulletPoints: [
          {ar: 'وفر حتى 90% من حجم البيانات المنقولة إلى GitHub Actions / GitLab Runner.', en: 'Cut clone network transfer by up to 90%.'},
        ],
        annotatedCommand: {
          id: 'cmd-git-blobless',
          title: {ar: 'استنساخ جزئي فائق السرعة مع دعم تاريخ الفروع', en: 'Ultra-Fast Blobless Partial Clone'},
          context: {ar: 'يسحب شجرة التاريخ فقط دون ملفات الإصدارات القديمة.', en: 'Downloads commits/trees while deferring old blob payloads.'},
          expectedInsight: {ar: 'بدء خطوة الاختبار في ثوانٍ مع الحفاظ على أوامر git log و git diff.', en: 'Sub-10-second clone while preserving full git log/diff capability.'},
          lines: [
            {lineNumber: 1, rawLine: 'git clone --filter=blob:none --single-branch https://github.com/org/platform.git', role: 'core', explanation: {ar: 'يمنع تحميل محتوى الملفات التاريخية ويجلب الفرع المطلوب فقط.', en: 'Skips downloading historical file blobs and limits fetch to default branch.'}},
            {lineNumber: 2, rawLine: 'git diff --name-only origin/main...HEAD', role: 'verify', explanation: {ar: 'يستخرج قائمة الملفات المتغيرة فقط لتحديد الخدمات التي ستُبنى.', en: 'Lists changed paths accurately to trigger selective builds.'}},
          ],
        },
      },
      {
        id: 'art-mono-2',
        title: {ar: 'المقال الثاني: سحب مجلد واحد فقط من Monorepo بأمر sparse-checkout', en: 'Article 2: Fetching Only One Service Folder via Sparse Checkout'},
        tone: 'blue',
        icon: 'folder_special',
        readingMin: 4,
        deepExplanation: {ar: 'في المستودعات العملاقة التي تضم عشرات الخدمات، يمكنك إخبار Git ألا يفك ضغط أي ملف خارج مجلد الخدمة التي تعمل عليها.', en: 'Spare checkout instructs Git to populate the working directory exclusively with the service folders your job needs.'},
        bulletPoints: [
          {ar: 'يقلل استهلاك مساحة قرص الـ Runner ويمنع امتلاء التخزين المؤقت.', en: 'Dramatically reduces disk I/O and workspace footprint on CI runners.'},
        ],
        annotatedCommand: {
          id: 'cmd-git-sparse',
          title: {ar: 'تفعيل Sparse Checkout لمجلد خدمة واحد', en: 'Configure Cone-Mode Sparse Checkout for One Service'},
          context: {ar: 'يستنسخ الهيكل الجذري ثم يسحب services/payments فقط.', en: 'Initializes sparse cone checkout for services/payments.'},
          expectedInsight: {ar: 'قرص نظيف وسريع يحتوي على ملفات الخدمة المستهدفة فقط.', en: 'Workspace holds only services/payments plus root config.'},
          lines: [
            {lineNumber: 1, rawLine: 'git clone --filter=blob:none --no-checkout https://github.com/org/mono.git && cd mono', role: 'setup', explanation: {ar: 'يحضر البيانات الوصفية دون استخراج آلاف الملفات على القرص.', en: 'Clones metadata only without checking out files.'}},
            {lineNumber: 2, rawLine: 'git sparse-checkout init --cone && git sparse-checkout set services/payments', role: 'core', explanation: {ar: 'يحصر الاستخراج داخل مجلد خدمات الدفع فقط.', en: 'Restricts checkout scope to services/payments.'}},
            {lineNumber: 3, rawLine: 'git checkout main', role: 'verify', explanation: {ar: 'يستخرج ملفات الخدمة المحددة فقط في أقل من ثانية.', en: 'Materializes only the scoped service files onto disk.'}},
          ],
        },
      },
      {
        id: 'art-mono-3',
        title: {ar: 'المقال الثالث: استبعاد الملفات غير البرمجية في مشغلات الـ CI', en: 'Article 3: Path Triggers & FinOps CI Minute Savings'},
        tone: 'violet',
        icon: 'savings',
        readingMin: 3,
        deepExplanation: {ar: 'ربط مشغلات GitHub Actions أو GitLab بفلتر paths يوقف إهدار آلاف الدقائق المدفوعة على تعديلات التوثيق.', en: 'Path-filtered triggers prevent burning paid CI runner compute when only markdown docs or unrelated folders change.'},
        bulletPoints: [
          {ar: 'استخدم paths-ignore للملفات التوثيقية مثل *.md.', en: 'Exclude *.md and docs/** from triggering full test pipelines.'},
        ],
        annotatedCommand: {
          id: 'cmd-git-diff-paths',
          title: {ar: 'فحص هل تأثر مجلد معين في آخر Commit', en: 'Check If Specific Service Changed in Commit Range'},
          context: {ar: 'يستخدم في سكريبتات الـ CI لتقرير تشغيل البناء أو تخطيه.', en: 'Used inside CI scripts to gate expensive build steps.'},
          expectedInsight: {ar: 'خروج بحالة 0 عند عدم التغيير لتخطي البناء بأمان.', en: 'Exits cleanly so unchanged services skip redundant builds.'},
          lines: [
            {lineNumber: 1, rawLine: 'git diff --quiet HEAD~1 HEAD -- services/billing/ || echo "CHANGED"', role: 'core', explanation: {ar: 'يرجع كود خروج 1 فقط إذا حدث تعديل فعلي داخل مجلد الفواتير.', en: 'Returns exit code 1 only when files inside services/billing changed.'}},
          ],
        },
      },
    ],
  },
  'registry-finops-cache': {
    mindMap: {
      rootTitle: {ar: 'FinOps السجلات: Pull-Through Cache وتقليل Egress', en: 'Registry FinOps: Pull-Through Cache & Egress Reduction'},
      rootSubtitle: {ar: 'توفير آلاف الدولارات ومنع Rate Limits في Docker Hub', en: 'Eliminating egress bills and Docker Hub 429 pull rate limits'},
      branches: [
        {
          id: 'egress-drain',
          title: {ar: 'نزيف تكلفة الشبكة (Cross-AZ & NAT Egress)', en: 'The Hidden Cloud NAT & Egress Tax'},
          tone: 'amber',
          icon: 'payments',
          summary: {ar: 'سحب صورة 800MB عبر NAT Gateway مئات المرات يومياً في Auto-Scaling يرفع الفاتورة بصمت.', en: 'Auto-scaling nodes pulling 800MB images over public NAT Gateways burns hundreds in egress fees.'},
          children: [
            {
              id: 'pull-through',
              label: {ar: 'إعداد Pull-Through Cache محلي أو VPC Endpoint', en: 'Local Harbor Mirror / ECR Pull-Through Cache'},
              detail: {ar: 'السجل الداخلي يسحب الصورة من الإنترنت مرة واحدة فقط ثم يوزعها داخلياً بسرعة الشبكة المحلية ومجاناً.', en: 'Pull-through caches fetch upstream images once and serve all cluster pulls internally at zero NAT cost.'},
              commandSnippet: 'crane copy docker.io/library/nginx:1.27 123456.dkr.ecr.eu-west-1.amazonaws.com/cache/nginx:1.27',
            },
          ],
        },
        {
          id: 'layer-dedup',
          title: {ar: 'توحيد الصور الأساسية ومشاركة الطبقات', en: 'Golden Base Images & Layer Deduplication'},
          tone: 'emerald',
          icon: 'layers',
          summary: {ar: 'توحيد صورة أساس واحدة للشركة يجعل عقد Kubernetes تخزنها في الكاش ولا تعيد سحبها لكل خدمة.', en: 'Standardizing on one golden base image ensures kubelet caches base layers across all pods.'},
          children: [
            {
              id: 'image-gc',
              label: {ar: 'تفادي خطأ ImageGCFailed وتنظيم التنظيف', en: 'Tuning Kubelet Image Garbage Collection'},
              detail: {ar: 'ضبط imageGCHighThresholdPercent=85 يمنع امتلاء القرص دون حذف الطبقات الأساسية المستخدمة باستمرار.', en: 'Kubelet garbage collection evicts unused old layers cleanly before node disk pressure hits.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-regfin-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'تقليل تكلفة السحابة وتفادي حظر Docker Hub عبر Pull-Through Cache', en: 'Cutting Registry Egress Costs & Docker Hub Limits in Arabic'},
        analogyTitle: {ar: 'تشبيه خزان المياه المركزي للمبنى', en: 'The Building Water Tank vs Ordering Bottles Individually'},
        analogyBody: {ar: 'بدلاً من أن يطلب كل موظف توصيلاً خارجياً (NAT Egress) لنفس زجاجة المياه 500 مرة في اليوم، نضع خزاناً مركزياً (Pull-Through Cache) يجلبها مرة واحدة ويوزعها مجاناً داخل الشبكة الخاصة.', en: 'Instead of every pod ordering the same image over a paid public toll road 500 times a day, a pull-through mirror downloads it once and serves the cluster locally for free.'},
        keyTakeaways: [
          {ar: 'تفعيل ECR VPC Endpoint يلغي رسوم NAT Gateway عن سحب الصور تماماً.', en: 'Pairing ECR with VPC Endpoints eliminates NAT Gateway data processing charges.'},
          {ar: 'احذر من أخطاء Toomanyrequests (429) من Docker Hub أثناء التوسع المفاجئ.', en: 'Pull-through caches prevent production scaling failures caused by Docker Hub 429 limits.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=docker+pull+through+cache+harbor+ecr+finops',
      },
      {
        id: 'yt-regfin-en',
        channel: 'DevOps Directive / Bret Fisher',
        channelLang: 'EN',
        seriesTitle: {ar: 'تحليل طبقات الصورة وتقليل فاتورة Bandwidth في Kubernetes', en: 'Container Layer Deduplication & Registry Cost Optimization'},
        analogyTitle: {ar: 'مشاركة الأساس الواحد بين 40 خدمة', en: 'One Golden Base Image Shared Across 40 Services'},
        analogyBody: {ar: 'عندما يستخدم فريق Node.js ثلاث نسخ مختلفة وفريق Python نسختين، يفقد السجل ميزة مشاركة الطبقات؛ التوحيد على صورة أساس معتمدة يقلص التنزيل بنسبة 70%.', en: 'Standardizing teams on one curated golden base image unlocks massive layer deduplication on both registry storage and kubelet disk.'},
        keyTakeaways: [
          {ar: 'راقب حجم الصورة عبر dive أو docker history قبل رفعها للإنتاج.', en: 'Inspect layer bloat with docker history or dive before merging Dockerfiles.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Bret+Fisher+docker+hub+rate+limit+registry+cache',
      },
    ],
    studyArticles: [
      {
        id: 'art-regfin-1',
        title: {ar: 'المقال الأول: كيف يحميك Registry Mirror من أخطاء 429 ومصاريف NAT', en: 'Article 1: Eliminating 429 Rate Limits & NAT Fees via Mirrors'},
        tone: 'amber',
        icon: 'cached',
        readingMin: 4,
        deepExplanation: {ar: 'إعداد registry-mirrors في محرك الحاويات أو Pull-Through Cache داخل AWS ECR يوجّه طلبات السحب إلى مخزنك الخاص فائق السرعة.', en: 'Configuring containerd registry mirrors or ECR pull-through rules transparently routes public image pulls through your fast private VPC cache.'},
        bulletPoints: [
          {ar: 'سرعة سحب الصور ترتفع من ثوانٍ عبر الإنترنت إلى أجزاء من الثانية داخل VPC.', en: 'Pull speeds jump dramatically over intra-VPC private links.'},
        ],
        annotatedCommand: {
          id: 'cmd-regfin-mirror',
          title: {ar: 'التحقق من إعدادات Mirror وسرعة السحب في Docker', en: 'Inspect Docker Registry Mirrors & Cache Hit'},
          context: {ar: 'يعرض قائمة المرايا المفعلة في محرك الحاويات.', en: 'Confirms local registry mirror configuration.'},
          expectedInsight: {ar: 'التأكد من مرور طلبات docker.io عبر المخزن الوسيط المحلي.', en: 'Verifies docker.io pulls route through your mirror cache.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker info --format "{{json .RegistryConfig.Mirrors}}"', role: 'core', explanation: {ar: 'يطبع روابط Registry Mirrors المضبوطة داخل daemon.json.', en: 'Prints active registry mirrors configured in Docker daemon.'}},
            {lineNumber: 2, rawLine: 'docker system df', role: 'verify', explanation: {ar: 'يعرض المساحة المستخدمة والقابلة للاسترداد في الصور والحاويات.', en: 'Shows total disk footprint and reclaimable cache space.'}},
          ],
        },
      },
      {
        id: 'art-regfin-2',
        title: {ar: 'المقال الثاني: اكتشاف الطبقات المهدرة في الصور بأداة history', en: 'Article 2: Auditing Bloated Image Layers with docker history'},
        tone: 'blue',
        icon: 'layers',
        readingMin: 4,
        deepExplanation: {ar: 'أمر docker history يكشف كل طبقة وحجمها بالميجابايت لتصطاد أين اختفى الـ 600MB الزائدة (كاش apt أو مجلد node_modules dev).', en: 'docker history exposes exact byte sizes per Dockerfile instruction so you catch bloated cache directories instantly.'},
        bulletPoints: [
          {ar: 'تجاهل .git و tests داخل .dockerignore لتفادي تضخم طبقة COPY . .', en: 'Always ignore .git and local caches in .dockerignore.'},
        ],
        annotatedCommand: {
          id: 'cmd-docker-hist',
          title: {ar: 'تحليل حجم كل طبقة داخل الصورة', en: 'Inspect Per-Layer Sizes Inside a Built Image'},
          context: {ar: 'يرتب الطبقات لإبراز الطبقات الثقيلة غير الضرورية.', en: 'Prints Dockerfile instructions alongside exact layer size.'},
          expectedInsight: {ar: 'تحديد سطر واحد في Dockerfile يمكن أن يقلص حجم الصورة للنصف.', en: 'Highlights the exact instruction bloating image transfer times.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker history --no-trunc --format "table {{.Size}}\\t{{.CreatedBy}}" acme/api:latest', role: 'core', explanation: {ar: 'يطبع جدولاً مرتباً لحجم كل سطر في Dockerfile.', en: 'Displays size vs Dockerfile instruction cleanly.'}},
          ],
        },
      },
      {
        id: 'art-regfin-3',
        title: {ar: 'المقال الثالث: تنظيف الكاش التلقائي بدون كسر الكاش النشط', en: 'Article 3: Smart Pruning Without Destroying Build Cache'},
        tone: 'emerald',
        icon: 'delete_sweep',
        readingMin: 3,
        deepExplanation: {ar: 'استخدام فلاتر until=168h مع prune يمسح الطبقات الميتة القديمة فقط ويحفظ كاش آخر أسبوع لتبقى سرعة البناء عالية.', en: 'Time-filtered pruning deletes stale build layers older than 7 days while preserving hot weekly cache layers.'},
        bulletPoints: [
          {ar: 'تجنب prune -a المتكرر على Build Runners حتى لا تعيد تحميل كل الحزم من الصفر.', en: 'Avoid blind prune -a on CI runners or builds regress to cold starts.'},
        ],
        annotatedCommand: {
          id: 'cmd-prune-until',
          title: {ar: 'تنظيف الطبقات القديمة فقط مع فلتر زمني', en: 'Time-Scoped Image & Builder Cache Pruning'},
          context: {ar: 'يحذف الصور اليتيمة وكاش البناء الأقدم من 7 أيام.', en: 'Removes orphaned layers older than 168 hours.'},
          expectedInsight: {ar: 'تحرير مساحة القرص مع الحفاظ على سرعة البناء اليومي.', en: 'Reclaims runner disk while keeping recent CI cache warm.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker builder prune --filter "until=168h" -f', role: 'core', explanation: {ar: 'يمسح كاش BuildKit الأقدم من أسبوع ويحتفظ بالكاش الحديث.', en: 'Evicts BuildKit layers untouched for 7+ days.'}},
          ],
        },
      },
    ],
  },
  'git-semantic-release': {
    mindMap: {
      rootTitle: {ar: 'الإصدارات الدلالية التلقائية وتوقيع الحزم (SBOM & Cosign)', en: 'Automated Semantic Releases & Cryptographic Signing'},
      rootSubtitle: {ar: 'من رسالة commit معيارية إلى نسخة موثقة بدون تدخل بشري', en: 'From Conventional Commits to signed releases and SBOMs automatically'},
      branches: [
        {
          id: 'conv-commits',
          title: {ar: 'Conventional Commits: feat, fix, BREAKING CHANGE', en: 'Conventional Commits & SemVer Rules'},
          tone: 'blue',
          icon: 'label',
          summary: {ar: 'صياغة رسالة الالتزام تحدد تلقائياً هل يرتفع رقم Major أم Minor أم Patch.', en: 'Commit prefixes deterministically calculate Major, Minor, or Patch version bumps.'},
          children: [
            {
              id: 'semver-map',
              label: {ar: 'fix -> Patch (1.0.1) | feat -> Minor (1.1.0) | ! -> Major (2.0.0)', en: 'Commit Prefix to SemVer Mapping'},
              detail: {ar: 'توليد ملف CHANGELOG.md وأرقام الإصدارات يتم آلياً دون جدال بشري عند وقت الإطلاق.', en: 'Eliminates manual release tagging mistakes and generates changelogs automatically.'},
              commandSnippet: 'git commit -m "feat(billing): support apple pay webhooks"',
            },
          ],
        },
        {
          id: 'cosign-sbom',
          title: {ar: 'توقيع الصور بـ Cosign وتوليد قائمة المكونات SBOM', en: 'Sigstore Cosign & SBOM Supply Chain Proof'},
          tone: 'emerald',
          icon: 'verified_user',
          summary: {ar: 'إثبات رياضي أن الصورة الموجودة في الإنتاج هي فعلاً التي بناها خط الـ CI ولم يتلاعب بها أحد.', en: 'Cryptographically proves an image in production was built by your trusted CI pipeline.'},
          children: [
            {
              id: 'keyless-oidc',
              label: {ar: 'توقيع Keyless عبر هوية GitHub OIDC', en: 'Keyless OIDC Signing with Cosign'},
              detail: {ar: 'لا تحتاج لتخزين مفاتيح خاصة طويلة العمر؛ يستخدم Cosign شهادة مؤقتة مرتبطة بهوية الـ Workflow.', en: 'No long-lived private keys to leak; Cosign uses ephemeral OIDC identity certificates.'},
              commandSnippet: 'cosign verify --certificate-identity-regexp=".*" ghcr.io/org/api@sha256:...',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-sem-ar',
        channel: 'Ahmed Elfakharany / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'أتمتة الإصدارات و Semantic Versioning في مشاريع DevOps', en: 'Automating Releases with Conventional Commits in Arabic'},
        analogyTitle: {ar: 'تشبيه الختم الرسمي وكتالوج المكونات', en: 'The Official Wax Seal & Ingredient Label Analogy'},
        analogyBody: {ar: 'توقيع Cosign هو الختم الرسمي على الطرد الذي يؤكد عدم فتحه في الطريق، بينما SBOM هو جدول المكونات الغذائية على العلبة لتعرف فوراً إن ظهرت ثغرة في أي مكتبة داخلية.', en: 'Cosign is the tamper-evident wax seal proving authentic CI origin, while SBOM is the nutrition label listing every library inside so zero-day audits take seconds.'},
        keyTakeaways: [
          {ar: 'فعّل commitlint في الـ CI لإلزام الفريق بـ Conventional Commits.', en: 'Enforce Conventional Commits with commitlint in PR checks.'},
          {ar: 'احفظ ملف SBOM بصيغة SPDX أو CycloneDX كملحق مع كل إصدار.', en: 'Attach CycloneDX/SPDX SBOMs alongside every release digest.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=semantic+versioning+conventional+commits+devops+arabic',
      },
      {
        id: 'yt-sem-en',
        channel: 'Abhishek Veeramalla / DevOps Directive',
        channelLang: 'EN',
        seriesTitle: {ar: 'تأمين سلسلة التوريد البرمجية: Cosign و Syft SBOM', en: 'Software Supply Chain Security: Cosign Signing & SBOMs'},
        analogyTitle: {ar: 'لماذا لا يكفي فحص الصورة مرة واحدة عند البناء؟', en: 'Why SBOMs Matter When a Zero-Day Drops Tomorrow'},
        analogyBody: {ar: 'إذا ظهرت ثغرة خطيرة غداً، بدلاً من إعادة بناء أو فحص 200 حاوية، تبحث فقط في ملفات SBOM المخزنة لتعرف في ثانيتين أي خدمات تستخدم المكتبة المصابة.', en: 'When a zero-day drops tomorrow, querying stored SBOMs tells you in 2 seconds which production services run the vulnerable package.'},
        keyTakeaways: [
          {ar: 'اربط Kyverno في Kubernetes بالتحقق من توقيع Cosign قبل تشغيل أي Pod.', en: 'Verify Cosign signatures at Kubernetes admission time.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=cosign+sbom+supply+chain+security+kubernetes',
      },
    ],
    studyArticles: [
      {
        id: 'art-sem-1',
        title: {ar: 'المقال الأول: قواعد الترقيم الدلالي Semantic Versioning (X.Y.Z)', en: 'Article 1: Mastering SemVer & Conventional Commit Automation'},
        tone: 'blue',
        icon: 'tag',
        readingMin: 4,
        deepExplanation: {ar: 'استخدام رسائل موحدة مثل feat: و fix: يحوّل تاريخ Git إلى محرك إصدارات تلقائي يرفع الرقم ويصدر Changelog ويرفع Git Tag دون لمسة يدوية.', en: 'Standardizing commit prefixes turns Git history into a deterministic release engine that bumps SemVer and publishes tags.'},
        bulletPoints: [
          {ar: 'BREAKING CHANGE أو علامة ! بعد النوع تعني تغيير غير متوافق يستدعي رفع Major.', en: 'BREAKING CHANGE or ! suffix signals an incompatible API bump (Major).'},
        ],
        annotatedCommand: {
          id: 'cmd-sem-tag',
          title: {ar: 'التحقق من أحدث وسم والالتزامات منذ آخر إطلاق', en: 'Inspect Latest Release Tag & Commits Since Release'},
          context: {ar: 'يعرض آخر إصدار وما أضيف بعده من التزامات معيارية.', en: 'Lists commits queued since the previous SemVer tag.'},
          expectedInsight: {ar: 'توقع رقم الإصدار القادم بدقة قبل تشغيل البناء.', en: 'Predicts whether the next release will be Major, Minor, or Patch.'},
          lines: [
            {lineNumber: 1, rawLine: 'git describe --tags --abbrev=0', role: 'setup', explanation: {ar: 'يجلب اسم أحدث Git Tag منشور.', en: 'Prints the most recent release tag.'}},
            {lineNumber: 2, rawLine: 'git log $(git describe --tags --abbrev=0)..HEAD --oneline', role: 'core', explanation: {ar: 'يسرد كل الالتزامات الجديدة التي ستدخل في الإصدار القادم.', en: 'Lists every commit pending inclusion in the upcoming release.'}},
          ],
        },
      },
      {
        id: 'art-sem-2',
        title: {ar: 'المقال الثاني: توليد قائمة المكونات SBOM بأداة Syft', en: 'Article 2: Generating Fast SBOM Inventories with Syft'},
        tone: 'emerald',
        icon: 'fact_check',
        readingMin: 4,
        deepExplanation: {ar: 'تقرأ أداة Syft طبقات الصورة وتخرج جرداً كاملاً لكل حزمة OS ومكتبة برمجية وإصدارها خلال ثانيتين.', en: 'Syft scans container image layers and exports a complete CycloneDX or SPDX inventory of OS and language packages.'},
        bulletPoints: [
          {ar: 'ملف SBOM يتيح لك فحص الثغرات مجدداً بأداة Grype أو Trivy بدون سحب الصورة.', en: 'Re-scan stored SBOM JSON files anytime new CVEs emerge without pulling images.'},
        ],
        annotatedCommand: {
          id: 'cmd-syft-sbom',
          title: {ar: 'إنشاء SBOM بصيغة CycloneDX', en: 'Generate CycloneDX SBOM from Container Image'},
          context: {ar: 'يفحص صورة الإنتاج ويحفظ قائمة المكونات كملف JSON.', en: 'Exports standardized CycloneDX JSON SBOM.'},
          expectedInsight: {ar: 'رؤية شاملة لكل مكتبة داخلية لحماية سلسلة التوريد.', en: 'Full visibility into every transitive dependency inside the container.'},
          lines: [
            {lineNumber: 1, rawLine: 'syft packages ghcr.io/acme/api:v2.4.0 -o cyclonedx-json=sbom.json', role: 'core', explanation: {ar: 'يولد ملف SBOM قياسي جاهز للأرشفة أو التوقيع.', en: 'Generates machine-readable CycloneDX SBOM artifact.'}},
          ],
        },
      },
      {
        id: 'art-sem-3',
        title: {ar: 'المقال الثالث: توقيع الصورة والتحقق منها بـ Cosign', en: 'Article 3: Cryptographic Image Signing & Verification'},
        tone: 'violet',
        icon: 'enhanced_encryption',
        readingMin: 4,
        deepExplanation: {ar: 'التوقيع يرتبط بالبصمة @sha256 وليس بالـ Tag، بحيث إذا حاول مهاجم استبدال الصورة يفشل التحقق الرياضي فوراً قبل التشغيل.', en: 'Cosign signs the immutable SHA256 digest so any unauthorized binary modification fails cluster verification instantly.'},
        bulletPoints: [
          {ar: 'وقّع البصمة @sha256 دائماً وليس الوسم القابل للتغيير.', en: 'Always sign the @sha256 digest rather than a mutable tag.'},
        ],
        annotatedCommand: {
          id: 'cmd-cosign-sign',
          title: {ar: 'توقيع الصورة في CI والتحقق منها قبل النشر', en: 'Sign & Verify Image Digest with Cosign'},
          context: {ar: 'يوقّع بصمة الصورة ويربط إثبات التوقيع في السجل.', en: 'Attaches cryptographic signature to registry digest.'},
          expectedInsight: {ar: 'ضمان مصدر الصورة وحمايتها من التعديل بين CI و Kubernetes.', en: 'Guarantees end-to-end integrity from CI build to production cluster.'},
          lines: [
            {lineNumber: 1, rawLine: 'cosign sign --yes ghcr.io/acme/api@sha256:4f8a...c91e', role: 'core', explanation: {ar: 'ينشئ توقيع OIDC بدون مفاتيح ويرفعه بجانب الصورة في السجل.', en: 'Signs digest using keyless OIDC identity and uploads signature artifact.'}},
            {lineNumber: 2, rawLine: 'cosign verify --certificate-oidc-issuer https://token.actions.githubusercontent.com ghcr.io/acme/api@sha256:4f8a...c91e', role: 'verify', explanation: {ar: 'يتحقق من أن التوقيع صادر حصراً من GitHub Actions الموثوق.', en: 'Verifies signature originated strictly from GitHub Actions OIDC.'}},
          ],
        },
      },
    ],
  },
  'docker-internals': {
    mindMap: {
      rootTitle: {ar: 'ما هي الحاوية فعلياً؟ Namespaces, cgroups & OverlayFS', en: 'Docker Under the Hood: Namespaces, cgroups & OverlayFS'},
      rootSubtitle: {ar: 'الحاوية ليست VM بل عملية Linux عادية معزولة بالنواة!', en: 'A container is NOT a lightweight VM—it is an isolated Linux process!'},
      branches: [
        {
          id: 'namespaces-isolation',
          title: {ar: 'العزل البصري عبر Namespaces', en: 'Visibility Isolation: Linux Namespaces'},
          tone: 'blue',
          icon: 'visibility_off',
          summary: {ar: 'كل Namespace يخفي جزءاً من النظام عن العملية: PID, NET, MNT, UTS, USER.', en: 'Namespaces virtualize what a process can see: its own PID 1, network stack, mounts, and hostname.'},
          children: [
            {
              id: 'pid-net-ns',
              label: {ar: 'PID 1 داخل الحاوية له رقم PID حقيقي على المضيف', en: 'Container PID 1 vs Host PID'},
              detail: {ar: 'من داخل الحاوية يرى التطبيق نفسه PID 1، أما على Host Linux فتراه عملية عادية في ps aux!', en: 'Inside the container it thinks it is PID 1; on the host Linux kernel it is just an ordinary process.'},
              commandSnippet: 'docker inspect -f "{{.State.Pid}}" api-container',
            },
          ],
        },
        {
          id: 'cgroups-limits',
          title: {ar: 'حواجز الموارد عبر cgroups v2', en: 'Resource Caps: Control Groups (cgroups v2)'},
          tone: 'emerald',
          icon: 'speed',
          summary: {ar: 'تمنع حاوية واحدة من التهام كل RAM و CPU السيرفر وإسقاط جيرانها (Noisy Neighbor).', en: 'cgroups cap exact CPU slices and Memory limits so one container cannot starve neighbors.'},
          children: [
            {
              id: 'oom-exit-137',
              label: {ar: 'لماذا يخرج التطبيق بكود Exit 137؟', en: 'Why Containers Die with Exit Code 137'},
              detail: {ar: 'عند تجاوز سقف الذاكرة (--memory) ترسل النواة إشارة SIGKILL (9)، فيكون 128 + 9 = 137 (OOMKilled).', en: 'Exceeding the cgroup memory limit triggers kernel SIGKILL (9), producing exit code 128 + 9 = 137.'},
            },
          ],
        },
        {
          id: 'overlayfs-layers',
          title: {ar: 'نظام الملفات الطبقي OverlayFS', en: 'Copy-on-Write Layers: OverlayFS'},
          tone: 'violet',
          icon: 'layers',
          summary: {ar: 'طبقات الصورة للقراءة فقط (LowerDir) وفوقها طبقة كتابة سريعة مؤقتة (UpperDir).', en: 'Read-only image layers (LowerDir) stacked beneath a thin writable container layer (UpperDir).'},
          children: [
            {
              id: 'ephemeral-data-warning',
              label: {ar: 'فخ فقدان البيانات بدون Volumes', en: 'Data Loss Without Volumes'},
              detail: {ar: 'أي ملف يُكتب في UpperDir يُحذف بمجرد docker rm؛ قواعد البيانات تحتاج Volumes خارجية دائمة.', en: 'Writes to the container UpperDir vanish on removal; stateful data belongs on mounted Volumes.'},
              pitfallNote: {ar: 'تخزين ملفات ضخمة داخل الطبقة القابلة للكتابة يبطئ التشغيل ويفقد البيانات عند التحديث.', en: 'Writing gigabytes to the writable layer hurts Copy-on-Write speed and breaks statelessness.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-dock-ar',
        channel: 'Abd AbuGhazaleh / Tresmerge Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'فهم Docker من الأعماق: الفرق بين Container و Virtual Machine', en: 'Docker Internals vs Virtual Machines in Arabic'},
        analogyTitle: {ar: 'تشبيه الشقق السكنية داخل نفس العمارة مقابل بناء فيلا مستقلة', en: 'Apartments Sharing Utilities vs Building Separate Houses'},
        analogyBody: {ar: 'الـ VM يشبه بناء بيت مستقل بكل أساساته ونظام كهربائه (Guest OS كامل يستهلك GBs)، أما الحاوية فهي شقة معزولة الجدران (Namespaces) وبعداد كهرباء محدد (cgroups) داخل نفس عمارة النواة الواحدة، فتقلع في أجزاء من الثانية!', en: 'VMs build separate houses with duplicate guest OS plumbing; containers are isolated apartments sharing one Linux kernel building with individual utility meters (cgroups).'},
        keyTakeaways: [
          {ar: 'الحاويات تتشارك في نفس نواة Linux، لذلك حاوية Linux لا تعمل مباشرة على نواة Windows بدون طبقة محاكاة.', en: 'Containers share the host kernel—Linux containers need a Linux kernel.'},
          {ar: 'تجنب تشغيل تطبيقك كـ PID 1 كـ root؛ استخدم مستخدماً مقيداً وراعي إشارة SIGTERM.', en: 'Avoid running container apps as root and ensure PID 1 handles SIGTERM.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=docker+namespaces+cgroups+overlayfs+arabic',
      },
      {
        id: 'yt-dock-en',
        channel: 'TechWorld with Nana / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'Docker Complete Tutorial — كيف تعمل الطبقات والـ Volumes؟', en: 'Docker Architecture, Layers & Volumes Explained'},
        analogyTitle: {ar: 'صفحات التتبع الشفافة (Copy-on-Write)', en: 'Transparent Acetate Sheets (OverlayFS)'},
        analogyBody: {ar: 'الصورة هي مجموعة ورقات شفافة مرسوم عليها وفوقها لوح زجاجي تكتب عليه. إذا شغلت 20 حاوية من نفس الصورة، فإن الـ 20 يتشاركون نفس الورقات الشفافة في القرص والذاكرة!', en: 'Image layers are stacked transparent sheets; 20 containers share the exact same read-only sheets in memory, each getting only a thin scratch layer on top.'},
        keyTakeaways: [
          {ar: 'افحص دائماً docker inspect و OOMKilled عند خروج الحاوية بكود 137.', en: 'Inspect State.OOMKilled via docker inspect whenever exit code is 137.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=TechWorld+with+Nana+Docker+Tutorial+internals',
      },
    ],
    studyArticles: [
      {
        id: 'art-dock-1',
        title: {ar: 'المقال الأول: الدخول إلى Namespace الشبكة والعمليات للحاوية من المضيف', en: 'Article 1: Entering a Container’s Kernel Namespace with nsenter'},
        tone: 'blue',
        icon: 'developer_board',
        readingMin: 4,
        deepExplanation: {ar: 'حتى لو كانت الصورة Distroless بدون Bash أو Shell بداخلها، يمكنك الدخول إلى شبكتها أو نظام ملفاتها عبر أداة nsenter باستخدام PID العملية الحقيقي على المضيف!', en: 'Even when an ultra-minimal Distroless container has no shell inside, nsenter lets you attach host debugging tools directly into its network namespace using its host PID.'},
        bulletPoints: [
          {ar: 'يثبت عملياً أن الحاوية ما هي إلا عملية معزولة بنواة المضيف.', en: 'Proves hands-on that containers are just kernel-isolated host processes.'},
        ],
        annotatedCommand: {
          id: 'cmd-nsenter',
          title: {ar: 'استخراج PID الحاوية وفحص شبكتها بـ nsenter', en: 'Debug a Shell-Less Container Network via nsenter'},
          context: {ar: 'يحصل على PID الحاوية ثم يشغل ss من المضيف داخل شبكتها.', en: 'Grabs container host PID and inspects its network namespace.'},
          expectedInsight: {ar: 'تشخيص منافذ الحاوية دون تثبيت أدوات أو تلويث صورة الإنتاج.', en: 'Full socket visibility without bloating production images with curl/bash.'},
          lines: [
            {lineNumber: 1, rawLine: 'PID=$(docker inspect -f "{{.State.Pid}}" api-prod)', role: 'setup', explanation: {ar: 'يجلب رقم العملية الحقيقي للحاوية على نظام المضيف.', en: 'Reads the real host kernel PID of the container.'}},
            {lineNumber: 2, rawLine: 'sudo nsenter -t "$PID" -n ss -tulnp', role: 'core', explanation: {ar: 'يدخل إلى Network Namespace الخاص بالعملية وينفذ ss.', en: 'Enters the container’s network namespace (-n) and lists sockets.'}},
          ],
        },
      },
      {
        id: 'art-dock-2',
        title: {ar: 'المقال الثاني: كشف سبب سقوط الحاوية OOMKilled (Exit 137)', en: 'Article 2: Diagnosing OOMKilled & cgroup Memory Pressure'},
        tone: 'rose',
        icon: 'memory',
        readingMin: 4,
        deepExplanation: {ar: 'أشهر سبب لموت الحاويات في الإنتاج هو تجاوز حد الذاكرة. فحص docker inspect و docker stats يكشف الاستهلاك الفعلي مقابل الحد المضبوط.', en: 'Checking docker inspect State.OOMKilled alongside docker stats proves whether a crash was an OOM kill vs application bug.'},
        bulletPoints: [
          {ar: '137 = 128 + 9 (SIGKILL من OOM Killer)؛ 143 = 128 + 15 (SIGTERM طبيعي).', en: 'Exit 137 means SIGKILL (OOM or manual kill); Exit 143 means graceful SIGTERM.'},
        ],
        annotatedCommand: {
          id: 'cmd-dock-oom',
          title: {ar: 'التحقق من حالة OOMKilled والحدود الحية', en: 'Verify OOMKilled Status & Live Container Resource Usage'},
          context: {ar: 'يفحص هل قتلت النواة الحاوية بسبب الذاكرة أم لا.', en: 'Checks OOM flag and streams single-shot resource usage.'},
          expectedInsight: {ar: 'التمييز الفوري بين استنزاف الذاكرة وخطأ برمجي.', en: 'Confirms memory-limit breach vs unhandled app exception.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker inspect -f "Exit={{.State.ExitCode}} OOM={{.State.OOMKilled}}" api-prod', role: 'core', explanation: {ar: 'يعرض كود الخروج وهل تدخل OOM Killer لإيقافها.', en: 'Prints exit code and boolean OOMKilled state.'}},
            {lineNumber: 2, rawLine: 'docker stats --no-stream api-prod', role: 'verify', explanation: {ar: 'لقطة فورية لاستهلاك المعالج والذاكرة مقابل سقف cgroup.', en: 'Captures instant CPU/RAM snapshot against cgroup cap.'}},
          ],
        },
      },
      {
        id: 'art-dock-3',
        title: {ar: 'المقال الثالث: استكشاف طبقات OverlayFS في الحاوية الحية', en: 'Article 3: Inspecting Writable Layer Changes with docker diff'},
        tone: 'emerald',
        icon: 'difference',
        readingMin: 3,
        deepExplanation: {ar: 'أمر docker diff يظهر لك فوراً ما هي الملفات التي أُضيفت (A) أو عُدلت (C) أو حُذفت (D) داخل الطبقة العلوية UpperDir أثناء تشغيل الحاوية.', en: 'docker diff reveals every file Added (A), Changed (C), or Deleted (D) in the container’s writable OverlayFS layer.'},
        bulletPoints: [
          {ar: 'إذا رأيت ضخامة في تغييرات /tmp أو السجلات ففعّل Volume أو stdout logging.', en: 'Unexpected writes to /tmp or local logs signal missing stdout or volume mounts.'},
        ],
        annotatedCommand: {
          id: 'cmd-dock-diff',
          title: {ar: 'تتبع الكتابة على الطبقة المؤقتة للحاوية', en: 'Audit Writable OverlayFS Layer Changes'},
          context: {ar: 'يكشف الملفات المتغيرة داخل الحاوية أثناء عملها.', en: 'Shows filesystem mutations inside the running container.'},
          expectedInsight: {ar: 'ضمان بقاء الحاويات Stateless وتوجيه السجلات لـ stdout.', en: 'Verifies statelessness and catches accidental disk writes.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker diff api-prod | head -n 20', role: 'core', explanation: {ar: 'يعرض أول 20 تغييراً حدث في UpperDir منذ إقلاع الحاوية.', en: 'Lists top 20 writable-layer additions/modifications.'}},
          ],
        },
      },
    ],
  },
  'dockerfile-multistage': {
    mindMap: {
      rootTitle: {ar: 'هندسة Dockerfile: Multi-Stage وكاش الطبقات', en: 'Multi-Stage Dockerfiles & Layer Caching'},
      rootSubtitle: {ar: 'تقليص الصورة من 1.1GB إلى 22MB وحمايتها من الثغرات', en: 'Shrinking images from 1.1GB to 22MB while hardening attack surface'},
      branches: [
        {
          id: 'multistage-split',
          title: {ar: 'فصل مرحلة البناء (Builder) عن التشغيل (Runtime)', en: 'Separating Builder vs Minimal Runtime Stages'},
          tone: 'emerald',
          icon: 'content_cut',
          summary: {ar: 'أدوات الترجمة (gcc, npm, maven, go) تبقى في مرحلة البناء؛ مرحلة التشغيل لا تأخذ سوى الملف التنفيذي الناتج.', en: 'Compilers and dev dependencies stay in the builder stage; runtime receives only compiled artifacts.'},
          children: [
            {
              id: 'distroless-alpine',
              label: {ar: 'استخدام Distroless أو Alpine ومستخدم Non-Root', en: 'Distroless/Alpine + Non-Root USER'},
              detail: {ar: 'إزالة curl و bash وأدوات البناء يغلق 90% من الثغرات (CVEs) ويسرّع سحب الصورة في Kubernetes.', en: 'Stripping shells and compilers eliminates ~90% of CVEs and cuts image pull latency.'},
              commandSnippet: 'COPY --from=builder /app/dist /app/dist',
            },
          ],
        },
        {
          id: 'cache-ordering',
          title: {ar: 'الترتيب الذكي لتعليقات Dockerfile للكاش', en: 'Layer Cache Ordering (Least-to-Most Volatile)'},
          tone: 'blue',
          icon: 'reorder',
          summary: {ar: 'إذا تغيرت طبقة، تبطل كل الطبقات التي تحتها! لذا ننسخ package.json قبل نسخ كود المشروع.', en: 'Any modified layer invalidates all subsequent layers; copy dependency manifests before source code.'},
          children: [
            {
              id: 'package-first',
              label: {ar: 'COPY package*.json قبل COPY . .', en: 'Manifest Copy Before Source Copy'},
              detail: {ar: 'بهذا الترتيب لن يعيد npm ci تحميل مئات المكتبات مع كل تعديل بسيط في سطر كود.', en: 'Prevents re-downloading hundreds of megabytes of dependencies on single-line source edits.'},
              pitfallNote: {ar: 'وضع COPY . . في أعلى Dockerfile يدمر كاش التبعيات مع كل Commit!', en: 'Putting COPY . . at the top busts dependency cache on every single commit!'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-ms-ar',
        channel: 'DevOps By Arabic / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'كتابة Dockerfile احترافي: Multi-Stage Builds وأفضل الممارسات', en: 'Production Multi-Stage Dockerfiles Explained in Arabic'},
        analogyTitle: {ar: 'تشبيه بناء السفينة ثم إخراج النجارين وأدوات النجارة قبل الإبحار', en: 'Leaving Scaffolding & Power Tools at the Shipyard'},
        analogyBody: {ar: 'لماذا تسافر السفينة في المحيط محملة بسقالات البناء والمناشير؟ تبني السفينة في حوض السفن (Builder Stage) ثم تنقل المنتج النهائي النظيف فقط (Runtime Stage) للإبحار السريع الآمن!', en: 'You do not sail across the ocean carrying shipyard scaffolding and cranes. Build in the builder stage, then copy only the finished binary into a tiny runtime stage.'},
        keyTakeaways: [
          {ar: 'أنشئ دائماً ملف .dockerignore لمنع نسخ node_modules أو .git أو ملفات .env السرية.', en: 'Always maintain .dockerignore to exclude .git, node_modules, and .env secrets.'},
          {ar: 'استخدم USER 1001 لتشغيل الحاوية بدون صلاحيات root.', en: 'Switch to a non-root USER before ENTRYPOINT/CMD.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=dockerfile+multi+stage+build+best+practices+arabic',
      },
      {
        id: 'yt-ms-en',
        channel: 'TechWorld with Nana / Bret Fisher',
        channelLang: 'EN',
        seriesTitle: {ar: 'كيف ترتب طبقات Dockerfile لتوفير 80% من وقت البناء وحجم الصورة؟', en: 'Dockerfile Layer Caching & Distroless Security'},
        analogyTitle: {ar: 'هرم التغيير: الأثبت في الأعلى والأكثر تغيراً في الأسفل', en: 'Stability Pyramid: Put Volatile Source Code at the Bottom'},
        analogyBody: {ar: 'فكر في Dockerfile كبناء طوابق: إذا هدمت الطابق الأول كل الطوابق فوقه تسقط. ضع الأساسات الثابتة (نظام التشغيل، ثم ملفات التبعيات) في الأعلى، وضع كودك الذي يتعدل يومياً في آخر سطور.', en: 'Layer cache works top-down: changing line 3 invalidates lines 4–12. Put OS and lockfiles high, and volatile application source near the bottom.'},
        keyTakeaways: [
          {ar: 'ادمج RUN apt-get update && apt-get install في سطر واحد مع مسح كاش apt.', en: 'Chain apt-get update, install, and rm -rf /var/lib/apt/lists/* in a single RUN.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Bret+Fisher+Dockerfile+best+practices+multi+stage',
      },
    ],
    studyArticles: [
      {
        id: 'art-ms-1',
        title: {ar: 'المقال الأول: تشريح Dockerfile متعدد المراحل في الإنتاج', en: 'Article 1: Anatomy of a Secure Multi-Stage Dockerfile'},
        tone: 'emerald',
        icon: 'code',
        readingMin: 5,
        deepExplanation: {ar: 'باستخدام AS builder ثم COPY --from=builder، تحصل على صورة إنتاج نظيفة خالية من أدوات الاختراق والتجميع وبحجم عشرات الميجابايت فقط.', en: 'Naming stages with AS builder and copying selectively via COPY --from=builder yields small, hardened runtime images.'},
        bulletPoints: [
          {ar: 'استخدم Exec Form دائماً: CMD ["node", "server.js"] وليس الصيغة النصية ليصل SIGTERM مباشرة للتطبيق.', en: 'Use JSON exec form for CMD/ENTRYPOINT so PID 1 receives SIGTERM directly without a shell wrapper.'},
        ],
        annotatedCommand: {
          id: 'cmd-ms-build',
          title: {ar: 'بناء وفحص الفرق بين مرحلة البناء والإنتاج', en: 'Build Multi-Stage Image & Verify Non-Root Runtime'},
          context: {ar: 'يبني الصورة متعددة المراحل ويتحقق من الحجم والمستخدم.', en: 'Builds multi-stage image and verifies image size and UID.'},
          expectedInsight: {ar: 'تقليص حجم الصورة من جيجابايت إلى ~60MB وتأكيد مستخدم غير root.', en: 'Tiny footprint confirmed alongside non-root execution.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker build -t acme/payments:v1.0.0 .', role: 'core', explanation: {ar: 'ينفذ المرحلة الأولى للبناء ثم ينقل المخرجات للمرحلة النهائية فقط.', en: 'Executes builder stage then assembles lean runtime stage.'}},
            {lineNumber: 2, rawLine: 'docker run --rm acme/payments:v1.0.0 id', role: 'verify', explanation: {ar: 'يتحقق أن العملية داخل الحاوية تعمل برقم uid غير 0 (ليس root).', en: 'Verifies container executes as a non-zero UID (not root).'}},
          ],
        },
      },
      {
        id: 'art-ms-2',
        title: {ar: 'المقال الثاني: حماية الكاش والأسرار عبر .dockerignore', en: 'Article 2: Protecting Secrets & Cache via .dockerignore'},
        tone: 'amber',
        icon: 'security',
        readingMin: 3,
        deepExplanation: {ar: 'قبل أن يبدأ docker build، يضغط Docker كل مجلد العمل (Build Context) ويرسله للـ Daemon. بدون .dockerignore قد ترسل 500MB من مجلد .git وأسرار .env!', en: 'Before building layer 1, Docker packs the entire context directory. A proper .dockerignore prevents leaking .env files and sending huge .git histories.'},
        bulletPoints: [
          {ar: 'استبعد .git و .env* و node_modules و dist/ قبل البناء.', en: 'Exclude .git, .env*, node_modules, and local build caches.'},
        ],
        annotatedCommand: {
          id: 'cmd-ms-size',
          title: {ar: 'قياس حجم سياق البناء ومقارنة الصور', en: 'Compare Single-Stage vs Multi-Stage Image Size'},
          context: {ar: 'يتحقق من الحجم النهائي للصورة الجاهزة للسجل.', en: 'Inspects final compressed/virtual size.'},
          expectedInsight: {ar: 'توفير هائل في زمن سحب الصور داخل Kubernetes.', en: 'Dramatic reduction in container startup pull latency.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker images acme/payments --format "table {{.Repository}}:{{.Tag}}\\t{{.Size}}"', role: 'verify', explanation: {ar: 'يطبع جدول مقارنة واضح لحجم النسخ المبنية.', en: 'Prints crisp comparison table of image tags and sizes.'}},
          ],
        },
      },
      {
        id: 'art-ms-3',
        title: {ar: 'المقال الثالث: استكشاف أخطاء Build Context وفشل الكاش', en: 'Article 3: Debugging Cache Misses in CI Builds'},
        tone: 'blue',
        icon: 'troubleshoot',
        readingMin: 4,
        deepExplanation: {ar: 'عندما تلاحظ إعادة تشغيل خطوة npm ci في كل مرة رغم عدم تغيير package.json، راجع ملف .dockerignore وملف lockfile للتأكد من عدم تغير التوقيع أو الترتيب.', en: 'When dependency installs miss cache unexpectedly, verify lockfile stability and ensure dynamic timestamps are not injected before install.'},
        bulletPoints: [
          {ar: 'تجنب تمرير ARG GIT_SHA قبل خطوة تثبيت الحزم حتى لا تكسر الكاش.', en: 'Never declare volatile ARG variables (like BUILD_DATE) above dependency install layers.'},
        ],
        annotatedCommand: {
          id: 'cmd-ms-nocache',
          title: {ar: 'البناء مع تتبع التقدم التفصيلي لكشف كسر الكاش', en: 'Build with Plain Progress Output to Inspect Cache Hits'},
          context: {ar: 'يعرض كلمة CACHED بوضوح أمام كل طبقة استفادت من الكاش.', en: 'Prints explicit CACHED status per build step.'},
          expectedInsight: {ar: 'تحديد السطر الدقيق الذي تسبب في كسر الكاش.', en: 'Exposes the exact instruction that triggered cache invalidation.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker build --progress=plain -t acme/payments:debug .', role: 'core', explanation: {ar: 'يعرض سجل البناء الكامل خطوة بخطوة مع حالة CACHED.', en: 'Streams plain-text step log highlighting CACHED vs rebuilt layers.'}},
          ],
        },
      },
    ],
  },
  'docker-compose-net': {
    mindMap: {
      rootTitle: {ar: 'شبكات Docker Compose وفحص الجاهزية (Healthcheck)', en: 'Docker Compose Bridge Networking & Healthchecks'},
      rootSubtitle: {ar: 'لماذا لا يكفي depends_on وحده لمنع سقوط التطبيق عند الإقلاع؟', en: 'Why depends_on alone causes race conditions without service_healthy'},
      branches: [
        {
          id: 'compose-dns',
          title: {ar: 'شبكة Bridge المخصصة و Service Discovery', en: 'User-Defined Bridge & Embedded DNS'},
          tone: 'blue',
          icon: 'router',
          summary: {ar: 'الخدمة تصل لقاعدة البيانات باسم الخدمة (مثل db:5432) بفضل خادم DNS المدمج 127.0.0.11.', en: 'Services resolve peers by service name (e.g. db:5432) via Docker’s 127.0.0.11 DNS.'},
          children: [
            {
              id: 'localhost-trap',
              label: {ar: 'فخ localhost داخل الحاوية!', en: 'The "localhost" Mistake Inside Containers'},
              detail: {ar: 'localhost داخل حاوية API يعني حاوية API نفسها وليس المضيف أو حاوية Postgres؛ خاطبها باسم الخدمة db.', en: 'Inside the API container, localhost points to itself—connect to the Compose service name instead.'},
              pitfallNote: {ar: 'لا تضع 127.0.0.1 لربط حاويتين في Compose؛ استخدم اسم الخدمة كـ Hostname.', en: 'Never configure 127.0.0.1 between two Compose containers; use the service name.'},
            },
          ],
        },
        {
          id: 'compose-health',
          title: {ar: 'الانتظار الذكي: healthcheck + service_healthy', en: 'Deterministic Startup via service_healthy'},
          tone: 'emerald',
          icon: 'health_and_safety',
          summary: {ar: 'بدء حاوية Postgres لا يعني أنها مستعدة لاستقبال الاستعلامات؛ service_healthy ينتظر نجاح pg_isready.', en: 'Container start != DB ready; condition: service_healthy waits until pg_isready passes.'},
          children: [
            {
              id: 'health-interval',
              label: {ar: 'ضبط interval, timeout, retries, start_period', en: 'Tuning Healthcheck Timings'},
              detail: {ar: 'start_period يعطي القاعدة وقتاً لتهيئة الجداول دون احتساب الفشل المبكر ضمن retries.', en: 'start_period grants initial boot grace time before failed probes count toward unhealthy.'},
              commandSnippet: 'docker compose ps --format "table {{.Name}}\\t{{.Status}}"',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-comp-ar',
        channel: 'Tresmerge / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Docker Compose والشبكات والربط الآمن بين الخدمات', en: 'Docker Compose Networking & Healthchecks in Arabic'},
        analogyTitle: {ar: 'تشبيه انتظار تسخين المحرك قبل الانطلاق', en: 'Waiting for the Engine to Warm Up Before Driving'},
        analogyBody: {ar: 'كتابة depends_on العادية تشبه الانطلاق بالسيارة بمجرد فتح الباب دون التأكد من دوران المحرك! Postgres يحتاج 4 ثوانٍ لتحميل ملفاته، وبدون condition: service_healthy سيسقط تطبيقك برسالة Connection Refused.', en: 'Plain depends_on launches the app the millisecond the DB container starts, before Postgres finishes initializing. condition: service_healthy waits for an actual readiness signal.'},
        keyTakeaways: [
          {ar: 'اعزل شبكة قاعدة البيانات بـ internal: true لحمايتها من الوصول الخارجي.', en: 'Mark backend-only networks internal: true to isolate databases from external traffic.'},
          {ar: 'استخدم docker compose logs -f --tail=50 لمتابعة كل الخدمات في شاشة واحدة.', en: 'Tail interleaved service logs cleanly with docker compose logs -f.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=docker+compose+networking+healthcheck+arabic',
      },
      {
        id: 'yt-comp-en',
        channel: 'Bret Fisher / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'شبكات Docker الداخلية: User-Defined Bridge مقابل Default Bridge', en: 'Docker Networking Deep Dive: User-Defined Bridges'},
        analogyTitle: {ar: 'لماذا الشبكة المخصصة أفضل من الافتراضية؟', en: 'Why Custom Bridge Networks Beat the Default Bridge'},
        analogyBody: {ar: 'الشبكة الافتراضية لا تدعم DNS بأسماء الحاويات، بينما الشبكة المخصصة التي ينشئها Compose تلقائياً تمنحك DNS آلياً وعزلاً نظيفاً لكل مشروع.', en: 'The default bridge lacks automatic container name DNS resolution, whereas user-defined bridge networks give every stack isolated automatic DNS.'},
        keyTakeaways: [
          {ar: 'لا تنشر منفذ قاعدة البيانات للخارج (ports: 5432:5432) في الإنتاج، اكتفِ بالربط الداخلي.', en: 'Avoid binding DB ports to 0.0.0.0 on public hosts; keep communication inside the bridge.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Bret+Fisher+docker+compose+networking+healthcheck',
      },
    ],
    studyArticles: [
      {
        id: 'art-comp-1',
        title: {ar: 'المقال الأول: التحقق من DNS الداخلي والاتصال بين الحاويات', en: 'Article 1: Verifying Service-to-Service DNS Inside Compose'},
        tone: 'blue',
        icon: 'dns',
        readingMin: 4,
        deepExplanation: {ar: 'إذا فشلت خدمة الـ API في الاتصال بـ Redis أو Postgres، ادخل لحاوية الـ API وتحقق من حل اسم الخدمة إلى IP الداخلي الخاص بها.', en: 'When app containers cannot reach databases, exec into the app container and verify embedded Docker DNS resolution first.'},
        bulletPoints: [
          {ar: 'تأكد أن الخدمتين تندرجان تحت نفس الشبكة داخل docker-compose.yml.', en: 'Verify both services share at least one common network definition.'},
        ],
        annotatedCommand: {
          id: 'cmd-comp-dns',
          title: {ar: 'فحص حل DNS ومنفذ قاعدة البيانات من داخل حاوية التطبيق', en: 'Verify Embedded DNS & DB Connectivity from App Container'},
          context: {ar: 'يختبر اسم الخدمة postgres داخل شبكة Compose.', en: 'Resolves service hostname and verifies TCP reachability.'},
          expectedInsight: {ar: 'التأكد من صحة اسم الخدمة وحالتها الصحية.', en: 'Confirms network bridge routing and healthy DB port.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker compose exec api getent hosts postgres', role: 'core', explanation: {ar: 'يسأل DNS Docker (127.0.0.11) عن الـ IP الداخلي لخدمة postgres.', en: 'Queries Docker embedded DNS for the postgres container IP.'}},
            {lineNumber: 2, rawLine: 'docker compose ps', role: 'verify', explanation: {ar: 'يظهر حالة كل حاوية بما فيها (healthy) أو (unhealthy).', en: 'Displays live container status including (healthy) indicator.'}},
          ],
        },
      },
      {
        id: 'art-comp-2',
        title: {ar: 'المقال الثاني: إدارة التشغيل والـ Healthcheck بدون سقوط الإقلاع', en: 'Article 2: Checking Healthcheck Output & Failure Logs'},
        tone: 'emerald',
        icon: 'monitor_heart',
        readingMin: 4,
        deepExplanation: {ar: 'عندما تبقى حاوية في حالة unhealthy، يحتفظ Docker بآخر 5 نواتج لأمر الفحص داخل docker inspect لتعرف سبب الفشل بدقة.', en: 'Docker records the last 5 healthcheck stdout/exit results inside inspect so you can diagnose failed readiness probes instantly.'},
        bulletPoints: [
          {ar: 'اكتب فحوصات خفيفة مثل pg_isready أو redis-cli ping بدلاً من استعلامات ثقيلة.', en: 'Keep healthcheck probes lightweight (e.g., pg_isready or curl /healthz).'},
        ],
        annotatedCommand: {
          id: 'cmd-comp-health',
          title: {ar: 'قراءة سجل نتائج الفحص الصحي للحاوية', en: 'Inspect Last Healthcheck Probe Results'},
          context: {ar: 'يستخرج ناتج الفحص الصحي الأخير لقاعدة البيانات.', en: 'Extracts raw stdout/exit status from latest health probe.'},
          expectedInsight: {ar: 'كشف سبب عدم تحول الحالة إلى healthy.', en: 'Reveals why a container remains stuck in starting or unhealthy.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker inspect --format "{{json .State.Health}}" postgres-db', role: 'core', explanation: {ar: 'يعرض سجل آخر فحوصات صحية ورسائل الخطأ إن وجدت.', en: 'Prints Health status plus last 5 probe outputs and exit codes.'}},
          ],
        },
      },
      {
        id: 'art-comp-3',
        title: {ar: 'المقال الثالث: تحديث خدمة واحدة دون إعادة تشغيل قاعدة البيانات', en: 'Article 3: Rolling One Service in Compose Without Restarting DB'},
        tone: 'violet',
        icon: 'sync_alt',
        readingMin: 3,
        deepExplanation: {ar: 'باستخدام --no-deps يمكنك إعادة بناء وتشغيل خدمة الواجهة أو الـ API دون لمس أو قطع اتصال حاويات قاعدة البيانات والكاش.', en: 'Passing --no-deps rebuilds and replaces only your target app service while keeping stateful DB containers uninterrupted.'},
        bulletPoints: [
          {ar: 'أسرع 10 مرات أثناء التطوير والنشر على خادم واحد.', en: '10x faster iteration during single-host deploys.'},
        ],
        annotatedCommand: {
          id: 'cmd-comp-nodeps',
          title: {ar: 'إعادة بناء وتشغيل الـ API مع إبقاء القاعدة تعمل', en: 'Recreate API Container Only Without Restarting Dependencies'},
          context: {ar: 'يبني api فقط ويعيد تشغيله بأمان.', en: 'Builds and starts api service with --no-deps.'},
          expectedInsight: {ar: 'تحديث فوري للتطبيق مع بقاء اتصال Postgres مستمراً.', en: 'Instant service update with zero DB restart overhead.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker compose up -d --no-deps --build api', role: 'core', explanation: {ar: '--no-deps يمنع إعادة تشغيل الخدمات المعتمد عليها مثل postgres.', en: '--no-deps prevents Compose from touching upstream postgres/redis containers.'}},
          ],
        },
      },
    ],
  },
  'docker-buildkit-cache': {
    mindMap: {
      rootTitle: {ar: 'تسريع البناء بـ BuildKit Cache Mounts', en: 'Docker BuildKit Cache Mounts & Image Shrinking'},
      rootSubtitle: {ar: 'الاحتفاظ بكاش npm/pip/go بين عمليات البناء دون تضخيم الصورة النهائية', en: 'Persistent package manager caches that never bloat the final image'},
      branches: [
        {
          id: 'cache-mount-mech',
          title: {ar: 'آلية RUN --mount=type=cache', en: 'How RUN --mount=type=cache Works'},
          tone: 'emerald',
          icon: 'bolt',
          summary: {ar: 'يثبّت مجلد كاش خارجي أثناء تنفيذ أمر التثبيت فقط، ثم يفصله عند الحفظ فتخرج الصورة نظيفة وصغيرة.', en: 'Mounts a persistent host build cache during RUN, then unmounts it before committing the layer.'},
          children: [
            {
              id: 'npm-pip-cache',
              label: {ar: 'تسريع بناء npm و pip و apt بنسبة 70%', en: '70% Faster npm, pip & apt Installs'},
              detail: {ar: 'عند تعديل حزمة واحدة في package.json، لا يعيد تحميل بقية الحزم من الإنترنت بل يأخذها من مجلد الكاش المحلي!', en: 'When one package version bumps, BuildKit reuses previously downloaded wheels/tarballs instantly.'},
              commandSnippet: 'RUN --mount=type=cache,target=/root/.npm npm ci --prefer-offline',
            },
          ],
        },
        {
          id: 'secret-mount',
          title: {ar: 'تمرير الأسرار بأمان عبر --mount=type=secret', en: 'Zero-Leak Build Secrets (--mount=type=secret)'},
          tone: 'rose',
          icon: 'vpn_key',
          summary: {ar: 'ممنوع استخدام ARG أو ENV للـ tokens الخاصة أثناء البناء لأنها تبقى محفورة في docker history!', en: 'Never use ARG/ENV for private registry tokens—they remain visible in image metadata forever!'},
          children: [
            {
              id: 'secret-mount-rule',
              label: {ar: 'قراءة السر لحظياً من /run/secrets', en: 'Ephemeral Secret File During RUN'},
              detail: {ar: 'يمرر BuildKit الملف وقت الخطوة فقط دون كتابته في أي طبقة نهائية.', en: 'BuildKit exposes the secret file strictly during that single RUN instruction and never persists it.'},
              pitfallNote: {ar: 'أمر docker history يكشف أي ARG SECRET_TOKEN بوضوح لكل من يسحب الصورة!', en: 'Anyone running docker history can extract plaintext ARG values from built images!'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-bk-ar',
        channel: 'DevOps By Arabic / Ahmed Elfakharany',
        channelLang: 'AR',
        seriesTitle: {ar: 'تسريع Docker Build أضعافاً باستخدام BuildKit وكاش المستودعات', en: 'Accelerating Docker Builds with BuildKit Cache Mounts (Arabic)'},
        analogyTitle: {ar: 'ورشة النجارة ذات المخزن المشترك', en: 'Shared Tool & Parts Pantry Outside the Shipping Box'},
        analogyBody: {ar: 'بدون Cache Mount، تضطر إما لرمي كل المسامير وإعادة شرائها في كل شحنة، أو شحن المخزن كله مع الزبون! BuildKit يعطيك مخزناً سريعاً وقت التجميع فقط ثم يشحن المنتج النهائي خفيفاً.', en: 'Without cache mounts, you either re-download every package on lockfile bumps or ship bloated caches inside the image. BuildKit gives you an external pantry during build time only.'},
        keyTakeaways: [
          {ar: 'فعّل DOCKER_BUILDKIT=1 (أو استخدم buildx المدمج حديثاً).', en: 'BuildKit is default in modern Docker and unlocks parallel stage execution.'},
          {ar: 'استخدم --cache-to=type=gha في GitHub Actions لحفظ الكاش عبر السحابة.', en: 'Persist BuildKit caches across ephemeral CI runners using type=gha or type=registry.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=docker+buildkit+cache+mount+secret+arabic',
      },
      {
        id: 'yt-bk-en',
        channel: 'Bret Fisher / DevOps Directive',
        channelLang: 'EN',
        seriesTitle: {ar: 'تقنيات Docker BuildKit المتقدمة وتمرير الأسرار بأمان', en: 'Advanced BuildKit: Cache Mounts, Parallel Stages & Build Secrets'},
        analogyTitle: {ar: 'تنفيذ المراحل المستقلة بالتوازي', en: 'Parallel Stage Graph Execution'},
        analogyBody: {ar: 'BuildKit يقرأ رسم الاعتمادية (DAG) في Dockerfile: إذا كان لديك بناء للواجهة الأمامية وآخر للخلفية، ينفذهما بالتوازي تلقائياً ويقلص وقت الـ Pipeline.', en: 'BuildKit builds a DAG of Dockerfile stages, executing independent frontend and backend stages simultaneously.'},
        keyTakeaways: [
          {ar: 'استبدل ARG NPM_TOKEN دائماً بـ --mount=type=secret,id=npmrc.', en: 'Replace ARG tokens with --mount=type=secret to keep image history clean.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Bret+Fisher+Docker+BuildKit+cache+mount',
      },
    ],
    studyArticles: [
      {
        id: 'art-bk-1',
        title: {ar: 'المقال الأول: تشريح RUN --mount=type=cache لتسريع التثبيت 3x', en: 'Article 1: Using Cache Mounts for 3x Faster Package Installs'},
        tone: 'emerald',
        icon: 'speed',
        readingMin: 4,
        deepExplanation: {ar: 'بدلاً من مسح مجلدات كاش npm/pip أو إهدارها، يحتفظ BuildKit بها في حجم خاص على الـ Builder لإعادة استخدامها فوراً عند تعديل أي مكتبة.', en: 'BuildKit retains package tarballs in a host-managed cache mount so only newly added dependencies hit the network.'},
        bulletPoints: [
          {ar: 'اكتب سطر # syntax=docker/dockerfile:1 في أول Dockerfile لتفعيل أحدث المزايا.', en: 'Add # syntax=docker/dockerfile:1 at line 1 to enable latest BuildKit mounts.'},
        ],
        annotatedCommand: {
          id: 'cmd-bk-cache',
          title: {ar: 'تشغيل Buildx مع كاش CI البعيد', en: 'Build with Remote Registry/GHA BuildKit Cache'},
          context: {ar: 'يقرأ الكاش من البناء السابق ويحفظ التحديثات للبناء القادم.', en: 'Imports previous cache layers and exports updated cache.'},
          expectedInsight: {ar: 'تحويل وقت بناء يستغرق 6 دقائق إلى 45 ثانية فقط.', en: 'Cuts cold 6-minute CI builds down to ~45 seconds.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker buildx build --cache-from=type=registry,ref=ghcr.io/acme/api:buildcache \\', role: 'setup', explanation: {ar: 'يسحب بيانات الكاش المحفوظة في السجل من المرة السابقة.', en: 'Imports persisted BuildKit cache metadata from remote registry.'}},
            {lineNumber: 2, rawLine: '  --cache-to=type=registry,ref=ghcr.io/acme/api:buildcache,mode=max \\', role: 'flag', explanation: {ar: 'يحفظ كاش جميع المراحل (بما فيها builder) للمرات القادمة.', en: 'Exports intermediate builder layers (mode=max) for future runners.'}},
            {lineNumber: 3, rawLine: '  -t acme/api:latest --push .', role: 'verify', explanation: {ar: 'يرفع الصورة النهائية الخفيفة بعد اكتمال البناء السريع.', en: 'Pushes lean production runtime image.'}},
          ],
        },
      },
      {
        id: 'art-bk-2',
        title: {ar: 'المقال الثاني: حقن الأسرار أثناء البناء بدون تسريب في الطبقات', en: 'Article 2: Passing Build Secrets Safely Without Layer Leaks'},
        tone: 'rose',
        icon: 'lock',
        readingMin: 4,
        deepExplanation: {ar: 'أي متغير تمرره عبر ENV أو ARG خلال البناء يبقى مقروءاً لأي شخص يملك الصورة. الحل المعتمد هو BuildKit secret mount.', en: 'Variables passed via ARG/ENV persist inside layer metadata. Secret mounts expose tokens in memory only during the RUN command.'},
        bulletPoints: [
          {ar: 'لا تتبق أي آثار للـ Token داخل طبقات الصورة النهائية أبداً.', en: 'Zero residual credentials in final image layers or docker history.'},
        ],
        annotatedCommand: {
          id: 'cmd-bk-secret',
          title: {ar: 'تمرير ملف .npmrc السري لحظياً أثناء البناء', en: 'Inject Temporary Secret File During BuildKit Build'},
          context: {ar: 'يربط ملف أسرار محلي باسم npm_token ليقرأه Dockerfile.', en: 'Passes local secret file to RUN --mount=type=secret.'},
          expectedInsight: {ar: 'تثبيت الحزم الخاصة بأمان تام واختفاء السر بعد انتهاء الخطوة.', en: 'Installs private dependencies with zero secret exposure in history.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker buildx build --secret id=npm_token,src=$HOME/.npmrc -t acme/web:v1 .', role: 'core', explanation: {ar: 'يوفر الملف عند /run/secrets/npm_token وقت تنفيذ الخطوة فقط.', en: 'Exposes file at /run/secrets/npm_token strictly for that RUN step.'}},
          ],
        },
      },
      {
        id: 'art-bk-3',
        title: {ar: 'المقال الثالث: فحص حجم الطبقات والتحقق من عدم تسرب الكاش', en: 'Article 3: Verifying BuildKit Cache Usage & Disk Footprint'},
        tone: 'blue',
        icon: 'pie_chart',
        readingMin: 3,
        deepExplanation: {ar: 'أداة docker buildx du تريك بالضبط كم يستهلك كاش البناء على الـ Runner وكم طبقة نشطة ومشتركة.', en: 'docker buildx du audits exact BuildKit cache disk allocation across shared and private layers.'},
        bulletPoints: [
          {ar: 'راقب نمو الكاش في الـ CI وحدد سقفاً له للحفاظ على استقرار مساحة القرص.', en: 'Monitor cache disk growth and set retention limits on self-hosted runners.'},
        ],
        annotatedCommand: {
          id: 'cmd-bk-du',
          title: {ar: 'استعراض استهلاك مساحة BuildKit Cache', en: 'Inspect BuildKit Cache Usage Breakdown'},
          context: {ar: 'يطبع حجم الكاش النشط والقابل للتنظيف.', en: 'Summarizes active BuildKit cache entries.'},
          expectedInsight: {ar: 'إدارة ذكية لمساحة القرص على سيرفرات البناء.', en: 'Prevents CI runners from running out of disk space silently.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker buildx du', role: 'verify', explanation: {ar: 'يسرد جميع سجلات الكاش المحفوظة ومساحة كل منها.', en: 'Lists cached build records and reclaimable disk size.'}},
          ],
        },
      },
    ],
  },
  'docker-cpu-ram-rightsize': {
    mindMap: {
      rootTitle: {ar: 'ضبط موارد الحاوية: CPU CFS Throttling وتخصيص Heap', en: 'Container CPU/Memory Right-Sizing & CFS Throttling'},
      rootSubtitle: {ar: 'لماذا تصبح تطبيقاتك بطيئة جداً رغم أن استهلاك المعالج 20% فقط؟', en: 'Why CPU limits silently throttle P99 latency even at 20% average CPU'},
      branches: [
        {
          id: 'cfs-throttling',
          title: {ar: 'فخ خنق المعالج: Linux CFS Quota (100ms Window)', en: 'The CPU CFS Throttling Latency Trap'},
          tone: 'amber',
          icon: 'hourglass_bottom',
          summary: {ar: 'عند ضبط limit: 500m (نصف نواة)، يحصل التطبيق على 50ms عمل فقط كل 100ms؛ وإن خلصها في 15ms ينتظر 85ms مجمداً!', en: 'A 500m CPU limit grants 50ms per 100ms quota period; burst threads burn 50ms rapidly then freeze for 50ms.'},
          children: [
            {
              id: 'cfs-node-java',
              label: {ar: 'تأثير الخنق على Garbage Collector و Node Event Loop', en: 'How Throttling Hurts GC & Multi-Threaded Apps'},
              detail: {ar: 'الأطر متعددة الخيوط (Go/Java/Node) تستهلك الحصة في أجزاء من الثانية فتتوقف كل الخيوط وتضرب P99 Latency.', en: 'Multi-threaded runtimes burn their 100ms quota in ~10ms across cores and stall, spiking P99 latency.'},
              commandSnippet: 'cat /sys/fs/cgroup/cpu.stat',
            },
          ],
        },
        {
          id: 'jvm-node-heap',
          title: {ar: 'وعي الذاكرة: لماذا تنفجر Java و Node داخل الحاوية؟', en: 'Container-Aware Heap Sizing (JVM & Node.js)'},
          tone: 'emerald',
          icon: 'memory',
          summary: {ar: 'النسخ القديمة كانت تقرأ ذاكرة المضيف 64GB بدلاً من حد الحاوية 512MB فتُقتل فوراً بـ OOMKilled!', en: 'Runtimes must respect cgroup limits (MaxRAMPercentage / max-old-space-size) instead of host RAM.'},
          children: [
            {
              id: 'heap-75pct',
              label: {ar: 'ترك هامش 25% للـ Native Memory والـ Buffers', en: 'Leaving 25% Headroom for Off-Heap & OS Buffers'},
              detail: {ar: 'إذا كان سقف الحاوية 1GB، خصص 750MB فقط للـ Heap واترك الباقي للخيوط والمقابس لمنع Exit 137.', en: 'In a 1GB container, cap heap around 75% so off-heap threads and buffers never trigger OOMKilled.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-right-ar',
        channel: 'Mohamed Radwan / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'مشكلة اختناق CPU Throttling في Docker و Kubernetes وكيف تضبط الموارد؟', en: 'Solving CPU CFS Throttling & OOMKilled in Containers (Arabic)'},
        analogyTitle: {ar: 'تشبيه مصروف الجيب الأسبوعي الذي ينفق في يوم واحد', en: 'Spending Your 100ms Allowance in the First 15ms'},
        analogyBody: {ar: 'تخيل أباً يعطي ابنه 50 جنيهاً كل 100 دقيقة بشرط أن ينفقها كما يشاء ثم يُحرم من الشراء باقي المدة! خيوط التطبيق تستهلك الـ 50ms معاً في 10ms ثم تتجمد 90ms منتظرة الدورة التالية، فيشعر المستخدم ببطء رهيب رغم قلة المتوسط!', en: 'Imagine getting a 50ms CPU allowance every 100ms. Multi-threaded apps spend all 50ms across 4 cores in 12ms—then freeze completely for 88ms waiting for the next quota window!'},
        keyTakeaways: [
          {ar: 'في Kubernetes: اضبط CPU requests بدقة وتجنب CPU limits الصارمة للخدمات الحساسة للزمن (أو وسّعها).', en: 'Set accurate CPU requests and benchmark carefully before tightening CPU limits.'},
          {ar: 'في Memory: اجعل Requests == Limits لتجنب OOM مفاجئ وتحقيق فئة Guaranteed.', en: 'Keep Memory Requests == Limits so apps never get evicted during host memory pressure.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=kubernetes+cpu+throttling+cfs+quota+explained',
      },
      {
        id: 'yt-right-en',
        channel: 'DevOps Directive / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'توفير 40% من الفاتورة السحابية عبر Right-Sizing الحاويات', en: 'Container Right-Sizing & FinOps Performance'},
        analogyTitle: {ar: 'ضبط Heap الذاكرة يمنع سقوطاً متكرراً وتكلفة مهدرة', en: 'Tuning Runtime Heaps Eliminates Over-Provisioning'},
        analogyBody: {ar: 'بدلاً من مضاعفة حجم السيرفرات لأن التطبيق يُقتل بالذاكرة، اضبط MAX_OLD_SPACE_SIZE و MaxRAMPercentage واستخدم ملفات pprof لتحرير الذاكرة المهدرة وتقليص الفاتورة.', en: 'Instead of doubling node sizes because of OOM kills, tune JVM/Node heap ratios and right-size limits from real p95 usage metrics.'},
        keyTakeaways: [
          {ar: 'افحص nr_throttled و throttled_usec في /sys/fs/cgroup/cpu.stat.', en: 'Monitor nr_throttled in cgroup cpu.stat to catch invisible latency stalls.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=KodeKloud+container+cpu+throttling+memory+limits',
      },
    ],
    studyArticles: [
      {
        id: 'art-rs-1',
        title: {ar: 'المقال الأول: قياس الاختناق الفعلي داخل /sys/fs/cgroup/cpu.stat', en: 'Article 1: Measuring Real CFS Throttling Inside cgroup cpu.stat'},
        tone: 'amber',
        icon: 'speed',
        readingMin: 4,
        deepExplanation: {ar: 'الطريقة العلمية الوحيدة لمعرفة هل تطبيقك يعاني من اختناق المعالج هي قراءة ملف cpu.stat الذي تسجل فيه النواة عدد مرات إيقاف التطبيق قسرياً.', en: 'The only definitive proof of CPU throttling lives inside /sys/fs/cgroup/cpu.stat, where the kernel counts every forced pause.'},
        bulletPoints: [
          {ar: 'ارتفاع nr_throttled يعني أن المعالج تجمّد فعلياً بانتظار نافذة الـ 100ms التالية.', en: 'Rising nr_throttled proves the container is being forcibly paused by the kernel.'},
        ],
        annotatedCommand: {
          id: 'cmd-cgroup-stat',
          title: {ar: 'قراءة عداد خنق المعالج من cgroups v2', en: 'Read Kernel CPU Throttle Counters from Container'},
          context: {ar: 'يفحص إحصائيات المعالج والذاكرة من داخل الحاوية مباشرة.', en: 'Reads cgroup v2 CPU throttling metrics live.'},
          expectedInsight: {ar: 'التأكد إن كان سبب بطء الـ P99 هو CFS quota.', en: 'Confirms whether CFS quota caps are causing P99 latency spikes.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker exec api-prod cat /sys/fs/cgroup/cpu.stat', role: 'core', explanation: {ar: 'يعرض nr_periods و nr_throttled و إجمالي الميكروثانية الضائعة.', en: 'Prints total periods, throttled periods, and cumulative throttled microseconds.'}},
            {lineNumber: 2, rawLine: 'docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}"', role: 'verify', explanation: {ar: 'يقارن النسبة الحالية مع سقف الذاكرة المسموح.', en: 'Shows live CPU % and memory footprint side-by-side.'}},
          ],
        },
      },
      {
        id: 'art-rs-2',
        title: {ar: 'المقال الثاني: ضبط JVM و Node.js Heap ليتوافق مع حاوية الإنتاج', en: 'Article 2: Right-Sizing JVM & Node.js Heaps Inside Containers'},
        tone: 'emerald',
        icon: 'tune',
        readingMin: 4,
        deepExplanation: {ar: 'تحديد النسبة المئوية للـ Heap يضمن أن الـ Garbage Collector يبدأ التنظيف قبل بلوغ سقف حاوية cgroup ويمنع OOMKilled.', en: 'Setting container-relative heap flags forces garbage collection before memory crosses the cgroup OOM boundary.'},
        bulletPoints: [
          {ar: 'لـ Java 17+: استخدم -XX:MaxRAMPercentage=75.0.', en: 'Java 17+: pass -XX:MaxRAMPercentage=75.0.'},
          {ar: 'لـ Node.js: اضبط NODE_OPTIONS="--max-old-space-size=768" لحاوية 1GB.', en: 'Node.js: set --max-old-space-size to ~75% of container RAM limit.'},
        ],
        annotatedCommand: {
          id: 'cmd-heap-run',
          title: {ar: 'تشغيل حاوية بضبط دقيق للذاكرة بدون OOM', en: 'Run Container with Capped Memory & Aligned Runtime Heap'},
          context: {ar: 'يخصص 1GB للحاوية و 768MB للـ V8 Heap.', en: 'Pins 1GB container cap with aligned 768MB Node heap.'},
          expectedInsight: {ar: 'منع OOMKilled المفاجئ وتحسين استقرار الذاكرة بنسبة 100%.', en: 'Clean garbage collection cycles without hitting kernel OOM.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker run -d --memory=1g --memory-swap=1g \\', role: 'setup', explanation: {ar: 'يمنع استخدام Swap بطيء ويثبت السقف عند 1 جيجابايت.', en: 'Enforces strict 1GB RAM ceiling with zero slow disk swap.'}},
            {lineNumber: 2, rawLine: '  -e NODE_OPTIONS="--max-old-space-size=768" acme/api:v2', role: 'core', explanation: {ar: 'يضبط سقف V8 Heap على 75% ليترك 256MB لـ Buffers والنظام.', en: 'Caps V8 heap at 768MB leaving 256MB safe native headroom.'}},
          ],
        },
      },
      {
        id: 'art-rs-3',
        title: {ar: 'المقال الثالث: استراتيجية FinOps لتقليص الموارد المحجوزة المهدرة', en: 'Article 3: FinOps Right-Sizing Using P95 Metrics'},
        tone: 'blue',
        icon: 'savings',
        readingMin: 3,
        deepExplanation: {ar: 'أغلب الخدمات تستهلك 15% فقط مما حُجز لها، مما يضاعف فاتورة الكلاستر. القياس الأسبوعي لـ P95 و P99 يتيح خفض الحجز بثقة وأمان.', en: 'Most workloads consume <20% of their requested CPU/RAM. Weekly P95 profiling lets you cut requests safely and reclaim cluster capacity.'},
        bulletPoints: [
          {ar: 'اضبط الـ Requests بناءً على الـ P95 الحقيقي وليس التخمين الأولي.', en: 'Base container Requests on observed P95 telemetry rather than initial guesses.'},
        ],
        annotatedCommand: {
          id: 'cmd-stats-p95',
          title: {ar: 'تقييم استهلاك جميع الحاويات لاكتشاف الهدر', en: 'Snapshot All Containers to Spot Over-Provisioning'},
          context: {ar: 'يعرض الاستهلاك الفعلي مقابل الحدود لكل خدمة.', en: 'Dumps CPU/Memory footprint across all running containers.'},
          expectedInsight: {ar: 'تحديد الخدمات المحجوزة بأكبر من حاجتها بوضوح.', en: 'Identifies idle capacity candidates for immediate FinOps right-sizing.'},
          lines: [
            {lineNumber: 1, rawLine: 'docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}\\t{{.MemPerc}}"', role: 'verify', explanation: {ar: 'يعرض نسبة الاستهلاك الحقيقية لكل حاوية على السيرفر.', en: 'Prints crisp utilization table across all running containers.'}},
          ],
        },
      },
    ],
  },
};

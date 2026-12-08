import {Lesson} from '../models/devops.model';

export const MODULE_01_EXTRA: Lesson[] = [
  {
    id: 'linux-kernel-socket-opt',
    moduleId: 'linux-networking',
    number: '01.4',
    title: {
      ar: 'تحسين نواة Linux ومقابس الشبكة (Kernel & Socket Optimization)',
      en: 'Linux Kernel & TCP Socket Optimization (sysctl)',
    },
    subtitle: {
      ar: 'كيف تضاعف قدرة السيرفر على تحمل آلاف الاتصالات المتزامنة بدون ترقية الـ Hardware أو زيادة التكلفة.',
      en: 'Double concurrent connection capacity via sysctl TCP tuning, somaxconn, and keepalive reuse—zero extra cloud spend.',
    },
    durationMin: 15,
    level: {ar: 'تحسين عملي', en: 'Optimization Lab'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'الطلبات المتزامنة وتكلفة السيرفر', en: 'Concurrent Throughput & Server Cost'},
      beforeLabel: {ar: 'إعدادات Linux الافتراضية (8 سيرفرات)', en: 'Default Linux Limits (8x c6i.large)'},
      afterLabel: {ar: 'بعد ضبط sysctl + Keepalive (4 سيرفرات)', en: 'Tuned sysctl + Keepalive (4x c6i.large)'},
      beforeValue: '4,200 RPS · $496/mo',
      afterValue: '11,800 RPS · $248/mo',
      improvementBadge: {ar: 'توفير 50% + تسريع 2.8x', en: '50% Cost Cut · 2.8x RPS'},
      improvementPct: 72,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف يتم الـ Optimization في نواة Linux عملياً؟',
          en: 'How Linux Network Stack Optimization Actually Works',
        },
        body: {
          ar: 'افتراضياً تأتي توزيعات Linux بحدود متحفظة: طابور الانتظار net.core.somaxconn لا يتجاوز 4096 وحد الملفات ulimit -n هو 1024! تحت الضغط، تسقط الحزم وتزداد حالة TIME_WAIT فتشتري فرق العمل سيرفرات إضافية بلا داعٍ. بتوسيع somaxconn وتفعيل tcp_tw_reuse وضبط Ephemeral Ports، يتحمل نفس السيرفر أضعاف الترافيك بزمن استجابة أقل.',
          en: 'Default Linux distributions ship conservative limits (1024 open FDs, small TCP backlog, short ephemeral port ranges). Under burst traffic, packets drop in SYN queues, tricking teams into over-provisioning EC2 nodes. Tuning sysctl backlog, file descriptors, and keepalive pooling multiplies throughput on the exact same hardware.',
        },
      },
    ],
    nodes: [
      {
        id: 'burst',
        label: {ar: 'ذروة الطلبات', en: 'Traffic Burst'},
        sublabel: '12,000 req/s',
        icon: 'bolt',
        x: 110,
        y: 180,
        role: {ar: 'موجة اتصالات TCP متزامنة من المستخدمين.', en: 'High-concurrency TCP connection surge.'},
        commonFailure: {ar: 'إسقاط SYN packets عند امتلاء طابور السيرفر.', en: 'SYN drops when backlog overflows.'},
      },
      {
        id: 'sysctl',
        label: {ar: 'طابور النواة sysctl', en: 'Kernel SYN & FD Queue'},
        sublabel: 'somaxconn=65535',
        icon: 'tune',
        x: 410,
        y: 180,
        role: {ar: 'يرفع سقف طابور الاتصال والمقابس المتاحة قبل إسقاط أي عميل.', en: 'Expands socket backlog and file descriptor caps.'},
        commonFailure: {ar: 'خطأ accept4: Too many open files.', en: 'EMFILE: Too many open files.'},
      },
      {
        id: 'nginx-opt',
        label: {ar: 'خادم Nginx المحسّن', en: 'Tuned Nginx + App'},
        sublabel: 'Keepalive + Brotli',
        icon: 'speed',
        x: 710,
        y: 180,
        role: {ar: 'يعيد استخدام اتصالات TCP مع الباك-إند دون إعادة المصافحة.', en: 'Reuses persistent upstream TCP connections.'},
        commonFailure: {ar: 'نفاد منافذ TIME_WAIT بسبب فتح وإغلاق اتصال لكل طلب.', en: 'TIME_WAIT port exhaustion without keepalive.'},
      },
    ],
    edges: [
      {id: 'e-b-s', from: 'burst', to: 'sysctl', label: '12k TCP SYN/s'},
      {id: 'e-s-n', from: 'sysctl', to: 'nginx-opt', label: 'Keepalive Pool'},
    ],
    steps: [
      {
        id: 'kopt-1',
        title: {ar: '1. رفع سقف طابور TCP والمقابس في النواة', en: '1. Expand Kernel Backlog & Ephemeral Ports'},
        narration: {
          ar: 'بتطبيق net.core.somaxconn=65535 و ip_local_port_range=1024 65535 يستوعب الكيرنل الذروة المفاجئة بدون SYN Drops.',
          en: 'Raising net.core.somaxconn and widening ip_local_port_range lets the kernel queue bursts cleanly with zero dropped SYNs.',
        },
        activeNodeIds: ['burst', 'sysctl'],
        activeEdgeIds: ['e-b-s'],
        nodeStatuses: {burst: 'active', sysctl: 'healthy', 'nginx-opt': 'idle'},
        metrics: [
          {label: {ar: 'حزم SYN الساقطة', en: 'SYN Drops'}, value: '0 / sec', tone: 'nominal'},
          {label: {ar: 'طابور الاستقبال', en: 'somaxconn'}, value: '65,535', tone: 'nominal'},
        ],
      },
      {
        id: 'kopt-2',
        title: {ar: '2. تقليص السيرفرات للنصف عبر Keepalive Reuse', en: '2. Cut Fleet Size 50% via Socket Reuse'},
        narration: {
          ar: 'إعادة استخدام الاتصالات مع Nginx تقلل استهلاك CPU بنحو 40%، مما يسمح بتشغيل نفس الحمل على 4 سيرفرات بدل 8.',
          en: 'Upstream keepalive eliminates redundant TCP handshakes, cutting CPU 40% and halving required fleet instances.',
        },
        activeNodeIds: ['sysctl', 'nginx-opt'],
        activeEdgeIds: ['e-s-n'],
        nodeStatuses: {burst: 'healthy', sysctl: 'healthy', 'nginx-opt': 'healthy'},
        metrics: [
          {label: {ar: 'القدرة القصوى', en: 'Throughput'}, value: '11,800 RPS', tone: 'nominal'},
          {label: {ar: 'فاتورة السيرفرات', en: 'Monthly Cost'}, value: '$496 → $248', tone: 'nominal'},
        ],
      },
    ],
    scenarioVariant: {
      toggleLabel: {ar: 'قبل التحسين (Default Limits)', en: 'Before Optimization (Defaults)'},
      steps: [
        {
          id: 'kopt-bad',
          title: {ar: 'اختناق طابور السيرفر وتوقف الاتصالات', en: 'SYN Overflow & Port Exhaustion'},
          narration: {
            ar: 'عند 4,200 طلب/ثانية يمتلئ الطابور الافتراضي وتصل مقابس TIME_WAIT لـ 28,000 فتفشل الطلبات الجديدة رغم توفر CPU!',
            en: 'At 4,200 RPS, default 4096 backlog overflows and TIME_WAIT sockets starve ephemeral ports even while CPU sits at 55%.',
          },
          activeNodeIds: ['burst', 'sysctl'],
          activeEdgeIds: ['e-b-s'],
          nodeStatuses: {burst: 'warning', sysctl: 'error', 'nginx-opt': 'warning'},
          metrics: [
            {label: {ar: 'حزم SYN الساقطة', en: 'SYN Drops'}, value: '412 / sec', tone: 'critical'},
            {label: {ar: 'ترافيك فاشل', en: 'Failed RPS'}, value: '9.8%', tone: 'critical'},
          ],
        },
      ],
    },
    terminalLab: {
      promptUser: 'devops@edge-01:~$',
      missionTitle: {ar: 'تطبيق تحسينات sysctl وقياس الاتصالات', en: 'Apply sysctl Kernel Tuning & Audit Sockets'},
      scenarioContext: {
        ar: 'افحص حالة مقابس TCP الحالية بـ ss -s ثم فعّل ملف تحسينات النواة عبر sysctl -p.',
        en: 'Inspect socket summary with ss -s and apply tuned kernel parameters via sysctl -p.',
      },
      objectives: [
        {
          id: 'obj-ss-s',
          instruction: {ar: 'احسب ملخص اتصالات TCP عبر ss -s', en: 'Summarize TCP socket states with ss -s'},
          hintCommand: 'ss -s',
        },
        {
          id: 'obj-sysctl',
          instruction: {ar: 'طبّق إعدادات sysctl المحسنة', en: 'Apply tuned sysctl config'},
          hintCommand: 'sysctl -p /etc/sysctl.d/99-devops-opt.conf',
        },
      ],
      virtualFiles: {
        '/etc/sysctl.d/99-devops-opt.conf': `net.core.somaxconn = 65535\nnet.ipv4.tcp_max_syn_backlog = 16384\nnet.ipv4.ip_local_port_range = 1024 65535\nnet.ipv4.tcp_tw_reuse = 1`,
      },
      commands: [
        {
          match: ['ss -s'],
          marksObjective: 'obj-ss-s',
          output: `Total: 1420\nTCP:   18450 (estab 1210, closed 16900, orphaned 12, timewait 16820)`,
        },
        {
          match: ['sysctl -p /etc/sysctl.d/99-devops-opt.conf', 'sysctl -p'],
          marksObjective: 'obj-sysctl',
          output: `net.core.somaxconn = 65535\nnet.ipv4.tcp_max_syn_backlog = 16384\nnet.ipv4.ip_local_port_range = 1024 65535\nnet.ipv4.tcp_tw_reuse = 1`,
        },
      ],
    },
    blueprint: {
      filename: '/etc/sysctl.d/99-devops-opt.conf',
      language: 'ini',
      summary: {
        ar: 'إعدادات Linux sysctl المجربة في الإنتاج لمضاعفة الاتصالات وتقليل الهدر.',
        en: 'Production-tested Linux sysctl tuning profile for high-throughput web proxies.',
      },
      code: `# Expand accept & SYN queues for burst traffic
net.core.somaxconn = 65535
net.ipv4.tcp_max_syn_backlog = 16384

# Double available ephemeral outbound ports
net.ipv4.ip_local_port_range = 1024 65535

# Safely reuse TIME_WAIT sockets for outbound upstream pools
net.ipv4.tcp_tw_reuse = 1
net.core.netdev_max_backlog = 16384`,
      highlights: [
        {
          lineRange: '2–6',
          title: {ar: 'منع اختناق الطوابير والمنافذ', en: 'Queue & Ephemeral Port Expansion'},
          explanation: {
            ar: 'يسمح للنواة بتخزين الطلبات المفاجئة وفتح 64 ألف اتصال متزامن نحو خدمات الباك-إند.',
            en: 'Prevents burst packet drops and doubles outbound proxy port headroom.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-kopt-1',
        question: {
          ar: 'لاحظت في ss -s وجود 28,000 اتصال في حالة TIME_WAIT مع فشل الاتصالات الجديدة للـ Upstream رغم أن الـ CPU 30%. ما التحسين الأنسب؟',
          en: 'ss -s shows 28,000 TIME_WAIT sockets and upstream connection failures while CPU is at 30%. What optimization fixes this?',
        },
        options: [
          {ar: 'تفعيل Nginx upstream keepalive وتوسيع ip_local_port_range + tcp_tw_reuse', en: 'Enable Nginx upstream keepalive and widen ip_local_port_range + tcp_tw_reuse'},
          {ar: 'تغيير نوع السيرفر لـ CPU أكبر فقط', en: 'Upgrade to a larger CPU instance'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'المشكلة في استنزاف منافذ TCP المؤقتة وليس في قوة المعالج؛ تفعيل Keepalive يعيد استخدام نفس الاتصالات.',
          en: 'The bottleneck is ephemeral port exhaustion from short-lived connections, solved cleanly by connection pooling.',
        },
      },
    ],
  },
  {
    id: 'linux-disk-memory-tuning',
    moduleId: 'linux-networking',
    number: '01.5',
    title: {
      ar: 'تحسين الذاكرة و Disk I/O وإدارة الـ Inodes',
      en: 'Memory, Page Cache, Disk I/O & Log Optimization',
    },
    subtitle: {
      ar: 'منع التجميد المفاجئ بسبب Swap Thrashing وامتلاء الـ Inodes دون شراء مساحات تخزين زائدة.',
      en: 'Prevent sudden I/O stalls from Swap thrashing, unrotated logs, and inode exhaustion.',
    },
    durationMin: 13,
    level: {ar: 'تحسين عملي', en: 'Optimization Lab'},
    optimizationImpact: {
      category: 'reliability',
      metricTitle: {ar: 'توفير مساحة القرص وسرعة الاستجابة', en: 'Disk Usage & Tail I/O Latency'},
      beforeLabel: {ar: 'قرص 500GB ممتلئ بسجلات غير مضغوطة + Swap عالٍ', en: '500GB Volume + Default Swappiness (60)'},
      afterLabel: {ar: 'Logrotate مضغوط + swappiness=10 + noatime', en: 'Compressed Logrotate + swappiness=10'},
      beforeValue: '482 GB · 190ms p99',
      afterValue: '68 GB · 14ms p99',
      improvementBadge: {ar: 'توفير 86% مساحة + تقليل p99 بـ 13x', en: '86% Disk Saved · 13x Faster I/O'},
      improvementPct: 86,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا ينهار السيرفر أحياناً ومساحة القرص ما زالت 40% فارغة؟',
          en: 'Why servers fail with "No space left on device" at 60% disk usage',
        },
        body: {
          ar: 'نظام الملفات لا يخزن حجم البايتات فقط بل يخزن مؤشرات اسمها Inodes (واحد لكل ملف). ملايين الملفات الصغيرة المؤقتة أو السجلات تستهلك 100% من الـ Inodes قبل امتلاء الجيجابايت! كذلك ارتفاع vm.swappiness=60 يجعل النواة تكتب ذاكرة التطبيق البطيئة على القرص. ضبط swappiness=10 و logrotate يضاعف الاستقرار ويخفض تكلفة EBS.',
          en: 'Linux filesystems track every file with an Inode. Millions of tiny cache/log files exhaust 100% of inodes while df -h shows free GBs. Meanwhile default swappiness=60 swaps active app pages to slow disk. Tuning swappiness=10 and automated zstd log rotation slashes storage costs and I/O stalls.',
        },
      },
    ],
    nodes: [
      {
        id: 'app-io',
        label: {ar: 'ذاكرة التطبيق و Page Cache', en: 'App RAM & Page Cache'},
        sublabel: 'swappiness=10',
        icon: 'memory',
        x: 130,
        y: 180,
        role: {ar: 'تبقي البيانات النشطة في الـ RAM السريعة بدلاً من نقلها لـ Swap البطيء.', en: 'Keeps hot working pages in RAM rather than swapping to disk.'},
        commonFailure: {ar: 'تباطؤ قاتل في قواعد البيانات عند تفعيل Swap العدواني.', en: 'Severe latency spikes during heavy swap-out.'},
      },
      {
        id: 'logrotate',
        label: {ar: 'تدوير وضغط السجلات', en: 'Logrotate + zstd'},
        sublabel: '90% Compression',
        icon: 'compress',
        x: 430,
        y: 180,
        role: {ar: 'يضغط السجلات اليومية بنسبة 9:1 ويحذف ما مر عليه 14 يوماً تلقائياً.', en: 'Rotates, zstd-compresses, and prunes old logs automatically.'},
        commonFailure: {ar: 'ملف nginx access.log يصل لـ 300GB ويوقف السيرفر.', en: 'Unrotated access logs filling root partition.'},
      },
      {
        id: 'ebs',
        label: {ar: 'وحدة التخزين السحابية', en: 'Cloud SSD Volume'},
        sublabel: 'noatime · Free Inodes',
        icon: 'storage',
        x: 720,
        y: 180,
        role: {ar: 'خيار noatime يمنع كتابة عملية قرص إضافية في كل مرة يُقرأ فيها ملف.', en: 'noatime mount flag avoids metadata disk writes on file reads.'},
        commonFailure: {ar: 'نفاد IOPS أو Inodes دون مراقبة.', en: 'Inode exhaustion or unnecessary metadata IOPS.'},
      },
    ],
    edges: [
      {id: 'e-a-l', from: 'app-io', to: 'logrotate', label: 'Buffered Logs'},
      {id: 'e-l-e', from: 'logrotate', to: 'ebs', label: '14% Storage Footprint'},
    ],
    steps: [
      {
        id: 'io-1',
        title: {ar: '1. خفض vm.swappiness وتقليل كتابات الـ Disk', en: '1. Minimize Swap & Metadata Writes'},
        narration: {
          ar: 'بضبط vm.swappiness=10 تبقى عمليات الإنتاج في الـ RAM وتنخفض قفزات القرص p99 من 190ms إلى 14ms.',
          en: 'Setting vm.swappiness=10 keeps app heaps resident in RAM, cutting disk I/O wait tails by 13x.',
        },
        activeNodeIds: ['app-io', 'ebs'],
        activeEdgeIds: ['e-a-l'],
        nodeStatuses: {'app-io': 'healthy', logrotate: 'idle', ebs: 'active'},
        metrics: [
          {label: {ar: 'زمن p99 للقرص', en: 'Disk p99'}, value: '14 ms', tone: 'nominal'},
          {label: {ar: 'استخدام Swap', en: 'Swap Activity'}, value: '0 MB/s', tone: 'nominal'},
        ],
      },
      {
        id: 'io-2',
        title: {ar: '2. ضغط السجلات وتوفير 86% من تكلفة التخزين', en: '2. Compress & Rotate Logs Saving 86% SSD'},
        narration: {
          ar: 'تطبيق Logrotate مع delaycompress يقلص حجم السجلات من 482GB إلى 68GB دون فقدان أي سجل حديث.',
          en: 'Automated rotation + compression shrinks 482GB of raw logs down to 68GB cleanly.',
        },
        activeNodeIds: ['logrotate', 'ebs'],
        activeEdgeIds: ['e-l-e'],
        nodeStatuses: {'app-io': 'healthy', logrotate: 'healthy', ebs: 'healthy'},
        metrics: [
          {label: {ar: 'المساحة المستخدمة', en: 'Storage Used'}, value: '68 GB (-86%)', tone: 'nominal'},
          {label: {ar: 'وفرة Inodes', en: 'Inode Usage'}, value: '12% Safe', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@db-node-01:~$',
      missionTitle: {ar: 'فحص Inodes والذاكرة وتفعيل التدوير', en: 'Audit Inodes, RAM & Test Logrotate'},
      scenarioContext: {
        ar: 'تحقق من استهلاك Inodes بـ df -i ثم اختبر ملف logrotate بدون تعديل فعلي (-d).',
        en: 'Inspect inode utilization with df -i and dry-run logrotate configuration.',
      },
      objectives: [
        {
          id: 'obj-dfi',
          instruction: {ar: 'افحص نسبة امتلاء Inodes عبر df -i', en: 'Check inode usage with df -i'},
          hintCommand: 'df -i',
        },
        {
          id: 'obj-logr',
          instruction: {ar: 'اختبر إعدادات logrotate بوضع dry-run', en: 'Dry-run logrotate rules'},
          hintCommand: 'logrotate -d /etc/logrotate.d/nginx',
        },
      ],
      virtualFiles: {
        '/etc/logrotate.d/nginx': `/var/log/nginx/*.log {\n  daily\n  rotate 14\n  compress\n  delaycompress\n  notifempty\n  sharedscripts\n  postrotate\n    [ -f /var/run/nginx.pid ] && kill -USR1 $(cat /var/run/nginx.pid)\n  endscript\n}`,
      },
      commands: [
        {
          match: ['df -i'],
          marksObjective: 'obj-dfi',
          output: `Filesystem      Inodes  IUsed   IFree IUse% Mounted on\n/dev/nvme0n1p1  6553600 786432 5767168  12% /`,
        },
        {
          match: ['logrotate -d /etc/logrotate.d/nginx', 'logrotate -d'],
          marksObjective: 'obj-logr',
          output: `reading config file /etc/logrotate.d/nginx\nconsidering log /var/log/nginx/access.log\n  log needs rotating (size=4.2GB)\n  running postrotate script (USR1 graceful reopen)`,
        },
      ],
    },
    blueprint: {
      filename: '/etc/logrotate.d/app-logs',
      language: 'ini',
      summary: {
        ar: 'إعداد تدوير وضغط سجلات بدون إعادة تشغيل أو فقدان أي سطر log.',
        en: 'Zero-downtime logrotate config using USR1 signal and zstd/gzip compression.',
      },
      code: `/var/log/nginx/*.log {
  daily
  missingok
  rotate 14
  compress
  delaycompress
  notifempty
  create 0640 www-data adm
  sharedscripts
  postrotate
    systemctl reload nginx > /dev/null 2>&1 || true
  endscript
}`,
      highlights: [
        {
          lineRange: '5–6 & 10–11',
          title: {ar: 'الضغط بدون مقاطعة الخدمة', en: 'Safe Compression & Signal Reopen'},
          explanation: {
            ar: 'delaycompress يؤخر الضغط حتى الدورة التالية لتجنب ضغط ملف مفتوح، وإشارة reload تفتح ملفاً جديداً بسلاسة.',
            en: 'delaycompress prevents compressing an open log descriptor while postrotate gracefully reopens files.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-io-1',
        question: {
          ar: 'يظهر df -h أن القرص فارغ بنسبة 45%، لكن النظام يرفض إنشاء أي ملف جديد برسالة No space left on device. ما السبب؟',
          en: 'df -h shows 45% free disk space, yet file creation fails with "No space left on device". Why?',
        },
        options: [
          {ar: 'نفاد الـ Inodes (100% IUse%) بسبب ملايين الملفات الصغيرة', en: 'Inode table exhaustion (100% IUse%) from millions of small files'},
          {ar: 'سرعة المعالج بطيئة جداً', en: 'CPU clock speed is throttled'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'كل ملف يستهلك Inode واحداً؛ نفاد الـ Inodes يمنع إنشاء ملفات جديدة مهما توفرت مساحة بالبايتات.',
          en: 'Every file consumes an inode; running out of inodes blocks new files even with free gigabytes.',
        },
      },
    ],
  },
];

export const MODULE_02_EXTRA: Lesson[] = [
  {
    id: 'git-monorepo-speed',
    moduleId: 'git-artifacts',
    number: '02.3',
    title: {
      ar: 'تسريع Git و Monorepo في الـ CI (Shallow & Sparse)',
      en: 'Git & Monorepo CI Speed Optimization',
    },
    subtitle: {
      ar: 'تقليص زمن سحب المستودع داخل CI من 4 دقائق إلى 6 ثوانٍ عبر Shallow Clone و Sparse Checkout.',
      en: 'Slash CI checkout times from 4 minutes to 6 seconds using shallow clones, sparse-checkout, and path filters.',
    },
    durationMin: 12,
    level: {ar: 'تسريع CI', en: 'Pipeline Speed'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'زمن سحب الكود وتشغيل الـ CI', en: 'CI Checkout & Trigger Overhead'},
      beforeLabel: {ar: 'سحب تاريخ 8 سنوات كامل + تشغيل كل الخدمات', en: 'Full Clone (4.2GB) + Run All Services'},
      afterLabel: {ar: 'Shallow --depth=1 + Sparse + Path Filter', en: 'Shallow + Sparse + Affected Only'},
      beforeValue: '4m 10s · $340/mo',
      afterValue: '6 sec · $85/mo',
      improvementBadge: {ar: 'تسريع 41x · توفير 75% CI', en: '41x Faster · 75% CI Cost Cut'},
      improvementPct: 88,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف نهدر دقائق الـ CI في كل Push دون أن نلاحظ؟',
          en: 'Stopping wasted gigabytes and redundant builds in Monorepos',
        },
        body: {
          ar: 'الـ CI Runner يعيش لدقائق ثم يُحذف؛ فما فائدة تنزيل 50,000 Commit تاريخي وملفات التصميم الكبيرة؟ استخدام git clone --depth=1 --filter=blob:none يسحب آخر Snapshot فقط. وفي الـ Monorepo نستخدم Sparse Checkout و Path Filtering لتشغيل اختبارات الخدمة التي تغيرت فقط.',
          en: 'Ephemeral CI runners only need the latest commit snapshot—not 8 years of git history. Shallow clones (--depth=1) combined with sparse-checkout and path filtering prevent rebuilding 12 unaffected microservices when only one folder changes.',
        },
      },
    ],
    nodes: [
      {
        id: 'repo',
        label: {ar: 'مستودع 4.2GB Monorepo', en: '4.2GB Monorepo'},
        sublabel: '15 Services + History',
        icon: 'folder_zip',
        x: 110,
        y: 180,
        role: {ar: 'يحتوي تاريخاً طويلاً وعدة خدمات متجاورة.', en: 'Holds deep commit history and multiple services.'},
        commonFailure: {ar: 'تحميل التاريخ كاملاً في كل PR يضيع 4 دقائق ويزيد فاتورة الـ Runners.', en: 'Full clones waste runner minutes and network egress.'},
      },
      {
        id: 'sparse',
        label: {ar: 'فلتر Sparse & Shallow', en: 'Shallow + Sparse Filter'},
        sublabel: 'depth=1 · /services/api',
        icon: 'filter_alt',
        x: 410,
        y: 180,
        role: {ar: 'يسحب آخر نسخة فقط والمجلد المطلوب بناؤه.', en: 'Downloads only HEAD commit for changed directory.'},
        commonFailure: {ar: 'نسيان fetch-depth: 0 عند استخدام أدوات تحليل SonarQube أو SemVer.', en: 'Note: SemVer/Sonar tools need tags fetched explicitly.'},
      },
      {
        id: 'runner',
        label: {ar: 'تشغيل الخدمة المتأثرة فقط', en: 'Targeted CI Runner'},
        sublabel: '6s Checkout',
        icon: 'bolt',
        x: 700,
        y: 180,
        role: {ar: 'يبني ويختبر الخدمة المعدّلة فقط بدلاً من إشغال 15 Runner.', en: 'Builds solely modified services, slashing CI queue wait.'},
        commonFailure: {ar: 'تجاهل التغييرات في المجلدات المشتركة shared/libs.', en: 'Forgetting to trigger dependents when shared/libs change.'},
      },
    ],
    edges: [
      {id: 'e-r-s', from: 'repo', to: 'sparse', label: 'depth=1 (18MB)'},
      {id: 'e-s-rn', from: 'sparse', to: 'runner', label: '6 sec ready'},
    ],
    steps: [
      {
        id: 'gsp-1',
        title: {ar: '1. سحب آخر Commit فقط وتصفية المجلدات', en: '1. Fetch Depth=1 & Sparse Paths'},
        narration: {
          ar: 'يتقلص حجم البيانات المنقولة من 4.2GB إلى 18MB فقط بفضل --depth=1 و sparse-checkout.',
          en: 'Transfer drops from 4.2GB to 18MB by skipping historical blobs and unrelated service directories.',
        },
        activeNodeIds: ['repo', 'sparse', 'runner'],
        activeEdgeIds: ['e-r-s', 'e-s-rn'],
        nodeStatuses: {repo: 'healthy', sparse: 'active', runner: 'healthy'},
        metrics: [
          {label: {ar: 'الحجم المسحوب', en: 'Clone Size'}, value: '4.2 GB → 18 MB', tone: 'nominal'},
          {label: {ar: 'زمن السحب', en: 'Checkout Time'}, value: '6 sec', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@ci-runner:~$',
      missionTitle: {ar: 'تطبيق Shallow + Sparse Checkout عملياً', en: 'Perform Shallow Sparse Checkout'},
      scenarioContext: {
        ar: 'اسحب مستودعاً ضخماً بعمق 1 دون تنزيل الملفات الثقيلة، ثم حدد مجلد services/billing فقط.',
        en: 'Clone with --depth=1 --sparse and isolate services/billing directory.',
      },
      objectives: [
        {
          id: 'obj-clone',
          instruction: {ar: 'اسحب المستودع بوضع shallow و sparse', en: 'Run shallow sparse git clone'},
          hintCommand: 'git clone --depth=1 --filter=blob:none --sparse https://github.com/acme/monorepo.git',
        },
        {
          id: 'obj-sparse',
          instruction: {ar: 'فعّل مجلد services/billing فقط', en: 'Set sparse-checkout to services/billing'},
          hintCommand: 'git sparse-checkout set services/billing',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['git clone --depth=1', 'git clone'],
          marksObjective: 'obj-clone',
          output: `Cloning into 'monorepo'... remote: Enumerating objects: 42, done. (18.4 MB in 4.1s)`,
        },
        {
          match: ['git sparse-checkout set services/billing', 'git sparse-checkout'],
          marksObjective: 'obj-sparse',
          output: `Updated working tree: checked out only services/billing (124 files).`,
        },
      ],
    },
    blueprint: {
      filename: '.github/workflows/affected-ci.yml',
      language: 'yaml',
      summary: {
        ar: 'تشغيل اختبارات الخدمة فقط عند تعديل ملفاتها لتوفير 75% من دقائق الـ CI.',
        en: 'Path-filtered GitHub Actions workflow preventing redundant builds in monorepos.',
      },
      code: `on:
  pull_request:
    paths:
      - 'services/billing/**'
      - 'packages/shared-types/**'

jobs:
  billing-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 1
          sparse-checkout: |
            services/billing
            packages/shared-types`,
      highlights: [
        {
          lineRange: '3–5 & 13–16',
          title: {ar: 'تفعيل Path Filter مع Sparse Checkout', en: 'Path Filter + Sparse Checkout'},
          explanation: {
            ar: 'يضمن عدم تشغيل الـ Pipeline إلا عند تعديل الفوترة أو المكتبة المشتركة، ويسحب تلك المجلدات فقط.',
            en: 'Triggers workflow and downloads files strictly for impacted directories.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-gsp-1',
        question: {
          ar: 'متى قد يسبب fetch-depth: 1 مشكلة ويجب تعديله إلى fetch-depth: 0؟',
          en: 'When would fetch-depth: 1 break a CI job and require full history (fetch-depth: 0)?',
        },
        options: [
          {ar: 'عند استخدام أدوات تحسب الإصدار من سجل الـ Commits مثل semantic-release أو SonarQube git blame', en: 'When running semantic-release, git diff across branches, or SonarQube blame analysis'},
          {ar: 'عند تشغيل npm test العادي', en: 'During standard unit tests'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'أدوات توليد الإصدارات أو حساب التغييرات التاريخية تحتاج تاريخ الـ Git؛ لذا نتركها depth: 0 في وظيفة Release فقط.',
          en: 'Release automation and blame tools read commit history; keep depth=1 on fast PR checks and depth=0 only where needed.',
        },
      },
    ],
  },
  {
    id: 'registry-finops-cache',
    moduleId: 'git-artifacts',
    number: '02.4',
    title: {
      ar: 'توفير تكلفة السجلات: Pull-Through Cache وتقليص Egress',
      en: 'Registry FinOps: Pull-Through Cache & Layer Deduplication',
    },
    subtitle: {
      ar: 'كيف تلغي رسوم نقل البيانات السحابية (Egress) وتتجنب حدود Docker Hub Rate Limits.',
      en: 'Eliminate cross-region NAT/egress charges and Docker Hub pull limits using an in-VPC mirror.',
    },
    durationMin: 11,
    level: {ar: 'FinOps سحابي', en: 'Cloud FinOps'},
    optimizationImpact: {
      category: 'finops',
      metricTitle: {ar: 'تكلفة سحب الصور وزمن إقلاع الـ Pods', en: 'Registry Egress Bill & Pull Latency'},
      beforeLabel: {ar: 'سحب متكرر من Docker Hub عبر NAT Gateway', en: 'Pulling via Public NAT Gateway'},
      afterLabel: {ar: 'Pull-Through Cache داخل الـ VPC', en: 'In-VPC Pull-Through Cache Mirror'},
      beforeValue: '$420/mo · 48s pull',
      afterValue: '$18/mo · 3.5s pull',
      improvementBadge: {ar: 'توفير 95% Egress · أسرع 13x', en: '95% Cost Cut · 13x Faster Pull'},
      improvementPct: 92,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'أين تذهب أموالك عندما يسحب Kubernetes الصور؟',
          en: 'The hidden NAT Gateway cost of container image pulls',
        },
        body: {
          ar: 'كل مرة يشتغل فيها Pod جديد في 50 عقدة، تسحب العقد صور Alpine/Node/Python من الإنترنت عبر NAT Gateway بتكلفة ~$0.045 لكل GB (إضافة لخطر 429 Too Many Requests من Docker Hub). إنشاء Pull-Through Cache (في ECR أو Harbor) داخل نفس الـ Region يحول السحب إلى شبكة سحابية داخلية مجانية وسريعة جداً.',
          en: 'Every autoscaling node pulling 800MB images over NAT Gateway racks up hidden egress fees and hits Docker Hub rate limits. A regional Pull-Through Cache (AWS ECR/Harbor) caches upstream images locally inside the VPC, cutting egress ~95% and accelerating pod boot.',
        },
      },
    ],
    nodes: [
      {
        id: 'nodes-k8s',
        label: {ar: 'عقد Kubernetes (50x)', en: '50x Worker Nodes'},
        sublabel: 'Autoscaling Pulls',
        icon: 'view_in_ar',
        x: 110,
        y: 180,
        role: {ar: 'تسحب صور الحاويات عند كل توسع أو نشر.', en: 'Pulls base and app images on scale-out.'},
        commonFailure: {ar: 'فشل 429 Toomanyrequests من Docker Hub يوقف التوسع.', en: 'Docker Hub rate limits stalling HPA.'},
      },
      {
        id: 'mirror',
        label: {ar: 'كاش داخلي Pull-Through', en: 'In-VPC Registry Mirror'},
        sublabel: 'ECR Cache / Harbor',
        icon: 'cached',
        x: 420,
        y: 180,
        role: {ar: 'يسحب الصورة مرة واحدة من الخارج ويخدم 50 عقدة محلياً بسرعة 10Gbps.', en: 'Fetches upstream once and serves local pulls over private VPC link.'},
        commonFailure: {ar: 'نسيان وضع VPC Endpoint فيستمر المرور عبر NAT المدفوع.', en: 'Missing VPC endpoint still routing traffic via NAT.'},
      },
      {
        id: 'hub',
        label: {ar: 'المستودع الخارجي', en: 'Upstream Public Hub'},
        sublabel: '1x Sync Only',
        icon: 'cloud',
        x: 710,
        y: 180,
        role: {ar: 'يُزار مرة واحدة فقط عند أول سحب للإصدار.', en: 'Contacted once per new digest.'},
        commonFailure: {ar: 'تكلفة Egress متكررة في كل مرة.', en: 'Repeated external bandwidth charges.'},
      },
    ],
    edges: [
      {id: 'e-n-m', from: 'nodes-k8s', to: 'mirror', label: '0$ Private Link'},
      {id: 'e-m-h', from: 'mirror', to: 'hub', label: 'Cache Miss Only'},
    ],
    steps: [
      {
        id: 'rm-1',
        title: {ar: '1. السحب المحلي بسرعة الشبكة الداخلية', en: '1. Serve 50 Nodes from Local Mirror'},
        narration: {
          ar: 'العقدة الأولى فقط تجلب الصورة للكاش، والـ 49 عقدة التالية تسحبها من داخل نفس الـ Region خلال 3.5 ثانية وتكلفة Egress صفرية.',
          en: 'Only the first pull hits upstream; the next 49 nodes stream layers locally in 3.5s at $0 NAT cost.',
        },
        activeNodeIds: ['nodes-k8s', 'mirror'],
        activeEdgeIds: ['e-n-m'],
        nodeStatuses: {'nodes-k8s': 'healthy', mirror: 'healthy', hub: 'idle'},
        metrics: [
          {label: {ar: 'رسوم NAT', en: 'NAT Egress'}, value: '$0 / pull', tone: 'nominal'},
          {label: {ar: 'زمن سحب الصورة', en: 'Pull Time'}, value: '48s → 3.5s', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@eks-prod:~$',
      missionTitle: {ar: 'فحص قاعدة Pull-Through Cache في ECR', en: 'Verify ECR Pull-Through Cache Rule'},
      scenarioContext: {
        ar: 'اعرض قواعد ECR Pull-Through Cache وتحقق من توجيه containerd للمرآة المحلية.',
        en: 'Inspect configured ECR pull-through cache rules and verify local image pull.',
      },
      objectives: [
        {
          id: 'obj-ecr-pt',
          instruction: {ar: 'اعرض قواعد Pull-Through Cache في AWS ECR', en: 'List ECR pull-through cache rules'},
          hintCommand: 'aws ecr describe-pull-through-cache-rules',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['aws ecr describe-pull-through-cache-rules'],
          marksObjective: 'obj-ecr-pt',
          output: `ecrRepositoryPrefix: docker-hub -> registry-1.docker.io (Status: ACTIVE, LastSync: 2m ago)`,
        },
      ],
    },
    blueprint: {
      filename: 'ecr-pull-through.tf',
      language: 'hcl',
      summary: {
        ar: 'إنشاء قاعدة ECR Pull-Through Cache تلقائية بـ Terraform لحفظ الصور العامة داخل حسابك.',
        en: 'Terraform config enabling an ECR pull-through cache for Docker Hub & GHCR.',
      },
      code: `resource "aws_ecr_pull_through_cache_rule" "docker_hub" {
  ecr_repository_prefix = "docker-hub"
  upstream_registry_url = "registry-1.docker.io"
  credential_arn        = aws_secretsmanager_secret.dockerhub.arn
}`,
      highlights: [
        {
          lineRange: '1–4',
          title: {ar: 'كاش وتحديث تلقائي للصور', en: 'Transparent Upstream Caching'},
          explanation: {
            ar: 'بمجرد سحب <account>.dkr.ecr.../docker-hub/library/nginx يجلبها ECR ويخزنها محلياً مع فحص ثغراتها تلقائياً.',
            en: 'Pulling via your ECR prefix caches layers privately and eliminates external rate limits.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-rm-1',
        question: {
          ar: 'كيف يقلل Pull-Through Cache فاتورة الـ Cloud في Kubernetes؟',
          en: 'How does an in-region Pull-Through Registry Cache cut cloud bills?',
        },
        options: [
          {ar: 'يمنع سحب نفس الجيجابايتات عشرات المرات عبر NAT Gateway المدفوع ويحولها لشبكة VPC المجانية', en: 'Eliminates repeated NAT Gateway egress charges by caching layers inside the local region/VPC'},
          {ar: 'يحذف جميع الـ Pods أثناء الليل تلقائياً', en: 'Deletes Pods overnight automatically'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'رسوم NAT Gateway تتكرر مع كل جيجابايت مسحوب من الإنترنت؛ الكاش المحلي يلغي 95% منها.',
          en: 'NAT Gateway charges per GB processed from the internet; local caching drops external transfers by ~95%.',
        },
      },
    ],
  },
  {
    id: 'git-semantic-release',
    moduleId: 'git-artifacts',
    number: '02.5',
    title: {
      ar: 'الأتمتة الكاملة للإصدارات (Conventional Commits & Release)',
      en: 'Automated Semantic Releases & Signed Artifacts',
    },
    subtitle: {
      ar: 'إلغاء العمل اليدوي في ترقيم النسخ وكتابة Changelog وتوقيع الحزم رقمياً.',
      en: 'Automate SemVer bumps, changelogs, and Sigstore/Cosign artifact verification from commit messages.',
    },
    durationMin: 11,
    level: {ar: 'تسريع وإطلاق', en: 'Release Automation'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'وقت تجهيز الإصدار اليدوي', en: 'Release Prep Engineering Time'},
      beforeLabel: {ar: 'ترقيم يدوي + Changelog يدوي أسبوعي', en: 'Manual SemVer Tagging & Notes'},
      afterLabel: {ar: 'Conventional Commits + Auto Release', en: 'Zero-Touch Automated Release'},
      beforeValue: '45 min / release',
      afterValue: '0 min (Auto 18s)',
      improvementBadge: {ar: 'إلغاء الخطأ البشري 100%', en: 'Zero Manual Steps · 18s Auto'},
      improvementPct: 95,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف تحول رسائل الـ Commit إلى نظام إصدار آلي؟',
          en: 'Turning Conventional Commits into zero-touch releases',
        },
        body: {
          ar: 'عند التزام الفريق بصيغة fix: أو feat: أو feat!: في رسائل الـ Commit، تقرأ أداة semantic-release التاريخ عند الدمج في main وتقرر آلياً هل الرقم التالي PATCH أم MINOR أم MAJOR، وتولد Changelog، وتنشر Tag وتوقع الصورة بـ Cosign في ثوانٍ.',
          en: 'Conventional Commits (fix:, feat:, BREAKING CHANGE:) act as machine-readable signals. On merge to main, automated tooling computes the exact SemVer bump, writes release notes, tags Git, and signs the container artifact.',
        },
      },
    ],
    nodes: [
      {
        id: 'commits',
        label: {ar: 'رسائل Conventional Commits', en: 'Conventional Commits'},
        sublabel: 'feat: / fix: / feat!:',
        icon: 'edit_note',
        x: 110,
        y: 180,
        role: {ar: 'تحدد نوع التغيير في الكود بدقة آلية.', en: 'Encodes semantic bump intent in commit headers.'},
        commonFailure: {ar: 'كتابة رسائل مبهمة مثل "wip" أو "update" تمنع الأتمتة.', en: 'Vague messages failing commitlint PR checks.'},
      },
      {
        id: 'semver',
        label: {ar: 'محرك حساب الإصدار', en: 'SemVer Calculator'},
        sublabel: 'v1.4.2 → v1.5.0',
        icon: 'auto_awesome',
        x: 410,
        y: 180,
        role: {ar: 'يصدر الرقم الجديد ويكتب CHANGELOG.md وينشئ GitHub Release.', en: 'Computes version bump, writes changelog, and tags commit.'},
        commonFailure: {ar: 'تضارب يدوي في أرقام الـ Tags بين المطورين.', en: 'Duplicate or skipped manual tags.'},
      },
      {
        id: 'cosign',
        label: {ar: 'التوقيع الرقمي Cosign', en: 'Cosign Image Signature'},
        sublabel: 'Keyless OIDC Sign',
        icon: 'verified',
        x: 700,
        y: 180,
        role: {ar: 'يوقع الصورة لإثبات أنها بُنيت من هذا الـ CI ولم تُعدّل.', en: 'Cryptographically signs container digest via OIDC.'},
        commonFailure: {ar: 'قبول Kubernetes لصور غير موثقة في الإنتاج.', en: 'Allowing unsigned images into prod cluster.'},
      },
    ],
    edges: [
      {id: 'e-c-sv', from: 'commits', to: 'semver', label: 'Parse feat/fix'},
      {id: 'e-sv-cs', from: 'semver', to: 'cosign', label: 'Sign v1.5.0'},
    ],
    steps: [
      {
        id: 'sr-1',
        title: {ar: '1. حساب الإصدار تلقائياً وتوقيع الحزمة', en: '1. Auto-Bump SemVer & Sign Digest'},
        narration: {
          ar: 'بسبب وجود feat(checkout): يرتفع الإصدار تلقائياً من v1.4.2 إلى v1.5.0 وتُوقّع الصورة بـ Cosign.',
          en: 'Seeing a feat: commit, automation bumps v1.4.2 → v1.5.0, publishes notes, and signs digest with Cosign.',
        },
        activeNodeIds: ['commits', 'semver', 'cosign'],
        activeEdgeIds: ['e-c-sv', 'e-sv-cs'],
        nodeStatuses: {commits: 'healthy', semver: 'active', cosign: 'healthy'},
        metrics: [
          {label: {ar: 'النسخة المولدة', en: 'Next Tag'}, value: 'v1.5.0', tone: 'nominal'},
          {label: {ar: 'التوقيع', en: 'Provenance'}, value: 'COSIGN VERIFIED', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@ci-runner:~$',
      missionTitle: {ar: 'التحقق من توقيع الصورة الرقمي', en: 'Verify Signed Container Digest with Cosign'},
      scenarioContext: {
        ar: 'تحقق من توقيع الصورة قبل السماح بنشرها في بيئة الإنتاج.',
        en: 'Verify keyless OIDC Cosign signature on release image v1.5.0.',
      },
      objectives: [
        {
          id: 'obj-cosign',
          instruction: {ar: 'تحقق من توقيع الصورة عبر cosign verify', en: 'Verify image signature with cosign'},
          hintCommand: 'cosign verify ghcr.io/acme/api:v1.5.0',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['cosign verify ghcr.io/acme/api:v1.5.0', 'cosign verify'],
          marksObjective: 'obj-cosign',
          output: `Verification for ghcr.io/acme/api:v1.5.0 --\nThe following checks were performed on each of these signatures:\n  - The cosign claims were validated\n  - Certificate subject matches GitHub Actions OIDC issuer`,
        },
      ],
    },
    blueprint: {
      filename: 'commitlint.config.js',
      language: 'javascript',
      summary: {
        ar: 'إلزام رسائل الـ Commit بالمعيار القياسي لضمان أتمتة الإصدارات.',
        en: 'Enforce Conventional Commits on every PR for deterministic SemVer automation.',
      },
      code: `module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', ['feat', 'fix', 'perf', 'refactor', 'ci', 'docs', 'chore']]
  }
};`,
      highlights: [
        {
          lineRange: '4',
          title: {ar: 'دعم نوع perf لتحسينات الأداء', en: 'Dedicated perf Type'},
          explanation: {
            ar: 'يسمح بتوثيق كل تحسينات الأداء و FinOps تلقائياً في سجل التغييرات.',
            en: 'Tracks performance optimizations directly inside automated release notes.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-sr-1',
        question: {
          ar: 'ما فائدة توقيع صور Docker بأداة مثل Cosign قبل نشرها في Kubernetes؟',
          en: 'What security guarantee does signing container images with Cosign provide?',
        },
        options: [
          {ar: 'إثبات رياضي أن الصورة صادرة من خط CI الموثوق ولم يعبث بها أحد بعد البناء', en: 'Cryptographic proof the image came from your trusted CI pipeline and was not tampered with'},
          {ar: 'ضغط الصورة لتصبح أصغر بـ 50%', en: 'Compressing image layers by 50%'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'الـ Admission Controller في Kubernetes (مثل Kyverno) يرفض أي صورة لا تحمل توقيع الـ CI الصحيح.',
          en: 'Policy engines like Kyverno verify Cosign signatures at admission time to block untrusted images.',
        },
      },
    ],
  },
];

export const MODULE_03_EXTRA: Lesson[] = [
  {
    id: 'docker-buildkit-cache',
    moduleId: 'docker-containers',
    number: '03.4',
    title: {
      ar: 'تسريع البناء بـ BuildKit Cache Mounts وتقليص الصور',
      en: 'Docker BuildKit Cache Mounts & Image Shrinking',
    },
    subtitle: {
      ar: 'كيف تُنزل زمن بناء Docker في CI من 8 دقائق إلى 28 ثانية وتقلل تكلفة التخزين 85%.',
      en: 'Cut CI Docker build times from 8m to 28s using BuildKit --mount=type=cache and slim Distroless layers.',
    },
    durationMin: 15,
    level: {ar: 'تسريع و FinOps', en: 'Speed & FinOps'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'زمن بناء الصورة وحجمها', en: 'CI Build Time & Image Size'},
      beforeLabel: {ar: 'بدون Cache Mount + صورة debian-full', en: 'Cold npm/pip/go + Full Base Image'},
      afterLabel: {ar: 'BuildKit --mount=cache + zstd + Alpine/Distroless', en: 'BuildKit Cache Mount + Distroless'},
      beforeValue: '7m 50s · 980 MB',
      afterValue: '28 sec · 42 MB',
      improvementBadge: {ar: 'أسرع 16x · أصغر 95%', en: '16x Faster · 95% Smaller'},
      improvementPct: 94,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'السر وراء --mount=type=cache في BuildKit',
          en: 'How BuildKit Cache Mounts accelerate builds even on cache-miss',
        },
        body: {
          ar: 'في Docker التقليدي، لو أضفت مكتبة واحدة إلى package.json، يفشل الكاش ويعيد npm/pip/cargo تحميل كل المكتبات من الصفر! لكن مع RUN --mount=type=cache,target=/root/.npm يحتفظ BuildKit بكاش الحزم خارج طبقات الصورة النهائية؛ فيجد المكتبات القديمة جاهزة محلياً وينزل المكتبة الجديدة فقط في ثوانٍ!',
          en: 'Standard Docker layer caching wipes your entire package cache whenever lockfiles change by one line. BuildKit --mount=type=cache persists ~/.npm, ~/.cache/pip, or /go/pkg/mod across builds without bloating the final image layers.',
        },
      },
    ],
    nodes: [
      {
        id: 'src',
        label: {ar: 'تعديل package.json', en: 'Lockfile Updated'},
        sublabel: '+1 New Package',
        icon: 'edit',
        x: 110,
        y: 180,
        role: {ar: 'يكسر كاش طبقة RUN npm ci التقليدية.', en: 'Invalidates standard RUN layer cache.'},
        commonFailure: {ar: 'إعادة تنزيل 800 مكتبة من الإنترنت في كل تعديل.', en: 'Re-downloading 800 packages from scratch.'},
      },
      {
        id: 'bk',
        label: {ar: 'ذاكرة BuildKit Cache Mount', en: 'BuildKit Cache Mount'},
        sublabel: 'target=/root/.npm',
        icon: 'bolt',
        x: 410,
        y: 180,
        role: {ar: 'تحقن مجلد الكاش مؤقتاً أثناء RUN ثم تفصله فلا يدخل في الصورة النهائية.', en: 'Mounts persistent package cache during build without adding bytes to final image.'},
        commonFailure: {ar: 'نسيان DOCKER_BUILDKIT=1 أو استخدام build قديم.', en: 'Legacy builder ignoring BuildKit syntax.'},
      },
      {
        id: 'img',
        label: {ar: 'صورة Distroless خفيفة', en: '42MB Slim Output'},
        sublabel: 'zstd + registry cache',
        icon: 'inventory_2',
        x: 700,
        y: 180,
        role: {ar: 'تُدفع للـ Registry بسرعة فائقة وتُقلع في Kubernetes خلال ثانية.', en: 'Fast registry push and sub-2s Kubernetes pull.'},
        commonFailure: {ar: 'إهمال حذف cache داخل نفس الطبقة لو لم تستخدم --mount.', en: 'Bloating image size with leftover apt/npm caches.'},
      },
    ],
    edges: [
      {id: 'e-s-bk', from: 'src', to: 'bk', label: '98% Cache Hit'},
      {id: 'e-bk-im', from: 'bk', to: 'img', label: '28s Total'},
    ],
    steps: [
      {
        id: 'bk-1',
        title: {ar: '1. حقن كاش المكتبات أثناء البناء فقط', en: '1. Mount Persistent Package Cache'},
        narration: {
          ar: 'يصل BuildKit لـ 799 مكتبة مخزنة مسبقاً محلياً أو في Registry Cache (cache-from) وينزل المكتبة الجديدة فقط.',
          en: 'BuildKit mounts /root/.npm from persistent cache, downloading only the 1 new dependency in 4 seconds.',
        },
        activeNodeIds: ['src', 'bk'],
        activeEdgeIds: ['e-s-bk'],
        nodeStatuses: {src: 'active', bk: 'healthy', img: 'idle'},
        metrics: [
          {label: {ar: 'نسبة الكاش', en: 'Pkg Cache Hit'}, value: '99.2%', tone: 'nominal'},
          {label: {ar: 'زمن التثبيت', en: 'Install Time'}, value: '4.1 sec', tone: 'nominal'},
        ],
      },
      {
        id: 'bk-2',
        title: {ar: '2. تصدير صورة 42MB بلا أي بقايا كاش', en: '2. Export Clean 42MB Production Image'},
        narration: {
          ar: 'تُفصل ذاكرة الكاش تلقائياً ولا تدخل في طبقات الصورة، فتخرج صورة الإنتاج بحجم 42MB فقط.',
          en: 'Cache mount unmounts automatically before export, keeping final image lean at 42MB.',
        },
        activeNodeIds: ['bk', 'img'],
        activeEdgeIds: ['e-bk-im'],
        nodeStatuses: {src: 'healthy', bk: 'healthy', img: 'healthy'},
        metrics: [
          {label: {ar: 'الحجم النهائي', en: 'Final Image'}, value: '42 MB', tone: 'nominal'},
          {label: {ar: 'الزمن الكلي', en: 'Total Build'}, value: '28 sec', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@ci-builder:~$',
      missionTitle: {ar: 'بناء صورة بـ BuildKit Cache وتحليل الطبقات', en: 'Build with BuildKit & Audit Layer Sizes'},
      scenarioContext: {
        ar: 'شغّل docker buildx build مع cache-from ثم اعرض حجم كل طبقة بـ docker history.',
        en: 'Run docker buildx build with registry cache and inspect layer sizes via docker history.',
      },
      objectives: [
        {
          id: 'obj-bx',
          instruction: {ar: 'ابنِ الصورة بـ buildx مع استيراد كاش الـ Registry', en: 'Build image using buildx remote cache'},
          hintCommand: 'docker buildx build --cache-from=type=registry,ref=ghcr.io/acme/api:cache -t api:opt .',
        },
        {
          id: 'obj-hist',
          instruction: {ar: 'افحص حجم كل طبقة في الصورة الناتجة', en: 'Audit image layer breakdown'},
          hintCommand: 'docker history api:opt',
        },
      ],
      virtualFiles: {
        Dockerfile: `# syntax=docker/dockerfile:1\nFROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN --mount=type=cache,target=/root/.npm npm ci`,
      },
      commands: [
        {
          match: ['docker buildx build', 'docker build'],
          marksObjective: 'obj-bx',
          output: `[+] Building 28.4s (9/9) FINISHED\n => importing cache manifest from ghcr.io/acme/api:cache\n => [builder 4/5] RUN --mount=type=cache,target=/root/.npm npm ci  3.9s\n => exporting to image (42.1 MB)`,
        },
        {
          match: ['docker history api:opt', 'docker history'],
          marksObjective: 'obj-hist',
          output: `IMAGE          CREATED BY                                      SIZE\n92a1f4c1       COPY --from=builder /app/dist ./dist            4.8MB\n41c09e12       COPY --from=builder /app/node_modules ./        29.1MB\n0b2e19a0       alpine base                                     8.2MB`,
        },
      ],
    },
    blueprint: {
      filename: 'Dockerfile.buildkit',
      language: 'dockerfile',
      summary: {
        ar: 'استخدام صيغة BuildKit الحديثة # syntax=docker/dockerfile:1 لتسريع كل لغات البرمجة.',
        en: 'BuildKit cache-mount Dockerfile pattern reducing CI build minutes drastically.',
      },
      code: `# syntax=docker/dockerfile:1
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \\
    npm ci --prefer-offline

COPY . .
RUN npm run build && npm prune --omit=dev

FROM gcr.io/distroless/nodejs22-debian12:nonroot
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
CMD ["dist/server.js"]`,
      highlights: [
        {
          lineRange: '5–6',
          title: {ar: 'Cache Mount بدون تلويث الطبقات', en: 'Zero-Bloat Cache Mount'},
          explanation: {
            ar: 'يحتفظ بملفات الكاش بين التشغيلات دون كتابتها داخل الصورة النهائية.',
            en: 'Reuses npm download cache across builds without adding MBs to the output image.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-bk-1',
        question: {
          ar: 'ما الفرق الجوهري بين كاش الطبقات العادي وبين BuildKit --mount=type=cache؟',
          en: 'How does BuildKit --mount=type=cache improve on standard Docker layer caching?',
        },
        options: [
          {ar: 'يحتفظ بكاش الحزم حتى عند تغيّر package.json، ولا يضيف حجم الكاش إلى الصورة النهائية', en: 'It keeps the package cache intact even when lockfiles change, without bloating the final image'},
          {ar: 'يعمل فقط مع لغة Python', en: 'It only supports Python images'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'الكاش المؤقت يُركّب أثناء تنفيذ RUN فقط ثم يُزال، مما يحقق سرعة فائقة وحجم صورة صغيراً معاً.',
          en: 'Cache mounts stay external to image layers while accelerating incremental dependency installs.',
        },
      },
    ],
  },
  {
    id: 'docker-cpu-ram-rightsize',
    moduleId: 'docker-containers',
    number: '03.5',
    title: {
      ar: 'ضبط موارد الحاوية: تجنب CPU CFS Throttling وتخصيص Heap',
      en: 'Container CPU/Memory Right-Sizing & CFS Throttling',
    },
    subtitle: {
      ar: 'لماذا يصبح التطبيق بطيئاً جداً رغم أن CPU الإجمالي 20%؟ افهم Cgroups CPU Quota والحل العملي.',
      en: 'Eliminate mysterious latency spikes caused by Linux CFS CPU quota throttling inside containers.',
    },
    durationMin: 13,
    level: {ar: 'تحسين الأداء', en: 'Performance Tuning'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'استجابة p99 وتجنب خنق CPU', en: 'p99 Latency & Throttled Periods'},
      beforeLabel: {ar: 'cpu limit=200m ضيق + غياب heap flag', en: 'Tight 200m CPU Limit (45% Throttled)'},
      afterLabel: {ar: 'رفع/إزالة CPU limit في K8s + ضبط Heap/GOMAXPROCS', en: 'Right-sized Requests + Heap/Thread Cap'},
      beforeValue: '620ms p99 · 45% throttled',
      afterValue: '28ms p99 · 0.2% throttled',
      improvementBadge: {ar: 'استجابة أسرع 22x', en: '22x Better Tail Latency'},
      improvementPct: 91,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لغز CPU Throttling داخل Linux Cgroups',
          en: 'Understanding Linux CFS CPU Quota Throttling',
        },
        body: {
          ar: 'عندما تحدد --cpus=0.5 (أو 500m في Kubernetes)، تمنحك النواة 50ms من المعالج كل 100ms فقط. إذا شغّل Node.js أو Go أو JVM خيوطاً على 8 أنوية متوازية، تستهلك الـ 50ms في 6ms فقط ثم تجمد النواة الحاوية كاملة لـ 94ms القادمة! الحل: ضبط GOMAXPROCS/UV_THREADPOOL/Heap بمطابقة موارد الحاوية وتجنب CPU limits الصارمة بلا مبرر.',
          en: 'A 500m CPU limit grants 50ms of CPU time per 100ms CFS period. Multi-threaded runtimes (JVM, Go, Node libuv) reading host core count (e.g., 16 cores) burn that 50ms quota in 4ms—then get frozen for 96ms! Align runtime threads/heap to container limits and prioritize CPU requests over overly tight CPU limits.',
        },
      },
    ],
    nodes: [
      {
        id: 'runtime',
        label: {ar: 'بيئة التشغيل (JVM/Node/Go)', en: 'App Runtime Threads'},
        sublabel: 'Tuned Threads & Heap',
        icon: 'settings',
        x: 120,
        y: 180,
        role: {ar: 'تضبط خيوط المعالجة والـ Heap حسب موارد الحاوية لا موارد الـ Host.', en: 'Sizes thread pools and GC heap to container cgroups, not host cores.'},
        commonFailure: {ar: 'حجز 80% من ذاكرة الـ Host فيفجر الـ Container Limit.', en: 'Allocating host-sized heap inside a small container.'},
      },
      {
        id: 'cfs',
        label: {ar: 'مجدول النواة CFS Quota', en: 'Linux CFS Scheduler'},
        sublabel: '0.2% Throttling',
        icon: 'speed',
        x: 420,
        y: 180,
        role: {ar: 'يوزع دورات الـ 100ms بسلاسة دون تجميد خيوط التطبيق.', en: 'Schedules CPU slices cleanly without long 90ms freeze gaps.'},
        commonFailure: {ar: 'تجميد الطلبات 90ms في كل فترة بسبب حدود CPU منخفضة.', en: 'Artificial 90ms latency stalls from tight CPU limits.'},
      },
      {
        id: 'slo',
        label: {ar: 'استجابة p99 فائقة', en: '28ms p99 Latency'},
        sublabel: 'Right-Sized Cost',
        icon: 'trending_up',
        x: 710,
        y: 180,
        role: {ar: 'تحقق سرعة استجابة عالية بدون زيادة حجم السيرفر.', en: 'Delivers fast predictable tail latency with optimal density.'},
        commonFailure: {ar: 'زيادة الـ Replicas بلا فائدة لأن كل Pod مخنوق بنفس المشكلة.', en: 'Scaling replicas when each pod is artificially throttled.'},
      },
    ],
    edges: [
      {id: 'e-r-cf', from: 'runtime', to: 'cfs', label: 'Balanced Quota'},
      {id: 'e-cf-sl', from: 'cfs', to: 'slo', label: '0% Stalls'},
    ],
    steps: [
      {
        id: 'cfs-1',
        title: {ar: '1. مطابقة خيوط التطبيق وحدود الذاكرة مع Cgroups', en: '1. Align Runtime Heap & Threads to Cgroups'},
        narration: {
          ar: 'بتفعيل --max-old-space-size (أو MaxRAMPercentage=75 في Java) ومطابقة عدد الـ Workers مع cgroup، يتوقف الخنق وينخفض p99 من 620ms إلى 28ms.',
          en: 'Aligning worker threads and setting GC heap to 75% of memory limit eliminates throttling and drops p99 latency from 620ms to 28ms.',
        },
        activeNodeIds: ['runtime', 'cfs', 'slo'],
        activeEdgeIds: ['e-r-cf', 'e-cf-sl'],
        nodeStatuses: {runtime: 'healthy', cfs: 'healthy', slo: 'healthy'},
        metrics: [
          {label: {ar: 'نسبة الخنق', en: 'CPU Throttled'}, value: '45% → 0.2%', tone: 'nominal'},
          {label: {ar: 'استجابة p99', en: 'p99 Latency'}, value: '28 ms', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@node-04:~$',
      missionTitle: {ar: 'اكتشاف خنق CPU داخل Cgroups v2', en: 'Diagnose Cgroup v2 CPU Throttling'},
      scenarioContext: {
        ar: 'اقرأ إحصائيات cpu.stat للحاوية للتحقق من عدد مرات خنق الـ CPU (nr_throttled).',
        en: 'Inspect /sys/fs/cgroup/cpu.stat inside the container to check nr_throttled counts.',
      },
      objectives: [
        {
          id: 'obj-cpustat',
          instruction: {ar: 'اقرأ ملف cpu.stat لكشف الخنق', en: 'Inspect cgroup cpu.stat metrics'},
          hintCommand: 'cat /sys/fs/cgroup/cpu.stat',
        },
      ],
      virtualFiles: {
        '/sys/fs/cgroup/cpu.stat': `usage_usec 14820192\nnr_periods 4820\nnr_throttled 12\nthrottled_usec 92100`,
      },
      commands: [],
    },
    blueprint: {
      filename: 'rightsized-container.yaml',
      language: 'yaml',
      summary: {
        ar: 'نمط Kubernetes الشهير لضمان CPU Requests ومنع CPU Throttling مع حماية الذاكرة.',
        en: 'Right-sized Pod resources guaranteeing CPU floor without strict CFS throttling.',
      },
      code: `resources:
  requests:
    cpu: "500m"
    memory: "512Mi"
  limits:
    memory: "512Mi"
env:
  - name: NODE_OPTIONS
    value: "--max-old-space-size=384"
  - name: GOMAXPROCS
    value: "2"`,
      highlights: [
        {
          lineRange: '1–6',
          title: {ar: 'تحديد requests للـ CPU بدون limit صارم', en: 'Guaranteed Memory + Uncapped Burst CPU'},
          explanation: {
            ar: 'تثبيت requests=limits للذاكرة يمنع OOM المفاجئ، وترك CPU بلا limit قاسٍ يسمح بالاستفادة من فائض العقدة عند الذروة.',
            en: 'Equal memory requests/limits guarantees RAM while omitting strict CPU limits eliminates CFS stalls.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-cfs-1',
        question: {
          ar: 'لماذا يضبط كثير من مهندسي SRE قيمة resources.requests.cpu فقط ويحذفون limits.cpu (مع إبقاء limits.memory)؟',
          en: 'Why do many SRE teams set CPU requests without CPU limits while keeping memory limits?',
        },
        options: [
          {ar: 'لتجنب تجميد التطبيق بـ CFS Throttling عندما يكون هناك CPU شاغر على الـ Node نفسه', en: 'To avoid artificial CFS quota throttling when idle CPU cycles exist on the host node'},
          {ar: 'لأن Kubernetes لا يدعم CPU limits', en: 'Because Kubernetes does not support CPU limits'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'requests يضمن للـ Pod حصته عند الزحام، وعدم وجود limit يسمح له باستغلال قدرة السيرفر الخاملة مؤقتاً بدل التجميد.',
          en: 'CPU requests guarantee fair share under contention, while omitting CPU limits lets pods burst into idle cycles smoothly.',
        },
      },
    ],
  },
];

export const MODULE_04_EXTRA: Lesson[] = [
  {
    id: 'cicd-speed-parallel',
    moduleId: 'cicd-pipelines',
    number: '04.3',
    title: {
      ar: 'تسريع CI/CD: التوازي DAG و Matrix Builds والكاش البعيد',
      en: 'CI Speed Optimization: DAG Parallelism & Remote Caching',
    },
    subtitle: {
      ar: 'اختصار وقت انتظار المطور للـ PR من 18 دقيقة إلى أقل من 3 دقائق بهيكلة DAG ذكية.',
      en: 'Cut PR feedback loops from 18 minutes to under 3 minutes via parallel DAG jobs and remote build caches.',
    },
    durationMin: 14,
    level: {ar: 'تسريع CI', en: 'Pipeline Speed'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'زمن Pipeline لكل Pull Request', en: 'End-to-End PR Pipeline Duration'},
      beforeLabel: {ar: 'مراحل متسلسلة خطية بدون كاش', en: 'Sequential Jobs + Cold Cache'},
      afterLabel: {ar: 'DAG متوازي + Test Sharding + Cache', en: 'Parallel DAG + 4x Test Shards + Cache'},
      beforeValue: '18m 20s',
      afterValue: '2m 45s',
      improvementBadge: {ar: 'تسريع 6.7x (توفير 15.5 د/PR)', en: '6.7x Faster PR Feedback'},
      improvementPct: 85,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'الانتقال من خط تسلسلي بطيء إلى رسم بياني DAG متوازٍ',
          en: 'Breaking sequential bottlenecks with DAG parallelism & test sharding',
        },
        body: {
          ar: 'لو شغلت Lint (1د) ثم Unit Test (4د) ثم Integration (8د) ثم Docker Build (5د) بالتسلسل ستنتظر 18 دقيقة! لكن Lint و Unit Test و Build و SAST لا يعتمدون على بعضهم ويمكن تشغيلهم في نفس اللحظة بالتوازي، وتقسيم اختبارات E2E إلى 4 Shards متوازية.',
          en: 'Running lint, unit tests, SAST, and image build sequentially wastes minutes waiting. Execute independent jobs concurrently in a DAG, and split slow E2E suites across 4 parallel matrix shards.',
        },
      },
    ],
    nodes: [
      {
        id: 'lint',
        label: {ar: 'Lint + SAST (متوازي)', en: 'Lint & SAST'},
        sublabel: '40 sec',
        icon: 'rule',
        x: 340,
        y: 80,
        role: {ar: 'يعمل فوراً عند فتح PR.', en: 'Runs immediately in parallel.'},
        commonFailure: {ar: 'انتظار انتهاء الاختبارات الطويلة بلا سبب.', en: 'Artificially blocked behind build.'},
      },
      {
        id: 'shards',
        label: {ar: 'تقسيم الاختبارات 4x Shards', en: '4x Parallel Test Shards'},
        sublabel: '8m → 2m 10s',
        icon: 'grid_view',
        x: 340,
        y: 185,
        role: {ar: 'يقسم 400 اختبار بالتساوي على 4 عمال في نفس اللحظة.', en: 'Splits test suite across 4 concurrent runners.'},
        commonFailure: {ar: 'اختبار بطيء واحد يؤخر كل الباقين (Straggler).', en: 'Unbalanced shards leaving one slow runner.'},
      },
      {
        id: 'build',
        label: {ar: 'بناء Docker بكاش S3/GHA', en: 'Cached Build'},
        sublabel: '1m 50s',
        icon: 'build',
        x: 340,
        y: 285,
        role: {ar: 'يبني الصورة بالتوازي مع الاختبارات.', en: 'Builds OCI artifact concurrently.'},
        commonFailure: {ar: 'بناء الصورة بعد انتهاء كل الاختبارات.', en: 'Waiting 10m before even starting build.'},
      },
      {
        id: 'pr',
        label: {ar: 'بوابة PR Trigger', en: 'PR Opened'},
        sublabel: 'Parallel Fan-Out',
        icon: 'fork_right',
        x: 100,
        y: 185,
        role: {ar: 'يطلق المهام الثلاث في نفس الثانية.', en: 'Fans out all independent checks at t=0.'},
        commonFailure: {ar: 'تشغيل نسخ قديمة لنفس الـ PR دون إلغاء.', en: 'Running stale pushes without concurrency cancel.'},
      },
      {
        id: 'merge',
        label: {ar: 'جاهز للدمج في 2m45s', en: 'Ready to Merge'},
        sublabel: 'All Gates Green',
        icon: 'verified',
        x: 690,
        y: 185,
        role: {ar: 'يجمع النتائج وتكتمل البوابة بسرعة قياسية.', en: 'Joins fan-in gate in under 3 minutes.'},
        commonFailure: {ar: 'تكلفة زائدة لو لم تفعل cancel-in-progress.', en: 'Wasted runners on superseded commits.'},
      },
    ],
    edges: [
      {id: 'e-p-l', from: 'pr', to: 'lint', label: 't=0'},
      {id: 'e-p-s', from: 'pr', to: 'shards', label: 't=0'},
      {id: 'e-p-b', from: 'pr', to: 'build', label: 't=0'},
      {id: 'e-l-m', from: 'lint', to: 'merge', label: '40s'},
      {id: 'e-s-m', from: 'shards', to: 'merge', label: '2m10s'},
      {id: 'e-b-m', from: 'build', to: 'merge', label: '1m50s'},
    ],
    steps: [
      {
        id: 'par-1',
        title: {ar: '1. إطلاق كل المسارات المستقلة بالتوازي', en: '1. Fan-Out Parallel DAG & Sharded Tests'},
        narration: {
          ar: 'بدلاً من جمع الأوقات (1+8+5)، يصبح الزمن الإجمالي مساوياً لأطول فرع فقط (2m 45s) مع كاش Turborepo/Nx/GHA.',
          en: 'Instead of summing stage times sequentially, wall-clock duration equals only the longest parallel branch (2m 45s).',
        },
        activeNodeIds: ['pr', 'lint', 'shards', 'build', 'merge'],
        activeEdgeIds: ['e-p-l', 'e-p-s', 'e-p-b', 'e-l-m', 'e-s-m', 'e-b-m'],
        nodeStatuses: {pr: 'healthy', lint: 'healthy', shards: 'active', build: 'healthy', merge: 'healthy'},
        metrics: [
          {label: {ar: 'زمن PR الإجمالي', en: 'Wall Clock Time'}, value: '18m 20s → 2m 45s', tone: 'nominal'},
          {label: {ar: 'توفير الوقت', en: 'Speedup'}, value: '6.7x Faster', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@ci-runner:~/app$',
      missionTitle: {ar: 'تشغيل اختبارات مقسمة إلى Shards بالتوازي', en: 'Execute Sharded Test Matrix'},
      scenarioContext: {
        ar: 'شغّل جزء 1 من 4 من الاختبارات لقياس تقليص وقت التنفيذ.',
        en: 'Run shard 1/4 of the test suite to observe per-runner speed improvement.',
      },
      objectives: [
        {
          id: 'obj-shard',
          instruction: {ar: 'شغّل الـ Shard الأول من الاختبارات', en: 'Run shard 1 of 4 test execution'},
          hintCommand: 'npx vitest run --shard=1/4',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['npx vitest run --shard=1/4', 'vitest run --shard'],
          marksObjective: 'obj-shard',
          output: `Running shard 1 of 4 (100 / 400 specs)\n ✓ 100 passed in 2m 08s (down from 8m 15s unsharded)`,
        },
      ],
    },
    blueprint: {
      filename: '.github/workflows/fast-pr.yml',
      language: 'yaml',
      summary: {
        ar: 'إلغاء التشغيلات القديمة تلقائياً وتقسيم الاختبارات بـ Matrix Sharding.',
        en: 'Concurrency cancellation + parallel test sharding workflow.',
      },
      code: `concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run lint

  e2e-tests:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: true
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v4
      - run: npx playwright test --shard=\${{ matrix.shard }}/4`,
      highlights: [
        {
          lineRange: '1–3',
          title: {ar: 'cancel-in-progress لتوفير التكلفة', en: 'Cancel Superseded Runs'},
          explanation: {
            ar: 'عند دفع Commit جديد في نفس الـ PR تُلغى المهام القديمة فوراً بدل إهدار أموال الـ Runners.',
            en: 'Immediately stops obsolete CI runs when a developer pushes a quick fix.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-par-1',
        question: {
          ar: 'ما فائدة تفعيل cancel-in-progress: true في GitHub Actions لـ Pull Requests؟',
          en: 'Why enable concurrency cancel-in-progress: true on Pull Request workflows?',
        },
        options: [
          {ar: 'توقف التشغيلات القديمة فور دفع Commit جديد فتوفر دقائق الـ CI وتزيل الازدحام', en: 'Stops obsolete runs immediately on new commits, saving runner minutes and queue time'},
          {ar: 'تحذف فرع المطور تلقائياً', en: 'Deletes the developer feature branch'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'تمنع تراكم 4 أو 5 تشغيلات متزامنة لـ PR واحد عند إجراء تعديلات متلاحقة.',
          en: 'Avoids burning compute on outdated commits whenever an engineer pushes follow-up fixes.',
        },
      },
    ],
  },
  {
    id: 'cicd-runner-finops',
    moduleId: 'cicd-pipelines',
    number: '04.4',
    title: {
      ar: 'توفير تكلفة CI Runners: Spot Ephemeral Autoscaling',
      en: 'CI Runner FinOps: Ephemeral Spot Autoscaling',
    },
    subtitle: {
      ar: 'تقليص فاتورة دقائق الـ CI بنسبة 70% باستخدام Self-Hosted ARC Runners على عقد Spot.',
      en: 'Cut monthly CI runner bills by 70% using Kubernetes ARC ephemeral runners on cloud Spot instances.',
    },
    durationMin: 12,
    level: {ar: 'FinOps CI', en: 'CI FinOps'},
    optimizationImpact: {
      category: 'finops',
      metricTitle: {ar: 'فاتورة CI الشهرية لـ 40 مطوراً', en: 'Monthly CI Spend (40 Engineers)'},
      beforeLabel: {ar: 'GitHub Hosted Large Runners ($0.016/min)', en: 'Hosted SaaS Large Runners'},
      afterLabel: {ar: 'K8s ARC Ephemeral على AWS Spot (ARM64)', en: 'K8s ARC Ephemeral Spot (ARM64)'},
      beforeValue: '$1,850 / mo',
      afterValue: '$490 / mo',
      improvementBadge: {ar: 'توفير 73% شهرياً', en: '73% CI Bill Reduction'},
      improvementPct: 73,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا نهدر المال على الـ Runners الجاهزة أو الدائمة؟',
          en: 'Hosted Runners vs Static VMs vs Ephemeral Spot Pods',
        },
        body: {
          ar: 'الـ Runners السحابية (GitHub Hosted) مريحة للفرق الصغيرة، لكن عند كبر الفريق تصبح غالية جداً وتعمل خارج شبكة VPC الخاصة بك. وفي المقابل، ترك سيرفرات Jenkins/Runner دائمة يضيع 70% من المال وقت الليل وعطلات نهاية الأسبوع. الحل الذهبي: Actions Runner Controller (ARC) ينشئ Pod على Spot/Graviton عند الطلب فقط ويحذفه فور انتهاء الوظيفة.',
          en: 'Hosted SaaS runners get pricey at scale, while static always-on CI VMs sit idle 70% of the week. Kubernetes ARC (Actions Runner Controller) spins up a fresh Pod on cheap ARM64/Spot nodes per job and terminates it immediately on completion—zero idle waste and clean security isolation.',
        },
      },
    ],
    nodes: [
      {
        id: 'gh',
        label: {ar: 'طلب Job من GitHub', en: 'Queued CI Job'},
        sublabel: 'scale-set webhook',
        icon: 'queue',
        x: 110,
        y: 180,
        role: {ar: 'يطلب Runner بمواصفات 4 vCPU.', en: 'Requests ephemeral 4-vCPU runner.'},
        commonFailure: {ar: 'بقاء الوظائف في حالة Queued عند نقص السعة.', en: 'Queue wait if maxRunners is too small.'},
      },
      {
        id: 'arc',
        label: {ar: 'وحدة ARC + Spot Node', en: 'ARC + Spot ARM64 Node'},
        sublabel: '70% Cheaper Compute',
        icon: 'memory',
        x: 420,
        y: 180,
        role: {ar: 'تنفذ الوظيفة على معالج Graviton Spot بسعر ثلث العادي وتُحذف بعدها.', en: 'Runs job on cheap Spot ARM64 capacity and self-destructs.'},
        commonFailure: {ar: 'عدم استخدام حاويات معزولة فيسبب تلوث الكاش بين المهام.', en: 'Reusing dirty runner VMs leaks secrets across jobs.'},
      },
      {
        id: 'zero',
        label: {ar: 'تصفير التكلفة ليلاً', en: 'Scale-to-Zero Idle'},
        sublabel: '0 Pods · $0/hr',
        icon: 'savings',
        x: 710,
        y: 180,
        role: {ar: 'ينخفض عدد الـ Runners إلى 0 عند عدم وجود مهام.', en: 'Scales runner pods down to 0 when queue empties.'},
        commonFailure: {ar: 'إبقاء minRunners=10 شغالة طول الليل بلا عمل.', en: 'Keeping minRunners=10 warm 24/7.'},
      },
    ],
    edges: [
      {id: 'e-g-a', from: 'gh', to: 'arc', label: 'Spawn Ephemeral Pod'},
      {id: 'e-a-z', from: 'arc', to: 'zero', label: 'Terminate on Done'},
    ],
    steps: [
      {
        id: 'arc-1',
        title: {ar: '1. إنشاء Runner مؤقت على Spot ثم Scale-to-Zero', en: '1. Spin Ephemeral Spot Pod & Reclaim'},
        narration: {
          ar: 'فور انتهاء الوظيفة يُمسح الـ Pod فوراً لتعود التكلفة إلى $0 خارج ساعات العمل، مما يوفر 73% شهرياً.',
          en: 'Job finishes, pod deletes instantly, and Spot nodes scale to zero overnight—slashing monthly CI spend 73%.',
        },
        activeNodeIds: ['gh', 'arc', 'zero'],
        activeEdgeIds: ['e-g-a', 'e-a-z'],
        nodeStatuses: {gh: 'healthy', arc: 'active', zero: 'healthy'},
        metrics: [
          {label: {ar: 'التكلفة الشهرية', en: 'Monthly CI Cost'}, value: '$1,850 → $490', tone: 'nominal'},
          {label: {ar: 'أوقات الخمول', en: 'Idle Pods'}, value: '0', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@eks-ci:~$',
      missionTitle: {ar: 'فحص ARC Runner Scale Set في Kubernetes', en: 'Inspect ARC Ephemeral Runner Scale Set'},
      scenarioContext: {
        ar: 'تحقق من الـ Scale Set ومعدل العمل على عقد Spot.',
        en: 'Check AutoscalingRunnerSet status and active ephemeral runner pods.',
      },
      objectives: [
        {
          id: 'obj-arc',
          instruction: {ar: 'اعرض حالة AutoscalingRunnerSet عبر kubectl', en: 'Inspect AutoscalingRunnerSet status'},
          hintCommand: 'kubectl get autoscalingrunnersets -n arc-runners',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['kubectl get autoscalingrunnersets -n arc-runners', 'kubectl get autoscalingrunnersets'],
          marksObjective: 'obj-arc',
          output: `NAME             MIN   MAX   CURRENT   DESIRED   AGE\nspot-arm64-set   0     30    4         4         45d`,
        },
      ],
    },
    blueprint: {
      filename: 'arc-values.yaml',
      language: 'yaml',
      summary: {
        ar: 'إعداد Helm لـ GitHub Actions Runner Controller على عقد Spot مع Scale-to-Zero.',
        en: 'ARC Helm values running ephemeral builds on cost-optimized Spot nodes.',
      },
      code: `minRunners: 0
maxRunners: 30
template:
  spec:
    nodeSelector:
      karpenter.sh/capacity-type: spot
      kubernetes.io/arch: arm64
    containers:
      - name: runner
        image: ghcr.io/actions/actions-runner:latest
        resources:
          requests:
            cpu: "2"
            memory: "4Gi"`,
      highlights: [
        {
          lineRange: '1 & 5–7',
          title: {ar: 'minRunners: 0 + Spot ARM64', en: 'Scale-to-Zero + Spot ARM64'},
          explanation: {
            ar: 'يجمع بين إلغاء تكلفة الخمول تماماً واستخدام أرخص وأسرع معالجات سحابية (Graviton Spot).',
            en: 'Combines zero idle spend with 60–70% Spot compute discounts.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-arc-1',
        question: {
          ar: 'ما الميزة الأمنية الإضافية لتشغيل CI Runners كـ Ephemeral Pods (تُحذف بعد كل Job) مقارنة بسيرفرات CI الدائمة؟',
          en: 'Besides FinOps cost savings, what security benefit do ephemeral CI runner pods provide over persistent runner VMs?',
        },
        options: [
          {ar: 'منع بقاء أي ملفات سرية أو تلوث بيئة من وظيفة سابقة للوظيفة التالية', en: 'Clean isolation per job—zero leftover secrets or workspace tampering between builds'},
          {ar: 'عدم الحاجة إلى Dockerfile نهائياً', en: 'Eliminating Dockerfiles altogether'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'كل وظيفة تبدأ بنظام ملفات نظيف تماماً وتدمر مساحتها بمجرد الانتهاء.',
          en: 'Every job boots a brand-new sandbox and destroys local disk state immediately upon exit.',
        },
      },
    ],
  },
  {
    id: 'cicd-db-migrations',
    moduleId: 'cicd-pipelines',
    number: '04.5',
    title: {
      ar: 'أتمتة Database Migrations بدون قفل الجداول (Expand-Contract)',
      en: 'Zero-Downtime DB Migration Pipelines (Expand-Contract)',
    },
    subtitle: {
      ar: 'كيف تمرر تعديلات قواعد البيانات في الـ CI/CD دون إيقاف التطبيق أو كسر Rollback.',
      en: 'Run safe non-blocking database migrations inside CI/CD using pre-deploy Jobs and Expand-Contract.',
    },
    durationMin: 13,
    level: {ar: 'متقدم للإنتاج', en: 'Production Safe'},
    optimizationImpact: {
      category: 'reliability',
      metricTitle: {ar: 'وقت توقف الجداول أثناء النشر', en: 'Table Lock Downtime During Deploy'},
      beforeLabel: {ar: 'تغيير عمود مقفل أثناء تشغيل التطبيق', en: 'Blocking ALTER TABLE + Direct Drop'},
      afterLabel: {ar: 'Expand-Contract + lock_timeout=2s', en: 'Expand-Contract + Lock Timeout Guard'},
      beforeValue: '4m Table Lock Outage',
      afterValue: '0ms Downtime',
      improvementBadge: {ar: 'توافر 100% + Rollback آمن', en: 'Zero Lock Downtime'},
      improvementPct: 100,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا تشغل Migration كـ Pre-Deploy Job وليس داخل كل Pod؟',
          en: 'Why migrations run as a single Pre-Deploy Job, never inside app Pods',
        },
        body: {
          ar: 'لو شغلت Migration عند إقلاع كل Pod، ستتسابق 10 Pods على تعديل نفس الجدول! نضعها في Kubernetes Job أو ArgoCD PreSync Hook قبل التحديث، مع ضبط lock_timeout = 2s في Postgres حتى لا يوقف استعلام طويل كل الطلبات، ونستخدم Expand & Contract للإبقاء على التوافق الخلفي.',
          en: 'Running migrations on container startup causes 10 pods to race on schema locks. Run migrations once via a pre-deploy Job with strict lock_timeout guards, and apply Expand-Contract so old and new pods coexist seamlessly.',
        },
      },
    ],
    nodes: [
      {
        id: 'presync',
        label: {ar: 'مهمة Migration واحدة', en: 'PreSync Migration Job'},
        sublabel: 'lock_timeout=2s',
        icon: 'database',
        x: 120,
        y: 180,
        role: {ar: 'تنفذ Expand الآمن قبل إطلاق الـ Pods الجديدة.', en: 'Applies additive backward-compatible SQL once.'},
        commonFailure: {ar: 'حذف عمود ما زالت النسخة القديمة تقرأه.', en: 'Dropping a column still queried by v1 pods.'},
      },
      {
        id: 'rollout',
        label: {ar: 'تحديث الـ Pods تدريجياً', en: 'Rolling v1 → v2 Swap'},
        sublabel: 'Both versions safe',
        icon: 'sync',
        x: 420,
        y: 180,
        role: {ar: 'تقرأ v1 و v2 نفس الجدول بسلام تام طوال فترة الانتقال.', en: 'Both v1 and v2 operate safely against the expanded schema.'},
        commonFailure: {ar: 'توقف النسخة القديمة قبل اكتمال الإطلاق.', en: 'Breaking v1 during partial rollout.'},
      },
      {
        id: 'contract',
        label: {ar: 'تنظيف لاحق Contract', en: 'Deferred Contract Cleanup'},
        sublabel: 'Next Release PR',
        icon: 'cleaning_services',
        x: 710,
        y: 180,
        role: {ar: 'يحذف العمود القديم في إصدار لاحق بعد الاطمئنان.', en: 'Drops legacy column in a separate follow-up release.'},
        commonFailure: {ar: 'الدمج مع التغيير الأول فيفقد الفريق خط الرجعة.', en: 'Bundling drop with expand loses rollback safety.'},
      },
    ],
    edges: [
      {id: 'e-p-r', from: 'presync', to: 'rollout', label: 'Additive SQL OK'},
      {id: 'e-r-c', from: 'rollout', to: 'contract', label: 'After Rollback Window'},
    ],
    steps: [
      {
        id: 'dbm-1',
        title: {ar: '1. خطوة Expand وإطلاق الكود بالتعايش المشترك', en: '1. Expand Schema Before Rolling Out v2'},
        narration: {
          ar: 'يُضاف العمود الجديد أو الفهرس بـ CONCURRENTLY بدون قفل الجدول، ثم يُنشر v2 بأمان مع بقاء Rollback متاحاً.',
          en: 'Additive column and CONCURRENTLY index apply in 0ms downtime; v2 deploys alongside v1 seamlessly.',
        },
        activeNodeIds: ['presync', 'rollout'],
        activeEdgeIds: ['e-p-r'],
        nodeStatuses: {presync: 'healthy', rollout: 'active', contract: 'idle'},
        metrics: [
          {label: {ar: 'قفل الجداول', en: 'Table Lock'}, value: '0 ms', tone: 'nominal'},
          {label: {ar: 'إمكانية التراجع', en: 'Safe Rollback'}, value: '100% READY', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@eks-prod:~$',
      missionTitle: {ar: 'متابعة Job الـ Migration قبل النشر', en: 'Monitor Pre-Deploy Migration Job'},
      scenarioContext: {
        ar: 'تأكد من نجاح مهمة قاعدة البيانات في Kubernetes قبل بدء ترقية التطبيق.',
        en: 'Verify Kubernetes migration Job completion before rolling out deployment.',
      },
      objectives: [
        {
          id: 'obj-job',
          instruction: {ar: 'تحقق من نجاح مهمة db-migrate-v42', en: 'Check status of migration job'},
          hintCommand: 'kubectl wait --for=condition=complete job/db-migrate-v42 --timeout=60s',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['kubectl wait --for=condition=complete job/db-migrate-v42', 'kubectl wait'],
          marksObjective: 'obj-job',
          output: `job.batch/db-migrate-v42 condition met (0 table locks, duration 3.2s)`,
        },
      ],
    },
    blueprint: {
      filename: 'migrations/042_add_idx.sql',
      language: 'sql',
      summary: {
        ar: 'إنشاء فهرس في Postgres دون إيقاف القراءة والكتابة مع مهلة قفل وقائية.',
        en: 'Non-blocking PostgreSQL index creation protected by lock_timeout.',
      },
      code: `SET lock_timeout = '2s';
SET statement_timeout = '30s';

-- CONCURRENTLY builds index without blocking live reads/writes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_customer_created
  ON orders (customer_id, created_at DESC);`,
      highlights: [
        {
          lineRange: '1–5',
          title: {ar: 'حماية Production بـ lock_timeout و CONCURRENTLY', en: 'Non-Blocking Lock Guard'},
          explanation: {
            ar: 'CREATE INDEX العادي يقفل كتابة الجدول بالكامل؛ CONCURRENTLY يبنيه في الخلفية بأمان.',
            en: 'CONCURRENTLY allows live writes during index creation; lock_timeout aborts if blocked.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-dbm-1',
        question: {
          ar: 'ما فائدة كتابة SET lock_timeout = "2s" أعلى ملف SQL Migration في بيئة الإنتاج؟',
          en: 'Why set lock_timeout = "2s" at the top of a production SQL migration script?',
        },
        options: [
          {ar: 'إذا تعذّر الحصول على القفل خلال ثانيتين يفشل الـ Migration بدلاً من تجميد طابور استعلامات المستخدمين بالكامل', en: 'Fails the migration fast instead of queuing and blocking all live user queries behind it'},
          {ar: 'لتسريع كتابة البيانات إلى السحابة', en: 'To double disk write throughput'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'في Postgres، انتظار DDL lock يعطّل كل الاستعلامات اللاحقة؛ lock_timeout يحمي الموقع من التوقف التام.',
          en: 'A waiting DDL lock blocks subsequent SELECT/INSERT queries; lock_timeout fails fast and protects uptime.',
        },
      },
    ],
  },
];

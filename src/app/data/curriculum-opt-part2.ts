import {Lesson} from '../models/devops.model';

export const MODULE_05_EXTRA: Lesson[] = [
  {
    id: 'k8s-finops-karpenter',
    moduleId: 'kubernetes-gitops',
    number: '05.4',
    title: {
      ar: 'توفير فاتورة Kubernetes بـ Karpenter و Spot Bin-Packing',
      en: 'Kubernetes FinOps: Karpenter Spot & Bin-Packing',
    },
    subtitle: {
      ar: 'تخفيض فاتورة الـ Cluster بنسبة 62% عبر دمج العقد الفارغة (Consolidation) واستخدام عقد Spot بذكاء.',
      en: 'Slash EKS/GKE bills 62% via Karpenter just-in-time node sizing, Spot fallback, and active consolidation.',
    },
    durationMin: 15,
    level: {ar: 'FinOps سحابي', en: 'Cluster FinOps'},
    optimizationImpact: {
      category: 'finops',
      metricTitle: {ar: 'تكلفة عقد الـ Cluster الشهرية', en: 'Monthly Kubernetes Node Compute Cost'},
      beforeLabel: {ar: 'عقد On-Demand ثابتة مستغلة بنسبة 34%', en: 'Static On-Demand ASGs (34% Utilized)'},
      afterLabel: {ar: 'Karpenter Consolidation + Spot Mix (82% Util)', en: 'Karpenter Spot + Consolidation (82% Util)'},
      beforeValue: '$4,200 / mo',
      afterValue: '$1,590 / mo',
      improvementBadge: {ar: 'توفير 62% ($2,610/شهر)', en: '62% Savings ($2,610/mo)'},
      improvementPct: 62,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف يخفض Karpenter الفاتورة تلقائياً؟',
          en: 'How Karpenter Beats Static Cluster Autoscaler',
        },
        body: {
          ar: 'الـ Cluster Autoscaler التقليدي يضيع المال لأنه مقيد بـ Node Groups ذات حجم واحد، ويبقي عقداً شبه فارغة شغالة. Karpenter يختار العقدة المثالية بالضبط لكل مجموعة Pods Pending خلال 45 ثانية، يفضّل Spot الأرخص بـ 70% مع Fallback تلقائي، وينفذ Consolidation لدمج الـ Pods وإغلاق العقد الزائدة فوراً.',
          en: 'Traditional Cluster Autoscaler binds you to rigid Node Groups, stranding unutilized RAM/CPU. Karpenter inspects Pending Pods and provisions right-sized Spot/On-Demand instances in ~45s, then continuously consolidates underutilized nodes onto fewer cheaper boxes.',
        },
      },
    ],
    nodes: [
      {
        id: 'pending',
        label: {ar: 'طلبات Pods جديدة', en: 'Pending Pods'},
        sublabel: '6 CPU · 12Gi RAM',
        icon: 'view_in_ar',
        x: 110,
        y: 180,
        role: {ar: 'تنتظر جدولة دقيقة بناءً على requests.', en: 'Waiting for exact CPU/RAM match.'},
        commonFailure: {ar: 'طلبات requests مبالغ فيها (Over-requested) تضيع 60% من المال.', en: 'Inflated requests wasting paid node capacity.'},
      },
      {
        id: 'karpenter',
        label: {ar: 'محرك Karpenter', en: 'Karpenter Provisioner'},
        sublabel: 'Spot + Right-Size + Consolidate',
        icon: 'auto_awesome',
        x: 410,
        y: 180,
        role: {ar: 'يختار أرخص عائلة Spot/ARM64 تناسب الحجم ويدمج العقد الخاملة.', en: 'Picks cheapest Spot instance shape and consolidates fragmented nodes.'},
        commonFailure: {ar: 'غياب Disruption Budget فيُعطل التطبيق عند دمج العقد.', en: 'Missing PodDisruptionBudget causing downtime during consolidation.'},
      },
      {
        id: 'fleet',
        label: {ar: 'أسطول مضغوط 82%', en: 'Packed Fleet (82% Util)'},
        sublabel: '$1,590/mo (-62%)',
        icon: 'savings',
        x: 700,
        y: 180,
        role: {ar: 'أقصى استغلال فعلي للموارد المدفوعة.', en: 'High bin-packing density with automatic Spot replacement.'},
        commonFailure: {ar: 'ترك Node Group ثابت 24/7 في بيئات Dev/Staging.', en: 'Leaving staging clusters running overnight.'},
      },
    ],
    edges: [
      {id: 'e-p-k', from: 'pending', to: 'karpenter', label: 'Exact Bin-Pack'},
      {id: 'e-k-f', from: 'karpenter', to: 'fleet', label: 'Spot 45s Boot'},
    ],
    steps: [
      {
        id: 'kp-1',
        title: {ar: '1. اختيار العقدة المثالية ودمج العقد الفارغة', en: '1. Provision Spot Fit & Consolidate Idle Nodes'},
        narration: {
          ar: 'يستبدل Karpenter 3 عقد نصف فارغة بـ Spot Node واحدة مضغوطة، فترتفع الكفاءة من 34% إلى 82% وتهبط الفاتورة 62%.',
          en: 'Karpenter replaces 3 fragmented On-Demand nodes with 1 packed Spot instance, lifting utilization from 34% to 82%.',
        },
        activeNodeIds: ['pending', 'karpenter', 'fleet'],
        activeEdgeIds: ['e-p-k', 'e-k-f'],
        nodeStatuses: {pending: 'healthy', karpenter: 'active', fleet: 'healthy'},
        metrics: [
          {label: {ar: 'استغلال العقد', en: 'Cluster Utilization'}, value: '34% → 82%', tone: 'nominal'},
          {label: {ar: 'الفاتورة الشهرية', en: 'Monthly Spend'}, value: '$4,200 → $1,590', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@eks-prod:~$',
      missionTitle: {ar: 'فحص NodePools وكشف الهدر بـ kubecost/top', en: 'Audit Cluster Node Utilization & Karpenter'},
      scenarioContext: {
        ar: 'اعرض استهلاك العقد الحالي وتحقق من سياسة Consolidation في Karpenter NodePool.',
        en: 'Inspect node utilization with kubectl top nodes and check Karpenter NodePool status.',
      },
      objectives: [
        {
          id: 'obj-top-n',
          instruction: {ar: 'اعرض استهلاك CPU و RAM للعقد', en: 'Check node utilization via kubectl top nodes'},
          hintCommand: 'kubectl top nodes',
        },
        {
          id: 'obj-npool',
          instruction: {ar: 'اعرض إعدادات Karpenter NodePool', en: 'Inspect Karpenter NodePools'},
          hintCommand: 'kubectl get nodepools',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['kubectl top nodes'],
          marksObjective: 'obj-top-n',
          output: `NAME                CPU(cores)   CPU%   MEMORY(bytes)   MEMORY%\nip-10-0-1-44.ec2    3280m        82%    12400Mi         78%`,
        },
        {
          match: ['kubectl get nodepools', 'kubectl get nodepool'],
          marksObjective: 'obj-npool',
          output: `NAME            NODECLASS   NODES   READY   AGE\nspot-general    default     4       True    60d`,
        },
      ],
    },
    blueprint: {
      filename: 'karpenter-nodepool.yaml',
      language: 'yaml',
      summary: {
        ar: 'ملف NodePool يفعل الـ Consolidation التلقائي وتفضيل عقد Spot.',
        en: 'Karpenter v1 NodePool configured for Spot savings and automatic node consolidation.',
      },
      code: `apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: spot-general
spec:
  template:
    spec:
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
        - key: kubernetes.io/arch
          operator: In
          values: ["arm64", "amd64"]
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 30s`,
      highlights: [
        {
          lineRange: '15–17',
          title: {ar: 'الدمج التلقائي للعقد الخاملة', en: 'WhenEmptyOrUnderutilized'},
          explanation: {
            ar: 'يراقب العقد باستمرار وينقل الـ Pods لعقد أصغر أو يدمجها بعد 30 ثانية من انخفاض الحمل.',
            en: 'Automatically drains and terminates underutilized nodes within 30s of traffic drop.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-kp-1',
        question: {
          ar: 'ما العنصر الأساسي الواجب إضافته لحماية خدماتك عند استخدام عقد Spot وإغلاق العقد بواسطة Karpenter؟',
          en: 'What Kubernetes object protects service availability when Spot interruptions or Karpenter consolidation drain nodes?',
        },
        options: [
          {ar: 'PodDisruptionBudget (PDB) + عدة Replicas موزعة على Zones مختلفة', en: 'PodDisruptionBudget (PDB) paired with multi-AZ replicas'},
          {ar: 'تشغيل نسخة واحدة فقط من التطبيق (replicas: 1)', en: 'Running replicas: 1'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'PDB (مثل minAvailable: 2) يمنع إخراج أكثر من Pod واحد في نفس اللحظة أثناء دمج العقد.',
          en: 'A PDB enforces minimum available replicas so voluntary node drains never take down all pods simultaneously.',
        },
      },
    ],
  },
  {
    id: 'k8s-startup-pdb-qos',
    moduleId: 'kubernetes-gitops',
    number: '05.5',
    title: {
      ar: 'تحسين إقلاع الـ Pods وفئات QoS وتوزيع التوافر (PDB & Spread)',
      en: 'Pod Startup Speed, QoS Classes & Topology Spread',
    },
    subtitle: {
      ar: 'ضمان بقاء الخدمات الحرجة حية عند ضغط الذاكرة وتسريع استجابة Autoscaling عند الذروة.',
      en: 'Use Guaranteed QoS, startupProbes, PDBs, and TopologySpreadConstraints for resilient sub-3s scaling.',
    },
    durationMin: 13,
    level: {ar: 'تحسين الموثوقية', en: 'Reliability Tuning'},
    optimizationImpact: {
      category: 'reliability',
      metricTitle: {ar: 'زمن جاهزية الـ Pod عند التوسع', en: 'Cold Scale-Out Readiness Time'},
      beforeLabel: {ar: 'صورة 900MB + BestEffort QoS + بدون Spread', en: 'Heavy Image + BestEffort QoS + Unbalanced'},
      afterLabel: {ar: 'Guaranteed QoS + StartupProbe + Spread', en: 'Guaranteed QoS + StartupProbe + Zone Spread'},
      beforeValue: '44 sec · Eviction Risk',
      afterValue: '4.2 sec · Zero Evictions',
      improvementBadge: {ar: 'إقلاع أسرع 10x · أمان كامل', en: '10x Faster Ready · Eviction-Safe'},
      improvementPct: 90,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'كيف يقرر Kubernetes من يُقتل أولاً عند امتلاء ذاكرة السيرفر؟ (QoS Classes)',
          en: 'How Kubernetes QoS Classes Decide Pod Eviction Order',
        },
        body: {
          ar: 'يصنف Kubernetes كل Pod إلى 3 فئات: 1) BestEffort (بلا requests/limits — يُقتل أولاً دائماً!). 2) Burstable (requests أقل من limits). 3) Guaranteed (requests تساوي limits بالضبط — آخر من يُمس عند الأزمات!). للخدمات الحرجة مثل المدفوعات، اجعلها دائماً Guaranteed ووزعها عبر Zones باستخدام topologySpreadConstraints.',
          en: 'Under Node memory pressure, kubelet evicts BestEffort pods first, then Burstable exceeding requests, and protects Guaranteed pods (where requests == limits) last. Pair Guaranteed QoS with TopologySpreadConstraints to prevent all replicas landing in one AZ.',
        },
      },
    ],
    nodes: [
      {
        id: 'az1',
        label: {ar: 'المنطقة Zone A', en: 'Availability Zone A'},
        sublabel: '2 Pods · Guaranteed',
        icon: 'dns',
        x: 150,
        y: 120,
        role: {ar: 'تستضيف نصف الـ Pods الحرجة.', en: 'Hosts half of critical replicas.'},
        commonFailure: {ar: 'تجمع كل الـ Pods في Zone واحدة.', en: 'Skewed placement risking single-AZ outage.'},
      },
      {
        id: 'az2',
        label: {ar: 'المنطقة Zone B', en: 'Availability Zone B'},
        sublabel: '2 Pods · Guaranteed',
        icon: 'dns',
        x: 150,
        y: 255,
        role: {ar: 'تستمر في الخدمة لو تعطلت Zone A بالكامل.', en: 'Maintains availability if Zone A fails.'},
        commonFailure: {ar: 'تأخر التوسع عند نفاد السعة.', en: 'Delayed startup without startupProbe.'},
      },
      {
        id: 'pdb',
        label: {ar: 'حماية PDB + StartupProbe', en: 'PDB + StartupProbe'},
        sublabel: 'minAvailable: 75%',
        icon: 'shield',
        x: 540,
        y: 185,
        role: {ar: 'تحمي الـ Pods بطيئة الإقلاع من القتل المبكر وتمنع التوقف أثناء الصيانة.', en: 'Protects slow-boot apps via startupProbe and limits concurrent drains via PDB.'},
        commonFailure: {ar: 'قتل التطبيق قبل انتهاء الإقلاع لغياب startupProbe.', en: 'Liveness probe killing slow JVM/Python boots prematurely.'},
      },
    ],
    edges: [
      {id: 'e-a1-p', from: 'az1', to: 'pdb', label: 'maxSkew: 1'},
      {id: 'e-a2-p', from: 'az2', to: 'pdb', label: 'QoS: Guaranteed'},
    ],
    steps: [
      {
        id: 'qos-1',
        title: {ar: '1. توزيع متوازن وحماية من الإخلاء', en: '1. Spread Replicas Across Zones & Guarantee QoS'},
        narration: {
          ar: 'يفرض topologySpreadConstraints فرقاً لا يتجاوز Pod واحد بين المناطق، ويحمي Guaranteed QoS الذاكرة عند الازدحام.',
          en: 'TopologySpreadConstraints balances pods evenly across zones while Guaranteed QoS prevents eviction.',
        },
        activeNodeIds: ['az1', 'az2', 'pdb'],
        activeEdgeIds: ['e-a1-p', 'e-a2-p'],
        nodeStatuses: {az1: 'healthy', az2: 'healthy', pdb: 'healthy'},
        metrics: [
          {label: {ar: 'فئة QoS', en: 'QoS Class'}, value: 'Guaranteed', tone: 'nominal'},
          {label: {ar: 'توازن المناطق', en: 'AZ Skew'}, value: '2 / 2 Balanced', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@eks-prod:~$',
      missionTitle: {ar: 'فحص فئة QoS وتوزيع الـ Pods على العقد', en: 'Inspect Pod QoS Class & PDB Status'},
      scenarioContext: {
        ar: 'تأكد أن الـ Pod في فئة Guaranteed وراجع حالة PodDisruptionBudget.',
        en: 'Verify Guaranteed QoS class on production pods and inspect active PDBs.',
      },
      objectives: [
        {
          id: 'obj-qos',
          instruction: {ar: 'تحقق من status.qosClass عبر jsonpath', en: 'Check Pod QoS class with kubectl'},
          hintCommand: 'kubectl get pod orders-api-1 -o jsonpath="{.status.qosClass}"',
        },
        {
          id: 'obj-pdb',
          instruction: {ar: 'اعرض سياسات PodDisruptionBudget', en: 'List PodDisruptionBudgets'},
          hintCommand: 'kubectl get pdb -n production',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['kubectl get pod orders-api-1 -o jsonpath', 'kubectl get pod orders-api-1'],
          marksObjective: 'obj-qos',
          output: `Guaranteed`,
        },
        {
          match: ['kubectl get pdb -n production', 'kubectl get pdb'],
          marksObjective: 'obj-pdb',
          output: `NAME         MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE\norders-pdb   3               N/A               1                     30d`,
        },
      ],
    },
    blueprint: {
      filename: 'resilient-spread-pdb.yaml',
      language: 'yaml',
      summary: {
        ar: 'توزيع ذكي عبر المناطق مع PodDisruptionBudget لضمان عدم سقوط الخدمة أثناء تحديثات العقد.',
        en: 'TopologySpreadConstraints paired with PodDisruptionBudget.',
      },
      code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders-pdb
spec:
  minAvailable: "75%"
  selector:
    matchLabels:
      app: orders-api
---
# Inside Deployment template.spec:
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        app: orders-api`,
      highlights: [
        {
          lineRange: '12–18',
          title: {ar: 'منع تكدس الـ Pods في Zone واحدة', en: 'Zone High-Availability Spread'},
          explanation: {
            ar: 'يضمن توزيع الـ Pods بالتساوي عبر Availability Zones بحيث لا تنقطع الخدمة لو سقطت منطقة سحابية كاملة.',
            en: 'Guarantees even distribution across Availability Zones.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-qos-1',
        question: {
          ar: 'متى يحصل الـ Pod تلقائياً على أعلى فئة حماية QoS (Guaranteed) في Kubernetes؟',
          en: 'When does Kubernetes assign a Pod the highest protection tier (Guaranteed QoS)?',
        },
        options: [
          {ar: 'عندما تتساوى قيم requests و limits لكل من CPU و Memory في كل حاوية بالـ Pod', en: 'When CPU and Memory requests equal limits on every container in the Pod'},
          {ar: 'عند ترك resources فارغة تماماً', en: 'When leaving resources completely empty'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'تساوي requests مع limits يمنح الـ Pod فئة Guaranteed فيكون آخر ما يتم إخلاؤه عند نقص الذاكرة.',
          en: 'Exact equality of requests and limits earns Guaranteed status, placing the pod last in eviction order.',
        },
      },
    ],
  },
];

export const MODULE_06_EXTRA: Lesson[] = [
  {
    id: 'terraform-speed-split',
    moduleId: 'iac-terraform-ansible',
    number: '06.3',
    title: {
      ar: 'تسريع Terraform وتقليص Blast Radius بتقسيم الـ State',
      en: 'Terraform Speed & Blast-Radius Optimization (State Splitting)',
    },
    subtitle: {
      ar: 'لماذا يصبح terraform plan بطيئاً وخطيراً في ملف واحد، وكيف تقسمه لطبقات مستقلة.',
      en: 'Eliminate 15-minute terraform plans and catastrophic blast radius by layering Network, Data, and App states.',
    },
    durationMin: 13,
    level: {ar: 'تسريع و معمارية', en: 'Speed & Architecture'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'زمن terraform plan وخطر التغيير', en: 'Terraform Plan Speed & Blast Radius'},
      beforeLabel: {ar: 'Monolith State واحد لـ 600 مورد', en: 'Single Monolith State (600 Resources)'},
      afterLabel: {ar: 'Layered States + parallelism=20 + targeted plan', en: 'Layered States (Network / DB / App)'},
      beforeValue: '12m 40s · High Risk',
      afterValue: '24 sec · Isolated',
      improvementBadge: {ar: 'أسرع 31x · عزل تام', en: '31x Faster Plan · Safe Blast Radius'},
      improvementPct: 95,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'مشكلة Monolithic Terraform State',
          en: 'Why monolithic Terraform root modules hurt velocity',
        },
        body: {
          ar: 'وضع الشبكة VPC وقاعدة البيانات RDS والـ EKS والـ Microservices في ملف State واحد يعني أن تعديلاً بسيطاً في اسم Tag يضطر Terraform لفحص 600 مورد عبر AWS API! قسّم البنية حسب وتيرة التغيير: 1) Network (نادر التغيير)، 2) Data/RDS (حساس جداً)، 3) Compute/App (يتغير يومياً)، واربطها عبر terraform_remote_state أو Data Sources.',
          en: 'Stuffing VPC, RDS, EKS, and app configs into one giant state forces 600 API refreshes per plan and risks accidentally touching RDS during an app deploy. Split states by rate-of-change and read shared outputs via data sources.',
        },
      },
    ],
    nodes: [
      {
        id: 'net',
        label: {ar: 'طبقة الشبكة 01-network', en: 'Layer 1: Network State'},
        sublabel: 'VPC + Subnets (Rare)',
        icon: 'hub',
        x: 120,
        y: 100,
        role: {ar: 'تتغير مرة كل عدة أشهر ومحمية بصلاحيات صارمة.', en: 'Changes rarely; isolated lock and strict review.'},
        commonFailure: {ar: 'خلطها مع تطبيقات تتغير يومياً.', en: 'Mixing core VPC into daily app runs.'},
      },
      {
        id: 'data',
        label: {ar: 'طبقة البيانات 02-data', en: 'Layer 2: Stateful DBs'},
        sublabel: 'RDS + prevent_destroy',
        icon: 'storage',
        x: 120,
        y: 265,
        role: {ar: 'محمية بـ prevent_destroy = true ضد أي حذف خاطئ.', en: 'Hardened with lifecycle prevent_destroy = true.'},
        commonFailure: {ar: 'حذف قاعدة بيانات بسبب خطأ في متغير.', en: 'Accidental replacement during compute refactor.'},
      },
      {
        id: 'app',
        label: {ar: 'طبقة التطبيق 03-compute', en: 'Layer 3: App Infra'},
        sublabel: '24s Fast Plan',
        icon: 'speed',
        x: 620,
        y: 180,
        role: {ar: 'تقرأ مخرجات الشبكة بـ Data Sources وتطبق التعديلات في 24 ثانية.', en: 'Reads VPC/RDS via data sources and plans in 24s.'},
        commonFailure: {ar: 'تشغيل plan لكل الطبقات دفعة واحدة.', en: 'Coupling all layers in one lock.'},
      },
    ],
    edges: [
      {id: 'e-n-a', from: 'net', to: 'app', label: 'data.aws_vpc'},
      {id: 'e-d-a', from: 'data', to: 'app', label: 'SSM / Outputs'},
    ],
    steps: [
      {
        id: 'tfs-1',
        title: {ar: '1. فصل الطبقات وتقليص زمن الـ Plan لـ 24 ثانية', en: '1. Isolate States & Link via Data Sources'},
        narration: {
          ar: 'تعديلات التطبيق لا تلمس ولا تقفل State الشبكة أو قاعدة البيانات، وتنتهي خلال 24 ثانية فقط.',
          en: 'App layer changes run in 24s without locking or risking Network/Database states.',
        },
        activeNodeIds: ['net', 'data', 'app'],
        activeEdgeIds: ['e-n-a', 'e-d-a'],
        nodeStatuses: {net: 'healthy', data: 'healthy', app: 'active'},
        metrics: [
          {label: {ar: 'زمن الـ Plan', en: 'Plan Time'}, value: '12m 40s → 24s', tone: 'nominal'},
          {label: {ar: 'خطر على RDS', en: 'DB Blast Radius'}, value: '0% (Isolated)', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@iac:~/03-compute$',
      missionTitle: {ar: 'تسريع Terraform باستخدام التوازي وفحص الـ State', en: 'Run Parallel Plan & Inspect Isolated State'},
      scenarioContext: {
        ar: 'شغّل terraform plan مع رفع parallelism واستعرض موارد طبقة compute فقط.',
        en: 'List resources in the compute state and run a high-parallelism plan.',
      },
      objectives: [
        {
          id: 'obj-tflist',
          instruction: {ar: 'اعرض الموارد في طبقة compute فقط', en: 'List resources in compute layer state'},
          hintCommand: 'terraform state list',
        },
        {
          id: 'obj-tfpar',
          instruction: {ar: 'شغّل plan مع رفع parallelism إلى 20', en: 'Run plan with -parallelism=20'},
          hintCommand: 'terraform plan -parallelism=20',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['terraform state list'],
          marksObjective: 'obj-tflist',
          output: `data.aws_vpc.main\naws_eks_node_group.spot_pool\naws_lb_target_group.api`,
        },
        {
          match: ['terraform plan -parallelism=20', 'terraform plan'],
          marksObjective: 'obj-tfpar',
          output: `Acquiring state lock... Plan: 0 to add, 1 to change, 0 to destroy. (Completed in 22.4s)`,
        },
      ],
    },
    blueprint: {
      filename: '03-compute/data.tf',
      language: 'hcl',
      summary: {
        ar: 'ربط طبقة التطبيق بالشبكة عبر Data Source بدلاً من دمج كل شيء في State واحد.',
        en: 'Decoupled compute layer referencing VPC cleanly via Data Sources.',
      },
      code: `data "aws_vpc" "main" {
  tags = {
    Name = "prod-main-vpc"
  }
}

data "aws_subnets" "private" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.main.id]
  }
  tags = {
    Tier = "private"
  }
}`,
      highlights: [
        {
          lineRange: '1–14',
          title: {ar: 'القراءة غير المقيدة من السحابة', en: 'Loose Coupling via Data Sources'},
          explanation: {
            ar: 'يقرأ IDs الشبكة والـ Subnets للقراءة فقط دون إمكانية تعديل أو حذف الشبكة.',
            en: 'Reads live VPC/Subnet IDs read-only without sharing blast radius.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-tfs-1',
        question: {
          ar: 'ما الهدف الأساسي من فصل ملفات Terraform State إلى Network و Database و App؟',
          en: 'What is the primary advantage of splitting Terraform state across Network, Data, and App layers?',
        },
        options: [
          {ar: 'تقليل زمن Plan/Apply وعزل المخاطر حتى لا يمس تعديل التطبيق قاعدة البيانات أو الشبكة', en: 'Faster plans and isolated blast radius so app changes cannot lock or endanger DB/VPC state'},
          {ar: 'لأن Terraform يمنع كتابة أكثر من 100 سطر في ملف واحد', en: 'Because Terraform limits files to 100 lines'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'كل طبقة تحصل على State وقفل وصلاحيات مستقلة تتناسب مع حساسيتها وتكرار تغييرها.',
          en: 'Separating lifecycle rates accelerates daily runs while locking critical stateful resources.',
        },
      },
    ],
  },
  {
    id: 'terraform-finops-infracost',
    moduleId: 'iac-terraform-ansible',
    number: '06.4',
    title: {
      ar: 'بوابات FinOps في Terraform: التقدير بـ Infracost و OPA',
      en: 'Terraform FinOps Gates: Infracost & OPA Policy-as-Code',
    },
    subtitle: {
      ar: 'اكتشف تكلفة الموارد السحابية داخل الـ Pull Request قبل تشغيل apply وحظر الأنواع المكلفة.',
      en: 'Catch surprise cloud bills directly inside PRs with Infracost and block oversized SKUs using OPA/Conftest.',
    },
    durationMin: 12,
    level: {ar: 'FinOps حوكمي', en: 'FinOps Governance'},
    optimizationImpact: {
      category: 'finops',
      metricTitle: {ar: 'منع الإنفاق المفاجئ قبل الدمج', en: 'Pre-Deploy Cost Shock Prevention'},
      beforeLabel: {ar: 'اكتشاف ارتفاع الفاتورة بعد شهر في AWS Billing', en: 'Discovering $3,000 Spike on Monthly Invoice'},
      afterLabel: {ar: 'تعليق Infracost الفوري + حظر OPA في PR', en: 'PR Cost Diff + OPA SKU Guardrail'},
      beforeValue: '+$3,200 Surprise Bill',
      afterValue: '$0 (Blocked in PR)',
      improvementBadge: {ar: 'حماية ميزانية السحابة 100%', en: 'Zero Surprise Cloud Spikes'},
      improvementPct: 100,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'Shift-Left FinOps: التكلفة جزء من مراجعة الكود',
          en: 'Shift-Left FinOps Inside Pull Requests',
        },
        body: {
          ar: 'تعديل سطر واحد من t3.medium إلى r6i.8xlarge أو إضافة NAT Gateway في 3 مناطق قد يضيف آلاف الدولارات شهرياً! أداة Infracost تقرأ خطة Terraform وتكتب تعليقاً في الـ PR بالتكلفة الشهرية الدقيقة، بينما تمنع سياسة OPA/Conftest دمج أي قرص gp2 قديم أو instance ضخم بدون موافقة.',
          en: 'Changing one instance_type string in Terraform can add $2,500/month silently. Infracost posts exact monthly cost deltas directly on the Pull Request, while OPA policies block legacy gp2 disks or unapproved GPU/8xlarge instances automatically.',
        },
      },
    ],
    nodes: [
      {
        id: 'pr',
        label: {ar: 'تعديل Terraform PR', en: 'Terraform PR'},
        sublabel: 'r6i.4xlarge requested',
        icon: 'code',
        x: 110,
        y: 180,
        role: {ar: 'يقترح إضافة أو ترقية موارد سحابية.', en: 'Proposes cloud resource changes.'},
        commonFailure: {ar: 'نسيان مراجعة التكلفة أثناء قراءة HCL.', en: 'Approving PRs blind to monthly dollar impact.'},
      },
      {
        id: 'infracost',
        label: {ar: 'تحليل Infracost + OPA', en: 'Infracost + OPA Gate'},
        sublabel: '+$912/mo · Policy Check',
        icon: 'price_check',
        x: 420,
        y: 180,
        role: {ar: 'يحسب الفاتورة المتوقعة ويفحص قواعد FinOps (مثل اشتراط gp3).', en: 'Computes exact monthly diff and enforces FinOps rules (e.g., require gp3).'},
        commonFailure: {ar: 'ترك التقرير معلوماتياً دون بوابة منع عند التجاوز.', en: 'Advisory-only check with no max-budget threshold.'},
      },
      {
        id: 'right',
        label: {ar: 'نسخة محسّنة مقبولة', en: 'Approved Optimal PR'},
        sublabel: 'gp3 + Graviton (+$180)',
        icon: 'verified',
        x: 710,
        y: 180,
        role: {ar: 'تخفض التكلفة قبل إنشاء أي مورد فعلي.', en: 'Right-sized before a single dollar is spent.'},
        commonFailure: {ar: 'انتظار نهاية الشهر لاكتشاف الهدر.', en: 'Reacting to bills weeks later.'},
      },
    ],
    edges: [
      {id: 'e-p-ic', from: 'pr', to: 'infracost', label: 'terraform plan JSON'},
      {id: 'e-ic-rt', from: 'infracost', to: 'right', label: 'Enforce gp3 & Caps'},
    ],
    steps: [
      {
        id: 'ic-1',
        title: {ar: '1. رصد فرق التكلفة وحظر الموارد المهدرة في الـ PR', en: '1. Surface Dollar Delta & Enforce FinOps Policy'},
        narration: {
          ar: 'ينبه Infracost أن الخطة ترفع الفاتورة +$912/شهر، وتفرض OPA التبديل من gp2 إلى gp3 و Graviton فتصبح +$180 فقط.',
          en: 'Infracost flags a +$912/mo jump; OPA blocks gp2 and oversized SKU, guiding the engineer to a $180/mo design.',
        },
        activeNodeIds: ['pr', 'infracost', 'right'],
        activeEdgeIds: ['e-p-ic', 'e-ic-rt'],
        nodeStatuses: {pr: 'healthy', infracost: 'active', right: 'healthy'},
        metrics: [
          {label: {ar: 'التكلفة قبل التنبيه', en: 'Unchecked PR'}, value: '+$912 / mo', tone: 'warning'},
          {label: {ar: 'بعد تعديل PR', en: 'Optimized PR'}, value: '+$180 / mo (-80%)', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@ci-runner:~/infra$',
      missionTitle: {ar: 'حساب تكلفة التعديل وفحص سياسة OPA', en: 'Estimate Cost Diff with Infracost & OPA'},
      scenarioContext: {
        ar: 'شغّل infracost breakdown ثم اختبر خطة Terraform ضد سياسة Conftest.',
        en: 'Run infracost breakdown and validate plan JSON against OPA FinOps policy.',
      },
      objectives: [
        {
          id: 'obj-ic',
          instruction: {ar: 'احسب التقدير المالي الشهري بـ infracost', en: 'Run infracost breakdown on current directory'},
          hintCommand: 'infracost breakdown --path .',
        },
        {
          id: 'obj-opa',
          instruction: {ar: 'افحص التوافق مع سياسة FinOps بـ conftest', en: 'Verify FinOps rules with conftest'},
          hintCommand: 'conftest test tfplan.json',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['infracost breakdown --path .', 'infracost breakdown'],
          marksObjective: 'obj-ic',
          output: `Name                             Monthly Qty  Unit   Monthly Cost\naws_instance.api (c7g.large)             730  hours       $52.92\naws_ebs_volume.data (gp3 100GB)          100  GB           $8.00\nOVERALL TOTAL                                             $60.92/mo`,
        },
        {
          match: ['conftest test tfplan.json', 'conftest test'],
          marksObjective: 'obj-opa',
          output: `2 tests, 2 passed, 0 warnings, 0 failures`,
        },
      ],
    },
    blueprint: {
      filename: 'policy/finops.rego',
      language: 'rego',
      summary: {
        ar: 'سياسة OPA Rego تمنع إنشاء أي قرص EBS من نوع gp2 القديم الأغلى والأبطأ.',
        en: 'OPA Rego policy enforcing modern cheaper gp3 EBS volumes over legacy gp2.',
      },
      code: `package main

deny[msg] {
  r := input.resource_changes[_]
  r.type == "aws_ebs_volume"
  r.change.after.type == "gp2"
  msg := sprintf("FinOps violation: %s uses legacy gp2; migrate to gp3 (20%% cheaper)", [r.address])
}`,
      highlights: [
        {
          lineRange: '3–8',
          title: {ar: 'حظر gp2 تلقائياً في الـ CI', en: 'Block Legacy gp2 at PR Time'},
          explanation: {
            ar: 'gp3 أرخص بـ 20% ويعطي 3,000 IOPS مجاناً؛ هذه القاعدة تضمن عدم إضافة أي gp2 جديد.',
            en: 'gp3 is 20% cheaper than gp2 with higher baseline IOPS; OPA enforces it automatically.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-ic-1',
        question: {
          ar: 'ما الفائدة العملية من تشغيل Infracost داخل الـ CI/CD على كل Pull Request؟',
          en: 'What is the main operational value of integrating Infracost into Terraform Pull Requests?',
        },
        options: [
          {ar: 'كشف الأثر المالي الشهري للتعديلات قبل تطبيقها ومنع فواتير السحابة المفاجئة', en: 'Visibility into exact monthly cloud cost deltas before terraform apply runs'},
          {ar: 'تشفير ملفات terraform.tfstate', en: 'Encrypting terraform.tfstate files'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'جعل التكلفة مرئية للمهندس لحظة كتابة الكود أسهل وأرخص بمراحل من التحقيق في فاتورة آخر الشهر.',
          en: 'Making cost deltas visible during code review prevents expensive mistakes before resources exist.',
        },
      },
    ],
  },
  {
    id: 'ansible-speed-optimization',
    moduleId: 'iac-terraform-ansible',
    number: '06.5',
    title: {
      ar: 'تسريع تنفيذ Ansible 5x: SSH Pipelining و Fact Caching',
      en: 'Ansible Execution Speed: SSH Pipelining, Forks & Fact Caching',
    },
    subtitle: {
      ar: 'تقليص وقت تهيئة 50 سيرفر من 14 دقيقة إلى دقيقتين عبر Pipelining و ControlPersist.',
      en: 'Cut multi-host Ansible playbook runs from 14m to 2m using SSH pipelining, ControlPersist, and Redis/JSON fact caching.',
    },
    durationMin: 11,
    level: {ar: 'تسريع التشغيل', en: 'Ops Acceleration'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'زمن تشغيل Playbook على 50 سيرفر', en: 'Playbook Duration (50 Hosts)'},
      beforeLabel: {ar: 'forks=5 الافتراضي + اتصال SSH جديد لكل مهمة', en: 'Default forks=5 + New SSH per Task'},
      afterLabel: {ar: 'forks=25 + SSH Pipelining + Fact Cache', en: 'forks=25 + Pipelining + Smart Facts'},
      beforeValue: '14m 10s',
      afterValue: '2m 15s',
      improvementBadge: {ar: 'أسرع 6.3x في التحديثات', en: '6.3x Faster Fleet Rollouts'},
      improvementPct: 84,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا يكون Ansible بطيئاً افتراضياً، وكيف تسرعه بـ 4 أسطر؟',
          en: 'Eliminating SSH handshake overhead in Ansible',
        },
        body: {
          ar: 'افتراضياً ينفذ Ansible على 5 سيرفرات فقط بالتوازي (forks = 5)، ويجمع كل حقائق النظام (Facts) في بداية كل تشغيل، ويفتح اتصالات SFTP متكررة لنقل كل مهمة! بتفعيل pipelining = True، ورفع forks = 25، واستخدام ControlPersist مع JSON fact caching ينخفض وقت التشغيل بأكثر من 80%.',
          en: 'By default Ansible runs only 5 hosts concurrently (forks=5), gathers full system facts every run, and opens repeated SFTP transfers per task. Enabling SSH pipelining, ControlPersist, higher forks, and cached facts cuts playbook runtime by >80%.',
        },
      },
    ],
    nodes: [
      {
        id: 'cfg',
        label: {ar: 'إعدادات ansible.cfg المحسّنة', en: 'Tuned ansible.cfg'},
        sublabel: 'pipelining=True · forks=25',
        icon: 'tune',
        x: 130,
        y: 180,
        role: {ar: 'تفعل تعدد الخيوط وإعادة استخدام أنفاق SSH.', en: 'Enables parallel forks and multiplexed SSH.'},
        commonFailure: {ar: 'ترك requiretty مفعلاً في sudoers قد يمنع pipelining.', en: 'Old sudoers requiretty blocks SSH pipelining.'},
      },
      {
        id: 'mux',
        label: {ar: 'اتصال SSH Multiplexed', en: 'SSH ControlPersist Tunnel'},
        sublabel: '0 Re-handshakes',
        icon: 'cable',
        x: 420,
        y: 180,
        role: {ar: 'يمرر جميع المهام عبر نفس القناة المشفرة المفتوحة.', en: 'Streams all Python tasks over persistent SSH socket.'},
        commonFailure: {ar: 'إعادة مصافحة SSH 1,000 مرة للـ Playbook الواحد.', en: '1,000 redundant SSH handshakes per run.'},
      },
      {
        id: 'hosts',
        label: {ar: '50 خادم محدث في 2m15s', en: '50 Hosts Converged'},
        sublabel: 'serial: 25% Rolling',
        icon: 'dns',
        x: 710,
        y: 180,
        role: {ar: 'يتحدث الأسطول بدفعات سريعة وآمنة.', en: 'Converges rapidly in rolling batches.'},
        commonFailure: {ar: 'تحديث 100% دفعة واحدة بدون serial عند إعادة تشغيل الخدمات.', en: 'Restarting all 50 servers simultaneously without serial.'},
      },
    ],
    edges: [
      {id: 'e-c-m', from: 'cfg', to: 'mux', label: 'forks=25'},
      {id: 'e-m-h', from: 'mux', to: 'hosts', label: '6.3x Faster'},
    ],
    steps: [
      {
        id: 'ans-1',
        title: {ar: '1. تفعيل Pipelining و Fact Caching', en: '1. Enable SSH Pipelining & Fact Cache'},
        narration: {
          ar: 'يمرر Ansible المهام مباشرة عبر أنبوب SSH المفتوح مع تخطي جمع Facts غير المتغيرة، فينخفض الزمن من 14د إلى دقيقتين.',
          en: 'Pipelining eliminates temp file SFTP copies while ControlPersist reuses SSH sockets across 25 parallel forks.',
        },
        activeNodeIds: ['cfg', 'mux', 'hosts'],
        activeEdgeIds: ['e-c-m', 'e-m-h'],
        nodeStatuses: {cfg: 'healthy', mux: 'active', hosts: 'healthy'},
        metrics: [
          {label: {ar: 'زمن التشغيل', en: 'Fleet Runtime'}, value: '14m 10s → 2m 15s', tone: 'nominal'},
          {label: {ar: 'التوازي', en: 'Parallel Forks'}, value: '5 → 25 Hosts', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@control:~/ansible$',
      missionTitle: {ar: 'تشغيل Playbook سريع مع قياس الزمن', en: 'Run Pipelined Ansible Playbook with Timing'},
      scenarioContext: {
        ar: 'شغّل الـ Playbook مع رفع التوازي (-f 25) وراقب سرعة التنفيذ.',
        en: 'Execute playbook with -f 25 parallel forks and inspect task timing.',
      },
      objectives: [
        {
          id: 'obj-ans-fast',
          instruction: {ar: 'شغّل Playbook مع 25 مسار متوازٍ', en: 'Run playbook with 25 parallel forks'},
          hintCommand: 'ansible-playbook -i prod.ini patch.yml -f 25',
        },
      ],
      virtualFiles: {
        'ansible.cfg': `[defaults]\nforks = 25\ngathering = smart\nfact_caching = jsonfile\nfact_caching_connection = /tmp/ansible_facts\n\n[ssh_connection]\npipelining = True\nssh_args = -o ControlMaster=auto -o ControlPersist=120s`,
      },
      commands: [
        {
          match: ['ansible-playbook -i prod.ini patch.yml -f 25', 'ansible-playbook'],
          marksObjective: 'obj-ans-fast',
          output: `PLAY [Rolling Security Patch] *****\nPLAY RECAP (50 hosts): ok=150 changed=50 failed=0 | Total time: 2m 14s`,
        },
      ],
    },
    blueprint: {
      filename: 'ansible.cfg',
      language: 'ini',
      summary: {
        ar: 'ملف ansible.cfg مُحسّن يسرع الـ Playbooks 6 أضعاف في الإنتاج.',
        en: 'High-speed ansible.cfg with pipelining, ControlPersist, and smart fact caching.',
      },
      code: `[defaults]
forks = 25
gathering = smart
fact_caching = jsonfile
fact_caching_connection = /tmp/ansible_facts
fact_caching_timeout = 3600
strategy = free

[ssh_connection]
pipelining = True
ssh_args = -o ControlMaster=auto -o ControlPersist=120s`,
      highlights: [
        {
          lineRange: '9–11',
          title: {ar: 'SSH Pipelining + ControlPersist', en: 'Pipelining & Persistent Sockets'},
          explanation: {
            ar: 'يقلل عدد اتصالات SSH المطلوبة لكل مهمة من 3-4 اتصالات إلى صفر اتصال إضافي.',
            en: 'Reuses the initial SSH socket for 120s and skips temporary SFTP file uploads.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-ans-1',
        question: {
          ar: 'ما أسرع تعديل في ansible.cfg يضاعف سرعة المهام عن طريق منع إنشاء ونقل ملفات مؤقتة لكل Task؟',
          en: 'Which ansible.cfg setting speeds up runs dramatically by eliminating temporary file SFTP transfers per task?',
        },
        options: [
          {ar: 'pipelining = True مع ControlPersist', en: 'pipelining = True with SSH ControlPersist'},
          {ar: 'تقليل forks إلى 1', en: 'Lowering forks to 1'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'pipelining ينفذ كود بايثون مباشرة عبر stdin الخاص باتصال SSH القائم بدون عمليات SFTP إضافية.',
          en: 'Pipelining pipes module Python code directly over stdin on the existing SSH session.',
        },
      },
    ],
  },
];

export const MODULE_07_EXTRA: Lesson[] = [
  {
    id: 'cloud-nat-egress-finops',
    moduleId: 'cloud-architecture',
    number: '07.3',
    title: {
      ar: 'توفير 70% من فاتورة NAT Gateway بـ VPC Gateway Endpoints',
      en: 'Network Egress FinOps: Cutting NAT Gateway Bills 70%',
    },
    subtitle: {
      ar: 'أكثر فاتورة مخفية تصدم الشركات في AWS: مرور ترافيك S3 و DynamoDB عبر NAT Gateway المدفوع!',
      en: 'Stop paying $0.045/GB on S3 and DynamoDB backups by routing private subnet traffic over free VPC Gateway Endpoints.',
    },
    durationMin: 13,
    level: {ar: 'FinOps سحابي', en: 'Cloud FinOps'},
    optimizationImpact: {
      category: 'finops',
      metricTitle: {ar: 'فاتورة نقل البيانات NAT Gateway', en: 'Monthly NAT Gateway Processing Bill'},
      beforeLabel: {ar: 'قراءة/كتابة 25TB إلى S3 عبر NAT Gateway', en: '25TB/mo S3 & ECR via NAT Gateway'},
      afterLabel: {ar: 'تفعيل S3 Gateway Endpoint المجاني', en: 'S3 & DynamoDB Gateway Endpoints ($0)'},
      beforeValue: '$1,220 / mo',
      afterValue: '$190 / mo',
      improvementBadge: {ar: 'توفير 84% ($1,030/شهر)', en: '84% NAT Cost Cut'},
      improvementPct: 84,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'لماذا ندفع مالاً على بيانات تتحرك داخل نفس السحابة؟',
          en: 'The $0.045/GB NAT Gateway S3 Trap',
        },
        body: {
          ar: 'عندما يرفع سيرفرك في Private Subnet نسخاً احتياطية أو سجلات إلى S3، يخرج الطلب افتراضياً عبر NAT Gateway → Internet → S3، وتدفع $0.045 عن كل جيجابايت! إضافة S3 Gateway Endpoint في Route Table مجاني تماماً ($0/hr و $0/GB) ويبقي البيانات داخل شبكة السحابة الخاصة بسرعة أعلى وأمان أكبر.',
          en: 'By default, private instances calling S3 or DynamoDB route out through paid NAT Gateways ($0.045/GB + hourly charge). Attaching a VPC Gateway Endpoint to your private route table costs $0.00/GB, bypasses the public internet, and cuts NAT bills overnight.',
        },
      },
    ],
    nodes: [
      {
        id: 'priv',
        label: {ar: 'خوادم Private Subnet', en: 'Private App / Spark Nodes'},
        sublabel: '25 TB/mo S3 Sync',
        icon: 'dns',
        x: 110,
        y: 180,
        role: {ar: 'ترفع البيانات والـ Logs وتقرأ صور ECR.', en: 'Reads/writes datasets and artifacts to S3.'},
        commonFailure: {ar: 'خروج كل الـ 25TB عبر NAT Gateway.', en: 'Routing 25TB/mo over billed NAT Gateway.'},
      },
      {
        id: 'vpce',
        label: {ar: 'بوابة S3 Gateway Endpoint', en: 'VPC S3 Gateway Endpoint'},
        sublabel: '$0.00 / GB · Private Backbone',
        icon: 'route',
        x: 420,
        y: 180,
        role: {ar: 'توجّه طلبات S3 مباشرة داخل شبكة AWS الداخلية مجاناً.', en: 'Routes S3 prefix traffic directly over AWS internal backbone for $0.'},
        commonFailure: {ar: 'إنشاء Interface Endpoint (مدفوع بالساعة) بدل Gateway Endpoint (مجاني) لـ S3.', en: 'Paying for Interface Endpoint when S3 Gateway Endpoint is free.'},
      },
      {
        id: 's3',
        label: {ar: 'تخزين S3 / DynamoDB', en: 'S3 & DynamoDB'},
        sublabel: 'Same Region · Fast',
        icon: 'cloud_done',
        x: 710,
        y: 180,
        role: {ar: 'يستقبل الطلبات بسرعة داخلية عالية.', en: 'Served cleanly over private backbone.'},
        commonFailure: {ar: 'نقل البيانات بين Regions مختلفة مما يفرض رسوم Cross-Region.', en: 'Accessing buckets in another region.'},
      },
    ],
    edges: [
      {id: 'e-pr-vp', from: 'priv', to: 'vpce', label: 'Route Table pl-s3'},
      {id: 'e-vp-s3', from: 'vpce', to: 's3', label: '$0 / GB Internal'},
    ],
    steps: [
      {
        id: 'nat-1',
        title: {ar: '1. تحويل مسار S3 بعيداً عن NAT Gateway', en: '1. Bypass NAT Gateway via S3 Gateway Endpoint'},
        narration: {
          ar: 'بمجرد ربط Gateway Endpoint بـ Private Route Table، ينتقل 25TB مباشرة إلى S3 مجاناً وتهبط فاتورة NAT بنسبة 84%.',
          en: 'Attaching the Gateway Endpoint updates private route tables automatically, cutting NAT data processing 84%.',
        },
        activeNodeIds: ['priv', 'vpce', 's3'],
        activeEdgeIds: ['e-pr-vp', 'e-vp-s3'],
        nodeStatuses: {priv: 'healthy', vpce: 'active', s3: 'healthy'},
        metrics: [
          {label: {ar: 'تكلفة S3 Egress', en: 'S3 Transfer Cost'}, value: '$1,125 → $0', tone: 'nominal'},
          {label: {ar: 'زمن النقل', en: 'Throughput'}, value: '+35% Faster', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@cloud-cli:~$',
      missionTitle: {ar: 'التحقق من VPC Endpoint في جدول التوجيه', en: 'Audit Private Route Table for VPC Endpoint'},
      scenarioContext: {
        ar: 'تأكد من وجود مسار pl-xxxx موجّه نحو vpce-xxxx في جدول التوجيه الخاص.',
        en: 'Inspect private route table to verify S3 prefix list routes via VPC Endpoint.',
      },
      objectives: [
        {
          id: 'obj-rtb',
          instruction: {ar: 'افحص مسارات VPC في aws ec2 describe-route-tables', en: 'Inspect private route table entries'},
          hintCommand: 'aws ec2 describe-route-tables --filters Name=tag:Tier,Values=private',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['aws ec2 describe-route-tables'],
          marksObjective: 'obj-rtb',
          output: `Routes:\n  0.0.0.0/0         -> nat-0a91f882 (External Internet)\n  pl-6da54004 (S3)  -> vpce-044e991a ($0 Free Gateway Endpoint)`,
        },
      ],
    },
    blueprint: {
      filename: 's3-gateway-endpoint.tf',
      language: 'hcl',
      summary: {
        ar: 'إضافة S3 Gateway Endpoint بـ 6 أسطر Terraform توفر آلاف الدولارات سنوياً.',
        en: 'Zero-cost AWS S3 VPC Gateway Endpoint Terraform resource.',
      },
      code: `resource "aws_vpc_endpoint" "s3_gateway" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.\${var.region}.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = aws_route_table.private[*].id
}`,
      highlights: [
        {
          lineRange: '4–5',
          title: {ar: 'نوع Gateway المجاني بالكامل', en: 'Free Gateway Endpoint Type'},
          explanation: {
            ar: 'يعدّل Route Tables الخاصة تلقائياً ليمر ترافيك S3 عبر البنية الداخلية دون NAT.',
            en: 'Automatically injects S3 prefix routes into private subnets at zero hourly or GB cost.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-nat-1',
        question: {
          ar: 'لاحظت أن NAT Gateway يستهلك 80% من فاتورة الشبكة بسبب نسخ احتياطية يومية لـ S3 في نفس الـ Region. ما أسرع حل مجاني؟',
          en: 'Your NAT Gateway bill spiked due to daily S3 backups in the same AWS region. What is the free fix?',
        },
        options: [
          {ar: 'إنشاء VPC Gateway Endpoint لـ S3 وربطه بـ Private Route Tables', en: 'Attach an S3 VPC Gateway Endpoint to your private subnet route tables'},
          {ar: 'نقل السيرفرات إلى Public Subnet', en: 'Move database servers into a Public Subnet'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'Gateway Endpoint لـ S3 و DynamoDB مجاني تماماً ويبقي الاتصال داخل الشبكة الخاصة.',
          en: 'S3/DynamoDB Gateway Endpoints cost $0 and keep traffic entirely off NAT Gateways and the public internet.',
        },
      },
    ],
  },
  {
    id: 'cloud-compute-storage-finops',
    moduleId: 'cloud-architecture',
    number: '07.4',
    title: {
      ar: 'FinOps للحوسبة والتخزين: Graviton و GP3 و S3 Intelligent-Tiering',
      en: 'Compute & Storage FinOps: Graviton ARM64, GP3 & S3 Tiering',
    },
    subtitle: {
      ar: 'مكاسب فورية بلا أي إعادة كتابة للكود: ترقية GP2 إلى GP3، والانتقال إلى ARM64 Graviton، وتدرج تخزين S3.',
      en: 'Capture instant 20–40% savings with zero downtime: GP2→GP3 migration, ARM64 Graviton nodes, and S3 tiering.',
    },
    durationMin: 12,
    level: {ar: 'FinOps سحابي', en: 'Cloud FinOps'},
    optimizationImpact: {
      category: 'finops',
      metricTitle: {ar: 'تكلفة الحوسبة والأقراص الشهرية', en: 'Compute + EBS + S3 Monthly Spend'},
      beforeLabel: {ar: 'x86 On-Demand + أقراص GP2 + S3 Standard', en: 'x86 On-Demand + GP2 EBS + Static S3'},
      afterLabel: {ar: 'Graviton ARM64 + Savings Plan + GP3 + Tiering', en: 'ARM64 Savings Plan + GP3 + S3 Tiering'},
      beforeValue: '$3,600 / mo',
      afterValue: '$1,980 / mo',
      improvementBadge: {ar: 'توفير 45% ($1,620/شهر)', en: '45% Instant Savings'},
      improvementPct: 45,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'أسرع 3 انتصارات FinOps في كل شركة',
          en: 'The Top 3 Zero-Risk Cloud FinOps Wins',
        },
        body: {
          ar: '1) تحويل EBS من gp2 إلى gp3 يتم أونلاين بدون أي توقف ويوفر 20% فوراً مع سرعة أعلى! 2) معالجات ARM64 (AWS Graviton / GCP Tau) تعطي أداءً أفضل بـ 20% وسعراً أقل بـ 20%؛ مع Compute Savings Plans يرتفع التوفير لـ 45%. 3) تفعيل S3 Intelligent-Tiering ينقل الملفات غير المفتوحة لطبقات أرخص بـ 70% تلقائياً.',
          en: '1) Modifying EBS volumes from gp2 to gp3 runs live with zero downtime and cuts storage cost 20% while decoupling IOPS. 2) Moving stateless containers to ARM64 Graviton + Savings Plans boosts price-performance ~40%. 3) S3 Intelligent-Tiering automatically moves cold objects to archive tiers.',
        },
      },
    ],
    nodes: [
      {
        id: 'arm',
        label: {ar: 'معالجات ARM64 Graviton', en: 'ARM64 Graviton + Savings'},
        sublabel: '40% Better Price/Perf',
        icon: 'memory',
        x: 130,
        y: 180,
        role: {ar: 'تشغل حاويات Multi-Arch (amd64/arm64) بتكلفة أقل.', en: 'Runs multi-arch containers faster at 20-40% lower cost.'},
        commonFailure: {ar: 'بناء صورة Docker لـ amd64 فقط فتفشل على ARM64.', en: 'Building single-arch images without buildx multi-platform.'},
      },
      {
        id: 'gp3',
        label: {ar: 'أقراص EBS GP3', en: 'Live EBS GP3 Volumes'},
        sublabel: '20% Cheaper · 3k IOPS',
        icon: 'storage',
        x: 420,
        y: 180,
        role: {ar: 'تفصل الـ IOPS عن الحجم وتوفر 20% مع تحديث فوري بلا Reboot.', en: 'Modifies live from gp2 with zero downtime, saving 20%.'},
        commonFailure: {ar: 'دفع ثمن قرص 1TB GP2 فقط للحصول على 3,000 IOPS.', en: 'Over-sizing GP2 GBs just to get baseline IOPS.'},
      },
      {
        id: 's3t',
        label: {ar: 'تخزين S3 المتدرج', en: 'S3 Intelligent-Tiering'},
        sublabel: 'Auto Cold Archive',
        icon: 'layers',
        x: 710,
        y: 180,
        role: {ar: 'يخفض تكلفة البيانات القديمة التي لا تُقرأ بعد 30 يوماً تلقائياً.', en: 'Automatically tiers cold objects to Infrequent/Archive storage.'},
        commonFailure: {ar: 'إبقاء بيتابايتات السجلات القديمة في S3 Standard.', en: 'Leaving 5-year-old backups on S3 Standard.'},
      },
    ],
    edges: [
      {id: 'e-a-g', from: 'arm', to: 'gp3', label: '45% Compute+EBS Cut'},
      {id: 'e-g-s', from: 'gp3', to: 's3t', label: 'Automated Tiering'},
    ],
    steps: [
      {
        id: 'fin-1',
        title: {ar: '1. تطبيق الثلاثي الذهبي لـ FinOps بلا توقف', en: '1. Apply Zero-Downtime FinOps Trifecta'},
        narration: {
          ar: 'بترقية GP2 → GP3 أونلاين وبناء صور Multi-Arch لـ Graviton وتفعيل S3 Tiering، تنخفض الفاتورة من $3,600 إلى $1,980.',
          en: 'Live gp2→gp3 migration, multi-arch Graviton pods, and S3 tiering cut monthly spend from $3,600 to $1,980.',
        },
        activeNodeIds: ['arm', 'gp3', 's3t'],
        activeEdgeIds: ['e-a-g', 'e-g-s'],
        nodeStatuses: {arm: 'healthy', gp3: 'healthy', s3t: 'healthy'},
        metrics: [
          {label: {ar: 'توفير EBS', en: 'EBS Savings'}, value: '20% (Zero Downtime)', tone: 'nominal'},
          {label: {ar: 'توفير إجمالي', en: 'Total Bill Cut'}, value: '45% ($1,620/mo)', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@cloud-cli:~$',
      missionTitle: {ar: 'ترقية قرص EBS إلى gp3 أونلاين بلا توقف', en: 'Migrate EBS Volume gp2 → gp3 Online'},
      scenarioContext: {
        ar: 'حوّل قرص قاعدة البيانات من gp2 إلى gp3 عبر AWS CLI دون إعادة تشغيل السيرفر.',
        en: 'Modify live EBS volume type from gp2 to gp3 with zero downtime.',
      },
      objectives: [
        {
          id: 'obj-gp3',
          instruction: {ar: 'نفّذ تحويل القرص إلى gp3 عبر aws ec2 modify-volume', en: 'Migrate EBS volume to gp3 online'},
          hintCommand: 'aws ec2 modify-volume --volume-id vol-0a1b2c3d --volume-type gp3',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['aws ec2 modify-volume'],
          marksObjective: 'obj-gp3',
          output: `VolumeModification:\n  VolumeId: vol-0a1b2c3d\n  ModificationState: modifying -> optimizing\n  TargetVolumeType: gp3 (3000 IOPS baseline, 20% lower monthly cost)`,
        },
      ],
    },
    blueprint: {
      filename: 'finops-storage.tf',
      language: 'hcl',
      summary: {
        ar: 'تحديد نوع gp3 وتفعيل S3 Intelligent-Tiering بشكل قياسي في Terraform.',
        en: 'Standardized gp3 EBS volume and S3 Intelligent-Tiering lifecycle rule.',
      },
      code: `resource "aws_ebs_volume" "db_data" {
  availability_zone = "eu-west-1a"
  size              = 200
  type              = "gp3"
  iops              = 3000
  throughput        = 125
}

resource "aws_s3_bucket_lifecycle_configuration" "tiering" {
  bucket = aws_s3_bucket.archives.id
  rule {
    id     = "auto-tier"
    status = "Enabled"
    transition {
      days          = 30
      storage_class = "INTELLIGENT_TIERING"
    }
  }
}`,
      highlights: [
        {
          lineRange: '4–6',
          title: {ar: 'تخصيص IOPS مستقل عن الحجم', en: 'Decoupled IOPS & Throughput'},
          explanation: {
            ar: 'تحصل على 3,000 IOPS حتى لقرص 100GB بدلاً من الاضطرار لشراء 1,000GB في gp2.',
            en: 'Get 3,000 IOPS on a small 100GB disk instead of over-provisioning 1TB on gp2.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-fin-1',
        question: {
          ar: 'ما الذي يجب إعداده في خط CI/CD قبل نقل عقد Kubernetes إلى معالجات AWS Graviton (ARM64)؟',
          en: 'What CI/CD adjustment is required before migrating Kubernetes nodes to ARM64 (Graviton)?',
        },
        options: [
          {ar: 'بناء صور Multi-Architecture (linux/amd64,linux/arm64) باستخدام docker buildx', en: 'Build multi-architecture container images (linux/amd64, linux/arm64) with docker buildx'},
          {ar: 'تحويل كل قواعد البيانات إلى SQLite', en: 'Switching databases to SQLite'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'بدون صورة تدعم arm64 سيفشل تشغيل الـ Pod على عقد Graviton بخطأ exec format error.',
          en: 'Single-arch amd64 binaries fail on ARM64 nodes with "exec format error"; buildx manifests solve this cleanly.',
        },
      },
    ],
  },
  {
    id: 'cloud-cdn-edge-opt',
    moduleId: 'cloud-architecture',
    number: '07.5',
    title: {
      ar: 'تحسين CDN و Edge Caching لتقليص حمل السيرفرات 80%',
      en: 'CDN Edge Caching & Origin Shield Optimization',
    },
    subtitle: {
      ar: 'ضبط ترويسات Cache-Control و stale-while-revalidate لتخفيف الضغط عن الباك-إند وقاعدة البيانات.',
      en: 'Tune Cache-Control, stale-while-revalidate, and Origin Shield to offload 80% of requests at the CDN edge.',
    },
    durationMin: 11,
    level: {ar: 'تسريع و FinOps', en: 'Speed & FinOps'},
    optimizationImpact: {
      category: 'speed',
      metricTitle: {ar: 'نسبة الكاش على الحافة وخفض تكلفة السيرفر', en: 'CDN Cache Hit Ratio & Origin Offload'},
      beforeLabel: {ar: 'بدون Cache-Control (كل طلب يصل للسيرفر)', en: 'No Cache Headers (0% Edge Hit)'},
      afterLabel: {ar: 's-maxage + stale-while-revalidate + Origin Shield', en: 'Edge Cache + SWR + Origin Shield (86% Hit)'},
      beforeValue: '240ms · 100% Origin Load',
      afterValue: '19ms · 14% Origin Load',
      improvementBadge: {ar: 'أسرع 12x · خفض 86% حمل', en: '12x Faster · 86% Origin Offload'},
      improvementPct: 86,
    },
    theoryBlocks: [
      {
        heading: {
          ar: 'الفرق بين max-age و s-maxage و stale-while-revalidate',
          en: 'Mastering Cache-Control for Dynamic APIs & Assets',
        },
        body: {
          ar: 's-maxage يتحكم في مدة بقاء الاستجابة داخل CDN Edge بينما max-age للمتصفح فقط. ومع إضافة stale-while-revalidate=300، يرد الـ CDN على المستخدم في 19ms بنسخة الكاش فوراً بينما يحدثها من الباك-إند في الخلفية! هذا يحمي قاعدة البيانات من الذروات المفاجئة ويقلل تكلفة السيرفرات بشدة.',
          en: 's-maxage governs shared CDN edge caches separately from browser max-age. Adding stale-while-revalidate lets the CDN serve instant 19ms cached responses while asynchronously refreshing from origin in the background—shielding databases from thundering herds.',
        },
      },
    ],
    nodes: [
      {
        id: 'edge',
        label: {ar: 'شبكة CDN Edge (86% Hit)', en: 'CDN Edge POPs'},
        sublabel: '19ms · SWR Enabled',
        icon: 'public',
        x: 120,
        y: 180,
        role: {ar: 'ترد على 86% من الطلبات من أقرب نقطة جغرافية للمستخدم.', en: 'Serves 86% of requests locally from nearest edge POP.'},
        commonFailure: {ar: 'وجود Set-Cookie على الردود العامة يكسر الكاش في أغلب CDNs.', en: 'Accidental Set-Cookie headers bypassing CDN cache.'},
      },
      {
        id: 'shield',
        label: {ar: 'درع Origin Shield', en: 'Origin Shield Layer'},
        sublabel: 'Collapse Cache Misses',
        icon: 'security',
        x: 420,
        y: 180,
        role: {ar: 'يجمع طلبات الـ Cache Miss من 50 مدينة في طلب واحد فقط للسيرفر.', en: 'Consolidates global POP misses into a single origin request.'},
        commonFailure: {ar: 'ضرب 50 POP للسيرفر في نفس اللحظة عند انتهاء TTL.', en: 'Global POP stampede when cache expires.'},
      },
      {
        id: 'origin',
        label: {ar: 'سيرفر الإنتاج (14% حمل)', en: 'Origin Cluster'},
        sublabel: '86% Offloaded',
        icon: 'dns',
        x: 710,
        y: 180,
        role: {ar: 'يعالج الطلبات الخاصة والمحدثة فقط بربع عدد السيرفرات.', en: 'Processes only uncacheable mutations and background refreshes.'},
        commonFailure: {ar: 'دفع تكلفة سيرفرات ضخمة لتوليد نفس الصفحة العامة مليون مرة.', en: 'Re-rendering identical public responses million times.'},
      },
    ],
    edges: [
      {id: 'e-e-s', from: 'edge', to: 'shield', label: '14% Cache Miss'},
      {id: 'e-s-o', from: 'shield', to: 'origin', label: 'Collapsed Fetch'},
    ],
    steps: [
      {
        id: 'cdn-1',
        title: {ar: '1. امتصاص 86% من الترافيك عند الحافة وتقليص حمل الـ Origin', en: '1. Offload 86% Traffic at Edge + Origin Shield'},
        narration: {
          ar: 'يرد الـ Edge في 19ms وتنخفض استعلامات قاعدة البيانات والـ Origin بنسبة 86%، مما يوفر تكلفة السيرفرات والـ Egress.',
          en: 'Edge POPs answer 86% of requests in 19ms; Origin Shield collapses remaining misses, cutting origin CPU 86%.',
        },
        activeNodeIds: ['edge', 'shield', 'origin'],
        activeEdgeIds: ['e-e-s', 'e-s-o'],
        nodeStatuses: {edge: 'healthy', shield: 'active', origin: 'healthy'},
        metrics: [
          {label: {ar: 'نسبة إصابة الكاش', en: 'Edge Hit Ratio'}, value: '86.4%', tone: 'nominal'},
          {label: {ar: 'السرعة العالمية', en: 'Edge Latency'}, value: '240ms → 19ms', tone: 'nominal'},
        ],
      },
    ],
    terminalLab: {
      promptUser: 'devops@workstation:~$',
      missionTitle: {ar: 'فحص ترويسات Cache-Control و x-cache من الـ Edge', en: 'Verify CDN Cache-Control & Hit Status'},
      scenarioContext: {
        ar: 'اختبر استجابة الـ CDN مرتين عبر curl -I لمراقبة الانتقال من MISS إلى HIT.',
        en: 'Inspect CDN Cache-Control and x-cache headers using curl.',
      },
      objectives: [
        {
          id: 'obj-cdn',
          instruction: {ar: 'افحص ترويسات الكاش لرابط المنتجات العام', en: 'Inspect CDN headers via curl -I'},
          hintCommand: 'curl -I https://cdn.shop.io/catalog.json',
        },
      ],
      virtualFiles: {},
      commands: [
        {
          match: ['curl -I https://cdn.shop.io/catalog.json', 'curl -I'],
          marksObjective: 'obj-cdn',
          output: `HTTP/2 200 \ncache-control: public, max-age=30, s-maxage=300, stale-while-revalidate=600\nx-cache: Hit from cloudfront\nage: 42`,
        },
      ],
    },
    blueprint: {
      filename: 'nginx-cache-headers.conf',
      language: 'nginx',
      summary: {
        ar: 'إعداد ترويسات الكاش الذكية في Nginx أو Express لحماية الـ Origin وتسريع الاستجابة.',
        en: 'CDN-optimized Cache-Control headers separating browser TTL from edge s-maxage.',
      },
      code: `location /api/public/ {
  add_header Cache-Control "public, max-age=30, s-maxage=300, stale-while-revalidate=600";
  proxy_hide_header Set-Cookie;
  proxy_pass http://backend_pool;
}`,
      highlights: [
        {
          lineRange: '2–3',
          title: {ar: 'حذف Set-Cookie وضبط SWR', en: 'Strip Cookies & Enable SWR'},
          explanation: {
            ar: 'إزالة Set-Cookie من المسارات العامة تضمن عدم تعطيل كاش الـ CDN بالخطأ.',
            en: 'Hiding Set-Cookie on public routes ensures CDN POPs cache responses safely.',
          },
        },
      ],
    },
    quiz: [
      {
        id: 'q-cdn-1',
        question: {
          ar: 'ما دور القيمة stale-while-revalidate=600 في ترويسة Cache-Control؟',
          en: 'What does stale-while-revalidate=600 do in a Cache-Control header?',
        },
        options: [
          {ar: 'تسمح للـ CDN بتقديم النسخة المخزنة فوراً رغم انتهاء عمرها بينما يجددها في الخلفية من الـ Origin', en: 'Lets the CDN return the cached response instantly while refreshing it asynchronously in the background'},
          {ar: 'تمسح الكاش من المتصفح كل 10 دقائق قسراً', en: 'Forces browser wipe every 10 minutes'},
        ],
        correctIndex: 0,
        explanation: {
          ar: 'المستخدم يحصل دائماً على سرعة فائقة (0ms origin wait) دون تحميل السيرفر طلبات متزامنة.',
          en: 'Eliminates user-facing cache-miss latency spikes while protecting origin servers from bursts.',
        },
      },
    ],
  },
];

import {LessonDeepGuide} from '../models/devops.model';

export const DEEP_GUIDES_PART_4: Record<string, LessonDeepGuide> = {
  'aws-iam-irsa-oidc': {
    mindMap: {
      rootTitle: {ar: 'هوية AWS IAM و Pod Identity و GitHub OIDC', en: 'AWS IAM Federation: Pod Identity, IRSA & OIDC'},
      rootSubtitle: {ar: 'إدارة الصلاحيات بشهادات STS مؤقتة بدون مفاتيح ثابتة', en: 'Ephemeral STS credentials across pods and CI runners'},
      branches: [
        {
          id: 'aws-iam-eval',
          title: {ar: 'سلم التقييم: Explicit Deny > Allow > Implicit Deny', en: 'IAM Policy Evaluation Order'},
          tone: 'rose',
          icon: 'gavel',
          summary: {ar: 'أثناء المقابلات، تذكر دائماً أن SCP و Permission Boundary يحددان السقف الأعلى قبل Identity Policy.', en: 'SCPs and Permission Boundaries form hard ceilings; any explicit Deny overrides every Allow.'},
          children: [
            {
              id: 'aws-iam-scp',
              label: {ar: 'Service Control Policies (SCP) و Boundary', en: 'SCPs & Permission Boundaries'},
              detail: {ar: 'الصلاحية الفعلية هي التقاطع بين SCP + Permission Boundary + Identity Policy (وليس الاتحاد).', en: 'Effective permission is the intersection of SCP, Boundary, and Identity Policy.'},
              commandSnippet: 'aws iam simulate-principal-policy --policy-source-arn <role-arn> --action-names s3:PutObject',
            },
          ],
        },
        {
          id: 'aws-iam-pod-id',
          title: {ar: 'EKS Pod Identity مقابل IRSA التقليدي', en: 'EKS Pod Identity vs Legacy IRSA'},
          tone: 'emerald',
          icon: 'verified_user',
          summary: {ar: 'EKS Pod Identity يغني عن إنشاء OIDC Provider لكل عنقود ويسهّل مشاركة الأدوار عبر عناقيد متعددة.', en: 'Pod Identity removes per-cluster OIDC providers and supports cross-cluster role reuse.'},
          children: [
            {
              id: 'aws-iam-tags',
              label: {ar: 'ABAC عبر Session Tags (sts:TagSession)', en: 'ABAC Session Tag Enforcement'},
              detail: {ar: 'يحقن Pod Identity وسوم العنقود والـ Namespace تلقائياً فتكتب سياسة واحدة تخدم عشرات الفرق بأمان.', en: 'Automatically tags STS sessions with cluster/namespace attributes for scalable ABAC policies.'},
              pitfallNote: {ar: 'لا تترك صلاحيات IAM واسعة على EC2 Node Instance Profile وإلا استغلها أي Pod عبر IMDS.', en: 'Never put app S3/DB permissions on the EC2 node profile.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-aws-iam-ar',
        channel: 'Mohamed Radwan / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'AWS IAM & EKS IRSA من الصفر للإنتاج بالعربي', en: 'AWS IAM, STS & IRSA Deep Dive in Arabic'},
        analogyTitle: {ar: 'تصريح دخول مؤقت لغرفة الخزنة بدل نسخة مفتاح دائمة', en: 'Temporary Keycard Per Worker vs Master Building Key'},
        analogyBody: {ar: 'إعطاء EC2 Node صلاحية S3 يشبه ترك مفتاح الخزنة العام مع حارس البوابة ليأخذه أي موظف! بينما Pod Identity يعطي موظف الفواتير وحده بطاقة إلكترونية تنتهي خلال ساعة وتفتح رف الفواتير فقط.', en: 'Node-level IAM gives every tenant pod the building master key. Pod Identity grants each ServiceAccount an hourly badge scoped strictly to its own shelf.'},
        keyTakeaways: [
          {ar: 'فعّل IMDSv2 مع hop-limit=1 على عقد EKS لمنع وصول الحاويات لبيانات العقدة.', en: 'Enforce IMDSv2 hop-limit=1 on EKS nodes to block pod access to node instance metadata.'},
          {ar: 'استخدم GitHub OIDC مع aws-actions/configure-aws-credentials بدل Secrets.', en: 'Authenticate GitHub Actions via OIDC instead of long-lived AWS keys.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+IAM+STS+IRSA+arabic',
      },
      {
        id: 'yt-aws-iam-en',
        channel: 'Abhishek Veeramalla / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'AWS DevOps Zero to Hero — IAM Federation & Pod Identity', en: 'AWS DevOps Zero to Hero — IAM Federation & Pod Identity'},
        analogyTitle: {ar: 'مبدأ التقاطع الهندسي بين SCP و Identity Policy', en: 'The IAM Policy Intersection Rule'},
        analogyBody: {ar: 'حتى لو منحت المطور AdministratorAccess، إذا منع Organization SCP إنشاء مثيلات GPU أو إيقاف CloudTrail فسيظهر Explicit Deny فوري.', en: 'Even AdministratorAccess cannot bypass an Organization SCP or Permission Boundary ceiling.'},
        keyTakeaways: [
          {ar: 'راقب AccessDenied باستخدام IAM Policy Simulator و CloudTrail.', en: 'Debug complex AccessDenied errors with IAM Policy Simulator and CloudTrail.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+EKS+Pod+Identity+vs+IRSA',
      },
    ],
    studyArticles: [
      {
        id: 'art-aws-iam-1',
        title: {ar: 'المقال الأول: التحقق من الهوية المؤقتة STS وربط Pod Identity', en: 'Article 1: Auditing Ephemeral STS Identities & Pod Bindings'},
        tone: 'blue',
        icon: 'badge',
        readingMin: 4,
        deepExplanation: {ar: 'أول خطوة عند أي خطأ AccessDenied هي التأكد من الـ ARN الفعلي الذي يحمله التطبيق أو خط الـ CI ثم مراجعة ارتباطه في EKS.', en: 'Always verify the active assumed-role ARN before modifying policies.'},
        bulletPoints: [
          {ar: 'تحقق من UserId و Arn عبر sts get-caller-identity.', en: 'Confirm assumed-role ARN and session name via STS.'},
        ],
        doDontPair: {
          wrongApproach: {ar: 'تخزين AWS_SECRET_ACCESS_KEY داخل Kubernetes Secret.', en: 'Storing static AWS_SECRET_ACCESS_KEY inside Kubernetes Secrets.'},
          rightApproach: {ar: 'ربط ServiceAccount بدور IAM عبر EKS Pod Identity.', en: 'Binding ServiceAccount to IAM Role via EKS Pod Identity.'},
        },
        annotatedCommand: {
          id: 'cmd-aws-iam-1',
          title: {ar: 'تدقيق الهوية الحالية وفحص ربط Pod Identity', en: 'Verify STS Assumed Role & EKS Pod Identity Association'},
          context: {ar: 'يتأكد من الجلسة النشطة وارتباط حساب الخدمة في العنقود.', en: 'Validates STS token identity and cluster binding.'},
          expectedInsight: {ar: 'كشف أي خطأ في اسم Namespace أو الدور فوراً.', en: 'Confirms namespace, service account, and target IAM Role.'},
          lines: [
            {
              lineNumber: 1,
              rawLine: 'aws sts get-caller-identity --output json',
              role: 'core',
              explanation: {ar: 'يعرض Account ID والـ ARN الفعلي للجلسة المؤقتة الحالية.', en: 'Prints the exact Account ID and assumed-role ARN.'},
              tokens: [
                {text: 'aws sts', role: 'command', meaning: {ar: 'عميل خدمة AWS Security Token Service', en: 'AWS STS CLI module'}},
                {text: 'get-caller-identity', role: 'target', meaning: {ar: 'استعلام الهوية الفعلي دون الحاجة لصلاحيات خاصة', en: 'Fetches active caller ARN safely'}},
              ],
            },
            {
              lineNumber: 2,
              rawLine: 'aws eks list-pod-identity-associations --cluster-name prod-eks',
              role: 'verify',
              explanation: {ar: 'يسرد جميع ارتباطات Pod Identity داخل العنقود.', en: 'Lists every ServiceAccount-to-IAM-Role association in the cluster.'},
            },
          ],
        },
      },
      {
        id: 'art-aws-iam-2',
        title: {ar: 'المقال الثاني: محاكاة سياسات IAM قبل النشر للإنتاج', en: 'Article 2: Simulating IAM Policies Before Production Rollout'},
        tone: 'violet',
        icon: 'policy',
        readingMin: 3,
        deepExplanation: {ar: 'أداة simulate-principal-policy تختبر هل مسموح للدور تنفيذ s3:PutObject أو kms:Decrypt دون تجربة عمياء في الإنتاج.', en: 'simulate-principal-policy evaluates exact allow/deny outcomes offline.'},
        bulletPoints: [
          {ar: 'تكشف مباشرةً أي Explicit Deny مخفي في Resource Policy أو SCP.', en: 'Reveals hidden explicit denies across boundaries and SCPs.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-iam-2',
          title: {ar: 'اختبار صلاحية الكتابة المشفرة على S3', en: 'Simulate s3:PutObject Permission Evaluation'},
          context: {ar: 'يفحص قرار AWS قبل تطبيق الكود.', en: 'Tests IAM decision before rolling out workloads.'},
          expectedInsight: {ar: 'ضمان مبدأ Least Privilege بلا تخمين.', en: 'Confirms least-privilege compliance deterministically.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:role/billing-role --action-names s3:PutObject', role: 'flag', explanation: {ar: 'يحاكي القرار الفعلي لصلاحية الدور على الإجراء المطلوب.', en: 'Evaluates effective IAM decision for the target action.'}},
          ],
        },
      },
      {
        id: 'art-aws-iam-3',
        title: {ar: 'المقال الثالث: مراجعة Cross-Account CI/CD باستخدام AssumeRole', en: 'Article 3: Cross-Account CI/CD Deployment via AssumeRole'},
        tone: 'emerald',
        icon: 'swap_horiz',
        readingMin: 4,
        deepExplanation: {ar: 'في الشركات الكبرى، يقع Pipeline في حساب Shared Services وينشر إلى حسابات Dev و Staging و Prod المعزولة عبر sts:AssumeRole مع ExternalId.', en: 'Enterprise orgs isolate CI runners in a tooling account and assume scoped roles into target environment accounts.'},
        bulletPoints: [
          {ar: 'عزل الفوترة والانفجار الأمني (Blast Radius) بين حسابات البيئة.', en: 'Separates billing and security blast radius per AWS account.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-iam-3',
          title: {ar: 'طلب جلسة مؤقتة لدور في حساب الإنتاج', en: 'Assume Target Account Deployment Role'},
          context: {ar: 'يستخدمه خط CI للنشر في حساب منفصل.', en: 'Acquires temporary credentials in target AWS account.'},
          expectedInsight: {ar: 'التنقل الآمن بين حسابات المؤسسة بدون مفاتيح.', en: 'Enables multi-account GitOps/CI without static keys.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws sts assume-role --role-arn arn:aws:iam::999888777666:role/prod-deployer --role-session-name gh-deploy-42', role: 'core', explanation: {ar: 'يعيد مفاتيح جلسة مؤقتة مقترنة باسم الجلسة للتدقيق في CloudTrail.', en: 'Issues temporary session credentials tagged with CI run name for CloudTrail.'}},
          ],
        },
      },
    ],
  },
  'aws-vpc-privatelink': {
    mindMap: {
      rootTitle: {ar: 'شبكات AWS VPC: Multi-AZ و Transit Gateway و PrivateLink', en: 'AWS Networking: Transit Gateway & PrivateLink'},
      rootSubtitle: {ar: 'عزل الإنتاج وخفض تكلفة NAT Gateway بنسبة 83%', en: 'Zero-Internet Private Backbone & NAT Cost Optimization'},
      branches: [
        {
          id: 'aws-vpc-ep',
          title: {ar: 'Gateway Endpoint مقابل Interface PrivateLink', en: 'Gateway vs Interface VPC Endpoints'},
          tone: 'emerald',
          icon: 'savings',
          summary: {ar: 'Gateway Endpoint مجاني لـ S3 و DynamoDB؛ Interface PrivateLink ينشئ ENI بـ IP خاص لـ ECR و Secrets Manager.', en: 'Gateway Endpoints are free for S3/DynamoDB; PrivateLink Interface Endpoints create private ENIs for ECR/KMS.'},
          children: [
            {
              id: 'aws-vpc-ecr-s3',
              label: {ar: 'لماذا يحتاج سحب ECR كلا النوعين معاً؟', en: 'Why Private ECR Pulls Need Both Endpoints'},
              detail: {ar: 'طبقة التحكم والمصادقة تمر عبر ecr.api و ecr.dkr (Interface)، بينما طبقات الصورة الفعلية تُحمل من S3 (Gateway)!', en: 'ECR auth hits ecr.api/dkr Interface endpoints, while image blobs download from S3 via Gateway Endpoint.'},
            },
          ],
        },
        {
          id: 'aws-vpc-tgw',
          title: {ar: 'Transit Gateway لتوسيع الشبكة عبر 50+ VPC', en: 'Transit Gateway Hub-and-Spoke Scale'},
          tone: 'blue',
          icon: 'hub',
          summary: {ar: 'يوفر Transit Gateway توجيه Layer 3 مركزي عبر الحسابات و Direct Connect مع Route Tables معزولة.', en: 'Centralizes cross-VPC routing and Direct Connect with isolated TGW route domains.'},
          children: [
            {
              id: 'aws-vpc-cidr',
              label: {ar: 'منع تداخل CIDR عبر AWS IPAM', en: 'CIDR Governance with AWS IPAM'},
              detail: {ar: 'خطط شرائح /16 متباعدة (10.10.0.0/16، 10.11.0.0/16) منذ اليوم الأول.', en: 'Allocate non-overlapping /16 blocks per VPC upfront.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-aws-vpc-ar',
        channel: 'Mohamed Radwan / Free4arab',
        channelLang: 'AR',
        seriesTitle: {ar: 'تصميم شبكات AWS للمؤسسات: VPC Peering vs Transit Gateway', en: 'Enterprise AWS VPC Peering vs Transit Gateway in Arabic'},
        analogyTitle: {ar: 'محور المطار المركزي بدل رحلات مباشرة بين كل مدينتين', en: 'Central Hub Airport vs Direct Point-to-Point Flights'},
        analogyBody: {ar: 'VPC Peering يشبه ربط كل مدينتين بخط طيران مباشر، وهو لا يدعم Transitive Routing (A->B->C). Transit Gateway يعمل كمطار محوري يربط عشرات الـ VPCs والشركة الأم بكفاءة.', en: 'VPC Peering is non-transitive full-mesh chaos at 20+ VPCs. Transit Gateway acts as a central hub routing cleanly across accounts and Direct Connect.'},
        keyTakeaways: [
          {ar: 'أضف S3 Gateway Endpoint في كل VPC منذ الدقيقة الأولى لأنه مجاني تماماً.', en: 'Always provision an S3 Gateway Endpoint in every VPC—it costs $0.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+Transit+Gateway+PrivateLink+arabic',
      },
      {
        id: 'yt-aws-vpc-en',
        channel: 'ByteByteGo / Hussein Nasser',
        channelLang: 'EN',
        seriesTitle: {ar: 'How AWS PrivateLink & NAT Gateways Actually Work', en: 'AWS PrivateLink, VPC Endpoints & NAT Cost Optimization'},
        analogyTitle: {ar: 'الممر السري داخل مبنى AWS نفسه', en: 'The Private Hyperplane Tunnel'},
        analogyBody: {ar: 'بدون PrivateLink، خروج حاوية لسحب صورة ECR قد يدور عبر الإنترنت العام ويحاسب بـ NAT Data Processing. مع PrivateLink تبقى الحزم داخل شبكة AWS.', en: 'PrivateLink keeps service-to-service traffic inside AWS Hyperplane without public IPs or NAT egress fees.'},
        keyTakeaways: [
          {ar: 'فعّل VPC Flow Logs مع Athena عند تتبع أي حزمة مسقطة.', en: 'Use VPC Flow Logs + Reachability Analyzer for silent packet drops.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+PrivateLink+VPC+Endpoints+NAT+cost',
      },
    ],
    studyArticles: [
      {
        id: 'art-aws-vpc-1',
        title: {ar: 'المقال الأول: تدقيق VPC Endpoints لخفض فاتورة NAT Gateway', en: 'Article 1: Auditing VPC Endpoints to Cut NAT Spend'},
        tone: 'emerald',
        icon: 'lan',
        readingMin: 4,
        deepExplanation: {ar: 'التأكد من تفعيل PrivateDnsEnabled على نقاط النهاية الخاصة بـ ECR و SSM و KMS يضمن عدم تسرب الترافيك إلى NAT Gateway.', en: 'Verifies both Gateway and PrivateLink Interface endpoints are active with Private DNS enabled.'},
        bulletPoints: [
          {ar: 'تأكد من ارتباط Route Tables الخاصة بـ Private Subnets بنقطة S3.', en: 'Confirm every private route table includes the S3 Gateway Endpoint prefix.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-vpc-1',
          title: {ar: 'فحص حالة VPC Endpoints وإعداد Private DNS', en: 'Audit Active VPC Endpoints & Private DNS'},
          context: {ar: 'يستعرض النقاط النشطة وحالتها.', en: 'Inspects Gateway and Interface endpoints via CLI.'},
          expectedInsight: {ar: 'تحقق سريع من مسار ECR و S3 الداخلي.', en: 'Confirms private routing for ECR and S3.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-vpc-endpoints --query "VpcEndpoints[].{Service:ServiceName,Type:VpcEndpointType,DNS:PrivateDnsEnabled}"', role: 'core', explanation: {ar: 'يسرد كل Endpoint ونوعه وهل Private DNS مفعل.', en: 'Displays endpoint service, type, and Private DNS status.'}},
          ],
        },
      },
      {
        id: 'art-aws-vpc-2',
        title: {ar: 'المقال الثاني: مراجعة مرفقات Transit Gateway وجداول التوجيه', en: 'Article 2: Auditing Transit Gateway VPC Attachments'},
        tone: 'blue',
        icon: 'hub',
        readingMin: 3,
        deepExplanation: {ar: 'فصل بيئة Prod عن Non-Prod داخل Transit Gateway Route Tables يمنع وصول خادم تجربة إلى قاعدة بيانات الإنتاج.', en: 'Isolate Prod vs Non-Prod TGW route tables to prevent accidental lateral reachability.'},
        bulletPoints: [
          {ar: 'استخدم Appliance Mode عند تمرير الترافيك عبر Firewall مركزي.', en: 'Enable Appliance Mode when routing through stateful inspection firewalls.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-vpc-2',
          title: {ar: 'عرض ارتباطات Transit Gateway الفعالة', en: 'List Transit Gateway Attachments'},
          context: {ar: 'يتحقق من حالة الارتباط بين الشبكات.', en: 'Audits connected VPCs on the Transit Gateway hub.'},
          expectedInsight: {ar: 'ضمان سلامة التوجيه المركزي.', en: 'Verifies active cross-VPC routing topology.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-transit-gateway-attachments --output table', role: 'verify', explanation: {ar: 'يعرض جدولاً بكل VPC متصل وحالته.', en: 'Lists attached VPCs, Transit Gateway IDs, and attachment states.'}},
          ],
        },
      },
      {
        id: 'art-aws-vpc-3',
        title: {ar: 'المقال الثالث: استكشاف الحزم المفقودة بـ VPC Reachability Analyzer', en: 'Article 3: Debugging Blocked Flows with Reachability Analyzer'},
        tone: 'violet',
        icon: 'troubleshoot',
        readingMin: 3,
        deepExplanation: {ar: 'يختصر ساعات من البحث اليدوي بين Security Groups و NACLs و Route Tables في 30 ثانية بتحديد القاعدة المانعة بدقة.', en: 'Models network topology end-to-end to identify the exact SG, NACL, or route drop.'},
        bulletPoints: [
          {ar: 'تذكر أن NACL Stateless ويتطلب سماح Ephemeral Ports (1024-65535).', en: 'Remember stateless NACLs require explicit outbound ephemeral ports.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-vpc-3',
          title: {ar: 'إنشاء تحليل مسار شبكة بين نقطتين', en: 'Describe Network Insights Paths'},
          context: {ar: 'يوضح مسار الحزم المتوقع بين التطبيق وقاعدة البيانات.', en: 'Inspects saved Reachability Analyzer path traces.'},
          expectedInsight: {ar: 'إثبات رياضى لسلامة قواعد الشبكة.', en: 'Deterministic network reachability proof.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-network-insights-paths', role: 'core', explanation: {ar: 'يعرض المسارات المسجلة للتحليل الشبكي.', en: 'Lists configured source-to-destination Reachability paths.'}},
          ],
        },
      },
    ],
  },
  'aws-eks-karpenter': {
    mindMap: {
      rootTitle: {ar: 'Amazon EKS: VPC CNI و ALB Controller و Karpenter', en: 'Amazon EKS Internals & Karpenter FinOps'},
      rootSubtitle: {ar: 'تجاوز سقف الـ ENI وتقليص فاتورة العقد بنسبة 55%', en: 'Scaling dense pods and slashing compute waste'},
      branches: [
        {
          id: 'eks-cni-branch',
          title: {ar: 'معمارية VPC CNI و Prefix Delegation', en: 'VPC CNI Prefix Delegation (/28)'},
          tone: 'blue',
          icon: 'lan',
          summary: {ar: 'كل Pod يحصل على IP أصيل من الـ VPC مما يلغي طبقة Overlay الإضافية، و /28 Prefix يحل مشكلة نفاد المنافذ.', en: 'Native VPC IPs remove overlay overhead while /28 prefix blocks unlock 110 pods per node.'},
          children: [
            {
              id: 'eks-warm',
              label: {ar: 'ضبط WARM_IP_TARGET لحفظ عناوين الـ Subnet', en: 'Tuning WARM_PREFIX_TARGET'},
              detail: {ar: 'لا تحجز العقدة شرائح زائدة دون حاجة فينضب نطاق Subnet.', en: 'Avoid over-reserving unused /28 prefixes in tight subnets.'},
            },
          ],
        },
        {
          id: 'eks-karp-branch',
          title: {ar: 'Karpenter مقابل Cluster Autoscaler', en: 'Karpenter vs Cluster Autoscaler'},
          tone: 'emerald',
          icon: 'auto_awesome',
          summary: {ar: 'Karpenter يتواصل مع EC2 Fleet API مباشرة بلا انتظار ASG، ويدمج العقد الخاملة تلقائياً.', en: 'Karpenter launches right-sized EC2 instances directly in ~42s and consolidates idle nodes.'},
          children: [
            {
              id: 'eks-pdb',
              label: {ar: 'حماية الخدمات بـ PodDisruptionBudget', en: 'Protecting Rollouts with PDB'},
              detail: {ar: 'امنَع Karpenter من إخلاء آخر نسخة حيّة عبر minAvailable: 1 في PDB.', en: 'Always pair Karpenter consolidation with PodDisruptionBudgets.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-aws-eks-ar',
        channel: 'Abd AbuGhazaleh / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Amazon EKS بالكامل: العقد والشبكات و Load Balancer', en: 'Complete Amazon EKS Networking & Scaling in Arabic'},
        analogyTitle: {ar: 'تفصيل الغرف حسب عدد الضيوف بدل حجز فندق موحد الحجم', en: 'Custom-Fit Fleet vs Fixed-Size Bus Schedules'},
        analogyBody: {ar: 'Cluster Autoscaler يضطر لطلب حافلة ثابتة الحجم من موقف ASG، أما Karpenter فيطلب السيارة الأنسب لعدد الركاب في اللحظة نفسها ويدمج الركاب المتفرقين فور هدوء الزحام.', en: 'Cluster Autoscaler waits on rigid ASG templates; Karpenter acts like an instant dispatcher picking optimal Spot/On-Demand shapes.'},
        keyTakeaways: [
          {ar: 'تفعيل Prefix Delegation إلزامي قبل تشغيل أحمال كثيفة على EKS.', en: 'Enable VPC CNI Prefix Delegation before scaling dense microservices on EKS.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Amazon+EKS+Karpenter+VPC+CNI+arabic',
      },
      {
        id: 'yt-aws-eks-en',
        channel: 'Bret Fisher / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'EKS Karpenter & ALB IP Target Mode Deep Dive', en: 'EKS Karpenter Consolidation & ALB IP Mode'},
        analogyTitle: {ar: 'توصيل المطار لباب الشقة مباشرة عبر IP Mode', en: 'ALB IP Mode Direct Pod Delivery'},
        analogyBody: {ar: 'في NodePort Mode قد تقفز الحزمة بين عقدتين قبل الوصول للـ Pod، أما في ALB Target-Type: IP فيرسل الـ Load Balancer الترافيك مباشرة لـ Pod IP.', en: 'ALB IP mode eliminates extra kube-proxy node hops by targeting pod ENI IPs directly.'},
        keyTakeaways: [
          {ar: 'ضع دوماً NodePool منفصل أو do-not-disrupt للـ Stateful workloads.', en: 'Annotate critical stateful pods with karpenter.sh/do-not-disrupt when needed.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Karpenter+AWS+EKS+deep+dive',
      },
    ],
    studyArticles: [
      {
        id: 'art-aws-eks-1',
        title: {ar: 'المقال الأول: ربط kubeconfig وتدقيق إضافة VPC CNI', en: 'Article 1: Connecting to EKS & Auditing VPC CNI Prefix Mode'},
        tone: 'blue',
        icon: 'settings_ethernet',
        readingMin: 4,
        deepExplanation: {ar: 'يتحقق هذا التسلسل من سياق kubeconfig ثم يتأكد من تفعيل Prefix Delegation على aws-node لمنع خطأ TooManyPods أو فشل تخصيص IP.', en: 'Verifies kubeconfig context and confirms ENABLE_PREFIX_DELEGATION on aws-node.'},
        bulletPoints: [
          {ar: 'لاحظ قيمة WARM_PREFIX_TARGET لتوازن سرعة التوسع مع استهلاك IPs.', en: 'Tune WARM_PREFIX_TARGET=1 for predictable subnet usage.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-eks-1',
          title: {ar: 'تحديث kubeconfig وفحص متغيرات aws-node', en: 'Connect EKS & Inspect VPC CNI Environment'},
          context: {ar: 'فحص سياق الاتصال وسعة IPs على العنقود.', en: 'Audits cluster auth and VPC CNI prefix configuration.'},
          expectedInsight: {ar: 'ضمان قدرة العقد على استيعاب 110 Pods.', en: 'Verifies high pod density readiness.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws eks update-kubeconfig --name prod-eks --region eu-west-1', role: 'setup', explanation: {ar: 'يضبط المصادقة عبر AWS IAM داخل ملف kubeconfig.', en: 'Configures kubectl IAM token authentication for prod-eks.'}},
            {lineNumber: 2, rawLine: 'kubectl set env daemonset aws-node -n kube-system --list', role: 'verify', explanation: {ar: 'يعرض متغيرات الشبكة الحالية على حاويات CNI.', en: 'Prints live aws-node environment flags.'}},
          ],
        },
      },
      {
        id: 'art-aws-eks-2',
        title: {ar: 'المقال الثاني: مراقبة Karpenter NodeClaims ووفر Spot', en: 'Article 2: Monitoring Karpenter NodeClaims & Spot Savings'},
        tone: 'emerald',
        icon: 'savings',
        readingMin: 4,
        deepExplanation: {ar: 'عند ظهور Pending Pods، ينشئ Karpenter كائن NodeClaim ويختار نوع EC2 المثالي، ثم يظهر العقد في kubectl get nodeclaims.', en: 'NodeClaims reveal exact instance family, zone, capacity type (spot/on-demand), and launch speed.'},
        bulletPoints: [
          {ar: 'اربط Node Termination Handler أو EventBridge لالتقاط تنبيه Spot 2-minute.', en: 'Enable SQS interruption queue on Karpenter for graceful 2-min Spot drains.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-eks-2',
          title: {ar: 'فحص NodeClaims والـ Pending Pods في Karpenter', en: 'Inspect Karpenter NodeClaims & Disruption Logs'},
          context: {ar: 'مراقبة التوسع والدمج الفعلي للعقد.', en: 'Tracks live Karpenter provisioning and consolidation.'},
          expectedInsight: {ar: 'رؤية واضحة لتوزيع Spot vs On-Demand.', en: 'Confirms healthy multi-AZ Spot fleet provisioning.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get nodeclaims -o wide', role: 'core', explanation: {ar: 'يعرض نوع EC2 والمنطقة وحالة الجاهزية لكل عقدة.', en: 'Displays instance type, AZ, capacity type, and readiness.'}},
          ],
        },
      },
      {
        id: 'art-aws-eks-3',
        title: {ar: 'المقال الثالث: تدقيق تحديثات EKS والتحقق من ترقيات الإضافات', en: 'Article 3: Safe EKS Control Plane & Add-on Upgrades'},
        tone: 'violet',
        icon: 'upgrade',
        readingMin: 3,
        deepExplanation: {ar: 'في المقابلات تُسأل كثيراً عن خطة ترقية EKS Zero-Downtime: نتحقق من Deprecated APIs بـ kubent ثم نرقي Control Plane ثم Managed Add-ons ثم NodePools بالتدرج.', en: 'Safe EKS upgrades scan deprecated APIs first, upgrade control plane, bump add-ons (CoreDNS/kube-proxy/vpc-cni), then roll nodes.'},
        bulletPoints: [
          {ar: 'فعّل EKS Upgrade Insights قبل كل ترقية كبرى.', en: 'Run EKS Cluster Insights checks before bumping minor Kubernetes versions.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-eks-3',
          title: {ar: 'فحص إصدار الإضافات المدارة في EKS', en: 'List Installed EKS Managed Add-ons'},
          context: {ar: 'التأكد من توافق vpc-cni و coredns قبل الترقية.', en: 'Audits add-on versions prior to cluster upgrade.'},
          expectedInsight: {ar: 'منع تعارض الإضافات أثناء ترقية Kubernetes.', en: 'Prevents add-on incompatibilities during upgrades.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws eks list-addons --cluster-name prod-eks', role: 'verify', explanation: {ar: 'يعرض كل Add-ons المدارة عبر AWS في العنقود.', en: 'Lists EKS-managed addons attached to the cluster.'}},
          ],
        },
      },
    ],
  },
  'aws-codepipeline-codedeploy': {
    mindMap: {
      rootTitle: {ar: 'AWS CodePipeline & CodeDeploy Blue/Green', en: 'AWS Native CI/CD & Safe Rollouts'},
      rootSubtitle: {ar: 'تسريع CodeBuild بالكاش وأتمتة التراجع عبر CloudWatch Alarms', en: 'Layered build acceleration and alarm-gated Canary rollouts'},
      branches: [
        {
          id: 'aws-cb-cache',
          title: {ar: 'تسريع CodeBuild بـ S3 + Local Docker Cache', en: 'CodeBuild S3 & Docker Layer Caching'},
          tone: 'blue',
          icon: 'speed',
          summary: {ar: 'بيئة CodeBuild مؤقتة (Ephemeral)، لذا تفعيل LOCAL_DOCKER_LAYER_CACHE وكاش S3 لـ node_modules يقلص البناء 4 مرات.', en: 'Because CodeBuild spins fresh containers per run, S3 and Docker layer caching cut build times 4x.'},
          children: [
            {
              id: 'aws-cb-sha',
              label: {ar: 'وسم الصور بـ CODEBUILD_RESOLVED_SOURCE_VERSION', en: 'Commit SHA Image Tagging'},
              detail: {ar: 'لا تنشر أبداً بوسم latest وحده؛ احفظ SHA الدقيق في imagedefinitions.json.', en: 'Always tag ECR pushes with the resolved Git SHA.'},
            },
          ],
        },
        {
          id: 'aws-cd-canary',
          title: {ar: 'CodeDeploy Canary + Auto-Rollback', en: 'CodeDeploy Canary & Auto-Rollback'},
          tone: 'emerald',
          icon: 'verified',
          summary: {ar: 'تحويل 10% ترافيك أولاً مع ربط CloudWatch 5xx Alarm للتراجع التلقائي.', en: 'Shifts 10% canary traffic first while CloudWatch alarms guard rollback.'},
          children: [
            {
              id: 'aws-cd-hooks',
              label: {ar: 'استخدام Lifecycle Hooks في AppSpec', en: 'AppSpec Lifecycle Validation Hooks'},
              detail: {ar: 'تشغيل AfterAllowTestTraffic Lambda لاختبار البيئة الخضراء قبل وصول أي عميل.', en: 'Run smoke tests on green test-listener port before shifting production traffic.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-aws-cp-ar',
        channel: 'Mohamed Radwan / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح CodePipeline و CodeBuild و CodeDeploy عملياً بالعربي', en: 'AWS CodePipeline & CodeDeploy Blue/Green in Arabic'},
        analogyTitle: {ar: 'مسار فحص الطائرة قبل الإقلاع والمدرج الاحتياطي', en: 'Pre-Flight Test Runway & Instant Gate Switch'},
        analogyBody: {ar: 'في CodeDeploy Blue/Green يقف 10% من الركاب على البوابة الجديدة تحت مراقبة أجهزة الإنذار (CloudWatch)؛ إذا دق الجرس يعود الجميع للبوابة القديمة في ثانية واحدة!', en: 'CodeDeploy tests 10% traffic on the green target group while CloudWatch alarms watch error rates for instant rollback.'},
        keyTakeaways: [
          {ar: 'استخدم CodeConnections بدلاً من مفاتيح GitHub الشخصية المهجورة.', en: 'Connect GitHub via AWS CodeConnections rather than static PAT tokens.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+CodePipeline+CodeBuild+CodeDeploy+arabic',
      },
      {
        id: 'yt-aws-cp-en',
        channel: 'Abhishek Veeramalla / AWS Events',
        channelLang: 'EN',
        seriesTitle: {ar: 'Zero-Downtime ECS/EKS Deployments with CodeDeploy', en: 'AWS CodeBuild Speed & CodeDeploy Canary Patterns'},
        analogyTitle: {ar: 'كاش S3 هو ذاكرة الفاعلية في CodeBuild', en: 'CodeBuild Ephemeral Runners Need Explicit Cache'},
        analogyBody: {ar: 'بدون كاش، كل تشغيل في CodeBuild يعيد تحميل الإنترنت من الصفر. إضافة cache.paths مع ECR --cache-from تحوّل 16 دقيقة إلى 4 دقائق.', en: 'Enabling S3 dependency cache + local Docker layer cache slashes CodeBuild times up to 75%.'},
        keyTakeaways: [
          {ar: 'اربط EventBridge بحالة Pipeline لإرسال تنبيهات Slack لحظياً.', en: 'Stream CodePipeline state transitions to Slack via EventBridge.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+CodeBuild+CodeDeploy+Blue+Green',
      },
    ],
    studyArticles: [
      {
        id: 'art-aws-cp-1',
        title: {ar: 'المقال الأول: تتبع مراحل CodePipeline وتشخيص أسباب التوقف', en: 'Article 1: Tracing CodePipeline Stage Transitions'},
        tone: 'blue',
        icon: 'play_circle',
        readingMin: 3,
        deepExplanation: {ar: 'معرفة أي مرحلة فشلت ورمز التنفيذ (PipelineExecutionId) يختصر وقت التتبع عبر CloudWatch Logs الخاصة بـ CodeBuild.', en: 'get-pipeline-state pinpoints exact failed stage execution IDs and commit revisions.'},
        bulletPoints: [
          {ar: 'احفظ تقارير الاختبارات كـ CodeBuild Reports لمراجعتها تاريخياً.', en: 'Export JUnit/Trivy results as CodeBuild Report Groups.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-cp-1',
          title: {ar: 'استعراض حالة مراحل CodePipeline', en: 'Inspect CodePipeline Live Stage States'},
          context: {ar: 'مراقبة Source و Build و Deploy من الطرفية.', en: 'Checks stage execution status and commit revisions.'},
          expectedInsight: {ar: 'تحديد أي مرحلة عالقة أو فاشلة فوراً.', en: 'Instant CLI visibility into pipeline health.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws codepipeline get-pipeline-state --name prod-checkout-pipe', role: 'core', explanation: {ar: 'يعرض حالة كل مرحلة وروابط السجلات.', en: 'Returns stage transitions and action status.'}},
          ],
        },
      },
      {
        id: 'art-aws-cp-2',
        title: {ar: 'المقال الثاني: التحقق من نشر CodeDeploy Canary وخطط Rollback', en: 'Article 2: Auditing CodeDeploy Canary Shifts & Rollbacks'},
        tone: 'emerald',
        icon: 'swap_horiz',
        readingMin: 4,
        deepExplanation: {ar: 'أثناء النشر المتدرج، يوضح get-deployment النسبة الحالية للترافيك وحالة CloudWatch Alarms المرتبطة بالـ Deployment Group.', en: 'get-deployment monitors canary percentages and rollback alarm states live.'},
        bulletPoints: [
          {ar: 'اجعل فترة الخبز (Bake time) بعد 100% كافية لاكتشاف تسرب الذاكرة البطيء.', en: 'Keep Green/Blue termination wait long enough to allow instant traffic revert.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-cp-2',
          title: {ar: 'متابعة نشر Blue/Green Canary وحالة الإنذارات', en: 'Inspect Active CodeDeploy Canary Deployment'},
          context: {ar: 'متابعة تحويل الترافيك في الوقت الفعلي.', en: 'Tracks canary progress and alarm health.'},
          expectedInsight: {ar: 'تأكيد فاعلية الحماية التلقائية للتراجع.', en: 'Verifies automated CloudWatch rollback hooks.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws deploy get-deployment --deployment-id d-9X4K2L8P1', role: 'verify', explanation: {ar: 'يعرض استراتيجية التوجيه ونسبة الترافيك وحالة الـ Rollback.', en: 'Prints traffic shifting configuration and rollback state.'}},
          ],
        },
      },
      {
        id: 'art-aws-cp-3',
        title: {ar: 'المقال الثالث: تنفيذ تراجع طارئ أو إيقاف ترقية غير آمنة', en: 'Article 3: Executing Emergency Stop & Instant Rollback'},
        tone: 'rose',
        icon: 'undo',
        readingMin: 3,
        deepExplanation: {ar: 'عند رصد مشكلة وظيفية لم يلتقطها الـ Alarm، يوقف stop-deployment --auto-rollback-enabled تحويل الترافيك ويعيده للبيئة الزرقاء فوراً.', en: 'Manual emergency rollback stops traffic shifting immediately and restores the Blue target group.'},
        bulletPoints: [
          {ar: 'التراجع في ALB Blue/Green يتم خلال ثوانٍ بتبديل Listener Rules دون إعادة بناء.', en: 'Switching ALB target groups restores previous release in seconds without rebuilding images.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-cp-3',
          title: {ar: 'إيقاف النشر مع التراجع التلقائي الفوري', en: 'Stop Deployment & Trigger Immediate Rollback'},
          context: {ar: 'أمر إنقاذ الإنتاج عند رصد خلل أثناء Canary.', en: 'Emergency revert command during canary rollout.'},
          expectedInsight: {ar: 'استعادة الخدمة خلال ثوانٍ بأمان.', en: 'Restores 100% traffic to stable Blue fleet.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws deploy stop-deployment --deployment-id d-9X4K2L8P1 --auto-rollback-enabled', role: 'danger', explanation: {ar: 'يوقف النشر ويعيد الترافيك فوراً للنسخة المستقرة.', en: 'Halts rollout and rolls back traffic to Blue target group.'}},
          ],
        },
      },
    ],
  },
  'aws-cloudwatch-eventbridge': {
    mindMap: {
      rootTitle: {ar: 'AWS CloudWatch & EventBridge Automation', en: 'CloudWatch Insights & Event-Driven SRE'},
      rootSubtitle: {ar: 'تحليل أسباب الأعطال في ثوانٍ وخفض تكلفة السجلات 60%', en: 'Logs Insights queries, X-Ray tracing, and retention FinOps'},
      branches: [
        {
          id: 'aws-cw-finops',
          title: {ar: 'ضبط تكلفة CloudWatch Logs (Retention & S3 Archive)', en: 'CloudWatch Logs Retention FinOps'},
          tone: 'amber',
          icon: 'savings',
          summary: {ar: 'تجنب Never Expire؛ اضبط 14–30 يوماً في CloudWatch وانقل السجلات التاريخية إلى S3.', en: 'Replace default Never Expire retention with 14–30 day caps and S3 archival.'},
          children: [
            {
              id: 'aws-cw-emf',
              label: {ar: 'استخدام Embedded Metric Format (EMF)', en: 'Embedded Metric Format (EMF)'},
              detail: {ar: 'استخراج Metrics مخصصة من JSON Logs دون تشغيل وكيل إضافي مكلف.', en: 'Generate custom CloudWatch metrics straight from structured JSON logs.'},
            },
          ],
        },
        {
          id: 'aws-eb-heal',
          title: {ar: 'أتمتة SRE بـ EventBridge + Lambda', en: 'EventBridge + Lambda Auto-Remediation'},
          tone: 'emerald',
          icon: 'bolt',
          summary: {ar: 'تحويل تغيّر حالة Alarm أو تحذير Spot 2-min إلى استجابة تلقائية موثقة.', en: 'React automatically to CloudWatch alarms and EC2 Spot interruption notices.'},
          children: [
            {
              id: 'aws-eb-dlq',
              label: {ar: 'إرفاق SQS Dead-Letter Queue دائماً', en: 'SQS DLQ Safety Net'},
              detail: {ar: 'يمنع ضياع أحداث الأعطال إذا تعطلت دالة Lambda مؤقتاً.', en: 'Captures failed EventBridge target deliveries for replay.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-aws-cw-ar',
        channel: 'Mohamed Radwan / Elzero',
        channelLang: 'AR',
        seriesTitle: {ar: 'AWS CloudWatch & EventBridge للإصلاح التلقائي للمشاكل', en: 'AWS CloudWatch Insights & EventBridge in Arabic'},
        analogyTitle: {ar: 'غرفة الطوارئ المتصلة بجهاز الإنذار مباشرة', en: 'Direct Alarm-to-Runbook Reflex System'},
        analogyBody: {ar: 'بدلاً من استيقاظ المهندس الساعة 3 فجراً ليفحص أين المشكلة، يقرأ EventBridge الإنذار ويشغّل Lambda لتجمع آخر الأخطاء من Logs Insights وتعيد توازن الخدمة أو تفتح تذكرة مفصلة.', en: 'EventBridge acts as the nervous system turning CloudWatch alarm state changes into immediate Lambda diagnostic runbooks.'},
        keyTakeaways: [
          {ar: 'اطبع السجلات بصيغة JSON دائماً لتسهيل الاستعلام بـ Logs Insights.', en: 'Emit structured JSON logs so Logs Insights parses fields automatically.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+CloudWatch+Logs+Insights+EventBridge+arabic',
      },
      {
        id: 'yt-aws-cw-en',
        channel: 'Abhishek Veeramalla / Grafana Labs',
        channelLang: 'EN',
        seriesTitle: {ar: 'CloudWatch Container Insights, X-Ray & Cost Optimization', en: 'CloudWatch FinOps & Logs Insights Power Queries'},
        analogyTitle: {ar: 'دفع الفاتورة على الـ Ingestion لا الحفظ فقط', en: 'Mind Both Log Ingestion & Retention Costs'},
        analogyBody: {ar: 'إسكات سجلات 200 OK الصحية في Load Balancer/App يوفّر في Ingestion + Storage معاً، بينما تقليل Retention يوقف تراكم التخزين.', en: 'Filtering verbose health logs cuts ingestion spend while retention policies cap long-term storage.'},
        keyTakeaways: [
          {ar: 'اجمع X-Ray Trace ID داخل كل سجل خطأ لربط الـ Trace بالـ Log.', en: 'Include X-Ray Trace IDs inside structured error logs.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+CloudWatch+Logs+Insights+cost+optimization',
      },
    ],
    studyArticles: [
      {
        id: 'art-aws-cw-1',
        title: {ar: 'المقال الأول: كتابة استعلامات Logs Insights لعزل أعطال 5xx', en: 'Article 1: Isolating 5xx Spikes with Logs Insights'},
        tone: 'blue',
        icon: 'query_stats',
        readingMin: 4,
        deepExplanation: {ar: 'تستطيع لغة CloudWatch Logs Insights تلخيص ملايين السطور خلال ثانيتين باستخدام أنابيب filter و stats و sort.', en: 'Logs Insights pipes filter and aggregate millions of JSON log events in seconds.'},
        bulletPoints: [
          {ar: 'استخدم bin(5m) لرصد بداية ارتفاع الأخطاء بدقة.', en: 'Group error counts with bin(5m) to correlate with deploys.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-cw-1',
          title: {ar: 'استعلام Logs Insights لحساب أخطاء 5xx حسب المسار', en: 'Query 5xx Endpoints via Logs Insights CLI'},
          context: {ar: 'يركز فوراً على المسار المعطل أثناء الحادثة.', en: 'Pinpoints failing API routes during incidents.'},
          expectedInsight: {ar: 'تحديد نقطة الفشل خلال ثوانٍ.', en: 'Fast root-cause isolation across distributed logs.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws logs start-query --log-group-name /eks/prod/checkout --query-string "filter status >= 500 | stats count() by path"', role: 'core', explanation: {ar: 'يجمع أخطاء الخادم مصنفة حسب كل Route.', en: 'Aggregates server error counts grouped by request path.'}},
          ],
        },
      },
      {
        id: 'art-aws-cw-2',
        title: {ar: 'المقال الثاني: تطبيق سياسة الاحتفاظ FinOps على مجموعات السجلات', en: 'Article 2: Enforcing FinOps Log Retention Policies'},
        tone: 'amber',
        icon: 'savings',
        readingMin: 3,
        deepExplanation: {ar: 'تطبيق put-retention-policy يوقف نزيف الفاتورة على السجلات القديمة غير المستعملة في مجموعات EKS و Lambda.', en: 'Applying explicit retention caps immediately trims runaway CloudWatch storage spend.'},
        bulletPoints: [
          {ar: 'اجعل retention_in_days متغيراً إلزامياً في كل وحدة Terraform.', en: 'Require retention_in_days inside every Terraform log group module.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-cw-2',
          title: {ar: 'تحديد مدة الاحتفاظ بـ 30 يوماً', en: 'Enforce 30-Day Retention Policy'},
          context: {ar: 'إجراء FinOps مباشر على مجموعة السجلات.', en: 'Caps log retention window via AWS CLI.'},
          expectedInsight: {ar: 'خفض تكلفة التخزين 60% فوراً.', en: 'Eliminates infinite storage accumulation.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws logs put-retention-policy --log-group-name /eks/prod/checkout --retention-in-days 30', role: 'flag', explanation: {ar: 'يضبط حذف السجلات الأقدم من 30 يوماً تلقائياً.', en: 'Automatically expires log events older than 30 days.'}},
          ],
        },
      },
      {
        id: 'art-aws-cw-3',
        title: {ar: 'المقال الثالث: التحقق من قواعد EventBridge والربط بالإنذارات', en: 'Article 3: Auditing EventBridge Rules for Auto-Remediation'},
        tone: 'emerald',
        icon: 'bolt',
        readingMin: 3,
        deepExplanation: {ar: 'فحص قواعد EventBridge يتأكد من تفعيل الاستجابة التلقائية لأحداث CloudWatch Alarm و EC2 Spot warnings.', en: 'Verifies EventBridge rule patterns and targets for automated SRE runbooks.'},
        bulletPoints: [
          {ar: 'اختبر Event Patterns دائماً عبر aws events test-event-pattern قبل النشر.', en: 'Validate JSON event patterns with test-event-pattern before deploy.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-cw-3',
          title: {ar: 'عرض قواعد EventBridge والأهداف المرتبطة بها', en: 'List Active EventBridge Remediation Rules'},
          context: {ar: 'مراجعة أتمتة الطوارئ المفعلة في الحساب.', en: 'Audits enabled EventBridge automation rules.'},
          expectedInsight: {ar: 'ضمان عمل الاستجابة الآلية بلا انقطاع.', en: 'Confirms SRE automation rules are active.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws events list-rules --name-prefix sre-', role: 'verify', explanation: {ar: 'يعرض قواعد الأتمتة وحالتها (ENABLED).', en: 'Lists SRE automation rules and enabled state.'}},
          ],
        },
      },
    ],
  },
  'azure-entra-workload-identity': {
    mindMap: {
      rootTitle: {ar: 'أمن Azure: Entra Workload Identity & Key Vault CSI', en: 'Azure Workload Identity & Key Vault RBAC'},
      rootSubtitle: {ar: 'التخلص من Client Secrets و Service Principal القابلة للانتهاء', en: 'Federated OIDC authentication with zero static secrets'},
      branches: [
        {
          id: 'az-wi-oidc',
          title: {ar: 'Entra Federated Credential داخل AKS', en: 'Entra OIDC Federated Identity'},
          tone: 'emerald',
          icon: 'verified_user',
          summary: {ar: 'يربط User-Assigned Identity بحساب خدمة Kubernetes عبر OIDC بدون أي كلمة سر.', en: 'Binds User-Assigned Managed Identity directly to Kubernetes SA via OIDC subject match.'},
          children: [
            {
              id: 'az-wi-sub',
              label: {ar: 'صيغة Subject: system:serviceaccount:<ns>:<sa>', en: 'Exact Subject Claim Format'},
              detail: {ar: 'أي اختلاف في Namespace أو اسم الـ ServiceAccount يسبب خطأ AADSTS70021.', en: 'Namespace or SA name mismatch triggers AADSTS70021 token exchange failure.'},
            },
          ],
        },
        {
          id: 'az-kv-rbac',
          title: {ar: 'Key Vault Azure RBAC + CSI Autorotate', en: 'Key Vault Azure RBAC & CSI Sync'},
          tone: 'blue',
          icon: 'key',
          summary: {ar: 'استخدام Azure RBAC (Key Vault Secrets User) أفضل من Access Policies القديمة لتوحيد الحوكمة.', en: 'Prefer Azure RBAC over legacy Vault Access Policies for fine-grained auditing and IAM unity.'},
          children: [
            {
              id: 'az-kv-purge',
              label: {ar: 'تفعيل Soft Delete + Purge Protection في الإنتاج', en: 'Soft Delete & Purge Protection'},
              detail: {ar: 'يمنع الحذف النهائي العرضي أو التخريبي لأسرار ومفاتيح الإنتاج.', en: 'Guards production encryption keys and secrets against permanent deletion.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-az-id-ar',
        channel: 'Mohamed Radwan / Ahmed Elfakharany',
        channelLang: 'AR',
        seriesTitle: {ar: 'Azure DevOps AZ-400: شرح Managed Identity و Key Vault بالعربي', en: 'Azure Workload Identity & Key Vault AZ-400 in Arabic'},
        analogyTitle: {ar: 'جواز سفر بيومتري بدل كلمة سر مكتوبة على ورقة', en: 'Biometric Passport vs Sticky-Note Password'},
        analogyBody: {ar: 'كلمة سر Service Principal تشبه ورقة صالحة لسنة إذا نسيها الفريق توقف الإنتاج فجأة! أما Federated Workload Identity فتشبه البصمة البيومترية التي يتحقق منها Microsoft Entra ID تلقائياً بلا انتهاء.', en: 'Static Service Principal secrets expire and cause outages. Federated Workload Identity verifies pod identity directly through Microsoft Entra OIDC.'},
        keyTakeaways: [
          {ar: 'فعّل Azure RBAC permission model على كل Key Vault جديد.', en: 'Always choose Azure RBAC mode over legacy Access Policies on Key Vault.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Azure+Workload+Identity+Key+Vault+AKS+arabic',
      },
      {
        id: 'yt-az-id-en',
        channel: 'John Savill / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'Microsoft Entra Workload Identity & Key Vault CSI Deep Dive', en: 'John Savill — Azure Workload Identity & Federated Credentials'},
        analogyTitle: {ar: 'الثقة عبر المُصدِر OIDC Issuer دون نسخ مفاتيح', en: 'Cross-Boundary OIDC Trust Exchange'},
        analogyBody: {ar: 'تخبر Entra ID: "ثقي في توقيع عنقود AKS هذا عندما يكون الطالب هو payments-sa"، فتنتهي الحاجة لتدوير أسرار Docker أو Pipelines.', en: 'Entra ID trusts signed JWTs from AKS or Azure Pipelines OIDC issuers without storing secrets anywhere.'},
        keyTakeaways: [
          {ar: 'راقب تدوير الأسرار بالـ CSI Autorotate دون إعادة تشغيل الـ Pods.', en: 'Enable enableSecretRotation on AKS Key Vault CSI add-on.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=John+Savill+Azure+Workload+Identity',
      },
    ],
    studyArticles: [
      {
        id: 'art-az-id-1',
        title: {ar: 'المقال الأول: تدقيق Federated Credentials في Microsoft Entra ID', en: 'Article 1: Auditing Entra Federated Identity Credentials'},
        tone: 'emerald',
        icon: 'badge',
        readingMin: 4,
        deepExplanation: {ar: 'التأكد من صحة الـ Issuer URL وقيمة Subject هي خطوة التشخيص الأولى لأي فشل سحب أسرار في AKS.', en: 'Listing federated credentials exposes exact OIDC issuer and subject claims.'},
        bulletPoints: [
          {ar: 'تأكد من تطابق الجمهور Audience = api://AzureADTokenExchange.', en: 'Ensure audience stays api://AzureADTokenExchange.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-id-1',
          title: {ar: 'فحص ربط الهوية المدارة بحساب خدمة AKS', en: 'Inspect Entra Federated Credentials'},
          context: {ar: 'يتأكد من ربط الهوية بالـ Namespace الصحيح.', en: 'Validates OIDC subject alignment on User-Assigned Identity.'},
          expectedInsight: {ar: 'حل فوري لأخطاء مصادقة Entra ID.', en: 'Eliminates AADSTS70021 mismatch errors.'},
          lines: [
            {lineNumber: 1, rawLine: 'az identity federated-credential list --identity-name id-payments-aks -g rg-prod', role: 'core', explanation: {ar: 'يعرض الـ Issuer والـ Subject المسجلين للهوية.', en: 'Lists registered federated OIDC issuer and subject claims.'}},
          ],
        },
      },
      {
        id: 'art-az-id-2',
        title: {ar: 'المقال الثاني: مراجعة صلاحيات Azure RBAC على Key Vault', en: 'Article 2: Auditing Least-Privilege Key Vault RBAC'},
        tone: 'blue',
        icon: 'key',
        readingMin: 3,
        deepExplanation: {ar: 'يجب أن تحصل التطبيقات على دور Key Vault Secrets User (قراءة فقط) وليس Key Vault Administrator.', en: 'Grant workloads only Key Vault Secrets User, reserving Officer/Admin roles for platform engineers.'},
        bulletPoints: [
          {ar: 'تجنب منح صلاحية على مستوى Subscription إلا لفرق المنصة المركزية.', en: 'Scope RBAC assignments at vault or resource level, never subscription-wide for apps.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-id-2',
          title: {ar: 'فحص تعيينات الأدوار على خزنة الأسرار', en: 'List Key Vault RBAC Assignments'},
          context: {ar: 'تدقيق أمني لصلاحيات الوصول للأسرار.', en: 'Audits principals authorized to read production secrets.'},
          expectedInsight: {ar: 'التأكد من مبدأ أقل صلاحية.', en: 'Proves least-privilege RBAC posture.'},
          lines: [
            {lineNumber: 1, rawLine: 'az role assignment list --scope /subscriptions/000/resourceGroups/rg-prod/providers/Microsoft.KeyVault/vaults/kv-prod', role: 'verify', explanation: {ar: 'يسرد جميع المستخدمين والهويات وصلاحياتهم على الخزنة.', en: 'Lists every principal and RBAC role on the vault.'}},
          ],
        },
      },
      {
        id: 'art-az-id-3',
        title: {ar: 'المقال الثالث: التحقق من دقة تثبيت الأسرار داخل AKS CSI Driver', en: 'Article 3: Verifying Secrets Store CSI Driver Mounts'},
        tone: 'violet',
        icon: 'sync_lock',
        readingMin: 3,
        deepExplanation: {ar: 'يحمل Key Vault CSI الأسرار في مجلد tmpfs داخل الذاكرة، ويمكن متابعة حالتها عبر SecretProviderClassPodStatus.', en: 'SecretProviderClassPodStatus confirms live Key Vault CSI synchronization per pod.'},
        bulletPoints: [
          {ar: 'فحص Pod Status يظهر هل تم جلب الإصدار الأحدث من السر أم لا.', en: 'Check mounted secret versions directly from CSI status CRDs.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-id-3',
          title: {ar: 'مراجعة حالة مزامنة الأسرار من Key Vault', en: 'Inspect CSI SecretProviderClassPodStatus'},
          context: {ar: 'التحقق من نجاح سحب الأسرار لداخل الحاويات.', en: 'Verifies secret sync status inside Kubernetes namespace.'},
          expectedInsight: {ar: 'تأكيد عمل التدوير الآلي للأسرار.', en: 'Confirms live rotation sync without pod restarts.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get secretproviderclasspodstatus -n payments', role: 'verify', explanation: {ar: 'يعرض قائمة الأسرار المثبتة وإصداراتها لكل Pod.', en: 'Shows mounted Key Vault objects and versions per pod.'}},
          ],
        },
      },
    ],
  },
  'azure-vnet-agic-endpoints': {
    mindMap: {
      rootTitle: {ar: 'شبكات Azure: Hub-Spoke و Private Endpoints و WAF v2', en: 'Azure Hub-Spoke VNet & Private Endpoints'},
      rootSubtitle: {ar: 'إغلاق المنافذ العامة لـ ACR و SQL وحماية الترافيك بـ WAF', en: 'Zero public PaaS exposure with Private Link DNS'},
      branches: [
        {
          id: 'az-pe-vs-se',
          title: {ar: 'Private Endpoint مقابل Service Endpoint', en: 'Private Endpoint vs Service Endpoint'},
          tone: 'blue',
          icon: 'lock',
          summary: {ar: 'Private Endpoint يعطي الخدمة IP خاصاً داخل VNet ويعمل عبر ExpressRoute/VPN، بينما Service Endpoint يبقي الـ IP عاماً.', en: 'Private Endpoint creates a private NIC IP inside VNet reachable from on-prem; Service Endpoint does not.'},
          children: [
            {
              id: 'az-pe-dns',
              label: {ar: 'ربط Private DNS Zone بكل Spoke VNet', en: 'Linking Private DNS Zones'},
              detail: {ar: 'بدون ربط privatelink.azurecr.io بـ VNet لن يُحل الاسم للـ Private IP.', en: 'VNet links on Private DNS Zones are required for internal IP resolution.'},
            },
          ],
        },
        {
          id: 'az-waf-hub',
          title: {ar: 'Application Gateway WAF v2 + Hub Firewall', en: 'App Gateway WAF & UDR Inspection'},
          tone: 'emerald',
          icon: 'shield',
          summary: {ar: 'تصفية الدخول بـ WAF v2 وتوجيه الخروج عبر Azure Firewall بـ User-Defined Routes.', en: 'Inspect ingress via WAF v2 and control egress via Hub Azure Firewall UDRs.'},
          children: [
            {
              id: 'az-udr-asym',
              label: {ar: 'منع Asymmetric Routing عند استخدام WAF مع Firewall', en: 'Avoiding Asymmetric Routing'},
              detail: {ar: 'لا تضع 0.0.0.0/0 نحو Firewall على Subnet الخاص بـ App Gateway v2.', en: 'Never override App Gateway v2 management subnet 0.0.0.0/0 route.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-az-net-ar',
        channel: 'Ahmed Elfakharany / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح شبكات Azure للمحترفين: VNet, Private Link & App Gateway', en: 'Azure VNet, Private Link & WAF Architecture in Arabic'},
        analogyTitle: {ar: 'توصيل المطار إلى المكتب ببطاقة داخلية بدل المرور عبر الشارع', en: 'Private NIC Door Inside the Corporate Campus'},
        analogyBody: {ar: 'بدلاً من اتصال التطبيق بقاعدة البيانات عبر عنوانها العام على الإنترنت، يفتح Private Endpoint باباً خاصاً للقاعدة داخل شبكتك المحلية بعنوان 10.20.4.12 ثم يُغلق الباب الخارجي تماماً.', en: 'Private Endpoint drops a private NIC into your subnet so ACR and Azure SQL never expose a public endpoint.'},
        keyTakeaways: [
          {ar: 'تأكد من تفعيل Private DNS Zone link في Hub و Spokes عند حل الأسماء مركزياً.', en: 'Centralize Private DNS Zones in the Hub VNet and link all Spokes.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Azure+Private+Endpoint+Hub+Spoke+arabic',
      },
      {
        id: 'yt-az-net-en',
        channel: 'John Savill',
        channelLang: 'EN',
        seriesTitle: {ar: 'Azure Private Link & Private DNS Deep Dive', en: 'Azure Hub-Spoke, Private Endpoint & DNS Resolution'},
        analogyTitle: {ar: 'سلسلة CNAME السحرية في PrivateLink DNS', en: 'How CNAME -> privatelink DNS Works'},
        analogyBody: {ar: 'يظل التطبيق ينادي myacr.azurecr.io لكن الـ DNS يعيده بـ CNAME إلى myacr.privatelink.azurecr.io ليحصل على IP 10.20.4.11 الداخلي دون أي تغيير في الكود.', en: 'Azure DNS chains standard FQDNs via CNAME to privatelink zones, returning the internal VNet IP transparently.'},
        keyTakeaways: [
          {ar: 'استخدم Network Watcher Connection Monitor للتحقق المستمر من المسارات.', en: 'Validate private reachability with Azure Network Watcher.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=John+Savill+Azure+Private+Endpoint+DNS',
      },
    ],
    studyArticles: [
      {
        id: 'art-az-net-1',
        title: {ar: 'المقال الأول: التحقق من عناوين Private Endpoints الخاصة', en: 'Article 1: Auditing Private Endpoint NIC Assignments'},
        tone: 'blue',
        icon: 'lan',
        readingMin: 3,
        deepExplanation: {ar: 'مراجعة قائمة Private Endpoints تؤكد نجاح التوصيل وحصول كل خدمة PaaS على IP خاص مستقر.', en: 'Confirms provisioning state and private subnet IP allocations for PaaS resources.'},
        bulletPoints: [
          {ar: 'أغلق Public Network Access على ACR و Key Vault بمجرد نجاح Private Endpoint.', en: 'Disable publicNetworkAccess on ACR/Key Vault once private link is verified.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-net-1',
          title: {ar: 'عرض نقاط النهاية الخاصة وعناوينها الداخلية', en: 'List Azure Private Endpoints'},
          context: {ar: 'تدقيق سريع للشبكة الخاصة في Azure.', en: 'Audits active private link NICs in resource group.'},
          expectedInsight: {ar: 'التأكد من عزل قواعد البيانات والمستودعات.', en: 'Verifies zero public data path exposure.'},
          lines: [
            {lineNumber: 1, rawLine: 'az network private-endpoint list -g rg-net-prod -o table', role: 'core', explanation: {ar: 'يعرض الاسم والحالة وعنوان IP الخاص.', en: 'Displays endpoint names, state, and private NIC IPs.'}},
          ],
        },
      },
      {
        id: 'art-az-net-2',
        title: {ar: 'المقال الثاني: فحص ربط Private DNS Zones بالشبكات', en: 'Article 2: Validating Private DNS Zone VNet Links'},
        tone: 'emerald',
        icon: 'dns',
        readingMin: 4,
        deepExplanation: {ar: 'أكثر أخطاء Private Endpoint شيوعاً في الشركات هو نسيان ربط Private DNS Zone بـ Spoke VNet الذي يحتوي AKS.', en: 'Missing VNet links on Private DNS Zones is the #1 cause of AKS pulling public ACR IPs and getting blocked.'},
        bulletPoints: [
          {ar: 'اختبر من داخل Pod عبر nslookup التأكد من عودة عنوان 10.x.', en: 'Verify nslookup returns a 10.x private IP instead of a public IP.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-net-2',
          title: {ar: 'التحقق من ارتباط Private DNS Zone بالـ VNet', en: 'Verify Private DNS Zone VNet Links'},
          context: {ar: 'فحص حل أسماء privatelink.azurecr.io.', en: 'Checks VNet link completion state.'},
          expectedInsight: {ar: 'حل فوري لأعطال سحب الصور في العنقود الخاص.', en: 'Resolves private ACR pull timeouts cleanly.'},
          lines: [
            {lineNumber: 1, rawLine: 'az network private-dns link vnet list -g rg-net-prod -z privatelink.azurecr.io', role: 'verify', explanation: {ar: 'يتحقق من اكتمال ربط الشبكة بالـ DNS الخاص.', en: 'Confirms LinkState: Completed for target VNet.'}},
          ],
        },
      },
      {
        id: 'art-az-net-3',
        title: {ar: 'المقال الثالث: فحص قواعد NSG الفعالة على واجهات الشبكة', en: 'Article 3: Inspecting Effective NSG Rules on Subnets'},
        tone: 'rose',
        icon: 'security',
        readingMin: 3,
        deepExplanation: {ar: 'عند تداخل NSG على مستوى Subnet و NIC، تعرض أداة show-effective-nsg المحصلة النهائية للقرارات الأمنية.', en: 'Effective NSG reports reveal the real evaluated firewall order across subnet and NIC layers.'},
        bulletPoints: [
          {ar: 'تُطبق قواعد Allow/Deny بأولوية الرقم الأقل (Priority 100 يسبق 200).', en: 'Lower priority numbers execute first in Azure NSGs.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-net-3',
          title: {ar: 'عرض القواعد الفعالة على بطاقة شبكة', en: 'Inspect Effective NSG Rules on a NIC'},
          context: {ar: 'تشخيص سبب حجب منفذ داخل VNet.', en: 'Debugs NSG allow/deny precedence.'},
          expectedInsight: {ar: 'تحديد القاعدة الحاجزة بأولوية دقيقة.', en: 'Pinpoints exact blocking NSG priority rule.'},
          lines: [
            {lineNumber: 1, rawLine: 'az network nic list-effective-nsg -g rg-net-prod -n nic-app-01', role: 'danger', explanation: {ar: 'يوضح كل قاعدة مطبقة وأولويتها ونطاقها.', en: 'Prints evaluated security rules in priority order.'}},
          ],
        },
      },
    ],
  },
  'azure-aks-cni-pools': {
    mindMap: {
      rootTitle: {ar: 'Azure Kubernetes Service (AKS): CNI Overlay & Node Pools', en: 'AKS Architecture: CNI Overlay & Spot Pools'},
      rootSubtitle: {ar: 'توفير 96% من IPs وحماية مكونات النظام مع عقد Spot', en: 'High-density pod networking and System/User pool isolation'},
      branches: [
        {
          id: 'aks-cni-ovl',
          title: {ar: 'Azure CNI Overlay + Cilium eBPF', en: 'Azure CNI Overlay + Cilium'},
          tone: 'blue',
          icon: 'hub',
          summary: {ar: 'لا يستهلك IPs من VNet لكل Pod ويدعم آلاف الحاويات بأداء eBPF عالي السرعة.', en: 'Separates Pod CIDR from VNet IP space while accelerating routing via Cilium eBPF.'},
          children: [
            {
              id: 'aks-cni-compare',
              label: {ar: 'متى نختار CNI Overlay مقابل Pod Subnet؟', en: 'Overlay vs Dynamic IP Allocation'},
              detail: {ar: 'اختر Overlay لكل العناقيد الحديثة؛ اختر Dynamic Pod Subnet فقط إذا احتاجت أنظمة خارجية الوصول المباشر لـ Pod IP.', en: 'Default to CNI Overlay unless legacy external firewalls require direct native Pod IPs.'},
            },
          ],
        },
        {
          id: 'aks-pools-split',
          title: {ar: 'عزل System Pool عن User Spot Pool', en: 'System Pool Isolation + Spot Savings'},
          tone: 'emerald',
          icon: 'savings',
          summary: {ar: 'System Pool محمي بـ CriticalAddonsOnly بينما يتمدد User Spot Pool تلقائياً لتوفير 55%.', en: 'Taint system pools to protect CoreDNS while scaling stateless apps on Spot pools.'},
          children: [
            {
              id: 'aks-spot-evict',
              label: {ar: 'ضبط Eviction Policy = Delete في Spot', en: 'Spot Eviction Policy'},
              detail: {ar: 'استخدم Delete وليس Deallocate حتى يحذف Autoscaler العقدة المخلاة ويستبدلها بعقدة جديدة.', en: 'Set Spot eviction policy to Delete so Cluster Autoscaler cleanly replaces evicted nodes.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-az-aks-ar',
        channel: 'Mohamed Radwan / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'كورس AKS الاحترافي بالعربي: الشبكات و Node Pools والأمان', en: 'Azure AKS Production Architecture in Arabic'},
        analogyTitle: {ar: 'تخصيص حافلة لطاقم الإدارة وحافلات مرنة للركاب', en: 'Dedicated Crew Compartment + Flexible Spot Fleet'},
        analogyBody: {ar: 'لو ركب الركاب في مقصورة القبطان (System Pool) وسببوا فوضى، يتوقف القطار كله! عزل System Pool يبقي CoreDNS و Metrics آمناً بينما يركب الركاب في User Spot Pools الرخيصة.', en: 'Keeping workloads off the System Pool ensures CoreDNS never crashes during traffic spikes, while User Spot pools slash compute bills.'},
        keyTakeaways: [
          {ar: 'فعّل Azure CNI Overlay + Cilium في كل عنقود AKS جديد.', en: 'Select Azure CNI Overlay with Cilium dataplane on all new AKS clusters.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Azure+AKS+CNI+Overlay+Node+Pools+arabic',
      },
      {
        id: 'yt-az-aks-en',
        channel: 'John Savill / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'AKS Deep Dive: CNI Overlay, Cilium & Cluster Autoscaler', en: 'AKS Networking & Multi-Pool Best Practices'},
        analogyTitle: {ar: 'تجنب نضوب عناوين VNet عند التوسع', en: 'Zero VNet IP Exhaustion at 5,000+ Pods'},
        analogyBody: {ar: 'في CNI القديم كان عنقود بـ 50 عقدة يلتهم شبكة /19 كاملة فوراً! مع CNI Overlay، يستهلك 50 عنوان VNet فقط ويمنح الـ Pods شبكة 10.244.0.0/16 خاصة.', en: 'CNI Overlay shrinks VNet IP requirements from thousands of addresses down to just one IP per node.'},
        keyTakeaways: [
          {ar: 'استخدم Azure RBAC for Kubernetes Authorization مع Entra Groups.', en: 'Authorize kubectl access via Entra ID groups and Azure RBAC.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AKS+Azure+CNI+Overlay+Cilium',
      },
    ],
    studyArticles: [
      {
        id: 'art-az-aks-1',
        title: {ar: 'المقال الأول: الاتصال المدار بـ AKS عبر Entra ID و RBAC', en: 'Article 1: Entra-Integrated AKS Authentication'},
        tone: 'blue',
        icon: 'login',
        readingMin: 3,
        deepExplanation: {ar: 'استخدام az aks get-credentials مع تعطيل حسابات الكتلة المحلية (--disable-local-accounts) يضمن مرور كل أوامر kubectl عبر مصادقة Entra ID والتدقيق.', en: 'Entra-backed kubeconfig combined with disabled local admin accounts enforces enterprise SSO and audit trails.'},
        bulletPoints: [
          {ar: 'استخدم --admin فقط في حالات الطوارئ عند انقطاع Entra، والأفضل تعطيله نهائياً.', en: 'Disable local kubeconfig admin accounts in production clusters.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-aks-1',
          title: {ar: 'سحب kubeconfig المربوط بـ Microsoft Entra', en: 'Fetch Entra-Authenticated AKS Credentials'},
          context: {ar: 'تهيئة kubectl للاتصال بعنقود الإنتاج.', en: 'Configures kubectl context using Azure RBAC.'},
          expectedInsight: {ar: 'دخول موحد ومحمي بـ MFA و RBAC.', en: 'Zero shared static kubeconfig certificates.'},
          lines: [
            {lineNumber: 1, rawLine: 'az aks get-credentials -g rg-aks-prod -n aks-prod-eu', role: 'setup', explanation: {ar: 'يدمج سياق العنقود مع مكون kubelogin للمصادقة.', en: 'Merges cluster context with Entra OIDC authentication.'}},
          ],
        },
      },
      {
        id: 'art-az-aks-2',
        title: {ar: 'المقال الثاني: تدقيق أحجام وميزانيات Node Pools و Spot', en: 'Article 2: Auditing AKS System vs Spot Node Pools'},
        tone: 'emerald',
        icon: 'savings',
        readingMin: 4,
        deepExplanation: {ar: 'فحص Node Pools يوضح هل العقد مهيأة بالتوسع التلقائي (enable-cluster-autoscaler) وهل عقد Spot معزولة للخدمات غير الحرجة لحفظ 55% من التكلفة.', en: 'nodepool list audits VM SKUs, min/max autoscale boundaries, and Spot priority pools.'},
        bulletPoints: [
          {ar: 'لا تضع عتبة minCount=0 على System Pool أبداً.', en: 'Always keep at least 3 nodes across AZs in the System pool.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-aks-2',
          title: {ar: 'فحص Node Pools ووضع Network Profile', en: 'Inspect AKS Node Pools & Scaling Bounds'},
          context: {ar: 'مراجعة توزيع العقد وحالة Spot Autoscaling.', en: 'Verifies pool sizes, Spot priority, and pod CIDRs.'},
          expectedInsight: {ar: 'توازن مثالي بين الاعتمادية وتوفير التكلفة.', en: 'Balances high availability and FinOps efficiency.'},
          lines: [
            {lineNumber: 1, rawLine: 'az aks nodepool list -g rg-aks-prod --cluster-name aks-prod-eu -o table', role: 'core', explanation: {ar: 'يعرض وضع كل Pool وعدد العقد وأولوية Spot.', en: 'Displays System/User modes, VM sizes, and Spot settings.'}},
          ],
        },
      },
      {
        id: 'art-az-aks-3',
        title: {ar: 'المقال الثالث: فحص التحديثات والترقيات المتاحة في AKS', en: 'Article 3: Planning Safe AKS Kubernetes Upgrades'},
        tone: 'violet',
        icon: 'upgrade',
        readingMin: 3,
        deepExplanation: {ar: 'يستعلم get-upgrades عن الإصدارات المدعومة رسمياً ثم يطبق MaxSurge لتسريع ترقية العقد بلا توقف.', en: 'get-upgrades shows validated upgrade paths before applying max-surge rolling node upgrades.'},
        bulletPoints: [
          {ar: 'ضبط max-surge=33% يسرّع ترقية عقد العمال 3 مرات دون انتظار عقدة واحدة.', en: 'Setting max-surge=33% parallelizes node drain/upgrade safely.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-aks-3',
          title: {ar: 'عرض مسارات الترقية الآمنة للعنقود', en: 'Check Available AKS Upgrade Versions'},
          context: {ar: 'التخطيط الدوري لترقية Kubernetes قبل انتهاء الدعم.', en: 'Audits supported control plane upgrade targets.'},
          expectedInsight: {ar: 'البقاء على إصدارات مدعومة بأحدث تصحيحات الأمان.', en: 'Avoids unsupported Kubernetes version lockouts.'},
          lines: [
            {lineNumber: 1, rawLine: 'az aks get-upgrades -g rg-aks-prod -n aks-prod-eu -o table', role: 'verify', explanation: {ar: 'يعرض قائمة الإصدارات الجاهزة للترقية.', en: 'Lists eligible target Kubernetes versions for the cluster.'}},
          ],
        },
      },
    ],
  },
  'azure-pipelines-yaml-gates': {
    mindMap: {
      rootTitle: {ar: 'Azure Pipelines YAML: القوالب، البيئات وبوابات الاعتماد', en: 'Azure Pipelines Governance & Speed'},
      rootSubtitle: {ar: 'توحيد CI/CD عبر عشرات المستودعات مع بوابات الإنتاج الآمنة', en: 'Reusable extends templates, private agents, and environment checks'},
      branches: [
        {
          id: 'azp-templates',
          title: {ar: 'حوكمة المؤسسة: Required Template Check', en: 'Required Template & Branch Checks'},
          tone: 'rose',
          icon: 'verified',
          summary: {ar: 'تفرض على كل خدمة أن تستدعي قالب الأمن والبناء المعتمد (extends) قبل السماح لها بالنشر للإنتاج.', en: 'Requires production deployments to extend approved central security/build templates.'},
          children: [
            {
              id: 'azp-cache',
              label: {ar: 'تسريع البناء بـ Cache@2 و Ephemeral AKS Agents', en: 'Pipeline Caching & KEDA Agents'},
              detail: {ar: 'تشغيل الـ Agents داخل VNet خاص يسمح بالوصول إلى Private ACR بلا فتح الإنترنت.', en: 'Private KEDA agents access private ACR/AKS without public endpoints.'},
            },
          ],
        },
        {
          id: 'azp-oidc-sc',
          title: {ar: 'Workload Identity Service Connection', en: 'Secretless OIDC Service Connections'},
          tone: 'emerald',
          icon: 'key',
          summary: {ar: 'استبدال Service Principal Secret باتحاد OIDC داخل Azure DevOps.', en: 'Replaces expiring SPN secrets with Workload Identity federation.'},
          children: [
            {
              id: 'azp-gates',
              label: {ar: 'دمج Approval البشري + Azure Monitor Gate', en: 'Human Approval + Automated Health Gate'},
              detail: {ar: 'لا يكتفي بموافقة مدير، بل يستعلم من Azure Monitor عن خلو البيئة من الإنذارات.', en: 'Combines peer approval with automated Azure Monitor health verification.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-az-pipe-ar',
        channel: 'Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'دورة Azure Pipelines YAML من الألف للياء بالعربي (AZ-400)', en: 'Azure Pipelines Multi-Stage YAML & Gates in Arabic'},
        analogyTitle: {ar: 'صيغة العقد الموحد (Extends) في كل فروع الشركة', en: 'Master Blueprint Contract Across 40 Repos'},
        analogyBody: {ar: 'تخيل أن كل فرع يكتب عقد أمانه بنفسه! قالب extends يلزم الجميع باتباع نفس خطوات الفحص والوسم، وبوابة Environment ترفض منح مفتاح الإنتاج لأي كود لم يأتِ من main عبر القالب المركزي.', en: 'Extends templates centralize security scanning once, while Environment checks block any non-compliant pipeline from touching production.'},
        keyTakeaways: [
          {ar: 'حوّل جميع Classic UI Pipelines إلى YAML مخزّن داخل Git.', en: 'Always store pipelines as versioned YAML in Git, never Classic UI.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Azure+Pipelines+YAML+Templates+Mohamed+Radwan',
      },
      {
        id: 'yt-az-pipe-en',
        channel: 'TechWorld with Nana / John Savill',
        channelLang: 'EN',
        seriesTitle: {ar: 'Azure DevOps AZ-400: Environments, Gates & OIDC', en: 'Azure Pipelines Environments, Approvals & Workload Identity'},
        analogyTitle: {ar: 'وكيل بناء داخل الخزنة الخاصة (Self-Hosted Agent)', en: 'Private VNet Self-Hosted Agents'},
        analogyBody: {ar: 'الـ Microsoft-Hosted Agent يأتي من الإنترنت العام، لذا إذا كان ACR و AKS مغلقين بـ Private Endpoint فسيُمنع من الدخول! الحل تشغيل Self-Hosted Agents في AKS/VMSS داخل الشبكة الخاصة.', en: 'When ACR/AKS are locked down with Private Endpoints, run self-hosted agents inside the VNet so deploys stay 100% private.'},
        keyTakeaways: [
          {ar: 'استخدم Exclusive Lock Check في البيئة لمنع تداخل نشرين في وقت واحد.', en: 'Enable Exclusive Lock check on deployment environments to prevent race conditions.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Azure+Pipelines+YAML+Environments+Gates',
      },
    ],
    studyArticles: [
      {
        id: 'art-az-pipe-1',
        title: {ar: 'المقال الأول: إدارة وتشغيل Azure Pipelines من سطر الأوامر', en: 'Article 1: Managing & Triggering YAML Pipelines via CLI'},
        tone: 'blue',
        icon: 'play_arrow',
        readingMin: 3,
        deepExplanation: {ar: 'استخدام az pipelines يتيح أتمتة استعراض الخطوط وإطلاق الإصدارات وفحص حالة المراحل دون الحاجة لفتح البوابة يدوياً.', en: 'The Azure DevOps CLI extension enables scripted pipeline triggers and run audits.'},
        bulletPoints: [
          {ar: 'مرر Parameters ديناميكياً عند التشغيل لبيئات الاختبار.', en: 'Pass explicit template parameters safely during triggered runs.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-pipe-1',
          title: {ar: 'سرد وتشغيل خط النشر لفرع الإنتاج', en: 'List & Trigger Azure YAML Pipeline'},
          context: {ar: 'التحكم السريع في خطوط النشر عبر CLI.', en: 'Audits and launches main branch deployment.'},
          expectedInsight: {ar: 'تسريع استجابة الفريق وقت الطوارئ.', en: 'Fast CLI orchestration during hotfixes.'},
          lines: [
            {lineNumber: 1, rawLine: 'az pipelines list -o table', role: 'setup', explanation: {ar: 'يعرض المعرفات والأسماء والحالة لكل Pipeline.', en: 'Lists configured YAML pipelines and folders.'}},
            {lineNumber: 2, rawLine: 'az pipelines run --name payments-api-cd --branch main', role: 'core', explanation: {ar: 'يطلق تشغيلاً جديداً ويوضح حالة المراحل وبوابة الإنتاج.', en: 'Starts a new run on main and monitors stage progress.'}},
          ],
        },
      },
      {
        id: 'art-az-pipe-2',
        title: {ar: 'المقال الثاني: التحقق من سجلات التشغيل وتتبع بوابات الاعتماد', en: 'Article 2: Auditing Pipeline Runs & Gate Status'},
        tone: 'emerald',
        icon: 'fact_check',
        readingMin: 4,
        deepExplanation: {ar: 'مراجعة مخرجات الـ Run تؤكد سبب تعليق مرحلة الإنتاج هل هو بانتظار موافقة بشرية أم فشل فحص Branch Control أو Azure Monitor.', en: 'Inspecting run details clarifies whether stages are paused on human approval or automated check failures.'},
        bulletPoints: [
          {ar: 'افصل حسابات الموافقة عن الشخص الذي فتح الـ PR (Four-Eyes Principle).', en: 'Enforce separation of duties so PR authors cannot approve their own Prod deploy.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-pipe-2',
          title: {ar: 'استعراض تفاصيل التشغيل رقم 8492', en: 'Show Detailed Azure Pipeline Run Status'},
          context: {ar: 'التأكد من عبور بوابات الإنتاج.', en: 'Inspects run status, commit SHA, and stage gate outcomes.'},
          expectedInsight: {ar: 'تتبع دقيق لكل عملية نشر.', en: 'Full compliance traceability per deployment.'},
          lines: [
            {lineNumber: 1, rawLine: 'az pipelines runs show --id 8492', role: 'verify', explanation: {ar: 'يعرض حالة كل Job والفرع ومعرف الكوميت.', en: 'Prints complete run metadata and gate timeline.'}},
          ],
        },
      },
      {
        id: 'art-az-pipe-3',
        title: {ar: 'المقال الثالث: فحص تجمعات الوكلاء الخاصة (Self-Hosted Agent Pools)', en: 'Article 3: Auditing Private Self-Hosted Agent Pools'},
        tone: 'violet',
        icon: 'memory',
        readingMin: 3,
        deepExplanation: {ar: 'مراقبة صحة الـ Agents داخل الشبكة الخاصة يضمن عدم تكدس مهام البناء في الطابور عند ذروة عمل المطورين.', en: 'Monitoring self-hosted pools avoids queue bottlenecks and stale offline agents.'},
        bulletPoints: [
          {ar: 'شغّل Agents كـ Ephemeral Containers بـ KEDA لكي تتدمر بعد كل Job وتبدأ نظيفة.', en: 'Use ephemeral KEDA-scaled AKS agents for clean isolated builds.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-pipe-3',
          title: {ar: 'فحص قوائم Agent Pools المتاحة', en: 'Inspect Azure Pipelines Agent Pools'},
          context: {ar: 'متابعة توفر وكلاء الشبكة الخاصة.', en: 'Checks private pool capacity and status.'},
          expectedInsight: {ar: 'تلافي طوابير الانتظار في CI.', en: 'Prevents CI queue stalls across teams.'},
          lines: [
            {lineNumber: 1, rawLine: 'az pipelines pool list -o table', role: 'verify', explanation: {ar: 'يعرض التجمعات السحابية والخاصة وحجمها.', en: 'Lists hosted and self-hosted agent pools.'}},
          ],
        },
      },
    ],
  },
  'azure-bicep-monitor': {
    mindMap: {
      rootTitle: {ar: 'Azure Bicep IaC & Azure Monitor KQL', en: 'Azure Bicep IaC & Monitor KQL Observability'},
      rootSubtitle: {ar: 'تطبيق آمن بمعاينة what-if وتحكم دقيق في تكلفة Log Analytics', en: 'Safe ARM deployments and KQL FinOps alerting'},
      branches: [
        {
          id: 'az-bicep-branch',
          title: {ar: 'لماذا Bicep بدون ملف State خارجي؟', en: 'Bicep Zero-State Advantage & What-If'},
          tone: 'blue',
          icon: 'code',
          summary: {ar: 'يقرأ ARM الحالة الحية من السحابة مباشرة فلا ينكسر ملف tfstate ولا يعلق قفل، ومع what-if ترى الفرق قبل التنفيذ.', en: 'ARM tracks live resource state natively with zero tfstate file or lock issues, previewed safely via what-if.'},
          children: [
            {
              id: 'az-bicep-mod',
              label: {ar: 'نشر Bicep Modules في ACR (OCI Registry)', en: 'Versioned Bicep Modules in ACR'},
              detail: {ar: 'مشاركة وحدات الشبكة و AKS بين الفرق بإصدارات دلالية (v1.2.0) داخل ACR.', en: 'Share semantic-versioned Bicep modules across enterprise teams via ACR.'},
            },
          ],
        },
        {
          id: 'az-kql-branch',
          title: {ar: 'استعلامات KQL وتقليص تكلفة Log Analytics', en: 'KQL Diagnostics & Log Tier FinOps'},
          tone: 'amber',
          icon: 'savings',
          summary: {ar: 'توجيه السجلات الكثيفة لـ Basic Logs وفرض Daily Cap في البيئات التجريبية يخفض الفاتورة 65%.', en: 'Route verbose logs to Basic tier and enforce non-prod Daily Caps to cut spend 65%.'},
          children: [
            {
              id: 'az-kql-dcr',
              label: {ar: 'تصفية السجلات قبل التخزين بـ Data Collection Rules', en: 'Ingestion-Time DCR Filtering'},
              detail: {ar: 'إسقاط سطور 200 OK الصحية قبل دخولها لـ Log Analytics.', en: 'Filter noisy healthcheck logs in Data Collection Rules before billing.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-az-bicep-ar',
        channel: 'Mohamed Radwan / Ahmed Elfakharany',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح Azure Bicep & Azure Monitor KQL عملياً بالعربي', en: 'Azure Bicep & Monitor KQL Explained in Arabic'},
        analogyTitle: {ar: 'الأشعة السينية (what-if) قبل إجراء أي عملية جراحية', en: 'Pre-Op X-Ray (What-If) Before Applying Infrastructure'},
        analogyBody: {ar: 'تشغيل Bicep بدون what-if يشبه الجراحة بدون فحص مسبق! أمر what-if يعرض لك باللون الأخضر (+) ما سيُضاف وبالبرتقالي (~) ما سيتعدل وبالأحمر (-) ما قد يُحذف قبل لمس الإنتاج.', en: 'Running what-if gives a colorized diff of additions, modifications, and deletions before ARM touches live production.'},
        keyTakeaways: [
          {ar: 'استخدم Incremental Mode دائماً واجعل Bicep Linter يعمل في PR Check.', en: 'Keep Deployment Mode Incremental and run bicep build/lint on every PR.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Azure+Bicep+what-if+KQL+arabic',
      },
      {
        id: 'yt-az-bicep-en',
        channel: 'John Savill',
        channelLang: 'EN',
        seriesTitle: {ar: 'Mastering Azure Bicep Modules & KQL Log Analytics', en: 'John Savill — Bicep Modules, What-If & KQL Mastery'},
        analogyTitle: {ar: 'تحول KQL للأنابيب إلى إجابات لحظية', en: 'KQL Pipe Operator Analytics'},
        analogyBody: {ar: 'لغة KQL تقرأ كجملة منطقية من اليسار لليمين: الجدول | الفلتر | التجميع | الرسم البياني — مما يجعل تشخيص عطل AKS أسرع من تصفح آلاف الملفات.', en: 'KQL reads left-to-right like Unix pipes (Table | where | summarize | render), isolating container errors in seconds.'},
        keyTakeaways: [
          {ar: 'اربط Diagnostic Settings في جميع الموارد بمساحة Log Analytics مركزية.', en: 'Route AKS Control Plane and Key Vault audit logs to a central workspace.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=John+Savill+Azure+Bicep+Master+Class',
      },
    ],
    studyArticles: [
      {
        id: 'art-az-bicep-1',
        title: {ar: 'المقال الأول: معاينة أثر التعديلات بـ Bicep what-if', en: 'Article 1: Previewing Blast Radius with Bicep What-If'},
        tone: 'blue',
        icon: 'preview',
        readingMin: 3,
        deepExplanation: {ar: 'لا تطبق أي تعديل بنية تحتية في Azure قبل تشغيل what-if ومراجعة أي علامة Delete أو Modify حساسة.', en: 'what-if compares live ARM state against compiled Bicep and warns of unintended replacements.'},
        bulletPoints: [
          {ar: 'استخدم az bicep lint && az bicep build في مرحلة الـ PR قبل النشر.', en: 'Run bicep lint in CI to catch hardcoded secrets or unused parameters.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-bicep-1',
          title: {ar: 'تشغيل معاينة what-if قبل تطبيق القالب', en: 'Run Bicep What-If Diff Preview'},
          context: {ar: 'يضمن عدم وجود عمليات حذف مفاجئة.', en: 'Prevents accidental deletion of stateful resources.'},
          expectedInsight: {ar: 'رؤية دقيقة لكل إضافة وتعديل.', en: 'Safe deterministic IaC change review.'},
          lines: [
            {lineNumber: 1, rawLine: 'az deployment group what-if -g rg-prod -f main.bicep', role: 'core', explanation: {ar: 'يحاكي النشر ويعرض (+) إضافة و (~) تعديل و (-) حذف.', en: 'Previews resource creations, updates, and deletions safely.'}},
          ],
        },
      },
      {
        id: 'art-az-bicep-2',
        title: {ar: 'المقال الثاني: استخراج أخطاء الحاويات بـ KQL من Log Analytics', en: 'Article 2: Querying ContainerLogV2 Errors with KQL'},
        tone: 'emerald',
        icon: 'query_stats',
        readingMin: 4,
        deepExplanation: {ar: 'يتيح Azure CLI تنفيذ استعلامات KQL مباشرة من الطرفية لتغذية التقارير أو التحقيق السريع أثناء انقطاع الخدمة.', en: 'az monitor log-analytics query runs KQL directly from CI scripts or on-call terminals.'},
        bulletPoints: [
          {ar: 'استخدم جدول ContainerLogV2 الجديد لأنه أقل حجماً وأسرع استعلاماً من ContainerLog القديم.', en: 'Migrate AKS insights to ContainerLogV2 schema for lower cost and richer JSON fields.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-bicep-2',
          title: {ar: 'عد أخطاء كل حاوية خلال الساعات الماضية بـ KQL', en: 'Summarize Container Errors via KQL CLI'},
          context: {ar: 'رصد الخدمات الأكثر تعطيلاً في العنقود.', en: 'Aggregates ERROR logs by ContainerName.'},
          expectedInsight: {ar: 'تحديد الخدمة المسببة للأخطاء في لحظات.', en: 'Pinpoints failing microservices instantaneously.'},
          lines: [
            {lineNumber: 1, rawLine: 'az monitor log-analytics query -w law-prod-eu --analytics-query "ContainerLogV2 | where LogLevel == \'ERROR\' | summarize count() by ContainerName"', role: 'verify', explanation: {ar: 'يفلتر سجلات الخطأ ويجمعها حسب اسم الحاوية.', en: 'Filters ERROR records and counts occurrences per container.'}},
          ],
        },
      },
      {
        id: 'art-az-bicep-3',
        title: {ar: 'المقال الثالث: التحقق من صحة النشر وصرف السجلات (FinOps)', en: 'Article 3: Validating Bicep Templates & Daily Log Caps'},
        tone: 'amber',
        icon: 'savings',
        readingMin: 3,
        deepExplanation: {ar: 'التحقق من صحة القالب قبل what-if والتأكد من ضبط dailyQuotaGb يمنع أخطاء الصياغة وانفجار فواتير المراقبة.', en: 'az deployment group validate checks RBAC and template syntax before execution.'},
        bulletPoints: [
          {ar: 'اربط Action Group تنبيهية عند وصول الاستهلاك إلى 80% من Daily Cap.', en: 'Alert platform teams at 80% of Daily Quota before log ingestion pauses.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-bicep-3',
          title: {ar: 'التحقق الشامل من قالب Bicep قبل النشر', en: 'Validate Bicep Template & ARM Parameters'},
          context: {ar: 'يفحص الصحة والاعتماديات عبر ARM API.', en: 'Runs pre-flight ARM validation checks.'},
          expectedInsight: {ar: 'اكتشاف أخطاء التسمية والصلاحيات قبل التنفيذ.', en: 'Catches invalid parameters or RBAC issues early.'},
          lines: [
            {lineNumber: 1, rawLine: 'az deployment group validate -g rg-prod -f main.bicep', role: 'setup', explanation: {ar: 'يختبر صحة القالب ضد سياسات Azure Policy الحية.', en: 'Validates template syntax and Azure Policy compliance.'}},
          ],
        },
      },
    ],
  },
};

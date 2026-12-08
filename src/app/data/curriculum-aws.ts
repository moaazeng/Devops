import {DevOpsModule} from '../models/devops.model';

export const MODULE_AWS_DEVOPS: DevOpsModule = {
  id: 'aws-devops',
  order: '10',
  title: {
    ar: 'احتراف AWS for DevOps الشامل',
    en: 'AWS for DevOps Mastery',
  },
  summary: {
    ar: 'منهج عملي متكامل لهندسة AWS DevOps: IAM/IRSA و OIDC، شبكات VPC و PrivateLink، عنقود EKS مع Karpenter، خطوط CodePipeline/CodeDeploy، وأتمتة CloudWatch.',
    en: 'End-to-end AWS DevOps engineering: IAM/IRSA & OIDC, VPC & PrivateLink, EKS with Karpenter, CodePipeline/CodeDeploy Blue-Green, and CloudWatch auto-remediation.',
  },
  lessons: [
    {
      id: 'aws-iam-irsa-oidc',
      moduleId: 'aws-devops',
      number: '10.1',
      title: {
        ar: 'هوية AWS IAM: ربط Pod Identity و IRSA و GitHub OIDC بلا مفاتيح ثابتة',
        en: 'AWS IAM Federation: EKS Pod Identity, IRSA & GitHub OIDC',
      },
      subtitle: {
        ar: 'حماية حسابات الإنتاج عبر استبدال مفاتيح AWS_ACCESS_KEY_ID برموز STS مؤقتة لكل Pod ولكل Pipeline.',
        en: 'Eliminate static AWS_ACCESS_KEY_ID secrets using short-lived STS tokens via EKS Pod Identity, IRSA, and OIDC.',
      },
      durationMin: 18,
      level: {ar: 'AWS Security', en: 'AWS Security'},
      optimizationImpact: {
        category: 'reliability',
        metricTitle: {ar: 'تقليص سطح اختراق الهوية السحابية', en: 'Credential Exposure Blast Radius'},
        beforeLabel: {ar: 'مفاتيح IAM دائمة + صلاحية Node-wide على EC2', en: 'Static IAM Keys + Node Instance Profile'},
        afterLabel: {ar: 'شهادات STS مؤقتة (15د–1س) معزولة لكل Pod', en: '15m Ephemeral STS Tokens per ServiceAccount'},
        beforeValue: 'Unlimited Lifetime',
        afterValue: '15 min TTL · Scoped',
        improvementBadge: {ar: 'أمان 100% بلا مفاتيح ثابتة', en: 'Zero Static Secrets'},
        improvementPct: 95,
      },
      theoryBlocks: [
        {
          heading: {ar: 'كيف تعمل مصادقة IRSA و EKS Pod Identity؟', en: 'How IRSA & EKS Pod Identity Work Under the Hood'},
          body: {
            ar: 'عند استخدام Role على مستوى عقدة EC2، يرث كل Pod على تلك العقدة نفس الصلاحية عبر IMDSv2. مع IRSA أو EKS Pod Identity، يحصل كل Kubernetes ServiceAccount على Token خاص يُستبدل عبر AWS STS بشهادات مؤقتة تقتصر على موارد هذا الـ Pod فقط.',
            en: 'Attaching IAM permissions to the EC2 node profile exposes them to every Pod on that host. IRSA and EKS Pod Identity bind IAM roles strictly to individual Kubernetes ServiceAccounts via ephemeral STS credentials.',
          },
        },
      ],
      nodes: [
        {
          id: 'pod',
          label: {ar: 'Pod الفواتير', en: 'billing-api Pod'},
          sublabel: 'SA: billing-sa',
          icon: 'view_in_ar',
          x: 100,
          y: 175,
          role: {ar: 'يحمل JWT موقّعاً لـ ServiceAccount خاص به.', en: 'Mounts projected OIDC JWT token.'},
          commonFailure: {ar: 'استخدام Default SA فيفتح صلاحيات عشوائية.', en: 'Using default ServiceAccount.'},
        },
        {
          id: 'sts',
          label: {ar: 'AWS STS Token Broker', en: 'AWS STS AssumeRole'},
          sublabel: 'AssumeRoleWithWebIdentity',
          icon: 'verified_user',
          x: 400,
          y: 175,
          role: {ar: 'يتحقق من Trust Policy ويصدر مفاتيح مؤقتة لـ 60 دقيقة.', en: 'Validates OIDC subject claim and mints temporary keys.'},
          commonFailure: {ar: 'خطأ في sub claim أو OIDC Provider ARN يسبب AccessDenied.', en: 'Mismatched sub claim triggers AccessDenied.'},
        },
        {
          id: 's3',
          label: {ar: 'حزمة S3 Invoices', en: 'S3 prod-invoices'},
          sublabel: 's3:PutObject Only',
          icon: 'cloud_done',
          x: 700,
          y: 175,
          role: {ar: 'يقبل الكتابة فقط في مسار /invoices/*.', en: 'Accepts scoped PutObject operations only.'},
          commonFailure: {ar: 'Explicit Deny في SCP أو Bucket Policy يمنع الوصول.', en: 'Explicit Deny in SCP or KMS key policy.'},
        },
      ],
      edges: [
        {id: 'e-p-s', from: 'pod', to: 'sts', label: 'JWT + Role ARN'},
        {id: 'e-s-b', from: 'sts', to: 's3', label: 'Temp STS Creds'},
      ],
      steps: [
        {
          id: 'aws-iam-1',
          title: {ar: '1. طلب رمز STS مؤقت عبر OIDC أو Pod Identity', en: '1. Exchange OIDC JWT for Ephemeral STS Credentials'},
          narration: {
            ar: 'يرسل Pod الفواتير رمز JWT الخاص بـ ServiceAccount إلى AWS STS؛ يتحقق STS من أن النطاق (namespace) واسم الحساب يطابقان Trust Policy ثم يمنحه صلاحية مؤقتة.',
            en: 'The Pod presents its projected ServiceAccount token to AWS STS, which verifies namespace and service account claims before issuing temporary keys.',
          },
          tradeoff: {
            ar: 'EKS Pod Identity أبسط من IRSA لأنها لا تتطلب إدارة OIDC Provider منفصل لكل عنقود وتدعم مشاركة الدور عبر عدة عناقيد.',
            en: 'EKS Pod Identity avoids per-cluster OIDC trust edits and scales cleanly across multiple EKS clusters.',
          },
          activeNodeIds: ['pod', 'sts', 's3'],
          activeEdgeIds: ['e-p-s', 'e-s-b'],
          nodeStatuses: {pod: 'active', sts: 'healthy', s3: 'healthy'},
          metrics: [
            {label: {ar: 'عمر المفتاح', en: 'Credential TTL'}, value: '60m Auto-Rotate', tone: 'nominal'},
            {label: {ar: 'مفاتيح ثابتة', en: 'Static Secrets'}, value: '0', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@aws-ops:~$',
        missionTitle: {ar: 'مهمة IAM & IRSA: تدقيق الهوية وفحص Trust Policy', en: 'Audit STS Identity & EKS Pod Identity Association'},
        scenarioContext: {
          ar: 'تواجه خدمة billing-api خطأ AccessDenied عند الكتابة في S3. تحقق من الهوية الحالية وربط Pod Identity وسرّع كشف سبب الرفض.',
          en: 'billing-api gets AccessDenied writing to S3. Inspect caller identity, IAM role trust policy, and Pod Identity bindings.',
        },
        objectives: [
          {
            id: 'obj-sts-id',
            instruction: {ar: 'تحقق من الهوية النشطة في AWS عبر aws sts get-caller-identity', en: 'Verify active AWS IAM identity via aws sts get-caller-identity'},
            hintCommand: 'aws sts get-caller-identity',
          },
          {
            id: 'obj-pod-id',
            instruction: {ar: 'افحص ربط Pod Identity على العنقود via aws eks list-pod-identity-associations', en: 'Inspect EKS Pod Identity bindings with aws eks list-pod-identity-associations'},
            hintCommand: 'aws eks list-pod-identity-associations --cluster-name prod-eks',
          },
          {
            id: 'obj-iam-sim',
            instruction: {ar: 'حاكي صلاحية الدور عبر aws iam simulate-principal-policy', en: 'Simulate IAM policy evaluation for s3:PutObject'},
            hintCommand: 'aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:role/billing-role --action-names s3:PutObject',
          },
        ],
        virtualFiles: {
          'trust-policy.json': `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "pods.eks.amazonaws.com" },
    "Action": ["sts:AssumeRole", "sts:TagSession"]
  }]
}`,
        },
        commands: [
          {
            match: ['aws sts get-caller-identity'],
            marksObjective: 'obj-sts-id',
            output: `{\n  "UserId": "AROAEXAMPLE123:eks-billing-pod",\n  "Account": "123456789012",\n  "Arn": "arn:aws:sts::123456789012:assumed-role/billing-role/eks-billing-pod"\n}`,
          },
          {
            match: ['aws eks list-pod-identity-associations', 'list-pod-identity-associations'],
            marksObjective: 'obj-pod-id',
            output: `{\n  "associations": [{\n    "clusterName": "prod-eks",\n    "namespace": "payments",\n    "serviceAccount": "billing-sa",\n    "roleArn": "arn:aws:iam::123456789012:role/billing-role"\n  }]\n}`,
          },
          {
            match: ['aws iam simulate-principal-policy', 'simulate-principal-policy'],
            marksObjective: 'obj-iam-sim',
            output: `EvaluationResults:\n  ActionName: s3:PutObject\n  EvalDecision: explicitDeny (Matched SCP: DenyUnencryptedS3Uploads)\nTip: Add s3:x-amz-server-side-encryption header or bucket default KMS.`,
          },
        ],
      },
      blueprint: {
        filename: 'aws-irsa-oidc.tf',
        language: 'hcl',
        summary: {
          ar: 'ربط EKS Pod Identity و GitHub OIDC في Terraform بدون أي Secret ثابت.',
          en: 'Terraform configuration for EKS Pod Identity and GitHub Actions OIDC federation.',
        },
        code: `resource "aws_iam_role" "billing_pod_role" {
  name = "prod-billing-pod-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "pods.eks.amazonaws.com" }
      Action    = ["sts:AssumeRole", "sts:TagSession"]
    }]
  })
}

resource "aws_eks_pod_identity_association" "billing" {
  cluster_name    = "prod-eks"
  namespace       = "payments"
  service_account = "billing-sa"
  role_arn        = aws_iam_role.billing_pod_role.arn
}`,
        highlights: [
          {
            lineRange: '1-12',
            title: {ar: 'سياسة الثقة لـ EKS Pod Identity', en: 'EKS Pod Identity Trust Policy'},
            explanation: {
              ar: 'تسمح فقط لوكيل pods.eks.amazonaws.com بطلب جلسة مؤقتة مع وسوم التتبع sts:TagSession.',
              en: 'Authorizes the AWS Pod Identity agent to broker scoped STS sessions with session tags.',
            },
          },
          {
            lineRange: '14-19',
            title: {ar: 'عزل الصلاحية بالـ Namespace والـ ServiceAccount', en: 'Namespace + ServiceAccount Binding'},
            explanation: {
              ar: 'يربط الدور حصرياً بحساب billing-sa داخل payments، فلا يستطيع أي Pod آخر انتحال الهوية.',
              en: 'Locks the IAM role strictly to billing-sa inside the payments namespace.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-aws-iam-1',
          question: {
            ar: 'عند تقييم سياسات AWS IAM، إذا كان لدى الدور Allow في Identity Policy و Explicit Deny في Organization SCP، ماذا يحدث؟',
            en: 'If an IAM role has an Allow in its Identity Policy but an Explicit Deny in an AWS Organization SCP, what is the outcome?',
          },
          options: [
            {ar: 'يتم الرفض فوراً (Explicit Deny يغلب أي Allow)', en: 'Access is denied immediately because Explicit Deny always overrides Allow'},
            {ar: 'تنجح العملية لأن Identity Policy أقرب للدور', en: 'Access succeeds because Identity Policy is more specific'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'في منطق تقييم AWS IAM، الرفض الصريح (Explicit Deny) في أي طبقة (SCP أو Permission Boundary أو Resource Policy) يُسقط الطلب نهائياً.',
            en: 'An explicit Deny in any evaluation layer (SCP, boundary, or resource policy) terminates evaluation with a denial.',
          },
        },
      ],
    },
    {
      id: 'aws-vpc-privatelink',
      moduleId: 'aws-devops',
      number: '10.2',
      title: {
        ar: 'شبكات AWS VPC المتقدمة: Multi-AZ و Transit Gateway و PrivateLink',
        en: 'AWS VPC Architecture: Multi-AZ, Transit Gateway & PrivateLink',
      },
      subtitle: {
        ar: 'تصميم شبكات إنتاج عالية التوافر وتقليص تكلفة NAT Gateway عبر VPC Endpoints.',
        en: 'Architect fault-tolerant Multi-AZ VPCs and route S3/ECR traffic over PrivateLink to slash NAT egress.',
      },
      durationMin: 17,
      level: {ar: 'AWS Networking', en: 'AWS Networking'},
      optimizationImpact: {
        category: 'finops',
        metricTitle: {ar: 'تكلفة تمرير البيانات عبر NAT Gateway', en: 'Monthly NAT Data Processing Spend'},
        beforeLabel: {ar: 'سحب صور ECR وملفات S3 عبر NAT العام', en: 'ECR/S3 Traffic Crossing NAT Gateway'},
        afterLabel: {ar: 'Gateway Endpoint (S3) + Interface PrivateLink (ECR)', en: 'S3 Gateway Endpoint + ECR PrivateLink'},
        beforeValue: '$2,450 / mo',
        afterValue: '$420 / mo',
        improvementBadge: {ar: 'توفير 83% من فاتورة الشبكة', en: '83% Egress Savings'},
        improvementPct: 83,
      },
      theoryBlocks: [
        {
          heading: {ar: 'لماذا نهندس Transit Gateway و PrivateLink في الشركات الكبرى؟', en: 'Hub-and-Spoke Transit Gateway & PrivateLink'},
          body: {
            ar: 'عند نمو الشركة من 3 حسابات AWS إلى 40 حساباً، يتحول VPC Peering لشبكة عنكبوتية معقدة (N*(N-1)/2). يحل Transit Gateway المشكلة كمحور مركزي، بينما يبقي PrivateLink الاتصال بـ ECR و Secrets Manager وخدمات الشركاء داخل شبكة AWS العمودية دون عبور الإنترنت أو دفع رسوم NAT الباهظة.',
            en: 'Full-mesh VPC peering collapses at scale. Transit Gateway centralizes routing across dozens of VPCs, while Gateway Endpoints (free for S3/DynamoDB) and Interface Endpoints (PrivateLink) keep traffic private and slash NAT bills.',
          },
        },
      ],
      nodes: [
        {
          id: 'eks-priv',
          label: {ar: 'EKS Private Subnets', en: 'Private Subnet (3 AZs)'},
          sublabel: '10.10.16.0/20',
          icon: 'dns',
          x: 100,
          y: 175,
          role: {ar: 'تشغّل العقد وقواعد البيانات بلا Public IP.', en: 'Hosts workloads with zero public IPs.'},
          commonFailure: {ar: 'نفاد عناوين /24 عند توسع EKS Pods.', en: 'Subnet IP exhaustion on /24 CIDRs.'},
        },
        {
          id: 'vpce',
          label: {ar: 'S3/ECR VPC Endpoints', en: 'PrivateLink Endpoints'},
          sublabel: 'Private AWS Backbone',
          icon: 'lan',
          x: 400,
          y: 105,
          role: {ar: 'يوجه سحب الصور والبيانات داخلياً مجاناً أو بتكلفة ضئيلة.', en: 'Keeps S3/ECR traffic on AWS private backbone.'},
          commonFailure: {ar: 'نسيان تفعيل Private DNS فيفشل حل اسم ecr.dkr.', en: 'Private DNS disabled breaks ECR resolution.'},
        },
        {
          id: 'tgw',
          label: {ar: 'AWS Transit Gateway', en: 'Transit Gateway Hub'},
          sublabel: 'Shared Services & On-Prem',
          icon: 'hub',
          x: 400,
          y: 255,
          role: {ar: 'يربط عشرات الـ VPCs و Direct Connect.', en: 'Connects multi-account VPCs and VPN/DX.'},
          commonFailure: {ar: 'تداخل نطاقات CIDR بين الحسابات.', en: 'Overlapping CIDR blocks across accounts.'},
        },
        {
          id: 'ecr',
          label: {ar: 'Amazon ECR & S3', en: 'ECR / S3 Storage'},
          sublabel: 'Zero Internet Hop',
          icon: 'cloud_done',
          x: 700,
          y: 175,
          role: {ar: 'مستودع الصور والبيانات المحمي بـ Endpoint Policy.', en: 'Private registry guarded by Endpoint Policy.'},
          commonFailure: {ar: 'سياسة Endpoint لا تسمح بـ S3 bucket الخاص بطبقات Docker.', en: 'Missing S3 bucket access for ECR layers.'},
        },
      ],
      edges: [
        {id: 'e-p-v', from: 'eks-priv', to: 'vpce', label: 'Private DNS'},
        {id: 'e-v-e', from: 'vpce', to: 'ecr', label: 'AWS Backbone'},
        {id: 'e-p-t', from: 'eks-priv', to: 'tgw', label: 'Cross-VPC'},
      ],
      steps: [
        {
          id: 'aws-vpc-1',
          title: {ar: '1. توجيه طلبات ECR و S3 عبر PrivateLink بلا عبور NAT', en: '1. Route ECR & S3 Traffic Directly via VPC Endpoints'},
          narration: {
            ar: 'عند سحب صورة Docker من ECR، يوجّه Private DNS الطلب عبر واجهة PrivateLink مباشرة بدلاً من خروجه لـ NAT Gateway ودفع 0.045$/GB.',
            en: 'Private DNS resolves ECR straight to the Interface Endpoint ENI while S3 layer downloads pass through the free S3 Gateway Endpoint.',
          },
          activeNodeIds: ['eks-priv', 'vpce', 'ecr'],
          activeEdgeIds: ['e-p-v', 'e-v-e'],
          nodeStatuses: {'eks-priv': 'active', vpce: 'healthy', tgw: 'idle', ecr: 'healthy'},
          metrics: [
            {label: {ar: 'تكلفة نقل S3', en: 'S3 Transfer Cost'}, value: '$0 / GB', tone: 'nominal'},
            {label: {ar: 'مسار الإنترنت', en: 'Public Hop'}, value: 'None (Private)', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@aws-net:~$',
        missionTitle: {ar: 'تحقق من VPC Endpoints وحلول التوجيه في Transit Gateway', en: 'Audit VPC Endpoints & Transit Gateway Routes'},
        scenarioContext: {
          ar: 'اكتشف سبب مرور ترافيك ECR عبر NAT Gateway وتأكد من ارتباط S3 Gateway Endpoint بجدول التوجيه.',
          en: 'Diagnose why private subnets hit NAT for ECR/S3 and inspect VPC endpoints and route tables.',
        },
        objectives: [
          {
            id: 'obj-vpce',
            instruction: {ar: 'اعرض نقاط النهاية الفعالة عبر aws ec2 describe-vpc-endpoints', en: 'List active VPC endpoints with aws ec2 describe-vpc-endpoints'},
            hintCommand: 'aws ec2 describe-vpc-endpoints',
          },
          {
            id: 'obj-tgw',
            instruction: {ar: 'افحص مرفقات Transit Gateway عبر aws ec2 describe-transit-gateway-attachments', en: 'Inspect Transit Gateway VPC attachments'},
            hintCommand: 'aws ec2 describe-transit-gateway-attachments',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['aws ec2 describe-vpc-endpoints', 'describe-vpc-endpoints'],
            marksObjective: 'obj-vpce',
            output: `vpce-0a1b2c  com.amazonaws.eu-west-1.s3        Gateway    state: available  RouteTables: [rtb-priv-a, rtb-priv-b]\nvpce-0d4e5f  com.amazonaws.eu-west-1.ecr.dkr   Interface  PrivateDnsEnabled: true`,
          },
          {
            match: ['aws ec2 describe-transit-gateway-attachments', 'describe-transit-gateway-attachments'],
            marksObjective: 'obj-tgw',
            output: `tgw-attach-prod-eks   ResourceType: vpc  State: available  Cidr: 10.10.0.0/16\ntgw-attach-shared     ResourceType: vpc  State: available  Cidr: 10.20.0.0/16`,
          },
        ],
      },
      blueprint: {
        filename: 'aws-vpc-endpoints.tf',
        language: 'hcl',
        summary: {
          ar: 'إعداد S3 Gateway Endpoint المجاني و ECR PrivateLink لخفض تكلفة NAT.',
          en: 'Terraform config for S3 Gateway Endpoint and ECR Interface PrivateLink endpoints.',
        },
        code: `resource "aws_vpc_endpoint" "s3_gateway" {
  vpc_id            = aws_vpc.prod.id
  service_name      = "com.amazonaws.eu-west-1.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = aws_route_table.private[*].id
}

resource "aws_vpc_endpoint" "ecr_dkr" {
  vpc_id              = aws_vpc.prod.id
  service_name        = "com.amazonaws.eu-west-1.ecr.dkr"
  vpc_endpoint_type   = "Interface"
  private_dns_enabled = true
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.vpce_https.id]
}`,
        highlights: [
          {
            lineRange: '1-6',
            title: {ar: 'S3 Gateway Endpoint المجاني', en: 'Zero-Cost S3 Gateway Endpoint'},
            explanation: {
              ar: 'يضيف مسار Prefix List في Route Table ويوجه 100% من تحميلات S3 وطبقات ECR مجاناً.',
              en: 'Injects prefix-list routes directly into private route tables at $0 hourly and $0/GB.',
            },
          },
          {
            lineRange: '8-15',
            title: {ar: 'Private DNS على Interface Endpoint', en: 'Private DNS Enabled for ECR'},
            explanation: {
              ar: 'يجعل أسماء ECR تُحل تلقائياً لعناوين IP خاصة داخل الشبكة بلا تعديل كود Kubernetes.',
              en: 'Resolves standard ECR hostnames transparently to private ENI IPs inside the VPC.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-aws-vpc-1',
          question: {
            ar: 'عند إنشاء VPC Interface Endpoint لـ Amazon ECR، ما الإعداد الإلزامي لكي يسحب kubelet الصور خاصاً دون تغيير أسماء الصور؟',
            en: 'Which setting on an ECR Interface VPC Endpoint allows kubelet to pull private images seamlessly using standard ECR URLs?',
          },
          options: [
            {ar: 'تفعيل private_dns_enabled مع تمكين DNS Hostnames في الـ VPC', en: 'Enabling private_dns_enabled together with VPC DNS Hostnames'},
            {ar: 'إضافة Internet Gateway إلى Private Subnet', en: 'Attaching an Internet Gateway to the private subnet'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'بدون Private DNS، تستمر الاستعلامات في حل اسم ECR إلى عناوين IP عامة وتعود للعبور عبر NAT Gateway.',
            en: 'Without Private DNS enabled, ECR domains continue resolving to public IPs instead of the private ENIs.',
          },
        },
      ],
    },
    {
      id: 'aws-eks-karpenter',
      moduleId: 'aws-devops',
      number: '10.3',
      title: {
        ar: 'Amazon EKS الإنتاجي: VPC CNI وتوسيع Karpenter وتوفير 50%',
        en: 'Amazon EKS Production: VPC CNI, ALB Controller & Karpenter',
      },
      subtitle: {
        ar: 'حل مشكلة نفاد عناوين IP في VPC CNI باستخدام Prefix Delegation وتشغيل Karpenter لاختيار أفضل عقد Spot.',
        en: 'Solve VPC CNI IP exhaustion with Prefix Delegation and run Karpenter consolidation with Spot instances.',
      },
      durationMin: 19,
      level: {ar: 'AWS EKS', en: 'AWS EKS'},
      optimizationImpact: {
        category: 'finops',
        metricTitle: {ar: 'تكلفة عقد العمال وزمن إقلاع العقدة في EKS', en: 'EKS Worker Compute Spend & Node Launch Time'},
        beforeLabel: {ar: 'Managed Node Groups ثابتة (On-Demand + Cluster Autoscaler)', en: 'Static On-Demand ASGs + Cluster Autoscaler'},
        afterLabel: {ar: 'Karpenter NodePool (Spot + Consolidation + Prefix CNI)', en: 'Karpenter Spot Consolidation + CNI Prefix Mode'},
        beforeValue: '$4,800/mo · 3m20s',
        afterValue: '$2,150/mo · 42s',
        improvementBadge: {ar: 'توفير 55% وتسريع 4.7x', en: '55% Savings · 4.7x Faster Scale'},
        improvementPct: 55,
      },
      theoryBlocks: [
        {
          heading: {ar: 'سر تميّز مهندس AWS EKS في المقابلات الكبرى', en: 'EKS VPC CNI & Karpenter Internals'},
          body: {
            ar: 'يمنح AWS VPC CNI كل Pod عنوان IP حقيقياً من الـ VPC، لكن الحد الأقصى للـ ENI على m5.large كان يقيّد عدد الـ Pods بـ 29 فقط! تفعيل ENABLE_PREFIX_DELEGATION يرفع السعة إلى 110 Pods بنفس العقدة. ومع Karpenter، تُنشأ عقد Spot/On-Demand مناسبة للحمل خلال ~42 ثانية وتُدمج العقد الفارغة تلقائياً.',
            en: 'AWS VPC CNI assigns native VPC IPs to pods, capping small instances unless Prefix Delegation (/28 blocks) is enabled. Karpenter provisions right-sized Spot/On-Demand nodes directly via EC2 Fleet in ~42s and consolidates underutilized nodes.',
          },
        },
      ],
      nodes: [
        {
          id: 'alb',
          label: {ar: 'AWS Load Balancer Ctrl', en: 'AWS ALB Controller'},
          sublabel: 'IP Target Mode',
          icon: 'alt_route',
          x: 100,
          y: 175,
          role: {ar: 'يوجه الترافيك مباشرة لـ Pod IP في VPC.', en: 'Routes ALB traffic directly to native Pod IPs.'},
          commonFailure: {ar: 'نسيان وسوم subnet discovery في الـ VPC.', en: 'Missing kubernetes.io/role/elb subnet tags.'},
        },
        {
          id: 'cni',
          label: {ar: 'VPC CNI Prefix Mode', en: 'VPC CNI (/28 Prefix)'},
          sublabel: '110 Pods / Node',
          icon: 'lan',
          x: 400,
          y: 175,
          role: {ar: 'يخصص شرائح /28 للعقدة بدلاً من IP مفرد.', en: 'Allocates /28 CIDR prefixes to node ENIs.'},
          commonFailure: {ar: 'تجزؤ Subnet يمنع إيجاد /28 متصلة.', en: 'Fragmented subnet blocks /28 allocation.'},
        },
        {
          id: 'karp',
          label: {ar: 'Karpenter NodePool', en: 'Karpenter Provisioner'},
          sublabel: 'Spot + Consolidation',
          icon: 'auto_awesome',
          x: 700,
          y: 175,
          role: {ar: 'ينتقي أرخص مثيل EC2 مناسب لـ Pending Pods.', en: 'Selects cheapest EC2 instance family for Pending Pods.'},
          commonFailure: {ar: 'عدم وجود Disruption Budget يحمي قواعد البيانات.', en: 'Missing PodDisruptionBudget during consolidation.'},
        },
      ],
      edges: [
        {id: 'e-a-c', from: 'alb', to: 'cni', label: 'Direct Pod IP'},
        {id: 'e-c-k', from: 'cni', to: 'karp', label: 'Pending Pods Trigger'},
      ],
      steps: [
        {
          id: 'aws-eks-1',
          title: {ar: '1. تفعيل Prefix Delegation + جدولة Karpenter لعقد Spot', en: '1. Prefix Delegation + Karpenter Spot Right-Sizing'},
          narration: {
            ar: 'يفتح /28 Prefix Delegation مجالاً لـ 110 Pods على العقدة، وعند وصول طلبات مفاجئة يطلق Karpenter عقدة Spot c6i/m6i خلال 42 ثانية.',
            en: 'Prefix Delegation unlocks dense pod packing, while Karpenter directly launches diversified Spot instances in ~42 seconds.',
          },
          activeNodeIds: ['alb', 'cni', 'karp'],
          activeEdgeIds: ['e-a-c', 'e-c-k'],
          nodeStatuses: {alb: 'healthy', cni: 'healthy', karp: 'active'},
          metrics: [
            {label: {ar: 'سعة العقدة', en: 'Max Pods / Node'}, value: '29 → 110', tone: 'nominal'},
            {label: {ar: 'زمن إضافة عقدة', en: 'Node Ready Time'}, value: '42s', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@eks-prod:~$',
        missionTitle: {ar: 'تشغيل وضبط Amazon EKS مع Karpenter و VPC CNI', en: 'Inspect EKS Cluster, VPC CNI Addon & Karpenter NodePools'},
        scenarioContext: {
          ar: 'حدّث إعداد kubeconfig لعنقود prod-eks وافحص إضافة vpc-cni وحالة NodePools في Karpenter.',
          en: 'Connect kubectl to prod-eks, verify VPC CNI prefix mode, and audit Karpenter NodeClaims.',
        },
        objectives: [
          {
            id: 'obj-eks-ctx',
            instruction: {ar: 'حدث kubeconfig عبر aws eks update-kubeconfig --name prod-eks', en: 'Configure kubectl context with aws eks update-kubeconfig'},
            hintCommand: 'aws eks update-kubeconfig --name prod-eks --region eu-west-1',
          },
          {
            id: 'obj-cni-env',
            instruction: {ar: 'تحقق من تفعيل ENABLE_PREFIX_DELEGATION في DaemonSet aws-node', en: 'Check ENABLE_PREFIX_DELEGATION on aws-node daemonset'},
            hintCommand: 'kubectl set env daemonset aws-node -n kube-system --list',
          },
          {
            id: 'obj-karp-get',
            instruction: {ar: 'اعرض العقد المدارة عبر Karpenter باستخدام kubectl get nodeclaims', en: 'List active Karpenter NodeClaims'},
            hintCommand: 'kubectl get nodeclaims',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['aws eks update-kubeconfig'],
            marksObjective: 'obj-eks-ctx',
            output: `Updated context arn:aws:eks:eu-west-1:123456789012:cluster/prod-eks in ~/.kube/config`,
          },
          {
            match: ['kubectl set env daemonset aws-node', 'aws-node'],
            marksObjective: 'obj-cni-env',
            output: `# daemonsets.apps aws-node, container aws-node\nENABLE_PREFIX_DELEGATION=true\nWARM_PREFIX_TARGET=1`,
          },
          {
            match: ['kubectl get nodeclaims', 'get nodeclaims'],
            marksObjective: 'obj-karp-get',
            output: `NAME            TYPE         ZONE         NODE                          READY   AGE\ngeneral-x9k2p   m6i.xlarge   eu-west-1a   ip-10-10-18-42.ec2.internal   True    14m\ngeneral-spot4   c6i.2xlarge  eu-west-1b   ip-10-10-34-19.ec2.internal   True    4m`,
          },
        ],
      },
      blueprint: {
        filename: 'karpenter-nodepool.yaml',
        language: 'yaml',
        summary: {
          ar: 'تعريف Karpenter NodePool مع دمج العقد Spot/On-Demand وتقليص الهدر.',
          en: 'Production Karpenter NodePool manifest with multi-family Spot diversification and consolidation.',
        },
        code: `apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: general-spot
spec:
  template:
    spec:
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
        - key: karpenter.k8s.aws/instance-family
          operator: In
          values: ["m6i", "c6i", "r6i"]
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 30s`,
        highlights: [
          {
            lineRange: '8-14',
            title: {ar: 'تنويع عائلات Spot لتفادي الانقطاع', en: 'Multi-Family Spot Diversification'},
            explanation: {
              ar: 'يسمح لـ Karpenter باختيار m6i أو c6i أو r6i حسب السعة المتوفرة والسعر الأقل في لحظة الطلب.',
              en: 'Lets Karpenter pick across multiple EC2 families so Spot capacity interruptions rarely stall scaling.',
            },
          },
          {
            lineRange: '15-17',
            title: {ar: 'الدمج التلقائي للعقد الخاملة', en: 'Automatic Underutilized Consolidation'},
            explanation: {
              ar: 'يضغط الـ Pods على عقد أقل عند انخفاض الضغط بعد 30 ثانية لتوفير فاتورة EC2.',
              en: 'Bins pods onto fewer right-sized nodes 30s after traffic drops to maximize FinOps savings.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-aws-eks-1',
          question: {
            ar: 'ما الميزة الأساسية لـ ENABLE_PREFIX_DELEGATION في AWS VPC CNI؟',
            en: 'What problem does ENABLE_PREFIX_DELEGATION solve in Amazon EKS VPC CNI?',
          },
          options: [
            {ar: 'تخصيص كتل /28 (16 IP دفعة واحدة) مما يرفع عدد الـ Pods المسموحة على العقد الصغيرة دون استهلاك ENIs', en: 'Allocates /28 IP prefixes (16 IPs per slot) to pack far more pods per EC2 node without ENI exhaustion'},
            {ar: 'تشفير القرص الجذري لعقد Worker', en: 'Encrypts EBS root volumes on worker nodes'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'كل ENI يتحمل عدداً محدوداً من الـ Secondary IPs، وعند استبدال كل IP مفرد بكتلة /28 تتضاعف سعة الـ Pods أكثر من 3 مرات.',
            en: 'Replacing individual secondary IPs with /28 prefixes multiplies pod density without exceeding EC2 ENI limits.',
          },
        },
      ],
    },
    {
      id: 'aws-codepipeline-codedeploy',
      moduleId: 'aws-devops',
      number: '10.4',
      title: {
        ar: 'AWS CodePipeline و CodeBuild و CodeDeploy (Blue/Green & Canary)',
        en: 'AWS CI/CD: CodePipeline, CodeBuild Cache & CodeDeploy Blue/Green',
      },
      subtitle: {
        ar: 'تسريع CodeBuild بـ S3/Docker Layer Cache وإطلاق تحديثات آمنة بـ CodeDeploy وتراجع تلقائي عند ارتفاع 5xx.',
        en: 'Accelerate CodeBuild with S3/Docker caching and automate Canary/Blue-Green rollouts with CloudWatch rollback alarms.',
      },
      durationMin: 16,
      level: {ar: 'AWS CI/CD', en: 'AWS CI/CD'},
      optimizationImpact: {
        category: 'speed',
        metricTitle: {ar: 'زمن البناء والنشر الكامل على AWS', en: 'CodeBuild + CodeDeploy Duration'},
        beforeLabel: {ar: 'CodeBuild بدون كاش + تحديث In-Place', en: 'Cold CodeBuild + Risky In-Place Deploy'},
        afterLabel: {ar: 'S3 Cache + Local Docker Cache + Canary 10%', en: 'Layered Cache + Automated Canary Rollback'},
        beforeValue: '16m 20s',
        afterValue: '4m 05s',
        improvementBadge: {ar: 'تسريع 75% ونشر آمن', en: '4x Faster & Zero-Downtime'},
        improvementPct: 75,
      },
      theoryBlocks: [
        {
          heading: {ar: 'هندسة خط CI/CD متكامل أصيل داخل AWS', en: 'Native AWS CI/CD Architecture'},
          body: {
            ar: 'يربط AWS CodePipeline المراحل المتسلسلة: Source (CodeConnections لـ GitHub) ← Build (CodeBuild مع buildspec.yml وكاش S3/Docker) ← Deploy (CodeDeploy عبر ECS أو Lambda). القوة الحقيقية في ربط CodeDeploy بـ CloudWatch Alarms لإلغاء النشر تلقائياً خلال ثوانٍ إذا ارتفعت أخطاء 5xx أثناء مرحلة Canary 10%.',
            en: 'CodePipeline orchestrates GitHub CodeConnections -> CodeBuild (leveraging S3 + local Docker layer caches in buildspec.yml) -> CodeDeploy Canary/Blue-Green traffic shifting with automated CloudWatch alarm rollbacks.',
          },
        },
      ],
      nodes: [
        {
          id: 'src',
          label: {ar: 'GitHub / CodeConnections', en: 'GitHub Source'},
          sublabel: 'Webhook Push',
          icon: 'merge_type',
          x: 95,
          y: 175,
          role: {ar: 'يطلق الـ Pipeline فور دمج PR في main.', en: 'Triggers CodePipeline on main branch push.'},
          commonFailure: {ar: 'صلاحية CodeConnections منتهية.', en: 'Revoked OAuth connection token.'},
        },
        {
          id: 'cb',
          label: {ar: 'AWS CodeBuild', en: 'CodeBuild + S3 Cache'},
          sublabel: 'buildspec.yml',
          icon: 'build',
          x: 375,
          y: 175,
          role: {ar: 'يبني الصورة ويرفعها لـ ECR مع فحص Trivy.', en: 'Builds Docker image with layer cache and pushes to ECR.'},
          commonFailure: {ar: 'غياب LOCAL_DOCKER_LAYER_CACHE يبطئ كل بناء.', en: 'Cold builds without Docker layer cache.'},
        },
        {
          id: 'cd',
          label: {ar: 'AWS CodeDeploy', en: 'CodeDeploy Blue/Green'},
          sublabel: 'Canary 10% · 5m',
          icon: 'swap_horiz',
          x: 685,
          y: 175,
          role: {ar: 'يحول 10% من الترافيك أولاً ويراقب Alarm 5xx.', en: 'Shifts 10% traffic to Green and watches CloudWatch alarms.'},
          commonFailure: {ar: 'عدم تفعيل Auto-Rollback عند فشل الاختبار.', en: 'Missing rollback configuration on alarm.'},
        },
      ],
      edges: [
        {id: 'e-s-cb', from: 'src', to: 'cb', label: 'Artifact ZIP'},
        {id: 'e-cb-cd', from: 'cb', to: 'cd', label: 'imagedefinitions'},
      ],
      steps: [
        {
          id: 'aws-cp-1',
          title: {ar: '1. بناء سريع بكاش الطبقات وتحويل 10% ترافيك Canary', en: '1. Cached CodeBuild & 10% Canary Traffic Shift'},
          narration: {
            ar: 'يستعيد CodeBuild طبقات node_modules/Docker من S3 خلال ثوانٍ، ثم ينشر CodeDeploy نسخة Green ويختبرها على 10% من المستخدمين قبل الإحلال الكامل.',
            en: 'CodeBuild restores cached layers in seconds, and CodeDeploy sends 10% canary traffic to Green while monitoring CloudWatch 5xx alarms.',
          },
          activeNodeIds: ['src', 'cb', 'cd'],
          activeEdgeIds: ['e-s-cb', 'e-cb-cd'],
          nodeStatuses: {src: 'healthy', cb: 'healthy', cd: 'active'},
          metrics: [
            {label: {ar: 'زمن البناء', en: 'Build Time'}, value: '4m 05s', tone: 'nominal'},
            {label: {ar: 'حماية Rollback', en: 'Canary Guard'}, value: '5xx Alarm Active', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@aws-cicd:~$',
        missionTitle: {ar: 'تشغيل ومراقبة AWS CodePipeline و CodeDeploy', en: 'Trigger CodePipeline & Inspect Blue/Green Deployment'},
        scenarioContext: {
          ar: 'ابدأ تنفيذ Pipeline لخدمة checkout وتابع حالة المرحلة الحالية وحالة نشر CodeDeploy.',
          en: 'Inspect pipeline state, trigger a release, and verify CodeDeploy canary traffic shift.',
        },
        objectives: [
          {
            id: 'obj-cp-state',
            instruction: {ar: 'اعرض حالة مراحل Pipeline via aws codepipeline get-pipeline-state', en: 'Inspect stage status with aws codepipeline get-pipeline-state'},
            hintCommand: 'aws codepipeline get-pipeline-state --name prod-checkout-pipe',
          },
          {
            id: 'obj-cd-get',
            instruction: {ar: 'تحقق من تقدم Blue/Green via aws deploy get-deployment', en: 'Verify CodeDeploy canary deployment status'},
            hintCommand: 'aws deploy get-deployment --deployment-id d-9X4K2L8P1',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['aws codepipeline get-pipeline-state', 'get-pipeline-state'],
            marksObjective: 'obj-cp-state',
            output: `Stage: Source -> Succeeded (commit 84c91f2)\nStage: Build  -> Succeeded (3m 18s · S3 cache hit)\nStage: Deploy -> InProgress (CodeDeploy Canary10Percent5Minutes)`,
          },
          {
            match: ['aws deploy get-deployment', 'get-deployment'],
            marksObjective: 'obj-cd-get',
            output: `deploymentId: d-9X4K2L8P1\nstatus: InProgress\ntrafficRoutingConfig: TimeBasedCanary (10% -> Green)\nrollbackInformation: Enabled (Alarm: prod-checkout-5xx-high == OK)`,
          },
        ],
      },
      blueprint: {
        filename: 'buildspec.yml',
        language: 'yaml',
        summary: {
          ar: 'ملف CodeBuild مع تسجيل دخول ECR وتفعيل S3/Docker caching وإصدار artifact النشر.',
          en: 'Production buildspec.yml with ECR login, S3 cache, and imagedefinitions output.',
        },
        code: `version: 0.2
phases:
  pre_build:
    commands:
      - aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REPO
  build:
    commands:
      - docker build --cache-from $ECR_REPO:latest -t $ECR_REPO:$CODEBUILD_RESOLVED_SOURCE_VERSION .
  post_build:
    commands:
      - docker push $ECR_REPO:$CODEBUILD_RESOLVED_SOURCE_VERSION
      - printf '[{"name":"api","imageUri":"%s:%s"}]' $ECR_REPO $CODEBUILD_RESOLVED_SOURCE_VERSION > imagedefinitions.json
artifacts:
  files: imagedefinitions.json
cache:
  paths:
    - '/root/.npm/**/*'`,
        highlights: [
          {
            lineRange: '8-12',
            title: {ar: 'وسم الصورة بالـ Git Commit SHA وإنتاج imagedefinitions.json', en: 'Immutable Commit SHA Tagging & Artifact'},
            explanation: {
              ar: 'وسم الصورة بالـ Commit SHA يمنع تضارب latest ويمكّن CodeDeploy من استرجاع أي نسخة بدقة.',
              en: 'Tagging with the exact commit SHA guarantees immutable traceability and deterministic rollbacks.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-aws-cicd-1',
          question: {
            ar: 'كيف توقف نشر CodeDeploy Blue/Green تلقائياً إذا تسببت النسخة الجديدة في أخطاء HTTP 500؟',
            en: 'How do you trigger an automatic rollback during an AWS CodeDeploy Blue/Green or Canary deployment?',
          },
          options: [
            {ar: 'ربط Deployment Group بـ CloudWatch Alarm يراقب أخطاء 5xx وتفعيل autoRollbackConfiguration', en: 'Attach CloudWatch 5xx alarms to the Deployment Group with autoRollbackConfiguration enabled'},
            {ar: 'حذف مستودع ECR يدوياً أثناء النشر', en: 'Manually delete the ECR repository mid-deploy'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'يراقب CodeDeploy الإنذارات المحددة خلال فترة الخبز (Bake time) ويعيد 100% من الترافيك للبيئة الزرقاء فوراً عند التحول لـ ALARM.',
            en: 'CodeDeploy watches linked CloudWatch alarms throughout traffic shifting and reverts 100% back to Blue on alarm.',
          },
        },
      ],
    },
    {
      id: 'aws-cloudwatch-eventbridge',
      moduleId: 'aws-devops',
      number: '10.5',
      title: {
        ar: 'مراقبة AWS CloudWatch و X-Ray وأتمتة الاستجابة عبر EventBridge',
        en: 'AWS Observability: CloudWatch Logs Insights, X-Ray & EventBridge',
      },
      subtitle: {
        ar: 'كتابة استعلامات Logs Insights لتحليل الأعطال في ثوانٍ وربط EventBridge + Lambda للإصلاح الذاتي.',
        en: 'Query millions of logs in seconds with CloudWatch Logs Insights and build self-healing EventBridge + Lambda rules.',
      },
      durationMin: 15,
      level: {ar: 'AWS Observability', en: 'AWS Observability'},
      optimizationImpact: {
        category: 'reliability',
        metricTitle: {ar: 'متوسط زمن كشف العطل واستعادة الخدمة (MTTR)', en: 'Mean Time to Detect & Remediate (MTTR)'},
        beforeLabel: {ar: 'بحث يدوي في السجلات بدون Retention', en: 'Manual Log Grep + Infinite Log Retention'},
        afterLabel: {ar: 'Logs Insights + 30d Retention + EventBridge Auto-Heal', en: 'Indexed Logs Insights + Retention FinOps + Auto-Heal'},
        beforeValue: '28 min MTTR',
        afterValue: '2.5 min MTTR',
        improvementBadge: {ar: 'تسريع MTTR 11x وتوفير 60% تخزين', en: '11x Faster MTTR · 60% Log Savings'},
        improvementPct: 91,
      },
      theoryBlocks: [
        {
          heading: {ar: 'رؤية شاملة مع ضبط تكلفة CloudWatch Logs', en: 'CloudWatch Cost Governance & Event-Driven Automation'},
          body: {
            ar: 'ترك Log Groups بوضع Never Expire يراكم تكاليف تخزين ضخمة؛ ضبط Retention لـ 30 يوماً وأرشفة سجلات التدقيق لـ S3 Glacier يوفر أكثر من 60%. وعند إطلاق EventBridge عند تغير حالة Alarm، يمكن لـ Lambda جمع Trace من X-Ray أو أخذ Thread Dump تلقائياً قبل استبدال الحاوية.',
            en: 'Default Never Expire retention drains CloudWatch budgets; setting 30-day retention and S3 archival cuts storage 60%. EventBridge + Lambda pairs turn alarms into immediate diagnostic capture and self-healing actions.',
          },
        },
      ],
      nodes: [
        {
          id: 'ci',
          label: {ar: 'CloudWatch Insights & X-Ray', en: 'Container Insights & X-Ray'},
          sublabel: 'Logs + Spans',
          icon: 'monitoring',
          x: 100,
          y: 175,
          role: {ar: 'يجمع مؤشرات EKS والـ Traces في مكان واحد.', en: 'Aggregates EKS metrics, structured JSON logs, and X-Ray traces.'},
          commonFailure: {ar: 'سجلات غير منظمة Plaintext تصعّب الفلترة.', en: 'Unstructured plaintext logs break JSON queries.'},
        },
        {
          id: 'eb',
          label: {ar: 'Amazon EventBridge', en: 'EventBridge Rule Bus'},
          sublabel: 'Alarm State Change',
          icon: 'bolt',
          x: 400,
          y: 175,
          role: {ar: 'يلتقط أحداث ALARM أو EC2 Spot Interruption فوراً.', en: 'Routes CloudWatch alarms and Spot 2-min warnings.'},
          commonFailure: {ar: 'قاعدة Event Pattern لا تطابق source الصحيح.', en: 'Event pattern mismatch silently drops events.'},
        },
        {
          id: 'lmb',
          label: {ar: 'AWS Lambda Auto-Heal', en: 'Lambda Remediation & Slack'},
          sublabel: 'SSM / PagerDuty',
          icon: 'auto_fix_high',
          x: 700,
          y: 175,
          role: {ar: 'ينفذ تشغيل Runbook أو عزل عقدة مريضة وإشعار الفريق.', en: 'Runs remediation runbook and dispatches contextual alert.'},
          commonFailure: {ar: 'نسيان Dead Letter Queue (SQS DLQ) للأحداث الفاشلة.', en: 'No DLQ configured for failed Lambda invocations.'},
        },
      ],
      edges: [
        {id: 'e-c-e', from: 'ci', to: 'eb', label: 'Alarm Trigger'},
        {id: 'e-e-l', from: 'eb', to: 'lmb', label: 'JSON Event'},
      ],
      steps: [
        {
          id: 'aws-cw-1',
          title: {ar: '1. تحليل سريع عبر Logs Insights واستجابة EventBridge التلقائية', en: '1. Logs Insights Query & EventBridge Remediation'},
          narration: {
            ar: 'تُظهر CloudWatch Logs Insights أعلى المسارات فشلاً خلال ثوانٍ، وبينما تنشئ EventBridge تذكرة الحادثة، تحقن Lambda لقطة تشخيصية مباشرة في Slack.',
            en: 'Logs Insights isolates top failing endpoints in seconds while EventBridge triggers Lambda to attach trace snapshots directly to the incident channel.',
          },
          activeNodeIds: ['ci', 'eb', 'lmb'],
          activeEdgeIds: ['e-c-e', 'e-e-l'],
          nodeStatuses: {ci: 'healthy', eb: 'active', lmb: 'healthy'},
          metrics: [
            {label: {ar: 'زمن الاستعلام', en: 'Query Latency'}, value: '1.4s / 10GB', tone: 'nominal'},
            {label: {ar: 'سياسة الحفظ', en: 'Log Retention'}, value: '30d (FinOps)', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@aws-obs:~$',
        missionTitle: {ar: 'استعلام CloudWatch Logs Insights وضبط Retention FinOps', en: 'Run Logs Insights Query & Enforce Log Retention Policy'},
        scenarioContext: {
          ar: 'ابحث في سجلات API الإنتاج عن أبطأ الطلبات واضبط مدة الاحتفاظ بـ Log Group إلى 30 يوماً لتوفير التكلفة.',
          en: 'Query production API logs for p99 latency spikes and enforce a 30-day retention policy via AWS CLI.',
        },
        objectives: [
          {
            id: 'obj-cw-query',
            instruction: {ar: 'ابدأ استعلام Logs Insights عبر aws logs start-query', en: 'Run a Logs Insights query with aws logs start-query'},
            hintCommand: 'aws logs start-query --log-group-name /eks/prod/checkout --query-string "filter status >= 500 | stats count() by path"',
          },
          {
            id: 'obj-cw-ret',
            instruction: {ar: 'اضبط مدة الاحتفاظ 30 يوماً عبر aws logs put-retention-policy', en: 'Set 30-day FinOps retention via aws logs put-retention-policy'},
            hintCommand: 'aws logs put-retention-policy --log-group-name /eks/prod/checkout --retention-in-days 30',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['aws logs start-query', 'start-query'],
            marksObjective: 'obj-cw-query',
            output: `queryId: "q-81a92c"\nResults:\n  path: /api/v2/payments/confirm   count: 142 (HTTP 504)\n  path: /api/v2/cart/sync          count: 9   (HTTP 502)`,
          },
          {
            match: ['aws logs put-retention-policy', 'put-retention-policy'],
            marksObjective: 'obj-cw-ret',
            output: `Updated /eks/prod/checkout retention policy: Never Expire -> 30 days (Est. saving: $340/mo).`,
          },
        ],
      },
      blueprint: {
        filename: 'cloudwatch-insights-finops.tf',
        language: 'hcl',
        summary: {
          ar: 'إنشاء Log Group بمدة حفظ 30 يوماً وتنبيه Metric Filter مربوط بـ EventBridge.',
          en: 'Terraform config enforcing 30-day CloudWatch log retention and 5xx metric alarm.',
        },
        code: `resource "aws_cloudwatch_log_group" "checkout_api" {
  name              = "/eks/prod/checkout"
  retention_in_days = 30
  kms_key_id        = aws_kms_key.logs.arn
}

resource "aws_cloudwatch_log_metric_filter" "api_5xx" {
  name           = "checkout-5xx-errors"
  pattern        = "{ $.status >= 500 }"
  log_group_name = aws_cloudwatch_log_group.checkout_api.name
  metric_transformation {
    name      = "Checkout5xxCount"
    namespace = "Prod/Checkout"
    value     = "1"
  }
}`,
        highlights: [
          {
            lineRange: '1-5',
            title: {ar: 'منع بقاء السجلات للأبد (Retention 30d)', en: 'FinOps Log Retention Cap & KMS Encryption'},
            explanation: {
              ar: 'يمنع تراكم تيرابايتات من السجلات القديمة غير المقروءة مع الالتزام بتشفير KMS.',
              en: 'Eliminates unbounded CloudWatch storage growth while meeting enterprise KMS encryption rules.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-aws-cw-1',
          question: {
            ar: 'ما أسرع إجراء فوري لتقليل فاتورة CloudWatch Logs دون خسارة مراقبة الأخطاء الحالية؟',
            en: 'What is the highest-impact immediate FinOps step to reduce CloudWatch Logs costs safely?',
          },
          options: [
            {ar: 'تحديد retention_in_days (مثلاً 14–30 يوماً) بدل Never Expire وإزالة سجلات Debug الزائدة من الإنتاج', en: 'Set explicit retention_in_days (e.g., 14–30d) instead of Never Expire and filter verbose debug logs'},
            {ar: 'حذف كل CloudWatch Alarms', en: 'Delete all CloudWatch Alarms'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'الاحتفاظ الافتراضي في CloudWatch هو Never Expire، مما يضاعف الفاتورة شهراً بعد شهر على سجلات قديمة لا تُستخدم.',
            en: 'CloudWatch defaults to Never Expire, compounding storage charges indefinitely unless bounded by retention policies.',
          },
        },
      ],
    },
  ],
};

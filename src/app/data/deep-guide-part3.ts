import {LessonDeepGuide} from '../models/devops.model';

export const DEEP_GUIDES_PART_3: Record<string, LessonDeepGuide> = {
  'cloud-vpc-subnets': {
    mindMap: {
      rootTitle: {ar: 'تصميم VPC السحابية: Public/Private Subnets و NAT', en: 'Cloud VPC Design: Public/Private Subnets & NAT Gateway'},
      rootSubtitle: {ar: 'كيف تعزل قواعد البيانات عن الإنترنت مع السماح لها بالتحديث الآمن؟', en: 'Isolating production databases from public IPs while keeping safe egress'},
      branches: [
        {
          id: 'vpc-subnets',
          title: {ar: 'الفرق الحقيقي بين Public و Private Subnet (Route Table)', en: 'What Makes a Subnet Public vs Private?'},
          tone: 'blue',
          icon: 'hub',
          summary: {ar: 'وجود route يشير إلى Internet Gateway (igw) يجعل الشبكة عامة؛ توجيه 0.0.0.0/0 إلى NAT Gateway يبقيها خاصة.', en: 'A subnet is Public only if its route table sends 0.0.0.0/0 to an IGW; Private subnets route via NAT.'},
          children: [
            {
              id: 'cidr-planning',
              label: {ar: 'تجنب تداخل CIDRs عند تصميم الشبكات (/16 و /24)', en: 'Non-Overlapping CIDR Blocks (/16 -> /24)'},
              detail: {ar: 'اختيار 10.0.0.0/16 للإنتاج و 10.1.0.0/16 للتجربة يمنع تعارض التوجيه مستقبلاً عند ربط VPC Peering أو Transit Gateway.', en: 'Keep prod (10.0/16) and staging (10.1/16) CIDRs distinct so VPC Peering works later.'},
              commandSnippet: 'aws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0123',
            },
          ],
        },
        {
          id: 'sg-vs-nacl',
          title: {ar: 'Security Groups (Stateful) مقابل NACLs (Stateless)', en: 'Stateful Security Groups vs Stateless NACLs'},
          tone: 'emerald',
          icon: 'security',
          summary: {ar: 'Security Group تتذكر الرد التلقائي وتطبق على الموارد؛ NACL تفحص الدخول والخروج على مستوى Subnet وتدعم Deny صريحاً.', en: 'Security Groups automatically allow return traffic (stateful); NACLs are stateless subnet firewalls supporting explicit Deny.'},
          children: [
            {
              id: 'sg-chaining',
              label: {ar: 'ربط Security Group بالـ ID وليس بالـ IP!', en: 'Reference Source Security Group IDs, Not IPs'},
              detail: {ar: 'اسمح لـ DB SG باستقبال المنفذ 5432 من App-SG ID؛ هكذا يتوسع التطبيق لـ 50 خادماً بلا تعديل جدار حماية!', en: 'Allow port 5432 from App-SG ID rather than brittle IP lists—auto-scaling works automatically.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-vpc-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح AWS VPC بالتفصيل بالعربي: Subnets, Route Tables, IGW, NAT', en: 'AWS VPC Architecture, Subnets & NAT Deep Dive in Arabic'},
        analogyTitle: {ar: 'تشبيه مجمع الشركات ذو البوابة الخارجية والاتصال الداخلي فقط', en: 'Reception Lobby (Public) vs Secure Vault Wing (Private)'},
        analogyBody: {ar: 'الـ Public Subnet هي صالة الاستقبال التي تضم Load Balancer و NAT Gateway؛ يستطيع الزوار دخولها من الشارع (IGW). أما Private Subnet فهي غرف العمليات وقواعد البيانات بدون أبواب للشارع، وإذا احتاجت شيئاً من الخارج أرسلت مرسولها NAT Gateway بالنيابة عنها!', en: 'Public subnets hold only the Load Balancer and NAT lobby facing the street (IGW). Private subnets house apps/DBs with zero inbound street doors—outbound requests pass through NAT.'},
        keyTakeaways: [
          {ar: 'ضع كل قواعد البيانات و Pods التطبيقات في Private Subnets موزعة على 2+ Availability Zones.', en: 'Always place application compute and databases inside multi-AZ Private Subnets.'},
          {ar: 'راقب تكلفة NAT Gateway عبر Data Processing واستخدم VPC Endpoints للـ S3 و ECR.', en: 'Pair NAT Gateways with VPC Endpoints for S3/ECR to eliminate NAT data charges.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+VPC+subnets+route+table+nat+gateway+arabic',
      },
      {
        id: 'yt-vpc-en',
        channel: 'Abhishek Veeramalla / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'AWS Zero to Hero — تصميم شبكات الإنتاج ومضاعفة التوافر', en: 'AWS Zero to Hero — Production VPC Networking & CIDR Math'},
        analogyTitle: {ar: 'فخ البقاء في NACL بدون Ephemeral Ports', en: 'The Stateless NACL Ephemeral Return-Port Trap'},
        analogyBody: {ar: 'عند حظر IP خبيث بـ NACL تذكر أن الـ NACL بلا ذاكرة: يجب أن يسمح Outbound Rule بالمنافذ المؤقتة 1024-65535 أو ستنقطع كل الردود الخارجة!', en: 'Because NACLs are stateless, blocking traffic carelessly without preserving outbound 1024–65535 ephemeral ports breaks all TCP responses.'},
        keyTakeaways: [
          {ar: 'استخدم VPC Flow Logs لتشخيص أي حزمة مسقطة بسبب جدار حماية صامت.', en: 'Enable VPC Flow Logs when packets disappear silently between subnets.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+AWS+VPC+Networking',
      },
    ],
    studyArticles: [
      {
        id: 'art-vpc-1',
        title: {ar: 'المقال الأول: تدقيق جداول التوجيه (Route Tables) وتمييز الشبكات', en: 'Article 1: Auditing VPC Route Tables & Public/Private Boundaries'},
        tone: 'blue',
        icon: 'alt_route',
        readingMin: 4,
        deepExplanation: {ar: 'قراءة جدول التوجيه تؤكد فوراً هل هذه الشبكة معزولة حقاً أم أن أحدهم أضاف مساراً مباشراً إلى Internet Gateway بالخطأ.', en: 'Inspecting VPC route tables proves definitively whether a subnet is truly private (nat-*) or accidentally exposed via an IGW route.'},
        bulletPoints: [
          {ar: 'ابحث عن المسار 0.0.0.0/0 لتعرف وجهة الإنترنت الافتراضية لكل Subnet.', en: 'Inspect the 0.0.0.0/0 target to see whether traffic exits via igw- or nat-.'},
        ],
        annotatedCommand: {
          id: 'cmd-vpc-rt',
          title: {ar: 'فحص جداول التوجيه وربطها بالشبكات الفرعية', en: 'Inspect VPC Route Tables & Subnet Associations'},
          context: {ar: 'يعرض مسارات التوجيه ووجهات 0.0.0.0/0 في VPC الإنتاج.', en: 'Audits default routes and subnet associations via AWS CLI.'},
          expectedInsight: {ar: 'ضمان بقاء قواعد البيانات في شبكات خاصة معزولة.', en: 'Confirms database subnets have zero direct routes to IGW.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-route-tables --query "RouteTables[].{ID:RouteTableId,Routes:Routes[].{Dest:DestinationCidrBlock,Target:GatewayId||NatGatewayId}}"', role: 'core', explanation: {ar: 'يلخص كل جدول توجيه ومساره نحو IGW أو NAT بوضوح.', en: 'Prints crisp summary of destination CIDRs vs IGW/NAT targets.'}},
          ],
        },
      },
      {
        id: 'art-vpc-2',
        title: {ar: 'المقال الثاني: مراجعة ثغرات Security Groups المفتوحة للعالم', en: 'Article 2: Hunting Open 0.0.0.0/0 Security Group Risks'},
        tone: 'rose',
        icon: 'security',
        readingMin: 4,
        deepExplanation: {ar: 'تجاهل منفذ SSH 22 أو 5432 مفتوحاً أمام 0.0.0.0/0 هو أسرع طريق للاختراق. فحص قواعد الدخول دورياً عبر CLI يكتشف أي ثغرة فوراً.', en: 'Auditing Security Group ingress rules prevents accidental public exposure of SSH (22) or database ports (5432/3306).'},
        bulletPoints: [
          {ar: 'استبدل SSH المفتوح بـ AWS SSM Session Manager بدون فتح أي منفذ وارد.', en: 'Replace public SSH port 22 with AWS SSM Session Manager.'},
        ],
        annotatedCommand: {
          id: 'cmd-vpc-sg',
          title: {ar: 'اصطياد أي قاعدة تسمح بالدخول العام 0.0.0.0/0', en: 'Find Security Groups Allowing Ingress from 0.0.0.0/0'},
          context: {ar: 'يبحث في كل Security Groups عن منافذ مكشوفة للعالم.', en: 'Filters Security Groups exposing ports to 0.0.0.0/0.'},
          expectedInsight: {ar: 'حصر الصلاحية العامة في ALB 80/443 فقط وإغلاق غيرها.', en: 'Ensures only edge Load Balancers accept public ingress.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-security-groups --filters Name=ip-permission.cidr,Values="0.0.0.0/0" --query "SecurityGroups[].{Group:GroupName,ID:GroupId}"', role: 'danger', explanation: {ar: 'يعرض أسماء المجموعات الأمنية التي تقبل اتصالاً من أي IP على الإنترنت.', en: 'Lists every Security Group with an open 0.0.0.0/0 ingress rule.'}},
          ],
        },
      },
      {
        id: 'art-vpc-3',
        title: {ar: 'المقال الثالث: التحقق من الاتصال في الشبكات الخاصة بـ Reachability Analyzer', en: 'Article 3: Tracing Packet Drops via VPC Reachability Analyzer'},
        tone: 'emerald',
        icon: 'troubleshoot',
        readingMin: 3,
        deepExplanation: {ar: 'بدلاً من تخمين هل المشكلة في Security Group أم Route Table أم NACL، يحاكي VPC Reachability Analyzer مسار الحزمة رياضياً ويخبرك بالحلقة المانعة بالضبط!', en: 'VPC Reachability Analyzer models routes, SGs, and NACLs statically to report the exact blocking rule between two resources.'},
        bulletPoints: [
          {ar: 'لا يرسل حزماً فعلية، بل يحلل قواعد الشبكة ويعطيك رقم القاعدة الحاجزة.', en: 'Pinpoints exact blocking SG rule or missing route table entry.'},
        ],
        annotatedCommand: {
          id: 'cmd-vpc-reach',
          title: {ar: 'فحص واجهات الشبكة المتصلة بالـ VPC', en: 'Inspect Elastic Network Interfaces (ENIs) & Attached SGs'},
          context: {ar: 'يعرض عناوين IP الخاصة ومجموعات الأمان المرتبطة.', en: 'Audits ENIs and attached Security Groups inside target VPC.'},
          expectedInsight: {ar: 'تحديد الموارد المشتركة في الشبكة الخاصة وتوثيقها.', en: 'Confirms private IP assignment and SG bindings cleanly.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-network-interfaces --query "NetworkInterfaces[].{IP:PrivateIpAddress,Sub:SubnetId,SGs:Groups[].GroupName}"', role: 'verify', explanation: {ar: 'يسرد كل واجهة شبكة وعنوانها الداخلي وقواعد الحماية المطبقة عليها.', en: 'Maps private IPs to subnets and attached Security Groups.'}},
          ],
        },
      },
    ],
  },
  'cloud-iam-least-privilege': {
    mindMap: {
      rootTitle: {ar: 'أمن الهوية IAM: مبدأ أقل صلاحية و OIDC/IRSA', en: 'Cloud IAM Roles, Least Privilege & Temporary Federation'},
      rootSubtitle: {ar: 'وداعاً لمفاتيح AWS_ACCESS_KEY_ID الثابتة المسربة في الكود', en: 'Eliminating static IAM user keys with AssumeRole, OIDC, and IRSA'},
      branches: [
        {
          id: 'iam-eval-logic',
          title: {ar: 'منطق التقييم الصارم: Explicit Deny يغلب كل شيء', en: 'IAM Evaluation Logic: Explicit Deny Always Wins'},
          tone: 'rose',
          icon: 'gavel',
          summary: {ar: 'يبدأ التقييم بـ Implicit Deny، ثم يفحص Allow، ولكن أي Explicit Deny أو SCP يسقط الإذن فوراً بلا استثناء.', en: 'Evaluation starts at implicit deny; any explicit Deny in SCP, Boundary, or Policy overrides every Allow.'},
          children: [
            {
              id: 'iam-wildcard-ban',
              label: {ar: 'حظر Action: "*" و Resource: "*" في الإنتاج', en: 'Banning Wildcard "*" Admin Policies on Workloads'},
              detail: {ar: 'إذا احتاجت خدمة قراءة من مجلد S3 واحد، امنحها s3:GetObject على arn:aws:s3:::bucket/prefix/* فقط.', en: 'Scope workload policies strictly to exact API verbs and bucket ARN prefixes.'},
            },
          ],
        },
        {
          id: 'sts-irsa-oidc',
          title: {ar: 'الشهادات المؤقتة: STS AssumeRole و EKS IRSA و GitHub OIDC', en: 'Short-Lived Credentials: STS, IRSA & OIDC'},
          tone: 'emerald',
          icon: 'badge',
          summary: {ar: 'التطبيقات وخطوط الـ CI لا تخزن مفاتيح دائمة؛ تحصل على Token مؤقت من AWS STS ينتهي خلال ساعة.', en: 'Workloads and CI jobs exchange identity tokens for temporary STS credentials expiring automatically.'},
          children: [
            {
              id: 'pod-identity',
              label: {ar: 'ربط Pod ServiceAccount بدور IAM (IRSA / Pod Identity)', en: 'EKS Pod Identity & IRSA'},
              detail: {ar: 'بدلاً من إعطاء صلاحية S3 لكل عقدة Worker (التي تضم 20 تطبيقاً)، يحصل Pod الفواتير وحده على الدور المطلوب.', en: 'Grants S3 access strictly to the billing Pod rather than every Pod sharing the same EC2 worker node.'},
              commandSnippet: 'aws sts get-caller-identity',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-iam-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'احتراف AWS IAM و STS AssumeRole و Least Privilege بالعربي', en: 'AWS IAM Roles, Policies & Least Privilege in Arabic'},
        analogyTitle: {ar: 'تشبيه بطاقة الزائر المؤقتة ذات الصلاحية المحدودة لغرفة واحدة', en: 'Scoped Single-Room Visitor Badge vs Master Skeleton Key'},
        analogyBody: {ar: 'المفتاح الثابت (IAM Access Key) مثل نسخة معدنية من مفتاح القصر كله إذا سقطت في الشارع أو تسربت لـ GitHub فُتح القصر للأبد! أما Role + STS فهي بطاقة دخول إلكترونية تفتح غرفة الملفات فقط وتنتهي صلاحيتها تلقائياً بعد 15 دقيقة.', en: 'Static IAM keys are master skeleton keys; OIDC + STS roles issue 15-minute electronic badges limited strictly to one room.'},
        keyTakeaways: [
          {ar: 'فعّل IAM Access Analyzer لاكتشاف أي سياسات أو دلاء S3 مشتركة مع الخارج.', en: 'Run IAM Access Analyzer continuously to surface unintended external access.'},
          {ar: 'استخدم aws sts get-caller-identity دائماً للتحقق من الهوية النشطة قبل تنفيذ أوامر خطيرة.', en: 'Run aws sts get-caller-identity to verify active account/role before production changes.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+IAM+Roles+Least+Privilege+STS+arabic',
      },
      {
        id: 'yt-iam-en',
        channel: 'Abhishek Veeramalla / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'AWS Zero to Hero — فهم IAM Trust Policy مقابل Permission Policy و OIDC', en: 'AWS IAM Deep Dive: Trust Policies, OIDC & EKS IRSA'},
        analogyTitle: {ar: 'وثيقتا الجواز والفيزا: من يرتدي القبّعة (Trust) وماذا تفعل (Permission)؟', en: 'Trust Policy (Who Can Wear the Hat) vs Permission Policy (What the Hat Grants)'},
        analogyBody: {ar: 'الـ Trust Policy تجيب: هل أسمح لـ GitHub repo أو لهذا الـ Pod بارتداء هذا الدور؟ بينما الـ Permission Policy تجيب: بمجرد ارتدائه، ما الأوامر المسموحة له؟', en: 'Every IAM Role has two halves: Trust Policy defines who may AssumeRole, while Permission Policy defines allowed AWS API actions.'},
        keyTakeaways: [
          {ar: 'قيد شرط StringEquals في GitHub OIDC باسم المنظمة والفرع (repo:org/app:ref:refs/heads/main) وإلا استطاع أي مستودع على GitHub افتراض دورك!', en: 'Always lock OIDC Trust Policies with repo + branch sub conditions so external GitHub repos cannot assume your role!'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+AWS+IAM+OIDC+Zero+to+Hero',
      },
    ],
    studyArticles: [
      {
        id: 'art-iam-1',
        title: {ar: 'المقال الأول: التحقق من الهوية المؤقتة عبر STS وتنفيذ محاكاة الصلاحيات', en: 'Article 1: Verifying Assumed Identities & Simulating IAM Policies'},
        tone: 'emerald',
        icon: 'verified_user',
        readingMin: 4,
        deepExplanation: {ar: 'قبل منح أي صلاحيات واسعة لتصحيح خطأ AccessDenied، شغّل aws iam simulate-principal-policy لمعرفة الجملة الدقيقة التي منعت الطلب أو سمحت به.', en: 'Instead of expanding permissions blindly on AccessDenied errors, run IAM Policy Simulator to pinpoint exact allow/deny statements.'},
        bulletPoints: [
          {ar: 'يكشف تأثير SCP و Permission Boundaries معاً دون تجربة عشوائية في الإنتاج.', en: 'Tests effective permissions cleanly without mutating live production roles.'},
        ],
        annotatedCommand: {
          id: 'cmd-iam-sim',
          title: {ar: 'فحص الهوية الحالية ومحاكاة صلاحية على S3', en: 'Check Active STS Caller & Simulate Role Action'},
          context: {ar: 'يتحقق من الحساب الحالي ثم يحاكي إذن s3:PutObject.', en: 'Verifies caller ARN and simulates exact S3 permission.'},
          expectedInsight: {ar: 'فهم سبب السماح أو الرفض الصريح بدقة معملية.', en: 'Confirms exact IAM policy evaluation outcome before deploying.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws sts get-caller-identity', role: 'setup', explanation: {ar: 'يتحقق من رقم الحساب والـ AssumedRole النشط حالياً.', en: 'Prints active AWS Account ID and assumed Role ARN.'}},
            {lineNumber: 2, rawLine: 'aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::123456789012:role/orders-app --action-names s3:PutObject --resource-arns arn:aws:s3:::orders-invoices/*', role: 'core', explanation: {ar: 'يحاكي تنفيذ العملية ويعرض هل القرار allowed أم explicitDeny.', en: 'Simulates API authorization and prints matching statement decisions.'}},
          ],
        },
      },
      {
        id: 'art-iam-2',
        title: {ar: 'المقال الثاني: تقليص الصلاحيات الزائدة عبر Last Accessed / Access Analyzer', en: 'Article 2: Right-Sizing Over-Privileged Roles via Access Analyzer'},
        tone: 'blue',
        icon: 'tune',
        readingMin: 4,
        deepExplanation: {ar: 'بمرور الوقت تتراكم صلاحيات زائدة لم تعد تُستخدم. تقارير Service Last Accessed و Access Analyzer تولد سياسة Least-Privilege مبنية على السجل الفعلي في CloudTrail.', en: 'IAM Access Analyzer inspects CloudTrail history to generate tightly scoped least-privilege policies replacing legacy admin permissions.'},
        bulletPoints: [
          {ar: 'امسح أي IAM User يمتلك Static Access Keys غير مستخدمة منذ 90 يوماً.', en: 'Rotate or remove static IAM user keys unused for 90+ days.'},
        ],
        annotatedCommand: {
          id: 'cmd-iam-audit',
          title: {ar: 'فحص نتائج IAM Access Analyzer والمفاتيح القديمة', en: 'List IAM Access Analyzer Findings & Credential Report'},
          context: {ar: 'يعرض تنبيهات المشاركة الخارجية أو الموارد المفتوحة.', en: 'Lists active external-access findings from IAM Access Analyzer.'},
          expectedInsight: {ar: 'تنظيف مستمر لمخاطر الصلاحيات دون تعطيل الإنتاج.', en: 'Surfaces unintended public/cross-account permissions cleanly.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws accessanalyzer list-findings --analyzer-arn arn:aws:accessanalyzer:eu-west-1:123456789012:analyzer/prod-org', role: 'verify', explanation: {ar: 'يسرد أي دلو S3 أو دور IAM أو مفتاح KMS متاح لحسابات خارجية.', en: 'Lists buckets, roles, or KMS keys accessible externally.'}},
          ],
        },
      },
      {
        id: 'art-iam-3',
        title: {ar: 'المقال الثالث: فحص ServiceAccount المرتبط بدور IAM داخل Kubernetes', en: 'Article 3: Verifying EKS IRSA Pod-to-IAM Role Mapping'},
        tone: 'violet',
        icon: 'link',
        readingMin: 3,
        deepExplanation: {ar: 'ربط ServiceAccount بتعليق eks.amazonaws.com/role-arn يعطي هذا الـ Pod فقط حق استلام 토큰 مؤقت لدوره المحدد.', en: 'Annotating a Kubernetes ServiceAccount with an IAM role ARN scopes AWS permissions tightly to that microservice alone.'},
        bulletPoints: [
          {ar: 'تأكد من عدم مشاركة نفس ServiceAccount بين خدمات مختلفة الأدوار.', en: 'Give each microservice its own dedicated ServiceAccount.'},
        ],
        annotatedCommand: {
          id: 'cmd-irsa-check',
          title: {ar: 'التحقق من حقن دور IAM داخل الـ Pod', en: 'Verify IRSA Token Injection & Role Annotation on Pod'},
          context: {ar: 'يتأكد من وجود متغيرات AWS_ROLE_ARN وملف WebIdentity.', en: 'Confirms EKS webhook injected AWS_ROLE_ARN and OIDC token.'},
          expectedInsight: {ar: 'تأكيد عمل المصادقة بدون مفاتيح ثابتة.', en: 'Proves Pod uses temporary OIDC STS credentials.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl exec -n prod deploy/orders-api -- env | grep -E "AWS_ROLE_ARN|AWS_WEB_IDENTITY"', role: 'verify', explanation: {ar: 'يتحقق من حقن متغيرات الهوية المؤقتة داخل حاوية الإنتاج.', en: 'Verifies OIDC role ARN and token file path are mounted in Pod.'}},
          ],
        },
      },
    ],
  },
  'cloud-nat-egress-finops': {
    mindMap: {
      rootTitle: {ar: 'توفير 70% من فاتورة NAT Gateway بـ VPC Endpoints', en: 'Network Egress FinOps: Cutting NAT Gateway Bills 70%'},
      rootSubtitle: {ar: 'كيف تدفع $0.045 لكل جيجابايت ذاهب إلى S3 داخل نفس المنطقة—وما الحل المجاني؟', en: 'Stop paying $0.045/GB to route local S3 and ECR traffic through NAT Gateways'},
      branches: [
        {
          id: 'nat-tax',
          title: {ar: 'ضريبة NAT الخفية ($0.045/GB + رسوم الساعة)', en: 'The Hidden NAT Data Processing Tax'},
          tone: 'amber',
          icon: 'payments',
          summary: {ar: 'عندما تسحب خوادمك ملفات S3 أو صور Docker من ECR أو DynamoDB عبر NAT، تمر داخل الشبكة وتُحتسب كأنها خرجت للإنترنت!', en: 'Without VPC Endpoints, S3 backups and ECR pulls in the same AWS region route through NAT Gateways at $0.045/GB.'},
          children: [
            {
              id: 'gateway-endpoints-free',
              label: {ar: 'S3 و DynamoDB Gateway Endpoints مجانية 100%!', en: 'S3 & DynamoDB Gateway Endpoints Cost $0.00!'},
              detail: {ar: 'إضافتهما في Route Table يوجه كل حركة S3 و DynamoDB داخلياً مجاناً وبسرعة أعلى ودون عبور NAT أبداً.', en: 'Adding free S3 & DynamoDB Gateway Endpoints updates route tables so all traffic stays on the AWS backbone for $0.'},
              commandSnippet: 'aws ec2 create-vpc-endpoint --vpc-id vpc-123 --service-name com.amazonaws.eu-west-1.s3',
            },
          ],
        },
        {
          id: 'cross-az-egress',
          title: {ar: 'رسوم النقل بين المناطق (Cross-AZ Traffic $0.01/GB)', en: 'Cross-AZ Traffic & Topology-Aware Routing'},
          tone: 'blue',
          icon: 'compare_arrows',
          summary: {ar: 'إرسال طلبات Kafka أو Redis أو gRPC عشوائياً بين Zone A و Zone B يكلف سنتين للذهاب والإياب على كل جيجابايت.', en: 'Random cross-AZ service calls incur per-GB transfer charges in both directions.'},
          children: [
            {
              id: 'k8s-topology-aware',
              label: {ar: 'تفعيل Topology Aware Routing (trafficDistribution: PreferClose)', en: 'Keep Traffic in the Same AZ with PreferClose'},
              detail: {ar: 'يوجه طلبات Kubernetes إلى الـ Pod الموجود في نفس الـ Availability Zone أولاً لتقليل التكلفة والزمن.', en: 'Routes Service traffic to healthy endpoints in the caller’s same AZ whenever capacity allows.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-nat-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'أسرع 3 خطوات FinOps لخفض فاتورة الشبكة و NAT Gateway في AWS', en: 'Cutting AWS NAT Gateway & Cross-AZ Egress Costs (Arabic)'},
        analogyTitle: {ar: 'تشبيه إرسال طرد لجارك عبر مطار دولي مدفوع بدلاً من الباب المجاور!', en: 'Mailing a Package to Your Neighbor via an International Toll Highway'},
        analogyBody: {ar: 'خدماتك في eu-west-1 وملفات S3 أيضاً في eu-west-1، لكن بدون S3 Gateway Endpoint تخرج بياناتك للباب العام (NAT) وتدفع $45 لكل تيرابايت! Gateway Endpoint مجاني 100% ويفتح باباً خلفياً خاصاً فورياً.', en: 'Your app and S3 sit in the same region, yet without a free S3 Gateway Endpoint your data pays $45/TB NAT processing tolls. Adding the endpoint drops S3 NAT fees to $0.'},
        keyTakeaways: [
          {ar: 'أضف S3 و DynamoDB Gateway Endpoints في كل قالب VPC Terraform من اليوم الأول.', en: 'Include S3 and DynamoDB Gateway Endpoints in every Terraform VPC blueprint by default.'},
          {ar: 'للسجلات الثقيلة: احسب الجدوى بين Interface Endpoint لـ ECR vs السحب المباشر في NAT.', en: 'Use ECR VPC Interface Endpoints or pull-through mirrors when clusters pull terabytes weekly.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+NAT+Gateway+cost+optimization+VPC+Endpoint',
      },
      {
        id: 'yt-nat-en',
        channel: 'DevOps Directive / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'تشخيص أين يذهب كل جيجابايت عبر VPC Flow Logs و Cost Explorer', en: 'Auditing Hidden Cloud Egress via VPC Flow Logs & FinOps'},
        analogyTitle: {ar: 'من يكلم من؟ كشف المتسبب في فاتورة NAT الضخمة', en: 'Who Is Burning Your NAT Gateway Bytes?'},
        analogyBody: {ar: 'تحليل VPC Flow Logs يظهر فوراً أن 75% من الـ Terabytes الصادرة من NAT ليست زيارات خارجية، بل تنزيل صور ECR ونسخ S3 الاحتياطية وسجلات CloudWatch!', en: 'Querying VPC Flow Logs almost always proves 75%+ of NAT bytes are S3 backups, ECR pulls, and AWS API logs.'},
        keyTakeaways: [
          {ar: 'ضع NAT Gateway واحدة لكل بيئة غير إنتاجية (Dev/Staging) بدلاً من 3 في كل بيئة.', en: 'Share one NAT Gateway in non-prod VPCs while keeping multi-AZ NATs for production HA.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+FinOps+reduce+NAT+Gateway+cost+VPC+endpoints',
      },
    ],
    studyArticles: [
      {
        id: 'art-nat-1',
        title: {ar: 'المقال الأول: جرد VPC Endpoints واكتشاف نزيف NAT Gateway', en: 'Article 1: Auditing Active VPC Endpoints & NAT Byte Volume'},
        tone: 'amber',
        icon: 'analytics',
        readingMin: 4,
        deepExplanation: {ar: 'أول فحص FinOps لأي حساب AWS يستغرق 30 ثانية: تحقق هل لدى كل Production VPC نقاط Gateway مجانية لـ S3 و DynamoDB وهل NAT Gateway تستهلك تيرابايت شهرياً.', en: 'Your first 30-second AWS network FinOps audit checks whether every VPC routes S3 and DynamoDB through free Gateway Endpoints.'},
        bulletPoints: [
          {ar: 'Gateway Endpoints مجانية تماماً (0$ رسوم ساعة و 0$ لكل GB).', en: 'Gateway Endpoints for S3 & DynamoDB cost $0/hour and $0/GB.'},
        ],
        annotatedCommand: {
          id: 'cmd-nat-audit',
          title: {ar: 'فحص نقاط VPC Endpoints وتوافر Gateway المجاني', en: 'Audit Existing VPC Endpoints & NAT Gateways'},
          context: {ar: 'يعرض نقاط الاتصال الخاصة بالـ VPC وحالتها.', en: 'Lists active VPC endpoints and provisioned NAT Gateways.'},
          expectedInsight: {ar: 'اكتشاف غياب S3 Endpoint أو وجود NAT زائدة في بيئات التجربة.', en: 'Reveals missing free S3 endpoints and redundant non-prod NATs.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-vpc-endpoints --query "VpcEndpoints[].{Service:ServiceName,Type:VpcEndpointType,State:State}"', role: 'core', explanation: {ar: 'يسرد جميع VPC Endpoints المفعلة ونوعها (Gateway مقابل Interface).', en: 'Lists active VPC endpoints and whether they are free Gateway types.'}},
            {lineNumber: 2, rawLine: 'aws ec2 describe-nat-gateways --query "NatGateways[].{ID:NatGatewayId,Subnet:SubnetId,State:State}"', role: 'verify', explanation: {ar: 'يحصي عدد بوابات NAT النشطة للتأكد من عدم تركها في حسابات مهجورة.', en: 'Audits active NAT Gateways across the region.'}},
          ],
        },
      },
      {
        id: 'art-nat-2',
        title: {ar: 'المقال الثاني: تفعيل S3 Gateway Endpoint وربطه بجداول التوجيه', en: 'Article 2: Routing S3 Traffic Privately for $0.00'},
        tone: 'emerald',
        icon: 'savings',
        readingMin: 4,
        deepExplanation: {ar: 'عند إضافة S3 Gateway Endpoint وتضمين جداول توجيه الشبكات الخاصة، يضيف AWS بادئة pl- تلقائياً في Route Table لتوجيه كل طلبات S3 داخلياً.', en: 'Attaching an S3 Gateway Endpoint automatically injects AWS S3 prefix lists into private route tables so packets bypass NAT completely.'},
        bulletPoints: [
          {ar: 'لا يقطع الاتصال أبداً أثناء الإضافة؛ التوجيه يتحول بسلاسة.', en: 'Adding a Gateway Endpoint is seamless with zero connection drops.'},
        ],
        annotatedCommand: {
          id: 'cmd-s3-endpoint',
          title: {ar: 'إنشاء S3 Gateway Endpoint مجاني للشبكة الخاصة', en: 'Create Free S3 Gateway VPC Endpoint'},
          context: {ar: 'يربط S3 بجدول التوجيه الخاص في VPC مباشرة.', en: 'Creates zero-cost Gateway Endpoint attached to private route tables.'},
          expectedInsight: {ar: 'نزول فوري في عداد BytesOutToDestination لبوابة NAT.', en: 'Immediate sharp drop in NAT Gateway data processing charges.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 create-vpc-endpoint --vpc-id vpc-0a1b2c3d --service-name com.amazonaws.eu-west-1.s3 --route-table-ids rtb-priv-1 rtb-priv-2', role: 'core', explanation: {ar: 'ينشئ المسار الداخلي المجاني نحو S3 لجميع الشبكات الخاصة.', en: 'Provisions free private S3 route across private AZ route tables.'}},
          ],
        },
      },
      {
        id: 'art-nat-3',
        title: {ar: 'المقال الثالث: تفعيل PreferClose في Kubernetes لتقليص Cross-AZ Traffic', en: 'Article 3: Cutting Cross-AZ Transfers in Kubernetes Services'},
        tone: 'blue',
        icon: 'hub',
        readingMin: 3,
        deepExplanation: {ar: 'تفعيل trafficDistribution: PreferClose في Kubernetes Services يفضل إرسال المكالمات الداخلية إلى Pod في نفس الـ Availability Zone، مما يخفض الفاتورة ويقلل الـ Latency معاً.', en: 'Setting trafficDistribution: PreferClose keeps internal microservice calls local to the same Availability Zone whenever healthy pods exist.'},
        bulletPoints: [
          {ar: 'يسقط تلقائياً للـ Zones الأخرى إذا تعطلت النسخ المحلية.', en: 'Automatically falls back cross-AZ if local zone endpoints degrade.'},
        ],
        annotatedCommand: {
          id: 'cmd-az-check',
          title: {ar: 'التحقق من توزيع EndpointSlices حسب المنطقة', en: 'Inspect EndpointSlice Zone Hints for Local Routing'},
          context: {ar: 'يعرض تلميحات المنطقة في EndpointSlice لخدمة الإنتاج.', en: 'Inspects zone hints populated on Service EndpointSlices.'},
          expectedInsight: {ar: 'التأكد من توجيه المكالمات الداخلية محلياً داخل نفس الـ AZ.', en: 'Verifies same-AZ locality hints are active on cluster services.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get endpointslices -n prod -l kubernetes.io/service-name=catalog-svc -o yaml | grep -A 4 hints', role: 'verify', explanation: {ar: 'يظهر تلميحات المنطقة المولدة لتقليص الترافيك العابر للمناطق.', en: 'Displays zone hints guiding kube-proxy local AZ traffic preference.'}},
          ],
        },
      },
    ],
  },
  'cloud-compute-storage-finops': {
    mindMap: {
      rootTitle: {ar: 'FinOps للحوسبة والتخزين: Graviton و GP3 و S3 Tiering', en: 'Compute & Storage FinOps: Graviton ARM64, GP3 & S3 Tiering'},
      rootSubtitle: {ar: 'تحقيق أداء أعلى بـ 20% وتكلفة أقل بـ 40% عبر تحديث الأجيال الذكي', en: '20% faster throughput and up to 40% lower bills via modern cloud tiers'},
      branches: [
        {
          id: 'graviton-arm64',
          title: {ar: 'معالجات ARM64 (AWS Graviton3 / Axion)', en: 'ARM64 Graviton Compute Advantage'},
          tone: 'emerald',
          icon: 'memory',
          summary: {ar: 'الانتقال من x86 (c6i/m6i) إلى Graviton (c7g/m7g) يقلص السعر ~20% مع أداء أعلى لكل نواة في Go/Node/Python/Java.', en: 'Switching managed nodes, RDS, and ElastiCache to ARM64 Graviton yields ~20% savings plus higher per-core speed.'},
          children: [
            {
              id: 'graviton-rds',
              label: {ar: 'RDS و ElastiCache على Graviton بدون تغيير سطر كود!', en: 'Zero-Code Graviton Gains on RDS & Redis'},
              detail: {ar: 'قواعد البيانات المدارة (Postgres/Redis) تدعم تغيير فئة المثيل إلى db.m7g أو cache.r7g دون تعديل كود تطبيقك إطلاقاً!', en: 'Managed Postgres and Redis switch smoothly to ARM64 Graviton families with zero app code changes.'},
            },
          ],
        },
        {
          id: 'ebs-gp3-s3',
          title: {ar: 'ترقية EBS gp2 إلى gp3 و S3 Intelligent-Tiering', en: 'EBS GP2 -> GP3 Migration & S3 Lifecycle Tiering'},
          tone: 'blue',
          icon: 'storage',
          summary: {ar: 'قرص gp3 أرخص بـ 20% من gp2 ويعطيك 3,000 IOPS مجاناً مهما صغر الحجم، ويمكن الترقية حياً بدون إعادة تشغيل!', en: 'GP3 volumes cost 20% less than GP2, guarantee 3,000 baseline IOPS, and convert live without downtime.'},
          children: [
            {
              id: 'unattached-ebs',
              label: {ar: 'اصطياد أقراص EBS اليتيمة (Available) والـ Snapshots المنسية', en: 'Deleting Orphaned Unattached EBS Volumes'},
              detail: {ar: 'عند حذف EC2 غالباً يبقى قرص EBS في حالة available يخصم من بطاقتك شهرياً للأبد!', en: 'Terminated VMs often leave behind "available" unattached EBS disks billing indefinitely.'},
              commandSnippet: 'aws ec2 describe-volumes --filters Name=status,Values=available',
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-fin-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'كيف توفر 35% من فاتورة AWS في أسبوع واحد؟ (GP3, Graviton, S3)', en: 'Quick-Win AWS FinOps: GP3, Graviton & Orphaned Storage (Arabic)'},
        analogyTitle: {ar: 'تحويل اشتراك الإنترنت القديم البطيء لباقة أحدث وأرخص بضغطة زر', en: 'Upgrading an Old Overpriced Plan to a Faster, Cheaper Tier'},
        analogyBody: {ar: 'الإبقاء على أقراص GP2 القديمة يشبه الاستمرار في دفع فاتورة باقة إنترنت قديمة أبطأ وأغلى بـ 20% من الباقة الجديدة GP3—والترقية تتم أونلاين دون إيقاف السيرفر لحظة واحدة!', en: 'Staying on GP2 volumes means paying 20% extra for throttled baseline IOPS when GP3 delivers 3,000 IOPS cheaper with an instant live modify-volume call.'},
        keyTakeaways: [
          {ar: 'حوّل كل أقراص GP2 إلى GP3 عبر AWS CLI أو Terraform في يوم واحد بأمان.', en: 'Convert all gp2 volumes to gp3 online for instant 20% EBS savings.'},
          {ar: 'فعّل S3 Lifecycle لنقل السجلات القديمة والنسخ الاحتياطية إلى Glacier Instant/Deep Archive.', en: 'Attach S3 Lifecycle policies to expire incomplete multipart uploads and tier cold logs.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+FinOps+GP2+to+GP3+Graviton+S3+tiering',
      },
      {
        id: 'yt-fin-en',
        channel: 'Abhishek Veeramalla / DevOps Directive',
        channelLang: 'EN',
        seriesTitle: {ar: 'استراتيجيات FinOps للمهندسين: Savings Plans و Spot و Graviton', en: 'Cloud Cost Engineering: Graviton, GP3 & Commitment Discounts'},
        analogyTitle: {ar: 'هرم FinOps: Right-Size أولاً ثم التزم بـ Savings Plans', en: 'Right-Size First, Then Lock Compute Savings Plans'},
        analogyBody: {ar: 'لا تشترِ Reserved Instances لخوادم مبالغ في حجمها! نظف الهدر أولاً (GP3، حذف الأقراص اليتيمة، Graviton، Spot)، ثم غطِّ الحمل الأساسي المستقر بـ Compute Savings Plans.', en: 'Never buy 1-year commitments on oversized legacy nodes: right-size and move to Graviton/GP3 first, then lock Savings Plans on steady baseline.'},
        keyTakeaways: [
          {ar: 'احذف Incomplete Multipart Uploads في S3 لأنها تحجز مساحة ميتة سرية في الفاتورة.', en: 'Always add AbortIncompleteMultipartUpload after 7 days in S3 lifecycle rules.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=AWS+FinOps+Graviton+GP3+Savings+Plans',
      },
    ],
    studyArticles: [
      {
        id: 'art-fin-1',
        title: {ar: 'المقال الأول: اكتشاف وترقية كل أقراص GP2 والأقراص اليتيمة', en: 'Article 1: Converting Legacy GP2 Volumes & Pruning Orphan Disks'},
        tone: 'emerald',
        icon: 'storage',
        readingMin: 4,
        deepExplanation: {ar: 'استعلامان بسيطان في AWS CLI يظهران فوراً كل قرص GP2 يكلفك 20% زيادة وكل قرص غير موصول بأي سيرفر منذ شهور.', en: 'Two quick AWS CLI queries uncover every overpriced gp2 disk and every unattached orphan volume accruing silent monthly fees.'},
        bulletPoints: [
          {ar: 'تأكد من أخذ Snapshot قبل حذف أي قرص يتيم للتأكيد أنه لا يحتوي بيانات قديمة مهمة.', en: 'Snapshot orphan volumes before final deletion for safe auditability.'},
        ],
        annotatedCommand: {
          id: 'cmd-ebs-gp3',
          title: {ar: 'جرد أقراص gp2 والأقراص غير الموصولة وترقية قرص حياً', en: 'Find Legacy GP2 & Orphan Volumes + Live GP3 Upgrade'},
          context: {ar: 'يكشف الأقراص المستهدفة ويرقي قرصاً من gp2 إلى gp3 دون توقف.', en: 'Audits volumes and performs live online gp2->gp3 conversion.'},
          expectedInsight: {ar: 'توفير فوري 20% مع رفع IOPS الأساسي إلى 3,000.', en: 'Instant 20% EBS cost drop plus 3,000 baseline IOPS.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-volumes --filters Name=volume-type,Values=gp2 --query "Volumes[].{ID:VolumeId,Size:Size,State:State}"', role: 'setup', explanation: {ar: 'يسرد جميع أقراص gp2 التي تستنزف 20% تكلفة زائدة.', en: 'Lists every legacy gp2 volume eligible for 20% cost savings.'}},
            {lineNumber: 2, rawLine: 'aws ec2 modify-volume --volume-id vol-0abc123 --volume-type gp3', role: 'core', explanation: {ar: 'يرقي القرص إلى gp3 أونلاين أثناء عمل النظام بلا أي انقطاع.', en: 'Converts volume online to gp3 with zero downtime.'}},
          ],
        },
      },
      {
        id: 'art-fin-2',
        title: {ar: 'المقال الثاني: مراجعة فئات الخوادم للتحول إلى Graviton ARM64', en: 'Article 2: Auditing Compute Fleet for Graviton ARM64 Savings'},
        tone: 'blue',
        icon: 'memory',
        readingMin: 4,
        deepExplanation: {ar: 'حصر أنواع مثيلات EC2 و RDS الحالية يوضح أيها لا يزال على معالجات x86 القديمة (t3/m5/c5) وجاهز للترقية لـ Graviton (t4g/m7g/c7g).', en: 'Listing active EC2 and RDS instance families reveals legacy Intel/AMD instances ready for Graviton3 migration.'},
        bulletPoints: [
          {ar: 'اختبر صور Docker متعددة المعمارية (amd64+arm64) قبل ترحيل حاويات التطبيقات.', en: 'Publish multi-arch Docker manifests before migrating Kubernetes worker pools.'},
        ],
        annotatedCommand: {
          id: 'cmd-graviton-audit',
          title: {ar: 'جرد أنواع السيرفرات الحالية لاكتشاف فرص Graviton', en: 'List Running Instance Types & Architectures'},
          context: {ar: 'يفحص عائلات السيرفرات ومعماريتها الحالية.', en: 'Audits running EC2 instance families and CPU architectures.'},
          expectedInsight: {ar: 'خارطة واضحة للترحيل الأسهل والأعلى عائداً مالياً.', en: 'Clear migration target list for 20-35% compute savings.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws ec2 describe-instances --filters Name=instance-state-name,Values=running --query "Reservations[].Instances[].{Type:InstanceType,Arch:Architecture,Name:Tags[?Key==\'Name\']|[0].Value}"', role: 'verify', explanation: {ar: 'يعرض جدولاً بأنواع الخوادم ومعماريتها (x86_64 مقابل arm64).', en: 'Prints running instance types alongside CPU architecture.'}},
          ],
        },
      },
      {
        id: 'art-fin-3',
        title: {ar: 'المقال الثالث: تطبيق S3 Lifecycle وحذف التحميلات الناقصة', en: 'Article 3: Slashing S3 Bills with Lifecycle Rules & Multipart Cleanup'},
        tone: 'violet',
        icon: 'folder_zip',
        readingMin: 3,
        deepExplanation: {ar: 'ملفات النسخ الاحتياطي أو السجلات تبقى في طبقة S3 Standard الغالية للأبد دون سياسات Lifecycle، كما تتراكم أجزاء Multipart Uploads الفاشلة خفيةً!', en: 'Unconfigured S3 buckets hold years of stale logs in expensive Standard tier plus invisible failed multipart upload chunks.'},
        bulletPoints: [
          {ar: 'S3 Intelligent-Tiering ينقل الملفات غير المفتوحة تلقائياً للطبقات الأرخص بدون أي رسوم استرجاع مفاجئة.', en: 'Intelligent-Tiering moves untouched objects to Infrequent tiers automatically with zero retrieval fees.'},
        ],
        annotatedCommand: {
          id: 'cmd-s3-lc',
          title: {ar: 'فحص سياسات دورة الحياة في دلاء S3', en: 'Audit S3 Bucket Lifecycle & Multipart Rules'},
          context: {ar: 'يتحقق من وجود قواعد انتقال تلقائي للطبقات الأرخص.', en: 'Checks configured S3 lifecycle expiration and tiering rules.'},
          expectedInsight: {ar: 'ضمان عدم دفع سعر التخزين الساخن لبيانات أرشيفية.', en: 'Ensures archival logs/backups are not billed at hot Standard rates.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws s3api get-bucket-lifecycle-configuration --bucket acme-prod-logs', role: 'verify', explanation: {ar: 'يطبع قواعد النقل إلى Standard-IA / Glacier وحذف التحميلات المعلقة.', en: 'Displays active tier transitions and abort-multipart rules.'}},
          ],
        },
      },
    ],
  },
  'cloud-cdn-edge-opt': {
    mindMap: {
      rootTitle: {ar: 'تحسين CDN و Edge Caching لتقليص حمل السيرفرات 80%', en: 'CDN Edge Caching & Origin Shield Optimization'},
      rootSubtitle: {ar: 'أسرع طلب على الإطلاق هو الطلب الذي لم يصل إلى سيرفرك أصلاً!', en: 'The fastest origin request is the one never sent to your origin'},
      branches: [
        {
          id: 'cache-control-headers',
          title: {ar: 'ترويسات Cache-Control و Vary و s-maxage', en: 'Cache-Control Anatomy: max-age vs s-maxage'},
          tone: 'blue',
          icon: 'public',
          summary: {ar: 's-maxage يخبر الـ CDN كم يحفظ النسخة عند الحافة؛ stale-while-revalidate يقدم النسخة فوراً ويجددها بالخلفية!', en: 's-maxage tunes shared CDN TTL separately from browser max-age, while stale-while-revalidate hides refresh latency.'},
          children: [
            {
              id: 'vary-cookie-trap',
              label: {ar: 'فخ إرسال Set-Cookie أو Vary: * الذي يقتل نسبة Cache Hit!', en: 'The Vary / Cookie Cache-Busting Trap'},
              detail: {ar: 'إذا أرسل الخادم Set-Cookie أو ترويسة Vary: User-Agent على ملفات عامة، سيعتبر الـ CDN كل زائر نسخة منفصلة فتنهار نسبة Hit إلى 5%!', en: 'Attaching Set-Cookie or Vary: User-Agent on public assets fragments CDN keys and destroys Cache Hit Ratio.'},
              pitfallNote: {ar: 'احذف الكوكيز غير الضرورية عن مسارات الصور وواجهات الكتالوج العامة عند الحافة.', en: 'Strip unneeded cookies from public catalog/media routes before caching at edge.'},
            },
          ],
        },
        {
          id: 'origin-shield-compression',
          title: {ar: 'طبقة Origin Shield والضغط Brotli من الحافة', en: 'Origin Shield & Edge Brotli Compression'},
          tone: 'emerald',
          icon: 'shield',
          summary: {ar: 'بدلاً من أن تهاجم 200 نقطة حافة CDN سيرفرك عند انتهاء الكاش، يجمع Origin Shield كل الطلبات في عقدة وسيطة واحدة.', en: 'Origin Shield collapses misses from 200 global PoPs into one regional cache layer protecting your origin.'},
          children: [
            {
              id: 'cache-hit-finops',
              label: {ar: 'رفع Cache Hit Ratio من 45% إلى 92%', en: 'Pushing Cache Hit Ratio Above 90%'},
              detail: {ar: 'يرد الـ CDN على 9 من كل 10 طلبات في أقل من 20ms من أقرب مدينة للمستخدم فتتقلص خوادم الخلفية للنصف.', en: 'Serving 90% of reads from edge PoPs cuts origin CPU and cloud egress dramatically.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-cdn-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'تحسين الأداء وتقليل الحمل بـ CloudFront / Cloudflare Edge Caching', en: 'CDN Edge Caching & Origin Shield Optimization in Arabic'},
        analogyTitle: {ar: 'تشبيه أرفف الخبز في كل حي بدلاً من سفر كل مدينة للمخبز المركزي', en: 'Neighborhood Bakery Branches vs Sending Everyone to Central Kitchen'},
        analogyBody: {ar: 'المخبز المركزي هو سيرفر الإنتاج (Origin). بدون CDN يسافر كل الزبائن عبر القارات لطلب نفس قائمة المنتجات! أما CDN Edge PoPs فهي فروع صغيرة في كل مدينة تحتفظ بالنسخ الجاهزة، و Origin Shield هو موزع رئيسي يمنع هجوم الفروع على المخبز معاً وقت التجديد (Thundering Herd).', en: 'Origin Shield prevents 200 global CDN PoPs from stampeding your origin simultaneously when a popular cached object expires.'},
        keyTakeaways: [
          {ar: 'احذر من Query Strings العشوائية مثل ?utm_source=...؛ تجاهلها في مفتاح الكاش Cache Key!', en: 'Ignore marketing query params (?utm_*, ?fbclid) in your CDN Cache Key.'},
          {ar: 'استخدم stale-while-revalidate لتحديث الكاش في الخلفية بدون تأخير المستخدم.', en: 'Combine s-maxage with stale-while-revalidate for zero-jitter cache refreshes.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=CDN+CloudFront+Cloudflare+Cache-Control+Origin+Shield',
      },
      {
        id: 'yt-cdn-en',
        channel: 'ByteByteGo / Hussein Nasser',
        channelLang: 'EN',
        seriesTitle: {ar: 'أسرار Cache-Control و ETag و Cache Stampede في الأنظمة واسعة النطاق', en: 'CDN Caching Patterns, Vary Traps & Cache Stampede Prevention'},
        analogyTitle: {ar: 'استخدام أسماء ملفات مبصومة (Hashed Assets) مع immutable', en: 'Immutable Content-Hashed Filenames (app.8f2a9c.js)'},
        analogyBody: {ar: 'عندما يضع Build نظاماً مثل main.a92f.js مع Cache-Control: public, max-age=31536000, immutable، لا يسأل المتصفح ولا الـ CDN السيرفر لمدة سنة كاملة—وعند أي تحديث يتغير اسم الملف نفسه!', en: 'Content-hashed static assets paired with immutable 1-year TTL stay cached indefinitely without invalidation headaches.'},
        keyTakeaways: [
          {ar: 'راقب ترويسة X-Cache / CF-Cache-Status (HIT vs MISS) عند اختبار كل مسار عام.', en: 'Inspect X-Cache or CF-Cache-Status headers on every public route after deployment.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=ByteByteGo+CDN+caching+explained',
      },
    ],
    studyArticles: [
      {
        id: 'art-cdn-1',
        title: {ar: 'المقال الأول: اختبار حالة الكاش (HIT / MISS) واكتشاف كاسري الكاش', en: 'Article 1: Auditing Edge Cache Hits & Finding Cache Busters'},
        tone: 'blue',
        icon: 'public',
        readingMin: 4,
        deepExplanation: {ar: 'إرسال طلبين متتاليين بـ curl -I مع فحص X-Cache و Age يكشف فوراً هل الـ CDN يخزن الرد فعلاً أم أن ترويسة Set-Cookie أو Vary تكسر الكاش في كل مرة.', en: 'Two sequential curl -I checks inspecting X-Cache, CF-Cache-Status, and Age prove immediately whether edge caching works or gets bypassed.'},
        bulletPoints: [
          {ar: 'في الطلب الثاني يجب أن يرتفع رقم Age ويتحول X-Cache إلى Hit.', en: 'Second request should return Cache HIT with climbing Age header.'},
        ],
        annotatedCommand: {
          id: 'cmd-cdn-hit',
          title: {ar: 'فحص ترويسات الكاش الحقيقية عبر CDN', en: 'Verify CDN Cache Hit, Age & Compression Headers'},
          context: {ar: 'يفحص ترويسات الاستجابة للتأكد من Cache-Control و Hit.', en: 'Inspects edge response headers for cacheability.'},
          expectedInsight: {ar: 'رؤية Hit from cloudfront مع عمر Cache-Control واضح.', en: 'Confirms edge HIT status and proper s-maxage/Vary headers.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -sI https://cdn.example.com/api/v1/catalog | grep -iE "cache-control|x-cache|cf-cache-status|age|vary"', role: 'core', explanation: {ar: 'يعرض ترويسات الكاش الحاسمة لمعرفة هل الـ CDN خزّن الرد أم لا.', en: 'Extracts exact CDN hit/miss status, TTL, Age, and Vary keys.'}},
          ],
        },
      },
      {
        id: 'art-cdn-2',
        title: {ar: 'المقال الثاني: تصميم Cache-Control الذكي للـ API والملفات الثابتة', en: 'Article 2: Tuning s-maxage & stale-while-revalidate Safely'},
        tone: 'emerald',
        icon: 'tune',
        readingMin: 4,
        deepExplanation: {ar: 'فصل max-age الخاص بالمتصفح (60s) عن s-maxage الخاص بالـ CDN (3600s) يمنحك تحكماً فورياً بإفراغ كاش الـ CDN عند الحاجة مع بقاء المستخدمين مستفيدين من السرعة.', en: 'Separating browser max-age from CDN s-maxage lets you purge stale edge caches globally in seconds while keeping users fast.'},
        bulletPoints: [
          {ar: 'ممنوع وضع public على ردود تحتوي بيانات شخصية للمستخدم (Profile/Orders)!', en: 'NEVER set Cache-Control: public on personalized user endpoints—use private, no-store!'},
        ],
        annotatedCommand: {
          id: 'cmd-cdn-utm',
          title: {ar: 'اختبار تجاهل Query Strings التسويقية مثل utm_source', en: 'Verify Cache Key Normalization Across Marketing Params'},
          context: {ar: 'يتحقق من بقاء الرد HIT حتى مع تغير معامل utm_source.', en: 'Tests whether random utm_source query string still serves edge HIT.'},
          expectedInsight: {ar: 'حماية السيرفر من هدر الكاش بسبب روابط الإعلانات.', en: 'Proves marketing query parameters no longer bust CDN cache.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -sI "https://cdn.example.com/pricing?utm_source=test123" | grep -iE "x-cache|cf-cache-status"', role: 'verify', explanation: {ar: 'إذا رجع HIT فهذا يثبت أن الـ CDN تجاهل utm بنجاح في مفتاح الكاش.', en: 'HIT proves the CDN stripped utm_source cleanly from cache key.'}},
          ],
        },
      },
      {
        id: 'art-cdn-3',
        title: {ar: 'المقال الثالث: الإفراغ الانتقائي (Targeted Cache Invalidation)', en: 'Article 3: Targeted Edge Invalidation Without Origin Spikes'},
        tone: 'amber',
        icon: 'cleaning_services',
        readingMin: 3,
        deepExplanation: {ar: 'تجنب مسح الكاش الكامل /* على ملايين الملفات دفعة واحدة أثناء الذروة حتى لا ينهار الـ Origin؛ امسح فقط المسارات المتغيرة عبر Surrogate Keys أو بادئة محددة.', en: 'Wildcard /* purges trigger massive origin thundering herds. Invalidate scoped prefixes or surrogate tags cleanly instead.'},
        bulletPoints: [
          {ar: 'ادمج Invalidations في خط النشر للواجهة الأمامية على index.html فقط، لأن الأصول تحمل Hash جديداً.', en: 'Only purge index.html on deploy when static bundles use content hashes.'},
        ],
        annotatedCommand: {
          id: 'cmd-cdn-purge',
          title: {ar: 'إفراغ مسار محدد في CloudFront بعد النشر', en: 'Create Targeted Scoped Invalidation in CloudFront'},
          context: {ar: 'ينظف index.html و manifest فقط دون مساس بباقي الكاش.', en: 'Purges strictly HTML entrypoints while leaving hashed JS cached.'},
          expectedInsight: {ar: 'تحديث فوري للمستخدمين مع بقاء 95% من الأصول في الكاش.', en: 'Instant frontend update keeping 95% of assets hot at edge.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws cloudfront create-invalidation --distribution-id EDFDVBD6EXAMPLE --paths "/index.html" "/sitemap.xml"', role: 'core', explanation: {ar: 'يفرغ المسارات المتغيرة فقط دون التسبب في موجة ضغط على السيرفر.', en: 'Invalidates strictly mutable HTML paths without hammering origin.'}},
          ],
        },
      },
    ],
  },
  'obs-three-pillars': {
    mindMap: {
      rootTitle: {ar: 'الركائز الثلاث للمراقبة: Metrics, Logs & Traces', en: 'The Three Pillars: Prometheus, Structured Logs & Tracing'},
      rootSubtitle: {ar: 'كيف تربط تنبيه Prometheus بالـ Trace الذي كشف البطء في استعلام SQL؟', en: 'Connecting metric spikes directly to exact slow traces and JSON logs'},
      branches: [
        {
          id: 'metrics-red-use',
          title: {ar: 'المقاييس (Prometheus): منهجية RED و USE', en: 'Metrics: RED (Services) & USE (Infrastructure)'},
          tone: 'blue',
          icon: 'analytics',
          summary: {ar: 'RED للخدمات: Rate, Errors, Duration (P95/P99). USE للبنية: Utilization, Saturation, Errors.', en: 'Track Rate, Errors, Duration (RED) for APIs and Utilization, Saturation, Errors (USE) for nodes/disks.'},
          children: [
            {
              id: 'p99-vs-avg',
              label: {ar: 'لماذا يخدعك المتوسط (Average) وتحتاج P95/P99؟', en: 'Why Averages Lie & Histograms (P95/P99) Matter'},
              detail: {ar: 'إذا انتظر 99 طلباً 50ms وطلب واحد انتظر 10 ثوانٍ، سيبدو المتوسط بريئاً (149ms) رغم أن عميلاً يعاني توقفاً! دالة histogram_quantile تكشف ذلك.', en: 'Averages hide tail pain; histogram_quantile(0.99, ...) surfaces worst-1% user latency accurately.'},
              commandSnippet: 'histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))',
            },
          ],
        },
        {
          id: 'logs-traces-link',
          title: {ar: 'الربط بالـ trace_id بين السجلات (JSON) والتتبع الموزع', en: 'Correlating Structured JSON Logs & OpenTelemetry Traces'},
          tone: 'emerald',
          icon: 'hub',
          summary: {ar: 'كل طلب يأخذ trace_id موحداً يعبر البوابة، خدمة الطلبات، قاعدة البيانات، ويُطبع في كل سطر سجل JSON.', en: 'OpenTelemetry propagates one trace_id across gateways, services, and DB queries into structured JSON logs.'},
          children: [
            {
              id: 'json-logs-rule',
              label: {ar: 'سجلات JSON المهيكلة على stdout بدلاً من نصوص عشوائية', en: 'Structured JSON Logs Over Unparsed Plain Text'},
              detail: {ar: 'حقول صريحة مثل service و trace_id و latency_ms تجعل البحث في Grafana Loki أو ELK فورياً بدون Regex معقد.', en: 'Structured JSON fields let Loki/OpenSearch index latency, status, and trace_id effortlessly.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-obs-ar',
        channel: 'DevOps By Arabic / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح المراقبة الشاملة: Prometheus و Grafana و OpenTelemetry بالعربي', en: 'Observability Deep Dive: Prometheus, Grafana & OpenTelemetry (Arabic)'},
        analogyTitle: {ar: 'تشبيه لوحة عدادات السيارة + الصندوق الأسود + تتبع الشحنة', en: 'Car Dashboard (Metrics) + Black Box (Logs) + Courier Tracking (Traces)'},
        analogyBody: {ar: 'المقاييس (Metrics) هي عداد السرعة والحرارة الذي يطلق الإنذار؛ السجلات (Logs) هي تفاصيل ما قاله المحرك بالضبط عند الثانية X؛ والتتبع الموزع (Traces) يريك رحلة الطلب عبر 6 خدمات وكم ملي ثانية ضاعت في كل محطة!', en: 'Metrics tell you something is slow (dashboard light), Traces show which microservice span stalled, and Logs explain the exact exception payload.'},
        keyTakeaways: [
          {ar: 'اعتمد OpenTelemetry (OTel) كمعيار محايد يرسل لـ Prometheus و Tempo و Jaeger بدون تقيد بمزود واحد.', en: 'Instrument once with OpenTelemetry to export metrics, logs, and traces vendor-neutrally.'},
          {ar: 'راقب P95/P99 وليس المتوسط فقط في كل لوحة Grafana.', en: 'Plot P95 and P99 latencies on every service dashboard instead of raw averages.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=prometheus+grafana+opentelemetry+observability+arabic',
      },
      {
        id: 'yt-obs-en',
        channel: 'Abhishek Veeramalla / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'Observability Zero to Hero — Prometheus Pull Model و PromQL', en: 'Observability Zero to Hero — Prometheus, PromQL & Tracing'},
        analogyTitle: {ar: 'لماذا يسحب Prometheus المقاييس (Pull/Scrape)؟', en: 'Why Prometheus Scrapes /metrics Instead of Waiting for Push'},
        analogyBody: {ar: 'في نظام Pull، يقرأ Prometheus /metrics دورياً فيعرف فوراً متى يختفي الهدف (up == 0)، كما يمنع سقوط خادم المراقبة من إغراق التطبيقات.', en: 'Scraping /metrics makes dead-target detection trivial (up == 0) and prevents monitoring traffic storms from crashing app servers.'},
        keyTakeaways: [
          {ar: 'استخدم rate() مع Counter Metrics لأن العدادات تزداد ولا تُقرأ كقيمة مطلقة.', en: 'Always wrap monotonically increasing Counters in rate() or increase().'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+Observability+Zero+to+Hero+Prometheus',
      },
    ],
    studyArticles: [
      {
        id: 'art-obs-1',
        title: {ar: 'المقال الأول: كتابة استعلامات PromQL الأساسية (rate & histogram_quantile)', en: 'Article 1: Mastering Core PromQL (rate, errors, P99)'},
        tone: 'blue',
        icon: 'insights',
        readingMin: 4,
        deepExplanation: {ar: 'دالتا rate() و histogram_quantile() هما حجر الأساس في كل لوحات Grafana وتنبيهات الـ SRE لقياس نسبة الأخطاء والـ P99.', en: 'rate() and histogram_quantile() form the foundation of every RED dashboard and SRE alerting rule.'},
        bulletPoints: [
          {ar: 'اختر نافذة rate لا تقل عن ضعفين إلى 4 أضعاف مدة scrape_interval (مثلاً [5m] لو Scrape كل 15s).', en: 'Keep rate range windows at least 4x scrape_interval (e.g. [5m] for 15s scrapes).'},
        ],
        annotatedCommand: {
          id: 'cmd-prom-query',
          title: {ar: 'استعلام PromQL لنسبة أخطاء 5xx و زمن P99 عبر الطرفية', en: 'Query Live 5xx Error Ratio & P99 Latency via Prometheus API'},
          context: {ar: 'ينفذ استعلام PromQL مباشرة على خادم Prometheus.', en: 'Evaluates instant RED error ratio via Prometheus HTTP API.'},
          expectedInsight: {ar: 'معرفة حالة الخدمة بدقة رقمية خلال ثوانٍ.', en: 'Returns exact error percentage without opening browser dashboards.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -sg "http://prometheus:9090/api/v1/query" --data-urlencode \'query=sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))\'', role: 'core', explanation: {ar: 'يحسب نسبة أخطاء الخادم 5xx من إجمالي الطلبات في آخر 5 دقائق.', en: 'Computes 5xx error ratio across all HTTP requests over last 5 minutes.'}},
          ],
        },
      },
      {
        id: 'art-obs-2',
        title: {ar: 'المقال الثاني: تحليل السجلات المهيكلة بـ jq و LogQL', en: 'Article 2: Filtering Structured JSON Logs by trace_id & Latency'},
        tone: 'emerald',
        icon: 'receipt_long',
        readingMin: 4,
        deepExplanation: {ar: 'طباعة سجلات التطبيق بصيغة JSON تتيح لك عزل كل طلب بطيء (>500ms) أو تتبع رحلة مستخدم واحدة بـ trace_id.', en: 'JSON stdout logging lets engineers filter slow >500ms requests or follow one trace_id across pods instantly.'},
        bulletPoints: [
          {ar: 'لا تسجل كلمات المرور أو أرقام البطاقات داخل JSON Logs أبداً (PII Scrubbing).', en: 'Scrub authorization headers and PII fields before emitting JSON logs.'},
        ],
        annotatedCommand: {
          id: 'cmd-logs-jq',
          title: {ar: 'استخراج الطلبات البطيئة فقط من سجلات Pod', en: 'Filter Slow >500ms JSON Requests from Kubernetes Logs'},
          context: {ar: 'يمرر سجلات Pod عبر jq لالتقاط الطلبات البطيئة أو الفاشلة.', en: 'Pipes structured Pod stdout logs into jq latency filter.'},
          expectedInsight: {ar: 'اصطياد الاستعلامات البطيئة و الـ trace_id الخاص بها فوراً.', en: 'Surfaces slow request trace_ids for immediate Tempo/Jaeger lookup.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl logs -n prod deploy/orders-api --tail=200 | jq \'select(.latency_ms > 500 or .status >= 500)\'', role: 'core', explanation: {ar: 'يعزل الأسطر التي تجاوز زمنها 500ms أو أعطت خطأ 5xx.', en: 'Selects exclusively log objects exceeding 500ms or status >= 500.'}},
          ],
        },
      },
      {
        id: 'art-obs-3',
        title: {ar: 'المقال الثالث: التحقق من صحة أهداف الـ Scrape في Prometheus', en: 'Article 3: Verifying Scrape Targets & /metrics Health'},
        tone: 'violet',
        icon: 'checklist',
        readingMin: 3,
        deepExplanation: {ar: 'عندما تنخفض اللوحات فجأة إلى "No Data"، المشكلة غالباً في تعطل Endpoint الـ /metrics أو خطأ NetworkPolicy منع Prometheus من الوصول للـ Pod.', en: 'When Grafana panels drop to No Data, inspect target health to separate app crashes from NetworkPolicy blocks.'},
        bulletPoints: [
          {ar: 'استخدم استعلام up == 0 للكشف الفوري عن الأهداف الساقطة.', en: 'Alert on up == 0 when critical scrape targets go unreachable.'},
        ],
        annotatedCommand: {
          id: 'cmd-prom-up',
          title: {ar: 'التحقق من حالة أهداف Prometheus الساقطة', en: 'Query Down Prometheus Scrape Targets (up == 0)'},
          context: {ar: 'يفحص ما إذا كانت هناك خدمات لا يستطيع Prometheus سحبها.', en: 'Queries Prometheus targets currently returning up == 0.'},
          expectedInsight: {ar: 'تحديد أي ServiceMonitor أو Pod معزول عن المراقبة.', en: 'Spots unreachable metrics endpoints or blocked NetworkPolicies.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -sg "http://prometheus:9090/api/v1/query?query=up==0" | jq ".data.result[].metric"', role: 'verify', explanation: {ar: 'يعرض قائمة الخدمات التي فشل Prometheus في الوصول إليها.', en: 'Lists target labels for every unreachable scrape endpoint.'}},
          ],
        },
      },
    ],
  },
  'sre-slos-budgets': {
    mindMap: {
      rootTitle: {ar: 'هندسة SRE: SLIs, SLOs وميزانية الأخطاء (Error Budgets)', en: 'SLIs, SLOs & Error Budgets in SRE'},
      rootSubtitle: {ar: 'لماذا يعتبر هدف التوافر 100% أسوأ هدف هندسي؟', en: 'Why 100% reliability is the wrong target and how error budgets balance speed vs stability'},
      branches: [
        {
          id: 'sli-slo-sla',
          title: {ar: 'الهرم الذهبي: SLI (القياس) -> SLO (الهدف) -> SLA (العقد)', en: 'SLI vs SLO vs SLA'},
          tone: 'blue',
          icon: 'speed',
          summary: {ar: 'SLI هو النسبة الفعلية للنجاح؛ SLO هو الهدف الداخلي (مثلاً 99.9%)؛ SLA هو العقد القانوني مع العملاء.', en: 'SLI is the real measurement; SLO is the internal target (e.g. 99.9%); SLA carries customer penalties.'},
          children: [
            {
              id: 'error-budget-math',
              label: {ar: 'حساب Error Budget: هدف 99.9% = 43.2 دقيقة شهرياً فقط!', en: '99.9% Monthly Error Budget = 43.2 Minutes'},
              detail: {ar: 'نسبة 0.1% من 30 يوماً تعطي الفريق ميزانية مسموحة للابتكار والإطلاق الجريء؛ إذا نفدت يتوقف إطلاق الميزات للتركيز على الاستقرار.', en: '0.1% of 30 days equals ~43 minutes of allowed unavailability—when depleted, teams freeze risky launches and invest in hardening.'},
            },
          ],
        },
        {
          id: 'blameless-postmortem',
          title: {ar: 'ثقافة Postmortem بلا لوم (Blameless Postmortems)', en: 'Blameless Postmortems & Systemic Fixes'},
          tone: 'emerald',
          icon: 'psychology',
          summary: {ar: 'إذا تمكن مهندس واحد من إسقاط الإنتاج بأمر خاطئ، فالعيب في النظام الذي سمح بذلك، لا في الشخص!', en: 'Human error is a symptom—fix missing CI guardrails, state locks, and circuit breakers rather than blaming individuals.'},
          children: [
            {
              id: 'action-items',
              label: {ar: 'تحويل كل حادث إلى إجراء وقائي مملوك بموعد', en: 'Actionable Preventive Engineering Controls'},
              detail: {ar: 'كل Postmortem ينتج اختبارات آلية أو بوابات CI تمنع تكرار نفس الحادث مستقبلاً.', en: 'Every postmortem ships automated tests, guardrails, or rollback automation.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-sre-ar',
        channel: 'DevOps By Arabic / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'ما هو SRE؟ شرح SLI و SLO و SLA و Error Budget بوضوح', en: 'SRE Fundamentals: SLIs, SLOs & Error Budgets in Arabic'},
        analogyTitle: {ar: 'تشبيه ميزانية الإنفاق المسموح بها (Error Budget)', en: 'The Monthly Spending Allowance Analogy'},
        analogyBody: {ar: 'المطورون يريدون إطلاق ميزات جديدة يومياً (السرعة) وفريق العمليات يريد تجميد التغييرات ليبقى الموقع آمناً (الاستقرار)! ميزانية الأخطاء (43 دقيقة لـ 99.9%) هي الحكم العادل: طالما الميزانية خضراء نطلق بحرية، وإذا احترقت نركز على الجودة حتى تمتلئ مجدداً.', en: 'Error Budgets align Dev velocity and Ops stability: while budget remains green, ship fast; when burned, prioritize reliability fixes.'},
        keyTakeaways: [
          {ar: 'اجعل هدف SLO الداخلي أشد صرامة من SLA التعاقدي (مثلاً SLO 99.95% و SLA 99.9%).', en: 'Keep internal SLO stricter than external SLA so you intervene before customer refunds trigger.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=SRE+SLI+SLO+SLA+Error+Budget+explained',
      },
      {
        id: 'yt-sre-en',
        channel: 'Google Cloud / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'مبادئ Google SRE: قياس تجربة المستخدم الحقيقية و Postmortems', en: 'Google SRE: User-Centric SLIs & Blameless Postmortems'},
        analogyTitle: {ar: 'لا تقس صحة النظام فقط بـ CPU بل بقدرة المستخدم على إتمام الدفع!', en: 'Measure User Journeys, Not Just Server CPU'},
        analogyBody: {ar: 'قد يكون CPU الخادم 10% ومستقراً بينما يفشل 100% من العملاء في إتمام الدفع بسبب خطأ شهادة! صمم SLIs من وجهة نظر المستخدم (Good Events / Valid Events).', en: 'CPU can look green at 10% while checkout throws 500s. Define SLIs at the user boundary: good responses / total valid requests.'},
        keyTakeaways: [
          {ar: 'استبعد طلبات 4xx الخاطئة من العميل أحياناً حسب تعريف جودة الخدمة الواضح.', en: 'Exclude unauthenticated spam or malicious probes from valid SLI denominators.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Google+SRE+SLI+SLO+SLA+Error+Budget',
      },
    ],
    studyArticles: [
      {
        id: 'art-sre-1',
        title: {ar: 'المقال الأول: حساب الـ SLI وميزانية الأخطاء المتبقية في PromQL', en: 'Article 1: Computing Live Availability SLI & Remaining Error Budget'},
        tone: 'blue',
        icon: 'calculate',
        readingMin: 4,
        deepExplanation: {ar: 'معادلة الـ SLI الجيدة واضحة دائماً: نسبة الطلبات الناجحة (غير 5xx وتحت عتبة الزمن المطلوبة) مقسومة على إجمالي الطلبات الصالحة خلال نافذة 30 يوماً.', en: 'Every availability SLI reduces to Good Events / Valid Events over a rolling 30-day window.'},
        bulletPoints: [
          {ar: '99.9% تعني سماح خطأ 0.001؛ يمكنك حساب النسبة المتبقية مباشرة من 1 - (error_ratio / 0.001).', en: 'Remaining budget = 1 - (30d error ratio / (1 - SLO target)).'},
        ],
        annotatedCommand: {
          id: 'cmd-sre-slo',
          title: {ar: 'استعلام نسبة التوافر الفعلية SLI لآخر 30 يوماً', en: 'Evaluate 30-Day Availability SLI via PromQL'},
          context: {ar: 'يقارن الطلبات السليمة غير 5xx بإجمالي الطلبات.', en: 'Calculates rolling availability ratio against 99.9% SLO.'},
          expectedInsight: {ar: 'معرفة كم دقيقة متبقية في ميزانية الأخطاء هذا الشهر.', en: 'Shows exact SLO compliance and error budget headroom.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -sg "http://prometheus:9090/api/v1/query" --data-urlencode \'query=1 - (sum(increase(http_requests_total{status=~"5.."}[30d])) / sum(increase(http_requests_total[30d])))\'', role: 'core', explanation: {ar: 'يحسب نسبة التوافر المئوية الحقيقية خلال 30 يوماً.', en: 'Computes 30-day non-5xx availability ratio for SLO review.'}},
          ],
        },
      },
      {
        id: 'art-sre-2',
        title: {ar: 'المقال الثاني: قياس SLI زمن الاستجابة (Latency Threshold)', en: 'Article 2: Defining Latency SLIs Using Histogram Buckets'},
        tone: 'emerald',
        icon: 'timer',
        readingMin: 4,
        deepExplanation: {ar: 'الخدمة البطيئة جداً (15 ثانية) تعتبر متعطلة في تجربة المستخدم مثل خطأ 500! نستخدم دالة bucket le="0.3" لقياس نسبة الطلبات التي اكتملت تحت 300ms.', en: 'Slow responses frustrate users just like HTTP 500s. Counting requests inside the le="0.3" histogram bucket measures true fast-request compliance.'},
        bulletPoints: [
          {ar: 'تأكد من تطابق حدود Buckets في كود التطبيق مع هدف الـ SLO المطلوب (مثل 0.1, 0.3, 0.5, 1.0).', en: 'Configure Prometheus histogram bucket boundaries aligned to your SLO latency targets.'},
        ],
        annotatedCommand: {
          id: 'cmd-sre-lat',
          title: {ar: 'حساب نسبة الطلبات المنجزة تحت 300ms', en: 'Calculate Percentage of Requests Served Under 300ms'},
          context: {ar: 'يقسم طلبات bucket 0.3s على +Inf الكلي.', en: 'Divides le="0.3" count by total +Inf request count.'},
          expectedInsight: {ar: 'قياس مباشر لجودة سرعة الـ API للمستخدم.', en: 'Accurate latency SLI compliance ratio.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -sg "http://prometheus:9090/api/v1/query" --data-urlencode \'query=sum(rate(http_request_duration_seconds_bucket{le="0.3"}[1h])) / sum(rate(http_request_duration_seconds_count[1h]))\'', role: 'verify', explanation: {ar: 'يعطي النسبة المئوية للطلبات الأسرع من 300 ملي ثانية في آخر ساعة.', en: 'Returns fraction of all API requests finishing under 300ms.'}},
          ],
        },
      },
      {
        id: 'art-sre-3',
        title: {ar: 'المقال الثالث: توثيق الحادث بقالب Blameless Postmortem', en: 'Article 3: Structuring Actionable Blameless Postmortems'},
        tone: 'violet',
        icon: 'assignment',
        readingMin: 3,
        deepExplanation: {ar: 'الخط الزمني الدقيق (متى بدأ الأثر، متى نبهنا النظام، متى عُزل السبب) وأسئلة "لماذا" الخمسة تحول الحادث إلى استثمار دائم في مناعة المنظومة.', en: 'Documenting TTD/TTR timelines alongside Five-Whys root causes turns incidents into lasting architectural upgrades.'},
        bulletPoints: [
          {ar: 'اجمع كل طوابع الزمن بـ UTC واحسب Mean Time to Detect و Mean Time to Recover.', en: 'Record UTC timestamps to track real MTTD and MTTR trends quarterly.'},
        ],
        annotatedCommand: {
          id: 'cmd-sre-timeline',
          title: {ar: 'استخراج الخط الزمني لإطلاقات Kubernetes وقت الحادث', en: 'Pull Deployment Revision History for Postmortem Timeline'},
          context: {ar: 'يربط وقت التغييرات الأخيرة بطوابع الحادث.', en: 'Extracts Deployment rollout revisions for incident timelines.'},
          expectedInsight: {ar: 'تحديد أي تغيير برمجي أو إعدادي تزامن مع بداية التدهور.', en: 'Correlates exact revision rollouts against outage start time.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl rollout history deployment/checkout-api -n prod', role: 'verify', explanation: {ar: 'يسرد أرقام المراجعات والتغييرات لربطها بسجل الحادث الزمني.', en: 'Prints revision history and change causes for postmortem timeline.'}},
          ],
        },
      },
    ],
  },
  'obs-cost-cardinality': {
    mindMap: {
      rootTitle: {ar: 'FinOps للمراقبة: تقليص Cardinality و Tail Sampling', en: 'Observability FinOps: Cardinality Pruning & Tail Sampling'},
      rootSubtitle: {ar: 'كيف توقف تضخم فواتير Datadog / Prometheus 65% بدون فقدان الوضوح؟', en: 'Cutting observability bills 65% without going blind during outages'},
      branches: [
        {
          id: 'cardinality-bomb',
          title: {ar: 'قنبلة الـ High Cardinality في المقاييس', en: 'The High-Cardinality Metric Explosion'},
          tone: 'rose',
          icon: 'warning',
          summary: {ar: 'وضع user_id أو request_id أو full_url كـ Label داخل مقياس Prometheus ينشئ ملايين السلاسل الزمنية ويُفلس الذاكرة والفاتورة!', en: 'Adding unbounded IDs (user_id, request_id, raw URLs) as metric labels multiplies time-series into millions and explodes RAM/billing.'},
          children: [
            {
              id: 'bounded-labels',
              label: {ar: 'قصر الـ Labels على قيم محدودة (method, route_pattern, status)', en: 'Keep Labels Strictly Low-Cardinality'},
              detail: {ar: 'استخدم /users/:id بدلاً من /users/981231، وضع user_id في السجلات والـ Traces فقط لا في المقاييس!', en: 'Normalize routes (/users/:id) in metrics and keep high-cardinality IDs in Logs/Traces only.'},
              commandSnippet: 'curl -s http://prometheus:9090/api/v1/status/tsdb | jq ".data.seriesCountByMetricName[:5]"',
            },
          ],
        },
        {
          id: 'tail-sampling',
          title: {ar: 'العينة الذكية: Tail-Based Sampling في OTel Collector', en: 'Smart Trace Retention via Tail Sampling'},
          tone: 'emerald',
          icon: 'filter_alt',
          summary: {ar: 'بدلاً من حفظ 100% من تتبعات نجاح 200 OK الروتينية، نحفظ 100% من الأخطاء والطلبات البطيئة و 5% فقط من العادي!', en: 'Keep 100% of error and >500ms slow traces while sampling routine healthy 200 OKs down to 5%.'},
          children: [
            {
              id: 'drop-debug-logs',
              label: {ar: 'حذف سجلات DEBUG و /healthz من التجميع السحابي', en: 'Drop Noisy /healthz & Debug Logs at Collector Edge'},
              detail: {ar: 'فحوصات Kubelet الصحية تطبع ملايين الأسطر الميتة شهرياً؛ تصفيتها في OTel Collector يوفر 40% من تكلفة التخزين فوراً.', en: 'Filtering repetitive 200 /healthz probe logs at FluentBit/OTel cuts log ingestion bills immediately.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-obscost-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'ليش فاتورة Datadog / CloudWatch أعلى من السيرفرات؟ وكيف تخفضها 65%!', en: 'Cutting Observability & Metrics Bills by 65% (Arabic)'},
        analogyTitle: {ar: 'تسجيل كاميرات المراقبة لكل سيارة تعبر الشارع بأمان مقابل حفظ الحوادث فقط', en: 'Archiving 100% Empty Highway Footage vs Saving Every Accident + 5% Sample'},
        analogyBody: {ar: 'حفظ 100% من Traces الطلبات الناجحة السريعة مثل تخزين فيديو 4K لطريق فارغ! أسلوب Tail Sampling في OpenTelemetry ينتظر نهاية الطلب: لو فشل أو تأخر يحفظه 100%، ولو نجح بسلاسة يأخذ عينة 5% فقط للإحصائيات.', en: 'Storing 100% of fast 200 OK traces wastes huge ingestion money. Tail sampling retains 100% of errors and slow traces while keeping just 5% of routine successes.'},
        keyTakeaways: [
          {ar: 'راقب TSDB Status في Prometheus شهرياً لاصطياد أي مقياس انفجر عدد سلاسله.', en: 'Audit TSDB seriesCountByMetricName regularly to kill runaway cardinality.'},
          {ar: 'أسقط سجلات /healthz و /metrics من أداة الشحن قبل خروجها من العقدة.', en: 'Drop noisy kubelet health probe logs before paying ingestion fees.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=prometheus+high+cardinality+opentelemetry+tail+sampling',
      },
      {
        id: 'yt-obscost-en',
        channel: 'DevOps Directive / Grafana Labs',
        channelLang: 'EN',
        seriesTitle: {ar: 'فهم High Cardinality و OTel Collector Filtering في الإنتاج', en: 'Preventing Prometheus Cardinality Explosions & OTel Tail Sampling'},
        analogyTitle: {ar: 'قاعدة الضرب الكارثية في عدد السلاسل (Series Explosion)', en: 'The Combinatorial Multiplication Trap'},
        analogyBody: {ar: '100 Pod × 1000 user_id × 20 route = 2 مليون سلسلة زمنية من مقياس واحد! قاعدة سريعة: لا تجعل أي قيمة غير محدودة (IP, Email, UUID) كـ Label أبداً.', en: 'Label combinations multiply: 100 Pods x 10k users x 20 paths = 20 million time-series. Keep metric labels bounded under ~50 values.'},
        keyTakeaways: [
          {ar: 'استخدم metric_relabel_configs في Prometheus لإسقاط الـ Labels المزعجة أو المقاييس غير المستخدمة.', en: 'Drop unused high-cardinality metrics cleanly with Prometheus metric_relabel_configs.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Prometheus+High+Cardinality+OpenTelemetry+Tail+Sampling',
      },
    ],
    studyArticles: [
      {
        id: 'art-obc-1',
        title: {ar: 'المقال الأول: كشف أكبر 10 مقاييس تضخماً عبر TSDB Status API', en: 'Article 1: Catching Runaway Metrics with Prometheus TSDB Status'},
        tone: 'rose',
        icon: 'troubleshoot',
        readingMin: 4,
        deepExplanation: {ar: 'نقطة /api/v1/status/tsdb تفضح فوراً أي مقياس يستهلك 80% من ذاكرة Prometheus وعدد القيم الفريدة لكل Label.', en: 'Prometheus exposes exact time-series and label-cardinality rankings at /api/v1/status/tsdb so you stop RAM OOMs before they crash monitoring.'},
        bulletPoints: [
          {ar: 'أي مقياس يتجاوز 100,000 سلسلة في تطبيق متوسط هو علامة حمراء لـ High Cardinality.', en: 'Any single metric spawning >100k series in mid-size apps signals unbounded label leakage.'},
        ],
        annotatedCommand: {
          id: 'cmd-tsdb-top',
          title: {ar: 'استخراج أعلى المقاييس والـ Labels استهلاكاً في TSDB', en: 'Inspect Top High-Cardinality Metrics & Labels in TSDB'},
          context: {ar: 'يستعلم من Prometheus TSDB عن أكثر السلاسل عدداً.', en: 'Queries TSDB cardinality rankings cleanly via jq.'},
          expectedInsight: {ar: 'تحديد المقياس المنفجر وحذفه عبر relabel_configs.', en: 'Exposes the exact metric/label blowing up monitoring RAM & cost.'},
          lines: [
            {lineNumber: 1, rawLine: 'curl -s "http://prometheus:9090/api/v1/status/tsdb" | jq ".data.seriesCountByMetricName[:10]"', role: 'core', explanation: {ar: 'يطبع أعلى 10 مقاييس من حيث عدد السلاسل الزمنية النشطة.', en: 'Prints the top 10 time-series heavy metrics in TSDB.'}},
            {lineNumber: 2, rawLine: 'curl -s "http://prometheus:9090/api/v1/status/tsdb" | jq ".data.seriesCountByLabelName[:10]"', role: 'verify', explanation: {ar: 'يكشف أي Label (مثل user_id أو path) يسبب انفجاراً.', en: 'Reveals which unbounded label name drives cardinality bloat.'}},
          ],
        },
      },
      {
        id: 'art-obc-2',
        title: {ar: 'المقال الثاني: تصفية الضوضاء عند المجمع OTel Collector قبل الدفع', en: 'Article 2: Dropping Healthcheck Noise & Tail Sampling at OTel Edge'},
        tone: 'emerald',
        icon: 'filter_alt',
        readingMin: 4,
        deepExplanation: {ar: 'استخدام معالجات filter و tail_sampling داخل OpenTelemetry Collector يعطيك تحكماً مركزياً بدون إعادة كتابة كود أي خدمة.', en: 'Configuring filter and tail_sampling processors inside the OTel Collector strips probe noise and samples normal traces centrally.'},
        bulletPoints: [
          {ar: 'تأكد من ضبط loadbalancing exporter أمام tail_sampling حتى تجتمع كل Spans نفس الطلب عند نفس Collector.', en: 'Use trace-ID routing ahead of multi-instance tail_sampling collectors.'},
        ],
        annotatedCommand: {
          id: 'cmd-otel-val',
          title: {ar: 'التحقق من صلاحية إعدادات OpenTelemetry Collector', en: 'Validate OpenTelemetry Collector Pipeline Configuration'},
          context: {ar: 'يتحقق من صحة مسارات processors و exporters قبل التفعيل.', en: 'Validates OTel Collector YAML syntax and component pipelines.'},
          expectedInsight: {ar: 'نشر قواعد توفير التكلفة بأمان تام.', en: 'Deploys cost-filtering pipelines safely without dropping real errors.'},
          lines: [
            {lineNumber: 1, rawLine: 'otelcol-contrib validate --config=/etc/otel/collector-config.yaml', role: 'verify', explanation: {ar: 'يفحص صحة مكونات المجمع والـ sampling قبل تشغيله.', en: 'Validates OTel receivers, tail_sampling processors, and exporters.'}},
          ],
        },
      },
      {
        id: 'art-obc-3',
        title: {ar: 'المقال الثالث: استكشاف نمو حجم السجلات لكل خدمة يومياً', en: 'Article 3: Identifying Top Noisy Log Producers in Kubernetes'},
        tone: 'blue',
        icon: 'receipt_long',
        readingMin: 3,
        deepExplanation: {ar: 'قياس حجم السجلات الناتج عن كل حاوية في Kubernetes يكشف غالباً أن خدمة واحدة تركت مستوى DEBUG مفعلاً في الإنتاج.', en: 'Checking per-container log volumes quickly uncovers a single pod left running at DEBUG verbosity in production.'},
        bulletPoints: [
          {ar: 'اعتمد LOG_LEVEL=info افتراضياً في الإنتاج وفعّل debug مؤقتاً لحادث معين فقط.', en: 'Default production LOG_LEVEL=info; toggle debug ephemerally only when needed.'},
        ],
        annotatedCommand: {
          id: 'cmd-log-vol',
          title: {ar: 'قياس عدد أسطر السجلات المطبوعة خلال دقيقة لكل خدمة', en: 'Check Log Burst Volume Across Production Deployments'},
          context: {ar: 'يحسب عدد الأسطر الصادرة في آخر 5 دقائق لكل Pod.', en: 'Counts recent log line volume emitted by a Deployment.'},
          expectedInsight: {ar: 'ضبط الخدمات الصاخبة قبل تضخم فاتورة التخزين.', en: 'Catches runaway log loops before monthly ingestion bills spike.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl logs -n prod -l tier=backend --since=5m | wc -l', role: 'verify', explanation: {ar: 'يقيس معدل الأسطر في آخر 5 دقائق لاكتشاف أي حلقة تسجيل مفرطة.', en: 'Measures emitted log lines over last 5m to spot noisy services.'}},
          ],
        },
      },
    ],
  },
  'obs-burn-rate-alerts': {
    mindMap: {
      rootTitle: {ar: 'تنبيهات SRE الذكية: Multi-Window Burn-Rate Alerts', en: 'Precision Alerting: Multi-Window SLO Burn-Rate Alerts'},
      rootSubtitle: {ar: 'كيف توقف استنزاف الفريق بـ 200 تنبيه وهمي ليلاً ولا تفوّت أي عطل حقيقي؟', en: 'Stop alert fatigue while catching fast outages in under 2 minutes'},
      branches: [
        {
          id: 'symptom-vs-cause',
          title: {ar: 'التنبيه على الأعراض (User Pain) لا على السبب (CPU 80%)', en: 'Page on User Impact, Not CPU Spikes'},
          tone: 'amber',
          icon: 'notifications_active',
          summary: {ar: 'ارتفاع CPU إلى 85% والموقع سريع جداً لا يستحق إيقاظ مهندس 3 فجراً؛ احترق الـ Error Budget بسرعة = استيقظ فوراً!', en: '85% CPU with healthy user latency is not an emergency; rapid error-budget burn IS a real page.'},
          children: [
            {
              id: 'multi-window-logic',
              label: {ar: 'نافذتان معاً: (1h AND 5m) لمنع الذيل الطويل والنبضات الوهمية', en: 'Dual-Window Pairing (e.g. 1h AND 5m)'},
              detail: {ar: 'وجود نافذة طويلة (1h) مع قصيرة (5m) يطلق التنبيه سريعاً عند الانهيار، ويسكته فوراً فور إصلاح العطل بدون انتظار ساعة!', en: 'Long window ensures meaningful budget burn; short 5m window resets the alert quickly once fixed.'},
              commandSnippet: 'burn_rate = error_ratio / (1 - 0.999)',
            },
          ],
        },
        {
          id: 'severity-routing',
          title: {ar: 'توجيه الدرجات: Fast Burn -> Page | Slow Burn -> Ticket', en: 'Actionable Severity Tiers (Page vs Slack Ticket)'},
          tone: 'blue',
          icon: 'alt_route',
          summary: {ar: 'استنزاف الميزانية بسرعة 14.4x يرسل نداءً فورياً، أما 2x البطيء فيُرسل تذكرة لصباح العمل.', en: '14.4x burn rate pages on-call immediately; 2x slow burn opens a daytime ticket without waking anyone.'},
          children: [
            {
              id: 'runbook-link',
              label: {ar: 'إلزام رابط Runbook عملي في كل تنبيه', en: 'Every Page Must Carry a Runbook Link'},
              detail: {ar: 'التنبيه الجيد يشرح الأثر، الرابط للوحة Grafana، وأول 3 أوامر تشخيص ليتصرف المناوب خلال ثوانٍ.', en: 'Include impact summary, dashboard URL, and initial triage commands inside every alert annotation.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-burn-ar',
        channel: 'DevOps By Arabic / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'هندسة التنبيهات الاحترافية في Prometheus: Burn-Rate بدل Threshold العشوائي', en: 'SRE Multi-Window Burn-Rate Alerting Explained in Arabic'},
        analogyTitle: {ar: 'تشبيه ثقب خزان المياه: التسرب السريع مقابل التقطير البطيء', en: 'Burst Pipe (Page Now) vs Slow Drip (Fix Tomorrow Morning)'},
        analogyBody: {ar: 'لو كان لديك خزان سعته 30 يوماً، وبدأ ينقص بمعدل يفرغه في ساعتين (14.4x Burn Rate) يجب أن يدق جرس الإنذار فوراً في منتصف الليل! أما إذا كان ينقص بمعدل يفرغه خلال أسبوعين (2x Burn Rate) فيمكن الانتظار لصباح الغد دون إرهاق الفريق.', en: 'If a leak drains your 30-day budget in 2 hours (14.4x burn rate), wake the on-call engineer now. If it drains over 15 days (2x), create a daytime ticket.'},
        keyTakeaways: [
          {ar: 'احذف كل تنبيه لا يتطلب إجراءً بشرياً فورياً من غرفة الإيقاظ (PagerDuty/Opsgenie).', en: 'Audit alerts monthly and delete any page that requires zero immediate action.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=prometheus+burn+rate+alerts+multi+window+SRE',
      },
      {
        id: 'yt-burn-en',
        channel: 'Google Cloud / Grafana Labs',
        channelLang: 'EN',
        seriesTitle: {ar: 'رياضيات Burn-Rate Alerts في Google SRE Workbook', en: 'Multi-Window Multi-Burn-Rate Alerting from the SRE Workbook'},
        analogyTitle: {ar: 'لماذا نربط نافذة 1h مع 5m باستخدام AND؟', en: 'Why Pairing 1h AND 5m Eliminates Stale Ghost Alerts'},
        analogyBody: {ar: 'بدون شرط AND 5m، بعد إصلاح العطل في 6 دقائق يظل متوسط الساعة الواحدة مرتفعاً فيستمر الإنذار يرن 54 دقيقة إضافية! نافذة 5m تضمن أن التنبيه ينطفئ فوراً بمجرد تعافي النظام.', en: 'A standalone 1h alert stays firing for 55 minutes after recovery. Adding AND rate[5m] > threshold makes the alert resolve cleanly within 5 minutes of fix.'},
        keyTakeaways: [
          {ar: 'استعمل Recording Rules مسبقة في Prometheus لحساب error_ratio بسرعة ودون إرهاق الـ TSDB.', en: 'Pre-compute error ratios with Prometheus Recording Rules so multi-window alerts evaluate quickly.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=SRE+Workbook+multi+window+burn+rate+alerts',
      },
    ],
    studyArticles: [
      {
        id: 'art-burn-1',
        title: {ar: 'المقال الأول: فهم معادلة 14.4x Fast Burn للـ SLO', en: 'Article 1: Writing a 14.4x Fast-Burn Alert Rule'},
        tone: 'rose',
        icon: 'local_fire_department',
        readingMin: 4,
        deepExplanation: {ar: 'عند هدف 99.9% (ميزانية خطأ 0.001)، معدل حرق 14.4x يعني أن نسبة الأخطاء وصلت 1.44%، وهو ما يستهلك 2% من ميزانية الشهر في ساعة واحدة فقط.', en: 'On a 99.9% SLO (0.001 budget), a 14.4x burn rate equals 1.44% errors—consuming 2% of the entire monthly budget in just 1 hour.'},
        bulletPoints: [
          {ar: 'استخدم Recording Rules لحساب النسب مسبقاً وتجنب تعقيد تعبير التنبيه.', en: 'Compute recording rules per 5m/1h window to keep alert rules readable.'},
        ],
        annotatedCommand: {
          id: 'cmd-promtool-rule',
          title: {ar: 'فحص واختبار قواعد التنبيه بأداة promtool قبل النشر', en: 'Lint & Unit-Test Alerting Rules with promtool'},
          context: {ar: 'يتحقق من صحة صياغة YAML والـ PromQL في ملفات التنبيه.', en: 'Validates Prometheus alert rules before applying to cluster.'},
          expectedInsight: {ar: 'منع أخطاء الصياغة التي تعطل نظام الإنذار بصمت.', en: 'Guarantees zero broken alert rules when deploying monitoring changes.'},
          lines: [
            {lineNumber: 1, rawLine: 'promtool check rules alerts/slo-burn-rate.yml', role: 'core', explanation: {ar: 'يفحص صياغة PromQL وأسماء التنبيهات والتعليقات التوضيحية.', en: 'Validates PromQL syntax and rule structure cleanly.'}},
            {lineNumber: 2, rawLine: 'promtool test rules alerts/slo-burn-rate-test.yml', role: 'verify', explanation: {ar: 'يشغل اختبارات وحدة زمنية للتأكد أن Fast Burn يطلق التنبيه ويتوقف بدقة.', en: 'Runs synthetic time-series unit tests proving alerts fire and resolve accurately.'}},
          ],
        },
      },
      {
        id: 'art-burn-2',
        title: {ar: 'المقال الثاني: مراجعة التنبيهات النشطة والصامتة (Silences)', en: 'Article 2: Auditing Alertmanager Routing & Active Alerts'},
        tone: 'blue',
        icon: 'notifications',
        readingMin: 3,
        deepExplanation: {ar: 'أداة amtool تتيح إدارة التنبيهات النشطة وإنشاء Silences موثقة بموعد انتهاء أثناء الصيانة المجدولة بدلاً من إيقاف المراقبة كلها.', en: 'amtool lets on-call engineers inspect live alerts and place time-bounded Silences during planned maintenance.'},
        bulletPoints: [
          {ar: 'حدد سبب الصمت (comment) ومؤلفه عند إنشاء أي Silence.', en: 'Always attach a reason and ticket reference to Alertmanager silences.'},
        ],
        annotatedCommand: {
          id: 'cmd-amtool',
          title: {ar: 'استعراض التنبيهات النشطة والتكتمات في Alertmanager', en: 'Inspect Live Alerts & Silences via amtool'},
          context: {ar: 'يعرض التنبيهات المشتعلة حالياً والمسارات المستلمة لها.', en: 'Queries Alertmanager for firing alerts and active silences.'},
          expectedInsight: {ar: 'تحكم سريع ومنظم في التنبيهات من الطرفية.', en: 'Clean terminal control over on-call alert routing.'},
          lines: [
            {lineNumber: 1, rawLine: 'amtool alert --alertmanager.url=http://alertmanager:9093', role: 'core', explanation: {ar: 'يعرض كل التنبيهات المفعلة مع درجة خطورتها والـ labels.', en: 'Lists all active firing alerts and severity labels.'}},
          ],
        },
      },
      {
        id: 'art-burn-3',
        title: {ar: 'المقال الثالث: تقليص التنبيهات المزعجة بتجميع التنبيهات المترابطة', en: 'Article 3: Alert Grouping & Inhibition to Prevent Storm Pages'},
        tone: 'emerald',
        icon: 'merge_type',
        readingMin: 3,
        deepExplanation: {ar: 'عندما تسقط عقدة أو قاعدة بيانات، تفشل 15 خدمة معاً! إعداد group_by و inhibit_rules يجمعها في إشعار واحد أو يسكت الأعراض الفرعية عند وجود سبب جذري أعلى.', en: 'Configuring Alertmanager group_by and inhibit_rules collapses cascading alert storms into one clean actionable incident.'},
        bulletPoints: [
          {ar: 'اكتم تنبيهات Warning تلقائياً عندما يكون هناك Critical مشتعل لنفس الخدمة.', en: 'Inhibit Warning alerts whenever a Critical alert fires for the same service.'},
        ],
        annotatedCommand: {
          id: 'cmd-am-check',
          title: {ar: 'فحص ملف توجيه وتجميع التنبيهات Alertmanager', en: 'Validate Alertmanager Routing & Inhibition Config'},
          context: {ar: 'يتحقق من صحة قواعد التجميع والتكتم والـ Webhooks.', en: 'Verifies alertmanager.yml grouping and inhibition trees.'},
          expectedInsight: {ar: 'منع إرسال 50 رسالة عند تعطل منطقة سحابية واحدة.', en: 'Prevents alert storms from overwhelming Slack and PagerDuty.'},
          lines: [
            {lineNumber: 1, rawLine: 'amtool check-config /etc/alertmanager/alertmanager.yml', role: 'verify', explanation: {ar: 'يفحص مسارات التوجيه والـ inhibit_rules قبل إعادة تحميل الخدمة.', en: 'Validates Alertmanager route trees, receivers, and inhibit rules.'}},
          ],
        },
      },
    ],
  },
  'obs-loadtest-dbpool': {
    mindMap: {
      rootTitle: {ar: 'اختبار التحمل بـ k6 وضبط PgBouncer Connection Pools', en: 'Load Testing with k6 & DB Connection Pool Optimization'},
      rootSubtitle: {ar: 'لماذا ينهار Postgres عند 1,000 اتصال متزامن وكيف يحله PgBouncer؟', en: 'Why thousands of Pod connections starve Postgres and how PgBouncer fixes it'},
      branches: [
        {
          id: 'db-conn-tax',
          title: {ar: 'مشكلة كل Pod يفتح 20 اتصالاً مباشراً بـ Postgres', en: 'The Pod Scaling vs max_connections Crash'},
          tone: 'rose',
          icon: 'storage',
          summary: {ar: 'في Postgres كل اتصال يحجز عملية OS (~10MB RAM)! عند توسع Kubernetes إلى 40 Pod، تفتح 800 جلسة فيسقط Postgres.', en: 'Each PostgreSQL connection spawns a backend OS process. Scaling Pods to 40 replicas easily exhausts max_connections.'},
          children: [
            {
              id: 'pgbouncer-tx',
              label: {ar: 'تفعيل PgBouncer بوضع Transaction Pooling', en: 'PgBouncer Transaction-Level Pooling'},
              detail: {ar: 'يسمح لـ 2,000 اتصال تطبيق بالمرور بسلاسة فوق 40 اتصالاً حقيقياً فقط نحو قاعدة البيانات!', en: 'Multiplexes 2,000 incoming Pod connections safely over 40 persistent PostgreSQL server connections.'},
              commandSnippet: 'SHOW POOLS; SHOW STATS;',
            },
          ],
        },
        {
          id: 'k6-slo-tests',
          title: {ar: 'اختبارات التحمل الآلية في CI بأداة Grafana k6', en: 'Automated Performance Thresholds with Grafana k6'},
          tone: 'emerald',
          icon: 'speed',
          summary: {ar: 'اختبار التحمل بـ Ramping VUs يكشف عنق الزجاجة قبل وصول المستخدمين في يوم التخفيضات (Black Friday).', en: 'Scripted k6 load ramps validate P95 latency and connection pools before Black Friday traffic arrives.'},
          children: [
            {
              id: 'k6-thresholds',
              label: {ar: 'إفشال الاختبار آلياً عبر thresholds: http_req_duration', en: 'Enforcing Pass/Fail Latency Thresholds in k6'},
              detail: {ar: 'اضبط p(95)<250ms و http_req_failed<0.01 في السكريبت ليعود k6 برمز خطأ عند أي تدهور.', en: 'Encode P95 < 250ms and error rate < 1% thresholds directly inside k6 tests.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-k6-ar',
        channel: 'DevOps By Arabic / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'اختبارات الأداء بـ k6 وحل مشكلة Postgres Too Many Connections بـ PgBouncer', en: 'k6 Load Testing & PgBouncer Connection Pooling in Arabic'},
        analogyTitle: {ar: 'تشبيه 200 موظف يتقاسمون 15 نافذة بنك سريعة عبر منظم الطابور', en: '2,000 Customers Sharing 30 Fast Bank Tellers (Transaction Pooling)'},
        analogyBody: {ar: 'لو فتحنا مكتباً مستقلاً لكل زبون يدخل المول لامتلأ البنك بالموظفين الجالسين بلا عمل! التطبيق يفتح اتصالاً ويركنه خاملاً 95% من الوقت؛ PgBouncer يعطي التطبيق مقعداً فورياً لحظة الاستعلام (Transaction) فقط ثم يعيره لطلب آخر في نفس اللحظة.', en: 'Apps hold idle DB connections 95% of the time. PgBouncer lends a real DB socket strictly for the 4ms transaction duration, then hands it cleanly to the next query.'},
        keyTakeaways: [
          {ar: 'في Transaction Pooling، تذكر تعطيل Prepared Statements القديمة أو ضبطها لدعم PgBouncer الحديث.', en: 'Configure ORM prepared statement settings cleanly for Transaction Pooling mode.'},
          {ar: 'شغّل اختبارات k6 على بيئة Staging مطابقة لحجم القواعد قبل التوسعات الكبرى.', en: 'Run k6 ramp-up tests against realistic data volumes ahead of peak launches.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=pgbouncer+transaction+pooling+k6+load+testing',
      },
      {
        id: 'yt-k6-en',
        channel: 'Grafana Labs / Hussein Nasser',
        channelLang: 'EN',
        seriesTitle: {ar: 'هندسة Connection Pools في Postgres وتجربة k6 Load Testing', en: 'PostgreSQL Connection Pooling Internals & k6 Stress Testing'},
        analogyTitle: {ar: 'لماذا تقلص القوة عند 1000 اتصال بدلاً من أن تزيد؟', en: 'Why Too Many Active DB Connections Slow Throughput Down'},
        analogyBody: {ar: 'زيادة الاتصالات النشطة عن عدد أنوية الـ CPU بمراحل تدخل النواة في حرب Context Switching وتنافس الأقفال؛ تقليص الاتصالات الفعلية إلى 2x–4x عدد الأنوية عبر PgBouncer يرفع الـ Throughput ويخفض استخدام RAM!', en: 'Excessive active DB processes cause lock contention and context-switch thrashing; capping real DB pools via PgBouncer actually increases RPS while saving RAM.'},
        keyTakeaways: [
          {ar: 'ادمج مقاييس k6 مع لوحات Prometheus/Grafana لرؤية نقطة الانكسار (Knee Point) بوضوح.', en: 'Stream k6 metrics to Grafana to locate your exact throughput knee point.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Hussein+Nasser+PostgreSQL+Connection+Pooling+PgBouncer',
      },
    ],
    studyArticles: [
      {
        id: 'art-k6-1',
        title: {ar: 'المقال الأول: تشغيل اختبار التحمل وضبط عتبات الأداء في k6', en: 'Article 1: Running k6 Ramp Tests with Automated SLO Thresholds'},
        tone: 'emerald',
        icon: 'speed',
        readingMin: 4,
        deepExplanation: {ar: 'بدلاً من إرسال ضغط أعمى، ينشئ k6 سيناريوهات متصاعدة (10 -> 200 -> 500 مستخدم متزامن) ويصدر كود خروج غير صفري فوراً إذا تجاوز P95 الهدف المحدد.', en: 'k6 ramps virtual users systematically while evaluating pass/fail thresholds (P95 latency & error rate) automatically for CI integration.'},
        bulletPoints: [
          {ar: 'افحص دائماً نسبة الأخطاء والـ P95 وعدد الطلبات بالثانية (http_reqs) معاً.', en: 'Evaluate throughput (RPS), error rate, and P95 together—never RPS alone.'},
        ],
        annotatedCommand: {
          id: 'cmd-k6-run',
          title: {ar: 'تنفيذ اختبار ضغط k6 وتصدير ملخص المقاييس', en: 'Run k6 Load Test & Export JSON Summary'},
          context: {ar: 'يشغل 100 مستخدم افتراضي لمدة 60 ثانية نحو نقطة /checkout.', en: 'Ramps 100 virtual users against checkout endpoint.'},
          expectedInsight: {ar: 'كشف نقطة تباطؤ الاستعلامات أو اختناق الاتصالات قبل الإنتاج.', en: 'Reveals DB pool exhaustion or P95 degradation before prod traffic.'},
          lines: [
            {lineNumber: 1, rawLine: 'k6 run --vus 100 --duration 60s --summary-export=k6-summary.json tests/checkout-load.js', role: 'core', explanation: {ar: 'يشغل 100 مستخدم متزامن لدقيقة كاملة ويحفظ ملخص P95 و RPS.', en: 'Runs 100 VUs for 60s and exports structured P95/RPS summary JSON.'}},
          ],
        },
      },
      {
        id: 'art-k6-2',
        title: {ar: 'المقال الثاني: مراقبة طوابير PgBouncer وحالات الانتظار (cl_waiting)', en: 'Article 2: Monitoring PgBouncer Pools & Queue Saturation'},
        tone: 'blue',
        icon: 'storage',
        readingMin: 4,
        deepExplanation: {ar: 'مراقبة عمودي cl_waiting و maxwait داخل وحدة تحكم PgBouncer الإدارية تكشف لحظياً متى يحتاج النظام لرفع default_pool_size أو تقليص زمن الاستعلامات.', en: 'Checking cl_waiting and maxwait in PgBouncer admin shows instantly whether transactions are queuing for real PostgreSQL sockets.'},
        bulletPoints: [
          {ar: 'إذا ارتفع maxwait فوق بضع عشرات من الملي ثانية، فاقرأ استعلامات القاعدة البطيئة.', en: 'Rising maxwait signals either slow DB queries holding sockets or undersized pool_size.'},
        ],
        annotatedCommand: {
          id: 'cmd-pgbouncer-pools',
          title: {ar: 'استعراض حالة مجمعات الاتصال داخل PgBouncer', en: 'Query Live PgBouncer Pool Saturation'},
          context: {ar: 'يتصل بقاعدة pgbouncer الإدارية لعرض الاتصالات النشطة والمنتظرة.', en: 'Queries pgbouncer virtual admin database for live pool queues.'},
          expectedInsight: {ar: 'ضبط حجم التجمعات بدقة ومنع أخطاء Sorry, too many clients.', en: 'Balances connection limits to prevent "too many clients" crashes.'},
          lines: [
            {lineNumber: 1, rawLine: 'psql -p 6432 -U pgbouncer_admin pgbouncer -c "SHOW POOLS;"', role: 'verify', explanation: {ar: 'يطبع cl_active و cl_waiting و sv_active و maxwait لكل قاعدة بيانات.', en: 'Displays active/waiting clients vs active/idle Postgres server sockets.'}},
          ],
        },
      },
      {
        id: 'art-k6-3',
        title: {ar: 'المقال الثالث: حساب الاتصالات حسب الحالة داخل PostgreSQL', en: 'Article 3: Auditing Idle vs Active Connections in Postgres'},
        tone: 'amber',
        icon: 'troubleshoot',
        readingMin: 3,
        deepExplanation: {ar: 'أغلب انهيارات قواعد البيانات تكشف وجود 90% من الاتصالات في حالة "idle in transaction"! استعلام تجميعي على pg_stat_activity يكشف ذلك في ثانية.', en: 'Grouping pg_stat_activity by state exposes leaked "idle in transaction" connections holding row locks and wasting max_connections.'},
        bulletPoints: [
          {ar: 'اضبط idle_in_transaction_session_timeout لحماية القاعدة من أكواد الـ ORM العالقة.', en: 'Set idle_in_transaction_session_timeout to reap orphaned transactions.'},
        ],
        annotatedCommand: {
          id: 'cmd-pg-conns',
          title: {ar: 'فرز اتصالات PostgreSQL حسب الحالة لاكتشاف التسرب', en: 'Group Postgres Connections by State via pg_stat_activity'},
          context: {ar: 'يحصي الاتصالات النشطة والخاملة والمعلقة في المعاملات.', en: 'Counts active, idle, and idle-in-transaction sockets.'},
          expectedInsight: {ar: 'تحديد هل التطبيق يسرب معاملات مفتوحة أم يحتاج PgBouncer.', en: 'Identifies leaked transactions vs raw connection pooling need.'},
          lines: [
            {lineNumber: 1, rawLine: 'psql "$DB_URL" -c "SELECT state, count(*) FROM pg_stat_activity GROUP BY state;"', role: 'verify', explanation: {ar: 'يعرض عدد الاتصالات مجمعة حسب حالتها الحالية.', en: 'Aggregates live database connection counts per session state.'}},
          ],
        },
      },
    ],
  },
  'devsecops-secrets-netpol': {
    mindMap: {
      rootTitle: {ar: 'DevSecOps: إدارة الأسرار وعزل الشبكة (NetworkPolicy & RBAC)', en: 'Secrets Management, RBAC & Kubernetes NetworkPolicies'},
      rootSubtitle: {ar: 'لماذا يعتبر Kubernetes Secret العادي مشفراً فقط بـ Base64؟ وكيف نطبق Zero Trust؟', en: 'Why base64 is NOT encryption and how Zero-Trust NetworkPolicy stops lateral movement'},
      branches: [
        {
          id: 'secrets-eso',
          title: {ar: 'الأسرار الخارجية: External Secrets Operator & Vault/KMS', en: 'External Secrets Operator vs Base64 Manifests'},
          tone: 'rose',
          icon: 'vpn_key',
          summary: {ar: 'Kubernetes Secret يُرمز بـ Base64 فقط ويسهل فكه؛ لذا نستخدم External Secrets لسحب الأسرار من AWS Secrets Manager أو Vault دون وضعها في Git.', en: 'Base64 is encoding, not encryption—never commit raw Secrets to Git; sync via External Secrets Operator or SealedSecrets.'},
          children: [
            {
              id: 'etcd-encryption',
              label: {ar: 'تفعيل Envelope Encryption على etcd + KMS', en: 'Enabling KMS Encryption at Rest on etcd'},
              detail: {ar: 'يحمي قيم Secrets المخزنة داخل etcd من أي قراءة للنسخ الاحتياطية الخاصة بالكلاستر.', en: 'Encrypts Kubernetes Secrets inside etcd using KMS keys rather than plaintext base64.'},
            },
          ],
        },
        {
          id: 'zero-trust-netpol',
          title: {ar: 'مبدأ المنع الافتراضي (Default-Deny NetworkPolicy) و RBAC', en: 'Default-Deny NetworkPolicy & Least-Privilege RBAC'},
          tone: 'blue',
          icon: 'security',
          summary: {ar: 'افتراضياً في Kubernetes، كل Pod يكلم كل Pod! قاعدة Default-Deny تمنع التسلل الجانبي ثم تفتح مساراً صريحاً فقط بين البوابة والخدمة.', en: 'By default all cluster Pods can talk freely; Default-Deny locks down namespaces and allow-lists only verified edges.'},
          children: [
            {
              id: 'dns-egress-rule',
              label: {ar: 'لا تنس فتح المنفذ 53 UDP/TCP لـ CoreDNS عند حظر Egress!', en: 'Always Allow Port 53 CoreDNS in Egress Policies!'},
              detail: {ar: 'تطبيق Default-Deny Egress بدون فتح UDP/TCP 53 لـ kube-system يقطع حل أسماء كل الخدمات فوراً!', en: 'A Default-Deny Egress rule without an explicit port 53 CoreDNS allow breaks all service discovery immediately.'},
              pitfallNote: {ar: 'مراقبة العدادات أو CoreDNS أولاً عند انقطاع الشبكة بعد إضافة NetworkPolicy جديدة.', en: 'Always test DNS resolution immediately after applying an Egress NetworkPolicy.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-sec1-ar',
        channel: 'Abd AbuGhazaleh / Mohamed Radwan',
        channelLang: 'AR',
        seriesTitle: {ar: 'تأمين Kubernetes: الفرق بين RBAC و NetworkPolicy و إدارة الأسرار', en: 'Kubernetes Security: RBAC, NetworkPolicy & Secrets in Arabic'},
        analogyTitle: {ar: 'تشبيه الأبواب المقفلة بين غرف الفندق (Zero Trust)', en: 'Locked Hotel Floors vs One Wide-Open Hallway'},
        analogyBody: {ar: 'بدون NetworkPolicy، لو اخترق مهاجم واجهة المدونة (Blog Pod) يستطيع الاتصال مباشرة بقاعدة بيانات المدفوعات في الـ Namespace المجاور! NetworkPolicy Default-Deny تقفل كل الأبواب ولا تفتح إلا باباً واحداً صريحاً بين API المدفوعات وقاعدة المدفوعات.', en: 'Without NetworkPolicies, a compromised frontend Pod can probe your billing DB across namespaces. Default-Deny locks every door except explicitly allow-listed pairs.'},
        keyTakeaways: [
          {ar: 'احتاجت خدمة لـ CoreDNS؟ افتح المنفذ 53 صراحة داخل أي Egress NetworkPolicy.', en: 'Explicitly allow egress TCP/UDP 53 to CoreDNS whenever restricting egress.'},
          {ar: 'تأكد أن CNI الكلاستر (مثل Cilium أو Calico) يدعم NetworkPolicy فعلاً!', en: 'Verify your cluster CNI (Calico/Cilium/AWS VPC CNI policy) actually enforces NetworkPolicies!'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=kubernetes+network+policy+rbac+external+secrets+arabic',
      },
      {
        id: 'yt-sec1-en',
        channel: 'Abhishek Veeramalla / KodeKloud',
        channelLang: 'EN',
        seriesTitle: {ar: 'DevSecOps Zero to Hero — إدارة الأسرار وعزل الشبكات في Kubernetes', en: 'DevSecOps Zero to Hero — External Secrets & Zero-Trust NetworkPolicies'},
        analogyTitle: {ar: 'فحص الصلاحيات المسبقة بـ kubectl auth can-i', en: 'Audit RBAC Before Attackers Do with kubectl auth can-i'},
        analogyBody: {ar: 'يمكنك سؤال Kubernetes مباشرة قبل أن تغلق الجلسة: هل يستطيع الـ Pod الفلاني قراءة كل الأسرار في الإنتاج؟ أمر auth can-i يعطيك الإجابة فوراً.', en: 'Use kubectl auth can-i --as=system:serviceaccount:... to verify exact RBAC boundaries for every workload.'},
        keyTakeaways: [
          {ar: 'عطّل automountServiceAccountToken: false في أي Pod لا يخاطب Kubernetes API.', en: 'Set automountServiceAccountToken: false on application Pods that never talk to k8s API.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+DevSecOps+Kubernetes+Security+RBAC',
      },
    ],
    studyArticles: [
      {
        id: 'art-sec1-1',
        title: {ar: 'المقال الأول: اختبار حدود RBAC بأمر kubectl auth can-i', en: 'Article 1: Auditing Least-Privilege RBAC with auth can-i'},
        tone: 'blue',
        icon: 'admin_panel_settings',
        readingMin: 4,
        deepExplanation: {ar: 'منح ServiceAccount دور cluster-admin أو صلاحية get secrets على مستوى الكلاستر خطأ قاتل. فحص الصلاحيات بمحاكاة الهوية يثبت تطبيق مبدأ أقل صلاحية.', en: 'Impersonating a Pod’s ServiceAccount via kubectl auth can-i proves cleanly whether an app can read unintended Secrets or Pods.'},
        bulletPoints: [
          {ar: 'استبدل ClusterRoleBinding بـ RoleBinding داخل الـ Namespace المطلوب فقط.', en: 'Prefer namespace-scoped RoleBindings over cluster-wide ClusterRoleBindings.'},
        ],
        annotatedCommand: {
          id: 'cmd-rbac-cani',
          title: {ar: 'محاكاة وفحص صلاحيات ServiceAccount في الإنتاج', en: 'Audit ServiceAccount Permissions via Impersonation'},
          context: {ar: 'يسأل API Server هل يملك حساب التطبيق حق قراءة الأسرار أو حذف Pods.', en: 'Checks whether app ServiceAccount can list secrets or delete pods.'},
          expectedInsight: {ar: 'النتيجة المطلوبة "no" على كل صلاحية إدارية غير لازمة.', en: 'Expect "no" for every unneeded privilege.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl auth can-i list secrets -n prod --as=system:serviceaccount:prod:web-frontend', role: 'core', explanation: {ar: 'يتحقق إن كان بإمكان الواجهة الأمامية قراءة أسرار الإنتاج (يجب أن يكون no).', en: 'Tests whether frontend ServiceAccount can read prod Secrets (must return no).'}},
            {lineNumber: 2, rawLine: 'kubectl auth can-i --list -n prod --as=system:serviceaccount:prod:web-frontend', role: 'verify', explanation: {ar: 'يعرض الجدول الكامل لكل الأذونات الفعلية الممنوحة للحساب.', en: 'Prints complete RBAC permission matrix granted to that ServiceAccount.'}},
          ],
        },
      },
      {
        id: 'art-sec1-2',
        title: {ar: 'المقال الثاني: التحقق من عزل الشبكة (NetworkPolicy) ومنفذ CoreDNS', en: 'Article 2: Verifying Zero-Trust NetworkPolicy Isolation'},
        tone: 'emerald',
        icon: 'shield',
        readingMin: 4,
        deepExplanation: {ar: 'تطبيق Default-Deny ثم فتح مسار Ingress صريح لقاعدة البيانات من الـ API فقط يحمي بيانات الشركة حتى لو اخترقت حاوية أخرى.', en: 'Applying default-deny ingress/egress and explicitly allow-listing backend->DB ports + port 53 DNS creates verifiable zero-trust isolation.'},
        bulletPoints: [
          {ar: 'اختبر من Pod غير مصرح له للتأكد أن الاتصال يُحظر فعلاً (Timeout).', en: 'Test from an unauthorized Pod to prove isolation is enforced by your CNI.'},
        ],
        annotatedCommand: {
          id: 'cmd-netpol-audit',
          title: {ar: 'استعراض سياسات الشبكة النشطة واختبار المنع', en: 'Inspect Active NetworkPolicies & Pod Labels'},
          context: {ar: 'يسرد كل قواعد NetworkPolicy في Namespace الإنتاج.', en: 'Lists NetworkPolicies and inspects selector rules.'},
          expectedInsight: {ar: 'التأكد من تغطية كل الـ Pods بسياسات عزل وفتح DNS.', en: 'Confirms default-deny coverage and explicit allowed peers.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get networkpolicy -n prod && kubectl describe networkpolicy allow-api-to-db -n prod', role: 'core', explanation: {ar: 'يعرض قواعد الدخول والخروج والأوزان المستهدفة للسياسة.', en: 'Displays podSelector and allowed ingress/egress peer rules.'}},
          ],
        },
      },
      {
        id: 'art-sec1-3',
        title: {ar: 'المقال الثالث: التحقق من مزامنة External Secrets بدون تسريب في Git', en: 'Article 3: Verifying External Secrets Operator Sync'},
        tone: 'violet',
        icon: 'sync_lock',
        readingMin: 3,
        deepExplanation: {ar: 'مورد ExternalSecret يقرأ من AWS Secrets Manager أو Vault ويزامن السر دورياً مع Kubernetes دون حفظ حرف سري واحد داخل مستودع Git.', en: 'External Secrets Operator syncs credentials from Vault/AWS Secrets Manager directly into cluster memory without storing secrets in Git.'},
        bulletPoints: [
          {ar: 'راقب حالة SecretSynced للتأكد من صلاحية دور IAM الخاص بالـ ESO.', en: 'Verify SecretSynced True status to catch IAM/Vault auth expiry early.'},
        ],
        annotatedCommand: {
          id: 'cmd-eso-check',
          title: {ar: 'فحص حالة مزامنة الأسرار الخارجية ESO', en: 'Check ExternalSecret Sync Status'},
          context: {ar: 'يتحقق من نجاح جلب الأسرار من الخزنة السحابية.', en: 'Queries ExternalSecret readiness and sync timestamps.'},
          expectedInsight: {ar: 'ضمان تحديث الأسرار في وقتها بدون أي ملف سري في Git.', en: 'Confirms automated Vault/KMS secret synchronization.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get externalsecrets -A', role: 'verify', explanation: {ar: 'يعرض حالة المزامنة لكل سر خارجي وزمن آخر تحديث.', en: 'Lists ExternalSecrets across cluster with sync status and refresh interval.'}},
          ],
        },
      },
    ],
  },
  'devsecops-shiftleft-speed': {
    mindMap: {
      rootTitle: {ar: 'تسريع DevSecOps: فحص الأسرار التفاضلي و SBOM (Shift-Left)', en: 'Fast Shift-Left Security: Gitleaks, Trivy & Pre-Commit'},
      rootSubtitle: {ar: 'تأمين الكود في 15 ثانية قبل رفعه بدون إبطاء المطورين', en: 'Securing code at pre-commit and PR stage in ~15 seconds without developer friction'},
      branches: [
        {
          id: 'gitleaks-precommit',
          title: {ar: 'منع تسريب المفاتيح عند المصدر بـ Pre-Commit & Gitleaks', en: 'Catching Leaked Secrets Before Git Push'},
          tone: 'rose',
          icon: 'key_off',
          summary: {ar: 'بمجرد دفع مفتاح AWS إلى Git العام، تلتقطه الروبوتات في ثوانٍ! فحص Gitleaks محلياً وعند الـ PR يمنع الكارثة قبل حدوثها.', en: 'Bots scrape leaked API keys within seconds of a public push; Gitleaks pre-commit hooks stop leaks on the developer laptop.'},
          children: [
            {
              id: 'diff-scan-speed',
              label: {ar: 'الفحص التفاضلي للـ PR (Diff Only) في ثانيتين', en: 'Differential PR Scanning vs Full History'},
              detail: {ar: 'بدلاً من مسح 50,000 commit مع كل PR، يفحص Gitleaks الالتزامات الجديدة في الـ PR فقط خلال ثانيتين!', en: 'Using --log-opts="origin/main..HEAD" scans strictly new PR commits in ~2 seconds.'},
              commandSnippet: 'gitleaks detect --source . --log-opts="origin/main..HEAD" --redact',
            },
          ],
        },
        {
          id: 'trivy-fast-cache',
          title: {ar: 'فحص الثغرات والـ IaC السريع بـ Trivy (Images + Terraform)', en: 'Unified Image, FS & IaC Scanning via Trivy'},
          tone: 'emerald',
          icon: 'security_update_good',
          summary: {ar: 'أداة واحدة تفحص ثغرات OS/npm، أخطاء Dockerfile، وثغرات Terraform بسرعة مع كاش قاعدة CVE.', en: 'One fast binary scans container CVEs, lockfiles, Dockerfiles, and Terraform misconfigurations using cached vulnerability DBs.'},
          children: [
            {
              id: 'trivy-ignore-unfixed',
              label: {ar: 'تركيز الخط على CRITICAL/HIGH القابلة للإصلاح (--ignore-unfixed)', en: 'Actionable Noise Reduction (--ignore-unfixed)'},
              detail: {ar: 'رفض البناء على ثغرات ليس لها حل أصلاً يصيب الفريق بالشلل؛ ركّز الحجب على --severity CRITICAL,HIGH --ignore-unfixed.', en: 'Blocking CI on unfixable low-severity CVEs breeds fatigue; gate strictly on fixable CRITICAL/HIGH.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-sl-ar',
        channel: 'DevOps By Arabic / Ahmed Elfakharany',
        channelLang: 'AR',
        seriesTitle: {ar: 'أتمتة DevSecOps في الـ CI: استخدام Trivy و Gitleaks و Semgrep بسرعة', en: 'Shift-Left DevSecOps with Trivy & Gitleaks in Arabic'},
        analogyTitle: {ar: 'تشبيه الفحص الأمني في بوابة الدخول قبل شحن البضاعة للسوق', en: 'Security Check at the Factory Door vs Recalling Shipped Cars'},
        analogyBody: {ar: 'اكتشاف ثغرة أو مفتاح مسرب على لابتوب المطور (Pre-Commit) يكلف 30 ثانية لتعديله! أما اكتشافه بعد الدمج في main والرفع لإنتاج Kubernetes يكلف تغيير كل كلمات المرور وتنظيف تاريخ Git كاملاً (BFG/git-filter-repo).', en: 'Catching a leaked key pre-commit takes 30 seconds to fix; catching it after merging to main requires revoking production credentials and rewriting Git history.'},
        keyTakeaways: [
          {ar: 'فعّل GitHub Secret Scanning Push Protection لحظر أي مفتاح معروف لحظة git push.', en: 'Enable Push Protection + local Gitleaks hooks so secrets never enter remote git history.'},
          {ar: 'مرر --redact في Gitleaks حتى لا يطبع السر نفسه داخل سجلات الـ CI العامة!', en: 'Always pass --redact to Gitleaks so detected secrets never echo into CI job logs.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=DevSecOps+Trivy+Gitleaks+Shift+Left+CI+CD',
      },
      {
        id: 'yt-sl-en',
        channel: 'Abhishek Veeramalla / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'DevSecOps Zero to Hero — تسريع فحوصات الأمان في Pipelines', en: 'DevSecOps Zero to Hero — Fast Trivy, SAST & SBOM Gates'},
        analogyTitle: {ar: 'تخزين قاعدة بيانات Trivy Vulnerability DB في الكاش', en: 'Caching the Trivy CVE Database Across CI Runs'},
        analogyBody: {ar: 'تحميل قاعدة ثغرات Trivy (50MB) في كل تشغيل يهدر وقتاً؛ حفظها في كاش الـ CI أو في OCI Registry يجعل المسح ينتهي في 4 ثوانٍ وبموثوقية تامة!', en: 'Caching Trivy’s vulnerability DB across workflow runs cuts scan latency down to ~4 seconds.'},
        keyTakeaways: [
          {ar: 'استخدم trivy config لفحص Terraform و Kubernetes YAML قبل أي Apply.', en: 'Run trivy config on Terraform and K8s manifests to block misconfigurations early.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Abhishek+Veeramalla+DevSecOps+Trivy+SonarQube',
      },
    ],
    studyArticles: [
      {
        id: 'art-sl-1',
        title: {ar: 'المقال الأول: فحص الأسرار التفاضلي السريع بـ Gitleaks مع التعتيم', en: 'Article 1: Fast Differential Secret Scanning with Gitleaks'},
        tone: 'rose',
        icon: 'key_off',
        readingMin: 4,
        deepExplanation: {ar: 'فحص نطاق التغييرات في الـ Pull Request فقط مع خيار --redact يمنحك سرعة فائقة وحماية مزدوجة تمنع تسرب المفتاح حتى داخل سجل الـ CI نفسه.', en: 'Scoping Gitleaks to PR commit deltas with --redact scans in seconds and masks findings from CI console logs.'},
        bulletPoints: [
          {ar: 'إذا تسرب سر سابقاً، لا تكتفِ بحذفه في Commit جديد—غيّر المفتاح (Rotate) فوراً لأن التاريخ القديم يحتفظ به!', en: 'Deleting a secret in a new commit never revokes it—rotate the credential immediately!'},
        ],
        annotatedCommand: {
          id: 'cmd-gitleaks',
          title: {ar: 'فحص التزامات PR للبحث عن أسرار مسربة بأمان', en: 'Scan PR Commit Range for Secrets with Redaction'},
          context: {ar: 'يفحص الالتزامات الجديدة فقط دون المساس بسجل السنين الماضية.', en: 'Scans strictly commits introduced since origin/main.'},
          expectedInsight: {ar: 'نتيجة خلال ثانيتين مع حماية تامة لسجلات التشغيل.', en: '2-second PR scan with zero credential leakage in stdout.'},
          lines: [
            {lineNumber: 1, rawLine: 'gitleaks detect --source . --log-opts="origin/main..HEAD" --redact --exit-code 1', role: 'core', explanation: {ar: 'يفحص الفارق عن main ويخفي القيمة السرية بالنجوم ويوقف الـ CI عند وجود تسريب.', en: 'Scans delta commits, redacts matched values, and fails CI with exit 1.'}},
          ],
        },
      },
      {
        id: 'art-sl-2',
        title: {ar: 'المقال الثاني: فحص الصور وملفات IaC في خطوة واحدة بـ Trivy', en: 'Article 2: Fast Fixable-Only Image & IaC Scanning with Trivy'},
        tone: 'emerald',
        icon: 'verified_user',
        readingMin: 4,
        deepExplanation: {ar: 'تصفية النتائج بـ --ignore-unfixed و --severity HIGH,CRITICAL تحافظ على جدية بوابات الأمان بحيث كل إيقاف للـ Pipeline يقابله حل حقيقي متاح.', en: 'Filtering Trivy scans to fixable HIGH/CRITICAL vulnerabilities ensures every blocked build has an actionable patch upgrade.'},
        bulletPoints: [
          {ar: 'مرر --format sarif لإظهار التنبيهات مباشرة على سطور الكود في تبويب Security.', en: 'Export SARIF reports to annotate pull requests inline with vulnerable lines.'},
        ],
        annotatedCommand: {
          id: 'cmd-trivy-scan',
          title: {ar: 'فحص ثغرات صورة الإنتاج وتكوين Terraform/K8s', en: 'Scan Container Image & IaC Configs via Trivy'},
          context: {ar: 'يفحص الصورة والملفات التحتية مع تجاهل غير القابل للإصلاح.', en: 'Scans built container image and IaC directory for critical fixes.'},
          expectedInsight: {ar: 'بوابة أمان سريعة وعملية بدون ضوضاء وهمية.', en: 'Fast, high-signal security gate without unactionable noise.'},
          lines: [
            {lineNumber: 1, rawLine: 'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 acme/api:v2.4.0', role: 'core', explanation: {ar: 'يفشل البناء فقط عند وجود ثغرة عالية/حرجة يتوفر لها تحديث إصلاح.', en: 'Fails build exclusively on actionable HIGH/CRITICAL CVEs.'}},
            {lineNumber: 2, rawLine: 'trivy config --severity HIGH,CRITICAL ./infra/terraform', role: 'verify', explanation: {ar: 'يكتشف إعدادات الأمان الخاطئة في كود البنية التحتية قبل التنفيذ.', en: 'Audits Terraform/K8s configs for misconfigurations pre-apply.'}},
          ],
        },
      },
      {
        id: 'art-sl-3',
        title: {ar: 'المقال الثالث: تفعيل خطاف الفحص المحلي Pre-Commit', en: 'Article 3: Blocking Mistakes Before Commit with Pre-Commit'},
        tone: 'blue',
        icon: 'lock',
        readingMin: 3,
        deepExplanation: {ar: 'تثبيت أداة pre-commit في المشروع يشغّل Gitleaks و terraform fmt وفحص YAML على جهاز المطور تلقائياً في أقل من ثانية قبل تسجيل Commit واحد.', en: 'Pre-commit hooks run lightweight formatting and secret checks locally in under a second before bad code ever leaves a laptop.'},
        bulletPoints: [
          {ar: 'يوفر وقت انتظار الـ CI لفحص أخطاء بسيطة يمكن كشفها فور الحفظ.', en: 'Saves CI queue wait times on trivial formatting and secret errors.'},
        ],
        annotatedCommand: {
          id: 'cmd-precommit',
          title: {ar: 'تثبيت وتشغيل فحوصات pre-commit عبر المشروع', en: 'Install & Validate Repository Pre-Commit Hooks'},
          context: {ar: 'يفعّل الخطافات المحلية ويتحقق من كل الملفات.', en: 'Installs Git hooks and runs validation suite.'},
          expectedInsight: {ar: 'منع الأخطاء الأمنية والتنسيقية عند المصدر الأول.', en: 'Eliminates trivial lint/secret errors right at git commit.'},
          lines: [
            {lineNumber: 1, rawLine: 'pre-commit install && pre-commit run --all-files', role: 'core', explanation: {ar: 'يربط الفحوصات بـ .git/hooks ثم يختبر جميع الملفات الحالية.', en: 'Installs local Git hooks and validates existing repository files.'}},
          ],
        },
      },
    ],
  },
  'devsecops-runtime-seccomp': {
    mindMap: {
      rootTitle: {ar: 'أمن وقت التشغيل: ReadOnlyRootFS, Seccomp & Falco', en: 'Runtime Security: Read-Only RootFS, Seccomp & Falco'},
      rootSubtitle: {ar: 'ماذا لو وُجدت ثغرة Zero-Day داخل التطبيق؟ كيف تمنع المهاجم من التحرك داخل الحاوية؟', en: 'Containing zero-day exploits inside containers at kernel syscall level'},
      branches: [
        {
          id: 'hardened-pod-context',
          title: {ar: 'تصلب سياق الأمان (SecurityContext) في Kubernetes', en: 'Hardened Pod SecurityContext Settings'},
          tone: 'emerald',
          icon: 'verified_user',
          summary: {ar: 'ممنوع root، ممنوع الكتابة على نظام الملفات، إسقاط كل Linux Capabilities (ALL)، ومنع الترقية PrivilegeEscalation.', en: 'Run as non-root, drop ALL Linux capabilities, mount rootfs read-only, and block privilege escalation.'},
          children: [
            {
              id: 'readonly-tmp',
              label: {ar: 'ReadOnlyRootFilesystem: true + مجلد /tmp مؤقت (emptyDir)', en: 'Read-Only RootFS + Writable emptyDir /tmp'},
              detail: {ar: 'إذا حاول مهاجم تنزيل أداة اختراق بـ curl إلى /usr/bin يرفض النظام فوراً؛ والملفات المؤقتة الشرعية تستخدم emptyDir محدود الحجم.', en: 'Attackers cannot write malware binaries to disk; apps needing scratch space mount a bounded emptyDir on /tmp.'},
              commandSnippet: 'capabilities: { drop: ["ALL"] }',
            },
          ],
        },
        {
          id: 'seccomp-falco',
          title: {ar: 'تقييد نداءات النواة (Seccomp) ومراقبة السلوك (Falco eBPF)', en: 'Seccomp Syscall Filtering & Falco eBPF Detection'},
          tone: 'violet',
          icon: 'radar',
          summary: {ar: 'Seccomp يغلق النداءات الخطرة للنواة افتراضياً (RuntimeDefault)، بينما Falco يراقب النواة بـ eBPF ويطلق إنذاراً إذا فتح أحد shell داخل Pod!', en: 'Seccomp RuntimeDefault blocks dangerous syscalls; Falco watches kernel eBPF events to catch interactive shells or /etc/shadow reads.'},
          children: [
            {
              id: 'falco-shell-alert',
              label: {ar: 'رصد تنفيذ sh/bash أو تعديل ملفات النظام لحظياً', en: 'Instant Alerting on Container Shell Spawns'},
              detail: {ar: 'بمجرد تنفيذ kubectl exec أو استغلال RCE يفتح /bin/sh، يرصد Falco نداء execve في الميكروثانية ويرسل تنبيهاً فورياً.', en: 'Any unexpected shell execve or outbound reverse-shell socket fires a real-time Falco security event.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-rt-ar',
        channel: 'DevOps By Arabic / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'تأمين الحاويات وقت التشغيل: Pod Security Standards و Seccomp و Falco', en: 'Kubernetes Runtime Security, Seccomp & Falco in Arabic'},
        analogyTitle: {ar: 'تشبيه الغرفة المصفحة بدون أدوات وبدون قلم (Read-Only + Drop ALL)', en: 'The Locked Concrete Room With Zero Tools Inside'},
        analogyBody: {ar: 'حتى لو دخل لص من النافذة (ثغرة RCE في مكتبة برمجية)، إذا كانت الأرضية والجدران صلبة غير قابلة للحفر (readOnlyRootFilesystem: true) وليس معه أي أدوات صلاحية (drop ALL capabilities) ولا يملك مفاتيح المدير (runAsNonRoot: true)، فلن يستطيع فعل شيء وستلتقطه كاميرات النواة Falco خلال ثانية!', en: 'Even if an RCE exploit lands inside your app, Read-Only RootFS + Drop ALL Capabilities + Non-Root strips away tools, while Falco eBPF cameras sound the alarm instantaneously.'},
        keyTakeaways: [
          {ar: 'فعّل Pod Security Admission بمستوى restricted على كل الـ Namespaces الإنتاجية.', en: 'Enforce Pod Security Admission "restricted" profile on production namespaces.'},
          {ar: 'لا تضع privileged: true أبداً في حاويات التطبيقات.', en: 'Strictly forbid privileged: true outside vetted node system DaemonSets.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=kubernetes+securityContext+seccomp+falco+runtime+security',
      },
      {
        id: 'yt-rt-en',
        channel: 'KodeKloud / Abhishek Veeramalla',
        channelLang: 'EN',
        seriesTitle: {ar: 'فهم Linux Capabilities و Seccomp و Falco eBPF في Kubernetes', en: 'Kubernetes Security Contexts, Capabilities, Seccomp & Falco'},
        analogyTitle: {ar: 'ميزة eBPF في Falco بدون إبطاء للتطبيق', en: 'Zero-Overhead Kernel Visibility via Falco eBPF Probes'},
        analogyBody: {ar: 'Falco لا تعدل حاوياتك ولا تحقن Sidecar ثقيلاً؛ بل تجلس كمستشعر eBPF في نواة Linux نفسها فتراقب كل محاولات التلاعب دون أي تأثير يذكر على زمن استجابة تطبيقك.', en: 'Falco runs at the kernel layer via eBPF probes—zero app sidecar overhead while catching every suspicious execve or file tamper.'},
        keyTakeaways: [
          {ar: 'تحقق من وجود seccompProfile: type: RuntimeDefault على مستوى الـ Pod.', en: 'Always set pod-level seccompProfile.type: RuntimeDefault.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Falco+Kubernetes+Runtime+Security+eBPF+Seccomp',
      },
    ],
    studyArticles: [
      {
        id: 'art-rt-1',
        title: {ar: 'المقال الأول: تدقيق إعدادات SecurityContext عبر جميع حاويات الإنتاج', en: 'Article 1: Auditing Pod SecurityContext & Capabilities Cluster-Wide'},
        tone: 'emerald',
        icon: 'security',
        readingMin: 4,
        deepExplanation: {ar: 'فحص سريع بـ kubectl يظهر أي Pod ما زال يعمل بصلاحيات root أو نظام ملفات قابل للكتابة أو يتضمن Capabilities خطرة.', en: 'One kubectl query audits every production Pod for non-root enforcement, readOnlyRootFilesystem, and seccomp profile usage.'},
        bulletPoints: [
          {ar: 'تأكد من تحديد allowPrivilegeEscalation: false و drop: ["ALL"] لكل حاوية.', en: 'Every container should declare allowPrivilegeEscalation: false and capabilities.drop: [ALL].'},
        ],
        annotatedCommand: {
          id: 'cmd-sec-ctx',
          title: {ar: 'فحص تصلب الأمان لجميع Pods في Namespace الإنتاج', en: 'Audit SecurityContext Hardening Across Production Pods'},
          context: {ar: 'يعرض القيم الأمنية الفعلية لكل حاوية نشطة.', en: 'Inspects non-root, readOnlyRootFS, and Seccomp status per Pod.'},
          expectedInsight: {ar: 'اكتشاف أي حاوية غير محصنة قبل مراجعة الأمان.', en: 'Surfaces unhardened Pods violating Zero-Trust baselines.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get pods -n prod -o json | jq \'.items[] | {pod:.metadata.name, nonRoot:.spec.securityContext.runAsNonRoot, ro:.spec.containers[0].securityContext.readOnlyRootFilesystem}\'', role: 'core', explanation: {ar: 'يستعرض كل Pod مع حالة عدم تشغيل root وقفل نظام الملفات للقراءة فقط.', en: 'Extracts non-root and read-only rootfs flags per production Pod.'}},
          ],
        },
      },
      {
        id: 'art-rt-2',
        title: {ar: 'المقال الثاني: تفعيل معيار Pod Security Admission المدمج في Kubernetes', en: 'Article 2: Enforcing Namespace Pod Security Standards (Restricted)'},
        tone: 'blue',
        icon: 'gavel',
        readingMin: 4,
        deepExplanation: {ar: 'بدءاً من Kubernetes 1.25+، يمكنك وسم الـ Namespace بتسمية pod-security.kubernetes.io/enforce=restricted ليمنع الكلاستر أصلاً تشغيل أي Pod غير محصن.', en: 'Kubernetes built-in Pod Security Admission enforces baseline/restricted standards at the namespace level without extra controllers.'},
        bulletPoints: [
          {ar: 'ابدأ بوضع warn و audit أولاً على البيئات القائمة قبل تفعيل enforce كي لا تكسر نشراً قائماً.', en: 'Roll out warn/audit labels first on legacy namespaces before switching to enforce.'},
        ],
        annotatedCommand: {
          id: 'cmd-psa-label',
          title: {ar: 'تفعيل وسم Pod Security Restricted على Namespace', en: 'Apply Restricted Pod Security Standard to Namespace'},
          context: {ar: 'يضع وضع التحذير والمنع الصارم على prod.', en: 'Applies built-in Kubernetes restricted security labels.'},
          expectedInsight: {ar: 'حماية مدمجة تمنع تشغيل حاويات privileged تلقائياً.', en: 'Blocks insecure Pod specs right at Kubernetes admission.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl label ns prod pod-security.kubernetes.io/enforce=restricted pod-security.kubernetes.io/warn=restricted --overwrite', role: 'core', explanation: {ar: 'يلزم كل الـ Pods الجديدة في prod بمعايير الأمان الصارمة.', en: 'Enforces restricted Pod security standard across prod namespace.'}},
          ],
        },
      },
      {
        id: 'art-rt-3',
        title: {ar: 'المقال الثالث: مراقبة أحداث Falco لاكتشاف الاختراقات اللحظية', en: 'Article 3: Inspecting Live Falco Runtime Security Alerts'},
        tone: 'rose',
        icon: 'notifications_active',
        readingMin: 3,
        deepExplanation: {ar: 'متابعة سجلات DaemonSet الخاص بـ Falco تكشف فوراً أي تنفيذ مشبوه لـ shell أو قراءة ملفات النظام الحساسة أو اتصال خارجي غريب من حاوية ويب.', en: 'Checking Falco DaemonSet alerts catches unexpected interactive shells, package installs inside running pods, or sensitive file reads live.'},
        bulletPoints: [
          {ar: 'اربط Falcosidekick مع Slack و Alertmanager لإيصال التنبيهات خلال ثانية واحدة.', en: 'Route Falco events via Falcosidekick to Slack/SIEM in real time.'},
        ],
        annotatedCommand: {
          id: 'cmd-falco-logs',
          title: {ar: 'استعراض تنبيهات Falco الأمنية الحية في الكلاستر', en: 'Tail Live Falco Runtime Security Events'},
          context: {ar: 'يقرأ سجلات أحداث eBPF من Falco DaemonSet.', en: 'Streams real-time syscall anomaly alerts from Falco.'},
          expectedInsight: {ar: 'اكتشاف أي نشاط غير مصرح به في وقت التشغيل.', en: 'Immediate visibility into unexpected shells or file tampering.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl logs -n falco -l app.kubernetes.io/name=falco --tail=50 | grep -iE "Warning|Error|Notice"', role: 'verify', explanation: {ar: 'يعرض آخر الإنذارات الأمنية المرصودة على مستوى النواة في كل العقد.', en: 'Filters latest kernel-level runtime security alerts across nodes.'}},
          ],
        },
      },
    ],
  },
  'devsecops-secret-rotation': {
    mindMap: {
      rootTitle: {ar: 'تدوير الأسرار والشهادات تلقائياً بدون توقف (Vault & cert-manager)', en: 'Zero-Downtime Secret & TLS Certificate Rotation'},
      rootSubtitle: {ar: 'لماذا تفشل التغييرات اليدوية لكلمات المرور وكيف نحقق تدويرًا آلياً بلا انقطاع؟', en: 'Rotating DB credentials and TLS certs automatically with zero service restarts'},
      branches: [
        {
          id: 'dual-cred-rotation',
          title: {ar: 'التدوير المزدوج لكلمات مرور القواعد (Dynamic Secrets)', en: 'Vault Dynamic DB Secrets & Dual-Credential Overlap'},
          tone: 'emerald',
          icon: 'sync_lock',
          summary: {ar: 'بدلاً من كلمة مرور واحدة تُغير فجأة فتسقط التطبيق، يولد Vault مستخدماً فريداً مؤقتاً لكل Pod مع مهلة تجديد وتقاطع زمني.', en: 'Dynamic secrets lease unique short-lived DB roles per service, allowing smooth overlap while old credentials drain cleanly.'},
          children: [
            {
              id: 'reloader-pod',
              label: {ar: 'تحديث التطبيق عند تغير السر (Stakater Reloader أو SDK Watch)', en: 'Propagating Rotated Secrets Without Manual Restarts'},
              detail: {ar: 'أداة مثل Reloader أو قراءة ملف Vault Agent تجدد اتصال التطبيق بأمان عندما يتبدل السر في الخلفية.', en: 'Sidecar agents or Reloader rolling-update pods smoothly when backing Secrets rotate.'},
              commandSnippet: 'vault read database/creds/orders-role',
            },
          ],
        },
        {
          id: 'cert-manager-tls',
          title: {ar: 'أتمتة شهادات TLS عبر cert-manager (ACME / Internal CA)', en: 'Zero-Touch TLS Renewal with cert-manager'},
          tone: 'blue',
          icon: 'verified',
          summary: {ar: 'انتهاء شهادة TLS هو أكثر عطل محرج في الصناعة! cert-manager يجدد الشهادة تلقائياً قبل الانتهاء بـ 30 يوماً.', en: 'cert-manager watches Certificate expiration and automatically renews Let’s Encrypt or internal mTLS certs at 2/3 lifetime.'},
          children: [
            {
              id: 'cert-ready-check',
              label: {ar: 'فحص حالة التجديد: Ready=True و Renewal Time', en: 'Auditing Certificate Ready State & Renewal Window'},
              detail: {ar: 'مراقبة مقياس certmanager_certificate_expiration_timestamp_seconds تنبهك إذا فشل تحدي DNS-01 قبل فوات الأوان بأسابيع.', en: 'Alerting when a cert sits <14 days from expiry catches DNS-01/HTTP-01 challenge failures weeks before outage.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-rot-ar',
        channel: 'Mohamed Radwan / DevOps By Arabic',
        channelLang: 'AR',
        seriesTitle: {ar: 'شرح HashiCorp Vault و cert-manager لتدوير الأسرار والشهادات تلقائياً', en: 'Automated Secret & TLS Rotation with Vault & cert-manager (Arabic)'},
        analogyTitle: {ar: 'تشبيه تبديل مفاتيح الأقفال بفترة سماح مزدوجة', en: 'Overlapping Hotel Keycards During Shift Handover'},
        analogyBody: {ar: 'لو بدلت قفل الغرفة فجأة بينما ما زال التطبيق القديم يستخدم المفتاح أ، سينهار الإنتاج فوراً! الحل الذكي (Dynamic / Alternating Credentials): يظل المفتاح أ صالحاً لعدة ساعات أو أيام بينما تستلم الحاويات الجديدة المفتاح ب، ثم يُلغى المفتاح أ بأمان تام بعد تأكد عدم وجود أي جلسة تستخدمه.', en: 'Replacing a single shared password cuts live traffic immediately. Dynamic secrets or alternating A/B credentials overlap both keys smoothly until every pod switches to the new one.'},
        keyTakeaways: [
          {ar: 'ثبّت cert-manager في كل كلاستر وأنشئ تنبيه Prometheus إذا اقترب انتهاء أي شهادة من 14 يوماً.', en: 'Install cert-manager everywhere and alert if any certificate comes within 14 days of expiry.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=cert-manager+kubernetes+hashicorp+vault+dynamic+secrets',
      },
      {
        id: 'yt-rot-en',
        channel: 'TechWorld with Nana / DevOps Directive',
        channelLang: 'EN',
        seriesTitle: {ar: 'إدارة الشهادات التلقائية في Kubernetes و Vault Dynamic Secrets', en: 'Kubernetes cert-manager & HashiCorp Vault Zero-Downtime Rotation'},
        analogyTitle: {ar: 'قوة Dynamic Secrets عند اختراق سر واحد', en: 'Shrink Breach Blast Radius With Ephemeral Leases'},
        analogyBody: {ar: 'إذا سُرب سر عمره 4 ساعات لخدمة واحدة فقط، فالتاثير ينتهي تلقائياً بعد انتهاء الـ Lease ويمكن إلغاؤه بضغطة زر واحدة دون لمس بقية الخدمات.', en: 'When each service leases short-lived dynamic DB credentials, revoking a compromised instance takes one command without disrupting peer services.'},
        keyTakeaways: [
          {ar: 'افحص CertificateRequest و Order و Challenge في cert-manager عند تعثر تجديد الشهادة.', en: 'Walk Certificate -> CertificateRequest -> Order -> Challenge when debugging ACME renewals.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=TechWorld+with+Nana+cert-manager+Vault+Kubernetes',
      },
    ],
    studyArticles: [
      {
        id: 'art-rot-1',
        title: {ar: 'المقال الأول: تتبع وتصحيح أعطال تجديد الشهادات في cert-manager', en: 'Article 1: Debugging cert-manager Renewals Before Expiry'},
        tone: 'blue',
        icon: 'verified',
        readingMin: 4,
        deepExplanation: {ar: 'عندما يظل مورد Certificate في حالة Ready=False، تتبع السلسلة الهرمية بالترتيب (Certificate -> CertificateRequest -> Order -> Challenge) يكشف سبب رفض Let’s Encrypt أو DNS خلال لحظات.', en: 'Walking cert-manager’s chain (Certificate -> CertificateRequest -> Order -> Challenge) immediately surfaces DNS propagation or Ingress route issues.'},
        bulletPoints: [
          {ar: 'استخدم أداة cmctl status certificate لملخص تشخيصي نظيف في سطر واحد.', en: 'Run cmctl status certificate for a clean end-to-end renewal report.'},
        ],
        annotatedCommand: {
          id: 'cmd-certmgr',
          title: {ar: 'فحص حالة الشهادات والتحديات المعلقة في الكلاستر', en: 'Inspect Certificates, Requests & ACME Challenges'},
          context: {ar: 'يتحقق من تواريخ الانتهاء وحالة التجديد التلقائي.', en: 'Checks certificate readiness and pending ACME challenges.'},
          expectedInsight: {ar: 'ضمان تجديد الشهادات تلقائياً قبل موعدها بأسابيع.', en: 'Confirms healthy TLS auto-renewal or pinpoints stuck ACME orders.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get certificate,certificaterequest,challenge -A', role: 'core', explanation: {ar: 'يعرض حالة جميع الشهادات وطلبات التجديد والتحديات الجارية.', en: 'Lists all Certificates, Requests, and active ACME Challenges.'}},
            {lineNumber: 2, rawLine: 'kubectl describe certificate prod-api-tls -n prod | tail -n 15', role: 'verify', explanation: {ar: 'يظهر وقت التجديد المجدول وسبب أي فشل في التحدي.', en: 'Prints NotAfter, RenewalTime, and latest issuance event.'}},
          ],
        },
      },
      {
        id: 'art-rot-2',
        title: {ar: 'المقال الثاني: إدارة عقود الأسرار الديناميكية (Leases) في Vault', en: 'Article 2: Managing Dynamic DB Leases in HashiCorp Vault'},
        tone: 'emerald',
        icon: 'vpn_key',
        readingMin: 4,
        deepExplanation: {ar: 'الأسرار الديناميكية تمنح كل نسخة حاوية حساب قاعدة بيانات فريداً بمدة صلاحية قصيرة (TTL)، مع إمكانية الإلغاء الفوري عند الشك بحدوث تسرب.', en: 'Vault dynamic secrets mint per-instance DB roles with short TTLs and instant revocation capability on security alerts.'},
        bulletPoints: [
          {ar: 'حدد max_ttl مناسباً مع تجديد دوري لـ Agent لتجنب انقطاع الجلسات الطويلة.', en: 'Balance short default_ttl with Vault Agent auto-renewal.'},
        ],
        annotatedCommand: {
          id: 'cmd-vault-lease',
          title: {ar: 'طلب ومراقبة أو إلغاء سر ديناميكي في Vault', en: 'Mint & Inspect Dynamic DB Credential Leases in Vault'},
          context: {ar: 'ينشئ اعتمادية مؤقتة ثم يوضح كيفية إبطالها فوراً.', en: 'Reads dynamic DB credentials and demonstrates clean lease revocation.'},
          expectedInsight: {ar: 'حماية قواعد البيانات من الأسرار الأبدية المسربة.', en: 'Eliminates permanent shared DB passwords across clusters.'},
          lines: [
            {lineNumber: 1, rawLine: 'vault read database/creds/orders-readonly', role: 'core', explanation: {ar: 'ينشئ مستخدم Postgres جديداً مؤقتاً ويعرض مدة صلاحيته (lease_duration).', en: 'Generates unique temporary Postgres username/password with lease TTL.'}},
            {lineNumber: 2, rawLine: 'vault lease revoke -prefix database/creds/orders-readonly', role: 'danger', explanation: {ar: 'يلغي كل الحسابات المؤقتة المرتبطة بالدور فوراً عند أي طارئ أمني.', en: 'Emergency kill-switch: immediately revokes all active dynamic leases.'}},
          ],
        },
      },
      {
        id: 'art-rot-3',
        title: {ar: 'المقال الثالث: تفعيل التدوير التلقائي في AWS Secrets Manager', en: 'Article 3: Verifying Rotation Policies in Cloud Secret Stores'},
        tone: 'violet',
        icon: 'autorenew',
        readingMin: 3,
        deepExplanation: {ar: 'التحقق من تفعيل RotationEnabled وفترة التدوير عبر AWS CLI يضمن عدم بقاء كلمات مرور قواعد البيانات ثابتة لسنوات بدون تغيير.', en: 'Auditing Secrets Manager metadata ensures automatic 30-day Lambda rotation schedules stay active across production secrets.'},
        bulletPoints: [
          {ar: 'فعّل Multi-User Alternating Rotation لعدم إسقاط التطبيق وقت التبديل.', en: 'Use alternating-user rotation strategy for zero-downtime DB password swaps.'},
        ],
        annotatedCommand: {
          id: 'cmd-aws-rot',
          title: {ar: 'التحقق من جدول التدوير التلقائي للأسرار السحابية', en: 'Audit Rotation Status on AWS Secrets Manager'},
          context: {ar: 'يعرض الأسرار وحالة تفعيل التدوير وتاريخ آخر تغيير.', en: 'Inspects RotationEnabled and LastRotatedDate per secret.'},
          expectedInsight: {ar: 'اكتشاف أي سر إنتاجي بقي سنوات بلا تدوير.', en: 'Flags stale static production secrets lacking auto-rotation.'},
          lines: [
            {lineNumber: 1, rawLine: 'aws secretsmanager list-secrets --query "SecretList[].{Name:Name,Rotation:RotationEnabled,LastRotated:LastRotatedDate}"', role: 'verify', explanation: {ar: 'يطبع جدولاً بكل الأسرار وهل التدوير التلقائي مفعل عليها أم لا.', en: 'Lists all secrets with rotation status and last rotated timestamp.'}},
          ],
        },
      },
    ],
  },
  'devsecops-kyverno-policy': {
    mindMap: {
      rootTitle: {ar: 'أتمتة الحوكمة والامتثال بـ Kyverno Admission Policies', en: 'Automated Guardrails & CIS Compliance with Kyverno'},
      rootSubtitle: {ar: 'رفض الصور غير الموقعة أو الموارد المعيبة على باب Kubernetes بالـ YAML فقط!', en: 'Blocking unsigned images, :latest tags, and unsafe pods at admission using native YAML'},
      branches: [
        {
          id: 'kyverno-modes',
          title: {ar: 'الأنماط الثلاثة: Validate, Mutate & Generate', en: 'Kyverno Capabilities: Validate, Mutate & Generate'},
          tone: 'blue',
          icon: 'policy',
          summary: {ar: 'Validate ترفض المخالف؛ Mutate تضيف حقول الأمان أو وسوم FinOps تلقائياً؛ Generate تنشئ NetworkPolicy افتراضية لكل Namespace جديد!', en: 'Validate blocks non-compliant specs; Mutate injects defaults/tags automatically; Generate scaffolds baseline NetPols per new Namespace.'},
          children: [
            {
              id: 'audit-vs-enforce',
              label: {ar: 'التدرج الآمن: ValidationFailureAction: Audit -> Enforce', en: 'Safe Rollout: Audit Mode First, Then Enforce'},
              detail: {ar: 'شغّل السياسة بوضع Audit أولاً لتصدر تقارير PolicyReport وتصلح الخدمات القديمة، ثم فعّل Enforce لمنع الجديد.', en: 'Deploy new policies in Audit mode to collect PolicyReports before switching to strict Enforce mode.'},
              commandSnippet: 'kubectl get policyreport -A',
            },
          ],
        },
        {
          id: 'kyverno-cli-shiftleft',
          title: {ar: 'اختبار سياسات Kyverno داخل الـ CI قبل الكلاستر', en: 'Testing Kyverno Policies in CI Pipelines'},
          tone: 'emerald',
          icon: 'fact_check',
          summary: {ar: 'بأمر kyverno apply في GitHub Actions يكتشف المطور رفض السياسة في 3 ثوانٍ بدلاً من تعليق ArgoCD في وقت النشر!', en: 'Running kyverno apply in PR checks catches policy violations in 3 seconds before GitOps sync breaks.'},
          children: [
            {
              id: 'verify-images-rule',
              label: {ar: 'إلزام توقيع Cosign ومنع وسم :latest تلقائياً', en: 'Blocking :latest Tags & Unsigned Images'},
              detail: {ar: 'قاعدة verifyImages تتحقق من توقيع Cosign ووجود بصمة @sha256 قبل أن يسمح API Server بحفظ الـ Pod في etcd.', en: 'Kyverno verifyImages verifies Cosign OIDC signatures cleanly at Kubernetes admission time.'},
            },
          ],
        },
      ],
    },
    youtubeCards: [
      {
        id: 'yt-kyv-ar',
        channel: 'DevOps By Arabic / Abd AbuGhazaleh',
        channelLang: 'AR',
        seriesTitle: {ar: 'حوكمة Kubernetes بـ Kyverno بالـ YAML العادي بدلاً من Rego المعقد', en: 'Kubernetes Policy-as-Code with Kyverno in Arabic'},
        analogyTitle: {ar: 'تشبيه موظف الجمارك الذكي عند باب المطار (Admission Controller)', en: 'The Automated Airport Customs Gatekeeper'},
        analogyBody: {ar: 'المطار (Kubernetes API Server) لا يسمح لأي حقيبة غير مختومة (:latest أو صورة غير موقعة بـ Cosign) بالصعود للطائرة! ميزة Kyverno أنك تكتب قواعد الجمارك بملف YAML بسيط جداً يفهمه كل مهندس Kubernetes، بل ويمكنه أيضاً وضع ملصق السفر تلقائياً (Mutate) أو إنشاء ملفات الأمان لكل صالة جديدة (Generate).', en: 'Kyverno stands at the Kubernetes API gate: Validate rejects :latest or root containers, Mutate stamps missing FinOps labels automatically, and Generate provisions baseline NetworkPolicies for every new Namespace.'},
        keyTakeaways: [
          {ar: 'استثنِ kube-system دائماً في قواعد منع الصلاحيات الصارمة حتى لا تتعطل إضافات الشبكة!', en: 'Exclude system namespaces carefully from strict app rules so CNI/CSI DaemonSets stay healthy.'},
          {ar: 'استعرض PolicyReports أسبوعياً لقياس نسبة امتثال الكلاستر لمعايير CIS.', en: 'Inspect PolicyReports continuously to measure cluster-wide CIS compliance posture.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=kyverno+kubernetes+policy+as+code+tutorial',
      },
      {
        id: 'yt-kyv-en',
        channel: 'Abhishek Veeramalla / TechWorld with Nana',
        channelLang: 'EN',
        seriesTitle: {ar: 'Kyverno مقابل OPA Gatekeeper وتطبيق معايير CIS في الإنتاج', en: 'Kyverno vs OPA Gatekeeper & Automated Cluster Guardrails'},
        analogyTitle: {ar: 'اختبر قبل التنفيذ في الـ CI بأمر kyverno test & apply', en: 'Shift-Left Policy Validation with kyverno CLI'},
        analogyBody: {ar: 'أسوأ تجربة للمطور هي دمج PR ثم اكتشاف أن ArgoCD فشل لأن Kyverno رفض النشر في الكلاستر! تشغيل kyverno apply على ملفات Helm/Kustomize في الـ CI يكشف المخالفة على الـ PR نفسه.', en: 'Never let developers discover admission blocks after merging to main—run kyverno apply on rendered Helm manifests right inside PR checks.'},
        keyTakeaways: [
          {ar: 'استخدم kyverno test لاختبار ملفات السياسات نفسها مع تغييرات الفريق.', en: 'Unit-test your ClusterPolicies using kyverno test fixtures in Git.'},
        ],
        searchHintUrl: 'https://www.youtube.com/results?search_query=Kyverno+Kubernetes+Policy+Tutorial+Cosign',
      },
    ],
    studyArticles: [
      {
        id: 'art-kyv-1',
        title: {ar: 'المقال الأول: مراجعة تقارير الامتثال PolicyReports في الكلاستر', en: 'Article 1: Auditing Cluster Compliance via Kyverno PolicyReports'},
        tone: 'blue',
        icon: 'assessment',
        readingMin: 4,
        deepExplanation: {ar: 'تجمع Kyverno نتائج فحوصات Audit و Enforce تلقائياً في كائنات PolicyReport و ClusterPolicyReport القياسية لتعطيك لوحة امتثال حية داخل الكلاستر.', en: 'Kyverno writes structured PolicyReport objects summarizing pass/fail/warn counts across every namespace cleanly.'},
        bulletPoints: [
          {ar: 'يمكن تصدير PolicyReports إلى Prometheus عبر Kyverno Policy Reporter.', en: 'Pair with Policy Reporter to visualize compliance scores in Grafana.'},
        ],
        annotatedCommand: {
          id: 'cmd-kyv-rep',
          title: {ar: 'فحص سياسات الكلاستر وتقارير المخالفات', en: 'List ClusterPolicies & Namespace PolicyReports'},
          context: {ar: 'يسرد كل السياسات النشطة (Audit vs Enforce) ونتائج الفحص.', en: 'Inspects active policies and pass/fail counts across namespaces.'},
          expectedInsight: {ar: 'معرفة أي Namespace أو Deployment يخالف قواعد الأمان أو FinOps.', en: 'Immediate compliance visibility before switching rules to Enforce.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl get clusterpolicy', role: 'setup', explanation: {ar: 'يعرض جميع قواعد الحوكمة وهل هي في وضع Audit أم Enforce.', en: 'Lists active ClusterPolicies with validation mode (Audit vs Enforce).'}},
            {lineNumber: 2, rawLine: 'kubectl get policyreport -A', role: 'verify', explanation: {ar: 'يطبع ملخصاً بعدد النجاح والتحذير والفشل لكل Namespace.', en: 'Shows PASS/FAIL/WARN summary per namespace.'}},
          ],
        },
      },
      {
        id: 'art-kyv-2',
        title: {ar: 'المقال الثاني: تطبيق وفحص Kyverno في الـ CI قبل الرفع', en: 'Article 2: Running Shift-Left Kyverno Checks in CI Pipelines'},
        tone: 'emerald',
        icon: 'fact_check',
        readingMin: 4,
        deepExplanation: {ar: 'أداة سطر الأوامر kyverno apply تختبر ملفات YAML المولدة من Helm أو Kustomize أمام مجلد السياسات محلياً بدون الحاجة لاتصال بأي كلاستر.', en: 'The kyverno CLI evaluates rendered Kubernetes manifests offline against policy files directly inside CI pull requests.'},
        bulletPoints: [
          {ar: 'تحمي خطوط GitOps من فشل المزامنة داخل ArgoCD.', en: 'Eliminates surprise ArgoCD sync rejections in production.'},
        ],
        annotatedCommand: {
          id: 'cmd-kyv-ci',
          title: {ar: 'اختبار ملفات النشر أمام سياسات الحوكمة محلياً', en: 'Evaluate Kubernetes Manifests Against Policies in CI'},
          context: {ar: 'يفحص مخرجات Helm مقابل مجلد policies قبل الدمج.', en: 'Validates rendered manifests offline against Kyverno policy folder.'},
          expectedInsight: {ar: 'منع دمج أي إعداد غير آمن أو بدون Limits أو بوسم :latest.', en: 'Catches missing limits, :latest tags, and root pods right in PRs.'},
          lines: [
            {lineNumber: 1, rawLine: 'helm template orders ./charts/service | kyverno apply ./policies/ --resource -', role: 'core', explanation: {ar: 'يرسل مخرج Helm مباشرة إلى kyverno apply ليفحصه أمام كل السياسات.', en: 'Pipes rendered Helm YAML directly into kyverno apply for offline validation.'}},
          ],
        },
      },
      {
        id: 'art-kyv-3',
        title: {ar: 'المقال الثالث: التحقق من توقيع Cosign ومنع الصور المجهولة', en: 'Article 3: Enforcing Signed Container Images at Admission'},
        tone: 'violet',
        icon: 'verified_user',
        readingMin: 3,
        deepExplanation: {ar: 'دمج Kyverno verifyImages مع Cosign يغلق آخر ثغرة في سلسلة التوريد: حتى لو حصل شخص على وصول kubectl apply، لن يقبل الكلاستر سوى الصور الموقعة من CI الشركة.', en: 'Kyverno verifyImages enforces cryptographic Cosign provenance right at Pod creation time.'},
        bulletPoints: [
          {ar: 'يفرض أيضاً استبدال الوسم بالبصمة @sha256 تلقائياً (mutateDigest: true).', en: 'Enable mutateDigest: true so tags automatically resolve to pinned SHA256 digests.'},
        ],
        annotatedCommand: {
          id: 'cmd-kyv-verify',
          title: {ar: 'مراجعة تفاصيل سياسة التحقق من التوقيع', en: 'Inspect Kyverno Image Signature Verification Policy'},
          context: {ar: 'يستعرض قاعدة verifyImages وأحداثها في الكلاستر.', en: 'Inspects verifyImages ClusterPolicy configuration and events.'},
          expectedInsight: {ar: 'إثبات أن صور الإنتاج محمية بالتوقيع الرياضي 100%.', en: 'Verifies admission-level Cosign signature enforcement.'},
          lines: [
            {lineNumber: 1, rawLine: 'kubectl describe clusterpolicy require-signed-images', role: 'verify', explanation: {ar: 'يعرض قواعد مصدر التوقيع الموثوق (OIDC issuer) والحالات المرفوضة.', en: 'Prints verifyImages issuer rules and recent admission check events.'}},
          ],
        },
      },
    ],
  },
};

import {DevOpsModule} from '../models/devops.model';

export const MODULE_AZURE_DEVOPS: DevOpsModule = {
  id: 'azure-devops',
  order: '11',
  title: {
    ar: 'احتراف Azure for DevOps (AZ-400) الشامل',
    en: 'Azure for DevOps (AZ-400) Mastery',
  },
  summary: {
    ar: 'دبلومة Azure DevOps الاحترافية: Entra Workload Identity و Key Vault، شبكات VNet و Private Endpoints، عنقود AKS، خطوط Azure Pipelines YAML وبوابات الاعتماد، و Bicep IaC.',
    en: 'Complete Azure DevOps (AZ-400) mastery: Entra Workload Identity & Key Vault, VNet & Private Endpoints, AKS CNI Overlay, Azure Pipelines YAML & Gates, and Bicep IaC.',
  },
  lessons: [
    {
      id: 'azure-entra-workload-identity',
      moduleId: 'azure-devops',
      number: '11.1',
      title: {
        ar: 'هوية Azure: Entra Workload Identity و Key Vault CSI و RBAC',
        en: 'Azure Security: Entra Workload Identity, Key Vault CSI & RBAC',
      },
      subtitle: {
        ar: 'استبدال Client Secrets و Service Principal الثابتة بـ Federated Identity Credentials وتدوير أسرار Key Vault تلقائياً.',
        en: 'Replace static Service Principal secrets with Federated Workload Identity and Secrets Store CSI auto-rotation.',
      },
      durationMin: 18,
      level: {ar: 'Azure Security', en: 'Azure Security'},
      optimizationImpact: {
        category: 'reliability',
        metricTitle: {ar: 'إلغاء انقطاعات انتهاء صلاحية Client Secrets', en: 'Zero Outages from Expired Service Principal Secrets'},
        beforeLabel: {ar: 'أسرار Service Principal سنوية تُحدث يدوياً', en: 'Manual Annual Client Secret Rotation'},
        afterLabel: {ar: 'Federated OIDC Workload Identity + Key Vault CSI', en: 'Federated Entra Workload Identity + Key Vault CSI'},
        beforeValue: '2+ Outages/yr',
        afterValue: '0 Secret Expiry',
        improvementBadge: {ar: 'صفر مفاتيح ثابتة و RBAC دقيق', en: 'Secretless OIDC Federation'},
        improvementPct: 95,
      },
      theoryBlocks: [
        {
          heading: {ar: 'كيف تعمل Workload Identity في AKS و Azure Pipelines؟', en: 'Entra Workload Identity Federation Explained'},
          body: {
            ar: 'بدلاً من تخزين CLIENT_SECRET داخل Kubernetes Secret أو Pipeline Variables، ننشئ User-Assigned Managed Identity ونربطها عبر Federated Credential بـ AKS OIDC Issuer أو GitHub/Azure DevOps OIDC. يحصل الـ Pod على Token مؤقت ويسحب أسراره من Azure Key Vault عبر CSI Driver في الذاكرة فقط.',
            en: 'A User-Assigned Managed Identity trusts the AKS or CI OIDC issuer via a Federated Credential. Workloads trade short-lived JWTs for Microsoft Entra access tokens and mount Key Vault secrets in tmpfs via the Secrets Store CSI driver.',
          },
        },
      ],
      nodes: [
        {
          id: 'pod',
          label: {ar: 'AKS Pod (Workload ID)', en: 'AKS Workload Pod'},
          sublabel: 'azure.workload.identity/use',
          icon: 'view_in_ar',
          x: 100,
          y: 175,
          role: {ar: 'يحمل JWT موقّعاً من AKS OIDC Issuer.', en: 'Presents OIDC JWT from Kubernetes SA.'},
          commonFailure: {ar: 'نسيان label use: "true" على الـ Pod.', en: 'Missing azure.workload.identity/use label.'},
        },
        {
          id: 'entra',
          label: {ar: 'Microsoft Entra ID', en: 'Microsoft Entra ID'},
          sublabel: 'Federated OIDC',
          icon: 'verified_user',
          x: 400,
          y: 175,
          role: {ar: 'يتحقق من Subject Claim ويصدر Entra Token.', en: 'Validates federated subject and issues Entra token.'},
          commonFailure: {ar: 'عدم تطابق subject system:serviceaccount:<ns>:<sa>.', en: 'Subject string mismatch in federated credential.'},
        },
        {
          id: 'kv',
          label: {ar: 'Azure Key Vault', en: 'Azure Key Vault (RBAC)'},
          sublabel: 'CSI Autorotate',
          icon: 'key',
          x: 700,
          y: 175,
          role: {ar: 'يمنح صلاحية Key Vault Secrets User ويعمل بـ Private Endpoint.', en: 'Grants Secrets User RBAC and syncs via CSI.'},
          commonFailure: {ar: 'تعطيل Azure RBAC واستخدام Access Policies القديمة.', en: 'Using legacy Access Policies instead of Azure RBAC.'},
        },
      ],
      edges: [
        {id: 'e-p-e', from: 'pod', to: 'entra', label: 'OIDC Token'},
        {id: 'e-e-k', from: 'entra', to: 'kv', label: 'Entra Access Token'},
      ],
      steps: [
        {
          id: 'az-id-1',
          title: {ar: '1. تبادل OIDC Token مع Entra ID وسحب الأسرار من Key Vault', en: '1. Federated OIDC Exchange & In-Memory Key Vault Mount'},
          narration: {
            ar: 'يحقن Webhook الخاص بـ Workload Identity متغيرات البيئة في الـ Pod، ثم يتبادل الـ Token مع Microsoft Entra ID للوصول المباشر لـ Key Vault.',
            en: 'Workload Identity mutating webhook injects federated token paths; Entra ID swaps them for short-lived RBAC tokens to read Key Vault.',
          },
          activeNodeIds: ['pod', 'entra', 'kv'],
          activeEdgeIds: ['e-p-e', 'e-e-k'],
          nodeStatuses: {pod: 'active', entra: 'healthy', kv: 'healthy'},
          metrics: [
            {label: {ar: 'المفاتيح المخزنة', en: 'Static Secrets'}, value: '0 Secrets', tone: 'nominal'},
            {label: {ar: 'نظام الصلاحيات', en: 'Auth Model'}, value: 'Azure RBAC', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@azure-cli:~$',
        missionTitle: {ar: 'تهيئة Federated Credential والتحقق من Key Vault RBAC', en: 'Inspect Entra Federated Identity & Key Vault RBAC'},
        scenarioContext: {
          ar: 'راجع الهوية المدارة لخدمة payments في AKS وتحقق من وجود Federated Credential ودور Key Vault Secrets User.',
          en: 'Inspect the User-Assigned Managed Identity, its federated credential subject, and Key Vault RBAC role assignments.',
        },
        objectives: [
          {
            id: 'obj-az-id',
            instruction: {ar: 'اعرض الـ Federated Credentials عبر az identity federated-credential list', en: 'List federated credentials via az identity federated-credential list'},
            hintCommand: 'az identity federated-credential list --identity-name id-payments-aks -g rg-prod',
          },
          {
            id: 'obj-az-rbac',
            instruction: {ar: 'تحقق من تعيينات RBAC على Key Vault عبر az role assignment list', en: 'Audit Key Vault RBAC assignments with az role assignment list'},
            hintCommand: 'az role assignment list --scope /subscriptions/000/resourceGroups/rg-prod/providers/Microsoft.KeyVault/vaults/kv-prod',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['az identity federated-credential list', 'federated-credential list'],
            marksObjective: 'obj-az-id',
            output: `Name: fed-aks-payments\nIssuer: https://westeurope.oic.prod-aks.azure.com/tenant-id/oidc\nSubject: system:serviceaccount:payments:payments-sa\nAudiences: ["api://AzureADTokenExchange"]`,
          },
          {
            match: ['az role assignment list', 'role assignment list'],
            marksObjective: 'obj-az-rbac',
            output: `Principal: id-payments-aks\nRole: Key Vault Secrets User (4633458b-17de-408a-b874-0445c86b69e6)\nScope: kv-prod`,
          },
        ],
      },
      blueprint: {
        filename: 'aks-secret-provider.yaml',
        language: 'yaml',
        summary: {
          ar: 'ربط Azure Key Vault بـ AKS باستخدام Workload Identity و CSI Driver.',
          en: 'SecretProviderClass binding Azure Key Vault via Entra Workload Identity.',
        },
        code: `apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: azure-kv-payments
  namespace: payments
spec:
  provider: azure
  parameters:
    usePodIdentity: "false"
    clientID: "7b2a9d10-4e1f-4c9a-9a11-8899aabbccdd"
    keyvaultName: "kv-prod-payments"
    tenantId: "11112222-3333-4444-5555-666677778888"
    objects: |
      array:
        - |
          objectName: db-connection-string
          objectType: secret`,
        highlights: [
          {
            lineRange: '8-12',
            title: {ar: 'اعتماد Workload Identity مع تعطيل PodIdentity القديم', en: 'Workload Identity ClientID Binding'},
            explanation: {
              ar: 'يعتمد على OIDC Federation الحديث ويسمح بتحديث الأسرار دورياً داخل الحاوية دون إعادة تشغيل.',
              en: 'Uses modern Entra Workload Identity and auto-polls Key Vault for secret rotations.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-az-id-1',
          question: {
            ar: 'عند ربط Managed Identity بـ ServiceAccount في AKS عبر Federated Credential، ما القيمة الحساسة التي يجب تطابقها حرفياً في حقل Subject؟',
            en: 'Which exact subject string must match in an Azure Entra Federated Identity Credential for an AKS ServiceAccount?',
          },
          options: [
            {ar: 'system:serviceaccount:<namespace>:<service-account-name>', en: 'system:serviceaccount:<namespace>:<service-account-name>'},
            {ar: 'اسم صورة Docker داخل ACR', en: 'The Docker image tag inside ACR'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'تحقق Entra ID يطابق الحقل sub القادم من Kubernetes OIDC token حرفياً، وأي خطأ في الـ namespace أو اسم الحساب يفشل المصادقة.',
            en: 'Entra ID validates the exact sub claim issued by Kubernetes OIDC; any typo causes AADSTS70021.',
          },
        },
      ],
    },
    {
      id: 'azure-vnet-agic-endpoints',
      moduleId: 'azure-devops',
      number: '11.2',
      title: {
        ar: 'شبكات Azure VNet: Hub-Spoke و Private Endpoints و Application Gateway WAF',
        en: 'Azure Networking: Hub-Spoke VNet, Private Endpoints & App Gateway WAF',
      },
      subtitle: {
        ar: 'عزل قواعد البيانات و ACR و Key Vault بـ Private Link داخل Azure VNet وحماية الأطراف بـ WAF v2.',
        en: 'Lock down ACR, SQL, and Key Vault behind Azure Private Endpoints inside a Hub-Spoke VNet protected by WAF v2.',
      },
      durationMin: 16,
      level: {ar: 'Azure Networking', en: 'Azure Networking'},
      optimizationImpact: {
        category: 'reliability',
        metricTitle: {ar: 'إغلاق المنافذ العامة لقواعد البيانات والمستودعات', en: 'PaaS Public Endpoint Exposure Reduction'},
        beforeLabel: {ar: 'Azure SQL و ACR متاحان عبر الإنترنت مع IP Whitelist', en: 'Public PaaS Endpoints with IP Firewalls'},
        afterLabel: {ar: 'Private Endpoints + Private DNS Zones + WAF v2', en: '100% Private Link + Private DNS + WAF v2'},
        beforeValue: 'Public Exposed',
        afterValue: 'Private IP Only',
        improvementBadge: {ar: 'Zero Public PaaS Surface', en: 'Zero Public PaaS Exposure'},
        improvementPct: 95,
      },
      theoryBlocks: [
        {
          heading: {ar: 'أفضل ممارسات الشبكات المؤسسية في Azure', en: 'Enterprise Azure Hub-Spoke & Private Link'},
          body: {
            ar: 'تعتمد الشركات الكبرى بنية Hub-Spoke: شبكة Hub تضم Azure Firewall و Bastion و VPN/ExpressRoute، بينما تحتوي شبكات Spokes على بيئات الإنتاج والتجربة مربوطة بـ VNet Peering. ومع Private Endpoint، يحصل Azure SQL و ACR على NIC وعنوان IP خاص (مثلاً 10.20.4.12) وتُغلق الواجهة العامة تماماً.',
            en: 'Hub-and-Spoke isolates centralized Firewall/Bastion/ExpressRoute in the Hub while Spokes host AKS/apps. Private Endpoints assign private VNet IPs to ACR, Key Vault, and Azure SQL so public network access can be disabled completely.',
          },
        },
      ],
      nodes: [
        {
          id: 'appgw',
          label: {ar: 'Application Gateway WAF', en: 'App Gateway WAF v2'},
          sublabel: 'OWASP 3.2 · TLS',
          icon: 'shield',
          x: 100,
          y: 175,
          role: {ar: 'نقطة الدخول العامة الوحيدة مع فحص OWASP.', en: 'Single public L7 ingress with OWASP WAF rules.'},
          commonFailure: {ar: 'حظر طلبات API شرعية بوضع Prevention قبل الضبط.', en: 'False-positive WAF blocks without tuning.'},
        },
        {
          id: 'spoke',
          label: {ar: 'Spoke VNet (AKS + Apps)', en: 'Spoke VNet (10.20.0.0/16)'},
          sublabel: 'NSG + UDR -> Firewall',
          icon: 'lan',
          x: 400,
          y: 175,
          role: {ar: 'تشغل الحاويات مع توجيه الخروج عبر Hub Firewall.', en: 'Runs AKS pods with UDR egress via Hub.'},
          commonFailure: {ar: 'نسيان Private DNS Zone Link يسبب الاتصال بالـ Public IP.', en: 'Missing Private DNS link fails private resolution.'},
        },
        {
          id: 'pe',
          label: {ar: 'Private Endpoints (ACR/SQL)', en: 'Private Endpoints (NIC)'},
          sublabel: '10.20.4.x Private',
          icon: 'lock',
          x: 700,
          y: 175,
          role: {ar: 'واجهات شبكة خاصة لـ ACR و Key Vault و SQL.', en: 'Private NICs for ACR, Key Vault, and Azure SQL.'},
          commonFailure: {ar: 'إبقاء Service Endpoint بدل Private Endpoint عند ExpressRoute.', en: 'Using Service Endpoints over Private Link for on-prem.'},
        },
      ],
      edges: [
        {id: 'e-g-s', from: 'appgw', to: 'spoke', label: 'Private Backend'},
        {id: 'e-s-p', from: 'spoke', to: 'pe', label: 'PrivateLink DNS'},
      ],
      steps: [
        {
          id: 'az-net-1',
          title: {ar: '1. استقبال الترافيك عبر WAF v2 وحل ACR/SQL داخلياً عبر Private DNS', en: '1. WAF v2 Ingress & Private Endpoint DNS Resolution'},
          narration: {
            ar: 'يعالج Application Gateway WAF v2 شهادات TLS وهجمات OWASP، بينما تتصل عقد AKS بـ ACR و Azure SQL عبر عناوين 10.20.4.x الخاصة.',
            en: 'App Gateway WAF filters L7 attacks at the edge while AKS pulls images and reaches SQL strictly via 10.20.4.x Private Endpoints.',
          },
          activeNodeIds: ['appgw', 'spoke', 'pe'],
          activeEdgeIds: ['e-g-s', 'e-s-p'],
          nodeStatuses: {appgw: 'healthy', spoke: 'active', pe: 'healthy'},
          metrics: [
            {label: {ar: 'وصول عام لـ SQL/ACR', en: 'Public PaaS Access'}, value: 'Disabled', tone: 'nominal'},
            {label: {ar: 'حماية WAF', en: 'Edge Protection'}, value: 'OWASP CRS 3.2', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@azure-net:~$',
        missionTitle: {ar: 'تدقيق Private Endpoints وربط Private DNS Zones', en: 'Audit Azure Private Endpoints & Private DNS Links'},
        scenarioContext: {
          ar: 'تأكد من أن Azure Container Registry مغلق عاماً ويعمل عبر Private Endpoint مرتبط بـ privatelink.azurecr.io.',
          en: 'Verify Private Endpoint NICs and Private DNS Zone links for ACR inside Spoke VNet.',
        },
        objectives: [
          {
            id: 'obj-az-pe',
            instruction: {ar: 'افحص حالة Private Endpoints عبر az network private-endpoint list', en: 'List Private Endpoints via az network private-endpoint list'},
            hintCommand: 'az network private-endpoint list -g rg-net-prod -o table',
          },
          {
            id: 'obj-az-dns',
            instruction: {ar: 'تحقق من ربط Private DNS Zone via az network private-dns link vnet list', en: 'Check Private DNS Zone VNet link for privatelink.azurecr.io'},
            hintCommand: 'az network private-dns link vnet list -g rg-net-prod -z privatelink.azurecr.io',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['az network private-endpoint list', 'private-endpoint list'],
            marksObjective: 'obj-az-pe',
            output: `Name            ProvisioningState   PrivateIP     Target\npe-acr-prod     Succeeded           10.20.4.11    acrprod.azurecr.io\npe-kv-prod      Succeeded           10.20.4.12    kv-prod.vault.azure.net`,
          },
          {
            match: ['az network private-dns link vnet list', 'private-dns link'],
            marksObjective: 'obj-az-dns',
            output: `LinkName: link-spoke-prod  VirtualNetwork: vnet-spoke-prod  LinkState: Completed`,
          },
        ],
      },
      blueprint: {
        filename: 'private-endpoint.bicep',
        language: 'bicep',
        summary: {
          ar: 'نشر Private Endpoint و Private DNS Zone Group في Bicep لعزل خدمات Azure.',
          en: 'Bicep template provisioning Private Endpoint and automatic Private DNS Zone registration.',
        },
        code: `resource acrPrivateEndpoint 'Microsoft.Network/privateEndpoints@2023-11-01' = {
  name: 'pe-acr-prod'
  location: resourceGroup().location
  properties: {
    subnet: { id: privateEndpointSubnetId }
    privateLinkServiceConnections: [{
      name: 'acr-conn'
      properties: {
        privateLinkServiceId: acrId
        groupIds: ['registry']
      }
    }]
  }
}`,
        highlights: [
          {
            lineRange: '5-12',
            title: {ar: 'ربط Private Link بمستودع ACR الداخلي', en: 'Private Link Service Connection'},
            explanation: {
              ar: 'يحقن بطاقة شبكة خاصة للمستودع داخل Subnet محدد فتنتقل الصور عبر شبكة Azure الخاصة فقط.',
              en: 'Creates a private NIC inside the VNet subnet so image pulls never traverse the public internet.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-az-net-1',
          question: {
            ar: 'ما الفرق الجوهري بين Service Endpoint و Private Endpoint في Azure (وهو سؤال مقابلة أساسي)؟',
            en: 'What is the key architectural difference between an Azure Service Endpoint and a Private Endpoint?',
          },
          options: [
            {ar: 'Private Endpoint يمنح الخدمة IP خاصاً حقيقياً داخل VNet ويمكن الوصول له من On-Premises، بينما Service Endpoint يظل IP الخدمة عاماً', en: 'Private Endpoint assigns a real private VNet IP reachable from on-prem, whereas Service Endpoint keeps the public IP'},
            {ar: 'Service Endpoint مجاني فقط لتطبيقات Linux', en: 'Service Endpoint works only for Linux VMs'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'في الشركات المتصلة عبر ExpressRoute أو VPN، الـ Private Endpoint هو الخيار المعتمد لأنه يعطي عنواناً داخلياً 10.x قابلاً للتوجيه ولا يكشف الخدمة للإنترنت.',
            en: 'Private Endpoint uses a private VNet IP reachable across VPN/ExpressRoute and supports disabling public access completely.',
          },
        },
      ],
    },
    {
      id: 'azure-aks-cni-pools',
      moduleId: 'azure-devops',
      number: '11.3',
      title: {
        ar: 'Azure Kubernetes Service (AKS): Azure CNI Overlay و Node Pools و Spot',
        en: 'AKS Production Architecture: Azure CNI Overlay, Node Pools & Spot',
      },
      subtitle: {
        ar: 'الفصل بين System و User Node Pools وتوفير 60% من عناوين VNet IPs عبر Azure CNI Overlay + عقد Spot.',
        en: 'Separate System vs User node pools, eliminate VNet IP exhaustion with Azure CNI Overlay, and run Spot worker pools.',
      },
      durationMin: 18,
      level: {ar: 'Azure AKS', en: 'Azure AKS'},
      optimizationImpact: {
        category: 'finops',
        metricTitle: {ar: 'استهلاك عناوين VNet IPs وتكلفة عقد العمال', en: 'VNet IP Footprint & Worker Compute Spend'},
        beforeLabel: {ar: 'Azure CNI Classic (حجز 30+ VNet IP لكل عقدة) + Pay-As-You-Go', en: 'Classic Azure CNI + Single On-Demand Pool'},
        afterLabel: {ar: 'Azure CNI Overlay + System/User Split + Spot User Pool', en: 'Azure CNI Overlay + Dedicated Spot User Pool'},
        beforeValue: '2,048 IPs · $3,900/mo',
        afterValue: '64 IPs · $1,750/mo',
        improvementBadge: {ar: 'توفير 96% من IPs و 55% من التكلفة', en: '96% Fewer VNet IPs · 55% Savings'},
        improvementPct: 55,
      },
      theoryBlocks: [
        {
          heading: {ar: 'تصميم عنقود AKS مؤسسي جاهز للتدقيق الأمني', en: 'Enterprise AKS Cluster Design Patterns'},
          body: {
            ar: 'في Azure CNI التقليدي، كانت كل عقدة تحجز 30–128 عنوان VNet IP مما يستنفد الشبكة بسرعة! يقدم Azure CNI Overlay مساحة Pod CIDR داخلية معزولة مع سرعة الشبكة الأصيلة. كما نعزل مكونات النظام (CoreDNS/Metrics) في System Node Pool محمي بـ CriticalAddonsOnly taint، ونشغل التطبيقات على User Node Pools (منها Spot للخدمات المرنة).',
            en: 'Classic Azure CNI burned massive VNet address space per node. Azure CNI Overlay assigns pods from a private overlay CIDR while preserving high performance, and isolating System vs Spot User pools protects CoreDNS from noisy workloads.',
          },
        },
      ],
      nodes: [
        {
          id: 'sys',
          label: {ar: 'System Node Pool', en: 'System Pool (Protected)'},
          sublabel: 'CoreDNS · Cilium · Metrics',
          icon: 'dns',
          x: 110,
          y: 175,
          role: {ar: 'يشغّل مكونات النظام الحساسة فقط.', en: 'Dedicated exclusively to cluster control add-ons.'},
          commonFailure: {ar: 'تطبيق عميل يستهلك الذاكرة فيُغرق CoreDNS!', en: 'App OOM starving CoreDNS on shared nodes.'},
        },
        {
          id: 'cni',
          label: {ar: 'Azure CNI Overlay', en: 'Azure CNI Overlay + Cilium'},
          sublabel: '10.244.0.0/16 Pods',
          icon: 'hub',
          x: 410,
          y: 175,
          role: {ar: 'يوفر آلاف الـ Pods دون استنزاف الـ VNet.', en: 'Scales thousands of pods without VNet IP exhaustion.'},
          commonFailure: {ar: 'عدم تفعيل Network Policy فيسمح بعبور جانبي.', en: 'Missing Cilium/Azure Network Policies.'},
        },
        {
          id: 'spot',
          label: {ar: 'User Spot Node Pool', en: 'User Pool (Spot + Autoscale)'},
          sublabel: '55%–70% Cheaper',
          icon: 'savings',
          x: 700,
          y: 175,
          role: {ar: 'يشغّل Microservices القابلة للتوسع بتكلفة منخفضة.', en: 'Runs stateless microservices at Spot discount.'},
          commonFailure: {ar: 'وضع قواعد بيانات Stateful على Spot.', en: 'Scheduling stateful DBs on evictable Spot nodes.'},
        },
      ],
      edges: [
        {id: 'e-s-c', from: 'sys', to: 'cni', label: 'Overlay Mesh'},
        {id: 'e-c-u', from: 'cni', to: 'spot', label: 'Pod Routing'},
      ],
      steps: [
        {
          id: 'az-aks-1',
          title: {ar: '1. عزل System Pool وتشغيل User Spot Pool فوق CNI Overlay', en: '1. Isolate System Pool & Scale User Spot Pool on CNI Overlay'},
          narration: {
            ar: 'تحمي علامة CriticalAddonsOnly عقد النظام من تطبيقات المستخدمين، بينما يتوسع User Spot Pool مع Cilium Overlay بدون استهلاك عناوين VNet.',
            en: 'CriticalAddonsOnly taints guard CoreDNS on the System pool while workloads autoscale onto Spot nodes over CNI Overlay.',
          },
          activeNodeIds: ['sys', 'cni', 'spot'],
          activeEdgeIds: ['e-s-c', 'e-c-u'],
          nodeStatuses: {sys: 'healthy', cni: 'healthy', spot: 'active'},
          metrics: [
            {label: {ar: 'عناوين VNet المحجوزة', en: 'VNet IPs Used'}, value: 'Only Node IPs', tone: 'nominal'},
            {label: {ar: 'وفر الحساب', en: 'Compute Savings'}, value: '55%–70%', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@aks-ops:~$',
        missionTitle: {ar: 'الاتصال بـ AKS وفحص Node Pools وتفعيل Spot Autoscaler', en: 'Manage AKS Credentials, Node Pools & Cluster Autoscaler'},
        scenarioContext: {
          ar: 'اجلب صلاحيات عنقود aks-prod-eu وافحص توزيع System/User Node Pools وتحقق من شبكة CNI Overlay.',
          en: 'Fetch kubeconfig for aks-prod-eu, list node pools, and verify CNI Overlay network profile.',
        },
        objectives: [
          {
            id: 'obj-aks-creds',
            instruction: {ar: 'اجلب بيانات اعتماد AKS عبر az aks get-credentials', en: 'Get AKS kubeconfig with az aks get-credentials'},
            hintCommand: 'az aks get-credentials -g rg-aks-prod -n aks-prod-eu',
          },
          {
            id: 'obj-aks-pools',
            instruction: {ar: 'اعرض الـ Node Pools عبر az aks nodepool list', en: 'List AKS node pools with az aks nodepool list'},
            hintCommand: 'az aks nodepool list -g rg-aks-prod --cluster-name aks-prod-eu -o table',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['az aks get-credentials', 'get-credentials'],
            marksObjective: 'obj-aks-creds',
            output: `Merged "aks-prod-eu" as current context in ~/.kube/config (AAD RBAC enabled).`,
          },
          {
            match: ['az aks nodepool list', 'nodepool list'],
            marksObjective: 'obj-aks-pools',
            output: `Name       Mode    VmSize           Count  ScaleSetPriority  PodCidr\nsystempool System  Standard_D4s_v5  3      Regular           10.244.0.0/16\nappspot    User    Standard_D8s_v5  2..12  Spot              10.244.0.0/16`,
          },
        ],
      },
      blueprint: {
        filename: 'aks-cluster.bicep',
        language: 'bicep',
        summary: {
          ar: 'بناء عنقود AKS الإنتاجي في Bicep مع Azure CNI Overlay و System/Spot Pools.',
          en: 'Production Bicep AKS template with CNI Overlay, Entra RBAC, and isolated Spot User pool.',
        },
        code: `resource aks 'Microsoft.ContainerService/managedClusters@2024-02-01' = {
  name: 'aks-prod-eu'
  location: resourceGroup().location
  identity: { type: 'SystemAssigned' }
  properties: {
    dnsPrefix: 'aks-prod-eu'
    networkProfile: {
      networkPlugin: 'azure'
      networkPluginMode: 'overlay'
      networkDataplane: 'cilium'
    }
    agentPoolProfiles: [{
      name: 'systempool'
      mode: 'System'
      vmSize: 'Standard_D4s_v5'
      nodeTaints: ['CriticalAddonsOnly=true:NoSchedule']
    }]
  }
}`,
        highlights: [
          {
            lineRange: '7-11',
            title: {ar: 'Azure CNI Overlay + Cilium Dataplane', en: 'Azure CNI Overlay + eBPF Cilium'},
            explanation: {
              ar: 'يجمع بين عدم استنزاف عناوين الـ VNet وبين سرعة Cilium eBPF في تطبيق Network Policies.',
              en: 'Combines overlay pod IP scaling with eBPF Cilium service routing and network policy enforcement.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-az-aks-1',
          question: {
            ar: 'لماذا ينبغي وضع Taint `CriticalAddonsOnly=true:NoSchedule` على System Node Pool في AKS؟',
            en: 'Why should System Node Pools in AKS carry the CriticalAddonsOnly=true:NoSchedule taint?',
          },
          options: [
            {ar: 'لمنع التطبيقات العادية من استنزاف CPU/Memory عقد النظام وحماية CoreDNS و Metrics Server', en: 'To prevent business workloads from exhausting CPU/RAM needed by CoreDNS and system controllers'},
            {ar: 'لتعطيل تسجيل الدخول عبر Entra ID', en: 'To disable Microsoft Entra ID authentication'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'إذا سقط CoreDNS بسبب Pod تطبيق يستهلك الذاكرة، تنقطع كل خدمات العنقود؛ لذلك يعزل System Node Pool للمكونات الأساسية فقط.',
            en: 'Isolating system add-ons protects DNS and cluster control loops from application memory spikes.',
          },
        },
      ],
    },
    {
      id: 'azure-pipelines-yaml-gates',
      moduleId: 'azure-devops',
      number: '11.4',
      title: {
        ar: 'Azure Pipelines YAML: القوالب، بوابات الاعتماد، و Self-Hosted Agents',
        en: 'Azure Pipelines Mastery: YAML Templates, Environments & Approval Gates',
      },
      subtitle: {
        ar: 'هيكلة خطوط Multi-Stage قابلة لإعادة الاستخدام مع Service Connections بلا أسرار وبوابات إنتاج مؤتمتة.',
        en: 'Build reusable multi-stage YAML templates, Workload Identity service connections, and automated Environment approval gates.',
      },
      durationMin: 17,
      level: {ar: 'Azure CI/CD', en: 'Azure CI/CD'},
      optimizationImpact: {
        category: 'speed',
        metricTitle: {ar: 'زمن التشغيل وتوحيد القوالب عبر 40 مستودعاً', en: 'Pipeline Runtime & Multi-Repo Maintenance'},
        beforeLabel: {ar: 'Classic UI Pipelines مكررة لكل مشروع', en: 'Manual Classic UI Pipelines per App'},
        afterLabel: {ar: 'YAML Templates مركزية + Pipeline Caching + Ephemeral Agents', en: 'Central YAML Templates + Caching + Ephemeral AKS Agents'},
        beforeValue: '19m · 40 Copies',
        afterValue: '5m · 1 Template',
        improvementBadge: {ar: 'تسريع 74% وتوحيد الحوكمة', en: '74% Faster · Single Governed Template'},
        improvementPct: 74,
      },
      theoryBlocks: [
        {
          heading: {ar: 'القوة المؤسسية في Azure Pipelines (AZ-400 Core)', en: 'Why Enterprises Standardize on Azure Pipelines YAML Templates'},
          body: {
            ar: 'عند إدارة عشرات الخدمات، نسخ YAML داخل كل مستودع كارثة صيانة. تضع القوالب الأمنية والبناء في مستودع مركزي (`resources.repositories`) وتستدعيها بـ `template: build-docker.yml@templates`. وللنشر داخل شبكات خاصة مغلقة، نضع Self-Hosted Agents (Scale Set أو KEDA-scaled Pods في AKS) ونحمي بيئة Production ببوابات Approvals + Azure Monitor Health Check.',
            en: 'Centralized template repositories enforce security scans and build standards across dozens of microservices. Environment resources enforce manual approvals, branch control checks, and automated Azure Monitor gates before production rollout.',
          },
        },
      ],
      nodes: [
        {
          id: 'repo',
          label: {ar: 'Azure Repos + Templates', en: 'YAML + Central Templates'},
          sublabel: 'Branch Policy PR',
          icon: 'account_tree',
          x: 95,
          y: 175,
          role: {ar: 'يفحص PR بسياسات Build Validation قبل الدمج.', en: 'Enforces PR build validation and template extends.'},
          commonFailure: {ar: 'السماح بالـ Force Push أو تجاوز PR checks.', en: 'Missing branch protection policies.'},
        },
        {
          id: 'agent',
          label: {ar: 'Self-Hosted AKS Agent', en: 'KEDA Self-Hosted Agents'},
          sublabel: 'Private VNet Access',
          icon: 'memory',
          x: 395,
          y: 175,
          role: {ar: 'يبني وينشر داخل Private VNet بدون كشف ACR للإنترنت.', en: 'Executes builds/deploys privately inside VNet.'},
          commonFailure: {ar: 'بقاء أدوات قديمة على Agent دائم (Snowflake Agent).', en: 'Dirty persistent state on static VM agents.'},
        },
        {
          id: 'env',
          label: {ar: 'Production Environment', en: 'Prod Environment + Gates'},
          sublabel: 'Approval + Canary 10%',
          icon: 'verified',
          x: 700,
          y: 175,
          role: {ar: 'يطلب موافقة Lead DevOps ويفحص تنبيهات Monitor.', en: 'Requires Lead approval + healthy Monitor query.'},
          commonFailure: {ar: 'نشر Staging و Production بدون Branch Control check.', en: 'Deploying feature branch straight to prod.'},
        },
      ],
      edges: [
        {id: 'e-r-a', from: 'repo', to: 'agent', label: 'Federated OIDC'},
        {id: 'e-a-e', from: 'agent', to: 'env', label: 'Approval Gate'},
      ],
      steps: [
        {
          id: 'az-pipe-1',
          title: {ar: '1. تشغيل Build على Ephemeral Agent ثم عبور بوابة الإنتاج', en: '1. Ephemeral Agent Build & Environment Gate Verification'},
          narration: {
            ar: 'يستخدم Pipeline اتصال Workload Identity (بلا كلمة سر) لسحب الأسرار والبناء على Agent خاص، ثم ينتظر موافقة بيئة الإنتاج وفحص Azure Monitor.',
            en: 'The pipeline uses a secretless Workload Identity service connection on a private agent, then clears branch checks and Monitor gates.',
          },
          activeNodeIds: ['repo', 'agent', 'env'],
          activeEdgeIds: ['e-r-a', 'e-a-e'],
          nodeStatuses: {repo: 'healthy', agent: 'active', env: 'healthy'},
          metrics: [
            {label: {ar: 'توصيل الخدمة', en: 'Service Connection'}, value: 'Workload ID (OIDC)', tone: 'nominal'},
            {label: {ar: 'بوابة الإنتاج', en: 'Env Check'}, value: 'Main Branch + Gate', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@azdo-cli:~$',
        missionTitle: {ar: 'تشغيل ومراقبة Azure Pipelines عبر Azure DevOps CLI', en: 'Run & Audit Azure YAML Pipelines with az pipelines'},
        scenarioContext: {
          ar: 'استعرض خطوط النشر المتاحة في المشروع وشغّل خط payments-prod مع فحص نتائج الـ Run.',
          en: 'List Azure Pipelines, trigger a multi-stage YAML run, and inspect job status via az pipelines CLI.',
        },
        objectives: [
          {
            id: 'obj-azp-list',
            instruction: {ar: 'اعرض خطوط النشر عبر az pipelines list', en: 'List Azure Pipelines via az pipelines list'},
            hintCommand: 'az pipelines list -o table',
          },
          {
            id: 'obj-azp-run',
            instruction: {ar: 'شغّل pipeline للفرع main عبر az pipelines run', en: 'Trigger pipeline run on main via az pipelines run'},
            hintCommand: 'az pipelines run --name payments-api-cd --branch main',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['az pipelines list'],
            marksObjective: 'obj-azp-list',
            output: `ID   Name              Status    Folder\n12   payments-api-cd   enabled   \\Production\n14   infra-bicep-core  enabled   \\Platform`,
          },
          {
            match: ['az pipelines run'],
            marksObjective: 'obj-azp-run',
            output: `Run ID: 8492 | Status: inProgress | SourceBranch: refs/heads/main\nStage Build: Succeeded (3m 12s)\nStage ProdDeploy: Waiting on Environment "production" Approval + Azure Monitor Gate.`,
          },
        ],
      },
      blueprint: {
        filename: 'azure-pipelines.yml',
        language: 'yaml',
        summary: {
          ar: 'Pipeline متعدد المراحل باستخدام Environment و Deployment Job و Caching.',
          en: 'Multi-stage Azure Pipelines YAML using Cache@2 and Environment deployment strategy.',
        },
        code: `trigger:
  branches:
    include: [main]

stages:
  - stage: Build
    jobs:
      - job: BuildAndScan
        pool: { name: 'aks-private-pool' }
        steps:
          - task: Cache@2
            inputs: { key: 'npm | "$(Agent.OS)" | package-lock.json', path: '$(Pipeline.Workspace)/.npm' }
          - task: Docker@2
            inputs: { command: 'buildAndPush', containerRegistry: 'acr-oidc-conn', repository: 'payments' }

  - stage: Production
    dependsOn: Build
    jobs:
      - deployment: DeployAKS
        environment: 'production-aks'
        strategy:
          canary:
            increments: [10, 50]`,
        highlights: [
          {
            lineRange: '11-14',
            title: {ar: 'تسريع البناء بالكاش واتصال ACR بدون كلمة سر', en: 'Cache@2 + OIDC ACR Connection'},
            explanation: {
              ar: 'يختصر وقت الاعتماديات بالكاش ويستخدم Workload Identity service connection لرفع الصورة إلى ACR.',
              en: 'Caches dependency artifacts and pushes via a secretless Workload Identity registry connection.',
            },
          },
          {
            lineRange: '19-24',
            title: {ar: 'نشر Canary متدرج عبر Environment Gates', en: 'Canary Strategy & Environment Gates'},
            explanation: {
              ar: 'يقوم بإصدار 10% ثم 50% مع فرض بوابات الاعتماد والتحقق قبل الوصول لـ 100%.',
              en: 'Enforces Environment approvals/checks before shifting canary slices of 10% and 50%.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-az-pipe-1',
          question: {
            ar: 'في Azure Pipelines، كيف تمنع أي مطور من تعديل ملف YAML داخل مستودعه لتجاوز فحوصات الأمان قبل النشر للـ Production؟',
            en: 'In Azure DevOps, how do you prevent app teams from editing their YAML pipeline to bypass security scans before Production deploy?',
          },
          options: [
            {ar: 'استخدام Required Template Check على الـ Environment/Service Connection مع `extends:`', en: 'Enforce a Required Template Check on the Production Environment / Service Connection using extends'},
            {ar: 'إخفاء ملف azure-pipelines.yml في .gitignore', en: 'Add azure-pipelines.yml to .gitignore'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'عند تفعيل Required Template Check على بيئة الإنتاج، يرفض Azure DevOps منح صلاحية النشر لأي pipeline لا يمتد (extends) من القالب الأمني المعتمد.',
            en: 'Required Template Checks block access to production Environments and Service Connections unless the run extends the approved template.',
          },
        },
      ],
    },
    {
      id: 'azure-bicep-monitor',
      moduleId: 'azure-devops',
      number: '11.5',
      title: {
        ar: 'Azure Bicep IaC الاحترافي: الوحدات، what-if، و Azure Monitor KQL',
        en: 'Azure Bicep IaC, What-If Previews & Azure Monitor KQL Alerts',
      },
      subtitle: {
        ar: 'استخدام Bicep Modules مع معاينة what-if قبل التطبيق، وكتابة استعلامات KQL في Log Analytics لضبط التنبيهات والتكلفة.',
        en: 'Modularize infrastructure with Bicep, preview blast radius with what-if, and query AKS telemetry via KQL.',
      },
      durationMin: 16,
      level: {ar: 'Azure IaC & Ops', en: 'Azure IaC & Ops'},
      optimizationImpact: {
        category: 'finops',
        metricTitle: {ar: 'منع الحذف العرضي للموارد وضبط تكلفة Log Analytics', en: 'Zero Drift Incidents & Log Analytics FinOps'},
        beforeLabel: {ar: 'تعديلات Portal + إرسال كل ContainerLogs بسعر Analytics', en: 'Portal ClickOps + Full Verbose Log Ingestion'},
        afterLabel: {ar: 'Bicep what-if Gate + Basic Logs Tier + KQL Alerts', en: 'Bicep What-If CI Gate + Basic Log Tier + KQL'},
        beforeValue: '$2,800/mo Logs',
        afterValue: '$980/mo Logs',
        improvementBadge: {ar: 'توفير 65% ومراجعة تغيير دقيقة', en: '65% Log Savings · Safe Previews'},
        improvementPct: 65,
      },
      theoryBlocks: [
        {
          heading: {ar: 'لماذا Bicep مع Terraform في مقابلات Azure؟', en: 'Bicep Strength & Azure Monitor KQL Mastery'},
          body: {
            ar: 'لغة Bicep مدعومة أصيلاً من Azure يوم إطلاق أي ميزة جديدة ولا تحتاج لإدارة ملف State خارجي لأن Azure Resource Manager يحتفظ بالحالة. تمنحك `az deployment group what-if` معاينة شاملة قبل التعديل (شبيهة بـ terraform plan)، وتتيح Kusto Query Language (KQL) في Log Analytics رصد أخطاء التطبيقات وضبط جداول Basic Logs لتوفير 65%.',
            en: 'Bicep compiles directly to ARM JSON with zero external state file to lock or corrupt, while `what-if` previews additions, modifications, and deletions before apply. Pairing Basic Log tiers with KQL alerts keeps observability costs lean.',
          },
        },
      ],
      nodes: [
        {
          id: 'bicep',
          label: {ar: 'Bicep Modules + Registry', en: 'Bicep Modules (ACR OCI)'},
          sublabel: 'Zero State File',
          icon: 'code',
          x: 100,
          y: 175,
          role: {ar: 'يصف الموارد بصياغة نظيفة وتنشر الوحدات في ACR.', en: 'Defines reusable infra modules versioned in ACR.'},
          commonFailure: {ar: 'نسيان فحص what-if فينتج حذف مورد حي.', en: 'Running Complete mode without what-if.'},
        },
        {
          id: 'arm',
          label: {ar: 'ARM Engine (what-if)', en: 'ARM Deployment Engine'},
          sublabel: 'Idempotent Apply',
          icon: 'verified',
          x: 400,
          y: 175,
          role: {ar: 'يقارن القالب مع موارد Azure الفعلية ويطبق الفرق.', en: 'Diffs live ARM resource graph and applies safely.'},
          commonFailure: {ar: 'استخدام Deployment Mode Complete بالخطأ يحذف موارد غير مذكورة.', en: 'Using Complete mode deletes unlisted resources.'},
        },
        {
          id: 'law',
          label: {ar: 'Log Analytics (KQL)', en: 'Azure Monitor & KQL'},
          sublabel: 'Alert Rules + FinOps',
          icon: 'query_stats',
          x: 700,
          y: 175,
          role: {ar: 'يحلل سطور الأخطاء بسرعة ويطلق Action Groups.', en: 'Executes KQL anomaly queries to Action Groups.'},
          commonFailure: {ar: 'جمع ContainerLogs الكامل على Analytics Tier المكلف.', en: 'Ingesting noisy debug stdout at full Analytics tier.'},
        },
      ],
      edges: [
        {id: 'e-b-a', from: 'bicep', to: 'arm', label: 'what-if -> deploy'},
        {id: 'e-a-l', from: 'arm', to: 'law', label: 'Diagnostic Settings'},
      ],
      steps: [
        {
          id: 'az-bicep-1',
          title: {ar: '1. معاينة التغييرات بـ what-if ثم مراقبة الصحة بـ KQL', en: '1. Bicep What-If Diff Preview & KQL Diagnostics'},
          narration: {
            ar: 'يتحقق CI من أثر التعديل باستخدام `az deployment group what-if` قبل التنفيذ، ثم ترسل الموارد تشخيصاتها لـ Log Analytics مع تنبيهات KQL.',
            en: 'CI gates Bicep deployments via `what-if` diff verification, then streams diagnostic logs into Log Analytics for KQL alerting.',
          },
          activeNodeIds: ['bicep', 'arm', 'law'],
          activeEdgeIds: ['e-b-a', 'e-a-l'],
          nodeStatuses: {bicep: 'healthy', arm: 'active', law: 'healthy'},
          metrics: [
            {label: {ar: 'إدارة الحالة', en: 'State Store'}, value: 'ARM Native (Zero Lock)', tone: 'nominal'},
            {label: {ar: 'توفير السجلات', en: 'Log Tier FinOps'}, value: '65% Savings', tone: 'nominal'},
          ],
        },
      ],
      terminalLab: {
        promptUser: 'devops@azure-iac:~$',
        missionTitle: {ar: 'فحص Bicep بـ what-if وتنفيذ استعلام KQL في Azure Monitor', en: 'Run Bicep What-If & Query Azure Monitor with KQL'},
        scenarioContext: {
          ar: 'تأكد من عدم حذف أي مورد عبر what-if ثم نفّذ استعلام KQL لرصد الأخطاء في Log Analytics.',
          en: 'Preview infrastructure changes with `az deployment group what-if` and run a KQL error query via `az monitor log-analytics query`.',
        },
        objectives: [
          {
            id: 'obj-bicep-whatif',
            instruction: {ar: 'نفذ معاينة التغيير عبر az deployment group what-if', en: 'Preview Bicep diff using az deployment group what-if'},
            hintCommand: 'az deployment group what-if -g rg-prod -f main.bicep',
          },
          {
            id: 'obj-az-kql',
            instruction: {ar: 'استعلم عن الأخطاء بـ KQL عبر az monitor log-analytics query', en: 'Run KQL failure query via az monitor log-analytics query'},
            hintCommand: 'az monitor log-analytics query -w law-prod-eu --analytics-query "ContainerLogV2 | where LogLevel == \'ERROR\' | summarize count() by ContainerName"',
          },
        ],
        virtualFiles: {},
        commands: [
          {
            match: ['az deployment group what-if', 'what-if'],
            marksObjective: 'obj-bicep-whatif',
            output: `Scope: /subscriptions/000/resourceGroups/rg-prod\n  + Microsoft.KeyVault/vaults/kv-prod [Add]\n  ~ Microsoft.ContainerService/managedClusters/aks-prod-eu [Modify: nodeCount 3 -> 4]\nResult: 1 to create, 1 to modify, 0 to delete.`,
          },
          {
            match: ['az monitor log-analytics query', 'log-analytics query'],
            marksObjective: 'obj-az-kql',
            output: `ContainerName      count_\ncheckout-api       38\ninventory-worker   4`,
          },
        ],
      },
      blueprint: {
        filename: 'main.bicep',
        language: 'bicep',
        summary: {
          ar: 'قالب Bicep نظيف مع Decorators للتحقق، ووحدة Log Analytics بميزانية Daily Cap.',
          en: 'Production Bicep template with parameter validation and FinOps Log Analytics daily cap.',
        },
        code: `@allowed(['dev', 'staging', 'prod'])
param env string = 'prod'

resource logWorkspace 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'law-\${env}-platform'
  location: resourceGroup().location
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
    workspaceCapping: {
      dailyQuotaGb: env == 'prod' ? 50 : 5
    }
  }
}`,
        highlights: [
          {
            lineRange: '8-12',
            title: {ar: 'سقف استهلاك يومي (Daily Cap) لمنع انفجار الفاتورة', en: 'FinOps Daily Ingestion Cap & 30d Retention'},
            explanation: {
              ar: 'يضع حداً يومياً صارماً لحجم السجلات في البيئات غير الإنتاجية و30 يوماً للاحتفاظ المجاني/القياسي.',
              en: 'Prevents runaway debug log loops in staging/dev from generating surprise Log Analytics bills.',
            },
          },
        ],
      },
      quiz: [
        {
          id: 'q-az-bicep-1',
          question: {
            ar: 'ما الخطر الشديد عند تشغيل `az deployment group create --mode Complete` بدل `Incremental` بدون فحص `what-if`؟',
            en: 'What risk occurs when running `az deployment group create --mode Complete` instead of Incremental without `what-if`?',
          },
          options: [
            {ar: 'يحذف ARM أي موارد موجودة في نفس Resource Group غير مذكورة في ملف Bicep الحالي', en: 'ARM deletes any pre-existing resources in the Resource Group not declared in the template'},
            {ar: 'يوقف الاشتراك السحابي بالكامل', en: 'It suspends the entire Azure subscription'},
          ],
          correctIndex: 0,
          explanation: {
            ar: 'الوضع Complete يعتبر القالب المرجع الحصري للـ Resource Group بأكمله، فيحذف أي موارد أخرى فيه لم تُذكر داخل الملف.',
            en: 'Complete mode treats the deployment as authoritative for the entire Resource Group and deletes unlisted resources.',
          },
        },
      ],
    },
  ],
};

import {DevOpsModule} from '../models/devops.model';

export const CURRICULUM_PART_2: DevOpsModule[] = [
  {
    id: 'kubernetes-gitops',
    order: '05',
    title: {
      ar: 'Kubernetes و Helm و GitOps',
      en: 'Kubernetes, Autoscaling & GitOps',
    },
    summary: {
      ar: 'افهم حلقة التحكم Control Plane، توجيه الترافيك عبر Service/Ingress، وفحوصات الصحة و ArgoCD.',
      en: 'Master the Kubernetes Control Loop, Services/Ingress routing, Readiness Probes, HPA, and ArgoCD GitOps.',
    },
    lessons: [
      {
        id: 'k8s-control-loop',
        moduleId: 'kubernetes-gitops',
        number: '05.1',
        title: {
          ar: 'معمارية Control Plane ودورة حياة الـ Pod',
          en: 'Control Plane Architecture & Pod Scheduling',
        },
        subtitle: {
          ar: 'كيف يحافظ Kubernetes دائماً على تطابق الحالة الفعلية مع الحالة المطلوبة في YAML.',
          en: 'How API Server, etcd, Scheduler, and kubelet reconcile desired state continuously.',
        },
        durationMin: 16,
        level: {ar: 'جوهري للوظيفة', en: 'Job-Critical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'نموذج التصريح والمصالحة (Declarative Reconciliation Loop)',
              en: 'The Declarative Reconciliation Loop',
            },
            body: {
              ar: 'عندما تطبق kubectl apply، أنت لا تأمر الخوادم مباشرة؛ بل تكتب "أريد 3 نسخ" في etcd عبر API Server. يقوم Scheduler باختيار أفضل Node متاح، ويدير kubelet تشغيل الحاوية عبر containerd. إذا مات Pod، يكتشف Controller الفرق ويعوضه فوراً.',
              en: 'kubectl apply writes desired state into etcd via the API Server. The Scheduler binds Pods to Worker Nodes with enough CPU/RAM, and kubelet instructs containerd to start containers. Controllers constantly heal any drift.',
            },
          },
        ],
        nodes: [
          {
            id: 'apiserver',
            label: {ar: 'خادم kube-apiserver', en: 'kube-apiserver'},
            sublabel: 'REST + AuthN/Z',
            icon: 'api',
            x: 110,
            y: 180,
            role: {
              ar: 'البوابة الوحيدة للـ Cluster؛ يتحقق من الهوية والصلاحيات ويحفظ الحالة في etcd.',
              en: 'Sole entry point to cluster state; authenticates requests and persists objects to etcd.',
            },
            commonFailure: {
              ar: 'عدم استجابة API Server يعطل أوامر kubectl لكن الـ Pods العاملة تستمر بالعمل.',
              en: 'API Server overload blocks kubectl while existing workloads keep serving.',
            },
          },
          {
            id: 'etcd',
            label: {ar: 'قاعدة البيانات etcd', en: 'etcd Key-Value Store'},
            sublabel: 'Raft Consensus',
            icon: 'storage',
            x: 340,
            y: 85,
            role: {
              ar: 'تخزين موزع سريع يحفظ كامل حالة الـ Cluster بشكل مشفر.',
              en: 'Strongly consistent Raft store holding all Kubernetes cluster objects.',
            },
            commonFailure: {
              ar: 'بطء القرص (IOPS) يسبب فقدان Leader في etcd وانهيار استقرار الـ Control Plane.',
              en: 'Slow SSD disk fsync latency causing Raft leader elections.',
            },
          },
          {
            id: 'scheduler',
            label: {ar: 'المجدول kube-scheduler', en: 'kube-scheduler'},
            sublabel: 'CPU/RAM Fit',
            icon: 'schedule',
            x: 340,
            y: 270,
            role: {
              ar: 'يفحص الـ Pods المعلقة (Pending) ويختار أفضل Worker Node حسب requests و taints.',
              en: 'Evaluates resource requests, node affinity, and taints to assign Pending pods.',
            },
            commonFailure: {
              ar: 'بقاء الـ Pod في حالة Pending بسبب نقص الموارد أو Taints غير متوافقة.',
              en: 'Pods stuck Pending due to Insufficient cpu/memory.',
            },
          },
          {
            id: 'kubelet',
            label: {ar: 'العميل kubelet (Worker)', en: 'Worker Node kubelet'},
            sublabel: 'containerd + Pods',
            icon: 'deployed_code',
            x: 680,
            y: 180,
            role: {
              ar: 'يتابع التغييرات، يسحب الصورة، ينشئ الـ Pod، ويرسل الحالة لـ API Server.',
              en: 'Watches assigned pods, pulls images via containerd, and runs health probes.',
            },
            commonFailure: {
              ar: 'نفاد مساحة القرص في الـ Node (DiskPressure) فيرفض kubelet تشغيل Pods جديدة.',
              en: 'Node DiskPressure taint evicting pods.',
            },
          },
        ],
        edges: [
          {id: 'e-api-etcd', from: 'apiserver', to: 'etcd', label: 'Persist Desired State'},
          {id: 'e-api-sch', from: 'apiserver', to: 'scheduler', label: 'Watch Unscheduled'},
          {id: 'e-sch-kub', from: 'scheduler', to: 'kubelet', label: 'Bind Node'},
          {id: 'e-api-kub', from: 'apiserver', to: 'kubelet', label: 'Status Sync'},
        ],
        steps: [
          {
            id: 'k1',
            title: {ar: '1. حفظ الحالة المطلوبة في etcd', en: '1. Persist Desired Deployment to etcd'},
            narration: {
              ar: 'يستقبل kube-apiserver ملف Deployment (replicas: 3) ويتحقق من الصلاحيات ثم يحفظه في etcd.',
              en: 'kube-apiserver validates YAML schema and RBAC permissions, then writes the Deployment to etcd.',
            },
            activeNodeIds: ['apiserver', 'etcd'],
            activeEdgeIds: ['e-api-etcd'],
            nodeStatuses: {apiserver: 'active', etcd: 'healthy', scheduler: 'idle', kubelet: 'idle'},
            metrics: [
              {label: {ar: 'المطلوب', en: 'Desired'}, value: '3 Pods', tone: 'neutral'},
              {label: {ar: 'المجدول', en: 'Scheduled'}, value: '0 / 3 (Pending)', tone: 'warning'},
            ],
          },
          {
            id: 'k2',
            title: {ar: '2. اختيار العقدة عبر kube-scheduler', en: '2. Schedule Pods onto Worker Nodes'},
            narration: {
              ar: 'يلاحظ kube-scheduler وجود 3 Pods بدون Node، فيطابق requests: 256Mi مع العقد المتاحة.',
              en: 'kube-scheduler filters nodes with available CPU/memory and binds the 3 pods.',
            },
            activeNodeIds: ['scheduler', 'kubelet'],
            activeEdgeIds: ['e-api-sch', 'e-sch-kub'],
            nodeStatuses: {apiserver: 'healthy', etcd: 'healthy', scheduler: 'active', kubelet: 'active'},
            metrics: [
              {label: {ar: 'المجدول', en: 'Scheduled'}, value: '3 / 3 Bound', tone: 'nominal'},
              {label: {ar: 'الحالة', en: 'Phase'}, value: 'ContainerCreating', tone: 'warning'},
            ],
          },
          {
            id: 'k3',
            title: {ar: '3. تشغيل الحاويات والمصالحة المستمرة', en: '3. Kubelet Starts Containers & Watches Health'},
            narration: {
              ar: 'يسحب kubelet الصورة عبر containerd ويشغل الـ Pods، وإذا انهار أحدها يُعاد تشغيله تلقائياً.',
              en: 'kubelet pulls the digest via containerd, starts the pods, and reports Running state back to API Server.',
            },
            activeNodeIds: ['kubelet', 'apiserver'],
            activeEdgeIds: ['e-api-kub'],
            nodeStatuses: {apiserver: 'healthy', etcd: 'healthy', scheduler: 'healthy', kubelet: 'healthy'},
            metrics: [
              {label: {ar: 'الجاهزية', en: 'Ready'}, value: '3 / 3 Running', tone: 'nominal'},
              {label: {ar: 'الانحراف', en: 'Drift'}, value: '0', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@eks-prod:~$',
          missionTitle: {ar: 'فحص Pods عالقة وتشخيص الأحداث', en: 'Inspect Pod State & Control Plane Events'},
          scenarioContext: {
            ar: 'تحقق من الـ Pods في namespace production وافحص تفاصيل Pod متعطل بـ kubectl describe.',
            en: 'List pods in production namespace and inspect events with kubectl describe.',
          },
          objectives: [
            {
              id: 'obj-kget',
              instruction: {ar: 'اعرض كل الـ Pods في namespace production', en: 'List pods in production namespace'},
              hintCommand: 'kubectl get pods -n production',
            },
            {
              id: 'obj-kdesc',
              instruction: {ar: 'افحص تفاصيل الـ Pod لمعرفة سبب التحذير', en: 'Describe pod to inspect events'},
              hintCommand: 'kubectl describe pod api-7d9f8c-x2k9p -n production',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['kubectl get pods -n production', 'kubectl get pods', 'k get pods'],
              marksObjective: 'obj-kget',
              output: `NAME                       READY   STATUS    RESTARTS   AGE\napi-7d9f8c-x2k9p           1/1     Running   0          4m\napi-7d9f8c-m9q1z           1/1     Running   0          4m`,
            },
            {
              match: ['kubectl describe pod api-7d9f8c-x2k9p -n production', 'kubectl describe pod'],
              marksObjective: 'obj-kdesc',
              output: `Name:         api-7d9f8c-x2k9p\nNamespace:    production\nNode:         ip-10-0-12-44.ec2.internal\nStatus:       Running\nEvents:\n  Type    Reason     Age    From               Message\n  ----    ------     ----   ----               -------\n  Normal  Scheduled  4m12s  default-scheduler  Successfully assigned production/api-7d9f8c-x2k9p\n  Normal  Pulled     4m10s  kubelet            Container image already present on machine\n  Normal  Started    4m09s  kubelet            Started container api`,
            },
          ],
        },
        blueprint: {
          filename: 'deployment.yaml',
          language: 'yaml',
          summary: {
            ar: 'ملف Kubernetes Deployment مكتمل بحدود الموارد (Requests/Limits) ومؤمن عن root.',
            en: 'Production Deployment manifest with explicit resource requests/limits and non-root securityContext.',
          },
          code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: orders-api
  template:
    metadata:
      labels:
        app: orders-api
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
      containers:
        - name: api
          image: ghcr.io/acme/orders:8f2c19a
          ports:
            - containerPort: 8080
          resources:
            requests:
              cpu: "250m"
              memory: "256Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"`,
          highlights: [
            {
              lineRange: '24–30',
              title: {ar: 'Requests مقابل Limits', en: 'Requests vs Limits'},
              explanation: {
                ar: 'requests تُستخدم للجدولة (Scheduling)، أما memory limit فتمنع استنزاف السيرفر (تطلق OOMKill عند تجاوزها).',
                en: 'Requests reserve capacity for scheduling; Memory limits enforce hard cgroup caps.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-k1',
            question: {
              ar: 'ماذا يحدث عندما يستهلك Pod ذاكرة تتجاوز resources.limits.memory؟',
              en: 'What happens when a container exceeds resources.limits.memory?',
            },
            options: [
              {ar: 'تتم إبطاء سرعة الـ CPU فقط (Throttling)', en: 'The container is merely throttled'},
              {ar: 'يقتل الـ Kernel الحاوية فوراً بـ OOMKilled (Exit 137)', en: 'The kernel OOM-kills the container (OOMKilled / Exit 137)'},
            ],
            correctIndex: 1,
            explanation: {
              ar: 'الـ CPU قابل للانضغاط (Throttled)، أما الذاكرة غير قابلة للانضغاط فإذا تجاوزتها الحاوية تُقتل بـ OOMKilled.',
              en: 'CPU is compressible (throttled), whereas memory is incompressible and triggers OOMKilled when exceeded.',
            },
          },
        ],
      },
      {
        id: 'k8s-services-ingress',
        moduleId: 'kubernetes-gitops',
        number: '05.2',
        title: {
          ar: 'الشبكات داخل Kubernetes: Service و CoreDNS و Ingress',
          en: 'Kubernetes Networking: Service, CoreDNS & Ingress',
        },
        subtitle: {
          ar: 'عناوين IP الخاصة بالـ Pods متغيرة دائماً؛ تعلّم كيف يثبّت Service والـ Ingress مسار الترافيك.',
          en: 'Pod IPs are ephemeral—see how Ingress, CoreDNS, and ClusterIP Services route traffic reliably.',
        },
        durationMin: 15,
        level: {ar: 'جوهري للوظيفة', en: 'Job-Critical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'كيف تصل الطلبات الخارجية إلى Pod يتغير IP تبعه كل ساعة؟',
              en: 'Routing external HTTPS traffic to ephemeral Pods',
            },
            body: {
              ar: 'الـ Pods تموت وتُبعث بعناوين IP جديدة، لذا لا تتصل بـ IP الـ Pod أبداً! الـ Service يجمع الـ Pods المطابقة لـ Label selector خلف IP ثابت ويسجلها في CoreDNS. والـ Ingress يستقبل طلبات HTTP/HTTPS الخارجية ويوجهها حسب الدومين والمسار.',
              en: 'Never hardcode Pod IPs. A Service provides a stable virtual ClusterIP and DNS entry via label selectors, dynamically updating Endpoints as Pods scale. Ingress terminates external HTTPS and routes paths to Services.',
            },
          },
        ],
        nodes: [
          {
            id: 'ingress',
            label: {ar: 'وحدة Ingress Controller', en: 'Ingress Controller'},
            sublabel: 'TLS + Host Routing',
            icon: 'public',
            x: 110,
            y: 180,
            role: {
              ar: 'يقرأ قواعد Ingress ويوجه api.shop.io إلى Service المطلوب.',
              en: 'Terminates HTTPS and routes host/path rules to backend Kubernetes Services.',
            },
            commonFailure: {
              ar: 'خطأ 503/404 عند عدم تطابق ingressClassName أو اسم الـ Service.',
              en: '404/503 when Ingress points to wrong serviceName or port.',
            },
          },
          {
            id: 'service',
            label: {ar: 'خدمة ClusterIP Service', en: 'ClusterIP Service'},
            sublabel: 'orders-svc :80→8080',
            icon: 'hub',
            x: 380,
            y: 180,
            role: {
              ar: 'يوزع الاتصال عبر kube-proxy (iptables/IPVS) على كل Endpoints الجاهزة.',
              en: 'Stable virtual IP balancing requests across ready Pod endpoints.',
            },
            commonFailure: {
              ar: 'قائمة Endpoints فارغة لأن selector لا يطابق labels الـ Pod!',
              en: 'Empty Endpoints list due to mismatched selector labels.',
            },
          },
          {
            id: 'pod1',
            label: {ar: 'Pod #1 (Ready)', en: 'Pod #1 (Ready)'},
            sublabel: '10.244.1.8:8080',
            icon: 'view_in_ar',
            x: 680,
            y: 95,
            role: {
              ar: 'يستقبل الطلبات لأن Readiness Probe نجح.',
              en: 'Included in Service Endpoints because Readiness Probe passes.',
            },
            commonFailure: {
              ar: 'إزالته من الـ Service تلقائياً فور فشل Readiness Probe.',
              en: 'Removed from Endpoints automatically when Readiness fails.',
            },
          },
          {
            id: 'pod2',
            label: {ar: 'Pod #2 (Ready)', en: 'Pod #2 (Ready)'},
            sublabel: '10.244.2.14:8080',
            icon: 'view_in_ar',
            x: 680,
            y: 265,
            role: {
              ar: 'نسخة ثانية على Worker Node آخر لتوفير التوافر العالي HA.',
              en: 'Replica scheduled on a second node for high availability.',
            },
            commonFailure: {
              ar: 'عدم ضبط targetPort بمطابقة containerPort.',
              en: 'Service targetPort mismatching containerPort.',
            },
          },
        ],
        edges: [
          {id: 'e-in-sv', from: 'ingress', to: 'service', label: 'orders-svc:80'},
          {id: 'e-sv-p1', from: 'service', to: 'pod1', label: 'targetPort :8080'},
          {id: 'e-sv-p2', from: 'service', to: 'pod2', label: 'targetPort :8080'},
        ],
        steps: [
          {
            id: 'ks-1',
            title: {ar: '1. مطابقة الـ Host والمسار في Ingress', en: '1. Ingress Matches Host & Path'},
            narration: {
              ar: 'يستقبل Ingress طلب https://api.shop.io/orders، يفك تشفير TLS، ويرسله إلى orders-svc:80.',
              en: 'Ingress terminates TLS for api.shop.io and routes /orders to orders-svc port 80.',
            },
            activeNodeIds: ['ingress', 'service'],
            activeEdgeIds: ['e-in-sv'],
            nodeStatuses: {ingress: 'active', service: 'active', pod1: 'healthy', pod2: 'healthy'},
            metrics: [
              {label: {ar: 'Endpoints الجاهزة', en: 'Ready Endpoints'}, value: '2', tone: 'nominal'},
              {label: {ar: 'الاسم الداخلي', en: 'CoreDNS'}, value: 'orders-svc.prod.svc', tone: 'neutral'},
            ],
          },
          {
            id: 'ks-2',
            title: {ar: '2. التوزيع على الـ Pods عبر kube-proxy', en: '2. Load Balance to Healthy Endpoints'},
            narration: {
              ar: 'يحول الـ Service المنفذ 80 إلى targetPort 8080 على Pod #1 و Pod #2 بالتناوب.',
              en: 'Service maps port 80 → targetPort 8080 across both ready Pod IPs.',
            },
            activeNodeIds: ['service', 'pod1', 'pod2'],
            activeEdgeIds: ['e-sv-p1', 'e-sv-p2'],
            nodeStatuses: {ingress: 'healthy', service: 'healthy', pod1: 'healthy', pod2: 'healthy'},
            metrics: [
              {label: {ar: 'حالة HTTP', en: 'Response'}, value: '200 OK', tone: 'nominal'},
              {label: {ar: 'انقطاع أثناء التوسع', en: 'Dropped Calls'}, value: '0', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@eks-prod:~$',
          missionTitle: {ar: 'فحص Services و Endpoints في Kubernetes', en: 'Verify Service Selectors & Endpoints'},
          scenarioContext: {
            ar: 'تأكد أن الخدمة orders-svc مرتبطة بالـ Pods الصحيحة عبر فحص endpoints.',
            en: 'Confirm orders-svc maps to live Pod IPs and inspect Ingress routes.',
          },
          objectives: [
            {
              id: 'obj-ep',
              instruction: {ar: 'تحقق من وجود Endpoints للخدمة orders-svc', en: 'Check Service endpoints with kubectl get endpoints'},
              hintCommand: 'kubectl get endpoints orders-svc -n production',
            },
            {
              id: 'obj-ing',
              instruction: {ar: 'اعرض قواعد Ingress الحالية', en: 'List Ingress routes'},
              hintCommand: 'kubectl get ingress -n production',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['kubectl get endpoints orders-svc -n production', 'kubectl get endpoints', 'kubectl get ep'],
              marksObjective: 'obj-ep',
              output: `NAME         ENDPOINTS                         AGE\norders-svc   10.244.1.8:8080,10.244.2.14:8080   12d`,
            },
            {
              match: ['kubectl get ingress -n production', 'kubectl get ingress', 'kubectl get ing'],
              marksObjective: 'obj-ing',
              output: `NAME         CLASS   HOSTS          ADDRESS          PORTS     AGE\norders-ing   nginx   api.shop.io    52.18.90.14      80, 443   12d`,
            },
          ],
        },
        blueprint: {
          filename: 'service-ingress.yaml',
          language: 'yaml',
          summary: {
            ar: 'ربط Service و Ingress مع شهادة TLS تلقائية عبر cert-manager.',
            en: 'ClusterIP Service paired with TLS-enabled Ingress manifest.',
          },
          code: `apiVersion: v1
kind: Service
metadata:
  name: orders-svc
  namespace: production
spec:
  selector:
    app: orders-api
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: orders-ing
  namespace: production
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: nginx
  tls:
    - hosts: [api.shop.io]
      secretName: api-shop-tls
  rules:
    - host: api.shop.io
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: orders-svc
                port:
                  number: 80`,
          highlights: [
            {
              lineRange: '7–11',
              title: {ar: 'تطابق Selector و targetPort', en: 'Selector & TargetPort Alignment'},
              explanation: {
                ar: 'أكثر خطأ شيوعاً هو اختلاف label في Service selector عن template.metadata.labels في الـ Deployment.',
                en: 'If selector labels do not match Pod labels exactly, Endpoints stay empty and Ingress returns 503.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-ks-1',
            question: {
              ar: 'نفذت kubectl get endpoints orders-svc ووجدت النتيجة <none> رغم أن الـ Pods تعمل! ما السبب الغالب؟',
              en: 'kubectl get endpoints returns <none> even though Pods are Running. What is the most likely cause?',
            },
            options: [
              {ar: 'عدم تطابق spec.selector في الـ Service مع labels الـ Pods (أو فشل Readiness Probe)', en: 'Service selector labels do not match Pod labels (or Pods fail Readiness Probe)'},
              {ar: 'انتهاء مساحة القرص في etcd', en: 'etcd disk is full'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'الـ Endpoints تُضاف فقط للـ Pods التي تطابق الـ Selector وتجتاز الـ Readiness Probe بنجاح.',
              en: 'Endpoints only include Pods whose labels match the Service selector and whose Readiness Probe passes.',
            },
          },
        ],
      },
      {
        id: 'k8s-probes-hpa-gitops',
        moduleId: 'kubernetes-gitops',
        number: '05.3',
        title: {
          ar: 'Probes والتوسع التلقائي HPA و GitOps (ArgoCD)',
          en: 'Probes, HPA Autoscaling & ArgoCD GitOps',
        },
        subtitle: {
          ar: 'منع إرسال الترافيك قبل الجاهزية، وتوسيع الـ Pods تلقائياً مع الحفاظ على مزامنة Git.',
          en: 'Separate Readiness from Liveness probes, autoscale replicas with HPA, and sync clusters via ArgoCD.',
        },
        durationMin: 15,
        level: {ar: 'متقدم للإنتاج', en: 'Production Mastery'},
        theoryBlocks: [
          {
            heading: {
              ar: 'الفرق الحاسم: Readiness Probe vs Liveness Probe',
              en: 'Readiness vs Liveness Probes (and a classic outage trap)',
            },
            body: {
              ar: 'Readiness يسأل: هل الـ Pod جاهز لاستقبال الترافيك؟ إذا فشل، يخرجه الـ Service من التوزيع فقط دون قتله. Liveness يسأل: هل العملية ماتت/علقت؟ إذا فشل، يعيد kubelet تشغيل الحاوية. فخ قاتل: لا تفحص قاعدة البيانات داخل Liveness! لأن لو القاعدة بطيئة سيعيد Kubernetes قتل كل الـ Pods في نفس اللحظة!',
              en: 'Readiness gates traffic routing (removes pod from Endpoints on failure). Liveness triggers container restarts when deadlocked. Critical trap: never check external DB health inside Liveness, or a momentary DB blip restarts every pod simultaneously!',
            },
          },
        ],
        nodes: [
          {
            id: 'gitrepo',
            label: {ar: 'مستودع GitOps', en: 'GitOps Config Repo'},
            sublabel: 'Helm / Kustomize',
            icon: 'source',
            x: 100,
            y: 180,
            role: {
              ar: 'يحتوي ملفات Kubernetes/Helm لكل بيئة؛ لا أحد ينفذ kubectl apply يدوياً على الإنتاج.',
              en: 'Single source of truth for Helm charts and manifests; zero manual kubectl apply.',
            },
            commonFailure: {
              ar: 'تعديل يدوي بـ kubectl edit يختفي فور مزامنة ArgoCD (Self-Heal).',
              en: 'Manual hotfixes overwritten by ArgoCD auto-sync.',
            },
          },
          {
            id: 'argocd',
            label: {ar: 'محرك ArgoCD', en: 'ArgoCD Controller'},
            sublabel: 'Pull-Based Sync',
            icon: 'sync',
            x: 370,
            y: 180,
            role: {
              ar: 'يراقب Git ويطبق التغييرات داخل الـ Cluster بنظام Pull الآمن دون كشف مفاتيح الـ Cluster للخارج.',
              en: 'Continuously compares Git desired state vs live cluster state and reconciles diffs.',
            },
            commonFailure: {
              ar: 'حالة OutOfSync عند فشل تنسيق YAML أو تعارض Resource.',
              en: 'OutOfSync status from invalid Helm template values.',
            },
          },
          {
            id: 'hpa',
            label: {ar: 'موسع Pods التلقائي HPA', en: 'HPA Autoscaler'},
            sublabel: 'Min 3 → Max 15',
            icon: 'trending_up',
            x: 680,
            y: 180,
            role: {
              ar: 'يزيد عدد الـ Pods تلقائياً عندما يتجاوز استهلاك CPU مثلاً 70%.',
              en: 'Reads Metrics Server every 15s and scales Deployment replicas to absorb load.',
            },
            commonFailure: {
              ar: 'فشل HPA في العمل إذا نسيت تعريف resources.requests.cpu.',
              en: 'HPA reports <unknown> CPU utilization if Pod requests.cpu is omitted.',
            },
          },
        ],
        edges: [
          {id: 'e-g-ar', from: 'gitrepo', to: 'argocd', label: 'Poll / Webhook'},
          {id: 'e-ar-hp', from: 'argocd', to: 'hpa', label: 'Sync Manifests'},
        ],
        steps: [
          {
            id: 'go-1',
            title: {ar: '1. مزامنة GitOps عبر ArgoCD', en: '1. ArgoCD Reconciles Git State'},
            narration: {
              ar: 'يتم دمج تعديل جديد في مستودع GitOps، فيكتشفه ArgoCD ويحدث Deployment و HPA تلقائياً.',
              en: 'PR merges image tag 8f2c19a in GitOps repo; ArgoCD detects diff and syncs Deployment + HPA.',
            },
            activeNodeIds: ['gitrepo', 'argocd'],
            activeEdgeIds: ['e-g-ar'],
            nodeStatuses: {gitrepo: 'healthy', argocd: 'active', hpa: 'idle'},
            metrics: [
              {label: {ar: 'حالة المزامنة', en: 'Sync Status'}, value: 'Synced', tone: 'nominal'},
              {label: {ar: 'تغطية GitOps', en: 'Drift'}, value: '0 diffs', tone: 'nominal'},
            ],
          },
          {
            id: 'go-2',
            title: {ar: '2. توسع HPA تحت ضغط الزيارات', en: '2. HPA Scales Out Under CPU Spike'},
            narration: {
              ar: 'يرتفع CPU الـ Pods إلى 84% (أعلى من هدف 70%)، فيرفع HPA النسخ من 3 إلى 6؛ وكل Pod جديد لا يستقبل ترافيك إلا بعد نجاح Readiness Probe.',
              en: 'CPU reaches 84% (>70% target); HPA scales replicas from 3 to 6. Readiness Probe guards traffic until warm.',
            },
            activeNodeIds: ['argocd', 'hpa'],
            activeEdgeIds: ['e-ar-hp'],
            nodeStatuses: {gitrepo: 'healthy', argocd: 'healthy', hpa: 'healthy'},
            metrics: [
              {label: {ar: 'متوسط CPU', en: 'CPU Avg'}, value: '84% → 51%', tone: 'nominal'},
              {label: {ar: 'عدد النسخ', en: 'Replicas'}, value: '3 → 6 Active', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@eks-prod:~$',
          missionTitle: {ar: 'مراقبة HPA وحالة مزامنة ArgoCD', en: 'Inspect HPA Metrics & ArgoCD Sync'},
          scenarioContext: {
            ar: 'تحقق من نسبة استهلاك HPA وعدد الـ Pods الفعلي، ثم راقب تطبيق ArgoCD.',
            en: 'Inspect HPA scaling targets and check ArgoCD application sync status.',
          },
          objectives: [
            {
              id: 'obj-hpa',
              instruction: {ar: 'اعرض حالة HPA بـ kubectl get hpa', en: 'Check HPA targets and replica count'},
              hintCommand: 'kubectl get hpa -n production',
            },
            {
              id: 'obj-argo',
              instruction: {ar: 'تحقق من حالة التطبيق في ArgoCD', en: 'Check ArgoCD app sync status'},
              hintCommand: 'argocd app get orders-api',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['kubectl get hpa -n production', 'kubectl get hpa'],
              marksObjective: 'obj-hpa',
              output: `NAME         REFERENCE               TARGETS   MINPODS   MAXPODS   REPLICAS   AGE\norders-hpa   Deployment/orders-api   51%/70%   3         15        6          24d`,
            },
            {
              match: ['argocd app get orders-api', 'argocd app list'],
              marksObjective: 'obj-argo',
              output: `Name:               orders-api\nSync Status:        Synced to main (91a4b2c)\nHealth Status:      Healthy`,
            },
          ],
        },
        blueprint: {
          filename: 'probes-hpa.yaml',
          language: 'yaml',
          summary: {
            ar: 'إعدادات Probes الصحيحة و HorizontalPodAutoscaler الجاهز للإنتاج.',
            en: 'Safe Readiness/Liveness probes paired with HorizontalPodAutoscaler.',
          },
          code: `readinessProbe:
  httpGet:
    path: /health/ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5
livenessProbe:
  httpGet:
    path: /health/live
    port: 8080
  initialDelaySeconds: 15
  periodSeconds: 20
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
  minReplicas: 3
  maxReplicas: 15
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70`,
          highlights: [
            {
              lineRange: '1–12',
              title: {ar: 'فصل مسار Ready عن Live', en: 'Decouple /ready from /live'},
              explanation: {
                ar: '/health/ready يفحص الجاهزية لاستقبال الترافيك، أما /health/live فيتأكد فقط أن Event Loop العملية لا يزال حياً.',
                en: '/ready checks dependencies; /live checks only internal process liveness to prevent cascading restarts.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-go-1',
            question: {
              ar: 'لماذا يُفضّل استخدام ArgoCD (Pull-based GitOps) عن تنفيذ kubectl apply مباشرة من CI؟',
              en: 'Why do teams prefer pull-based GitOps (ArgoCD) over running kubectl apply directly from CI?',
            },
            options: [
              {ar: 'يكتشف الانحراف اليدوي (Drift) ويعالجه تلقائياً ولا يحتاج لمنح CI مفاتيح وصول دائمة للـ Cluster', en: 'It auto-heals configuration drift and avoids exposing cluster admin credentials to external CI'},
              {ar: 'لأن ArgoCD يغني عن بناء صور Docker', en: 'Because ArgoCD eliminates Docker image builds'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'ArgoCD يعمل داخل الـ Cluster نفسه ويسحب من Git ويصحح أي تعديل يدوي غير موثق تلقائياً.',
              en: 'ArgoCD pulls from Git inside the cluster boundary, tightening security and enforcing continuous drift reconciliation.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'iac-terraform-ansible',
    order: '06',
    title: {
      ar: 'البنية التحتية ككود: Terraform و Ansible',
      en: 'Infrastructure as Code: Terraform & Ansible',
    },
    summary: {
      ar: 'بناء السحابة بكود قابل للمراجعة، إدارة ملفات State وقفلها، وتهيئة السيرفرات بـ Ansible.',
      en: 'Provision cloud resources declaratively with Terraform Remote State and configure hosts idempotently with Ansible.',
    },
    lessons: [
      {
        id: 'terraform-state-dag',
        moduleId: 'iac-terraform-ansible',
        number: '06.1',
        title: {
          ar: 'دورة حياة Terraform و Remote State Locking',
          en: 'Terraform Plan/Apply Lifecycle & Remote State Locking',
        },
        subtitle: {
          ar: 'لماذا لا تشتغل بدون Remote State Lock، وكيف تكتشف تعديل زميلك اليدوي في Console.',
          en: 'Prevent concurrent state corruption with remote locking and catch manual cloud console drift.',
        },
        durationMin: 15,
        level: {ar: 'جوهري للوظيفة', en: 'Job-Critical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'مقارنة Terraform بـ State، وخطر التعديل المتزامن',
              en: 'How Terraform State & Locking Prevent Infrastructure Corruption',
            },
            body: {
              ar: 'Terraform يحتفظ بخريطة تربط الكود بالموارد الحقيقية في ملف terraform.tfstate. عند تشغيل terraform plan يقارن 3 أشياء: الكود (.tf)، وملف State، والواقع في السحابة. يجب حفظ State في S3/GCS مع قفل (Lock) لمنع مهندسَين من تشغيل apply في نفس اللحظة.',
              en: 'Terraform maps HCL blocks to real cloud IDs in terraform.tfstate. Always store state in an encrypted remote backend with locking (S3 + lockfile/DynamoDB) so two engineers cannot mutate the same resource concurrently.',
            },
          },
        ],
        nodes: [
          {
            id: 'hcl',
            label: {ar: 'كود Terraform HCL', en: 'Terraform HCL Code'},
            sublabel: 'main.tf + modules/',
            icon: 'code',
            x: 110,
            y: 180,
            role: {
              ar: 'يعرّف الموارد المطلوبة (VPC, EKS, RDS) بشكل تصريحي ومقسم لوحدات Modules.',
              en: 'Declarative infrastructure blueprints organized into reusable modules.',
            },
            commonFailure: {
              ar: 'نسخ نفس الكود 5 مرات بدل إنشاء Module مشترك.',
              en: 'Copy-pasting environment blocks instead of parameterizing modules.',
            },
          },
          {
            id: 'state',
            label: {ar: 'خلفية State والقفل', en: 'Remote State & Lock'},
            sublabel: 'S3 + State Lock',
            icon: 'lock',
            x: 390,
            y: 180,
            role: {
              ar: 'يحفظ الـ State مشفراً ويمنع تشغيل apply متزامن قد يتلف الموارد.',
              en: 'Encrypted remote state storage with atomic lock acquisition during plan/apply.',
            },
            commonFailure: {
              ar: 'حفظ tfstate محلياً على لابتوب مهندس واحد أو رفعه لـ Git.',
              en: 'Leaving local tfstate on one laptop so teammates recreate duplicate infra.',
            },
          },
          {
            id: 'cloud',
            label: {ar: 'واجهات السحابة AWS/GCP', en: 'Cloud Provider API'},
            sublabel: 'DAG Parallel Execution',
            icon: 'cloud_done',
            x: 690,
            y: 180,
            role: {
              ar: 'ينفذ Terraform الخطة بالترتيب الصحيح للاعتماديات (DAG) ويكشف الـ Drift.',
              en: 'Executes dependency graph (VPC → Subnets → RDS) and reports real-time drift.',
            },
            commonFailure: {
              ar: 'تعديل Security Group يدوياً من المتصفح فيحذفه Terraform في الـ Apply التالي!',
              en: 'Manual ClickOps edits overwritten on the next automated terraform apply.',
            },
          },
        ],
        edges: [
          {id: 'e-h-s', from: 'hcl', to: 'state', label: 'Acquire Lock & Diff'},
          {id: 'e-s-c', from: 'state', to: 'cloud', label: 'Plan / Apply Graph'},
        ],
        steps: [
          {
            id: 'tf-1',
            title: {ar: '1. قفل الـ State وقراءة الحالة الحية', en: '1. Acquire Lock & Refresh Cloud State'},
            narration: {
              ar: 'عند تشغيل terraform plan يحصل على Lock في S3، ويقارن الواقع في AWS مع الكود، ويطبع + إضافة / ~ تعديل / - حذف.',
              en: 'terraform plan locks remote state, refreshes live cloud attributes, and prints exact +, ~, - diff.',
            },
            activeNodeIds: ['hcl', 'state'],
            activeEdgeIds: ['e-h-s'],
            nodeStatuses: {hcl: 'active', state: 'active', cloud: 'idle'},
            metrics: [
              {label: {ar: 'حالة القفل', en: 'State Lock'}, value: 'LOCKED (Safe)', tone: 'nominal'},
              {label: {ar: 'التغييرات', en: 'Plan Diff'}, value: '2 add · 1 change · 0 destroy', tone: 'warning'},
            ],
          },
          {
            id: 'tf-2',
            title: {ar: '2. التنفيذ المتوازي وتحرير القفل', en: '2. Execute DAG & Release State Lock'},
            narration: {
              ar: 'بعد مراجعة الخطة وتشغيل apply، ينفذ Terraform التغييرات بالترتيب الاعتمادي، يحدّث الـ State، ويحرر القفل.',
              en: 'After PR review, apply updates cloud resources in topological order, writes new state, and releases the lock.',
            },
            activeNodeIds: ['state', 'cloud'],
            activeEdgeIds: ['e-s-c'],
            nodeStatuses: {hcl: 'healthy', state: 'healthy', cloud: 'healthy'},
            metrics: [
              {label: {ar: 'حالة القفل', en: 'State Lock'}, value: 'RELEASED', tone: 'nominal'},
              {label: {ar: 'التطابق', en: 'Infra Sync'}, value: '100% Applied', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@iac:~/infra/prod$',
          missionTitle: {ar: 'فحص الصياغة وخطة Terraform قبل التطبيق', en: 'Validate HCL & Inspect Terraform Plan'},
          scenarioContext: {
            ar: 'شغّل فحص الصحة ثم نفّذ plan لتتأكد من عدم وجود أي تدمير غير مقصود (- destroy).',
            en: 'Validate HCL syntax and run terraform plan to verify zero destructive changes.',
          },
          objectives: [
            {
              id: 'obj-tf-val',
              instruction: {ar: 'تحقق من صحة الكود عبر terraform validate', en: 'Validate configuration with terraform validate'},
              hintCommand: 'terraform validate',
            },
            {
              id: 'obj-tf-plan',
              instruction: {ar: 'اعرض خطة التغييرات بـ terraform plan', en: 'Preview changes with terraform plan'},
              hintCommand: 'terraform plan',
            },
          ],
          virtualFiles: {
            'backend.tf': `terraform {\n  backend "s3" {\n    bucket       = "acme-tf-state-prod"\n    key          = "network/terraform.tfstate"\n    region       = "eu-west-1"\n    encrypt      = true\n    use_lockfile = true\n  }\n}`,
          },
          commands: [
            {
              match: ['terraform validate', 'tf validate'],
              marksObjective: 'obj-tf-val',
              output: `Success! The configuration is valid.`,
            },
            {
              match: ['terraform plan', 'tf plan'],
              marksObjective: 'obj-tf-plan',
              output: `Acquiring state lock. This may take a few moments...\n  # aws_security_group_rule.allow_https will be created\n  + resource "aws_security_group_rule" "allow_https" {\n      + from_port = 443\n      + to_port   = 443\n    }\nPlan: 1 to add, 0 to change, 0 to destroy.\nReleasing state lock.`,
            },
          ],
        },
        blueprint: {
          filename: 'backend.tf',
          language: 'hcl',
          summary: {
            ar: 'إعداد Remote Backend آمن في Terraform مع تشفير S3 وقفل State المدمج.',
            en: 'Modern Terraform remote S3 backend with encryption and native state locking.',
          },
          code: `terraform {
  required_version = ">= 1.10.0"

  backend "s3" {
    bucket       = "acme-tf-state-prod"
    key          = "prod/vpc-eks/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true
  }
}

resource "aws_vpc" "main" {
  cidr_block           = "10.20.0.0/16"
  enable_dns_hostnames = true
  tags = {
    Environment = "production"
    ManagedBy   = "terraform"
  }
}`,
          highlights: [
            {
              lineRange: '4–9',
              title: {ar: 'تشفير وقفل State تلقائياً', en: 'Encrypted Remote State & Locking'},
              explanation: {
                ar: 'encrypt = true يحمي الأسرار المخزنة في الـ State و use_lockfile يمنع تعارض التشغيل المتزامن.',
                en: 'encrypt = true protects state at rest; use_lockfile prevents concurrent apply corruption.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-tf-1',
            question: {
              ar: 'ماذا يظهر لك في مخرجات terraform plan إذا غيّر زميلك نوع السيرفر يدوياً من داخل AWS Console؟',
              en: 'If a teammate manually resized an EC2 instance inside AWS Console, what happens on the next terraform plan?',
            },
            options: [
              {ar: 'يكتشف Terraform الانحراف (Drift) ويقترح إعادة المورد للحالة المعرّفة في الكود (~ update)', en: 'Terraform detects the drift and plans an in-place update (~) back to the HCL spec'},
              {ar: 'يتجاهل Terraform التعديل اليدوي للأبد', en: 'Terraform permanently ignores console changes'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'أثناء Refresh يقرأ Terraform السحابة الحقيقية، ويعتبر الكود مصدر الحقيقة الوحيد فيعيدها لما في الكود.',
              en: 'Terraform refreshes live state before planning and reconciles drift back to the HCL definition.',
            },
          },
        ],
      },
      {
        id: 'ansible-idempotency',
        moduleId: 'iac-terraform-ansible',
        number: '06.2',
        title: {
          ar: 'تهيئة السيرفرات بـ Ansible ومفهوم Idempotency',
          en: 'Configuration Management with Ansible & Idempotency',
        },
        subtitle: {
          ar: 'الفرق بين Terraform (بناء البنية) و Ansible (تهيئة الداخل) ولماذا تشغيله 100 مرة آمن.',
          en: 'Combine Terraform provisioning with agentless Ansible SSH playbooks that safely converge state.',
        },
        durationMin: 11,
        level: {ar: 'عملي', en: 'Practical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'سر قوة Ansible: بلا Agent و Idempotent',
              en: 'Agentless SSH & Idempotency Explained',
            },
            body: {
              ar: 'بخلاف سكربتات Bash التي قد تكسر السيرفر إذا شغلتها مرتين (مثلاً تكرر إضافة سطر في ملف config)، وحدات Ansible تفحص الحالة الحالية أولاً: إذا كان Nginx مثبتاً ومعدّلاً بالفعل، تعيد OK (لم يتغير شيء) ولا تلمسه.',
              en: 'Unlike brittle bash scripts that append duplicate lines on re-runs, Ansible modules inspect host state first and only mutate what differs (changed vs ok). It connects over standard SSH with zero agents to maintain.',
            },
          },
        ],
        nodes: [
          {
            id: 'control',
            label: {ar: 'جهاز التحكم Ansible', en: 'Ansible Control Node'},
            sublabel: 'playbook.yml + inventory',
            icon: 'terminal',
            x: 130,
            y: 180,
            role: {
              ar: 'يقرأ قائمة السيرفرات Inventory ويرسل مهام Python عبر SSH.',
              en: 'Reads dynamic cloud inventory and pushes tasks over SSH.',
            },
            commonFailure: {
              ar: 'فشل SSH بسبب عدم تطابق مفتاح ~/.ssh أو نسيان become: true لصلاحيات sudo.',
              en: 'Permission denied when become: true is missing for apt/systemd tasks.',
            },
          },
          {
            id: 'web1',
            label: {ar: 'سيرفر الإنتاج #1', en: 'Target Host #1'},
            sublabel: 'SSH :22 · ok / changed',
            icon: 'dns',
            x: 560,
            y: 100,
            role: {
              ar: 'يثبّت الحزم ويحدّث الإعدادات ويطلق Handler لإعادة تحميل الخدمة عند التغيير فقط.',
              en: 'Executes idempotent modules and triggers handlers only when config changed.',
            },
            commonFailure: {
              ar: 'استخدام shell/command بدل وحدات copy/template مما يكسر الـ Idempotency.',
              en: 'Overusing raw shell module instead of declarative template/service modules.',
            },
          },
          {
            id: 'web2',
            label: {ar: 'سيرفر الإنتاج #2', en: 'Target Host #2'},
            sublabel: 'SSH :22 · ok',
            icon: 'dns',
            x: 560,
            y: 265,
            role: {
              ar: 'ينفذ نفس المهام بالتوازي ويبلغ بالنتيجة ok إذا كان محدثاً مسبقاً.',
              en: 'Converges to identical state in parallel; reports ok=4 changed=0 on repeat runs.',
            },
            commonFailure: {
              ar: 'تجاهل --check (Dry Run) قبل تطبيق تعديل حساس على كل السيرفرات.',
              en: 'Skipping --check --diff before rolling out sysctl or sshd changes.',
            },
          },
        ],
        edges: [
          {id: 'e-an-1', from: 'control', to: 'web1', label: 'SSH + Python'},
          {id: 'e-an-2', from: 'control', to: 'web2', label: 'SSH + Python'},
        ],
        steps: [
          {
            id: 'an-1',
            title: {ar: '1. التجربة الجافة (--check --diff)', en: '1. Dry-Run Inspection (--check --diff)'},
            narration: {
              ar: 'نختبر الـ Playbook أولاً دون تعديل فعلي لنرى بالضبط ما سيتغير في Host #1 و Host #2.',
              en: 'Running ansible-playbook --check --diff previews exact config changes across hosts safely.',
            },
            activeNodeIds: ['control', 'web1', 'web2'],
            activeEdgeIds: ['e-an-1', 'e-an-2'],
            nodeStatuses: {control: 'active', web1: 'healthy', web2: 'healthy'},
            metrics: [
              {label: {ar: 'وضع التشغيل', en: 'Mode'}, value: 'DRY RUN', tone: 'neutral'},
              {label: {ar: 'مبدأ Idempotent', en: 'Idempotency'}, value: 'VERIFIED', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@control:~/ansible$',
          missionTitle: {ar: 'فحص وتشغيل Playbook بتأثير آمن', en: 'Dry-Run & Execute Ansible Playbook'},
          scenarioContext: {
            ar: 'نفّذ الـ Playbook بوضع --check أولاً ثم نفّذه فعلياً على مجموعة web.',
            en: 'Run ansible-playbook in check mode, then apply configuration across inventory.',
          },
          objectives: [
            {
              id: 'obj-an-chk',
              instruction: {ar: 'نفّذ فحصاً تجريبياً بـ --check', en: 'Preview playbook changes with --check'},
              hintCommand: 'ansible-playbook -i inventory.ini harden.yml --check',
            },
            {
              id: 'obj-an-run',
              instruction: {ar: 'طبّق الـ Playbook فعلياً', en: 'Apply playbook to target servers'},
              hintCommand: 'ansible-playbook -i inventory.ini harden.yml',
            },
          ],
          virtualFiles: {
            'inventory.ini': '[web]\n10.0.1.10\n10.0.1.11',
          },
          commands: [
            {
              match: ['ansible-playbook -i inventory.ini harden.yml --check', 'ansible-playbook --check'],
              marksObjective: 'obj-an-chk',
              output: `PLAY [Harden Web Nodes] *****\nTASK [Ensure ufw firewall is enabled] ***\nchanged: [10.0.1.10]\nok: [10.0.1.11]\nPLAY RECAP: 10.0.1.10 ok=3 changed=1 | 10.0.1.11 ok=3 changed=0`,
            },
            {
              match: ['ansible-playbook -i inventory.ini harden.yml', 'ansible-playbook'],
              marksObjective: 'obj-an-run',
              output: `PLAY [Harden Web Nodes] *****\nTASK [Ensure ufw firewall is enabled] ***\nchanged: [10.0.1.10]\nok: [10.0.1.11]\nRUNNING HANDLER [Reload sshd] ***\nchanged: [10.0.1.10]\nPLAY RECAP: 0 failed`,
            },
          ],
        },
        blueprint: {
          filename: 'harden.yml',
          language: 'yaml',
          summary: {
            ar: 'Playbook قياسي لتأمين سيرفرات Linux مع استخدام Handlers لإعادة التحميل عند الحاجة فقط.',
            en: 'Idempotent Ansible playbook for SSH hardening with conditional service reload handlers.',
          },
          code: `- name: Harden Production Linux Hosts
  hosts: web
  become: true
  tasks:
    - name: Disable root SSH password login
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config
        regexp: '^#?PasswordAuthentication'
        line: 'PasswordAuthentication no'
      notify: Reload sshd

    - name: Ensure fail2ban is installed and running
      ansible.builtin.service:
        name: fail2ban
        state: started
        enabled: true

  handlers:
    - name: Reload sshd
      ansible.builtin.service:
        name: sshd
        state: reloaded`,
          highlights: [
            {
              lineRange: '10 & 18–22',
              title: {ar: 'الـ Handler يعمل عند التغيير فقط', en: 'Conditional Handler Execution'},
              explanation: {
                ar: 'لو كان ملف sshd_config مضبوطاً بالفعل، لن يُعاد تحميل الخدمة بلا داعٍ.',
                en: 'sshd only reloads if lineinfile actually modified the configuration file.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-an-1',
            question: {
              ar: 'ما معنى أن أداة مثل Terraform أو Ansible تتصف بالـ Idempotency؟',
              en: 'What does it mean for an automation tool like Ansible or Terraform to be idempotent?',
            },
            options: [
              {ar: 'إمكانية تشغيلها عدة مرات متتالية والوصول لنفس النتيجة النهائية بدون آثار جانبية مكررة', en: 'Running it multiple times produces the exact same end state with no unintended side effects'},
              {ar: 'أنها تعمل فقط بدون إنترنت', en: 'That it only runs offline'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'Idempotency هي القاعدة الذهبية في أتمتة DevOps: التشغيل الأول يطبق التغيير، والتشغيل الثاني يرى أن الحالة مطابقة فلا يغيّر شيئاً.',
              en: 'Idempotency ensures safe retries: the first run converges state, and subsequent runs report zero changes.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'cloud-architecture',
    order: '07',
    title: {
      ar: 'معمارية السحابة: VPC و NAT و IAM',
      en: 'Cloud Architecture: VPC, NAT & IAM',
    },
    summary: {
      ar: 'صمم شبكات سحابية آمنة تفصل الشبكات العامة عن الخاصة وتطبق مبدأ أقل صلاحية IAM.',
      en: 'Architect multi-AZ cloud networks separating Public/Private subnets, NAT Gateways, and least-privilege IAM.',
    },
    lessons: [
      {
        id: 'cloud-vpc-subnets',
        moduleId: 'cloud-architecture',
        number: '07.1',
        title: {
          ar: 'تصميم VPC: الشبكات العامة والخاصة و NAT Gateway',
          en: 'Cloud VPC Design: Public/Private Subnets & NAT',
        },
        subtitle: {
          ar: 'لا تضع قاعدة البيانات أو الـ App Pods أبداً بـ Public IP؛ اعرف كيف تمر الحزم عبر ALB و NAT.',
          en: 'Never expose databases or app servers on public IPs—route ingress via ALB and egress via NAT Gateway.',
        },
        durationMin: 15,
        level: {ar: 'معماري أساسي', en: 'Core Architecture'},
        theoryBlocks: [
          {
            heading: {
              ar: 'لماذا نعزل التطبيق وقاعدة البيانات في Private Subnets؟',
              en: 'Why isolate workloads in Private Subnets?',
            },
            body: {
              ar: 'الشبكة العامة (Public Subnet) تملك مساراً إلى Internet Gateway وتستضيف فقط الـ Load Balancer والـ NAT Gateway. أما خوادم التطبيق وقواعد البيانات فتعيش في Private Subnet بدون Public IP! وحين تحتاج الخوادم تنزيل تحديثات، تخرج للإنترنت عبر NAT Gateway دون أن يستطيع أي مهاجم بدء اتصال وارد إليها.',
              en: 'Public Subnets have a route to the Internet Gateway (IGW) and host only Load Balancers and NAT Gateways. App nodes and databases sit in Private Subnets with zero public IPs; outbound updates traverse NAT Gateway while inbound internet traffic is blocked.',
            },
          },
        ],
        nodes: [
          {
            id: 'igw',
            label: {ar: 'بوابة الإنترنت IGW', en: 'Internet Gateway'},
            sublabel: '0.0.0.0/0 Route',
            icon: 'public',
            x: 95,
            y: 180,
            role: {
              ar: 'البوابة الثنائية الاتجاه بين الإنترنت والـ Public Subnet فقط.',
              en: 'Connects the VPC Public Subnets to the public internet.',
            },
            commonFailure: {
              ar: 'وضع IGW في Route Table خاص بـ Private Subnet فيُكشف السيرفر للإنترنت.',
              en: 'Attaching an IGW route directly to a private subnet breaks isolation.',
            },
          },
          {
            id: 'alb',
            label: {ar: 'موزع الأحمال ALB', en: 'Public ALB + NAT'},
            sublabel: 'Public Subnet',
            icon: 'alt_route',
            x: 340,
            y: 100,
            role: {
              ar: 'يستقبل HTTPS من المستخدمين ويمررها داخلياً للـ Private Subnet عبر Security Groups.',
              en: 'Receives public HTTPS traffic and forwards to private targets via Security Group rules.',
            },
            commonFailure: {
              ar: 'توقف الفحوصات الصحية Health Checks عند إغلاق المنفذ في Security Group.',
              en: 'ALB marks targets unhealthy if target SG blocks ALB SG.',
            },
          },
          {
            id: 'nat',
            label: {ar: 'بوابة NAT Gateway', en: 'NAT Gateway'},
            sublabel: 'Outbound Only',
            icon: 'outbound',
            x: 340,
            y: 265,
            role: {
              ar: 'تسمح للسيرفرات الخاصة بسحب صور Docker وتحديثات الأمان دون استقبال اتصالات واردة.',
              en: 'Allows private instances outbound internet access (apt/docker pull) with zero inbound exposure.',
            },
            commonFailure: {
              ar: 'وضع NAT في منطقة AZ واحدة فيفشل الـ Egress لو تعطلت تلك المنطقة.',
              en: 'Single-AZ NAT Gateway becomes a single point of failure.',
            },
          },
          {
            id: 'private',
            label: {ar: 'الشبكة الخاصة Private', en: 'Private App & RDS'},
            sublabel: '10.20.2.0/24 · No Public IP',
            icon: 'lock',
            x: 680,
            y: 180,
            role: {
              ar: 'تشغل تطبيقات الإنتاج وقواعد البيانات في عزلة تامة عن الإنترنت المباشر.',
              en: 'Hosts application containers and RDS databases with zero public IP addresses.',
            },
            commonFailure: {
              ar: 'فتح Security Group على 0.0.0.0/0 لمنفذ قاعدة البيانات 5432.',
              en: 'Opening DB port 5432 to 0.0.0.0/0 instead of app Security Group ID.',
            },
          },
        ],
        edges: [
          {id: 'e-ig-al', from: 'igw', to: 'alb', label: 'Inbound HTTPS'},
          {id: 'e-al-pr', from: 'alb', to: 'private', label: 'Private SG Allow'},
          {id: 'e-pr-na', from: 'private', to: 'nat', label: 'Outbound Image Pull'},
          {id: 'e-na-ig', from: 'nat', to: 'igw', label: 'Egress NAT IP'},
        ],
        steps: [
          {
            id: 'vpc-1',
            title: {ar: '1. مسار الدخول الآمن عبر ALB', en: '1. Inbound User Traffic via Public ALB'},
            narration: {
              ar: 'يدخل المستخدم عبر IGW إلى ALB في الشبكة العامة، ثم يسمح الـ Security Group بعبور الطلب من ALB فقط إلى الشبكة الخاصة.',
              en: 'Public users hit ALB in the public subnet; Security Group permits private instances to accept traffic ONLY from ALB.',
            },
            activeNodeIds: ['igw', 'alb', 'private'],
            activeEdgeIds: ['e-ig-al', 'e-al-pr'],
            nodeStatuses: {igw: 'healthy', alb: 'active', nat: 'idle', private: 'healthy'},
            metrics: [
              {label: {ar: 'كشف قاعدة البيانات', en: 'DB Public Exposure'}, value: '0% (Private)', tone: 'nominal'},
              {label: {ar: 'التوافر', en: 'Availability Zones'}, value: 'Multi-AZ', tone: 'nominal'},
            ],
          },
          {
            id: 'vpc-2',
            title: {ar: '2. مسار الخروج للإنترنت عبر NAT Gateway', en: '2. Outbound Egress via NAT Gateway'},
            narration: {
              ar: 'عندما يحتاج الـ Pod سحب صورة أو تحديث أمني، يخرج الطلب من Private → NAT → IGW، مع حظر أي اتصال وارد مباشر.',
              en: 'Private nodes pull container layers outbound via NAT → IGW, while unsolicited inbound internet packets are dropped.',
            },
            activeNodeIds: ['private', 'nat', 'igw'],
            activeEdgeIds: ['e-pr-na', 'e-na-ig'],
            nodeStatuses: {igw: 'healthy', alb: 'healthy', nat: 'active', private: 'healthy'},
            metrics: [
              {label: {ar: 'الاتصالات الواردة المباشرة', en: 'Direct Inbound'}, value: 'BLOCKED', tone: 'nominal'},
              {label: {ar: 'الخروج الآمن', en: 'NAT Egress'}, value: 'ACTIVE', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@cloud-cli:~$',
          missionTitle: {ar: 'مراجعة قواعد الشبكة و Security Groups', en: 'Audit Security Groups & Route Tables'},
          scenarioContext: {
            ar: 'تأكد من عدم وجود قاعدة بيانات مكشوفة للعالم 0.0.0.0/0 وراجع جدول التوجيه.',
            en: 'Verify no security group exposes port 5432 to 0.0.0.0/0 and inspect private route table.',
          },
          objectives: [
            {
              id: 'obj-sg',
              instruction: {ar: 'افحص قواعد Security Group الخاصة بقاعدة البيانات', en: 'Inspect RDS Security Group ingress rules'},
              hintCommand: 'aws ec2 describe-security-groups --group-names prod-rds-sg',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['aws ec2 describe-security-groups --group-names prod-rds-sg', 'aws ec2 describe-security-groups'],
              marksObjective: 'obj-sg',
              output: `GroupName: prod-rds-sg\nIpPermissions:\n  FromPort: 5432, ToPort: 5432, IpProtocol: tcp\n  UserIdGroupPairs: [{ GroupId: sg-0a94f112 (prod-app-sg) }]\nPublic 0.0.0.0/0 rules: NONE (Compliant)`,
            },
          ],
        },
        blueprint: {
          filename: 'vpc-sg.tf',
          language: 'hcl',
          summary: {
            ar: 'ربط Security Group قاعدة البيانات بـ Security Group التطبيق فقط بدون أي IP عام.',
            en: 'Reference-based Security Group rule permitting Postgres 5432 strictly from the App tier.',
          },
          code: `resource "aws_vpc_security_group_ingress_rule" "rds_from_app" {
  security_group_id            = aws_security_group.rds.id
  referenced_security_group_id = aws_security_group.app.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
  description                  = "Allow PostgreSQL strictly from App SG"
}`,
          highlights: [
            {
              lineRange: '3',
              title: {ar: 'الربط بالـ SG ID لا بالـ IP', en: 'SG-to-SG Chaining'},
              explanation: {
                ar: 'الربط بـ referenced_security_group_id يعني أن أي Pod أو سيرفر يتوسع داخل App SG سيُسمح له تلقائياً دون فتح نطاق IP واسع.',
                en: 'Allowing another Security Group ID dynamically authorizes autoscaling app nodes without widening CIDR rules.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-vpc-1',
            question: {
              ar: 'سيرفرك في Private Subnet ويحتاج تنزيل تحديثات من الإنترنت دون أن يكون له Public IP. ما المكون المطلوب؟',
              en: 'Your instance lives in a Private Subnet with no Public IP and must pull OS packages from the internet. What component is required?',
            },
            options: [
              {ar: 'NAT Gateway موضوعة في Public Subnet مع توجيه 0.0.0.0/0 إليها', en: 'A NAT Gateway in a Public Subnet referenced by the private route table'},
              {ar: 'منح السيرفر صلاحية AdministratorAccess في IAM', en: 'Attaching IAM AdministratorAccess to the instance'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'NAT Gateway تسمح بالاتصالات الصادرة فقط من الشبكة الخاصة عبر IP عام ثابت مع منع أي اتصال وارد من الإنترنت.',
              en: 'NAT Gateway translates outbound private traffic in a Public Subnet while blocking unsolicited inbound traffic.',
            },
          },
        ],
      },
      {
        id: 'cloud-iam-least-privilege',
        moduleId: 'cloud-architecture',
        number: '07.2',
        title: {
          ar: 'إدارة الهوية والصلاحيات IAM ومبدأ أقل صلاحية',
          en: 'Cloud IAM Roles & Least Privilege Security',
        },
        subtitle: {
          ar: 'لماذا نستخدم IAM Roles / IRSA بدل المفاتيح الثابتة ونمنع Wildcard *:* في الإنتاج.',
          en: 'Replace static access keys with short-lived IAM Roles (IRSA) and strictly scoped resource policies.',
        },
        durationMin: 12,
        level: {ar: 'أمني حرج', en: 'Security Critical'},
        theoryBlocks: [
          {
            heading: {
              ar: 'أكبر خطأ شائع: Action: "*" و Resource: "*"',
              en: 'Eliminating Static Keys and Wildcard Permissions',
            },
            body: {
              ar: 'في Kubernetes أو EC2، لا تضع Access Keys داخل .env أبداً! اربط ServiceAccount الخاص بالـ Pod بدور IAM Role عبر IRSA (أو Workload Identity في GCP). وحدد الصلاحية على الحاوية/البكت المحدد فقط مثل s3:GetObject على bucket محدد.',
              en: 'Never embed static IAM keys inside container environment variables. Use IRSA (AWS) or Workload Identity (GCP) so Pods assume temporary scoped roles limited to exact actions and bucket ARNs.',
            },
          },
        ],
        nodes: [
          {
            id: 'pod',
            label: {ar: 'تطبيق Pod في EKS', en: 'Kubernetes Pod'},
            sublabel: 'ServiceAccount + OIDC',
            icon: 'view_in_ar',
            x: 120,
            y: 180,
            role: {
              ar: 'يحصل على JWT Token تلقائياً دون تخزين أي كلمة مرور أو مفتاح AWS.',
              en: 'Mounts projected OIDC JWT token automatically; zero static credentials.',
            },
            commonFailure: {
              ar: 'استخدام Node IAM Role المشترك فيرث كل Pod صلاحيات السيرفر بالكامل!',
              en: 'Falling back to shared EC2 node role, giving every pod excessive permissions.',
            },
          },
          {
            id: 'sts',
            label: {ar: 'خدمة STS المؤقتة', en: 'AWS STS Token Broker'},
            sublabel: '15m Temp Credentials',
            icon: 'key',
            x: 400,
            y: 180,
            role: {
              ar: 'تستبدل توكن OIDC بصلاحية مؤقتة دقيقة تطابق السياسة المحددة للـ Pod فقط.',
              en: 'Exchanges projected OIDC token for short-lived STS credentials.',
            },
            commonFailure: {
              ar: 'عدم تطابق Trust Policy مع اسم الـ Namespace أو ServiceAccount.',
              en: 'AssumeRoleWithWebIdentity fails when namespace/SA mismatch Trust Policy.',
            },
          },
          {
            id: 's3',
            label: {ar: 'مورد S3 المحدد', en: 'Scoped S3 Bucket'},
            sublabel: 'arn:aws:s3:::invoices/*',
            icon: 'folder_shared',
            x: 690,
            y: 180,
            role: {
              ar: 'يسمح بالوصول للقراءة والكتابة على بكت الفواتير فقط ويرفض أي بكت آخر.',
              en: 'Grants GetObject/PutObject strictly on the invoices bucket ARN.',
            },
            commonFailure: {
              ar: 'منح s3:* على * فيسمح لثغرة واحدة بحذف كل بيانات الشركة.',
              en: 'Wildcard Resource: "*" exposing production backups to lateral movement.',
            },
          },
        ],
        edges: [
          {id: 'e-p-st', from: 'pod', to: 'sts', label: 'AssumeRoleWithWebIdentity'},
          {id: 'e-st-s3', from: 'sts', to: 's3', label: 'Scoped Temp Token'},
        ],
        steps: [
          {
            id: 'iam-1',
            title: {ar: '1. تبديل توكن OIDC بصلاحية مؤقتة', en: '1. Exchange OIDC JWT for Temp STS Token'},
            narration: {
              ar: 'يقدم الـ Pod توكن ServiceAccount إلى STS، فتتحقق من Trust Policy وتصدر مفاتيح مؤقتة صالحة لساعة واحدة.',
              en: 'Pod sends its ServiceAccount JWT to STS, receiving short-lived credentials scoped solely to invoices-svc.',
            },
            activeNodeIds: ['pod', 'sts'],
            activeEdgeIds: ['e-p-st'],
            nodeStatuses: {pod: 'active', sts: 'active', s3: 'idle'},
            metrics: [
              {label: {ar: 'المفاتيح الثابتة', en: 'Static Keys'}, value: '0', tone: 'nominal'},
              {label: {ar: 'مدة الصلاحية', en: 'Token TTL'}, value: '60 min', tone: 'nominal'},
            ],
          },
          {
            id: 'iam-2',
            title: {ar: '2. وصول مقيد بالحد الأدنى لـ S3', en: '2. Scoped Access to Invoices Bucket Only'},
            narration: {
              ar: 'ينجح الوصول إلى s3://acme-invoices/* بينما يُرفض أي طلب لبكت النسخ الاحتياطي بـ AccessDenied.',
              en: 'GetObject on acme-invoices succeeds; any attempt to touch backups bucket returns Explicit Deny.',
            },
            activeNodeIds: ['sts', 's3'],
            activeEdgeIds: ['e-st-s3'],
            nodeStatuses: {pod: 'healthy', sts: 'healthy', s3: 'healthy'},
            metrics: [
              {label: {ar: 'نطاق الصلاحية', en: 'Blast Radius'}, value: '1 Bucket Only', tone: 'nominal'},
              {label: {ar: 'التقييم', en: 'IAM Audit'}, value: 'LEAST PRIVILEGE', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@eks-prod:~$',
          missionTitle: {ar: 'التحقق من هوية الـ Pod المؤقتة', en: 'Verify Assumed IAM Role Inside Pod'},
          scenarioContext: {
            ar: 'تحقق من الدور الفعلي الذي يستخدمه الـ Pod حالياً عبر aws sts get-caller-identity.',
            en: 'Check active assumed role ARN via STS and verify scoped S3 access.',
          },
          objectives: [
            {
              id: 'obj-sts',
              instruction: {ar: 'اكشف هوية الصلاحية الحالية بـ aws sts get-caller-identity', en: 'Verify active role with aws sts get-caller-identity'},
              hintCommand: 'aws sts get-caller-identity',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['aws sts get-caller-identity'],
              marksObjective: 'obj-sts',
              output: `{\n  "UserId": "AROA3X7EXAMPLE:botocore-session",\n  "Account": "123456789012",\n  "Arn": "arn:aws:sts::123456789012:assumed-role/prod-invoices-pod-role/session"\n}`,
            },
          ],
        },
        blueprint: {
          filename: 'iam-least-privilege.json',
          language: 'json',
          summary: {
            ar: 'سياسة IAM نظيفة مقيدة بإجراءات محددة ومورد محدد فقط.',
            en: 'Least-privilege IAM policy allowing strictly object read/write on one specific S3 prefix.',
          },
          code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowInvoicesReadWriteOnly",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject"
      ],
      "Resource": "arn:aws:s3:::acme-prod-invoices/*"
    }
  ]
}`,
          highlights: [
            {
              lineRange: '7–11',
              title: {ar: 'تحديد Action و Resource بدقة', en: 'Explicit Actions & Bucket Prefix'},
              explanation: {
                ar: 'لا توجد صلاحية DeleteBucket أو الوصول لبكتات أخرى في الحساب.',
                en: 'Excludes s3:DeleteBucket and restricts access purely to acme-prod-invoices.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-iam-1',
            question: {
              ar: 'ما أفضل ممارسة لمنح Pod داخل Kubernetes حق قراءة ملفات من AWS S3؟',
              en: 'What is the recommended secure way for a Kubernetes Pod to read objects from AWS S3?',
            },
            options: [
              {ar: 'توليد Access Key دائم وحفظه في ملف .env', en: 'Embed permanent Access Keys in .env'},
              {ar: 'استخدام IRSA (IAM Roles for Service Accounts) لإصدار توكنات مؤقتة مقيدة', en: 'Use IRSA (or Pod Identity) to issue short-lived scoped credentials via OIDC'},
            ],
            correctIndex: 1,
            explanation: {
              ar: 'IRSA يلغي الحاجة لتخزين أو تدوير مفاتيح دائمة ويعزل صلاحيات كل تطبيق على حدة.',
              en: 'IRSA eliminates static credentials and isolates permissions per microservice ServiceAccount.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'observability-sre',
    order: '08',
    title: {
      ar: 'المراقبة وهندسة الموثوقية (Observability & SRE)',
      en: 'Observability & SRE Reliability',
    },
    summary: {
      ar: 'المثلث الذهبي: Metrics و Logs و Traces، مؤشرات Prometheus و Grafana، و Error Budgets.',
      en: 'Master the Three Pillars (Metrics, Logs, Traces), Prometheus Golden Signals, and SLO Error Budgets.',
    },
    lessons: [
      {
        id: 'obs-three-pillars',
        moduleId: 'observability-sre',
        number: '08.1',
        title: {
          ar: 'المراقبة الشاملة: Metrics و Logs و Distributed Traces',
          en: 'The Three Pillars: Prometheus, Structured Logs & Tracing',
        },
        subtitle: {
          ar: 'اعرف "ما الذي تعطل" من الـ Metrics، و"لماذا" من الـ Logs، و"أين بالضبط" من الـ Traces.',
          en: 'Know WHAT broke via Metrics, WHERE latency hides via Traces, and WHY via structured JSON Logs.',
        },
        durationMin: 14,
        level: {ar: 'أساسي حرج', en: 'Core SRE'},
        theoryBlocks: [
          {
            heading: {
              ar: 'الإشارات الذهبية الأربع (The 4 Golden Signals)',
              en: 'Google SRE 4 Golden Signals',
            },
            body: {
              ar: 'راقب دائماً 4 مؤشرات لأي خدمة إنتاج: 1) Latency (زمن الاستجابة p95/p99، وليس المتوسط!). 2) Traffic (عدد الطلبات/ثانية). 3) Errors (نسبة أخطاء 5xx). 4) Saturation (تشبّع الـ CPU والذاكرة و DB Pool).',
              en: 'Always dashboard the 4 Golden Signals: Latency (track p95/p99 percentiles, never averages), Traffic (RPS), Errors (5xx rate), and Saturation (CPU/RAM/DB connection pool fullness).',
            },
          },
        ],
        nodes: [
          {
            id: 'app',
            label: {ar: 'خدمة الإنتاج + OTel', en: 'Instrumented App'},
            sublabel: '/metrics · JSON · trace_id',
            icon: 'insights',
            x: 110,
            y: 180,
            role: {
              ar: 'تعرّض نقطة /metrics وتطبع سجلات JSON تحتوي trace_id لربط كل طلب.',
              en: 'Exposes Prometheus /metrics and emits structured logs correlated by trace_id.',
            },
            commonFailure: {
              ar: 'استخدام High Cardinality labels مثل user_id داخل Prometheus فيفجّر الذاكرة!',
              en: 'Putting unbounded user_id labels in Prometheus metrics causes OOM cardinality explosion.',
            },
          },
          {
            id: 'prom',
            label: {ar: 'خادم Prometheus', en: 'Prometheus Scraper'},
            sublabel: 'TSDB · Pull 15s',
            icon: 'timeline',
            x: 380,
            y: 95,
            role: {
              ar: 'يسحب الأرقام (Metrics) كل 15 ثانية ويفحص قواعد التنبيه Alertmanager.',
              en: 'Scrapes /metrics every 15s and evaluates PromQL alert rules.',
            },
            commonFailure: {
              ar: 'تنبيهات مزعجة كثيرة (Alert Fatigue) تؤدي لتجاهل المهندسين للإنذار الحقيقي.',
              en: 'Alerting on raw CPU spikes instead of user-facing SLO burn rate.',
            },
          },
          {
            id: 'logs',
            label: {ar: 'تجميع السجلات و Traces', en: 'Loki + Tempo Traces'},
            sublabel: 'trace_id=9f8a2',
            icon: 'manage_search',
            x: 380,
            y: 265,
            role: {
              ar: 'يجمع سجلات كل الـ Pods في مكان مركزي ويمتد التتبع عبر الخدمات الموزعة.',
              en: 'Aggregates structured logs and spans across microservices by trace_id.',
            },
            commonFailure: {
              ar: 'الدخول بالـ SSH لكل سيرفر للبحث في الملفات؛ مستحيل مع Autoscaling.',
              en: 'Relying on SSH grep instead of centralized logs when pods are ephemeral.',
            },
          },
          {
            id: 'grafana',
            label: {ar: 'لوحة Grafana + Alerting', en: 'Grafana & PagerDuty'},
            sublabel: 'Golden Signals + Burn Rate',
            icon: 'dashboard',
            x: 690,
            y: 180,
            role: {
              ar: 'تربط الرسوم البيانية بالـ Logs والـ Traces في شاشة واحدة وتطلق تنبيهاً عند تأثر العملاء.',
              en: 'Unifies Golden Signal dashboards with trace drill-downs and actionable alerts.',
            },
            commonFailure: {
              ar: 'الاعتماد على المتوسط Average Latency الذي يخفي بطء 1% من المستخدمين.',
              en: 'Using mean latency instead of p95/p99 tail percentiles.',
            },
          },
        ],
        edges: [
          {id: 'e-a-pr', from: 'app', to: 'prom', label: 'Scrape /metrics'},
          {id: 'e-a-lg', from: 'app', to: 'logs', label: 'OTLP + JSON Logs'},
          {id: 'e-pr-gr', from: 'prom', to: 'grafana', label: 'PromQL'},
          {id: 'e-lg-gr', from: 'logs', to: 'grafana', label: 'Trace Correlation'},
        ],
        steps: [
          {
            id: 'ob-1',
            title: {ar: '1. رصد ارتفاع p99 Latency في Prometheus', en: '1. Detect p99 Latency Spike in Prometheus'},
            narration: {
              ar: 'يسحب Prometheus ارتفاع زمن الاستجابة p99 من 45ms إلى 1.8s وتظهر القفزة فوراً على Grafana.',
              en: 'Prometheus scrapes histogram buckets showing p99 latency climbing from 45ms to 1.8s.',
            },
            activeNodeIds: ['app', 'prom', 'grafana'],
            activeEdgeIds: ['e-a-pr', 'e-pr-gr'],
            nodeStatuses: {app: 'warning', prom: 'active', logs: 'idle', grafana: 'warning'},
            metrics: [
              {label: {ar: 'متوسط الاستجابة', en: 'Avg Latency'}, value: '95 ms (Deceptive)', tone: 'neutral'},
              {label: {ar: 'p99 الاستجابة', en: 'p99 Latency'}, value: '1,840 ms', tone: 'critical'},
            ],
          },
          {
            id: 'ob-2',
            title: {ar: '2. التتبع عبر trace_id لكشف السبب الجذري', en: '2. Drill Down via trace_id to Root Cause'},
            narration: {
              ar: 'نفتح Trace الطلب البطيء في Grafana فنجد أن 1,750ms ضاعت في انتظار Pool قاعدة البيانات، وليس في كود الـ API.',
              en: 'Clicking the trace_id in Grafana reveals 1,750ms spent waiting on DB connection pool acquisition.',
            },
            activeNodeIds: ['logs', 'grafana'],
            activeEdgeIds: ['e-a-lg', 'e-lg-gr'],
            nodeStatuses: {app: 'healthy', prom: 'healthy', logs: 'active', grafana: 'healthy'},
            metrics: [
              {label: {ar: 'السبب المعزول', en: 'Bottleneck'}, value: 'DB Pool Wait (95%)', tone: 'warning'},
              {label: {ar: 'زمن العزل MTTR', en: 'Time to Isolate'}, value: '45 sec', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@obs-console:~$',
          missionTitle: {ar: 'فحص نقطة /metrics وتشغيل استعلام PromQL', en: 'Inspect /metrics & Query PromQL'},
          scenarioContext: {
            ar: 'اعرض مخرجات /metrics للتطبيق ثم استعلم عن معدل أخطاء 5xx باستخدام curl لـ Prometheus API.',
            en: 'Fetch raw /metrics exposition format and run a PromQL 5xx error-rate query.',
          },
          objectives: [
            {
              id: 'obj-metrics',
              instruction: {ar: 'اسحب مؤشرات Prometheus من نقطة /metrics', en: 'Fetch application /metrics endpoint'},
              hintCommand: 'curl -s http://localhost:8080/metrics | head -n 10',
            },
            {
              id: 'obj-promql',
              instruction: {ar: 'شغّل استعلام PromQL لحساب نسبة الأخطاء', en: 'Query PromQL 5xx error rate'},
              hintCommand: 'promtool query instant http://prom:9090 \'rate(http_requests_total{status=~"5.."}[5m])\'',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['curl -s http://localhost:8080/metrics', 'curl http://localhost:8080/metrics'],
              marksObjective: 'obj-metrics',
              output: `# HELP http_requests_total Total HTTP requests\n# TYPE http_requests_total counter\nhttp_requests_total{method="GET",status="200"} 48920\nhttp_requests_total{method="POST",status="502"} 14`,
            },
            {
              match: ['promtool query', 'rate(http_requests_total'],
              marksObjective: 'obj-promql',
              output: `{method="POST", status="502"} => 0.04666 req/s`,
            },
          ],
        },
        blueprint: {
          filename: 'prometheus-alerts.yaml',
          language: 'yaml',
          summary: {
            ar: 'قاعدة تنبيه PromQL حقيقية تطلق الإنذار عند ارتفاع أخطاء 5xx لأكثر من 1% لمدة 5 دقائق.',
            en: 'Actionable Prometheus alert firing only when 5xx error ratio exceeds 1% for 5m (low noise).',
          },
          code: `groups:
  - name: orders-api-slo
    rules:
      - alert: HighHttp5xxErrorRate
        expr: |
          sum(rate(http_requests_total{app="orders-api",status=~"5.."}[5m]))
          /
          sum(rate(http_requests_total{app="orders-api"}[5m])) > 0.01
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Orders API 5xx error rate > 1% for 5m"`,
          highlights: [
            {
              lineRange: '5–9',
              title: {ar: 'النسبة المئوية + مدة الاستمرار for: 5m', en: 'Ratio Alerting with Sustained Window'},
              explanation: {
                ar: 'شرط for: 5m يمنع إيقاظ المهندس ليلاً بسبب ومضة عابرة دامت 10 ثوانٍ.',
                en: 'for: 5m eliminates transient noise spikes and pages only on real sustained degradation.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-ob-1',
            question: {
              ar: 'لماذا لا تضع معرف المستخدم user_id كـ Label داخل Prometheus Metric؟',
              en: 'Why must you NEVER put high-cardinality values like user_id inside Prometheus metric labels?',
            },
            options: [
              {ar: 'لأنه يخلق ملايين السلاسل الزمنية (Time Series) ويستنزف ذاكرة Prometheus حتى الانهيار', en: 'It causes a cardinality explosion of millions of time series that OOM-crashes Prometheus'},
              {ar: 'لأن Prometheus لا يقبل الأرقام', en: 'Because Prometheus rejects numeric labels'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'المعرفات الفريدة (user_id, request_id) مكانها السجلات (Logs) والـ Traces؛ أما Prometheus فمخصص للأبعاد المحدودة (status, method, route).',
              en: 'High-cardinality IDs belong in Logs and Traces; Prometheus labels must stay bounded (status, route, method).',
            },
          },
        ],
      },
      {
        id: 'sre-slos-budgets',
        moduleId: 'observability-sre',
        number: '08.2',
        title: {
          ar: 'اتفاقيات SLI / SLO وميزانية الأخطاء (Error Budget)',
          en: 'SLIs, SLOs & Error Budgets in SRE',
        },
        subtitle: {
          ar: 'كيف توازن بين سرعة إطلاق الميزات الجديدة واستقرار الخدمة بالاتفاق مع الإدارة.',
          en: 'Use quantitative Error Budgets to govern release velocity vs reliability investments.',
        },
        durationMin: 10,
        level: {ar: 'استراتيجي SRE', en: 'SRE Strategy'},
        theoryBlocks: [
          {
            heading: {
              ar: 'لماذا 100% Uptime هدف خاطئ ومكلف؟',
              en: 'Why 100% reliability is the wrong target',
            },
            body: {
              ar: 'إذا كان هدف التوافر SLO = 99.9% شهرياً، فهذا يعني أن لديك ميزانية أخطاء (Error Budget) قدرها 43.2 دقيقة شهرياً. طالما الميزانية متوفرة، أطلق الميزات بسرعة! وإذا استُنزفت الميزانية بسبب أعطال متكررة، يتم تجميد الميزات الجديدة وتُخصص السبرنت لإصلاح الاعتمادية.',
              en: 'A 99.9% monthly SLO grants a 43.2-minute Error Budget. While budget remains, ship features fast. When incidents burn the budget to zero, freeze feature releases and invest engineering time purely in reliability.',
            },
          },
        ],
        nodes: [
          {
            id: 'sli',
            label: {ar: 'مؤشر القياس SLI', en: 'SLI Measurement'},
            sublabel: 'Good / Total Requests',
            icon: 'analytics',
            x: 120,
            y: 180,
            role: {
              ar: 'النسبة الفعلية للطلبات الناجحة والسريعة (أقل من 300ms).',
              en: 'Measured ratio of valid requests served successfully under latency threshold.',
            },
            commonFailure: {
              ar: 'قياس صحة السيرفر داخلياً وتجاهل تجربة المستخدم عند الـ Edge.',
              en: 'Measuring server uptime while ignoring failed client edge responses.',
            },
          },
          {
            id: 'slo',
            label: {ar: 'الهدف المطلوب SLO', en: 'SLO Target (99.9%)'},
            sublabel: '43.2m Error Budget',
            icon: 'track_changes',
            x: 400,
            y: 180,
            role: {
              ar: 'الحد الداخلي المتفق عليه بين DevOps والمنتج؛ أشد صرامة دائماً من الـ SLA التعاقدي.',
              en: 'Internal engineering reliability goal—always stricter than customer-facing SLA.',
            },
            commonFailure: {
              ar: 'جعل SLO مساوياً لـ SLA فيُكتشف العطل بعد دفع غرامة للعميل!',
              en: 'Setting SLO equal to SLA leaves zero buffer before financial penalties.',
            },
          },
          {
            id: 'budget',
            label: {ar: 'قرار الإطلاق Error Budget', en: 'Release Policy Gate'},
            sublabel: 'Ship vs Freeze',
            icon: 'balance',
            x: 690,
            y: 180,
            role: {
              ar: 'ينظم سرعة الإطلاقات دون صراعات شخصية بين فريق التطوير وفريق التشغيل.',
              en: 'Objective rule replacing Dev vs Ops politics with shared reliability math.',
            },
            commonFailure: {
              ar: 'تجاهل نفاد الميزانية ومواصلة النشر فوق نظام متهالك.',
              en: 'Shipping risky changes after Error Budget is exhausted.',
            },
          },
        ],
        edges: [
          {id: 'e-sl-so', from: 'sli', to: 'slo', label: 'Compare 30d Window'},
          {id: 'e-so-bg', from: 'slo', to: 'budget', label: 'Remaining Budget'},
        ],
        steps: [
          {
            id: 'sre-1',
            title: {ar: '1. حساب استهلاك Error Budget', en: '1. Evaluate 30-Day Error Budget Burn'},
            narration: {
              ar: 'حدث عطلان استهلكا 24 دقيقة من أصل 43.2 دقيقة متاحة؛ لا يزال هناك 44% من الميزانية متاحاً.',
              en: 'Two minor incidents consumed 24m of the 43.2m monthly budget; 44% remains, so normal CI/CD releases proceed.',
            },
            activeNodeIds: ['sli', 'slo', 'budget'],
            activeEdgeIds: ['e-sl-so', 'e-so-bg'],
            nodeStatuses: {sli: 'healthy', slo: 'healthy', budget: 'healthy'},
            metrics: [
              {label: {ar: 'SLO المستهدف', en: 'Monthly SLO'}, value: '99.90%', tone: 'neutral'},
              {label: {ar: 'الرصيد المتبقي', en: 'Budget Left'}, value: '19.2 min (44%)', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@sre-console:~$',
          missionTitle: {ar: 'حساب Error Budget المتبقي', en: 'Inspect Monthly SLO & Error Budget'},
          scenarioContext: {
            ar: 'راجع ملف slo-policy.yaml وشغّل أداة التحقق لحساب دقائق التوقف المتاحة.',
            en: 'Inspect slo-policy.yaml and verify current Error Budget burn status.',
          },
          objectives: [
            {
              id: 'obj-slo-cat',
              instruction: {ar: 'اقرأ سياسة SLO عبر cat slo-policy.yaml', en: 'Read slo-policy.yaml'},
              hintCommand: 'cat slo-policy.yaml',
            },
          ],
          virtualFiles: {
            'slo-policy.yaml': `service: checkout-api\nslo_availability: 99.95\nwindow_days: 30\nerror_budget_minutes: 21.6\naction_on_exhaustion: freeze_non_critical_deploys`,
          },
          commands: [],
        },
        blueprint: {
          filename: 'slo-policy.yaml',
          language: 'yaml',
          summary: {
            ar: 'تعريف رسمي لسياسة SLO وميزانية الأخطاء للخدمة.',
            en: 'OpenSLO-compatible service reliability target and exhaustion policy.',
          },
          code: `apiVersion: openslo/v1
kind: SLO
metadata:
  name: checkout-availability
spec:
  service: checkout-api
  budgetingMethod: Occurrences
  objectives:
    - displayName: 99.95% Non-5xx Requests
      target: 0.9995
  timeWindow:
    - duration: 30d
      isRolling: true`,
          highlights: [
            {
              lineRange: '10',
              title: {ar: 'نافذة 30 يوم متحركة', en: 'Rolling 30-Day Target'},
              explanation: {
                ar: '99.95% تعني السماح بخطأ 5 من كل 10,000 طلب فقط أو ~21.6 دقيقة توقف شهرياً.',
                en: '99.95% permits at most 5 failed requests per 10,000 (~21.6 min/month).',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-sre-1',
            question: {
              ar: 'كم دقيقة توقف مسموح بها تقريباً في الشهر (30 يوماً) عند تحديد SLO = 99.9%؟',
              en: 'Approximately how much monthly downtime is allowed under a 99.9% SLO (30 days)?',
            },
            options: [
              {ar: 'حوالي 43 دقيقة', en: 'Roughly 43 minutes'},
              {ar: 'حوالي 7 ساعات', en: 'Roughly 7 hours'},
            ],
            correctIndex: 0,
            explanation: {
              ar: '30 يوم × 24 ساعة × 60 دقيقة = 43,200 دقيقة؛ ونسبة 0.1% منها تساوي 43.2 دقيقة.',
              en: '30d = 43,200 minutes; 0.1% error allowance equals 43.2 minutes.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'devsecops-hardening',
    order: '09',
    title: {
      ar: 'الأمن السيبراني للتشغيل DevSecOps',
      en: 'DevSecOps & Cluster Hardening',
    },
    summary: {
      ar: 'حماية الأسرار بـ Vault/External Secrets، وتطبيق NetworkPolicies و RBAC لعزل الشبكة داخل Kubernetes.',
      en: 'Secure secrets with External Secrets/Vault, isolate microservices with NetworkPolicies, and enforce RBAC.',
    },
    lessons: [
      {
        id: 'devsecops-secrets-netpol',
        moduleId: 'devsecops-hardening',
        number: '09.1',
        title: {
          ar: 'إدارة الأسرار وعزل الشبكة بـ NetworkPolicy و RBAC',
          en: 'Secrets Management, RBAC & Kubernetes NetworkPolicies',
        },
        subtitle: {
          ar: 'تشفير الأسرار ومنع الحركة الجانبية (Lateral Movement) داخل الـ Cluster عند اختراق حاوية.',
          en: 'Eliminate plaintext secrets in Git and block lateral attacker movement with Zero-Trust NetworkPolicies.',
        },
        durationMin: 14,
        level: {ar: 'أمن متقدم', en: 'Security Mastery'},
        theoryBlocks: [
          {
            heading: {
              ar: 'الوضع الافتراضي الخطير في Kubernetes',
              en: 'Default Kubernetes networking is completely open',
            },
            body: {
              ar: 'افتراضياً في Kubernetes، أي Pod في أي Namespace يستطيع الاتصال بأي Pod آخر أو بقاعدة البيانات! عبر NetworkPolicy نطبق سياسة Zero Trust: نمنع كل الاتصالات الواردة (Default Deny) ثم نسمح فقط لـ api بالاتصال بقاعدة البيانات db:5432.',
              en: 'By default, every Pod in Kubernetes can reach every other Pod across namespaces. Applying a Default-Deny NetworkPolicy and explicitly whitelisting only api → db:5432 stops lateral movement instantly.',
            },
          },
        ],
        nodes: [
          {
            id: 'vault',
            label: {ar: 'خزينة الأسرار Vault / KMS', en: 'Vault / Cloud KMS'},
            sublabel: 'ExternalSecrets',
            icon: 'enhanced_encryption',
            x: 110,
            y: 180,
            role: {
              ar: 'تحفظ كلمات المرور ومفاتيح API مشفرة وتدورها دورياً بدون رفعها لـ Git.',
              en: 'Stores encrypted secrets centrally and syncs them into K8s Secrets via External Secrets Operator.',
            },
            commonFailure: {
              ar: 'رفع Kubernetes Secret YAML (المشفر بـ base64 فقط!) إلى مستودع Git العام.',
              en: 'Committing base64-encoded K8s Secret YAML to Git (base64 is encoding, NOT encryption).',
            },
          },
          {
            id: 'netpol',
            label: {ar: 'جدار NetworkPolicy', en: 'Zero-Trust NetworkPolicy'},
            sublabel: 'Default Deny Ingress',
            icon: 'policy',
            x: 400,
            y: 180,
            role: {
              ar: 'يتحقق من Label الـ Pod المصدر قبل تمرير أي حزمة إلى قاعدة البيانات.',
              en: 'Enforces L3/L4 allowlists via CNI (Cilium/Calico) before packets reach target Pods.',
            },
            commonFailure: {
              ar: 'نسيان السماح بـ DNS (UDP :53 لـ kube-system) عند تفعيل Egress Deny!',
              en: 'Applying Default-Deny Egress without allowing UDP/TCP 53 to CoreDNS.',
            },
          },
          {
            id: 'dbpod',
            label: {ar: 'حزمة قاعدة البيانات', en: 'Protected DB Pod'},
            sublabel: 'Allow: orders-api only',
            icon: 'storage',
            x: 690,
            y: 180,
            role: {
              ar: 'ترفض كل الاتصالات القادمة من Pods غير مصرح لها مثل frontend أو rogue-pod.',
              en: 'Accepts TCP :5432 strictly from pods labeled app=orders-api.',
            },
            commonFailure: {
              ar: 'ترك الشبكة مفتوحة فيتمكن أي Pod مخترق من سرقة قاعدة البيانات.',
              en: 'Flat unsegmented pod network enabling instant database exfiltration.',
            },
          },
        ],
        edges: [
          {id: 'e-v-np', from: 'vault', to: 'netpol', label: 'Rotate DB Creds'},
          {id: 'e-np-db', from: 'netpol', to: 'dbpod', label: 'Allow app=orders-api :5432'},
        ],
        steps: [
          {
            id: 'sec-1',
            title: {ar: '1. مزامنة الأسرار من Vault بدون Git', en: '1. Sync Secrets from Vault without Git'},
            narration: {
              ar: 'يسحب External Secrets Operator كلمة سر القاعدة المشفرة من Vault مباشرة إلى ذاكرة الـ Cluster دون وجودها في Git.',
              en: 'External Secrets Operator pulls encrypted DB credentials from Vault/Secrets Manager at runtime.',
            },
            activeNodeIds: ['vault'],
            activeEdgeIds: ['e-v-np'],
            nodeStatuses: {vault: 'healthy', netpol: 'idle', dbpod: 'idle'},
            metrics: [
              {label: {ar: 'أسرار في Git', en: 'Secrets in Git'}, value: '0', tone: 'nominal'},
              {label: {ar: 'تدوير المفاتيح', en: 'Rotation'}, value: 'Auto 30d', tone: 'nominal'},
            ],
          },
          {
            id: 'sec-2',
            title: {ar: '2. عزل الشبكة ومنع أي Pod دخيل', en: '2. Block Unauthorized Lateral Traffic'},
            narration: {
              ar: 'تمنع NetworkPolicy أي اتصال إلى Postgres إلا من الـ Pods التي تحمل app: orders-api.',
              en: 'CNI drops packets to :5432 from frontend or compromised pods while permitting app=orders-api.',
            },
            activeNodeIds: ['netpol', 'dbpod'],
            activeEdgeIds: ['e-np-db'],
            nodeStatuses: {vault: 'healthy', netpol: 'healthy', dbpod: 'healthy'},
            metrics: [
              {label: {ar: 'حركة جانبية', en: 'Lateral Access'}, value: 'BLOCKED', tone: 'nominal'},
              {label: {ar: 'سياسة الشبكة', en: 'CNI Policy'}, value: 'ENFORCED', tone: 'nominal'},
            ],
          },
        ],
        terminalLab: {
          promptUser: 'devops@sec-cluster:~$',
          missionTitle: {ar: 'فحص صلاحيات RBAC وعزل الشبكة', en: 'Audit RBAC Permissions & NetworkPolicies'},
          scenarioContext: {
            ar: 'تحقق هل يملك ServiceAccount صلاحية حذف الأسرار بـ kubectl auth can-i وافحص السياسات المطبقة.',
            en: 'Verify least-privilege RBAC with kubectl auth can-i and list active NetworkPolicies.',
          },
          objectives: [
            {
              id: 'obj-rbac',
              instruction: {ar: 'اختبر صلاحية الخدمة لقراءة secrets عبر kubectl auth can-i', en: 'Test ServiceAccount RBAC permissions'},
              hintCommand: 'kubectl auth can-i delete secrets --as=system:serviceaccount:production:orders-sa -n production',
            },
            {
              id: 'obj-np',
              instruction: {ar: 'اعرض سياسات الشبكة النشطة', en: 'List NetworkPolicies in production'},
              hintCommand: 'kubectl get networkpolicy -n production',
            },
          ],
          virtualFiles: {},
          commands: [
            {
              match: ['kubectl auth can-i delete secrets', 'kubectl auth can-i'],
              marksObjective: 'obj-rbac',
              output: `no`,
            },
            {
              match: ['kubectl get networkpolicy -n production', 'kubectl get networkpolicy', 'kubectl get netpol'],
              marksObjective: 'obj-np',
              output: `NAME                  POD-SELECTOR   AGE\ndefault-deny-all      <none>         30d\nallow-api-to-db       role=postgres  30d`,
            },
          ],
        },
        blueprint: {
          filename: 'db-networkpolicy.yaml',
          language: 'yaml',
          summary: {
            ar: 'سياسة NetworkPolicy تقبل الاتصال بقاعدة البيانات على 5432 من خدمة orders-api فقط.',
            en: 'Kubernetes NetworkPolicy permitting port 5432 strictly from pods labeled app=orders-api.',
          },
          code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-to-db
  namespace: production
spec:
  podSelector:
    matchLabels:
      role: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: orders-api
      ports:
        - protocol: TCP
          port: 5432`,
          highlights: [
            {
              lineRange: '12–19',
              title: {ar: 'تقييد المصدر والمنفذ معاً', en: 'Strict Source & Port Allowlist'},
              explanation: {
                ar: 'إذا اختُرقت واجهة الـ Frontend لن تستطيع حتى عمل Ping أو فتح اتصال TCP مع قاعدة البيانات.',
                en: 'Even if a frontend container is compromised, it cannot initiate a TCP socket to Postgres.',
              },
            },
          ],
        },
        quiz: [
          {
            id: 'q-sec-1',
            question: {
              ar: 'هل ملف Kubernetes Secret العادي المشفر بـ Base64 آمن لرفعه داخل مستودع Git؟',
              en: 'Is a standard base64-encoded Kubernetes Secret YAML safe to commit to Git?',
            },
            options: [
              {ar: 'لا أبداً؛ Base64 مجرد ترميز يسهل فكه بثانية، ويجب استخدام SealedSecrets أو External Secrets/Vault', en: 'Never—base64 is trivial encoding, not encryption; use External Secrets, Vault, or SOPS/SealedSecrets'},
              {ar: 'نعم لأنه مشفر بـ AES-256 افتراضياً', en: 'Yes, because base64 uses AES-256 encryption'},
            ],
            correctIndex: 0,
            explanation: {
              ar: 'أي شخص يمكنه فك base64 بـ echo "..." | base64 -d فوراً. استخدم Vault أو AWS Secrets Manager مع External Secrets.',
              en: 'Anyone with read access can decode base64 in one command. Always keep secrets outside Git or encrypted with KMS/SOPS.',
            },
          },
        ],
      },
    ],
  },
];

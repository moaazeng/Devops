export type Language = 'ar' | 'en';

export type WorkspaceView = 'curriculum' | 'incidents' | 'interview' | 'cheatsheet';

export type WorkbenchTab = 'theory' | 'terminal' | 'blueprint' | 'quiz';

export interface LocalizedText {
  ar: string;
  en: string;
}

export type NodeStatus = 'idle' | 'active' | 'healthy' | 'warning' | 'error';

export interface DiagramNode {
  id: string;
  label: LocalizedText;
  sublabel?: string;
  icon: string;
  x: number;
  y: number;
  role: LocalizedText;
  commonFailure: LocalizedText;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface SimulationMetric {
  label: LocalizedText;
  value: string;
  tone: 'neutral' | 'nominal' | 'warning' | 'critical';
}

export interface SimulationStep {
  id: string;
  title: LocalizedText;
  narration: LocalizedText;
  tradeoff?: LocalizedText;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  nodeStatuses: Record<string, NodeStatus>;
  metrics: SimulationMetric[];
}

export interface LabObjective {
  id: string;
  instruction: LocalizedText;
  hintCommand: string;
}

export interface TerminalCommandRule {
  match: string[];
  output: string;
  isError?: boolean;
  marksObjective?: string;
}

export interface TerminalLab {
  promptUser: string;
  missionTitle: LocalizedText;
  scenarioContext: LocalizedText;
  objectives: LabObjective[];
  commands: TerminalCommandRule[];
  virtualFiles: Record<string, string>;
}

export interface BlueprintHighlight {
  lineRange: string;
  title: LocalizedText;
  explanation: LocalizedText;
}

export interface AnnotatedBlueprint {
  filename: string;
  language: string;
  summary: LocalizedText;
  code: string;
  highlights: BlueprintHighlight[];
}

export interface QuizQuestion {
  id: string;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface OptimizationImpact {
  category: 'finops' | 'speed' | 'reliability';
  metricTitle: LocalizedText;
  beforeLabel: LocalizedText;
  afterLabel: LocalizedText;
  beforeValue: string;
  afterValue: string;
  improvementBadge: LocalizedText;
  improvementPct: number;
}

export type ConceptColorTone = 'blue' | 'emerald' | 'violet' | 'amber' | 'rose';

export interface MindMapChildNode {
  id: string;
  label: LocalizedText;
  detail: LocalizedText;
  commandSnippet?: string;
  pitfallNote?: LocalizedText;
}

export interface MindMapBranch {
  id: string;
  title: LocalizedText;
  tone: ConceptColorTone;
  icon: string;
  summary: LocalizedText;
  children: MindMapChildNode[];
}

export interface LessonMindMap {
  rootTitle: LocalizedText;
  rootSubtitle: LocalizedText;
  branches: MindMapBranch[];
}

export interface YoutubeMasteryCard {
  id: string;
  channel: string;
  channelLang: 'AR' | 'EN';
  seriesTitle: LocalizedText;
  analogyTitle: LocalizedText;
  analogyBody: LocalizedText;
  keyTakeaways: LocalizedText[];
  searchHintUrl: string;
}

export type TokenRole = 'command' | 'flag' | 'target' | 'value' | 'operator' | 'comment';

export interface CommandLineToken {
  text: string;
  role: TokenRole;
  meaning: LocalizedText;
}

export type CommandLineRole = 'setup' | 'core' | 'flag' | 'pipe' | 'danger' | 'verify';

export interface AnnotatedCommandLine {
  lineNumber: number;
  rawLine: string;
  role: CommandLineRole;
  explanation: LocalizedText;
  tokens?: CommandLineToken[];
}

export interface AnnotatedCommandExample {
  id: string;
  title: LocalizedText;
  context: LocalizedText;
  lines: AnnotatedCommandLine[];
  expectedInsight: LocalizedText;
}

export interface StudyArticle {
  id: string;
  title: LocalizedText;
  tone: ConceptColorTone;
  icon: string;
  readingMin: number;
  deepExplanation: LocalizedText;
  bulletPoints: LocalizedText[];
  doDontPair?: {
    wrongApproach: LocalizedText;
    rightApproach: LocalizedText;
  };
  annotatedCommand: AnnotatedCommandExample;
}

export interface LessonDeepGuide {
  mindMap: LessonMindMap;
  youtubeCards: YoutubeMasteryCard[];
  studyArticles: StudyArticle[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  number: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  durationMin: number;
  level: LocalizedText;
  optimizationImpact?: OptimizationImpact;
  theoryBlocks: {
    heading: LocalizedText;
    body: LocalizedText;
  }[];
  deepGuide?: LessonDeepGuide;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  steps: SimulationStep[];
  scenarioVariant?: {
    toggleLabel: LocalizedText;
    steps: SimulationStep[];
  };
  terminalLab: TerminalLab;
  blueprint: AnnotatedBlueprint;
  quiz: QuizQuestion[];
}

export interface DevOpsModule {
  id: string;
  order: string;
  title: LocalizedText;
  summary: LocalizedText;
  lessons: Lesson[];
}

export interface IncidentScenario {
  id: string;
  severity: 'SEV-1' | 'SEV-2';
  title: LocalizedText;
  service: string;
  durationHint: string;
  symptomAlert: LocalizedText;
  initialLogs: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  brokenState: {
    nodeStatuses: Record<string, NodeStatus>;
    activeEdgeIds: string[];
    metrics: SimulationMetric[];
  };
  healthyState: {
    nodeStatuses: Record<string, NodeStatus>;
    activeEdgeIds: string[];
    metrics: SimulationMetric[];
  };
  diagnosticCommands: TerminalCommandRule[];
  virtualFiles: Record<string, string>;
  rootCauseOptions: {
    id: string;
    text: LocalizedText;
    isCorrect: boolean;
    feedback: LocalizedText;
  }[];
  remediationOptions: {
    id: string;
    commandOrPatch: string;
    label: LocalizedText;
    isCorrect: boolean;
    feedback: LocalizedText;
  }[];
  postmortemTakeaway: LocalizedText;
}

export interface InterviewTopic {
  id: string;
  category: LocalizedText;
  question: LocalizedText;
  seniorAnswer: LocalizedText;
  redFlag: LocalizedText;
  commandProof?: string;
}

export interface CheatsheetGroup {
  id: string;
  title: LocalizedText;
  tool: string;
  items: {
    command: string;
    purpose: LocalizedText;
  }[];
}

export type InterviewDifficulty = 'junior' | 'mid' | 'senior';

export type InterviewFocusTag =
  | 'Architecture'
  | 'Troubleshooting'
  | 'Security & IAM'
  | 'CI/CD'
  | 'FinOps'
  | 'Networking'
  | 'Kubernetes'
  | 'Cloud';

export interface InterviewQuestionEntry {
  id: string;
  number: number;
  domainId: string;
  domainLabel: LocalizedText;
  difficulty: InterviewDifficulty;
  focusTag: InterviewFocusTag;
  questionEn: string;
  explanationAr: string;
  seniorAnswerEn: string;
  seniorAnswerAr: string;
  redFlagAr: string;
  commandProof?: string;
  relatedLessonId: string;
  targetTab: WorkbenchTab;
}

export interface MockInterviewResult {
  id: string;
  timestamp: string;
  tier: InterviewDifficulty | 'mixed';
  domainId: string;
  totalQuestions: number;
  nailedCount: number;
  partialCount: number;
  missedCount: number;
  scorePct: number;
}


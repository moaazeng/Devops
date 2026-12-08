import {
  computed,
  effect,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {ALL_LESSONS, DEVOPS_MODULES} from '../data/curriculum';
import {INCIDENT_SCENARIOS} from '../data/incidents-and-prep';
import {
  InterviewQuestionEntry,
  Language,
  Lesson,
  LessonDeepGuide,
  LocalizedText,
  MockInterviewResult,
  WorkbenchTab,
  WorkspaceView,
} from '../models/devops.model';

interface PersistedProgress {
  language: Language;
  activeLessonId: string;
  completedLessons: string[];
  completedObjectives: Record<string, string[]>;
  understoodConcepts: string[];
  resolvedIncidents: string[];
  quizAnswers: Record<string, number>;
  masteredQuestionIds: string[];
  reviewQuestionIds: string[];
  mockHistory: MockInterviewResult[];
}

const STORAGE_KEY = 'devops_to_scale_progress_v1';

@Injectable({providedIn: 'root'})
export class AcademyStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly modules = DEVOPS_MODULES;
  readonly allLessons = ALL_LESSONS;
  readonly incidents = INCIDENT_SCENARIOS;

  readonly language = signal<Language>('ar');
  readonly activeView = signal<WorkspaceView>('curriculum');
  readonly activeLessonId = signal<string>(ALL_LESSONS[0].id);
  readonly activeWorkbenchTab = signal<WorkbenchTab>('theory');
  readonly sidebarOpen = signal<boolean>(true);
  readonly searchQuery = signal<string>('');

  readonly completedLessons = signal<string[]>([]);
  readonly completedObjectives = signal<Record<string, string[]>>({});
  readonly understoodConcepts = signal<string[]>([]);
  readonly resolvedIncidents = signal<string[]>([]);
  readonly quizAnswers = signal<Record<string, number>>({});

  readonly masteredQuestionIds = signal<string[]>([]);
  readonly reviewQuestionIds = signal<string[]>([]);
  readonly mockHistory = signal<MockInterviewResult[]>([]);

  readonly deepGuides = signal<Record<string, LessonDeepGuide>>({});
  private readonly loadedGuideGroups = new Set<string>();

  readonly interviewBank = signal<InterviewQuestionEntry[]>([]);
  readonly interviewBankLoading = signal<boolean>(false);
  readonly interviewBankError = signal<boolean>(false);
  private interviewBankLoaded = false;

  readonly activeLesson = computed<Lesson>(() => {
    const id = this.activeLessonId();
    return this.allLessons.find((l) => l.id === id) ?? this.allLessons[0];
  });

  readonly activeModule = computed(() => {
    const lesson = this.activeLesson();
    return this.modules.find((m) => m.id === lesson.moduleId) ?? this.modules[0];
  });

  readonly activeDeepGuide = computed<LessonDeepGuide | null>(() => {
    const lesson = this.activeLesson();
    return this.deepGuides()[lesson.id] ?? lesson.deepGuide ?? null;
  });

  readonly filteredModules = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) {
      return this.modules;
    }
    return this.modules
      .map((mod) => ({
        ...mod,
        lessons: mod.lessons.filter(
          (l) =>
            l.title.en.toLowerCase().includes(q) ||
            l.title.ar.toLowerCase().includes(q) ||
            l.subtitle.en.toLowerCase().includes(q) ||
            l.subtitle.ar.toLowerCase().includes(q) ||
            l.number.toLowerCase().includes(q),
        ),
      }))
      .filter(
        (mod) =>
          mod.lessons.length > 0 ||
          mod.title.en.toLowerCase().includes(q) ||
          mod.title.ar.toLowerCase().includes(q),
      );
  });

  readonly overallProgressPct = computed(() => {
    const total = this.allLessons.length;
    if (total === 0) return 0;
    return Math.round((this.completedLessons().length / total) * 100);
  });

  readonly activeLessonIndex = computed(() => {
    const id = this.activeLesson().id;
    return this.allLessons.findIndex((l) => l.id === id);
  });

  readonly prevLesson = computed<Lesson | null>(() => {
    const idx = this.activeLessonIndex();
    return idx > 0 ? this.allLessons[idx - 1] : null;
  });

  readonly nextLesson = computed<Lesson | null>(() => {
    const idx = this.activeLessonIndex();
    return idx >= 0 && idx < this.allLessons.length - 1
      ? this.allLessons[idx + 1]
      : null;
  });

  constructor() {
    if (this.isBrowser) {
      this.hydrateFromStorage();
      effect(() => {
        const lang = this.language();
        const html = this.document.documentElement;
        html.lang = lang;
        html.dir = lang === 'ar' ? 'rtl' : 'ltr';
      });
      effect(() => {
        this.persistToStorage();
      });
      effect(() => {
        const modId = this.activeModule().id;
        void this.ensureModuleGuideLoaded(modId);
      });
    }
  }

  t(text: LocalizedText): string {
    return this.language() === 'ar' ? text.ar : text.en;
  }

  toggleLanguage(): void {
    this.language.update((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }

  setLanguage(lang: Language): void {
    this.language.set(lang);
  }

  selectLesson(lessonId: string): void {
    this.activeLessonId.set(lessonId);
    this.activeView.set('curriculum');
    this.activeWorkbenchTab.set('theory');
  }

  jumpToLessonLab(lessonId: string, tab: WorkbenchTab = 'terminal'): void {
    const target =
      this.allLessons.find((l) => l.id === lessonId) ?? this.allLessons[0];
    this.activeLessonId.set(target.id);
    this.activeView.set('curriculum');
    this.activeWorkbenchTab.set(tab);
    void this.ensureModuleGuideLoaded(target.moduleId);
  }

  toggleLessonComplete(lessonId: string): void {
    this.completedLessons.update((list) =>
      list.includes(lessonId)
        ? list.filter((id) => id !== lessonId)
        : [...list, lessonId],
    );
  }

  markLessonComplete(lessonId: string): void {
    this.completedLessons.update((list) =>
      list.includes(lessonId) ? list : [...list, lessonId],
    );
  }

  isLessonCompleted(lessonId: string): boolean {
    return this.completedLessons().includes(lessonId);
  }

  markObjectiveCompleted(lessonId: string, objectiveId: string): void {
    this.completedObjectives.update((map) => {
      const current = map[lessonId] ?? [];
      if (current.includes(objectiveId)) return map;
      return {...map, [lessonId]: [...current, objectiveId]};
    });

    const lesson = this.allLessons.find((l) => l.id === lessonId);
    if (lesson) {
      const updated = this.completedObjectives()[lessonId] ?? [];
      if (updated.length >= lesson.terminalLab.objectives.length) {
        this.markLessonComplete(lessonId);
      }
    }
  }

  isObjectiveCompleted(lessonId: string, objectiveId: string): boolean {
    return (this.completedObjectives()[lessonId] ?? []).includes(objectiveId);
  }

  getCompletedObjectiveIds(lessonId: string): string[] {
    return this.completedObjectives()[lessonId] ?? [];
  }

  toggleConceptUnderstood(lessonId: string, branchId: string): void {
    const key = `${lessonId}:${branchId}`;
    this.understoodConcepts.update((list) =>
      list.includes(key) ? list.filter((k) => k !== key) : [...list, key],
    );
  }

  isConceptUnderstood(lessonId: string, branchId: string): boolean {
    return this.understoodConcepts().includes(`${lessonId}:${branchId}`);
  }

  toggleQuestionMastered(questionId: string): void {
    this.masteredQuestionIds.update((list) =>
      list.includes(questionId)
        ? list.filter((id) => id !== questionId)
        : [...list, questionId],
    );
    this.reviewQuestionIds.update((list) => list.filter((id) => id !== questionId));
  }

  toggleQuestionReview(questionId: string): void {
    this.reviewQuestionIds.update((list) =>
      list.includes(questionId)
        ? list.filter((id) => id !== questionId)
        : [...list, questionId],
    );
    this.masteredQuestionIds.update((list) => list.filter((id) => id !== questionId));
  }

  isQuestionMastered(questionId: string): boolean {
    return this.masteredQuestionIds().includes(questionId);
  }

  isQuestionForReview(questionId: string): boolean {
    return this.reviewQuestionIds().includes(questionId);
  }

  recordMockResult(result: MockInterviewResult): void {
    this.mockHistory.update((list) => [result, ...list].slice(0, 15));
  }

  markIncidentResolved(incidentId: string): void {
    this.resolvedIncidents.update((list) =>
      list.includes(incidentId) ? list : [...list, incidentId],
    );
  }

  recordQuizAnswer(questionId: string, optionIndex: number): void {
    this.quizAnswers.update((map) => ({...map, [questionId]: optionIndex}));
  }

  resetProgress(): void {
    this.completedLessons.set([]);
    this.completedObjectives.set({});
    this.understoodConcepts.set([]);
    this.resolvedIncidents.set([]);
    this.quizAnswers.set({});
    this.masteredQuestionIds.set([]);
    this.reviewQuestionIds.set([]);
    this.mockHistory.set([]);
  }

  async ensureModuleGuideLoaded(moduleId: string): Promise<void> {
    const group =
      moduleId === 'linux-networking' ||
      moduleId === 'git-artifacts' ||
      moduleId === 'docker-containers'
        ? 'part1'
        : moduleId === 'cicd-pipelines' ||
            moduleId === 'kubernetes-gitops' ||
            moduleId === 'iac-terraform-ansible'
          ? 'part2'
          : moduleId === 'aws-devops' || moduleId === 'azure-devops'
            ? 'part4'
            : 'part3';

    if (this.loadedGuideGroups.has(group)) return;
    this.loadedGuideGroups.add(group);

    try {
      if (group === 'part1') {
        const mod = await import('../data/deep-guide-part1');
        this.deepGuides.update((prev) => ({...prev, ...mod.DEEP_GUIDES_PART_1}));
      } else if (group === 'part2') {
        const mod = await import('../data/deep-guide-part2');
        this.deepGuides.update((prev) => ({...prev, ...mod.DEEP_GUIDES_PART_2}));
      } else if (group === 'part4') {
        const mod = await import('../data/deep-guide-part4');
        this.deepGuides.update((prev) => ({...prev, ...mod.DEEP_GUIDES_PART_4}));
      } else {
        const mod = await import('../data/deep-guide-part3');
        this.deepGuides.update((prev) => ({...prev, ...mod.DEEP_GUIDES_PART_3}));
      }
    } catch {
      this.loadedGuideGroups.delete(group);
    }
  }

  async ensureInterviewBankLoaded(): Promise<void> {
    if (this.interviewBankLoaded || this.interviewBankLoading()) return;
    this.interviewBankLoading.set(true);
    this.interviewBankError.set(false);
    try {
      const [p1, p2, p3, p4] = await Promise.all([
        import('../data/interview-bank-part1'),
        import('../data/interview-bank-part2'),
        import('../data/interview-bank-part3'),
        import('../data/interview-bank-part4'),
      ]);
      const combined = [
        ...p1.INTERVIEW_BANK_PART_1,
        ...p2.INTERVIEW_BANK_PART_2,
        ...p3.INTERVIEW_BANK_PART_3,
        ...p4.INTERVIEW_BANK_PART_4,
      ].sort((a, b) => a.number - b.number);
      this.interviewBank.set(combined);
      this.interviewBankLoaded = true;
    } catch {
      this.interviewBankError.set(true);
    } finally {
      this.interviewBankLoading.set(false);
    }
  }

  private hydrateFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
      if (parsed.language === 'ar' || parsed.language === 'en') {
        this.language.set(parsed.language);
      }
      if (
        parsed.activeLessonId &&
        this.allLessons.some((l) => l.id === parsed.activeLessonId)
      ) {
        this.activeLessonId.set(parsed.activeLessonId);
      }
      if (Array.isArray(parsed.completedLessons)) {
        this.completedLessons.set(parsed.completedLessons);
      }
      if (parsed.completedObjectives && typeof parsed.completedObjectives === 'object') {
        this.completedObjectives.set(parsed.completedObjectives);
      }
      if (Array.isArray(parsed.understoodConcepts)) {
        this.understoodConcepts.set(parsed.understoodConcepts);
      }
      if (Array.isArray(parsed.resolvedIncidents)) {
        this.resolvedIncidents.set(parsed.resolvedIncidents);
      }
      if (parsed.quizAnswers && typeof parsed.quizAnswers === 'object') {
        this.quizAnswers.set(parsed.quizAnswers);
      }
      if (Array.isArray(parsed.masteredQuestionIds)) {
        this.masteredQuestionIds.set(parsed.masteredQuestionIds);
      }
      if (Array.isArray(parsed.reviewQuestionIds)) {
        this.reviewQuestionIds.set(parsed.reviewQuestionIds);
      }
      if (Array.isArray(parsed.mockHistory)) {
        this.mockHistory.set(parsed.mockHistory);
      }
    } catch {
      // Ignore malformed storage state
    }
  }

  private persistToStorage(): void {
    try {
      const snapshot: PersistedProgress = {
        language: this.language(),
        activeLessonId: this.activeLessonId(),
        completedLessons: this.completedLessons(),
        completedObjectives: this.completedObjectives(),
        understoodConcepts: this.understoodConcepts(),
        resolvedIncidents: this.resolvedIncidents(),
        quizAnswers: this.quizAnswers(),
        masteredQuestionIds: this.masteredQuestionIds(),
        reviewQuestionIds: this.reviewQuestionIds(),
        mockHistory: this.mockHistory(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }
  }
}

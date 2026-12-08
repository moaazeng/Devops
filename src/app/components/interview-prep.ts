import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {
  CHEATSHEET_GROUPS,
  INTERVIEW_TOPICS,
} from '../data/incidents-and-prep';
import {AcademyStore} from '../services/academy-store';

@Component({
  selector: 'app-interview-prep',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[1280px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <!-- Header & Language Switcher -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div class="space-y-1.5 max-w-2xl">
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <span class="font-semibold text-sky-700">
              {{ mode() === 'interview' ? 'SENIOR INTERVIEW READINESS' : 'DAILY PRODUCTION CHEATSHEET' }}
            </span>
            <span aria-hidden="true">·</span>
            <span>{{ store.language() === 'ar' ? 'جاهزية يوم العمل الأول' : 'Day-One Job Readiness' }}</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            @if (mode() === 'interview') {
              {{ store.language() === 'ar' ? 'أسئلة مقابلات DevOps وأخطاء المبتدئين الشائعة' : 'DevOps Engineering Interview Bank & Senior Answers' }}
            } @else {
              {{ store.language() === 'ar' ? 'مرجع الأوامر اليومية السريع (Production Cheatsheet)' : 'Production Operations Command Cheatsheet' }}
            }
          </h1>
          <p class="text-sm text-slate-600 leading-relaxed">
            @if (mode() === 'interview') {
              {{ store.language() === 'ar' ? 'أسئلة سيناريوهات حقيقية تُسأل في مقابلات الشركات مع الإجابة النموذجية، والأخطاء التي تكشف نقص الخبرة.' : 'Real scenario-based questions asked in DevOps interviews, paired with senior answers, red flags, and CLI proof.' }}
            } @else {
              {{ store.language() === 'ar' ? 'الأوامر العملية التي يستخدمها مهندسو DevOps يومياً في Linux و Docker و Kubernetes و Terraform.' : 'High-frequency production commands across Linux, Docker, Kubernetes, and Terraform ready to copy.' }}
            }
          </p>
        </div>

        <div class="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-auto">
          <button
            type="button"
            (click)="store.setLanguage('ar')"
            class="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            [class.bg-white]="store.language() === 'ar'"
            [class.text-slate-900]="store.language() === 'ar'"
            [class.text-slate-600]="store.language() !== 'ar'"
          >
            عربي
          </button>
          <button
            type="button"
            (click)="store.setLanguage('en')"
            class="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            [class.bg-white]="store.language() === 'en'"
            [class.text-slate-900]="store.language() === 'en'"
            [class.text-slate-600]="store.language() !== 'en'"
          >
            English
          </button>
        </div>
      </div>

      @if (mode() === 'interview') {
        <!-- Category Filter Tabs -->
        <div class="flex flex-wrap items-center gap-1.5">
          @for (cat of categories(); track cat) {
            <button
              type="button"
              (click)="selectedCategory.set(cat)"
              class="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              [class.bg-blue-600]="selectedCategory() === cat"
              [class.text-white]="selectedCategory() === cat"
              [class.border-blue-600]="selectedCategory() === cat"
              [class.bg-white]="selectedCategory() !== cat"
              [class.text-slate-700]="selectedCategory() !== cat"
              [class.border-slate-200]="selectedCategory() !== cat"
              [class.hover:bg-blue-50]="selectedCategory() !== cat"
            >
              {{ cat }}
            </button>
          }
        </div>

        <!-- Interview Cards -->
        <div class="space-y-4">
          @for (topic of filteredTopics(); track topic.id) {
            @let isOpen = expandedIds().includes(topic.id);
            <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                (click)="toggleTopic(topic.id)"
                class="w-full text-start p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <div class="space-y-1.5">
                  <div class="text-xs font-mono text-sky-700 font-medium">
                    {{ store.t(topic.category) }}
                  </div>
                  <h2 class="text-base font-semibold text-slate-900 leading-snug">
                    {{ store.t(topic.question) }}
                  </h2>
                </div>
                <mat-icon class="text-slate-400 shrink-0 mt-1">
                  {{ isOpen ? 'expand_less' : 'expand_more' }}
                </mat-icon>
              </button>

              @if (isOpen) {
                <div class="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                  <div class="space-y-1.5">
                    <div class="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                      <mat-icon class="!text-[16px] !w-4 !h-4 text-emerald-600">verified</mat-icon>
                      <span>{{ store.language() === 'ar' ? 'الإجابة الاحترافية (Senior Level):' : 'Senior Engineer Answer:' }}</span>
                    </div>
                    <p class="text-sm text-slate-700 leading-relaxed">
                      {{ store.t(topic.seniorAnswer) }}
                    </p>
                  </div>

                  <div class="p-3.5 rounded-lg bg-amber-50 border border-amber-200 space-y-1">
                    <div class="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                      <mat-icon class="!text-[16px] !w-4 !h-4 text-amber-700">report_problem</mat-icon>
                      <span>{{ store.language() === 'ar' ? 'خطأ يضعف موقفك (Red Flag):' : 'Common Interview Red Flag:' }}</span>
                    </div>
                    <p class="text-xs text-amber-900/90 leading-relaxed">
                      {{ store.t(topic.redFlag) }}
                    </p>
                  </div>

                  @if (topic.commandProof) {
                    <pre
                      dir="ltr"
                      class="rounded-lg bg-[#0F172A] text-sky-200 p-3 text-xs font-mono overflow-x-auto"
                    ><code>{{ topic.commandProof }}</code></pre>
                  }
                </div>
              }
            </div>
          }
        </div>
      } @else {
        <!-- Production Command Cheatsheet -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          @for (group of cheatsheetGroups; track group.id) {
            <section class="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 class="text-base font-semibold text-slate-900">
                  {{ store.t(group.title) }}
                </h2>
                <span class="font-mono text-xs text-sky-700 font-medium">{{ group.tool }}</span>
              </div>
              <div class="space-y-3">
                @for (item of group.items; track item.command) {
                  <div class="space-y-1.5 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <div class="flex items-center justify-between gap-2" dir="ltr">
                      <code class="text-xs font-mono font-medium text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md overflow-x-auto">
                        {{ item.command }}
                      </code>
                      <button
                        type="button"
                        (click)="copyCommand(item.command)"
                        class="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <mat-icon class="!text-[13px] !w-3.5 !h-3.5">
                          {{ lastCopied() === item.command ? 'check' : 'content_copy' }}
                        </mat-icon>
                        <span>{{ lastCopied() === item.command ? 'Copied' : 'Copy' }}</span>
                      </button>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">
                      {{ store.t(item.purpose) }}
                    </p>
                  </div>
                }
              </div>
            </section>
          }
        </div>
      }
    </div>
  `,
})
export class InterviewPrep {
  readonly store = inject(AcademyStore);
  private readonly platformId = inject(PLATFORM_ID);

  readonly mode = input<'interview' | 'cheatsheet'>('interview');

  readonly topics = INTERVIEW_TOPICS;
  readonly cheatsheetGroups = CHEATSHEET_GROUPS;

  readonly selectedCategory = signal<string>('All');
  readonly expandedIds = signal<string[]>([INTERVIEW_TOPICS[0].id]);
  readonly lastCopied = signal<string | null>(null);

  readonly categories = computed(() => {
    const cats = Array.from(new Set(this.topics.map((t) => t.category.en)));
    return ['All', ...cats];
  });

  readonly filteredTopics = computed(() => {
    const cat = this.selectedCategory();
    if (cat === 'All') return this.topics;
    return this.topics.filter((t) => t.category.en === cat);
  });

  toggleTopic(id: string): void {
    this.expandedIds.update((list) =>
      list.includes(id) ? list.filter((i) => i !== id) : [...list, id],
    );
  }

  copyCommand(cmd: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    navigator.clipboard?.writeText(cmd);
    this.lastCopied.set(cmd);
    setTimeout(() => {
      if (this.lastCopied() === cmd) {
        this.lastCopied.set(null);
      }
    }, 1600);
  }
}

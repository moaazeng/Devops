import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {CHEATSHEET_GROUPS} from '../data/incidents-and-prep';
import {
  InterviewDifficulty,
  InterviewQuestionEntry,
  MockInterviewResult,
} from '../models/devops.model';
import {AcademyStore} from '../services/academy-store';

type InterviewSubMode = 'bank' | 'mock';
type BankStatusFilter = 'all' | 'review' | 'mastered' | 'unreviewed';
type TierFilter = 'all' | InterviewDifficulty;
type MockStage = 'setup' | 'active' | 'summary';
type MockGrade = 'nailed' | 'partial' | 'missed';

interface MockAnswerRecord {
  question: InterviewQuestionEntry;
  grade: MockGrade;
}

@Component({
  selector: 'app-interview-prep',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[1280px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <!-- Header & Language Switcher -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div class="space-y-1.5 max-w-3xl">
          <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span class="font-semibold text-sky-700 tracking-wide">
              @if (mode() === 'interview') {
                {{
                  store.language() === 'ar'
                    ? 'ENTERPRISE INTERVIEW HUB · 400+ SCENARIOS'
                    : 'ENTERPRISE INTERVIEW HUB · 400+ SCENARIOS'
                }}
              } @else {
                DAILY PRODUCTION CHEATSHEET
              }
            </span>
            <span aria-hidden="true">·</span>
            <span>
              @if (mode() === 'interview') {
                {{
                  store.language() === 'ar'
                    ? 'Junior → Mid → Senior · أسئلة الشركات بالإنجليزية والشرح بالعربية'
                    : 'Junior → Mid → Senior · English Prompts & Arabic Explanations'
                }}
              } @else {
                {{ store.language() === 'ar' ? 'جاهزية يوم العمل الأول' : 'Day-One Job Readiness' }}
              }
            </span>
          </div>

          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            @if (mode() === 'interview') {
              {{
                store.language() === 'ar'
                  ? 'بنك أهم 400 سؤال مقابلات DevOps ومحاكاة المقابلة الحية'
                  : '400-Question Enterprise DevOps Interview Bank & Mock Simulator'
              }}
            } @else {
              {{
                store.language() === 'ar'
                  ? 'مرجع الأوامر اليومية السريع (Linux · K8s · AWS · Azure)'
                  : 'Production Operations Command Cheatsheet (Linux · K8s · AWS · Azure)'
              }}
            }
          </h1>

          <p class="text-sm text-slate-600 leading-relaxed">
            @if (mode() === 'interview') {
              {{
                store.language() === 'ar'
                  ? 'أسئلة حقيقية كما تُطرح في مقابلات الشركات الكبرى بالإنجليزية، مع شرح تقني معمق بالعربية، وإجابة Senior، وأخطاء Red Flags، وربط مباشر باللاب العملي.'
                  : 'Authentic English prompts asked in enterprise interviews, paired with deep Arabic technical breakdowns, Senior model answers, red flags, and direct links to interactive labs.'
              }}
            } @else {
              {{
                store.language() === 'ar'
                  ? 'الأوامر العملية التي يستخدمها مهندسو DevOps يومياً في Linux و Docker و Kubernetes و Terraform و AWS و Azure.'
                  : 'High-frequency production commands across Linux, Docker, Kubernetes, Terraform, AWS, and Azure ready to copy.'
              }}
            }
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3 self-start lg:self-auto">
          @if (mode() === 'interview') {
            <div class="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                (click)="setSubMode('bank')"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                [class.bg-white]="subMode() === 'bank'"
                [class.text-blue-700]="subMode() === 'bank'"
                [class.shadow-xs]="subMode() === 'bank'"
                [class.text-slate-600]="subMode() !== 'bank'"
              >
                <mat-icon class="!text-[16px] !w-4 !h-4">library_books</mat-icon>
                <span>{{ store.language() === 'ar' ? 'بنك الـ 400 سؤال' : '400 Question Bank' }}</span>
              </button>
              <button
                type="button"
                (click)="setSubMode('mock')"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                [class.bg-white]="subMode() === 'mock'"
                [class.text-emerald-700]="subMode() === 'mock'"
                [class.shadow-xs]="subMode() === 'mock'"
                [class.text-slate-600]="subMode() !== 'mock'"
              >
                <mat-icon class="!text-[16px] !w-4 !h-4">timer</mat-icon>
                <span>{{ store.language() === 'ar' ? 'محاكاة مقابلة حية' : 'Live Mock Interview' }}</span>
              </button>
            </div>
          }

          <div class="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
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
      </div>

      @if (mode() === 'interview') {
        <!-- Compact Progress Telemetry Strip (unboxed tabular metrics) -->
        <div class="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-600">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 tabular-nums">
            <span class="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <mat-icon class="!text-[16px] !w-4 !h-4">task_alt</mat-icon>
              <span>
                {{ store.language() === 'ar' ? 'تم إتقانه:' : 'Mastered:' }}
                {{ masteredCount() }} / {{ totalBankCount() }}
              </span>
            </span>
            <span aria-hidden="true" class="text-slate-300">·</span>
            <span class="inline-flex items-center gap-1.5 font-medium text-amber-700">
              <mat-icon class="!text-[16px] !w-4 !h-4">bookmark</mat-icon>
              <span>
                {{ store.language() === 'ar' ? 'يحتاج مراجعة:' : 'Flagged for Review:' }}
                {{ reviewCount() }}
              </span>
            </span>
            @if (latestMockResult(); as latest) {
              <span aria-hidden="true" class="text-slate-300">·</span>
              <span class="inline-flex items-center gap-1.5 font-medium text-blue-700">
                <mat-icon class="!text-[16px] !w-4 !h-4">assessment</mat-icon>
                <span>
                  {{ store.language() === 'ar' ? 'آخر محاكاة:' : 'Latest Mock:' }}
                  {{ latest.scorePct }}% ({{ latest.totalQuestions }}Q)
                </span>
              </span>
            }
          </div>

          <div class="w-full sm:w-44 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-300"
              [style.width.%]="masteredPct()"
            ></div>
          </div>
        </div>

        <!-- Async Loading / Error States -->
        @if (store.interviewBankLoading() && totalBankCount() === 0) {
          <div class="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <mat-icon class="!text-[32px] !w-8 !h-8 text-blue-600 animate-spin">autorenew</mat-icon>
            <p class="text-sm font-medium text-slate-700">
              {{
                store.language() === 'ar'
                  ? 'جاري تحميل بنك الـ 400 سؤال وشروحاتها العملية...'
                  : 'Loading 400 enterprise DevOps interview questions...'
              }}
            </p>
          </div>
        } @else if (store.interviewBankError()) {
          <div class="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center space-y-3">
            <p class="text-sm font-medium text-rose-800">
              {{
                store.language() === 'ar'
                  ? 'تعذر تحميل بنك الأسئلة مؤقتاً. حاول مرة أخرى.'
                  : 'Failed to load interview question bank. Please retry.'
              }}
            </p>
            <button
              type="button"
              (click)="retryLoadBank()"
              class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              <mat-icon class="!text-[16px] !w-4 !h-4">refresh</mat-icon>
              <span>{{ store.language() === 'ar' ? 'إعادة المحاولة' : 'Retry' }}</span>
            </button>
          </div>
        } @else if (subMode() === 'bank') {
          <!-- ==================== 400 QUESTION BANK MODE ==================== -->
          <section class="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
              <!-- Search Input -->
              <div class="md:col-span-5 relative">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none">
                  search
                </mat-icon>
                <input
                  type="text"
                  [value]="searchText()"
                  (input)="onSearchInput($event)"
                  [placeholder]="
                    store.language() === 'ar'
                      ? 'ابحث بسؤال إنجليزي، شرح عربي، أمر CLI، أو رقم #305...'
                      : 'Search English prompt, Arabic explanation, CLI command, or #305...'
                  "
                  class="w-full ps-9 pe-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
                @if (searchText()) {
                  <button
                    type="button"
                    (click)="clearSearch()"
                    [attr.aria-label]="store.language() === 'ar' ? 'مسح البحث' : 'Clear search'"
                    class="absolute top-1/2 -translate-y-1/2 end-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <mat-icon class="!text-[16px] !w-4 !h-4">close</mat-icon>
                  </button>
                }
              </div>

              <!-- Domain Dropdown -->
              <div class="md:col-span-4">
                <select
                  [value]="selectedDomain()"
                  (change)="onDomainChange($event)"
                  [attr.aria-label]="store.language() === 'ar' ? 'تصفية حسب القسم' : 'Filter by domain'"
                  class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500 focus:bg-white cursor-pointer"
                >
                  <option value="all">
                    {{
                      store.language() === 'ar'
                        ? 'كل الأقسام الـ 11 (' + totalBankCount() + ' سؤال)'
                        : 'All 11 Domains (' + totalBankCount() + ' Questions)'
                    }}
                  </option>
                  @for (dom of domainOptions(); track dom.id) {
                    <option [value]="dom.id">
                      {{ store.t(dom.label) }} ({{ dom.count }})
                    </option>
                  }
                </select>
              </div>

              <!-- Status Filter Dropdown -->
              <div class="md:col-span-3">
                <select
                  [value]="selectedStatus()"
                  (change)="onStatusChange($event)"
                  [attr.aria-label]="store.language() === 'ar' ? 'تصفية حسب الحالة' : 'Filter by mastery status'"
                  class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500 focus:bg-white cursor-pointer"
                >
                  <option value="all">{{ store.language() === 'ar' ? 'كل الحالات' : 'All Statuses' }}</option>
                  <option value="review">{{ store.language() === 'ar' ? 'المحددة للمراجعة' : 'Flagged for Review' }}</option>
                  <option value="mastered">{{ store.language() === 'ar' ? 'التي تم إتقانها' : 'Mastered' }}</option>
                  <option value="unreviewed">{{ store.language() === 'ar' ? 'لم تُراجع بعد' : 'Not Yet Reviewed' }}</option>
                </select>
              </div>
            </div>

            <!-- Difficulty Tier Tabs + Result Summary -->
            <div class="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
              <div class="flex flex-wrap items-center gap-1.5">
                @for (tier of tierOptions; track tier) {
                  <button
                    type="button"
                    (click)="setTierFilter(tier)"
                    class="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    [class.bg-blue-600]="selectedTier() === tier"
                    [class.text-white]="selectedTier() === tier"
                    [class.border-blue-600]="selectedTier() === tier"
                    [class.bg-white]="selectedTier() !== tier"
                    [class.text-slate-700]="selectedTier() !== tier"
                    [class.border-slate-200]="selectedTier() !== tier"
                    [class.hover:bg-slate-50]="selectedTier() !== tier"
                  >
                    {{ getTierLabel(tier) }}
                  </button>
                }
              </div>

              <div class="flex flex-wrap items-center gap-2 text-xs text-slate-600 tabular-nums">
                <span>
                  {{
                    store.language() === 'ar'
                      ? 'عرض ' + filteredQuestions().length + ' من ' + totalBankCount() + ' سؤال'
                      : 'Showing ' + filteredQuestions().length + ' of ' + totalBankCount()
                  }}
                </span>
                @if (paginatedQuestions().length > 0) {
                  <span aria-hidden="true" class="text-slate-300">·</span>
                  <button
                    type="button"
                    (click)="expandCurrentPage()"
                    class="text-blue-700 hover:underline font-medium cursor-pointer"
                  >
                    {{ store.language() === 'ar' ? 'توسيع الصفحة' : 'Expand Page' }}
                  </button>
                  <span aria-hidden="true" class="text-slate-300">·</span>
                  <button
                    type="button"
                    (click)="collapseAll()"
                    class="text-slate-600 hover:underline font-medium cursor-pointer"
                  >
                    {{ store.language() === 'ar' ? 'طي الكل' : 'Collapse All' }}
                  </button>
                }
              </div>
            </div>
          </section>

          <!-- Paginated Question Cards -->
          @if (paginatedQuestions().length === 0) {
            <div class="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <mat-icon class="!text-[36px] !w-9 !h-9 text-slate-400">filter_alt_off</mat-icon>
              <p class="text-sm font-medium text-slate-700">
                {{
                  store.language() === 'ar'
                    ? 'لا توجد أسئلة تطابق الفلاتر الحالية.'
                    : 'No interview questions match the active filters.'
                }}
              </p>
              <button
                type="button"
                (click)="resetFilters()"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
              >
                <mat-icon class="!text-[16px] !w-4 !h-4">restart_alt</mat-icon>
                <span>{{ store.language() === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset Filters' }}</span>
              </button>
            </div>
          } @else {
            <div class="space-y-3.5">
              @for (q of paginatedQuestions(); track q.id) {
                @let isOpen = isExpanded(q.id);
                @let isMastered = store.isQuestionMastered(q.id);
                @let isReview = store.isQuestionForReview(q.id);
                <article
                  class="bg-white border rounded-xl overflow-hidden transition-colors"
                  [class.border-emerald-300]="isMastered"
                  [class.border-amber-300]="!isMastered && isReview"
                  [class.border-slate-200]="!isMastered && !isReview"
                >
                  <button
                    type="button"
                    (click)="toggleQuestion(q.id)"
                    class="w-full text-start p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <div class="space-y-2 flex-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums">
                        <span class="font-mono font-bold text-blue-700">#{{ formatQuestionNum(q.number) }}</span>
                        <span aria-hidden="true" class="text-slate-300">·</span>
                        <span class="font-medium text-slate-700">{{ store.t(q.domainLabel) }}</span>
                        <span aria-hidden="true" class="text-slate-300">·</span>
                        <span
                          [class]="
                            'font-semibold ' +
                            (q.difficulty === 'senior'
                              ? 'text-violet-700'
                              : q.difficulty === 'mid'
                                ? 'text-sky-700'
                                : 'text-emerald-700')
                          "
                        >
                          {{ getDifficultyTitle(q.difficulty) }}
                        </span>
                        <span aria-hidden="true" class="text-slate-300">·</span>
                        <span class="text-slate-500">{{ q.focusTag }}</span>

                        @if (isMastered) {
                          <span aria-hidden="true" class="text-slate-300">·</span>
                          <span class="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <mat-icon class="!text-[14px] !w-3.5 !h-3.5">check_circle</mat-icon>
                            <span>{{ store.language() === 'ar' ? 'مُتقن' : 'Mastered' }}</span>
                          </span>
                        } @else if (isReview) {
                          <span aria-hidden="true" class="text-slate-300">·</span>
                          <span class="inline-flex items-center gap-1 font-semibold text-amber-700">
                            <mat-icon class="!text-[14px] !w-3.5 !h-3.5">bookmark</mat-icon>
                            <span>{{ store.language() === 'ar' ? 'للمراجعة' : 'Review' }}</span>
                          </span>
                        }
                      </div>

                      <h2
                        dir="ltr"
                        class="text-[15px] sm:text-base font-semibold text-slate-900 leading-snug text-left"
                      >
                        {{ q.questionEn }}
                      </h2>
                    </div>

                    <mat-icon class="text-slate-400 shrink-0 mt-1">
                      {{ isOpen ? 'expand_less' : 'expand_more' }}
                    </mat-icon>
                  </button>

                  @if (isOpen) {
                    <div class="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-100 space-y-4">
                      <!-- Arabic Deep Explanation -->
                      <div dir="rtl" class="p-4 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-1.5 text-right">
                        <div class="text-xs font-bold text-sky-900 flex items-center gap-1.5">
                          <mat-icon class="!text-[16px] !w-4 !h-4 text-sky-700">psychology</mat-icon>
                          <span>الشرح الهندسي التفصيلي بالعربية</span>
                        </div>
                        <p class="text-sm text-slate-800 leading-relaxed">
                          {{ q.explanationAr }}
                        </p>
                      </div>

                      <!-- Model Senior Answer (EN + AR) -->
                      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                        <div dir="ltr" class="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1.5 text-left">
                          <div class="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                            <mat-icon class="!text-[16px] !w-4 !h-4 text-emerald-600">verified</mat-icon>
                            <span>Senior Interview Answer (English Pitch)</span>
                          </div>
                          <p class="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                            {{ q.seniorAnswerEn }}
                          </p>
                        </div>

                        <div dir="rtl" class="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-200/80 space-y-1.5 text-right">
                          <div class="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                            <mat-icon class="!text-[16px] !w-4 !h-4 text-emerald-600">summarize</mat-icon>
                            <span>ملخص الإجابة النموذجية (Senior Level)</span>
                          </div>
                          <p class="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                            {{ q.seniorAnswerAr }}
                          </p>
                        </div>
                      </div>

                      <!-- Red Flag -->
                      <div dir="rtl" class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1 text-right">
                        <div class="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                          <mat-icon class="!text-[16px] !w-4 !h-4 text-amber-700">report_problem</mat-icon>
                          <span>خطأ شائع يضعف تقييمك في المقابلة (Red Flag)</span>
                        </div>
                        <p class="text-xs text-amber-950/90 leading-relaxed">
                          {{ q.redFlagAr }}
                        </p>
                      </div>

                      <!-- CLI Verification Proof -->
                      @if (q.commandProof) {
                        <div dir="ltr" class="rounded-xl bg-[#0F172A] p-3.5 space-y-2">
                          <div class="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                            <span class="font-mono uppercase tracking-wider">CLI / Production Verification Proof</span>
                            <button
                              type="button"
                              (click)="copyCommand(q.commandProof)"
                              class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                            >
                              <mat-icon class="!text-[13px] !w-3.5 !h-3.5">
                                {{ lastCopied() === q.commandProof ? 'check' : 'content_copy' }}
                              </mat-icon>
                              <span>{{ lastCopied() === q.commandProof ? 'Copied' : 'Copy' }}</span>
                            </button>
                          </div>
                          <pre class="text-xs font-mono text-sky-200 overflow-x-auto"><code>{{ q.commandProof }}</code></pre>
                        </div>
                      }

                      <!-- Action Bar: Mastery + Review + Jump to Lab -->
                      <div class="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
                        <div class="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            (click)="store.toggleQuestionMastered(q.id)"
                            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer"
                            [class.bg-emerald-600]="isMastered"
                            [class.text-white]="isMastered"
                            [class.border-emerald-600]="isMastered"
                            [class.bg-white]="!isMastered"
                            [class.text-slate-700]="!isMastered"
                            [class.border-slate-200]="!isMastered"
                            [class.hover:bg-emerald-50]="!isMastered"
                          >
                            <mat-icon class="!text-[15px] !w-4 !h-4">
                              {{ isMastered ? 'check_circle' : 'radio_button_unchecked' }}
                            </mat-icon>
                            <span>
                              {{
                                isMastered
                                  ? store.language() === 'ar'
                                    ? 'تم الإتقان'
                                    : 'Mastered'
                                  : store.language() === 'ar'
                                    ? 'تحديد كمُتقَن'
                                    : 'Mark Mastered'
                              }}
                            </span>
                          </button>

                          <button
                            type="button"
                            (click)="store.toggleQuestionReview(q.id)"
                            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer"
                            [class.bg-amber-500]="isReview"
                            [class.text-white]="isReview"
                            [class.border-amber-500]="isReview"
                            [class.bg-white]="!isReview"
                            [class.text-slate-700]="!isReview"
                            [class.border-slate-200]="!isReview"
                            [class.hover:bg-amber-50]="!isReview"
                          >
                            <mat-icon class="!text-[15px] !w-4 !h-4">
                              {{ isReview ? 'bookmark' : 'bookmark_border' }}
                            </mat-icon>
                            <span>
                              {{
                                isReview
                                  ? store.language() === 'ar'
                                    ? 'مضاف للمراجعة'
                                    : 'Flagged for Review'
                                  : store.language() === 'ar'
                                    ? 'حفظ للمراجعة'
                                    : 'Flag for Review'
                              }}
                            </span>
                          </button>
                        </div>

                        <button
                          type="button"
                          (click)="openRelatedLab(q)"
                          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-xs cursor-pointer"
                        >
                          <mat-icon class="!text-[15px] !w-4 !h-4">terminal</mat-icon>
                          <span>
                            {{
                              store.language() === 'ar'
                                ? 'افتح الدرس واللاب العملي المرتبط'
                                : 'Open Related Lesson & Lab'
                            }}
                          </span>
                        </button>
                      </div>
                    </div>
                  }
                </article>
              }
            </div>

            <!-- Pagination Bar -->
            @if (totalPages() > 1) {
              <div class="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs">
                <span class="text-slate-600 tabular-nums">
                  {{
                    store.language() === 'ar'
                      ? 'صفحة ' + safeCurrentPage() + ' من ' + totalPages()
                      : 'Page ' + safeCurrentPage() + ' of ' + totalPages()
                  }}
                </span>

                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    [disabled]="safeCurrentPage() <= 1"
                    (click)="goToPage(safeCurrentPage() - 1)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <mat-icon class="!text-[15px] !w-4 !h-4">chevron_left</mat-icon>
                    <span>{{ store.language() === 'ar' ? 'السابق' : 'Prev' }}</span>
                  </button>

                  @for (pg of visiblePageNumbers(); track pg) {
                    <button
                      type="button"
                      (click)="goToPage(pg)"
                      class="w-8 h-8 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer"
                      [class.bg-blue-600]="pg === safeCurrentPage()"
                      [class.text-white]="pg === safeCurrentPage()"
                      [class.border-blue-600]="pg === safeCurrentPage()"
                      [class.bg-white]="pg !== safeCurrentPage()"
                      [class.text-slate-700]="pg !== safeCurrentPage()"
                      [class.border-slate-200]="pg !== safeCurrentPage()"
                      [class.hover:bg-slate-50]="pg !== safeCurrentPage()"
                    >
                      {{ pg }}
                    </button>
                  }

                  <button
                    type="button"
                    [disabled]="safeCurrentPage() >= totalPages()"
                    (click)="goToPage(safeCurrentPage() + 1)"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>{{ store.language() === 'ar' ? 'التالي' : 'Next' }}</span>
                    <mat-icon class="!text-[15px] !w-4 !h-4">chevron_right</mat-icon>
                  </button>
                </div>
              </div>
            }
          }
        } @else {
          <!-- ==================== LIVE MOCK INTERVIEW SIMULATOR ==================== -->
          @if (mockStage() === 'setup') {
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section class="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
                <div class="space-y-1 border-b border-slate-100 pb-4">
                  <div class="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                    LIVE MOCK INTERVIEW CONFIGURATOR
                  </div>
                  <h2 class="text-xl font-bold text-slate-900">
                    {{
                      store.language() === 'ar'
                        ? 'جهّز جلسة محاكاة مقابلة تقنية واقعية'
                        : 'Configure Your Technical Interview Simulation'
                    }}
                  </h2>
                  <p class="text-xs text-slate-600 leading-relaxed">
                    {{
                      store.language() === 'ar'
                        ? 'ستظهر لك الأسئلة بالإنجليزية واحداً تلو الآخر كما في مقابلات الشركات الحقيقية؛ أجب شفهياً ثم اكشف الشرح العربي وقيّم أداءك لبناء خطة تقوية دقيقة.'
                        : 'Practice answering English interview prompts aloud one by one, reveal the Senior model answer & Arabic breakdown, and grade your readiness.'
                    }}
                  </p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Domain Selection -->
                  <div class="space-y-1.5 sm:col-span-2">
                    <label for="mock-domain-select" class="block text-xs font-semibold text-slate-700">
                      {{ store.language() === 'ar' ? 'نطاق التخصص (Domain)' : 'Target Domain' }}
                    </label>
                    <select
                      id="mock-domain-select"
                      [value]="mockDomain()"
                      (change)="onMockDomainChange($event)"
                      class="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="all">
                        {{
                          store.language() === 'ar'
                            ? 'شامل جميع التخصصات الـ 11 (مقابلة شاملة)'
                            : 'All 11 Domains Mixed (Full-Loop Enterprise Interview)'
                        }}
                      </option>
                      @for (dom of domainOptions(); track dom.id) {
                        <option [value]="dom.id">
                          {{ store.t(dom.label) }} ({{ dom.count }})
                        </option>
                      }
                    </select>
                  </div>

                  <!-- Difficulty Tier -->
                  <div class="space-y-1.5">
                    <span class="block text-xs font-semibold text-slate-700">
                      {{ store.language() === 'ar' ? 'المستوى الوظيفي' : 'Career Level' }}
                    </span>
                    <div class="grid grid-cols-2 gap-1.5">
                      @for (tier of mockTierOptions; track tier) {
                        <button
                          type="button"
                          (click)="mockTier.set(tier)"
                          class="px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer"
                          [class.bg-blue-600]="mockTier() === tier"
                          [class.text-white]="mockTier() === tier"
                          [class.border-blue-600]="mockTier() === tier"
                          [class.bg-white]="mockTier() !== tier"
                          [class.text-slate-700]="mockTier() !== tier"
                          [class.border-slate-200]="mockTier() !== tier"
                        >
                          {{ getMockTierLabel(tier) }}
                        </button>
                      }
                    </div>
                  </div>

                  <!-- Question Count & Timer -->
                  <div class="space-y-3">
                    <div class="space-y-1.5">
                      <span class="block text-xs font-semibold text-slate-700">
                        {{ store.language() === 'ar' ? 'عدد الأسئلة' : 'Question Count' }}
                      </span>
                      <div class="grid grid-cols-3 gap-1.5 tabular-nums">
                        @for (cnt of [10, 20, 30]; track cnt) {
                          <button
                            type="button"
                            (click)="mockLength.set(cnt)"
                            class="px-2 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer"
                            [class.bg-emerald-600]="mockLength() === cnt"
                            [class.text-white]="mockLength() === cnt"
                            [class.border-emerald-600]="mockLength() === cnt"
                            [class.bg-white]="mockLength() !== cnt"
                            [class.text-slate-700]="mockLength() !== cnt"
                            [class.border-slate-200]="mockLength() !== cnt"
                          >
                            {{ cnt }}Q
                          </button>
                        }
                      </div>
                    </div>

                    <div class="space-y-1.5">
                      <span class="block text-xs font-semibold text-slate-700">
                        {{ store.language() === 'ar' ? 'المؤقت الزمني' : 'Countdown Timer' }}
                      </span>
                      <div class="grid grid-cols-4 gap-1.5 tabular-nums">
                        @for (mins of [0, 15, 30, 45]; track mins) {
                          <button
                            type="button"
                            (click)="mockTimerMinutes.set(mins)"
                            class="px-2 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer"
                            [class.bg-slate-900]="mockTimerMinutes() === mins"
                            [class.text-white]="mockTimerMinutes() === mins"
                            [class.border-slate-900]="mockTimerMinutes() === mins"
                            [class.bg-white]="mockTimerMinutes() !== mins"
                            [class.text-slate-700]="mockTimerMinutes() !== mins"
                            [class.border-slate-200]="mockTimerMinutes() !== mins"
                          >
                            {{ mins === 0 ? (store.language() === 'ar' ? 'مفتوح' : 'Off') : mins + 'm' }}
                          </button>
                        }
                      </div>
                    </div>
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <span class="text-xs text-slate-600 tabular-nums">
                    {{
                      store.language() === 'ar'
                        ? 'الأسئلة المتاحة لهذا الاختيار: ' + mockPool().length
                        : 'Matching pool size: ' + mockPool().length + ' questions'
                    }}
                  </span>

                  <button
                    type="button"
                    [disabled]="mockPool().length === 0"
                    (click)="startMockSession()"
                    class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-40 shadow-xs transition-all cursor-pointer"
                  >
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">play_arrow</mat-icon>
                    <span>
                      {{
                        store.language() === 'ar'
                          ? 'ابدأ محاكاة المقابلة الآن'
                          : 'Start Live Mock Interview'
                      }}
                    </span>
                  </button>
                </div>
              </section>

              <!-- Recent Mock History -->
              <aside class="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 class="text-sm font-bold text-slate-900">
                    {{ store.language() === 'ar' ? 'سجل جلسات المحاكاة السابقة' : 'Recent Mock Interview Runs' }}
                  </h3>
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-slate-400">history</mat-icon>
                </div>

                @if (store.mockHistory().length === 0) {
                  <div class="py-10 text-center space-y-2 text-xs text-slate-500">
                    <mat-icon class="!text-[28px] !w-7 !h-7 text-slate-300">assignment</mat-icon>
                    <p>
                      {{
                        store.language() === 'ar'
                          ? 'لم تُجرِ جلسة محاكاة بعد. ابدأ أول اختبار لقياس جاهزيتك.'
                          : 'No completed mock runs yet. Start a session to benchmark your readiness.'
                      }}
                    </p>
                  </div>
                } @else {
                  <div class="space-y-2.5">
                    @for (run of store.mockHistory(); track run.id) {
                      <div class="p-3 rounded-lg border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3 text-xs">
                        <div class="space-y-0.5 min-w-0">
                          <div class="font-semibold text-slate-800 truncate">
                            {{ getDomainNameById(run.domainId) }} · {{ getMockTierLabel(run.tier) }}
                          </div>
                          <div class="text-[11px] text-slate-500 tabular-nums">
                            {{ formatTimestamp(run.timestamp) }} · {{ run.nailedCount }}/{{ run.totalQuestions }} nailed
                          </div>
                        </div>
                        <div
                          [class]="
                            'text-sm font-bold tabular-nums shrink-0 ' +
                            (run.scorePct >= 80
                              ? 'text-emerald-700'
                              : run.scorePct >= 55
                                ? 'text-amber-700'
                                : 'text-rose-700')
                          "
                        >
                          {{ run.scorePct }}%
                        </div>
                      </div>
                    }
                  </div>
                }
              </aside>
            </div>
          } @else if (mockStage() === 'active') {
            @if (currentMockQuestion(); as mq) {
              <section class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <!-- Session Top Progress & Timer -->
                <div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-3 text-xs font-semibold text-slate-800 tabular-nums">
                    <span>
                      {{
                        store.language() === 'ar'
                          ? 'سؤال ' + (mockIndex() + 1) + ' من ' + mockQueue().length
                          : 'Question ' + (mockIndex() + 1) + ' of ' + mockQueue().length
                      }}
                    </span>
                    <div class="w-28 sm:w-44 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-blue-600 transition-all duration-300"
                        [style.width.%]="mockProgressPct()"
                      ></div>
                    </div>
                  </div>

                  <div class="flex items-center gap-3">
                    @if (mockTimerMinutes() > 0) {
                      <span
                        [class]="
                          'inline-flex items-center gap-1 text-xs font-mono font-bold tabular-nums ' +
                          (mockSecondsLeft() <= 120 ? 'text-rose-600' : 'text-slate-700')
                        "
                      >
                        <mat-icon class="!text-[16px] !w-4 !h-4">schedule</mat-icon>
                        <span>{{ formattedTimer() }}</span>
                      </span>
                    }

                    <button
                      type="button"
                      (click)="finishMockEarly()"
                      class="px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      {{ store.language() === 'ar' ? 'إنهاء الجلسة' : 'Finish Early' }}
                    </button>
                  </div>
                </div>

                <!-- Focused Interview Prompt -->
                <div class="p-5 sm:p-8 space-y-6">
                  <div class="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                    <span class="font-mono font-bold text-blue-700">#{{ formatQuestionNum(mq.number) }}</span>
                    <span aria-hidden="true" class="text-slate-300">·</span>
                    <span class="font-semibold text-slate-700">{{ store.t(mq.domainLabel) }}</span>
                    <span aria-hidden="true" class="text-slate-300">·</span>
                    <span class="font-semibold text-violet-700">{{ getDifficultyTitle(mq.difficulty) }}</span>
                    <span aria-hidden="true" class="text-slate-300">·</span>
                    <span class="text-slate-500">{{ mq.focusTag }}</span>
                  </div>

                  <h2 dir="ltr" class="text-lg sm:text-2xl font-bold text-slate-900 leading-snug text-left">
                    {{ mq.questionEn }}
                  </h2>

                  @if (!mockAnswerRevealed()) {
                    <div class="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                      <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {{
                          store.language() === 'ar'
                            ? 'تخيّل أنك أمام لجنة المقابلة الآن: اشرح إجابتك والسبب الهندسي وأمر التحقق بصوت واضح لمدة 60 ثانية، ثم اكشف الإجابة النموذجية للتقييم.'
                            : 'Explain your architecture rationale, trade-offs, and CLI diagnostic proof out loud for 60 seconds, then reveal the model answer to self-grade.'
                        }}
                      </p>
                      <button
                        type="button"
                        (click)="mockAnswerRevealed.set(true)"
                        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                      >
                        <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">visibility</mat-icon>
                        <span>
                          {{
                            store.language() === 'ar'
                              ? 'اكشف الشرح العربي وإجابة الـ Senior'
                              : 'Reveal Arabic Explanation & Senior Answer'
                          }}
                        </span>
                      </button>
                    </div>
                  } @else {
                    <div class="space-y-4 pt-2 border-t border-slate-100">
                      <div dir="rtl" class="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1.5 text-right">
                        <div class="text-xs font-bold text-sky-900">الشرح التفصيلي بالعربية</div>
                        <p class="text-sm text-slate-800 leading-relaxed">{{ mq.explanationAr }}</p>
                      </div>

                      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                        <div dir="ltr" class="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1 text-left">
                          <div class="text-xs font-semibold text-emerald-900">Senior Model Pitch (EN)</div>
                          <p class="text-xs sm:text-[13px] text-slate-800 leading-relaxed">{{ mq.seniorAnswerEn }}</p>
                        </div>
                        <div dir="rtl" class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1 text-right">
                          <div class="text-xs font-semibold text-amber-900">Red Flag</div>
                          <p class="text-xs sm:text-[13px] text-amber-950 leading-relaxed">{{ mq.redFlagAr }}</p>
                        </div>
                      </div>

                      @if (mq.commandProof) {
                        <pre dir="ltr" class="rounded-xl bg-[#0F172A] text-sky-200 p-3.5 text-xs font-mono overflow-x-auto"><code>{{ mq.commandProof }}</code></pre>
                      }

                      <!-- Self-Grade Bar -->
                      <div class="pt-4 border-t border-slate-100 space-y-2.5">
                        <div class="text-xs font-semibold text-slate-700">
                          {{
                            store.language() === 'ar'
                              ? 'قيّم إجابتك بصدق للانتقال للسؤال التالي:'
                              : 'Self-grade your answer to continue:'
                          }}
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <button
                            type="button"
                            (click)="gradeMockQuestion('nailed')"
                            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            <mat-icon class="!text-[16px] !w-4 !h-4">check_circle</mat-icon>
                            <span>{{ store.language() === 'ar' ? 'أجبت بدقة (نقطة كاملة)' : 'Nailed It (1 pt)' }}</span>
                          </button>
                          <button
                            type="button"
                            (click)="gradeMockQuestion('partial')"
                            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-amber-500 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            <mat-icon class="!text-[16px] !w-4 !h-4">flaky</mat-icon>
                            <span>{{ store.language() === 'ar' ? 'إجابة جزئية (0.5 نقطة)' : 'Partial (0.5 pt)' }}</span>
                          </button>
                          <button
                            type="button"
                            (click)="gradeMockQuestion('missed')"
                            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-600 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            <mat-icon class="!text-[16px] !w-4 !h-4">bookmark_add</mat-icon>
                            <span>{{ store.language() === 'ar' ? 'يحتاج تدريب ولاب (0)' : 'Needs Practice (0)' }}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </section>
            }
          } @else {
            <!-- Stage C: Diagnostic Summary -->
            @let summary = mockSummary();
            <div class="space-y-6">
              <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div class="space-y-1">
                    <div class="text-xs font-semibold text-blue-700 uppercase">MOCK INTERVIEW DIAGNOSTIC REPORT</div>
                    <h2 class="text-2xl font-bold text-slate-900">
                      {{
                        store.language() === 'ar'
                          ? 'نتيجة جاهزيتك في المقابلة التجريبية'
                          : 'Mock Interview Readiness Score'
                      }}
                    </h2>
                  </div>

                  <div class="flex items-center gap-4 tabular-nums">
                    <div
                      [class]="
                        'text-3xl sm:text-4xl font-extrabold ' +
                        (summary.scorePct >= 80
                          ? 'text-emerald-700'
                          : summary.scorePct >= 55
                            ? 'text-amber-700'
                            : 'text-rose-700')
                      "
                    >
                      {{ summary.scorePct }}%
                    </div>
                    <div class="text-xs text-slate-600 space-y-0.5">
                      <div>{{ summary.nailed }} {{ store.language() === 'ar' ? 'دقيقة' : 'Nailed' }}</div>
                      <div>{{ summary.partial }} {{ store.language() === 'ar' ? 'جزئية' : 'Partial' }}</div>
                      <div>{{ summary.missed }} {{ store.language() === 'ar' ? 'تحتاج مراجعة' : 'Needs Practice' }}</div>
                    </div>
                  </div>
                </div>

                <!-- Per-Domain Breakdown -->
                <div class="space-y-3">
                  <h3 class="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    {{ store.language() === 'ar' ? 'تفصيل الأداء حسب القسم' : 'Readiness Breakdown by Domain' }}
                  </h3>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    @for (stat of summary.domainBreakdown; track stat.domainId) {
                      <div class="p-3 rounded-lg border border-slate-200 bg-slate-50/60 space-y-1.5">
                        <div class="flex items-center justify-between text-xs font-semibold">
                          <span class="text-slate-800">{{ store.t(stat.label) }}</span>
                          <span class="tabular-nums text-slate-700">{{ stat.pct }}% ({{ stat.count }}Q)</span>
                        </div>
                        <div class="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            [class]="
                              'h-full ' +
                              (stat.pct >= 80
                                ? 'bg-emerald-500'
                                : stat.pct >= 55
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500')
                            "
                            [style.width.%]="stat.pct"
                          ></div>
                        </div>
                      </div>
                    }
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    (click)="mockStage.set('setup')"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <mat-icon class="!text-[16px] !w-4 !h-4">replay</mat-icon>
                    <span>{{ store.language() === 'ar' ? 'جلسة محاكاة جديدة' : 'New Mock Session' }}</span>
                  </button>
                  <button
                    type="button"
                    (click)="setSubMode('bank')"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <mat-icon class="!text-[16px] !w-4 !h-4">library_books</mat-icon>
                    <span>{{ store.language() === 'ar' ? 'العودة لبنك الأسئلة' : 'Browse Question Bank' }}</span>
                  </button>
                </div>
              </section>

              <!-- Weak Questions & Direct Remediation Labs -->
              @if (summary.weakRecords.length > 0) {
                <section class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 class="text-base font-bold text-slate-900">
                    {{
                      store.language() === 'ar'
                        ? 'أسئلة تحتاج تدعيم وتطبيق عملي مباشر (' + summary.weakRecords.length + ')'
                        : 'Recommended Review & Practice Labs (' + summary.weakRecords.length + ')'
                    }}
                  </h3>
                  <div class="space-y-3">
                    @for (rec of summary.weakRecords; track rec.question.id) {
                      <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span class="font-mono font-bold text-blue-700">
                            #{{ formatQuestionNum(rec.question.number) }} · {{ store.t(rec.question.domainLabel) }}
                          </span>
                          <span
                            [class]="
                              'font-semibold ' +
                              (rec.grade === 'missed' ? 'text-rose-700' : 'text-amber-700')
                            "
                          >
                            {{
                              rec.grade === 'missed'
                                ? store.language() === 'ar'
                                  ? 'تحتاج تدريب'
                                  : 'Needs Practice'
                                : store.language() === 'ar'
                                  ? 'إجابة جزئية'
                                  : 'Partial'
                            }}
                          </span>
                        </div>
                        <p dir="ltr" class="text-sm font-semibold text-slate-900 text-left">
                          {{ rec.question.questionEn }}
                        </p>
                        <p dir="rtl" class="text-xs text-slate-700 leading-relaxed text-right">
                          {{ rec.question.explanationAr }}
                        </p>
                        <div class="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            (click)="openRelatedLab(rec.question)"
                            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                          >
                            <mat-icon class="!text-[15px] !w-4 !h-4">terminal</mat-icon>
                            <span>{{ store.language() === 'ar' ? 'تطبيق عملي في اللاب' : 'Practice Related Lab' }}</span>
                          </button>
                          <button
                            type="button"
                            (click)="store.toggleQuestionReview(rec.question.id)"
                            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <mat-icon class="!text-[15px] !w-4 !h-4">
                              {{ store.isQuestionForReview(rec.question.id) ? 'bookmark' : 'bookmark_border' }}
                            </mat-icon>
                            <span>
                              {{
                                store.isQuestionForReview(rec.question.id)
                                  ? store.language() === 'ar'
                                    ? 'مضاف للمراجعة'
                                    : 'Flagged'
                                  : store.language() === 'ar'
                                    ? 'أضف للمراجعة'
                                    : 'Flag for Review'
                              }}
                            </span>
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                </section>
              }
            </div>
          }
        }
      } @else {
        <!-- ==================== PRODUCTION COMMAND CHEATSHEET ==================== -->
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
  private readonly destroyRef = inject(DestroyRef);

  readonly mode = input<'interview' | 'cheatsheet'>('interview');
  readonly cheatsheetGroups = CHEATSHEET_GROUPS;

  readonly tierOptions: TierFilter[] = ['all', 'junior', 'mid', 'senior'];
  readonly mockTierOptions: (InterviewDifficulty | 'mixed')[] = [
    'mixed',
    'junior',
    'mid',
    'senior',
  ];

  // Sub-mode & bank filtering state
  readonly subMode = signal<InterviewSubMode>('bank');
  readonly selectedDomain = signal<string>('all');
  readonly selectedTier = signal<TierFilter>('all');
  readonly selectedStatus = signal<BankStatusFilter>('all');
  readonly searchText = signal<string>('');
  readonly currentPage = signal<number>(1);
  readonly pageSize = 25;

  readonly expandedIds = signal<string[]>(['q-001']);
  readonly lastCopied = signal<string | null>(null);

  // Mock simulator state
  readonly mockStage = signal<MockStage>('setup');
  readonly mockDomain = signal<string>('all');
  readonly mockTier = signal<InterviewDifficulty | 'mixed'>('mixed');
  readonly mockLength = signal<number>(10);
  readonly mockTimerMinutes = signal<number>(15);

  readonly mockQueue = signal<InterviewQuestionEntry[]>([]);
  readonly mockIndex = signal<number>(0);
  readonly mockAnswerRevealed = signal<boolean>(false);
  readonly mockAnswers = signal<MockAnswerRecord[]>([]);
  readonly mockSecondsLeft = signal<number>(0);

  private timerHandle: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      if (this.mode() === 'interview' && isPlatformBrowser(this.platformId)) {
        void this.store.ensureInterviewBankLoaded();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.stopTimer();
    });
  }

  readonly totalBankCount = computed(() => this.store.interviewBank().length);
  readonly masteredCount = computed(() => this.store.masteredQuestionIds().length);
  readonly reviewCount = computed(() => this.store.reviewQuestionIds().length);

  readonly masteredPct = computed(() => {
    const total = this.totalBankCount();
    if (total === 0) return 0;
    return Math.min(100, Math.round((this.masteredCount() / total) * 100));
  });

  readonly latestMockResult = computed<MockInterviewResult | null>(
    () => this.store.mockHistory()[0] ?? null,
  );

  readonly domainOptions = computed(() => {
    const bank = this.store.interviewBank();
    const counts = new Map<string, number>();
    for (const q of bank) {
      counts.set(q.domainId, (counts.get(q.domainId) ?? 0) + 1);
    }
    return this.store.modules
      .map((mod) => ({
        id: mod.id,
        label: mod.title,
        count: counts.get(mod.id) ?? 0,
      }))
      .filter((d) => d.count > 0);
  });

  readonly filteredQuestions = computed(() => {
    const bank = this.store.interviewBank();
    const dom = this.selectedDomain();
    const tier = this.selectedTier();
    const status = this.selectedStatus();
    const rawQuery = this.searchText().trim().toLowerCase();
    const cleanNumQuery = rawQuery.startsWith('#') ? rawQuery.slice(1) : rawQuery;

    const masteredSet = new Set(this.store.masteredQuestionIds());
    const reviewSet = new Set(this.store.reviewQuestionIds());

    return bank.filter((q) => {
      if (dom !== 'all' && q.domainId !== dom) return false;
      if (tier !== 'all' && q.difficulty !== tier) return false;

      if (status === 'mastered' && !masteredSet.has(q.id)) return false;
      if (status === 'review' && !reviewSet.has(q.id)) return false;
      if (status === 'unreviewed' && (masteredSet.has(q.id) || reviewSet.has(q.id))) {
        return false;
      }

      if (rawQuery) {
        const numStr = String(q.number);
        const matchesText =
          q.questionEn.toLowerCase().includes(rawQuery) ||
          q.explanationAr.toLowerCase().includes(rawQuery) ||
          q.seniorAnswerEn.toLowerCase().includes(rawQuery) ||
          q.seniorAnswerAr.toLowerCase().includes(rawQuery) ||
          (q.commandProof?.toLowerCase().includes(rawQuery) ?? false) ||
          q.focusTag.toLowerCase().includes(rawQuery) ||
          (cleanNumQuery.length > 0 && numStr.includes(cleanNumQuery));
        if (!matchesText) return false;
      }
      return true;
    });
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredQuestions().length / this.pageSize)),
  );

  readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages()),
  );

  readonly paginatedQuestions = computed(() => {
    const page = this.safeCurrentPage();
    const start = (page - 1) * this.pageSize;
    return this.filteredQuestions().slice(start, start + this.pageSize);
  });

  readonly visiblePageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.safeCurrentPage();
    const start = Math.max(1, current - 2);
    const end = Math.min(total, start + 4);
    const adjustedStart = Math.max(1, end - 4);
    const pages: number[] = [];
    for (let i = adjustedStart; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  });

  // Mock pool & active stats
  readonly mockPool = computed(() => {
    const bank = this.store.interviewBank();
    const dom = this.mockDomain();
    const tier = this.mockTier();
    return bank.filter((q) => {
      if (dom !== 'all' && q.domainId !== dom) return false;
      if (tier !== 'mixed' && q.difficulty !== tier) return false;
      return true;
    });
  });

  readonly currentMockQuestion = computed<InterviewQuestionEntry | null>(() => {
    const queue = this.mockQueue();
    const idx = this.mockIndex();
    return queue[idx] ?? null;
  });

  readonly mockProgressPct = computed(() => {
    const total = this.mockQueue().length;
    if (total === 0) return 0;
    return Math.round(((this.mockIndex() + 1) / total) * 100);
  });

  readonly formattedTimer = computed(() => {
    const total = Math.max(0, this.mockSecondsLeft());
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  });

  readonly mockSummary = computed(() => {
    const answers = this.mockAnswers();
    const total = answers.length;
    let nailed = 0;
    let partial = 0;
    let missed = 0;
    let points = 0;

    const domainMap = new Map<
      string,
      {
        domainId: string;
        label: {ar: string; en: string};
        count: number;
        points: number;
      }
    >();

    for (const rec of answers) {
      if (rec.grade === 'nailed') {
        nailed++;
        points += 1;
      } else if (rec.grade === 'partial') {
        partial++;
        points += 0.5;
      } else {
        missed++;
      }

      const existing = domainMap.get(rec.question.domainId) ?? {
        domainId: rec.question.domainId,
        label: rec.question.domainLabel,
        count: 0,
        points: 0,
      };
      existing.count += 1;
      existing.points +=
        rec.grade === 'nailed' ? 1 : rec.grade === 'partial' ? 0.5 : 0;
      domainMap.set(rec.question.domainId, existing);
    }

    const scorePct = total > 0 ? Math.round((points / total) * 100) : 0;
    const domainBreakdown = Array.from(domainMap.values()).map((d) => ({
      domainId: d.domainId,
      label: d.label,
      count: d.count,
      pct: Math.round((d.points / d.count) * 100),
    }));
    const weakRecords = answers.filter((a) => a.grade !== 'nailed');

    return {
      total,
      nailed,
      partial,
      missed,
      scorePct,
      domainBreakdown,
      weakRecords,
    };
  });

  setSubMode(mode: InterviewSubMode): void {
    this.subMode.set(mode);
    if (mode !== 'mock') {
      this.stopTimer();
    }
  }

  retryLoadBank(): void {
    void this.store.ensureInterviewBankLoaded();
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchText.set(target.value);
    this.currentPage.set(1);
  }

  clearSearch(): void {
    this.searchText.set('');
    this.currentPage.set(1);
  }

  onDomainChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedDomain.set(target.value);
    this.currentPage.set(1);
  }

  onStatusChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedStatus.set(target.value as BankStatusFilter);
    this.currentPage.set(1);
  }

  setTierFilter(tier: TierFilter): void {
    this.selectedTier.set(tier);
    this.currentPage.set(1);
  }

  resetFilters(): void {
    this.selectedDomain.set('all');
    this.selectedTier.set('all');
    this.selectedStatus.set('all');
    this.searchText.set('');
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    const bounded = Math.max(1, Math.min(this.totalPages(), page));
    this.currentPage.set(bounded);
  }

  toggleQuestion(id: string): void {
    this.expandedIds.update((list) =>
      list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    );
  }

  isExpanded(id: string): boolean {
    return this.expandedIds().includes(id);
  }

  expandCurrentPage(): void {
    const ids = this.paginatedQuestions().map((q) => q.id);
    this.expandedIds.update((list) => Array.from(new Set([...list, ...ids])));
  }

  collapseAll(): void {
    this.expandedIds.set([]);
  }

  openRelatedLab(q: InterviewQuestionEntry): void {
    this.store.jumpToLessonLab(q.relatedLessonId, q.targetTab);
  }

  onMockDomainChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.mockDomain.set(target.value);
  }

  startMockSession(): void {
    const pool = [...this.mockPool()];
    if (pool.length === 0) return;

    // Fisher-Yates shuffle so every mock session feels fresh
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    const chosen = pool.slice(0, Math.min(this.mockLength(), pool.length));
    this.mockQueue.set(chosen);
    this.mockIndex.set(0);
    this.mockAnswers.set([]);
    this.mockAnswerRevealed.set(false);
    this.mockStage.set('active');

    this.stopTimer();
    const mins = this.mockTimerMinutes();
    if (mins > 0 && isPlatformBrowser(this.platformId)) {
      this.mockSecondsLeft.set(mins * 60);
      this.timerHandle = setInterval(() => {
        const next = this.mockSecondsLeft() - 1;
        if (next <= 0) {
          this.mockSecondsLeft.set(0);
          this.finishMockEarly();
        } else {
          this.mockSecondsLeft.set(next);
        }
      }, 1000);
    }
  }

  gradeMockQuestion(grade: MockGrade): void {
    const q = this.currentMockQuestion();
    if (!q) return;

    this.mockAnswers.update((list) => [...list, {question: q, grade}]);
    if (grade === 'nailed') {
      if (!this.store.isQuestionMastered(q.id)) {
        this.store.toggleQuestionMastered(q.id);
      }
    } else if (grade === 'missed') {
      if (!this.store.isQuestionForReview(q.id)) {
        this.store.toggleQuestionReview(q.id);
      }
    }

    const nextIdx = this.mockIndex() + 1;
    if (nextIdx >= this.mockQueue().length) {
      this.completeMockSession();
    } else {
      this.mockIndex.set(nextIdx);
      this.mockAnswerRevealed.set(false);
    }
  }

  finishMockEarly(): void {
    const current = this.currentMockQuestion();
    const answeredIds = new Set(this.mockAnswers().map((a) => a.question.id));
    if (current && !answeredIds.has(current.id) && this.mockAnswers().length === 0) {
      this.mockAnswers.update((list) => [...list, {question: current, grade: 'missed'}]);
    }
    this.completeMockSession();
  }

  private completeMockSession(): void {
    this.stopTimer();
    const sum = this.mockSummary();
    if (sum.total > 0) {
      this.store.recordMockResult({
        id: `mock-${Date.now()}`,
        timestamp: new Date().toISOString(),
        tier: this.mockTier(),
        domainId: this.mockDomain(),
        totalQuestions: sum.total,
        nailedCount: sum.nailed,
        partialCount: sum.partial,
        missedCount: sum.missed,
        scorePct: sum.scorePct,
      });
    }
    this.mockStage.set('summary');
  }

  private stopTimer(): void {
    if (this.timerHandle !== null) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }

  formatQuestionNum(num: number): string {
    return String(num).padStart(3, '0');
  }

  getTierLabel(tier: TierFilter): string {
    const isAr = this.store.language() === 'ar';
    if (tier === 'all') return isAr ? 'كل المستويات' : 'All Levels';
    if (tier === 'junior') return isAr ? 'Junior · مبتدئ' : 'Junior';
    if (tier === 'mid') return isAr ? 'Mid · متوسط' : 'Mid';
    return isAr ? 'Senior · خبير' : 'Senior';
  }

  getMockTierLabel(tier: InterviewDifficulty | 'mixed'): string {
    const isAr = this.store.language() === 'ar';
    if (tier === 'mixed') return isAr ? 'متدرج (Junior → Senior)' : 'Mixed (All)';
    if (tier === 'junior') return 'Junior';
    if (tier === 'mid') return 'Mid-Level';
    return 'Senior';
  }

  getDifficultyTitle(diff: InterviewDifficulty): string {
    if (diff === 'junior') return 'Junior';
    if (diff === 'mid') return 'Mid-Level';
    return 'Senior';
  }

  getDomainNameById(domainId: string): string {
    if (domainId === 'all') {
      return this.store.language() === 'ar' ? 'شامل كل الأقسام' : 'All Domains';
    }
    const found = this.store.modules.find((m) => m.id === domainId);
    return found ? this.store.t(found.title) : domainId;
  }

  formatTimestamp(iso: string): string {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(this.store.language() === 'ar' ? 'ar-EG' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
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

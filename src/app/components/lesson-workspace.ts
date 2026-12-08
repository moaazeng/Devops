import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {animate} from 'motion';
import {AcademyStore} from '../services/academy-store';
import {TopologyCanvas} from './topology-canvas';
import {TerminalSandbox} from './terminal-sandbox';
import {MindMapExplorer} from './mind-map-explorer';
import {AnnotatedCommandStudio} from './annotated-command-studio';
import {ConceptColorTone, WorkbenchTab} from '../models/devops.model';

@Component({
  selector: 'app-lesson-workspace',
  imports: [
    MatIconModule,
    TopologyCanvas,
    TerminalSandbox,
    MindMapExplorer,
    AnnotatedCommandStudio,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[1440px] mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-65px)]">
      <!-- Left Curriculum Sidebar -->
      @if (store.sidebarOpen()) {
        <aside class="w-full lg:w-[310px] xl:w-[330px] shrink-0 bg-white border-b lg:border-b-0 lg:border-e border-slate-200 flex flex-col">
          <div class="p-4 border-b border-slate-200 space-y-3 bg-gradient-to-b from-blue-50/40 to-white">
            <!-- Instant AR / EN Language Switcher -->
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-slate-600">
                {{ store.language() === 'ar' ? 'لغة الشرح والواجهة' : 'Course Language' }}
              </span>
              <div class="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
                <button
                  type="button"
                  (click)="store.setLanguage('ar')"
                  class="px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  [class.bg-white]="store.language() === 'ar'"
                  [class.text-blue-700]="store.language() === 'ar'"
                  [class.shadow-xs]="store.language() === 'ar'"
                  [class.text-slate-600]="store.language() !== 'ar'"
                >
                  عربي
                </button>
                <button
                  type="button"
                  (click)="store.setLanguage('en')"
                  class="px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  [class.bg-white]="store.language() === 'en'"
                  [class.text-blue-700]="store.language() === 'en'"
                  [class.shadow-xs]="store.language() === 'en'"
                  [class.text-slate-600]="store.language() !== 'en'"
                >
                  English
                </button>
              </div>
            </div>

            <!-- Search Filter -->
            <div class="relative">
              <mat-icon class="!text-[16px] !w-4 !h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none">
                search
              </mat-icon>
              <input
                type="search"
                [value]="store.searchQuery()"
                (input)="onSearchInput($event)"
                [placeholder]="store.language() === 'ar' ? 'ابحث في ' + store.allLessons.length + ' درس DevOps...' : 'Search ' + store.allLessons.length + ' DevOps lessons...'"
                class="w-full ps-9 pe-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <!-- Filter All vs Optimization & FinOps -->
            <div class="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                (click)="optFilterOnly.set(false)"
                class="px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                [class.bg-white]="!optFilterOnly()"
                [class.text-slate-900]="!optFilterOnly()"
                [class.shadow-xs]="!optFilterOnly()"
                [class.text-slate-600]="optFilterOnly()"
              >
                {{ store.language() === 'ar' ? 'كل الدروس (' + store.allLessons.length + ')' : 'All Lessons (' + store.allLessons.length + ')' }}
              </button>
              <button
                type="button"
                (click)="optFilterOnly.set(true)"
                class="px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                [class.bg-white]="optFilterOnly()"
                [class.text-violet-700]="optFilterOnly()"
                [class.shadow-xs]="optFilterOnly()"
                [class.text-slate-600]="!optFilterOnly()"
              >
                {{ store.language() === 'ar' ? 'تحسين و FinOps' : 'FinOps & Speed' }}
              </button>
            </div>

            <!-- Overall Progress -->
            <div class="space-y-1.5 pt-1">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-slate-700">
                  {{ store.language() === 'ar' ? 'تقدم المسار الكامل' : 'Curriculum Progress' }}
                </span>
                <span class="font-mono text-emerald-700 font-semibold tabular-nums">
                  {{ store.completedLessons().length }}/{{ store.allLessons.length }} · {{ store.overallProgressPct() }}%
                </span>
              </div>
              <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 transition-all duration-500"
                  [style.width.%]="store.overallProgressPct()"
                ></div>
              </div>
            </div>
          </div>

          <!-- Module & Lesson Navigation Tree -->
          <nav
            class="flex-1 overflow-y-auto p-3 space-y-4 max-h-[420px] lg:max-h-[calc(100vh-275px)]"
            [attr.aria-label]="store.language() === 'ar' ? 'منهج الدروس' : 'Curriculum Navigation'"
          >
            @if (displayedModules().length === 0) {
              <p class="text-xs text-slate-500 px-2 py-4 text-center">
                {{ store.language() === 'ar' ? 'لا توجد نتائج مطابقة لبحثك.' : 'No matching lessons found.' }}
              </p>
            }

            @for (mod of displayedModules(); track mod.id) {
              <div class="space-y-1">
                <div class="px-2 py-1 flex items-center justify-between gap-2 text-xs font-semibold text-slate-900">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="font-mono text-blue-600 tabular-nums shrink-0">{{ mod.order }}.</span>
                    <span class="truncate">{{ store.t(mod.title) }}</span>
                  </div>
                  <span class="font-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                    {{ mod.lessons.length }}
                  </span>
                </div>
                <div class="space-y-0.5">
                  @for (lesson of mod.lessons; track lesson.id) {
                    @let isActive = store.activeLesson().id === lesson.id;
                    @let isDone = store.isLessonCompleted(lesson.id);
                    <button
                      type="button"
                      (click)="store.selectLesson(lesson.id)"
                      class="w-full text-start px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      [class.bg-blue-50]="isActive"
                      [class.text-blue-900]="isActive"
                      [class.font-semibold]="isActive"
                      [class.text-slate-700]="!isActive"
                      [class.hover:bg-slate-50]="!isActive"
                    >
                      <div class="flex items-center gap-2 min-w-0">
                        <span
                          class="font-mono text-[11px] tabular-nums shrink-0"
                          [class.text-blue-600]="isActive"
                          [class.text-violet-600]="!isActive && lesson.optimizationImpact"
                          [class.text-slate-400]="!isActive && !lesson.optimizationImpact"
                        >
                          {{ lesson.number }}
                        </span>
                        <span class="truncate">{{ store.t(lesson.title) }}</span>
                      </div>
                      <div class="flex items-center gap-1 shrink-0">
                        @if (lesson.optimizationImpact) {
                          <mat-icon
                            class="!text-[14px] !w-3.5 !h-3.5 text-violet-500"
                            [title]="store.language() === 'ar' ? 'درس تحسين و FinOps' : 'Optimization & FinOps'"
                          >
                            bolt
                          </mat-icon>
                        }
                        @if (isDone) {
                          <mat-icon class="!text-[15px] !w-4 !h-4 text-emerald-600">
                            check_circle
                          </mat-icon>
                        }
                      </div>
                    </button>
                  }
                </div>
              </div>
            }
          </nav>
        </aside>
      }

      <!-- Central Interactive Learning Stage -->
      <main class="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        @let lesson = store.activeLesson();
        @let mod = store.activeModule();
        @let completed = store.isLessonCompleted(lesson.id);

        <!-- Lesson Header & Metadata -->
        <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div class="space-y-2 max-w-3xl">
            <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <button
                type="button"
                (click)="store.sidebarOpen.set(!store.sidebarOpen())"
                class="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 font-medium cursor-pointer"
              >
                <mat-icon class="!text-[15px] !w-4 !h-4">menu_open</mat-icon>
                <span>
                  {{ store.sidebarOpen() ? (store.language() === 'ar' ? 'إخفاء القائمة' : 'Hide Sidebar') : (store.language() === 'ar' ? 'عرض المنهج' : 'Show Curriculum') }}
                </span>
              </button>
              <span aria-hidden="true">·</span>
              <span class="font-mono text-slate-700">{{ mod.order }}. {{ store.t(mod.title) }}</span>
              <span aria-hidden="true">·</span>
              <span class="font-mono tabular-nums">{{ lesson.durationMin }} min</span>
              <span aria-hidden="true">·</span>
              <span class="text-violet-700 font-medium">{{ store.t(lesson.level) }}</span>
            </div>

            <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              {{ lesson.number }} {{ store.t(lesson.title) }}
            </h1>
            <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
              {{ store.t(lesson.subtitle) }}
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              (click)="store.toggleLessonComplete(lesson.id)"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              [class.bg-emerald-50]="completed"
              [class.border-emerald-300]="completed"
              [class.text-emerald-800]="completed"
              [class.bg-white]="!completed"
              [class.border-slate-200]="!completed"
              [class.text-slate-700]="!completed"
              [class.hover:border-blue-300]="!completed"
            >
              <mat-icon class="!text-[16px] !w-4 !h-4">
                {{ completed ? 'task_alt' : 'check_circle_outline' }}
              </mat-icon>
              <span>
                {{ completed ? (store.language() === 'ar' ? 'تم إتقان الدرس' : 'Completed') : (store.language() === 'ar' ? 'تحديد كمكتمل' : 'Mark Complete') }}
              </span>
            </button>
          </div>
        </div>

        <!-- Animated Optimization Impact Before vs After Meter -->
        @if (lesson.optimizationImpact; as opt) {
          <div class="rounded-xl border border-indigo-200 bg-gradient-to-r from-white via-indigo-50/40 to-emerald-50/50 p-4 sm:p-5 space-y-3 shadow-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 text-xs font-semibold text-indigo-900">
                <mat-icon class="!text-[18px] !w-4.5 !h-4.5 text-violet-600">trending_up</mat-icon>
                <span>{{ store.t(opt.metricTitle) }}</span>
              </div>
              <span class="font-mono text-xs font-semibold text-emerald-700">
                {{ store.t(opt.improvementBadge) }}
              </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <!-- Before Bar -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs gap-2">
                  <span class="text-slate-600 truncate">{{ store.t(opt.beforeLabel) }}</span>
                  <span dir="ltr" class="font-mono font-semibold text-amber-700 tabular-nums shrink-0">{{ opt.beforeValue }}</span>
                </div>
                <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-amber-500 rounded-full w-full"></div>
                </div>
              </div>

              <!-- After Bar (Animated width reflecting savings) -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs gap-2">
                  <span class="text-slate-900 font-medium truncate">{{ store.t(opt.afterLabel) }}</span>
                  <span dir="ltr" class="font-mono font-semibold text-emerald-700 tabular-nums shrink-0">{{ opt.afterValue }}</span>
                </div>
                <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-700"
                    [style.width.%]="100 - Math.min(82, Math.round(opt.improvementPct * 0.75))"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Optional Scenario Mode Toggle -->
        @if (lesson.scenarioVariant; as variant) {
          <div class="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
            <span class="text-xs font-medium text-slate-700">
              {{ store.language() === 'ar' ? 'وضع المحاكاة التفاعلية:' : 'Simulation Scenario:' }}
            </span>
            <div class="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                (click)="setVariantMode(false)"
                class="px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                [class.bg-white]="!useVariant()"
                [class.text-blue-700]="!useVariant()"
                [class.shadow-xs]="!useVariant()"
                [class.text-slate-600]="useVariant()"
              >
                {{ store.language() === 'ar' ? 'الوضع المحسّن / القياسي' : 'Standard / Optimized' }}
              </button>
              <button
                type="button"
                (click)="setVariantMode(true)"
                class="px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                [class.bg-white]="useVariant()"
                [class.text-amber-700]="useVariant()"
                [class.shadow-xs]="useVariant()"
                [class.text-slate-600]="!useVariant()"
              >
                {{ store.t(variant.toggleLabel) }}
              </button>
            </div>
          </div>
        }

        <!-- Animated Architecture Stage -->
        @let step = activeStep();
        <app-topology-canvas
          [nodes]="lesson.nodes"
          [edges]="lesson.edges"
          [activeEdgeIds]="step.activeEdgeIds"
          [nodeStatuses]="step.nodeStatuses"
          [metrics]="step.metrics"
        />

        <!-- Playback Controls & Motion-Animated Step Narration -->
        <div
          #narrationCard
          class="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="prevStep()"
                [disabled]="stepIndex() === 0"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
              >
                <mat-icon class="!text-[16px] !w-4 !h-4">skip_previous</mat-icon>
                <span>{{ store.language() === 'ar' ? 'السابق' : 'Prev' }}</span>
              </button>

              <button
                type="button"
                (click)="togglePlay()"
                class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <mat-icon class="!text-[16px] !w-4 !h-4">
                  {{ isPlaying() ? 'pause' : 'play_arrow' }}
                </mat-icon>
                <span>
                  {{ isPlaying() ? (store.language() === 'ar' ? 'إيقاف مؤقت' : 'Pause') : (store.language() === 'ar' ? 'تشغيل تلقائي' : 'Auto Play') }}
                </span>
              </button>

              <button
                type="button"
                (click)="nextStep()"
                [disabled]="stepIndex() >= currentSteps().length - 1"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{{ store.language() === 'ar' ? 'التالي' : 'Next' }}</span>
                <mat-icon class="!text-[16px] !w-4 !h-4">skip_next</mat-icon>
              </button>

              <button
                type="button"
                (click)="replay()"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <mat-icon class="!text-[16px] !w-4 !h-4">replay</mat-icon>
                <span>{{ store.language() === 'ar' ? 'إعادة' : 'Replay' }}</span>
              </button>
            </div>

            <!-- Step Selector Segments -->
            <div class="flex items-center gap-1.5">
              @for (s of currentSteps(); track s.id; let idx = $index) {
                <button
                  type="button"
                  (click)="goToStep(idx)"
                  class="px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors cursor-pointer"
                  [class.bg-blue-600]="stepIndex() === idx"
                  [class.text-white]="stepIndex() === idx"
                  [class.bg-slate-100]="stepIndex() !== idx"
                  [class.text-slate-600]="stepIndex() !== idx"
                  [class.hover:bg-slate-200]="stepIndex() !== idx"
                >
                  {{ idx + 1 }}
                </button>
              }
            </div>
          </div>

          <div class="space-y-2">
            <h2 class="text-base font-semibold text-slate-900">
              {{ store.t(step.title) }}
            </h2>
            <p class="text-sm text-slate-700 leading-relaxed max-w-4xl">
              {{ store.t(step.narration) }}
            </p>
            @if (step.tradeoff; as tradeoff) {
              <div class="mt-2 p-3 rounded-lg bg-violet-50/70 border border-violet-200 text-xs text-slate-700 flex items-start gap-2">
                <mat-icon class="!text-[16px] !w-4 !h-4 text-violet-600 shrink-0 mt-0.5">balance</mat-icon>
                <div>
                  <span class="font-semibold text-slate-900">
                    {{ store.language() === 'ar' ? 'قرار معماري (Trade-off):' : 'Engineering Trade-off:' }}
                  </span>
                  <span> {{ store.t(tradeoff) }}</span>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Tabbed Workbench Deck -->
        <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-1.5">
            @for (tab of tabs(); track tab.id) {
              <button
                type="button"
                (click)="switchTab(tab.id)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                [class.bg-white]="store.activeWorkbenchTab() === tab.id"
                [class.text-blue-700]="store.activeWorkbenchTab() === tab.id"
                [class.shadow-xs]="store.activeWorkbenchTab() === tab.id"
                [class.border]="store.activeWorkbenchTab() === tab.id"
                [class.border-blue-200]="store.activeWorkbenchTab() === tab.id"
                [class.text-slate-600]="store.activeWorkbenchTab() !== tab.id"
                [class.hover:text-slate-900]="store.activeWorkbenchTab() !== tab.id"
              >
                <mat-icon class="!text-[15px] !w-4 !h-4">{{ tab.icon }}</mat-icon>
                <span>{{ tab.label }}</span>
              </button>
            }
          </div>

          <div #workbenchBody class="p-4 sm:p-6">
            @switch (store.activeWorkbenchTab()) {
              @case ('theory') {
                <div class="space-y-8">
                  @if (store.activeDeepGuide(); as guide) {
                    <!-- 1. Interactive Collapsible Mind-Map -->
                    <app-mind-map-explorer
                      [lessonId]="lesson.id"
                      [mindMap]="guide.mindMap"
                    />

                    <!-- 2. Distilled YouTube Mastery Cards (Pure Written Visual Cards) -->
                    <section class="space-y-3">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 class="text-base font-semibold text-slate-900">
                            {{ store.language() === 'ar' ? 'خلاصة أفضل شروحات اليوتيوب والتشبيهات الذهنية' : 'Distilled YouTube Masterclasses & Mental Models' }}
                          </h3>
                          <p class="text-xs text-slate-500 mt-0.5">
                            {{ store.language() === 'ar' ? 'مزيج من أشهر القنوات العربية والإنجليزية محوّلة إلى بطاقات تطبيقية مركزة' : 'Curated Arabic & English instructor insights distilled into structured written cards' }}
                          </p>
                        </div>
                      </div>

                      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                        @for (yt of guide.youtubeCards; track yt.id) {
                          <article
                            [class]="'rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ' + (yt.channelLang === 'AR' ? 'border-emerald-200 bg-gradient-to-b from-emerald-50/40 to-white' : 'border-violet-200 bg-gradient-to-b from-violet-50/40 to-white')"
                          >
                            <div class="space-y-3">
                              <div class="flex items-start justify-between gap-3">
                                <div class="space-y-1">
                                  <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                    <span
                                      [class]="'font-semibold ' + (yt.channelLang === 'AR' ? 'text-emerald-700' : 'text-violet-700')"
                                    >
                                      {{ yt.channelLang === 'AR' ? (store.language() === 'ar' ? 'مرجع عربي' : 'Arabic Track') : (store.language() === 'ar' ? 'مرجع إنجليزي' : 'English Track') }}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span class="font-medium text-slate-700">{{ yt.channel }}</span>
                                  </div>
                                  <h4 class="text-sm sm:text-base font-semibold text-slate-900">
                                    {{ store.t(yt.seriesTitle) }}
                                  </h4>
                                </div>
                                <div
                                  [class]="'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ' + (yt.channelLang === 'AR' ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-700')"
                                >
                                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">auto_stories</mat-icon>
                                </div>
                              </div>

                              <!-- Vivid Mental-Model Analogy -->
                              <div
                                [class]="'p-3.5 rounded-lg border space-y-1 ' + (yt.channelLang === 'AR' ? 'bg-emerald-50/70 border-emerald-200' : 'bg-violet-50/70 border-violet-200')"
                              >
                                <div class="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                                  <mat-icon
                                    [class]="'!text-[15px] !w-4 !h-4 ' + (yt.channelLang === 'AR' ? 'text-emerald-600' : 'text-violet-600')"
                                  >
                                    lightbulb
                                  </mat-icon>
                                  <span>{{ store.t(yt.analogyTitle) }}</span>
                                </div>
                                <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                                  {{ store.t(yt.analogyBody) }}
                                </p>
                              </div>

                              <!-- Key Takeaways -->
                              <ul class="space-y-1.5 text-xs text-slate-700">
                                @for (point of yt.keyTakeaways; track $index) {
                                  <li class="flex items-start gap-2">
                                    <mat-icon
                                      [class]="'!text-[15px] !w-4 !h-4 shrink-0 mt-0.5 ' + (yt.channelLang === 'AR' ? 'text-emerald-600' : 'text-violet-600')"
                                    >
                                      check_circle
                                    </mat-icon>
                                    <span class="leading-relaxed">{{ store.t(point) }}</span>
                                  </li>
                                }
                              </ul>
                            </div>

                            <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                              <span class="text-slate-500">
                                {{ store.language() === 'ar' ? 'ملخص مكتوب بدون فيديو' : 'Pure Written Visual Summary' }}
                              </span>
                              <a
                                [href]="yt.searchHintUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                              >
                                <span>{{ store.language() === 'ar' ? 'استكشف السلسلة' : 'Explore Playlist' }}</span>
                                <mat-icon class="!text-[14px] !w-3.5 !h-3.5">open_in_new</mat-icon>
                              </a>
                            </div>
                          </article>
                        }
                      </div>
                    </section>

                    <!-- 3. Detailed Colorful Study Articles + Line-by-Line Annotated Commands -->
                    <section class="space-y-5">
                      <div>
                        <h3 class="text-base font-semibold text-slate-900">
                          {{ store.language() === 'ar' ? 'المقالات التعليمية التفصيلية والأوامر المشروحة سطراً بسطر' : 'Deep Study Articles & Line-by-Line Colorized Command Breakdowns' }}
                        </h3>
                        <p class="text-xs text-slate-500 mt-0.5">
                          {{ store.language() === 'ar' ? 'اضغط على أي سطر داخل صندوق الأوامر الملون لقراءة شرحه التفصيلي ومعاملاته' : 'Click any colored command line below to inspect every flag, pipeline stage, and verification output' }}
                        </p>
                      </div>

                      @for (article of guide.studyArticles; track article.id; let aIdx = $index) {
                        @let style = articleToneStyle(article.tone);
                        <article class="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                          <div [class]="'p-4 sm:p-5 border-b border-slate-100 ' + style.headerBg">
                            <div class="flex items-start gap-3">
                              <div [class]="'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ' + style.iconBox">
                                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">{{ article.icon }}</mat-icon>
                              </div>
                              <div class="space-y-1">
                                <div class="flex items-center gap-2 text-xs text-slate-500">
                                  <span [class]="'font-mono tabular-nums font-semibold ' + style.textAccent">
                                    0{{ aIdx + 1 }}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span class="tabular-nums">
                                    {{ article.readingMin }} {{ store.language() === 'ar' ? 'دقائق قراءة' : 'min read' }}
                                  </span>
                                </div>
                                <h4 class="text-sm sm:text-base font-semibold text-slate-900">
                                  {{ store.t(article.title) }}
                                </h4>
                              </div>
                            </div>
                          </div>

                          <div class="p-4 sm:p-5 space-y-4">
                            <p class="text-sm text-slate-700 leading-relaxed max-w-4xl">
                              {{ store.t(article.deepExplanation) }}
                            </p>

                            @if (article.bulletPoints.length > 0) {
                              <ul class="space-y-2 text-xs sm:text-sm text-slate-700">
                                @for (bp of article.bulletPoints; track $index) {
                                  <li class="flex items-start gap-2">
                                    <mat-icon [class]="'!text-[16px] !w-4 !h-4 shrink-0 mt-0.5 ' + style.textAccent">
                                      arrow_right
                                    </mat-icon>
                                    <span class="leading-relaxed">{{ store.t(bp) }}</span>
                                  </li>
                                }
                              </ul>
                            }

                            @if (article.doDontPair; as pair) {
                              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
                                <div class="p-3.5 rounded-lg border border-rose-200 bg-rose-50/70 space-y-1">
                                  <div class="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                                    <mat-icon class="!text-[15px] !w-4 !h-4 text-rose-600">cancel</mat-icon>
                                    <span>{{ store.language() === 'ar' ? 'أسلوب خاطئ في الإنتاج' : 'Avoid in Production' }}</span>
                                  </div>
                                  <p class="text-xs text-rose-950/90 leading-relaxed">
                                    {{ store.t(pair.wrongApproach) }}
                                  </p>
                                </div>
                                <div class="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/70 space-y-1">
                                  <div class="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                                    <mat-icon class="!text-[15px] !w-4 !h-4 text-emerald-600">check_circle</mat-icon>
                                    <span>{{ store.language() === 'ar' ? 'الممارسة الهندسية الصحيحة' : 'Senior Production Pattern' }}</span>
                                  </div>
                                  <p class="text-xs text-emerald-950/90 leading-relaxed">
                                    {{ store.t(pair.rightApproach) }}
                                  </p>
                                </div>
                              </div>
                            }

                            <app-annotated-command-studio
                              [example]="article.annotatedCommand"
                              (openTerminal)="switchTab('terminal')"
                            />
                          </div>
                        </article>
                      }
                    </section>
                  } @else {
                    <!-- Quick Core Summary Fallback -->
                    <div class="space-y-6 max-w-3xl">
                      @for (block of lesson.theoryBlocks; track block.heading.en) {
                        <div class="space-y-2">
                          <h3 class="text-base font-semibold text-slate-900">
                            {{ store.t(block.heading) }}
                          </h3>
                          <p class="text-sm text-slate-700 leading-relaxed">
                            {{ store.t(block.body) }}
                          </p>
                        </div>
                      }
                    </div>
                  }

                  <div class="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      (click)="switchTab('terminal')"
                      class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <mat-icon class="!text-[16px] !w-4 !h-4">terminal</mat-icon>
                      <span>{{ store.language() === 'ar' ? 'انتقل للتطبيق العملي في Terminal' : 'Open Hands-On Terminal Lab' }}</span>
                    </button>

                    <div class="flex items-center gap-2">
                      @if (store.prevLesson(); as prev) {
                        <button
                          type="button"
                          (click)="store.selectLesson(prev.id)"
                          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{{ store.language() === 'ar' ? 'الدرس السابق' : 'Previous Lesson' }}</span>
                        </button>
                      }
                      @if (store.nextLesson(); as next) {
                        <button
                          type="button"
                          (click)="store.selectLesson(next.id)"
                          class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{{ store.language() === 'ar' ? 'الدرس التالي' : 'Next Lesson' }}</span>
                        </button>
                      }
                    </div>
                  </div>
                </div>
              }

              @case ('terminal') {
                <app-terminal-sandbox
                  [contextKey]="lesson.id"
                  [promptUser]="lesson.terminalLab.promptUser"
                  [missionTitle]="store.t(lesson.terminalLab.missionTitle)"
                  [scenarioContext]="store.t(lesson.terminalLab.scenarioContext)"
                  [objectives]="lesson.terminalLab.objectives"
                  [completedObjectiveIds]="store.getCompletedObjectiveIds(lesson.id)"
                  [commands]="lesson.terminalLab.commands"
                  [virtualFiles]="lesson.terminalLab.virtualFiles"
                  (objectiveCompleted)="onObjectiveCompleted(lesson.id, $event)"
                />
              }

              @case ('blueprint') {
                <div class="space-y-5">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div dir="ltr" class="font-mono text-sm font-semibold text-slate-900">
                        {{ lesson.blueprint.filename }}
                      </div>
                      <p class="text-xs text-slate-600 mt-0.5">
                        {{ store.t(lesson.blueprint.summary) }}
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="copyBlueprint(lesson.blueprint.code)"
                      class="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <mat-icon class="!text-[15px] !w-4 !h-4">
                        {{ copiedCode() ? 'check' : 'content_copy' }}
                      </mat-icon>
                      <span>
                        {{ copiedCode() ? (store.language() === 'ar' ? 'تم النسخ' : 'Copied') : (store.language() === 'ar' ? 'نسخ الملف' : 'Copy Config') }}
                      </span>
                    </button>
                  </div>

                  <!-- Color-Highlighted Line-Numbered Production Blueprint -->
                  <div
                    dir="ltr"
                    class="rounded-xl bg-[#0F172A] text-slate-100 p-3 sm:p-4 text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800 space-y-0.5"
                  >
                    @for (codeLine of blueprintLines(); track $index; let idx = $index) {
                      @let lineNum = idx + 1;
                      @let highlighted = isLineHighlighted(lineNum);
                      <div
                        [class]="'flex items-start gap-3 px-2 py-0.5 rounded transition-colors ' + (highlighted ? 'bg-blue-500/20 border border-blue-400/40' : 'border border-transparent')"
                      >
                        <span class="tabular-nums text-slate-500 select-none w-6 text-right shrink-0">
                          {{ lineNum }}
                        </span>
                        <span [class]="'whitespace-pre ' + blueprintLineColor(codeLine)">{{ codeLine || ' ' }}</span>
                      </div>
                    }
                  </div>

                  @if (lesson.blueprint.highlights.length > 0) {
                    <div class="space-y-2">
                      <p class="text-xs text-slate-500">
                        {{ store.language() === 'ar' ? 'اضغط على أي بطاقة لتظليل السطور المقابلة لها في ملف الإنتاج:' : 'Click any annotation card to highlight its matching lines above:' }}
                      </p>
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        @for (hl of lesson.blueprint.highlights; track $index) {
                          @let selected = selectedBlueprintRange() === hl.lineRange;
                          <button
                            type="button"
                            (click)="toggleBlueprintRange(hl.lineRange)"
                            [class]="'text-start p-3.5 rounded-lg border space-y-1 transition-all cursor-pointer ' + (selected ? 'border-blue-400 bg-blue-50/70 shadow-xs' : 'border-slate-200 bg-slate-50 hover:border-blue-200 hover:bg-blue-50/30')"
                          >
                            <div class="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900">
                              <div class="flex items-center gap-2">
                                <span dir="ltr" class="font-mono text-blue-700">L{{ hl.lineRange }}</span>
                                <span aria-hidden="true">·</span>
                                <span>{{ store.t(hl.title) }}</span>
                              </div>
                              <mat-icon [class]="'!text-[15px] !w-4 !h-4 ' + (selected ? 'text-blue-600' : 'text-slate-400')">
                                {{ selected ? 'visibility' : 'ads_click' }}
                              </mat-icon>
                            </div>
                            <p class="text-xs text-slate-600 leading-relaxed">
                              {{ store.t(hl.explanation) }}
                            </p>
                          </button>
                        }
                      </div>
                    </div>
                  }
                </div>
              }

              @case ('quiz') {
                <div class="space-y-6 max-w-3xl">
                  @for (q of lesson.quiz; track q.id) {
                    @let chosen = store.quizAnswers()[q.id];
                    <div class="space-y-3">
                      <h3 class="text-sm font-semibold text-slate-900 leading-relaxed">
                        {{ store.t(q.question) }}
                      </h3>
                      <div class="space-y-2">
                        @for (opt of q.options; track opt.en; let idx = $index) {
                          @let isSelected = chosen === idx;
                          @let isCorrect = idx === q.correctIndex;
                          <button
                            type="button"
                            (click)="answerQuiz(lesson.id, q.id, idx, q.correctIndex)"
                            class="w-full text-start px-4 py-3 rounded-lg border text-xs sm:text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer"
                            [class.border-emerald-500]="chosen !== undefined && isCorrect"
                            [class.bg-emerald-50]="chosen !== undefined && isCorrect"
                            [class.text-emerald-900]="chosen !== undefined && isCorrect"
                            [class.border-red-400]="isSelected && !isCorrect"
                            [class.bg-red-50]="isSelected && !isCorrect"
                            [class.text-red-900]="isSelected && !isCorrect"
                            [class.border-slate-200]="chosen === undefined || (!isSelected && !isCorrect)"
                            [class.hover:bg-slate-50]="chosen === undefined"
                          >
                            <span>{{ store.t(opt) }}</span>
                            @if (chosen !== undefined && isCorrect) {
                              <mat-icon class="!text-[16px] !w-4 !h-4 text-emerald-600 shrink-0">check_circle</mat-icon>
                            } @else if (isSelected && !isCorrect) {
                              <mat-icon class="!text-[16px] !w-4 !h-4 text-red-600 shrink-0">cancel</mat-icon>
                            }
                          </button>
                        }
                      </div>

                      @if (chosen !== undefined) {
                        <div class="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs text-slate-700 leading-relaxed">
                          <span class="font-semibold text-emerald-900">
                            {{ store.language() === 'ar' ? 'التفسير الهندسي:' : 'Engineering Rationale:' }}
                          </span>
                          {{ store.t(q.explanation) }}
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            }
          </div>
        </div>
      </main>
    </div>
  `,
})
export class LessonWorkspace {
  readonly store = inject(AcademyStore);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly Math = Math;

  private readonly narrationCard = viewChild<ElementRef<HTMLElement>>('narrationCard');
  private readonly workbenchBody = viewChild<ElementRef<HTMLElement>>('workbenchBody');

  readonly stepIndex = signal<number>(0);
  readonly useVariant = signal<boolean>(false);
  readonly isPlaying = signal<boolean>(false);
  readonly copiedCode = signal<boolean>(false);
  readonly optFilterOnly = signal<boolean>(false);
  readonly selectedBlueprintRange = signal<string | null>(null);

  private timerId: ReturnType<typeof setInterval> | null = null;

  readonly blueprintLines = computed(() =>
    this.store.activeLesson().blueprint.code.split('\n'),
  );

  readonly displayedModules = computed(() => {
    const base = this.store.filteredModules();
    if (!this.optFilterOnly()) {
      return base;
    }
    return base
      .map((m) => ({
        ...m,
        lessons: m.lessons.filter((l) => Boolean(l.optimizationImpact)),
      }))
      .filter((m) => m.lessons.length > 0);
  });

  readonly currentSteps = computed(() => {
    const lesson = this.store.activeLesson();
    if (this.useVariant() && lesson.scenarioVariant) {
      return lesson.scenarioVariant.steps;
    }
    return lesson.steps;
  });

  readonly activeStep = computed(() => {
    const steps = this.currentSteps();
    const idx = Math.min(this.stepIndex(), steps.length - 1);
    return steps[Math.max(0, idx)];
  });

  readonly tabs = computed<{id: WorkbenchTab; label: string; icon: string}[]>(() => {
    const ar = this.store.language() === 'ar';
    return [
      {id: 'theory', label: ar ? 'الشرح الكامل والخريطة الذهنية' : 'Full Guide & Mind-Map', icon: 'menu_book'},
      {id: 'terminal', label: ar ? 'مختبر الأوامر العملي' : 'CLI Terminal Lab', icon: 'terminal'},
      {id: 'blueprint', label: ar ? 'ملف الإنتاج المشروح' : 'Production Config', icon: 'code'},
      {id: 'quiz', label: ar ? 'اختبار الفهم والمقابلة' : 'Interview Check', icon: 'quiz'},
    ];
  });

  constructor() {
    effect(() => {
      this.store.activeLessonId();
      this.stepIndex.set(0);
      this.useVariant.set(false);
      this.selectedBlueprintRange.set(null);
      this.stopTimer();
    });

    effect(() => {
      this.stepIndex();
      this.useVariant();
      const el = this.narrationCard()?.nativeElement;
      if (el) this.animateReveal(el);
    });

    this.destroyRef.onDestroy(() => this.stopTimer());
  }

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.store.searchQuery.set(input.value);
  }

  switchTab(tab: WorkbenchTab): void {
    this.store.activeWorkbenchTab.set(tab);
    const el = this.workbenchBody()?.nativeElement;
    if (el) this.animateReveal(el);
  }

  setVariantMode(variant: boolean): void {
    this.stopTimer();
    this.useVariant.set(variant);
    this.stepIndex.set(0);
  }

  prevStep(): void {
    this.stopTimer();
    this.stepIndex.update((i) => Math.max(0, i - 1));
  }

  nextStep(): void {
    this.stopTimer();
    const max = this.currentSteps().length - 1;
    this.stepIndex.update((i) => Math.min(max, i + 1));
  }

  goToStep(idx: number): void {
    this.stopTimer();
    this.stepIndex.set(idx);
  }

  replay(): void {
    this.stepIndex.set(0);
    if (!this.isPlaying()) {
      this.togglePlay();
    }
  }

  togglePlay(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.isPlaying()) {
      this.stopTimer();
      return;
    }

    if (this.stepIndex() >= this.currentSteps().length - 1) {
      this.stepIndex.set(0);
    }

    this.isPlaying.set(true);
    this.timerId = setInterval(() => {
      const max = this.currentSteps().length - 1;
      if (this.stepIndex() >= max) {
        this.stopTimer();
      } else {
        this.stepIndex.update((i) => i + 1);
      }
    }, 2800);
  }

  onObjectiveCompleted(lessonId: string, objectiveId: string): void {
    this.store.markObjectiveCompleted(lessonId, objectiveId);
  }

  answerQuiz(
    lessonId: string,
    questionId: string,
    selectedIdx: number,
    correctIdx: number,
  ): void {
    this.store.recordQuizAnswer(questionId, selectedIdx);
    if (selectedIdx === correctIdx) {
      this.store.markLessonComplete(lessonId);
    }
  }

  copyBlueprint(code: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    navigator.clipboard?.writeText(code);
    this.copiedCode.set(true);
    setTimeout(() => this.copiedCode.set(false), 1800);
  }

  toggleBlueprintRange(range: string): void {
    this.selectedBlueprintRange.update((prev) => (prev === range ? null : range));
  }

  isLineHighlighted(lineNum: number): boolean {
    const range = this.selectedBlueprintRange();
    if (!range) return false;
    const parts = range.split('-').map((n) => parseInt(n.trim(), 10));
    if (parts.length === 1 && !Number.isNaN(parts[0])) {
      return lineNum === parts[0];
    }
    if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      return lineNum >= parts[0] && lineNum <= parts[1];
    }
    return false;
  }

  blueprintLineColor(line: string): string {
    const trimmed = line.trim();
    if (!trimmed) return 'text-slate-400';
    if (trimmed.startsWith('#') || trimmed.startsWith('//')) {
      return 'text-emerald-300/90 italic';
    }
    if (
      trimmed.startsWith('FROM ') ||
      trimmed.startsWith('RUN ') ||
      trimmed.startsWith('COPY ') ||
      trimmed.startsWith('USER ') ||
      trimmed.startsWith('WORKDIR ') ||
      trimmed.startsWith('CMD ') ||
      trimmed.startsWith('resource ') ||
      trimmed.startsWith('module ') ||
      trimmed.startsWith('apiVersion:') ||
      trimmed.startsWith('kind:') ||
      trimmed.startsWith('server ') ||
      trimmed.startsWith('upstream ') ||
      trimmed.startsWith('location ')
    ) {
      return 'text-sky-300 font-semibold';
    }
    if (trimmed.includes(':') || trimmed.includes('=')) {
      return 'text-violet-200';
    }
    return 'text-slate-100';
  }

  articleToneStyle(tone: ConceptColorTone): {
    headerBg: string;
    iconBox: string;
    textAccent: string;
  } {
    switch (tone) {
      case 'blue':
        return {
          headerBg: 'bg-blue-50/50',
          iconBox: 'bg-blue-100 text-blue-700',
          textAccent: 'text-blue-700',
        };
      case 'emerald':
        return {
          headerBg: 'bg-emerald-50/50',
          iconBox: 'bg-emerald-100 text-emerald-700',
          textAccent: 'text-emerald-700',
        };
      case 'violet':
        return {
          headerBg: 'bg-violet-50/50',
          iconBox: 'bg-violet-100 text-violet-700',
          textAccent: 'text-violet-700',
        };
      case 'amber':
        return {
          headerBg: 'bg-amber-50/50',
          iconBox: 'bg-amber-100 text-amber-700',
          textAccent: 'text-amber-700',
        };
      case 'rose':
        return {
          headerBg: 'bg-rose-50/50',
          iconBox: 'bg-rose-100 text-rose-700',
          textAccent: 'text-rose-700',
        };
    }
  }

  private animateReveal(el: HTMLElement): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    animate(
      el,
      {opacity: [0.55, 1], y: [8, 0]},
      {duration: 0.22, ease: 'easeOut'},
    );
  }

  private stopTimer(): void {
    this.isPlaying.set(false);
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {ConceptColorTone, LessonMindMap} from '../models/devops.model';
import {AcademyStore} from '../services/academy-store';

@Component({
  selector: 'app-mind-map-explorer',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <!-- Root Mind-Map Node Header -->
      <div class="p-4 sm:p-5 bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-emerald-50/70 border-b border-slate-200">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <mat-icon class="!text-[20px] !w-5 !h-5">account_tree</mat-icon>
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{{ store.language() === 'ar' ? 'الخريطة الذهنية التفاعلية' : 'Interactive Concept Mind-Map' }}</span>
                <span aria-hidden="true">·</span>
                <span class="font-mono tabular-nums font-medium text-emerald-700">
                  {{ understoodCount() }}/{{ mindMap().branches.length }}
                  {{ store.language() === 'ar' ? 'مفهوم متقن' : 'Mastered' }}
                </span>
              </div>
              <h3 class="text-base sm:text-lg font-semibold text-slate-900 text-balance mt-0.5">
                {{ store.t(mindMap().rootTitle) }}
              </h3>
              <p class="text-xs text-slate-600 mt-0.5">
                {{ store.t(mindMap().rootSubtitle) }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              (click)="expandAll()"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-xs font-medium text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <mat-icon class="!text-[15px] !w-4 !h-4">unfold_more</mat-icon>
              <span>{{ store.language() === 'ar' ? 'توسيع الكل' : 'Expand All' }}</span>
            </button>
            <button
              type="button"
              (click)="collapseAll()"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <mat-icon class="!text-[15px] !w-4 !h-4">unfold_less</mat-icon>
              <span>{{ store.language() === 'ar' ? 'طي الكل' : 'Collapse All' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Visual Tree Connector + Color-Coded Collapsible Branches -->
      <div class="p-4 sm:p-5 bg-[#F8FAFC]/60 space-y-3">
        @for (branch of mindMap().branches; track branch.id; let bIdx = $index) {
          @let isOpen = isExpanded(branch.id);
          @let isMastered = store.isConceptUnderstood(lessonId(), branch.id);
          @let tone = toneClasses(branch.tone);

          <div
            [class]="'rounded-xl border bg-white transition-all duration-200 overflow-hidden ' + (isOpen ? tone.borderActive + ' shadow-xs' : 'border-slate-200 hover:border-slate-300')"
          >
            <!-- Branch Header Row -->
            <div class="p-3.5 sm:p-4 flex items-start justify-between gap-3">
              <button
                type="button"
                (click)="toggleBranch(branch.id)"
                [attr.aria-expanded]="isOpen"
                class="flex-1 text-start flex items-start gap-3 cursor-pointer group"
              >
                <div
                  [class]="'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ' + tone.iconBox"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">{{ branch.icon }}</mat-icon>
                </div>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 text-xs text-slate-500">
                    <span [class]="'font-mono tabular-nums font-semibold ' + tone.labelText">
                      0{{ bIdx + 1 }}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{{ toneLabel(branch.tone) }}</span>
                    <span aria-hidden="true">·</span>
                    <span class="font-mono tabular-nums">
                      {{ branch.children.length }} {{ store.language() === 'ar' ? 'نقاط فرعية' : 'sub-nodes' }}
                    </span>
                  </div>
                  <h4 class="text-sm sm:text-base font-semibold text-slate-900 mt-0.5">
                    {{ store.t(branch.title) }}
                  </h4>
                  <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                    {{ store.t(branch.summary) }}
                  </p>
                </div>

                <mat-icon
                  class="!text-[20px] !w-5 !h-5 text-slate-400 shrink-0 mt-1 transition-transform duration-200"
                  [class.rotate-180]="isOpen"
                >
                  expand_more
                </mat-icon>
              </button>

              <button
                type="button"
                (click)="store.toggleConceptUnderstood(lessonId(), branch.id)"
                [attr.aria-label]="store.language() === 'ar' ? 'تحديد المفهوم كمتقن' : 'Mark concept mastered'"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                [class.bg-emerald-50]="isMastered"
                [class.border-emerald-300]="isMastered"
                [class.text-emerald-800]="isMastered"
                [class.bg-slate-50]="!isMastered"
                [class.border-slate-200]="!isMastered"
                [class.text-slate-600]="!isMastered"
                [class.hover:bg-slate-100]="!isMastered"
              >
                <mat-icon class="!text-[15px] !w-4 !h-4" [class.text-emerald-600]="isMastered">
                  {{ isMastered ? 'check_circle' : 'radio_button_unchecked' }}
                </mat-icon>
                <span class="hidden sm:inline">
                  {{ isMastered ? (store.language() === 'ar' ? 'تم الفهم' : 'Understood') : (store.language() === 'ar' ? 'تحديد كمتقن' : 'Mark Got It') }}
                </span>
              </button>
            </div>

            <!-- Collapsible Children Sub-Tree -->
            @if (isOpen) {
              <div class="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/60 space-y-3">
                @for (child of branch.children; track child.id; let cIdx = $index) {
                  <div class="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5">
                    <div class="flex items-start justify-between gap-2">
                      <div class="flex items-start gap-2.5">
                        <span
                          [class]="'w-6 h-6 rounded-md font-mono tabular-nums text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 ' + tone.stepChip"
                        >
                          {{ bIdx + 1 }}.{{ cIdx + 1 }}
                        </span>
                        <div>
                          <h5 class="text-xs sm:text-sm font-semibold text-slate-900">
                            {{ store.t(child.label) }}
                          </h5>
                          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed mt-1">
                            {{ store.t(child.detail) }}
                          </p>
                        </div>
                      </div>
                    </div>

                    @if (child.commandSnippet; as cmd) {
                      <div
                        dir="ltr"
                        class="flex items-center justify-between gap-2 rounded-lg bg-[#0F172A] text-sky-300 px-3 py-2 font-mono text-xs border border-slate-800"
                      >
                        <code class="overflow-x-auto whitespace-nowrap">{{ cmd }}</code>
                        <button
                          type="button"
                          (click)="copySnippet(child.id, cmd)"
                          class="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] shrink-0 cursor-pointer"
                        >
                          <mat-icon class="!text-[13px] !w-3.5 !h-3.5">
                            {{ copiedChildId() === child.id ? 'check' : 'content_copy' }}
                          </mat-icon>
                          <span>{{ copiedChildId() === child.id ? 'Copied' : 'Copy' }}</span>
                        </button>
                      </div>
                    }

                    @if (child.pitfallNote; as pitfall) {
                      <div class="p-2.5 rounded-lg border border-amber-200 bg-amber-50/80 text-xs text-amber-950 flex items-start gap-2">
                        <mat-icon class="!text-[16px] !w-4 !h-4 text-amber-600 shrink-0 mt-0.5">warning</mat-icon>
                        <div>
                          <span class="font-semibold">
                            {{ store.language() === 'ar' ? 'تحذير الإنتاج:' : 'Production Pitfall:' }}
                          </span>
                          <span> {{ store.t(pitfall) }}</span>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class MindMapExplorer {
  readonly store = inject(AcademyStore);
  private readonly platformId = inject(PLATFORM_ID);

  readonly lessonId = input.required<string>();
  readonly mindMap = input.required<LessonMindMap>();

  readonly expandedIds = signal<string[]>([]);
  readonly copiedChildId = signal<string | null>(null);

  readonly understoodCount = computed(() => {
    const lid = this.lessonId();
    return this.mindMap().branches.filter((b) =>
      this.store.isConceptUnderstood(lid, b.id),
    ).length;
  });

  constructor() {
    effect(() => {
      const mm = this.mindMap();
      // Default first branch expanded so users immediately see interactive tree structure
      const firstId = mm.branches[0]?.id;
      this.expandedIds.set(firstId ? [firstId] : []);
    });
  }

  isExpanded(branchId: string): boolean {
    return this.expandedIds().includes(branchId);
  }

  toggleBranch(branchId: string): void {
    this.expandedIds.update((list) =>
      list.includes(branchId)
        ? list.filter((id) => id !== branchId)
        : [...list, branchId],
    );
  }

  expandAll(): void {
    this.expandedIds.set(this.mindMap().branches.map((b) => b.id));
  }

  collapseAll(): void {
    this.expandedIds.set([]);
  }

  copySnippet(childId: string, cmd: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    navigator.clipboard?.writeText(cmd);
    this.copiedChildId.set(childId);
    setTimeout(() => {
      if (this.copiedChildId() === childId) {
        this.copiedChildId.set(null);
      }
    }, 1600);
  }

  toneLabel(tone: ConceptColorTone): string {
    const ar = this.store.language() === 'ar';
    switch (tone) {
      case 'blue':
        return ar ? 'الآلية الأساسية' : 'Core Mechanism';
      case 'emerald':
        return ar ? 'تحسين وأفضل ممارسة' : 'Optimization & Best Practice';
      case 'violet':
        return ar ? 'بنية وتكامل' : 'Architecture & Integration';
      case 'amber':
        return ar ? 'كفاءة وموازنة الموارد' : 'Resource & Cost Balance';
      case 'rose':
        return ar ? 'أخطاء حرجة وأمان' : 'Critical Pitfall & Security';
    }
  }

  toneClasses(tone: ConceptColorTone): {
    borderActive: string;
    iconBox: string;
    labelText: string;
    stepChip: string;
  } {
    switch (tone) {
      case 'blue':
        return {
          borderActive: 'border-blue-300',
          iconBox: 'bg-blue-50 text-blue-700 border border-blue-200',
          labelText: 'text-blue-700',
          stepChip: 'bg-blue-50 text-blue-700 border border-blue-200',
        };
      case 'emerald':
        return {
          borderActive: 'border-emerald-300',
          iconBox: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
          labelText: 'text-emerald-700',
          stepChip: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        };
      case 'violet':
        return {
          borderActive: 'border-violet-300',
          iconBox: 'bg-violet-50 text-violet-700 border border-violet-200',
          labelText: 'text-violet-700',
          stepChip: 'bg-violet-50 text-violet-700 border border-violet-200',
        };
      case 'amber':
        return {
          borderActive: 'border-amber-300',
          iconBox: 'bg-amber-50 text-amber-700 border border-amber-200',
          labelText: 'text-amber-700',
          stepChip: 'bg-amber-50 text-amber-700 border border-amber-200',
        };
      case 'rose':
        return {
          borderActive: 'border-rose-300',
          iconBox: 'bg-rose-50 text-rose-700 border border-rose-200',
          labelText: 'text-rose-700',
          stepChip: 'bg-rose-50 text-rose-700 border border-rose-200',
        };
    }
  }
}

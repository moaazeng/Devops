import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {
  AnnotatedCommandExample,
  AnnotatedCommandLine,
  CommandLineRole,
  TokenRole,
} from '../models/devops.model';
import {AcademyStore} from '../services/academy-store';

@Component({
  selector: 'app-annotated-command-studio',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <!-- Header -->
      <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 class="text-xs sm:text-sm font-semibold text-slate-900">
            {{ store.t(example().title) }}
          </h4>
          <p class="text-xs text-slate-600 mt-0.5">
            {{ store.t(example().context) }}
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            (click)="copyAll()"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <mat-icon class="!text-[14px] !w-3.5 !h-3.5">
              {{ copied() ? 'check' : 'content_copy' }}
            </mat-icon>
            <span>
              {{ copied() ? (store.language() === 'ar' ? 'تم النسخ' : 'Copied') : (store.language() === 'ar' ? 'نسخ الأمر' : 'Copy') }}
            </span>
          </button>

          <button
            type="button"
            (click)="openTerminal.emit()"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <mat-icon class="!text-[14px] !w-3.5 !h-3.5">terminal</mat-icon>
            <span>{{ store.language() === 'ar' ? 'جرّبه عملياً' : 'Try in Lab' }}</span>
          </button>
        </div>
      </div>

      <!-- Line-by-Line Colorized Code Window (Strictly LTR) -->
      <div dir="ltr" class="bg-[#0F172A] text-slate-100 p-3 sm:p-4 font-mono text-xs space-y-1.5 overflow-x-auto">
        @for (line of example().lines; track line.lineNumber) {
          @let isActive = selectedLineNumber() === line.lineNumber;
          @let badge = roleMeta(line.role);
          <button
            type="button"
            (click)="selectLine(line.lineNumber)"
            [class]="'w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg transition-all cursor-pointer border ' + (isActive ? 'bg-slate-800/95 border-sky-400/60 shadow-xs' : 'bg-slate-900/40 border-transparent hover:bg-slate-800/60')"
          >
            <span class="tabular-nums text-slate-500 select-none w-5 shrink-0 pt-0.5">
              {{ line.lineNumber }}
            </span>

            <span
              [class]="'px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide shrink-0 mt-0.5 ' + badge.darkBadge"
            >
              {{ badge.shortTag }}
            </span>

            <code class="flex-1 whitespace-pre-wrap break-all leading-relaxed">
              @if (line.tokens && line.tokens.length > 0) {
                @for (tok of line.tokens; track $index) {
                  <span [class]="tokenClass(tok.role)">{{ tok.text }}</span><span> </span>
                }
              } @else {
                <span [class]="badge.codeText">{{ line.rawLine }}</span>
              }
            </code>
          </button>
        }
      </div>

      <!-- Active Line Deep Explanation & Token Inspector -->
      @if (activeLine(); as line) {
        @let meta = roleMeta(line.role);
        <div class="p-4 bg-white border-t border-slate-200 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-xs">
              <span class="font-mono tabular-nums font-semibold text-slate-900">
                {{ store.language() === 'ar' ? 'السطر' : 'Line' }} {{ line.lineNumber }}
              </span>
              <span aria-hidden="true">·</span>
              <span [class]="'inline-flex items-center gap-1 font-medium ' + meta.lightLabel">
                <mat-icon class="!text-[14px] !w-3.5 !h-3.5">{{ meta.icon }}</mat-icon>
                <span>{{ store.t(meta.label) }}</span>
              </span>
            </div>

            @if (example().lines.length > 1) {
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  (click)="stepLine(-1)"
                  [disabled]="line.lineNumber <= 1"
                  class="px-2 py-1 rounded border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  {{ store.language() === 'ar' ? 'السطر السابق' : 'Prev Line' }}
                </button>
                <button
                  type="button"
                  (click)="stepLine(1)"
                  [disabled]="line.lineNumber >= example().lines.length"
                  class="px-2 py-1 rounded border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  {{ store.language() === 'ar' ? 'السطر التالي' : 'Next Line' }}
                </button>
              </div>
            }
          </div>

          <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">
            {{ store.t(line.explanation) }}
          </p>

          @if (line.tokens && line.tokens.length > 0) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
              @for (tok of line.tokens; track $index) {
                <div class="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1">
                  <div dir="ltr" [class]="'font-mono text-xs font-semibold truncate ' + tokenLightClass(tok.role)">
                    {{ tok.text }}
                  </div>
                  <p class="text-[11px] text-slate-600 leading-snug">
                    {{ store.t(tok.meaning) }}
                  </p>
                </div>
              }
            </div>
          }

          <div class="pt-2 border-t border-slate-100 flex items-start gap-2 text-xs text-emerald-900 bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-200">
            <mat-icon class="!text-[16px] !w-4 !h-4 text-emerald-600 shrink-0 mt-0.5">lightbulb</mat-icon>
            <div>
              <span class="font-semibold">
                {{ store.language() === 'ar' ? 'الفائدة الهندسية:' : 'Engineering Takeaway:' }}
              </span>
              <span> {{ store.t(example().expectedInsight) }}</span>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AnnotatedCommandStudio {
  readonly store = inject(AcademyStore);
  private readonly platformId = inject(PLATFORM_ID);

  readonly example = input.required<AnnotatedCommandExample>();
  readonly openTerminal = output<void>();

  readonly selectedLineNumber = signal<number>(1);
  readonly copied = signal<boolean>(false);

  readonly activeLine = computed<AnnotatedCommandLine | null>(() => {
    const lines = this.example().lines;
    const num = this.selectedLineNumber();
    return lines.find((l) => l.lineNumber === num) ?? lines[0] ?? null;
  });

  constructor() {
    effect(() => {
      const first = this.example().lines[0]?.lineNumber ?? 1;
      this.selectedLineNumber.set(first);
    });
  }

  selectLine(num: number): void {
    this.selectedLineNumber.set(num);
  }

  stepLine(delta: number): void {
    const lines = this.example().lines;
    const next = this.selectedLineNumber() + delta;
    if (next >= 1 && next <= lines.length) {
      this.selectedLineNumber.set(next);
    }
  }

  copyAll(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const raw = this.example()
      .lines.map((l) => l.rawLine)
      .join('\n');
    navigator.clipboard?.writeText(raw);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1600);
  }

  tokenClass(role: TokenRole): string {
    switch (role) {
      case 'command':
        return 'text-sky-300 font-semibold';
      case 'flag':
        return 'text-violet-300';
      case 'target':
        return 'text-emerald-300';
      case 'value':
        return 'text-amber-300';
      case 'operator':
        return 'text-indigo-300 font-semibold';
      case 'comment':
        return 'text-slate-400 italic';
    }
  }

  tokenLightClass(role: TokenRole): string {
    switch (role) {
      case 'command':
        return 'text-blue-700';
      case 'flag':
        return 'text-violet-700';
      case 'target':
        return 'text-emerald-700';
      case 'value':
        return 'text-amber-700';
      case 'operator':
        return 'text-indigo-700';
      case 'comment':
        return 'text-slate-600';
    }
  }

  roleMeta(role: CommandLineRole): {
    shortTag: string;
    darkBadge: string;
    codeText: string;
    lightLabel: string;
    icon: string;
    label: {ar: string; en: string};
  } {
    switch (role) {
      case 'setup':
        return {
          shortTag: 'PREP',
          darkBadge: 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30',
          codeText: 'text-indigo-200',
          lightLabel: 'text-indigo-700',
          icon: 'build_circle',
          label: {ar: 'تهيئة وإعداد مسبق', en: 'Preparation & Setup'},
        };
      case 'core':
        return {
          shortTag: 'CORE',
          darkBadge: 'bg-sky-500/20 text-sky-300 border border-sky-400/30',
          codeText: 'text-sky-200',
          lightLabel: 'text-blue-700',
          icon: 'bolt',
          label: {ar: 'التنفيذ الأساسي', en: 'Core Execution'},
        };
      case 'flag':
        return {
          shortTag: 'TUNE',
          darkBadge: 'bg-violet-500/20 text-violet-300 border border-violet-400/30',
          codeText: 'text-violet-200',
          lightLabel: 'text-violet-700',
          icon: 'tune',
          label: {ar: 'معاملات الضبط والتحسين', en: 'Flags & Optimization'},
        };
      case 'pipe':
        return {
          shortTag: 'PIPE',
          darkBadge: 'bg-teal-500/20 text-teal-300 border border-teal-400/30',
          codeText: 'text-teal-200',
          lightLabel: 'text-teal-700',
          icon: 'filter_alt',
          label: {ar: 'تصفية وتنسيق المخرجات', en: 'Filter & Pipeline'},
        };
      case 'danger':
        return {
          shortTag: 'GUARD',
          darkBadge: 'bg-rose-500/20 text-rose-300 border border-rose-400/30',
          codeText: 'text-rose-200',
          lightLabel: 'text-rose-700',
          icon: 'warning',
          label: {ar: 'تدخل حرج / كشف مخاطر', en: 'Critical Guard / Recovery'},
        };
      case 'verify':
        return {
          shortTag: 'CHECK',
          darkBadge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30',
          codeText: 'text-emerald-200',
          lightLabel: 'text-emerald-700',
          icon: 'verified',
          label: {ar: 'تحقق وإثبات النتيجة', en: 'Verification & Proof'},
        };
    }
  }
}

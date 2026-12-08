import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {LabObjective, TerminalCommandRule} from '../models/devops.model';
import {AcademyStore} from '../services/academy-store';
import {TerminalEngine} from '../services/terminal-engine';

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'out' | 'err';
  text: string;
}

@Component({
  selector: 'app-terminal-sandbox',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <!-- Mission Objectives -->
      @if (objectives().length > 0) {
        <div class="border border-slate-200 rounded-lg bg-slate-50 p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-4">
            <h4 class="text-sm font-semibold text-slate-900">
              {{ missionTitle() }}
            </h4>
            <span class="font-mono text-xs text-slate-600 tabular-nums">
              {{ completedCount() }} / {{ objectives().length }}
              {{ store.language() === 'ar' ? 'مكتمل' : 'Done' }}
            </span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">
            {{ scenarioContext() }}
          </p>
          <div class="space-y-2 pt-1">
            @for (obj of objectives(); track obj.id) {
              @let done = isDone(obj.id);
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-1.5 border-t border-slate-200/80 first:border-t-0">
                <div class="flex items-center gap-2 text-xs">
                  <mat-icon
                    class="!text-[16px] !w-4 !h-4 shrink-0"
                    [class.text-emerald-600]="done"
                    [class.text-slate-400]="!done"
                  >
                    {{ done ? 'check_circle' : 'radio_button_unchecked' }}
                  </mat-icon>
                  <span [class.text-slate-900]="!done" [class.text-emerald-800]="done" [class.font-medium]="done">
                    {{ store.t(obj.instruction) }}
                  </span>
                </div>
                <button
                  type="button"
                  (click)="fillCommand(obj.hintCommand)"
                  dir="ltr"
                  class="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-200 bg-white hover:border-sky-400 hover:text-sky-700 font-mono text-[11px] text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <mat-icon class="!text-[13px] !w-3.5 !h-3.5">play_arrow</mat-icon>
                  <span class="truncate max-w-[260px]">{{ obj.hintCommand }}</span>
                </button>
              </div>
            }
          </div>
        </div>
      }

      <!-- Terminal Window (Always LTR for authentic shell formatting) -->
      <div dir="ltr" class="rounded-xl bg-[#0F172A] border border-slate-800 overflow-hidden text-slate-100">
        <div class="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4">
          <div class="flex items-center gap-2 text-xs font-mono text-slate-300">
            <mat-icon class="!text-[15px] !w-4 !h-4 text-sky-400">terminal</mat-icon>
            <span>{{ promptUser() }}</span>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="runCommandText('ls')"
              class="px-2 py-0.5 text-[11px] font-mono text-slate-300 hover:text-white bg-slate-800 rounded cursor-pointer"
            >
              ls
            </button>
            <button
              type="button"
              (click)="runCommandText('help')"
              class="px-2 py-0.5 text-[11px] font-mono text-slate-300 hover:text-white bg-slate-800 rounded cursor-pointer"
            >
              help
            </button>
            <button
              type="button"
              (click)="clearOutput()"
              class="px-2 py-0.5 text-[11px] font-mono text-slate-300 hover:text-white bg-slate-800 rounded cursor-pointer"
            >
              clear
            </button>
          </div>
        </div>

        <div class="p-4 font-mono text-xs space-y-2 max-h-[260px] overflow-y-auto">
          @if (lines().length === 0) {
            <div class="text-slate-400">
              Type a command below or click a suggested command above. Type <span class="text-sky-400">help</span> or <span class="text-sky-400">ls</span> to inspect sandbox files.
            </div>
          }
          @for (line of lines(); track line.id) {
            @if (line.kind === 'cmd') {
              <div class="text-sky-300 font-medium whitespace-pre-wrap">{{ promptUser() }} {{ line.text }}</div>
            } @else if (line.kind === 'err') {
              <pre class="text-red-400 whitespace-pre-wrap leading-relaxed font-mono">{{ line.text }}</pre>
            } @else {
              <pre class="text-slate-200 whitespace-pre-wrap leading-relaxed font-mono">{{ line.text }}</pre>
            }
          }
        </div>

        <!-- Prompt Input Bar -->
        <form
          (submit)="onSubmit($event)"
          class="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2"
        >
          <span class="font-mono text-xs text-emerald-400 shrink-0">$</span>
          <input
            type="text"
            [value]="currentInput()"
            (input)="onInputChange($event)"
            (keydown)="onKeyDown($event)"
            placeholder="Enter DevOps command (e.g. help, ls)..."
            aria-label="Terminal command input"
            autocomplete="off"
            spellcheck="false"
            class="w-full bg-transparent text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <mat-icon class="!text-[14px] !w-3.5 !h-3.5">keyboard_return</mat-icon>
            Run
          </button>
        </form>
      </div>
    </div>
  `,
})
export class TerminalSandbox {
  readonly store = inject(AcademyStore);
  private readonly engine = inject(TerminalEngine);

  readonly contextKey = input.required<string>();
  readonly promptUser = input<string>('devops@prod:~$');
  readonly missionTitle = input<string>('');
  readonly scenarioContext = input<string>('');
  readonly objectives = input<LabObjective[]>([]);
  readonly completedObjectiveIds = input<string[]>([]);
  readonly commands = input.required<TerminalCommandRule[]>();
  readonly virtualFiles = input<Record<string, string>>({});

  readonly objectiveCompleted = output<string>();
  readonly commandExecuted = output<string>();

  readonly currentInput = signal<string>('');
  readonly lines = signal<TerminalLine[]>([]);
  private readonly history = signal<string[]>([]);
  private readonly historyIndex = signal<number>(-1);
  private nextLineId = 1;

  readonly completedCount = computed(() => {
    const done = new Set(this.completedObjectiveIds());
    return this.objectives().filter((o) => done.has(o.id)).length;
  });

  constructor() {
    effect(() => {
      // Reset terminal buffer when switching lessons or incidents
      this.contextKey();
      this.lines.set([]);
      this.currentInput.set('');
      this.historyIndex.set(-1);
    });
  }

  isDone(objId: string): boolean {
    return this.completedObjectiveIds().includes(objId);
  }

  fillCommand(cmd: string): void {
    this.currentInput.set(cmd);
    this.runCommandText(cmd);
    this.currentInput.set('');
  }

  onInputChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.currentInput.set(target.value);
  }

  onKeyDown(event: KeyboardEvent): void {
    const hist = this.history();
    if (hist.length === 0) return;

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const idx =
        this.historyIndex() === -1
          ? hist.length - 1
          : Math.max(0, this.historyIndex() - 1);
      this.historyIndex.set(idx);
      this.currentInput.set(hist[idx]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (this.historyIndex() === -1) return;
      const idx = this.historyIndex() + 1;
      if (idx >= hist.length) {
        this.historyIndex.set(-1);
        this.currentInput.set('');
      } else {
        this.historyIndex.set(idx);
        this.currentInput.set(hist[idx]);
      }
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    const cmd = this.currentInput().trim();
    if (!cmd) return;
    this.runCommandText(cmd);
    this.currentInput.set('');
    this.historyIndex.set(-1);
  }

  runCommandText(cmd: string): void {
    const hints = [
      ...this.objectives().map((o) => o.hintCommand),
      ...this.commands()
        .map((c) => c.match[0])
        .filter(Boolean),
    ];
    const uniqueHints = Array.from(new Set(hints));

    const result = this.engine.execute(
      cmd,
      this.commands(),
      this.virtualFiles(),
      uniqueHints,
    );

    if (result.clear) {
      this.lines.set([]);
      return;
    }

    this.history.update((h) => [...h, cmd]);

    const newLines: TerminalLine[] = [
      {id: this.nextLineId++, kind: 'cmd', text: cmd},
    ];
    if (result.output) {
      newLines.push({
        id: this.nextLineId++,
        kind: result.isError ? 'err' : 'out',
        text: result.output,
      });
    }

    this.lines.update((prev) => [...prev, ...newLines]);
    this.commandExecuted.emit(cmd);

    if (result.matchedObjectiveId) {
      this.objectiveCompleted.emit(result.matchedObjectiveId);
    }
  }

  clearOutput(): void {
    this.lines.set([]);
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {AcademyStore} from '../services/academy-store';
import {TopologyCanvas} from './topology-canvas';
import {TerminalSandbox} from './terminal-sandbox';
import {IncidentScenario} from '../models/devops.model';

@Component({
  selector: 'app-incident-simulator',
  imports: [MatIconModule, TopologyCanvas, TerminalSandbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <!-- Sub-toolbar Header with Language Toggle -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div class="space-y-1.5 max-w-2xl">
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <span class="font-semibold text-red-700">ON-CALL WAR ROOM</span>
            <span aria-hidden="true">·</span>
            <span class="font-mono tabular-nums">
              {{ store.resolvedIncidents().length }} / {{ store.incidents.length }}
              {{ store.language() === 'ar' ? 'أعطال تم حلها' : 'Incidents Resolved' }}
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            {{ store.language() === 'ar' ? 'محاكي أعطال الإنتاج الحقيقية (Incident Drills)' : 'Production Incident Response Simulator' }}
          </h1>
          <p class="text-sm text-slate-600 leading-relaxed">
            {{ store.language() === 'ar' ? 'تدرّب على ما يواجهه مهندس DevOps يومياً: افحص السجلات، نفّذ أوامر التشخيص، حدد السبب الجذري، وطبّق الإصلاح الصحيح.' : 'Inspect live outage logs, run diagnostic CLI commands, isolate the root cause, and restore production health.' }}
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

      <!-- Scenario Selector Tabs -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        @for (inc of store.incidents; track inc.id) {
          @let active = selectedIncident().id === inc.id;
          @let solved = isIncidentResolved(inc.id);
          <button
            type="button"
            (click)="selectIncident(inc.id)"
            class="text-start p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2"
            [class.bg-white]="active"
            [class.border-sky-600]="active"
            [class.ring-2]="active"
            [class.ring-sky-100]="active"
            [class.bg-slate-50]="!active"
            [class.border-slate-200]="!active"
            [class.hover:bg-white]="!active"
          >
            <div class="flex items-center justify-between gap-2 w-full">
              <span
                class="font-mono text-[11px] font-semibold"
                [class.text-red-700]="inc.severity === 'SEV-1' && !solved"
                [class.text-amber-700]="inc.severity === 'SEV-2' && !solved"
                [class.text-emerald-700]="solved"
              >
                {{ solved ? 'RESOLVED' : inc.severity }}
              </span>
              <span class="font-mono text-[11px] text-slate-500">{{ inc.durationHint }}</span>
            </div>
            <div class="text-xs font-semibold text-slate-900 leading-snug">
              {{ store.t(inc.title) }}
            </div>
            <div dir="ltr" class="font-mono text-[11px] text-slate-500 truncate">
              {{ inc.service }}
            </div>
          </button>
        }
      </div>

      @let inc = selectedIncident();
      @let isFixed = isCurrentFixed();

      <!-- Active Alert Banner -->
      <div
        class="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        [class.bg-red-50]="!isFixed"
        [class.border-red-200]="!isFixed"
        [class.bg-emerald-50]="isFixed"
        [class.border-emerald-200]="isFixed"
      >
        <div class="flex items-start gap-3">
          <mat-icon
            class="!text-[20px] !w-5 !h-5 shrink-0 mt-0.5"
            [class.text-red-600]="!isFixed"
            [class.text-emerald-600]="isFixed"
          >
            {{ isFixed ? 'verified' : 'warning' }}
          </mat-icon>
          <div class="space-y-1">
            <div class="text-xs font-semibold" [class.text-red-900]="!isFixed" [class.text-emerald-900]="isFixed">
              {{ isFixed ? (store.language() === 'ar' ? 'تم استعادة الخدمة بالكامل (Service Restored)' : 'Service Restored & Verified') : store.t(inc.title) }}
            </div>
            <p class="text-xs leading-relaxed" [class.text-red-800]="!isFixed" [class.text-emerald-800]="isFixed">
              {{ isFixed ? store.t(inc.postmortemTakeaway) : store.t(inc.symptomAlert) }}
            </p>
          </div>
        </div>
        @if (isFixed) {
          <button
            type="button"
            (click)="resetCurrentIncident()"
            class="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-medium text-emerald-800 hover:bg-emerald-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <mat-icon class="!text-[15px] !w-4 !h-4">replay</mat-icon>
            <span>{{ store.language() === 'ar' ? 'إعادة التمرين' : 'Reset Drill' }}</span>
          </button>
        }
      </div>

      <!-- Live Topology Canvas reflecting Broken vs Healthy State -->
      @let topoState = isFixed ? inc.healthyState : inc.brokenState;
      <app-topology-canvas
        [nodes]="inc.nodes"
        [edges]="inc.edges"
        [activeEdgeIds]="topoState.activeEdgeIds"
        [nodeStatuses]="topoState.nodeStatuses"
        [metrics]="topoState.metrics"
      />

      <!-- Two-Column Triage Deck: Left (Logs + CLI) / Right (Root Cause + Remediation) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-7 space-y-4">
          <!-- Initial Alert Logs -->
          <div class="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <mat-icon class="!text-[17px] !w-4 !h-4 text-slate-600">receipt_long</mat-icon>
                <span>{{ store.language() === 'ar' ? '1. سجلات التنبيه الأولية' : '1. Incoming Alert Logs' }}</span>
              </h2>
              <span class="font-mono text-[11px] text-slate-500">stderr / events</span>
            </div>
            <pre
              dir="ltr"
              class="rounded-lg bg-[#0F172A] text-amber-200 p-3.5 text-xs font-mono overflow-x-auto leading-relaxed"
            >{{ inc.initialLogs }}</pre>
          </div>

          <!-- Diagnostic Terminal -->
          <div class="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 class="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <mat-icon class="!text-[17px] !w-4 !h-4 text-sky-600">terminal</mat-icon>
              <span>{{ store.language() === 'ar' ? '2. طرفية التشخيص الميداني' : '2. Diagnostic CLI Triage' }}</span>
            </h2>
            <p class="text-xs text-slate-600">
              {{ store.language() === 'ar' ? 'اكتب أوامر الفحص أو اضغط help لعرض أوامر التشخيص المتاحة لهذه الحادثة.' : 'Run diagnostic commands or type "help" to inspect pods, sockets, or Terraform locks.' }}
            </p>
            <div class="flex flex-wrap gap-1.5" dir="ltr">
              @for (cmdRule of inc.diagnosticCommands; track cmdRule.match[0]) {
                <button
                  type="button"
                  (click)="quickRunDiagnostic(cmdRule.match[0])"
                  class="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:border-sky-400 hover:text-sky-700 font-mono text-[11px] text-slate-700 cursor-pointer"
                >
                  $ {{ cmdRule.match[0] }}
                </button>
              }
            </div>
            <app-terminal-sandbox
              [contextKey]="inc.id"
              [promptUser]="'oncall@prod:~$'"
              [commands]="inc.diagnosticCommands"
              [virtualFiles]="inc.virtualFiles"
            />
          </div>
        </div>

        <!-- Right Column: Step 1 Root Cause + Step 2 Remediation -->
        <div class="lg:col-span-5 space-y-4">
          <!-- Step 1: Root Cause Diagnosis -->
          <div class="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
            <h2 class="text-sm font-semibold text-slate-900">
              {{ store.language() === 'ar' ? '3. تحديد السبب الجذري (Root Cause)' : '3. Identify Root Cause' }}
            </h2>
            <div class="space-y-2">
              @for (opt of inc.rootCauseOptions; track opt.id) {
                @let selected = selectedRootCauseId() === opt.id;
                <button
                  type="button"
                  (click)="chooseRootCause(opt.id)"
                  class="w-full text-start p-3 rounded-lg border text-xs leading-relaxed transition-colors cursor-pointer"
                  [class.border-emerald-500]="selected && opt.isCorrect"
                  [class.bg-emerald-50]="selected && opt.isCorrect"
                  [class.text-emerald-900]="selected && opt.isCorrect"
                  [class.border-red-400]="selected && !opt.isCorrect"
                  [class.bg-red-50]="selected && !opt.isCorrect"
                  [class.text-red-900]="selected && !opt.isCorrect"
                  [class.border-slate-200]="!selected"
                  [class.hover:bg-slate-50]="!selected"
                >
                  {{ store.t(opt.text) }}
                </button>
              }
            </div>
            @if (chosenRootCauseFeedback(); as fb) {
              <p class="text-xs p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                {{ store.t(fb) }}
              </p>
            }
          </div>

          <!-- Step 2: Apply Remediation -->
          <div class="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
            <h2 class="text-sm font-semibold text-slate-900">
              {{ store.language() === 'ar' ? '4. تنفيذ الإصلاح الصحيح (Remediation)' : '4. Apply Production Remediation' }}
            </h2>
            <div class="space-y-2.5">
              @for (rem of inc.remediationOptions; track rem.id) {
                @let selected = selectedRemediationId() === rem.id;
                <button
                  type="button"
                  (click)="applyRemediation(inc, rem.id, rem.isCorrect)"
                  class="w-full text-start p-3.5 rounded-lg border space-y-1.5 transition-colors cursor-pointer"
                  [class.border-emerald-500]="selected && rem.isCorrect"
                  [class.bg-emerald-50]="selected && rem.isCorrect"
                  [class.border-red-400]="selected && !rem.isCorrect"
                  [class.bg-red-50]="selected && !rem.isCorrect"
                  [class.border-slate-200]="!selected"
                  [class.hover:bg-slate-50]="!selected"
                >
                  <div class="text-xs font-semibold text-slate-900">
                    {{ store.t(rem.label) }}
                  </div>
                  <div dir="ltr" class="font-mono text-[11px] text-slate-600 break-all">
                    {{ rem.commandOrPatch }}
                  </div>
                </button>
              }
            </div>
            @if (chosenRemediationFeedback(); as rfb) {
              <p class="text-xs p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                {{ store.t(rfb) }}
              </p>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class IncidentSimulator {
  readonly store = inject(AcademyStore);

  readonly selectedIncidentId = signal<string>(this.store.incidents[0].id);
  readonly selectedRootCauseId = signal<string | null>(null);
  readonly selectedRemediationId = signal<string | null>(null);
  readonly localFixedMap = signal<Record<string, boolean>>({});

  readonly selectedIncident = computed<IncidentScenario>(() => {
    const id = this.selectedIncidentId();
    return this.store.incidents.find((i) => i.id === id) ?? this.store.incidents[0];
  });

  readonly isCurrentFixed = computed(() => {
    const id = this.selectedIncident().id;
    return (
      Boolean(this.localFixedMap()[id]) ||
      this.store.resolvedIncidents().includes(id)
    );
  });

  readonly chosenRootCauseFeedback = computed(() => {
    const chosenId = this.selectedRootCauseId();
    if (!chosenId) return null;
    return (
      this.selectedIncident().rootCauseOptions.find((o) => o.id === chosenId)
        ?.feedback ?? null
    );
  });

  readonly chosenRemediationFeedback = computed(() => {
    const chosenId = this.selectedRemediationId();
    if (!chosenId) return null;
    return (
      this.selectedIncident().remediationOptions.find((o) => o.id === chosenId)
        ?.feedback ?? null
    );
  });

  isIncidentResolved(id: string): boolean {
    return this.store.resolvedIncidents().includes(id);
  }

  selectIncident(id: string): void {
    this.selectedIncidentId.set(id);
    this.selectedRootCauseId.set(null);
    this.selectedRemediationId.set(null);
  }

  chooseRootCause(optionId: string): void {
    this.selectedRootCauseId.set(optionId);
  }

  applyRemediation(
    inc: IncidentScenario,
    remediationId: string,
    isCorrect: boolean,
  ): void {
    this.selectedRemediationId.set(remediationId);
    if (isCorrect) {
      this.localFixedMap.update((m) => ({...m, [inc.id]: true}));
      this.store.markIncidentResolved(inc.id);
    }
  }

  resetCurrentIncident(): void {
    const id = this.selectedIncident().id;
    this.localFixedMap.update((m) => ({...m, [id]: false}));
    this.selectedRootCauseId.set(null);
    this.selectedRemediationId.set(null);
  }

  private readonly terminal = viewChild(TerminalSandbox);

  quickRunDiagnostic(cmd: string): void {
    this.terminal()?.runCommandText(cmd);
  }
}

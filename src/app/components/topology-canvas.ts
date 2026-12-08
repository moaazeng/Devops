import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {
  DiagramEdge,
  DiagramNode,
  NodeStatus,
  SimulationMetric,
} from '../models/devops.model';
import {AcademyStore} from '../services/academy-store';

interface EdgeGeometry {
  edge: DiagramEdge;
  path: string;
  midX: number;
  midY: number;
  isActive: boolean;
}

@Component({
  selector: 'app-topology-canvas',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
      <!-- Interactive Architectural Stage (always LTR for diagram coordinates) -->
      <div
        dir="ltr"
        class="relative w-full blueprint-grid overflow-x-auto border-b border-slate-200"
      >
        <div class="relative min-w-[680px] h-[340px] mx-auto max-w-[900px]">
          <svg
            viewBox="0 0 900 340"
            class="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="arrow-idle"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
              </marker>
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB" />
              </marker>
            </defs>

            @for (item of edgeGeometries(); track item.edge.id) {
              <!-- Base Connection Path -->
              <path
                [attr.id]="'edge-path-' + item.edge.id"
                [attr.d]="item.path"
                fill="none"
                [attr.stroke]="item.isActive ? '#2563EB' : '#CBD5E1'"
                [attr.stroke-width]="item.isActive ? 2.5 : 1.75"
                [attr.marker-end]="item.isActive ? 'url(#arrow-active)' : 'url(#arrow-idle)'"
                [class.edge-flow-active]="item.isActive"
              />

              <!-- Traveling Glowing Data Packet Orb along Active Edges -->
              @if (item.isActive) {
                <g>
                  <circle r="8" fill="rgba(37, 99, 235, 0.22)">
                    <animateMotion dur="1.65s" repeatCount="indefinite" [attr.path]="item.path" />
                  </circle>
                  <circle r="4" fill="#10B981" stroke="#FFFFFF" stroke-width="1.5">
                    <animateMotion dur="1.65s" repeatCount="indefinite" [attr.path]="item.path" />
                  </circle>
                </g>
              }

              @if (item.edge.label) {
                <g [attr.transform]="'translate(' + item.midX + ',' + item.midY + ')'">
                  <rect
                    x="-58"
                    y="-11"
                    width="116"
                    height="21"
                    rx="5"
                    [attr.fill]="item.isActive ? '#EFF6FF' : '#FFFFFF'"
                    [attr.stroke]="item.isActive ? '#93C5FD' : '#E2E8F0'"
                    stroke-width="1"
                  />
                  <text
                    x="0"
                    y="3"
                    text-anchor="middle"
                    font-family="IBM Plex Mono, monospace"
                    font-size="10"
                    font-weight="600"
                    [attr.fill]="item.isActive ? '#1D4ED8' : '#64748B'"
                  >
                    {{ item.edge.label }}
                  </text>
                </g>
              }
            }
          </svg>

          <!-- Positioned Node Cards -->
          @for (node of nodes(); track node.id) {
            @let status = getNodeStatus(node.id);
            @let isSelected = selectedNodeId() === node.id;
            <button
              type="button"
              (click)="toggleNodeInspect(node.id)"
              [style.left.%]="(node.x / 900) * 100"
              [style.top.%]="(node.y / 340) * 100"
              class="absolute -translate-x-1/2 -translate-y-1/2 w-[170px] text-left rounded-xl border px-3 py-2.5 bg-white transition-all duration-200 hover:-translate-y-[53%] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
              [class.border-blue-600]="status === 'active' || isSelected"
              [class.node-active-glow]="status === 'active'"
              [class.ring-2]="status === 'active' || isSelected"
              [class.ring-blue-100]="status === 'active' || isSelected"
              [class.border-emerald-500]="status === 'healthy' && !isSelected"
              [class.border-amber-500]="status === 'warning' && !isSelected"
              [class.border-red-500]="status === 'error' && !isSelected"
              [class.bg-red-50]="status === 'error'"
              [class.border-slate-200]="status === 'idle' && !isSelected"
              [class.shadow-sm]="status !== 'idle' || isSelected"
            >
              <div class="flex items-center justify-between gap-1.5 mb-1">
                <div class="flex items-center gap-1.5 min-w-0">
                  <mat-icon
                    class="!text-[17px] !w-4 !h-4 shrink-0"
                    [class.text-blue-600]="status === 'active'"
                    [class.text-emerald-600]="status === 'healthy'"
                    [class.text-amber-600]="status === 'warning'"
                    [class.text-red-600]="status === 'error'"
                    [class.text-indigo-500]="status === 'idle'"
                  >
                    {{ node.icon }}
                  </mat-icon>
                  <span
                    class="font-mono text-[10px] font-semibold tracking-tight uppercase whitespace-nowrap"
                    [class.text-blue-700]="status === 'active'"
                    [class.text-emerald-700]="status === 'healthy'"
                    [class.text-amber-700]="status === 'warning'"
                    [class.text-red-700]="status === 'error'"
                    [class.text-slate-400]="status === 'idle'"
                  >
                    {{ getStatusText(status) }}
                  </span>
                </div>
              </div>
              <div class="text-xs font-semibold text-slate-900 leading-snug truncate">
                {{ store.t(node.label) }}
              </div>
              @if (node.sublabel) {
                <div class="font-mono text-[10px] text-slate-500 truncate mt-0.5">
                  {{ node.sublabel }}
                </div>
              }
            </button>
          }
        </div>
      </div>

      <!-- Node Inspector Drawer -->
      @if (inspectedNode(); as node) {
        <div class="px-4 py-3 bg-indigo-50/60 border-b border-indigo-100 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div class="space-y-1">
            <div class="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <mat-icon class="!text-[16px] !w-4 !h-4 text-indigo-600">{{ node.icon }}</mat-icon>
              <span>{{ store.t(node.label) }}</span>
              @if (node.sublabel) {
                <span class="text-slate-400">·</span>
                <span class="font-mono text-indigo-700">{{ node.sublabel }}</span>
              }
            </div>
            <p class="text-xs text-slate-700 leading-relaxed">
              <span class="font-semibold text-slate-900">
                {{ store.language() === 'ar' ? 'الدور في الإنتاج:' : 'Production Role:' }}
              </span>
              {{ store.t(node.role) }}
            </p>
            <p class="text-xs text-amber-800 leading-relaxed">
              <span class="font-semibold">
                {{ store.language() === 'ar' ? 'عطل شائع:' : 'Common Failure:' }}
              </span>
              {{ store.t(node.commonFailure) }}
            </p>
          </div>
          <button
            type="button"
            (click)="selectedNodeId.set(null)"
            class="self-start inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            <mat-icon class="!text-[14px] !w-3.5 !h-3.5">close</mat-icon>
            {{ store.language() === 'ar' ? 'إغلاق' : 'Close' }}
          </button>
        </div>
      }

      <!-- Live Telemetry / Metrics Strip -->
      <div class="px-4 py-2.5 bg-gradient-to-r from-slate-50 via-blue-50/40 to-emerald-50/40 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-5">
          @for (metric of metrics(); track metric.label.en) {
            <div class="flex items-center gap-2 text-xs">
              <span class="text-slate-600">{{ store.t(metric.label) }}:</span>
              <span
                class="font-mono font-semibold tabular-nums"
                [class.text-emerald-700]="metric.tone === 'nominal'"
                [class.text-amber-700]="metric.tone === 'warning'"
                [class.text-red-700]="metric.tone === 'critical'"
                [class.text-slate-900]="metric.tone === 'neutral'"
              >
                {{ metric.value }}
              </span>
            </div>
          }
        </div>
        <span class="text-[11px] text-indigo-700 font-medium">
          {{ store.language() === 'ar' ? 'اضغط على أي عنصر في المخطط لفحص دوره وأعطاله' : 'Click any node to inspect its role & failure mode' }}
        </span>
      </div>
    </div>
  `,
})
export class TopologyCanvas {
  readonly store = inject(AcademyStore);

  readonly nodes = input.required<DiagramNode[]>();
  readonly edges = input.required<DiagramEdge[]>();
  readonly activeEdgeIds = input<string[]>([]);
  readonly nodeStatuses = input<Record<string, NodeStatus>>({});
  readonly metrics = input<SimulationMetric[]>([]);

  readonly selectedNodeId = signal<string | null>(null);

  readonly inspectedNode = computed(() => {
    const id = this.selectedNodeId();
    if (!id) return null;
    return this.nodes().find((n) => n.id === id) ?? null;
  });

  readonly edgeGeometries = computed<EdgeGeometry[]>(() => {
    const nodeMap = new Map(this.nodes().map((n) => [n.id, n]));
    const activeSet = new Set(this.activeEdgeIds());
    const result: EdgeGeometry[] = [];

    for (const edge of this.edges()) {
      const from = nodeMap.get(edge.from);
      const to = nodeMap.get(edge.to);
      if (!from || !to) continue;

      const x1 = from.x;
      const y1 = from.y;
      const x2 = to.x;
      const y2 = to.y;
      const dx = (x2 - x1) * 0.45;
      const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

      result.push({
        edge,
        path,
        midX: (x1 + x2) / 2,
        midY: (y1 + y2) / 2 - 2,
        isActive: activeSet.has(edge.id),
      });
    }
    return result;
  });

  getNodeStatus(nodeId: string): NodeStatus {
    return this.nodeStatuses()[nodeId] ?? 'idle';
  }

  getStatusText(status: NodeStatus): string {
    switch (status) {
      case 'active':
        return 'ACTIVE';
      case 'healthy':
        return 'HEALTHY';
      case 'warning':
        return 'DEGRADED';
      case 'error':
        return 'FAILED';
      default:
        return 'STANDBY';
    }
  }

  toggleNodeInspect(nodeId: string): void {
    this.selectedNodeId.update((prev) => (prev === nodeId ? null : nodeId));
  }
}

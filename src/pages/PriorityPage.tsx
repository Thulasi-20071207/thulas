import { useMemo, useState } from 'react';
import { Gauge, Plus, Trash2, Users, Waves, Route } from 'lucide-react';
import { Panel, SeverityBadge, EmptyState } from '@/components/ui';
import { PageHeader } from '@/pages/LocationPage';
import { REGIONS, SEVERITY_META, SEVERITY_ORDER } from '@/lib/domain';
import type { PriorityItem, Severity } from '@/lib/types';
import type { PageId } from '@/lib/types';

export function PriorityPage({
  priorities,
  onSetPriorities,
  onNavigate,
}: {
  priorities: PriorityItem[];
  onSetPriorities: (items: PriorityItem[]) => void;
  onNavigate: (page: PageId) => void;
}) {
  const [regionId, setRegionId] = useState<string>(REGIONS[0].id);
  const [trapped, setTrapped] = useState(10);
  const [waterDepth, setWaterDepth] = useState(1.2);
  const [access, setAccess] = useState<PriorityItem['accessStatus']>('partial');
  const [notes, setNotes] = useState('');

  // Deterministic, transparent scoring model — fully explainable, no AI.
  const score = useMemo(() => {
    const trappedPts = Math.min(40, trapped * 2);
    const waterPts = Math.min(30, waterDepth * 10);
    const accessPts = access === 'blocked' ? 20 : access === 'partial' ? 12 : 4;
    const peoplePts = Math.min(10, Math.round(trapped / 5));
    return Math.round(trappedPts + waterPts + accessPts + peoplePts);
  }, [trapped, waterDepth, access]);

  const severity: Severity = score >= 80 ? 'critical' : score >= 55 ? 'high' : score >= 30 ? 'moderate' : 'low';

  const sorted = useMemo(
    () => [...priorities].sort((a, b) => b.score - a.score || SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity]),
    [priorities]
  );

  const add = () => {
    onSetPriorities([
      ...priorities,
      { id: crypto.randomUUID(), regionId, score, severity, trappedPeople: trapped, waterDepthM: waterDepth, accessStatus: access, notes },
    ]);
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Gauge size={18} />}
        title="Emergency Priority Analysis"
        desc="Rescue-priority scoring built on a transparent model: trapped people, water depth and road access. Every point is explainable to incident commanders."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Score a zone" className="xl:col-span-1">
          <div className="space-y-4">
            <div>
              <label className="field-label" htmlFor="zone">Zone</label>
              <select id="zone" className="field-input" value={regionId} onChange={(e) => setRegionId(e.target.value)}>
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="trapped">
                <span className="inline-flex items-center gap-1.5"><Users size={11} /> People trapped / stranded</span>
              </label>
              <input id="trapped" type="number" min={0} max={999} className="field-input font-mono" value={trapped} onChange={(e) => setTrapped(Math.max(0, Number(e.target.value)))} />
            </div>
            <div>
              <label className="field-label" htmlFor="depth">
                <span className="inline-flex items-center gap-1.5"><Waves size={11} /> Flood water depth (m)</span>
              </label>
              <input id="depth" type="number" min={0} max={6} step={0.1} className="field-input font-mono" value={waterDepth} onChange={(e) => setWaterDepth(Math.max(0, Number(e.target.value)))} />
            </div>
            <div>
              <label className="field-label" htmlFor="access">
                <span className="inline-flex items-center gap-1.5"><Route size={11} /> Road access</span>
              </label>
              <select id="access" className="field-input" value={access} onChange={(e) => setAccess(e.target.value as PriorityItem['accessStatus'])}>
                <option value="open">Open</option>
                <option value="partial">Partially blocked</option>
                <option value="blocked">Fully blocked</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="notes">Field notes (optional)</label>
              <textarea id="notes" rows={2} className="field-input resize-none" placeholder="e.g. elderly care home on ground floor" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className={`rounded-xl border px-4 py-3.5 ${SEVERITY_META[severity].border} bg-navy-950/60`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Computed score</span>
                <SeverityBadge severity={severity} />
              </div>
              <p className={`mt-1 font-mono text-3xl font-bold ${SEVERITY_META[severity].text}`}>{score}</p>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                trapped ≤40 pts + depth ≤30 pts + access ≤20 pts + crowd ≤10 pts
              </p>
            </div>
            <button className="btn-primary w-full" onClick={add}>
              <Plus size={15} /> Add to priority list
            </button>
          </div>
        </Panel>

        <Panel title="Rescue priority queue" className="xl:col-span-2" bodyClassName="">
          {sorted.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Gauge size={20} />}
                title="Priority queue is empty"
                hint="Score zones on the left — highest-scoring zones surface first for rescue dispatch."
              />
            </div>
          ) : (
            <ol className="divide-y divide-navy-800/70">
              {sorted.map((p, idx) => {
                const region = REGIONS.find((r) => r.id === p.regionId);
                const meta = SEVERITY_META[p.severity];
                return (
                  <li key={p.id} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-navy-800/40">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-bold ${meta.badge}`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-100">{region?.name ?? p.regionId}</p>
                        <SeverityBadge severity={p.severity} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {p.trappedPeople} trapped · {p.waterDepthM} m water · access {p.accessStatus}
                        {p.notes ? ` · ${p.notes}` : ''}
                      </p>
                    </div>
                    <div className="w-28 shrink-0">
                      <div className="h-1.5 overflow-hidden rounded-full bg-navy-800">
                        <div className={`h-full rounded-full ${meta.bar}`} style={{ width: `${p.score}%` }} />
                      </div>
                      <p className={`mt-1 text-right font-mono text-xs font-bold ${meta.text}`}>{p.score}/100</p>
                    </div>
                    <button
                      onClick={() => onSetPriorities(priorities.filter((x) => x.id !== p.id))}
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-red-500/15 hover:text-red-300"
                      aria-label="Remove priority entry"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          {sorted.length > 0 && (
            <div className="border-t border-navy-700/60 p-5">
              <button className="btn-primary w-full sm:w-auto" onClick={() => onNavigate('map')}>
                View zones on live map
              </button>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

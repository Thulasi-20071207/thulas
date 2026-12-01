import { useMemo, useState } from 'react';
import { ClipboardList, Plus, Trash2 } from 'lucide-react';
import { Panel, SeverityBadge, DamageBar, EmptyState } from '@/components/ui';
import { PageHeader } from '@/pages/LocationPage';
import { REGIONS, severityFromDamage } from '@/lib/domain';
import type { DamageRecord } from '@/lib/types';
import type { PageId } from '@/lib/types';

const STRUCTURES = ['Residential block', 'School', 'Hospital', 'Warehouse', 'Temple', 'Commercial complex', 'Slum tenement'];

export function AssessmentPage({
  regionId,
  damages,
  onSetDamages,
  onNavigate,
}: {
  regionId: string | null;
  damages: DamageRecord[];
  onSetDamages: (records: DamageRecord[]) => void;
  onNavigate: (page: PageId) => void;
}) {
  const region = REGIONS.find((r) => r.id === regionId) ?? null;
  const [damage, setDamage] = useState(30);
  const [structure, setStructure] = useState(STRUCTURES[0]);
  const [occupants, setOccupants] = useState(4);

  const summary = useMemo(() => {
    if (damages.length === 0) return null;
    const avg = damages.reduce((s, d) => s + d.damagePercent, 0) / damages.length;
    return {
      avg,
      critical: damages.filter((d) => d.severity === 'critical').length,
      people: damages.reduce((s, d) => s + d.occupants, 0),
    };
  }, [damages]);

  const addRecord = () => {
    if (!region) return;
    const jitterLat = region.lat + (Math.random() - 0.5) * 0.012;
    const jitterLng = region.lng + (Math.random() - 0.5) * 0.014;
    onSetDamages([
      ...damages,
      {
        id: crypto.randomUUID(),
        buildingId: `BLD-${String(damages.length + 1).padStart(3, '0')}`,
        regionId: region.id,
        structureType: structure,
        damagePercent: damage,
        severity: severityFromDamage(damage),
        lat: jitterLat,
        lng: jitterLng,
        occupants,
      },
    ]);
  };

  if (!region) {
    return (
      <div className="space-y-6">
        <PageHeader
          icon={<ClipboardList size={18} />}
          title="Flood Damage Assessment"
          desc="Structural damage log for the selected zone."
        />
        <EmptyState
          icon={<ClipboardList size={20} />}
          title="No disaster location selected"
          hint="Go to step 1 — Disaster Location — and pick a flood zone to begin logging damage records."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<ClipboardList size={18} />}
        title="Flood Damage Assessment"
        desc={`Manually log and review structural damage for ${region.name}. Because the AI layer is not connected, these records are entered by field teams — nothing here is machine-generated.`}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Add damage record" className="xl:col-span-1">
          <div className="space-y-4">
            <div>
              <label className="field-label" htmlFor="structure">Structure type</label>
              <select id="structure" className="field-input" value={structure} onChange={(e) => setStructure(e.target.value)}>
                {STRUCTURES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="damage">Damage severity — {damage}%</label>
              <input
                id="damage"
                type="range"
                min={0}
                max={100}
                value={damage}
                onChange={(e) => setDamage(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="mt-1 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <span>Low</span><span>Moderate</span><span>High</span><span>Critical</span>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="occupants">Estimated occupants</label>
              <input
                id="occupants"
                type="number"
                min={0}
                max={999}
                className="field-input font-mono"
                value={occupants}
                onChange={(e) => setOccupants(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div className="rounded-lg border border-navy-600/60 bg-navy-950/60 px-4 py-3 text-xs text-slate-400">
              Severity class: <SeverityBadge severity={severityFromDamage(damage)} className="ml-1" />
            </div>
            <button className="btn-primary w-full" onClick={addRecord}>
              <Plus size={15} /> Add record to {region.name}
            </button>
            <button
              className="btn-secondary w-full"
              disabled={damages.length === 0}
              onClick={() => onNavigate('priority')}
            >
              Continue to Priority Analysis
            </button>
          </div>
        </Panel>

        <Panel title={`Damage log — ${region.name}`} className="xl:col-span-2" bodyClassName="">
          {damages.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<ClipboardList size={20} />}
                title="No damage records yet"
                hint="Use the form to add field-reported damage entries. Each entry appears here and feeds the priority analysis."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-navy-700/70 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-5 pr-3 font-semibold">ID</th>
                    <th className="px-3 py-3 font-semibold">Structure</th>
                    <th className="px-3 py-3 font-semibold">Damage</th>
                    <th className="px-3 py-3 font-semibold">Severity</th>
                    <th className="px-3 py-3 text-right font-semibold">Occupants</th>
                    <th className="py-3 pl-3 pr-5" />
                  </tr>
                </thead>
                <tbody>
                  {damages.map((d) => (
                    <tr key={d.id} className="border-b border-navy-800/70 transition-colors hover:bg-navy-800/40">
                      <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-400">{d.buildingId}</td>
                      <td className="px-3 py-3 text-slate-200">{d.structureType}</td>
                      <td className="w-40 px-3 py-3"><DamageBar value={d.damagePercent} severity={d.severity} /></td>
                      <td className="px-3 py-3"><SeverityBadge severity={d.severity} /></td>
                      <td className="px-3 py-3 text-right font-mono text-slate-300">{d.occupants}</td>
                      <td className="py-3 pl-3 pr-5 text-right">
                        <button
                          onClick={() => onSetDamages(damages.filter((x) => x.id !== d.id))}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-red-500/15 hover:text-red-300"
                          aria-label={`Delete ${d.buildingId}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {summary && (
                <div className="grid grid-cols-3 gap-3 px-5 py-4">
                  <MiniStat label="Records" value={String(damages.length)} />
                  <MiniStat label="Avg damage" value={`${summary.avg.toFixed(0)}%`} tone="text-orange-300" />
                  <MiniStat label="Critical" value={String(summary.critical)} tone="text-red-300" />
                </div>
              )}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function MiniStat({ label, value, tone = 'text-slate-200' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-navy-700/60 bg-navy-950/60 px-3.5 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`mt-0.5 font-mono text-lg font-bold ${tone}`}>{value}</p>
    </div>
  );
}

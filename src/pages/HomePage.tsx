import {
  Activity,
  ArrowRight,
  Building2,
  CloudRain,
  Gauge,
  MapPinned,
  Radar,
  Users,
} from 'lucide-react';
import { Panel } from '@/components/ui';
import { AiNotConnected } from '@/components/AiNotConnected';
import { PROJECT, REGIONS, SEVERITY_META } from '@/lib/domain';
import type { AssessmentState } from '@/lib/store';
import { FloodMap } from '@/components/FloodMap';
import type { PageId } from '@/lib/types';

export function HomePage({
  state,
  onNavigate,
}: {
  state: AssessmentState;
  onNavigate: (page: PageId) => void;
}) {
  const region = REGIONS.find((r) => r.id === state.regionId) ?? null;
  const damages = state.damages;
  const stats = {
    buildings: damages.length,
    critical: damages.filter((d) => d.severity === 'critical').length,
    people: damages.reduce((sum, d) => sum + d.occupants, 0),
    topPriority: state.priorities[0]?.score ?? 0,
  };

  return (
    <div className="space-y-6">
      <div className="panel relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(60% 120% at 80% 0%, rgba(37,99,235,0.35) 0%, rgba(8,21,48,0) 60%)',
          }}
        />
        <div className="relative flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
              <CloudRain size={13} />
              {PROJECT.event} · {PROJECT.city}
            </div>
            <h1 className="text-2xl font-bold leading-snug text-white sm:text-3xl">
              {PROJECT.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Unified emergency-operations dashboard for flood response. Select an affected zone, upload
              satellite or drone imagery, review damage assessment, and dispatch rescue teams by priority.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3">
            <button className="btn-primary" onClick={() => onNavigate('location')}>
              Start Assessment <ArrowRight size={16} />
            </button>
            <button className="btn-secondary" onClick={() => onNavigate('map')}>
              View Live Map
            </button>
          </div>
        </div>
      </div>

      <AiNotConnected />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Building2 size={18} />} label="Buildings assessed" value={stats.buildings} tone="text-blue-300" />
        <StatCard icon={<Radar size={18} />} label="Critical structures" value={stats.critical} tone="text-red-300" />
        <StatCard icon={<Users size={18} />} label="People affected (est.)" value={stats.people} tone="text-amber-300" />
        <StatCard icon={<Gauge size={18} />} label="Top priority score" value={stats.topPriority} tone="text-emerald-300" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Panel title="Affected zones — Chennai flood watchlist" className="xl:col-span-3">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-700/70 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="pb-2.5 pr-3 font-semibold">Zone</th>
                  <th className="pb-2.5 pr-3 font-semibold">Sector</th>
                  <th className="pb-2.5 pr-3 text-right font-semibold">Population</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {REGIONS.map((r) => {
                  const active = state.regionId === r.id;
                  return (
                    <tr
                      key={r.id}
                      className={`border-b border-navy-800/70 transition-colors hover:bg-navy-800/50 ${
                        active ? 'bg-blue-500/10' : ''
                      }`}
                    >
                      <td className="py-3 pr-3 font-medium text-slate-200">{r.name}</td>
                      <td className="py-3 pr-3 text-slate-400">{r.zone}</td>
                      <td className="py-3 pr-3 text-right font-mono text-slate-300">
                        {r.population.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            active ? SEVERITY_META.critical.badge : 'border-navy-500/60 bg-navy-800/70 text-slate-400'
                          }`}
                        >
                          <Activity size={11} />
                          {active ? 'Selected' : 'Standby'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Zone map preview" className="xl:col-span-2" bodyClassName="">
          <FloodMap
            className="h-[320px] rounded-none border-0"
            center={{ lat: 13.02, lng: 80.23 }}
            zoom={11}
            markers={
              region
                ? [
                    {
                      id: region.id,
                      lat: region.lat,
                      lng: region.lng,
                      label: region.name,
                      severity: 'critical' as const,
                      detail: region.zone,
                      radiusKm: region.radiusKm,
                    },
                  ]
                : REGIONS.map((r) => ({
                    id: r.id,
                    lat: r.lat,
                    lng: r.lng,
                    label: r.name,
                    severity: 'moderate' as const,
                    detail: r.zone,
                  }))
            }
          />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <QuickLink
          icon={<MapPinned size={18} />}
          title="Select disaster location"
          desc="Pin the flood zone your teams are responding to."
          onClick={() => onNavigate('location')}
        />
        <QuickLink
          icon={<CloudRain size={18} />}
          title="Upload imagery"
          desc="Bring satellite or drone photos into the operations room."
          onClick={() => onNavigate('upload')}
        />
        <QuickLink
          icon={<Radar size={18} />}
          title="Export reports"
          desc="Download the full CSV / JSON incident package."
          onClick={() => onNavigate('reports')}
        />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: string }) {
  return (
    <div className="panel flex items-center gap-4 p-5">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-800 ${tone}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <p className={`stat-value ${tone}`}>{value.toLocaleString('en-IN')}</p>
      </div>
    </div>
  );
}

function QuickLink({ icon, title, desc, onClick }: { icon: React.ReactNode; title: string; desc: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="panel group flex items-start gap-4 p-5 text-left transition-all hover:border-blue-500/50 hover:bg-navy-800/70"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300">
        {icon}
      </div>
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          {title}
          <ArrowRight size={14} className="text-slate-500 transition-transform group-hover:translate-x-0.5" />
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
      </div>
    </button>
  );
}

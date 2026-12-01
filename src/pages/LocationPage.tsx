import { CheckCircle2, MapPin, Radio, Waves } from 'lucide-react';
import { Panel } from '@/components/ui';
import { FloodMap } from '@/components/FloodMap';
import { REGIONS } from '@/lib/domain';
import type { PageId } from '@/lib/types';

export function LocationPage({
  regionId,
  onSelect,
  onNavigate,
}: {
  regionId: string | null;
  onSelect: (id: string) => void;
  onNavigate: (page: PageId) => void;
}) {
  const region = REGIONS.find((r) => r.id === regionId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<MapPin size={18} />}
        title="Disaster Location Selection"
        desc="Choose the flood-affected zone in Chennai that response teams are operating in. Every subsequent step is scoped to this zone."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="space-y-3 xl:col-span-2">
          {REGIONS.map((r) => {
            const active = regionId === r.id;
            return (
              <button
                key={r.id}
                onClick={() => onSelect(r.id)}
                className={`panel flex w-full items-start gap-4 p-5 text-left transition-all ${
                  active
                    ? 'border-blue-400/70 bg-blue-500/10 ring-1 ring-blue-400/40'
                    : 'hover:border-navy-400 hover:bg-navy-800/60'
                }`}
              >
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    active ? 'bg-blue-500/20 text-blue-300' : 'bg-navy-800 text-slate-400'
                  }`}
                >
                  {active ? <CheckCircle2 size={18} /> : <Waves size={18} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-100">{r.name}</p>
                    <span className="rounded-full border border-navy-500/60 bg-navy-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                      {r.lat.toFixed(3)}°N, {r.lng.toFixed(3)}°E
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{r.zone}</p>
                  <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                    <span className="text-slate-500">
                      Population:{' '}
                      <span className="font-mono text-slate-300">{r.population.toLocaleString('en-IN')}</span>
                    </span>
                    <span className="text-slate-500">
                      Radius: <span className="font-mono text-slate-300">{r.radiusKm} km</span>
                    </span>
                    <span className="col-span-2 text-slate-500">
                      Waterway: <span className="text-slate-400">{r.riverBaseline}</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="space-y-4 xl:col-span-3">
          <Panel title="Selected zone" bodyClassName="p-5">
            {region ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold text-white">{region.name}</p>
                    <p className="text-xs text-slate-500">{region.zone}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                    <Radio size={12} className="animate-pulse-soft" />
                    Active response zone
                  </span>
                </div>
                <FloodMap
                  className="h-[360px]"
                  center={{ lat: region.lat, lng: region.lng }}
                  zoom={13}
                  markers={[
                    {
                      id: region.id,
                      lat: region.lat,
                      lng: region.lng,
                      label: `${region.name} — flood impact area`,
                      severity: 'critical',
                      detail: region.riverBaseline,
                      radiusKm: region.radiusKm,
                    },
                  ]}
                />
                <button className="btn-primary w-full sm:w-auto" onClick={() => onNavigate('upload')}>
                  Continue to Image Upload
                </button>
              </div>
            ) : (
              <div className="flex h-[360px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-navy-600/70 text-center">
                <MapPin size={28} className="text-slate-600" />
                <p className="text-sm font-semibold text-slate-400">No zone selected</p>
                <p className="max-w-xs text-xs text-slate-500">
                  Pick one of the monitored Chennai flood zones on the left to activate it for assessment.
                </p>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <header className="flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
        {icon}
      </div>
      <div>
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-400">{desc}</p>
      </div>
    </header>
  );
}

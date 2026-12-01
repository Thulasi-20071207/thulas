import { useMemo } from 'react';
import { MapPinned } from 'lucide-react';
import { Panel } from '@/components/ui';
import { PageHeader } from '@/pages/LocationPage';
import { FloodMap } from '@/components/FloodMap';
import { REGIONS, SEVERITY_META } from '@/lib/domain';
import type { AssessmentState } from '@/lib/store';
import type { MapMarker } from '@/components/FloodMap';
import type { Severity } from '@/lib/types';

export function MapPage({ state }: { state: AssessmentState }) {
  const markers = useMemo<MapMarker[]>(() => {
    const regionMarkers: MapMarker[] = REGIONS.map((r) => {
      const zonePriorities = state.priorities.filter((p) => p.regionId === r.id);
      const top = zonePriorities[0];
      const severity: Severity = top ? top.severity : 'low';
      return {
        id: r.id,
        lat: r.lat,
        lng: r.lng,
        label: r.name,
        severity,
        detail: top
          ? `Priority ${top.score}/100 · ${top.trappedPeople} trapped · ${top.waterDepthM} m water`
          : 'No priority entries logged',
        radiusKm: r.radiusKm,
      };
    });
    const damageMarkers: MapMarker[] = state.damages.map((d) => ({
      id: d.id,
      lat: d.lat,
      lng: d.lng,
      label: `${d.buildingId} — ${d.structureType}`,
      severity: d.severity,
      detail: `${d.damagePercent}% damage · ${d.occupants} occupants`,
    }));
    return [...regionMarkers, ...damageMarkers];
  }, [state.priorities, state.damages]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<MapPinned size={18} />}
        title="Interactive Live Map"
        desc="All monitored Chennai flood zones and logged damage records on one operational map. Colors reflect the highest recorded severity per location. Click any marker for details."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {(Object.keys(SEVERITY_META) as Severity[]).map((s) => (
          <div key={s} className="panel flex items-center gap-3 px-4 py-3">
            <span className={`h-2.5 w-2.5 rounded-full ${SEVERITY_META[s].bar}`} />
            <span className="text-xs font-semibold text-slate-300">{SEVERITY_META[s].label}</span>
            <span className="ml-auto font-mono text-xs text-slate-500">
              {markers.filter((m) => m.severity === s).length}
            </span>
          </div>
        ))}
      </div>

      <Panel title="Chennai flood operations map" bodyClassName="">
        <FloodMap
          className="h-[560px] rounded-none border-0"
          center={{ lat: 13.02, lng: 80.23 }}
          zoom={11}
          markers={markers}
        />
      </Panel>
    </div>
  );
}

import { Lightbulb } from 'lucide-react';
import { Panel } from '@/components/ui';
import { PageHeader } from '@/pages/LocationPage';
import { AiNotConnected } from '@/components/AiNotConnected';
import { REGIONS, SEVERITY_META } from '@/lib/domain';
import type { AssessmentState } from '@/lib/store';

interface Play {
  title: string;
  body: string;
  tone: string;
}

/**
 * Recommendations are deterministic, rule-based guidance derived ONLY from
 * the operations team's manual entries — clearly labelled as such, since
 * the AI layer is not connected.
 */
function derivePlays(state: AssessmentState): Play[] {
  const plays: Play[] = [];
  const top = state.priorities[0];
  if (top) {
    const region = REGIONS.find((r) => r.id === top.regionId);
    plays.push({
      title: `Dispatch rescue to ${region?.name ?? top.regionId} first`,
      body: `Priority score ${top.score}/100 (${SEVERITY_META[top.severity].label.toLowerCase()}) with ${top.trappedPeople} people reported trapped and ${top.waterDepthM} m of standing water. Route boats and high-clearance vehicles via the least-blocked corridor recorded (${top.accessStatus} access).`,
      tone: 'border-red-500/40 bg-red-500/[0.06]',
    });
  }
  if (state.damages.some((d) => d.severity === 'critical')) {
    plays.push({
      title: 'Structural triage before re-entry',
      body: 'Field teams logged structures with critical damage. Cordon off those buildings, and have engineer units assess collapse risk before residents are allowed back to collect belongings.',
      tone: 'border-orange-500/40 bg-orange-500/[0.06]',
    });
  }
  const people = state.damages.reduce((s, d) => s + d.occupants, 0) + state.priorities.reduce((s, p) => s + p.trappedPeople, 0);
  if (people > 0) {
    plays.push({
      title: 'Set up relief capacity for the logged population',
      body: `Manual entries account for roughly ${people.toLocaleString('en-IN')} people needing shelter or evacuation support. Stage dry rations, drinking water and medical kits at the nearest functioning shelter outside the inundation perimeter.`,
      tone: 'border-amber-400/40 bg-amber-400/[0.06]',
    });
  }
  if (state.images.length > 0) {
    plays.push({
      title: 'Hold imagery for expert review',
      body: `${state.images.length} image(s) are in the session but were never analyzed by AI. Share them with the remote sensing cell for manual interpretation, and retain them as a timestamped record for the post-event report.`,
      tone: 'border-blue-500/40 bg-blue-500/[0.06]',
    });
  }
  plays.push({
    title: 'Keep manual log current',
    body: 'Until an AI pipeline is attached, the reliability of this dashboard depends entirely on field entries. Update damage records and priority scores after each sortie, and re-export the report for the incident commander.',
    tone: 'border-navy-500/50 bg-navy-950/40',
  });
  return plays;
}

export function RecommendationsPage({ state }: { state: AssessmentState }) {
  const plays = derivePlays(state);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Lightbulb size={18} />}
        title="AI Emergency Recommendations"
        desc="Guidance for the response effort. With AI processing disconnected, the plays below are generated from fixed safety rules applied to your manually entered data — no machine-learned predictions are involved."
      />

      <AiNotConnected />

      <Panel title="Recommended actions — rule-based, from your manual entries">
        <ol className="space-y-3">
          {plays.map((p, i) => (
            <li key={i} className={`rounded-xl border px-5 py-4 ${p.tone}`}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-800 font-mono text-[11px] font-bold text-slate-300">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-100">{p.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { FileJson, FileSpreadsheet, Save, History, Loader2, Download } from 'lucide-react';
import { Panel, SeverityBadge } from '@/components/ui';
import { PageHeader } from '@/pages/LocationPage';
import { AiNotConnected } from '@/components/AiNotConnected';
import { buildPayload, downloadFile, toCsv } from '@/lib/report';
import { saveAssessment, loadAssessments } from '@/lib/assessmentStore';
import { formatDateTime, REGIONS } from '@/lib/domain';
import type { AssessmentState } from '@/lib/store';
import type { AssessmentRecord } from '@/lib/types';

export function ReportsPage({ state }: { state: AssessmentState }) {
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<AssessmentRecord[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const { data, error } = await loadAssessments();
    setHistory(data);
    setHistoryError(error);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const payload = buildPayload(state.regionId, state.images, state.damages, state.priorities, false);
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

  const hasData = state.images.length > 0 || state.damages.length > 0 || state.priorities.length > 0;

  const save = async () => {
    if (!state.regionId) return;
    setSaving(true);
    setSaveMsg(null);
    const region = REGIONS.find((r) => r.id === state.regionId);
    const error = await saveAssessment({
      regionId: region?.name ?? state.regionId,
      imageCount: state.images.length,
      buildingsAssessed: state.damages.length,
      criticalCount: state.damages.filter((d) => d.severity === 'critical').length,
      avgDamagePercent:
        state.damages.length > 0
          ? state.damages.reduce((s, d) => s + d.damagePercent, 0) / state.damages.length
          : 0,
      topPriorityScore: state.priorities[0]?.score ?? 0,
      imageNames: state.images.map((i) => i.name),
      status: 'pending-review',
    });
    setSaveMsg(error ?? 'Assessment saved to the operations database.');
    if (!error) refresh();
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Download size={18} />}
        title="Reports & Export"
        desc="Download the complete incident package, or archive the current session to the operations database. Every export clearly states that AI processing is not connected."
      />

      <AiNotConnected />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Download incident package">
          <div className="space-y-4">
            <div className="rounded-lg border border-navy-600/60 bg-navy-950/60 px-4 py-3 text-xs text-slate-400">
              <p>
                Zone: <span className="font-semibold text-slate-200">{state.regionId ? REGIONS.find((r) => r.id === state.regionId)?.name : 'none selected'}</span>
              </p>
              <p className="mt-1">
                Included: <span className="font-mono text-slate-300">{state.images.length}</span> images ·{' '}
                <span className="font-mono text-slate-300">{state.damages.length}</span> damage records ·{' '}
                <span className="font-mono text-slate-300">{state.priorities.length}</span> priority entries
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                className="btn-secondary justify-center"
                disabled={!hasData}
                onClick={() => downloadFile(toCsv(payload), `aegis-flood-report-${stamp}.csv`, 'text/csv')}
              >
                <FileSpreadsheet size={15} /> Download CSV
              </button>
              <button
                className="btn-secondary justify-center"
                disabled={!hasData}
                onClick={() => downloadFile(JSON.stringify(payload, null, 2), `aegis-flood-report-${stamp}.json`, 'application/json')}
              >
                <FileJson size={15} /> Download JSON
              </button>
            </div>
            {!hasData && (
              <p className="text-xs text-slate-500">
                Nothing to export yet — upload imagery, log damage records or score priorities first.
              </p>
            )}
          </div>
        </Panel>

        <Panel title="Archive session">
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-500">
              Save a summary of this session to the operations database so other team members can see it in the
              history below.
            </p>
            <button className="btn-primary w-full sm:w-auto" disabled={!state.regionId || saving} onClick={save}>
              {saving ? (
                <>
                  <Loader2 size={15} className="animate-spin-slow" /> Saving…
                </>
              ) : (
                <>
                  <Save size={15} /> Save assessment summary
                </>
              )}
            </button>
            {saveMsg && (
              <p
                className={`rounded-lg border px-4 py-2.5 text-xs ${
                  saveMsg.startsWith('Could not') || saveMsg.startsWith('Cloud')
                    ? 'border-red-500/40 bg-red-500/10 text-red-300'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                }`}
              >
                {saveMsg}
              </p>
            )}
            {!state.regionId && (
              <p className="text-xs text-slate-500">Select a disaster location to enable archiving.</p>
            )}
          </div>
        </Panel>
      </div>

      <Panel
        title="Assessment history — operations database"
        actions={
          <button onClick={refresh} className="text-xs font-semibold text-blue-300 hover:text-blue-200">
            Refresh
          </button>
        }
        bodyClassName=""
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-400">
            <Loader2 size={16} className="animate-spin-slow" /> Loading history…
          </div>
        ) : historyError ? (
          <p className="px-5 py-6 text-sm text-red-300">{historyError}</p>
        ) : history.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            No archived assessments yet. Saved sessions appear here with their key statistics.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-700/70 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3 font-semibold">When</th>
                  <th className="px-3 py-3 font-semibold">Zone</th>
                  <th className="px-3 py-3 text-right font-semibold">Images</th>
                  <th className="px-3 py-3 text-right font-semibold">Buildings</th>
                  <th className="px-3 py-3 text-right font-semibold">Critical</th>
                  <th className="px-3 py-3 text-right font-semibold">Avg damage</th>
                  <th className="px-3 py-3 font-semibold">Top priority</th>
                  <th className="py-3 pl-3 pr-5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id} className="border-b border-navy-800/70 transition-colors hover:bg-navy-800/40">
                    <td className="py-3 pl-5 pr-3 text-xs text-slate-400">{formatDateTime(h.createdAt)}</td>
                    <td className="px-3 py-3 text-slate-200">{h.regionId}</td>
                    <td className="px-3 py-3 text-right font-mono text-slate-300">{h.imageCount}</td>
                    <td className="px-3 py-3 text-right font-mono text-slate-300">{h.buildingsAssessed}</td>
                    <td className="px-3 py-3 text-right font-mono text-red-300">{h.criticalCount}</td>
                    <td className="px-3 py-3 text-right font-mono text-slate-300">{Number(h.avgDamagePercent).toFixed(0)}%</td>
                    <td className="px-3 py-3 font-mono text-slate-300">{h.topPriorityScore}/100</td>
                    <td className="py-3 pl-3 pr-5">
                      <SeverityBadge severity={h.status === 'ai-analyzed' ? 'high' : 'moderate'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center gap-2 border-t border-navy-700/60 px-5 py-3 text-xs text-slate-500">
          <History size={12} />
          History reflects archived sessions only; rows are permanent for audit purposes.
        </div>
      </Panel>
    </div>
  );
}

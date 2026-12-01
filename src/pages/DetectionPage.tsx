import { useState } from 'react';
import { Loader2, Radar, SearchX, SignalHigh } from 'lucide-react';
import { Panel, EmptyState } from '@/components/ui';
import { PageHeader } from '@/pages/LocationPage';
import { AiNotConnected } from '@/components/AiNotConnected';
import type { Detection } from '@/lib/types';
import type { PageId } from '@/lib/types';

/**
 * Inference attempt. There is no model endpoint wired into this deployment,
 * so the attempt always resolves to "not connected" — the UI never fabricates
 * detection results.
 */
function tryInference(): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('NO_MODEL_ENDPOINT')), 1400);
  });
}

export function DetectionPage({
  images,
  detections,
  onNavigate,
}: {
  images: { id: string; name: string; dataUrl: string; source: string }[];
  detections: Detection[];
  onNavigate: (page: PageId) => void;
}) {
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);

  const runDetection = async () => {
    setRunning(true);
    setFailed(false);
    try {
      await tryInference();
    } catch {
      setFailed(true);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Radar size={18} />}
        title="AI Object Detection"
        desc="Object detection over uploaded imagery would identify buildings, roads, vehicles and stranded people. This page shows exactly what the AI layer is able to produce right now."
      />

      <AiNotConnected />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Panel title="Run detection" className="xl:col-span-2">
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-navy-600/60 bg-navy-950/60 px-4 py-3">
              <span className="flex items-center gap-2 text-sm text-slate-300">
                <SignalHigh size={15} className="text-slate-500" />
                Model endpoint
              </span>
              <span className="rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 text-xs font-semibold text-red-300">
                Offline
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Images in this session: <span className="font-mono text-slate-300">{images.length}</span>. When a model
              endpoint is configured, bounding boxes for each detected object will appear over every image here.
            </p>
            <button className="btn-primary w-full" disabled={running || images.length === 0} onClick={runDetection}>
              {running ? (
                <>
                  <Loader2 size={15} className="animate-spin-slow" /> Attempting inference…
                </>
              ) : (
                <>
                  <Radar size={15} /> Run AI detection on {images.length} image{images.length === 1 ? '' : 's'}
                </>
              )}
            </button>

            {failed && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-red-300">
                  <SearchX size={15} />
                  Inference failed — no AI model connected
                </p>
                <p className="mt-1 text-xs leading-relaxed text-red-200/70">
                  The request could not reach a detection service. Zero detections were produced, and none will be
                  displayed or exported. Upload imagery remains available for manual review.
                </p>
              </div>
            )}

            <button className="btn-secondary w-full" disabled={detections.length === 0} onClick={() => onNavigate('assessment')}>
              Continue to Damage Assessment
            </button>
          </div>
        </Panel>

        <Panel title="Imagery under review" className="xl:col-span-3">
          {images.length === 0 ? (
            <EmptyState
              icon={<Radar size={20} />}
              title="No images uploaded yet"
              hint="Upload satellite or drone imagery in step 2 to make it available for detection."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {images.map((img) => (
                <figure key={img.id} className="overflow-hidden rounded-xl border border-navy-600/60">
                  <div className="relative h-44 bg-navy-900">
                    <img src={img.dataUrl} alt={img.name} className="h-full w-full object-cover" />
                    {detections.length === 0 && (
                      <span className="absolute inset-x-0 bottom-0 bg-navy-950/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        No detections available
                      </span>
                    )}
                  </div>
                  <figcaption className="truncate px-3 py-2 text-xs text-slate-400">{img.name}</figcaption>
                </figure>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

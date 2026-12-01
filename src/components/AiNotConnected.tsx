import { AlertTriangle, WifiOff } from 'lucide-react';

export function AiNotConnected({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
        <WifiOff size={12} strokeWidth={2.4} />
        AI not connected
      </span>
    );
  }
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/[0.07] px-4 py-3.5">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-400" />
      <div>
        <p className="text-sm font-semibold text-amber-300">AI processing is not connected</p>
        <p className="mt-0.5 text-xs leading-relaxed text-amber-200/70">
          No computer-vision model is attached to this deployment, so no detection or damage results are produced.
          Any figures shown elsewhere in this app come only from information entered manually by the operations
          team — they are never AI-generated.
        </p>
      </div>
    </div>
  );
}

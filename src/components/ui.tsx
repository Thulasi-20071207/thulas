import type { ReactNode } from 'react';
import type { Severity } from '@/lib/types';
import { SEVERITY_META } from '@/lib/domain';
import { ShieldAlert } from 'lucide-react';

export function Panel({
  title,
  actions,
  children,
  className = '',
  bodyClassName = '',
}: {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <header className="panel-header">
          <h2 className="panel-title">{title}</h2>
          {actions}
        </header>
      )}
      <div className={bodyClassName || 'p-5'}>{children}</div>
    </section>
  );
}

export function SeverityBadge({ severity, className = '' }: { severity: Severity; className?: string }) {
  const meta = SEVERITY_META[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge} ${className}`}
    >
      {severity === 'critical' && <ShieldAlert size={12} strokeWidth={2.4} />}
      {meta.label}
    </span>
  );
}

export function DamageBar({ value, severity }: { value: number; severity: Severity }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-full min-w-[64px] overflow-hidden rounded-full bg-navy-800">
        <div
          className={`h-full rounded-full transition-all duration-700 ${SEVERITY_META[severity].bar}`}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <span className="w-11 shrink-0 text-right font-mono text-xs text-slate-300">{Math.round(value)}%</span>
    </div>
  );
}

export function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-navy-600/70 bg-navy-900/40 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-800 text-slate-400">{icon}</div>
      <p className="text-sm font-semibold text-slate-300">{title}</p>
      {hint && <p className="max-w-sm text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}

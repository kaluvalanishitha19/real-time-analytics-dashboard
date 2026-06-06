import type { ConnectionStatus } from '@/types';

interface ConnectionStatusBadgeProps {
  status: ConnectionStatus;
}

const statusConfig: Record<
  ConnectionStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  connected: {
    label: 'Live',
    dotClass: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse',
    badgeClass: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
  },
  disconnected: {
    label: 'Offline',
    dotClass: 'bg-slate-500',
    badgeClass: 'border-dashboard-border bg-white/5 text-dashboard-muted',
  },
  connecting: {
    label: 'Connecting',
    dotClass: 'bg-amber-400 animate-pulse',
    badgeClass: 'border-amber-500/25 bg-amber-500/10 text-amber-300',
  },
  error: {
    label: 'Error',
    dotClass: 'bg-red-400',
    badgeClass: 'border-red-500/25 bg-red-500/10 text-red-300',
  },
};

export function ConnectionStatusBadge({ status }: ConnectionStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm ${config.badgeClass}`}
      role="status"
      aria-live="polite"
    >
      <span className={`h-2 w-2 rounded-full ${config.dotClass}`} />
      {config.label}
    </div>
  );
}

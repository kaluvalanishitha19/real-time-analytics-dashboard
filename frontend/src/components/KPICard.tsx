import type { KPICardData } from '@/types';
import { formatDateTime, formatKPIValue } from '@/utils/formatters';

interface KPICardProps {
  kpi: KPICardData;
  index?: number;
}

const kpiConfig: Record<string, { icon: string; gradient: string; glow: string }> = {
  'Total Revenue': {
    icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    gradient: 'from-emerald-500 to-teal-600',
    glow: 'shadow-emerald-500/20',
  },
  'Active Users': {
    icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
    gradient: 'from-indigo-500 to-violet-600',
    glow: 'shadow-indigo-500/20',
  },
  'Orders Today': {
    icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
    gradient: 'from-violet-500 to-purple-600',
    glow: 'shadow-violet-500/20',
  },
  'Conversion Rate': {
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
    gradient: 'from-cyan-500 to-blue-600',
    glow: 'shadow-cyan-500/20',
  },
  'Average Order Value': {
    icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
    gradient: 'from-amber-500 to-orange-600',
    glow: 'shadow-amber-500/20',
  },
  'Pending Requests': {
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    gradient: 'from-rose-500 to-pink-600',
    glow: 'shadow-rose-500/20',
  },
};

/** KPI card with icon, gradient accent, and trend badge */
export function KPICard({ kpi, index = 0 }: KPICardProps) {
  const isUp = kpi.trend === 'up';
  const isDown = kpi.trend === 'down';
  const config = kpiConfig[kpi.name] ?? kpiConfig['Active Users'];

  return (
    <div
      className="glass-card glass-card-hover group relative overflow-hidden p-5 animate-slide-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Subtle top gradient line */}
      <div className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r ${config.gradient} opacity-60`} />

      <div className="flex items-start justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${config.gradient} shadow-lg ${config.glow} transition group-hover:scale-105`}
        >
          <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={config.icon} />
          </svg>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            isUp
              ? 'bg-emerald-500/15 text-emerald-400'
              : isDown
                ? 'bg-red-500/15 text-red-400'
                : 'bg-slate-500/15 text-slate-400'
          }`}
        >
          {isUp ? '↑' : isDown ? '↓' : '→'} {Math.abs(kpi.change_percent).toFixed(1)}%
        </span>
      </div>

      <p className="mt-4 text-sm font-medium text-dashboard-muted">{kpi.name}</p>
      <p className="mt-1 text-2xl font-extrabold tracking-tight text-white">
        {formatKPIValue(kpi.name, kpi.value)}
      </p>
      <p className="mt-3 text-[11px] text-dashboard-muted/70">
        Updated {formatDateTime(kpi.last_updated)}
      </p>
    </div>
  );
}

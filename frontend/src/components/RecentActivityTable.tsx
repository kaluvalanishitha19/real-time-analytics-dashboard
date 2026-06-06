import type { ActivityLogItem } from '@/types';
import { formatDateTime } from '@/utils/formatters';

interface RecentActivityTableProps {
  activities: ActivityLogItem[];
}

const eventConfig: Record<string, { color: string; dot: string }> = {
  order: { color: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/20', dot: 'bg-indigo-400' },
  user: { color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20', dot: 'bg-emerald-400' },
  conversion: { color: 'bg-violet-500/15 text-violet-300 border-violet-500/20', dot: 'bg-violet-400' },
  alert: { color: 'bg-amber-500/15 text-amber-300 border-amber-500/20', dot: 'bg-amber-400' },
  export: { color: 'bg-slate-500/15 text-slate-300 border-slate-500/20', dot: 'bg-slate-400' },
};

export function RecentActivityTable({ activities }: RecentActivityTableProps) {
  if (!activities.length) {
    return (
      <div className="glass-card flex flex-col items-center justify-center gap-2 p-12 text-sm text-dashboard-muted">
        <svg className="h-10 w-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
        No recent activity for this date range.
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="border-b border-dashboard-border bg-gradient-to-r from-indigo-500/10 to-transparent px-6 py-4">
        <h3 className="text-base font-bold text-white">Recent Activity</h3>
        <p className="text-xs text-dashboard-muted">Latest events in the selected period</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-dashboard-border text-[11px] font-semibold uppercase tracking-wider text-dashboard-muted">
              <th className="px-6 py-3">Event</th>
              <th className="px-6 py-3">Description</th>
              <th className="px-6 py-3">Time</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => {
              const config = eventConfig[activity.event_type] ?? eventConfig.export;
              return (
                <tr
                  key={activity.id}
                  className="group border-b border-dashboard-border/50 transition hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${config.color}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                      {activity.event_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-300">{activity.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-dashboard-muted">
                    {formatDateTime(activity.created_at)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

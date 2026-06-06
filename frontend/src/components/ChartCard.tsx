import type { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  isEmpty?: boolean;
  className?: string;
  accent?: 'indigo' | 'violet' | 'cyan' | 'emerald';
}

const accentColors = {
  indigo: 'from-indigo-500/40 to-transparent',
  violet: 'from-violet-500/40 to-transparent',
  cyan: 'from-cyan-500/40 to-transparent',
  emerald: 'from-emerald-500/40 to-transparent',
};

/** Polished chart container with glass effect */
export function ChartCard({
  title,
  subtitle,
  children,
  isEmpty,
  className = '',
  accent = 'indigo',
}: ChartCardProps) {
  return (
    <div className={`glass-card glass-card-hover overflow-hidden ${className}`}>
      <div className={`bg-gradient-to-r ${accentColors[accent]} px-5 pb-4 pt-5`}>
        <h3 className="text-base font-bold text-white">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-dashboard-muted">{subtitle}</p>}
      </div>
      <div className="px-2 pb-4 pt-2">
        {isEmpty ? (
          <div className="flex h-72 flex-col items-center justify-center gap-2 text-sm text-dashboard-muted">
            <svg className="h-10 w-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            No data for this range
          </div>
        ) : (
          <div className="h-72">{children}</div>
        )}
      </div>
    </div>
  );
}

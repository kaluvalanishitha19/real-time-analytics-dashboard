import type { ReactNode } from 'react';
import { ConnectionStatusBadge } from './ConnectionStatusBadge';
import type { ConnectionStatus } from '@/types';

interface HeaderProps {
  subtitle?: string;
  connectionStatus: ConnectionStatus;
  dateRange?: string;
  actions?: ReactNode;
}

export function Header({
  subtitle = 'Monitor live KPIs, trends, and operational activity',
  connectionStatus,
  dateRange,
  actions,
}: HeaderProps) {
  return (
    <header className="mb-8 animate-fade-in">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
              <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="text-sm font-bold text-white">PulseMetrics</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Dashboard <span className="gradient-text">Overview</span>
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-dashboard-muted">{subtitle}</p>
          {dateRange && (
            <p className="mt-2 text-xs text-indigo-400/80">
              Showing data for <span className="font-semibold text-indigo-300">{dateRange}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ConnectionStatusBadge status={connectionStatus} />
          {actions}
        </div>
      </div>
    </header>
  );
}

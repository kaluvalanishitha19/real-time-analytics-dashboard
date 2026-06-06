import type { DateRangeFilter, DateRangePreset } from '@/types';

interface DateRangeFilterProps {
  filter: DateRangeFilter;
  onChange: (filter: DateRangeFilter) => void;
}

const presets: { value: DateRangePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: 'custom', label: 'Custom' },
];

/** Segmented date range control with custom date inputs */
export function DateRangeFilterComponent({ filter, onChange }: DateRangeFilterProps) {
  const handlePreset = (range: DateRangePreset) => {
    onChange({ range, startDate: undefined, endDate: undefined });
  };

  return (
    <div className="glass-card animate-slide-up p-4" style={{ animationDelay: '80ms' }}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="hidden h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 sm:flex">
            <svg className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <p className="section-label">Time Period</p>
            <div className="mt-2 inline-flex rounded-xl bg-white/5 p-1">
              {presets.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handlePreset(value)}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all ${
                    filter.range === value
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                      : 'text-dashboard-muted hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filter.range === 'custom' && (
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs font-medium text-dashboard-muted">
              Start
              <input
                type="date"
                value={filter.startDate ?? ''}
                onChange={(e) => onChange({ ...filter, startDate: e.target.value })}
                className="mt-1.5 block rounded-xl border border-dashboard-border bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
              />
            </label>
            <label className="text-xs font-medium text-dashboard-muted">
              End
              <input
                type="date"
                value={filter.endDate ?? ''}
                onChange={(e) => onChange({ ...filter, endDate: e.target.value })}
                className="mt-1.5 block rounded-xl border border-dashboard-border bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

export { DateRangeFilterComponent as DateRangeFilter };

import { useState } from 'react';
import type { DateRangeFilter } from '@/types';
import { downloadMetricsCSV } from '@/services/api';

interface CSVExportButtonProps {
  filter: DateRangeFilter;
  disabled?: boolean;
}

export function CSVExportButton({ filter, disabled }: CSVExportButtonProps) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    if (filter.range === 'custom' && (!filter.startDate || !filter.endDate)) {
      setError('Select a valid custom date range before exporting.');
      return;
    }

    setExporting(true);
    setError(null);

    try {
      await downloadMetricsCSV(filter);
    } catch {
      setError('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleExport}
        disabled={disabled || exporting}
        className="btn-primary"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        {exporting ? 'Exporting…' : 'Export CSV'}
      </button>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}

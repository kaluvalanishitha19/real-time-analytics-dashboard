import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import type { DashboardData, DateRangeFilter } from '@/types';
import {
  fetchMetricsSummary,
  fetchMetricsTrends,
  fetchRecentActivity,
  fetchTrafficSources,
} from '@/services/api';

interface UseDashboardDataResult {
  data: DashboardData;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const emptyData: DashboardData = {
  summary: null,
  trends: null,
  traffic: null,
  activity: null,
};

/**
 * Fetches all dashboard REST endpoints when the date filter changes.
 */
export function useDashboardData(filter: DateRangeFilter): UseDashboardDataResult {
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (filter.range === 'custom' && (!filter.startDate || !filter.endDate)) {
      setError('Please select both start and end dates for a custom range.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [summary, trends, traffic, activity] = await Promise.all([
        fetchMetricsSummary(filter),
        fetchMetricsTrends(filter),
        fetchTrafficSources(filter),
        fetchRecentActivity(filter),
      ]);

      setData({ summary, trends, traffic, activity });
    } catch (err) {
      let message = 'Failed to load dashboard data.';
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        message = typeof detail === 'string' ? detail : err.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      setData(emptyData);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

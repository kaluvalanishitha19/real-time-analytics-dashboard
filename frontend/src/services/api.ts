import axios from 'axios';
import type { DateRangeFilter } from '@/types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 15000,
});

/** Build query params from the active date range filter */
function buildParams(filter: DateRangeFilter): Record<string, string> {
  const params: Record<string, string> = { range: filter.range };
  if (filter.range === 'custom' && filter.startDate && filter.endDate) {
    params.start_date = filter.startDate;
    params.end_date = filter.endDate;
  }
  return params;
}

export async function fetchMetricsSummary(filter: DateRangeFilter) {
  const { data } = await api.get('/api/metrics/summary', { params: buildParams(filter) });
  return data;
}

export async function fetchMetricsTrends(filter: DateRangeFilter) {
  const { data } = await api.get('/api/metrics/trends', { params: buildParams(filter) });
  return data;
}

export async function fetchTrafficSources(filter: DateRangeFilter) {
  const { data } = await api.get('/api/metrics/traffic-sources', { params: buildParams(filter) });
  return data;
}

export async function fetchRecentActivity(filter: DateRangeFilter) {
  const { data } = await api.get('/api/metrics/recent-activity', { params: buildParams(filter) });
  return data;
}

/** Trigger browser download of CSV export */
export async function downloadMetricsCSV(filter: DateRangeFilter): Promise<void> {
  const response = await api.get('/api/metrics/export', {
    params: buildParams(filter),
    responseType: 'blob',
  });

  const blob = new Blob([response.data], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `analytics_export_${filter.range}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function getWebSocketUrl(): string {
  const envUrl = import.meta.env.VITE_WS_URL;
  if (envUrl) return envUrl;

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = window.location.host;
  return `${protocol}//${host}/ws/metrics`;
}

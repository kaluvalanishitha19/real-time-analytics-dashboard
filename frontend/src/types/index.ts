/** Shared TypeScript types matching backend Pydantic schemas */

export type DateRangePreset = 'today' | '7d' | '30d' | 'custom';

export interface DateRangeFilter {
  range: DateRangePreset;
  startDate?: string;
  endDate?: string;
}

export interface KPICardData {
  name: string;
  value: number;
  change_percent: number;
  trend: 'up' | 'down' | 'neutral';
  last_updated: string;
}

export interface MetricsSummaryResponse {
  kpis: KPICardData[];
  start_date: string;
  end_date: string;
}

export interface TrendDataPoint {
  date: string;
  revenue: number;
  orders: number;
  active_users: number;
  conversion_rate: number;
}

export interface TrendsResponse {
  revenue_trend: TrendDataPoint[];
  orders_by_day: TrendDataPoint[];
  active_users_over_time: TrendDataPoint[];
  start_date: string;
  end_date: string;
}

export interface TrafficSourceItem {
  source_name: string;
  visit_count: number;
  percentage: number;
}

export interface TrafficSourcesResponse {
  sources: TrafficSourceItem[];
  start_date: string;
  end_date: string;
}

export interface ActivityLogItem {
  id: number;
  event_type: string;
  description: string;
  created_at: string;
}

export interface RecentActivityResponse {
  activities: ActivityLogItem[];
  start_date: string;
  end_date: string;
}

export interface WebSocketMetricUpdate {
  type: 'metric_update';
  timestamp: string;
  total_revenue: number;
  active_users: number;
  orders_today: number;
  conversion_rate: number;
  avg_order_value: number;
  pending_requests: number;
  revenue_change_percent: number;
  users_change_percent: number;
  orders_change_percent: number;
  conversion_change_percent: number;
  aov_change_percent: number;
  pending_change_percent: number;
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting' | 'error';

export interface DashboardData {
  summary: MetricsSummaryResponse | null;
  trends: TrendsResponse | null;
  traffic: TrafficSourcesResponse | null;
  activity: RecentActivityResponse | null;
}

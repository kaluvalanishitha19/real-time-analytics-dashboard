import { useMemo, useState } from 'react';
import {
  DashboardLayout,
  Header,
  KPICard,
  DateRangeFilter,
  RevenueLineChart,
  OrdersBarChart,
  ActiveUsersAreaChart,
  TrafficPieChart,
  RecentActivityTable,
  CSVExportButton,
  LoadingSpinner,
  ErrorMessage,
} from '@/components';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useWebSocketMetrics } from '@/hooks/useWebSocketMetrics';
import type { DateRangeFilter as DateRangeFilterType, KPICardData, TrendDataPoint } from '@/types';
import { formatDate } from '@/utils/formatters';

const RANGE_LABELS: Record<string, string> = {
  today: 'Today',
  '7d': 'Last 7 Days',
  '30d': 'Last 30 Days',
  custom: 'Custom Range',
};

function mergeKPIsWithLiveUpdate(
  kpis: KPICardData[] | undefined,
  liveUpdate: ReturnType<typeof useWebSocketMetrics>['liveUpdate'],
): KPICardData[] {
  if (!kpis) return [];
  if (!liveUpdate) return kpis;

  const liveMap: Record<string, { value: number; change: number }> = {
    'Total Revenue': { value: liveUpdate.total_revenue, change: liveUpdate.revenue_change_percent },
    'Active Users': { value: liveUpdate.active_users, change: liveUpdate.users_change_percent },
    'Orders Today': { value: liveUpdate.orders_today, change: liveUpdate.orders_change_percent },
    'Conversion Rate': { value: liveUpdate.conversion_rate, change: liveUpdate.conversion_change_percent },
    'Average Order Value': { value: liveUpdate.avg_order_value, change: liveUpdate.aov_change_percent },
    'Pending Requests': { value: liveUpdate.pending_requests, change: liveUpdate.pending_change_percent },
  };

  return kpis.map((kpi) => {
    const live = liveMap[kpi.name];
    if (!live) return kpi;
    return {
      ...kpi,
      value: live.value,
      change_percent: live.change,
      trend: live.change > 0 ? 'up' : live.change < 0 ? 'down' : 'neutral',
      last_updated: liveUpdate.timestamp,
    };
  });
}

function appendLiveTrendPoint(
  data: TrendDataPoint[] | undefined,
  liveUpdate: ReturnType<typeof useWebSocketMetrics>['liveUpdate'],
): TrendDataPoint[] {
  if (!data?.length || !liveUpdate) return data ?? [];

  const today = new Date().toISOString().split('T')[0];
  const last = data[data.length - 1];
  const livePoint: TrendDataPoint = {
    date: today,
    revenue: liveUpdate.total_revenue,
    orders: liveUpdate.orders_today,
    active_users: liveUpdate.active_users,
    conversion_rate: liveUpdate.conversion_rate,
  };

  if (last.date === today) {
    return [...data.slice(0, -1), livePoint];
  }
  return [...data, livePoint];
}

function getDateRangeLabel(filter: DateRangeFilterType): string {
  if (filter.range === 'custom' && filter.startDate && filter.endDate) {
    return `${formatDate(filter.startDate)} – ${formatDate(filter.endDate)}`;
  }
  return RANGE_LABELS[filter.range] ?? 'Last 7 Days';
}

export function DashboardPage() {
  const [filter, setFilter] = useState<DateRangeFilterType>({ range: '7d' });
  const { data, loading, error, refetch } = useDashboardData(filter);
  const { liveUpdate, connectionStatus } = useWebSocketMetrics();

  const kpis = useMemo(
    () => mergeKPIsWithLiveUpdate(data.summary?.kpis, liveUpdate),
    [data.summary?.kpis, liveUpdate],
  );

  const revenueTrend = useMemo(
    () => appendLiveTrendPoint(data.trends?.revenue_trend, liveUpdate),
    [data.trends?.revenue_trend, liveUpdate],
  );

  const ordersTrend = useMemo(
    () => appendLiveTrendPoint(data.trends?.orders_by_day, liveUpdate),
    [data.trends?.orders_by_day, liveUpdate],
  );

  const usersTrend = useMemo(
    () => appendLiveTrendPoint(data.trends?.active_users_over_time, liveUpdate),
    [data.trends?.active_users_over_time, liveUpdate],
  );

  return (
    <DashboardLayout>
      <Header
        connectionStatus={connectionStatus}
        dateRange={getDateRangeLabel(filter)}
        actions={<CSVExportButton filter={filter} disabled={loading} />}
      />

      <div className="mb-6">
        <DateRangeFilter filter={filter} onChange={setFilter} />
      </div>

      {loading && <LoadingSpinner />}

      {error && !loading && (
        <div className="mb-6">
          <ErrorMessage message={error} onRetry={refetch} />
        </div>
      )}

      {!loading && !error && (
        <>
          {/* KPI Cards */}
          <section className="mb-8">
            <p className="section-label mb-4">Key Metrics</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {kpis.map((kpi, index) => (
                <KPICard key={kpi.name} kpi={kpi} index={index} />
              ))}
            </div>
          </section>

          {/* Charts */}
          <section className="mb-8">
            <p className="section-label mb-4">Performance Charts</p>
            <div className="grid grid-cols-1 gap-6">
              <RevenueLineChart data={revenueTrend} />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <OrdersBarChart data={ordersTrend} />
                <ActiveUsersAreaChart data={usersTrend} />
                <TrafficPieChart data={data.traffic?.sources ?? []} />
              </div>
            </div>
          </section>

          {/* Activity */}
          <section>
            <p className="section-label mb-4">Activity Feed</p>
            <RecentActivityTable activities={data.activity?.activities ?? []} />
          </section>
        </>
      )}
    </DashboardLayout>
  );
}

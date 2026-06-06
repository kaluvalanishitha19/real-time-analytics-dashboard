import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from 'recharts';
import type { TrendDataPoint } from '@/types';
import { formatChartDate, formatCurrency } from '@/utils/formatters';
import {
  chartAxisTick,
  chartGridStroke,
  chartTooltipLabelStyle,
  chartTooltipStyle,
} from '@/utils/chartTheme';
import { ChartCard } from './ChartCard';

interface RevenueLineChartProps {
  data: TrendDataPoint[];
  className?: string;
}

export function RevenueLineChart({ data, className }: RevenueLineChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: formatChartDate(d.date),
  }));

  return (
    <ChartCard
      title="Revenue Trend"
      subtitle="Daily revenue performance"
      isEmpty={!data.length}
      accent="indigo"
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} vertical={false} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={chartAxisTick} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={chartAxisTick}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={chartTooltipStyle}
            labelStyle={chartTooltipLabelStyle}
            formatter={(value: number) => [formatCurrency(value), 'Revenue']}
          />
          <Area type="monotone" dataKey="revenue" fill="url(#revenueGradient)" stroke="none" />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#818cf8"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 6, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

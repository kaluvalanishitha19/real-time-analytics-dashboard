import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TrendDataPoint } from '@/types';
import { formatChartDate } from '@/utils/formatters';
import {
  chartAxisTick,
  chartGridStroke,
  chartTooltipLabelStyle,
  chartTooltipStyle,
} from '@/utils/chartTheme';
import { ChartCard } from './ChartCard';

interface OrdersBarChartProps {
  data: TrendDataPoint[];
}

export function OrdersBarChart({ data }: OrdersBarChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: formatChartDate(d.date),
  }));

  return (
    <ChartCard title="Orders by Day" subtitle="Daily order volume" isEmpty={!data.length} accent="violet">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} barSize={28}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} vertical={false} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={chartAxisTick} />
          <YAxis axisLine={false} tickLine={false} tick={chartAxisTick} />
          <Tooltip contentStyle={chartTooltipStyle} labelStyle={chartTooltipLabelStyle} />
          <Bar dataKey="orders" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

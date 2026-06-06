import {
  AreaChart,
  Area,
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

interface ActiveUsersAreaChartProps {
  data: TrendDataPoint[];
}

export function ActiveUsersAreaChart({ data }: ActiveUsersAreaChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: formatChartDate(d.date),
  }));

  return (
    <ChartCard title="Active Users" subtitle="Daily active user count" isEmpty={!data.length} accent="emerald">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={chartGridStroke} vertical={false} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={chartAxisTick} />
          <YAxis axisLine={false} tickLine={false} tick={chartAxisTick} />
          <Tooltip contentStyle={chartTooltipStyle} labelStyle={chartTooltipLabelStyle} />
          <Area
            type="monotone"
            dataKey="active_users"
            stroke="#34d399"
            fill="url(#usersGradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { TrafficSourceItem } from '@/types';
import { chartTooltipLabelStyle, chartTooltipStyle } from '@/utils/chartTheme';
import { ChartCard } from './ChartCard';

interface TrafficPieChartProps {
  data: TrafficSourceItem[];
}

const COLORS = ['#6366f1', '#8b5cf6', '#22d3ee', '#34d399', '#fbbf24', '#f472b6'];

export function TrafficPieChart({ data }: TrafficPieChartProps) {
  return (
    <ChartCard title="Traffic Sources" subtitle="Channel distribution" isEmpty={!data.length} accent="cyan">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="visit_count"
            nameKey="source_name"
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={3}
            stroke="transparent"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={chartTooltipStyle}
            labelStyle={chartTooltipLabelStyle}
            formatter={(value: number, _name, props) => [
              `${value.toLocaleString()} visits (${props.payload.percentage}%)`,
              props.payload.source_name,
            ]}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            formatter={(value) => <span className="text-xs text-dashboard-muted">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// components/owner/finance-report/ProfitLossChart.tsx (Optional)

'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ProfitLossChartProps {
  data: Array<{
    month: string;
    profit: number;
    loss: number;
    netProfit: number;
  }>;
}

export default function ProfitLossChart({ data }: ProfitLossChartProps) {
  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `Rp${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `Rp${(value / 1000).toFixed(0)}K`;
    }
    return `Rp${value}`;
  };

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" stroke="#666" tickFormatter={(value) => value.split(' ')[0]} />
          <YAxis stroke="#666" tickFormatter={formatCurrency} />
          <Tooltip
            formatter={(value) => [formatCurrency(value as number), '']}
            labelFormatter={(label) => `Bulan: ${label}`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="profit"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Profit"
          />
          <Line
            type="monotone"
            dataKey="loss"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            name="Loss"
          />
          <Line
            type="monotone"
            dataKey="netProfit"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 5 }}
            activeDot={{ r: 8 }}
            name="Net Profit"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

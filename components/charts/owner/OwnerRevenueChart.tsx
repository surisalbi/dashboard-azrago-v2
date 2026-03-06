// components/charts/owner/OwnerRevenueChart.tsx

'use client';

import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface RevenueData {
  month: string;
  revenue: number;
  profit: number;
  target: number;
}

interface OwnerRevenueChartProps {
  data?: RevenueData[];
}

const defaultData: RevenueData[] = [
  { month: 'Jan', revenue: 45000000, profit: 15000000, target: 50000000 },
  { month: 'Feb', revenue: 52000000, profit: 18000000, target: 55000000 },
  { month: 'Mar', revenue: 48000000, profit: 16000000, target: 52000000 },
  { month: 'Apr', revenue: 61000000, profit: 22000000, target: 60000000 },
  { month: 'May', revenue: 55000000, profit: 19000000, target: 58000000 },
  { month: 'Jun', revenue: 72000000, profit: 28000000, target: 65000000 },
  { month: 'Jul', revenue: 68000000, profit: 25000000, target: 70000000 },
  { month: 'Aug', revenue: 75000000, profit: 30000000, target: 75000000 },
  { month: 'Sep', revenue: 82000000, profit: 35000000, target: 80000000 },
  { month: 'Oct', revenue: 78000000, profit: 32000000, target: 78000000 },
  { month: 'Nov', revenue: 85000000, profit: 38000000, target: 85000000 },
  { month: 'Dec', revenue: 92000000, profit: 42000000, target: 90000000 },
];

const formatCurrency = (value: number) => {
  if (value >= 1000000) {
    return `Rp${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `Rp${(value / 1000).toFixed(1)}K`;
  }
  return `Rp${value}`;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-xl border border-gray-200">
        <p className="font-bold text-gray-900">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 mt-1">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-600">{entry.dataKey}: </span>
            <span className="font-bold text-gray-900">{formatCurrency(entry.value)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function OwnerRevenueChart({ data = defaultData }: OwnerRevenueChartProps) {
  // Calculate metrics
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalProfit = data.reduce((sum, item) => sum + item.profit, 0);
  const avgGrowth =
    (((data[data.length - 1]?.revenue || 0) - (data[0]?.revenue || 0)) / (data[0]?.revenue || 1)) *
    100;
  const targetAchievement = (totalRevenue / data.reduce((sum, item) => sum + item.target, 0)) * 100;

  return (
    <div className="w-full">
      {/* Metrics Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className={`p-2 rounded-lg ${avgGrowth >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
              {avgGrowth >= 0 ? (
                <TrendingUp className="w-6 h-6 text-green-600" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-600" />
              )}
            </div>
          </div>
          <p
            className={`text-xs font-medium mt-2 ${avgGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}
          >
            {avgGrowth >= 0 ? '↑' : '↓'} {Math.abs(avgGrowth).toFixed(1)}% from start
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Profit</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalProfit)}</p>
            </div>
            <div className="p-2 rounded-lg bg-green-100">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-xs text-green-600 font-medium mt-2">
            Margin: {((totalProfit / totalRevenue) * 100).toFixed(1)}%
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Target Achievement</p>
              <p className="text-2xl font-bold text-gray-900">{targetAchievement.toFixed(1)}%</p>
            </div>
            <div className="p-2 rounded-lg bg-purple-100">
              <div className="w-6 h-6 flex items-center justify-center text-purple-600 font-bold">
                %
              </div>
            </div>
          </div>
          <p className="text-xs text-purple-600 font-medium mt-2">
            {targetAchievement >= 100 ? 'Above target' : 'Below target'}
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Monthly</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalRevenue / data.length)}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-orange-100">
              <div className="w-6 h-6 flex items-center justify-center text-orange-600 font-bold">
                Avg
              </div>
            </div>
          </div>
          <p className="text-xs text-orange-600 font-medium mt-2">Per month average</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#6b7280" tick={{ fill: '#6b7280' }} />
            <YAxis stroke="#6b7280" tick={{ fill: '#6b7280' }} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#3b82f6"
              fillOpacity={1}
              fill="url(#colorRevenue)"
              name="Revenue"
              strokeWidth={3}
            />
            <Area
              type="monotone"
              dataKey="profit"
              stroke="#10b981"
              fillOpacity={1}
              fill="url(#colorProfit)"
              name="Profit"
              strokeWidth={3}
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke="#8b5cf6"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Target"
              dot={{ stroke: '#8b5cf6', strokeWidth: 2, r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Summary */}
      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Revenue</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Profit</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-500 rounded-full border-2 border-dashed"></div>
              <span className="text-sm text-gray-600">Target</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">
              Best Month:{' '}
              <span className="font-bold text-gray-900">
                {data.reduce((max, item) => (item.revenue > max.revenue ? item : max)).month}
              </span>
            </p>
            <p className="text-xs text-gray-500">
              Growth trend:{' '}
              <span className={`font-medium ${avgGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {avgGrowth >= 0 ? 'Positive' : 'Negative'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// components/charts/owner/TeamPerformanceChart.tsx

'use client';

import React from 'react';
import { Users, TrendingUp, Star, Target } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface TeamPerformanceData {
  name: string;
  role: 'Sales' | 'Consultant' | 'Admin';
  revenue: number;
  deals: number;
  conversionRate: number;
  target: number;
}

interface TeamPerformanceChartProps {
  data?: TeamPerformanceData[];
}

const defaultData: TeamPerformanceData[] = [
  { name: 'Rizky', role: 'Sales', revenue: 45000000, deals: 12, conversionRate: 65, target: 85 },
  { name: 'Sari', role: 'Sales', revenue: 52000000, deals: 15, conversionRate: 72, target: 80 },
  { name: 'Budi', role: 'Consultant', revenue: 38000000, deals: 8, conversionRate: 85, target: 90 },
  { name: 'Dewi', role: 'Sales', revenue: 61000000, deals: 18, conversionRate: 68, target: 75 },
  {
    name: 'Hadi',
    role: 'Consultant',
    revenue: 42000000,
    deals: 10,
    conversionRate: 78,
    target: 85,
  },
  { name: 'Maya', role: 'Admin', revenue: 28000000, deals: 6, conversionRate: 60, target: 70 },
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
    const data = payload[0].payload;
    return (
      <div className="bg-white p-4 rounded-lg shadow-xl border border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
            {data.name.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-gray-900">{data.name}</p>
            <p className="text-sm text-gray-600">{data.role}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Revenue:</span>
            <span className="font-bold text-gray-900">{formatCurrency(data.revenue)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Deals:</span>
            <span className="font-bold text-gray-900">{data.deals}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Conversion:</span>
            <span className="font-bold text-gray-900">{data.conversionRate}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Target:</span>
            <span className="font-bold text-gray-900">{data.target}%</span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className={`h-full rounded-full ${data.conversionRate >= data.target ? 'bg-green-500' : 'bg-yellow-500'}`}
                style={{ width: `${Math.min(data.conversionRate, 100)}%` }}
              />
            </div>
            <span
              className={`text-xs font-bold ${data.conversionRate >= data.target ? 'text-green-600' : 'text-yellow-600'}`}
            >
              {data.conversionRate >= data.target ? '✓ On Target' : 'Below Target'}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function TeamPerformanceChart({ data = defaultData }: TeamPerformanceChartProps) {
  // Calculate team metrics
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalDeals = data.reduce((sum, item) => sum + item.deals, 0);
  const avgConversion = data.reduce((sum, item) => sum + item.conversionRate, 0) / data.length;
  const onTargetMembers = data.filter((item) => item.conversionRate >= item.target).length;

  // Sort data by revenue (highest first)
  const sortedData = [...data].sort((a, b) => b.revenue - a.revenue);

  // Color mapping for roles
  const roleColors: Record<string, string> = {
    Sales: '#3b82f6', // Blue
    Consultant: '#10b981', // Green
    Admin: '#8b5cf6', // Purple
  };

  return (
    <div className="w-full">
      {/* Team Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl border border-indigo-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Team Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="p-2 rounded-lg bg-indigo-100">
              <Users className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <p className="text-xs text-indigo-600 font-medium mt-2">{data.length} team members</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Deals</p>
              <p className="text-2xl font-bold text-gray-900">{totalDeals}</p>
            </div>
            <div className="p-2 rounded-lg bg-green-100">
              <Target className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-xs text-green-600 font-medium mt-2">
            Avg {Math.round(totalDeals / data.length)} per person
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Conversion</p>
              <p className="text-2xl font-bold text-gray-900">{avgConversion.toFixed(1)}%</p>
            </div>
            <div className="p-2 rounded-lg bg-purple-100">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-purple-600 font-medium mt-2">Industry avg: 55%</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-xl border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">On Target</p>
              <p className="text-2xl font-bold text-gray-900">
                {onTargetMembers}/{data.length}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-yellow-100">
              <Star className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <p className="text-xs text-yellow-600 font-medium mt-2">
            {Math.round((onTargetMembers / data.length) * 100)}% of team
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sortedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="name" stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 14 }} />
            <YAxis stroke="#6b7280" tick={{ fill: '#6b7280' }} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="revenue" name="Revenue Generated" radius={[8, 8, 0, 0]}>
              {sortedData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={roleColors[entry.role] || '#6b7280'}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend and Summary */}
      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-4">
            {Object.entries(roleColors).map(([role, color]) => (
              <div key={role} className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-sm text-gray-600">{role}</span>
                <span className="text-xs text-gray-500">
                  ({data.filter((d) => d.role === role).length} members)
                </span>
              </div>
            ))}
          </div>

          <div className="text-right">
            <div className="flex items-center justify-end gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Top Performer</p>
                <p className="font-bold text-gray-900">
                  {sortedData[0]?.name} ({formatCurrency(sortedData[0]?.revenue || 0)})
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Highest Conversion</p>
                <p className="font-bold text-gray-900">
                  {
                    data.reduce((max, item) =>
                      item.conversionRate > max.conversionRate ? item : max
                    ).name
                  }
                  (
                  {
                    data.reduce((max, item) =>
                      item.conversionRate > max.conversionRate ? item : max
                    ).conversionRate
                  }
                  %)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

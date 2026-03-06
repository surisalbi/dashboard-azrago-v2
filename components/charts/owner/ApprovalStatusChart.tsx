// components/charts/owner/ApprovalStatusChart.tsx

'use client';

import React from 'react';
import { CheckCircle, Clock, XCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ApprovalStatusData {
  status: 'Pending' | 'Approved' | 'Rejected' | 'In Review';
  count: number;
  value: number;
  [key: string]: any;
}

interface ApprovalStatusChartProps {
  data?: ApprovalStatusData[];
}

const defaultData: ApprovalStatusData[] = [
  { status: 'Pending', count: 12, value: 45000000 },
  { status: 'Approved', count: 28, value: 120000000 },
  { status: 'Rejected', count: 5, value: 15000000 },
  { status: 'In Review', count: 8, value: 30000000 },
];

const COLORS = ['#f59e0b', '#10b981', '#ef4444', '#3b82f6'];

const formatCurrency = (value: number) => {
  if (value >= 1000000) {
    return `Rp${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `Rp${(value / 1000).toFixed(1)}K`;
  }
  return `Rp${value}`;
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'Pending':
      return <Clock className="w-4 h-4 text-yellow-600" />;
    case 'Approved':
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'Rejected':
      return <XCircle className="w-4 h-4 text-red-600" />;
    case 'In Review':
      return <AlertCircle className="w-4 h-4 text-blue-600" />;
    default:
      return null;
  }
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-4 rounded-lg shadow-xl border border-gray-200">
        <div className="flex items-center gap-2 mb-2">
          {getStatusIcon(data.status)}
          <p className="font-bold text-gray-900">{data.status}</p>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Count:</span>
            <span className="font-bold text-gray-900">{data.count} items</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Total Value:</span>
            <span className="font-bold text-gray-900">{formatCurrency(data.value)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Avg Value:</span>
            <span className="font-bold text-gray-900">
              {formatCurrency(data.value / data.count)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function ApprovalStatusChart({ data = defaultData }: ApprovalStatusChartProps) {
  const totalItems = data.reduce((sum, item) => sum + item.count, 0);
  const totalValue = data.reduce((sum, item) => sum + item.value, 0);
  const pendingPercentage =
    ((data.find((d) => d.status === 'Pending')?.count || 0) / totalItems) * 100;
  const approvalRate = ((data.find((d) => d.status === 'Approved')?.count || 0) / totalItems) * 100;

  return (
    <div className="w-full">
      {/* Summary Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-3 rounded-lg border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Pending</p>
              <p className="text-lg font-bold text-gray-900">
                {data.find((d) => d.status === 'Pending')?.count || 0}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-yellow-100">
              <Clock className="w-4 h-4 text-yellow-600" />
            </div>
          </div>
          <p className="text-xs text-yellow-600 font-medium">
            {pendingPercentage.toFixed(1)}% of total
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Approval Rate</p>
              <p className="text-lg font-bold text-gray-900">{approvalRate.toFixed(1)}%</p>
            </div>
            <div className="p-2 rounded-lg bg-green-100">
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
          </div>
          <p className="text-xs text-green-600 font-medium">
            {data.find((d) => d.status === 'Approved')?.count || 0} approved
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ payload, percent }) => `${payload.status}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="count"
              nameKey="status"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => <span className="text-sm text-gray-600">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Breakdown */}
      <div className="mt-3 space-y-2">
        {data.map((item, index) => {
          const percentage = (item.count / totalItems) * 100;
          return (
            <div
              key={index}
              className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                <span className="text-sm text-gray-700">{item.status}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{item.count}</p>
                  <p className="text-xs text-gray-500">items</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{formatCurrency(item.value)}</p>
                  <p className="text-xs text-gray-500">value</p>
                </div>
                <div className="text-right min-w-16">
                  <p className="text-sm font-bold text-gray-900">{percentage.toFixed(1)}%</p>
                  <p className="text-xs text-gray-500">share</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overall Summary */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Items</p>
            <p className="text-lg font-bold text-gray-900">{totalItems}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Value</p>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(totalValue)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Avg Time</p>
            <p className="text-lg font-bold text-gray-900">2.3 days</p>
          </div>
        </div>
      </div>
    </div>
  );
}

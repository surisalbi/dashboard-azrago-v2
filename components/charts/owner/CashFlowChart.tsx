// components/charts/owner/CashFlowChart.tsx

'use client';

import React, { useState } from 'react';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

interface CashFlowData {
  date: string;
  income: number;
  expense: number;
  net: number;
  cumulative: number;
}

interface CashFlowChartProps {
  data?: CashFlowData[];
}

const defaultData: CashFlowData[] = [
  { date: '1 Jan', income: 4500000, expense: 1200000, net: 3300000, cumulative: 3300000 },
  { date: '5 Jan', income: 5200000, expense: 1500000, net: 3700000, cumulative: 7000000 },
  { date: '10 Jan', income: 3800000, expense: 1800000, net: 2000000, cumulative: 9000000 },
  { date: '15 Jan', income: 6100000, expense: 2200000, net: 3900000, cumulative: 12900000 },
  { date: '20 Jan', income: 4200000, expense: 1900000, net: 2300000, cumulative: 15200000 },
  { date: '25 Jan', income: 5500000, expense: 2100000, net: 3400000, cumulative: 18600000 },
  { date: '31 Jan', income: 6800000, expense: 2500000, net: 4300000, cumulative: 22900000 },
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
        <p className="font-bold text-gray-900 mb-2">{label}</p>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-gray-600">{entry.name}:</span>
              </div>
              <span
                className={`font-bold ${
                  entry.dataKey === 'net'
                    ? entry.value >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                    : 'text-gray-900'
                }`}
              >
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function CashFlowChart({ data = defaultData }: CashFlowChartProps) {
  const [view, setView] = useState<'daily' | 'cumulative'>('daily');

  // Calculate metrics
  const totalIncome = data.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = data.reduce((sum, item) => sum + item.expense, 0);
  const totalNet = totalIncome - totalExpense;
  const avgDailyNet = totalNet / data.length;
  const positiveDays = data.filter((item) => item.net > 0).length;
  const cashFlowEfficiency = (totalNet / totalIncome) * 100;

  // Find highest and lowest points
  const highestIncome = Math.max(...data.map((d) => d.income));
  const lowestIncome = Math.min(...data.map((d) => d.income));
  const highestExpense = Math.max(...data.map((d) => d.expense));

  return (
    <div className="w-full">
      {/* Quick Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Total Income</p>
              <p className="text-lg font-bold text-gray-900">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="p-2 rounded-lg bg-green-100">
              <ArrowUpRight className="w-4 h-4 text-green-600" />
            </div>
          </div>
          <p className="text-xs text-green-600 font-medium">
            Avg {formatCurrency(totalIncome / data.length)}/day
          </p>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 p-3 rounded-lg border border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Total Expense</p>
              <p className="text-lg font-bold text-gray-900">{formatCurrency(totalExpense)}</p>
            </div>
            <div className="p-2 rounded-lg bg-red-100">
              <ArrowDownRight className="w-4 h-4 text-red-600" />
            </div>
          </div>
          <p className="text-xs text-red-600 font-medium">
            Avg {formatCurrency(totalExpense / data.length)}/day
          </p>
        </div>
      </div>

      {/* Net Cash Flow */}
      <div
        className={`mb-4 p-3 rounded-lg border ${
          totalNet >= 0
            ? 'bg-gradient-to-br from-green-50 to-emerald-100 border-green-200'
            : 'bg-gradient-to-br from-red-50 to-rose-100 border-red-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Net Cash Flow</p>
            <p
              className={`text-2xl font-bold ${totalNet >= 0 ? 'text-green-700' : 'text-red-700'}`}
            >
              {totalNet >= 0 ? '+' : ''}
              {formatCurrency(totalNet)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${totalNet >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
              {totalNet >= 0 ? (
                <TrendingUp className="w-6 h-6 text-green-600" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-600" />
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-600">Efficiency</p>
              <p
                className={`text-sm font-bold ${cashFlowEfficiency >= 0 ? 'text-green-600' : 'text-red-600'}`}
              >
                {cashFlowEfficiency.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-gray-600">
            Positive days: {positiveDays}/{data.length} (
            {((positiveDays / data.length) * 100).toFixed(0)}%)
          </span>
          <span className="text-gray-600">Daily avg: {formatCurrency(avgDailyNet)}</span>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setView('daily')}
          className={`flex-1 px-3 py-1.5 text-sm font-semibold rounded-md transition-all ${
            view === 'daily'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Daily Flow
        </button>
        <button
          onClick={() => setView('cumulative')}
          className={`flex-1 px-3 py-1.5 text-sm font-semibold rounded-md transition-all ${
            view === 'cumulative'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Cumulative
        </button>
      </div>

      {/* Chart */}
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 12 }} />
            <YAxis
              stroke="#6b7280"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} />
            {view === 'daily' ? (
              <>
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10b981"
                  fill="url(#colorIncome)"
                  strokeWidth={2}
                  name="Income"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#ef4444"
                  fill="url(#colorExpense)"
                  strokeWidth={2}
                  name="Expense"
                />
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
              </>
            ) : (
              <Area
                type="monotone"
                dataKey="cumulative"
                stroke="#3b82f6"
                fill="url(#colorCumulative)"
                strokeWidth={2}
                name="Cumulative"
              />
            )}
            <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="3 3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Key Insights */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-2">
          <Wallet className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900">Cash Flow Insights</p>
            <ul className="text-xs text-gray-600 mt-1 space-y-1">
              <li>• Highest income: {formatCurrency(highestIncome)}</li>
              <li>• Peak expense: {formatCurrency(highestExpense)}</li>
              <li>• Lowest income: {formatCurrency(lowestIncome)}</li>
              <li>• Net positive for {positiveDays} days</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

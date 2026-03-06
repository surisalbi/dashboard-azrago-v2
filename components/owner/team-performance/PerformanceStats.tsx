// components/owner/team-performance/PerformanceStats.tsx

import {
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  Users,
  DollarSign,
  Percent,
  Clock,
} from 'lucide-react';

interface Props {
  summary: {
    totalMembers: number;
    activeMembers: number;
    averagePerformance: number;
    totalRevenue: number;
    totalInquiries: number;
    averageResponseTime: number;
    overallConversionRate: number;
  };
  metrics: Array<{
    name: string;
    value: number;
    target: number;
    change: number;
    unit: string;
    trend: 'up' | 'down' | 'stable';
  }>;
  formatCurrency: (amount: number) => string;
}

export default function PerformanceStats({ summary, metrics, formatCurrency }: Props) {
  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600 bg-green-50';
      case 'down':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getProgressColor = (value: number, target: number) => {
    const percentage = (value / target) * 100;
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 80) return 'bg-blue-500';
    if (percentage >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Members Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Anggota</p>
            <p className="text-2xl font-bold text-gray-900">{summary.totalMembers}</p>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                <span className="text-xs text-gray-600">{summary.activeMembers} aktif</span>
              </div>
              <span className="text-xs text-gray-400">
                {((summary.activeMembers / summary.totalMembers) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Rata-rata Performa</span>
            <span className="font-bold text-gray-900">{summary.averagePerformance}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
              style={{ width: `${summary.averagePerformance}%` }}
            />
          </div>
        </div>
      </div>

      {/* Total Revenue Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Revenue</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(summary.totalRevenue)}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <div className={`flex items-center px-2 py-1 rounded-full ${getTrendColor('up')}`}>
                <TrendingUp className="w-3 h-3 mr-1" />
                <span className="text-xs font-medium">+12.5%</span>
              </div>
              <span className="text-xs text-gray-400">vs bulan lalu</span>
            </div>
          </div>
          <div className="p-3 bg-gradient-to-br from-green-100 to-green-200 rounded-lg">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Total Inquiry</span>
            <span className="font-bold text-gray-900">{summary.totalInquiries}</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Conversion rate: {summary.overallConversionRate}%
          </div>
        </div>
      </div>

      {/* Performance Metrics Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Target Performa</p>
            <p className="text-2xl font-bold text-gray-900">85%</p>
            <div className="flex items-center gap-2 mt-2">
              <div className={`flex items-center px-2 py-1 rounded-full ${getTrendColor('up')}`}>
                <Target className="w-3 h-3 mr-1" />
                <span className="text-xs font-medium">+3.2%</span>
              </div>
              <span className="text-xs text-gray-400">dari target</span>
            </div>
          </div>
          <div className="p-3 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg">
            <Award className="w-6 h-6 text-purple-600" />
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {metrics.slice(0, 2).map((metric) => (
            <div key={metric.name} className="flex items-center justify-between">
              <span className="text-xs text-gray-600">{metric.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-900">
                  {metric.value}
                  {metric.unit}
                </span>
                <div
                  className={`flex items-center px-2 py-1 rounded-full ${getTrendColor(metric.trend)}`}
                >
                  {metric.trend === 'up' ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : metric.trend === 'down' ? (
                    <TrendingDown className="w-3 h-3" />
                  ) : null}
                  <span className="text-xs font-medium ml-1">
                    {metric.change > 0 ? '+' : ''}
                    {metric.change}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Response & Satisfaction Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Response Time</p>
            <p className="text-2xl font-bold text-gray-900">{summary.averageResponseTime}h</p>
            <div className="flex items-center gap-2 mt-2">
              <div className={`flex items-center px-2 py-1 rounded-full ${getTrendColor('down')}`}>
                <Clock className="w-3 h-3 mr-1" />
                <span className="text-xs font-medium">-1.5h</span>
              </div>
              <span className="text-xs text-gray-400">improvement</span>
            </div>
          </div>
          <div className="p-3 bg-gradient-to-br from-amber-100 to-amber-200 rounded-lg">
            <Percent className="w-6 h-6 text-amber-600" />
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {metrics.slice(2).map((metric) => (
            <div key={metric.name} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">{metric.name}</span>
                <span className="text-sm font-bold text-gray-900">
                  {metric.value}
                  {metric.unit}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full ${getProgressColor(metric.value, metric.target)}`}
                  style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  Current: {metric.value}
                  {metric.unit}
                </span>
                <span>
                  Target: {metric.target}
                  {metric.unit}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

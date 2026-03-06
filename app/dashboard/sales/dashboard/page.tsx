// app/dashboard/sales/dashboard/page.tsx

'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Users,
  FileText,
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Target,
  Activity,
  BarChart3,
  RefreshCw,
  Download,
  ChevronRight,
  Award,
  Zap,
  LucideIcon,
} from 'lucide-react';
import SalesFunnelChart from '@/components/charts/sales/SalesFunnelChart';
import LeadStatusChart from '@/components/charts/sales/LeadStatusChart';
import RevenueTrendChart from '@/components/charts/sales/RevenueTrendChart';
import InquiryDealChart from '@/components/charts/sales/InquiryDealChart';

// Define TypeScript interfaces
interface KPIData {
  title: string;
  value: string | number;
  icon: 'users' | 'fileText' | 'checkCircle' | 'dollarSign' | string;
  color: 'blue' | 'green' | 'purple' | 'orange' | string;
  trend: string;
  trendType: 'up' | 'down' | 'neutral';
}

interface DeadlineData {
  id: string | number;
  task: string;
  customer: string;
  priority: 'high' | 'medium';
  deadline: string;
}

interface ActivityData {
  id: string | number;
  type: string;
  description: string;
  time: string;
  user: string;
  avatar?: string;
}

interface ChartData {
  funnel?: any;
  status?: any;
  revenue?: any;
  conversion?: any;
}

interface DashboardData {
  kpi: KPIData[];
  activities: ActivityData[];
  deadlines: DeadlineData[];
  charts: ChartData;
}

export default function SalesDashboard() {
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [timeRange, setTimeRange] = useState<string>('month');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [showFilters, setShowFilters] = useState<boolean>(false);

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [kpiRes, activityRes, deadlineRes, chartRes] = await Promise.all([
        fetch(`/api/sales/dashboard/kpi?range=${timeRange}`),
        fetch('/api/sales/dashboard/activities'),
        fetch('/api/sales/dashboard/deadlines'),
        fetch(`/api/sales/dashboard/charts?range=${timeRange}`),
      ]);

      if (!kpiRes.ok) {
        console.error('KPI API error:', await kpiRes.text());
        throw new Error('Failed to fetch KPI data');
      }

      const kpiData: KPIData[] = await kpiRes.json();
      const activityData: ActivityData[] = await activityRes.json();
      const deadlineData: DeadlineData[] = await deadlineRes.json();
      const chartData: ChartData = await chartRes.json();

      setDashboardData({
        kpi: Array.isArray(kpiData) ? kpiData : [],
        activities: Array.isArray(activityData) ? activityData : [],
        deadlines: Array.isArray(deadlineData) ? deadlineData : [],
        charts: chartData || {},
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDashboardData({
        kpi: [],
        activities: [],
        deadlines: [],
        charts: {},
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchDashboardData(true);
  };

  const handleExportData = () => {
    // TODO: Implement export functionality
    ('Export feature coming soon!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <BarChart3 className="w-6 h-6 text-blue-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-gray-600 font-semibold text-lg">Memuat dashboard...</p>
          <p className="text-gray-400 text-sm">Mengambil data terkini</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Gagal Memuat Dashboard</h3>
          <p className="text-gray-600 mb-6">
            Terjadi kesalahan saat mengambil data. Silakan coba lagi.
          </p>
          <button
            onClick={() => fetchDashboardData()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 font-semibold transition-all shadow-md hover:shadow-lg"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  const { kpi, activities, deadlines, charts } = dashboardData;

  // Define color map with type safety
  const colorMap: Record<
    string,
    {
      bg: string;
      light: string;
      text: string;
      border: string;
    }
  > = {
    blue: {
      bg: 'from-blue-500 to-blue-600',
      light: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-200',
    },
    green: {
      bg: 'from-green-500 to-green-600',
      light: 'bg-green-50',
      text: 'text-green-600',
      border: 'border-green-200',
    },
    purple: {
      bg: 'from-purple-500 to-purple-600',
      light: 'bg-purple-50',
      text: 'text-purple-600',
      border: 'border-purple-200',
    },
    orange: {
      bg: 'from-orange-500 to-orange-600',
      light: 'bg-orange-50',
      text: 'text-orange-600',
      border: 'border-orange-200',
    },
  };

  // Define icon map with type safety
  const iconMap: Record<string, LucideIcon> = {
    users: Users,
    fileText: FileText,
    checkCircle: CheckCircle,
    dollarSign: DollarSign,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Enhanced Header */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Sales Dashboard
                </h1>
                <p className="text-gray-500 mt-1 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Ringkasan performa dan aktivitas Anda
                </p>
                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Terakhir diperbarui: {new Date().toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Time Range Filter */}
              <div className="flex gap-1 bg-gray-100 rounded-lg p-1 shadow-sm">
                {['week', 'month', 'year'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                      timeRange === range
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                        : 'text-gray-600 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    {range === 'week' ? '7 Hari' : range === 'month' ? 'Bulan Ini' : 'Tahun Ini'}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow-md disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="font-medium text-sm">Refresh</span>
              </button>

              <button
                onClick={handleExportData}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md hover:shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span className="font-medium text-sm">Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpi && kpi.length > 0 ? (
            kpi.map((item: KPIData, i: number) => {
              const Icon = iconMap[item.icon] || Users;
              const colors = colorMap[item.color] || colorMap.blue;

              return (
                <div
                  key={i}
                  className={`bg-white rounded-xl border-2 ${colors.border} shadow-lg hover:shadow-xl transition-all duration-300 p-6 group hover:scale-105`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`p-3 rounded-xl ${colors.light} shadow-md group-hover:shadow-lg transition-all`}
                    >
                      <Icon className={`w-6 h-6 ${colors.text}`} />
                    </div>
                    <div
                      className={`w-12 h-12 bg-gradient-to-br ${colors.bg} rounded-lg opacity-10 group-hover:opacity-20 transition-all`}
                    ></div>
                  </div>

                  <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wide mb-1">
                    {item.title}
                  </h3>
                  <p className="text-4xl font-bold text-gray-900 mb-3">{item.value}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-xs">
                      {item.trendType === 'up' ? (
                        <span className="flex items-center text-green-600 font-bold bg-green-50 px-2 py-1 rounded-lg">
                          <TrendingUp className="w-3.5 h-3.5 mr-1" />
                          {item.trend}
                        </span>
                      ) : item.trendType === 'down' ? (
                        <span className="flex items-center text-red-600 font-bold bg-red-50 px-2 py-1 rounded-lg">
                          <TrendingDown className="w-3.5 h-3.5 mr-1" />
                          {item.trend}
                        </span>
                      ) : (
                        <span className="text-gray-500 font-semibold bg-gray-50 px-2 py-1 rounded-lg">
                          {item.trend}
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-4 bg-white rounded-xl border border-gray-200 shadow-sm p-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Tidak Ada Data KPI</h3>
                <p className="text-gray-500">Data KPI akan muncul setelah ada aktivitas</p>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Upcoming Deadlines */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6 hover:shadow-xl transition-all">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-orange-600" />
              Deadline Mendatang
            </h2>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
            {deadlines && deadlines.length > 0 ? (
              deadlines.map((item: DeadlineData) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border-2 ${
                    item.priority === 'high'
                      ? 'bg-red-50 border-red-200 hover:border-red-300'
                      : 'bg-yellow-50 border-yellow-200 hover:border-yellow-300'
                  } hover:shadow-md transition-all cursor-pointer group`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {item.task}
                      </p>
                      <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {item.customer}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full shadow-sm ${
                        item.priority === 'high'
                          ? 'bg-red-100 text-red-800 border border-red-200'
                          : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                      }`}
                    >
                      {item.priority === 'high' ? '🔥 URGENT' : '⚠️ MEDIUM'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-600 bg-white px-3 py-2 rounded-lg border border-gray-200">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    {item.deadline}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 font-medium">Tidak ada deadline mendatang</p>
                <p className="text-xs text-gray-400 mt-1">Semua tugas sudah selesai</p>
              </div>
            )}
          </div>
        </div>

        {/* Charts Section with Enhanced Design */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                Sales Funnel
              </h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                Conversion Rate
              </span>
            </div>
            <SalesFunnelChart data={charts.funnel} />
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                Lead Status
              </h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                Distribution
              </span>
            </div>
            <LeadStatusChart data={charts.status} />
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Revenue Trend
              </h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                Monthly
              </span>
            </div>
            <RevenueTrendChart data={charts.revenue} />
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-orange-600" />
                Inquiry to Deal
              </h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
                Conversion
              </span>
            </div>
            <InquiryDealChart data={charts.conversion} />
          </div>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}

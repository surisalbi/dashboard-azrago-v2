// app/dashboard/owner/dashboard/page.tsx

'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Activity,
  RefreshCw,
  Download,
  ChevronRight,
  Award,
  CreditCard,
  FileCheck,
  Building,
  Target,
  PieChart,
  Wallet,
  LucideIcon,
  Search,
} from 'lucide-react';
import OwnerRevenueChart from '@/components/charts/owner/OwnerRevenueChart';
import TeamPerformanceChart from '@/components/charts/owner/TeamPerformanceChart';
import ApprovalStatusChart from '@/components/charts/owner/ApprovalStatusChart';
import CashFlowChart from '@/components/charts/owner/CashFlowChart';

// Define TypeScript interfaces
interface KPIData {
  title: string;
  value: string | number;
  icon: 'dollarSign' | 'creditCard' | 'checkCircle' | 'users' | 'building' | 'wallet';
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'indigo';
  trend: string;
  trendType: 'up' | 'down' | 'neutral';
}

interface ApprovalData {
  id: string | number;
  type: 'payment' | 'invoice' | 'costing';
  title: string;
  submittedBy: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  priority: 'high' | 'medium' | 'low';
}

interface TopPerformerData {
  id: string | number;
  name: string;
  role: 'sales' | 'consultant' | 'admin';
  revenue: number;
  deals: number;
  conversionRate: number;
  avatar?: string;
}

interface ChartData {
  revenue?: any;
  team?: any;
  approval?: any;
  cashflow?: any;
}

interface DashboardData {
  kpi: KPIData[];
  approvals: ApprovalData[];
  topPerformers: TopPerformerData[];
  charts: ChartData;
}

/* UI Helper Components */
function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 rounded ${className}`} />;
}

function SectionHeader({ title, icon: Icon, colorClass, badge }: { title: string; icon: LucideIcon; colorClass: string; badge?: string | number }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
        <Icon className={`w-6 h-6 ${colorClass}`} />
        {title}
        {badge !== undefined && (
          <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </h2>
    </div>
  );
}

export default function OwnerDashboard() {
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [timeRange, setTimeRange] = useState<string>('month');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'payment' | 'invoice'>('all');

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange, selectedFilter]);

  const fetchDashboardData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [kpiRes, approvalRes, performerRes, chartRes] = await Promise.all([
        fetch(`/api/owner/dashboard/kpi?range=${timeRange}`),
        fetch(`/api/owner/dashboard/approvals?filter=${selectedFilter}`),
        fetch('/api/owner/dashboard/top-performers'),
        fetch(`/api/owner/dashboard/charts?range=${timeRange}`),
      ]);

      const kpiData: KPIData[] = await kpiRes.json();
      const approvalData: ApprovalData[] = await approvalRes.json();
      const performerData: TopPerformerData[] = await performerRes.json();
      const chartData: ChartData = await chartRes.json();

      setDashboardData({
        kpi: Array.isArray(kpiData) ? kpiData : [],
        approvals: Array.isArray(approvalData) ? approvalData : [],
        topPerformers: Array.isArray(performerData) ? performerData : [],
        charts: chartData || {},
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDashboardData({
        kpi: [],
        approvals: [],
        topPerformers: [],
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
    alert('Export feature coming soon!');
  };

  const handleApprove = async (id: string | number, type: string) => {
    try {
      await fetch(`/api/owner/approval-${type}/${id}/approve`, {
        method: 'POST',
      });
      fetchDashboardData(true);
    } catch (error) {
      console.error('Error approving:', error);
    }
  };

  const handleReject = async (id: string | number, type: string) => {
    try {
      await fetch(`/api/owner/approval-${type}/${id}/reject`, {
        method: 'POST',
      });
      fetchDashboardData(true);
    } catch (error) {
      console.error('Error rejecting:', error);
    }
  };

  // Define color map
  const colorMap: Record<
    string,
    { bg: string; light: string; text: string; border: string; gradient: string }
  > = {
    blue: { bg: 'from-blue-500 to-blue-600', light: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', gradient: 'bg-gradient-to-br from-blue-50 to-white' },
    green: { bg: 'from-green-500 to-green-600', light: 'bg-green-50', text: 'text-green-600', border: 'border-green-200', gradient: 'bg-gradient-to-br from-green-50 to-white' },
    purple: { bg: 'from-purple-500 to-purple-600', light: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200', gradient: 'bg-gradient-to-br from-purple-50 to-white' },
    orange: { bg: 'from-orange-500 to-orange-600', light: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200', gradient: 'bg-gradient-to-br from-orange-50 to-white' },
    red: { bg: 'from-red-500 to-red-600', light: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', gradient: 'bg-gradient-to-br from-red-50 to-white' },
    indigo: { bg: 'from-indigo-500 to-indigo-600', light: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200', gradient: 'bg-gradient-to-br from-indigo-50 to-white' },
  };

  const iconMap: Record<string, LucideIcon> = {
    dollarSign: DollarSign,
    creditCard: CreditCard,
    checkCircle: CheckCircle,
    users: Users,
    building: Building,
    wallet: Wallet,
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (!dashboardData && loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-[500px] rounded-2xl" />
            <Skeleton className="h-[500px] rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const { kpi, approvals, topPerformers, charts } = dashboardData || { kpi: [], approvals: [], topPerformers: [], charts: {} };

  return (
    <div className="min-h-screen bg-[#f8fbff]">
      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-10">
        {/* Simplified Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-2 border-b border-slate-200">
          <div className="flex items-center gap-5">
            <div className="p-3.5 bg-indigo-600 rounded-2xl shadow-indigo-100 shadow-xl">
              <Building className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Executive Overview
              </h1>
              <div className="flex items-center gap-4 mt-1.5">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
                  <Activity className="w-3.5 h-3.5" />
                  Real-time Data
                </span>
                <span className="text-xs flex items-center gap-1.5 text-slate-400 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  Synced: {new Date().toLocaleTimeString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200 shadow-inner">
              {['week', 'month', 'year'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-5 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                    timeRange === range
                      ? 'bg-white text-indigo-600 shadow-md'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            <div className="h-10 w-[1px] bg-slate-200 mx-1 hidden md:block"></div>

            <button
              onClick={handleRefresh}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm group"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
            </button>

            <button
              onClick={handleExportData}
              className="flex items-center gap-2.5 px-5 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 font-bold text-sm"
            >
              <Download className="w-4 h-4 text-indigo-400" />
              <span>Export Analytics</span>
            </button>
          </div>
        </div>

        {/* KPI Cards Grid - Increased Gap */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading && !kpi.length ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
          ) : kpi.length > 0 ? (
            kpi.map((item, i) => {
              const Icon = iconMap[item.icon] || DollarSign;
              const colors = colorMap[item.color] || colorMap.indigo;
              return (
                <div 
                  key={i} 
                  className={`relative overflow-hidden bg-white rounded-2xl border border-slate-200/50 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group`}
                >
                  <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-[0.03] group-hover:opacity-[0.1] transition-all bg-current ${colors.text}`}></div>
                  
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className={`p-2.5 rounded-xl ${colors.light} ${colors.text} shadow-sm group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5.5 h-5.5" />
                    </div>
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">{item.title}</span>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-black text-slate-900">
                        {item.icon === 'dollarSign' || item.icon === 'wallet'
                          ? formatCurrency(Number(item.value))
                          : item.value}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {item.trendType === 'up' ? (
                          <div className="flex items-center text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {item.trend}
                          </div>
                        ) : (
                          <div className="flex items-center text-[10px] font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                            <TrendingDown className="w-3 h-3 mr-1" />
                            {item.trend}
                          </div>
                        )}
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">vs last period</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : null}
        </div>

        {/* Main Content Grid - Responsive spans */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Left Side: Charts & Performance */}
          <div className="xl:col-span-8 space-y-8">
            {/* Revenue Chart Container */}
            <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm p-7 overflow-hidden">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h3 className="text-xl font-black text-slate-900 leading-none">Financial Trajectory</h3>
                  <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-tight">Performance analysis over time</p>
                </div>
                <div className="hidden sm:flex items-center gap-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 bg-indigo-600 rounded-sm shadow-sm ring-1 ring-indigo-100"></div>
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Revenue</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 bg-emerald-500 rounded-sm shadow-sm ring-1 ring-emerald-100"></div>
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Profit</span>
                  </div>
                </div>
              </div>
              <div className="min-h-[400px]">
                <OwnerRevenueChart data={charts.revenue} />
              </div>
            </div>

            <div className="flex flex-col gap-8">
              {/* Approval Chart */}
              <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm p-7">
                <SectionHeader title="Status Distribution" icon={PieChart} colorClass="text-purple-600" />
                <div className="min-h-[300px]">
                  <ApprovalStatusChart data={charts.approval} />
                </div>
              </div>

              {/* Cashflow Chart */}
              <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm p-7">
                <SectionHeader title="Cash Flow Monitor" icon={Wallet} colorClass="text-indigo-600" />
                <div className="min-h-[300px]">
                  <CashFlowChart data={charts.cashflow} />
                </div>
              </div>
            </div>

            {/* Team Performance - New Grid Layout for items */}
            <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm p-7">
              <SectionHeader title="Top Performers" icon={Award} colorClass="text-amber-500" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
                {loading && !topPerformers.length ? (
                  Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)
                ) : topPerformers.map((performer, idx) => (
                  <div 
                    key={performer.id}
                    className="flex items-center justify-between p-5 bg-slate-50/40 rounded-2xl border border-slate-100 hover:bg-white hover:border-indigo-100 hover:shadow-lg transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-slate-200 text-indigo-600 font-bold text-lg shadow-sm group-hover:border-indigo-200 transition-colors">
                        {performer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-black text-slate-900">{performer.name}</p>
                        <p className="text-[10px] font-black text-slate-400 mt-0.5 uppercase tracking-widest">{performer.role}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-black text-slate-900">{formatCurrency(performer.revenue)}</p>
                      <p className="text-[10px] font-bold text-emerald-600 mt-0.5">{performer.deals} Deals</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side: Approvals & Tasks - Sticky functionality */}
          <div className="xl:col-span-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/30 flex flex-col sticky top-6">
              <div className="p-7 border-b border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
                    Action Center
                    {approvals && approvals.length > 0 && (
                      <span className="flex items-center justify-center h-6 min-w-6 px-1.5 bg-rose-500 text-white text-[10px] font-black rounded-full ring-4 ring-rose-50 shadow-lg">
                        {approvals.length}
                      </span>
                    )}
                  </h2>
                </div>
                
                <div className="flex p-1.5 bg-slate-50 border border-slate-200 rounded-xl">
                  {['all', 'payment', 'invoice'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setSelectedFilter(f as any)}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                        selectedFilter === f
                          ? 'bg-white text-indigo-600 shadow-md ring-1 ring-slate-200'
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-7 space-y-5 max-h-[70vh] custom-scrollbar">
                {loading && !approvals.length ? (
                  Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)
                ) : approvals.length > 0 ? (
                  approvals.map((item) => (
                    <div
                      key={item.id}
                      className={`group relative p-5 rounded-2xl border transition-all duration-300 ${
                        item.priority === 'high' 
                          ? 'border-rose-100 bg-rose-50/30 hover:bg-rose-50/50 hover:shadow-rose-100 hover:shadow-lg' 
                          : item.priority === 'medium'
                          ? 'border-amber-100 bg-amber-50/30 hover:bg-amber-50/50 hover:shadow-amber-100 hover:shadow-lg'
                          : 'border-slate-100 bg-slate-50/40 hover:bg-slate-50/80 hover:shadow-slate-100 hover:shadow-lg'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest bg-white shadow-sm ring-1 ring-slate-200/50 flex items-center gap-1.5 ${
                          item.type === 'payment' ? 'text-indigo-600' : 'text-emerald-600'
                        }`}>
                          {item.type === 'payment' ? <CreditCard className="w-3 h-3" /> : <FileCheck className="w-3 h-3" />}
                          {item.type}
                        </span>
                        <div className={`w-2.5 h-2.5 rounded-full ring-4 shadow-sm ${
                          item.priority === 'high' ? 'bg-rose-500 ring-rose-100' : item.priority === 'medium' ? 'bg-amber-500 ring-amber-100' : 'bg-blue-400 ring-blue-50'
                        }`}></div>
                      </div>
                      
                      <h4 className="font-black text-slate-900 text-[15px] mb-1.5 leading-tight">{item.title}</h4>
                      <p className="text-[11px] font-bold text-slate-400 mb-5 flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-300" />
                        <span className="uppercase tracking-tight">Agent:</span> 
                        <span className="text-slate-600">{item.submittedBy}</span>
                      </p>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <p className="text-lg font-black text-slate-900 tracking-tight">{formatCurrency(item.amount)}</p>
                        <div className="flex gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleReject(item.id, item.type); }}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-all shadow-sm"
                            title="Reject"
                          >
                            <AlertCircle className="w-5 h-5" />
                          </button>
                          <button 
                             onClick={(e) => { e.stopPropagation(); handleApprove(item.id, item.type); }}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                          >
                            <CheckCircle className="w-4 h-4" />
                            APPROVE
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 opacity-40">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-5 ring-1 ring-slate-100">
                      <CheckCircle className="w-10 h-10 text-emerald-400" />
                    </div>
                    <p className="font-black text-slate-900 uppercase tracking-widest text-sm text-center">Inbox Empty</p>
                    <p className="text-xs font-bold text-slate-400 mt-2 text-center">Everything has been processed.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}

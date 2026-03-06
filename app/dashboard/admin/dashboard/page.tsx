// app/dashboard/admin/dashboard/page.tsx

'use client';

import { useEffect, useState } from 'react';
import FinanceChartsRow from '@/components/charts/admin/FinanceChartsRow';
import ServiceTable from '@/components/tables/admin/ServiceTable';
import MetricCard from '@/components/ui/admin/MetricCard';
import { DollarSign, TrendingUp, Receipt, Briefcase } from 'lucide-react';

type FinanceSummary = {
  totalRevenue: number;
  revenueThisMonth: number;
  totalTransactions: number;
  activeServices: number;
  revenueTrend: number;
};

type MonthlyData = {
  month: string;
  revenue: number;
  count: number;
};

type Service = {
  id: string;
  companyName: string;
  picName: string;
  packageName: string;
  pax: number;
  totalAmount: number;
  totalPaid: number;
  outstanding: number;
  status: string;
  date: string;
};

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<FinanceSummary>({
    totalRevenue: 0,
    revenueThisMonth: 0,
    totalTransactions: 0,
    activeServices: 0,
    revenueTrend: 0,
  });
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    async function fetchFinanceData() {
      try {
        setLoading(true);
        const response = await fetch('/api/admin/dashboard', {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch finance data');
        }

        const data = await response.json();
        setSummary(data.summary);
        setMonthlyData(data.monthlyData);
        setServices(data.services);
      } catch (error) {
        console.error('Error fetching finance data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchFinanceData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('id-ID').format(num);
  };

  if (loading) {
    return (
      <div className="flex w-full flex-col gap-8 py-8 max-w-7xl mx-auto">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Laporan Akhir</h1>
          <p className="text-gray-600">Real-time laporan akhir setiap layanan</p>
        </div>

        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-8 py-8 max-w-7xl mx-auto px-4">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Laporan Akhir</h1>
        <p className="text-gray-600">Real-time laporan akhir setiap layanan</p>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          icon={DollarSign}
          title="Total Revenue"
          value={formatCurrency(summary.totalRevenue)}
          trend={summary.revenueTrend}
          color="blue"
        />
        <MetricCard
          icon={TrendingUp}
          title="Bulan Ini"
          value={formatCurrency(summary.revenueThisMonth)}
          trend={summary.revenueTrend}
          color="green"
        />
        <MetricCard
          icon={Receipt}
          title="Transaksi"
          value={formatNumber(summary.totalTransactions)}
          trend={0}
          color="purple"
        />
        <MetricCard
          icon={Briefcase}
          title="Layanan Aktif"
          value={formatNumber(summary.activeServices)}
          trend={0}
          color="amber"
        />
      </div>

      {/* CHART KANAN KIRI */}
      <FinanceChartsRow monthlyData={monthlyData} />

      {/* SERVICE TABLE */}
      <ServiceTable services={services} />
    </div>
  );
}

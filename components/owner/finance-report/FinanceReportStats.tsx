// components/owner/finance-report/FinanceReportStats.tsx

'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface Statistics {
  overview: {
    totalReports: number;
    totalArchived: number;
    totalActive: number;
    totalProfit: number;
    totalLoss: number;
    netProfit: number;
    avgProfit: number;
    avgLoss: number;
    profitMargin: number;
  };
  trends: {
    profitTrend: number;
    reportTrend: number;
    growthRate: number;
  };
  distribution: {
    byPaymentStatus: {
      fullyPaid: number;
      partialPaid: number;
      unpaid: number;
    };
    monthlyTrends: any[];
  };
  timeRange: string;
  lastUpdated: string;
}

export default function FinanceReportStats() {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('month');

  useEffect(() => {
    fetchStatistics();
  }, [range]);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/owner/finance-report/statistics?range=${range}`);

      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }

      const data = await response.json();

      if (data.success) {
        setStatistics(data.data);
      } else {
        throw new Error(data.error || 'Failed to fetch statistics');
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
      toast.error('Gagal memuat statistik');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('id-ID').format(num);
  };

  if (loading || !statistics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/3"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const { overview, trends } = statistics;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Net Profit */}
      <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl border-2 border-emerald-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-emerald-800 uppercase tracking-wide">
              Net Profit
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(overview.netProfit)}
            </p>
          </div>
          <div className="p-3 bg-emerald-100 rounded-lg">
            <DollarSign className="w-6 h-6 text-emerald-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-emerald-700">Margin: {overview.profitMargin.toFixed(1)}%</p>
          <div className="flex items-center text-sm">
            {trends.profitTrend >= 0 ? (
              <span className="flex items-center text-green-600 font-bold">
                <TrendingUp className="w-4 h-4 mr-1" />
                {Math.abs(trends.profitTrend).toFixed(1)}%
              </span>
            ) : (
              <span className="flex items-center text-red-600 font-bold">
                <TrendingDown className="w-4 h-4 mr-1" />
                {Math.abs(trends.profitTrend).toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Total Reports */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-blue-800 uppercase tracking-wide">
              Total Laporan
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatNumber(overview.totalReports)}
            </p>
          </div>
          <div className="p-3 bg-blue-100 rounded-lg">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">
              {overview.totalActive} Aktif
            </span>
            <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
              {overview.totalArchived} Arsip
            </span>
          </div>
          <div className="flex items-center text-sm">
            {trends.reportTrend >= 0 ? (
              <span className="flex items-center text-green-600 font-medium">
                <TrendingUp className="w-3 h-3 mr-1" />
                {trends.reportTrend.toFixed(1)}%
              </span>
            ) : (
              <span className="flex items-center text-red-600 font-medium">
                <TrendingDown className="w-3 h-3 mr-1" />
                {Math.abs(trends.reportTrend).toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Total Profit */}
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-green-800 uppercase tracking-wide">
              Total Profit
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(overview.totalProfit)}
            </p>
          </div>
          <div className="p-3 bg-green-100 rounded-lg">
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-green-700">Avg: {formatCurrency(overview.avgProfit)}</p>
          <div className="text-sm text-green-600 font-medium">
            {formatCurrency(trends.growthRate)}/report
          </div>
        </div>
      </div>

      {/* Total Loss */}
      <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl border-2 border-red-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-red-800 uppercase tracking-wide">Total Loss</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(overview.totalLoss)}
            </p>
          </div>
          <div className="p-3 bg-red-100 rounded-lg">
            <TrendingDown className="w-6 h-6 text-red-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-red-700">Avg: {formatCurrency(overview.avgLoss)}</p>
          <div className="flex items-center text-sm">
            <span className="font-medium text-red-600">
              {overview.totalLoss > 0
                ? `${((overview.totalLoss / overview.totalProfit) * 100).toFixed(1)}%`
                : '0%'}{' '}
              of profit
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// components/charts/owner/ApprovalPaymentStats.tsx

'use client';

import { useState, useEffect } from 'react';
import {
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

interface Statistics {
  overview: {
    totalPending: number;
    totalApprovedToday: number;
    totalRejectedToday: number;
    totalAmountPending: number;
    totalAmountApproved: number;
    totalAmountRejected: number;
    approvalRate: number;
    rejectionRate: number;
  };
  trends: {
    approvalTrend: number;
    revenueTrend: number;
    avgApprovalTime: string;
    avgPaymentAmount: number;
  };
  distribution: {
    byType: Array<{
      type: string;
      count: number;
      amount: number;
      percentage: number;
    }>;
    byStatus: Array<{
      status: string;
      count: number;
      amount: number;
    }>;
  };
  dailyData: any[];
  timeRange: string;
  lastUpdated: string;
}

export default function ApprovalPaymentStats() {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('month');

  useEffect(() => {
    fetchStatistics();
  }, [range]);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/owner/approval-payment/statistics?range=${range}`);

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
      {/* Total Pending */}
      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border-2 border-yellow-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-yellow-800 uppercase tracking-wide">
              Menunggu Verifikasi
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{overview.totalPending}</p>
          </div>
          <div className="p-3 bg-yellow-100 rounded-lg">
            <Clock className="w-6 h-6 text-yellow-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-yellow-700">
            Total: {formatCurrency(overview.totalAmountPending)}
          </p>
          <div className="flex items-center text-sm">
            {trends.approvalTrend >= 0 ? (
              <span className="flex items-center text-green-600 font-bold">
                <TrendingUp className="w-4 h-4 mr-1" />
                {Math.abs(trends.approvalTrend).toFixed(1)}%
              </span>
            ) : (
              <span className="flex items-center text-red-600 font-bold">
                <TrendingDown className="w-4 h-4 mr-1" />
                {Math.abs(trends.approvalTrend).toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Approved Today */}
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-green-800 uppercase tracking-wide">
              Disetujui Hari Ini
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{overview.totalApprovedToday}</p>
          </div>
          <div className="p-3 bg-green-100 rounded-lg">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-green-700">{formatCurrency(overview.totalAmountApproved)}</p>
          <p className="text-sm text-green-600 font-medium">
            Rate: {overview.approvalRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Rejected Today */}
      <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl border-2 border-red-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-red-800 uppercase tracking-wide">
              Ditolak Hari Ini
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{overview.totalRejectedToday}</p>
          </div>
          <div className="p-3 bg-red-100 rounded-lg">
            <XCircle className="w-6 h-6 text-red-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-red-700">{formatCurrency(overview.totalAmountRejected)}</p>
          <p className="text-sm text-red-600 font-medium">
            Rate: {overview.rejectionRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Average Stats */}
      <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl border-2 border-indigo-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-indigo-800 uppercase tracking-wide">
              Rata-rata
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(trends.avgPaymentAmount)}
            </p>
          </div>
          <div className="p-3 bg-indigo-100 rounded-lg">
            <BarChart3 className="w-6 h-6 text-indigo-600" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-indigo-700">Waktu Verifikasi:</span>
            <span className="font-medium text-gray-900">{trends.avgApprovalTime}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-indigo-700">Trend Revenue:</span>
            <span
              className={`font-medium ${trends.revenueTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}
            >
              {trends.revenueTrend >= 0 ? '+' : ''}
              {trends.revenueTrend.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

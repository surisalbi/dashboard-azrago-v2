// components/owner/approval-invoice/InvoiceStats.tsx

'use client';

import { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, XCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';

// Interface berdasarkan struktur schema Prisma
interface Statistics {
  overview: {
    totalPending: number; // status = 'SENT'
    totalInProgress: number; // status = 'ONPROGRESS'
    totalCompleted: number; // status = 'DONE'
    totalCancelled: number; // status = 'CANCELLED'
    totalAmountPending: number;
    avgInvoiceAmount: number;
    avgProcessingTimeHours: number; // Menggunakan jam
  };
  trends: {
    approvalTrend: number; // Trend approval rate
    completionTrend: number; // Trend completion rate
    revenueTrend: number; // Trend revenue
    avgProcessingTimeTrend: number; // Trend waktu proses
  };
  distribution: {
    byStatus: Array<{
      status: string;
      count: number;
      percentage: number;
    }>;
    byConsultant: Array<{
      // Distribusi per consultant
      consultantName: string;
      count: number;
      completed: number;
      pending: number;
    }>;
  };
  timeRange: string;
  lastUpdated: string;
}

export default function InvoiceStats() {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('month');

  useEffect(() => {
    fetchStatistics();
  }, [range]);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/owner/approval-invoice/statistics?range=${range}`);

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

  const formatTime = (hours: number) => {
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes}m`;
    } else if (hours < 24) {
      return `${Math.round(hours)}h`;
    } else {
      const days = Math.round(hours / 24);
      return `${days}d`;
    }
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

  // Hitung total invoice
  const totalInvoices =
    overview.totalPending +
    overview.totalInProgress +
    overview.totalCompleted +
    overview.totalCancelled;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Pending (SENT) */}
      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border-2 border-yellow-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-yellow-800 uppercase tracking-wide">
              Menunggu Review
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

      {/* In Progress (ONPROGRESS) */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-blue-800 uppercase tracking-wide">
              Dalam Proses
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{overview.totalInProgress}</p>
          </div>
          <div className="p-3 bg-blue-100 rounded-lg">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-blue-700">
            Avg time: {formatTime(overview.avgProcessingTimeHours)}
          </p>
          <div className="flex items-center text-sm">
            {trends.avgProcessingTimeTrend >= 0 ? (
              <span className="flex items-center text-red-600 font-medium">
                <TrendingUp className="w-3 h-3 mr-1" />
                {trends.avgProcessingTimeTrend.toFixed(1)}%
              </span>
            ) : (
              <span className="flex items-center text-green-600 font-medium">
                <TrendingDown className="w-3 h-3 mr-1" />
                {Math.abs(trends.avgProcessingTimeTrend).toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Completed (DONE) */}
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-green-800 uppercase tracking-wide">Selesai</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{overview.totalCompleted}</p>
          </div>
          <div className="p-3 bg-green-100 rounded-lg">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-green-700">
            {totalInvoices > 0 ? ((overview.totalCompleted / totalInvoices) * 100).toFixed(1) : 0}%
            of total
          </p>
          <div className="text-sm text-green-600 font-medium">
            Avg: {formatCurrency(overview.avgInvoiceAmount)}
          </div>
        </div>
      </div>

      {/* Cancelled (CANCELLED) */}
      <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl border-2 border-red-200 p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-red-800 uppercase tracking-wide">Dibatalkan</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{overview.totalCancelled}</p>
          </div>
          <div className="p-3 bg-red-100 rounded-lg">
            <XCircle className="w-6 h-6 text-red-600" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-red-700">
            {totalInvoices > 0 ? ((overview.totalCancelled / totalInvoices) * 100).toFixed(1) : 0}%
            rate
          </p>
          <div className="flex items-center text-sm">
            <span
              className={`font-medium ${trends.revenueTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}
            >
              {trends.revenueTrend >= 0 ? '+' : ''}
              {trends.revenueTrend.toFixed(1)}% revenue
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

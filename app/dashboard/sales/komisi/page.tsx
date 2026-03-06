// app/dashboard/sales/komisi/page.tsx

'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  FileText,
  Calendar,
  Download,
  Filter,
  Search,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import CommissionDetailModal from './CommissionDetailModal';
import toast from 'react-hot-toast';

interface CommissionItem {
  id: string;
  companyName: string | null;
  picName: string;
  contact: string;
  createdAt: string;
  pax: number | null;
  departureEstimate: string | null;
  commissionRate: number;
  commissionAmount: number;
  commissionStatus: 'PAID' | 'PENDING' | 'WAITING';
  paidAt: string | null;
  costing?: {
    total: number;
    subtotal: number;
    tax: number;
  };
  financeReport?: {
    profit: number;
    dpInvoiceUrl: string | null;
    finalInvoiceUrl: string | null;
  };
  paymentStatus?: {
    dpPaid: boolean;
    fullyPaid: boolean;
    approvedOwner: boolean;
  };
}

const SalesCommissionDashboard = () => {
  const [commissionData, setCommissionData] = useState<CommissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<CommissionItem | null>(null);

  useEffect(() => {
    fetchCommissionData();
  }, []);

  const fetchCommissionData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/sales/commission');

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch commission data');
      }

      const data = await response.json();
      setCommissionData(data);
    } catch (err) {
      setError(
        'Gagal memuat data komisi: ' + (err instanceof Error ? err.message : 'Unknown error')
      );
    } finally {
      setLoading(false);
    }
  };

  // Filter dan search
  const filteredData = useMemo(() => {
    return commissionData.filter((item) => {
      const matchSearch =
        (item.companyName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.picName || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = filterStatus === 'all' || item.commissionStatus === filterStatus;

      const matchPeriod = (() => {
        if (selectedPeriod === 'all') return true;
        const date = new Date(item.createdAt);
        const now = new Date();

        switch (selectedPeriod) {
          case 'month':
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
          case 'quarter':
            const quarter = Math.floor(now.getMonth() / 3);
            const itemQuarter = Math.floor(date.getMonth() / 3);
            return itemQuarter === quarter && date.getFullYear() === now.getFullYear();
          case 'year':
            return date.getFullYear() === now.getFullYear();
          default:
            return true;
        }
      })();

      return matchSearch && matchStatus && matchPeriod;
    });
  }, [commissionData, searchTerm, filterStatus, selectedPeriod]);

  // Hitung summary
  const summary = useMemo(() => {
    const total = filteredData.reduce((sum, item) => sum + (item.commissionAmount || 0), 0);
    const paid = filteredData
      .filter((item) => item.commissionStatus === 'PAID')
      .reduce((sum, item) => sum + (item.commissionAmount || 0), 0);
    const pending = filteredData
      .filter((item) => item.commissionStatus === 'PENDING')
      .reduce((sum, item) => sum + (item.commissionAmount || 0), 0);
    const waiting = filteredData
      .filter((item) => item.commissionStatus === 'WAITING')
      .reduce((sum, item) => sum + (item.commissionAmount || 0), 0);

    return { total, paid, pending, waiting };
  }, [filteredData]);

  const formatCurrency = (amount: number | undefined) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PAID: 'bg-green-100 text-green-700 border-green-200',
      PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      WAITING: 'bg-blue-100 text-blue-700 border-blue-200',
      REJECTED: 'bg-red-100 text-red-700 border-red-200',
    };

    const icons: Record<string, React.ReactNode> = {
      PAID: <CheckCircle className="w-3 h-3" />,
      PENDING: <Clock className="w-3 h-3" />,
      WAITING: <Clock className="w-3 h-3" />,
      REJECTED: <Clock className="w-3 h-3" />,
    };

    const labels: Record<string, string> = {
      PAID: 'Dibayar',
      PENDING: 'Menunggu Pelunasan',
      WAITING: 'Menunggu DP',
      REJECTED: 'Ditolak',
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${
          styles[status] || styles.WAITING
        }`}
      >
        {icons[status] || icons.WAITING}
        {labels[status] || status}
      </span>
    );
  };

  const exportToPDF = async () => {
    if (filteredData.length === 0) return;

    setExporting(true);

    try {
      const response = await fetch('/api/sales/commission/export-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: filterStatus,
          period: selectedPeriod,
          searchTerm,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to export PDF');
      }

      // Download PDF
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan-komisi-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
      toast.error(
        'Gagal mengekspor PDF: ' + (err instanceof Error ? err.message : 'Unknown error')
      );
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data komisi...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-6 max-w-md w-full">
          <div className="flex items-center gap-3 text-red-600 mb-4">
            <AlertCircle className="w-6 h-6" />
            <h2 className="text-lg font-semibold">Terjadi Kesalahan</h2>
          </div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchCommissionData}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Komisi</h1>
              <p className="text-gray-600 mt-1">Pantau dan kelola komisi penjualan Anda</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchCommissionData}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                onClick={exportToPDF}
                disabled={filteredData.length === 0 || exporting}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {exporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Mengekspor...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Export PDF
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Komisi</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(summary.total)}
                </p>
                <p className="text-xs text-gray-500 mt-1">{filteredData.length} transaksi</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Sudah Dibayar</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {formatCurrency(summary.paid)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {filteredData.filter((i) => i.commissionStatus === 'PAID').length} transaksi
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Menunggu Pelunasan</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {formatCurrency(summary.pending)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {filteredData.filter((i) => i.commissionStatus === 'PENDING').length} transaksi
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Menunggu DP</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {formatCurrency(summary.waiting)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {filteredData.filter((i) => i.commissionStatus === 'WAITING').length} transaksi
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari inquiry, perusahaan, atau PIC..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white cursor-pointer"
              >
                <option value="all">Semua Status</option>
                <option value="PAID">Dibayar</option>
                <option value="PENDING">Menunggu Pelunasan</option>
                <option value="WAITING">Menunggu DP</option>
              </select>
            </div>

            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white cursor-pointer"
              >
                <option value="all">Semua Periode</option>
                <option value="month">Bulan Ini</option>
                <option value="quarter">Kuartal Ini</option>
                <option value="year">Tahun Ini</option>
              </select>
            </div>
          </div>
        </div>

        {/* Commission Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Inquiry
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Perusahaan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal Deal
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Transaksi
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Profit
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rate
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Komisi
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.id}</div>
                      <div className="text-xs text-gray-500">{item.pax || 0} pax</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {item.companyName || '-'}
                      </div>
                      <div className="text-xs text-gray-500">{item.picName || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                      {formatCurrency(item.costing?.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-600">
                      {formatCurrency(item.financeReport?.profit)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                        {item.commissionRate || 0}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-blue-600">
                      {formatCurrency(item.commissionAmount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {getStatusBadge(item.commissionStatus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => setSelectedInquiry(item)}
                        className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition"
                      >
                        <Eye className="w-3 h-3" />
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredData.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">Tidak ada data komisi ditemukan</p>
              {(searchTerm || filterStatus !== 'all' || selectedPeriod !== 'all') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterStatus('all');
                    setSelectedPeriod('all');
                  }}
                  className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Reset Filter
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      <CommissionDetailModal inquiry={selectedInquiry} onClose={() => setSelectedInquiry(null)} />
    </div>
  );
};

export default SalesCommissionDashboard;

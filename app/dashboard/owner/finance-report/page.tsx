// app/dashboard/owner/finance-report/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Download,
  Eye,
  CheckSquare,
  Square,
  RefreshCw,
  FileText,
  Calendar,
  User,
  Building,
  TrendingUp,
  TrendingDown,
  MoreVertical,
  FileDown,
  Receipt,
  DollarSign,
  BarChart,
  Archive,
  Percent,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from 'lucide-react';
import FinanceReportStats from '@/components/owner/finance-report/FinanceReportStats';
import FinanceReportDetailModal from '@/components/owner/finance-report/FinanceReportDetailModal';
import BulkArchiveModal from '@/components/owner/finance-report/BulkArchiveModal';
import ProfitLossChart from '@/components/owner/finance-report/ProfitLossChart';
import { toast } from 'sonner';

// Types based on Prisma schema
interface FinanceReport {
  id: string;
  inquiryId: string;
  dpInvoiceUrl: string | null;
  dpReceiptUrl: string | null;
  finalInvoiceUrl: string | null;
  finalReceiptUrl: string | null;
  profit: number;
  loss: number;
  notes: string | null;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  inquiry: {
    id: string;
    companyName: string | null;
    picName: string;
    contact: string;
    email: string | null;
    pax: number | null;
    budgetPerPerson: number | null;
    paymentSummary: string | null;
    sales: {
      id: number;
      fullname: string;
      username: string;
    };
    lead: {
      companyName: string | null;
      picName: string;
      contact: string;
    } | null;
    costing: {
      id: string;
      total: number;
      subtotal: number;
      tax: number;
    } | null;
    paymentStatus: {
      dpPaid: boolean;
      fullyPaid: boolean;
      invoiceUrl: string | null;
    } | null;
    payments: Array<{
      id: string;
      amount: number;
      paymentType: string;
      status: string;
      paymentDate: string;
    }>;
  };
}

interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface Summary {
  totalReports: number;
  totalArchived: number;
  totalActive: number;
  totalProfit: number;
  totalLoss: number;
  netProfit: number;
  profitMargin: number;
}

interface FilterOptions {
  status: 'all' | 'active' | 'archived';
  paymentStatus: 'all' | 'paid' | 'partial' | 'unpaid';
  profitRange: 'all' | 'profit' | 'loss' | 'break_even';
  dateRange: 'all' | 'today' | 'week' | 'month' | 'quarter' | 'year';
}

// Add interface for chart data
interface ChartDataPoint {
  month: string;
  profit: number;
  loss: number;
  netProfit: number;
}

export default function FinanceReportPage() {
  // State management
  const [reports, setReports] = useState<FinanceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showBulkArchive, setShowBulkArchive] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState<FinanceReport | null>(null);

  // Chart data state
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [showChart, setShowChart] = useState(true);
  const [chartRange, setChartRange] = useState<'6months' | '12months' | 'ytd'>('6months');

  // Filters and pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter states
  const [filters, setFilters] = useState<FilterOptions>({
    status: 'all',
    paymentStatus: 'all',
    profitRange: 'all',
    dateRange: 'month',
  });

  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Summary statistics
  const [summary, setSummary] = useState<Summary>({
    totalReports: 0,
    totalArchived: 0,
    totalActive: 0,
    totalProfit: 0,
    totalLoss: 0,
    netProfit: 0,
    profitMargin: 0,
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch finance reports
  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        status: filters.status,
        paymentStatus: filters.paymentStatus,
        profitRange: filters.profitRange,
        dateRange: filters.dateRange,
        sortBy,
        sortOrder,
        search: debouncedSearch,
      });

      const response = await fetch(`/api/owner/finance-report?${params}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch reports: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setReports(data.data.reports);
        setTotalItems(data.data.pagination.totalCount);
        setTotalPages(data.data.pagination.totalPages);
        setSummary(data.data.summary);

        // Set chart data from statistics if available
        if (data.data.summary.monthlyTrends) {
          setChartData(data.data.summary.monthlyTrends);
        }
      } else {
        throw new Error(data.error || 'Failed to fetch reports');
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Gagal memuat laporan keuangan');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, itemsPerPage, filters, sortBy, sortOrder, debouncedSearch]);

  // Fetch chart data separately
  const fetchChartData = useCallback(async () => {
    try {
      const response = await fetch(`/api/owner/finance-report/chart?range=${chartRange}`);

      if (!response.ok) {
        throw new Error('Failed to fetch chart data');
      }

      const data = await response.json();

      if (data.success) {
        setChartData(data.data);
      }
    } catch (error) {
      console.error('Error fetching chart data:', error);
      // Use mock data as fallback
      setChartData(generateMockChartData());
    }
  }, [chartRange]);

  // Initial fetch and on filter change
  useEffect(() => {
    fetchReports();
    if (showChart) {
      fetchChartData();
    }
  }, [fetchReports, showChart, fetchChartData]);

  // Generate mock chart data (fallback)
  const generateMockChartData = (): ChartDataPoint[] => {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ];
    const currentMonth = new Date().getMonth();

    return months.slice(Math.max(0, currentMonth - 5), currentMonth + 1).map((month, index) => ({
      month,
      profit: Math.floor(Math.random() * 50000000) + 20000000,
      loss: Math.floor(Math.random() * 10000000) + 5000000,
      netProfit: Math.floor(Math.random() * 40000000) + 15000000,
    }));
  };

  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fetchReports();
    if (showChart) {
      fetchChartData();
    }
  };

  // Handle report selection
  const handleSelectReport = (reportId: string) => {
    setSelectedReports((prev) =>
      prev.includes(reportId) ? prev.filter((id) => id !== reportId) : [...prev, reportId]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedReports([]);
    } else {
      setSelectedReports(reports.map((r) => r.id));
    }
    setSelectAll(!selectAll);
  };

  // Handle view details
  const handleViewDetails = (report: FinanceReport) => {
    setSelectedReport(report);
    setShowDetailModal(true);
  };

  // Handle archive report
  const handleArchiveReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/owner/finance-report/${reportId}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Laporan berhasil diarsipkan');
        fetchReports();
        setSelectedReports((prev) => prev.filter((id) => id !== reportId));
      } else {
        throw new Error(data.error || 'Failed to archive report');
      }
    } catch (error) {
      console.error('Error archiving report:', error);
      toast.error('Gagal mengarsipkan laporan');
    }
  };

  // Handle unarchive report
  const handleUnarchiveReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/owner/finance-report/${reportId}/unarchive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Laporan berhasil diaktifkan kembali');
        fetchReports();
      } else {
        throw new Error(data.error || 'Failed to unarchive report');
      }
    } catch (error) {
      console.error('Error unarchiving report:', error);
      toast.error('Gagal mengaktifkan laporan');
    }
  };

  // Handle bulk archive
  const handleBulkArchive = async () => {
    if (selectedReports.length === 0) {
      toast.error('Pilih setidaknya satu laporan');
      return;
    }

    try {
      const response = await fetch('/api/owner/finance-report/bulk-archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportIds: selectedReports,
          archive: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Berhasil mengarsipkan ${data.data.processed} laporan`);
        fetchReports();
        setSelectedReports([]);
        setSelectAll(false);
        setShowBulkArchive(false);
      } else {
        throw new Error(data.error || 'Failed to archive reports');
      }
    } catch (error) {
      console.error('Error processing bulk archive:', error);
      toast.error('Gagal memproses arsip bulk');
    }
  };

  // Handle bulk unarchive
  const handleBulkUnarchive = async () => {
    if (selectedReports.length === 0) {
      toast.error('Pilih setidaknya satu laporan');
      return;
    }

    try {
      const response = await fetch('/api/owner/finance-report/bulk-archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportIds: selectedReports,
          archive: false,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Berhasil mengaktifkan ${data.data.processed} laporan`);
        fetchReports();
        setSelectedReports([]);
        setSelectAll(false);
        setShowBulkArchive(false);
      } else {
        throw new Error(data.error || 'Failed to unarchive reports');
      }
    } catch (error) {
      console.error('Error processing bulk unarchive:', error);
      toast.error('Gagal memproses aktivasi bulk');
    }
  };

  // Handle export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const params = new URLSearchParams({
        format,
        ...Object.entries(filters).reduce((acc, [key, value]) => {
          if (value !== 'all') acc[key] = value;
          return acc;
        }, {} as any),
      });

      const response = await fetch(`/api/owner/finance-report/export?${params}`);

      if (!response.ok) {
        throw new Error('Failed to export');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `finance_reports_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`Data berhasil diexport ke ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Gagal mengexport data');
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get profit/loss badge
  const getProfitBadge = (profit: number, loss: number) => {
    const net = profit - loss;

    if (net > 0) {
      return {
        color: 'bg-green-100 text-green-800 border-green-200',
        text: `Profit: ${formatCurrency(net)}`,
        icon: <TrendingUpIcon className="w-3 h-3 mr-1" />,
      };
    } else if (net < 0) {
      return {
        color: 'bg-red-100 text-red-800 border-red-200',
        text: `Loss: ${formatCurrency(Math.abs(net))}`,
        icon: <TrendingDownIcon className="w-3 h-3 mr-1" />,
      };
    } else {
      return {
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        text: 'Break Even',
        icon: <BarChart className="w-3 h-3 mr-1" />,
      };
    }
  };

  // Get payment status badge
  const getPaymentBadge = (report: FinanceReport) => {
    const paymentStatus = report.inquiry.paymentStatus;
    const payments = report.inquiry.payments;

    if (paymentStatus?.fullyPaid) {
      return {
        color: 'bg-green-100 text-green-800 border-green-200',
        text: 'Lunas',
        icon: <CheckCircle className="w-3 h-3 mr-1" />,
      };
    } else if (paymentStatus?.dpPaid) {
      return {
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        text: 'DP Terbayar',
        icon: <Clock className="w-3 h-3 mr-1" />,
      };
    } else if (payments.length > 0) {
      return {
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        text: 'Partial',
        icon: <Percent className="w-3 h-3 mr-1" />,
      };
    } else {
      return {
        color: 'bg-red-100 text-red-800 border-red-200',
        text: 'Belum Bayar',
        icon: <XCircle className="w-3 h-3 mr-1" />,
      };
    }
  };

  // Loading state
  if (loading && reports.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto">
          <div className="relative mx-auto w-20 h-20 mb-6">
            <div className="absolute inset-0 border-4 border-emerald-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-emerald-600 rounded-full animate-spin"></div>
            <BarChart className="w-8 h-8 text-emerald-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Memuat Laporan Keuangan</h3>
          <p className="text-gray-600">Mengambil data laporan keuangan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Header */}
        <header className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl shadow-md flex-shrink-0">
                <BarChart className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                  Laporan Keuangan
                </h1>
                <p className="text-gray-500 mt-1 flex items-center gap-2 text-sm sm:text-base">
                  <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="truncate">Monitoring profit & loss per inquiry</span>
                </p>
                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 flex-shrink-0" />
                  <span>
                    Net Profit: {formatCurrency(summary.netProfit)} (
                    {summary.profitMargin.toFixed(1)}%)
                  </span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {selectedReports.length > 0 && (
                <button
                  onClick={() => setShowBulkArchive(true)}
                  className="px-3 sm:px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 font-semibold transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                >
                  <Archive className="w-4 h-4" />
                  <span className="hidden sm:inline">Aksi Bulk ({selectedReports.length})</span>
                  <span className="sm:hidden">Bulk</span>
                </button>
              )}

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-2 sm:px-4 sm:py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow-md disabled:opacity-50 flex items-center justify-center"
                title="Refresh data"
              >
                <RefreshCw
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline ml-2 font-medium text-sm">Refresh</span>
              </button>

              <div className="relative group">
                <button
                  onClick={() => handleExport('csv')}
                  className="p-2 sm:px-4 sm:py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center"
                  title="Export data"
                >
                  <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden sm:inline ml-2 font-medium text-sm">Export</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                  <button
                    onClick={() => handleExport('csv')}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-t-lg flex items-center gap-2"
                  >
                    <FileDown className="w-4 h-4" />
                    Export ke CSV
                  </button>
                  <button
                    onClick={() => handleExport('json')}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-b-lg flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    Export ke JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Statistics Cards */}
        <FinanceReportStats />

        {/* Profit/Loss Chart Section */}
        {showChart && chartData.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Trend Profit & Loss</h2>
                <p className="text-sm text-gray-500">
                  Perkembangan profit dan loss dalam periode tertentu
                </p>
              </div>
              <div className="flex items-center gap-2 mt-3 sm:mt-0">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setChartRange('6months')}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      chartRange === '6months'
                        ? 'bg-white text-emerald-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    6 Bulan
                  </button>
                  <button
                    onClick={() => setChartRange('12months')}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      chartRange === '12months'
                        ? 'bg-white text-emerald-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    12 Bulan
                  </button>
                  <button
                    onClick={() => setChartRange('ytd')}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      chartRange === 'ytd'
                        ? 'bg-white text-emerald-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    YTD
                  </button>
                </div>
                <button
                  onClick={() => setShowChart(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                  title="Sembunyikan chart"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="h-80">
              <ProfitLossChart data={chartData} />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Profit</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Loss</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Net Profit</span>
              </div>
            </div>
          </div>
        )}

        {/* Show Chart Button (when hidden) */}
        {!showChart && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Chart Profit & Loss</h3>
                <p className="text-sm text-gray-500">Tampilkan visualisasi trend keuangan</p>
              </div>
              <button
                onClick={() => setShowChart(true)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium flex items-center gap-2"
              >
                <BarChart className="w-4 h-4" />
                Tampilkan Chart
              </button>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search Bar */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari perusahaan, PIC, atau ID inquiry..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all"
            >
              <Filter className="w-5 h-5" />
              <span>Filter</span>
              {showFilters ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status Laporan
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="all">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="archived">Diarsipkan</option>
                  </select>
                </div>

                {/* Payment Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status Pembayaran
                  </label>
                  <select
                    value={filters.paymentStatus}
                    onChange={(e) =>
                      setFilters({ ...filters, paymentStatus: e.target.value as any })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="all">Semua Status</option>
                    <option value="paid">Lunas</option>
                    <option value="partial">Partial</option>
                    <option value="unpaid">Belum Bayar</option>
                  </select>
                </div>

                {/* Profit/Loss Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profit & Loss
                  </label>
                  <select
                    value={filters.profitRange}
                    onChange={(e) => setFilters({ ...filters, profitRange: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="all">Semua</option>
                    <option value="profit">Profit</option>
                    <option value="loss">Loss</option>
                    <option value="break_even">Break Even</option>
                  </select>
                </div>

                {/* Date Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Periode Waktu
                  </label>
                  <select
                    value={filters.dateRange}
                    onChange={(e) => setFilters({ ...filters, dateRange: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="all">Semua Waktu</option>
                    <option value="today">Hari Ini</option>
                    <option value="week">7 Hari Terakhir</option>
                    <option value="month">Bulan Ini</option>
                    <option value="quarter">Kuartal Ini</option>
                    <option value="year">Tahun Ini</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Urutkan Berdasarkan
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="createdAt">Tanggal Buat</option>
                    <option value="updatedAt">Tanggal Update</option>
                    <option value="profit">Profit</option>
                    <option value="loss">Loss</option>
                    <option value="inquiry.companyName">Nama Perusahaan</option>
                  </select>
                </div>

                {/* Sort Order */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Urutan</label>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="desc">Terbaru ke Terlama</option>
                    <option value="asc">Terlama ke Terbaru</option>
                  </select>
                </div>

                {/* Items per page */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Items per Halaman
                  </label>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(parseInt(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="10">10 items</option>
                    <option value="25">25 items</option>
                    <option value="50">50 items</option>
                    <option value="100">100 items</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Reports Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Table Header with Bulk Selection */}
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handleSelectAll}
                className="p-1 hover:bg-gray-200 rounded transition-colors"
                title={selectAll ? 'Unselect all' : 'Select all'}
              >
                {selectAll ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <span className="text-sm text-gray-600">
                {selectedReports.length} terpilih dari {totalItems} total
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                Halaman {currentPage} dari {totalPages}
              </span>
            </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                    &nbsp;
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Perusahaan & PIC
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Financial Details
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dokumen
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 sm:px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <BarChart className="w-12 h-12 text-emerald-400 mb-4" />
                        <p className="text-gray-600 font-medium">Tidak ada laporan keuangan</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {searchQuery
                            ? 'Coba ubah pencarian Anda'
                            : 'Mulai buat laporan pertama Anda'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  reports.map((report) => {
                    const profitBadge = getProfitBadge(report.profit, report.loss);
                    const paymentBadge = getPaymentBadge(report);

                    return (
                      <tr
                        key={report.id}
                        className={`hover:bg-gray-50 transition-colors ${
                          selectedReports.includes(report.id) ? 'bg-blue-50' : ''
                        } ${report.archived ? 'opacity-75' : ''}`}
                      >
                        {/* Checkbox */}
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleSelectReport(report.id)}
                            className="p-1 hover:bg-gray-200 rounded transition-colors"
                          >
                            {selectedReports.includes(report.id) ? (
                              <CheckSquare className="w-5 h-5 text-emerald-600" />
                            ) : (
                              <Square className="w-5 h-5 text-gray-400" />
                            )}
                          </button>
                        </td>

                        {/* Company & PIC */}
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                              {report.inquiry.lead?.companyName?.charAt(0) ||
                                report.inquiry.companyName?.charAt(0) ||
                                'C'}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {report.inquiry.lead?.companyName ||
                                  report.inquiry.companyName ||
                                  'N/A'}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <User className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                <p className="text-xs text-gray-500 truncate">
                                  {report.inquiry.lead?.picName || report.inquiry.picName}
                                </p>
                              </div>
                              <p className="text-xs text-gray-500 truncate">
                                {report.inquiry.lead?.contact || report.inquiry.contact}
                              </p>
                              {report.inquiry.pax && (
                                <div className="flex items-center gap-1 mt-1">
                                  <User className="w-3 h-3 text-gray-400" />
                                  <span className="text-xs text-gray-500">
                                    {report.inquiry.pax} pax
                                  </span>
                                </div>
                              )}
                              {report.inquiry.costing && (
                                <div className="mt-1">
                                  <span className="text-xs text-gray-500">
                                    Total: {formatCurrency(report.inquiry.costing.total)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Financial Details */}
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${profitBadge.color}`}
                              >
                                {profitBadge.icon}
                                {profitBadge.text}
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-500">Profit:</span>
                                <span className="text-green-600 font-medium">
                                  {formatCurrency(report.profit)}
                                </span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-500">Loss:</span>
                                <span className="text-red-600 font-medium">
                                  {formatCurrency(report.loss)}
                                </span>
                              </div>
                              <div className="flex justify-between text-xs font-semibold">
                                <span className="text-gray-700">Net:</span>
                                <span
                                  className={
                                    report.profit - report.loss >= 0
                                      ? 'text-green-700'
                                      : 'text-red-700'
                                  }
                                >
                                  {formatCurrency(report.profit - report.loss)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="space-y-2">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${paymentBadge.color}`}
                            >
                              {paymentBadge.icon}
                              {paymentBadge.text}
                            </span>
                            {report.archived ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                                <Archive className="w-3 h-3 mr-1" />
                                Diarsipkan
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Aktif
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Documents */}
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="space-y-2">
                            <div className="flex items-center gap-1">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <div className="text-xs">
                                {report.dpInvoiceUrl && (
                                  <span className="text-green-600">DP Invoice ✓</span>
                                )}
                                {report.dpReceiptUrl && (
                                  <span className="text-green-600 ml-2">DP Receipt ✓</span>
                                )}
                                {report.finalInvoiceUrl && (
                                  <span className="text-blue-600 ml-2">Final Invoice ✓</span>
                                )}
                                {report.finalReceiptUrl && (
                                  <span className="text-blue-600 ml-2">Final Receipt ✓</span>
                                )}
                              </div>
                            </div>
                            <div className="text-xs text-gray-500">
                              {report.notes && (
                                <p className="truncate max-w-xs" title={report.notes}>
                                  📝 {report.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Dates */}
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-gray-400" />
                              <span className="text-sm text-gray-900">
                                {new Date(report.createdAt).toLocaleDateString('id-ID')}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500">
                              Dibuat:{' '}
                              {new Date(report.createdAt).toLocaleTimeString('id-ID', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                            <p className="text-xs text-gray-500">
                              Update: {new Date(report.updatedAt).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewDetails(report)}
                              className="p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {report.archived ? (
                              <button
                                onClick={() => handleUnarchiveReport(report.id)}
                                className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all"
                                title="Unarchive report"
                              >
                                <Archive className="w-4 h-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleArchiveReport(report.id)}
                                className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                                title="Archive report"
                              >
                                <Archive className="w-4 h-4" />
                              </button>
                            )}

                            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 sm:px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-sm text-gray-700">
                  Menampilkan{' '}
                  <span className="font-medium">
                    {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}
                  </span>{' '}
                  sampai{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * itemsPerPage, totalItems)}
                  </span>{' '}
                  dari <span className="font-medium">{totalItems}</span> hasil
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sebelumnya
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 rounded-lg text-sm font-medium ${
                            currentPage === pageNum
                              ? 'bg-emerald-600 text-white'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showDetailModal && selectedReport && (
        <FinanceReportDetailModal
          report={selectedReport}
          onClose={() => setShowDetailModal(false)}
          onArchive={handleArchiveReport}
          onUnarchive={handleUnarchiveReport}
          formatCurrency={formatCurrency}
        />
      )}

      {showBulkArchive && (
        <BulkArchiveModal
          selectedCount={selectedReports.length}
          onClose={() => setShowBulkArchive(false)}
          onArchive={handleBulkArchive}
          onUnarchive={handleBulkUnarchive}
        />
      )}
    </div>
  );
}

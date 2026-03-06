// app/dashboard/owner/approval-payment/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
  DollarSign,
  FileText,
  CreditCard,
  Calendar,
  User,
  Building,
  TrendingUp,
  TrendingDown,
  MoreVertical,
  ArrowUpDown,
  FileDown,
  BarChart3,
  Shield,
  Loader2,
  Activity,
} from 'lucide-react';
import ApprovalPaymentStats from '@/components/owner/approval-payment/ApprovalPaymentStats';
import ApprovalPaymentModal from '@/components/owner/approval-payment/ApprovalPaymentModal';
import BulkActionsModal from '@/components/owner/approval-payment/BulkActionModal';
import { toast } from 'sonner';

// Types
interface Payment {
  id: string;
  inquiryId: string;
  amount: number;
  paymentType: 'DP' | 'PELUNASAN' | 'TERMIN';
  paymentDate: string;
  dueDate: string | null;
  overdueDays: number | null;
  status: string;
  statusBadge: string;
  priority: 'high' | 'medium' | 'low';
  proofUrl: string;
  receiptUrl: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  method: string;
  title: string;
  notes: string;
  verifiedBy: number | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  inquiry: {
    id: string;
    companyName: string;
    picName: string;
    contact: string;
    sales: {
      id: number;
      fullname: string;
      username: string;
    };
    costing: {
      id: string;
      total: number;
      subtotal: number;
      tax: number;
    } | null;
    paymentStatus: any;
    totalInquiryAmount: number;
  };
  verifier: {
    id: number;
    fullname: string;
  } | null;
  invoiceUrl: string;
  canApprove: boolean;
  canReject: boolean;
  daysAgo: number;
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
  totalPending: number;
  totalAmountPending: {
    _sum: {
      amount: number;
    };
  };
  dpCount: number;
  pelunasanCount: number;
  terminCount: number;
}

interface Filters {
  currentFilter: string;
  currentStatus: string;
  currentSort: string;
  searchQuery: string;
}

export default function ApprovalPaymentPage() {
  const router = useRouter();

  // State management
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Filters and pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter states
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('UPLOADED');
  const [sortBy, setSortBy] = useState('paymentDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Summary statistics
  const [summary, setSummary] = useState<Summary>({
    totalPending: 0,
    totalAmountPending: { _sum: { amount: 0 } },
    dpCount: 0,
    pelunasanCount: 0,
    terminCount: 0,
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch payments data
  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        filter: filterType,
        status: filterStatus,
        sortBy,
        sortOrder,
        search: debouncedSearch,
      });

      // FIXED: Use correct base endpoint
      const response = await fetch(`/api/owner/approval-payment?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch payments');
      }

      const data = await response.json();

      if (data.success) {
        setPayments(data.data.payments);
        setTotalItems(data.data.pagination.totalCount);
        setTotalPages(data.data.pagination.totalPages);
        setSummary(data.data.summary);
      } else {
        throw new Error(data.error || 'Failed to fetch payments');
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Gagal memuat data pembayaran');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, itemsPerPage, filterType, filterStatus, sortBy, sortOrder, debouncedSearch]);

  // Initial fetch and on filter change
  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fetchPayments();
  };

  // Handle payment selection
  const handleSelectPayment = (paymentId: string) => {
    setSelectedPayments((prev) =>
      prev.includes(paymentId) ? prev.filter((id) => id !== paymentId) : [...prev, paymentId]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedPayments([]);
    } else {
      setSelectedPayments(payments.map((p) => p.id));
    }
    setSelectAll(!selectAll);
  };

  // Handle view details
  const handleViewDetails = (payment: Payment) => {
    setSelectedPayment(payment);
    setShowDetailModal(true);
  };

  // Handle approve payment
  const handleApprovePayment = async (paymentId: string) => {
    try {
      // In a real app, you would get adminId from session
      const adminId = 1; // Replace with actual admin ID from session

      const response = await fetch(`/api/owner/approval-payment/${paymentId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Pembayaran berhasil disetujui');
        fetchPayments();
        setSelectedPayments((prev) => prev.filter((id) => id !== paymentId));
      } else {
        throw new Error(data.error || 'Failed to approve payment');
      }
    } catch (error) {
      console.error('Error approving payment:', error);
      toast.error('Gagal menyetujui pembayaran');
    }
  };

  // Handle reject payment
  const handleRejectPayment = async (paymentId: string, reason: string) => {
    try {
      const adminId = 1; // Replace with actual admin ID from session

      const response = await fetch(`/api/owner/approval-payment/${paymentId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId, reason }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Pembayaran berhasil ditolak');
        fetchPayments();
        setSelectedPayments((prev) => prev.filter((id) => id !== paymentId));
      } else {
        throw new Error(data.error || 'Failed to reject payment');
      }
    } catch (error) {
      console.error('Error rejecting payment:', error);
      toast.error('Gagal menolak pembayaran');
    }
  };

  // Handle bulk actions
  const handleBulkAction = async (action: 'approve' | 'reject', reason?: string) => {
    if (selectedPayments.length === 0) {
      toast.error('Pilih setidaknya satu pembayaran');
      return;
    }

    try {
      const adminId = 1; // Replace with actual admin ID from session

      const response = await fetch('/api/owner/approval-payment/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          paymentIds: selectedPayments,
          adminId,
          reason,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(
          `Berhasil ${action === 'approve' ? 'menyetujui' : 'menolak'} ${data.data.summary.totalProcessed} pembayaran`
        );
        fetchPayments();
        setSelectedPayments([]);
        setSelectAll(false);
        setShowBulkActions(false);
      } else {
        throw new Error(data.error || 'Failed to process bulk action');
      }
    } catch (error) {
      console.error('Error processing bulk action:', error);
      toast.error('Gagal memproses aksi bulk');
    }
  };

  // Handle export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const params = new URLSearchParams({
        format,
        status: filterStatus,
      });

      if (filterType !== 'all') {
        params.append('filter', filterType);
      }

      const response = await fetch(`/api/owner/approval-payment/export?${params}`);

      if (!response.ok) {
        throw new Error('Failed to export');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payment_approvals_${new Date().toISOString().split('T')[0]}.${format}`;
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

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UPLOADED':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'VERIFIED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'REJECTED':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'PENDING':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get priority badge color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get payment type icon
  const getPaymentTypeIcon = (type: string) => {
    switch (type) {
      case 'DP':
        return <DollarSign className="w-4 h-4 text-purple-600" />;
      case 'PELUNASAN':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'TERMIN':
        return <CreditCard className="w-4 h-4 text-blue-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  // Main Loading State Handled in Table Body

  return (
    <div className="min-h-screen bg-[#f8fbff]">
      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-2 border-b border-slate-200">
          <div className="flex items-center gap-5">
            <div className="p-3.5 bg-indigo-600 rounded-2xl shadow-indigo-100 shadow-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Payment Approvals
              </h1>
              <div className="flex items-center gap-4 mt-1.5">
                <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg">
                  <Clock className="w-3.5 h-3.5" />
                  {summary.totalPending} Pending
                </span>
                <span className="text-xs flex items-center gap-1.5 text-slate-400 font-medium">
                  <Activity className="w-3.5 h-3.5" />
                  Sync: Live
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedPayments.length > 0 && (
              <button
                onClick={() => setShowBulkActions(true)}
                className="px-5 py-3 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all shadow-lg shadow-amber-100 font-black text-xs uppercase tracking-widest flex items-center gap-2"
              >
                <CheckSquare className="w-4 h-4" />
                Bulk Actions ({selectedPayments.length})
              </button>
            )}

            <button
              onClick={handleRefresh}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm group"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'}`} />
            </button>

            <button
              onClick={() => handleExport('csv')}
              className="flex items-center gap-2.5 px-5 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 font-bold text-sm"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <ApprovalPaymentStats />

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search Bar */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari perusahaan, PIC, atau judul pembayaran..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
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
                {/* Payment Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipe Pembayaran
                  </label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="all">Semua Tipe</option>
                    <option value="DP">DP (Down Payment)</option>
                    <option value="PELUNASAN">Pelunasan</option>
                    <option value="TERMIN">Termin</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="UPLOADED">Menunggu Verifikasi</option>
                    <option value="PENDING">Belum Dibayar</option>
                    <option value="VERIFIED">Terverifikasi</option>
                    <option value="REJECTED">Ditolak</option>
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Urutkan Berdasarkan
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="paymentDate">Tanggal Pembayaran</option>
                    <option value="amount">Jumlah</option>
                    <option value="createdAt">Tanggal Upload</option>
                    <option value="dueDate">Tanggal Jatuh Tempo</option>
                  </select>
                </div>

                {/* Sort Order */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Urutan</label>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="desc">Terbaru ke Terlama</option>
                    <option value="asc">Terlama ke Terbaru</option>
                  </select>
                </div>
              </div>

              {/* Items per page */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Items per Halaman
                </label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="w-full sm:w-48 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="5">5 items</option>
                  <option value="10">10 items</option>
                  <option value="25">25 items</option>
                  <option value="50">50 items</option>
                </select>
              </div>
            </div>
          )}
        </div>

      {/* Data Section */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl shadow-slate-200/40 overflow-hidden">
        {/* Table Header Controls */}
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm">
              <button
                onClick={handleSelectAll}
                className="transition-transform active:scale-90"
              >
                {selectAll ? (
                  <CheckSquare className="w-5 h-5 text-indigo-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-300" />
                )}
              </button>
              <span className="text-[13px] font-bold text-slate-600">
                {selectedPayments.length} selected
              </span>
            </div>
            
            <div className="h-8 w-[1px] bg-slate-200 hidden md:block" />
            
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-slate-400 uppercase tracking-widest">
                Displaying {payments.length} of {totalItems}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(parseInt(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            >
              <option value="10">10 per page</option>
              <option value="25">25 per page</option>
              <option value="50">50 per page</option>
            </select>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/30">
                <th className="pl-8 pr-4 py-5 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] w-12">
                  ID
                </th>
                <th className="px-6 py-5 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Client Details
                </th>
                <th className="px-6 py-5 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Payment Breakdown
                </th>
                <th className="px-6 py-5 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Status
                </th>
                <th className="px-6 py-5 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Timeline
                </th>
                <th className="px-6 py-5 text-right text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] pr-8">
                  Operations
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && payments.length === 0 ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="pl-8 pr-4 py-8"><div className="w-6 h-6 bg-slate-100 rounded-lg" /></td>
                    <td className="px-6 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-2xl" />
                        <div className="space-y-2">
                          <div className="h-4 w-32 bg-slate-100 rounded" />
                          <div className="h-3 w-20 bg-slate-50 rounded" />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-8"><div className="h-10 w-40 bg-slate-100 rounded-xl" /></td>
                    <td className="px-6 py-8"><div className="h-8 w-24 bg-slate-100 rounded-lg" /></td>
                    <td className="px-6 py-8"><div className="h-10 w-32 bg-slate-100 rounded-lg" /></td>
                    <td className="px-6 py-8 pr-8"><div className="h-12 w-28 bg-slate-100 rounded-xl ml-auto" /></td>
                  </tr>
                ))
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-32 px-8">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="w-20 h-20 bg-slate-50 rounded-[32px] flex items-center justify-center mb-6">
                        <Shield className="w-10 h-10 text-slate-200" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">No pending approvals</h3>
                      <p className="text-slate-500 max-w-xs mx-auto text-sm leading-relaxed">
                        All payments have been processed. Great job keeping the workflow moving!
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className={`group hover:bg-slate-50/50 transition-all duration-300 ${
                      selectedPayments.includes(payment.id) ? 'bg-indigo-50/30' : ''
                    }`}
                  >
                    <td className="pl-8 pr-4 py-8">
                      <button
                        onClick={() => handleSelectPayment(payment.id)}
                        className="transition-transform active:scale-90"
                      >
                        {selectedPayments.includes(payment.id) ? (
                          <CheckSquare className="w-6 h-6 text-indigo-600" />
                        ) : (
                          <Square className="w-6 h-6 text-slate-200 group-hover:text-slate-300" />
                        )}
                      </button>
                    </td>

                    <td className="px-6 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center text-white text-lg font-black shadow-lg shadow-slate-200 ring-4 ring-white">
                          {payment.inquiry.companyName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-[15px] font-black text-slate-900 leading-tight mb-1">
                            {payment.inquiry.companyName}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-wide">
                              PIC: {payment.inquiry.picName}
                            </span>
                            <span className="text-[11px] font-medium text-slate-400">
                              {payment.inquiry.sales.fullname}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-8">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          {getPaymentTypeIcon(payment.paymentType)}
                          <span className="text-[12px] font-black text-slate-500 uppercase tracking-tighter">
                            {payment.paymentType}
                          </span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${getPriorityColor(payment.priority)}`}>
                            {payment.priority.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xl font-black text-slate-900 tabular-nums">
                          {formatCurrency(payment.amount)}
                        </p>
                        <p className="text-[11px] font-medium text-slate-400">
                          Invoice Total: {formatCurrency(payment.inquiry.totalInquiryAmount)}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-8">
                      <div className="space-y-2">
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider border ${getStatusColor(payment.status)}`}>
                          {payment.statusBadge}
                        </span>
                        {payment.overdueDays && payment.overdueDays > 0 && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 rounded-lg border border-rose-100 w-fit">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                            <span className="text-[10px] font-black text-rose-600 uppercase">
                              {payment.overdueDays} Days Overdue
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-8">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-600 font-bold text-[13px]">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {new Date(payment.paymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                          <Clock className="w-3.5 h-3.5" />
                          Uploaded {payment.daysAgo}d ago
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-8 pr-8">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewDetails(payment)}
                          className="p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm hover:shadow-indigo-100/50"
                        >
                          <Eye className="w-5 h-5" />
                        </button>

                        {payment.canApprove && (
                          <button
                            onClick={() => handleApprovePayment(payment.id)}
                            className="p-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 active:scale-95"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                        )}

                        {payment.canReject && (
                          <button
                            onClick={() => {
                              const reason = prompt('Reason for rejection:');
                              if (reason) handleRejectPayment(payment.id, reason);
                            }}
                            className="p-3 bg-rose-500 text-white rounded-xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-100 active:scale-95"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        )}
                        
                        <div className="h-10 w-[1px] bg-slate-100 mx-1" />
                        
                        <button className="p-3 text-slate-400 hover:text-slate-600 transition-colors">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Executive Pagination */}
        {totalPages > 1 && (
          <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <p className="text-sm font-medium text-slate-500">
                Displaying <span className="text-slate-900 font-bold">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-slate-900 font-bold">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of <span className="text-slate-900 font-bold">{totalItems}</span> entries
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-[13px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
                >
                  <ChevronDown className="w-4 h-4 rotate-90" />
                  Prev
                </button>

                <div className="flex items-center gap-2 px-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) pageNum = i + 1;
                    else if (currentPage <= 3) pageNum = i + 1;
                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                    else pageNum = currentPage - 2 + i;

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-10 h-10 rounded-xl text-[13px] font-black transition-all ${
                          currentPage === pageNum
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50'
                            : 'bg-white border border-slate-200 text-slate-500 hover:border-indigo-200 hover:text-indigo-600 shadow-sm'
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
                  className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-[13px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
                >
                  Next
                  <ChevronDown className="w-4 h-4 -rotate-90" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>

      {/* Modals */}
      {showDetailModal && selectedPayment && (
        <ApprovalPaymentModal
          payment={selectedPayment}
          onClose={() => setShowDetailModal(false)}
          onApprove={handleApprovePayment}
          onReject={handleRejectPayment}
          formatCurrency={formatCurrency}
        />
      )}

      {showBulkActions && (
        <BulkActionsModal
          selectedCount={selectedPayments.length}
          onClose={() => setShowBulkActions(false)}
          onApprove={() => handleBulkAction('approve')}
          onReject={(reason) => handleBulkAction('reject', reason)}
        />
      )}
    </div>
  );
}

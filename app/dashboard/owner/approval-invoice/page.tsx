// app/dashboard/owner/approval-invoice/page.tsx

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
  FileText,
  Calendar,
  User,
  MoreVertical,
  FileDown,
  Receipt,
  Send,
  Users,
} from 'lucide-react';
import InvoiceStats from '@/components/owner/approval-invoice/InvoiceStats';
import InvoiceDetailModal from '@/components/owner/approval-invoice/InvoiceDetailModal';
import BulkInvoiceActionsModal from '@/components/owner/approval-invoice/BulkInvoiceActionsModal';
import { toast } from 'sonner';

// Types
interface Invoice {
  id: string;
  inquiryId: string;
  consultantId: number;
  salesId: number;
  adminId: number;
  status:
    | 'SENT'
    | 'WAITING_OWNER_APPROVAL'
    | 'APPROVED_BY_OWNER'
    | 'ONPROGRESS'
    | 'DONE'
    | 'CANCELLED';
  notes: string | null;
  assignedAt: string;
  updatedAt: string;
  isComplete: boolean;
  calculatedGrandTotal: number | null;
  calculatedPricePerPax: number | null;
  admin: {
    id: number;
    fullname: string;
    username: string;
  };
  consultant: {
    id: number;
    fullname: string;
    username: string;
  };
  inquiry: {
    id: string;
    companyName: string | null;
    picName: string;
    contact: string;
    email: string | null;
    pax: number | null;
    statusInquiry: string | null;
    lead: {
      companyName: string | null;
      picName: string;
      contact: string;
    } | null;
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
      items: Array<{
        id: string;
        itemType: string;
        title: string;
        description: string | null;
        qty: number;
        price: number;
        unit: string | null;
      }>;
    } | null;
    paymentStatus: {
      dpPaid: boolean;
      fullyPaid: boolean;
      invoiceRequest: boolean;
      invoiceUrl: string | null;
    } | null;
    financeReport: {
      id: string;
      dpInvoiceUrl: string | null;
      finalInvoiceUrl: string | null;
    } | null;
  };
  sales: {
    id: number;
    fullname: string;
    username: string;
  };
  priority: 'high' | 'medium' | 'low';
  daysAgo: number;
  statusBadge: string;
  canApprove: boolean;
  canReject: boolean;
  canReview: boolean;
  totalAmount: number;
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
  totalInProgress: number;
  totalCompleted: number;
  totalCancelled: number;
  totalAmountPending: number;
}

interface Filters {
  currentFilter: string;
  currentStatus: string;
  currentSort: string;
  searchQuery: string;
}

export default function ApprovalInvoicePage() {
  const router = useRouter();

  // State management
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Filters and pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter states
  const [filterStatus, setFilterStatus] = useState('WAITING_OWNER_APPROVAL');
  const [filterPriority, setFilterPriority] = useState('all');
  const [sortBy, setSortBy] = useState('assignedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Summary statistics
  const [summary, setSummary] = useState<Summary>({
    totalPending: 0,
    totalInProgress: 0,
    totalCompleted: 0,
    totalCancelled: 0,
    totalAmountPending: 0,
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch invoices data
  // Di komponen Anda - perbaikan fetchInvoices

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        status: filterStatus,
        // Hapus priority karena tidak ada di schema
        sortBy,
        sortOrder,
        search: debouncedSearch,
      });

      // Jika filterStatus 'ALL', kirim empty string agar API menggunakan default
      if (filterStatus === 'ALL') {
        params.set('status', '');
      }

      const response = await fetch(`/api/owner/approval-invoice/pending?${params}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Response error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`Failed to fetch invoices: ${response.status}`);
      }

      const data = await response.json();
      console.log('Invoices API response:', data);

      if (data.success) {
        setInvoices(data.data.invoices);
        setTotalItems(data.data.pagination.totalCount);
        setTotalPages(data.data.pagination.totalPages);
        setSummary(data.data.summary);
      } else {
        throw new Error(data.error || 'Failed to fetch invoices');
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast.error('Gagal memuat data invoice');
      // Optionally set fallback data
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage, itemsPerPage, filterStatus, sortBy, sortOrder, debouncedSearch]); // Hapus filterPriority

  // Initial fetch and on filter change
  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fetchInvoices();
  };

  // Handle invoice selection
  const handleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoices((prev) =>
      prev.includes(invoiceId) ? prev.filter((id) => id !== invoiceId) : [...prev, invoiceId]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedInvoices([]);
    } else {
      setSelectedInvoices(invoices.map((i) => i.id));
    }
    setSelectAll(!selectAll);
  };

  // Handle view details
  const handleViewDetails = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowDetailModal(true);
  };

  // Handle approve invoice
  const handleApproveInvoice = async (invoiceId: string) => {
    try {
      // In a real app, you would get adminId from session
      const adminId = 1; // Replace with actual admin ID from session

      const response = await fetch(`/api/owner/approval-invoice/${invoiceId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Invoice berhasil disetujui');
        fetchInvoices();
        setSelectedInvoices((prev) => prev.filter((id) => id !== invoiceId));
      } else {
        throw new Error(data.error || 'Failed to approve invoice');
      }
    } catch (error) {
      console.error('Error approving invoice:', error);
      toast.error('Gagal menyetujui invoice');
    }
  };

  // Handle reject invoice
  const handleRejectInvoice = async (invoiceId: string, reason: string) => {
    try {
      const adminId = 1; // Replace with actual admin ID from session

      const response = await fetch(`/api/owner/approval-invoice/${invoiceId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId, reason }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Invoice berhasil ditolak');
        fetchInvoices();
        setSelectedInvoices((prev) => prev.filter((id) => id !== invoiceId));
      } else {
        throw new Error(data.error || 'Failed to reject invoice');
      }
    } catch (error) {
      console.error('Error rejecting invoice:', error);
      toast.error('Gagal menolak invoice');
    }
  };

  // Handle send for review
  const handleSendForReview = async (invoiceId: string) => {
    try {
      const adminId = 1; // Replace with actual admin ID from session

      const response = await fetch(`/api/owner/approval-invoice/${invoiceId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Invoice dikirim untuk review');
        fetchInvoices();
      } else {
        throw new Error(data.error || 'Failed to send for review');
      }
    } catch (error) {
      console.error('Error sending for review:', error);
      toast.error('Gagal mengirim untuk review');
    }
  };

  // Handle bulk actions
  const handleBulkAction = async (action: 'approve' | 'reject' | 'review', reason?: string) => {
    if (selectedInvoices.length === 0) {
      toast.error('Pilih setidaknya satu invoice');
      return;
    }

    try {
      const adminId = 1; // Replace with actual admin ID from session

      const response = await fetch('/api/owner/approval-invoice/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          invoiceIds: selectedInvoices,
          adminId,
          reason,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const actionText =
          action === 'approve' ? 'menyetujui' : action === 'reject' ? 'menolak' : 'mengirim review';
        toast.success(`Berhasil ${actionText} ${data.data.summary.totalProcessed} invoice`);
        fetchInvoices();
        setSelectedInvoices([]);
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

      if (filterPriority !== 'all') {
        params.append('priority', filterPriority);
      }

      const response = await fetch(`/api/owner/approval-invoice/export?${params}`);

      if (!response.ok) {
        throw new Error('Failed to export');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice_approvals_${new Date().toISOString().split('T')[0]}.${format}`;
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
  const formatCurrency = (amount: number | null) => {
    if (!amount) return 'Rp0';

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
      case 'SENT':
      case 'WAITING_OWNER_APPROVAL':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'APPROVED_BY_OWNER':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'ONPROGRESS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'DONE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get status badge text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'SENT':
        return 'Menunggu Review';
      case 'WAITING_OWNER_APPROVAL':
        return 'Persetujuan Owner';
      case 'APPROVED_BY_OWNER':
        return 'Disetujui Owner';
      case 'ONPROGRESS':
        return 'Dalam Proses';
      case 'DONE':
        return 'Selesai';
      case 'CANCELLED':
        return 'Dibatalkan';
      default:
        return status;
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

  // Get priority icon
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return '🔴';
      case 'medium':
        return '🟡';
      case 'low':
        return '🔵';
      default:
        return '⚪';
    }
  };

  // Loading state
  if (loading && invoices.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto">
          <div className="relative mx-auto w-20 h-20 mb-6">
            <div className="absolute inset-0 border-4 border-indigo-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-indigo-600 rounded-full animate-spin"></div>
            <Receipt className="w-8 h-8 text-indigo-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Memuat Persetujuan Invoice</h3>
          <p className="text-gray-600">Mengambil data invoice yang perlu persetujuan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Header */}
        <header className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-md flex-shrink-0">
                <Receipt className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Persetujuan Invoice
                </h1>
                <p className="text-gray-500 mt-1 flex items-center gap-2 text-sm sm:text-base">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="truncate">Verifikasi dan persetujuan invoice klien</span>
                </p>
                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 flex-shrink-0" />
                  <span>{summary.totalPending} invoice menunggu persetujuan</span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {selectedInvoices.length > 0 && (
                <button
                  onClick={() => setShowBulkActions(true)}
                  className="px-3 sm:px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 font-semibold transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span className="hidden sm:inline">Aksi Bulk ({selectedInvoices.length})</span>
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
        <InvoiceStats />

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search Bar */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari perusahaan, PIC, atau nomor invoice..."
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
                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status Invoice
                  </label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="WAITING_OWNER_APPROVAL">Menunggu Persetujuan</option>
                    <option value="APPROVED_BY_OWNER">Disetujui Owner</option>
                    <option value="SENT">Menunggu Admin</option>
                    <option value="ONPROGRESS">Dalam Proses</option>
                    <option value="DONE">Selesai</option>
                    <option value="CANCELLED">Dibatalkan</option>
                    <option value="all">Semua Status</option>
                  </select>
                </div>

                {/* Priority Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prioritas</label>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="all">Semua Prioritas</option>
                    <option value="high">High (Tinggi)</option>
                    <option value="medium">Medium (Sedang)</option>
                    <option value="low">Low (Rendah)</option>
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
                    <option value="assignedAt">Tanggal Assign</option>
                    <option value="calculatedGrandTotal">Total Amount</option>
                    <option value="updatedAt">Tanggal Update</option>
                    <option value="priority">Prioritas</option>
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

        {/* Invoices Table */}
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
                  <CheckSquare className="w-5 h-5 text-indigo-600" />
                ) : (
                  <Square className="w-5 h-5 text-gray-400" />
                )}
              </button>
              <span className="text-sm text-gray-600">
                {selectedInvoices.length} terpilih dari {totalItems} total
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
                    Invoice Details
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tim
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status & Prioritas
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
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 sm:px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <CheckCircle className="w-12 h-12 text-green-400 mb-4" />
                        <p className="text-gray-600 font-medium">
                          Tidak ada invoice yang menunggu persetujuan
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Semua invoice telah diproses</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  invoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        selectedInvoices.includes(invoice.id) ? 'bg-blue-50' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleSelectInvoice(invoice.id)}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                        >
                          {selectedInvoices.includes(invoice.id) ? (
                            <CheckSquare className="w-5 h-5 text-indigo-600" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-400" />
                          )}
                        </button>
                      </td>

                      {/* Company & PIC */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                            {invoice.inquiry.lead?.companyName?.charAt(0) ||
                              invoice.inquiry.companyName?.charAt(0) ||
                              'C'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {invoice.inquiry.lead?.companyName ||
                                invoice.inquiry.companyName ||
                                'N/A'}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <User className="w-3 h-3 text-gray-400 flex-shrink-0" />
                              <p className="text-xs text-gray-500 truncate">
                                {invoice.inquiry.lead?.picName || invoice.inquiry.picName}
                              </p>
                            </div>
                            <p className="text-xs text-gray-500 truncate">
                              {invoice.inquiry.lead?.contact || invoice.inquiry.contact}
                            </p>
                            {invoice.inquiry.pax && (
                              <div className="flex items-center gap-1 mt-1">
                                <Users className="w-3 h-3 text-gray-400" />
                                <span className="text-xs text-gray-500">
                                  {invoice.inquiry.pax} pax
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Invoice Details */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-indigo-600" />
                            <p className="text-sm font-medium text-gray-900 truncate">
                              Invoice #{invoice.id.slice(-8)}
                            </p>
                          </div>
                          <p className="text-lg font-bold text-gray-900">
                            {formatCurrency(Number(invoice.calculatedGrandTotal) || invoice.totalAmount)}
                          </p>
                          {invoice.calculatedPricePerPax && (
                            <p className="text-xs text-gray-500">
                              {formatCurrency(invoice.calculatedPricePerPax)} / pax
                            </p>
                          )}
                          {invoice.inquiry.costing && (
                            <p className="text-xs text-gray-500">
                              {invoice.inquiry.costing.items.length} items
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Team */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">
                              S
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-gray-900 truncate">
                                {invoice.sales.fullname}
                              </p>
                              <p className="text-xs text-gray-500 truncate">Sales</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xs font-bold">
                              C
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-gray-900 truncate">
                                {invoice.consultant.fullname}
                              </p>
                              <p className="text-xs text-gray-500 truncate">Consultant</p>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Status & Priority */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(invoice.status)}`}
                          >
                            {getStatusText(invoice.status)}
                          </span>
                          <div className="flex items-center gap-1">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border ${getPriorityColor(invoice.priority)}`}
                            >
                              {getPriorityIcon(invoice.priority)} {invoice.priority.toUpperCase()}
                            </span>
                            {invoice.daysAgo > 7 && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                                ⚠️ {invoice.daysAgo} hari
                              </span>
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
                              {new Date(invoice.assignedAt).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            Assign:{' '}
                            {new Date(invoice.assignedAt).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          <p className="text-xs text-gray-400">{invoice.daysAgo} hari yang lalu</p>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewDetails(invoice)}
                            className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {invoice.canApprove && (
                            <button
                              onClick={() => handleApproveInvoice(invoice.id)}
                              className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-all"
                              title="Approve invoice"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          {invoice.canReview && (
                            <button
                              onClick={() => handleSendForReview(invoice.id)}
                              className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all"
                              title="Send for review"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}

                          {invoice.canReject && (
                            <button
                              onClick={() => {
                                const reason = prompt('Alasan penolakan:');
                                if (reason) {
                                  handleRejectInvoice(invoice.id, reason);
                                }
                              }}
                              className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                              title="Reject invoice"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}

                          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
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
                              ? 'bg-indigo-600 text-white'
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
      {showDetailModal && selectedInvoice && (
        <InvoiceDetailModal
          invoice={selectedInvoice}
          onClose={() => setShowDetailModal(false)}
          onApprove={handleApproveInvoice}
          onReject={handleRejectInvoice}
          onSendForReview={handleSendForReview}
          formatCurrency={formatCurrency}
        />
      )}

      {showBulkActions && (
        <BulkInvoiceActionsModal
          selectedCount={selectedInvoices.length}
          onClose={() => setShowBulkActions(false)}
          onApprove={() => handleBulkAction('approve')}
          onReject={(reason) => handleBulkAction('reject', reason)}
          onSendForReview={() => handleBulkAction('review')}
        />
      )}
    </div>
  );
}

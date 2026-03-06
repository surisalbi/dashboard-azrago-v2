// app/dashboard/consultant/assignmentRundown/page.tsx

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Clock,
  Calendar,
  Users,
  MapPin,
  Eye,
  Send,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Download,
  RefreshCw,
  Plus,
  Trash2,
  Lock,
  Unlock,
  UserCheck,
  Mail,
} from 'lucide-react';
import AssignmentRundownModal from '@/components/consultant/assignment-rundown/AssignmentRundownModal';
import RundownDetailModal from '@/components/consultant/assignment-rundown/RundownDetailModal';
import { toast } from 'sonner';

// Types
interface Rundown {
  id: string;
  inquiryId: string;
  title: string;
  notes: string | null;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
  inquiry: {
    id: string;
    companyName: string | null;
    picName: string;
    contact: string;
    pax: number | null;
    destinations: string | null;
    durationDays: number | null;
    durationNights: number | null;
    departureEstimate: string | null;
    sales: {
      id: number;
      fullname: string;
    };
    lead: {
      companyName: string | null;
      picName: string;
    } | null;
    paymentStatus: {
      dpPaid: boolean;
      fullyPaid: boolean;
    } | null;
    consultantAssignments?: {
      consultant: {
        fullname: string;
      };
    }[];
  };
  days: RundownDay[];
  consultant: {
    id: number;
    fullname: string;
  };
  // 🔥 NEW: Assignment status to owner
  assignmentStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISED';
  assignedTo?: {
    id: number;
    fullname: string;
  };
  assignedAt?: string;
}

interface RundownDay {
  id: string;
  dayNumber: number;
  title: string | null;
  date: string | null;
  items: RundownItem[];
}

interface RundownItem {
  id: string;
  time: string | null;
  title: string;
  notes: string | null;
  order: number;
  category: string;
  referenceId: number | null;
  referenceType: string | null;
}

interface Consultant {
  id: number;
  fullname: string;
}

interface HeadTableItem {
  id: string;
  label: string;
}

interface Filters {
  status: string;
  assignmentStatus: string;
  dateRange: {
    start: string;
    end: string;
  };
  consultantId: string;
  sortBy: string;
  sortOrder: string;
}

export default function AssignmentRundownPage() {
  const [rundowns, setRundowns] = useState<Rundown[]>([]);
  const [filteredData, setFilteredData] = useState<Rundown[]>([]);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showAssignmentModal, setShowAssignmentModal] = useState<boolean>(false);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [selectedRundown, setSelectedRundown] = useState<Rundown | null>(null);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const [filters, setFilters] = useState<Filters>({
    status: 'all',
    assignmentStatus: 'all',
    dateRange: {
      start: '',
      end: '',
    },
    consultantId: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const headTable: HeadTableItem[] = [
    { id: 'customer', label: 'Customer & Inquiry' },
    { id: 'itinerary', label: 'Itinerary Details' },
    { id: 'consultant', label: 'Consultant' },
    { id: 'sales', label: 'Sales' },
    { id: 'status', label: 'Status' },
    { id: 'assignment', label: 'Assignment' }, // NEW COLUMN
    { id: 'dates', label: 'Dates' },
    { id: 'aksi', label: 'Aksi' },
  ];

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.status !== 'all') params.append('status', filters.status);
      if (filters.assignmentStatus !== 'all')
        params.append('assignmentStatus', filters.assignmentStatus);
      if (filters.consultantId !== 'all') params.append('consultantId', filters.consultantId);
      if (filters.dateRange.start) params.append('startDate', filters.dateRange.start);
      if (filters.dateRange.end) params.append('endDate', filters.dateRange.end);
      params.append('sortBy', filters.sortBy);
      params.append('sortOrder', filters.sortOrder);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/consultant/assignment-rundown?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setRundowns(result.data.rundowns || []);
        setFilteredData(result.data.rundowns || []);
        setConsultants(result.data.consultants || []);
      } else {
        setError(result.message || 'Failed to fetch data');
        toast.error(result.message || 'Gagal memuat data rundown');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMessage);
      toast.error('Gagal memuat data rundown');
      console.error('Error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters, searchTerm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filter data based on search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredData(rundowns);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = rundowns.filter((item) => {
      return (
        item.inquiry.picName?.toLowerCase().includes(searchLower) ||
        item.inquiry.companyName?.toLowerCase().includes(searchLower) ||
        item.title?.toLowerCase().includes(searchLower) ||
        item.inquiry.destinations?.toLowerCase().includes(searchLower) ||
        item.inquiry.sales.fullname?.toLowerCase().includes(searchLower) ||
        item.assignedTo?.fullname?.toLowerCase().includes(searchLower)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, rundowns]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (isLocked: boolean) => {
    if (isLocked) {
      return (
        <div className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
          <Lock className="w-3 h-3 mr-1" />
          Locked
        </div>
      );
    } else {
      return (
        <div className="inline-flex items-center px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-medium">
          <Unlock className="w-3 h-3 mr-1" />
          Draft
        </div>
      );
    }
  };

  // 🔥 NEW: Get assignment status badge
  const getAssignmentStatusBadge = (rundown: Rundown) => {
    if (!rundown.assignmentStatus) {
      return (
        <div className="inline-flex items-center px-2 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-medium">
          <AlertCircle className="w-3 h-3 mr-1" />
          Belum Dikirim
        </div>
      );
    }

    switch (rundown.assignmentStatus) {
      case 'PENDING':
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-medium">
            <Clock className="w-3 h-3 mr-1" />
            Menunggu Approval
          </div>
        );
      case 'APPROVED':
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
            <CheckCircle className="w-3 h-3 mr-1" />
            Disetujui
          </div>
        );
      case 'REJECTED':
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full bg-red-100 text-red-800 text-xs font-medium">
            <XCircle className="w-3 h-3 mr-1" />
            Ditolak
          </div>
        );
      case 'REVISED':
        return (
          <div className="inline-flex items-center px-2 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-medium">
            <RefreshCw className="w-3 h-3 mr-1" />
            Perlu Revisi
          </div>
        );
      default:
        return null;
    }
  };

  const handleViewDetail = (rundown: Rundown) => {
    setSelectedRundown(rundown);
    setShowDetailModal(true);
  };

  const handleSendForApproval = (rundown: Rundown) => {
    setSelectedRundown(rundown);
    setShowAssignmentModal(true);
  };

  const handleUnlockRundown = async (rundownId: string) => {
    try {
      const response = await fetch(`/api/consultant/assignment-rundown/${rundownId}/lock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isLocked: false }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Rundown berhasil dibuka untuk editing');
        fetchData();
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      toast.error('Gagal membuka rundown');
      console.error('Error:', err);
    }
  };

  const handleDeleteRundown = async (rundownId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus rundown ini?')) {
      return;
    }

    try {
      const response = await fetch(`/api/consultant/assignment-rundown/${rundownId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Rundown berhasil dihapus');
        fetchData();
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      toast.error('Gagal menghapus rundown');
      console.error('Error:', err);
    }
  };

  const handleAddAssignment = () => {
    setSelectedRundown(null);
    setShowAssignmentModal(true);
  };

  const handleCloseModal = () => {
    setShowAssignmentModal(false);
    setSelectedRundown(null);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedRundown(null);
  };

  const handleAssignmentCreated = () => {
    fetchData();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleDateRangeChange = (type: 'start' | 'end', value: string) => {
    setFilters((prev) => ({
      ...prev,
      dateRange: {
        ...prev.dateRange,
        [type]: value,
      },
    }));
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.status !== 'all') params.append('status', filters.status);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/consultant/assignment-rundown/export?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to export');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `assignment_rundown_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Data berhasil diexport ke CSV');
    } catch (err) {
      toast.error('Gagal mengexport data');
      console.error('Error exporting:', err);
    }
  };

  const calculateTotalDays = (rundown: Rundown) => {
    return rundown.days?.length || 0;
  };

  const calculateTotalActivities = (rundown: Rundown) => {
    return rundown.days?.reduce((total, day) => total + (day.items?.length || 0), 0) || 0;
  };

  const getPaymentStatus = (rundown: Rundown) => {
    if (rundown.inquiry.paymentStatus?.fullyPaid) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs">
          <CheckCircle className="w-3 h-3 mr-1" />
          Lunas
        </span>
      );
    } else if (rundown.inquiry.paymentStatus?.dpPaid) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-xs">
          <AlertCircle className="w-3 h-3 mr-1" />
          DP Dibayar
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs">
          <Clock className="w-3 h-3 mr-1" />
          Belum Bayar
        </span>
      );
    }
  };

  return (
    <div className="flex flex-col px-4 md:px-16 py-8 gap-8 bg-gradient-to-br from-blue-50 via-white to-indigo-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Assignment Rundown
          </h1>
          <p className="text-gray-600 mt-1 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Kirim rundown ke owner untuk approval
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm hover:shadow-md disabled:opacity-50 flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Refresh</span>
          </button>

          <button
            onClick={handleExport}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm hover:shadow-md flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="hidden md:inline">Export</span>
          </button>

          <button
            onClick={handleAddAssignment}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">Assign Rundown</span>
            <span className="md:hidden">Kirim</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Search Bar */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari customer, destination, owner, atau inquiry..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center gap-3">
            {searchTerm && (
              <div className="text-sm text-gray-600 hidden md:block">
                Ditemukan: <span className="font-semibold">{filteredData.length}</span> dari{' '}
                {rundowns.length} rundown
              </div>
            )}

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all"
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
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status Rundown
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Semua Status</option>
                  <option value="locked">Terkunci</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              {/* 🔥 NEW: Assignment Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status Assignment
                </label>
                <select
                  value={filters.assignmentStatus}
                  onChange={(e) => handleFilterChange('assignmentStatus', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Semua Status</option>
                  <option value="not_sent">Belum Dikirim</option>
                  <option value="PENDING">Menunggu Approval</option>
                  <option value="APPROVED">Disetujui</option>
                  <option value="REJECTED">Ditolak</option>
                  <option value="REVISED">Perlu Revisi</option>
                </select>
              </div>

              {/* Consultant Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Consultant</label>
                <select
                  value={filters.consultantId}
                  onChange={(e) => handleFilterChange('consultantId', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Semua Consultant</option>
                  {consultants.map((consultant) => (
                    <option key={consultant.id} value={consultant.id}>
                      {consultant.fullname}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => handleDateRangeChange('start', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Second Row of Filters */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Akhir
                </label>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => handleDateRangeChange('end', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Sort Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Urutkan Berdasarkan
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="createdAt">Tanggal Dibuat</option>
                  <option value="updatedAt">Tanggal Update</option>
                  <option value="assignedAt">Tanggal Assignment</option>
                  <option value="title">Judul Rundown</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Urutan</label>
                <select
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="desc">Terbaru ke Terlama</option>
                  <option value="asc">Terlama ke Terbaru</option>
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => {
                  setFilters({
                    status: 'all',
                    assignmentStatus: 'all',
                    dateRange: { start: '', end: '' },
                    consultantId: 'all',
                    sortBy: 'createdAt',
                    sortOrder: 'desc',
                  });
                  setSearchTerm('');
                }}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Reset Filter
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                {headTable.map((item) => (
                  <th
                    key={item.id}
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                  >
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={headTable.length} className="px-4 md:px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                      <p className="text-gray-600">Memuat data rundown...</p>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={headTable.length}
                    className="px-4 md:px-6 py-8 text-center text-red-500"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="w-8 h-8" />
                      <p>{error}</p>
                      <button
                        onClick={fetchData}
                        className="mt-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 underline"
                      >
                        Coba lagi
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={headTable.length} className="px-4 md:px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-4">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                        <FileText className="w-8 h-8 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-gray-900">
                          {searchTerm ? 'Tidak ada hasil pencarian' : 'Belum ada rundown'}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {searchTerm
                            ? 'Coba gunakan kata kunci yang berbeda'
                            : 'Klik tombol "Kirim ke Owner" untuk mengirim rundown untuk approval'}
                        </p>
                      </div>
                      {searchTerm && (
                        <button
                          onClick={clearSearch}
                          className="mt-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 underline"
                        >
                          Reset pencarian
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredData.map((rundown) => (
                  <tr key={rundown.id} className="hover:bg-gray-50 transition-colors">
                    {/* Customer & Inquiry */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-blue-600">
                              {rundown.inquiry.picName?.charAt(0) || 'C'}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {rundown.inquiry.lead?.companyName ||
                                rundown.inquiry.companyName ||
                                'N/A'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {rundown.inquiry.lead?.picName || rundown.inquiry.picName}
                            </p>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">{rundown.inquiry.contact}</div>
                        {rundown.inquiry.pax && (
                          <div className="flex items-center gap-1 text-xs text-blue-600">
                            <Users className="w-3 h-3" />
                            <span>{rundown.inquiry.pax} pax</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Itinerary Details */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-2">
                        <div>
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {rundown.title || 'Rundown Tanpa Judul'}
                          </p>
                          {rundown.notes && (
                            <p className="text-xs text-gray-500 truncate">{rundown.notes}</p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <div className="flex items-center gap-1 text-xs">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-600">
                              {calculateTotalDays(rundown)} hari
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-xs">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-600">
                              {calculateTotalActivities(rundown)} aktivitas
                            </span>
                          </div>
                        </div>
                        {rundown.inquiry.destinations && (
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <MapPin className="w-3 h-3" />
                            <span className="truncate">{rundown.inquiry.destinations}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Consultant */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-purple-600">
                            {rundown.consultant?.fullname?.charAt(0) || 'C'}
                          </span>
                        </div>
                        <div className="text-sm text-gray-900">
                          {rundown.consultant?.fullname || '-'}
                        </div>
                      </div>
                    </td>

                    {/* Sales */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {rundown.inquiry.sales?.fullname || '-'}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-2">
                        {getStatusBadge(rundown.isLocked)}
                        {getPaymentStatus(rundown)}
                      </div>
                    </td>

                    {/* 🔥 NEW: Assignment Column */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-2">
                        {getAssignmentStatusBadge(rundown)}
                        {rundown.assignedTo && (
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <UserCheck className="w-3 h-3" />
                            <span>ke {rundown.assignedTo.fullname}</span>
                          </div>
                        )}
                        {rundown.assignedAt && (
                          <div className="text-xs text-gray-500">
                            {formatDate(rundown.assignedAt)}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Dates */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-1">
                        <div className="text-xs text-gray-600">Dibuat:</div>
                        <div className="text-sm text-gray-900">{formatDate(rundown.createdAt)}</div>
                        <div className="text-xs text-gray-600">Update:</div>
                        <div className="text-sm text-gray-900">{formatDate(rundown.updatedAt)}</div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => handleViewDetail(rundown)}
                          className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <Eye className="w-3 h-3" />
                          Detail
                        </button>

                        <div className="flex flex-col gap-1">
                          {!rundown.assignmentStatus ||
                          rundown.assignmentStatus === 'REJECTED' ||
                          rundown.assignmentStatus === 'REVISED' ? (
                            <button
                              onClick={() => handleSendForApproval(rundown)}
                              className="px-2 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors flex items-center justify-center gap-1"
                              title="Kirim ke owner untuk approval"
                            >
                              <Send className="w-3 h-3" />
                              Kirim Approval
                            </button>
                          ) : rundown.assignmentStatus === 'PENDING' ? (
                            <div className="text-xs text-blue-600 text-center px-2 py-1">
                              Menunggu Owner
                            </div>
                          ) : rundown.assignmentStatus === 'APPROVED' ? (
                            <div className="text-xs text-green-600 text-center px-2 py-1">
                              ✅ Disetujui
                            </div>
                          ) : null}

                          {!rundown.isLocked && (
                            <button
                              onClick={() => handleDeleteRundown(rundown.id)}
                              className="px-2 py-1.5 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors flex items-center justify-center gap-1"
                              title="Hapus rundown"
                            >
                              <Trash2 className="w-3 h-3" />
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {rundowns.length > 0 && (
          <div className="px-4 md:px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="text-sm text-gray-600">
                Total: <span className="font-semibold">{rundowns.length}</span> rundown
                {searchTerm && filteredData.length !== rundowns.length && (
                  <span className="ml-2">
                    • Ditampilkan: <span className="font-semibold">{filteredData.length}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-6">
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Tampilkan semua
                  </button>
                )}

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span>Terkunci: {rundowns.filter((r) => r.isLocked).length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                      <span>Draft: {rundowns.filter((r) => !r.isLocked).length}</span>
                    </div>
                  </div>
                  <div className="h-4 w-px bg-gray-300"></div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span>
                        Pending: {rundowns.filter((r) => r.assignmentStatus === 'PENDING').length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <span>
                        Rejected: {rundowns.filter((r) => r.assignmentStatus === 'REJECTED').length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAssignmentModal && (
        <AssignmentRundownModal
          onClose={handleCloseModal}
          onAssigned={handleAssignmentCreated}
          // No longer need consultants prop since we're sending to owners
        />
      )}

      {showDetailModal && selectedRundown && (
        <RundownDetailModal
          rundown={selectedRundown as any}
          onClose={handleCloseDetailModal}
          onUnlock={handleUnlockRundown}
          formatDate={formatDate}
          formatDateTime={formatDateTime}
        />
      )}
    </div>
  );
}

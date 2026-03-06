// app/dashboard/owner/approval-rundown/page.tsx

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Calendar,
  Users,
  MapPin,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Download,
  RefreshCw,
  Check,
  X,
  Edit,
} from 'lucide-react';
import { toast } from 'sonner';
import RundownDetailModal from '@/components/consultant/assignment-rundown/RundownDetailModal';
import { Rundown, AssignmentStatus } from '@/types/data';

// Types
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

interface SelectedAction {
  id: string;
  title: string;
  status: AssignmentStatus;
  notes?: string;
}

export default function OwnerApprovalRundownPage() {
  const [rundowns, setRundowns] = useState<Rundown[]>([]);
  const [filteredData, setFilteredData] = useState<Rundown[]>([]);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedRundown, setSelectedRundown] = useState<Rundown | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [selectedForAction, setSelectedForAction] = useState<SelectedAction | null>(null);
  const [showActionModal, setShowActionModal] = useState<boolean>(false);
  const [actionNotes, setActionNotes] = useState<string>('');
  const [actionStatus, setActionStatus] = useState<AssignmentStatus>('APPROVED');
  const [bulkSelection, setBulkSelection] = useState<Set<string>>(new Set());
  const [showBulkAction, setShowBulkAction] = useState<boolean>(false);

  const [filters, setFilters] = useState<Filters>({
    status: 'all',
    assignmentStatus: 'all',
    dateRange: {
      start: '',
      end: '',
    },
    consultantId: 'all',
    sortBy: 'assignedAt',
    sortOrder: 'desc',
  });

  const headTable: HeadTableItem[] = [
    { id: 'select', label: '' },
    { id: 'customer', label: 'Customer & Inquiry' },
    { id: 'itinerary', label: 'Itinerary Details' },
    { id: 'consultant', label: 'Consultant' },
    { id: 'sales', label: 'Sales' },
    { id: 'dates', label: 'Dates' },
    { id: 'status', label: 'Status' },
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

      const response = await fetch(`/api/owner/assignment-rundown?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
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
        item.inquiry?.picName?.toLowerCase().includes(searchLower) ||
        item.inquiry?.companyName?.toLowerCase().includes(searchLower) ||
        item.title?.toLowerCase().includes(searchLower) ||
        item.inquiry?.destinations?.toLowerCase().includes(searchLower) ||
        item.inquiry?.consultantInquiries?.[0]?.consultant?.fullname
          ?.toLowerCase()
          .includes(searchLower) ||
        item.inquiry?.sales?.fullname?.toLowerCase().includes(searchLower)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, rundowns]);

  const formatDate = (dateInput: string | Date): string => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return '-';

    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateInput: string | Date): string => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return '-';

    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getAssignmentStatusBadge = (status: AssignmentStatus) => {
    const baseBadge = (color: string, text: string, icon: React.ReactNode) => (
      <div
        className={`inline-flex items-center px-2 py-1 rounded-full ${color} text-xs font-medium`}
      >
        {icon}
        <span>{text}</span>
        {status !== 'PENDING' && <span className="ml-1 font-bold">(Anda)</span>}
      </div>
    );

    switch (status) {
      case 'PENDING':
        return baseBadge(
          'bg-blue-100 text-blue-800',
          'Menunggu Approval',
          <Clock className="w-3 h-3 mr-1" />
        );
      case 'APPROVED':
        return baseBadge(
          'bg-green-100 text-green-800',
          'Disetujui',
          <CheckCircle className="w-3 h-3 mr-1" />
        );
      case 'REJECTED':
        return baseBadge(
          'bg-red-100 text-red-800',
          'Ditolak',
          <XCircle className="w-3 h-3 mr-1" />
        );
      case 'REVISED':
        return baseBadge(
          'bg-purple-100 text-purple-800',
          'Perlu Revisi',
          <Edit className="w-3 h-3 mr-1" />
        );
      default:
        return null;
    }
  };

  const getPaymentStatus = (rundown: Rundown) => {
    if (rundown.inquiry?.paymentStatus?.fullyPaid) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs">
          <CheckCircle className="w-3 h-3 mr-1" />
          Lunas
        </span>
      );
    } else if (rundown.inquiry?.paymentStatus?.dpPaid) {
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

  const handleViewDetail = (rundown: Rundown) => {
    setSelectedRundown(rundown);
    setShowDetailModal(true);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedRundown(null);
  };

  const handleAction = (rundown: Rundown, status: AssignmentStatus) => {
    setSelectedForAction({
      id: rundown.id,
      title: rundown.title || 'Rundown tanpa judul',
      status,
    });
    setActionStatus(status);
    setActionNotes('');
    setShowActionModal(true);
  };

  const handleCloseActionModal = () => {
    setShowActionModal(false);
    setSelectedForAction(null);
    setActionNotes('');
  };

  const handleSubmitAction = async () => {
    if (!selectedForAction) return;

    try {
      const response = await fetch('/api/owner/assignment-rundown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateStatus',
          rundownId: selectedForAction.id,
          status: actionStatus,
          notes: actionNotes.trim() || null,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(
          `Rundown berhasil ${actionStatus === 'APPROVED' ? 'disetujui' : actionStatus === 'REJECTED' ? 'ditolak' : 'diminta revisi'}`
        );
        fetchData();
        handleCloseActionModal();
      } else {
        toast.error(result.message || 'Gagal melakukan action');
      }
    } catch (error) {
      console.error('Error submitting action:', error);
      toast.error('Terjadi kesalahan');
    }
  };

  const handleBulkSelect = (rundownId: string) => {
    const newSelection = new Set(bulkSelection);
    if (newSelection.has(rundownId)) {
      newSelection.delete(rundownId);
    } else {
      newSelection.add(rundownId);
    }
    setBulkSelection(newSelection);
  };

  const handleSelectAll = () => {
    if (bulkSelection.size === filteredData.length) {
      setBulkSelection(new Set());
    } else {
      const allIds = filteredData.map((r) => r.id);
      setBulkSelection(new Set(allIds));
    }
  };

  const handleBulkAction = async (status: AssignmentStatus) => {
    if (bulkSelection.size === 0) {
      toast.error('Pilih minimal 1 rundown');
      return;
    }

    setActionStatus(status);
    setShowBulkAction(true);
  };

  const handleSubmitBulkAction = async () => {
    if (bulkSelection.size === 0) return;

    try {
      const response = await fetch('/api/owner/assignment-rundown', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rundownIds: Array.from(bulkSelection),
          status: actionStatus,
          notes: actionNotes.trim() || null,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(
          `Berhasil ${actionStatus === 'APPROVED' ? 'menyetujui' : actionStatus === 'REJECTED' ? 'menolak' : 'meminta revisi'} ${result.data.count} rundown`
        );
        setBulkSelection(new Set());
        fetchData();
        setShowBulkAction(false);
        setActionNotes('');
      } else {
        toast.error(result.message || 'Gagal melakukan bulk action');
      }
    } catch (error) {
      console.error('Error submitting bulk action:', error);
      toast.error('Terjadi kesalahan');
    }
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
      if (filters.assignmentStatus !== 'all')
        params.append('assignmentStatus', filters.assignmentStatus);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/owner/assignment-rundown/export?${params}`, {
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
      a.download = `approval_rundown_${new Date().toISOString().split('T')[0]}.csv`;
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

  // Action Modal
  const ActionModal = () => {
    if (!selectedForAction) return null;

    const actionLabels = {
      APPROVED: { title: 'Setujui Rundown', button: 'Setujui', color: 'green' },
      REJECTED: { title: 'Tolak Rundown', button: 'Tolak', color: 'red' },
      REVISED: { title: 'Minta Revisi Rundown', button: 'Minta Revisi', color: 'purple' },
    };

    const label = actionLabels[actionStatus];

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{label.title}</h3>
              <button
                onClick={handleCloseActionModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">Rundown:</div>
              <div className="font-medium text-gray-900">{selectedForAction.title}</div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Catatan {actionStatus === 'APPROVED' ? '(Opsional)' : '*'}
              </label>
              <textarea
                className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder={
                  actionStatus === 'APPROVED'
                    ? 'Tambahkan catatan untuk consultant...'
                    : actionStatus === 'REJECTED'
                      ? 'Berikan alasan penolakan...'
                      : 'Berikan feedback untuk revisi...'
                }
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                rows={4}
                required={actionStatus !== 'APPROVED'}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseActionModal}
                className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSubmitAction}
                disabled={actionStatus !== 'APPROVED' && !actionNotes.trim()}
                className={`px-4 py-2 text-sm text-white rounded-lg transition-colors ${
                  label.color === 'green'
                    ? 'bg-green-600 hover:bg-green-700'
                    : label.color === 'red'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-purple-600 hover:bg-purple-700'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {label.button}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Bulk Action Modal
  const BulkActionModal = () => {
    if (!showBulkAction) return null;

    const actionLabels = {
      APPROVED: { title: 'Setujui Rundown Bulk', button: 'Setujui Semua', color: 'green' },
      REJECTED: { title: 'Tolak Rundown Bulk', button: 'Tolak Semua', color: 'red' },
      REVISED: {
        title: 'Minta Revisi Rundown Bulk',
        button: 'Minta Revisi Semua',
        color: 'purple',
      },
    };

    const label = actionLabels[actionStatus];

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{label.title}</h3>
              <button
                onClick={() => setShowBulkAction(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">
                Akan{' '}
                {actionStatus === 'APPROVED'
                  ? 'menyetujui'
                  : actionStatus === 'REJECTED'
                    ? 'menolak'
                    : 'meminta revisi'}{' '}
                {bulkSelection.size} rundown:
              </div>
              <div className="max-h-40 overflow-y-auto border rounded-lg p-2">
                {filteredData
                  .filter((r) => bulkSelection.has(r.id))
                  .map((rundown) => (
                    <div
                      key={rundown.id}
                      className="text-sm text-gray-700 py-1 border-b last:border-b-0"
                    >
                      • {rundown.title || 'Rundown tanpa judul'}
                    </div>
                  ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Catatan {actionStatus === 'APPROVED' ? '(Opsional)' : '*'}
              </label>
              <textarea
                className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder={
                  actionStatus === 'APPROVED'
                    ? 'Tambahkan catatan untuk semua consultant...'
                    : actionStatus === 'REJECTED'
                      ? 'Berikan alasan penolakan untuk semua...'
                      : 'Berikan feedback untuk revisi untuk semua...'
                }
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                rows={4}
                required={actionStatus !== 'APPROVED'}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowBulkAction(false)}
                className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSubmitBulkAction}
                disabled={actionStatus !== 'APPROVED' && !actionNotes.trim()}
                className={`px-4 py-2 text-sm text-white rounded-lg transition-colors ${
                  label.color === 'green'
                    ? 'bg-green-600 hover:bg-green-700'
                    : label.color === 'red'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-purple-600 hover:bg-purple-700'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {label.button}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col px-4 md:px-16 py-8 gap-8 bg-gradient-to-br from-blue-50 via-white to-indigo-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Approval Rundown
          </h1>
          <p className="text-gray-600 mt-1 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Review dan approval rundown dari consultant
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

          {bulkSelection.size > 0 && (
            <div className="flex items-center gap-2">
              <div className="text-sm text-gray-600">
                Terpilih: <span className="font-semibold">{bulkSelection.size}</span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => handleBulkAction('APPROVED')}
                  className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  Approve All
                </button>
                <button
                  onClick={() => handleBulkAction('REJECTED')}
                  className="px-3 py-1.5 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Reject All
                </button>
                <button
                  onClick={() => handleBulkAction('REVISED')}
                  className="px-3 py-1.5 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-1"
                >
                  <Edit className="w-3 h-3" />
                  Revise All
                </button>
              </div>
            </div>
          )}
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
                placeholder="Cari customer, consultant, atau destinasi..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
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
              {/* Assignment Status Filter */}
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
            </div>

            {/* Sort Options */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Urutkan Berdasarkan
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="assignedAt">Tanggal Assignment</option>
                  <option value="createdAt">Tanggal Dibuat</option>
                  <option value="updatedAt">Tanggal Update</option>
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
                    assignmentStatus: 'PENDING',
                    dateRange: { start: '', end: '' },
                    consultantId: 'all',
                    sortBy: 'assignedAt',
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
                    {item.id === 'select' ? (
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={
                            bulkSelection.size === filteredData.length && filteredData.length > 0
                          }
                          onChange={handleSelectAll}
                          className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </div>
                    ) : (
                      item.label
                    )}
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
                          {searchTerm
                            ? 'Tidak ada hasil pencarian'
                            : 'Belum ada rundown untuk approval'}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {searchTerm
                            ? 'Coba gunakan kata kunci yang berbeda'
                            : 'Rundown akan muncul di sini setelah consultant mengirim untuk approval'}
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
                    {/* Select Checkbox */}
                    <td className="px-4 md:px-6 py-4">
                      <input
                        type="checkbox"
                        checked={bulkSelection.has(rundown.id)}
                        onChange={() => handleBulkSelect(rundown.id)}
                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                    </td>

                    {/* Customer & Inquiry */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-blue-600">
                              {rundown.inquiry?.picName?.charAt(0) || 'C'}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {rundown.inquiry?.lead?.companyName ||
                                rundown.inquiry?.companyName ||
                                'N/A'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {rundown.inquiry?.lead?.picName || rundown.inquiry?.picName}
                            </p>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">{rundown.inquiry?.contact}</div>
                        {rundown.inquiry?.pax && (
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
                        {rundown.inquiry?.destinations && (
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
                            {rundown.inquiry?.consultantInquiries?.[0]?.consultant?.fullname?.charAt(
                              0
                            ) || 'C'}
                          </span>
                        </div>
                        <div className="text-sm text-gray-900">
                          {rundown.inquiry?.consultantInquiries?.[0]?.consultant?.fullname || '-'}
                        </div>
                      </div>
                    </td>

                    {/* Sales */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {rundown.inquiry?.sales?.fullname || '-'}
                      </div>
                    </td>

                    {/* Dates */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-1">
                        <div className="text-xs text-gray-600">Dikirim:</div>
                        <div className="text-sm text-gray-900">
                          {rundown.assignedAt ? formatDate(rundown.assignedAt) : '-'}
                        </div>
                        <div className="text-xs text-gray-600">Update:</div>
                        <div className="text-sm text-gray-900">{formatDate(rundown.updatedAt)}</div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 md:px-6 py-4">
                      <div className="space-y-2">
                        {rundown.assignmentStatus &&
                          getAssignmentStatusBadge(rundown.assignmentStatus)}

                        {rundown.assignmentStatus !== 'PENDING' && rundown.updatedAt && (
                          <div className="text-xs text-gray-500 mt-1">
                            pada {formatDateTime(rundown.updatedAt)}
                          </div>
                        )}

                        {getPaymentStatus(rundown)}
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

                        {rundown.assignmentStatus === 'PENDING' && (
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleAction(rundown, 'APPROVED')}
                              className="flex-1 px-2 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors flex items-center justify-center gap-1"
                              title="Setujui"
                            >
                              <Check className="w-3 h-3" />
                              <span className="hidden md:inline">Approve</span>
                            </button>
                            <button
                              onClick={() => handleAction(rundown, 'REJECTED')}
                              className="flex-1 px-2 py-1.5 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors flex items-center justify-center gap-1"
                              title="Tolak"
                            >
                              <X className="w-3 h-3" />
                              <span className="hidden md:inline">Reject</span>
                            </button>
                            <button
                              onClick={() => handleAction(rundown, 'REVISED')}
                              className="flex-1 px-2 py-1.5 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors flex items-center justify-center gap-1"
                              title="Minta Revisi"
                            >
                              <Edit className="w-3 h-3" />
                              <span className="hidden md:inline">Revise</span>
                            </button>
                          </div>
                        )}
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
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span>
                        Pending: {rundowns.filter((r) => r.assignmentStatus === 'PENDING').length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span>
                        Approved: {rundowns.filter((r) => r.assignmentStatus === 'APPROVED').length}
                      </span>
                    </div>
                  </div>
                  <div className="h-4 w-px bg-gray-300"></div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <span>
                        Rejected: {rundowns.filter((r) => r.assignmentStatus === 'REJECTED').length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                      <span>
                        Revised: {rundowns.filter((r) => r.assignmentStatus === 'REVISED').length}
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
      {showDetailModal && selectedRundown && (
        <RundownDetailModal
          rundown={selectedRundown}
          onClose={handleCloseDetailModal}
          formatDate={formatDate}
          formatDateTime={formatDateTime}
        />
      )}

      {/* Action Modals */}
      {selectedForAction && <ActionModal />}
      {showBulkAction && <BulkActionModal />}
    </div>
  );
}

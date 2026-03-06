// app/dashboard/consultant/rundown/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import RundownViewModal from './RundownViewModal';
import {
  Eye,
  Lock,
  Unlock,
  Search,
  ArrowLeftCircle,
  Filter,
  SortAsc,
  SortDesc,
  Calendar,
  X,
  Download,
  FileText,
  Clock,
  Building2,
  User,
  LayoutGrid,
  LayoutList,
} from 'lucide-react';

type RundownListItem = {
  id: string;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
  title?: string;
  daysCount: number;
  inquiry: {
    companyName?: string;
    picName: string;
    finalStatus: 'DEAL' | 'HOLD' | 'LOSS' | 'EXPIRED';
  };
};

const statusConfig = {
  DEAL: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    icon: '✓',
  },
  HOLD: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    icon: '⏸',
  },
  LOSS: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    icon: '✕',
  },
  EXPIRED: {
    bg: 'bg-slate-50',
    text: 'text-slate-600',
    border: 'border-slate-200',
    icon: '⌛',
  },
};

type SortField = 'createdAt' | 'companyName' | 'daysCount' | 'status';
type SortOrder = 'asc' | 'desc';
type FilterStatus = 'all' | 'locked' | 'editable';
type ViewMode = 'grid' | 'list';

export default function RundownListPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RundownListItem[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showFilters, setShowFilters] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const [openModal, setOpenModal] = useState(false);
  const [selectedRundown, setSelectedRundown] = useState<RundownListItem | null>(null);

  async function load() {
    try {
      setLoading(true);
      const res = await fetch('/api/consultant/rundown', {
        credentials: 'include',
      });

      if (!res.ok) throw new Error('Gagal memuat rundown');
      const result = await res.json();
      setData(result);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleExportAllPDF() {
    if (filteredData.length === 0) {
      toast.error('Tidak ada rundown untuk diexport');
      return;
    }

    try {
      toast.loading('Menyiapkan PDF...', { id: 'export' });

      const res = await fetch('/api/consultant/rundown/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rundownIds: filteredData.map((d) => d.id),
        }),
      });

      if (!res.ok) throw new Error('Gagal export PDF');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `rundown_export_${Date.now()}.pdf`;
      a.click();

      window.URL.revokeObjectURL(url);
      toast.success('PDF berhasil diunduh', { id: 'export' });
    } catch (err: any) {
      toast.error(err.message, { id: 'export' });
    }
  }

  // Filter & Sort Logic
  const filteredData = data
    .filter((item) => {
      const searchLower = search.toLowerCase();
      const matchSearch =
        !search ||
        item.inquiry.companyName?.toLowerCase().includes(searchLower) ||
        item.inquiry.picName.toLowerCase().includes(searchLower) ||
        item.title?.toLowerCase().includes(searchLower);

      const matchStatus =
        filterStatus === 'all' ||
        (filterStatus === 'locked' && item.isLocked) ||
        (filterStatus === 'editable' && !item.isLocked);

      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'companyName':
          comparison = (a.inquiry.companyName || '').localeCompare(b.inquiry.companyName || '');
          break;
        case 'daysCount':
          comparison = a.daysCount - b.daysCount;
          break;
        case 'status':
          comparison = a.inquiry.finalStatus.localeCompare(b.inquiry.finalStatus);
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? (
      <SortAsc className="w-3.5 h-3.5 inline ml-1" />
    ) : (
      <SortDesc className="w-3.5 h-3.5 inline ml-1" />
    );
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getTimeDiff = (dateStr: string) => {
    const now = new Date();
    const past = new Date(dateStr);
    const diffMs = now.getTime() - past.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hari ini';
    if (diffDays === 1) return 'Kemarin';
    if (diffDays < 7) return `${diffDays} hari lalu`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu lalu`;
    return `${Math.floor(diffDays / 30)} bulan lalu`;
  };

  if (loading) {
    return (
      <div className="min-h-screen via-white-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-flex">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <FileText className="w-6 h-6 text-indigo-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="mt-4 text-slate-600 font-medium">Memuat rundown...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen via-white-50">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-3">
          {/* Back Button & Title */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <ArrowLeftCircle className="w-5 h-5" />
              <span className="font-medium text-base md:text-lg">Kembali</span>
            </button>

            <div className="hidden md:block h-8 w-px bg-slate-200"></div>

            <div className="hidden md:block">
              <h1 className="text-xl font-bold text-slate-900">Daftar Rundown</h1>
              <p className="text-sm text-slate-500">Kelola rundown perjalanan Anda</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* View Mode Toggle - Desktop */}
            <div className="hidden lg:flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleExportAllPDF}
              disabled={filteredData.length === 0}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 cursor-pointer ${
                filteredData.length === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-700 hover:to-rose-700 shadow-md hover:shadow-lg active:scale-95'
              }`}
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">Total Rundown</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{data.length}</p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">Locked</p>
                <p className="text-3xl font-bold text-emerald-600 mt-1">
                  {data.filter((d) => d.isLocked).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <Lock className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">Editable</p>
                <p className="text-3xl font-bold text-amber-600 mt-1">
                  {data.filter((d) => !d.isLocked).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <Unlock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">Hasil Filter</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{filteredData.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Filter className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari client, PIC, atau title rundown..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-10 py-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-medium text-sm transition-all ${
                showFilters || filterStatus !== 'all'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Filter className="w-4 h-4" />
              Filter
              {filterStatus !== 'all' && (
                <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
              )}
            </button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-slate-200 space-y-4 animate-in slide-in-from-top-2 duration-200">
              {/* Status Filter */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-3 block">
                  Status Rundown
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'locked', 'editable'] as FilterStatus[]).map((status) => (
                    <button
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        filterStatus === status
                          ? 'bg-indigo-600 text-white shadow-md scale-105'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {status === 'all' && '📋 Semua'}
                      {status === 'locked' && '🔒 Locked'}
                      {status === 'editable' && '✏️ Editable'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Options */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-3 block">
                  Urutkan Berdasarkan
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { field: 'createdAt' as SortField, label: 'Tanggal', icon: Calendar },
                    { field: 'companyName' as SortField, label: 'Client', icon: Building2 },
                    { field: 'daysCount' as SortField, label: 'Hari', icon: Clock },
                  ].map(({ field, label, icon: Icon }) => (
                    <button
                      key={field}
                      onClick={() => handleSort(field)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        sortField === field
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                      <SortIcon field={field} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Filters */}
              {(search || filterStatus !== 'all') && (
                <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-slate-200">
                  <span className="text-sm font-medium text-slate-600">Filter aktif:</span>
                  {search && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-blue-700 text-sm rounded-lg">
                      <Search className="w-3.5 h-3.5" />
                      {`'${search}'`}
                      <button
                        onClick={() => setSearch('')}
                        className="ml-1 hover:text-blue-900 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}
                  {filterStatus !== 'all' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-100 text-indigo-700 text-sm rounded-lg">
                      {filterStatus === 'locked' ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5" />
                      )}
                      {filterStatus === 'locked' ? 'Locked' : 'Editable'}
                      <button
                        onClick={() => setFilterStatus('all')}
                        className="ml-1 hover:text-indigo-900 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Content Area */}
        {filteredData.length === 0 ? (
          <div className="bg-white rounded-xl p-16 text-center shadow-sm border border-slate-200">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {data.length === 0 ? 'Belum Ada Rundown' : 'Tidak Ada Hasil'}
              </h3>
              <p className="text-slate-600">
                {data.length === 0
                  ? 'Rundown akan muncul setelah inquiry selesai diproses dan mencapai status DEAL'
                  : 'Tidak ada rundown yang sesuai dengan filter yang dipilih. Coba ubah filter atau kata kunci pencarian.'}
              </p>
            </div>
          </div>
        ) : viewMode === 'list' ? (
          /* LIST VIEW */
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th
                      className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => handleSort('companyName')}
                    >
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4" />
                        Client
                        <SortIcon field="companyName" />
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        PIC
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th
                      className="px-6 py-4 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => handleSort('daysCount')}
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Clock className="w-4 h-4" />
                        Days
                        <SortIcon field="daysCount" />
                      </div>
                    </th>
                    <th
                      className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => handleSort('createdAt')}
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Dibuat
                        <SortIcon field="createdAt" />
                      </div>
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredData.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-indigo-50/50 transition-all duration-150 group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                            {(r.inquiry.companyName || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {r.inquiry.companyName || '-'}
                            </p>
                            <p className="text-xs text-slate-500">{getTimeDiff(r.createdAt)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-700">{r.inquiry.picName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-700 max-w-xs truncate">
                          {r.title || <span className="italic text-slate-400">No title</span>}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                              statusConfig[r.inquiry.finalStatus].bg
                            } ${statusConfig[r.inquiry.finalStatus].text} ${
                              statusConfig[r.inquiry.finalStatus].border
                            }`}
                          >
                            <span>{statusConfig[r.inquiry.finalStatus].icon}</span>
                            {r.inquiry.finalStatus}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium ${
                              r.isLocked ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {r.isLocked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold">
                          <Clock className="w-3.5 h-3.5" />
                          {r.daysCount}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-600">{formatDate(r.createdAt)}</p>
                      </td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => {
                            setSelectedRundown(r);
                            setOpenModal(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-lg font-medium text-sm transition-all duration-200 border border-indigo-200 hover:border-indigo-600 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* GRID VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredData.map((r) => (
              <div
                key={r.id}
                className="hover:bg-indigo-50/50 cursor-pointer transition-all duration-150 group"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {(r.inquiry.companyName || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                        statusConfig[r.inquiry.finalStatus].bg
                      } ${statusConfig[r.inquiry.finalStatus].text} ${
                        statusConfig[r.inquiry.finalStatus].border
                      }`}
                    >
                      <span>{statusConfig[r.inquiry.finalStatus].icon}</span>
                      {r.inquiry.finalStatus}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${
                        r.isLocked ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {r.isLocked ? (
                        <>
                          <Lock className="w-3 h-3" /> Locked
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3 h-3" /> Editable
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Company Info */}
                <div className="mb-4">
                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors mb-1 truncate">
                    {r.inquiry.companyName || '-'}
                  </h3>
                  <p className="text-sm text-slate-600 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    {r.inquiry.picName}
                  </p>
                  {r.title && (
                    <p className="text-xs text-slate-500 italic mt-2 line-clamp-2">{r.title}</p>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-slate-200">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-xs text-slate-600 mb-1">Durasi</p>
                    <p className="font-bold text-slate-900 flex items-center gap-1">
                      <Clock className="w-4 h-4 text-indigo-600" />
                      {r.daysCount} hari
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-xs text-slate-600 mb-1">Dibuat</p>
                    <p className="font-semibold text-slate-900 text-xs">
                      {getTimeDiff(r.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{formatDate(r.createdAt)}</span>
                  <button
                    onClick={() => {
                      setSelectedRundown(r);
                      setOpenModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <RundownViewModal
        open={openModal}
        data={selectedRundown}
        onClose={() => {
          setOpenModal(false);
          setSelectedRundown(null);
        }}
      />
    </div>
  );
}

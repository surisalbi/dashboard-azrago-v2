// app/dashboard/consultant/dashboard/page.tsx

'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { pusherClient } from '@/utils/pusher-client';
import {
  Search,
  RefreshCw,
  Filter,
  MoreVertical,
  ChevronDown,
  Calendar,
  Users,
  MapPin,
  Building,
  FileText,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';
import ViewSalesInquiryModal from '../dashboard/ViewSalesInquiryModal';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { ConsultantInquiry } from '@/types/data';

// Status configurations
const STATUS_CONFIG = {
  RECEIVED: { label: 'Diterima', color: 'bg-gray-100 text-gray-700', border: 'border-gray-300' },
  REVIEWING: {
    label: 'Sedang Dikaji',
    color: 'bg-blue-100 text-blue-700',
    border: 'border-blue-300',
  },
  PROPOSAL: {
    label: 'Membuat Proposal',
    color: 'bg-purple-100 text-purple-700',
    border: 'border-purple-300',
  },
  NEGOTIATION: {
    label: 'Negosiasi',
    color: 'bg-orange-100 text-orange-700',
    border: 'border-orange-300',
  },
  CLOSED: { label: 'Selesai', color: 'bg-green-100 text-green-700', border: 'border-green-300' },
} as const;

const STATUSES: (keyof typeof STATUS_CONFIG)[] = [
  'RECEIVED',
  'REVIEWING',
  'PROPOSAL',
  'NEGOTIATION',
  'CLOSED',
];

export default function ConsultantInquiryPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [search, setSearch] = useState('');
  const [inquiries, setInquiries] = useState<ConsultantInquiry[]>([]);
  const [selected, setSelected] = useState<ConsultantInquiry | null>(null);
  const [filter, setFilter] = useState<string>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // ============================================================
  // FETCH DATA
  // ============================================================
  const fetchInquiries = useCallback(async () => {
    if (sessionStatus !== 'authenticated' || !session?.user?.id) {
      console.warn('User not authenticated');
      return;
    }

    try {
      setIsRefreshing(true);
      const res = await fetch(`/api/consultant/inquiries`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error('API Error:', errorData);
        toast.error(errorData.error || 'Gagal mengambil data inquiry');
        return;
      }

      const data: ConsultantInquiry[] = await res.json();

      if (!Array.isArray(data)) {
        console.error('Invalid response format:', data);
        toast.error('Format data tidak valid');
        return;
      }

      // Validate and process data while keeping string dates
      const processedData = data.map((item) => {
        // Ensure all required fields exist
        const processedItem: ConsultantInquiry = {
          ...item,
          // Ensure dates are strings as expected by the type
          assignedAt: item.assignedAt || new Date().toISOString(),
          updatedAt: item.updatedAt || new Date().toISOString(),
          inquiry: {
            ...item.inquiry,
            // Ensure inquiry dates are strings
            inquiryDate: item.inquiry?.inquiryDate || new Date().toISOString(),
            departureEstimate: item.inquiry?.departureEstimate || null,
          },
        };
        return processedItem;
      });

      setInquiries(processedData);
      setLastUpdate(new Date());

      if (processedData.length === 0) {
        toast.info('Belum ada inquiry yang diassign kepada Anda');
      } else {
        toast.success(`Memuat ${processedData.length} inquiry`);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      toast.error('Terjadi kesalahan saat memuat data');
    } finally {
      setIsRefreshing(false);
    }
  }, [session?.user?.id, sessionStatus]);

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchInquiries();
    }
  }, [fetchInquiries, sessionStatus]);

  // ============================================================
  // UPDATE STATUS
  // ============================================================
  const updateStatus = useCallback(
    async (consultantInquiryId: string, newStatus: keyof typeof STATUS_CONFIG) => {
      try {
        const res = await fetch('/api/consultant/inquiries', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: consultantInquiryId, status: newStatus }),
        });

        const result = await res.json();

        if (!res.ok) {
          console.error('Error updating status:', result);
          toast.error(result.error || 'Gagal update status');
          return;
        }

        // Update local state immediately for better UX
        setInquiries((prev) =>
          prev.map((item) => (item.id === result.data.id ? { ...item, ...result.data } : item))
        );

        // Update selected modal if open
        setSelected((current) => {
          if (current?.id === result.data.id) {
            return { ...current, ...result.data };
          }
          return current;
        });

        const statusLabel = STATUS_CONFIG[newStatus]?.label || newStatus;
        toast.success(`Status berhasil diubah ke ${statusLabel}`);
      } catch (err) {
        console.error('Update status error:', err);
        toast.error('Gagal update status');
      }
    },
    []
  );

  // ============================================================
  // UPDATE NOTES & COMPLETE
  // ============================================================
  const handleUpdate = useCallback(
    async (id: string, notes: string, isComplete: boolean): Promise<ConsultantInquiry | null> => {
      try {
        const res = await fetch(`/api/consultant/inquiries/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes, isComplete }),
        });

        if (!res.ok) {
          const errorData = await res.json();
          toast.error(errorData.error || 'Gagal update inquiry');
          return null;
        }

        const result = await res.json();

        if (!result.success) {
          toast.error(result.message || 'Update gagal');
          return null;
        }

        const updated: ConsultantInquiry = result.data;

        // Update local state
        setInquiries((prev) =>
          prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
        );

        // Update selected modal if open
        setSelected((current) => {
          if (current?.id === updated.id) {
            return { ...current, ...updated };
          }
          return current;
        });

        toast.success(isComplete ? 'Dokumen telah ditandai lengkap!' : 'Catatan berhasil disimpan');

        return updated;
      } catch (err) {
        console.error('Update error:', err);
        toast.error('Terjadi kesalahan jaringan');
        return null;
      }
    },
    []
  );

  // ============================================================
  // PUSHER - Real-time Updates
  // ============================================================
  useEffect(() => {
    if (!session?.user?.id) return;

    const consultantId = session.user.id;
    const channelName = `consultant-inquiry-${consultantId}`;

    try {
      const channel = pusherClient.subscribe(channelName);

      const handleStatusUpdate = (payload: ConsultantInquiry) => {
        if (!payload?.id) return;

        setInquiries((prev) => {
          const exists = prev.some((it) => it.id === payload.id);
          if (exists) {
            return prev.map((it) => (it.id === payload.id ? { ...it, ...payload } : it));
          }
          return prev;
        });

        setSelected((current) =>
          current?.id === payload.id ? { ...current, ...payload } : current
        );
        setLastUpdate(new Date());
      };

      const handleNewAssignment = (payload: ConsultantInquiry) => {
        if (!payload?.id) return;

        setInquiries((prev) => {
          const exists = prev.some((it) => it.id === payload.id);
          return exists ? prev : [payload, ...prev];
        });

        setLastUpdate(new Date());
        toast.success('Inquiry baru telah di-assign kepada Anda!', {
          duration: 4000,
          action: {
            label: 'Lihat',
            onClick: () => setSelected(payload),
          },
        });
      };

      const handleInquiryUpdate = (payload: ConsultantInquiry) => {
        if (!payload?.id) return;

        setInquiries((prev) =>
          prev.map((item) => (item.id === payload.id ? { ...item, ...payload } : item))
        );

        setSelected((current) =>
          current?.id === payload.id ? { ...current, ...payload } : current
        );
        setLastUpdate(new Date());
      };

      const handleAssignmentRemoved = (payload: { id: string }) => {
        if (!payload?.id) return;

        setInquiries((prev) => prev.filter((item) => item.id !== payload.id));

        setSelected((current) => {
          if (current?.id === payload.id) {
            toast.warning('Inquiry ini telah dihapus dari assignment Anda');
            return null;
          }
          return current;
        });

        setLastUpdate(new Date());
      };

      // Bind events
      channel.bind('status:update', handleStatusUpdate);
      channel.bind('inquiry:assigned', handleNewAssignment);
      channel.bind('inquiry:update', handleInquiryUpdate);
      channel.bind('inquiry:removed', handleAssignmentRemoved);

      // Cleanup
      return () => {
        channel.unbind_all();
        pusherClient.unsubscribe(channelName);
      };
    } catch (error) {
      console.error('Pusher subscription error:', error);
    }
  }, [session?.user?.id]);

  // ============================================================
  // FILTER & SEARCH
  // ============================================================
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      if (!item || !item.inquiry) return false;

      if (filter !== 'ALL' && item.status !== filter) return false;

      const searchTerm = search.trim().toLowerCase();
      if (!searchTerm) return true;

      const { inquiry } = item;
      const { lead, sales } = inquiry;

      const searchFields = [
        inquiry.companyName,
        inquiry.picName,
        inquiry.contact,
        inquiry.email,
        inquiry.visitType,
        inquiry.destinations,
        sales?.fullname,
        lead?.companyName,
        lead?.picName,
        lead?.contact,
      ];

      return searchFields.some((field) => field?.toString().toLowerCase().includes(searchTerm));
    });
  }, [inquiries, filter, search]);

  // ============================================================
  // STATISTICS
  // ============================================================
  const stats = useMemo(() => {
    const total = inquiries.length;
    const inProgress = inquiries.filter(
      (i) => i.status === 'REVIEWING' || i.status === 'PROPOSAL' || i.status === 'NEGOTIATION'
    ).length;
    const incomplete = inquiries.filter((i) => !i.isComplete).length;
    const completed = inquiries.filter((i) => i.status === 'CLOSED').length;
    const received = inquiries.filter((i) => i.status === 'RECEIVED').length;

    return {
      total,
      inProgress,
      incomplete,
      completed,
      received,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      progressRate: total > 0 ? Math.round((inProgress / total) * 100) : 0,
    };
  }, [inquiries]);

  // ============================================================
  // HELPER FUNCTIONS
  // ============================================================
  const formatDate = (dateString: Date | string | null | undefined): string => {
    if (!dateString) return '-';

    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;

      if (isNaN(date.getTime())) return 'Tanggal tidak valid';

      return format(date, 'dd MMM yyyy', { locale: id });
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Format salah';
    }
  };

  const getCompanyName = (item: ConsultantInquiry): string => {
    return (
      item.inquiry.lead?.companyName || item.inquiry.companyName || 'Tidak ada nama perusahaan'
    );
  };

  // ============================================================
  // LOADING & AUTH STATES
  // ============================================================
  if (sessionStatus === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-700">Memuat Dashboard</p>
            <p className="text-sm text-gray-500">Menyiapkan data inquiry Anda...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Akses Ditolak</h2>
          <p className="text-gray-600 mb-6">Silakan login untuk mengakses dashboard consultant.</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="top-0 z-40 backdrop-blur-lg border-gray-200">
        <div className="px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Inquiry Management
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Halo, <span className="font-semibold">{session.user.fullname || 'Consultant'}</span>{' '}
                • Kelola inquiry yang ditugaskan kepada Anda
              </p>
            </div>

            <div className="flex items-center gap-3">
              {lastUpdate && (
                <div className="hidden sm:block text-xs text-gray-500 px-3 py-1.5 bg-gray-100 rounded-lg">
                  Update:{' '}
                  {lastUpdate.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              )}

              <button
                onClick={fetchInquiries}
                disabled={isRefreshing}
                className="p-2.5 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 transition-all hover:shadow-md disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw
                  className={`w-5 h-5 text-gray-600 ${isRefreshing ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 md:px-6 max-w-7xl mx-auto">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari inquiry berdasarkan nama perusahaan, PIC, atau destinasi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all placeholder:text-gray-400"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-3.5 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <Filter className="w-5 h-5" />
                <span className="font-medium">Filter</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Filter Status</h3>
                <button
                  onClick={() => setFilter('ALL')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  Reset Filter
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {['ALL', ...STATUSES].map((s) => {
                  const count =
                    s === 'ALL' ? inquiries.length : inquiries.filter((i) => i.status === s).length;
                  const isActive = filter === s;

                  return (
                    <button
                      key={s}
                      onClick={() => setFilter(s)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 transition-all ${
                        isActive
                          ? 'bg-blue-600 text-white border-blue-600 shadow-lg scale-105'
                          : 'bg-white hover:bg-gray-50 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <span className="font-medium">
                        {s === 'ALL'
                          ? 'SEMUA'
                          : STATUS_CONFIG[s as keyof typeof STATUS_CONFIG].label}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          isActive ? 'bg-white/20' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Inquiry</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">{stats.received} baru diterima</div>
          </div>

          <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-2xl border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Dalam Progress</p>
                <p className="text-3xl font-bold text-purple-700">{stats.inProgress}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-xl">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1">
                <span>Progress Rate</span>
                <span>{stats.progressRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.progressRate}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-amber-50 p-6 rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Belum Lengkap</p>
                <p className="text-3xl font-bold text-amber-600">{stats.incomplete}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">Perlu perhatian segera</div>
          </div>

          <div className="bg-gradient-to-br from-white to-green-50 p-6 rounded-2xl border border-green-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Selesai</p>
                <p className="text-3xl font-bold text-green-700">{stats.completed}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1">
                <span>Completion Rate</span>
                <span>{stats.completionRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.completionRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Content - ONLY LIST VIEW NOW */}
        {filteredInquiries.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {search ? 'Tidak ada hasil pencarian' : 'Belum ada inquiry'}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto mb-6">
              {search
                ? 'Coba gunakan kata kunci yang berbeda atau reset filter'
                : 'Inquiry yang diassign kepada Anda akan muncul di sini'}
            </p>
            {search && (
              <button
                onClick={() => {
                  setSearch('');
                  setFilter('ALL');
                }}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50 border-b">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-700">Customer</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Destinasi</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Tanggal</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Kelengkapan</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInquiries.map((item) => {
                    const { inquiry } = item;
                    const statusConfig = STATUS_CONFIG[item.status];
                    const companyName = getCompanyName(item);

                    return (
                      <tr
                        key={item.id}
                        className="border-b hover:bg-gray-50 transition-colors group"
                      >
                        <td className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-blue-50 rounded-lg">
                              <Building className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                                {companyName}
                              </p>
                              <p className="text-sm text-gray-600">{inquiry.picName}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-gray-500">
                                  {inquiry.visitType || 'Tidak ada tipe kunjungan'}
                                </span>
                                {inquiry.pax && (
                                  <span className="text-xs text-gray-500">• {inquiry.pax} pax</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {inquiry.destinations?.split(',')[0] || '-'}
                            </span>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm">{formatDate(inquiry.inquiryDate)}</span>
                          </div>
                        </td>

                        <td className="p-4">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              updateStatus(item.id, e.target.value as keyof typeof STATUS_CONFIG)
                            }
                            className={`w-full px-3 py-1.5 rounded-lg border text-sm font-medium cursor-pointer transition-all hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200 ${statusConfig.color} ${statusConfig.border}`}
                          >
                            {STATUSES.map((s) => {
                              const config = STATUS_CONFIG[s];
                              return (
                                <option key={s} value={s} className="bg-white">
                                  {config.label}
                                </option>
                              );
                            })}
                          </select>
                        </td>

                        <td className="p-4">
                          <div
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
                              item.isComplete
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {item.isComplete ? (
                              <>
                                <CheckCircle className="w-4 h-4" />
                                Lengkap
                              </>
                            ) : (
                              <>
                                <Clock className="w-4 h-4" />
                                Belum
                              </>
                            )}
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex gap-2">
                            <button
                              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all hover:scale-105 active:scale-95 text-sm font-medium cursor-pointer"
                              onClick={() => setSelected(item)}
                            >
                              Detail
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary */}
        {filteredInquiries.length > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-sm text-gray-600">
              Menampilkan <span className="font-semibold">{filteredInquiries.length}</span> dari{' '}
              <span className="font-semibold">{inquiries.length}</span> inquiry
            </div>
          </div>
        )}
      </main>

      {/* MODAL */}
      {selected && (
        <ViewSalesInquiryModal
          inquiry={selected}
          onClose={() => setSelected(null)}
          onUpdateComplete={handleUpdate}
        />
      )}
    </div>
  );
}

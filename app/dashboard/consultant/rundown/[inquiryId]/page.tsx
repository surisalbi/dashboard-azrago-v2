// app/dashboard/consultant/rundown/[inquiryId]/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Loader2,
  Plus,
  Lock,
  Unlock,
  FileDown,
  Eye,
  Edit3,
  AlertCircle,
  Calendar,
  Users,
  MapPin,
  Clock,
  ArrowLeft,
  Building,
  User,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import RundownTable from '../RundownTable';
import DayCard from '../DayCard';
import { EmptyState } from '../EmptyState';

// Import types dari types/data.ts - SESUAIKAN DENGAN TYPES ANDA
import {
  Inquiry as InquiryType,
  Rundown as RundownType,
  RundownDay as RundownDayType,
  RundownItem as RundownItemType,
  RundownCategory as RundownCategoryType,
  DealStatus,
  LeadStatus,
  User as UserType,
  Lead,
} from '@/types/data';

// ===============================
// LOCAL TYPES (Untuk komponen ini saja)
// ===============================
// HAPUS tipe yang sudah ada di import, gunakan dari types/data.ts

type RundownData = {
  inquiry: InquiryType;
  rundown: RundownType;
};

// ===============================
// HELPER FUNCTIONS
// ===============================
function getCategoryLabel(category: RundownCategoryType): string {
  const labels: Record<RundownCategoryType, string> = {
    HOTEL: 'Hotel',
    TRANSPORT: 'Transport',
    RESTO: 'Resto',
    TOURIST_SPOT: 'Wisata',
    ATTRACTION: 'Atraksi',
    FREE_TEXT: 'Text',
  };
  return labels[category] || category;
}

function getInquiryStatusLabel(
  status: DealStatus | LeadStatus | string | null | undefined
): string {
  if (!status) return 'Unknown';

  const statusLabels: Record<string, string> = {
    // DealStatus
    DEAL: 'Deal',
    LOST: 'Lost',
    HOLD: 'Hold',
    EXPIRED: 'Expired',
    // LeadStatus
    HOT: 'Hot',
    WARM: 'Warm',
    COLD: 'Cold',
  };

  return statusLabels[status] || status;
}

function formatDate(dateString: string | Date | null | undefined): string {
  if (!dateString) return '-';
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) return 'Tanggal tidak valid';
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Format salah';
  }
}

function formatDateTime(dateString: string | Date | null | undefined): string {
  if (!dateString) return '-';
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) return 'Tanggal tidak valid';
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Format salah';
  }
}

// ===============================
// MAIN COMPONENT
// ===============================
export default function RundownPage() {
  const router = useRouter();
  const params = useParams();
  const inquiryId = params.inquiryId as string;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RundownData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [isProcessing, setIsProcessing] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    totalDays: 0,
    totalItems: 0,
    categoryCount: {} as Record<RundownCategoryType, number>,
  });

  // ===============================
  // LOAD DATA
  // ===============================
  async function loadData() {
    if (!inquiryId) {
      setError('Inquiry ID tidak ditemukan');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/consultant/rundown/${inquiryId}`);

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Gagal memuat data rundown');
      }

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || 'Gagal memuat data rundown');
      }

      const rundownData = result.data as RundownData;

      // Set data
      setData(rundownData);

      // Calculate stats
      calculateStats(rundownData.rundown);

      setError(null);
    } catch (err: any) {
      console.error('Error loading rundown:', err);
      setError(err.message);
      toast.error(err.message || 'Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (inquiryId) {
      loadData();
    }
  }, [inquiryId]);

  // ===============================
  // CALCULATE STATS
  // ===============================
  function calculateStats(rundownData: RundownType) {
    const totalDays = rundownData.days?.length || 0;
    const totalItems =
      rundownData.days?.reduce((sum, day) => sum + (day.items?.length || 0), 0) || 0;

    const categoryCount: Record<RundownCategoryType, number> = {} as Record<
      RundownCategoryType,
      number
    >;
    rundownData.days?.forEach((day) => {
      day.items?.forEach((item) => {
        const category = item.category as RundownCategoryType;
        categoryCount[category] = (categoryCount[category] || 0) + 1;
      });
    });

    setStats({ totalDays, totalItems, categoryCount });
  }

  // ===============================
  // TOGGLE LOCK
  // ===============================
  async function toggleLock() {
    if (!data?.rundown) return;

    // Validasi sebelum lock
    if (!data.rundown.isLocked) {
      const emptyDays = data.rundown.days.filter((day) => !day.items || day.items.length === 0);
      if (emptyDays.length > 0) {
        toast.error(
          `Tidak dapat mengunci. Hari ${emptyDays.map((d) => d.dayNumber).join(', ')} masih kosong.`
        );
        return;
      }
    }

    setIsProcessing(true);
    try {
      const toastId = toast.loading(
        data.rundown.isLocked ? 'Membuka rundown...' : 'Mengunci rundown...'
      );

      const res = await fetch('/api/consultant/rundown/lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rundownId: data.rundown.id,
          lock: !data.rundown.isLocked,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Gagal mengubah status lock');
      }

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || 'Gagal mengubah status lock');
      }

      toast.success(
        data.rundown.isLocked ? 'Rundown berhasil di-unlock' : 'Rundown berhasil di-lock',
        {
          id: toastId,
        }
      );

      // Update local state
      setData((prev) =>
        prev
          ? {
              ...prev,
              rundown: {
                ...prev.rundown,
                isLocked: !prev.rundown.isLocked,
                updatedAt: new Date().toISOString(),
              },
            }
          : null
      );
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  }

  // ===============================
  // ADD DAY
  // ===============================
  async function addDay() {
    if (!data?.rundown) return;

    // Cek jika rundown terkunci atau sedang diproses
    if (data.rundown.isLocked || isProcessing) {
      toast.error('Tidak dapat menambah hari saat rundown terkunci atau sedang diproses');
      return;
    }

    setIsProcessing(true);
    try {
      const nextDayNumber = (data.rundown.days[data.rundown.days.length - 1]?.dayNumber || 0) + 1;

      const res = await fetch('/api/consultant/rundown/days', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rundownId: data.rundown.id,
          dayNumber: nextDayNumber,
          title: `Hari ${nextDayNumber}`,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Gagal menambah hari');
      }

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || 'Gagal menambah hari');
      }

      toast.success('Day baru berhasil ditambahkan');
      await loadData(); // Reload data
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  }

  // ===============================
  // EXPORT PDF
  // ===============================
  async function handleExportPDF() {
    if (!data?.rundown) return;

    if (!data.rundown.isLocked) {
      toast.error('Rundown harus di-lock terlebih dahulu sebelum export PDF');
      return;
    }

    setIsProcessing(true);
    try {
      const toastId = toast.loading('Membuat PDF...');

      const res = await fetch(`/api/consultant/rundown/${data.rundown.id}/pdf`);

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Gagal membuat PDF');
      }

      // Download PDF
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      // Create filename from company name or inquiry ID
      const companyName = data.inquiry.lead?.companyName || data.inquiry.companyName || 'client';
      const cleanName = companyName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const dateStr = new Date().toISOString().split('T')[0];
      a.download = `rundown_${cleanName}_${dateStr}.pdf`;

      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('PDF berhasil di-download', { id: toastId });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  }

  // ===============================
  // NAVIGATE BACK
  // ===============================
  function handleGoBack() {
    router.push('/dashboard/consultant/dashboard');
  }

  // ===============================
  // LOADING STATE
  // ===============================
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-700">Memuat Rundown</p>
            <p className="text-sm text-gray-500">Menyiapkan data perjalanan...</p>
          </div>
        </div>
      </div>
    );
  }

  // ===============================
  // ERROR STATE
  // ===============================
  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-lg border border-red-200">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Terjadi Kesalahan</h2>
              <p className="text-gray-600 mb-6">{error || 'Data tidak ditemukan'}</p>
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={handleGoBack}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <ArrowLeft size={18} />
                Kembali ke Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { inquiry, rundown } = data;
  const companyName = inquiry.lead?.companyName || inquiry.companyName || 'Customer';
  const hasDays = rundown.days && rundown.days.length > 0;

  // ===============================
  // MAIN UI
  // ===============================
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={handleGoBack}
                className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft size={20} />
                <span className="font-medium">Kembali</span>
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Rundown Perjalanan
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <Building size={12} />
                  {companyName}
                  <span className="text-gray-400">•</span>
                  <User size={12} />
                  {inquiry.picName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                Status: {getInquiryStatusLabel(inquiry.statusInquiry)}
              </div>
              {rundown.isLocked ? (
                <div className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-2">
                  <CheckCircle size={14} />
                  Terkunci
                </div>
              ) : (
                <div className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium flex items-center gap-2">
                  <AlertCircle size={14} />
                  Dapat Diedit
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="px-4 py-6 md:px-6 max-w-7xl mx-auto">
        {/* Inquiry Info Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-1">
              <p className="text-xs text-gray-500 flex items-center gap-2">
                <MapPin size={12} />
                Destinasi
              </p>
              <p className="font-medium text-gray-900">{inquiry.destinations || '-'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-gray-500 flex items-center gap-2">
                <Clock size={12} />
                Durasi
              </p>
              <p className="font-medium text-gray-900">
                {inquiry.durationDays
                  ? `${inquiry.durationDays} hari ${inquiry.durationNights ? `(${inquiry.durationNights} malam)` : ''}`
                  : '-'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-gray-500 flex items-center gap-2">
                <Users size={12} />
                Peserta
              </p>
              <p className="font-medium text-gray-900">
                {inquiry.pax ? `${inquiry.pax} orang` : '-'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-gray-500 flex items-center gap-2">
                <Calendar size={12} />
                Keberangkatan
              </p>
              <p className="font-medium text-gray-900">{formatDate(inquiry.departureEstimate)}</p>
            </div>
          </div>

          {hasDays && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex flex-wrap gap-3">
                <div className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm">
                  <span className="font-semibold">{stats.totalDays}</span> Hari
                </div>
                <div className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-sm">
                  <span className="font-semibold">{stats.totalItems}</span> Aktivitas
                </div>
                {Object.entries(stats.categoryCount).map(([cat, count]) => (
                  <div
                    key={cat}
                    className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs"
                  >
                    {getCategoryLabel(cat as RundownCategoryType)}:{' '}
                    <span className="font-semibold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            {hasDays && (
              <div className="flex border-2 border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('edit')}
                  disabled={rundown.isLocked}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 ${
                    viewMode === 'edit'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
                  }`}
                >
                  <Edit3 size={16} />
                  Edit
                </button>
                <button
                  onClick={() => setViewMode('preview')}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 ${
                    viewMode === 'preview'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Eye size={16} />
                  Preview
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportPDF}
              disabled={!rundown.isLocked || isProcessing}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                rundown.isLocked
                  ? 'bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow-md'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
              title={
                rundown.isLocked
                  ? 'Export sebagai PDF'
                  : 'Lock rundown terlebih dahulu untuk export'
              }
            >
              <FileDown size={16} />
              Export PDF
            </button>

            <button
              onClick={toggleLock}
              disabled={!hasDays || isProcessing}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                !hasDays
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : rundown.isLocked
                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm hover:shadow-md'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md'
              }`}
              title={
                !hasDays
                  ? 'Tambahkan day terlebih dahulu'
                  : rundown.isLocked
                    ? 'Unlock untuk mengedit'
                    : 'Lock untuk finalisasi'
              }
            >
              {rundown.isLocked ? (
                <>
                  <Unlock size={16} />
                  Unlock
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Lock
                </>
              )}
            </button>
          </div>
        </div>

        {/* Lock Warning */}
        {rundown.isLocked && (
          <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-xl flex items-start gap-3">
            <AlertCircle className="text-yellow-700 flex-shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <p className="font-semibold text-yellow-900 mb-1">Rundown Terkunci</p>
              <p className="text-sm text-yellow-800">
                Rundown ini sudah di-lock dan tidak dapat diubah. Klik <strong>Unlock</strong> untuk
                melakukan perubahan.
              </p>
            </div>
          </div>
        )}

        {/* Content */}
        {!hasDays ? (
          <EmptyState onAddDay={addDay} />
        ) : viewMode === 'edit' ? (
          // EDIT MODE - Show Day Cards
          <div className="space-y-4">
            {rundown.days.map((day) => (
              <DayCard key={day.id} day={day} isLocked={rundown.isLocked} onReload={loadData} />
            ))}
          </div>
        ) : (
          // PREVIEW MODE - Show Table
          <RundownTable rundown={rundown} inquiry={inquiry} isLocked={rundown.isLocked} />
        )}

        {/* Add Day Button */}
        {!rundown.isLocked && hasDays && (
          <div className="mt-6">
            <button
              onClick={addDay}
              disabled={isProcessing}
              className="w-full border-2 border-dashed border-gray-300 rounded-xl py-6 hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center gap-3 text-gray-600 hover:text-blue-600 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={24} className="group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-lg">Tambah Hari</span>
              {isProcessing && <Loader2 className="animate-spin" size={18} />}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

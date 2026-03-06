// app/dashboard/consultant/rundown/RundownTable.tsx

import { Clock, Hotel, Bus, UtensilsCrossed, MapPin, Ticket, FileText } from 'lucide-react';
import { JSX } from 'react';

// Import types dari types/data.ts
import {
  Rundown as RundownType,
  RundownDay as RundownDayType,
  RundownItem as RundownItemType,
  RundownCategory as RundownCategoryType,
  Inquiry as InquiryType,
} from '@/types/data';

interface RundownTableProps {
  rundown: RundownType;
  inquiry?: InquiryType;
  // Tambahkan prop isLocked jika diperlukan (optional)
  isLocked?: boolean;
}

export default function RundownTable({ rundown, inquiry, isLocked }: RundownTableProps) {
  // Jika isLocked tidak dikirim, gunakan rundown.isLocked
  const lockedStatus = isLocked !== undefined ? isLocked : rundown.isLocked;

  // Helper function untuk format tanggal
  const formatDate = (dateString: string | Date | null | undefined): string => {
    if (!dateString) return '';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return 'Tanggal tidak valid';
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  // Helper function untuk format hari dalam seminggu
  const formatWeekday = (dateString: string | Date | null | undefined): string => {
    if (!dateString) return '';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString('id-ID', {
        weekday: 'long',
      });
    } catch {
      return '';
    }
  };

  // Calculate total items
  const totalItems = rundown.days?.reduce((sum, day) => sum + (day.items?.length || 0), 0) || 0;

  // Get last update date
  const lastUpdateDate = rundown.updatedAt ? new Date(rundown.updatedAt) : new Date();

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl p-6">
        <h2 className="text-2xl font-bold mb-2">{rundown.title || 'Rundown Perjalanan'}</h2>
        {inquiry && (
          <div className="flex flex-wrap gap-4 text-sm opacity-90">
            <div>
              <span className="font-semibold">Klien:</span> {inquiry.companyName || inquiry.picName}
            </div>
            {inquiry.destinations && (
              <div>
                <span className="font-semibold">Destinasi:</span> {inquiry.destinations}
              </div>
            )}
            {inquiry.pax && (
              <div>
                <span className="font-semibold">Peserta:</span> {inquiry.pax} orang
              </div>
            )}
            {inquiry.durationDays && (
              <div>
                <span className="font-semibold">Durasi:</span> {inquiry.durationDays} hari
                {inquiry.durationNights && ` (${inquiry.durationNights} malam)`}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Days Table */}
      {rundown.days?.map((day) => (
        <div
          key={day.id}
          className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden"
        >
          {/* Day Header */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">{day.title || `Hari ${day.dayNumber}`}</h3>
                <p className="text-sm opacity-90 mt-1">Day {day.dayNumber}</p>
              </div>
              {day.date && (
                <div className="text-right">
                  <p className="text-sm opacity-90">{formatWeekday(day.date)}</p>
                  <p className="font-semibold">{formatDate(day.date)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          {!day.items || day.items.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              <p className="text-sm">Belum ada aktivitas untuk hari ini</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">
                      Waktu
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-40">
                      Kategori
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Aktivitas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Keterangan
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {day.items.map((item) => {
                    const categoryInfo = getCategoryInfo(item.category);

                    return (
                      <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                            <Clock size={16} className="text-gray-400" />
                            {item.time || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${categoryInfo.color}`}
                          >
                            {categoryInfo.icon}
                            {categoryInfo.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 mb-1">{item.title}</div>
                          {(item.referenceId || item.referenceType) && (
                            <div className="text-xs text-gray-500">
                              {item.referenceType && `${item.referenceType}`}
                              {item.referenceId && ` #${item.referenceId}`}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600 max-w-md">{item.notes || '-'}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}

      {/* Summary */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
        <h4 className="font-semibold text-gray-900 mb-4">Ringkasan Rundown</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Total Hari</p>
            <p className="text-2xl font-bold text-indigo-600">{rundown.days?.length || 0}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Total Aktivitas</p>
            <p className="text-2xl font-bold text-purple-600">{totalItems}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Status Rundown</p>
            <p
              className={`text-lg font-bold ${lockedStatus ? 'text-green-600' : 'text-yellow-600'}`}
            >
              {lockedStatus ? '🔒 Terkunci' : '🔓 Terbuka'}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Terakhir Update</p>
            <p className="text-sm font-medium text-gray-700">
              {lastUpdateDate.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>

        {/* Category Breakdown */}
        {totalItems > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h5 className="font-semibold text-gray-900 mb-3">Breakdown Kategori</h5>
            <div className="flex flex-wrap gap-2">
              {(() => {
                const categoryCount: Record<RundownCategoryType, number> = {} as Record<
                  RundownCategoryType,
                  number
                >;
                rundown.days?.forEach((day) => {
                  day.items?.forEach((item) => {
                    const category = item.category as RundownCategoryType;
                    categoryCount[category] = (categoryCount[category] || 0) + 1;
                  });
                });

                return Object.entries(categoryCount).map(([category, count]) => {
                  const categoryInfo = getCategoryInfo(category as RundownCategoryType);
                  return (
                    <div
                      key={category}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg ${categoryInfo.color.replace('text-', 'text-gray-800 ')} border`}
                    >
                      {categoryInfo.icon}
                      <span className="font-medium">{categoryInfo.label}:</span>
                      <span className="font-bold">{count}</span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper function to get category information
function getCategoryInfo(category: RundownCategoryType): {
  icon: JSX.Element;
  label: string;
  color: string;
} {
  const categoryMap: Record<
    RundownCategoryType,
    { icon: JSX.Element; label: string; color: string }
  > = {
    FREE_TEXT: {
      icon: <FileText size={14} />,
      label: 'Free Text',
      color: 'bg-gray-100 text-gray-700',
    },
    HOTEL: {
      icon: <Hotel size={14} />,
      label: 'Hotel',
      color: 'bg-blue-100 text-blue-700',
    },
    TRANSPORT: {
      icon: <Bus size={14} />,
      label: 'Transport',
      color: 'bg-green-100 text-green-700',
    },
    RESTO: {
      icon: <UtensilsCrossed size={14} />,
      label: 'Restaurant',
      color: 'bg-orange-100 text-orange-700',
    },
    TOURIST_SPOT: {
      icon: <MapPin size={14} />,
      label: 'Wisata',
      color: 'bg-purple-100 text-purple-700',
    },
    ATTRACTION: {
      icon: <Ticket size={14} />,
      label: 'Atraksi',
      color: 'bg-pink-100 text-pink-700',
    },
  };

  return (
    categoryMap[category] || {
      icon: <FileText size={14} />,
      label: category,
      color: 'bg-gray-100 text-gray-700',
    }
  );
}

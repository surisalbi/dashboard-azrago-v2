// components/consultant/assignment-rundown/RundownDetailModal.tsx
'use client';

import React from 'react';
import {
  X,
  Calendar,
  Clock,
  Users,
  MapPin,
  FileText,
  Lock,
  Unlock,
  CheckCircle,
  AlertCircle,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
// components/consultant/assignment-rundown/RundownDetailModal.tsx

import { Rundown as RundownType } from '@/types/data';

interface Props {
  rundown: RundownType;
  onClose: () => void;
  onUnlock?: (rundownId: string) => void;
  formatDate: (date: string | Date | null) => string;
  formatDateTime: (date: string | Date | null) => string;
}

export default function RundownDetailModal({
  rundown,
  onClose,
  onUnlock,
  formatDate,
  formatDateTime,
}: Props) {
  const safeFormatDate = (date: string | Date | null | undefined) => {
    if (!date) return '-';
    return formatDate(date);
  };

  const safeFormatDateTime = (date: string | Date | null | undefined) => {
    if (!date) return '-';
    return formatDateTime(date);
  };

  // 🔥 Get consultant dengan fallback
  const getConsultant = () => {
    if (rundown.consultant) {
      return rundown.consultant;
    }

    // Fallback: cari dari inquiry.consultantInquiries
    if (rundown.inquiry?.consultantInquiries?.[0]?.consultant) {
      return rundown.inquiry.consultantInquiries[0].consultant;
    }

    // Default jika tidak ada
    return { id: 0, fullname: 'Unknown Consultant' };
  };

  const consultant = getConsultant();

  // 🔥 Get inquiry dengan fallback
  const getInquiry = () => {
    if (rundown.inquiry) {
      return rundown.inquiry;
    }

    // Return minimal data jika inquiry tidak ada
    return {
      id: rundown.inquiryId || '',
      companyName: null,
      picName: 'Unknown',
      contact: '',
      pax: null,
      destinations: null,
      durationDays: null,
      durationNights: null,
      departureEstimate: null,
      sales: { id: 0, fullname: 'Unknown Sales' },
      lead: null,
      paymentStatus: null,
    };
  };

  const inquiry = getInquiry();

  // 🔥 Get payment status
  const getPaymentStatus = () => {
    if (inquiry.paymentStatus?.fullyPaid) {
      return {
        label: 'LUNAS',
        color: 'green',
        icon: <CheckCircle className="w-5 h-5" />,
      };
    } else if (inquiry.paymentStatus?.dpPaid) {
      return {
        label: 'DP DIBayar',
        color: 'blue',
        icon: <AlertCircle className="w-5 h-5" />,
      };
    } else {
      return {
        label: 'BELUM BAYAR',
        color: 'yellow',
        icon: <AlertCircle className="w-5 h-5" />,
      };
    }
  };

  const paymentStatus = getPaymentStatus();

  // 🔥 Category helpers
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      HOTEL: 'bg-blue-100 text-blue-800',
      TRANSPORT: 'bg-green-100 text-green-800',
      RESTO: 'bg-yellow-100 text-yellow-800',
      TOURIST_SPOT: 'bg-purple-100 text-purple-800',
      ATTRACTION: 'bg-pink-100 text-pink-800',
      FREE_TEXT: 'bg-gray-100 text-gray-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      HOTEL: '🏨',
      TRANSPORT: '🚌',
      RESTO: '🍽️',
      TOURIST_SPOT: '🏞️',
      ATTRACTION: '🎡',
      FREE_TEXT: '📝',
    };
    return icons[category] || '📋';
  };

  const calculateTotalActivities = () => {
    return rundown.days?.reduce((total, day) => total + (day.items?.length || 0), 0) || 0;
  };

  // 🔥 Assignment status badge
  const getAssignmentStatusBadge = () => {
    if (!rundown.assignmentStatus) {
      return (
        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Belum Dikirim
        </span>
      );
    }

    switch (rundown.assignmentStatus) {
      case 'PENDING':
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Menunggu Approval
          </span>
        );
      case 'APPROVED':
        return (
          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Disetujui
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs flex items-center gap-1">
            <X className="w-3 h-3" />
            Ditolak
          </span>
        );
      case 'REVISED':
        return (
          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs flex items-center gap-1">
            <RefreshCw className="w-3 h-3" />
            Perlu Revisi
          </span>
        );
      default:
        return null;
    }
  };

  // ... rest of component dengan menggunakan:
  // - consultant (bukan rundown.consultant langsung)
  // - inquiry (bukan rundown.inquiry langsung)
  // - safeFormatDate/safeFormatDateTime
  // - paymentStatus

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{rundown.title || 'Rundown Detail'}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className="text-sm text-blue-100">Inquiry: {rundown.inquiryId}</div>
                  {rundown.isLocked ? (
                    <span className="px-2 py-1 bg-white bg-opacity-20 rounded-full text-xs flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Terkunci
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-white bg-opacity-20 rounded-full text-xs flex items-center gap-1">
                      <Unlock className="w-3 h-3" />
                      Draft
                    </span>
                  )}
                  {getAssignmentStatusBadge()}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-200px)] p-6">
          {/* Assignment Info */}
          {rundown.assignmentStatus && (
            <div className="mb-6 bg-gray-50 rounded-xl p-5">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Informasi Assignment</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rundown.assignedTo && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                      <UserCheck className="w-4 h-4" />
                      <span>Ditugaskan ke:</span>
                    </div>
                    <div className="text-lg font-medium text-gray-900">
                      {rundown.assignedTo.fullname}
                    </div>
                  </div>
                )}

                {rundown.assignedAt && (
                  <div>
                    <div className="text-sm text-gray-600">Tanggal Assignment:</div>
                    <div className="text-lg font-medium text-gray-900">
                      {safeFormatDateTime(rundown.assignedAt)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Customer Info */}
          <div className="bg-gray-50 rounded-xl p-5 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Informasi Customer</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600">Perusahaan</div>
                <div className="text-lg font-medium text-gray-900">
                  {inquiry.lead?.companyName || inquiry.companyName || 'N/A'}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">PIC</div>
                <div className="text-lg font-medium text-gray-900">
                  {inquiry.lead?.picName || inquiry.picName}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Kontak</div>
                <div className="text-lg font-medium text-gray-900">{inquiry.contact}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Pax</div>
                <div className="text-lg font-medium text-gray-900">{inquiry.pax || 0} orang</div>
              </div>
            </div>

            {inquiry.destinations && (
              <div className="mt-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>Destinasi:</span>
                </div>
                <div className="text-lg font-medium text-gray-900">{inquiry.destinations}</div>
              </div>
            )}
          </div>

          {/* Trip Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-600">Durasi</div>
                  <div className="text-lg font-bold text-gray-900">
                    {inquiry.durationDays || rundown.days?.length || 0} hari
                    {inquiry.durationNights && (
                      <span className="text-sm font-normal text-gray-600 ml-1">
                        ({inquiry.durationNights} malam)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-600">Total Aktivitas</div>
                  <div className="text-lg font-bold text-gray-900">
                    {calculateTotalActivities()} aktivitas
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-600">Team</div>
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-gray-900">
                      Consultant: {consultant.fullname}
                    </div>
                    <div className="text-sm text-gray-600">Sales: {inquiry.sales.fullname}</div>
                    {rundown.assignedTo && (
                      <div className="text-sm text-blue-600">
                        Owner: {rundown.assignedTo.fullname}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Status */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-3">Status Pembayaran</h3>
            <div className="flex items-center gap-4">
              <div
                className={`flex items-center gap-2 px-4 py-2 bg-${paymentStatus.color}-100 text-${paymentStatus.color}-800 rounded-lg`}
              >
                {paymentStatus.icon}
                <span className="font-medium">{paymentStatus.label}</span>
              </div>

              {inquiry.departureEstimate && (
                <div className="text-sm text-gray-600">
                  Estimasi Keberangkatan: {safeFormatDate(inquiry.departureEstimate)}
                </div>
              )}
            </div>
          </div>

          {/* Rundown Days */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Itinerary Per Hari</h3>
            {!rundown.days || rundown.days.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Belum ada itinerary yang dibuat</div>
            ) : (
              <div className="space-y-4">
                {rundown.days.map((day) => (
                  <div key={day.id} className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                            {day.dayNumber}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">
                              Day {day.dayNumber}: {day.title || `Hari ${day.dayNumber}`}
                            </h4>
                            {day.date && (
                              <p className="text-sm text-gray-600">{safeFormatDate(day.date)}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {day.items?.length || 0} aktivitas
                        </div>
                      </div>
                    </div>

                    <div className="p-4">
                      {!day.items || day.items.length === 0 ? (
                        <div className="text-center py-4 text-gray-500">
                          Tidak ada aktivitas untuk hari ini
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {(day.items || [])
                            .sort((a, b) => (a.order || 0) - (b.order || 0))
                            .map((item) => (
                              <div
                                key={item.id}
                                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                              >
                                <div className="flex-shrink-0">
                                  <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-lg">
                                    {getCategoryIcon(item.category)}
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <span
                                      className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}
                                    >
                                      {item.category.replace('_', ' ')}
                                    </span>
                                    {item.time && (
                                      <span className="text-sm font-medium text-gray-900">
                                        {item.time}
                                      </span>
                                    )}
                                  </div>
                                  <h5 className="font-medium text-gray-900">{item.title}</h5>
                                  {item.notes && (
                                    <p className="text-sm text-gray-600 mt-1">{item.notes}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          {rundown.notes && (
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Catatan Khusus</h4>
              <p className="text-gray-700">{rundown.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Dibuat: {safeFormatDateTime(rundown.createdAt)} • Update:{' '}
              {safeFormatDateTime(rundown.updatedAt)}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Tutup
              </button>

              {/* Condition for unlock button */}
              {rundown.isLocked &&
              (rundown.assignmentStatus === 'REJECTED' ||
                rundown.assignmentStatus === 'REVISED' ||
                (!rundown.assignmentStatus && onUnlock)) ? (
                <button
                  onClick={() => onUnlock && onUnlock(rundown.id)}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center gap-2"
                >
                  <Unlock className="w-4 h-4" />
                  Buka untuk Editing
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

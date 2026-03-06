// app/dashboard/sales/inquiry/DeleteInquiryModal.tsx

'use client';

import {
  AlertTriangle,
  X,
  Trash2,
  Hotel,
  Bus,
  Car,
  UtensilsCrossed,
  Ticket,
  Building,
  User,
  Phone,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';

type DeleteInquiryModalProps = {
  data: any;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteInquiryModal({ data, onClose, onConfirm }: DeleteInquiryModalProps) {
  const [deleting, setDeleting] = useState(false);

  // Count total requirements
  const totalRequirements =
    (data.hotelTypes?.length || 0) +
    (data.busTypes?.length || 0) +
    (data.carTypes?.length || 0) +
    (data.restoTypes?.length || 0) +
    (data.touristSpotsTypes?.length || 0);

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
    } finally {
      setDeleting(false);
    }
  };

  // Format date
  const formatDate = (dateString?: string | Date | null): string => {
    if (!dateString) return '-';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return 'Invalid date';
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '-';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in slide-in-from-bottom-4 duration-300 overflow-hidden border border-gray-200">
        {/* Header - Gradient Warning */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                <AlertTriangle className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Hapus Inquiry</h2>
                <p className="text-sm text-red-100 mt-1">
                  Tindakan ini permanen dan tidak dapat dibatalkan
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition text-white hover:scale-105"
              aria-label="Tutup"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Critical Warning */}
          <div className="bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <ShieldAlert size={20} className="text-red-600" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-red-800">
                  ⚠️ PERINGATAN: PENGHAPUSAN PERMANEN
                </p>
                <p className="text-sm text-red-700">
                  Semua data inquiry berikut akan dihapus secara permanen dari sistem. Tindakan ini
                  tidak dapat dikembalikan.
                </p>
              </div>
            </div>
          </div>

          {/* Inquiry Details Card */}
          <div className="bg-gradient-to-br from-gray-50 to-blue-50 border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Detail Inquiry yang Akan Dihapus</h3>
              <div className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                ID: {data.id}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Company Info */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Building size={14} />
                  <span>Perusahaan</span>
                </div>
                <p className="font-semibold text-gray-900">{data.companyName || '-'}</p>
              </div>

              {/* PIC Info */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <User size={14} />
                  <span>PIC</span>
                </div>
                <p className="font-semibold text-gray-900">{data.picName}</p>
              </div>

              {/* Contact Info */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Phone size={14} />
                  <span>Kontak</span>
                </div>
                <p className="font-semibold text-gray-900">{data.contact}</p>
              </div>

              {/* Destinations */}
              {data.destinations && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <MapPin size={14} />
                    <span>Destinasi</span>
                  </div>
                  <p className="font-semibold text-gray-900">{data.destinations}</p>
                </div>
              )}

              {/* Created Date */}
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Dibuat</div>
                <p className="font-semibold text-gray-900">{formatDate(data.createdAt)}</p>
              </div>

              {/* Visit Type */}
              {data.visitType && (
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">Jenis Kunjungan</div>
                  <p className="font-semibold text-gray-900">{data.visitType}</p>
                </div>
              )}
            </div>
          </div>

          {/* Requirements Summary */}
          {totalRequirements > 0 && (
            <div className="border border-amber-200 rounded-xl overflow-hidden">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-4 border-b border-amber-200">
                <h3 className="font-bold text-amber-900 flex items-center gap-2">
                  <AlertTriangle size={18} className="text-amber-600" />
                  Kebutuhan yang Akan Dihapus
                </h3>
                <p className="text-sm text-amber-700 mt-1">
                  {totalRequirements} item kebutuhan layanan akan ikut terhapus
                </p>
              </div>

              <div className="p-5 bg-gradient-to-br from-white to-amber-50">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {data.hotelTypes?.length > 0 && (
                    <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                      <Hotel size={20} className="text-blue-600 mb-2" />
                      <div className="text-xl font-bold text-gray-900">
                        {data.hotelTypes.length}
                      </div>
                      <div className="text-xs text-gray-600">Hotel</div>
                    </div>
                  )}

                  {data.busTypes?.length > 0 && (
                    <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                      <Bus size={20} className="text-green-600 mb-2" />
                      <div className="text-xl font-bold text-gray-900">{data.busTypes.length}</div>
                      <div className="text-xs text-gray-600">Bus</div>
                    </div>
                  )}

                  {data.carTypes?.length > 0 && (
                    <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                      <Car size={20} className="text-purple-600 mb-2" />
                      <div className="text-xl font-bold text-gray-900">{data.carTypes.length}</div>
                      <div className="text-xs text-gray-600">Mobil</div>
                    </div>
                  )}

                  {data.restoTypes?.length > 0 && (
                    <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 rounded-lg">
                      <UtensilsCrossed size={20} className="text-orange-600 mb-2" />
                      <div className="text-xl font-bold text-gray-900">
                        {data.restoTypes.length}
                      </div>
                      <div className="text-xs text-gray-600">Restoran</div>
                    </div>
                  )}

                  {data.touristSpotsTypes?.length > 0 && (
                    <div className="flex flex-col items-center justify-center p-3 bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200 rounded-lg">
                      <Ticket size={20} className="text-teal-600 mb-2" />
                      <div className="text-xl font-bold text-gray-900">
                        {data.touristSpotsTypes.length}
                      </div>
                      <div className="text-xs text-gray-600">Wisata</div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-amber-200">
                  <p className="text-xs text-amber-700 text-center">
                    • Semua kebutuhan di atas akan dihapus dari database
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Data Loss Warning */}
          <div className="bg-gradient-to-r from-gray-50 to-red-50 border border-gray-300 rounded-xl p-5">
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                <AlertTriangle size={16} className="text-red-600" />
                Data yang Akan Hilang
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-red-600 text-xs">✓</span>
                  </div>
                  <span className="text-gray-700">Semua data inquiry (ID: {data.id})</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-red-600 text-xs">✓</span>
                  </div>
                  <span className="text-gray-700">Seluruh kebutuhan layanan terkait</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-red-600 text-xs">✓</span>
                  </div>
                  <span className="text-gray-700">Catatan internal dan aktivitas</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-red-600 text-xs">✓</span>
                  </div>
                  <span className="text-gray-700">Riwayat pembaruan inquiry</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Final Warning */}
          <div className="bg-gradient-to-r from-red-50 to-rose-100 border-2 border-red-300 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <AlertTriangle size={20} className="text-red-600" />
              <span className="text-sm font-bold text-red-800">PERINGATAN AKHIR</span>
              <AlertTriangle size={20} className="text-red-600" />
            </div>
            <p className="text-sm text-red-700 font-medium">
              Data yang sudah dihapus TIDAK DAPAT DIKEMBALIKAN. Pastikan ini adalah tindakan yang
              benar.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-red-50/50">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onClose}
              disabled={deleting}
              className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium flex items-center justify-center gap-2 shadow-sm hover:shadow flex-1"
            >
              <X size={18} />
              Batalkan
            </button>
            <button
              onClick={handleConfirm}
              disabled={deleting}
              className="px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-lg hover:from-red-700 hover:to-rose-700 transition-all duration-200 font-medium flex items-center justify-center gap-2 shadow-lg hover:shadow-xl shadow-red-600/30 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex-1"
            >
              {deleting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Menghapus...</span>
                </>
              ) : (
                <>
                  <Trash2 size={18} />
                  <span>Ya, Hapus Permanen</span>
                </>
              )}
            </button>
          </div>

          {/* Safety Note */}
          <div className="mt-4 pt-4 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500">
              Untuk keamanan, pastikan Anda memiliki backup data sebelum menghapus
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

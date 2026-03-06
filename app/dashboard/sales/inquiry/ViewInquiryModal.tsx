// app/dashboard/sales/inquiry/ViewInquiryModal.tsx

'use client';

import {
  X,
  Calendar,
  Users,
  MapPin,
  Clock,
  DollarSign,
  Hotel,
  Bus,
  Car,
  Utensils,
  MapPinned,
} from 'lucide-react';

type ViewInquiryModalProps = {
  data: any;
  onClose: () => void;
};

export default function ViewInquiryModal({ data, onClose }: ViewInquiryModalProps) {
  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const statusColor = (status?: string | null) => {
    switch (status) {
      case 'HOT':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'WARM':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'COLD':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'DEAL':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'LOSS':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'HOLD':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-700 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Detail Inquiry</h2>
            <p className="text-sm text-gray-600 mt-1">ID: {data.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-lg transition text-gray-600 hover:text-gray-900"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status Badges */}
          <div className="flex gap-3 flex-wrap">
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold border ${statusColor(
                data.statusLeads
              )}`}
            >
              Lead: {data.statusLeads || 'COLD'}
            </span>
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold border ${statusColor(
                data.statusInquiry
              )}`}
            >
              Inquiry: {data.statusInquiry || 'HOLD'}
            </span>
          </div>

          {/* ==================== INFORMASI CLIENT ==================== */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Informasi Client
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Perusahaan
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.companyName || '-'}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  PIC
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.picName}</p>
                {data.picPosition && <p className="text-sm text-gray-600">{data.picPosition}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Kontak
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.contact}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Email
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.email || '-'}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Lokasi
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.location || '-'}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Sumber Prospek
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.sourceProspect || '-'}</p>
              </div>
            </div>
          </div>

          {/* ==================== DETAIL INQUIRY ==================== */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-green-600" />
              Detail Inquiry
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Tanggal Inquiry
                </label>
                <p className="text-gray-900 font-medium mt-1">{formatDate(data.inquiryDate)}</p>
                {data.inquiryTime && (
                  <p className="text-sm text-gray-600 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> {data.inquiryTime}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Jenis Kunjungan
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.visitType || '-'}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Destinasi
                </label>
                <p className="text-gray-900 font-medium mt-1">{data.destinations || '-'}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                  <Users className="w-3 h-3" /> Jumlah Pax
                </label>
                <p className="text-gray-900 font-medium mt-1">
                  {data.pax ? `${data.pax} orang` : '-'}
                  {data.paxType && <span className="text-gray-600"> ({data.paxType})</span>}
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Durasi
                </label>
                <p className="text-gray-900 font-medium mt-1">
                  {data.durationDays || data.durationNights
                    ? `${data.durationDays || 0} Hari ${data.durationNights || 0} Malam`
                    : '-'}
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Est. Keberangkatan
                </label>
                <p className="text-gray-900 font-medium mt-1">
                  {formatDate(data.departureEstimate)}
                </p>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                  <DollarSign className="w-3 h-3" /> Budget per Pax
                </label>
                <p className="text-gray-900 font-bold mt-1 text-lg">
                  {formatCurrency(data.budgetPerPerson)}
                </p>
              </div>
            </div>
          </div>

          {/* ==================== KEBUTUHAN ==================== */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MapPinned className="w-5 h-5 text-purple-600" />
              Kebutuhan Layanan
            </h3>

            <div className="space-y-4">
              {/* Hotels */}
              {data.hotelTypes && data.hotelTypes.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1 mb-2">
                    <Hotel className="w-4 h-4 text-blue-600" /> Hotel ({data.hotelTypes.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {data.hotelTypes.map((item: any, idx: number) => (
                      <span
                        key={idx}
                        className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-lg text-sm border border-blue-200 font-medium"
                      >
                        {item.hotel.name}
                        {item.hotel.city && (
                          <span className="text-blue-600 ml-1">• {item.hotel.city}</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Buses */}
              {data.busTypes && data.busTypes.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1 mb-2">
                    <Bus className="w-4 h-4 text-green-600" /> Bus ({data.busTypes.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {data.busTypes.map((item: any, idx: number) => (
                      <span
                        key={idx}
                        className="bg-green-100 text-green-800 px-3 py-1.5 rounded-lg text-sm border border-green-200 font-medium"
                      >
                        {item.bus.provider}
                        {item.bus.seatCount && (
                          <span className="text-green-600 ml-1">• {item.bus.seatCount} seat</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Rental Cars */}
              {data.carTypes && data.carTypes.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1 mb-2">
                    <Car className="w-4 h-4 text-purple-600" /> Rental Mobil ({data.carTypes.length}
                    )
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {data.carTypes.map((item: any, idx: number) => (
                      <span
                        key={idx}
                        className="bg-purple-100 text-purple-800 px-3 py-1.5 rounded-lg text-sm border border-purple-200 font-medium"
                      >
                        {item.rentalCar.brand} {item.rentalCar.model}
                        {item.rentalCar.city && (
                          <span className="text-purple-600 ml-1">• {item.rentalCar.city}</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Restaurants */}
              {data.restoTypes && data.restoTypes.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1 mb-2">
                    <Utensils className="w-4 h-4 text-orange-600" /> Restoran (
                    {data.restoTypes.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {data.restoTypes.map((item: any, idx: number) => (
                      <span
                        key={idx}
                        className="bg-orange-100 text-orange-800 px-3 py-1.5 rounded-lg text-sm border border-orange-200 font-medium"
                      >
                        {item.resto.name}
                        {item.resto.city && (
                          <span className="text-orange-600 ml-1">• {item.resto.city}</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tourist Spots */}
              {data.touristSpotsTypes && data.touristSpotsTypes.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1 mb-2">
                    <MapPinned className="w-4 h-4 text-teal-600" /> Tempat Wisata (
                    {data.touristSpotsTypes.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {data.touristSpotsTypes.map((item: any, idx: number) => (
                      <span
                        key={idx}
                        className="bg-teal-100 text-teal-800 px-3 py-1.5 rounded-lg text-sm border border-teal-200 font-medium"
                      >
                        {item.touristSpot.name}
                        {item.touristSpot.city && (
                          <span className="text-teal-600 ml-1">• {item.touristSpot.city}</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* No requirements */}
              {(!data.hotelTypes || data.hotelTypes.length === 0) &&
                (!data.busTypes || data.busTypes.length === 0) &&
                (!data.carTypes || data.carTypes.length === 0) &&
                (!data.restoTypes || data.restoTypes.length === 0) &&
                (!data.touristSpotsTypes || data.touristSpotsTypes.length === 0) && (
                  <p className="text-gray-500 italic">Belum ada kebutuhan layanan yang dipilih</p>
                )}
            </div>
          </div>

          {/* ==================== CATATAN ==================== */}
          {(data.activities || data.additionalNeeds || data.internalNotes) && (
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-5 border border-yellow-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Catatan</h3>
              <div className="space-y-3">
                {data.activities && (
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Aktivitas
                    </label>
                    <p className="text-gray-900 mt-1 whitespace-pre-wrap">{data.activities}</p>
                  </div>
                )}
                {data.additionalNeeds && (
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Kebutuhan Tambahan
                    </label>
                    <p className="text-gray-900 mt-1 whitespace-pre-wrap">{data.additionalNeeds}</p>
                  </div>
                )}
                {data.internalNotes && (
                  <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3">
                    <label className="text-xs font-semibold text-yellow-900 uppercase tracking-wide">
                      🔒 Internal Notes
                    </label>
                    <p className="text-yellow-900 mt-1 whitespace-pre-wrap">{data.internalNotes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== METADATA ==================== */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600">Dibuat:</span>
                <span className="ml-2 font-medium text-gray-900">{formatDate(data.createdAt)}</span>
              </div>
              <div>
                <span className="text-gray-600">Diperbarui:</span>
                <span className="ml-2 font-medium text-gray-900">{formatDate(data.updatedAt)}</span>
              </div>
              {data.sales && (
                <div className="md:col-span-2">
                  <span className="text-gray-600">Sales:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {data.sales.fullname} (@{data.sales.username})
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// app/dashboard/consultant/dashboard/ViewSalesInquiryModal.tsx

'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle,
  Clock,
  FileText,
  MessageSquare,
  XCircle,
  AlertCircle,
  Calendar,
  Users,
  MapPin,
  DollarSign,
  Building,
  Phone,
  Mail,
  User,
  Map,
  Tag,
  Hotel,
  Car,
  Utensils,
  Mountain,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  ConsultantInquiry,
  Inquiry,
  Lead,
  User as UserType,
  Hotel as HotelType,
  Bus,
  RentalCar,
  Resto,
  TouristSpot,
  LeadStatus as LeadStatusType,
  DealStatus,
} from '@/types/data';

// ============================================================
// TYPES & INTERFACES
// ============================================================

type ConsultantStatus = 'RECEIVED' | 'REVIEWING' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED';

// Define inquiry data dengan tipe yang lebih spesifik
interface InquiryData {
  id?: string;
  companyName?: string | null;
  picName?: string;
  picPosition?: string | null;
  contact?: string;
  email?: string | null;
  location?: string | null;
  sourceProspect?: string | null;
  inquiryDate?: string | Date | null;
  inquiryTime?: string | null;
  visitType?: string | null;
  destinations?: string | null;
  pax?: number | null;
  paxType?: string | null;
  durationDays?: number | null;
  durationNights?: number | null;
  departureEstimate?: string | Date | null;
  budgetPerPerson?: number | null;
  activities?: string | null;
  additionalNeeds?: string | null;
  statusLeads?: LeadStatusType | null;
  statusInquiry?: DealStatus | null;
  internalNotes?: string | null;
  lead?: Lead | null;
  sales?: UserType | null;
  busTypes?: Array<{ bus: Bus }>;
  carTypes?: Array<{ rentalCar: RentalCar }>;
  restoTypes?: Array<{ resto: Resto }>;
  hotelTypes?: Array<{ hotel: HotelType }>;
  touristSpotsTypes?: Array<{ touristSpot: TouristSpot }>;
  additionalCosts?: any[];
  costing?: any;
  paymentStatus?: any;
  financeReport?: any;
  rundown?: any[];
  invoiceAssignment?: any;
  payments?: any[];
}

interface ViewSalesInquiryModalProps {
  inquiry: ConsultantInquiry;
  onClose: () => void;
  onUpdateComplete: (
    id: string,
    notes: string,
    isComplete: boolean
  ) => Promise<ConsultantInquiry | null>;
}

// ============================================================
// CONSTANTS
// ============================================================

const STATUS_OPTIONS: Array<{
  value: ConsultantStatus;
  label: string;
  icon: any;
  color: string;
  badgeColor: string;
  description: string;
}> = [
  {
    value: 'RECEIVED',
    label: 'Diterima',
    icon: Clock,
    color: 'bg-gray-100 text-gray-700 border-gray-300',
    badgeColor: 'bg-gray-500',
    description: 'Inquiry baru diterima',
  },
  {
    value: 'REVIEWING',
    label: 'Sedang Dikaji',
    icon: FileText,
    color: 'bg-blue-100 text-blue-700 border-blue-300',
    badgeColor: 'bg-blue-500',
    description: 'Sedang mempelajari requirement',
  },
  {
    value: 'PROPOSAL',
    label: 'Membuat Proposal',
    icon: MessageSquare,
    color: 'bg-purple-100 text-purple-700 border-purple-300',
    badgeColor: 'bg-purple-500',
    description: 'Menyusun proposal penawaran',
  },
  {
    value: 'NEGOTIATION',
    label: 'Negosiasi',
    icon: AlertCircle,
    color: 'bg-orange-100 text-orange-700 border-orange-300',
    badgeColor: 'bg-orange-500',
    description: 'Dalam proses negosiasi',
  },
  {
    value: 'CLOSED',
    label: 'Selesai',
    icon: CheckCircle,
    color: 'bg-green-100 text-green-700 border-green-300',
    badgeColor: 'bg-green-500',
    description: 'Pekerjaan selesai',
  },
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const getLeadStatusInfo = (status: LeadStatusType | null | undefined) => {
  switch (status) {
    case 'HOT':
      return {
        label: 'HOT',
        color: 'bg-red-100 text-red-700',
        description: 'Prospek dengan potensi tinggi, respon cepat',
        icon: '🔥',
      };
    case 'WARM':
      return {
        label: 'WARM',
        color: 'bg-orange-100 text-orange-700',
        description: 'Prospek dengan minat, butuh follow up',
        icon: '🌡️',
      };
    case 'COLD':
      return {
        label: 'COLD',
        color: 'bg-blue-100 text-blue-700',
        description: 'Prospek baru/minim interaksi',
        icon: '❄️',
      };
    default:
      return {
        label: 'COLD',
        color: 'bg-gray-100 text-gray-700',
        description: 'Status belum ditentukan',
        icon: '❓',
      };
  }
};

const getDealStatusInfo = (status: DealStatus | null | undefined) => {
  switch (status) {
    case 'DEAL':
      return {
        label: 'DEAL',
        color: 'bg-green-100 text-green-700',
        description: 'Kesepakatan tercapai, siap diproses',
        icon: '✅',
      };
    case 'LOST':
      return {
        label: 'LOST',
        color: 'bg-red-100 text-red-700',
        description: 'Prospek batal/tidak jadi',
        icon: '❌',
      };
    case 'HOLD':
      return {
        label: 'HOLD',
        color: 'bg-yellow-100 text-yellow-700',
        description: 'Ditunda, menunggu keputusan',
        icon: '⏸️',
      };
    case 'EXPIRED':
      return {
        label: 'EXPIRED',
        color: 'bg-gray-100 text-gray-700',
        description: 'Kadaluarsa/tidak ditindaklanjuti',
        icon: '⏰',
      };
    default:
      return {
        label: 'HOLD',
        color: 'bg-gray-100 text-gray-700',
        description: 'Status belum ditentukan',
        icon: '❓',
      };
  }
};

// Fix: Handle Date type properly
const formatDate = (dateValue: string | Date | null | undefined): string => {
  if (!dateValue) return '-';

  try {
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    if (isNaN(date.getTime())) return 'Tanggal tidak valid';
    return format(date, 'dd MMM yyyy', { locale: id });
  } catch (error) {
    console.error('Date formatting error:', error);
    return 'Format salah';
  }
};

const formatCurrency = (amount: number | null | undefined): string => {
  if (!amount) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDateTime = (dateValue: string | Date | null | undefined): string => {
  if (!dateValue) return '-';

  try {
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    if (isNaN(date.getTime())) return 'Tanggal tidak valid';
    return format(date, 'dd MMM yyyy HH:mm', { locale: id });
  } catch (error) {
    console.error('Date formatting error:', error);
    return 'Format salah';
  }
};

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ViewSalesInquiryModal({
  inquiry,
  onClose,
  onUpdateComplete,
}: ViewSalesInquiryModalProps) {
  const router = useRouter();

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [requestText, setRequestText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // LOCAL STATES (controlled)
  const [notes, setNotes] = useState(inquiry.notes || '');
  const [complete, setComplete] = useState(inquiry.isComplete ?? false);
  const [currentStatus, setCurrentStatus] = useState<ConsultantStatus>(inquiry.status);

  // Sync state when inquiry changes
  useEffect(() => {
    setNotes(inquiry.notes || '');
    setComplete(inquiry.isComplete ?? false);
    setCurrentStatus(inquiry.status);
  }, [inquiry]);

  // Type assertion dengan type casting yang aman
  const main = (inquiry.inquiry as unknown as InquiryData) ?? ({} as InquiryData);
  const lead = main?.lead;
  const sales = main?.sales;

  const canCreateRundown = complete && main?.statusInquiry === 'DEAL';

  // Get current status info
  const currentStatusInfo = STATUS_OPTIONS.find((s) => s.value === currentStatus);
  const StatusIcon = currentStatusInfo?.icon || Clock;

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleGoToRundown = () => {
    if (!main?.id) {
      toast.error('ID Inquiry tidak ditemukan');
      return;
    }

    if (main?.statusInquiry !== 'DEAL') {
      toast.error(
        `Rundown hanya dapat dibuat untuk inquiry dengan status DEAL. Status saat ini: ${main?.statusInquiry || 'HOLD'}`
      );
      return;
    }

    if (!complete) {
      toast.error('Dokumen inquiry harus lengkap terlebih dahulu sebelum membuat rundown');
      return;
    }

    if (main.rundown && main.rundown.length > 0) {
      const hasRundown = main.rundown[0];
      if (hasRundown) {
        toast.success('Rundown sudah ada, mengarahkan ke halaman rundown...');
      }
    }

    router.push(`/dashboard/consultant/rundown/${main.id}`);
  };

  const handleNotesChange = async (val: string) => {
    setNotes(val);
    setIsSaving(true);

    const updated = await onUpdateComplete(inquiry.id, val || '', complete);
    setIsSaving(false);

    if (updated) {
      toast.success('Catatan tersimpan');
    } else {
      toast.error('Gagal menyimpan catatan');
    }
  };

  const handleNotesBlur = async () => {
    if (notes === '' && inquiry.notes === '') return;

    setIsSaving(true);
    const updated = await onUpdateComplete(inquiry.id, notes || '', complete);
    setIsSaving(false);

    if (updated) {
      if (notes !== inquiry.notes) {
        toast.success('Catatan tersimpan');
      }
    }
  };

  const handleStatusChange = async (newStatus: ConsultantStatus) => {
    if (newStatus === currentStatus) {
      setShowStatusModal(false);
      return;
    }

    try {
      setIsUpdatingStatus(true);
      const res = await fetch('/api/consultant/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: inquiry.id,
          status: newStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Gagal mengubah status');
        return;
      }

      setCurrentStatus(newStatus);
      toast.success(
        `Status berhasil diubah menjadi ${STATUS_OPTIONS.find((s) => s.value === newStatus)?.label}`
      );
      setShowStatusModal(false);
    } catch (error) {
      console.error('Status update error:', error);
      toast.error('Terjadi kesalahan saat mengubah status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCompleteToggle = async (checked: boolean) => {
    const previousComplete = complete;
    setComplete(checked);
    setIsSaving(true);

    try {
      const res = await fetch(`/api/consultant/inquiries/${inquiry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: notes,
          isComplete: checked,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Gagal memperbarui status dokumen');
      }

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || 'Gagal memperbarui status dokumen');
      }

      if (onUpdateComplete) {
        await onUpdateComplete(inquiry.id, notes, checked);
      }

      toast.success(
        checked ? '✓ Dokumen ditandai sebagai LENGKAP' : '⚠ Dokumen ditandai sebagai BELUM LENGKAP'
      );
    } catch (error: any) {
      console.error('Toggle error:', error);
      setComplete(previousComplete);
      toast.error(error.message || 'Gagal memperbarui status dokumen');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRequestAdditional = async () => {
    if (!requestText.trim()) {
      toast.error('Harap isi data yang kurang!');
      return;
    }

    const timestamp = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newNotes =
      (notes?.trim() || '') + `\n\n[REQUEST DATA - ${timestamp}]\n${requestText.trim()}`;

    setIsSaving(true);
    const updated = await onUpdateComplete(inquiry.id, newNotes, false);
    setIsSaving(false);

    if (updated) {
      toast.success('Request data tambahan terkirim!');
      setNotes(newNotes);
      setRequestText('');
      setShowRequestModal(false);
    } else {
      toast.error('Gagal mengirim request');
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <>
      {/* ================= MAIN MODAL ================= */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-fadeIn">
        <div className="bg-white w-full max-w-5xl rounded-2xl shadow-xl relative max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50 sticky top-0 z-10">
            <button
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/80 transition-colors z-10"
              onClick={onClose}
            >
              <X size={20} />
            </button>

            <div className="flex items-start justify-between pr-12">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Detail Inquiry</h2>
                <p className="text-sm text-gray-600 flex items-center gap-2 flex-wrap">
                  <Building size={14} />
                  {lead?.companyName || main?.companyName || 'Customer'}
                  <span className="text-gray-400">•</span>
                  <User size={14} />
                  {main?.picName || '-'}
                  <span className="text-gray-400">•</span>
                  <Tag size={14} />
                  ID: {main?.id?.substring(0, 8) || '-'}
                </p>
              </div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Quick Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-600 mb-1">Destinasi</p>
                <p className="font-semibold text-gray-900 truncate flex items-center gap-1">
                  <MapPin size={12} />
                  {main?.destinations?.split(',')[0] || '-'}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                <p className="text-xs text-green-600 mb-1">Durasi</p>
                <p className="font-semibold text-gray-900 flex items-center gap-1">
                  <Calendar size={12} />
                  {main?.durationDays || 0} Hari
                </p>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                <p className="text-xs text-purple-600 mb-1">Peserta</p>
                <p className="font-semibold text-gray-900 flex items-center gap-1">
                  <Users size={12} />
                  {main?.pax || 0} Pax
                </p>
              </div>
              <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                <p className="text-xs text-amber-600 mb-1">Budget</p>
                <p className="font-semibold text-gray-900 flex items-center gap-1">
                  <DollarSign size={12} />
                  {formatCurrency(main?.budgetPerPerson)}
                </p>
              </div>
            </div>

            {/* ================= CUSTOMER INFO ================= */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-5 rounded-xl border border-gray-200">
              <h3 className="font-semibold text-lg flex items-center gap-2 text-gray-800 mb-4">
                <div className="w-1 h-5 bg-blue-600 rounded"></div>
                Informasi Customer
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs">Nama Perusahaan</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <Building size={14} className="text-gray-400" />
                    {lead?.companyName || main?.companyName || '-'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs">PIC Customer</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <User size={14} className="text-gray-400" />
                    {lead?.picName || main?.picName || '-'}
                    {lead?.picPosition && ` (${lead.picPosition})`}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs">Kontak</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <Phone size={14} className="text-gray-400" />
                    {lead?.contact || main?.contact || '-'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs">Email</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <Mail size={14} className="text-gray-400" />
                    {lead?.email || main?.email || '-'}
                  </p>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <p className="text-gray-500 text-xs">Alamat/Lokasi</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <Map size={14} className="text-gray-400" />
                    {lead?.location || main?.location || '-'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs">Sales PIC</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <User size={14} className="text-gray-400" />
                    {sales?.fullname || '-'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs">Sumber Prospect</p>
                  <p className="font-medium text-gray-900">{main?.sourceProspect || '-'}</p>
                </div>
              </div>
            </div>

            {/* ================= INQUIRY DETAILS ================= */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-5 rounded-xl border border-blue-200">
              <h3 className="font-semibold text-lg flex items-center gap-2 text-gray-800 mb-4">
                <div className="w-1 h-5 bg-indigo-600 rounded"></div>
                Detail Inquiry
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Jenis Kunjungan</p>
                  <p className="font-medium text-gray-900">{main?.visitType || '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Destinasi</p>
                  <p className="font-medium text-gray-900">{main?.destinations || '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Jumlah Peserta</p>
                  <p className="font-medium text-gray-900">
                    {main?.pax ? `${main.pax} ${main.paxType || 'orang'}` : '-'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Durasi</p>
                  <p className="font-medium text-gray-900">
                    {main?.durationDays
                      ? `${main.durationDays} hari ${main.durationNights ? `/ ${main.durationNights} malam` : ''}`
                      : '-'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Tanggal Berangkat</p>
                  <p className="font-medium text-gray-900">{formatDate(main?.departureEstimate)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Budget per Orang</p>
                  <p className="font-medium text-gray-900">
                    {formatCurrency(main?.budgetPerPerson)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Tanggal Inquiry</p>
                  <p className="font-medium text-gray-900">{formatDate(main?.inquiryDate)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-600 text-xs">Waktu Inquiry</p>
                  <p className="font-medium text-gray-900">{main?.inquiryTime || '-'}</p>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <p className="text-gray-600 text-xs">Aktivitas</p>
                  <p className="font-medium text-gray-900 whitespace-pre-line">
                    {main?.activities || '-'}
                  </p>
                </div>
              </div>

              {main?.additionalNeeds && (
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <p className="text-gray-600 text-xs mb-1">Kebutuhan Tambahan</p>
                  <p className="text-sm text-gray-900 whitespace-pre-line">
                    {main.additionalNeeds}
                  </p>
                </div>
              )}
            </div>

            {/* ================= VENDOR SELECTIONS ================= */}
            {(main?.hotelTypes?.length ||
              main?.busTypes?.length ||
              main?.carTypes?.length ||
              main?.restoTypes?.length ||
              main?.touristSpotsTypes?.length) !== undefined && (
              <div className="bg-gradient-to-br from-emerald-50 to-teal-100 p-5 rounded-xl border border-emerald-200">
                <h3 className="font-semibold text-lg flex items-center gap-2 text-gray-800 mb-4">
                  <div className="w-1 h-5 bg-emerald-600 rounded"></div>
                  Pilihan Vendor
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {main?.hotelTypes && main.hotelTypes.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Hotel size={14} />
                        Hotel ({main.hotelTypes.length})
                      </p>
                      <div className="space-y-1">
                        {main.hotelTypes.slice(0, 2).map((ht, idx: number) => (
                          <div key={idx} className="text-xs text-gray-600 bg-white/50 p-2 rounded">
                            {ht.hotel?.name || 'Hotel'}
                          </div>
                        ))}
                        {main.hotelTypes.length > 2 && (
                          <p className="text-xs text-gray-500">
                            +{main.hotelTypes.length - 2} hotel lainnya
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {main?.busTypes && main.busTypes.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Car size={14} />
                        Bus ({main.busTypes.length})
                      </p>
                      <div className="space-y-1">
                        {main.busTypes.slice(0, 2).map((bt, idx: number) => (
                          <div key={idx} className="text-xs text-gray-600 bg-white/50 p-2 rounded">
                            {bt.bus?.provider || 'Bus'}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {main?.carTypes && main.carTypes.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Car size={14} />
                        Rental Mobil ({main.carTypes.length})
                      </p>
                      <div className="space-y-1">
                        {main.carTypes.slice(0, 2).map((ct, idx: number) => (
                          <div key={idx} className="text-xs text-gray-600 bg-white/50 p-2 rounded">
                            {ct.rentalCar?.brand} {ct.rentalCar?.model}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {main?.restoTypes && main.restoTypes.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Utensils size={14} />
                        Restoran ({main.restoTypes.length})
                      </p>
                      <div className="space-y-1">
                        {main.restoTypes.slice(0, 2).map((rt, idx: number) => (
                          <div key={idx} className="text-xs text-gray-600 bg-white/50 p-2 rounded">
                            {rt.resto?.name || 'Restoran'}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {main?.touristSpotsTypes && main.touristSpotsTypes.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Mountain size={14} />
                        Tourist Spot ({main.touristSpotsTypes.length})
                      </p>
                      <div className="space-y-1">
                        {main.touristSpotsTypes.slice(0, 2).map((ts, idx: number) => (
                          <div key={idx} className="text-xs text-gray-600 bg-white/50 p-2 rounded">
                            {ts.touristSpot?.name || 'Tourist Spot'}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================= STATUS & DEAL INFO ================= */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-violet-50 to-fuchsia-100 p-5 rounded-xl border border-violet-200">
                <h3 className="font-semibold text-lg flex items-center gap-2 text-gray-800 mb-3">
                  <div className="w-1 h-5 bg-violet-600 rounded"></div>
                  Status Inquiry
                </h3>
                <div className="space-y-3">
                  {/* Status Lead dengan informasi lengkap */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">Status Lead:</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            getLeadStatusInfo(main?.statusLeads as LeadStatusType).color
                          }`}
                        >
                          {getLeadStatusInfo(main?.statusLeads as LeadStatusType).icon}{' '}
                          {main?.statusLeads || 'COLD'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">
                      {getLeadStatusInfo(main?.statusLeads as LeadStatusType).description}
                    </p>
                  </div>

                  {/* Status Deal dengan informasi lengkap */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">Status Deal:</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            getDealStatusInfo(main?.statusInquiry as DealStatus).color
                          }`}
                        >
                          {getDealStatusInfo(main?.statusInquiry as DealStatus).icon}{' '}
                          {main?.statusInquiry || 'HOLD'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">
                      {getDealStatusInfo(main?.statusInquiry as DealStatus).description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-orange-100 p-5 rounded-xl border border-amber-200">
                <h3 className="font-semibold text-lg flex items-center gap-2 text-gray-800 mb-3">
                  <div className="w-1 h-5 bg-amber-600 rounded"></div>
                  Informasi Consultant
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Ditugaskan:</span>
                    <span className="font-medium text-sm">
                      {formatDateTime(inquiry.assignedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Terakhir Update:</span>
                    <span className="font-medium text-sm">{formatDateTime(inquiry.updatedAt)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status Consultant:</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        currentStatusInfo?.color.split(' ')[0] || 'bg-gray-100'
                      }`}
                    >
                      {currentStatusInfo?.label || inquiry.status}
                    </span>
                  </div>
                  {inquiry.isComplete && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Kelengkapan Dokumen:</span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        ✓ Lengkap
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ================= CONSULTANT NOTES ================= */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-5 rounded-xl border border-purple-200">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-lg flex items-center gap-2 text-gray-800">
                  <div className="w-1 h-5 bg-purple-600 rounded"></div>
                  Catatan Consultant
                </h3>
                {isSaving && (
                  <span className="text-xs text-purple-600 italic flex items-center gap-1">
                    <div className="w-3 h-3 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    Menyimpan...
                  </span>
                )}
              </div>

              <textarea
                className="w-full border-2 border-purple-200 rounded-lg p-3 min-h-[120px] focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:outline-none transition-all resize-none"
                value={notes || ''}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={handleNotesBlur}
                placeholder="Tambahkan catatan untuk inquiry ini..."
                disabled={isSaving}
              />
            </div>

            {/* ================= COMPLETION CHECKBOX ================= */}
            <div
              className={`p-5 rounded-xl border-2 transition-all ${
                complete ? 'bg-green-50 border-green-300' : 'bg-yellow-50 border-yellow-300'
              }`}
            >
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={complete}
                  onChange={(e) => handleCompleteToggle(e.target.checked)}
                  className="w-6 h-6 cursor-pointer accent-green-600"
                  disabled={isSaving}
                />

                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-lg">
                    {complete ? '✓ Dokumen Lengkap' : '⚠ Dokumen Belum Lengkap'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {complete
                      ? 'Semua dokumen yang diperlukan sudah lengkap. Inquiry siap untuk dibuat rundown jika sudah deal.'
                      : 'Centang checkbox ini jika semua dokumen sudah lengkap.'}
                  </p>
                </div>

                {complete && <CheckCircle size={28} className="text-green-600 flex-shrink-0" />}
              </label>
            </div>

            {/* WARNING - Inquiry belum DEAL */}
            {complete && main?.statusInquiry !== 'DEAL' && (
              <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-xl">
                <div className="flex gap-3">
                  <AlertCircle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-yellow-900 mb-1">Perhatian</p>
                    <p className="text-sm text-yellow-800">
                      Inquiry masih berstatus <b>{main?.statusInquiry || 'HOLD'}</b>.
                      {main?.statusInquiry === 'LOST' ? (
                        <>
                          {' '}
                          Inquiry ini telah <b>LOST</b> dan tidak dapat dibuat rundown.
                        </>
                      ) : main?.statusInquiry === 'EXPIRED' ? (
                        <>
                          {' '}
                          Inquiry ini telah <b>EXPIRED</b> dan tidak dapat dibuat rundown.
                        </>
                      ) : (
                        <>
                          {' '}
                          Rundown hanya dapat dibuat setelah status inquiry menjadi <b>DEAL</b>.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* INFO - Inquiry sudah DEAL */}
            {main?.statusInquiry === 'DEAL' && !complete && (
              <div className="p-4 bg-blue-50 border-2 border-blue-300 rounded-xl">
                <div className="flex gap-3">
                  <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900 mb-1">Inquiry Sudah DEAL</p>
                    <p className="text-sm text-blue-800">
                      Inquiry ini sudah berstatus <b>DEAL</b>. Lengkapi dokumen dengan mencentang
                      checkbox di atas untuk dapat membuat rundown.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-6 border-t bg-gray-50 flex flex-wrap gap-3 justify-between items-center">
            <div className="text-sm text-gray-600">
              Terakhir update: {formatDateTime(inquiry.updatedAt)}
            </div>

            <div className="flex gap-3">
              {!complete && (
                <button
                  disabled={isSaving}
                  className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center gap-2 ${
                    isSaving
                      ? 'bg-yellow-300 cursor-not-allowed text-yellow-800'
                      : 'bg-yellow-500 hover:bg-yellow-600 text-white shadow-sm hover:shadow-md'
                  }`}
                  onClick={() => setShowRequestModal(true)}
                >
                  <MessageSquare size={16} />
                  {isSaving ? 'Menyimpan...' : 'Request Data Tambahan'}
                </button>
              )}

              {main?.statusInquiry === 'DEAL' && complete ? (
                <button
                  disabled={isSaving}
                  onClick={handleGoToRundown}
                  className="px-5 py-2.5 rounded-lg font-medium text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FileText size={16} />
                  Buat Rundown
                </button>
              ) : main?.statusInquiry === 'DEAL' ? (
                <button
                  disabled
                  className="px-5 py-2.5 rounded-lg font-medium text-sm bg-gray-300 text-gray-500 cursor-not-allowed flex items-center gap-2"
                  title="Dokumen harus lengkap terlebih dahulu"
                >
                  <XCircle size={16} />
                  Buat Rundown (Lengkapi Dokumen)
                </button>
              ) : (
                <button
                  disabled
                  className="px-5 py-2.5 rounded-lg font-medium text-sm bg-gray-300 text-gray-500 cursor-not-allowed flex items-center gap-2"
                  title={`Inquiry harus berstatus DEAL (Sekarang: ${main?.statusInquiry || 'HOLD'})`}
                >
                  <XCircle size={16} />
                  Buat Rundown (Menunggu DEAL)
                </button>
              )}

              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg border-2 border-gray-300 hover:bg-gray-100 font-medium text-sm transition-all"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= STATUS CHANGE MODAL ================= */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
          <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-2xl relative">
            <button
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100"
              onClick={() => setShowStatusModal(false)}
              disabled={isUpdatingStatus}
            >
              <X size={20} />
            </button>

            <h3 className="text-xl font-bold mb-2">Ubah Status Inquiry</h3>
            <p className="text-sm text-gray-600 mb-6">
              Pilih status yang sesuai dengan progress pekerjaan Anda
            </p>

            <div className="space-y-3">
              {STATUS_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isActive = currentStatus === option.value;

                return (
                  <button
                    key={option.value}
                    onClick={() => handleStatusChange(option.value)}
                    disabled={isUpdatingStatus || isActive}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      isActive
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    } ${isUpdatingStatus ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${option.color.split(' ')[0]}`}
                        >
                          <Icon size={20} />
                        </div>
                      </div>

                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 flex items-center gap-2">
                          {option.label}
                          {isActive && <CheckCircle size={16} className="text-blue-600" />}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5">{option.description}</p>
                      </div>

                      {isActive && (
                        <div className={`w-2 h-2 rounded-full ${option.badgeColor}`}></div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {isUpdatingStatus && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-center gap-2 text-sm text-blue-700">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                Memperbarui status...
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowStatusModal(false)}
                disabled={isUpdatingStatus}
                className="px-4 py-2 rounded-lg border hover:bg-gray-50 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= REQUEST DATA MODAL ================= */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
          <div className="bg-white w-full max-w-lg p-6 rounded-2xl shadow-2xl relative">
            <button
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100"
              onClick={() => setShowRequestModal(false)}
            >
              <X size={20} />
            </button>

            <h3 className="text-xl font-bold mb-2">Request Data Tambahan</h3>
            <p className="text-sm text-gray-600 mb-4">
              Jelaskan data atau dokumen apa yang masih diperlukan dari sales
            </p>

            <textarea
              className="w-full border-2 border-gray-300 rounded-lg p-3 min-h-[140px] focus:ring-2 focus:ring-green-500 focus:border-green-500 focus:outline-none transition-all resize-none"
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
              placeholder="Contoh: Mohon dilengkapi data hotel pilihan di Bali beserta harga per malam..."
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                className="px-5 py-2.5 rounded-lg border hover:bg-gray-50 transition-colors font-medium"
                onClick={() => setShowRequestModal(false)}
              >
                Batal
              </button>

              <button
                className="px-5 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors font-medium flex items-center gap-2 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleRequestAdditional}
                disabled={isSaving || !requestText.trim()}
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Mengirim...
                  </>
                ) : (
                  <>
                    <MessageSquare size={16} />
                    Kirim Request
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

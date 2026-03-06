// app/dashboard/sales/inquiry/StepSelectedLead.tsx

'use client';

import { Users, Building, User, Phone, Mail, MapPin, Briefcase, ChevronRight } from 'lucide-react';

// Import types dari types/data.ts
import { Lead as LeadType } from '@/types/data';

interface StepSelectLeadProps {
  leads: LeadType[];
  selectedLead: LeadType | null;
  setSelectedLead: (lead: LeadType | null) => void;
  next: () => void;
}

export default function StepSelectLead({
  leads,
  selectedLead,
  setSelectedLead,
  next,
}: StepSelectLeadProps) {
  // Helper function untuk mendapatkan display name lead
  const getLeadDisplayName = (lead: LeadType): string => {
    if (lead.companyName) {
      return `${lead.companyName} - ${lead.picName}`;
    }
    return lead.picName;
  };

  // Helper function untuk format kontak
  const formatContact = (contact: string | null | undefined): string => {
    if (!contact) return '-';
    return contact;
  };

  // Helper function untuk format lokasi
  const shortenLocation = (location: string | null | undefined): string => {
    if (!location) return '-';
    return location.split(',')[0] || location;
  };

  // Helper function untuk format date
  const formatDate = (dateString?: string | Date | null): string => {
    if (!dateString) return '-';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return 'Invalid date';
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return '-';
    }
  };

  // Helper untuk status color
  const getStatusColor = (status?: string | null): string => {
    switch (status) {
      case 'HOT':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'WARM':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'COLD':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl shadow-sm">
            <Users size={24} className="text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Pilih Lead</h3>
            <p className="text-sm text-gray-600">
              Pilih lead yang akan dijadikan inquiry. Data lead akan otomatis terisi.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full font-medium">
            {leads.length} Leads Tersedia
          </span>
          {selectedLead && (
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
              1 Lead Terpilih
            </span>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Leads List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search and Filter Section */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="space-y-4">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Pilih Lead <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    className="
                      w-full px-4 py-3.5 rounded-xl bg-white
                      border border-gray-300 text-gray-700 text-sm
                      shadow-sm
                      transition-all duration-200
                      focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:ring-offset-1
                      hover:border-gray-400
                      outline-none appearance-none
                      pr-10
                    "
                    value={selectedLead?.id || ''}
                    onChange={(e) => {
                      const lead = leads.find((l) => l.id === e.target.value) || null;
                      setSelectedLead(lead);
                    }}
                  >
                    <option value="" className="text-gray-400">
                      -- Pilih Lead dari Daftar --
                    </option>

                    {leads.map((lead) => (
                      <option key={lead.id} value={lead.id}>
                        {getLeadDisplayName(lead)}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                    <ChevronRight size={20} className="rotate-90" />
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Pilih lead dari database untuk mengisi data inquiry secara otomatis
                </p>
              </div>
            </div>
          </div>

          {/* Leads Grid View */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer hover:shadow-md ${
                  selectedLead?.id === lead.id
                    ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 ring-1 ring-blue-100'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
                onClick={() => setSelectedLead(lead)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      {lead.companyName ? (
                        <Building size={18} className="text-blue-600" />
                      ) : (
                        <User size={18} className="text-blue-600" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 text-sm">
                        {lead.companyName || lead.picName}
                      </h4>
                      <p className="text-xs text-gray-500">{lead.picName}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(lead.leadStatus)}`}
                  >
                    {lead.leadStatus || '-'}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone size={14} className="text-gray-400" />
                    <span className="text-gray-700">{formatContact(lead.contact)}</span>
                  </div>

                  {lead.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail size={14} className="text-gray-400" />
                      <span className="text-gray-700 truncate">{lead.email}</span>
                    </div>
                  )}

                  {lead.location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin size={14} className="text-gray-400" />
                      <span className="text-gray-700">{shortenLocation(lead.location)}</span>
                    </div>
                  )}

                  {lead.picPosition && (
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase size={14} className="text-gray-400" />
                      <span className="text-gray-700">{lead.picPosition}</span>
                    </div>
                  )}
                </div>

                {lead.estimatedDate && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500">Estimasi Tanggal:</p>
                    <p className="text-sm font-medium text-gray-900">
                      {formatDate(lead.estimatedDate)}
                    </p>
                  </div>
                )}

                <div className="mt-3 flex justify-end">
                  <div className="text-xs text-gray-400">Dibuat: {formatDate(lead.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {leads.length === 0 && (
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border border-gray-200 p-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users size={32} className="text-blue-500" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Belum Ada Lead Tersedia</h4>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Anda perlu membuat lead terlebih dahulu sebelum dapat membuat inquiry. Lead yang
                aktif akan muncul di sini.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => (window.location.href = '/dashboard/sales/leads')}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium"
                >
                  Ke Halaman Leads
                </button>
                <button
                  onClick={() => (window.location.href = '/dashboard/sales/leads?add=true')}
                  className="px-5 py-2.5 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                >
                  Buat Lead Baru
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Selected Lead Preview */}
        <div className="space-y-6">
          {/* Selected Lead Preview */}
          {selectedLead ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <Building size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">Lead Terpilih</h3>
                      <p className="text-blue-100 text-sm">Siap untuk dibuat inquiry</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedLead(null)}
                    className="text-white/80 hover:text-white text-sm transition-colors"
                  >
                    Ubah
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  {/* Company Info */}
                  {selectedLead.companyName && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Perusahaan</p>
                      <p className="font-semibold text-gray-900">{selectedLead.companyName}</p>
                    </div>
                  )}

                  {/* PIC Info */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">PIC</p>
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-gray-900">{selectedLead.picName}</p>
                      {selectedLead.picPosition && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {selectedLead.picPosition}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Kontak</p>
                      <p className="font-semibold text-gray-900">
                        {formatContact(selectedLead.contact)}
                      </p>
                    </div>
                    {selectedLead.email && (
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Email</p>
                        <p className="font-semibold text-gray-900 truncate">{selectedLead.email}</p>
                      </div>
                    )}
                  </div>

                  {/* Location */}
                  {selectedLead.location && (
                    <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Lokasi</p>
                      <p className="font-semibold text-gray-900">
                        {shortenLocation(selectedLead.location)}
                      </p>
                    </div>
                  )}

                  {/* Status Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Status Lead</p>
                      <span
                        className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedLead.leadStatus)}`}
                      >
                        {selectedLead.leadStatus || '-'}
                      </span>
                    </div>
                    {selectedLead.clientType && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Tipe Klien</p>
                        <p className="font-semibold text-gray-900">{selectedLead.clientType}</p>
                      </div>
                    )}
                  </div>

                  {/* Lead Source */}
                  {selectedLead.leadSource && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Sumber Lead</p>
                      <p className="font-semibold text-gray-900">{selectedLead.leadSource}</p>
                    </div>
                  )}

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-3">
                    {selectedLead.estimatedDate && (
                      <div className="p-3 bg-amber-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Estimasi Tanggal</p>
                        <p className="font-semibold text-gray-900">
                          {formatDate(selectedLead.estimatedDate)}
                        </p>
                      </div>
                    )}
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Lead Dibuat</p>
                      <p className="font-semibold text-gray-900">
                        {formatDate(selectedLead.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users size={28} className="text-blue-500" />
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Belum Ada Lead Terpilih</h4>
              <p className="text-gray-600 text-sm mb-4">
                Pilih lead dari daftar di samping untuk melihat detail dan melanjutkan
              </p>
              <div className="text-xs text-gray-500 space-y-1">
                <p>• Pilih lead dari dropdown</p>
                <p>• Atau klik langsung pada kartu lead</p>
                <p>• Data akan otomatis terisi</p>
              </div>
            </div>
          )}

          {/* Stats Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h4 className="font-medium text-gray-900 mb-3">Info Leads</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total Leads</span>
                <span className="font-semibold text-gray-900">{leads.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Lead Terpilih</span>
                <span className="font-semibold text-blue-600">{selectedLead ? 1 : 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Status Aktif</span>
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
              <p>• Hanya menampilkan lead aktif</p>
              <p>• Lead dengan status DEAL tidak ditampilkan</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

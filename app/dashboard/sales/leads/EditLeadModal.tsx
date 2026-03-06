// app/dashboard/sales/leads/EditLeadModal.tsx

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import debounce from 'lodash/debounce';

interface EditLeadModalProps {
  data: any;
  onClose: () => void;
  onSave: (updatedData: any) => void;
}

// Define types for LocationIQ response
type LocationIqSuggestion = {
  place_id: string;
  display_name: string;
  lat: string;
  lon: string;
  address: {
    name?: string;
    city?: string;
    state?: string;
    country?: string;
    [key: string]: string | undefined;
  };
};

type LocationIqResponse = {
  results: LocationIqSuggestion[];
};

export default function EditLeadModal({ data, onClose, onSave }: EditLeadModalProps) {
  const [activeTab, setActiveTab] = useState('client');

  // ---------- Client Info ----------
  const [companyName, setCompanyName] = useState('');
  const [picName, setPicName] = useState('');
  const [picPosition, setPicPosition] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [clientType, setClientType] = useState('');
  const [leadSource, setLeadSource] = useState('');

  // ---------- LocationIQ State ----------
  const [locationInput, setLocationInput] = useState('');
  const [suggestions, setSuggestions] = useState<LocationIqSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const locationIqApiKey = process.env.NEXT_PUBLIC_MAPS_API_KEY;

  // Refs
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ---------- Prospect Info ----------
  const [visitType, setVisitType] = useState('');
  const [destination, setDestination] = useState('');
  const [estimatedPax, setEstimatedPax] = useState<number | null>(null);
  const [estimatedDuration, setEstimatedDuration] = useState<number | null>(null);
  const [estimatedDate, setEstimatedDate] = useState<string>('');
  const [specialRequest, setSpecialRequest] = useState('');

  // ---------- Offer Info ----------
  const [inquiryDate, setInquiryDate] = useState<string>('');
  const [proposalDate, setProposalDate] = useState<string>('');
  const [packageName, setPackageName] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState<number | null>(null);
  const [proposalLink, setProposalLink] = useState('');

  // ---------- Status ----------
  const [leadStatus, setLeadStatus] = useState('COLD');
  const [statusReason, setStatusReason] = useState('');
  const [lastStatusUpdate, setLastStatusUpdate] = useState<string>('');

  // ---------- Internal ----------
  const [internalNotes, setInternalNotes] = useState('');
  const [nextActionDeadline, setNextActionDeadline] = useState<string>('');
  const [finalStatus, setFinalStatus] = useState('');
  const [finalReason, setFinalReason] = useState('');
  const [finalDate, setFinalDate] = useState<string>('');

  const leadStatusOptions = ['HOT', 'WARM', 'COLD'];
  const finalStatusOptions = ['DEAL', 'LOST', 'HOLD', 'EXPIRED'];

  // Fetch suggestions from LocationIQ API
  const fetchSuggestions = useCallback(
    debounce(async (query: string) => {
      if (!query.trim() || !locationIqApiKey) {
        setSuggestions([]);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(
          `https://api.locationiq.com/v1/autocomplete?key=${locationIqApiKey}&q=${encodeURIComponent(
            query
          )}&limit=5&countrycodes=id&dedupe=1`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch suggestions');
        }

        const data: LocationIqResponse = await response.json();
        setSuggestions(data.results || []);
      } catch (error) {
        console.error('Error fetching location suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    [locationIqApiKey]
  );

  // Handle input change for location
  const handleLocationInputChange = (value: string) => {
    setLocationInput(value);
    fetchSuggestions(value);
    setShowSuggestions(true);
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: LocationIqSuggestion) => {
    setLocation(suggestion.display_name);
    setLocationInput(suggestion.display_name);
    setShowSuggestions(false);
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (data) {
      // Helper function untuk format tanggal ke datetime-local
      const formatDateTimeLocal = (dateString: string | null) => {
        if (!dateString) return '';
        try {
          const date = new Date(dateString);
          if (isNaN(date.getTime())) return '';

          // Format: YYYY-MM-DDTHH:mm
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');

          return `${year}-${month}-${day}T${hours}:${minutes}`;
        } catch {
          return '';
        }
      };

      // Client Info
      setCompanyName(data.companyName || '');
      setPicName(data.picName || '');
      setPicPosition(data.picPosition || '');
      setContact(data.contact || '');
      setEmail(data.email || '');
      setLocation(data.location || '');
      setLocationInput(data.location || '');
      setClientType(data.clientType || '');
      setLeadSource(data.leadSource || '');

      // Prospect Info
      setVisitType(data.visitType || '');
      setDestination(data.destination || '');
      setEstimatedPax(data.estimatedPax ?? null);
      setEstimatedDuration(data.estimatedDuration ?? null);
      setEstimatedDate(formatDateTimeLocal(data.estimatedDate));
      setSpecialRequest(data.specialRequest || '');

      // Offer Info
      setInquiryDate(formatDateTimeLocal(data.inquiryDate));
      setProposalDate(formatDateTimeLocal(data.proposalDate));
      setPackageName(data.packageName || '');
      setEstimatedPrice(data.estimatedPrice ?? null);
      setProposalLink(data.proposalLink || '');

      // Status
      setLeadStatus(data.leadStatus || 'COLD');
      setStatusReason(data.statusReason || '');
      setLastStatusUpdate(formatDateTimeLocal(data.lastStatusUpdate));

      // Internal
      setInternalNotes(data.internalNotes || '');
      setNextActionDeadline(formatDateTimeLocal(data.nextActionDeadline));
      setFinalStatus(data.finalStatus || '');
      setFinalReason(data.finalReason || '');
      setFinalDate(formatDateTimeLocal(data.finalDate));
    }
  }, [data]);

  // Helper functions (tambahkan di atas handleSave)
  const toNull = (v: any) => (v === '' || v === undefined ? null : v);
  const toNumber = (v: any) => {
    if (v === null || v === '' || v === undefined) return null;
    const n = Number(v);
    return Number.isNaN(n) ? null : n;
  };

  const handleSave = () => {
    if (!picName || !contact) {
      toast.error('Harap isi semua field wajib (PIC dan Contact)');
      return;
    }

    // Helper untuk format tanggal
    const formatToISODateTime = (dateTimeStr: string): string | null => {
      if (!dateTimeStr) return null;

      // Jika sudah format lengkap dengan time, tambahkan detik
      if (dateTimeStr.includes('T')) {
        const date = new Date(dateTimeStr);
        if (!isNaN(date.getTime())) {
          // Format ke ISO dengan detik
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');

          return `${year}-${month}-${day}T${hours}:${minutes}:00`;
        }
      }

      return null;
    };

    const payload = {
      id: data.id,
      // I. Informasi Klien
      companyName: toNull(companyName),
      picName: toNull(picName),
      picPosition: toNull(picPosition),
      contact: toNull(contact),
      email: toNull(email),
      location: toNull(location),
      clientType: toNull(clientType),
      leadSource: toNull(leadSource),

      // II. Informasi Prospek
      visitType: toNull(visitType),
      destination: toNull(destination),
      estimatedPax: toNumber(estimatedPax),
      estimatedDuration: toNumber(estimatedDuration),
      estimatedDate: formatToISODateTime(estimatedDate),
      specialRequest: toNull(specialRequest),

      // III. Informasi Penawaran
      inquiryDate: formatToISODateTime(inquiryDate),
      proposalDate: formatToISODateTime(proposalDate),
      packageName: toNull(packageName),
      estimatedPrice: toNumber(estimatedPrice),
      proposalLink: toNull(proposalLink),

      // IV. Status Prospek
      leadStatus: leadStatus ? String(leadStatus).toUpperCase() : null,
      statusReason: toNull(statusReason),
      lastStatusUpdate: formatToISODateTime(lastStatusUpdate),

      // V. Administrasi Internal
      internalNotes: toNull(internalNotes),
      nextActionDeadline: formatToISODateTime(nextActionDeadline),
      finalStatus: finalStatus ? String(finalStatus).toUpperCase() : null,
      finalReason: toNull(finalReason),
      finalDate: formatToISODateTime(finalDate),
    };

    onSave(payload);
  };

  const renderInput = (label: string, value: any, setValue: any, type = 'text') => (
    <div>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => {
          if (type === 'number') {
            const v = e.target.value;
            setValue(v === '' ? null : Number(v));
          } else if (type === 'datetime-local') {
            // Untuk datetime-local, simpan value as-is
            setValue(e.target.value);
          } else {
            setValue(e.target.value);
          }
        }}
        className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4 overflow-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl p-7 relative animate-in fade-in zoom-in border border-gray-100">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 transition"
        >
          <X size={22} />
        </button>

        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Edit Lead</h2>

        {/* Tabs */}
        <div className="flex gap-3 mb-6 border-b border-gray-200">
          {['client', 'prospect', 'offer', 'status', 'internal'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg
                ${activeTab === tab ? 'bg-white border-t border-l border-r border-gray-200 text-gray-900' : 'text-gray-500'}`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {activeTab === 'client' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Nama Sekolah / Instansi / Perusahaan', companyName, setCompanyName)}
              {renderInput('Nama PIC', picName, setPicName)}
              {renderInput('Jabatan PIC', picPosition, setPicPosition)}
              {renderInput('Kontak', contact, setContact)}
              {renderInput('Email', email, setEmail, 'email')}

              {/* Location Input with LocationIQ */}
              <div className="relative">
                <label className="text-sm font-medium text-gray-700">Lokasi</label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={locationInput}
                    onChange={(e) => handleLocationInputChange(e.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none pl-10"
                    placeholder="Cari alamat, kota, atau daerah..."
                  />
                  <Search
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  {isLoading && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    </div>
                  )}
                </div>

                {/* Suggestions dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div
                    ref={suggestionsRef}
                    className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                  >
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.place_id}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                        onClick={() => handleSuggestionSelect(suggestion)}
                      >
                        <div className="font-medium text-sm">
                          {suggestion.address.name || suggestion.address.city || 'Lokasi'}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {suggestion.display_name}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* No results message */}
                {showSuggestions &&
                  !isLoading &&
                  suggestions.length === 0 &&
                  locationInput.trim() && (
                    <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                      <div className="px-4 py-3 text-sm text-gray-500 text-center">
                        Tidak ditemukan lokasi yang sesuai
                      </div>
                    </div>
                  )}
              </div>

              {renderInput('Tipe Client', clientType, setClientType)}
              {renderInput('Lead Source', leadSource, setLeadSource)}
            </div>
          )}

          {activeTab === 'prospect' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Jenis Kunjungan / Event', visitType, setVisitType)}
              {renderInput('Destination', destination, setDestination)}
              {renderInput('Estimated Pax', estimatedPax, setEstimatedPax, 'number')}
              {renderInput('Estimated Duration', estimatedDuration, setEstimatedDuration, 'number')}
              {renderInput('Estimated Date', estimatedDate, setEstimatedDate, 'datetime-local')}
              {renderInput('Special Request', specialRequest, setSpecialRequest)}
            </div>
          )}

          {activeTab === 'offer' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Inquiry Date', inquiryDate, setInquiryDate, 'datetime-local')}
              {renderInput('Proposal Date', proposalDate, setProposalDate, 'datetime-local')}
              {renderInput('Package Name', packageName, setPackageName)}
              {renderInput('Estimated Price', estimatedPrice, setEstimatedPrice, 'number')}
              {renderInput('Proposal Link', proposalLink, setProposalLink)}
            </div>
          )}

          {activeTab === 'status' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700">Lead Status</label>
                <select
                  value={leadStatus}
                  onChange={(e) => setLeadStatus(e.target.value)}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {leadStatusOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {renderInput('Status Reason', statusReason, setStatusReason)}
              {renderInput(
                'Last Status Update',
                lastStatusUpdate,
                setLastStatusUpdate,
                'datetime-local'
              )}
            </div>
          )}

          {activeTab === 'internal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Internal Notes', internalNotes, setInternalNotes)}
              {renderInput(
                'Next Action Deadline',
                nextActionDeadline,
                setNextActionDeadline,
                'datetime-local'
              )}
              <div>
                <label className="text-sm font-medium text-gray-700">Final Status</label>
                <select
                  value={finalStatus}
                  onChange={(e) => setFinalStatus(e.target.value)}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">-- Pilih --</option>
                  {finalStatusOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {renderInput('Final Reason', finalReason, setFinalReason)}
              {renderInput('Final Date', finalDate, setFinalDate, 'datetime-local')}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-8 border-t pt-5 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md transition"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}

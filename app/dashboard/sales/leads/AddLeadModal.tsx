// app/dashboard/sales/leads/AddLeadModal.tsx

'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import debounce from 'lodash/debounce';

type Props = {
  onClose: () => void;
  onSave: (payload: Record<string, any>) => void;
};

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

export default function AddLeadModal({ onClose, onSave }: Props) {
  // Tab control (ShadCN-like)
  const tabs = [
    { id: 'client', label: 'Informasi Klien' },
    { id: 'prospect', label: 'Informasi Prospek' },
    { id: 'offer', label: 'Informasi Penawaran' },
    { id: 'status', label: 'Status Prospek' },
    { id: 'admin', label: 'Administrasi Internal' },
  ];
  const [activeTab, setActiveTab] = useState<string>('client');

  // =========================
  // I. Informasi Klien
  // =========================
  const [companyName, setCompanyName] = useState<string>('');
  const [picName, setPicName] = useState<string>('');
  const [picPosition, setPicPosition] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [clientType, setClientType] = useState<string>('');
  const [leadSource, setLeadSource] = useState<string>('');

  // LocationIQ Autocomplete State
  const [locationInput, setLocationInput] = useState<string>('');
  const [suggestions, setSuggestions] = useState<LocationIqSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const locationIqApiKey = process.env.NEXT_PUBLIC_MAPS_API_KEY;

  // Refs
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // =========================
  // II. Informasi Prospek
  // =========================
  const [visitType, setVisitType] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [estimatedPax, setEstimatedPax] = useState<number | null>(null);
  const [estimatedDuration, setEstimatedDuration] = useState<number | null>(null);
  const [estimatedDate, setEstimatedDate] = useState<string>('');
  const [specialRequest, setSpecialRequest] = useState<string>('');

  // =========================
  // III. Informasi Penawaran
  // =========================
  const [inquiryDate, setInquiryDate] = useState<string>('');
  const [proposalDate, setProposalDate] = useState<string>('');
  const [packageName, setPackageName] = useState<string>('');
  const [estimatedPrice, setEstimatedPrice] = useState<number | null>(null);
  const [proposalLink, setProposalLink] = useState<string>('');

  // =========================
  // IV. Status Prospek
  // =========================
  const [leadStatus, setLeadStatus] = useState<string | null>('COLD');
  const [statusReason, setStatusReason] = useState<string>('');
  const [lastStatusUpdate, setLastStatusUpdate] = useState<string>('');

  // =========================
  // V. Administrasi Internal
  // =========================
  const [internalNotes, setInternalNotes] = useState<string>('');
  const [nextActionDeadline, setNextActionDeadline] = useState<string>('');
  const [finalStatus, setFinalStatus] = useState<string | null>(null);
  const [finalReason, setFinalReason] = useState<string>('');
  const [finalDate, setFinalDate] = useState<string>('');

  // Simple enums for selects
  const leadStatusOptions = [
    { value: 'HOT', label: 'Hot' },
    { value: 'WARM', label: 'Warm' },
    { value: 'COLD', label: 'Cold' },
  ];

  const finalStatusOptions = [
    { value: 'DEAL', label: 'Deal' },
    { value: 'LOST', label: 'Lost' },
    { value: 'HOLD', label: 'Hold' },
    { value: 'EXPIRED', label: 'Expired' },
  ];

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

        const data = await response.json();

        // Data langsung berupa array, bukan { results: [...] }
        if (Array.isArray(data) && data.length > 0) {
          setSuggestions(data);
        } else {
          setSuggestions([]);
        }
      } catch (error) {
        console.error('Error fetching location suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 500),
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

  // Validation minimal (you can expand)
  const validateBeforeSave = (): { ok: boolean; message?: string } => {
    if (!picName.trim()) return { ok: false, message: 'Nama PIC wajib diisi' };
    if (!contact.trim()) return { ok: false, message: 'Kontak wajib diisi' };
    return { ok: true };
  };

  const handleSave = () => {
    const v = validateBeforeSave();
    if (!v.ok) {
      toast.success(v.message);
      return;
    }

    // Helper function to ensure ISO-8601 format with seconds
    const ensureISODateTime = (dateTimeStr: string | null): string | null => {
      if (!dateTimeStr) return null;

      // Jika format sudah lengkap dengan detik (ada :00 atau lebih), return as is
      if (dateTimeStr.includes(':', dateTimeStr.indexOf(':') + 1)) {
        return dateTimeStr;
      }

      // Jika format hanya "YYYY-MM-DDTHH:MM", tambahkan detik
      if (dateTimeStr.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)) {
        return `${dateTimeStr}:00`;
      }

      return dateTimeStr;
    };

    // Build payload: include all fields (send null where empty)
    const payload = {
      // I. Informasi Klien
      companyName: companyName.trim() || null,
      picName: picName.trim(),
      picPosition: picPosition.trim() || null,
      contact: contact.trim(),
      email: email.trim() || null,
      location: location.trim() || null,
      clientType: clientType.trim() || null,
      leadSource: leadSource.trim() || null,

      // II. Informasi Prospek
      visitType: visitType.trim() || null,
      destination: destination.trim() || null,
      estimatedPax: estimatedPax === null ? null : Number(estimatedPax),
      estimatedDuration: estimatedDuration === null ? null : Number(estimatedDuration),
      estimatedDate: ensureISODateTime(estimatedDate || null),
      specialRequest: specialRequest.trim() || null,

      // III. Informasi Penawaran
      inquiryDate: ensureISODateTime(inquiryDate || null),
      proposalDate: ensureISODateTime(proposalDate || null),
      packageName: packageName.trim() || null,
      estimatedPrice: estimatedPrice === null ? null : Number(estimatedPrice),
      proposalLink: proposalLink.trim() || null,

      // IV. Status Prospek
      leadStatus: leadStatus || null,
      statusReason: statusReason.trim() || null,
      lastStatusUpdate: ensureISODateTime(lastStatusUpdate || null),

      // V. Administrasi Internal
      internalNotes: internalNotes.trim() || null,
      nextActionDeadline: ensureISODateTime(nextActionDeadline || null),
      finalStatus: finalStatus || null,
      finalReason: finalReason.trim() || null,
      finalDate: ensureISODateTime(finalDate || null),
    };

    onSave(payload);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl p-6 relative animate-in fade-in zoom-in">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <h2 className="text-lg font-semibold mb-4">Tambah Lead Baru</h2>

        {/* Tabs */}
        <div className="border-b mb-4">
          <nav className="-mb-px flex space-x-2" aria-label="Tabs">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
                  activeTab === t.id
                    ? 'bg-white border border-b-0 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-6">
          {/* Tab: Informasi Klien */}
          {activeTab === 'client' && (
            <section className="space-y-4">
              <div>
                <label className="text-sm font-medium">Nama Instansi / Perusahaan</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Nama PIC *</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={picName}
                  onChange={(e) => setPicName(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Posisi / Jabatan PIC</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={picPosition}
                  onChange={(e) => setPicPosition(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Kontak *</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Email</label>
                <input
                  type="email"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="relative">
                <label className="text-sm font-medium">Lokasi</label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    className="mt-1 w-full border rounded-lg px-3 py-2 text-sm pl-10"
                    value={locationInput}
                    onChange={(e) => handleLocationInputChange(e.target.value)}
                    placeholder="Cari alamat, kota, atau daerah..."
                    onFocus={() => setShowSuggestions(true)}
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
                    className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                  >
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.place_id}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0"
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
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                      <div className="px-4 py-3 text-sm text-gray-500">
                        Tidak ditemukan lokasi yang sesuai
                      </div>
                    </div>
                  )}
              </div>

              <div>
                <label className="text-sm font-medium">Jenis Klien</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={clientType}
                  onChange={(e) => setClientType(e.target.value)}
                  placeholder="Contoh: swasta / bumn / pemerintahan"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Sumber Lead</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={leadSource}
                  onChange={(e) => setLeadSource(e.target.value)}
                  placeholder="Contoh: website / telemarketing / referral"
                />
              </div>
            </section>
          )}

          {/* Tab: Informasi Prospek */}
          {activeTab === 'prospect' && (
            <section className="space-y-4">
              <div>
                <label className="text-sm font-medium">Jenis Kunjungan</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Tujuan</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Estimasi Pax</label>
                <input
                  type="number"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={estimatedPax ?? ''}
                  onChange={(e) => setEstimatedPax(e.target.value ? Number(e.target.value) : null)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Estimasi Durasi (hari)</label>
                <input
                  type="number"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={estimatedDuration ?? ''}
                  onChange={(e) =>
                    setEstimatedDuration(e.target.value ? Number(e.target.value) : null)
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium">Estimasi Tanggal & Waktu</label>
                <input
                  type="datetime-local"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={estimatedDate}
                  onChange={(e) => setEstimatedDate(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Format waktu dikirim sebagai string datetime (server akan parse ke Date).
                </p>
              </div>

              <div>
                <label className="text-sm font-medium">Permintaan Khusus</label>
                <textarea
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  rows={3}
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                />
              </div>
            </section>
          )}

          {/* Tab: Informasi Penawaran */}
          {activeTab === 'offer' && (
            <section className="space-y-4">
              <div>
                <label className="text-sm font-medium">Tanggal Inquiry</label>
                <input
                  type="datetime-local"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={inquiryDate}
                  onChange={(e) => setInquiryDate(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Tanggal Proposal</label>
                <input
                  type="datetime-local"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={proposalDate}
                  onChange={(e) => setProposalDate(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Nama Paket</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Estimasi Harga (numeric)</label>
                <input
                  type="number"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={estimatedPrice ?? ''}
                  onChange={(e) =>
                    setEstimatedPrice(e.target.value ? Number(e.target.value) : null)
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium">Link Proposal (GDrive / URL)</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={proposalLink}
                  onChange={(e) => setProposalLink(e.target.value)}
                />
              </div>
            </section>
          )}

          {/* Tab: Status Prospek */}
          {activeTab === 'status' && (
            <section className="space-y-4">
              <div>
                <label className="text-sm font-medium">Lead Status</label>
                <select
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-white"
                  value={leadStatus || ''}
                  onChange={(e) => setLeadStatus(e.target.value || null)}
                >
                  <option value="">Pilih status</option>
                  {leadStatusOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Alasan Status</label>
                <textarea
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  rows={2}
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Last Status Update</label>
                <input
                  type="datetime-local"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={lastStatusUpdate}
                  onChange={(e) => setLastStatusUpdate(e.target.value)}
                />
              </div>
            </section>
          )}

          {/* Tab: Administrasi Internal */}
          {activeTab === 'admin' && (
            <section className="space-y-4">
              <div>
                <label className="text-sm font-medium">Internal Notes</label>
                <textarea
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  rows={4}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Gabungkan history komunikasi & next action di sini (opsional).
                </p>
              </div>

              <div>
                <label className="text-sm font-medium">Next Action Deadline</label>
                <input
                  type="datetime-local"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={nextActionDeadline}
                  onChange={(e) => setNextActionDeadline(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Final Status</label>
                <select
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-white"
                  value={finalStatus || ''}
                  onChange={(e) => setFinalStatus(e.target.value || null)}
                >
                  <option value="">-- Pilih --</option>
                  {finalStatusOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Final Reason</label>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={finalReason}
                  onChange={(e) => setFinalReason(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Final Date</label>
                <input
                  type="datetime-local"
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                  value={finalDate}
                  onChange={(e) => setFinalDate(e.target.value)}
                />
              </div>
            </section>
          )}
        </div>

        {/* Footer buttons */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Batal
          </button>

          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}

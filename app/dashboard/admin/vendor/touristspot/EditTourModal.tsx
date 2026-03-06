// app/dashboard/admin/vendor/touristspot/EditTourModal.tsx

'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Search } from 'lucide-react';
import debounce from 'lodash/debounce';

export default function EditTourModal({ visible, onClose, tourId, loc, onSaved }: any) {
  const [locId, setLocId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    address: '', // ==================== PERBAIKAN 1: Tambah field address ====================
    ticket: '',
    contact: '',
  });

  // ==================== PERBAIKAN 2: LocationIQ State ====================
  const [locationInput, setLocationInput] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const locationIqApiKey = process.env.NEXT_PUBLIC_MAPS_API_KEY;
  // ==================== AKHIR PERBAIKAN 2 ====================

  // Refs
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!visible || !tourId) return;
    setLoading(true);

    fetch(`/api/admin/touristspot/${tourId}`)
      .then(async (res) => {
        if (!res.ok) {
          console.error('Error fetch tourist spot:', await res.text());
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;

        setForm({
          name: data.name ?? '',
          address: data.address ?? '', // ==================== PERBAIKAN 3: Tambah address ====================
          ticket: data.ticket ?? '',
          contact: data.contact ?? '',
        });
        // ==================== PERBAIKAN 4: Set location input ====================
        setLocationInput(data.address ?? '');
        // ==================== AKHIR PERBAIKAN 4 ====================
      })
      .catch((error) => {
        console.error('Error fetching tourist spot data:', error);
      });

    fetch('/api/locations')
      .then((res) => res.json())
      .then((locations) => {
        const found = locations.find((l: any) => l.name === loc);
        setLocId(found?.id ?? null);
      })
      .catch((error) => {
        console.error('Error fetching locations:', error);
      })
      .finally(() => setLoading(false));
  }, [visible, tourId, loc]);

  // ==================== PERBAIKAN 5: LocationIQ Autocomplete Functions ====================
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

  // Handle input change for address
  const handleAddressInputChange = (value: string) => {
    setLocationInput(value);
    setForm((prev) => ({ ...prev, address: value }));

    if (value.length >= 2) {
      fetchSuggestions(value);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: any) => {
    const fullAddress = suggestion.display_name || '';
    setForm((prev) => ({ ...prev, address: fullAddress }));
    setLocationInput(fullAddress);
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
  // ==================== AKHIR PERBAIKAN 5 ====================

  const save = async () => {
    // ==================== PERBAIKAN 6: Validasi ====================
    if (!form.name.trim()) {
      alert('Nama tempat wisata wajib diisi');
      return;
    }
    // ==================== AKHIR PERBAIKAN 6 ====================

    try {
      await fetch(`/api/admin/touristspot/${tourId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          city: loc,
          ticket: form.ticket ? Number(form.ticket) : null,
          locationId: locId,
        }),
      });

      onSaved();
      onClose();
    } catch (error) {
      console.error('Error updating tourist spot:', error);
      alert('Gagal menyimpan perubahan');
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in">
        <h2 className="text-xl font-bold">Edit Tempat Wisata</h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Memuat data...</span>
          </div>
        ) : (
          <>
            <div>
              <input
                className="border p-2 rounded w-full"
                placeholder="Nama Wisata"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            {/* ==================== PERBAIKAN 7: Tambah Input Alamat ==================== */}
            <div className="relative">
              <div className="relative">
                <input
                  ref={inputRef}
                  className="border p-2 rounded w-full pl-10"
                  placeholder="Alamat/Lokasi (ketik minimal 2 karakter)"
                  value={locationInput}
                  onChange={(e) => handleAddressInputChange(e.target.value)}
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
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                      onClick={() => handleSuggestionSelect(suggestion)}
                    >
                      <div className="font-medium text-sm text-gray-800">
                        {suggestion.address?.name ||
                          suggestion.display_name?.split(',')[0] ||
                          'Lokasi'}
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
                    <div className="px-4 py-3 text-sm text-gray-500 text-center">
                      {locationInput.length >= 2
                        ? 'Tidak ditemukan lokasi yang sesuai'
                        : 'Ketik minimal 2 karakter'}
                    </div>
                  </div>
                )}
            </div>
            {/* ==================== AKHIR PERBAIKAN 7 ==================== */}

            <input
              className="border p-2 rounded w-full bg-gray-100"
              value={loc}
              disabled
              placeholder="Kota"
            />

            <input
              className="border p-2 rounded w-full"
              placeholder="Harga Tiket (contoh: 50000)"
              value={form.ticket}
              onChange={(e) => setForm({ ...form, ticket: e.target.value })}
              type="number"
            />

            <input
              className="border p-2 rounded w-full"
              placeholder="Kontak (email atau nomor telepon)"
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                className="px-4 py-2 rounded-lg border hover:bg-gray-100 transition-colors"
                onClick={onClose}
              >
                Batal
              </button>

              <button
                onClick={save}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                Simpan Perubahan
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

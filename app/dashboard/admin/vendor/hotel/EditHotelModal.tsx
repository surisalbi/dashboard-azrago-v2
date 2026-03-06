// app/dashboard/admin/vendor/hotel/EditHotelModal.tsx

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search } from 'lucide-react';
import debounce from 'lodash/debounce';

export default function EditHotelModal({ visible, onClose, hotelId, loc, onSaved }: any) {
  const [locId, setLocId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    address: '',
    price: '',
    contact: '',
  });

  // LocationIQ state
  const [locationInput, setLocationInput] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // ==================== PERBAIKAN 1: NAMA ENV VARIABLE ====================
  const locationIqApiKey = process.env.NEXT_PUBLIC_MAPS_API_KEY;

  // Refs
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load data hotel + locationId
  useEffect(() => {
    if (!visible) return;

    setLoading(true);

    // Ambil data hotel
    fetch(`/api/admin/hotel/${hotelId}`)
      .then((res) => res.json())
      .then((data) => {
        setForm({
          name: data.name ?? '',
          address: data.address ?? '',
          price: data.price ?? '',
          contact: data.contact ?? '',
        });
        setLocationInput(data.address ?? '');
      })
      .catch((error) => {
        console.error('Error fetching hotel data:', error);
      });

    // Ambil location ID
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
  }, [visible, hotelId, loc]);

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

        // ==================== PERBAIKAN 2: FORMAT RESPONSE ====================
        // Data langsung berupa array, bukan { results: [...] }
        if (Array.isArray(data) && data.length > 0) {
          setSuggestions(data); // Langsung set array, bukan data.results
        } else {
          setSuggestions([]);
        }
        // ==================== AKHIR PERBAIKAN 2 ====================
      } catch (error) {
        console.error('Error fetching location suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 500), // ==================== PERBAIKAN 3: Debounce 500ms ====================
    [locationIqApiKey]
  );

  // Handle input change for address
  const handleAddressInputChange = (value: string) => {
    setLocationInput(value);
    setForm((prev) => ({ ...prev, address: value }));

    // ==================== PERBAIKAN 4: Minimal karakter ====================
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

  const save = async () => {
    if (!form.name.trim()) {
      alert('Nama hotel wajib diisi');
      return;
    }

    try {
      await fetch(`/api/admin/hotel/${hotelId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          city: loc,
          locationId: locId,
          price: form.price ? parseFloat(form.price) : null,
        }),
      });

      onSaved();
      onClose();
    } catch (error) {
      console.error('Error updating hotel:', error);
      alert('Gagal menyimpan perubahan');
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in">
        <h2 className="text-xl font-bold">Edit Hotel</h2>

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
                placeholder="Nama Hotel"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="relative">
              <div className="relative">
                <input
                  ref={inputRef}
                  className="border p-2 rounded w-full pl-10"
                  placeholder="Alamat (ketik minimal 2 karakter)" // ==================== PERBAIKAN 5: Placeholder ====================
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
                      {/* ==================== PERBAIKAN 6: Tampilan suggestion ==================== */}
                      <div className="font-medium text-sm text-gray-800">
                        {suggestion.address?.name ||
                          suggestion.display_name?.split(',')[0] ||
                          'Lokasi'}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {suggestion.display_name}
                      </div>
                      {/* ==================== AKHIR PERBAIKAN 6 ==================== */}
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
                        ? 'Tidak ditemukan alamat yang sesuai'
                        : 'Ketik minimal 2 karakter'}
                    </div>
                  </div>
                )}
            </div>

            <input
              className="border p-2 rounded w-full bg-gray-100"
              value={loc}
              disabled
              placeholder="Kota"
            />

            <input
              className="border p-2 rounded w-full"
              placeholder="Harga (contoh: 500000)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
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

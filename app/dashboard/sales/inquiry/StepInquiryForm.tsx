// app/dashboard/sales/inquiry/StepInquiryForm.tsx

'use client';

import { useEffect, useState, ChangeEvent, useCallback } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  Building,
  Bus,
  Car,
  Ticket,
  Loader2,
  ChevronLeft,
  RefreshCw,
  Save,
  Hotel,
  Coffee,
  CheckCircle,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

// Import types dari types/data.ts
import {
  Lead as LeadType,
  Hotel as HotelType,
  Bus as BusType,
  RentalCar as RentalCarType,
  Resto as RestoType,
  TouristSpot as TouristSpotType,
} from '@/types/data';

// Define FormData interface untuk state form
interface FormData {
  inquiryDate: string;
  inquiryTime: string;
  visitType: string;
  destinations: string;
  pax: string;
  paxType: string;
  durationDays: string;
  durationNights: string;
  departureEstimate: string;
  budgetPerPerson: string;
  selectedHotels: HotelType[];
  selectedBuses: BusType[];
  selectedCars: RentalCarType[];
  selectedRestos: RestoType[];
  selectedTouristSpots: TouristSpotType[];
  activities: string;
  additionalNeeds: string;
  internalNotes: string;
}

interface StepInquiryFormProps {
  selectedLead: LeadType | null;
  salesId: string;
  back: () => void;
  onSave?: (inquiryData: any) => Promise<void>;
  submitting?: boolean;
}

export default function StepInquiryForm({
  selectedLead,
  salesId,
  back,
  onSave,
}: StepInquiryFormProps) {
  const [loading, setLoading] = useState(false);
  const [fetchingMaster, setFetchingMaster] = useState(false);
  const [activeTab, setActiveTab] = useState('basic'); // 'basic', 'requirements', 'notes'

  // Master data
  const [hotels, setHotels] = useState<HotelType[]>([]);
  const [buses, setBuses] = useState<BusType[]>([]);
  const [cars, setCars] = useState<RentalCarType[]>([]);
  const [restos, setRestos] = useState<RestoType[]>([]);
  const [touristSpots, setTouristSpots] = useState<TouristSpotType[]>([]);

  // Form state
  const [form, setForm] = useState<FormData>({
    inquiryDate: '',
    inquiryTime: '',
    visitType: '',
    destinations: '',
    pax: '',
    paxType: '',
    durationDays: '',
    durationNights: '',
    departureEstimate: '',
    budgetPerPerson: '',
    selectedHotels: [],
    selectedBuses: [],
    selectedCars: [],
    selectedRestos: [],
    selectedTouristSpots: [],
    activities: '',
    additionalNeeds: '',
    internalNotes: '',
  });

  // Typed setField function
  const setField = useCallback((key: keyof FormData, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  }, []);

  // =============================================
  // AUTO-FILL: Populate form dari selectedLead
  // =============================================
  useEffect(() => {
    if (selectedLead) {
      const today = new Date();
      setForm((prev) => ({
        ...prev,
        // Auto-fill dari Lead data jika ada
        visitType: selectedLead.visitType || '',
        destinations: selectedLead.destination || '',
        pax: selectedLead.estimatedPax ? String(selectedLead.estimatedPax) : '',
        durationDays: selectedLead.estimatedDuration ? String(selectedLead.estimatedDuration) : '',
        departureEstimate: selectedLead.estimatedDate
          ? new Date(selectedLead.estimatedDate).toISOString().split('T')[0]
          : '',
        // Set inquiry date to today by default
        inquiryDate: today.toISOString().split('T')[0],
        inquiryTime: today.toTimeString().slice(0, 5), // HH:mm format
      }));
    }
  }, [selectedLead]);

  // Fetch master data
  useEffect(() => {
    const loadMaster = async () => {
      setFetchingMaster(true);
      try {
        const [hotelsRes, busesRes, carsRes, restosRes, touristSpotsRes] = await Promise.all([
          fetch('/api/admin/hotel').then((r) => r.json()),
          fetch('/api/admin/bus').then((r) => r.json()),
          fetch('/api/admin/rentalcar').then((r) => r.json()),
          fetch('/api/admin/resto').then((r) => r.json()),
          fetch('/api/admin/touristspot').then((r) => r.json()),
        ]);

        // Handle API responses - adjust based on your API structure
        setHotels(hotelsRes.data || hotelsRes || []);
        setBuses(busesRes.data || busesRes || []);
        setCars(carsRes.data || carsRes || []);
        setRestos(restosRes.data || restosRes || []);
        setTouristSpots(touristSpotsRes.data || touristSpotsRes || []);
      } catch (err) {
        console.error('Master fetch error', err);
        toast.error('Gagal memuat data master');
      } finally {
        setFetchingMaster(false);
      }
    };

    loadMaster();
  }, []);

  // Helper: Add item to array
  const addItem = useCallback(<T,>(arrayKey: keyof FormData, item: T) => {
    setForm((prev) => ({
      ...prev,
      [arrayKey]: [...(prev[arrayKey] as T[]), item],
    }));
  }, []);

  // Helper: Remove item from array
  const removeItem = useCallback((arrayKey: keyof FormData, index: number) => {
    setForm((prev) => ({
      ...prev,
      [arrayKey]: (prev[arrayKey] as any[]).filter((_, i) => i !== index),
    }));
  }, []);

  // Handle select change untuk semua dropdown
  const handleSelectChange = useCallback(
    (
      e: ChangeEvent<HTMLSelectElement>,
      arrayKey: keyof FormData,
      items: any[],
      idField: string = 'id'
    ) => {
      const selectedId = Number(e.target.value);
      if (!selectedId) return;

      const item = items.find((item: any) => item[idField] === selectedId);
      if (!item) {
        toast.error('Item tidak ditemukan');
        return;
      }

      // Check if item already exists
      const currentArray = form[arrayKey] as any[];
      if (currentArray.some((existing: any) => existing[idField] === selectedId)) {
        toast.warning('Item sudah dipilih');
        e.target.value = '';
        return;
      }

      addItem(arrayKey, item);
      e.target.value = '';
      toast.success('Item ditambahkan');
    },
    [form, addItem]
  );

  // Format currency
  const formatCurrency = (amount: number | null | undefined): string => {
    if (!amount) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleSubmit = async () => {
    // Validation
    if (!form.inquiryDate) {
      toast.warning('Tanggal inquiry wajib diisi');
      return;
    }

    if (!selectedLead) {
      toast.error('Lead tidak ditemukan');
      return;
    }

    // Validate salesId is a number
    const salesIdNum = Number(salesId);
    if (isNaN(salesIdNum)) {
      toast.error('Sales ID tidak valid');
      return;
    }

    setLoading(true);

    try {
      // Prepare payload
      const payload = {
        leadId: selectedLead.id,
        salesId: salesIdNum,

        // Client info from selected lead
        companyName: selectedLead.companyName || null,
        picName: selectedLead.picName,
        picPosition: selectedLead.picPosition || null,
        contact: selectedLead.contact,
        email: selectedLead.email || null,
        location: selectedLead.location || null,
        sourceProspect: selectedLead.leadSource || null,

        // Inquiry details
        inquiryDate: new Date(form.inquiryDate).toISOString(),
        inquiryTime: form.inquiryTime || null,
        visitType: form.visitType || null,
        destinations: form.destinations || null,
        pax: form.pax ? Number(form.pax) : null,
        paxType: form.paxType || null,
        durationDays: form.durationDays ? Number(form.durationDays) : null,
        durationNights: form.durationNights ? Number(form.durationNights) : null,
        departureEstimate: form.departureEstimate
          ? new Date(form.departureEstimate).toISOString()
          : null,
        budgetPerPerson: form.budgetPerPerson ? Number(form.budgetPerPerson) : null,

        // Many-to-many relations
        hotelIds: form.selectedHotels.map((h) => h.id),
        busIds: form.selectedBuses.map((b) => b.id),
        carIds: form.selectedCars.map((c) => c.id),
        restoIds: form.selectedRestos.map((r) => r.id),
        touristSpotIds: form.selectedTouristSpots.map((t) => t.id),

        // Notes
        activities: form.activities || null,
        additionalNeeds: form.additionalNeeds || null,
        internalNotes: form.internalNotes || null,

        // Status defaults
        statusLeads: selectedLead.leadStatus || null,
        statusInquiry: null,
      };

      await onSave(payload);
    } catch (err: any) {
      console.error('❌ Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const calculateTotals = () => {
    let hotelTotal = 0;
    let busTotal = 0;
    let carTotal = 0;
    let restoTotal = 0;
    let touristSpotTotal = 0;

    form.selectedHotels.forEach((hotel) => {
      if (hotel.price) hotelTotal += hotel.price;
    });

    form.selectedBuses.forEach((bus) => {
      if (bus.pricePerDay) busTotal += bus.pricePerDay;
    });

    form.selectedCars.forEach((car) => {
      if (car.pricePerDay) carTotal += car.pricePerDay;
    });

    form.selectedRestos.forEach((resto) => {
      if (resto.price) restoTotal += resto.price;
    });

    form.selectedTouristSpots.forEach((spot) => {
      if (spot.ticket) touristSpotTotal += spot.ticket;
    });

    return {
      hotelTotal,
      busTotal,
      carTotal,
      restoTotal,
      touristSpotTotal,
      grandTotal: hotelTotal + busTotal + carTotal + restoTotal + touristSpotTotal,
    };
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ====== HEADER ====== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl shadow-sm">
              <Info size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Detail Inquiry</h2>
              <p className="text-sm text-gray-600">
                Lengkapi detail inquiry untuk {selectedLead?.companyName || selectedLead?.picName}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
            Sales ID: {salesId}
          </div>
          <div className="text-sm text-gray-600">
            Lead Status:{' '}
            <span
              className={`font-medium ${selectedLead?.leadStatus === 'HOT' ? 'text-red-600' : selectedLead?.leadStatus === 'WARM' ? 'text-orange-600' : 'text-blue-600'}`}
            >
              {selectedLead?.leadStatus || '-'}
            </span>
          </div>
        </div>
      </div>

      {/* ====== INFO BANNER ====== */}
      {selectedLead && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-sm">
                <Building size={24} className="text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Data dari Lead</h3>
                <p className="text-sm text-gray-600">
                  Form telah otomatis terisi dari data Lead yang dipilih
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-gray-500">PIC</span>
                <p className="font-medium text-gray-900">{selectedLead.picName}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500">Perusahaan</span>
                <p className="font-medium text-gray-900">{selectedLead.companyName || '-'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500">Kontak</span>
                <p className="font-medium text-gray-900">{selectedLead.contact}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500">Status</span>
                <span
                  className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                    selectedLead.leadStatus === 'HOT'
                      ? 'bg-red-100 text-red-800'
                      : selectedLead.leadStatus === 'WARM'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {selectedLead.leadStatus || '-'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====== NAVIGATION TABS ====== */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex overflow-x-auto border-b border-gray-200">
          <button
            onClick={() => setActiveTab('basic')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'basic' ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>Informasi Dasar</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('requirements')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'requirements' ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <div className="flex items-center gap-2">
              <Building size={16} />
              <span>Kebutuhan</span>
              <span className="px-2 py-0.5 text-xs bg-gray-100 rounded-full">
                {form.selectedHotels.length +
                  form.selectedBuses.length +
                  form.selectedCars.length +
                  form.selectedRestos.length +
                  form.selectedTouristSpots.length}
              </span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'notes' ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <div className="flex items-center gap-2">
              <Info size={16} />
              <span>Catatan & Tambahan</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'summary' ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle size={16} />
              <span>Ringkasan</span>
            </div>
          </button>
        </div>

        <div className="p-6">
          {/* ====== TAB: BASIC INFO ====== */}
          {activeTab === 'basic' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informasi Inquiry</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {/* Inquiry Date */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      Tanggal Inquiry <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      value={form.inquiryDate}
                      onChange={(e) => setField('inquiryDate', e.target.value)}
                    />
                  </div>

                  {/* Inquiry Time */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Clock size={16} className="text-gray-400" />
                      Waktu Inquiry
                    </label>
                    <input
                      type="time"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      value={form.inquiryTime}
                      onChange={(e) => setField('inquiryTime', e.target.value)}
                    />
                  </div>

                  {/* Visit Type */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Jenis Kunjungan
                    </label>
                    <input
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Contoh: Study Tour, Company Outing"
                      value={form.visitType}
                      onChange={(e) => setField('visitType', e.target.value)}
                    />
                    {selectedLead?.visitType && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ Otomatis terisi dari Lead: {selectedLead.visitType}
                      </p>
                    )}
                  </div>

                  {/* Destinations */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      Destinasi
                    </label>
                    <input
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Contoh: Bali, Yogyakarta"
                      value={form.destinations}
                      onChange={(e) => setField('destinations', e.target.value)}
                    />
                    {selectedLead?.destination && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ Otomatis terisi dari Lead: {selectedLead.destination}
                      </p>
                    )}
                  </div>

                  {/* Pax */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Users size={16} className="text-gray-400" />
                      Jumlah Pax
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Contoh: 50"
                      value={form.pax}
                      onChange={(e) => setField('pax', e.target.value)}
                    />
                    {selectedLead?.estimatedPax && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ Otomatis terisi dari Lead: {selectedLead.estimatedPax} pax
                      </p>
                    )}
                  </div>

                  {/* Pax Type */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Tipe Pax</label>
                    <select
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      value={form.paxType}
                      onChange={(e) => setField('paxType', e.target.value)}
                    >
                      <option value="">Pilih Tipe</option>
                      <option value="Siswa/Pelajar">Siswa/Pelajar</option>
                      <option value="Mahasiswa">Mahasiswa</option>
                      <option value="Karyawan">Karyawan</option>
                      <option value="Umum">Umum</option>
                      <option value="Family">Family</option>
                    </select>
                  </div>

                  {/* Duration Days */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Durasi (Hari)</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Contoh: 3"
                      value={form.durationDays}
                      onChange={(e) => setField('durationDays', e.target.value)}
                    />
                    {selectedLead?.estimatedDuration && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ Otomatis terisi dari Lead: {selectedLead.estimatedDuration} hari
                      </p>
                    )}
                  </div>

                  {/* Duration Nights */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Durasi (Malam)
                    </label>
                    <input
                      type="number"
                      min="0"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Contoh: 2"
                      value={form.durationNights}
                      onChange={(e) => setField('durationNights', e.target.value)}
                    />
                  </div>

                  {/* Departure Estimate */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Estimasi Keberangkatan
                    </label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      value={form.departureEstimate}
                      onChange={(e) => setField('departureEstimate', e.target.value)}
                    />
                    {selectedLead?.estimatedDate && (
                      <p className="text-xs text-green-600 mt-1">✓ Otomatis terisi dari Lead</p>
                    )}
                  </div>

                  {/* Budget per person */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <DollarSign size={16} className="text-gray-400" />
                      Budget / Pax (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="100000"
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Contoh: 2.000.000"
                      value={form.budgetPerPerson}
                      onChange={(e) => setField('budgetPerPerson', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ====== TAB: REQUIREMENTS ====== */}
          {activeTab === 'requirements' && (
            <div className="space-y-8">
              {fetchingMaster ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <p className="mt-4 text-lg font-semibold text-gray-700">Memuat Data Kebutuhan</p>
                  <p className="text-sm text-gray-500">Menyiapkan data master...</p>
                </div>
              ) : (
                <>
                  {/* HOTELS */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Hotel size={20} className="text-blue-600" />
                        Kebutuhan Hotel
                      </h3>
                      <span className="text-sm text-gray-600">
                        {form.selectedHotels.length} hotel terpilih
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <select
                          className="flex-1 border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                          onChange={(e) => handleSelectChange(e, 'selectedHotels', hotels)}
                        >
                          <option value="">Pilih Hotel...</option>
                          {hotels.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.name} — {h.city} {h.price && `(${formatCurrency(h.price)}/malam)`}
                            </option>
                          ))}
                        </select>
                      </div>

                      {form.selectedHotels.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {form.selectedHotels.map((hotel, idx) => (
                            <div
                              key={hotel.id}
                              className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Hotel size={16} className="text-blue-600" />
                                    <h4 className="font-semibold text-gray-900">{hotel.name}</h4>
                                  </div>
                                  <div className="space-y-1 text-sm">
                                    <p className="text-gray-600">{hotel.city}</p>
                                    {hotel.address && (
                                      <p className="text-gray-500">{hotel.address}</p>
                                    )}
                                    {hotel.price && (
                                      <p className="font-medium text-blue-700">
                                        {formatCurrency(hotel.price)}/malam
                                      </p>
                                    )}
                                    {hotel.contact && (
                                      <p className="text-gray-600">📞 {hotel.contact}</p>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => removeItem('selectedHotels', idx)}
                                  className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition-colors"
                                  aria-label="Hapus hotel"
                                >
                                  <span className="text-sm">Hapus</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                          <Hotel size={32} className="text-gray-300 mx-auto mb-3" />
                          <p className="text-gray-500">Belum ada hotel terpilih</p>
                          <p className="text-sm text-gray-400 mt-1">
                            Pilih hotel dari dropdown di atas
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* BUSES */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Bus size={20} className="text-green-600" />
                        Transportasi Bus
                      </h3>
                      <span className="text-sm text-gray-600">
                        {form.selectedBuses.length} bus terpilih
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <select
                          className="flex-1 border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                          onChange={(e) => handleSelectChange(e, 'selectedBuses', buses)}
                        >
                          <option value="">Pilih Bus...</option>
                          {buses.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.provider} — {b.seatCount ? `${b.seatCount} seat` : ''} ({b.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      {form.selectedBuses.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {form.selectedBuses.map((bus, idx) => (
                            <div
                              key={bus.id}
                              className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Bus size={16} className="text-green-600" />
                                    <h4 className="font-semibold text-gray-900">{bus.provider}</h4>
                                  </div>
                                  <div className="space-y-1 text-sm">
                                    <p className="text-gray-600">{bus.city}</p>
                                    {bus.seatCount && (
                                      <p className="text-gray-600">💺 {bus.seatCount} seat</p>
                                    )}
                                    {bus.pricePerDay && (
                                      <p className="font-medium text-green-700">
                                        {formatCurrency(bus.pricePerDay)}/hari
                                      </p>
                                    )}
                                    {bus.contact && (
                                      <p className="text-gray-600">📞 {bus.contact}</p>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => removeItem('selectedBuses', idx)}
                                  className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition-colors"
                                  aria-label="Hapus bus"
                                >
                                  <span className="text-sm">Hapus</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CARS */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Car size={20} className="text-purple-600" />
                        Rental Mobil
                      </h3>
                      <span className="text-sm text-gray-600">
                        {form.selectedCars.length} mobil terpilih
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <select
                          className="flex-1 border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                          onChange={(e) => handleSelectChange(e, 'selectedCars', cars)}
                        >
                          <option value="">Pilih Mobil...</option>
                          {cars.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.brand} {c.model} ({c.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      {form.selectedCars.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {form.selectedCars.map((car, idx) => (
                            <div
                              key={car.id}
                              className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Car size={16} className="text-purple-600" />
                                    <h4 className="font-semibold text-gray-900">
                                      {car.brand} {car.model}
                                    </h4>
                                  </div>
                                  <div className="space-y-1 text-sm">
                                    <p className="text-gray-600">{car.city}</p>
                                    {car.pricePerDay && (
                                      <p className="font-medium text-purple-700">
                                        {formatCurrency(car.pricePerDay)}/hari
                                      </p>
                                    )}
                                    {car.contact && (
                                      <p className="text-gray-600">📞 {car.contact}</p>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => removeItem('selectedCars', idx)}
                                  className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition-colors"
                                  aria-label="Hapus mobil"
                                >
                                  <span className="text-sm">Hapus</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RESTAURANTS */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Coffee size={20} className="text-orange-600" />
                        Restoran
                      </h3>
                      <span className="text-sm text-gray-600">
                        {form.selectedRestos.length} restoran terpilih
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <select
                          className="flex-1 border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                          onChange={(e) => handleSelectChange(e, 'selectedRestos', restos)}
                        >
                          <option value="">Pilih Restoran...</option>
                          {restos.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name} — {r.city}
                            </option>
                          ))}
                        </select>
                      </div>

                      {form.selectedRestos.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {form.selectedRestos.map((resto, idx) => (
                            <div
                              key={resto.id}
                              className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Coffee size={16} className="text-orange-600" />
                                    <h4 className="font-semibold text-gray-900">{resto.name}</h4>
                                  </div>
                                  <div className="space-y-1 text-sm">
                                    <p className="text-gray-600">{resto.city}</p>
                                    {resto.address && (
                                      <p className="text-gray-500">{resto.address}</p>
                                    )}
                                    {resto.price && (
                                      <p className="font-medium text-orange-700">
                                        {formatCurrency(resto.price)}/makan
                                      </p>
                                    )}
                                    {resto.contact && (
                                      <p className="text-gray-600">📞 {resto.contact}</p>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => removeItem('selectedRestos', idx)}
                                  className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition-colors"
                                  aria-label="Hapus restoran"
                                >
                                  <span className="text-sm">Hapus</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* TOURIST SPOTS */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Ticket size={20} className="text-teal-600" />
                        Tempat Wisata
                      </h3>
                      <span className="text-sm text-gray-600">
                        {form.selectedTouristSpots.length} tempat wisata terpilih
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <select
                          className="flex-1 border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                          onChange={(e) =>
                            handleSelectChange(e, 'selectedTouristSpots', touristSpots)
                          }
                        >
                          <option value="">Pilih Tempat Wisata...</option>
                          {touristSpots.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name} — {t.city}
                            </option>
                          ))}
                        </select>
                      </div>

                      {form.selectedTouristSpots.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {form.selectedTouristSpots.map((spot, idx) => (
                            <div
                              key={spot.id}
                              className="bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200 rounded-xl p-4"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Ticket size={16} className="text-teal-600" />
                                    <h4 className="font-semibold text-gray-900">{spot.name}</h4>
                                  </div>
                                  <div className="space-y-1 text-sm">
                                    <p className="text-gray-600">{spot.city}</p>
                                    {spot.address && (
                                      <p className="text-gray-500">{spot.address}</p>
                                    )}
                                    {spot.ticket && (
                                      <p className="font-medium text-teal-700">
                                        Tiket: {formatCurrency(spot.ticket)}
                                      </p>
                                    )}
                                    {spot.contact && (
                                      <p className="text-gray-600">📞 {spot.contact}</p>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => removeItem('selectedTouristSpots', idx)}
                                  className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition-colors"
                                  aria-label="Hapus tempat wisata"
                                >
                                  <span className="text-sm">Hapus</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ====== TAB: NOTES ====== */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Catatan Tambahan</h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Aktivitas yang Diinginkan
                    </label>
                    <textarea
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[120px]"
                      placeholder="Contoh: Snorkeling, City Tour, Team Building, Workshop, dll."
                      value={form.activities}
                      onChange={(e) => setField('activities', e.target.value)}
                    />
                    <p className="text-xs text-gray-500">
                      Jelaskan aktivitas atau kegiatan yang diinginkan oleh klien
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Kebutuhan Khusus / Tambahan
                    </label>
                    <textarea
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[120px]"
                      placeholder="Contoh: Makanan vegetarian, akses kursi roda, ruang meeting, translator, dll."
                      value={form.additionalNeeds}
                      onChange={(e) => setField('additionalNeeds', e.target.value)}
                    />
                    <p className="text-xs text-gray-500">
                      Tuliskan kebutuhan khusus atau tambahan dari klien
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Catatan Internal
                    </label>
                    <textarea
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg bg-yellow-50 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all min-h-[150px]"
                      placeholder="Catatan untuk tim internal (tidak akan ditampilkan ke client)"
                      value={form.internalNotes}
                      onChange={(e) => setField('internalNotes', e.target.value)}
                    />
                    <p className="text-xs text-gray-500">
                      Catatan khusus untuk tim sales atau tim operasional
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ====== TAB: SUMMARY ====== */}
          {activeTab === 'summary' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Ringkasan Inquiry</h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Column - Information Summary */}
                  <div className="space-y-6">
                    <div className="bg-gray-50 rounded-xl p-5">
                      <h4 className="font-semibold text-gray-900 mb-3">Informasi Dasar</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Jenis Kunjungan:</span>
                          <span className="font-medium">{form.visitType || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Destinasi:</span>
                          <span className="font-medium">{form.destinations || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Jumlah Pax:</span>
                          <span className="font-medium">{form.pax || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tipe Pax:</span>
                          <span className="font-medium">{form.paxType || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Durasi:</span>
                          <span className="font-medium">
                            {form.durationDays || '0'} hari / {form.durationNights || '0'} malam
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Estimasi Keberangkatan:</span>
                          <span className="font-medium">{form.departureEstimate || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Budget per Pax:</span>
                          <span className="font-medium">
                            {form.budgetPerPerson
                              ? formatCurrency(Number(form.budgetPerPerson))
                              : '-'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Requirements Count */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5">
                      <h4 className="font-semibold text-gray-900 mb-3">Total Kebutuhan</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {form.selectedHotels.length}
                          </div>
                          <div className="text-sm text-gray-600">Hotel</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {form.selectedBuses.length}
                          </div>
                          <div className="text-sm text-gray-600">Bus</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {form.selectedCars.length}
                          </div>
                          <div className="text-sm text-gray-600">Mobil</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">
                            {form.selectedRestos.length}
                          </div>
                          <div className="text-sm text-gray-600">Restoran</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Cost Summary */}
                  <div className="space-y-6">
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-4">Estimasi Biaya</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Hotel:</span>
                          <span className="font-medium">{formatCurrency(totals.hotelTotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Transportasi Bus:</span>
                          <span className="font-medium">{formatCurrency(totals.busTotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Rental Mobil:</span>
                          <span className="font-medium">{formatCurrency(totals.carTotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Restoran:</span>
                          <span className="font-medium">{formatCurrency(totals.restoTotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Tempat Wisata:</span>
                          <span className="font-medium">
                            {formatCurrency(totals.touristSpotTotal)}
                          </span>
                        </div>
                        <div className="border-t pt-3 mt-3">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-900">Total Estimasi:</span>
                            <span className="text-xl font-bold text-blue-600">
                              {formatCurrency(totals.grandTotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Notes Preview */}
                    {form.activities || form.additionalNeeds ? (
                      <div className="bg-gray-50 rounded-xl p-5">
                        <h4 className="font-semibold text-gray-900 mb-3">Catatan</h4>
                        <div className="space-y-2 text-sm">
                          {form.activities && (
                            <div>
                              <p className="font-medium text-gray-700 mb-1">Aktivitas:</p>
                              <p className="text-gray-600">{form.activities}</p>
                            </div>
                          )}
                          {form.additionalNeeds && (
                            <div>
                              <p className="font-medium text-gray-700 mb-1">Kebutuhan Khusus:</p>
                              <p className="text-gray-600">{form.additionalNeeds}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====== FOOTER ACTIONS ====== */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-200">
        <button
          onClick={back}
          className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <ChevronLeft size={18} />
          Kembali ke Pilih Lead
        </button>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            onClick={() => {
              setForm({
                inquiryDate: new Date().toISOString().split('T')[0],
                inquiryTime: new Date().toTimeString().slice(0, 5),
                visitType: '',
                destinations: '',
                pax: '',
                paxType: '',
                durationDays: '',
                durationNights: '',
                departureEstimate: '',
                budgetPerPerson: '',
                selectedHotels: [],
                selectedBuses: [],
                selectedCars: [],
                selectedRestos: [],
                selectedTouristSpots: [],
                activities: '',
                additionalNeeds: '',
                internalNotes: '',
              });
              toast.success('Form telah direset');
            }}
            className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <RefreshCw size={16} />
            Reset Form
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading || !selectedLead}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium flex items-center justify-center gap-2 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Menyimpan Inquiry...
              </>
            ) : (
              <>
                <Save size={18} />
                Simpan Inquiry
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

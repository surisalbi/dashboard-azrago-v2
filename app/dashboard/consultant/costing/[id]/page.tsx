// app/dashboard/consultant/costing/[id]/page.tsx

'use client';

import React, { useState, useEffect, ChangeEvent } from 'react';
import {
  Plus,
  Trash2,
  Bus,
  Hotel,
  UtensilsCrossed,
  Car,
  MapPin,
  X,
  User,
  Building2,
  Calendar,
  Users,
  ChevronDown,
  ChevronUp,
  CheckCircle,
} from 'lucide-react';

// Define types sesuai dengan API yang sudah diperbaiki
interface AdditionalCost {
  id: string;
  itemName: string;
  price: number;
  quantity?: number;
  unit?: string;
  description?: string;
}

interface HotelVendor {
  id: number;
  name: string;
  address?: string;
  city?: string;
  price: number;
  contact?: string;
  nights?: number;
  rooms?: number;
  additionalCosts?: AdditionalCost[];
}

interface BusVendor {
  id: number;
  provider: string;
  city?: string;
  seatCount?: number;
  pricePerDay: number;
  contact?: string;
  days?: number;
  units?: number;
  additionalCosts?: AdditionalCost[];
}

interface RestoVendor {
  id: number;
  name: string;
  address?: string;
  city?: string;
  price: number;
  contact?: string;
  meals?: number;
  additionalCosts?: AdditionalCost[];
}

interface TouristSpotVendor {
  id: number;
  name: string;
  city?: string;
  ticket: number;
  contact?: string;
  additionalCosts?: AdditionalCost[];
}

interface RentalCarVendor {
  id: number;
  brand: string;
  model: string;
  city?: string;
  pricePerDay: number;
  contact?: string;
  days?: number;
  units?: number;
  additionalCosts?: AdditionalCost[];
}

interface CostingItem {
  id: string;
  itemType: 'VENDOR_BASE' | 'VENDOR_ADDITIONAL' | 'SERVICE_FEE' | 'OTHER';
  vendorType: 'bus' | 'hotel' | 'resto' | 'touristspot' | 'rentalcar';
  vendorId: number;
  title: string;
  qty: number;
  price: number;
  unit: string;
  description?: string;
  vendorName?: string;
  vendorContact?: string;
  additionalCostId?: string;
}

interface Costing {
  id: string;
  subtotal: number;
  tax: number;
  total: number;
  items: CostingItem[];
}

interface InquiryData {
  id: string;
  picName: string;
  companyName: string;
  destinations: string;
  pax: number;
  durationDays: number;
  durationNights: number;
  departureEstimate: string;
  visitType: string;
  activities: string;
  budgetPerPerson: number;
  costing?: Costing;
  buses: BusVendor[];
  hotels: HotelVendor[];
  restos: RestoVendor[];
  rentalCars: RentalCarVendor[];
  touristSpots: TouristSpotVendor[];
  quotation?: {
    id?: string;
    status?: string;
    grandTotal?: number;
    pricePerPax?: number;
  };
  sellingPrice?: number;
  totalCost?: number;
  profit?: number;
  marginPercentage?: number;
}

interface ModalBuatCostingProps {
  visible: boolean;
  onClose: () => void;
  data?: InquiryData | null;
  inquiryId?: string;
  error?: string;
}

type VendorCategory = 'bus' | 'hotel' | 'resto' | 'rentalcar' | 'touristspot';

function ModalBuatCosting({ visible, onClose, data, inquiryId, error }: ModalBuatCostingProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [errorModal, setError] = useState<string | null>(null);
  const [expandedVendors, setExpandedVendors] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<VendorCategory>('bus');
  const [profitMargin, setProfitMargin] = useState<number>(20);
  const [saveLoading, setSaveLoading] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const [busData, setBusData] = useState<BusVendor[]>([]);
  const [hotelData, setHotelData] = useState<HotelVendor[]>([]);
  const [restoData, setRestoData] = useState<RestoVendor[]>([]);
  const [rentalCarData, setRentalCarData] = useState<RentalCarVendor[]>([]);
  const [touristSpotData, setTouristSpotData] = useState<TouristSpotVendor[]>([]);
  const [dataInquiry, setDataInquiry] = useState<InquiryData | null>(null);
  const [existingCostingId, setExistingCostingId] = useState<string | null>(null);
  const [pax, setPax] = useState<number>(0);
  const [durationDays, setDurationDays] = useState<number>(0);
  const [durationNights, setDurationNights] = useState<number>(0);

  // Helper function
  const isExistingCostId = (costId: string): boolean => {
    if (costId.startsWith('cl') || costId.startsWith('cm')) {
      return true;
    }

    const numId = parseInt(costId);
    if (!isNaN(numId) && numId > 1000000000000) {
      return false;
    }

    return true;
  };

  const getDataInquiry = async (inquiryId: string) => {
    try {
      setLoading(true);
      setError(null);

      console.log('📋 Fetching inquiry data for:', inquiryId);

      const response = await fetch(`/api/consultant/costing/${inquiryId}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch data');
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch data');
      }

      console.log('✅ API Result:', result.data);

      await initializeDataFromDatabase(result.data);
    } catch (err) {
      console.error('❌ Error fetching data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const convertVendorType = (backendVendorType: string): VendorCategory => {
    switch (backendVendorType) {
      case 'bus':
        return 'bus';
      case 'hotel':
        return 'hotel';
      case 'resto':
        return 'resto';
      case 'rentalcar':
        return 'rentalcar';
      case 'touristspot':
        return 'touristspot';
      default:
        return 'bus';
    }
  };

  const initializeVendorData = (
    vendors: any[],
    costingItems: CostingItem[],
    vendorType: string,
    defaultDaysOrNights: number = 1,
    pax?: number
  ): any[] => {
    console.log(`🔄 Initializing ${vendorType} data:`, {
      vendorCount: vendors.length,
      costingItemsCount: costingItems.length,
      defaultDaysOrNights,
      pax,
    });

    return vendors.map((vendor) => {
      const baseItem = costingItems.find(
        (item) =>
          item.itemType === 'VENDOR_BASE' &&
          item.vendorType === vendorType &&
          item.vendorId === vendor.id
      );

      const additionalItems = costingItems.filter(
        (item) =>
          item.itemType === 'VENDOR_ADDITIONAL' &&
          item.vendorType === vendorType &&
          item.vendorId === vendor.id
      );

      const additionalCosts = additionalItems.map((item, index) => {
        // Jika additionalCostId null, berarti ini adalah item ad-hoc yang sebelumnya disimpan
        // Kita harus generate temporary ID (timestamp based) agar saat disimpan ulang
        // sistem mendeteksi ini sebagai item baru (bukan existing linking ke AdditionalCost table)
        // Tambahkan random suffix untuk menghindari duplicate ID jika proses terlalu cepat
        const isAdHoc = !item.additionalCostId;
        const tempId = (Date.now() + index * 100).toString();

        return {
          id: isAdHoc ? tempId : item.additionalCostId!,
          itemName: item.title,
          price: item.price,
          quantity: item.qty || 1,
          unit: item.unit || 'unit',
          description: item.description || '',
        };
      });

      let initializedVendor: any = {
        ...vendor,
        additionalCosts: additionalCosts,
      };

      if (!baseItem) {
        switch (convertVendorType(vendorType)) {
          case 'bus':
            initializedVendor = {
              ...initializedVendor,
              days: defaultDaysOrNights,
              units: 1,
              pricePerDay: vendor.pricePerDay || 0,
            };
            break;
          case 'hotel':
            initializedVendor = {
              ...initializedVendor,
              nights: defaultDaysOrNights,
              rooms: Math.ceil((pax || 1) / 2),
              price: vendor.price || 0,
            };
            break;
          case 'resto':
            initializedVendor = {
              ...initializedVendor,
              meals: 1,
              price: vendor.price || 0,
            };
            break;
          case 'touristspot':
            initializedVendor = {
              ...initializedVendor,
              ticket: vendor.ticket || 0,
            };
            break;
          case 'rentalcar':
            initializedVendor = {
              ...initializedVendor,
              days: defaultDaysOrNights,
              units: 1,
              pricePerDay: vendor.pricePerDay || 0,
            };
            break;
        }
      } else {
        console.log(`📦 Found existing costing item for ${vendorType} ${vendor.id}:`, baseItem);

        switch (convertVendorType(vendorType)) {
          case 'bus':
            const busDays = baseItem.qty || defaultDaysOrNights;
            initializedVendor = {
              ...initializedVendor,
              days: busDays,
              units: 1,
              pricePerDay: baseItem.price,
            };
            break;
          case 'hotel':
            const hotelTotalQty = baseItem.qty || 1;
            const hotelRooms = Math.ceil((pax || 1) / 2);
            const hotelNights = Math.ceil(hotelTotalQty / hotelRooms);
            initializedVendor = {
              ...initializedVendor,
              nights: hotelNights,
              rooms: hotelRooms,
              price: baseItem.price,
            };
            break;
          case 'resto':
            const restoTotalQty = baseItem.qty || 1;
            const restoMeals = Math.ceil(restoTotalQty / (pax || 1));
            initializedVendor = {
              ...initializedVendor,
              meals: restoMeals,
              price: baseItem.price,
            };
            break;
          case 'touristspot':
            initializedVendor = {
              ...initializedVendor,
              ticket: baseItem.price,
            };
            break;
          case 'rentalcar':
            const carDays = baseItem.qty || defaultDaysOrNights;
            initializedVendor = {
              ...initializedVendor,
              days: carDays,
              units: 1,
              pricePerDay: baseItem.price,
            };
            break;
        }
      }

      return initializedVendor;
    });
  };

  const initializeDataFromDatabase = (data: InquiryData) => {
    console.log('🔧 Initializing data from database:', data);

    // Initialize inquiry basic data state
    setPax(data.pax || 0);
    setDurationDays(data.durationDays || 0);
    setDurationNights(data.durationNights || 0);

    if (data.costing?.id) {
      setExistingCostingId(data.costing.id);
      console.log('💾 Existing costing ID:', data.costing.id);

      if (data.costing.items) {
        const serviceFeeItem = data.costing.items.find((item) => item.itemType === 'SERVICE_FEE');
        if (serviceFeeItem && data.costing.subtotal > 0) {
          const calculatedMargin = (serviceFeeItem.price / data.costing.subtotal) * 100;
          setProfitMargin(Math.round(calculatedMargin));
          console.log('💰 Profit margin from existing costing:', calculatedMargin);
        }
      }
    }

    const initializedBuses = initializeVendorData(
      data.buses || [],
      data.costing?.items || [],
      'bus',
      data.durationDays || 1
    );

    const initializedHotels = initializeVendorData(
      data.hotels || [],
      data.costing?.items || [],
      'hotel',
      data.durationNights || 1,
      data.pax || 1
    );

    const initializedRestos = initializeVendorData(
      data.restos || [],
      data.costing?.items || [],
      'resto',
      1,
      data.pax || 1
    );

    const initializedTouristSpots = initializeVendorData(
      data.touristSpots || [],
      data.costing?.items || [],
      'touristspot',
      1,
      data.pax || 1
    );

    const initializedRentalCars = initializeVendorData(
      data.rentalCars || [],
      data.costing?.items || [],
      'rentalcar',
      data.durationDays || 1
    );

    console.log('📊 Initialized data counts:', {
      buses: initializedBuses.length,
      hotels: initializedHotels.length,
      restos: initializedRestos.length,
      touristSpots: initializedTouristSpots.length,
      rentalCars: initializedRentalCars.length,
    });

    setDataInquiry(data);
    setBusData(initializedBuses);
    setHotelData(initializedHotels);
    setRestoData(initializedRestos);
    setTouristSpotData(initializedTouristSpots);
    setRentalCarData(initializedRentalCars);
  };

  useEffect(() => {
    if (visible) {
      if (data) {
        console.log('📥 Using provided data:', data.id);
        initializeDataFromDatabase(data);
        setLoading(false);
      } else if (inquiryId) {
        console.log('🔍 Fetching data for inquiry:', inquiryId);
        getDataInquiry(inquiryId);
      } else {
        setError('Inquiry ID atau data tidak tersedia');
        setLoading(false);
      }
    }
  }, [visible, data, inquiryId]);

  const updateVendorField = (
    vendorId: number,
    category: VendorCategory,
    field: string,
    value: any
  ) => {
    const updateState = (
      setter: React.Dispatch<React.SetStateAction<any[]>>,
      vendorId: number,
      field: string,
      value: any
    ) => {
      setter((prev) =>
        prev.map((vendor) => {
          if (vendor.id === vendorId) {
            return { ...vendor, [field]: value };
          }
          return vendor;
        })
      );
    };

    switch (category) {
      case 'bus':
        updateState(setBusData, vendorId, field, value);
        break;
      case 'hotel':
        updateState(setHotelData, vendorId, field, value);
        break;
      case 'resto':
        updateState(setRestoData, vendorId, field, value);
        break;
      case 'rentalcar':
        updateState(setRentalCarData, vendorId, field, value);
        break;
      case 'touristspot':
        updateState(setTouristSpotData, vendorId, field, value);
        break;
    }
  };

  const addAdditionalCost = (vendorId: number, category: VendorCategory, itemName: string = '') => {
    const newCost: AdditionalCost = {
      id: Date.now().toString(),
      itemName: itemName || '',
      price: 0,
      quantity: 1,
      unit: 'unit',
      description: '',
    };

    const updateState = (
      setter: React.Dispatch<React.SetStateAction<any[]>>,
      vendorId: number,
      newCost: AdditionalCost
    ) => {
      setter((prev) =>
        prev.map((vendor) => {
          if (vendor.id === vendorId) {
            return {
              ...vendor,
              additionalCosts: [...(vendor.additionalCosts || []), newCost],
            };
          }
          return vendor;
        })
      );
    };

    switch (category) {
      case 'bus':
        updateState(setBusData, vendorId, newCost);
        break;
      case 'hotel':
        updateState(setHotelData, vendorId, newCost);
        break;
      case 'resto':
        updateState(setRestoData, vendorId, newCost);
        break;
      case 'rentalcar':
        updateState(setRentalCarData, vendorId, newCost);
        break;
      case 'touristspot':
        updateState(setTouristSpotData, vendorId, newCost);
        break;
    }
  };

  const removeAdditionalCost = async (
    vendorId: number,
    category: VendorCategory,
    costId: string
  ) => {
    if (isExistingCostId(costId)) {
      try {
        await fetch(`/api/consultant/costing/additional-costs?id=${costId}`, {
          method: 'DELETE',
        });
      } catch (error) {
        console.error('Error deleting additional cost:', error);
      }
    }

    const updateState = (
      setter: React.Dispatch<React.SetStateAction<any[]>>,
      vendorId: number,
      costId: string
    ) => {
      setter((prev) =>
        prev.map((vendor) => {
          if (vendor.id === vendorId) {
            return {
              ...vendor,
              additionalCosts: (vendor.additionalCosts || []).filter((cost) => cost.id !== costId),
            };
          }
          return vendor;
        })
      );
    };

    switch (category) {
      case 'bus':
        updateState(setBusData, vendorId, costId);
        break;
      case 'hotel':
        updateState(setHotelData, vendorId, costId);
        break;
      case 'resto':
        updateState(setRestoData, vendorId, costId);
        break;
      case 'rentalcar':
        updateState(setRentalCarData, vendorId, costId);
        break;
      case 'touristspot':
        updateState(setTouristSpotData, vendorId, costId);
        break;
    }
  };

  const updateAdditionalCost = (
    vendorId: number,
    category: VendorCategory,
    costId: string,
    field: keyof AdditionalCost,
    value: any
  ) => {
    const updateState = (
      setter: React.Dispatch<React.SetStateAction<any[]>>,
      vendorId: number,
      costId: string,
      field: keyof AdditionalCost,
      value: any
    ) => {
      setter((prev) =>
        prev.map((vendor) => {
          if (vendor.id === vendorId) {
            return {
              ...vendor,
              additionalCosts: (vendor.additionalCosts || []).map((cost) => {
                if (cost.id === costId) {
                  return { ...cost, [field]: value };
                }
                return cost;
              }),
            };
          }
          return vendor;
        })
      );
    };

    switch (category) {
      case 'bus':
        updateState(setBusData, vendorId, costId, field, value);
        break;
      case 'hotel':
        updateState(setHotelData, vendorId, costId, field, value);
        break;
      case 'resto':
        updateState(setRestoData, vendorId, costId, field, value);
        break;
      case 'rentalcar':
        updateState(setRentalCarData, vendorId, costId, field, value);
        break;
      case 'touristspot':
        updateState(setTouristSpotData, vendorId, costId, field, value);
        break;
    }
  };

  const toggleVendorExpansion = (vendorId: string) => {
    const newExpanded = new Set(expandedVendors);
    if (newExpanded.has(vendorId)) {
      newExpanded.delete(vendorId);
    } else {
      newExpanded.add(vendorId);
    }
    setExpandedVendors(newExpanded);
  };

  // ============ KALKULASI PUSAT ============
  const calculateTotalCosting = (): number => {
    let subtotal = 0;
    const currentPax = pax || 1;

    // Bus
    busData.forEach((vendor) => {
      const days = Math.max(1, vendor.days || 1);
      const units = Math.max(1, vendor.units || 1);
      const basePrice = Math.max(0, vendor.pricePerDay || 0) * days * units;
      subtotal += basePrice;

      vendor.additionalCosts?.forEach((cost) => {
        const price = Math.max(0, cost.price || 0);
        const quantity = Math.max(1, cost.quantity || 1);
        subtotal += price * quantity;
      });
    });

    // Hotel
    hotelData.forEach((vendor) => {
      const nights = Math.max(1, vendor.nights || 1);
      const rooms = Math.max(1, vendor.rooms || 1);
      const basePrice = Math.max(0, vendor.price || 0) * nights * rooms;
      subtotal += basePrice;

      vendor.additionalCosts?.forEach((cost) => {
        const price = Math.max(0, cost.price || 0);
        const quantity = Math.max(1, cost.quantity || 1);
        subtotal += price * quantity;
      });
    });

    // Resto
    restoData.forEach((vendor) => {
      const meals = Math.max(1, vendor.meals || 1);
      const basePrice = Math.max(0, vendor.price || 0) * currentPax * meals;
      subtotal += basePrice;

      vendor.additionalCosts?.forEach((cost) => {
        const price = Math.max(0, cost.price || 0);
        const quantity = Math.max(1, cost.quantity || 1);
        subtotal += price * quantity;
      });
    });

    // Tourist Spot
    touristSpotData.forEach((vendor) => {
      const basePrice = Math.max(0, vendor.ticket || 0) * currentPax;
      subtotal += basePrice;

      vendor.additionalCosts?.forEach((cost) => {
        const price = Math.max(0, cost.price || 0);
        const quantity = Math.max(1, cost.quantity || 1);
        subtotal += price * quantity;
      });
    });

    // Rental Car
    rentalCarData.forEach((vendor) => {
      const days = Math.max(1, vendor.days || 1);
      const units = Math.max(1, vendor.units || 1);
      const basePrice = Math.max(0, vendor.pricePerDay || 0) * days * units;
      subtotal += basePrice;

      vendor.additionalCosts?.forEach((cost) => {
        const price = Math.max(0, cost.price || 0);
        const quantity = Math.max(1, cost.quantity || 1);
        subtotal += price * quantity;
      });
    });

    return subtotal;
  };

  const subtotalValue = calculateTotalCosting();
  const serviceFeeValue = Math.round(subtotalValue * (profitMargin / 100));
  const taxValue = 0; // Tax removed per user request
  const finalTotalValue = subtotalValue + serviceFeeValue;

  // ============ FUNGSI SAVE (PERBAIKAN UTAMA) ============
  // ============ FUNGSI SAVE (PERBAIKAN ERROR HANDLING) ============
  const handleSaveCosting = async () => {
    try {
      setSaveLoading(true);
      setError(null);

      if (!dataInquiry) {
        throw new Error('Data inquiry tidak ditemukan');
      }

      const inquiryIdToUse = inquiryId || dataInquiry.id;
      const subtotal = calculateTotalCosting();

      if (subtotal <= 0) {
        throw new Error('Total biaya harus lebih dari 0');
      }

      const items: any[] = [];
      const pax = dataInquiry.pax || 1;

      // 1. Map Bus
      busData.forEach((v) => {
        items.push({
          itemType: 'VENDOR_BASE',
          vendorType: 'bus',
          vendorId: v.id,
          title: `Sewa Bus: ${v.provider}`,
          qty: (v.days || 1) * (v.units || 1),
          price: v.pricePerDay || 0,
          unit: 'unit/hari',
        });
        v.additionalCosts?.forEach((ac) =>
          items.push({
            itemType: 'VENDOR_ADDITIONAL',
            vendorType: 'bus',
            vendorId: v.id,
            title: ac.itemName,
            qty: ac.quantity || 1,
            price: ac.price || 0,
            unit: ac.unit || 'unit',
            additionalCostId: isExistingCostId(ac.id) ? ac.id : null,
          })
        );
      });

      // 2. Map Hotel
      hotelData.forEach((v) => {
        items.push({
          itemType: 'VENDOR_BASE',
          vendorType: 'hotel',
          vendorId: v.id,
          title: `Hotel: ${v.name}`,
          qty: (v.nights || 1) * (v.rooms || 1),
          price: v.price || 0,
          unit: 'R/N',
        });
        v.additionalCosts?.forEach((ac) =>
          items.push({
            itemType: 'VENDOR_ADDITIONAL',
            vendorType: 'hotel',
            vendorId: v.id,
            title: ac.itemName,
            qty: ac.quantity || 1,
            price: ac.price || 0,
            unit: ac.unit || 'unit',
            additionalCostId: isExistingCostId(ac.id) ? ac.id : null,
          })
        );
      });

      // 3. Map Resto
      restoData.forEach((v) => {
        items.push({
          itemType: 'VENDOR_BASE',
          vendorType: 'resto',
          vendorId: v.id,
          title: `Resto: ${v.name}`,
          qty: pax * (v.meals || 1),
          price: v.price || 0,
          unit: 'pax',
        });
        v.additionalCosts?.forEach((ac) =>
          items.push({
            itemType: 'VENDOR_ADDITIONAL',
            vendorType: 'resto',
            vendorId: v.id,
            title: ac.itemName,
            qty: ac.quantity || 1,
            price: ac.price || 0,
            unit: ac.unit || 'unit',
            additionalCostId: isExistingCostId(ac.id) ? ac.id : null,
          })
        );
      });

      // 4. Map Wisata
      touristSpotData.forEach((v) => {
        items.push({
          itemType: 'VENDOR_BASE',
          vendorType: 'touristspot',
          vendorId: v.id,
          title: `Wisata: ${v.name}`,
          qty: pax,
          price: v.ticket || 0,
          unit: 'pax',
        });
        v.additionalCosts?.forEach((ac) =>
          items.push({
            itemType: 'VENDOR_ADDITIONAL',
            vendorType: 'touristspot',
            vendorId: v.id,
            title: ac.itemName,
            qty: ac.quantity || 1,
            price: ac.price || 0,
            unit: ac.unit || 'unit',
            additionalCostId: isExistingCostId(ac.id) ? ac.id : null,
          })
        );
      });

      // 5. Map Mobil
      rentalCarData.forEach((v) => {
        items.push({
          itemType: 'VENDOR_BASE',
          vendorType: 'rentalcar',
          vendorId: v.id,
          title: `Sewa Mobil: ${v.brand} ${v.model}`,
          qty: (v.days || 1) * (v.units || 1),
          price: v.pricePerDay || 0,
          unit: 'unit/hari',
        });
        v.additionalCosts?.forEach((ac) =>
          items.push({
            itemType: 'VENDOR_ADDITIONAL',
            vendorType: 'rentalcar',
            vendorId: v.id,
            title: ac.itemName,
            qty: ac.quantity || 1,
            price: ac.price || 0,
            unit: ac.unit || 'unit',
            additionalCostId: isExistingCostId(ac.id) ? ac.id : null,
          })
        );
      });

      // 6. ADD SERVICE FEE (Agar tersimpan ke database)
      items.push({
        itemType: 'SERVICE_FEE',
        title: `Service Fee (${profitMargin}%)`,
        qty: 1,
        price: serviceFeeValue,
        unit: 'package',
      });

      const payload = {
        inquiryId: inquiryIdToUse,
        subtotal: subtotalValue,
        tax: taxValue,
        total: finalTotalValue,
        items,
        pax: pax,
        durationDays: durationDays,
        durationNights: durationNights,
      };

      console.log('📤 Sending payload:', JSON.stringify(payload, null, 2));

      const response = await fetch(`/api/consultant/costing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      // Get response text first for debugging
      const responseText = await response.text();
      console.log('📥 Response status:', response.status);
      console.log('📥 Response text:', responseText);

      // Check if response is ok
      if (!response.ok) {
        // Try to parse as JSON, fallback to text
        let errorMessage = 'Gagal menyimpan costing';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch {
          errorMessage = responseText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      // Parse response as JSON
      let result;
      try {
        result = JSON.parse(responseText);
      } catch (e) {
        console.error('Failed to parse response:', responseText);
        throw new Error('Server mengembalikan response yang tidak valid');
      }

      if (!result.success) {
        throw new Error(result.message || 'Gagal menyimpan costing');
      }

      console.log('✅ Costing saved successfully:', result);
      setSaveSuccess(true);

      setTimeout(() => {
        onClose();
        setSaveSuccess(false);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('costing-saved'));
        }
      }, 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan';
      setError(errorMessage);
      console.error('❌ Error saving costing:', err);

      // Log full error for debugging
      if (err instanceof Error) {
        console.error('Error details:', {
          name: err.name,
          message: err.message,
          stack: err.stack,
        });
      }
    } finally {
      setSaveLoading(false);
    }
  };

  const tabConfig = {
    bus: {
      label: 'Sewa Bus',
      icon: Bus,
      multiple: false,
      data: busData,
      itemOptions: ['Sopir', 'Tol', 'BBM', 'Parkir', 'Makan Sopir', 'Tip', 'Lain-lain'],
      unitOptions: ['unit', 'hari', 'km', 'liter', 'paket'],
    },
    hotel: {
      label: 'Hotel',
      icon: Hotel,
      multiple: true,
      data: hotelData,
      itemOptions: [
        'Kamar Standard',
        'Kamar Deluxe',
        'Suite',
        'Breakfast',
        'Extra Bed',
        'Service Charge',
        'Tax',
        'Lain-lain',
      ],
      unitOptions: ['unit', 'kamar', 'orang', 'hari', 'paket'],
    },
    resto: {
      label: 'Restoran',
      icon: UtensilsCrossed,
      multiple: true,
      data: restoData,
      itemOptions: [
        'Makan Siang',
        'Makan Malam',
        'Snack',
        'Minuman',
        'Service',
        'Tax',
        'Lain-lain',
      ],
      unitOptions: ['unit', 'orang', 'porsi', 'paket', 'gelas'],
    },
    touristspot: {
      label: 'Wisata',
      icon: MapPin,
      multiple: true,
      data: touristSpotData,
      itemOptions: ['Guide', 'Dokumentasi', 'Souvenir', 'Parkir', 'Lain-lain'],
      unitOptions: ['unit', 'orang', 'jam', 'paket'],
    },
    rentalcar: {
      label: 'Sewa Mobil',
      icon: Car,
      multiple: false,
      data: rentalCarData,
      itemOptions: ['Sopir', 'BBM', 'Tol', 'Parkir', 'Lain-lain'],
      unitOptions: ['unit', 'hari', 'km', 'liter'],
    },
  };

  const tabs = [
    { id: 'bus' as const, label: 'Sewa Bus', icon: Bus },
    { id: 'hotel' as const, label: 'Hotel', icon: Hotel },
    { id: 'resto' as const, label: 'Restoran', icon: UtensilsCrossed },
    { id: 'touristspot' as const, label: 'Wisata', icon: MapPin },
    { id: 'rentalcar' as const, label: 'Sewa Mobil', icon: Car },
  ];

  const renderAdditionalCostsForm = (vendor: any, category: string) => {
    const isExpanded = expandedVendors.has(`${category}-${vendor.id}`);
    const additionalCosts = vendor.additionalCosts || [];
    const hasExistingCosts = additionalCosts.length > 0;

    return (
      <div className="mt-3 border-t border-gray-200 pt-3">
        <button
          onClick={() => toggleVendorExpansion(`${category}-${vendor.id}`)}
          className={`flex items-center gap-2 text-sm font-medium transition-colors mb-2 ${
            hasExistingCosts
              ? 'text-blue-600 hover:text-blue-700'
              : 'text-gray-600 hover:text-gray-700'
          }`}
          type="button"
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>Biaya Tambahan</span>
          {additionalCosts.length > 0 && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
              {additionalCosts.length} item
            </span>
          )}
        </button>

        {isExpanded && (
          <div className="space-y-3">
            {additionalCosts.length > 0 ? (
              additionalCosts.map((cost: AdditionalCost, index: number) => (
                <div
                  key={cost.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50"
                >
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Item Biaya #{index + 1}
                      </label>
                      <input
                        type="text"
                        value={cost.itemName}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          updateAdditionalCost(
                            vendor.id,
                            activeTab,
                            cost.id,
                            'itemName',
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                        placeholder="Nama item"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Kuantitas
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={cost.quantity || 1}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          updateAdditionalCost(
                            vendor.id,
                            activeTab,
                            cost.id,
                            'quantity',
                            parseInt(e.target.value) || 1
                          )
                        }
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Satuan</label>
                      <input
                        type="text"
                        value={cost.unit || 'unit'}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          updateAdditionalCost(
                            vendor.id,
                            activeTab,
                            cost.id,
                            'unit',
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Harga/Unit
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={cost.price || 0}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          updateAdditionalCost(
                            vendor.id,
                            activeTab,
                            cost.id,
                            'price',
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <div className="text-xs font-medium text-gray-700 mb-1">Subtotal</div>
                        <div className="font-semibold">
                          Rp {((cost.price || 0) * (cost.quantity || 1)).toLocaleString('id-ID')}
                        </div>
                      </div>
                      <button
                        onClick={() => removeAdditionalCost(vendor.id, activeTab, cost.id)}
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                        type="button"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 border-2 border-dashed border-gray-200 rounded-lg">
                <p className="text-sm text-gray-500 mb-3">Belum ada biaya tambahan</p>
                <button
                  onClick={() => addAdditionalCost(vendor.id, activeTab)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg border border-dashed border-blue-300"
                  type="button"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Biaya Pertama
                </button>
              </div>
            )}

            {additionalCosts.length > 0 && (
              <button
                onClick={() => addAdditionalCost(vendor.id, activeTab)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg border border-dashed border-blue-300"
                type="button"
              >
                <Plus className="w-4 h-4" />
                Tambah Biaya Lainnya
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderVendorCard = (vendor: any, category: VendorCategory) => {
    const vendorInfo = {
      bus: {
        title: vendor.provider,
        subtitle: `${vendor.city || ''} • ${vendor.seatCount || 'N/A'} Seats`,
        priceLabel: `Rp ${(vendor.pricePerDay || 0).toLocaleString('id-ID')}/hari`,
        basePrice: vendor.pricePerDay || 0,
        renderFields: () => (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Jumlah Hari</label>
              <input
                type="number"
                min="1"
                value={vendor.days || 1}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  updateVendorField(vendor.id, 'bus', 'days', parseInt(e.target.value) || 1)
                }
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Jumlah Bus</label>
              <input
                type="number"
                min="1"
                value={vendor.units || 1}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  updateVendorField(vendor.id, 'bus', 'units', parseInt(e.target.value) || 1)
                }
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
              />
            </div>
          </div>
        ),
      },
      hotel: {
        title: vendor.name,
        subtitle: `${vendor.address || ''}, ${vendor.city || ''}`,
        priceLabel: `Rp ${(vendor.price || 0).toLocaleString('id-ID')}/kamar/malam`,
        basePrice: vendor.price || 0,
        renderFields: () => (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Jumlah Malam</label>
              <input
                type="number"
                min="1"
                value={vendor.nights || 1}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  updateVendorField(vendor.id, 'hotel', 'nights', parseInt(e.target.value) || 1)
                }
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Jumlah Kamar</label>
              <input
                type="number"
                min="1"
                value={vendor.rooms || 1}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  updateVendorField(vendor.id, 'hotel', 'rooms', parseInt(e.target.value) || 1)
                }
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
              />
            </div>
          </div>
        ),
      },
      resto: {
        title: vendor.name,
        subtitle: `${vendor.address || ''}, ${vendor.city || ''}`,
        priceLabel: `Rp ${(vendor.price || 0).toLocaleString('id-ID')}/orang`,
        basePrice: vendor.price || 0,
        renderFields: () => (
          <div className="mt-3">
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Jumlah Kali Makan
            </label>
            <input
              type="number"
              min="1"
              value={vendor.meals || 1}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                updateVendorField(vendor.id, 'resto', 'meals', parseInt(e.target.value) || 1)
              }
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
            />
          </div>
        ),
      },
      touristspot: {
        title: vendor.name,
        subtitle: vendor.city || '',
        priceLabel: `Rp ${(vendor.ticket || 0).toLocaleString('id-ID')}/orang`,
        basePrice: vendor.ticket || 0,
        renderFields: () => null,
      },
      rentalcar: {
        title: `${vendor.brand} ${vendor.model}`,
        subtitle: vendor.city || '',
        priceLabel: `Rp ${(vendor.pricePerDay || 0).toLocaleString('id-ID')}/hari`,
        basePrice: vendor.pricePerDay || 0,
        renderFields: () => (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Jumlah Hari</label>
              <input
                type="number"
                min="1"
                value={vendor.days || 1}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  updateVendorField(vendor.id, 'rentalcar', 'days', parseInt(e.target.value) || 1)
                }
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Jumlah Mobil</label>
              <input
                type="number"
                min="1"
                value={vendor.units || 1}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  updateVendorField(vendor.id, 'rentalcar', 'units', parseInt(e.target.value) || 1)
                }
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
              />
            </div>
          </div>
        ),
      },
    };

    const info = vendorInfo[category];

    return (
      <div key={vendor.id} className="p-4 border border-gray-200 rounded-lg">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h4 className="font-medium text-gray-900">{info.title}</h4>
            <p className="text-sm text-gray-600">{info.subtitle}</p>
            <p className="text-sm font-medium text-blue-600 mt-1">{info.priceLabel}</p>
          </div>
        </div>

        {info.renderFields && info.renderFields()}
        {renderAdditionalCostsForm(vendor, category)}
      </div>
    );
  };

  if (!visible) return null;

  const currentTab = tabConfig[activeTab];
  const IconComponent = currentTab.icon;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                {existingCostingId ? 'Edit Costing' : 'Buat Costing Baru'}
              </h2>

              {loading ? (
                <div className="text-sm text-gray-500">Loading data...</div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-4">
                    <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                      <User className="w-4 h-4 text-blue-500" />
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">
                          PIC Name
                        </div>
                        <div className="font-medium text-gray-700">
                          {dataInquiry?.picName || '-'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                      <Building2 className="w-4 h-4 text-blue-500" />
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">Company</div>
                        <div className="font-medium text-gray-700">
                          {dataInquiry?.companyName || '-'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200 ring-2 ring-blue-100 transition-all focus-within:ring-blue-400">
                      <Users className="w-4 h-4 text-blue-600" />
                      <div className="flex-1">
                        <label
                          htmlFor="edit-pax"
                          className="text-[10px] text-blue-400 uppercase font-bold cursor-pointer"
                        >
                          Pax Count
                        </label>
                        <input
                          id="edit-pax"
                          type="number"
                          min="1"
                          value={pax}
                          onChange={(e) => setPax(parseInt(e.target.value) || 0)}
                          className="w-full bg-transparent font-bold text-blue-700 outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200 ring-2 ring-blue-100 transition-all">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <div className="flex gap-2 items-end">
                        <div className="flex flex-col">
                          <label className="text-[10px] text-blue-400 uppercase font-bold">
                            Days
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={durationDays}
                            onChange={(e) => setDurationDays(parseInt(e.target.value) || 0)}
                            className="w-8 bg-transparent font-bold text-blue-700 outline-none"
                          />
                        </div>
                        <span className="mb-1 font-bold text-blue-300">/</span>
                        <div className="flex flex-col">
                          <label className="text-[10px] text-blue-400 uppercase font-bold">
                            Nights
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={durationNights}
                            onChange={(e) => setDurationNights(parseInt(e.target.value) || 0)}
                            className="w-8 bg-transparent font-bold text-blue-700 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 text-sm bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <span className="font-bold text-gray-400 uppercase text-[10px] block mb-1">
                      Destination
                    </span>
                    <span className="text-gray-700 font-medium">
                      {dataInquiry?.destinations || '-'}
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors ml-4"
              type="button"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Error Message */}
        {(error || errorModal) && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error || errorModal}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="px-6 pt-4 border-b border-gray-200">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const tabData = tabConfig[tab.id].data;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                  type="button"
                >
                  <TabIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">{tab.label}</span>
                  {tabData.length > 0 && (
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                      {tabData.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500">Loading data...</div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <IconComponent className="w-5 h-5" />
                  {currentTab.label}
                  {currentTab.data.length > 0 && (
                    <span className="text-sm font-normal text-gray-500">
                      ({currentTab.data.length} vendor)
                    </span>
                  )}
                </h3>
              </div>

              {currentTab.data.length > 0 ? (
                <div className="space-y-4">
                  {currentTab.data.map((vendor: any) => renderVendorCard(vendor, activeTab))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                  <IconComponent className="w-12 h-12 mb-3" />
                  <p>Belum ada data {currentTab.label.toLowerCase()}</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* ============ SUMMARY SECTION (SINKRON DENGAN SAVE) ============ */}
        {!loading && dataInquiry && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-700 mb-2">Ringkasan Biaya</div>
                <div className="text-xs text-gray-600">
                  Total pengeluaran vendor dihitung berdasarkan {dataInquiry.pax} Pax.
                </div>
              </div>

              {/* Summary totals */}
              <div className="w-full md:w-64 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal Vendor:</span>
                  <span className="font-semibold">Rp {subtotalValue.toLocaleString('id-ID')}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Margin Jasa:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={profitMargin}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        const value = parseInt(e.target.value);
                        if (!isNaN(value) && value >= 0 && value <= 100) {
                          setProfitMargin(value);
                        }
                      }}
                      className="w-16 px-2 py-1 text-sm border border-gray-300 rounded-md text-right"
                    />
                    <span className="text-sm text-gray-600">%</span>
                  </div>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Nominal Jasa:</span>
                  <span className="font-semibold">
                    Rp {serviceFeeValue.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="pt-2 border-t border-gray-200">
                  <div className="flex justify-between font-semibold text-gray-900">
                    <span>Total Costing:</span>
                    <span className="text-green-600">
                      Rp {finalTotalValue.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Est. per pax: Rp{' '}
                    {Math.round(finalTotalValue / (dataInquiry?.pax || 1)).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
          <div>
            {existingCostingId && (
              <div className="flex items-center gap-2 text-blue-600 text-sm">
                <CheckCircle className="w-4 h-4" />
                <span>Mengedit costing yang sudah ada di database</span>
              </div>
            )}
            {saveSuccess && (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <CheckCircle className="w-5 h-5" />
                <span>Costing berhasil {existingCostingId ? 'diperbarui' : 'disimpan'}!</span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={saveLoading}
              type="button"
            >
              Batal
            </button>
            <button
              onClick={handleSaveCosting}
              disabled={saveLoading || loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
            >
              {saveLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Menyimpan...
                </>
              ) : (
                'Simpan ke Database'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalBuatCosting;

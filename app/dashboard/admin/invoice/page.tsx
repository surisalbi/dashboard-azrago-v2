// app/dashboard/admin/invoice/page.tsx

'use client';

import { pusherClient } from '@/utils/pusher-client';
import React, { useEffect, useState } from 'react';
import InvoiceGenerator from './InvoiceGenerator';
import PaymentModal from './PaymentModal';
import { toast } from 'react-hot-toast';

// Update Invoice type definition sesuai dengan Prisma schema
type Invoice = {
  id: string;
  inquiryId: string;
  leadId: string;
  companyName: string;
  picName: string;
  packageName: string;
  visitType: string;
  destinations: string;
  pax: number;
  pricePerPax: number;
  estimatedPrice: number;
  subtotal: number;
  additionalFee: number;
  finalDate: string;
  finalStatus: string;
  invoiceStatus: InvoiceStatus;
  consultant: {
    id: number;
    fullname: string;
  };
  sales: {
    id: number;
    fullname: string;
  };
  admin: {
    id: number;
    fullname: string;
  };
  costing?: {
    id: string;
    subtotal: number;
    total: number;
    items: Array<{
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
    }>;
  };
  calculatedTotals?: {
    packageTotal: number;
    additionalItemsTotal: number;
    serviceFee: number;
    subtotal: number;
    grandTotal: number;
    totalPaid?: number;
    outstanding?: number;
  };
  additionalItems?: Array<{
    id: string;
    name: string;
    description: string;
    quantity: number;
    unit: string;
    price: number;
    subtotal: number;
  }>;
  hasCostingData?: boolean;
  hasAdditionalItems?: boolean;
  additionalItemsCount?: number;
  notes?: string;
  isComplete?: boolean;
  assignedAt?: string;
  // Fields dari InvoiceAssignment
  calculatedGrandTotal?: number;
  calculatedPricePerPax?: number;
};

// Type untuk InvoiceStatus sesuai enum di Prisma
type InvoiceStatus =
  | 'SENT'
  | 'WAITING_OWNER_APPROVAL'
  | 'APPROVED_BY_OWNER'
  | 'ONPROGRESS'
  | 'DONE'
  | 'CANCELLED';

// Define type untuk price breakdown tanpa pajak
type PriceBreakdown = {
  // Vendor Base Costs
  busBase: number;
  hotelBase: number;
  restoBase: number;
  touristSpotBase: number;
  rentalCarBase: number;
  totalVendorBase: number;

  // Vendor Additional Costs
  busAdditional: number;
  hotelAdditional: number;
  restoAdditional: number;
  touristSpotAdditional: number;
  rentalCarAdditional: number;
  totalVendorAdditional: number;

  // Other Components
  additionalItemsTotal: number;
  serviceFee: number;
  subtotal: number;
  grandTotal: number;

  // Vendor Counts
  vendorBaseCount: number;
  vendorAdditionalCount: number;
  totalVendorItems: number;

  // Source info
  source: 'costing' | 'calculated' | 'estimated';
};

// Status options untuk invoice sesuai dengan enum di Prisma
const INVOICE_STATUS_OPTIONS: { value: InvoiceStatus; label: string; color: string }[] = [
  { value: 'SENT', label: 'Terkirim', color: 'bg-blue-100 text-blue-700' },
  {
    value: 'WAITING_OWNER_APPROVAL',
    label: 'Menunggu Persetujuan Owner',
    color: 'bg-orange-100 text-orange-700',
  },
  {
    value: 'APPROVED_BY_OWNER',
    label: 'Disetujui Owner',
    color: 'bg-emerald-100 text-emerald-700',
  },
  { value: 'ONPROGRESS', label: 'Dalam Proses', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'DONE', label: 'Selesai', color: 'bg-green-100 text-green-700' },
  { value: 'CANCELLED', label: 'Dibatalkan', color: 'bg-red-100 text-red-700' },
];

export default function InvoicePage() {
  const [dataLayanan, setDataLayanan] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedPaymentInvoice, setSelectedPaymentInvoice] = useState<Invoice | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    async function getDealLayanan() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/admin/invoice', {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch data');
        }

        const rawData = await response.json();

        // Validate and transform data sesuai dengan struktur Prisma
        const validatedData = rawData.map((invoice: Invoice) => {
          return {
            ...invoice,
            pax: invoice.pax || 1,
            pricePerPax: invoice.pricePerPax || 0,
            estimatedPrice: invoice.estimatedPrice || 0,
            subtotal: invoice.subtotal || 0,
            additionalFee: invoice.additionalFee || 0,
            additionalItems: invoice.additionalItems || [],
            costing: invoice.costing || null,
            calculatedTotals: invoice.calculatedTotals || {
              packageTotal: 0,
              additionalItemsTotal: 0,
              serviceFee: 0,
              subtotal: 0,
              grandTotal: 0,
            },
            // Pastikan invoiceStatus valid
            invoiceStatus: (invoice.invoiceStatus || 'SENT') as InvoiceStatus,
          };
        });

        setDataLayanan(validatedData);

        // Tampilkan toast sukses
        toast.success('Data invoice berhasil dimuat', {
          duration: 3000,
        });
      } catch (error) {
        console.error('Error fetching deal layanan:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch data';
        setError(errorMessage);

        // Tampilkan toast error
        toast.error(`Gagal memuat data: ${errorMessage}`, {
          duration: 4000,
        });
      } finally {
        setLoading(false);
      }
    }

    getDealLayanan();
  }, []);

  // Setup Pusher untuk real-time update
  useEffect(() => {
    // Subscribe ke channel invoice
    const channel = pusherClient.subscribe('invoice-updates');

    // Listen untuk update status invoice
    channel.bind(
      'invoice-status-updated',
      (data: {
        invoiceId: string; // PASTIKAN FIELD INI SAMA DENGAN YANG DIKIRIM API
        newStatus: InvoiceStatus;
        updatedBy: string;
        invoice?: any;
      }) => {
        const { invoiceId, newStatus, updatedBy } = data;

        if (!invoiceId) {
          return;
        }

        // Update data lokal
        setDataLayanan((prev) =>
          prev.map((invoice) =>
            invoice.id === invoiceId ? { ...invoice, invoiceStatus: newStatus } : invoice
          )
        );

        // Tampilkan toast notifikasi
        const statusLabel =
          INVOICE_STATUS_OPTIONS.find((opt) => opt.value === newStatus)?.label || newStatus;
        toast.success(
          `Status invoice #${invoiceId.slice(0, 8)} diubah menjadi ${statusLabel} oleh ${updatedBy}`,
          {
            duration: 4000,
            icon: '🔄',
          }
        );
      }
    );

    // Listen untuk invoice baru
    channel.bind('invoice-created', (data: { invoice: Invoice }) => {
      if (data.invoice) {
        setDataLayanan((prev) => [data.invoice, ...prev]);
        toast.success('Invoice baru ditambahkan', {
          duration: 3000,
          icon: '📄',
        });
      }
    });

    // Listen untuk invoice diupdate
    channel.bind('invoice-updated', (data: { invoice: Invoice }) => {
      console.log('Invoice updated:', data.invoice?.id);

      if (data.invoice?.id) {
        setDataLayanan((prev) =>
          prev.map((inv) => (inv.id === data.invoice.id ? data.invoice : inv))
        );
        toast.success('Invoice diperbarui', {
          duration: 3000,
          icon: '📝',
        });
      }
    });

    // Handle connection events
    pusherClient.connection.bind('connected', () => {
      console.log('Pusher connected successfully');
    });

    pusherClient.connection.bind('error', (err: any) => {
      console.error('Pusher connection error:', err);
    });

    // Cleanup
    return () => {
      console.log('Cleaning up Pusher subscriptions...');
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, []);

  // Fungsi untuk mengubah status invoice
  const handleStatusChange = async (invoiceId: string, newStatus: InvoiceStatus) => {
    if (!invoiceId || invoiceId === 'undefined') {
      toast.error('Invoice ID tidak valid');
      return;
    }

    setUpdatingStatus(invoiceId);

    const toastId = toast.loading('Mengubah status invoice...', {
      id: `status-update-${invoiceId}`,
    });

    try {
      // ========== 1. VALIDATE BEFORE SENDING ==========
      const validStatuses: InvoiceStatus[] = [
        'SENT',
        'WAITING_OWNER_APPROVAL',
        'APPROVED_BY_OWNER',
        'ONPROGRESS',
        'DONE',
        'CANCELLED',
      ];
      if (!validStatuses.includes(newStatus)) {
        throw new Error(`Status tidak valid: ${newStatus}`);
      }

      // ========== 2. SEND API REQUEST ==========
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 detik timeout

      const response = await fetch(`/api/admin/invoice/status/${invoiceId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify({ status: newStatus }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // ========== 3. HANDLE RESPONSE ==========
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        const htmlText = await response.text();
        throw new Error('Server returned error page. Check API endpoint.');
      }

      // Parse JSON response
      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        throw new Error('Invalid response from server');
      }

      // ========== 4. HANDLE ERROR RESPONSES ==========
      if (!response.ok) {
        switch (response.status) {
          case 401:
            toast.error('Sesi login telah habis. Silakan login ulang.', {
              id: toastId,
              duration: 5000,
            });
            setTimeout(() => {
              window.location.href = '/login';
            }, 2000);
            return;

          case 403:
            const roleMessage = data.yourRole
              ? `Role Anda: ${data.yourRole}. Diperlukan: ${data.requiredRole || 'ADMIN'}`
              : 'Anda tidak memiliki akses admin';

            toast.error(`Akses ditolak: ${data.message || roleMessage}`, {
              id: toastId,
              duration: 6000,
            });

            // Tampilkan info role untuk debugging
            if (data.databaseRole) {
              toast(`Role di database: ${data.databaseRole}`, {
                duration: 5000,
              });
            }
            return;

          case 404:
            toast.error(`Invoice tidak ditemukan: ${invoiceId}`, {
              id: toastId,
              duration: 5000,
            });

            // Refresh data jika invoice tidak ditemukan
            setTimeout(() => {
              window.location.reload();
            }, 3000);
            return;

          case 400:
            toast.error(`Request tidak valid: ${data.message || 'Unknown error'}`, {
              id: toastId,
              duration: 5000,
            });
            return;

          default:
            throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
        }
      }

      // ========== 5. HANDLE SUCCESS ==========
      // Update data lokal secara optimistic
      setDataLayanan((prev) =>
        prev.map((invoice) =>
          invoice.id === invoiceId ? { ...invoice, invoiceStatus: newStatus } : invoice
        )
      );

      // Tampilkan toast sukses
      const statusLabel =
        INVOICE_STATUS_OPTIONS.find((opt) => opt.value === newStatus)?.label || newStatus;
      toast.success(`Status berhasil diubah menjadi: ${statusLabel}`, {
        id: toastId,
        duration: 3000,
        icon: '✅',
      });
    } catch (error: any) {
      // Reset local state jika error
      setDataLayanan((prev) => prev); // Trigger re-render

      let errorMessage = 'Gagal mengubah status';
      let errorDuration = 5000;

      if (error.name === 'AbortError') {
        errorMessage = 'Waktu request habis. Server mungkin sibuk.';
      } else if (error.message.includes('error page')) {
        errorMessage = 'Terjadi kesalahan server. Coba refresh halaman.';
      } else if (error.message.includes('Invalid response')) {
        errorMessage = 'Response server tidak valid.';
      } else if (error.message.includes('Status tidak valid')) {
        errorMessage = error.message;
      } else {
        errorMessage = `${errorMessage}: ${error.message || 'Unknown error'}`;
        errorDuration = 6000;
      }

      toast.error(`${errorMessage}`, {
        id: toastId,
        duration: errorDuration,
        icon: '❌',
      });

      // Coba refresh data jika error persist
      if (error.message.includes('Invoice tidak ditemukan') || error.name === 'AbortError') {
        setTimeout(() => {
          toast.loading('Memuat ulang data...', { duration: 2000 });
          setTimeout(() => window.location.reload(), 2000);
        }, 3000);
      }
    } finally {
      setUpdatingStatus(null);
      console.log('🔄 ========== handleStatusChange FINISHED ==========');
    }
  };

  // Fungsi untuk mendapatkan label dan warna status
  const getStatusInfo = (status: InvoiceStatus) => {
    const statusOption = INVOICE_STATUS_OPTIONS.find((opt) => opt.value === status);
    return statusOption || { value: status, label: status, color: 'bg-gray-100 text-gray-700' };
  };

  // Fungsi untuk menghitung breakdown harga dari data costing tanpa pajak
  const calculatePriceBreakdownFromCosting = (costing: any): PriceBreakdown => {
    if (!costing || !costing.items || !Array.isArray(costing.items)) {
      return getDefaultBreakdown();
    }

    let busBase = 0;
    let hotelBase = 0;
    let restoBase = 0;
    let touristSpotBase = 0;
    let rentalCarBase = 0;

    let busAdditional = 0;
    let hotelAdditional = 0;
    let restoAdditional = 0;
    let touristSpotAdditional = 0;
    let rentalCarAdditional = 0;

    let serviceFee = 0;

    let vendorBaseCount = 0;
    let vendorAdditionalCount = 0;

    // Process all costing items
    costing.items.forEach((item: any) => {
      const itemPrice = item.price || 0;
      const itemQty = item.qty || 1;
      const total = itemPrice * itemQty;

      switch (item.itemType) {
        case 'VENDOR_BASE':
          switch (item.vendorType) {
            case 'bus':
              busBase += total;
              vendorBaseCount++;
              break;
            case 'hotel':
              hotelBase += total;
              vendorBaseCount++;
              break;
            case 'resto':
              restoBase += total;
              vendorBaseCount++;
              break;
            case 'touristspot':
              touristSpotBase += total;
              vendorBaseCount++;
              break;
            case 'rentalcar':
              rentalCarBase += total;
              vendorBaseCount++;
              break;
          }
          break;

        case 'VENDOR_ADDITIONAL':
          switch (item.vendorType) {
            case 'bus':
              busAdditional += total;
              vendorAdditionalCount++;
              break;
            case 'hotel':
              hotelAdditional += total;
              vendorAdditionalCount++;
              break;
            case 'resto':
              restoAdditional += total;
              vendorAdditionalCount++;
              break;
            case 'touristspot':
              touristSpotAdditional += total;
              vendorAdditionalCount++;
              break;
            case 'rentalcar':
              rentalCarAdditional += total;
              vendorAdditionalCount++;
              break;
          }
          break;

        case 'SERVICE_FEE':
          serviceFee += total;
          break;
      }
    });

    // Calculate totals
    const totalVendorBase = busBase + hotelBase + restoBase + touristSpotBase + rentalCarBase;
    const totalVendorAdditional =
      busAdditional +
      hotelAdditional +
      restoAdditional +
      touristSpotAdditional +
      rentalCarAdditional;
    const totalVendorItems = vendorBaseCount + vendorAdditionalCount;

    // Additional items total
    const additionalItemsTotal = 0;

    // Subtotal from costing (tanpa pajak)
    const subtotal = costing.subtotal || totalVendorBase + totalVendorAdditional + serviceFee;

    // Grand total (sama dengan subtotal karena tidak ada pajak)
    const grandTotal = costing.total || subtotal;

    return {
      busBase,
      hotelBase,
      restoBase,
      touristSpotBase,
      rentalCarBase,
      totalVendorBase,

      busAdditional,
      hotelAdditional,
      restoAdditional,
      touristSpotAdditional,
      rentalCarAdditional,
      totalVendorAdditional,

      additionalItemsTotal,
      serviceFee,
      subtotal,
      grandTotal,

      vendorBaseCount,
      vendorAdditionalCount,
      totalVendorItems,

      source: 'costing',
    };
  };

  // Fungsi default breakdown tanpa pajak
  const getDefaultBreakdown = (): PriceBreakdown => ({
    busBase: 0,
    hotelBase: 0,
    restoBase: 0,
    touristSpotBase: 0,
    rentalCarBase: 0,
    totalVendorBase: 0,

    busAdditional: 0,
    hotelAdditional: 0,
    restoAdditional: 0,
    touristSpotAdditional: 0,
    rentalCarAdditional: 0,
    totalVendorAdditional: 0,

    additionalItemsTotal: 0,
    serviceFee: 0,
    subtotal: 0,
    grandTotal: 0,

    vendorBaseCount: 0,
    vendorAdditionalCount: 0,
    totalVendorItems: 0,

    source: 'estimated',
  });

  // Fungsi utama untuk menghitung breakdown harga tanpa pajak
  const calculatePriceBreakdown = (invoice: Invoice): PriceBreakdown => {
    // Priority 1: Use costing data if available
    if (invoice.costing && invoice.costing.items && invoice.costing.items.length > 0) {
      const costingBreakdown = calculatePriceBreakdownFromCosting(invoice.costing);

      // Add additional items if any
      if (invoice.additionalItems && invoice.additionalItems.length > 0) {
        const additionalItemsTotal = invoice.additionalItems.reduce(
          (sum, item) => sum + (item.subtotal || item.price * (item.quantity || 1)),
          0
        );

        costingBreakdown.additionalItemsTotal = additionalItemsTotal;
        costingBreakdown.subtotal += additionalItemsTotal;
        costingBreakdown.grandTotal += additionalItemsTotal;
      }

      return costingBreakdown;
    }

    // Priority 2: Use calculatedTotals from API
    if (invoice.calculatedTotals?.grandTotal && invoice.calculatedTotals.grandTotal > 0) {
      const breakdown = getDefaultBreakdown();
      breakdown.grandTotal = invoice.calculatedTotals.grandTotal;
      breakdown.subtotal = invoice.calculatedTotals.subtotal || invoice.calculatedTotals.grandTotal;
      breakdown.serviceFee = invoice.calculatedTotals.serviceFee || 0;
      breakdown.additionalItemsTotal = invoice.calculatedTotals.additionalItemsTotal || 0;
      breakdown.source = 'calculated';

      // Calculate vendor base dari packageTotal jika ada
      if (invoice.calculatedTotals.packageTotal && invoice.calculatedTotals.packageTotal > 0) {
        breakdown.totalVendorBase = invoice.calculatedTotals.packageTotal;
      } else {
        // Jika tidak ada packageTotal, hitung dari grandTotal dikurangi komponen lain
        breakdown.totalVendorBase =
          breakdown.grandTotal - breakdown.serviceFee - breakdown.additionalItemsTotal;
      }

      return breakdown;
    }

    // Priority 3: Use estimated price
    const breakdown = getDefaultBreakdown();
    breakdown.grandTotal = invoice.estimatedPrice || 0;
    breakdown.subtotal = invoice.estimatedPrice || 0;
    breakdown.source = 'estimated';

    return breakdown;
  };

  // Fungsi calculatePricePerPax TANPA PEMBULATAN
  const calculatePricePerPax = (invoice: Invoice): number => {
    // Gunakan langsung dari API jika ada
    if (invoice.pricePerPax && invoice.pricePerPax > 0) {
      return invoice.pricePerPax;
    }

    // Fallback: hitung dari grandTotal
    const breakdown = calculatePriceBreakdown(invoice);
    const grandTotal = breakdown.grandTotal;
    const pax = invoice.pax || 1;

    // TANPA PEMBULATAN
    return pax > 0 ? grandTotal / pax : 0;
  };

  // Fungsi untuk mendapatkan grand total (tanpa pajak)
  const getGrandTotal = (invoice: Invoice): number => {
    const breakdown = calculatePriceBreakdown(invoice);
    return breakdown.grandTotal;
  };

  const handleCreateInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    toast.loading('Membuka invoice generator...', {
      duration: 1000,
    });
  };

  const handleCloseInvoiceGenerator = () => {
    setSelectedInvoice(null);
    toast.success('Invoice berhasil dibuat', {
      duration: 3000,
    });
    window.location.reload();
  };

  const handleOpenPayment = (invoice: Invoice) => {
    setSelectedPaymentInvoice(invoice);
    setPaymentModalOpen(true);
    toast.loading('Membuka modal pembayaran...', {
      duration: 1000,
    });
  };

  const handleClosePayment = () => {
    setPaymentModalOpen(false);
    setSelectedPaymentInvoice(null);
  };

  // Format currency TANPA desimal default
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Fungsi untuk menampilkan breakdown vendor tanpa pajak
  const renderDetailedVendorBreakdown = (breakdown: PriceBreakdown) => {
    const vendorTypes = [
      { name: 'Bus', base: breakdown.busBase, additional: breakdown.busAdditional },
      { name: 'Hotel', base: breakdown.hotelBase, additional: breakdown.hotelAdditional },
      { name: 'Restoran', base: breakdown.restoBase, additional: breakdown.restoAdditional },
      {
        name: 'Wisata',
        base: breakdown.touristSpotBase,
        additional: breakdown.touristSpotAdditional,
      },
      { name: 'Mobil', base: breakdown.rentalCarBase, additional: breakdown.rentalCarAdditional },
    ];

    return (
      <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-xs font-semibold text-gray-700 mb-2">📊 Breakdown Vendor:</div>
        <div className="space-y-2">
          {vendorTypes.map((vendor, idx) => {
            const totalVendor = vendor.base + vendor.additional;
            if (totalVendor <= 0) return null;

            return (
              <div key={idx} className="text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>{vendor.name}:</span>
                  <span>{formatCurrency(totalVendor)}</span>
                </div>
                {vendor.base > 0 && (
                  <div className="flex justify-between ml-3 text-gray-500">
                    <span>• Base cost:</span>
                    <span>{formatCurrency(vendor.base)}</span>
                  </div>
                )}
                {vendor.additional > 0 && (
                  <div className="flex justify-between ml-3 text-blue-500">
                    <span>• Additional cost:</span>
                    <span>+ {formatCurrency(vendor.additional)}</span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Summary */}
          <div className="pt-2 border-t border-gray-300 text-xs">
            <div className="flex justify-between text-gray-700 font-medium">
              <span>Total Vendor Base ({breakdown.vendorBaseCount} items):</span>
              <span>{formatCurrency(breakdown.totalVendorBase)}</span>
            </div>
            <div className="flex justify-between text-blue-600 font-medium">
              <span>Total Vendor Additional ({breakdown.vendorAdditionalCount} items):</span>
              <span>+ {formatCurrency(breakdown.totalVendorAdditional)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Fungsi untuk menampilkan price breakdown tanpa pajak
  const renderPriceBreakdown = (invoice: Invoice) => {
    const breakdown = calculatePriceBreakdown(invoice);
    const pricePerPax = calculatePricePerPax(invoice);
    const hasCostingData = invoice.costing?.items?.length ?? 0 > 0;
    const hasAdditionalItems = invoice.additionalItems && invoice.additionalItems.length > 0;

    // Verifikasi perhitungan (hanya untuk debugging)
    const expectedTotal = pricePerPax * invoice.pax;
    const calculationError = Math.abs(breakdown.grandTotal - expectedTotal);
    const hasSignificantError = calculationError > 100; // Toleransi 100 rupiah

    return (
      <div className="space-y-2">
        {/* Grand Total */}
        <div>
          <div className="font-bold text-lg text-green-600">
            {formatCurrency(breakdown.grandTotal)}
          </div>

          <div className="text-xs text-gray-600 mt-1">
            <span className="font-medium">Per Pax:</span> {formatCurrency(pricePerPax)} ×{' '}
            {invoice.pax} pax
          </div>

          {/* Tampilkan warning jika ada perbedaan signifikan */}
          {hasSignificantError && (
            <div className="text-xs text-red-600 mt-1">
              ⚠️ Perbedaan: {formatCurrency(calculationError)}
            </div>
          )}
        </div>

        {/* Vendor Breakdown */}
        <details className="mt-1">
          <summary className="text-xs text-blue-500 hover:text-blue-700 cursor-pointer font-medium">
            {hasCostingData ? '📊 Lihat detail costing' : '📊 Lihat breakdown'}
          </summary>

          <div className="mt-2 space-y-3">
            {/* Vendor Details */}
            {hasCostingData && renderDetailedVendorBreakdown(breakdown)}

            {/* Other Components */}
            <div className="text-xs text-gray-500 space-y-1">
              {/* Service Fee */}
              {breakdown.serviceFee > 0 && (
                <div className="flex justify-between text-purple-600">
                  <span>Service Fee:</span>
                  <span>+ {formatCurrency(breakdown.serviceFee)}</span>
                </div>
              )}

              {/* Additional Items */}
              {hasAdditionalItems && (
                <div className="flex justify-between text-blue-600">
                  <span>Additional Items ({invoice.additionalItems?.length}):</span>
                  <span>+ {formatCurrency(breakdown.additionalItemsTotal)}</span>
                </div>
              )}

              {/* Total komponen */}
              <div className="pt-2 border-t border-gray-300 mt-2">
                <div className="flex justify-between font-medium">
                  <span>Total Komponen:</span>
                  <span>
                    {formatCurrency(
                      breakdown.totalVendorBase +
                        breakdown.totalVendorAdditional +
                        breakdown.serviceFee +
                        breakdown.additionalItemsTotal
                    )}
                  </span>
                </div>
              </div>

              {/* Perhitungan per pax */}
              <div className="flex justify-between border-t pt-2 mt-2 text-blue-600">
                <span>Harga per Pax:</span>
                <span className="font-medium text-right">
                  <div>
                    {formatCurrency(breakdown.grandTotal)} ÷ {invoice.pax}
                  </div>
                  <div>= {formatCurrency(pricePerPax)} /pax</div>
                </span>
              </div>

              {/* Grand Total */}
              <div className="flex justify-between border-t pt-2 mt-2 font-bold">
                <span>TOTAL INVOICE:</span>
                <span className="text-green-600">{formatCurrency(breakdown.grandTotal)}</span>
              </div>
            </div>
          </div>
        </details>
      </div>
    );
  };

  return (
    <div className="w-full min-h-full py-8 bg-gray-50 max-w-7xl mx-auto px-4">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Pembuatan Invoice</h1>
        <p className="text-gray-600">
          Daftar inquiry dengan status DEAL yang sudah dikirim oleh consultant
        </p>
      </div>

      {/* TABLE */}
      <div className="rounded-2xl bg-white p-6 shadow-lg">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <div className="text-red-500 mb-4">
              <svg
                className="w-12 h-12 mx-auto mb-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-lg font-medium">❌ {error}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-200 text-sm text-gray-600 text-left">
                  <th className="py-4 px-3 font-semibold">Invoice ID</th>
                  <th className="py-4 px-3 font-semibold">Customer</th>
                  <th className="py-4 px-3 font-semibold">Layanan</th>
                  <th className="py-4 px-3 font-semibold text-center">Pax</th>
                  <th className="py-4 px-3 font-semibold text-right">Total Invoice</th>
                  <th className="py-4 px-3 font-semibold">Status</th>
                  <th className="py-4 px-3 text-center font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {dataLayanan.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <svg
                          className="w-16 h-16 text-gray-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <p className="text-lg font-medium text-gray-500">
                          Belum ada invoice yang siap dibuat
                        </p>
                        <p className="text-sm text-gray-400">
                          Invoice akan muncul setelah consultant mengirim inquiry dengan status DEAL
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  dataLayanan.map((invoice) => {
                    const breakdown = calculatePriceBreakdown(invoice);
                    const hasCostingData =
                      invoice.costing?.items && invoice.costing.items.length > 0;
                    const statusInfo = getStatusInfo(invoice.invoiceStatus);

                    return (
                      <tr
                        key={invoice.id}
                        className="border-b border-gray-100 text-sm text-gray-700 hover:bg-blue-50 transition-colors group"
                      >
                        {/* Invoice ID */}
                        <td className="py-4 px-3">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                              #{invoice.id.slice(0, 8)}
                            </span>
                          </div>
                        </td>

                        {/* Customer */}
                        <td className="py-4 px-3">
                          <div className="font-medium text-gray-900">{invoice.companyName}</div>
                          <div className="text-xs text-gray-500">{invoice.picName}</div>
                          {invoice.consultant && (
                            <div className="text-xs text-gray-400 mt-1">
                              Consultant: {invoice.consultant.fullname}
                            </div>
                          )}
                        </td>

                        {/* Layanan */}
                        <td className="py-4 px-3">
                          <div className="font-medium text-gray-900">{invoice.packageName}</div>
                          <div className="text-xs text-gray-500">{invoice.destinations}</div>
                          {invoice.visitType && (
                            <div className="text-xs text-blue-600 mt-1">{invoice.visitType}</div>
                          )}
                        </td>

                        {/* Pax */}
                        <td className="py-4 px-3 text-center">
                          <div className="inline-flex flex-col items-center justify-center">
                            <div className="bg-blue-100 text-blue-700 rounded-full px-3 py-1 font-semibold text-sm">
                              {invoice.pax} Pax
                            </div>
                            {invoice.pricePerPax > 0 && (
                              <div className="text-xs text-gray-400 mt-1">
                                @ {formatCurrency(invoice.pricePerPax)}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Total Invoice */}
                        <td className="py-4 px-3 text-right">
                          {renderPriceBreakdown(invoice)}

                          {/* Additional Items Detail */}
                          {invoice.additionalItems && invoice.additionalItems.length > 0 && (
                            <details className="mt-2 text-xs">
                              <summary className="text-blue-500 hover:text-blue-700 cursor-pointer">
                                Lihat additional items ({invoice.additionalItems.length})
                              </summary>
                              <div className="mt-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
                                {invoice.additionalItems.map((item, idx) => (
                                  <div key={idx} className="flex justify-between mb-1 last:mb-0">
                                    <span className="text-gray-600 truncate max-w-[150px]">
                                      • {item.name}
                                    </span>
                                    <span className="font-medium whitespace-nowrap">
                                      {formatCurrency(item.subtotal || item.price * item.quantity)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </details>
                          )}
                        </td>

                        {/* Status - DAPAT DIUBAH OLEH ADMIN */}
                        <td className="py-4 px-3">
                          <div className="flex flex-col gap-2">
                            {/* Final Status */}
                            <span className="inline-flex items-center justify-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              {invoice.finalStatus}
                            </span>

                            {/* Invoice Status - Editable */}
                            <div className="relative">
                              <select
                                value={invoice.invoiceStatus}
                                onChange={(e) =>
                                  handleStatusChange(invoice.id, e.target.value as InvoiceStatus)
                                }
                                disabled={updatingStatus === invoice.id}
                                className={`w-full rounded-full px-3 py-1 text-xs font-medium appearance-none cursor-pointer border ${statusInfo.color} ${
                                  updatingStatus === invoice.id
                                    ? 'opacity-70 cursor-not-allowed'
                                    : 'hover:opacity-90'
                                }`}
                              >
                                {INVOICE_STATUS_OPTIONS.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>

                              {/* Loading indicator */}
                              {updatingStatus === invoice.id && (
                                <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                                </div>
                              )}

                              {/* Status indicator */}
                              <div className="text-[10px] text-gray-400 mt-1 text-center">
                                {updatingStatus === invoice.id
                                  ? 'Mengupdate...'
                                  : 'Klik untuk mengubah'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Aksi */}
                        <td className="py-4 px-3">
                          <div className="flex flex-col gap-2">
                            <button
                              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm inline-flex items-center justify-center gap-2 group-hover:shadow-md"
                              onClick={() => handleCreateInvoice(invoice)}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                              Buat Invoice
                            </button>

                            {/* Tombol Kirim ke Owner - NEW FEATURE */}
                            {invoice.invoiceStatus === 'SENT' && (
                              <button
                                className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 transition-colors shadow-sm inline-flex items-center justify-center gap-2 group-hover:shadow-md"
                                onClick={() => handleStatusChange(invoice.id, 'WAITING_OWNER_APPROVAL')}
                                disabled={updatingStatus === invoice.id}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                  />
                                </svg>
                                Kirim ke Owner
                              </button>
                            )}
                            <button
                              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors shadow-sm inline-flex items-center justify-center gap-2 group-hover:shadow-md"
                              onClick={() => handleOpenPayment(invoice)}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                                />
                              </svg>
                              Kelola Pembayaran
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Info tanpa pajak */}
        {!loading && !error && dataLayanan.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-wrap items-center gap-4">
                {/* Total Invoice Count */}
                <div className="bg-blue-100 rounded-lg px-4 py-2">
                  <p className="text-sm text-blue-900">
                    <span className="font-bold text-lg">{dataLayanan.length}</span> invoice
                  </p>
                </div>

                {/* Costing Data Summary */}
                {dataLayanan.some((inv) => inv.costing?.items?.length ?? 0 > 0) && (
                  <div className="bg-green-100 rounded-lg px-4 py-2">
                    <p className="text-sm text-green-900 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {dataLayanan.filter((inv) => inv.costing?.items?.length ?? 0 > 0).length}{' '}
                      invoice punya data costing
                    </p>
                  </div>
                )}

                {/* Grand Total Summary */}
                <div className="bg-orange-100 rounded-lg px-4 py-2">
                  <p className="text-sm text-orange-900">
                    <svg
                      className="w-4 h-4 inline mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Total:{' '}
                    {formatCurrency(
                      dataLayanan.reduce((sum, invoice) => sum + getGrandTotal(invoice), 0)
                    )}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 max-w-md">
                <div className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Informasi:
                </div>
                <ul className="space-y-1 text-xs">
                  <li>
                    • <span className="font-medium">Total Invoice</span> = semua vendor base +
                    additional + service fee + additional items
                  </li>
                  <li>
                    • <span className="text-green-600">Vendor Base</span> = harga dasar dari vendor
                    (bus, hotel, dll)
                  </li>
                  <li>
                    • <span className="text-blue-600">Vendor Additional</span> = biaya tambahan per
                    vendor
                  </li>
                  <li>
                    • <span className="text-purple-600">Service Fee</span> = biaya layanan
                    perusahaan
                  </li>
                  <li>• Klik &quot;📊 Lihat detail costing&quot; untuk breakdown lengkap</li>
                  <li>
                    •{' '}
                    <span className="text-gray-800 font-medium">
                      Sistem ini menggunakan perhitungan tanpa pajak
                    </span>
                  </li>
                  <li>
                    •{' '}
                    <span className="text-blue-800 font-medium">
                      Status invoice dapat diubah oleh admin - perubahan real-time
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Invoice Generator Modal */}
      {selectedInvoice && (
        <InvoiceGenerator selectedInvoice={selectedInvoice} onClose={handleCloseInvoiceGenerator} />
      )}

      {/* Payment Modal */}
      {paymentModalOpen && selectedPaymentInvoice && (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={handleClosePayment}
          inquiryId={selectedPaymentInvoice.inquiryId}
          grandTotal={getGrandTotal(selectedPaymentInvoice)}
          isAdmin={true}
        />
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import {
  Download,
  X,
  CheckCircle,
  AlertCircle,
  Calendar,
  Users,
  MapPin,
  Phone,
  Mail,
  Globe,
  FileText,
  Banknote,
  CreditCard,
  Building,
  User,
  Clock,
  Check,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

type PaymentItem = {
  id: string;
  desc: string;
  date: string;
  dueDate?: string;
  amount: number;
  status: string;
  paymentStatus: 'TERBAYAR' | 'GAGAL';
  method: string;
  reference: string;
};

type InvoiceData = {
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  companyWebsite: string;

  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  paymentStatus: string;

  packageName: string;
  destination: string;
  departureDate: string;
  estimatedParticipants: number;
  salesPIC: string;
  prospectID: string;

  clientCompany: string;
  clientPIC: string;
  clientAddress: string;
  clientPhone: string;
  clientEmail: string;

  pricePerPax: number;
  additionalFee: number;
  additionalFeeDesc: string;

  payments: {
    id: string;
    desc: string;
    date: string;
    dueDate?: string;
    amount: number;
    status: string;
    paymentStatus: 'TERBAYAR' | 'GAGAL';
    method: string;
    reference: string;
  }[];

  additionalItems: {
    id: string;
    name: string;
    description: string;
    quantity: number;
    unit: string;
    price: number;
    subtotal: number;
  }[];
};

interface InvoiceGeneratorProps {
  selectedInvoice: {
    id: string;
    inquiryId: string;
    companyName: string;
    estimatedPrice: number;
    pax: number;
    pricePerPax: number;
    additionalFee?: number;
    additionalItems?: Array<{
      id: string;
      name: string;
      description: string;
      quantity: number;
      unit: string;
      price: number;
      subtotal: number;
    }>;
  };
  onClose: () => void;
}

export default function InvoiceGenerator({ selectedInvoice, onClose }: InvoiceGeneratorProps) {
  const [dataInvoice, setDataInvoice] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatingPDF, setGeneratingPDF] = useState(false);

  const getDisplayPaymentStatus = (
    originalStatus: string,
    dueDate?: string
  ): 'TERBAYAR' | 'GAGAL' => {
    if (originalStatus === 'VERIFIED' || originalStatus === 'verified') {
      return 'TERBAYAR';
    }

    if (
      originalStatus === 'REJECTED' ||
      originalStatus === 'rejected' ||
      originalStatus === 'CANCELLED' ||
      originalStatus === 'cancelled'
    ) {
      return 'GAGAL';
    }

    if (dueDate) {
      const today = new Date();
      const paymentDueDate = new Date(dueDate);
      if (today > paymentDueDate) {
        return 'GAGAL';
      }
    }

    return 'GAGAL';
  };

  useEffect(() => {
    async function fetchInvoice() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/admin/invoice/${selectedInvoice.id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to fetch invoice');
        }

        const data = await res.json();

        const formatDate = (dateStr: string | null) => {
          if (!dateStr) return '-';
          const date = new Date(dateStr);
          return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          });
        };

        const pricePerPax = selectedInvoice.pricePerPax || data.pricePerPax || 0;
        const pax = data.inquiry?.pax || selectedInvoice.pax || 1;

        const additionalItems = selectedInvoice.additionalItems || data.additionalItems || [];

        const payments: PaymentItem[] = (data.payments || []).map((payment: any) => {
          const displayStatus = getDisplayPaymentStatus(payment.status, payment.dueDate);

          return {
            id: payment.id,
            desc:
              payment.description ||
              (payment.paymentType === 'DP'
                ? 'Pembayaran DP'
                : payment.paymentType === 'PELUNASAN'
                  ? 'Pembayaran Pelunasan'
                  : payment.paymentType === 'TERMIN'
                    ? 'Pembayaran Termin'
                    : 'Pembayaran'),
            date: formatDate(payment.paymentDate),
            dueDate: payment.dueDate ? formatDate(payment.dueDate) : undefined,
            amount: payment.amount || 0,
            status: payment.status.toLowerCase(),
            paymentStatus: displayStatus,
            method: payment.paymentMethod || 'Transfer Bank',
            reference: payment.referenceNumber || '-',
          };
        });

        const hasVerifiedPayments = payments.some((p: PaymentItem) => p.status === 'verified');
        const allPaymentsFailed =
          payments.length > 0 && payments.every((p: PaymentItem) => p.paymentStatus === 'GAGAL');
        const overallStatus = hasVerifiedPayments
          ? 'PAID'
          : allPaymentsFailed
            ? 'FAILED'
            : 'UNPAID';

        setDataInvoice({
          companyName: 'PT Azra Wisata Indonesia',
          companyAddress: 'Jl. Sudirman No. 123, Jakarta Selatan 12190',
          companyPhone: '+62 21 1234 5678',
          companyEmail: 'finance@azrawisata.com',
          companyWebsite: 'www.azrawisata.com',

          invoiceNo: `INV-${data.id.slice(0, 8).toUpperCase()}`,
          invoiceDate: formatDate(new Date().toISOString()),
          dueDate: formatDate(new Date(Date.now() + 7 * 86400000).toISOString()),
          paymentStatus: overallStatus,

          packageName:
            data.inquiry?.visitType ||
            data.inquiry?.destinations ||
            selectedInvoice.companyName ||
            'Paket Wisata',
          destination: data.inquiry?.destinations || '-',
          departureDate: formatDate(
            data.inquiry?.departureEstimate || data.inquiry?.lead?.estimatedDate
          ),
          estimatedParticipants: pax,
          salesPIC: data.sales?.fullname || '-',
          prospectID: data.inquiry?.lead?.id || data.inquiryId,

          clientCompany:
            data.inquiry?.lead?.companyName ||
            data.inquiry?.companyName ||
            selectedInvoice.companyName ||
            '-',
          clientPIC: data.inquiry?.lead?.picName || data.inquiry?.picName || '-',
          clientAddress: data.inquiry?.lead?.location || data.inquiry?.location || '-',
          clientPhone: data.inquiry?.lead?.contact || data.inquiry?.contact || '-',
          clientEmail: data.inquiry?.lead?.email || data.inquiry?.email || '-',

          pricePerPax: pricePerPax,
          additionalFee: selectedInvoice.additionalFee || 0,
          additionalFeeDesc: 'Biaya tambahan lainnya',

          payments: payments,
          additionalItems: additionalItems,
        });
      } catch (error) {
        console.error('❌ Error fetching invoice:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch invoice');
      } finally {
        setLoading(false);
      }
    }

    if (selectedInvoice?.id) {
      fetchInvoice();
    }
  }, [selectedInvoice]);

  const calculateTotals = () => {
    if (!dataInvoice) {
      return {
        packageTotal: 0,
        grandTotal: 0,
        totalPaid: 0,
        outstanding: 0,
        additionalItemsTotal: 0,
      };
    }

    const packageTotal = (dataInvoice.pricePerPax || 0) * (dataInvoice.estimatedParticipants || 0);
    const additionalItemsTotal =
      dataInvoice.additionalItems?.reduce((sum, item) => sum + item.subtotal, 0) || 0;

    // TIDAK ADA PPN - hanya package + additional items
    const grandTotal = packageTotal + additionalItemsTotal;

    const totalPaid =
      dataInvoice.payments
        ?.filter((p) => p.paymentStatus === 'TERBAYAR')
        .reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

    const outstanding = grandTotal - totalPaid;

    return {
      packageTotal,
      additionalItemsTotal,
      grandTotal,
      totalPaid,
      outstanding,
    };
  };

  const totals = calculateTotals();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (dateString === '-') return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateFull = (dateString: string) => {
    if (dateString === '-') return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const getStatusIcon = (status: 'TERBAYAR' | 'GAGAL') => {
    return status === 'TERBAYAR' ? <Check className="h-3 w-3" /> : <XCircle className="h-3 w-3" />;
  };

  const getStatusColor = (status: 'TERBAYAR' | 'GAGAL') => {
    return status === 'TERBAYAR'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'FAILED':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-300';
    }
  };

  const getPaymentStatusText = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'LUNAS';
      case 'FAILED':
        return 'GAGAL';
      default:
        return 'BELUM LUNAS';
    }
  };

  const handleGeneratePDF = async () => {
    if (!dataInvoice) return;

    setGeneratingPDF(true);
    try {
      // Siapkan data untuk dikirim ke API
      const pdfData = {
        type: 'invoice',
        data: {
          inquiryId: selectedInvoice.inquiryId,
          costingData: {
            // Data costing dari API response jika ada
            items: dataInvoice.additionalItems || [],
            packagePrice: dataInvoice.pricePerPax,
            participants: dataInvoice.estimatedParticipants,
          },
          summary: {
            grandTotal: totals.grandTotal,
            totalPaid: totals.totalPaid,
            outstanding: totals.outstanding,
            packageTotal: totals.packageTotal,
            additionalItemsTotal: totals.additionalItemsTotal,
          },
          invoiceInfo: {
            invoiceNo: dataInvoice.invoiceNo,
            invoiceDate: dataInvoice.invoiceDate,
            dueDate: dataInvoice.dueDate,
            paymentStatus: dataInvoice.paymentStatus,
            clientCompany: dataInvoice.clientCompany,
            clientPIC: dataInvoice.clientPIC,
            packageName: dataInvoice.packageName,
            destination: dataInvoice.destination,
            departureDate: dataInvoice.departureDate,
            estimatedParticipants: dataInvoice.estimatedParticipants,
          },
          payments: dataInvoice.payments.map((payment) => ({
            ...payment,
            paymentType: getPaymentTypeFromDesc(payment.desc),
            title: payment.desc,
            bankName: 'Bank Mandiri', // Default atau ambil dari payment.method
          })),
        },
      };

      // Kirim request ke API
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pdfData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate PDF');
      }

      // Download PDF
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${dataInvoice.invoiceNo}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error(`Gagal membuat PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setGeneratingPDF(false);
    }
  };

  // Helper function untuk menentukan payment type dari deskripsi
  const getPaymentTypeFromDesc = (desc: string): string => {
    if (desc.includes('DP')) return 'DP';
    if (desc.includes('Pelunasan')) return 'PELUNASAN';
    if (desc.includes('Termin')) return 'TERMIN';
    return 'OTHER';
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-center">Memuat data invoice...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md">
          <h3 className="text-xl font-bold text-red-600 mb-4">Error</h3>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={onClose}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  if (!dataInvoice) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b bg-gradient-to-r from-blue-900 to-blue-700 text-white">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6" />
            <h2 className="text-xl font-bold">Invoice — {dataInvoice.clientCompany}</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleGeneratePDF}
              disabled={generatingPDF}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/30 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generatingPDF ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  Membuat PDF...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Download PDF
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Tutup modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content - Sama persis dengan HTML di atas */}
        <div className="max-h-[80vh] overflow-y-auto">
          {/* Company Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 border-b">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-blue-900 mb-2">
                    {dataInvoice.companyName}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{dataInvoice.companyAddress}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{dataInvoice.companyPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{dataInvoice.companyEmail}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      <span>{dataInvoice.companyWebsite}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-5xl font-black text-blue-900 tracking-tight">INVOICE</div>
                  <div className="mt-2 text-lg font-semibold text-gray-700">
                    {dataInvoice.invoiceNo}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="max-w-6xl mx-auto">
              {/* Invoice & Client Info */}
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-800">Detail Invoice</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">No. Invoice</span>
                      <span className="font-semibold">{dataInvoice.invoiceNo}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Tanggal Invoice</span>
                      <span className="font-semibold">{dataInvoice.invoiceDate}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Jatuh Tempo</span>
                      <span className="font-semibold">{dataInvoice.dueDate}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Status Pembayaran</span>
                      <span
                        className={`px-3 py-1.5 rounded-full text-sm font-semibold ${getPaymentStatusColor(dataInvoice.paymentStatus)}`}
                      >
                        {getPaymentStatusText(dataInvoice.paymentStatus)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b">
                    <Building className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-800">Penerima Invoice</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Perusahaan</span>
                      <span className="font-semibold text-right">{dataInvoice.clientCompany}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">PIC</span>
                      <span className="font-semibold">{dataInvoice.clientPIC}</span>
                    </div>
                    <div className="flex justify-between items-start">
                      <span className="text-gray-600">Alamat</span>
                      <span className="font-semibold text-right max-w-[200px]">
                        {dataInvoice.clientAddress}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Kontak</span>
                      <div className="text-right">
                        <div className="font-semibold">{dataInvoice.clientPhone}</div>
                        <div className="text-sm text-gray-500">{dataInvoice.clientEmail}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Package Details */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-8">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-800">Detail Paket Tour</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Nama Paket</div>
                    <div className="font-semibold">{dataInvoice.packageName}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Destinasi</div>
                    <div className="font-semibold">{dataInvoice.destination}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Tanggal Keberangkatan</div>
                    <div className="font-semibold">{formatDateFull(dataInvoice.departureDate)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Jumlah Peserta</div>
                    <div className="font-semibold flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {dataInvoice.estimatedParticipants} Pax
                    </div>
                  </div>
                </div>
              </div>

              {/* Cost Breakdown */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-8">
                <div className="flex items-center gap-2 mb-6 pb-4 border-b">
                  <Banknote className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-800">Rincian Biaya</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700 border-b">
                          #
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700 border-b">
                          Deskripsi Layanan
                        </th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-700 border-b">
                          Qty
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700 border-b">
                          Harga Satuan
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700 border-b">
                          Subtotal
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b hover:bg-gray-50">
                        <td className="py-4 px-4 text-center font-medium">1</td>
                        <td className="py-4 px-4">
                          <div className="font-semibold">Paket Tour (per Peserta)</div>
                          <div className="text-sm text-gray-500 mt-1">
                            Harga per orang untuk paket lengkap
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="inline-flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            {dataInvoice.estimatedParticipants} Pax
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right font-semibold">
                          {formatCurrency(dataInvoice.pricePerPax)}
                        </td>
                        <td className="py-4 px-4 text-right font-semibold">
                          {formatCurrency(totals.packageTotal)}
                        </td>
                      </tr>
                      {dataInvoice.additionalItems.map((item, index) => (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                          <td className="py-4 px-4 text-center font-medium">{index + 2}</td>
                          <td className="py-4 px-4">
                            <div className="font-semibold">{item.name}</div>
                            {item.description && (
                              <div className="text-sm text-gray-500 mt-1">{item.description}</div>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center">
                            <div className="font-medium">
                              {item.quantity} {item.unit}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-right font-semibold">
                            {formatCurrency(item.price)}
                          </td>
                          <td className="py-4 px-4 text-right font-semibold">
                            {formatCurrency(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-blue-50 font-bold">
                        <td colSpan={4} className="py-4 px-4 text-right text-blue-900">
                          TOTAL HARGA JUAL
                        </td>
                        <td className="py-4 px-4 text-right text-blue-900 text-lg">
                          {formatCurrency(totals.grandTotal)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment History */}
              {dataInvoice.payments.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-8">
                  <div className="flex items-center gap-2 mb-6 pb-4 border-b">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-800">Riwayat Pembayaran</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left py-3 px-4 font-semibold text-gray-700 border-b">
                            Tanggal
                          </th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700 border-b">
                            Deskripsi
                          </th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-700 border-b">
                            Metode
                          </th>
                          <th className="text-right py-3 px-4 font-semibold text-gray-700 border-b">
                            Jumlah
                          </th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-700 border-b">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dataInvoice.payments.map((payment) => (
                          <tr key={payment.id} className="border-b hover:bg-gray-50">
                            <td className="py-4 px-4">
                              <div className="font-medium">{formatDate(payment.date)}</div>
                              {payment.dueDate && (
                                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Jatuh tempo: {formatDate(payment.dueDate)}
                                </div>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <div className="font-medium">{payment.desc}</div>
                              {payment.reference && payment.reference !== '-' && (
                                <div className="text-xs text-gray-500 mt-1">
                                  Ref: {payment.reference}
                                </div>
                              )}
                            </td>
                            <td className="py-4 px-4 text-center">
                              <span className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                                {payment.method}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right font-semibold">
                              {formatCurrency(payment.amount)}
                            </td>
                            <td className="py-4 px-4 text-center">
                              <div className="flex flex-col items-center gap-1">
                                <span
                                  className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 ${getStatusColor(payment.paymentStatus)}`}
                                >
                                  {getStatusIcon(payment.paymentStatus)}
                                  {payment.paymentStatus}
                                </span>
                                <span className="text-xs text-gray-500">{payment.status}</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Payment Summary */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="text-gray-600 text-sm mb-2">Rincian Biaya</div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Paket Wisata:</span>
                        <span className="font-semibold">{formatCurrency(totals.packageTotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Item Tambahan:</span>
                        <span className="font-semibold">
                          {formatCurrency(totals.additionalItemsTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-gray-200">
                        <span className="font-bold text-gray-800">Total Harga Jual:</span>
                        <span className="font-bold text-blue-900 text-lg">
                          {formatCurrency(totals.grandTotal)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="text-gray-600 text-sm mb-2">Status Pembayaran</div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Total Telah Dibayar:</span>
                        <span className="font-bold text-emerald-700">
                          {formatCurrency(totals.totalPaid)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Sisa Pembayaran:</span>
                        <span
                          className={`font-bold ${totals.outstanding > 0 ? 'text-red-700' : 'text-emerald-700'}`}
                        >
                          {formatCurrency(totals.outstanding)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-gray-200">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold">Status:</span>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              totals.outstanding > 0
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            }`}
                          >
                            {totals.outstanding > 0 ? 'BELUM LUNAS' : 'LUNAS'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                {totals.grandTotal > 0 && (
                  <div className="mt-6">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progress Pembayaran</span>
                      <span>{Math.round((totals.totalPaid / totals.grandTotal) * 100)}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min((totals.totalPaid / totals.grandTotal) * 100, 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                )}

                {totals.outstanding > 0 && (
                  <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      <strong className="font-semibold">Perhatian:</strong> Masih terdapat sisa
                      pembayaran sebesar{' '}
                      <span className="font-bold">{formatCurrency(totals.outstanding)}</span>. Mohon
                      segera lakukan pelunasan sebelum tanggal jatuh tempo.
                    </div>
                  </div>
                )}
              </div>

              {/* Terms & Signature */}
              <div className="bg-white rounded-xl border border-gray-200 p-8">
                <div className="text-right">
                  <div className="mb-8">
                    <div className="text-gray-700 font-medium">
                      Jakarta, {dataInvoice.invoiceDate}
                    </div>
                    <div className="text-gray-600 text-sm">Tanggal pembuatan invoice</div>
                  </div>
                  <div className="border-t-2 border-gray-800 w-64 pt-4 ml-auto">
                    <div className="font-bold text-lg">[Nama Manager Finance]</div>
                    <div className="text-gray-600">Manager Finance & Operations</div>
                    <div className="text-gray-600 font-medium">{dataInvoice.companyName}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-900 text-white py-4 px-8">
          <div className="max-w-6xl mx-auto text-center text-sm text-gray-400">
            <p>Invoice Generator • PT Azra Wisata Indonesia • {new Date().getFullYear()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

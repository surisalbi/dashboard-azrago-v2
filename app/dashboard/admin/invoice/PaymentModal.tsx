'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  Upload,
  FileText,
  AlertCircle,
  RefreshCw,
  Printer,
  Download,
  Eye,
  Tag,
  Plus,
  Trash2,
  Edit,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

const PAYMENT_TYPES = [
  { value: 'DP', label: 'Down Payment (DP)', color: 'blue' },
  { value: 'TERMIN', label: 'Pembayaran Termin', color: 'purple' },
  { value: 'PELUNASAN', label: 'Pelunasan', color: 'green' },
];

const STATUS_CONFIG = {
  PENDING: { label: 'Menunggu', color: 'gray', icon: Clock },
  UPLOADED: { label: 'Bukti Dikirim', color: 'blue', icon: Upload },
  VERIFIED: { label: 'Terverifikasi', color: 'green', icon: CheckCircle },
  REJECTED: { label: 'Ditolak', color: 'red', icon: XCircle },
  CANCELLED: { label: 'Dibatalkan', color: 'gray', icon: XCircle },
};

type CostingItem = {
  id: string;
  costingId: string;
  itemType: string;
  vendorId: number | null;
  vendorType: string | null;
  additionalCostId: string | null;
  title: string;
  description: string | null;
  qty: number;
  price: number;
  unit: string;
  vendorName: string | null;
  vendorContact: string | null;
  createdAt: string;
  updatedAt: string;
};

type CostingData = {
  id: string;
  inquiryId: string;
  consultantId: number;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: CostingItem[];
};

type PaymentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  inquiryId: string;
  grandTotal: number;
  isAdmin?: boolean;
};

type PaymentForm = {
  amount: string;
  paymentType: string;
  paymentDate: string;
  dueDate: string;
  proofUrl: string;
  notes: string;
  bankName: string;
  title: string;
};

type UploadState = {
  isUploading: boolean;
  progress: number;
  error: string | null;
  file: File | null;
  previewUrl: string | null;
};

export default function PaymentModal({
  isOpen,
  onClose,
  inquiryId,
  grandTotal,
  isAdmin = false,
}: PaymentModalProps) {
  const [payments, setPayments] = useState<any[]>([]);
  const [costingData, setCostingData] = useState<CostingData | null>(null);
  const [summary, setSummary] = useState({
    grandTotal: grandTotal || 0,
    totalPaid: 0,
    outstanding: grandTotal || 0,
  });
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentForms, setPaymentForms] = useState<PaymentForm[]>([
    {
      title: 'Pembayaran Pertama',
      amount: '',
      paymentType: 'DP',
      paymentDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      proofUrl: '',
      notes: '',
      bankName: '',
    },
  ]);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: 0,
    error: null,
    file: null,
    previewUrl: null,
  });
  const [activeUploadIndex, setActiveUploadIndex] = useState<number | null>(null);

  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isOpen && inquiryId) {
      fetchPayments();
    }
  }, [isOpen, inquiryId]);

  const fetchCostingData = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching costing data for inquiry:', inquiryId);

      const res = await fetch(`/api/admin/invoice/costing/${inquiryId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });

      if (!res.ok) {
        if (res.status === 404) {
          console.log('⚠️ Costing data not found');
          setCostingData(null);
          return;
        }
        throw new Error(`Failed to fetch costing data (${res.status})`);
      }

      const data = await res.json();
      console.log('✅ Costing data received:', data);

      // Pastikan data valid
      if (data && data.items) {
        setCostingData(data);

        // Update summary dengan data yang benar dari costing
        setSummary((prev) => ({
          ...prev,
          grandTotal: data.total || data.grandTotal || grandTotal || 0,
        }));
      }
    } catch (error) {
      console.error('❌ Error fetching costing data:', error);
      setCostingData(null);
    } finally {
      setLoading(false);
    }
  };

  // Panggil di useEffect
  useEffect(() => {
    if (isOpen && inquiryId) {
      fetchPayments();
      fetchCostingData(); // Tambahkan ini
    }
  }, [isOpen, inquiryId]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/admin/invoice/payments/${inquiryId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });

      if (!res.ok) {
        if (res.status === 404) {
          setPayments([]);
          setSummary({
            grandTotal: grandTotal || 0,
            totalPaid: 0,
            outstanding: grandTotal || 0,
          });
          return;
        }
        throw new Error(`Failed to fetch payments (${res.status})`);
      }

      const data = await res.json();
      setPayments(data.payments || []);
      setSummary(
        data.summary || {
          grandTotal: grandTotal || 0,
          totalPaid: 0,
          outstanding: grandTotal || 0,
        }
      );
    } catch (error) {
      console.error('Error fetching payments:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch payments');
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File, formIndex: number, paymentId?: string) => {
    if (!file) {
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setUploadState({
        isUploading: false,
        progress: 0,
        error: 'File harus berupa JPG, PNG, atau PDF',
        file: null,
        previewUrl: null,
      });
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadState({
        isUploading: false,
        progress: 0,
        error: 'Ukuran file maksimal 5MB',
        file: null,
        previewUrl: null,
      });
      return;
    }

    setActiveUploadIndex(formIndex);

    let previewUrl = null;
    if (file.type.startsWith('image/')) {
      previewUrl = URL.createObjectURL(file);
    }

    setUploadState({
      isUploading: true,
      progress: 0,
      error: null,
      file,
      previewUrl,
    });

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('inquiryId', inquiryId);
      formData.append('paymentType', paymentForms[formIndex].paymentType);

      if (paymentId) {
        formData.append('paymentId', paymentId);
      }

      const progressInterval = setInterval(() => {
        setUploadState((prev) => ({
          ...prev,
          progress: Math.min(prev.progress + 10, 90),
        }));
      }, 200);

      const response = await fetch('/api/upload/payment-proof', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const data = await response.json();

      if (paymentId) {
        setPayments((prev) =>
          prev.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  proofUrl: data.url,
                  status: 'UPLOADED',
                  updatedAt: new Date().toISOString(),
                }
              : p
          )
        );
        toast.success('✅ Bukti pembayaran berhasil diupdate!');
      } else {
        const currentForms = [...paymentForms];
        currentForms[formIndex] = {
          ...currentForms[formIndex],
          proofUrl: data.url,
        };
        setPaymentForms(currentForms);
        toast.success('✅ File berhasil diupload!');
      }

      setUploadState({
        isUploading: false,
        progress: 100,
        error: null,
        file: null,
        previewUrl: null,
      });

      if (previewUrl) {
        setTimeout(() => URL.revokeObjectURL(previewUrl), 1000);
      }

      if (paymentId) {
        fetchPayments();
      }

      setTimeout(() => {
        setUploadState((prev) => ({ ...prev, progress: 0 }));
        setActiveUploadIndex(null);
      }, 1000);
    } catch (error) {
      console.error('Upload process failed:', error);

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      setUploadState({
        isUploading: false,
        progress: 0,
        error: 'Upload gagal. Coba lagi.',
        file: null,
        previewUrl: null,
      });

      setTimeout(() => {
        setActiveUploadIndex(null);
        toast.error('❌ Upload gagal. Coba lagi.');
      }, 100);
    }
  };



  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, formIndex: number) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file, formIndex);
    }
  };

  const triggerFileInput = (index: number) => {
    fileInputRefs.current[index]?.click();
  };

  const removeUploadedFile = (formIndex: number) => {
    handleUpdatePaymentForm(formIndex, 'proofUrl', '');
    if (uploadState.previewUrl) {
      URL.revokeObjectURL(uploadState.previewUrl);
    }
    setUploadState({
      isUploading: false,
      progress: 0,
      error: null,
      file: null,
      previewUrl: null,
    });
    setActiveUploadIndex(null);
  };

  const handleGeneratePDF = async (type: 'payments' | 'invoice') => {
    try {
      setGeneratingPDF(true);

      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          data: {
            inquiryId,
            payments,
            summary,
            timestamp: new Date().toISOString(),
          },
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!contentType.includes('application/json')) {
        if (response.ok && contentType.includes('application/pdf')) {
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);

          const link = document.createElement('a');
          link.href = url;
          link.download = `${type === 'payments' ? 'payment-history' : 'invoice-details'}_${inquiryId.slice(0, 8)}_${new Date().toISOString().split('T')[0]}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          setTimeout(() => URL.revokeObjectURL(url), 100);
        } else {
          throw new Error(`Unexpected response type: ${contentType}`);
        }
      } else {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Failed to generate PDF');
        }

        toast.loading('⚠️ PDF generation is in development.');
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Gagal menghasilkan PDF. Silakan coba lagi.');
    } finally {
      setGeneratingPDF(false);
    }
  };

  const handlePrint = () => {
    handleGeneratePDF('payments');
  };

  const handleDownload = () => {
    handleGeneratePDF('invoice');
  };

  const handleAddPaymentForm = () => {
    setPaymentForms([
      ...paymentForms,
      {
        title: `Pembayaran ${paymentForms.length + 1}`,
        amount: '',
        paymentType: 'TERMIN',
        paymentDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        proofUrl: '',
        notes: '',
        bankName: '',
      },
    ]);
    fileInputRefs.current.push(null);
  };

  const handleRemovePaymentForm = (index: number) => {
    if (paymentForms.length > 1) {
      const newForms = [...paymentForms];
      newForms.splice(index, 1);
      setPaymentForms(newForms);
      fileInputRefs.current.splice(index, 1);
    }
  };

  const handleUpdatePaymentForm = (index: number, field: keyof PaymentForm, value: string) => {
    const newForms = [...paymentForms];
    newForms[index] = {
      ...newForms[index],
      [field]: value,
    };
    setPaymentForms(newForms);
  };



  const handleSubmitAllPayments = async () => {
    try {
      const validForms = paymentForms.filter((form) => {
        if (!form.amount || parseFloat(form.amount) <= 0) {
          return false;
        }
        if (!form.paymentType) {
          return false;
        }
        if (!form.paymentDate) {
          return false;
        }
        return true;
      });

      if (validForms.length === 0) {
        toast.error('Mohon isi minimal satu pembayaran dengan jumlah yang valid');
        return;
      }

      const totalAmount = validForms.reduce((sum, form) => sum + parseFloat(form.amount), 0);

      if (totalAmount > summary.outstanding) {
        toast.error(
          `Total pembayaran (${formatCurrency(totalAmount)}) melebihi sisa pembayaran (${formatCurrency(summary.outstanding)})`
        );
        return;
      }

      const res = await fetch(`/api/admin/invoice/payments/${inquiryId}/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payments: validForms.map((form) => ({
            ...form,
            amount: parseFloat(form.amount),
            paymentDate: new Date(form.paymentDate).toISOString(),
            dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
            status: form.proofUrl ? 'UPLOADED' : 'PENDING',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          })),
        }),
      });

      if (!res.ok) {
        throw new Error('Gagal menambah pembayaran');
      }

      setPaymentForms([
        {
          title: 'Pembayaran Pertama',
          amount: '',
          paymentType: 'DP',
          paymentDate: new Date().toISOString().split('T')[0],
          dueDate: '',
          proofUrl: '',
          notes: '',
          bankName: '',
        },
      ]);
      setShowAddForm(false);

      toast.success(`Berhasil menambahkan ${validForms.length} pembayaran!`);
      fetchPayments();
    } catch (error) {
      console.error('Error creating payments:', error);
      toast.error('Terjadi kesalahan saat menyimpan pembayaran');
    }
  };

  const handleUpdatePayment = async (paymentId: string) => {
    try {
      const formIndex = paymentForms.findIndex((_, i) => i === 0);
      const form = paymentForms[formIndex];

      if (!form.amount || parseFloat(form.amount) <= 0) {
        toast.error('Mohon masukkan jumlah pembayaran yang valid');
        return;
      }

      const res = await fetch(`/api/admin/invoice/payments/${inquiryId}/${paymentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amount: parseFloat(form.amount),
          paymentDate: new Date(form.paymentDate).toISOString(),
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
          status: form.proofUrl ? 'UPLOADED' : 'PENDING',
        }),
      });

      if (!res.ok) throw new Error('Gagal memperbarui pembayaran');

      toast.success('Pembayaran berhasil diperbarui!');
      setEditingPaymentId(null);
      setPaymentForms([
        {
          title: 'Pembayaran Pertama',
          amount: '',
          paymentType: 'DP',
          paymentDate: new Date().toISOString().split('T')[0],
          dueDate: '',
          proofUrl: '',
          notes: '',
          bankName: '',
        },
      ]);
      fetchPayments();
    } catch (error) {
      toast.error('Terjadi kesalahan saat memperbarui pembayaran');
    }
  };

  const handleVerify = async (paymentId: string) => {
    if (!confirm('Verifikasi pembayaran ini?')) return;

    try {
      const res = await fetch(`/api/admin/invoice/payments/${inquiryId}/${paymentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'VERIFIED',
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to verify payment');
      }

      toast.success('✅ Pembayaran berhasil diverifikasi!');
      fetchPayments();
    } catch (error) {
      console.error('Verify error:', error);
      toast.error('Gagal memverifikasi pembayaran');
    }
  };

  const handleReject = async (paymentId: string) => {
    const reason = prompt('Alasan penolakan:');
    if (!reason) return;

    try {
      const res = await fetch(`/api/admin/invoice/payments/${inquiryId}/${paymentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'REJECTED',
          notes: reason,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to reject payment');
      }

      toast.success('✅ Pembayaran ditolak!');
      fetchPayments();
    } catch (error) {
      console.error('Reject error:', error);
      toast.error('Gagal menolak pembayaran');
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm('Hapus pembayaran ini?')) return;

    try {
      const res = await fetch(`/api/admin/invoice/payments/${inquiryId}/${paymentId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete payment');
      }

      toast.success('✅ Pembayaran berhasil dihapus!');
      fetchPayments();
    } catch (error) {
      console.error('Delete error:', error);
      ('Gagal menghapus pembayaran');
    }
  };

  const startEditPayment = (payment: any) => {
    setEditingPaymentId(payment.id);
    setPaymentForms([
      {
        title: payment.title || `Pembayaran ${payment.paymentType}`,
        amount: payment.amount.toString(),
        paymentType: payment.paymentType,
        paymentDate: new Date(payment.paymentDate).toISOString().split('T')[0],
        dueDate: payment.dueDate ? new Date(payment.dueDate).toISOString().split('T')[0] : '',
        proofUrl: payment.proofUrl || '',
        notes: payment.notes || '',
        bankName: payment.bankName || '',
      },
    ]);
  };

  const cancelEdit = () => {
    setEditingPaymentId(null);
    setPaymentForms([
      {
        title: 'Pembayaran Pertama',
        amount: '',
        paymentType: 'DP',
        paymentDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        proofUrl: '',
        notes: '',
        bankName: '',
      },
    ]);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getProgressPercentage = () => {
    return summary.grandTotal > 0 ? (summary.totalPaid / summary.grandTotal) * 100 : 0;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-6xl rounded-none sm:rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <div className="mb-2 sm:mb-0">
            <h2 className="text-lg sm:text-xl font-bold">Manajemen Pembayaran</h2>
            <p className="text-xs sm:text-sm text-blue-100 truncate">
              ID: {inquiryId.slice(0, 12)}...
            </p>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 self-end sm:self-auto">
            <button
              onClick={handlePrint}
              disabled={generatingPDF}
              className="p-1.5 sm:p-2 hover:bg-blue-700 rounded-lg transition disabled:opacity-50"
              title={generatingPDF ? 'Membuat PDF...' : 'Print'}
            >
              {generatingPDF ? (
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
              ) : (
                <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
            <button
              onClick={handleDownload}
              disabled={generatingPDF}
              className="p-1.5 sm:p-2 hover:bg-blue-700 rounded-lg transition disabled:opacity-50"
              title={generatingPDF ? 'Membuat PDF...' : 'Download'}
            >
              {generatingPDF ? (
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
              ) : (
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 hover:bg-blue-700 rounded-lg transition"
              title="Tutup"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="p-3 sm:p-6 bg-gray-50 border-b">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Total Invoice</p>
              <p className="text-lg sm:text-2xl font-bold text-blue-700 truncate">
                {formatCurrency(summary.grandTotal)}
              </p>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Terbayar</p>
              <p className="text-lg sm:text-2xl font-bold text-green-700 truncate">
                {formatCurrency(summary.totalPaid)}
              </p>
              <div className="mt-1 sm:mt-2 text-xs text-green-600 font-medium">
                {getProgressPercentage().toFixed(1)}% terbayar
              </div>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Sisa Pembayaran</p>
              <p className="text-lg sm:text-2xl font-bold text-orange-700 truncate">
                {formatCurrency(summary.outstanding)}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 sm:mt-6">
            <div className="flex justify-between text-xs sm:text-sm text-gray-600 mb-2">
              <span>Progress Pembayaran</span>
              <span className="font-bold">{getProgressPercentage().toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3">
              <div
                className="bg-gradient-to-r from-green-400 to-green-600 h-2 sm:h-3 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(getProgressPercentage(), 100)}%` }}
              />
            </div>
          </div>
        </div>



        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          <div className="space-y-4 sm:space-y-6">
              {/* Header dengan Add Button */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                  Riwayat Pembayaran
                </h3>
                {!showAddForm && !editingPaymentId && (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2 text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Pembayaran
                  </button>
                )}
              </div>

              {/* Add/Edit Payment Form */}
              {(showAddForm || editingPaymentId) && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-blue-900 text-sm sm:text-base">
                      {editingPaymentId ? 'Edit Pembayaran' : 'Tambah Pembayaran Baru'}
                    </h4>
                    <button
                      onClick={() => {
                        if (editingPaymentId) cancelEdit();
                        else setShowAddForm(false);
                      }}
                      className="p-1 hover:bg-blue-100 rounded"
                    >
                      <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    </button>
                  </div>

                  {/* Multiple Payment Forms */}
                  <div className="space-y-4">
                    {paymentForms.map((form, index) => (
                      <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-blue-600" />
                            <h5 className="font-medium text-gray-800">{form.title}</h5>
                          </div>
                          {paymentForms.length > 1 && (
                            <button
                              onClick={() => handleRemovePaymentForm(index)}
                              className="p-1 hover:bg-red-50 rounded text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Judul Pembayaran */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                              Judul Pembayaran
                            </label>
                            <input
                              type="text"
                              value={form.title}
                              onChange={(e) =>
                                handleUpdatePaymentForm(index, 'title', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                              placeholder="Contoh: DP 50%, Pembayaran Termin 1, dll"
                            />
                          </div>

                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                              Jenis Pembayaran
                            </label>
                            <select
                              value={form.paymentType}
                              onChange={(e) =>
                                handleUpdatePaymentForm(index, 'paymentType', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                            >
                              {PAYMENT_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {type.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                              Jumlah (Rp)
                            </label>
                            <input
                              type="number"
                              value={form.amount}
                              onChange={(e) =>
                                handleUpdatePaymentForm(index, 'amount', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                              placeholder="0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                              Tanggal Pembayaran
                            </label>
                            <input
                              type="date"
                              value={form.paymentDate}
                              onChange={(e) =>
                                handleUpdatePaymentForm(index, 'paymentDate', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                              Bank
                            </label>
                            <input
                              type="text"
                              value={form.bankName}
                              onChange={(e) =>
                                handleUpdatePaymentForm(index, 'bankName', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                              placeholder="Nama Bank"
                            />
                          </div>

                          {/* File Upload Section */}
                          <div className="sm:col-span-2">
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                              Upload Bukti Pembayaran/Invoice
                            </label>

                            {/* Hidden file input */}
                            <input
                              type="file"
                              ref={(el) => {
                                fileInputRefs.current[index] = el;
                              }}
                              onChange={(e) => handleFileChange(e, index)}
                              accept=".jpg,.jpeg,.png,.pdf"
                              className="hidden"
                              disabled={uploadState.isUploading && activeUploadIndex === index}
                            />

                            {/* Upload Area */}
                            {!form.proofUrl ? (
                              <div className="space-y-3">
                                <div
                                  onClick={() =>
                                    !uploadState.isUploading && triggerFileInput(index)
                                  }
                                  className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all ${
                                    uploadState.isUploading && activeUploadIndex === index
                                      ? 'border-blue-500 bg-blue-50'
                                      : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
                                  }`}
                                >
                                  {uploadState.isUploading && activeUploadIndex === index ? (
                                    <div className="space-y-3">
                                      <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
                                      <div className="text-sm text-blue-700 font-medium">
                                        Mengupload... {uploadState.progress}%
                                      </div>
                                      <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                          style={{ width: `${uploadState.progress}%` }}
                                        />
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                      <p className="text-sm text-gray-600 font-medium">
                                        Klik untuk upload bukti pembayaran
                                      </p>
                                      <p className="text-xs text-gray-500 mt-1">
                                        Format: JPG, PNG, PDF (Max. 5MB)
                                      </p>
                                    </>
                                  )}
                                </div>

                                {uploadState.error && activeUploadIndex === index && (
                                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-sm text-red-600 flex items-center gap-2">
                                      <AlertCircle className="w-4 h-4" />
                                      {uploadState.error}
                                    </p>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div className="border border-gray-200 rounded-lg p-4 bg-green-50">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <div className="p-2 bg-green-100 rounded-lg">
                                        {form.proofUrl.toLowerCase().endsWith('.pdf') ? (
                                          <FileText className="w-6 h-6 text-green-600" />
                                        ) : (
                                          <ImageIcon className="w-6 h-6 text-green-600" />
                                        )}
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-gray-800">
                                          {form.proofUrl.split('/').pop()}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          Bukti pembayaran terupload
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <a
                                        href={form.proofUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                        title="Lihat file"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </a>
                                      <button
                                        onClick={() => removeUploadedFile(index)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                        title="Hapus file"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => triggerFileInput(index)}
                                  className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2"
                                >
                                  <RefreshCw className="w-4 h-4" />
                                  Upload file berbeda
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                              Catatan
                            </label>
                            <textarea
                              value={form.notes}
                              onChange={(e) =>
                                handleUpdatePaymentForm(index, 'notes', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                              rows={2}
                              placeholder="Catatan tambahan..."
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Add Another Payment Button */}
                    <button
                      onClick={handleAddPaymentForm}
                      className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Pembayaran Lainnya
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end gap-3 mt-4">
                    <button
                      onClick={() => {
                        if (editingPaymentId) cancelEdit();
                        else setShowAddForm(false);
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => {
                        if (editingPaymentId) {
                          handleUpdatePayment(editingPaymentId);
                        } else {
                          handleSubmitAllPayments();
                        }
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      {editingPaymentId ? 'Update Pembayaran' : 'Simpan Semua Pembayaran'}
                    </button>
                  </div>
                </div>
              )}

              {/* Payments List */}
              {payments.length === 0 ? (
                <div className="text-center py-8 sm:py-12 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <DollarSign className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">Belum ada pembayaran</p>
                  <p className="text-xs sm:text-sm text-gray-400 mt-1">
                    Mulai dengan menambahkan pembayaran pertama
                  </p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  {payments.map((payment) => {
                    const statusKey =
                      payment.status in STATUS_CONFIG
                        ? (payment.status as keyof typeof STATUS_CONFIG)
                        : 'PENDING';
                    const statusConfig = STATUS_CONFIG[statusKey];
                    const StatusIcon = statusConfig.icon;
                    const typeConfig = PAYMENT_TYPES.find((t) => t.value === payment.paymentType);

                    return (
                      <div
                        key={payment.id}
                        className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-gray-50 border-b">
                          <div className="flex flex-wrap items-center gap-2 mb-2 sm:mb-0">
                            {payment.title && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                                {payment.title}
                              </span>
                            )}
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-bold ${
                                typeConfig?.color === 'blue'
                                  ? 'bg-blue-100 text-blue-700'
                                  : typeConfig?.color === 'purple'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-green-100 text-green-700'
                              }`}
                            >
                              {typeConfig?.label}
                            </span>
                            <span
                              className={`flex items-center gap-1 text-xs sm:text-sm font-medium ${
                                statusKey === 'VERIFIED'
                                  ? 'text-green-700'
                                  : statusKey === 'UPLOADED'
                                    ? 'text-blue-700'
                                    : statusKey === 'REJECTED'
                                      ? 'text-red-700'
                                      : 'text-gray-700'
                              }`}
                            >
                              <StatusIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                              {statusConfig.label} {/* Perubahan di sini */}
                            </span>
                          </div>
                          <div className="text-lg sm:text-xl font-bold text-gray-900">
                            {formatCurrency(payment.amount)}
                          </div>
                        </div>
                        <div className="p-3 sm:p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3">
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Tanggal Pembayaran</p>
                              <p className="font-medium text-sm sm:text-base">
                                {formatDate(payment.paymentDate)}
                              </p>
                            </div>
                            {payment.bankName && (
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Bank</p>
                                <p className="font-medium text-sm sm:text-base">
                                  {payment.bankName}
                                </p>
                              </div>
                            )}
                          </div>
                          {payment.notes && (
                            <div className="mb-3">
                              <p className="text-xs text-gray-500 mb-1">Catatan</p>
                              <p className="text-xs sm:text-sm text-gray-700 bg-gray-50 p-2 rounded">
                                {payment.notes}
                              </p>
                            </div>
                          )}
                          {payment.proofUrl && (
                            <div className="mb-3">
                              <p className="text-xs text-gray-500 mb-1">Bukti Pembayaran</p>
                              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                <div className="flex-shrink-0">
                                  {payment.proofUrl.toLowerCase().endsWith('.pdf') ? (
                                    <div className="p-3 bg-white rounded-lg border">
                                      <FileText className="w-8 h-8 text-red-500" />
                                    </div>
                                  ) : (
                                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border">
                                      <img
                                        src={payment.proofUrl}
                                        alt="Bukti pembayaran"
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                                        style={{ cursor: 'zoom-in' }}
                                      />
                                    </div>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between mb-2">
                                    <div>
                                      <p className="text-sm font-medium text-gray-800">
                                        {payment.title || 'Bukti Pembayaran'}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {payment.proofUrl.split('/').pop()}
                                      </p>
                                    </div>

                                    {isAdmin && payment.status === 'UPLOADED' && (
                                      <div className="flex gap-1">
                                        <button
                                          onClick={() => handleVerify(payment.id)}
                                          className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs flex items-center gap-1"
                                          title="Verifikasi"
                                        >
                                          <CheckCircle className="w-3 h-3" />
                                          Verifikasi
                                        </button>
                                        <button
                                          onClick={() => handleReject(payment.id)}
                                          className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-xs flex items-center gap-1"
                                          title="Tolak"
                                        >
                                          <XCircle className="w-3 h-3" />
                                          Tolak
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  <div className="text-xs text-gray-600 space-y-1">
                                    <div className="flex items-center gap-2">
                                      <Clock className="w-3 h-3" />
                                      <span>
                                        Diupload:{' '}
                                        {formatDate(payment.updatedAt || payment.createdAt)}
                                      </span>
                                    </div>

                                    {payment.verifiedAt && (
                                      <div className="flex items-center gap-2 text-green-600">
                                        <CheckCircle className="w-3 h-3" />
                                        <span>Diverifikasi: {formatDate(payment.verifiedAt)}</span>
                                      </div>
                                    )}
                                  </div>

                                  {/* Action buttons */}
                                  <div className="flex flex-wrap gap-2 mt-3">
                                    <a
                                      href={payment.proofUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-1"
                                      title="Buka di tab baru"
                                    >
                                      <Eye className="w-3 h-3" />
                                      Lihat File
                                    </a>

                                    <a
                                      href={payment.proofUrl}
                                      download
                                      className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium flex items-center gap-1"
                                      title="Download file"
                                    >
                                      <Download className="w-3 h-3" />
                                      Download
                                    </a>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2 justify-between items-center pt-3 border-t">
                            <div className="flex gap-2">
                              {!editingPaymentId && isAdmin && (
                                <button
                                  onClick={() => startEditPayment(payment)}
                                  className="px-2 py-1 sm:px-3 sm:py-1.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-xs sm:text-sm font-medium flex items-center gap-1"
                                >
                                  <Edit className="w-3 h-3" />
                                  Edit
                                </button>
                              )}
                              
                            </div>
                            <button
                              onClick={() => handleDeletePayment(payment.id)}
                              className="px-2 py-1 sm:px-3 sm:py-1.5 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-xs sm:text-sm font-medium flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-3 sm:px-6 py-3 bg-gray-50 border-t flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="text-xs sm:text-sm text-gray-600">
            Terakhir diperbarui: {new Date().toLocaleDateString('id-ID')}
          </div>
          <div className="flex gap-2 w-full sm:w-auto">

            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 sm:px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-xs sm:text-sm"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// components/charts/owner/ApprovalPaymentModal.tsx

'use client';

import { useState } from 'react';
import {
  X,
  Eye,
  Download,
  CheckCircle,
  XCircle,
  Calendar,
  User,
  Building,
  DollarSign,
  CreditCard,
  FileText,
  AlertCircle,
  Clock,
  Shield,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

interface Payment {
  id: string;
  inquiryId: string;
  amount: number;
  paymentType: 'DP' | 'PELUNASAN' | 'TERMIN';
  paymentDate: string;
  dueDate: string | null;
  overdueDays: number | null;
  status: string;
  statusBadge: string;
  priority: 'high' | 'medium' | 'low';
  proofUrl: string;
  receiptUrl: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  method: string;
  title: string;
  notes: string;
  verifiedBy: number | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  inquiry: {
    id: string;
    companyName: string;
    picName: string;
    contact: string;
    sales: {
      id: number;
      fullname: string;
      username: string;
    };
    costing: {
      id: string;
      total: number;
      subtotal: number;
      tax: number;
    } | null;
    paymentStatus: any;
    totalInquiryAmount: number;
  };
  verifier: {
    id: number;
    fullname: string;
  } | null;
  invoiceUrl: string;
  canApprove: boolean;
  canReject: boolean;
  daysAgo: number;
}

interface ApprovalPaymentModalProps {
  payment: Payment;
  onClose: () => void;
  onApprove: (paymentId: string) => Promise<void>;
  onReject: (paymentId: string, reason: string) => Promise<void>;
  formatCurrency: (amount: number) => string;
}

export default function ApprovalPaymentModal({
  payment,
  onClose,
  onApprove,
  onReject,
  formatCurrency,
}: ApprovalPaymentModalProps) {
  const [loading, setLoading] = useState(false);
  const [showRejectReason, setShowRejectReason] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const handleApprove = async () => {
    setLoading(true);
    try {
      await onApprove(payment.id);
      onClose();
    } catch (error) {
      console.error('Error approving payment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      alert('Mohon berikan alasan penolakan');
      return;
    }

    setLoading(true);
    try {
      await onReject(payment.id, rejectReason);
      onClose();
    } catch (error) {
      console.error('Error rejecting payment:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UPLOADED':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'VERIFIED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'REJECTED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Detail Pembayaran</h2>
              <p className="text-sm text-gray-600">Verifikasi dan persetujuan pembayaran</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="p-6 space-y-6">
            {/* Payment Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Payment Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Payment Header */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border ${getStatusColor(payment.status)}`}
                        >
                          {payment.statusBadge}
                        </span>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border ${getPriorityColor(payment.priority)}`}
                        >
                          {payment.priority === 'high'
                            ? '🔴 HIGH PRIORITY'
                            : payment.priority === 'medium'
                              ? '🟡 MEDIUM PRIORITY'
                              : '🔵 LOW PRIORITY'}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">{payment.title}</h3>
                      <p className="text-gray-600 mt-1">ID: {payment.id}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-gray-900">
                        {formatCurrency(payment.amount)}
                      </p>
                      <p className="text-sm text-gray-600">
                        dari {formatCurrency(payment.inquiry.totalInquiryAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">Tipe:</span>
                        <span className="font-medium text-gray-900">{payment.paymentType}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">Tanggal:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(payment.paymentDate).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">Jatuh Tempo:</span>
                        <span
                          className={`font-medium ${payment.overdueDays ? 'text-red-600' : 'text-gray-900'}`}
                        >
                          {payment.dueDate
                            ? new Date(payment.dueDate).toLocaleDateString('id-ID')
                            : 'N/A'}
                          {payment.overdueDays && ` (Terlambat ${payment.overdueDays} hari)`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">Mata Uang:</span>
                        <span className="font-medium text-gray-900">{payment.currency}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Company Details */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Building className="w-5 h-5 text-indigo-600" />
                    Detail Perusahaan
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Nama Perusahaan</p>
                      <p className="font-medium text-gray-900">{payment.inquiry.companyName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">PIC</p>
                      <p className="font-medium text-gray-900">{payment.inquiry.picName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Kontak</p>
                      <p className="font-medium text-gray-900">{payment.inquiry.contact}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Sales</p>
                      <p className="font-medium text-gray-900">{payment.inquiry.sales.fullname}</p>
                    </div>
                  </div>
                </div>

                {/* Payment Information */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-green-600" />
                    Informasi Pembayaran
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Bank</p>
                      <p className="font-medium text-gray-900">{payment.bankName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Nama Rekening</p>
                      <p className="font-medium text-gray-900">{payment.accountName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Nomor Rekening</p>
                      <p className="font-medium text-gray-900">{payment.accountNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Metode</p>
                      <p className="font-medium text-gray-900">{payment.method}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Actions & Attachments */}
              <div className="space-y-6">
                {/* Action Buttons */}
                {payment.canApprove && (
                  <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl border-2 border-green-200 p-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Persetujuan
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Verifikasi bukti pembayaran sebelum menyetujui
                    </p>

                    {!showRejectReason ? (
                      <div className="space-y-3">
                        <button
                          onClick={handleApprove}
                          disabled={loading}
                          className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {loading ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Memproses...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-5 h-5" />
                              <span>Setujui Pembayaran</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => setShowRejectReason(true)}
                          className="w-full px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                        >
                          <XCircle className="w-5 h-5" />
                          <span>Tolak Pembayaran</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Alasan Penolakan
                          </label>
                          <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            rows={3}
                            placeholder="Berikan alasan penolakan pembayaran..."
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={handleReject}
                            disabled={loading || !rejectReason.trim()}
                            className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 font-semibold transition-all disabled:opacity-50"
                          >
                            {loading ? 'Memproses...' : 'Konfirmasi Penolakan'}
                          </button>
                          <button
                            onClick={() => {
                              setShowRejectReason(false);
                              setRejectReason('');
                            }}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-all"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Attachments */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    Lampiran
                  </h4>
                  <div className="space-y-3">
                    {payment.proofUrl && (
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-900">
                            Bukti Pembayaran
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={payment.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-blue-600 hover:text-blue-700"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          <a
                            href={payment.proofUrl}
                            download
                            className="p-1 text-green-600 hover:text-green-700"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    )}

                    {payment.receiptUrl && (
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium text-gray-900">Kwitansi</span>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={payment.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-blue-600 hover:text-blue-700"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          <a
                            href={payment.receiptUrl}
                            download
                            className="p-1 text-green-600 hover:text-green-700"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    )}

                    {payment.invoiceUrl && (
                      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-medium text-gray-900">Invoice</span>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={payment.invoiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-blue-600 hover:text-blue-700"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          <a
                            href={payment.invoiceUrl}
                            download
                            className="p-1 text-green-600 hover:text-green-700"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    )}

                    {!payment.proofUrl && !payment.receiptUrl && !payment.invoiceUrl && (
                      <p className="text-sm text-gray-500 text-center py-4">
                        Tidak ada lampiran tersedia
                      </p>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {payment.notes && (
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-orange-600" />
                      Catatan
                    </h4>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{payment.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

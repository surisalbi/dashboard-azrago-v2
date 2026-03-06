// components/owner/approval-invoice/InvoiceDetailModal.tsx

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
  Receipt,
  TrendingUp,
  TrendingDown,
  Send,
  Printer,
  Mail,
  Calculator,
  Users,
} from 'lucide-react';

interface Invoice {
  id: string;
  inquiryId: string;
  consultantId: number;
  salesId: number;
  adminId: number;
  status:
    | 'SENT'
    | 'WAITING_OWNER_APPROVAL'
    | 'APPROVED_BY_OWNER'
    | 'ONPROGRESS'
    | 'DONE'
    | 'CANCELLED';
  notes: string | null;
  assignedAt: string;
  updatedAt: string;
  isComplete: boolean;
  calculatedGrandTotal: number | null;
  calculatedPricePerPax: number | null;
  admin: {
    id: number;
    fullname: string;
    username: string;
  };
  consultant: {
    id: number;
    fullname: string;
    username: string;
  };
  inquiry: {
    id: string;
    companyName: string | null;
    picName: string;
    contact: string;
    email: string | null;
    pax: number | null;
    statusInquiry: string | null;
    lead: {
      companyName: string | null;
      picName: string;
      contact: string;
    } | null;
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
      items: Array<{
        id: string;
        itemType: string;
        title: string;
        description: string | null;
        qty: number;
        price: number;
        unit: string | null;
      }>;
    } | null;
    paymentStatus: {
      dpPaid: boolean;
      fullyPaid: boolean;
      invoiceRequest: boolean;
      invoiceUrl: string | null;
    } | null;
    financeReport: {
      id: string;
      dpInvoiceUrl: string | null;
      finalInvoiceUrl: string | null;
    } | null;
  };
  sales: {
    id: number;
    fullname: string;
    username: string;
  };
  priority: 'high' | 'medium' | 'low';
  daysAgo: number;
  statusBadge: string;
  canApprove: boolean;
  canReject: boolean;
  canReview: boolean;
  totalAmount: number;
}

interface InvoiceDetailModalProps {
  invoice: Invoice;
  onClose: () => void;
  onApprove: (invoiceId: string) => Promise<void>;
  onReject: (invoiceId: string, reason: string) => Promise<void>;
  onSendForReview: (invoiceId: string) => Promise<void>;
  formatCurrency: (amount: number | null) => string;
}

export default function InvoiceDetailModal({
  invoice,
  onClose,
  onApprove,
  onReject,
  onSendForReview,
  formatCurrency,
}: InvoiceDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [showRejectReason, setShowRejectReason] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'items' | 'timeline'>('overview');

  const handleApprove = async () => {
    setLoading(true);
    try {
      await onApprove(invoice.id);
      onClose();
    } catch (error) {
      console.error('Error approving invoice:', error);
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
      await onReject(invoice.id, rejectReason);
      onClose();
    } catch (error) {
      console.error('Error rejecting invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendForReview = async () => {
    setLoading(true);
    try {
      await onSendForReview(invoice.id);
      onClose();
    } catch (error) {
      console.error('Error sending for review:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SENT':
      case 'WAITING_OWNER_APPROVAL':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'APPROVED_BY_OWNER':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'ONPROGRESS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'DONE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'SENT':
        return 'Menunggu Review';
      case 'WAITING_OWNER_APPROVAL':
        return 'Persetujuan Owner';
      case 'APPROVED_BY_OWNER':
        return 'Disetujui Owner';
      case 'ONPROGRESS':
        return 'Dalam Proses';
      case 'DONE':
        return 'Selesai';
      case 'CANCELLED':
        return 'Dibatalkan';
      default:
        return status;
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
              <Receipt className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Detail Invoice</h2>
              <p className="text-sm text-gray-600">Verifikasi dan persetujuan invoice</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="p-6 space-y-6">
            {/* Invoice Header */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 p-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border ${getStatusColor(invoice.status)}`}
                    >
                      {getStatusText(invoice.status)}
                    </span>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border ${getPriorityColor(invoice.priority)}`}
                    >
                      {invoice.priority === 'high'
                        ? '🔴 HIGH PRIORITY'
                        : invoice.priority === 'medium'
                          ? '🟡 MEDIUM PRIORITY'
                          : '🔵 LOW PRIORITY'}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    Invoice #{invoice.id.slice(-8)}
                  </h3>
                  <p className="text-gray-600 mt-1">Inquiry ID: {invoice.inquiryId}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-gray-900">
                    {formatCurrency(Number(invoice.calculatedGrandTotal) || invoice.totalAmount)}
                  </p>
                  {invoice.calculatedPricePerPax && (
                    <p className="text-sm text-gray-600 mt-1">
                      {formatCurrency(Number(invoice.calculatedPricePerPax))} / pax
                    </p>
                  )}
                  {invoice.inquiry.pax && (
                    <p className="text-sm text-gray-600">{invoice.inquiry.pax} pax</p>
                  )}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="flex gap-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    activeTab === 'overview'
                      ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('items')}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    activeTab === 'items'
                      ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Items ({invoice.inquiry.costing?.items.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    activeTab === 'timeline'
                      ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Timeline
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column - Client & Team */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Client Details */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Building className="w-5 h-5 text-indigo-600" />
                        Detail Klien
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Nama Perusahaan</p>
                          <p className="font-medium text-gray-900">
                            {invoice.inquiry.lead?.companyName ||
                              invoice.inquiry.companyName ||
                              'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">PIC</p>
                          <p className="font-medium text-gray-900">
                            {invoice.inquiry.lead?.picName || invoice.inquiry.picName}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Kontak</p>
                          <p className="font-medium text-gray-900">
                            {invoice.inquiry.lead?.contact || invoice.inquiry.contact}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Email</p>
                          <p className="font-medium text-gray-900">
                            {invoice.inquiry.email || 'N/A'}
                          </p>
                        </div>
                        {invoice.inquiry.pax && (
                          <div>
                            <p className="text-sm text-gray-600">Jumlah Pax</p>
                            <p className="font-medium text-gray-900 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              {invoice.inquiry.pax} orang
                            </p>
                          </div>
                        )}
                        {invoice.inquiry.statusInquiry && (
                          <div>
                            <p className="text-sm text-gray-600">Status Inquiry</p>
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                invoice.inquiry.statusInquiry === 'DEAL'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {invoice.inquiry.statusInquiry}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Team Details */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        Tim Penanganan
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                              S
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">Sales</p>
                              <p className="text-sm text-blue-600">{invoice.sales.username}</p>
                            </div>
                          </div>
                          <p className="text-sm font-medium text-gray-900">
                            {invoice.sales.fullname}
                          </p>
                        </div>

                        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold">
                              C
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">Consultant</p>
                              <p className="text-sm text-green-600">
                                {invoice.consultant.username}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm font-medium text-gray-900">
                            {invoice.consultant.fullname}
                          </p>
                        </div>

                        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">
                              A
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">Admin</p>
                              <p className="text-sm text-purple-600">{invoice.admin.username}</p>
                            </div>
                          </div>
                          <p className="text-sm font-medium text-gray-900">
                            {invoice.admin.fullname}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Payment Status */}
                    {invoice.inquiry.paymentStatus && (
                      <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-green-600" />
                          Status Pembayaran
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="text-sm text-gray-700">DP Paid</span>
                            <span
                              className={`px-2 py-1 rounded text-xs font-bold ${
                                invoice.inquiry.paymentStatus.dpPaid
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {invoice.inquiry.paymentStatus.dpPaid ? '✓ Yes' : '✗ No'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="text-sm text-gray-700">Fully Paid</span>
                            <span
                              className={`px-2 py-1 rounded text-xs font-bold ${
                                invoice.inquiry.paymentStatus.fullyPaid
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {invoice.inquiry.paymentStatus.fullyPaid ? '✓ Yes' : '✗ No'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="text-sm text-gray-700">Invoice Requested</span>
                            <span
                              className={`px-2 py-1 rounded text-xs font-bold ${
                                invoice.inquiry.paymentStatus.invoiceRequest
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {invoice.inquiry.paymentStatus.invoiceRequest ? '✓ Yes' : '✗ No'}
                            </span>
                          </div>
                          {invoice.inquiry.paymentStatus.invoiceUrl && (
                            <div className="md:col-span-2">
                              <p className="text-sm text-gray-700 mb-2">Invoice URL</p>
                              <a
                                href={invoice.inquiry.paymentStatus.invoiceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium truncate block"
                              >
                                {invoice.inquiry.paymentStatus.invoiceUrl}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column - Actions & Summary */}
                  <div className="space-y-6">
                    {/* Actions */}
                    {invoice.canApprove && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl border-2 border-green-200 p-6">
                        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          Persetujuan Invoice
                        </h4>
                        <p className="text-sm text-gray-600 mb-4">
                          Verifikasi invoice sebelum menyetujui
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
                                  <span>Setujui Invoice</span>
                                </>
                              )}
                            </button>

                            {invoice.canReview && (
                              <button
                                onClick={handleSendForReview}
                                disabled={loading}
                                className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                              >
                                <Send className="w-5 h-5" />
                                <span>Kirim untuk Review</span>
                              </button>
                            )}

                            <button
                              onClick={() => setShowRejectReason(true)}
                              className="w-full px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                            >
                              <XCircle className="w-5 h-5" />
                              <span>Tolak Invoice</span>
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
                                placeholder="Berikan alasan penolakan invoice..."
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

                    {/* Invoice Summary */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Calculator className="w-5 h-5 text-purple-600" />
                        Ringkasan Invoice
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Subtotal</span>
                          <span className="font-medium text-gray-900">
                            {formatCurrency(Number(invoice.inquiry.costing?.subtotal || 0))}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Tax (11%)</span>
                          <span className="font-medium text-gray-900">
                            {formatCurrency(Number(invoice.inquiry.costing?.tax || 0))}
                          </span>
                        </div>
                        <div className="border-t border-gray-200 pt-3">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-900">Grand Total</span>
                            <span className="text-xl font-bold text-gray-900">
                              {formatCurrency(Number(invoice.calculatedGrandTotal) || invoice.totalAmount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                      <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-orange-600" />
                        Timeline
                      </h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-gray-600">Dibuat Pada</p>
                          <p className="font-medium text-gray-900">
                            {new Date(invoice.assignedAt).toLocaleString('id-ID')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Terakhir Update</p>
                          <p className="font-medium text-gray-900">
                            {new Date(invoice.updatedAt).toLocaleString('id-ID')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Durasi</p>
                          <p className="font-medium text-gray-900">
                            {invoice.daysAgo} hari yang lalu
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'items' && invoice.inquiry.costing && (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-bold text-gray-900">Items Invoice</h4>
                      <span className="text-sm text-gray-600">
                        Total: {invoice.inquiry.costing.items.length} items
                      </span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Item
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tipe
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Qty
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Harga
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {invoice.inquiry.costing.items.map((item) => (
                          <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-gray-900">{item.title}</p>
                                {item.description && (
                                  <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                                )}
                                {item.unit && (
                                  <p className="text-xs text-gray-500">Unit: {item.unit}</p>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                  item.itemType === 'VENDOR_BASE'
                                    ? 'bg-blue-100 text-blue-800'
                                    : item.itemType === 'SERVICE_FEE'
                                      ? 'bg-green-100 text-green-800'
                                      : item.itemType === 'TAX'
                                        ? 'bg-purple-100 text-purple-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}
                              >
                                {item.itemType}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="font-medium text-gray-900">{item.qty}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="font-medium text-gray-900">
                                {formatCurrency(Number(item.price))}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="font-bold text-gray-900">
                                {formatCurrency(Number(item.price) * item.qty)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-gray-50">
                        <tr>
                          <td
                            colSpan={4}
                            className="px-6 py-4 text-right font-semibold text-gray-900"
                          >
                            Subtotal
                          </td>
                          <td className="px-6 py-4 font-bold text-gray-900">
                            {formatCurrency(Number(invoice.inquiry.costing.subtotal))}
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={4}
                            className="px-6 py-4 text-right font-semibold text-gray-900"
                          >
                            Tax (11%)
                          </td>
                          <td className="px-6 py-4 font-bold text-gray-900">
                            {formatCurrency(Number(invoice.inquiry.costing.tax))}
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={4}
                            className="px-6 py-4 text-right font-semibold text-gray-900"
                          >
                            Grand Total
                          </td>
                          <td className="px-6 py-4 text-xl font-bold text-gray-900">
                            {formatCurrency(Number(invoice.inquiry.costing.total))}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'timeline' && (
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-6">Timeline Invoice</h4>
                  <div className="space-y-6">
                    <div className="relative pl-8 pb-6 border-l border-gray-300">
                      <div className="absolute left-[-8px] top-0 w-4 h-4 bg-green-500 rounded-full"></div>
                      <div className="mb-1">
                        <p className="font-semibold text-gray-900">Invoice Created</p>
                        <p className="text-sm text-gray-600">
                          Invoice dibuat oleh {invoice.consultant.fullname}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(invoice.assignedAt).toLocaleString('id-ID')}
                      </p>
                    </div>

                    <div className="relative pl-8 pb-6 border-l border-gray-300">
                      <div className="absolute left-[-8px] top-0 w-4 h-4 bg-blue-500 rounded-full"></div>
                      <div className="mb-1">
                        <p className="font-semibold text-gray-900">Sent for Approval</p>
                        <p className="text-sm text-gray-600">
                          Invoice dikirim untuk persetujuan owner
                        </p>
                      </div>
                      <p className="text-xs text-gray-500">
                        Status:{' '}
                        <span className={`font-medium ${getStatusColor(invoice.status)}`}>
                          {getStatusText(invoice.status)}
                        </span>
                      </p>
                    </div>

                    {invoice.updatedAt !== invoice.assignedAt && (
                      <div className="relative pl-8">
                        <div className="absolute left-[-8px] top-0 w-4 h-4 bg-yellow-500 rounded-full"></div>
                        <div className="mb-1">
                          <p className="font-semibold text-gray-900">Last Updated</p>
                          <p className="text-sm text-gray-600">Invoice terakhir diperbarui</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          {new Date(invoice.updatedAt).toLocaleString('id-ID')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                  Catatan
                </h4>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{invoice.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

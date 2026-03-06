// app/dashboard/admin/keuangan/page.tsx

'use client';

import React, { useEffect, useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  FileText,
  Clock,
  AlertCircle,
  RefreshCw,
  Calendar,
  Users,
  Search,
  Download,
  Eye,
  CreditCard,
  Receipt,
  PackageCheck,
  ShieldCheck,
  X,
} from 'lucide-react';
import MetricCard from '@/components/ui/admin/MetricCard';
import toast from 'react-hot-toast';

/* Types */
type FinanceOverview = {
  inquiryId: string;
  companyName?: string | null;
  picName?: string;
  contact?: string;
  totalAmount: number;
  receivedAmount: number;
  pendingAmount: number;
  dpAmount: number;
  finalAmount: number;
  profit?: number;
  loss?: number;
  inquiryDate: string;
  statusInquiry: string;
  paymentStatus?: string;
};

type PaymentRow = {
  id: string;
  inquiryId: string;
  type: 'DP' | 'TERMIN' | 'PELUNASAN';
  status: 'PENDING' | 'UPLOADED' | 'VERIFIED' | 'REJECTED' | 'CANCELLED';
  amount: number;
  title?: string;
  paymentDate: string;
  dueDate?: string;
  proofUrl?: string;
  receiptUrl?: string;
  verifiedBy?: string;
  verifiedAt?: string;
};

type FinanceDoc = {
  id: string;
  inquiryId: string;
  name: string;
  fileUrl: string;
  type: 'dpInvoice' | 'dpReceipt' | 'finalInvoice' | 'finalReceipt' | 'other';
  uploadedBy: string;
  uploadedAt: string;
};

type PendingPayment = {
  id: string;
  inquiryId: string;
  amount: number;
  paymentType: string;
  status: string;
  proofUrl?: string;
  updatedAt: string;
  inquiry: {
    companyName: string | null;
    picName: string;
  };
};

type PendingInvoice = {
  id: string;
  inquiryId: string;
  status: string;
  updatedAt: string;
  inquiry: {
    companyName: string | null;
    picName: string;
    lead?: {
      companyName: string | null;
    };
  };
  admin: {
    fullname: string;
  };
};

type ApprovalStats = {
  totalPayments: number;
  totalInvoices: number;
  totalPending: number;
};

type InquiryOption = {
  id: string;
  companyName: string | null;
  picName: string;
  inquiryDate: string;
  totalPayments: number;
  statusInquiry: string;
};

/* Enhanced Components */
function ProgressBar({ current, total, label }: { current: number; total: number; label: string }) {
  const percentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-bold text-gray-900">
          Rp {(current / 1000000).toFixed(1)}M / Rp {(total / 1000000).toFixed(1)}M
        </span>
      </div>
      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-500 ease-out rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="text-xs text-gray-500 text-right">{percentage.toFixed(0)}% collected</div>
    </div>
  );
}

function PaymentStatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { color: string; label: string }> = {
    PENDING: { color: 'bg-yellow-100 text-yellow-800', label: 'Menunggu' },
    UPLOADED: { color: 'bg-blue-100 text-blue-800', label: 'Terupload' },
    VERIFIED: { color: 'bg-green-100 text-green-800', label: 'Terverifikasi' },
    REJECTED: { color: 'bg-red-100 text-red-800', label: 'Ditolak' },
    CANCELLED: { color: 'bg-gray-100 text-gray-800', label: 'Dibatalkan' },
  };

  const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', label: status };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

function PaymentTypeBadge({ type }: { type: string }) {
  const typeConfig: Record<string, { color: string; label: string; icon: any }> = {
    DP: { color: 'bg-purple-100 text-purple-800', label: 'DP', icon: CreditCard },
    TERMIN: { color: 'bg-blue-100 text-blue-800', label: 'Termin', icon: CreditCard },
    PELUNASAN: { color: 'bg-green-100 text-green-800', label: 'Pelunasan', icon: Receipt },
  };

  const config = typeConfig[type] || {
    color: 'bg-gray-100 text-gray-800',
    label: type,
    icon: CreditCard,
  };
  const Icon = config.icon;

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${config.color} flex items-center gap-1`}
    >
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
}

export default function FinancePage() {
  const [loading, setLoading] = useState(true);
  const [inquiryOptions, setInquiryOptions] = useState<InquiryOption[]>([]);
  const [selectedInquiryId, setSelectedInquiryId] = useState<string>('');
  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [documents, setDocuments] = useState<FinanceDoc[]>([]);

  // APPROVAL MONITORING STATE
  const [pendingPayments, setPendingPayments] = useState<PendingPayment[]>([]);
  const [pendingInvoices, setPendingInvoices] = useState<PendingInvoice[]>([]);
  const [approvalStats, setApprovalStats] = useState<ApprovalStats>({
    totalPayments: 0,
    totalInvoices: 0,
    totalPending: 0,
  });
  const [viewMode, setViewMode] = useState<'MONITOR' | 'DETAILS'>('MONITOR');

  // STATE UNTUK SEARCH
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Filter inquiries based on search query
  const filteredInquiries = inquiryOptions.filter((option) => {
    const query = searchQuery.toLowerCase();
    return (
      option.companyName?.toLowerCase().includes(query) ||
      option.picName.toLowerCase().includes(query) ||
      option.id.toLowerCase().includes(query)
    );
  });

  // Load metadata on mount
  useEffect(() => {
    loadInquiryOptions();
    loadPendingApprovals();
  }, []);

  // Load data when inquiry is selected
  useEffect(() => {
    if (selectedInquiryId) {
      loadFinanceData(selectedInquiryId);
    } else {
      setOverview(null);
      setPayments([]);
      setDocuments([]);
    }
  }, [selectedInquiryId]);

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.relative')) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Auto-select first inquiry when options load
  useEffect(() => {
    if (inquiryOptions.length > 0 && !selectedInquiryId) {
      const firstInquiry = inquiryOptions[0];
      setSelectedInquiryId(firstInquiry.id);
      setSearchQuery(`${firstInquiry.companyName || 'Unknown'} - ${firstInquiry.picName}`);
      // Don't force viewMode here, let user decide or default to MONITOR
    }
  }, [inquiryOptions]);

  const loadInquiryOptions = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/keuangan/inquiries');
      const data = await res.json();

      if (data.success) {
        setInquiryOptions(data.data);
        if (data.data.length > 0) {
          setSelectedInquiryId(data.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error loading inquiry options:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFinanceData = async (inquiryId: string) => {
    try {
      setLoading(true);

      // Reset states before loading new data to prevent stale data flash
      setOverview(null);
      setPayments([]);
      setDocuments([]);

      // Load overview
      const overviewRes = await fetch(`/api/admin/keuangan/overview/${inquiryId}`);
      const overviewData = await overviewRes.json();

      if (overviewData.success) {
        setOverview(overviewData.data);
      }

      // Load payments
      const paymentsRes = await fetch(`/api/admin/keuangan/payment/${inquiryId}`);
      const paymentsData = await paymentsRes.json();

      if (paymentsData.success) {
        setPayments(paymentsData.data);
      }

      // Load documents
      const docsRes = await fetch(`/api/admin/keuangan/documents/${inquiryId}`);
      const docsData = await docsRes.json();

      if (docsData.success) {
        setDocuments(docsData.data);
      }
    } catch (error) {
      console.error('Error loading finance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPendingApprovals = async () => {
    try {
      const res = await fetch('/api/admin/keuangan/pending-approvals');
      const data = await res.json();
      if (data.success) {
        setPendingPayments(data.data.payments);
        setPendingInvoices(data.data.invoices);
        setApprovalStats(data.data.stats);
      }
    } catch (error) {
      console.error('Error loading pending approvals:', error);
    }
  };

  const refreshData = () => {
    loadPendingApprovals();
    if (selectedInquiryId) {
      loadFinanceData(selectedInquiryId);
    }
  };

  const handleVerifyPayment = async (paymentId: string) => {
    try {
      const res = await fetch(`/api/admin/keuangan/payment/${paymentId}/verify`, {
        method: 'POST',
      });

      const data = await res.json();

      if (data.success) {
        toast.success('Payment verified successfully');
        refreshData();
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      toast.error('Failed to verify payment');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading && inquiryOptions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading finance data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Approval Monitoring</h1>
              <p className="text-gray-600">Centralized system for payment and invoice approvals</p>
            </div>

            <div className="flex bg-white/50 backdrop-blur-sm p-1 rounded-xl border border-gray-200 shadow-sm">
              <button
                onClick={() => setViewMode('MONITOR')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'MONITOR'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Monitor
              </button>
              <button
                onClick={() => setViewMode('DETAILS')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'DETAILS'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Inquiry View
              </button>
            </div>

            {/* GANTI: Searchable Inquiry Selector */}
            <div className="flex">
              <div className="flex min-w-[300px]">
                <div className="flex w-full relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Cari inquiry (nama perusahaan/PIC)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 bg-white shadow-sm focus:border-blue-500 focus:outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchOpen(true)}
                    onClick={() => setIsSearchOpen(true)}
                  />
                  {selectedInquiryId && (
                    <button
                      onClick={() => {
                        setSelectedInquiryId('');
                        setSearchQuery('');
                      }}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                      title="Clear selection"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  )}

                  {/* Search Results Dropdown */}
                  {isSearchOpen && (
                    <div className="absolute z-10 w-full top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
                      {filteredInquiries.length > 0 ? (
                        filteredInquiries.map((option) => (
                          <div
                            key={option.id}
                            className={`px-4 py-3 cursor-pointer hover:bg-blue-50 transition-colors ${
                              selectedInquiryId === option.id
                                ? 'bg-blue-50 border-l-4 border-blue-500'
                                : ''
                            }`}
                            onClick={() => {
                              setSelectedInquiryId(option.id);
                              setSearchQuery(
                                `${option.companyName || 'Unknown'} - ${option.picName}`
                              );
                              setIsSearchOpen(false);
                              setViewMode('DETAILS');
                            }}
                          >
                            <div className="font-medium text-gray-900 truncate">
                              {option.companyName || 'Unknown Company'}
                            </div>
                            <div className="text-sm text-gray-600 flex items-center justify-between mt-1">
                              <span>{option.picName}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                                {new Date(option.inquiryDate).toLocaleDateString('id-ID')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full ${
                                  option.statusInquiry === 'DEAL'
                                    ? 'bg-green-100 text-green-800'
                                    : option.statusInquiry === 'LOST'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-yellow-100 text-yellow-800'
                                }`}
                              >
                                {option.statusInquiry}
                              </span>
                              <span className="text-xs text-gray-500">
                                Total: Rp {(option.totalPayments / 1000000).toFixed(1)}M
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-gray-500 text-center">
                          <Search className="w-5 h-5 mx-auto mb-2 text-gray-400" />
                          <p className="text-sm">Tidak ditemukan inquiry</p>
                          <p className="text-xs text-gray-400 mt-1">Coba dengan kata kunci lain</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={refreshData}
                disabled={loading || !selectedInquiryId}
                className="ml-3 p-2.5 rounded-xl bg-white border-2 border-gray-200 hover:border-blue-500 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                title="Refresh data"
              >
                <RefreshCw className={`w-5 h-5 text-gray-700 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'MONITOR' ? (
          <div className="space-y-8">
            {/* Approval Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                  <Clock className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 uppercase font-bold tracking-wider">
                    Total Pending
                  </p>
                  <h3 className="text-3xl font-black text-gray-900">
                    {approvalStats.totalPending}
                  </h3>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-xl text-green-600">
                  <CreditCard className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 uppercase font-bold tracking-wider">
                    Payments Pending
                  </p>
                  <h3 className="text-3xl font-black text-gray-900">
                    {approvalStats.totalPayments}
                  </h3>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-xl text-purple-600">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 uppercase font-bold tracking-wider">
                    Invoices Pending
                  </p>
                  <h3 className="text-3xl font-black text-gray-900">
                    {approvalStats.totalInvoices}
                  </h3>
                </div>
              </div>
            </div>

            {/* Pending Payments Section */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-gray-900">Verifikasi Pembayaran</h3>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-lg uppercase tracking-wider">
                  {pendingPayments.length} Pending
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold tracking-widest border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4">Inquiry / Client</th>
                      <th className="px-6 py-4">Tipe</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pendingPayments.length > 0 ? (
                      pendingPayments.map((p) => (
                        <tr key={p.id} className="hover:bg-blue-50/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="font-bold text-gray-900">
                              {p.inquiry.companyName || 'Private Client'}
                            </div>
                            <div className="text-xs text-gray-500">{p.inquiry.picName}</div>
                          </td>
                          <td className="px-6 py-4">
                            <PaymentTypeBadge type={p.paymentType} />
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-blue-700">
                              {formatCurrency(p.amount)}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => {
                                  setSelectedInquiryId(p.inquiryId);
                                  setSearchQuery(`${p.inquiry.companyName || 'Private Client'} - ${p.inquiry.picName}`);
                                  setViewMode('DETAILS');
                                }}
                                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleVerifyPayment(p.id)}
                                className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 shadow-sm"
                              >
                                Verifikasi
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-gray-400 font-medium italic">
                          Tidak ada pembayaran yang menunggu verifikasi
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pending Invoices Section */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <h3 className="font-bold text-gray-900">Persetujuan Invoice (Owner)</h3>
                </div>
                <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-lg uppercase tracking-wider">
                  {pendingInvoices.length} Waiting
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold tracking-widest border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4">Inquiry / Client</th>
                      <th className="px-6 py-4">Dibuat Oleh</th>
                      <th className="px-6 py-4">Terakhir Update</th>
                      <th className="px-6 py-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pendingInvoices.length > 0 ? (
                      pendingInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-purple-50/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="font-bold text-gray-900">
                              {inv.inquiry.companyName || inv.inquiry.lead?.companyName || 'Private Client'}
                            </div>
                            <div className="text-xs text-gray-500">{inv.inquiry.picName}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                              <Users className="w-4 h-4 text-gray-400" />
                              {inv.admin.fullname}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-600">
                              {new Date(inv.updatedAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedInquiryId(inv.inquiryId);
                                setSearchQuery(`${inv.inquiry.companyName || inv.inquiry.lead?.companyName || 'Private Client'} - ${inv.inquiry.picName}`);
                                setViewMode('DETAILS');
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 text-xs font-medium hover:bg-purple-100 transition-colors"
                            >
                              <Eye className="w-3 h-3" />
                              Detail
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-gray-400 font-medium italic">
                          Tidak ada invoice yang menunggu persetujuan owner
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : !selectedInquiryId ? (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center text-gray-400 flex flex-col items-center justify-center min-h-[400px]">
            <Search className="w-20 h-20 mb-4 opacity-20" />
            <h3 className="text-2xl font-bold mb-2">Pilih Inquiry</h3>
            <p className="max-w-xs text-sm">
              Gunakan pencarian di atas untuk memilih inquiry dan melihat detail laporan keuangan secara mendalam.
            </p>
          </div>
        ) : !overview ? (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
            {loading ? (
              <>
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-600">Memuat detail inquiry...</p>
              </>
            ) : (
              <>
                <AlertCircle className="w-16 h-16 text-yellow-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Data Tidak Ditemukan</h3>
                <p className="text-gray-600">Tidak ada data keuangan untuk inquiry ini.</p>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Inquiry Info */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Informasi Inquiry</h3>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="text-gray-500">Perusahaan:</span>{' '}
                      <span className="font-medium">{overview.companyName || '-'}</span>
                    </p>
                    <p className="text-sm">
                      <span className="text-gray-500">PIC:</span>{' '}
                      <span className="font-medium">{overview.picName}</span>
                    </p>
                    <p className="text-sm">
                      <span className="text-gray-500">Kontak:</span>{' '}
                      <span className="font-medium">{overview.contact}</span>
                    </p>
                    <p className="text-sm">
                      <span className="text-gray-500">Status:</span>{' '}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          overview.statusInquiry === 'DEAL'
                            ? 'bg-green-100 text-green-800'
                            : overview.statusInquiry === 'LOST'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {overview.statusInquiry}
                      </span>
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Ringkasan Keuangan</h3>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="text-gray-500">Tanggal Inquiry:</span>{' '}
                      <span className="font-medium">
                        {new Date(overview.inquiryDate).toLocaleDateString('id-ID')}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="text-gray-500">Total Kontrak:</span>{' '}
                      <span className="font-medium">{formatCurrency(overview.totalAmount)}</span>
                    </p>
                    <p className="text-sm">
                      <span className="text-gray-500">Profit:</span>{' '}
                      <span className="font-medium text-green-600">
                        {overview.profit ? formatCurrency(overview.profit) : '-'}
                      </span>
                    </p>
                    {overview.loss && overview.loss > 0 && (
                      <p className="text-sm">
                        <span className="text-gray-500">Loss:</span>{' '}
                        <span className="font-medium text-red-600">
                          {formatCurrency(overview.loss)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <MetricCard
                icon={DollarSign}
                title="Total Kontrak"
                value={formatCurrency(overview.totalAmount)}
                subtitle="Nilai keseluruhan"
                color="blue"
              />
              <MetricCard
                icon={TrendingUp}
                title="Terkumpul"
                value={formatCurrency(overview.receivedAmount)}
                subtitle={`${overview.totalAmount > 0 ? Math.round((overview.receivedAmount / overview.totalAmount) * 100) : 0}% collected`}
                color="green"
              />
              <MetricCard
                icon={Clock}
                title="Tertunggak"
                value={formatCurrency(overview.pendingAmount)}
                subtitle="Menunggu pembayaran"
                color="amber"
              />
              <MetricCard
                icon={FileText}
                title="Dokumen"
                value={documents.length}
                subtitle={`${payments.length} transaksi`}
                color="purple"
              />
            </div>

            {/* Progress Overview */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Pembayaran</h3>
              <ProgressBar
                current={overview.receivedAmount}
                total={overview.totalAmount}
                label="Status Penagihan"
              />
            </div>

            {/* Main Content Grid - MODIFIED: Full width layout */}
            <div className="space-y-8">
              {/* Payments Table - Full Width */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Riwayat Pembayaran</h3>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm font-medium">
                      {payments.length} transaksi
                    </span>
                    <button
                      onClick={refreshData}
                      className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                      title="Refresh data"
                    >
                      <RefreshCw className="w-4 h-4 text-gray-700" />
                    </button>
                  </div>
                </div>

                {payments.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium text-gray-400 mb-2">
                      Belum ada riwayat pembayaran
                    </p>
                    <p className="text-sm text-gray-500">Tidak ada transaksi untuk inquiry ini</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="w-full min-w-[800px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 border-b border-gray-200">
                            Tipe Pembayaran
                          </th>
                          <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 border-b border-gray-200">
                            Jumlah
                          </th>
                          <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 border-b border-gray-200">
                            Status
                          </th>
                          <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 border-b border-gray-200">
                            Tanggal Pembayaran
                          </th>
                          <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 border-b border-gray-200">
                            Jatuh Tempo
                          </th>
                          <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 border-b border-gray-200">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((payment, index) => (
                          <tr
                            key={payment.id}
                            className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors`}
                          >
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-2">
                                <PaymentTypeBadge type={payment.type} />
                                <span className="text-sm text-gray-600">
                                  {payment.title || payment.type}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              <div className="font-semibold text-gray-900 text-lg">
                                {formatCurrency(payment.amount)}
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-2">
                                <PaymentStatusBadge status={payment.status} />
                                {payment.verifiedBy && (
                                  <span className="text-xs text-gray-500">
                                    by {payment.verifiedBy}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              <div className="text-sm text-gray-900">
                                {new Date(payment.paymentDate).toLocaleDateString('id-ID', {
                                  weekday: 'short',
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(payment.paymentDate).toLocaleTimeString('id-ID', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              {payment.dueDate ? (
                                <>
                                  <div className="text-sm text-gray-900">
                                    {new Date(payment.dueDate).toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {(() => {
                                      const dueDate = new Date(payment.dueDate);
                                      const today = new Date();
                                      const diffDays = Math.ceil(
                                        (dueDate.getTime() - today.getTime()) /
                                          (1000 * 60 * 60 * 24)
                                      );

                                      if (diffDays < 0) {
                                        return (
                                          <span className="text-red-500">
                                            Terlambat {Math.abs(diffDays)} hari
                                          </span>
                                        );
                                      } else if (diffDays === 0) {
                                        return (
                                          <span className="text-amber-500">
                                            Jatuh tempo hari ini
                                          </span>
                                        );
                                      } else {
                                        return (
                                          <span className="text-green-500">
                                            {diffDays} hari lagi
                                          </span>
                                        );
                                      }
                                    })()}
                                  </div>
                                </>
                              ) : (
                                <span className="text-sm text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex gap-2">
                                {payment.proofUrl && (
                                  <a
                                    href={payment.proofUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
                                    title="Lihat bukti pembayaran"
                                  >
                                    <Eye className="w-3 h-3" />
                                    Bukti
                                  </a>
                                )}
                                {payment.receiptUrl && (
                                  <a
                                    href={payment.receiptUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors"
                                    title="Lihat kwitansi"
                                  >
                                    <Receipt className="w-3 h-3" />
                                    Kwitansi
                                  </a>
                                )}
                                {payment.status === 'UPLOADED' && (
                                  <button
                                    onClick={() => handleVerifyPayment(payment.id)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors"
                                    title="Verifikasi pembayaran"
                                  >
                                    <ShieldCheck className="w-3 h-3" />
                                    Verifikasi
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {payments.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex justify-between items-center text-sm">
                      <div className="text-gray-600">
                        Total terverifikasi:{' '}
                        <span className="font-semibold text-green-600">
                          {formatCurrency(
                            payments
                              .filter((p) => p.status === 'VERIFIED')
                              .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                          )}
                        </span>
                      </div>
                      <div className="text-gray-600">
                        Menunggu verifikasi:{' '}
                        <span className="font-semibold text-amber-600">
                          {formatCurrency(
                            payments
                              .filter((p) => p.status === 'UPLOADED')
                              .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Documents Section - Full Width */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Dokumen Keuangan</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Invoice, bukti transfer, dan dokumen terkait pembayaran
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
                      {documents.length} dokumen
                    </span>
                  </div>
                </div>

                {documents.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                    <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium text-gray-400 mb-2">Belum ada dokumen</p>
                    <p className="text-sm text-gray-500 mb-4">
                      Upload invoice atau bukti transfer untuk memulai
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="bg-gray-50 rounded-xl border border-gray-200 p-4 hover:shadow-lg transition-all duration-200 hover:border-blue-300"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-12 h-12 rounded-lg ${
                                doc.type === 'dpInvoice' || doc.type === 'finalInvoice'
                                  ? 'bg-blue-100 text-blue-600'
                                  : 'bg-green-100 text-green-600'
                              } flex items-center justify-center shrink-0`}
                            >
                              {doc.type.includes('Invoice') ? (
                                <PackageCheck className="w-6 h-6" />
                              ) : (
                                <Receipt className="w-6 h-6" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-gray-900 truncate">
                                {doc.name ||
                                  (doc.type === 'dpInvoice'
                                    ? 'Invoice DP'
                                    : doc.type === 'dpReceipt'
                                      ? 'Bukti Transfer DP'
                                      : doc.type === 'finalInvoice'
                                        ? 'Invoice Pelunasan'
                                        : doc.type === 'finalReceipt'
                                          ? 'Bukti Transfer Pelunasan'
                                          : 'Dokumen')}
                              </h4>
                              <div className="mt-2 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                  <Users className="w-3 h-3" />
                                  {doc.uploadedBy}
                                </div>
                                <div className="flex items-center gap-1 mt-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(doc.uploadedAt).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </div>
                              </div>
                              <div className="flex gap-2 mt-3">
                                <a
                                  href={doc.fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex-1 text-center px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-gray-700 text-xs font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                                >
                                  <Eye className="w-3 h-3" />
                                  Lihat
                                </a>
                                <a
                                  href={doc.fileUrl}
                                  download
                                  className="flex-1 text-center px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-1"
                                >
                                  <Download className="w-3 h-3" />
                                  Download
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Document Summary */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 p-4 rounded-xl">
                          <div className="text-sm text-blue-700 font-medium">Invoice DP</div>
                          <div className="text-2xl font-bold text-blue-900 mt-1">
                            {documents.filter((d) => d.type === 'dpInvoice').length}
                          </div>
                        </div>
                        <div className="bg-green-50 p-4 rounded-xl">
                          <div className="text-sm text-green-700 font-medium">Bukti DP</div>
                          <div className="text-2xl font-bold text-green-900 mt-1">
                            {documents.filter((d) => d.type === 'dpReceipt').length}
                          </div>
                        </div>
                        <div className="bg-indigo-50 p-4 rounded-xl">
                          <div className="text-sm text-indigo-700 font-medium">
                            Invoice Pelunasan
                          </div>
                          <div className="text-2xl font-bold text-indigo-900 mt-1">
                            {documents.filter((d) => d.type === 'finalInvoice').length}
                          </div>
                        </div>
                        <div className="bg-teal-50 p-4 rounded-xl">
                          <div className="text-sm text-teal-700 font-medium">Bukti Pelunasan</div>
                          <div className="text-2xl font-bold text-teal-900 mt-1">
                            {documents.filter((d) => d.type === 'finalReceipt').length}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

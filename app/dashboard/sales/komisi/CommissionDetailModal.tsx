// app/dashboard/sales/komisi/CommissionDetailModal.tsx

'use client';

import React from 'react';
import { XCircle, CheckCircle, Clock } from 'lucide-react';

interface CommissionItem {
  id: string;
  companyName: string | null;
  picName: string;
  contact: string;
  createdAt: string;
  pax: number | null;
  departureEstimate: string | null;
  commissionRate: number;
  commissionAmount: number;
  commissionStatus: 'PAID' | 'PENDING' | 'WAITING';
  paidAt: string | null;
  costing?: {
    total: number;
    subtotal: number;
    tax: number;
  };
  financeReport?: {
    profit: number;
    dpInvoiceUrl: string | null;
    finalInvoiceUrl: string | null;
  };
  paymentStatus?: {
    dpPaid: boolean;
    fullyPaid: boolean;
    approvedOwner: boolean;
  };
}

interface CommissionDetailModalProps {
  inquiry: CommissionItem | null;
  onClose: () => void;
}

const CommissionDetailModal: React.FC<CommissionDetailModalProps> = ({ inquiry, onClose }) => {
  if (!inquiry) return null;

  const formatCurrency = (amount: number | undefined) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PAID: 'bg-green-100 text-green-700 border-green-200',
      PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      WAITING: 'bg-blue-100 text-blue-700 border-blue-200',
      REJECTED: 'bg-red-100 text-red-700 border-red-200',
    };

    const icons: Record<string, React.ReactNode> = {
      PAID: <CheckCircle className="w-3 h-3" />,
      PENDING: <Clock className="w-3 h-3" />,
      WAITING: <Clock className="w-3 h-3" />,
      REJECTED: <XCircle className="w-3 h-3" />,
    };

    const labels: Record<string, string> = {
      PAID: 'Dibayar',
      PENDING: 'Menunggu Pelunasan',
      WAITING: 'Menunggu DP',
      REJECTED: 'Ditolak',
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${
          styles[status] || styles.WAITING
        }`}
      >
        {icons[status] || icons.WAITING}
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header - Sticky */}
        <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Detail Komisi</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Inquiry Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Informasi Inquiry</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">No. Inquiry</p>
                <p className="font-medium text-gray-900">{inquiry.id}</p>
              </div>
              <div>
                <p className="text-gray-600">Perusahaan</p>
                <p className="font-medium text-gray-900">{inquiry.companyName || '-'}</p>
              </div>
              <div>
                <p className="text-gray-600">PIC</p>
                <p className="font-medium text-gray-900">{inquiry.picName || '-'}</p>
              </div>
              <div>
                <p className="text-gray-600">Kontak</p>
                <p className="font-medium text-gray-900">{inquiry.contact || '-'}</p>
              </div>
              <div>
                <p className="text-gray-600">Jumlah Pax</p>
                <p className="font-medium text-gray-900">{inquiry.pax || 0} orang</p>
              </div>
              <div>
                <p className="text-gray-600">Tanggal Keberangkatan</p>
                <p className="font-medium text-gray-900">{formatDate(inquiry.departureEstimate)}</p>
              </div>
            </div>
          </div>

          {/* Financial Info */}
          <div className="border-t pt-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Informasi Keuangan</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(inquiry.costing?.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pajak</span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(inquiry.costing?.tax)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-3">
                <span className="font-semibold text-gray-900">Total Transaksi</span>
                <span className="font-bold text-gray-900">
                  {formatCurrency(inquiry.costing?.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Profit</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(inquiry.financeReport?.profit)}
                </span>
              </div>
            </div>
          </div>

          {/* Commission Info */}
          <div className="border-t pt-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Informasi Komisi</h3>
            <div className="bg-blue-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Rate Komisi</span>
                <span className="text-lg font-bold text-blue-600">
                  {inquiry.commissionRate || 0}%
                </span>
              </div>
              <div className="flex justify-between items-center border-t border-blue-200 pt-3">
                <span className="text-sm font-semibold text-gray-900">Total Komisi</span>
                <span className="text-xl font-bold text-blue-600">
                  {formatCurrency(inquiry.commissionAmount)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Status</span>
                {getStatusBadge(inquiry.commissionStatus)}
              </div>
              {inquiry.paidAt && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Tanggal Pembayaran</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatDate(inquiry.paidAt)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Status */}
          {inquiry.paymentStatus && (
            <div className="border-t pt-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Status Pembayaran</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  {inquiry.paymentStatus.dpPaid ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-yellow-600" />
                  )}
                  <span
                    className={inquiry.paymentStatus.dpPaid ? 'text-green-600' : 'text-yellow-600'}
                  >
                    Down Payment {inquiry.paymentStatus.dpPaid ? 'Sudah Dibayar' : 'Belum Dibayar'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {inquiry.paymentStatus.fullyPaid ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-yellow-600" />
                  )}
                  <span
                    className={
                      inquiry.paymentStatus.fullyPaid ? 'text-green-600' : 'text-yellow-600'
                    }
                  >
                    Pelunasan {inquiry.paymentStatus.fullyPaid ? 'Sudah Dibayar' : 'Belum Dibayar'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommissionDetailModal;

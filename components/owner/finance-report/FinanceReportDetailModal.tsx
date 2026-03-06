// components/owner/finance-report/FinanceReportDetailModal.tsx

'use client';

import { useState } from 'react';
import {
  X,
  FileText,
  Receipt,
  DollarSign,
  BarChart,
  Calendar,
  User,
  Building,
  CheckCircle,
  XCircle,
  Clock,
  Archive,
  Edit,
  Printer,
} from 'lucide-react';
import { toast } from 'sonner';

interface FinanceReportDetailModalProps {
  report: any; // Using any for simplicity, should be typed properly
  onClose: () => void;
  onArchive: (reportId: string) => void;
  onUnarchive: (reportId: string) => void;
  formatCurrency: (amount: number) => string;
}

export default function FinanceReportDetailModal({
  report,
  onClose,
  onArchive,
  onUnarchive,
  formatCurrency,
}: FinanceReportDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'payments' | 'documents' | 'notes'>(
    'overview'
  );
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState(report.notes || '');

  const netProfit = report.profit - report.loss;
  const profitMargin = report.profit > 0 ? (netProfit / report.profit) * 100 : 0;

  const handleDownloadDocument = (url: string | null, type: string) => {
    if (!url) {
      toast.error(`Tidak ada dokumen ${type}`);
      return;
    }
    window.open(url, '_blank');
  };

  const handleSaveNotes = async () => {
    try {
      const response = await fetch(`/api/owner/finance-report/${report.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Catatan berhasil disimpan');
        setEditingNotes(false);
      } else {
        throw new Error(data.error || 'Failed to save notes');
      }
    } catch (error) {
      console.error('Error saving notes:', error);
      toast.error('Gagal menyimpan catatan');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-blue-600 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-white bg-opacity-20 rounded-lg">
                <BarChart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Detail Laporan Keuangan</h2>
                <p className="text-emerald-100 text-sm">
                  {report.inquiry.lead?.companyName || report.inquiry.companyName || 'N/A'} •{' '}
                  {report.id}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all"
                title="Print"
              >
                <Printer className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="px-6 flex gap-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'overview'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('payments')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'payments'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Pembayaran
              </button>
              <button
                onClick={() => setActiveTab('documents')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'documents'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Dokumen
              </button>
              <button
                onClick={() => setActiveTab('notes')}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'notes'
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Catatan
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Company & Inquiry Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      Informasi Perusahaan
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500">Nama Perusahaan</p>
                        <p className="font-medium">
                          {report.inquiry.lead?.companyName || report.inquiry.companyName || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">PIC</p>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <p className="font-medium">
                            {report.inquiry.lead?.picName || report.inquiry.picName}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Kontak</p>
                        <p className="font-medium">
                          {report.inquiry.lead?.contact || report.inquiry.contact}
                        </p>
                      </div>
                      {report.inquiry.email && (
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="font-medium">{report.inquiry.email}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Informasi Inquiry
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500">Sales</p>
                        <p className="font-medium">{report.inquiry.sales.fullname}</p>
                      </div>
                      {report.inquiry.pax && (
                        <div>
                          <p className="text-sm text-gray-500">Jumlah Pax</p>
                          <p className="font-medium">{report.inquiry.pax} orang</p>
                        </div>
                      )}
                      {report.inquiry.budgetPerPerson && (
                        <div>
                          <p className="text-sm text-gray-500">Budget per Pax</p>
                          <p className="font-medium">
                            {formatCurrency(report.inquiry.budgetPerPerson)}
                          </p>
                        </div>
                      )}
                      {report.inquiry.costing && (
                        <div>
                          <p className="text-sm text-gray-500">Total Costing</p>
                          <p className="font-medium text-lg">
                            {formatCurrency(report.inquiry.costing.total)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl border border-emerald-200 p-6">
                  <h3 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Ringkasan Keuangan
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-500 mb-2">Total Profit</p>
                      <p className="text-3xl font-bold text-green-600">
                        {formatCurrency(report.profit)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-500 mb-2">Total Loss</p>
                      <p className="text-3xl font-bold text-red-600">
                        {formatCurrency(report.loss)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-500 mb-2">Net Profit</p>
                      <p
                        className={`text-3xl font-bold ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}
                      >
                        {formatCurrency(netProfit)}
                        <span className="text-sm ml-2">({profitMargin.toFixed(1)}%)</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Status */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Status Pembayaran</h3>
                  <div className="flex items-center gap-4">
                    {report.inquiry.paymentStatus?.fullyPaid ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Lunas
                      </span>
                    ) : report.inquiry.paymentStatus?.dpPaid ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                        <Clock className="w-4 h-4 mr-1" />
                        DP Terbayar
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                        <XCircle className="w-4 h-4 mr-1" />
                        Belum Bayar
                      </span>
                    )}
                    <div className="text-sm text-gray-600">
                      {report.inquiry.payments?.length || 0} transaksi tercatat
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Riwayat Pembayaran</h3>
                  {report.inquiry.payments?.length > 0 ? (
                    <div className="space-y-3">
                      {report.inquiry.payments.map((payment: any) => (
                        <div
                          key={payment.id}
                          className="bg-white border border-gray-200 rounded-lg p-4"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{payment.paymentType}</p>
                              <p className="text-sm text-gray-500">
                                {new Date(payment.paymentDate).toLocaleDateString('id-ID')}
                              </p>
                              {payment.bankName && (
                                <p className="text-sm text-gray-500">
                                  {payment.bankName} - {payment.accountName}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-lg">{formatCurrency(payment.amount)}</p>
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                                  payment.status === 'VERIFIED'
                                    ? 'bg-green-100 text-green-800'
                                    : payment.status === 'PENDING'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {payment.status}
                              </span>
                            </div>
                          </div>
                          {payment.notes && (
                            <p className="text-sm text-gray-600 mt-2">{payment.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">Tidak ada riwayat pembayaran</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'documents' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* DP Documents */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Dokumen DP</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg">
                            <FileText className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-medium">Invoice DP</p>
                            <p className="text-sm text-gray-500">Dokumen invoice pembayaran DP</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDownloadDocument(report.dpInvoiceUrl, 'DP Invoice')}
                          className={`px-4 py-2 rounded-lg font-medium ${
                            report.dpInvoiceUrl
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          }`}
                          disabled={!report.dpInvoiceUrl}
                        >
                          {report.dpInvoiceUrl ? 'Download' : 'Tidak Tersedia'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg">
                            <Receipt className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">Receipt DP</p>
                            <p className="text-sm text-gray-500">Bukti pembayaran DP</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDownloadDocument(report.dpReceiptUrl, 'DP Receipt')}
                          className={`px-4 py-2 rounded-lg font-medium ${
                            report.dpReceiptUrl
                              ? 'bg-blue-600 text-white hover:bg-blue-700'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          }`}
                          disabled={!report.dpReceiptUrl}
                        >
                          {report.dpReceiptUrl ? 'Download' : 'Tidak Tersedia'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Final Documents */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Dokumen Final</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg">
                            <FileText className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-medium">Invoice Final</p>
                            <p className="text-sm text-gray-500">Dokumen invoice final</p>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            handleDownloadDocument(report.finalInvoiceUrl, 'Final Invoice')
                          }
                          className={`px-4 py-2 rounded-lg font-medium ${
                            report.finalInvoiceUrl
                              ? 'bg-purple-600 text-white hover:bg-purple-700'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          }`}
                          disabled={!report.finalInvoiceUrl}
                        >
                          {report.finalInvoiceUrl ? 'Download' : 'Tidak Tersedia'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg">
                            <Receipt className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <p className="font-medium">Receipt Final</p>
                            <p className="text-sm text-gray-500">Bukti pembayaran final</p>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            handleDownloadDocument(report.finalReceiptUrl, 'Final Receipt')
                          }
                          className={`px-4 py-2 rounded-lg font-medium ${
                            report.finalReceiptUrl
                              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          }`}
                          disabled={!report.finalReceiptUrl}
                        >
                          {report.finalReceiptUrl ? 'Download' : 'Tidak Tersedia'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-gray-900">Catatan Laporan</h3>
                    {!editingNotes ? (
                      <button
                        onClick={() => setEditingNotes(true)}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium flex items-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        Edit Catatan
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingNotes(false);
                            setNotes(report.notes || '');
                          }}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
                        >
                          Batal
                        </button>
                        <button
                          onClick={handleSaveNotes}
                          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
                        >
                          Simpan
                        </button>
                      </div>
                    )}
                  </div>
                  {editingNotes ? (
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      placeholder="Tambahkan catatan untuk laporan ini..."
                    />
                  ) : (
                    <div className="bg-white border border-gray-200 rounded-lg p-4 min-h-[120px]">
                      {notes ? (
                        <p className="whitespace-pre-wrap">{notes}</p>
                      ) : (
                        <p className="text-gray-500 italic">Tidak ada catatan</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  report.archived ? 'bg-gray-100 text-gray-800' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                <Archive className="w-4 h-4 mr-1" />
                {report.archived ? 'Diarsipkan' : 'Aktif'}
              </span>
              <span className="text-sm text-gray-500">
                Dibuat: {new Date(report.createdAt).toLocaleDateString('id-ID')}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => (report.archived ? onUnarchive(report.id) : onArchive(report.id))}
                className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
                  report.archived
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-orange-600 text-white hover:bg-orange-700'
                }`}
              >
                <Archive className="w-4 h-4" />
                {report.archived ? 'Aktifkan Kembali' : 'Arsipkan'}
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// components/charts/owner/BulkActionModal.tsx

'use client';

import { useState } from 'react';
import { X, CheckSquare, AlertCircle } from 'lucide-react';

interface BulkActionsModalProps {
  selectedCount: number;
  onClose: () => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
}

export default function BulkActionsModal({
  selectedCount,
  onClose,
  onApprove,
  onReject,
}: BulkActionsModalProps) {
  const [action, setAction] = useState<'approve' | 'reject'>('approve');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (action === 'reject' && !reason.trim()) {
      alert('Mohon berikan alasan penolakan');
      return;
    }

    setLoading(true);
    try {
      if (action === 'approve') {
        await onApprove();
      } else {
        await onReject(reason);
      }
    } catch (error) {
      console.error('Error processing bulk action:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg">
              <CheckSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Aksi Bulk</h2>
              <p className="text-sm text-gray-600">{selectedCount} pembayaran terpilih</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">
                  Anda akan memproses {selectedCount} pembayaran sekaligus
                </p>
                <p className="text-xs text-yellow-700 mt-1">
                  Pastikan Anda telah memverifikasi semua pembayaran yang dipilih
                </p>
              </div>
            </div>
          </div>

          {/* Action Selection */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Pilih Aksi</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setAction('approve')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    action === 'approve'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`p-2 rounded-full ${action === 'approve' ? 'bg-green-100' : 'bg-gray-100'}`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center ${action === 'approve' ? 'bg-green-600' : 'bg-gray-400'}`}
                      >
                        <span className="text-white font-bold">✓</span>
                      </div>
                    </div>
                    <span
                      className={`font-medium ${action === 'approve' ? 'text-green-700' : 'text-gray-700'}`}
                    >
                      Setujui Semua
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => setAction('reject')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    action === 'reject'
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`p-2 rounded-full ${action === 'reject' ? 'bg-red-100' : 'bg-gray-100'}`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center ${action === 'reject' ? 'bg-red-600' : 'bg-gray-400'}`}
                      >
                        <span className="text-white font-bold">✗</span>
                      </div>
                    </div>
                    <span
                      className={`font-medium ${action === 'reject' ? 'text-red-700' : 'text-gray-700'}`}
                    >
                      Tolak Semua
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Rejection Reason */}
            {action === 'reject' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alasan Penolakan
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows={3}
                  placeholder="Berikan alasan penolakan untuk semua pembayaran yang dipilih..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Alasan ini akan diterapkan ke semua pembayaran yang ditolak
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
            disabled={loading}
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || (action === 'reject' && !reason.trim())}
            className={`px-4 py-2 text-white rounded-lg font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 ${
              action === 'approve'
                ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
                : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
            }`}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Memproses...</span>
              </div>
            ) : action === 'approve' ? (
              `Setujui ${selectedCount} Pembayaran`
            ) : (
              `Tolak ${selectedCount} Pembayaran`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

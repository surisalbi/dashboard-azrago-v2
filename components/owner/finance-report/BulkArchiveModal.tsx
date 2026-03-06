// components/owner/finance-report/BulkArchiveModal.tsx

'use client';

import { useState } from 'react';
import { X, Archive, CheckCircle, AlertCircle } from 'lucide-react';

interface BulkArchiveModalProps {
  selectedCount: number;
  onClose: () => void;
  onArchive: () => void;
  onUnarchive: () => void;
}

export default function BulkArchiveModal({
  selectedCount,
  onClose,
  onArchive,
  onUnarchive,
}: BulkArchiveModalProps) {
  const [action, setAction] = useState<'archive' | 'unarchive'>('archive');
  const [confirmation, setConfirmation] = useState('');

  const handleSubmit = () => {
    if (confirmation.toLowerCase() !== 'ya') {
      alert('Ketik "YA" untuk konfirmasi');
      return;
    }

    if (action === 'archive') {
      onArchive();
    } else {
      onUnarchive();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Archive className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Aksi Bulk</h2>
                <p className="text-gray-500 text-sm">{selectedCount} laporan terpilih</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Action Selection */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Pilih Aksi</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAction('archive')}
                className={`p-4 border-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                  action === 'archive'
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Archive
                  className={`w-8 h-8 mb-2 ${action === 'archive' ? 'text-orange-600' : 'text-gray-400'}`}
                />
                <span className="font-medium">Arsipkan</span>
                <span className="text-sm text-gray-500 mt-1">Sembunyikan dari daftar aktif</span>
              </button>
              <button
                onClick={() => setAction('unarchive')}
                className={`p-4 border-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                  action === 'unarchive'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <CheckCircle
                  className={`w-8 h-8 mb-2 ${action === 'unarchive' ? 'text-blue-600' : 'text-gray-400'}`}
                />
                <span className="font-medium">Aktifkan</span>
                <span className="text-sm text-gray-500 mt-1">Tampilkan di daftar aktif</span>
              </button>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">Konfirmasi Aksi</p>
                <p className="text-yellow-700 text-sm mt-1">
                  Anda akan {action === 'archive' ? 'mengarsipkan' : 'mengaktifkan'} {selectedCount}{' '}
                  laporan. Tindakan ini dapat dibalik kapan saja.
                </p>
              </div>
            </div>
          </div>

          {/* Confirmation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ketik "YA" untuk konfirmasi
            </label>
            <input
              type="text"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="YA"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={confirmation.toLowerCase() !== 'ya'}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
              action === 'archive'
                ? 'bg-orange-600 hover:bg-orange-700'
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Archive className="w-4 h-4" />
            {action === 'archive' ? 'Arsipkan Sekarang' : 'Aktifkan Sekarang'}
          </button>
        </div>
      </div>
    </div>
  );
}

// app/dashboard/consultant/rundown/RundownViewModal.tsx

'use client';

import { X, Clock, Calendar, Building2, User, Lock, Unlock, FileText } from 'lucide-react';

type RundownViewModalProps = {
  open: boolean;
  onClose: () => void;
  data: {
    id: string;
    title?: string;
    daysCount: number;
    isLocked: boolean;
    createdAt: string;
    inquiry: {
      companyName?: string;
      picName: string;
      finalStatus: 'DEAL' | 'HOLD' | 'LOSS' | 'EXPIRED';
    };
  } | null;
};

const statusConfig = {
  DEAL: 'bg-emerald-100 text-emerald-700',
  HOLD: 'bg-amber-100 text-amber-700',
  LOSS: 'bg-rose-100 text-rose-700',
  EXPIRED: 'bg-slate-100 text-slate-600',
};

export default function RundownViewModal({ open, onClose, data }: RundownViewModalProps) {
  if (!open || !data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              Detail Rundown
            </h2>
            <p className="text-sm text-slate-500 mt-1">Informasi lengkap rundown perjalanan</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-5">
          {/* Status */}
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[data.inquiry.finalStatus]}`}
            >
              {data.inquiry.finalStatus}
            </span>

            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                data.isLocked ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}
            >
              {data.isLocked ? (
                <>
                  <Lock className="w-3 h-3" /> Locked
                </>
              ) : (
                <>
                  <Unlock className="w-3 h-3" /> Editable
                </>
              )}
            </span>
          </div>

          {/* Client Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                Client
              </p>
              <p className="font-semibold text-slate-900">{data.inquiry.companyName || '-'}</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                PIC
              </p>
              <p className="font-semibold text-slate-900">{data.inquiry.picName}</p>
            </div>
          </div>

          {/* Title */}
          <div>
            <p className="text-xs text-slate-500 mb-1">Title Rundown</p>
            <p className="font-medium text-slate-900">
              {data.title || <span className="italic text-slate-400">Tidak ada title</span>}
            </p>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Durasi
              </p>
              <p className="font-bold text-slate-900">{data.daysCount} hari</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Dibuat
              </p>
              <p className="font-medium text-slate-900 text-sm">
                {new Date(data.createdAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-medium transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

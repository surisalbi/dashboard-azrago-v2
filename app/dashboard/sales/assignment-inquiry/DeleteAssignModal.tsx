// app/dashboard/sales/assignment-inquiry/DeleteAssignModal.tsx

'use client';

interface DeleteAssignModalProps {
  data: {
    lead?: {
      companyName?: string;
    };
  };
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteAssignModal({ data, onClose, onConfirm }: DeleteAssignModalProps) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-sm w-full">
        <h2 className="text-lg font-semibold text-gray-800">Hapus Assignment?</h2>
        <p className="text-sm text-gray-600 mt-2">
          Anda yakin ingin menghapus assignment untuk{' '}
          <span className="font-medium">{data.lead?.companyName}</span>?
        </p>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

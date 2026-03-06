// components/modals/DeleteLeadModal.tsx

'use client';

interface DeleteLeadModalProps {
  data: any;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteLeadModal({ data, onClose, onConfirm }: DeleteLeadModalProps) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-sm p-6 shadow-lg animate-in fade-in zoom-in">
        <h2 className="text-lg font-semibold text-red-600">Hapus Lead</h2>

        <p className="text-sm text-gray-600 mt-2">
          Data yang dihapus tidak dapat dikembalikan. Yakin ingin melanjutkan?
        </p>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">
            Batal
          </button>

          <button onClick={onConfirm} className="px-4 py-2 bg-red-600 text-white rounded">
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

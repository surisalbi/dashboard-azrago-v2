'use client';

export default function DeleteHotelModal({
  visible,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in">
        <h2 className="text-lg font-bold text-red-600">Konfirmasi Hapus</h2>

        <p className="text-gray-700">
          Yakin ingin menghapus hotel ini? Tindakan ini tidak dapat dibatalkan.
        </p>

        <div className="flex justify-end gap-3 pt-2">
          <button className="px-4 py-2 rounded-lg border hover:bg-gray-100" onClick={onClose}>
            Batal
          </button>

          <button
            onClick={onConfirm}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

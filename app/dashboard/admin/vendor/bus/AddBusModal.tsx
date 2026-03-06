// app/dashboard/admin/vendor/bus/AddBusModal.tsx
'use client';

import { useEffect, useState } from 'react';

export default function AddBusModal({ visible, onClose, loc, onSaved }: any) {
  const [locId, setLocId] = useState<number | null>(null);
  const [form, setForm] = useState({
    provider: '',
    seatCount: '',
    pricePerDay: '',
    contact: '',
  });

  useEffect(() => {
    if (!visible) return;

    fetch('/api/locations')
      .then((res) => res.json())
      .then((locations) => {
        const found = locations.find((l: any) => l.name === loc);
        setLocId(found?.id ?? null);
      });
  }, [visible, loc]);

  const submit = async () => {
    await fetch('/api/admin/bus', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        city: loc,
        locationId: locId,
      }),
    });

    onSaved();
    onClose();
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in">
        <h2 className="text-xl font-bold">Tambah Bus</h2>

        <input
          className="border p-2 rounded w-full"
          placeholder="Provider"
          onChange={(e) => setForm({ ...form, provider: e.target.value })}
        />

        <input
          className="border p-2 rounded w-full"
          placeholder="Jumlah Kursi"
          onChange={(e) => setForm({ ...form, seatCount: e.target.value })}
        />

        <input className="border p-2 rounded w-full bg-gray-100" value={loc} disabled />

        <input
          className="border p-2 rounded w-full"
          placeholder="Harga Per Hari"
          onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })}
        />

        <input
          className="border p-2 rounded w-full"
          placeholder="Kontak"
          onChange={(e) => setForm({ ...form, contact: e.target.value })}
        />

        <div className="flex justify-end gap-3 pt-2">
          <button className="px-4 py-2 rounded-lg border hover:bg-gray-100" onClick={onClose}>
            Batal
          </button>

          <button
            onClick={submit}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}

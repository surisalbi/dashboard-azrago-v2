// app/dashboard/admin/vendor/bus/EditBusModal.tsx
'use client';

import { useEffect, useState } from 'react';

export default function EditBusModal({ visible, onClose, busId, loc, onSaved }: any) {
  const [locId, setLocId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    provider: '',
    seatCount: '',
    pricePerDay: '',
    contact: '',
  });

  useEffect(() => {
    if (!visible || !busId) return;

    setLoading(true);

    fetch(`/api/admin/bus/${busId}`)
      .then(async (res) => {
        if (!res.ok) {
          console.error('Error fetch bus:', await res.text());
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;

        setForm({
          provider: data.provider ?? '',
          seatCount: data.seatCount ?? '',
          pricePerDay: data.pricePerDay ?? '',
          contact: data.contact ?? '',
        });
      });

    fetch('/api/locations')
      .then((res) => res.json())
      .then((locations) => {
        const found = locations.find((l: any) => l.name === loc);
        setLocId(found?.id ?? null);
      })
      .finally(() => setLoading(false));
  }, [visible, busId, loc]);

  const save = async () => {
    await fetch(`/api/admin/bus/${busId}`, {
      method: 'PUT',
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
        <h2 className="text-xl font-bold">Edit Bus</h2>

        {loading ? (
          <p className="text-gray-500 text-center py-4">Memuat data...</p>
        ) : (
          <>
            <input
              className="border p-2 rounded w-full"
              placeholder="Provider"
              value={form.provider}
              onChange={(e) => setForm({ ...form, provider: e.target.value })}
            />

            <input
              className="border p-2 rounded w-full"
              placeholder="Jumlah Kursi"
              value={form.seatCount}
              onChange={(e) => setForm({ ...form, seatCount: e.target.value })}
            />

            <input className="border p-2 rounded w-full bg-gray-100" value={loc} disabled />

            <input
              className="border p-2 rounded w-full"
              placeholder="Harga Per Hari"
              value={form.pricePerDay}
              onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })}
            />

            <input
              className="border p-2 rounded w-full"
              placeholder="Kontak"
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
            />

            <div className="flex justify-end gap-3 pt-2">
              <button className="px-4 py-2 rounded-lg border hover:bg-gray-100" onClick={onClose}>
                Batal
              </button>

              <button
                onClick={save}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Simpan Perubahan
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

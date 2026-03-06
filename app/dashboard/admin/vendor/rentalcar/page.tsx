// app/dashboard/admin/vendor/rentalcar/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import AddRentalModal from './AddRentalModal';
import EditRentalModal from './EditRentalModal';
import DeleteRentalModal from './DeleteRentalModal';

export default function RentalCarListPage() {
  const router = useRouter();
  const params = useSearchParams();
  const loc = params.get('loc') || 'Semua Lokasi';

  const [cars, setCars] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/admin/rentalcar?loc=${encodeURIComponent(loc)}`);
      if (!res.ok) {
        console.error('Failed to load rental cars');
        setCars([]);
        return;
      }
      const data = await res.json();
      setCars(data);
    }
    load();
  }, [loc]);

  const filtered = cars.filter(
    (c) =>
      c.brand.toLowerCase().includes(search.toLowerCase()) ||
      (c.model || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-screen bg-gray-100">
      <ScrollArea className="flex-1 p-6">
        {/* HEADER ACTIONS */}
        <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
          <button
            onClick={() => router.push('/dashboard/admin/vendor')}
            className="text-sm px-4 py-2 rounded-lg border bg-white hover:bg-gray-100 w-full md:w-auto"
          >
            ← Kembali
          </button>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari mobil..."
              className="border rounded-lg px-3 py-2 text-sm bg-white w-full md:w-60"
            />

            <button
              onClick={() => setShowAdd(true)}
              className="text-sm px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-full md:w-auto"
            >
              Tambah Mobil
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">Lokasi: {loc}</p>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Brand</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Model</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Harga / Hari</th>
                <th className="text-center px-4 py-3 font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-500 italic">
                    Tidak ada data mobil.
                  </td>
                </tr>
              )}

              {filtered.map((c) => (
                <tr key={c.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium">{c.brand}</td>
                  <td className="px-4 py-3">{c.model}</td>
                  <td className="px-4 py-3">Rp {c.pricePerDay?.toLocaleString()}</td>

                  <td className="px-4 py-3 flex items-center justify-center gap-2">
                    <button
                      onClick={() => {
                        setEditId(c.id);
                        setShowEdit(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteId(c.id)}
                      className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARDS */}
        <div className="md:hidden grid grid-cols-1 gap-4">
          {filtered.length === 0 && (
            <p className="text-center py-6 text-gray-500 italic">Tidak ada data mobil.</p>
          )}

          {filtered.map((c) => (
            <div key={c.id} className="border rounded-xl bg-white p-4 shadow-sm">
              <p className="text-base font-semibold">{c.brand}</p>
              <p className="text-sm text-gray-600">Model: {c.model}</p>
              <p className="text-sm text-gray-600">
                Harga / Hari: Rp {c.pricePerDay?.toLocaleString()}
              </p>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setEditId(c.id);
                    setShowEdit(true);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => setDeleteId(c.id)}
                  className="flex-1 px-3 py-2 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* MODALS */}
        <AddRentalModal
          visible={showAdd}
          loc={loc}
          onClose={() => setShowAdd(false)}
          onSaved={() => location.reload()}
        />

        <EditRentalModal
          visible={showEdit}
          carId={editId}
          loc={loc}
          onClose={() => setShowEdit(false)}
          onSaved={() => location.reload()}
        />

        <DeleteRentalModal
          visible={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={async () => {
            await fetch(`/api/admin/rentalcar/${deleteId}`, { method: 'DELETE' });
            setDeleteId(null);
            location.reload();
          }}
        />
      </ScrollArea>
    </div>
  );
}

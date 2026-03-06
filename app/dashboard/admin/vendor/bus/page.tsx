// app/dashboard/admin/vendor/bus/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import AddBusModal from './AddBusModal';
import EditBusModal from './EditBusModal';
import DeleteBusModal from './DeleteBusModal';

export default function BusListPage() {
  const router = useRouter();
  const params = useSearchParams();
  const loc = params.get('loc') || 'Semua Lokasi';

  const [buses, setBuses] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/admin/bus?loc=${encodeURIComponent(loc)}`);
      if (!res.ok) {
        console.error('Failed to load buses');
        setBuses([]);
        return;
      }
      const data = await res.json();
      setBuses(data);
    }
    load();
  }, [loc]);

  const filtered = buses.filter(
    (b) =>
      b.provider.toLowerCase().includes(search.toLowerCase()) ||
      (b.city || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-screen bg-gray-100">
      <ScrollArea className="flex-1 p-6">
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
              placeholder="Cari bus..."
              className="border rounded-lg px-3 py-2 text-sm bg-white w-full md:w-60"
            />

            <button
              onClick={() => setShowAdd(true)}
              className="text-sm px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-full md:w-auto"
            >
              Tambah Bus
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">Lokasi: {loc}</p>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Provider</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Kursi</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Harga / Hari</th>
                <th className="text-center px-4 py-3 font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-500 italic">
                    Tidak ada data bus.
                  </td>
                </tr>
              )}

              {filtered.map((b) => (
                <tr key={b.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium">{b.provider}</td>
                  <td className="px-4 py-3">{b.seatCount}</td>
                  <td className="px-4 py-3">Rp {b.pricePerDay?.toLocaleString()}</td>

                  <td className="px-4 py-3 flex items-center justify-center gap-2">
                    <button
                      onClick={() => {
                        setEditId(b.id);
                        setShowEdit(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteId(b.id)}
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

        {/* Mobile Cards */}
        <div className="md:hidden grid grid-cols-1 gap-4">
          {filtered.length === 0 && (
            <p className="text-center py-6 text-gray-500 italic">Tidak ada data bus.</p>
          )}

          {filtered.map((b) => (
            <div key={b.id} className="border rounded-xl bg-white p-4 shadow-sm">
              <p className="text-base font-semibold">{b.provider}</p>
              <p className="text-sm text-gray-600">Kursi: {b.seatCount}</p>
              <p className="text-sm text-gray-600">
                Harga / Hari: Rp {b.pricePerDay?.toLocaleString()}
              </p>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setEditId(b.id);
                    setShowEdit(true);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => setDeleteId(b.id)}
                  className="flex-1 px-3 py-2 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        <AddBusModal
          visible={showAdd}
          loc={loc}
          onClose={() => setShowAdd(false)}
          onSaved={() => location.reload()}
        />

        <EditBusModal
          visible={showEdit}
          busId={editId}
          loc={loc}
          onClose={() => setShowEdit(false)}
          onSaved={() => location.reload()}
        />

        <DeleteBusModal
          visible={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={async () => {
            await fetch(`/api/admin/bus/${deleteId}`, { method: 'DELETE' });
            setDeleteId(null);
            location.reload();
          }}
        />
      </ScrollArea>
    </div>
  );
}

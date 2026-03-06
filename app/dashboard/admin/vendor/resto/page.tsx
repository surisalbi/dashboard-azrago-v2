// app/dashboard/admin/vendor/resto/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import AddRestoModal from './AddRestoModal';
import EditRestoModal from './EditRestoModal';
import DeleteRestoModal from './DeleteRestoModal';

export default function RestoListPage() {
  const router = useRouter();
  const params = useSearchParams();
  const loc = params.get('loc') || 'Semua Lokasi';

  const [restos, setRestos] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/admin/resto?loc=${encodeURIComponent(loc)}`);
      if (!res.ok) {
        console.error('Failed to load restos');
        setRestos([]);
        return;
      }
      const data = await res.json();
      setRestos(data);
    }
    load();
  }, [loc]);

  const filtered = restos.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.address || '').toLowerCase().includes(search.toLowerCase())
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
              placeholder="Cari restoran..."
              className="border rounded-lg px-3 py-2 text-sm bg-white w-full md:w-60"
            />

            <button
              onClick={() => setShowAdd(true)}
              className="text-sm px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-full md:w-auto"
            >
              Tambah Restoran
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">Lokasi: {loc}</p>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Nama</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Alamat</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Harga</th>
                <th className="text-center px-4 py-3 font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-500 italic">
                    Tidak ada data restoran.
                  </td>
                </tr>
              )}

              {filtered.map((r) => (
                <tr key={r.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3">{r.address}</td>
                  <td className="px-4 py-3">Rp {r.price?.toLocaleString()}</td>

                  <td className="px-4 py-3 flex items-center justify-center gap-2">
                    <button
                      onClick={() => {
                        setEditId(r.id);
                        setShowEdit(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteId(r.id)}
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
            <p className="text-center py-6 text-gray-500 italic">Tidak ada data restoran.</p>
          )}

          {filtered.map((r) => (
            <div key={r.id} className="border rounded-xl bg-white p-4 shadow-sm">
              <p className="text-base font-semibold">{r.name}</p>
              <p className="text-sm text-gray-600">Alamat: {r.address}</p>
              <p className="text-sm text-gray-600">Harga: Rp {r.price?.toLocaleString()}</p>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setEditId(r.id);
                    setShowEdit(true);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => setDeleteId(r.id)}
                  className="flex-1 px-3 py-2 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        <AddRestoModal
          visible={showAdd}
          loc={loc}
          onClose={() => setShowAdd(false)}
          onSaved={() => location.reload()}
        />

        <EditRestoModal
          visible={showEdit}
          restoId={editId}
          loc={loc}
          onClose={() => setShowEdit(false)}
          onSaved={() => location.reload()}
        />

        <DeleteRestoModal
          visible={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={async () => {
            await fetch(`/api/admin/resto/${deleteId}`, { method: 'DELETE' });
            setDeleteId(null);
            location.reload();
          }}
        />
      </ScrollArea>
    </div>
  );
}

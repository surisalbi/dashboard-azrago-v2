// app/dashboard/admin/vendor/touristspot/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import AddTourModal from './AddTourModal';
import EditTourModal from './EditTourModal';
import DeleteTourModal from './DeleteTourModal';

export default function TouristSpotListPage() {
  const router = useRouter();
  const params = useSearchParams();
  const loc = params.get('loc') || 'Semua Lokasi';

  const [spots, setSpots] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/admin/touristspot?loc=${encodeURIComponent(loc)}`);
      if (!res.ok) {
        console.error('Failed to load tourist spots');
        setSpots([]);
        return;
      }
      const data = await res.json();
      setSpots(data);
    }
    load();
  }, [loc]);

  const filtered = spots.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.address && s.address.toLowerCase().includes(search.toLowerCase())) // ==================== PERBAIKAN 1: Search juga di alamat ====================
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
              placeholder="Cari nama atau alamat wisata..." // ==================== PERBAIKAN 2: Placeholder ====================
              className="border rounded-lg px-3 py-2 text-sm bg-white w-full md:w-60"
            />

            <button
              onClick={() => setShowAdd(true)}
              className="text-sm px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-full md:w-auto"
            >
              Tambah Wisata
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">Lokasi: {loc}</p>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Nama Wisata</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Lokasi/Alamat</th>
                {/* ==================== PERBAIKAN 3: Tambah kolom alamat ==================== */}
                <th className="text-left px-4 py-3 font-medium text-gray-700">Harga Tiket</th>
                <th className="text-center px-4 py-3 font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-500 italic">
                    {' '}
                    {/* ==================== PERBAIKAN 4: Colspan 4 ==================== */}
                    Tidak ada data tempat wisata.
                  </td>
                </tr>
              )}

              {filtered.map((s) => (
                <tr key={s.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium">{s.name}</td>

                  {/* ==================== PERBAIKAN 5: Tampilkan alamat ==================== */}
                  <td className="px-4 py-3 text-gray-600">
                    {s.address ? (
                      <span className="line-clamp-1" title={s.address}>
                        {s.address}
                      </span>
                    ) : (
                      <span className="text-gray-400 italic">Tidak ada alamat</span>
                    )}
                  </td>
                  {/* ==================== AKHIR PERBAIKAN 5 ==================== */}

                  <td className="px-4 py-3">Rp {s.ticket?.toLocaleString()}</td>

                  <td className="px-4 py-3 flex items-center justify-center gap-2">
                    <button
                      onClick={() => {
                        setEditId(s.id);
                        setShowEdit(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteId(s.id)}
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
            <p className="text-center py-6 text-gray-500 italic">Tidak ada data tempat wisata.</p>
          )}

          {filtered.map((s) => (
            <div key={s.id} className="border rounded-xl bg-white p-4 shadow-sm">
              <p className="text-base font-semibold">{s.name}</p>

              {/* ==================== PERBAIKAN 6: Tampilkan alamat di mobile ==================== */}
              <p className="text-sm text-gray-600 mt-1">
                <span className="font-medium">Lokasi:</span>{' '}
                {s.address ? (
                  <span className="line-clamp-2">{s.address}</span>
                ) : (
                  <span className="text-gray-400 italic">Tidak ada alamat</span>
                )}
              </p>
              {/* ==================== AKHIR PERBAIKAN 6 ==================== */}

              <p className="text-sm text-gray-600 mt-1">
                <span className="font-medium">Harga Tiket:</span> Rp {s.ticket?.toLocaleString()}
              </p>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setEditId(s.id);
                    setShowEdit(true);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => setDeleteId(s.id)}
                  className="flex-1 px-3 py-2 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* MODALS */}
        <AddTourModal
          visible={showAdd}
          loc={loc}
          onClose={() => setShowAdd(false)}
          onSaved={() => {
            // ==================== PERBAIKAN 7: Refresh data tanpa reload page ====================
            async function refreshData() {
              const res = await fetch(`/api/admin/touristspot?loc=${encodeURIComponent(loc)}`);
              if (res.ok) {
                const data = await res.json();
                setSpots(data);
              }
            }
            refreshData();
          }}
        />

        <EditTourModal
          visible={showEdit}
          tourId={editId}
          loc={loc}
          onClose={() => setShowEdit(false)}
          onSaved={() => {
            // ==================== PERBAIKAN 8: Refresh data tanpa reload page ====================
            async function refreshData() {
              const res = await fetch(`/api/admin/touristspot?loc=${encodeURIComponent(loc)}`);
              if (res.ok) {
                const data = await res.json();
                setSpots(data);
              }
            }
            refreshData();
          }}
        />

        <DeleteTourModal
          visible={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={async () => {
            await fetch(`/api/admin/touristspot/${deleteId}`, { method: 'DELETE' });
            setDeleteId(null);
            // ==================== PERBAIKAN 9: Refresh data tanpa reload page ====================
            const res = await fetch(`/api/admin/touristspot?loc=${encodeURIComponent(loc)}`);
            if (res.ok) {
              const data = await res.json();
              setSpots(data);
            }
          }}
        />
      </ScrollArea>
    </div>
  );
}

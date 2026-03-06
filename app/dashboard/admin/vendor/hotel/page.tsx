// Updated responsive version with mobile cards and improved action bar

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import AddHotelModal from './AddHotelModal';
import EditHotelModal from './EditHotelModal';
import DeleteHotelModal from './DeleteHotelModal';

export default function HotelListPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const loc = params.get('loc') || 'Semua Lokasi';
  const [hotels, setHotels] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/admin/hotel?loc=${loc}`);
      const data = await res.json();
      setHotels(data);
    }
    load();
  }, [loc]);

  const filtered = hotels.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      (h.address || '').toLowerCase().includes(search.toLowerCase()) ||
      (h.city || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-screen bg-gray-100">
      <ScrollArea className="flex-1 p-4 md:p-6">
        {/* ACTION BAR */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-6">
          <button
            onClick={() => router.push('/dashboard/admin/vendor')}
            className="text-sm px-4 py-2 rounded-lg border bg-white hover:bg-gray-100 w-full md:w-auto"
          >
            ← Kembali
          </button>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari hotel..."
              className="border rounded-lg px-3 py-2 text-sm bg-white w-full sm:w-60"
            />

            <button
              onClick={() => setShowAddModal(true)}
              className="text-sm px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-full sm:w-auto"
            >
              Tambah Hotel
            </button>
          </div>
        </div>

        {/* LOCATION INFO */}
        <p className="text-sm text-gray-600 mb-4">Lokasi: {loc}</p>

        {/* MOBILE: CARD LIST */}
        <div className="md:hidden flex flex-col gap-4">
          {filtered.length === 0 && (
            <p className="text-center text-gray-500 italic py-6">Tidak ada data hotel.</p>
          )}

          {filtered.map((h) => (
            <div key={h.id} className="bg-white rounded-xl shadow border p-4 flex flex-col gap-2">
              <h3 className="text-lg font-semibold">{h.name}</h3>
              <p className="text-sm text-gray-600">{h.address}</p>
              <p className="text-sm text-gray-600">{h.city}</p>
              <p className="text-sm font-medium mt-2">Rp {h.price?.toLocaleString()}</p>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => {
                    setSelectedHotelId(h.id);
                    setShowEditModal(true);
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-yellow-500 text-white text-sm hover:bg-yellow-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => setDeleteId(h.id)}
                  className="flex-1 px-3 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* DESKTOP: TABLE */}
        <div className="hidden md:block overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Nama Hotel</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Alamat</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Kota</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Harga</th>
                <th className="text-center px-4 py-3 font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-500 italic">
                    Tidak ada data hotel.
                  </td>
                </tr>
              )}

              {filtered.map((h) => (
                <tr key={h.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium">{h.name}</td>
                  <td className="px-4 py-3">{h.address}</td>
                  <td className="px-4 py-3">{h.city}</td>
                  <td className="px-4 py-3">Rp {h.price?.toLocaleString()}</td>

                  <td className="px-4 py-3 flex items-center justify-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedHotelId(h.id);
                        setShowEditModal(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-yellow-500 text-white text-xs hover:bg-yellow-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteId(h.id)}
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

        {/* MODAL HANDLERS */}
        <AddHotelModal
          visible={showAddModal}
          loc={loc}
          onClose={() => setShowAddModal(false)}
          onSaved={() => location.reload()}
        />

        <EditHotelModal
          visible={showEditModal}
          hotelId={selectedHotelId}
          loc={loc}
          onClose={() => setShowEditModal(false)}
          onSaved={() => location.reload()}
        />

        <DeleteHotelModal
          visible={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={async () => {
            await fetch(`/api/admin/hotel/${deleteId}`, { method: 'DELETE' });
            setDeleteId(null);
            location.reload();
          }}
        />
      </ScrollArea>
    </div>
  );
}

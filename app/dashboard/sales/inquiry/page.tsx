// app/dashboard/sales/inquiry/page.tsx

'use client';

import { useEffect, useState, ChangeEvent, useCallback } from 'react';
import { Search, Plus, Pencil, Trash, Phone, ArrowLeftCircle, Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import AddInquiryModal from './AddInquiryModal';
import ViewInquiryModal from './ViewInquiryModal';
import EditInquiryModal from './EditInquiryModal';
import DeleteInquiryModal from './DeleteInquiryModal';

// Import types dari file terpisah
import { Inquiry } from '@/types/data';

// Define payload types for API calls
interface InquiryPayload {
  [key: string]: any;
}

export default function InquiryPage() {
  const router = useRouter();

  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [filterLeadStatus, setFilterLeadStatus] = useState<string>('ALL');
  const [filterInquiryStatus, setFilterInquiryStatus] = useState<string>('ALL');
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [showEdit, setShowEdit] = useState<Inquiry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Inquiry | null>(null);
  const [showView, setShowView] = useState<Inquiry | null>(null);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  // Memoized function untuk load data
  const loadInquiries = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch('/api/sales/inquiry', {
        credentials: 'include',
        cache: 'no-store', // Hindari cache stale
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa. Silakan login kembali.');
        router.push('/login');
        return;
      }

      const data: Inquiry[] = await res.json();

      if (Array.isArray(data)) {
        setInquiries(data);
      } else {
        toast.error('Format response tidak sesuai.');
      }
    } catch (err) {
      toast.error('Gagal memuat data inquiry.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Load data saat pertama kali render
  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  // Filter data berdasarkan search dan filter
  const searched = inquiries.filter((inq) => {
    const s = search.toLowerCase();
    const matchSearch =
      (inq.companyName ?? '').toLowerCase().includes(s) ||
      inq.picName.toLowerCase().includes(s) ||
      (inq.contact ?? '').toLowerCase().includes(s) ||
      (inq.location ?? '').toLowerCase().includes(s) ||
      (inq.destinations ?? '').toLowerCase().includes(s);

    const matchLeadStatus = filterLeadStatus === 'ALL' || inq.lead?.leadStatus === filterLeadStatus;
    const matchInquiryStatus =
      filterInquiryStatus === 'ALL' || inq.lead?.finalStatus === filterInquiryStatus;

    return matchSearch && matchLeadStatus && matchInquiryStatus;
  });

  // Status color functions
  const leadStatusColor = (status?: string | null): string => {
    switch (status) {
      case 'HOT':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'WARM':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'COLD':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const inquiryStatusColor = (status?: string | null): string => {
    switch (status) {
      case 'DEAL':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'LOSS':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'HOLD':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-700 border-gray-300';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-300';
    }
  };

  // CRUD Operations tanpa reload
  const addInquiry = async (data: InquiryPayload): Promise<void> => {
    try {
      const res = await fetch('/api/sales/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa. Silakan login kembali.');
        router.push('/login');
        return;
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Gagal menambah inquiry');
      }

      const newItem: Inquiry = await res.json();

      // Update state langsung tanpa reload
      setInquiries((prev) => [newItem, ...prev]);

      toast.success('Data inquiry berhasil ditambah');
      setShowAdd(false); // Tutup modal
    } catch (err: any) {
      toast.error(err.message || 'Gagal menambah inquiry');
      console.error(err);
    }
  };

  const updateInquiry = async (updated: InquiryPayload): Promise<void> => {
    try {
      const res = await fetch(`/api/sales/inquiry/${updated.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
        credentials: 'include',
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa. Silakan login kembali.');
        router.push('/login');
        return;
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Gagal update inquiry');
      }

      const result: Inquiry = await res.json();

      // Update state langsung tanpa reload
      setInquiries((prev) => prev.map((p) => (p.id === result.id ? result : p)));

      toast.success('Inquiry berhasil diperbarui');
      setShowEdit(null); // Tutup modal
    } catch (err: any) {
      toast.error(err.message || 'Gagal update inquiry');
      console.error(err);
    }
  };

  const deleteInquiry = async (): Promise<void> => {
    if (!deleteTarget) return;

    try {
      const res = await fetch(`/api/sales/inquiry/${deleteTarget.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa. Silakan login kembali.');
        router.push('/login');
        return;
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Gagal hapus inquiry');
      }

      // Update state langsung tanpa reload
      setInquiries((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);

      toast.success('Inquiry berhasil dihapus');
    } catch (err: any) {
      toast.error(err.message || 'Gagal menghapus inquiry');
      console.error(err);
    }
  };

  // Helper function untuk format requirements
  const formatRequirements = (inq: Inquiry): string => {
    const items: string[] = [];

    if (inq.hotelTypes && inq.hotelTypes.length > 0) {
      items.push(`${inq.hotelTypes.length} Hotel`);
    }
    if (inq.busTypes && inq.busTypes.length > 0) {
      items.push(`${inq.busTypes.length} Bus`);
    }
    if (inq.carTypes && inq.carTypes.length > 0) {
      items.push(`${inq.carTypes.length} Mobil`);
    }
    if (inq.restoTypes && inq.restoTypes.length > 0) {
      items.push(`${inq.restoTypes.length} Resto`);
    }
    if (inq.touristSpotsTypes && inq.touristSpotsTypes.length > 0) {
      items.push(`${inq.touristSpotsTypes.length} Wisata`);
    }

    return items.length > 0 ? items.join(', ') : '-';
  };

  // Event handlers
  const handleFilterLeadStatusChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    setFilterLeadStatus(e.target.value);
  };

  const handleFilterInquiryStatusChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    setFilterInquiryStatus(e.target.value);
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearch(e.target.value);
  };

  // Refresh data manual jika diperlukan
  const handleRefresh = () => {
    loadInquiries();
    toast.info('Data diperbarui');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600 text-sm font-medium tracking-wide">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition"
            aria-label="Kembali"
          >
            <ArrowLeftCircle className="w-5 h-5" />
            <span className="font-medium text-base md:text-lg">Kembali</span>
          </button>

          <div className="h-6 w-px bg-gray-300"></div>

          <h1 className="text-xl md:text-2xl font-bold text-gray-900">Daftar Inquiry</h1>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search Desktop */}
          <div className="relative hidden md:block">
            <input
              type="text"
              placeholder="Cari nama / nomor / destinasi..."
              value={search}
              onChange={handleSearchChange}
              className="border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm w-64 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg shadow hover:bg-gray-200 transition text-sm font-medium whitespace-nowrap"
            aria-label="Refresh Data"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>

          {/* Add Button */}
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition text-sm font-medium whitespace-nowrap"
            aria-label="Tambah Inquiry"
          >
            <Plus size={16} /> Tambah Inquiry
          </button>
        </div>
      </div>

      {/* SEARCH & FILTERS MOBILE */}
      <div className="md:hidden space-y-3">
        <div className="relative">
          <input
            type="text"
            placeholder="Cari nama / nomor / destinasi..."
            value={search}
            onChange={handleSearchChange}
            className="border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex gap-2">
          <select
            value={filterLeadStatus}
            onChange={handleFilterLeadStatusChange}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">Semua Lead Status</option>
            <option value="HOT">HOT</option>
            <option value="WARM">WARM</option>
            <option value="COLD">COLD</option>
          </select>

          <select
            value={filterInquiryStatus}
            onChange={handleFilterInquiryStatusChange}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">Semua Status</option>
            <option value="DEAL">DEAL</option>
            <option value="HOLD">HOLD</option>
            <option value="LOSS">LOSS</option>
            <option value="EXPIRED">EXPIRED</option>
          </select>
        </div>
      </div>

      {/* FILTERS DESKTOP */}
      <div className="hidden md:flex gap-3 items-center bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <span className="text-sm font-medium text-gray-700">Filter:</span>

        <select
          value={filterLeadStatus}
          onChange={handleFilterLeadStatusChange}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="ALL">Semua Lead Status</option>
          <option value="HOT">HOT</option>
          <option value="WARM">WARM</option>
          <option value="COLD">COLD</option>
        </select>

        <select
          value={filterInquiryStatus}
          onChange={handleFilterInquiryStatusChange}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="ALL">Semua Inquiry Status</option>
          <option value="DEAL">DEAL</option>
          <option value="HOLD">HOLD</option>
          <option value="LOSS">LOSS</option>
          <option value="EXPIRED">EXPIRED</option>
        </select>

        <div className="ml-auto text-sm text-gray-600">
          Menampilkan <span className="font-semibold">{searched.length}</span> dari{' '}
          <span className="font-semibold">{inquiries.length}</span> inquiry
        </div>
      </div>

      {/* TABLE DESKTOP */}
      <div className="hidden md:block bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 text-left font-semibold">Instansi</th>
                <th className="p-4 text-left font-semibold">PIC</th>
                <th className="p-4 text-left font-semibold">Kontak</th>
                <th className="p-4 text-left font-semibold">Destinasi</th>
                <th className="p-4 text-left font-semibold">Kebutuhan</th>
                <th className="p-4 text-left font-semibold">Lead</th>
                <th className="p-4 text-left font-semibold">Status</th>
                <th className="p-4 text-left font-semibold">Dibuat</th>
                <th className="p-4 text-end font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {searched.map((inq) => (
                <tr key={inq.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 text-gray-900">{inq.companyName ?? '-'}</td>
                  <td className="p-4">
                    <div className="font-medium text-gray-900">{inq.picName}</div>
                    {inq.picPosition && (
                      <div className="text-xs text-gray-500">{inq.picPosition}</div>
                    )}
                  </td>
                  <td className="p-4 text-gray-700">{inq.contact}</td>

                  <td className="p-4 text-gray-700 max-w-xs">
                    <div className="truncate">{inq.destinations || '-'}</div>
                    {inq.pax && <div className="text-xs text-gray-500">{inq.pax} pax</div>}
                  </td>

                  <td className="p-4 text-gray-600 text-xs max-w-xs">
                    <div className="truncate" title={formatRequirements(inq)}>
                      {formatRequirements(inq)}
                    </div>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${leadStatusColor(
                        inq.lead?.leadStatus
                      )}`}
                    >
                      {inq.lead?.leadStatus ?? 'COLD'}
                    </span>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${inquiryStatusColor(
                        inq.lead?.finalStatus
                      )}`}
                    >
                      {inq.lead?.finalStatus ?? 'HOLD'}
                    </span>
                  </td>

                  <td className="p-4 text-gray-600 text-xs">
                    {new Date(inq.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>

                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition cursor-pointer"
                        onClick={() => window.open(`https://wa.me/${inq.contact}`, '_blank')}
                        title="WhatsApp"
                        aria-label={`Hubungi ${inq.picName} via WhatsApp`}
                      >
                        <Phone size={16} />
                      </button>

                      <button
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                        onClick={() => setShowView(inq)}
                        title="Lihat Detail"
                        aria-label={`Lihat detail inquiry ${inq.picName}`}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        onClick={() => setShowEdit(inq)}
                        className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition cursor-pointer"
                        title="Edit"
                        aria-label={`Edit inquiry ${inq.picName}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        onClick={() => setDeleteTarget(inq)}
                        title="Hapus"
                        aria-label={`Hapus inquiry ${inq.picName}`}
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {searched.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              <Search className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-500 font-medium">Tidak ada data ditemukan</p>
            <p className="text-gray-400 text-sm">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        )}
      </div>

      {/* MOBILE LIST */}
      <div className="grid md:hidden gap-4">
        {searched.map((inq) => (
          <div
            key={inq.id}
            className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 space-y-3 hover:shadow-md transition"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold text-gray-900">{inq.companyName ?? inq.picName}</div>
                {inq.companyName && <div className="text-sm text-gray-600">{inq.picName}</div>}
                {inq.picPosition && <div className="text-xs text-gray-500">{inq.picPosition}</div>}
              </div>

              <div className="flex flex-col gap-1 items-end">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold border ${leadStatusColor(
                    inq.lead?.leadStatus
                  )}`}
                >
                  {inq.lead?.leadStatus || 'COLD'}
                </span>

                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold border ${inquiryStatusColor(
                    inq.lead?.finalStatus
                  )}`}
                >
                  {inq.lead?.finalStatus || 'HOLD'}
                </span>
              </div>
            </div>

            <div className="text-gray-600 text-sm flex items-center gap-1">
              <Phone size={14} />
              {inq.contact}
            </div>

            <div className="text-sm text-gray-700">
              <span className="font-medium">Destinasi:</span> {inq.destinations || '-'}
              {inq.pax && <span className="text-gray-500"> • {inq.pax} pax</span>}
            </div>

            <div className="text-xs text-gray-600">
              <span className="font-medium">Kebutuhan:</span> {formatRequirements(inq)}
            </div>

            <div className="text-gray-400 text-xs">
              Dibuat:{' '}
              {new Date(inq.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-3">
              <button
                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition cursor-pointer"
                onClick={() => window.open(`https://wa.me/${inq.contact}`, '_blank')}
                aria-label={`Hubungi ${inq.picName} via WhatsApp`}
              >
                <Phone size={16} />
              </button>

              <button
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                onClick={() => setShowView(inq)}
                aria-label={`Lihat detail inquiry ${inq.picName}`}
              >
                <Eye size={16} />
              </button>

              <button
                onClick={() => setShowEdit(inq)}
                className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition cursor-pointer"
                aria-label={`Edit inquiry ${inq.picName}`}
              >
                <Pencil size={16} />
              </button>

              <button
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                onClick={() => setDeleteTarget(inq)}
                aria-label={`Hapus inquiry ${inq.picName}`}
              >
                <Trash size={16} />
              </button>
            </div>
          </div>
        ))}

        {searched.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <div className="text-gray-400 mb-2">
              <Search className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-500 font-medium">Tidak ada data ditemukan</p>
            <p className="text-gray-400 text-sm">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        )}
      </div>

      {/* MODALS */}
      {showView && <ViewInquiryModal data={showView} onClose={() => setShowView(null)} />}

      {showAdd && (
        <AddInquiryModal
          open={showAdd}
          onClose={() => setShowAdd(false)}
          onSave={async (data) => {
            await addInquiry(data);
            // Modal akan ditutup di dalam addInquiry()
          }}
        />
      )}

      {showEdit && (
        <EditInquiryModal
          data={showEdit}
          onClose={() => setShowEdit(null)}
          onSave={async (updated) => {
            await updateInquiry(updated);
            // Modal akan ditutup di dalam updateInquiry()
          }}
        />
      )}

      {deleteTarget && (
        <DeleteInquiryModal
          data={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={deleteInquiry}
        />
      )}
    </div>
  );
}

// app/dashboard/sales/assignment-inquiry/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { Search, ArrowLeftCircle, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import AssignModal from './AssignModal';
import DeleteAssignModal from './DeleteAssignModal';

interface Lead {
  companyName?: string;
  picName?: string;
  contact?: string;
}

interface Consultant {
  id: number;
  fullname: string;
  // tambahkan properti lain jika diperlukan
}

interface Inquiry {
  id: string | number;
  lead: Lead;
  // tambahkan properti lain jika diperlukan
}

interface Assignment {
  id: string | number;
  status: string;
  assignedAt?: string;
  inquiry: Inquiry;
  consultant?: Consultant;
}

export default function AssignmentInquiryPage() {
  const router = useRouter();

  // STATE
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [assigningInquiryId, setAssigningInquiryId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string | number; lead: Lead } | null>(
    null
  );

  const statuses = ['RECEIVED', 'REVIEWING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED'];

  // ============================================
  // LOAD DATA
  // ============================================
  useEffect(() => {
    loadAssignments();
  }, []);

  async function loadAssignments() {
    try {
      setLoading(true);

      const res = await fetch('/api/sales/assignment-inquiry');
      const data: Assignment[] = await res.json();

      if (!res.ok || !Array.isArray(data)) {
        console.error('API Error:', data);
        setLoading(false);
        return;
      }

      setAssignments(data);
    } catch (err) {
      console.error('GET assignment-inquiry error:', err);
    } finally {
      setLoading(false);
    }
  }

  // ============================================
  // DELETE ASSIGNMENT
  // ============================================
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/sales/assignment-inquiry/${deleteTarget.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa. Silakan login kembali.');
        router.push('/login');
        return;
      }

      if (!res.ok) throw new Error('Gagal hapus assignment');

      setAssignments((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);

      toast.success('Assignment berhasil dihapus');
    } catch (err) {
      toast.error('Gagal menghapus assignment');
    }
  };

  // ============================================
  // OPEN MODAL
  // ============================================
  function openAssignModal(inquiryId: string) {
    setAssigningInquiryId(inquiryId);
  }

  // ============================================
  // FILTERING + SEARCHING
  // ============================================
  const filtered =
    statusFilter === 'all' ? assignments : assignments.filter((a) => a.status === statusFilter);

  const searched = filtered.filter((a) => {
    if (!a || !a.inquiry || !a.inquiry.lead) return false;

    const s = search.toLowerCase();
    const lead = a.inquiry.lead;

    return (
      (lead.companyName || '').toLowerCase().includes(s) ||
      (lead.picName || '').toLowerCase().includes(s) ||
      (lead.contact || '').toLowerCase().includes(s)
    );
  });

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

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="p-5 md:p-6 space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
        >
          <ArrowLeftCircle className="w-5 h-5" />
          <span className="font-medium text-base md:text-lg">Kembali</span>
        </button>

        <div className="flex items-center gap-3">
          {/* SEARCH */}
          <div className="relative hidden md:block">
            <input
              type="text"
              placeholder="Cari nama / kontak..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-lg pl-9 pr-3 py-2 text-sm w-60"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          {/* ADD ASSIGN BUTTON */}
          <button
            onClick={() => openAssignModal('manual')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Assign Inquiry
          </button>
        </div>
      </div>

      {/* FILTER STATUS */}
      <div className="flex gap-3 overflow-x-auto pb-4">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm border ${
            statusFilter === 'all' ? 'bg-blue-600 text-white' : 'text-gray-600 bg-white'
          }`}
        >
          Semua
        </button>

        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm border ${
              statusFilter === s ? 'bg-blue-600 text-white' : 'text-gray-600 bg-white'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white border rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-max">
          <thead className="bg-gray-50 border-b text-gray-600">
            <tr>
              <th className="p-3 text-left">Instansi</th>
              <th className="p-3 text-left">PIC</th>
              <th className="p-3 text-left">Kontak</th>
              <th className="p-3 text-left">Consultant</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Assigned</th>
              <th className="p-3 text-end">Action</th>
            </tr>
          </thead>

          <tbody>
            {searched.map((a) => {
              if (!a || !a.inquiry || !a.inquiry.lead) return null;

              const lead = a?.inquiry?.lead ?? {};
              const consultant = a.consultant ?? { fullname: '' };

              return (
                <tr key={a.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{lead.companyName || '-'}</td>
                  <td className="p-3">{lead.picName || '-'}</td>
                  <td className="p-3">{lead.contact || '-'}</td>
                  <td className="p-3">{consultant.fullname || '-'}</td>
                  <td className="p-3">{a.status}</td>

                  <td className="p-3">
                    {a.assignedAt ? new Date(a.assignedAt).toLocaleDateString('id-ID') : '-'}
                  </td>

                  <td className="p-3 flex items-center justify-end gap-3">
                    {/* DELETE */}
                    <button
                      onClick={() => setDeleteTarget({ id: a.id, lead })}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {searched.length === 0 && (
          <div className="text-center py-10 text-gray-500">Tidak ada data.</div>
        )}
      </div>

      {/* MODAL */}
      {assigningInquiryId && (
        <AssignModal
          onClose={() => setAssigningInquiryId(null)}
          onAssigned={() => loadAssignments()}
        />
      )}
      {deleteTarget && (
        <DeleteAssignModal
          data={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

// app/dashboard/sales/leads/page.tsx

'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash,
  Phone,
  ArrowLeftCircle,
  Eye,
  MapPin,
  Calendar,
  User,
  Building,
  Mail,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import AddLeadModal from './AddLeadModal';
import ViewLeadModal from './ViewLeadModal';
import EditLeadModal from './EditLeadModal';
import DeleteLeadModal from './DeleteLeadModal';

// Import types dari types/data.ts
import { Lead as LeadType, ApiResponse, DealStatus, LeadStatus } from '@/types/data';

export default function LeadsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState<LeadType | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LeadType | null>(null);
  const [showView, setShowView] = useState<LeadType | null>(null);
  const [leads, setLeads] = useState<LeadType[]>([]);

  const statuses: LeadStatus[] = ['HOT', 'WARM', 'COLD'];

  // Helper function untuk shorten location
  const shortenLocation = (loc?: string | null): string => {
    if (!loc) return '-';
    return loc.split(',')[0] || loc;
  };

  // Format date
  const formatDate = (dateString?: string | Date | null): string => {
    if (!dateString) return '-';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return 'Invalid date';
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '-';
    }
  };

  // Format datetime
  const formatDateTime = (dateString?: string | Date | null): string => {
    if (!dateString) return '-';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return 'Invalid date';
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '-';
    }
  };

  // Status color helper
  const statusColor = (status?: LeadStatus | null): string => {
    switch (status) {
      case 'HOT':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'WARM':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'COLD':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // Final status color
  const finalStatusColor = (status?: DealStatus | null): string => {
    switch (status) {
      case 'DEAL':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'LOST':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'HOLD':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // LOAD LEADS
  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sales/leads');

      if (!res.ok) {
        throw new Error('Gagal memuat data leads');
      }

      const result: ApiResponse<LeadType[]> = await res.json();

      if (result.success && result.data) {
        setLeads(result.data);
      } else {
        throw new Error(result.message || 'Gagal memuat data leads');
      }
    } catch (err: any) {
      console.error('Load leads error:', err);
      toast.error(err.message || 'Gagal memuat data leads');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  // FILTER & SEARCH
  const filteredLeads = leads.filter((lead) => {
    // Status filter
    if (statusFilter !== 'all' && lead.leadStatus !== statusFilter) {
      return false;
    }

    // Search filter
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      return (
        (lead.companyName?.toLowerCase() || '').includes(searchLower) ||
        (lead.picName?.toLowerCase() || '').includes(searchLower) ||
        (lead.contact?.toLowerCase() || '').includes(searchLower) ||
        (lead.email?.toLowerCase() || '').includes(searchLower) ||
        (lead.location?.toLowerCase() || '').includes(searchLower)
      );
    }

    return true;
  });

  // CRUD HANDLERS
  const addLead = async (data: Record<string, any>) => {
    try {
      console.log('📝 Data yang akan dikirim untuk tambah:', data);

      const res = await fetch('/api/sales/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa');
        router.push('/login');
        return;
      }

      const result: ApiResponse<LeadType> = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Gagal menambah lead');
      }

      if (result.success && result.data) {
        // Tambah lead baru ke state tanpa refresh
        setLeads((prev) => [result.data!, ...prev]);
        toast.success('Lead berhasil ditambahkan!');
      } else {
        throw new Error(result.message || 'Gagal menambah lead');
      }
    } catch (err: any) {
      console.error('❌ Error add lead:', err);
      toast.error(err.message || 'Gagal menambah Lead!');
    }
  };

  const updateLead = async (updatedData: Record<string, any>) => {
    try {
      if (!updatedData.id) {
        toast.error('Lead ID tidak ditemukan');
        return;
      }

      console.log('📝 Data yang akan dikirim untuk edit:', updatedData);

      // Buat payload sesuai dengan yang diharapkan backend
      const payload = {
        // I. Informasi Klien
        companyName: updatedData.companyName,
        picName: updatedData.picName,
        picPosition: updatedData.picPosition,
        contact: updatedData.contact,
        email: updatedData.email,
        location: updatedData.location,
        clientType: updatedData.clientType,
        leadSource: updatedData.leadSource,

        // II. Informasi Prospek
        visitType: updatedData.visitType,
        destination: updatedData.destination,
        estimatedPax: updatedData.estimatedPax,
        estimatedDuration: updatedData.estimatedDuration,
        estimatedDate: updatedData.estimatedDate,
        specialRequest: updatedData.specialRequest,

        // III. Informasi Penawaran
        inquiryDate: updatedData.inquiryDate,
        proposalDate: updatedData.proposalDate,
        packageName: updatedData.packageName,
        estimatedPrice: updatedData.estimatedPrice,
        proposalLink: updatedData.proposalLink,

        // IV. Status Prospek
        leadStatus: updatedData.leadStatus,
        statusReason: updatedData.statusReason,
        lastStatusUpdate: updatedData.lastStatusUpdate,

        // V. Administrasi Internal
        internalNotes: updatedData.internalNotes,
        nextActionDeadline: updatedData.nextActionDeadline,
        finalStatus: updatedData.finalStatus,
        finalReason: updatedData.finalReason,
        finalDate: updatedData.finalDate,
      };

      const res = await fetch(`/api/sales/leads/${updatedData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa');
        router.push('/login');
        return;
      }

      const result: ApiResponse<{ lead: LeadType }> = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Update gagal');
      }

      if (result.success && result.data?.lead) {
        // Update lead di state tanpa refresh
        setLeads((prev) =>
          prev.map((lead) => (lead.id === updatedData.id ? result.data!.lead : lead))
        );
        toast.success('Lead berhasil diperbarui!');
      } else {
        throw new Error(result.message || 'Update gagal');
      }
    } catch (err: any) {
      console.error('❌ Error update lead:', err);
      toast.error(err.message || 'Lead gagal diperbarui!');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      const res = await fetch(`/api/sales/leads/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (res.status === 401) {
        toast.error('Sesi login kadaluarsa');
        router.push('/login');
        return;
      }

      const result: ApiResponse<any> = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Gagal hapus lead');
      }

      if (result.success) {
        // Hapus lead dari state tanpa refresh
        setLeads((prev) => prev.filter((lead) => lead.id !== deleteTarget.id));
        setDeleteTarget(null);
        toast.success('Lead berhasil dihapus!');
      } else {
        throw new Error(result.message || 'Gagal hapus lead');
      }
    } catch (err: any) {
      console.error('❌ Error delete lead:', err);
      toast.error(err.message || 'Gagal menghapus Lead!');
    }
  };

  // Stats calculation
  const stats = {
    total: leads.length,
    hot: leads.filter((l) => l.leadStatus === 'HOT').length,
    warm: leads.filter((l) => l.leadStatus === 'WARM').length,
    cold: leads.filter((l) => l.leadStatus === 'COLD').length,
    deal: leads.filter((l) => l.finalStatus === 'DEAL').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-700">Memuat Leads</p>
            <p className="text-sm text-gray-500">Menyiapkan data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeftCircle size={20} />
                <span className="font-medium">Kembali</span>
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Management Leads
                </h1>
                <p className="text-sm text-gray-600">Kelola dan pantau semua leads Anda</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari lead..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                />
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              </div>
              <button
                onClick={() => setShowAdd(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md font-medium flex items-center gap-2"
              >
                <Plus size={18} />
                Tambah Lead
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="px-4 py-6 lg:px-6 max-w-7xl mx-auto">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Leads</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Building className="text-blue-600" size={20} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Hot</p>
                <p className="text-2xl font-bold text-red-600">{stats.hot}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Warm</p>
                <p className="text-2xl font-bold text-orange-600">{stats.warm}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Cold</p>
                <p className="text-2xl font-bold text-blue-600">{stats.cold}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Deal</p>
                <p className="text-2xl font-bold text-green-600">{stats.deal}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Calendar className="text-green-600" size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
              }`}
            >
              Semua
            </button>
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                  statusFilter === s
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="text-sm text-gray-600">
            Menampilkan {filteredLeads.length} dari {leads.length} leads
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Instansi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    PIC
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Kontak
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Final Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Lokasi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Dibuat
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Diupdate
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <Building size={14} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{lead.companyName || '-'}</p>
                          {lead.clientType && (
                            <p className="text-xs text-gray-500">{lead.clientType}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-gray-400" />
                        <span className="text-sm">{lead.picName}</span>
                      </div>
                      {lead.picPosition && (
                        <p className="text-xs text-gray-500 mt-1">{lead.picPosition}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Phone size={12} className="text-gray-400" />
                          <a
                            href={`tel:${lead.contact}`}
                            className="text-sm text-gray-900 hover:text-blue-600 transition-colors"
                          >
                            {lead.contact}
                          </a>
                        </div>
                        {lead.email && (
                          <div className="flex items-center gap-2">
                            <Mail size={12} className="text-gray-400" />
                            <a
                              href={`mailto:${lead.email}`}
                              className="text-xs text-gray-600 hover:text-blue-600 transition-colors truncate max-w-[200px]"
                            >
                              {lead.email}
                            </a>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${statusColor(lead.leadStatus)}`}
                      >
                        {lead.leadStatus || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {lead.finalStatus ? (
                        <span
                          className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${finalStatusColor(lead.finalStatus)}`}
                        >
                          {lead.finalStatus}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {lead.location ? (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.location)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <MapPin size={12} />
                          <span className="text-sm">{shortenLocation(lead.location)}</span>
                        </a>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">{formatDate(lead.createdAt)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">{formatDateTime(lead.updatedAt)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => window.open(`https://wa.me/${lead.contact}`, '_blank')}
                          className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors"
                          title="WhatsApp"
                        >
                          <Phone size={16} />
                        </button>
                        <button
                          onClick={() => setShowView(lead)}
                          className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => setShowEdit(lead)}
                          className="p-2 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(lead)}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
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

          {filteredLeads.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Tidak ada data ditemukan</h3>
              <p className="text-gray-500 mb-6">
                {search.trim()
                  ? `Tidak ada lead yang sesuai dengan pencarian "${search}"`
                  : 'Tidak ada lead yang sesuai dengan filter yang dipilih'}
              </p>
              <button
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden grid gap-4">
          {filteredLeads.map((lead) => (
            <div key={lead.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <Building size={18} className="text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {lead.companyName || lead.picName}
                      </h3>
                      <p className="text-sm text-gray-600">{lead.picName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full ${statusColor(lead.leadStatus)}`}
                    >
                      {lead.leadStatus || '-'}
                    </span>
                    {lead.finalStatus && (
                      <span
                        className={`px-3 py-1 text-xs font-medium rounded-full ${finalStatusColor(lead.finalStatus)}`}
                      >
                        {lead.finalStatus}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => window.open(`https://wa.me/${lead.contact}`, '_blank')}
                    className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg"
                  >
                    <Phone size={16} />
                  </button>
                  <button
                    onClick={() => setShowEdit(lead)}
                    className="p-2 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 rounded-lg"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-gray-400" />
                  <a href={`tel:${lead.contact}`} className="text-sm text-gray-900">
                    {lead.contact}
                  </a>
                </div>

                {lead.email && (
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-gray-400" />
                    <a href={`mailto:${lead.email}`} className="text-sm text-gray-600 truncate">
                      {lead.email}
                    </a>
                  </div>
                )}

                {lead.location && (
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-gray-400" />
                    <span className="text-sm text-gray-600">{shortenLocation(lead.location)}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 pt-2">
                  <div>Dibuat: {formatDate(lead.createdAt)}</div>
                  <div>Diupdate: {formatDate(lead.updatedAt)}</div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-4 pt-4 border-t">
                <button
                  onClick={() => setShowView(lead)}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Lihat Detail
                </button>
                <button
                  onClick={() => setDeleteTarget(lead)}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}

          {filteredLeads.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={24} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Tidak ada data ditemukan</h3>
              <p className="text-gray-500 mb-4">
                {search.trim()
                  ? `Tidak ada lead yang sesuai dengan pencarian "${search}"`
                  : 'Tidak ada lead yang sesuai dengan filter yang dipilih'}
              </p>
              <button
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>

        {/* MODALS */}
        {showView && <ViewLeadModal data={showView} onClose={() => setShowView(null)} />}
        {showAdd && (
          <AddLeadModal
            onClose={() => setShowAdd(false)}
            onSave={(data) => {
              addLead(data);
              setShowAdd(false);
            }}
          />
        )}
        {showEdit && (
          <EditLeadModal
            data={showEdit}
            onClose={() => setShowEdit(null)}
            onSave={(updatedData) => {
              updateLead(updatedData);
              setShowEdit(null);
            }}
          />
        )}
        {deleteTarget && (
          <DeleteLeadModal
            data={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        )}
      </main>
    </div>
  );
}

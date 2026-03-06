// app/dashboard/admin/operasional/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronLeft } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import DetailOperationalModal from './DetailOperasionalModal';

interface Lead {
  id: string;
  picName?: string;
  companyName?: string;
  location?: string;
  packageName?: string;
  user?: {
    fullname?: string;
  };
}

export default function OperasionalDashboardPage() {
  const router = useRouter();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [filtered, setFiltered] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Load leads data
  useEffect(() => {
    async function loadLeads() {
      try {
        const res = await fetch('/api/admin/operasional/deal-leads');
        const data = await res.json();
        setLeads(data);
        setFiltered(data);
      } catch (error) {
        console.error('Failed to load leads:', error);
      }
    }
    loadLeads();
  }, []);

  // Filter leads based on search
  useEffect(() => {
    const query = search.toLowerCase();
    const filtered = leads.filter(
      (lead) =>
        lead.picName?.toLowerCase().includes(query) ||
        lead.companyName?.toLowerCase().includes(query) ||
        lead.location?.toLowerCase().includes(query) ||
        lead.packageName?.toLowerCase().includes(query)
    );
    setFiltered(filtered);
  }, [search, leads]);

  return (
    <div className="flex flex-col flex-1 h-screen bg-gray-100">
      {/* Header */}
      <div className="p-6 pb-2 flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition"
        >
          <ChevronLeft className="h-4 w-4" />
          Kembali
        </button>

        {/* Search */}
        <div className="relative w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari customer / lokasi / paket..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border pl-9 pr-3 py-2 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <ScrollArea className="flex-1 p-6">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-hidden rounded-xl border bg-white shadow-sm mb-6">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Lokasi</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Paket</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Consultant</th>
                <th className="text-center px-4 py-3 font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-500 italic">
                    Tidak ada lead berstatus DEAL.
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr key={lead.id} className="border-b hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium">{lead.picName || '-'}</td>
                    <td className="px-4 py-3">{lead.location || '-'}</td>
                    <td className="px-4 py-3">{lead.packageName || '-'}</td>
                    <td className="px-4 py-3">{lead.user?.fullname || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center">
                        <button
                          onClick={() => setSelectedLead(lead.id)}
                          className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs hover:bg-blue-700 transition"
                        >
                          Lihat Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center text-gray-500 italic py-4">
              Tidak ada lead berstatus DEAL.
            </div>
          ) : (
            filtered.map((lead) => (
              <div key={lead.id} className="bg-white rounded-xl border p-4 shadow-sm space-y-2">
                <div className="text-base font-semibold">{lead.picName || '-'}</div>

                <div className="text-sm text-gray-600">
                  <span className="font-medium text-gray-800">Lokasi:</span> {lead.location || '-'}
                </div>

                <div className="text-sm text-gray-600">
                  <span className="font-medium text-gray-800">Paket:</span>{' '}
                  {lead.packageName || '-'}
                </div>

                <div className="text-sm text-gray-600">
                  <span className="font-medium text-gray-800">Consultant:</span>{' '}
                  {lead.user?.fullname || '-'}
                </div>

                <button
                  onClick={() => setSelectedLead(lead.id)}
                  className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs hover:bg-blue-700 transition"
                >
                  Lihat Detail
                </button>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Detail Modal */}
      {selectedLead && (
        <DetailOperationalModal selectedLead={selectedLead} onClose={() => setSelectedLead(null)} />
      )}
    </div>
  );
}

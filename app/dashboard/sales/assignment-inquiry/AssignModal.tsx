// app/dashboard/sales/assignment-inquiry/AssignModal.tsx

'use client';

import { useState, useEffect, MouseEvent } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';

interface Lead {
  companyName: string;
  picName: string;
  contact: string;
}

interface Inquiry {
  id: string | number;
  lead: Lead;
}

interface Consultant {
  id: number;
  fullname: string;
}

interface AssignModalProps {
  onClose: () => void;
  onAssigned?: () => void;
}

export default function AssignModal({ onClose, onAssigned }: AssignModalProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [consultants, setConsultants] = useState<Consultant[]>([]);

  const [selectedInquiry, setSelectedInquiry] = useState<string>('');
  const [selectedConsultant, setSelectedConsultant] = useState<string>('');
  const [notes, setNote] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openDropdown, setOpenDropdown] = useState<boolean>(false);

  const filteredInquiries = inquiries.filter((inq) => {
    const text = `${inq.lead.companyName} ${inq.lead.picName}`.toLowerCase();
    return text.includes(searchQuery.toLowerCase());
  });

  // ===================== LOAD INQUIRIES (Sales) =====================
  useEffect(() => {
    async function loadInquiries() {
      try {
        const res = await fetch('/api/sales/assignment-inquiry?inquiries=1');
        if (!res.ok) return;

        const data = await res.json();
        setInquiries(data);
      } catch (error) {
        console.error('Failed to load inquiries:', error);
      }
    }
    loadInquiries();
  }, []);

  // ===================== LOAD CONSULTANTS =====================
  useEffect(() => {
    async function loadConsultants() {
      try {
        const res = await fetch('/api/sales/assignment-inquiry?consultants=1');
        if (!res.ok) return;

        const data = await res.json();
        setConsultants(data);
      } catch (error) {
        console.error('Failed to load consultants:', error);
      }
    }
    loadConsultants();
  }, []);

  // ===================== SUBMIT =====================
  const handleAssign = async () => {
    if (!selectedInquiry || !selectedConsultant) {
      toast.error('Inquiry & Consultant wajib dipilih.');
      return;
    }

    try {
      const res = await fetch('/api/sales/assignment-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryId: String(selectedInquiry),
          consultantId: Number(selectedConsultant),
          notes: notes || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        toast.error(err?.message || 'Gagal assign consultant.');
        return;
      }

      toast.success('Berhasil assign consultant!');

      // Tutup modal
      onClose();

      // Refresh list di parent
      if (typeof onAssigned === 'function') {
        onAssigned();
      }
    } catch (e) {
      console.error(e);
      toast.error('Terjadi kesalahan saat mengirim data.');
    }
  };

  // ===================== AUTO Close Modal =====================
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.inquiry-combobox')) {
        setOpenDropdown(false);
      }
    };

    document.addEventListener('click', handler as any);
    return () => document.removeEventListener('click', handler as any);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 relative animate-in fade-in zoom-in">
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        {/* TITLE */}
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Assign Inquiry ke Consultant</h2>

        {/* FORM */}
        <div className="space-y-4">
          {/* INQUIRY SEARCHABLE COMBOBOX */}
          <div className="relative inquiry-combobox">
            <label className="text-sm font-medium text-gray-700">Inquiry</label>

            {/* Search Input */}
            <input
              type="text"
              placeholder="Cari inquiry berdasarkan nama company / PIC..."
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm 
                        focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setOpenDropdown(true)}
            />

            {/* DROPDOWN LIST */}
            {openDropdown && (
              <div className="absolute z-50 mt-1 w-full bg-white border rounded-lg shadow-lg max-h-48 overflow-auto">
                {filteredInquiries.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">Data tidak ditemukan</div>
                ) : (
                  filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      onClick={() => {
                        setSelectedInquiry(String(inq.id));
                        setSearchQuery(`${inq.lead.companyName} — ${inq.lead.picName}`);
                        setOpenDropdown(false);
                      }}
                      className="px-3 py-2 text-sm cursor-pointer hover:bg-blue-50"
                    >
                      <div className="font-medium">{inq.lead.companyName}</div>
                      <div className="text-xs text-gray-600">
                        PIC: {inq.lead.picName} — {inq.lead.contact}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Consultant Select */}
          <div>
            <label className="text-sm font-medium text-gray-700">Consultant</label>
            <select
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              value={selectedConsultant}
              onChange={(e) => setSelectedConsultant(e.target.value)}
            >
              <option value="">Pilih Consultant...</option>
              {consultants.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullname}
                </option>
              ))}
            </select>
          </div>

          {/* Note (optional) */}
          <div>
            <label className="text-sm font-medium text-gray-700">Catatan (Opsional)</label>
            <textarea
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Tambahkan catatan..."
              value={notes}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            ></textarea>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Batal
          </button>

          <button
            onClick={handleAssign}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md"
          >
            Assign
          </button>
        </div>
      </div>
    </div>
  );
}

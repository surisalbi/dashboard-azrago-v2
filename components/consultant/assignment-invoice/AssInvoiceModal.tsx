// components/consultant/AssInvoiceModal.tsx

'use client';

import React, { useState, useEffect, ChangeEvent, MouseEvent } from 'react';
import toast from 'react-hot-toast';

// Define types
interface Lead {
  companyName?: string;
  picName?: string;
}

interface Inquiry {
  id: string;
  inquiryId: string;
  inquiry: {
    lead: Lead;
    visitType: string;
    destinations: string;
    pax: number;
  };
  consultant?: {
    fullname: string;
  };
}

interface Admin {
  id: number;
  fullname: string;
}

interface AssignmentInvoiceModalProps {
  onClose: () => void;
  onAssigned: () => void;
}

export default function AssignmentInvoiceModal({
  onClose,
  onAssigned,
}: AssignmentInvoiceModalProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<string>('');
  const [selectedAdmin, setSelectedAdmin] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openDropdown, setOpenDropdown] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Filter inquiries berdasarkan search
  const filteredInquiries = inquiries.filter((inq) => {
    const text =
      `${inq.inquiry.lead?.companyName || ''} ${inq.inquiry.lead?.picName || ''} ${inq.inquiry.visitType || ''} ${inq.inquiry.destinations || ''}`.toLowerCase();
    return text.includes(searchQuery.toLowerCase());
  });

  // Load inquiries dengan status PROPOSAL
  useEffect(() => {
    async function loadInquiries() {
      try {
        const res = await fetch('/api/consultant/assignmentInvoice/available');
        if (!res.ok) {
          setError('Gagal memuat data inquiry');
          return;
        }

        const data = await res.json();
        if (data.success) {
          setInquiries(data.data || []);
          setAdmins(data.admins || []);
        }
      } catch (error) {
        console.error('Error loading inquiries:', error);
        setError('Terjadi kesalahan saat memuat data');
      }
    }
    loadInquiries();
  }, []);

  // Submit assignment
  const handleAssign = async () => {
    if (!selectedInquiry || !selectedAdmin) {
      setError('Inquiry & Admin wajib dipilih.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/consultant/assignmentInvoice/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryId: selectedInquiry,
          adminId: Number(selectedAdmin),
          notes: notes.trim() || null,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result?.message || 'Gagal mengirim invoice ke admin.');
        return;
      }

      toast.success('✅ Berhasil mengirim invoice ke admin!');
      onClose();

      if (typeof onAssigned === 'function') {
        onAssigned();
      }
    } catch (e) {
      console.error(e);
      setError('Terjadi kesalahan saat mengirim data.');
    } finally {
      setLoading(false);
    }
  };

  // Auto close dropdown
  useEffect(() => {
    const handler = (e: MouseEvent | Event) => {
      const target = e.target as Element;
      if (!target.closest('.inquiry-combobox')) {
        setOpenDropdown(false);
      }
    };

    document.addEventListener('click', handler as EventListener);
    return () => document.removeEventListener('click', handler as EventListener);
  }, []);

  // Handle search input change
  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setError('');
  };

  // Handle admin select change
  const handleAdminChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSelectedAdmin(e.target.value);
    setError('');
  };

  // Handle notes change
  const handleNotesChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setNotes(e.target.value);
  };

  // Handle inquiry selection
  const handleInquirySelect = (inq: Inquiry) => {
    setSelectedInquiry(inq.inquiryId);
    setSearchQuery(
      `${inq.inquiry.lead?.companyName || '-'} — ${inq.inquiry.visitType || '-'} - ${inq.inquiry.destinations || '-'}`
    );
    setOpenDropdown(false);
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
          type="button"
          disabled={loading}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Kirim Invoice ke Admin</h2>

        {/* 🔥 Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          {/* Inquiry Searchable Combobox */}
          <div className="relative inquiry-combobox">
            <label className="text-sm font-medium text-gray-700">Inquiry *</label>

            {/* Search Input */}
            <input
              type="text"
              placeholder="Cari inquiry berdasarkan nama company / destinasi..."
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setOpenDropdown(true)}
              disabled={loading}
            />

            {/* Dropdown List */}
            {openDropdown && (
              <div className="absolute z-50 mt-1 w-full bg-white border rounded-lg shadow-lg max-h-60 overflow-auto">
                {filteredInquiries.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">
                    {inquiries.length === 0
                      ? 'Belum ada inquiry dengan costing yang sudah selesai'
                      : 'Data tidak ditemukan'}
                  </div>
                ) : (
                  filteredInquiries.map((inq) => (
                    <button
                      key={inq.id}
                      onClick={() => handleInquirySelect(inq)}
                      className="w-full text-left px-3 py-2 text-sm cursor-pointer hover:bg-blue-50 border-b last:border-b-0 focus:outline-none focus:bg-blue-50"
                      type="button"
                    >
                      <div className="font-medium text-gray-900">
                        {inq.inquiry.lead?.companyName || inq.inquiry.lead?.picName || '-'}
                      </div>
                      <div className="text-xs text-gray-600">
                        {inq.inquiry.visitType || '-'} - {inq.inquiry.destinations || '-'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        PIC: {inq.inquiry.lead?.picName || '-'} • {inq.inquiry.pax || 0} pax
                      </div>
                      {/* 🔥 Tampilkan info consultant */}
                      <div className="text-xs text-blue-600 mt-1">
                        Consultant: {inq.consultant?.fullname || '-'}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Admin Select */}
          <div>
            <label className="text-sm font-medium text-gray-700">Admin *</label>
            <select
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              value={selectedAdmin}
              onChange={handleAdminChange}
              disabled={loading}
            >
              <option value="">Pilih Admin...</option>
              {admins.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.fullname}
                </option>
              ))}
            </select>
          </div>

          {/* Notes (optional) */}
          <div>
            <label className="text-sm font-medium text-gray-700">Catatan (Opsional)</label>
            <textarea
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Tambahkan catatan untuk admin..."
              value={notes}
              onChange={handleNotesChange}
              rows={3}
              disabled={loading}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            disabled={loading}
            type="button"
          >
            Batal
          </button>

          <button
            onClick={handleAssign}
            disabled={loading || !selectedInquiry || !selectedAdmin}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            type="button"
          >
            {loading ? 'Mengirim...' : 'Kirim ke Admin'}
          </button>
        </div>
      </div>
    </div>
  );
}

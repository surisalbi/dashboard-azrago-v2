// components/consultant/assignment-rundown/AssignmentRundownModal.tsx

'use client';

import React, { useState, useEffect, ChangeEvent, MouseEvent } from 'react';
import { X, FileText, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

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
    durationDays: number;
    durationNights: number;
  };
  consultant?: {
    fullname: string;
  };
  title?: string;
}

interface Owner {
  id: number;
  fullname: string;
}

interface AssignmentRundownModalProps {
  onClose: () => void;
  onAssigned: () => void;
}

export default function AssignmentRundownModal({
  onClose,
  onAssigned,
}: AssignmentRundownModalProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<string>('');
  const [selectedOwner, setSelectedOwner] = useState<string>('');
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

  // Load inquiries dengan rundown yang sudah dibuat dan berstatus PROPOSAL
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/consultant/assignment-rundown/available');
        if (!res.ok) {
          setError('Gagal memuat data rundown');
          return;
        }

        const data = await res.json();
        if (data.success) {
          setInquiries(data.data || []);
          setOwners(data.owners || []);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        setError('Terjadi kesalahan saat memuat data');
      }
    }
    loadData();
  }, []);

  // Submit assignment
  const handleAssign = async () => {
    if (!selectedInquiry || !selectedOwner) {
      setError('Rundown & Owner wajib dipilih.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/consultant/assignment-rundown/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryId: selectedInquiry,
          ownerId: Number(selectedOwner),
          notes: notes.trim() || null,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result?.message || 'Gagal mengirim rundown ke owner.');
        return;
      }

      toast.success('✅ Berhasil mengirim rundown ke owner untuk approval!');

      // Trigger notification
      await createAssignmentNotification(result.data?.id);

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

  // Create notification for owner
  const createAssignmentNotification = async (assignmentId: string) => {
    try {
      const selectedInquiryData = inquiries.find((inq) => inq.inquiryId === selectedInquiry);
      const selectedOwnerData = owners.find((owner) => owner.id === Number(selectedOwner));

      if (!selectedInquiryData || !selectedOwnerData) return;

      const notificationData = {
        userId: Number(selectedOwner),
        entityType: 'RUNDOWN',
        entityId: assignmentId || selectedInquiry,
        title: 'Rundown Perlu Approval',
        message: `Rundown untuk inquiry ${selectedInquiryData.inquiry.lead?.companyName || selectedInquiryData.inquiry.lead?.picName || '-'} menunggu approval Anda`,
        type: 'RUNDOWN_APPROVAL_NEEDED' as const,
        priority: 'NORMAL' as const,
        actionRequired: true,
        actionType: 'APPROVE',
        actionUrl: `/dashboard/owner/approval-rundown/${assignmentId || selectedInquiry}`,
        metadata: {
          inquiryId: selectedInquiry,
          companyName: selectedInquiryData.inquiry.lead?.companyName,
          picName: selectedInquiryData.inquiry.lead?.picName,
          consultantName: selectedInquiryData.consultant?.fullname,
          destinations: selectedInquiryData.inquiry.destinations,
          pax: selectedInquiryData.inquiry.pax,
        },
      };

      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notificationData),
      });
    } catch (error) {
      console.error('Failed to create notification:', error);
    }
  };

  // Auto close dropdown
  useEffect(() => {
    const handler = (e: MouseEvent | Event) => {
      const target = e.target as Element;
      if (!target.closest('.rundown-combobox')) {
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

  // Handle owner select change
  const handleOwnerChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSelectedOwner(e.target.value);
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
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Kirim Rundown untuk Approval</h2>
            <p className="text-sm text-gray-600 mt-1">
              Pilih rundown yang sudah siap untuk approval owner
            </p>
          </div>
        </div>

        {/* Info Alert */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800">
              Hanya rundown dengan status <span className="font-semibold">PROPOSAL</span> yang dapat
              dikirim untuk approval.
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          {/* Rundown Searchable Combobox */}
          <div className="relative rundown-combobox">
            <label className="text-sm font-medium text-gray-700">Rundown *</label>

            {/* Search Input */}
            <input
              type="text"
              placeholder="Cari rundown berdasarkan company / destinasi..."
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
                      ? 'Belum ada rundown yang siap untuk approval'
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
                      <div className="text-xs text-blue-600 mt-1">
                        Consultant: {inq.consultant?.fullname || '-'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Durasi: {inq.inquiry.durationDays || 0} hari /{' '}
                        {inq.inquiry.durationNights || 0} malam
                      </div>
                      {inq.title && (
                        <div className="text-xs text-green-600 mt-1">Rundown: {inq.title}</div>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Owner Select */}
          <div>
            <label className="text-sm font-medium text-gray-700">Owner *</label>
            <select
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              value={selectedOwner}
              onChange={handleOwnerChange}
              disabled={loading}
            >
              <option value="">Pilih Owner...</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.fullname}
                </option>
              ))}
            </select>
          </div>

          {/* Notes (optional) */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              Catatan untuk Owner (Opsional)
            </label>
            <textarea
              className="mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Tambahkan catatan khusus untuk owner..."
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
            disabled={loading || !selectedInquiry || !selectedOwner}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            type="button"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Mengirim...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                Kirim untuk Approval
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// app/dashboard/sales/leads/ViewLeadModal.tsx

'use client';

import React from 'react';
import { X } from 'lucide-react';

interface ViewLeadModalProps {
  data: any;
  onClose: () => void;
}

export default function ViewLeadModal({ data, onClose }: ViewLeadModalProps) {
  const [activeTab, setActiveTab] = React.useState('client');

  const renderField = (label: string, value: any, textarea = false) =>
    textarea ? (
      <div>
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <textarea
          className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-700 resize-none"
          value={value || '-'}
          readOnly
          rows={textarea ? 3 : 1}
        />
      </div>
    ) : (
      <div>
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <input
          type="text"
          className="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-700"
          value={value ?? '-'}
          readOnly
        />
      </div>
    );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4 overflow-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl p-7 relative animate-in fade-in zoom-in border border-gray-100">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 transition"
        >
          <X size={22} />
        </button>

        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Detail Lead</h2>

        {/* Tabs */}
        <div className="flex gap-3 mb-6 border-b border-gray-200">
          {['client', 'prospect', 'offer', 'status', 'internal'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg
                ${activeTab === tab ? 'bg-white border-t border-l border-r border-gray-200 text-gray-900' : 'text-gray-500'}`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {activeTab === 'client' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderField('Nama Sekolah / Instansi / Perusahaan', data.companyName)}
              {renderField('Nama PIC', data.picName)}
              {renderField('Jabatan PIC', data.picPosition)}
              {renderField('Kontak', data.contact)}
              {renderField('Email', data.email)}
              {renderField('Lokasi', data.location, true)}
              {renderField('Tipe Client', data.clientType)}
              {renderField('Lead Source', data.leadSource)}
            </div>
          )}

          {activeTab === 'prospect' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderField('Jenis Kunjungan / Event', data.visitType)}
              {renderField('Destination', data.destination)}
              {renderField('Estimated Pax', data.estimatedPax)}
              {renderField('Estimated Duration', data.estimatedDuration)}
              {renderField('Estimated Date', data.estimatedDate?.slice(0, 10))}
              {renderField('Special Request', data.specialRequest, true)}
            </div>
          )}

          {activeTab === 'offer' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderField('Inquiry Date', data.inquiryDate?.slice(0, 10))}
              {renderField('Proposal Date', data.proposalDate?.slice(0, 10))}
              {renderField('Package Name', data.packageName)}
              {renderField('Estimated Price', data.estimatedPrice)}
              {renderField('Proposal Link', data.proposalLink)}
            </div>
          )}

          {activeTab === 'status' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderField('Lead Status', data.leadStatus)}
              {renderField('Status Reason', data.statusReason)}
              {renderField('Last Status Update', data.lastStatusUpdate?.slice(0, 10))}
            </div>
          )}

          {activeTab === 'internal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderField('Internal Notes', data.internalNotes, true)}
              {renderField('Next Action Deadline', data.nextActionDeadline?.slice(0, 10))}
              {renderField('Final Status', data.finalStatus)}
              {renderField('Final Reason', data.finalReason)}
              {renderField('Final Date', data.finalDate?.slice(0, 10))}
            </div>
          )}
        </div>

        <div className="flex justify-end mt-8 border-t pt-5 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

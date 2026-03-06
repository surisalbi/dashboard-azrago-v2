// app/dashboard/consultant/assignmentInvoice/page.tsx

'use client';

import { useState, useEffect, ChangeEvent } from 'react';
import AssignmentInvoiceModal from '@/components/consultant/assignment-invoice/AssInvoiceModal';

// Define types
interface Consultant {
  id: number;
  fullname: string;
}

interface Admin {
  id: number;
  fullname: string;
}

interface AssignmentItem {
  id: number;
  inquiryId: number;
  customer: string;
  companyName: string;
  contact: string;
  inquiry: string;
  destinations: string;
  pax: number;
  consultant: Consultant;
  admin: Admin;
  dealDate: string;
  status: 'SENT' | 'UNSENT' | 'CANCELLED';
}

interface HeadTableItem {
  id: string;
  label: string;
}

function AssignmentInvoice() {
  const [data, setData] = useState<AssignmentItem[]>([]);
  const [filteredData, setFilteredData] = useState<AssignmentItem[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showModal, setShowModal] = useState<boolean>(false);

  const headTable: HeadTableItem[] = [
    { id: 'customer', label: 'Customer' },
    { id: 'inquiry', label: 'Inquiry' },
    { id: 'consultant', label: 'Consultant' },
    { id: 'admin', label: 'Admin' },
    { id: 'dealDate', label: 'Assigned Date' },
    { id: 'status', label: 'Status' },
    { id: 'aksi', label: 'Aksi' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/consultant/assignmentInvoice/', {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      const result = await response.json();

      if (result.success) {
        setData(result.data || []);
        setFilteredData(result.data || []);
        setAdmins(result.admins || []);
        console.log('✅ Data loaded:', result.data?.length || 0, 'assignments');
      } else {
        setError(result.message || 'Failed to fetch data');
      }
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🔍 Filter data based on search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredData(data);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = data.filter((item) => {
      return (
        item.customer?.toLowerCase().includes(searchLower) ||
        item.companyName?.toLowerCase().includes(searchLower) ||
        item.inquiry?.toLowerCase().includes(searchLower) ||
        item.contact?.toLowerCase().includes(searchLower) ||
        item.consultant?.fullname?.toLowerCase().includes(searchLower) ||
        item.admin?.fullname?.toLowerCase().includes(searchLower) ||
        item.status?.toLowerCase().includes(searchLower)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, data]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: 'SENT' | 'UNSENT' | 'CANCELLED') => {
    const statusConfig = {
      SENT: { bg: 'bg-green-100', text: 'text-green-800', label: 'Sent' },
      UNSENT: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Unsent' },
      CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelled' },
    };

    const config = statusConfig[status] || statusConfig.UNSENT;

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const handleViewDetail = (inquiryId: number) => {
    console.log('View detail for:', inquiryId);
    // TODO: Navigate to detail page
    window.location.href = `/consultant/inquiry/${inquiryId}`;
  };

  const handleAddAssignment = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleAssignmentCreated = () => {
    // Refresh data setelah berhasil assign
    fetchData();
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  return (
    <div className="flex flex-col px-16 py-8 gap-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Assignment Invoice Monitor</h1>
          <p className="text-gray-600">Real-time assignment invoice tracking and management</p>
        </div>
        <button
          onClick={handleAddAssignment}
          className="px-6 py-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
          type="button"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Assignment Invoice
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Cari customer, inquiry, consultant, admin..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full px-4 py-2 pl-10 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          <svg
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              type="button"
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
          )}
        </div>
        {searchTerm && (
          <div className="text-sm text-gray-600">
            Ditemukan: <span className="font-semibold">{filteredData.length}</span> dari{' '}
            {data.length} data
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto shadow rounded-xl">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              {headTable.map((item, index) => (
                <th
                  key={item.id}
                  className="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider"
                >
                  {item.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={headTable.length} className="px-6 py-8 text-center text-gray-500">
                  <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={headTable.length} className="px-6 py-8 text-center text-red-500">
                  {error}
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={headTable.length} className="px-6 py-8 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-3">
                    <svg
                      className="w-16 h-16 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p className="text-lg font-medium">Belum ada assignment invoice</p>
                    <p className="text-sm text-gray-500">
                      Klik tombol "Tambah Assignment Invoice" untuk membuat assignment baru
                    </p>
                  </div>
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={headTable.length} className="px-6 py-8 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      className="w-12 h-12 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    <p className="text-lg">Tidak ada hasil untuk "{searchTerm}"</p>
                    <button
                      onClick={clearSearch}
                      className="mt-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 underline"
                      type="button"
                    >
                      Reset pencarian
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  {/* Customer */}
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm font-medium text-gray-900">{item.customer}</div>
                    <div className="text-xs text-gray-500">{item.companyName}</div>
                    <div className="text-xs text-gray-400">{item.contact}</div>
                  </td>

                  {/* Inquiry */}
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm text-gray-900">{item.inquiry}</div>
                    <div className="text-xs text-gray-500">{item.destinations}</div>
                    <div className="text-xs text-blue-600 font-medium">{item.pax} pax</div>
                  </td>

                  {/* Consultant */}
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm text-gray-900">{item.consultant?.fullname || '-'}</div>
                  </td>

                  {/* Admin */}
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm text-gray-900">{item.admin?.fullname || '-'}</div>
                  </td>

                  {/* Assigned Date */}
                  <td className="px-6 py-4 text-center text-sm text-gray-900">
                    {formatDate(item.dealDate)}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 text-center">{getStatusBadge(item.status)}</td>

                  {/* Aksi */}
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleViewDetail(item.inquiryId)}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                      type="button"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {data.length > 0 && (
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>
            Total: <span className="font-semibold">{data.length}</span> assignment(s)
            {searchTerm && filteredData.length !== data.length && (
              <span className="ml-2">
                • Ditampilkan: <span className="font-semibold">{filteredData.length}</span>
              </span>
            )}
          </div>
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="text-blue-600 hover:text-blue-700 font-medium"
              type="button"
            >
              Tampilkan semua
            </button>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <AssignmentInvoiceModal onClose={handleCloseModal} onAssigned={handleAssignmentCreated} />
      )}
    </div>
  );
}

export default AssignmentInvoice;

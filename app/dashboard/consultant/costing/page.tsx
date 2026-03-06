// app/dashboard/consultant/costing/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import ModalBuatCosting from './[id]/page';

// Definisikan tipe data
interface Customer {
  name?: string;
  company?: string;
  phone?: string;
  email?: string;
}

interface Costing {
  id: string;
  subtotal?: number;
  total?: number;
  items?: any[];
}

interface Quotation {
  id?: string;
  grandTotal?: number;
  status?: string;
}

interface InquiryData {
  id: string;
  customer?: Customer;
  title?: string;
  destination?: string;
  pax?: number;
  updatedAt?: string;
  createdAt?: string;
  costing?: Costing;
  quotation?: Quotation;
  status?: string;
}

interface TransformedInquiry {
  id: string;
  customer: string;
  companyName: string;
  contact: string;
  inquiry: string;
  destinations: string;
  pax: number;
  dealDate: string;
  totalCost: number;
  costingExists: boolean;
  costingId?: string;
}

interface HeadTableItem {
  id: string;
  label: string;
}

interface SessionUser {
  id?: string;
}

interface Session {
  user?: SessionUser;
}

function CostingPage() {
  const { data: session, status } = useSession();
  const [data, setData] = useState<TransformedInquiry[]>([]);
  const [filteredData, setFilteredData] = useState<TransformedInquiry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);

  const itemsPerPage = 20;

  const headTable: HeadTableItem[] = [
    { id: 'customer', label: 'Customer' },
    { id: 'inquiry', label: 'Inquiry' },
    { id: 'destination', label: 'Destination' },
    { id: 'pax', label: 'Pax' },
    { id: 'dealDate', label: 'Deal Date' },
    { id: 'totalCost', label: 'Total Cost' },
    { id: 'aksi', label: 'Aksi' },
  ];

  const getDataInquiry = async (): Promise<void> => {
    try {
      setLoading(true);

      const consultantId = (session?.user as SessionUser)?.id;

      if (!consultantId) {
        setData([]);
        setFilteredData([]);
        return;
      }

      const response = await fetch(`/api/consultant/costing`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error('Failed to fetch data');
      }

      // Filter hanya data dengan status DEAL
      const dealInquiries = result.data.filter((inquiry: InquiryData) => inquiry.status === 'DEAL');

      const transformedData: TransformedInquiry[] = dealInquiries.map((inquiry: InquiryData) => {
        // TOTAL COST: Ambil dari costing.total jika ada, jika tidak 0
        const totalCost = inquiry.costing?.total || 0;

        return {
          id: inquiry.id,
          customer: inquiry.customer?.name || 'N/A',
          companyName: inquiry.customer?.company || 'Personal',
          contact: inquiry.customer?.phone || inquiry.customer?.email || 'N/A',
          inquiry: inquiry.title || 'N/A',
          destinations: inquiry.destination || 'N/A',
          pax: inquiry.pax || 0,
          dealDate: inquiry.updatedAt || inquiry.createdAt || '',
          totalCost,
          costingExists: !!inquiry.costing?.id,
          costingId: inquiry.costing?.id,
        };
      });

      setData(transformedData);
      setFilteredData(transformedData);
    } catch (error) {
      console.error('Error fetching data:', error);
      setData([]);
      setFilteredData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated' && (session?.user as SessionUser)?.id) {
      getDataInquiry();
    } else if (status === 'unauthenticated') {
      setLoading(false);
    }
  }, [status, session]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredData(data);
      setCurrentPage(1);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = data.filter((item: TransformedInquiry) => {
      return (
        item.customer?.toLowerCase().includes(searchLower) ||
        item.companyName?.toLowerCase().includes(searchLower) ||
        item.inquiry?.toLowerCase().includes(searchLower) ||
        item.destinations?.toLowerCase().includes(searchLower) ||
        item.contact?.toLowerCase().includes(searchLower)
      );
    });

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [searchTerm, data]);

  const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = (): void => {
    setSearchTerm('');
  };

  const handleBuatCosting = (item: TransformedInquiry): void => {
    setSelectedInquiryId(item.id);
    setShowModal(true);
  };

  const handleCloseModal = (): void => {
    setShowModal(false);
    setSelectedInquiryId(null);
    getDataInquiry(); // Refresh data setelah modal ditutup
  };

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const handlePageChange = (pageNumber: number): void => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevPage = (): void => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextPage = (): void => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getPageNumbers = (): (number | string)[] => {
    const pageNumbers: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  };

  // Hitung statistik - HANYA 3 KARTU
  const calculateStatistics = () => {
    const totalDeals = data.length;
    const totalCosts = data.reduce((sum, item) => sum + (item.totalCost || 0), 0);
    const inquiriesWithCosting = data.filter((item) => item.costingExists).length;

    return {
      totalDeals,
      totalCosts,
      inquiriesWithCosting,
    };
  };

  const { totalDeals, totalCosts, inquiriesWithCosting } = calculateStatistics();

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <svg
          className="w-16 h-16 text-red-500 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Unauthorized Access</h2>
        <p className="text-gray-600">Please login to access this page</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col px-16 py-8 gap-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Costing Management</h1>
          <p className="text-gray-600">Monitor dan kelola costing untuk layanan deal</p>
        </div>
      </div>

      {/* Statistics Cards - HANYA 3 KARTU */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">Total Deal</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">{totalDeals}</p>
            </div>
            <div className="bg-blue-600 rounded-full p-3">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">Total Cost</p>
              <p className="text-lg font-bold text-red-900 mt-1">{formatCurrency(totalCosts)}</p>
            </div>
            <div className="bg-red-600 rounded-full p-3">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">Costing Dibuat</p>
              <p className="text-2xl font-bold text-purple-900 mt-1">{inquiriesWithCosting}</p>
            </div>
            <div className="bg-purple-600 rounded-full p-3">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Cari customer, inquiry, destination..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full px-4 py-2 pl-10 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
            <span className="font-semibold">{data.length}</span> data
          </div>
        )}
      </div>

      {/* Table - SELLING PRICE & STATUS DIHAPUS */}
      <div className="overflow-x-auto shadow rounded-xl">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              {headTable.map((item: HeadTableItem, index: number) => (
                <th
                  key={index}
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
                    <p className="text-lg">
                      {searchTerm
                        ? `Tidak ada hasil untuk "${searchTerm}"`
                        : 'Belum ada data inquiry dengan status DEAL'}
                    </p>
                    {searchTerm && (
                      <button
                        onClick={clearSearch}
                        className="mt-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 underline"
                      >
                        Reset pencarian
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              currentData.map((item: TransformedInquiry) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm font-medium text-gray-900">{item.customer}</div>
                    <div className="text-xs text-gray-500">{item.companyName}</div>
                    <div className="text-xs text-gray-400">{item.contact}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm font-medium text-gray-900">{item.inquiry}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm text-gray-900">{item.destinations}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                      {item.pax}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center text-sm text-gray-900">
                    {formatDate(item.dealDate)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm font-medium text-red-600">
                      {formatCurrency(item.totalCost)}
                    </div>
                    {!item.costingExists && (
                      <div className="text-xs text-gray-500 mt-1">Belum ada costing</div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleBuatCosting(item)}
                      className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                        item.costingExists
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-orange-500 text-white hover:bg-orange-600'
                      }`}
                    >
                      {item.costingExists ? 'Edit Costing' : 'Buat Costing'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {filteredData.length > itemsPerPage && (
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            Menampilkan <span className="font-semibold">{startIndex + 1}</span> -{' '}
            <span className="font-semibold">{Math.min(endIndex, filteredData.length)}</span> dari{' '}
            <span className="font-semibold">{filteredData.length}</span> data
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentPage === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <div className="flex items-center gap-1">
              {getPageNumbers().map((pageNum, index) => (
                <React.Fragment key={index}>
                  {pageNum === '...' ? (
                    <span className="px-3 py-2 text-gray-500">...</span>
                  ) : (
                    <button
                      onClick={() => handlePageChange(pageNum as number)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )}
                </React.Fragment>
              ))}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentPage === totalPages
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      {data.length > 0 && (
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>
            Total: <span className="font-semibold">{data.length}</span> deal(s) • Costing dibuat:{' '}
            <span className="font-semibold">{inquiriesWithCosting}</span>
            {searchTerm && filteredData.length !== data.length && (
              <span className="ml-2">
                • Ditampilkan: <span className="font-semibold">{filteredData.length}</span>
              </span>
            )}
          </div>
          {searchTerm && (
            <button onClick={clearSearch} className="text-blue-600 hover:text-blue-700 font-medium">
              Tampilkan semua
            </button>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && selectedInquiryId && (
        <ModalBuatCosting
          visible={showModal}
          onClose={handleCloseModal}
          inquiryId={selectedInquiryId}
        />
      )}
    </div>
  );
}

export default CostingPage;

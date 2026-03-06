// components/tables/admin/ServiceTable.tsx

'use client';

import { useState } from 'react';

type Service = {
  id: string;
  companyName: string;
  picName: string;
  packageName: string;
  pax: number;
  totalAmount: number;
  totalPaid: number;
  outstanding: number;
  status: string;
  date: string;
};

interface ServiceTableProps {
  services: Service[];
}

export default function ServiceTable({ services }: ServiceTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Filter services
  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.packageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.picName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || service.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Lunas':
        return 'bg-green-100 text-green-800';
      case 'Sebagian':
        return 'bg-yellow-100 text-yellow-800';
      case 'Belum Dibayar':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Detail Layanan</h2>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Cari berdasarkan perusahaan, paket, atau PIC..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Semua Status</option>
            <option value="Lunas">Lunas</option>
            <option value="Sebagian">Sebagian</option>
            <option value="Belum Dibayar">Belum Dibayar</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-200 text-sm text-gray-600 text-left">
              <th className="py-4 px-3 font-semibold">Tanggal</th>
              <th className="py-4 px-3 font-semibold">Perusahaan</th>
              <th className="py-4 px-3 font-semibold">PIC</th>
              <th className="py-4 px-3 font-semibold">Paket</th>
              <th className="py-4 px-3 font-semibold text-center">Pax</th>
              <th className="py-4 px-3 font-semibold text-right">Total</th>
              <th className="py-4 px-3 font-semibold text-right">Dibayar</th>
              <th className="py-4 px-3 font-semibold text-right">Sisa</th>
              <th className="py-4 px-3 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredServices.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center">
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
                    <p className="text-lg font-medium text-gray-500">
                      {searchQuery || statusFilter !== 'all'
                        ? 'Tidak ada data yang sesuai dengan filter'
                        : 'Belum ada layanan'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredServices.map((service) => (
                <tr
                  key={service.id}
                  className="border-b border-gray-100 text-sm hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-3 text-gray-600">{formatDate(service.date)}</td>
                  <td className="py-4 px-3">
                    <div className="font-medium text-gray-900">{service.companyName}</div>
                  </td>
                  <td className="py-4 px-3 text-gray-700">{service.picName}</td>
                  <td className="py-4 px-3">
                    <div className="font-medium text-gray-900">{service.packageName}</div>
                  </td>
                  <td className="py-4 px-3 text-center text-gray-700">{service.pax}</td>
                  <td className="py-4 px-3 text-right font-semibold text-gray-900">
                    {formatCurrency(service.totalAmount)}
                  </td>
                  <td className="py-4 px-3 text-right font-medium text-green-600">
                    {formatCurrency(service.totalPaid)}
                  </td>
                  <td className="py-4 px-3 text-right font-medium text-red-600">
                    {formatCurrency(service.outstanding)}
                  </td>
                  <td className="py-4 px-3 text-center">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(service.status)}`}
                    >
                      {service.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {filteredServices.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center text-sm text-gray-600">
          <div>
            Menampilkan <span className="font-semibold">{filteredServices.length}</span> dari{' '}
            <span className="font-semibold">{services.length}</span> layanan
          </div>
          <div>
            Total Revenue:{' '}
            <span className="font-bold text-blue-600">
              {formatCurrency(
                filteredServices.reduce((sum, service) => sum + service.totalAmount, 0)
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

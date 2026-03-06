'use client';

import Link from 'next/link';
import { X } from 'lucide-react';

type MasterDataModalProps = {
  onClose: () => void;
};

export default function MasterDataModal({ onClose }: MasterDataModalProps) {
  // mapping nama master data ke route
  const masterDataItems = [
    { label: 'Hotel', href: '/admin/master/add/hotel' },
    { label: 'Restoran', href: '/admin/master/add/resto' },
    { label: 'Tiket Wisata', href: '/admin/master/add/attraction-ticket' },
    { label: 'Bus', href: '/admin/master/add/bus' },
    { label: 'Rental Car', href: '/admin/master/add/rental-car' },
    { label: 'Tempat Wisata', href: '/admin/master/add/tourist-spot' },
    { label: 'Paket Tour, Harga & Komisi', href: '/admin/master/add/package' },
  ];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-50">
      <div className="bg-white w-full sm:w-96 rounded-t-2xl p-5 space-y-4">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Tambah Master Data</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List Master Data */}
        <div className="grid grid-cols-1 gap-3">
          {masterDataItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose} // tutup modal setelah klik
              className="w-full text-left bg-blue-50 hover:bg-blue-100 text-gray-700 p-3 rounded-lg font-medium transition"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

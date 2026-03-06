// app/dashboard/consultant/rundown/EmptyState.tsx

import { Calendar, Plus, ArrowRight } from 'lucide-react';

interface EmptyStateProps {
  onAddDay?: () => void;
}

export function EmptyState({ onAddDay }: EmptyStateProps) {
  return (
    <div className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-2xl border-2 border-dashed border-gray-300 p-12">
      <div className="max-w-md mx-auto text-center space-y-6">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-indigo-100">
          <Calendar className="text-indigo-600" size={40} />
        </div>

        {/* Heading */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Mulai Buat Rundown</h3>
          <p className="text-gray-600">
            Belum ada jadwal perjalanan. Tambahkan hari pertama untuk memulai membuat rundown
            perjalanan yang detail dan terstruktur.
          </p>
        </div>

        {/* Features */}
        <div className="space-y-3 text-left bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-green-600 text-sm">✓</span>
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">Atur Jadwal Harian</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Buat jadwal detail untuk setiap hari perjalanan
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-green-600 text-sm">✓</span>
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">Tambah Aktivitas</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Hotel, transportasi, restoran, wisata, dan lainnya
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-green-600 text-sm">✓</span>
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">Export PDF</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Download rundown dalam format PDF professional
              </p>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        {onAddDay && (
          <button
            onClick={onAddDay}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3 group"
          >
            <Plus size={24} className="group-hover:rotate-90 transition-transform" />
            <span>Tambah Hari Pertama</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        )}

        {/* Help Text */}
        <p className="text-xs text-gray-500">
          💡 Tips: Setelah menambahkan hari, Anda dapat menambahkan berbagai aktivitas dan mengatur
          waktu untuk setiap aktivitas
        </p>
      </div>
    </div>
  );
}

// components/layout/Header.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, X, Menu } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';

export default function Header({ setSidebarOpen }: { setSidebarOpen: (open: boolean) => void }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [showConfirm, setShowConfirm] = useState(false);

  const role = session?.user?.role ?? null;

  const title =
    role === 'admin'
      ? 'Admin Panel'
      : role === 'sales'
        ? 'Sales Panel'
        : role === 'consultant'
          ? 'Consultant Panel'
          : 'Dashboard';

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.replace('/login');
  };

  return (
    <>
      <header className="w-full bg-white border-b shadow-sm flex items-center justify-between px-6 h-[76px]">
        {/* Mobile Hamburger */}
        <button onClick={() => setSidebarOpen(true)} className="sm:hidden text-gray-600 mr-3">
          <Menu size={24} />
        </button>

        <h1 className="text-lg font-semibold flex-1">{title}</h1>

        <button
          onClick={() => setShowConfirm(true)}
          className="flex items-center gap-1 text-gray-600 hover:text-red-600 transition"
        >
          <LogOut size={18} />
          <span className="text-sm hidden sm:inline cursor-pointer">Logout</span>
        </button>
      </header>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white w-11/12 max-w-sm p-6 rounded-xl shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Konfirmasi Logout</h2>
              <button
                onClick={() => setShowConfirm(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-6">Yakin ingin keluar?</p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 bg-gray-200 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

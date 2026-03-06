// app/dashboard/owner/layout.tsx

'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useState, useEffect } from 'react';
import { useAuth } from '@/app/api/auth/authProviders';
import { useRouter } from 'next/navigation';

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // Jika tidak ada user (logout), redirect ke login
      if (!user) {
        router.push('/login');
        return;
      }
      // Jika ada user tapi bukan owner, redirect ke unauthorized
      if (user.role !== 'owner') {
        router.push('/unauthorized');
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'owner') {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar role={user.role} open={open} setOpen={setOpen} />

      <div className="flex flex-col flex-1 h-full overflow-hidden">
        <Header setSidebarOpen={setOpen} />
        <main className="flex-1 flex flex-col h-full overflow-y-auto ml-0">{children}</main>
      </div>
    </div>
  );
}

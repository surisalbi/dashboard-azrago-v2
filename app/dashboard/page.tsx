// app/dashboard/page.tsx

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function DashboardRouter() {
  const router = useRouter();
  const { data: session, status } = useSession();

  // Loading status dari NextAuth
  if (status === 'loading') {
    return (
      <div className="h-screen flex items-center justify-center text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  // Tidak ada session -> lempar ke login
  if (!session?.user) {
    router.push('/login');
    return null;
  }

  // Ambil role user
  const role = session.user.role;

  useEffect(() => {
    if (!role) {
      router.push('/login');
      return;
    }

    switch (role) {
      case 'sales':
        router.push('/dashboard/sales');
        break;

      case 'consultant':
        router.push('/dashboard/consultant');
        break;

      case 'admin':
        router.push('/dashboard/admin');
        break;

      case 'owner':
        router.push('/dashboard/owner');
        break;

      default:
        router.push('/login');
    }
  }, [role, router]);

  return (
    <div className="h-screen flex items-center justify-center text-gray-500">Redirecting...</div>
  );
}

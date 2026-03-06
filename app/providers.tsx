// app/providers.tsx

'use client';

import { SessionProvider } from 'next-auth/react';
import { AuthProvider } from '@/app/api/auth/authProviders';
import { Toaster } from 'sonner';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthProvider>
        {children}
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </SessionProvider>
  );
}

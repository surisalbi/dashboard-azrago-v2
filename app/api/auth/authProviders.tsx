// app/api/auth/authProviders.tsx

'use client';

import { createContext, useContext } from 'react';
import { useSession } from 'next-auth/react';

type AuthUser = {
  id: string;
  username: string;
  fullname?: string;
  role: string;
} | null;

type AuthContextType = {
  user: AuthUser;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();

  const user: AuthUser = session?.user
    ? {
        id: session.user.id,
        username: session.user.username,
        fullname: session.user.fullname,
        role: session.user.role,
      }
    : null;

  return (
    <AuthContext.Provider value={{ user, loading: status === 'loading' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function useDisplayName() {
  const { user } = useAuth();
  return user?.fullname || user?.username || 'Guest';
}

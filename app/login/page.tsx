// app/login/page.tsx

'use client';

import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    try {
      const result: any = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error('Username atau password salah');
        setLoading(false);
        return;
      }

      const session = await fetch('/api/auth/session').then((res) => res.json());

      toast.success('Login berhasil');

      if (session?.user?.role === 'admin') router.push('/dashboard/admin/dashboard');
      else if (session?.user?.role === 'sales') router.push('/dashboard/sales/dashboard');
      else if (session?.user?.role === 'consultant') router.push('/dashboard/consultant/dashboard');
      else if (session?.user?.role === 'owner') router.push('/dashboard/owner/dashboard');
      else router.push('/unauthorized');
    } catch (err) {
      console.error(err);
      toast.error('Terjadi kesalahan saat login');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* BACKGROUND */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-sky-400 to-yellow-400" />

      {/* GLOW */}
      <div className="absolute w-72 h-72 bg-green-300/30 rounded-full blur-[90px] top-10 left-5 animate-pulse" />
      <div className="absolute w-96 h-96 bg-emerald-200/25 rounded-full blur-[130px] bottom-[-40px] right-[-20px] animate-pulse" />

      {/* GRID */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:24px_24px] opacity-10" />

      {/* CARD */}
      <div className="w-full max-w-sm relative z-10 bg-white/20 backdrop-blur-xl shadow-2xl border border-white/30 rounded-3xl p-8 text-white">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold drop-shadow-lg">Dashboard Azrago Portal 1</h1>
          <p className="text-sm text-white/80 mt-1">Masuk ke dashboard kamu</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              className="rounded-xl px-4 py-2.5 text-sm text-gray-800 bg-white/90 border border-white/50 focus:ring-2 focus:ring-yellow-500 outline-none"
              required
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="rounded-xl px-4 py-2.5 text-sm text-gray-800 bg-white/90 border border-white/50 focus:ring-2 focus:ring-yellow-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex items-center justify-center gap-2 bg-white/20 text-white py-2.5 rounded-xl text-sm font-semibold shadow-lg backdrop-blur-md border border-white/40 hover:bg-white/30 active:scale-[0.97] transition-all disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sedang login...
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <p className="text-center text-xs text-white/70 mt-6">
          © {new Date().getFullYear()} Dashboard Ops
        </p>
      </div>

      {/* OVERLAY LOADING */}
      {loading && (
        <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-white">
            <Loader2 className="w-10 h-10 animate-spin" />
            <p className="text-sm font-medium tracking-wide">Memverifikasi akun...</p>
          </div>
        </div>
      )}
    </div>
  );
}

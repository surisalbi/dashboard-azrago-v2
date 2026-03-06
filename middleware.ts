// middleware.ts

import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const role = token?.role;
    const pathname = req.nextUrl.pathname;

    // Jika tidak login → arahkan ke login
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // Jika role hilang → logout paksa
    if (!role) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // Proteksi ADMIN
    if (pathname.startsWith('/dashboard/admin') && role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', req.url));
    }

    // Proteksi SALES
    if (pathname.startsWith('/dashboard/sales') && role !== 'sales') {
      return NextResponse.redirect(new URL('/unauthorized', req.url));
    }

    // Proteksi CONSULTANT
    if (pathname.startsWith('/dashboard/consultant') && role !== 'consultant') {
      return NextResponse.redirect(new URL('/unauthorized', req.url));
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: '/login',
    },
  }
);

export const config = {
  matcher: ['/dashboard/:path*'],
};

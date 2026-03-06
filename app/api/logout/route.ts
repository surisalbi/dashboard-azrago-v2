// app/api/logout/route.ts

import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const response = NextResponse.json({ message: 'Logout berhasil' });

    // Hapus cookie auth_token dengan meng-set maxAge 0
    response.cookies.set('auth_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: 'Terjadi kesalahan saat logout' }, { status: 500 });
  }
}

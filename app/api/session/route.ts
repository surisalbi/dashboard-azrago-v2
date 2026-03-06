// app/api/session/route.ts

import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('/auth/session', {
      credentials: 'include',
    });

    const data = await res.json();

    return NextResponse.json({ user: data.user || null });
  } catch (err) {
    console.error('Session API error:', err);
    return NextResponse.json({ user: null });
  }
}

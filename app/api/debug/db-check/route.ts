import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Adjust import path if needed (e.g. ../../../lib/prisma)

export async function GET() {
  try {
    const userCount = await prisma.user.count();
    const inquiryCount = await prisma.inquiry.count();
    // Also check for users with role 'OWNER' or similar if relevant
    // Assuming 'role' is a string field based on schema
    const users = await prisma.user.groupBy({
      by: ['role'],
      _count: true,
    });

    return NextResponse.json({
      status: 'connected',
      counts: { userCount, inquiryCount },
      roles: users,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, stack: e.stack }, { status: 500 });
  }
}

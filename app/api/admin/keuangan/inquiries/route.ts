// app/api/admin/keuangan/inquiries/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userRole = session?.user?.role?.toUpperCase();

    if (!session?.user?.id || userRole !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const inquiries = await prisma.inquiry.findMany({
      where: {
        OR: [{ statusInquiry: 'DEAL' }, { statusInquiry: 'HOLD' }, { statusInquiry: 'EXPIRED' }],
      },
      select: {
        id: true,
        companyName: true,
        picName: true,
        inquiryDate: true,
        statusInquiry: true,
        payments: {
          select: {
            amount: true,
          },
        },
      },
      orderBy: {
        inquiryDate: 'desc',
      },
    });

    const options = inquiries.map((inquiry: any) => ({
      id: inquiry.id,
      companyName: inquiry.companyName,
      picName: inquiry.picName,
      inquiryDate: inquiry.inquiryDate.toISOString(),
      totalPayments: inquiry.payments.reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0),
      statusInquiry: inquiry.statusInquiry,
    }));

    return NextResponse.json({
      success: true,
      data: options,
    });
  } catch (error) {
    console.error('GET /api/admin/keuangan/inquiries error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
      },
      { status: 500 }
    );
  }
}

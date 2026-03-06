// app/api/admin/keuangan/overview/[inquiryId]/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req: Request, { params }: { params: Promise<{ inquiryId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    const userRole = session?.user?.role?.toUpperCase();

    if (!session?.user?.id || userRole !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { inquiryId } = await params;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: {
        lead: true,
        payments: true,
        financeReport: true,
        costing: true,
      },
    });

    if (!inquiry) {
      return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });
    }

    const totalAmount = Number(inquiry.costing?.total || 0);
    const receivedAmount = inquiry.payments
      .filter((p: any) => p.status === 'VERIFIED')
      .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
    const dpAmount = inquiry.payments
      .filter((p: any) => p.paymentType === 'DP' && p.status === 'VERIFIED')
      .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
    const finalAmount = inquiry.payments
      .filter((p: any) => p.paymentType === 'PELUNASAN' && p.status === 'VERIFIED')
      .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);

    const overview = {
      inquiryId: inquiry.id,
      companyName: inquiry.companyName,
      picName: inquiry.picName,
      contact: inquiry.contact,
      totalAmount,
      receivedAmount,
      pendingAmount: totalAmount - receivedAmount,
      dpAmount,
      finalAmount,
      profit: Number(inquiry.financeReport?.profit || 0),
      loss: Number(inquiry.financeReport?.loss || 0),
      inquiryDate: inquiry.inquiryDate.toISOString(),
      statusInquiry: inquiry.statusInquiry || 'HOLD',
      paymentStatus: inquiry.paymentSummary,
    };

    return NextResponse.json({
      success: true,
      data: overview,
    });
  } catch (error) {
    console.error('GET /api/admin/keuangan/overview/[inquiryId] error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
      },
      { status: 500 }
    );
  }
}

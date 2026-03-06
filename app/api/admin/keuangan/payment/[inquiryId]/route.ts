// app/api/admin/keuangan/payment/[inquiryId]/route.ts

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

    const payments = await prisma.payment.findMany({
      where: { inquiryId },
      include: {
        verifier: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: {
        paymentDate: 'desc',
      },
    });

    const paymentRows = payments.map((payment: any) => ({
      id: payment.id,
      inquiryId: payment.inquiryId,
      type: payment.paymentType,
      status: payment.status,
      amount: Number(payment.amount || 0),
      title: payment.title,
      paymentDate: payment.paymentDate.toISOString(),
      dueDate: payment.dueDate?.toISOString(),
      proofUrl: payment.proofUrl,
      receiptUrl: payment.receiptUrl,
      verifiedBy: payment.verifier?.fullname,
      verifiedAt: payment.verifiedAt?.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: paymentRows,
    });
  } catch (error) {
    console.error('GET /api/admin/keuangan/payment/[inquiryId] error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
      },
      { status: 500 }
    );
  }
}

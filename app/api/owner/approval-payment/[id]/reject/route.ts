// app/api/owner/approval-payment/[id]/reject/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { reason, notes } = body;

    // Check session
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const userRole = session.user.role?.toUpperCase();

    if (userRole !== 'OWNER' && userRole !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Owner or Admin access required' },
        { status: 403 }
      );
    }

    if (!reason) {
      return NextResponse.json(
        { success: false, error: 'Rejection reason is required' },
        { status: 400 }
      );
    }

    // Get payment details
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            paymentStatus: true,
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json({ success: false, error: 'Payment not found' }, { status: 404 });
    }

    if (payment.status !== 'UPLOADED') {
      return NextResponse.json(
        { success: false, error: 'Payment is not in UPLOADED status' },
        { status: 400 }
      );
    }

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update payment status to REJECTED
      const updatedPayment = await tx.payment.update({
        where: { id },
        data: {
          status: 'REJECTED',
          verifiedBy: userId,
          verifiedAt: new Date(),
          notes: `${notes || payment.notes || ''}\n\nRejected by ${session.user.fullname}. Reason: ${reason}`.trim(),
        },
      });

      // TODO: Send notification to sales
      // await sendNotification(...);

      return updatedPayment;
    });

    return NextResponse.json({
      success: true,
      message: 'Payment rejected successfully',
      data: result,
    });
  } catch (error) {
    console.error('[REJECT PAYMENT ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

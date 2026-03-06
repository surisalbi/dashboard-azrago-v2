// app/api/owner/approval-payment/[id]/approve/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { notes } = body;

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

    // Get payment details
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            paymentStatus: true,
            financeReport: true,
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
      // Update payment status
      const updatedPayment = await tx.payment.update({
        where: { id },
        data: {
          status: 'VERIFIED',
          verifiedBy: userId,
          verifiedAt: new Date(),
          notes: notes ? `${payment.notes || ''}\n\nApproved by ${session.user.fullname}: ${notes}`.trim() : payment.notes,
        },
      });

      // Update payment status based on payment type
      if (payment.inquiry.paymentStatus) {
        if (payment.paymentType === 'DP') {
          await tx.paymentStatus.update({
            where: { inquiryId: payment.inquiryId },
            data: {
              dpPaid: true,
              approvedOwner: true,
              updatedAt: new Date(),
            },
          });
        } else if (payment.paymentType === 'PELUNASAN') {
          await tx.paymentStatus.update({
            where: { inquiryId: payment.inquiryId },
            data: {
              fullyPaid: true,
              approvedOwner: true,
              updatedAt: new Date(),
            },
          });
        }
      }

      // Update finance report if exists
      if (payment.inquiry.financeReport) {
        if (payment.paymentType === 'DP') {
          await tx.financeReport.update({
            where: { inquiryId: payment.inquiryId },
            data: {
              dpReceiptUrl: payment.receiptUrl || payment.proofUrl,
              updatedAt: new Date(),
            },
          });
        } else if (payment.paymentType === 'PELUNASAN') {
          await tx.financeReport.update({
            where: { inquiryId: payment.inquiryId },
            data: {
              finalReceiptUrl: payment.receiptUrl || payment.proofUrl,
              updatedAt: new Date(),
            },
          });
        }
      }

      return updatedPayment;
    });

    return NextResponse.json({
      success: true,
      message: 'Payment approved successfully',
      data: result,
    });
  } catch (error) {
    console.error('[APPROVE PAYMENT ERROR]', error);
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

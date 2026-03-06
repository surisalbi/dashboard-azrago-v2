// app/api/owner/dashboard/approvals/[type]/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ type: string; id: string }> }
) {
  try {
    const { type, id } = await params;
    const body = await request.json();
    const { action } = body; // 'approve' or 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (type === 'payment') {
      // Handle payment approval/rejection
      const newStatus = action === 'approve' ? 'VERIFIED' : 'REJECTED';

      const payment = await prisma.payment.update({
        where: { id },
        data: {
          status: newStatus,
          verifiedAt: new Date(),
        },
        include: {
          inquiry: {
            include: {
              paymentStatus: true,
            },
          },
        },
      });

      // Update payment status
      if (payment.inquiry.paymentStatus) {
        if (payment.paymentType === 'DP') {
          await prisma.paymentStatus.update({
            where: { inquiryId: payment.inquiryId },
            data: {
              dpPaid: action === 'approve',
              approvedOwner: action === 'approve',
              updatedAt: new Date(),
            },
          });
        } else if (payment.paymentType === 'PELUNASAN') {
          await prisma.paymentStatus.update({
            where: { inquiryId: payment.inquiryId },
            data: {
              fullyPaid: action === 'approve',
              approvedOwner: action === 'approve',
              updatedAt: new Date(),
            },
          });
        }
      }

      // TODO: Send notification to sales/consultant
      // await sendNotification(...);

      return NextResponse.json({
        success: true,
        message: `Payment ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        data: payment,
      });
    } else if (type === 'invoice') {
      // Handle invoice approval/rejection
      const newStatus = action === 'approve' ? 'DONE' : 'CANCELLED';

      const invoice = await prisma.invoiceAssignment.update({
        where: { id },
        data: {
          status: newStatus,
          isComplete: action === 'approve',
          updatedAt: new Date(),
        },
        include: {
          inquiry: {
            include: {
              lead: true,
            },
          },
        },
      });

      // TODO: Send notification to consultant
      // await sendNotification(...);

      return NextResponse.json({
        success: true,
        message: `Invoice ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
        data: invoice,
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid type. Must be "payment" or "invoice"' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('[APPROVAL ACTION ERROR]', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

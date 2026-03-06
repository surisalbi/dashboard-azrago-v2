// app/api/owner/approval-invoice/[id]/approve/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { pusherServer } from '@/utils/pusher';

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

    // Get invoice details
    const invoice = await prisma.invoiceAssignment.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            paymentStatus: true,
            financeReport: true,
            lead: {
              select: {
                companyName: true,
              },
            },
          },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    if (invoice.status === 'APPROVED_BY_OWNER' || invoice.status === 'DONE') {
      return NextResponse.json({ success: false, error: 'Invoice is already approved' }, { status: 400 });
    }

    if (invoice.status === 'CANCELLED') {
      return NextResponse.json({ success: false, error: 'Cannot approve cancelled invoice' }, { status: 400 });
    }

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update invoice status to APPROVED_BY_OWNER
      const updatedInvoice = await tx.invoiceAssignment.update({
        where: { id },
        data: {
          status: 'APPROVED_BY_OWNER',
          isComplete: true,
          notes: notes ? `${invoice.notes || ''}\n\nApproved by ${session.user.fullname}: ${notes}`.trim() : invoice.notes,
          adminId: userRole === 'ADMIN' ? userId : invoice.adminId, // Update admin if admin approving
          updatedAt: new Date(),
        },
      });

      // Update payment status if exists
      if (invoice.inquiry.paymentStatus) {
        await tx.paymentStatus.update({
          where: { inquiryId: invoice.inquiryId },
          data: {
            invoiceRequest: true,
            approvedOwner: true,
            notifyOwner: true,
            updatedAt: new Date(),
          },
        });
      }

      // Update finance report if exists
      if (invoice.inquiry.financeReport) {
        await tx.financeReport.update({
          where: { inquiryId: invoice.inquiryId },
          data: {
            updatedAt: new Date(),
          },
        });
      }

      // Trigger Pusher notification for Admin
      try {
        await pusherServer.trigger('invoice-updates', 'invoice-status-updated', {
          invoiceId: updatedInvoice.id,
          newStatus: 'APPROVED_BY_OWNER',
          updatedBy: session.user.fullname,
          timestamp: new Date().toISOString(),
          invoice: {
            id: updatedInvoice.id,
            status: 'APPROVED_BY_OWNER',
            inquiryId: updatedInvoice.inquiryId,
            companyName: invoice.inquiry.lead?.companyName || invoice.inquiry.companyName,
            picName: invoice.inquiry.picName,
          },
        });
      } catch (pusherError) {
        console.error('Pusher trigger failed:', pusherError);
      }

      return updatedInvoice;
    });

    return NextResponse.json({
      success: true,
      message: 'Invoice approved successfully',
      data: result,
    });
  } catch (error) {
    console.error('[APPROVE INVOICE ERROR]', error);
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

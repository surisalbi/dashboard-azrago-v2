// app/api/owner/approval-invoice/[id]/reject/route.ts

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

    // Get invoice details
    const invoice = await prisma.invoiceAssignment.findUnique({
      where: { id },
      include: {
        inquiry: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    if (invoice.status === 'CANCELLED') {
      return NextResponse.json({ success: false, error: 'Invoice is already cancelled' }, { status: 400 });
    }

    if (invoice.status === 'DONE') {
      return NextResponse.json({ success: false, error: 'Cannot reject a completed invoice' }, { status: 400 });
    }

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update invoice status to CANCELLED
      const updatedInvoice = await tx.invoiceAssignment.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          isComplete: false,
          notes: `${invoice.notes || ''}\n\nRejected by ${session.user.fullname}. Reason: ${reason}${notes ? ` Notes: ${notes}` : ''}`.trim(),
          updatedAt: new Date(),
        },
      });

      // TODO: Send notification to consultant
      // await sendNotification(...);

      return updatedInvoice;
    });

    return NextResponse.json({
      success: true,
      message: 'Invoice rejected successfully',
      data: result,
    });
  } catch (error) {
    console.error('[REJECT INVOICE ERROR]', error);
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

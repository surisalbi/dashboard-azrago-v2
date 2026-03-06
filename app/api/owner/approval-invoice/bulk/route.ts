// app/api/owner/approval-invoice/bulk/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, invoiceIds, adminId, reason, notes } = body;

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Admin ID is required',
        },
        { status: 400 }
      );
    }

    if (!invoiceIds || !Array.isArray(invoiceIds) || invoiceIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invoice IDs are required',
        },
        { status: 400 }
      );
    }

    if (!['approve', 'reject', 'review'].includes(action)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid action. Must be "approve", "reject", or "review"',
        },
        { status: 400 }
      );
    }

    if (action === 'reject' && !reason) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rejection reason is required',
        },
        { status: 400 }
      );
    }

    // Verify admin exists
    const admin = await prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid admin credentials',
        },
        { status: 403 }
      );
    }

    // Get all invoices to verify they exist and are in correct status
    const invoices = await prisma.invoiceAssignment.findMany({
      where: {
        id: {
          in: invoiceIds,
        },
      },
      include: {
        inquiry: {
          include: {
            paymentStatus: true,
          },
        },
      },
    });

    if (invoices.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No invoices found',
        },
        { status: 404 }
      );
    }

    // Filter invoices based on action requirements
    let validInvoices = invoices;
    if (action === 'approve') {
      validInvoices = invoices.filter(
        (invoice) => invoice.status !== 'DONE' && invoice.status !== 'CANCELLED'
      );
    } else if (action === 'reject') {
      validInvoices = invoices.filter(
        (invoice) => invoice.status !== 'CANCELLED' && invoice.status !== 'DONE'
      );
    } else if (action === 'review') {
      validInvoices = invoices.filter((invoice) => invoice.status === 'SENT');
    }

    if (validInvoices.length === 0) {
      const errorMsg =
        action === 'approve'
          ? 'No invoices in valid state for approval'
          : action === 'reject'
            ? 'No invoices in valid state for rejection'
            : 'No invoices in SENT status for review';

      return NextResponse.json(
        {
          success: false,
          error: errorMsg,
        },
        { status: 400 }
      );
    }

    // Start bulk transaction
    const results = await prisma.$transaction(async (tx) => {
      const updatedInvoices = [];
      const now = new Date();

      for (const invoice of validInvoices) {
        let status: any;
        let isComplete = false;

        if (action === 'approve') {
          status = 'DONE';
          isComplete = true;
        } else if (action === 'reject') {
          status = 'CANCELLED';
          isComplete = false;
        } else if (action === 'review') {
          status = 'ONPROGRESS';
          isComplete = false;
        }

        // Update invoice
        const updatedInvoice = await tx.invoiceAssignment.update({
          where: { id: invoice.id },
          data: {
            status,
            isComplete,
            notes:
              action === 'reject'
                ? `${notes || ''}\n\nAlasan penolakan: ${reason}`.trim()
                : notes || invoice.notes,
            updatedAt: now,
          },
        });

        // Update payment status for approved invoices
        if (action === 'approve' && invoice.inquiry.paymentStatus) {
          await tx.paymentStatus.update({
            where: { inquiryId: invoice.inquiryId },
            data: {
              invoiceRequest: true,
              notifyOwner: true,
              updatedAt: now,
            },
          });
        }

        updatedInvoices.push(updatedInvoice);

        // Create audit log for each invoice
        await tx.invoiceAssignment.create({
          data: {
            inquiryId: invoice.inquiryId,
            consultantId: invoice.consultantId,
            salesId: invoice.salesId,
            adminId: adminId,
            status,
            notes: `Invoice ${action} in bulk by ${admin.fullname}. ${action === 'reject' ? `Reason: ${reason}. ` : ''}${notes || ''}`,
            assignedAt: now,
            isComplete,
            calculatedGrandTotal: invoice.calculatedGrandTotal,
            calculatedPricePerPax: invoice.calculatedPricePerPax,
          },
        });
      }

      return updatedInvoices;
    });

    // Calculate summary
    const summary = {
      totalProcessed: results.length,
      totalAmount: results.reduce((sum, invoice) => sum + (invoice.calculatedGrandTotal || 0), 0),
      successCount: results.length,
      failedCount: invoiceIds.length - results.length,
      action,
      timestamp: new Date(),
    };

    // TODO: Send bulk notifications
    // await sendBulkNotification(...);

    return NextResponse.json({
      success: true,
      message: `Successfully ${action} ${results.length} invoices`,
      data: {
        results,
        summary,
      },
    });
  } catch (error) {
    console.error('[BULK INVOICE ACTION ERROR]', error);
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

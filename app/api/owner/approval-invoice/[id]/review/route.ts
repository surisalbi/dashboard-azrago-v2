// app/api/owner/approval-invoice/[id]/review/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { adminId, notes } = body;

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Admin ID is required',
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

    // Get invoice details - FIX: consultant langsung dari invoiceAssignment
    const invoice = await prisma.invoiceAssignment.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            sales: {
              // Include sales dari inquiry jika diperlukan
              select: {
                id: true,
                fullname: true,
              },
            },
          },
        },
        consultant: {
          // Consultant langsung dari invoiceAssignment
          select: {
            id: true,
            fullname: true,
          },
        },
        sales: {
          // Sales dari invoiceAssignment
          select: {
            id: true,
            fullname: true,
          },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invoice not found',
        },
        { status: 404 }
      );
    }

    if (invoice.status !== 'SENT') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invoice is not in SENT status',
        },
        { status: 400 }
      );
    }

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update invoice status to ONPROGRESS
      const updatedInvoice = await tx.invoiceAssignment.update({
        where: { id },
        data: {
          status: 'ONPROGRESS',
          notes: notes || invoice.notes,
          updatedAt: new Date(),
        },
      });

      // Create audit log (HISTORY RECORD)
      await tx.invoiceAssignment.create({
        data: {
          inquiryId: invoice.inquiryId,
          consultantId: invoice.consultantId,
          salesId: invoice.salesId,
          adminId: adminId,
          status: 'ONPROGRESS',
          notes: `Invoice sent for review by ${admin.fullname}. ${notes || ''}`,
          assignedAt: new Date(),
          isComplete: false,
          calculatedGrandTotal: invoice.calculatedGrandTotal,
          calculatedPricePerPax: invoice.calculatedPricePerPax,
        },
      });

      // TODO: Send notification to consultant
      // await sendNotification(...);

      return updatedInvoice;
    });

    return NextResponse.json({
      success: true,
      message: 'Invoice sent for review successfully',
      data: result,
    });
  } catch (error) {
    console.error('[SEND FOR REVIEW ERROR]', error);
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

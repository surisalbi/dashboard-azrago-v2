// app/api/admin/invoice/payments/[inquiryId]/batch/route.ts

// Original code commented out for reference
{
  /*
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ inquiryId: string }> }
) {
  try {
    // AWAIT the params promise!
    const { inquiryId } = await params;

    const body = await request.json();

    // Validasi
    if (!body.payments || !Array.isArray(body.payments) || body.payments.length === 0) {
      return NextResponse.json(
        { error: 'Payments array is required and must not be empty' },
        { status: 400 }
      );
    }

    // Verify inquiry exists
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: { costing: true },
    });

    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    // Tot grand total
    const grandTotal = inquiry.costing?.total || 0;

    // Get existing verified payments
    const existingPayments = await prisma.payment.findMany({
      where: { inquiryId, status: 'VERIFIED' },
    });

    const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);

    // Calculate total of new payments
    const newPaymentsTotal = body.payments.reduce(
      (sum: number, p: any) => sum + (parseFloat(p.amount) || 0),
      0
    );

    // Validate total doesn't exceed outstanding
    const outstanding = grandTotal - totalPaid;
    if (newPaymentsTotal > outstanding) {
      return NextResponse.json(
        {
          error: 'Total payment amount exceeds remaining balance',
          details: {
            grandTotal,
            totalPaid,
            outstanding,
            newPaymentsTotal,
            exceededBy: newPaymentsTotal - outstanding,
          },
        },
        { status: 400 }
      );
    }

    // Prepare payments data - REMOVE paymentNumber!
    const paymentsData = body.payments.map((payment: any) => {
      return {
        inquiryId,
        title: payment.title || `Pembayaran ${payment.paymentType}`,
        amount: parseFloat(payment.amount),
        paymentType: payment.paymentType,
        paymentDate: payment.paymentDate ? new Date(payment.paymentDate) : new Date(),
        dueDate: payment.dueDate ? new Date(payment.dueDate) : null,
        proofUrl: payment.proofUrl || null,
        notes: payment.notes || null,
        bankName: payment.bankName || null,
        accountName: payment.accountName || null,
        accountNumber: payment.accountNumber || null,
        status: payment.proofUrl ? 'UPLOADED' : 'PENDING',
        method: 'MANUAL',
        currency: 'IDR',
      };
    });

    // Create all payments in a transaction
    const createdPayments = await prisma.$transaction(
      paymentsData.map((data) => prisma.payment.create({ data }))
    );

    // Update inquiry payment SUMMARY (not paymentStatus relation)
    const newTotalPaid = totalPaid + newPaymentsTotal;
    const percentagePaid = grandTotal > 0 ? (newTotalPaid / grandTotal) * 100 : 0;

    let paymentSummary = 'UNPAID';
    if (percentagePaid >= 100) {
      paymentSummary = 'FULLY_PAID';
    } else if (percentagePaid >= 50) {
      paymentSummary = 'DP_PAID';
    } else if (percentagePaid > 0) {
      paymentSummary = 'PARTIAL_PAID';
    }

    await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { paymentSummary }, // CORRECT: Update the string field
    });

    return NextResponse.json(
      {
        success: true,
        message: `Successfully created ${createdPayments.length} payment(s)`,
        payments: createdPayments.map((payment) => ({
          ...payment,
          paymentDate: payment.paymentDate.toISOString(),
          dueDate: payment.dueDate?.toISOString() || null,
          createdAt: payment.createdAt.toISOString(),
          updatedAt: payment.updatedAt.toISOString(),
        })),
        summary: {
          totalPaid: newTotalPaid,
          outstanding: grandTotal - newTotalPaid,
          percentagePaid: Math.round(percentagePaid * 100) / 100,
          paymentSummary,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to create payments',
        message: error instanceof Error ? error.message : 'Unknown error',
        details:
          process.env.NODE_ENV === 'development'
            ? error instanceof Error
              ? error.stack
              : String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}
*/
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma, Prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ inquiryId: string }> }
) {
  try {
    // AWAIT the params promise
    const { inquiryId } = await params;

    const body = await request.json();

    // Validasi
    if (!body.payments || !Array.isArray(body.payments) || body.payments.length === 0) {
      return NextResponse.json(
        { error: 'Payments array is required and must not be empty' },
        { status: 400 }
      );
    }

    // Verify inquiry exists
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: { costing: true },
    });

    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    // Get grand total
    const grandTotal = Number(inquiry.costing?.total || 0);

    // Get existing verified payments
    const existingPayments = await prisma.payment.findMany({
      where: { inquiryId, status: 'VERIFIED' },
    });

    const totalPaid = existingPayments.reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);

    // Calculate total of new payments
    const newPaymentsTotal = body.payments.reduce(
      (sum: number, p: any) => sum + (parseFloat(p.amount) || 0),
      0
    );

    // Validate total doesn't exceed outstanding
    const outstanding = grandTotal - totalPaid;
    if (newPaymentsTotal > outstanding) {
      return NextResponse.json(
        {
          error: 'Total payment amount exceeds remaining balance',
          details: {
            grandTotal,
            totalPaid,
            outstanding,
            newPaymentsTotal,
            exceededBy: newPaymentsTotal - outstanding,
          },
        },
        { status: 400 }
      );
    }

    // PERBAIKAN: Define proper type for payment data
    type PaymentCreateInput = Prisma.PaymentCreateInput;

    // Prepare payments data with explicit typing
    const paymentsData: Prisma.PaymentCreateInput[] = body.payments.map((payment: any) => {
      return {
        inquiry: {
          connect: { id: inquiryId },
        },
        title: payment.title || `Pembayaran ${payment.paymentType}`,
        amount: parseFloat(payment.amount),
        paymentType: payment.paymentType,
        paymentDate: payment.paymentDate ? new Date(payment.paymentDate) : new Date(),
        dueDate: payment.dueDate ? new Date(payment.dueDate) : null,
        proofUrl: payment.proofUrl || null,
        notes: payment.notes || null,
        bankName: payment.bankName || null,
        accountName: payment.accountName || null,
        accountNumber: payment.accountNumber || null,
        status: payment.proofUrl ? 'UPLOADED' : 'PENDING',
        method: 'MANUAL',
        currency: 'IDR',
      };
    });

    // Create all payments in a transaction with proper typing
    const createdPayments = await prisma.$transaction(
      paymentsData.map((data: Prisma.PaymentCreateInput) => prisma.payment.create({ data }))
    );

    // Update inquiry payment SUMMARY
    const newTotalPaid = totalPaid + newPaymentsTotal;
    const percentagePaid = grandTotal > 0 ? (newTotalPaid / grandTotal) * 100 : 0;

    let paymentSummary = 'UNPAID';
    if (percentagePaid >= 100) {
      paymentSummary = 'FULLY_PAID';
    } else if (percentagePaid >= 50) {
      paymentSummary = 'DP_PAID';
    } else if (percentagePaid > 0) {
      paymentSummary = 'PARTIAL_PAID';
    }

    await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { paymentSummary },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Successfully created ${createdPayments.length} payment(s)`,
        payments: createdPayments.map((payment: any) => ({
          ...payment,
          paymentDate: payment.paymentDate.toISOString(),
          dueDate: payment.dueDate?.toISOString() || null,
          createdAt: payment.createdAt.toISOString(),
          updatedAt: payment.updatedAt.toISOString(),
        })),
        summary: {
          totalPaid: newTotalPaid,
          outstanding: grandTotal - newTotalPaid,
          percentagePaid: Math.round(percentagePaid * 100) / 100,
          paymentSummary,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Batch payment creation error:', error);

    return NextResponse.json(
      {
        error: 'Failed to create payments',
        message: error instanceof Error ? error.message : 'Unknown error',
        details:
          process.env.NODE_ENV === 'development'
            ? error instanceof Error
              ? error.stack
              : String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}

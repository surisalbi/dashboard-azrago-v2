// app/api/admin/invoice/payments/[inquiryId]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma, Prisma } from '@/lib/prisma';

// Definisikan tipe untuk inquiry dengan relasi
type InquiryWithCostingAndPayments = Prisma.InquiryGetPayload<{
  include: {
    costing: true;
    payments: true;
  };
}>;

// Tipe untuk payment dengan relasi
type PaymentWithRelations = Prisma.PaymentGetPayload<{
  include: {
    inquiry: {
      select: {
        id: true;
        companyName: true;
        picName: true;
      };
    };
    verifier: {
      select: {
        id: true;
        username: true;
        fullname: true;
      };
    } | null;
  };
}>;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ inquiryId: string }> }
) {
  try {
    // AWAIT the params promise!
    const { inquiryId } = await params;

    // Validate inquiryId
    if (!inquiryId || inquiryId === 'undefined' || inquiryId === 'null') {
      return NextResponse.json(
        { error: 'Valid inquiryId is required', received: inquiryId },
        { status: 400 }
      );
    }

    // Fetch inquiry untuk mendapatkan total
    const inquiry = (await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: {
        costing: true,
        payments: {
          where: { status: 'VERIFIED' },
        },
      },
    })) as InquiryWithCostingAndPayments | null;

    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    // Fetch payments for this inquiry
    const payments = (await prisma.payment.findMany({
      where: {
        inquiryId: inquiryId,
      },
      include: {
        inquiry: {
          select: {
            id: true,
            companyName: true,
            picName: true,
          },
        },
        verifier: {
          select: {
            id: true,
            username: true,
            fullname: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })) as PaymentWithRelations[];

    // Calculate summary - PERBAIKAN: fix reduce function and type casting
    const grandTotal = Number(inquiry.costing?.total || 0);
    const totalPaid = inquiry.payments.reduce(
      (sum: number, payment: any) => sum + Number(payment.amount || 0),
      0
    );
    const outstanding = Math.max(0, grandTotal - totalPaid);

    // Convert dates to ISO strings for JSON serialization
    const formattedPayments = payments.map((payment) => ({
      ...payment,
      paymentDate: payment.paymentDate.toISOString(),
      dueDate: payment.dueDate ? payment.dueDate.toISOString() : null,
      verifiedAt: payment.verifiedAt ? payment.verifiedAt.toISOString() : null,
      createdAt: payment.createdAt.toISOString(),
      updatedAt: payment.updatedAt.toISOString(),
    }));

    // Return in the expected format
    return NextResponse.json({
      payments: formattedPayments,
      summary: {
        grandTotal,
        totalPaid,
        outstanding,
        paymentSummary: inquiry.paymentSummary || 'UNPAID',
      },
    });
  } catch (error: any) {
    console.error('Error fetching payments:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch payments',
        message: error.message,
        code: error.code || 'UNKNOWN_ERROR',
      },
      { status: 500 }
    );
  }
}

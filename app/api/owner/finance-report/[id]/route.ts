// app/api/owner/finance-report/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const report = await prisma.financeReport.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            sales: {
              select: {
                id: true,
                fullname: true,
                username: true,
              },
            },
            lead: {
              select: {
                companyName: true,
                picName: true,
                contact: true,
                email: true,
              },
            },
            costing: {
              select: {
                id: true,
                total: true,
                subtotal: true,
                tax: true,
                items: {
                  select: {
                    id: true,
                    itemType: true,
                    title: true,
                    description: true,
                    qty: true,
                    price: true,
                    unit: true,
                  },
                },
              },
            },
            paymentStatus: {
              select: {
                dpPaid: true,
                fullyPaid: true,
                invoiceUrl: true,
                invoiceRequest: true,
              },
            },
            payments: {
              select: {
                id: true,
                amount: true,
                paymentType: true,
                status: true,
                paymentDate: true,
                bankName: true,
                accountName: true,
                proofUrl: true,
                receiptUrl: true,
              },
              orderBy: {
                paymentDate: 'desc',
              },
            },
            consultantInquiries: {
              include: {
                consultant: {
                  select: {
                    id: true,
                    fullname: true,
                  },
                },
              },
              take: 1,
              orderBy: {
                assignedAt: 'desc',
              },
            },
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        {
          success: false,
          error: 'Finance report not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('[REPORT DETAIL ERROR]', error);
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

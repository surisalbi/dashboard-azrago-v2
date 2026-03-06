// app/api/owner/dashboard/approvals/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const filter = searchParams.get('filter') || 'all';

    // Get pending payments (status: UPLOADED)
    const pendingPayments = await prisma.payment.findMany({
      where: {
        status: 'UPLOADED',
      },
      include: {
        inquiry: {
          include: {
            sales: {
              select: {
                fullname: true,
              },
            },
            lead: {
              select: {
                companyName: true,
              },
            },
            costing: {
              select: {
                total: true,
              },
            },
          },
        },
      },
      orderBy: {
        paymentDate: 'desc',
      },
    });

    // Get pending invoices (status: SENT)
    const pendingInvoices = await prisma.invoiceAssignment.findMany({
      where: {
        status: 'WAITING_OWNER_APPROVAL',
      },
      include: {
        inquiry: {
          include: {
            sales: {
              select: {
                fullname: true,
              },
            },
            lead: {
              select: {
                companyName: true,
              },
            },
            costing: {
              select: {
                total: true,
              },
            },
          },
        },
        consultant: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: {
        assignedAt: 'desc',
      },
    });

    // Format payment data
    const paymentApprovals = pendingPayments.map((payment: any) => {
      let amount = Number(payment.amount || 0);

      // Fallback to inquiry costing total if payment amount is 0
      if (amount === 0 && payment.inquiry.costing) {
        amount = Number(payment.inquiry.costing.total || 0);
      }

      let priority: 'high' | 'medium' | 'low' = 'medium';

      if (amount > 50000000) priority = 'high';
      else if (amount > 10000000) priority = 'medium';
      else priority = 'low';

      return {
        id: payment.id,
        type: 'payment' as const,
        title: `${payment.paymentType} - ${payment.inquiry.lead?.companyName || 'N/A'}`,
        submittedBy: payment.inquiry.sales?.fullname || 'Unknown',
        amount,
        status: 'pending' as const,
        date: payment.paymentDate.toLocaleDateString('id-ID'),
        priority,
      };
    });

    // Format invoice data
    const invoiceApprovals = pendingInvoices.map((invoice: any) => {
      // Get invoice total from costing
      let amount = Number(invoice.calculatedGrandTotal || 0);

      // Fallback to inquiry costing total if calculatedGrandTotal is 0
      if (amount === 0 && invoice.inquiry.costing) {
        amount = Number(invoice.inquiry.costing.total || 0);
      }

      let priority: 'high' | 'medium' | 'low' = 'medium';
      if (amount > 100000000) priority = 'high';
      else if (amount > 50000000) priority = 'medium';
      else priority = 'low';

      return {
        id: invoice.id,
        type: 'invoice' as const,
        title: `Invoice - ${invoice.inquiry.lead?.companyName || 'N/A'}`,
        submittedBy: invoice.consultant?.fullname || 'Unknown',
        amount,
        status: 'pending' as const,
        date: invoice.assignedAt.toLocaleDateString('id-ID'),
        priority,
      };
    });

    // Combine and filter data
    let allApprovals = [...paymentApprovals, ...invoiceApprovals];

    if (filter === 'payment') {
      allApprovals = paymentApprovals;
    } else if (filter === 'invoice') {
      allApprovals = invoiceApprovals;
    }

    // Sort by priority (high first)
    allApprovals.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    return NextResponse.json(allApprovals);
  } catch (error) {
    console.error('[OWNER APPROVALS ERROR]', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

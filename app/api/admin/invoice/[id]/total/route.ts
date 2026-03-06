// app/api/admin/invoice/[id]/total/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma, Prisma } from '@/lib/prisma';
import { calculateCostingTotals, calculatePricePerPax } from '@/lib/invoice-calculations';

// Definisikan tipe untuk response
type InvoiceWithInquiryAndPayments = Prisma.InvoiceAssignmentGetPayload<{
  include: {
    inquiry: {
      include: {
        costing: {
          include: {
            items: true;
          };
        } | null;
        payments: {
          where: {
            status: 'VERIFIED';
          };
        };
      };
    };
  };
}>;

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    if (!id || id === 'undefined' || id === 'null') {
      return NextResponse.json({ error: 'Invoice ID is required' }, { status: 400 });
    }

    const invoice = (await prisma.invoiceAssignment.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            costing: {
              include: {
                items: true,
              },
            },
            payments: {
              where: {
                status: 'VERIFIED',
              },
            },
          },
        },
      },
    })) as InvoiceWithInquiryAndPayments | null;

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const inquiry = invoice.inquiry;
    const costingItems = inquiry?.costing?.items || [];

    // Gunakan fungsi standar
    const calculatedTotals = calculateCostingTotals(costingItems);
    const pax = inquiry?.pax || 1;

    // TANPA PEMBULATAN
    const pricePerPax = calculatePricePerPax(calculatedTotals.grandTotal, pax);
    const grandTotal = calculatedTotals.grandTotal;

    // Hitung total pembayaran - PERBAIKAN: fix reduce function
    const totalPaid =
      inquiry?.payments?.reduce((sum: number, payment: any) => sum + payment.amount, 0) || 0;
    const outstanding = Math.max(0, grandTotal - totalPaid);

    return NextResponse.json({
      success: true,
      data: {
        invoiceId: invoice.id,
        inquiryId: invoice.inquiryId,
        pax,
        pricePerPax,

        totals: {
          packageTotal: calculatedTotals.packageTotal,
          additionalItemsTotal: calculatedTotals.additionalItemsTotal,
          serviceFee: calculatedTotals.serviceFee,
          subtotal: calculatedTotals.subtotal,
          grandTotal,
          totalPaid,
          outstanding,
          paymentProgress: grandTotal > 0 ? Math.round((totalPaid / grandTotal) * 100) : 0,
        },

        // Info pembayaran
        payments: (inquiry?.payments || []).map((p: any) => ({
          id: p.id,
          amount: p.amount,
          status: p.status,
          paidAt: p.paymentDate,
          paymentMethod: p.paymentType,
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching invoice totals:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch invoice totals',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

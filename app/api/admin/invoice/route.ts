import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { calculateCostingTotals, calculatePricePerPax } from '@/lib/invoice-calculations';

export async function GET() {
  try {
    const invoiceAssignments = await prisma.invoiceAssignment.findMany({
      where: {
        status: {
          in: [
            'SENT',
            'WAITING_OWNER_APPROVAL',
            'APPROVED_BY_OWNER',
            'ONPROGRESS',
            'DONE',
            'CANCELLED',
          ],
        },
      },
      include: {
        inquiry: {
          include: {
            lead: true,
            costing: {
              include: {
                items: {
                  orderBy: {
                    itemType: 'asc',
                  },
                },
              },
            },
            payments: {
              where: {
                status: 'VERIFIED',
              },
            },
          },
        },
        consultant: {
          select: {
            id: true,
            fullname: true,
          },
        },
        sales: {
          select: {
            id: true,
            fullname: true,
          },
        },
        admin: {
          select: {
            id: true,
            fullname: true,
          },
        },
      },
      orderBy: {
        assignedAt: 'desc',
      },
    });

    // Format data dengan perhitungan KONSISTEN
    const formattedData = invoiceAssignments.map((assignment: any) => {
      const inquiry = assignment.inquiry;
      const costingItems = inquiry?.costing?.items || [];
      const payments = inquiry?.payments || [];

      // ✅ FIX: Hitung total yang sudah dibayar dengan reduce yang benar
      const totalPaid = payments.reduce((sum: number, payment: any) => {
        return sum + (payment.amount || 0);
      }, 0);

      // Gunakan fungsi helper untuk perhitungan yang konsisten
      const calculatedTotals = calculateCostingTotals(costingItems);

      const pax = inquiry?.pax || 1;

      // TANPA PEMBULATAN
      const pricePerPax = calculatePricePerPax(calculatedTotals.grandTotal, pax);

      // Gunakan grandTotal asli (tidak perlu adjustment karena tanpa pembulatan)
      const grandTotal = calculatedTotals.grandTotal;

      return {
        id: assignment.id,
        inquiryId: assignment.inquiryId,
        leadId: inquiry?.leadId || '',
        companyName: inquiry?.lead?.companyName || inquiry?.companyName || 'N/A',
        picName: inquiry?.lead?.picName || inquiry?.picName || 'N/A',
        packageName: inquiry?.visitType || 'Travel Package',
        visitType: inquiry?.visitType || '',
        destinations: inquiry?.destinations || '',
        pax: pax,
        pricePerPax: pricePerPax,
        estimatedPrice: grandTotal,
        subtotal: calculatedTotals.subtotal,
        additionalFee: calculatedTotals.additionalItemsTotal,
        finalDate: inquiry?.lead?.finalDate?.toISOString() || assignment.assignedAt.toISOString(),
        finalStatus: inquiry?.statusInquiry || 'HOLD',
        invoiceStatus: assignment.status,
        consultant: assignment.consultant || { id: 0, fullname: 'N/A' },
        sales: assignment.sales || { id: 0, fullname: 'N/A' },
        admin: assignment.admin || { id: 0, fullname: 'N/A' },

        costing: inquiry?.costing
          ? {
              id: inquiry.costing.id,
              subtotal: calculatedTotals.subtotal,
              total: grandTotal,
              items: inquiry.costing.items.map((item: any) => ({
                id: item.id,
                itemType: item.itemType,
                vendorType: item.vendorType,
                vendorId: item.vendorId,
                title: item.title,
                qty: item.qty,
                price: item.price,
                unit: item.unit,
                description: item.description,
                vendorName: item.vendorName,
                vendorContact: item.vendorContact,
                additionalCostId: item.additionalCostId,
              })),
            }
          : null,

        calculatedTotals: {
          ...calculatedTotals,
          grandTotal: grandTotal,
          totalPaid,
          outstanding: Math.max(0, grandTotal - totalPaid),
        },
        additionalItems: calculatedTotals.additionalItems,
        hasCostingData: costingItems.length > 0,
        hasAdditionalItems: calculatedTotals.additionalItems.length > 0,
        additionalItemsCount: calculatedTotals.additionalItems.length,
        notes: assignment.notes,
        isComplete: assignment.isComplete,
        assignedAt: assignment.assignedAt.toISOString(),
      };
    });

    // Filter hanya yang status inquiry DEAL
    const dealInvoices = formattedData.filter((invoice: any) => invoice.finalStatus === 'DEAL');

    return NextResponse.json(dealInvoices);
  } catch (err) {
    console.error('[GET INVOICES ERROR]', err);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

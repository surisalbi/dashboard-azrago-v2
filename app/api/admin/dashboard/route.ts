// app/api/finance/summary/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateCostingTotals } from '@/lib/invoice-calculations';

// Definisikan tipe untuk invoice
type InvoiceWithRelations = {
  id: string;
  assignedAt: Date;
  inquiry: {
    statusInquiry: string;
    lead: {
      companyName: string;
      picName: string;
    } | null;
    costing: {
      total: number;
      items: {
        itemType: string;
        price: number;
        qty: number;
      }[];
    } | null;
    paymentStatus: {
      dpPaid: boolean;
      fullyPaid: boolean;
    } | null;
    companyName?: string;
    picName?: string;
    visitType?: string;
    destinations?: string;
    pax?: number;
  };
  status: string;
};

export async function GET() {
  try {
    const invoices = (await prisma.invoiceAssignment.findMany({
      where: {
        status: {
          in: ['SENT', 'WAITING_OWNER_APPROVAL', 'APPROVED_BY_OWNER', 'ONPROGRESS', 'DONE'],
        },
        inquiry: {
          statusInquiry: 'DEAL',
        },
      },
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                companyName: true,
                picName: true,
              },
            },
            costing: {
              select: {
                total: true,
                items: {
                  select: {
                    itemType: true,
                    price: true,
                    qty: true,
                  },
                },
              },
            },
            paymentStatus: true,
          },
        },
      },
      orderBy: {
        assignedAt: 'desc',
      },
    })) as unknown as InvoiceWithRelations[];

    let totalRevenue = 0;
    let revenueThisMonth = 0;
    let totalTransactions = 0;
    let activeServices = 0;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    invoices.forEach((invoice: InvoiceWithRelations) => {
      const costing = invoice.inquiry.costing;

      if (costing) {
        const { grandTotal } = calculateCostingTotals(costing.items);

        totalRevenue += grandTotal;

        const assignedDate = new Date(invoice.assignedAt);
        if (assignedDate >= startOfMonth) {
          revenueThisMonth += grandTotal;
        }

        // Hitung transaksi dari payment status
        const paymentStatus = invoice.inquiry.paymentStatus;
        if (paymentStatus) {
          let transactionCount = 0;
          if (paymentStatus.dpPaid) transactionCount++;
          if (paymentStatus.fullyPaid) transactionCount++;
          totalTransactions += transactionCount;
        }

        activeServices++;
      }
    });

    // Hitung trend
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const lastMonthInvoices = invoices.filter((invoice: InvoiceWithRelations) => {
      const date = new Date(invoice.assignedAt);
      return date >= startOfLastMonth && date <= endOfLastMonth;
    });

    let revenueLastMonth = 0;
    lastMonthInvoices.forEach((invoice: InvoiceWithRelations) => {
      const costing = invoice.inquiry.costing;
      if (costing) {
        const { grandTotal } = calculateCostingTotals(costing.items);
        revenueLastMonth += grandTotal;
      }
    });

    const revenueTrend =
      revenueLastMonth > 0
        ? Math.round(((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100)
        : 0;

    // Monthly data
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

      const monthInvoices = invoices.filter((invoice: InvoiceWithRelations) => {
        const date = new Date(invoice.assignedAt);
        return date >= monthStart && date <= monthEnd;
      });

      let monthRevenue = 0;
      monthInvoices.forEach((invoice: InvoiceWithRelations) => {
        const costing = invoice.inquiry.costing;
        if (costing) {
          const { grandTotal } = calculateCostingTotals(costing.items);
          monthRevenue += grandTotal;
        }
      });

      monthlyData.push({
        month: monthStart.toLocaleDateString('id-ID', { month: 'short' }),
        revenue: monthRevenue,
        count: monthInvoices.length,
      });
    }

    // Services data
    const services = invoices.map((invoice: InvoiceWithRelations) => {
      const costing = invoice.inquiry.costing;
      let grandTotal = 0;
      let totalPaid = 0;

      if (costing) {
        const { grandTotal: calculatedGrandTotal } = calculateCostingTotals(costing.items);
        grandTotal = calculatedGrandTotal;
      }

      // Estimasi pembayaran dari payment status
      const paymentStatus = invoice.inquiry.paymentStatus;
      if (paymentStatus?.fullyPaid) {
        totalPaid = grandTotal;
      } else if (paymentStatus?.dpPaid) {
        totalPaid = grandTotal * 0.5; // Asumsi DP 50%
      }

      return {
        id: invoice.id,
        companyName: invoice.inquiry.lead?.companyName || invoice.inquiry.companyName || 'N/A',
        picName: invoice.inquiry.lead?.picName || invoice.inquiry.picName || 'N/A',
        packageName: invoice.inquiry.visitType || invoice.inquiry.destinations || 'Travel Package',
        pax: invoice.inquiry.pax || 0,
        totalAmount: grandTotal,
        totalPaid: totalPaid,
        outstanding: grandTotal - totalPaid,
        status: totalPaid >= grandTotal ? 'Lunas' : totalPaid > 0 ? 'Sebagian' : 'Belum Dibayar',
        date: invoice.assignedAt,
      };
    });

    return NextResponse.json({
      summary: {
        totalRevenue,
        revenueThisMonth,
        totalTransactions,
        activeServices,
        revenueTrend,
      },
      monthlyData,
      services,
    });
  } catch (error) {
    console.error('[FINANCE SUMMARY ERROR]', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

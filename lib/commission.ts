// lib/commission.ts

import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

export interface CommissionCalculation {
  profit: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'PAID' | 'PENDING' | 'WAITING';
}

/**
 * Hitung komisi berdasarkan profit dan status pembayaran
 */
export function calculateCommission(
  profit: number,
  dpPaid: boolean,
  fullyPaid: boolean,
  customRate?: number
): CommissionCalculation {
  const commissionRate = customRate || 5; // Default 5%
  const commissionAmount = (profit * commissionRate) / 100;

  let status: 'PAID' | 'PENDING' | 'WAITING';
  if (fullyPaid) {
    status = 'PAID';
  } else if (dpPaid) {
    status = 'PENDING';
  } else {
    status = 'WAITING';
  }

  return {
    profit,
    commissionRate,
    commissionAmount,
    status,
  };
}

/**
 * Get commission data untuk satu sales
 */
export async function getSalesCommissionData(salesId: number) {
  const inquiries = await prisma.inquiry.findMany({
    where: {
      salesId,
      statusInquiry: 'DEAL',
    },
    include: {
      costing: true,
      financeReport: true,
      paymentStatus: true,
      lead: {
        select: {
          companyName: true,
          picName: true,
          contact: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return inquiries.map((inquiry) => {
    const profit = inquiry.financeReport?.profit || 0;
    const dpPaid = inquiry.paymentStatus?.dpPaid || false;
    const fullyPaid = inquiry.paymentStatus?.fullyPaid || false;

    const commission = calculateCommission(profit, dpPaid, fullyPaid);

    return {
      id: inquiry.id,
      leadId: inquiry.leadId,
      companyName: inquiry.companyName || inquiry.lead?.companyName,
      picName: inquiry.picName || inquiry.lead?.picName,
      contact: inquiry.contact || inquiry.lead?.contact,
      pax: inquiry.pax,
      departureEstimate: inquiry.departureEstimate,
      createdAt: inquiry.createdAt,
      updatedAt: inquiry.updatedAt,
      costing: inquiry.costing
        ? {
            total: inquiry.costing.total,
            subtotal: inquiry.costing.subtotal,
            tax: inquiry.costing.tax,
          }
        : null,
      financeReport: inquiry.financeReport
        ? {
            profit: inquiry.financeReport.profit,
            loss: inquiry.financeReport.loss,
            dpInvoiceUrl: inquiry.financeReport.dpInvoiceUrl,
            finalInvoiceUrl: inquiry.financeReport.finalInvoiceUrl,
          }
        : null,
      paymentStatus: inquiry.paymentStatus
        ? {
            dpPaid: inquiry.paymentStatus.dpPaid,
            fullyPaid: inquiry.paymentStatus.fullyPaid,
            approvedOwner: inquiry.paymentStatus.approvedOwner,
          }
        : null,
      commission,
    };
  });
}

/**
 * Get commission summary untuk dashboard
 */
export async function getCommissionSummary(salesId: number, startDate?: Date, endDate?: Date) {
  const whereClause: Prisma.InquiryWhereInput = {
    salesId,
    statusInquiry: 'DEAL',
  };

  if (startDate && endDate) {
    whereClause.createdAt = {
      gte: startDate,
      lte: endDate,
    };
  }

  const inquiries = await prisma.inquiry.findMany({
    where: whereClause,
    include: {
      financeReport: true,
      paymentStatus: true,
      costing: true,
    },
  });

  const summary = inquiries.reduce(
    (acc, inquiry) => {
      const profit = inquiry.financeReport?.profit || 0;
      const commission = calculateCommission(
        profit,
        inquiry.paymentStatus?.dpPaid || false,
        inquiry.paymentStatus?.fullyPaid || false
      );

      acc.totalDeals += 1;
      acc.totalPax += inquiry.pax || 0;
      acc.totalRevenue += Number(inquiry.costing?.total || 0);
      acc.totalProfit += profit;
      acc.totalCommission += commission.commissionAmount;

      switch (commission.status) {
        case 'PAID':
          acc.paidCommission += commission.commissionAmount;
          acc.paidDeals += 1;
          break;
        case 'PENDING':
          acc.pendingCommission += commission.commissionAmount;
          acc.pendingDeals += 1;
          break;
        case 'WAITING':
          acc.waitingCommission += commission.commissionAmount;
          acc.waitingDeals += 1;
          break;
      }

      return acc;
    },
    {
      totalDeals: 0,
      totalPax: 0,
      totalRevenue: 0,
      totalProfit: 0,
      totalCommission: 0,
      paidCommission: 0,
      paidDeals: 0,
      pendingCommission: 0,
      pendingDeals: 0,
      waitingCommission: 0,
      waitingDeals: 0,
    }
  );

  return summary;
}

/**
 * Get komisi berdasarkan periode (monthly breakdown)
 */
export async function getCommissionByPeriod(salesId: number, year: number) {
  const startDate = new Date(year, 0, 1); // Jan 1
  const endDate = new Date(year, 11, 31, 23, 59, 59); // Dec 31

  const inquiries = await prisma.inquiry.findMany({
    where: {
      salesId,
      statusInquiry: 'DEAL',
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: {
      financeReport: true,
      paymentStatus: true,
    },
  });

  // Group by month
  const monthlyData = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    monthName: new Date(year, i).toLocaleString('id-ID', { month: 'long' }),
    deals: 0,
    commission: 0,
    paid: 0,
    pending: 0,
    waiting: 0,
  }));

  inquiries.forEach((inquiry) => {
    const month = inquiry.createdAt.getMonth();
    const profit = inquiry.financeReport?.profit || 0;
    const commission = calculateCommission(
      profit,
      inquiry.paymentStatus?.dpPaid || false,
      inquiry.paymentStatus?.fullyPaid || false
    );

    monthlyData[month].deals += 1;
    monthlyData[month].commission += commission.commissionAmount;

    switch (commission.status) {
      case 'PAID':
        monthlyData[month].paid += commission.commissionAmount;
        break;
      case 'PENDING':
        monthlyData[month].pending += commission.commissionAmount;
        break;
      case 'WAITING':
        monthlyData[month].waiting += commission.commissionAmount;
        break;
    }
  });

  return monthlyData;
}

/**
 * Get top performing inquiries berdasarkan komisi
 */
export async function getTopCommissionInquiries(salesId: number, limit: number = 10) {
  const data = await getSalesCommissionData(salesId);

  return data
    .sort((a, b) => b.commission.commissionAmount - a.commission.commissionAmount)
    .slice(0, limit);
}

/**
 * Export commission data ke CSV format
 */
export function exportCommissionToCSV(commissionData: any[]) {
  const headers = [
    'Inquiry ID',
    'Perusahaan',
    'PIC',
    'Kontak',
    'Pax',
    'Tanggal Deal',
    'Keberangkatan',
    'Total Transaksi',
    'Profit',
    'Rate Komisi (%)',
    'Komisi',
    'Status',
    'DP Paid',
    'Fully Paid',
  ];

  const rows = commissionData.map((item) => [
    item.id,
    item.companyName || '-',
    item.picName || '-',
    item.contact || '-',
    item.pax || 0,
    new Date(item.createdAt).toLocaleDateString('id-ID'),
    item.departureEstimate ? new Date(item.departureEstimate).toLocaleDateString('id-ID') : '-',
    item.costing?.total || 0,
    item.commission.profit,
    item.commission.commissionRate,
    item.commission.commissionAmount,
    item.commission.status,
    item.paymentStatus?.dpPaid ? 'Yes' : 'No',
    item.paymentStatus?.fullyPaid ? 'Yes' : 'No',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  return csvContent;
}

/**
 * Validate commission data
 */
export function validateCommissionData(inquiry: any): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!inquiry.financeReport) {
    errors.push('Finance report belum dibuat');
  }

  if (!inquiry.costing) {
    errors.push('Costing belum dibuat');
  }

  if (!inquiry.paymentStatus) {
    errors.push('Payment status belum dibuat');
  }

  if (inquiry.financeReport && inquiry.financeReport.profit <= 0) {
    errors.push('Profit harus lebih dari 0 untuk mendapat komisi');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export default prisma;

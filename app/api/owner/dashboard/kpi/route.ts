// app/api/owner/dashboard/kpi/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get('range') || 'month';

    const now = new Date();
    let startDate: Date;

    // Set date range berdasarkan filter
    switch (range) {
      case 'week':
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        startDate = new Date(now.getFullYear(), quarter * 3, 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    // 1. Total Revenue (dari Payment yang VERIFIED)
    const payments = await prisma.payment.findMany({
      where: {
        status: 'VERIFIED',
        paymentDate: {
          gte: startDate,
        },
      },
      select: {
        amount: true,
      },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    // 2. Pending Approvals (Payment yang UPLOADED)
    const pendingPayments = await prisma.payment.count({
      where: {
        status: 'UPLOADED',
        paymentDate: {
          gte: startDate,
        },
      },
    });

    const pendingInvoices = await prisma.invoiceAssignment.count({
      where: {
        status: 'SENT',
        assignedAt: {
          gte: startDate,
        },
      },
    });

    const totalPendingApprovals = pendingPayments + pendingInvoices;

    // 3. Active Deals (Inquiry dengan status DEAL)
    const activeDeals = await prisma.inquiry.count({
      where: {
        statusInquiry: 'DEAL',
        createdAt: {
          gte: startDate,
        },
      },
    });

    // 4. Profit Margin (dari FinanceReport)
    const financeReports = await prisma.financeReport.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        profit: true,
        loss: true,
      },
    });

    const totalProfit = financeReports.reduce((sum, r) => sum + Number(r.profit || 0), 0);
    const totalLoss = financeReports.reduce((sum, r) => sum + Number(r.loss || 0), 0);
    const netProfit = totalProfit - totalLoss;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    // 5. Calculate trends (compare with previous period)
    const prevStartDate = new Date(startDate);
    switch (range) {
      case 'week':
        prevStartDate.setDate(prevStartDate.getDate() - 7);
        break;
      case 'month':
        prevStartDate.setMonth(prevStartDate.getMonth() - 1);
        break;
      case 'quarter':
        prevStartDate.setMonth(prevStartDate.getMonth() - 3);
        break;
      case 'year':
        prevStartDate.setFullYear(prevStartDate.getFullYear() - 1);
        break;
    }

    const prevPayments = await prisma.payment.findMany({
      where: {
        status: 'VERIFIED',
        paymentDate: {
          gte: prevStartDate,
          lt: startDate,
        },
      },
      select: {
        amount: true,
      },
    });

    const prevRevenue = prevPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const revenueTrend =
      prevRevenue > 0
        ? ((totalRevenue - prevRevenue) / prevRevenue) * 100
        : totalRevenue > 0
          ? 100
          : 0;

    const prevPendingApprovals =
      (await prisma.payment.count({
        where: {
          status: 'UPLOADED',
          paymentDate: {
            gte: prevStartDate,
            lt: startDate,
          },
        },
      })) +
      (await prisma.invoiceAssignment.count({
        where: {
          status: 'SENT',
          assignedAt: {
            gte: prevStartDate,
            lt: startDate,
          },
        },
      }));

    const approvalTrend =
      prevPendingApprovals > 0
        ? ((totalPendingApprovals - prevPendingApprovals) / prevPendingApprovals) * 100
        : totalPendingApprovals > 0
          ? 100
          : 0;

    // Format data untuk KPI cards
    const kpiData = [
      {
        title: 'Total Revenue',
        value: totalRevenue,
        icon: 'dollarSign' as const,
        color: 'indigo' as const,
        trend: `${revenueTrend >= 0 ? '+' : ''}${revenueTrend.toFixed(1)}%`,
        trendType: revenueTrend >= 0 ? 'up' : ('down' as const),
      },
      {
        title: 'Pending Approvals',
        value: totalPendingApprovals,
        icon: 'creditCard' as const,
        color: 'orange' as const,
        trend: `${approvalTrend >= 0 ? '+' : ''}${approvalTrend.toFixed(1)}%`,
        trendType: approvalTrend >= 0 ? 'up' : ('down' as const),
      },
      {
        title: 'Profit Margin',
        value: `${profitMargin.toFixed(1)}%`,
        icon: 'checkCircle' as const,
        color: 'green' as const,
        trend: profitMargin >= 30 ? 'Strong' : profitMargin >= 15 ? 'Good' : 'Needs Improvement',
        trendType: profitMargin >= 20 ? 'up' : profitMargin >= 10 ? 'neutral' : ('down' as const),
      },
      {
        title: 'Active Deals',
        value: activeDeals,
        icon: 'users' as const,
        color: 'blue' as const,
        trend: '+5 deals',
        trendType: 'up' as const,
      },
    ];

    return NextResponse.json(kpiData);
  } catch (error) {
    console.error('[OWNER KPI ERROR]', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

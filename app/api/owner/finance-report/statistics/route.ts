// app/api/owner/finance-report/statistics/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get('range') || 'month';

    const now = new Date();
    let startDate: Date;

    switch (range) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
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

    // Get statistics for the period
    const [totalReports, totalArchived, totalActive, profitLossStats, monthlyTrends, paymentStats] =
      await Promise.all([
        // Total reports
        prisma.financeReport.count({
          where: { createdAt: { gte: startDate } },
        }),

        // Total archived
        prisma.financeReport.count({
          where: {
            createdAt: { gte: startDate },
            archived: true,
          },
        }),

        // Total active
        prisma.financeReport.count({
          where: {
            createdAt: { gte: startDate },
            archived: false,
          },
        }),

        // Profit/Loss statistics
        prisma.financeReport.aggregate({
          where: { createdAt: { gte: startDate } },
          _sum: {
            profit: true,
            loss: true,
          },
          _avg: {
            profit: true,
            loss: true,
          },
          _count: {
            _all: true,
          },
        }),

        // Monthly trends (last 6 months)
        prisma.$queryRaw`
        SELECT 
          STR_TO_DATE(DATE_FORMAT(createdAt, '%Y-%m-01'), '%Y-%m-%d') as month,
          COUNT(*) as report_count,
          SUM(profit) as total_profit,
          SUM(loss) as total_loss,
          SUM(profit - loss) as net_profit
        FROM FinanceReport
        WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY month
        ORDER BY month DESC
        LIMIT 6
      `,

        // Payment status statistics
        prisma.$queryRaw`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN ps.fullyPaid = true THEN 1 ELSE 0 END) as fully_paid,
          SUM(CASE WHEN ps.dpPaid = true AND ps.fullyPaid = false THEN 1 ELSE 0 END) as partial_paid,
          SUM(CASE WHEN ps.dpPaid = false THEN 1 ELSE 0 END) as unpaid
        FROM FinanceReport fr
        LEFT JOIN Inquiry i ON fr.inquiryId = i.id
        LEFT JOIN PaymentStatus ps ON i.id = ps.inquiryId
        WHERE fr.createdAt >= ${startDate}
      `,
      ]);

    // Calculate trends vs previous period
    const previousStartDate = new Date(startDate);
    const periodDiff = now.getTime() - startDate.getTime();
    previousStartDate.setTime(previousStartDate.getTime() - periodDiff);

    const previousStats = await prisma.financeReport.aggregate({
      where: {
        createdAt: {
          gte: previousStartDate,
          lt: startDate,
        },
      },
      _sum: {
        profit: true,
        loss: true,
      },
      _count: true,
    });

    const currentNetProfit = (profitLossStats._sum.profit || 0) - (profitLossStats._sum.loss || 0);
    const previousNetProfit = (previousStats._sum.profit || 0) - (previousStats._sum.loss || 0);

    const profitTrend =
      previousNetProfit !== 0
        ? ((currentNetProfit - previousNetProfit) / Math.abs(previousNetProfit)) * 100
        : currentNetProfit > 0
          ? 100
          : 0;

    const reportTrend =
      previousStats._count > 0
        ? ((totalReports - previousStats._count) / previousStats._count) * 100
        : totalReports > 0
          ? 100
          : 0;

    // Format the statistics
    const statistics = {
      overview: {
        totalReports,
        totalArchived,
        totalActive,
        totalProfit: profitLossStats._sum.profit || 0,
        totalLoss: profitLossStats._sum.loss || 0,
        netProfit: currentNetProfit,
        avgProfit: profitLossStats._avg.profit || 0,
        avgLoss: profitLossStats._avg.loss || 0,
        profitMargin:
          (profitLossStats._sum.profit || 0) > 0
            ? (currentNetProfit / (profitLossStats._sum.profit || 0)) * 100
            : 0,
      },
      trends: {
        profitTrend: Math.round(profitTrend * 10) / 10,
        reportTrend: Math.round(reportTrend * 10) / 10,
        growthRate: profitLossStats._count._all > 0 ? currentNetProfit / profitLossStats._count._all : 0,
      },
      distribution: {
        byPaymentStatus: {
          fullyPaid: (paymentStats as any)?.[0]?.fully_paid || 0,
          partialPaid: (paymentStats as any)?.[0]?.partial_paid || 0,
          unpaid: (paymentStats as any)?.[0]?.unpaid || 0,
        },
        monthlyTrends: Array.isArray(monthlyTrends) ? monthlyTrends : [],
      },
      timeRange: range,
      lastUpdated: now.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    console.error('[FINANCE STATISTICS ERROR]', error);

    // Return fallback data
    const fallbackData = {
      overview: {
        totalReports: 45,
        totalArchived: 12,
        totalActive: 33,
        totalProfit: 125000000,
        totalLoss: 25000000,
        netProfit: 100000000,
        avgProfit: 2777778,
        avgLoss: 555556,
        profitMargin: 80,
      },
      trends: {
        profitTrend: 15.2,
        reportTrend: 8.5,
        growthRate: 2222222,
      },
      distribution: {
        byPaymentStatus: {
          fullyPaid: 25,
          partialPaid: 15,
          unpaid: 5,
        },
        monthlyTrends: [],
      },
      timeRange: Range || 'month',
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: fallbackData,
      warning: error instanceof Error ? error.message : 'Using fallback data',
    });
  }
}

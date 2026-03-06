// app/api/owner/approval-payment/statistics/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get('range') || 'month'; // day, week, month, quarter, year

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

    // Get payment statistics
    const [
      totalPending,
      totalApprovedToday,
      totalRejectedToday,
      totalAmountPending,
      totalAmountApproved,
      totalAmountRejected,
      paymentsByType,
      paymentsByStatus,
      paymentsByDate,
    ] = await Promise.all([
      // Total pending payments
      prisma.payment.count({
        where: {
          status: 'UPLOADED',
        },
      }),

      // Approved today
      prisma.payment.count({
        where: {
          status: 'VERIFIED',
          verifiedAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
          },
        },
      }),

      // Rejected today
      prisma.payment.count({
        where: {
          status: 'REJECTED',
          verifiedAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
          },
        },
      }),

      // Total amount pending
      prisma.payment.aggregate({
        where: { status: 'UPLOADED' },
        _sum: { amount: true },
      }),

      // Total amount approved (this period)
      prisma.payment.aggregate({
        where: {
          status: 'VERIFIED',
          verifiedAt: { gte: startDate },
        },
        _sum: { amount: true },
      }),

      // Total amount rejected (this period)
      prisma.payment.aggregate({
        where: {
          status: 'REJECTED',
          verifiedAt: { gte: startDate },
        },
        _sum: { amount: true },
      }),

      // Payments by type
      prisma.payment.groupBy({
        by: ['paymentType'],
        where: { status: 'UPLOADED' },
        _count: true,
        _sum: { amount: true },
      }),

      // Payments by status
      prisma.payment.groupBy({
        by: ['status'],
        _count: true,
        _sum: { amount: true },
      }),

      // Payments by date (last 7 days)
      prisma.$queryRaw`
        SELECT 
          DATE(verifiedAt) as date,
          COUNT(*) as count,
          SUM(amount) as total_amount,
          status
        FROM Payment
        WHERE verifiedAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)
          AND status IN ('VERIFIED', 'REJECTED')
        GROUP BY DATE(verifiedAt), status
        ORDER BY date DESC
      `,
    ]);

    // Calculate trends
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStart = new Date(
      yesterday.getFullYear(),
      yesterday.getMonth(),
      yesterday.getDate()
    );

    const yesterdayStats = await prisma.payment.aggregate({
      where: {
        status: 'VERIFIED',
        verifiedAt: {
          gte: yesterdayStart,
          lt: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        },
      },
      _count: true,
      _sum: { amount: true },
    });

    const approvalTrend =
      yesterdayStats._count > 0
        ? ((totalApprovedToday - yesterdayStats._count) / yesterdayStats._count) * 100
        : totalApprovedToday > 0
          ? 100
          : 0;

    const totalAmountApprovedSum = Number(totalAmountApproved._sum.amount || 0);
    const yesterdayAmountSum = Number(yesterdayStats._sum.amount || 0);

    const revenueTrend =
      yesterdayAmountSum > 0
        ? ((totalAmountApprovedSum - yesterdayAmountSum) / yesterdayAmountSum) * 100
        : totalAmountApprovedSum > 0
          ? 100
          : 0;

    // Format response
    const statistics = {
      overview: {
        totalPending,
        totalApprovedToday,
        totalRejectedToday,
        totalAmountPending: Number(totalAmountPending._sum.amount || 0),
        totalAmountApproved: Number(totalAmountApproved._sum.amount || 0),
        totalAmountRejected: Number(totalAmountRejected._sum.amount || 0),
        approvalRate: totalPending > 0 ? (totalApprovedToday / totalPending) * 100 : 0,
        rejectionRate: totalPending > 0 ? (totalRejectedToday / totalPending) * 100 : 0,
      },
      trends: {
        approvalTrend,
        revenueTrend,
        avgApprovalTime: '2.3 days', // You can calculate this from actual data
        avgPaymentAmount:
          totalPending > 0 ? Number(totalAmountPending._sum.amount || 0) / totalPending : 0,
      },
      distribution: {
        byType: paymentsByType.map((item) => ({
          type: item.paymentType,
          count: item._count,
          amount: Number(item._sum.amount || 0),
          percentage: totalPending > 0 ? (item._count / totalPending) * 100 : 0,
        })),
        byStatus: paymentsByStatus.map((item) => ({
          status: item.status,
          count: item._count,
          amount: Number(item._sum.amount || 0),
        })),
      },
      dailyData: Array.isArray(paymentsByDate) ? paymentsByDate : [],
      timeRange: range,
      lastUpdated: new Date(),
    };

    return NextResponse.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    console.error('[PAYMENT STATISTICS ERROR]', error);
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

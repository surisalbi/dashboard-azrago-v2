// app/api/owner/approval-invoice/statistics/route.ts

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

    // Get invoice statistics
    const [
      totalPending,
      totalInProgress,
      totalCompleted,
      totalCancelled,
      totalAmountPending,
      avgInvoiceAmount,
      avgProcessingTimeResult,
      invoicesByStatus,
      invoicesByConsultant,
      dailyStats,
    ] = await Promise.all([
      // Total pending invoices (SENT)
      prisma.invoiceAssignment.count({
        where: {
          status: 'WAITING_OWNER_APPROVAL',
          assignedAt: { gte: startDate },
        },
      }),

      // Total in progress (ONPROGRESS)
      prisma.invoiceAssignment.count({
        where: {
          status: {
            in: ['SENT', 'ONPROGRESS', 'APPROVED_BY_OWNER'],
          },
          assignedAt: { gte: startDate },
        },
      }),

      // Total completed (DONE)
      prisma.invoiceAssignment.count({
        where: {
          status: 'DONE',
          assignedAt: { gte: startDate },
        },
      }),

      // Total cancelled (CANCELLED)
      prisma.invoiceAssignment.count({
        where: {
          status: 'CANCELLED',
          assignedAt: { gte: startDate },
        },
      }),

      // Total amount pending (SENT status)
      prisma.invoiceAssignment.aggregate({
        where: {
          status: 'WAITING_OWNER_APPROVAL',
          assignedAt: { gte: startDate },
        },
        _sum: { calculatedGrandTotal: true },
      }),

      // Average invoice amount (DONE status)
      prisma.invoiceAssignment.aggregate({
        where: {
          status: 'DONE',
          assignedAt: { gte: startDate },
        },
        _avg: { calculatedGrandTotal: true },
      }),

      // Average processing time in hours (from SENT to DONE)
      prisma.$queryRaw`
        SELECT 
          AVG(
            TIMESTAMPDIFF(SECOND, ia1.assignedAt, (
              SELECT ia2.updatedAt 
              FROM InvoiceAssignment ia2 
              WHERE ia2.inquiryId = ia1.inquiryId 
                AND ia2.status = 'DONE' 
                AND ia2.updatedAt >= ia1.assignedAt
              ORDER BY ia2.updatedAt
              LIMIT 1
            ))
          ) / 3600 as avg_hours
        FROM InvoiceAssignment ia1
        WHERE ia1.status = 'SENT'
          AND ia1.assignedAt >= ${startDate}
          AND EXISTS (
            SELECT 1 
            FROM InvoiceAssignment ia2 
            WHERE ia2.inquiryId = ia1.inquiryId 
              AND ia2.status = 'DONE'
          )
      `,

      // Invoices by status
      prisma.invoiceAssignment.groupBy({
        by: ['status'],
        where: { assignedAt: { gte: startDate } },
        _count: true,
        _sum: { calculatedGrandTotal: true },
      }),

      // Invoices by consultant
      prisma.$queryRaw`
        SELECT 
          u.fullname as consultant_name,
          COUNT(ia.id) as total_count,
          SUM(CASE WHEN ia.status = 'DONE' THEN 1 ELSE 0 END) as completed_count,
          SUM(CASE WHEN ia.status = 'SENT' THEN 1 ELSE 0 END) as pending_count,
          AVG(ia.calculatedGrandTotal) as avg_amount
        FROM InvoiceAssignment ia
        JOIN User u ON ia.consultantId = u.id
        WHERE ia.assignedAt >= ${startDate}
        GROUP BY u.id, u.fullname
        ORDER BY total_count DESC
        LIMIT 10
      `,

      // Daily statistics for last 7 days
      prisma.$queryRaw`
        SELECT 
          DATE(ia.assignedAt) as date,
          COUNT(ia.id) as total,
          SUM(CASE WHEN ia.status = 'SENT' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN ia.status = 'ONPROGRESS' THEN 1 ELSE 0 END) as in_progress,
          SUM(CASE WHEN ia.status = 'DONE' THEN 1 ELSE 0 END) as completed,
          SUM(CASE WHEN ia.status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled,
          SUM(ia.calculatedGrandTotal) as total_amount
        FROM InvoiceAssignment ia
        WHERE ia.assignedAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        GROUP BY DATE(ia.assignedAt)
        ORDER BY date DESC
        LIMIT 7
      `,
    ]);

    // Get previous period data for trend calculation
    const previousStartDate = new Date(startDate);
    const periodDiff = now.getTime() - startDate.getTime();
    previousStartDate.setTime(previousStartDate.getTime() - periodDiff);

    const previousPeriodStats = await prisma.invoiceAssignment.aggregate({
      where: {
        assignedAt: {
          gte: previousStartDate,
          lt: startDate,
        },
      },
      _count: true,
      _sum: { calculatedGrandTotal: true },
      _avg: { calculatedGrandTotal: true },
    });

    // Get previous period counts by status
    const previousStatusStats = await prisma.invoiceAssignment.groupBy({
      by: ['status'],
      where: {
        assignedAt: {
          gte: previousStartDate,
          lt: startDate,
        },
      },
      _count: true,
    });

    // Calculate trends
    const previousCompleted = previousStatusStats.find((s) => s.status === 'DONE')?._count || 0;
    const previousPending = previousStatusStats.find((s) => s.status === 'SENT')?._count || 0;

    const approvalTrend =
      previousCompleted > 0
        ? ((totalCompleted - previousCompleted) / previousCompleted) * 100
        : totalCompleted > 0
          ? 100
          : 0;

    const completionTrend =
      previousPending > 0 ? ((totalCompleted - previousCompleted) / previousPending) * 100 : 0;

    const totalAmountPendingSum = Number(totalAmountPending._sum.calculatedGrandTotal || 0);
    const previousAmountSum = Number(previousPeriodStats._sum.calculatedGrandTotal || 0);

    const revenueTrend =
      previousAmountSum > 0
        ? ((totalAmountPendingSum - previousAmountSum) / previousAmountSum) * 100
        : totalAmountPendingSum > 0
          ? 100
          : 0;

    // Calculate average processing time trend
    const previousProcessingTimeResult = await prisma.$queryRaw`
      SELECT 
        AVG(
          TIMESTAMPDIFF(SECOND, ia1.assignedAt, (
            SELECT ia2.updatedAt 
            FROM InvoiceAssignment ia2 
            WHERE ia2.inquiryId = ia1.inquiryId 
              AND ia2.status = 'DONE' 
              AND ia2.updatedAt >= ia1.assignedAt
            ORDER BY ia2.updatedAt
            LIMIT 1
          ))
        ) / 3600 as avg_hours
      FROM InvoiceAssignment ia1
      WHERE ia1.status = 'SENT'
        AND ia1.assignedAt >= ${previousStartDate}
        AND ia1.assignedAt < ${startDate}
        AND EXISTS (
          SELECT 1 
          FROM InvoiceAssignment ia2 
          WHERE ia2.inquiryId = ia1.inquiryId 
            AND ia2.status = 'DONE'
        )
    `;

    const currentAvgHours = avgProcessingTimeResult?.[0]?.avg_hours || 0;
    const previousAvgHours = previousProcessingTimeResult?.[0]?.avg_hours || 0;

    const avgProcessingTimeTrend =
      previousAvgHours > 0 ? ((currentAvgHours - previousAvgHours) / previousAvgHours) * 100 : 0;

    // Format statistics
    const statistics = {
      overview: {
        totalPending,
        totalInProgress,
        totalCompleted,
        totalCancelled,
        totalAmountPending: Number(totalAmountPending._sum.calculatedGrandTotal || 0),
        avgInvoiceAmount: Number(avgInvoiceAmount._avg.calculatedGrandTotal || 0),
        avgProcessingTimeHours: currentAvgHours,
      },
      trends: {
        approvalTrend,
        completionTrend,
        revenueTrend,
        avgProcessingTimeTrend,
      },
      distribution: {
        byStatus: invoicesByStatus.map((item) => ({
          status: item.status,
          count: item._count,
          percentage:
            totalPending + totalInProgress + totalCompleted + totalCancelled > 0
              ? (item._count / (totalPending + totalInProgress + totalCompleted + totalCancelled)) *
                100
              : 0,
        })),
        byConsultant: Array.isArray(invoicesByConsultant)
          ? invoicesByConsultant.map((item: any) => ({
              consultantName: item.consultant_name,
              count: parseInt(item.total_count) || 0,
              completed: parseInt(item.completed_count) || 0,
              pending: parseInt(item.pending_count) || 0,
              avgAmount: parseFloat(item.avg_amount) || 0,
            }))
          : [],
      },
      timeRange: range,
      lastUpdated: now.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    console.error('[INVOICE STATISTICS ERROR]', error);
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

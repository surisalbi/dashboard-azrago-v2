// app/api/sales/dashboard/kpi/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id as string);
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get('range') || 'month';

    // Calculate date ranges
    const now = new Date();
    const startDate = new Date();
    let periodLabel = '';

    if (range === 'week') {
      startDate.setDate(now.getDate() - 7);
      periodLabel = '7 hari';
    } else if (range === 'month') {
      startDate.setMonth(now.getMonth() - 1);
      periodLabel = '30 hari';
    } else if (range === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
      periodLabel = '365 hari';
    }

    // Calculate previous period for comparison
    const periodDuration = now.getTime() - startDate.getTime();
    const previousPeriodStart = new Date(startDate.getTime() - periodDuration);

    // ==========================================
    // 1. TOTAL LEADS
    // ==========================================
    const [totalLeads, previousLeads] = await Promise.all([
      prisma.lead.count({
        where: {
          userId,
          createdAt: { gte: startDate },
        },
      }),
      prisma.lead.count({
        where: {
          userId,
          createdAt: { gte: previousPeriodStart, lt: startDate },
        },
      }),
    ]);

    const leadsTrend =
      previousLeads > 0
        ? Math.round(((totalLeads - previousLeads) / previousLeads) * 100)
        : totalLeads > 0
          ? 100
          : 0;

    const leadsDiff = totalLeads - previousLeads;

    // ==========================================
    // 2. ACTIVE INQUIRIES
    // ==========================================
    const [activeInquiries, totalInquiries, overdueInquiries, hotInquiries] = await Promise.all([
      // Active = HOLD status
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'HOLD',
        },
      }),
      // Total inquiries (semua status)
      prisma.inquiry.count({
        where: {
          salesId: userId,
        },
      }),
      // Overdue inquiries (punya deadline dan sudah lewat)
      prisma.lead.count({
        where: {
          userId,
          nextActionDeadline: {
            lt: now,
            not: null,
          },
          finalStatus: null, // Belum selesai
        },
      }),
      // HOT inquiries (perlu segera ditindaklanjuti)
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'HOLD',
          statusLeads: 'HOT',
        },
      }),
    ]);

    // Build trend message for inquiries
    let inquiriesTrend = '';
    let inquiriesTrendType: 'up' | 'down' | 'neutral' = 'neutral';

    if (overdueInquiries > 0) {
      inquiriesTrend = `${overdueInquiries} perlu follow-up`;
      inquiriesTrendType = 'down';
    } else if (hotInquiries > 0) {
      inquiriesTrend = `${hotInquiries} inquiry HOT`;
      inquiriesTrendType = 'neutral';
    } else {
      inquiriesTrend = 'Semua on track';
      inquiriesTrendType = 'up';
    }

    // ==========================================
    // 3. DEAL CLOSING
    // ==========================================
    const weekStart = new Date();
    weekStart.setDate(now.getDate() - 7);

    const [dealClosing, dealsThisWeek, previousDeals, totalDeals] = await Promise.all([
      // Deals dalam periode yang dipilih
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'DEAL',
          updatedAt: { gte: startDate },
        },
      }),
      // Deals minggu ini
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'DEAL',
          updatedAt: { gte: weekStart },
        },
      }),
      // Deals periode sebelumnya
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'DEAL',
          updatedAt: { gte: previousPeriodStart, lt: startDate },
        },
      }),
      // Total deals all time
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'DEAL',
        },
      }),
    ]);

    const dealsTrend =
      previousDeals > 0
        ? Math.round(((dealClosing - previousDeals) / previousDeals) * 100)
        : dealClosing > 0
          ? 100
          : 0;

    // Calculate conversion rate
    const conversionRate = totalInquiries > 0 ? Math.round((totalDeals / totalInquiries) * 100) : 0;

    // ==========================================
    // 4. REVENUE
    // ==========================================
    const [currentRevenue, previousRevenue] = await Promise.all([
      // Current period revenue
      prisma.inquiry.findMany({
        where: {
          salesId: userId,
          statusInquiry: 'DEAL',
          updatedAt: { gte: startDate },
        },
        include: {
          costing: {
            select: { total: true },
          },
        },
      }),
      // Previous period revenue
      prisma.inquiry.findMany({
        where: {
          salesId: userId,
          statusInquiry: 'DEAL',
          updatedAt: { gte: previousPeriodStart, lt: startDate },
        },
        include: {
          costing: {
            select: { total: true },
          },
        },
      }),
    ]);

    const totalRevenue = currentRevenue.reduce(({ sum, inq }: any) => {
      return sum + (inq.costing?.total ?? 0);
    }, 0);

    const prevTotalRevenue = previousRevenue.reduce(({ sum, inq }: any) => {
      return sum + (inq.costing?.total ?? 0);
    }, 0);

    const revenueTrend =
      prevTotalRevenue > 0
        ? Math.round(((totalRevenue - prevTotalRevenue) / prevTotalRevenue) * 100)
        : totalRevenue > 0
          ? 100
          : 0;

    const revenueDiff = totalRevenue - prevTotalRevenue;

    // Calculate average deal value
    const avgDealValue = dealClosing > 0 ? totalRevenue / dealClosing : 0;

    // ==========================================
    // FORMAT KPI DATA
    // ==========================================
    const kpiData = [
      {
        title: 'Total Leads',
        value: totalLeads,
        rawValue: totalLeads,
        trend:
          leadsTrend === 0
            ? 'Tidak ada perubahan'
            : `${leadsTrend > 0 ? '+' : ''}${leadsTrend}% vs periode lalu`,
        trendType: leadsTrend > 0 ? 'up' : leadsTrend < 0 ? 'down' : 'neutral',
        icon: 'users',
        color: 'blue',
        subtitle: `${leadsDiff >= 0 ? '+' : ''}${leadsDiff} dari ${periodLabel} lalu`,
      },
      {
        title: 'Active Inquiries',
        value: activeInquiries,
        rawValue: activeInquiries,
        trend: inquiriesTrend,
        trendType: inquiriesTrendType,
        icon: 'fileText',
        color: 'orange',
        subtitle: `${totalInquiries} total inquiries`,
      },
      {
        title: 'Deal Closing',
        value: dealClosing,
        rawValue: dealClosing,
        trend: dealsThisWeek > 0 ? `+${dealsThisWeek} minggu ini` : 'Tidak ada deal minggu ini',
        trendType: dealsThisWeek > 0 ? 'up' : 'neutral',
        icon: 'checkCircle',
        color: 'green',
        subtitle: `${conversionRate}% conversion rate`,
      },
      {
        title: 'Revenue',
        value: formatCurrency(totalRevenue),
        rawValue: totalRevenue,
        trend:
          revenueTrend === 0
            ? 'Tidak ada perubahan'
            : `${revenueTrend > 0 ? '+' : ''}${revenueTrend}% vs periode lalu`,
        trendType: revenueTrend > 0 ? 'up' : revenueTrend < 0 ? 'down' : 'neutral',
        icon: 'dollarSign',
        color: 'purple',
        subtitle: `Rata-rata ${formatCurrency(avgDealValue)} per deal`,
      },
    ];

    return NextResponse.json(kpiData);
  } catch (error) {
    console.error('KPI API Error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : '');
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// Helper function untuk format currency
function formatCurrency(amount: number): string {
  if (amount === 0) return 'Rp 0';

  const million = 1000000;
  const billion = 1000000000;

  if (amount >= billion) {
    const value = amount / billion;
    return `Rp ${value.toFixed(value < 10 ? 1 : 0)}M`;
  } else if (amount >= million) {
    const value = amount / million;
    return `Rp ${value.toFixed(value < 10 ? 1 : 0)}Jt`;
  } else {
    return `Rp ${Math.round(amount / 1000)}rb`;
  }
}

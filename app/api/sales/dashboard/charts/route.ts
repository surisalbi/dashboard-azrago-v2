// app/api/sales/dashboard/charts/route.ts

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

    // ==========================================
    // 1. SALES FUNNEL DATA
    // ==========================================
    const [allLeads, inquiries, proposalSent, negotiations, closing] = await Promise.all([
      // Total leads
      prisma.lead.count({
        where: { userId },
      }),
      // Leads yang sudah jadi inquiry
      prisma.inquiry.count({
        where: { salesId: userId },
      }),
      // Leads yang sudah dikirim proposal
      prisma.lead.count({
        where: {
          userId,
          proposalDate: { not: null },
        },
      }),
      // Inquiry dalam tahap negosiasi (WARM atau HOT)
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusLeads: { in: ['WARM', 'HOT'] },
          statusInquiry: 'HOLD',
        },
      }),
      // Deal yang berhasil closing
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'DEAL',
        },
      }),
    ]);

    // Calculate conversion rates for each stage
    const funnelData = {
      labels: ['New Leads', 'Inquiries', 'Proposals', 'Negotiations', 'Deals'],
      values: [allLeads, inquiries, proposalSent, negotiations, closing],
      rates: {
        leadToInquiry: allLeads > 0 ? Math.round((inquiries / allLeads) * 100) : 0,
        inquiryToProposal: inquiries > 0 ? Math.round((proposalSent / inquiries) * 100) : 0,
        proposalToNegotiation:
          proposalSent > 0 ? Math.round((negotiations / proposalSent) * 100) : 0,
        negotiationToDeal: negotiations > 0 ? Math.round((closing / negotiations) * 100) : 0,
        overallConversion: allLeads > 0 ? Math.round((closing / allLeads) * 100) : 0,
      },
    };

    // ==========================================
    // 2. LEAD STATUS DISTRIBUTION
    // ==========================================
    const [hotLeads, warmLeads, coldLeads, totalActiveLeads] = await Promise.all([
      prisma.lead.count({
        where: {
          userId,
          leadStatus: 'HOT',
          finalStatus: null, // Only active leads
        },
      }),
      prisma.lead.count({
        where: {
          userId,
          leadStatus: 'WARM',
          finalStatus: null,
        },
      }),
      prisma.lead.count({
        where: {
          userId,
          leadStatus: 'COLD',
          finalStatus: null,
        },
      }),
      prisma.lead.count({
        where: {
          userId,
          finalStatus: null,
        },
      }),
    ]);

    const statusData = {
      labels: ['HOT 🔥', 'WARM ⚡', 'COLD ❄️'],
      values: [hotLeads, warmLeads, coldLeads],
      percentages: {
        hot: totalActiveLeads > 0 ? Math.round((hotLeads / totalActiveLeads) * 100) : 0,
        warm: totalActiveLeads > 0 ? Math.round((warmLeads / totalActiveLeads) * 100) : 0,
        cold: totalActiveLeads > 0 ? Math.round((coldLeads / totalActiveLeads) * 100) : 0,
      },
      total: totalActiveLeads,
    };

    // ==========================================
    // 3. REVENUE TREND (Last 6 months)
    // ==========================================
    const revenueData = {
      labels: [] as string[],
      values: [] as number[],
      deals: [] as number[],
      average: [] as number[],
      growth: 0 as number, // Perubahan: tambahkan properti growth dengan nilai default
    };

    const monthlyDataPromises = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

      const monthName = date.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
      revenueData.labels.push(monthName);

      monthlyDataPromises.push(
        prisma.inquiry.findMany({
          where: {
            salesId: userId,
            statusInquiry: 'DEAL',
            updatedAt: {
              gte: monthStart,
              lte: monthEnd,
            },
          },
          include: {
            costing: {
              select: { total: true },
            },
          },
        })
      );
    }

    const monthlyResults = await Promise.all(monthlyDataPromises);

    monthlyResults.forEach((deals: any) => {
      const monthRevenue = deals.reduce(({ sum, deal }: any) => {
        return sum + (deal.costing?.total || 0);
      }, 0);

      const dealCount = deals.length;
      const avgValue = dealCount > 0 ? monthRevenue / dealCount : 0;

      revenueData.values.push(Math.round(monthRevenue / 1000000)); // Convert to millions
      revenueData.deals.push(dealCount);
      revenueData.average.push(Math.round(avgValue / 1000000)); // Average per deal in millions
    });

    // Calculate growth rate
    const currentMonthRevenue = revenueData.values[5] || 0;
    const previousMonthRevenue = revenueData.values[4] || 0;
    const revenueGrowth =
      previousMonthRevenue > 0
        ? Math.round(((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100)
        : 0;

    // Perubahan: gunakan assignment biasa, bukan dynamic property assignment
    revenueData.growth = revenueGrowth;

    // ==========================================
    // 4. INQUIRY VS DEAL CONVERSION (Last 8 weeks)
    // ==========================================
    const conversionData = {
      labels: [] as string[],
      inquiry: [] as number[],
      deal: [] as number[],
      rates: [] as number[],
      avgRate: 0 as number, // Perubahan: tambahkan properti avgRate dengan nilai default
    };

    const weeklyDataPromises = [];

    for (let i = 7; i >= 0; i--) {
      const weekEnd = new Date();
      weekEnd.setDate(weekEnd.getDate() - i * 7);
      weekEnd.setHours(23, 59, 59, 999);

      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekEnd.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);

      // Format label
      const weekLabel = `${weekStart.getDate()} ${weekStart.toLocaleDateString('id-ID', { month: 'short' })}`;
      conversionData.labels.push(weekLabel);

      weeklyDataPromises.push(
        Promise.all([
          // Inquiries created this week
          prisma.inquiry.count({
            where: {
              salesId: userId,
              createdAt: {
                gte: weekStart,
                lte: weekEnd,
              },
            },
          }),
          // Deals closed this week
          prisma.inquiry.count({
            where: {
              salesId: userId,
              statusInquiry: 'DEAL',
              updatedAt: {
                gte: weekStart,
                lte: weekEnd,
              },
            },
          }),
        ])
      );
    }

    const weeklyResults = await Promise.all(weeklyDataPromises);

    weeklyResults.forEach(([weekInquiries, weekDeals]: any) => {
      conversionData.inquiry.push(weekInquiries);
      conversionData.deal.push(weekDeals);

      // Calculate conversion rate for this week
      const rate = weekInquiries > 0 ? Math.round((weekDeals / weekInquiries) * 100) : 0;
      conversionData.rates.push(rate);
    });

    // Calculate average conversion rate
    const totalInquiries = conversionData.inquiry.reduce((a, b) => a + b, 0);
    const totalDeals = conversionData.deal.reduce((a, b) => a + b, 0);
    const avgConversionRate =
      totalInquiries > 0 ? Math.round((totalDeals / totalInquiries) * 100) : 0;

    // Perubahan: gunakan assignment biasa, bukan dynamic property assignment
    conversionData.avgRate = avgConversionRate;

    // ==========================================
    // 5. ADDITIONAL INSIGHTS
    // ==========================================
    const insights = await Promise.all([
      // Lost deals in period
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: {
            equals: 'LOST',
          },
        },
      }),
      // Expired deals
      prisma.inquiry.count({
        where: {
          salesId: userId,
          statusInquiry: 'EXPIRED',
        },
      }),
    ]);

    const [lostDeals, expiredDeals] = insights;

    // ==========================================
    // RETURN ALL CHART DATA
    // ==========================================
    return NextResponse.json({
      funnel: funnelData,
      status: statusData,
      revenue: revenueData,
      conversion: conversionData,
      insights: {
        lostDeals,
        expiredDeals,
        totalDeals: closing,
        successRate:
          closing + lostDeals + expiredDeals > 0
            ? Math.round((closing / (closing + lostDeals + expiredDeals)) * 100)
            : 0,
      },
    });
  } catch (error) {
    console.error('Charts API Error:', error);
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

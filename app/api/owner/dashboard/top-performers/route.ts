// app/api/owner/dashboard/top-performers/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get('range') || 'month';

    const now = new Date();
    let startDate: Date;

    // Set date range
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

    // 1. Get all users with sales or consultant role
    const users = await prisma.user.findMany({
      where: {
        role: {
          in: ['sales', 'consultant'],
        },
      },
      select: {
        id: true,
        fullname: true,
        username: true,
        role: true,
      },
    });

    // 2. Get all inquiries in the date range with relevant relations
    const inquiries = await prisma.inquiry.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      include: {
        costing: {
          select: {
            consultantId: true,
            total: true,
          },
        },
        payments: {
          where: {
            status: 'VERIFIED',
          },
          select: {
            amount: true,
          },
        },
      },
    });

    // 3. Process performance data in JS
    const performers = users.map((user) => {
      // Filter inquiries handled by this user (either as sales or consultant)
      const userInquiries = inquiries.filter((inquiry) => {
        const isSales = inquiry.salesId === user.id;
        const isConsultant = inquiry.costing?.consultantId === user.id;
        return isSales || isConsultant;
      });

      // Calculate metrics
      const totalRevenue = userInquiries.reduce((sum, inquiry) => {
        // Use costing total or sum of payments
        if (inquiry.costing?.total) {
          return sum + Number(inquiry.costing.total);
        }
        return sum + inquiry.payments.reduce((pSum, p) => pSum + Number(p.amount || 0), 0);
      }, 0);

      const deals = userInquiries.filter((i) => i.statusInquiry === 'DEAL').length;
      const totalInquiries = userInquiries.length;
      const conversionRate = totalInquiries > 0 ? (deals / totalInquiries) * 100 : 0;

      return {
        id: user.id,
        name: user.fullname,
        role: user.role as 'sales' | 'consultant',
        revenue: totalRevenue,
        deals,
        conversionRate: Math.round(conversionRate * 10) / 10,
      };
    });

    // 4. Sort and limit
    const topPerformers = performers
      .filter((p) => p.revenue > 0 || p.deals > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    return NextResponse.json(topPerformers);
  } catch (error) {
    console.error('[TOP PERFORMERS ERROR]', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

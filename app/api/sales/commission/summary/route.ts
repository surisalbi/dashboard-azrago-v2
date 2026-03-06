// app/api/sales/commission/summary/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

// GET - Get commission summary
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);

    // Get query params
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Build where clause
    const whereClause: any = {
      salesId,
      statusInquiry: 'DEAL',
    };

    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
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

    const commissionRate = 5; // Default 5%

    const summary = inquiries.reduce(
      ({ acc, inquiry }: any) => {
        const profit = inquiry.financeReport?.profit || 0;
        const commission = (profit * commissionRate) / 100;

        acc.totalDeals += 1;
        acc.totalRevenue += inquiry.costing?.total || 0;
        acc.totalProfit += profit;
        acc.totalCommission += commission;

        if (inquiry.paymentStatus?.fullyPaid) {
          acc.paidCommission += commission;
          acc.paidDeals += 1;
        } else if (inquiry.paymentStatus?.dpPaid) {
          acc.pendingCommission += commission;
          acc.pendingDeals += 1;
        } else {
          acc.waitingCommission += commission;
          acc.waitingDeals += 1;
        }

        return acc;
      },
      {
        totalDeals: 0,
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

    return NextResponse.json(summary);
  } catch (err: any) {
    console.error('GET commission summary error:', err);
    return NextResponse.json({ error: 'Server error', details: err.message }, { status: 500 });
  }
}

// app/api/owner/finance-report/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Filters
    const status = searchParams.get('status') || 'all';
    const paymentStatus = searchParams.get('paymentStatus') || 'all';
    const profitRange = searchParams.get('profitRange') || 'all';
    const dateRange = searchParams.get('dateRange') || 'month';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search') || '';

    // Calculate date ranges
    const now = new Date();
    let dateFilter: any = {};

    switch (dateRange) {
      case 'today':
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dateFilter = { gte: today };
        break;
      case 'week':
        const weekAgo = new Date(now);
        weekAgo.setDate(weekAgo.getDate() - 7);
        dateFilter = { gte: weekAgo };
        break;
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        dateFilter = { gte: monthStart };
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        const quarterStart = new Date(now.getFullYear(), quarter * 3, 1);
        dateFilter = { gte: quarterStart };
        break;
      case 'year':
        const yearStart = new Date(now.getFullYear(), 0, 1);
        dateFilter = { gte: yearStart };
        break;
      default:
        // 'all' - no date filter
        break;
    }

    // Build where clause
    const where: any = {};

    // Status filter (archived/active)
    if (status !== 'all') {
      where.archived = status === 'archived';
    }

    // Date filter
    if (Object.keys(dateFilter).length > 0) {
      where.createdAt = dateFilter;
    }

    // Profit/Loss filter
    if (profitRange !== 'all') {
      switch (profitRange) {
        case 'profit':
          where.profit = { gt: prisma.financeReport.fields.loss };
          break;
        case 'loss':
          where.profit = { lt: prisma.financeReport.fields.loss };
          break;
        case 'break_even':
          where.profit = prisma.financeReport.fields.loss;
          break;
      }
    }

    // Search filter
    if (search) {
      where.inquiry = {
        OR: [
          {
            companyName: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            picName: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            lead: {
              companyName: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
          {
            lead: {
              picName: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        ],
      };
    }

    // Add payment status filter through inquiry relation
    if (paymentStatus !== 'all') {
      switch (paymentStatus) {
        case 'paid':
          where.inquiry = {
            ...where.inquiry,
            paymentStatus: {
              fullyPaid: true,
            },
          };
          break;
        case 'partial':
          where.inquiry = {
            ...where.inquiry,
            paymentStatus: {
              dpPaid: true,
              fullyPaid: false,
            },
          };
          break;
        case 'unpaid':
          where.inquiry = {
            ...where.inquiry,
            paymentStatus: {
              dpPaid: false,
              fullyPaid: false,
            },
          };
          break;
      }
    }

    // Get total count
    const totalCount = await prisma.financeReport.count({
      where,
    });

    // Define sort order
    const orderBy: any = {};
    if (
      sortBy === 'profit' ||
      sortBy === 'loss' ||
      sortBy === 'createdAt' ||
      sortBy === 'updatedAt'
    ) {
      orderBy[sortBy] = sortOrder;
    } else if (sortBy === 'inquiry.companyName') {
      orderBy.inquiry = {
        companyName: sortOrder,
      };
    } else {
      orderBy.createdAt = 'desc'; // Default sort
    }

    // Get finance reports with related data
    const reports = await prisma.financeReport.findMany({
      where,
      include: {
        inquiry: {
          include: {
            sales: {
              select: {
                id: true,
                fullname: true,
                username: true,
              },
            },
            lead: {
              select: {
                companyName: true,
                picName: true,
                contact: true,
              },
            },
            costing: {
              select: {
                id: true,
                total: true,
                subtotal: true,
                tax: true,
              },
            },
            paymentStatus: {
              select: {
                dpPaid: true,
                fullyPaid: true,
                invoiceUrl: true,
              },
            },
            payments: {
              select: {
                id: true,
                amount: true,
                paymentType: true,
                status: true,
                paymentDate: true,
              },
              orderBy: {
                paymentDate: 'desc',
              },
            },
          },
        },
      },
      orderBy,
      skip,
      take: limit,
    });

    // Get summary statistics
    const summary = await prisma.financeReport.aggregate({
      where,
      _count: true,
      _sum: {
        profit: true,
        loss: true,
      },
    });

    const activeCount = await prisma.financeReport.count({
      where: { ...where, archived: false },
    });

    const archivedCount = await prisma.financeReport.count({
      where: { ...where, archived: true },
    });

    const netProfit = (summary._sum.profit || 0) - (summary._sum.loss || 0);
    const totalRevenue = summary._sum.profit || 0;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    const responseData = {
      reports,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        hasNextPage: page < Math.ceil(totalCount / limit),
        hasPrevPage: page > 1,
      },
      summary: {
        totalReports: summary._count,
        totalArchived: archivedCount,
        totalActive: activeCount,
        totalProfit: summary._sum.profit || 0,
        totalLoss: summary._sum.loss || 0,
        netProfit,
        profitMargin: Math.round(profitMargin * 10) / 10,
      },
    };

    return NextResponse.json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    console.error('[FINANCE REPORTS ERROR]', error);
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

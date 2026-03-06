// app/api/sales/commission/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

interface CommissionData {
  id: string;
  companyName: string | null;
  picName: string;
  contact: string;
  createdAt: string;
  pax: number | null;
  departureEstimate: string | null;
  commissionRate: number;
  commissionAmount: number;
  commissionStatus: 'PAID' | 'PENDING' | 'WAITING';
  paidAt: string | null;
  costing?: {
    total: number;
    subtotal: number;
    tax: number;
  };
  financeReport?: {
    profit: number;
    dpInvoiceUrl: string | null;
    finalInvoiceUrl: string | null;
  };
  paymentStatus?: {
    dpPaid: boolean;
    fullyPaid: boolean;
    approvedOwner: boolean;
  };
}

/**
 * GET /api/sales/commission
 * Get all commission data for the authenticated sales user
 *
 * Query Parameters:
 * - status: Filter by commission status (PAID, PENDING, WAITING)
 * - startDate: Filter by start date (ISO 8601)
 * - endDate: Filter by end date (ISO 8601)
 */
export async function GET(req: Request) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized - Please login first' }, { status: 401 });
    }

    const salesId = Number(session.user.id);
    const userRole = session.user.role;

    // Check if user is sales or admin
    if (userRole !== 'sales' && userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Only sales can access commission data' },
        { status: 403 }
      );
    }

    // Parse query parameters
    const { searchParams } = new URL(req.url);
    const filterStatus = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Build where clause for database query
    const whereClause: any = {
      salesId,
      statusInquiry: 'DEAL',
    };

    // Add date range filter if provided
    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Fetch all DEAL inquiries for this sales user with related data
    const inquiries = await prisma.inquiry.findMany({
      where: whereClause,
      include: {
        costing: true,
        financeReport: true,
        paymentStatus: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Transform and calculate commission for each inquiry
    const commissionData: CommissionData[] = inquiries
      .map((inquiry: any) => {
        // Default commission rate: 5% of profit
        const commissionRate = 5;
        const profit = inquiry.financeReport?.profit || 0;
        const commissionAmount = (profit * commissionRate) / 100;

        // Determine commission status based on payment status
        let commissionStatus: 'PAID' | 'PENDING' | 'WAITING' = 'WAITING';
        let paidAt: string | null = null;

        if (inquiry.paymentStatus) {
          if (inquiry.paymentStatus.fullyPaid) {
            // Commission paid when customer fully paid
            commissionStatus = 'PAID';
            paidAt = inquiry.paymentStatus.updatedAt.toISOString();
          } else if (inquiry.paymentStatus.dpPaid) {
            // Commission pending when only DP paid
            commissionStatus = 'PENDING';
          } else {
            // Commission waiting when no payment yet
            commissionStatus = 'WAITING';
          }
        }

        return {
          id: inquiry.id,
          companyName: inquiry.companyName,
          picName: inquiry.picName,
          contact: inquiry.contact,
          createdAt: inquiry.createdAt.toISOString(),
          pax: inquiry.pax,
          departureEstimate: inquiry.departureEstimate?.toISOString() || null,
          commissionRate,
          commissionAmount,
          commissionStatus,
          paidAt,
          costing: inquiry.costing
            ? {
                total: inquiry.costing.total,
                subtotal: inquiry.costing.subtotal,
                tax: inquiry.costing.tax,
              }
            : undefined,
          financeReport: inquiry.financeReport
            ? {
                profit: inquiry.financeReport.profit,
                dpInvoiceUrl: inquiry.financeReport.dpInvoiceUrl,
                finalInvoiceUrl: inquiry.financeReport.finalInvoiceUrl,
              }
            : undefined,
          paymentStatus: inquiry.paymentStatus
            ? {
                dpPaid: inquiry.paymentStatus.dpPaid,
                fullyPaid: inquiry.paymentStatus.fullyPaid,
                approvedOwner: inquiry.paymentStatus.approvedOwner,
              }
            : undefined,
        };
      })
      .filter((item: any) => {
        // Apply status filter if provided
        if (filterStatus && filterStatus !== 'all') {
          return item.commissionStatus === filterStatus;
        }
        return true;
      });

    return NextResponse.json(commissionData);
  } catch (err: any) {
    console.error('GET commission error:', err);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: err.message,
      },
      { status: 500 }
    );
  }
}

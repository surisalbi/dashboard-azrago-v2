// app/api/owner/approval-payment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const filter = searchParams.get('filter') || 'all'; // all, DP, PELUNASAN, TERMIN
    const status = searchParams.get('status') || 'UPLOADED'; // UPLOADED, PENDING, VERIFIED, REJECTED
    const sortBy = searchParams.get('sortBy') || 'paymentDate';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    // Build where clause
    const whereClause: any = {
      status: status as any,
    };

    // Filter by payment type
    if (filter !== 'all') {
      whereClause.paymentType = filter;
    }

    // Search functionality
    if (search) {
      whereClause.OR = [
        {
          inquiry: {
            lead: {
              companyName: {
                contains: search,
                mode: 'insensitive' as any,
              },
            },
          },
        },
        {
          inquiry: {
            picName: {
              contains: search,
              mode: 'insensitive' as any,
            },
          },
        },
        {
          inquiry: {
            companyName: {
              contains: search,
              mode: 'insensitive' as any,
            },
          },
        },
        {
          title: {
            contains: search,
            mode: 'insensitive' as any,
          },
        },
      ];
    }

    // Get total count for pagination
    const totalCount = await prisma.payment.count({
      where: whereClause,
    });

    // Get pending payments with related data
    const payments = await prisma.payment.findMany({
      where: whereClause,
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                id: true,
                companyName: true,
                picName: true,
                contact: true,
              },
            },
            sales: {
              select: {
                id: true,
                fullname: true,
                username: true,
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
            paymentStatus: true,
            financeReport: {
              select: {
                id: true,
                dpInvoiceUrl: true,
                finalInvoiceUrl: true,
              },
            },
          },
        },
        verifier: {
          select: {
            id: true,
            fullname: true,
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
      skip,
      take: limit,
    });

    // Format response data
    const formattedPayments = payments.map((payment) => {
      // Determine priority based on amount and payment type
      const amount = Number(payment.amount || 0);
      let priority: 'high' | 'medium' | 'low' = 'medium';
      if (amount > 50000000) {
        priority = 'high';
      } else if (amount > 10000000) {
        priority = 'medium';
      } else {
        priority = 'low';
      }

      // Determine payment status badge
      let statusBadge = '';
      switch (payment.status) {
        case 'UPLOADED':
          statusBadge = 'Menunggu Verifikasi';
          break;
        case 'PENDING':
          statusBadge = 'Belum Dibayar';
          break;
        case 'VERIFIED':
          statusBadge = 'Terverifikasi';
          break;
        case 'REJECTED':
          statusBadge = 'Ditolak';
          break;
        default:
          statusBadge = payment.status;
      }

      // Get invoice URL based on payment type
      let invoiceUrl = '';
      if (payment.inquiry.financeReport) {
        if (payment.paymentType === 'DP') {
          invoiceUrl = payment.inquiry.financeReport.dpInvoiceUrl || '';
        } else if (payment.paymentType === 'PELUNASAN') {
          invoiceUrl = payment.inquiry.financeReport.finalInvoiceUrl || '';
        }
      }

      // Calculate overdue days if dueDate exists
      let overdueDays = 0;
      if (payment.dueDate) {
        const dueDate = new Date(payment.dueDate);
        const today = new Date();
        if (today > dueDate) {
          overdueDays = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        }
      }

      return {
        id: payment.id,
        inquiryId: payment.inquiryId,
        amount: Number(payment.amount || 0),
        paymentType: payment.paymentType,
        paymentDate: payment.paymentDate,
        dueDate: payment.dueDate,
        overdueDays: overdueDays > 0 ? overdueDays : null,
        status: payment.status,
        statusBadge,
        priority,
        proofUrl: payment.proofUrl,
        receiptUrl: payment.receiptUrl,
        bankName: payment.bankName,
        accountName: payment.accountName,
        accountNumber: payment.accountNumber,
        currency: payment.currency,
        method: payment.method,
        title: payment.title,
        notes: payment.notes,
        verifiedBy: payment.verifiedBy,
        verifiedAt: payment.verifiedAt,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,

        // Inquiry details
        inquiry: {
          id: payment.inquiry.id,
          companyName: payment.inquiry.lead?.companyName || payment.inquiry.companyName || 'N/A',
          picName: payment.inquiry.lead?.picName || payment.inquiry.picName || 'N/A',
          contact: payment.inquiry.lead?.contact || payment.inquiry.contact || 'N/A',
          sales: payment.inquiry.sales,
          costing: payment.inquiry.costing,
          paymentStatus: payment.inquiry.paymentStatus,
          totalInquiryAmount: Number(payment.inquiry.costing?.total || 0),
        },

        // Verifier details
        verifier: payment.verifier,

        // Metadata
        invoiceUrl,
        canApprove: payment.status === 'UPLOADED',
        canReject: payment.status === 'UPLOADED',
        daysAgo: Math.floor(
          (new Date().getTime() - payment.createdAt.getTime()) / (1000 * 60 * 60 * 24)
        ),
      };
    });

    // Calculate summary statistics
    const summary = {
      totalPending: await prisma.payment.count({
        where: { status: 'UPLOADED' },
      }),
      totalAmountPending: await prisma.payment.aggregate({
        where: { status: 'UPLOADED' },
        _sum: { amount: true },
      }),
      dpCount: await prisma.payment.count({
        where: { status: 'UPLOADED', paymentType: 'DP' },
      }),
      pelunasanCount: await prisma.payment.count({
        where: { status: 'UPLOADED', paymentType: 'PELUNASAN' },
      }),
      terminCount: await prisma.payment.count({
        where: { status: 'UPLOADED', paymentType: 'TERMIN' },
      }),
    };

    return NextResponse.json({
      success: true,
      data: {
        payments: formattedPayments,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNextPage: page * limit < totalCount,
          hasPrevPage: page > 1,
        },
        summary,
        filters: {
          currentFilter: filter,
          currentStatus: status,
          currentSort: `${sortBy}:${sortOrder}`,
          searchQuery: search,
        },
      },
    });
  } catch (error) {
    console.error('[PENDING PAYMENTS ERROR]', error);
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

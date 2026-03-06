// app/api/owner/approval-invoice/pending/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || 'WAITING_OWNER_APPROVAL';
    const priority = searchParams.get('priority') || 'all';
    const sortBy = searchParams.get('sortBy') || 'assignedAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    // Build where clause
    const whereClause: any = {};

    // Status filter
    if (status !== 'all') {
      whereClause.status = status;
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
          id: {
            contains: search,
            mode: 'insensitive' as any,
          },
        },
      ];
    }

    // Get total count for pagination
    const totalCount = await prisma.invoiceAssignment.count({
      where: whereClause,
    });

    // Get pending invoices with related data
    const invoices = await prisma.invoiceAssignment.findMany({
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
                items: {
                  select: {
                    id: true,
                    itemType: true,
                    title: true,
                    description: true,
                    qty: true,
                    price: true,
                    unit: true,
                  },
                },
              },
            },
            paymentStatus: {
              select: {
                dpPaid: true,
                fullyPaid: true,
                invoiceRequest: true,
                invoiceUrl: true,
              },
            },
            financeReport: {
              select: {
                id: true,
                dpInvoiceUrl: true,
                finalInvoiceUrl: true,
              },
            },
          },
        },
        consultant: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
        sales: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
        admin: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
      skip,
      take: limit,
    });

    // Format response data with priority calculation
    const formattedInvoices = invoices.map((invoice) => {
      // Calculate total amount
      let totalAmount = Number(invoice.calculatedGrandTotal || 0);
      if (totalAmount === 0 && invoice.inquiry.costing) {
        totalAmount = Number(invoice.inquiry.costing.total || 0);
      }

      // Determine priority based on amount and status
      let priorityLevel: 'high' | 'medium' | 'low' = 'medium';
      if (totalAmount > 100000000) {
        priorityLevel = 'high';
      } else if (totalAmount > 50000000) {
        priorityLevel = 'medium';
      } else {
        priorityLevel = 'low';
      }

      // Adjust priority based on overdue time
      const assignedDate = new Date(invoice.assignedAt);
      const now = new Date();
      const daysSinceAssigned = Math.floor(
        (now.getTime() - assignedDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceAssigned > 7) {
        priorityLevel = 'high';
      } else if (daysSinceAssigned > 3) {
        priorityLevel = 'medium';
      }

      // Determine status badge
      let statusBadge = '';
      switch (invoice.status) {
        case 'SENT':
          statusBadge = 'Menunggu Admin';
          break;
        case 'WAITING_OWNER_APPROVAL':
          statusBadge = 'Persetujuan Owner';
          break;
        case 'APPROVED_BY_OWNER':
          statusBadge = 'Disetujui Owner';
          break;
        case 'ONPROGRESS':
          statusBadge = 'Dalam Proses';
          break;
        case 'DONE':
          statusBadge = 'Selesai';
          break;
        case 'CANCELLED':
          statusBadge = 'Dibatalkan';
          break;
        default:
          statusBadge = invoice.status;
      }

      // Determine available actions
      const canApprove =
        invoice.status === 'SENT' ||
        invoice.status === 'WAITING_OWNER_APPROVAL' ||
        invoice.status === 'ONPROGRESS';
      const canReject =
        invoice.status === 'SENT' ||
        invoice.status === 'WAITING_OWNER_APPROVAL' ||
        invoice.status === 'ONPROGRESS';
      const canReview = invoice.status === 'SENT' || invoice.status === 'WAITING_OWNER_APPROVAL';

      return {
        id: invoice.id,
        inquiryId: invoice.inquiryId,
        consultantId: invoice.consultantId,
        salesId: invoice.salesId,
        adminId: invoice.adminId,
        status: invoice.status,
        statusBadge,
        notes: invoice.notes,
        assignedAt: invoice.assignedAt,
        updatedAt: invoice.updatedAt,
        isComplete: invoice.isComplete,
        calculatedGrandTotal: invoice.calculatedGrandTotal,
        calculatedPricePerPax: invoice.calculatedPricePerPax,

        // Team details
        admin: invoice.admin,
        consultant: invoice.consultant,
        sales: invoice.sales,

        // Inquiry details
        inquiry: {
          id: invoice.inquiry.id,
          companyName: invoice.inquiry.lead?.companyName || invoice.inquiry.companyName || 'N/A',
          picName: invoice.inquiry.lead?.picName || invoice.inquiry.picName || 'N/A',
          contact: invoice.inquiry.lead?.contact || invoice.inquiry.contact || 'N/A',
          email: invoice.inquiry.email,
          pax: invoice.inquiry.pax,
          statusInquiry: invoice.inquiry.statusInquiry,
          lead: invoice.inquiry.lead,
          sales: invoice.inquiry.sales,
          costing: invoice.inquiry.costing,
          paymentStatus: invoice.inquiry.paymentStatus,
          financeReport: invoice.inquiry.financeReport,
        },

        // Priority and status
        priority: priorityLevel,
        daysAgo: daysSinceAssigned,
        canApprove,
        canReject,
        canReview,
        totalAmount,
      };
    });

    // Apply priority filter after calculation
    let filteredInvoices = formattedInvoices;
    if (priority !== 'all') {
      filteredInvoices = formattedInvoices.filter((invoice) => invoice.priority === priority);
    }

    // Calculate summary statistics
    const summary = {
      totalPending: await prisma.invoiceAssignment.count({
        where: { status: 'WAITING_OWNER_APPROVAL' },
      }),
      totalInProgress: await prisma.invoiceAssignment.count({
        where: {
          status: { in: ['SENT', 'ONPROGRESS', 'APPROVED_BY_OWNER'] },
        },
      }),
      totalCompleted: await prisma.invoiceAssignment.count({
        where: { status: 'DONE' },
      }),
      totalCancelled: await prisma.invoiceAssignment.count({
        where: { status: 'CANCELLED' },
      }),
      totalAmountPending: await prisma.invoiceAssignment.aggregate({
        where: { status: 'WAITING_OWNER_APPROVAL' },
        _sum: { calculatedGrandTotal: true },
      }),
    };

    return NextResponse.json({
      success: true,
      data: {
        invoices: filteredInvoices,
        pagination: {
          page,
          limit,
          totalCount: filteredInvoices.length,
          totalPages: Math.ceil(filteredInvoices.length / limit),
          hasNextPage: page * limit < filteredInvoices.length,
          hasPrevPage: page > 1,
        },
        summary,
        filters: {
          currentStatus: status,
          currentPriority: priority,
          currentSort: `${sortBy}:${sortOrder}`,
          searchQuery: search,
        },
      },
    });
  } catch (error) {
    console.error('[PENDING INVOICES ERROR]', error);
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

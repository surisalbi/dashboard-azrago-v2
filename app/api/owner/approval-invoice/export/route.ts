// app/api/owner/approval-invoice/export/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const formatType = searchParams.get('format') || 'csv'; // csv, json
    const status = searchParams.get('status') || 'SENT';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const whereClause: any = {};

    if (status !== 'all') {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.assignedAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Get invoices for export
    const invoices = await prisma.invoiceAssignment.findMany({
      where: whereClause,
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                companyName: true,
                picName: true,
                contact: true,
              },
            },
            sales: {
              select: {
                fullname: true,
              },
            },
          },
        },
        consultant: {
          select: {
            fullname: true,
          },
        },
        admin: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: {
        assignedAt: 'desc',
      },
    });

    // Format data based on export type
    let exportData: any;
    let contentType: string;
    let filename: string;

    const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm');

    if (formatType === 'csv') {
      // Convert to CSV
      const headers = [
        'Invoice ID',
        'Inquiry ID',
        'Company Name',
        'PIC Name',
        'Contact',
        'Status',
        'Grand Total',
        'Price Per Pax',
        'Sales Person',
        'Consultant',
        'Admin',
        'Assigned Date',
        'Updated Date',
        'Notes',
      ];

      const rows = invoices.map((invoice) => [
        invoice.id,
        invoice.inquiryId,
        invoice.inquiry.lead?.companyName || invoice.inquiry.companyName || 'N/A',
        invoice.inquiry.lead?.picName || invoice.inquiry.picName || 'N/A',
        invoice.inquiry.lead?.contact || invoice.inquiry.contact || 'N/A',
        invoice.status,
        invoice.calculatedGrandTotal || 0,
        invoice.calculatedPricePerPax || 0,
        invoice.inquiry.sales?.fullname || 'N/A',
        invoice.consultant?.fullname || 'N/A',
        invoice.admin?.fullname || 'N/A',
        format(invoice.assignedAt, 'yyyy-MM-dd'),
        format(invoice.updatedAt, 'yyyy-MM-dd HH:mm:ss'),
        invoice.notes || '',
      ]);

      exportData = [headers, ...rows].map((row) => row.join(',')).join('\n');
      contentType = 'text/csv';
      filename = `invoice_approvals_${timestamp}.csv`;
    } else if (formatType === 'json') {
      // Convert to JSON
      const formattedData = invoices.map((invoice) => ({
        id: invoice.id,
        inquiryId: invoice.inquiryId,
        companyName: invoice.inquiry.lead?.companyName || invoice.inquiry.companyName,
        picName: invoice.inquiry.lead?.picName || invoice.inquiry.picName,
        contact: invoice.inquiry.lead?.contact || invoice.inquiry.contact,
        status: invoice.status,
        grandTotal: invoice.calculatedGrandTotal,
        pricePerPax: invoice.calculatedPricePerPax,
        salesPerson: invoice.inquiry.sales?.fullname,
        consultant: invoice.consultant?.fullname,
        admin: invoice.admin?.fullname,
        assignedAt: invoice.assignedAt,
        updatedAt: invoice.updatedAt,
        notes: invoice.notes,
      }));

      exportData = JSON.stringify(formattedData, null, 2);
      contentType = 'application/json';
      filename = `invoice_approvals_${timestamp}.json`;
    } else {
      // Default to CSV
      exportData = 'Format not supported';
      contentType = 'text/plain';
      filename = 'export.txt';
    }

    // Create response with file
    return new NextResponse(exportData, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('[EXPORT INVOICES ERROR]', error);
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

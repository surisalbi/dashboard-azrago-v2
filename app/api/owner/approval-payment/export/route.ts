// app/api/owner/approval-payment/export/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const formatType = searchParams.get('format') || 'csv'; // csv, excel, pdf
    const status = searchParams.get('status') || 'UPLOADED';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const whereClause: any = {
      status: status as any,
    };

    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Get payments for export
    const payments = await prisma.payment.findMany({
      where: whereClause,
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                companyName: true,
                picName: true,
              },
            },
            sales: {
              select: {
                fullname: true,
              },
            },
          },
        },
        verifier: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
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
        'ID',
        'Inquiry ID',
        'Company Name',
        'PIC Name',
        'Amount',
        'Payment Type',
        'Status',
        'Payment Date',
        'Due Date',
        'Bank Name',
        'Account Name',
        'Account Number',
        'Proof URL',
        'Receipt URL',
        'Sales Person',
        'Verified By',
        'Created At',
        'Updated At',
      ];

      const rows = payments.map((p) => [
        p.id,
        p.inquiryId,
        p.inquiry.lead?.companyName || 'N/A',
        p.inquiry.lead?.picName || 'N/A',
        p.amount,
        p.paymentType,
        p.status,
        format(p.paymentDate, 'yyyy-MM-dd'),
        p.dueDate ? format(p.dueDate, 'yyyy-MM-dd') : 'N/A',
        p.bankName || 'N/A',
        p.accountName || 'N/A',
        p.accountNumber || 'N/A',
        p.proofUrl || 'N/A',
        p.receiptUrl || 'N/A',
        p.inquiry.sales?.fullname || 'N/A',
        p.verifier?.fullname || 'N/A',
        format(p.createdAt, 'yyyy-MM-dd HH:mm:ss'),
        format(p.updatedAt, 'yyyy-MM-dd HH:mm:ss'),
      ]);

      exportData = [headers, ...rows].map((row) => row.join(',')).join('\n');
      contentType = 'text/csv';
      filename = `payment_approvals_${timestamp}.csv`;
    } else if (formatType === 'json') {
      // Convert to JSON
      exportData = JSON.stringify(payments, null, 2);
      contentType = 'application/json';
      filename = `payment_approvals_${timestamp}.json`;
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
    console.error('[EXPORT PAYMENTS ERROR]', error);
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

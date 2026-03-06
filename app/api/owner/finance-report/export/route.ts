// app/api/owner/finance-report/export/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get('format') || 'csv';
    const status = searchParams.get('status') || 'all';
    const paymentStatus = searchParams.get('paymentStatus') || 'all';
    const profitRange = searchParams.get('profitRange') || 'all';
    const dateRange = searchParams.get('dateRange') || 'all';

    // Build where clause (similar to main endpoint)
    const where: any = {};

    if (status !== 'all') {
      where.archived = status === 'archived';
    }

    if (paymentStatus !== 'all') {
      switch (paymentStatus) {
        case 'paid':
          where.inquiry = {
            paymentStatus: { fullyPaid: true },
          };
          break;
        case 'partial':
          where.inquiry = {
            paymentStatus: {
              dpPaid: true,
              fullyPaid: false,
            },
          };
          break;
        case 'unpaid':
          where.inquiry = {
            paymentStatus: {
              dpPaid: false,
              fullyPaid: false,
            },
          };
          break;
      }
    }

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

    // Get all reports for export
    const reports = await prisma.financeReport.findMany({
      where,
      include: {
        inquiry: {
          include: {
            sales: {
              select: { fullname: true },
            },
            lead: {
              select: {
                companyName: true,
                picName: true,
                contact: true,
              },
            },
            paymentStatus: {
              select: {
                dpPaid: true,
                fullyPaid: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Transform data for export
    const exportData = reports.map((report) => ({
      'Report ID': report.id,
      'Inquiry ID': report.inquiryId,
      'Company Name': report.inquiry.lead?.companyName || report.inquiry.companyName || 'N/A',
      'PIC Name': report.inquiry.lead?.picName || report.inquiry.picName,
      Contact: report.inquiry.lead?.contact || report.inquiry.contact,
      'Sales Person': report.inquiry.sales.fullname,
      Profit: report.profit,
      Loss: report.loss,
      'Net Profit': report.profit - report.loss,
      'Payment Status': report.inquiry.paymentStatus?.fullyPaid
        ? 'Paid'
        : report.inquiry.paymentStatus?.dpPaid
          ? 'Partial'
          : 'Unpaid',
      Archived: report.archived ? 'Yes' : 'No',
      Notes: report.notes || '',
      'Created At': report.createdAt.toISOString(),
      'Updated At': report.updatedAt.toISOString(),
      'DP Invoice': report.dpInvoiceUrl ? 'Yes' : 'No',
      'DP Receipt': report.dpReceiptUrl ? 'Yes' : 'No',
      'Final Invoice': report.finalInvoiceUrl ? 'Yes' : 'No',
      'Final Receipt': report.finalReceiptUrl ? 'Yes' : 'No',
    }));

    if (format === 'csv') {
      // Convert to CSV
      const headers = Object.keys(exportData[0] || {});
      const csvRows = [
        headers.join(','),
        ...exportData.map((row) =>
          headers
            .map((header) => {
              const value = row[header as keyof typeof row];
              // Handle commas in values
              if (typeof value === 'string' && value.includes(',')) {
                return `"${value}"`;
              }
              return value;
            })
            .join(',')
        ),
      ];

      const csvString = csvRows.join('\n');

      return new NextResponse(csvString, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="finance_reports_${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    } else {
      // JSON format
      return NextResponse.json({
        success: true,
        data: exportData,
      });
    }
  } catch (error) {
    console.error('[EXPORT REPORTS ERROR]', error);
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

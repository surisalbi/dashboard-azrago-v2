// app/api/owner/finance-report/bulk-archive/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reportIds, archive } = body;

    if (!reportIds || !Array.isArray(reportIds) || reportIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Report IDs are required',
        },
        { status: 400 }
      );
    }

    // Verify all reports exist
    const existingReports = await prisma.financeReport.findMany({
      where: {
        id: { in: reportIds },
      },
      select: { id: true },
    });

    if (existingReports.length !== reportIds.length) {
      return NextResponse.json(
        {
          success: false,
          error: 'Some reports not found',
        },
        { status: 404 }
      );
    }

    // Update all reports
    const updatedReports = await prisma.financeReport.updateMany({
      where: {
        id: { in: reportIds },
      },
      data: {
        archived: archive,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully ${archive ? 'archived' : 'unarchived'} ${updatedReports.count} reports`,
      data: {
        processed: updatedReports.count,
      },
    });
  } catch (error) {
    console.error('[BULK ARCHIVE ERROR]', error);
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

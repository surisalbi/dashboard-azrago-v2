// app/api/owner/finance-report/[id]/archive/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Check if report exists
    const report = await prisma.financeReport.findUnique({
      where: { id },
    });

    if (!report) {
      return NextResponse.json(
        {
          success: false,
          error: 'Finance report not found',
        },
        { status: 404 }
      );
    }

    // Archive the report
    const updatedReport = await prisma.financeReport.update({
      where: { id },
      data: {
        archived: true,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Finance report archived successfully',
      data: updatedReport,
    });
  } catch (error) {
    console.error('[ARCHIVE REPORT ERROR]', error);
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

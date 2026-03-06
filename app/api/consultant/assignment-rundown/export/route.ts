// app/api/consultant/assignment-rundown/export/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get('format') || 'csv';
    const status = searchParams.get('status') || 'all';
    const search = searchParams.get('search') || '';

    // Build where clause (same as main endpoint)
    const whereClause: any = {};

    if (status !== 'all') {
      if (status === 'locked') {
        whereClause.isLocked = true;
      } else if (status === 'draft') {
        whereClause.isLocked = false;
      }
    }

    if (search) {
      whereClause.OR = [
        {
          title: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          inquiry: {
            picName: {
              contains: search,
              mode: 'insensitive',
            },
          },
        },
      ];
    }

    const rundowns = await prisma.rundown.findMany({
      where: whereClause,
      include: {
        inquiry: {
          include: {
            sales: {
              select: {
                fullname: true,
              },
            },
            lead: {
              select: {
                companyName: true,
                picName: true,
              },
            },
          },
        },
        days: {
          include: {
            items: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (format === 'csv') {
      return generateCSVResponse(rundowns);
    }

    return NextResponse.json({
      success: true,
      data: rundowns,
      format,
    });
  } catch (error) {
    console.error('[EXPORT RUNDOWN ERROR]', error);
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

function generateCSVResponse(rundowns: any[]) {
  if (rundowns.length === 0) {
    return NextResponse.json(
      {
        success: false,
        error: 'No data to export',
      },
      { status: 404 }
    );
  }

  // Create CSV headers
  const headers = [
    'ID Rundown',
    'Judul',
    'Status',
    'Tanggal Dibuat',
    'Tanggal Update',
    'ID Inquiry',
    'Perusahaan',
    'PIC',
    'Kontak',
    'Sales',
    'Total Hari',
    'Total Aktivitas',
    'Catatan',
  ];

  // Create CSV rows
  const rows = rundowns.map((rundown) => {
    const totalDays = rundown.days.length;
    const totalActivities = rundown.days.reduce(
      (sum: number, day: any) => sum + (day.items?.length || 0),
      0
    );

    return [
      rundown.id,
      rundown.title,
      rundown.isLocked ? 'Terkunci' : 'Draft',
      new Date(rundown.createdAt).toLocaleDateString('id-ID'),
      new Date(rundown.updatedAt).toLocaleDateString('id-ID'),
      rundown.inquiryId,
      rundown.inquiry.lead?.companyName || rundown.inquiry.companyName || 'N/A',
      rundown.inquiry.lead?.picName || rundown.inquiry.picName,
      rundown.inquiry.contact,
      rundown.inquiry.sales?.fullname || 'N/A',
      totalDays,
      totalActivities,
      rundown.notes || '',
    ];
  });

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  // Create response
  const response = new NextResponse(csvContent);
  response.headers.set('Content-Type', 'text/csv');
  response.headers.set(
    'Content-Disposition',
    `attachment; filename="rundown_export_${new Date().toISOString().split('T')[0]}.csv"`
  );

  return response;
}

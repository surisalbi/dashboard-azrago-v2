// app/api/consultant/assignment-rundown/search/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!query.trim()) {
      return NextResponse.json({
        success: true,
        data: [],
      });
    }

    // Build search conditions
    const whereClause: Prisma.InquiryWhereInput = {
      OR: [
        {
          picName: {
            contains: query,
          },
        },
        {
          companyName: {
            contains: query,
          },
        },
        {
          contact: {
            contains: query,
          },
        },
        {
          destinations: {
            contains: query,
          },
        },
        {
          lead: {
            OR: [
              {
                companyName: {
                  contains: query,
                },
              },
              {
                picName: {
                  contains: query,
                },
              },
            ],
          },
        },
      ],
      // Only show inquiries that don't have rundown yet
      // OR show all if needed
    };

    const inquiries = await prisma.inquiry.findMany({
      where: whereClause,
      include: {
        lead: {
          select: {
            companyName: true,
            picName: true,
          },
        },
        consultantInquiries: {
          include: {
            consultant: {
              select: {
                id: true,
                fullname: true,
              },
            },
          },
        },
      },
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Filter inquiries that don't have rundown yet (optional)
    const inquiriesWithoutRundown = await Promise.all(
      inquiries.map(async (inquiry) => {
        const existingRundown = await prisma.rundown.findFirst({
          where: { inquiryId: inquiry.id },
        });

        // Return inquiry only if it doesn't have rundown yet
        // Remove this condition if you want to show all inquiries
        if (!existingRundown) {
          return inquiry;
        }
        return null;
      })
    );

    const filteredInquiries = inquiriesWithoutRundown.filter(Boolean);

    return NextResponse.json({
      success: true,
      data: filteredInquiries,
    });
  } catch (error) {
    console.error('[SEARCH INQUIRIES ERROR]', error);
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

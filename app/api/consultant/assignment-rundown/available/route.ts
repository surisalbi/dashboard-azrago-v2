// app/api/consultant/assignmentRundown/available/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get inquiries that have rundowns created but not yet assigned to owner
    const inquiriesWithRundowns = await prisma.rundown.findMany({
      where: {
        AND: [
          { assignmentStatus: null }, // Not yet assigned
          { isLocked: false }, // Not locked yet
        ],
      },
      include: {
        inquiry: {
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
              orderBy: {
                assignedAt: 'desc',
              },
              take: 1,
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Get all owners
    const owners = await prisma.user.findMany({
      where: {
        role: 'owner',
      },
      select: {
        id: true,
        fullname: true,
        username: true,
      },
      orderBy: {
        fullname: 'asc',
      },
    });

    // Format response
    const formattedData = inquiriesWithRundowns.map((rundown) => ({
      id: rundown.id,
      inquiryId: rundown.inquiryId,
      inquiry: {
        lead: rundown.inquiry.lead,
        visitType: rundown.inquiry.visitType,
        destinations: rundown.inquiry.destinations,
        pax: rundown.inquiry.pax,
        durationDays: rundown.inquiry.durationDays,
        durationNights: rundown.inquiry.durationNights,
      },
      consultant: rundown.inquiry.consultantInquiries?.[0]?.consultant,
      title: rundown.title,
    }));

    return NextResponse.json({
      success: true,
      data: formattedData,
      owners,
    });
  } catch (error) {
    console.error('[GET AVAILABLE RUNDOWNS ERROR]', error);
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

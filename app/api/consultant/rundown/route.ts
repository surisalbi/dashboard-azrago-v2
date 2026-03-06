// app/api/consultant/rundown/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const consultantId = session.user.id;

    // Cari semua inquiry yang di-assign ke consultant ini
    const consultantInquiries = await prisma.consultantInquiry.findMany({
      where: {
        consultantId: parseInt(consultantId),
      },
      select: {
        inquiryId: true,
      },
    });

    const inquiryIds = consultantInquiries.map((ci: any) => ci.inquiryId);

    // Ambil semua rundown dari inquiry-inquiry tersebut
    const rundowns = await prisma.rundown.findMany({
      where: {
        inquiryId: {
          in: inquiryIds,
        },
      },
      include: {
        inquiry: {
          select: {
            id: true,
            companyName: true,
            picName: true,
            statusInquiry: true, // Ini mapping ke finalStatus
            durationDays: true,
          },
        },
        days: {
          select: {
            id: true,
            dayNumber: true,
          },
          orderBy: {
            dayNumber: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const result = rundowns.map((r: any) => ({
      id: r.id,
      title: r.title,
      isLocked: r.isLocked,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      daysCount: r.days.length,
      inquiry: {
        id: r.inquiry.id,
        companyName: r.inquiry.companyName,
        picName: r.inquiry.picName,
        finalStatus: r.inquiry.statusInquiry, // DEAL | HOLD | LOSS | EXPIRED
        durationDays: r.inquiry.durationDays,
      },
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('[RUNDOWN_LIST]', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

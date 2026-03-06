// app/api/consultant/rundown/[id]/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// ==================== GET - Get rundown for specific inquiry ====================
export async function GET(req: Request, { params }: { params: Promise<{ inquiryId: string }> }) {
  try {
    const session = await getServerSession(authOptions);

    // 1. Authentication check
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      );
    }

    // 2. Authorization - Only consultants can access
    if (session.user.role !== 'consultant') {
      return NextResponse.json(
        {
          success: false,
          error: 'Forbidden',
          message: 'Hanya consultant yang dapat mengakses rundown',
        },
        { status: 403 }
      );
    }

    const consultantId = parseInt(session.user.id);
    const { inquiryId } = await params;

    // 3. Check if inquiry exists and belongs to this consultant
    const consultantInquiry = await prisma.consultantInquiry.findFirst({
      where: {
        inquiryId,
        consultantId,
      },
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
              },
            },
          },
        },
      },
    });

    if (!consultantInquiry) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not Found',
          message: 'Inquiry tidak ditemukan atau tidak diassign kepada Anda',
        },
        { status: 404 }
      );
    }

    // 4. Check if documents are complete
    if (!consultantInquiry.isComplete) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Dokumen inquiry belum lengkap. Silakan lengkapi terlebih dahulu di dashboard.',
        },
        { status: 400 }
      );
    }

    // 5. Check if inquiry status is DEAL
    if (consultantInquiry.inquiry.statusInquiry !== 'DEAL') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Rundown hanya dapat dibuat untuk inquiry dengan status DEAL',
        },
        { status: 400 }
      );
    }

    // 6. Find or create rundown
    let rundown = (await prisma.rundown.findFirst({
      where: { inquiryId },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            items: {
              orderBy: [{ order: 'asc' }, { time: 'asc' }],
            },
          },
        },
      },
    })) as any;

    // If no rundown exists, create one with default days
    if (!rundown) {
      const durationDays = consultantInquiry.inquiry.durationDays || 1;

      rundown = (await prisma.rundown.create({
        data: {
          inquiryId,
          title: `Rundown ${consultantInquiry.inquiry.lead?.companyName || consultantInquiry.inquiry.companyName || 'Perjalanan'}`,
          days: {
            create: Array.from({ length: durationDays }, (_, i) => ({
              dayNumber: i + 1,
              title: `Hari ${i + 1}`,
              date: i === 0 ? consultantInquiry.inquiry.departureEstimate : null,
            })),
          },
        },
        include: {
          days: {
            orderBy: { dayNumber: 'asc' },
            include: {
              items: {
                orderBy: [{ order: 'asc' }, { time: 'asc' }],
              },
            },
          },
        },
      })) as any;
    }

    // 7. Prepare response data
    const responseData = {
      inquiry: {
        id: consultantInquiry.inquiry.id,
        companyName: consultantInquiry.inquiry.companyName,
        picName: consultantInquiry.inquiry.picName,
        picPosition: consultantInquiry.inquiry.picPosition,
        contact: consultantInquiry.inquiry.contact,
        email: consultantInquiry.inquiry.email,
        location: consultantInquiry.inquiry.location,
        sourceProspect: consultantInquiry.inquiry.sourceProspect,
        inquiryDate: consultantInquiry.inquiry.inquiryDate.toISOString(),
        inquiryTime: consultantInquiry.inquiry.inquiryTime,
        visitType: consultantInquiry.inquiry.visitType,
        destinations: consultantInquiry.inquiry.destinations,
        pax: consultantInquiry.inquiry.pax,
        paxType: consultantInquiry.inquiry.paxType,
        durationDays: consultantInquiry.inquiry.durationDays,
        durationNights: consultantInquiry.inquiry.durationNights,
        departureEstimate: consultantInquiry.inquiry.departureEstimate?.toISOString() || null,
        budgetPerPerson: consultantInquiry.inquiry.budgetPerPerson,
        activities: consultantInquiry.inquiry.activities,
        additionalNeeds: consultantInquiry.inquiry.additionalNeeds,
        statusLeads: consultantInquiry.inquiry.statusLeads,
        statusInquiry: consultantInquiry.inquiry.statusInquiry,
        internalNotes: consultantInquiry.inquiry.internalNotes,
        lead: consultantInquiry.inquiry.lead,
        sales: consultantInquiry.inquiry.sales,
      },
      rundown: {
        id: rundown.id,
        inquiryId: rundown.inquiryId,
        title: rundown.title,
        notes: rundown.notes,
        isLocked: rundown.isLocked,
        createdAt: rundown.createdAt.toISOString(),
        updatedAt: rundown.updatedAt.toISOString(),
        days: rundown.days.map((day: any) => ({
          id: day.id,
          rundownId: day.rundownId,
          dayNumber: day.dayNumber,
          title: day.title,
          date: day.date?.toISOString() || null,
          createdAt: day.createdAt.toISOString(),
          updatedAt: day.updatedAt.toISOString(),
          items: day.items.map((item: any) => ({
            id: item.id,
            dayId: item.dayId,
            time: item.time,
            title: item.title,
            notes: item.notes,
            order: item.order,
            category: item.category,
            referenceId: item.referenceId,
            referenceType: item.referenceType,
            createdAt: item.createdAt.toISOString(),
            updatedAt: item.updatedAt.toISOString(),
          })),
        })),
      },
    };

    // 8. Return success response
    return NextResponse.json({
      success: true,
      message: 'Rundown berhasil dimuat',
      data: responseData,
    });
  } catch (error) {
    console.error('GET /api/consultant/inquiries/[inquiryId]/rundown error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
        message: 'Terjadi kesalahan saat memuat rundown',
      },
      { status: 500 }
    );
  }
}

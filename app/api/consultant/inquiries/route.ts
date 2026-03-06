// app/api/consultant/inquiries/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { pusherServer } from '@/utils/pusher';
import { z } from 'zod';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// ==================== VALIDATION ====================
const StatusSchema = z.object({
  id: z.string().min(1, 'ID diperlukan'),
  status: z.enum(['RECEIVED', 'REVIEWING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED']),
});

// ==================== GET - All inquiries for logged in consultant ====================
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    // 1. Authentication check
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      );
    }

    // 2. Authorization - Only consultants can access
    if (session.user.role !== 'consultant') {
      return NextResponse.json(
        { error: 'Forbidden', message: 'Hanya consultant yang dapat mengakses halaman ini' },
        { status: 403 }
      );
    }

    const consultantId = parseInt(session.user.id);

    // 3. Get inquiries for this consultant with all required relations
    const inquiries = await prisma.consultantInquiry.findMany({
      where: {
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
                username: true,
              },
            },
          },
        },
        consultant: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
      },
      orderBy: [{ updatedAt: 'desc' }, { assignedAt: 'desc' }],
    });

    // 4. Transform data for frontend consumption
    const transformedInquiries = inquiries.map((item: any) => ({
      id: item.id,
      inquiryId: item.inquiryId,
      consultantId: item.consultantId,
      status: item.status,
      notes: item.notes,
      assignedAt: item.assignedAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
      isComplete: item.isComplete,
      inquiry: {
        id: item.inquiry.id,
        companyName: item.inquiry.companyName,
        picName: item.inquiry.picName,
        picPosition: item.inquiry.picPosition,
        contact: item.inquiry.contact,
        email: item.inquiry.email,
        location: item.inquiry.location,
        inquiryDate: item.inquiry.inquiryDate.toISOString(),
        inquiryTime: item.inquiry.inquiryTime,
        visitType: item.inquiry.visitType,
        destinations: item.inquiry.destinations,
        pax: item.inquiry.pax,
        paxType: item.inquiry.paxType,
        durationDays: item.inquiry.durationDays,
        durationNights: item.inquiry.durationNights,
        departureEstimate: item.inquiry.departureEstimate?.toISOString() || null,
        budgetPerPerson: item.inquiry.budgetPerPerson,
        activities: item.inquiry.activities,
        additionalNeeds: item.inquiry.additionalNeeds,
        statusLeads: item.inquiry.statusLeads,
        statusInquiry: item.inquiry.statusInquiry,
        internalNotes: item.inquiry.internalNotes,
        createdAt: item.inquiry.createdAt.toISOString(),
        updatedAt: item.inquiry.updatedAt.toISOString(),
        lead: item.inquiry.lead,
        sales: item.inquiry.sales,
      },
      consultant: item.consultant,
    }));

    return NextResponse.json(transformedInquiries);
  } catch (error) {
    console.error('GET /api/consultant/inquiries error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Terjadi kesalahan saat mengambil data inquiry',
      },
      { status: 500 }
    );
  }
}

// ==================== PATCH - Update status ====================
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    // 1. Authentication check
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      );
    }

    // 2. Authorization - Only consultants can update status
    if (session.user.role !== 'consultant') {
      return NextResponse.json(
        { error: 'Forbidden', message: 'Hanya consultant yang dapat mengupdate status inquiry' },
        { status: 403 }
      );
    }

    const consultantId = parseInt(session.user.id);
    const body = await req.json();

    // 3. Validate request body
    const parsed = StatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation Error',
          message: 'Data tidak valid',
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { id, status } = parsed.data;

    // 4. Check if assignment exists and belongs to this consultant
    const assignment = await prisma.consultantInquiry.findFirst({
      where: {
        id,
        consultantId,
      },
      include: {
        inquiry: {
          include: {
            sales: true,
            lead: true,
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'Inquiry tidak ditemukan atau tidak diassign kepada Anda',
        },
        { status: 404 }
      );
    }

    // 5. Update the status
    const updatedInquiry = await prisma.consultantInquiry.update({
      where: { id },
      data: {
        status,
        updatedAt: new Date(),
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
        consultant: {
          select: {
            id: true,
            fullname: true,
          },
        },
      },
    });

    // 6. Transform data for response and Pusher
    const transformedData = {
      id: updatedInquiry.id,
      inquiryId: updatedInquiry.inquiryId,
      consultantId: updatedInquiry.consultantId,
      status: updatedInquiry.status,
      notes: updatedInquiry.notes,
      assignedAt: updatedInquiry.assignedAt.toISOString(),
      updatedAt: updatedInquiry.updatedAt.toISOString(),
      isComplete: updatedInquiry.isComplete,
      inquiry: {
        id: updatedInquiry.inquiry.id,
        companyName: updatedInquiry.inquiry.companyName,
        picName: updatedInquiry.inquiry.picName,
        contact: updatedInquiry.inquiry.contact,
        inquiryDate: updatedInquiry.inquiry.inquiryDate.toISOString(),
        visitType: updatedInquiry.inquiry.visitType,
        destinations: updatedInquiry.inquiry.destinations,
        pax: updatedInquiry.inquiry.pax,
        lead: updatedInquiry.inquiry.lead,
        sales: updatedInquiry.inquiry.sales,
      },
      consultant: updatedInquiry.consultant,
    };

    // 7. Send real-time update via Pusher
    try {
      await pusherServer.trigger(
        `consultant-inquiry-${consultantId}`,
        'status:update',
        transformedData
      );
    } catch (pusherError) {
      console.error('Pusher error:', pusherError);
      // Don't fail the request if Pusher fails
    }

    // 8. Return success response
    return NextResponse.json({
      success: true,
      message: 'Status berhasil diperbarui',
      data: transformedData,
    });
  } catch (error) {
    console.error('PATCH /api/consultant/inquiries error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Terjadi kesalahan saat mengupdate status',
      },
      { status: 500 }
    );
  }
}

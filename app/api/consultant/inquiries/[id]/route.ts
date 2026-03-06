// app/api/consultant/inquiries/[id]/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { pusherServer } from '@/utils/pusher';
import { z } from 'zod';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// ==================== VALIDATION ====================
const UpdateNotesSchema = z.object({
  notes: z.string().optional(),
  isComplete: z.boolean().optional(),
});

// ==================== PATCH - Update notes and completeness ====================
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);

    // 1. Authentication check
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      );
    }

    // 2. Authorization - Only consultants can update notes
    if (session.user.role !== 'consultant') {
      return NextResponse.json(
        { error: 'Forbidden', message: 'Hanya consultant yang dapat mengupdate catatan inquiry' },
        { status: 403 }
      );
    }

    const consultantId = parseInt(session.user.id);
    const { id: inquiryId } = await params;
    const body = await req.json();

    console.log('PATCH request:', {
      inquiryId,
      consultantId,
      body,
    });

    // 3. Validate request body
    const parsed = UpdateNotesSchema.safeParse(body);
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

    const { notes, isComplete } = parsed.data;

    // 4. Check if assignment exists and belongs to this consultant
    const assignment = await prisma.consultantInquiry.findFirst({
      where: {
        id: inquiryId,
        consultantId,
      },
      include: {
        inquiry: {
          include: {
            sales: true,
            lead: {
              select: {
                leadStatus: true,
                finalStatus: true,
              },
            },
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

    // 5. Prepare update data - HANYA update ConsultantInquiry, JANGAN sentuh Inquiry
    const updateData: any = { updatedAt: new Date() };

    if (notes !== undefined) {
      updateData.notes = notes || null;
    }

    if (isComplete !== undefined) {
      updateData.isComplete = isComplete;
    }

    // 6. Update ONLY the consultant inquiry - JANGAN update Inquiry model
    const updatedInquiry = await prisma.consultantInquiry.update({
      where: {
        id: inquiryId,
      },
      data: updateData,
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
            // Include status fields dan semua field yang diperlukan
            busTypes: {
              include: { bus: true },
            },
            carTypes: {
              include: { rentalCar: true },
            },
            hotelTypes: {
              include: { hotel: true },
            },
            restoTypes: {
              include: { resto: true },
            },
            touristSpotsTypes: {
              include: { touristSpot: true },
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

    // 7. Transform data for response and Pusher - INCLUDE SEMUA FIELD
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
        picPosition: updatedInquiry.inquiry.picPosition,
        contact: updatedInquiry.inquiry.contact,
        email: updatedInquiry.inquiry.email,
        location: updatedInquiry.inquiry.location,
        sourceProspect: updatedInquiry.inquiry.sourceProspect,
        inquiryDate: updatedInquiry.inquiry.inquiryDate.toISOString(),
        inquiryTime: updatedInquiry.inquiry.inquiryTime,
        visitType: updatedInquiry.inquiry.visitType,
        destinations: updatedInquiry.inquiry.destinations,
        pax: updatedInquiry.inquiry.pax,
        paxType: updatedInquiry.inquiry.paxType,
        durationDays: updatedInquiry.inquiry.durationDays,
        durationNights: updatedInquiry.inquiry.durationNights,
        departureEstimate: updatedInquiry.inquiry.departureEstimate?.toISOString() || null,
        budgetPerPerson: updatedInquiry.inquiry.budgetPerPerson,
        activities: updatedInquiry.inquiry.activities,
        additionalNeeds: updatedInquiry.inquiry.additionalNeeds,
        // INI YANG PENTING: Include status fields
        statusLeads: updatedInquiry.inquiry.statusLeads,
        statusInquiry: updatedInquiry.inquiry.statusInquiry,
        internalNotes: updatedInquiry.inquiry.internalNotes,
        lead: updatedInquiry.inquiry.lead,
        sales: updatedInquiry.inquiry.sales,
        // Include vendor selections jika ada
        busTypes: updatedInquiry.inquiry.busTypes || [],
        carTypes: updatedInquiry.inquiry.carTypes || [],
        hotelTypes: updatedInquiry.inquiry.hotelTypes || [],
        restoTypes: updatedInquiry.inquiry.restoTypes || [],
        touristSpotsTypes: updatedInquiry.inquiry.touristSpotsTypes || [],
      },
      consultant: updatedInquiry.consultant,
    };

    // 8. Send real-time update via Pusher
    try {
      await pusherServer.trigger(
        `consultant-inquiry-${consultantId}`,
        'inquiry:update',
        transformedData
      );
    } catch (pusherError) {
      console.error('Pusher error:', pusherError);
      // Don't fail the request if Pusher fails
    }

    // 9. Return success response
    return NextResponse.json({
      success: true,
      message:
        isComplete !== undefined
          ? isComplete
            ? 'Dokumen ditandai sebagai lengkap'
            : 'Dokumen ditandai sebagai belum lengkap'
          : 'Catatan berhasil diperbarui',
      data: transformedData,
    });
  } catch (error) {
    console.error('PATCH /api/consultant/inquiries/[id] error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Terjadi kesalahan saat mengupdate inquiry',
      },
      { status: 500 }
    );
  }
}

// ==================== GET - Single inquiry ====================
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);

    // 1. Authentication check
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      );
    }

    // 2. Authorization - Only consultants can view
    if (session.user.role !== 'consultant') {
      return NextResponse.json(
        { error: 'Forbidden', message: 'Hanya consultant yang dapat melihat detail inquiry' },
        { status: 403 }
      );
    }

    const consultantId = parseInt(session.user.id);
    const { id: inquiryId } = await params;

    // 3. Get single inquiry with all required relations
    const inquiry = (await prisma.consultantInquiry.findFirst({
      where: {
        id: inquiryId,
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
                picPosition: true,
                contact: true,
                email: true,
                location: true,
                clientType: true,
                leadSource: true,
                estimatedPax: true,
                estimatedDuration: true,
                estimatedDate: true,
                specialRequest: true,
                leadStatus: true,
                finalStatus: true,
              },
            },
            sales: {
              select: {
                id: true,
                fullname: true,
                username: true,
                role: true,
              },
            },
            busTypes: {
              include: {
                bus: true,
              },
            },
            carTypes: {
              include: {
                rentalCar: true,
              },
            },
            restoTypes: {
              include: {
                resto: true,
              },
            },
            hotelTypes: {
              include: {
                hotel: true,
              },
            },
            touristSpotsTypes: {
              include: {
                touristSpot: true,
              },
            },
            additionalCosts: {
              where: {
                isActive: true,
              },
            },
            costing: {
              include: {
                items: {
                  orderBy: {
                    createdAt: 'asc',
                  },
                },
              },
            },
            paymentStatus: true,
            financeReport: true,
            rundown: {
              include: {
                days: {
                  include: {
                    items: {
                      orderBy: {
                        order: 'asc',
                      },
                    },
                  },
                  orderBy: {
                    dayNumber: 'asc',
                  },
                },
              },
            },
            invoiceAssignment: {
              include: {
                consultant: true,
                sales: true,
                admin: true,
              },
            },
            payments: {
              orderBy: {
                paymentDate: 'desc',
              },
            },
          },
        },
        consultant: {
          select: {
            id: true,
            fullname: true,
            username: true,
            role: true,
          },
        },
      },
    })) as any;

    if (!inquiry) {
      return NextResponse.json(
        {
          error: 'Not Found',
          message: 'Inquiry tidak ditemukan atau tidak diassign kepada Anda',
        },
        { status: 404 }
      );
    }

    // 4. Transform data for frontend
    const transformedInquiry = {
      id: inquiry.id,
      inquiryId: inquiry.inquiryId,
      consultantId: inquiry.consultantId,
      status: inquiry.status,
      notes: inquiry.notes,
      assignedAt: inquiry.assignedAt.toISOString(),
      updatedAt: inquiry.updatedAt.toISOString(),
      isComplete: inquiry.isComplete,
      inquiry: {
        ...inquiry.inquiry,
        inquiryDate: inquiry.inquiry.inquiryDate.toISOString(),
        departureEstimate: inquiry.inquiry.departureEstimate?.toISOString() || null,
        createdAt: inquiry.inquiry.createdAt.toISOString(),
        updatedAt: inquiry.inquiry.updatedAt.toISOString(),
        lead: inquiry.inquiry.lead,
        sales: inquiry.inquiry.sales,
        busTypes: inquiry.inquiry.busTypes,
        carTypes: inquiry.inquiry.carTypes,
        restoTypes: inquiry.inquiry.restoTypes,
        hotelTypes: inquiry.inquiry.hotelTypes,
        touristSpotsTypes: inquiry.inquiry.touristSpotsTypes,
        additionalCosts: inquiry.inquiry.additionalCosts,
        costing: inquiry.inquiry.costing,
        paymentStatus: inquiry.inquiry.paymentStatus,
        financeReport: inquiry.inquiry.financeReport,
        rundown: inquiry.inquiry.rundown,
        invoiceAssignment: inquiry.inquiry.invoiceAssignment,
        payments: inquiry.inquiry.payments,
      },
      consultant: inquiry.consultant,
    };

    return NextResponse.json(transformedInquiry);
  } catch (error) {
    console.error('GET /api/consultant/inquiries/[id] error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Terjadi kesalahan saat mengambil detail inquiry',
      },
      { status: 500 }
    );
  }
}

// app/api/sales/inquiry/[id]/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// =========================================
// ZOD VALIDATION for UPDATE
// =========================================
const UpdateInquirySchema = z.object({
  inquiryDate: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),

  inquiryTime: z.string().nullable().optional(),
  visitType: z.string().nullable().optional(),
  destinations: z.string().nullable().optional(),

  pax: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v === null || v === '' ? null : Number(v))),

  paxType: z.string().nullable().optional(),

  durationDays: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v === null || v === '' ? null : Number(v))),

  durationNights: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v === null || v === '' ? null : Number(v))),

  departureEstimate: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),

  budgetPerPerson: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v === null || v === '' ? null : Number(v))),

  // Many-to-many relations - arrays of IDs
  hotelIds: z.array(z.number()).optional().default([]),
  busIds: z.array(z.number()).optional().default([]),
  carIds: z.array(z.number()).optional().default([]),
  restoIds: z.array(z.number()).optional().default([]),
  touristSpotIds: z.array(z.number()).optional().default([]),

  activities: z.string().nullable().optional(),
  additionalNeeds: z.string().nullable().optional(),
  internalNotes: z.string().nullable().optional(),
});

// PUT - UPDATE INQUIRY
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);
    const inquiryId = (await params).id;

    // Validate inquiry exists and belongs to user
    const existingInquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
    });

    if (!existingInquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    if (existingInquiry.salesId !== salesId) {
      return NextResponse.json(
        { error: 'Unauthorized: Inquiry tidak milik Anda' },
        { status: 403 }
      );
    }

    const raw = await req.json();
    const body = UpdateInquirySchema.parse(raw);

    // =========================================
    // UPDATE INQUIRY WITH RELATIONS
    // =========================================

    // 1. Delete existing relations
    await Promise.all([
      prisma.inquiryHotel.deleteMany({ where: { inquiryId } }),
      prisma.inquiryBus.deleteMany({ where: { inquiryId } }),
      prisma.inquiryRentalCar.deleteMany({ where: { inquiryId } }),
      prisma.inquiryResto.deleteMany({ where: { inquiryId } }),
      prisma.inquiryTouristSpot.deleteMany({ where: { inquiryId } }),
    ]);

    // 2. Update inquiry with new data and create new relations
    const updatedInquiry = await prisma.inquiry.update({
      where: { id: inquiryId },
      data: {
        inquiryDate: body.inquiryDate || existingInquiry.inquiryDate,
        inquiryTime: body.inquiryTime,
        visitType: body.visitType,
        destinations: body.destinations,
        pax: body.pax,
        paxType: body.paxType,
        durationDays: body.durationDays,
        durationNights: body.durationNights,
        departureEstimate: body.departureEstimate,
        budgetPerPerson: body.budgetPerPerson,
        activities: body.activities,
        additionalNeeds: body.additionalNeeds,
        internalNotes: body.internalNotes,

        // Create new relations
        hotelTypes: {
          create: body.hotelIds.map((hotelId) => ({
            hotel: { connect: { id: hotelId } },
          })),
        },
        busTypes: {
          create: body.busIds.map((busId) => ({
            bus: { connect: { id: busId } },
          })),
        },
        carTypes: {
          create: body.carIds.map((carId) => ({
            rentalCar: { connect: { id: carId } },
          })),
        },
        restoTypes: {
          create: body.restoIds.map((restoId) => ({
            resto: { connect: { id: restoId } },
          })),
        },
        touristSpotsTypes: {
          create: body.touristSpotIds.map((spotId) => ({
            touristSpot: { connect: { id: spotId } },
          })),
        },
      },
      include: {
        lead: {
          select: {
            id: true,
            companyName: true,
            picName: true,
            leadStatus: true,
            finalStatus: true,
          },
        },
        sales: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
        hotelTypes: {
          include: {
            hotel: true,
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
        touristSpotsTypes: {
          include: {
            touristSpot: true,
          },
        },
      },
    });

    // Transform response
    const response = {
      ...updatedInquiry,
      inquiryDate: updatedInquiry.inquiryDate.toISOString(),
      departureEstimate: updatedInquiry.departureEstimate?.toISOString() || null,
      createdAt: updatedInquiry.createdAt.toISOString(),
      updatedAt: updatedInquiry.updatedAt.toISOString(),
    };

    return NextResponse.json(response);
  } catch (err: any) {
    console.error('PUT inquiry error:', err);

    if (err.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: err.errors },
        { status: 422 }
      );
    }

    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }
}

// DELETE - DELETE INQUIRY
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);
    const inquiryId = (await params).id;

    // Validate inquiry exists and belongs to user
    const existingInquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
    });

    if (!existingInquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    if (existingInquiry.salesId !== salesId) {
      return NextResponse.json(
        { error: 'Unauthorized: Inquiry tidak milik Anda' },
        { status: 403 }
      );
    }

    // Delete inquiry (cascade will handle relations due to onDelete: Cascade in schema)
    await prisma.inquiry.delete({
      where: { id: inquiryId },
    });

    return NextResponse.json({ message: 'Inquiry deleted successfully' });
  } catch (err) {
    console.error('DELETE inquiry error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// GET - GET SINGLE INQUIRY BY ID
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);
    const inquiryId = (await params).id;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: {
        lead: {
          select: {
            id: true,
            companyName: true,
            picName: true,
            leadStatus: true,
            finalStatus: true,
          },
        },
        sales: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
        hotelTypes: {
          include: {
            hotel: true,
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
        touristSpotsTypes: {
          include: {
            touristSpot: true,
          },
        },
      },
    });

    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    if (inquiry.salesId !== salesId) {
      return NextResponse.json(
        { error: 'Unauthorized: Inquiry tidak milik Anda' },
        { status: 403 }
      );
    }

    // Transform response
    const response = {
      ...inquiry,
      inquiryDate: inquiry.inquiryDate.toISOString(),
      departureEstimate: inquiry.departureEstimate?.toISOString() || null,
      createdAt: inquiry.createdAt.toISOString(),
      updatedAt: inquiry.updatedAt.toISOString(),
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error('GET inquiry error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

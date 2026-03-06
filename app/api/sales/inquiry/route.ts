// app/api/sales/inquiry/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { generateInquiryId } from '@/utils/generateInquiryId';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// =========================================
// ZOD VALIDATION - IMPROVED
// =========================================
const InquirySchema = z.object({
  leadId: z.string().min(1),

  companyName: z.string().nullable().optional(),
  picName: z.string().min(1, 'Nama PIC wajib diisi'),
  picPosition: z.string().nullable().optional(),
  contact: z.string().min(1, 'Kontak wajib diisi'),
  email: z.string().email('Email tidak valid').nullable().optional(),
  location: z.string().nullable().optional(),
  sourceProspect: z.string().nullable().optional(),

  inquiryDate: z
    .string()
    .min(1, 'Tanggal inquiry wajib diisi')
    .transform((v) => new Date(v)),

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

  // FIXED: Many-to-many relations - accept arrays of IDs
  hotelIds: z.array(z.number()).optional().default([]),
  busIds: z.array(z.number()).optional().default([]),
  carIds: z.array(z.number()).optional().default([]),
  restoIds: z.array(z.number()).optional().default([]),
  touristSpotIds: z.array(z.number()).optional().default([]),

  activities: z.string().nullable().optional(),
  additionalNeeds: z.string().nullable().optional(),
  internalNotes: z.string().nullable().optional(),
});

// GET - LIST ALL INQUIRIES for Logged-in Sales
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);

    const inquiries = await prisma.inquiry.findMany({
      where: { salesId },
      orderBy: { createdAt: 'desc' },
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
        // Include many-to-many relations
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

    const transformedInquiries = inquiries.map((inq: any) => ({
      ...inq,
      inquiryDate: inq.inquiryDate.toISOString(),
      departureEstimate: inq.departureEstimate?.toISOString() || null,
      createdAt: inq.createdAt.toISOString(),
      updatedAt: inq.updatedAt.toISOString(),
    }));

    return NextResponse.json(transformedInquiries);
  } catch (err) {
    console.error('GET inquiry error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// POST - CREATE NEW INQUIRY WITH MANY-TO-MANY RELATIONS
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);

    const raw = await req.json();
    const body = InquirySchema.parse(raw);

    // Generate ID
    const inquiryId = await generateInquiryId();

    // Validasi leadId harus exist
    const lead = await prisma.lead.findUnique({
      where: { id: body.leadId },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Validasi: Lead harus milik sales yang login
    if (lead.userId !== salesId) {
      return NextResponse.json({ error: 'Unauthorized: Lead tidak milik Anda' }, { status: 403 });
    }

    // =========================================
    // INSERT INQUIRY WITH RELATIONS
    // =========================================
    const inquiry = await prisma.inquiry.create({
      data: {
        id: inquiryId,
        leadId: body.leadId,
        salesId,

        companyName: body.companyName,
        picName: body.picName,
        picPosition: body.picPosition,
        contact: body.contact,
        email: body.email,
        location: body.location,
        sourceProspect: body.sourceProspect,

        inquiryDate: body.inquiryDate,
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

        // Status
        statusLeads: lead.leadStatus || 'COLD',
        statusInquiry: lead.finalStatus || 'HOLD',

        internalNotes: body.internalNotes,

        // FIXED: Create many-to-many relations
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
      ...inquiry,
      inquiryDate: inquiry.inquiryDate.toISOString(),
      departureEstimate: inquiry.departureEstimate?.toISOString() || null,
      createdAt: inquiry.createdAt.toISOString(),
      updatedAt: inquiry.updatedAt.toISOString(),
    };

    return NextResponse.json(response, { status: 201 });
  } catch (err: any) {
    console.error('POST inquiry error:', err);

    if (err.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: err.errors },
        { status: 422 }
      );
    }

    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }
}

// PATCH - UPDATE INQUIRY STATUS
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);
    const { inquiryId, statusLeads, statusInquiry } = await req.json();

    if (!inquiryId) {
      return NextResponse.json({ error: 'Inquiry ID required' }, { status: 400 });
    }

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

    const updateData: any = {};

    if (statusLeads) {
      if (!['HOT', 'WARM', 'COLD'].includes(statusLeads)) {
        return NextResponse.json({ error: 'Invalid Lead Status' }, { status: 400 });
      }
      updateData.statusLeads = statusLeads;

      await prisma.lead.update({
        where: { id: existingInquiry.leadId },
        data: {
          leadStatus: statusLeads,
          lastStatusUpdate: new Date(),
        },
      });
    }

    if (statusInquiry) {
      if (!['DEAL', 'LOSS', 'HOLD', 'EXPIRED'].includes(statusInquiry)) {
        return NextResponse.json({ error: 'Invalid Inquiry Status' }, { status: 400 });
      }
      updateData.statusInquiry = statusInquiry;

      if (statusInquiry === 'DEAL' || statusInquiry === 'LOSS') {
        await prisma.lead.update({
          where: { id: existingInquiry.leadId },
          data: {
            finalStatus: statusInquiry,
            finalDate: new Date(),
          },
        });
      }
    }

    const updatedInquiry = await prisma.inquiry.update({
      where: { id: inquiryId },
      data: updateData,
      include: {
        lead: true,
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

    return NextResponse.json({
      ...updatedInquiry,
      inquiryDate: updatedInquiry.inquiryDate.toISOString(),
      departureEstimate: updatedInquiry.departureEstimate?.toISOString() || null,
      createdAt: updatedInquiry.createdAt.toISOString(),
      updatedAt: updatedInquiry.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error('PATCH inquiry error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

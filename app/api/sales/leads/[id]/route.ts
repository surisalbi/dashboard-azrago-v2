// app/api/leads/[id]/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// ==================== VALIDATION ====================
const LeadSchema = z.object({
  // I. Informasi Klien
  companyName: z.string().nullable().optional(),
  picName: z.string().min(1).nullable().optional(),
  picPosition: z.string().nullable().optional(),
  contact: z.string().min(1).nullable().optional(),
  email: z.string().email().nullable().optional(),
  location: z.string().nullable().optional(),
  clientType: z.string().nullable().optional(),
  leadSource: z.string().nullable().optional(),

  // II. Informasi Prospek
  visitType: z.string().nullable().optional(),
  destination: z.string().nullable().optional(),

  estimatedPax: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v === null || v === '' ? null : Number(v))),

  estimatedDuration: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v === null || v === '' ? null : Number(v))),

  estimatedDate: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((v) => {
      if (!v) return null;
      if (v instanceof Date) return v;
      if (typeof v === 'string' && v.trim() === '') return null;
      const date = new Date(v);
      return isNaN(date.getTime()) ? null : date;
    }),

  specialRequest: z.string().nullable().optional(),

  // III. Informasi Penawaran
  inquiryDate: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((v) => {
      if (!v) return null;
      if (v instanceof Date) return v;
      if (typeof v === 'string' && v.trim() === '') return null;
      const date = new Date(v);
      return isNaN(date.getTime()) ? null : date;
    }),

  proposalDate: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((v) => {
      if (!v) return null;
      if (v instanceof Date) return v;
      if (typeof v === 'string' && v.trim() === '') return null;
      const date = new Date(v);
      return isNaN(date.getTime()) ? null : date;
    }),

  packageName: z.string().nullable().optional(),

  estimatedPrice: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v === null || v === '' ? null : Number(v))),

  proposalLink: z.string().nullable().optional(),

  // IV. Status Prospek
  leadStatus: z.string().nullable().optional(),
  statusReason: z.string().nullable().optional(),

  lastStatusUpdate: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((v) => {
      if (!v) return null;
      if (v instanceof Date) return v;
      if (typeof v === 'string' && v.trim() === '') return null;
      const date = new Date(v);
      return isNaN(date.getTime()) ? null : date;
    }),

  // V. Administrasi Internal
  internalNotes: z.string().nullable().optional(),

  nextActionDeadline: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((v) => {
      if (!v) return null;
      if (v instanceof Date) return v;
      if (typeof v === 'string' && v.trim() === '') return null;
      const date = new Date(v);
      return isNaN(date.getTime()) ? null : date;
    }),

  finalStatus: z.string().nullable().optional(),
  finalReason: z.string().nullable().optional(),

  finalDate: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((v) => {
      if (!v) return null;
      if (v instanceof Date) return v;
      if (typeof v === 'string' && v.trim() === '') return null;
      const date = new Date(v);
      return isNaN(date.getTime()) ? null : date;
    }),
});

// ==================== PUT ====================
export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authOptions);

    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = Number(session.user.id);
    const leadId = id;

    const raw = await req.json();
    console.log('📝 PUT /api/sales/leads called with data:', raw);

    // Parse dengan Zod
    const body = LeadSchema.parse(raw);

    // Check existing
    const existing = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!existing) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });

    if (existing.userId !== userId)
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    // Update
    const updatedLead = await prisma.lead.update({
      where: { id: leadId },
      data: {
        // I. Klien
        companyName: body.companyName,
        picName: body.picName ?? existing.picName,
        picPosition: body.picPosition,
        contact: body.contact ?? existing.contact,
        email: body.email,
        location: body.location,
        clientType: body.clientType,
        leadSource: body.leadSource,

        // II. Prospek
        visitType: body.visitType,
        destination: body.destination,
        estimatedPax: body.estimatedPax,
        estimatedDuration: body.estimatedDuration,
        estimatedDate: body.estimatedDate,
        specialRequest: body.specialRequest,

        // III. Penawaran
        inquiryDate: body.inquiryDate,
        proposalDate: body.proposalDate,
        packageName: body.packageName,
        estimatedPrice: body.estimatedPrice,
        proposalLink: body.proposalLink,

        // IV. Status
        leadStatus: body.leadStatus as any,
        statusReason: body.statusReason,
        lastStatusUpdate: body.lastStatusUpdate,

        // V. Administrasi
        internalNotes: body.internalNotes,
        nextActionDeadline: body.nextActionDeadline,
        finalStatus: body.finalStatus as any,
        finalReason: body.finalReason,
        finalDate: body.finalDate,
      },
    });

    console.log('✅ Lead updated:', updatedLead.id);

    // Update related inquiry if exists
    const inquiry = await prisma.inquiry.findFirst({
      where: { leadId: leadId },
    });

    if (inquiry) {
      const updatedInquiry = await prisma.inquiry.update({
        where: { id: inquiry.id },
        data: {
          statusLeads: body.leadStatus as any,
          statusInquiry: body.finalStatus as any,
        },
      });

      console.log('✅ Related inquiry updated:', updatedInquiry.id);

      return NextResponse.json({
        success: true,
        data: {
          lead: updatedLead,
          inquiry: updatedInquiry,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        lead: updatedLead,
        inquiry: null,
      },
    });
  } catch (err: any) {
    console.error('❌ PUT lead error:', err);

    if (err.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: err.errors,
        },
        { status: 422 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: err.message,
      },
      { status: 500 }
    );
  }
}

// ==================== DELETE ====================
export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authOptions);

    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = Number(session.user.id);
    const leadId = id;

    const existing = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!existing) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });

    if (existing.userId !== userId)
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    await prisma.lead.delete({
      where: { id: leadId },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error('DELETE lead error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

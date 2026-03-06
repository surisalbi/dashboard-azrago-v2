// app/api/assignment-inquiry/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { pusherServer } from '@/utils/pusher';

// ==================== VALIDATION ====================
const StatusSchema = z.object({
  id: z.string().min(1), // ID consultantInquiry
  status: z.enum(['RECEIVED', 'REVIEWING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED']),
  notes: z.string().nullable().optional(),
});

// ==================== GET ====================
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const consultantsMode = searchParams.get('consultants');
    const inquiriesMode = searchParams.get('inquiries');

    // ================================================
    // === MODE 1: GET CONSULTANT LIST (dropdown) ===
    // ================================================
    if (consultantsMode === '1') {
      const consultant = await prisma.user.findMany({
        where: { role: 'consultant' },
        select: {
          id: true,
          fullname: true,
          username: true,
        },
        orderBy: { fullname: 'asc' },
      });

      return NextResponse.json(consultant);
    }

    // ==========================================================
    // === MODE 2: GET INQUIRY MILIK SALES (dropdown inquiry) ===
    // ==========================================================
    if (inquiriesMode === '1') {
      const userId = Number(session.user.id);
      const role = session.user.role;

      if (role !== 'sales' && role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden: sales/admin only' }, { status: 403 });
      }

      const inquiry = await prisma.inquiry.findMany({
        where: role === 'sales' ? { salesId: userId } : {}, // admin lihat semua
        orderBy: { createdAt: 'desc' },
        include: {
          lead: {
            select: {
              id: true,
              companyName: true,
              picName: true,
              contact: true,
            },
          },
        },
      });

      return NextResponse.json(inquiry);
    }

    // ====================================================
    // === MODE 3: DEFAULT — GET ASSIGNMENT-INQUIRY ===
    // ====================================================
    const userId = Number(session.user.id);
    const role = session.user.role;

    const whereCondition =
      role === 'consultant'
        ? { consultantId: userId }
        : role === 'sales'
          ? { inquiry: { salesId: userId } }
          : {}; // admin lihat semua

    const data = await prisma.consultantInquiry.findMany({
      where: whereCondition,
      orderBy: { assignedAt: 'desc' },
      include: {
        inquiry: {
          include: {
            sales: {
              select: { id: true, fullname: true, username: true },
            },
            lead: {
              select: {
                id: true,
                companyName: true,
                picName: true,
                contact: true,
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
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error loading assignment inquiry:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ==================== POST ====================
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = Number(session.user.id);
    const role = session.user.role;

    if (role !== 'sales' && role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Ambil body request + validasi
    const { inquiryId, consultantId, notes } = await req.json();

    if (!inquiryId || !consultantId) {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    }

    const consultantIdNum = Number(consultantId);

    if (Number.isNaN(consultantIdNum)) {
      return NextResponse.json({ error: 'consultantId must be a number' }, { status: 400 });
    }

    // Cek inquiry milik sales
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
    });

    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    if (role === 'sales' && inquiry.salesId !== userId) {
      return NextResponse.json({ error: 'Forbidden - Not your inquiry' }, { status: 403 });
    }

    // ======================
    // CREATE ASSIGNMENT
    // ======================
    const assignment = await prisma.consultantInquiry.create({
      data: {
        inquiryId,
        consultantId: consultantIdNum,
        status: 'RECEIVED',
        notes: notes || null,
      },
      include: {
        consultant: true,
        inquiry: true,
      },
    });

    // ======================
    // PUSHER EVENT
    // ======================
    await pusherServer.trigger(`consultant-${consultantIdNum}`, 'assignment:new', {
      id: assignment.id,
      inquiryId: assignment.inquiryId,
      consultantId: assignment.consultantId,
      status: assignment.status,
      notes: assignment.notes,
      inquiry: assignment.inquiry,
      consultant: assignment.consultant,
    });

    return NextResponse.json(assignment);
  } catch (error) {
    console.error('POST assignment-inquiry error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

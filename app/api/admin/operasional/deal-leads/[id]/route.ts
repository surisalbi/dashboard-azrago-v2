// app/api/admin/operasional/deal-leads/[id]/route.ts
import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // PENTING: params adalah Promise di Next.js 15+
) {
  try {
    // AWAIT params untuk mendapatkan nilai id
    const { id } = await context.params;

    console.log('Fetching lead with ID:', id);

    if (!id) {
      return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });
    }

    const lead = await prisma.lead.findUnique({
      where: {
        id: id,
      },
      include: {
        user: {
          select: {
            fullname: true,
            username: true,
            role: true,
          },
        },
        inquiries: {
          include: {
            consultantInquiries: {
              include: {
                consultant: {
                  select: {
                    fullname: true,
                  },
                },
              },
            },
            costing: {
              include: {
                items: true,
              },
            },
            paymentStatus: true,
            financeReport: true,
          },
        },
      },
    });

    console.log('Lead found:', lead);

    if (!lead) {
      return NextResponse.json({ error: 'Lead tidak ditemukan', id: id }, { status: 404 });
    }

    return NextResponse.json(lead);
  } catch (error) {
    console.error('Detailed error fetching lead:', error);

    return NextResponse.json(
      {
        error: 'Gagal mengambil data lead',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

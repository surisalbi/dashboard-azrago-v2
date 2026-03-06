// app/api/consultant/assignmentInvoice/assign/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { inquiryId, adminId, notes } = body;

    // ======================
    // Validasi input
    // ======================
    if (!inquiryId || !adminId) {
      return NextResponse.json(
        { success: false, message: 'Inquiry dan Admin wajib diisi' },
        { status: 400 }
      );
    }

    // ======================
    // Cek inquiry valid, costing, dan assignment
    // ======================
    const inquiry = (await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: {
        invoiceAssignment: true,
        costing: true,
        consultantInquiries: {
          where: { status: 'PROPOSAL' },
          orderBy: { updatedAt: 'desc' },
          take: 1,
          select: {
            consultantId: true,
          },
        },
      },
    })) as any;

    if (!inquiry) {
      return NextResponse.json(
        { success: false, message: 'Inquiry tidak ditemukan' },
        { status: 404 }
      );
    }

    // ======================
    // Validasi consultant inquiry ada
    // ======================
    if (!inquiry.consultantInquiries || inquiry.consultantInquiries.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Tidak ada consultant yang menangani inquiry ini dengan status PROPOSAL',
        },
        { status: 400 }
      );
    }

    // ======================
    // Cegah double assign
    // ======================
    if (inquiry.invoiceAssignment) {
      return NextResponse.json(
        {
          success: false,
          message: 'Inquiry ini sudah dikirim ke admin sebelumnya',
        },
        { status: 409 }
      );
    }

    // ======================
    // Validasi admin exists
    // ======================
    const adminExists = await prisma.user.findUnique({
      where: { id: adminId },
      select: { id: true },
    });

    if (!adminExists) {
      return NextResponse.json(
        { success: false, message: 'Admin tidak ditemukan' },
        { status: 404 }
      );
    }

    // ======================
    // Tentukan consultantId
    // ======================
    // Prioritas: dari costing (jika ada), jika tidak dari consultantInquiry
    const consultantId =
      inquiry.costing?.consultantId || inquiry.consultantInquiries[0].consultantId;

    // ======================
    // Buat assignment dalam transaction
    // ======================
    const result = await prisma.$transaction(async (tx: any) => {
      // Buat assignment invoice
      const assignment = await tx.invoiceAssignment.create({
        data: {
          inquiryId,
          consultantId,
          salesId: inquiry.salesId,
          adminId,
          notes: notes || null,
          status: 'SENT',
        },
        include: {
          inquiry: {
            include: {
              lead: true,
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
          admin: {
            select: {
              id: true,
              fullname: true,
            },
          },
        },
      });

      return assignment;
    });

    // ======================
    // Response sukses
    // ======================
    return NextResponse.json(
      {
        success: true,
        message: 'Invoice berhasil dikirim ke admin',
        data: result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST assignmentInvoice error:', error);

    // Handle Prisma specific errors
    if (error instanceof Error) {
      if (error.message.includes('Foreign key constraint')) {
        return NextResponse.json(
          { success: false, message: 'Data relasi tidak valid' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}

// app/api/consultant/assignmentInvoice/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // ======================
    // Ambil semua InvoiceAssignment
    // ======================
    const invoiceAssignments = (await prisma.invoiceAssignment.findMany({
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                companyName: true,
                picName: true,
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
        sales: {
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
      orderBy: {
        assignedAt: 'desc', // Terbaru di atas
      },
    })) as any;

    // ======================
    // Format data untuk frontend
    // ======================
    const formattedData = invoiceAssignments.map((assignment) => ({
      id: assignment.id,
      inquiryId: assignment.inquiryId,

      // Customer info
      customer: assignment.inquiry.lead?.picName || assignment.inquiry.picName || 'N/A',
      companyName: assignment.inquiry.lead?.companyName || assignment.inquiry.companyName || 'N/A',
      contact: assignment.inquiry.contact || 'N/A',

      // Inquiry info
      inquiry: assignment.inquiry.visitType || assignment.inquiry.destinations || 'N/A',
      visitType: assignment.inquiry.visitType,
      destinations: assignment.inquiry.destinations,
      pax: assignment.inquiry.pax || 0,

      // Assignment info
      dealDate: assignment.assignedAt, // Tanggal assignment dibuat
      status: assignment.status, // SENT, UNSENT, CANCELLED
      kirim: assignment.status === 'SENT', // Boolean untuk cek sudah dikirim atau belum

      // People involved
      consultant: {
        id: assignment.consultant.id,
        fullname: assignment.consultant.fullname,
      },
      sales: {
        id: assignment.sales.id,
        fullname: assignment.sales.fullname,
      },
      admin: {
        id: assignment.admin.id,
        fullname: assignment.admin.fullname,
      },

      // Additional info
      notes: assignment.notes,
      isComplete: assignment.isComplete,
      assignedAt: assignment.assignedAt,
      updatedAt: assignment.updatedAt,
    }));

    // ======================
    // Ambil semua admin untuk dropdown
    // ======================
    const admins = await prisma.user.findMany({
      where: {
        role: 'ADMIN',
      },
      select: {
        id: true,
        fullname: true,
        username: true,
      },
      orderBy: {
        fullname: 'asc',
      },
    });

    console.log('Total Invoice Assignments:', formattedData.length);

    // ======================
    // Response
    // ======================
    return NextResponse.json({
      success: true,
      data: formattedData,
      admins: admins,
      message: `${formattedData.length} invoice assignment(s) found`,
    });
  } catch (error) {
    console.error('GET invoice assignments error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan saat mengambil data',
        error: error instanceof Error ? error.message : 'Unknown error',
        data: [],
        admins: [],
      },
      { status: 500 }
    );
  }
}

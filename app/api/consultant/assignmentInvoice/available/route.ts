// app/api/consultant/assignmentInvoice/available/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // ======================
    // Query TANPA validasi costing (sementara untuk testing)
    // ======================
    const consultantInquiries = await prisma.consultantInquiry.findMany({
      where: {
        status: 'PROPOSAL',
        inquiry: {
          invoiceAssignment: null,
          // HAPUS validasi costing untuk sementara
          // costing: {
          //   isNot: null,
          // },
        },
      },
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                companyName: true,
                picName: true,
              },
            },
            costing: {
              select: {
                id: true,
                total: true,
                consultantId: true,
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
      orderBy: {
        updatedAt: 'desc',
      },
    });

    console.log('Available inquiries:', consultantInquiries.length);

    // ======================
    // Ambil admins
    // ======================
    const admins = await prisma.user.findMany({
      where: {
        role: 'admin',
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

    // ======================
    // Response
    // ======================
    return NextResponse.json({
      success: true,
      data: consultantInquiries,
      admins: admins,
      message: `${consultantInquiries.length} inquiry tersedia untuk dikirim ke admin`,
    });
  } catch (error) {
    console.error('GET available inquiries error:', error);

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

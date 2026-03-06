// app/api/admin/keuangan/pending-approvals/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userRole = session?.user?.role?.toUpperCase();

    if (!session?.user?.id || userRole !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Fetch pending payments (UPLOADED)
    const pendingPayments = await prisma.payment.findMany({
      where: {
        status: 'UPLOADED',
      },
      include: {
        inquiry: {
          select: {
            companyName: true,
            picName: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    // 2. Fetch invoices awaiting owner approval (WAITING_OWNER_APPROVAL)
    const pendingInvoices = await prisma.invoiceAssignment.findMany({
      where: {
        status: 'WAITING_OWNER_APPROVAL',
      },
      include: {
        inquiry: {
          select: {
            companyName: true,
            picName: true,
            lead: {
              select: {
                companyName: true,
              },
            },
          },
        },
        admin: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        payments: pendingPayments,
        invoices: pendingInvoices,
        stats: {
          totalPayments: pendingPayments.length,
          totalInvoices: pendingInvoices.length,
          totalPending: pendingPayments.length + pendingInvoices.length,
        }
      },
    });
  } catch (error) {
    console.error('GET /api/admin/keuangan/pending-approvals error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
      },
      { status: 500 }
    );
  }
}

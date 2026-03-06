// app/api/sales/commission/[inquiryId]/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

// GET - Get commission detail for specific inquiry
export async function GET(req: Request, { params }: { params: Promise<{ inquiryId: string }> }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const salesId = Number(session.user.id);
    const inquiryId = (await params).inquiryId;
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: {
        costing: {
          include: {
            items: true,
          },
        },
        financeReport: true,
        paymentStatus: true,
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

    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    // Check authorization (sales can only see their own inquiries)
    if (inquiry.salesId !== salesId && session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized: Inquiry tidak milik Anda' },
        { status: 403 }
      );
    }

    // Calculate commission
    const commissionRate = 5;
    const profit = inquiry.financeReport?.profit || 0;
    const commissionAmount = (profit * commissionRate) / 100;

    let commissionStatus: 'PAID' | 'PENDING' | 'WAITING' = 'WAITING';
    let paidAt: Date | null = null;

    if (inquiry.paymentStatus) {
      if (inquiry.paymentStatus.fullyPaid) {
        commissionStatus = 'PAID';
        paidAt = inquiry.paymentStatus.updatedAt;
      } else if (inquiry.paymentStatus.dpPaid) {
        commissionStatus = 'PENDING';
      }
    }

    // Transform response
    const response = {
      ...inquiry,
      inquiryDate: inquiry.inquiryDate.toISOString(),
      departureEstimate: inquiry.departureEstimate?.toISOString() || null,
      createdAt: inquiry.createdAt.toISOString(),
      updatedAt: inquiry.updatedAt.toISOString(),
      commission: {
        rate: commissionRate,
        amount: commissionAmount,
        status: commissionStatus,
        paidAt: paidAt?.toISOString() || null,
      },
    };

    return NextResponse.json(response);
  } catch (err: any) {
    console.error('GET inquiry detail error:', err);
    return NextResponse.json({ error: 'Server error', details: err.message }, { status: 500 });
  }
}

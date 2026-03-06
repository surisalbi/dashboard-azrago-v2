// app/api/consultant/assignment-rundown/[id]/lock/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { isLocked } = body;

    // Validate request
    if (typeof isLocked !== 'boolean') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'isLocked must be a boolean',
        },
        { status: 400 }
      );
    }

    // Check if rundown exists
    const existingRundown = await prisma.rundown.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            costing: true,
            paymentStatus: true,
            consultantInquiries: {
              include: {
                consultant: {
                  select: {
                    id: true,
                    fullname: true,
                    username: true,
                  },
                },
              },
            },
          },
        },
        // Include days untuk mendapatkan count
        days: {
          select: {
            id: true,
            dayNumber: true,
            _count: {
              select: { items: true },
            },
          },
        },
      },
    });

    if (!existingRundown) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not Found',
          message: 'Rundown not found',
        },
        { status: 404 }
      );
    }

    // Hitung jumlah hari
    const daysCount = existingRundown.days.length;

    // Additional validation for locking
    if (isLocked) {
      // Check if rundown has at least one day with items
      if (daysCount === 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation Error',
            message: 'Cannot lock rundown without any days',
          },
          { status: 400 }
        );
      }

      // Check if each day has at least one item
      const dayWithoutItems = existingRundown.days.find((day) => day._count.items === 0);
      if (dayWithoutItems) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation Error',
            message: `Day ${dayWithoutItems.dayNumber} has no activities`,
          },
          { status: 400 }
        );
      }

      // Check if inquiry has costing
      if (!existingRundown.inquiry.costing) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation Error',
            message: 'Cannot lock rundown without costing',
          },
          { status: 400 }
        );
      }

      // Check if consultant is assigned
      const consultantInquiry = existingRundown.inquiry.consultantInquiries?.[0];
      if (!consultantInquiry) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation Error',
            message: 'No consultant assigned to this inquiry',
          },
          { status: 400 }
        );
      }
    }

    // Update lock status
    const updatedRundown = await prisma.rundown.update({
      where: { id },
      data: {
        isLocked,
        updatedAt: new Date(),
      },
    });

    // Create notification if locking
    if (isLocked) {
      const consultantInquiry = existingRundown.inquiry.consultantInquiries?.[0];
      const consultantId = consultantInquiry?.consultant?.id;
      const consultantName = consultantInquiry?.consultant?.fullname || 'Unknown';

      // Find owner user (assuming owner has id = 1 or role = 'owner')
      const owner = await prisma.user.findFirst({
        where: { role: 'owner' },
        select: { id: true },
      });

      if (owner) {
        await prisma.notification.create({
          data: {
            id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: owner.id, // Send to owner
            senderId: consultantId,
            entityType: 'RUNDOWN',
            entityId: updatedRundown.id,
            title: 'Rundown Perlu Approval',
            message: `Rundown "${existingRundown.title || 'Untitled'}" oleh ${consultantName} telah dikunci dan siap untuk approval`,
            type: 'RUNDOWN_APPROVAL_NEEDED',
            priority: 'NORMAL',
            actionRequired: true,
            actionType: 'APPROVE',
            actionUrl: `/dashboard/owner/approval-rundown/${updatedRundown.id}`,
            metadata: JSON.stringify({
              rundownId: updatedRundown.id,
              inquiryId: updatedRundown.inquiryId,
              consultantId,
              consultantName,
              title: existingRundown.title,
              daysCount: daysCount, // Variabel yang sudah didefinisikan
            }),
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: updatedRundown.id,
        inquiryId: updatedRundown.inquiryId,
        title: existingRundown.title,
        isLocked: updatedRundown.isLocked,
        updatedAt: updatedRundown.updatedAt,
        daysCount: daysCount, // Tambahkan ini di response
        message: isLocked
          ? 'Rundown berhasil dikunci dan notifikasi telah dikirim ke owner'
          : 'Rundown berhasil dibuka untuk editing',
        details: isLocked
          ? {
              daysCount: daysCount,
              hasCosting: !!existingRundown.inquiry.costing,
              consultantAssigned: !!existingRundown.inquiry.consultantInquiries?.[0],
            }
          : undefined,
      },
    });
  } catch (error) {
    console.error('[LOCK RUNDOWN ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// app/api/consultant/assignmentRundown/assign/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createNotification } from '@/lib/notification';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { inquiryId, ownerId, notes } = body;

    if (!inquiryId || !ownerId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Inquiry ID and Owner ID are required',
        },
        { status: 400 }
      );
    }

    // Find rundown for this inquiry
    const rundown = await prisma.rundown.findFirst({
      where: { inquiryId },
      include: {
        inquiry: {
          include: {
            consultantInquiries: {
              include: {
                consultant: true,
              },
            },
            lead: true,
          },
        },
      },
    });

    if (!rundown) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not Found',
          message: 'Rundown not found for this inquiry',
        },
        { status: 404 }
      );
    }

    // Check if owner exists
    const owner = await prisma.user.findUnique({
      where: { id: parseInt(ownerId) },
    });

    if (!owner || owner.role !== 'owner') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Invalid owner ID or user is not an owner',
        },
        { status: 400 }
      );
    }

    // Update rundown with assignment
    const updatedRundown = await prisma.rundown.update({
      where: { id: rundown.id },
      data: {
        isLocked: true,
        assignmentStatus: 'PENDING',
        assignedToId: parseInt(ownerId),
        assignedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Get consultant info
    const consultant = rundown.inquiry.consultantInquiries?.[0]?.consultant;

    // Create notification for owner
    await createNotification({
      userId: parseInt(ownerId),
      senderId: consultant?.id,
      entityType: 'RUNDOWN',
      entityId: rundown.id,
      title: 'Rundown Perlu Approval',
      message: `Rundown "${rundown.title}" dari ${consultant?.fullname || 'Consultant'} untuk ${rundown.inquiry.lead?.companyName || rundown.inquiry.picName} menunggu approval Anda`,
      type: 'RUNDOWN_APPROVAL_NEEDED',
      priority: 'NORMAL',
      actionRequired: true,
      actionType: 'APPROVE',
      actionUrl: `/dashboard/owner/approval-rundown/${rundown.id}`,
      metadata: {
        rundownId: rundown.id,
        inquiryId,
        title: rundown.title,
        consultantName: consultant?.fullname,
        companyName: rundown.inquiry.lead?.companyName,
        picName: rundown.inquiry.lead?.picName,
        notes,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedRundown.id,
        message: 'Rundown berhasil dikirim ke owner untuk approval',
        rundown: updatedRundown,
      },
    });
  } catch (error) {
    console.error('[ASSIGN RUNDOWN ERROR]', error);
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

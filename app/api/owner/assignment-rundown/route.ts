// app/api/owner/assignment-rundown/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { createNotification } from '@/lib/notification';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || 'all';
    const assignmentStatus = searchParams.get('assignmentStatus') || 'all';
    const consultantId = searchParams.get('consultantId') || 'all';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const sortBy = searchParams.get('sortBy') || 'assignedAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    // Build where clause
    const whereClause: Prisma.RundownWhereInput = {};

    // Filter by status (locked/unlocked) - locked means sent for approval
    if (status !== 'all') {
      if (status === 'locked') {
        whereClause.isLocked = true;
      } else if (status === 'draft') {
        whereClause.isLocked = false;
      }
    }

    // 🔥 NEW: Filter by assignment status
    if (assignmentStatus !== 'all') {
      if (assignmentStatus === 'PENDING') {
        whereClause.isLocked = true;
        whereClause.assignmentStatus = 'PENDING';
      } else if (assignmentStatus === 'APPROVED') {
        whereClause.assignmentStatus = 'APPROVED';
      } else if (assignmentStatus === 'REJECTED') {
        whereClause.assignmentStatus = 'REJECTED';
      } else if (assignmentStatus === 'REVISED') {
        whereClause.assignmentStatus = 'REVISED';
      } else if (assignmentStatus === 'not_sent') {
        whereClause.assignmentStatus = null;
        whereClause.isLocked = false;
      }
    }

    if (consultantId !== 'all') {
      whereClause.inquiry = {
        consultantInquiries: {
          some: {
            consultantId: parseInt(consultantId),
          },
        },
      };
    }

    // Filter by date range (based on assignedAt if available)
    if (startDate || endDate) {
      const dateField: any = {};
      if (startDate) {
        dateField.gte = new Date(startDate);
      }
      if (endDate) {
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999);
        dateField.lte = endDateObj;
      }

      // Use assignedAt if exists, otherwise use createdAt
      whereClause.OR = [
        { assignedAt: dateField },
        {
          AND: [{ assignedAt: null }, { createdAt: dateField }],
        },
      ];
    }

    // Search functionality
    if (search) {
      whereClause.OR = [
        {
          title: {
            contains: search,
          },
        },
        {
          inquiry: {
            picName: {
              contains: search,
            },
          },
        },
        {
          inquiry: {
            companyName: {
              contains: search,
            },
          },
        },
        {
          inquiry: {
            destinations: {
              contains: search,
            },
          },
        },
        {
          inquiry: {
            sales: {
              fullname: {
                contains: search,
              },
            },
          },
        },
        {
          assignedTo: {
            fullname: {
              contains: search,
            },
          },
        },
      ];
    }

    // Get total count for pagination
    const totalCount = await prisma.rundown.count({
      where: whereClause,
    });

    // Get rundowns with related data
    const rundowns = await prisma.rundown.findMany({
      where: whereClause,
      include: {
        inquiry: {
          include: {
            sales: {
              select: {
                id: true,
                fullname: true,
                username: true,
              },
            },
            lead: {
              select: {
                companyName: true,
                picName: true,
              },
            },
            paymentStatus: {
              select: {
                dpPaid: true,
                fullyPaid: true,
              },
            },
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
              orderBy: {
                assignedAt: 'desc',
              },
              take: 1,
            },
          },
        },
        days: {
          include: {
            items: {
              orderBy: {
                order: 'asc',
              },
            },
          },
          orderBy: {
            dayNumber: 'asc',
          },
        },
        assignedTo: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
      },
      orderBy: getOrderBy(sortBy, sortOrder),
      skip,
      take: limit,
    });

    // Get all consultants for filter dropdown
    const consultants = await prisma.user.findMany({
      where: {
        role: 'consultant',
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

    // Format response
    const formattedRundowns = rundowns.map((rundown) => {
      // Get consultant from consultantInquiries
      const consultantInquiry = rundown.inquiry.consultantInquiries?.[0];
      const consultant = consultantInquiry?.consultant || null;

      return {
        id: rundown.id,
        inquiryId: rundown.inquiryId,
        title: rundown.title,
        notes: rundown.notes,
        isLocked: rundown.isLocked,
        assignmentStatus: rundown.assignmentStatus,
        assignedAt: rundown.assignedAt,
        createdAt: rundown.createdAt,
        updatedAt: rundown.updatedAt,
        inquiry: {
          id: rundown.inquiry.id,
          companyName: rundown.inquiry.lead?.companyName || rundown.inquiry.companyName,
          picName: rundown.inquiry.lead?.picName || rundown.inquiry.picName,
          contact: rundown.inquiry.contact,
          pax: rundown.inquiry.pax,
          destinations: rundown.inquiry.destinations,
          durationDays: rundown.inquiry.durationDays,
          durationNights: rundown.inquiry.durationNights,
          departureEstimate: rundown.inquiry.departureEstimate,
          sales: rundown.inquiry.sales,
          lead: rundown.inquiry.lead,
          paymentStatus: rundown.inquiry.paymentStatus,
          consultantInquiries: rundown.inquiry.consultantInquiries,
        },
        days: rundown.days.map((day) => ({
          id: day.id,
          dayNumber: day.dayNumber,
          title: day.title,
          date: day.date,
          items: day.items.map((item) => ({
            id: item.id,
            time: item.time,
            title: item.title,
            notes: item.notes,
            order: item.order,
            category: item.category,
            referenceId: item.referenceId,
            referenceType: item.referenceType,
          })),
        })),
        consultant: consultant
          ? {
              id: consultant.id,
              fullname: consultant.fullname,
              username: consultant.username,
            }
          : null,
        assignedTo: rundown.assignedTo,
      };
    });

    // Calculate summary statistics
    const totalLocked = await prisma.rundown.count({
      where: { ...whereClause, isLocked: true },
    });

    const totalDraft = await prisma.rundown.count({
      where: { ...whereClause, isLocked: false },
    });

    // 🔥 NEW: Calculate assignment status statistics
    const totalPending = await prisma.rundown.count({
      where: { ...whereClause, assignmentStatus: 'PENDING', isLocked: true },
    });

    const totalApproved = await prisma.rundown.count({
      where: { ...whereClause, assignmentStatus: 'APPROVED' },
    });

    const totalRejected = await prisma.rundown.count({
      where: { ...whereClause, assignmentStatus: 'REJECTED' },
    });

    const totalRevised = await prisma.rundown.count({
      where: { ...whereClause, assignmentStatus: 'REVISED' },
    });

    return NextResponse.json({
      success: true,
      data: {
        rundowns: formattedRundowns,
        consultants,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNextPage: page * limit < totalCount,
          hasPrevPage: page > 1,
        },
        summary: {
          totalLocked,
          totalDraft,
          totalPending,
          totalApproved,
          totalRejected,
          totalRevised,
          total: totalCount,
        },
      },
    });
  } catch (error) {
    console.error('[OWNER ASSIGNMENT RUNDOWN ERROR]', error);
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

// 🔥 NEW: POST endpoint for assigning rundown to owner (from consultant)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rundownId, ownerId, action, notes, status } = body;

    // Validate required fields based on action
    if (action === 'assign' && (!rundownId || !ownerId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Rundown ID and Owner ID are required for assignment',
        },
        { status: 400 }
      );
    }

    if (action === 'updateStatus' && (!rundownId || !status)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Rundown ID and Status are required for status update',
        },
        { status: 400 }
      );
    }

    if (action === 'assign') {
      // Assign rundown to owner for approval
      const existingRundown = await prisma.rundown.findUnique({
        where: { id: rundownId },
        include: {
          inquiry: {
            include: {
              consultantInquiries: {
                include: {
                  consultant: true,
                },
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
        where: { id: rundownId },
        data: {
          isLocked: true,
          assignmentStatus: 'PENDING',
          assignedToId: parseInt(ownerId),
          assignedAt: new Date(),
          updatedAt: new Date(),
        },
        include: {
          inquiry: true,
          assignedTo: true,
        },
      });

      // Get consultant info
      const consultant = existingRundown.inquiry.consultantInquiries?.[0]?.consultant;

      // Create notification for owner
      await createNotification({
        userId: parseInt(ownerId),
        senderId: consultant?.id,
        entityType: 'RUNDOWN',
        entityId: rundownId,
        title: 'Rundown Perlu Approval',
        message: `Rundown "${existingRundown.title}" dari ${consultant?.fullname || 'Consultant'} menunggu approval Anda`,
        type: 'RUNDOWN_APPROVAL_NEEDED',
        priority: 'NORMAL',
        actionRequired: true,
        actionType: 'APPROVE',
        actionUrl: `/dashboard/owner/approval-rundown/${rundownId}`,
        metadata: {
          rundownId,
          title: existingRundown.title,
          consultantName: consultant?.fullname,
          companyName: existingRundown.inquiry.companyName,
          picName: existingRundown.inquiry.picName,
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
    }

    if (action === 'updateStatus') {
      // Update rundown approval status (APPROVED/REJECTED/REVISED)
      const existingRundown = await prisma.rundown.findUnique({
        where: { id: rundownId },
        include: {
          inquiry: {
            include: {
              consultantInquiries: {
                include: {
                  consultant: true,
                },
              },
            },
          },
          assignedTo: true,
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

      const validStatuses = ['APPROVED', 'REJECTED', 'REVISED'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation Error',
            message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
          },
          { status: 400 }
        );
      }

      const updatedRundown = await prisma.rundown.update({
        where: { id: rundownId },
        data: {
          assignmentStatus: status,
          updatedAt: new Date(),
          ...(status === 'APPROVED' && { isLocked: true }), // Keep locked if approved
          ...(status === 'REJECTED' && { isLocked: false }), // Unlock if rejected for revision
          ...(status === 'REVISED' && { isLocked: false }), // Unlock if needs revision
        },
      });

      // Get consultant info
      const consultant = existingRundown.inquiry.consultantInquiries?.[0]?.consultant;

      if (consultant) {
        // Create notification for consultant
        let notificationTitle = '';
        let notificationMessage = '';
        let notificationType: any = 'INFO';

        if (status === 'APPROVED') {
          notificationTitle = 'Rundown Disetujui';
          notificationMessage = `Rundown "${existingRundown.title}" telah disetujui oleh ${existingRundown.assignedTo?.fullname || 'Owner'}`;
          notificationType = 'RUNDOWN_APPROVED';
        } else if (status === 'REJECTED') {
          notificationTitle = 'Rundown Ditolak';
          notificationMessage = `Rundown "${existingRundown.title}" ditolak oleh ${existingRundown.assignedTo?.fullname || 'Owner'}. ${notes ? `Alasan: ${notes}` : ''}`;
          notificationType = 'RUNDOWN_REJECTED';
        } else if (status === 'REVISED') {
          notificationTitle = 'Rundown Perlu Revisi';
          notificationMessage = `Rundown "${existingRundown.title}" perlu direvisi berdasarkan feedback dari ${existingRundown.assignedTo?.fullname || 'Owner'}. ${notes ? `Catatan: ${notes}` : ''}`;
          notificationType = 'RUNDOWN_REJECTED';
        }

        await createNotification({
          userId: consultant.id,
          senderId: existingRundown.assignedTo?.id,
          entityType: 'RUNDOWN',
          entityId: rundownId,
          title: notificationTitle,
          message: notificationMessage,
          type: notificationType,
          priority: 'NORMAL',
          actionRequired: status !== 'APPROVED',
          actionType: status === 'APPROVED' ? undefined : 'REVISE',
          actionUrl:
            status === 'APPROVED' ? undefined : `/dashboard/consultant/rundown/${rundownId}/edit`,
          metadata: {
            rundownId,
            title: existingRundown.title,
            ownerName: existingRundown.assignedTo?.fullname,
            status,
            notes,
            timestamp: new Date().toISOString(),
          },
        });
      }

      return NextResponse.json({
        success: true,
        data: {
          id: updatedRundown.id,
          message: `Rundown status berhasil diubah menjadi ${status}`,
          rundown: updatedRundown,
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Validation Error',
        message: 'Invalid action. Must be "assign" or "updateStatus"',
      },
      { status: 400 }
    );
  } catch (error) {
    console.error('[OWNER RUNDOWN ACTION ERROR]', error);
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

// 🔥 NEW: PATCH endpoint for bulk actions
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { rundownIds, status, notes } = body;

    if (!rundownIds || !Array.isArray(rundownIds) || rundownIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'At least one rundown ID is required',
        },
        { status: 400 }
      );
    }

    if (!status || !['APPROVED', 'REJECTED', 'REVISED'].includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Valid status (APPROVED, REJECTED, REVISED) is required',
        },
        { status: 400 }
      );
    }

    // Update multiple rundowns
    const updatedRundowns = await prisma.$transaction(
      rundownIds.map((rundownId) =>
        prisma.rundown.update({
          where: { id: rundownId },
          data: {
            assignmentStatus: status,
            updatedAt: new Date(),
            ...(status === 'APPROVED' && { isLocked: true }),
            ...(status === 'REJECTED' && { isLocked: false }),
            ...(status === 'REVISED' && { isLocked: false }),
          },
          include: {
            inquiry: {
              include: {
                consultantInquiries: {
                  include: {
                    consultant: true,
                  },
                },
              },
            },
            assignedTo: true,
          },
        })
      )
    );

    // Create notifications for each consultant
    for (const rundown of updatedRundowns) {
      const consultant = rundown.inquiry.consultantInquiries?.[0]?.consultant;

      if (consultant) {
        let notificationTitle = '';
        let notificationMessage = '';
        let notificationType: any = 'INFO';

        if (status === 'APPROVED') {
          notificationTitle = 'Rundown Disetujui';
          notificationMessage = `Rundown "${rundown.title}" telah disetujui secara bulk`;
          notificationType = 'RUNDOWN_APPROVED';
        } else if (status === 'REJECTED') {
          notificationTitle = 'Rundown Ditolak';
          notificationMessage = `Rundown "${rundown.title}" ditolak secara bulk. ${notes ? `Alasan: ${notes}` : ''}`;
          notificationType = 'RUNDOWN_REJECTED';
        } else if (status === 'REVISED') {
          notificationTitle = 'Rundown Perlu Revisi';
          notificationMessage = `Rundown "${rundown.title}" perlu direvisi berdasarkan feedback bulk. ${notes ? `Catatan: ${notes}` : ''}`;
          notificationType = 'RUNDOWN_REJECTED';
        }

        await createNotification({
          userId: consultant.id,
          entityType: 'RUNDOWN',
          entityId: rundown.id,
          title: notificationTitle,
          message: notificationMessage,
          type: notificationType,
          priority: 'NORMAL',
          actionRequired: status !== 'APPROVED',
          actionType: status === 'APPROVED' ? undefined : 'REVISE',
          actionUrl:
            status === 'APPROVED' ? undefined : `/dashboard/consultant/rundown/${rundown.id}/edit`,
          metadata: {
            rundownId: rundown.id,
            title: rundown.title,
            status,
            notes,
            isBulkAction: true,
            timestamp: new Date().toISOString(),
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        message: `Berhasil mengupdate ${updatedRundowns.length} rundown`,
        count: updatedRundowns.length,
      },
    });
  } catch (error) {
    console.error('[BULK RUNDOWN ACTION ERROR]', error);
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

// Helper function for sorting
function getOrderBy(sortBy: string, sortOrder: string): Prisma.RundownOrderByWithRelationInput {
  const order: Prisma.SortOrder = sortOrder === 'desc' ? 'desc' : 'asc';

  switch (sortBy) {
    case 'title':
      return { title: order };
    case 'updatedAt':
      return { updatedAt: order };
    case 'createdAt':
      return { createdAt: order };
    case 'assignedAt':
      return { assignedAt: order };
    case 'assignmentStatus':
      return { assignmentStatus: order };
    case 'isLocked':
      return { isLocked: order };
    default:
      return { assignedAt: 'desc' };
  }
}

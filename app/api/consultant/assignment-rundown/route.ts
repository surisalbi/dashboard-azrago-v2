// app/api/consultant/assignment-rundown/route.ts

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
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    // Build where clause
    const whereClause: Prisma.RundownWhereInput = {};

    // Filter by status (locked/unlocked)
    if (status !== 'all') {
      if (status === 'locked') {
        whereClause.isLocked = true;
      } else if (status === 'draft') {
        whereClause.isLocked = false;
      }
    }

    // Filter by assignment status
    if (assignmentStatus !== 'all') {
      if (assignmentStatus === 'PENDING') {
        whereClause.assignmentStatus = 'PENDING';
      } else if (assignmentStatus === 'APPROVED') {
        whereClause.assignmentStatus = 'APPROVED';
      } else if (assignmentStatus === 'REJECTED') {
        whereClause.assignmentStatus = 'REJECTED';
      } else if (assignmentStatus === 'REVISED') {
        whereClause.assignmentStatus = 'REVISED';
      } else if (assignmentStatus === 'not_sent') {
        whereClause.assignmentStatus = null;
      }
    }

    // Filter by consultant - default to current user's inquiries
    if (consultantId !== 'all') {
      whereClause.inquiry = {
        consultantInquiries: {
          some: {
            consultantId: parseInt(consultantId),
          },
        },
      };
    }

    // Filter by date range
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

    // Calculate assignment status statistics
    const totalPending = await prisma.rundown.count({
      where: { ...whereClause, assignmentStatus: 'PENDING' },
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

    const totalNotSent = await prisma.rundown.count({
      where: { ...whereClause, assignmentStatus: null },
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
          totalNotSent,
          total: totalCount,
        },
      },
    });
  } catch (error) {
    console.error('[CONSULTANT ASSIGNMENT RUNDOWN ERROR]', error);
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

// POST endpoint for assigning rundown to owner
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, inquiryId, ownerId, notes } = body;

    // Validate required fields
    if (action === 'assign') {
      if (!inquiryId || !ownerId) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation Error',
            message: 'Inquiry ID and Owner ID are required for assignment',
          },
          { status: 400 }
        );
      }

      // Check if inquiry has a rundown
      const existingRundown = await prisma.rundown.findFirst({
        where: { inquiryId },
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
            message: 'Rundown not found for this inquiry',
          },
          { status: 404 }
        );
      }

      // Check if owner exists and has owner role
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
        where: { id: existingRundown.id },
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
        entityId: existingRundown.id,
        title: 'Rundown Perlu Approval',
        message: `Rundown "${existingRundown.title}" dari ${consultant?.fullname || 'Consultant'} menunggu approval Anda`,
        type: 'RUNDOWN_APPROVAL_NEEDED',
        priority: 'NORMAL',
        actionRequired: true,
        actionType: 'APPROVE',
        actionUrl: `/dashboard/owner/approval-rundown/${existingRundown.id}`,
        metadata: {
          rundownId: existingRundown.id,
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

    // Original POST for creating rundown (keep for backward compatibility)
    if (!body.inquiryId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Inquiry ID is required',
        },
        { status: 400 }
      );
    }

    if (!body.title) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Title is required',
        },
        { status: 400 }
      );
    }

    if (!body.consultantId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Consultant ID is required',
        },
        { status: 400 }
      );
    }

    // Check if inquiry exists
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: body.inquiryId },
      include: {
        consultantInquiries: {
          where: { consultantId: parseInt(body.consultantId) },
        },
      },
    });

    if (!inquiry) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not Found',
          message: 'Inquiry not found',
        },
        { status: 404 }
      );
    }

    // Check if consultant is assigned to this inquiry
    if (inquiry.consultantInquiries.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Permission Error',
          message: 'Consultant is not assigned to this inquiry',
        },
        { status: 403 }
      );
    }

    // Check if rundown already exists for this inquiry
    const existingRundown = await prisma.rundown.findFirst({
      where: { inquiryId: body.inquiryId },
    });

    if (existingRundown) {
      return NextResponse.json(
        {
          success: false,
          error: 'Conflict',
          message: 'Rundown already exists for this inquiry',
        },
        { status: 409 }
      );
    }

    // Create rundown transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create main rundown
      const rundown = await tx.rundown.create({
        data: {
          id: `rd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          inquiryId: body.inquiryId,
          title: body.title,
          notes: body.notes || null,
          isLocked: false,
        },
      });

      // Create days and items
      if (body.days && Array.isArray(body.days)) {
        for (const dayData of body.days) {
          const day = await tx.rundownDay.create({
            data: {
              id: `rd_day_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              rundownId: rundown.id,
              dayNumber: dayData.dayNumber,
              title: dayData.title || `Hari ${dayData.dayNumber}`,
              date: dayData.date || null,
            },
          });

          // Create items for this day
          if (dayData.items && Array.isArray(dayData.items)) {
            for (const [index, itemData] of dayData.items.entries()) {
              await tx.rundownItem.create({
                data: {
                  id: `rd_item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                  dayId: day.id,
                  time: itemData.time || null,
                  title: itemData.title,
                  notes: itemData.notes || null,
                  order: itemData.order || index + 1,
                  category: itemData.category || 'FREE_TEXT',
                  referenceId: itemData.referenceId || null,
                  referenceType: itemData.referenceType || null,
                },
              });
            }
          }
        }
      }

      return rundown;
    });

    return NextResponse.json({
      success: true,
      data: {
        id: result.id,
        message: 'Rundown created successfully',
      },
    });
  } catch (error) {
    console.error('[CREATE/ASSIGN RUNDOWN ERROR]', error);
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

// PATCH endpoint for updating rundown status (e.g., after revision)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { rundownId, action, title, notes, days } = body;

    if (!rundownId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation Error',
          message: 'Rundown ID is required',
        },
        { status: 400 }
      );
    }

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

    if (action === 'update') {
      // Update rundown details (for revisions)
      const updatedRundown = await prisma.$transaction(async (tx) => {
        // Update main rundown
        const rundown = await tx.rundown.update({
          where: { id: rundownId },
          data: {
            title: title || existingRundown.title,
            notes: notes !== undefined ? notes : existingRundown.notes,
            updatedAt: new Date(),
            // If it was REVISED or REJECTED, keep it unlocked
            isLocked: existingRundown.assignmentStatus === 'APPROVED' ? true : false,
          },
        });

        // Delete existing days and items if new days are provided
        if (days && Array.isArray(days)) {
          // Delete existing items
          await tx.rundownItem.deleteMany({
            where: {
              day: {
                rundownId: rundownId,
              },
            },
          });

          // Delete existing days
          await tx.rundownDay.deleteMany({
            where: {
              rundownId: rundownId,
            },
          });

          // Create new days and items
          for (const dayData of days) {
            const day = await tx.rundownDay.create({
              data: {
                id: `rd_day_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                rundownId: rundown.id,
                dayNumber: dayData.dayNumber,
                title: dayData.title || `Hari ${dayData.dayNumber}`,
                date: dayData.date || null,
              },
            });

            // Create items for this day
            if (dayData.items && Array.isArray(dayData.items)) {
              for (const [index, itemData] of dayData.items.entries()) {
                await tx.rundownItem.create({
                  data: {
                    id: `rd_item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    dayId: day.id,
                    time: itemData.time || null,
                    title: itemData.title,
                    notes: itemData.notes || null,
                    order: itemData.order || index + 1,
                    category: itemData.category || 'FREE_TEXT',
                    referenceId: itemData.referenceId || null,
                    referenceType: itemData.referenceType || null,
                  },
                });
              }
            }
          }
        }

        return rundown;
      });

      // Clear assignment status if it was REJECTED or REVISED (now it's ready for resubmission)
      if (
        existingRundown.assignmentStatus === 'REJECTED' ||
        existingRundown.assignmentStatus === 'REVISED'
      ) {
        await prisma.rundown.update({
          where: { id: rundownId },
          data: {
            assignmentStatus: null,
            assignedToId: null,
            assignedAt: null,
          },
        });
      }

      return NextResponse.json({
        success: true,
        data: {
          id: updatedRundown.id,
          message: 'Rundown updated successfully',
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Validation Error',
        message: 'Invalid action',
      },
      { status: 400 }
    );
  } catch (error) {
    console.error('[UPDATE RUNDOWN ERROR]', error);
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
      return { createdAt: 'desc' };
  }
}

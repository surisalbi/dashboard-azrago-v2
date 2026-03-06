// app/api/consultant/assignment-rundown/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const rundown = await prisma.rundown.findUnique({
      where: { id },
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
            },
            paymentStatus: {
              select: {
                dpPaid: true,
                fullyPaid: true,
              },
            },
            costing: {
              // Tambahkan costing jika diperlukan
              select: {
                id: true,
                total: true,
                subtotal: true,
                tax: true,
              },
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
      },
    });

    if (!rundown) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not Found',
          message: 'Rundown not found',
        },
        { status: 404 }
      );
    }

    // Get consultant info
    const consultantInquiry = rundown.inquiry.consultantInquiries?.[0];
    const consultant = consultantInquiry?.consultant;

    return NextResponse.json({
      success: true,
      data: {
        ...rundown,
        consultant: consultant
          ? {
              id: consultant.id,
              fullname: consultant.fullname,
              username: consultant.username,
            }
          : null,
      },
    });
  } catch (error) {
    console.error('[GET RUNDOWN DETAIL ERROR]', error);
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

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Check if rundown exists
    const existingRundown = await prisma.rundown.findUnique({
      where: { id },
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

    // Check if rundown is locked
    if (existingRundown.isLocked) {
      return NextResponse.json(
        {
          success: false,
          error: 'Permission Error',
          message: 'Cannot update locked rundown',
        },
        { status: 403 }
      );
    }

    // Update rundown
    const result = await prisma.$transaction(async (tx) => {
      // Update main rundown
      const updatedRundown = await tx.rundown.update({
        where: { id },
        data: {
          title: body.title,
          notes: body.notes || null,
        },
      });

      // Delete existing days and items
      await tx.rundownItem.deleteMany({
        where: {
          day: {
            rundownId: id,
          },
        },
      });

      await tx.rundownDay.deleteMany({
        where: { rundownId: id },
      });

      // Create new days and items
      if (body.days && Array.isArray(body.days)) {
        for (const dayData of body.days) {
          const day = await tx.rundownDay.create({
            data: {
              id: `rd_day_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              rundownId: id,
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

      return updatedRundown;
    });

    return NextResponse.json({
      success: true,
      data: {
        id: result.id,
        message: 'Rundown updated successfully',
      },
    });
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if rundown exists
    const existingRundown = await prisma.rundown.findUnique({
      where: { id },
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

    // Check if rundown is locked
    if (existingRundown.isLocked) {
      return NextResponse.json(
        {
          success: false,
          error: 'Permission Error',
          message: 'Cannot delete locked rundown',
        },
        { status: 403 }
      );
    }

    // Delete rundown (cascade will delete days and items)
    await prisma.rundown.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      data: {
        message: 'Rundown deleted successfully',
      },
    });
  } catch (error) {
    console.error('[DELETE RUNDOWN ERROR]', error);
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

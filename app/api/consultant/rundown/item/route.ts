// app/api/consultant/rundown/item/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// ===============================
// CREATE ITEM
// ===============================
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { dayId, time, title, notes, category, referenceId, referenceType } = body;

    if (!dayId || !title) {
      return NextResponse.json({ message: 'dayId dan title wajib' }, { status: 400 });
    }

    // Cek apakah day ada dan rundown tidak locked
    const day = await prisma.rundownDay.findUnique({
      where: { id: dayId },
      include: {
        rundown: {
          select: { isLocked: true },
        },
      },
    });

    if (!day) {
      return NextResponse.json({ message: 'Day tidak ditemukan' }, { status: 404 });
    }

    if (day.rundown.isLocked) {
      return NextResponse.json({ message: 'Rundown sudah terkunci' }, { status: 403 });
    }

    // Get max order
    const maxOrder = await prisma.rundownItem.aggregate({
      where: { dayId },
      _max: { order: true },
    });

    const item = await prisma.rundownItem.create({
      data: {
        dayId,
        time: time || null,
        title,
        notes: notes || null,
        category,
        referenceId: referenceId || null,
        referenceType: referenceType || null,
        order: (maxOrder._max.order || 0) + 1,
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('[RUNDOWN_ITEM_POST]', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// ===============================
// UPDATE ITEM
// ===============================
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, time, title, notes, category, referenceId, referenceType } = body;

    if (!id || !title) {
      return NextResponse.json({ message: 'id dan title wajib' }, { status: 400 });
    }

    // Cek apakah item ada dan rundown tidak locked
    const existing = await prisma.rundownItem.findUnique({
      where: { id },
      include: {
        day: {
          include: {
            rundown: {
              select: { isLocked: true },
            },
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ message: 'Item tidak ditemukan' }, { status: 404 });
    }

    if (existing.day.rundown.isLocked) {
      return NextResponse.json({ message: 'Rundown sudah terkunci' }, { status: 403 });
    }

    const item = await prisma.rundownItem.update({
      where: { id },
      data: {
        time: time || null,
        title,
        notes: notes || null,
        category,
        referenceId: referenceId || null,
        referenceType: referenceType || null,
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('[RUNDOWN_ITEM_PUT]', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// ===============================
// DELETE ITEM
// ===============================
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ message: 'id wajib' }, { status: 400 });
    }

    // Cek apakah item ada dan rundown tidak locked
    const existing = await prisma.rundownItem.findUnique({
      where: { id },
      include: {
        day: {
          include: {
            rundown: {
              select: { isLocked: true },
            },
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ message: 'Item tidak ditemukan' }, { status: 404 });
    }

    if (existing.day.rundown.isLocked) {
      return NextResponse.json({ message: 'Rundown sudah terkunci' }, { status: 403 });
    }

    await prisma.rundownItem.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Item berhasil dihapus' });
  } catch (error) {
    console.error('[RUNDOWN_ITEM_DELETE]', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

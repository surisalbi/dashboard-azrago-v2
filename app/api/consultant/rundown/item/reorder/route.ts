// app/api/consultant/rundown/item/reorder/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { dayId, itemIds } = body;

    // ===============================
    // VALIDATION
    // ===============================
    if (!dayId || !Array.isArray(itemIds) || itemIds.length === 0) {
      return NextResponse.json(
        { message: 'dayId dan itemIds (array) wajib diisi' },
        { status: 400 }
      );
    }

    // ===============================
    // CEK DAY & RUNDOWN LOCK STATUS
    // ===============================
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
      return NextResponse.json(
        { message: 'Rundown sudah terkunci, tidak dapat mengubah urutan' },
        { status: 403 }
      );
    }

    // ===============================
    // VERIFY ALL ITEMS BELONG TO DAY
    // ===============================
    const items = await prisma.rundownItem.findMany({
      where: {
        id: { in: itemIds },
        dayId: dayId,
      },
      select: { id: true },
    });

    if (items.length !== itemIds.length) {
      return NextResponse.json(
        { message: 'Beberapa item tidak valid atau tidak ditemukan' },
        { status: 400 }
      );
    }

    // ===============================
    // UPDATE ORDER IN TRANSACTION
    // ===============================
    await prisma.$transaction(
      itemIds.map((itemId, index) =>
        prisma.rundownItem.update({
          where: { id: itemId },
          data: { order: index + 1 },
        })
      )
    );

    return NextResponse.json({
      success: true,
      message: 'Urutan berhasil diperbarui',
    });
  } catch (error) {
    console.error('[RUNDOWN_ITEM_REORDER]', error);
    return NextResponse.json(
      {
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

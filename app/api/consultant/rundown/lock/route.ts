// app/api/consultant/rundown/lock/route.ts

import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { rundownId, lock } = body;

    if (!rundownId) {
      return NextResponse.json({ message: 'rundownId wajib diisi' }, { status: 400 });
    }

    if (typeof lock !== 'boolean') {
      return NextResponse.json(
        { message: 'lock harus berupa boolean (true/false)' },
        { status: 400 }
      );
    }

    // Cek rundown exists
    const rundown = await prisma.rundown.findUnique({
      where: { id: rundownId },
      include: {
        days: {
          include: {
            items: true,
          },
        },
      },
    });

    if (!rundown) {
      return NextResponse.json({ message: 'Rundown tidak ditemukan' }, { status: 404 });
    }

    // Validasi: tidak bisa lock jika tidak ada days
    if (lock && rundown.days.length === 0) {
      return NextResponse.json(
        { message: 'Tidak dapat mengunci rundown kosong. Tambahkan hari terlebih dahulu.' },
        { status: 400 }
      );
    }

    // Validasi: tidak bisa lock jika tidak ada items di setiap day
    if (lock) {
      const emptyDays = rundown.days.filter((day: any) => day.items.length === 0);
      if (emptyDays.length > 0) {
        return NextResponse.json(
          {
            message: `Tidak dapat mengunci rundown. Hari ${emptyDays.map((d: any) => d.dayNumber).join(', ')} masih kosong.`,
            emptyDays: emptyDays.map((d: any) => ({
              dayNumber: d.dayNumber,
              title: d.title,
            })),
          },
          { status: 400 }
        );
      }
    }

    // Update lock status
    const updatedRundown = await prisma.rundown.update({
      where: { id: rundownId },
      data: {
        isLocked: lock,
      },
      include: {
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            items: {
              orderBy: [{ order: 'asc' }, { time: 'asc' }],
            },
          },
        },
      },
    });

    return NextResponse.json({
      message: lock ? 'Rundown berhasil dikunci' : 'Rundown berhasil dibuka',
      rundown: updatedRundown,
    });
  } catch (error) {
    console.error('[RUNDOWN_LOCK_ERROR]', error);
    return NextResponse.json(
      {
        message: 'Gagal mengubah status lock',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

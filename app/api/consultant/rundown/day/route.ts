// app/api/consultant/rundown/day/route.ts

import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// CREATE NEW DAY
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { rundownId, dayNumber, title, date } = body;

    if (!rundownId) {
      return NextResponse.json({ message: 'rundownId wajib diisi' }, { status: 400 });
    }

    // Cek apakah rundown terkunci
    const rundown = await prisma.rundown.findUnique({
      where: { id: rundownId },
    });

    if (!rundown) {
      return NextResponse.json({ message: 'Rundown tidak ditemukan' }, { status: 404 });
    }

    if (rundown.isLocked) {
      return NextResponse.json(
        { message: 'Rundown sudah terkunci, tidak dapat menambah hari' },
        { status: 403 }
      );
    }

    // Create day
    const newDay = await prisma.rundownDay.create({
      data: {
        rundownId,
        dayNumber: dayNumber || 1,
        title: title || `Hari ${dayNumber || 1}`,
        date: date ? new Date(date) : null,
      },
      include: {
        items: {
          orderBy: [{ order: 'asc' }, { time: 'asc' }],
        },
      },
    });

    return NextResponse.json(newDay, { status: 201 });
  } catch (error) {
    console.error('[DAY_CREATE_ERROR]', error);
    return NextResponse.json(
      {
        message: 'Gagal membuat hari baru',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// UPDATE DAY
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { dayId, title, date } = body;

    if (!dayId) {
      return NextResponse.json({ message: 'dayId wajib diisi' }, { status: 400 });
    }

    // Cek lock status
    const day = await prisma.rundownDay.findUnique({
      where: { id: dayId },
      include: { rundown: true },
    });

    if (!day) {
      return NextResponse.json({ message: 'Day tidak ditemukan' }, { status: 404 });
    }

    if (day.rundown.isLocked) {
      return NextResponse.json(
        { message: 'Rundown terkunci, tidak dapat diubah' },
        { status: 403 }
      );
    }

    // Update day
    const updatedDay = await prisma.rundownDay.update({
      where: { id: dayId },
      data: {
        title,
        date: date ? new Date(date) : null,
      },
      include: {
        items: {
          orderBy: [{ order: 'asc' }, { time: 'asc' }],
        },
      },
    });

    return NextResponse.json(updatedDay);
  } catch (error) {
    console.error('[DAY_UPDATE_ERROR]', error);
    return NextResponse.json(
      {
        message: 'Gagal mengupdate hari',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// DELETE DAY
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const dayId = searchParams.get('dayId');

    if (!dayId) {
      return NextResponse.json({ message: 'dayId wajib diisi' }, { status: 400 });
    }

    // Cek lock status
    const day = await prisma.rundownDay.findUnique({
      where: { id: dayId },
      include: { rundown: true },
    });

    if (!day) {
      return NextResponse.json({ message: 'Day tidak ditemukan' }, { status: 404 });
    }

    if (day.rundown.isLocked) {
      return NextResponse.json(
        { message: 'Rundown terkunci, tidak dapat dihapus' },
        { status: 403 }
      );
    }

    // Delete day (cascade akan hapus items)
    await prisma.rundownDay.delete({
      where: { id: dayId },
    });

    return NextResponse.json({ message: 'Day berhasil dihapus' });
  } catch (error) {
    console.error('[DAY_DELETE_ERROR]', error);
    return NextResponse.json(
      {
        message: 'Gagal menghapus hari',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// app/api/sales/assignment-inquiry/[id]/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pusherServer } from '@/utils/pusher';

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
    }

    // Cek apakah assignment exist
    const existing = await prisma.consultantInquiry.findUnique({
      where: { id: id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
    }

    // Delete dari DB
    const deleted = await prisma.consultantInquiry.delete({
      where: { id: id },
    });

    // Trigger pusher untuk realtime update
    await pusherServer.trigger('assignment-inquiry', 'delete', {
      id: deleted.id,
    });

    return NextResponse.json({ success: true, deleted });
  } catch (error) {
    console.error('DELETE assignment inquiry error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

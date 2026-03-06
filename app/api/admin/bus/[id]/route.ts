// app/api/bus/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);
  if (isNaN(num)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const bus = await prisma.bus.findUnique({
    where: { id: num },
    include: { locations: true },
  });

  if (!bus) return NextResponse.json({ error: 'Not Found' }, { status: 404 });

  return NextResponse.json(bus);
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);
  if (isNaN(num)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const body = await req.json();

  const updated = await prisma.bus.update({
    where: { id: num },
    data: {
      provider: body.provider,
      city: body.city,
      seatCount: body.seatCount ? Number(body.seatCount) : null,
      locationId: body.locationId ? Number(body.locationId) : null,
      pricePerDay: body.pricePerDay ? Number(body.pricePerDay) : null,
      contact: body.contact,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);
  if (isNaN(num)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  await prisma.bus.delete({
    where: { id: num },
  });

  return NextResponse.json({ success: true });
}

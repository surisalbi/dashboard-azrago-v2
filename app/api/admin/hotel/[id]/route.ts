import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const numericId = Number(id);

  if (isNaN(numericId)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  const hotel = await prisma.hotel.findUnique({
    where: { id: numericId },
    include: { locations: true },
  });

  if (!hotel) {
    return NextResponse.json({ error: 'Hotel not found' }, { status: 404 });
  }

  return NextResponse.json(hotel);
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const numericId = Number(id);

  if (isNaN(numericId)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  const body = await req.json();

  const updated = await prisma.hotel.update({
    where: { id: numericId },
    data: {
      name: body.name,
      address: body.address,
      city: body.city,
      locationId: body.locationId ? Number(body.locationId) : null,
      price: body.price ? Number(body.price) : null,
      contact: body.contact,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const numericId = Number(id);

  if (isNaN(numericId)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  await prisma.hotel.delete({
    where: { id: numericId },
  });

  return NextResponse.json({ success: true });
}

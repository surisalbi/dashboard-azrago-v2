// app/api/rentalcar/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);

  if (isNaN(num)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const car = await prisma.rentalcar.findUnique({
    where: { id: num },
    include: { locations: true },
  });

  if (!car) return NextResponse.json({ error: 'Not Found' }, { status: 404 });

  return NextResponse.json(car);
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);

  if (isNaN(num)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const body = await req.json();

  const updated = await prisma.rentalcar.update({
    where: { id: num },
    data: {
      brand: body.brand,
      model: body.model,
      city: body.city,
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

  await prisma.rentalcar.delete({
    where: { id: num },
  });

  return NextResponse.json({ success: true });
}

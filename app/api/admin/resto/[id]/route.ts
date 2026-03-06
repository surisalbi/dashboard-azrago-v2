// app/api/resto/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const numericId = Number(id);

  if (isNaN(numericId)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const resto = await prisma.resto.findUnique({
    where: { id: numericId },
    include: { locations: true },
  });

  if (!resto) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json(resto);
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const numericId = Number(id);

  if (isNaN(numericId)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const body = await req.json();

  const updated = await prisma.resto.update({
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

  if (isNaN(numericId)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  await prisma.resto.delete({ where: { id: numericId } });

  return NextResponse.json({ success: true });
}

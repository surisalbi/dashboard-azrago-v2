import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);

  if (isNaN(num)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const data = await prisma.touristspot.findUnique({
    where: { id: num },
    include: { locations: true },
  });

  if (!data) return NextResponse.json({ error: 'Not Found' }, { status: 404 });

  return NextResponse.json(data);
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);
  const body = await req.json();

  const updated = await prisma.touristspot.update({
    where: { id: num },
    data: {
      name: body.name,
      address: body.address,
      city: body.city,
      ticket: Number(body.ticket),
      contact: body.contact,
      locationId: body.locationId ? Number(body.locationId) : null,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const num = Number(id);

  await prisma.touristspot.delete({
    where: { id: num },
  });

  return NextResponse.json({ success: true });
}

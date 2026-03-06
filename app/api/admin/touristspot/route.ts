// app/api/admin/touristspot/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const loc = searchParams.get('loc');

  if (loc && loc !== 'Semua Lokasi') {
    const data = await prisma.touristspot.findMany({
      where: { locations: { name: loc } },
      include: { locations: true },
      orderBy: { id: 'desc' },
    });

    return NextResponse.json(data);
  }

  const data = await prisma.touristspot.findMany({
    include: { locations: true },
    orderBy: { id: 'desc' },
  });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();

  const created = await prisma.touristspot.create({
    data: {
      name: body.name,
      address: body.address,
      city: body.city,
      locationId: body.locationId ? Number(body.locationId) : null,
      ticket: body.ticket ? Number(body.ticket) : null,
      contact: body.contact,
    },
  });

  return NextResponse.json(created);
}

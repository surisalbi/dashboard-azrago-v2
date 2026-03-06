// app/api/bus/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const loc = searchParams.get('loc');

  if (loc && loc !== 'Semua Lokasi') {
    const buses = await prisma.bus.findMany({
      where: { locations: { name: loc } },
      include: { locations: true },
      orderBy: { id: 'desc' },
    });

    return NextResponse.json(buses);
  }

  const buses = await prisma.bus.findMany({
    include: { locations: true },
    orderBy: { id: 'desc' },
  });

  return NextResponse.json(buses);
}

export async function POST(req: Request) {
  const body = await req.json();

  const created = await prisma.bus.create({
    data: {
      provider: body.provider,
      city: body.city,
      seatCount: body.seatCount ? Number(body.seatCount) : null,
      locationId: body.locationId ? Number(body.locationId) : null,
      pricePerDay: body.pricePerDay ? Number(body.pricePerDay) : null,
      contact: body.contact,
    },
  });

  return NextResponse.json(created);
}

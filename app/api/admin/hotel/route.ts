import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/hotel?loc=Jakarta
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const loc = searchParams.get('loc');

  if (loc && loc !== 'Semua Lokasi') {
    const hotels = await prisma.hotel.findMany({
      where: {
        locations: {
          name: loc,
        },
      },
      include: { locations: true },
      orderBy: { id: 'desc' },
    });

    return NextResponse.json(hotels);
  }

  const hotels = await prisma.hotel.findMany({
    include: { locations: true },
    orderBy: { id: 'desc' },
  });

  return NextResponse.json(hotels);
}

// POST CREATE HOTEL
export async function POST(req: Request) {
  const data = await req.json();

  const created = await prisma.hotel.create({
    data: {
      name: data.name,
      address: data.address,
      city: data.city,
      locationId: data.locationId ? Number(data.locationId) : null,
      price: data.price ? Number(data.price) : null,
      contact: data.contact,
    },
  });

  return NextResponse.json(created);
}

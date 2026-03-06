// app/api/rentalcar/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const loc = searchParams.get('loc');

  if (loc && loc !== 'Semua Lokasi') {
    const cars = await prisma.rentalcar.findMany({
      where: { locations: { name: loc } },
      include: { locations: true },
      orderBy: { id: 'desc' },
    });

    return NextResponse.json(cars);
  }

  const cars = await prisma.rentalcar.findMany({
    include: { locations: true },
    orderBy: { id: 'desc' },
  });

  return NextResponse.json(cars);
}

export async function POST(req: Request) {
  const body = await req.json();

  const created = await prisma.rentalcar.create({
    data: {
      brand: body.brand,
      model: body.model,
      city: body.city,
      locationId: body.locationId ? Number(body.locationId) : null,
      pricePerDay: body.pricePerDay ? Number(body.pricePerDay) : null,
      contact: body.contact,
    },
  });

  return NextResponse.json(created);
}

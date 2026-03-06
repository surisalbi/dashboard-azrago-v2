// app/api/admin/resto/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const loc = searchParams.get('loc');

  if (loc && loc !== 'Semua Lokasi') {
    const restos = await prisma.resto.findMany({
      where: { locations: { name: loc } },
      include: { locations: true },
      orderBy: { id: 'desc' },
    });
    return NextResponse.json(restos);
  }

  const restos = await prisma.resto.findMany({
    include: { locations: true },
    orderBy: { id: 'desc' },
  });
  return NextResponse.json(restos);
}

export async function POST(req: Request) {
  const body = await req.json();
  const created = await prisma.resto.create({
    data: {
      name: body.name,
      address: body.address,
      city: body.city,
      locationId: body.locationId ? Number(body.locationId) : null,
      price: body.price ? Number(body.price) : null,
      contact: body.contact,
    },
  });
  return NextResponse.json(created);
}

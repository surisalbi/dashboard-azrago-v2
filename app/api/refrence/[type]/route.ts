// app/api/reference/[type]/route.ts

import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request, { params }: { params: Promise<{ type: string }> }) {
  try {
    const type = (await params).type.toLowerCase();

    let data: any[] = [];

    switch (type) {
      case 'hotel':
        data = await prisma.hotel.findMany({
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
            price: true,
          },
          orderBy: { name: 'asc' },
        });
        break;

      case 'transport':
        // Combine bus and rental car
        const buses = await prisma.bus.findMany({
          select: {
            id: true,
            provider: true,
            city: true,
            seatCount: true,
            pricePerDay: true,
          },
          orderBy: { provider: 'asc' },
        });

        const rentalCars = await prisma.rentalcar.findMany({
          select: {
            id: true,
            brand: true,
            model: true,
            city: true,
            pricePerDay: true,
          },
          orderBy: { brand: 'asc' },
        });

        // Map to common format
        data = [
          ...buses.map((b: any) => ({
            id: b.id,
            name: `Bus - ${b.provider} (${b.seatCount || 0} seats)`,
            provider: b.provider,
            type: 'bus',
          })),
          ...rentalCars.map((c: any) => ({
            id: c.id,
            name: `Car - ${c.brand} ${c.model}`,
            brand: c.brand,
            model: c.model,
            type: 'rentalcar',
          })),
        ];
        break;

      case 'resto':
        data = await prisma.resto.findMany({
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
            price: true,
          },
          orderBy: { name: 'asc' },
        });
        break;

      case 'tourist_spot':
        data = await prisma.touristspot.findMany({
          select: {
            id: true,
            name: true,
            city: true,
            ticket: true,
          },
          orderBy: { name: 'asc' },
        });
        break;

      case 'attraction':
        data = await prisma.attractionticket.findMany({
          select: {
            id: true,
            name: true,
            location: true,
            price: true,
          },
          orderBy: { name: 'asc' },
        });
        break;

      default:
        return NextResponse.json({ message: 'Invalid reference type' }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('[REFERENCE_GET_ERROR]', error);
    return NextResponse.json(
      {
        message: 'Failed to fetch references',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// app/api/consultant/costing/vendor-relationships/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { inquiryId, relationships } = await request.json();

    if (!inquiryId) {
      return NextResponse.json(
        { success: false, message: 'Inquiry ID diperlukan' },
        { status: 400 }
      );
    }

    // Hapus relationships lama
    await Promise.all([
      prisma.inquiryBus.deleteMany({ where: { inquiryId } }),
      prisma.inquiryHotel.deleteMany({ where: { inquiryId } }),
      prisma.inquiryResto.deleteMany({ where: { inquiryId } }),
      prisma.inquiryTouristSpot.deleteMany({ where: { inquiryId } }),
      prisma.inquiryRentalCar.deleteMany({ where: { inquiryId } }),
    ]);

    // Buat relationships baru
    const createPromises = [];

    if (relationships.bus && relationships.bus.length > 0) {
      createPromises.push(
        prisma.inquiryBus.createMany({
          data: relationships.bus.map((bus: any) => ({
            inquiryId,
            busId: bus.id,
          })),
        })
      );
    }

    if (relationships.hotel && relationships.hotel.length > 0) {
      createPromises.push(
        prisma.inquiryHotel.createMany({
          data: relationships.hotel.map((hotel: any) => ({
            inquiryId,
            hotelId: hotel.id,
          })),
        })
      );
    }

    if (relationships.resto && relationships.resto.length > 0) {
      createPromises.push(
        prisma.inquiryResto.createMany({
          data: relationships.resto.map((resto: any) => ({
            inquiryId,
            restoId: resto.id,
          })),
        })
      );
    }

    if (relationships.touristspot && relationships.touristspot.length > 0) {
      createPromises.push(
        prisma.inquiryTouristSpot.createMany({
          data: relationships.touristspot.map((spot: any) => ({
            inquiryId,
            touristSpotId: spot.id,
          })),
        })
      );
    }

    if (relationships.rentalcar && relationships.rentalcar.length > 0) {
      createPromises.push(
        prisma.inquiryRentalCar.createMany({
          data: relationships.rentalcar.map((car: any) => ({
            inquiryId,
            rentalCarId: car.id,
          })),
        })
      );
    }

    await Promise.all(createPromises);

    return NextResponse.json({
      success: true,
      message: 'Vendor relationships berhasil diperbarui',
    });
  } catch (error) {
    console.error('Error updating vendor relationships:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

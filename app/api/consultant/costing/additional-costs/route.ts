// app/api/consultant/costing/vendor-relationships/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { inquiryId, relationships, isUpdate = false } = body;

    console.log('🔄 Updating vendor relationships:', {
      inquiryId,
      isUpdate,
      busCount: relationships.bus?.length || 0,
      hotelCount: relationships.hotel?.length || 0,
      restoCount: relationships.resto?.length || 0,
      touristSpotCount: relationships.touristspot?.length || 0,
      rentalCarCount: relationships.rentalcar?.length || 0,
    });

    if (!inquiryId) {
      return NextResponse.json(
        { success: false, message: 'Inquiry ID diperlukan' },
        { status: 400 }
      );
    }

    // Hapus relationships lama jika update
    if (isUpdate) {
      await prisma.inquiryBus.deleteMany({ where: { inquiryId } });
      await prisma.inquiryHotel.deleteMany({ where: { inquiryId } });
      await prisma.inquiryResto.deleteMany({ where: { inquiryId } });
      await prisma.inquiryTouristSpot.deleteMany({ where: { inquiryId } });
      await prisma.inquiryRentalCar.deleteMany({ where: { inquiryId } });
      console.log('🗑️ Deleted old vendor relationships');
    }

    // Create new relationships
    const results = [];

    // Buses
    if (relationships.bus && relationships.bus.length > 0) {
      const busRelations = await prisma.inquiryBus.createMany({
        data: relationships.bus.map((bus: any) => ({
          inquiryId,
          busId: bus.id,
        })),
        skipDuplicates: true,
      });
      results.push({ type: 'bus', count: busRelations.count });
    }

    // Hotels
    if (relationships.hotel && relationships.hotel.length > 0) {
      const hotelRelations = await prisma.inquiryHotel.createMany({
        data: relationships.hotel.map((hotel: any) => ({
          inquiryId,
          hotelId: hotel.id,
        })),
        skipDuplicates: true,
      });
      results.push({ type: 'hotel', count: hotelRelations.count });
    }

    // Restos
    if (relationships.resto && relationships.resto.length > 0) {
      const restoRelations = await prisma.inquiryResto.createMany({
        data: relationships.resto.map((resto: any) => ({
          inquiryId,
          restoId: resto.id,
        })),
        skipDuplicates: true,
      });
      results.push({ type: 'resto', count: restoRelations.count });
    }

    // Tourist Spots
    if (relationships.touristspot && relationships.touristspot.length > 0) {
      const touristSpotRelations = await prisma.inquiryTouristSpot.createMany({
        data: relationships.touristspot.map((spot: any) => ({
          inquiryId,
          touristSpotId: spot.id,
        })),
        skipDuplicates: true,
      });
      results.push({ type: 'touristspot', count: touristSpotRelations.count });
    }

    // Rental Cars
    if (relationships.rentalcar && relationships.rentalcar.length > 0) {
      const rentalCarRelations = await prisma.inquiryRentalCar.createMany({
        data: relationships.rentalcar.map((car: any) => ({
          inquiryId,
          rentalCarId: car.id,
        })),
        skipDuplicates: true,
      });
      results.push({ type: 'rentalcar', count: rentalCarRelations.count });
    }

    console.log('✅ Vendor relationships created:', results);

    return NextResponse.json({
      success: true,
      message: 'Vendor relationships updated successfully',
      data: results,
    });
  } catch (error: any) {
    console.error('❌ Error updating vendor relationships:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update vendor relationships',
        error: error.message,
      },
      { status: 500 }
    );
  }
}

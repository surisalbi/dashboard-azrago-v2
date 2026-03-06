import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const inquiryId = (await params)?.id;

    console.log('📦 Fetching costing data for inquiry:', inquiryId);

    // Get inquiry dengan semua vendor relationships DAN invoice assignment
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: {
        lead: {
          select: {
            id: true,
            companyName: true,
            email: true,
            picName: true, // TAMBAHKAN
            location: true,
            contact: true,
            estimatedPax: true,
            estimatedDuration: true,
          },
        },
        busTypes: {
          include: {
            bus: true,
            additionalCosts: {
              where: { isActive: true },
            },
          },
        },
        hotelTypes: {
          include: {
            hotel: true,
            additionalCosts: {
              where: { isActive: true },
            },
          },
        },
        restoTypes: {
          include: {
            resto: true,
            additionalCosts: {
              where: { isActive: true },
            },
          },
        },
        carTypes: {
          include: {
            rentalCar: true,
            additionalCosts: {
              where: { isActive: true },
            },
          },
        },
        touristSpotsTypes: {
          include: {
            touristSpot: true,
            additionalCosts: {
              where: { isActive: true },
            },
          },
        },
        costing: {
          include: {
            items: {
              orderBy: {
                createdAt: 'asc',
              },
            },
            consultant: {
              select: {
                id: true,
                fullname: true,
              },
            },
          },
        },
        invoiceAssignment: {
          select: {
            id: true,
            calculatedGrandTotal: true,
            calculatedPricePerPax: true,
            status: true,
          },
        },
        // TAMBAHKAN untuk melacak pax dan lainnya
        consultantInquiries: {
          include: {
            consultant: {
              select: {
                id: true,
                fullname: true,
              },
            },
          },
        },
      },
    });

    if (!inquiry) {
      console.log('❌ Inquiry not found:', inquiryId);
      return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
    }

    console.log('✅ Inquiry found:', {
      id: inquiry.id,
      picName: inquiry.picName,
      companyName: inquiry.companyName,
      pax: inquiry.pax,
      durationDays: inquiry.durationDays,
      durationNights: inquiry.durationNights,
      buses: inquiry.busTypes.length,
      hotels: inquiry.hotelTypes.length,
      restos: inquiry.restoTypes.length,
      rentalCars: inquiry.carTypes.length,
      touristSpots: inquiry.touristSpotsTypes.length,
    });

    // Debug: Tampilkan semua data vendor
    console.log(
      '🚌 Bus types:',
      inquiry.busTypes.map((bt) => ({
        id: bt.bus.id,
        provider: bt.bus.provider,
        pricePerDay: bt.bus.pricePerDay,
        additionalCosts: bt.additionalCosts.length,
      }))
    );

    console.log(
      '🏨 Hotel types:',
      inquiry.hotelTypes.map((ht) => ({
        id: ht.hotel.id,
        name: ht.hotel.name,
        price: ht.hotel.price,
        additionalCosts: ht.additionalCosts.length,
      }))
    );

    console.log(
      '🍽️ Resto types:',
      inquiry.restoTypes.map((rt) => ({
        id: rt.resto.id,
        name: rt.resto.name,
        price: rt.resto.price,
        additionalCosts: rt.additionalCosts.length,
      }))
    );

    console.log(
      '🚗 Rental car types:',
      inquiry.carTypes.map((ct) => ({
        id: ct.rentalCar.id,
        brand: ct.rentalCar.brand,
        pricePerDay: ct.rentalCar.pricePerDay,
        additionalCosts: ct.additionalCosts.length,
      }))
    );

    console.log(
      '🗺️ Tourist spot types:',
      inquiry.touristSpotsTypes.map((tst) => ({
        id: tst.touristSpot.id,
        name: tst.touristSpot.name,
        ticket: tst.touristSpot.ticket,
        additionalCosts: tst.additionalCosts.length,
      }))
    );

    // Hitung profit
    const sellingPrice = Number(inquiry.invoiceAssignment?.calculatedGrandTotal || 0);
    const totalCost = Number(inquiry.costing?.total || 0);
    const profit = sellingPrice - totalCost;
    const marginPercentage = totalCost > 0 ? (profit / totalCost) * 100 : 0;

    // Format data dengan struktur yang diharapkan frontend
    const formattedData = {
      id: inquiry.id,
      picName: inquiry.picName || inquiry.lead?.picName || '',
      companyName: inquiry.companyName || inquiry.lead?.companyName || '',
      destinations: inquiry.destinations || '',
      pax: inquiry.pax || inquiry.lead?.estimatedPax || 0,
      durationDays: inquiry.durationDays || inquiry.lead?.estimatedDuration || 0,
      durationNights:
        inquiry.durationNights ||
        (inquiry.lead?.estimatedDuration ? Math.max(0, inquiry.lead.estimatedDuration - 1) : 0),
      departureEstimate: inquiry.departureEstimate
        ? new Date(inquiry.departureEstimate).toISOString()
        : '',
      visitType: inquiry.visitType || '',
      activities: inquiry.activities || '',
      budgetPerPerson: inquiry.budgetPerPerson || 0,

      // Buses - pastikan ada nilai default
      buses: inquiry.busTypes.map((bt: any) => ({
        id: bt.bus.id,
        provider: bt.bus.provider || '',
        city: bt.bus.city || '',
        seatCount: bt.bus.seatCount || 0,
        pricePerDay: bt.bus.pricePerDay || 0,
        contact: bt.bus.contact || '',
        additionalCosts: (bt.additionalCosts || []).map((ac: any) => ({
          id: ac.id,
          itemName: ac.itemName || '',
          price: ac.price || 0,
          quantity: ac.quantity || 1,
          unit: ac.unit || 'unit',
          description: ac.description || '',
        })),
      })),

      // Hotels - pastikan ada nilai default
      hotels: inquiry.hotelTypes.map((ht: any) => ({
        id: ht.hotel.id,
        name: ht.hotel.name || '',
        address: ht.hotel.address || '',
        city: ht.hotel.city || '',
        price: ht.hotel.price || 0,
        contact: ht.hotel.contact || '',
        additionalCosts: (ht.additionalCosts || []).map((ac: any) => ({
          id: ac.id,
          itemName: ac.itemName || '',
          price: ac.price || 0,
          quantity: ac.quantity || 1,
          unit: ac.unit || 'unit',
          description: ac.description || '',
        })),
      })),

      // Restos - pastikan ada nilai default
      restos: inquiry.restoTypes.map((rt: any) => ({
        id: rt.resto.id,
        name: rt.resto.name || '',
        address: rt.resto.address || '',
        city: rt.resto.city || '',
        price: rt.resto.price || 0,
        contact: rt.resto.contact || '',
        additionalCosts: (rt.additionalCosts || []).map((ac: any) => ({
          id: ac.id,
          itemName: ac.itemName || '',
          price: ac.price || 0,
          quantity: ac.quantity || 1,
          unit: ac.unit || 'unit',
          description: ac.description || '',
        })),
      })),

      // Rental Cars - pastikan ada nilai default
      rentalCars: inquiry.carTypes.map((ct: any) => ({
        id: ct.rentalCar.id,
        brand: ct.rentalCar.brand || '',
        model: ct.rentalCar.model || '',
        city: ct.rentalCar.city || '',
        pricePerDay: ct.rentalCar.pricePerDay || 0,
        contact: ct.rentalCar.contact || '',
        additionalCosts: (ct.additionalCosts || []).map((ac: any) => ({
          id: ac.id,
          itemName: ac.itemName || '',
          price: ac.price || 0,
          quantity: ac.quantity || 1,
          unit: ac.unit || 'unit',
          description: ac.description || '',
        })),
      })),

      // Tourist Spots - pastikan ada nilai default
      touristSpots: inquiry.touristSpotsTypes.map((tst: any) => ({
        id: tst.touristSpot.id,
        name: tst.touristSpot.name || '',
        city: tst.touristSpot.city || '',
        ticket: tst.touristSpot.ticket || 0,
        contact: tst.touristSpot.contact || '',
        additionalCosts: (tst.additionalCosts || []).map((ac: any) => ({
          id: ac.id,
          itemName: ac.itemName || '',
          price: ac.price || 0,
          quantity: ac.quantity || 1,
          unit: ac.unit || 'unit',
          description: ac.description || '',
        })),
      })),

      // Costing data
      costing: inquiry.costing
        ? {
            id: inquiry.costing.id,
            subtotal: Number(inquiry.costing.subtotal || 0),
            tax: Number(inquiry.costing.tax || 0),
            total: Number(inquiry.costing.total || 0),
            items: inquiry.costing.items.map((item: any) => ({
              id: item.id,
              itemType: item.itemType,
              vendorType: item.vendorType,
              vendorId: item.vendorId,
              title: item.title || '',
              qty: item.qty || 0,
              price: item.price || 0,
              unit: item.unit || 'unit',
              description: item.description || '',
              vendorName: item.vendorName || '',
              vendorContact: item.vendorContact || '',
              additionalCostId: item.additionalCostId,
            })),
            consultant: inquiry.costing.consultant,
            createdAt: inquiry.costing.createdAt,
            updatedAt: inquiry.costing.updatedAt,
          }
        : null,

      // Quotation data
      quotation: inquiry.invoiceAssignment
        ? {
            id: inquiry.invoiceAssignment.id,
            status: inquiry.invoiceAssignment.status,
            grandTotal: Number(inquiry.invoiceAssignment.calculatedGrandTotal || 0),
            pricePerPax: Number(inquiry.invoiceAssignment.calculatedPricePerPax || 0),
          }
        : null,

      // Profit calculation
      sellingPrice: sellingPrice,
      totalCost: totalCost,
      profit: profit,
      marginPercentage: marginPercentage,
    };

    console.log('✅ Data formatted successfully. Vendor counts:', {
      buses: formattedData.buses.length,
      hotels: formattedData.hotels.length,
      restos: formattedData.restos.length,
      rentalCars: formattedData.rentalCars.length,
      touristSpots: formattedData.touristSpots.length,
    });

    return NextResponse.json({
      success: true,
      data: formattedData,
    });
  } catch (error: any) {
    console.error('❌ Error fetching costing data:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch costing data',
        error: error.message,
      },
      { status: 500 }
    );
  }
}

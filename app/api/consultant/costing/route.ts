import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET endpoint (yang sudah ada)
export async function GET() {
  try {
    console.log('✅ Fetching all inquiries with costing data...');

    const dealInquiries = await prisma.inquiry.findMany({
      where: {
        statusInquiry: 'DEAL',
      },
      include: {
        lead: {
          select: {
            id: true,
            companyName: true,
            email: true,
            picName: true,
            location: true,
            contact: true,
          },
        },
        sales: {
          select: {
            id: true,
            fullname: true,
            username: true,
          },
        },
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
        paymentStatus: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    console.log('✅ Found inquiries:', dealInquiries.length);

    const transformedData = dealInquiries.map((inquiry) => {
      const sellingPrice = Number(inquiry.invoiceAssignment?.calculatedGrandTotal || 0);
      const totalCost = Number(inquiry.costing?.total || 0);
      const profit = sellingPrice - totalCost;
      const marginPercentage = totalCost > 0 ? (profit / totalCost) * 100 : 0;

      return {
        id: inquiry.id,
        title: inquiry.visitType || 'Tour Package',
        destination: inquiry.destinations || 'N/A',
        pax: inquiry.pax || 0,
        status: inquiry.statusInquiry,
        createdAt: inquiry.createdAt,
        updatedAt: inquiry.updatedAt,
        customer: {
          name: inquiry.picName,
          company: inquiry.companyName || inquiry.lead?.companyName || 'Personal',
          phone: inquiry.contact,
          email: inquiry.email || inquiry.lead?.email,
        },
        costing: inquiry.costing
          ? {
              id: inquiry.costing.id,
              subtotal: Number(inquiry.costing.subtotal || 0),
              tax: Number(inquiry.costing.tax || 0),
              total: Number(inquiry.costing.total || 0),
              items: inquiry.costing.items.map((item: any) => ({
                id: item.id,
                itemType: item.itemType,
                title: item.title,
                description: item.description,
                qty: item.qty,
                price: item.price,
                unit: item.unit,
                vendorName: item.vendorName,
                vendorContact: item.vendorContact,
              })),
              consultant: inquiry.costing.consultant,
              createdAt: inquiry.costing.createdAt,
              updatedAt: inquiry.costing.updatedAt,
            }
          : null,
        quotation: inquiry.invoiceAssignment
          ? {
              id: inquiry.invoiceAssignment.id,
              status: inquiry.invoiceAssignment.status,
              grandTotal: inquiry.invoiceAssignment.calculatedGrandTotal,
              pricePerPax: inquiry.invoiceAssignment.calculatedPricePerPax,
            }
          : null,
        sellingPrice: sellingPrice,
        totalCost: totalCost,
        profit: profit,
        marginPercentage: marginPercentage,
        inquiryData: {
          id: inquiry.id,
          leadId: inquiry.leadId,
          companyName: inquiry.companyName || inquiry.lead?.companyName,
          picName: inquiry.picName,
          contact: inquiry.contact,
          email: inquiry.email,
          location: inquiry.location,
          visitType: inquiry.visitType,
          destinations: inquiry.destinations,
          pax: inquiry.pax,
          paxType: inquiry.paxType,
          durationDays: inquiry.durationDays,
          durationNights: inquiry.durationNights,
          departureEstimate: inquiry.departureEstimate,
          budgetPerPerson: inquiry.budgetPerPerson,
          activities: inquiry.activities,
          additionalNeeds: inquiry.additionalNeeds,
          statusInquiry: inquiry.statusInquiry,
          statusLeads: inquiry.statusLeads,
          lead: inquiry.lead,
          sales: inquiry.sales,
          costing: inquiry.costing,
          quotation: inquiry.invoiceAssignment,
          paymentStatus: inquiry.paymentStatus,
        },
      };
    });

    return NextResponse.json({
      success: true,
      data: transformedData,
      count: transformedData.length,
    });
  } catch (err) {
    console.error('❌ GET /api/consultant/costing error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Server error',
        message: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// ============ POST endpoint (TAMBAHKAN INI) ============
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { inquiryId, subtotal, tax, total, items, pax, durationDays, durationNights } = body;

    console.log('📨 Received costing data:', {
      inquiryId,
      subtotal,
      tax,
      total,
      itemsCount: items?.length,
    });

    // Validasi input
    if (!inquiryId || !items || items.length === 0) {
      return NextResponse.json({ success: false, message: 'Data tidak lengkap' }, { status: 400 });
    }

    // Validasi inquiry exists
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
    });

    if (!inquiry) {
      return NextResponse.json(
        { success: false, message: 'Inquiry tidak ditemukan' },
        { status: 404 }
      );
    }

    // Update inquiry data (pax, duration)
    await prisma.inquiry.update({
      where: { id: inquiryId },
      data: {
        pax: pax !== undefined ? Number(pax) : undefined,
        durationDays: durationDays !== undefined ? Number(durationDays) : undefined,
        durationNights: durationNights !== undefined ? Number(durationNights) : undefined,
      },
    });

    // Check if costing already exists
    const existingCosting = await prisma.costing.findUnique({
      where: { inquiryId },
      include: { items: true },
    });

    let costing;

    if (existingCosting) {
      // Update existing costing
      console.log('🔄 Updating existing costing:', existingCosting.id);

      // Delete existing items
      await prisma.costingItem.deleteMany({
        where: { costingId: existingCosting.id },
      });

      console.log('🔄 Creating new items for costing. Items count:', items.length);
      console.log(
        '📝 Items detail:',
        JSON.stringify(
          items.map((i: any) => ({ title: i.title, additionalCostId: i.additionalCostId })),
          null,
          2
        )
      );

      // Update costing
      costing = await prisma.costing.update({
        where: { id: existingCosting.id },
        data: {
          subtotal,
          tax,
          total,
          items: {
            create: items.map((item: any) => ({
              itemType: item.itemType,
              vendorType: item.vendorType || null,
              vendorId: item.vendorId || null,
              title: item.title,
              qty: item.qty,
              price: item.price,
              unit: item.unit,
              description: item.description || null,
              additionalCostId: item.additionalCostId || null,
            })),
          },
        },
        include: { items: true },
      });

      console.log('✅ Costing updated successfully:', costing.id);
    } else {
      // Create new costing
      console.log('➕ Creating new costing for inquiry:', inquiryId);

      costing = await prisma.costing.create({
        data: {
          inquiryId,
          subtotal,
          tax,
          total,
          items: {
            create: items.map((item: any) => ({
              itemType: item.itemType,
              vendorType: item.vendorType || null,
              vendorId: item.vendorId || null,
              title: item.title,
              qty: item.qty,
              price: item.price,
              unit: item.unit,
              description: item.description || null,
              additionalCostId: item.additionalCostId || null,
            })),
          },
        },
        include: { items: true },
      });

      console.log('✅ Costing created successfully:', costing.id);
    }

    return NextResponse.json({
      success: true,
      message: existingCosting ? 'Costing berhasil diperbarui' : 'Costing berhasil dibuat',
      data: costing,
    });
  } catch (error) {
    console.error('❌ Error in costing POST API:', error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Terjadi kesalahan server',
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

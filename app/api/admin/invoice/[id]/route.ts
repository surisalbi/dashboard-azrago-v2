// app/api/admin/invoice/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma, Prisma } from '@/lib/prisma'; // Pastikan Prisma di-import
import { calculateCostingTotals, calculatePricePerPax } from '@/lib/invoice-calculations';

// Definisikan tipe menggunakan Prisma.GetPayload
type InvoiceAssignmentWithRelations = Prisma.InvoiceAssignmentGetPayload<{
  include: {
    inquiry: {
      include: {
        lead: {
          select: {
            id: true;
            companyName: true;
            picName: true;
            location: true;
            contact: true;
            email: true;
            estimatedDate: true;
            finalDate: true;
            finalStatus: true;
            visitType: true;
            destination: true;
            estimatedPax: true;
            estimatedDuration: true;
          };
        };
        costing: {
          include: {
            items: {
              include: {
                additionalCost: true;
              };
            };
          };
        } | null;
        paymentStatus: true | null;
        financeReport: true | null;
        consultantInquiries: {
          include: {
            consultant: {
              select: {
                id: true;
                fullname: true;
              };
            };
          };
        };
        payments: {
          include: {
            verifier: {
              select: {
                fullname: true;
              };
            } | null;
          };
        };
        busTypes: {
          include: {
            bus: true;
            additionalCosts: true;
          };
        };
        hotelTypes: {
          include: {
            hotel: true;
            additionalCosts: true;
          };
        };
        carTypes: {
          include: {
            rentalCar: true;
            additionalCosts: true;
          };
        };
        restoTypes: {
          include: {
            resto: true;
            additionalCosts: true;
          };
        };
        touristSpotsTypes: {
          include: {
            touristSpot: true;
            additionalCosts: true;
          };
        };
        additionalCosts: true;
        rundown: {
          include: {
            days: {
              include: {
                items: true;
              };
            };
          };
        } | null;
      };
    };
    consultant: {
      select: {
        id: true;
        fullname: true;
      };
    };
    sales: {
      select: {
        id: true;
        fullname: true;
      };
    };
    admin: {
      select: {
        id: true;
        fullname: true;
      };
    };
  };
}>;

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    if (!id || id === 'undefined' || id === 'null') {
      return NextResponse.json(
        {
          error: 'ID tidak valid',
          receivedId: id,
        },
        { status: 400 }
      );
    }

    // Query dengan type casting
    const invoiceAssignment = (await prisma.invoiceAssignment.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                id: true,
                companyName: true,
                picName: true,
                location: true,
                contact: true,
                email: true,
                estimatedDate: true,
                finalDate: true,
                finalStatus: true,
                visitType: true,
                destination: true,
                estimatedPax: true,
                estimatedDuration: true,
              },
            },
            costing: {
              include: {
                items: {
                  include: {
                    additionalCost: true,
                  },
                },
              },
            },
            paymentStatus: true,
            financeReport: true,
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
            payments: {
              orderBy: {
                paymentDate: 'asc',
              },
              include: {
                verifier: {
                  select: {
                    fullname: true,
                  },
                },
              },
            },
            busTypes: {
              include: {
                bus: true,
                additionalCosts: true,
              },
            },
            hotelTypes: {
              include: {
                hotel: true,
                additionalCosts: true,
              },
            },
            carTypes: {
              include: {
                rentalCar: true,
                additionalCosts: true,
              },
            },
            restoTypes: {
              include: {
                resto: true,
                additionalCosts: true,
              },
            },
            touristSpotsTypes: {
              include: {
                touristSpot: true,
                additionalCosts: true,
              },
            },
            additionalCosts: true,
            rundown: {
              include: {
                days: {
                  include: {
                    items: true,
                  },
                },
              },
            },
          },
        },
        consultant: {
          select: {
            id: true,
            fullname: true,
          },
        },
        sales: {
          select: {
            id: true,
            fullname: true,
          },
        },
        admin: {
          select: {
            id: true,
            fullname: true,
          },
        },
      },
    })) as InvoiceAssignmentWithRelations | null;

    if (!invoiceAssignment) {
      return NextResponse.json(
        {
          error: 'Invoice assignment tidak ditemukan',
          id: id,
        },
        { status: 404 }
      );
    }

    // SEKARANG AMAN - TypeScript tahu invoiceAssignment memiliki inquiry
    const inquiry = invoiceAssignment.inquiry;
    const costingItems = inquiry?.costing?.items || [];

    // Gunakan fungsi standar untuk perhitungan
    let calculatedTotals;
    try {
      calculatedTotals = calculateCostingTotals(costingItems);
    } catch (calcError) {
      throw new Error(
        `Failed to calculate costing totals: ${calcError instanceof Error ? calcError.message : 'Unknown error'}`
      );
    }

    const pax = inquiry?.pax || inquiry?.lead?.estimatedPax || 1;

    // TANPA PEMBULATAN
    let pricePerPax;
    try {
      pricePerPax = calculatePricePerPax(calculatedTotals.grandTotal, pax);
    } catch (calcError) {
      pricePerPax = calculatedTotals.grandTotal / pax;
    }

    const grandTotal = calculatedTotals.grandTotal;

    // Hitung total pembayaran HANYA dari payment yang VERIFIED
    const payments = inquiry?.payments || [];
    const verifiedPayments = payments.filter((p: any) => p.status === 'VERIFIED');
    const totalPaid = verifiedPayments.reduce(
      (sum: number, payment: any) => sum + payment.amount,
      0
    );

    const outstanding = Math.max(0, grandTotal - totalPaid);

    // Format vendor data
    const formattedVendors = {
      buses:
        inquiry?.busTypes?.map((busType: any) => ({
          id: busType.busId,
          provider: busType.bus?.provider || '',
          seatCount: busType.bus?.seatCount || 0,
          pricePerDay: busType.bus?.pricePerDay || 0,
          additionalCosts: busType.additionalCosts || [],
        })) || [],

      hotels:
        inquiry?.hotelTypes?.map((hotelType: any) => ({
          id: hotelType.hotelId,
          name: hotelType.hotel?.name || '',
          address: hotelType.hotel?.address || '',
          price: hotelType.hotel?.price || 0,
          additionalCosts: hotelType.additionalCosts || [],
        })) || [],

      cars:
        inquiry?.carTypes?.map((carType: any) => ({
          id: carType.rentalCarId,
          brand: carType.rentalCar?.brand || '',
          model: carType.rentalCar?.model || '',
          pricePerDay: carType.rentalCar?.pricePerDay || 0,
          additionalCosts: carType.additionalCosts || [],
        })) || [],

      restos:
        inquiry?.restoTypes?.map((restoType: any) => ({
          id: restoType.restoId,
          name: restoType.resto?.name || '',
          address: restoType.resto?.address || '',
          price: restoType.resto?.price || 0,
          additionalCosts: restoType.additionalCosts || [],
        })) || [],

      touristSpots:
        inquiry?.touristSpotsTypes?.map((spotType: any) => ({
          id: spotType.touristSpotId,
          name: spotType.touristSpot?.name || '',
          ticket: spotType.touristSpot?.ticket || 0,
          additionalCosts: spotType.additionalCosts || [],
        })) || [],
    };

    // Format payment history dengan informasi lengkap
    const formattedPayments = payments.map((payment: any) => ({
      id: payment.id,
      description:
        payment.title ||
        (payment.paymentType === 'DP'
          ? 'Pembayaran DP'
          : payment.paymentType === 'PELUNASAN'
            ? 'Pembayaran Pelunasan'
            : payment.paymentType === 'TERMIN'
              ? 'Pembayaran Termin'
              : 'Pembayaran'),
      paymentDate: payment.paymentDate.toISOString(),
      dueDate: payment.dueDate?.toISOString() || null,
      amount: payment.amount,
      status: payment.status,
      paymentMethod: payment.method || 'Transfer Bank',
      referenceNumber: payment.accountNumber || '-',
      bankName: payment.bankName || '-',
      accountName: payment.accountName || '-',
      proofUrl: payment.proofUrl || null,
      receiptUrl: payment.receiptUrl || null,
      notes: payment.notes || null,
      verifiedBy: payment.verifier?.fullname || null,
      verifiedAt: payment.verifiedAt?.toISOString() || null,
      paymentType: payment.paymentType,
      currency: payment.currency || 'IDR',
    }));

    // Format consultant inquiries
    const formattedConsultantInquiries = (inquiry?.consultantInquiries || []).map((ci: any) => ({
      id: ci.id,
      consultant: ci.consultant,
      status: ci.status,
      notes: ci.notes,
      assignedAt: ci.assignedAt.toISOString(),
      updatedAt: ci.updatedAt.toISOString(),
      isComplete: ci.isComplete,
    }));

    // PERBAIKAN: Format rundown dengan type casting yang aman
    let formattedRundown = null;
    if (inquiry?.rundown && Array.isArray(inquiry.rundown)) {
      // Jika rundown adalah array (multiple rundowns)
      const rundown = inquiry.rundown[0]; // Ambil rundown pertama
      if (rundown && 'days' in rundown && Array.isArray(rundown.days)) {
        formattedRundown = {
          id: rundown.id,
          title: rundown.title || null,
          isLocked: rundown.isLocked || false,
          days: rundown.days.map((day: any) => ({
            id: day.id,
            dayNumber: day.dayNumber || 0,
            title: day.title || null,
            date: day.date?.toISOString() || null,
            items: (day.items || []).map((item: any) => ({
              id: item.id,
              time: item.time || null,
              title: item.title || '',
              notes: item.notes || null,
              order: item.order || 0,
              category: item.category || 'FREE_TEXT',
              referenceId: item.referenceId || null,
              referenceType: item.referenceType || null,
            })),
          })),
        };
      }
    } else if (
      inquiry?.rundown &&
      typeof inquiry.rundown === 'object' &&
      'days' in inquiry.rundown
    ) {
      // Jika rundown adalah single object
      const rundown = inquiry.rundown as any;
      if (Array.isArray(rundown.days)) {
        formattedRundown = {
          id: rundown.id,
          title: rundown.title || null,
          isLocked: rundown.isLocked || false,
          days: rundown.days.map((day: any) => ({
            id: day.id,
            dayNumber: day.dayNumber || 0,
            title: day.title || null,
            date: day.date?.toISOString() || null,
            items: (day.items || []).map((item: any) => ({
              id: item.id,
              time: item.time || null,
              title: item.title || '',
              notes: item.notes || null,
              order: item.order || 0,
              category: item.category || 'FREE_TEXT',
              referenceId: item.referenceId || null,
              referenceType: item.referenceType || null,
            })),
          })),
        };
      }
    }

    // Format response
    const formattedResponse = {
      // Invoice assignment base data
      id: invoiceAssignment.id,
      inquiryId: invoiceAssignment.inquiryId,
      status: invoiceAssignment.status,
      notes: invoiceAssignment.notes,
      assignedAt: invoiceAssignment.assignedAt.toISOString(),
      updatedAt: invoiceAssignment.updatedAt.toISOString(),
      isComplete: invoiceAssignment.isComplete,
      calculatedGrandTotal: invoiceAssignment.calculatedGrandTotal,
      calculatedPricePerPax: invoiceAssignment.calculatedPricePerPax,

      // Team members
      consultant: invoiceAssignment.consultant,
      sales: invoiceAssignment.sales,
      admin: invoiceAssignment.admin,

      // Inquiry data
      inquiry: {
        id: inquiry?.id,
        companyName: inquiry?.companyName || inquiry?.lead?.companyName || 'N/A',
        picName: inquiry?.picName || inquiry?.lead?.picName || 'N/A',
        contact: inquiry?.contact || inquiry?.lead?.contact || 'N/A',
        email: inquiry?.email || inquiry?.lead?.email || 'N/A',
        location: inquiry?.location || inquiry?.lead?.location || 'N/A',
        visitType: inquiry?.visitType || inquiry?.lead?.visitType || 'N/A',
        destinations: inquiry?.destinations || inquiry?.lead?.destination || 'N/A',
        pax: inquiry?.pax || inquiry?.lead?.estimatedPax || 1,
        durationDays: inquiry?.durationDays || inquiry?.lead?.estimatedDuration || 1,
        departureEstimate:
          inquiry?.departureEstimate?.toISOString() || inquiry?.lead?.estimatedDate?.toISOString(),
        budgetPerPerson: inquiry?.budgetPerPerson,
        activities: inquiry?.activities,
        additionalNeeds: inquiry?.additionalNeeds,
        statusInquiry: inquiry?.statusInquiry,
        statusLeads: inquiry?.statusLeads,
        internalNotes: inquiry?.internalNotes,
        createdAt: inquiry?.createdAt.toISOString(),
        updatedAt: inquiry?.updatedAt.toISOString(),
      },

      // Lead data
      lead: inquiry?.lead || null,

      // Costing data
      costing: inquiry?.costing
        ? {
            id: inquiry.costing.id,
            subtotal: inquiry.costing.subtotal,
            tax: inquiry.costing.tax,
            total: inquiry.costing.total,
            items: costingItems.map((item: any) => ({
              id: item.id,
              itemType: item.itemType,
              title: item.title,
              description: item.description,
              qty: item.qty,
              price: item.price,
              unit: item.unit,
              vendorName: item.vendorName,
              vendorContact: item.vendorContact,
              additionalCost: item.additionalCost,
            })),
          }
        : null,

      // Financial calculations
      pax,
      pricePerPax,
      estimatedPrice: grandTotal,
      subtotal: calculatedTotals.subtotal,
      additionalFee: calculatedTotals.additionalItemsTotal,

      // Vendor data
      vendors: formattedVendors,
      additionalCosts: inquiry?.additionalCosts || [],

      // Payment data
      payments: formattedPayments,
      paymentStatus: inquiry?.paymentStatus || null,
      financeReport: inquiry?.financeReport || null,

      // Consultant inquiries
      consultantInquiries: formattedConsultantInquiries,

      // Rundown
      rundown: formattedRundown,

      // Calculated totals summary
      calculatedTotals: {
        ...calculatedTotals,
        grandTotal,
        totalPaid,
        outstanding,
      },

      // Payment summary
      paymentSummary: {
        totalPayments: formattedPayments.length,
        verifiedPayments: formattedPayments.filter((p: any) => p.status === 'VERIFIED').length,
        pendingPayments: formattedPayments.filter((p: any) =>
          ['PENDING', 'UPLOADED'].includes(p.status)
        ).length,
        totalPaid,
        outstanding,
        isPaidInFull: outstanding === 0,
      },

      // Additional flags
      hasCostingData: costingItems.length > 0,
      hasAdditionalItems: calculatedTotals.additionalItems.length > 0,
      additionalItemsCount: calculatedTotals.additionalItems.length,
      hasRundown: !!formattedRundown,
      hasVendors: Object.values(formattedVendors).some((arr) => arr.length > 0),
    };

    return NextResponse.json(formattedResponse);
  } catch (error) {
    // More detailed error information
    const errorDetails = {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    };

    return NextResponse.json(
      {
        error: 'Gagal mengambil data invoice',
        message: error instanceof Error ? error.message : 'Unknown error',
        details: process.env.NODE_ENV === 'development' ? errorDetails : undefined,
      },
      { status: 500 }
    );
  }
}

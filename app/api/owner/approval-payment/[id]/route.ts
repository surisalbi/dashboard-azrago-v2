// app/api/owner/approval-payment/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                id: true,
                companyName: true,
                picName: true,
                picPosition: true,
                contact: true,
                email: true,
              },
            },
            sales: {
              select: {
                id: true,
                fullname: true,
                username: true,
                role: true,
              },
            },
            costing: {
              include: {
                consultant: {
                  select: {
                    id: true,
                    fullname: true,
                  },
                },
                items: {
                  select: {
                    id: true,
                    itemType: true,
                    title: true,
                    description: true,
                    qty: true,
                    price: true,
                    unit: true,
                  },
                },
              },
            },
            paymentStatus: true,
            financeReport: true,
            busTypes: {
              include: {
                bus: true,
              },
            },
            hotelTypes: {
              include: {
                hotel: true,
              },
            },
            carTypes: {
              include: {
                rentalCar: true,
              },
            },
            restoTypes: {
              include: {
                resto: true,
              },
            },
            touristSpotsTypes: {
              include: {
                touristSpot: true,
              },
            },
          },
        },
        verifier: {
          select: {
            id: true,
            fullname: true,
            username: true,
            role: true,
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json(
        {
          success: false,
          error: 'Payment not found',
        },
        { status: 404 }
      );
    }

    // Format payment history
    const paymentHistory = await prisma.payment.findMany({
      where: {
        inquiryId: payment.inquiryId,
        NOT: {
          id: payment.id,
        },
      },
      include: {
        verifier: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: {
        paymentDate: 'desc',
      },
    });

    // Format audit log
    const auditLog = await prisma.payment.findMany({
      where: {
        inquiryId: payment.inquiryId,
      },
      select: {
        id: true,
        status: true,
        paymentType: true,
        amount: true,
        verifiedAt: true,
        verifier: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    // Calculate payment summary
    const allPayments = await prisma.payment.findMany({
      where: {
        inquiryId: payment.inquiryId,
        status: 'VERIFIED',
      },
    });

    const totalPaid = allPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const totalAmount = Number(payment.inquiry.costing?.total || 0);
    const remainingAmount = totalAmount - totalPaid;
    const paymentPercentage = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0;

    // Determine next action
    let nextAction = '';
    let nextPaymentType: any = null;
    let suggestedAmount = 0;

    if (payment.paymentType === 'DP') {
      nextAction = 'Menunggu pelunasan';
      nextPaymentType = 'PELUNASAN';
      suggestedAmount = remainingAmount;
    } else if (payment.paymentType === 'TERMIN') {
      nextAction = 'Menunggu termin berikutnya';
      nextPaymentType = 'TERMIN';
      suggestedAmount = remainingAmount;
    }

    // Format response
    const formattedPayment = {
      ...payment,
      summary: {
        totalAmount,
        totalPaid,
        remainingAmount,
        paymentPercentage: Math.round(paymentPercentage),
        nextAction,
        nextPaymentType,
        suggestedAmount,
      },
      history: paymentHistory,
      auditLog: auditLog.map((log) => ({
        ...log,
        action:
          log.status === 'VERIFIED'
            ? 'Verified'
            : log.status === 'REJECTED'
              ? 'Rejected'
              : log.status === 'UPLOADED'
                ? 'Uploaded'
                : 'Pending',
        performedBy: log.verifier?.fullname || 'System',
      })),
      attachments: {
        proof: payment.proofUrl
          ? [{ url: payment.proofUrl, type: 'image', name: 'Bukti Pembayaran' }]
          : [],
        receipt: payment.receiptUrl
          ? [{ url: payment.receiptUrl, type: 'image', name: 'Kwitansi' }]
          : [],
        invoice: payment.inquiry.financeReport
          ? [
              ...(payment.inquiry.financeReport.dpInvoiceUrl
                ? [
                    {
                      url: payment.inquiry.financeReport.dpInvoiceUrl,
                      type: 'pdf',
                      name: 'Invoice DP',
                    },
                  ]
                : []),
              ...(payment.inquiry.financeReport.finalInvoiceUrl
                ? [
                    {
                      url: payment.inquiry.financeReport.finalInvoiceUrl,
                      type: 'pdf',
                      name: 'Invoice Final',
                    },
                  ]
                : []),
            ]
          : [],
      },
    };

    return NextResponse.json({
      success: true,
      data: formattedPayment,
    });
  } catch (error) {
    console.error('[PAYMENT DETAILS ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

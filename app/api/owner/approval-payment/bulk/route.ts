// app/api/owner/approval-payment/bulk/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, paymentIds, adminId, reason, notes } = body;

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Admin ID is required',
        },
        { status: 400 }
      );
    }

    if (!paymentIds || !Array.isArray(paymentIds) || paymentIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Payment IDs are required',
        },
        { status: 400 }
      );
    }

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid action. Must be "approve" or "reject"',
        },
        { status: 400 }
      );
    }

    if (action === 'reject' && !reason) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rejection reason is required',
        },
        { status: 400 }
      );
    }

    // Verify admin exists
    const admin = await prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || admin.role !== 'admin') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid admin credentials',
        },
        { status: 403 }
      );
    }

    // Get all payments to verify they exist and are in UPLOADED status
    const payments = await prisma.payment.findMany({
      where: {
        id: {
          in: paymentIds,
        },
        status: 'UPLOADED',
      },
      include: {
        inquiry: {
          include: {
            paymentStatus: true,
          },
        },
      },
    });

    if (payments.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No payments found in UPLOADED status',
        },
        { status: 404 }
      );
    }

    // Start bulk transaction
    const results = await prisma.$transaction(async (tx) => {
      const updatedPayments = [];
      const now = new Date();

      for (const payment of payments) {
        if (action === 'approve') {
          // Update payment status
          const updatedPayment = await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: 'VERIFIED',
              verifiedBy: adminId,
              verifiedAt: now,
              notes: notes || payment.notes,
            },
          });

          // Update payment status
          if (payment.inquiry.paymentStatus) {
            if (payment.paymentType === 'DP') {
              await tx.paymentStatus.update({
                where: { inquiryId: payment.inquiryId },
                data: {
                  dpPaid: true,
                  approvedOwner: true,
                  updatedAt: now,
                },
              });
            } else if (payment.paymentType === 'PELUNASAN') {
              await tx.paymentStatus.update({
                where: { inquiryId: payment.inquiryId },
                data: {
                  fullyPaid: true,
                  approvedOwner: true,
                  updatedAt: now,
                },
              });
            }
          }

          updatedPayments.push(updatedPayment);
        } else if (action === 'reject') {
          // Reject payment
          const updatedPayment = await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: 'REJECTED',
              verifiedBy: adminId,
              verifiedAt: now,
              notes: `${notes || ''}\n\nAlasan penolakan: ${reason}`.trim(),
            },
          });

          updatedPayments.push(updatedPayment);
        }

        // Create audit log for each payment
        await tx.payment.create({
          data: {
            inquiryId: payment.inquiryId,
            amount: payment.amount,
            paymentType: 'OTHER' as any,
            paymentDate: now,
            status: action === 'approve' ? 'VERIFIED' : 'REJECTED',
            notes: `Payment ${payment.paymentType} ${action === 'approve' ? 'approved' : 'rejected'} in bulk by ${admin.fullname}. ${action === 'reject' ? `Reason: ${reason}. ` : ''}${notes || ''}`,
            verifiedBy: adminId,
            verifiedAt: now,
            title: `${action === 'approve' ? 'Approval' : 'Rejection'} - ${payment.title || payment.paymentType}`,
            currency: payment.currency,
            method: 'SYSTEM',
          },
        });
      }

      return updatedPayments;
    });

    // Calculate summary
    const summary = {
      totalProcessed: results.length,
      totalAmount: results.reduce((sum, p) => sum + p.amount, 0),
      successCount: results.length,
      failedCount: paymentIds.length - results.length,
      action,
      timestamp: new Date(),
    };

    // TODO: Send bulk notifications
    // await sendBulkNotification(...);

    return NextResponse.json({
      success: true,
      message: `Successfully ${action === 'approve' ? 'approved' : 'rejected'} ${results.length} payments`,
      data: {
        results,
        summary,
      },
    });
  } catch (error) {
    console.error('[BULK PAYMENT ACTION ERROR]', error);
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

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ inquiryId: string; paymentId: string }> } // params is a Promise!
) {
  try {
    // AWAIT the params promise!
    const { inquiryId, paymentId } = await params;

    console.log('[PATCH] Payment:', { inquiryId, paymentId });

    const body = await request.json();
    console.log('[PATCH] Body:', body);

    // Validasi
    if (!inquiryId || !paymentId) {
      return NextResponse.json({ error: 'inquiryId and paymentId are required' }, { status: 400 });
    }

    // Cek apakah payment ada
    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        inquiryId: inquiryId,
      },
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    console.log('Payment found');

    // Validasi status
    const validStatuses = ['PENDING', 'UPLOADED', 'VERIFIED', 'REJECTED', 'CANCELLED'];
    if (body.status && !validStatuses.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 });
    }

    console.log('Status:', body.status);

    // Siapkan data update
    const updateData: any = {
      status: body.status || payment.status,
    };

    // Handle verifiedBy - convert to integer if provided
    if (body.verifiedBy) {
      updateData.verifiedBy = parseInt(body.verifiedBy, 10);
      updateData.verifiedAt = new Date();

      // Generate receipt URL jika diverifikasi
      if (body.status === 'VERIFIED') {
        updateData.receiptUrl = `/receipts/${paymentId}.pdf`;
      }
    }

    // Handle fields lainnya
    if (body.title !== undefined) updateData.title = body.title;
    if (body.amount !== undefined) updateData.amount = parseFloat(body.amount);
    if (body.paymentType !== undefined) updateData.paymentType = body.paymentType;
    if (body.paymentDate) updateData.paymentDate = new Date(body.paymentDate);
    if (body.dueDate) updateData.dueDate = new Date(body.dueDate);
    if (body.proofUrl !== undefined) updateData.proofUrl = body.proofUrl;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.bankName !== undefined) updateData.bankName = body.bankName;
    if (body.accountName !== undefined) updateData.accountName = body.accountName;
    if (body.accountNumber !== undefined) updateData.accountNumber = body.accountNumber;

    console.log('Updating payment...');

    // Update payment
    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: updateData,
      include: {
        inquiry: {
          select: {
            id: true,
            companyName: true,
          },
        },
      },
    });

    console.log('Payment updated');

    // Convert dates for JSON response
    const responseData = {
      ...updated,
      paymentDate: updated.paymentDate.toISOString(),
      dueDate: updated.dueDate?.toISOString() || null,
      verifiedAt: updated.verifiedAt?.toISOString() || null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };

    return NextResponse.json(responseData);
  } catch (error: any) {
    console.error('[PATCH ERROR]', error);
    return NextResponse.json(
      {
        error: 'Failed to update payment',
        message: error.message,
        code: error.code || 'UNKNOWN_ERROR',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ inquiryId: string; paymentId: string }> }
) {
  try {
    // AWAIT the params promise!
    const { inquiryId, paymentId } = await params;

    console.log('[DELETE] Payment:', { inquiryId, paymentId });

    // Validasi
    if (!inquiryId || !paymentId) {
      return NextResponse.json({ error: 'inquiryId and paymentId are required' }, { status: 400 });
    }

    // Cek apakah payment ada
    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        inquiryId: inquiryId,
      },
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    // Delete payment
    await prisma.payment.delete({
      where: { id: paymentId },
    });

    console.log('Payment deleted');

    return NextResponse.json({
      success: true,
      message: 'Payment deleted successfully',
      deletedId: paymentId,
    });
  } catch (error: any) {
    console.error('[DELETE ERROR]', error);
    return NextResponse.json(
      {
        error: 'Failed to delete payment',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

// app/api/admin/invoice/status/[invoiceId]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { pusherServer } from '@/utils/pusher';

{
  /*
// ========== PATCH: Update Invoice Status ==========
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  try {
    // ========== 1. AWAIT PARAMS ==========
    const { invoiceId } = await params;

    // ========== 2. CHECK SESSION ==========
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized: Please login first',
        },
        { status: 401 }
      );
    }

    // ========== 3. CHECK ROLE ==========
    const userRole = session.user?.role?.toUpperCase()?.trim();

    if (userRole !== 'ADMIN') {
      const userWithRole = await prisma.user.findFirst({
        where: {
          OR: [{ username: session.user?.username }, { id: parseInt(session.user?.id || '0') }],
        },
        select: { role: true, username: true, fullname: true },
      });

      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized: Admin access required',
          yourRole: userRole,
          databaseRole: userWithRole?.role,
          requiredRole: 'ADMIN',
        },
        { status: 403 }
      );
    }

    // ========== 4. VALIDATE INVOICE ID ==========
    if (!invoiceId || invoiceId === 'undefined') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invoice ID is required',
          receivedInvoiceId: invoiceId,
        },
        { status: 400 }
      );
    }

    // ========== 5. PARSE REQUEST BODY ==========
    let requestBody;
    try {
      requestBody = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid JSON request body',
        },
        { status: 400 }
      );
    }

    const { status: newStatus } = requestBody;

    if (!newStatus) {
      return NextResponse.json(
        {
          success: false,
          message: 'Status field is required',
        },
        { status: 400 }
      );
    }

    // ========== 6. VALIDATE STATUS ==========

    const validStatuses = ['SENT', 'ONPROGRESS', 'DONE', 'CANCELLED'];
    if (!validStatuses.includes(newStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
          validStatuses,
          receivedStatus: newStatus,
        },
        { status: 400 }
      );
    }

    // ========== 7. CHECK IF INVOICE EXISTS ==========
    const existingInvoice = await prisma.invoiceAssignment.findUnique({
      where: {
        id: invoiceId,
      },
      select: {
        id: true,
        inquiryId: true,
        status: true,
        consultantId: true,
        salesId: true,
        adminId: true,
      },
    });

    if (!existingInvoice) {
      const sampleInvoices = await prisma.invoiceAssignment.findMany({
        select: { id: true, inquiryId: true, status: true },
        take: 5,
        orderBy: { assignedAt: 'desc' },
      });

      return NextResponse.json(
        {
          success: false,
          message: `Invoice not found with ID: ${invoiceId}`,
          providedId: invoiceId,
          sampleInvoices,
          totalInvoices: await prisma.invoiceAssignment.count(),
        },
        { status: 404 }
      );
    }

    // ========== 8. UPDATE INVOICE STATUS ==========
    const updatedInvoice = await prisma.invoiceAssignment.update({
      where: {
        id: invoiceId,
      },
      data: {
        status: newStatus,
        updatedAt: new Date(),
      },
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                companyName: true,
                picName: true,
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
    });

    // ========== 9. TRIGGER PUSHER EVENT ==========
    try {
      const pusherPayload = {
        invoiceId: updatedInvoice.id,
        newStatus: updatedInvoice.status,
        updatedBy: session.user?.username || session.user?.fullname || 'Admin',
        timestamp: new Date().toISOString(),
        invoice: {
          id: updatedInvoice.id,
          status: updatedInvoice.status,
          inquiryId: updatedInvoice.inquiryId,
          companyName: updatedInvoice.inquiry.lead?.companyName,
          picName: updatedInvoice.inquiry.lead?.picName,
          consultant: updatedInvoice.consultant?.fullname,
          sales: updatedInvoice.sales?.fullname,
          admin: updatedInvoice.admin?.fullname,
        },
      };
      await pusherServer.trigger('invoice-updates', 'invoice-status-updated', pusherPayload);
    } catch (pusherError) {}

    // ========== 10. RETURN SUCCESS RESPONSE ==========
    return NextResponse.json(
      {
        success: true,
        message: 'Invoice status updated successfully',
        data: {
          invoice: {
            id: updatedInvoice.id,
            status: updatedInvoice.status,
            inquiryId: updatedInvoice.inquiryId,
            updatedAt: updatedInvoice.updatedAt,
          },
        },
        debug:
          process.env.NODE_ENV === 'development'
            ? {
                oldStatus: existingInvoice.status,
                requestedStatus: newStatus,
                user: session.user?.username || session.user?.id,
                timestamp: new Date().toISOString(),
              }
            : undefined,
      },
      { status: 200 }
    );
  } catch (error: any) {
    // Handle specific Prisma errors
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invoice not found in database',
        },
        { status: 404 }
      );
    }

    if (error.code === 'P2003') {
      return NextResponse.json(
        {
          success: false,
          message: 'Database constraint error',
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
        code: error.code,
      },
      { status: 500 }
    );
  }
}

// ========== GET: Get Invoice Status (for debugging) ==========
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  try {
    const { invoiceId } = await params;
    console.log('Params invoiceId:', invoiceId);

    const invoice = await prisma.invoiceAssignment.findUnique({
      where: { id: invoiceId },
      select: {
        id: true,
        inquiryId: true,
        status: true,
        assignedAt: true,
        updatedAt: true,
        inquiry: {
          select: {
            lead: {
              select: {
                companyName: true,
                picName: true,
              },
            },
          },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invoice not found',
          providedId: invoiceId,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Server error',
      },
      { status: 500 }
    );
  }
}
*/
}

// ========== PATCH: Update Invoice Status ==========
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  try {
    // ========== 1. AWAIT PARAMS ==========
    const { invoiceId } = await params;

    // ========== 2. CHECK SESSION ==========
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized: Please login first',
        },
        { status: 401 }
      );
    }

    // ========== 3. CHECK ROLE ==========
    const userRole = session.user.role?.toUpperCase()?.trim();

    if (userRole !== 'ADMIN') {
      const userWithRole = await prisma.user.findFirst({
        where: {
          OR: [{ username: session.user.username }, { id: parseInt(session.user.id || '0') }],
        },
        select: { role: true, username: true, fullname: true },
      });

      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized: Admin access required',
          yourRole: userRole,
          databaseRole: userWithRole?.role,
          requiredRole: 'ADMIN',
        },
        { status: 403 }
      );
    }

    // ========== 4. VALIDATE INVOICE ID ==========
    if (!invoiceId || invoiceId === 'undefined') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invoice ID is required',
          receivedInvoiceId: invoiceId,
        },
        { status: 400 }
      );
    }

    // ========== 5. PARSE REQUEST BODY ==========
    let requestBody;
    try {
      requestBody = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid JSON request body',
        },
        { status: 400 }
      );
    }

    const { status: newStatus } = requestBody;

    if (!newStatus) {
      return NextResponse.json(
        {
          success: false,
          message: 'Status field is required',
        },
        { status: 400 }
      );
    }

    // ========== 6. VALIDATE STATUS ==========
    const validStatuses = [
      'SENT',
      'WAITING_OWNER_APPROVAL',
      'APPROVED_BY_OWNER',
      'ONPROGRESS',
      'DONE',
      'CANCELLED',
    ];
    if (!validStatuses.includes(newStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
          validStatuses,
          receivedStatus: newStatus,
        },
        { status: 400 }
      );
    }

    // ========== 7. CHECK IF INVOICE EXISTS ==========
    const existingInvoice = await prisma.invoiceAssignment.findUnique({
      where: {
        id: invoiceId,
      },
      select: {
        id: true,
        inquiryId: true,
        status: true,
        consultantId: true,
        salesId: true,
        adminId: true,
      },
    });

    if (!existingInvoice) {
      const sampleInvoices = await prisma.invoiceAssignment.findMany({
        select: { id: true, inquiryId: true, status: true },
        take: 5,
        orderBy: { assignedAt: 'desc' },
      });

      return NextResponse.json(
        {
          success: false,
          message: `Invoice not found with ID: ${invoiceId}`,
          providedId: invoiceId,
          sampleInvoices,
          totalInvoices: await prisma.invoiceAssignment.count(),
        },
        { status: 404 }
      );
    }

    // ========== 8. UPDATE INVOICE STATUS ==========
    const updatedInvoice = await prisma.invoiceAssignment.update({
      where: {
        id: invoiceId,
      },
      data: {
        status: newStatus,
        updatedAt: new Date(),
      },
      include: {
        inquiry: {
          include: {
            lead: {
              select: {
                companyName: true,
                picName: true,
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
    });

    // ========== 9. TRIGGER PUSHER EVENT ==========
    try {
      const pusherPayload = {
        invoiceId: updatedInvoice.id,
        newStatus: updatedInvoice.status,
        updatedBy: session.user.fullname || session.user.username || 'Admin',
        timestamp: new Date().toISOString(),
        invoice: {
          id: updatedInvoice.id,
          status: updatedInvoice.status,
          inquiryId: updatedInvoice.inquiryId,
          companyName: updatedInvoice.inquiry.lead?.companyName,
          picName: updatedInvoice.inquiry.lead?.picName,
          consultant: updatedInvoice.consultant?.fullname,
          sales: updatedInvoice.sales?.fullname,
          admin: updatedInvoice.admin?.fullname,
        },
      };
      await pusherServer.trigger('invoice-updates', 'invoice-status-updated', pusherPayload);
    } catch (pusherError) {
      console.error('Pusher error (non-fatal):', pusherError);
    }

    // ========== 10. RETURN SUCCESS RESPONSE ==========
    return NextResponse.json(
      {
        success: true,
        message: 'Invoice status updated successfully',
        data: {
          invoice: {
            id: updatedInvoice.id,
            status: updatedInvoice.status,
            inquiryId: updatedInvoice.inquiryId,
            updatedAt: updatedInvoice.updatedAt,
          },
        },
        debug:
          process.env.NODE_ENV === 'development'
            ? {
                oldStatus: existingInvoice.status,
                requestedStatus: newStatus,
                user: session.user.username,
                timestamp: new Date().toISOString(),
              }
            : undefined,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('PATCH Error:', error);

    // Handle specific Prisma errors
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invoice not found in database',
        },
        { status: 404 }
      );
    }

    if (error.code === 'P2003') {
      return NextResponse.json(
        {
          success: false,
          message: 'Database constraint error',
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
        code: error.code,
      },
      { status: 500 }
    );
  }
}

// ========== GET: Get Invoice Status (for debugging) ==========
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  try {
    const { invoiceId } = await params;

    const invoice = await prisma.invoiceAssignment.findUnique({
      where: { id: invoiceId },
      select: {
        id: true,
        inquiryId: true,
        status: true,
        assignedAt: true,
        updatedAt: true,
        inquiry: {
          select: {
            lead: {
              select: {
                companyName: true,
                picName: true,
              },
            },
          },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invoice not found',
          providedId: invoiceId,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Server error',
      },
      { status: 500 }
    );
  }
}

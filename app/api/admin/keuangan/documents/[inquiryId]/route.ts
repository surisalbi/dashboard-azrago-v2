// app/api/admin/keuangan/documents/[inquiryId]/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

type DocumentResponse = {
  id: string;
  inquiryId: string;
  dpInvoiceUrl?: string | null;
  dpReceiptUrl?: string | null;
  finalInvoiceUrl?: string | null;
  finalReceiptUrl?: string | null;
  uploadedAt?: string;
  updatedAt?: string;
};

export async function GET(req: Request, { params }: { params: Promise<{ inquiryId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    const userRole = session?.user?.role?.toUpperCase();

    if (!session?.user?.id || userRole !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { inquiryId } = await params;

    const financeReport = await prisma.financeReport.findUnique({
      where: { inquiryId },
    });

    const documents: DocumentResponse[] = [];

    if (financeReport) {
      if (financeReport.dpInvoiceUrl) {
        documents.push({
          id: `dp-invoice-${inquiryId}`,
          inquiryId,
          finalInvoiceUrl: financeReport.dpInvoiceUrl,
          updatedAt: financeReport.createdAt.toISOString(),
        });
      }

      if (financeReport.dpReceiptUrl) {
        documents.push({
          id: `dp-receipt-${inquiryId}`,
          inquiryId,
          finalInvoiceUrl: financeReport.dpReceiptUrl,
          uploadedAt: financeReport.createdAt.toISOString(),
        });
      }

      if (financeReport.finalInvoiceUrl) {
        documents.push({
          id: `final-invoice-${inquiryId}`,
          inquiryId,
          finalInvoiceUrl: financeReport.finalInvoiceUrl,
          uploadedAt: financeReport.createdAt.toISOString(),
        });
      }

      if (financeReport.finalReceiptUrl) {
        documents.push({
          id: `final-receipt-${inquiryId}`,
          inquiryId,
          finalReceiptUrl: financeReport.finalReceiptUrl,
          uploadedAt: financeReport.createdAt.toISOString(),
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: documents,
    });
  } catch (error) {
    console.error('GET /api/admin/keuangan/documents/[inquiryId] error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
      },
      { status: 500 }
    );
  }
}

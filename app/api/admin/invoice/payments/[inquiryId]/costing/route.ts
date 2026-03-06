import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ inquiryId: string }> } // params is a Promise!
) {
  try {
    // AWAIT the params promise!
    const { inquiryId } = await params;

    console.log('[COSTING] GET for:', inquiryId);

    const costing = await prisma.costing.findUnique({
      where: { inquiryId: inquiryId },
      include: {
        items: true,
      },
    });

    if (!costing) {
      console.log('[COSTING] Not found, returning empty');
      return NextResponse.json({
        costing: null,
        message: 'Costing not found for this inquiry',
      });
    }

    console.log('[COSTING] Found');

    return NextResponse.json({
      costing: {
        ...costing,
        items: costing.items.map((item: any) => ({
          ...item,
          createdAt: item.createdAt.toISOString(),
          updatedAt: item.updatedAt.toISOString(),
        })),
        createdAt: costing.createdAt.toISOString(),
        updatedAt: costing.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('[COSTING] ERROR:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch costing',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

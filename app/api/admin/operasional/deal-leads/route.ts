import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const leads = await prisma.lead.findMany({
      where: {
        finalStatus: 'DEAL',
      },
      include: {
        inquiries: true,
        user: {
          select: {
            fullname: true,
          },
        },
      },
      orderBy: { finalDate: 'desc' },
    });

    return NextResponse.json(leads);
  } catch (err) {
    console.error('[GET DEAL LEADS ERROR]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

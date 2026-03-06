// app/api/sales/leads/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    console.log('🔍 GET /api/sales/leads called');

    const session = await getServerSession(authOptions);

    console.log('👤 Session:', session);

    if (!session?.user) {
      console.log('❌ Unauthorized - no session');
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 401 }
      );
    }

    const userId = Number(session.user.id);
    console.log('🆔 User ID:', userId);

    const { searchParams } = new URL(req.url);

    if (searchParams.get('forInquiry') === 'true') {
      const leads = await prisma.lead.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          companyName: true,
          picName: true,
          contact: true,
          email: true,
        },
      });

      console.log('📊 Leads for inquiry:', leads.length);

      return NextResponse.json({
        success: true,
        data: leads,
      });
    }

    const leads = await prisma.lead.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    console.log('📊 Total leads found:', leads.length);

    return NextResponse.json({
      success: true,
      data: leads,
    });
  } catch (err: any) {
    console.error('❌ GET leads error:', err);
    return NextResponse.json(
      {
        success: false,
        message: err.message || 'Internal server error',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    console.log('➕ POST /api/sales/leads called');

    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 401 }
      );
    }

    const userId = Number(session.user.id);
    const data = await req.json();

    console.log('📝 Creating lead with data:', data);

    // Validasi minimal
    if (!data.picName || !data.contact) {
      return NextResponse.json(
        {
          success: false,
          message: 'Nama PIC dan kontak wajib diisi',
        },
        { status: 400 }
      );
    }

    // Fungsi helper untuk mengonversi string tanggal ke Date object
    const parseDateField = (dateStr: string | null | undefined): Date | null => {
      if (!dateStr) return null;

      // Jika string kosong, return null
      if (typeof dateStr === 'string' && dateStr.trim() === '') return null;

      try {
        // Coba parse sebagai Date
        const date = new Date(dateStr);

        // Periksa apakah hasil valid
        if (isNaN(date.getTime())) {
          console.warn(`⚠️ Invalid date string: "${dateStr}", returning null`);
          return null;
        }

        return date;
      } catch (error) {
        console.warn(`⚠️ Error parsing date "${dateStr}":`, error);
        return null;
      }
    };

    // Siapkan data untuk Prisma dengan konversi tanggal
    const prismaData = {
      companyName: data.companyName || null,
      picName: data.picName,
      picPosition: data.picPosition || null,
      contact: data.contact,
      email: data.email || null,
      location: data.location || null,
      clientType: data.clientType || null,
      leadSource: data.leadSource || null,
      visitType: data.visitType || null,
      destination: data.destination || null,
      estimatedPax: data.estimatedPax || null,
      estimatedDuration: data.estimatedDuration || null,
      estimatedDate: parseDateField(data.estimatedDate),
      specialRequest: data.specialRequest || null,
      inquiryDate: parseDateField(data.inquiryDate),
      proposalDate: parseDateField(data.proposalDate),
      packageName: data.packageName || null,
      estimatedPrice: data.estimatedPrice || null,
      proposalLink: data.proposalLink || null,
      leadStatus: data.leadStatus || null,
      statusReason: data.statusReason || null,
      lastStatusUpdate: parseDateField(data.lastStatusUpdate),
      internalNotes: data.internalNotes || null,
      nextActionDeadline: parseDateField(data.nextActionDeadline),
      finalStatus: data.finalStatus || null,
      finalReason: data.finalReason || null,
      finalDate: parseDateField(data.finalDate),
    };

    // Debug: lihat data yang sudah diparse
    console.log('📅 Tanggal setelah konversi:');
    console.log('- estimatedDate:', prismaData.estimatedDate?.toISOString());
    console.log('- inquiryDate:', prismaData.inquiryDate?.toISOString());
    console.log('- proposalDate:', prismaData.proposalDate?.toISOString());

    // Generate ID sederhana untuk test
    const leadId = `LEAD-${Date.now()}`;

    const lead = await prisma.lead.create({
      data: {
        id: leadId,
        userId,
        ...prismaData,
      },
    });

    console.log('✅ Lead created:', lead.id);

    return NextResponse.json(
      {
        success: true,
        data: lead,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('❌ POST lead error:', err);
    return NextResponse.json(
      {
        success: false,
        message: err.message || 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// app/api/sales/dashboard/deadlines/route.ts

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id as string);
    const now = new Date();
    const twoWeeksLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    // Fetch upcoming deadlines dari leads
    const upcomingLeads = await prisma.lead.findMany({
      where: {
        userId,
        nextActionDeadline: {
          not: null,
          lte: twoWeeksLater,
        },
        finalStatus: null, // Hanya yang belum selesai
      },
      orderBy: {
        nextActionDeadline: 'asc',
      },
      take: 20,
      select: {
        id: true,
        picName: true,
        companyName: true,
        nextActionDeadline: true,
        internalNotes: true,
        leadStatus: true,
        visitType: true,
        destination: true,
        estimatedPax: true,
      },
    });

    // Fetch inquiry deadlines (estimatedDate yang akan datang)
    const upcomingInquiries = await prisma.inquiry.findMany({
      where: {
        salesId: userId,
        departureEstimate: {
          not: null,
          gte: now,
          lte: twoWeeksLater,
        },
        statusInquiry: { in: ['HOLD', 'DEAL'] },
      },
      orderBy: {
        departureEstimate: 'asc',
      },
      take: 10,
      select: {
        id: true,
        picName: true,
        companyName: true,
        departureEstimate: true,
        visitType: true,
        destinations: true,
        pax: true,
        statusInquiry: true,
      },
    });

    const deadlines: any[] = [];

    // Process lead deadlines
    upcomingLeads.forEach((lead: any) => {
      const deadline = new Date(lead.nextActionDeadline!);
      const diffMs = deadline.getTime() - now.getTime();
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      // Determine priority based on time remaining
      let priority: 'urgent' | 'high' | 'medium' | 'low' = 'medium';
      let priorityLabel = '';

      if (diffHours < 0) {
        priority = 'urgent';
        priorityLabel = 'OVERDUE';
      } else if (diffHours < 6) {
        priority = 'urgent';
        priorityLabel = 'URGENT';
      } else if (diffHours < 24) {
        priority = 'high';
        priorityLabel = 'HIGH';
      } else if (diffDays < 3) {
        priority = 'high';
        priorityLabel = 'HIGH';
      } else if (diffDays < 7) {
        priority = 'medium';
        priorityLabel = 'MEDIUM';
      } else {
        priority = 'low';
        priorityLabel = 'LOW';
      }

      // Format deadline string
      let deadlineStr = '';
      if (diffHours < 0) {
        const overdueDays = Math.abs(diffDays);
        if (overdueDays === 0) {
          deadlineStr = `Terlambat ${Math.abs(diffHours)} jam`;
        } else {
          deadlineStr = `Terlambat ${overdueDays} hari`;
        }
      } else if (diffHours < 1) {
        deadlineStr = `Dalam ${Math.floor(diffMs / 60000)} menit`;
      } else if (diffHours < 24) {
        const time = deadline.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        });
        deadlineStr = `Hari ini, ${time}`;
      } else if (diffDays === 1) {
        const time = deadline.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        });
        deadlineStr = `Besok, ${time}`;
      } else if (diffDays < 7) {
        const dayName = deadline.toLocaleDateString('id-ID', { weekday: 'long' });
        const time = deadline.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        });
        deadlineStr = `${dayName}, ${time}`;
      } else {
        deadlineStr = deadline.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        });
      }

      // Extract task from internal notes or create default
      const taskLines = lead.internalNotes?.split('\n').filter((line: any) => line.trim()) || [];
      const mainTask = taskLines[0] || `Follow up ${lead.visitType || 'lead'}`;

      // Build subtitle with lead details
      const details = [];
      if (lead.destination) details.push(`📍 ${lead.destination}`);
      if (lead.estimatedPax) details.push(`👥 ${lead.estimatedPax} pax`);

      deadlines.push({
        id: `lead-${lead.id}`,
        type: 'lead',
        task: mainTask.substring(0, 80),
        customer: lead.companyName || lead.picName,
        deadline: deadlineStr,
        priority,
        priorityLabel,
        status: lead.leadStatus || 'COLD',
        details: details.join(' • '),
        rawDeadline: deadline,
      });
    });

    // Process inquiry deadlines (upcoming departures)
    upcomingInquiries.forEach((inquiry: any) => {
      const departure = new Date(inquiry.departureEstimate!);
      const diffMs = departure.getTime() - now.getTime();
      const diffDays = Math.floor(diffMs / 86400000);

      // Priority based on departure date
      let priority: 'urgent' | 'high' | 'medium' | 'low' = 'medium';
      let priorityLabel = '';

      if (diffDays < 3) {
        priority = 'urgent';
        priorityLabel = 'URGENT';
      } else if (diffDays < 7) {
        priority = 'high';
        priorityLabel = 'HIGH';
      } else if (diffDays < 14) {
        priority = 'medium';
        priorityLabel = 'MEDIUM';
      } else {
        priority = 'low';
        priorityLabel = 'LOW';
      }

      // Format deadline
      let deadlineStr = '';
      if (diffDays === 0) {
        deadlineStr = 'Hari ini';
      } else if (diffDays === 1) {
        deadlineStr = 'Besok';
      } else if (diffDays < 7) {
        const dayName = departure.toLocaleDateString('id-ID', { weekday: 'long' });
        deadlineStr = `${dayName} (${diffDays} hari lagi)`;
      } else {
        deadlineStr = `${departure.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
        })} (${diffDays} hari lagi)`;
      }

      // Build details
      const details = [];
      if (inquiry.destinations) details.push(`📍 ${inquiry.destinations}`);
      if (inquiry.pax) details.push(`👥 ${inquiry.pax} pax`);

      deadlines.push({
        id: `inquiry-${inquiry.id}`,
        type: 'inquiry',
        task: `🚀 Keberangkatan: ${inquiry.visitType || 'Trip'}`,
        customer: inquiry.companyName || inquiry.picName,
        deadline: deadlineStr,
        priority,
        priorityLabel,
        status: inquiry.statusInquiry,
        details: details.join(' • '),
        rawDeadline: departure,
      });
    });

    // Sort by deadline (most urgent first)
    deadlines.sort((a, b) => {
      const timeA = new Date(a.rawDeadline).getTime();
      const timeB = new Date(b.rawDeadline).getTime();
      return timeA - timeB;
    });

    // Remove rawDeadline and take top 15
    const finalDeadlines = deadlines.slice(0, 15).map(({ rawDeadline, ...deadline }) => deadline);

    return NextResponse.json(finalDeadlines);
  } catch (error) {
    console.error('Deadlines API Error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : '');
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

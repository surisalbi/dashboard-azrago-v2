// app/api/sales/dashboard/activities/route.ts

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

    // Fetch recent leads dengan informasi lebih lengkap
    const recentLeads = await prisma.lead.findMany({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 hari terakhir
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        picName: true,
        companyName: true,
        leadStatus: true,
        finalStatus: true,
        createdAt: true,
        updatedAt: true,
        visitType: true,
        destination: true,
        lastStatusUpdate: true,
      },
    });

    // Fetch recent inquiries dengan informasi lebih lengkap
    const recentInquiries = await prisma.inquiry.findMany({
      where: {
        salesId: userId,
        updatedAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 hari terakhir
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      select: {
        id: true,
        picName: true,
        companyName: true,
        statusLeads: true,
        statusInquiry: true,
        createdAt: true,
        updatedAt: true,
        visitType: true,
        destinations: true,
        pax: true,
        durationDays: true,
      },
    });

    // Fetch recent follow-ups (leads dengan next action deadline dalam 7 hari terakhir yang sudah diupdate)
    const recentFollowUps = await prisma.lead.findMany({
      where: {
        userId,
        lastStatusUpdate: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
        finalStatus: null,
      },
      orderBy: { lastStatusUpdate: 'desc' },
      take: 5,
      select: {
        id: true,
        picName: true,
        companyName: true,
        leadStatus: true,
        lastStatusUpdate: true,
        internalNotes: true,
      },
    });

    const activities: any[] = [];

    // Add leads activities
    recentLeads.forEach((lead: any) => {
      // Determine activity type based on status
      let activityTitle = '';
      let activityType = 'lead';

      if (lead.finalStatus === 'DEAL') {
        activityTitle = `✅ Lead menjadi Deal`;
        activityType = 'deal';
      } else if (lead.leadStatus === 'HOT') {
        activityTitle = `🔥 Lead HOT - ${lead.visitType || 'Trip'}`;
      } else if (lead.leadStatus === 'WARM') {
        activityTitle = `⚡ Lead WARM - ${lead.visitType || 'Trip'}`;
      } else {
        activityTitle = `📋 Lead baru - ${lead.visitType || 'Inquiry'}`;
      }

      activities.push({
        id: `lead-${lead.id}`,
        type: activityType,
        title: activityTitle,
        customer: lead.companyName || lead.picName,
        subtitle: lead.destination ? `📍 ${lead.destination}` : null,
        time: formatTimeAgo(lead.createdAt),
        rawTime: lead.createdAt,
        status: lead.finalStatus || lead.leadStatus || 'COLD',
      });
    });

    // Add inquiries activities
    recentInquiries.forEach((inquiry: any) => {
      let activityTitle = '';
      let activityType = 'inquiry';

      if (inquiry.statusInquiry === 'DEAL') {
        activityTitle = `🎉 Deal Closed - ${inquiry.visitType || 'Trip'}`;
        activityType = 'deal';
      } else if (inquiry.statusInquiry === 'HOLD') {
        activityTitle = `⏸️ Inquiry On Hold - ${inquiry.visitType || 'Trip'}`;
      } else if (inquiry.statusInquiry === 'LOST' || inquiry.statusInquiry === 'EXPIRED') {
        activityTitle = `❌ Inquiry ${inquiry.statusInquiry === 'LOST' ? 'Lost' : 'Expired'} - ${inquiry.visitType || 'Trip'}`;
      } else {
        activityTitle = `📝 Inquiry ${inquiry.visitType || 'Trip'}`;
      }

      const subtitle = [];
      if (inquiry.destinations) subtitle.push(`📍 ${inquiry.destinations}`);
      if (inquiry.pax) subtitle.push(`👥 ${inquiry.pax} pax`);
      if (inquiry.durationDays) subtitle.push(`📅 ${inquiry.durationDays}D`);

      activities.push({
        id: `inquiry-${inquiry.id}`,
        type: activityType,
        title: activityTitle,
        customer: inquiry.companyName || inquiry.picName,
        subtitle: subtitle.length > 0 ? subtitle.join(' • ') : null,
        time: formatTimeAgo(inquiry.updatedAt),
        rawTime: inquiry.updatedAt,
        status: inquiry.statusInquiry === 'DEAL' ? 'DEAL' : inquiry.statusLeads || 'WARM',
      });
    });

    // Add follow-up activities
    recentFollowUps.forEach((lead: any) => {
      const notes = lead.internalNotes?.split('\n')[0] || '';
      activities.push({
        id: `followup-${lead.id}`,
        type: 'followup',
        title: `📞 Follow-up: ${lead.companyName || lead.picName}`,
        customer: lead.picName,
        subtitle: notes ? `💬 ${notes.substring(0, 50)}${notes.length > 50 ? '...' : ''}` : null,
        time: formatTimeAgo(lead.lastStatusUpdate!),
        rawTime: lead.lastStatusUpdate,
        status: lead.leadStatus || 'WARM',
      });
    });

    // Sort by rawTime (most recent first)
    activities.sort((a, b) => {
      const timeA = new Date(a.rawTime).getTime();
      const timeB = new Date(b.rawTime).getTime();
      return timeB - timeA;
    });

    // Remove rawTime before sending response and take top 15
    const finalActivities = activities.slice(0, 15).map(({ rawTime, ...activity }) => activity);

    return NextResponse.json(finalActivities);
  } catch (error) {
    console.error('Activities API Error:', error);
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

function formatTimeAgo(date: Date | string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffMs / (7 * 86400000));

  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit yang lalu`;
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  if (diffWeeks < 4) return `${diffWeeks} minggu yang lalu`;

  // Format lengkap untuk lebih dari 4 minggu
  return past.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: past.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

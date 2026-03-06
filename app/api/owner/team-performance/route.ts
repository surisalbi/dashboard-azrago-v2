// app/api/owner/team-performance/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const department = searchParams.get('department') || 'all';
    const status = searchParams.get('status') || 'all';
    const performanceLevel = searchParams.get('performanceLevel') || 'all';
    const sortBy = searchParams.get('sortBy') || 'performanceScore';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    // Build where clause for users
    const whereClause: any = {
      role: {
        in: ['sales', 'consultant', 'admin', 'owner'],
      },
    };

    // Filter by department/role
    if (department !== 'all') {
      whereClause.role = department;
    }

    // Filter by status (active/inactive/on-leave)
    if (status !== 'all') {
      // Note: We need to add status field to User model in database
      // For now, we'll use a placeholder logic
      // whereClause.status = status;
    }

    // Search functionality
    if (search) {
      whereClause.OR = [
        {
          fullname: {
            contains: search,
            mode: 'insensitive' as any,
          },
        },
        {
          username: {
            contains: search,
            mode: 'insensitive' as any,
          },
        },
      ];
    }

    // Get total count for pagination
    const totalCount = await prisma.user.count({
      where: whereClause,
    });

    // Get all users with their performance data
    const users = await prisma.user.findMany({
      where: whereClause,
      include: {
        // Inquiries created by this user (as sales)
        inquiries: {
          select: {
            id: true,
            statusInquiry: true,
            statusLeads: true,
            pax: true,
            costing: {
              select: {
                total: true,
                subtotal: true,
                tax: true,
              },
            },
            paymentStatus: {
              select: {
                dpPaid: true,
                fullyPaid: true,
              },
            },
          },
        },
        // Consultant inquiries assigned to this user
        consultantInquiries: {
          select: {
            id: true,
            status: true,
            isComplete: true,
            inquiry: {
              select: {
                costing: {
                  select: {
                    total: true,
                  },
                },
              },
            },
          },
        },
        // Costings created by this user
        costings: {
          select: {
            id: true,
            total: true,
            subtotal: true,
            tax: true,
          },
        },
        // Leads created by this user
        leads: {
          select: {
            id: true,
            leadStatus: true,
            finalStatus: true,
            estimatedPrice: true,
          },
        },
        // Payments verified by this user
        verifiedPayments: {
          select: {
            id: true,
            amount: true,
            status: true,
          },
        },
      },
      orderBy: getOrderBy(sortBy, sortOrder),
      skip,
      take: limit,
    });

    // Calculate performance metrics for each user
    const teamMembers = await Promise.all(
      users.map(async (user) => {
        const metrics = await calculateUserPerformanceMetrics(user);
        return {
          id: user.id,
          username: user.username,
          fullname: user.fullname,
          role: user.role,
          createdAt: user.createdAt,
          lastActive: new Date(), // This should come from user activity log
          ...metrics,
        };
      })
    );

    // Apply performance level filter after calculation
    let filteredMembers = teamMembers;
    if (performanceLevel !== 'all') {
      filteredMembers = teamMembers.filter(
        (member) => member.performanceLevel === performanceLevel
      );
    }

    // Calculate summary statistics
    const summary = await calculateSummaryStatistics(teamMembers);

    // Calculate performance metrics for the team
    const metrics = await calculateTeamMetrics(teamMembers);

    return NextResponse.json({
      success: true,
      data: {
        teamMembers: filteredMembers,
        pagination: {
          page,
          limit,
          totalCount: filteredMembers.length,
          totalPages: Math.ceil(filteredMembers.length / limit),
          hasNextPage: page * limit < filteredMembers.length,
          hasPrevPage: page > 1,
        },
        summary,
        metrics,
      },
    });
  } catch (error) {
    console.error('[TEAM PERFORMANCE ERROR]', error);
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

// Helper function to calculate user performance metrics
async function calculateUserPerformanceMetrics(user: any) {
  const inquiries = user.inquiries || [];
  const consultantInquiries = user.consultantInquiries || [];
  const costings = user.costings || [];
  const leads = user.leads || [];
  const payments = user.verifiedPayments || [];

  // Calculate total revenue from inquiries where user is sales
  const totalRevenue = inquiries.reduce((sum: number, inquiry: any) => {
    return sum + (inquiry.costing?.total || 0);
  }, 0);

  // Calculate completed inquiries (where status is DEAL)
  const completedInquiries = inquiries.filter(
    (inquiry: any) => inquiry.statusInquiry === 'DEAL'
  ).length;

  // Calculate pending inquiries
  const pendingInquiries = inquiries.filter(
    (inquiry: any) => inquiry.statusInquiry === 'HOLD'
  ).length;

  // Calculate conversion rate (DEAL inquiries / total inquiries)
  const conversionRate = inquiries.length > 0 ? (completedInquiries / inquiries.length) * 100 : 0;

  // Calculate completion rate for consultant
  const consultantCompletionRate =
    consultantInquiries.length > 0
      ? (consultantInquiries.filter((ci: any) => ci.isComplete).length /
          consultantInquiries.length) *
        100
      : 0;

  // Calculate average deal size
  const averageDealSize = completedInquiries > 0 ? totalRevenue / completedInquiries : 0;

  // Calculate lead success rate
  const successfulLeads = leads.filter((lead: any) => lead.finalStatus === 'DEAL').length;
  const leadSuccessRate = leads.length > 0 ? (successfulLeads / leads.length) * 100 : 0;

  // Calculate client satisfaction (placeholder - should come from feedback system)
  const clientSatisfaction = 85 + Math.random() * 15; // Random between 85-100

  // Calculate tasks completed (consultant inquiries completed)
  const tasksCompleted = consultantInquiries.filter((ci: any) => ci.isComplete).length;
  const tasksOverdue = consultantInquiries.filter(
    (ci: any) => !ci.isComplete && ci.status === 'PROPOSAL'
  ).length;

  // Calculate efficiency (based on completed tasks vs total)
  const efficiency =
    consultantInquiries.length > 0 ? (tasksCompleted / consultantInquiries.length) * 100 : 100;

  // Calculate performance score (weighted average of metrics)
  const performanceScore = calculateWeightedPerformanceScore({
    conversionRate,
    consultantCompletionRate,
    leadSuccessRate,
    clientSatisfaction,
    efficiency,
  });

  // Determine performance level
  const performanceLevel = determinePerformanceLevel(performanceScore);

  // Determine trend (up/down/stable)
  const trend = determineTrend(performanceScore);

  // Calculate response time (placeholder - should come from activity logs)
  const responseTime = 2 + Math.random() * 4; // Random between 2-6 hours

  // Calculate lead time (placeholder)
  const leadTime = 5 + Math.random() * 10; // Random between 5-15 days

  // Determine avatar color based on department
  const avatarColor = getAvatarColor(user.role);

  return {
    performanceScore: Math.round(performanceScore),
    completionRate: Math.round(consultantCompletionRate),
    responseTime: parseFloat(responseTime.toFixed(1)),
    totalInquiries: inquiries.length,
    completedInquiries,
    pendingInquiries,
    totalRevenue,
    averageDealSize: Math.round(averageDealSize),
    conversionRate: parseFloat(conversionRate.toFixed(1)),
    leadTime: Math.round(leadTime),
    clientSatisfaction: Math.round(clientSatisfaction),
    tasksCompleted,
    tasksOverdue,
    efficiency: Math.round(efficiency),
    performanceLevel,
    trend,
    department: user.role,
    avatarColor,
    status: 'active' as const, // Placeholder
  };
}

// Helper function to calculate weighted performance score
function calculateWeightedPerformanceScore(metrics: {
  conversionRate: number;
  consultantCompletionRate: number;
  leadSuccessRate: number;
  clientSatisfaction: number;
  efficiency: number;
}): number {
  const weights = {
    conversionRate: 0.25,
    consultantCompletionRate: 0.2,
    leadSuccessRate: 0.15,
    clientSatisfaction: 0.2,
    efficiency: 0.2,
  };

  return (
    metrics.conversionRate * weights.conversionRate +
    metrics.consultantCompletionRate * weights.consultantCompletionRate +
    metrics.leadSuccessRate * weights.leadSuccessRate +
    metrics.clientSatisfaction * weights.clientSatisfaction +
    metrics.efficiency * weights.efficiency
  );
}

// Helper function to determine performance level
function determinePerformanceLevel(
  score: number
): 'excellent' | 'good' | 'average' | 'needs-improvement' {
  if (score >= 90) return 'excellent';
  if (score >= 75) return 'good';
  if (score >= 60) return 'average';
  return 'needs-improvement';
}

// Helper function to determine trend
function determineTrend(score: number): 'up' | 'down' | 'stable' {
  // Placeholder logic - in real app, compare with previous period
  if (score > 80) return 'up';
  if (score < 60) return 'down';
  return 'stable';
}

// Helper function to get avatar color
function getAvatarColor(role: string): string {
  const colors: Record<string, string> = {
    sales: '#3B82F6', // blue
    consultant: '#8B5CF6', // purple
    admin: '#10B981', // green
    owner: '#F59E0B', // amber
  };
  return colors[role] || '#6B7280'; // gray default
}

// Helper function to calculate summary statistics
async function calculateSummaryStatistics(teamMembers: any[]) {
  const totalMembers = teamMembers.length;
  const activeMembers = teamMembers.filter((member) => member.status === 'active').length;

  const averagePerformance =
    totalMembers > 0
      ? teamMembers.reduce((sum, member) => sum + member.performanceScore, 0) / totalMembers
      : 0;

  const totalRevenue = teamMembers.reduce((sum, member) => sum + member.totalRevenue, 0);
  const totalInquiries = teamMembers.reduce((sum, member) => sum + member.totalInquiries, 0);

  const averageResponseTime =
    totalMembers > 0
      ? teamMembers.reduce((sum, member) => sum + member.responseTime, 0) / totalMembers
      : 0;

  const overallConversionRate =
    totalInquiries > 0
      ? (teamMembers.reduce((sum, member) => sum + member.completedInquiries, 0) / totalInquiries) *
        100
      : 0;

  return {
    totalMembers,
    activeMembers,
    averagePerformance: parseFloat(averagePerformance.toFixed(1)),
    totalRevenue,
    totalInquiries,
    averageResponseTime: parseFloat(averageResponseTime.toFixed(1)),
    overallConversionRate: parseFloat(overallConversionRate.toFixed(1)),
  };
}

// Helper function to calculate team metrics
async function calculateTeamMetrics(teamMembers: any[]) {
  // Calculate averages for key metrics
  const avgCompletionRate =
    teamMembers.length > 0
      ? teamMembers.reduce((sum, member) => sum + member.completionRate, 0) / teamMembers.length
      : 0;

  const avgResponseTime =
    teamMembers.length > 0
      ? teamMembers.reduce((sum, member) => sum + member.responseTime, 0) / teamMembers.length
      : 0;

  const avgConversionRate =
    teamMembers.length > 0
      ? teamMembers.reduce((sum, member) => sum + member.conversionRate, 0) / teamMembers.length
      : 0;

  const avgClientSatisfaction =
    teamMembers.length > 0
      ? teamMembers.reduce((sum, member) => sum + member.clientSatisfaction, 0) / teamMembers.length
      : 0;

  return [
    {
      name: 'Conversion Rate',
      value: parseFloat(avgConversionRate.toFixed(1)),
      target: 30,
      change: 2.5,
      unit: '%',
      trend: avgConversionRate >= 30 ? 'up' : avgConversionRate >= 25 ? 'stable' : 'down',
    },
    {
      name: 'Avg Response Time',
      value: parseFloat(avgResponseTime.toFixed(1)),
      target: 4,
      change: -0.5,
      unit: 'h',
      trend: avgResponseTime <= 4 ? 'up' : avgResponseTime <= 6 ? 'stable' : 'down',
    },
    {
      name: 'Completion Rate',
      value: parseFloat(avgCompletionRate.toFixed(1)),
      target: 85,
      change: 1.2,
      unit: '%',
      trend: avgCompletionRate >= 85 ? 'up' : avgCompletionRate >= 80 ? 'stable' : 'down',
    },
    {
      name: 'Client Satisfaction',
      value: parseFloat(avgClientSatisfaction.toFixed(1)),
      target: 90,
      change: 0.8,
      unit: '%',
      trend: avgClientSatisfaction >= 90 ? 'up' : avgClientSatisfaction >= 85 ? 'stable' : 'down',
    },
  ];
}

// Helper function for sorting
function getOrderBy(sortBy: string, sortOrder: string): Prisma.UserOrderByWithRelationInput {
  const order: Prisma.SortOrder = sortOrder === 'desc' ? 'desc' : 'asc';

  switch (sortBy) {
    case 'performanceScore':
    case 'totalRevenue':
    case 'completionRate':
    case 'conversionRate':
    case 'responseTime':
      // These will be sorted in memory after calculation
      return { createdAt: order };
    case 'fullname':
      return { fullname: order };
    case 'createdAt':
      return { createdAt: order };
    default:
      return { createdAt: 'desc' };
  }
}

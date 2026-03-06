// types/team-performance.ts

export interface TeamMember {
  id: number;
  username: string;
  fullname: string;
  role: string;
  createdAt: Date;
  performanceScore: number;
  completionRate: number;
  responseTime: number;
  totalInquiries: number;
  completedInquiries: number;
  pendingInquiries: number;
  totalRevenue: number;
  averageDealSize: number;
  conversionRate: number;
  leadTime: number;
  clientSatisfaction: number;
  tasksCompleted: number;
  tasksOverdue: number;
  efficiency: number;
  lastActive: Date;
  status: 'active' | 'inactive' | 'on-leave';
  trend: 'up' | 'down' | 'stable';
  performanceLevel: 'excellent' | 'good' | 'average' | 'needs-improvement';
  department: 'sales' | 'consultant' | 'admin' | 'owner';
  avatarColor: string;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  target: number;
  change: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

export interface Summary {
  totalMembers: number;
  activeMembers: number;
  averagePerformance: number;
  totalRevenue: number;
  totalInquiries: number;
  averageResponseTime: number;
  overallConversionRate: number;
}

export interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse {
  success: boolean;
  data: {
    teamMembers: TeamMember[];
    pagination: Pagination;
    summary: Summary;
    metrics: PerformanceMetric[];
  };
}

export interface ExportApiResponse {
  success: boolean;
  data?: any[];
  format?: string;
  message?: string;
  error?: string;
}

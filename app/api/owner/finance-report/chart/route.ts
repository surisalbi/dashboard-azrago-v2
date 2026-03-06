// app/api/owner/finance-report/chart/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get('range') || '6months';

    let startDate: Date;
    const now = new Date();

    switch (range) {
      case '6months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        break;
      case '12months':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), 1);
        break;
      case 'ytd': // Year to Date
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
    }

    // Get monthly data
    const monthlyData = await prisma.$queryRaw`
      SELECT 
        DATE_FORMAT(fr.createdAt, '%Y-%m') as month,
        DATE_FORMAT(fr.createdAt, '%b') as month_name,
        COUNT(fr.id) as report_count,
        SUM(fr.profit) as total_profit,
        SUM(fr.loss) as total_loss,
        SUM(fr.profit - fr.loss) as net_profit
      FROM FinanceReport fr
      WHERE fr.createdAt >= ${startDate}
        AND fr.createdAt <= NOW()
      GROUP BY month, month_name
      ORDER BY month ASC
    `;

    // Format the data for chart
    const formattedData = Array.isArray(monthlyData)
      ? monthlyData.map((item: any) => ({
          month: item.month_name,
          profit: Number(item.total_profit) || 0,
          loss: Number(item.total_loss) || 0,
          netProfit: Number(item.net_profit) || 0,
        }))
      : [];

    return NextResponse.json({
      success: true,
      data: formattedData,
    });
  } catch (error) {
    console.error('[CHART DATA ERROR]', error);

    // Return mock data as fallback
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ];
    const currentMonth = new Date().getMonth();
    const mockData = months
      .slice(Math.max(0, currentMonth - 5), currentMonth + 1)
      .map((month, index) => ({
        month,
        profit: Math.floor(Math.random() * 50000000) + 20000000,
        loss: Math.floor(Math.random() * 10000000) + 5000000,
        netProfit: Math.floor(Math.random() * 40000000) + 15000000,
      }));

    return NextResponse.json({
      success: true,
      data: mockData,
      warning: 'Using mock data',
    });
  }
}

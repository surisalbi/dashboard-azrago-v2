// app/api/owner/dashboard/charts/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get('range') || 'month';

    const now = new Date();
    const months = 6;
    const startDateForRevenue = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
    const startDateForCashflow = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    startDateForCashflow.setHours(0, 0, 0, 0);

    // 1. Fetch all data in parallel
    const [
      allPayments,
      allFinanceReports,
      allUsers,
      allInquiries,
      allAdditionalCosts,
      counts,
    ] = await Promise.all([
      // Verified payments for last 6 months
      prisma.payment.findMany({
        where: {
          status: 'VERIFIED',
          paymentDate: { gte: startDateForRevenue },
        },
        select: { amount: true, paymentDate: true },
      }),
      // Finance reports for last 6 months
      prisma.financeReport.findMany({
        where: { createdAt: { gte: startDateForRevenue } },
        select: { profit: true, loss: true, createdAt: true },
      }),
      // Users for team performance (limit 6)
      prisma.user.findMany({
        where: { role: { in: ['sales', 'consultant'] } },
        select: { id: true, fullname: true, role: true },
        take: 6,
      }),
      // Inquiries for team performance (last 6 months)
      prisma.inquiry.findMany({
        where: { createdAt: { gte: startDateForRevenue } },
        include: { costing: { select: { total: true, consultantId: true } } },
      }),
      // Additional costs for cashflow (last 7 days)
      prisma.additionalCost.findMany({
        where: { createdAt: { gte: startDateForCashflow }, isActive: true },
        select: { price: true, quantity: true, createdAt: true },
      }),
      // Counts for approval status (global counts)
      Promise.all([
        prisma.payment.count({ where: { status: 'UPLOADED' } }),
        prisma.payment.count({ where: { status: 'VERIFIED' } }),
        prisma.payment.count({ where: { status: 'REJECTED' } }),
        prisma.invoiceAssignment.count({ where: { status: 'WAITING_OWNER_APPROVAL' } }),
      ]),
    ]);

    const [pendingPayments, approvedPayments, rejectedPayments, pendingInvoices] = counts;

    // 2. Process Revenue Overview Data
    const monthData = [];
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('id-ID', { month: 'short' });
      const currentMonth = date.getMonth();
      const currentYear = date.getFullYear();

      const revenue = allPayments
        .filter((p) => p.paymentDate.getMonth() === currentMonth && p.paymentDate.getFullYear() === currentYear)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      const netProfit = allFinanceReports
        .filter((r) => r.createdAt.getMonth() === currentMonth && r.createdAt.getFullYear() === currentYear)
        .reduce((sum, r) => sum + (Number(r.profit) - Number(r.loss)), 0);

      monthData.push({
        month: monthName,
        revenue,
        profit: netProfit,
        target: revenue * 1.2,
      });
    }

    // 3. Process Team Performance Data
    const teamData = allUsers.map((user) => {
      const userInquiries = allInquiries.filter(
        (i) => i.salesId === user.id || i.costing?.consultantId === user.id
      );

      const revenue = userInquiries.reduce((sum, inquiry) => sum + Number(inquiry.costing?.total || 0), 0);
      const deals = userInquiries.filter((i) => i.statusInquiry === 'DEAL').length;
      const conversionRate = userInquiries.length > 0 ? (deals / userInquiries.length) * 100 : 0;

      return {
        name: user.fullname,
        role: user.role,
        revenue,
        deals,
        conversionRate: Math.round(conversionRate),
        target: 70,
      };
    });

    // 4. Process Approval Status Data
    const approvalData = [
      { status: 'Pending', count: pendingPayments + pendingInvoices, value: (pendingPayments + pendingInvoices) * 1000000 },
      { status: 'Approved', count: approvedPayments, value: approvedPayments * 1000000 },
      { status: 'Rejected', count: rejectedPayments, value: rejectedPayments * 1000000 },
      { status: 'In Review', count: Math.floor((pendingPayments + pendingInvoices) * 0.3), value: Math.floor((pendingPayments + pendingInvoices) * 0.3) * 1000000 },
    ];

    // 5. Process Cash Flow Data
    const cashFlowData = [];
    let cumulative = 0;
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dateStr = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      const d = date.getDate();
      const m = date.getMonth();
      const y = date.getFullYear();

      const income = allPayments
        .filter((p) => p.paymentDate.getDate() === d && p.paymentDate.getMonth() === m && p.paymentDate.getFullYear() === y)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      const expense = allAdditionalCosts
        .filter((e) => e.createdAt.getDate() === d && e.createdAt.getMonth() === m && e.createdAt.getFullYear() === y)
        .reduce((sum, e) => sum + Number(e.price || 0) * e.quantity, 0);

      const net = income - expense;
      cumulative += net;

      cashFlowData.push({
        date: dateStr,
        income,
        expense,
        net,
        cumulative,
      });
    }

    return NextResponse.json({
      revenue: monthData,
      team: teamData,
      approval: approvalData,
      cashflow: cashFlowData,
    });
  } catch (error) {
    console.error('[OWNER CHARTS ERROR]', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

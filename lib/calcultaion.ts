// lib/calculations.ts

import { prisma } from '@/lib/prisma';

export async function calculateTotalByInquiry(inquiryId: string) {
  try {
    // Hitung total dari AdditionalCost untuk inquiry tertentu
    const additionalCosts = await prisma.additionalCost.findMany({
      where: {
        inquiryId: inquiryId,
        isActive: true,
      },
      select: {
        price: true,
        quantity: true,
      },
    });

    // Hitung total: sum(price * quantity)
    const totalAdditionalCost = additionalCosts.reduce((sum, cost) => {
      return sum + Number(cost.price || 0) * cost.quantity;
    }, 0);

    // Jika ada Costing, ambil juga total dari costing
    const costing = await prisma.costing.findUnique({
      where: { inquiryId },
      select: { total: true },
    });

    const costingTotal = Number(costing?.total || 0);

    // Total keseluruhan = costing total + additional costs
    const overallTotal: number = costingTotal + totalAdditionalCost;

    return {
      additionalCostTotal: totalAdditionalCost,
      costingTotal: costingTotal,
      overallTotal: overallTotal,
    };
  } catch (error) {
    console.error('Error calculating totals:', error);
    throw error;
  }
}

// Untuk mendapatkan total semua AdditionalCost berdasarkan vendor type
export async function getAdditionalCostSummary(inquiryId: string) {
  try {
    const summary = (await prisma.additionalCost.groupBy({
      by: ['vendorType'],
      where: {
        inquiryId: inquiryId,
        isActive: true,
      },
      _sum: {
        price: true,
      },
      _count: {
        id: true,
      },
    })) as any;

    return summary.map((item) => ({
      vendorType: item.vendorType,
      totalPrice: Number(item._sum.price || 0),
      itemCount: item._count.id,
    }));
  } catch (error) {
    console.error('Error getting additional cost summary:', error);
    throw error;
  }
}

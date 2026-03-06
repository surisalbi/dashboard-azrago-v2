// lib/generateInquiryId.ts

import { prisma } from '@/lib/prisma';

export async function generateInquiryId() {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  const datePart = `${y}${m}${d}`;

  const lastInquiry = await prisma.inquiry.findFirst({
    where: {
      id: {
        startsWith: `INQ-${datePart}`,
      },
    },
    orderBy: { createdAt: 'desc' },
    select: { id: true },
  });

  if (!lastInquiry) {
    return `INQ-${datePart}-001`;
  }

  const lastNumber = parseInt(lastInquiry.id.split('-')[2], 10);
  const newNumber = (lastNumber + 1).toString().padStart(3, '0');

  return `INQ-${datePart}-${newNumber}`;
}

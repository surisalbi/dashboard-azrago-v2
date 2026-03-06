// lib/generateLeadId.ts

import { prisma } from '@/lib/prisma';

export async function generateLeadId() {
  const lastLead = await prisma.lead.findFirst({
    orderBy: { createdAt: 'desc' },
    select: { id: true },
  });

  if (!lastLead) {
    return 'PRSPK-001';
  }

  const lastNumber = parseInt(lastLead.id.split('-')[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(3, '0');

  return `PRSPK-${newNumber}`;
}

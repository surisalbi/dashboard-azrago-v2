// lib/rundown-helpers.ts

import { prisma } from '@/lib/prisma';
import {
  RundownCategory,
  Rundown,
  RundownDay,
  RundownItem,
  Inquiry,
  Lead,
  Hotel,
  Bus,
  RentalCar,
  Resto,
  TouristSpot,
  AttractionTicket,
} from '@/types/data';

/**
 * Get full rundown with all relations
 */
export async function getFullRundown(rundownId: string): Promise<
  | (Rundown & {
      inquiry: Inquiry & {
        lead: Lead;
      };
      days: (RundownDay & {
        items: RundownItem[];
      })[];
    })
  | null
> {
  const rundown = await prisma.rundown.findUnique({
    where: { id: rundownId },
    include: {
      inquiry: {
        include: {
          lead: true,
        },
      },
      days: {
        orderBy: { dayNumber: 'asc' },
        include: {
          items: {
            orderBy: [{ order: 'asc' }, { time: 'asc' }],
          },
        },
      },
    },
  });

  // Type assertion sederhana
  return rundown as any;
}

/**
 * Atau gunakan cara ini yang lebih type-safe:
 */
export async function getFullRundown2(rundownId: string) {
  const rundown = await prisma.rundown.findUnique({
    where: { id: rundownId },
    include: {
      inquiry: {
        include: {
          lead: true,
        },
      },
      days: {
        orderBy: { dayNumber: 'asc' },
        include: {
          items: {
            orderBy: [{ order: 'asc' }, { time: 'asc' }],
          },
        },
      },
    },
  });

  // Mengembalikan langsung tanpa type casting kompleks
  return rundown;
}

/**
 * Atau buat interface khusus:
 */
interface FullRundown {
  id: string;
  inquiryId: string;
  title: string;
  notes: string;
  isLocked: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  inquiry: Inquiry & {
    lead: Lead;
  };
  days: Array<{
    id: string;
    rundownId: string;
    dayNumber: number;
    title: string;
    date: Date | string | null;
    createdAt: Date | string;
    updatedAt: Date | string;
    items: RundownItem[];
  }>;
}

export async function getFullRundown3(rundownId: string): Promise<FullRundown | null> {
  const rundown = await prisma.rundown.findUnique({
    where: { id: rundownId },
    include: {
      inquiry: {
        include: {
          lead: true,
        },
      },
      days: {
        orderBy: { dayNumber: 'asc' },
        include: {
          items: {
            orderBy: [{ order: 'asc' }, { time: 'asc' }],
          },
        },
      },
    },
  });

  return rundown as unknown as FullRundown | null;
}

/**
 * Kemudian ubah parameter validateRundownForLock untuk menerima tipe apa saja:
 */
export function validateRundownForLock(
  rundown: any // Ubah ke any untuk fleksibilitas
): {
  valid: boolean;
  error?: string;
} {
  if (!rundown?.days || rundown.days.length === 0) {
    return {
      valid: false,
      error: 'Rundown tidak memiliki hari. Tambahkan minimal 1 hari.',
    };
  }

  const emptyDays = rundown.days.filter((day: any) => !day.items || day.items.length === 0);

  if (emptyDays.length > 0) {
    return {
      valid: false,
      error: `Hari ${emptyDays.map((d: any) => d.dayNumber).join(', ')} masih kosong`,
    };
  }

  return { valid: true };
}

/**
 * Get category icon and label
 */
export function getCategoryInfo(category: RundownCategory): {
  icon: string;
  label: string;
  color: string;
} {
  const categoryMap: Record<RundownCategory, { icon: string; label: string; color: string }> = {
    FREE_TEXT: { icon: '📝', label: 'Free Text', color: 'bg-gray-100 text-gray-700' },
    HOTEL: { icon: '🏨', label: 'Hotel', color: 'bg-blue-100 text-blue-700' },
    TRANSPORT: { icon: '🚌', label: 'Transport', color: 'bg-green-100 text-green-700' },
    RESTO: { icon: '🍽️', label: 'Restaurant', color: 'bg-orange-100 text-orange-700' },
    TOURIST_SPOT: { icon: '🗺️', label: 'Wisata', color: 'bg-purple-100 text-purple-700' },
    ATTRACTION: { icon: '🎢', label: 'Atraksi', color: 'bg-pink-100 text-pink-700' },
  };

  return categoryMap[category] || categoryMap.FREE_TEXT;
}

/**
 * Format time string
 */
export function formatTime(time: string | null): string {
  if (!time) return '-';

  // If already in HH:MM format, return as is
  if (/^\d{2}:\d{2}$/.test(time)) {
    return time;
  }

  // Try to parse and format
  try {
    const date = new Date(`2000-01-01T${time}`);
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return time;
  }
}

/**
 * Format date string
 */
export function formatDate(date: Date | string | null): string {
  if (!date) return '-';

  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '-';
  }
}

/**
 * Get reference details based on type and id
 */
export async function getReferenceDetails(
  referenceType: string | null,
  referenceId: number | null
): Promise<Hotel | Bus | RentalCar | Resto | TouristSpot | AttractionTicket | null> {
  if (!referenceType || !referenceId) return null;

  try {
    switch (referenceType.toLowerCase()) {
      case 'hotel':
        return (await prisma.hotel.findUnique({
          where: { id: referenceId },
          select: { name: true, address: true, contact: true },
        })) as Hotel | null;

      case 'bus':
        return (await prisma.bus.findUnique({
          where: { id: referenceId },
          select: { provider: true, seatCount: true, contact: true },
        })) as Bus | null;

      case 'rentalcar':
        return (await prisma.rentalcar.findUnique({
          where: { id: referenceId },
          select: { brand: true, model: true, contact: true },
        })) as RentalCar | null;

      case 'resto':
        return (await prisma.resto.findUnique({
          where: { id: referenceId },
          select: { name: true, address: true, contact: true },
        })) as Resto | null;

      case 'touristspot':
        return (await prisma.touristspot.findUnique({
          where: { id: referenceId },
          select: { name: true, ticket: true, contact: true },
        })) as TouristSpot | null;

      case 'attractionticket':
        return (await prisma.attractionticket.findUnique({
          where: { id: referenceId },
          select: { name: true, price: true, contact: true },
        })) as AttractionTicket | null;

      default:
        return null;
    }
  } catch (error) {
    console.error('Error fetching reference details:', error);
    return null;
  }
}

/**
 * Calculate total duration statistics
 */
export function calculateRundownStats(
  rundown: Rundown & {
    days: (RundownDay & {
      items: RundownItem[];
    })[];
  }
): {
  totalDays: number;
  totalItems: number;
  categoryCount: Record<RundownCategory, number>;
} {
  const totalDays = rundown.days?.length || 0;
  const totalItems =
    rundown.days?.reduce((sum: number, day) => sum + (day.items?.length || 0), 0) || 0;

  const categoryCount: Record<RundownCategory, number> = {
    FREE_TEXT: 0,
    HOTEL: 0,
    TRANSPORT: 0,
    RESTO: 0,
    TOURIST_SPOT: 0,
    ATTRACTION: 0,
  };

  rundown.days?.forEach((day) => {
    day.items?.forEach((item) => {
      const category = item.category as RundownCategory;
      if (category in categoryCount) {
        categoryCount[category]++;
      }
    });
  });

  return {
    totalDays,
    totalItems,
    categoryCount,
  };
}

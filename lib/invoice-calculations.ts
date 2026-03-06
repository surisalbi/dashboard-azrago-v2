// lib/invoice-calculations.ts

/**
 * Fungsi utama untuk menghitung semua total dari costing items
 * TANPA PAJAK
 */

type VendorKey = 'bus' | 'hotel' | 'resto' | 'touristspot' | 'rentalcar' | 'total';
const isVendorKey = (v: unknown): v is VendorKey =>
  typeof v === 'string' &&
  ['bus', 'hotel', 'resto', 'touristspot', 'rentalcar', 'total'].includes(v);

export const calculateCostingTotals = (costingItems: any[] = []) => {
  // Vendor base costs
  const vendorBaseCosts: Record<VendorKey, number> = {
    bus: 0,
    hotel: 0,
    resto: 0,
    touristspot: 0,
    rentalcar: 0,
    total: 0,
  };

  // Vendor additional costs
  const vendorAdditionalCosts: Record<VendorKey, number> = {
    bus: 0,
    hotel: 0,
    resto: 0,
    touristspot: 0,
    rentalcar: 0,
    total: 0,
  };

  let packageTotal = 0;
  let serviceFee = 0;

  const additionalItems: Array<{
    id: string;
    name: string;
    description: string;
    quantity: number;
    unit: string;
    price: number;
    subtotal: number;
    vendorType?: string;
    vendorId?: number;
    itemType?: string;
  }> = [];

  // Counters
  let vendorBaseCount = 0;
  let vendorAdditionalCount = 0;

  if (costingItems.length > 0) {
    costingItems.forEach((item) => {
      const itemTotal = item.price * item.qty;
      const vendorType = item.vendorType; // keep as unknown/string
      const itemType = item.itemType || '';

      switch (itemType) {
        case 'VENDOR_BASE':
          packageTotal += itemTotal;
          vendorBaseCount++;

          if (isVendorKey(vendorType)) {
            vendorBaseCosts[vendorType] += itemTotal;
            vendorBaseCosts.total += itemTotal;
          }
          break;

        case 'VENDOR_ADDITIONAL':
          vendorAdditionalCount++;

          if (isVendorKey(vendorType)) {
            vendorAdditionalCosts[vendorType] += itemTotal;
            vendorAdditionalCosts.total += itemTotal;
          }

          additionalItems.push({
            id: item.id,
            name: item.title,
            description: item.description || '',
            quantity: item.qty,
            unit: item.unit || 'unit',
            price: item.price,
            subtotal: itemTotal,
            vendorType: typeof vendorType === 'string' ? vendorType : undefined,
            vendorId: item.vendorId,
            itemType: 'VENDOR_ADDITIONAL',
          });
          break;

        case 'SERVICE_FEE':
          serviceFee += itemTotal;
          break;

        case 'OTHER':
          additionalItems.push({
            id: item.id,
            name: item.title,
            description: item.description || '',
            quantity: item.qty,
            unit: item.unit || 'unit',
            price: item.price,
            subtotal: itemTotal,
            itemType: 'OTHER',
          });
          break;
      }
    });
  }

  // Additional items total (hanya untuk items dengan itemType 'OTHER')
  const additionalItemsTotal = additionalItems
    .filter((item) => item.itemType === 'OTHER')
    .reduce((sum, item) => sum + item.subtotal, 0);

  const vendorAdditionalTotal = vendorAdditionalCosts.total;

  // Subtotal = semua komponen
  const subtotal = packageTotal + vendorAdditionalTotal + additionalItemsTotal + serviceFee;

  // No Tax (PPN 0%)
  const tax = 0;

  // Grand total = subtotal
  const grandTotal = subtotal;

  return {
    // Totals
    packageTotal,
    vendorAdditionalTotal,
    additionalItemsTotal,
    serviceFee,
    subtotal,
    tax,
    grandTotal,

    // Vendor Breakdown
    vendorBaseCosts,
    vendorAdditionalCosts,

    // Counts
    vendorBaseCount,
    vendorAdditionalCount,
    totalVendorItems: vendorBaseCount + vendorAdditionalCount,

    // Items
    additionalItems,
    costingItemsCount: costingItems.length,
  };
};

/**
 * Hitung harga per pax TANPA PEMBULATAN
 */
export const calculatePricePerPax = (grandTotal: number, pax: number): number => {
  if (pax <= 0 || grandTotal <= 0) return 0;
  return grandTotal / pax; // TANPA PEMBULATAN
};

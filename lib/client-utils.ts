// lib/client-utils.ts

export const isExistingCostId = (costId: string): boolean => {
  if (costId.startsWith('cl') || costId.startsWith('cm')) {
    return true;
  }

  const numId = parseInt(costId);
  if (!isNaN(numId) && numId > 1000000000000) {
    return false;
  }

  return true;
};

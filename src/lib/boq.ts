export interface BoqLineInput {
  category: string;
  quantity: number;
  unitRate: number;
  isVerified: boolean;
}

export interface BoqTotals {
  directSubtotal: number;
  byCategory: Record<string, number>;
  overheadAmount: number;
  contingencyAmount: number;
  profitAmount: number;
  preTaxTotal: number;
  taxAmount: number;
  grandTotal: number;
  unverifiedCount: number;
}

export function calculateBoqTotals(
  items: BoqLineInput[],
  overheadPct: number,
  contingencyPct: number,
  taxPct: number,
  profitMarginPct: number
): BoqTotals {
  const byCategory: Record<string, number> = {};
  let directSubtotal = 0;
  let unverifiedCount = 0;

  for (const item of items) {
    const lineTotal = Math.max(0, item.quantity) * Math.max(0, item.unitRate);
    directSubtotal += lineTotal;
    byCategory[item.category] = (byCategory[item.category] ?? 0) + lineTotal;
    if (!item.isVerified) unverifiedCount += 1;
  }

  const overheadAmount = directSubtotal * (Math.max(0, overheadPct) / 100);
  const contingencyAmount = directSubtotal * (Math.max(0, contingencyPct) / 100);
  const baseWithOverheads = directSubtotal + overheadAmount + contingencyAmount;
  const profitAmount = baseWithOverheads * (Math.max(0, profitMarginPct) / 100);
  const preTaxTotal = baseWithOverheads + profitAmount;
  const taxAmount = preTaxTotal * (Math.max(0, taxPct) / 100);
  const grandTotal = preTaxTotal + taxAmount;

  return {
    directSubtotal: round2(directSubtotal),
    byCategory: Object.fromEntries(Object.entries(byCategory).map(([k, v]) => [k, round2(v)])),
    overheadAmount: round2(overheadAmount),
    contingencyAmount: round2(contingencyAmount),
    profitAmount: round2(profitAmount),
    preTaxTotal: round2(preTaxTotal),
    taxAmount: round2(taxAmount),
    grandTotal: round2(grandTotal),
    unverifiedCount,
  };
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

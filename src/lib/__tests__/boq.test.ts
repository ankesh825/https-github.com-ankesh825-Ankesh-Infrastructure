import { describe, expect, it } from "vitest";
import { calculateBoqTotals } from "../boq";

describe("BOQ Estimation Engine", () => {
  it("calculates direct subtotal, overheads, contingency, profit, tax, and unverified count accurately", () => {
    const totals = calculateBoqTotals(
      [
        { category: "MATERIAL", quantity: 100, unitRate: 500, isVerified: true },
        { category: "CONTRACTOR", quantity: 50, unitRate: 1000, isVerified: false },
      ],
      10, // overhead 10%
      5,  // contingency 5%
      18, // tax 18%
      10  // profit 10%
    );

    expect(totals.directSubtotal).toBe(100000);
    expect(totals.byCategory.MATERIAL).toBe(50000);
    expect(totals.byCategory.CONTRACTOR).toBe(50000);
    expect(totals.overheadAmount).toBe(10000);
    expect(totals.contingencyAmount).toBe(5000);
    // baseWithOverheads = 115000; profit 10% = 11500; preTax = 126500
    expect(totals.profitAmount).toBe(11500);
    expect(totals.preTaxTotal).toBe(126500);
    // tax 18% of 126500 = 22770
    expect(totals.taxAmount).toBe(22770);
    expect(totals.grandTotal).toBe(149270);
    expect(totals.unverifiedCount).toBe(1);
  });
});

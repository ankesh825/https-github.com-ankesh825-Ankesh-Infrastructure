import { describe, expect, it } from "vitest";
import { computeAccountDelta, validateBalancedJournal } from "../accounting";

describe("Double-Entry General Ledger Accounting", () => {
  it("rejects unbalanced, negative, or single-line journal entries", () => {
    expect(validateBalancedJournal([{ accountId: "a1", debit: 100, credit: 0 }]).valid).toBe(false);
    expect(
      validateBalancedJournal([
        { accountId: "a1", debit: 1000, credit: 0 },
        { accountId: "a2", debit: 0, credit: 900 },
      ]).valid
    ).toBe(false);
    expect(
      validateBalancedJournal([
        { accountId: "a1", debit: -50, credit: 0 },
        { accountId: "a2", debit: 0, credit: -50 },
      ]).valid
    ).toBe(false);
  });

  it("accepts balanced debit/credit entries and computes normal-balance deltas correctly", () => {
    const res = validateBalancedJournal([
      { accountId: "cash", debit: 50000, credit: 0 },
      { accountId: "rev", debit: 0, credit: 50000 },
    ]);
    expect(res.valid).toBe(true);
    expect(res.totalDebit).toBe(50000);
    expect(res.totalCredit).toBe(50000);

    expect(computeAccountDelta("ASSET", 50000, 0)).toBe(50000);
    expect(computeAccountDelta("REVENUE", 0, 50000)).toBe(50000);
    expect(computeAccountDelta("EXPENSE", 12000, 0)).toBe(12000);
    expect(computeAccountDelta("LIABILITY", 0, 12000)).toBe(12000);
  });
});

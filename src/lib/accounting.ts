export interface JournalLineInput {
  accountId: string;
  debit: number;
  credit: number;
}

export function validateBalancedJournal(lines: JournalLineInput[]): {
  valid: boolean;
  totalDebit: number;
  totalCredit: number;
  error?: string;
} {
  if (lines.length < 2) {
    return { valid: false, totalDebit: 0, totalCredit: 0, error: "At least two journal lines (debit and credit) are required." };
  }

  let totalDebit = 0;
  let totalCredit = 0;
  for (const line of lines) {
    if (line.debit < 0 || line.credit < 0) {
      return { valid: false, totalDebit: 0, totalCredit: 0, error: "Negative amounts are not allowed in journal entries." };
    }
    if (line.debit > 0 && line.credit > 0) {
      return { valid: false, totalDebit: 0, totalCredit: 0, error: "A single line cannot have both debit and credit > 0." };
    }
    totalDebit += line.debit;
    totalCredit += line.credit;
  }

  const diff = Math.abs(totalDebit - totalCredit);
  if (totalDebit <= 0 || diff > 0.01) {
    return {
      valid: false,
      totalDebit: Math.round(totalDebit * 100) / 100,
      totalCredit: Math.round(totalCredit * 100) / 100,
      error: `Journal entry is unbalanced (Debits: ${totalDebit.toFixed(2)}, Credits: ${totalCredit.toFixed(2)}).`,
    };
  }

  return {
    valid: true,
    totalDebit: Math.round(totalDebit * 100) / 100,
    totalCredit: Math.round(totalCredit * 100) / 100,
  };
}

export function computeAccountDelta(accountType: string, debit: number, credit: number): number {
  if (accountType === "ASSET" || accountType === "EXPENSE") {
    return debit - credit;
  }
  return credit - debit;
}

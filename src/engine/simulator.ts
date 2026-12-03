import { banks, LPPSA } from "./bankProfiles";
import { loanToInstallment } from "./mortgage";

export interface Inputs {
  name: string;
  net: number;
  debt: number;
  price: number;
  age: number;
  years: number;
  margin: number;
  existingHomes: number;
}

export const money = (amount: number) => "RM " + Math.round(amount).toLocaleString("en-MY");
export const pct = (amount: number) => amount.toFixed(1) + "%";

export function rangeLabel(low: number, high: number, format: (value: number) => string) {
  const first = format(low);
  const last = format(high);
  return first === last ? first : first + " – " + last;
}

export function assess(input: Inputs) {
  if (!Number.isFinite(input.net) || input.net <= 0) throw new Error("Enter a positive net monthly income.");
  if (!Number.isFinite(input.margin) || input.margin <= 0 || input.margin > 100) throw new Error("Choose financing of up to 100% of the purchase price.");
  if (!Number.isInteger(input.years) || input.years < 1 || input.years > 40) throw new Error("Enter a term between 1 and 40 years.");

  const comparisons = banks.map(bank => {
    const publicSector = bank.name === LPPSA;
    const maxYears = publicSector && input.age <= 30 ? 40 : 35;
    const term = Math.max(0, Math.min(input.years, maxYears, (publicSector ? 90 : 70) - input.age));
    const margin = !publicSector && input.existingHomes >= 2 ? Math.min(input.margin, 70) : input.margin;
    const loan = input.price * margin / 100;
    const rate = bank.rate(loan);
    const monthly = term > 0 ? loanToInstallment(loan, rate / 100, term * 12) : null;
    const dsr = monthly === null ? null : (input.debt + monthly) / input.net * 100;
    return { ...bank, term, margin, loan, rate, monthly, dsr,
      limit: publicSector ? "80% of recognised net income" : "Confirm with lender" };
  });
  const available = comparisons.filter(row => row.monthly !== null);
  if (!available.length) throw new Error("No repayment term is available for the age entered under the modelled products.");
  const payments = available.map(row => row.monthly!);
  const low = Math.min(...payments);
  const high = Math.max(...payments);
  const afterDebts = input.net - input.debt;
  return {
    input, comparisons, currentDSR: input.debt / input.net * 100,
    monthlyRange: rangeLabel(low, high, money),
    dsrRange: rangeLabel((input.debt + low) / input.net * 100, (input.debt + high) / input.net * 100, pct),
    residualRange: rangeLabel(afterDebts - high, afterDebts - low, money),
    depositRange: rangeLabel(Math.min(...available.map(r => input.price - r.loan)), Math.max(...available.map(r => input.price - r.loan)), money),
    requestedLoan: input.price * input.margin / 100,
  };
}
export type Assessment = ReturnType<typeof assess>;

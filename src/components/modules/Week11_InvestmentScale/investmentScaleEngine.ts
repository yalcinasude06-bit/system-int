import { investmentCases } from "./investmentScaleContent.ts";

export type InvestmentAttempt = { caseId: string; selectedYear: number };

export function paybackYear(cost: number, annualBenefit: number) {
  return Math.floor(cost / annualBenefit) + 1;
}

export function scoreInvestmentAttempt(attempt: InvestmentAttempt, index: number) {
  const item = investmentCases[index];
  if (!item || attempt.caseId !== item.id || !Number.isInteger(attempt.selectedYear) || attempt.selectedYear < 1 || attempt.selectedYear > item.maxYear) return 0;
  return attempt.selectedYear === paybackYear(item.cost, item.annualBenefit) ? 20 : 0;
}

export function scoreInvestmentAttempts(attempts: InvestmentAttempt[]) {
  return attempts.slice(0, investmentCases.length).reduce((sum, attempt, index) => sum + scoreInvestmentAttempt(attempt, index), 0);
}

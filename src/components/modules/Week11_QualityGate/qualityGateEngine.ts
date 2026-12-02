import { qualityCases, type ProductionLine } from "./qualityGateContent.ts";

export type QualityLineId = "A" | "B";
export type QualityAttempt = { caseId: string; selectedLine: QualityLineId };

export function yieldRate(line: ProductionLine) { return line.good / line.total * 100; }
export function correctQualityLine(index: number): QualityLineId {
  const item = qualityCases[index];
  return item && yieldRate(item.lineA) > yieldRate(item.lineB) ? "A" : "B";
}
export function scoreQualityAttempt(attempt: QualityAttempt, index: number) {
  const item = qualityCases[index];
  if (!item || attempt.caseId !== item.id || (attempt.selectedLine !== "A" && attempt.selectedLine !== "B")) return 0;
  return attempt.selectedLine === correctQualityLine(index) ? 20 : 0;
}
export function scoreQualityAttempts(attempts: QualityAttempt[]) {
  return attempts.slice(0, qualityCases.length).reduce((sum, attempt, index) => sum + scoreQualityAttempt(attempt, index), 0);
}

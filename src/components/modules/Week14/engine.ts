import { assemblyCases, valueCases } from "./content.ts";

export const ASSEMBLY_GAME_ID = "week-14-assembly-v1";
export const VALUE_GAME_ID = "week-14-value-v1";
export type Week14Kind = "assembly" | "value";
export type Week14Attempt = { caseId: string; selection: string[] };

export function casesFor(kind: Week14Kind) { return kind === "assembly" ? assemblyCases : valueCases; }
export function gameIdFor(kind: Week14Kind) { return kind === "assembly" ? ASSEMBLY_GAME_ID : VALUE_GAME_ID; }
export function validSelection(kind: Week14Kind, index: number, value: unknown): value is string[] {
  const item = casesFor(kind)[index];
  return Boolean(item && Array.isArray(value) && value.length === (kind === "assembly" ? 2 : 1)
    && new Set(value).size === value.length && value.every(id => typeof id === "string" && item.parts.some(part => part.id === id)));
}
export function isCorrect(kind: Week14Kind, index: number, selection: string[]) {
  const answer = casesFor(kind)[index]?.answer;
  return Boolean(answer && validSelection(kind, index, selection) && selection.every(id => answer.includes(id)));
}
export function scoreWeek14(kind: Week14Kind, attempts: Week14Attempt[]) {
  if (!Array.isArray(attempts) || attempts.length > 5) return 0;
  for (let index = 0; index < attempts.length; index++) {
    if (attempts[index]?.caseId !== casesFor(kind)[index].id || !validSelection(kind, index, attempts[index].selection)) return 0;
  }
  return attempts.reduce((total, attempt, index) => total + (isCorrect(kind, index, attempt.selection) ? 20 : 0), 0);
}

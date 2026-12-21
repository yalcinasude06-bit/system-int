import { assemblyCases, valueCases, valueCasesV1 } from "./content.ts";

export const ASSEMBLY_GAME_ID = "week-14-assembly-v1";
export const VALUE_GAME_ID = "week-14-value-v2";
export const LEGACY_VALUE_GAME_ID = "week-14-value-v1";
export type Week14Kind = "assembly" | "value";
export type Week14Attempt = { caseId: string; selection: string[] };

export function tapAssembly(selected: string | null, id: string) {
  if (!selected) return { selected: id, answer: null as string[] | null };
  if (selected === id) return { selected: null, answer: null as string[] | null };
  return { selected: null, answer: [selected, id] };
}

export function dropAnswer(kind: Week14Kind, source: string, target: string | null) {
  if (!target || (kind === "assembly" && source === target)) return null;
  return kind === "assembly" ? [source, target] : [source];
}

export function casesFor(kind: Week14Kind, legacy = false) { return kind === "assembly" ? assemblyCases : legacy ? valueCasesV1 : valueCases; }
export function gameIdFor(kind: Week14Kind, legacy = false) { return kind === "assembly" ? ASSEMBLY_GAME_ID : legacy ? LEGACY_VALUE_GAME_ID : VALUE_GAME_ID; }
export function validSelection(kind: Week14Kind, index: number, value: unknown, legacy = false): value is string[] {
  const item = casesFor(kind, legacy)[index];
  return Boolean(item && Array.isArray(value) && value.length === (kind === "assembly" ? 2 : 1)
    && new Set(value).size === value.length && value.every(id => typeof id === "string" && item.parts.some(part => part.id === id)));
}
export function isCorrect(kind: Week14Kind, index: number, selection: string[], legacy = false) {
  const answer = casesFor(kind, legacy)[index]?.answer;
  return Boolean(answer && validSelection(kind, index, selection, legacy) && selection.every(id => answer.includes(id)));
}
export function scoreWeek14(kind: Week14Kind, attempts: Week14Attempt[], legacy = false) {
  if (!Array.isArray(attempts) || attempts.length > 5) return 0;
  for (let index = 0; index < attempts.length; index++) {
    if (attempts[index]?.caseId !== casesFor(kind, legacy)[index].id || !validSelection(kind, index, attempts[index].selection, legacy)) return 0;
  }
  return attempts.reduce((total, attempt, index) => total + (isCorrect(kind, index, attempt.selection, legacy) ? 20 : 0), 0);
}

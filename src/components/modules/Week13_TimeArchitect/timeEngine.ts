import { timeCases, type TimeCase } from "./timeContent.ts";

export type TimePlan = { start: number[]; end: number[]; late: boolean[]; reasons: string[]; ok: boolean; finish: number };

export function evaluateTimePlan(caseData: TimeCase, requested: number[]): TimePlan {
  if (!Array.isArray(requested) || requested.length !== caseData.durations.length || requested.some((value, index) => !Number.isInteger(value) || value < 0 || value > caseData.days - caseData.durations[index])) return { start: [], end: [], late: [], reasons: ["range"], ok: false, finish: Infinity };
  const start: number[] = [], end: number[] = [], late: boolean[] = [], reasons: string[] = [];
  for (let i = 0; i < caseData.durations.length; i += 1) {
    const dependencyEnd = caseData.deps[i].length ? Math.max(...caseData.deps[i].map(dep => end[dep] ?? Infinity)) : 0;
    const earliest = Math.max(caseData.release[i] ?? 0, dependencyEnd);
    const chosen = requested[i];
    start[i] = chosen;
    end[i] = chosen + caseData.durations[i];
    if (chosen < (caseData.release[i] ?? 0)) reasons.push("release");
    if (chosen < dependencyEnd) reasons.push("dependency");
    if (caseData.crew?.[1] === i && start[caseData.crew[0]] < end[i] && end[caseData.crew[0]] > chosen) reasons.push("crew");
    if (end[i] > caseData.days) reasons.push("deadline");
    late[i] = chosen < earliest || (caseData.crew?.[1] === i && start[caseData.crew[0]] < end[i] && end[caseData.crew[0]] > chosen) || end[i] > caseData.days;
  }
  const finish = end.length ? Math.max(...end) : 0;
  return { start, end, late, reasons: [...new Set(reasons)], ok: late.every(value => !value), finish };
}

export function scoreTimePlan(caseData: TimeCase, requested: number[]) { return evaluateTimePlan(caseData, requested).ok ? 20 : 0; }
export function simulateTimePlan(caseData: TimeCase, requested: number[]) {
  const starts: number[] = [], ends: number[] = [];
  for (let i = 0; i < caseData.durations.length; i++) {
    const prerequisite = caseData.deps[i].length ? Math.max(...caseData.deps[i].map(dep => ends[dep])) : 0;
    let start = Math.max(requested[i] ?? 0, caseData.release[i] ?? 0, prerequisite);
    if (caseData.crew?.[1] === i) {
      const other = caseData.crew[0];
      if (start < ends[other] && start + caseData.durations[i] > starts[other]) start = ends[other];
    }
    starts[i] = start;
    ends[i] = start + caseData.durations[i];
  }
  return { start: starts, end: ends };
}
export function scoreTimeAttempts(attempts: Array<{ caseId: string; start: number[] }>) {
  if (!Array.isArray(attempts) || attempts.length > timeCases.length) return 0;
  if (attempts.some((attempt, index) => !attempt || attempt.caseId !== timeCases[index]?.id || !Array.isArray(attempt.start) || attempt.start.length !== timeCases[index]!.durations.length || attempt.start.some((value, task) => !Number.isInteger(value) || value < 0 || value > timeCases[index]!.days - timeCases[index]!.durations[task]))) return 0;
  return attempts.reduce((sum, attempt, index) => sum + scoreTimePlan(timeCases[index]!, attempt.start), 0);
}

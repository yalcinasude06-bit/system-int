import type { FishboneScenario, ParetoScenario } from "./week10Content";

export type FishbonePlacement = Record<string, string>;
export type FishboneAnswer = { questionId: string; placements: FishbonePlacement };
export type ParetoAnswer = { questionId: string; order: string[]; priorityCount: number };

export function setFishbonePlacement(placements: FishbonePlacement, causeId: string, groupId: string | null) {
  const next = { ...placements };
  if (groupId === null) delete next[causeId];
  else next[causeId] = groupId;
  return next;
}

export function validFishbonePlacements(scenario: FishboneScenario, placements: unknown, groups: readonly string[]) {
  if (!placements || typeof placements !== "object" || Array.isArray(placements)) return {};
  const allowedCauses = new Set(scenario.causes.map((cause) => cause.id));
  const groupSet = new Set(groups);
  const valid: FishbonePlacement = {};
  for (const [causeId, groupId] of Object.entries(placements as Record<string, unknown>)) {
    if (allowedCauses.has(causeId) && typeof groupId === "string" && groupSet.has(groupId)) valid[causeId] = groupId;
  }
  return valid;
}

export function deterministicOrder<T extends { id: string }>(items: readonly T[], seed: string) {
  let state = 2166136261;
  for (const character of seed) state = Math.imul(state ^ character.charCodeAt(0), 16777619) >>> 0;
  return [...items].map((item) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return { item, key: state };
  }).sort((a, b) => a.key - b.key || a.item.id.localeCompare(b.item.id)).map(({ item }) => item);
}

export function insertAt<T>(items: readonly T[], sourceIndex: number, targetIndex: number) {
  if (!Number.isInteger(sourceIndex) || !Number.isInteger(targetIndex) || sourceIndex < 0 || sourceIndex >= items.length || targetIndex < 0 || targetIndex >= items.length) return [...items];
  const next = [...items];
  const [value] = next.splice(sourceIndex, 1);
  next.splice(targetIndex, 0, value!);
  return next;
}

export function cumulativePareto(order: readonly string[], scenario: ParetoScenario) {
  const byId = new Map(scenario.items.map((item) => [item.id, item]));
  const total = scenario.items.reduce((sum, item) => sum + item.count, 0);
  let cumulative = 0;
  return order.map((id) => {
    const item = byId.get(id);
    if (item) cumulative += item.count;
    return { id, count: item?.count ?? 0, cumulative, total, percent: total > 0 ? cumulative * 100 / total : 0 };
  });
}

export function minimumParetoPriorityCount(counts: readonly number[]) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total <= 0 || counts.some((count) => !Number.isSafeInteger(count) || count <= 0)) return 0;
  const ordered = [...counts].sort((a, b) => b - a);
  let cumulative = 0;
  for (let index = 0; index < ordered.length; index += 1) {
    cumulative += ordered[index]!;
    if (100 * cumulative >= 80 * total) return index + 1;
  }
  return ordered.length;
}

export function paretoPairCounts(order: readonly string[], scenario: ParetoScenario) {
  const rank = new Map(order.map((id, index) => [id, index]));
  let denominator = 0;
  let correct = 0;
  for (let left = 0; left < scenario.items.length; left += 1) {
    for (let right = left + 1; right < scenario.items.length; right += 1) {
      const a = scenario.items[left]!;
      const b = scenario.items[right]!;
      if (a.count === b.count) continue;
      denominator += 1;
      const rankA = rank.get(a.id);
      const rankB = rank.get(b.id);
      if (rankA !== undefined && rankB !== undefined && (a.count > b.count ? rankA < rankB : rankB < rankA)) correct += 1;
    }
  }
  return { correct, denominator };
}

export function paretoPriorityMatches(order: readonly string[], priorityCount: number, scenario: ParetoScenario) {
  if (!Number.isInteger(priorityCount) || priorityCount < 1 || priorityCount > scenario.items.length || order.length !== scenario.items.length) return false;
  const counts = new Map(scenario.items.map((item) => [item.id, item.count]));
  const priorityValues = order.slice(0, priorityCount).map((id) => counts.get(id));
  if (priorityValues.some((value) => value === undefined)) return false;
  const sortedAll = scenario.items.map((item) => item.count).sort((a, b) => b - a);
  const expectedK = minimumParetoPriorityCount(sortedAll);
  if (priorityCount !== expectedK) return false;
  const expected = sortedAll.slice(0, expectedK).sort((a, b) => a - b);
  return priorityValues.map(Number).sort((a, b) => a - b).every((value, index) => value === expected[index]);
}

export function scoreParetoScenario(answer: ParetoAnswer, scenario: ParetoScenario) {
  const unique = new Set(answer.order);
  if (unique.size !== answer.order.length || answer.order.some((id) => !scenario.items.some((item) => item.id === id))) return 0;
  const pair = paretoPairCounts(answer.order, scenario);
  const sortingPoints = pair.denominator ? 60 * pair.correct / pair.denominator : 0;
  const priorityPoints = pair.denominator > 0 && pair.correct === pair.denominator && paretoPriorityMatches(answer.order, answer.priorityCount, scenario) ? 40 : 0;
  return sortingPoints + priorityPoints;
}

export function scoreParetoRound(answers: readonly ParetoAnswer[], scenarios: readonly ParetoScenario[]) {
  const scenarioMap = new Map(scenarios.map((scenario) => [scenario.id, scenario]));
  const points = answers.map((answer) => {
    const scenario = scenarioMap.get(answer.questionId);
    return scenario ? scoreParetoScenario(answer, scenario) : 0;
  });
  return Math.round(points.reduce((sum, value) => sum + value, 0) / 5);
}

export function scoreFishboneRound(answers: readonly FishboneAnswer[], scenarios: readonly FishboneScenario[], answerKey: Record<string, string>) {
  const scenarioMap = new Map(scenarios.map((scenario) => [scenario.id, scenario]));
  let total = 0;
  for (const answer of answers) {
    const scenario = scenarioMap.get(answer.questionId);
    if (!scenario) continue;
    const valid = validFishbonePlacements(scenario, answer.placements, ["machine", "human", "method", "material"]);
    total += Object.entries(valid).filter(([causeId, groupId]) => answerKey[`${answer.questionId}:${causeId}`] === groupId).length * 20;
  }
  return Math.round(total / 5);
}

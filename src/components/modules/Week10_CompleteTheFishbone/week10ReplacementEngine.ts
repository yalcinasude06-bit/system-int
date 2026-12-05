import type { QualityScenario } from "./week10ReplacementContent";

export type FunnelAnswer = { questionId: string; decisions: { stageId: string; optionId: string }[] };

export function scoreFunnelAnswers(answers: readonly FunnelAnswer[], questionIds: readonly string[]) {
  if (new Set(answers.map((answer) => answer.questionId)).size !== answers.length || answers.some((answer) => !questionIds.includes(answer.questionId))) return 0;
  let score = 0;
  for (const answer of answers) {
    const stageSet = new Set<string>();
    if (answer.decisions.length > 4) return 0;
    for (const decision of answer.decisions) {
      const stageSuffix = decision.stageId.slice(answer.questionId.length + 1);
      if (!decision.stageId.startsWith(`${answer.questionId}-`) || !/^S[1-4]$/.test(stageSuffix)
        || !["A", "B", "C"].includes(decision.optionId.slice(decision.stageId.length + 1))
        || decision.optionId.slice(0, decision.stageId.length) !== decision.stageId || stageSet.has(decision.stageId)) return 0;
      if (decision.optionId === `${decision.stageId}-A`) score += 25;
      stageSet.add(decision.stageId);
    }
  }
  return Math.round(score / 5);
}

export function scoreQualityRound(answers: readonly { questionId: string; categoryIds: string[] }[], scenarios: readonly QualityScenario[]) {
  if (new Set(answers.map((answer) => answer.questionId)).size !== answers.length) return 0;
  const map = new Map(scenarios.map((scenario) => [scenario.id, scenario]));
  return Math.round(answers.reduce((sum, answer) => sum + (map.has(answer.questionId) ? scoreQualitySelection(answer.categoryIds, map.get(answer.questionId)!) : 0), 0) / 5);
}

export function minimumQualityCategoryCount(counts: readonly number[], target: number) {
  if (!Number.isInteger(target) || target < 1 || target > 100 || counts.length !== 5 || counts.some((n) => !Number.isSafeInteger(n) || n <= 0)) return 0;
  const total = counts.reduce((sum, n) => sum + n, 0);
  let sum = 0;
  const ordered = [...counts].sort((a, b) => b - a);
  for (const [index, value] of ordered.entries()) {
    sum += value;
    if (sum * 100 >= target * total) return index + 1;
  }
  return counts.length;
}

export function scoreQualitySelection(categoryIds: readonly string[], scenario: QualityScenario) {
  if (!Array.isArray(categoryIds) || !categoryIds.length || new Set(categoryIds).size !== categoryIds.length) return 0;
  const selected = categoryIds.map((id) => scenario.categories.find((item) => item.id === id));
  if (selected.some((item) => !item)) return 0;
  const total = scenario.categories.reduce((sum, item) => sum + item.count, 0);
  const sum = selected.reduce((score, item) => score + item!.count, 0);
  const minimum = minimumQualityCategoryCount(scenario.categories.map((item) => item.count), scenario.target);
  if (sum * 100 >= scenario.target * total) return Math.max(20, 100 - 20 * Math.max(0, categoryIds.length - minimum));
  return Math.max(0, Math.min(59, Math.floor((60 * 100 * sum * 2 / (scenario.target * total) + 1) / 2)));
}

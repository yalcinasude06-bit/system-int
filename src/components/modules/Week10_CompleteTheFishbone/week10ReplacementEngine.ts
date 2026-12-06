import type { DominoScenario } from "./week10HuntDominoContent.ts";

export type HuntAnswer = { questionId: string; selectedObjectIds: string[] };
export type DominoAnswer = { questionId: string; orderedIds: string[]; chosenEndId: string };

export function scoreHuntRound(answers: readonly HuntAnswer[], questionIds: readonly string[], answerKey: Readonly<Record<string, readonly string[]>>) {
  if (new Set(answers.map((item) => item.questionId)).size !== answers.length || answers.some((item) => !questionIds.includes(item.questionId))) return 0;
  const raw = answers.reduce((total, answer) => {
    const key = answerKey[answer.questionId];
    if (!key || answer.selectedObjectIds.length !== 3 || new Set(answer.selectedObjectIds).size !== 3) return total;
    return total + Math.round(100 * answer.selectedObjectIds.filter((id) => key.includes(id)).length / 3);
  }, 0);
  return Math.round(raw / 5);
}

export function minimumDominoCount(values: readonly number[], target: number) {
  if (values.length !== 5 || values.some((value) => !Number.isSafeInteger(value) || value <= 0) || !Number.isInteger(target) || target < 1 || target > 100) return 0;
  const total = values.reduce((sum, value) => sum + value, 0);
  let sum = 0;
  for (const [index, value] of [...values].sort((a, b) => b - a).entries()) {
    sum += value;
    if (100 * sum >= target * total) return index + 1;
  }
  return 5;
}

export function scoreDominoAnswer(answer: DominoAnswer, scenario: DominoScenario) {
  const expectedIds = scenario.categories.map((category) => category.id);
  if (answer.questionId !== scenario.id || answer.orderedIds.length !== 5 || new Set(answer.orderedIds).size !== 5 || answer.orderedIds.some((id) => !expectedIds.includes(id))) return 0;
  const chosenIndex = answer.orderedIds.indexOf(answer.chosenEndId);
  if (chosenIndex < 0) return 0;
  const ranked = [...scenario.categories].sort((a, b) => b.value - a.value);
  const matchCount = answer.orderedIds.reduce((sum, id, index) => sum + (scenario.categories.find((category) => category.id === id)!.value === ranked[index]!.value ? 1 : 0), 0);
  const orderingPoints = Math.round(60 * matchCount / 5);
  const k = minimumDominoCount(scenario.categories.map((category) => category.value), scenario.target);
  const selectedPrefix = answer.orderedIds.slice(0, chosenIndex + 1);
  const selectedSum = selectedPrefix.reduce((sum, id) => sum + scenario.categories.find((category) => category.id === id)!.value, 0);
  const targetPoints = chosenIndex + 1 === k && selectedSum * 100 >= scenario.target * scenario.total ? 40 : 0;
  return orderingPoints + targetPoints;
}

export function scoreDominoRound(answers: readonly DominoAnswer[], scenarios: readonly DominoScenario[]) {
  if (new Set(answers.map((item) => item.questionId)).size !== answers.length) return 0;
  const map = new Map(scenarios.map((scenario) => [scenario.id, scenario]));
  return Math.round(answers.reduce((sum, answer) => sum + (map.has(answer.questionId) ? scoreDominoAnswer(answer, map.get(answer.questionId)!) : 0), 0) / 5);
}

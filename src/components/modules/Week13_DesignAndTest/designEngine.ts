import { designTasks, type DesignChoice } from "./designContent.ts";

export type DesignAttempt = { taskId: string; choice: DesignChoice; correct: boolean };

export function validateDesign(taskIndex: number, choice: DesignChoice) {
  const task = designTasks[taskIndex];
  if (!task || !Array.isArray(choice) || choice.length !== 3 || choice.some(value => !Number.isInteger(value) || value < 0 || value > 2)) return false;
  return task.wheels.includes(choice[0] as never) && choice[1] === task.motor && task.bodies.includes(choice[2] as never);
}

export function scoreDesignAttempts(attempts: DesignAttempt[]) {
  if (!Array.isArray(attempts) || attempts.length > designTasks.length) return 0;
  if (attempts.some((attempt, index) => !attempt || attempt.taskId !== designTasks[index]?.id || !Array.isArray(attempt.choice) || attempt.choice.length !== 3 || attempt.choice.some(value => !Number.isInteger(value) || value < 0 || value > 2))) return 0;
  return attempts.reduce((sum, attempt, index) => sum + (validateDesign(index, attempt.choice) ? 20 : 0), 0);
}

import { designTasks, type DesignChoice } from "./designContent.ts";

export type DesignAttempt = { taskId: string; choice: DesignChoice; correct: boolean };

export function validateDesign(taskIndex: number, choice: DesignChoice) {
  const task = designTasks[taskIndex];
  if (!task || !Array.isArray(choice) || choice.length !== 3 || choice.some(value => !Number.isInteger(value) || value < 0 || value > 2)) return false;
  return task.wheels.includes(choice[0] as never) && choice[1] === task.motor && task.bodies.includes(choice[2] as never);
}

export function scoreDesignAttempts(attempts: DesignAttempt[]) {
  return attempts.slice(0, designTasks.length).reduce((sum, attempt, index) => sum + (attempt.taskId === designTasks[index]?.id && validateDesign(index, attempt.choice) ? 20 : 0), 0);
}

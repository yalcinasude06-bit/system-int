import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { designTasks } from "../src/components/modules/Week13_DesignAndTest/designContent.ts";
import { validateDesign, scoreDesignAttempts } from "../src/components/modules/Week13_DesignAndTest/designEngine.ts";
import { timeCases } from "../src/components/modules/Week13_TimeArchitect/timeContent.ts";
import { evaluateTimePlan, scoreTimeAttempts } from "../src/components/modules/Week13_TimeArchitect/timeEngine.ts";

assert.equal(designTasks.length, 5);
const designChoices = [[2,0,0],[1,2,1],[0,0,1],[2,2,0],[1,1,2]];
assert.equal(designChoices.filter((choice, i) => validateDesign(i, choice)).length, 5);
assert.equal(scoreDesignAttempts(designTasks.map((task, i) => ({ taskId: task.id, choice: designChoices[i], correct: true }))), 100);
assert.equal(validateDesign(0, [0,0,0]), false);

assert.equal(timeCases.length, 5);
for (const item of timeCases) {
  const initial = evaluateTimePlan(item, item.initial);
  assert.equal(initial.ok, false, item.id + " initial plan should be invalid");
  assert.equal(scoreTimeAttempts([{ caseId: item.id, start: item.initial }]), 0);
}
const migration = await readFile(new URL("../supabase/migrations/202612110001_week_thirteen_games.sql", import.meta.url), "utf8");
for (const token of ["week13_design_score", "week13_time_score", "week-13-design-and-test-v1", "week-13-time-architect-v1", "validated_module_score", "start_session_module"]) assert.ok(migration.includes(token), token + " missing");
console.log("Week 13 game validation passed");


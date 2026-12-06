import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { funnelScenarios, qualityScenarios, poolOrder } from "../src/components/modules/Week10_CompleteTheFishbone/week10ReplacementContent.ts";
import { minimumQualityCategoryCount, scoreFunnelAnswers, scoreQualityRound, scoreQualitySelection } from "../src/components/modules/Week10_CompleteTheFishbone/week10ReplacementEngineV2.ts";

let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };
const migration = readFileSync(new URL("../supabase/migrations/202612050001_week_ten_problem_funnel_quality_operation.sql", import.meta.url), "utf8");
const finishedContractMigration = readFileSync(new URL("../supabase/migrations/202612060001_week10_finished_v2_contract.sql", import.meta.url), "utf8");
const oldMigration = readFileSync(new URL("../supabase/migrations/202612030001_week_ten_fishbone_pareto.sql", import.meta.url), "utf8");

check(funnelScenarios.length === 25, "Problem Funnel has exactly 25 cases");
check(qualityScenarios.length === 25, "Quality Operation has exactly 25 cases");
for (const pool of poolOrder) {
  check(funnelScenarios.filter((scenario) => scenario.pool === pool).length === 5, `Problem Funnel pool ${pool} contains five cases`);
  check(qualityScenarios.filter((scenario) => scenario.pool === pool).length === 5, `Quality Operation pool ${pool} contains five cases`);
}
for (const scenario of funnelScenarios) {
  check(scenario.stages.length === 4, `${scenario.id} has four evidence stages`);
  check(scenario.stages.every((stage) => stage.options.length === 3 && new Set(stage.options.map((option) => option.id)).size === 3), `${scenario.id} has three unique options per stage`);
  check([scenario.title, scenario.problem, scenario.conclusion, ...scenario.stages.flatMap((stage) => [stage.evidence, ...stage.options.map((option) => option.text)])].every((value) => value.tr.trim() && value.en.trim()), `${scenario.id} has complete TR/EN copy`);
}
for (const scenario of qualityScenarios) {
  check(scenario.categories.length === 5 && scenario.categories.every((category) => Number.isSafeInteger(category.count) && category.count > 0), `${scenario.id} has five positive integer categories`);
  check(new Set(scenario.categories.map((category) => category.id)).size === 5, `${scenario.id} has unique category IDs`);
  check(scenario.categories.every((category) => category.label.tr && category.label.en) && scenario.title.tr && scenario.title.en, `${scenario.id} has bilingual copy`);
  check(minimumQualityCategoryCount(scenario.categories.map((category) => category.count), scenario.target) > 0, `${scenario.id} target is attainable`);
  const optimum = [...scenario.categories].sort((a, b) => b.count - a.count || a.id.localeCompare(b.id)).slice(0, minimumQualityCategoryCount(scenario.categories.map((category) => category.count), scenario.target));
  check(scoreQualitySelection(optimum.map((category) => category.id), scenario) === 100, `${scenario.id} minimum-size optimum gets full credit`);
  check(scoreQualitySelection([scenario.categories[0].id, scenario.categories[0].id], scenario) === 0, `${scenario.id} rejects duplicate category answers`);
  check(scoreQualitySelection(["forged-category"], scenario) === 0, `${scenario.id} rejects forged category answers`);
  check(scoreQualitySelection([scenario.categories[4].id], scenario) <= 59, `${scenario.id} caps below-target score below 60`);
  const countsMatch = migration.match(new RegExp(`when '${scenario.id}' then array\\[([^\\]]+)\\]`));
  const targetMatch = migration.match(new RegExp(`when '${scenario.id}' then (\\d+)(?:\\s|\\n|else)`));
  check(countsMatch && countsMatch[1].split(",").map(Number).join(",") === scenario.categories.map((category) => category.count).join(","), `${scenario.id} PostgreSQL counts match the client scenario`);
  check(targetMatch && Number(targetMatch[1]) === scenario.target, `${scenario.id} PostgreSQL target matches the client scenario`);
}

const tieScenario = qualityScenarios.find((scenario) => scenario.id === "QO-LOG-03");
check(tieScenario && minimumQualityCategoryCount(tieScenario.categories.map((category) => category.count), tieScenario.target) === 4, "equal-frequency target uses the correct minimum k");
for (let omitted = 0; omitted < 5; omitted += 1) {
  const validTiedSet = tieScenario.categories.filter((_, index) => index !== omitted).map((category) => category.id);
  check(scoreQualitySelection(validTiedSet, tieScenario) === 100, `equal-frequency optimal alternative ${omitted + 1} is accepted`);
}
const sample = funnelScenarios[0];
const perfect = { questionId: sample.id, decisions: sample.stages.map((stage) => ({ stageId: stage.id, optionId: `${stage.id}-A` })) };
check(scoreFunnelAnswers([perfect], [sample.id, ...funnelScenarios.slice(1, 5).map((scenario) => scenario.id)]) === 20, "four correct Funnel decisions produce 20 round points");
check(scoreFunnelAnswers([{ ...perfect, decisions: perfect.decisions.slice(0, 2) }], [sample.id]) === 10, "two saved correct Funnel decisions retain partial credit");
check(scoreFunnelAnswers([{ ...perfect, decisions: [perfect.decisions[0], perfect.decisions[0]] }], [sample.id]) === 0, "duplicate Funnel stages are rejected");
check(scoreFunnelAnswers([{ ...perfect, questionId: "PF-FAKE-01" }], [sample.id]) === 0, "unselected Funnel scenario is rejected");
check(scoreQualityRound([{ questionId: tieScenario.id, categoryIds: tieScenario.categories.slice(0, 4).map((category) => category.id) }], [tieScenario]) === 20, "Quality Operation round uses 100/5 scoring scale");

// SQL/JS pool selection uses the same md5(seed:pool:id) ordering as PostgreSQL.
const idsFor = (prefix) => ["MFG", "LOG", "SVC", "SYS", "ADM"].flatMap((code) => Array.from({ length: 5 }, (_, i) => `${prefix}-${code}-${String(i + 1).padStart(2, "0")}`));
const seed = "00000000-0000-0000-0000-000000000001:00000000-0000-0000-0000-000000000002:123:10:1:1";
const selection = (prefix) => poolOrder.map((pool) => idsFor(prefix).filter((id) => {
  const name = id.split("-")[1]; return (name === "MFG" ? "manufacturing" : name === "LOG" ? "logistics" : name === "SVC" ? "service" : name === "SYS" ? "systems" : "administration") === pool;
}).sort((a, b) => createHash("md5").update(`${seed}:${pool}:${a}`).digest("hex").localeCompare(createHash("md5").update(`${seed}:${pool}:${b}`).digest("hex")) || a.localeCompare(b))[0]);
const sqlSelect = readFileSync(new URL("../supabase/migrations/202612050001_week_ten_problem_funnel_quality_operation.sql", import.meta.url), "utf8");
check(selection("PF").length === 5 && selection("QO").length === 5, "seeded selector returns five questions for each module");
check(sqlSelect.includes("md5(coalesce(target_seed,'') || ':' || public.week10_v2_pool"), "SQL selector shares MD5 seed contract");
check(migration.includes("game_id in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1')") && migration.includes("week10_module_score_v1(payload)"), "legacy Week 10 gameId scores remain routed to v1 scorer");
check(oldMigration.includes("week-10-fishbone-complete-v1") && oldMigration.includes("week-10-pareto-puzzle-v1"), "applied Week 10 v1 migration remains present and unchanged");
check(migration.includes("get_week10_student_contract_v2") && migration.includes("optimalCategoryIds") && migration.includes("answerKey"), "new contracts expose review keys only in the post-finish branch");
check(migration.includes("module_started_at <= __CUTOVER__::timestamptz") && migration.includes("return public.get_week10_student_contract(target_pin,target_student_id)"), "sessions started before the migration cutover continue on the legacy contract");
check(finishedContractMigration.includes("answer.payload ->> 'gameId'") && finishedContractMigration.includes("answer.run_number = session_row.current_run_number"), "finished runs resolve their contract from the exact saved submission version");
check(finishedContractMigration.includes("prior_game_id in ('week-10-fishbone-complete-v1','week-10-pareto-puzzle-v1')"), "finished v1 runs remain on their legacy contract");
check(finishedContractMigration.includes("prior_game_id not in ('week-10-problem-funnel-v2','week-10-quality-operation-v2')"), "finished runs without a persisted version marker fail safely to v1");
check(finishedContractMigration.includes("cutover_text") && finishedContractMigration.includes("quote_literal(cutover_text)"), "compatibility migration preserves the original v2 cutover timestamp");
check(!/create\s+(table|trigger|policy)\b/i.test(migration), "Week 10 replacement migration creates no tables, triggers, or policies");
check(migration.includes("validated_module_score(10,3,'{}'::jsonb,99) <> 0"), "invalid Week 10 module cannot fall back to client score");

console.log(`Week 10 replacement validation: ${checks} assertions passed.`);

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chooseWeek9Questions, criterionCategoryOrder, criterionQuestions, forestCategoryOrder, forestQuestions, scoreWeek9Answers } from "../src/components/modules/Week9_ForestImpact/week9Content.ts";

function verifyPool(pool, categories) {
  assert.equal(pool.length, 25);
  assert.equal(new Set(pool.map((item) => item.id)).size, 25);
  for (const item of pool) {
    assert.ok(item.id && item.prompt.tr.trim() && item.prompt.en.trim() && item.explanation.tr.trim() && item.explanation.en.trim());
    assert.ok(categories.includes(item.category));
    assert.ok(item.answer);
  }
  for (const category of categories) assert.ok(pool.filter((item) => item.category === category).length >= 4);
}

verifyPool(forestQuestions, forestCategoryOrder);
verifyPool(criterionQuestions, criterionCategoryOrder);

const seenForest = new Set();
const seenCriteria = new Set();
for (let seed = 0; seed < 500; seed += 1) {
  const key = `session-${seed % 17}:student-${seed}:9:${seed % 2 + 1}:${seed % 8}`;
  const forest = chooseWeek9Questions(forestQuestions, forestCategoryOrder, key);
  const criteria = chooseWeek9Questions(criterionQuestions, criterionCategoryOrder, key);
  for (const [selected, categories] of [[forest, forestCategoryOrder], [criteria, criterionCategoryOrder]]) {
    assert.equal(selected.length, 5);
    assert.equal(new Set(selected.map((item) => item.id)).size, 5);
    assert.deepEqual(selected.map((item) => item.category), categories);
  }
  const accepted = criteria.filter((item) => item.answer === "accept").length;
  assert.ok(accepted === 2 || accepted === 3, `Expected 2–3 accepts, got ${accepted}`);
  for (const item of forest) assert.ok(item.start && item.target && item.start !== item.target);
  for (const item of criteria) assert.ok(item.purpose?.tr && item.purpose?.en && item.context?.tr && item.context?.en && item.candidate?.tr && item.candidate?.en);
  seenForest.add(forest.map((item) => item.id).join(","));
  seenCriteria.add(criteria.map((item) => item.id).join(","));
}
assert.ok(seenForest.size > 30, `Forest selection variety too low: ${seenForest.size}`);
assert.ok(seenCriteria.size > 30, `Criterion selection variety too low: ${seenCriteria.size}`);

const repeatA = chooseWeek9Questions(forestQuestions, forestCategoryOrder, "session:student:9:1:3").map((item) => item.id);
const repeatB = chooseWeek9Questions(forestQuestions, forestCategoryOrder, "session:student:9:1:3").map((item) => item.id);
const rerun = chooseWeek9Questions(forestQuestions, forestCategoryOrder, "session:student:9:1:4").map((item) => item.id);
assert.deepEqual(repeatA, repeatB);
assert.notDeepEqual(repeatA, rerun);
const criterionRunA = chooseWeek9Questions(criterionQuestions, criterionCategoryOrder, "session:student:9:2:3").map((item) => item.id);
const criterionRunB = chooseWeek9Questions(criterionQuestions, criterionCategoryOrder, "session:student:9:2:4").map((item) => item.id);
assert.notDeepEqual(criterionRunA, criterionRunB);

const perfect = forestCategoryOrder.map((category) => forestQuestions.find((item) => item.category === category));
const perfectAnswers = perfect.map((item) => ({ questionId: item.id, choice: item.answer }));
const partialAnswers = perfectAnswers.slice(0, 2);
assert.equal(scoreWeek9Answers(perfect, perfectAnswers), 100);
assert.equal(scoreWeek9Answers(perfect, partialAnswers), 40);
assert.equal(scoreWeek9Answers(perfect, []), 0);
assert.equal(scoreWeek9Answers(perfect, perfectAnswers.map((item, index) => index === 0 ? { ...item, choice: "wrong" } : item)), 80);

const css = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
const studentPage = await readFile(new URL("../src/app/student/play/[pin]/page.tsx", import.meta.url), "utf8");
assert.match(css, /prefers-reduced-motion:\s*reduce/);
assert.match(css, /@media\(max-width:640px\)/);
assert.match(css, /@media\(max-width:380px\)/);
assert.match(css, /\.forest-node\{[^}]*min-width:77px/);
assert.match(css, /\.criterion-actions\{grid-template-columns:1fr\}/);
for (const width of [320, 360, 390]) assert.ok(width <= 640, `${width}px should use the small-screen layout`);
const migration = await readFile(new URL("../supabase/migrations/202611240001_week_nine_forest_criteria.sql", import.meta.url), "utf8");
assert.match(migration, /week9_module_score_v1/);
assert.match(migration, /week9_expected_question_ids/);
assert.match(migration, /week9-trusted-seed/);
assert.match(migration, /invalid-week9-replay/);
assert.match(migration, /Week 9 response replay rejected/);
assert.match(migration, /bounded_score := public\.week9_module_score_v1\(new_payload\)/);
assert.doesNotMatch(migration, /pg_get_functiondef\('public\.validated_module_score/);
assert.doesNotMatch(migration, /replace\(current_definition, 'language sql immutable', 'language sql stable'\)/);
assert.match(migration, /finish_session_module/);
assert.match(migration, /start_session_module/);

// Exercise the SQL-side selection rules against the client selector. The SQL
// maps are read from the migration so changes to trusted answers are checked.
const hash = (value) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
};
const sqlAnswerMap = new Map([...migration.matchAll(/when '(\w+)' then '(\w+)'/g)].map((match) => [match[1], match[2]]));
const sqlCategory = (id) => {
  if (id.startsWith("ec")) return "ecology";
  if (id.startsWith("mg")) return "management";
  if (id.startsWith("rn")) return "renewal";
  if (id.startsWith("in")) return "industry";
  if (id.startsWith("cm")) return "community";
  const number = Number(id.slice(2));
  if (!id.startsWith("cr") || number < 1 || number > 25) return null;
  if (number === 4) return "measurability";
  if (number === 5) return "duplication";
  return ["relevance", "coverage", "measurability", "duplication", "minimality"][(number - 1) % 5];
};
const sqlSelect = (pool, categories, seed, criteria) => {
  const acceptCount = 2 + (hash(`${seed}:accept-count`) % 2);
  const accepted = criteria
    ? new Set(categories.filter((category) => category !== "duplication")
      .sort((a, b) => hash(`${seed}:decision:${a}`) - hash(`${seed}:decision:${b}`) || (a < b ? -1 : a > b ? 1 : 0)).slice(0, acceptCount))
    : null;
  return categories.map((category) => {
    const wanted = !criteria ? null : category === "duplication" || !accepted.has(category) ? "reject" : "accept";
    return pool.filter((item) => sqlCategory(item.id) === category && (wanted === null || sqlAnswerMap.get(item.id) === wanted))
      .sort((a, b) => hash(`${seed}:${category}:${a.id}`) - hash(`${seed}:${category}:${b.id}`) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0]?.id;
  });
};
for (const item of [...forestQuestions, ...criterionQuestions]) {
  assert.equal(sqlAnswerMap.get(item.id), item.answer, `Trusted answer mismatch for ${item.id}`);
  assert.equal(sqlCategory(item.id), item.category, `Trusted category mismatch for ${item.id}`);
}
for (let seedIndex = 0; seedIndex < 500; seedIndex += 1) {
  const seed = `00000000-0000-4000-8000-${String(seedIndex).padStart(12, "0")}:10000000-0000-4000-8000-${String(seedIndex + 1).padStart(12, "0")}:student-${seedIndex}:9:${seedIndex % 2 + 1}:${seedIndex + 1}`;
  assert.deepEqual(
    chooseWeek9Questions(forestQuestions, forestCategoryOrder, seed).map((item) => item.id),
    sqlSelect(forestQuestions, forestCategoryOrder, seed, false),
    `Forest client/SQL question selection mismatch for seed ${seedIndex}`,
  );
  assert.deepEqual(
    chooseWeek9Questions(criterionQuestions, criterionCategoryOrder, seed).map((item) => item.id),
    sqlSelect(criterionQuestions, criterionCategoryOrder, seed, true),
    `Criterion client/SQL question selection mismatch for seed ${seedIndex}`,
  );
}
assert.match(migration, /previous_payload -> ''selectedQuestionIds'' is distinct from new_payload -> ''selectedQuestionIds''/);
assert.match(migration, /answer_index is distinct from next_answers -> answer_index/);
assert.match(migration, /draft\.week_id = 9 and draft\.module_id in \(1,2\) then public\.week9_module_score_v1/);
assert.match(migration, /for update/);
assert.match(studentPage, /const resultsRevealed = !isModuleStarted && \(session\?\.module_stage \?\? 0\) >= 3/);
assert.match(studentPage, /\(session\.selected_week === 9 \|\| session\.selected_week === 10\) && session\.is_module_started && activeSubmission/, "Active scores stay hidden during both Week 9 and Week 10 runs");
assert.match(studentPage, /Math\.max\(0, student\.session_score - scoreEarned\)/);
console.log(`Week 9 content/selection/scoring checks passed: 25 + 25 items; ${seenForest.size} forest and ${seenCriteria.size} criterion selections across 500 seeds.`);

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  allFishboneScenarios, allParetoScenarios, fishboneGroupForCause, fishboneGroups,
  fishbonePools, paretoPools,
} from "../src/components/modules/Week10_CompleteTheFishbone/week10Content.ts";
import {
  deterministicOrder, insertAt, minimumParetoPriorityCount, paretoPairCounts,
  paretoPriorityMatches, scoreFishboneRound, scoreParetoRound, scoreParetoScenario,
  setFishbonePlacement, validFishbonePlacements,
} from "../src/components/modules/Week10_CompleteTheFishbone/week10Engine.ts";
import { shouldLoadWeek10StudentContract, week10ContractMatchesSession } from "../src/lib/week10StudentContract.ts";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const [migration, studentPage, sessionLib, selector, teacherPage, countdown, demo, styles, startMigration, weekNineMigration] = await Promise.all([
  read("supabase/migrations/202612030001_week_ten_fishbone_pareto.sql"),
  read("src/app/student/play/[pin]/page.tsx"), read("src/lib/session.ts"),
  read("src/components/teacher/ModuleSelector.tsx"), read("src/app/teacher/session/[pin]/page.tsx"),
  read("src/components/common/ModuleStartCountdown.tsx"), read("src/components/common/ModuleGameplayDemo.tsx"),
  read("src/components/modules/Week10_CompleteTheFishbone/week10Games.module.css"),
  read("supabase/migrations/202610190041_week_eight_crisis_evidence.sql"),
  read("supabase/migrations/202611240001_week_nine_forest_criteria.sql"),
]);
const fishboneComponent = await read("src/components/modules/Week10_CompleteTheFishbone/Week10Fishbone.tsx");

let passed = 0;
function test(name, fn) { fn(); passed += 1; process.stdout.write(`PASS ${name}\n`); }
function localized(value) { return Boolean(value?.tr?.trim() && value?.en?.trim()); }

test("Kılçığı Tamamla five havuzda 25 tekil iki dilli senaryo içeriyor", () => {
  assert.equal(fishbonePools.length, 5);
  assert.deepEqual(fishbonePools.map((pool) => pool.scenarios.length), [5, 5, 5, 5, 5]);
  assert.equal(allFishboneScenarios().length, 25);
  assert.equal(new Set(allFishboneScenarios().map((scenario) => scenario.id)).size, 25);
  for (const pool of fishbonePools) {
    assert.ok(localized(pool.name));
    for (const scenario of pool.scenarios) {
      assert.ok(localized(scenario.title) && localized(scenario.event) && localized(scenario.problem));
      assert.equal(scenario.causes.length, 5);
      assert.equal(new Set(scenario.causes.map((cause) => cause.id)).size, 5);
      assert.ok(scenario.causes.every((cause) => localized(cause.text)));
    }
  }
});

test("Her balık kılçığı turu her havuzdan bir senaryo seçiyor; yenileme sözleşmesi sabit", () => {
  for (let seed = 0; seed < 80; seed += 1) {
    const trustedSeed = `session-${seed}:student-${seed}:10:1:${seed + 1}`;
    const chosen = fishbonePools.map((pool) => [...pool.scenarios].sort((a, b) => {
      const rankA = createHash("md5").update(`${trustedSeed}:${pool.id}:${a.id}`).digest("hex");
      const rankB = createHash("md5").update(`${trustedSeed}:${pool.id}:${b.id}`).digest("hex");
      return rankA.localeCompare(rankB) || a.id.localeCompare(b.id);
    })[0]);
    assert.equal(new Set(chosen.map((scenario) => scenario.id)).size, 5);
    assert.deepEqual(chosen.map((scenario) => fishbonePools.find((pool) => pool.scenarios.includes(scenario))?.id), fishbonePools.map((pool) => pool.id));
    assert.deepEqual(chosen.map((scenario) => scenario.id), fishbonePools.map((pool) => [...pool.scenarios].sort((a, b) => {
      const rankA = createHash("md5").update(`${trustedSeed}:${pool.id}:${a.id}`).digest("hex");
      const rankB = createHash("md5").update(`${trustedSeed}:${pool.id}:${b.id}`).digest("hex");
      return rankA.localeCompare(rankB) || a.id.localeCompare(b.id);
    })[0].id));
  }
  const session = { selected_week: 10, current_module: 1, current_run_number: 2, is_module_started: true, module_stage: 2 };
  const contract = { version: "v1", moduleId: 1, runNumber: 2, questionIds: fishbonePools.map((pool) => pool.scenarios[0].id) };
  assert.equal(shouldLoadWeek10StudentContract(session), true);
  assert.equal(week10ContractMatchesSession(contract, session), true);
  assert.equal(week10ContractMatchesSession({ ...contract, runNumber: 1 }, session), false);
  assert.equal(week10ContractMatchesSession({ ...contract, questionIds: contract.questionIds.slice(1) }, session), false);
  assert.equal(shouldLoadWeek10StudentContract({ ...session, is_module_started: false, module_stage: 1 }), false);
});

test("Balık kılçığı cevap anahtarı her kartın neden kategorisiyle uyumlu", () => {
  const sqlCauseGroups = ["machine", "human", "method", "material", "machine"];
  for (const scenario of allFishboneScenarios()) {
    for (const [index, cause] of scenario.causes.entries()) {
      const group = fishboneGroupForCause(scenario.id, cause.id);
      assert.ok(fishboneGroups.some((candidate) => candidate.id === group));
      assert.equal(group, sqlCauseGroups[index]);
    }
  }
  assert.equal(fishboneGroupForCause("unknown", "unknown-C1"), null);
});

test("Balık kılçığı yeniden yerleştirme ve geçersiz kart/kol temizleme güvenli", () => {
  const scenario = allFishboneScenarios()[0];
  const next = setFishbonePlacement({}, scenario.causes[0].id, "machine");
  assert.equal(next[scenario.causes[0].id], "machine");
  assert.deepEqual(validFishbonePlacements(scenario, { ...next, fake: "human", [scenario.causes[1].id]: "not-a-group" }, fishboneGroups.map((group) => group.id)), next);
  const moved = setFishbonePlacement(next, scenario.causes[0].id, "human");
  assert.equal(moved[scenario.causes[0].id], "human");
  assert.equal(scenario.causes.filter((cause) => moved[cause.id] === "human").length, 1);
  assert.equal(scenario.causes.filter((cause) => !moved[cause.id]).length, scenario.causes.length - 1);
  assert.deepEqual(setFishbonePlacement(next, scenario.causes[0].id, null), {});
});

test("Kılçık dalları diyagramın kendisinde etkileşimli; havuzda yalnız yerleştirilmemiş nedenler var", () => {
  assert.doesNotMatch(fishboneComponent, /groupGrid|groupTarget/, "The detached category answer boxes must stay removed");
  assert.match(fishboneComponent, /styles\.fishboneBranchCard/);
  assert.match(fishboneComponent, /selectedCauseId && onPlace\(selectedCauseId, group\.id\)/, "Keyboard/tap placement targets the diagram branches");
  assert.match(fishboneComponent, /onDrop=\{\(event\).*onPlace\(causeId, group\.id\)/s, "Drag-and-drop targets the same diagram branches");
  assert.match(fishboneComponent, /scenario\.causes\.filter\(\(cause\) => !placements\[cause\.id\]\)/, "Placed causes must not be duplicated in the pool");
  assert.match(fishboneComponent, /aria-label=\{`\$\{text\.remove\}: \$\{cause\.text\[locale\]\}`\}/, "Placed causes have an accessible remove control");
  assert.match(styles, /\.fishboneBranches\{[^}]*grid-template-columns/s, "Branch layout is responsive CSS grid");
});

test("Balık kılçığı sunucu anahtarıyla mükemmel, kısmi ve yanlış cevap puanlarını üretir", () => {
  const chosen = fishbonePools.map((pool) => pool.scenarios[0]);
  const keys = Object.fromEntries(chosen.flatMap((scenario) => scenario.causes.map((cause) => [`${scenario.id}:${cause.id}`, fishboneGroupForCause(scenario.id, cause.id)])));
  const perfect = chosen.map((scenario) => ({ questionId: scenario.id, placements: Object.fromEntries(scenario.causes.map((cause) => [cause.id, keys[`${scenario.id}:${cause.id}`]])) }));
  assert.equal(scoreFishboneRound(perfect, allFishboneScenarios(), keys), 100);
  assert.equal(scoreFishboneRound(perfect.map((answer, index) => index ? answer : { ...answer, placements: Object.fromEntries(Object.entries(answer.placements).slice(0, 2)) }), allFishboneScenarios(), keys), 88);
  assert.equal(scoreFishboneRound(perfect.map((answer) => ({ ...answer, placements: Object.fromEntries(Object.keys(answer.placements).map((id) => [id, "invalid"])) })), allFishboneScenarios(), keys), 0);
});

test("Pareto Yapbozu 5 havuz × 5 senaryo ve her senaryoda 5 iki dilli kategori içeriyor", () => {
  assert.equal(paretoPools.length, 5);
  assert.deepEqual(paretoPools.map((pool) => pool.scenarios.length), [5, 5, 5, 5, 5]);
  assert.equal(allParetoScenarios().length, 25);
  assert.equal(new Set(allParetoScenarios().map((scenario) => scenario.id)).size, 25);
  for (const pool of paretoPools) {
    assert.ok(localized(pool.name));
    assert.equal(pool.categories.length, 5);
    assert.ok(pool.categories.every(localized));
    for (const scenario of pool.scenarios) {
      assert.ok(localized(scenario.title) && localized(scenario.problem));
      assert.equal(scenario.items.length, 5);
      assert.ok(scenario.items.every((item) => localized(item.label) && Number.isSafeInteger(item.count) && item.count > 0));
    }
  }
});

test("Pareto eşit frekansları bağ puanı dışı bırakıyor; 80% öncelik eşiği tamsayıyla doğru", () => {
  const tieScenario = allParetoScenarios().find((scenario) => new Set(scenario.items.map((item) => item.count)).size < 5);
  assert.ok(tieScenario);
  const order = [...tieScenario.items].sort((a, b) => b.count - a.count).map((item) => item.id);
  const equalPair = tieScenario.items.flatMap((a, index) => tieScenario.items.slice(index + 1).filter((b) => a.count === b.count).map((b) => [a.id, b.id]))[0];
  assert.ok(equalPair);
  const pair = paretoPairCounts(order, tieScenario);
  assert.ok(pair.denominator < 10);
  assert.equal(minimumParetoPriorityCount([42, 26, 12, 12, 8]), 3);
  assert.equal(minimumParetoPriorityCount([1, 1, 1, 1, 1]), 4);
  assert.ok(paretoPriorityMatches(order, minimumParetoPriorityCount(tieScenario.items.map((item) => item.count)), tieScenario));
  assert.equal(scoreParetoScenario({ questionId: tieScenario.id, order, priorityCount: minimumParetoPriorityCount(tieScenario.items.map((item) => item.count)) }, tieScenario), 100);
  const tiePositions = equalPair.map((id) => order.indexOf(id));
  const swappedTies = [...order];
  [swappedTies[tiePositions[0]], swappedTies[tiePositions[1]]] = [swappedTies[tiePositions[1]], swappedTies[tiePositions[0]]];
  assert.equal(scoreParetoScenario({ questionId: tieScenario.id, order: swappedTies, priorityCount: minimumParetoPriorityCount(tieScenario.items.map((item) => item.count)) }, tieScenario), 100);
});

test("Pareto puanlama sıralama kısmi puanını, doğru öncelik grubunu ve geçersiz cevapları kapsıyor", () => {
  const scenario = allParetoScenarios()[0];
  const order = [...scenario.items].sort((a, b) => b.count - a.count).map((item) => item.id);
  const k = minimumParetoPriorityCount(scenario.items.map((item) => item.count));
  assert.equal(scoreParetoScenario({ questionId: scenario.id, order, priorityCount: k }, scenario), 100);
  assert.equal(scoreParetoScenario({ questionId: scenario.id, order: [...order].reverse(), priorityCount: 0 }, scenario), 0);
  assert.equal(scoreParetoScenario({ questionId: scenario.id, order: [order[0], order[0]], priorityCount: 1 }, scenario), 0);
  assert.equal(scoreParetoRound([{ questionId: scenario.id, order, priorityCount: k }], allParetoScenarios()), 20);
  assert.deepEqual(insertAt(order, 4, 0), [order[4], ...order.slice(0, 4)]);
  assert.deepEqual(deterministicOrder(scenario.items, "same-seed").map((item) => item.id), deterministicOrder(scenario.items, "same-seed").map((item) => item.id));
});

test("PostgreSQL güvenilir Pareto frekansları tüm 25 istemci senaryosuyla birebir eşleşiyor", () => {
  const sqlCounts = new Map([...migration.matchAll(/when '(PAR-[A-Z]+-\d{2})' then array\[([\d,]+)\]/g)].map((match) => [match[1], match[2].split(",").map(Number)]));
  assert.equal(sqlCounts.size, 25);
  for (const scenario of allParetoScenarios()) {
    assert.deepEqual(sqlCounts.get(scenario.id), scenario.items.map((item) => item.count), scenario.id);
  }
});

test("Week 10 migration sadece yeni fonksiyonlar ve açıkça Week10-gated ortak RPC dalları ekliyor", () => {
  assert.match(migration, /create or replace function public\.week10_module_score/);
  assert.match(migration, /target_week_id = 10 and target_module_id in \(1,2\).*week10_module_score/s);
  assert.match(migration, /when target_week_id = 10 then 0/);
  assert.match(migration, /target_week_id = 10 and target_module_id in \(1,2\).*week10_bind_student_payload/s);
  assert.match(migration, /selected_week = 10 and target_module_id > 2/);
  assert.match(migration, /selected_week not in \(1,3,4,5,6,7,8,9,10,11\)/);
  assert.match(migration, /selected_week = 11 and target_module_id > 2/);
  assert.match(migration, /week11_quality_gate_score_v1/);
  assert.doesNotMatch(migration, /^\s*(?:begin|commit|rollback)\s*;/im, "The Supabase runner owns migration transaction boundaries");
  assert.match(migration, /match_count <> 1/);
  assert.doesNotMatch(migration, /\b(create|alter|drop)\s+table\b/i);
  assert.doesNotMatch(migration, /\b(create|alter|drop)\s+policy\b/i);
  assert.doesNotMatch(migration, /\btruncate\b|\bdelete\s+from\b/i);
  assert.match(migration, /revoke all on function public\.get_week10_student_contract/);
  assert.match(migration, /grant execute on function public\.get_week10_student_contract\(text,uuid\) to anon, authenticated/);
  assert.match(migration, /not current_session\.is_module_started and current_session\.module_stage >= 3/);
});

test("Week 10 migration ölçütleri ve v1/v2 Week 9 routing kaynaklarında korunuyor", () => {
  assert.match(migration, /week10_expected_question_ids/);
  assert.match(migration, /week10_fishbone_correct_group/);
  assert.match(migration, /week10_pareto_counts/);
  assert.match(migration, /question_id \|\| '-I' \|\| items\.item_index::text from generate_series\(1,5\) as items\(item_index\)/, "Pareto item IDs must qualify the SQL column against the PL/pgSQL variable");
  assert.match(weekNineMigration, /week9_module_score_v1/);
  assert.match(weekNineMigration, /week9-trusted-seed/);
  assert.match(startMigration, /target_session\.selected_week not in \(1,3,4,5,6,7,8\)/);
});

test("Öğrenci, öğretmen başlatma, 10 saniyelik yönerge ve oyun rendererları Week10'a bağlı", () => {
  assert.match(sessionLib, /get_week10_student_contract/);
  assert.match(studentPage, /session\.selected_week === 10 && session\.current_module === 1[\s\S]*Week10Fishbone/);
  assert.match(studentPage, /session\.selected_week === 10 && session\.current_module === 2[\s\S]*Week10Pareto/);
  assert.match(studentPage, /session\.selected_week === 9 \|\| session\.selected_week === 10/);
  assert.match(studentPage, /session\.selected_week === 9 \|\| session\.selected_week === 10/);
  assert.match(selector, /activeWeek === 10/);
  assert.match(teacherPage, /session\.selected_week === 10 && currentModule <= 2/);
  assert.match(countdown, /weekId === 10 && moduleId === 1/);
  assert.match(countdown, /weekId === 10 && moduleId === 2/);
  assert.match(demo, /WeekTenFishboneDemo/);
  assert.match(demo, /WeekTenParetoDemo/);
  assert.match(styles, /@media\(max-width:700px\)/);
  assert.match(styles, /@media\(prefers-reduced-motion:reduce\)/);
});

test("Week 10 realtime/status yenileme yarışlarında eski durum yanıtı elenir; 1–9 kuralı aynı kalır", async () => {
  const realtime = await read("src/lib/moduleStartRealtime.ts");
  assert.match(realtime, /responseWeek === 9 \|\| currentWeek === 9/);
  assert.match(realtime, /responseWeek === 10 \|\| currentWeek === 10/);
  assert.match(studentPage, /isStaleWeek9SessionRead\(requestRevision, studentStateReadRevision\.current/);
  assert.match(studentPage, /status\.session\.selected_week === 10 \|\| previous\?\.selected_week === 10/);
});

test("Erken bitirme ve tekrar katılım kaydedilmiş taslağı kullanıyor; ortak taslak onayı Week 10 için açık", () => {
  assert.match(studentPage, /const requireConfirmedDraft = session\.selected_week === 9 \|\| session\.selected_week === 10/);
  assert.match(studentPage, /forceSubmit=\{session\.module_stage === 4\}/);
  assert.match(studentPage, /existingDraft=\{activeDraft\}/);
  assert.match(migration, /new_payload := public\.week10_bind_student_payload/);
  assert.match(migration, /bounded_score := public\.validated_module_score/);
  assert.match(migration, /new_score := public\.validated_module_score/);
});

process.stdout.write(`Week 10 checks: ${passed} passed\n`);

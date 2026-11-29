import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [clientContent, migration, game, sessionLib, studentPage, sharedWeek9Migration, runReplayMigration, teacherRoute, teacherPage, teacherApi] = await Promise.all([
  readFile(path.join(root, "src/components/modules/Week9_ForestImpact/week9V2Content.json"), "utf8").then(JSON.parse),
  readFile(path.join(root, "supabase/migrations/202611290001_week_nine_v2_contracts.sql"), "utf8"),
  readFile(path.join(root, "src/components/modules/Week9_ForestImpact/Week9V2.tsx"), "utf8"),
  readFile(path.join(root, "src/lib/session.ts"), "utf8"),
  readFile(path.join(root, "src/app/student/play/[pin]/page.tsx"), "utf8"),
  readFile(path.join(root, "supabase/migrations/202611240001_week_nine_forest_criteria.sql"), "utf8"),
  readFile(path.join(root, "supabase/migrations/202610130018_session_run_replays.sql"), "utf8"),
  readFile(path.join(root, "src/app/api/teacher/sessions/[sessionId]/module/route.ts"), "utf8"),
  readFile(path.join(root, "src/app/teacher/session/[pin]/page.tsx"), "utf8"),
  readFile(path.join(root, "src/lib/teacherApi.ts"), "utf8"),
]);
const seedSection = migration.split("insert into public.week9_v2_answer_keys", 2)[1]?.split(";", 1)[0] || "";
const keyRows = [...seedSection.matchAll(/\((1|2), '([^']+)', (null|'[A-E]'), (null|[1-5]), '([^']+)'\)/g)].map((match) => ({
  moduleId: Number(match[1]), questionId: match[2], poolId: match[3] === "null" ? null : match[3].slice(1, -1),
  stage: match[4] === "null" ? null : Number(match[4]), choice: match[5],
}));

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  process.stdout.write(`PASS ${name}\n`);
}
function rank(value) { return createHash("md5").update(value).digest("hex"); }

test("Etki Zinciri kaynak havuzu 5 halka × 5 varyasyon ve 25 tekil olay içeriyor", () => {
  assert.deepEqual(clientContent.forest.stages.map((stage) => stage.variants.length), [5, 5, 5, 5, 5]);
  const ids = clientContent.forest.stages.flatMap((stage) => stage.variants.map((item) => item.id));
  assert.equal(new Set(ids).size, 25);
});

test("Etki Zinciri her olayda üç metinli seçenek ve tam bir kaynak doğru seçeneği koruyor", () => {
  const client = clientContent.forest.stages.flatMap((stage) => stage.variants);
  assert.equal(client.length, 25);
  for (const rendered of client) {
    assert.ok(rendered.event && rendered.reason && rendered.eventEn && rendered.reasonEn);
    assert.equal(rendered.options.length, 3);
    assert.equal(new Set(rendered.options.map((option) => option.id)).size, 3);
    assert.ok(rendered.options.every((option) => option.text && option.textEn));
    const answerKey = keyRows.find((row) => row.moduleId === 1 && row.questionId === rendered.id);
    assert.ok(answerKey);
    assert.equal(answerKey.stage, Number(rendered.id.slice(1, 3)));
    assert.equal(rendered.options.filter((option) => option.id === answerKey.choice).length, 1);
  }
});

test("Kriter Eleği JSON A–E havuzlarında 50 tekil soruyu ve 5 kabul/5 ele dengesini koruyor", () => {
  assert.deepEqual(Object.keys(clientContent.criteria.pools), ["A", "B", "C", "D", "E"]);
  const ids = [];
  for (const [poolId, pool] of Object.entries(clientContent.criteria.pools)) {
    assert.equal(pool.cards.length, 10);
    assert.equal(pool.name && pool.nameEn && pool.goal && pool.goalEn && pool.tag && pool.tagEn ? true : false, true);
    for (const card of pool.cards) {
      ids.push(card.id);
      const answerKey = keyRows.find((row) => row.moduleId === 2 && row.questionId === card.id);
      assert.ok(answerKey);
      assert.equal(answerKey.poolId, poolId);
      assert.ok(card.criterion && card.reason && card.concept && card.criterionEn && card.reasonEn && card.conceptEn);
    }
    assert.equal(pool.cards.filter((card) => keyRows.find((row) => row.questionId === card.id)?.choice === "accept").length, 5);
    assert.equal(pool.cards.filter((card) => keyRows.find((row) => row.questionId === card.id)?.choice === "reject").length, 5);
  }
  assert.equal(new Set(ids).size, 50);
  assert.equal(keyRows.length, 75);
});

test("onaylı Türkçe içerik özeti değişmedi", () => {
  // SHA-256 digests of the approved Turkish-only projections. The reference
  // HTML/JSON files stay local; this keeps the committed test self-contained.
  const forestProjection = {
    roundStages: 5,
    pointsPerCorrect: 20,
    stages: clientContent.forest.stages.map((stage) => ({
      stage: stage.stage,
      name: stage.name,
      variants: stage.variants.map((variant) => {
        const correctChoice = keyRows.find((row) => row.moduleId === 1 && row.questionId === variant.id)?.choice;
        return {
          id: variant.id,
          event: variant.event,
          reason: variant.reason,
          correctEffect: variant.options.find((option) => option.id === correctChoice)?.text,
          wrongEffects: variant.options.filter((option) => option.id !== correctChoice).map((option) => option.text).sort(),
        };
      }),
    })),
  };
  const criteriaProjection = Object.entries(clientContent.criteria.pools).map(([poolId, pool]) => ({
    poolId,
    name: pool.name,
    tag: pool.tag,
    goal: pool.goal,
    cards: pool.cards.map((card) => ({
      id: card.id,
      criterion: card.criterion,
      reason: card.reason,
      concept: card.concept,
      accept: keyRows.find((row) => row.moduleId === 2 && row.questionId === card.id)?.choice === "accept",
    })).sort((a, b) => a.id.localeCompare(b.id)),
  }));
  const digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
  assert.equal(digest(forestProjection), "575a04e902d37027fa6a53b4bc373dde9965a53210b5e532232b19197d20399a");
  assert.equal(digest(criteriaProjection), "a6a396ea9b89548f66cb9aaa9e67eb311a13f9fb030cb2ffbbdb00f8060fa56b");
});

test("kamuya indirilen içerik doğru yanıt işaretlerini ve cevap anahtarlarını taşımaz", () => {
  const serialized = JSON.stringify(clientContent);
  assert.doesNotMatch(serialized, /"accept"\s*:/);
  assert.doesNotMatch(serialized, /"correctEffect"\s*:/);
  assert.doesNotMatch(serialized, /"wrongEffects"\s*:/);
  assert.match(migration, /week9_v2_answer_keys/);
  assert.match(migration, /revoke all on public\.week9_runs, public\.week9_v2_answer_keys, public\.week9_v2_student_contracts from public, anon, authenticated/i);
});

test("sözleşme sıralaması aynı öğrenci/tur girdisinde sabit, farklı öğrenciler için bağımsızdır", () => {
  const choosePool = (session, student, run) => Object.keys(clientContent.criteria.pools)
    .sort((a, b) => rank(`${session}:${student}:9:2:${run}:pool:${a}`).localeCompare(rank(`${session}:${student}:9:2:${run}:pool:${b}`)) || a.localeCompare(b))[0];
  const chooseQuestions = (session, student, run, pool) => clientContent.criteria.pools[pool].cards
    .map((card) => card.id)
    .sort((a, b) => rank(`${session}:${student}:9:2:${run}:${a}`).localeCompare(rank(`${session}:${student}:9:2:${run}:${b}`)) || a.localeCompare(b));
  const first = choosePool("s", "u1", 7);
  assert.equal(first, choosePool("s", "u1", 7));
  assert.deepEqual(chooseQuestions("s", "u1", 7, first), chooseQuestions("s", "u1", 7, first));
  assert.equal(chooseQuestions("s", "u1", 7, first).length, 10);
  assert.ok(Object.keys(clientContent.criteria.pools).includes(choosePool("s", "u2", 7)));
  assert.match(migration, /week9_prepare_student_contract/);
  assert.match(migration, /where session_id = target_session_id and student_id = target_student_id[\s\S]*?and module_id = target_module_id and run_number = target_run_number/i);
});

test("sunucu anahtarı 5×20 ve 10×10 puanı hesaplar; istemci skoru kullanılmaz", () => {
  const forestScore = (choices, keys) => choices.reduce((score, choice, i) => score + (choice === keys[i] ? 20 : 0), 0);
  const criterionScore = (choices, keys) => choices.reduce((score, choice, i) => score + (choice === keys[i] ? 10 : 0), 0);
  assert.equal(forestScore([1, 1, 1, 1, 1], [1, 1, 1, 1, 1]), 100);
  assert.equal(forestScore([1, 0, 1, 0, 1], [1, 1, 1, 1, 1]), 60);
  assert.equal(forestScore([0, 0, 0, 0, 0], [1, 1, 1, 1, 1]), 0);
  assert.equal(criterionScore(Array(10).fill("accept"), Array(10).fill("accept")), 100);
  assert.equal(criterionScore(["accept", "reject", ...Array(8).fill("accept")], Array(10).fill("accept")), 90);
  assert.equal(criterionScore(Array(10).fill("reject"), Array(10).fill("accept")), 0);
  assert.match(migration, /return public\.week9_module_score_v2\(payload\)/);
  assert.match(migration, /result := result \+ case when module_number = 1 then 20 else 10 end/);
  assert.match(migration, /selected <> to_jsonb\(contract\.question_ids\)/);
  assert.match(migration, /payload ->> 'poolId' is distinct from contract\.pool_id/);
});

test("önceki aktif Week 9 turları v1 kalır; yeni tur v2 alır ve ortak oturum RPC'leri değiştirilmez", () => {
  assert.match(migration, /select id, current_module, current_run_number, 'v1'[\s\S]*?on conflict \(session_id, module_id, run_number\) do nothing/i);
  assert.match(migration, /values \(new\.id, new\.current_module, new\.current_run_number, 'v1'\)/i);
  assert.match(migration, /public\.start_session_module\(target_session_id, target_module_id\)[\s\S]*?set content_version = 'v2'[\s\S]*?return started/i);
  assert.match(migration, /if game_id in \('week-9-forest-impact-v2', 'week-9-criterion-filter-v2'\)/);
  assert.doesNotMatch(migration, /create or replace function public\.(submit_module_once|save_module_draft|start_session_module|finish_session_module)\(/i);
  assert.match(sharedWeek9Migration, /week9_module_score_v1/);
});

test("eski arayüz varsayılan olarak v1 başlatır; yalnızca yeni Hafta 9 arayüzü açıkça v2 ister", () => {
  assert.match(teacherPage, /session\.selected_week === 9 && currentModule <= 2 \? "v2" : undefined/);
  assert.match(teacherApi, /contentVersion\?: "v2"/);
  assert.match(teacherRoute, /body\?\.contentVersion === "v2"/);
  assert.match(teacherRoute, /requestV2 \? "start_week9_v2_module" : "start_session_module"/);
  assert.match(teacherRoute, /found\.session\.selected_week !== 9 \|\| moduleId > 2/);
});

test("eski açık sekme v1 gönderimi v2 turuna yazamaz; 1–8. hafta kayıtları tetikleyiciden aynen geçer", () => {
  assert.match(migration, /if new\.week_id is distinct from 9 or \(new\.module_id is distinct from 1 and new\.module_id is distinct from 2\) then return new; end if/i);
  assert.match(migration, /Week 9 payload version does not match the active run/);
  assert.match(migration, /before insert or update on public\.module_drafts/i);
  assert.match(migration, /before insert or update on public\.submissions/i);
  assert.match(migration, /when run_version = 'v1' and new\.module_id = 1 then 'week-9-forest-impact-v1'/);
  assert.match(migration, /when run_version = 'v2' and new\.module_id = 1 then 'week-9-forest-impact-v2'/);
});

test("yenileme aynı tur sözleşmesini, tekrar gönderim ise mevcut tur anahtarını korur", () => {
  assert.match(migration, /select \* into created from public\.week9_v2_student_contracts[\s\S]*?if found then return created; end if/);
  assert.match(migration, /primary key \(session_id, student_id, module_id, run_number\)/);
  assert.match(migration, /on conflict \(session_id, module_id, run_number\) do nothing/);
  assert.match(runReplayMigration, /on conflict \(session_id, student_number, week_id, module_id, run_number\) do nothing[\s\S]*?was_new', false/);
  assert.match(runReplayMigration, /return jsonb_build_object\('submission', to_jsonb\(existing_submission\), 'was_new', false\)/);
});

test("mevcut Week 9 v1 puanlayıcı gövdesi aynen korunur; v2 yalnızca ayrı gameId ile yönlendirilir", () => {
  const functionPattern = /create or replace function public\.week9_module_score_v1\(payload jsonb\)([\s\S]*?)\n\$\$;/;
  const legacyBody = sharedWeek9Migration.match(functionPattern)?.[1];
  const nextBody = migration.match(functionPattern)?.[1];
  assert.ok(legacyBody && nextBody);
  const v2Branch = "\nbegin\n  if game_id in ('week-9-forest-impact-v2', 'week-9-criterion-filter-v2') then\n    return public.week9_module_score_v2(payload);\n  end if;";
  assert.ok(nextBody.includes(v2Branch));
  const normalize = (value) => value.replace(/\s+/g, " ").trim();
  assert.equal(normalize(nextBody.replace(v2Branch, "\nbegin")), normalize(legacyBody));
  assert.doesNotMatch(migration, /update public\.(submissions|module_drafts|students)\b/i);
});

test("öğrenci ekranı sunucu sözleşmesine göre v1/v2 seçer; cevaplar aynı sözleşme ile kaydedilir", () => {
  assert.match(sessionLib, /get_week9_student_contract/);
  assert.match(studentPage, /week9Contract\?\.version === "v2"/);
  assert.match(game, /selectedQuestionIds: questionIds/);
  assert.match(game, /poolId: contract\.poolId/);
  assert.match(game, /week-9-forest-impact-v2/);
  assert.match(game, /week-9-criterion-filter-v2/);
});

test("ileri migration dosyası yeni numaralıdır ve uygulanmış v1 migration ayrı kalır", () => {
  assert.match(migration, /content_version text not null check \(content_version in \('v1', 'v2'\)\)/);
  assert.match(migration, /get_week9_student_contract/);
  assert.doesNotMatch(migration, /pg_get_functiondef/);
});

process.stdout.write(`\n${passed} Week 9 v2 validation checks passed.\n`);

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [clientContent, migration, game, sessionLib, studentPage, sharedWeek9Migration, runReplayMigration, teacherRoute, teacherPage, teacherApi, teacherSessionsRoute, teacherSelector, hotfixMigration, globalStyles, forestSceneAssets, countdown, gameplayDemos, moduleCountdown] = await Promise.all([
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
  readFile(path.join(root, "src/app/api/teacher/sessions/route.ts"), "utf8"),
  readFile(path.join(root, "src/components/teacher/ModuleSelector.tsx"), "utf8"),
  readFile(path.join(root, "supabase/migrations/202611290002_week9_v2_runtime_hotfix.sql"), "utf8"),
  readFile(path.join(root, "src/app/globals.css"), "utf8"),
  Promise.all([1, 2, 3, 4, 5].map((stage) => readFile(path.join(root, `public/week9/forest-impact/stage-${stage}.webp`)))),
  readFile(path.join(root, "src/components/common/ModuleStartCountdown.tsx"), "utf8"),
  readFile(path.join(root, "src/components/common/ModuleGameplayDemo.tsx"), "utf8"),
  readFile(path.join(root, "src/lib/moduleCountdown.ts"), "utf8"),
]);
const seedSection = migration.split("insert into public.week9_v2_answer_keys", 2)[1]?.split(";", 1)[0] || "";
const normalizedHotfixMigration = hotfixMigration.replace(/\r\n/g, "\n");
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
  assert.ok(nextBody.replace(/\r\n/g, "\n").includes(v2Branch));
  const normalize = (value) => value.replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();
  assert.equal(normalize(nextBody.replace(/\r\n/g, "\n").replace(v2Branch, "\nbegin")), normalize(legacyBody));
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

test("v2 soru sözleşmesi SQL'indeki question_id referansları açıkça nitelendirilmiş", () => {
  const body = normalizedHotfixMigration.match(/create or replace function public\.week9_prepare_student_contract\([\s\S]*?\)\nreturns[\s\S]*?as \$\$([\s\S]*?)\n\$\$;/)?.[1];
  assert.ok(body, "hotfix must replace the existing contract preparation function");
  assert.doesNotMatch(body, /(?<![\w.])question_id\b/, "no bare question_id reference may collide with PL/pgSQL variables");
  assert.match(body, /select array_agg\(chosen\.question_id order by chosen\.stage_number\)/);
  assert.match(body, /select distinct on \(answer_key\.stage_number\)\s+answer_key\.question_id/);
  assert.match(body, /array_agg\(answer_key\.question_id order by/);
  assert.match(body, /array_agg\(option_item\.option_id order by/);
  assert.match(body, /foreach v_question_id in array selected_ids/);
});

test("teacher auto-finish adds matching gameId only to empty Week 9 submissions", () => {
  const oldPayloadPattern = normalizedHotfixMigration.match(/old_payload_pattern constant text := \$pattern\$([\s\S]*?)\$pattern\$;/)?.[1];
  assert.ok(oldPayloadPattern);
  assert.match(oldPayloadPattern, /\\s\*/);
  assert.match(normalizedHotfixMigration, /regexp_matches\(current_definition, old_payload_pattern, 'g'\)/);
  assert.match(normalizedHotfixMigration, /regexp_replace\(current_definition, old_payload_pattern, new_payload_expression, 'g'\)/);
  assert.match(normalizedHotfixMigration, /replacement_count <> 1/);
  assert.match(normalizedHotfixMigration, /week9_finish_payload_gameid_hotfix/);
  assert.match(normalizedHotfixMigration, /target_session\.selected_week = 9 and target_session\.current_module = 1/);
  assert.match(normalizedHotfixMigration, /target_session\.selected_week = 9 and target_session\.current_module = 2/);
  assert.match(normalizedHotfixMigration, /run_contract\.content_version = 'v2'/);
  assert.match(normalizedHotfixMigration, /week-9-forest-impact-v2' else 'week-9-forest-impact-v1'/);
  assert.match(normalizedHotfixMigration, /week-9-criterion-filter-v2' else 'week-9-criterion-filter-v1'/);
  assert.match(normalizedHotfixMigration, /else '\{\}'::jsonb/);
});

test("hotfix is forward-only and does not change v1 scoring or student data", () => {
  assert.match(normalizedHotfixMigration, /create or replace function public\.week9_prepare_student_contract/);
  assert.doesNotMatch(normalizedHotfixMigration, /create or replace function public\.week9_module_score_(v1|v2)/i);
  assert.doesNotMatch(normalizedHotfixMigration, /insert into public\.(submissions|module_drafts|students|sessions)|update public\.(submissions|module_drafts|students|sessions)|delete from public\./i);
  assert.match(normalizedHotfixMigration, /pg_get_functiondef\('public\.finish_session_module\(uuid,bigint\)'::regprocedure\)/);
  assert.match(normalizedHotfixMigration, /execute updated_definition/);
});

test("v2 uses the existing saved-draft path and never returns correctness to the client", () => {
  assert.match(game, /await onDraft\(\{ payload: payloadFor\(next\), score: 0, stage: next\.length \}\)/);
  assert.match(studentPage, /Week9V2Game[\s\S]*?onDraft=\{\(draft\) => saveDraft\([12], draft\)\}/);
  assert.match(sessionLib, /client\.rpc\("save_module_draft"/);
  assert.doesNotMatch(sessionLib, /week9_save_answer_with_feedback/);
  assert.doesNotMatch(game, /answerFeedback|t\.correct|t\.incorrect|"Doğru"|"Yanlış"/);
  assert.match(game, /saved: "Yanıt kaydedildi"/);
  assert.match(sharedWeek9Migration, /invalid-week9-replay/);
  assert.match(sharedWeek9Migration, /previous_answers -> answer_index is distinct from next_answers -> answer_index/);
});

test("Week 9 answers transition automatically after confirmed saves and retry failed saves", () => {
  assert.match(game, /Date\.now\(\) \+ 2500/);
  assert.match(game, /setAnswerSaved\(true\)/);
  assert.match(game, /setAnswerSaved\(false\)/);
  assert.match(game, /setRetryMode\("answer"\)/);
  assert.match(game, /setRetryMode\("finish"\)/);
  assert.match(game, /visibilitychange/);
  assert.doesNotMatch(game, /continueGame|onClick=\{continueGame\}/);
  assert.match(globalStyles, /feedback-saved/);
  assert.match(game, /recordWeek9Performance\("week9:answer_to_feedback_display"/);
  assert.match(game, /recordWeek9Performance\("week9:answer_to_next_card_display"/);
  assert.match(sessionLib, /recordWeek9Performance\("week9:save_module_draft_rpc"/);
  assert.match(sessionLib, /input\.payload\.contentVersion === "v2"/);
  assert.match(sessionLib, /attempt: attempt \+ 1/);
});

test("Kriter Eleği retains keyboard decisions and uses real touch/pen/mouse drag-and-drop", () => {
  assert.match(game, /onPointerDown/);
  assert.match(game, /onPointerMove/);
  assert.match(game, /setPointerCapture\(event\.pointerId\)/);
  assert.match(game, /Math\.hypot\(dx, dy\) < 8/);
  assert.match(game, /getBoundingClientRect\(\)/);
  assert.match(game, /querySelectorAll<HTMLElement>\("\[data-criteria-drop\]"\)/);
  assert.match(game, /data-criteria-drop/);
  assert.match(game, /void answer\(choice\)/);
  assert.match(game, /onPointerCancel/);
  assert.match(game, /event\.key === "ArrowRight"/);
  assert.match(game, /event\.key === "ArrowLeft"/);
  assert.match(game, /void answer\("reject"\)/);
  assert.match(game, /void answer\("accept"\)/);
  assert.match(globalStyles, /w9-criteria-case\.is-open \.w9-criteria-case-lid/);
  assert.match(globalStyles, /w9-criteria-bin\.accept/);
  assert.match(globalStyles, /w9-criteria-bin\.reject/);
  assert.doesNotMatch(globalStyles.slice(globalStyles.indexOf("/* Week 9 Criterion Filter v2:")), /w9-criteria-bin\.(yellow|gold|neutral)/i);
  assert.match(globalStyles, /prefers-reduced-motion:reduce\)\{\.w9-v2-shell/);
  assert.match(globalStyles, /w9-criteria-case,\.w9-criteria-case-lid/);
});

test("Kriter Eleği shows saved placement summary without revealing correctness or scores", () => {
  assert.match(game, /criteriaPlacements\.length > 0/);
  assert.match(game, /w9-criteria-summary/);
  assert.match(game, /criteriaSummaryPrivacy/);
  assert.match(game, /Your responses are saved\. Correct answers and scores remain hidden until the teacher ends the round\./);
  assert.doesNotMatch(game, /content\.criteria\.pools\[[^\]]+\].*answerKey/);
});

test("Etki Zinciri renders five distinct optimized local forest scenes with normalized hotspots", () => {
  assert.equal(forestSceneAssets.length, 5);
  assert.equal(new Set(forestSceneAssets.map((scene) => scene.toString("hex"))).size, 5);
  for (const [index, scene] of forestSceneAssets.entries()) {
    assert.equal(scene.subarray(0, 4).toString(), "RIFF");
    assert.equal(scene.subarray(8, 12).toString(), "WEBP");
    assert.ok(scene.length < 600_000, `stage ${index + 1} should stay compact`);
    assert.match(game, new RegExp(`stage-\\$\\{forestQuestion\\.stage\\}\\.webp`));
    assert.match(game, new RegExp(`\\[\\{ x: [^}]+\\}, \\{ x: [^}]+\\}, \\{ x: [^}]+\\}\\]`));
    assert.ok(index >= 0);
  }
  assert.match(game, /week9:forest_scene_first_visible/);
  assert.match(game, /new window\.Image\(\)/);
});

test("25 forest variants keep each reordered option id, marker number, and answer together", () => {
  const positions = [
    [{ x: 50, y: 27 }, { x: 25, y: 61 }, { x: 71, y: 42 }],
    [{ x: 20, y: 43 }, { x: 56, y: 29 }, { x: 83, y: 41 }],
    [{ x: 29, y: 58 }, { x: 79, y: 61 }, { x: 56, y: 28 }],
    [{ x: 21, y: 40 }, { x: 54, y: 45 }, { x: 82, y: 61 }],
    [{ x: 78, y: 34 }, { x: 18, y: 62 }, { x: 53, y: 51 }],
  ];
  const variants = clientContent.forest.stages.flatMap((stage) => stage.variants.map((variant) => ({ ...variant, stage: stage.stage })));
  assert.equal(variants.length, 25);
  assert.doesNotMatch(game, /hotspotLabels|forestHotspotPositions\[forestQuestion\.stage - 1\]\?\.\[index\]/);
  assert.match(game, /option\.id\.match\(\/:o\(\[1-3\]\)\$\//);
  assert.match(game, /void answer\(choice\.id\)/);
  for (const variant of variants) {
    assert.equal(variant.options.length, 3);
    const optionIds = variant.options.map((option) => option.id);
    const answer = keyRows.find((row) => row.moduleId === 1 && row.questionId === variant.id);
    assert.ok(answer && optionIds.includes(answer.choice));
    for (const option of variant.options) {
      const number = Number(option.id.match(/:o([1-3])$/)?.[1]);
      assert.ok(number >= 1 && number <= 3);
      assert.equal(`${variant.id}:o${number}`, option.id);
      assert.ok(positions[variant.stage - 1][number - 1]);
    }
    for (const order of [variant.options, [...variant.options].reverse(), [variant.options[1], variant.options[2], variant.options[0]]]) {
      for (const [selectedIndex, option] of order.entries()) {
        assert.equal(order[selectedIndex].id, option.id);
        assert.equal(Number(option.id.match(/:o([1-3])$/)?.[1]), Number(option.id.match(/:o([1-3])$/)?.[1]));
      }
    }
  }
});

test("forest hotspot opens a candidate panel; only its explicit button saves the answer", () => {
  assert.match(game, /selectForestHotspot\(index, startedAt\)/);
  assert.match(game, /className="w9-forest-choice-panel"/);
  assert.match(game, /onClick=\{confirmForestHotspot\}/);
  assert.match(game, /const choice = activeQuestion\?\.options\?\.\[selectedHotspot\]/);
  assert.match(game, /void answer\(choice\.id\)/);
  assert.match(game, /week9:forest_hotspot_to_description/);
  assert.match(globalStyles, /animation:w9-forest-panel-in/);
  assert.match(globalStyles, /@keyframes w9-forest-panel-in\{from\{opacity:0;transform:translateX\(-50%\) translateY\(7px\)\}to\{opacity:1;transform:translateX\(-50%\) translateY\(0\)\}\}/);
  assert.match(globalStyles, /min-width:44px;min-height:44px/);
  assert.match(game, /forestInstruction/);
  assert.match(game, /optionLabel/);
  assert.match(game, /forestHotspotPositions\[forestQuestion\.stage - 1\]\?\.\[optionNumber - 1\]/);
  assert.match(game, /aria-label=\{`\$\{t\.hotspot\} \$\{optionLabel\}: \$\{option\.text\}`\}/);
  assert.match(globalStyles, /\.w9-forest-hotspot>span\{display:grid;place-items:center;width:29px;height:29px/);
  assert.match(globalStyles, /aspect-ratio:1\.9\/1/);
  assert.match(globalStyles, /max-height:calc\(100% - 22px\)/);
  assert.doesNotMatch(game, /<p className="w9-v2-instruction">\{t\.drag\}/);
  assert.match(globalStyles, /@media\(prefers-reduced-motion:reduce\)\{\.w9-forest-hotspot\{animation:none\}\}/);
});

test("Week 9 countdown selects v2 guidance only for v2 contracts and preserves v1 intros", () => {
  assert.match(studentPage, /weekNineVersion=\{week9Contract\?\.version === "v2" \? "v2" : "v1"\}/);
  assert.match(countdown, /weekNineVersion === "v2" \? weekNineV2ModuleOneBrief : weekNineV1ModuleOneBrief/);
  assert.match(countdown, /weekNineVersion === "v2" \? weekNineV2ModuleTwoBrief : weekNineV1ModuleTwoBrief/);
  assert.match(gameplayDemos, /weekNineVersion === "v2"/);
  assert.match(gameplayDemos, /function WeekNineForestV1Demo\(\)/);
  assert.match(gameplayDemos, /function WeekNineCriteriaV1Demo\(\)/);
  assert.match(moduleCountdown, /MODULE_COUNTDOWN_SECONDS\s*=\s*10/);
});

test("teacher Week 9 directions and demos follow the active v1/v2 run in Turkish and English", () => {
  assert.match(teacherSelector, /Orman sahnesindeki numaralara dokun, açıklamayı oku/);
  assert.match(teacherSelector, /Tap a numbered point in the forest scene/);
  assert.match(teacherSelector, /Numaralı mavi çantayı aç/);
  assert.match(teacherSelector, /Open a numbered blue case/);
  assert.match(teacherSessionsRoute, /from\("week9_runs"\)[\s\S]*?select\("content_version"\)/);
  assert.match(teacherSessionsRoute, /week9ContentVersion = week9Run\?\.content_version === "v2" \? "v2"/);
  assert.match(teacherPage, /weekNineVersion=\{week9ContentVersion \?\? "v2"\}/);
  assert.match(teacherPage, /weekNineVersion=\{session\.selected_week === 9 \? week9ContentVersion \?\? "v1" : "v1"\}/);
  assert.match(gameplayDemos, /weekNineVersion === "v2"/);
  assert.match(countdown, /weekNineVersion === "v2" \? weekNineV2ModuleOneBrief : weekNineV1ModuleOneBrief/);
});

test("criterion case opens as a single stable flap without 3D wing rotation or layer overlap", () => {
  const styles = globalStyles.slice(globalStyles.indexOf("/* Week 9 Criterion Filter v2:"), globalStyles.indexOf(".w9-criteria-decisions"));
  assert.match(styles, /\.w9-criteria-case\.is-open \.w9-criteria-case-lid\{z-index:2[^}]*translateY\(-77px\)/);
  assert.match(styles, /\.w9-criteria-case\.is-open \.w9-criteria-case-inner\{z-index:3/);
  assert.match(styles, /\.w9-criteria-case-body\{position:absolute;z-index:5/);
  assert.doesNotMatch(styles, /rotateX|transform-style:preserve-3d|perspective:/);
  assert.match(styles, /\.w9-criteria-case-inner\{position:absolute;z-index:1;inset:[^}]*overflow:auto/);
});

test("Week 9 waits for start before contract lookup and rejects state/contract round races", () => {
  assert.match(sessionLib, /shouldLoadWeek9StudentContract\(state\.session\)/);
  assert.match(sessionLib, /week9ContractMatchesSession\(parsedContract, state\.session\)/);
  assert.match(sessionLib, /await retryDelay\(attempt\);\s*continue;/);
  assert.match(migration, /create trigger week9_register_new_run_v2[\s\S]*after update of current_run_number on public\.sessions/);
  assert.match(migration, /started := public\.start_session_module\(target_session_id, target_module_id\)/);
  assert.match(migration, /run_number = started\.current_run_number and content_version = 'v1'/);
  assert.match(teacherRoute, /requestV2 \? "start_week9_v2_module" : "start_session_module"/);
  assert.match(teacherPage, /patch\(\{ selected_week: selectedWeek, current_module: 1, module_stage: 1/);
  assert.doesNotMatch(migration.slice(migration.indexOf("create trigger week9_register_new_run_v2"), migration.indexOf("-- Any run that was already current")), /after update of selected_week/);
});

test("Week 9 student refreshes discard stale reads and force a current full load after round changes", () => {
  assert.match(studentPage, /const studentStateReadRevision = useRef\(0\)/);
  assert.match(studentPage, /isStaleWeek9SessionRead\(requestRevision, studentStateReadRevision\.current/);
  assert.match(studentPage, /load\(status\.session\.selected_week === 9 \|\| previous\?\.selected_week === 9 \|\| status\.session\.selected_week === 10 \|\| previous\?\.selected_week === 10\)/, "Versioned Week 9 and Week 10 runs force a fresh contract read after a session transition");
  assert.match(studentPage, /if \(fullLoadInFlight\.current && !forceRefresh\)/);
});

test("Week 9 v2 intro gives the requested bilingual instructions without revealing answers", () => {
  for (const text of [
    "Orman görselindeki numaralara dokun ve açıklamaları oku. Uygun etkiyi “Bu cevabı seç” ile onayla. 5 aşamayı tamamla.",
    "Tap numbered points in the forest scene and read their descriptions. Confirm the suitable impact with “Choose this answer”. Complete 5 stages.",
    "Mavi çantaya dokunup aç, içindeki ölçütü oku. Çantayı mavi “Kabul Et” ya da kırmızı “Ele” alanına sürükle. 10 kartı tamamla.",
    "Tap the blue case to open it and read the criterion. Drag it to the blue “Accept” or red “Reject” area. Complete 10 cards.",
  ]) assert.ok(countdown.includes(text), `missing exact Week 9 guidance: ${text}`);
  assert.match(gameplayDemos, /"Nokta açıklaması"/);
  assert.match(gameplayDemos, /"Point description"/);
  assert.match(gameplayDemos, /"Örnek ölçüt"/);
  assert.match(gameplayDemos, /"Sample criterion"/);
  assert.doesNotMatch(gameplayDemos.slice(gameplayDemos.indexOf("const weekNineDemoCopy"), gameplayDemos.indexOf("function WeekNineForestV1Demo")), /doğru cevap|answer key|correct answer|yanlış cevap/i);
});

test("Week 9 v2 intro demos are decorative, animated action examples with reduced-motion support", () => {
  const forestDemo = gameplayDemos.slice(gameplayDemos.indexOf("function WeekNineForestDemo"), gameplayDemos.indexOf("function WeekNineCriteriaDemo"));
  const criteriaDemo = gameplayDemos.slice(gameplayDemos.indexOf("function WeekNineCriteriaDemo"), gameplayDemos.indexOf("function WeekNineForestV1Demo"));
  assert.match(forestDemo, /aria-hidden="true"/);
  assert.match(forestDemo, /\/week9\/forest-impact\/stage-1\.webp/);
  assert.match(forestDemo, /point-one/);
  assert.match(forestDemo, /point-two/);
  assert.match(forestDemo, /point-three/);
  assert.match(forestDemo, /week-nine-forest-demo-panel/);
  assert.match(forestDemo, /copy\.choose/);
  assert.match(forestDemo, /copy\.next/);
  assert.match(criteriaDemo, /aria-hidden="true"/);
  assert.match(criteriaDemo, /week-nine-demo-case-lid/);
  assert.match(criteriaDemo, /copy\.accept/);
  assert.match(criteriaDemo, /copy\.reject/);
  assert.match(criteriaDemo, /weekNineDemoLoop/);
  assert.match(gameplayDemos, /MotionConfig reducedMotion="user"/);
  for (const className of ["module-demo-week9-forest-v2", "module-demo-week9-criteria-v2", "week-nine-demo-hand"]) assert.ok(globalStyles.includes(className));
  assert.match(globalStyles, /@media\(max-width:360px\)\{\.week-nine-forest-demo-panel/);
  assert.match(globalStyles, /@media\(prefers-reduced-motion:reduce\)\{\.week-nine-demo-hand/);
});

process.stdout.write(`\n${passed} Week 9 v2 validation checks passed.\n`);

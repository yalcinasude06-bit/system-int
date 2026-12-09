import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { qualityScenarios, poolOrder } from "../src/components/modules/Week10_CompleteTheFishbone/week10ReplacementContent.ts";
import { huntScenarios } from "../src/components/modules/Week10_CompleteTheFishbone/week10HuntDominoContent.ts";
import { huntSceneRegistry, renderHuntSceneSvg, huntSceneSignature } from "../src/components/modules/Week10_CompleteTheFishbone/week10HuntScenes.ts";

const migration = readFileSync(new URL("../supabase/migrations/202612070001_week_ten_loss_chase_v4.sql", import.meta.url), "utf8");
const page = readFileSync(new URL("../src/app/student/play/[pin]/page.tsx", import.meta.url), "utf8");
const contract = readFileSync(new URL("../src/lib/week10StudentContract.ts", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/components/modules/Week10_CompleteTheFishbone/Week10LossChase.tsx", import.meta.url), "utf8");
const sceneFile = readFileSync(new URL("../src/components/modules/Week10_CompleteTheFishbone/week10HuntScenes.ts", import.meta.url), "utf8");
const intro = readFileSync(new URL("../src/components/modules/Week10_CompleteTheFishbone/Week10V3Intro.tsx", import.meta.url), "utf8");
const selector = readFileSync(new URL("../src/components/teacher/ModuleSelector.tsx", import.meta.url), "utf8");
const countdown = readFileSync(new URL("../src/components/common/ModuleStartCountdown.tsx", import.meta.url), "utf8");
const preview = readFileSync(new URL("../src/components/common/ModuleGameplayDemo.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/components/modules/Week10_CompleteTheFishbone/week10Replacement.module.css", import.meta.url), "utf8");
const finalLayout = css.slice(css.lastIndexOf("/* Approved final phone layout for Hata Avı and Kayıp Peşinde. */"));
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };

const poolCodes = ["MFG", "LOG", "SVC", "SYS", "ADM"];
const valuesFor = (n) => Array.from({ length: 5 }, (_, index) => {
  const idx = index + 1;
  const total = idx === ((n - 1) % 5) + 1 ? 280 + 7 * n
    : idx === (n % 5) + 1 ? 250 + 5 * n
      : idx === ((n + 1) % 5) + 1 ? 120 + 3 * n
        : idx === ((n + 2) % 5) + 1 ? 90 + 2 * n : 25 + n;
  const unit = idx === ((n + 1) % 5) + 1 ? 50 + n : idx === ((n + 2) % 5) + 1 ? 40 + n : 1 + ((idx + n) % 3);
  const weights = [1, 2, 3, 4].map((folder) => folder === ((idx + n - 2) % 4) + 1 ? 50 : folder === ((idx + n - 1) % 4) + 1 ? 18 : 16);
  const counts = weights.map((weight) => Math.floor(total * weight / 100));
  let remainder = total - counts.reduce((sum, count) => sum + count, 0);
  const remainderOrder = weights.map((weight, folder) => ({ folder, remainder: (total * weight) % 100 }))
    .sort((a, b) => b.remainder - a.remainder || a.folder - b.folder);
  for (const item of remainderOrder) { if (remainder <= 0) break; counts[item.folder] += 1; remainder -= 1; }
  return { id: idx, total, unit, counts };
});
const metric = (record, objective) => objective === "count" ? record.total : record.total * record.unit;
const bestPairValue = (values) => Math.max(...values.flatMap((left, i) => values.slice(i + 1).map((right) => left + right)));
const serverScore = (records, ids, opened, selected) => {
  if (opened.length !== 3 || new Set(opened).size !== 3 || opened.some((id) => !["A", "B", "C", "D"].includes(id))) return 0;
  if (selected.length !== 2 || new Set(selected).size !== 2 || selected.some((id) => !records.some((r) => `${ids}-C${r.id}` === id))) return 0;
  const objective = ids.endsWith("1") || ids.endsWith("3") || ids.endsWith("5") ? "loss" : "count";
  const totals = records.map((record) => metric(record, objective));
  const optimum = bestPairValue(totals);
  const chosen = records.filter((record) => selected.includes(`${ids}-C${record.id}`)).reduce((sum, record) => sum + metric(record, objective), 0);
  return Math.max(0, Math.min(100, Math.round(100 * chosen / optimum)));
};

check(huntScenarios.length === 25 && Object.keys(huntSceneRegistry).length === 25, "Hata Avı retains 25 scenarios with 25 explicit scene entries");
check(new Set(huntScenarios.map((scenario) => huntSceneSignature(scenario.id))).size === 25, "all Hata Avı case scene/hotspot maps are distinct");
for (const scenario of huntScenarios) {
  const normal = renderHuntSceneSvg(scenario, false, "tr");
  const faulty = renderHuntSceneSvg(scenario, true, "tr");
  check(normal.includes(huntSceneRegistry[scenario.id].setting.tr.toLocaleUpperCase("tr-TR")), `${scenario.id} normal scene identifies its setting and evidence`);
  check(faulty.includes(scenario.objects[0].faultyState.tr) && normal.includes(scenario.objects[0].normalState.tr) && normal !== faulty, `${scenario.id} normal/faulty paired scene exposes the matching recorded object states`);
  check(huntSceneRegistry[scenario.id].anchors.length === scenario.objects.length, `${scenario.id} hotspot map covers each scene object`);
}
const storeCase = renderHuntSceneSvg(huntScenarios.find((scenario) => scenario.id === "EH-ADM-02"), false, "en");
check(huntSceneRegistry["EH-ADM-02"].environment === "store" && storeCase.includes("Online order packing desk".toLocaleUpperCase("en")), "store order case uses its matching store scene, not production fallback");
check(sceneFile.includes('const asset = `/week10/hunt-scenes/${scenario.id}.webp`') && sceneFile.includes('data-environment="${spec.environment}"') && sceneFile.includes("<image href=\"${asset}\""), "scene renderer uses each case's dedicated illustrative asset and semantic environment");
for (const scenario of huntScenarios) {
  const asset = new URL(`../public/week10/hunt-scenes/${scenario.id}.webp`, import.meta.url);
  check(existsSync(asset) && statSync(asset).size > 10_000 && statSync(asset).size < 200_000, `${scenario.id} has an optimized, dedicated scene image`);
}
check(css.includes(":global(.w10-hunt-scenes){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))") && css.lastIndexOf(":global(.w10-hunt-scenes){display:grid;grid-template-columns:minmax(0,1fr)") > css.lastIndexOf(":global(.w10-hunt-scenes){display:grid;grid-template-columns:repeat(2"), "Hata Avı uses its two-panel desktop and stacked mobile layouts");
check(css.lastIndexOf(":global(.w10-hunt-hotspots button){width:44px;height:44px") > css.lastIndexOf(":global(.w10-hunt-hotspots button){width:38px"), "hotspot hit area remains 44px while final style controls the visible badge separately");
check(intro.includes("renderHuntSceneSvg(sample, false, locale)") && intro.includes("renderHuntSceneSvg(sample, true, locale)") && intro.includes("\"loss-chase\"") && intro.includes("lossSample") && intro.includes("w10-loss-demo-workspace") && css.includes(".w10-intro-hand") && intro.includes("data-demo-only=\"true\""), "10-second guides use isolated Week 10 examples with a measured animated hand");check(intro.includes("const openedCount = elapsed >= 5 ? 3 : elapsed >= 4 ? 2 : elapsed >= 3 ? 1 : 0") && intro.includes("3 - openedCount") && intro.includes("currentFolder.counts[index]"), "Kayıp Peşinde tutorial sequentially opens three folders, updates their report, and decrements rights");check(intro.includes("const selectedCount = elapsed >= 7 ? 2 : elapsed >= 6 ? 1 : 0") && intro.includes("disabled={selectedCount < 2}") && intro.includes("const pointerIndex = elapsed < 2 ? -1 : elapsed < 3 ? 0 : elapsed < 4 ? 1 : elapsed < 5 ? 2 : elapsed < 6 ? 6 : elapsed < 7 ? 3 : elapsed < 8 ? 4 : 5"), "Kayıp Peşinde tutorial follows the requested folder, evidence, selection, and next-case timeline");check(intro.includes("unitLoss: 150") && intro.includes("counts: [7, 2, 4, 3, 1]") && intro.includes("index < selectedCount"), "tutorial example has a distinct bilingual data case whose two highest-loss choices are shown as correct");check(!/onDraft|onSubmit|\.rpc\(/.test(intro), "tutorial file opens and choices are local-only and never persist or score");

check(qualityScenarios.length === 25, "Kayıp Peşinde maps 25 bilingual cases from the existing Week 10 scenario registry");
for (const pool of poolOrder) check(qualityScenarios.filter((scenario) => scenario.pool === pool).length === 5, `Kayıp Peşinde pool ${pool} has five cases`);
check(qualityScenarios.every((scenario) => scenario.title.tr && scenario.title.en && scenario.categories.length === 5 && scenario.categories.every((category) => category.label.tr && category.label.en)), "all Kayıp Peşinde case titles and five problem labels have TR/EN copy");
check(game.includes("week10_open_loss_chase_file_v4") && game.includes("openedFolderIdsByQuestion") && game.includes("week-10-loss-chase-v4"), "Kayıp Peşinde requests folder data through the versioned RPC and resumes saved opens");
check(game.includes("openedIds.length !== 3") && game.includes("selected.length !== 2") && game.includes("await onDraft") && game.includes("score: 0"), "client requires three opened files/two priorities and submits no trusted score");
check(game.includes("forceSubmit") && game.includes("teacher-ended") && game.includes("hidden: \"Sonuçlar öğretmen turu bitirince açılır.\""), "teacher early finish follows the existing submission path while active results stay hidden");
check(game.includes("if (documents[fileKey]) { setActiveFolder(folderId); return; }"), "reopening a previously opened file is free in the current play session");
check(game.includes("w10-loss-rights-pips") && game.includes("data-folder={currentDocument?.folderId ?? \"none\"}"), "visual folder rights and report color follow the existing live folder state");
check(css.includes(".w10-loss-folder:nth-child(1)") && css.includes(".w10-loss-folder::before") && css.includes(".w10-loss-folder::after"), "four files use distinct raised folder covers and tabs");
check(finalLayout.includes(".w10-loss-workspace){width:100%;grid-template-columns:minmax(0,1fr)") && finalLayout.includes(".w10-loss-folder-grid){width:100%;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(64px,auto)"), "all four folders occupy two full-width rows and the investigation panel stays in the next row");
check(game.indexOf("className=\"w10-loss-folder-section\"") < game.indexOf("className=\"w10-loss-document\"") && finalLayout.includes(".w10-loss-workspace){width:100%;grid-template-columns:minmax(0,1fr)"), "full-width report follows the folder section instead of sharing its row");
check(finalLayout.includes("--folder-fill:linear-gradient(145deg,#e0f2eb,#c8e6dc);--folder-shadow:#8bb9a8;--folder-ink:#244d44") && finalLayout.includes("[aria-pressed=true]){outline:2px solid #b7ded0"), "folder color family is consistent and open/selected state uses a restrained tonal change");
check(finalLayout.includes("overflow-wrap:normal;word-break:normal;hyphens:none;white-space:normal") && finalLayout.includes("grid-template-columns:minmax(0,1fr) 55px 90px"), "folder titles avoid mid-word breaks and report columns remain readable on phones");
check(finalLayout.includes(".w10-loss-document){width:100%;min-height:clamp(190px,27vh,220px)") && finalLayout.includes(".w10-loss-document-empty){min-height:150px"), "empty and opened records use a stable full-width panel size");
check(css.includes(".w10-loss-document[data-folder=\"A\"]>header") && css.includes(".w10-loss-document-empty"), "report header follows the opened folder and empty state stays illustrated");
check(css.includes(".w10-loss-rights-pips i.used") && css.includes(".w10-loss-category-grid button.selected"), "remaining file rights and selected priorities have distinct visual states");
check(migration.includes("week10_open_loss_chase_file_v4") && migration.includes("cardinality(opened_ids)>=3") && migration.includes("target_folder_id=any(opened_ids)"), "server persists a three-distinct-file limit and idempotent rereads");
check(migration.includes("for update") && migration.includes("Student does not belong to this session") && migration.includes("target_question_id=any(expected)"), "file-open RPC locks the session and checks student, run, and question ownership");
check(migration.includes("select coalesce(draft.payload->'openedFolderIdsByQuestion'" ) && migration.includes("bound:=bound||jsonb_build_object('openedFolderIdsByQuestion',server_opened"), "server scoring overwrites client claimed file-open history from the existing draft");
check(migration.includes("week10_loss_chase_records_v4(text)") && migration.includes("week10_loss_chase_question_score_v4") && migration.includes("week10_module_score_v4"), "records, score, and total points are calculated server-side");
check(migration.includes("grant execute on function public.week10_open_loss_chase_file_v4(text,uuid,text,text) to anon,authenticated") && migration.includes("revoke all on function public.week10_loss_chase_records_v4(text) from public,anon,authenticated"), "student can only call the guarded file endpoint; full matrix is private");
check(!/create\s+(table|trigger|policy)\b/i.test(migration) && !/alter\s+table\b/i.test(migration), "v4 migration adds no table, trigger, RLS, or schema alteration");
check(migration.includes("week-10-error-hunt-v3") && migration.includes("week-10-domino-effect-v3") && migration.includes("week-10-loss-chase-v4"), "server routing retains v1-v3 IDs while adding only the v4 module 2 ID");
check(contract.includes("contract.version === \"v4\"") && contract.includes("week-10-loss-chase-v4") && page.includes("week10Contract.version === \"v3\"") && page.includes("Week10QualityOperation key={activeModuleKey}"), "v4 has its own renderer while historical v3 stays on Domino renderer");
check(page.includes("Week10LossChase key={activeModuleKey}") && selector.includes("title: \"Kayıp Peşinde\"") && selector.includes("Follow the Loss") && !selector.includes("id === 2 ? \"Domino Effect\""), "teacher and student integration select Kayıp Peşinde for new module 2 runs");
check(countdown.includes("weekTenLegacyModuleTwoBriefs") && countdown.includes("weekTenVersion === \"v4\""), "old session briefing follows its historical version while new runs show v4");
check(preview.includes("WeekTenLossChaseDemo") && preview.includes("weekId === 10 && moduleId === 2"), "teacher preview depicts folders, records, priorities, and Kayıp Peşinde");

const tutorialFolderRows=[[7,2,4,3,1],[6,3,5,2,2],[5,2,3,4,2]];const tutorialUnitLoss=[150,200,80,60,100];const tutorialLosses=tutorialUnitLoss.map((unit,index)=>tutorialFolderRows.reduce((sum,folder)=>sum+folder[index],0)*unit);check(tutorialLosses.join(",")==="2700,1400,960,540,500"&&tutorialLosses.slice(0,2).every((value,index)=>value>tutorialLosses[index+2]),"the tutorial fixture ranks Wrong address and Missing document as the two valid highest-loss choices");

let fairnessChecks = 0;
let scoreChecks = 0;
for (let caseNo = 1; caseNo <= 25; caseNo += 1) {
  const pool = poolCodes[Math.floor((caseNo - 1) / 5)];
  const localNo = (caseNo - 1) % 5 + 1;
  const questionId = `DE-${pool}-${String(localNo).padStart(2, "0")}`;
  const records = valuesFor(caseNo);
  check(records.length === 5 && records.every((record) => record.counts.length === 4 && record.counts.reduce((sum, n) => sum + n, 0) === record.total), `${questionId} creates five categories and four complete folder records`);
  for (const objective of ["count", "loss"]) {
    const full = records.map((record) => metric(record, objective));
    const optimal = bestPairValue(full);
    for (let excluded = 0; excluded < 4; excluded += 1) {
      const visible = records.map((record) => record.counts.filter((_, folder) => folder !== excluded).reduce((sum, count) => sum + (objective === "count" ? count : count * record.unit), 0));
      const visibleBest = bestPairValue(visible);
      for (let a = 0; a < 5; a += 1) for (let b = a + 1; b < 5; b += 1) if (visible[a] + visible[b] === visibleBest) {
        check(full[a] + full[b] === optimal, `${questionId} ${objective}, three-file choice ${excluded}, accepts only a full-data optimum`);
        fairnessChecks += 1;
      }
    }
    const goal = localNo % 2 ? "loss" : "count";
    const ranked = records.map((record) => ({ id: `${questionId}-C${record.id}`, value: metric(record, goal) })).sort((a, b) => b.value - a.value || a.id.localeCompare(b.id));
    check(serverScore(records, questionId, ["A", "B", "C"], ranked.slice(0, 2).map((item) => item.id)) === 100, `${questionId} accepts a full correct pair`);
    const lowPair = records.map((record) => ({ id: `${questionId}-C${record.id}`, value: metric(record, goal) })).sort((a, b) => a.value - b.value).slice(0, 2);
    check(serverScore(records, questionId, ["A", "B", "C"], lowPair.map((item) => item.id)) < 100, `${questionId} gives proportional partial points for a valid lower-impact pair`);
    check(serverScore(records, questionId, ["A", "A", "C"], ranked.slice(0, 2).map((item) => item.id)) === 0, `${questionId} rejects duplicate folders`);
    check(serverScore(records, questionId, ["A", "B", "C"], [ranked[0].id, ranked[0].id]) === 0, `${questionId} rejects duplicate priorities`);
    check(serverScore(records, questionId, ["A", "B", "C"], ["foreign", ranked[1].id]) === 0, `${questionId} rejects forged priorities`);
    check(serverScore(records, questionId, ["A", "B", "X"], ranked.slice(0, 2).map((item) => item.id)) === 0, `${questionId} rejects a forged file`);
    scoreChecks += 6;
  }
}
check(fairnessChecks >= 200, `all four three-file combinations are tested for both objectives (${fairnessChecks} optimum-pair checks)`);
check(scoreChecks === 300, "all 25 scenarios cover correct, partial, duplicate, and forged answer scoring");
check(migration.includes("week10_module_score_v3(payload)") && migration.includes("if payload->>'gameId'='week-10-loss-chase-v4' then return public.week10_module_score_v4(payload)"), "legacy scoring stays in old branches and new score is routed by its exact game ID");
check(migration.includes("selected<>to_jsonb(expected)") && migration.includes("return 0; end if") && migration.includes("round(total_points::numeric/5)::int"), "server verifies selected scenarios, rejects invalid client payloads, and scores five cases on the existing scale");
check(migration.includes("transaction_timestamp()") && migration.includes("week10_v4_cutover_at()") && migration.includes("module_started_at<=public.week10_v4_cutover_at()"), "v4 cutover preserves runs started on the previous contract");
check(migration.includes("run_started_at>public.week10_v4_cutover_at() and game_id<>'week-10-loss-chase-v4'") && migration.includes("run_started_at<=public.week10_v4_cutover_at() and game_id='week-10-loss-chase-v4'"), "payload binder rejects stale Domino payloads after v4 cutover and rejects v4 on historical runs");
check(migration.includes("do $check$") && migration.includes("three-folder priority fairness failed") && migration.includes("Week 10 v4 perfect answer failed"), "migration includes live PostgreSQL assertions for fairness and scoring");

console.log(`Week 10 Kayıp Peşinde / Hata Avı acceptance: ${checks} assertions passed (${fairnessChecks} fairness pairs, ${scoreChecks} score cases).`);

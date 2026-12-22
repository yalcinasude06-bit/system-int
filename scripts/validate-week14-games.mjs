import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { assemblyBriefs, assemblyCases, assemblyPartReasons, valueCases, valueCasesV1, week14DifficultyOrder } from "../src/components/modules/Week14/content.ts";
import { dropAnswer, gameIdFor, isCorrect, scoreWeek14, tapAssembly, validSelection } from "../src/components/modules/Week14/engine.ts";

for(const [kind,cases] of [["assembly",assemblyCases],["value",valueCases]]) {
  assert.equal(cases.length,5);
  assert.deepEqual(week14DifficultyOrder[kind],["easy","medium","medium","medium","hard"]);
  const attempts=[];
  for(const [index,item] of cases.entries()) {
    assert.equal(new Set(item.parts.map(part=>part.id)).size,item.parts.length,`${kind} ${item.id} unique part IDs`);
    assert.equal(item.answer.length,kind==="assembly"?2:1);
    assert.equal(validSelection(kind,index,item.answer),true);
    const possibilities=kind==="assembly"?item.parts.flatMap(a=>item.parts.filter(b=>a.id<b.id).map(b=>[a.id,b.id])):item.parts.map(part=>[part.id]);
    assert.equal(possibilities.filter(selection=>isCorrect(kind,index,selection)).length,1,`${kind} ${item.id} one correct answer`);
    for(const selection of possibilities)assert.equal(isCorrect(kind,index,selection),selection.every(id=>item.answer.includes(id)),`${kind} ${item.id} correct/wrong`);
    assert.ok(item.name.tr&&item.name.en&&item.brief.tr&&item.brief.en&&item.reason.tr&&item.reason.en&&item.wrong.tr&&item.wrong.en);
    assert.ok(Number.isInteger(20*(index+1)));
    attempts.push({caseId:item.id,selection:item.answer,correct:false});
    assert.equal(scoreWeek14(kind,attempts),20*(index+1));
  }
  assert.equal(scoreWeek14(kind,attempts),100);
  assert.equal(scoreWeek14(kind,[{caseId:cases[1].id,selection:cases[1].answer}]),0);
  assert.equal(scoreWeek14(kind,[attempts[0],attempts[0]]),0);
  assert.equal(scoreWeek14(kind,[...attempts,attempts[4]]),0);
  assert.equal(scoreWeek14(kind,[{caseId:cases[0].id,selection:["invented"]}]),0);
}
assert.ok(assemblyBriefs.handle.tr&&assemblyBriefs.handle.en&&assemblyBriefs.carrier.tr&&assemblyBriefs.carrier.en);
for(const item of assemblyCases)for(const part of item.parts.filter(part=>!item.answer.includes(part.id)))assert.ok(assemblyPartReasons[`${item.id}:${part.id}`]?.tr&&assemblyPartReasons[`${item.id}:${part.id}`]?.en,`${item.id}/${part.id} needs a specific assembly explanation`);
assert.equal(gameIdFor("value"),"week-14-value-v2");
assert.equal(gameIdFor("value",true),"week-14-value-v1");
assert.deepEqual(valueCases.map(item=>item.id),["task-lamp","indoor-box","office-fan","warehouse-light","desktop-labeler"]);
assert.deepEqual(valueCases.map(item=>item.parts.findIndex(part=>part.id===item.answer[0])),[2,0,1,2,3],"answers must not occupy a fixed position");
for(const item of valueCases)for(const part of item.parts.filter(part=>!item.answer.includes(part.id)))assert.ok(part.wrongReason?.tr&&part.wrongReason?.en,`${item.id}/${part.id} needs a specific error`);
const first=tapAssembly(null,"body");assert.deepEqual(first,{selected:"body",answer:null},"one tap only selects");
assert.deepEqual(tapAssembly(first.selected,"body"),{selected:null,answer:null},"same part deselects");
assert.deepEqual(tapAssembly(first.selected,"grip"),{selected:null,answer:["body","grip"]},"second different tap completes");
assert.deepEqual(dropAnswer("assembly","body",null),null,"empty drop is ignored");
assert.deepEqual(dropAnswer("assembly","body","body"),null,"self drop is ignored");
assert.deepEqual(dropAnswer("assembly","body","grip"),["body","grip"],"valid assembly drop completes");
assert.deepEqual(dropAnswer("value","wireless",null),null,"empty removal drop is ignored");
assert.deepEqual(dropAnswer("value","wireless","remove"),["wireless"],"direct removal drop completes");
const legacyAttempts=valueCasesV1.map(item=>({caseId:item.id,selection:item.answer}));
assert.equal(scoreWeek14("value",legacyAttempts,true),100,"v1 draft remains scoreable");
assert.equal(scoreWeek14("value",legacyAttempts),0,"v1 data cannot be scored against v2 key");
assert.equal(scoreWeek14("value",valueCases.map(item=>({caseId:item.id,selection:item.answer})),true),0,"v2 data cannot be scored against v1 key");
const game=await readFile(new URL("../src/components/modules/Week14/index.tsx",import.meta.url),"utf8");
for(const marker of ["onPointerDown","onPointerMove","onPointerUp","onClick","existingDraft","onDraft","forceSubmit","submittedRef.current=true","clearTimers()","setTimeout(()=>advanceRef.current(),2000)","event.detail===0","dropAnswer(","tapAssembly("])assert.ok(game.includes(marker),`game ${marker}`);
assert.ok(!game.includes("data-week14-remove")&&!game.includes("styles.removeZone"),"Value Surgeon has no drag-to-remove target");
assert.ok(game.includes('kind==="value"?choose(part.id):clickPart(event,part.id)'),"Value Surgeon grades the tapped feature directly");
assert.ok(game.includes('kind!=="assembly"||phaseRef.current!=="select"'),"only the assembly game enables pointer dragging");
assert.ok(game.includes("styles.featurePanel")&&game.includes("part.purpose[locale]"),"Value Surgeon shows a separate feature panel and purpose");
assert.ok(game.includes("text.solution")&&game.includes("item.reason[locale]"),"incorrect choices reveal the correct solution separately");
assert.ok(!assemblyBriefs.handle.en.includes("molded as one")&&!assemblyBriefs.desk.en.includes("divider can join"),"assembly prompts must not give away the answer");
assert.ok(!game.includes("onClick={advance}"));
const demo=await readFile(new URL("../src/components/common/ModuleGameplayDemo.tsx",import.meta.url),"utf8");
assert.ok(demo.includes("WeekFourteenDemo")&&demo.includes("useWeekThirteenDemoTime(startedAt)")&&demo.includes('"handle"')&&demo.includes('"task-lamp"'));
const visuals=await readFile(new URL("../src/components/modules/Week14/Visuals.tsx",import.meta.url),"utf8");
const css=await readFile(new URL("../src/components/modules/Week14/week14.module.css",import.meta.url),"utf8");
for(const item of assemblyCases){
  const layout=visuals.split("\n").find(line=>line.trimStart().startsWith(`${item.id}:{`));
  assert.ok(layout,`${item.id} has a scene layout`);
  for(const part of item.parts)assert.ok(layout.includes(`${part.id}:{`),`${item.id}/${part.id} exists as a scene part`);
}
assert.ok(visuals.includes("data-week14-scene-part")&&visuals.includes("onPartPointerDown")&&visuals.includes("week14-assembly-motion"),"real scene parts are interactive and animated");
assert.ok(game.includes("joiningParts=")&&game.includes("onPartPointerDown={pointerDown}"),"game joins real scene parts and accepts scene gestures");
assert.ok(css.includes(".demo :global(.week14-feature-focus)"),"demo SVG focus never falls back to a black rectangle");
assert.ok(demo.includes("week14Styles.demoVisual")&&demo.includes("joiningParts=")&&!demo.includes("week14Styles.demoTarget"),"intro uses the real scene without an overlay target");
const student=await readFile(new URL("../src/app/student/play/[pin]/page.tsx",import.meta.url),"utf8");
assert.ok(student.includes("<Week14Game")&&student.includes("speedBonusEligible = !(session.selected_week === 5"),"Week 14 uses the shared speed-bonus submission flow");
const teacher=await readFile(new URL("../src/components/teacher/ModuleSelector.tsx",import.meta.url),"utf8");
assert.ok(teacher.includes("Part Integrator")&&teacher.includes("Value Surgeon"),"both games remain available in the teacher selector");
const migration=await readFile(new URL("../supabase/migrations/202612210001_week_fourteen_games.sql",import.meta.url),"utf8");
for(const marker of ["week14_assembly_score","week14_value_score","validated_module_score","start_session_module","selected_week = 14 and target_module_id > 2","grant execute","revoke all"])assert.ok(migration.includes(marker),`migration ${marker}`);
const v2Migration=await readFile(new URL("../supabase/migrations/202612210002_week_fourteen_value_v2.sql",import.meta.url),"utf8");
for(const marker of ["week14_value_score_v2","week-14-value-v2","week14_value_score(coalesce","task-lamp","desktop-labeler","grant execute","revoke all"])assert.ok(v2Migration.includes(marker),`v2 migration ${marker}`);
console.log("Week 14: v1/v2 scores, ten new-stage cases, unique answers, interaction decisions and integration checks passed");

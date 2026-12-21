import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { assemblyCases, valueCases } from "../src/components/modules/Week14/content.ts";
import { isCorrect, scoreWeek14, validSelection } from "../src/components/modules/Week14/engine.ts";

for(const [kind,cases] of [["assembly",assemblyCases],["value",valueCases]]) {
  assert.equal(cases.length,5);
  const attempts=[];
  for(const [index,item] of cases.entries()) {
    assert.equal(new Set(item.parts.map(part=>part.id)).size,item.parts.length,`${kind} ${item.id} unique part IDs`);
    assert.equal(item.answer.length,kind==="assembly"?2:1);
    assert.equal(validSelection(kind,index,item.answer),true);
    const possibilities=kind==="assembly"?item.parts.flatMap(a=>item.parts.filter(b=>a.id<b.id).map(b=>[a.id,b.id])):item.parts.map(part=>[part.id]);
    assert.equal(possibilities.filter(selection=>isCorrect(kind,index,selection)).length,1,`${kind} ${item.id} one correct answer`);
    for(const selection of possibilities)assert.equal(isCorrect(kind,index,selection),selection.every(id=>item.answer.includes(id)),`${kind} ${item.id} correct/wrong`);
    assert.ok(item.name.tr&&item.name.en&&item.brief.tr&&item.brief.en&&item.reason.tr&&item.reason.en&&item.wrong.tr&&item.wrong.en);
    attempts.push({caseId:item.id,selection:item.answer,correct:false});
    assert.equal(scoreWeek14(kind,attempts),20*(index+1));
  }
  assert.equal(scoreWeek14(kind,attempts),100);
  assert.equal(scoreWeek14(kind,[{caseId:cases[1].id,selection:cases[1].answer}]),0);
  assert.equal(scoreWeek14(kind,[attempts[0],attempts[0]]),0);
  assert.equal(scoreWeek14(kind,[...attempts,attempts[4]]),0);
  assert.equal(scoreWeek14(kind,[{caseId:cases[0].id,selection:["invented"]}]),0);
}
const game=await readFile(new URL("../src/components/modules/Week14/index.tsx",import.meta.url),"utf8");
for(const marker of ["onPointerDown","onPointerMove","onPointerUp","onClick","existingDraft","onDraft","forceSubmit","submittedRef.current=true","clearTimers()","setTimeout(()=>advanceRef.current(),2000)"])assert.ok(game.includes(marker),`game ${marker}`);
assert.ok(!game.includes("onClick={advance}"));
const demo=await readFile(new URL("../src/components/common/ModuleGameplayDemo.tsx",import.meta.url),"utf8");
assert.ok(demo.includes("WeekFourteenDemo")&&demo.includes("useWeekThirteenDemoTime(startedAt)"));
const migration=await readFile(new URL("../supabase/migrations/202612210001_week_fourteen_games.sql",import.meta.url),"utf8");
for(const marker of ["week14_assembly_score","week14_value_score","validated_module_score","start_session_module","selected_week = 14 and target_module_id > 2","grant execute","revoke all"])assert.ok(migration.includes(marker),`migration ${marker}`);
console.log("Week 14: ten five-stage cases, unique answers, malformed payloads and integration checks passed");

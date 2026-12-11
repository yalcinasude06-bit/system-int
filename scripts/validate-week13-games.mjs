import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { designTasks } from "../src/components/modules/Week13_DesignAndTest/designContent.ts";
import { validateDesign, scoreDesignAttempts } from "../src/components/modules/Week13_DesignAndTest/designEngine.ts";
import { timeCases } from "../src/components/modules/Week13_TimeArchitect/timeContent.ts";
import { evaluateTimePlan, scoreTimeAttempts, simulateTimePlan } from "../src/components/modules/Week13_TimeArchitect/timeEngine.ts";

const designFixtures=[[2,0,0],[1,2,1],[0,0,1],[2,2,0],[1,1,2]];
const expectedDesignCounts=[1,2,2,2,2];
assert.equal(designTasks.length,5);
for(let task=0;task<designTasks.length;task++){
  let accepted=0;
  for(let wheel=0;wheel<3;wheel++)for(let motor=0;motor<3;motor++)for(let body=0;body<3;body++)accepted+=Number(validateDesign(task,[wheel,motor,body]));
  assert.equal(accepted,expectedDesignCounts[task],`design ${task} combinations`);
  assert.equal(validateDesign(task,designFixtures[task]),true);
}
const designAnswers=designTasks.map((task,index)=>({taskId:task.id,choice:designFixtures[index],correct:false}));
assert.equal(scoreDesignAttempts(designAnswers),100,"client correct flag must not affect score");
assert.equal(scoreDesignAttempts(designAnswers.slice(0,3)),60,"valid prefix must retain points");
for(const bad of [
  [{taskId:designTasks[0].id,choice:["2",0,0]}],
  [{taskId:designTasks[0].id,choice:[2,0,0.5]}],
  [{taskId:designTasks[0].id,choice:[2,0]}],
  [{taskId:designTasks[1].id,choice:[2,0,0]}],
  [...designAnswers,designAnswers[4]],
  [designAnswers[0],designAnswers[0]],
])assert.equal(scoreDesignAttempts(bad),0,"malformed design payload must score zero");

const timeFixtures=[[0,2,4,4],[0,1,4,5],[0,2,4,4],[1,3,5,5,3],[0,1,4,3,1]];
const expectedTimeCounts=[1,4,2,3,12];
assert.equal(timeCases.length,5);
for(let caseIndex=0;caseIndex<timeCases.length;caseIndex++){
  const item=timeCases[caseIndex];let accepted=0;
  const vector=Array(item.durations.length).fill(0);
  function visit(task){
    if(task===vector.length){accepted+=Number(evaluateTimePlan(item,vector).ok);return;}
    for(let day=0;day<=item.days-item.durations[task];day++){vector[task]=day;visit(task+1);}
  }
  visit(0);
  assert.equal(accepted,expectedTimeCounts[caseIndex],`${item.id} valid plan count`);
  assert.equal(evaluateTimePlan(item,timeFixtures[caseIndex]).ok,true,`${item.id} fixture`);
  assert.equal(evaluateTimePlan(item,item.initial).ok,false,`${item.id} initial`);
  let sequential=0;const sequentialStart=item.durations.map(duration=>{const start=sequential;sequential+=duration;return start;});
  assert.equal(evaluateTimePlan(item,sequentialStart).ok,false,`${item.id} sequential plan`);
  assert.equal(evaluateTimePlan(item,[...timeFixtures[caseIndex].slice(0,-1),"1"]).ok,false,"string start is invalid");
  const actual=simulateTimePlan(item,item.initial);
  assert.equal(actual.start.length,item.durations.length);
}
const timeAnswers=timeCases.map((item,index)=>({caseId:item.id,start:timeFixtures[index],correct:false}));
assert.equal(scoreTimeAttempts(timeAnswers),100);
assert.equal(scoreTimeAttempts(timeAnswers.slice(0,2)),40);
for(const bad of [
  Array(5).fill(timeAnswers[0]),
  [timeAnswers[1]],
  [timeAnswers[0],timeAnswers[0]],
  [...timeAnswers,timeAnswers[4]],
  [{caseId:timeCases[0].id,start:[0,2,4,"4"]}],
  [{caseId:timeCases[0].id,start:[0,2,4,4.5]}],
  [{caseId:timeCases[0].id,start:[0,2,4]}],
  [{caseId:timeCases[0].id,start:[0,2,4,9]}],
])assert.equal(scoreTimeAttempts(bad),0,"malformed time payload must score zero");

const migration=await readFile(new URL("../supabase/migrations/202612110002_week_thirteen_score_hardening.sql",import.meta.url),"utf8");
for(const token of ["week13_design_score","week13_time_score","is distinct from","small-house","workshop","clinic","school","station","start_session_module","validated_module_score"])
  assert.ok(migration.includes(token),`migration token ${token}`);
const initialMigration=await readFile(new URL("../supabase/migrations/202612110001_week_thirteen_games.sql",import.meta.url),"utf8");
assert.ok(initialMigration.includes("week13_design_score"));

const designView=await readFile(new URL("../src/components/modules/Week13_DesignAndTest/index.tsx",import.meta.url),"utf8");
const timeView=await readFile(new URL("../src/components/modules/Week13_TimeArchitect/index.tsx",import.meta.url),"utf8");
const countdown=await readFile(new URL("../src/components/common/ModuleStartCountdown.tsx",import.meta.url),"utf8");
assert.ok(designView.includes("VehicleArt")&&designView.includes("PartArt"));
assert.ok(!designView.includes("current.terrain"));
assert.ok(timeView.includes("data-taskbar")&&timeView.includes("onPointerMove"));
assert.ok(!timeView.includes("draggable="));
for(const [name,view] of [["design",designView],["time",timeView]]){
  assert.ok(view.includes("setTimeout(()=>{reviewTimerRef.current=null;advanceRef.current()},3000)"),`${name} holds the result for three seconds`);
  assert.ok(view.includes("clearTimeout(reviewTimerRef.current)"),`${name} clears pending transitions`);
  assert.ok(!view.includes("onClick={advance}"),`${name} advances without a manual button`);
  assert.ok(view.includes("submittedRef.current=true"),`${name} guards duplicate submission`);
  assert.ok(view.includes("teacherEndRequestedRef.current=true"),`${name} handles teacher end once`);
}
assert.equal((timeView.match(/className={styles\.cursor}/g)??[]).length,1,"Gantt must use one shared time cursor");
assert.ok(timeView.includes("resultReason")&&timeView.includes("timeTaskNames[failedTask]"),"time failure explains the affected task");
const demo=await readFile(new URL("../src/components/common/ModuleGameplayDemo.tsx",import.meta.url),"utf8");
assert.ok(demo.includes("useWeekThirteenDemoTime(startedAt)"),"demo must share countdown start time");
assert.ok(demo.includes("week13-demo-selection-options")&&demo.includes("designParts[key].map"),"design demo shows the three real part choices");
assert.ok(demo.includes("week13-demo-gantt-axis")&&demo.includes("week13-demo-gantt-track")&&demo.includes("week13-demo-plan-check"),"time demo shows a completed Gantt plan");
assert.ok(!demo.includes("VehicleArt")&&!demo.includes("ConstructionArt"),"demos stay focused on their gameplay interactions");
assert.ok(countdown.includes("startedAt={startedAt}"),"countdown passes shared start time to demo");
for(const title of ["Modül 1: Tasarla ve Test Et","Modül 2: Zaman Mimarı","Module 1: Design and Test","Module 2: Time Architect"])
  assert.ok(countdown.includes(title));
console.log("Week 13: 5×27 design choices, all Gantt plans, malformed payloads and integrations passed");

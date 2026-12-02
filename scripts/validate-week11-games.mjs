import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { investmentCases, INVESTMENT_SCALE_GAME_ID } from "../src/components/modules/Week11_InvestmentScale/investmentScaleContent.ts";
import { paybackYear, scoreInvestmentAttempts } from "../src/components/modules/Week11_InvestmentScale/investmentScaleEngine.ts";
import { qualityCases, QUALITY_GATE_GAME_ID } from "../src/components/modules/Week11_QualityGate/qualityGateContent.ts";
import { correctQualityLine, scoreQualityAttempts, yieldRate } from "../src/components/modules/Week11_QualityGate/qualityGateEngine.ts";

assert.equal(investmentCases.length,5,"Investment Scale must contain five cases");
assert.equal(qualityCases.length,5,"Quality Gate must contain five cases");
assert.equal(INVESTMENT_SCALE_GAME_ID,"week-11-investment-scale-v1");
assert.equal(QUALITY_GATE_GAME_ID,"week-11-quality-gate-v1");

const investmentPerfect=investmentCases.map(item=>({caseId:item.id,selectedYear:paybackYear(item.cost,item.annualBenefit)}));
assert.equal(scoreInvestmentAttempts(investmentPerfect),100,"five correct investment answers must score 100");
assert.equal(paybackYear(72_000,12_000),7,"equal benefit and cost must not count as exceeding cost");
assert.ok(investmentCases.every(item=>paybackYear(item.cost,item.annualBenefit)*item.annualBenefit>item.cost));
assert.ok(investmentCases.every(item=>(paybackYear(item.cost,item.annualBenefit)-1)*item.annualBenefit<=item.cost));

const qualityPerfect=qualityCases.map((item,index)=>({caseId:item.id,selectedLine:correctQualityLine(index)}));
assert.equal(scoreQualityAttempts(qualityPerfect),100,"five correct quality answers must score 100");
assert.deepEqual(qualityPerfect.map(item=>item.selectedLine),["B","A","A","B","A"],"correct answers must be balanced");
assert.ok(qualityCases.every(item=>item.lineA.good<=item.lineA.total&&item.lineB.good<=item.lineB.total));
assert.ok(qualityCases.every(item=>yieldRate(item.lineA)!==yieldRate(item.lineB)),"quality cases may not tie");

const [studentPage,teacherPage,countdown,demo,investmentUi,qualityUi,migration,css]=await Promise.all([
  readFile(new URL("../src/app/student/play/[pin]/page.tsx",import.meta.url),"utf8"),
  readFile(new URL("../src/app/teacher/session/[pin]/page.tsx",import.meta.url),"utf8"),
  readFile(new URL("../src/components/common/ModuleStartCountdown.tsx",import.meta.url),"utf8"),
  readFile(new URL("../src/components/common/ModuleGameplayDemo.tsx",import.meta.url),"utf8"),
  readFile(new URL("../src/components/modules/Week11_InvestmentScale/index.tsx",import.meta.url),"utf8"),
  readFile(new URL("../src/components/modules/Week11_QualityGate/index.tsx",import.meta.url),"utf8"),
  readFile(new URL("../supabase/migrations/202612020042_week_eleven_evaluation_tools.sql",import.meta.url),"utf8"),
  readFile(new URL("../src/components/modules/week11Games.module.css",import.meta.url),"utf8"),
]);
assert.match(studentPage,/selected_week === 11/); assert.match(teacherPage,/selected_week === 11/);
assert.match(countdown,/weekElevenModuleOneBrief/); assert.match(demo,/WeekElevenInvestmentDemo/);
assert.match(investmentUi,/window\.setTimeout\([\s\S]*?,2000\)/); assert.match(qualityUi,/window\.setTimeout\([\s\S]*?,2000\)/);
assert.match(investmentUi,/onDraft/); assert.match(qualityUi,/onDraft/); assert.match(investmentUi,/forceSubmit/); assert.match(qualityUi,/forceSubmit/);
assert.match(css,/\.chooser\{grid-template-columns:minmax\(0,1fr\)/,"investment slider and confirmation must be vertically stacked");
assert.match(qualityUi,/const sampleCount=6;const goodSampleCount=Math\.round\(line\.good\/line\.total\*sampleCount\)/,"quality belts must render a bounded representative sample");
assert.match(qualityUi,/left:\[`\$\{start\}%`,"62%","62%","82%"\]/,"products must pass the QC gate and branch into separate chutes");
assert.match(qualityUi,/top:\[centerTop,centerTop,sortTop,sortTop\]/,"products must align with their respective quality chute");
assert.match(css,/\.productStream\{inset:0;width:auto;display:block;overflow:hidden/,"quality products must be positioned inside the full belt, not a narrow overflowing grid");
assert.match(css,/\.gateArena\{flex:1;align-content:stretch/); assert.match(css,/@media\(max-width:380px\)/);
for(const viewportWidth of [320,360,375,390,430]){const beltWidth=viewportWidth<=380?viewportWidth-42:(viewportWidth-54)/2;const productWidth=Math.max(12,Math.min(16,viewportWidth*.04));assert.ok(beltWidth*.095>=productWidth,`representative products must not overlap at ${viewportWidth}px`);assert.ok(beltWidth*.82+productWidth/2<beltWidth*.95-9,`sorted product must clear the chute icon at ${viewportWidth}px`);}
assert.match(migration,/week11_investment_scale_score_v1/); assert.match(migration,/week11_quality_gate_score_v1/); assert.match(migration,/Patch the current server score router/); assert.match(migration,/Add the Week 11 gate/);
assert.match(css,/@media\(max-width:680px\)/); assert.match(css,/min-height:44px/);
console.log("Week 11 game validation passed: content, scoring, server routing, timing, resume and mobile guards.");

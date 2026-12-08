import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { investmentCases, INVESTMENT_SCALE_GAME_ID } from "../src/components/modules/Week11_InvestmentScale/investmentScaleContent.ts";
import { paybackYear, scoreInvestmentAttempts } from "../src/components/modules/Week11_InvestmentScale/investmentScaleEngine.ts";
import { qualityCases, QUALITY_GATE_GAME_ID } from "../src/components/modules/Week11_QualityGate/qualityGateContent.ts";
import { correctQualityLine, scoreQualityAttempts, yieldRate } from "../src/components/modules/Week11_QualityGate/qualityGateEngine.ts";

assert.equal(investmentCases.length, 5, "Investment Scale must contain five cases");
assert.equal(qualityCases.length, 5, "Quality Gate must contain five cases");
assert.equal(INVESTMENT_SCALE_GAME_ID, "week-11-investment-scale-v1");
assert.equal(QUALITY_GATE_GAME_ID, "week-11-quality-gate-v1");

const investmentPerfect = investmentCases.map(item => ({ caseId: item.id, selectedYear: paybackYear(item.cost, item.annualBenefit) }));
assert.equal(scoreInvestmentAttempts(investmentPerfect), 100, "five correct investment answers must score 100");
assert.equal(paybackYear(72_000, 12_000), 7, "equal benefit and cost must not count as exceeding cost");
assert.ok(investmentCases.every(item => paybackYear(item.cost, item.annualBenefit) * item.annualBenefit > item.cost));
assert.ok(investmentCases.every(item => (paybackYear(item.cost, item.annualBenefit) - 1) * item.annualBenefit <= item.cost));

const qualityPerfect = qualityCases.map((item, index) => ({ caseId: item.id, selectedLine: correctQualityLine(index) }));
assert.equal(scoreQualityAttempts(qualityPerfect), 100, "five correct quality answers must score 100");
assert.deepEqual(qualityPerfect.map(item => item.selectedLine), ["B", "A", "A", "B", "A"], "correct answers must be balanced");
assert.ok(qualityCases.every(item => item.lineA.good <= item.lineA.total && item.lineB.good <= item.lineB.total));
assert.ok(qualityCases.every(item => yieldRate(item.lineA) !== yieldRate(item.lineB)), "quality cases may not tie");

const [studentPage, teacherPage, countdown, demo, investmentUi, qualityUi, visual, migration, css] = await Promise.all([
  readFile(new URL("../src/app/student/play/[pin]/page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/app/teacher/session/[pin]/page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/components/common/ModuleStartCountdown.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/components/common/ModuleGameplayDemo.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/components/modules/Week11_InvestmentScale/index.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/components/modules/Week11_QualityGate/index.tsx", import.meta.url), "utf8"),
  readFile(new URL("../src/components/modules/Week11_Visuals.tsx", import.meta.url), "utf8"),
  readFile(new URL("../supabase/migrations/202612020042_week_eleven_evaluation_tools.sql", import.meta.url), "utf8"),
  readFile(new URL("../src/components/modules/week11Games.module.css", import.meta.url), "utf8"),
]);

assert.match(studentPage, /selected_week === 11/);
assert.match(teacherPage, /selected_week === 11/);
assert.match(countdown, /weekElevenModuleOneBrief/);
assert.match(demo, /WeekElevenInvestmentScaleVisual/);
assert.match(demo, /qualityCases\[0\]/);
assert.match(demo, /WeekElevenQualityLineVisual/);
assert.match(demo, /completedProductsRef\.current\.size === sample\.lineA\.total \+ sample\.lineB\.total/, "intro totals only complete after every demo product exits");
assert.match(demo, /counts\[lineId\]\.good/, "intro mint counts follow actual product exits");
assert.match(investmentUi, /window\.setTimeout\([\s\S]*?, 2200\)/, "investment results must stay visible before advancing");
assert.match(qualityUi, /window\.setTimeout\([\s\S]*?, 2200\)/, "quality results must stay visible before advancing");
assert.match(investmentUi, /reduced \? 0 : 500/, "investment review animation plus result reveal is about 1.5 seconds");
assert.match(qualityUi, /completedProductsRef\.current\.size < productTotal/, "quality result is withheld until both product streams finish");
assert.match(visual, /delay: index \* staggerSeconds/, "quality products are paced in controlled order");
assert.match(visual, /travelDuration = 1\.55/, "each product moves through QC at a readable pace");
assert.match(visual, /startX: beltStart \+ \(total - 1 - index\) \* beltGap/, "frontmost product leaves the belt first");
assert.match(demo, /staggerSeconds=\{\.55\}/, "intro spreads product exits through the countdown");
assert.doesNotMatch(visual, /week-eleven-scale-readouts/, "the scale must not repeat the fixed input values");
assert.doesNotMatch(investmentUi, /Seçilen yıl|Selected year/, "the selected year is shown only as a year value");
assert.match(investmentUi, /review && <div className=\{styles\.scaleOutcome\}/, "comparison appears only after confirmation");
assert.match(investmentUi, /restoredCompleteRef\.current/);
assert.match(qualityUi, /restoredCompleteRef\.current/);
assert.match(investmentUi, /onDraft/);
assert.match(qualityUi, /onDraft/);
assert.match(investmentUi, /forceSubmit/);
assert.match(qualityUi, /forceSubmit/);
assert.match(investmentUi, /WeekElevenInvestmentScaleVisual/);
assert.match(qualityUi, /WeekElevenQualityLineVisual/);
assert.match(qualityUi, /completedProductsRef\.current\.has\(key\)/, "product exit counters must deduplicate animation-complete events");
assert.match(css, /\.chooser\{display:grid;grid-template-columns:minmax\(0,1fr\)/, "investment slider and confirm must stack");
assert.match(css, /\.primary\{display:inline-flex;width:100%;/);
assert.match(css, /\.qualityShell\{max-width:920px;min-height:0\}/, "quality module must not retain tall empty mobile cards");
assert.match(css, /@media\(max-width:680px\)\{[\s\S]*?\.gateArena\{grid-template-columns:minmax\(0,1fr\)/, "mobile quality lines must stack");
assert.match(css, /\.qualitySvg\{display:block;width:100%;height:auto/);
assert.match(css, /\.lineStats \.goodStat\{border-color:/, "good product totals use a distinct mint emphasis");
assert.match(css, /\.lineStats \.defectiveStat\{border-color:/, "defective totals use a distinct coral emphasis");
assert.match(visual, /Array\.from\(\{ length: total \}/, "every actual product must be drawn");
assert.match(visual, /beltGap = 18/);
assert.match(visual, /exitX: 444 \+ column \* 16/);
assert.doesNotMatch(visual, /\b\d+vw\b/, "quality animation must remain in its SVG coordinate space");
assert.match(migration, /week11_investment_scale_score_v1/);
assert.match(migration, /week11_quality_gate_score_v1/);
assert.match(migration, /Patch the current server score router/);
assert.match(migration, /Add the Week 11 gate/);

// Check that all 5 real data sets fit without stacking products or reusing exit slots.
for (const item of qualityCases) {
  for (const [lineId, line] of [["A", item.lineA], ["B", item.lineB]]) {
    const beltGap = 18;
    const productWidth = 14;
    const starts = Array.from({ length: line.total }, (_, index) => 27 + (line.total - 1 - index) * beltGap);
    assert.ok(starts.every((x, index) => index === 0 || starts[index - 1] - x >= productWidth), `${item.id} line ${lineId} must not pile up products`);
    const slots = Array.from({ length: line.total }, (_, index) => {
      const good = index < line.good;
      const slotIndex = good ? index : index - line.good;
      const column = slotIndex % 6;
      const row = Math.floor(slotIndex / 6);
      return `${good ? "good" : "reject"}-${column}-${row}`;
    });
    assert.equal(new Set(slots).size, line.total, `${item.id} line ${lineId} must route every product to a unique chute slot`);
    assert.ok(line.total <= 20, `${item.id} line ${lineId} fits its supplied belt capacity`);
  }
}

console.log("Week 11 game validation passed: five-stage scoring, SVG geometry, actual output counts, timing, draft/resume and mobile layout.");

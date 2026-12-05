import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const auditSource = readFileSync(path.join(projectRoot, "scripts/i18n-audit.mjs"), "utf8");

function runAudit({ week10 = `
const fishboneRows = [["FB-TST-01", "Türkçe başlık", "English title", "Türkçe olay", "English event", [["Türkçe neden", "English cause"]]]];
const paretoPoolDefinitions = [{ labels: [["Üretim", "Manufacturing"]] }];
const paretoRows = [["PAR-TST-01", "Türkçe başlık", "English title", [3, 2]]];
`, replacementWeek10 = `
const funnelRows = [["MFG-01", "Türkçe başlık", "English title", "Türkçe sorun", "English problem", "Türkçe odak", "English focus", "Türkçe neden", "English cause"]];
const qualityRows = [["MFG-01", "Türkçe başlık", "English title", 1, 2, 3, 4, 5, 75, "Türkçe 1", "English 1", "Türkçe 2", "English 2", "Türkçe 3", "English 3", "Türkçe 4", "English 4", "Türkçe 5", "English 5"]];
`, extraFiles = [] } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "i18n-audit-fixture-"));
  const write = (relativePath, contents) => {
    const target = path.join(root, relativePath);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, contents);
  };

  try {
    write("scripts/i18n-audit.mjs", auditSource);
    write("src/lib/i18n/dictionaries.ts", "export const dictionaries = { en: {} };\n");
    write("src/components/modules/Week10_CompleteTheFishbone/week10Content.ts", week10);
    write("src/components/modules/Week10_CompleteTheFishbone/week10ReplacementContent.ts", replacementWeek10);
    symlinkSync(path.join(projectRoot, "node_modules"), path.join(root, "node_modules"), "dir");
    for (const [relativePath, contents] of extraFiles) write(relativePath, contents);
    return spawnSync(process.execPath, ["scripts/i18n-audit.mjs"], { cwd: root, encoding: "utf8" });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const valid = runAudit();
assert.equal(valid.status, 0, `Valid Week 10 tuples should pass:\n${valid.stdout}\n${valid.stderr}`);

const outOfScope = runAudit({
  extraFiles: [["src/components/modules/Week8/sample.ts", `const oldWeekCopy = ["Türkçe", "Türkçe"];\n`]],
});
assert.notEqual(outOfScope.status, 0, "A two-string array outside the Week 10 content file must not bypass the audit");
assert.match(outOfScope.stdout + outOfScope.stderr, /Week8\/sample\.ts/);

const invalidPair = runAudit({
  week10: `const fishboneRows = [["FB-TST-01", "Türkçe başlık", "Başlık hâlâ Türkçe", "Türkçe olay", "English event", [["Türkçe neden", "English cause"]]]];\n`,
});
assert.notEqual(invalidPair.status, 0, "A Turkish value in the Week 10 English tuple position must fail the audit");
assert.match(invalidPair.stdout + invalidPair.stderr, /Başlık hâlâ Türkçe/);

const missingPairMember = runAudit({
  week10: `const fishboneRows = [["FB-TST-01", "Türkçe başlık", "English title", "Türkçe olay", "English event", [["Türkçe neden"]]];\n`,
});
assert.notEqual(missingPairMember.status, 0, "A missing English tuple member must fail the audit");
assert.match(missingPairMember.stdout + missingPairMember.stderr, /Türkçe neden/);

const invalidRow = runAudit({
  week10: `const paretoRows = [["PAR-TST-01", "Türkçe başlık", "", [3, 2]]];\n`,
});
assert.notEqual(invalidRow.status, 0, "A blank Week 10 English row field must fail the audit");
assert.match(invalidRow.stdout + invalidRow.stderr, /Türkçe başlık/);

const invalidReplacementPair = runAudit({
  replacementWeek10: `const funnelRows = [["MFG-01", "Türkçe başlık", "İngilizce olmayan", "Türkçe sorun", "English problem", "Türkçe odak", "English focus", "Türkçe neden", "English cause"]];\n`,
});
assert.notEqual(invalidReplacementPair.status, 0, "A malformed replacement-game TR/EN pair must fail the audit");
assert.match(invalidReplacementPair.stdout + invalidReplacementPair.stderr, /İngilizce olmayan/);

const missingReplacementPair = runAudit({
  replacementWeek10: `const qualityRows = [["MFG-01", "Türkçe başlık", "English title", 1, 2, 3, 4, 5, 75, "Türkçe 1", "English 1"]];\n`,
});
assert.notEqual(missingReplacementPair.status, 0, "An incomplete replacement-game row must fail the audit");
assert.match(missingReplacementPair.stdout + missingReplacementPair.stderr, /Türkçe başlık/);

console.log("i18n audit scope tests: 7 passed (valid legacy/replacement data, out-of-scope data, invalid TR/EN pairs, missing members)");

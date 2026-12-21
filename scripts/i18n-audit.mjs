import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

const projectRoot = process.cwd();
const sourceRoot = path.join(projectRoot, "src");
const dictionariesPath = path.join(sourceRoot, "lib/i18n/dictionaries.ts");
const turkishCharacters = /[ÇĞİÖŞÜçğıöşü]/;

function sourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(target);
    return /\.(?:ts|tsx)$/.test(entry.name) && target !== dictionariesPath ? [target] : [];
  });
}

function loadDictionaryKeys() {
  const source = fs.readFileSync(dictionariesPath, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const auditedModule = { exports: {} };
  vm.runInNewContext(compiled, { module: auditedModule, exports: auditedModule.exports, console });
  return new Set(Object.keys(auditedModule.exports.dictionaries.en));
}

function propertyName(property) {
  return property.name && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) ? property.name.text : "";
}

const week10ContentPath = path.resolve(sourceRoot, "components/modules/Week10_CompleteTheFishbone/week10Content.ts");
const week10ReplacementContentPath = path.resolve(sourceRoot, "components/modules/Week10_CompleteTheFishbone/week10ReplacementContent.ts");

function week10DataRoot(arrayNode, allowedNames) {
  for (let current = arrayNode; current; current = current.parent) {
    if (ts.isVariableDeclaration(current) && ts.isIdentifier(current.name) && allowedNames.includes(current.name.text)) {
      return current.name.text;
    }
  }
  return null;
}

function isValidWeek10Pair(pair) {
  const [turkish, english] = pair.elements;
  const isString = element => Boolean(element) && (ts.isStringLiteral(element) || ts.isNoSubstitutionTemplateLiteral(element));
  return pair.elements.length === 2 && pair.elements.every(isString)
    && Boolean(turkish.text.trim() && english.text.trim())
    && turkishCharacters.test(turkish.text)
    && !turkishCharacters.test(english.text);
}

function isValidWeek10ReplacementRow(row, rootName) {
  const values = row.elements;
  const isPair = (tr, en) => {
    const isString = item => Boolean(item) && (ts.isStringLiteral(item) || ts.isNoSubstitutionTemplateLiteral(item));
    return isString(tr) && isString(en) && Boolean(tr.text.trim() && en.text.trim())
      && tr.text.trim().toLocaleLowerCase() !== en.text.trim().toLocaleLowerCase()
      && !turkishCharacters.test(en.text);
  };
  if (rootName === "funnelRows") {
    return values.length === 9 && values.slice(1).every((item, index) => index % 2 === 0
      ? isPair(item, values[index + 2])
      : true);
  }
  if (rootName === "qualityRows") {
    if (values.length !== 19 || !isPair(values[1], values[2])) return false;
    for (let index = 9; index < 19; index += 2) if (!isPair(values[index], values[index + 1])) return false;
    return true;
  }
  return false;
}

function isWeek10ReplacementLocalizedContent(node, filePath) {
  if (path.resolve(filePath) !== week10ReplacementContentPath) return false;
  for (let current = node.parent; current; current = current.parent) {
    if (!ts.isArrayLiteralExpression(current)) continue;
    const rootName = week10DataRoot(current, ["funnelRows", "qualityRows"]);
    if (!rootName || !isValidWeek10ReplacementRow(current, rootName)) continue;
    const rowId = current.elements[0];
    if (!rowId || !(ts.isStringLiteral(rowId) || ts.isNoSubstitutionTemplateLiteral(rowId))) continue;
    if (rootName === "funnelRows" && /^(MFG|LOG|SVC|SYS|ADM)-/.test(rowId.text)
      || rootName === "qualityRows" && /^(MFG|LOG|SVC|SYS|ADM)-/.test(rowId.text)) return true;
  }
  return false;
}

function isWeek10LocalizedContent(node, filePath) {
  if (path.resolve(filePath) !== week10ContentPath) return false;
  for (let current = node.parent; current; current = current.parent) {
    if (!ts.isArrayLiteralExpression(current)) continue;
    const rootName = week10DataRoot(current, ["fishboneRows", "paretoPoolDefinitions", "paretoRows"]);
    if (!rootName) continue;

    if (current.elements.length === 2 && isValidWeek10Pair(current)) return true;

    const rowId = current.elements[0];
    if (!ts.isStringLiteral(rowId) && !ts.isNoSubstitutionTemplateLiteral(rowId)) continue;
    const ownIndex = current.elements.indexOf(node);
    let pairIndexes = null;
    if (rootName === "fishboneRows" && rowId.text.startsWith("FB-") && (ownIndex === 1 || ownIndex === 2)) pairIndexes = [1, 2];
    if (rootName === "fishboneRows" && rowId.text.startsWith("FB-") && (ownIndex === 3 || ownIndex === 4)) pairIndexes = [3, 4];
    if (rootName === "paretoRows" && rowId.text.startsWith("PAR-") && (ownIndex === 1 || ownIndex === 2)) pairIndexes = [1, 2];
    if (!pairIndexes) continue;
    const pair = { elements: pairIndexes.map(index => current.elements[index]) };
    if (isValidWeek10Pair(pair) && pairIndexes.includes(ownIndex)) return true;
  }
  return false;
}

function isLocalizedContent(node, filePath) {
  for (let current = node.parent; current; current = current.parent) {
    if (ts.isCallExpression(current)) {
      const callee = current.expression;
      if (path.resolve(filePath) === path.resolve(sourceRoot, "components/modules/Week14/content.ts")
        && ts.isIdentifier(callee) && callee.text === "p" && (current.arguments.length === 7 || current.arguments.length === 9)
        && [1, 2, 5, 6].every(index => ts.isStringLiteral(current.arguments[index]))
        && [2, 6].every(index => !turkishCharacters.test(current.arguments[index].text))
        && (current.arguments.length === 7 || ([7, 8].every(index => ts.isStringLiteral(current.arguments[index])) && !turkishCharacters.test(current.arguments[8].text)))) return true;
      if (ts.isIdentifier(callee) && callee.text === "tx" && current.arguments.length === 2) {
        if (isValidWeek10Pair({ elements: current.arguments })) return true;
      }
      // Content-pool constructors receive each Turkish string together with its
      // English counterpart and are typed as Record<Locale, string>.
      if (ts.isIdentifier(callee) && (callee.text === "nodes" || callee.text === "edges")) return true;
      if (current.arguments.length >= 2 && ts.isIdentifier(callee) && ["t", "text", "node", "question", "card", "option", "hints", "buildItems", "l", "m", "q", "f"].includes(callee.text)) return true;
    }
    if (ts.isConditionalExpression(current) && (ts.isStringLiteral(current.whenTrue) || ts.isNoSubstitutionTemplateLiteral(current.whenTrue)) && (ts.isStringLiteral(current.whenFalse) || ts.isNoSubstitutionTemplateLiteral(current.whenFalse))) {
      return true;
    }
    if (ts.isPropertyAssignment(current) && propertyName(current) === "tr" && ts.isObjectLiteralExpression(current.parent)) {
      const keys = new Set(current.parent.properties.filter(ts.isPropertyAssignment).map(propertyName));
      if (keys.has("en")) return true;
    }
  }
  return isWeek10LocalizedContent(node, filePath) || isWeek10ReplacementLocalizedContent(node, filePath);
}

function auditSourceFile(filePath, dictionaryKeys) {
  const source = fs.readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const missing = [];
  const inspect = (node) => {
    const literal = ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : ts.isJsxText(node) ? node.text.trim() : "").replaceAll("&amp;", "&");
    if (literal && turkishCharacters.test(literal) && !isLocalizedContent(node, filePath) && !dictionaryKeys.has(literal)) {
      const position = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
      missing.push(`${path.relative(projectRoot, filePath)}:${position.line + 1} → ${literal}`);
    }
    ts.forEachChild(node, inspect);
  };
  inspect(sourceFile);
  return missing;
}

const dictionaryKeys = loadDictionaryKeys();
const missing = sourceFiles(sourceRoot).flatMap((filePath) => auditSourceFile(filePath, dictionaryKeys));

if (missing.length) {
  console.error("Missing English dictionary entries for user-visible Turkish literals:\n" + missing.join("\n"));
  process.exit(1);
}

console.log("i18n audit passed");

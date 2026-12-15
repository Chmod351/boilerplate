import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { env } from "../apps/api/env";

const PROTECTED_PATHS = ["tsconfig.json", ".husky/", ".github/"] as const;

const IGNORED_ENTRIES = new Set([
  "node_modules",
  ".next",
  "dist",
  "next-env.d.ts",
]);
const SCAN_ROOTS = ["apps", "packages"] as const;
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".mts", ".cts"]);
const TEST_PATTERN = /\.(test|spec)\.(ts|tsx|mts|cts)$/;
const FORBIDDEN_TEST_MODIFIERS = new Set(["only", "skip", "todo"]);

function runGitDiff(args: readonly string[]): readonly string[] {
  try {
    const output = execFileSync("git", [...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return output.length === 0 ? [] : output.split("\n");
  } catch {
    return [];
  }
}

function isProtectedPath(filePath: string): boolean {
  const normalized = filePath.replaceAll("\\", "/");
  return PROTECTED_PATHS.some((rule) =>
    rule.endsWith("/") ? normalized.startsWith(rule) : normalized === rule,
  );
}

function checkProtectedFiles(): readonly string[] {
  if (env.ALLOW_CONFIG_GUARD === "1") {
    return [];
  }
  const changed = new Set<string>([
    ...runGitDiff(["diff", "--name-only", "--cached"]),
    ...runGitDiff(["diff", "--name-only"]),
    ...runGitDiff(["diff", "--name-only", "HEAD~1..HEAD"]),
  ]);
  return [...changed]
    .filter(isProtectedPath)
    .map((file) => `[protected-config] Modification blocked: ${file}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function inspectEmptySource(
  content: string,
  relPath: string,
): readonly string[] {
  return content.trim().length === 0
    ? [`[no-empty-source] Empty source file: ${relPath}`]
    : [];
}

export function inspectPackageManifest(
  content: string,
  relPath: string,
): readonly string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    return [`[invalid-package-json] Invalid or empty manifest: ${relPath}`];
  }
  if (!isRecord(parsed)) {
    return [`[invalid-package-json] Manifest must be an object: ${relPath}`];
  }
  const violations: string[] = [];
  if (typeof parsed.name !== "string" || parsed.name.trim().length === 0) {
    violations.push(`[package-name] Missing package name: ${relPath}`);
  }
  if (parsed.private !== true) {
    violations.push(
      `[package-private] Workspace package must be private: ${relPath}`,
    );
  }
  if (parsed.scripts !== undefined) {
    if (
      !isRecord(parsed.scripts) ||
      !Object.values(parsed.scripts).every(
        (script) => typeof script === "string" && script.trim().length > 0,
      )
    ) {
      violations.push(`[package-scripts] Invalid scripts map: ${relPath}`);
    }
  }
  if (
    relPath.startsWith("apps/") &&
    (!isRecord(parsed.scripts) || Object.keys(parsed.scripts).length === 0)
  ) {
    violations.push(
      `[package-scripts] Application manifest requires scripts: ${relPath}`,
    );
  }
  return violations;
}

function collectPackageManifests(dir: string, acc: string[]): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const entry of entries) {
    if (IGNORED_ENTRIES.has(entry)) {
      continue;
    }
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      collectPackageManifests(fullPath, acc);
      continue;
    }
    if (entry === "package.json") {
      acc.push(fullPath);
    }
  }
}

function hasSourceExtension(fileName: string): boolean {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex === -1) {
    return false;
  }
  return SOURCE_EXTENSIONS.has(fileName.slice(dotIndex));
}

function collectSourceFiles(dir: string, acc: string[]): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const entry of entries) {
    if (IGNORED_ENTRIES.has(entry)) {
      continue;
    }
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      collectSourceFiles(fullPath, acc);
      continue;
    }
    if (hasSourceExtension(entry)) {
      acc.push(fullPath);
    }
  }
}

function findComments(
  sourceFile: ts.SourceFile,
  relPath: string,
): readonly string[] {
  const violations: string[] = [];
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    sourceFile.languageVariant,
    sourceFile.getFullText(),
  );
  let token = scanner.scan();
  while (token !== ts.SyntaxKind.EndOfFileToken) {
    if (
      token === ts.SyntaxKind.SingleLineCommentTrivia ||
      token === ts.SyntaxKind.MultiLineCommentTrivia
    ) {
      const { line } = sourceFile.getLineAndCharacterOfPosition(
        scanner.getTokenStart(),
      );
      violations.push(`[no-comments] ${relPath}:${String(line + 1)}`);
    }
    token = scanner.scan();
  }
  return violations;
}

function getCalleeNames(call: ts.CallExpression): {
  obj: string;
  prop: string;
} {
  if (ts.isIdentifier(call.expression)) {
    return { obj: "", prop: call.expression.text };
  }
  if (ts.isPropertyAccessExpression(call.expression)) {
    const obj = ts.isIdentifier(call.expression.expression)
      ? call.expression.expression.text
      : "";
    return { obj, prop: call.expression.name.text };
  }
  return { obj: "", prop: "" };
}

function isAssertionCall(call: ts.CallExpression): boolean {
  const { obj, prop } = getCalleeNames(call);
  return (
    obj === "expect" ||
    obj === "assert" ||
    prop === "expect" ||
    prop.startsWith("assert")
  );
}

function bodyHasAssertion(node: ts.Node): boolean {
  let found = false;
  const visit = (child: ts.Node): void => {
    if (found) {
      return;
    }
    if (ts.isCallExpression(child) && isAssertionCall(child)) {
      found = true;
      return;
    }
    ts.forEachChild(child, visit);
  };
  ts.forEachChild(node, visit);
  return found;
}

function isForbiddenModifier(obj: string, prop: string): boolean {
  const isSuiteFn = obj === "it" || obj === "test" || obj === "describe";
  return isSuiteFn && FORBIDDEN_TEST_MODIFIERS.has(prop);
}

function inspectTestCall(
  call: ts.CallExpression,
  sourceFile: ts.SourceFile,
  relPath: string,
): readonly string[] {
  const { obj, prop } = getCalleeNames(call);
  const { line } = sourceFile.getLineAndCharacterOfPosition(
    call.getStart(sourceFile),
  );
  const loc = `${relPath}:${String(line + 1)}`;
  if (isForbiddenModifier(obj, prop)) {
    return [`[test-modifier] Forbidden .${prop} at ${loc}`];
  }
  if (obj === "" && (prop === "it" || prop === "test")) {
    const callback = call.arguments[1];
    if (!callback || !bodyHasAssertion(callback)) {
      return [`[empty-test] Test without assertion at ${loc}`];
    }
  }
  return [];
}
function isErrorUnknown(node: ts.Node): boolean {
  const parent = node.parent;

  if (ts.isCatchClause(parent)) {
    return true;
  }

  if (
    (ts.isParameter(parent) || ts.isVariableDeclaration(parent)) &&
    ts.isIdentifier(parent.name)
  ) {
    return parent.name.text === "error" || parent.name.text === "err";
  }

  return false;
}

function inspectBoundaryUnknown(
  node: ts.Node,
  sourceFile: ts.SourceFile,
  relPath: string,
): readonly string[] {
  const isBoundary = relPath.includes("/http/") || relPath.includes("/infra/");
  if (
    !isBoundary ||
    node.kind !== ts.SyntaxKind.UnknownKeyword ||
    isErrorUnknown(node)
  ) {
    return [];
  }

  const { line } = sourceFile.getLineAndCharacterOfPosition(
    node.getStart(sourceFile),
  );
  const location = `${relPath}:${String(line + 1)}`;
  return [
    `[boundary-unknown] Parse with Zod instead of unknown at ${location}`,
  ];
}

function inspectAst(
  sourceFile: ts.SourceFile,
  relPath: string,
  isTest: boolean,
): readonly string[] {
  const violations: string[] = [];
  const visit = (node: ts.Node): void => {
    violations.push(...inspectBoundaryUnknown(node, sourceFile, relPath));
    if (isTest && ts.isCallExpression(node)) {
      violations.push(...inspectTestCall(node, sourceFile, relPath));
    }
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(sourceFile, visit);
  return violations;
}

function inspectFile(filePath: string, rootDir: string): readonly string[] {
  const relPath = relative(rootDir, filePath).replaceAll("\\", "/");
  const content = readFileSync(filePath, "utf8");
  const emptySourceViolations = inspectEmptySource(content, relPath);
  if (emptySourceViolations.length > 0) {
    return emptySourceViolations;
  }
  const sourceFile = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
  );
  const isTest = TEST_PATTERN.test(relPath);
  return [
    ...findComments(sourceFile, relPath),
    ...inspectAst(sourceFile, relPath, isTest),
  ];
}

function main(): void {
  const rootDir = process.cwd();
  const files: string[] = [];
  for (const root of SCAN_ROOTS) {
    collectSourceFiles(join(rootDir, root), files);
  }
  const manifests: string[] = [];
  for (const root of SCAN_ROOTS) {
    collectPackageManifests(join(rootDir, root), manifests);
  }
  const violations: string[] = [...checkProtectedFiles()];
  for (const manifestPath of manifests) {
    const relPath = relative(rootDir, manifestPath).replaceAll("\\", "/");
    violations.push(
      ...inspectPackageManifest(readFileSync(manifestPath, "utf8"), relPath),
    );
  }
  for (const file of files) {
    violations.push(...inspectFile(file, rootDir));
  }
  if (violations.length > 0) {
    process.stderr.write(`${violations.join("\n")}\n`);
    process.exit(1);
  }
  process.stdout.write(
    `repo-guard passed (${String(files.length)} files checked)\n`,
  );
}

if (import.meta.main) {
  main();
}

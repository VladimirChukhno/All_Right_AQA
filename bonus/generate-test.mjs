import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const claudeBin = process.env.CLAUDE_BIN ?? "claude";
const model = process.env.CLAUDE_MODEL ?? "sonnet";
const args = process.argv.slice(2);
const skipRun = args.includes("--no-run");
const inputs = args.filter((a) => !a.startsWith("--"));

if (inputs.length === 0) {
  console.error("Usage: node bonus/generate-test.mjs <test-case.md> [more.md] [--no-run]");
  process.exit(1);
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

function projectContext() {
  const files = [
    join(root, "CLAUDE.md"),
    ...listFiles(join(root, "src", "ui")),
    join(root, "tests", "ui", "checkout.spec.ts"),
  ];
  return files
    .map((file) => `--- ${relative(root, file).replaceAll("\\", "/")} ---\n${readFileSync(file, "utf8")}`)
    .join("\n\n");
}

function buildPrompt(testCase, specName) {
  return [
    "You generate one Playwright + TypeScript spec file for the project below.",
    "Use ONLY the existing page objects, fixtures and test data from the context; do not invent locators, methods or UI texts.",
    "If the test case needs a locator that no page object has, use page.getByTestId with a data-test value that appears in the context, never guess.",
    `The file will be saved as tests/generated/${specName}, so imports start with "../../src/".`,
    'Import test and expect from "../../src/ui/fixtures/ui.fixture".',
    "Follow the conventions from CLAUDE.md: title format, one test.step per step, tags, no comments.",
    "Reply with exactly one ```ts code block and nothing else.",
    "",
    "=== PROJECT CONTEXT ===",
    projectContext(),
    "",
    "=== TEST CASE ===",
    testCase,
  ].join("\n");
}

function callClaude(prompt) {
  const result = spawnSync(claudeBin, ["-p", "--output-format", "text", "--tools", "", "--model", model], {
    input: prompt,
    encoding: "utf8",
    cwd: root,
    maxBuffer: 10 * 1024 * 1024,
    timeout: 300_000,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`claude exited with ${result.status}: ${(result.stderr || result.stdout).trim()}`);
  }
  return result.stdout;
}

function extractCode(output) {
  const match = output.match(/```(?:ts|typescript)?\s*\n([\s\S]*?)```/);
  if (!match) throw new Error(`No code block in model output:\n${output}`);
  return match[1].trimEnd() + "\n";
}

function runSpec(specPath) {
  const result = spawnSync("npx", ["playwright", "test", specPath, "--project=generated", "--reporter=list"], {
    cwd: root,
    encoding: "utf8",
    shell: true,
    env: { ...process.env, FORCE_COLOR: "0" },
  });
  return { passed: result.status === 0, log: `${result.stdout}\n${result.stderr}` };
}

const resultsDir = join(root, "bonus", "results");
const generatedDir = join(root, "tests", "generated");
mkdirSync(resultsDir, { recursive: true });
mkdirSync(generatedDir, { recursive: true });

const summary = [];
for (const input of inputs) {
  const inputPath = resolve(input);
  if (!existsSync(inputPath)) throw new Error(`Input not found: ${inputPath}`);
  const name = basename(inputPath).replace(/\.(md|txt)$/i, "");
  const specName = `${name}.spec.ts`;
  const specPath = join(generatedDir, specName);

  console.log(`\n[${name}] generating with model "${model}"...`);
  const started = Date.now();
  const code = extractCode(callClaude(buildPrompt(readFileSync(inputPath, "utf8"), specName)));
  writeFileSync(specPath, code);
  writeFileSync(join(resultsDir, `${name}.raw.ts.txt`), code);
  console.log(`[${name}] written ${relative(root, specPath)} in ${Math.round((Date.now() - started) / 1000)}s`);

  if (skipRun) {
    summary.push({ name, status: "generated" });
    continue;
  }
  const run = runSpec(relative(root, specPath).replaceAll("\\", "/"));
  writeFileSync(join(resultsDir, `${name}.run.log`), run.log);
  console.log(`[${name}] ${run.passed ? "PASSED" : "FAILED"}`);
  summary.push({ name, status: run.passed ? "passed" : "failed" });
}

console.log("\nSummary:");
for (const item of summary) console.log(`  ${item.name}: ${item.status}`);
process.exit(summary.some((s) => s.status === "failed") ? 1 : 0);

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

function readUtf8(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("required sole-maintainer files exist and contributor templates are removed", () => {
  for (const rel of [
    "LICENSE",
    "MAINTAINERS.md",
    "CITATION.cff",
    "SECURITY.md",
    "package.json",
    "README.md",
    "data/projects.json",
    "scripts/validate.js",
    "scripts/generate-readme.js",
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing ${rel}`);
  }

  for (const removed of [
    "CONTRIBUTING.md",
    ".github/ISSUE_TEMPLATE",
    ".github/PULL_REQUEST_TEMPLATE.md",
  ]) {
    assert.ok(!fs.existsSync(path.join(ROOT, removed)), `Unexpected template present: ${removed}`);
  }

  const license = readUtf8("LICENSE");
  assert.match(license, /MIT License/);
  assert.match(license, /Copyright \(c\) 2026 Abdullah Formuli/);

  const maintainers = readUtf8("MAINTAINERS.md");
  assert.match(maintainers, /Maintained solely by Abdullah Formuli\. No external contributions accepted\./);
  assert.match(maintainers, /authrainmedia@gmail\.com/);

  const citation = readUtf8("CITATION.cff");
  assert.match(citation, /https:\/\/github\.com\/authrain-cloud-abdullahformuli\/awesome-agent-swarm/);

  const security = readUtf8("SECURITY.md");
  assert.match(security, /authrainmedia@gmail\.com/);
  assert.match(security, /No external pull requests or contributions are accepted\./);
});

test("catalog projects data and README autogen sections are well-formed", () => {
  const projects = JSON.parse(readUtf8("data/projects.json"));
  assert.ok(Array.isArray(projects) && projects.length > 0);
  const categories = new Set(projects.map((p) => p.category));
  assert.ok(categories.size >= 5);

  const readme = readUtf8("README.md");
  assert.match(readme, /https:\/\/github\.com\/authrain-cloud-abdullahformuli\/awesome-agent-swarm/);
  assert.match(readme, /Maintained solely by Abdullah Formuli\. No external contributions accepted\./);
  assert.match(readme, /Copyright \(c\) 2026 Abdullah Formuli/);
});

test("no upstream maintainer links or bot PR prompts remain outside curated entries", () => {
  const filesToCheck = [
    "LICENSE",
    "MAINTAINERS.md",
    "CITATION.cff",
    "SECURITY.md",
    "package.json",
    "README.md",
    "scripts/generate-readme.js",
    "scripts/monitor-github.js",
    "scripts/respond-template.js",
    "scripts/sync-link-cleanup-issue.js",
    ".github/workflows/validate.yml",
    ".github/workflows/check-links.yml",
    ".github/workflows/monitor.yml",
    ".github/workflows/update-stars.yml",
  ];
  const forbidden = [
    "evomap.ai",
    "evomap/awesome-agent-swarm",
    "maintained by [evomap",
    "contributing.md",
    "project-submission.yml",
    "@cursoragent",
    "github-actions[bot]",
  ];

  for (const rel of filesToCheck) {
    const content = readUtf8(rel).toLowerCase();
    for (const needle of forbidden) {
      assert.ok(!content.includes(needle), `Forbidden string ${needle} in ${rel}`);
    }
  }
});

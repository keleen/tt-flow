# TT Flow v3 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the verifiable foundation for the TT Flow v3 Codex plugin: package metadata, plugin manifest, main Skill skeleton, source-governance files, and local validation commands.

**Architecture:** This plan creates the smallest plugin repository shape that can be validated before any real delivery workflow is implemented. The foundation keeps deterministic checks in `scripts/`, Skill behavior in `skills/`, and source/license governance in root metadata files. Later plans will add imported methodology Skills, open-source Figma/Playwright Skills, self-authored domain Skills, task runtime scripts, fixtures, and end-to-end workflow validation.

**Tech Stack:** Node.js ESM, `node:test`, `node:assert/strict`, `pnpm`, Codex plugin manifest, Markdown Skill files, JSON governance metadata.

**Spec:** `docs/superpowers/specs/2026-08-18-tt-flow-v3-skill-first-plugin-design.md`

## Global Constraints

- 插件名称为 `tt-flow`，目标版本为 `3.0.0`，主入口限定名为 `$tt-flow:tt-flow`。
- v3 采用 Skill-first 架构，不建设脚本控制平面、后台服务或任务控制台。
- v3 默认没有自有 MCP 和 app；外部工具依赖由具体 Skill 声明。
- v3 只处理已有 Vue、Nuxt、React 和 Next.js Git 仓库，不创建新项目。
- TT Flow 交付工作流内 Git 只读，不提交、不推送、不切分支、不创建 worktree。
- 插件开发过程中的 Git 提交需要用户在执行阶段另行确认；未确认前不执行 `git add` 或 `git commit`。
- 编码前必须完成设计审批和计划包审批。
- 可执行改动必须遵循严格 TDD。
- 自研代码中的全局变量、代码块、方法和函数必须添加合理注释。
- 不主动升级框架、包管理器或无关依赖，不混用包管理器或生成新的锁文件类型。
- 不复制许可证不明确、禁止再分发或仅受产品使用条款约束的 Skill。
- `COMPLETED` 只能在适用门禁通过、P0-P2 清零且证据完整时产生。

---

## Scope Check

The approved spec covers multiple subsystems. This plan intentionally implements only the foundation slice:

- Plugin package and manifest.
- Main `tt-flow` Skill skeleton and references.
- Source and license governance metadata.
- Deterministic plugin validation script.
- `pnpm verify` command for this foundation.

Separate implementation plans will cover:

- Importing and adapting the nine Superpowers methodology Skills.
- Importing and adapting the Open Design and Microsoft Playwright Skills.
- Creating self-authored domain Skills.
- Implementing runtime helper scripts.
- Creating Vue, Nuxt, React, and Next.js fixtures.
- Running full end-to-end plugin validation.

This plan produces working, testable software on its own: a minimal Codex plugin foundation whose metadata, Skill skeleton, and governance files can be validated locally.

## File Structure

- Create `package.json`: repository package metadata, ESM mode, and verification scripts.
- Create `.codex-plugin/plugin.json`: Codex plugin manifest with `tt-flow` name, version `3.0.0`, and `./skills/` Skill directory.
- Create `skills/tt-flow/SKILL.md`: main orchestration Skill skeleton with trigger metadata and runtime boundaries.
- Create `skills/tt-flow/references/workflow.md`: workflow phase reference.
- Create `skills/tt-flow/references/approvals.md`: approval rules reference.
- Create `skills/tt-flow/references/evidence.md`: evidence and report reference.
- Create `UPSTREAM.json`: pinned upstream-source registry with planned baselines and introduced entries.
- Create `THIRD_PARTY_NOTICES.md`: license notice index for currently introduced and planned third-party materials.
- Create `LICENSES/README.md`: local license storage policy.
- Create `scripts/validate-plugin.mjs`: deterministic foundation validator.
- Create `tests/plugin-manifest.test.mjs`: manifest contract tests.
- Create `tests/skill-skeleton.test.mjs`: main Skill skeleton tests.
- Create `tests/governance.test.mjs`: source and license governance tests.
- Create `tests/validate-plugin.test.mjs`: validator success and failure tests.

## Task 1: Package Metadata and Plugin Manifest

**Files:**
- Create: `package.json`
- Create: `.codex-plugin/plugin.json`
- Create: `tests/plugin-manifest.test.mjs`

**Interfaces:**
- Consumes: Approved spec at `docs/superpowers/specs/2026-08-18-tt-flow-v3-skill-first-plugin-design.md`
- Produces: `package.json` scripts `test` and `verify`; manifest fields `name`, `version`, `description`, and `skills`

- [ ] **Step 1: Write the failing manifest contract test and package test script**

Create `package.json` with the minimal script needed to run tests. JSON does not support comments, so field intent is documented in this plan and enforced by tests.

```json
{
  "name": "tt-flow",
  "version": "3.0.0",
  "private": true,
  "type": "module",
  "description": "面向 Vue/Nuxt 与 React/Next.js 的 Skill-first 前端开发交付流程",
  "scripts": {
    "test": "node --test tests/*.test.mjs",
    "verify": "pnpm test && node scripts/validate-plugin.mjs"
  },
  "engines": {
    "node": ">=20"
  }
}
```

Create `tests/plugin-manifest.test.mjs`:

```js
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// PLUGIN_MANIFEST_PATH points to the required Codex plugin manifest.
const PLUGIN_MANIFEST_PATH = new URL('../.codex-plugin/plugin.json', import.meta.url);

// readJsonFile loads a JSON file and returns the parsed object for contract assertions.
async function readJsonFile(fileUrl) {
  const fileText = await readFile(fileUrl, 'utf8');
  return JSON.parse(fileText);
}

test('plugin manifest exposes the tt-flow skill directory', async () => {
  const manifest = await readJsonFile(PLUGIN_MANIFEST_PATH);

  assert.equal(manifest.name, 'tt-flow');
  assert.equal(manifest.version, '3.0.0');
  assert.equal(
    manifest.description,
    '面向 Vue/Nuxt 与 React/Next.js 的 Skill-first 前端开发交付流程',
  );
  assert.deepEqual(manifest.skills, ['./skills/']);
  assert.equal(Object.hasOwn(manifest, 'mcp'), false);
  assert.equal(Object.hasOwn(manifest, 'apps'), false);
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test -- --test-name-pattern "plugin manifest"
```

Expected: FAIL because `.codex-plugin/plugin.json` does not exist. The failure must mention `ENOENT` for `.codex-plugin/plugin.json`.

- [ ] **Step 3: Create the minimal plugin manifest**

Create `.codex-plugin/plugin.json`:

```json
{
  "name": "tt-flow",
  "version": "3.0.0",
  "description": "面向 Vue/Nuxt 与 React/Next.js 的 Skill-first 前端开发交付流程",
  "skills": [
    "./skills/"
  ]
}
```

- [ ] **Step 4: Run the test and verify GREEN**

Run:

```bash
pnpm test -- --test-name-pattern "plugin manifest"
```

Expected: PASS for `plugin manifest exposes the tt-flow skill directory`.

- [ ] **Step 5: Checkpoint**

Run:

```bash
git status --short
```

Expected: `package.json`, `.codex-plugin/plugin.json`, and `tests/plugin-manifest.test.mjs` are changed or untracked. Do not commit unless the user has explicitly authorized Git writes for plugin development.

## Task 2: Main Skill Skeleton and References

**Files:**
- Create: `skills/tt-flow/SKILL.md`
- Create: `skills/tt-flow/references/workflow.md`
- Create: `skills/tt-flow/references/approvals.md`
- Create: `skills/tt-flow/references/evidence.md`
- Create: `tests/skill-skeleton.test.mjs`

**Interfaces:**
- Consumes: Manifest `skills: ["./skills/"]`
- Produces: Main Skill name `tt-flow`, trigger description, and three required reference files

- [ ] **Step 1: Write the failing Skill skeleton test**

Create `tests/skill-skeleton.test.mjs`:

```js
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// MAIN_SKILL_PATH points to the primary orchestration Skill.
const MAIN_SKILL_PATH = new URL('../skills/tt-flow/SKILL.md', import.meta.url);

// REQUIRED_REFERENCE_PATHS list the reference documents that keep SKILL.md concise.
const REQUIRED_REFERENCE_PATHS = [
  '../skills/tt-flow/references/workflow.md',
  '../skills/tt-flow/references/approvals.md',
  '../skills/tt-flow/references/evidence.md',
];

// readTextFile loads Markdown content for structural assertions.
async function readTextFile(fileUrl) {
  return readFile(fileUrl, 'utf8');
}

test('main tt-flow skill has trigger metadata and reference links', async () => {
  const skillText = await readTextFile(MAIN_SKILL_PATH);

  assert.match(skillText, /^---\nname: tt-flow\n/m);
  assert.match(skillText, /^description: .+前端开发需求.+完整交付.+/m);
  assert.match(skillText, /references\/workflow\.md/);
  assert.match(skillText, /references\/approvals\.md/);
  assert.match(skillText, /references\/evidence\.md/);
  assert.match(skillText, /禁止自动执行 Git 写操作/);
});

test('main tt-flow references exist and describe their boundaries', async () => {
  for (const relativePath of REQUIRED_REFERENCE_PATHS) {
    const referenceText = await readTextFile(new URL(relativePath, import.meta.url));
    assert.match(referenceText, /^# /);
    assert.match(referenceText, /TT Flow v3/);
  }
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test -- --test-name-pattern "main tt-flow"
```

Expected: FAIL because `skills/tt-flow/SKILL.md` does not exist. The failure must mention `ENOENT` for `SKILL.md`.

- [ ] **Step 3: Create the main Skill skeleton**

Create `skills/tt-flow/SKILL.md`:

```markdown
---
name: tt-flow
description: "用于用户要求在已有 Vue、Nuxt、React 或 Next.js 仓库中完整交付前端开发需求，包括设计审批、实施计划审批、TDD、独立验收、代码审查、分支评估和证据交付。"
---

# TT Flow v3

Use this Skill when the user asks for a complete frontend development delivery in an existing Vue, Nuxt, React, or Next.js Git repository.

## Required References

- Read `references/workflow.md` before orchestrating phases.
- Read `references/approvals.md` before requesting or verifying approval.
- Read `references/evidence.md` before final validation and delivery reporting.

## Runtime Boundaries

- 禁止自动执行 Git 写操作，包括 `git add`、`git commit`、`git push`、branch、stash、reset、restore、clean、merge、rebase、cherry-pick、revert、fetch、pull、tag 和 worktree 操作。
- Keep orchestration, approval, role isolation, aggregation, and terminal-state decisions in this Skill.
- Delegate implementation, validation, review, and branch assessment to the required specialist Skills.
- Enter `WAITING_USER` when required materials, approval, permissions, or multi-agent capability are unavailable.
```

- [ ] **Step 4: Create workflow reference**

Create `skills/tt-flow/references/workflow.md`:

```markdown
# TT Flow v3 Workflow

TT Flow v3 runs a complete delivery through these phases:

1. Preflight: confirm the current directory is an existing named-branch Git repository and identify the target frontend application.
2. Design: run requirement analysis and brainstorming, then stop after producing `design.md`.
3. Planning: run writing-plans and produce the approval package `implementation-plan.md` plus `test-case.md`.
4. Implementation: use RED-GREEN-REFACTOR through implementation subagents.
5. Validation: run independent E2E, visual, accessibility, SSR, SEO, analytics, or performance checks when applicable.
6. Review: run independent code review and process P0-P2 findings.
7. Finalization: run branch assessment, final verification, evidence indexing, and delivery reporting.

The main Skill coordinates the phases and does not replace specialist Skills.
```

- [ ] **Step 5: Create approvals reference**

Create `skills/tt-flow/references/approvals.md`:

```markdown
# TT Flow v3 Approvals

TT Flow v3 has two mandatory approval gates:

1. Design approval binds to `design.md`.
2. Plan approval binds to `implementation-plan.md`, `test-case.md`, and any referenced subfiles.

Each approval record stores approval time, approved files, SHA-256 hashes, and the user's approval text or message reference.

If approved content changes materially, the corresponding approval is invalid and the task returns to `WAITING_USER`.
```

- [ ] **Step 6: Create evidence reference**

Create `skills/tt-flow/references/evidence.md`:

```markdown
# TT Flow v3 Evidence

TT Flow v3 treats real execution records as the only proof of completion.

Evidence includes command summaries, exit codes, RED and GREEN test results, E2E results, visual results, quality gates, code review findings, branch assessment results, screenshots, diff images, and the distinction between baseline failures and new failures.

`evidence-index.json` records relative path, evidence type, check item, producing role, SHA-256, and redaction status.

`delivery-report.md` summarizes terminal state, requirement completion, approval status, code changes, tests, validations, review findings, integration status, remaining risk, evidence index, and retrospective notes.
```

- [ ] **Step 7: Run the test and verify GREEN**

Run:

```bash
pnpm test -- --test-name-pattern "main tt-flow"
```

Expected: PASS for both Skill skeleton tests.

- [ ] **Step 8: Checkpoint**

Run:

```bash
git status --short
```

Expected: Skill skeleton files and `tests/skill-skeleton.test.mjs` are changed or untracked. Do not commit unless the user has explicitly authorized Git writes for plugin development.

## Task 3: Source Governance and License Notices

**Files:**
- Create: `UPSTREAM.json`
- Create: `THIRD_PARTY_NOTICES.md`
- Create: `LICENSES/README.md`
- Create: `tests/governance.test.mjs`

**Interfaces:**
- Consumes: Approved source baseline from the spec
- Produces: `UPSTREAM.json` with `plannedOpenSourceBaselines` and `introducedEntries`; license notice index for future imports

- [ ] **Step 1: Write the failing governance test**

Create `tests/governance.test.mjs`:

```js
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// UPSTREAM_PATH points to the source governance registry.
const UPSTREAM_PATH = new URL('../UPSTREAM.json', import.meta.url);

// THIRD_PARTY_NOTICES_PATH points to the third-party license notice index.
const THIRD_PARTY_NOTICES_PATH = new URL('../THIRD_PARTY_NOTICES.md', import.meta.url);

// LICENSES_README_PATH points to the local license storage policy.
const LICENSES_README_PATH = new URL('../LICENSES/README.md', import.meta.url);

// REQUIRED_BASELINES are the approved open-source baselines from the spec.
const REQUIRED_BASELINES = [
  'superpowers-methodology-skills',
  'open-design-figma-implement-design',
  'microsoft-playwright-cli-skill',
  'pixelmatch',
];

// readJsonFile loads JSON governance metadata for assertions.
async function readJsonFile(fileUrl) {
  const fileText = await readFile(fileUrl, 'utf8');
  return JSON.parse(fileText);
}

// readTextFile loads Markdown files for notice assertions.
async function readTextFile(fileUrl) {
  return readFile(fileUrl, 'utf8');
}

test('upstream registry records every planned open-source baseline', async () => {
  const upstream = await readJsonFile(UPSTREAM_PATH);
  const baselineIds = upstream.plannedOpenSourceBaselines.map((baseline) => baseline.id);

  assert.equal(upstream.schemaVersion, 1);
  assert.deepEqual(REQUIRED_BASELINES.every((id) => baselineIds.includes(id)), true);
  assert.deepEqual(upstream.introducedEntries, []);
});

test('introduced upstream entries must include immutable provenance fields', async () => {
  const upstream = await readJsonFile(UPSTREAM_PATH);

  for (const entry of upstream.introducedEntries) {
    assert.equal(typeof entry.id, 'string');
    assert.equal(typeof entry.sourceRepository, 'string');
    assert.equal(typeof entry.relativePath, 'string');
    assert.equal(typeof entry.versionOrTag, 'string');
    assert.equal(typeof entry.commit, 'string');
    assert.equal(typeof entry.license, 'string');
    assert.ok(Array.isArray(entry.files));
    assert.ok(entry.files.every((file) => typeof file.sha256 === 'string'));
    assert.equal(typeof entry.ttFlowModifications, 'string');
    assert.equal(typeof entry.modificationReason, 'string');
  }
});

test('license notice files describe current and future third-party handling', async () => {
  const notices = await readTextFile(THIRD_PARTY_NOTICES_PATH);
  const licensesReadme = await readTextFile(LICENSES_README_PATH);

  assert.match(notices, /Superpowers/);
  assert.match(notices, /Open Design/);
  assert.match(notices, /Microsoft Playwright CLI Skill/);
  assert.match(licensesReadme, /LICENSES/);
  assert.match(licensesReadme, /UPSTREAM\.json/);
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test -- --test-name-pattern "upstream registry"
```

Expected: FAIL because `UPSTREAM.json` does not exist. The failure must mention `ENOENT` for `UPSTREAM.json`.

- [ ] **Step 3: Create `UPSTREAM.json`**

Create `UPSTREAM.json`:

```json
{
  "schemaVersion": 1,
  "plannedOpenSourceBaselines": [
    {
      "id": "superpowers-methodology-skills",
      "name": "Superpowers methodology Skills",
      "sourceRepository": "https://github.com/obra/superpowers",
      "versionOrTag": "v6.3.0",
      "commit": "pin tag commit during import",
      "license": "MIT",
      "status": "planned"
    },
    {
      "id": "open-design-figma-implement-design",
      "name": "Open Design figma-implement-design",
      "sourceRepository": "Open Design",
      "versionOrTag": "commit:e11616da3dddc89e7181153a7cbe07d1a938e6c2",
      "commit": "e11616da3dddc89e7181153a7cbe07d1a938e6c2",
      "license": "Apache-2.0",
      "status": "planned"
    },
    {
      "id": "microsoft-playwright-cli-skill",
      "name": "Microsoft Playwright CLI Skill",
      "sourceRepository": "Microsoft Playwright CLI Skill",
      "versionOrTag": "v0.1.18",
      "commit": "ca196c297169a494ee5517584883eada60dc8d0e",
      "license": "Apache-2.0",
      "status": "planned"
    },
    {
      "id": "pixelmatch",
      "name": "pixelmatch",
      "sourceRepository": "https://github.com/mapbox/pixelmatch",
      "versionOrTag": "v7.2.0",
      "commit": "pin release commit during dependency installation",
      "license": "ISC",
      "status": "planned"
    }
  ],
  "introducedEntries": []
}
```

- [ ] **Step 4: Create third-party notice files**

Create `THIRD_PARTY_NOTICES.md`:

```markdown
# Third-Party Notices

TT Flow v3 uses open-source materials only when the source has a clear compatible license.

## Planned Baselines

| Material | Baseline | License | Status |
|---|---|---|---|
| Superpowers methodology Skills | `v6.3.0` | MIT | Planned import |
| Open Design `figma-implement-design` | `e11616da3dddc89e7181153a7cbe07d1a938e6c2` | Apache-2.0 | Planned import |
| Microsoft Playwright CLI Skill | `v0.1.18`, commit `ca196c297169a494ee5517584883eada60dc8d0e` | Apache-2.0 | Planned import |
| `pixelmatch` | `v7.2.0` | ISC | Planned dependency |

Introduced files, hashes, modifications, and reasons are recorded in `UPSTREAM.json`.
```

Create `LICENSES/README.md`:

```markdown
# LICENSES

This directory stores license texts for third-party materials introduced into TT Flow v3.

Every introduced third-party file must also be recorded in `UPSTREAM.json` with source repository, relative path, version or tag, commit, license, SHA-256, TT Flow modifications, and modification reason.
```

- [ ] **Step 5: Run the test and verify GREEN**

Run:

```bash
pnpm test -- --test-name-pattern "upstream registry|license notice"
```

Expected: PASS for all governance tests.

- [ ] **Step 6: Checkpoint**

Run:

```bash
git status --short
```

Expected: governance files and `tests/governance.test.mjs` are changed or untracked. Do not commit unless the user has explicitly authorized Git writes for plugin development.

## Task 4: Deterministic Foundation Validator

**Files:**
- Create: `scripts/validate-plugin.mjs`
- Create: `tests/validate-plugin.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: Manifest, Skill skeleton, references, `UPSTREAM.json`, `THIRD_PARTY_NOTICES.md`, and `LICENSES/README.md`
- Produces: CLI command `node scripts/validate-plugin.mjs`; `pnpm verify` runs tests and validator

- [ ] **Step 1: Write the failing validator tests**

Create `tests/validate-plugin.test.mjs`:

```js
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import test from 'node:test';

// VALIDATOR_PATH points to the foundation validator CLI.
const VALIDATOR_PATH = new URL('../scripts/validate-plugin.mjs', import.meta.url);

// runValidator executes the validator and resolves with process output.
function runValidator(args = []) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [VALIDATOR_PATH.pathname, ...args], {
      cwd: new URL('..', import.meta.url).pathname,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });

    child.on('close', (status) => {
      resolve({ status, stdout, stderr });
    });
  });
}

test('foundation validator passes for the current repository', async () => {
  const result = await runValidator();

  assert.equal(result.status, 0);
  assert.match(result.stdout, /TT Flow plugin foundation validated/);
  assert.equal(result.stderr, '');
});

test('foundation validator reports a readable error for a missing root', async () => {
  const result = await runValidator(['--root', '/tmp/tt-flow-missing-root']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Validation failed/);
  assert.match(result.stderr, /package\.json/);
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test -- --test-name-pattern "foundation validator"
```

Expected: FAIL because `scripts/validate-plugin.mjs` does not exist. The failure must mention a missing module or `ENOENT`.

- [ ] **Step 3: Create the validator implementation**

Create `scripts/validate-plugin.mjs`:

```js
#!/usr/bin/env node

import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// DEFAULT_ROOT points to the repository root when the script is run from its checked-in location.
const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// REQUIRED_FILES lists foundation files that must exist before implementation continues.
const REQUIRED_FILES = [
  'package.json',
  '.codex-plugin/plugin.json',
  'skills/tt-flow/SKILL.md',
  'skills/tt-flow/references/workflow.md',
  'skills/tt-flow/references/approvals.md',
  'skills/tt-flow/references/evidence.md',
  'UPSTREAM.json',
  'THIRD_PARTY_NOTICES.md',
  'LICENSES/README.md',
];

// parseArgs extracts the optional --root value for validator tests and local debugging.
function parseArgs(argv) {
  const rootIndex = argv.indexOf('--root');

  if (rootIndex === -1) {
    return { root: DEFAULT_ROOT };
  }

  return { root: path.resolve(argv[rootIndex + 1]) };
}

// readJsonFile reads and parses a JSON file from the repository root.
async function readJsonFile(root, relativePath) {
  const fileText = await readFile(path.join(root, relativePath), 'utf8');
  return JSON.parse(fileText);
}

// assertRequiredFilesExist checks every required foundation file before deeper validation.
async function assertRequiredFilesExist(root) {
  for (const relativePath of REQUIRED_FILES) {
    await access(path.join(root, relativePath));
  }
}

// assertManifest validates the Codex plugin manifest contract from the approved spec.
async function assertManifest(root) {
  const manifest = await readJsonFile(root, '.codex-plugin/plugin.json');

  assert.equal(manifest.name, 'tt-flow');
  assert.equal(manifest.version, '3.0.0');
  assert.deepEqual(manifest.skills, ['./skills/']);
  assert.equal(Object.hasOwn(manifest, 'mcp'), false);
  assert.equal(Object.hasOwn(manifest, 'apps'), false);
}

// assertPackage validates local scripts and ESM settings used by the foundation.
async function assertPackage(root) {
  const packageJson = await readJsonFile(root, 'package.json');

  assert.equal(packageJson.name, 'tt-flow');
  assert.equal(packageJson.version, '3.0.0');
  assert.equal(packageJson.type, 'module');
  assert.equal(packageJson.scripts.test, 'node --test tests/*.test.mjs');
  assert.equal(packageJson.scripts.verify, 'pnpm test && node scripts/validate-plugin.mjs');
}

// assertUpstream validates the source-governance metadata shape.
async function assertUpstream(root) {
  const upstream = await readJsonFile(root, 'UPSTREAM.json');

  assert.equal(upstream.schemaVersion, 1);
  assert.ok(Array.isArray(upstream.plannedOpenSourceBaselines));
  assert.ok(Array.isArray(upstream.introducedEntries));
  assert.ok(upstream.plannedOpenSourceBaselines.length >= 4);
}

// validateFoundation runs every deterministic foundation check.
async function validateFoundation(root) {
  await assertRequiredFilesExist(root);
  await assertManifest(root);
  await assertPackage(root);
  await assertUpstream(root);
}

try {
  const { root } = parseArgs(process.argv.slice(2));
  await validateFoundation(root);
  console.log('TT Flow plugin foundation validated');
} catch (error) {
  console.error(`Validation failed: ${error.message}`);
  process.exitCode = 1;
}
```

- [ ] **Step 4: Run validator tests and verify GREEN**

Run:

```bash
pnpm test -- --test-name-pattern "foundation validator"
```

Expected: PASS for both validator tests.

- [ ] **Step 5: Run the full local verification command**

Run:

```bash
pnpm verify
```

Expected: PASS for all `node:test` tests and `TT Flow plugin foundation validated` appears in stdout.

- [ ] **Step 6: Checkpoint**

Run:

```bash
git status --short
```

Expected: validator files and `package.json` are changed or untracked. Do not commit unless the user has explicitly authorized Git writes for plugin development.

## Task 5: Foundation Documentation Alignment

**Files:**
- Create: `README.md`
- Create: `tests/readme.test.mjs`

**Interfaces:**
- Consumes: Foundation package scripts, manifest, Skill skeleton, and governance files
- Produces: A root README that documents current foundation capabilities and explicitly names separate implementation plans

- [ ] **Step 1: Write the failing README test**

Create `tests/readme.test.mjs`:

```js
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// README_PATH points to the repository overview for developers and reviewers.
const README_PATH = new URL('../README.md', import.meta.url);

// readReadme loads the root README for content assertions.
async function readReadme() {
  return readFile(README_PATH, 'utf8');
}

test('README describes the foundation scope and verification command', async () => {
  const readme = await readReadme();

  assert.match(readme, /TT Flow v3/);
  assert.match(readme, /Skill-first/);
  assert.match(readme, /pnpm verify/);
  assert.match(readme, /Foundation/);
  assert.match(readme, /separate implementation plans/);
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test -- --test-name-pattern "README describes"
```

Expected: FAIL because `README.md` does not exist. The failure must mention `ENOENT` for `README.md`.

- [ ] **Step 3: Create the README**

Create `README.md`:

````markdown
# TT Flow v3

TT Flow v3 is a Skill-first Codex plugin for complete frontend delivery in existing Vue, Nuxt, React, and Next.js Git repositories.

This repository currently contains the Foundation slice:

- Codex plugin manifest.
- Main `tt-flow` Skill skeleton.
- Required workflow, approval, and evidence references.
- Upstream source-governance metadata.
- Third-party notice scaffolding.
- Local validation through `pnpm verify`.

Run local validation:

```bash
pnpm verify
```

The remaining TT Flow v3 subsystems are intentionally handled by separate implementation plans: methodology Skill imports, Figma and Playwright Skill imports, self-authored domain Skills, runtime helper scripts, framework fixtures, and end-to-end plugin validation.
````

- [ ] **Step 4: Run README test and verify GREEN**

Run:

```bash
pnpm test -- --test-name-pattern "README describes"
```

Expected: PASS for the README test.

- [ ] **Step 5: Run final foundation verification**

Run:

```bash
pnpm verify
```

Expected: PASS for all tests and the validator.

- [ ] **Step 6: Checkpoint**

Run:

```bash
git status --short
```

Expected: README and test files are changed or untracked. Do not commit unless the user has explicitly authorized Git writes for plugin development.

## Plan Self-Review

### Spec Coverage

This plan covers these approved spec requirements:

- Plugin name, version, manifest description, and Skill directory.
- No default MCP or app declaration.
- Main `tt-flow` orchestration Skill exists as the entry point.
- `SKILL.md` stays concise and pushes detailed standards into `references/`.
- Source governance begins with `UPSTREAM.json`.
- License governance begins with `THIRD_PARTY_NOTICES.md` and `LICENSES/README.md`.
- Deterministic validation exists in `scripts/`.
- `pnpm verify` exists as the foundation quality gate.
- Runtime Git-write prohibition is documented in the main Skill skeleton.

The following approved spec areas are deliberately assigned to separate plans:

- Imported methodology Skills.
- Imported Figma and Playwright Skills.
- Self-authored domain Skills.
- Runtime helper scripts listed in the spec.
- Fixtures for Vue, Nuxt, React, and Next.js.
- End-to-end delivery workflow validation.

### Placeholder Scan

The red-flag wording scan is clean after this review. Each task has concrete files, test code, implementation content, commands, and expected results.

### Type and Interface Consistency

The plan consistently uses:

- `package.json` script `test`: `node --test tests/*.test.mjs`
- `package.json` script `verify`: `pnpm test && node scripts/validate-plugin.mjs`
- Manifest file `.codex-plugin/plugin.json`
- Main Skill file `skills/tt-flow/SKILL.md`
- Reference files under `skills/tt-flow/references/`
- Governance root file `UPSTREAM.json`
- Validator CLI `scripts/validate-plugin.mjs`

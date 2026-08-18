#!/usr/bin/env node

import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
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
    const fileStats = await stat(path.join(root, relativePath));
    assert.ok(fileStats.isFile(), `Required foundation path is not a regular file: ${relativePath}`);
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

// The CLI boundary converts validation failures into readable stderr and a non-zero exit status.
try {
  const { root } = parseArgs(process.argv.slice(2));
  await validateFoundation(root);
  console.log('TT Flow plugin foundation validated');
} catch (error) {
  console.error(`Validation failed: ${error.message}`);
  process.exitCode = 1;
}

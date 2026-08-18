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

// Verify that every approved baseline is present and no source was introduced yet.
test('upstream registry records every planned open-source baseline', async () => {
  const upstream = await readJsonFile(UPSTREAM_PATH);
  const baselineIds = upstream.plannedOpenSourceBaselines.map((baseline) => baseline.id);

  assert.equal(upstream.schemaVersion, 1);
  assert.deepEqual(baselineIds, REQUIRED_BASELINES);
  assert.deepEqual(upstream.introducedEntries, []);
});

// Verify that future imported sources carry immutable provenance metadata.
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

// Verify that notices document current plans and future license storage handling.
test('license notice files describe current and future third-party handling', async () => {
  const notices = await readTextFile(THIRD_PARTY_NOTICES_PATH);
  const licensesReadme = await readTextFile(LICENSES_README_PATH);

  assert.match(notices, /Superpowers/);
  assert.match(notices, /Open Design/);
  assert.match(notices, /Microsoft Playwright CLI Skill/);
  assert.match(notices, /pixelmatch/);
  assert.match(notices, /Planned import/);
  assert.match(notices, /Planned dependency/);
  assert.doesNotMatch(notices, /(?:Currently|Already) introduced/i);
  assert.match(licensesReadme, /LICENSES/);
  assert.match(licensesReadme, /UPSTREAM\.json/);
});

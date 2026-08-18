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

// This contract verifies manifest metadata and the absence of self-hosted tools.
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

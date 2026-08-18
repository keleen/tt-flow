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

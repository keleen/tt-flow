import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// README_PATH points to the repository overview for developers and reviewers.
const README_PATH = new URL('../README.md', import.meta.url);

// readReadme loads the root README for content assertions.
async function readReadme() {
  return readFile(README_PATH, 'utf8');
}

// Verify that the README states the foundation scope and its quality gate.
test('README describes the foundation scope and verification command', async () => {
  const readme = await readReadme();

  assert.match(readme, /TT Flow v3/);
  assert.match(readme, /Skill-first/);
  assert.match(readme, /pnpm verify/);
  assert.match(readme, /Foundation/);
  assert.match(readme, /separate implementation plans/);
});

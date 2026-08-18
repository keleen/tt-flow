import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cp, mkdtemp, mkdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

// VALIDATOR_PATH points to the foundation validator CLI.
const VALIDATOR_PATH = new URL('../scripts/validate-plugin.mjs', import.meta.url);

// runValidator executes the validator and resolves with process output.
function runValidator(args = []) {
  // The Promise executor starts the child process and collects its eventual result.
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [VALIDATOR_PATH.pathname, ...args], {
      cwd: new URL('..', import.meta.url).pathname,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    // Capture standard output emitted by the validator process.
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });

    // Capture standard error emitted by the validator process.
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });

    // Resolve after the child exits so assertions can inspect its final status.
    child.on('close', (status) => {
      resolve({ status, stdout, stderr });
    });
  });
}

test('foundation validator passes for the current repository', async () => {
  // This callback verifies the validator accepts the complete repository foundation.
  const result = await runValidator();

  assert.equal(result.status, 0);
  assert.match(result.stdout, /TT Flow plugin foundation validated/);
  assert.equal(result.stderr, '');
});

test('foundation validator reports a readable error for a missing root', async () => {
  // This callback verifies missing foundation roots produce actionable diagnostics.
  const result = await runValidator(['--root', '/tmp/tt-flow-missing-root']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Validation failed/);
  assert.match(result.stderr, /package\.json/);
});

test('foundation validator rejects a required path that is a directory', async () => {
  // This callback protects the regular-file requirement for every foundation path.
  const root = await mkdtemp(path.join(os.tmpdir(), 'tt-flow-validator-'));

  try {
    await cp(new URL('..', import.meta.url), root, { recursive: true });
    await rm(path.join(root, 'package.json'));
    await mkdir(path.join(root, 'package.json'));
    const result = await runValidator(['--root', root]);

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Validation failed/);
    assert.match(result.stderr, /regular file/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

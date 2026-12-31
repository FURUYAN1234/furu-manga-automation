// SPDX-License-Identifier: MIT
// demo.mjs の自動テスト（Node.js 22 標準 node:test のみ使用）。
// 正常作成・再実行スキップ・同時実行排他・破損/不一致記録の保全を検証する。

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import {
  EXPECTED_RECORD_FIELDS,
  PRACTICE_DIR_NAME,
  RECORD_FILE_NAME,
  RECORD_RELATIVE_PATH,
  validateRecord,
} from './demo.mjs';

const execFileAsync = promisify(execFile);
const DEMO_SCRIPT_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'demo.mjs');

async function withTempDir(fn) {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'manga-slot-demo-'));
  try {
    await fn(tempDir);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function runCli(cwd) {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [DEMO_SCRIPT_PATH], {
      cwd,
      encoding: 'utf8',
    });
    return { exitCode: 0, stdout: stdout.trim(), stderr: stderr.trim() };
  } catch (error) {
    return {
      exitCode: typeof error.code === 'number' ? error.code : 1,
      stdout: (error.stdout ?? '').trim(),
      stderr: (error.stderr ?? '').trim(),
    };
  }
}

test('正常: 初回実行で practice/2030-04-01T09.json を新規作成し CREATED を返す', async () => {
  await withTempDir(async (tempDir) => {
    const result = await runCli(tempDir);

    assert.equal(result.exitCode, 0);
    assert.equal(result.stderr, '');
    assert.match(result.stdout, /^CREATED practice\/2030-04-01T09\.json /);

    const recordPath = path.join(tempDir, PRACTICE_DIR_NAME, RECORD_FILE_NAME);
    const parsed = JSON.parse(await readFile(recordPath, 'utf8'));

    assert.equal(validateRecord(parsed), null);
    assert.equal(parsed.schemaVersion, EXPECTED_RECORD_FIELDS.schemaVersion);
    assert.equal(parsed.slotId, '2030-04-01T09');
    assert.equal(parsed.scheduledAt, '2030-04-01T09:00:00+09:00');
    assert.equal(parsed.timezone, 'Asia/Tokyo');
    assert.equal(parsed.theme, '逆さまの傘');
    assert.equal(parsed.mode, 'dry-run-practice');
    assert.equal(parsed.status, 'recorded');
    assert.deepEqual(parsed.sideEffects, {
      production: false,
      reservation: false,
      externalSend: false,
    });
  });
});

test('再実行: 二度目は SKIP を返し既存JSONを上書きしない', async () => {
  await withTempDir(async (tempDir) => {
    const first = await runCli(tempDir);
    assert.equal(first.exitCode, 0);
    assert.match(first.stdout, /^CREATED /);

    const recordPath = path.join(tempDir, PRACTICE_DIR_NAME, RECORD_FILE_NAME);
    const beforeRaw = await readFile(recordPath, 'utf8');

    const second = await runCli(tempDir);
    assert.equal(second.exitCode, 0);
    assert.equal(second.stderr, '');
    assert.match(second.stdout, /^SKIP practice\/2030-04-01T09\.json /);

    const afterRaw = await readFile(recordPath, 'utf8');
    assert.equal(afterRaw, beforeRaw);
  });
});

test('同時実行: 複数プロセスを並列起動しても1件のみ CREATED、残りは SKIP で破損しない', async () => {
  await withTempDir(async (tempDir) => {
    const concurrency = 6;
    const results = await Promise.all(
      Array.from({ length: concurrency }, () => runCli(tempDir)),
    );

    for (const res of results) {
      assert.equal(res.exitCode, 0, `unexpected failure: ${res.stderr}`);
      assert.equal(res.stderr, '');
    }

    const createdCount = results.filter((res) => res.stdout.startsWith('CREATED ')).length;
    const skipCount = results.filter((res) => res.stdout.startsWith('SKIP ')).length;

    assert.equal(createdCount, 1);
    assert.equal(skipCount, concurrency - 1);

    const recordPath = path.join(tempDir, PRACTICE_DIR_NAME, RECORD_FILE_NAME);
    const parsed = JSON.parse(await readFile(recordPath, 'utf8'));
    assert.equal(validateRecord(parsed), null);
  });
});

test('壊れた記録の保全: JSON破損時は非0終了し既存ファイルを上書きしない', async () => {
  await withTempDir(async (tempDir) => {
    const practiceDir = path.join(tempDir, PRACTICE_DIR_NAME);
    const recordPath = path.join(practiceDir, RECORD_FILE_NAME);
    const brokenContent = '{"slotId": "2030-04-01T09", "theme": ';

    await mkdir(practiceDir, { recursive: true });
    await writeFile(recordPath, brokenContent, 'utf8');

    const result = await runCli(tempDir);

    assert.notEqual(result.exitCode, 0);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, new RegExp(`RECORD_CORRUPTED.*${RECORD_RELATIVE_PATH.replace('/', '\\/')}`));

    const preservedContent = await readFile(recordPath, 'utf8');
    assert.equal(preservedContent, brokenContent);
  });
});

test('壊れた記録の保全: 内容不一致のJSONは非0終了し既存ファイルを上書きしない', async () => {
  await withTempDir(async (tempDir) => {
    const practiceDir = path.join(tempDir, PRACTICE_DIR_NAME);
    const recordPath = path.join(practiceDir, RECORD_FILE_NAME);
    const mismatchedContent = `${JSON.stringify({
      ...EXPECTED_RECORD_FIELDS,
      theme: '別の題材',
      createdAt: '2030-04-01T00:00:00.000Z',
    }, null, 2)}\n`;

    await mkdir(practiceDir, { recursive: true });
    await writeFile(recordPath, mismatchedContent, 'utf8');

    const result = await runCli(tempDir);

    assert.notEqual(result.exitCode, 0);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /RECORD_MISMATCH/);

    const preservedContent = await readFile(recordPath, 'utf8');
    assert.equal(preservedContent, mismatchedContent);
  });
});

// SPDX-License-Identifier: MIT
// Node.js 22 標準モジュールのみを使った排他新規作成・再実行スキップの教材デモ。
// 実制作・予約・外部送信は一切行わず、practice/ 配下に架空の一枠の記録JSONのみを作成する。

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

export const PRACTICE_DIR_NAME = 'practice';
export const SLOT_ID = '2030-04-01T09';
export const RECORD_FILE_NAME = `${SLOT_ID}.json`;
export const RECORD_RELATIVE_PATH = `${PRACTICE_DIR_NAME}/${RECORD_FILE_NAME}`;

export const EXPECTED_RECORD_FIELDS = Object.freeze({
  schemaVersion: 1,
  slotId: SLOT_ID,
  scheduledAt: '2030-04-01T09:00:00+09:00',
  timezone: 'Asia/Tokyo',
  theme: '逆さまの傘',
  mode: 'dry-run-practice',
  status: 'recorded',
  sideEffects: Object.freeze({
    production: false,
    reservation: false,
    externalSend: false,
  }),
});

const TOP_LEVEL_KEYS = Object.freeze([
  'schemaVersion',
  'slotId',
  'scheduledAt',
  'timezone',
  'theme',
  'mode',
  'status',
  'sideEffects',
  'createdAt',
]);

const SIDE_EFFECT_KEYS = Object.freeze([
  'production',
  'reservation',
  'externalSend',
]);

const ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const CONCURRENT_READ_RETRIES = 10;
const CONCURRENT_READ_DELAY_MS = 20;

export class RecordIntegrityError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'RecordIntegrityError';
    this.code = code;
  }
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactKeys(obj, expectedKeys) {
  const keys = Object.keys(obj);
  return keys.length === expectedKeys.length && expectedKeys.every((key) => Object.hasOwn(obj, key));
}

function isValidIsoTimestamp(value) {
  return typeof value === 'string' && ISO_UTC_REGEX.test(value) && !Number.isNaN(Date.parse(value));
}

/**
 * 記録JSONが期待する一枠の形式・内容と完全に一致するか検証する。
 */
export function validateRecord(record) {
  if (!isPlainObject(record)) {
    return 'JSONのルートがオブジェクトではありません。';
  }
  if (!hasExactKeys(record, TOP_LEVEL_KEYS)) {
    return '必須項目の不足または想定外の項目が含まれています。';
  }
  if (record.schemaVersion !== EXPECTED_RECORD_FIELDS.schemaVersion) {
    return `schemaVersion が不一致です (actual=${String(record.schemaVersion)})。`;
  }
  if (record.slotId !== EXPECTED_RECORD_FIELDS.slotId) {
    return `slotId が不一致です (actual=${String(record.slotId)})。`;
  }
  if (record.scheduledAt !== EXPECTED_RECORD_FIELDS.scheduledAt) {
    return `scheduledAt が不一致です (actual=${String(record.scheduledAt)})。`;
  }
  if (record.timezone !== EXPECTED_RECORD_FIELDS.timezone) {
    return `timezone が不一致です (actual=${String(record.timezone)})。`;
  }
  if (record.theme !== EXPECTED_RECORD_FIELDS.theme) {
    return `theme が不一致です (actual=${String(record.theme)})。`;
  }
  if (record.mode !== EXPECTED_RECORD_FIELDS.mode) {
    return `mode が不一致です (actual=${String(record.mode)})。`;
  }
  if (record.status !== EXPECTED_RECORD_FIELDS.status) {
    return `status が不一致です (actual=${String(record.status)})。`;
  }
  if (!isPlainObject(record.sideEffects) || !hasExactKeys(record.sideEffects, SIDE_EFFECT_KEYS)) {
    return 'sideEffects の構造が不正です。';
  }
  for (const key of SIDE_EFFECT_KEYS) {
    if (record.sideEffects[key] !== EXPECTED_RECORD_FIELDS.sideEffects[key]) {
      return `sideEffects.${key} が不一致です (actual=${String(record.sideEffects[key])})。`;
    }
  }
  if (!isValidIsoTimestamp(record.createdAt)) {
    return 'createdAt が有効なISO-8601 UTC日時ではありません。';
  }
  return null;
}

/**
 * 既存ファイルを上書きせずに読み取り、破損や不一致がないか確認する。
 * 同時実行で別プロセスが wx 作成直後の書き込み途中だった場合に備え、
 * 一時的な空読み・JSON構文エラー・EBUSY のみ短時間リトライする。
 */
async function readAndVerifyExistingRecord(recordPath) {
  let lastSyntaxError = null;
  let lastBusyError = null;

  for (let attempt = 1; attempt <= CONCURRENT_READ_RETRIES; attempt += 1) {
    let raw;
    try {
      raw = await readFile(recordPath, 'utf8');
    } catch (error) {
      if ((error?.code === 'EBUSY' || error?.code === 'EAGAIN') && attempt < CONCURRENT_READ_RETRIES) {
        lastBusyError = error;
        await delay(CONCURRENT_READ_DELAY_MS);
        continue;
      }
      throw new RecordIntegrityError(
        'RECORD_UNREADABLE',
        `既存記録を読み取れませんでした (${error?.code ?? 'UNKNOWN'})。既存ファイルは上書きせず停止しました。`,
      );
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      lastSyntaxError = error;
      if (attempt < CONCURRENT_READ_RETRIES) {
        await delay(CONCURRENT_READ_DELAY_MS);
        continue;
      }
      throw new RecordIntegrityError(
        'RECORD_CORRUPTED',
        `既存記録のJSONが破損しています (${lastSyntaxError.message})。既存ファイルは上書きせず停止しました。`,
      );
    }

    const validationError = validateRecord(parsed);
    if (validationError !== null) {
      throw new RecordIntegrityError(
        'RECORD_MISMATCH',
        `既存記録の内容が期待値と不一致です (${validationError})。既存ファイルは上書きせず停止しました。`,
      );
    }

    return parsed;
  }

  throw new RecordIntegrityError(
    'RECORD_UNREADABLE',
    `既存記録の検証を完了できませんでした (${lastBusyError?.code ?? 'UNKNOWN'})。既存ファイルは上書きせず停止しました。`,
  );
}

/**
 * 固定の架空の一枠 2030-04-01T09 (JST) の記録JSONを排他新規作成する。
 * - 初回: CREATED
 * - 正常な既存記録がある場合: SKIP（上書きしない）
 * - 破損または内容不一致がある場合: 例外を送出して停止（上書きしない）
 */
export async function runDemo({ cwd = process.cwd(), now = new Date() } = {}) {
  const practiceDir = path.join(cwd, PRACTICE_DIR_NAME);
  const recordPath = path.join(practiceDir, RECORD_FILE_NAME);

  await mkdir(practiceDir, { recursive: true });

  const record = {
    schemaVersion: EXPECTED_RECORD_FIELDS.schemaVersion,
    slotId: EXPECTED_RECORD_FIELDS.slotId,
    scheduledAt: EXPECTED_RECORD_FIELDS.scheduledAt,
    timezone: EXPECTED_RECORD_FIELDS.timezone,
    theme: EXPECTED_RECORD_FIELDS.theme,
    mode: EXPECTED_RECORD_FIELDS.mode,
    status: EXPECTED_RECORD_FIELDS.status,
    sideEffects: { ...EXPECTED_RECORD_FIELDS.sideEffects },
    createdAt: now.toISOString(),
  };

  const payload = `${JSON.stringify(record, null, 2)}\n`;

  try {
    // 'wx' フラグにより、既存ファイルが存在しない場合のみ排他的に新規作成する。
    await writeFile(recordPath, payload, { flag: 'wx', encoding: 'utf8' });
    return {
      outcome: 'CREATED',
      relativePath: RECORD_RELATIVE_PATH,
      recordPath,
      record,
    };
  } catch (error) {
    if (error?.code !== 'EEXIST') {
      throw error;
    }
  }

  const existingRecord = await readAndVerifyExistingRecord(recordPath);
  return {
    outcome: 'SKIP',
    relativePath: RECORD_RELATIVE_PATH,
    recordPath,
    record: existingRecord,
  };
}

function isDirectExecution() {
  if (!process.argv[1]) {
    return false;
  }
  const currentFile = path.resolve(fileURLToPath(import.meta.url));
  const invokedFile = path.resolve(process.argv[1]);
  if (process.platform === 'win32') {
    return currentFile.toLowerCase() === invokedFile.toLowerCase();
  }
  return currentFile === invokedFile;
}

if (isDirectExecution()) {
  try {
    const result = await runDemo();
    if (result.outcome === 'CREATED') {
      console.log(`CREATED ${result.relativePath} (slot=${result.record.slotId}, theme=${result.record.theme})`);
    } else {
      console.log(`SKIP ${result.relativePath} (slot=${result.record.slotId}, already recorded)`);
    }
  } catch (error) {
    const label = error instanceof RecordIntegrityError ? error.code : 'UNEXPECTED_ERROR';
    console.error(`ERROR [${label}] ${RECORD_RELATIVE_PATH}: ${error?.message ?? String(error)}`);
    process.exitCode = 1;
  }
}

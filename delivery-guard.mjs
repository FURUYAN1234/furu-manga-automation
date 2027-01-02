// SPDX-License-Identifier: MIT
// Offline exercise only. Never upload, change an account, fetch a URL, or resend.
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { reconcile } from './check-publication.mjs';

const validName = x => typeof x === 'string' && x.trim().length > 0 && x.trim() === x;
const pendingStates = new Set(['pending-review', 'processing', 'draft', 'failed', 'unknown']);

const reasons = {
  missing: '記録がありません。欠落のまま完了にしません。再送しません。',
  'duplicate-record': '同じ媒体の記録が重複しています。完了にしません。再送しません。',
  'plan-mismatch': '作品・版・種類・アカウント・公開範囲・画像点数が計画と一致しません。再送しません。',
  'pending-review': '審査中です。完了にしません。再送しません。',
  processing: '処理中です。完了にしません。再送しません。',
  draft: '下書きのままです。完了にしません。再送しません。',
  failed: '失敗の記録です。完了にしません。再送しません。',
  unknown: '結果が不明です。完了にしません。再送しません。',
  untried: '未試行です。送信前の試行記録がありません。再送しません。',
  'menu-only': 'メニュー操作のみです。action が submit ではないため完了にしません。再送しません。',
  'click-only': '単なるクリックのみです。action が submit ではないため完了にしません。再送しません。',
  'invalid-action': '有効な投稿確定操作がありません。action は submit だけを認めます。再送しません。',
  'unconfirmed-after-attempt': '試行後に投稿確定がありません。confirmed が true ではありません。再送しません。',
  'no-individual-url': '公開済みの個別URLがありません。一覧や空のURLでは完了にしません。再送しません。',
  'url-mismatch': 'URLのホストまたはパスが計画の urlPrefix と違います。再送しません。',
  unconfirmed: '読者画面の確認が揃っていません。再送しません。',
  verified: '照合済みです。投稿確定と個別URL、読者確認が揃っています。',
};

function fail(message) {
  throw new Error(message);
}

function readTarget(plan, channel) {
  const target = plan.targets?.[channel];
  if (!target || typeof target !== 'object' || Array.isArray(target)
      || !validName(target.account) || !validName(target.audience)
      || !Number.isInteger(target.imageCount) || target.imageCount < 1
      || typeof target.urlPrefix !== 'string' || !URL.canParse(target.urlPrefix)) {
    fail('Check the work, revision, kind, approved destination list and per-channel targets.');
  }
  const prefix = new URL(target.urlPrefix);
  if (prefix.protocol !== 'https:' || prefix.username || prefix.password || prefix.search || prefix.hash || !prefix.pathname || prefix.pathname === '/') {
    fail('Check the work, revision, kind, approved destination list and per-channel targets.');
  }
  if (inspectUrl(target.url, prefix)) fail('Invalid expected individual URL');
  return { ...target, prefix };
}

function inspectPlan(plan, record) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)
      || !plan.plans || typeof plan.plans !== 'object' || Array.isArray(plan.plans)
      || !validName(plan.work) || !validName(plan.revision) || !validName(plan.kind)
      || !plan.targets || typeof plan.targets !== 'object' || Array.isArray(plan.targets)
      || !record || typeof record !== 'object' || Array.isArray(record)
      || !Array.isArray(record.results) || !record.results.every(row =>
        row && typeof row === 'object' && !Array.isArray(row) && validName(row.channel))) {
    fail('Check the work, revision, kind, approved destination list and per-channel targets.');
  }
  const required = Object.hasOwn(plan.plans, plan.kind) && plan.plans[plan.kind];
  if (!Array.isArray(required) || !required.length || !required.every(validName)
      || new Set(required).size !== required.length) {
    fail('Check the work, revision, kind, approved destination list and per-channel targets.');
  }
  const targets = Object.fromEntries(required.map(channel => [channel, readTarget(plan, channel)]));
  const pages = required.map(channel => {
    const page = new URL(targets[channel].url);
    return page.origin + page.pathname.replace(/\/+$/, '');
  });
  if (new Set(pages).size !== pages.length) fail('A publication page cannot count twice.');
  return { required, targets };
}

function inspectUrl(url, prefix) {
  if (typeof url !== 'string' || !url.trim() || !URL.canParse(url)) return 'no-individual-url';
  const published = new URL(url);
  if (published.protocol !== 'https:') return 'no-individual-url';
  if (published.search || published.hash || published.username || published.password || published.host !== prefix.host) return 'url-mismatch';
  const prefixPath = prefix.pathname.endsWith('/') ? prefix.pathname : `${prefix.pathname}/`;
  if (!published.pathname.startsWith(prefixPath)) return 'url-mismatch';
  const rest = published.pathname.slice(prefixPath.length).replace(/\/+$/, '');
  if (!rest) return 'no-individual-url';
  return !/^(new|edit|drafts?|create|list|index)$/i.test(rest) && /^[A-Za-z0-9_-]+$/.test(rest) ? null : 'url-mismatch';
}

function withReason(channel, state) {
  return { channel, state, reason: reasons[state] ?? reasons.unknown };
}

function inspectRow(channel, row, plan, record, target) {
  if (record.work !== plan.work || record.revision !== plan.revision || record.kind !== plan.kind
      || row.work !== plan.work || row.revision !== plan.revision
      || row.account !== target.account || row.audience !== target.audience
      || row.imageCount !== target.imageCount) {
    return withReason(channel, 'plan-mismatch');
  }
  if (row.attempted !== true) return withReason(channel, 'untried');
  if (row.action === 'menu') return withReason(channel, 'menu-only');
  if (row.action === 'click') return withReason(channel, 'click-only');
  if (row.action !== 'submit') return withReason(channel, 'invalid-action');
  if (row.confirmed !== true) return withReason(channel, 'unconfirmed-after-attempt');
  if (pendingStates.has(row.state) || row.state !== 'published') {
    const state = pendingStates.has(row.state) ? row.state : 'unknown';
    return withReason(channel, state);
  }
  const urlState = inspectUrl(row.url, target.prefix);
  if (urlState) return withReason(channel, urlState);
  if (row.url !== target.url) return withReason(channel, 'url-mismatch');
  const checked = row.readerChecked === true && row.orderChecked === true
    && row.audienceChecked === true && row.aiDisclosureChecked === true;
  return withReason(channel, checked ? 'verified' : 'unconfirmed');
}

export function audit(plan, record) {
  const { required, targets } = inspectPlan(plan, record);
  const coverage = reconcile(
    { plans: plan.plans },
    { work: record.work, revision: record.revision, kind: plan.kind, results: record.results },
  );
  const status = coverage.status.map(({ channel, state }) => {
    if (state === 'missing' || state === 'duplicate-record') return withReason(channel, state);
    const [row] = record.results.filter(r => r.channel === channel);
    if (state === 'wrong-work-or-revision') return withReason(channel, 'plan-mismatch');
    return inspectRow(channel, row, plan, record, targets[channel]);
  });
  const unexpected = coverage.unexpected;
  return {
    complete: unexpected.length === 0 && status.every(row => row.state === 'verified')
      && required.length === status.length,
    status,
    unexpected,
    resend: false,
  };
}

if (process.argv[1] && (import.meta.main ?? (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href))) {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args.some(a => !a.trim())) {
    console.error('Usage: node delivery-guard.mjs plan.json record.json');
    process.exit(2);
  }
  let plan;
  let record;
  try {
    plan = JSON.parse(readFileSync(args[0], 'utf8'));
    record = JSON.parse(readFileSync(args[1], 'utf8'));
  } catch (error) {
    console.error('Unable to read the two JSON files.');
    process.exit(2);
  }
  let result;
  try {
    result = audit(plan, record);
  } catch (error) {
    console.error(error?.message ?? String(error));
    process.exit(2);
  }
  for (const row of result.status) {
    console.log(`${row.channel}: ${row.state} — ${row.reason}`);
  }
  if (result.unexpected.length) {
    console.log(`unexpected: ${result.unexpected.join(', ')} — 計画にない媒体です。完了にしません。再送しません。`);
  }
  console.log(`complete: ${result.complete}`);
  console.log('再送しません。送信もURL取得もしません。');
  process.exit(result.complete ? 0 : 1);
}

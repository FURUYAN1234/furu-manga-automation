// SPDX-License-Identifier: MIT
// Offline exercise only. Never upload, change an account, or fetch a URL.
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function reconcile(plan, record) {
  const required = Object.hasOwn(plan.plans, record.kind) && plan.plans[record.kind];
  const validName = x => typeof x === 'string' && x.trim().length > 0 && x.trim() === x;
  if (!Array.isArray(required) || !required.length || !required.every(validName)
      || new Set(required).size !== required.length || !validName(record.work)
      || !validName(record.revision) || !Array.isArray(record.results)) {
    throw new Error('Check the work, revision, kind and approved destination list.');
  }
  const unexpected = record.results.filter(r => !required.includes(r.channel)).map(r => r.channel);
  const status = required.map(channel => {
    const rows = record.results.filter(r => r.channel === channel);
    if (!rows.length) return { channel, state: 'missing' };
    if (rows.length > 1) return { channel, state: 'duplicate-record' };
    const [row] = rows;
    if (row.work !== record.work || row.revision !== record.revision) {
      return { channel, state: 'wrong-work-or-revision' };
    }
    if (row.state !== 'published') {
      const state = ['pending-review', 'processing', 'draft', 'failed'].includes(row.state)
        ? row.state : 'unknown';
      return { channel, state };
    }
    const checked = typeof row.url === 'string' && URL.canParse(row.url)
      && new URL(row.url).protocol === 'https:' && row.readerChecked === true
      && row.orderChecked === true && row.audienceChecked === true
      && row.aiDisclosureChecked === true;
    return { channel, state: checked ? 'verified' : 'unconfirmed' };
  });
  return { complete: unexpected.length === 0 && status.every(r => r.state === 'verified'),
    status, unexpected };
}

if (process.argv[1] && (import.meta.main ?? (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href))) {
  const read = file => JSON.parse(readFileSync(file, 'utf8'));
  const example = file => new URL('./examples/' + file + '.json', import.meta.url);
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args.some(a => !a.trim()))) {
    console.error('Usage: node check-publication.mjs [plan.json results.json]');
    process.exit(2);
  }
  const [plan, record] = (args.length ? args : [example('destinations'), example('publication')]).map(read);
  console.log(JSON.stringify(reconcile(plan, record), null, 2));
}

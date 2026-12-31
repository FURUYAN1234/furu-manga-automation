// SPDX-License-Identifier: MIT
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reconcile } from './check-publication.mjs';

const data = name => JSON.parse(readFileSync(new URL('./examples/' + name + '.json', import.meta.url)));
const plan = data('destinations');
const example = data('publication');
const full = plan.plans.story.map((channel, i) => ({
  ...example.results[0], channel, url: 'https://example.org/title/' + i,
}));
const check = results => reconcile(plan, { ...example, results });

test('story and news have distinct plans, neither authorizes delivery', () => {
  assert.equal(plan.sendAllowed, false);
  assert.equal(plan.plans.story.length, 11);
  assert.equal(plan.plans.news.length, 9);
  assert.deepEqual(plan.plans.story.filter(x => !plan.plans.news.includes(x)), ['SAiSAiSAi', 'マンガノ']);
  assert.equal(check(full).complete, true);
  assert.equal(reconcile(plan, { ...example, kind: 'news', results: full }).complete, false);
});

test('missing destinations are visible even with no log row', () => {
  const result = check(example.results);
  assert.equal(result.complete, false);
  assert.equal(result.status.filter(x => x.state === 'missing').length, 8);
  assert.equal(result.status.find(x => x.channel === 'ジャンプルーキー！').state, 'missing');
  assert.equal(result.status.find(x => x.channel === 'アルファポリス').state, 'pending-review');
  assert.equal(check(full.slice(1)).complete, false);
});

test('require one current verified record per destination', () => {
  for (const patch of [{ state: 'processing' }, { state: 'pending-review' }, { state: 'draft' },
    { state: 'unknown' }, { state: 'failed' }, { state: 'verified' }, { work: 'other' },
    { revision: 'v1' }, { url: '' }, { readerChecked: false }, { audienceChecked: false },
    { orderChecked: false }, { aiDisclosureChecked: false }]) {
    assert.equal(check([{ ...full[0], ...patch }, ...full.slice(1)]).complete, false);
  }
  assert.equal(check([...full, full[0]]).complete, false);
  assert.throws(() => reconcile({ plans: { story: [] } }, example));
  assert.throws(() => reconcile({ plans: { story: ['A', 'A'] } }, example));
});

test('CLI takes both files or neither and never mixes real and sample inputs', () => {
  const run = (...args) => spawnSync(process.execPath, ['check-publication.mjs', ...args],
    { cwd: fileURLToPath(new URL('.', import.meta.url)), encoding: 'utf8' });
  const pair = ['examples/destinations.json', 'examples/publication.json'];
  for (const args of [[], pair]) {
    const result = run(...args);
    assert.equal(result.status, 0);
    assert.deepEqual(JSON.parse(result.stdout), reconcile(plan, example));
  }
  for (const args of [[pair[0]], [...pair, 'extra'], ['', pair[1]], [pair[0], ' ']]) {
    const result = run(...args);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Usage/);
    assert.equal(result.stdout, '');
  }
});

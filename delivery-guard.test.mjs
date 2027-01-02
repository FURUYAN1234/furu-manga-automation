// SPDX-License-Identifier: MIT
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { audit } from './delivery-guard.mjs';
import { reconcile } from './check-publication.mjs';

const data = name => JSON.parse(readFileSync(new URL('./examples/' + name + '.json', import.meta.url)));
const plan = data('delivery-plan');
const ok = data('delivery-ok');
const menu = data('delivery-menu');
const clone = value => JSON.parse(JSON.stringify(value));
const patchFirst = patch => {
  const record = clone(ok);
  record.results[0] = { ...record.results[0], ...patch };
  return record;
};

test('reuse reconcile coverage and keep the sample plan offline', () => {
  assert.equal(plan.sendAllowed, false);
  assert.equal(plan.example, true);
  assert.deepEqual(plan.plans.serial, ['Example Comics', 'Example Board', 'Example Feed']);
  const coverage = reconcile(
    { plans: plan.plans },
    { work: ok.work, revision: ok.revision, kind: ok.kind, results: ok.results },
  );
  assert.equal(coverage.complete, true);
  const result = audit(plan, ok);
  assert.equal(result.complete, true);
  assert.equal(result.resend, false);
  assert.deepEqual(result.unexpected, []);
  assert.equal(result.status.every(row => row.state === 'verified'), true);
});

test('menu and click records never count as complete', () => {
  const result = audit(plan, menu);
  assert.equal(result.complete, false);
  assert.equal(result.resend, false);
  assert.equal(result.status.find(row => row.channel === 'Example Comics').state, 'verified');
  assert.equal(result.status.find(row => row.channel === 'Example Board').state, 'menu-only');
  assert.equal(result.status.find(row => row.channel === 'Example Feed').state, 'click-only');
  assert.match(result.status.find(row => row.channel === 'Example Board').reason, /メニュー操作/);
});

test('missing, duplicate, pending, processing and untried stay incomplete', () => {
  assert.equal(audit(plan, { ...ok, results: ok.results.slice(1) }).status[0].state, 'missing');
  assert.equal(audit(plan, { ...ok, results: [...ok.results, ok.results[0]] }).complete, false);
  assert.equal(audit(plan, patchFirst({ state: 'pending-review' })).status[0].state, 'pending-review');
  assert.equal(audit(plan, patchFirst({ state: 'processing' })).status[0].state, 'processing');
  assert.equal(audit(plan, patchFirst({ attempted: false })).status[0].state, 'untried');
  assert.equal(audit(plan, patchFirst({ confirmed: false })).status[0].state, 'unconfirmed-after-attempt');
});

test('plan mismatch, URL host or path, and listing URLs stay incomplete', () => {
  assert.equal(audit(plan, { ...ok, work: 'other' }).complete, false);
  assert.equal(audit(plan, patchFirst({ account: 'other-author' })).status[0].state, 'plan-mismatch');
  assert.equal(audit(plan, patchFirst({ audience: 'private' })).status[0].state, 'plan-mismatch');
  assert.equal(audit(plan, patchFirst({ imageCount: 1 })).status[0].state, 'plan-mismatch');
  assert.equal(audit(plan, patchFirst({ url: 'https://other.example.org/works/sample-serial-01' })).status[0].state, 'url-mismatch');
  assert.equal(audit(plan, patchFirst({ url: 'https://comics.example.org/posts/sample-serial-01' })).status[0].state, 'url-mismatch');
  assert.equal(audit(plan, patchFirst({ url: 'https://comics.example.org/works/' })).status[0].state, 'no-individual-url');
  assert.equal(audit(plan, patchFirst({ url: '' })).status[0].state, 'no-individual-url');
  assert.equal(audit(plan, patchFirst({ readerChecked: false })).status[0].state, 'unconfirmed');
  assert.equal(audit(plan, { ...ok, results: [...ok.results, { ...ok.results[0], channel: 'Unknown Site' }] }).complete, false);
});

test('invalid plan or record throws instead of reporting complete', () => {
  assert.throws(() => audit({ ...plan, plans: { serial: [] } }, ok));
  assert.throws(() => audit({ ...plan, targets: {} }, ok));
  assert.throws(() => audit(plan, { ...ok, results: null }));
});

test('CLI exits 0, 1 or 2 and prints a reason for each destination', () => {
  const run = (...args) => spawnSync(process.execPath, ['delivery-guard.mjs', ...args],
    { cwd: fileURLToPath(new URL('.', import.meta.url)), encoding: 'utf8' });
  const success = run('examples/delivery-plan.json', 'examples/delivery-ok.json');
  assert.equal(success.status, 0);
  assert.match(success.stdout, /Example Comics: verified/);
  assert.match(success.stdout, /complete: true/);
  assert.match(success.stdout, /再送しません/);

  const incomplete = run('examples/delivery-plan.json', 'examples/delivery-menu.json');
  assert.equal(incomplete.status, 1);
  assert.match(incomplete.stdout, /Example Board: menu-only/);
  assert.match(incomplete.stdout, /メニュー操作/);
  assert.match(incomplete.stdout, /Example Feed: click-only/);
  assert.match(incomplete.stdout, /complete: false/);

  for (const args of [[], ['examples/delivery-plan.json'], ['examples/delivery-plan.json', 'examples/delivery-ok.json', 'extra'],
    ['', 'examples/delivery-ok.json'], ['examples/delivery-plan.json', ' '],
    ['examples/missing-plan.json', 'examples/delivery-ok.json']]) {
    const result = run(...args);
    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
  }
});

test('reject credentials, nested paths, empty rows and ambiguous prefixes', () => {
  for (const url of ['https://someone@comics.example.org/works/17', 'https://comics.example.org/works/17/edit',
    'https://comics.example.org/works/%2F']) assert.equal(audit(plan, patchFirst({url})).complete, false);
  assert.throws(() => audit(plan, {...ok, results:[null]}));
  const bad = clone(plan);
  bad.targets['Example Comics'].urlPrefix += '?mode=write';
  assert.throws(() => audit(bad, ok));
});

test('a different individual page or a settings link cannot count', () => {
  for (const id of ['new', 'edit', 'drafts', 'other-id', 'sample-serial-01?mode=edit', 'sample-serial-01#edit'])
    assert.equal(audit(plan, patchFirst({url: 'https://comics.example.org/works/' + id})).complete, false);
});

test('a single publication cannot stand in for two planned destinations', () => {
  for (const suffix of ['', '/']) {
    const copy = clone(plan);
    const record = clone(ok);
    const [a, b] = copy.plans.serial;
    copy.targets[b] = { ...copy.targets[a], url: copy.targets[a].url + suffix };
    record.results[1] = { ...record.results[0], channel: b, url: copy.targets[b].url };
    assert.throws(() => audit(copy, record), /cannot count twice/);
  }
});

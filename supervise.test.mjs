// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { symlinkSync, cpSync, mkdirSync, mkdtempSync, rmSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { supervise } from './supervise.mjs';

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'supervise-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
const evidence = dir => readdirSync(dir).sort().map(name =>
  [name, statSync(join(dir, name), { bigint: true }).mtimeNs]);

for (const fault of ['before', 'after', 'omit', 'hang']) {
  test('resume after ' + fault + ' without touching finished work', t => {
    const dir = setup(t);
    const result = supervise(dir, fault);
    assert.equal(result.state, 'verified');
    assert.deepEqual(result.pending, []);
    assert.equal(result.record.results.length, 3);
    const files = evidence(dir);
    assert.ok(files.some(([file]) => file === 'fault'));
    assert.equal(files.filter(([file]) => file.endsWith('.attempt')).length, 3);
    assert.equal(supervise(dir, fault).complete, true);
    assert.deepEqual(evidence(dir), files);
  });
}
test('uncertain submit is never retried, remaining work continues', t => {
  const dir = setup(t);
  const result = supervise(dir, 'unknown');
  assert.equal(result.state, 'attention-required');
  assert.deepEqual(result.pending, [{ channel: 'Example Board', next: 'check-only' }]);
  assert.equal(result.record.results.length, 2);
  const files = evidence(dir);
  assert.equal(supervise(dir, 'unknown').complete, false);
  assert.deepEqual(evidence(dir), files);
  assert.throws(() => supervise(dir, 'before'), /changed/);
});
test('operator stop survives a new run and blocks further steps', t => {
  const dir = setup(t);
  assert.equal(supervise(dir, 'stop').pending.length, 2);
  const files = evidence(dir);
  assert.deepEqual(files.map(([name]) => name), ['0.attempt', '0.page.json', 'STOP', 'plan.json']);
  assert.equal(supervise(dir, 'stop').state, 'user-stopped');
  assert.deepEqual(evidence(dir), files);
});
test('preexisting stop blocks the first step too', t => {
  const dir = setup(t);
  writeFileSync(join(dir, 'STOP'), 'cancel');
  assert.equal(supervise(dir).state, 'user-stopped');
  assert.deepEqual(readdirSync(dir).sort(), ['STOP']);
});
test('menu does not count, even if the worker reports done', t => {
  const dir = setup(t);
  assert.equal(supervise(dir, 'menu').complete, true);
  assert.ok(readdirSync(dir).includes('menu-open'));
  assert.ok(readdirSync(dir).includes('1.page.json'));
});
for (const name of ['1.attempt', '1.page.json']) {
  test('quarantine incomplete evidence ' + name, t => {
    const dir = setup(t);
    writeFileSync(join(dir, name), '');
    const result = supervise(dir);
    assert.deepEqual(result.pending, [{ channel: 'Example Board', next: 'check-only' }]);
    assert.equal(result.record.results.length, 2);
    assert.equal(statSync(join(dir, name)).size, 0);
  });
}
test('a corrupt plan blocks all writes, and STOP.txt is honored', t => {
  const dir = setup(t);
  writeFileSync(join(dir, 'plan.json'), '');
  assert.throws(() => supervise(dir), /Unreadable plan/);
  assert.deepEqual(readdirSync(dir), ['plan.json']);
  writeFileSync(join(dir,'STOP'), '');
  assert.equal(supervise(dir).state, 'user-stopped');
  const other = setup(t);
  writeFileSync(join(other, 'STOP.txt'), '');
  assert.equal(supervise(other).state, 'user-stopped');
});
test('a junction cannot silently skip the CLI or change its state directory', t => {
  const dir = setup(t);
  const src = fileURLToPath(new URL('.', import.meta.url));
  const dest = join(dir, 'copy');
  mkdirSync(dest);
  for (const name of ['delivery-guard.mjs', 'supervise.mjs', 'check-publication.mjs', 'examples'])
    cpSync(join(src, name), join(dest, name), { recursive: true });
  const link = join(dir, 'link');
  symlinkSync(dest, link, 'junction');
  const run = (...args) => spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8' });
  const audit = run(join(link, 'delivery-guard.mjs'), 'link/examples/delivery-plan.json', 'link/examples/delivery-menu.json');
  assert.equal(audit.status, 1);
  assert.match(run(join(link, 'check-publication.mjs')).stdout, /complete/);
  assert.match(run('--preserve-symlinks-main', join(link, 'check-publication.mjs')).stdout, /complete/);
  assert.equal(run('--preserve-symlinks-main', join(link, 'delivery-guard.mjs'),
    'link/examples/delivery-plan.json', 'link/examples/delivery-menu.json').status, 1);
  assert.match(audit.stdout, /menu-only/);
  assert.equal(run(join(link, 'supervise.mjs'), 'stop').status, 3);
  assert.ok(readdirSync(join(dest,'practice','delivery-stop')).includes('STOP'));
});

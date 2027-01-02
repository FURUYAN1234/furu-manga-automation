// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assess, subject } from './recheck.mjs';
function sample() {
  const { job, history } = JSON.parse(readFileSync(new URL('./examples/desk.json', import.meta.url)));
  return {job, history, run: () => assess(job, history)};
}
test('only the changed copy needs review, even in reversed order', () => {
  const {run, history} = sample();
  history.reverse();
  assert.deepEqual(run().results.map(r => r.state), ['current','changed']);
  assert.deepEqual(run().results[1].changes, ['rule','input']);
  assert.equal(run().next,'review/caption');
});
test('reviewed copy cannot validate a replacement page or a new rule', () => {
  const {job, history, run} = sample();
  Object.assign(history[1], subject(job, job.checks[1]), {proof:'second-read'});
  assert.equal(run().next,'prepare-draft');
  assert.equal(run().sendAllowed,false);
  job.checks[0].input='page-03';
  assert.equal(run().next,'review/art');
  assert.deepEqual(run().results[0].changes,['input']);
  job.checks[1].rule='No spoilers or names';
  assert.deepEqual(run().results[1].changes,['rule']);
});
test('a different work, missing check, absent proof and failed checks stay open', () => {
  for (const patch of [{work:'another'}, {proof:' '}, {pass:'yes'}, {pass:false}]) {
    const {history, run} = sample();
    Object.assign(history[0], patch);
    assert.equal(run().next,'review/art');
  }
  const {history, run} = sample();
  history.shift();
  assert.equal(run().results[0].state,'missing');
});
test('removed checks require confirmation and unknown deliveries never suggest resending', () => {
  const {job,run} = sample();
  job.checks.pop();
  assert.equal(run().next,'confirm-scope');
  job.delivery='published';
  assert.equal(run().next,'compare-published');
  job.delivery='unknown';
  assert.equal(run().next,'lookup-only');
  job.stopped=true;
  assert.equal(run().next,'hold');
  assert.equal(run().sendAllowed,false);
});
test('bad input never becomes a pass', () => {
  for (const damage of [
    j=>j.checks.splice(0), j=>j.checks.push(j.checks[0]), (_,h)=>h.push(h[1]),
    j=>delete j.stopped, j=>delete j.delivery, j=>j.checks[0].rule=' ', j=>j.work=null
  ]) {
    const {job,history,run} = sample();
    damage(job,history);
    assert.throws(run);
  }
});

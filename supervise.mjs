// SPDX-License-Identifier: MIT
// A supervised, local-only exercise. The fake publisher is a directory, never a live service.
import { readFileSync, writeFileSync, mkdirSync, existsSync, realpathSync, linkSync, unlinkSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { audit } from './delivery-guard.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const example = name => read(new URL('./examples/delivery-' + name + '.json', import.meta.url));
const plan = example('plan');
const sample = example('ok');
const channels = plan.plans[plan.kind];
const script = fileURLToPath(import.meta.url);
if (plan.example !== true || plan.sendAllowed !== false || sample.example !== true
    || !audit(plan, sample).complete) throw Error('Invalid practice fixtures');

function once(file, data) {
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(temp, JSON.stringify(data) + '\n', { flag: 'wx', flush: true });
    linkSync(temp, file);
    return true;
  } catch (err) {
    if (err.code === 'EEXIST') return false;
    throw err;
  } finally {
    if (existsSync(temp)) unlinkSync(temp);
  }
}

function stopped(dir) { return ['STOP', 'STOP.txt'].some(name => existsSync(join(dir, name))); }

function snapshot(dir) {
  const record = { work: plan.work, revision: plan.revision, kind: plan.kind, results: [] };
  const pending = [];
  for (const [i, channel] of channels.entries()) {
    const file = join(dir, i + '.page.json');
    const attempt = join(dir, i + '.attempt');
    if (!existsSync(file) && !existsSync(attempt)) {
      pending.push({ channel, next: 'prepare' });
      continue;
    }
    try {
      const claim = read(attempt);
      if (claim.channel !== channel || claim.work !== plan.work || claim.revision !== plan.revision)
        throw Error('Conflicting attempt');
      // Read the simulated destination independently, ignoring the worker's exit code.
      const page = read(file);
      const expected = sample.results.find(row => row.channel === channel);
      for (const key of ['channel', 'work', 'revision', 'account', 'audience', 'imageCount', 'url', 'state'])
        if (expected[key] !== page[key]) throw Error('Unexpected page');
      if (page.disclosure !== 'AI' || !Array.isArray(page.images)
          || page.images.length !== expected.imageCount
          || !page.images.every((id, n) => id === plan.revision + '-' + n))
        throw Error('Unexpected images or disclosure');
      record.results.push({ ...page, attempted: true, action: 'submit', confirmed: true,
        readerChecked: true, orderChecked: true, audienceChecked: true, aiDisclosureChecked: true });
    } catch {
      pending.push({ channel, next: 'check-only' });
    }
  }
  const report = audit(plan, record);
  for (const row of report.status) {
    if (!['verified', 'missing'].includes(row.state))
      pending.push({ channel: row.channel, next: 'check-only' });
  }
  return { complete: report.complete, pending, record };
}

function worker(dir, scenario) {
  for (const [i, channel] of channels.entries()) {
    if (stopped(dir)) return;
    if (existsSync(join(dir, i + '.page.json')) || existsSync(join(dir, i + '.attempt'))) continue;
    // Deliberately skip a step, or fail before/after the simulated submit, once.
    if (i === 1 && scenario === 'menu' && once(join(dir, 'menu-open'), { reported: 'done' }))
      continue; // No attempt and no published page, even though the worker says it finished.
    if (i === 1 && scenario === 'hang' && once(join(dir, 'fault'), scenario))
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0);
    if (i === 1 && scenario === 'omit' && once(join(dir, 'fault'), scenario)) continue;
    if (i === 1 && scenario === 'before' && once(join(dir, 'fault'), scenario)) process.exit(70);
    if (stopped(dir) || !once(join(dir, i + '.attempt'), { channel, work: plan.work, revision: plan.revision })) continue;
    if (stopped(dir)) return;
    if (i === 1 && scenario === 'unknown') continue;
    const { account, audience, imageCount, url } = plan.targets[channel];
    const page = { work: plan.work, revision: plan.revision, channel, account, audience,
      imageCount, url, state: 'published', disclosure: 'AI',
      images: Array.from({ length: imageCount }, (_, n) => plan.revision + '-' + n) };
    if (!once(join(dir, i + '.page.json'), page)) throw Error('Duplicate simulation');
    if (i === 0 && scenario === 'stop') once(join(dir, 'STOP'), 'operator stop in this exercise');
    if (i === 1 && scenario === 'after' && once(join(dir, 'fault'), scenario)) process.exit(71);
  }
}

export function supervise(dir, scenario = 'before') {
  if (!['before', 'after', 'omit', 'menu', 'hang', 'unknown', 'stop'].includes(scenario)) throw Error('Unknown scenario');
  const pin = join(dir, 'plan.json');
  mkdirSync(dir, { recursive: true });
  const identity = { plan, scenario };
  if (stopped(dir)) return { ...snapshot(dir), state: 'user-stopped', complete: false };
  if (!once(pin, identity)) {
    let saved;
    try { saved = read(pin); } catch { throw Error('Unreadable plan. Preserve records and check the saved plan before recovery.'); }
    if (JSON.stringify(saved) !== JSON.stringify(identity))
      throw Error('Work, revision, scenario or destinations changed');
  }
  // A trusted operator can leave a persistent STOP marker. No process clears it.
  // The parent independently recomputes coverage even after a zero exit.
  for (let pass = 1; pass <= 3; pass++) {
    if (stopped(dir)) return { ...snapshot(dir), state: 'user-stopped', complete: false };
    const before = snapshot(dir);
    if (before.complete) return { ...before, state: 'verified' };
    if (!before.pending.some(item => item.next === 'prepare'))
      return { ...before, state: 'attention-required' };
    console.log('pass', pass, JSON.stringify(before.pending));
    const child = spawnSync(process.execPath, [script, '--worker', dir, scenario],
      { timeout: scenario === 'hang' ? 1800 : 10000, killSignal: 'SIGKILL', windowsHide: true, encoding: 'utf8' });
    if (child.stderr) console.error(child.stderr.trim());
    console.log('worker:', child.error?.code ?? child.status ?? child.signal);
    if (stopped(dir)) return { ...snapshot(dir), state: 'user-stopped', complete: false };
    const after = snapshot(dir);
    if (after.complete) return { ...after, state: 'verified' };
    if (pass === 3 || !after.pending.some(item => item.next === 'prepare')) return { ...after, state: 'attention-required' };
  }
}

if (process.argv[1] && (import.meta.main ?? (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href))) {
  const [mode = 'before', dir, scenario] = process.argv.slice(2);
  if (mode === '--worker') {
    if (JSON.stringify(read(join(dir, 'plan.json'))) !== JSON.stringify({ plan, scenario }))
      throw Error('Unrecognized job');
    worker(dir, scenario);
  } else {
    if (!['before', 'after', 'omit', 'menu', 'hang', 'unknown', 'stop'].includes(mode)) throw Error('Unknown scenario');
    const result = supervise(join(dirname(script), 'practice', 'delivery-' + mode), mode);
    console.log(result.state, JSON.stringify(result.pending ?? []));
    process.exitCode = result.complete ? 0 : result.state === 'user-stopped' ? 3 : 1;
  }
}

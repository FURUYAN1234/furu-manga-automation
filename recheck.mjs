// SPDX-License-Identifier: MIT
// A desk exercise. Inputs are values, never paths, commands or network requests.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const text = x => typeof x === 'string' && x.trim().length > 0;
function index(rows) {
  if (!Array.isArray(rows)) throw Error('Expected a list');
  const byId = new Map();
  for (const row of rows) {
    if (!text(row?.id) || byId.has(row.id)) throw Error('Missing or duplicate check ID');
    byId.set(row.id, row);
  }
  return byId;
}

// Keep what the reviewer actually saw. A later edit must not mutate that snapshot.
export function subject(job, check) {
  if (![job.work, check.id, check.rule, check.input].every(text)) throw Error('Incomplete brief');
  return { work: job.work, id: check.id, rule: check.rule, input: check.input };
}

export function assess(job, history) {
  const tasks = index(job.checks);
  const receipts = index(history);
  if (!tasks.size || typeof job.stopped !== 'boolean' ||
      !['unsent', 'unknown', 'published'].includes(job.delivery)) throw Error('Invalid job');
  const results = Array.from(tasks.values(), check => {
    const actual = subject(job, check);
    const prior = receipts.get(check.id);
    const changes = prior ? Object.keys(actual).filter(k => actual[k] !== prior[k]) : [];
    const state = !prior ? 'missing' : changes.length ? 'changed' :
      prior.pass === true && text(prior.proof) ? 'current' : 'unverified';
    return { id: check.id, state, changes };
  });
  const retired = [...receipts.keys()].filter(id => !tasks.has(id));
  const todo = results.find(r => r.state !== 'current');
  const next = job.stopped ? 'hold' : job.delivery === 'unknown' ? 'lookup-only' :
    job.delivery === 'published' ? 'compare-published' : todo ? 'review/' + todo.id :
    retired.length ? 'confirm-scope' : 'prepare-draft';
  return { work: job.work, results, retired, next, sendAllowed: false };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [file, ...rest] = process.argv.slice(2);
    if (rest.length) throw Error('One file expected');
    const data = JSON.parse(readFileSync(file ?? new URL('./examples/desk.json', import.meta.url), 'utf8'));
    const answer = assess(data.job, data.history);
    console.log(JSON.stringify(answer, null, 2));
    if (answer.next !== 'prepare-draft') process.exitCode = 1;
  } catch {
    console.error('Cannot compare. Check the local JSON, IDs and required fields.');
    process.exitCode = 2;
  }
}

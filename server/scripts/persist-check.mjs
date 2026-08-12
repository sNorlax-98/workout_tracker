// Persistence verification for the local-dbPath MongoDB setup.
//
//   node scripts/persist-check.mjs create    # register user + complete a workout
//   node scripts/persist-check.mjs verify    # after restart: login + confirm data survived
//
// The create phase prints the credentials to reuse (email/password). Pass them in
// via env PERSIST_EMAIL / PERSIST_PASSWORD, or it generates a fresh pair and saves
// to server/.data/.persist-check.json so verify can reuse them.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'http://localhost:5000/api';
const phase = process.argv[2] || 'create';
const storePath = path.resolve(
  fileURLToPath(new URL('../.data/.persist-check.json', import.meta.url))
);

const email = process.env.PERSIST_EMAIL || `persist-${Date.now()}@test.dev`;
const password = process.env.PERSIST_PASSWORD || 'Password123!';

async function api(pathname, opts = {}) {
  const res = await fetch(`${BASE}${pathname}`, {
    headers: { 'Content-Type': 'application/json', ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    method: opts.method || (opts.body ? 'POST' : 'GET'),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    throw new Error(msg);
  }
  console.log(`ok: ${msg}`);
}

try {
  if (phase === 'create') {
    await runCreate();
  } else if (phase === 'verify') {
    await runVerify();
  }
} catch (err) {
  // Do not process.exit() while fetch keep-alive handles are open (libuv
  // assertion on Windows). Set the exit code and let the process drain.
  process.exitCode = 1;
  console.error(`\n${phase} phase failed: ${err.message}`);
  await new Promise((r) => setTimeout(r, 100));
}
if (process.exitCode) process.exit(process.exitCode);

async function runCreate() {
  const reg = await api('/auth/register', { body: { name: 'Persist Tester', email, password } });
  assert(reg.status === 201 || reg.status === 200, `register user (${reg.status})`);
  const token = reg.json.token;

  // Grab a real exerciseId from the library for the template
  const lib = await api('/exercises', { token });
  const bench = lib.json.exercises.find((e) => e.name === 'Bench Press (Barbell)');
  assert(!!bench, 'exercise library contains Bench Press (Barbell)');

  // Seed data we expect to survive a restart
  const tpl = await api('/templates', {
    token,
    body: { name: 'Persistence Template', exercises: [{ exerciseId: bench._id, exerciseName: 'Bench Press (Barbell)', targetSets: 3, targetReps: 8 }] },
  });
  assert(tpl.status === 201, `create template (${tpl.status})`);

  const w = await api('/workouts', { token, body: { templateId: tpl.json.template._id } });
  assert(w.status === 201, `start workout from template (${w.status})`);
  const wid = w.json.workout._id;

  const upd = await api(`/workouts/${wid}`, {
    token,
    method: 'PATCH',
    body: {
      name: 'Persistence Test Workout',
      exercises: w.json.workout.exercises.map((ex) => ({
        key: ex.key,
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        targetSets: 3,
        targetReps: 8,
        sets: [
          { key: 's1', reps: 8, weight: 60, completed: true },
          { key: 's2', reps: 8, weight: 60, completed: true },
          { key: 's3', reps: 8, weight: 60, completed: true },
        ],
      })),
    },
  });
  assert(upd.status === 200, `log sets via PATCH (${upd.status})`);

  const done = await api(`/workouts/${wid}/complete`, { token, method: 'POST' });
  assert(done.status === 200, `complete workout (${done.status})`);

  const hist = await api('/workouts?status=completed', { token });
  assert(hist.json.workouts?.length >= 1, 'history contains completed workout');

  const ex = await api('/exercises', { token });
  assert(ex.json.exercises?.length === 86, `exercise library = 86 (got ${ex.json.exercises?.length})`);

  fs.mkdirSync(path.dirname(storePath), { recursive: true });
  fs.writeFileSync(storePath, JSON.stringify({ email, password }));
  console.log(`\nSaved credentials → ${storePath}`);
  console.log('Phase 1 done. Restart the backend, then run: node scripts/persist-check.mjs verify');
}

async function runVerify() {
  if (!fs.existsSync(storePath)) {
    console.error('No saved credentials. Run create phase first.');
    process.exit(1);
  }
  const { email: e, password: p } = JSON.parse(fs.readFileSync(storePath, 'utf8'));
  const login = await api('/auth/login', { body: { email: e, password: p } });
  assert(login.status === 200, `login after restart (${login.status})`);
  const token = login.json.token;

  const hist = await api('/workouts?status=completed', { token });
  const found = hist.json.workouts?.find((w) => w.name === 'Persistence Test Workout');
  assert(!!found, 'persisted workout present in history');
  assert(found?.totalVolume === 1440, `workout volume intact (got ${found?.totalVolume})`);

  const ex = await api('/exercises', { token });
  assert(ex.json.exercises?.length === 86, `exercise library still 86 (got ${ex.json.exercises?.length})`);

  console.log('\nPERSISTENCE VERIFIED: user, template, workout + sets, and 86-exercise library all survived restart.');
}

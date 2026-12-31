#!/usr/bin/env node
/**
 * Live rate-limiter test/monitor.
 *
 * Boots the production server (or uses --base-url), then sends controlled
 * bursts at each POST endpoint from distinct IPs and monitors every
 * response: status, latency, Retry-After header, pass/fail per request.
 *
 * Usage:
 *   node scripts/test-rate-limit.mjs [--port 3107] [--base-url URL]
 *                                    [--skip-valid-chat]
 *
 * Exit code 0 = all checks passed, 1 = at least one failure / server error.
 */

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const PORT = opt('--port', '3107');
const BASE_URL = opt('--base-url', `http://127.0.0.1:${PORT}`);
const SKIP_VALID_CHAT = args.includes('--skip-valid-chat');

// ── Monitor ────────────────────────────────────────────────────────────────
const startedAt = Date.now();
const results = [];
const stamp = () => new Date().toISOString().slice(11, 23);
const elapsed = () => `${((Date.now() - startedAt) / 1000).toFixed(1)}s`;

function log(msg) {
  console.log(`[${stamp()} | ${elapsed()}] ${msg}`);
}

function record(scenario, step, expected, actual, ms, extra = '') {
  const pass = actual === expected;
  results.push({ scenario, step, expected, actual, pass });
  log(`${pass ? 'PASS' : 'FAIL'} ${scenario} req ${step} -> ${actual} (expected ${expected}) ${ms}ms ${extra}`);
  return pass;
}

// ── Server lifecycle ───────────────────────────────────────────────────────
let server = null;
let serverLog = '';

async function waitForServer(timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (server && server.exitCode !== null) {
      throw new Error(`server exited early (code ${server.exitCode}):\n${serverLog.slice(-2000)}`);
    }
    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`server did not become ready within ${timeoutMs}ms\n${serverLog.slice(-2000)}`);
}

async function startServer() {
  if (args.includes('--base-url')) {
    log(`using existing server at ${BASE_URL}`);
    return;
  }
  if (!existsSync(path.join(frontendDir, '.next', 'BUILD_ID'))) {
    throw new Error('no production build found — run `npm run build` first (or pass --base-url)');
  }
  log(`starting production server on port ${PORT} (cwd=${frontendDir})`);
  server = spawn('npm', ['run', 'start', '--', '-p', PORT], {
    cwd: frontendDir,
    env: { ...process.env, PORT },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', (d) => { serverLog += d; });
  server.stderr.on('data', (d) => { serverLog += d; });
  server.on('exit', (code) => log(`server process exited code=${code}`));
}

async function stopServer() {
  if (!server) return;
  log('stopping test server…');
  server.kill('SIGTERM');
  await Promise.race([
    new Promise((r) => server.once('exit', r)),
    new Promise((r) => setTimeout(r, 5000)),
  ]);
  if (server.exitCode === null) server.kill('SIGKILL');
}

// ── HTTP probe ─────────────────────────────────────────────────────────────
async function probe(scenario, step, expected, { path: p, ip, body }) {
  const t0 = Date.now();
  let res;
  try {
    res = await fetch(`${BASE_URL}${p}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip },
      body: JSON.stringify(body),
    });
  } catch (err) {
    record(scenario, step, expected, `ERR(${err.message})`, Date.now() - t0);
    return null;
  }
  const ms = Date.now() - t0;
  const retryAfter = res.headers.get('retry-after');
  const text = await res.text();
  let json = {};
  try { json = JSON.parse(text); } catch { /* non-JSON */ }

  const extra = [
    retryAfter ? `Retry-After=${retryAfter}s` : '',
    json.error ? `"${String(json.error).slice(0, 60)}"` : '',
  ].filter(Boolean).join(' ');
  const pass = record(scenario, step, expected, res.status, ms, extra);

  if (res.status === 429) {
    const sane = retryAfter !== null && Number.isFinite(Number(retryAfter)) && Number(retryAfter) >= 1;
    record(`${scenario} [Retry-After sane]`, step, 'sane', sane ? 'sane' : `bad(${retryAfter})`, 0);
  }
  if (server && server.exitCode !== null) {
    log(`ALERT server died during ${scenario}:\n${serverLog.slice(-1500)}`);
  }
  return { res, json, pass, text };
}

// ── Scenarios ──────────────────────────────────────────────────────────────
async function main() {
  await startServer();
  await waitForServer();
  log(`server healthy at ${BASE_URL} — starting bursts (isolated IPs per scenario)`);

  // Book-consultation form: 5/min/IP -> five 400 (validation), then 429s.
  log('--- scenario: POST /api/book-consultation (limit 5/min) ---');
  for (let i = 1; i <= 7; i++) {
    await probe('book-consultation', i, i <= 5 ? 400 : 429, {
      path: '/api/book-consultation', ip: '203.0.113.10',
      body: { name: '', phone: '' },
    });
  }

  // Start-project form: same 5/min/IP contract, different IP + key.
  log('--- scenario: POST /api/start-project (limit 5/min) ---');
  for (let i = 1; i <= 7; i++) {
    await probe('start-project', i, i <= 5 ? 400 : 429, {
      path: '/api/start-project', ip: '203.0.113.20',
      body: { name: '', lookingFor: '', phone: '', email: '' },
    });
  }

  // Chat: 10/min/IP. Invalid payloads (400) avoid spending Groq tokens
  // while still consuming limiter budget, which is checked first.
  log('--- scenario: POST /api/chat invalid payloads (limit 10/min) ---');
  for (let i = 1; i <= 12; i++) {
    await probe('chat', i, i <= 10 ? 400 : 429, {
      path: '/api/chat', ip: '203.0.113.30',
      body: { messages: [] },
    });
  }

  // Per-IP isolation: a fresh IP is unaffected by exhausted IPs above.
  log('--- scenario: per-IP isolation (fresh IPs) ---');
  await probe('isolation/book', 1, 400, {
    path: '/api/book-consultation', ip: '203.0.113.99',
    body: { name: '', phone: '' },
  });
  await probe('isolation/chat', 1, 400, {
    path: '/api/chat', ip: '203.0.113.98',
    body: { messages: [] },
  });

  // Length caps (fresh IPs so limiter does not mask validation).
  log('--- scenario: length caps ---');
  const longNotes = await probe('caps/book-notes', 1, 400, {
    path: '/api/book-consultation', ip: '203.0.113.40',
    body: { name: 'Aarav', phone: '+919876543210', notes: 'x'.repeat(501) },
  });
  record('caps/book-notes [notes error]', 1, 'present',
    longNotes?.json?.errors?.notes ? 'present' : 'missing', 0);

  const longMsg = await probe('caps/chat-length', 1, 400, {
    path: '/api/chat', ip: '203.0.113.41',
    body: { messages: [{ role: 'user', text: 'x'.repeat(2001) }] },
  });
  record('caps/chat-length [length error]', 1, 'present',
    longMsg?.json?.errors?.messages ? 'present' : 'missing', 0);

  // Under-limit valid chat must not be blocked. 200 expected; a 500 saying
  // GROQ_API_KEY is unset also proves the limiter let it through.
  if (!SKIP_VALID_CHAT) {
    log('--- scenario: valid chat under limit (1 real Groq call) ---');
    const t0 = Date.now();
    const alive = await probe('chat-valid', 1, 200, {
      path: '/api/chat', ip: '203.0.113.50',
      body: { messages: [{ role: 'user', text: 'hi' }] },
    });
    if (alive && alive.res.status === 500 && /GROQ_API_KEY/.test(alive.text)) {
      results[results.length - 1].pass = true;
      log('NOTE chat-valid got 500 GROQ_API_KEY not set — counted as pass (limiter let it through)');
    }
    log(`chat-valid latency ${Date.now() - t0}ms`);
  } else {
    log('--- scenario: valid chat SKIPPED (--skip-valid-chat) ---');
  }

  log(`server still alive before shutdown: ${!server || server.exitCode === null}`);
}

main()
  .catch((err) => {
    console.error(`[${stamp()}] FATAL ${err.message}`);
    results.push({ scenario: 'fatal', step: 0, expected: 'ok', actual: 'error', pass: false });
  })
  .finally(async () => {
    await stopServer();
    const passed = results.filter((r) => r.pass).length;
    console.log('\n===== SUMMARY =====');
    console.log(`total ${results.length} | passed ${passed} | failed ${results.length - passed} | wall ${elapsed()}`);
    for (const r of results.filter((r) => !r.pass)) {
      console.log(`  FAILED ${r.scenario} req ${r.step}: expected ${r.expected}, got ${r.actual}`);
    }
    process.exit(results.length > 0 && results.every((r) => r.pass) ? 0 : 1);
  });

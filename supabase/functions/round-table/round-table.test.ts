// Run: node --test --experimental-strip-types supabase/functions/round-table/round-table.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, seats } from './engine.ts';

function fakeDb(row: any, cfg: any = null) {
  const out: any[] = []; const updates: any[] = [];
  const q = (res: any) => { const o: any = { select: () => o, eq: () => o, single: async () => ({ data: res }), maybeSingle: async () => ({ data: res }), update: (d: any) => { updates.push(d); return { eq: async () => ({}) }; } }; return o; };
  return { out, updates, from: (t: string) => (t === 'hub_tasks' ? q(cfg) : { ...q(row), insert: async (r: any) => { out.push(r.data); return {}; } }) };
}
const keys = (k: Record<string, string>) => (name: string) => k[name] ?? '';
const ask = { id: 'm1', data: { from: 'you', text: 'Best first call script?', roundTable: true } };

test('seats without a key are left out; custom instructions are added', () => {
  const s = seats({ Nova: 'Talk like my Nova GPT.' }, keys({ GROQ_API_KEY: 'q' }));
  assert.deepEqual(s.map((x) => x.name), ['Nova', 'Meta (Llama)']);
  assert.match(s[0].persona, /my Nova GPT/);
});

test('drafts, reviews and one combined answer; limits fall back to the next model', async () => {
  const seen: string[] = [];
  globalThis.fetch = (async (_u: string, o: any) => { const b = JSON.parse(o.body); seen.push(b.model);
    if (b.model === 'gemini-flash-latest') return { ok: false, status: 429 };
    if (b.model.includes('maverick')) throw new Error('timeout');
    return { ok: true, json: async () => ({ choices: [{ message: { content: `[${b.model}] answer` } }] }) }; }) as any;
  const db = fakeDb(structuredClone(ask));
  await run('m1', db, keys({ GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q' }));
  assert.equal(db.out.length, 1);
  const m = db.out[0];
  assert.equal(m.from, 'table'); assert.equal(m.replyTo, 'm1'); assert.equal(m.combinedBy, 'Gemini');
  assert.deepEqual(m.seats.map((x: any) => x.model), ['gemini-flash-lite-latest', 'openai/gpt-oss-120b', 'meta-llama/llama-4-scout-17b-16e-instruct']);
  assert.ok(m.seats.every((x: any) => x.review));
  assert.ok(db.updates[0].data.tableAt, 'ask is marked so it never runs twice');
});

test('no keys: says Claude will answer, calls no AI', async () => {
  let calls = 0; globalThis.fetch = (async () => { calls++; }) as any;
  const db = fakeDb(structuredClone(ask));
  await run('m1', db, keys({}));
  assert.equal(calls, 0); assert.match(db.out[0].text, /no AI keys/);
});

test('every AI at its limit: friendly note, no crash', async () => {
  globalThis.fetch = (async () => ({ ok: false, status: 429 })) as any;
  const db = fakeDb(structuredClone(ask));
  await run('m1', db, keys({ GEMINI_API_KEY: 'g' }));
  assert.match(db.out[0].text, /at its limit/);
});

test('ignores messages that are not round-table asks, or already answered', async () => {
  for (const data of [{ from: 'builder', text: 'x', roundTable: true }, { from: 'you', text: 'x' }, { ...ask.data, tableAt: 'then' }]) {
    const db = fakeDb({ id: 'm1', data });
    await run('m1', db, keys({ GEMINI_API_KEY: 'g' }));
    assert.equal(db.out.length, 0);
  }
});

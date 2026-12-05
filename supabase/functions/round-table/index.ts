// The round table for the founders' hub (Upfront Consulting with Tiff & Reco LLC).
// A founder asks once; every connected AI drafts in parallel, reads the others' drafts,
// then one of them combines the best answer with a "where they disagreed" note.
// Free only: each seat runs on a free tier and is skipped when its key isn't saved.
// Called by a database trigger (migration 0016b) with a shared secret. Never send customer data.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

type Seat = { name: string; url: string; key?: string; models: string[]; persona: string };
const env = (k: string) => Deno.env.get(k) ?? '';
const BASE = 'You sit at the founders\' round table for Upfront Consulting with Tiff & Reco LLC (Tiffany and Reco). ' +
  'Other AIs answer the same question; be useful, specific and honest. Never invent numbers, results or facts; say when you are unsure. ' +
  'Nothing may cost money without Tiffany\'s yes. Keep it under 250 words, plain language.';

function seats(custom: Record<string, string>): Seat[] {
  const groq = 'https://api.groq.com/openai/v1/chat/completions';
  const list: Seat[] = [
    { name: 'Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', key: env('GEMINI_API_KEY'),
      models: ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-pro-latest'], persona: 'You are Gemini, strong on research and Google tools.' },
    { name: 'Nova', url: groq, key: env('GROQ_API_KEY'), models: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'],
      persona: 'You are Nova, Tiffany\'s ChatGPT-style partner (running on OpenAI\'s open model): creative, practical, big-picture.' },
    { name: 'Meta (Llama)', url: groq, key: env('GROQ_API_KEY'), models: ['meta-llama/llama-4-maverick-17b-128e-instruct', 'meta-llama/llama-4-scout-17b-16e-instruct', 'llama-3.3-70b-versatile'],
      persona: 'You are Meta\'s Llama: social media, audiences and everyday customers are your strengths.' },
    { name: 'Mistral', url: 'https://api.mistral.ai/v1/chat/completions', key: env('MISTRAL_API_KEY'), models: ['mistral-small-latest', 'mistral-medium-latest'],
      persona: 'You are Mistral: concise, careful with rules, compliance and risks.' },
    { name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', key: env('OPENROUTER_API_KEY'),
      models: ['deepseek/deepseek-chat-v3.1:free', 'qwen/qwen3-235b-a22b:free', 'openrouter/free'], persona: 'You are a free open model: check the others\' math, logic and missing steps.' },
  ];
  return list.filter((s) => s.key).map((s) => ({ ...s, persona: custom[s.name] ? `${s.persona}\n${custom[s.name]}` : s.persona }));
}

async function ask(s: Seat, user: string, maxTokens = 700): Promise<{ text: string; model: string } | null> {
  for (const model of s.models) {
    try {
      const r = await fetch(s.url, { method: 'POST', signal: AbortSignal.timeout(25000),
        headers: { Authorization: `Bearer ${s.key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'system', content: `${BASE}\n${s.persona}` }, { role: 'user', content: user }] }) });
      if (!r.ok) continue; // quota (429), busy (503) or retired model: try the next one
      const t = (await r.json()).choices?.[0]?.message?.content?.trim();
      if (t) return { text: t, model };
    } catch { /* timeout or network: next model */ }
  }
  return null;
}

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };
Deno.serve(async (req) => {
  if (!env('ROUND_TABLE_SECRET') || req.headers.get('x-round-table-secret') !== env('ROUND_TABLE_SECRET')) return new Response('no', { status: 401 });
  const { id } = await req.json().catch(() => ({ id: '' }));
  // Answer the database at once; the table keeps working in the background (free plan: about 2.5 minutes).
  EdgeRuntime.waitUntil(run(String(id)).catch((e) => console.error('round table failed', e)));
  return new Response('started', { status: 202 });
});

async function run(id: string) {
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { db: { schema: 'app' } });
  const { data: row } = await db.from('hub_messages').select('id,data').eq('id', id).single();
  if (!row || row.data?.from !== 'you' || !row.data?.roundTable || row.data?.tableAt) return;
  await db.from('hub_messages').update({ data: { ...row.data, tableAt: new Date().toISOString() } }).eq('id', id);
  const say = (text: string, extra: Record<string, unknown> = {}) => db.from('hub_messages').insert({ data: { from: 'table', text, at: new Date().toISOString(), replyTo: id, ...extra } });

  const { data: cfg } = await db.from('hub_tasks').select('data').eq('id', 'round-table-seats').maybeSingle();
  const table = seats((cfg?.data?.seats ?? {}) as Record<string, string>);
  if (!table.length) { await say('The round table has no AI keys saved yet, so Claude will answer at its next hourly check. (Your to-do list has the free setup steps.)'); return; }
  const q = String(row.data.text).slice(0, 6000);

  // 1. Everyone drafts at once.
  const drafts = (await Promise.all(table.map(async (s) => ({ s, r: await ask(s, `Question from Tiffany:\n${q}`) })))).filter((d) => d.r);
  if (!drafts.length) { await say('Every free AI is at its limit right now. Claude will answer at its next hourly check; try the round table again in a few minutes.'); return; }
  const all = drafts.map((d) => `### ${d.s.name}\n${d.r!.text}`).join('\n\n');
  // 2. Each one reads the others and says what it would change (only with 2 or more drafts).
  const reviews = drafts.length < 2 ? [] : (await Promise.all(drafts.map(async (d) => ({ s: d.s, r: await ask(d.s,
    `Question:\n${q}\n\nAll drafts:\n${all}\n\nIn under 120 words: what is best, what is wrong or missing, and what you'd change in your own answer.`, 300) })))).filter((x) => x.r);
  // 3. The first seat that answers combines everything.
  const notes = reviews.map((x) => `### ${x.s.name} review\n${x.r!.text}`).join('\n\n');
  let final = null as null | { text: string; model: string }, by = '';
  for (const s of drafts.map((d) => d.s)) {
    final = await ask(s, `Question:\n${q}\n\nDrafts:\n${all}\n\nReviews:\n${notes || '(none)'}\n\nWrite the single best answer for Tiffany, taking the strongest parts of each. Then a short section "Where they disagreed" (or "They agreed"). Under 350 words.`, 900);
    if (final) { by = s.name; break; }
  }
  const text = final ? final.text : drafts[0].r!.text;
  await say(text, { combinedBy: by || drafts[0].s.name, seats: drafts.map((d) => ({ name: d.s.name, model: d.r!.model, text: d.r!.text, review: reviews.find((x) => x.s.name === d.s.name)?.r?.text ?? '' })) });
}

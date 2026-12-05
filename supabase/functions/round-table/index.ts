// The round table for the founders' hub (Upfront Consulting with Tiff & Reco LLC).
// A founder asks once; every connected AI drafts in parallel, reads the others' drafts,
// then one of them combines the best answer with a "where they disagreed" note.
// Free only: each seat runs on a free tier and is skipped when its key isn't saved.
// Called by a database trigger (migration 0016b) with a shared secret. Never send customer data.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

import { run } from './engine.ts';

const env = (k: string) => Deno.env.get(k) ?? '';
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };
Deno.serve(async (req) => {
  if (!env('ROUND_TABLE_SECRET') || req.headers.get('x-round-table-secret') !== env('ROUND_TABLE_SECRET')) return new Response('no', { status: 401 });
  const { id } = await req.json().catch(() => ({ id: '' }));
  // Answer the database at once; the table keeps working in the background (free plan: about 2.5 minutes).
  EdgeRuntime.waitUntil(run(String(id), createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { db: { schema: 'app' } }), env).catch((e) => console.error('round table failed', e)));
  return new Response('started', { status: 202 });
});

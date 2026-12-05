'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { buildSteps, score, EMPTY_STATE, type AuditState, type StepKind } from '@/lib/audit';
import { encodeReceipt, decodeReceipt, type Receipt } from '@/lib/receipt';
import { track } from '@/lib/track';
import Ring from '@/components/Ring';
import Aurora from '@/components/Aurora';

const AUDIT_KEY = 'marriage-mode:audit:v1', NAME_KEY = 'marriage-mode:couple:name';
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

const CAT: { kinds: StepKind[]; label: string }[] = [
  { kinds: ['delete_profile'], label: 'Dating profiles deleted' },
  { kinds: ['cancel_billing'], label: 'Subscriptions cancelled' },
  { kinds: ['delete_app'], label: 'Apps removed' },
  { kinds: ['stop_emails'], label: 'Emails stopped' },
  { kinds: ['social', 'contacts'], label: 'Everywhere-else cleanup' },
];
function categoriesDone(audit: AuditState): string[] {
  const steps = buildSteps(audit);
  return CAT.filter(({ kinds }) => {
    const g = steps.filter((s) => kinds.includes(s.kind));
    return g.length > 0 && g.every((s) => audit.done[s.id]);
  }).map((c) => c.label);
}

function Certificate({ r }: { r: Omit<Receipt, 'code'> & { code?: string; valid?: boolean } }) {
  return (
    <div className="glass relative overflow-hidden rounded-[2rem] p-7 text-center sm:p-10">
      <div className="pointer-events-none absolute -right-20 -top-20 size-60 rounded-full bg-mango/20 blur-3xl" aria-hidden="true" />
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-teal">Clean-slate receipt</p>
      <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
        {r.name ? `${r.name} closed their dating chapter.` : 'A clean slate.'}
      </h1>
      <p className="mt-2 text-ink/70">Marked complete on {r.date}{r.since ? ` · started ${r.since}` : ''}.</p>
      <div className="mt-7 flex justify-center"><Ring value={Math.round(r.progress)} size={132} label="Clean-slate score" sub={`${r.closed} of ${r.total} accounts deleted`} /></div>
      {r.cats.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {r.cats.map((c) => <span key={c} className="rounded-full bg-palm/15 px-3 py-1 text-sm text-palm ring-1 ring-palm/30">&#10003; {c}</span>)}
        </div>
      )}
      {r.rechecks > 0 && <p className="mt-4 text-sm text-ink/70">Kept it clean: {r.rechecks} monthly re-check{r.rechecks === 1 ? '' : 's'} recorded.</p>}
      {r.note && <p className="mx-auto mt-5 max-w-md rounded-2xl bg-white/[0.04] p-4 text-ink/85">&ldquo;{r.note}&rdquo;</p>}
      {r.code && (
        <p className={`mt-6 font-mono text-xs ${r.valid === false ? 'text-coral' : 'text-ink/55'}`}>
          {r.valid === false ? 'Receipt code does not match — this link may have been edited.' : <>Receipt code {r.code} &#10003;</>}
        </p>
      )}
      <p className="mx-auto mt-3 max-w-lg text-xs text-ink/45">
        Self-reported by {r.name || 'the sender'}. Marriage Mode never sees anyone&apos;s accounts and does not verify deletions &mdash; this is their own attestation, shared by choice.
      </p>
    </div>
  );
}

export default function ReceiptApp() {
  const [audit, setAudit] = useState<AuditState>(EMPTY_STATE);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [viewer, setViewer] = useState<(Receipt & { valid: boolean }) | null>(null);

  useEffect(() => {
    if (window.location.hash.length > 1) { const v = decodeReceipt(window.location.hash); if (v) { setViewer(v); track('receipt-viewed'); return; } }
    try { const a = get(AUDIT_KEY); if (a) setAudit({ ...EMPTY_STATE, ...JSON.parse(a) }); } catch { /* ignore */ }
    setName(get(NAME_KEY) ?? '');
  }, []);

  const s = useMemo(() => score(buildSteps(audit), audit.done), [audit]);
  const hasAudit = audit.platformIds.length + audit.custom.length > 0;
  const draft = useMemo((): Omit<Receipt, 'code'> => ({
    v: 1, name: name.trim(), date: new Date().toISOString().slice(0, 10), since: audit.startedAt?.slice(0, 10),
    progress: s.progress, closed: s.accountsClosed, total: s.accountsTotal,
    cats: categoriesDone(audit), rechecks: (audit.recheckedAt ?? []).length, note: note.trim() || undefined,
  }), [name, note, audit, s]);

  const makeLink = () => {
    if (name.trim()) set(NAME_KEY, name.trim());
    const url = `${window.location.origin}${window.location.pathname}#${encodeReceipt(draft)}`;
    setLink(url); track('receipt-created');
  };
  const send = async () => {
    try { if (navigator.share) { await navigator.share({ text: 'My clean-slate receipt', url: link }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  return (
    <div className="relative isolate z-10 pb-24">
      <Aurora className="absolute inset-0 -z-20 h-full w-full" />
      <div className="mx-auto max-w-2xl px-4 pt-14">
        {viewer ? (
          <>
            <Certificate r={viewer} />
            <div className="mt-8 text-center">
              <p className="text-ink/70">Want your own clean slate?</p>
              <Link prefetch={false} href="/audit/" className="glow-mango mt-3 inline-flex min-h-12 items-center rounded-full bg-mango px-7 py-3.5 font-semibold text-night hover:brightness-110">Start my free audit &rarr;</Link>
            </div>
          </>
        ) : (
          <>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-teal">Clean-slate receipt</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Show your partner the work is done.</h1>
            <p className="mt-3 text-ink/75">Turn your audit into a private, timestamped receipt you can send your partner. It lives inside the link, never on our servers &mdash; you choose to share it, and only what&apos;s shown here.</p>
            {!hasAudit ? (
              <div className="glass mt-8 p-6 text-center">
                <p className="text-ink/75">No audit on this device yet.</p>
                <Link prefetch={false} href="/audit/" className="glow-mango mt-4 inline-flex min-h-12 items-center rounded-full bg-mango px-7 py-3.5 font-semibold text-night">Start my free audit &rarr;</Link>
              </div>
            ) : (
              <>
                <div className="mt-8"><Certificate r={draft} /></div>
                <div className="glass mt-6 p-6">
                  <label className="block text-sm font-medium">Your name (shown on the receipt)
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Tiffany" autoCapitalize="words" autoComplete="given-name" enterKeyHint="done" className="mt-1 min-h-11 w-full rounded-xl border border-white/15 bg-night/40 px-3 text-ink placeholder:text-ink/40 focus:border-lagoon/60 focus:outline-none" />
                  </label>
                  <label className="mt-4 block text-sm font-medium">A short note to your partner (optional)
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={280} placeholder="Done. Clean slate, us from here." className="mt-1 w-full rounded-xl border border-white/15 bg-night/40 px-3 py-2 text-ink placeholder:text-ink/40 focus:border-lagoon/60 focus:outline-none" />
                  </label>
                  <button onClick={makeLink} className="glow-mango mt-4 min-h-12 w-full rounded-full bg-mango font-semibold text-night">Create my shareable receipt</button>
                  {link && (
                    <div className="mt-4 rounded-xl bg-lagoon/10 p-4 ring-1 ring-lagoon/30">
                      <p className="text-sm">Your receipt link is ready:</p>
                      <button onClick={send} className="glow-lagoon mt-2 min-h-11 w-full rounded-full bg-lagoon font-semibold text-night">{copied ? 'Link copied' : 'Send or copy link'}</button>
                      <p className="mt-2 text-xs text-ink/50">Anyone with this link can see the receipt, so send it only to your partner.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

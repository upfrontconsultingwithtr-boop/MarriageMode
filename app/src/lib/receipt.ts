// Clean-slate receipt: a shareable, timestamped proof a person CHOOSES to send a
// partner. Like Couple Mode, it lives entirely in the link's #fragment — never sent
// to any server, no accounts, free. It is self-reported (the person's own attestation),
// never a Marriage Mode verification: we cannot see anyone's accounts and never claim to.
export interface Receipt {
  v: 1;
  name: string;        // who is attesting (optional display name)
  date: string;        // yyyy-mm-dd the receipt was made
  since?: string;      // yyyy-mm-dd the audit was started
  progress: number;    // clean-slate score 0-100
  closed: number;      // accounts marked closed
  total: number;       // accounts in the audit
  cats: string[];      // categories the person completed (labels)
  rechecks: number;    // monthly re-checks recorded
  note?: string;       // optional short message to the partner
  code: string;        // tamper-evidence checksum of the fields above
}

function b64urlEncode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = ''; bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(s: string): string {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
const num = (n: unknown) => (typeof n === 'number' && isFinite(n) ? n : undefined);

// Short, deterministic checksum (FNV-1a -> base36). Tamper-evidence only: it shows a
// link's numbers were not casually edited. It is NOT identity proof or our verification.
export function receiptCode(r: Omit<Receipt, 'code'>): string {
  const basis = JSON.stringify([r.v, r.name, r.date, r.since ?? '', r.progress, r.closed, r.total, r.cats, r.rechecks, r.note ?? '']);
  let h = 0x811c9dc5;
  for (let i = 0; i < basis.length; i++) { h ^= basis.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
}

export function encodeReceipt(r: Omit<Receipt, 'code'>): string {
  return b64urlEncode(JSON.stringify({ ...r, code: receiptCode(r) }));
}

export function decodeReceipt(hash: string): (Receipt & { valid: boolean }) | null {
  try {
    const r = JSON.parse(b64urlDecode(hash.replace(/^#/, '')));
    if (r?.v !== 1) return null;
    const clean = {
      v: 1 as const,
      name: String(r.name ?? '').slice(0, 40),
      date: String(r.date ?? '').slice(0, 10),
      since: r.since ? String(r.since).slice(0, 10) : undefined,
      progress: num(r.progress) ?? 0,
      closed: num(r.closed) ?? 0,
      total: num(r.total) ?? 0,
      cats: Array.isArray(r.cats) ? r.cats.slice(0, 8).map((c: unknown) => String(c).slice(0, 40)) : [],
      rechecks: num(r.rechecks) ?? 0,
      note: r.note ? String(r.note).slice(0, 280) : undefined,
    };
    const valid = typeof r.code === 'string' && r.code === receiptCode(clean);
    return { ...clean, code: String(r.code ?? ''), valid };
  } catch { return null; }
}

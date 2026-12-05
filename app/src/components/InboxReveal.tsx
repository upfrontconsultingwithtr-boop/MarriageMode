'use client';
import { useMemo, useState } from 'react';
import { emailDomainsFor, gmailQuery, gmailSearchUrl, yahooSearchUrl } from '@/lib/audit';
import { PLATFORMS } from '@/lib/catalog';
import { useT } from '@/lib/i18n';
import { track } from '@/lib/track';

// Instant "look at what's still following you" hook. No account, no upload, nothing
// stored: one tap opens the user's OWN inbox, pre-searched for every dating sender,
// so a brand-new visitor sees the pile in seconds. Self-led only (TRUST-AND-SAFETY).
export default function InboxReveal() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  // All known dating-app email senders (empty selection = the whole catalog).
  const domains = useMemo(() => emailDomainsFor([]), []);
  const terms = gmailQuery(domains);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(terms);
      setCopied(true); setTimeout(() => setCopied(false), 2500); track('reveal-copy');
    } catch { /* clipboard blocked; the Gmail/Yahoo buttons still work */ }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pt-28" id="reveal">
      <div className="glass relative overflow-hidden rounded-[2rem] p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-mango/20 blur-3xl" aria-hidden="true" />
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-teal">{t('See it in 60 seconds', 'Míralo en 60 segundos')}</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          {t('See what’s still following you.', 'Mira lo que aún te sigue.')}
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink/75">
          {t(
            `One tap opens your own inbox and surfaces every match alert, renewal receipt and “someone liked you” still arriving — across the ${PLATFORMS.length} dating apps we cover. No sign-up, no upload.`,
            `Un toque abre tu propia bandeja y muestra cada aviso de match, recibo de renovación y “alguien te dio like” que aún llega — de las ${PLATFORMS.length} apps de citas que cubrimos. Sin registro, sin subir nada.`
          )}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={gmailSearchUrl(domains)} target="_blank" rel="noopener" onClick={() => track('reveal-gmail')}
             className="glow-mango min-h-12 rounded-full bg-mango px-7 py-3.5 text-base font-semibold text-night hover:brightness-110">
            {t('Reveal in Gmail →', 'Revelar en Gmail →')}
          </a>
          <a href={yahooSearchUrl(domains)} target="_blank" rel="noopener" onClick={() => track('reveal-yahoo')}
             className="min-h-12 rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-base font-semibold backdrop-blur hover:border-lagoon/60">
            {t('Reveal in Yahoo →', 'Revelar en Yahoo →')}
          </a>
          <button onClick={copy}
             className="min-h-12 rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-base font-semibold backdrop-blur hover:border-lagoon/60">
            {copied ? t('Copied ✓ paste in your inbox search', '¡Copiado ✓ pégalo en tu buscador') : t('Other email — copy the search', 'Otro correo — copiar la búsqueda')}
          </button>
        </div>
        <p className="mt-5 flex items-center gap-2 text-sm text-ink/55">
          <span aria-hidden="true" className="text-teal">●</span>
          {t(
            'This runs inside your own email. Marriage Mode never sees your inbox — nothing is sent to us or stored.',
            'Esto se ejecuta dentro de tu propio correo. Marriage Mode nunca ve tu bandeja: nada se envía ni se guarda.'
          )}
        </p>
      </div>
    </section>
  );
}

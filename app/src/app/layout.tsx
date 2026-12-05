import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import './globals.css';
import { BASE, SITE, ORIGIN } from '@/lib/base';
import { PREFS_BOOT } from '@/lib/prefs';

// Hub-only build (NEXT_PUBLIC_HUB_SITE=1): the founders' private hub as its own site, Upfront branding, no Marriage Mode menus.
const HUB = process.env.NEXT_PUBLIC_HUB_SITE === '1';
// Advanced preview build (NEXT_PUBLIC_ADVANCED_SITE=1): the full site plus the new Marriage Mode Advanced section.
const ADV = process.env.NEXT_PUBLIC_ADVANCED_SITE === '1';
// Customer portal build (NEXT_PUBLIC_PORTAL_SITE=1): sign-in dashboard on its own site, never on the customer website.
const PORTAL = process.env.NEXT_PUBLIC_PORTAL_SITE === '1';
export const metadata: Metadata = HUB ? { title: 'Marriage Mode Hub · Upfront Consulting with Tiff & Reco LLC', robots: { index: false, follow: false } } : {
  title: 'Marriage Mode: close your dating chapter, privately',
  description: 'A free, private checklist to close old dating accounts, stop the emails and cancel the billing, so nothing old surprises your relationship. By Upfront Consulting with Tiff & Reco LLC.',
  metadataBase: new URL(ORIGIN),
  icons: { icon: `${BASE}/icon.svg`, apple: `${BASE}/icon-192.png` },
  appleWebApp: { capable: true, title: 'Marriage Mode', statusBarStyle: 'black-translucent' },
  manifest: `${BASE}/manifest.webmanifest`,
  openGraph: { type: 'website', url: `${SITE}/`, siteName: 'Marriage Mode', images: [{ url: `${SITE}/og.png`, width: 1200, height: 630, alt: 'Marriage Mode by Upfront Consulting with Tiff & Reco LLC' }], title: 'Marriage Mode', description: 'Close your dating chapter. Completely. Private, free, self-led.' },
  twitter: { card: 'summary_large_image', title: 'Marriage Mode', description: 'Close your dating chapter. Completely. Private, free, self-led.', images: [`${SITE}/og.png`] },
};
export const viewport: Viewport = { themeColor: '#0C0709', width: 'device-width', initialScale: 1, colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: PREFS_BOOT }} /></head>
      <body className="min-h-screen overflow-x-hidden antialiased print:bg-white">
        {PORTAL ? (
          <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-night/75 backdrop-blur-xl"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5"><a href="/login/" className="flex min-h-11 items-center gap-2.5 font-display text-lg font-bold"><img src={`${BASE}/icon.svg`} alt="" width={30} height={30} /> Marriage Mode</a><nav className="flex items-center gap-1 text-sm"><a href="/portal/" className="inline-flex min-h-11 items-center rounded-full px-3 text-ink/75 hover:text-ink">Dashboard</a><a href="/advanced/app/" className="inline-flex min-h-11 items-center rounded-full px-3 text-ink/75 hover:text-ink">Tools</a></nav></div></header>
        ) : HUB ? (
          <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-night/75 backdrop-blur-xl"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3"><span className="flex items-center gap-2.5 font-display text-lg font-bold"><img src={`${BASE}/icon.svg`} alt="" width={30} height={30} /> Marriage Mode Hub</span><a href="https://upfrontconsultingwithtiffandreco.com/" className="text-sm text-ink/60 hover:text-ink">Upfront Consulting ↗</a></div></header>
        ) : (<>
        <header className="print:hidden sticky top-0 z-50 border-b border-white/[0.06] bg-night/75 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3" aria-label="Main">
            <Link prefetch={false} href="/" className="flex items-center gap-2.5 whitespace-nowrap font-display text-lg font-bold tracking-tight">
              <img src={`${BASE}/icon.svg`} alt="" width={30} height={30} /> Marriage Mode
            </Link>
            <div className="hidden items-center gap-5 whitespace-nowrap text-sm text-ink/70 lg:flex">
              {ADV ? <Link prefetch={false} href="/advanced/" className="text-mango hover:text-ink">✦ Advanced</Link> : <Link prefetch={false} href="/#value" className="hover:text-ink">Why Marriage Mode</Link>}
              {ADV && process.env.NEXT_PUBLIC_PORTAL_URL && <a href={`${process.env.NEXT_PUBLIC_PORTAL_URL}login/`} className="hover:text-ink">Sign in</a>}
              <Link prefetch={false} href="/#how" className="hover:text-ink">How it works</Link>
              <Link prefetch={false} href="/couple/" className="hover:text-ink">Couple Mode</Link>
              <Link prefetch={false} href="/guides/" className="hover:text-ink">Guides</Link>
              <Link prefetch={false} href="/#pricing" className="hover:text-ink">Pricing</Link>
              <Link prefetch={false} href="/audit/" className="hover:text-ink">My dashboard</Link>
              <Link prefetch={false} href="/es/" hrefLang="es" className="hover:text-ink">ES</Link>
            </div>
            <div className="flex items-center gap-2">
              <Link prefetch={false} href="/audit/" className="btn-press glow-mango whitespace-nowrap rounded-full bg-mango px-4 py-1.5 text-sm font-semibold text-night hover:brightness-110"><span className="sm:hidden">Free audit</span><span className="hidden sm:inline">Start free audit</span></Link>
              <details className="relative lg:hidden">
                <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-full ring-1 ring-white/15 [&::-webkit-details-marker]:hidden" aria-label="Menu">☰</summary>
                <div className="glass absolute right-0 top-12 flex w-56 flex-col p-2 text-sm shadow-2xl">
                  {[...(ADV ? [['/advanced/', 'Marriage Mode Advanced'], ['/advanced/solo/', 'Free Solo Search']] : []), ['/#value', 'Why Marriage Mode'], ['/#how', 'How it works'], ['/couple/', 'Couple Mode'], ['/guides/', 'Delete-account guides'], ['/#pricing', 'Pricing'], ['/audit/', 'My dashboard'], ['/worksheet/', 'Couples worksheet'], ['/coach/', 'AI coach (free beta)'], ['/counselors/', 'Talk to a real counselor'], ['/lessons/', 'Couple lessons'], ['/partners/', 'For counselors & pros'], ['/es/', 'Español']].map(([h, l]) => (
                    <Link prefetch={false} key={h} href={h} className="rounded-xl px-3 py-3 hover:bg-white/5">{l}</Link>
                  ))}
                </div>
              </details>
            </div>
          </nav>
        </header>
        </>)}
        <main>{children}</main>
        {PORTAL ? (
          <footer className="mt-24 border-t border-white/[0.06] px-4 py-10 text-center text-sm text-ink/60"><p>Marriage Mode by <strong className="text-ink/85">Upfront Consulting with Tiff &amp; Reco LLC</strong></p><p className="mt-3 flex justify-center gap-5"><a href="https://upfrontconsultingwithtr-boop.github.io/MarriageMode/privacy/" className="inline-flex min-h-11 items-center hover:text-teal">Privacy</a><a href="https://upfrontconsultingwithtr-boop.github.io/MarriageMode/terms/" className="inline-flex min-h-11 items-center hover:text-teal">Terms</a><a href="mailto:upfrontconsultingwithtr@gmail.com" className="inline-flex min-h-11 items-center hover:text-teal">Support</a></p></footer>
        ) : HUB ? (
          <footer className="mt-24 border-t border-white/[0.06] py-10 text-center text-sm text-ink/60">Marriage Mode Hub · private · by <strong className="text-ink/85">Upfront Consulting with Tiff &amp; Reco LLC</strong></footer>
        ) : (<>
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('${BASE}/sw.js',{scope:'${BASE}/'}).catch(function(){})})}` }} />
        <script data-goatcounter-settings={JSON.stringify({ allow_local: false })} data-goatcounter="https://upfront-with-tr.goatcounter.com/count" async src="https://gc.zgo.at/count.js" />
        <footer className="print:hidden relative mt-24 border-t border-white/[0.06] py-10 text-center text-sm text-ink/60">
          <p>Marriage Mode by <strong className="text-ink/85">Upfront Consulting with Tiff &amp; Reco LLC</strong></p>
          <p className="mx-auto mt-3 flex max-w-xl flex-wrap justify-center gap-x-5 gap-y-2 px-4">
            <Link prefetch={false} href="/couple/" className="hover:text-teal">Couple Mode</Link>
            <Link prefetch={false} href="/receipt/" className="hover:text-teal">Clean-slate receipt</Link>
            <Link prefetch={false} href="/guides/" className="hover:text-teal">Delete-account guides</Link>
            <Link prefetch={false} href="/worksheet/" className="hover:text-teal">Couples worksheet</Link>
            <Link prefetch={false} href="/engagement-checklist/" className="hover:text-teal">Engagement checklist</Link>
            <Link prefetch={false} href="/privacy/" className="hover:text-teal">Privacy</Link>
            <Link prefetch={false} href="/terms/" className="hover:text-teal">Terms</Link>
            <Link prefetch={false} href="/safety/" className="hover:text-teal">Safety &amp; consent</Link>
            <Link prefetch={false} href="/coach/" className="hover:text-teal">AI coach</Link> · <Link prefetch={false} href="/counselors/" className="hover:text-teal">Real counselors</Link>
            <Link prefetch={false} href="/lessons/" className="hover:text-teal">Lessons</Link>
            <Link prefetch={false} href="/partners/" className="hover:text-teal">For counselors &amp; pros</Link>
            <Link prefetch={false} href="/es/" hrefLang="es" className="hover:text-teal">Español</Link>
          </p>
        </footer>
        </>)}
      </body>
    </html>
  );
}

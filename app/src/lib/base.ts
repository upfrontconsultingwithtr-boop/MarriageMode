export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://upfrontconsultingwithtr-boop.github.io/MarriageMode';
// Scheme+host only, for absolute metadata URLs (OG image, icons). Without this Next's export build
// resolves relative metadata against http://localhost:3000, breaking every social share preview.
export const ORIGIN = new URL(SITE).origin;
// Clean Slate Kit checkout link (Payhip). Empty = the buy card stays hidden.
export const KIT_URL = process.env.NEXT_PUBLIC_KIT_URL || '';

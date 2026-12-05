import type { Metadata } from 'next';
import ReceiptApp from './ReceiptApp';
export const metadata: Metadata = { title: 'Clean-slate receipt · Marriage Mode', description: 'Turn your audit into a private, timestamped receipt you can share with your partner. No accounts, nothing stored on our servers.', robots: { index: false } };
export default function ReceiptPage() { return <ReceiptApp />; }

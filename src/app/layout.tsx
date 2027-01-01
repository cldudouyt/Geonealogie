import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import localFont from 'next/font/local';
import './globals.css';
import './folio.css';
import { getSession } from '@/lib/session';
import { SessionProvider } from '@/components/SessionContext';
import AppShell from '@/components/AppShell';

const newsreader = localFont({ src: [
  { path: '../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2', style: 'normal', weight: '200 800' },
  { path: '../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2', style: 'italic', weight: '200 800' },
], variable: '--font-serif', display: 'swap' });
const hanken = localFont({ src: '../../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2', variable: '--font-sans', weight: '100 900', display: 'swap' });

// Authenticated pages read the current tree at request time, never during the build.
export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Géonéalogie — Famille Dudouyt',
  description: "Explorez l'arbre généalogique de la famille Dudouyt",
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Géonéalogie',
  },
};

async function SessionShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return <SessionProvider value={{ name: session?.name ?? 'Famille', role: session?.role ?? 'reader' }}><AppShell>{children}</AppShell></SessionProvider>;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body
        className={`${hanken.variable} ${newsreader.variable}`}
        style={{ margin: 0, background: '#eeeae1' }}
      >
        {/* Keep async session resolution inside an explicit streaming boundary. */}
        <Suspense fallback={<p role="status">Chargement de votre espace familial…</p>}><SessionShell>{children}</SessionShell></Suspense>
      </body>
    </html>
  );
}

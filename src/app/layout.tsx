import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { CookieBanner } from '@/components/cookie-consent';

export const metadata: Metadata = {
  title: 'HAIEC AI Readiness Scorecard',
  description: 'Executive-grade AI readiness assessment platform to evaluate your organization\'s AI transformation maturity',
  keywords: ['AI', 'readiness', 'assessment', 'scorecard', 'transformation', 'maturity', 'HAIEC'],
  authors: [{ name: 'HAIEC' }],
  openGraph: {
    title: 'HAIEC AI Readiness Scorecard',
    description: 'Evaluate your organization\'s AI transformation maturity',
    type: 'website',
    url: 'https://aiready.haiec.com',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn('font-sans min-h-screen bg-background antialiased')}>
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}

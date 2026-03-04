import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'GitDoc AI – Instant Documentation for GitHub Repos',
  description:
    'GitDoc AI automatically generates beautiful, comprehensive documentation for any GitHub repository in seconds using the power of artificial intelligence.',
  keywords: ['documentation', 'github', 'ai', 'developer tools', 'open source'],
  openGraph: {
    title: 'GitDoc AI',
    description: 'AI-powered documentation for any GitHub repository.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="bg-surface text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}

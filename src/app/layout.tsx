import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AURELIA - Ultimate AI Content Platform',
  description: 'Generate, publish, and monetize AI-powered multi-language content with QR tracking and DOI registration.',
  keywords: ['AI content', 'publishing', 'marketplace', 'multi-language', 'DOI'],
  authors: [{ name: 'AURELIA Team' }],
  openGraph: {
    title: 'AURELIA - Ultimate AI Content Platform',
    description: 'Generate, publish, and monetize AI-powered multi-language content.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

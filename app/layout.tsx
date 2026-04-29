import type { Metadata } from 'next';
import { Orbitron, Syne, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-orbitron',
});
const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-syne',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'DeFi Portfolio Tracker | Chinyere John-Nnah',
  description:
    'Paste any wallet address to see its ERC-20 holdings across Ethereum, Polygon, and Base — with USD values and an allocation breakdown.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${orbitron.variable} ${syne.variable} ${mono.variable}`}>
      <body className="font-syne antialiased">{children}</body>
    </html>
  );
}

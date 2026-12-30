import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'JUST SMILE — Discover. Register. Participate.',
  description: 'Discover memorable events, secure your spot, and make time for joy with JUST SMILE.',
  icons: {
    icon: '/js_logo.jpg',
    apple: '/js_logo.jpg',
  },
  openGraph: {
    title: 'JUST SMILE — Event experiences worth showing up for',
    description: 'Discover memorable events in Sierra Leone.',
    images: [{ url: '/js_logo.jpg' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}

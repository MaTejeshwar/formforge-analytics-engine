import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import AppInitializer from '@/components/AppInitializer';
import ToastContainer from '@/components/Toast';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'FormForge | Premium Dynamic Assessment & Feedback SaaS',
  description: 'Create interactive form structures, collect user submissions, and visualize response trends using AI-powered sentiment analysis and beautiful real-time charts.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100`}
      >
        <AppInitializer>
          <Navbar />
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          <ToastContainer />
        </AppInitializer>
      </body>
    </html>
  );
}

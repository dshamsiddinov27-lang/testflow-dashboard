import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TestFlow Dashboard',
  description: 'Test Case Management & Playwright Code Generator',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-indigo-700 text-white px-6 py-3 flex items-center gap-6 shadow">
          <span className="font-bold text-lg tracking-tight">⚡ TestFlow</span>
          <a href="/" className="hover:text-indigo-200 text-sm">Dashboard</a>
          <a href="/submit" className="hover:text-indigo-200 text-sm">Submit</a>
          <a href="/review" className="hover:text-indigo-200 text-sm">Review</a>
        </nav>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}

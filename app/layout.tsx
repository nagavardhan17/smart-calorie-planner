import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Smart Calorie Planner',
  description:
    'Mobile-first PWA to plan Indian meals and stay in a smart calorie deficit.',
  manifest: '/manifest.json',
  themeColor: '#22c55e',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-white min-h-screen">
        <div className="max-w-md mx-auto px-4 py-4 pb-24">{children}</div>
      </body>
    </html>
  );
}

